#!/usr/bin/env python3
"""Bake a real neighbourhood into the images the game flies over.

Reads config.json (map centre, size, shop position, brand colour), pulls the
area from OpenStreetMap through the Overpass API once (cached in maps/<slug>/osm.json)
and writes:

  maps/<slug>/color.png    what the ground looks like from above (shadows baked in)
  maps/<slug>/height.png   R,G = height in decimetres, B = class | style << 3
  maps/<slug>/meta.json    shop position, pickup candidates, labels, attribution
  maps/<slug>/preview.png  small look-at-it image

usage:  python kit.py bake       (or python scripts/bake.py; python 3.9+, numpy, pillow)
"""
import json, math, os, sys, time, unicodedata, urllib.parse, urllib.request
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the repo root: config.json and maps/ live there
OVERPASS_ALL = [  # public instances from the OpenStreetMap wiki, tried in turn
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]

# classes (low 3 bits of height.png blue)
WATER, GROUND, PARK, BUILDING, TREE, BRIDGE = 0, 1, 2, 3, 4, 5

# roof colour per building style; game.js holds the matching wall colours
ROOFS = [
    (238, 228, 206),  # 0 limestone
    (214, 182, 128),  # 1 sandstone
    (156, 98, 78),    # 2 brick
    (124, 141, 162),  # 3 slate
    (170, 200, 222),  # 4 glass
    (200, 204, 210),  # 5 steel
    (246, 242, 233),  # 6 white
    (122, 172, 152),  # 7 copper patina
    (138, 27, 45),    # 8 brand (replaced from config)
]
C_DEEP, C_MID, C_SHALLOW, C_FOAM = (74, 124, 176), (92, 142, 190), (138, 180, 212), (238, 243, 240)
C_SPECK = (104, 154, 200)
C_LAND, C_PATH, C_ROAD, C_DASH = (232, 224, 206), (244, 238, 224), (108, 110, 124), (226, 218, 200)
C_PARK, C_PARK_DARK, C_PARK_LIGHT = (112, 168, 96), (78, 134, 78), (150, 194, 116)
C_PITCH, C_SAND, C_PIER, C_RAIL = (110, 168, 124), (238, 222, 176), (196, 160, 118), (140, 144, 158)
C_DECK_EDGE = (236, 230, 214)

LAND_H, PARK_H, BRIDGE_H = 1.6, 1.8, 7.0

ROAD_W = {  # metres
    "motorway": 16, "trunk": 15, "primary": 14, "secondary": 12, "tertiary": 10,
    "motorway_link": 8, "trunk_link": 8, "primary_link": 8, "secondary_link": 8, "tertiary_link": 8,
    "residential": 8, "unclassified": 8, "living_street": 7, "road": 7, "service": 4.5,
}
PATH_W = {"pedestrian": 6, "footway": 2.2, "path": 2.2, "cycleway": 2.5, "steps": 2.2, "track": 3}
MAJOR = {"motorway", "trunk", "primary", "secondary"}


def hash01(n, salt=0):
    n = (int(n) * 2654435761 + salt * 40503) & 0xFFFFFFFF
    n ^= n >> 15
    n = (n * 2246822519) & 0xFFFFFFFF
    n ^= n >> 13
    return n / 0xFFFFFFFF


def fetch(bbox, cache):
    if os.path.exists(cache):
        with open(cache, encoding="utf-8") as f:
            return json.load(f)
    s, w, n, e = bbox
    q = f"""[out:json][timeout:180][bbox:{s:.6f},{w:.6f},{n:.6f},{e:.6f}];
(
 way[building]; relation[building];
 way["building:part"];
 way[highway];
 way[natural~"^(water|wood|scrub|coastline|beach|sand|grassland)$"]; relation[natural=water];
 way[waterway~"^(riverbank|dock|canal)$"];
 way[leisure~"^(park|garden|pitch|playground|dog_park|golf_course)$"]; relation[leisure~"^(park|garden)$"];
 way[landuse~"^(grass|forest|meadow|cemetery|recreation_ground|village_green|allotments)$"];
 way[man_made~"^(pier|breakwater|groyne)$"];
 way[railway~"^(rail|light_rail|tram)$"];
 node[natural=tree];
);
out geom;"""
    data = urllib.parse.urlencode({"data": q}).encode()
    last = None
    for attempt in range(4):
        url = OVERPASS_ALL[attempt % len(OVERPASS_ALL)]
        req = urllib.request.Request(url, data=data, headers={"User-Agent": "fly-in-kit/1.0 (+https://github.com/amirmushichge/fly-in-kit)"})
        try:
            print(f"overpass: asking {url.split('/')[2]} for {s:.4f},{w:.4f} .. {n:.4f},{e:.4f}", flush=True)
            with urllib.request.urlopen(req, timeout=540) as r:
                raw = r.read()
            osm = json.loads(raw)
            with open(cache, "wb") as f:
                f.write(raw)
            print(f"overpass: {len(raw) / 1e6:.1f} MB, {len(osm['elements'])} elements", flush=True)
            return osm
        except Exception as ex:  # noqa: BLE001
            last = ex
            print("overpass failed:", ex, flush=True)
            time.sleep(4 + attempt * 6)
    raise SystemExit(f"could not reach Overpass: {last}")


