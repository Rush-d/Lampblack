# Puts the game back together as one file: ../index.html
import base64, os
H = os.path.dirname(os.path.abspath(__file__))
R = lambda n: open(os.path.join(H, 'game', n), encoding='utf-8').read()
B = lambda *n: base64.b64encode(open(os.path.join(H, *n), 'rb').read()).decode()
JS = 'core.js shade.js shadefx.js art.js fx.js body.js hall.js gl.js wear.js duel.js net.js sound.js main.js ui.js dress.js tail.js'.split()
FONTS = [('Spectral', 'spectral', 600), ('Barlow', 'barlow', 500)]
p = R('page.html')
p = p.replace('/*FONTS*/', ''.join("@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff2;base64,%s)}" % (a, w, B('fonts', '%s-latin-%d-normal.woff2' % (f, w))) for a, f, w in FONTS))
p = p.replace('/*QR*/', R('qr.min.js')).replace('/*THUMBS*/', 'data:image/webp;base64,' + B('game', 'thumbs.webp'))
art = 'const ART={pack:"%s",col:"%s",nrm:"%s",info:%s};const SNDS=%s;\n' % (B('game', 'pack.gz'), B('game', 'col.webp'), B('game', 'nrm.webp'), R('pack.json'), R('sounds.json'))
p = p.replace('/*PEERJS*/', R('peerjs.min.js')).replace('/*ENGINE*/', art).replace('/*GAME*/', '\n'.join(R(f) for f in JS))
open(os.path.join(H, '..', 'index.html'), 'w', encoding='utf-8').write(p)
