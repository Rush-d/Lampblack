# Puts the game back together as one file: ../index.html
import base64, os
H = os.path.dirname(os.path.abspath(__file__))
R = lambda n: open(os.path.join(H, 'game', n), encoding='utf-8').read()
JS = ['kit1.js', 'land.js', 'kit2.js', 'models.js', 'inkfolk.js', 'creatures.js', 'cast2.js', 'noise.js', 'tailor.js', 'game.js', 'spells.js', 'phys.js', 'rig.js', 'magic.js', 'strike.js', 'fire.js', 'mages.js', 'castle.js', 'duel.js', 'arts.js', 'wear.js', 'net.js', 'sound2.js', 'main.js', 'ui5.js', 'dress.js', 'boot5.js']
FONTS = [('Goth', 'grenze-gotisch', 600), ('Sans', 'alegreya-sans', 500), ('Sans', 'alegreya-sans', 800)]
B = lambda n: base64.b64encode(open(os.path.join(H, 'fonts', n), 'rb').read()).decode()
p = R('page.html')
p = p.replace('/*FONTS*/', ''.join("@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff2;base64,%s)}" % (a, w, B('%s-latin-%d-normal.woff2' % (b, w))) for a, b, w in FONTS))
game = 'const SNDS=' + R('sounds.json') + ';\n' + '\n'.join(R(f) for f in JS)
p = p.replace('/*PEERJS*/', R('peerjs.min.js')).replace('/*ENGINE*/', R('engine.js')).replace('/*GAME*/', game)
p = p.replace('/*QR*/', R('qr.min.js')).replace('/*THUMBS*/', 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(H, 'game', 'thumbs.webp'), 'rb').read()).decode())
open(os.path.join(H, '..', 'index.html'), 'w', encoding='utf-8').write(p)
