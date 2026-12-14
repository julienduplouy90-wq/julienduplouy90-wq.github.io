import { LEGUMES } from '../domain/donnees'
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

type Objet = Record<string, unknown>
const estObjet = (v: unknown): v is Objet => typeof v === 'object' && v !== null && !Array.isArray(v)
const estTexte = (v: unknown): v is string => typeof v === 'string'
const estNombre = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const estDate = (v: unknown) => estTexte(v) && /^\d{4}-\d{2}-\d{2}$/.test(v)
const estMmJj = (v: unknown) => estTexte(v) && /^\d{2}-\d{2}$/.test(v)
const ID_LEGUMES = new Set(LEGUMES.map((l) => l.id))

const elementOk = (e: Objet) => estTexte(e.type) && estTexte(e.nom) && ['x', 'y', 'l', 'h'].every((k) => estNombre(e[k]))
const cultureOk = (c: Objet) => estTexte(c.elementId) && (c.mode === 'unite' || c.mode === 'rang') && estNombre(c.x) && estNombre(c.y)
  && estNombre(c.nbPlants) && estDate(c.debut) && (c.fin === null || estDate(c.fin)) && (c.l === undefined || estNombre(c.l)) && (c.h === undefined || estNombre(c.h))
const recolteOk = (r: Objet) => estDate(r.date) && estNombre(r.kg) && r.kg > 0
const graineOk = (g: Objet) => (g.peremption === null || estDate(g.peremption)) && ['variete', 'quantite', 'provenance'].every((k) => estTexte(g[k]))
const tacheOk = (t: Objet) => estTexte(t.titre) && estDate(t.date) && (t.elementId === null || estTexte(t.elementId)) && typeof t.faite === 'boolean'
const zoneOk = (z: unknown) => z === null || (estObjet(z) && estTexte(z.codePostal) && estTexte(z.departement) && estMmJj(z.derniereGelee) && estMmJj(z.premiereGelee))
const profilOk = (p: unknown) => estObjet(p) && estNombre(p.foyer) && zoneOk(p.zone) && estObjet(p.prixPerso)
  && Object.values(p.prixPerso).every(estNombre) && Array.isArray(p.tachesFaites) && p.tachesFaites.every(estTexte)

const liste = (v: unknown, ok: (o: Objet) => boolean) => Array.isArray(v) && v.every((x) => estObjet(x) && estTexte(x.id) && x.id !== '' && ok(x))
const legumesConnus = (...listes: unknown[]) => listes.every((l) => (l as Objet[]).every((x) => ID_LEGUMES.has(x.legumeId as string)))

/** Contrôle le fichier sans toucher à la base. */
export function verifierImport(texte: string): { ok: true; donnees: Sauvegarde } | { ok: false; erreur: string } {
  let d: unknown
  try {
    d = JSON.parse(texte)
  } catch {
    return { ok: false, erreur: PAS_NOUS }
  }
  if (!estObjet(d) || d.app !== 'au-potager') return { ok: false, erreur: PAS_NOUS }
  if (estNombre(d.version) && d.version > 1) return { ok: false, erreur: TROP_RECENT }
  if (d.version !== 1) return { ok: false, erreur: PAS_NOUS }
  const jardinOk = d.jardin === null || (estObjet(d.jardin) && estTexte(d.jardin.id) && estNombre(d.jardin.largeurCm) && estNombre(d.jardin.hauteurCm) && liste(d.jardin.elements, elementOk))
  const listesOk = liste(d.cultures, cultureOk) && liste(d.recoltes, recolteOk) && liste(d.graines, graineOk) && liste(d.taches, tacheOk)
  if (!jardinOk || !listesOk || !profilOk(d.profil)) return { ok: false, erreur: PAS_NOUS }
  // Un légume inconnu vient d'une version plus récente de la liste des légumes.
  if (!legumesConnus(d.cultures, d.recoltes, d.graines)) return { ok: false, erreur: TROP_RECENT }
  return { ok: true, donnees: d as unknown as Sauvegarde }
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
