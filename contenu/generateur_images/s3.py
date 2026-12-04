from lib import *
from s2 import fuji, avion

def soignant(c, x, base, h, col=CYAN):
    c.perso(x, base, h, col, 'debout', long=True); c.rect(x - 5, base - int(h * .55), x + 5, base - int(h * .55) + 3, VERT, None); c.rect(x - 2, base - int(h * .55) - 4, x + 2, base - int(h * .55) + 7, VERT, None)

# ===== 19 Négociations 2027
@S('19.1', 'clair', '1-2', 'PRINTEMPS 2027 · NÉGOCIATIONS')
def _(c):
    c.drapeau('israel', 28, 24, 50); c.drapeau('palestine', 242, 24, 50)
    for x, col, p, d in [(36, BLEUF, 'tend', False), (72, GRISF, 'assis', False), (250, VERTF, 'assis', False), (286, BORDEAUX, 'tendg', False)]: c.perso(x, 134, 58, col, p)
    c.table(18, 304, 110, 146)
    c.poly([(106, 84), (96, 98), (96, 103), (101, 108), (111, 108), (116, 103), (116, 98)], CYAN); c.t('EAU', 106, 120, 8, BLANC)
    c.poly([(163, 76), (150, 96), (160, 96), (156, 110), (174, 88), (164, 88), (170, 76)], JAUNE); c.t('ÉLEC.', 162, 120, 8, BLANC)
    c.rect(200, 86, 232, 110, BLANC); c.rect(213, 90, 219, 106, VERT, None); c.rect(208, 95, 224, 101, VERT, None); c.t('HÔPITAL', 216, 120, 8, BLANC)

@S('19.2', 'sombre', '3', 'LOIN DES CAMÉRAS')
def _(c):
    for x0, x1 in [(0, 56), (264, 320)]:
        for i, x in enumerate(range(x0, x1, 8)): c.rect(x, 0, x + 8, 124, BORDEAUX if i % 2 else ROUGE, None)
    c.rect(116, 18, 204, 74, (30, 40, 74), BRUN); c.line([(160, 18), (160, 74)], BRUN, 2)
    c.foule(74, 5, 120, 202, 20, 'debout')
    for x, t in [(130, 'PAIX'), (186, 'ÉCOUTEZ')]: c.line([(x, 56), (x, 44)], BRUN, 2); c.t(t, x, 38, 7, NOIR, BLANC)
    for x, col, p in [(70, BLEUF, 'tend'), (104, GRISF, 'assis'), (216, VERTF, 'assis'), (250, BORDEAUX, 'tendg')]: c.perso(x, 132, 54, col, p)
    c.table(48, 272, 108, 146)
    for x in (130, 160, 190): c.bougie(x, 108, 16)

@S('19.3', 'aube', '4-5', 'DÉCEMBRE 2027 · ÉTAPE PAR ÉTAPE')
def _(c):
    c.calendrier(18, 24, 'DÉC.', '2027', 56)
    for i, (t, col) in enumerate([('1', VERT), ('2', VERT), ('3', ARGENT), ('4', ARGENT)]):
        x = 108 + i * 50; c.rect(x, 62 - i * 12, x + 40, 70, col); c.t(t, x + 20, 66 - i * 6, 11, NOIR)
    c.fleche(104, 52, 292, 14, NOIR, 2)
    xs = [(34, CYAN, 62), (78, VIOLET, 62), (122, ORANGE, 62), (166, ROSE, 36), (204, BLEU, 62), (250, VERT, 38), (290, ROUGE, 62)]
    for x, col, h in xs: c.perso(x, 140, h, col, 'debout', long=col in (CYAN, ROSE))
    for (a, _c1, h1), (b, _c2, h2) in zip(xs, xs[1:]): c.line([(a + h1 * .14, 140 - h1 * .42), (b - h2 * .14, 140 - h2 * .42)], PEAUX[1], 3)
    c.t('SOIGNANTE', 28, 144, 7, NOIR, BLANC); c.t('ENSEIGNANTE', 92, 144, 7, NOIR, BLANC)

