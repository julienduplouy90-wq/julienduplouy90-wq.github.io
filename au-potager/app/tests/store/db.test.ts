import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { effacerTout, enregistrer, lireJardin, lireProfil, lister, supprimer, ecrireJardin } from '../../src/store/db'

beforeEach(async () => { await effacerTout() })

describe('base locale', () => {
  it('enregistre, liste et supprime', async () => {
    await enregistrer('recoltes', { id: 'r1', legumeId: 'tomate', date: '2027-07-01', kg: 1 })
    expect(await lister('recoltes')).toEqual([{ id: 'r1', legumeId: 'tomate', date: '2027-07-01', kg: 1 }])
    await supprimer('recoltes', 'r1')
    expect(await lister('recoltes')).toEqual([])
  })
  it('renvoie un profil par défaut', async () => {
    expect(await lireProfil()).toEqual({ zone: null, foyer: 2, prixPerso: {}, tachesFaites: [] })
  })
  it('garde un seul jardin', async () => {
    expect(await lireJardin()).toBeNull()
    await ecrireJardin({ id: 'j', largeurCm: 1000, hauteurCm: 500, elements: [] })
    expect((await lireJardin())?.largeurCm).toBe(1000)
  })
})
