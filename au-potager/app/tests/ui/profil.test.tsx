import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effacerTout, lireJardin, lister } from '../../src/store/db'
import { charger, etat, majProfil, reinitialiserEtat, sauverCulture, sauverJardin } from '../../src/ui/etat'
import { Profil } from '../../src/ui/Profil'
import { ZONE, culture } from '../domain/aides'

beforeEach(async () => {
  await effacerTout(); reinitialiserEtat()
  await sauverJardin({ id: 'j', largeurCm: 1000, hauteurCm: 500, elements: [{ id: 'p1', type: 'planche', nom: 'Planche 1', x: 600, y: 0, l: 200, h: 100 }] })
  await sauverCulture(culture({ legumeId: 'tomate', id: 't1', x: 650, y: 50 }))
  await majProfil({ zone: ZONE })
  await charger()
})
afterEach(cleanup)

describe('profil', () => {
  it('change la taille du terrain et garde planches et cultures dedans', async () => {
    render(<Profil />)
    fireEvent.change(screen.getByLabelText('Largeur du terrain (m)'), { target: { value: '4' } })
    await waitFor(() => expect(etat.jardin.value?.largeurCm).toBe(400))
    expect((await lireJardin())?.elements[0]).toMatchObject({ x: 200, l: 200 })
    expect((await lister('cultures'))[0]).toMatchObject({ x: 250, y: 50 })
  })
  it('refuse une taille absurde', async () => {
    render(<Profil />)
    fireEvent.change(screen.getByLabelText('Longueur du terrain (m)'), { target: { value: '0' } })
    expect(await screen.findByText('Indique des dimensions entre 1 et 200 mètres.')).toBeTruthy()
    expect(etat.jardin.value?.hauteurCm).toBe(500)
  })
  it('recommence à zéro après confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<Profil />)
    fireEvent.click(screen.getByRole('button', { name: 'Recommencer à zéro' }))
    await waitFor(() => expect(etat.profil.value.zone).toBeNull())
    expect(await lister('cultures')).toHaveLength(0)
    expect(await lireJardin()).toBeNull()
  })
})
