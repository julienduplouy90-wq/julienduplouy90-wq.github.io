import { useState } from 'preact/hooks'
import { fenetresAutour, type TypeFenetre } from '../domain/calendrier'
import { aujourdhui, formatFr } from '../domain/dates'
import { LEGUMES } from '../domain/donnees'
import { etatGraine } from '../domain/graines'
import { tachesSemaine } from '../domain/taches'
import type { Legume } from '../domain/types'
import { AjoutTache } from './AjoutTache'
import { basculerTacheFaite, etat } from './etat'
import { demanderPlacement } from './Jardin'
import { aller } from './navigation'

const GROUPES: { nom: string; types: TypeFenetre[] }[] = [
  { nom: 'Sous abri', types: ['semisAbri'] },
  { nom: 'En pleine terre', types: ['semisTerre', 'semisAutomne'] },
  { nom: 'À planter', types: ['plantation'] },
]

function aSemerCeMois(iso: string, zone: NonNullable<typeof etat.profil.value.zone>): { nom: string; legumes: Legume[] }[] {
  const debutMois = iso.slice(0, 8) + '01'
  const finMois = iso.slice(0, 8) + '31'
  return GROUPES.map((g) => ({
    nom: g.nom,
    legumes: LEGUMES.filter((l) => fenetresAutour(l, zone, iso).some((f) => g.types.includes(f.type) && f.debut <= finMois && f.fin >= debutMois))
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr')),
  })).filter((g) => g.legumes.length > 0)
}

export function Aujourdhui() {
  const [ajout, setAjout] = useState(false)
  const zone = etat.profil.value.zone
  if (!zone) return null
  const today = aujourdhui()
  const taches = tachesSemaine({ zone, cultures: etat.cultures.value, graines: etat.graines.value, manuelles: etat.tachesManuelles.value, faites: etat.profil.value.tachesFaites }, today)
  const elements = new Map(etat.jardin.value?.elements.map((e) => [e.id, e.nom]))
  const groupes = aSemerCeMois(today, zone)
  const graines = etat.graines.value.map((g) => ({ g, e: etatGraine(g, today) })).filter((x) => x.e !== 'ok')
  const restantes = taches.filter((t) => !t.faite).length

  return (
    <main class="ecran">
      <div class="entete">
        <div>
          <p class="meta">{formatFr(today).replace(/^./, (c) => c.toUpperCase())} · {zone.codePostal}</p>
          <h1 class="titre">Aujourd'hui</h1>
        </div>
        <button class="profil" aria-label="Profil" onClick={() => aller('profil')}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="1.8" /></svg>
        </button>
      </div>

      <section class="carte" aria-label="Tâches de la semaine">
        <p class="petit">Cette semaine · {restantes} {restantes > 1 ? 'tâches' : 'tâche'}</p>
        {taches.length === 0 && etat.cultures.value.length === 0 && (
          <div class="demarrer">
            <p>Ton plan est prêt : place tes premiers légumes pour recevoir tes tâches et tes dates de récolte.</p>
            <button class="bouton vert" onClick={() => aller('jardin')}>Placer mes légumes</button>
          </div>
        )}
        {taches.length === 0 && etat.cultures.value.length > 0 && <p class="aide">Rien de prévu cette semaine.</p>}
        {taches.map((t) => (
          <label class={`tache${t.faite ? ' faite' : ''}`} key={t.id}>
            <input type="checkbox" checked={t.faite} onChange={() => basculerTacheFaite(t.id)} aria-label={t.titre} />
            <span class="tache-titre">{t.titre}</span>
            <span class="lieu">{t.elementId ? elements.get(t.elementId) : formatFr(t.date).split(' ').slice(0, 2).join(' ')}</span>
          </label>
        ))}
        <button class="lien gauche" onClick={() => setAjout(true)}>+ Ajouter une tâche</button>
      </section>

      <section class="carte" aria-label="À semer ou planter ce mois-ci">
        <p class="petit">À semer ou planter ce mois-ci</p>
        {groupes.length === 0 && <p class="aide">Rien à semer ce mois-ci dans ta zone : c'est le moment de préparer le sol.</p>}
        {groupes.map((g) => (
          <div role="group" aria-label={g.nom} key={g.nom} class="groupe">
            <p class="sous-titre">{g.nom}</p>
            <div class="grille-legumes">
              {g.legumes.map((l) => <button key={l.id} class="puce" onClick={() => { demanderPlacement(l.id); aller('jardin') }}>{l.nom}</button>)}
            </div>
          </div>
        ))}
      </section>

      {graines.length > 0 && (
        <section class="carte" aria-label="Graines à surveiller">
          <p class="petit">Graines à surveiller</p>
          {graines.map(({ g, e }) => (
            <div class="ligne" key={g.id}>
              <span>{LEGUMES.find((l) => l.id === g.legumeId)?.nom}{g.variete ? ` · ${g.variete}` : ''}</span>
              <span class={`etat ${e}`}>{e === 'perimee' ? 'Périmée' : 'Bientôt périmée'}</span>
            </div>
          ))}
        </section>
      )}
      {ajout && <AjoutTache onFermer={() => setAjout(false)} />}
    </main>
  )
}
