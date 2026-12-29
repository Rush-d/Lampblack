# Lampblack source

`python3 build.py` puts everything in `game/` and `fonts/` back together as `../index.html`, one file. Copy the old one to `../versions/` first.

- `gl.js`: the engine: one shadow map for the two fighters, one picture, a small glow
- `shade.js`: shaders of the court, the bodies, the cloth and the sea. `shadefx.js`: shaders of the spells
- `art.js`: the magic circles, floor inlay, sparks and noise, all drawn in code. Each circle is one entry of `DESIGN`
- `fx.js`: sparks, ribbons, circles, flashes. `VC` holds the five spell colours
- `body.js`: skeleton, clips, cloth, hats and wands. `pack.gz`, `pack.json`, `col.webp`, `nrm.webp`: the packed bodies, clothes, hair and clips
- `hall.js`: the glass bell, the two tables, the drowned town, fish
- `duel.js`: spells, shots, shield, wall, rivals, camera. `SHT` holds speed and damage, `castBy` the four spells, `PO` which clip each move uses
- `net.js`: playing a friend. If you change the messages in a way older copies would not understand, raise `VER`
- `ui.js`: buttons, gestures, menus. `wear.js`, `dress.js`: the wizard creator. `thumbs.webp`: the pictures on its tiles, in the same order
- `sound.js`, `sounds.json`: sounds
- `main.js`, `tail.js`: the loop and starting up
- `tools/bake.mjs`: how the original models were packed

All the scripts share one scope, so every name has to be unique.
