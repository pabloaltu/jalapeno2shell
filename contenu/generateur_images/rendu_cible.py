# Rendu ciblé (sans tout régénérer) : python3 rendu_cible.py s3,s5 ../rendu 41.1:2046:1:<dossier-article> ...
# Chaque argument : CLÉ_SCÈNE:ANNÉE:anticipation(0/1):dossier. Puis envoyer le dossier rendu dans le bucket (README).
# Rend seulement certaines scènes : python rendu_cible.py <modules> <sortie> CLE:ANNEE:fiction(0/1):dossier ...
import hashlib, importlib, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lib
for m in sys.argv[1].split(','): importlib.import_module(m)
OUT = Path(sys.argv[2])
for arg in sys.argv[3:]:
    k, annee, fic, dossier = arg.split(':')
    fond, p, legende, f = lib.SCENES[k]
    c = lib.C(fond, int(hashlib.md5(k.encode()).hexdigest()[:8], 16))
    f(c)
    img = c.finir(int(annee), legende, fic == '1')
    d = OUT / dossier; d.mkdir(parents=True, exist_ok=True)
    img.save(d / f"{k.split('.')[1]}.png", optimize=True)
    print('ok', k, '->', dossier, legende)