@S('19.4', 'musee', '6-7', 'EN PAUSE : 2029 → 2038 · RÉCIT IMAGINAIRE')
def _(c):
    c.rect(48, 92, 272, 102, BRUN); c.rect(60, 102, 68, 114, BRUN); c.rect(252, 102, 260, 114, BRUN)
    c.rect(86, 56, 132, 92, (110, 70, 40)); c.rect(90, 60, 93, 88, OR, None); c.t('2027', 112, 74, 10, OR)
    c.s('hourglass', 192, 94, .6); c.rect(224, 74, 262, 92, BLEUF); c.t('II', 243, 83, 13, BLANC)
    c.t('2029  ···  2038', 160, 28, 12, NOIR, JAUNE); c.perso(30, 142, 58, VERT, 'montre')

# ===== 20 Ministère IA
@S('20.1', 'jour', '1', '2027 · MINISTÈRE DE L\'IA')
def _(c):
    c.rect(40, 38, 230, 118, (226, 210, 180)); c.poly([(30, 38), (135, 12), (240, 38)], (206, 190, 160))
    for x in range(52, 228, 30): c.rect(x, 48, x + 16, 72, BLEUF)
    c.rect(116, 78, 154, 118, BRUN); c.t('MINISTÈRE DE L\'IA', 135, 33, 9, NOIR)
    c.drapeau('france', 248, 22, 48); c.robot(180, 142, 70); c.bulle('Bonjour !', 230, 70, 9)

@S('20.2', 'clair', '2', 'DÉVELOPPER · PROTÉGER · FORMER')
def _(c):
    for i, (t, col) in enumerate([('DÉVELOPPER', BLEUF), ('PROTÉGER', VERTF), ('FORMER', BORDEAUX)]):
        x = 6 + i * 105; c.rect(x, 20, x + 98, 142, (238, 232, 218)); c.rect(x, 20, x + 98, 38, col); c.t(t, x + 49, 29, 10, BLANC)
    c.ecran(18, 48, 94, 90, (20, 24, 40), False)
    for j, (w, col) in enumerate([(34, VERT), (50, CYAN), (24, ROSE), (44, JAUNE)]): c.line([(26 + (j % 2) * 8, 56 + j * 9), (26 + (j % 2) * 8 + w, 56 + j * 9)], col, 3)
    c.perso(56, 140, 48, BLEU, 'tend', dos=True)
    c.s('bouclier', 160, 130, .84)
    c.perso(238, 134, 34, ORANGE, 'leve'); c.perso(292, 134, 52, GRIS, 'montre', chev=BLANC)
    c.rect(222, 50, 304, 74, VERTF); c.t('1 + 1 = ?', 263, 62, 10, BLANC)

@S('20.3', 'bureau', '3', 'DÉBATS')
def _(c):
    c.rect(124, 20, 196, 78, ARGENT); c.ell(138, 26, 182, 66, BLANC); c.line([(160, 48), (176, 36)], ROUGE, 2); c.t('kWh', 160, 56, 8, NOIR); c.t('048 217', 160, 72, 8, JAUNE, NOIR)
    for x, col, nom, p in [(46, GRISF, 'ENTREPRISES', 'tend'), (160, VERT, 'ASSOCIATIONS', 'leve'), (276, VIOLET, 'ARTISTES', 'tendg')]:
        c.perso(x, 134, 60, col, 'tend' if p == 'leve' else p); c.t(nom, x, 142, 8, NOIR, BLANC)
    c.bulle('Et l\'énergie ?', 60, 42, 9); c.bulle('Et nos œuvres ?', 262, 42, 9)

@S('20.4', 'bureau', '4-5', 'RENDRE DES COMPTES · 2036 ?')
def _(c):
    c.table(40, 220, 108, 146)
    c.line([(128, 108), (128, 52)], OR, 4); c.line([(82, 54), (174, 54)], OR, 3)
    for x in (82, 174): c.line([(x, 54), (x - 18, 80)], ARGENT); c.line([(x, 54), (x + 18, 80)], ARGENT); c.d.pieslice([x - 20, 66, x + 20, 94], 0, 180, fill=ARGENT, outline=NOIR)
    c.feuille(74, 66, 16, 14, False); c.robot(175, 80, 30)
    c.calendrier(236, 20, '?', '2036', 54); c.perso(280, 142, 56, BLEUF, 'montre')

