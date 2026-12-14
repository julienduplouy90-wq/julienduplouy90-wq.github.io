import { describe, expect, it } from 'vitest'
import { departement, normaliserCodePostal, zoneDepuisCodePostal } from '../../src/domain/zone'

describe('zone climatique', () => {
  it('normalise la saisie', () => {
    expect(normaliserCodePostal(' 65 000 ')).toBe('65000')
    expect(normaliserCodePostal('7500')).toBeNull()
    expect(normaliserCodePostal('abcde')).toBeNull()
  })
  it('trouve le département, Corse comprise', () => {
    expect(departement('20000')).toBe('2A')
    expect(departement('20199')).toBe('2A')
    expect(departement('20200')).toBe('2B')
    expect(departement('06000')).toBe('06')
  })
  it('donne la zone pour un code postal valide', () => {
    const r = zoneDepuisCodePostal('65000')
    expect(r.ok && r.zone.departement).toBe('65')
    expect(r.ok && r.zone.codePostal).toBe('65000')
    expect(r.ok && r.zone.derniereGelee).toMatch(/^\d\d-\d\d$/)
  })
  it('refuse les DOM-TOM avec un message', () => {
    expect(zoneDepuisCodePostal('97400')).toEqual({ ok: false, erreur: "Au potager couvre pour l'instant la France métropolitaine." })
    expect(zoneDepuisCodePostal('98800')).toEqual({ ok: false, erreur: "Au potager couvre pour l'instant la France métropolitaine." })
  })
  it('refuse une saisie invalide', () => {
    expect(zoneDepuisCodePostal('abc')).toEqual({ ok: false, erreur: 'Code postal invalide (5 chiffres).' })
    expect(zoneDepuisCodePostal('00100')).toEqual({ ok: false, erreur: 'Code postal invalide (5 chiffres).' })
  })
})
