import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { zoneDepuisCodePostal } from '../../src/domain/zone'
import { effacerTout } from '../../src/store/db'
import { Aujourdhui } from '../../src/ui/Aujourdhui'
import { charger, majProfil, reinitialiserEtat, sauverCulture, sauverGraine, sauverJardin } from '../../src/ui/etat'
import { culture } from '../domain/aides'

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2027, 4, 15, 9))
  await effacerTout(); reinitialiserEtat()
  const z = zoneDepuisCodePostal('65000')
  await sauverJardin({ id: 'j', largeurCm: 500, hauteurCm: 300, elements: [{ id: 'p1', type: 'planche', nom: 'Planche 1', x: 0, y: 0, l: 200, h: 100 }] })
  await majProfil({ zone: z.ok ? z.zone : null })
  await charger()
})
afterEach(() => { cleanup(); vi.useRealTimers() })

describe("écran Aujourd'hui", () => {
  it('liste ce qui se sème ou se plante ce mois-ci', () => {
    render(<Aujourdhui />)
    const carte = within(screen.getByRole('region', { name: 'À semer ou planter ce mois-ci' }))
    expect(within(carte.getByRole('group', { name: 'À planter' })).getByRole('button', { name: 'Tomate' })).toBeTruthy()
    expect(carte.queryByRole('button', { name: 'Mâche' })).toBeNull()
  })
  it('affiche une tâche et garde la coche après rechargement', async () => {
    await sauverCulture(culture({ legumeId: 'tomate', id: 'c1', debut: '2027-05-16' }))
    render(<Aujourdhui />)
    const case_ = screen.getByRole('checkbox', { name: 'Planter Tomate' })
    fireEvent.click(case_)
    await vi.waitFor(async () => {
      await charger()
      expect((screen.getByRole('checkbox', { name: 'Planter Tomate' }) as HTMLInputElement).checked).toBe(true)
    })
  })
  it('prévient des graines bientôt périmées', async () => {
    await sauverGraine({ id: 'g', legumeId: 'radis', variete: 'Flamboyant', quantite: '', peremption: '2027-06-01', provenance: '' })
    render(<Aujourdhui />)
    expect(screen.getByRole('region', { name: 'Graines à surveiller' }).textContent).toContain('Radis')
  })
  it('invite à placer ses premiers légumes tant que le plan est vide', () => {
    render(<Aujourdhui />)
    expect(screen.getByText('Ton plan est prêt : place tes premiers légumes pour recevoir tes tâches et tes dates de récolte.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Placer mes légumes' })).toBeTruthy()
  })
})
