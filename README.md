# Blocky Buddies — original story characters

20 original characters in **two soft 3D-render styles**, each with **4 expressions** (160 transparent PNGs).
They are made for story / video making: a story tool or chat can pick a character image, drop it on a scene, and write the story around it.

> These characters are original 3D-style renders in a generic "blocky avatar" look. They are **not** Roblox assets and are not affiliated with Roblox.

| Style | Look |
|---|---|
| `blocky` | Glossy 3D-look figures: rounded-cube head, boxy arms and legs |
| `cute` | Glossy 3D-look dolls: big round head, small body, big sparkly eyes, blush |

Preview sheets: [`sheets/all_blocky.png`](sheets/all_blocky.png) · [`sheets/all_cute.png`](sheets/all_cute.png)

## Cast
**Everyday world:** Rex (boy), Mia (girl), Maya (mom), Dan (dad), Nana Rose (grandma), Pops (grandpa), Bobo (baby), Ms. Lee (teacher), Chef Gus (chef)
**Other worlds:** Sir Bolt (knight), Merlo (wizard), Pip (fairy), Princess Luna, Gizmo RX-7 (robot), Zorp (alien), Captain Finn (pirate), Shade (ninja), Boo (ghost), Ember (dragon kid), Lord Grim (villain)

Heights are relative (baby is small, dad is tall), so a family lineup looks right.

## Files
- `characters/<style>/<id>_<style>_<expression>.png`: e.g. `characters/cute/mia_cute_happy.png`. Expressions: `happy`, `sad`, `surprised`, `angry`.
- `characters.json`: the catalog. For each character: name, role, world, personality traits, short backstory, colours, accessories and the image path for every style and expression.
- `src3d/`: the 3D generator (three.js scene in headless Chrome, driven by Python/Playwright). `roster.json` holds the cast, `build.js` builds each character, `render.py` writes the PNGs. Setup: `npm install three`, serve the folder with `python3 -m http.server 8765`, then `python3 render.py out all blocky,cute happy,sad,surprised,angry`.
- `src/`: the older flat 2D generator (kept for reference; the images in `characters/` now come from `src3d/`).

## Using it from a story chat
Give the chat the raw `characters.json` URL and say, for example:

> Use the characters in this catalog. Pick the ones that fit the story, tell me which image file shows each scene (character id + style + expression), and write the story using each character's traits. Keep one style (blocky or cute) per video.

Raw catalog URL: `https://raw.githubusercontent.com/dhanush-padayana-jayant/blocky-buddies-characters/main/characters.json`
Image base URL: `https://raw.githubusercontent.com/dhanush-padayana-jayant/blocky-buddies-characters/main/`

## Limits (honest)
- One standing pose per character, front view. Expressions change only the face.
- Built from simple 3D shapes (rounded boxes, spheres, capsules) with soft lighting, so they look like toy renders, not hand-modelled 3D art. Hair and some props are simple.
- PNGs are colour-reduced (256 colours) to keep the repo small; slight banding is possible.
- Not checked inside any particular video/story tool; only rendered and viewed here.

## License
MIT (see `LICENSE`). Use them in your videos freely.
