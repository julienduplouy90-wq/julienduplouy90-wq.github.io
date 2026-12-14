import { signal } from '@preact/signals'
import { redimensionnerJardin } from '../domain/plan'
import type { Culture, Element, Graine, Jardin, Profil, Recolte, TacheManuelle } from '../domain/types'
import * as db from '../store/db'

export const etat = {
  pret: signal(false),
  jardin: signal<Jardin | null>(null),
  cultures: signal<Culture[]>([]),
  recoltes: signal<Recolte[]>([]),
  graines: signal<Graine[]>([]),
  tachesManuelles: signal<TacheManuelle[]>([]),
  profil: signal<Profil>({ ...db.PROFIL_DEFAUT }),
}

export function reinitialiserEtat(): void {
  etat.pret.value = false
  etat.jardin.value = null
  etat.cultures.value = []
  etat.recoltes.value = []
  etat.graines.value = []
  etat.tachesManuelles.value = []
  etat.profil.value = { ...db.PROFIL_DEFAUT }
}

export async function charger(): Promise<void> {
  const [jardin, cultures, recoltes, graines, taches, profil] = await Promise.all([
    db.lireJardin(), db.lister('cultures'), db.lister('recoltes'), db.lister('graines'), db.lister('taches'), db.lireProfil(),
  ])
  etat.jardin.value = jardin
  etat.cultures.value = cultures
  etat.recoltes.value = recoltes
  etat.graines.value = graines
  etat.tachesManuelles.value = taches
  etat.profil.value = profil
  etat.pret.value = true
}

const remplacer = <T extends { id: string }>(liste: T[], o: T) => [...liste.filter((x) => x.id !== o.id), o]
const sans = <T extends { id: string }>(liste: T[], id: string) => liste.filter((x) => x.id !== id)

export async function sauverJardin(j: Jardin) { await db.ecrireJardin(j); etat.jardin.value = j }

export async function sauverElement(e: Element) {
  const j = etat.jardin.value
  if (!j) return
  await sauverJardin({ ...j, elements: remplacer(j.elements, e) })
}

/** Nouvelles dimensions du terrain : éléments et cultures restent dedans. */
export async function changerTailleJardin(largeurCm: number, hauteurCm: number) {
  const j = etat.jardin.value
  if (!j) return
  const r = redimensionnerJardin(j, largeurCm, hauteurCm, etat.cultures.value)
  for (const c of r.cultures) await sauverCulture(c)
  await sauverJardin(r.jardin)
}

/** Supprime l'élément et ses cultures ; les récoltes sont conservées. */
export async function supprimerElement(id: string) {
  const j = etat.jardin.value
  if (!j) return
  for (const c of etat.cultures.value.filter((c) => c.elementId === id)) await supprimerCulture(c.id)
  await sauverJardin({ ...j, elements: sans(j.elements, id) })
}

export async function sauverCulture(c: Culture) { await db.enregistrer('cultures', c); etat.cultures.value = remplacer(etat.cultures.value, c) }
export async function supprimerCulture(id: string) { await db.supprimer('cultures', id); etat.cultures.value = sans(etat.cultures.value, id) }
/** Enregistre plusieurs cultures d'un coup : une seule mise à jour de l'écran. */
export async function sauverCultures(cs: Culture[]) {
  await Promise.all(cs.map((c) => db.enregistrer('cultures', c)))
  const ids = new Set(cs.map((c) => c.id))
  etat.cultures.value = [...etat.cultures.value.filter((c) => !ids.has(c.id)), ...cs]
}
export async function supprimerCultures(ids: string[]) {
  await Promise.all(ids.map((id) => db.supprimer('cultures', id)))
  const s = new Set(ids)
  etat.cultures.value = etat.cultures.value.filter((c) => !s.has(c.id))
}
export async function sauverRecolte(r: Recolte) { await db.enregistrer('recoltes', r); etat.recoltes.value = remplacer(etat.recoltes.value, r) }
export async function supprimerRecolte(id: string) { await db.supprimer('recoltes', id); etat.recoltes.value = sans(etat.recoltes.value, id) }
export async function sauverGraine(g: Graine) { await db.enregistrer('graines', g); etat.graines.value = remplacer(etat.graines.value, g) }
export async function supprimerGraine(id: string) { await db.supprimer('graines', id); etat.graines.value = sans(etat.graines.value, id) }
export async function sauverTache(t: TacheManuelle) { await db.enregistrer('taches', t); etat.tachesManuelles.value = remplacer(etat.tachesManuelles.value, t) }

export async function majProfil(partiel: Partial<Profil>) {
  const p = { ...etat.profil.value, ...partiel }
  await db.ecrireProfil(p)
  etat.profil.value = p
}

/** Coche ou décoche une tâche (automatique ou manuelle). */
export async function basculerTacheFaite(id: string) {
  const m = etat.tachesManuelles.value.find((t) => t.id === id)
  if (m) return sauverTache({ ...m, faite: !m.faite })
  const faites = etat.profil.value.tachesFaites
  await majProfil({ tachesFaites: faites.includes(id) ? faites.filter((x) => x !== id) : [...faites, id] })
}