def stitch(members, role):
    segs = [[(p["lat"], p["lon"]) for p in m["geometry"]]
            for m in members
            if m.get("type") == "way" and "geometry" in m and (m.get("role") or "outer") == role]
    out = []
    while segs:
        cur = segs.pop()
        grew = True
        while cur[0] != cur[-1] and grew:
            grew = False
            for i, s in enumerate(segs):
                if s[0] == cur[-1]:
                    cur = cur + s[1:]
                elif s[-1] == cur[-1]:
                    cur = cur + s[-2::-1]
                elif s[-1] == cur[0]:
                    cur = s[:-1] + cur
                elif s[0] == cur[0]:
                    cur = s[:0:-1] + cur
                else:
                    continue
                segs.pop(i)
                grew = True
                break
        if len(cur) >= 3:
            out.append(cur)
    return out


def building_height(tags, seed):
    for k in ("height", "building:height"):
        v = tags.get(k)
        if v:
            try:
                return max(2.5, float(str(v).replace(",", ".").replace("m", "").strip().split()[0]))
            except ValueError:
                pass
    lv = tags.get("building:levels")
    if lv:
        try:
            return float(str(lv).replace(",", ".")) * 3.4 + 1.5
        except ValueError:
            pass
    base = {"house": 7, "detached": 7, "residential": 12, "apartments": 18, "garage": 3, "garages": 3,
            "shed": 3, "roof": 4, "church": 16, "cathedral": 30, "industrial": 9, "warehouse": 9,
            "retail": 6, "commercial": 14, "office": 22, "school": 12, "kiosk": 3, "hut": 3}.get(
        tags.get("building", "yes"), 10)
    return base * (0.8 + 0.5 * seed)


def pick_style(h, r):
    if h > 90:
        table = [(4, .5), (5, .3), (3, .2)]
    elif h > 30:
        table = [(5, .24), (3, .2), (0, .2), (2, .14), (6, .12), (4, .1)]
    else:
        table = [(2, .30), (0, .25), (6, .15), (3, .12), (1, .12), (7, .03), (5, .03)]
    acc = 0
    for s, w in table:
        acc += w
        if r <= acc:
            return s
    return table[0][0]


def shade(c, k):
    return tuple(max(0, min(255, int(v * k))) for v in c)


def point_in_poly(x, y, pts):
    inside = False
    j = len(pts) - 1
    for i in range(len(pts)):
        xi, yi = pts[i]
        xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def poly_area_centroid(pts):
    a = cx = cy = 0.0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        c = x0 * y1 - x1 * y0
        a += c
        cx += (x0 + x1) * c
        cy += (y0 + y1) * c
    if abs(a) < 1e-6:
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        return 0.0, sum(xs) / len(xs), sum(ys) / len(ys)
    return abs(a) / 2, cx / (3 * a), cy / (3 * a)


