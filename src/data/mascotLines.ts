// Répliques du général Jalo, gardien en chef du musée. Ton : un vieux général d'antan,
// bienveillant et un peu pompeux, qui tutoie les visiteurs (« soldat »). Plusieurs
// variantes pour ne pas radoter, et adaptées à l'aile où il se trouve (velours du musée,
// galerie moderne, néons du futur, ruines). Même à la table de blackjack, c'est le même
// Jalo qui parle (voir CROUPIER) : il tutoie et garde ses manies de général.
import type { WingId } from './views'

export const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]

export const NAME = 'Général Jalo'
export const NAME_LC = 'général Jalo' // au milieu d'une phrase

export const LINES = {
  // dialogue d'accueil dans le hall (il arrive en marchant)
  greet: [
    'Halte-là ! Général Jalo, gardien en chef de ce musée.',
    'Quarante ans d’inventions t’attendent, de 2006 à 2046. Le chronomètre tourne : trouve la sortie au plus vite !',
    'Perdu en route ? Clique sur moi dans le coin de l’écran, ou appuie sur H. Bonne visite, soldat !',
  ],
  greetBark: 'Halte-là, visiteur !',
  greetNight: 'Et bonne Nuit de l’Info, soldat ! Sauvegarde souvent, bois de l’eau, déploie avant l’aube.',
  greetImpostor: 'Attends… tu t’appelles Jalo, toi aussi ? Il ne peut y avoir qu’un seul général ici. Je t’ai à l’œil.',
  // à son bureau, dans les grandes salles vidées : le décor change, ses souvenirs aussi
  desk: {
    musee: [
      ['Ah, un visiteur ! Assieds-toi, il n’y a plus rien à voir dans cette salle.', 'Toutes les œuvres ont disparu en une seule nuit. Même les cadres dorés. L’enquête piétine.'],
      ['Encore toi ! Sous ce velours rouge, il y avait des chefs-d’œuvre. Il ne reste que mon bureau.', 'Un général ne quitte jamais son poste. Même quand il n’y a plus rien à garder.'],
    ],
    moderne: [
      ['Bienvenue dans la galerie moderne. Murs blancs, parquet ciré… et vitrines vides.', 'Le voleur a laissé une seule chose : un QR code. Il mène à une vidéo de chat. Insolent.'],
      ['Ici, on exposait des écrans. On a gardé les prises électriques, c’est déjà ça.', 'Je classe des dossiers en attendant les renforts. Sur papier : le papier, ça ne plante jamais.'],
    ],
    futur: [
      ['Les néons ronronnent, soldat, mais la salle est vide. Même les hologrammes sont partis.', 'Mon bureau est le seul meuble sans écran de tout l’étage. J’y tiens.'],
      ['Tu sens cette odeur de câble chaud ? C’est le futur. Il sent un peu le grille-pain.', 'Le colonel prétend que les robots me remplaceront. Qu’ils essaient de porter ce bicorne.'],
    ],
    ruines: [
      ['Tu es arrivé jusqu’ici ? Bravo. Les ruines ne pardonnent pas aux distraits.', 'Mon bureau a survécu à tout. Les termites, les tempêtes… et la paperasse.'],
      ['La mousse a mangé les tableaux, mais pas mes souvenirs. J’ai tout vu passer depuis 2006.', 'La sortie n’est plus très loin. Les vieux généraux sentent ces choses-là.'],
    ],
  } satisfies Record<WingId, string[][]>,
  deskBark: {
    musee: 'Psst… par ici, soldat !',
    moderne: 'Psst ! Le bureau de la galerie, c’est ici.',
    futur: 'Psst ! Par ici, sous le néon qui clignote.',
    ruines: 'Psst… par ici, entre les pierres !',
  } satisfies Record<WingId, string>,
  wing: {
    musee: ['L’aile du musée, 2006 à 2015 ! Smartphones, réseaux sociaux… De mon temps, on envoyait des pigeons.'],
    moderne: ['La galerie moderne, 2016 à 2026 ! Ouvre l’œil : je tiens une table de blackjack dans chaque aile.', 'La galerie moderne : ce que tu vis tous les jours, mais rangé dans des vitrines.'],
    futur: ['L’aile du futur : demain, en plus grand. Méfie-toi des portes du temps, leur humeur change vite.'],
    ruines: ['Les ruines, 2037 à 2046 : le musée, longtemps après. De la fiction assumée… espérons-le.'],
  } satisfies Record<WingId, string[]>,
  deadEnd: {
    musee: ['Cul-de-sac ! Même le velours ne mène nulle part ici. Demi-tour : Retour arrière.', 'Impasse, soldat. Un général sait reculer : Retour arrière.'],
    moderne: ['Mur blanc, fin du parcours. Fais demi-tour avec le bouton en bas de l’écran.', 'Impasse ! Même la galerie moderne a ses culs-de-sac. Retour arrière.'],
    futur: ['Accès refusé, comme dirait un terminal. Demi-tour, soldat : Retour arrière.', 'Fin de couloir. Le futur aussi a des impasses. Retour arrière.'],
    ruines: ['Éboulement ! On ne passe plus. Demi-tour : Retour arrière.', 'Les pierres ont bouché le passage. Un général sait reculer : Retour arrière.'],
  } satisfies Record<WingId, string[]>,
  // les annexes exposent la culture pop de l'année : mèmes, Internet, jeux vidéo, fun facts
  annex: {
    musee: ['Une annexe ! On y garde la culture pop de l’époque : mèmes, jeux, fun facts. Lis la fiche, et ramasse ce qui brille.'],
    moderne: ['Une annexe de la galerie : ici, ce sont les mèmes et les tendances d’Internet. Ouvre l’œil… et la fiche.'],
    futur: ['Une annexe du futur : la culture pop qu’on imagine pour demain. Rien n’est encore arrivé, en principe.'],
    ruines: ['Une annexe des ruines : on y expose les mèmes retrouvés dans les décombres. L’archéologie a bien changé.'],
  } satisfies Record<WingId, string[]>,
  exitNear: ['La sortie est là ! Clique sur la porte, le chronomètre t’attend.'],
  weapon: {
    pompe: 'Un fusil à pompe ! Touche F ou clic droit pour viser, puis tire sur les murs fissurés.',
    laser: 'Un fusil laser : plus précis, deux tirs suffisent par mur.',
    plasma: 'Le canon à plasma ! Un seul tir abat un mur, mais il dévore les munitions.',
    piment: 'Un lance-piments bricolé dans les ruines. Explosif, et économe !',
  } as Record<string, string>,
  decoy: ['Ce mur était un leurre. Les vrais raccourcis mènent plusieurs salles plus loin.', 'Encore un leurre ! Deux secondes de perdues, ce n’est pas la guerre.'],
  break: ['Brèche ouverte ! Passe vite, soldat.', 'Par ma cocarde, quel tir ! Un passage dérobé.'],
  noEnergy: ['Plus de munitions ! Les recharges se cachent dans les annexes, ou chez les marchands.'],
  lowOil: ['Ta lanterne faiblit, tout s’assombrit. Ramasse une fiole d’huile : elle se versera toute seule. Les annexes et les marchands en ont.'],
  mirror: ['Tout est à l’envers ! Gauche et droite sont échangées pendant 3 salles.'],
  teleportFwd: ['Téléporté en avant ! La chance sourit aux audacieux.'],
  teleportBack: ['Téléporté en arrière… La carte (M) t’aidera à t’y retrouver.'],
  warpGood: ['Saut temporel réussi : dix secondes de gagnées !'],
  warpBad: ['Aïe, le temps a bondi dans le mauvais sens. On repart !'],
  read: ['Le savoir, ça rapporte : +3 jetons !'],
  buy: ['Bonne affaire, soldat.', 'Le marchand te remercie. Moi aussi, j’aime les jetons.'],
  slotBig: ['Par ma cocarde ! Mais souviens-toi : à la longue, la maison gagne toujours un peu.'],
  slotStreak: ['Trois pertes d’affilée. La maison garde environ 3,5 % de chaque mise. Une pause, peut-être ?'],
  tableStreak: ['Trois mains perdues d’affilée, soldat. Même un général sait battre en retraite. Une pause ?'],
  idle: {
    musee: ['On dirait que tu admires les moulures. Ou tu cherches la sortie ? Un indice ?'],
    moderne: ['Tu fixes ce mur blanc depuis un moment. C’est de l’art contemporain, ou tu es perdu ? Un indice ?'],
    futur: ['Les néons t’hypnotisent, soldat ? Je peux t’indiquer le chemin.'],
    ruines: ['Ne t’endors pas dans les ruines, soldat. Un indice pour sortir d’ici ?'],
  } satisfies Record<WingId, string[]>,
  loop: ['Tu tournes en rond, soldat. Un indice pour retrouver le chemin principal ?'],
  hintGo: ['Suis le cadre vert : c’est le chemin principal.', 'Par là, soldat ! Le passage en vert.'],
  hintBack: ['Cette salle est à l’écart du chemin principal : fais demi-tour, le bouton clignote en vert.'],
  hintFree: ['Tu es à court de jetons : celui-là, c’est cadeau.'],
  hintBlocked: ['Le colonel barre le passage : clique sur lui et réponds à ses questions !'],
  hintNone: ['Je ne vois pas d’autre chemin d’ici. Essaie la carte (M).'],
  wake: ['Hein ? Je ne dormais pas, je méditais.'],
} as const

