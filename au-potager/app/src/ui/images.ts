import { signal } from '@preact/signals'
import type { LegumeId } from '../domain/types'

/** Fichiers présents dans public/img (produit par scripts/images.mjs). */
export const manifeste = signal<Set<string>>(new Set())

export async function chargerManifeste(): Promise<void> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}img/manifest.json`)
    if (r.ok) manifeste.value = new Set((await r.json()) as string[])
  } catch {
    // hors connexion sans cache ou tests : rendu de repli
  }
}

export function imagePlante(id: LegumeId, stade: 'jeune' | 'adulte'): string | null {
  const f = `plantes/${id}-${stade}.webp`
  if (manifeste.value.has(f)) return `${import.meta.env.BASE_URL}img/${f}`
  // repli : l'autre stade s'il existe
  const autre = `plantes/${id}-${stade === 'jeune' ? 'adulte' : 'jeune'}.webp`
  return manifeste.value.has(autre) ? `${import.meta.env.BASE_URL}img/${autre}` : null
}

export function imageTexture(nom: string): string | null {
  const f = `textures/${nom}.webp`
  return manifeste.value.has(f) ? `${import.meta.env.BASE_URL}img/${f}` : null
}
