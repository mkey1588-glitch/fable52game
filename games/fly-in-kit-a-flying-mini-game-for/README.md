# Fly-in

**A browser mini-game for a real café: its own streets, a flight to its door, a code at the counter.**
An agent template: you answer three questions, your AI agent builds the neighbourhood from the open map and sets
the game up for the place.

<p>
  <a href="docs/demo.mp4"><img src="docs/start.jpg" width="400" alt="Start page: Fly In, Coffee's On Us"></a>
  <a href="docs/demo.mp4"><img src="docs/reward.jpg" width="400" alt="End screen: the reward code for the counter"></a>
</p>

▶ [Watch the demo](docs/demo.mp4): start page → five beans over DUMBO, Brooklyn → the reward → directions on the real
map.

## Make one in one message

Open **Claude Code**, **Codex**, **Cursor** or any coding agent in an empty folder and say:

> Clone https://github.com/amirmushichge/fly-in-kit, read it and help me make a version for my place.

The agent follows the playbook in [AGENTS.md](AGENTS.md). It will:

1. **Ask whether it's your place or a mock-up** to show a business you'd like to work with.
2. **Ask three questions:** the place and address; the reward a player wins; the colours and what the place is
   proud of. It writes every text from your answers and shows them in one table.
3. **Build the neighbourhood** from OpenStreetMap, show you which building it picked as the shop and ask you to
   confirm it.
4. **Let you play it** locally, then pack it for any static host and make QR codes for the window, the tables and
   your socials.

## What a business gets from it

| What the place needs | What the game does | What you can count |
|---|---|---|
| New guests from the streets around | The flight ends at the shop's door, with a code for a first visit | Redeemed codes per day |
| To know which promotion works | Each QR adds its own tag to the code: `-W` window, `-T` table, `-S` socials | Redeemed codes per channel |
| To say what makes it different | Its promises are rooftop signs and its tagline is a towed banner, right in the play | — |
| A reason to come back | The route changes every day, so does the code | Codes per day over a few weeks |

The counter gets a printed list of daily codes (`kit.py codes`); the staff mark each one when it's redeemed.

## What you can change

| | |
|---|---|
| **The place** | any address with buildings on OpenStreetMap; the area size and the centre (to pass over a river, a park, a bridge) |
| **Words** | the poster headline and description, the reward and its line, the code prefix, two buttons, rooftop signs, the banner, token names |
| **Colours** | main colour, paper, stripe |
| **The game** | 3–9 tokens to collect |

Fixed: the game, the pixel art style, the type, the takeaway cup and the coffee-bean tokens. That is what makes it a
template, and why it fits cafés, juice and tea bars, bakeries and bars with drinks to go best.

## You'll need

- **Python 3.9+** (the agent installs two packages: numpy and pillow; qrcode is optional).
- **An internet connection** once, to download the area from OpenStreetMap.
- **Any static host** to publish: Netlify, GitHub Pages, Vercel or your own site. The game is about 2.5 MB and needs
  no server code.

The demo neighbourhood (DUMBO, Brooklyn) is included, so `python kit.py serve` plays right away.

## Without an agent

```bash
python -m venv .venv && .venv/bin/python -m pip install -r requirements.txt   # Windows: .venv\Scripts\python
python kit.py doctor                          # is everything installed?
python kit.py find "Your street 1, City"       # address -> coordinates
python kit.py set place.lat 52.4990           # change any setting (see `kit.py fields`)
python kit.py bake --center-on-place          # build the neighbourhood, plus check images
python kit.py validate                        # lengths, colours, the map
python kit.py serve                           # play it on http://127.0.0.1:5400
python kit.py pack                            # out/site and out/site.zip for any static host
python kit.py qr --url https://your.site/fly  # one QR per channel
python kit.py codes --days 14                 # the counter's list
```

## How it's made

- No game engine and no 3D library. The city is a height map drawn column by column on a canvas (a voxel-space
  renderer), the plane and the cup are small models made of cubes.
- `scripts/bake.py` downloads buildings, roads, water and parks from OpenStreetMap and bakes them into two images:
  colour and height. The shop's roof gets the brand's awning stripes.
- Three views: behind the plane, cockpit, map. Rooftop signs and the banner are set in the same pixel type as the
  interface.

## Licence and use

- **Code:** [Apache License 2.0](LICENSE). Keep the [NOTICE](NOTICE) file with copies and adaptations.
- **Map:** built from OpenStreetMap data, © OpenStreetMap contributors, available under the
  [ODbL](https://www.openstreetmap.org/copyright). The credit stays on screen during the flight; keep it.
- **Font:** Geist Pixel by Vercel, [SIL Open Font License 1.1](fonts/OFL-GeistPixel.txt).
- **Demo:** AirCoffee is a made-up brand. The building ringed in the DUMBO demo is a real building used only as an
  example, with no connection to anyone in it, and the demo code is not an offer. The screenshots and the demo video
  in `docs/` are © Amir Mushich.
- **Your games are yours** to use commercially. If you make one for a business that is not yours, get the owner's
  agreement before publishing a reward, and follow your local rules for promotions.
- No warranty: see the licence.

Made by [Amir Mushich](https://amirmushich.com). Custom versions and pilots: amirmushich.com.
