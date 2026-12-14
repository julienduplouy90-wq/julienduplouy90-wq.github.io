import type { Culture, Graine, Jardin, Profil, Recolte, TacheManuelle } from '../domain/types'
import { MAGASINS, lireJardin, lireProfil, lister, ouvrir } from './db'

export type Sauvegarde = {
  app: 'au-potager'
  version: 1
  exporteLe: string
  jardin: Jardin | null
  cultures: Culture[]
  recoltes: Recolte[]
  graines: Graine[]
  taches: TacheManuelle[]
  profil: Profil
}

const PAS_NOUS = "Ce fichier n'est pas une sauvegarde Au potager."
const TROP_RECENT = "Cette sauvegarde vient d'une version plus récente de l'app. Mets l'app à jour puis réessaie."

export async function exporter(): Promise<Blob> {
  const s: Sauvegarde = {
    app: 'au-potager',
    version: 1,
    exporteLe: new Date().toISOString(),
    jardin: await lireJardin(),
    cultures: await lister('cultures'),
    recoltes: await lister('recoltes'),
    graines: await lister('graines'),
    taches: await lister('taches'),
    profil: await lireProfil(),
  }
  return new Blob([JSON.stringify(s)], { type: 'application/json' })
}

const estObjet = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const listeAvecIds = (v: unknown) => Array.isArray(v) && v.every((x) => estObjet(x) && typeof x.id === 'string' && x.id !== '')

/** Contrôle le fichier sans toucher à la base. */
export function verifierImport(texte: string): { ok: true; donnees: Sauvegarde } | { ok: false; erreur: string } {
  let d: unknown
  try {
    d = JSON.parse(texte)
  } catch {
    return { ok: false, erreur: PAS_NOUS }
  }
  if (!estObjet(d) || d.app !== 'au-potager') return { ok: false, erreur: PAS_NOUS }
  if (typeof d.version !== 'number' || d.version > 1) return { ok: false, erreur: TROP_RECENT }
  const jardinOk = d.jardin === null || (estObjet(d.jardin) && listeAvecIds(d.jardin.elements))
  const listesOk = ['cultures', 'recoltes', 'graines', 'taches'].every((k) => listeAvecIds(d[k]))
  const profilOk = estObjet(d.profil) && typeof d.profil.foyer === 'number'
  if (!jardinOk || !listesOk || !profilOk) return { ok: false, erreur: PAS_NOUS }
  return { ok: true, donnees: d as Sauvegarde }
}

/** Remplace toutes les données en une seule transaction (tout ou rien). */
export async function importer(s: Sauvegarde): Promise<void> {
  const db = await ouvrir()
  const tx = db.transaction([...MAGASINS], 'readwrite')
  for (const m of MAGASINS) tx.objectStore(m).clear()
  if (s.jardin) tx.objectStore('jardin').put({ id: 'principal', jardin: s.jardin })
  tx.objectStore('profil').put({ ...s.profil, id: 'principal' })
  for (const c of s.cultures) tx.objectStore('cultures').put(c)
  for (const r of s.recoltes) tx.objectStore('recoltes').put(r)
  for (const g of s.graines) tx.objectStore('graines').put(g)
  for (const t of s.taches) tx.objectStore('taches').put(t)
  await tx.done
}
