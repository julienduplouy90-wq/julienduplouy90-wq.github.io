import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { ecrireJardin, ecrireProfil, effacerTout, enregistrer, lister, lireJardin, lireProfil } from '../../src/store/db'
import { exporter, importer, verifierImport } from '../../src/store/sauvegarde'

async function remplir() {
  await ecrireJardin({ id: 'j', largeurCm: 800, hauteurCm: 400, elements: [{ id: 'p1', type: 'planche', nom: 'Planche 1', x: 0, y: 0, l: 100, h: 200 }] })
  await ecrireProfil({ zone: null, foyer: 4, prixPerso: { tomate: 3 }, tachesFaites: ['x'] })
  await enregistrer('recoltes', { id: 'r1', legumeId: 'tomate', date: '2027-07-01', kg: 1.5 })
}

beforeEach(async () => { await effacerTout() })

describe('sauvegarde fichier', () => {
  it('fait un aller-retour complet', async () => {
    await remplir()
    const texte = await (await exporter()).text()
    await effacerTout()
    const v = verifierImport(texte)
    expect(v.ok).toBe(true)
    if (v.ok) await importer(v.donnees)
    expect((await lireJardin())?.elements).toHaveLength(1)
    expect((await lireProfil()).foyer).toBe(4)
    expect(await lister('recoltes')).toHaveLength(1)
  })
  it('refuse un fichier abîmé ou étranger sans rien toucher', async () => {
    await remplir()
    const pasNous = "Ce fichier n'est pas une sauvegarde Au potager."
    expect(verifierImport('{pas du json')).toEqual({ ok: false, erreur: pasNous })
    expect(verifierImport('{"app":"autre"}')).toEqual({ ok: false, erreur: pasNous })
    expect(verifierImport(JSON.stringify({ app: 'au-potager', version: 2 }))).toEqual({ ok: false, erreur: "Cette sauvegarde vient d'une version plus récente de l'app. Mets l'app à jour puis réessaie." })
    const sansId = { app: 'au-potager', version: 1, exporteLe: '', jardin: null, cultures: [{ legumeId: 'tomate' }], recoltes: [], graines: [], taches: [], profil: { zone: null, foyer: 2, prixPerso: {}, tachesFaites: [] } }
    expect(verifierImport(JSON.stringify(sansId)).ok).toBe(false)
    expect(await lister('recoltes')).toHaveLength(1)
    expect((await lireProfil()).foyer).toBe(4)
  })
})
