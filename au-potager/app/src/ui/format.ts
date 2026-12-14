const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
export const kg = (v: number) => `${nombre.format(v)} kg`
export const euros = (v: number) => `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: v >= 100 ? 0 : 2 }).format(v)} €`
