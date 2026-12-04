# Génère les vignettes pixel art des fiches de culture pop, fun facts et easter eggs (src/data/popculture.ts).
#   python3 contenu/generer_images_culture.py               → contenu/images-culture/culture/<année>-<titre>.png
#   python3 contenu/generer_images_culture.py --planche     → + contenu/images-culture/planche.png (aperçu de toutes)
# Puis envoyer le dossier dans le bucket S3, sous musee/culture/ (voir README, « Images de la culture pop ») :
#   rclone copy contenu/images-culture/culture esiea:jalapeville-media/preprod/musee/culture --progress
# Chaque image fait 320×320 (64×64 pixels agrandis 5 fois, comme les décors). Le nom vient de l'année et du titre
# (même calcul que popImage() dans src/data/popculture.ts) : ajouter ou renommer une trouvaille, relancer le script,
# renvoyer les nouvelles images. Une trouvaille sans image garde sa vignette dessinée en CSS.
# Les dessins restent génériques (objets, animaux, symboles) : aucun personnage ni logo protégé.
import math, os, re, sys, unicodedata
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src', 'data', 'popculture.ts')
OUT = os.path.join(ROOT, 'contenu', 'images-culture', 'culture')
N = 64  # pixels de dessin
SCALE = 5

# ---------- Lecture de popculture.ts ----------
def read_items():
    items, year = [], None
    for line in open(SRC, encoding='utf-8'):
        m = re.match(r"\s+(\d{4}): \{", line)
        if m:
            year = int(m.group(1))
        m = re.search(r"\{ tag: '([^']+)', title: '([^']+)', text: '([^']*)'", line)
        if m and year:
            items.append((year, m.group(1), m.group(2), m.group(3)))
    return items

def slug(title):  # identique à popSlug() dans popculture.ts
    t = unicodedata.normalize('NFD', title.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t[:48].rstrip('-')

# ---------- Palette (celle des sprites du jeu) ----------
def hexc(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
INK = hexc('#12050c')
W = hexc('#f4ead6'); GRAY = hexc('#9a8fa0'); DGRAY = hexc('#5c4862'); STONE = hexc('#b8aca0')
RED = hexc('#c0303a'); DRED = hexc('#7a1426'); ORANGE = hexc('#ff8a3c'); GOLD = hexc('#ecc858'); BROWN = hexc('#8a5a2a')
GREEN = hexc('#6fd04a'); DGREEN = hexc('#2f7a2a'); CYAN = hexc('#3ec7c7'); BLUE = hexc('#2f7fd0'); NAVY = hexc('#1c2a5a')
PURPLE = hexc('#b36bff'); PINK = hexc('#ff5fd2'); SKIN = hexc('#d8a070'); BLACK = hexc('#2e2034'); SNOW = hexc('#dff4ff')
TAG = {'MÈME': RED, 'INTERNET': BLUE, 'JEU VIDÉO': GREEN, 'ÉCRANS': PURPLE, 'MUSIQUE': ORANGE, 'SPORT': hexc('#1f9a8a'),
       'SCIENCE': CYAN, 'FUN FACT': GOLD, 'EASTER EGG': PINK}

def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def light(c, t=0.35): return mix(c, (255, 255, 255), t)
def dark(c, t=0.35): return mix(c, (0, 0, 0), t)

# ---------- Primitives (coordonnées en pixels de dessin, bornes incluses) ----------
class Pix:
    def __init__(self, bg):
        self.im = Image.new('RGB', (N, N), bg)
        self.d = ImageDraw.Draw(self.im)
    def px(self, x, y, c):
        if 0 <= x < N and 0 <= y < N: self.im.putpixel((int(x), int(y)), c)
    def rect(self, x0, y0, x1, y1, c): self.d.rectangle([x0, y0, x1, y1], fill=c)
    def box(self, x0, y0, x1, y1, c, hl=True):  # bloc ombré au contour sombre
        self.d.rectangle([x0, y0, x1, y1], fill=INK)
        self.d.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=c)
        if hl and x1 - x0 > 3 and y1 - y0 > 3:
            self.d.line([x0 + 1, y0 + 1, x1 - 2, y0 + 1], fill=light(c))
            self.d.line([x0 + 1, y0 + 1, x0 + 1, y1 - 2], fill=light(c))
            self.d.line([x0 + 2, y1 - 1, x1 - 1, y1 - 1], fill=dark(c))
            self.d.line([x1 - 1, y0 + 2, x1 - 1, y1 - 1], fill=dark(c))
    def disc(self, cx, cy, r, c, hl=True):
        self.d.ellipse([cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1], fill=INK)
        self.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c)
        if hl and r >= 3:
            self.d.ellipse([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], fill=c)
            self.d.arc([cx - r, cy - r, cx + r, cy + r], 135, 315, fill=light(c))
            self.d.arc([cx - r, cy - r, cx + r, cy + r], 315, 135, fill=dark(c))
    def ell(self, x0, y0, x1, y1, c):
        self.d.ellipse([x0 - 1, y0 - 1, x1 + 1, y1 + 1], fill=INK)
        self.d.ellipse([x0, y0, x1, y1], fill=c)
    def poly(self, pts, c, outline=True):
        self.d.polygon(pts, fill=c, outline=INK if outline else c)
    def line(self, pts, c, w=1): self.d.line(pts, fill=c, width=w)
    def ring(self, cx, cy, r, c, w=2):
        for k in range(w + 2):
            self.d.ellipse([cx - r - 1 + k - 1, cy - r - 1 + k - 1, cx + r + 1 - k + 1, cy + r + 1 - k + 1], outline=INK if k in (0, w + 1) else c)
    def text(self, s, cx, y, c=W, scale=1):
        draw_text(self, s, cx, y, c, scale)
    def shadow(self, cx, y, w):
        self.d.ellipse([cx - w, y - 1, cx + w, y + 2], fill=dark(self.im.getpixel((cx, min(N - 1, y + 3))), 0.4))

# Petite police 3×5 (majuscules, chiffres) pour les étiquettes dessinées dans les images.
FONT = {
    'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'D': '110101101101110', 'E': '111100110100111',
    'F': '111100110100100', 'G': '011100101101011', 'H': '101101111101101', 'I': '111010010010111', 'J': '001001001101010',
    'K': '101101110101101', 'L': '100100100100111', 'M': '101111111101101', 'N': '110101101101101', 'O': '010101101101010',
    'P': '110101110100100', 'Q': '010101101110011', 'R': '110101110101101', 'S': '011100010001110', 'T': '111010010010010',
    'U': '101101101101111', 'V': '101101101101010', 'W': '101101111111101', 'X': '101101010101101', 'Y': '101101010010010',
    'Z': '111001010100111', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110',
    '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111',
    '9': '111101111001110', '.': '000000000000010', ',': '000000000010100', '-': '000000111000000', '?': '110001010000010',
    '!': '010010010000010', ':': '000010000010000', ')': '010001001001010', '(': '010100100100010', '/': '001001010100100',
    '+': '000010111010000', '#': '101111101111101', '$': '011110010011110', '%': '101001010100101', ' ': '000000000000000',
}

def draw_text(p, s, cx, y, c, scale=1):
    s = s.upper()
    w = len(s) * 4 * scale - scale
    x = cx - w // 2
    cells = []
    for ch in s:
        g = FONT.get(ch, FONT['?'])
        for i, bit in enumerate(g):
            if bit == '1':
                gx, gy = i % 3, i // 3
                for a in range(scale):
                    for b in range(scale):
                        cells.append((x + gx * scale + a, y + gy * scale + b))
        x += 4 * scale
    on = set(cells)
    if sum(c) > 300:  # texte clair : contour sombre pour rester lisible sur tout fond (un texte sombre n'en a pas besoin)
        for (a, b) in on:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1)):
                if (a + dx, b + dy) not in on: p.px(a + dx, b + dy, INK)
    for (a, b) in on: p.px(a, b, c)

# ---------- Fond : dégradé tramé de la couleur de la catégorie, sol, étincelles ----------
def background(tag, seed):
    base = TAG.get(tag, GOLD)
    top, bot = dark(base, 0.72), dark(base, 0.45)
    p = Pix(top)
    for y in range(N):
        t = y / (N - 1)
        for x in range(N):
            # trame ordonnée 2×2 : le dégradé garde l'aspect pixel art
            th = ((x % 2) * 2 + (y % 2)) / 4
            p.im.putpixel((x, y), bot if t > th * 0.9 + 0.05 else top)
    # halo derrière le motif
    for r, k in ((26, 0.12), (20, 0.2)):
        halo = light(bot, k)
        for y in range(N):
            for x in range(N):
                if (x - 32) ** 2 + (y - 30) ** 2 < r * r and (x + y) % 2 == 0: p.im.putpixel((x, y), halo)
    # sol
    p.rect(0, 54, N - 1, N - 1, dark(base, 0.78))
    p.line([0, 54, N - 1, 54], dark(base, 0.55))
    # étincelles
    rnd = seed
    for _ in range(7):
        rnd = (rnd * 1103515245 + 12345) & 0x7fffffff
        x, y = 3 + rnd % 58, 3 + (rnd >> 8) % 26
        if abs(x - 32) > 14 or y < 6:
            p.px(x, y, light(base, 0.5))
            if (rnd >> 16) % 3 == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): p.px(x + dx, y + dy, light(base, 0.2))
    return p

# ---------- Motifs (centrés vers (32, 30), au-dessus du sol en y = 54) ----------
def m_phone(p, label=None, screen=CYAN):
    p.shadow(32, 54, 12); p.box(21, 8, 43, 53, BLACK); p.rect(24, 13, 40, 46, screen)
    p.rect(29, 10, 35, 10, DGRAY); p.disc(32, 50, 1, DGRAY, False)
    for y in range(15, 45, 6): p.line([26, y, 38 - (y % 7), y], light(screen, 0.5))
    if label: p.text(label, 32, 26, W)
def m_pin_phone(p, label=None):
    m_phone(p, None, GREEN); p.rect(24, 13, 40, 46, hexc('#4aa83a'))
    for x in range(24, 41, 5): p.line([x, 13, x, 46], hexc('#3a8a2e'))
    for y in range(13, 47, 6): p.line([24, y, 40, y], hexc('#3a8a2e'))
    p.disc(32, 26, 5, RED); p.disc(32, 26, 2, W, False); p.poly([(28, 29), (36, 29), (32, 37)], RED)
def m_tablet(p, label=None):
    p.shadow(32, 54, 18); p.box(12, 12, 52, 50, BLACK); p.rect(15, 15, 49, 46, BLUE)
    p.rect(15, 15, 49, 20, light(BLUE)); p.disc(32, 48, 1, DGRAY, False)
    for k in range(3): p.box(18 + k * 10, 24, 25 + k * 10, 31, [GOLD, GREEN, PINK][k])
    for k in range(3): p.box(18 + k * 10, 34, 25 + k * 10, 41, [CYAN, ORANGE, PURPLE][k])
def m_screen(p, label=None, screen=PURPLE, play=True):
    p.shadow(32, 54, 18); p.rect(29, 46, 35, 52, DGRAY); p.box(22, 50, 42, 53, DGRAY)
    p.box(8, 12, 56, 47, BLACK); p.rect(11, 15, 53, 44, screen)
    for y in range(15, 45, 2): p.line([11, y, 53, y], dark(screen, 0.12))
    if play: p.poly([(28, 22), (28, 38), (40, 30)], W)
    if label: p.text(label, 32, 25 if not play else 38, W, 2 if len(label) <= 4 else 1)
def m_live(p, label=None):
    m_screen(p, None, hexc('#6a3fb0'), False); p.box(14, 18, 30, 25, RED); p.text('LIVE', 22, 19, W)
    p.disc(44, 33, 6, SKIN); p.rect(38, 39, 50, 44, BLUE)
