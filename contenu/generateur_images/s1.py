from lib import *

# ===== 1 Twitter
@S('1.1', 'bureau', '1', 'TWITTER · 21 MARS 2006 · 140')
def _(c):
    c.table(20, 300, 108, 146)
    c.tel(60, 34, 40, 74, (150, 190, 140))
    for j in range(3):
        for i in range(3): c.rect(66 + i * 10, 72 + j * 7, 72 + i * 10, 76 + j * 7, ARGENT)
    c.t('SMS...', 80, 52, 8, NOIR)
    c.bulle('Mon 1er message !', 178, 46, 10); c.bulle('140 max', 190, 82, 12, JAUNE)
    c.s('cafe', 246, 108, .34); c.drapeau('usa', 272, 28, 34, 12)

@S('1.2', 'jour', '2', '# MOT-DIÈSE · 2007')
def _(c):
    for x, w, h in [(0, 46, 70), (46, 38, 54), (250, 70, 80)]: c.bat(x, 120, w, h, GRISF)
    c.t('#', 160, 38, 46, BLEU)
    c.perso(112, 146, 66, ROUGE, 'tend'); c.tel(132, 98, 13, 21, CYAN)
    c.foule(120, 5, 160, 215, 30, 'leve'); c.flamme(186, 90, 7); c.fumee(190, 80, 4)
    c.perso(278, 146, 52, GRIS, 'porte'); c.rect(268, 118, 288, 130, NOIR); c.ell(264, 120, 272, 128, CYAN)
    c.t('PRESSE', 278, 78, 8, NOIR, BLANC)

@S('1.3', 'clair', '3', 'ENTRAIDE / RUMEURS')
def _(c):
    c.rect(0, 0, 158, 148, (86, 160, 120)); c.rect(162, 0, 320, 148, (150, 70, 80)); c.rect(158, 0, 162, 148, NOIR, None)
    c.perso(40, 142, 60, BLEU, 'tend'); c.perso(100, 142, 60, ORANGE, 'tendg'); c.coeur(70, 50, 16)
    c.bulle('Ici, de l\'aide !', 78, 24, 9)
    for k, (x, y, t) in enumerate([(200, 34, 'FAUX !'), (276, 30, 'il paraît...'), (224, 62, '?!'), (284, 66, 'FAUX !'), (196, 90, 'partagez'), (262, 96, 'il paraît...')]):
        c.bulle(t, x, y, 8, BLANC if k % 2 else JAUNE)
    c.foule(144, 6, 178, 302, 28)

@S('1.4', 'nuit', '4', 'TWITTER → X · 2023')
def _(c):
    c.s('globe', 160, 142, .8)
    c.panneau('TWITTER', 52, 62, 12, BLEU, BLANC, 78); c.croix(52, 62, 12, ROUGE, 3)
    c.fleche(56, 36, 240, 34)
    c.panneau('X', 262, 58, 26, NOIR, BLANC, 82)
    for x, y in [(104, 70), (216, 74), (112, 112), (214, 112), (160, 40)]: c.bulle('...', x, y, 9, CYAN)

# ===== 2 iPhone
@S('2.1', 'salle', '1', 'APPLE · iPHONE · 9 JANVIER 2007 · 3 EN 1')
def _(c):
    c.rect(28, 20, 292, 96, (14, 18, 34), OR)
    c.rect(42, 46, 66, 78, ARGENT); c.rect(46, 50, 62, 62, CYAN); c.ell(49, 65, 59, 75, GRIS)
    c.t('+', 78, 62, 16); c.rect(88, 48, 108, 80, GRIS); c.rect(92, 52, 104, 68, VERT)
    c.t('+', 121, 62, 16); c.ell(130, 48, 164, 80, BLANC); c.poly([(147, 52), (153, 64), (147, 62), (141, 64)], ROUGE); c.poly([(147, 76), (141, 64), (147, 66), (153, 64)], BLEU)
    c.fleche(172, 63, 200, 63); c.tel(214, 36, 30, 54, CYAN); c.t('iPHONE', 267, 62, 9)
    c.t('SAN FRANCISCO', 160, 31, 9, JAUNE)
    c.perso(104, 140, 56, (30, 30, 36), 'montre', dos=True); c.foule(150, 12, 140, 312, 22, 'leve'); c.drapeau('usa', 6, 22, 18, 40)

