"""Boîte à outils pixel art : toile 320x180, agrandie en 1280x720."""
import math, os, random, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

_src = (Path(__file__).resolve().parent / 'generer.py').read_text(encoding='utf-8')
_src = _src.replace('SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])', 'SRC = OUT = None').rstrip()
assert _src.endswith('main()')
G = {}
exec(_src[:-len('main()')], G)
for _n in "NOIR BLANC GRIS GRISF ROUGE BORDEAUX OR ARGENT BRONZE VERT VERTF BLEU BLEUF CYAN JAUNE ORANGE BRUN PEAU VIOLET ROSE".split():
    globals()[_n] = G[_n]
PEAUX = [(236, 196, 160), (214, 166, 128), (160, 110, 76), (112, 74, 52)]
# Dossier des polices DejaVu (paquet fonts-dejavu-core sous Debian) ; surchargeable par la variable POLICES.
POLICES = os.environ.get('POLICES', '/usr/share/fonts/truetype/dejavu')
F = {}
def police(n):
    if n not in F:
        F[n] = ImageFont.truetype(os.path.join(POLICES, 'DejaVuSansCondensed-Bold.ttf'), n)
    return F[n]

SCENES = {}
def S(cle, fond, para, legende):
    def deco(f):
        assert cle not in SCENES, cle
        SCENES[cle] = (fond, para, legende, f)
        return f
    return deco

def melange(a, b, t):
    return tuple(int(x + (y - x) * t) for x, y in zip(a, b))

CIELS = {"jour": ((72, 140, 208), (190, 222, 232)), "soir": ((60, 36, 92), (232, 132, 92)), "nuit": ((12, 12, 38), (52, 40, 90)),
         "gris": ((70, 76, 90), (148, 148, 152)), "ruine": ((64, 46, 46), (166, 112, 84)), "champ": ((100, 160, 208), (246, 222, 160)),
         "pluie": ((50, 62, 88), (112, 126, 148)), "aube": ((52, 62, 120), (250, 180, 130))}
SOLS = {"jour": (74, 142, 72), "soir": (66, 44, 72), "nuit": (30, 30, 58), "gris": (84, 86, 92), "ruine": (96, 74, 60), "champ": (150, 150, 60), "pluie": (60, 70, 84), "aube": (84, 100, 70)}
MURS = {"musee": ((92, 32, 40), (96, 56, 40)), "bureau": ((68, 82, 116), (112, 84, 64)), "labo": ((46, 100, 112), (150, 166, 170)),
        "salle": ((44, 38, 74), (120, 88, 56)), "dojo": ((150, 110, 80), (104, 72, 48)), "clair": ((176, 184, 196), (128, 112, 96)),
        "sombre": ((28, 26, 40), (52, 44, 48))}

def large_f(n):
    return ImageFont.truetype(os.path.join(POLICES, 'DejaVuSans-Bold.ttf'), n)

def cjk(n):
    return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', n, index=0)

