from lib import *
from s2 import fuji, masque
from s3 import soignant, usine, drone

def chine(c, dx, dy, k, col=(196, 164, 104)):
    c.forme([(8, 30), (34, 20), (48, 4), (66, 12), (62, 26), (80, 30), (112, 10), (128, 8), (140, 22), (126, 32), (122, 44), (110, 48), (118, 58), (112, 74), (98, 88), (80, 94), (66, 86), (58, 90), (50, 78), (30, 76), (14, 62), (2, 46)], col, BRUN, dx, dy, k)

def potager(c, x0, x1, y):
    c.rect(x0, y, x1, y + 14, (110, 74, 48))
    for x in range(x0 + 8, x1 - 4, 14): c.line([(x, y + 2), (x, y - 10)], VERTF, 2); c.ell(x - 6, y - 14, x + 1, y - 7, VERT); c.ell(x, y - 17, x + 7, y - 10, VERT)

# ===== 26 Blocus 2032
def wagon(c, x, y, col):
    c.rect(x, y, x + 50, y + 26, col)
    for i in range(x + 8, x + 48, 10): c.line([(i, y + 2), (i, y + 24)], NOIR)
    for i in (x + 5, x + 35): c.ell(i, y + 23, i + 11, y + 34, NOIR, GRIS)

@S('26.1', 'gris', '1', '2032 · CHAÎNES BLOQUÉES')
def _(c):
    for i, col in enumerate([BORDEAUX, BLEUF, VERTF, BRUN]): wagon(c, 6 + i * 58, 64, col)
    c.line([(0, 100), (320, 100)], NOIR, 2)
    for x in (24, 108):
        c.rect(x, 112, x + 52, 138, ARGENT); c.rect(x + 52, 118, x + 70, 138, GRIS); c.rect(x + 56, 121, x + 66, 128, CYAN)
        for k in (x + 6, x + 52): c.ell(k, 132, k + 14, 146, NOIR, GRIS)
    c.drapeau('russie', 258, 26, 44); c.t('RUSSIE', 280, 62, 9, NOIR, BLANC)
    c.t('BLOQUÉ', 238, 122, 13, BLANC, ROUGE); c.croix(150, 80, 16)

@S('26.2', 'mer', '2', 'SOJA · BRÉSIL → CHINE')
def _(c):
    c.bateau(88, 96, 140, None, False)
    for j in range(3):
        for i in range(6 - j): x, y = 112 + i * 15 + j * 7, 84 - j * 10; c.ell(x, y, x + 15, y + 12, (220, 196, 110))
    c.t('SOJA', 158, 112, 11, NOIR, JAUNE)
    c.drapeau('bresil', 16, 40, 52); c.t('BRÉSIL', 42, 82, 9, NOIR, BLANC); c.drapeau('chine', 252, 40, 52); c.t('CHINE', 278, 82, 9, NOIR, BLANC)
    c.fleche(76, 28, 244, 28, JAUNE, 3)

@S('26.3', 'sombre', '3', 'LES PUCES RAPIDUS')
def _(c):
    c.line([(160, 116), (160, 52)], OR, 5); c.poly([(146, 126), (160, 108), (174, 126)], OR); c.line([(70, 38), (250, 70)], OR, 4)
    for x, y in [(70, 38), (250, 70)]: c.line([(x, y), (x - 28, y + 36)], ARGENT); c.line([(x, y), (x + 28, y + 36)], ARGENT); c.d.pieslice([x - 32, y + 18, x + 32, y + 54], 0, 180, fill=ARGENT, outline=NOIR)
    c.s('puce', 250, 106, .44); c.t('RAPIDUS', 250, 54 - 2, 9, BLANC, BLEUF)
    c.drapeau('japon', 232, 118, 36, 0); c.drapeau('chine', 52, 118, 36, 0)

