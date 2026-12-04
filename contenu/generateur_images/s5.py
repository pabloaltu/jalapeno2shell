from lib import *
from s2 import sucre
from s3 import soignant, drone
from s4 import chine

def verre(c, x0, y0, x1, y1):
    c.d.rectangle([x0, y0, x1, y1], outline=CYAN, width=2)
    c.line([(x0 + 8, y0 + 30), (x0 + 28, y0 + 8)], BLANC); c.line([(x0 + 10, y0 + 44), (x0 + 40, y0 + 10)], BLANC)

def lit(c, x, y, w=120):
    c.rect(x, y + 14, x + w, y + 30, BLANC); c.rect(x - 6, y - 12, x + 2, y + 42, ARGENT); c.rect(x + w - 2, y + 4, x + w + 6, y + 42, ARGENT)
    c.ell(x + 6, y + 4, x + 30, y + 18, ARGENT)

def bebe(c, x, y):
    c.ell(x - 7, y - 9, x + 7, y + 5, PEAUX[1]); c.poly([(x - 8, y + 1), (x + 8, y + 1), (x + 6, y + 20), (x, y + 24), (x - 6, y + 20)], CYAN)
    c.rect(x - 4, y - 4, x - 3, y - 3, NOIR, None); c.rect(x + 3, y - 4, x + 4, y - 3, NOIR, None)

def interdit(c, x, y, r):
    c.d.ellipse([x - r, y - r, x + r, y + r], outline=ROUGE, width=6); k = r * .7; c.line([(x - k, y - k), (x + k, y + k)], ROUGE, 6)

def chromo(c, x, y, k=1.0, col=VIOLET):
    c.line([(x - 12 * k, y - 22 * k), (x + 12 * k, y + 22 * k)], col, int(9 * k)); c.line([(x + 12 * k, y - 22 * k), (x - 12 * k, y + 22 * k)], col, int(9 * k))
    for sx, sy in [(-1, -1), (1, -1), (-1, 1), (1, 1)]: c.ell(x + sx * 12 * k - 5 * k, y + sy * 22 * k - 5 * k, x + sx * 12 * k + 5 * k, y + sy * 22 * k + 5 * k, JAUNE)

def nano(c, x, y, col=CYAN):
    c.rect(x - 5, y - 4, x + 5, y + 4, col)
    for dx in (-9, 9): c.line([(x, y), (x + dx, y - 7)], ARGENT); c.line([(x, y), (x + dx, y + 7)], ARGENT)
    c.rect(x - 1, y - 1, x + 1, y + 1, ROUGE, None)

def tete(c, x, y, r=42, peau=1):
    c.ell(x - r, y - r, x + r * .8, y + r * .9, PEAUX[peau]); c.poly([(x + r * .7, y - r * .2), (x + r * 1.05, y + r * .22), (x + r * .7, y + r * .3)], PEAUX[peau], None)
    c.rect(x - r * .45, y + r * .6, x + r * .3, y + r * 1.35, PEAUX[peau], None); c.ell(x + r * .35, y - r * .25, x + r * .5, y - r * .1, NOIR, None)
    c.d.pieslice([x - r - 2, y - r - 4, x + r * .82, y + r * .7], 140, 320, fill=(46, 30, 24)); c.ell(x - r * .55, y - r * .55, x + r * .5, y + r * .5, PEAUX[peau], None)
    c.line([(x + r * .45, y + r * .52), (x + r * .72, y + r * .5)], BORDEAUX)

def puce(c, x, y, t=11):
    c.rect(x - t, y - t, x + t, y + t, (30, 100, 70), OR)
    for k in range(-t + 3, t, 6):
        c.line([(x + k, y - t - 4), (x + k, y - t)], OR); c.line([(x + k, y + t), (x + k, y + t + 4)], OR)
    c.rect(x - 4, y - 4, x + 4, y + 4, CYAN)

# ===== 33 Naissance 2039
@S('33.1', 'clair', '1', '2039 · UNE NAISSANCE')
def _(c):
    lit(c, 74, 90, 150)
    c.perso(124, 114, 58, ROSE, 'assis', long=True); c.rect(104, 104, 222, 118, CYAN); bebe(c, 144, 84)
    soignant(c, 262, 140, 66); c.coeur(150, 40, 16)
    c.ecran(20, 26, 70, 62, (14, 30, 24)); c.line([(26, 44), (36, 44), (40, 34), (46, 54), (50, 44), (64, 44)], VERT, 2)

@S('33.2', 'labo', '2-3', 'GREFFE TEMPORAIRE · ÉTAPE PAR ÉTAPE')
def _(c):
    for x, col in [(32, CYAN), (68, BLANC), (104, CYAN)]: soignant(c, x, 104, 56, col)
    c.t('ÉQUIPE MÉDICALE', 68, 36, 8, NOIR, BLANC)
    c.rect(180, 74, 306, 94, BRUN)
    for x in (200, 240, 282): c.perso(x, 82, 42, [GRISF, BORDEAUX, VERTF][x % 3], 'debout')
    c.rect(180, 80, 306, 100, BRUN); c.t('COMITÉ D\'ÉTHIQUE', 243, 30, 8, NOIR, BLANC)
    c.line([(22, 128), (298, 128)], OR, 3)
    for i, t in enumerate(['ÉTUDE', 'AVIS', 'GREFFE', 'SUIVI', 'RETRAIT']):
        x = 30 + i * 65; c.ell(x - 8, 120, x + 8, 136, VERT if i < 4 else ARGENT); c.t(t, x, 112, 8, NOIR, BLANC); c.t(str(i + 1), x, 128, 8, NOIR)

@S('33.3', 'salle', '4', 'VIE PRIVÉE')
def _(c):
    for i, x in enumerate(range(150, 320, 11)): c.rect(x, 12, x + 11, 124, (70, 130, 150) if i % 2 else (88, 150, 170), None)
    c.line([(146, 12), (320, 12)], ARGENT, 3)
    lit(c, 214, 96, 52); bebe(c, 238, 88)
    c.t('VIE PRIVÉE', 240, 46, 11, NOIR, JAUNE)
    for x, col, p in [(30, BLEU, 'leve'), (72, ORANGE, 'tend'), (116, VIOLET, 'montre')]: c.perso(x, 138, 54, col, p)
    c.bulle('Pour !', 34, 40, 9); c.bulle('Prudence', 100, 56, 9)