def m_globe(p, label=None):
    p.shadow(32, 54, 14); p.disc(32, 29, 18, BLUE)
    p.poly([(22, 18), (30, 16), (33, 22), (27, 28), (22, 25)], GREEN, False)
    p.poly([(36, 30), (44, 28), (46, 36), (40, 42), (35, 38)], GREEN, False)
    p.poly([(18, 32), (24, 34), (22, 40)], GREEN, False)
    p.ring(32, 29, 18, light(BLUE), 1)
    if label: p.text(label, 32, 47, GOLD, 1)
def m_bubble(p, label='...', c=W, tc=None):
    p.shadow(32, 54, 16); p.box(10, 12, 54, 40, c); p.poly([(18, 39), (26, 39), (16, 48)], c)
    p.line([19, 39, 25, 39], c)
    p.text(label, 32, 22 if len(label) <= 6 else 23, tc or INK, 2 if len(label) <= 5 else 1)
def m_camera(p, label=None):
    p.shadow(32, 54, 18); p.box(10, 18, 54, 48, hexc('#c8a070')); p.box(16, 13, 28, 19, DGRAY)
    p.rect(11, 19, 53, 25, hexc('#8a5a3a')); p.disc(32, 34, 10, BLACK); p.disc(32, 34, 6, NAVY); p.px(29, 31, W); p.px(30, 31, W)
    p.box(44, 21, 50, 25, GOLD)
def m_gamepad(p, label=None, c=DGRAY):
    p.shadow(32, 54, 20); p.ell(8, 20, 30, 46, c); p.ell(34, 20, 56, 46, c); p.box(18, 20, 46, 40, c, False)
    p.rect(18, 21, 46, 39, c); p.rect(15, 30, 23, 32, INK); p.rect(18, 27, 20, 35, INK)
    p.disc(44, 28, 2, RED, False); p.disc(49, 32, 2, GREEN, False); p.disc(39, 32, 2, BLUE, False); p.disc(44, 36, 2, GOLD, False)
    if label: p.text(label, 32, 46, W, 1)
def m_handheld(p, label=None):
    p.shadow(32, 54, 24); p.box(6, 18, 15, 46, RED); p.box(49, 18, 58, 46, BLUE); p.box(14, 18, 50, 46, BLACK)
    p.rect(17, 21, 47, 43, CYAN); p.rect(17, 21, 47, 26, light(CYAN))
    p.disc(10, 26, 2, BLACK, False); p.disc(54, 36, 2, BLACK, False)
    if label: p.text(label, 32, 27, W, 2)
def m_cartridge(p, label=None):
    p.shadow(32, 54, 14); p.box(18, 10, 46, 52, STONE); p.rect(19, 10, 45, 13, GRAY); p.box(21, 18, 43, 38, RED)
    p.text('RETRO', 32, 26, W); p.rect(22, 46, 42, 51, DGRAY)
    for x in range(23, 42, 3): p.line([x, 47, x, 51], GOLD)
def m_blocks(p, label=None):
    p.shadow(32, 54, 22)
    def cube(x, y, top, side):
        p.poly([(x, y + 5), (x + 10, y), (x + 20, y + 5), (x + 10, y + 10)], top)
        p.poly([(x, y + 5), (x + 10, y + 10), (x + 10, y + 22), (x, y + 17)], side)
        p.poly([(x + 10, y + 10), (x + 20, y + 5), (x + 20, y + 17), (x + 10, y + 22)], dark(side, 0.25))
    cube(8, 26, STONE, GRAY); cube(36, 26, hexc('#c89060'), BROWN); cube(22, 14, light(GRAY), DGRAY)
def m_clapper(p, label=None):
    p.shadow(32, 54, 20); p.box(10, 24, 54, 50, BLACK)
    p.poly([(10, 16), (52, 8), (54, 15), (12, 23)], W)
    for k in range(5): p.poly([(14 + k * 8, 15 - k * 1.5), (18 + k * 8, 14 - k * 1.5), (20 + k * 8, 21 - k * 1.5), (16 + k * 8, 22 - k * 1.5)], BLACK, False)
    p.rect(11, 25, 53, 29, W)
    for k in range(5): p.rect(13 + k * 8, 25, 16 + k * 8, 29, BLACK)
    if label: p.text(label, 32, 36, GOLD, 2 if len(label) <= 4 else 1)
def m_note(p, label=None, c=ORANGE):
    p.shadow(30, 54, 14); p.box(22, 10, 26, 44, BLACK); p.box(40, 6, 44, 38, BLACK)
    p.poly([(22, 10), (44, 4), (44, 12), (22, 18)], BLACK); p.ell(12, 38, 25, 48, c); p.ell(30, 32, 43, 42, c)
    if label: p.text(label, 32, 47, W, 1)
def m_mic(p, label=None):
    p.shadow(32, 54, 10); p.disc(32, 16, 8, STONE);
    for y in range(11, 22, 2): p.line([26, y, 38, y], GRAY)
    p.box(29, 24, 35, 44, BLACK); p.box(24, 45, 40, 50, DGRAY)
    if label: p.text(label, 32, 30, GOLD, 1)
def m_headphones(p, label=None):
    p.shadow(32, 54, 18)
    p.d.arc([10, 8, 54, 52], 180, 360, fill=INK, width=6); p.d.arc([11, 9, 53, 51], 180, 360, fill=BLACK, width=4)
    p.box(7, 26, 18, 46, GREEN); p.box(46, 26, 57, 46, GREEN); p.rect(9, 28, 10, 44, light(GREEN)); p.rect(48, 28, 49, 44, light(GREEN))
    for k, x in enumerate((26, 32, 38)): p.rect(x - 1, 40 - k * 4 - (k % 2) * 3, x + 1, 46, ORANGE)
def m_ball(p, label=None):
    p.shadow(32, 54, 12); p.disc(32, 38, 13, W)
    p.poly([(29, 33), (35, 33), (37, 39), (32, 43), (27, 39)], BLACK, False)
    for a in range(0, 360, 72):
        x, y = 32 + 11 * math.cos(math.radians(a - 90)), 38 + 11 * math.sin(math.radians(a - 90))
        p.d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=BLACK)
    if label: p.text(label, 32, 8, GOLD, 2)
def m_redcard(p, label=None):
    m_ball(p); p.poly([(40, 6), (54, 9), (50, 30), (36, 27)], RED)
def m_rugby(p, label=None):
    p.shadow(32, 54, 16); p.ell(12, 22, 52, 46, hexc('#b8693a')); p.line([22, 34, 42, 34], W)
    for x in range(25, 41, 3): p.line([x, 32, x, 36], W)
    if label: p.text(label, 32, 8, GOLD, 2)
def m_trophy(p, label=None, c=GOLD):
    p.shadow(32, 54, 14); p.ring(16, 22, 6, c, 2); p.ring(48, 22, 6, c, 2)
    p.poly([(18, 10), (46, 10), (42, 30), (36, 36), (28, 36), (22, 30)], c)
    p.line([22, 12, 25, 28], light(c)); p.box(29, 36, 35, 44, c); p.box(22, 44, 42, 52, BROWN)
    if label: p.text(label, 32, 16, INK, 1)
def m_medal(p, label=None):
    p.shadow(32, 54, 10); p.poly([(22, 4), (30, 4), (34, 26), (28, 26)], BLUE); p.poly([(34, 4), (42, 4), (36, 26), (30, 26)], RED)
    p.disc(32, 36, 12, GOLD); p.disc(32, 36, 8, light(GOLD, 0.2), False)
    if label: p.text(label, 32, 33, INK, 1)
def m_stopwatch(p, label=None):
    p.shadow(32, 54, 14); p.box(29, 6, 35, 10, DGRAY); p.disc(32, 32, 18, W)
    p.disc(32, 32, 14, light(W, 0.3), False)
    for a in range(0, 360, 30):
        x, y = 32 + 15 * math.cos(math.radians(a)), 32 + 15 * math.sin(math.radians(a)); p.px(x, y, INK)
    p.line([32, 32, 32, 20], RED, 1); p.line([32, 32, 40, 32], INK, 1)
    if label: p.text(label, 32, 37, INK, 1)
def m_clock(p, label=None):
    m_stopwatch(p);
    if label: p.box(10, 42, 54, 52, BLACK); p.text(label, 32, 45, GREEN, 1)
def m_planet(p, label=None, c=hexc('#c8b090'), heart=False, ring=False):
    p.shadow(32, 54, 12); p.disc(32, 30, 16, c)
    for (x, y, r) in ((24, 24, 3), (38, 36, 2), (36, 22, 2)): p.d.ellipse([x - r, y - r, x + r, y + r], fill=dark(c, 0.15))
    if heart:
        p.poly([(30, 30), (36, 26), (42, 30), (36, 38)], light(c, 0.6), False); p.poly([(26, 30), (31, 26), (36, 30), (30, 38)], light(c, 0.6), False)
    if ring: p.d.arc([8, 24, 56, 38], 160, 380, fill=GOLD, width=2)
    if label: p.text(label, 32, 48, W, 1)
def m_earth(p, label=None): m_globe(p, label)
def m_telescope(p, label=None):
    p.shadow(32, 54, 16); p.poly([(10, 28), (44, 10), (48, 18), (14, 36)], NAVY); p.poly([(44, 10), (52, 6), (56, 14), (48, 18)], light(NAVY))
    p.line([28, 26, 20, 52], DGRAY, 2); p.line([30, 26, 40, 52], DGRAY, 2); p.line([29, 26, 30, 52], DGRAY, 2)
    p.px(56, 4, GOLD); p.px(8, 8, W)
def m_mirror6(p, label=None):  # miroir hexagonal (télescope spatial)
    p.shadow(32, 54, 18)
    for (cx, cy) in ((32, 18), (24, 24), (40, 24), (24, 34), (40, 34), (32, 40), (32, 29)):
        p.poly([(cx - 4, cy), (cx - 2, cy - 4), (cx + 2, cy - 4), (cx + 4, cy), (cx + 2, cy + 4), (cx - 2, cy + 4)], GOLD)
    p.line([10, 50, 32, 30], DGRAY); p.line([54, 50, 32, 30], DGRAY)
def m_rocket(p, label=None):
    p.shadow(32, 54, 8); p.poly([(32, 4), (40, 16), (40, 40), (24, 40), (24, 16)], W); p.disc(32, 22, 4, CYAN)
    p.poly([(24, 30), (16, 44), (24, 40)], RED); p.poly([(40, 30), (48, 44), (40, 40)], RED)
    p.poly([(26, 40), (38, 40), (32, 52)], ORANGE); p.poly([(29, 40), (35, 40), (32, 48)], GOLD, False)
def m_station(p, label=None):
    p.shadow(32, 54, 22); p.box(6, 22, 22, 36, BLUE); p.box(42, 22, 58, 36, BLUE)
    for x in (10, 14, 18, 46, 50, 54): p.line([x, 23, x, 35], light(BLUE))
    p.rect(22, 28, 42, 30, GRAY); p.box(27, 22, 37, 36, STONE); p.disc(32, 29, 3, CYAN)
def m_satellite(p, label=None): m_station(p, label)
def m_comet(p, label=None):
    p.shadow(40, 54, 10)
    for k in range(14): p.line([10 + k, 8 + k, 26 + k, 30 + k * 0], light(CYAN, k / 20))
    p.poly([(8, 6), (40, 28), (30, 36)], light(CYAN, 0.5), False); p.disc(40, 34, 8, STONE)
    p.box(42, 20, 50, 26, GOLD); p.line([44, 26, 42, 30], INK); p.line([48, 26, 50, 30], INK)
def m_asteroid(p, label=None):
    p.disc(46, 40, 12, BLUE); p.poly([(40, 36), (48, 34), (52, 42), (44, 46)], GREEN, False)
    p.poly([(10, 14), (20, 8), (28, 14), (26, 24), (14, 26)], STONE)
    for (x, y) in ((16, 16), (22, 18)): p.px(x, y, DGRAY)
    p.line([28, 26, 38, 32], GOLD); p.text(label or '', 32, 48, W, 1) if label else None