@S('26.4', 'aube', '4-5', 'CHACUN APPORTE CE QU\'IL PEUT')
def _(c):
    c.bat(0, 148, 118, 78, (150, 100, 84), .3); potager(c, 8, 112, 60)
    c.perso(64, 60, 30, VERT, 'tend')
    for x, col, p in [(146, BLEU, 'tend'), (190, ROSE, 'assis'), (236, ORANGE, 'assis'), (286, VIOLET, 'tendg')]: c.perso(x, 134, 54, col, p, long=col == ROSE)
    c.table(126, 306, 110, 146)
    for i, col in enumerate([ROUGE, VERT, ORANGE]): x = 150 + i * 16; c.rect(x, 94, x + 12, 110, col); c.rect(x + 1, 90, x + 11, 94, ARGENT)
    c.ell(204, 100, 232, 112, GRIS); c.fumee(218, 96, 3, ARGENT); c.ell(240, 102, 262, 111, (220, 180, 110)); c.t('BOCAUX', 166, 68, 8, NOIR, BLANC)

# ===== 27 Armistice 2033
@S('27.1', 'nuit', '1-2', '2033 · CYBERATTAQUE · GHOST//ZERO')
def _(c):
    chine(c, 6, 20, 1.2, (96, 90, 110))
    for x, y in [(70, 60), (112, 94), (146, 52)]: usine(c, x - 24, y + 18); c.croix(x, y + 2, 8)
    c.drapeau('chine', 28, 56, 26)
    c.ecran(168, 20, 232, 64, (30, 10, 14)); c.t('ERREUR', 200, 40, 10, ROUGE); c.t('###', 200, 54, 9, ARGENT)
    c.capuche(272, 134, 90, (110, 110, 120), CYAN); c.t('GHOST//ZERO', 262, 140, 8, BLANC, GRIS)
    c.t('PORTS · USINES : HORS SERVICE', 108, 138, 8, BLANC, ROUGE)

@S('27.2', 'clair', '3', 'ARMISTICE')
def _(c):
    for i, f in enumerate(['chine', 'russie', 'coreenord', 'bielorussie']): c.drapeau(f, 8 + i * 34, 28 + (i % 2) * 4, 28)
    for i, f in enumerate(['usa', 'ue', 'japon', 'ukraine']): c.drapeau(f, 180 + i * 34, 28 + (i % 2) * 4, 28)
    for x, col, p in [(54, BORDEAUX, 'tend'), (98, GRISF, 'assis'), (222, GRISF, 'assis'), (266, BLEUF, 'tendg')]: c.perso(x, 134, 56, col, p)
    c.table(34, 286, 110, 146)
    c.line([(160, 110), (160, 62)], BRUN, 3); c.poly([(161, 62), (196, 68), (188, 78), (198, 88), (161, 86)], BLANC)

@S('27.3', 'aube', '4-5', 'WHITE//VOID')
def _(c):
    c.capuche(52, 138, 84, (226, 226, 232), BLEU)
    c.ell(104, 96, 118, 110, GRIS); c.line([(111, 96), (111, 84)], GRIS, 4); c.line([(100, 84), (122, 84)], ROUGE, 4); c.poly([(111, 114), (105, 126), (111, 132), (117, 126)], CYAN)
    c.t('EAU ✓', 112, 144, 8, BLANC, BLEUF)
    c.rect(142, 54, 214, 124, (230, 230, 236)); c.rect(174, 62, 182, 82, VERT, None); c.rect(168, 68, 188, 76, VERT, None)
    for x in (150, 192): c.rect(x, 90, x + 14, 104, JAUNE)
    c.t('HÔPITAL ✓', 178, 134, 8, BLANC, BLEUF)
    c.maison(268, 124, 70, 50, True); c.rect(230, 76, 306, 91, BRUN); c.t('BOULANGERIE', 268, 84, 8, BLANC); c.ell(252, 94, 266, 104, ORANGE); c.t('PAIN ✓', 268, 134, 8, BLANC, BLEUF)
    c.line([(76, 118), (98, 104), (142, 110)], JAUNE, 2)

def ruines(c, y):
    for x, w, h in [(0, 34, 62), (38, 26, 40), (250, 30, 54), (286, 34, 70)]:
        c.poly([(x, y), (x, y - h), (x + w * .3, y - h + 14), (x + w * .5, y - h - 6), (x + w * .7, y - h + 20), (x + w, y - h + 8), (x + w, y)], (86, 82, 90))
        for j in range(y - h + 24, y - 8, 13): c.rect(x + 6, j, x + 12, j + 6, NOIR); c.rect(x + w - 13, j, x + w - 7, j + 6, NOIR)

