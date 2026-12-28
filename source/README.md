# Lampblack source

`python3 build.py` puts everything in `game/` and `fonts/` back together as `../index.html`, one file. Copy the old one to `../versions/` first.

- `page.html`: the page, menus and styles
- `gfx.js`: the picture, drawn with three.js: materials, light, water, glow. `gfx_sh.js`: shaders of the spells (the beam is `SH.beam`). `three.min.js`: three.js r180, only the parts used
- `assets.json`: scanned models, surfaces, faces and hair, packed. `props.js`, `heads.js`: unpack them and fit them to the wizards
- `duel.js`: the duel: spells, shots, shield, wall, rivals, camera
- `arts.js`: the Blades, the Lash and the Wyrm: shapes, timing and how each is stopped
- `net.js`: playing a friend. If you change the messages in a way older copies would not understand, raise `VER`
- `ui5.js`: buttons, gestures and menus
- `mages.js`, `rig.js`, `cast2.js`: the wizards and how they move
- `wear.js`: every hairstyle, beard, robe, cape, hat and wand. `dress.js`: the room where you choose them. `thumbs.webp`: the pictures on the tiles, in the same order
- `cloth.json`, `drape.js`: coats, sleeves, gowns and cloaks from a cloth simulation, and how they are fitted
- `castle.js`: the hall
- `fire.js`, `magic.js`: fire, smoke and sparks
- `sound2.js`, `sounds.json`: sounds
- `main.js`, `boot5.js`: the loop and starting up

All the scripts share one scope, so every name has to be unique.
