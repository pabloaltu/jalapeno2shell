// Easter eggs du musée : petits secrets qui rapportent quelques jetons (une seule fois par partie).
// Des indices sont cachés dans les fiches de culture pop des annexes (src/data/popculture.ts).
// Les mots se tapent au clavier pendant la visite ; ils évitent les touches de jeu (M, I, F, H, S).

export type EggId = 'konami' | 'yolo' | 'doge' | 'answer' | 'cake' | 'respects' | 'clicker' | 'maya'

export interface Egg {
  id: EggId
  name: string // affiché dans la fenêtre Pause une fois trouvé
  reward: number // jetons
  line: string // réaction du général Jalo
}

export const EGGS: Record<EggId, Egg> = {
  konami: { id: 'konami', name: 'Le code Konami', reward: 30, line: '↑ ↑ ↓ ↓ ← → ← → B A ! Tu connais tes classiques, soldat. Trente vies… pardon, trente jetons !' },
  yolo: { id: 'yolo', name: 'YOLO (2012)', reward: 5, line: 'YOLO ? On ne vit qu’une fois, soldat, mais on peut visiter ce musée autant de fois qu’on veut.' },
  doge: { id: 'doge', name: 'Doge (2013)', reward: 5, line: 'Wow. Much général. Very jetons. Such secret.' },
  answer: { id: 'answer', name: 'La réponse : 42', reward: 4, line: '42 ! La réponse à la grande question sur la vie, l’univers et le reste. Reste à trouver la question… et la sortie.' },
  cake: { id: 'cake', name: 'Le gâteau (2007)', reward: 5, line: 'Le gâteau est un mensonge, soldat. Les jetons, eux, sont bien réels.' },
  respects: { id: 'respects', name: 'Press F (2014)', reward: 1, line: 'F. Respects payés, soldat. Un jeton pour la peine.' },
  clicker: { id: 'clicker', name: 'Jalo Clicker (2013)', reward: 3, line: 'Arrête de cliquer sur moi, soldat ! Je ne suis pas un cookie. Tiens, trois jetons, et laisse-moi tranquille.' },
  maya: { id: 'maya', name: 'La fin du monde de 2012', reward: 2, line: 'Le 21 décembre 2012, le monde devait finir. On est toujours là, soldat. Ouf.' },
}

export const EGG_LIST = Object.values(EGGS)

/** Mots secrets tapés au clavier (en minuscules, sans les touches de jeu). */
export const EGG_WORDS: { word: string; egg: EggId }[] = [
  { word: 'yolo', egg: 'yolo' },
  { word: 'doge', egg: 'doge' },
  { word: '42', egg: 'answer' },
  { word: 'cake', egg: 'cake' },
]

export const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
export const CLICKER_CLICKS = 10 // clics rapides sur Jalo dans le coin de l'écran
export const CLICKER_WINDOW_MS = 4000
export const DOGE_WORDS = ['wow', 'much musée', 'very histoire', 'such pixel', 'so jalapeño', 'many salles', 'wow']