@S('27.4', 'ruine', '6', 'LES ANNÉES CENDRES')
def _(c):
    ruines(c, 120)
    c.perso(108, 134, 58, GRISF, 'tend'); c.perso(214, 134, 58, BLEUF, 'tendg'); c.table(86, 236, 112, 146)
    c.feuille(140, 96, 40, 16); c.line([(150, 108), (170, 104)], BLEUF); c.line([(172, 102), (186, 88)], NOIR, 2)
    c.fumee(52, 50, 4, GRIS); c.fumee(262, 44, 5, GRIS)

# ===== 28 Pénuries 2034
@S('28.1', 'champ', '1', '2034 · PÉNURIES')
def _(c):
    c.rect(0, 60, 320, 148, (122, 112, 100), None)
    for k in range(9): c.line([(k * 40 - 20, 148), (110 + k * 13, 60)], (96, 86, 76), 2)
    for x in (30, 64): c.poly([(x - 16, 130), (x - 12, 96), (x - 6, 104), (x + 8, 100), (x + 14, 92), (x + 18, 130)], (206, 190, 160)); c.t('ENGRAIS', x, 114, 6, NOIR)
    c.t('VIDE', 46, 142, 9, BLANC, BORDEAUX)
    c.perso(168, 136, 58, BRUN, 'montre')
    c.ell(212, 106, 300, 142, BLANC); c.ell(228, 112, 284, 136, ARGENT); c.line([(204, 104), (204, 144)], ARGENT, 3); c.line([(309, 104), (309, 144)], ARGENT, 3)

@S('28.2', 'soir', '2', 'RÉACTEURS MODULAIRES')
def _(c):
    c.rect(36, 70, 118, 118, ARGENT); c.d.pieslice([36, 40, 118, 100], 180, 360, fill=ARGENT, outline=NOIR); c.ell(60, 78, 94, 112, JAUNE)
    for a in (90, 210, 330): c.d.pieslice([63, 81, 91, 109], a - 28, a + 28, fill=NOIR)
    c.ell(73, 91, 81, 99, JAUNE)
    c.t('PETIT RÉACTEUR', 78, 132, 8, NOIR, BLANC)
    c.line([(118, 96), (160, 80), (196, 96), (240, 82)], JAUNE, 2)
    for x in (160, 240): c.line([(x, 80), (x, 118)], BRUN, 3)
    for x, h in [(198, 22), (236, 30), (282, 24)]: c.maison(x, 130, 34, h, True)
    c.drapeau('france', 258, 28, 44); c.t('VILLAGE ISOLÉ', 242, 142, 8, NOIR, BLANC)

@S('28.3', 'champ', '3', 'DU DÉMINAGE AUX CHAMPS')
def _(c):
    c.rect(46, 108, 130, 132, (110, 120, 70))
    for x in range(46, 126, 18): c.ell(x, 126, x + 16, 142, NOIR, GRIS)
    c.rect(70, 86, 108, 108, (130, 140, 86)); c.ell(76, 90, 88, 102, CYAN); c.line([(108, 96), (150, 76), (188, 104)], GRISF, 4); c.ell(145, 71, 155, 81, GRIS)
    c.line([(188, 104), (182, 114)], GRIS, 2); c.line([(188, 104), (196, 113)], GRIS, 2)
    c.line([(210, 140), (210, 104)], VERTF, 3)
    for x, y in [(194, 106), (212, 98), (192, 124), (214, 118)]: c.ell(x, y, x + 18, y + 9, VERT)
    for x, y in [(198, 108), (221, 121), (216, 100)]: c.ell(x, y, x + 5, y + 5, BRUN, None)
    c.d.ellipse([186, 88, 242, 144], outline=ROUGE, width=2); c.t('MALADIE DÉTECTÉE', 258, 70, 8, BLANC, ROUGE)
    c.t('EX-DÉMINEUR', 78, 66, 8, NOIR, BLANC)