def m_blackhole(p, label=None):
    p.shadow(32, 54, 14); p.d.ellipse([10, 8, 54, 52], fill=dark(ORANGE, 0.5)); p.d.ellipse([12, 10, 52, 50], fill=ORANGE)
    p.d.ellipse([16, 14, 48, 46], fill=GOLD); p.d.ellipse([20, 18, 44, 42], fill=INK)
    p.d.arc([12, 10, 52, 50], 200, 300, fill=light(GOLD, 0.5), width=2)
def m_eclipse(p, label=None):
    for r, c in ((22, dark(GOLD, 0.3)), (19, GOLD), (16, light(GOLD, 0.5))): p.d.ellipse([32 - r, 28 - r, 32 + r, 28 + r], fill=c)
    p.disc(32, 28, 14, BLACK, False); p.text(label or '', 32, 48, W, 1) if label else None
def m_sun(p, label=None):
    for a in range(0, 360, 30):
        x, y = 32 + 22 * math.cos(math.radians(a)), 28 + 22 * math.sin(math.radians(a)); p.line([32, 28, x, y], ORANGE, 2)
    p.disc(32, 28, 13, GOLD); p.disc(28, 24, 3, light(GOLD, 0.6), False)
    if label: p.text(label, 32, 46, W, 1)
def m_tokamak(p, label=None):
    p.shadow(32, 54, 22); p.d.ellipse([6, 14, 58, 46], fill=INK); p.d.ellipse([7, 15, 57, 45], fill=STONE)
    p.d.ellipse([18, 22, 46, 38], fill=INK); p.d.ellipse([10, 18, 54, 42], outline=PINK, width=2)
    p.d.ellipse([12, 20, 52, 40], outline=light(PINK, 0.5)); p.d.ellipse([19, 23, 45, 37], fill=NAVY)
    if label: p.text(label, 32, 48, W, 1)
def m_thermo(p, label=None):
    p.shadow(32, 54, 8); p.box(28, 6, 36, 42, W); p.rect(30, 16, 34, 42, RED); p.disc(32, 44, 7, RED)
    for y in range(10, 40, 5): p.line([37, y, 39, y], INK)
    if label: p.text(label, 32, 47, GOLD, 1)
def m_volcano(p, label=None):
    p.shadow(32, 54, 24); p.poly([(4, 54), (24, 20), (40, 20), (60, 54)], BROWN); p.poly([(24, 20), (40, 20), (36, 28), (28, 28)], ORANGE)
    p.poly([(29, 26), (33, 26), (30, 44), (26, 40)], RED, False)
    for (x, y, r) in ((26, 12, 5), (34, 8, 6), (42, 4, 4), (20, 6, 3)): p.disc(x, y, r, GRAY)
def m_octopus(p, label=None):
    p.shadow(32, 54, 18); p.disc(32, 22, 13, hexc('#e07a5a'))
    for k in range(6):
        x = 14 + k * 7; p.line([x + 2, 32, x, 46, x + 3, 50], hexc('#e07a5a'), 3)
    p.disc(27, 22, 3, W); p.disc(37, 22, 3, W); p.px(27, 22, INK); p.px(37, 22, INK)
    p.box(4, 40, 16, 52, W); p.box(48, 40, 60, 52, W); p.text('?', 10, 44, DRED); p.text('!', 54, 44, DGREEN)
def m_cat(p, label=None, c=hexc('#e0a050')):
    p.shadow(32, 54, 16); p.poly([(16, 14), (22, 4), (26, 14)], c); p.poly([(38, 14), (42, 4), (48, 14)], c)
    p.disc(32, 24, 15, c); p.disc(26, 22, 3, W); p.disc(38, 22, 3, W); p.px(26, 22, INK); p.px(38, 22, INK)
    p.poly([(30, 28), (34, 28), (32, 30)], PINK)
    for s in (-1, 1): p.line([32 + s * 6, 30, 32 + s * 16, 28], INK); p.line([32 + s * 6, 32, 32 + s * 16, 33], INK)
    p.box(22, 38, 42, 52, c)
    if label: p.text(label, 32, 44, INK, 1)
def m_dog(p, label=None, c=hexc('#e0a050')):
    p.shadow(32, 54, 16); p.poly([(14, 16), (18, 4), (26, 12)], c); p.poly([(38, 12), (46, 4), (50, 16)], c)
    p.disc(32, 24, 16, c); p.ell(20, 26, 44, 42, W); p.disc(25, 20, 2, INK, False); p.disc(39, 20, 2, INK, False)
    p.ell(29, 27, 35, 31, INK); p.line([28, 35, 32, 36, 36, 35], INK)
    if label: p.text(label, 32, 46, GOLD, 1)
def m_hippo(p, label=None):
    p.shadow(32, 54, 20); p.ell(10, 22, 54, 50, hexc('#9a8aa8')); p.ell(8, 30, 30, 50, hexc('#b8a8c8'))
    p.disc(14, 20, 3, hexc('#9a8aa8')); p.disc(26, 20, 3, hexc('#9a8aa8')); p.px(16, 30, INK); p.px(24, 30, INK)
    p.px(13, 40, INK); p.px(19, 40, INK); p.ell(20, 34, 26, 38, PINK)
def m_pigeon(p, label=None):
    p.shadow(32, 54, 14); p.ell(16, 20, 48, 44, GRAY); p.disc(44, 18, 7, GRAY); p.px(46, 16, INK)
    p.poly([(51, 18), (56, 20), (51, 21)], GOLD); p.poly([(18, 26), (34, 22), (30, 36)], STONE)
    p.line([28, 44, 26, 52], ORANGE); p.line([36, 44, 38, 52], ORANGE); p.box(6, 34, 18, 44, W); p.line([6, 34, 12, 40, 18, 34], INK)
def m_bird_flap(p, label=None):
    for (x, y) in ((10, 40), (16, 34), (22, 30)): p.px(x, y, W)
    p.disc(36, 26, 10, GOLD); p.poly([(28, 26), (36, 20), (34, 30)], light(GOLD, 0.4)); p.disc(40, 22, 3, W); p.px(41, 22, INK)
    p.poly([(45, 26), (52, 27), (45, 29)], ORANGE)
def m_dove(p, label=None):
    p.shadow(32, 54, 16); p.ell(14, 24, 44, 40, W); p.disc(44, 22, 6, W); p.px(46, 21, INK); p.poly([(49, 22), (55, 23), (49, 25)], GOLD)
    p.poly([(20, 26), (30, 6), (36, 26)], light(W, 0.2)); p.line([50, 26, 58, 36], DGREEN, 2)
    for (x, y) in ((54, 30), (57, 34)): p.px(x, y, GREEN)
def m_chicken(p, label=None):
    p.shadow(32, 54, 14); p.ell(16, 22, 46, 48, W); p.disc(40, 18, 8, W); p.poly([(37, 9), (40, 6), (43, 9)], RED)
    p.poly([(47, 18), (53, 20), (47, 22)], GOLD); p.px(42, 16, INK); p.rect(41, 23, 43, 27, RED)
    p.line([26, 48, 26, 53], GOLD); p.line([34, 48, 34, 53], GOLD)
def m_rat_pot(p, label=None):  # marmite de ratatouille
    p.shadow(32, 54, 18); p.box(12, 28, 52, 50, DGRAY); p.box(8, 28, 14, 32, DGRAY); p.box(50, 28, 56, 32, DGRAY)
    p.ell(14, 24, 50, 32, dark(RED, 0.2))
    for (x, y, c) in ((20, 27, GOLD), (28, 26, GREEN), (36, 27, RED), (44, 26, ORANGE), (24, 29, PURPLE), (40, 29, GREEN)): p.disc(x, y, 2, c, False)
    for x in (24, 32, 40): p.line([x, 20, x + 2, 12], light(W, 0.2))
def m_cake(p, label=None):
    p.shadow(32, 54, 20); p.box(10, 34, 54, 52, hexc('#8a4a2a')); p.box(10, 26, 54, 36, W)
    for x in range(12, 52, 6): p.disc(x, 36, 2, W, False)
    p.disc(32, 22, 3, RED)
    if label:
        n = 1 if not label.isdigit() else min(5, max(1, len(label)))
        for k in range(3): p.box(20 + k * 10, 14, 23 + k * 10, 26, [PINK, CYAN, GOLD][k]); p.px(21 + k * 10, 12, ORANGE); p.px(21 + k * 10, 11, GOLD)
        p.text(label, 32, 41, GOLD, 2 if len(label) <= 3 else 1)
def m_cookie(p, label=None):
    p.shadow(32, 54, 16); p.disc(32, 30, 18, hexc('#c8904a'))
    for (x, y) in ((24, 22), (38, 24), (30, 34), (42, 36), (22, 38), (34, 16)): p.d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=hexc('#4a2a1a'))
    if label: p.box(40, 40, 58, 52, W); p.line([43, 46, 47, 49, 54, 42], DGREEN, 2)
def m_egg(p, label=None, c=W):
    p.shadow(32, 54, 12); p.ell(20, 10, 44, 50, c); p.ell(24, 16, 30, 26, light(c, 0.6))
    if label: p.text(label, 32, 26, PINK if c == W else W, 2)
def m_coin(p, label='B'):
    p.shadow(32, 54, 14); p.disc(32, 30, 18, GOLD); p.disc(32, 30, 14, light(GOLD, 0.15), False); p.ring(32, 30, 14, dark(GOLD, 0.2), 1)
    p.text(label, 32, 23 if len(label) == 1 else 26, dark(GOLD, 0.5), 3 if len(label) == 1 else 1)
def m_lock(p, label='123456'):
    p.shadow(32, 54, 16); p.ring(32, 20, 10, GRAY, 3); p.box(14, 24, 50, 52, GOLD); p.disc(32, 34, 3, INK, False); p.rect(31, 36, 33, 42, INK)
    p.box(8, 44, 56, 52, BLACK); p.text(label, 32, 46, GREEN, 1)
def m_spinner(p, label=None):
    p.shadow(32, 54, 18)
    for a in (90, 210, 330):
        x, y = 32 + 13 * math.cos(math.radians(a)), 30 - 13 * math.sin(math.radians(a))
        p.line([32, 30, x, y], BLUE, 8); p.disc(int(x), int(y), 7, BLUE); p.disc(int(x), int(y), 3, STONE)
    p.disc(32, 30, 5, GOLD)
    for a in (40, 160, 280): p.d.arc([8, 6, 56, 54], a, a + 25, fill=W)
def m_ship(p, label=None):
    p.rect(0, 44, 63, 53, BLUE)
    for x in range(0, 64, 6): p.line([x, 44, x + 3, 44], light(BLUE))
    p.poly([(6, 36), (58, 36), (52, 48), (10, 48)], DRED)
    for k, c in enumerate([ORANGE, CYAN, GOLD, GREEN, RED, BLUE, PINK]): p.box(10 + k * 6, 28, 15 + k * 6, 35, c, False)
    p.box(48, 18, 56, 35, W); p.rect(50, 21, 54, 23, CYAN)
    p.poly([(0, 30), (8, 40), (0, 46)], hexc('#d8b070'), False)
def m_crown(p, label=None):
    p.shadow(32, 54, 18); p.poly([(10, 40), (12, 18), (22, 30), (32, 12), (42, 30), (52, 18), (54, 40)], GOLD)
    p.box(10, 38, 54, 46, GOLD)
    for (x, c) in ((18, RED), (32, BLUE), (46, GREEN)): p.disc(x, 42, 2, c, False)
    p.disc(32, 26, 3, CYAN); p.d.ellipse([42, 48, 58, 54], fill=INK); p.text('?', 50, 46, RED)
