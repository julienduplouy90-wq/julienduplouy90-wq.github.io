import { useState } from 'preact/hooks'
import { aujourdhui } from '../domain/dates'
import { LEGUMES } from '../domain/donnees'
import { zoneDepuisCodePostal } from '../domain/zone'
import { effacerTout } from '../store/db'
import { exporter, importer, verifierImport } from '../store/sauvegarde'
import { changerTailleJardin, charger, etat, majProfil, reinitialiserEtat } from './etat'
import { ERREUR_DIMENSIONS, lireMetres } from './format'
import { aller } from './navigation'

export function Profil() {
  const p = etat.profil.value
  const j = etat.jardin.value
  const m = (cm: number) => String(cm / 100).replace('.', ',')
  const [cp, setCp] = useState(p.zone?.codePostal ?? '')
  const [message, setMessage] = useState('')

  async function changerCp() {
    const z = zoneDepuisCodePostal(cp)
    if (!z.ok) return setMessage(z.erreur)
    await majProfil({ zone: z.zone })
    setMessage('Zone mise à jour.')
  }

  async function changerTaille(cote: 'l' | 'h', saisie: string) {
    const j = etat.jardin.value
    if (!j) return
    const v = lireMetres(saisie)
    if (!v) return setMessage(ERREUR_DIMENSIONS)
    await changerTailleJardin(cote === 'l' ? v : j.largeurCm, cote === 'h' ? v : j.hauteurCm)
    setMessage('Taille du terrain mise à jour.')
  }

  async function telecharger() {
    const url = URL.createObjectURL(await exporter())
    const a = document.createElement('a')
    a.href = url
    a.download = `au-potager-${aujourdhui()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function choisirFichier(f: File | undefined) {
    if (!f) return
    const v = verifierImport(await f.text())
    if (!v.ok) return setMessage(v.erreur)
    if (!confirm('Cela remplacera toutes les données de cet appareil. Continuer ?')) return
    await importer(v.donnees)
    await charger()
    setMessage('Sauvegarde importée.')
  }

  async function recommencer() {
    if (!confirm('Tout effacer sur cet appareil (plan, cultures, récoltes, graines) et recommencer ? Exporte tes données avant si tu veux les garder.')) return
    await effacerTout()
    reinitialiserEtat()
    await charger()
    location.hash = ''
  }

  async function changerPrix(id: string, saisie: string) {
    const prix = { ...etat.profil.value.prixPerso }
    const n = Number(saisie.replace(/€/g, '').trim().replace(',', '.'))
    const v = saisie.trim() !== '' && Number.isFinite(n) && n > 0 ? n : null
    if (v === null) delete prix[id]
    else prix[id] = v
    await majProfil({ prixPerso: prix })
  }

  return (
    <main class="ecran">
      <button class="retour" onClick={() => aller('aujourdhui')}>← Aujourd'hui</button>
      <h1 class="titre">Profil</h1>

      <section class="carte formulaire">
        <p class="petit">Mon jardin</p>
        <label>Code postal<input inputMode="numeric" value={cp} onInput={(e) => setCp(e.currentTarget.value)} onBlur={changerCp} /></label>
        <p class="aide">Département {p.zone?.departement} · dernière gelée moyenne vers le {p.zone?.derniereGelee.split('-').reverse().join('/')}</p>
        {j && (
          <div class="deux">
            <label>Largeur du terrain (m)<input inputMode="decimal" value={m(j.largeurCm)} onChange={(e) => changerTaille('l', e.currentTarget.value)} /></label>
            <label>Longueur du terrain (m)<input inputMode="decimal" value={m(j.hauteurCm)} onChange={(e) => changerTaille('h', e.currentTarget.value)} /></label>
          </div>
        )}
        <label>Personnes au foyer<input type="number" min={1} max={10} value={p.foyer} onChange={(e) => majProfil({ foyer: Math.min(10, Math.max(1, Number(e.currentTarget.value) || 1)) })} /></label>
      </section>

      <section class="carte formulaire">
        <p class="petit">Mes données</p>
        <p class="aide">Tout est enregistré sur ce téléphone. Fais une sauvegarde de temps en temps.</p>
        <button class="bouton plein" onClick={telecharger}>Exporter mes données</button>
        <label class="bouton plein discret fichier">Importer une sauvegarde<input type="file" accept="application/json,.json" onChange={(e) => choisirFichier(e.currentTarget.files?.[0])} /></label>
        {message && <p class="aide" role="status">{message}</p>}
        <button class="bouton plein danger" onClick={recommencer}>Recommencer à zéro</button>
      </section>

      <section class="carte">
        <p class="petit">Prix de référence (€/kg)</p>
        <p class="aide">Servent à calculer ce que ton potager t'a fait économiser. Laisse vide pour la valeur par défaut.</p>
        {LEGUMES.map((l) => (
          <label class="ligne" key={l.id}>
            <span>{l.nom}</span>
            <input class="prix" inputMode="decimal" placeholder={String(l.prixKg).replace('.', ',')} value={p.prixPerso[l.id] !== undefined ? String(p.prixPerso[l.id]).replace('.', ',') : ''} onChange={(e) => changerPrix(l.id, e.currentTarget.value)} />
          </label>
        ))}
      </section>

      <button class="lien" onClick={() => aller('mentions')}>Mentions légales et confidentialité</button>
    </main>
  )
}

export function Mentions() {
  return (
    <main class="ecran texte">
      <button class="retour" onClick={() => aller('profil')}>← Profil</button>
      <h1 class="titre">Mentions légales</h1>
      <h2>Éditeur</h2>
      <p>[Nom de l'éditeur — à compléter]<br />[Contact — à compléter]<br />SIRET : [à compléter]</p>
      <h2>Hébergement</h2>
      <p>Hostinger International Ltd.</p>
      <h2>Confidentialité</h2>
      <p>Au potager ne collecte aucune donnée : ton jardin, tes récoltes et tes graines restent enregistrés sur ton appareil. Aucun compte, aucun cookie, aucun suivi.</p>
    </main>
  )
}
