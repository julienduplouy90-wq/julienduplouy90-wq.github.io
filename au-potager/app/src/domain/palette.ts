/**
 * Bac potager en planches de palette : nombre de planches, liste de découpe, poteaux, vis, terreau.
 *
 * Construction retenue (la plus courante en vidéo et en atelier) :
 * - les planches sont posées à plat, en rangs superposés, vissées sur des poteaux verticaux ;
 * - les deux côtés « largeur » (axe x du plan) font toute la longueur extérieure, les deux autres côtés
 *   sont pris entre eux, donc raccourcis de deux épaisseurs ;
 * - un poteau à chaque angle, plus des poteaux intermédiaires pour qu'aucune travée ne dépasse 100 cm
 *   (au-delà, la planche de 22 mm se bombe sous la poussée de la terre) ;
 * - une pièce de planche s'arrête toujours sur un poteau et ne dépasse pas la longueur d'une planche.
 */

export const PALETTE = {
  /** Planche de palette EUR (EPAL) : 1 200 mm de long. */
  longueurPlancheCm: 120,
  /** Largeur retenue : les planches font 100 ou 145 mm ; 100 mm est le cas le plus défavorable. */
  largeurPlancheCm: 10,
  epaisseurCm: 2.2,
  /** Une palette EUR compte 11 planches ; on en compte 8 récupérables sans casse (démontage au pied-de-biche). */
  planchesParPalette: 8,
  /** Trait de scie. */
  traitCm: 0.3,
  /** Travée maximale entre deux poteaux. */
  traveeMaxCm: 100,
  /** Vis par contact planche / poteau. */
  visParContact: 2,
  /** Terreau rempli jusqu'à 5 cm sous le bord. */
  reserveHautCm: 5,
  sacLitres: 40,
} as const

export const HAUTEUR_BAC_DEFAUT = 40
export const HAUTEUR_BAC_MIN = 10
export const HAUTEUR_BAC_MAX = 100

const arrondi1 = (v: number) => Math.round(v * 10) / 10

/**
 * Découpe un côté de longueur `s` : poteaux intermédiaires régulièrement espacés (travée ≤ 100 cm),
 * puis pièces regroupant le plus de travées possible sans dépasser une planche.
 */
export function travees(s: number): { poteaux: number; pieces: number[] } {
  const poteaux = Math.max(0, Math.ceil(s / PALETTE.traveeMaxCm) - 1)
  const nTravees = poteaux + 1
  const travee = s / nTravees
  const parPiece = Math.max(1, Math.floor((PALETTE.longueurPlancheCm + 1e-9) / travee))
  const pieces: number[] = []
  for (let reste = nTravees; reste > 0; reste -= parPiece) pieces.push(arrondi1(travee * Math.min(parPiece, reste)))
  return { poteaux, pieces }
}

export interface PlancheDecoupee { pieces: number[]; chute: number }

/** Range les pièces dans des planches de 120 cm (premier ajustement décroissant), trait de scie compris. */
export function decouper(pieces: number[], longueur: number = PALETTE.longueurPlancheCm, trait: number = PALETTE.traitCm): PlancheDecoupee[] {
  const planches: { pieces: number[]; utilise: number }[] = []
  for (const p of [...pieces].sort((a, b) => b - a)) {
    const cible = planches.find((pl) => pl.utilise + trait + p <= longueur + 1e-9)
    if (cible) { cible.pieces.push(p); cible.utilise += trait + p }
    else planches.push({ pieces: [p], utilise: p })
  }
  return planches.map((pl) => ({ pieces: pl.pieces, chute: Math.max(0, arrondi1(longueur - pl.utilise - (pl.pieces.length > 0 && pl.utilise < longueur ? trait : 0))) }))
}

export interface Materiaux {
  rangs: number
  /** Pièces à couper, regroupées par longueur (cm). */
  pieces: { longueurCm: number; nombre: number }[]
  decoupe: PlancheDecoupee[]
  planches: number
  palettes: number
  poteaux: { nombre: number; longueurCm: number }
  vis: number
  terreauLitres: number
  sacs40L: number
  /** Géotextile ou bâche pour doubler l'intérieur, 10 % de recouvrement compris. */
  bacheM2: number
  alertes: string[]
}

/** Matériaux d'un bac de dimensions extérieures l × h (cm, vue de dessus) et de hauteur `hauteurCm`. */
export function materiauxBac({ l, h, hauteurCm }: { l: number; h: number; hauteurCm: number }): Materiaux {
  const e = PALETTE.epaisseurCm
  const rangs = Math.ceil(hauteurCm / PALETTE.largeurPlancheCm)
  const coteL = travees(l)
  const coteH = travees(h - 2 * e)
  const parRang = [...coteL.pieces, ...coteL.pieces, ...coteH.pieces, ...coteH.pieces]
  const toutes = Array.from({ length: rangs }, () => parRang).flat()

  const compte = new Map<number, number>()
  for (const p of toutes) compte.set(p, (compte.get(p) ?? 0) + 1)
  const pieces = [...compte].sort((a, b) => b[0] - a[0]).map(([longueurCm, nombre]) => ({ longueurCm, nombre }))

  const decoupe = decouper(toutes)
  // Contacts planche / poteau : chaque pièce touche les poteaux de ses deux bouts et ceux qu'elle enjambe.
  const contacts = (c: { poteaux: number; pieces: number[] }) => c.pieces.length + 1 + c.poteaux
  const contactsRang = 2 * contacts(coteL) + 2 * contacts(coteH)

  const interieur = (l - 2 * e) * (h - 2 * e)
  const terreauLitres = Math.round((interieur * Math.max(0, hauteurCm - PALETTE.reserveHautCm)) / 1000)
  const perimetre = 2 * (l - 2 * e) + 2 * (h - 2 * e)

  const alertes: string[] = []
  if (hauteurCm > 80) alertes.push('Au-delà de 80 cm de haut, la terre pousse fort sur les planches : ajoute une traverse à mi-hauteur.')
  if (Math.min(l, h) > 120) alertes.push('Plus de 120 cm de large, le centre est difficile à atteindre : prévois un accès des deux côtés.')

  return {
    rangs,
    pieces,
    decoupe,
    planches: decoupe.length,
    palettes: Math.ceil(decoupe.length / PALETTE.planchesParPalette),
    poteaux: { nombre: 4 + 2 * coteL.poteaux + 2 * coteH.poteaux, longueurCm: hauteurCm },
    vis: rangs * contactsRang * PALETTE.visParContact,
    terreauLitres,
    sacs40L: Math.ceil(terreauLitres / PALETTE.sacLitres),
    bacheM2: Math.round((perimetre * hauteurCm * 1.1) / 10_000 * 10) / 10,
    alertes,
  }
}
