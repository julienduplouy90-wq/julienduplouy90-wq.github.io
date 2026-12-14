const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
export const kg = (v: number) => `${nombre.format(v)} kg`
export const euros = (v: number) => `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: v >= 100 ? 0 : 2 }).format(v)} €`

/** Mètres saisis (virgule acceptée) en cm, entre 1 et 200 m ; null sinon. */
export const lireMetres = (s: string) => {
  const v = Number(s.replace(',', '.'))
  return Number.isFinite(v) && v >= 1 && v <= 200 ? Math.round(v * 100) : null
}
export const ERREUR_DIMENSIONS = 'Indique des dimensions entre 1 et 200 mètres.'