def m_cathedral(p, label=None, scaffold=False):
    p.shadow(32, 54, 26); p.box(8, 14, 22, 52, STONE); p.box(42, 14, 56, 52, STONE); p.box(20, 26, 44, 52, STONE)
    p.disc(32, 34, 5, NAVY); p.poly([(28, 52), (28, 44), (32, 40), (36, 44), (36, 52)], BROWN)
    for x in (12, 16, 46, 50): p.rect(x, 20, x + 1, 30, NAVY)
    p.poly([(31, 26), (32, 4), (33, 26)], GOLD if scaffold else ORANGE)
    if scaffold:
        for x in range(28, 37, 4): p.line([x, 10, x, 26], BROWN)
        for y in range(12, 26, 4): p.line([27, y, 37, y], BROWN)
        p.px(32, 3, W)
    else:
        for (x, y) in ((30, 8), (34, 12), (29, 18)): p.disc(x, y, 2, ORANGE, False)
def m_dancer(p, label=None, c=ORANGE):
    p.shadow(32, 54, 10); p.disc(32, 12, 5, SKIN); p.line([32, 18, 32, 36], c, 3)
    p.line([32, 22, 22, 12], c, 2); p.line([32, 22, 44, 28], c, 2); p.line([32, 36, 24, 52], BLUE, 3); p.line([32, 36, 42, 50], BLUE, 3)
    for (x, y) in ((12, 10), (50, 16), (14, 30)): p.text('+', x, y, GOLD)
    if label: p.text(label, 50, 40, W, 1)
def m_statue(p, label=None):
    p.shadow(32, 54, 12); p.box(20, 44, 44, 52, STONE); p.disc(32, 12, 5, GRAY); p.box(28, 18, 36, 34, GRAY)
    p.line([28, 20, 18, 14], GRAY, 3); p.line([36, 22, 46, 28], GRAY, 3); p.line([30, 34, 28, 44], GRAY, 3); p.line([34, 34, 38, 44], GRAY, 3)
    p.text('STOP', 32, 46, INK)
def m_bucket(p, label=None):
    p.shadow(32, 54, 14); p.poly([(16, 20), (48, 20), (44, 50), (20, 50)], STONE); p.d.arc([16, 6, 48, 34], 180, 360, fill=INK)
    for (x, y) in ((24, 16), (36, 14), (30, 10)): p.box(x, y, x + 5, y + 5, SNOW)
    for (x, y) in ((50, 30), (54, 38), (12, 34)): p.box(x, y, x + 2, y + 3, CYAN, False)
def m_keycap(p, label='F'):
    p.shadow(32, 54, 18); p.box(12, 18, 52, 50, hexc('#5c4862')); p.box(16, 14, 48, 44, STONE)
    p.text(label, 32, 22 if len(label) <= 2 else 25, INK, 3 if len(label) == 1 else (2 if len(label) <= 3 else 1))
def m_arrows(p, label=None):
    p.shadow(32, 54, 24)
    for (x, y, d) in ((26, 8, 'U'), (26, 30, 'D'), (6, 30, 'L'), (46, 30, 'R')):
        p.box(x, y, x + 13, y + 13, STONE)
        cx, cy = x + 6, y + 6
        tri = {'U': [(cx - 4, cy + 2), (cx + 4, cy + 2), (cx, cy - 3)], 'D': [(cx - 4, cy - 2), (cx + 4, cy - 2), (cx, cy + 3)],
               'L': [(cx + 2, cy - 4), (cx + 2, cy + 4), (cx - 3, cy)], 'R': [(cx - 2, cy - 4), (cx - 2, cy + 4), (cx + 3, cy)]}[d]
        p.poly(tri, INK, False)
    p.text('B A', 32, 47, GOLD, 1)
def m_robot(p, label=None, extra=None):
    p.shadow(32, 54, 14); p.line([32, 4, 32, 9], GRAY); p.disc(32, 4, 2, RED, False); p.box(20, 9, 44, 27, STONE)
    p.box(24, 14, 30, 19, CYAN); p.box(34, 14, 40, 19, CYAN); p.rect(27, 22, 37, 23, INK)
    p.box(18, 28, 46, 48, GRAY); p.box(25, 32, 39, 40, NAVY); p.box(22, 48, 28, 53, DGRAY); p.box(36, 48, 42, 53, DGRAY)
    if extra == 'sheet': p.poly([(4, 30), (20, 30), (24, 46), (2, 50)], W); p.line([4, 34, 18, 40], STONE)
    elif extra == 'broom': p.line([52, 10, 48, 46], BROWN, 2); p.poly([(42, 44), (54, 44), (56, 53), (40, 53)], GOLD)
    elif extra == 'mic': p.disc(54, 22, 4, STONE); p.line([52, 26, 46, 34], INK, 2)
    elif extra == 'wave': p.line([46, 30, 54, 18], GRAY, 3); p.box(52, 12, 58, 18, STONE)
    if label: p.text(label, 32, 34, GOLD, 1)
def m_drone(p, label=None):
    p.shadow(32, 54, 18); p.box(22, 18, 42, 26, DGRAY); p.line([14, 16, 50, 16], GRAY)
    for x in (10, 54): p.line([x - 6, 14, x + 6, 14], STONE, 2)
    p.box(28, 26, 36, 34, BROWN); p.line([32, 26, 32, 22], INK)
    # un chat observe le drone, en bas
    p.disc(44, 46, 6, hexc('#e0a050')); p.poly([(39, 42), (40, 37), (43, 41)], hexc('#e0a050')); p.poly([(45, 41), (48, 37), (49, 42)], hexc('#e0a050'))
    p.px(42, 46, INK); p.px(46, 46, INK)
def m_mittens(p, label=None):
    p.shadow(32, 54, 24)
    wool = hexc('#9a6a4a')
    for x0, thumb in ((6, 1), (34, -1)):
        p.ell(x0, 10, x0 + 22, 46, wool)  # paume
        tx = x0 + 20 if thumb > 0 else x0 + 2
        p.ell(tx - 5, 22, tx + 5, 36, wool)  # pouce
        p.d.ellipse([x0, 10, x0 + 22, 46], fill=wool)
        for y in range(16, 42, 5):
            for x in range(x0 + 4, x0 + 20, 5): p.px(x, y, W); p.px(x + 1, y + 1, RED); p.px(x + 2, y, W)
        p.box(x0 + 2, 42, x0 + 20, 51, W)
        for x in range(x0 + 4, x0 + 19, 3): p.line([x, 43, x, 50], STONE)
def m_jacket(p, label=None):
    p.shadow(32, 54, 22); p.poly([(14, 14), (26, 8), (38, 8), (50, 14), (54, 50), (10, 50)], W)
    for y in range(18, 50, 6): p.line([12, y, 52, y], STONE)
    p.line([32, 10, 32, 50], GRAY); p.box(4, 16, 14, 46, W); p.box(50, 16, 60, 46, W); p.box(22, 4, 42, 12, W)
    p.text('IA ?', 32, 52, RED)
def m_dress(p, label=None):
    p.shadow(32, 54, 18); p.poly([(26, 6), (38, 6), (40, 20), (50, 52), (14, 52), (24, 20)], BLUE)
    p.poly([(32, 6), (38, 6), (40, 20), (50, 52), (32, 52)], W); p.line([32, 6, 32, 52], INK)
    for y in (20, 34, 46): p.line([22, y, 32, y], BLACK, 2); p.line([32, y, 44, y], GOLD, 2)
    p.text('?', 32, 56, PINK)
def m_toilet(p, label=None):
    p.shadow(32, 54, 16); p.box(34, 6, 50, 26, W); p.box(14, 26, 50, 34, W); p.poly([(18, 34), (46, 34), (40, 50), (24, 50)], W)
    p.disc(26, 18, 5, SKIN); p.px(24, 17, INK); p.px(28, 17, INK); p.line([24, 21, 28, 21], INK); p.text('?!', 14, 8, GOLD)
def m_coffin(p, label=None):
    p.shadow(32, 54, 22); p.poly([(8, 30), (16, 22), (52, 22), (58, 30), (52, 38), (16, 38)], BROWN)
    p.line([18, 30, 50, 30], dark(BROWN)); p.rect(29, 26, 35, 27, GOLD); p.rect(31, 24, 33, 30, GOLD)
    for x in (16, 28, 40, 52): p.line([x, 38, x - 2, 52], BLACK, 2)
    p.text('+', 10, 8, GOLD); p.text('+', 54, 10, GOLD)
def m_hat_top(p, label=None):  # haut-de-forme et monocle
    p.shadow(32, 54, 20); p.box(18, 8, 46, 38, BLACK); p.rect(19, 30, 45, 34, RED); p.box(8, 38, 56, 44, BLACK)
    p.ring(46, 48, 4, GOLD, 1); p.line([42, 48, 30, 52], GOLD)
def m_cowboy(p, label=None):
    p.shadow(32, 54, 24); p.ell(4, 32, 60, 44, BROWN); p.poly([(18, 34), (20, 14), (32, 18), (44, 14), (46, 34)], BROWN)
    p.rect(19, 28, 45, 31, dark(BROWN, 0.5))
    if label: p.text(label, 32, 46, GOLD, 1)
def m_glasses3d(p, label=None):
    p.shadow(32, 54, 24); p.box(6, 22, 58, 40, W); p.box(10, 26, 28, 36, RED); p.box(36, 26, 54, 36, CYAN)
    p.line([2, 24, 8, 24], W, 2); p.line([56, 24, 62, 24], W, 2); p.text('3D', 32, 44, GOLD, 2)
def m_top(p, label=None):
    p.shadow(32, 54, 10); p.poly([(18, 22), (46, 22), (32, 48)], STONE); p.ell(16, 16, 48, 28, GRAY); p.box(30, 6, 34, 18, DGRAY)
    for a in (200, 330): p.d.arc([6, 10, 58, 34], a, a + 20, fill=W)
def m_slingshot(p, label=None):
    p.shadow(28, 54, 12); p.line([28, 52, 28, 30], BROWN, 4); p.line([28, 32, 18, 14], BROWN, 4); p.line([28, 32, 38, 14], BROWN, 4)
    p.line([18, 14, 26, 26, 38, 14], DRED); p.disc(26, 26, 4, RED)
    for (x, y) in ((44, 22), (50, 30), (54, 40)): p.px(x, y, W)
    p.poly([(48, 46), (58, 46), (58, 52), (48, 52)], GREEN)
def m_sword(p, label=None):
    p.shadow(32, 54, 20); p.poly([(10, 52), (16, 30), (28, 30), (34, 52)], STONE); p.poly([(30, 52), (40, 26), (54, 30), (56, 52)], GRAY)
    p.poly([(31, 4), (35, 4), (35, 34), (33, 38), (31, 34)], light(STONE, 0.4)); p.box(24, 34, 42, 38, GOLD); p.box(31, 38, 35, 46, BROWN)
def m_arrow_knee(p, label=None):
    p.shadow(32, 54, 16); p.ell(14, 10, 50, 50, DRED); p.ell(20, 16, 44, 44, STONE); p.disc(32, 30, 5, GOLD)
    p.line([6, 52, 34, 28], BROWN, 2); p.poly([(32, 26), (38, 24), (36, 30)], GRAY); p.poly([(6, 52), (4, 46), (10, 50)], W)
def m_snowflake(p, label=None):
    for a in range(0, 180, 60):
        dx, dy = 20 * math.cos(math.radians(a)), 20 * math.sin(math.radians(a))
        p.line([32 - dx, 28 - dy, 32 + dx, 28 + dy], SNOW, 3)
        for s in (-1, 1):
            bx, by = 32 + s * dx * 0.6, 28 + s * dy * 0.6
            p.line([bx, by, bx + 5 * math.cos(math.radians(a + 45 * s + 90)), by + 5 * math.sin(math.radians(a + 45 * s + 90))], SNOW, 2)
    p.disc(32, 28, 3, CYAN)
    if label: p.text(label, 32, 48, W, 1)
def m_crown_snow(p, label=None):
    m_snowflake(p); p.poly([(18, 50), (20, 40), (26, 46), (32, 38), (38, 46), (44, 40), (46, 50)], GOLD)
