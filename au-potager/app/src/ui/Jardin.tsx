import { useState } from 'preact/hooks'
import { conflits } from '../domain/associations'
import { cultureActive } from '../domain/calendrier'
import { anneeDuMois, aujourdhui, nouvelId } from '../domain/dates'
import { legume } from '../domain/donnees'
import { ajusterCultures, contraindre, culturesDe, elementSous, magnetiser, nbPlantsRang, ramenerCultures } from '../domain/plan'
import type { Culture, Element, LegumeId, TypeElement } from '../domain/types'
import { etat, sauverCulture, sauverElement, supprimerElement } from './etat'
import { BarreOutils, TYPES } from './jardin/BarreOutils'
import { ChoixLegume } from './jardin/ChoixLegume'
import { Cultures } from './jardin/Cultures'
import { FicheCulture } from './jardin/FicheCulture'
import { Plan, type Rect } from './jardin/Plan'
import { SelecteurMois } from './jardin/SelecteurMois'

const CULTIVABLES: TypeElement[] = ['planche', 'bac', 'serre']
const MESSAGE_PLACEMENT = 'Place la culture sur une planche, un bac ou une serre.'

export async function enregistrerElement(e: Element) {
  const j = etat.jardin.value
  if (!j) return
  const propre = contraindre(e, j)
  const ancien = j.elements.find((x) => x.id === e.id) ?? propre
  await sauverElement(propre)
  for (const c of ajusterCultures(ancien, propre, etat.cultures.value)) await sauverCulture(c)
}

/** Légume à placer, demandé depuis un autre écran (« À semer ce mois-ci »). */
let aPlacerDemande: LegumeId | null = null
export function demanderPlacement(id: LegumeId) { aPlacerDemande = id }

