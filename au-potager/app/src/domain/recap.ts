import { finEffective, periodeRecolte } from './calendrier'
import { legume } from './donnees'
import { HAUTEUR_BAC_DEFAUT, materiauxBac, PALETTE, type Materiaux } from './palette'
import type { Culture, Element, Jardin, LegumeId } from './types'

const m = (cm: number) => String(Math.round(cm) / 100).replace('.', ',')

export const hauteurBac = (e: Element) => e.hauteurCm ?? HAUTEUR_BAC_DEFAUT

export interface Totaux {
  bacs: { element: Element; materiaux: Materiaux }[]
  pieces: { longueurCm: number; nombre: number }[]
  planches: number
  palettes: number
  poteaux: number
  vis: number
  terreauLitres: number
  sacs40L: number
  bacheM2: number
}

/** Matériaux de tous les bacs du jardin. Les palettes sont comptées sur le total des planches (les chutes se partagent). */
export function totauxMateriaux(j: Jardin): Totaux {
  const bacs = j.elements.filter((e) => e.type === 'bac').map((e) => ({ element: e, materiaux: materiauxBac({ l: e.l, h: e.h, hauteurCm: hauteurBac(e) }) }))
  const pieces = new Map<number, number>()
  for (const b of bacs) for (const p of b.materiaux.pieces) pieces.set(p.longueurCm, (pieces.get(p.longueurCm) ?? 0) + p.nombre)
  const somme = (f: (x: Materiaux) => number) => bacs.reduce((n, b) => n + f(b.materiaux), 0)
  const planches = somme((x) => x.planches)
  const terreauLitres = somme((x) => x.terreauLitres)
  return {
    bacs,
    pieces: [...pieces].sort((a, b) => b[0] - a[0]).map(([longueurCm, nombre]) => ({ longueurCm, nombre })),
    planches,
    palettes: Math.ceil(planches / PALETTE.planchesParPalette),
    poteaux: somme((x) => x.poteaux.nombre),
    vis: somme((x) => x.vis),
    terreauLitres,
    sacs40L: Math.ceil(terreauLitres / PALETTE.sacLitres),
    bacheM2: Math.round(somme((x) => x.bacheM2) * 10) / 10,
  }
}

export interface LignePlantation {
  legumeId: LegumeId
  nom: string
  plants: number
  debut: string
  origine: Culture['origine']
  recolte: { debut: string; fin: string }
}

/** Cultures en place ou à venir à `today`, regroupées par élément puis par légume et date de mise en place. */
export function plantation(j: Jardin, cultures: Culture[], today: string): { element: Element; lignes: LignePlantation[] }[] {
  const res: { element: Element; lignes: LignePlantation[] }[] = []
  for (const e of j.elements) {
    const lignes = new Map<string, LignePlantation>()
    for (const c of cultures) {
      if (c.elementId !== e.id || finEffective(c) < today) continue
      const cle = `${c.legumeId}:${c.debut}:${c.origine}`
      const l = lignes.get(cle)
      if (l) l.plants += c.nbPlants
      else lignes.set(cle, { legumeId: c.legumeId, nom: legume(c.legumeId).nom, plants: c.nbPlants, debut: c.debut, origine: c.origine, recolte: periodeRecolte(c) })
    }
    if (lignes.size) res.push({ element: e, lignes: [...lignes.values()].sort((a, b) => a.debut.localeCompare(b.debut)) })
  }
  return res
}

export function dimensions(e: Element): string {
  return `${m(e.l)} × ${m(e.h)} m${e.type === 'bac' ? `, ${hauteurBac(e)} cm de haut` : ''}`
}

/** Texte brut à partager (messagerie, e-mail) ou à coller dans des notes. */
export function texteRecapitulatif(j: Jardin, cultures: Culture[], today: string): string {
  const lignes = [`Mon jardin : ${m(j.largeurCm)} × ${m(j.hauteurCm)} m`, '']
  const p = plantation(j, cultures, today)
  for (const e of j.elements.filter((x) => ['planche', 'bac', 'serre'].includes(x.type))) {
    const pl = p.find((x) => x.element.id === e.id)
    const contenu = pl ? pl.lignes.map((l) => `${l.nom} × ${l.plants}`).join(', ') : 'vide'
    lignes.push(`${e.nom} (${dimensions(e)}) : ${contenu}`)
  }
  const t = totauxMateriaux(j)
  if (t.bacs.length) {
    lignes.push('', `Matériaux pour ${t.bacs.length} bac${t.bacs.length > 1 ? 's' : ''} : ${t.palettes} palettes (${t.planches} planches), ${t.poteaux} poteaux, ${t.vis} vis, ${t.terreauLitres} L de terreau (${t.sacs40L} sacs de 40 L)`)
    lignes.push(`Découpe : ${t.pieces.map((x) => `${x.nombre} × ${String(x.longueurCm).replace('.', ',')} cm`).join(', ')}`)
  }
  lignes.push('', 'Fait avec Au potager')
  return lignes.join('\n')
}
