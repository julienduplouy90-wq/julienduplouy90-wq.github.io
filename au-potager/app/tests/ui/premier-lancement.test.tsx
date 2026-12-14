import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../src/ui/App'
import { etat, reinitialiserEtat } from '../../src/ui/etat'
import { effacerTout, lireJardin, lireProfil } from '../../src/store/db'

beforeEach(async () => { await effacerTout(); reinitialiserEtat(); location.hash = '' })
afterEach(cleanup)

describe('premier lancement', () => {
  it('refuse un code postal des DOM', async () => {
    render(<App />)
    fireEvent.input(await screen.findByLabelText('Code postal'), { target: { value: '97400' } })
    fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
    expect(await screen.findByText("Au potager couvre pour l'instant la France métropolitaine.")).toBeTruthy()
  })
  it('enregistre la zone et le foyer puis ouvre Aujourd\'hui', async () => {
    render(<App />)
    fireEvent.input(await screen.findByLabelText('Code postal'), { target: { value: '65000' } })
    fireEvent.input(screen.getByLabelText('Personnes au foyer'), { target: { value: '3' } })
    fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
    expect(await screen.findByRole('heading', { name: "Aujourd'hui" })).toBeTruthy()
    expect(etat.profil.value.zone?.departement).toBe('65')
    expect((await lireProfil()).foyer).toBe(3)
    expect((await lireJardin())?.largeurCm).toBe(1000)
  })
  it('crée un jardin aux dimensions saisies', async () => {
    render(<App />)
    fireEvent.input(await screen.findByLabelText('Code postal'), { target: { value: '31000' } })
    fireEvent.click(screen.getByRole('radio', { name: /Plan vierge/ }))
    fireEvent.input(screen.getByLabelText('Largeur (m)'), { target: { value: '8' } })
    fireEvent.input(screen.getByLabelText('Longueur (m)'), { target: { value: '6,5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Dessiner mon jardin' }))
    await screen.findByRole('navigation')
    expect(etat.jardin.value).toMatchObject({ largeurCm: 800, hauteurCm: 650 })
    expect(location.hash).toBe('#jardin')
  })
  it('part d\'un modèle de bacs en palettes prêt à planter', async () => {
    render(<App />)
    expect(await screen.findByText(/Dessine ton potager/)).toBeTruthy()
    fireEvent.input(screen.getByLabelText('Code postal'), { target: { value: '65000' } })
    fireEvent.click(screen.getByRole('radio', { name: /Bacs en palettes/ }))
    expect(screen.queryByLabelText('Largeur (m)')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Dessiner mon jardin' }))
    await screen.findByRole('navigation')
    expect(etat.jardin.value?.elements.filter((e) => e.type === 'bac')).toHaveLength(4)
    expect(location.hash).toBe('#jardin')
  })
})
