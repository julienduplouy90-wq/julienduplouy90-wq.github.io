import { useState } from 'preact/hooks'
import { conflits } from '../domain/associations'
import { cultureActive } from '../domain/calendrier'
import { anneeDuMois, aujourdhui, nouvelId } from '../domain/dates'
import { legume } from '../domain/donnees'
import { pivoter, pivoterCultures, premierEmplacementLibre, remplir } from '../domain/disposition'
import { ajusterCultures, contraindre, elementSous, magnetiser, nbPlantsRang, ramenerCultures, TAILLE_MIN, tropSerres } from '../domain/plan'
import type { Culture, Element, LegumeId, TypeElement } from '../domain/types'
import { etat, sauverCultures, sauverElement, supprimerCultures } from './etat'
import { AjoutStructure, TYPES, type Taille } from './jardin/BarreOutils'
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
export async function enregistrerElement(e: Element, pivot = false): Promise<string | null> {
  const j = etat.jardin.value
  if (!j) return null
  const propre = contraindre(e, j)
  const avant = j.elements.find((x) => x.id === e.id) ?? propre
  // Quart de tour : les cultures tournent avec l'élément, puis suivent comme pour un déplacement.
  const ancien = pivot ? e : avant
  const cultures = pivot ? pivoterCultures(avant, etat.cultures.value) : etat.cultures.value
  await sauverElement(propre)
  const suivies = ajusterCultures(ancien, propre, cultures)
  if (suivies.length) await sauverCultures(suivies)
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
  /** Remplir : un toucher pose la disposition standard ; un par un : un plant (ou un rang) par toucher. */
  const [modePose, setModePose] = useState<'remplir' | 'un'>('remplir')
  /** Cultures posées par le dernier toucher, pour pouvoir l'annuler. */
  const [dernierAjout, setDernierAjout] = useState<string[]>([])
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

  async function ajouterElement(type: TypeElement, taille: Taille) {
    const modele = TYPES.find((t) => t.type === type)!
    const n = j!.elements.filter((e) => e.type === type).length + 1
    const place = premierEmplacementLibre(j!, taille.l, taille.h)
    const e: Element = {
      id: nouvelId(), type, nom: `${modele.nom} ${n}`, l: taille.l, h: taille.h,
      x: place?.x ?? magnetiser((j!.largeurCm - taille.l) / 2), y: place?.y ?? magnetiser((j!.hauteurCm - taille.h) / 2),
      ...(taille.hauteurCm ? { hauteurCm: taille.hauteurCm } : {}),
    }
    setStructure(false)
    const note = await enregistrerElement(e)
    setInfo(note ?? (place ? '' : 'Plus de place libre avec un passe-pied : la structure est posée au centre, fais-la glisser.'))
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

  /** Enregistre d'un coup les cultures d'un toucher ; on reste en mode placement pour enchaîner. */
  async function poser(cs: Culture[], e: Element) {
    const propres = ramenerCultures(e, cs)
    await sauverCultures(propres)
    setDernierAjout(propres.map((c) => c.id))
    setMessage('')
  }

  function quitterPlacement() {
    setAPlacer(null); setMessage(''); setInfo(''); setDernierAjout([])
  }

  async function annulerDernier() {
    await supprimerCultures(dernierAjout)
    setDernierAjout([])
    setInfo('Dernier ajout retiré.')
  }

  async function clic(x: number, y: number) {
    if (!aPlacer) return
    setMessage('')
    const e = elementSous(j!, x, y)
    if (!e || !CULTIVABLES.includes(e.type)) return setMessage(MESSAGE_PLACEMENT)
    const l = legume(aPlacer)
    const nom = l.nom.toLowerCase()
    if (modePose === 'remplir') {
      const actives = etat.cultures.value.filter((c) => cultureActive(c, date))
      const poses = remplir(e, l, actives)
      if (poses.length === 0) return setInfo(`Plus de place libre pour ${nom} sur ${e.nom}. Passe en « Un par un » pour forcer.`)
      await poser(poses.map((p) => nouvelleCulture(aPlacer, e, p)), e)
      const plants = poses.reduce((n, p) => n + p.nbPlants, 0)
      return setInfo(l.mode === 'unite'
        ? `${plants} plant${plants > 1 ? 's' : ''} de ${nom} sur ${e.nom}, à ${l.espacementCm} cm d'écart.`
        : `${poses.length} rang${poses.length > 1 ? 's' : ''} de ${nom} sur ${e.nom} (${plants} plants), à ${l.entreRangsCm ?? 2 * l.espacementCm} cm entre rangs.`)
    }
    if (l.mode === 'unite') {
      await poser([nouvelleCulture(aPlacer, e, { x: magnetiser(x, 5), y: magnetiser(y, 5) })], e)
      return setInfo(`1 plant de ${nom} posé. Touche encore pour en ajouter.`)
    }
    // Un rang standard au point touché : une ligne de plants le long du grand côté.
    const esp = l.espacementCm
    const rang = e.l >= e.h
      ? { x: e.x + 5, y: Math.min(Math.max(e.y, magnetiser(y - esp / 2, 5)), e.y + e.h - esp), l: e.l - 10, h: esp }
      : { x: Math.min(Math.max(e.x, magnetiser(x - esp / 2, 5)), e.x + e.l - esp), y: e.y + 5, l: esp, h: e.h - 10 }
    await poser([nouvelleCulture(aPlacer, e, { ...rang, nbPlants: nbPlantsRang(l, rang.l, rang.h) })], e)
    setInfo(`1 rang de ${nom} posé. Touche encore, ou trace un rang du doigt.`)
  }

  async function trace(r: Rect) {
    if (!aPlacer) return
    const e = elementSous(j!, r.x + r.l / 2, r.y + r.h / 2)
    if (!e || !CULTIVABLES.includes(e.type)) return setMessage(MESSAGE_PLACEMENT)
    const l = legume(aPlacer)
    await poser([nouvelleCulture(aPlacer, e, { x: Math.round(r.x), y: Math.round(r.y), l: Math.round(r.l), h: Math.round(r.h), nbPlants: nbPlantsRang(l, r.l, r.h) })], e)
    setInfo(`Rang de ${l.nom.toLowerCase()} tracé.`)
  }

  /** Au doigt, un plant couvre souvent son bac : le premier toucher sélectionne le bac, le suivant ouvre la fiche du plant. */
  function ouvrirCulture(c: Culture) {
    if (selection === c.elementId) return setFiche(c.id)
    setSelection(c.elementId)
    setInfo('')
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
        <div class="bandeau placement">
          {/* Le résultat du dernier toucher remplace la consigne : le plan ne bouge pas sous le doigt. */}
          <p class={message ? 'erreur' : info ? 'resultat' : ''} role={message ? 'alert' : 'status'}>
            {message || info || (modePose === 'remplir'
              ? `Touche un bac ou une planche : il se remplit de ${lPlacer.nom.toLowerCase()} à l'écart conseillé, sans déborder sur les cultures en place.`
              : lPlacer.mode === 'unite'
                ? `Touche l'endroit de chaque plant de ${lPlacer.nom.toLowerCase()} (${lPlacer.espacementCm} cm entre plants).`
                : `Touche pour poser un rang de ${lPlacer.nom.toLowerCase()}, ou trace-le du doigt.`)}
          </p>
          <div class="bandeau-actions">
            <div class="bascule" role="group" aria-label="Façon de placer">
              <button aria-pressed={modePose === 'remplir'} onClick={() => { setModePose('remplir'); setInfo('') }}>Remplir</button>
              <button aria-pressed={modePose === 'un'} onClick={() => { setModePose('un'); setInfo('') }}>Un par un</button>
            </div>
            <button class="puce" aria-label="Annuler le dernier ajout" disabled={dernierAjout.length === 0} onClick={annulerDernier}>Annuler</button>
            <button class="puce on" onClick={quitterPlacement}>Terminé</button>
          </div>
        </div>
      ) : (
        <div class="outils">
          <button class="puce on" onClick={() => setChoix(true)} disabled={nbCultivables === 0}>+ Culture</button>
          <button class="puce" onClick={() => setStructure(true)}>+ Structure</button>
          <button class="puce" onClick={() => { setEnsemble((n) => n + 1); setSelection(null) }}>Tout voir</button>
        </div>
      )}
      {!lPlacer && message && <p class="erreur" role="alert">{message}</p>}
      {!lPlacer && info && !message && <p class="info" role="status">{info}</p>}
      <Plan
        jardin={j}
        selection={selection}
        onSelection={(id) => { setSelection(id); setInfo('') }}
        onElement={modifierElement}
        onClic={clic}
        tracer={lPlacer?.mode === 'rang' && modePose === 'un'}
        placement={!!lPlacer}
        onTrace={trace}
        vueEnsemble={ensemble}
        calque={(tp, brouillon) => <Cultures cultures={suivre(visibles, brouillon)} date={date} enConflit={enConflit} taillePolice={tp} onOuvrir={ouvrirCulture} />}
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
      {el && !lPlacer && <PanneauElement e={el} onModifier={modifierElement} onFermer={() => { setSelection(null); setInfo('') }} onPlacer={() => { setSelection(null); setChoix(true) }} onOuvrirCulture={(id) => setFiche(id)} onPivoter={async () => setInfo((await enregistrerElement(pivoter(el), true)) ?? '')} />}
      {structure && <AjoutStructure onAjouter={ajouterElement} onFermer={() => setStructure(false)} />}
      {choix && <ChoixLegume onFermer={() => setChoix(false)} onChoix={(id) => { setChoix(false); setSelection(null); setAPlacer(id); setDernierAjout([]); setInfo('') }} />}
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
