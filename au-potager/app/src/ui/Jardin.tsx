import { useState } from 'preact/hooks'
import { conflits } from '../domain/associations'
import { cultureActive } from '../domain/calendrier'
import { anneeDuMois, aujourdhui, nouvelId } from '../domain/dates'
import { legume } from '../domain/donnees'
import { HAUTEUR_BAC_DEFAUT } from '../domain/palette'
import { ajusterCultures, contraindre, elementSous, magnetiser, nbPlantsRang, ramenerCultures, TAILLE_MIN, tropSerres } from '../domain/plan'
import type { Culture, Element, LegumeId, TypeElement } from '../domain/types'
import { etat, sauverCulture, sauverElement } from './etat'
import { AjoutStructure, TYPES } from './jardin/BarreOutils'
import { PanneauElement } from './jardin/PanneauElement'
import { aller } from './navigation'
import { ChoixLegume } from './jardin/ChoixLegume'
import { Cultures } from './jardin/Cultures'
import { FicheCulture } from './jardin/FicheCulture'
import { Plan, type Rect } from './jardin/Plan'
import { SelecteurMois } from './jardin/SelecteurMois'

const CULTIVABLES: TypeElement[] = ['planche', 'bac', 'serre']
const MESSAGE_PLACEMENT = 'Place la culture sur une planche, un bac ou une serre.'

/**
 * Enregistre un élément gardé dans le jardin ; ses cultures le suivent.
 * Renvoie une explication si la taille ou la position demandée a dû être corrigée.
 */
export async function enregistrerElement(e: Element): Promise<string | null> {
  const j = etat.jardin.value
  if (!j) return null
  const propre = contraindre(e, j)
  const ancien = j.elements.find((x) => x.id === e.id) ?? propre
  await sauverElement(propre)
  for (const c of ajusterCultures(ancien, propre, etat.cultures.value)) await sauverCulture(c)
  if (e.l < TAILLE_MIN || e.h < TAILLE_MIN) return `Taille minimale : ${TAILLE_MIN} cm.`
  if (propre.l !== e.l || propre.h !== e.h || propre.x !== e.x || propre.y !== e.y)
    return `L'élément reste dans le terrain (${dimTerrain(j)}). Agrandis le terrain dans Profil si besoin.`
  return null
}

