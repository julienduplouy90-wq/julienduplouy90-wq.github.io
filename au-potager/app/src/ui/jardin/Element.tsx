import type { Element as El } from '../../domain/types'
import { imageTexture } from '../images'

interface Props {
  e: El
  selectionne: boolean
  taillePolice: number
  onPointerDown: (ev: PointerEvent, mode: 'deplacer' | 'redimensionner') => void
}

export function Element({ e, selectionne, taillePolice, onPointerDown }: Props) {
  const bac = imageTexture('bac-palette-vide')
  let forme
  switch (e.type) {
    case 'planche':
      forme = <rect width={e.l} height={e.h} rx={6} fill="url(#tx-terre)" filter="url(#ombre)" />
      break
    case 'bac':
      forme = bac
        ? <image href={bac} width={e.l} height={e.h} preserveAspectRatio="none" filter="url(#ombre)" />
        : <g filter="url(#ombre)"><rect width={e.l} height={e.h} rx={3} fill="url(#tx-bois)" /><rect x={8} y={8} width={Math.max(0, e.l - 16)} height={Math.max(0, e.h - 16)} fill="url(#tx-terre)" /></g>
      break
    case 'serre':
      forme = <g><rect width={e.l} height={e.h} rx={8} fill="url(#tx-terre)" /><rect width={e.l} height={e.h} rx={8} fill="rgba(255,255,255,.45)" stroke="#fff" stroke-width={3} />{Array.from({ length: Math.floor(e.l / 60) }, (_, i) => <line key={i} x1={(i + 1) * 60} x2={(i + 1) * 60} y1={0} y2={e.h} stroke="rgba(255,255,255,.8)" stroke-width={2} />)}</g>
      break
    case 'allee':
      forme = <rect width={e.l} height={e.h} fill="url(#tx-gravier)" />
      break
    case 'composteur':
      forme = <g filter="url(#ombre)"><rect width={e.l} height={e.h} fill="url(#tx-bois)" /><rect x={8} y={8} width={Math.max(0, e.l - 16)} height={Math.max(0, e.h - 16)} fill="#5B4A2E" /></g>
      break
    case 'recuperateur':
      forme = <ellipse cx={e.l / 2} cy={e.h / 2} rx={e.l / 2} ry={e.h / 2} fill="#2F4A33" stroke="#22362A" stroke-width={4} filter="url(#ombre)" />
      break
    case 'pelouse':
      forme = <rect width={e.l} height={e.h} fill="url(#tx-herbe)" stroke="rgba(0,0,0,.08)" />
      break
  }
  const poignee = taillePolice * 1.6
  return (
    <g transform={`translate(${e.x} ${e.y})`} class="element" data-id={e.id}>
      <g style={selectionne ? { touchAction: 'none' } : undefined} onPointerDown={(ev) => onPointerDown(ev as unknown as PointerEvent, 'deplacer')}>{forme}</g>
      {selectionne && (
        <>
          <rect width={e.l} height={e.h} fill="none" stroke="#C4643A" stroke-width={taillePolice / 6} stroke-dasharray={`${taillePolice / 2} ${taillePolice / 3}`} pointer-events="none" />
          {/* Zone de prise invisible, plus large que le rond : facile à attraper au doigt. */}
          <circle cx={e.l} cy={e.h} r={poignee * 1.2} fill="transparent" style={{ touchAction: 'none' }} onPointerDown={(ev) => onPointerDown(ev as unknown as PointerEvent, 'redimensionner')} />
          <circle cx={e.l} cy={e.h} r={poignee / 2} fill="#fff" stroke="#C4643A" stroke-width={taillePolice / 6} class="poignee" pointer-events="none" />
        </>
      )}
    </g>
  )
}

/** Largeur moyenne d'un caractère, en fraction de la taille de police (police sans empattement, gras). */
const CHASSE = 0.6

/**
 * Nom de l'élément, posé à cheval sur son bord haut pour ne pas cacher les plantes.
 * La police rétrécit (jusqu'à 60 %) pour tenir dans la largeur de l'élément, puis le nom est abrégé.
 */
export function Etiquette({ e, taillePolice }: { e: El; taillePolice: number }) {
  if (e.type === 'pelouse' || e.type === 'allee') return null
  const marge = taillePolice * 0.5
  const place = e.l - 2 * marge
  const fs = Math.max(taillePolice * 0.6, Math.min(taillePolice * 0.85, place / (e.nom.length * CHASSE + 1)))
  const maxCar = Math.max(1, Math.floor(place / (fs * CHASSE) - 1))
  if (maxCar < 3) return null
  const texte = e.nom.length > maxCar ? e.nom.slice(0, maxCar - 1).trimEnd() + '…' : e.nom
  const largeur = texte.length * fs * CHASSE + fs
  return (
    <g transform={`translate(${e.x + marge} ${e.y - fs * 0.75})`} pointer-events="none">
      <rect width={largeur} height={fs * 1.5} rx={fs * 0.75} fill="rgba(255,255,255,.94)" stroke="rgba(30,39,29,.12)" stroke-width={fs / 14} />
      <text x={fs / 2} y={fs * 1.08} font-size={fs} font-weight="600" fill="#1E271D">{texte}</text>
    </g>
  )
}
