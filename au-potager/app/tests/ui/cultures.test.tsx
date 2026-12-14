import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effacerTout } from '../../src/store/db'
import { charger, etat, majProfil, reinitialiserEtat, sauverCulture, sauverJardin } from '../../src/ui/etat'
import { Jardin, enregistrerElement } from '../../src/ui/Jardin'
import { ZONE, culture } from '../domain/aides'

const A = 2027

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2027-06-10T12:00:00'))
  await effacerTout(); reinitialiserEtat()
  await sauverJardin({ id: 'j', largeurCm: 500, hauteurCm: 300, elements: [{ id: 'p1', type: 'planche', nom: 'Planche 1', x: 0, y: 0, l: 200, h: 100 }] })
  await majProfil({ zone: ZONE })
  await charger()
})
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('cultures sur le plan', () => {
  it('prépare le printemps suivant depuis décembre', async () => {
    vi.setSystemTime(new Date('2026-12-14T12:00:00'))
    render(<Jardin />)
    expect(screen.getByText(/Saison 2026/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Mars 2027' }))
    expect(screen.getByText(/Saison 2027/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Octobre' }))
    expect(screen.getByText(/Saison 2026/)).toBeTruthy()
  })
  it('montre sur le mois en cours une culture posée après le 15', async () => {
    vi.setSystemTime(new Date('2027-06-20T12:00:00'))
    await sauverCulture(culture({ legumeId: 'tomate', id: 't9', debut: '2027-06-20' }))
    const { container } = render(<Jardin />)
    expect(container.querySelectorAll('[data-culture]')).toHaveLength(1)
  })
  it('déplace les cultures avec leur planche', async () => {
    await sauverCulture(culture({ legumeId: 'tomate', id: 't1', x: 50, y: 40 }))
    await enregistrerElement({ id: 'p1', type: 'planche', nom: 'Planche 1', x: 200, y: 100, l: 200, h: 100 })
    expect(etat.cultures.value.find((c) => c.id === 't1')).toMatchObject({ x: 250, y: 140 })
  })
  it('affiche une culture seulement les mois où elle est en place, au bon stade', async () => {
    await sauverCulture(culture({ legumeId: 'tomate', id: 't1', debut: `${A}-05-01`, fin: `${A}-09-30` }))
    const { container } = render(<Jardin />)
    fireEvent.click(screen.getByRole('button', { name: 'Avril' }))
    expect(container.querySelectorAll('[data-culture]')).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Juillet' }))
    const c = container.querySelectorAll('[data-culture]')
    expect(c).toHaveLength(1)
    expect(c[0].getAttribute('data-stade')).toBe('adulte')
    fireEvent.click(screen.getByRole('button', { name: 'Mai' }))
    expect(container.querySelector('[data-culture]')!.getAttribute('data-stade')).toBe('jeune')
  })
  it('signale une mauvaise association sur la même planche', async () => {
    await sauverCulture(culture({ legumeId: 'haricot', id: 'h', mode: 'rang', debut: `${A}-05-01`, l: 50, h: 20, x: 10, y: 10 }))
    await sauverCulture(culture({ legumeId: 'oignon', id: 'o', mode: 'rang', debut: `${A}-04-01`, l: 50, h: 20, x: 10, y: 50 }))
    render(<Jardin />)
    fireEvent.click(screen.getByRole('button', { name: 'Juin' }))
    expect(screen.getByText("Haricot vert et Oignon ne s'associent pas bien sur Planche 1 : déplace l'un des deux.")).toBeTruthy()
  })
  it('ouvre la fiche d\'une culture et la termine', async () => {
    await sauverCulture(culture({ legumeId: 'tomate', id: 't1', debut: `${A}-05-01` }))
    const { container } = render(<Jardin />)
    fireEvent.click(screen.getByRole('button', { name: 'Juillet' }))
    // Premier toucher : l'élément est sélectionné (un bac plein de plants reste facile à attraper au doigt).
    fireEvent.click(container.querySelector('[data-culture]')!)
    expect(screen.getByRole('region', { name: 'Réglages de Planche 1' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Tomate' })).toBeNull()
    // Second toucher : la fiche du plant.
    fireEvent.click(container.querySelector('[data-culture]')!)
    expect(screen.getByRole('heading', { name: 'Tomate' })).toBeTruthy()
    const fiche = within(screen.getByRole('dialog'))
    expect(fiche.getByText(/Planche 1/)).toBeTruthy()
    expect(fiche.getByText(/basilic/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Terminer la culture' }))
    await new Promise((r) => setTimeout(r, 50))
    expect(etat.cultures.value[0].fin).not.toBeNull()
  })
})