@S('28.4', 'aube', '4-5', 'REPLANTER')
def _(c):
    c.rect(0, 104, 320, 148, (112, 76, 48), None)
    for y in (116, 130, 142): c.line([(0, y), (320, y)], (86, 56, 36), 2)
    c.perso(56, 136, 56, VERT, 'tend'); c.ell(72, 94, 96, 112, (206, 170, 110)); c.t('SEMENCES', 84, 84, 8, NOIR, BLANC)
    for x, y in [(100, 114), (106, 122), (96, 128)]: c.rect(x, y, x + 2, y + 2, JAUNE, None)
    c.s('arbre', 288, 118, .5); c.s('pousse', 164, 136, .66)
    c.perso(228, 136, 58, ORANGE, 'porte', long=True); c.rect(216, 98, 240, 114, BRUN); c.rect(219, 101, 227, 111, BLANC); c.rect(229, 101, 237, 111, BLANC)
    c.t('CARNET', 228, 66, 8, NOIR, BLANC)

# ===== 29 ITER 2035
@S('29.1', 'jour', '1', 'ITER · SAINT-PAUL-LEZ-DURANCE · 35 PAYS')
def _(c):
    c.s('soleil', 264, 76, .52)
    for i, f in enumerate(['france', 'ue', 'japon', 'chine', 'usa', 'inde', 'coreesud', 'russie']): c.drapeau(f, 6 + i * 39, 22, 30, 0)
    c.rect(96, 66, 168, 124, ARGENT); c.rect(96, 58, 168, 68, GRIS)
    for x in range(104, 164, 14): c.rect(x, 74, x + 8, 124, GRIS)
    c.t('ITER', 132, 96, 13, BLANC, BLEUF)
    c.line([(58, 124), (58, 52), (112, 52)], OR, 4); c.line([(100, 52), (100, 60)], NOIR)
    for x in (18, 46, 200, 232, 300): c.poly([(x - 14, 124), (x - 6, 108), (x, 94), (x + 7, 108), (x + 14, 124)], VERTF)
    c.perso(186, 144, 30, ORANGE); c.perso(268, 144, 30, JAUNE)

