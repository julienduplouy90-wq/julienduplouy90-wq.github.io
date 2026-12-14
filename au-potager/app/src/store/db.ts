import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Culture, Graine, Jardin, Profil, Recolte, TacheManuelle } from '../domain/types'

interface Schema extends DBSchema {
  jardin: { key: string; value: { id: string; jardin: Jardin } }
  cultures: { key: string; value: Culture }
  recoltes: { key: string; value: Recolte }
  graines: { key: string; value: Graine }
  taches: { key: string; value: TacheManuelle }
  profil: { key: string; value: Profil & { id: string } }
}

export type MagasinListe = 'cultures' | 'recoltes' | 'graines' | 'taches'
export type ObjetDe<M extends MagasinListe> = Schema[M]['value']

export const MAGASINS = ['jardin', 'cultures', 'recoltes', 'graines', 'taches', 'profil'] as const
const CLE = 'principal'

export const PROFIL_DEFAUT: Profil = { zone: null, foyer: 2, prixPerso: {}, tachesFaites: [] }

let base: Promise<IDBPDatabase<Schema>> | null = null

export function ouvrir(): Promise<IDBPDatabase<Schema>> {
  base ??= openDB<Schema>('au-potager', 1, {
    upgrade(db) {
      for (const m of MAGASINS) db.createObjectStore(m, { keyPath: 'id' })
    },
  })
  return base
}

export async function lister<M extends MagasinListe>(m: M): Promise<ObjetDe<M>[]> {
  return (await ouvrir()).getAll(m)
}

export async function enregistrer<M extends MagasinListe>(m: M, objet: ObjetDe<M>): Promise<void> {
  await (await ouvrir()).put(m, objet)
}

export async function supprimer(m: MagasinListe, id: string): Promise<void> {
  await (await ouvrir()).delete(m, id)
}

export async function lireJardin(): Promise<Jardin | null> {
  return (await (await ouvrir()).get('jardin', CLE))?.jardin ?? null
}

export async function ecrireJardin(j: Jardin): Promise<void> {
  await (await ouvrir()).put('jardin', { id: CLE, jardin: j })
}

export async function lireProfil(): Promise<Profil> {
  const p = await (await ouvrir()).get('profil', CLE)
  if (!p) return { ...PROFIL_DEFAUT }
  const { id: _id, ...reste } = p
  return reste
}

export async function ecrireProfil(p: Profil): Promise<void> {
  await (await ouvrir()).put('profil', { ...p, id: CLE })
}

export async function effacerTout(): Promise<void> {
  const db = await ouvrir()
  const tx = db.transaction([...MAGASINS], 'readwrite')
  await Promise.all([...MAGASINS.map((m) => tx.objectStore(m).clear()), tx.done])
}

export async function demanderPersistance(): Promise<boolean> {
  return (await navigator.storage?.persist?.()) ?? false
}
