import { describe, expect, it } from 'vitest'
import { ajouterJours, anneeDuMois, ajouterSemaines, dateDansAnnee, entre, formatFr, nouvelId } from '../../src/domain/dates'

describe('dates', () => {
  it('ajoute des semaines, y compris négatives', () => {
    expect(ajouterSemaines('2027-04-10', -6)).toBe('2027-02-27')
  })
  it("ajoute des jours en passant l'année", () => {
    expect(ajouterJours('2027-12-30', 5)).toBe('2028-01-04')
  })
  it('place un MM-JJ dans une année', () => {
    expect(dateDansAnnee('04-15', 2027)).toBe('2027-04-15')
  })
  it('entre() inclut les bornes', () => {
    expect(entre('2027-04-15', '2027-04-15', '2027-04-20')).toBe(true)
    expect(entre('2027-04-21', '2027-04-15', '2027-04-20')).toBe(false)
  })
  it('formate en français', () => {
    expect(formatFr('2027-04-12')).toBe('lundi 12 avril')
  })
  it('génère des identifiants uniques', () => {
    expect(nouvelId()).not.toBe(nouvelId())
  })
  it("vise l'année suivante pour préparer le printemps depuis l'automne", () => {
    expect(anneeDuMois(2, '2026-12-14')).toBe(2027)
    expect(anneeDuMois(11, '2026-12-14')).toBe(2026)
    expect(anneeDuMois(9, '2026-12-14')).toBe(2026)
    expect(anneeDuMois(9, '2027-01-10')).toBe(2026)
    expect(anneeDuMois(0, '2027-01-10')).toBe(2027)
    expect(anneeDuMois(8, '2027-01-10')).toBe(2027)
  })
})
