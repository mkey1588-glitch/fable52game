#!/usr/bin/env python3
"""Fly-in kit: the helper your agent runs. Plain words for the user live in AGENTS.md.

    python kit.py doctor                 is everything installed?
    python kit.py fields                 what can be changed, with current values
    python kit.py set brand.name "Kiosk" change one field in config.json (JSON values work too)
    python kit.py validate               lengths, colours, the map, the offer
    python kit.py find "12 Main St, ..." address -> coordinates (OpenStreetMap search)
    python kit.py bake [--fresh]         build the neighbourhood from OpenStreetMap + a check image
    python kit.py serve [--port 5400]    play it locally
    python kit.py codes [--days 14]      the counter's list of daily codes
    python kit.py qr --url https://...   one QR per channel (window, table, socials)
    python kit.py pack                   the site folder + zip, ready to upload anywhere static
"""
import argparse, datetime, functools, http.server, json, os, re, shutil, socketserver, subprocess, sys, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
CFG = os.path.join(ROOT, "config.json")
UA = "fly-in-kit/1.0 (+https://github.com/amirmushichge/fly-in-kit)"
CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ"
DEFAULT_CHANNELS = {"w": "Window", "t": "Table", "s": "Socials"}

# recommended and hard limits per text field (characters)
LIMITS = {
    "brand.name": (16, 24), "brand.short": (10, 14), "brand.cupLabel": (3, 4), "brand.tagline": (32, 40),
    "place.label": (18, 24), "landing.kicker": (14, 20), "landing.sub": (110, 160),
    "reward.line": (34, 44), "reward.kicker": (10, 14), "reward.codePrefix": (3, 6),
    "run.item": (6, 10), "run.items": (7, 11), "lore.banner": (28, 36),
}
HEADLINE_LINE = {"landing.headline": (9, 11), "reward.headline": (14, 18)}   # per line
SIGN_LINE = (12, 14)      # per line of a rooftop sign ("Line one / line two")


# ---------------------------------------------------------------- config helpers
def load():
    with open(CFG, encoding="utf-8") as f:
        return json.load(f)


def save(cfg):
    with open(CFG, "w", encoding="utf-8", newline="\n") as f:
        json.dump(cfg, f, indent=2, ensure_ascii=False)
        f.write("\n")


def get(cfg, path):
    cur = cfg
    for k in path.split("."):
        cur = cur[int(k)] if isinstance(cur, list) else cur[k]
    return cur


def put(cfg, path, value):
    keys = path.split(".")
    cur = cfg
    for k in keys[:-1]:
        cur = cur[int(k)] if isinstance(cur, list) else cur.setdefault(k, {})
    last = keys[-1]
    if isinstance(cur, list):
        cur[int(last)] = value
    else:
        cur[last] = value


def plain(s):
    return re.sub(r"\*", "", str(s))


# ---------------------------------------------------------------- the daily code (same maths as game.js)
def mulberry(a):
    a &= 0xFFFFFFFF

    def imul(x, y):
        return (x * y) & 0xFFFFFFFF

    def nxt():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = imul(a ^ (a >> 15), 1 | a)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return nxt


def day_code(prefix, day):
    key = day.year * 10000 + day.month * 100 + day.day
    r = mulberry(key * 13 + 5)
    return f"{prefix}-{day.month:02d}{day.day:02d}-{CODE_LETTERS[int(r() * 24)]}{CODE_LETTERS[int(r() * 24)]}"


# ---------------------------------------------------------------- commands
def cmd_doctor(_):
    rows = []
    ok = sys.version_info >= (3, 9)
    rows.append(("python", ok, sys.version.split()[0] + ("" if ok else " (need 3.9+)")))
    for mod, why in (("numpy", "map building"), ("PIL", "map building (package: pillow)"), ("qrcode", "QR codes (optional)")):
        try:
            __import__(mod)
            rows.append((mod, True, "ok"))
        except ImportError:
            rows.append((mod, mod == "qrcode", "missing: " + why))
    try:
        cfg = load()
        slug = cfg["map"]["slug"]
        have = all(os.path.exists(os.path.join(ROOT, "maps", slug, f)) for f in ("meta.json", "color.png", "height.png"))
        rows.append(("map", have, f"maps/{slug} " + ("ready" if have else "not built yet: run `kit.py bake`")))
    except Exception as ex:  # noqa: BLE001
        rows.append(("config", False, f"config.json unreadable: {ex}"))
    for name, good, note in rows:
        print(f"{'OK ' if good else 'MISSING'}  {name:8} {note}")
    print("ready" if all(g for _, g, _ in rows) else "not ready")


