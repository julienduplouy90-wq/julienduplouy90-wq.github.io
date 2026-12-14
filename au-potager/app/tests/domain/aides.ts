import type { Culture, Zone } from '../../src/domain/types'

export const ZONE: Zone = { codePostal: '65000', departement: '65', derniereGelee: '04-15', premiereGelee: '11-01' }

export function culture(p: Partial<Culture> & Pick<Culture, 'legumeId'>): Culture {
  return { id: p.legumeId + '-1', elementId: 'p1', mode: 'unite', x: 50, y: 50, nbPlants: 1, debut: '2027-05-01', fin: null, origine: 'plantation', ...p }
}
