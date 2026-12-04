"""Génère une image pixel art par phrase des articles + manifest.json."""
import hashlib, json, math, random, re, sys, unicodedata
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
W, H = 320, 180
NOIR = (24, 16, 22); BLANC = (240, 236, 224); GRIS = (128, 128, 140); GRISF = (70, 70, 84)
ROUGE = (200, 52, 52); BORDEAUX = (112, 28, 40); OR = (236, 186, 56); ARGENT = (200, 205, 215)
BRONZE = (184, 112, 56); VERT = (72, 160, 64); VERTF = (36, 98, 48); BLEU = (60, 120, 200)
BLEUF = (28, 52, 104); CYAN = (90, 210, 220); JAUNE = (248, 220, 90); ORANGE = (232, 128, 40)
BRUN = (126, 82, 48); PEAU = (214, 166, 128); VIOLET = (130, 84, 170); ROSE = (230, 130, 160)

OBJ = {}
def objet(f):
    OBJ[f.__name__] = f
    return f

def R(d, x0, y0, x1, y1, c, o=NOIR):
    d.rectangle([x0, y0, x1, y1], fill=c, outline=o)
def E(d, x0, y0, x1, y1, c, o=NOIR):
    d.ellipse([x0, y0, x1, y1], fill=c, outline=o)
def P(d, pts, c, o=NOIR):
    d.polygon(pts, fill=c, outline=o)
def L(d, pts, c=NOIR, w=2):
    d.line(pts, fill=c, width=w)