@S('2.2', 'bureau', '2', 'SANS CLAVIER NI STYLET')
def _(c):
    c.tel(96, 8, 76, 134, (96, 160, 214))
    c.rect(108, 40, 160, 90, CYAN); c.poly([(108, 90), (126, 60), (140, 78), (148, 70), (160, 90)], VERT); c.ell(146, 46, 156, 56, JAUNE)
    c.fleche(124, 76, 106, 92, BLANC); c.fleche(144, 54, 162, 36, BLANC)
    c.ell(100, 92, 112, 112, PEAUX[1]); c.ell(160, 18, 172, 38, PEAUX[1])
    c.poly([(26, 104), (66, 104), (60, 142), (32, 142)], GRIS)
    c.rect(24, 80, 68, 98, GRISF); [c.rect(28 + i * 7, 83 + j * 5, 33 + i * 7, 86 + j * 5, ARGENT, None) for i in range(6) for j in range(3)]
    c.line([(52, 66), (66, 104)], ARGENT, 3); c.croix(46, 60, 16)
    c.perso(238, 144, 54, ROSE, 'tendg'); c.bulle('Facile !', 258, 70)

@S('2.3', 'nuit', '3', '29 JUIN 2007 · APP STORE 2008')
def _(c):
    c.tel(134, 42, 52, 100, (30, 40, 80)); c.t('APP', 160, 66, 10); c.t('STORE', 160, 80, 10)
    for x, y, t, col in [(56, 42, 'CARTE', VERT), (50, 96, 'PHOTO', VIOLET), (266, 40, 'BANQUE', OR), (270, 94, 'JEU', ROUGE), (160, 18, 'TRAIN', BLEU)]:
        c.fleche(160 + (x - 160) * .22, 88 + (y - 88) * .28, 160 + (x - 160) * .66, 88 + (y - 88) * .74, ARGENT, 2)
        c.rect(x - 17, y - 14, x + 17, y + 14, col); c.t(t, x, y + 22 if y > 20 else y, 8, BLANC, NOIR)
    c.line([(44, 36), (68, 50)], BLANC, 2); c.ell(60, 32, 68, 40, ROUGE)
    c.ell(42, 88, 58, 104, NOIR, BLANC); c.t('€', 266, 40, 18, NOIR); c.t('×', 270, 94, 20)
    c.drapeau('usa', 92, 118, 28, 8); c.drapeau('france', 204, 118, 28, 8)

@S('2.4', 'mer', '4-5', 'ANDROID · RENDEZ-VOUS EN 2029')
def _(c):
    c.monde(14, 14, 1.0)
    for x, y in [(52, 36), (88, 92), (160, 34), (166, 78), (218, 40), (268, 106), (246, 54), (100, 58)]: c.tel(x, y, 10, 17, CYAN)
    c.t('ANDROID', 130, 130, 14, NOIR, VERT)
    c.rect(236, 118, 306, 146, GRIS); [c.poly([(236 + i * 23, 118), (259 + i * 23, 106), (259 + i * 23, 118)], GRISF) for i in range(3)]
    c.t('PUCES', 271, 132, 9, NOIR, BLANC)
    c.poly([(222, 88), (238, 114), (206, 114)], JAUNE); c.t('!', 222, 106, 13, NOIR)

# ===== 3 Nuit de l'Info
@S('3.1', 'nuit', '1', '1re NUIT DE L\'INFO · 2007')
def _(c):
    c.france(88, 18, 1.35)
    a, b = (200, 52), (193, 128)
    pts = [(a[0] + (b[0] - a[0]) * t / 20 + 22 * math.sin(math.pi * t / 20), a[1] + (b[1] - a[1]) * t / 20) for t in range(21)]
    c.line(pts, JAUNE, 3)
    for p in (a, b): c.ell(p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5, ROUGE, BLANC)
    c.t('MULHOUSE', 262, 45, 10, NOIR, BLANC); c.t('SOPHIA ANTIPOLIS', 262, 128, 9, NOIR, BLANC)
    c.s('ordinateur', 44, 140, .6); c.s('ampoule', 40, 70, .4)

