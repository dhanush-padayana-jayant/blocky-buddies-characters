# Blocky Buddies — original story characters

20 original characters in **two art styles**, each with **4 expressions** (160 transparent PNGs).
They are made for story / video making: a story tool or chat can pick a character image, drop it on a scene, and write the story around it.

> These characters are original drawings in a generic "blocky avatar" look. They are **not** Roblox assets and are not affiliated with Roblox.

| Style | Look |
|---|---|
| `blocky` | Boxy 3D-look figures: square head, rectangular arms and legs |
| `cute` | Soft round figures: big head, small body, big sparkly eyes, blush |

Preview sheets: [`sheets/all_blocky.png`](sheets/all_blocky.png) · [`sheets/all_cute.png`](sheets/all_cute.png)

## Cast
**Everyday world:** Rex (boy), Mia (girl), Maya (mom), Dan (dad), Nana Rose (grandma), Pops (grandpa), Bobo (baby), Ms. Lee (teacher), Chef Gus (chef)
**Other worlds:** Sir Bolt (knight), Merlo (wizard), Pip (fairy), Princess Luna, Gizmo RX-7 (robot), Zorp (alien), Captain Finn (pirate), Shade (ninja), Boo (ghost), Ember (dragon kid), Lord Grim (villain)

Heights are relative (baby is small, dad is tall), so a family lineup looks right.

## Files
- `characters/<style>/<id>_<style>_<expression>.png`: e.g. `characters/cute/mia_cute_happy.png`. Expressions: `happy`, `sad`, `surprised`, `angry`.
- `characters.json`: the catalog. For each character: name, role, world, personality traits, short backstory, colours, accessories and the image path for every style and expression.
- `src/`: the generator (Python + `rsvg-convert`) so you can edit or add characters (`src/roster.py`) and rebuild: `python3 src/gen.py characters && python3 src/sheet.py && python3 src/build_catalog.py`.

## Using it from a story chat
Give the chat the raw `characters.json` URL and say, for example:

> Use the characters in this catalog. Pick the ones that fit the story, tell me which image file shows each scene (character id + style + expression), and write the story using each character's traits. Keep one style (blocky or cute) per video.

Raw catalog URL: `https://raw.githubusercontent.com/dhanush-padayana-jayant/blocky-buddies-characters/main/characters.json`
Image base URL: `https://raw.githubusercontent.com/dhanush-padayana-jayant/blocky-buddies-characters/main/`

## Limits (honest)
- One standing pose per character, front view. Expressions change only the face.
- Drawn with simple vector shapes, so they are stylised, not detailed 3D renders.
- Not checked inside any particular video/story tool; only rendered and viewed here.

## License
MIT (see `LICENSE`). Use them in your videos freely.