def walk(prefix, node, out):
    if isinstance(node, dict):
        for k, v in node.items():
            walk(f"{prefix}.{k}" if prefix else k, v, out)
    else:
        out.append((prefix, node))


def cmd_fields(_):
    cfg = load()
    out = []
    walk("", cfg, out)
    for path, val in out:
        lim = LIMITS.get(path)
        note = f"  (aim ≤{lim[0]}, max {lim[1]})" if lim else ""
        print(f"{path} = {json.dumps(val, ensure_ascii=False)}{note}")


def cmd_set(a):
    cfg = load()
    try:
        val = json.loads(a.value)
    except json.JSONDecodeError:
        val = a.value
    put(cfg, a.path, val)
    save(cfg)
    print(f"{a.path} = {json.dumps(val, ensure_ascii=False)}")


def lum(hexc):
    h = hexc.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contrast(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def cmd_validate(_):
    cfg = load()
    errs, warns = [], []
    for path, (aim, mx) in LIMITS.items():
        try:
            v = plain(get(cfg, path))
        except (KeyError, IndexError, TypeError):
            continue
        if len(v) > mx:
            errs.append(f"{path}: {len(v)} chars, max {mx}")
        elif len(v) > aim:
            warns.append(f"{path}: {len(v)} chars, reads best at ≤{aim}")
    for path in ("landing.headline", "reward.headline"):
        lines = get(cfg, path)
        if not 1 <= len(lines) <= 3:
            errs.append(f"{path}: use 1–3 lines")
        aim, mx = HEADLINE_LINE[path]
        for ln in lines:
            if len(plain(ln)) > mx:
                errs.append(f"{path}: '{plain(ln)}' is too long for one line (max {mx})")
            elif len(plain(ln)) > aim:
                warns.append(f"{path}: '{plain(ln)}' is long; it will set smaller on phones")
    for i, sign in enumerate(cfg.get("lore", {}).get("signs", [])):
        for ln in sign.split("/"):
            if len(ln.strip()) > SIGN_LINE[1]:
                errs.append(f"lore.signs.{i}: '{ln.strip()}' too long for a rooftop sign (max {SIGN_LINE[1]} per line)")
    if len(cfg.get("lore", {}).get("signs", [])) > 8:
        warns.append("lore.signs: more than 8 signs crowd the skyline")
    b = cfg["brand"]
    for k in ("color", "stripe", "paper"):
        if not re.fullmatch(r"#[0-9A-Fa-f]{6}", b.get(k, "")):
            errs.append(f"brand.{k}: use a #RRGGBB colour")
    if not errs:
        c1 = contrast(b["color"], b["paper"])
        if c1 < 4.5:
            errs.append(f"brand.color on brand.paper: contrast {c1:.1f}:1, need 4.5:1 for readable text")
        c2 = contrast(b["color"], b["stripe"])
        if c2 < 3:
            warns.append(f"brand.color on brand.stripe: contrast {c2:.1f}:1, the plate text may look faint")
    if not re.fullmatch(r"[A-Z0-9]{2,6}", cfg["reward"].get("codePrefix", "")):
        errs.append("reward.codePrefix: 2–6 capital letters or digits")
    run = cfg["run"]
    if not 3 <= int(run.get("count", 5)) <= 9:
        errs.append("run.count: 3–9 pickups")
    p, m = cfg["place"], cfg["map"]
    for k in ("lat", "lon"):
        if not isinstance(p.get(k), (int, float)):
            errs.append(f"place.{k}: a number (use `kit.py find`)")
    if not errs:
        half = float(m["sizeMeters"]) / 2
        import math
        dx = (p["lon"] - m["centerLon"]) * 111320 * math.cos(math.radians(m["centerLat"]))
        dy = (p["lat"] - m["centerLat"]) * 110540
        if max(abs(dx), abs(dy)) > half * 0.7:
            errs.append("place is outside the middle of the map: set map.centerLat/centerLon nearer the shop, then bake")
    meta = os.path.join(ROOT, "maps", m["slug"], "meta.json")
    if not os.path.exists(meta):
        warns.append(f"maps/{m['slug']} is not built yet: run `kit.py bake`")
    else:
        mt = json.load(open(meta, encoding="utf-8"))
        if abs(mt["center"]["lat"] - m["centerLat"]) > 1e-6 or abs(mt["center"]["lon"] - m["centerLon"]) > 1e-6:
            warns.append("the built map is for another centre: run `kit.py bake --fresh`")
        if len(mt.get("pickups", [])) < int(run.get("count", 5)):
            errs.append(f"the map has only {len(mt.get('pickups', []))} pickup spots for {run.get('count')} pickups: lower run.count or enlarge map.sizeMeters")
    text = json.dumps(cfg, ensure_ascii=False).lower()
    if "demo" in text:
        warns.append("the texts still say 'demo': fine for a mock-up, remove it once the business has agreed to the offer")
    for a in cfg["reward"].get("actions", []):
        if a.get("href", "").startswith("#"):
            warns.append(f"button '{a.get('label')}' has no real link yet ({a.get('href')})")
    for e in errs:
        print("ERROR  ", e)
    for w in warns:
        print("WARN   ", w)
    print("ok" if not errs else f"{len(errs)} error(s)")
    return 1 if errs else 0


def cmd_find(a):
    q = urllib.parse.urlencode({"q": a.query, "format": "jsonv2", "limit": 5, "addressdetails": 0})
    req = urllib.request.Request("https://nominatim.openstreetmap.org/search?" + q, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        res = json.load(r)
    if not res:
        print("nothing found: try the street and city only, or give coordinates")
        return 1
    for i, x in enumerate(res, 1):
        print(f"{i}. {float(x['lat']):.5f}, {float(x['lon']):.5f}  {x.get('display_name', '')}")
    return 0


def cmd_bake(a):
    cfg = load()
    m, p = cfg["map"], cfg["place"]
    if a.center_on_place or m.get("centerLat") is None:
        m["centerLat"], m["centerLon"] = round(p["lat"], 5), round(p["lon"], 5)
        save(cfg)
    out = os.path.join(ROOT, "maps", m["slug"])
    if a.fresh and os.path.exists(os.path.join(out, "osm.json")):
        os.remove(os.path.join(out, "osm.json"))
    rc = subprocess.call([sys.executable, os.path.join(ROOT, "scripts", "bake.py")], cwd=ROOT)
    if rc:
        return rc
    # a check image: the shop ringed, the pickup spots dotted, so the user can confirm it is their building
    from PIL import Image, ImageDraw
    meta = json.load(open(os.path.join(out, "meta.json"), encoding="utf-8"))
    img = Image.open(os.path.join(out, "color.png")).convert("RGB")
    d = ImageDraw.Draw(img)
    sx, sy = meta["shop"]["x"], meta["shop"]["y"]
    for r, w in ((46, 9), (40, 3)):
        d.ellipse((sx - r, sy - r, sx + r, sy + r), outline=(255, 255, 255) if w == 9 else (220, 20, 60), width=w)
    for q in meta["pickups"]:
        d.ellipse((q["x"] - 7, q["y"] - 7, q["x"] + 7, q["y"] + 7), fill=(220, 20, 60), outline=(255, 255, 255), width=2)
    crop = 520
    zoom = img.crop((int(sx - crop), int(sy - crop), int(sx + crop), int(sy + crop))).resize((1040, 1040))
    img.resize((1024, 1024)).save(os.path.join(out, "check-map.png"))
    zoom.save(os.path.join(out, "check-shop.png"))
    print(f"check images: maps/{m['slug']}/check-map.png (whole area) and check-shop.png (close-up, shop ringed)")
    return 0


def cmd_serve(a):
    handler = functools.partial(NoCache, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", a.port), handler) as httpd:
        print(f"playing on http://127.0.0.1:{a.port}  (Ctrl+C to stop)")
        httpd.serve_forever()


class NoCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".woff2": "font/woff2"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def cmd_codes(a):
    cfg = load()
    start = datetime.date.fromisoformat(a.start) if a.start else datetime.date.today()
    prefix = cfg["reward"]["codePrefix"]
    ch = cfg.get("channels") or DEFAULT_CHANNELS
    print(f"Codes for the counter · {cfg['brand']['name']}. A code is valid on its own day only.")
    print("A code may end in a channel tag: " + ", ".join(f"-{k.upper()} = {v}" for k, v in ch.items()) + ". No tag = direct link.")
    for i in range(a.days):
        day = start + datetime.timedelta(days=i)
        print(f"{day.isoformat()}  {day.strftime('%a')}  {day_code(prefix, day)}")
    return 0


def cmd_qr(a):
    try:
        import qrcode
    except ImportError:
        print("install the optional package first: pip install qrcode[pil]")
        return 1
    cfg = load()
    ch = cfg.get("channels") or DEFAULT_CHANNELS
    os.makedirs(os.path.join(ROOT, "out", "qr"), exist_ok=True)
    base = a.url.split("#")[0]
    for key, name in ch.items():
        sep = "&" if "?" in base else "?"
        url = f"{base}{sep}src={key}"
        img = qrcode.make(url, box_size=16, border=2)
        fn = os.path.join(ROOT, "out", "qr", f"qr-{key}-{re.sub(r'[^a-z0-9]+', '-', name.lower())}.png")
        img.save(fn)
        print(f"{name:10} {url}  ->  {os.path.relpath(fn, ROOT)}")
    return 0


SITE_FILES = ["index.html", "game.js", "vox.js", "config.json",
              "fonts/GeistPixel-Square.woff2", "fonts/GeistPixel-Circle.woff2", "fonts/OFL-GeistPixel.txt"]


def cmd_pack(_):
    cfg = load()
    slug = cfg["map"]["slug"]
    site = os.path.join(ROOT, "out", "site")
    shutil.rmtree(site, ignore_errors=True)
    for f in SITE_FILES + [f"maps/{slug}/{n}" for n in ("meta.json", "color.png", "height.png")]:
        src = os.path.join(ROOT, f)
        if not os.path.exists(src):
            print("missing:", f, "(run `kit.py bake` first?)")
            return 1
        dst = os.path.join(site, f)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
    zp = shutil.make_archive(os.path.join(ROOT, "out", "site"), "zip", site)
    size = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(site) for f in fs)
    print(f"site: out/site ({size / 1e6:.1f} MB), zip: {os.path.relpath(zp, ROOT)}")
    print("upload the folder or the zip to any static host; the game needs no server code")
    return 0


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("doctor").set_defaults(fn=cmd_doctor)
    sub.add_parser("fields").set_defaults(fn=cmd_fields)
    s = sub.add_parser("set"); s.add_argument("path"); s.add_argument("value"); s.set_defaults(fn=cmd_set)
    sub.add_parser("validate").set_defaults(fn=cmd_validate)
    s = sub.add_parser("find"); s.add_argument("query"); s.set_defaults(fn=cmd_find)
    s = sub.add_parser("bake"); s.add_argument("--fresh", action="store_true", help="download the area again")
    s.add_argument("--center-on-place", action="store_true", help="centre the map on place.lat/lon first"); s.set_defaults(fn=cmd_bake)
    s = sub.add_parser("serve"); s.add_argument("--port", type=int, default=5400); s.set_defaults(fn=cmd_serve)
    s = sub.add_parser("codes"); s.add_argument("--days", type=int, default=14); s.add_argument("--start"); s.set_defaults(fn=cmd_codes)
    s = sub.add_parser("qr"); s.add_argument("--url", required=True); s.set_defaults(fn=cmd_qr)
    sub.add_parser("pack").set_defaults(fn=cmd_pack)
    a = ap.parse_args()
    sys.exit(a.fn(a) or 0)


if __name__ == "__main__":
    main()