def m_paraglider(p, label=None):
    p.d.arc([8, 4, 56, 36], 190, 350, fill=INK, width=5); p.d.arc([9, 5, 55, 35], 190, 350, fill=ORANGE, width=3)
    for x in (12, 32, 52): p.line([x, 12 if x != 32 else 5, 32, 38], GRAY)
    p.disc(32, 40, 3, SKIN); p.box(28, 43, 36, 50, BLUE); p.rect(0, 54, 63, 63, DGREEN)
def m_moneybag(p, label='$'):
    p.shadow(32, 54, 16); p.disc(32, 36, 16, hexc('#c8a060')); p.poly([(24, 14), (40, 14), (36, 22), (28, 22)], hexc('#c8a060'))
    p.rect(26, 21, 38, 23, BROWN); p.text(label, 32, 30 if len(label) == 1 else 33, DGREEN, 3 if len(label) == 1 else 1)
def m_heart(p, label=None, c=RED):
    p.shadow(32, 54, 14); p.disc(23, 22, 10, c); p.disc(41, 22, 10, c); p.poly([(13, 25), (51, 25), (32, 48)], c, False)
    p.line([14, 26, 32, 48, 50, 26], INK); p.px(19, 17, W); p.px(20, 18, W)
    if label: p.text(label, 32, 24, W, 1)
def m_anat_heart(p, label=None):
    m_heart(p, None, hexc('#c84050')); p.line([28, 10, 26, 2], hexc('#5070c0'), 3); p.line([36, 10, 40, 2], RED, 3)
    p.line([22, 24, 30, 36], DRED); p.line([40, 20, 36, 34], DRED)
def m_dice(p, label='20'):
    p.shadow(32, 54, 16); p.poly([(32, 6), (52, 18), (52, 40), (32, 52), (12, 40), (12, 18)], RED)
    p.poly([(32, 16), (44, 36), (20, 36)], light(RED, 0.25)); p.line([32, 6, 32, 16], DRED); p.line([12, 40, 20, 36], DRED); p.line([52, 40, 44, 36], DRED)
    p.text(label, 32, 26, W, 1)
def m_cards(p, label=None):
    p.shadow(32, 54, 18)
    for k, (c, s) in enumerate(((W, '7'), (W, 'A'), (W, 'J'))):
        x = 12 + k * 10; p.box(x, 10 + (k % 2) * 3, x + 20, 42 + (k % 2) * 3, c); p.text(s, x + 5, 14 + (k % 2) * 3, RED if k != 1 else INK)
    p.text('X4', 48, 46, GOLD, 1)
def m_board(p, label=None):
    p.shadow(32, 54, 22); p.box(6, 28, 58, 50, hexc('#d8c8a0'))
    for x in range(8, 57, 6): p.rect(x, 30, x + 2, 32, [RED, BLUE, GREEN, GOLD][x % 4]); p.rect(x, 46, x + 2, 48, [RED, BLUE, GREEN, GOLD][(x + 1) % 4])
    p.box(14, 10, 26, 22, W); p.disc(17, 13, 1, INK, False); p.disc(23, 19, 1, INK, False); p.box(34, 12, 46, 24, W)
    for (x, y) in ((37, 15), (43, 15), (40, 18), (37, 21), (43, 21)): p.px(x, y, INK)
def m_slot(p, label=None):
    p.shadow(32, 54, 16); p.box(14, 6, 50, 52, RED); p.box(18, 12, 46, 30, W)
    for k, s in enumerate('777'): p.text(s, 23 + k * 9, 18, RED, 1)
    p.line([52, 14, 56, 8], GRAY, 2); p.disc(56, 8, 2, GOLD); p.box(20, 36, 44, 46, DRED); p.text('3,5%', 32, 39, GOLD)
def m_grid_words(p, label=None):
    cols = [[GREEN, GOLD, DGRAY, GREEN, DGRAY], [DGRAY, GREEN, GREEN, GOLD, DGRAY], [GREEN, GREEN, GREEN, GREEN, GREEN]]
    for r, row in enumerate(cols):
        for c, col in enumerate(row): p.box(8 + c * 10, 10 + r * 12, 16 + c * 10, 19 + r * 12, col)
    p.text('5/6', 32, 48, W, 1)
def m_framed(p, label='NFT'):
    p.shadow(32, 54, 18); p.box(10, 8, 54, 48, GOLD); p.box(14, 12, 50, 44, NAVY)
    for (x, y, c) in ((22, 20, PINK), (30, 26, CYAN), (38, 18, GREEN), (26, 34, GOLD), (40, 32, PURPLE)): p.box(x, y, x + 6, y + 6, c, False)
    p.box(20, 48, 44, 54, RED); p.text(label, 32, 49, W)
def m_wave(p, label=None):
    p.shadow(32, 54, 12); p.poly([(10, 22), (18, 22), (28, 12), (28, 46), (18, 36), (10, 36)], DGRAY)
    for r in (8, 14, 20): p.d.arc([28 - r, 29 - r, 28 + r, 29 + r], -45, 45, fill=W, width=2)
    if label: p.text(label, 32, 48, GOLD, 1)
def m_eyes(p, label=None):
    for x in (20, 44): p.disc(x, 28, 10, W); p.disc(x + 5, 28, 4, INK, False); p.px(x + 4, 26, W)
    p.line([10, 14, 28, 16], INK, 2); p.line([36, 16, 54, 12], INK, 2); p.text('!?', 32, 46, GOLD, 2)
def m_hoverboard(p, label=None):
    p.shadow(32, 50, 22); p.poly([(6, 34), (58, 34), (54, 40), (10, 40)], PINK); p.rect(12, 35, 52, 36, light(PINK, 0.4))
    for x in (16, 32, 48): p.line([x, 44, x, 48], CYAN)
    p.text('21.10.15', 32, 14, GOLD, 1)
def m_bike(p, label=None):
    p.shadow(32, 54, 24); p.ring(16, 42, 9, BLACK, 2); p.ring(48, 42, 9, BLACK, 2)
    p.line([16, 42, 28, 28, 42, 28, 48, 42], RED, 2); p.line([28, 28, 32, 42, 16, 42], RED, 2); p.line([42, 28, 40, 22], GRAY, 2)
    p.box(26, 22, 32, 26, BLACK); p.box(50, 14, 56, 26, DGRAY); p.line([53, 14, 53, 8], GRAY)
def m_car_space(p, label=None):
    for (x, y) in ((6, 6), (20, 12), (52, 8), (58, 30), (10, 40), (44, 48)): p.px(x, y, W)
    p.disc(50, 48, 10, BLUE); p.poly([(8, 30), (16, 22), (36, 22), (46, 30), (46, 36), (8, 36)], RED)
    p.poly([(18, 24), (34, 24), (40, 30), (14, 30)], CYAN); p.disc(16, 37, 4, BLACK); p.disc(38, 37, 4, BLACK); p.disc(26, 18, 4, W)
def m_plug(p, label=None):
    p.shadow(32, 54, 16); p.box(6, 24, 22, 40, W); p.rect(22, 28, 26, 29, GRAY); p.rect(22, 35, 26, 36, GRAY)
    p.line([6, 32, 2, 32], BLACK, 3); p.box(38, 20, 58, 44, STONE); p.rect(44, 28, 45, 31, INK); p.rect(51, 28, 52, 31, INK)
    p.text('X', 32, 12, RED, 2)
def m_radio(p, label=None):
    p.shadow(32, 54, 22); p.line([44, 18, 54, 4], GRAY); p.box(6, 18, 58, 50, BROWN); p.box(10, 22, 32, 46, DGRAY)
    for y in range(24, 46, 3): p.line([11, y, 31, y], BLACK)
    p.box(36, 22, 54, 30, GOLD); p.disc(40, 40, 4, STONE); p.disc(50, 40, 4, STONE); p.line([44, 23, 44, 29], RED)
def m_chip(p, label=None, flame=False):
    p.shadow(32, 54, 18)
    for k in range(5):
        p.line([14 + k * 9, 8, 14 + k * 9, 14], GOLD, 2); p.line([14 + k * 9, 44, 14 + k * 9, 50], GOLD, 2)
        p.line([6, 14 + k * 7, 12, 14 + k * 7], GOLD, 2); p.line([52, 14 + k * 7, 58, 14 + k * 7], GOLD, 2)
    p.box(11, 13, 53, 45, BLACK); p.box(18, 20, 46, 38, DGRAY)
    if flame: p.poly([(32, 21), (40, 32), (36, 37), (28, 37), (24, 32)], ORANGE); p.poly([(32, 27), (36, 34), (28, 34)], GOLD, False)
    elif label: p.text(label, 32, 26, GREEN, 1)
def m_nowifi(p, label=None):
    m_gamepad(p)
    for r in (6, 10, 14): p.d.arc([46 - r, 16 - r, 46 + r, 16 + r], 220, 320, fill=W, width=2)
    p.line([34, 2, 58, 18], RED, 3)
def m_soup(p, label=None):
    p.shadow(32, 54, 20); p.d.chord([8, 18, 56, 52], 0, 180, fill=INK); p.d.chord([9, 19, 55, 51], 0, 180, fill=W)
    p.ell(10, 30, 54, 38, hexc('#d8a050'))
    for x in (22, 32, 42): p.line([x, 26, x + 2, 14, x, 8], light(W, 0.2))
    p.line([48, 34, 58, 12], STONE, 2)
def m_plant(p, label=None):
    p.shadow(32, 54, 14); p.poly([(18, 36), (46, 36), (42, 52), (22, 52)], hexc('#c86a3a')); p.box(16, 34, 48, 38, hexc('#c86a3a'))
    p.line([32, 34, 32, 16], DGREEN, 2); p.poly([(32, 22), (20, 14), (16, 20), (30, 26)], GREEN); p.poly([(32, 18), (44, 8), (48, 14), (34, 22)], GREEN)
    p.disc(38, 28, 3, RED)
def m_tree(p, label=None):
    p.shadow(32, 54, 16); p.box(29, 34, 35, 52, BROWN); p.disc(32, 22, 16, DGREEN); p.disc(24, 26, 9, GREEN, False); p.disc(38, 16, 7, GREEN, False)
    for (x, y) in ((14, 50), (50, 50)): p.line([x, 52, x, 46], GREEN); p.px(x - 1, 46, GREEN); p.px(x + 1, 47, GREEN)
def m_sprout_pad(p, label=None):
    m_gamepad(p, None, BROWN); p.line([32, 22, 32, 10], DGREEN, 2); p.poly([(32, 14), (22, 6), (20, 12)], GREEN); p.poly([(32, 12), (42, 4), (44, 10)], GREEN)
def m_notebook(p, label=None):
    p.shadow(32, 54, 18); p.box(12, 8, 48, 52, hexc('#d8c8a0')); p.rect(13, 8, 17, 52, RED)
    for y in range(16, 50, 6): p.line([20, y, 46, y], hexc('#8aa0c8'))
    p.line([24, 22, 40, 22], INK); p.line([24, 28, 36, 28], INK)
    p.line([54, 10, 40, 40], GOLD, 3); p.poly([(40, 40), (38, 46), (43, 42)], INK)
def m_book(p, label=None):
    p.shadow(32, 54, 22); p.poly([(6, 14), (32, 18), (32, 52), (6, 48)], W); p.poly([(32, 18), (58, 14), (58, 48), (32, 52)], light(W, 0.1))
    for y in range(22, 46, 5): p.line([10, y, 28, y + 2], STONE); p.line([36, y + 2, 54, y], STONE)
    p.line([32, 18, 32, 52], INK); p.box(40, 4, 48, 20, RED)
def m_dna(p, label=None, flame=False):
    for y in range(6, 50):
        a = (y - 6) / 44 * math.pi * 3
        x1, x2 = 32 + 12 * math.sin(a), 32 - 12 * math.sin(a)
        p.px(x1, y, CYAN); p.px(x1 + 1, y, CYAN); p.px(x2, y, PINK); p.px(x2 + 1, y, PINK)
        if y % 5 == 0: p.line([min(x1, x2) + 2, y, max(x1, x2) - 1, y], light(W, 0.1))
    if flame: p.poly([(48, 46), (56, 34), (54, 26), (60, 34), (60, 46)], ORANGE); p.poly([(52, 46), (56, 38), (58, 46)], GOLD, False)
