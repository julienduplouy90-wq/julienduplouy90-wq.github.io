import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effacerTout } from '../../src/store/db'
import { charger, etat, majProfil, reinitialiserEtat, sauverCulture, sauverJardin } from '../../src/ui/etat'
import { Jardin } from '../../src/ui/Jardin'
import { Recapitulatif } from '../../src/ui/Recapitulatif'
import { ZONE, culture } from '../domain/aides'

const BAC = { id: 'b1', type: 'bac' as const, nom: 'Bac 1', x: 0, y: 0, l: 120, h: 80, hauteurCm: 40 }

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2027-06-10T12:00:00'))
  await effacerTout(); reinitialiserEtat()
  await sauverJardin({ id: 'j', largeurCm: 600, hauteurCm: 400, elements: [BAC] })
  await majProfil({ zone: ZONE })
  await charger()
})
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('outils du jardin', () => {
  it('regroupe les structures derrière un seul bouton', async () => {
    render(<Jardin />)
    fireEvent.click(screen.getByRole('button', { name: '+ Structure' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Ajouter une structure' })).getByRole('button', { name: /Rehausse de palette/ }))
    await waitFor(() => expect(etat.jardin.value?.elements.filter((e) => e.type === 'bac')).toHaveLength(2))
    expect(await screen.findByLabelText('Hauteur (cm)')).toBeTruthy()
  })
  it('donne les matériaux d\'un bac et permet de le dupliquer', async () => {
    const { container } = render(<Jardin />)
    fireEvent.pointerDown(container.querySelector('[data-id="b1"] g')!)
    fireEvent.pointerUp(container.querySelector('svg.plan')!)
    const panneau = await screen.findByRole('region', { name: 'Réglages de Bac 1' })
    expect(within(panneau).getByText(/2 palettes/)).toBeTruthy()
    fireEvent.click(within(panneau).getByRole('button', { name: 'Dupliquer' }))
    await waitFor(() => expect(etat.jardin.value?.elements).toHaveLength(2))
    expect(etat.jardin.value?.elements[1]).toMatchObject({ nom: 'Bac 1 (copie)', l: 120, h: 80, hauteurCm: 40 })
  })
  it('explique quand une taille est ramenée au minimum', async () => {
    const { container } = render(<Jardin />)
    fireEvent.pointerDown(container.querySelector('[data-id="b1"] g')!)
    fireEvent.pointerUp(container.querySelector('svg.plan')!)
    fireEvent.change(await screen.findByLabelText('Largeur (m)'), { target: { value: '0,1' } })
    expect(await screen.findByText('Taille minimale : 30 cm.')).toBeTruthy()
  })
  it('signale deux plants trop serrés avec la correction à faire', async () => {
    await sauverCulture(culture({ legumeId: 'tomate', id: 't1', elementId: 'b1', x: 30, y: 40, debut: '2027-05-01' }))
    await sauverCulture(culture({ legumeId: 'tomate', id: 't2', elementId: 'b1', x: 60, y: 40, debut: '2027-05-01' }))
    render(<Jardin />)
    expect(screen.getByText('Deux plants de Tomate trop serrés sur Bac 1 : 30 cm, il en faut 50. Écarte-les ou retire un plant.')).toBeTruthy()
  })
})

describe('récapitulatif', () => {
  it('rassemble plan, matériaux et plantation, prêts à imprimer', async () => {
    await sauverCulture(culture({ legumeId: 'tomate', id: 't1', elementId: 'b1', x: 30, y: 40, debut: '2027-05-01' }))
    render(<Recapitulatif />)
    expect(screen.getByRole('heading', { name: 'Récapitulatif' })).toBeTruthy()
    expect(screen.getByText(/2 palettes · 16 planches/)).toBeTruthy()
    expect(screen.getByText('306 L de terreau, soit 8 sacs de 40 L')).toBeTruthy()
    expect(screen.getByRole('cell', { name: 'Tomate' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Imprimer ou enregistrer en PDF' })).toBeTruthy()
  })
})
