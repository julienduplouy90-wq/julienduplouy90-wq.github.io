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
      <g onPointerDown={(ev) => onPointerDown(ev as unknown as PointerEvent, 'deplacer')}>{forme}</g>
      {selectionne && (
        <>
          <rect width={e.l} height={e.h} fill="none" stroke="#C4643A" stroke-width={taillePolice / 6} stroke-dasharray={`${taillePolice / 2} ${taillePolice / 3}`} pointer-events="none" />
          <circle cx={e.l} cy={e.h} r={poignee / 2} fill="#fff" stroke="#C4643A" stroke-width={taillePolice / 6} class="poignee" onPointerDown={(ev) => onPointerDown(ev as unknown as PointerEvent, 'redimensionner')} />
        </>
      )}
    </g>
  )
}

export function Etiquette({ e, taillePolice }: { e: El; taillePolice: number }) {
  if (e.type === 'pelouse' || e.type === 'allee') return null
  const largeur = e.nom.length * taillePolice * 0.58 + taillePolice
  return (
    <g transform={`translate(${e.x + taillePolice * 0.4} ${e.y + taillePolice * 0.4})`} pointer-events="none">
      <rect width={largeur} height={taillePolice * 1.5} rx={taillePolice * 0.75} fill="rgba(255,255,255,.92)" />
      <text x={taillePolice / 2} y={taillePolice * 1.08} font-size={taillePolice} font-weight="600" fill="#1E271D">{e.nom}</text>
    </g>
  )
}