def m_microscope(p, label=None):
    p.shadow(32, 54, 20); p.box(14, 46, 50, 52, DGRAY); p.line([40, 46, 40, 20], GRAY, 4); p.poly([(20, 8), (28, 4), (40, 30), (32, 34)], STONE)
    p.box(18, 36, 44, 40, BLACK); p.disc(52, 14, 5, CYAN); p.line([52, 20, 54, 24], GRAY); p.px(51, 13, W)
def m_usb(p, label=None):
    p.shadow(32, 54, 18)
    for k, c in enumerate((BLUE, RED, GREEN)):
        x = 10 + k * 16; p.box(x, 20 + k * 3, x + 12, 48, c); p.box(x + 2, 10 + k * 3, x + 10, 20 + k * 3, STONE)
        p.rect(x + 4, 13 + k * 3, x + 5, 15 + k * 3, INK); p.rect(x + 7, 13 + k * 3, x + 8, 15 + k * 3, INK)
    p.rect(0, 50, 63, 53, BROWN)
def m_broom(p, label=None):
    p.shadow(32, 54, 18); p.line([46, 4, 30, 40], BROWN, 3); p.poly([(22, 38), (36, 38), (40, 52), (16, 52)], GOLD)
    for x in range(20, 38, 3): p.line([x, 42, x - 1, 52], dark(GOLD))
    for (x, y) in ((50, 48), (54, 44), (8, 46)): p.box(x, y, x + 4, y + 4, STONE, False)
def m_sign_no(p, label='NON'):
    p.shadow(32, 54, 12); p.box(29, 30, 35, 52, BROWN); p.poly([(20, 6), (44, 6), (54, 16), (54, 30), (44, 40), (20, 40), (10, 30), (10, 16)], RED)
    p.text(label, 32, 19, W, 2 if len(label) <= 3 else 1)
def m_tablet_stone(p, label='2012'):  # tablette gravée : calendrier (2012) ou mème fossile (2037)
    p.shadow(32, 54, 18); p.box(12, 6, 52, 52, STONE)
    for (x, y) in ((16, 10), (44, 44), (40, 8)): p.box(x, y, x + 3, y + 3, GRAY, False)
    if label == 'LOL':  # un chat gravé, retrouvé dans les ruines
        p.poly([(22, 22), (25, 15), (28, 21)], DGRAY); p.poly([(36, 21), (39, 15), (42, 22)], DGRAY); p.disc(32, 28, 9, DGRAY, False)
        p.px(28, 27, STONE); p.px(36, 27, STONE); p.line([30, 32, 34, 32], STONE)
    else:  # glyphe de calendrier : carrés concentriques et points
        for k, r in enumerate((12, 8, 4)): p.d.rectangle([32 - r, 26 - r, 32 + r, 26 + r], outline=DGRAY, width=2)
        for (x, y) in ((18, 12), (46, 12), (18, 40), (46, 40)): p.disc(x, y, 1, DGRAY, False)
    p.text(label if label != 'LOL' else 'LOL', 32, 42, DGRAY)
def m_train(p, label=None):
    p.rect(0, 50, 63, 52, GRAY)
    for x in range(2, 64, 6): p.rect(x, 52, x + 3, 53, BROWN)
    p.box(8, 20, 52, 48, hexc('#3a2a5a')); p.box(48, 14, 58, 48, hexc('#3a2a5a'))
    for x in range(12, 46, 9): p.box(x, 24, x + 6, 32, GOLD)
    p.disc(16, 48, 3, BLACK); p.disc(40, 48, 3, BLACK); p.text('2046', 30, 37, light(PURPLE), 1)
def m_target(p, label=None):
    p.shadow(32, 54, 16)
    for r, c in ((18, W), (14, RED), (10, W), (6, RED), (2, GOLD)): p.d.ellipse([32 - r, 30 - r, 32 + r, 30 + r], fill=c, outline=INK)
    p.box(46, 40, 60, 52, GOLD); p.text('2', 53, 43, INK)
def m_brain(p, label=None, chip=False):
    p.shadow(32, 54, 18); p.ell(10, 10, 54, 46, PINK)
    for pts in ([18, 18, 24, 14, 30, 18], [34, 16, 40, 12, 46, 18], [16, 30, 22, 26, 28, 32], [36, 30, 42, 26, 48, 30], [24, 40, 32, 36, 40, 40]):
        p.line(pts, dark(PINK, 0.3))
    p.line([32, 10, 32, 46], dark(PINK, 0.3))
    if chip: p.box(40, 34, 56, 48, GREEN); p.text('IA', 48, 38, INK)
def m_shark(p, label=None):
    p.rect(0, 40, 63, 53, BLUE)
    for x in range(0, 64, 8): p.line([x, 40, x + 4, 38, x + 8, 40], light(BLUE))
    p.poly([(18, 40), (30, 10), (40, 40)], GRAY); p.line([30, 12, 36, 38], light(GRAY))
    p.box(42, 44, 56, 50, W); p.rect(43, 47, 55, 48, RED); p.text('?!', 50, 28, GOLD, 1)
def m_teddy(p, label=None):
    p.shadow(32, 54, 12); p.ring(32, 6, 4, GOLD, 1); p.line([32, 10, 32, 14], GOLD)
    p.disc(22, 18, 5, hexc('#c8a0d0')); p.disc(42, 18, 5, hexc('#c8a0d0')); p.disc(32, 26, 11, hexc('#c8a0d0'))
    p.px(28, 24, INK); p.px(36, 24, INK)
    for x in (28, 31, 34): p.poly([(x, 29), (x + 2, 29), (x + 1, 31)], W, False)
    p.ell(22, 36, 42, 52, hexc('#c8a0d0'))
def m_brush(p, label=None):
    p.shadow(32, 54, 18); p.ell(6, 24, 46, 52, hexc('#d8c0a0'))
    for (x, y, c) in ((14, 36, RED), (22, 30, BLUE), (32, 30, GOLD), (36, 40, GREEN)): p.disc(x, y, 3, c, False)
    p.d.ellipse([16, 42, 24, 48], fill=p.im.getpixel((32, 60)))
    p.line([58, 4, 38, 34], BROWN, 3); p.poly([(36, 32), (40, 36), (34, 42)], DGRAY)
def m_hands(p, label='6 7'):
    p.shadow(32, 54, 22)
    for (x, up) in ((14, True), (50, False)):
        y = 18 if up else 28; p.box(x - 7, y, x + 7, y + 14, SKIN)
        for k in range(4): p.box(x - 7 + k * 4, y - 6, x - 4 + k * 4, y, SKIN)
        p.line([x - 4, y + 14, x - 4, 50], BLUE, 3)
    p.text(label, 32, 6, GOLD, 2)
def m_skis(p, label=None):
    p.poly([(-2, 54), (20, 16), (34, 34), (44, 22), (66, 54)], GRAY)
    p.poly([(20, 16), (26, 26), (22, 24), (16, 26)], W, False); p.poly([(44, 22), (49, 30), (44, 28), (40, 30)], W, False)
    p.rect(0, 48, 63, 53, SNOW)
    p.line([10, 52, 54, 36], INK, 4); p.line([10, 52, 54, 36], RED, 2); p.line([10, 36, 54, 52], INK, 4); p.line([10, 36, 54, 52], BLUE, 2)
    p.line([22, 30, 24, 54], DGRAY); p.line([42, 30, 40, 54], DGRAY)
def m_palm(p, label=None):
    p.rect(0, 46, 63, 53, hexc('#e8c880')); p.rect(0, 50, 63, 53, BLUE)
    p.line([20, 46, 26, 14], BROWN, 3)
    for dx, dy in ((-14, 6), (-10, -6), (10, -6), (14, 6), (0, -10)): p.line([26, 14, 26 + dx, 14 + dy], DGREEN, 3)
    p.disc(50, 12, 6, GOLD)
    if label: p.text(label, 44, 32, W, 1)
def m_island(p, label=None):
    p.rect(0, 38, 63, 53, BLUE); p.ell(10, 34, 54, 46, hexc('#e8c880')); p.line([30, 38, 34, 14], BROWN, 3)
    for dx, dy in ((-12, 4), (-8, -6), (8, -6), (12, 4)): p.line([34, 14, 34 + dx, 14 + dy], GREEN, 3)
    p.box(40, 30, 48, 38, hexc('#c86a3a'))
def m_torch(p, label=None):
    p.shadow(32, 54, 10); p.poly([(26, 24), (38, 24), (34, 52), (30, 52)], GOLD); p.box(24, 20, 40, 26, GOLD)
    p.poly([(32, 2), (40, 14), (36, 20), (28, 20), (24, 14)], ORANGE); p.poly([(32, 8), (36, 16), (28, 16)], light(GOLD, 0.4), False)
    if label: p.text(label, 32, 34, INK, 1)
def m_eiffel(p, label=None):
    p.shadow(32, 54, 20); p.poly([(30, 4), (34, 4), (36, 20), (42, 36), (50, 52), (40, 52), (32, 40), (24, 52), (14, 52), (22, 36), (28, 20)], BROWN)
    p.line([24, 36, 40, 36], INK); p.line([28, 20, 36, 20], INK); p.d.arc([22, 42, 42, 60], 180, 360, fill=INK)
    p.poly([(52, 6), (58, 16), (54, 20), (50, 16)], ORANGE)
def m_scoreboard(p, label='7-1'):
    p.shadow(32, 54, 22); p.box(6, 12, 58, 40, BLACK); p.rect(9, 15, 55, 37, NAVY); p.text(label, 32, 20, GOLD, 3 if len(label) <= 3 else 2)
    p.line([20, 40, 20, 52], GRAY, 2); p.line([44, 40, 44, 52], GRAY, 2)
def m_counter(p, label='1 000 000 000'):
    p.shadow(32, 54, 26); p.box(2, 20, 61, 38, BLACK); p.text(label, 32, 27, GREEN, 1)
    p.poly([(26, 4), (26, 16), (38, 10)], W); p.text('VUES', 32, 44, W)
def m_jalo_pepper(p, label=None):  # piment (mascotte du jeu, création maison)
    p.shadow(32, 54, 12); p.poly([(30, 6), (36, 6), (34, 12)], DGREEN)
    p.poly([(24, 12), (40, 12), (44, 30), (38, 46), (28, 52), (30, 40), (24, 26)], GREEN); p.line([28, 16, 30, 36], light(GREEN))
    p.disc(30, 22, 3, W); p.disc(38, 22, 3, W); p.px(30, 22, INK); p.px(38, 22, INK); p.line([30, 30, 34, 32, 38, 30], INK)
    if label: p.text(label, 32, 56, W)
def m_hat_beach(p, label=None):
    m_palm(p); p.ell(34, 38, 58, 46, GOLD); p.box(40, 30, 52, 40, RED); p.text('?', 30, 30, W)
def m_people(p, label=None):
    p.shadow(32, 54, 26)
    for k, (x, c, s) in enumerate(((12, ORANGE, 7), (24, GREEN, 9), (36, BLUE, 8), (50, PINK, 6))):
        top = 52 - s * 4; p.disc(x, top - 4, 3, SKIN if k % 2 else hexc('#8a5a3a')); p.box(x - 4, top, x + 4, 52, c)
def m_crib(p, label=None):
    p.shadow(32, 54, 22); p.box(8, 28, 56, 46, W)
    for x in range(12, 54, 5): p.line([x, 28, x, 46], STONE)
    p.disc(32, 30, 5, SKIN); p.box(26, 34, 40, 42, CYAN, False); p.line([10, 46, 10, 52], W, 2); p.line([54, 46, 54, 52], W, 2)
    m_heart_small(p, 48, 14)
def m_heart_small(p, x, y):
    p.disc(x - 3, y, 3, RED, False); p.disc(x + 3, y, 3, RED, False); p.poly([(x - 6, y + 1), (x + 6, y + 1), (x, y + 8)], RED, False)