const dimTerrain = (j: { largeurCm: number; hauteurCm: number }) => `${String(j.largeurCm / 100).replace('.', ',')} × ${String(j.hauteurCm / 100).replace('.', ',')} m`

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
  const [info, setInfo] = useState('')
  const [structure, setStructure] = useState(false)
  const [ensemble, setEnsemble] = useState(0)
  if (!j) return null

  const annee = anneeDuMois(mois, today)
  const mm = String(mois + 1).padStart(2, '0')
  // Mois en cours : l'état du jour ; autre mois : le milieu du mois.
  const date = mois === Number(today.slice(5, 7)) - 1 && annee === Number(today.slice(0, 4)) ? today : `${annee}-${mm}-15`
  const visibles = etat.cultures.value.filter((c) => cultureActive(c, date))
  const paires = conflits(visibles, j)
  const serres = tropSerres(visibles)
  const enConflit = new Set([...paires, ...serres].flatMap((p) => [p.a.id, p.b.id]))
  const nomElement = (id: string) => j.elements.find((e) => e.id === id)?.nom ?? ''
  const el = j.elements.find((e) => e.id === selection) ?? null
  const ficheC = etat.cultures.value.find((c) => c.id === fiche) ?? null
  const debutParDefaut = mois === Number(today.slice(5, 7)) - 1 ? today : `${annee}-${mm}-01`

  async function ajouterElement(type: TypeElement) {
    const modele = TYPES.find((t) => t.type === type)!
    const n = j!.elements.filter((e) => e.type === type).length + 1
    const e: Element = {
      id: nouvelId(), type, nom: `${modele.nom} ${n}`,
      x: magnetiser((j!.largeurCm - modele.l) / 2), y: magnetiser((j!.hauteurCm - modele.h) / 2), l: modele.l, h: modele.h,
      ...(type === 'bac' ? { hauteurCm: HAUTEUR_BAC_DEFAUT } : {}),
    }
    setStructure(false)
    setInfo((await enregistrerElement(e)) ?? '')
    setSelection(e.id)
  }

  async function modifierElement(e: Element) {
    setInfo((await enregistrerElement(e)) ?? '')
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
  const nbCultivables = j.elements.filter((e) => CULTIVABLES.includes(e.type)).length
  return (
    <main class={`ecran${el && !lPlacer ? ' avec-panneau' : ''}`}>
      <div class="entete">
        <div>
          <p class="meta">Saison {annee} · {dimTerrain(j)} · {surface} m²</p>
          <h1 class="titre">Mon jardin</h1>
        </div>
        <button class="puce" onClick={() => aller('recap')}>Récapitulatif</button>
      </div>
      <SelecteurMois mois={mois} onMois={setMois} annee={(m) => anneeDuMois(m, today)} anneeCourante={Number(today.slice(0, 4))} />
      {lPlacer ? (
        <div class="bandeau">
          <span>{lPlacer.mode === 'unite' ? `Touche un bac ou une planche pour placer : ${lPlacer.nom.toLowerCase()} (${lPlacer.espacementCm} cm entre plants).` : `Trace le rang de ${lPlacer.nom.toLowerCase()} sur une planche, ou touche-la.`}</span>
          <button onClick={() => { setAPlacer(null); setMessage('') }}>Annuler</button>
        </div>
      ) : (
        <div class="outils">
          <button class="puce on" onClick={() => setChoix(true)} disabled={nbCultivables === 0}>+ Culture</button>
          <button class="puce" onClick={() => setStructure(true)}>+ Structure</button>
          <button class="puce" onClick={() => { setEnsemble((n) => n + 1); setSelection(null) }}>Tout voir</button>
        </div>
      )}
      {message && <p class="erreur" role="alert">{message}</p>}
      {info && !message && <p class="info" role="status">{info}</p>}
      <Plan
        jardin={j}
        selection={selection}
        onSelection={(id) => { setSelection(id); setInfo('') }}
        onElement={modifierElement}
        onClic={clic}
        tracer={lPlacer?.mode === 'rang'}
        placement={!!lPlacer}
        onTrace={trace}
        vueEnsemble={ensemble}
        calque={(tp, brouillon) => <Cultures cultures={suivre(visibles, brouillon)} date={date} enConflit={enConflit} taillePolice={tp} onOuvrir={(c) => setFiche(c.id)} />}
      />
      <p class="aide legende">Glisse un doigt sur le côté pour déplacer la vue, pince pour zoomer, touche un élément pour le régler.</p>
      {(paires.length > 0 || serres.length > 0) && (
        <section class="carte alerte-asso" aria-label="À corriger">
          {serres.map((p) => {
            const a = legume(p.a.legumeId).nom
            const b = legume(p.b.legumeId).nom
            const qui = a === b ? `Deux plants de ${a}` : `${a} et ${b}`
            return <p key={'s' + p.a.id + p.b.id}>{qui} trop serrés sur {nomElement(p.a.elementId)} : {p.distanceCm} cm, il en faut {p.minimumCm}. Écarte-les ou retire un plant.</p>
          })}
          {paires.map((p) => <p key={p.a.id + p.b.id}>{legume(p.a.legumeId).nom} et {legume(p.b.legumeId).nom} ne s'associent pas bien sur {nomElement(p.a.elementId)} : déplace l'un des deux.</p>)}
        </section>
      )}
      {nbCultivables === 0 && !el && <p class="vide">Commence par une structure : touche « + Structure », choisis un bac ou une planche, puis fais-le glisser à sa place.</p>}
      {el && !lPlacer && <PanneauElement e={el} onModifier={modifierElement} onFermer={() => { setSelection(null); setInfo('') }} onPlacer={() => { setSelection(null); setChoix(true) }} />}
      {structure && <AjoutStructure onAjouter={ajouterElement} onFermer={() => setStructure(false)} />}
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
