import { describe, expect, it } from 'vitest'
import { etatGraine } from '../../src/domain/graines'

const g = { id: 'g', legumeId: 'radis', variete: '', quantite: '', peremption: '2027-03-01', provenance: '' }

describe('péremption des graines', () => {
  it('prévient 60 jours avant', () => {
    expect(etatGraine(g, '2026-12-01')).toBe('ok')
    expect(etatGraine(g, '2027-01-15')).toBe('bientot')
    expect(etatGraine(g, '2027-03-01')).toBe('bientot')
    expect(etatGraine(g, '2027-03-02')).toBe('perimee')
    expect(etatGraine({ ...g, peremption: null }, '2030-01-01')).toBe('ok')
  })
})