/** Réplique selon l'aile (les sas et l'entrée prennent le décor de l'aile qui suit). */
export const forWing = <T,>(lines: Record<WingId, T>, wing: WingId): T => lines[wing]

// Jalo croupier : le même général, à la table de blackjack. Il tutoie, s'emballe, parle de sa cocarde.
export const CROUPIER = {
  bark: {
    musee: 'Une partie, soldat ? Ici, on joue en gants blancs.',
    moderne: 'Une partie, soldat ? Table design, règles classiques.',
    futur: 'Une partie, soldat ? Les cartes, au moins, ne plantent pas.',
    ruines: 'Une partie, soldat ? La table a survécu à tout, elle.',
  } satisfies Record<WingId, string>,
  hello: {
    musee: 'Assieds-toi, soldat ! Le général Jalo tient la banque, comme au bon vieux temps.',
    moderne: 'Bienvenue à ma table, soldat. Le général Jalo distribue, et il ne triche jamais.',
    futur: 'Une partie, soldat ? Pas d’algorithme ici : un sabot, des cartes et un vieux général.',
    ruines: 'Approche, soldat. Même au milieu des ruines, un général garde une table en état.',
  } satisfies Record<WingId, string>,
  choose: 'Choisis ta mise, puis Distribuer.',
  broke: (stake: number) => `Il te faut ${stake} jetons pour cette mise, soldat.`,
  ask: (v: number) => `Tu as ${v}, soldat. Carte ou tu restes ?`,
  more: (v: number) => `${v}. On en tire une autre ?`,
  stand: (v: number) => `Tu restes à ${v}. À moi de jouer !`,
  tip: (hit: boolean) => `Conseil du général : ${hit ? 'tire une carte' : 'reste'}.`,
  result: {
    blackjack: () => 'Blackjack ! Par ma cocarde, chapeau bas, soldat !',
    win: (p: number, d: number) => (d > 21 ? `La banque saute à ${d} ! Tu gagnes, soldat.` : `${p} contre ${d}. Victoire, je m’incline.`),
    push: (p: number) => `Égalité à ${p}. Je te rends ta mise.`,
    lose: (p: number, d: number) => (d === 21 && p !== 21 ? 'Blackjack pour la banque ! Désolé, soldat.' : `${d} contre ${p}. La banque gagne, on se relève !`),
    bust: (p: number) => `${p} : tu sautes, soldat ! La banque ramasse.`,
  },
}
