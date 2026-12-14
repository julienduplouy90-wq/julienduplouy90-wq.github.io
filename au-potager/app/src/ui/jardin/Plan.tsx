import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { contraindre, magnetiser } from '../../domain/plan'
import type { Element as El, Jardin } from '../../domain/types'
import { Element, Etiquette } from './Element'
import { Motifs } from './textures'

export interface Rect { x: number; y: number; l: number; h: number }

interface Props {
  jardin: Jardin
  selection: string | null
  onSelection: (id: string | null) => void
  onElement: (e: El) => void
  /** Clic (sans glisser) sur le plan, en cm. */
  onClic?: (x: number, y: number) => void
  /** Si vrai, glisser sur le plan trace un rectangle au lieu de déplacer la vue. */
  tracer?: boolean
  /** Si vrai, les éléments ne se sélectionnent pas : le toucher sert à placer une culture. */
  placement?: boolean
  onTrace?: (r: Rect) => void
  /** Calque des cultures, dessiné au-dessus des éléments. */
  calque?: (taillePolice: number, brouillon: El | null) => ComponentChildren
  /** Change de valeur pour revenir à la vue d'ensemble (bouton « Tout voir »). */
  vueEnsemble?: number
  /** Plan affiché sans aucune modification possible (récapitulatif, impression). */
  lectureSeule?: boolean
}

type Geste =
  | { type: 'element'; mode: 'deplacer' | 'redimensionner'; depart: { x: number; y: number }; origine: El; bouge: boolean }
  /** `cible` : élément non sélectionné touché ; un toucher sans glisser le sélectionne, un glisser déplace la vue. */
  | { type: 'vue'; depart: { x: number; y: number }; vue: Vue; bouge: boolean; cible?: string }
  | { type: 'trace'; depart: { x: number; y: number } }
  | { type: 'pince'; distance: number; vue: Vue }

interface Vue { x: number; y: number; w: number }