@S('33.4', 'musee', '5', '2039')
def _(c):
    c.rect(106, 98, 214, 118, BRUN); c.rect(118, 118, 202, 144, (96, 62, 40))
    c.d.ellipse([128, 70, 192, 98], outline=BLANC, width=7); c.rect(146, 90, 176, 99, BLANC); c.line([(151, 94), (171, 94)], GRIS)
    verre(c, 106, 40, 214, 98); c.t('2039', 160, 130, 12, NOIR, OR)
    c.perso(52, 142, 58, VERT, 'debout'); c.perso(268, 142, 56, VIOLET, 'montre', long=True)

# ===== 34 Nanorobots 2040
@S('34.1', 'sombre', '1', '2040 · NANOROBOTS')
def _(c):
    c.rect(0, 0, 320, 148, (84, 24, 38), None)
    for x, y in [(30, 40), (66, 112), (262, 40), (292, 106), (112, 28), (222, 122)]: c.ell(x - 22, y - 14, x + 22, y + 14, (200, 56, 60)); c.ell(x - 9, y - 6, x + 9, y + 6, (160, 40, 46))
    for k in range(14): a = k / 14 * 6.283; c.line([(160, 74), (160 + 44 * math.cos(a), 74 + 38 * math.sin(a))], VERTF, 4)
    c.ell(126, 44, 194, 104, VERT); c.ell(146, 60, 174, 86, VIOLET); c.t('CELLULE MALADE', 160, 134, 8, BLANC, NOIR)
    for x, y in [(104, 54), (212, 62), (118, 108), (204, 104), (164, 26), (88, 82), (238, 84)]: nano(c, x, y); c.line([(x + (160 - x) * .2, y + (74 - y) * .2), (x + (160 - x) * .4, y + (74 - y) * .4)], JAUNE)

@S('34.2', 'labo', '2', 'JALAPÉINE → NANOROBOTS · PHOENIX')
def _(c):
    c.s('piment', 42, 116, .72)
    c.fleche(76, 80, 96, 80)
    pts = [(116, 66), (136, 54), (156, 66), (156, 90), (136, 102), (116, 90)]
    c.line(pts + [pts[0]], BLANC, 3); c.line([(156, 66), (172, 56)], BLANC, 3)
    for x, y in pts + [(172, 56)]: c.ell(x - 6, y - 6, x + 6, y + 6, ROUGE)
    c.fleche(180, 80, 200, 80)
    nano(c, 226, 80); c.d.ellipse([208, 62, 244, 98], outline=JAUNE, width=2)
    puce(c, 280, 80, 17)
    for x, t in [(42, 'JALAPEÑO'), (140, 'JALAPÉINE'), (226, 'TRANSPORTEUR'), (284, 'PHOENIX')]: c.t(t, x, 134, 7, NOIR, BLANC)

@S('34.3', 'clair', '3', 'SOUS SURVEILLANCE')
def _(c):
    lit(c, 40, 86, 130); c.perso(86, 108, 54, GRIS, 'assis'); c.rect(68, 100, 168, 114, CYAN)
    c.ecran(196, 22, 300, 76, (14, 30, 24)); c.line([(204, 50), (224, 50), (230, 34), (238, 66), (244, 50), (292, 50)], VERT, 2)
    soignant(c, 214, 142, 62)
    for i, (x, y) in enumerate([(112, 74), (132, 60), (152, 46), (168, 30)]): nano(c, x, y)
    c.fleche(106, 66, 150, 32, VERT, 2); c.t('SORTIE ✓', 110, 24, 9, BLANC, VERTF)

@S('34.4', 'jour', '4-5', 'UN TRAITEMENT POUR TOUS · FICTION')
def _(c):
    c.rect(4, 6 + 12, 158, 142, (40, 92, 140), BLANC); c.afrique(14, 26, .98, VERT)
    for x, y in [(50, 52), (100, 70), (78, 108)]: c.maison(x, y + 12, 22, 14, True, BLANC); c.rect(x - 2, y - 2, x + 2, y + 8, VERT, None); c.rect(x - 5, y + 1, x + 5, y + 5, VERT, None)
    c.t('ATELIERS', 82, 134, 8, NOIR, BLANC)
    for x, col, p in [(190, BLEUF, 'tend'), (234, VERT, 'leve'), (290, BORDEAUX, 'tendg')]: c.perso(x, 136, 52, col, p)
    c.table(172, 310, 112, 146); c.nom('NÉGOCIATIONS', 240, 52)
    for x in (210, 262): c.rect(x, 100, x + 7, 112, CYAN); c.rect(x + 1, 96, x + 6, 100, ARGENT)