@S('29.2', 'sombre', '2', '+ DE 100 MILLIONS DE °C')
def _(c):
    for x in range(52, 280, 36):
        c.d.ellipse([x - 8, 20 + abs(x - 160) // 6, x + 8, 128 - abs(x - 160) // 6], outline=GRIS, width=5)
    c.d.ellipse([44, 40, 276, 112], outline=(255, 110, 190), width=17)
    c.d.ellipse([49, 45, 271, 107], outline=JAUNE, width=5)
    c.ell(118, 62, 202, 90, NOIR, VIOLET); c.t('PLASMA', 160, 76, 11, ROSE)
    c.t('AIMANTS', 280, 136, 9, NOIR, ARGENT); c.fleche(268, 126, 262, 108, ARGENT, 2)
    c.t('> 100 000 000 °C', 92, 136, 11, NOIR, JAUNE)

@S('29.3', 'labo', '3', '50 MW → 500 MW')
def _(c):
    for x, h, col, t, s in [(58, 10, CYAN, '50 MW', 'ENTRÉE'), (224, 98, ORANGE, '500 MW', 'FUSION')]:
        c.rect(x, 32, x + 42, 128, NOIR, ARGENT); c.rect(x + 4, 124 - h * 9 // 10, x + 38, 124, col, None)
        for y in range(42, 124, 12): c.line([(x + 36, y), (x + 42, y)], ARGENT)
        c.t(t, x + 21, 138, 10, NOIR, BLANC); c.t(s, x + 21, 24, 8, NOIR, col)
    c.fleche(112, 76, 208, 76, JAUNE, 5); c.t('× 10', 160, 56, 24, NOIR, JAUNE)

@S('29.4', 'clair', '4', 'ENSEMBLE')
def _(c):
    c.ell(108, 38, 212, 122, ARGENT); c.ell(130, 56, 190, 104, (255, 120, 190)); c.ell(148, 68, 172, 92, GRISF)
    for (x0, y0, x1, y1), f, peau in [((0, 20, 112, 56), 'france', 0), ((0, 100, 112, 100), 'japon', 1), ((320, 20, 208, 56), 'usa', 2), ((320, 100, 208, 100), 'inde', 3), ((48, 148, 130, 112), 'chine', 1), ((272, 148, 190, 112), 'coreesud', 0)]:
        c.line([(x0, y0), (x1, y1)], BLEUF, 17); mx, my = x0 + (x1 - x0) * .6, y0 + (y1 - y0) * .6
        c.line([(x0 + (x1 - x0) * .78, y0 + (y1 - y0) * .78), (x1, y1)], PEAUX[peau], 12); c.ell(x1 - 8, y1 - 8, x1 + 8, y1 + 8, PEAUX[peau])
        c.drapeau(f, mx - 14, my - 9, 24, 0)

# ===== 30 Nuit sans réseau 2036
@S('30.1', 'jour', '1', 'RECONSTRUIRE')
def _(c):
    c.drapeau('chine', 18, 26, 42)
    for x, w, h in [(86, 34, 76), (124, 28, 56)]: c.bat(x, 118, w, h, (170, 110, 90), .1)
    c.line([(74, 118), (74, 30), (150, 30)], OR, 3); c.line([(140, 30), (140, 40)], NOIR)
    usine(c, 190, 108, False); c.t('USINE DE ROBOTS', 214, 54, 8, NOIR, BLANC)
    for x in (258, 292): c.robot(x, 118, 44)
    for x, col in [(30, GRIS), (62, BORDEAUX)]: c.perso(x, 142, 42, col, 'tend', chev=BLANC); c.line([(x + 12, 118), (x + 14, 142)], BRUN, 2)
    c.perso(176, 142, 44, VERT, 'porte', chev=BLANC)

@S('30.2', 'nuit', '2', '2036 · LA NUIT SANS RÉSEAU')
def _(c):
    cx, cy = 160, 62
    ex = [(40, 36), (60, 112), (270, 34), (262, 112), (160, 122)]
    for x, y in ex:
        pts = [(cx, cy)] + [(cx + (x - cx) * t / 6 + c.r.randint(-14, 14), cy + (y - cy) * t / 6 + c.r.randint(-12, 12)) for t in range(1, 6)] + [(x, y)]
        c.line(pts, c.r.choice([ROUGE, CYAN, JAUNE, VERT]), 2)
    c.ell(122, 28, 198, 94, ROSE, VIOLET)
    for k in range(7): x, y = 132 + c.r.randrange(46), 38 + c.r.randrange(40); c.d.arc([x, y, x + 18, y + 14], c.r.randrange(180), 340, fill=VIOLET, width=2)
    c.s('train', 38, 64, .44); c.s('hopital', 54, 140, .42); c.ecran(246, 18, 298, 52, (20, 20, 26)); c.rect(244, 96, 292, 124, GRIS); c.rect(250, 100, 272, 110, NOIR)
    for x, y in [(70, 34), (92, 108), (234, 50), (232, 112)]: c.t('HORS LIGNE', x, y, 7, BLANC, ROUGE)

@S('30.3', 'bureau', '3-4', '1 MOIS · À LA MAIN')
def _(c):
    c.rect(10, 28, 92, 116, GRISF)
    for j in range(5):
        y = 38 + j * 16; c.rect(16, y, 86, y + 10, NOIR)
        for x in (24, 40): c.rect(x, y + 3, x + 5, y + 7, (70, 40, 40), None)
    c.line([(92, 60), (108, 82), (104, 108)], ROUGE, 3); c.rect(100, 108, 112, 116, ARGENT)
    c.perso(136, 142, 60, ORANGE, 'tendg'); c.perso(192, 142, 58, GRIS, 'montre', chev=BLANC); c.feuille(200, 100, 22, 28)
    c.calendrier(166, 20, '1', 'MOIS', 46)
    for x in (246, 296): c.d.ellipse([x - 16, 108, x + 16, 140], outline=NOIR, width=3)
    c.line([(246, 124), (264, 102), (288, 102), (270, 124), (246, 124)], ROUGE, 3); c.line([(288, 102), (296, 124)], ROUGE, 3)
    c.perso(268, 112, 54, BLEU, 'porte'); c.rect(240, 66, 256, 78, BLANC); c.line([(240, 66), (248, 73), (256, 66)], NOIR)
    c.t('MESSAGER', 276, 24, 8, NOIR, BLANC)

@S('30.4', 'aube', '5', 'ON PUBLIE TOUT')
def _(c):
    for x, w, h in [(6, 32, 62), (42, 28, 44), (250, 30, 56), (284, 32, 76)]: c.bat(x, 112, w, h, (80, 70, 100), .85)
    c.poly([(86, 58), (158, 72), (158, 138), (86, 124)], BLANC); c.poly([(234, 58), (162, 72), (162, 138), (234, 124)], BLANC)
    c.line([(160, 70), (160, 140)], BORDEAUX, 4)
    for j in range(6): c.line([(94, 72 + j * 9), (150, 83 + j * 9)], GRIS, 2); c.line([(170, 83 + j * 9), (226, 72 + j * 9)], GRIS, 2)
    c.t('RAPPORT PUBLIC', 160, 40, 12, NOIR, JAUNE)

# ===== 31 Sommet 2037
@S('31.1', 'salle', '1', '2037 · SOMMET MONDIAL DE L\'IA')
def _(c):
    for i, f in enumerate(['france', 'usa', 'chine', 'inde', 'bresil', 'nigeria', 'japon', 'ue']): c.drapeau(f, 8 + i * 39, 24, 30)
    for x in (40, 82, 124, 196, 238, 280): c.perso(x, 112, 44, [BLEUF, GRISF, BORDEAUX, VERTF][x % 4], 'debout')
    c.ell(18, 90, 302, 146, BRUN); c.ell(52, 100, 268, 134, (150, 104, 70))
    c.robot(160, 130, 56)

@S('31.2', 'sombre', '2', 'ARRÊT HUMAIN · INCIDENTS PARTAGÉS · CONTRÔLES')
def _(c):
    c.ell(24, 90, 136, 134, GRIS); c.ell(40, 74, 120, 116, ROUGE); c.ell(40, 66, 120, 104, (230, 70, 70)); c.t('STOP', 80, 85, 16, BLANC)
    c.line([(80, 0), (80, 36)], BLEUF, 22); c.rect(64, 36, 96, 60, PEAUX[2])
    for i in range(4): c.rect(63 + i * 9, 56, 70 + i * 9, 76 - (i in (0, 3)) * 5, PEAUX[2])
    for i, (t, col) in enumerate([('1 · ARRÊT HUMAIN', ROUGE), ('2 · INCIDENTS PARTAGÉS', BLEUF), ('3 · CONTRÔLES', VERTF)]):
        y = 30 + i * 36; c.rect(154, y, 312, y + 28, col, OR); c.t(t, 233, y + 14, 10, BLANC)

@S('31.3', 'jour', '3', 'VÉRIFIER ENSEMBLE')
def _(c):
    c.rect(0, 104, 170, 148, GRIS, None); c.rect(170, 112, 320, 148, (40, 92, 140), None)
    c.rect(20, 40, 70, 130, GRISF)
    for j in range(5): y = 48 + j * 15; c.rect(26, y, 64, y + 9, NOIR); c.rect(30, y + 3, 35, y + 6, VERT, None); c.rect(40, y + 3, 45, y + 6, VERT, None)
    c.perso(100, 138, 56, BLEUF, 'tendg'); c.perso(138, 138, 56, VERTF, 'porte'); c.feuille(130, 96, 18, 22); c.coche(46, 30)
    c.bateau(190, 114, 62, None, True); c.bateau(262, 96, 48, None, True); c.fleche(200, 70, 300, 56, BLANC, 2)
    c.t('LES CARGOS REPARTENT', 244, 136, 8, NOIR, BLANC)

@S('31.4', 'aube', '4-5', 'LA RENAISSANCE')
def _(c):
    c.s('soleil', 160, 104, .72); c.rect(0, 104, 320, 148, (86, 140, 80), None)
    drone(c, 64, 42, 1.6, BLANC); c.line([(64, 50), (64, 72)], NOIR); c.rect(52, 72, 76, 90, BLANC); c.rect(61, 74, 67, 88, VERT, None); c.rect(56, 78, 72, 84, VERT, None)
    c.perso(40, 142, 34, ORANGE, 'leve'); c.t('SECOURS', 84, 136, 8, NOIR, BLANC)
    c.robot(232, 138, 54); potager(c, 252, 316, 128); c.line([(246, 112), (266, 124)], BRUN, 3)
    c.perso(130, 144, 30, VIOLET, 'leve'); c.perso(188, 144, 32, ROSE, 'leve', long=True)

# ===== 32 Paix 2038
@S('32.1', 'clair', '1', '2038 · ACCORD DE PAIX')
def _(c):
    c.drapeau('israel', 26, 24, 50); c.drapeau('palestine', 244, 24, 50)
    c.perso(74, 134, 60, BLEUF, 'tend'); c.perso(246, 134, 60, VERTF, 'tendg'); c.table(52, 268, 112, 146)
    c.rect(102, 80, 146, 112, (110, 70, 40)); c.rect(106, 84, 109, 108, OR, None); c.t('2027', 128, 96, 10, OR); c.ell(132, 100, 146, 111, (150, 104, 70), None)
    c.feuille(176, 80, 40, 32); c.line([(182, 104), (206, 100)], BLEUF); c.ell(204, 100, 212, 108, ROUGE)
    c.s('colombe', 160, 66, .5)

@S('32.2', 'jour', '2-3', 'VISIBLE ET VÉRIFIABLE')
def _(c):
    for i, (t, col) in enumerate([('EAU', CYAN), ('ÉNERGIE', JAUNE), ('SANTÉ', VERT)]):
        x = 16 + i * 52; c.rect(x, 28, x + 44, 74, BLANC)
        if i == 0: c.poly([(x + 22, 34), (x + 12, 52), (x + 15, 61), (x + 29, 61), (x + 32, 52)], col)
        if i == 1: c.poly([(x + 24, 32), (x + 12, 50), (x + 21, 50), (x + 18, 64), (x + 34, 44), (x + 25, 44), (x + 30, 32)], col)
        if i == 2: c.rect(x + 18, 36, x + 26, 62, col, None); c.rect(x + 9, 45, x + 35, 53, col, None)
        c.t(t, x + 22, 82, 8, NOIR, col)
    c.ell(212, 22, 268, 78, ARGENT); c.t('?', 240, 40, 16, NOIR)
    for x, y, col in [(228, 56, ROUGE), (240, 60, BLEU), (252, 54, VERT)]: c.ell(x - 5, y - 5, x + 5, y + 5, col)
    c.t('TIRAGE AU SORT', 242, 88, 8, NOIR, BLANC)
    for x, col in [(188, ORANGE), (294, VIOLET)]: c.perso(x, 96, 42, col, 'montre' if x < 240 else 'debout')
    c.perso(100, 142, 40, ROSE, 'tend', long=True); c.perso(160, 142, 40, BLEU, 'tendg')
    c.rect(56, 94, 92, 110, BLANC); c.t('SALAM', 74, 102, 8, NOIR); c.rect(170, 94, 210, 110, BLANC); c.t('SHALOM', 190, 102, 8, NOIR)

@S('32.3', 'aube', '4', 'SHALOM · SALAM')
def _(c):
    c.perso(88, 146, 100, VIOLET, 'tend', PEAUX[1], ARGENT, True); c.perso(232, 146, 100, VERTF, 'tendg', PEAUX[2], ARGENT, True)
    for x, sky in [(124, CYAN), (172, JAUNE)]:
        c.rect(x, 72, x + 26, 104, BLANC); c.rect(x + 3, 75, x + 23, 96, sky); c.ell(x + 9, 79, x + 17, 87, PEAUX[1]); c.rect(x + 7, 87, x + 19, 96, GRISF)
    c.coeur(160, 42, 15)

@S('32.4', 'musee', '5', 'SE SOUVENIR SANS RECOMMENCER')
def _(c):
    c.rect(100, 104, 220, 122, BRUN); c.rect(112, 122, 208, 144, (96, 62, 40))
    c.poly([(120, 84), (158, 92), (158, 102), (120, 96)], BLANC); c.poly([(200, 84), (162, 92), (162, 102), (200, 96)], BLANC); c.line([(160, 90), (160, 104)], BORDEAUX, 3)
    for j in range(2): c.line([(126, 88 + j * 5), (152, 94 + j * 5)], GRIS); c.line([(168, 94 + j * 5), (194, 88 + j * 5)], GRIS)
    c.d.rectangle([100, 40, 220, 104], outline=CYAN, width=2); c.line([(110, 70), (132, 48)], BLANC); c.line([(112, 82), (142, 52)], BLANC)
    c.perso(52, 142, 58, BLEU, 'debout'); c.perso(272, 142, 36, ROSE, 'montre'); c.perso(246, 142, 58, VERT, 'debout', chev=BLANC)
