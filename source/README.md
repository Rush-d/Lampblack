# Lampblack source

`python3 build.py` puts everything in `game/` and `fonts/` back together as `../index.html`, one file. Copy the old one to `../versions/` first.

- `page.html`: the page, menus and styles
- `engine.js`: drawing, on WebGPU or WebGL2, and every shader (the beam is `SH.beam`)
- `duel.js`: the duel: spells, shots, shield, wall, rivals, camera
- `arts.js`: the Blades, the Lash and the Wyrm: shapes, timing and how each is stopped
- `net.js`: playing a friend. If you change the messages in a way older copies would not understand, raise `VER`
- `ui5.js`: buttons, gestures and menus
- `mages.js`, `rig.js`, `cast2.js`: the wizards and how they move
- `wear.js`: every hairstyle, beard, robe, cape, hat and wand. `dress.js`: the room where you choose them. `thumbs.webp`: the pictures on the tiles, in the same order
- `castle.js`: the hall
- `fire.js`, `magic.js`: fire, smoke and sparks
- `sound2.js`, `sounds.json`: sounds
- `main.js`, `boot5.js`: the loop and starting up

All the scripts share one scope, so every name has to be unique.
