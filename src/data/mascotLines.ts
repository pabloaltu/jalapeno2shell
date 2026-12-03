// Répliques du Général Jalapeño. Ton : un vieux général d'antan, bienveillant et un peu
// pompeux, qui tutoie les visiteurs (« soldat »). Plusieurs variantes pour ne pas radoter.
import type { WingId } from './views'

export const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]

export const NAME = 'Général Jalapeño'

export const LINES = {
  welcome: [
    'Bienvenue au musée, soldat ! Je suis le Général Jalapeño. Perdu ? Clique sur moi ou appuie sur H.',
  ],
  wing: {
    archives: ['Les Archives, 2006 à 2015 ! Smartphones, réseaux sociaux… De mon temps, on envoyait des pigeons.'],
    present: ['Le Présent ! Ouvre l’œil : une borne d’arcade se cache dans cette aile.', 'Le Présent, enfin. Ce que tu vis tous les jours, mais rangé dans des vitrines.'],
    horizon: ['L’Horizon : demain, en plus grand. Méfie-toi des portes du temps, leur humeur change vite.'],
    speculatif: ['Le Spéculatif : de la fiction assumée. Rien ici n’est encore arrivé… quoique.'],
  } satisfies Record<WingId, string[]>,
  deadEnd: ['Cul-de-sac ! Fais demi-tour avec le bouton en bas de l’écran, ou Retour arrière.', 'Impasse, soldat. Un général sait reculer : Retour arrière.'],
  annex: ['Une annexe ! On y trouve souvent des objets. Ramasse ce qui brille.'],
  exitNear: ['La sortie est là ! Clique sur la porte, le chronomètre t’attend.'],
  laser: ['Un pistolet laser ! Touche F ou clic droit pour viser, puis tire sur les murs fissurés.'],
  plasma: ['Le canon à plasma ! Un seul tir suffit pour abattre un mur.'],
  decoy: ['Ce mur était un leurre. Les vrais raccourcis mènent plusieurs salles plus loin.', 'Encore un leurre ! Deux secondes de perdues, ce n’est pas la guerre.'],
  break: ['Brèche ouverte ! Passe vite, soldat.', 'Par ma cocarde, quel tir ! Un passage dérobé.'],
  noEnergy: ['Plus d’énergie ! Les cellules se cachent dans les annexes, ou chez les marchands.'],
  lowOil: ['Ta lanterne faiblit. Une fiole d’huile la ravivera : inventaire, touche I.'],
  mirror: ['Tout est à l’envers ! Gauche et droite sont échangées pendant 3 salles.'],
  teleportFwd: ['Téléporté en avant ! La chance sourit aux audacieux.'],
  teleportBack: ['Téléporté en arrière… La carte (M) t’aidera à t’y retrouver.'],
  warpGood: ['Saut temporel réussi : dix secondes de gagnées !'],
  warpBad: ['Aïe, le temps a bondi dans le mauvais sens. On repart !'],
  read: ['Le savoir, ça rapporte : +3 jetons !'],
  buy: ['Bonne affaire, soldat.', 'Le marchand te remercie. Moi aussi, j’aime les jetons.'],
  slotBig: ['Par ma cocarde ! Mais souviens-toi : à la longue, la maison gagne toujours un peu.'],
  slotStreak: ['Trois pertes d’affilée. La maison garde environ 3,5 % de chaque mise. Une pause, peut-être ?'],
  arcadeWin: ['Le mur du temps est tombé ! Tu as l’étoffe d’un maréchal.'],
  arcadeEnd: ['Belle partie ! Chaque brique cassée t’a rapporté un jeton.'],
  idle: ['On dirait que tu cherches la sortie. Veux-tu un indice ?'],
  loop: ['Tu tournes en rond, soldat. Un indice pour retrouver le chemin principal ?'],
  hintGo: ['Suis le cadre vert : c’est le chemin principal.', 'Par là, soldat ! Le passage en vert.'],
  hintBack: ['Cette salle est à l’écart du chemin principal : fais demi-tour, le bouton clignote en vert.'],
  hintFree: ['Tu es à court de jetons : celui-là, c’est cadeau.'],
  hintNone: ['Je ne vois pas d’autre chemin d’ici. Essaie la carte (M).'],
  wake: ['Hein ? Je ne dormais pas, je méditais.'],
} as const
