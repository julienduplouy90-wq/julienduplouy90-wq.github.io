import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { effacerTout } from '../../src/store/db'
import { charger, etat, majProfil, reinitialiserEtat, sauverCulture, sauverJardin } from '../../src/ui/etat'
import { Jardin } from '../../src/ui/Jardin'
import { ZONE, culture } from '../domain/aides'

const A = new Date().getFullYear()

beforeEach(async () => {
  await effacerTout(); reinitialiserEtat()
  await sauverJardin({ id: 'j', largeurCm: 500, hauteurCm: 300, elements: [{ id: 'p1', type: 'planche', nom: 'Planche 1', x: 0, y: 0, l: 200, h: 100 }] })
  await majProfil({ zone: ZONE })
  await charger()
})
afterEach(cleanup)

describe('cultures sur le plan', () => {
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
    expect(screen.getByText("Haricot vert et Oignon ne s'associent pas bien")).toBeTruthy()
  })
  it('ouvre la fiche d\'une culture et la termine', async () => {
    await sauverCulture(culture({ legumeId: 'tomate', id: 't1', debut: `${A}-05-01` }))
    const { container } = render(<Jardin />)
    fireEvent.click(screen.getByRole('button', { name: 'Juillet' }))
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