def ascii_label(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().upper()
    return "".join(ch for ch in s if ch.isalnum() or ch in " .-'").strip()


def main():
    with open(os.path.join(ROOT, "config.json"), encoding="utf-8") as f:
        cfg = json.load(f)
    m = cfg["map"]
    slug, px, size = m["slug"], int(m.get("px", 2048)), float(m["sizeMeters"])
    lat0, lon0 = float(m["centerLat"]), float(m["centerLon"])
    mpp = size / px
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110540
    out_dir = os.path.join(ROOT, "maps", slug)
    os.makedirs(out_dir, exist_ok=True)
    brand = tuple(int(cfg["brand"]["color"].lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
    ROOFS[8] = brand
    paper = tuple(int(cfg["brand"].get("paper", "#F8F4EC").lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))

    def proj(lat, lon):
        return ((lon - lon0) * kx / mpp + px / 2, (lat0 - lat) * ky / mpp + px / 2)

    half_lat, half_lon = size / 2 / ky, size / 2 / kx
    osm = fetch((lat0 - half_lat, lon0 - half_lon, lat0 + half_lat, lon0 + half_lon),
                os.path.join(out_dir, "osm.json"))

    # ---------------------------------------------------------------- sort the elements
    coast, water_polys, green, pitches, sand, piers = [], [], [], [], [], []
    roads, paths, rails, trees, buildings, parts = [], [], [], [], [], []
    names = {}       # street name -> [length_px, best_len, (x, y)]
    places = []      # (area, name, x, y) parks, bridges
    for el in osm["elements"]:
        t = el.get("tags", {})
        if el["type"] == "node":
            if t.get("natural") == "tree":
                trees.append(proj(el["lat"], el["lon"]))
            continue
        if el["type"] == "relation":
            outers = [[proj(a, b) for a, b in r] for r in stitch(el.get("members", []), "outer")]
            inners = [[proj(a, b) for a, b in r] for r in stitch(el.get("members", []), "inner")]
            if "building" in t:
                sd = hash01(el["id"])
                for o in outers:
                    buildings.append({"pts": o, "inners": inners, "h": building_height(t, sd), "id": el["id"], "t": t})
            elif t.get("natural") == "water":
                water_polys.append((outers, inners))
            elif t.get("leisure") in ("park", "garden"):
                for o in outers:
                    green.append(o)
                    if t.get("name"):
                        a, cx, cy = poly_area_centroid(o)
                        places.append((a, t["name"], cx, cy))
            continue
        geo = el.get("geometry")
        if not geo or len(geo) < 2:
            continue
        pts = [proj(p["lat"], p["lon"]) for p in geo]
        closed = len(pts) >= 4 and geo[0] == geo[-1]
        if "building" in t and closed:
            buildings.append({"pts": pts, "inners": [], "h": building_height(t, hash01(el["id"])), "id": el["id"], "t": t})
        elif "building:part" in t and closed and t.get("building:part") != "no":
            parts.append({"pts": pts, "h": building_height(t, hash01(el["id"])), "id": el["id"], "t": t})
        elif t.get("natural") == "coastline":
            coast.append(pts)
        elif (t.get("natural") == "water" or t.get("waterway") in ("riverbank", "dock", "canal")) and closed:
            water_polys.append(([pts], []))
        elif t.get("natural") in ("beach", "sand") and closed:
            sand.append(pts)
        elif (t.get("leisure") in ("park", "garden", "playground", "dog_park", "golf_course")
              or t.get("landuse") in ("grass", "forest", "meadow", "cemetery", "recreation_ground", "village_green", "allotments")
              or t.get("natural") in ("wood", "scrub", "grassland")) and closed:
            green.append(pts)
            if t.get("name") and t.get("leisure") == "park":
                a, cx, cy = poly_area_centroid(pts)
                places.append((a, t["name"], cx, cy))
        elif t.get("leisure") == "pitch" and closed:
            pitches.append(pts)
        elif t.get("man_made") in ("pier", "breakwater", "groyne"):
            piers.append((pts, closed))
        elif "railway" in t:
            if t.get("tunnel") not in ("yes", "building_passage"):
                rails.append((pts, t.get("bridge") not in (None, "no")))
        elif "highway" in t:
            hw = t["highway"]
            if t.get("tunnel") in ("yes", "building_passage") or t.get("area") == "yes" or t.get("indoor") == "yes":
                continue
            if t.get("layer", "0").lstrip("-").isdigit() and int(t.get("layer", "0")) < 0:
                continue
            bridge = t.get("bridge") not in (None, "no")
            if hw in ROAD_W:
                roads.append((pts, hw, bridge))
                nm = t.get("name")
                if nm:
                    ln = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))
                    mid = pts[len(pts) // 2]
                    rec = names.setdefault(nm, [0.0, 0.0, mid, hw in MAJOR or bridge])
                    rec[0] += ln
                    if ln > rec[1]:
                        rec[1], rec[2] = ln, mid
            elif hw in PATH_W:
                paths.append((pts, hw, bridge))
    print(f"buildings {len(buildings)}, parts {len(parts)}, roads {len(roads)}, paths {len(paths)}, "
          f"green {len(green)}, water {len(water_polys)}, coast {len(coast)}, trees {len(trees)}", flush=True)

    # ---------------------------------------------------------------- water
    water = np.zeros((px, px), bool)
    if coast:
        bar = Image.new("I", (px, px), 0)
        d = ImageDraw.Draw(bar)
        for pts in coast:
            d.line(pts, fill=1, width=1)
        seeds = []
        for pts in coast:
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                dx, dy = x1 - x0, y1 - y0
                ln = math.hypot(dx, dy)
                if ln < 5:
                    continue
                n = max(1, int(ln // 40))
                for i in range(n):
                    tt = (i + 0.5) / n
                    mx, my = x0 + dx * tt, y0 + dy * tt
                    nx, ny = -dy / ln, dx / ln          # right-hand side of the way = sea
                    seeds.append((mx + nx * 3, my + ny * 3, 1))
                    seeds.append((mx - nx * 3, my - ny * 3, -1))
        acc, label, votes = bar.load(), 2, {}
        for sx, sy, v in seeds:
            ix, iy = int(sx), int(sy)
            if not (0 <= ix < px and 0 <= iy < px):
                continue
            val = acc[ix, iy]
            if val == 1:
                continue
            if val == 0:
                ImageDraw.floodfill(bar, (ix, iy), label)
                val, label = label, label + 1
            votes[val] = votes.get(val, 0) + v
        a = np.array(bar)
        for lab, v in votes.items():
            if v > 0:
                water |= a == lab
        print(f"coast: {label - 2} regions, sea covers {water.mean() * 100:.0f}%", flush=True)
    wimg = Image.new("L", (px, px), 0)
    d = ImageDraw.Draw(wimg)
    for outers, inners in water_polys:
        for o in outers:
            d.polygon(o, fill=255)
        for i in inners:
            d.polygon(i, fill=0)
    water |= np.array(wimg) > 0

    # the map becomes an island: a soft rounded edge instead of a square cut, so it can tile
    yy, xx = np.mgrid[0:px, 0:px].astype(np.float32)
    ux, uy = (xx - px / 2) / (px / 2), (yy - px / 2) / (px / 2)
    ang = np.arctan2(uy, ux)
    rad = (np.abs(ux) ** 4 + np.abs(uy) ** 4) ** 0.25
    edge = 0.90 * (1 + 0.035 * np.sin(3 * ang + 1.3) + 0.025 * np.sin(5 * ang + 4.1) + 0.015 * np.sin(11 * ang + 0.4))
    island = rad < edge
    del xx, yy, ux, uy, ang, rad
    water |= ~island

    # ---------------------------------------------------------------- ground layers
    col = Image.new("RGB", (px, px), C_LAND)
    cls = Image.new("L", (px, px), GROUND)
    sty = Image.new("L", (px, px), 0)
    hgt = Image.new("I", (px, px), int(LAND_H * 10))
    dc, dk, ds, dh = ImageDraw.Draw(col), ImageDraw.Draw(cls), ImageDraw.Draw(sty), ImageDraw.Draw(hgt)

    for pts in green:
        dc.polygon(pts, fill=C_PARK); dk.polygon(pts, fill=PARK); dh.polygon(pts, fill=int(PARK_H * 10))
    for pts in pitches:
        dc.polygon(pts, fill=C_PITCH, outline=C_PARK_LIGHT); dk.polygon(pts, fill=PARK); dh.polygon(pts, fill=int(PARK_H * 10))
    for pts in sand:
        dc.polygon(pts, fill=C_SAND); dk.polygon(pts, fill=GROUND)

    # water over the green
    wm = Image.fromarray((water * 255).astype(np.uint8))
    col.paste(C_DEEP, mask=wm); cls.paste(WATER, mask=wm); hgt.paste(0, mask=wm)

    for pts, closed in piers:
        if closed and len(pts) >= 4:
            dc.polygon(pts, fill=C_PIER); dk.polygon(pts, fill=GROUND); dh.polygon(pts, fill=int(LAND_H * 10))
        else:
            w = max(2, round(5 / mpp))
            dc.line(pts, fill=C_PIER, width=w); dk.line(pts, fill=GROUND, width=w); dh.line(pts, fill=int(LAND_H * 10), width=w)

    def stroke(pts, w_m, colour, k, h, edge=None):
        w = max(1, round(w_m / mpp))
        if edge:
            dc.line(pts, fill=edge, width=w + 2, joint="curve")
            dk.line(pts, fill=k, width=w + 2, joint="curve")
            dh.line(pts, fill=int(h * 10), width=w + 2, joint="curve")
        dc.line(pts, fill=colour, width=w, joint="curve")
        dk.line(pts, fill=k, width=w, joint="curve")
        dh.line(pts, fill=int(h * 10), width=w, joint="curve")

    for pts, hw, bridge in paths:
        if bridge:
            stroke(pts, PATH_W[hw] + 1, C_PATH, BRIDGE, BRIDGE_H)
        else:
            w = max(1, round(PATH_W[hw] / mpp))
            dc.line(pts, fill=C_PATH, width=w, joint="curve")
    for pts, bridge in rails:
        stroke(pts, 4, C_RAIL, BRIDGE if bridge else GROUND, BRIDGE_H if bridge else LAND_H)
    order = sorted(roads, key=lambda r: ROAD_W[r[1]])
    for pts, hw, bridge in order:
        if not bridge:
            stroke(pts, ROAD_W[hw], C_ROAD, GROUND, LAND_H)
    for pts, hw, bridge in order:
        if bridge:
            stroke(pts, ROAD_W[hw], C_ROAD, BRIDGE, BRIDGE_H, edge=C_DECK_EDGE)
    for pts, hw, bridge in order:           # centre dashes on the big roads
        if hw not in MAJOR:
            continue
        run = 0.0
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            ln = math.hypot(x1 - x0, y1 - y0)
            n = int(ln) + 1
            for i in range(n):
                if int(run + i) % 8 < 4:
                    tt = i / n
                    dc.point((x0 + (x1 - x0) * tt, y0 + (y1 - y0) * tt), fill=C_DASH)
            run += ln

    road_mask = (np.array(col) == np.array(C_ROAD, np.uint8)).all(axis=2) | (np.array(col) == np.array(C_DASH, np.uint8)).all(axis=2)

    # ---------------------------------------------------------------- buildings
    shop_xy = proj(float(cfg["place"]["lat"]), float(cfg["place"]["lon"]))
    shop_b, best = None, 1e18
    for b in buildings:
        a, cx, cy = poly_area_centroid(b["pts"])
        b["area"], b["c"] = a, (cx, cy)
        dd = (cx - shop_xy[0]) ** 2 + (cy - shop_xy[1]) ** 2
        if point_in_poly(shop_xy[0], shop_xy[1], b["pts"]):
            dd = -1
        if dd < best and a > 12:
            best, shop_b = dd, b

    hb = Image.new("I", (px, px), 0)
    dhb = ImageDraw.Draw(hb)
    for b in sorted(buildings, key=lambda b: b["h"]):
        if b["area"] < 3:
            continue
        r = hash01(b["id"], 7)
        s = 8 if b is shop_b else pick_style(b["h"], r)
        roof = ROOFS[s] if s == 8 else shade(ROOFS[s], 0.94 + 0.1 * hash01(b["id"], 3))
        h = b["h"]
        tier = h > 30 and b["area"] > 350 and hash01(b["id"], 11) < 0.6 and b is not shop_b
        base_h = h * (0.74 + 0.14 * hash01(b["id"], 5)) if tier else h
        dc.polygon(b["pts"], fill=roof, outline=shade(roof, 0.8)); dk.polygon(b["pts"], fill=BUILDING)
        ds.polygon(b["pts"], fill=s); dhb.polygon(b["pts"], fill=int((base_h + LAND_H) * 10))
        for inner in b["inners"]:
            dc.polygon(inner, fill=C_LAND); dk.polygon(inner, fill=GROUND); dhb.polygon(inner, fill=0)
        if tier:
            cx, cy = b["c"]
            k = 0.5 + 0.15 * hash01(b["id"], 13)
            tp = [(cx + (x - cx) * k, cy + (y - cy) * k) for x, y in b["pts"]]
            dc.polygon(tp, fill=shade(roof, 0.92), outline=shade(roof, 0.74)); dhb.polygon(tp, fill=int((h + LAND_H) * 10))
    hp = Image.new("I", (px, px), 0)
    dhp = ImageDraw.Draw(hp)
    for p in sorted(parts, key=lambda p: p["h"]):
        s = pick_style(p["h"], hash01(p["id"], 7))
        roof = shade(ROOFS[s], 0.94 + 0.1 * hash01(p["id"], 3))
        dc.polygon(p["pts"], fill=roof, outline=shade(roof, 0.8)); dk.polygon(p["pts"], fill=BUILDING)
        ds.polygon(p["pts"], fill=s); dhp.polygon(p["pts"], fill=int((p["h"] + LAND_H) * 10))

    C = np.array(col).astype(np.uint8)
    K = np.array(cls).astype(np.uint8)
    S = np.array(sty).astype(np.uint8)
    H = np.array(hgt).astype(np.float32) / 10
    HB, HP = np.array(hb).astype(np.float32) / 10, np.array(hp).astype(np.float32) / 10
    bh = np.where(HP > 0, HP, HB)
    H = np.where(bh > 0, bh, H)
    K[(K == BUILDING) & (bh <= 0)] = GROUND
    # the shop roof is an awning: brand and paper stripes, so it reads from any height
    shop_px = (S == 8) & (K == BUILDING)
    xi = np.arange(px)[None, :].repeat(px, 0)
    C[shop_px & ((xi // 3) % 2 == 1)] = paper

    # ---------------------------------------------------------------- trees
    rng = np.random.default_rng(abs(hash(slug)) % (2 ** 32) if False else sum(map(ord, slug)) * 7919)
    park = K == PARK
    n_scatter = int(park.sum() * mpp * mpp / 110)
    if n_scatter:
        ys, xs = np.nonzero(park)
        idx = rng.choice(len(xs), size=min(n_scatter, len(xs)), replace=False)
        trees += [(float(xs[i]), float(ys[i])) for i in idx]
    stamps = {
        2: [(0, -1), (-1, 0), (0, 0), (1, 0), (0, 1), (-1, -1), (1, -1), (-1, 1), (1, 1), (0, -2), (-2, 0), (2, 0), (0, 2)],
        1: [(0, -1), (-1, 0), (0, 0), (1, 0), (0, 1)],
    }
    planted = 0
    for tx, ty in trees:
        ix, iy = int(tx), int(ty)
        if not (3 <= ix < px - 3 and 3 <= iy < px - 3) or K[iy, ix] in (WATER, BUILDING, BRIDGE) or road_mask[iy, ix]:
            continue
        r = 2 if rng.random() < 0.7 else 1
        th = 6.5 + rng.random() * 6
        for ox, oy in stamps[r]:
            if K[iy + oy, ix + ox] in (WATER, BUILDING, BRIDGE):
                continue
            K[iy + oy, ix + ox] = TREE
            H[iy + oy, ix + ox] = LAND_H + th - (abs(ox) + abs(oy)) * 1.2
            C[iy + oy, ix + ox] = C_PARK_LIGHT if (ox + oy) < 0 else C_PARK_DARK
        planted += 1
    print(f"trees planted {planted}", flush=True)

    # ---------------------------------------------------------------- the island cut and the sea bands
    out = ~island
    C[out] = C_DEEP; K[out] = WATER; S[out] = 0; H[out] = 0
    wat = K == WATER
    near = ~wat & ~(K == BRIDGE)
    dist = np.full((px, px), 99, np.uint8)
    cur = near.copy()
    for i in range(1, 30):
        grown = cur | np.roll(cur, 1, 0) | np.roll(cur, -1, 0) | np.roll(cur, 1, 1) | np.roll(cur, -1, 1)
        dist[grown & ~cur] = i
        cur = grown
    C[wat & (dist <= 28)] = C_MID
    C[wat & (dist <= 13)] = C_SHALLOW
    C[wat & (dist <= 2)] = C_FOAM
    speck = wat & (dist > 13)
    r = rng.random((px, px))
    sp = speck & (r < 0.006)
    C[sp] = C_SPECK
    C[np.roll(sp, 1, 1) & speck] = C_SPECK
    C[speck & (r > 0.9993)] = (235, 245, 255)
    # a sand rim where the cut made a new shore
    rim = ~wat & (K == GROUND) & ~road_mask
    edge_d = np.zeros((px, px), bool)
    cur = out.copy()
    for i in range(5):
        cur = cur | np.roll(cur, 1, 0) | np.roll(cur, -1, 0) | np.roll(cur, 1, 1) | np.roll(cur, -1, 1)
    edge_d = cur & ~out
    C[rim & edge_d] = C_SAND

    # ---------------------------------------------------------------- baked sun shadows (sun in the north-west)
    shadow_h = np.zeros_like(H)
    drop = mpp * math.sqrt(2) * math.tan(math.radians(38))
    for k in range(1, 64):
        np.maximum(shadow_h, np.roll(H, (k, k), (0, 1)) - k * drop, out=shadow_h)
    in_shadow = shadow_h > H + 0.6
    Cf = C.astype(np.float32)
    Cf[in_shadow] *= np.array([0.66, 0.69, 0.82], np.float32)
    C = Cf.clip(0, 255).astype(np.uint8)

    # ---------------------------------------------------------------- write
    dm = np.clip(H * 10, 0, 65535).astype(np.uint16)
    hpng = np.dstack([(dm & 255).astype(np.uint8), (dm >> 8).astype(np.uint8), (K | (S << 3)).astype(np.uint8)])
    Image.fromarray(C, "RGB").save(os.path.join(out_dir, "color.png"), optimize=True)
    Image.fromarray(hpng, "RGB").save(os.path.join(out_dir, "height.png"), optimize=True)
    Image.fromarray(C, "RGB").resize((1024, 1024), Image.LANCZOS).save(os.path.join(out_dir, "preview.png"))

    # shop, pickups, labels
    sx, sy = shop_b["c"] if shop_b else shop_xy
    # a courtyard block has its centre in the yard: take the point of the shop's own roof nearest the address
    if shop_px.any() and not shop_px[int(np.clip(sy, 0, px - 1)), int(np.clip(sx, 0, px - 1))]:
        ys_, xs_ = np.nonzero(shop_px)
        i = int(np.argmin((xs_ - shop_xy[0]) ** 2 + (ys_ - shop_xy[1]) ** 2))
        sx, sy = float(xs_[i]), float(ys_[i])
    shop = {"x": round(sx, 1), "y": round(sy, 1), "h": round(float(H[int(sy), int(sx)]), 1)}
    ys, xs = np.nonzero(road_mask & island)
    cand = []
    order = rng.permutation(len(xs))
    for i in order:
        x, y = float(xs[i]), float(ys[i])
        dshop = math.hypot(x - sx, y - sy) * mpp
        if not 260 < dshop < 1250:
            continue
        if any(math.hypot(x - cx, y - cy) * mpp < 190 for cx, cy in cand):
            continue
        cand.append((x, y))
        if len(cand) >= 40:
            break
    labels = []
    for nm, (total, _, mid, major) in sorted(names.items(), key=lambda kv: -kv[1][0] * (2 if kv[1][3] else 1)):
        t = ascii_label(nm)
        x, y = mid
        if not t or len(t) > 20 or not (60 < x < px - 60 and 60 < y < px - 60) or not island[int(y), int(x)]:
            continue
        if any(math.hypot(x - l["x"], y - l["y"]) < 150 for l in labels):
            continue
        labels.append({"t": t, "x": round(x), "y": round(y)})
        if len(labels) >= 16:
            break
    for a, nm, x, y in sorted(places, reverse=True)[:8]:
        t = ascii_label(nm)
        if t and len(t) <= 22 and 60 < x < px - 60 and 60 < y < px - 60 and island[int(y), int(x)] \
                and not any(math.hypot(x - l["x"], y - l["y"]) < 120 for l in labels):
            labels.append({"t": t, "x": round(x), "y": round(y), "k": "park"})
    meta = {
        "slug": slug, "px": px, "mpp": mpp, "sizeMeters": size,
        "center": {"lat": lat0, "lon": lon0},
        "shop": shop,
        "pickups": [{"x": round(x), "y": round(y)} for x, y in cand],
        "labels": labels,
        "attribution": "Map data © OpenStreetMap contributors (ODbL)",
    }
    with open(os.path.join(out_dir, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=1)
    for fn in ("color.png", "height.png"):
        print(fn, round(os.path.getsize(os.path.join(out_dir, fn)) / 1024), "KB")
    print(f"shop at {shop}, pickups {len(cand)}, labels {len(labels)}, max height {H.max():.0f} m, "
          f"shop building: {(shop_b or {}).get('t', {}).get('name', 'unnamed')}")


if __name__ == "__main__":
    main()
