import type { CartelId } from './views'

export interface Cartel {
  title: string
  meta: string
  text: string
}

// Textes placeholders (prototype) — le vrai contenu des articles viendra plus tard.
export const CARTELS: Record<CartelId, Cartel> = {
  p_ruines: {
    title: 'Ruines du forum au couchant',
    meta: 'Atelier inconnu · huile sur toile',
    text: 'Trois colonnes survivent au temple. Le soleil, lui, se couche chaque soir sans témoin.',
  },
  p_colisee: {
    title: "L'Amphithéâtre, la nuit",
    meta: 'Anonyme · huile sur toile',
    text: 'Les gradins sont vides. Certains gardiens jurent entendre la foule après la fermeture.',
  },
  p_portrait: {
    title: "Portrait d'un sénateur",
    meta: 'École romaine · tempera sur bois',
    text: "Couronné de laurier, il fixe les visiteurs depuis deux mille ans. Il n'a jamais cligné des yeux.",
  },
  p_nature: {
    title: 'Nature morte aux grenades',
    meta: 'Atelier flamand · huile sur cuivre',
    text: 'Grenade, coing et figue verte. Le pichet de terre cuite est fêlé, comme le mur derrière lui.',
  },
  p_grand: {
    title: "L'Amphithéâtre, la nuit (grand format)",
    meta: 'Anonyme · huile sur toile, 3 × 2 m',
    text: "La pièce maîtresse de l'aile. Un cordon de velours vous en sépare : rien d'autre ici, il faut faire demi-tour.",
  },
}