def m_starsky(p, label=None):
    p.rect(0, 0, 63, 53, NAVY)
    for (x, y) in ((6, 6), (14, 18), (24, 8), (36, 14), (48, 6), (56, 20), (10, 30), (42, 28), (30, 24), (52, 36), (20, 40)): p.px(x, y, W)
    p.disc(46, 14, 5, GOLD); p.disc(44, 12, 4, NAVY, False)
    p.rect(0, 44, 63, 53, BLACK)
    for x in range(2, 60, 10): p.box(x, 34 + (x % 3) * 3, x + 7, 53, BLACK); p.px(x + 3, 40, GOLD)
    p.text('X', 8, 46, RED)
def m_wedding(p, label=None): m_heart(p, label)
def m_explosion(p, label=None):
    p.poly([(32, 4), (38, 18), (54, 12), (44, 26), (60, 34), (42, 36), (48, 52), (32, 40), (16, 52), (22, 36), (4, 34), (20, 26), (10, 12), (26, 18)], ORANGE)
    p.poly([(32, 14), (36, 24), (46, 22), (40, 30), (46, 38), (34, 34), (32, 44), (28, 34), (18, 38), (24, 30), (18, 22), (28, 24)], GOLD, False)
    if label: p.text(label, 32, 26, RED, 1)
def m_split_pink(p, label=None):
    p.rect(4, 6, 31, 50, hexc('#ff7ac8')); p.rect(32, 6, 59, 50, hexc('#2e2034'))
    p.box(4, 6, 59, 50, hexc('#ff7ac8'), False); p.rect(5, 7, 31, 49, hexc('#ff7ac8')); p.rect(32, 7, 58, 49, hexc('#3a2a32'))
    p.disc(18, 22, 6, W); p.text('+', 32, 26, GOLD, 2)
    p.disc(46, 32, 8, ORANGE, False); p.disc(46, 22, 5, ORANGE, False); p.rect(44, 26, 48, 40, ORANGE)
def m_mirror(p, label=None):
    p.shadow(32, 54, 14); p.ell(16, 4, 48, 48, GOLD); p.ell(20, 8, 44, 44, light(CYAN, 0.6)); p.line([26, 14, 22, 26], W, 2)
    p.text('YOU', 32, 24, BLUE, 1); p.box(28, 48, 36, 53, BROWN)
def m_trash_bin(p, label=None): m_broom(p, label)
def m_spaceship(p, label=None):
    for (x, y) in ((6, 6), (14, 30), (52, 8), (58, 40), (28, 4), (44, 46)): p.px(x, y, W)
    p.poly([(8, 30), (40, 20), (58, 28), (40, 36)], STONE); p.poly([(20, 26), (12, 14), (30, 24)], GRAY); p.poly([(20, 32), (12, 44), (30, 34)], GRAY)
    p.disc(44, 28, 3, CYAN); p.poly([(8, 26), (0, 28), (8, 32)], ORANGE)
def m_mars_rover(p, label=None):
    p.rect(0, 46, 63, 53, hexc('#c8603a')); p.disc(52, 10, 6, hexc('#e08a5a'))
    p.box(14, 30, 44, 40, STONE); p.line([20, 30, 20, 18], GRAY, 2); p.box(16, 14, 26, 19, DGRAY); p.px(24, 16, CYAN)
    for x in (16, 29, 42): p.disc(x, 44, 4, BLACK)
    p.line([44, 34, 54, 28], GRAY, 2); p.box(50, 22, 56, 28, GOLD)

# ---------- Choix du motif de chaque trouvaille ----------
# Clé « année:titre » → (motif, étiquette). Les trouvailles ajoutées plus tard tombent sur les règles
# par mots-clés, puis sur le motif de leur catégorie : relancer le script suffit à leur donner une image.
EXACT = {
    '2006:YouTube change de main': ('screen', None), '2006:Pluton rétrogradée': ('planet', '?'), '2006:La Wii fait bouger le salon': ('gamepad', None),
    '2006:Le coup de tête': ('redcard', None), '2006:Personnalité de l’année : vous': ('mirror', None),
    '2007:Portal et son gâteau': ('cake', None), '2007:Psst… le gâteau': ('cake', 'CAKE'), '2007:Les LOLcats': ('cat', 'LOL'),
    '2007:Le rickroll': ('note', 'ROLL'), '2007:Un rat à Paris': ('rat_pot', None),
    '2008:Le livre blanc du Bitcoin': ('coin', 'B'), '2008:Spotify démarre': ('headphones', None), '2008:Iron Man ouvre le bal': ('clapper', '2008'),
    '2008:Bienvenue chez les Ch’tis': ('clapper', '20M'), '2008:Le premier téléphone Android': ('phone', None),
    '2009:Le bloc genèse': ('coin', '#1'), '2009:Minecraft pose son premier bloc': ('blocks', None), '2009:Avatar en 3D': ('glasses3d', None),
    '2009:9 secondes 58': ('stopwatch', '9.58'), '2009:Le mot de passe le plus courant': ('lock', '123456'), '2009:Naissance de WhatsApp': ('bubble', '...'),
    '2009:« Je te laisse finir, mais… »': ('mic', None), '2009:League of Legends': ('sword', None),
    '2010:Instagram et ses filtres': ('camera', None), '2010:Eyjafjallajökull': ('volcano', None), '2010:Paul le poulpe': ('octopus', None),
    '2010:La toupie d’Inception': ('top', None), '2010:Angry Birds partout': ('slingshot', None), '2010:Trololo': ('mic', 'LOLO'),
    '2010:L’iPad': ('tablet', None), '2010:Le double arc-en-ciel': ('rainbow', None),
    '2011:Nyan Cat': ('cat', None), '2011:L’hiver vient': ('crown_snow', None), '2011:Skyrim, le 11/11/11': ('arrow_knee', None),
    '2011:Intouchables': ('paraglider', None), '2011:Twitch est lancé': ('live', None),
    '2012:Le premier milliard': ('counter', '1 000 000 000'), '2012:La fin du monde (annulée)': ('tablet_stone', '21.12.12'), '2012:YOLO': ('bubble', 'YOLO'),
    '2012:Le saut depuis la stratosphère': ('earth', '39 KM'), '2012:Curiosity sur Mars': ('mars_rover', None),
    '2013:Doge': ('dog', 'WOW'), '2013:Selfie, mot de l’année': ('phone', 'SELFIE'), '2013:Harlem Shake': ('dancer', None),
    '2013:GTA V, un milliard en trois jours': ('moneybag', '$'), '2013:Much secret, very wow': ('dog', 'DOGE ?'), '2013:Cookie Clicker': ('cookie', None),
    '2013:Six secondes de Vine': ('screen', '6 S'), '2013:La Reine des neiges': ('snowflake', None),
    '2014:L’Ice Bucket Challenge': ('bucket', None), '2014:Press F to Pay Respects': ('keycap', 'F'), '2014:Flappy Bird s’envole': ('bird_flap', None),
    '2014:Atterrir sur une comète': ('comet', None), '2014:Minecraft vaut 2,5 milliards': ('moneybag', '2,5 MD'), '2014:Twitch joue à Pokémon': ('live', None),
    '2014:Le selfie des Oscars': ('phone', 'RT'), '2014:7 à 1': ('scoreboard', '7-1'),
    '2015:La robe': ('dress', None), '2015:Le 21 octobre 2015': ('hoverboard', None), '2015:Pluton en gros plan': ('planet', None),
    '2015:Undertale': ('heart', None), '2015:Le Réveil de la Force': ('spaceship', None),
    '2016:Pokémon GO': ('pin_phone', None), '2016:Le Mannequin Challenge': ('statue', None), '2016:Stranger Things': ('bike', None),
    '2016:Haut, haut, bas, bas…': ('arrows', None), '2016:Enfin, Leo': ('trophy', '#1'),
    '2017:Le petit ami distrait': ('eyes', None), '2017:La folie du fidget spinner': ('spinner', None), '2017:La Switch': ('handheld', None),
    '2017:Paris aura ses Jeux': ('eiffel', None), '2017:Despacito': ('note', '3 MD'), '2017:Fortnite Battle Royale': ('paraglider', '100'),
    '2017:Salt Bae': ('salt', None), '2017:L’éclipse américaine': ('eclipse', None),
    '2018:Une Tesla en orbite': ('car_space', None), '2018:Deux étoiles': ('trophy', '2'), '2018:Yanny ou Laurel ?': ('wave', 'YANNY?'),
    '2018:Le règne des bannières cookies': ('cookie', 'OK'), '2018:La réponse': ('keycap', '42'), '2018:Fortnite partout': ('dancer', None),
    '2018:Black Panther': ('clapper', '2018'), '2018:Red Dead Redemption 2': ('cowboy', None),
    '2019:La première photo d’un trou noir': ('blackhole', None), '2019:L’œuf d’Instagram': ('egg', None), '2019:Endgame': ('clapper', '#1'),
    '2019:La femme qui crie sur un chat': ('cat', '?!'), '2019:Fortnite avalé': ('blackhole', None), '2019:Notre-Dame': ('cathedral', None),
    '2019:19 semaines au sommet': ('cowboy', '19'), '2019:Bébé Yoda': ('crib', None),
    '2020:Animal Crossing, l’île refuge': ('island', None), '2020:Among Us et le mot « sus »': ('bubble', 'SUS'), '2020:La danse du cercueil': ('coffin', None),
    '2020:Zoom, de 10 à 300 millions': ('zoomgrid', None), '2020:L’année TikTok': ('phone', None),
    '2021:Squid Game': ('screen', '456'), '2021:Les moufles de Bernie': ('mittens', None), '2021:La fièvre des NFT': ('framed', 'NFT'),
    '2021:Le bateau coincé': ('ship', None), '2021:Lupin': ('hat_top', None),
    '2022:Wordle': ('grid_words', None), '2022:Les images de James Webb': ('mirror6', None), '2022:ChatGPT': ('bubble', 'IA'),
    '2022:La finale folle': ('scoreboard', '3-3'), '2022:Elden Ring': ('sword', None),
    '2023:Barbenheimer': ('split_pink', None), '2023:Le pape en doudoune': ('jacket', None), '2023:Baldur’s Gate 3': ('dice', '20'),
    '2023:Skibidi Toilet': ('toilet', None), '2023:La Coupe du monde de rugby en France': ('rugby', None), '2023:The Eras Tour': ('mic', None),
    '2023:Zelda: Tears of the Kingdom': ('glider', None), '2023:Super Mario au cinéma': ('clapper', '1 MD'),
    '2024:Le tireur nonchalant': ('target', None), '2024:Moo Deng': ('hippo', None), '2024:Brain rot': ('brain', None),
    '2024:Balatro': ('cards', None), '2024:Notre-Dame rouvre': ('cathedral_new', None),
    '2025:Le brainrot italien': ('shark', None), '2025:Casse au Louvre': ('crown', None), '2025:La fièvre Labubu': ('teddy', None),
    '2025:La Switch 2': ('handheld', '2'), '2025:Clair Obscur, fait en France': ('brush', None), '2025:Le chicken jockey': ('chicken', None),
    '2025:6-7': ('hands', '6 7'), '2025:Les chasseuses de démons': ('mic', 'STAR'),
    '2026:Une Coupe du monde à 48': ('ball', '48'), '2026:Milan-Cortina': ('skis', None), '2026:Vingt ans de Twitter': ('cake', '20'),
    '2026:La 20e Nuit de l’Info': ('laptop_night', None),
    '2027:Le robot qui plie le linge': ('robot_sheet', None), '2027:Le mot de l’année': ('badge_human', None), '2027:Les rétro-consoles': ('cartridge', None),
    '2028:Los Angeles': ('palm', 'LA'), '2028:Le commentateur IA perdu': ('robot_mic', None), '2028:Le carnet papier': ('notebook', None),
    '2029:Apophis passe tout près': ('asteroid', None), '2029:« Débranché »': ('plug', None), '2029:Le retour de la radio': ('radio', None),
    '2030:Une Coupe du monde du centenaire': ('ball', '100'), '2030:« J’ai une puce PHOENIX »': ('chip_flame', None), '2030:Le jeu sans connexion': ('nowifi', None),
    '2031:Adieu la Station spatiale': ('station', None), '2031:Le drone timide': ('drone', None), '2031:Les mots de passe': ('lock', '123456'),
    '2032:Brisbane': ('torch', None), '2032:La recette du ventre vide': ('soup', None), '2032:Les potagers de balcon': ('plant', None),
    '2033:Le chant du silence': ('dove', None), '2033:« Pose ça »': ('helmet', None), '2033:La machine à sous du salon': ('slot', None),
    '2034:Le grand reboisement': ('tree', None), '2034:Le pigeon voyageur 2.0': ('pigeon', None), '2034:Le jeu de plantation': ('sprout_pad', None),
    '2035:Une étoile au labo': ('tokamak', None), '2035:« Ça chauffe »': ('thermo', '150 M'), '2035:Le Soleil, lui, s’en moque': ('sun', '15 M'),
    '2036:La nuit sans réseau': ('starsky', None), '2036:Les jeux de société': ('board', None), '2036:Le message de retour': ('bubble', 'ICI ?'),
    '2037:Archéologie du mème': ('tablet_stone', 'LOL'), '2037:Le sommet des IA': ('robot', 'IA'), '2037:Le retour de Minecraft': ('blocks', None),
    '2038:Le bug de l’an 2038': ('clock', '03:14:07'), '2038:« Il est 1901 »': ('clock', '1901'), '2038:La paix en direct': ('dove', None),
    '2039:Les fossiles de clés USB': ('usb', None), '2039:Le chat de 2007': ('cat', 'LOL'), '2039:Une naissance historique': ('crib', None),
    '2040:Le nanorobot qui salue': ('microscope', None), '2040:Le musée retrouvé': ('cards', None), '2040:Les jeux de 2010': ('slingshot', None),
    '2041:Penser et savoir': ('brain_chip', None), '2041:Le vieux « F »': ('keycap', 'F'), '2041:Le grand ménage': ('broom', None),
    '2042:L’année de la réponse': ('keycap', '42'), '2042:Un cœur sur mesure': ('anat_heart', None), '2042:Le serviteur trop zélé': ('robot_broom', None),
    '2043:Savoir dire non': ('sign_no', 'NON'), '2043:Le Doge retrouvé': ('dog_statue', None), '2043:Le speedrun du musée': ('stopwatch', 'GO'),
    '2044:Le tube de Lagos': ('note', None), '2044:La plus jeune population': ('people', None), '2044:Le colonel en vacances': ('hat_beach', None),
    '2045:La singularité, rendez-vous manqué ?': ('brain_chip', None), '2045:Une autre Terre ?': ('planet_blue', None),
    '2045:« Pas avant d’avoir lu la fiche »': ('book', None),
    '2046:2046, le film': ('train', None), '2046:Quarante ans': ('cake', '40'), '2046:Un dernier secret': ('egg', '?'),
}

