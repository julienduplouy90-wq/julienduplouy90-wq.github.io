import { legume } from './donnees'
import type { Culture, Element, Jardin, Legume } from './types'

export const TAILLE_MIN = 30

const borner = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export function contraindre(e: Element, j: Jardin): Element {
  const l = borner(e.l, TAILLE_MIN, j.largeurCm)
  const h = borner(e.h, TAILLE_MIN, j.hauteurCm)
  return { ...e, l, h, x: borner(e.x, 0, j.largeurCm - l), y: borner(e.y, 0, j.hauteurCm - h) }
}

export function magnetiser(v: number, pas = 10): number {
  return Math.round(v / pas) * pas
}

export function nbPlantsRang(l: Legume, lCm: number, hCm: number): number {
  const esp = l.espacementCm
  return Math.max(1, Math.floor(lCm / esp) * Math.max(1, Math.floor(hCm / esp)))
}

export function culturesDe(elementId: string, cultures: Culture[]): Culture[] {
  return cultures.filter((c) => c.elementId === elementId)
}

/** Les cultures de `e`, modifiées pour rester à l'intérieur. */
export function ramenerCultures(e: Element, cultures: Culture[]): Culture[] {
  return culturesDe(e.id, cultures).map((c) => {
    if (c.mode === 'unite') return { ...c, x: borner(c.x, e.x, e.x + e.l), y: borner(c.y, e.y, e.y + e.h) }
    const x = borner(c.x, e.x, e.x + e.l - 1)
    const y = borner(c.y, e.y, e.y + e.h - 1)
    const l = Math.min(c.l ?? e.l, e.x + e.l - x)
    const h = Math.min(c.h ?? e.h, e.y + e.h - y)
    return { ...c, x, y, l, h, nbPlants: nbPlantsRang(legume(c.legumeId), l, h) }
  })
}

/** Cultures de l'élément après un déplacement ou un redimensionnement : elles suivent l'élément puis restent dedans. */
export function ajusterCultures(ancien: Element, nouveau: Element, cultures: Culture[]): Culture[] {
  const dx = nouveau.x - ancien.x
  const dy = nouveau.y - ancien.y
  const decalees = culturesDe(ancien.id, cultures).map((c) => ({ ...c, x: c.x + dx, y: c.y + dy }))
  return ramenerCultures(nouveau, decalees)
}

/** Nouvelles dimensions du jardin : les éléments restent dedans, leurs cultures les suivent. */
export function redimensionnerJardin(j: Jardin, largeurCm: number, hauteurCm: number, cultures: Culture[]): { jardin: Jardin; cultures: Culture[] } {
  const jardin: Jardin = { ...j, largeurCm, hauteurCm, elements: [] }
  const modifiees: Culture[] = []
  for (const e of j.elements) {
    const n = contraindre(e, jardin)
    jardin.elements.push(n)
    modifiees.push(...ajusterCultures(e, n, cultures))
  }
  return { jardin, cultures: modifiees }
}

/** Élément le plus haut (dernier dessiné) qui contient le point. */
export function elementSous(j: Jardin, x: number, y: number): Element | null {
  for (let i = j.elements.length - 1; i >= 0; i--) {
    const e = j.elements[i]
    if (x >= e.x && x <= e.x + e.l && y >= e.y && y <= e.y + e.h) return e
  }
  return null
}
