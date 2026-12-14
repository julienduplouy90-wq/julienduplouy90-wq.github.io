import { describe, expect, it } from 'vitest'
import { tachesSemaine } from '../../src/domain/taches'
import { ZONE, culture } from './aides'

const vide = { zone: ZONE, cultures: [], graines: [], manuelles: [], faites: [] }

describe('tâches de la semaine', () => {
  it('propose de planter une culture qui commence demain', () => {
    const c = culture({ legumeId: 'tomate', id: 'c1', debut: '2027-05-02' })
    const t = tachesSemaine({ ...vide, cultures: [c] }, '2027-05-01')
    expect(t).toEqual([{ id: 'c:c1:debut', titre: 'Planter Tomate', date: '2027-05-02', elementId: 'p1', source: 'culture', faite: false }])
  })
  it('dit « Semer » pour un semis et marque les tâches faites', () => {
    const c = culture({ legumeId: 'radis', id: 'c2', mode: 'rang', debut: '2027-05-03', origine: 'semis' })
    const t = tachesSemaine({ ...vide, cultures: [c], faites: ['c:c2:debut'] }, '2027-05-01')
    expect(t[0].titre).toBe('Semer Radis')
    expect(t[0].faite).toBe(true)
  })
  it("annonce la récolte de l'ail l'année suivante", () => {
    const c = culture({ legumeId: 'ail', id: 'c3', mode: 'rang', debut: '2027-11-05', origine: 'semis' })
    const t = tachesSemaine({ ...vide, cultures: [c] }, '2028-06-01')
    expect(t.map((x) => x.titre)).toContain('Commencer à récolter Ail')
  })
  it("rappelle les graines en stock quand leur semis s'ouvre", () => {
    const g = { id: 'g1', legumeId: 'mache', variete: 'Verte', quantite: '1 sachet', peremption: null, provenance: '' }
    const t = tachesSemaine({ ...vide, graines: [g] }, '2027-08-20')
    expect(t.find((x) => x.source === 'graine')).toMatchObject({ id: 'g:g1:semisAutomne:2027', titre: 'Tu as des graines de Mâche : c\'est le moment de semer', date: '2027-08-23' })
  })
  it('trouve une fenêtre de semis qui commence l\'année précédente', () => {
    const nice = { ...ZONE, derniereGelee: '02-20' }
    const g = { id: 'g2', legumeId: 'tomate', variete: '', quantite: '', peremption: null, provenance: '' }
    // semis sous abri [-10,-6] semaines avant le 20 février 2028 → début le 12 décembre 2027
    const t = tachesSemaine({ ...vide, zone: nice, graines: [g] }, '2027-12-10')
    expect(t.map((x) => x.date)).toContain('2027-12-12')
  })
  it('inclut les tâches manuelles de la semaine et les trie par date', () => {
    const m = [
      { id: 'm1', titre: 'Pailler', date: '2027-05-05', elementId: null, faite: false },
      { id: 'm2', titre: 'Trop tard', date: '2027-05-09', elementId: null, faite: false },
      { id: 'm3', titre: 'Arroser', date: '2027-05-01', elementId: null, faite: true },
    ]
    const t = tachesSemaine({ ...vide, manuelles: m }, '2027-05-01')
    expect(t.map((x) => x.titre)).toEqual(['Arroser', 'Pailler'])
    expect(t[0].faite).toBe(true)
  })
  it('regroupe les plants d\'un même légume sur un même élément', () => {
    const cs = ['a', 'b', 'c'].map((id) => culture({ legumeId: 'laitue', id, debut: '2027-05-02' }))
    const t = tachesSemaine({ ...vide, cultures: cs }, '2027-05-01')
    expect(t).toHaveLength(1)
    expect(t[0]).toMatchObject({ titre: 'Planter Laitue (3 plants)', elementId: 'p1', id: 'cg:laitue:p1:debut:2027-05-02' })
  })
})