export function Jardin() {
  const j = etat.jardin.value
  const today = aujourdhui()
  const [mois, setMois] = useState(Number(today.slice(5, 7)) - 1)
  const [selection, setSelection] = useState<string | null>(null)
  const [choix, setChoix] = useState(false)
  const [aPlacer, setAPlacer] = useState<LegumeId | null>(() => { const d = aPlacerDemande; aPlacerDemande = null; return d })
  const [fiche, setFiche] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  if (!j) return null

  const annee = anneeDuMois(mois, today)
  const mm = String(mois + 1).padStart(2, '0')
  const date = `${annee}-${mm}-15`
  const visibles = etat.cultures.value.filter((c) => cultureActive(c, date))
  const paires = conflits(visibles, j)
  const enConflit = new Set(paires.flatMap((p) => [p.a.id, p.b.id]))
  const el = j.elements.find((e) => e.id === selection) ?? null
  const ficheC = etat.cultures.value.find((c) => c.id === fiche) ?? null
  const debutParDefaut = mois === Number(today.slice(5, 7)) - 1 ? today : `${annee}-${mm}-01`

  async function ajouterElement(type: TypeElement) {
    const modele = TYPES.find((t) => t.type === type)!
    const n = j!.elements.filter((e) => e.type === type).length + 1
    const e: Element = {
      id: nouvelId(), type, nom: `${modele.nom} ${n}`,
      x: magnetiser((j!.largeurCm - modele.l) / 2), y: magnetiser((j!.hauteurCm - modele.h) / 2), l: modele.l, h: modele.h,
    }
    await enregistrerElement(e)
    setSelection(e.id)
  }

  function nouvelleCulture(id: LegumeId, e: Element, p: Partial<Culture>): Culture {
    const l = legume(id)
    return {
      id: nouvelId(), legumeId: id, elementId: e.id, mode: l.mode, x: 0, y: 0, nbPlants: 1,
      debut: debutParDefaut, fin: null, origine: l.plantation && !l.semisTerre ? 'plantation' : 'semis', ...p,
    }
  }

  async function placer(c: Culture, e: Element) {
    const [propre] = ramenerCultures(e, [c])
    await sauverCulture(propre)
    setAPlacer(null)
    setMessage('')
    setFiche(propre.id)
  }

  async function clic(x: number, y: number) {
    if (!aPlacer) return
    const e = elementSous(j!, x, y)
    if (!e || !CULTIVABLES.includes(e.type)) return setMessage(MESSAGE_PLACEMENT)
    const l = legume(aPlacer)
    if (l.mode === 'unite') return placer(nouvelleCulture(aPlacer, e, { x: magnetiser(x, 5), y: magnetiser(y, 5) }), e)
    // rang tapé sans tracer : un rang de la largeur de l'élément
    const h = Math.min(e.h, l.espacementCm * 2)
    await placer(nouvelleCulture(aPlacer, e, { x: e.x, y: Math.max(e.y, y - h / 2), l: e.l, h, nbPlants: nbPlantsRang(l, e.l, h) }), e)
  }

  async function trace(r: Rect) {
    if (!aPlacer) return
    const e = elementSous(j!, r.x + r.l / 2, r.y + r.h / 2)
    if (!e || !CULTIVABLES.includes(e.type)) return setMessage(MESSAGE_PLACEMENT)
    const l = legume(aPlacer)
    await placer(nouvelleCulture(aPlacer, e, { x: Math.round(r.x), y: Math.round(r.y), l: Math.round(r.l), h: Math.round(r.h), nbPlants: nbPlantsRang(l, r.l, r.h) }), e)
  }

  const surface = Math.round((j.largeurCm * j.hauteurCm) / 10_000)
  const lPlacer = aPlacer ? legume(aPlacer) : null
  return (
    <main class="ecran">
      <p class="meta">Saison {annee} · {surface} m²</p>
      <h1 class="titre">Mon jardin</h1>
      <SelecteurMois mois={mois} onMois={setMois} annee={(m) => anneeDuMois(m, today)} anneeCourante={Number(today.slice(0, 4))} />
      {lPlacer ? (
        <div class="bandeau">
          <span>{lPlacer.mode === 'unite' ? `Touche une planche pour placer : ${lPlacer.nom.toLowerCase()}.` : `Trace le rang de ${lPlacer.nom.toLowerCase()} sur une planche (ou touche-la).`}</span>
          <button onClick={() => { setAPlacer(null); setMessage('') }}>Annuler</button>
        </div>
      ) : (
        <div class="outils">
          <button class="puce on" onClick={() => setChoix(true)}>+ Culture</button>
          <BarreOutils onAjouter={ajouterElement} />
        </div>
      )}
      {message && <p class="erreur" role="alert">{message}</p>}
      <Plan
        jardin={j}
        selection={selection}
        onSelection={setSelection}
        onElement={enregistrerElement}
        onClic={clic}
        tracer={lPlacer?.mode === 'rang'}
        placement={!!lPlacer}
        onTrace={trace}
        calque={(tp, brouillon) => <Cultures cultures={suivre(visibles, brouillon)} date={date} enConflit={enConflit} taillePolice={tp} onOuvrir={(c) => setFiche(c.id)} />}
      />
      {paires.length > 0 && (
        <div class="carte alerte-asso">
          {paires.map((p) => <p key={p.a.id + p.b.id}>{legume(p.a.legumeId).nom} et {legume(p.b.legumeId).nom} ne s'associent pas bien</p>)}
        </div>
      )}
      {el && !lPlacer ? <PanneauElement e={el} onFermer={() => setSelection(null)} /> : (
        j.elements.length === 0 && <p class="vide">Ajoute une planche, un bac ou une serre avec les boutons ci-dessus, puis fais-les glisser à leur place.</p>
      )}
      {choix && <ChoixLegume onFermer={() => setChoix(false)} onChoix={(id) => { setChoix(false); setSelection(null); setAPlacer(id) }} />}
      {ficheC && <FicheCulture c={ficheC} onFermer={() => setFiche(null)} />}
    </main>
  )
}

/** Pendant un glisser, les cultures de l'élément suivent son aperçu. */
function suivre(cultures: Culture[], brouillon: Element | null): Culture[] {
  const ancien = brouillon && etat.jardin.value?.elements.find((e) => e.id === brouillon.id)
  if (!brouillon || !ancien) return cultures
  const bougees = new Map(ajusterCultures(ancien, brouillon, cultures).map((c) => [c.id, c]))
  return cultures.map((c) => bougees.get(c.id) ?? c)
}

function PanneauElement({ e, onFermer }: { e: Element; onFermer: () => void }) {
  const nb = culturesDe(e.id, etat.cultures.value).length
  const dim = (v: number) => String(v / 100).replace('.', ',')
  const lireM = (s: string) => {
    const v = Number(s.replace(',', '.'))
    return Number.isFinite(v) && v > 0 ? Math.round(v * 100) : null
  }
  async function supprimer() {
    const q = nb > 0 ? `Supprimer ${e.nom} et ses ${nb} cultures ? Les récoltes déjà notées sont conservées.` : `Supprimer ${e.nom} ?`
    if (!confirm(q)) return
    await supprimerElement(e.id)
    onFermer()
  }
  return (
    <section class="carte formulaire" aria-label={`Réglages de ${e.nom}`}>
      <label>Nom<input value={e.nom} onChange={(ev) => enregistrerElement({ ...e, nom: ev.currentTarget.value.trim() || e.nom })} /></label>
      <div class="deux">
        <label>Largeur (m)<input inputMode="decimal" value={dim(e.l)} onChange={(ev) => { const v = lireM(ev.currentTarget.value); if (v) void enregistrerElement({ ...e, l: v }) }} /></label>
        <label>Longueur (m)<input inputMode="decimal" value={dim(e.h)} onChange={(ev) => { const v = lireM(ev.currentTarget.value); if (v) void enregistrerElement({ ...e, h: v }) }} /></label>
      </div>
      <p class="aide">Glisse l'élément pour le déplacer, ou le rond orange pour changer sa taille.</p>
      <button class="bouton plein danger" onClick={supprimer}>Supprimer</button>
    </section>
  )
}
