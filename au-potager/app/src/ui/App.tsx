import { useEffect } from 'preact/hooks'
import { Aujourdhui } from './Aujourdhui'
import { charger, etat } from './etat'
import { chargerManifeste } from './images'
import { Graines } from './Graines'
import { Jardin } from './Jardin'
import { onglet } from './navigation'
import { Onglets } from './Onglets'
import { PremierLancement } from './PremierLancement'
import { Mentions, Profil } from './Profil'
import { Recapitulatif } from './Recapitulatif'
import { Recoltes } from './Recoltes'
import './theme.css'

export function App() {
  useEffect(() => { void charger(); void chargerManifeste() }, [])
  if (!etat.pret.value) return null
  if (!etat.profil.value.zone) return <PremierLancement />
  const o = onglet.value
  return (
    <div class="app">
      {o === 'aujourdhui' && <Aujourdhui />}
      {o === 'jardin' && <Jardin />}
      {o === 'recoltes' && <Recoltes />}
      {o === 'graines' && <Graines />}
      {o === 'profil' && <Profil />}
      {o === 'mentions' && <Mentions />}
      {o === 'recap' && <Recapitulatif />}
      <Onglets />
    </div>
  )
}
