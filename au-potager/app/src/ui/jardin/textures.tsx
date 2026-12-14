import { imageTexture } from '../images'

export const COULEURS = { terre: '#6E5038', herbe: '#8A9C6B', gravier: '#CDBE9F', bois: '#C9A77E', paillage: '#C9A86A' }

/** Motifs SVG : image de texture si disponible, sinon aplat de couleur. */
export function Motifs({ echelle }: { echelle: number }) {
  const motif = (id: keyof typeof COULEURS, taille: number) => {
    const url = imageTexture(id)
    const t = taille * echelle
    return (
      <pattern id={`tx-${id}`} patternUnits="userSpaceOnUse" width={t} height={t} key={id}>
        <rect width={t} height={t} fill={COULEURS[id]} />
        {url && <image href={url} width={t} height={t} preserveAspectRatio="none" />}
      </pattern>
    )
  }
  return (
    <defs>
      {motif('terre', 60)}
      {motif('herbe', 120)}
      {motif('gravier', 60)}
      {motif('bois', 60)}
      {motif('paillage', 60)}
      <filter id="ombre" x="-10%" y="-10%" width="130%" height="130%">
        <feDropShadow dx="2" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".3" />
      </filter>
    </defs>
  )
}
