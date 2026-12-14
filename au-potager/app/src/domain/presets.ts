import { nouvelId } from './dates'
import { HAUTEUR_BAC_DEFAUT } from './palette'
import type { Element, Jardin } from './types'

/** Modèles de départ : un plan réaliste en un geste, que l'on ajuste ensuite. */
export interface Modele {
  id: 'palettes' | 'planches' | 'petit' | 'vierge'
  titre: string
  description: string
  largeurCm: number
  hauteurCm: number
  elements: Omit<Element, 'id'>[]
}

const bac = (nom: string, x: number, y: number, l = 120, h = 80): Omit<Element, 'id'> =>
  ({ type: 'bac', nom, x, y, l, h, hauteurCm: HAUTEUR_BAC_DEFAUT })

export const MODELES: Modele[] = [
  {
    id: 'palettes', titre: 'Bacs en palettes', largeurCm: 600, hauteurCm: 400,
    description: '4 bacs de 120 × 80 cm, 40 cm de haut, avec allée et récupérateur d\'eau.',
    elements: [
      bac('Bac 1', 60, 60), bac('Bac 2', 240, 60), bac('Bac 3', 60, 220), bac('Bac 4', 240, 220),
      { type: 'allee', nom: 'Allée', x: 0, y: 160, l: 600, h: 50 },
      { type: 'recuperateur', nom: "Récupérateur d'eau", x: 480, y: 60, l: 60, h: 60 },
      { type: 'composteur', nom: 'Composteur', x: 460, y: 260, l: 100, h: 100 },
    ],
  },
  {
    id: 'planches', titre: 'Potager en planches', largeurCm: 800, hauteurCm: 500,
    description: '4 planches de culture de 1,2 × 3,5 m séparées par des passe-pieds.',
    elements: [
      ...[40, 200, 360, 520].map((x, i): Omit<Element, 'id'> => ({ type: 'planche', nom: `Planche ${i + 1}`, x, y: 40, l: 120, h: 350 })),
      { type: 'composteur', nom: 'Composteur', x: 680, y: 40, l: 100, h: 100 },
      { type: 'recuperateur', nom: "Récupérateur d'eau", x: 700, y: 180, l: 60, h: 60 },
      { type: 'allee', nom: 'Allée', x: 0, y: 420, l: 800, h: 60 },
    ],
  },
  {
    id: 'petit', titre: 'Petit espace', largeurCm: 300, hauteurCm: 200,
    description: 'Terrasse ou cour : 2 bacs de 120 × 60 cm le long d\'un mur.',
    elements: [bac('Bac 1', 20, 20, 120, 60), bac('Bac 2', 160, 20, 120, 60)],
  },
  {
    id: 'vierge', titre: 'Plan vierge', largeurCm: 1000, hauteurCm: 500,
    description: 'Tu dessines tout toi-même, aux dimensions de ton terrain.',
    elements: [],
  },
]

/** Jardin prêt à enregistrer ; le plan vierge prend les dimensions saisies. */
export function creerJardin(id: Modele['id'], largeurCm?: number, hauteurCm?: number): Jardin {
  const m = MODELES.find((x) => x.id === id) ?? MODELES[3]
  return {
    id: nouvelId(),
    largeurCm: id === 'vierge' && largeurCm ? largeurCm : m.largeurCm,
    hauteurCm: id === 'vierge' && hauteurCm ? hauteurCm : m.hauteurCm,
    elements: m.elements.map((e) => ({ ...e, id: nouvelId() })),
  }
}

/** Tailles courantes par type de structure (cm), proposées en un geste dans le catalogue et les réglages. */
export const TAILLES_STANDARD: Record<Element['type'], { libelle: string; l: number; h: number; hauteurCm?: number }[]> = {
  bac: [
    { libelle: 'Rehausse de palette', l: 120, h: 80, hauteurCm: 40 },
    { libelle: 'Carré potager', l: 120, h: 120, hauteurCm: 40 },
    { libelle: 'Demi-palette', l: 80, h: 60, hauteurCm: 40 },
    { libelle: 'Bac long', l: 200, h: 80, hauteurCm: 40 },
    { libelle: 'Bac surélevé', l: 120, h: 80, hauteurCm: 80 },
  ],
  planche: [
    { libelle: 'Planche courte', l: 120, h: 300 },
    { libelle: 'Planche longue', l: 120, h: 500 },
    { libelle: 'Planche étroite', l: 80, h: 200 },
  ],
  serre: [{ libelle: 'Petite serre', l: 300, h: 200 }, { libelle: 'Tunnel', l: 400, h: 300 }],
  allee: [{ libelle: 'Passe-pied', l: 300, h: 40 }, { libelle: 'Allée brouette', l: 300, h: 80 }],
  composteur: [{ libelle: 'Composteur 1 m³', l: 100, h: 100 }, { libelle: 'Double bac', l: 200, h: 100 }],
  recuperateur: [{ libelle: '300 L', l: 60, h: 60 }, { libelle: '1 000 L (cuve IBC)', l: 120, h: 100 }],
  pelouse: [{ libelle: 'Pelouse', l: 300, h: 300 }],
}
