from lib import *
from s1 import bigben

# ===== 9 Accord de Paris
@S('9.1', 'salle', '1', 'COP21 · LE BOURGET · 12 DÉCEMBRE 2015')
def _(c):
    for i, f in enumerate(['france', 'usa', 'chine', 'inde', 'bresil', 'kenya', 'japon', 'ue']): c.drapeau(f, 8 + i * 39, 20, 30)
    c.foule(98, 15, 10, 310, 36, 'leve')
    c.table(60, 260, 112, 146)
    c.line([(150, 96), (176, 74)], BRUN, 5); c.poly([(163, 62), (178, 54), (192, 76), (177, 85)], BRONZE); c.rect(132, 104, 172, 112, GRISF)
    for a in (-2.6, -2.0, -1.2, -.5): c.line([(150 + 16 * math.cos(a), 98 + 10 * math.sin(a)), (150 + 30 * math.cos(a), 98 + 20 * math.sin(a))], JAUNE, 2)
    c.t('BAM !', 210, 100, 11, NOIR, JAUNE)

@S('9.2', 'soir', '2', 'BIEN SOUS 2 °C · VISER 1,5 °C')
def _(c):
    c.rect(140, 14, 164, 124, BLANC); c.ell(132, 112, 172, 148, ROUGE); c.rect(145, 62, 159, 122, ROUGE, None)
    for y, t, col in [(40, '2 °C', ROUGE), (62, '1,5 °C', OR)]: c.line([(164, y), (180, y)], col, 3); c.t(t, 204, y, 12, NOIR, col)
    c.poly([(0, 118), (24, 108), (48, 116), (72, 104), (100, 114), (120, 108), (120, 148), (0, 148)], BLEU); c.fleche(18, 104, 18, 66, BLANC)
    c.maison(52, 116, 20, 18)
    for x in (96, 108): c.line([(x, 146), (x, 130)], BLANC, 3); c.line([(x, 138), (x - 6, 130)], BLANC, 2); c.line([(x, 134), (x + 6, 126)], BLANC, 2)
    c.rect(232, 108, 320, 148, (176, 136, 84), None)
    for k in range(12): x, y = 238 + c.r.randrange(74), 112 + c.r.randrange(30); c.line([(x, y), (x + 7, y + 3), (x + 4, y + 9)], BRUN)
    c.s('soleil', 278, 74, .5)

@S('9.3', 'clair', '3', 'MA CONTRIBUTION · EN VIGUEUR NOV. 2016')
def _(c):
    for i, f in enumerate(['france', 'usa', 'chine', 'inde', 'bresil', 'kenya']):
        x = 28 + i * 52; c.drapeau(f, x - 17, 20, 34); c.perso(x, 120, 50, [BLEU, GRISF, ROUGE, ORANGE, VERT, VIOLET][i], 'porte'); c.feuille(x - 10, 94, 20, 26)
    c.rect(124, 122, 196, 146, OR); c.t('AIDE', 160, 134, 12, NOIR); c.fleche(92, 134, 118, 134, VERT); c.fleche(228, 134, 202, 134, VERT)