export function Plan({ jardin, selection, onSelection, onElement, onClic, tracer, placement, onTrace, calque, vueEnsemble = 0, lectureSeule }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const marge = Math.max(jardin.largeurCm, jardin.hauteurCm) * 0.04
  const ensemble = (): Vue => ({ x: -marge, y: -marge, w: jardin.largeurCm + 2 * marge })
  const [vue, setVue] = useState<Vue>(ensemble)
  const [ratio, setRatio] = useState(Math.min(1.4, (jardin.hauteurCm + 2 * marge) / (jardin.largeurCm + 2 * marge)))
  const [brouillon, setBrouillon] = useState<El | null>(null)
  const [trace, setTrace] = useState<Rect | null>(null)
  const geste = useRef<Geste | null>(null)
  const dernier = useRef<El | null>(null)
  const pointeurs = useRef(new Map<number, { x: number; y: number }>())
  const cible = useRef<string | null>(null)

  // Vue d'ensemble à la demande, et quand le terrain change de taille : on ne perd jamais le jardin.
  useEffect(() => { setVue(ensemble()) }, [vueEnsemble, jardin.largeurCm, jardin.hauteurCm])

  useEffect(() => {
    const s = svg.current
    if (!s || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => { if (s.clientWidth) setRatio(s.clientHeight / s.clientWidth) })
    ro.observe(s)
    return () => ro.disconnect()
  }, [])

  const enCm = (ev: { clientX: number; clientY: number }) => {
    const s = svg.current!
    const m = s.getScreenCTM?.()
    if (!m) return { x: 0, y: 0 }
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }

  /** Capture le pointeur pour suivre le geste hors du plan ; sans effet si le navigateur refuse (pointeur déjà relâché). */
  function capturer(ev: PointerEvent) {
    try { svg.current?.setPointerCapture?.(ev.pointerId) } catch { /* rien à capturer */ }
  }

  function debutElement(ev: PointerEvent, e: El, mode: 'deplacer' | 'redimensionner') {
    if (tracer || placement || lectureSeule) return
    // Au doigt, un élément ne se déplace qu'une fois sélectionné : on évite de le bouger en voulant faire défiler la page.
    if (e.id !== selection && mode === 'deplacer') { cible.current = e.id; return }
    ev.stopPropagation()
    capturer(ev)
    onSelection(e.id)
    geste.current = { type: 'element', mode, depart: enCm(ev), origine: e, bouge: false }
  }

  function debutFond(ev: PointerEvent) {
    const touche = cible.current
    cible.current = null
    if (lectureSeule) return
    capturer(ev)
    pointeurs.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
    if (pointeurs.current.size === 2) {
      const [a, b] = [...pointeurs.current.values()]
      geste.current = { type: 'pince', distance: Math.hypot(a.x - b.x, a.y - b.y), vue }
      return
    }
    geste.current = tracer ? { type: 'trace', depart: enCm(ev) } : { type: 'vue', depart: { x: ev.clientX, y: ev.clientY }, vue, bouge: false, cible: touche ?? undefined }
  }

  function bouger(ev: PointerEvent) {
    const g = geste.current
    if (!g) return
    if (pointeurs.current.has(ev.pointerId)) pointeurs.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
    if (g.type === 'element') {
      const p = enCm(ev)
      const dx = p.x - g.depart.x
      const dy = p.y - g.depart.y
      if (Math.abs(dx) + Math.abs(dy) > 3) g.bouge = true
      const o = g.origine
      const e = g.mode === 'deplacer'
        ? { ...o, x: magnetiser(o.x + dx), y: magnetiser(o.y + dy) }
        : { ...o, l: magnetiser(o.l + dx), h: magnetiser(o.h + dy) }
      dernier.current = contraindre(e, jardin)
      setBrouillon(dernier.current)
    } else if (g.type === 'vue') {
      const s = svg.current!
      const k = g.vue.w / (s.clientWidth || 1)
      const dx = ev.clientX - g.depart.x
      const dy = ev.clientY - g.depart.y
      if (Math.abs(dx) + Math.abs(dy) > 4) g.bouge = true
      setVue({ ...g.vue, x: g.vue.x - dx * k, y: g.vue.y - dy * k })
    } else if (g.type === 'trace') {
      const p = enCm(ev)
      setTrace({ x: Math.min(p.x, g.depart.x), y: Math.min(p.y, g.depart.y), l: Math.abs(p.x - g.depart.x), h: Math.abs(p.y - g.depart.y) })
    } else if (g.type === 'pince' && pointeurs.current.size === 2) {
      const [a, b] = [...pointeurs.current.values()]
      zoomer(g.vue, g.distance / Math.hypot(a.x - b.x, a.y - b.y), { clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 })
    }
  }

  function finir(ev: PointerEvent) {
    pointeurs.current.delete(ev.pointerId)
    const g = geste.current
    geste.current = null
    if (!g) return
    if (g.type === 'element') {
      if (g.bouge && dernier.current) onElement(dernier.current)
      dernier.current = null
      setBrouillon(null)
    } else if (g.type === 'vue' && !g.bouge && g.cible) {
      onSelection(g.cible)
    } else if (g.type === 'vue' && !g.bouge) {
      onSelection(null)
      const p = enCm(ev)
      onClic?.(p.x, p.y)
    } else if (g.type === 'trace') {
      if (trace && trace.l > 5 && trace.h > 5) onTrace?.(trace)
      else { const p = enCm(ev); onClic?.(p.x, p.y) }
      setTrace(null)
    }
  }

  /** Le navigateur a repris le geste (défilement de la page) : on l'oublie, sans le traiter comme un toucher. */
  function annuler(ev: PointerEvent) {
    pointeurs.current.delete(ev.pointerId)
    geste.current = null
    dernier.current = null
    setBrouillon(null)
    setTrace(null)
  }

  function zoomer(base: Vue, facteur: number, centre: { clientX: number; clientY: number }) {
    // Bornes : 50 cm de large au plus près, trois fois le jardin au plus loin.
    const w = Math.min(Math.max(base.w * facteur, 50), (jardin.largeurCm + 2 * marge) * 3)
    const p = enCm(centre)
    const k = w / base.w
    setVue({ w, x: p.x - (p.x - base.x) * k, y: p.y - (p.y - base.y) * k })
  }

  const taillePolice = Math.max(8, vue.w / 28)
  const elements = jardin.elements.map((e) => (brouillon?.id === e.id ? brouillon : e))
  return (
    <svg
      ref={svg}
      class="plan"
      viewBox={`${vue.x} ${vue.y} ${vue.w} ${vue.w * ratio}`}
      // Un doigt glissé verticalement sur le fond fait défiler la page ; les éléments, le tracé et le pincement restent au plan.
      style={{ aspectRatio: `1 / ${ratio}`, touchAction: tracer || placement ? 'none' : 'pan-y' }}
      onPointerDown={(ev) => debutFond(ev as unknown as PointerEvent)}
      onPointerMove={(ev) => bouger(ev as unknown as PointerEvent)}
      onPointerUp={(ev) => finir(ev as unknown as PointerEvent)}
      onPointerCancel={(ev) => annuler(ev as unknown as PointerEvent)}
      onWheel={(ev) => { if (lectureSeule) return; ev.preventDefault(); zoomer(vue, ev.deltaY > 0 ? 1.15 : 1 / 1.15, ev) }}
      role="img"
      aria-label={`Plan du jardin, ${jardin.elements.length} éléments`}
    >
      <Motifs echelle={1} />
      <rect x={0} y={0} width={jardin.largeurCm} height={jardin.hauteurCm} fill="url(#tx-herbe)" rx={8} />
      {elements.map((e) => (
        <Element key={e.id} e={e} selectionne={e.id === selection} taillePolice={taillePolice} onPointerDown={(ev, mode) => debutElement(ev, e, mode)} />
      ))}
      <g pointer-events={tracer || placement ? 'none' : 'auto'}>{calque?.(taillePolice, brouillon)}</g>
      {elements.map((e) => <Etiquette key={e.id} e={e} taillePolice={taillePolice} />)}
      {trace && <rect x={trace.x} y={trace.y} width={trace.l} height={trace.h} fill="rgba(196,100,58,.2)" stroke="#C4643A" stroke-width={taillePolice / 6} />}
    </svg>
  )
}
