export type LegumeId = string

export type ModePlacement = 'unite' | 'rang'

/** Fenêtre en semaines par rapport à une date de gelée (négatif = avant). */
export type FenetreSemaines = [number, number]

export interface Legume {
  id: LegumeId
  nom: string
  mode: ModePlacement
  espacementCm: number
  /** Écart entre deux rangs (légumes semés en ligne) ; valeur indicative. */
  entreRangsCm?: number
  sensibleGel: boolean
  /** Par rapport à la dernière gelée. */
  semisAbri: FenetreSemaines | null
  /** Par rapport à la dernière gelée. */
  semisTerre: FenetreSemaines | null
  /** Par rapport à la première gelée d'automne. */
  semisAutomne: FenetreSemaines | null
  /** Par rapport à la dernière gelée. */
  plantation: FenetreSemaines | null
  /** Depuis le semis en terre ou la plantation. */
  joursAvantRecolte: [number, number]
  rendementKgParPlant: number
  consoKgParPersonneSemaine: number
  prixKg: number
  /** Reste en place plusieurs années (fraisier). */
  vivace?: boolean
}

export interface Zone {
  codePostal: string
  departement: string
  /** "MM-JJ" */
  derniereGelee: string
  /** "MM-JJ" */
  premiereGelee: string
}

export type TypeElement = 'planche' | 'bac' | 'serre' | 'allee' | 'composteur' | 'recuperateur' | 'pelouse'

/** Coordonnées et dimensions en centimètres. */
export interface Element {
  id: string
  type: TypeElement
  nom: string
  x: number
  y: number
  l: number
  h: number
  /** Hauteur des parois (cm), pour les bacs ; absente = HAUTEUR_BAC_DEFAUT. */
  hauteurCm?: number
}

export interface Jardin {
  id: string
  largeurCm: number
  hauteurCm: number
  elements: Element[]
}

export interface Culture {
  id: string
  legumeId: LegumeId
  elementId: string
  mode: ModePlacement
  /** cm : centre (unité) ou coin haut-gauche (rang) */
  x: number
  y: number
  l?: number
  h?: number
  nbPlants: number
  /** ISO AAAA-MM-JJ : semis en terre ou plantation */
  debut: string
  fin: string | null
  origine: 'semis' | 'plantation'
}

export interface Recolte {
  id: string
  legumeId: LegumeId
  date: string
  kg: number
}

export interface Graine {
  id: string
  legumeId: LegumeId
  variete: string
  quantite: string
  peremption: string | null
  provenance: string
}

export interface TacheManuelle {
  id: string
  titre: string
  date: string
  elementId: string | null
  faite: boolean
}

export interface Profil {
  zone: Zone | null
  foyer: number
  prixPerso: Record<LegumeId, number>
  tachesFaites: string[]
}