# ===== 21 Los Angeles 2028
def palmier(c, x, base, h):
    c.line([(x, base), (x + 4, base - h // 2), (x + 2, base - h)], BRUN, 5)
    for dx, dy in [(-24, 4), (-18, -12), (2, -17), (20, -11), (26, 6)]: c.poly([(x + 2, base - h), (x + 2 + dx // 2, base - h + dy - 5), (x + 2 + dx, base - h + dy + 4), (x + 2 + dx // 2, base - h + dy + 1)], VERT)

@S('21.1', 'soir', '1', 'JO LOS ANGELES 2028 · TEDDY RINER · 39 ANS')
def _(c):
    c.s('soleil', 266, 108, .46)
    for x, h in [(24, 72), (60, 54), (268, 62), (298, 80)]: palmier(c, x, 118, h)
    c.tatami(114); c.judoka(160, 142, 92); c.nom('TEDDY RINER', 160, 40)
    c.drapeau('usa', 84, 28, 38); c.drapeau('france', 200, 56, 38)

@S('21.2', 'dojo', '2', 'L\'EXPÉRIENCE')
def _(c):
    c.tatami(114)
    c.judoka(62, 142, 86); c.nom('RINER · 39', 62, 49)
    for i in range(5): c.judoka(140 + i * 38, 138 - i * 5, 64 - i * 5, BLEU)
    c.t('LA NOUVELLE GÉNÉRATION', 218, 52, 8, BLANC, BLEUF)
    c.rect(20, 24, 112, 38, NOIR, OR); c.rect(23, 27, 66, 35, ORANGE, None); c.t('ÉNERGIE', 134, 31, 8, NOIR, BLANC)

@S('21.3', 'sombre', '3', '4e OR INDIVIDUEL')
def _(c):
    c.gradins(40, 108); c.tatami(108)
    c.judoka(112, 144, 78, BLANC, 'leve')
    s = C('sombre', 5); s.im = Image.new('RGBA', (320, 180)); s.d = ImageDraw.Draw(s.im); s.judoka(160, 120, 60, BLEU, 'leve')
    c.im.alpha_composite(s.im.crop((110, 40, 210, 130)).rotate(100, resample=Image.NEAREST, expand=True), (128, 48)); c.d = ImageDraw.Draw(c.im); c.d.fontmode = '1'
    c.medaille(260, 66, 32, OR); c.t('4', 260, 66, 22, NOIR); c.t('IPPON !', 68, 28, 13, NOIR, JAUNE)

@S('21.4', 'salle', '4-6', 'MERCI · 2008 → 2028')
def _(c):
    c.gradins(52, 100)
    c.line([(24, 24), (296, 24)], OR, 3)
    for x, a, col in [(30, '2008', BRONZE), (82, '2012', OR), (134, '2016', OR), (186, '2020', BRONZE), (238, '2024', OR), (290, '2028', OR)]: c.ell(x - 6, 18, x + 6, 30, col); c.t(a, x, 40, 8, NOIR, BLANC)
    c.tatami(104); c.judoka(132, 144, 80, BLANC, 'genou')
    c.line([(186, 134), (212, 128), (230, 138), (252, 132)], NOIR, 5); c.nom('MERCI !', 132, 54)

# ===== 22 Fuji
@S('22.1', 'mer', '1', 'AUTOMNE 2028 · M8,5 · MONT FUJI')
def _(c):
    c.japon(46, -8, 1.38, VERT)
    for k in (14, 27, 40): c.d.ellipse([186 - k, 106 - k, 186 + k, 106 + k], outline=ROUGE, width=2)
    c.etoile(186, 106, 8, JAUNE)
    fuji(c, 122, 92, .42); c.fumee(122, 62, 4, GRIS); c.t('FUJI', 122, 100, 8, NOIR, BLANC)
    c.drapeau('japon', 262, 28, 42)
    for x, y in [(150, 130), (206, 62), (96, 128)]: c.ell(x - 4, y - 4, x + 4, y + 4, JAUNE); c.d.arc([x - 9, y - 9, x + 9, y + 9], 200, 340, fill=BLANC)
    c.t('CAPTEURS', 238, 134, 8, NOIR, BLANC)

@S('22.2', 'gris', '2', 'TOKYO SOUS LA CENDRE')
def _(c):
    fuji(c, 54, 96, .6); c.fumee(54, 52, 9, GRISF)
    for x, w, h in [(116, 26, 62), (146, 20, 84), (170, 34, 50), (252, 30, 72), (286, 28, 54)]: c.bat(x, 112, w, h, (96, 94, 100), .12)
    c.poly([(222, 112), (228, 52), (234, 112)], (150, 80, 70)); c.line([(224, 90), (232, 90)], NOIR)
    c.rect(0, 112, 320, 148, (118, 116, 120), None); c.s('train', 116, 142, .62); c.croix(116, 126, 16); c.t('TOKYO', 220, 130, 12, BLANC, NOIR)
    for _i in range(150): x, y = c.r.randrange(320), c.r.randrange(148); c.rect(x, y, x + 1, y + 1, ARGENT, None)

@S('22.3', 'gris', '3', 'ÉVACUATION')
def _(c):
    c.s('train', 56, 76, .72); c.t('TGV · SHINKANSEN', 62, 24, 8, NOIR, BLANC)
    for x, col, h in [(34, BLEU, 40), (66, ROSE, 36), (98, VERT, 42), (130, VIOLET, 38)]:
        c.perso(x, 142, h, col, 'porte'); c.d.pieslice([x - 8, 142 - h - 4, x + 8, 142 - h + 10], 180, 360, fill=JAUNE, outline=NOIR)
    c.tel(172, 40, 52, 96, (220, 232, 220)); c.line([(184, 118), (184, 96), (210, 96), (204, 66), (212, 58)], BLEU, 3); c.etoile(212, 58, 5, ROUGE); c.t('ITINÉRAIRE', 198, 50, 7, NOIR)
    c.perso(258, 142, 56, ORANGE, 'tend'); c.poly([(272, 98), (294, 86), (294, 116), (272, 106)], BLANC); c.t('PAR ICI !', 288, 66, 9, NOIR, JAUNE)

@S('22.4', 'jour', '4-5', 'LE PIRE ÉVITÉ')
def _(c):
    for x in (12, 76): c.poly([(x, 118), (x + 30, 76), (x + 60, 118)], ORANGE); c.poly([(x + 22, 118), (x + 30, 96), (x + 38, 118)], NOIR)
    c.perso(42, 144, 36, BLEU); c.perso(64, 144, 26, ROSE); c.perso(106, 144, 36, VERT, long=True); c.t('ABRIS', 74, 66, 9, NOIR, BLANC)
    c.line([(156, 118), (156, 32), (214, 32)], OR, 4); c.line([(204, 32), (204, 58)], NOIR); c.rect(190, 58, 218, 68, BRUN); c.maison(204, 118, 36, 28)
    c.fleche(232, 104, 262, 52, ROUGE, 3); c.forme([(268, 22), (292, 14), (312, 30), (298, 40), (304, 54), (284, 50), (272, 58), (264, 46), (276, 36)], VERTF); c.t('HOKKAIDO', 280, 68, 9, NOIR, BLANC)

# ===== 23 Taïwan
def usine(c, x, base, off=True):
    c.poly([(x, base), (x, base - 28), (x + 16, base - 40), (x + 16, base - 28), (x + 32, base - 40), (x + 32, base - 28), (x + 48, base - 40), (x + 48, base)], GRIS)
    c.rect(x + 6, base - 18, x + 18, base - 8, NOIR if off else JAUNE); c.rect(x + 28, base - 18, x + 40, base - 8, NOIR if off else JAUNE)

@S('23.1', 'mer', '1', '2029 · TAÏWAN ANNEXÉE')
def _(c):
    c.forme([(0, 0), (176, 0), (190, 26), (168, 40), (176, 66), (150, 96), (116, 104), (96, 128), (60, 118), (0, 126)], (196, 164, 104), BRUN)
    c.forme([(206, 92), (222, 82), (232, 94), (222, 124), (208, 118), (200, 104)], VERT)
    c.drapeau('chine', 44, 28, 46); c.t('CHINE', 70, 70, 11, NOIR); c.drapeau('taiwan', 242, 92, 34); c.t('TAÏWAN', 230, 134, 9, NOIR, BLANC)
    c.fleche(150, 76, 198, 94, ROUGE, 3); c.s('puce', 276, 66, .6)
    usine(c, 20, 118); usine(c, 80, 110); c.t('ARRÊT', 72, 134, 9, BLANC, ROUGE)

@S('23.2', 'sombre', '2', 'PACTE DE L\'ORIENT / ALLIANCE ATLANTIQUE-PACIFIQUE')
def _(c):
    c.rect(6, 20, 156, 108, BORDEAUX, OR); c.rect(164, 20, 314, 108, BLEUF, OR)
    for f, x, y in [('chine', 24, 32), ('russie', 94, 32), ('coreenord', 24, 74), ('bielorussie', 94, 74)]: c.drapeau(f, x, y, 40)
    for f, x, y in [('usa', 182, 32), ('ue', 252, 32), ('japon', 217, 74)]: c.drapeau(f, x, y, 40)
    c.poly([(160, 20), (153, 56), (167, 66), (155, 108), (164, 70), (150, 60)], JAUNE)
    c.t('PACTE DE L\'ORIENT', 81, 128, 9, BLANC, BORDEAUX); c.t('ALLIANCE ATL.-PACIFIQUE', 239, 128, 9, BLANC, BLEUF)

@S('23.3', 'sombre', '3-4', 'NÉGOCIATIONS SUSPENDUES')
def _(c):
    x0, y0, k = 82, 24, 13
    c.rect(x0 - 5, y0 - 5, x0 + 12 * k + 5, y0 + 4 * k + 5, BRUN)
    for i in range(12):
        for j in range(4): c.rect(x0 + i * k, y0 + j * k, x0 + (i + 1) * k, y0 + (j + 1) * k, BLANC if (i + j) % 2 else GRISF, None)
    c.s('baril', 96, 62, .26); c.s('ble', 128, 76, .26); c.s('puce', 204, 54, .28); c.t('€', 212, 69, 13, NOIR, OR)
    c.t('RESSOURCES', 42, 48, 8, NOIR, BLANC); c.t('PUCES', 276, 36, 8, NOIR, BLANC); c.t('FINANCE', 276, 60, 8, NOIR, BLANC)
    c.table(60, 260, 110, 146)
    for x in (30, 290): c.rect(x - 14, 108, x + 14, 114, BRUN); c.rect(x - 14, 82, x - 8, 142, BRUN); c.rect(x + 8, 114, x + 14, 142, BRUN)
    c.t('· · ·', 160, 98, 12, BLANC)

@S('23.4', 'jour', '5-6', 'ENTRAIDE DE QUARTIER')
def _(c):
    c.rect(8, 28, 96, 116, BRUN)
    for y in (52, 76, 100): c.rect(12, y, 92, y + 4, (190, 140, 90))
    c.rect(18, 88, 28, 100, ROUGE); c.t('RAYONS VIDES', 68, 24, 8, BLANC, BORDEAUX)
    c.perso(130, 138, 54, BLEU, 'tend'); c.perso(174, 138, 54, ORANGE, 'tendg'); c.rect(142, 98, 164, 112, GRISF); c.line([(146, 92), (160, 108)], ARGENT, 3); c.t('ON RÉPARE', 152, 74, 8, NOIR, BLANC)
    c.rect(202, 118, 312, 144, (110, 74, 48))
    for x in range(212, 310, 16): c.line([(x, 124), (x, 110)], VERTF, 2); c.ell(x - 6, 106, x + 1, 113, VERT); c.ell(x, 103, x + 7, 110, VERT); c.ell(x - 2, 128, x + 5, 135, ROUGE)
    c.perso(228, 104, 36, ROSE, 'leve'); c.perso(278, 104, 32, VERT, 'montre')

# ===== 24 Phoenix
@S('24.1', 'nuit', '1', 'PROJET PHOENIX · 2030')
def _(c):
    c.rect(120, 108, 200, 138, (30, 100, 70), OR)
    for x in range(128, 198, 12): c.line([(x, 138), (x, 146)], OR, 3)
    c.t('PHOENIX', 160, 123, 12, JAUNE)
    for s in (-1, 1):
        c.poly([(160, 76), (160 + s * 40, 40), (160 + s * 88, 18), (160 + s * 74, 40), (160 + s * 84, 44), (160 + s * 60, 62), (160 + s * 68, 68), (160 + s * 30, 84)], ORANGE)
        c.poly([(160, 74), (160 + s * 36, 48), (160 + s * 64, 36), (160 + s * 42, 62), (160 + s * 20, 76)], JAUNE)
    c.poly([(160, 36), (172, 54), (168, 94), (178, 110), (160, 102), (142, 110), (152, 94), (148, 54)], ROUGE)
    c.ell(150, 24, 170, 44, ORANGE); c.poly([(168, 32), (180, 36), (168, 39)], OR); c.ell(161, 29, 165, 33, NOIR, None)
    c.drapeau('usa', 14, 112, 32); c.drapeau('ue', 234, 112, 32); c.drapeau('japon', 276, 112, 32)

@S('24.2', 'labo', '2', 'PRÉCISION EXTRÊME')
def _(c):
    c.rect(100, 40, 220, 112, ARGENT); c.rect(112, 52, 208, 100, (40, 20, 70)); c.line([(160, 40), (160, 74)], VIOLET, 5); c.ell(136, 74, 184, 96, GRIS); c.line([(146, 80), (174, 90)], CYAN); c.line([(146, 90), (174, 80)], ROSE)
    for x in (46, 270): c.perso(x, 142, 62, BLANC, 'debout'); c.rect(x - 8, 142 - 62 + 2, x + 8, 142 - 62 + 6, BLANC)
    c.poly([(40, 36), (28, 54), (28, 62), (34, 68), (46, 68), (52, 62), (52, 54)], CYAN); c.t('EAU PURE', 42, 74, 7, NOIR, BLANC)
    c.poly([(280, 18), (262, 48), (274, 48), (268, 72), (294, 38), (280, 38), (290, 18)], JAUNE)
    c.t('SALLE BLANCHE', 160, 24, 10, NOIR, BLANC)

@S('24.3', 'clair', '3', 'RAPIDUS · HOKKAIDO')
def _(c):
    c.forme([(18, 40), (52, 20), (66, 38), (104, 34), (92, 54), (102, 74), (70, 68), (56, 90), (40, 72), (14, 80), (24, 60)], VERTF)
    c.etoile(60, 52, 7, JAUNE); c.t('HOKKAIDO', 58, 102, 9, NOIR, BLANC)
    usine(c, 128, 74, False); c.t('RAPIDUS', 152, 22, 12, BLANC, BLEUF); c.drapeau('japon', 212, 14, 34); c.drapeau('taiwan', 262, 14, 34)
    for x, col, p in [(146, BLEU, 'tend'), (206, GRISF, 'assis'), (268, VERT, 'tendg')]: c.perso(x, 138, 46, col, p)
    c.table(126, 296, 114, 146)
    for x in (156, 200, 252): c.ell(x, 106, x + 18, 116, BLANC); c.ell(x + 4, 104, x + 14, 111, ORANGE)
    for x, y, mot, w in [(168, 74, '你好', 30), (246, 62, 'こんにちは', 62)]:
        c.rect(x - w // 2, y - 9, x + w // 2, y + 8, BLANC); c.poly([(x - 6, y + 8), (x - 10, y + 15), (x + 2, y + 8)], BLANC, None); c.d.text((x, y), mot, font=cjk(11), fill=NOIR, anchor='mm')

@S('24.4', 'bureau', '4-5', 'LA RENAISSANCE INDUSTRIELLE')
def _(c):
    c.rect(14, 18, 170, 118, BLANC, OR); c.line([(28, 28), (28, 104), (160, 104)], NOIR, 2)
    pts = [(28, 100), (50, 98), (70, 92), (90, 80), (110, 62), (130, 48), (150, 36)]
    c.line(pts, VERT, 3)
    for x, y in pts[1:]: c.ell(x - 3, y - 3, x + 3, y + 3, VERTF)
    c.t('RENDEMENT', 82, 28, 9, NOIR)
    c.robot(206, 118, 66); c.coeur(256, 46, 18); c.line([(238, 46), (248, 46), (253, 36), (259, 56), (264, 46), (274, 46)], BLANC, 2)
    c.ecran(240, 76, 308, 118, (20, 24, 40)); c.s('puce', 274, 114, .36)

# ===== 25 Guerre autonome
def drone(c, x, y, k=1.0, col=GRISF):
    c.ell(x - 8 * k, y - 4 * k, x + 8 * k, y + 4 * k, col)
    for s in (-1, 1): c.line([(x, y), (x + s * 14 * k, y - 5 * k)], NOIR); c.line([(x + s * 8 * k, y - 7 * k), (x + s * 20 * k, y - 7 * k)], ARGENT, 2)
    c.rect(x - 1, y - 1, x + 1, y + 1, ROUGE, None)

@S('25.1', 'soir', '1', '2031 · 70 % D\'UNITÉS AUTONOMES')
def _(c):
    for j in range(4):
        for i in range(8): drone(c, 36 + i * 36 + (j % 2) * 14, 20 + j * 18, .8)
    c.ell(46, 120, 150, 140, GRISF); c.rect(64, 106, 134, 126, (150, 84, 50)); c.rect(80, 92, 118, 108, (130, 70, 44)); c.line([(80, 98), (40, 108)], (110, 60, 40), 5)
    for x in range(56, 146, 18): c.ell(x, 125, x + 12, 137, GRIS)
    c.t('ROUILLE', 98, 144, 7, NOIR, BLANC)
    c.t('70 %', 248, 112, 24, NOIR, JAUNE)

@S('25.2', 'espace', '2', 'LA BATAILLE DES RÉSEAUX')
def _(c):
    c.d.pieslice([-80, 84, 400, 440], 180, 360, fill=(30, 60, 100), outline=CYAN)
    c.s('satellite', 78, 68, .66)
    for x0, x1 in [(104, 150), (104, 232)]: c.line([(x0, 46), ((x0 + x1) // 2 - 6, (46 + 100) // 2 - 4)], CYAN, 2); c.line([((x0 + x1) // 2 + 8, (46 + 100) // 2 + 8), (x1, 100)], GRIS, 2)
    c.croix(132, 76, 10); c.croix(172, 76, 10)
    for x in (130, 178, 226, 274): c.maison(x, 136, 32, 22, False)
    c.t('PLUS DE RÉSEAU', 238, 30, 11, BLANC, ROUGE)

@S('25.3', 'nuit', '3-4', 'RED//NULL · GHOST//ZERO · WHITE//VOID')
def _(c):
    c.capuche(56, 128, 78, (170, 36, 36), JAUNE); c.capuche(144, 128, 78, (110, 110, 120), CYAN); c.capuche(230, 128, 78, (226, 226, 232), BLEU)
    for x, t, f, cc in [(56, 'RED//NULL', ROUGE, BLANC), (144, 'GHOST//ZERO', GRIS, BLANC), (230, 'WHITE//VOID', BLANC, NOIR)]: c.t(t, x, 140, 8, cc, f)
    c.rect(272, 56, 316, 118, (230, 230, 236)); c.rect(290, 64, 298, 82, VERT, None); c.rect(285, 69, 303, 77, VERT, None)
    for y in (88, 102):
        for x in (278, 296): c.rect(x, y, x + 12, y + 9, JAUNE)
    c.line([(252, 100), (272, 100)], JAUNE, 3); c.etoile(262, 90, 7, JAUNE)

@S('25.4', 'sombre', '5', 'RESPONSABILITÉ HUMAINE')
def _(c):
    c.line([(160, 118), (160, 30)], OR, 5); c.rect(128, 116, 192, 126, OR); c.line([(72, 54), (248, 34)], OR, 4)
    for x, y in [(72, 54), (248, 34)]: c.line([(x, y), (x - 28, y + 38)], ARGENT); c.line([(x, y), (x + 28, y + 38)], ARGENT); c.d.pieslice([x - 32, y + 20, x + 32, y + 56], 0, 180, fill=ARGENT, outline=NOIR)
    drone(c, 248, 62, 1.4)
    c.rect(60, 74, 86, 92, PEAUX[1])
    for i in range(4): c.rect(59 + i * 7, 58 + (i in (0, 3)) * 4, 65 + i * 7, 76, PEAUX[1])
    c.poly([(86, 80), (98, 70), (102, 76), (86, 92)], PEAUX[1])
    c.t('L\'HUMAIN RÉPOND', 62, 134, 9, NOIR, JAUNE); c.t('LA MACHINE ?', 258, 134, 9, NOIR, BLANC)