# ===== 35 RTX 16090
@S('35.1', 'sombre', '1', 'NVIDIA RTX 16090 QUANTUM · RAPIDUS · 2040')
def _(c):
    c.rect(20, 42, 278, 114, GRISF, ARGENT); c.rect(20, 114, 230, 124, OR); c.rect(278, 36, 290, 128, ARGENT)
    for i in range(26, 228, 10): c.line([(i, 114), (i, 124)], NOIR)
    for x, t, col in [(30, 'PUCE', VERTF), (112, 'LUMIÈRE', BLEUF), (194, 'QUANTIQUE', VIOLET)]:
        c.rect(x, 50, x + 76, 106, col, ARGENT); c.t(t, x + 38, 99, 8, BLANC)
    puce(c, 68, 72, 13)
    for k in (-14, -5, 4, 13): c.line([(126, 72 + k), (140, 72 + k // 3), (172, 72 + k)], JAUNE, 2)
    c.ell(142, 64, 158, 80, BLANC)
    c.poly([(232, 58), (250, 67), (232, 76), (214, 67)], ROSE); c.poly([(214, 67), (232, 76), (232, 92), (214, 83)], VIOLET); c.poly([(250, 67), (232, 76), (232, 92), (250, 83)], (110, 60, 140))
    c.t('NVIDIA RTX 16090 QUANTUM', 150, 28, 11, NOIR, VERT); c.drapeau('japon', 22, 126, 30, 0)

@S('35.2', 'bureau', '2', '×10 000 (PARFOIS)')
def _(c):
    c.t('× 10 000', 84, 40, 22, NOIR, JAUNE); c.t('(PARFOIS)', 84, 64, 9, NOIR, BLANC)
    pts = [(24, 100), (40, 86), (56, 100), (56, 118), (40, 130), (24, 118)]
    c.line(pts + [pts[0]], BLANC, 2)
    for x, y in pts: c.ell(x - 5, y - 5, x + 5, y + 5, CYAN)
    for x in (92, 132):
        c.line([(x - 10, 134), (x, 84), (x + 10, 134)], ARGENT, 2); c.line([(x - 14, 94), (x + 14, 94)], ARGENT, 2); c.line([(x - 6, 114), (x + 6, 114)], ARGENT)
    c.line([(92, 94), (112, 106), (132, 94)], JAUNE)
    c.ecran(184, 36, 306, 108, BLANC); c.rect(188, 40, 302, 50, ARGENT); c.t('PAGE WEB', 245, 66, 10, NOIR)
    for j in range(3): c.line([(196, 78 + j * 8), (290 - j * 16, 78 + j * 8)], GRIS, 2)
    c.t('VITESSE NORMALE', 246, 132, 9, NOIR, BLANC)

@S('35.3', 'soir', '3', 'STOCK : HÔPITAUX D\'ABORD')
def _(c):
    c.rect(226, 46, 316, 124, BLANC); c.rect(263, 54, 279, 80, VERT, None); c.rect(258, 60, 284, 74, VERT, None); c.rect(258, 98, 284, 124, BLEUF)
    c.t('PRIORITÉ', 270, 90, 8, BLANC, VERTF)
    for i, x in enumerate([28, 66, 104, 142]): c.perso(x, 140, 50, [VIOLET, BLEU, ORANGE, BLANC][i], 'montre' if i % 2 else 'debout')
    c.bulle('F5 F5 F5', 44, 52, 8); c.bulle('stock ??', 112, 40, 8); c.bulle(':\'(', 152, 66, 10)
    c.rect(182, 108, 216, 128, GRIS, ARGENT); c.t('RTX', 199, 118, 8, BLANC); c.fleche(182, 96, 224, 84, VERT, 3)

@S('35.4', 'nuit', '4-5', 'CALCUL INUTILE = IMPOLITESSE')
def _(c):
    c.s('hopital', 48, 118, .74); c.s('globe', 124, 114, .66)
    c.ell(172, 76, 232, 112, GRISF); c.rect(182, 90, 196, 96, BLANC, None); c.rect(186, 86, 192, 100, BLANC, None); c.ell(210, 84, 218, 92, ROUGE); c.ell(218, 96, 226, 104, VERT)
    c.rect(246, 42, 310, 106, ARGENT); c.d.arc([254, 54, 302, 102], 180, 360, fill=NOIR, width=3); c.line([(278, 78), (296, 64)], ROUGE, 3); c.t('COMPUTE', 278, 92, 8, NOIR)
    c.t('MERCI D\'ÉCONOMISER', 162, 34, 11, NOIR, JAUNE)
    for x, t in [(48, 'SOINS'), (124, 'PLANÈTE'), (202, 'JEU'), (278, 'COMPTEUR')]: c.t(t, x, 134, 8, NOIR, BLANC)

# ===== 36 Puce 2041
@S('36.1', 'sombre', '1', '2041 · LA PUCE')
def _(c):
    tete(c, 146, 68, 48)
    puce(c, 132, 52, 12)
    for k in (22, 32): c.d.arc([132 - k, 52 - k, 132 + k, 52 + k], 190, 280, fill=CYAN, width=2)
    c.drapeau('chine', 244, 28, 50); c.t('CHINE', 268, 70, 10, NOIR, BLANC)
    c.t('?', 52, 62, 30, NOIR, JAUNE)

@S('36.2', 'labo', '2', 'MARS 2026 : IMPLANT MÉDICAL')
def _(c):
    c.line([(14, 120), (136, 96)], PEAUX[1], 22)
    c.ell(122, 74, 164, 110, PEAUX[1])
    for x0, y0, x1, y1 in [(150, 80, 180, 54), (158, 86, 196, 70), (160, 94, 198, 88), (156, 102, 190, 104), (134, 80, 138, 52)]: c.line([(x0, y0), (x1, y1)], PEAUX[1], 9)
    for k in (0, 1, 2): c.d.arc([178 - k * 4, 34 - k * 10, 226 + k * 12, 118 + k * 6], 310, 30, fill=JAUNE, width=2)
    puce(c, 62, 110, 8); c.line([(62, 98), (62, 52)], CYAN, 2); c.t('IMPLANT', 62, 44, 9, NOIR, BLANC)
    c.drapeau('chine', 262, 22, 38); soignant(c, 280, 142, 62); c.t('ELLE BOUGE !', 146, 134, 10, NOIR, JAUNE)

@S('36.3', 'salle', '3', 'SAVOIR SANS APPRENDRE ?')
def _(c):
    c.rect(222, 26, 312, 118, BRUN); c.line([(267, 26), (267, 118)], NOIR, 2)
    for y in (50, 74, 98): c.line([(226, y), (264, y)], NOIR)
    for i in range(6): x = 229 + i * 6; c.rect(x, 54, x + 4, 73, [ROUGE, BLEU, VERT, OR, VIOLET, CYAN][i])
    c.rect(268, 26, 312, 118, (150, 104, 70)); c.ell(272, 68, 278, 76, OR); c.t('LIVRES', 268, 130, 8, NOIR, BLANC)
    c.perso(92, 134, 76, VERT, 'montre'); puce(c, 92, 52, 5)
    c.bulle('E = mc² !', 156, 34, 11); c.bulle('1789 !', 38, 46, 10); c.bulle('Hola !', 170, 76, 9)
    c.table(40, 144, 120, 146)

@S('36.4', 'nuit', '4-5', 'LIBERTÉ DE PENSER')
def _(c):
    tete(c, 62, 90, 36, 2)
    for x, y, r in [(104, 56, 5), (118, 44, 7)]: c.ell(x - r, y - r, x + r, y + r, BLANC)
    c.ell(128, 14, 262, 84, BLANC); c.rect(158, 32, 234, 66, JAUNE); c.t('PUB !', 196, 42, 12, ROUGE); c.t('-50 % SODA', 196, 57, 8, NOIR)
    c.d.arc([252, 76, 296, 122], 180, 360, fill=ARGENT, width=8); c.rect(244, 98, 304, 140, OR); c.ell(268, 108, 280, 120, NOIR, None); c.rect(272, 116, 276, 130, NOIR, None)
    c.t('MA TÊTE, MES RÈGLES', 152, 130, 10, NOIR, BLANC)

# ===== 37 Coeur cloné 2042
def coeur_org(c, x, y, k=1.0):
    c.line([(x - 6 * k, y - 20 * k), (x - 8 * k, y - 42 * k)], BLEU, int(9 * k)); c.line([(x + 4 * k, y - 18 * k), (x + 8 * k, y - 40 * k), (x + 24 * k, y - 36 * k)], ROUGE, int(10 * k))
    c.poly([(x - 28 * k, y - 8 * k), (x - 20 * k, y - 24 * k), (x - 4 * k, y - 20 * k), (x + 10 * k, y - 26 * k), (x + 28 * k, y - 12 * k), (x + 24 * k, y + 12 * k), (x + 4 * k, y + 36 * k), (x - 16 * k, y + 20 * k)], (196, 52, 70))
    c.line([(x - 4 * k, y - 18 * k), (x, y + 4 * k), (x - 8 * k, y + 18 * k)], BORDEAUX, 2); c.line([(x, y + 4 * k), (x + 16 * k, y + 14 * k)], BORDEAUX, 2)

@S('37.1', 'labo', '1', '2042 · CŒUR CLONÉ')
def _(c):
    c.rect(108, 126, 212, 142, GRIS); c.d.rounded_rectangle([114, 20, 206, 128], 26, fill=(150, 214, 224), outline=BLANC, width=2)
    coeur_org(c, 160, 80, 1.0)
    for x, y in [(130, 40), (190, 112), (128, 104), (192, 52)]: c.ell(x - 4, y - 4, x + 4, y + 4, ROSE)
    for x, y in [(52, 56), (66, 84), (40, 94), (262, 60), (282, 92), (250, 98)]: c.ell(x - 14, y - 12, x + 14, y + 12, (246, 214, 200)); c.ell(x - 5, y - 5, x + 5, y + 5, VIOLET)
    c.t('CELLULES DU PATIENT', 58, 126, 7, NOIR, BLANC)

@S('37.2', 'labo', '2', 'APPRENDRE À BATTRE')
def _(c):
    outline = [(28, 62), (46, 36), (62, 46), (78, 34), (100, 54), (94, 88), (68, 120), (40, 96), (28, 62)]
    c.line(outline, BLANC, 2)
    for x in range(34, 100, 10): c.line([(x, 52), (x, 100 - abs(x - 66) // 2)], ARGENT)
    for y in range(56, 100, 10): c.line([(34, y), (94, y)], ARGENT)
    c.t('TRAME', 64, 134, 9, NOIR, BLANC)
    c.fleche(106, 76, 126, 76)
    for x in (150, 176): c.d.pieslice([x - 13, 52, x + 13, 78], 0, 180, fill=ROSE, outline=NOIR); c.d.pieslice([x - 13, 78, x + 13, 104], 180, 360, fill=ROSE, outline=NOIR)
    c.line([(163, 116), (163, 96), (150, 86)], ROUGE, 4); c.line([(163, 96), (180, 84)], BLEU, 4)
    c.t('VALVES · VAISSEAUX', 163, 134, 8, NOIR, BLANC)
    c.fleche(198, 76, 218, 76)
    coeur_org(c, 264, 80, .85); c.line([(260, 108), (260, 120), (298, 120)], ARGENT, 4); c.rect(296, 100, 312, 128, GRIS, ARGENT); c.t('BOUM · BOUM', 264, 24, 10, NOIR, JAUNE)

@S('37.3', 'clair', '3-4', 'PREMIER BATTEMENT')
def _(c):
    c.ecran(108, 20, 252, 94, (10, 28, 22))
    c.line([(114, 62), (150, 62), (158, 54), (164, 70), (172, 30), (180, 82), (188, 62), (246, 62)], VERT, 2); c.t('♥ 1', 232, 34, 11, VERT)
    soignant(c, 66, 140, 78); c.rect(54, 62, 78, 69, CYAN)
    c.rect(150, 108, 244, 124, GRIS); coeur_org(c, 196, 104, .5)
    c.t('!', 90, 44, 20, NOIR, JAUNE); soignant(c, 286, 140, 56, BLANC)

@S('37.4', 'jour', '5-6', 'DOLLY 1996 → 2042')
def _(c):
    for x, y in [(52, 92), (68, 82), (88, 82), (104, 92), (92, 102), (66, 102), (78, 92)]: c.ell(x - 17, y - 13, x + 17, y + 13, BLANC, None)
    for x in (56, 72, 90, 104): c.rect(x, 108, x + 5, 130, NOIR, None)
    c.ell(106, 62, 134, 92, GRISF); c.ell(102, 66, 112, 76, GRISF); c.ell(122, 74, 126, 78, BLANC, None)
    c.t('DOLLY · 1996', 80, 142, 9, NOIR, BLANC)
    for y in range(16, 144, 16): c.rect(158, y, 163, y + 9, ROUGE, None)
    coeur_org(c, 244, 84, 1.0); c.t('UN ORGANE · 2042', 244, 142, 9, NOIR, BLANC); c.t('PAS UNE PERSONNE', 244, 24, 9, BLANC, ROUGE)

# ===== 38 Interdits 2043
@S('38.1', 'sombre', '1', '2043 · DEUX INTERDITS')
def _(c):
    for i, f in enumerate(['france', 'usa', 'chine', 'inde', 'bresil', 'nigeria', 'japon', 'ue']): c.drapeau(f, 8 + i * 39, 118, 28, 0)
    c.ell(46, 20, 134, 108, BLANC); tete(c, 86, 62, 22); puce(c, 80, 54, 8); interdit(c, 90, 64, 44)
    c.ell(186, 20, 274, 108, BLANC); c.perso(212, 94, 52, BLEU); c.perso(248, 94, 52, BLEU); interdit(c, 230, 64, 44)

@S('38.2', 'soir', '2', 'PERSONNE N\'EST UNE COPIE')
def _(c):
    tete(c, 70, 90, 38, 2)
    for x, y, t, col in [(30, 34, 'PUB !', JAUNE), (86, 24, 'ACHETEZ', ROSE), (126, 50, '-50 %', CYAN), (30, 70, '€€€', VERT), (122, 96, 'PROMO', ORANGE)]: c.t(t, x, y, 9, NOIR, col)
    c.rect(158, 8 + 12, 162, 144, NOIR, None)
    for x in (206, 274): c.perso(x, 132, 78, VERT, 'debout', PEAUX[1])
    c.t('=', 240, 90, 22, NOIR, BLANC); c.croix(240, 90, 36, ROUGE, 6)

@S('38.3', 'clair', '3', 'CE QUI SOIGNE RESTE')
def _(c):
    tete(c, 52, 76, 28, 1); puce(c, 44, 68, 6); c.bulle('Bonjour', 90, 34, 9); c.coche(24, 124); c.t('PAROLE', 58, 134, 9, NOIR, BLANC)
    c.d.rounded_rectangle([130, 40, 190, 112], 18, fill=(150, 214, 224), outline=NOIR); coeur_org(c, 160, 82, .55); c.coche(128, 124); c.t('ORGANE', 164, 134, 9, NOIR, BLANC)
    soignant(c, 238, 112, 62); c.perso(292, 112, 56, GRIS, 'assis'); c.line([(250, 70), (270, 60)], PEAUX[1], 4); puce(c, 272, 40, 7); c.fleche(284, 62, 282, 48, VERT, 2)
    c.coche(222, 124); c.t('RETRAIT', 268, 134, 9, NOIR, BLANC)

@S('38.4', 'salle', '4-6', 'SAVOIR DIRE NON')
def _(c):
    for i, f in enumerate(['france', 'chine', 'usa', 'maroc', 'japon']):
        x = 16 + i * 40; c.drapeau(f, x, 40, 28, 0); c.perso(x + 14, 142, 46, [BLEUF, BORDEAUX, GRISF, VERTF, VIOLET][i], 'leve'); c.line([(x + 14, 96), (x + 14, 86)], BRUN, 3); c.t('NON', x + 14, 78, 9, BLANC, ROUGE)
    c.t('LES PAYS VOTENT', 106, 24, 10, NOIR, BLANC)
    c.rect(228, 56, 314, 132, (26, 24, 34), GRIS); c.rect(240, 70, 262, 88, (90, 200, 120)); c.capuche(286, 130, 48, (70, 70, 84), VERT)
    c.t('LABO CACHÉ ?', 270, 44, 9, NOIR, JAUNE)

# ===== 39 Afrique 2044
@S('39.1', 'aube', '1', '2044 · AFRIQUE')
def _(c):
    c.s('soleil', 274, 70, .66)
    c.ell(92, 14, 228, 142, (52, 112, 184)); c.afrique(110, 27, .9, VERT)
    c.perso(34, 140, 54, ORANGE, 'leve', PEAUX[3]); c.perso(70, 140, 50, VIOLET, 'montre', PEAUX[2], long=True)
    c.s('cristaux', 262, 142, .5)

@S('39.2', 'sombre', '2', 'PUISSANCES RÉGIONALES')
def _(c):
    items = [('nigeria', 'NIGERIA'), ('ethiopie', 'ÉTHIOPIE'), ('afsud', 'AFRIQUE DU SUD'), ('rdc', 'RD CONGO'), ('kenya', 'KENYA'), ('maroc', 'MAROC'), ('egypte', 'ÉGYPTE'), ('algerie', 'ALGÉRIE')]
    for i, (f, n) in enumerate(items):
        x = 8 + (i % 4) * 78; y = 22 + (i // 4) * 64
        c.rect(x, y, x + 70, y + 58, (36, 40, 66), OR); c.drapeau(f, x + 17, y + 5, 36, 0); c.t(n, x + 35, y + 36, 7, BLANC)
        k = i % 3
        if k == 0:
            c.rect(x + 29, y + 44, x + 41, y + 54, CYAN)
        elif k == 1:
            c.poly([(x + 36, y + 42), (x + 28, y + 50), (x + 34, y + 50), (x + 32, y + 56), (x + 43, y + 47), (x + 37, y + 47)], JAUNE, None)
        else:
            c.ell(x + 29, y + 43, x + 42, y + 56, VERT); c.line([(x + 35, y + 43), (x + 35, y + 56)], VERTF)

@S('39.3', 'bureau', '3', 'TRANSFORMER SUR PLACE')
def _(c):
    c.rect(20, 102, 196, 114, GRIS)
    for x in range(28, 194, 20): c.ell(x, 112, x + 10, 122, GRISF)
    c.s('cristaux', 40, 102, .34); puce(c, 108, 90, 9); c.rect(150, 76, 174, 100, NOIR, ARGENT); c.rect(154, 80, 170, 96, CYAN)
    c.fleche(66, 90, 90, 90); c.fleche(126, 90, 144, 90)
    for x in (70, 136): c.line([(x, 14), (x, 40)], GRIS, 4); c.line([(x, 40), (x + 16, 62)], ORANGE, 4); c.ell(x + 12, 58, x + 20, 66, ARGENT)
    c.perso(232, 140, 62, BLEU, 'debout', PEAUX[3]); c.valise(248, 140); c.perso(284, 140, 58, VERT, 'montre', PEAUX[2], long=True); c.valise(300, 140, BLEUF)
    c.t('DE RETOUR AU PAYS', 252, 34, 9, NOIR, BLANC)

@S('39.4', 'jour', '4-5', 'UN GRAND CENTRE DU XXIe SIÈCLE')
def _(c):
    c.poly([(0, 118), (34, 58), (58, 78), (84, 50), (120, 118)], (150, 104, 70)); c.poly([(48, 118), (64, 96), (80, 118)], NOIR); c.t('MINE', 62, 134, 8, NOIR, BLANC)
    c.poly([(124, 148), (150, 104), (176, 104), (186, 148)], GRIS)
    for y in (116, 132): c.line([(161, y), (161, y + 7)], JAUNE, 2)
    c.rect(150, 96, 178, 104, ORANGE); c.t('EN CHANTIER', 152, 84, 8, NOIR, JAUNE)
    for x, w, h in [(200, 24, 54), (228, 30, 80), (262, 22, 48), (288, 28, 66)]: c.bat(x, 118, w, h, (70, 110, 150), .5)
    c.t('VILLE', 258, 134, 8, NOIR, BLANC)

# ===== 40 Exoplanète 2045
@S('40.1', 'espace', '1', '2045 · SCANNER GRAVITATIONNEL')
def _(c):
    def d(x, y):
        k = math.exp(-((x - 224) ** 2 + (y - 84) ** 2) / 1800)
        return (x + (224 - x) * k * .45, y + (84 - y) * k * .45)
    for x in range(130, 321, 19): c.line([d(x, y) for y in range(24, 147, 6)], (70, 110, 180))
    for y in range(28, 147, 19): c.line([d(x, y) for x in range(130, 321, 6)], (70, 110, 180))
    c.ell(208, 68, 240, 100, VIOLET)
    c.s('satellite', 58, 86, .7)
    for k in (20, 34, 48): c.d.arc([70 - k, 66 - k, 70 + k, 66 + k], 340, 30, fill=CYAN, width=2)

@S('40.2', 'espace', '2', '2016 · ONDES GRAVITATIONNELLES')
def _(c):
    for k in range(5): c.d.ellipse([160 - 36 - k * 28, 80 - 18 - k * 14, 160 + 36 + k * 28, 80 + 18 + k * 14], outline=(110, 90, 190))
    for s in (0, math.pi):
        pts = [(160 + (8 + t * 2.1) * math.cos(s + t / 4), 80 + (4 + t * 1.05) * math.sin(s + t / 4)) for t in range(24)]
        c.line(pts, ORANGE if s == 0 else CYAN, 2)
        x, y = pts[-1]; c.ell(x - 13, y - 13, x + 13, y + 13, NOIR, ORANGE if s == 0 else CYAN)

@S('40.3', 'espace', '3', 'EAU ? · ATMOSPHÈRE · TEMPÉRATURE')
def _(c):
    c.ell(22, 26, 142, 146, (110, 200, 220), None); c.ell(28, 32, 136, 140, (40, 110, 180))
    for pts in [[(48, 56), (78, 46), (92, 64), (72, 80), (50, 74)], [(86, 96), (114, 86), (126, 102), (104, 122), (88, 112)], [(40, 98), (56, 96), (60, 114), (48, 116)]]: c.poly(pts, (60, 150, 90), None)
    c.line([(52, 38), (96, 40)], BLANC, 3); c.line([(66, 128), (104, 130)], BLANC, 3)
    c.rect(170, 28, 310, 138, (232, 226, 210), OR); c.t('FICHE PLANÈTE', 240, 40, 10, NOIR)
    for i, (t, v) in enumerate([('EAU', '?'), ('ATMOSPHÈRE', 'OUI ?'), ('TEMPÉRATURE', '14 °C ?')]):
        y = 62 + i * 27; c.t(t, 178, y, 8, NOIR, a='lm'); c.t(v, 302, y, 9, BLEUF, a='rm'); c.line([(178, y + 11), (302, y + 11)], GRIS)

@S('40.4', 'sombre', '4-6', 'HABITABLE ? · POURRAIT')
def _(c):
    for i, f in enumerate(['chine', 'usa', 'russie', 'japon']):
        x = 8 + i * 78; c.drapeau(f, x + 18, 20, 34, 0); c.ecran(x + 4, 52, x + 66, 94, (14, 24, 46))
        c.ell(x + 24, 62, x + 46, 84, (40, 110, 180)); c.poly([(x + 29, 68), (x + 38, 66), (x + 40, 76), (x + 32, 78)], VERT, None)
        c.perso(x + 35, 144, 38, BLANC, 'debout', dos=True); c.coche(x + 52, 112)
    c.t('MÊME RÉSULTAT', 160, 46, 8, NOIR, JAUNE)

# ===== 41 Grand départ 2046
def vaisseau(c, x, y, k=1.0):
    c.poly([(x - 60 * k, y - 14 * k), (x + 30 * k, y - 18 * k), (x + 70 * k, y), (x + 30 * k, y + 18 * k), (x - 60 * k, y + 14 * k)], ARGENT)
    c.d.ellipse([x - 28 * k, y - 36 * k, x + 4 * k, y + 36 * k], outline=GRIS, width=max(2, int(6 * k)))
    for i in range(4): c.rect(x + (8 + i * 11) * k, y - 5 * k, x + (14 + i * 11) * k, y + 1 * k, CYAN, None)
    for dy in (-9, 7): c.poly([(x - 60 * k, y + (dy - 5) * k), (x - 100 * k, y + dy * k), (x - 60 * k, y + (dy + 5) * k)], ORANGE, None); c.line([(x - 60 * k, y + dy * k), (x - 84 * k, y + dy * k)], JAUNE, 2)

def rover(c, x, base, k=1.0, col=ARGENT):
    """Robot martien autonome à six roues, mât caméra et panneaux solaires (x = centre, base = sol)."""
    u = lambda v: v * k
    c.rect(x - u(34), base - u(30), x + u(34), base - u(16), col)
    c.rect(x - u(44), base - u(36), x - u(8), base - u(32), BLEUF, CYAN); c.rect(x + u(8), base - u(36), x + u(44), base - u(32), BLEUF, CYAN)
    c.line([(x + u(22), base - u(30)), (x + u(22), base - u(52))], GRISF, max(2, int(u(3))))
    c.rect(x + u(14), base - u(60), x + u(32), base - u(50), GRISF); c.ell(x + u(24), base - u(58), x + u(30), base - u(52), CYAN)
    c.line([(x - u(34), base - u(22)), (x - u(50), base - u(14))], GRISF, max(2, int(u(3)))); c.rect(x - u(56), base - u(16), x - u(48), base - u(8), OR)
    for dx in (-26, 0, 26):
        c.ell(x + u(dx) - u(8), base - u(16), x + u(dx) + u(8), base, (40, 36, 44)); c.ell(x + u(dx) - u(3), base - u(11), x + u(dx) + u(3), base - u(5), GRIS)
    c.rect(x - u(10), base - u(28), x + u(4), base - u(20), OR, None)

def mars(c):
    c.rect(0, 112, 320, 148, (150, 74, 44), None)
    for x0, w, h in [(0, 90, 18), (70, 120, 12), (210, 110, 22)]: c.d.pieslice([x0, 112 - h, x0 + w, 112 + h], 180, 360, fill=(128, 62, 38))
    for _ in range(60):
        x, y = c.r.randrange(320), c.r.randrange(116, 148); c.d.point((x, y), fill=(110, 52, 32))

def bdd(c, x, y, k=1.0, col=CYAN):
    """Pictogramme base de données : trois disques empilés."""
    for i in range(3):
        y0 = y + i * 9 * k
        c.rect(x - 12 * k, y0 + 3 * k, x + 12 * k, y0 + 9 * k, col); c.ell(x - 12 * k, y0, x + 12 * k, y0 + 6 * k, melange(col, BLANC, .4))

@S('41.1', 'ruine', '1', '2046 · UN ROBOT SEUL SUR MARS')
def _(c):
    mars(c)
    c.ell(262, 16, 276, 30, (60, 120, 210)); c.t('TERRE', 269, 40, 7, BLANC)
    for i in range(9): c.line([(256 - i * 13, 28 + i * 6), (250 - i * 13, 31 + i * 6)], JAUNE, 2)
    c.t('SIGNAL : 3 À 22 MIN', 170, 30, 8, NOIR, JAUNE)
    rover(c, 120, 134, 1.2)
    for i in range(6): c.rect(30 + i * 9, 138, 34 + i * 9, 140, (96, 44, 26), None)
    c.t('AUTONOME', 62, 70, 9, NOIR, CYAN)

@S('41.2', 'sombre', '2', 'HOKKAIDO · IA AUTONOME · SOMMET 2037')
def _(c):
    c.rect(96, 20, 224, 112, (40, 46, 70), ARGENT); rover(c, 160, 104, 1.35)
    puce(c, 44, 46, 13); c.t('HOKKAIDO', 44, 74, 8, NOIR, CYAN); c.line([(58, 46), (124, 74)], CYAN)
    c.t('IA', 44, 96, 12, NOIR, BLANC); c.t('DÉCIDE SEULE', 44, 114, 7, BLANC); c.line([(60, 96), (134, 88)], CYAN)
    c.ell(258, 34, 290, 66, ROUGE); c.t('STOP', 274, 50, 8, BLANC); c.t('SOMMET 2037', 274, 80, 8, NOIR, CYAN); c.t('PRIORITAIRE', 274, 96, 7, BLANC)
    c.line([(256, 52), (196, 64)], ROUGE)

@S('41.3', 'clair', '3-4', 'UNE MISSION, CINQ CONTINENTS')
def _(c):
    c.rect(100, 12, 220, 56, (150, 74, 44), ARGENT); rover(c, 160, 50, .62)
    for i, (x, col, t) in enumerate([(32, PEAUX[3], 'AFRIQUE'), (96, PEAUX[0], 'EUROPE'), (160, PEAUX[1], 'ASIE'), (224, PEAUX[2], 'AMÉRIQUES'), (288, PEAUX[1], 'OCÉANIE')]):
        c.perso(x, 130, 64, BLANC, 'montre' if i == 2 else 'debout', col, long=i % 2 == 1)
        c.ell(x - 4, 90, x + 4, 98, [JAUNE, BLEU, ROUGE, VERT, CYAN][i]); c.t(t, x, 140, 7, NOIR, BLANC)

@S('41.4', 'espace', '5-6', 'DONNÉES ET ÉCHANTILLONS VERS LA TERRE')
def _(c):
    c.d.pieslice([-60, 70, 150, 230], 180, 360, fill=(150, 74, 44), outline=(196, 110, 70)); c.t('MARS', 40, 132, 9, BLANC)
    rover(c, 52, 112, .55)
    c.s('fusee', 104, 92, .34)
    c.ell(232, 62, 312, 142, (44, 100, 180)); c.poly([(246, 82), (272, 74), (286, 96), (262, 112), (244, 104)], (60, 150, 90), None); c.ell(270, 116, 296, 132, (60, 150, 90))
    c.t('TERRE', 272, 54, 8, BLANC)
    c.fleche(120, 48, 222, 70, CYAN); bdd(c, 160, 16, .8); c.t('DONNÉES', 196, 26, 7, NOIR, CYAN)
    c.fleche(124, 92, 222, 104, JAUNE)
    for i in range(3): c.rect(158 + i * 9, 108, 164 + i * 9, 124, BLANC); c.rect(158 + i * 9, 116, 164 + i * 9, 124, (150, 74, 44), None)
    c.t('ÉCHANTILLONS', 172, 136, 7, NOIR, JAUNE)

# ===== 42 Prométhée
@S('42.1', 'sombre', '1', '2045 · PROMÉTHÉE · AMORTALITÉ')
def _(c):
    for k, a in [(66, 30), (50, 55), (36, 80)]:
        h = Image.new('RGBA', (320, 180)); ImageDraw.Draw(h).ellipse([160 - k, 78 - k, 160 + k, 78 + k], fill=(255, 210, 100, a)); c.im.alpha_composite(h)
    c.d = ImageDraw.Draw(c.im); c.d.fontmode = '1'
    c.perso(160, 134, 90, (40, 36, 56), 'debout', (60, 54, 78), (40, 36, 56))
    c.s('hourglass', 262, 112, .66); c.t('II', 262, 130, 12, NOIR, BLANC); c.t('∞', 58, 76, 36, JAUNE)

@S('42.2', 'labo', '2-3', 'ADN · TÉLOMÈRES · DANS 100 ANS ?')
def _(c):
    c.s('adn', 50, 130, .96); chromo(c, 150, 76, 1.4)
    c.t('TÉLOMÈRES', 150, 28, 8, NOIR, JAUNE)
    for x, y in [(130, 112), (186, 48), (192, 100), (112, 48)]: nano(c, x, y)
    c.t('?', 260, 66, 48, NOIR, BLANC); c.t('DANS 100 ANS ?', 260, 126, 9, NOIR, JAUNE); c.t('RÉPARATION', 50, 20 + 8, 8, NOIR, BLANC)

@S('42.3', 'soir', '4', 'QUI Y AURA DROIT ?')
def _(c):
    c.line([(160, 118), (160, 40)], OR, 5); c.rect(134, 116, 186, 126, OR); c.line([(76, 58), (244, 40)], OR, 4)
    for x, y in [(76, 58), (244, 40)]: c.line([(x, y), (x - 34, y + 40)], ARGENT); c.line([(x, y), (x + 34, y + 40)], ARGENT); c.d.pieslice([x - 38, y + 22, x + 38, y + 58], 0, 180, fill=ARGENT, outline=NOIR)
    for x, h in [(60, 30), (78, 24), (94, 32)]: c.perso(x, 98, h, VERT if x != 78 else ROSE, 'leve')
    for x in (228, 246, 262): c.perso(x, 80, 30, GRISF if x != 246 else BORDEAUX, 'debout', chev=BLANC)
    c.t('JEUNES', 76, 136, 9, NOIR, BLANC); c.t('ANCIENS', 244, 136, 9, NOIR, BLANC); c.t('?', 160, 24, 16, NOIR, JAUNE)

@S('42.4', 'nuit', '5-6', 'QUE FERIEZ-VOUS ?')
def _(c):
    c.perso(94, 144, 96, BLANC, 'tend', PEAUX[2], BRUN, True)
    c.poly([(72, 104), (116, 104), (124, 144), (64, 144)], BLANC); c.line([(78, 76), (106, 104)], OR, 3)
    c.line([(136, 100), (142, 74)], BRUN, 6); c.flamme(142, 74, 24)
    c.s('hourglass', 252, 128, .86); c.t('?', 188, 44, 30, NOIR, JAUNE)

# ===== Salle secrète
@S('S.1', 'sombre', '1', 'SALLE SECRÈTE')
def _(c):
    for y in range(8, 118, 14):
        for x in range(-20 + (y // 14 % 2) * 20, 320, 40): c.rect(x, y, x + 38, y + 12, (60, 46, 64), None)
    c.rect(150, 24, 234, 126, (20, 14, 24), OR); c.rect(162, 36, 222, 126, (255, 214, 120), None); c.poly([(150, 24), (176, 40), (176, 116), (150, 126)], BRUN)
    c.poly([(176, 116), (222, 126), (290, 148), (150, 148)], (190, 160, 100), None)
    c.jalo(92, 142, 96, 'salut'); c.nom('GÉNÉRAL JALO', 92, 24); c.t('?', 198, 72, 24, NOIR)

@S('S.2', 'labo', '2', '2033 · JALAPÉINE · FICTION')
def _(c):
    c.table(8, 312, 108, 146, ARGENT)
    c.s('piment', 42, 108, .56); c.s('fiole', 96, 108, .48)
    pts = [(138, 54), (160, 42), (182, 54), (182, 78), (160, 90), (138, 78)]
    c.line(pts + [pts[0]], BLANC, 3); c.line([(182, 54), (200, 44)], BLANC, 3)
    for x, y in pts + [(200, 44)]: c.ell(x - 7, y - 7, x + 7, y + 7, ROUGE)
    c.t('MOLÉCULE', 164, 26, 8, NOIR, BLANC)
    for x, y in [(250, 56), (284, 76), (246, 90)]: c.ell(x - 15, y - 13, x + 15, y + 13, (246, 214, 200)); c.ell(x - 6, y - 5, x + 6, y + 5, VIOLET)
    c.t('CELLULES', 268, 26, 8, NOIR, BLANC)

@S('S.3', 'clair', '3-4', 'PARTAGÉE : AFRIQUE · AMÉRIQUE DU SUD · EUROPE · ASIE')
def _(c):
    for x, y in [(26, 34), (26, 64), (26, 94)]: c.s('fiole', x, y + 16, .26); c.croix(x + 28, y + 2, 8)
    c.s('fiole', 82, 100, .44); c.coche(100, 52)
    c.t('ESSAIS', 50, 132, 9, NOIR, BLANC)
    c.rect(134, 18, 312, 140, (40, 92, 140), OR); c.monde(136, 26, .62)
    c.t('FORMULE', 223, 130, 9, NOIR, JAUNE)
    for x, y in [(226, 70), (180, 90), (232, 46), (276, 50)]: c.line([(223, 122), (x, y)], JAUNE, 2); c.ell(x - 5, y - 5, x + 5, y + 5, ROUGE, BLANC)

@S('S.4', 'sombre', '5-7', 'CE MÉDICAMENT N\'EXISTE PAS · CONSULTEZ UN MÉDECIN')
def _(c):
    c.rect(116, 22, 312, 128, JAUNE, NOIR)
    for i in range(116, 310, 18): c.poly([(i, 22), (i + 9, 22), (i + 1, 32), (i - 8 if i > 124 else i, 32)], NOIR, None)
    c.poly([(140, 78), (160, 44), (180, 78)], ROUGE); c.t('!', 160, 67, 13, BLANC)
    c.t('ATTENTION', 244, 50, 15, NOIR); c.t('PURE FICTION', 244, 70, 10, NOIR)
    c.t('CE MÉDICAMENT N\'EXISTE PAS', 214, 94, 10, BLANC, ROUGE); c.t('CONSULTEZ UN MÉDECIN', 214, 113, 10, NOIR, BLANC)
    c.jalo(58, 142, 92, 'salut')

# ===== Final
@S('F.1', 'soir', '1', '2046 · 40e NUIT DE L\'INFO')
def _(c):
    c.rect(18, 34, 112, 118, (226, 210, 180)); c.poly([(10, 36), (65, 12), (120, 36)], (206, 190, 160)); c.rect(50, 76, 80, 118, BRUN); c.t('MUSÉE', 65, 52, 10, NOIR)
    for y, col in [(110, ROSE), (88, BLANC), (68, CYAN)]:
        w = 38 - (110 - y) // 3; c.rect(206 - w, y - 18, 206 + w, y + 6, col)
        for x in range(206 - w + 4, 206 + w - 2, 10): c.ell(x, y - 21, x + 6, y - 13, ROUGE)
    for x in (192, 206, 220): c.rect(x - 1, 34, x + 2, 48, BLANC); c.flamme(x, 34, 6)
    c.t('40', 206, 85, 14, NOIR)
    for k in range(60): x, y = c.r.randrange(320), c.r.randrange(18, 110); c.rect(x, y, x + 2, y + 3, c.r.choice([ROUGE, JAUNE, CYAN, VERT, ROSE]), None)
    c.jalo(286, 142, 70, 'salut'); c.foule(144, 11, 30, 250, 30, 'leve')

@S('F.2', 'nuit', '2', 'À VOUS DE JOUER')
def _(c):
    c.rect(224, 34, 290, 128, BRUN); c.rect(232, 42, 282, 128, (255, 224, 150)); c.t('SORTIE', 257, 24, 10, BLANC, VERTF)
    for k in range(160):
        x = int(c.r.triangular(0, 120, 8)); y = c.r.randrange(24, 138); t = c.r.choice([2, 3, 4, 5])
        c.rect(x, y, x + t, y + t, c.r.choice([BLEU, JAUNE, ROUGE, VERT, VIOLET, BLANC, OR]), None)
    c.medaille(30, 52, 11, OR); c.s('piment', 44, 112, .28); c.coeur(68, 46, 8)
    for x, col, p in [(130, BLEU, 'debout'), (166, ORANGE, 'tend'), (202, VERT, 'leve')]: c.perso(x, 138, 52, col, p, dos=x == 130)
    c.ell(140, 14, 180, 54, BLANC, OR); c.line([(160, 34), (160, 20)], NOIR, 2); c.line([(160, 34), (172, 38)], NOIR, 2)
