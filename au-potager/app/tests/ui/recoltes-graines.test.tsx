import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effacerTout } from '../../src/store/db'
import { charger, etat, majProfil, reinitialiserEtat, sauverGraine } from '../../src/ui/etat'
import { Graines } from '../../src/ui/Graines'
import { Recoltes } from '../../src/ui/Recoltes'
import { ZONE } from '../domain/aides'

beforeEach(async () => { await effacerTout(); reinitialiserEtat(); await majProfil({ zone: ZONE }); await charger() })
afterEach(cleanup)

async function noter(legume: string, poids: string) {
  fireEvent.click(screen.getByRole('button', { name: '+ Noter une récolte' }))
  fireEvent.change(screen.getByLabelText('Légume'), { target: { value: legume } })
  fireEvent.input(screen.getByLabelText('Poids'), { target: { value: poids } })
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
}

describe('récoltes', () => {
  it('ajoute 800 g et affiche le total', async () => {
    render(<Recoltes />)
    await noter('tomate', '800 g')
    await vi.waitFor(() => expect(screen.getByTestId('total-kg').textContent).toBe('0,8 kg'))
    expect(etat.recoltes.value).toHaveLength(1)
  })
  it('refuse un poids illisible sans rien enregistrer', async () => {
    render(<Recoltes />)
    await noter('tomate', 'abc')
    expect(screen.getByText('Indique un poids, par exemple 1,5 kg ou 800 g.')).toBeTruthy()
    expect(etat.recoltes.value).toHaveLength(0)
  })
})

describe('graines', () => {
  it('montre une graine périmée', async () => {
    await sauverGraine({ id: 'g', legumeId: 'carotte', variete: 'Nantaise', quantite: '1 sachet', peremption: '2020-01-01', provenance: '' })
    render(<Graines />)
    expect(screen.getByText('Nantaise')).toBeTruthy()
    expect(screen.getByText('Périmée')).toBeTruthy()
  })
  it('ajoute une graine', async () => {
    render(<Graines />)
    fireEvent.click(screen.getByRole('button', { name: '+ Ajouter des graines' }))
    fireEvent.change(screen.getByLabelText('Légume'), { target: { value: 'radis' } })
    fireEvent.input(screen.getByLabelText('Variété'), { target: { value: 'Flamboyant' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await vi.waitFor(() => expect(screen.getByText('Flamboyant')).toBeTruthy())
  })
})
