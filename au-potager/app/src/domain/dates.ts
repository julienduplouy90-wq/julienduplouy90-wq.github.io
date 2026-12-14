const JOUR_MS = 86_400_000

function versUtc(iso: string): number {
  const [a, m, j] = iso.split('-').map(Number)
  return Date.UTC(a, m - 1, j)
}

function versIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

export function ajouterJours(iso: string, n: number): string {
  return versIso(versUtc(iso) + n * JOUR_MS)
}

export function ajouterSemaines(iso: string, n: number): string {
  return ajouterJours(iso, n * 7)
}

export function dateDansAnnee(mmjj: string, annee: number): string {
  return `${annee}-${mmjj}`
}

/** Bornes incluses ; comparaison de chaînes ISO. */
export function entre(iso: string, debut: string, fin: string): boolean {
  return debut <= iso && iso <= fin
}

export function joursEntre(debut: string, fin: string): number {
  return Math.round((versUtc(fin) - versUtc(debut)) / JOUR_MS)
}

export function aujourdhui(): string {
  const d = new Date()
  return versIso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
}

const formatJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

export function formatFr(iso: string): string {
  return formatJour.format(new Date(versUtc(iso)))
}

export function nouvelId(): string {
  return crypto.randomUUID()
}
