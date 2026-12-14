import { LEGUMES } from '../domain/donnees'
import type { LegumeId } from '../domain/types'

/** Liste déroulante des légumes, ceux de `enTete` d'abord. */
export function ChampLegume({ valeur, onChange, enTete = [] }: { valeur: LegumeId; onChange: (id: LegumeId) => void; enTete?: LegumeId[] }) {
  const tri = [...LEGUMES].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  const premiers = tri.filter((l) => enTete.includes(l.id))
  const autres = tri.filter((l) => !enTete.includes(l.id))
  return (
    <label>Légume
      <select value={valeur} onChange={(e) => onChange(e.currentTarget.value)}>
        {premiers.length > 0 && <optgroup label="Dans mon jardin">{premiers.map((l) => <option key={l.id} value={l.id}>{l.nom}</option>)}</optgroup>}
        <optgroup label={premiers.length > 0 ? 'Autres' : 'Légumes'}>{autres.map((l) => <option key={l.id} value={l.id}>{l.nom}</option>)}</optgroup>
      </select>
    </label>
  )
}
