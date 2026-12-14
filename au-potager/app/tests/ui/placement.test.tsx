import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effacerTout } from '../../src/store/db'
import { charger, etat, majProfil, reinitialiserEtat, sauverCulture, sauverJardin } from '../../src/ui/etat'
import { Jardin } from '../../src/ui/Jardin'
import { ZONE } from '../domain/aides'

const BAC = { id: 'b1', type: 'bac' as const, nom: 'Bac 1', x: 0, y: 0, l: 120, h: 80, hauteurCm: 40 }

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2027-05-10T12:00:00'))
  await effacerTout(); reinitialiserEtat()
  await sauverJardin({ id: 'j', largeurCm: 600, hauteurCm: 400, elements: [BAC] })
  await majProfil({ zone: ZONE })
  await charger()
})
afterEach(() => { cleanup(); vi.useRealTimers() })

/** Toucher le plan : sans géométrie d'écran (jsdom), le point touché est l'origine, dans le bac. */
function toucher(container: Element) {
  const svg = container.querySelector('svg.plan')!
  fireEvent.pointerDown(svg)
  fireEvent.pointerUp(svg)
}

function choisir(nom: string) {
  fireEvent.click(screen.getByRole('button', { name: '+ Culture' }))
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: nom }))
}

describe('placement des cultures', () => {
  it('remplit un bac d\'un toucher, à l\'écartement standard, sans ouvrir de fiche', async () => {
    const { container } = render(<Jardin />)
    choisir('Laitue')
    toucher(container)
    await waitFor(() => expect(etat.cultures.value).toHaveLength(8))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('8 plants de laitue sur Bac 1, à 30 cm d\'écart.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Terminé' })).toBeTruthy()
  })
  it('pose un par un et annule le dernier ajout', async () => {
    const { container } = render(<Jardin />)
    choisir('Tomate')
    fireEvent.click(screen.getByRole('button', { name: 'Un par un' }))
    toucher(container)
    await waitFor(() => expect(etat.cultures.value).toHaveLength(1))
    toucher(container)
    await waitFor(() => expect(etat.cultures.value).toHaveLength(2))
    fireEvent.click(screen.getByRole('button', { name: 'Annuler le dernier ajout' }))
    await waitFor(() => expect(etat.cultures.value).toHaveLength(1))
    fireEvent.click(screen.getByRole('button', { name: 'Terminé' }))
    expect(screen.getByRole('button', { name: '+ Culture' })).toBeTruthy()
  })
  it('sème des rangs standard en remplissant', async () => {
    const { container } = render(<Jardin />)
    choisir('Carotte')
    toucher(container)
    await waitFor(() => expect(etat.cultures.value).toHaveLength(3))
    expect(etat.cultures.value.every((c) => c.mode === 'rang' && c.nbPlants === 22)).toBe(true)
  })
})

describe('structures standard', () => {
  it('pose une rehausse de palette à la première place libre', async () => {
    render(<Jardin />)
    fireEvent.click(screen.getByRole('button', { name: '+ Structure' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Ajouter une structure' })).getByRole('button', { name: /Rehausse de palette/ }))
    await waitFor(() => expect(etat.jardin.value?.elements).toHaveLength(2))
    expect(etat.jardin.value?.elements[1]).toMatchObject({ type: 'bac', x: 160, y: 20, l: 120, h: 80, hauteurCm: 40 })
  })
  it('règle un élément sans le faire glisser : flèches, pivoter, taille standard', async () => {
    await sauverCulture({ id: 'p', legumeId: 'tomate', elementId: 'b1', mode: 'unite', x: 30, y: 20, nbPlants: 1, debut: '2027-05-01', fin: null, origine: 'plantation' })
    const { container } = render(<Jardin />)
    fireEvent.pointerDown(container.querySelector('[data-id="b1"] g')!)
    fireEvent.pointerUp(container.querySelector('svg.plan')!)
    const panneau = within(await screen.findByRole('region', { name: 'Réglages de Bac 1' }))
    fireEvent.click(panneau.getByRole('button', { name: 'Déplacer à droite' }))
    await waitFor(() => expect(etat.jardin.value?.elements[0].x).toBe(10))
    await waitFor(() => expect(etat.cultures.value[0].x).toBe(40))
    fireEvent.click(panneau.getByRole('button', { name: 'Pivoter' }))
    await waitFor(() => expect(etat.jardin.value?.elements[0]).toMatchObject({ l: 80, h: 120 }))
    // Le plant tourne avec le bac (centre 70,40), puis le bac est ramené dans le terrain (y = 0).
    await waitFor(() => expect(etat.cultures.value[0]).toMatchObject({ x: 90, y: 30 }))
    fireEvent.click(panneau.getByRole('button', { name: /Carré potager/ }))
    await waitFor(() => expect(etat.jardin.value?.elements[0]).toMatchObject({ l: 120, h: 120, hauteurCm: 40 }))
  })
})