KEYWORDS = [  # (expression, motif, étiquette) pour les trouvailles non listées ci-dessus
    (r'prom[ée]th|vieilli|immortel', 'dna_flame', None), (r'mars|rover|robot autonome', 'mars_rover', None), (r'robot|ia\b|intelligence', 'robot', None),
    (r'chat\b|cat\b', 'cat', None), (r'chien|doge|shiba', 'dog', None), (r'oeuf|œuf', 'egg', None), (r'gâteau|gateau|cake', 'cake', None),
    (r'fus[ée]e|lancement|orbite|spatial', 'rocket', None), (r'plan[èe]te|exoplan', 'planet_blue', None), (r'soleil|étoile|fusion', 'sun', None),
    (r'volcan', 'volcano', None), (r'arbre|forêt|plant', 'tree', None), (r'musique|chanson|tube|concert', 'note', None),
    (r'film|cin[ée]ma|s[ée]rie', 'clapper', None), (r'console|manette', 'gamepad', None), (r'coupe du monde|football|foot\b', 'ball', None),
    (r'olympi|jeux d', 'torch', None), (r'record|médaille|champion', 'trophy', None), (r'mot de passe', 'lock', '123456'),
    (r'argent|milliard|dollar', 'moneybag', '$'), (r'téléphone|smartphone|appli', 'phone', None), (r'cerveau|pens', 'brain', None),
    (r'cœur|coeur', 'heart', None), (r'livre|fiche|lire', 'book', None), (r'radio', 'radio', None), (r'paix', 'dove', None),
]
TAG_MOTIF = {'MÈME': ('bubble', 'LOL'), 'INTERNET': ('globe', 'WWW'), 'JEU VIDÉO': ('gamepad', None), 'ÉCRANS': ('clapper', None),
             'MUSIQUE': ('note', None), 'SPORT': ('trophy', None), 'SCIENCE': ('telescope', None), 'FUN FACT': ('bulb', None),
             'EASTER EGG': ('egg', '?')}

# motifs composés (variantes de ceux du dessus)
def m_rainbow(p, label=None):
    for k, c in enumerate((RED, ORANGE, GOLD, GREEN, BLUE, PURPLE)):
        p.d.arc([4 + k * 2, 10 + k * 2, 60 - k * 2, 66 - k * 2], 180, 360, fill=c, width=2)
    for k, c in enumerate((RED, ORANGE, GOLD, GREEN, BLUE, PURPLE)):
        p.d.arc([14 + k * 2, 20 + k * 2, 50 - k * 2, 56 - k * 2], 180, 360, fill=light(c, 0.3), width=1)
    p.text('X2', 32, 44, W, 2)
def m_salt(p, label=None):
    p.shadow(32, 54, 10); p.box(22, 18, 42, 50, light(CYAN, 0.7)); p.box(24, 10, 40, 18, STONE)
    for (x, y) in ((28, 13), (32, 14), (36, 13)): p.px(x, y, INK)
    for (x, y) in ((30, 4), (34, 6), (28, 8), (36, 2)): p.px(x, y, W)
    p.rect(23, 30, 41, 44, W); p.text('SEL', 32, 35, INK)
def m_zoomgrid(p, label=None):
    m_screen(p, None, BLACK, False)
    for r in range(3):
        for c in range(3):
            x, y = 12 + c * 14, 16 + r * 10; p.box(x, y, x + 12, y + 8, [BLUE, GREEN, PURPLE, ORANGE, CYAN, PINK, GOLD, RED, DGREEN][r * 3 + c])
            p.disc(x + 6, y + 4, 2, SKIN, False)
    p.box(44, 36, 54, 44, RED); p.text('M', 49, 38, W)
def m_glider(p, label=None):
    p.poly([(4, 24), (32, 14), (60, 24), (32, 22)], hexc('#c8a070')); p.line([4, 24, 60, 24], BROWN)
    for x in (16, 32, 48): p.line([x, 20, 32, 34], GRAY)
    p.box(26, 34, 38, 44, GREEN); p.disc(32, 31, 3, SKIN, False)
    p.rect(0, 54, 63, 63, DGREEN); p.poly([(40, 54), (50, 44), (60, 54)], GRAY)
def m_cathedral_new(p, label=None): m_cathedral(p, label, True)
def m_laptop_night(p, label=None):
    p.disc(50, 10, 5, GOLD); p.disc(48, 8, 4, dark(TAG['FUN FACT'], 0.72), False)
    p.shadow(32, 54, 22); p.box(12, 16, 52, 42, BLACK); p.rect(15, 19, 49, 39, NAVY); p.text('NUIT', 32, 22, GOLD); p.text('20', 32, 30, W)
    p.poly([(6, 42), (58, 42), (62, 50), (2, 50)], STONE); p.box(56, 30, 62, 42, BROWN); p.rect(57, 28, 61, 29, W)
def m_robot_sheet(p, label=None): m_robot(p, None, 'sheet')
def m_robot_mic(p, label=None): m_robot(p, None, 'mic')
def m_robot_broom(p, label=None): m_robot(p, None, 'broom')
def m_badge_human(p, label=None):
    p.shadow(32, 54, 16); p.disc(32, 28, 18, GREEN); p.disc(32, 28, 14, light(GREEN, 0.3), False)
    p.line([22, 28, 29, 36, 44, 18], W, 3); p.box(8, 44, 56, 52, BLACK); p.text('HUMAIN', 32, 46, GREEN)
def m_chip_flame(p, label=None): m_chip(p, None, True)
def m_helmet(p, label=None):
    p.shadow(32, 54, 20); p.d.chord([10, 10, 54, 54], 180, 360, fill=INK); p.d.chord([11, 11, 53, 53], 180, 360, fill=hexc('#5a6a3a'))
    p.box(6, 31, 58, 36, hexc('#4a5a2a')); p.line([20, 18, 26, 14], light(hexc('#5a6a3a')))
    m_heart_small(p, 50, 42)
def m_brain_chip(p, label=None): m_brain(p, None, True)
def m_dog_statue(p, label=None):
    m_dog(p, None, STONE); p.box(14, 46, 50, 53, GRAY); p.text('WOW', 32, 47, INK)
def m_planet_blue(p, label=None): m_planet(p, None, hexc('#4a9ad0'), False, True)
def m_dna_flame(p, label=None): m_dna(p, None, True)
def m_bulb(p, label=None):
    p.shadow(32, 54, 10); p.disc(32, 22, 14, GOLD); p.disc(28, 18, 4, light(GOLD, 0.6), False); p.box(26, 34, 38, 46, STONE)
    for y in (37, 41): p.line([27, y, 37, y], GRAY)
    p.text('!', 32, 16, ORANGE, 2)

MOTIFS = {k[2:]: v for k, v in globals().items() if k.startswith('m_') and callable(v)}

def choose(year, tag, title, text):
    key = f'{year}:{title}'
    if key in EXACT: return EXACT[key], 'exact'
    blob = f'{title} {text}'.lower()
    for rx, motif, label in KEYWORDS:
        if re.search(rx, blob): return (motif, label), 'mot-clé'
    return TAG_MOTIF.get(tag, ('bulb', None)), 'catégorie'

def render(year, tag, title, text):
    (motif, label), how = choose(year, tag, title, text)
    p = background(tag, year * 31 + len(title))
    fn = MOTIFS[motif]
    fn(p, label) if label is not None else fn(p)
    # petit cartouche de l'année, en bas à gauche, comme une étiquette de musée
    p.rect(1, 57, 19, 63, dark(TAG.get(tag, GOLD), 0.85)); p.text(str(year), 10, 58, light(TAG.get(tag, GOLD), 0.4))
    return p.im.resize((N * SCALE, N * SCALE), Image.NEAREST), motif, how

def main():
    os.makedirs(OUT, exist_ok=True)
    items = read_items()
    thumbs, report = [], {'exact': 0, 'mot-clé': 0, 'catégorie': 0}
    names = set()
    for (year, tag, title, text) in items:
        im, motif, how = render(year, tag, title, text)
        name = f'{year}-{slug(title)}.png'
        assert name not in names, f'nom en double : {name}'
        names.add(name)
        im.save(os.path.join(OUT, name), optimize=True)
        report[how] += 1
        thumbs.append(im)
        if how != 'exact': print(f'  {how:9} {year} {title} → {motif}')
    print(f'ok {len(items)} images dans {os.path.relpath(OUT, ROOT)} ({report})')
    if '--planche' in sys.argv:
        cols, t = 16, 120
        rows = math.ceil(len(thumbs) / cols)
        sheet = Image.new('RGB', (cols * t, rows * t), INK)
        for i, im in enumerate(thumbs): sheet.paste(im.resize((t, t), Image.NEAREST), ((i % cols) * t, (i // cols) * t))
        sheet.save(os.path.join(os.path.dirname(OUT), 'planche.png'))
        print('planche :', os.path.relpath(os.path.join(os.path.dirname(OUT), 'planche.png'), ROOT))

if __name__ == '__main__':
    main()
