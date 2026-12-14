import { legume } from './donnees'
import type { Culture, Element, Jardin, Legume } from './types'

/** Plant ou rang proposé, sans identité ni dates (ajoutées à l'enregistrement). */
export type Pose = Pick<Culture, 'mode' | 'x' | 'y' | 'nbPlants'> & { l?: number; h?: number }

interface Rect { x: number; y: number; l: number; h: number }

/** Marge laissée à chaque bout d'un rang, contre la paroi. */
const MARGE_RANG_CM = 5
/** Comme pour tropSerres : en dessous de 80 % de l'écart conseillé, deux plants se gênent. */
const TOLERANCE = 0.8

const entreRangs = (l: Legume) => l.entreRangsCm ?? 2 * l.espacementCm
const chevauche = (a: Rect, b: Rect) => a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h

/** Emprise d'un plant ou d'un rang, élargie de la moitié de l'écart qu'il demande autour de lui. */
function emprise(p: Pose, l: Legume): Rect {
  if (p.mode === 'unite') {
    const d = (TOLERANCE * l.espacementCm) / 2
    return { x: p.x - d, y: p.y - d, l: 2 * d, h: 2 * d }
  }
  const d = (TOLERANCE * entreRangs(l)) / 2
  const lc = p.l ?? l.espacementCm
  const hc = p.h ?? l.espacementCm
  // Le rang s'élargit perpendiculairement à sa longueur.
  return lc >= hc ? { x: p.x, y: p.y - d, l: lc, h: hc + 2 * d } : { x: p.x - d, y: p.y, l: lc + 2 * d, h: hc }
}

function libre(p: Pose, l: Legume, existantes: Culture[]): boolean {
  return existantes.every((c) => {
    const lc = legume(c.legumeId)
    if (p.mode === 'unite' && c.mode === 'unite') {
      const min = (l.espacementCm + lc.espacementCm) / 2
      return Math.hypot(p.x - c.x, p.y - c.y) >= TOLERANCE * min
    }
    return !chevauche(emprise(p, l), emprise(c, lc))
  })
}

/**
 * Disposition standard d'un légume dans un élément, en ne gardant que la place libre.
 * - À l'unité : grille carrée au pas de l'espacement conseillé, centrée dans l'élément.
 * - En ligne : rangs parallèles au grand côté, espacés de l'écart entre rangs, centrés ;
 *   chaque rang a l'épaisseur d'un plant et laisse 5 cm à chaque bout.
 */
export function remplir(e: Element, l: Legume, existantes: Culture[]): Pose[] {
  const autres = existantes.filter((c) => c.elementId === e.id)
  const poses: Pose[] = []
  if (l.mode === 'unite') {
    const s = l.espacementCm
    const nx = Math.max(1, Math.floor(e.l / s))
    const ny = Math.max(1, Math.floor(e.h / s))
    const ox = e.x + (e.l - nx * s) / 2 + s / 2
    const oy = e.y + (e.h - ny * s) / 2 + s / 2
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) poses.push({ mode: 'unite', x: ox + i * s, y: oy + j * s, nbPlants: 1 })
  } else {
    const r = entreRangs(l)
    const esp = l.espacementCm
    const horizontal = e.l >= e.h
    const long = (horizontal ? e.l : e.h) - 2 * MARGE_RANG_CM
    const court = horizontal ? e.h : e.l
    const n = Math.max(1, Math.floor(court / r))
    const o = (court - n * r) / 2 + r / 2 - esp / 2
    const nbPlants = Math.max(1, Math.floor(long / esp))
    for (let k = 0; k < n; k++) {
      const t = o + k * r
      poses.push(horizontal
        ? { mode: 'rang', x: e.x + MARGE_RANG_CM, y: e.y + t, l: long, h: esp, nbPlants }
        : { mode: 'rang', x: e.x + t, y: e.y + MARGE_RANG_CM, l: esp, h: long, nbPlants })
    }
  }
  return poses.filter((p) => libre(p, l, autres))
}

/** Passe-pied laissé autour d'une nouvelle structure. */
export const PASSE_PIED_CM = 40
const MARGE_BORD_CM = 20
const PAS_CM = 10

/** Première place (de gauche à droite, de haut en bas) où poser une structure l × h sans gêner les autres. */
export function premierEmplacementLibre(j: Jardin, l: number, h: number): { x: number; y: number } | null {
  const obstacles = j.elements.filter((e) => e.type !== 'pelouse')
  for (let y = MARGE_BORD_CM; y + h <= j.hauteurCm; y += PAS_CM) {
    for (let x = MARGE_BORD_CM; x + l <= j.largeurCm; x += PAS_CM) {
      const zone = { x: x - PASSE_PIED_CM, y: y - PASSE_PIED_CM, l: l + 2 * PASSE_PIED_CM, h: h + 2 * PASSE_PIED_CM }
      if (obstacles.every((o) => !chevauche(zone, o))) return { x, y }
    }
  }
  return null
}

/** Quart de tour autour du centre. */
export function pivoter(e: Element): Element {
  const cx = e.x + e.l / 2
  const cy = e.y + e.h / 2
  return { ...e, l: e.h, h: e.l, x: cx - e.h / 2, y: cy - e.l / 2 }
}

/** Les cultures de `e` après le quart de tour de `pivoter(e)` (sens horaire à l'écran), autour du même centre. */
export function pivoterCultures(e: Element, cultures: Culture[]): Culture[] {
  const cx = e.x + e.l / 2
  const cy = e.y + e.h / 2
  const tourner = (x: number, y: number) => ({ x: cx - (y - cy), y: cy + (x - cx) })
  return cultures.filter((c) => c.elementId === e.id).map((c) => {
    if (c.mode === 'unite' || c.l === undefined || c.h === undefined) return { ...c, ...tourner(c.x, c.y) }
    const centre = tourner(c.x + c.l / 2, c.y + c.h / 2)
    return { ...c, l: c.h, h: c.l, x: centre.x - c.h / 2, y: centre.y - c.l / 2 }
  })
}
