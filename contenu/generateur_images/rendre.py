import hashlib, importlib, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lib
mods = sys.argv[1].split(',')
for m in mods: importlib.import_module(m)

base = json.loads((Path(__file__).resolve().parent.parent / 'manifest.json').read_text(encoding='utf-8'))['evenements']
texte = (Path(__file__).resolve().parent.parent / 'musee_2046_articles_v3.txt').read_text(encoding='utf-8')
morceaux = re.split(r'(?m)^=== (.+)$', texte)
paras = []
for i in range(1, len(morceaux), 2):
    if morceaux[i].startswith('POUR'): continue
    corps = re.sub(r'(?m)^Porte :.*$', '', morceaux[i + 1]).strip()
    paras.append([' '.join(p.split()) for p in corps.split('\n\n') if p.strip()])
OUT = Path(sys.argv[2])
CODE = [str(i) for i in range(1, 43)] + ['S', 'F']

def numeros(p):
    a, _, b = p.partition('-'); return list(range(int(a), int(b or a) + 1))

evenements, faits = [], 0
for code, ev, ps in zip(CODE, base, paras):
    cles = sorted((k for k in lib.SCENES if k.split('.')[0] == code), key=lambda k: int(k.split('.')[1]))
    if not cles: continue
    couverture, images = {}, []
    dossier = OUT / 'images' / ev['id']; dossier.mkdir(parents=True, exist_ok=True)
    for k in cles:
        fond, p, legende, f = lib.SCENES[k]
        c = lib.C(fond, int(hashlib.md5(k.encode()).hexdigest()[:8], 16))
        try:
            f(c)
            img = c.finir(ev['annee'], legende, ev['type'] != 'reel')
        except Exception:
            print('ECHEC', k); raise
        chemin = f"images/{ev['id']}/{k.split('.')[1]}.png"
        img.save(OUT / chemin, optimize=True); faits += 1
        for n in numeros(p):
            assert n not in couverture, k
            couverture[n] = chemin
        images.append(dict(numero=k, paragraphes=numeros(p), image=chemin, legende=legende))
    assert sorted(couverture) == list(range(1, len(ps) + 1)), (code, sorted(couverture), len(ps))
    phrases = []
    for n, p in enumerate(ps, 1):
        for x in re.split(r'(?<=[.!?…»])\s+(?=[A-ZÀÉÈÊÎÔÇ«0-9])', p):
            if x.strip(): phrases.append(dict(n=len(phrases) + 1, paragraphe=n, texte=x.strip(), image=couverture[n]))
    assert [q['texte'] for q in phrases] == [q['texte'] for q in ev['phrases']], code
    e = {k: ev[k] for k in ('id', 'annee', 'type', 'titre', 'porte', 'salle_secrete', 'sortie')}
    e['images'] = images
    e['paragraphes'] = [dict(n=n, texte=p, image=couverture[n]) for n, p in enumerate(ps, 1)]
    e['phrases'] = phrases
    evenements.append(e)
(OUT / 'manifest.json').write_text(json.dumps(dict(version=2, evenements=evenements), ensure_ascii=False, indent=1), encoding='utf-8')
print('salles', len(evenements), 'images', faits, 'phrases', sum(len(e['phrases']) for e in evenements))

from PIL import Image
chemins = [i['image'] for e in evenements for i in e['images']]
for n in range(0, len(chemins), 16):
    c = Image.new('RGB', (4 * 484, 4 * 274), (255, 255, 255))
    for k, p in enumerate(chemins[n:n + 16]):
        c.paste(Image.open(OUT / p).convert('RGB').resize((480, 270), Image.LANCZOS), ((k % 4) * 484, (k // 4) * 274))
    c.save(f'/tmp/pl_{mods[0]}_{n // 16 + 1}.png')