class C:
    def __init__(self, fond, graine):
        self.r = random.Random(graine)
        self.im = Image.new('RGBA', (320, 180), NOIR)
        self.d = d = ImageDraw.Draw(self.im)
        d.fontmode = '1'
        r = self.r
        if fond in CIELS:
            h, b = CIELS[fond]
            for y in range(120):
                d.line([(0, y), (320, y)], fill=melange(h, b, int(y / 120 * 12) / 12))
            d.rectangle([0, 118, 320, 180], fill=SOLS[fond])
            for _ in range(130):
                x, y = r.randrange(320), r.randrange(120, 150); d.point((x, y), fill=melange(SOLS[fond], NOIR, .25))
            if fond == 'nuit':
                for _ in range(60): d.point((r.randrange(320), r.randrange(100)), fill=r.choice([BLANC, CYAN, JAUNE]))
                self.ell(270, 16, 288, 34, ARGENT, None)
            if fond == 'pluie':
                for _ in range(120): x, y = r.randrange(320), r.randrange(140); d.line([(x, y), (x - 3, y + 7)], fill=(150, 180, 215))
        elif fond in MURS:
            mur, sol = MURS[fond]
            d.rectangle([0, 0, 320, 114], fill=mur)
            for j in range(0, 114, 14):
                for i in range(-(j // 14 % 2) * 16, 320, 32): d.rectangle([i, j, i + 32, j + 14], outline=melange(mur, NOIR, .14))
            d.rectangle([0, 114, 320, 180], fill=sol)
            for i in range(-240, 600, 40): d.line([(160 + (i - 160) * .5, 114), (i, 180)], fill=melange(sol, NOIR, .22))
            d.line([(0, 114), (320, 114)], fill=NOIR)
        elif fond == 'espace':
            d.rectangle([0, 0, 320, 180], fill=(8, 8, 24))
            for _ in range(170): d.point((r.randrange(320), r.randrange(150)), fill=r.choice([BLANC, BLANC, CYAN, JAUNE, VIOLET]))
        elif fond == 'mer':
            d.rectangle([0, 0, 320, 180], fill=(34, 74, 128))
            for _ in range(90):
                x, y = r.randrange(320), r.randrange(150); d.line([(x, y), (x + 5, y)], fill=(60, 112, 164))
        else:
            raise ValueError(fond)

    # ---- formes
    def rect(s, x0, y0, x1, y1, c, o=NOIR): s.d.rectangle([x0, y0, x1, y1], fill=c, outline=o)
    def ell(s, x0, y0, x1, y1, c, o=NOIR): s.d.ellipse([x0, y0, x1, y1], fill=c, outline=o)
    def poly(s, pts, c, o=NOIR): s.d.polygon(pts, fill=c, outline=o)
    def line(s, pts, c=NOIR, w=1): s.d.line(pts, fill=c, width=w)
    def s(s_, nom, cx, base, ech=.5):
        G['poser'](s_.im, nom, s_.r, cx, base, ech)
        s_.d = ImageDraw.Draw(s_.im); s_.d.fontmode = '1'
    def t(s, texte, x, y, n=9, c=BLANC, fond=None, bord=None, a='mm'):
        f = police(n)
        bb = s.d.textbbox((x, y), texte, font=f, anchor=a)
        if fond or bord: s.d.rectangle([bb[0] - 3, bb[1] - 2, bb[2] + 3, bb[3] + 2], fill=fond, outline=bord or NOIR)
        s.d.text((x, y), texte, font=f, fill=c, anchor=a)
    def panneau(s, texte, x, y, n=9, fond=BLANC, c=NOIR, pied=0):
        if pied: s.line([(x, y), (x, y + pied)], BRUN, 3)
        s.t(texte, x, y, n, c, fond, NOIR)
    def fleche(s, x0, y0, x1, y1, c=JAUNE, w=3):
        s.line([(x0, y0), (x1, y1)], c, w)
        a = math.atan2(y1 - y0, x1 - x0)
        s.poly([(x1 + 3 * math.cos(a), y1 + 3 * math.sin(a)), (x1 - 8 * math.cos(a - .55), y1 - 8 * math.sin(a - .55)), (x1 - 8 * math.cos(a + .55), y1 - 8 * math.sin(a + .55))], c, c)
    def croix(s, x, y, t=10, c=ROUGE, w=4):
        s.line([(x - t, y - t), (x + t, y + t)], c, w); s.line([(x - t, y + t), (x + t, y - t)], c, w)
    def coche(s, x, y, t=6, c=VERT, w=3):
        s.line([(x - t, y), (x - t // 3, y + t * 2 // 3), (x + t, y - t)], c, w)
    def etoile(s, x, y, r, c, o=None):
        pts = [(x + (r if i % 2 == 0 else r * .42) * math.sin(i * math.pi / 5), y - (r if i % 2 == 0 else r * .42) * math.cos(i * math.pi / 5)) for i in range(10)]
        s.poly(pts, c, o or c)
    def bulle(s, texte, x, y, n=9, fond=BLANC, c=NOIR, queue=-1):
        f = police(n); bb = s.d.textbbox((x, y), texte, font=f, anchor='mm')
        s.poly([(x + queue * 6, bb[3] + 2), (x + queue * 15, bb[3] + 10), (x + queue * 1, bb[3] + 3)], fond, NOIR)
        s.rect(bb[0] - 5, bb[1] - 4, bb[2] + 5, bb[3] + 4, fond)
        s.d.text((x, y), texte, font=f, fill=c, anchor='mm')

    # ---- drapeaux
    def drapeau(s, code, x, y, w=30, mat=0):
        h = w * 2 // 3
        if code == 'suisse': w = h
        if mat: s.line([(x - 1, y - 1), (x - 1, y + h + mat)], ARGENT, 2)
        im = Image.new('RGBA', (60, 40)); d = ImageDraw.Draw(im)
        def H(*cs):
            for i, c in enumerate(cs): d.rectangle([0, i * 40 // len(cs), 60, (i + 1) * 40 // len(cs)], fill=c)
        def V(*cs):
            for i, c in enumerate(cs): d.rectangle([i * 60 // len(cs), 0, (i + 1) * 60 // len(cs), 40], fill=c)
        def et(cx, cy, r, c):
            d.polygon([(cx + (r if i % 2 == 0 else r * .42) * math.sin(i * math.pi / 5), cy - (r if i % 2 == 0 else r * .42) * math.cos(i * math.pi / 5)) for i in range(10)], fill=c)
        def croissant(cx, cy, r, c, f):
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c); d.ellipse([cx - r + 4, cy - r + 1, cx + r + 2, cy + r - 3], fill=f)
        B, W_, Rg, J, Vt, N = (30, 60, 150), (240, 240, 236), (206, 40, 48), (250, 208, 44), (24, 134, 68), (16, 16, 16)
        if code == 'france': V((0, 50, 140), W_, Rg)
        elif code == 'usa':
            H(*[Rg if i % 2 == 0 else W_ for i in range(13)]); d.rectangle([0, 0, 28, 21], fill=B)
            for j in range(4):
                for i in range(5): d.rectangle([3 + i * 5, 3 + j * 5, 4 + i * 5, 4 + j * 5], fill=W_)
        elif code == 'japon': H(W_); d.ellipse([18, 8, 42, 32], fill=Rg)
        elif code == 'chine':
            H(Rg); et(12, 12, 8, J)
            for p in [(24, 4), (28, 10), (28, 18), (24, 24)]: et(*p, 3, J)
        elif code == 'suisse':
            im = Image.new('RGBA', (40, 40), Rg); d = ImageDraw.Draw(im); d.rectangle([16, 7, 24, 33], fill=W_); d.rectangle([7, 16, 33, 24], fill=W_)
        elif code == 'uk':
            H(B); d.line([(0, 0), (60, 40)], fill=W_, width=9); d.line([(0, 40), (60, 0)], fill=W_, width=9)
            d.line([(0, 0), (60, 40)], fill=Rg, width=3); d.line([(0, 40), (60, 0)], fill=Rg, width=3)
            d.rectangle([23, 0, 37, 40], fill=W_); d.rectangle([0, 13, 60, 27], fill=W_); d.rectangle([26, 0, 34, 40], fill=Rg); d.rectangle([0, 16, 60, 24], fill=Rg)
        elif code == 'belgique': V(N, J, Rg)
        elif code == 'russie': H(W_, B, Rg)
        elif code == 'ukraine': H((0, 90, 190), J)
        elif code == 'ouzbek':
            H((30, 160, 200), W_, Vt); d.line([(0, 13), (60, 13)], fill=Rg); d.line([(0, 26), (60, 26)], fill=Rg); croissant(10, 7, 5, W_, (30, 160, 200))
        elif code == 'coreesud':
            H(W_); d.pieslice([20, 10, 40, 30], 180, 360, fill=Rg); d.pieslice([20, 10, 40, 30], 0, 180, fill=B)
            for cx, cy in [(8, 7), (50, 7), (8, 31), (50, 31)]:
                for k in range(3): d.line([(cx - 4, cy - 3 + k * 3 + (0)), (cx + 5, cy - 3 + k * 3)], fill=N)
        elif code == 'pologne': H(W_, Rg)
        elif code == 'roumanie': V((0, 45, 135), J, Rg)
        elif code == 'moldavie': V((0, 60, 160), J, Rg); d.ellipse([26, 14, 34, 26], fill=(130, 84, 40))
        elif code == 'israel':
            H(W_); d.rectangle([0, 4, 60, 9], fill=(0, 56, 168)); d.rectangle([0, 30, 60, 35], fill=(0, 56, 168))
            d.line([(30, 12), (37, 24), (23, 24), (30, 12)], fill=(0, 56, 168), width=2); d.line([(30, 28), (23, 16), (37, 16), (30, 28)], fill=(0, 56, 168), width=2)
        elif code == 'palestine': H(N, W_, Vt); d.polygon([(0, 0), (26, 20), (0, 40)], fill=Rg)
        elif code == 'iran': H(Vt, W_, Rg); d.ellipse([27, 16, 33, 24], fill=Rg); d.line([(30, 14), (30, 26)], fill=Rg, width=2)
        elif code == 'liban': H(Rg, W_, W_, Rg); d.polygon([(30, 11), (42, 28), (33, 27), (33, 31), (27, 31), (27, 27), (18, 28)], fill=Vt)
        elif code == 'pakistan': H((1, 65, 28)); d.rectangle([0, 0, 15, 40], fill=W_); croissant(36, 21, 10, W_, (1, 65, 28)); et(44, 13, 4, W_)
        elif code == 'taiwan':
            H(Rg); d.rectangle([0, 0, 30, 20], fill=(0, 30, 130))
            for k in range(12): a = k * .524; d.line([(15, 10), (15 + 9 * math.cos(a), 10 + 9 * math.sin(a))], fill=W_)
            d.ellipse([11, 6, 19, 14], fill=W_)
        elif code == 'coreenord':
            H((2, 62, 148)); d.rectangle([0, 7, 60, 33], fill=W_); d.rectangle([0, 9, 60, 31], fill=Rg); d.ellipse([10, 11, 28, 29], fill=W_); et(19, 20, 8, Rg)
        elif code == 'bielorussie':
            H(Rg, Rg, Vt); d.rectangle([0, 0, 9, 40], fill=W_)
            for yy in range(2, 40, 6): d.polygon([(4, yy), (8, yy + 3), (4, yy + 6), (0, yy + 3)], fill=Rg)  # yy : ne pas écraser y (position du drapeau)
        elif code == 'ue':
            H((0, 51, 153))
            for k in range(12): et(30 + 13 * math.sin(k * .524), 20 - 13 * math.cos(k * .524), 3, J)
        elif code == 'bresil': H((0, 140, 60)); d.polygon([(30, 4), (56, 20), (30, 36), (4, 20)], fill=J); d.ellipse([21, 11, 39, 29], fill=B); d.line([(22, 18), (38, 23)], fill=W_)
        elif code == 'inde':
            H((255, 153, 51), W_, (19, 136, 8)); d.ellipse([24, 14, 36, 26], outline=B);
            for k in range(8): a = k * .785; d.line([(30, 20), (30 + 6 * math.cos(a), 20 + 6 * math.sin(a))], fill=B)
        elif code == 'kenya':
            H(N, Rg, Vt); d.rectangle([0, 12, 60, 14], fill=W_); d.rectangle([0, 26, 60, 28], fill=W_); d.ellipse([24, 6, 36, 34], fill=Rg, outline=W_); d.line([(30, 7), (30, 33)], fill=W_, width=2)
        elif code == 'nigeria': V((0, 135, 81), W_, (0, 135, 81))
        elif code == 'ethiopie': H(Vt, J, Rg); d.ellipse([20, 10, 40, 30], fill=(15, 71, 175)); et(30, 20, 8, J)
        elif code == 'afsud':
            H(Rg, (0, 20, 137)); d.polygon([(0, 0), (10, 0), (34, 14), (60, 14), (60, 26), (34, 26), (10, 40), (0, 40)], fill=W_)
            d.polygon([(0, 0), (6, 0), (32, 17), (60, 17), (60, 23), (32, 23), (6, 40), (0, 40)], fill=Vt); d.polygon([(0, 5), (22, 20), (0, 35)], fill=J); d.polygon([(0, 9), (17, 20), (0, 31)], fill=N)
        elif code == 'rdc': H((0, 127, 255)); d.line([(0, 42), (62, 0)], fill=J, width=14); d.line([(0, 42), (62, 0)], fill=Rg, width=9); et(11, 11, 8, J)
        elif code == 'maroc':
            H((193, 39, 45)); pts = [(30 + 12 * math.sin(k * 2.513), 21 - 12 * math.cos(k * 2.513)) for k in range(6)]; d.line(pts, fill=(0, 98, 51), width=2)
        elif code == 'egypte': H(Rg, W_, N); d.polygon([(30, 14), (36, 19), (33, 25), (27, 25), (24, 19)], fill=(192, 147, 0))
        elif code == 'algerie':
            V((0, 98, 51), W_); d.ellipse([20, 10, 40, 30], fill=(210, 16, 52)); half = W_
            d.ellipse([25, 12, 43, 28], fill=W_); d.rectangle([25, 12, 29, 12], fill=W_); et(35, 20, 6, (210, 16, 52))
        else: raise ValueError(code)
        im = im.resize((w, h), Image.NEAREST)
        s.im.paste(im, (int(x), int(y)))
        s.d.rectangle([x, y, x + w, y + h], outline=NOIR)

    # ---- personnages
    def perso(s, x, base, h=44, c=BLEU, pose='debout', peau=None, chev=None, long=False, dos=False, bas=None):
        r = s.r
        peau = peau or r.choice(PEAUX); chev = chev or r.choice([(40, 28, 22), (110, 70, 36), (30, 30, 34), (190, 140, 70)])
        t = max(7, int(h * .26)); yt = base - h; yc = yt + t; yh = base - int(h * .36)
        bas = bas or (44, 44, 62)
        if pose == 'assis': yh = base - int(h * .22)
        w = max(4, int(h * .15))
        if pose == 'assis':
            s.line([(x - 2, yh), (x - w - 4, yh + 1), (x - w - 4, base)], bas, 4)
        else:
            s.line([(x - w // 2, yh), (x - w, base)], bas, max(3, h // 12)); s.line([(x + w // 2, yh), (x + w, base)], bas, max(3, h // 12))
        ep = yc + 3; bl = int(h * .28); e = max(2, h // 16)
        bras = {'debout': ((-w - 4, bl), (w + 4, bl)), 'assis': ((-w - 7, bl // 2 + 3), (w + 4, bl)), 'leve': ((-w - 8, -bl + 3), (w + 8, -bl + 3)),
                'tend': ((-w - 4, bl), (w + 13, 3)), 'tendg': ((-w - 13, 3), (w + 4, bl)), 'porte': ((-3, bl // 2 + 4), (3, bl // 2 + 4)), 'montre': ((-w - 4, bl), (w + 9, -bl // 2))}[pose]
        for sens, (dx, dy) in zip((-1, 1), bras):
            s.line([(x + sens * w, ep), (x + dx, ep + dy)], c, e + 1); s.ell(x + dx - e + 1, ep + dy - e + 1, x + dx + e - 1, ep + dy + e - 1, peau, None)
        s.rect(x - w, yc + 1, x + w, yh, c)
        if long: s.rect(x - t // 2 - 2, yt + 2, x + t // 2 + 2, yc + 5, chev, None)
        s.ell(x - t // 2, yt, x + t // 2, yc + 1, chev if dos else peau)
        if not dos:
            s.d.chord([x - t // 2, yt, x + t // 2, yc + 1], 190, 350, fill=chev)
            s.d.point((x - 2, yt + t // 2 + 1), fill=NOIR); s.d.point((x + 2, yt + t // 2 + 1), fill=NOIR)
    def judoka(s, x, base, h=60, gi=BLANC, pose='debout', ceinture=NOIR):
        peau = (150, 100, 70); ombre = melange(gi, NOIR, .3)
        t = int(h * .23); yt = base - h; yc = yt + t; yh = base - int(h * .34); w = int(h * .22)
        if pose == 'genou':
            dy = int(h * .18); yt += dy; yc += dy; yh += dy
            s.line([(x - 4, yh), (x - w - 4, base - 3)], gi, h // 8); s.line([(x + 4, yh), (x + w, yh + 2), (x + w, base)], gi, h // 8)
        else:
            s.line([(x - w // 2, yh), (x - w + 1, base - 2)], gi, h // 7); s.line([(x + w // 2, yh), (x + w - 1, base - 2)], gi, h // 7)
            s.line([(x - w - 3, base), (x - w + 3, base)], peau, 3); s.line([(x + w - 3, base), (x + w + 3, base)], peau, 3)
        ep = yc + 4
        bras = {'debout': ((-w - 5, int(h * .3)), (w + 5, int(h * .3))), 'genou': ((-w - 3, int(h * .25)), (w + 3, int(h * .25))),
                'leve': ((-w - 9, -int(h * .2)), (w + 9, -int(h * .2))), 'saisieD': ((-w - 3, int(h * .25)), (w + 14, 5)), 'saisieG': ((-w - 14, 5), (w + 3, int(h * .25)))}[pose]
        for sens, (dx, dy) in zip((-1, 1), bras):
            s.line([(x + sens * (w - 2), ep), (x + dx, ep + dy)], gi, max(4, h // 9)); s.ell(x + dx - 3, ep + dy - 3, x + dx + 3, ep + dy + 3, peau)
        s.poly([(x - w, yc + 1), (x + w, yc + 1), (x + w - 3, yh + 4), (x - w + 3, yh + 4)], gi)
        s.line([(x - 6, yc + 2), (x + 3, yh - 5)], ombre, 2); s.line([(x + 6, yc + 2), (x, yc + 10)], ombre, 2)
        s.rect(x - w + 2, yh - 6, x + w - 2, yh - 2, ceinture); s.line([(x - 2, yh - 2), (x - 5, yh + 6)], ceinture, 2); s.line([(x + 1, yh - 2), (x + 4, yh + 6)], ceinture, 2)
        s.ell(x - t // 2, yt, x + t // 2, yc + 2, peau); s.d.chord([x - t // 2, yt, x + t // 2, yc + 2], 195, 345, fill=(24, 20, 20))
        s.d.point((x - 2, yt + t // 2 + 2), fill=NOIR); s.d.point((x + 3, yt + t // 2 + 2), fill=NOIR)
    def duel(s, x, base, h=58, g=BLANC, dr=BLEU):
        s.judoka(x - 19, base, h, g, 'saisieD'); s.judoka(x + 19, base - 1, h - 5, dr, 'saisieG')
    def tatami(s, y=112):
        s.poly([(20, y), (300, y), (320, 150), (0, 150)], JAUNE); s.poly([(56, y + 6), (264, y + 6), (286, 144), (34, 144)], (86, 160, 90))
    def nom(s, texte, x, y): s.t(texte, x, y, 8, NOIR, JAUNE)
    def foule(s, y, n=24, x0=6, x1=314, h=22, pose=None):
        for i in range(n):
            s.perso(int(x0 + (x1 - x0) * i / max(1, n - 1)), y + s.r.randint(-3, 3), h, s.r.choice([ROUGE, BLEU, VERT, OR, VIOLET, BLANC, ORANGE]), pose or s.r.choice(['debout', 'leve']))
    def gradins(s, y0=30, y1=96):
        s.rect(0, y0, 320, y1, (40, 34, 56))
        for y in range(y0 + 3, y1 - 4, 8):
            for x in range(2 + (y // 8 % 2) * 4, 320, 8):
                s.rect(x, y + 3, x + 5, y + 7, s.r.choice([BLEUF, BORDEAUX, BRONZE, GRISF, VERTF, ARGENT]), None); s.ell(x + 1, y, x + 4, y + 3, s.r.choice(PEAUX), None)

    # ---- objets
    def medaille(s, x, y, r=12, c=OR, ruban=True):
        if ruban:
            s.poly([(x - r, y - 2 * r), (x - r // 2, y - 2 * r), (x + 2, y - r + 2), (x - 4, y - r + 3)], BLEU); s.poly([(x + r, y - 2 * r), (x + r // 2, y - 2 * r), (x - 2, y - r + 2), (x + 4, y - r + 3)], ROUGE)
        s.ell(x - r, y - r, x + r, y + r, c); s.ell(x - r + 3, y - r + 3, x + r - 3, y + r - 3, melange(c, BLANC, .25), c); s.etoile(x, y, r * .55, BLANC)
    def podium(s, x, base, w=30):
        for dx, h, c, n in [(-w, 24, ARGENT, '2'), (0, 34, OR, '1'), (w, 16, BRONZE, '3')]:
            s.rect(x + dx - w // 2, base - h, x + dx + w // 2, base, c); s.t(n, x + dx, base - h // 2, 10, NOIR)
    def ecran(s, x0, y0, x1, y1, c=NOIR, pied=True):
        s.rect(x0 - 4, y0 - 4, x1 + 4, y1 + 4, GRISF); s.rect(x0, y0, x1, y1, c)
        if pied: s.rect((x0 + x1) // 2 - 4, y1 + 4, (x0 + x1) // 2 + 4, y1 + 12, GRIS); s.rect((x0 + x1) // 2 - 18, y1 + 12, (x0 + x1) // 2 + 18, y1 + 16, GRIS)
    def tel(s, x, y, w=34, h=62, c=BLEU):
        s.rect(x, y, x + w, y + h, (50, 52, 64)); s.rect(x + 3, y + 7, x + w - 3, y + h - 9, c); s.ell(x + w // 2 - 3, y + h - 8, x + w // 2 + 3, y + h - 2, NOIR, GRIS)
    def table(s, x0, x1, y, base, c=BRUN):
        s.rect(x0, y, x1, y + 7, c); s.rect(x0 + 8, y + 7, x0 + 13, base, c); s.rect(x1 - 13, y + 7, x1 - 8, base, c)
    def feuille(s, x, y, w=22, h=28, lignes=True, c=BLANC):
        s.rect(x, y, x + w, y + h, c)
        if lignes:
            for j in range(y + 5, y + h - 3, 5): s.line([(x + 3, j), (x + w - 3 - s.r.randint(0, 5), j)], GRIS)
    def calendrier(s, x, y, haut, gros, w=44, entoure=False):
        s.rect(x, y, x + w, y + 40, BLANC); s.rect(x, y, x + w, y + 12, ROUGE); s.t(haut, x + w // 2, y + 6, 8, BLANC); s.t(gros, x + w // 2, y + 26, 17, NOIR)
        if entoure: s.d.ellipse([x + 6, y + 13, x + w - 6, y + 39], outline=ROUGE, width=2)
    def valise(s, x, base, c=BRUN, w=16):
        s.d.arc([x + 4, base - w - 5, x + w - 4, base - w + 5], 180, 360, fill=NOIR, width=2); s.rect(x, base - w + 1, x + w, base, c)
    def maison(s, x, base, w=26, h=26, toit=ROUGE, lum=True, mur=BLANC):
        s.rect(x, base - h, x + w, base, mur); s.poly([(x - 3, base - h), (x + w // 2, base - h - w // 2), (x + w + 3, base - h)], toit)
        s.rect(x + w // 2 - 3, base - 10, x + w // 2 + 3, base, BRUN); s.rect(x + 4, base - h + 5, x + 10, base - h + 11, JAUNE if lum else GRISF)
    def bat(s, x, base, w, h, c=GRIS, lum=.7, toit=None):
        s.rect(x, base - h, x + w, base, c)
        for j in range(base - h + 5, base - 8, 9):
            for i in range(x + 4, x + w - 6, 9): s.rect(i, j, i + 4, j + 4, JAUNE if s.r.random() < lum else (36, 40, 62), None)
        if toit: s.poly([(x - 3, base - h), (x + w // 2, base - h - 16), (x + w + 3, base - h)], toit)
    def fumee(s, x, y, n=7, c=GRIS):
        for k in range(n):
            rr = 5 + k; cx = x + s.r.randint(-6, 6) + k * 3; cy = y - k * 7; s.ell(cx - rr, cy - rr // 1.5, cx + rr, cy + rr // 1.5, melange(c, BLANC, k / n * .4), None)
    def flamme(s, x, base, t=14):
        for c, k in [(ROUGE, 1), (ORANGE, .68), (JAUNE, .36)]:
            u = t * k; s.poly([(x - u, base), (x - u * .6, base - u), (x + s.r.randint(-3, 3), base - u * 2.1), (x + u * .7, base - u * .9), (x + u, base)], c, c)
    def bougie(s, x, base, h=20):
        s.rect(x - 4, base - h, x + 4, base, BLANC); s.line([(x, base - h), (x, base - h - 3)], NOIR); s.flamme(x, base - h - 3, 4)
    def coeur(s, x, y, t=20, c=ROUGE):
        s.ell(x - t, y - t * .7, x, y + t * .3, c, c); s.ell(x, y - t * .7, x + t, y + t * .3, c, c); s.poly([(x - t + 1, y), (x, y + t), (x + t - 1, y), (x, y - t * .3)], c, c)
    def bateau(s, x, y, w=60, pav=None, charge=True):
        s.poly([(x, y), (x + w, y), (x + w - 9, y + 14), (x + 9, y + 14)], BORDEAUX)
        if charge:
            for i, c in enumerate([VERT, OR, BLEU]): s.rect(x + 8 + i * (w - 30) // 3, y - 9, x + 6 + (i + 1) * (w - 30) // 3, y, c)
        s.rect(x + w - 17, y - 18, x + w - 6, y, BLANC); s.rect(x + w - 15, y - 15, x + w - 9, y - 11, CYAN)
        if pav: s.drapeau(pav, x + w - 20, y - 34, 18, 5)
    def robot(s, x, base, h=50, c=ARGENT, oeil=CYAN):
        u = h / 50
        R = lambda a, b, cc, dd, col: s.rect(x + a * u, base + b * u, x + cc * u, base + dd * u, col)
        R(-11, -50, 11, -33, c); R(-7, -45, -2, -40, oeil); R(2, -45, 7, -40, oeil); R(-9, -31, 9, -12, melange(c, NOIR, .3)); R(-4, -26, 4, -19, OR)
        R(-8, -12, -3, 0, GRISF); R(3, -12, 8, 0, GRISF); s.line([(x, base - 50 * u), (x, base - 56 * u)], GRIS, 2); s.ell(x - 2, base - 59 * u, x + 2, base - 55 * u, ROUGE)
        s.line([(x - 9 * u, base - 28 * u), (x - 17 * u, base - 18 * u)], c, 3); s.line([(x + 9 * u, base - 28 * u), (x + 17 * u, base - 18 * u)], c, 3)
    def capuche(s, x, base, h=70, c=GRIS, oeil=BLANC):
        u = h / 70
        s.poly([(x - 26 * u, base), (x - 18 * u, base - 36 * u), (x - 15 * u, base - 58 * u), (x, base - 70 * u), (x + 15 * u, base - 58 * u), (x + 18 * u, base - 36 * u), (x + 26 * u, base)], c)
        s.ell(x - 11 * u, base - 60 * u, x + 11 * u, base - 34 * u, (14, 12, 20))
        s.rect(x - 6 * u, base - 50 * u, x - 2 * u, base - 47 * u, oeil, None); s.rect(x + 2 * u, base - 50 * u, x + 6 * u, base - 47 * u, oeil, None)
    def jalo(s, x, base, h=80, pose='salut'):
        u = h / 80
        P = lambda pts, c, o=NOIR: s.poly([(x + a * u, base + b * u) for a, b in pts], c, o)
        s.line([(x - 8 * u, base - 14 * u), (x - 12 * u, base)], NOIR, 3); s.line([(x + 4 * u, base - 14 * u), (x + 8 * u, base)], NOIR, 3)
        P([(-18, -55), (16, -57), (19, -34), (11, -18), (-4, -9), (-24, -6), (-12, -16), (-17, -30)], VERT)
        s.line([(x + 10 * u, base - 48 * u), (x + 11 * u, base - 30 * u)], (160, 226, 130), 3)
        for dx in (-8, 4):
            s.ell(x + (dx - 3) * u, base - 46 * u, x + (dx + 4) * u, base - 38 * u, BLANC); s.rect(x + dx * u, base - 43 * u, x + (dx + 2) * u, base - 40 * u, NOIR, None)
        s.line([(x - 9 * u, base - 31 * u), (x - 2 * u, base - 28 * u), (x + 7 * u, base - 32 * u)], NOIR, 2)
        P([(-34, -54), (-20, -70), (0, -76), (20, -70), (34, -56), (14, -58), (0, -62), (-14, -57)], (28, 28, 44))
        s.line([(x - 30 * u, base - 55 * u), (x - 14 * u, base - 59 * u), (x, base - 64 * u), (x + 14 * u, base - 60 * u), (x + 30 * u, base - 57 * u)], OR, 2)
        for rr, c in [(5, BLEU), (3, BLANC), (1.5, ROUGE)]: s.ell(x - rr * u, base - (68 + rr) * u, x + rr * u, base - (68 - rr) * u, c, None)
        dx, dy = (34, -52) if pose == 'salut' else (30, -22)
        s.line([(x + 15 * u, base - 32 * u), (x + dx * u, base + dy * u)], VERTF, 4); s.line([(x - 16 * u, base - 32 * u), (x - 29 * u, base - 22 * u)], VERTF, 4)

    # ---- cartes
    def forme(s, pts, c=VERT, o=VERTF, dx=0, dy=0, k=1):
        s.poly([(dx + x * k, dy + y * k) for x, y in pts], c, o)
    def japon(s, dx=0, dy=0, k=1, c=VERT):
        s.forme([(70, 6), (84, 2), (98, 12), (88, 18), (80, 16), (72, 22), (68, 14)], c, VERTF, dx, dy, k)
        s.forme([(68, 26), (76, 30), (74, 46), (70, 62), (58, 70), (46, 74), (40, 82), (30, 80), (20, 86), (14, 82), (26, 74), (40, 68), (50, 62), (58, 50), (62, 36)], c, VERTF, dx, dy, k)
        s.forme([(22, 90), (34, 86), (36, 92), (24, 96)], c, VERTF, dx, dy, k)
        s.forme([(6, 86), (16, 88), (16, 100), (10, 108), (4, 98)], c, VERTF, dx, dy, k)
    def monde(s, x0=10, y0=6, k=1.0, c=VERT):
        for pts in [[(10, 14), (34, 6), (70, 10), (84, 20), (68, 32), (64, 46), (52, 52), (46, 40), (24, 34)], [(58, 62), (76, 58), (92, 68), (84, 90), (72, 112), (66, 94)],
                    [(132, 14), (152, 8), (166, 18), (156, 34), (136, 36), (130, 26)], [(134, 44), (164, 42), (180, 60), (170, 66), (162, 94), (150, 96), (146, 72), (130, 60)],
                    [(170, 12), (216, 4), (274, 10), (282, 28), (258, 34), (252, 54), (232, 50), (226, 66), (214, 48), (196, 56), (182, 40), (166, 36)], [(244, 80), (268, 76), (280, 90), (268, 102), (248, 98)]]:
            s.forme(pts, c, VERTF, x0, y0, k)
    def moyenorient(s):
        terre = (196, 164, 104)
        s.forme([(0, 0), (320, 0), (320, 150), (262, 150), (250, 120), (214, 108), (196, 88), (170, 80), (158, 100), (190, 126), (230, 134), (214, 150), (120, 150), (86, 100), (70, 66), (74, 40), (40, 36), (0, 44)], terre, BRUN)
        s.forme([(0, 60), (50, 58), (72, 72), (60, 150), (0, 150)], terre, BRUN)
    def afrique(s, dx, dy, k=1.0, c=OR):
        s.forme([(26, 10), (46, 6), (62, 12), (70, 12), (74, 28), (90, 38), (78, 46), (74, 60), (62, 82), (52, 94), (44, 80), (44, 62), (36, 52), (20, 50), (10, 36), (14, 22)], c, BRUN, dx, dy, k)
        s.forme([(84, 66), (90, 62), (88, 82), (82, 86)], c, BRUN, dx, dy, k)
    def france(s, dx, dy, k=1.0, c=(86, 120, 180)):
        s.forme([(46, 2), (62, 10), (72, 16), (96, 22), (88, 38), (90, 48), (82, 56), (92, 66), (90, 84), (76, 90), (62, 86), (58, 96), (40, 92), (18, 86), (24, 62), (22, 48), (14, 40), (0, 32), (6, 24), (24, 26), (28, 16), (40, 12)], c, BLANC, dx, dy, k)

    def finir(s, annee, legende, fiction):
        d = s.d
        d.rectangle([0, 149, 320, 180], fill=(18, 14, 26)); d.line([(0, 149), (320, 149)], fill=OR)
        def large(txt, n): return d.textlength(txt, font=large_f(n))
        lignes = None
        for n in (11, 10):
            if large(legende, n) <= 308: lignes = [legende]; break
        if not lignes:
            for n in (10, 9, 8):
                mots = legende.split(' ')
                meilleur = None
                for i in range(1, len(mots)):
                    a, b = ' '.join(mots[:i]), ' '.join(mots[i:])
                    score = max(large(a, n), large(b, n)) + (0 if mots[i - 1] == '·' or mots[i] == '·' else 40)
                    if max(large(a, n), large(b, n)) <= 308 and (meilleur is None or score < meilleur[0]): meilleur = (score, [a.rstrip(' ·'), b.lstrip('· ')])
                if meilleur: lignes = meilleur[1]; break
        assert lignes, legende
        ys = [165] if len(lignes) == 1 else [158, 171]
        for l, y in zip(lignes, ys): d.text((160, y), l, font=large_f(n), fill=BLANC, anchor='mm')
        w = int(d.textlength(str(annee), font=large_f(11)))
        d.rectangle([5, 3, 13 + w, 16], fill=NOIR, outline=OR); d.text((9, 10), str(annee), font=large_f(11), fill=JAUNE, anchor='lm')
        if fiction: s.t('ANTICIPATION', 312, 9, 8, BLANC, NOIR, VIOLET, a='rm')
        return s.im.convert('RGB').resize((1280, 720), Image.NEAREST).quantize(160, dither=Image.Dither.NONE)
