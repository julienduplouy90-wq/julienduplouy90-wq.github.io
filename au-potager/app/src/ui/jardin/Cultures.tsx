import { stade } from '../../domain/calendrier'
import { legume } from '../../domain/donnees'
import type { Culture } from '../../domain/types'
import { imagePlante } from '../images'

interface Props {
  cultures: Culture[]
  date: string
  enConflit: Set<string>
  taillePolice: number
  onOuvrir: (c: Culture) => void
}

function Plante({ id, x, y, d, url }: { id: string; x: number; y: number; d: number; url: string | null }) {
  if (url) return <image href={url} x={x - d / 2} y={y - d / 2} width={d} height={d} />
  const l = legume(id)
  return (
    <g>
      <circle cx={x} cy={y} r={d / 2} fill="#6FA052" stroke="#3F6B3B" stroke-width={d / 14} />
      <text x={x} y={y + d / 7} font-size={d / 2.4} text-anchor="middle" fill="#fff" font-weight="700">{l.nom[0]}</text>
    </g>
  )
}

/** Calque SVG des cultures en place à `date`. */
export function Cultures({ cultures, date, enConflit, taillePolice, onOuvrir }: Props) {
  return (
    <g>
      {cultures.map((c) => {
        const l = legume(c.legumeId)
        const s = stade(c, date)
        const url = imagePlante(c.legumeId, s)
        const d = l.espacementCm * (s === 'jeune' ? 0.6 : 1)
        const ouvrir = (ev: Event) => { ev.stopPropagation(); onOuvrir(c) }
        let corps
        if (c.mode === 'unite') {
          corps = <Plante id={c.legumeId} x={c.x} y={c.y} d={d} url={url} />
        } else {
          const lc = c.l ?? l.espacementCm
          const hc = c.h ?? l.espacementCm
          const esp = l.espacementCm
          const nx = Math.max(1, Math.floor(lc / esp))
          const ny = Math.max(1, Math.floor(hc / esp))
          const pasX = lc / nx
          const pasY = hc / ny
          const plants = []
          for (let i = 0; i < nx && plants.length < 400; i++)
            for (let j = 0; j < ny && plants.length < 400; j++)
              plants.push(<Plante key={`${i}-${j}`} id={c.legumeId} x={c.x + pasX * (i + 0.5)} y={c.y + pasY * (j + 0.5)} d={Math.min(d, pasX, pasY) * 1.1} url={url} />)
          corps = <g><rect x={c.x} y={c.y} width={lc} height={hc} fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 3" stroke-width={1} />{plants}</g>
        }
        const bx = c.mode === 'unite' ? c.x + d / 2 : c.x + (c.l ?? 0)
        const by = c.mode === 'unite' ? c.y - d / 2 : c.y
        return (
          <g key={c.id} data-culture={c.id} data-stade={s} class="culture" filter="url(#ombre)" onPointerDown={(ev) => ev.stopPropagation()} onClick={ouvrir}>
            {corps}
            {enConflit.has(c.id) && <circle cx={bx} cy={by} r={taillePolice * 0.6} fill="#B3412E" stroke="#fff" stroke-width={taillePolice / 6} />}
          </g>
        )
      })}
    </g>
  )
}