def bonhomme(d, x, y, h=40, c=BLEU, bras=0):
    t = h // 4
    E(d, x - t // 2 - 1, y - h, x + t // 2 + 1, y - h + t + 2, PEAU)
    R(d, x - t // 2 - 2, y - h + t + 3, x + t // 2 + 2, y - h // 3, c)
    L(d, [(x - 2, y - h // 3), (x - 5, y)], NOIR, 3); L(d, [(x + 2, y - h // 3), (x + 5, y)], NOIR, 3)
    L(d, [(x - t // 2 - 2, y - h + t + 6), (x - t - 5, y - h // 2 - bras)], c, 3)
    L(d, [(x + t // 2 + 2, y - h + t + 6), (x + t + 5, y - h // 2 - bras)], c, 3)

# ---- communication / numérique
@objet
def telephone(d, r):
    R(d, 30, 10, 70, 96, GRISF); R(d, 34, 18, 66, 84, BLEU); E(d, 46, 87, 54, 94, NOIR)
    for j in range(3):
        for i in range(3):
            R(d, 37 + i * 10, 23 + j * 12, 43 + i * 10, 30 + j * 12, r.choice([OR, ROUGE, VERT, CYAN, ROSE]))
@objet
def message(d, r):
    for k, (x, y) in enumerate([(8, 18), (34, 46), (12, 72)]):
        c = [BLANC, CYAN, JAUNE][k]
        R(d, x, y, x + 56, y + 20, c); P(d, [(x + 8, y + 20), (x + 8, y + 27), (x + 18, y + 20)], c)
        for i in range(3): L(d, [(x + 7 + i * 16, y + 10), (x + 17 + i * 16, y + 10)], GRISF, 3)
@objet
def hashtag(d, r):
    for x in (34, 60): L(d, [(x + 8, 14), (x - 8, 90)], CYAN, 8)
    for y in (36, 66): L(d, [(12, y), (88, y)], CYAN, 8)
@objet
def ordinateur(d, r):
    R(d, 14, 24, 86, 74, GRISF); R(d, 19, 29, 81, 69, NOIR)
    for i in range(6): L(d, [(24 + (i % 3) * 5, 34 + i * 6), (24 + (i % 3) * 5 + r.randint(16, 40), 34 + i * 6)], r.choice([VERT, CYAN, ROSE, JAUNE]), 2)
    P(d, [(8, 88), (14, 74), (86, 74), (92, 88)], GRIS)
@objet
def etudiants(d, r):
    for i, c in enumerate([ROUGE, BLEU, VERT]): bonhomme(d, 20 + i * 30, 82, 44, c)
    R(d, 4, 68, 96, 76, BRUN); L(d, [(12, 76), (12, 96)], BRUN, 4); L(d, [(88, 76), (88, 96)], BRUN, 4)
    for i in range(3): R(d, 12 + i * 30, 56, 28 + i * 30, 68, GRIS); R(d, 15 + i * 30, 59, 25 + i * 30, 65, CYAN)
@objet
def cafe(d, r):
    R(d, 26, 46, 68, 90, BLANC); d.arc([60, 54, 84, 80], -90, 90, fill=BLANC, width=5); E(d, 26, 40, 68, 52, BRUN)
    for x in (36, 47, 58): L(d, [(x, 36), (x - 5, 26), (x + 3, 16), (x - 2, 6)], ARGENT, 2)
    E(d, 14, 86, 80, 96, GRIS)
@objet
def horloge(d, r):
    E(d, 14, 14, 86, 86, BLANC); E(d, 19, 19, 81, 81, BLANC)
    for k in range(12):
        a = k * math.pi / 6; L(d, [(50 + 27 * math.sin(a), 50 - 27 * math.cos(a)), (50 + 31 * math.sin(a), 50 - 31 * math.cos(a))], NOIR, 2)
    a = r.random() * 6.28; L(d, [(50, 50), (50 + 24 * math.sin(a), 50 - 24 * math.cos(a))], NOIR, 3); L(d, [(50, 50), (50 + 15 * math.sin(a / 3), 50 - 15 * math.cos(a / 3))], ROUGE, 4)
@objet
def robot(d, r):
    R(d, 28, 20, 72, 52, ARGENT); E(d, 36, 30, 46, 40, CYAN); E(d, 54, 30, 64, 40, CYAN); L(d, [(38, 46), (62, 46)], NOIR, 2)
    L(d, [(50, 20), (50, 8)], GRIS, 3); E(d, 46, 3, 54, 11, ROUGE); R(d, 32, 54, 68, 82, GRIS); R(d, 42, 60, 58, 70, OR)
    L(d, [(32, 58), (16, 70 - r.randint(0, 24))], ARGENT, 5); L(d, [(68, 58), (84, 70)], ARGENT, 5); R(d, 36, 82, 46, 96, GRISF); R(d, 54, 82, 64, 96, GRISF)
@objet
def ecran_chat(d, r):
    R(d, 8, 12, 92, 88, GRISF); R(d, 13, 18, 87, 82, NOIR)
    for k in range(4):
        w = r.randint(30, 56); x = 18 if k % 2 == 0 else 82 - w
        R(d, x, 22 + k * 15, x + w, 32 + k * 15, VERT if k % 2 else GRIS)
@objet
def serveurs(d, r):
    for i in range(3):
        x = 8 + i * 30; R(d, x, 14, x + 24, 96, GRISF)
        for j in range(9):
            R(d, x + 3, 18 + j * 8, x + 21, 23 + j * 8, NOIR); d.point((x + 6, 20 + j * 8), fill=r.choice([VERT, VERT, OR, ROUGE])); d.point((x + 9, 20 + j * 8), fill=r.choice([VERT, CYAN]))
@objet
def reseau_coupe(d, r):
    pts = [(18, 24), (78, 18), (24, 76), (80, 74), (50, 50)]
    for p in pts[:4]: L(d, [p, (50, 50)], GRIS, 2)
    for x, y in pts: E(d, x - 8, y - 8, x + 8, y + 8, BLEU)
    L(d, [(56, 4), (40, 44), (58, 46), (36, 96)], JAUNE, 5)
@objet
def cadenas(d, r):
    d.arc([30, 16, 70, 66], 180, 360, fill=ARGENT, width=7); R(d, 22, 42, 78, 90, OR); E(d, 44, 56, 56, 68, NOIR); R(d, 47, 64, 53, 78, NOIR)
@objet
def puce(d, r):
    for k in range(6):
        t = 22 + k * 11
        for a, b in [((t, 8), (t, 22)), ((t, 78), (t, 92)), ((8, t), (22, t)), ((78, t), (92, t))]: L(d, [a, b], OR, 3)
    R(d, 20, 20, 80, 80, GRISF); R(d, 32, 32, 68, 68, r.choice([VERTF, BLEUF, VIOLET]))
    for k in range(4): L(d, [(36, 38 + k * 8), (36 + r.randint(10, 28), 38 + k * 8)], CYAN, 1)
@objet
def carte_graphique(d, r):
    R(d, 6, 30, 94, 74, GRISF); R(d, 10, 74, 62, 82, OR); R(d, 2, 26, 6, 86, ARGENT)
    for x in (30, 70):
        E(d, x - 18, 34, x + 18, 70, NOIR)
        for k in range(5):
            a = k * 1.257 + r.random(); L(d, [(x, 52), (x + 15 * math.cos(a), 52 + 15 * math.sin(a))], GRIS, 3)
        E(d, x - 4, 48, x + 4, 56, CYAN)
# ---- sport
def medaille_c(d, c):
    P(d, [(30, 4), (46, 4), (56, 46), (44, 50)], BLEU); P(d, [(54, 4), (70, 4), (56, 50), (44, 46)], ROUGE)
    E(d, 24, 40, 76, 94, c); E(d, 32, 48, 68, 86, c)
    P(d, [(50, 54), (54, 64), (64, 64), (56, 71), (59, 81), (50, 75), (41, 81), (44, 71), (36, 64), (46, 64)], BLANC, c)
@objet
def medaille_or(d, r): medaille_c(d, OR)
@objet
def medaille_bronze(d, r): medaille_c(d, BRONZE)
@objet
def judo(d, r):
    R(d, 2, 82, 98, 96, JAUNE); R(d, 12, 82, 88, 88, VERT)
    k = r.randint(-4, 4)
    for x, c, sens in [(32 + k, BLANC, 1), (68 + k, BLEU, -1)]:
        bonhomme(d, x, 84, 52, c); R(d, x - 8, 60, x + 8, 64, NOIR); L(d, [(x, 48), (x + sens * 20, 50)], c, 5)
@objet
def stade(d, r):
    E(d, 2, 34, 98, 92, GRIS); E(d, 14, 44, 86, 78, VERT); d.ellipse([20, 48, 80, 74], outline=BLANC); L(d, [(50, 48), (50, 74)], BLANC, 1)
    for x in (8, 92): L(d, [(x, 54), (x, 12)], GRISF, 3); R(d, x - 7, 6, x + 7, 14, JAUNE)
    for _ in range(60): d.point((r.randint(6, 94), r.choice([r.randint(36, 43), r.randint(80, 90)])), fill=r.choice([ROUGE, BLEU, BLANC, JAUNE]))
@objet
def foule(d, r):
    for rang in range(3):
        for i in range(7): bonhomme(d, 8 + i * 14 + (rang % 2) * 6, 56 + rang * 20, 24, r.choice([ROUGE, BLEU, VERT, OR, VIOLET, BLANC]), r.choice([0, 12]))
@objet
def podium(d, r):
    R(d, 36, 52, 64, 96, OR); R(d, 8, 66, 36, 96, ARGENT); R(d, 64, 74, 92, 96, BRONZE); bonhomme(d, 50, 52, 38, BLANC, 14)
@objet
def drapeau(d, r):
    L(d, [(22, 6), (22, 96)], BRUN, 4); c = r.choice([ROUGE, BLEU, VERT, OR])
    P(d, [(24, 10), (50, 16), (82, 10), (82, 46), (50, 52), (24, 46)], c); E(d, 43, 22, 61, 40, BLANC)
@objet
def vasque(d, r):
    P(d, [(26, 60), (74, 60), (60, 76), (40, 76)], OR); R(d, 45, 76, 55, 96, BRONZE)
    for c, s in [(ROUGE, 24), (ORANGE, 17), (JAUNE, 9)]:
        P(d, [(50 - s, 60), (50 - s // 2, 60 - s), (50 + r.randint(-8, 8), 60 - s * 2 - 6), (50 + s // 2, 60 - s), (50 + s, 60)], c, c)
@objet
def tour_eiffel(d, r):
    L(d, [(18, 96), (38, 54), (46, 6)], BRONZE, 4); L(d, [(82, 96), (62, 54), (54, 6)], BRONZE, 4)
    for y, a, b in [(76, 28, 72), (54, 38, 62), (32, 43, 57)]: R(d, a, y - 2, b, y + 2, BRONZE)
    d.arc([32, 76, 68, 116], 180, 360, fill=BRONZE, width=3)
    for y in range(10, 52, 8): L(d, [(45, y), (55, y + 8)], BRONZE, 1); L(d, [(55, y), (45, y + 8)], BRONZE, 1)
# ---- nature / énergie / sciences
@objet
def vague(d, r):
    P(d, [(0, 96), (0, 60), (18, 36), (44, 20), (70, 24), (82, 38), (66, 36), (56, 46), (62, 60), (80, 70), (100, 62), (100, 96)], BLEU)
    for x, y in [(44, 20), (58, 21), (70, 24), (80, 36), (28, 28)]: E(d, x - 4, y - 4, x + 5, y + 4, BLANC, BLANC)
    for y in (74, 86): L(d, [(4, y), (30, y - 6), (60, y), (96, y - 5)], CYAN, 2)
@objet
def centrale(d, r):
    for x in (12, 48):
        P(d, [(x, 96), (x + 8, 58), (x + 4, 34), (x + 30, 34), (x + 26, 58), (x + 34, 96)], ARGENT)
        for k in range(3): E(d, x + 2 + k * 5, 24 - k * 9, x + 26 + k * 6, 36 - k * 8, BLANC, BLANC)
    R(d, 80, 70, 98, 96, GRIS); d.pieslice([78, 56, 100, 84], 180, 360, fill=GRIS, outline=NOIR)
@objet
def maisons(d, r):
    for x, y, c in [(4, 60, ROUGE), (36, 50, BLEU), (68, 64, VERT)]:
        R(d, x, y, x + 28, 96, BLANC); P(d, [(x - 3, y), (x + 14, y - 18), (x + 31, y)], c); R(d, x + 10, 80, x + 18, 96, BRUN); R(d, x + 4, y + 6, x + 10, y + 12, JAUNE)
@objet
def volcan(d, r):
    P(d, [(2, 96), (36, 38), (64, 38), (98, 96)], GRISF); P(d, [(36, 38), (64, 38), (70, 50), (60, 46), (52, 56), (42, 46), (30, 50)], BLANC)
    for k in range(12): s = r.randint(7, 13); x = 50 + r.randint(-24, 24); y = r.randint(6, 30); E(d, x - s, y - s // 2, x + s, y + s // 2, r.choice([GRIS, GRISF, ARGENT]), GRISF)
    L(d, [(50, 38), (48 + r.randint(-6, 6), 54)], ORANGE, 3)
@objet
def train(d, r):
    P(d, [(4, 70), (16, 46), (94, 46), (94, 80), (4, 80)], BLANC); R(d, 4, 68, 94, 72, BLEU)
    for i in range(5): R(d, 24 + i * 14, 52, 33 + i * 14, 62, CYAN)
    for x in (22, 44, 66, 84): E(d, x - 6, 76, x + 6, 88, GRISF)
    L(d, [(0, 90), (100, 90)], BRUN, 3)
@objet
def atome(d, r):
    for a in (0, 60, 120):
        t = Image.new("RGBA", (100, 100)); ImageDraw.Draw(t).ellipse([6, 34, 94, 66], outline=CYAN, width=2)
        d._image.alpha_composite(t.rotate(a + r.randint(-8, 8)))
    E(d, 40, 40, 60, 60, OR); E(d, 84, 44, 94, 54, ROSE)
@objet
def collisionneur(d, r):
    d.ellipse([4, 22, 96, 80], outline=ARGENT, width=9); d.ellipse([4, 22, 96, 80], outline=BLEU, width=3)
    cx, cy = 50, 80
    for _ in range(16):
        a = r.uniform(3.3, 6.1); l = r.randint(14, 46); L(d, [(cx, cy), (cx + l * math.cos(a), cy + l * math.sin(a))], r.choice([JAUNE, ROSE, CYAN, VERT]), 1)
    E(d, cx - 5, cy - 5, cx + 5, cy + 5, BLANC)
@objet
def adn(d, r):
    ph = r.random() * 3
    for y in range(6, 96, 7):
        a = math.sin(y / 14 + ph) * 28
        L(d, [(50 - a, y), (50 + a, y)], r.choice([VERT, OR, ROSE, CYAN]), 3); E(d, 46 - a, y - 4, 54 - a, y + 4, BLEU); E(d, 46 + a, y - 4, 54 + a, y + 4, ROUGE)
@objet
def ciseaux(d, r):
    L(d, [(22, 18), (66, 68)], ARGENT, 7); L(d, [(78, 18), (34, 68)], ARGENT, 7); E(d, 46, 40, 54, 48, GRISF)
    d.ellipse([14, 62, 42, 90], outline=ROUGE, width=7); d.ellipse([58, 62, 86, 90], outline=ROUGE, width=7)
@objet
def fiole(d, r):
    P(d, [(40, 10), (60, 10), (60, 40), (84, 92), (16, 92), (40, 40)], ARGENT); P(d, [(32, 58), (68, 58), (82, 90), (18, 90)], r.choice([VERT, CYAN, VIOLET, ORANGE]))
    for _ in range(7): x, y = r.randint(34, 64), r.randint(62, 84); d.ellipse([x, y, x + 5, y + 5], outline=BLANC)
    R(d, 36, 6, 64, 12, GRIS)
@objet
def globe(d, r):
    E(d, 10, 10, 90, 90, BLEU)
    for _ in range(7): x, y = r.randint(22, 62), r.randint(22, 66); P(d, [(x, y), (x + 14, y - 5), (x + 22, y + 6), (x + 9, y + 17), (x - 3, y + 9)], VERT, VERT)
    d.ellipse([10, 10, 90, 90], outline=NOIR); d.ellipse([32, 10, 68, 90], outline=CYAN); L(d, [(10, 50), (90, 50)], CYAN, 1)
@objet
def thermometre(d, r):
    R(d, 42, 8, 58, 74, BLANC); E(d, 34, 64, 66, 96, ROUGE); h = r.randint(22, 54); R(d, 46, h, 54, 76, ROUGE, ROUGE)
    for y in range(16, 66, 8): L(d, [(60, y), (68, y)], BLANC, 2)
@objet
def arbre(d, r):
    R(d, 44, 54, 56, 96, BRUN)
    for x, y, s in [(50, 30, 28), (30, 46, 18), (70, 46, 18), (50, 48, 20)]: E(d, x - s, y - s, x + s, y + s, VERT, VERTF)
    for _ in range(18): x, y = r.randint(26, 74), r.randint(14, 58); d.rectangle([x, y, x + 2, y + 2], fill=VERTF)
@objet
def pousse(d, r):
    P(d, [(6, 96), (22, 78), (78, 78), (94, 96)], BRUN); L(d, [(50, 78), (50, 42)], VERT, 5); E(d, 22, 28, 50, 48, VERT); E(d, 50, 18, 80, 40, VERT)
@objet
def ble(d, r):
    for x in range(14, 92, 15):
        h = r.randint(18, 40); L(d, [(x, 96), (x + r.randint(-4, 4), h)], OR, 2)
        for k in range(5): E(d, x - 6, h + k * 6, x - 1, h + 5 + k * 6, OR, BRONZE); E(d, x + 1, h + k * 6, x + 6, h + 5 + k * 6, OR, BRONZE)
@objet
def repas(d, r):
    E(d, 8, 62, 92, 92, BLANC); d.pieslice([20, 34, 80, 88], 0, 180, fill=BRONZE, outline=NOIR); E(d, 20, 52, 80, 70, ORANGE)
    for x in (38, 52, 64): L(d, [(x, 46), (x - 4, 34), (x + 3, 22)], ARGENT, 2)
@objet
def tomates(d, r):
    R(d, 14, 70, 86, 96, BRUN)
    for x in (28, 50, 72):
        L(d, [(x, 70), (x, 24)], VERTF, 3)
        for _ in range(4): a, b = x + r.randint(-12, 8), r.randint(24, 62); E(d, a, b, a + 10, b + 10, ROUGE)
        E(d, x - 12, 18, x, 30, VERT); E(d, x, 22, x + 12, 34, VERT)
@objet
def tracteur(d, r):
    R(d, 28, 40, 66, 70, VERT); R(d, 34, 20, 58, 40, CYAN); R(d, 66, 50, 88, 70, VERTF); L(d, [(46, 20), (46, 8)], GRIS, 3); E(d, 42, 3, 50, 11, ROUGE)
    E(d, 10, 56, 50, 96, NOIR); E(d, 22, 68, 38, 84, OR); E(d, 62, 70, 88, 96, NOIR); E(d, 70, 78, 80, 88, OR)
@objet
def ampoule(d, r):
    E(d, 22, 8, 78, 64, JAUNE); R(d, 38, 60, 62, 84, GRIS); R(d, 42, 84, 58, 92, GRISF); L(d, [(40, 36), (46, 28), (54, 44), (60, 36)], ORANGE, 3)
    for k in range(8): a = k * .785; L(d, [(50 + 34 * math.cos(a), 36 + 34 * math.sin(a)), (50 + 44 * math.cos(a), 36 + 44 * math.sin(a))], JAUNE, 2)
@objet
def tokamak(d, r):
    E(d, 4, 22, 96, 84, GRIS); E(d, 14, 30, 86, 76, NOIR); d.ellipse([22, 38, 78, 68], outline=r.choice([ROSE, ORANGE, VIOLET]), width=7); E(d, 40, 46, 60, 60, GRISF)
    for x in range(8, 96, 15): R(d, x, 18 + abs(50 - x) // 6, x + 6, 36, BRONZE)
@objet
def soleil(d, r):
    for k in range(14): a = k * .449 + r.random() * .2; L(d, [(50, 50), (50 + 46 * math.cos(a), 50 + 46 * math.sin(a))], ORANGE, 3)
    E(d, 24, 24, 76, 76, ORANGE); E(d, 32, 32, 68, 68, JAUNE, JAUNE)
# ---- santé
@objet
def virus(d, r):
    for k in range(12):
        a = k * .524; x, y = 50 + 40 * math.cos(a), 50 + 40 * math.sin(a); L(d, [(50, 50), (x, y)], BORDEAUX, 3); E(d, x - 5, y - 5, x + 5, y + 5, ROUGE)
    E(d, 22, 22, 78, 78, VIOLET)
    for _ in range(9): x, y = r.randint(32, 62), r.randint(32, 62); E(d, x, y, x + 6, y + 6, ROSE)
@objet
def seringue(d, r):
    L(d, [(14, 86), (30, 70)], ARGENT, 2); P(d, [(26, 66), (60, 32), (72, 44), (38, 78)], BLANC); P(d, [(30, 68), (46, 52), (56, 62), (38, 74)], CYAN)
    L(d, [(66, 38), (82, 22)], GRIS, 6); L(d, [(74, 14), (90, 30)], GRIS, 6); L(d, [(54, 26), (78, 50)], GRIS, 4)
@objet
def hopital(d, r):
    R(d, 12, 30, 88, 96, BLANC); R(d, 36, 12, 64, 40, BLANC); R(d, 46, 16, 54, 36, VERT, VERT); R(d, 40, 22, 60, 30, VERT, VERT)
    for y in (46, 62):
        for x in (18, 34, 56, 72): R(d, x, y, x + 10, y + 10, r.choice([CYAN, JAUNE, BLEUF]))
    R(d, 42, 78, 58, 96, BLEU)
@objet
def soignant(d, r):
    bonhomme(d, 50, 96, 80, CYAN); R(d, 43, 24, 57, 32, BLANC); R(d, 40, 8, 60, 18, BLANC); R(d, 48, 9, 52, 17, VERT, VERT); R(d, 47, 45, 53, 61, VERT, VERT); R(d, 43, 50, 57, 56, VERT, VERT)
@objet
def coeur(d, r):
    E(d, 14, 18, 52, 56, ROUGE, ROUGE); E(d, 48, 18, 86, 56, ROUGE, ROUGE); P(d, [(16, 44), (50, 90), (84, 44), (50, 34)], ROUGE, ROUGE)
    L(d, [(4, 52), (30, 52), (38, 34), (50, 70), (60, 44), (66, 52), (96, 52)], BLANC, 3)
@objet
def cellules(d, r):
    for _ in range(7):
        x, y, s = r.randint(16, 76), r.randint(16, 76), r.randint(10, 16); E(d, x - s, y - s, x + s, y + s, ROSE); E(d, x - 4, y - 4, x + 4, y + 4, VIOLET)
@objet
def nanobots(d, r):
    E(d, 30, 34, 76, 78, VIOLET)
    for _ in range(6): x, y = r.randint(36, 62), r.randint(40, 64); E(d, x, y, x + 8, y + 8, BORDEAUX)
    for x, y in [(14, 20), (84, 24), (16, 78), (82, 84), (50, 10)]:
        R(d, x - 7, y - 5, x + 7, y + 5, ARGENT); d.point((x, y), fill=ROUGE); L(d, [(x, y), ((x + 53) // 2, (y + 56) // 2)], CYAN, 1)
        for s in (-9, 9): L(d, [(x, y), (x + s, y + 9)], GRIS, 1)
@objet
def berceau(d, r):
    d.pieslice([14, 20, 86, 88], 0, 180, fill=BRUN, outline=NOIR); R(d, 20, 44, 80, 56, BLANC); E(d, 28, 36, 46, 52, PEAU); R(d, 46, 42, 76, 56, ROSE)
    d.arc([8, 50, 92, 98], 20, 160, fill=BRONZE, width=4)
@objet
def bracelet(d, r):
    d.ellipse([12, 30, 88, 74], outline=BLANC, width=11); R(d, 34, 62, 66, 80, BLANC); L(d, [(40, 68), (60, 68)], GRIS, 2); L(d, [(40, 74), (54, 74)], GRIS, 2)
@objet
def cerveau(d, r):
    for x, y, s in [(34, 40, 22), (60, 36, 24), (70, 56, 18), (42, 60, 22), (28, 54, 16)]: E(d, x - s, y - s, x + s, y + s, ROSE, BORDEAUX)
    R(d, 44, 40, 62, 58, GRISF); R(d, 49, 45, 57, 53, CYAN)
    for a, b in [((44, 44), (22, 36)), ((62, 52), (80, 62)), ((52, 40), (56, 18)), ((50, 58), (42, 76))]: L(d, [a, b], CYAN, 2)
    P(d, [(50, 76), (64, 78), (58, 96), (50, 96)], BORDEAUX)
@objet
def hourglass(d, r):
    R(d, 20, 6, 80, 14, BRONZE); R(d, 20, 86, 80, 94, BRONZE); P(d, [(28, 14), (72, 14), (54, 50), (72, 86), (28, 86), (46, 50)], ARGENT)
    h = r.randint(18, 40); P(d, [(28 + (h - 14) // 2, h), (72 - (h - 14) // 2, h), (51, 49), (49, 49)], OR, OR); P(d, [(32, 84), (50, 68), (68, 84)], OR, OR); L(d, [(50, 50), (50, 70)], OR, 1)
@objet
def infini(d, r):
    d.ellipse([6, 30, 54, 70], outline=CYAN, width=9); d.ellipse([46, 30, 94, 70], outline=ROSE, width=9)
@objet
def torche(d, r):
    P(d, [(42, 54), (58, 54), (54, 96), (46, 96)], BRUN); R(d, 36, 48, 64, 56, OR)
    for c, s in [(ROUGE, 20), (ORANGE, 14), (JAUNE, 7)]: P(d, [(50 - s, 48), (50 - s, 48 - s), (50 + r.randint(-9, 9), 46 - s * 2), (50 + s, 48 - s), (50 + s, 48)], c, c)
@objet
def piment(d, r):
    P(d, [(58, 24), (74, 34), (72, 58), (56, 76), (34, 88), (14, 86), (36, 74), (48, 60), (48, 34)], VERT, VERTF)
    L(d, [(62, 26), (68, 10), (80, 8)], VERTF, 5); L(d, [(66, 38), (66, 54), (54, 68)], (150, 220, 120), 3)
@objet
def sandwich(d, r):
    P(d, [(8, 56), (50, 24), (92, 56)], BRONZE); R(d, 8, 56, 92, 62, VERT); R(d, 10, 62, 90, 68, ROUGE); R(d, 8, 68, 92, 74, JAUNE); R(d, 8, 74, 92, 88, BRONZE)
# ---- société / politique / paix
@objet
def urne(d, r):
    R(d, 18, 44, 82, 96, ARGENT); R(d, 12, 36, 88, 46, GRIS); R(d, 36, 39, 64, 42, NOIR, NOIR); P(d, [(40, 8), (64, 12), (58, 38), (36, 36)], BLANC)
    L(d, [(44, 18), (56, 20)], BLEU, 2); L(d, [(43, 25), (54, 27)], GRIS, 2)
@objet
def parlement(d, r):
    P(d, [(6, 34), (50, 8), (94, 34)], ARGENT); R(d, 8, 34, 92, 42, BLANC)
    for x in range(14, 90, 15): R(d, x, 42, x + 7, 82, BLANC)
    R(d, 6, 82, 94, 88, ARGENT); R(d, 2, 88, 98, 96, GRIS)
@objet
def assemblee(d, r):
    for k, (n, rad) in enumerate([(9, 22), (13, 34), (17, 46)]):
        for i in range(n):
            a = math.pi * (1 + i / (n - 1)); x, y = 50 + rad * math.cos(a), 78 + rad * math.sin(a)
            E(d, x - 3, y - 3, x + 3, y + 3, r.choice([BLEU, ROUGE, OR, VERT]))
    R(d, 40, 78, 60, 94, BRUN)
@objet
def orateur(d, r):
    bonhomme(d, 50, 66, 52, GRISF); P(d, [(24, 54), (76, 54), (68, 96), (32, 96)], BRUN)
    for x in (38, 62): L(d, [(x, 54), (x + (50 - x) // 2, 40)], NOIR, 2); E(d, x + (50 - x) // 2 - 4, 34, x + (50 - x) // 2 + 4, 42, GRIS)
@objet
def table_nego(d, r):
    for x in (14, 34): bonhomme(d, x, 74, 46, BLEU)
    for x in (66, 86): bonhomme(d, x, 74, 46, VERT)
    E(d, 2, 56, 98, 80, BRUN); R(d, 44, 76, 56, 96, BRUN)
    for x in (22, 46, 70): R(d, x, 62, x + 10, 68, BLANC)
@objet
def traite(d, r):
    P(d, [(18, 8), (72, 8), (84, 20), (84, 94), (18, 94)], BLANC)
    for y in range(24, 66, 8): L(d, [(26, y), (26 + r.randint(30, 50), y)], GRIS, 2)
    L(d, [(28, 80), (38, 72), (44, 82), (54, 76)], BLEU, 2); L(d, [(56, 80), (92, 44)], GRISF, 7); P(d, [(52, 86), (55, 76), (61, 83)], OR); E(d, 64, 76, 80, 92, ROUGE)
@objet
def colombe(d, r):
    P(d, [(18, 56), (40, 46), (46, 14), (62, 44), (74, 38), (84, 42), (96, 46), (82, 50), (74, 64), (52, 70), (30, 66), (6, 78)], BLANC)
    d.point((80, 44), fill=NOIR); L(d, [(92, 48), (82, 78)], VERTF, 2)
    for x, y in [(86, 56), (78, 62), (88, 68), (76, 74)]: E(d, x, y, x + 8, y + 5, VERT, VERTF)
@objet
def bougie(d, r):
    for x, h in [(24, 48), (48, 32), (72, 56)]:
        R(d, x - 8, h + 14, x + 8, 92, BLANC); L(d, [(x, h + 14), (x, h + 8)], NOIR, 1)
        P(d, [(x - 6, h + 6), (x + r.randint(-3, 3), h - 12), (x + 6, h + 6), (x, h + 10)], ORANGE, ORANGE); E(d, x - 2, h, x + 2, h + 8, JAUNE, JAUNE)
    E(d, 6, 86, 92, 98, GRISF)
@objet
def mains(d, r):
    P(d, [(0, 40), (30, 36), (52, 48), (66, 52), (62, 64), (40, 62), (0, 70)], PEAU); P(d, [(100, 34), (70, 36), (46, 46), (34, 58), (44, 68), (62, 62), (100, 66)], BRUN)
    R(d, 0, 38, 14, 72, BLEU); R(d, 86, 32, 100, 68, VERT)
    for x in (44, 51, 58): L(d, [(x, 58), (x + 4, 68)], NOIR, 1)
@objet
def valises(d, r):
    bonhomme(d, 30, 94, 62, VIOLET); bonhomme(d, 58, 94, 38, ROUGE)
    R(d, 70, 66, 96, 94, BRUN); d.arc([76, 56, 90, 76], 180, 360, fill=NOIR, width=3); R(d, 2, 74, 18, 94, BLEUF)
@objet
def colis(d, r):
    for x, y in [(8, 64), (40, 64), (72, 64), (24, 34), (56, 34)]:
        R(d, x, y, x + 26, y + 28, BRONZE); R(d, x + 11, y, x + 15, y + 28, JAUNE, JAUNE); R(d, x + 4, y + 18, x + 10, y + 24, BLANC)
@objet
def balance(d, r):
    L(d, [(50, 14), (50, 90)], OR, 5); R(d, 30, 88, 70, 96, OR); t = r.randint(-8, 8); L(d, [(16, 24 + t), (84, 24 - t)], OR, 4)
    for x, y in [(16, 24 + t), (84, 24 - t)]: L(d, [(x - 12, y + 30), (x, y), (x + 12, y + 30)], ARGENT, 1); d.pieslice([x - 14, y + 18, x + 14, y + 42], 0, 180, fill=ARGENT, outline=NOIR)
@objet
def interdit(d, r):
    E(d, 8, 8, 92, 92, ROUGE); E(d, 21, 21, 79, 79, BLANC); L(d, [(24, 24), (76, 76)], ROUGE, 12)
@objet
def bouton_stop(d, r):
    R(d, 12, 66, 88, 94, GRISF); E(d, 20, 48, 80, 76, BORDEAUX); R(d, 20, 48, 80, 62, BORDEAUX, BORDEAUX); E(d, 20, 34, 80, 62, ROUGE)
    for x in (14, 86): L(d, [(x, 30), (x, 14)], JAUNE, 3)
    L(d, [(50, 22), (50, 4)], JAUNE, 3)
@objet
def livres(d, r):
    y = 92
    for c in [ROUGE, BLEU, VERT, OR, VIOLET]:
        x = r.randint(12, 24); R(d, x, y - 13, x + 62, y, c); R(d, x + 52, y - 11, x + 59, y - 2, BLANC); y -= 15
@objet
def ecole(d, r):
    R(d, 8, 44, 92, 96, BRONZE); P(d, [(30, 44), (50, 24), (70, 44)], BORDEAUX); E(d, 44, 32, 56, 44, BLANC)
    for x in (16, 32, 60, 76): R(d, x, 54, x + 10, 68, CYAN)
    R(d, 42, 74, 58, 96, BRUN); L(d, [(50, 24), (50, 8)], GRIS, 2); R(d, 51, 8, 66, 17, ROUGE)
@objet
def palais(d, r):
    R(d, 6, 42, 94, 90, BLANC); P(d, [(36, 42), (50, 28), (64, 42)], ARGENT); R(d, 4, 36, 36, 42, GRISF); R(d, 64, 36, 96, 42, GRISF)
    for y in (50, 68):
        for x in range(12, 88, 13): R(d, x, y, x + 6, y + 11, BLEUF)
    R(d, 44, 72, 56, 90, BRUN); R(d, 2, 90, 98, 96, GRIS); L(d, [(50, 28), (50, 8)], GRIS, 2)
    for i, c in enumerate([BLEU, BLANC, ROUGE]): R(d, 51 + i * 6, 8, 56 + i * 6, 18, c, c)
@objet
def question(d, r):
    d.arc([26, 10, 74, 58], 180, 90, fill=JAUNE, width=12); R(d, 45, 50, 56, 70, JAUNE, JAUNE); E(d, 43, 78, 59, 94, JAUNE)
# ---- guerre / monde
@objet
def carte_monde(d, r):
    R(d, 2, 18, 98, 84, BLEUF)
    for pts in [[(8, 28), (28, 24), (30, 40), (20, 46), (10, 40)], [(22, 50), (34, 54), (28, 76)], [(44, 26), (58, 24), (56, 38), (46, 38)], [(46, 42), (62, 44), (56, 68), (50, 60)], [(60, 24), (92, 28), (88, 48), (72, 52), (62, 38)], [(78, 62), (92, 64), (86, 74)]]:
        P(d, pts, VERT, VERTF)
    for _ in range(4): x, y = r.randint(12, 86), r.randint(28, 70); d.ellipse([x - 5, y - 5, x + 5, y + 5], outline=JAUNE, width=2)
@objet
def detroit(d, r):
    R(d, 0, 16, 100, 92, BLEU); P(d, [(0, 16), (100, 16), (100, 38), (70, 50), (58, 36), (30, 34), (0, 44)], OR); P(d, [(0, 92), (100, 92), (100, 74), (66, 62), (56, 54), (48, 70), (20, 66), (0, 72)], BRONZE)
    x = r.randint(14, 70); P(d, [(x, 52), (x + 22, 52), (x + 18, 60), (x + 3, 60)], GRISF); R(d, x + 14, 45, x + 19, 52, ROUGE)
@objet
def bateau(d, r):
    P(d, [(4, 62), (96, 62), (82, 84), (16, 84)], BORDEAUX)
    for i, c in enumerate([VERT, OR, BLEU, ROUGE]): R(d, 14 + i * 15, 46, 27 + i * 15, 62, c)
    R(d, 76, 30, 90, 62, BLANC); R(d, 79, 36, 87, 42, CYAN)
    for y in (86, 92): L(d, [(0, y), (30, y - 3), (65, y + 2), (100, y - 1)], CYAN, 2)
@objet
def baril(d, r):
    for x in (14, 52):
        R(d, x, 36, x + 34, 94, GRISF); E(d, x, 30, x + 34, 42, GRIS)
        for y in (52, 74): R(d, x - 1, y, x + 35, y + 4, NOIR)
    P(d, [(69, 54), (60, 68), (69, 72), (78, 68)], ORANGE)
@objet
def drone(d, r):
    L(d, [(18, 34), (82, 66)], GRIS, 5); L(d, [(82, 34), (18, 66)], GRIS, 5)
    for x, y in [(18, 34), (82, 66), (82, 34), (18, 66)]: E(d, x - 16, y - 7, x + 16, y - 1, ARGENT); R(d, x - 3, y - 3, x + 3, y + 5, NOIR)
    E(d, 34, 38, 66, 62, GRISF); E(d, 45, 48, 55, 58, ROUGE)
@objet
def capuche(d, r):
    P(d, [(10, 96), (20, 56), (26, 22), (50, 6), (74, 22), (80, 56), (90, 96)], GRISF); E(d, 32, 24, 68, 66, NOIR)
    c = r.choice([ROUGE, CYAN, BLANC]); R(d, 40, 40, 46, 43, c, c); R(d, 54, 40, 60, 43, c, c); R(d, 30, 76, 70, 96, GRIS); R(d, 36, 80, 64, 92, NOIR); L(d, [(40, 86), (60, 86)], c, 2)
@objet
def bouclier(d, r):
    P(d, [(16, 14), (50, 6), (84, 14), (80, 62), (50, 94), (20, 62)], ARGENT); P(d, [(25, 21), (50, 15), (75, 21), (72, 58), (50, 82), (28, 58)], BLEU); L(d, [(36, 46), (47, 58), (66, 34)], BLANC, 6)
@objet
def satellite(d, r):
    R(d, 38, 38, 62, 62, OR)
    for x0 in (4, 68):
        R(d, x0, 40, x0 + 28, 60, BLEU)
        for x in range(x0 + 7, x0 + 28, 7): L(d, [(x, 40), (x, 60)], CYAN, 1)
    L(d, [(32, 50), (68, 50)], GRIS, 2); d.pieslice([36, 64, 64, 90], 180, 360, fill=ARGENT, outline=NOIR); L(d, [(50, 62), (50, 70)], GRIS, 2)
@objet
def ruines(d, r):
    for x in (6, 30, 56, 78):
        h = r.randint(28, 62); P(d, [(x, 96), (x, h), (x + 6, h + 9), (x + 12, h - 4), (x + 18, h + 12), (x + 18, 96)], GRIS)
        for y in range(h + 18, 90, 14): R(d, x + 5, y, x + 12, y + 7, NOIR)
    for _ in range(14): x = r.randint(2, 92); R(d, x, 90, x + r.randint(3, 8), 96, GRISF)
    L(d, [(48, 96), (48, 78)], VERT, 2); E(d, 40, 72, 48, 80, VERT); E(d, 48, 70, 56, 78, VERT)
@objet
def usine(d, r):
    R(d, 6, 56, 94, 96, GRIS)
    for x in (6, 28, 50): P(d, [(x, 56), (x + 22, 38), (x + 22, 56)], GRISF)
    for x in (76, 86): R(d, x, 20, x + 7, 56, BORDEAUX); E(d, x - 6, 6, x + 12, 18, ARGENT, ARGENT)
    for x in (14, 34, 54, 74): R(d, x, 66, x + 12, 78, JAUNE)
@objet
def ville(d, r):
    x = 2
    while x < 92:
        w, h = r.randint(12, 20), r.randint(22, 72); R(d, x, 96 - h, min(x + w, 99), 96, r.choice([GRISF, BLEUF, GRIS]))
        for y in range(100 - h, 90, 8):
            for i in range(x + 3, min(x + w - 3, 96), 6): d.rectangle([i, y, i + 2, y + 3], fill=r.choice([JAUNE, JAUNE, NOIR, CYAN]))
        x += w + 2
@objet
def camion(d, r):
    R(d, 4, 34, 62, 74, BLANC); P(d, [(62, 46), (82, 46), (94, 60), (94, 74), (62, 74)], r.choice([ROUGE, BLEU, VERT])); R(d, 66, 50, 80, 60, CYAN)
    for x in (20, 46, 80): E(d, x - 9, 66, x + 9, 84, NOIR); E(d, x - 3, 72, x + 3, 78, GRIS)
@objet
def velo(d, r):
    for x in (24, 76): d.ellipse([x - 20, 56, x + 20, 96], outline=NOIR, width=4)
    L(d, [(24, 76), (42, 54), (68, 54), (50, 76), (24, 76)], ROUGE, 4); L(d, [(68, 50), (76, 76)], ROUGE, 4); L(d, [(42, 54), (50, 76)], ROUGE, 4)
    E(d, 46, 8, 62, 24, PEAU); L(d, [(52, 24), (42, 52)], BLEU, 7); L(d, [(50, 32), (68, 50)], BLEU, 4); L(d, [(42, 52), (58, 62), (52, 76)], NOIR, 4)
@objet
def afrique(d, r):
    P(d, [(26, 10), (46, 6), (62, 12), (70, 12), (74, 28), (90, 38), (78, 46), (74, 60), (62, 82), (52, 94), (44, 80), (44, 62), (36, 52), (20, 50), (10, 36), (14, 22)], OR)
    P(d, [(84, 66), (90, 62), (88, 82), (82, 86)], OR)
    pts = [(30, 14), (64, 18), (42, 46), (74, 40), (54, 52), (54, 84), (24, 40), (36, 10)]
    for k, (x, y) in enumerate(pts): E(d, x - 3, y - 3, x + 3, y + 3, ROUGE if k == r.randrange(len(pts)) else BRUN)
@objet
def panneaux(d, r):
    E(d, 66, 4, 92, 30, JAUNE)
    for x, y in [(4, 50), (34, 56), (62, 48)]:
        P(d, [(x + 8, y - 12), (x + 34, y - 12), (x + 26, y + 16), (x, y + 16)], BLEUF); L(d, [(x + 21, y - 12), (x + 13, y + 16)], CYAN, 1); L(d, [(x + 4, y + 2), (x + 30, y + 2)], CYAN, 1); L(d, [(x + 15, y + 16), (x + 15, 96)], GRIS, 3)
@objet
def cristaux(d, r):
    P(d, [(4, 96), (24, 72), (76, 70), (96, 96)], BRUN)
    for x, h, c in [(24, 34, CYAN), (46, 14, VIOLET), (66, 40, VERT)]: P(d, [(x, 78), (x, h + 14), (x + 8, h), (x + 18, h + 14), (x + 16, 78)], c); L(d, [(x + 6, h + 14), (x + 6, 74)], BLANC, 1)
# ---- espace
@objet
def planete(d, r):
    d.arc([2, 28, 98, 72], 180, 360, fill=OR, width=3); E(d, 20, 20, 80, 80, BLEU)
    for _ in range(5): x, y = r.randint(30, 60), r.randint(30, 62); E(d, x, y, x + r.randint(9, 18), y + r.randint(6, 11), VERT, VERT)
    E(d, 34, 26, 52, 33, BLANC, BLANC); d.arc([2, 28, 98, 72], 0, 180, fill=OR, width=3)
@objet
def antenne(d, r):
    d.pieslice([6, 2, 78, 74], 40, 220, fill=ARGENT, outline=NOIR); L(d, [(42, 38), (66, 16)], GRISF, 3); E(d, 62, 11, 72, 21, ROUGE)
    P(d, [(36, 62), (52, 62), (64, 96), (24, 96)], GRIS)
    for k in (1, 2, 3): d.arc([66 - k * 10, 16 - k * 10, 66 + k * 10, 16 + k * 10], 280, 10, fill=CYAN, width=2)
@objet
def telescope(d, r):
    P(d, [(14, 42), (74, 10), (86, 30), (26, 62)], BLANC); R(d, 8, 48, 20, 60, GRISF)
    for x in (24, 50, 74): L(d, [(48, 46), (x, 96)], BRUN, 4)
@objet
def fusee(d, r):
    P(d, [(50, 2), (66, 26), (66, 70), (34, 70), (34, 26)], BLANC); P(d, [(34, 50), (18, 78), (34, 70)], ROUGE); P(d, [(66, 50), (82, 78), (66, 70)], ROUGE)
    E(d, 41, 28, 59, 46, CYAN)
    for c, s in [(ROUGE, 14), (ORANGE, 9), (JAUNE, 4)]: P(d, [(50 - s, 71), (50 + s, 71), (50 + r.randint(-4, 4), 72 + s * 2)], c, c)
# ---- divers
@objet
def porte_sortie(d, r):
    R(d, 22, 12, 78, 96, BRUN); R(d, 30, 20, 70, 96, JAUNE); P(d, [(30, 20), (48, 28), (48, 90), (30, 96)], BRONZE); R(d, 32, 1, 68, 11, VERT); L(d, [(40, 6), (60, 6)], BLANC, 2)
@objet
def badge(d, r):
    L(d, [(36, 2), (50, 24), (64, 2)], ROUGE, 3); R(d, 22, 24, 78, 92, BLANC); R(d, 22, 24, 78, 40, BLEUF)
    E(d, 40, 46, 60, 66, PEAU); L(d, [(32, 74), (68, 74)], GRIS, 3); L(d, [(38, 82), (62, 82)], GRIS, 3)
@objet
def carnet(d, r):
    P(d, [(4, 34), (48, 42), (48, 92), (4, 84)], BLANC); P(d, [(96, 34), (52, 42), (52, 92), (96, 84)], BLANC); R(d, 47, 41, 53, 93, BRUN)
    for k in range(5): L(d, [(10, 46 + k * 8), (42, 51 + k * 8)], GRIS, 1); L(d, [(58, 51 + k * 8), (90, 46 + k * 8)], GRIS, 1)

# ---------------- association phrase -> objets
MOTS = [
 (r"jalap|piment|capsa", "piment"), (r"sandwich", "sandwich"), (r"c(?:œ|oe)urs?\b|battement", "coeur"), (r"utérus|\bnaissance|bébé|grossesse|maternité", "berceau"),
 (r"bracelet", "bracelet"), (r"nanorobot|dispositifs bien plus petits|transporteurs", "nanobots"), (r"cellule|tumeur|cancer", "cellules"), (r"cerveau|pensée|penser|\bimplants?\b", "cerveau"),
 (r"virus|pandémie|coronavirus", "virus"), (r"vaccin|dose|arn", "seringue"), (r"hôpital|hôpitaux|santé", "hopital"), (r"soignant|médecin|chirurg|secouriste", "soignant"),
 (r"adn|génétique|gène|chromosome|télomère|clon", "adn"), (r"ciseaux|crispr|couper|découpe", "ciseaux"), (r"laboratoire|chercheu|molécule|essais|biologie", "fiole"),
 (r"téléphone|iphone|smartphone|écran tactile|sms", "telephone"), (r"mot-dièse|symbole #", "hashtag"), (r"message|publie|140 caractères|rumeur|conversation", "message"),
 (r"étudiant|équipe se|participants|nuit réunit", "etudiants"), (r"café", "cafe"), (r"code|application|ordinateur|développeur|programme|coder", "ordinateur"),
 (r"question|que feriez", "question"), (r"machine|robot|automatisation", "robot"), (r"texte|répond|langage|assistant", "ecran_chat"),
 (r"données|internet|réseau|numérique|centres de données|calcul", "serveurs"), (r"effondre|panne|paralys|cyberattaque|coupé|isoler", "reseau_coupe"), (r"anonyme|anonymous|faction|ghost|white|red//", "capuche"),
 (r"puce|semi-conducteur|processeur", "puce"), (r"rtx|carte |joueurs", "carte_graphique"), (r"usine|industri|filière", "usine"),
 (r"bronze", "medaille_bronze"), (r"médaille|titre|couronne|champion|\bor\b", "medaille_or"), (r"judo|tatami|combat|finale|kimono|adversaire", "judo"),
 (r"jeux olympiques|jeux de|stade|maracan|los angeles", "stade"), (r"public|foule|salle retient|salle gronde", "foule"), (r"drapeau", "drapeau"),
 (r"vasque|flamme", "vasque"), (r"paris|seine", "tour_eiffel"), (r"salue|podium|palmarès|retraite", "podium"),
 (r"tsunami|vague|\beau\b|\bmer\b", "vague"), (r"nucléaire|réacteur|centrale", "centrale"), (r"volcan|fuji|cendre", "volcan"), (r"\btrains?\b(?! de )", "train"),
 (r"habitant|maison|quartier|immeuble|voisin|famille", "maisons"), (r"évacu|réfugi|quittent leur|déplacés", "valises"),
 (r"particule|boson|masse", "atome"), (r"lhc|collision|cern|anneau souterrain", "collisionneur"),
 (r"climat|réchauffement|degré|canicule", "thermometre"), (r"planète habitable|autre terre|planète", "planete"), (r"pays|monde|continent|délégation", "globe"),
 (r"récolte|céréale|\bblé\b|soja|engrais|\bchamps\b|agricol", "ble"), (r"semence|replant|\bplants?\b", "pousse"), (r"potager|toits", "tomates"), (r"repas|aliment|cuisin|famine|nourriture|faim", "repas"),
 (r"robots agricoles|désherb", "tracteur"), (r"électricité|énergie|mégawatt|puissance", "ampoule"), (r"fusion|plasma|aimant|iter", "tokamak"), (r"soleil", "soleil"),
 (r"élection|élisent|voix|candidat|parrainage|vote", "urne"), (r"parlement|knesset|gouvernement|ministère", "parlement"), (r"députés|sièges|coalition|majorité|bloc", "assemblee"),
 (r"campagne|annonce|débat", "orateur"), (r"négocia|délégations se|discussion|diplomate|\btable\b|sommet", "table_nego"), (r"accord|traité|armistice|signé|calendrier|texte", "traite"),
 (r"paix", "colombe"), (r"\bmort[es]*\b|deuil|endeuill|victime", "bougie"), (r"entraide|solidar|accueil|partage|coopér|ensemble", "mains"), (r"couvertures|aide|convois|association", "colis"),
 (r"responsab|juriste|droit|éthique", "balance"), (r"interdi", "interdit"), (r"arrêtés par|arrêter par|arrêtée|bouton", "bouton_stop"), (r"\blivres?\b|archive", "livres"), (r"école|écolier|enseignant|former", "ecole"),
 (r"élysée|présidentielle|française|la france", "palais"),
 (r"guerre|coalition militaire|conflit|pacte|alliance", "carte_monde"), (r"ormuz|détroit", "detroit"), (r"navire|\bports?\b|blocus|cargo", "bateau"), (r"pétrole|fossile|carburant", "baril"),
 (r"drone|autonome", "drone"), (r"protéger|sûreté|sécurité", "bouclier"), (r"satellite", "satellite"), (r"ruine|reconstruction|dégâts", "ruines"),
 (r"ville|tokyo|région", "ville"), (r"transport|camion|distribu", "camion"), (r"vélo", "velo"),
 (r"afrique|nigeria|éthiopie|congo|kenya|maroc|égypte|algérie", "afrique"), (r"solaire|potentiel énergétique", "panneaux"), (r"minerai", "cristaux"),
 (r"scanner|gravit", "antenne"), (r"astronom|observer", "telescope"), (r"vaisseau|moteur|quitte l.orbite|voyage|équipage|spatial", "fusee"),
 (r"vieill|temps|années|siècle|heure", "horloge"), (r"sans fin|amortal|immortel|éternel", "infini"), (r"prométhée|le feu", "torche"), (r"âge", "hourglass"),
 (r"cahier|carnet|\bnotes\b", "carnet"), (r"badge", "badge"), (r"à l.entrée|vers la sortie", "porte_sortie"),
]

# (motifs de l'événement, ambiance) dans l'ordre des articles
EV = [
 ("message telephone hashtag ordinateur foule", "musee"), ("telephone ordinateur ecran_chat serveurs puce", "salon"), ("etudiants ordinateur cafe horloge badge", "nuit"),
 ("judo medaille_bronze stade torche drapeau", "arene"), ("vague centrale maisons soignant colis", "mer"), ("collisionneur atome telescope fiole livres", "labo"),
 ("judo medaille_or torche foule podium", "arene"), ("adn ciseaux fiole cellules balance", "labo"), ("globe traite thermometre tour_eiffel arbre", "jour"),
 ("judo stade drapeau medaille_or torche", "arene"), ("virus hopital seringue soignant maisons", "salon"), ("judo mains medaille_or medaille_bronze torche", "arene"),
 ("bougie valises train mains colis", "gris"), ("ecran_chat robot serveurs question livres", "salon"), ("tour_eiffel vasque judo torche medaille_or", "soir"),
 ("detroit carte_monde baril bateau colombe", "gris"), ("parlement urne assemblee table_nego horloge", "jour"), ("urne orateur judo palais question", "jour"),
 ("table_nego colombe traite mains bougie", "soir"), ("palais robot serveurs balance ecole", "jour"), ("judo stade medaille_or foule podium", "arene"),
 ("volcan train maisons valises mains", "gris"), ("puce carte_monde usine maisons ruines", "ruine"), ("puce usine mains ordinateur robot", "jour"),
 ("drone capuche satellite bouclier balance", "ruine"), ("ble repas tomates bateau mains", "champ"), ("reseau_coupe capuche traite colombe ampoule", "soir"),
 ("pousse ble tracteur centrale carnet", "ruine"), ("tokamak soleil ampoule globe mains", "labo"), ("reseau_coupe robot usine velo serveurs", "nuit"),
 ("table_nego robot bouton_stop mains globe", "salon"), ("carnet colombe table_nego traite mains", "soir"), ("berceau hopital bracelet soignant balance", "labo"),
 ("nanobots cellules piment puce globe", "labo"), ("carte_graphique puce usine serveurs ampoule", "nuit"), ("cerveau question ecran_chat balance cadenas", "nuit"),
 ("coeur adn fiole soignant hopital", "labo"), ("interdit cerveau traite balance bouton_stop", "salon"), ("afrique usine panneaux cristaux ville", "champ"),
 ("antenne planete telescope satellite puce", "espace"), ("fusee planete tokamak badge foule", "espace"), ("adn hourglass infini torche question", "nuit"),
 ("piment sandwich fiole cellules mains", "musee"), ("porte_sortie badge etudiants ordinateur piment", "musee"),
]

CIELS = {"musee": ((70, 24, 34), (130, 50, 48)), "salon": ((40, 48, 78), (92, 104, 138)), "nuit": ((12, 12, 38), (52, 40, 90)),
         "arene": ((30, 30, 60), (110, 60, 90)), "mer": ((70, 104, 136), (160, 186, 190)), "labo": ((24, 60, 74), (80, 140, 140)),
         "jour": ((72, 140, 208), (184, 220, 232)), "soir": ((60, 36, 92), (232, 132, 92)), "gris": ((52, 56, 70), (132, 130, 134)),
         "ruine": ((60, 44, 44), (150, 104, 80)), "champ": ((100, 160, 208), (246, 220, 156)), "espace": ((4, 4, 18), (30, 20, 62))}

def decor(amb, r, k):
    haut, bas = CIELS[amb]
    dec = ((k % 5) - 2) * 7
    haut = tuple(max(0, min(255, c + dec)) for c in haut)
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im)
    for y in range(H):
        t = int(y / H * 14) / 14
        d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(haut, bas)))
    sol = 140
    if amb in ("musee", "salon", "labo", "arene"):
        for j in range(0, sol, 14):
            for i in range(-(j // 14 % 2) * 14 - k * 5 % 28, W, 28): d.rectangle([i, j, i + 28, j + 14], outline=tuple(max(0, c - 16) for c in haut))
        sc = {"musee": (60, 30, 34), "salon": (88, 66, 52), "labo": (60, 74, 82), "arene": (112, 90, 52)}[amb]
        d.rectangle([0, sol, W, H], fill=sc)
        for i in range(-200, 520, 34): d.line([(160 + (i - 160) * .55, sol), (i, H)], fill=tuple(c - 20 for c in sc))
        if amb == "musee":
            P(d, [(142, sol), (178, sol), (232, H), (88, H)], BORDEAUX, OR)
        if amb == "arene":
            for _ in range(240): x, y = r.randrange(W), r.randrange(8, 62); d.rectangle([x, y, x + 2, y + 3], fill=r.choice([GRIS, BLEUF, BORDEAUX, BRONZE]))
        lx = (60 + k * 47) % 280
        for x in (lx, (lx + 160) % 300): d.rectangle([x, 0, x + 18, 4], fill=JAUNE); d.line([(x, 4), (x - 26, sol)], fill=(255, 240, 180, 255)) if amb == "arene" else None
    else:
        if amb in ("nuit", "espace"):
            for _ in range(110 if amb == "espace" else 50): x, y = r.randrange(W), r.randrange(130); d.point((x, y), fill=r.choice([BLANC, CYAN, JAUNE]))
        if amb in ("nuit", "soir"): E(d, 250 - k * 9 % 200, 16, 272 - k * 9 % 200, 38, JAUNE if amb == "soir" else ARGENT, None)
        if amb in ("jour", "champ", "mer"):
            for _ in range(4): x, y = r.randrange(W), r.randrange(8, 60); d.ellipse([x, y, x + 34, y + 10], fill=BLANC); d.ellipse([x + 8, y - 5, x + 26, y + 9], fill=BLANC)
        if amb != "espace":
            col = {"champ": VERT, "jour": VERTF, "soir": (70, 38, 66), "gris": (70, 72, 82), "ruine": (84, 62, 52), "nuit": (24, 24, 52), "mer": (46, 92, 124)}[amb]
            pts = [(0, H)] + [(x, 128 + int(10 * math.sin(x / 40 + k)) + r.randint(-3, 3)) for x in range(0, W + 20, 20)] + [(W, H)]
            d.polygon(pts, fill=col)
            d.rectangle([0, 150, W, H], fill=tuple(max(0, c - 18) for c in col))
        else:
            d.ellipse([-120 + k * 3, 142, 440 + k * 3, 420], fill=(34, 66, 120), outline=CYAN)
    return im

def sprite(nom, r, echelle):
    s = Image.new("RGBA", (100, 100)); d = ImageDraw.Draw(s); d._image = s
    OBJ[nom](d, r)
    n = int(100 * echelle)
    return s.resize((n, n), Image.NEAREST)

def poser(im, nom, r, cx, base, echelle):
    s = sprite(nom, r, echelle)
    ombre = Image.new("RGBA", im.size)
    ImageDraw.Draw(ombre).ellipse([cx - s.width * .42, base - 5, cx + s.width * .42, base + 5], fill=(0, 0, 0, 90))
    im.alpha_composite(ombre)
    couche = Image.new("RGBA", im.size); couche.paste(s, (int(cx - s.width / 2), int(base - s.height * .97)), s)
    im.alpha_composite(couche)

def composer(amb, objets, graine, k, annee, fiction):
    r = random.Random(graine)
    im = decor(amb, r, k)
    a, b, c = objets
    plan = k % 4
    if plan == 0:
        poser(im, b, r, 52, 150, .62); poser(im, c, r, 270, 150, .62); poser(im, a, r, 161, 166, 1.35)
    elif plan == 1:
        poser(im, b, r, 238, 152, .9); poser(im, a, r, 104, 168, 1.5)
    elif plan == 2:
        poser(im, b, r, 78, 152, .9); poser(im, a, r, 214, 168, 1.5)
    else:
        poser(im, a, r, 160, 176, 1.72)
    d = ImageDraw.Draw(im)
    teinte = r.choice([JAUNE, BLANC, CYAN, ROSE])
    for _ in range(26): x, y = r.randrange(W), r.randrange(H - 20); d.point((x, y), fill=teinte)
    f = ImageFont.load_default(size=11)
    d.rectangle([6, 6, 40, 21], fill=NOIR, outline=OR); d.text((11, 7), str(annee), font=f, fill=BLANC)
    if fiction:
        f2 = ImageFont.load_default(size=9)
        d.rectangle([228, 164, 314, 175], fill=NOIR, outline=VIOLET); d.text((233, 164), "ANTICIPATION", font=f2, fill=BLANC)
    d.rectangle([0, 0, W - 1, H - 1], outline=NOIR)
    return im.convert("RGB").quantize(96, dither=Image.Dither.NONE).resize((W * 4, H * 4), Image.NEAREST)

def slug(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:34].strip("-")

def lire(texte):
    morceaux = re.split(r"(?m)^=== (.+)$", texte)
    for i in range(1, len(morceaux), 2):
        tete, corps = morceaux[i].strip(), morceaux[i + 1]
        if tete.startswith("POUR"):
            continue
        m = re.search(r"(\d{4}) \[([^\]]+)\] (.+)", tete)
        if m:
            annee, genre, titre = int(m[1]), m[2], m[3]
        else:
            annee, genre, titre = 2046, "F", tete.split(":", 1)[1].strip()
        porte = re.search(r"(?m)^Porte : (.+)$", corps)
        corps = re.sub(r"(?m)^Porte :.*$", "", corps).strip()
        phrases = [x.strip() for p in corps.split("\n\n") for x in re.split(r"(?<=[.!?…»])\s+(?=[A-ZÀÉÈÊÎÔÇ«0-9])", " ".join(p.split())) if x.strip()]
        yield dict(annee=annee, reel=genre.startswith("R"), titre=titre, porte=porte[1].strip() if porte else None,
                   secret=tete.startswith("SALLE SECRÈTE"), sortie=tete.startswith("SORTIE"), phrases=phrases)

SPORT = {"judo", "medaille_or", "medaille_bronze", "podium", "stade"}

def main():
    evs = list(lire(SRC.read_text(encoding="utf-8")))
    assert len(evs) == len(EV), (len(evs), len(EV))
    manifeste, vues = [], set()
    for n, (e, (motifs, amb)) in enumerate(zip(evs, EV), 1):
        motifs = motifs.split()
        ident = f"{n:02d}-{e['annee']}-{slug(e['titre'])}"
        dossier = OUT / "images" / ident; dossier.mkdir(parents=True, exist_ok=True)
        liste, usage, prec = [], {}, None
        for k, phrase in enumerate(e["phrases"]):
            bas = phrase.lower()
            trouves = []
            for motif, nom in MOTS:
                m = re.search(motif, bas)
                if m and (nom not in SPORT or "judo" in motifs): trouves.append((m.start(), nom))
            trouves = [nom for _, nom in sorted(trouves)]
            tour = motifs[k % len(motifs):] + motifs[:k % len(motifs)]
            candidats = list(dict.fromkeys(trouves + tour))
            pref = [c for c in candidats if c != prec] or candidats
            # parmi les objets cités, le moins déjà montré en grand dans cet événement
            cites = [c for c in pref if c in trouves]
            a = min(cites, key=lambda c: usage.get(c, 0)) if cites and min(usage.get(c, 0) for c in cites) < 2 else min(tour, key=lambda c: (usage.get(c, 0), c == prec))
            usage[a] = usage.get(a, 0) + 1; prec = a
            reste = [c for c in candidats if c != a]
            graine = int(hashlib.md5(f"{ident}/{k}".encode()).hexdigest()[:8], 16)
            img = composer(amb, (a, reste[0], reste[1]), graine, k, e["annee"], not e["reel"])
            chemin = f"images/{ident}/{k + 1:02d}.png"
            img.save(OUT / chemin, optimize=True)
            vues.add(hashlib.md5(img.convert("RGB").tobytes()).hexdigest())
            liste.append(dict(n=k + 1, texte=phrase, image=chemin, origine="pixel-art", sujet=a))
        manifeste.append(dict(id=ident, annee=e["annee"], type="reel" if e["reel"] else "anticipation", titre=e["titre"], porte=e["porte"],
                              salle_secrete=e["secret"], sortie=e["sortie"], phrases=liste))
    (OUT / "manifest.json").write_text(json.dumps(dict(version=1, evenements=manifeste), ensure_ascii=False, indent=1), encoding="utf-8")
    total = sum(len(e["phrases"]) for e in manifeste)
    print("evenements", len(manifeste), "images", total, "distinctes", len(vues))

main()
