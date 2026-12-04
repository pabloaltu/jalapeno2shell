// Répliques du général Jalo, gardien en chef du musée. Ton : un vieux général d'antan,
// bienveillant et un peu pompeux, qui tutoie les visiteurs (« soldat »). Plusieurs
// variantes pour ne pas radoter.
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
  // à son bureau, dans les grandes salles vidées
  desk: [
    ['Ah, un visiteur ! Asseyez-vous, il n’y a plus rien à voir ici.', 'Toutes les œuvres ont disparu en une seule nuit. L’enquête piétine.'],
    ['Encore toi ! Cette salle a été vidée, mais mon bureau reste ouvert.', 'Un général ne quitte jamais son poste. Même quand il n’y a plus rien à garder.'],
  ],
  deskBark: 'Psst… par ici !',
  wing: {
    musee: ['L’aile du musée, 2006 à 2015 ! Smartphones, réseaux sociaux… De mon temps, on envoyait des pigeons.'],
    moderne: ['La galerie moderne, 2016 à 2026 ! Ouvre l’œil : je tiens une table de blackjack dans chaque aile.', 'La galerie moderne : ce que tu vis tous les jours, mais rangé dans des vitrines.'],
    futur: ['L’aile du futur : demain, en plus grand. Méfie-toi des portes du temps, leur humeur change vite.'],
    ruines: ['Les ruines, 2037 à 2046 : le musée, longtemps après. De la fiction assumée… espérons-le.'],
  } satisfies Record<WingId, string[]>,
  deadEnd: ['Cul-de-sac ! Fais demi-tour avec le bouton en bas de l’écran, ou Retour arrière.', 'Impasse, soldat. Un général sait reculer : Retour arrière.'],
  annex: ['Une annexe ! On y trouve souvent des objets. Ramasse ce qui brille.'],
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
  lowOil: ['Ta lanterne faiblit, tout s’assombrit. Une fiole d’huile la ravivera : inventaire, touche I.'],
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
  idle: ['On dirait que tu cherches la sortie. Veux-tu un indice ?'],
  loop: ['Tu tournes en rond, soldat. Un indice pour retrouver le chemin principal ?'],
  hintGo: ['Suis le cadre vert : c’est le chemin principal.', 'Par là, soldat ! Le passage en vert.'],
  hintBack: ['Cette salle est à l’écart du chemin principal : fais demi-tour, le bouton clignote en vert.'],
  hintFree: ['Tu es à court de jetons : celui-là, c’est cadeau.'],
  hintBlocked: ['Le colonel barre le passage : clique sur lui et réponds à ses questions !'],
  hintNone: ['Je ne vois pas d’autre chemin d’ici. Essaie la carte (M).'],
  wake: ['Hein ? Je ne dormais pas, je méditais.'],
} as const