@S('9.4', 'jour', '4-5', 'UN POINT DE DÉPART')
def _(c):
    c.s('globe', 160, 118, 1.06)
    for k, f in enumerate(['france', 'usa', 'chine', 'inde', 'bresil', 'kenya', 'japon', 'maroc']):
        a = math.pi * (1.02 + k * .137); c.drapeau(f, 148 + 112 * math.cos(a), 104 + 78 * math.sin(a), 25)
    c.rect(0, 130, 320, 142, BLANC, None)
    for i in range(0, 320, 12): c.rect(i, 130 + (i // 12 % 2) * 6, i + 11, 136 + (i // 12 % 2) * 6, NOIR, None)
    c.t('DÉPART', 52, 118, 12, BLANC, VERTF)

# ===== 10 Rio
def sucre(c, x, base):
    c.poly([(x - 60, base), (x - 34, base - 26), (x - 20, base - 30), (x - 8, base - 12), (x + 4, base - 18), (x + 14, base - 66), (x + 30, base - 74), (x + 46, base - 60), (x + 60, base)], (82, 92, 82))

@S('10.1', 'jour', '1', 'JO RIO 2016 · MARACANÃ · TEDDY RINER')
def _(c):
    sucre(c, 62, 96); c.gradins(84, 108)
    c.judoka(170, 144, 84, (40, 52, 100)); c.line([(188, 128), (194, 30)], ARGENT, 3); c.drapeau('france', 196, 30, 52); c.nom('TEDDY RINER', 130, 46)
    for x in (30, 58, 86, 114, 232, 262, 292): c.perso(x, 140 + c.r.randint(-3, 5), 42, (40, 52, 100), 'leve' if x % 4 else 'debout')
    c.drapeau('bresil', 268, 28, 38)

@S('10.2', 'dojo', '2', 'L\'HOMME À BATTRE')
def _(c):
    for x in (14, 118, 222):
        c.ecran(x + 4, 20, x + 80, 66, (24, 30, 52), False); c.judoka(x + 42, 64, 40); c.d.ellipse([x + 26, 24, x + 58, 64], outline=ROUGE, width=2)
        c.perso(x + 78, 108, 36, [BLEU, ROUGE, VERT][x % 3], 'montre', dos=True)
    c.tatami(112); c.judoka(160, 146, 62, BLANC, 'saisieD')
    c.rect(182, 108, 200, 140, BORDEAUX)

@S('10.3', 'sombre', '3', 'RINER vs HARASAWA · 2e OR')
def _(c):
    c.gradins(44, 108); c.tatami(108); c.duel(128, 144, 74, BLANC, BLEU)
    c.drapeau('france', 18, 12, 36); c.drapeau('japon', 266, 12, 36); c.t('FINALE', 160, 24, 14, JAUNE, NOIR, OR)
    c.medaille(248, 96, 22, OR); c.nom('RINER', 76, 50)

@S('10.4', 'aube', '4-5', 'LA RÉGULARITÉ')
def _(c):
    c.s('soleil', 160, 100, .44); c.rect(0, 100, 320, 148, (104, 72, 48), None)
    c.rect(14, 28, 76, 54, NOIR, OR); c.t('06:00', 45, 41, 14, ROUGE)
    c.judoka(150, 144, 76, BLANC, 'genou'); c.rect(163, 122, 177, 128, BLANC)
    c.perso(212, 140, 62, VERT, 'tendg'); c.t('KINÉ', 220, 68, 8, NOIR, BLANC)
    c.perso(266, 140, 62, ROUGE, 'montre'); c.t('COACH', 272, 56, 8, NOIR, BLANC)
    c.line([(40, 122), (84, 122)], GRIS, 4)
    for x in (36, 46, 78, 88): c.rect(x - 4, 110, x + 4, 136, GRISF)

# ===== 11 Covid
@S('11.1', 'gris', '1', 'OMS : PANDÉMIE · 11 MARS 2020')
def _(c):
    c.rect(8, 22, 182, 112, BLEUF, OR); c.monde(10, 28, .62)
    x, y = 150, 56; c.ell(x - 4, y - 4, x + 4, y + 4, ROUGE, BLANC)
    for k in (10, 18): c.d.ellipse([x - k, y - k, x + k, y + k], outline=ROUGE)
    c.t('WUHAN', 148, 92, 9, NOIR, BLANC); c.s('virus', 40, 112, .34)
    c.rect(196, 40, 312, 118, BRONZE); c.t('ÉCOLE', 254, 52, 10, NOIR, BLANC); c.rect(238, 76, 270, 118, BRUN); c.line([(238, 80), (270, 114)], JAUNE, 3); c.line([(238, 114), (270, 80)], JAUNE, 3); c.t('FERMÉE', 254, 70, 9, BLANC, ROUGE)
    for i in range(0, 320, 16): c.poly([(i, 130), (i + 8, 130), (i, 140), (i - 8, 140)], JAUNE)
    c.t('FRONTIÈRE FERMÉE', 160, 135, 9, BLANC, ROUGE)

def masque(c, x, base, h):
    t = max(7, int(h * .26)); c.rect(x - t // 2 + 1, base - h + t // 2 + 2, x + t // 2 - 1, base - h + t, BLANC, None)

@S('11.2', 'clair', '2', 'ILS ONT TENU')
def _(c):
    for x, col, p, nom in [(32, CYAN, 'debout', 'SOIGNANTE'), (92, VERT, 'porte', 'CAISSIER'), (154, ORANGE, 'porte', 'LIVREUR'), (222, ROSE, 'tend', 'VOISINE'), (286, VIOLET, 'tendg', 'ÉTUDIANT')]:
        c.perso(x, 128, 66, col, p, long=x in (32, 222)); masque(c, x, 128, 66); c.t(nom, x, 140, 8, NOIR, BLANC)
    c.rect(28, 90, 36, 92, VERT, None); c.rect(31, 87, 33, 95, VERT, None)
    c.rect(78, 98, 106, 112, GRISF); c.rect(143, 88, 165, 110, BRONZE); c.rect(240, 94, 256, 112, BRUN); c.ell(240, 86, 249, 96, ROUGE); c.ell(248, 88, 256, 97, VERT)
    c.rect(250, 42, 308, 48, GRISF); c.rect(254, 14, 258, 42, GRIS); c.rect(300, 14, 304, 42, GRIS); c.d.arc([266, 24, 292, 46], 20, 160, fill=CYAN, width=3); c.t('3D', 279, 19, 9, NOIR, BLANC)
    c.coeur(160, 32, 14)

@S('11.3', 'labo', '3', 'ARNm · KARIKÓ · WEISSMAN · DÉC. 2020 · NOBEL 2023')
def _(c):
    pts = [(14 + i * 4, 52 + 14 * math.sin(i / 2.4)) for i in range(30)]
    c.line(pts, ORANGE, 4)
    for i, (x, y) in enumerate(pts[::2]): c.line([(x, y), (x, y + 14)], [VERT, JAUNE, ROSE, CYAN][i % 4], 3)
    c.t('ARN MESSAGER', 72, 24, 9, NOIR, BLANC)
    c.table(8, 312, 112, 146, ARGENT)
    c.rect(158, 68, 190, 112, (200, 230, 240)); c.rect(160, 56, 188, 68, GRIS); c.rect(160, 82, 188, 100, BLANC); c.t('VACCIN', 174, 91, 7, NOIR)
    c.s('seringue', 232, 112, .6)
    c.perso(284, 112, 56, BLANC, 'debout', long=True); c.s('fiole', 40, 112, .36); c.s('adn', 100, 112, .34)
    c.medaille(222, 36, 12, OR, False)

@S('11.4', 'nuit', '4-5', 'FIN DE L\'URGENCE · MAI 2023')
def _(c):
    c.rect(86, 12, 234, 84, BLEUF, OR); c.monde(88, 16, .5)
    for x, y, n in [(112, 32, 4), (176, 30, 4), (200, 36, 3), (130, 62, 1), (166, 56, 1)]:
        for k in range(n): c.rect(x + k * 5, y, x + k * 5 + 3, y + 9, CYAN)
    for x, h in [(24, 30), (44, 18), (64, 26)]: c.bougie(x, 142, h)
    c.calendrier(252, 40, 'MAI', '2023', 54)
    c.poly([(96, 118), (128, 106), (160, 116), (154, 130), (130, 126), (96, 138)], PEAUX[0]); c.poly([(224, 112), (190, 106), (150, 122), (162, 134), (188, 128), (224, 132)], PEAUX[3])

# ===== 12 Tokyo
def fuji(c, x, base, k=1.0):
    c.poly([(x - 86 * k, base), (x - 22 * k, base - 62 * k), (x + 22 * k, base - 62 * k), (x + 86 * k, base)], (86, 100, 148))
    c.poly([(x - 22 * k, base - 62 * k), (x + 22 * k, base - 62 * k), (x + 36 * k, base - 48 * k), (x + 18 * k, base - 52 * k), (x + 6 * k, base - 44 * k), (x - 12 * k, base - 52 * k), (x - 36 * k, base - 48 * k)], BLANC)

@S('12.1', 'sombre', '1', 'JO TOKYO 2020 · EN 2021')
def _(c):
    c.rect(100, 8, 220, 62, (110, 160, 214), OR); fuji(c, 160, 62, .64)
    for x in (112, 126, 196, 208): c.rect(x - 5, 62 - (x % 29) - 8, x + 5, 62, GRISF)
    c.t('TOKYO', 160, 17, 9, NOIR, BLANC)
    for y in (70, 82, 94):
        for x in range(4, 316, 12): c.rect(x, y, x + 9, y + 9, (74, 52, 60))
    c.tatami(108); c.duel(160, 144, 62)
    c.drapeau('japon', 30, 16, 46); c.t('(((  ÉCHO  )))', 262, 34, 9, ARGENT)

@S('12.2', 'sombre', '2', '1/4 : BASHAEV (ROC) · REPÊCHAGES · BRONZE')
def _(c):
    c.tatami(112)
    c.judoka(66, 142, 70, BLANC, 'genou'); c.t('1/4 : DÉFAITE', 66, 46, 9, BLANC, BORDEAUX)
    c.fleche(110, 92, 160, 92); c.t('MÊME JOUR', 135, 78, 8, JAUNE)
    c.judoka(214, 142, 92, BLANC, 'leve'); c.medaille(214, 98, 13, BRONZE); c.drapeau('france', 266, 66, 38, 40)
    c.rect(96, 10, 224, 36, NOIR, OR); c.t('RINER - BASHAEV (ROC)', 160, 23, 9)

@S('12.3', 'salle', '3', 'ÉQUIPES MIXTES · FRANCE BAT JAPON')
def _(c):
    c.gradins(52, 100); c.tatami(104)
    for i, x in enumerate([52, 94, 138, 182, 226, 268]):
        h = [62, 72, 66, 88, 60, 74][i]; c.judoka(x, 142, h, BLANC, 'leve' if i % 2 == 0 else 'debout')
        if i % 2 == 0: c.rect(x - 8, 142 - h + 1, x + 8, 142 - h + 7, (90, 50, 30), None)
        c.medaille(x, 142 - h // 2 + 2, 6, OR, False)
    c.drapeau('france', 24, 14, 46); c.t('>', 96, 29, 20, JAUNE); c.drapeau('japon', 120, 18, 34); c.nom('RINER', 182, 40)

@S('12.4', 'clair', '4-5', 'ON SE RELAIE')
def _(c):
    c.rect(158, 6, 162, 148, NOIR, None)
    def ronde(x0, judo):
        xs = [x0 + 18, x0 + 56, x0 + 96, x0 + 132]
        for x in xs:
            if judo: c.judoka(x, 128, 66)
            else: c.perso(x, 128, 66, [ROUGE, BLEU, VERT, VIOLET][(x - x0) // 38 % 4], 'debout')
        for a, b in zip(xs, xs[1:]): c.line([(a + 6, 84), (b - 6, 84)], BLANC if judo else JAUNE, 5)
    ronde(2, True); ronde(166, False)
    c.t('ÉQUIPE DE FRANCE', 79, 24, 9, NOIR, JAUNE); c.t('NUIT DE L\'INFO', 241, 24, 9, NOIR, JAUNE)
    for x in (196, 252): c.rect(x, 128, x + 28, 144, GRISF); c.rect(x + 3, 131, x + 25, 141, CYAN)

# ===== 13 Ukraine
@S('13.1', 'sombre', '1', '24 FÉVRIER 2022 · UKRAINE')
def _(c):
    c.rect(0, 0, 320, 54, BLEUF, None)
    c.forme([(96, 12), (128, 6), (170, 10), (200, 18), (194, 34), (168, 36), (176, 46), (156, 48), (146, 38), (118, 40), (92, 30)], (110, 140, 90))
    c.t('EUROPE', 52, 26, 9, BLANC); c.drapeau('ukraine', 128, 14, 30); c.drapeau('russie', 230, 12, 34); c.fleche(226, 24, 176, 26, ROUGE)
    c.d.pieslice([-30, 56, 350, 200], 180, 360, fill=(98, 92, 100), outline=NOIR); c.rect(0, 128, 320, 148, (66, 60, 68), None)
    c.t('M  MÉTRO', 160, 70, 10, BLANC, BLEUF)
    for x, h, col, p in [(50, 48, BLEU, 'assis'), (86, 34, ROSE, 'assis'), (128, 50, VERT, 'assis'), (196, 46, VIOLET, 'assis'), (230, 32, ORANGE, 'assis'), (272, 50, GRIS, 'assis')]: c.perso(x, 138, h, col, p)
    for x in (52, 150, 206): c.rect(x, 134, x + 30, 144, BORDEAUX)
    c.bougie(166, 132, 10)

@S('13.2', 'gris', '2', 'DES MILLIONS DE DÉPLACÉS')
def _(c):
    c.rect(196, 60, 320, 118, (40, 82, 124), None); c.bateau(222, 100, 80, None, False)
    for x, y in [(190, 104), (206, 104), (198, 90)]: c.poly([(x - 8, y + 14), (x - 6, y - 4), (x, y), (x + 6, y - 4), (x + 8, y + 14)], (206, 170, 100))
    c.t('BLÉ BLOQUÉ', 256, 52, 9, BLANC, BORDEAUX); c.croix(206, 96, 12)
    c.rect(14, 18, 112, 52, NOIR, OR); c.t('ÉNERGIE', 63, 27, 9); c.t('€€€ ▲', 63, 42, 11, ROUGE)
    for i, x in enumerate([26, 56, 82, 112, 140, 164]):
        h = [56, 38, 52, 46, 30, 54][i]; c.perso(x, 142, h, [BLEU, ROSE, VERT, VIOLET, ORANGE, GRISF][i], 'debout'); c.valise(x + 5, 140, [BRUN, BLEUF][i % 2], 13)
    c.fleche(50, 72, 150, 72)

@S('13.3', 'jour', '3', 'BIENVENUE')
def _(c):
    c.s('train', 52, 128, .98); c.rect(0, 118, 320, 148, GRIS, None)
    c.drapeau('pologne', 118, 22, 40); c.drapeau('roumanie', 168, 22, 40); c.drapeau('moldavie', 218, 22, 40)
    c.panneau('GARE', 284, 40, 10, BLEUF, BLANC)
    c.perso(112, 142, 54, VIOLET, 'tendg'); c.valise(122, 140)
    c.perso(158, 142, 58, VERT, 'tend'); c.ell(172, 108, 190, 118, BLANC); c.fumee(180, 104, 3, ARGENT); c.t('SOUPE', 180, 74, 8, NOIR, BLANC)
    c.perso(222, 142, 58, ORANGE, 'tendg'); c.rect(196, 104, 212, 120, BLEU); c.line([(196, 110), (212, 110)], BLANC)
    c.d.pieslice([254, 96, 298, 132], 0, 180, fill=ROUGE, outline=NOIR); c.d.pieslice([254, 92, 298, 134], 180, 270, fill=BORDEAUX, outline=NOIR); c.ell(256, 128, 270, 142, NOIR, GRIS); c.ell(282, 128, 296, 142, NOIR, GRIS); c.line([(298, 114), (310, 96)], NOIR, 2)

@S('13.4', 'sombre', '4', 'PRENEZ LE TEMPS')
def _(c):
    c.drapeau('ukraine', 94, 22, 132)
    c.im.alpha_composite(Image.new('RGBA', (320, 180), (0, 0, 0, 0)))
    c.rect(0, 114, 320, 148, (30, 26, 36), None)
    for k, a in [(34, 40), (22, 70)]:
        h = Image.new('RGBA', (320, 180)); ImageDraw.Draw(h).ellipse([160 - k, 92 - k, 160 + k, 92 + k], fill=(255, 200, 80, a)); c.im.alpha_composite(h)
    c.d = ImageDraw.Draw(c.im); c.d.fontmode = '1'
    c.bougie(160, 138, 44)

# ===== 14 ChatGPT
@S('14.1', 'bureau', '1', 'OpenAI · ChatGPT · 30 NOVEMBRE 2022')
def _(c):
    c.table(20, 300, 120, 148)
    c.ecran(52, 16, 232, 100, (24, 28, 44)); c.t('ChatGPT', 142, 25, 10, CYAN)
    c.t('Explique le ciel bleu ?', 164, 44, 8, NOIR, ARGENT)
    c.rect(60, 56, 204, 94, (46, 92, 70))
    for j, w in enumerate([132, 120, 128, 70]): c.line([(66, 63 + j * 8), (66 + w, 63 + j * 8)], BLANC, 2)
    c.rect(139, 85, 143, 91, BLANC, None)
    c.drapeau('usa', 262, 24, 38, 14); c.t('OpenAI', 280, 62, 10, NOIR, BLANC); c.perso(284, 144, 66, BLEU, 'tendg', dos=True)

@S('14.2', 'salle', '2', 'LE CHAT BOIT DU ___')
def _(c):
    c.s('livres', 40, 128, .7)
    c.fleche(72, 90, 94, 90)
    couches = [[(116, y) for y in (44, 70, 96, 122)], [(158, y) for y in (57, 83, 109)], [(200, y) for y in (70, 96)]]
    for a, b in zip(couches, couches[1:]):
        for p in a:
            for q in b: c.line([p, q], c.r.choice([BLEU, CYAN, VIOLET]))
    for col in couches:
        for x, y in col: c.ell(x - 7, y - 7, x + 7, y + 7, c.r.choice([CYAN, JAUNE, ROSE]))
    c.fleche(212, 83, 234, 83)
    c.t('« LAIT » 92 %', 274, 74, 9, NOIR, VERT); c.t('« THÉ » 5 %', 274, 92, 9, NOIR, ARGENT)
    c.perso(250, 144, 44, ORANGE, 'montre'); c.perso(292, 144, 44, VIOLET, 'leve'); c.coche(272, 118)
    c.t('MODÈLE DE LANGAGE', 158, 22, 10, NOIR, BLANC)

@S('14.3', 'clair', '3', 'VÉRIFIEZ !')
def _(c):
    c.robot(74, 142, 96); c.bulle('J\'en suis sûr !', 150, 34, 10)
    c.rect(124, 74, 168, 132, BORDEAUX, OR); c.t('LIVRE', 146, 90, 8, OR); c.t('???', 146, 108, 13, OR); c.croix(146, 103, 20)
    c.d.ellipse([196, 52, 260, 116], outline=GRISF, width=7); c.t('FAUX', 228, 84, 14, BLANC, ROUGE); c.line([(252, 108), (274, 134)], BRUN, 8)
    c.perso(296, 144, 60, VERT, 'tendg')

@S('14.4', 'jour', '4-5', 'ÉCOLE · TRAVAIL · ÉNERGIE · PUCES')
def _(c):
    c.s('ecole', 40, 118, .66); c.bat(86, 118, 44, 60, GRIS); c.s('parlement', 172, 118, .66)
    c.poly([(240, 40), (222, 82), (236, 82), (226, 116), (258, 70), (242, 70), (254, 40)], JAUNE)
    c.s('puce', 290, 114, .5)
    for x, t in [(40, 'ÉCOLE'), (108, 'TRAVAIL'), (172, 'PARLEMENT'), (240, 'ÉNERGIE'), (290, 'PUCES')]: c.t(t, x, 132, 8, NOIR, BLANC)
    c.rect(104, 10, 216, 40, NOIR, OR); s = Image.new('RGBA', (100, 22)); d = ImageDraw.Draw(s); d.fontmode = '1'; d.text((50, 11), 'SCORE 1280', font=police(12), fill=JAUNE, anchor='mm'); c.im.alpha_composite(s.rotate(180), (110, 14)); c.d = ImageDraw.Draw(c.im); c.d.fontmode = '1'

# ===== 15 Paris
@S('15.1', 'pluie', '1', 'JO PARIS 2024 · 26 JUILLET · PÉREC & RINER')
def _(c):
    c.s('tour_eiffel', 62, 118, 1.1)
    c.rect(0, 112, 320, 148, (40, 74, 110), None)
    for k in range(30): x, y = c.r.randrange(300), c.r.randrange(116, 146); c.line([(x, y), (x + 10, y)], (100, 140, 180))
    c.ell(224, 8, 296, 56, ARGENT); c.line([(232, 50), (248, 66)], GRIS); c.line([(288, 50), (272, 66)], GRIS); c.rect(240, 64, 280, 72, OR)
    for x in (248, 260, 272): c.flamme(x, 64, 7)
    c.rect(96, 128, 232, 144, GRISF)
    c.perso(136, 128, 52, BLANC, 'montre', PEAUX[3], (20, 16, 16), True); c.judoka(190, 128, 68, BLANC, 'saisieG')
    c.line([(150, 96), (162, 78)], OR, 3); c.line([(168, 92), (162, 78)], OR, 3); c.flamme(162, 77, 8)
    c.t('PÉREC', 122, 66, 8, NOIR, JAUNE); c.nom('RINER', 196, 50)

@S('15.2', 'sombre', '2', '2 AOÛT · RINER vs KIM · 3e OR INDIVIDUEL')
def _(c):
    c.gradins(42, 110)
    c.foule(106, 18, 8, 312, 24, 'leve'); c.tatami(110)
    c.judoka(134, 144, 80, BLANC, 'saisieD')
    s = C('sombre', 3); s.im = Image.new('RGBA', (320, 180)); s.d = ImageDraw.Draw(s.im); s.judoka(160, 120, 66, BLEU, 'leve')
    c.im.alpha_composite(s.im.crop((110, 40, 210, 130)).rotate(115, resample=Image.NEAREST, expand=True), (152, 38)); c.d = ImageDraw.Draw(c.im); c.d.fontmode = '1'
    c.drapeau('france', 16, 10, 40); c.drapeau('coreesud', 264, 10, 40); c.t('IPPON !', 160, 22, 15, NOIR, JAUNE); c.nom('RINER', 76, 66)

@S('15.3', 'salle', '3', 'TIRAGE : POIDS LOURDS · RINER vs SAITO · OR')
def _(c):
    cx, cy = 66, 70
    for k, col in enumerate([ROUGE, BLEU, VERT, ORANGE, VIOLET, JAUNE]): c.d.pieslice([cx - 46, cy - 46, cx + 46, cy + 46], k * 60 + 60, k * 60 + 120, fill=col, outline=NOIR)
    c.t('+90 KG', cx, cy + 24, 9, NOIR, BLANC); c.ell(cx - 7, cy - 7, cx + 7, cy + 7, BLANC); c.poly([(cx - 7, 124 - 4), (cx, 106), (cx + 7, 124 - 4)], BLANC)
    c.tatami(122); c.duel(214, 142, 76, BLANC, BLEU)
    c.drapeau('france', 140, 14, 36); c.drapeau('japon', 262, 14, 36); c.medaille(219, 36, 13, OR); c.nom('RINER', 168, 54); c.t('SAITO', 262, 54, 8, NOIR, BLANC)

@S('15.4', 'soir', '4-5', '7 MÉDAILLES OLYMPIQUES · PARIS 2024')
def _(c):
    c.s('tour_eiffel', 160, 120, 1.18)
    c.foule(130, 20, 8, 312, 28, 'leve'); c.foule(147, 18, 14, 306, 26, 'leve')
    for i in range(7): c.medaille(34 + i * 42, 40 if i != 3 else 24, 13, OR if i < 5 else BRONZE)
    c.t('5 OR', 76, 66, 10, NOIR, OR); c.t('2 BRONZE', 256, 66, 10, BLANC, BRONZE)

# ===== 16 Iran
def avion(c, x, y, sens=1):
    c.poly([(x + 12 * sens, y), (x - 8 * sens, y - 3), (x - 4 * sens, y), (x - 8 * sens, y + 3)], GRISF)
    c.poly([(x, y), (x - 6 * sens, y - 9), (x - 2 * sens, y)], GRIS); c.poly([(x, y), (x - 6 * sens, y + 9), (x - 2 * sens, y)], GRIS)
    for k in range(5): c.line([(x - (14 + k * 8) * sens, y), (x - (19 + k * 8) * sens, y)], BLANC)

@S('16.1', 'mer', '1', '28 FÉVRIER 2026')
def _(c):
    c.moyenorient()
    c.drapeau('iran', 204, 36, 44); c.t('IRAN', 226, 76, 10, NOIR, BLANC)
    c.drapeau('israel', 44, 62, 28); c.t('ISRAËL', 58, 90, 8, NOIR, BLANC)
    c.drapeau('usa', 10, 112, 36); c.bateau(88, 128, 30, None, False)
    avion(c, 150, 46); avion(c, 160, 62); c.fleche(84, 68, 190, 56, ROUGE, 2); c.fleche(194, 78, 92, 82, ORANGE, 2)

@S('16.2', 'mer', '2', 'DÉTROIT D\'ORMUZ · LIBAN')
def _(c):
    t = (196, 164, 104)
    c.forme([(80, 0), (320, 0), (320, 70), (268, 62), (236, 80), (214, 66), (190, 46), (150, 52), (110, 30)], t, BRUN)
    c.forme([(0, 76), (60, 72), (130, 96), (190, 98), (214, 82), (232, 100), (220, 118), (246, 150), (0, 150)], t, BRUN)
    for x, y in [(96, 60), (146, 72), (262, 102)]: c.bateau(x, y, 40, None, False); c.rect(x + 6, y - 6, x + 20, y, GRISF)
    c.croix(216, 74, 9)
    c.t('DÉTROIT D\'ORMUZ', 214, 134, 9, BLANC, ROUGE); c.fleche(214, 126, 216, 90, ROUGE, 2)
    c.t('IRAN', 226, 28, 11, NOIR)
    c.drapeau('liban', 14, 32, 34, 20); c.t('LIBAN', 32, 66, 8, NOIR, BLANC); c.s('baril', 38, 134, .38)

@S('16.3', 'clair', '3', 'AVRIL : CESSEZ-LE-FEU · JUIN : PROTOCOLE · JUILLET : REPRISE · AUTOMNE : BLOCUS')
def _(c):
    for i, (m, col) in enumerate([('AVRIL', VERTF), ('JUIN', BLEUF), ('JUILLET', BORDEAUX), ('AUTOMNE', (130, 84, 40))]):
        x = 6 + i * 79; c.rect(x, 26, x + 71, 132, col, OR); c.t(m, x + 35, 38, 10, JAUNE)
        if i < 3: c.fleche(x + 70, 82, x + 80, 82, NOIR, 2)
    c.drapeau('pakistan', 18, 56, 46); c.s('colombe', 41, 130, .44)
    c.s('traite', 120, 126, .66)
    c.poly([(199, 100), (192, 80), (200, 66), (206, 76), (214, 56), (226, 84), (218, 104)], ORANGE); c.t('COMBATS', 199, 120, 8, BLANC)
    c.bateau(251, 96, 52, None, False); c.croix(278, 70, 10)

@S('16.4', 'aube', '4-5', 'CHERCHER UN CHEMIN')
def _(c):
    c.s('colombe', 160, 66, .58)
    for x, col in [(52, BLEUF), (96, GRISF), (140, VERTF)]: c.perso(x, 128, 52, col, 'assis' if x == 96 else 'tend')
    c.table(26, 168, 112, 146)
    for x in (58, 100, 136): c.feuille(x, 104, 16, 9, False)
    c.rect(184, 88, 262, 130, BLANC); c.poly([(262, 100), (286, 100), (298, 116), (298, 130), (262, 130)], ARGENT); c.rect(266, 104, 280, 114, CYAN)
    for x in (204, 282): c.ell(x - 10, 122, x + 10, 142, NOIR, GRIS)
    c.t('AIDE HUMANITAIRE', 223, 106, 7, NOIR)

# ===== 17 Israël élections
@S('17.1', 'jour', '1', '27 OCTOBRE 2026 · 120 SIÈGES · MAJORITÉ : 61')
def _(c):
    c.rect(20, 54, 190, 118, (214, 190, 146)); c.rect(10, 44, 200, 56, (232, 212, 170))
    for x in range(22, 192, 24): c.rect(x, 56, x + 6, 118, (232, 212, 170))
    c.t('KNESSET', 105, 50, 9, NOIR)
    c.s('urne', 246, 146, .8); c.perso(298, 142, 52, BLEU, 'tendg'); c.drapeau('israel', 220, 18, 48)
    c.foule(144, 7, 20, 170, 30, 'debout')

def hemicycle(c, cx, cy, groupes):
    cols = [col for col, n in groupes for _i in range(n)]
    rangs = [(15, 48), (19, 62), (23, 76), (29, 90), (34, 104)]
    pos = []
    for n, r in rangs:
        for i in range(n):
            a = math.pi * (1 - i / (n - 1)); pos.append((-a, cx + r * math.cos(a), cy - r * math.sin(a)))
    pos.sort(key=lambda p: p[0])
    assert len(pos) == len(cols), (len(pos), len(cols))
    for (_a, x, y), col in zip(pos, cols): c.ell(x - 3, y - 3, x + 3, y + 3, col)

@S('17.2', 'sombre', '2', 'NETANYAHU 53 (LIKOUD 27) · EISENKOT 48 (YASHAR 21) · PARTIS ARABES 19')
def _(c):
    hemicycle(c, 160, 128, [(BLEU, 53), (ORANGE, 48), (VERT, 19)])
    c.t('LIKOUD 27', 40, 142, 9, BLANC, BLEUF); c.t('YASHAR 21', 280, 142, 9, NOIR, ORANGE)
    c.t('53', 137, 107, 17, CYAN); c.t('48', 184, 107, 17, ORANGE); c.t('19', 262, 40, 14, VERT)
    c.t('120', 160, 129, 13, BLANC); c.drapeau('israel', 14, 24, 34)

@S('17.3', 'bureau', '3', 'ACCORDS ANNONCÉS LE 1er DÉC. · ÉCHÉANCE 6 DÉC.')
def _(c):
    def piece(x, y, col, t):
        c.rect(x, y, x + 52, y + 30, col); c.ell(x + 47, y + 9, x + 61, y + 22, col); c.t(t, x + 25, y + 15, 8, BLANC)
    piece(20, 36, ORANGE, 'YASHAR'); piece(78, 36, BLEU, 'B\'YACHAD'); piece(136, 36, VERT, '+ ...')
    c.calendrier(236, 24, 'DÉC.', '6', 62, True); c.t('1er ✓', 267, 78, 10, BLANC, VERTF)
    for x, col, p in [(62, GRISF, 'tend'), (122, BLEUF, 'debout'), (190, BORDEAUX, 'tendg')]: c.perso(x, 130, 52, col, p)
    c.table(28, 230, 114, 146); c.feuille(84, 106, 18, 10, False); c.feuille(148, 106, 18, 10, False)
    c.drapeau('israel', 284, 100, 28, 20)

@S('17.4', 'clair', '4-5', 'COMPTER · DISCUTER · À SUIVRE')
def _(c):
    c.rect(14, 38, 104, 112, BRUN); c.rect(22, 46, 96, 104, (226, 210, 180))
    for j, col in enumerate([ROUGE, BLEU, VERT, OR]):
        y = 54 + j * 14; c.line([(22, y), (96, y)], GRISF); k = c.r.randint(2, 4)
        for i in range(6): x = 27 + i * 8 + (22 if i >= k else 0); c.ell(x, y - 5, x + 7, y + 5, col)
    c.perso(130, 140, 62, BLEU, 'tend'); c.perso(176, 140, 62, ORANGE, 'tendg'); c.ell(147, 101, 159, 111, PEAUX[1]); c.bulle('...', 152, 48, 12)
    c.rect(226, 24, 300, 130, BRUN); c.rect(234, 32, 292, 130, JAUNE); c.poly([(234, 32), (254, 44), (254, 120), (234, 130)], BRONZE)
    c.t('2027 →', 272, 84, 11, NOIR)

# ===== 18 Riner candidat
@S('18.1', 'bureau', '1', '9 NOVEMBRE 2026 · CANDIDATURE DE TEDDY RINER')
def _(c):
    c.drapeau('france', 22, 24, 52, 70)
    c.judoka(150, 134, 94, BLANC); c.poly([(118, 100), (182, 100), (174, 146), (126, 146)], BRUN); c.nom('TEDDY RINER', 150, 30)
    for x in (138, 162): c.line([(x, 100), (x + (150 - x) // 2, 88)], NOIR, 2); c.ell(x + (150 - x) // 2 - 3, 82, x + (150 - x) // 2 + 3, 89, GRIS)
    c.rect(222, 84, 254, 104, GRISF); c.ell(212, 88, 224, 100, CYAN); c.t('REC', 238, 78, 8, ROUGE)
    for x in (228, 238, 248): c.line([(238, 104), (x + (x - 238) * 2, 144)], NOIR, 2)
    c.feuille(268, 104, 40, 40); c.rect(271, 108, 305, 118, BLANC); c.t('JOURNAL', 288, 113, 7, NOIR)

@S('18.2', 'jour', '2', '« NI DROITE NI GAUCHE »')
def _(c):
    c.poly([(130, 118), (190, 118), (224, 150), (96, 150)], GRIS); c.poly([(0, 122), (320, 122), (320, 140), (0, 140)], GRIS, None)
    c.line([(98, 40), (98, 128)], BRUN, 4); c.poly([(44, 40), (58, 28), (118, 28), (118, 52), (58, 52)], BLANC); c.t('GAUCHE', 87, 40, 10, NOIR); c.croix(87, 40, 14)
    c.line([(224, 40), (224, 128)], BRUN, 4); c.poly([(278, 40), (264, 28), (204, 28), (204, 52), (264, 52)], BLANC); c.t('DROITE', 235, 40, 10, NOIR); c.croix(235, 40, 14)
    c.judoka(160, 140, 82); c.nom('TEDDY RINER', 160, 48)
    c.perso(34, 142, 52, VIOLET, 'leve'); c.perso(284, 142, 52, ORANGE, 'montre'); c.t('!', 44, 76, 18, NOIR, JAUNE); c.t('?', 274, 76, 18, NOIR, JAUNE)

@S('18.3', 'clair', '3', '500 PARRAINAGES · 1er TOUR : AVRIL 2027')
def _(c):
    for k in range(14): c.rect(30 + c.r.randint(-4, 4), 134 - k * 6, 94 + c.r.randint(-4, 4), 140 - k * 6, BLANC)
    c.t('500', 62, 36, 20, NOIR, JAUNE)
    c.calendrier(128, 40, 'AVRIL', '2027', 64)
    c.s('urne', 250, 144, .92); c.drapeau('france', 240, 14, 42)

@S('18.4', 'bureau', '4-5', 'COMPAREZ · VÉRIFIEZ')
def _(c):
    for i, (col, t) in enumerate([(BLEU, 'A'), (ORANGE, 'B'), (VERT, 'C'), (VIOLET, 'D'), (ROUGE, 'E')]):
        x = 14 + i * 60; c.feuille(x, 24, 48, 70); c.rect(x, 24, x + 48, 40, col); c.t('PROG. ' + t, x + 24, 32, 8, BLANC)
    c.table(8, 312, 96, 146)
    c.d.ellipse([104, 56, 152, 104], outline=GRISF, width=5); c.line([(146, 98), (166, 124)], BRUN, 6)
    c.s('urne', 268, 148, .46); c.perso(214, 146, 48, BLEUF, 'montre')
