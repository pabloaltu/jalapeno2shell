# Génère src/data/events.ts à partir de contenu/contenu_par_annee.json (textes de l'équipe contenu).
#   python3 contenu/generer_events.py contenu/contenu_par_annee.json src/data/events.ts
import json, sys, io
src, out = sys.argv[1], sys.argv[2]
m = json.load(open(src, encoding='utf-8'))
def s(v): return json.dumps(v, ensure_ascii=False)
L = []
L.append("""// Contenu du musée : 44 articles sur 32 années (texte v3 de l'équipe contenu, `musee_2046_articles_v3.txt`).
// FICHIER GÉNÉRÉ : corriger contenu/contenu_par_annee.json puis lancer contenu/generer_events.py (voir README).
// Images : une par paragraphe (4 max par article), pixel art 1280×720 dans le bucket S3,
// sous `musee/` : `mediaUrl('musee/' + paragraphe.image)`. Une image peut couvrir plusieurs paragraphes.
// Années sans article (2009, 2010, 2013, 2014, 2017, 2018, 2019, 2023, 2025) : fiche de culture pop et fun facts (popculture.ts).

export interface EventParagraph {
  text: string
  image: string // chemin relatif à musee/ dans le bucket
}

export interface EventChapter {
  id: string
  title: string
  kind: 'reel' | 'anticipation' // [R] fait réel, [F] anticipation
  secret?: boolean // salle secrète (la Jalapéine) : bonus de la fiche
  exit?: boolean // article de la sortie
  paragraphs: EventParagraph[]
}

export interface EventEntry {
  short: string // titre court (plaque de la salle)
  title: string // titre complet (cartel)
  text: string // texte de référence (Sphinx, jugement local) : articles principaux, sans le bonus secret
  chapters: EventChapter[]
}

export const EVENTS: Record<number, EventEntry> = {""")
for y in sorted(m, key=int):
    v = m[y]
    L.append(f"  {int(y)}: {{")
    L.append(f"    short: {s(v['short'])},")
    L.append(f"    title: {s(v['title'])},")
    L.append(f"    text: {s(v['text'])},")
    L.append("    chapters: [")
    for c in v['chapitres']:
        assert c['type'] in ('reel', 'anticipation'), c['type']
        extra = (', secret: true' if c['salle_secrete'] else '') + (', exit: true' if c['sortie'] else '')
        L.append(f"      {{ id: {s(c['id'])}, title: {s(c['titre'])}, kind: {s(c['type'])}{extra}, paragraphs: [")
        for p in c['paragraphes']:
            L.append(f"        {{ text: {s(p['texte'])}, image: {s(p['image'])} }},")
        L.append("      ] },")
    L.append("    ],")
    L.append("  },")
L.append("}")
io.open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
print('ok', len(m), 'années')
