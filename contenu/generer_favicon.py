# Favicon pixel art : Jalo, piment au bicorne et à la cocarde (16×16), décliné en SVG, ICO et PNG.
#   python3 contenu/generer_favicon.py public   → public/favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png
# Pour changer le dessin : modifier ROWS (une lettre par pixel, couleurs dans PAL), puis relancer.
import sys, os
from PIL import Image
OUT = sys.argv[1]
PAL = {'K': '#12050c', 'B': '#2e2034', 'b': '#5c4862', 'u': '#2f7fd0', 'w': '#f4ead6', 'r': '#c0303a',
       'g': '#6fd04a', 'G': '#2f7a2a', 'l': '#c8ff9a', 'Y': '#ecc858'}
ROWS = [
    '................',
    '......KKKK......',
    'K...KKBBBBKK...K',
    'KBKKBBBBBBuwrKBK',
    'KBBBBBBBBBBBBBBK',
    '.KYYYYYYYYYYYYK.',
    '..KKKKKKKKKKKK..',
    '...KgggggggggK..',
    '...KgwwggwwggK..',
    '...KgwKggwKggK..',
    '...KlggggggggK..',
    '...KlggKKKgggK..',
    '...KlgggggggK...',
    '....KlgggggK....',
    '.....KgGGGK.....',
    '......KKK.......',
]
assert all(len(r) == 16 for r in ROWS)
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def img(scale, bg=None, pad=0):
    size = 16 * scale + 2 * pad
    im = Image.new('RGBA', (size, size), hexc(bg) + (255,) if bg else (0, 0, 0, 0))
    for y, row in enumerate(ROWS):
        for x, c in enumerate(row):
            if c != '.':
                for a in range(scale):
                    for b in range(scale):
                        im.putpixel((pad + x * scale + a, pad + y * scale + b), hexc(PAL[c]) + (255,))
    return im

# SVG : un rectangle par suite de pixels de même couleur, net à toutes les tailles
rects = []
for y, row in enumerate(ROWS):
    x = 0
    while x < 16:
        c = row[x]
        if c == '.':
            x += 1
            continue
        w = 1
        while x + w < 16 and row[x + w] == c:
            w += 1
        rects.append(f'<rect x="{x}" y="{y}" width="{w}" height="1" fill="{PAL[c]}"/>')
        x += w
svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'
       '<title>Musée de Jalapeville</title>' + ''.join(rects) + '</svg>\n')
open(os.path.join(OUT, 'favicon.svg'), 'w').write(svg)
# ICO (16, 32, 48) pour les vieux navigateurs et Windows
img(3).save(os.path.join(OUT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)], append_images=[img(1), img(2)])
# icônes d'écran d'accueil : fond sombre du jeu, marge pour les coins arrondis
img(10, '#12050c', 10).save(os.path.join(OUT, 'apple-touch-icon.png'))   # 180×180
img(10, '#12050c', 16).save(os.path.join(OUT, 'icon-192.png'))           # 192×192
img(28, '#12050c', 32).save(os.path.join(OUT, 'icon-512.png'))           # 512×512
print('ok')