@S('3.2', 'salle', '2', '202 ÉTUDIANTS · 03:00')
def _(c):
    c.rect(18, 22, 112, 80, (220, 214, 196))
    for i in range(14): x, y = 24 + (i % 5) * 17, 27 + (i // 5) * 17; c.rect(x, y, x + 12, y + 12, [JAUNE, ROSE, CYAN, VERT][c.r.randrange(4)])
    c.rect(136, 20, 190, 44, NOIR); c.t('03:00', 163, 32, 14, ROUGE)
    for x, col, p in [(52, ROUGE, 'porte'), (112, BLEU, 'porte'), (176, VERT, 'leve'), (240, VIOLET, 'porte'), (292, ORANGE, 'debout')]: c.perso(x, 130, 56, col, p)
    c.table(20, 306, 106, 146)
    for x in (40, 100, 160, 228): c.rect(x, 88, x + 30, 106, GRISF); c.rect(x + 3, 91, x + 27, 103, CYAN)
    c.s('cafe', 276, 106, .26)

@S('3.3', 'nuit', '3', 'MULTI-SITES · BÉNÉVOLES · CAFÉ')
def _(c):
    c.france(10, 8, 1.4, (46, 66, 110))
    for x, y in [(60, 34), (112, 54), (36, 66), (86, 90), (50, 112), (120, 108)]:
        c.bat(x, y + 20, 22, 18, BRONZE, 1, BORDEAUX)
    c.s('cafe', 246, 146, 1.15)
    c.perso(176, 144, 52, VERT, 'tend'); c.perso(305, 144, 48, ORANGE, 'tendg'); c.t('STAFF', 176, 84, 8, NOIR, BLANC)

@S('3.4', 'salle', '4-5', '2019 : 4 000+ · 110 ÉCOLES · 20e ÉDITION 2026')
def _(c):
    c.panneau('4 000+ PARTICIPANTS', 120, 26, 12, JAUNE); c.panneau('110 ÉCOLES', 120, 46, 10)
    for y, h in [(78, 22), (96, 24), (118, 26)]:
        c.foule(y, 15, 8, 216, h)
        c.rect(0, y - 8, 224, y - 3, BRUN)
    c.rect(238, 108, 312, 140, GRISF); c.ell(246, 88, 304, 120, BORDEAUX); c.ell(246, 80, 304, 108, ROUGE); c.t('DÉPLOYER', 275, 94, 9)
    c.rect(238, 36, 256, 74, CYAN); c.rect(242, 28, 252, 36, BLEU); c.rect(238, 48, 256, 58, BLANC); c.t('EAU', 247, 53, 7, BLEU)

# ===== 4 Pékin
def pagode(c, x, base):
    for k in range(3):
        y = base - 18 - k * 20; w = 30 - k * 6
        c.rect(x - w + 8, y, x + w - 8, y + 18, ROUGE); c.poly([(x - w - 4, y + 2), (x - w + 8, y - 6), (x + w - 8, y - 6), (x + w + 4, y + 2)], OR)

@S('4.1', 'dojo', '1', 'JO PÉKIN 2008 · TEDDY RINER · 19 ANS · +100 KG')
def _(c):
    c.rect(14, 20, 92, 104, (120, 180, 220)); pagode(c, 53, 104)
    c.tatami(114); c.judoka(172, 140, 98); c.nom('TEDDY RINER', 172, 32)
    c.drapeau('chine', 246, 22, 42); c.drapeau('france', 246, 60, 42)

@S('4.2', 'sombre', '2', '1/4 DE FINALE · DÉFAITE')
def _(c):
    c.gradins(52, 106); c.tatami(106)
    c.rect(62, 8, 258, 46, NOIR, OR)
    c.drapeau('france', 70, 14, 26); c.t('RINER', 120, 22, 9); c.drapeau('ouzbek', 224, 14, 26); c.t('TANGRIEV', 192, 36, 9)
    c.t('1/4', 160, 22, 12, ROUGE)
    c.judoka(138, 134, 56, BLANC, 'genou'); c.judoka(184, 138, 74, BLEU, 'saisieG')

@S('4.3', 'salle', '3', 'REPÊCHAGES · BRONZE')
def _(c):
    c.gradins(18, 80)
    c.podium(130, 146, 52)
    c.judoka(182, 130, 76, BLANC, 'leve'); c.medaille(182, 98, 8, BRONZE)
    c.perso(130, 112, 54, GRIS); c.perso(78, 122, 54, GRIS)
    c.drapeau('france', 248, 86, 46, 20); c.nom('TEDDY RINER', 260, 134)

@S('4.4', 'clair', '4-5', 'SE RELEVER · LONDRES 2012 →')
def _(c):
    for i in range(5): c.rect(6 + i * 26, 22, 30 + i * 26, 100, (96, 116, 140)); c.rect(24 + i * 26, 56, 26 + i * 26, 66, ARGENT)
    c.rect(10, 112, 140, 120, BRUN); c.rect(18, 120, 24, 142, BRUN); c.rect(124, 120, 130, 142, BRUN)
    c.judoka(78, 142, 78, BLANC, 'genou'); c.medaille(110, 100, 11, BRONZE)
    c.rect(206, 14, 302, 144, BRUN); c.rect(214, 22, 294, 144, (240, 190, 130))
    c.rect(244, 44, 266, 144, (170, 130, 70)); c.ell(246, 52, 264, 70, BLANC); c.line([(255, 61), (255, 54)], NOIR); c.line([(255, 61), (260, 61)], NOIR)
    c.poly([(242, 44), (255, 26), (268, 44)], (80, 100, 90)); c.t('LONDRES', 254, 132, 9, NOIR, BLANC)
    c.fleche(150, 76, 196, 76)

# ===== 5 Fukushima
@S('5.1', 'mer', '1', '11 MARS 2011 · SÉISME M9')
def _(c):
    c.japon(24, 16, 1.18)
    cx, cy = 150, 56
    for k in (8, 17, 27): c.d.ellipse([cx - k, cy - k, cx + k, cy + k], outline=ROUGE, width=2)
    c.etoile(cx, cy, 7, JAUNE)
    c.s('vague', 244, 146, .96); c.rect(176, 108, 192, 148, GRIS); c.t('DIGUE', 184, 102, 8, NOIR, BLANC)
    c.drapeau('japon', 268, 24, 38)

@S('5.2', 'gris', '2', 'FUKUSHIMA DAIICHI · NIVEAU 7')
def _(c):
    for x in (24, 70, 116):
        c.rect(x, 62, x + 38, 118, (190, 200, 210)); c.rect(x + 6, 72, x + 32, 80, BLEU)
    c.poly([(70, 62), (76, 54), (84, 66), (94, 52), (108, 62)], GRISF); c.fumee(84, 52, 6)
    c.s('vague', 36, 150, .5)
    c.ell(186, 24, 230, 68, JAUNE)
    for a in (-90, 30, 150): c.d.pieslice([191, 29, 225, 63], a - 30, a + 30, fill=NOIR)
    c.ell(203, 41, 213, 51, JAUNE); c.ell(205, 43, 211, 49, NOIR)
    for x, h, col in [(236, 48, BLEU), (264, 36, ROSE), (290, 46, VERT)]: c.perso(x, 140, h, col, 'tend'); c.valise(x + 5, 138, BRUN, 12)
    c.fleche(240, 82, 306, 82)

@S('5.3', 'clair', '3', 'ENTRAIDE · JAPON')
def _(c):
    c.rect(188, 16, 306, 76, (150, 190, 220))
    c.line([(206, 76), (206, 24)], OR, 4); c.line([(194, 28), (270, 28)], OR, 4); c.line([(258, 28), (258, 48)], NOIR); c.rect(250, 48, 266, 58, GRIS)
    c.maison(272, 76, 22, 18, BLEU)
    for x in (16, 62, 108): c.rect(x, 126, x + 38, 144, BLEUF); c.rect(x + 2, 122, x + 14, 128, BLANC)
    c.perso(52, 116, 46, ROSE, 'assis'); c.perso(112, 118, 54, VERT, 'tend'); c.rect(126, 80, 146, 94, ROUGE)
    c.perso(172, 140, 58, ORANGE, 'tendg')
    c.perso(232, 142, 62, ROUGE, 'debout'); c.ell(224, 76, 240, 86, JAUNE); c.t('POMPIERS', 262, 96, 8, NOIR, BLANC)
    c.drapeau('japon', 40, 22, 40)

@S('5.4', 'jour', '4-5', 'SORTIR OU RENFORCER ?')
def _(c):
    c.s('globe', 52, 108, .66); c.s('centrale', 262, 118, .72)
    c.line([(160, 24), (160, 112)], BRUN, 5)
    c.poly([(94, 34), (108, 22), (160, 22), (160, 46), (108, 46)], BLANC); c.t('SORTIR', 133, 34, 10, NOIR)
    c.poly([(226, 58), (210, 46), (160, 46), (160, 72), (208, 72)], JAUNE); c.t('RENFORCER', 188, 59, 9, NOIR)
    c.s('carnet', 160, 156, .56)

# ===== 6 Higgs
@S('6.1', 'salle', '1', 'CERN · GENÈVE · 4 JUILLET 2012 · ATLAS + CMS')
def _(c):
    c.ecran(70, 14, 250, 76, BLANC, False)
    pts = [(78, 30), (96, 40), (114, 47), (132, 52), (146, 56), (156, 54), (164, 36), (172, 56), (190, 63), (216, 67), (242, 69)]
    c.line(pts, ROUGE, 2); c.fleche(194, 28, 172, 36, BLEU, 2); c.t('ICI !', 210, 25, 10, BLEU)
    c.t('ATLAS', 102, 66, 9, NOIR); c.t('CMS', 222, 52, 9, NOIR)
    c.foule(104, 16, 12, 308, 24, 'debout'); c.foule(126, 14, 22, 298, 28); c.foule(148, 12, 12, 308, 30, 'leve')
    c.drapeau('suisse', 22, 24, 36)

@S('6.2', 'bureau', '2', '1964 · BROUT · ENGLERT · HIGGS')
def _(c):
    c.rect(14, 18, 306, 118, (30, 70, 52), BRUN)
    for y in range(44, 110, 13): c.line([(22, y), (298, y + (0))], (90, 150, 120))
    for x in range(30, 300, 22): c.line([(x, 44), (x - 8, 110)], (90, 150, 120))
    c.ell(64, 58, 104, 98, VIOLET); c.t('LOURDE', 84, 34, 9); c.line([(34, 74), (60, 74)], BLANC, 2); c.line([(40, 84), (60, 84)], BLANC, 2)
    c.ell(236, 64, 250, 78, JAUNE); c.t('LÉGÈRE', 240, 34, 9)
    for y in (66, 71, 76): c.line([(160, y), (230, y)], JAUNE)
    c.t('CHAMP DE HIGGS', 160, 108, 9, CYAN)
    c.perso(30, 146, 52, GRIS, 'montre')

@S('6.3', 'jour', '3', 'LHC · 27 KM')
def _(c):
    c.poly([(0, 62), (54, 18), (100, 62)], GRISF); c.poly([(60, 62), (130, 24), (196, 62)], GRIS); c.poly([(112, 34), (130, 24), (148, 34), (130, 38)], BLANC)
    c.maison(228, 62, 20, 14, ROUGE); c.s('arbre', 282, 64, .3)
    c.rect(0, 60, 320, 148, BRUN, None); c.line([(0, 60), (320, 60)], VERTF, 3)
    c.d.ellipse([30, 72, 290, 142], outline=ARGENT, width=9); c.d.ellipse([30, 72, 290, 142], outline=BLEU, width=3)
    c.fleche(66, 133, 136, 141, JAUNE); c.fleche(254, 133, 184, 141, ROSE)
    for k in range(18): a = k * .35; l = c.r.randint(10, 24); c.line([(160, 140), (160 + l * math.cos(a + 3.1), 140 + l * math.sin(a + 3.1))], c.r.choice([JAUNE, CYAN, ROSE, BLANC]))
    c.etoile(160, 139, 9, BLANC); c.t('27 km', 160, 92, 12, BLANC, NOIR)

@S('6.4', 'nuit', '4-5', 'NOBEL 2013 · MATIÈRE NOIRE ?')
def _(c):
    c.medaille(58, 74, 24, OR); c.medaille(128, 74, 24, OR)
    c.drapeau('belgique', 38, 110, 40); c.t('ENGLERT', 58, 142, 9); c.drapeau('uk', 108, 110, 40); c.t('HIGGS', 128, 142, 9)
    for _i in range(70):
        x, y = c.r.gauss(248, 26), c.r.gauss(74, 22); k = c.r.randint(5, 12); c.ell(x - k, y - k, x + k, y + k, c.r.choice([(30, 14, 50), (50, 24, 76), (18, 10, 34)]), None)
    c.t('?', 248, 74, 44, VIOLET)

# ===== 7 Londres
def bigben(c, x, base):
    c.rect(x - 13, base - 80, x + 13, base, (176, 138, 78)); c.ell(x - 10, base - 74, x + 10, base - 54, BLANC)
    c.line([(x, base - 64), (x, base - 71)], NOIR); c.line([(x, base - 64), (x + 6, base - 64)], NOIR)
    c.poly([(x - 15, base - 80), (x, base - 108), (x + 15, base - 80)], (80, 104, 92))
    for y in range(base - 46, base - 4, 9): c.line([(x - 8, y), (x + 8, y)], BRUN)
def pont(c, x, base):
    for dx in (0, 52):
        c.rect(x + dx, base - 58, x + dx + 18, base, (190, 180, 160)); c.poly([(x + dx - 2, base - 58), (x + dx + 9, base - 74), (x + dx + 20, base - 58)], BLEUF)
    c.rect(x + 18, base - 48, x + 52, base - 42, BLEU); c.rect(x - 14, base - 18, x + 84, base - 12, BLEU); c.line([(x - 14, base - 18), (x, base - 52)], BLEU, 2); c.line([(x + 84, base - 18), (x + 70, base - 52)], BLEU, 2)

@S('7.1', 'jour', '1', 'JO LONDRES 2012 · TEDDY RINER · FAVORI')
def _(c):
    bigben(c, 44, 120); pont(c, 220, 120)
    c.judoka(160, 144, 94); c.nom('TEDDY RINER', 160, 40)
    c.drapeau('uk', 80, 24, 34, 70); c.drapeau('france', 206, 24, 34, 18)
    c.fleche(226, 84, 190, 84); c.t('FAVORI', 250, 84, 10, NOIR, JAUNE)

@S('7.2', 'dojo', '2', '2,04 M · TECHNIQUE · PATIENCE')
def _(c):
    c.tatami(112); c.duel(150, 144, 108, BLANC, BLEU)
    c.d.ellipse([132, 62, 172, 100], outline=ROUGE, width=2); c.t('SAISIE', 152, 24, 9, BLANC, ROUGE); c.fleche(152, 32, 152, 60, ROUGE, 2)
    c.rect(54, 30, 68, 144, JAUNE)
    for y in range(34, 142, 6): c.line([(54, y), (59 if y % 12 else 63, y)], NOIR)
    c.t('2,04 m', 34, 38, 9, NOIR, BLANC); c.nom('RINER', 96, 24)

@S('7.3', 'sombre', '3', 'FINALE +100 KG · OR · 23 ANS')
def _(c):
    c.gradins(46, 108); c.tatami(108)
    c.rect(56, 6, 264, 40, NOIR, OR); c.drapeau('france', 64, 12, 28); c.t('RINER', 118, 23, 10, JAUNE); c.t('-', 160, 23, 10); c.t('MIKHAYLIN', 200, 23, 10); c.drapeau('russie', 230, 12, 28)
    c.judoka(138, 144, 88, BLANC, 'leve'); c.medaille(138, 98, 12, OR)
    c.judoka(226, 142, 60, BLEU, 'genou')
    for _i in range(50): x, y = c.r.randrange(320), c.r.randrange(46, 110); c.rect(x, y, x + 2, y + 3, c.r.choice([JAUNE, ROUGE, BLANC, CYAN]), None)

@S('7.4', 'dojo', '4-5', '154 COMBATS INVAINCU · 2010-2020')
def _(c):
    c.rect(96, 12, 224, 66, NOIR, OR); c.t('154', 160, 32, 28, JAUNE); c.t('COMBATS INVAINCU', 160, 56, 9)
    c.rect(20, 18, 70, 80, BLEUF); c.judoka(45, 76, 52); c.t('RINER', 45, 88, 8, NOIR, JAUNE)
    c.tatami(112)
    for x, g in [(52, BLANC), (116, BLANC), (182, BLANC), (252, BLANC)]:
        c.judoka(x, 142, 48 + c.r.randint(-3, 3), g, 'debout', BLANC)
        c.rect(x - 9, 124, x + 9, 127, BLANC)

# ===== 8 CRISPR
@S('8.1', 'labo', '1', 'CRISPR-Cas9 · 2012 · CHARPENTIER · DOUDNA')
def _(c):
    c.s('adn', 160, 112, .96); c.s('ciseaux', 160, 100, .52)
    c.table(30, 290, 112, 146, ARGENT)
    c.perso(78, 138, 82, BLANC, 'tend', PEAUX[0], long=True); c.perso(242, 138, 82, BLANC, 'tendg', PEAUX[0], (190, 140, 70), True)
    c.drapeau('france', 20, 28, 34); c.drapeau('usa', 266, 28, 34); c.s('fiole', 34, 112, .28); c.s('fiole', 286, 112, .28)

@S('8.2', 'labo', '2', 'ARN GUIDE → Cas9')
def _(c):
    c.ell(8, 22, 142, 138, (150, 210, 130)); c.t('BACTÉRIE', 74, 36, 9, NOIR)
    c.s('virus', 98, 96, .4); c.s('ciseaux', 52, 112, .52); c.croix(98, 76, 8)
    c.fleche(148, 80, 168, 80)
    c.rect(176, 100, 312, 106, BLEU); c.rect(176, 122, 312, 128, ROUGE)
    for x in range(180, 310, 9): c.line([(x, 106), (x, 122)], JAUNE if 226 <= x <= 262 else ARGENT, 3)
    c.ell(212, 40, 276, 92, VIOLET); c.t('Cas9', 244, 60, 11)
    c.line([(228, 78), (234, 90), (244, 84), (254, 92), (260, 100)], VERT, 3)
    c.t('ARN GUIDE', 214, 28, 9, NOIR, BLANC); c.fleche(222, 36, 234, 82, VERT, 2); c.t('CIBLE', 244, 140, 9, NOIR, JAUNE)

@S('8.3', 'clair', '3', 'NOBEL DE CHIMIE 2020 · 1er TRAITEMENT 2023')
def _(c):
    for i, (t, col) in enumerate([('GÈNES', BLEUF), ('PLANTES', VERTF), ('SANG', BORDEAUX)]):
        x = 12 + i * 102; c.rect(x, 52, x + 92, 134, col, OR); c.t(t, x + 46, 142, 9, NOIR, BLANC)
    c.s('adn', 58, 130, .74); c.s('pousse', 160, 130, .72)
    c.rect(238, 64, 286, 114, ROUGE, BLANC); c.rect(252, 56, 272, 64, BLANC); c.line([(262, 114), (262, 130)], ROUGE, 3); c.rect(246, 78, 278, 96, BLANC); c.t('A+', 262, 87, 10, ROUGE)
    c.medaille(160, 30, 15, OR, False); c.t('2020', 108, 30, 12, NOIR, JAUNE); c.t('2023', 214, 30, 12, NOIR, JAUNE)

@S('8.4', 'sombre', '4', 'OÙ S\'ARRÊTER ? → 2046')
def _(c):
    c.line([(160, 28), (160, 134)], OR, 5); c.rect(130, 134, 190, 144, OR); c.line([(60, 40), (260, 40)], OR, 4)
    for x in (60, 260): c.line([(x - 34, 104), (x, 40), (x + 34, 104)], ARGENT); c.d.pieslice([x - 40, 86, x + 40, 126], 0, 180, fill=ARGENT, outline=NOIR)
    c.ell(36, 66, 84, 108, ROSE); c.ell(50, 78, 68, 94, VIOLET); c.t('CELLULE D\'UN MALADE', 62, 138, 8, NOIR, BLANC)
    c.ell(236, 64, 286, 108, (250, 214, 200))
    for x, y in [(252, 80), (268, 78), (260, 92), (246, 94), (274, 94)]: c.ell(x - 8, y - 8, x + 8, y + 8, ROSE)
    c.t('EMBRYON', 262, 138, 8, NOIR, BLANC)
    c.poly([(148, 58), (172, 58), (188, 74), (188, 96), (172, 112), (148, 112), (132, 96), (132, 74)], ROUGE, BLANC); c.t('STOP', 160, 85, 14)
