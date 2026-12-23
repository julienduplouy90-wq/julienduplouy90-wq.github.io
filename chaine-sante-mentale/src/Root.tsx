import { LongRoot } from "./long/Root";
import { HommesRoot } from "./hommes/Root";
import { ExplRoot } from "./expl/Root";
import { PpRoot } from "./pp/Root";
import { LongShortsRoot } from "./long/Shorts";
import { MiniStill } from "./long/Miniature";
import { ADOS_SECONDS, ShortAdos } from "./short/Ados";
import { SAISON_SECONDS, ShortSaison } from "./short/Saison";
import { SOURIANTE_SECONDS, ShortSouriante } from "./short/Souriante";
import { AIDER_SECONDS, ShortAider } from "./short/Aider";
import { BURNOUT_SECONDS, ShortBurnout } from "./short/Burnout";
import { PSY_SECONDS, ShortPsy } from "./short/Psy";
import { SANSTRISTESSEA_SECONDS, SANSTRISTESSEB_SECONDS, ShortSansTristesseA, ShortSansTristesseB } from "./short/SansTristesse";
import { JAMAISDIREA_SECONDS, JAMAISDIREB_SECONDS, ShortJamaisDireA, ShortJamaisDireB } from "./short/JamaisDire";
import { DETROPA_SECONDS, DETROPB_SECONDS, ShortDeTropA, ShortDeTropB } from "./short/DeTrop";
import { DOULEURSA_SECONDS, DOULEURSB_SECONDS, ShortDouleursA, ShortDouleursB } from "./short/Douleurs";
import { ARRETA_SECONDS, ARRETB_SECONDS, ShortArretA, ShortArretB } from "./short/Arret";
import { QUESTIONA_SECONDS, QUESTIONB_SECONDS, ShortQuestionA, ShortQuestionB } from "./short/Question";
import { NEGATIFS_SECONDS, ShortNegatifs } from "./short/Negatifs";
import { DANGER_SECONDS, ShortDanger } from "./short/Danger";
import { TRAITEMENT_SECONDS, ShortTraitement } from "./short/Traitement";
import { BROUILLARD_SECONDS, ShortBrouillard } from "./short/Brouillard";
import { BOUGER_SECONDS, ShortBouger } from "./short/Bouger";
import { SENIORS_SECONDS, ShortSeniors } from "./short/Seniors";
import { ShortBipolaireVoix, BIPO_VOIX_SECONDS } from "./short/BipolaireVoix";
import { ShortSignes, SIGNES_SECONDS } from "./short/Signes";
import { ShortDelire, DELIRE_SECONDS } from "./short/Delire";
import { ShortCannabis, CANNABIS_SECONDS } from "./short/Cannabis";
import { ShortProche, PROCHE_SECONDS } from "./short/Proche";
import { ShortManie, MANIE_SECONDS } from "./short/Manie";
import { ShortLunatique, LUNATIQUE_SECONDS } from "./short/Lunatique";
import { ShortSommeil, SOMMEIL_SECONDS } from "./short/Sommeil";
import { ShortDiagnostic, DIAGNOSTIC_SECONDS } from "./short/Diagnostic";
import { ShortCerveau, CERVEAU_SECONDS } from "./short/Cerveau";
import { ShortHommes, HOMMES_SECONDS } from "./short/Hommes";
import { ShortPostpartum, POSTPARTUM_SECONDS } from "./short/Postpartum";
import { ShortAntidep, ANTIDEP_SECONDS } from "./short/Antidep";
import { ShortVoix, VOIX_SECONDS } from "./short/Voix";
import { ShortCallyope, CALLYOPE_SECONDS } from "./short/Callyope";
import { Composition } from "remotion";
import { NuitDouce } from "./tests/NuitDouce";
import { Carnet } from "./tests/Carnet";
import { Neon } from "./tests/Neon";
import { Film3h12, FILM_SECONDS } from "./film/Film3h12";
import { Film3h12v2, V2_SECONDS } from "./film2/Film3h12v2";
import { ShortBipolaire, BIPOLAIRE_SECONDS } from "./short/Bipolaire";
import { ShortSchizophrenie, SCHIZO_SECONDS } from "./short/Schizophrenie";
import { ShortDepression, DEPRESSION_SECONDS } from "./short/Depression";

const FPS = 30;
const DURATION = 17 * FPS;

export const RemotionRoot = () => {
  return (
    <>
      <LongRoot />
      <HommesRoot />
      <ExplRoot />
      <PpRoot />
      <LongShortsRoot />
      <MiniStill />
      <Composition id="Short-Bipolaire-Voix" component={ShortBipolaireVoix} durationInFrames={Math.round(BIPO_VOIX_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Signes" component={ShortSignes} durationInFrames={Math.round(SIGNES_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Delire" component={ShortDelire} durationInFrames={Math.round(DELIRE_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Cannabis" component={ShortCannabis} durationInFrames={Math.round(CANNABIS_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Proche" component={ShortProche} durationInFrames={Math.round(PROCHE_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Manie" component={ShortManie} durationInFrames={Math.round(MANIE_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Lunatique" component={ShortLunatique} durationInFrames={Math.round(LUNATIQUE_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Sommeil" component={ShortSommeil} durationInFrames={Math.round(SOMMEIL_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Diagnostic" component={ShortDiagnostic} durationInFrames={Math.round(DIAGNOSTIC_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Ados" component={ShortAdos} durationInFrames={Math.round(ADOS_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Saison" component={ShortSaison} durationInFrames={Math.round(SAISON_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Souriante" component={ShortSouriante} durationInFrames={Math.round(SOURIANTE_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Aider" component={ShortAider} durationInFrames={Math.round(AIDER_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Burnout" component={ShortBurnout} durationInFrames={Math.round(BURNOUT_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Psy" component={ShortPsy} durationInFrames={Math.round(PSY_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Negatifs" component={ShortNegatifs} durationInFrames={Math.round(NEGATIFS_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Danger" component={ShortDanger} durationInFrames={Math.round(DANGER_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Traitement" component={ShortTraitement} durationInFrames={Math.round(TRAITEMENT_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Brouillard" component={ShortBrouillard} durationInFrames={Math.round(BROUILLARD_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Bouger" component={ShortBouger} durationInFrames={Math.round(BOUGER_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Seniors" component={ShortSeniors} durationInFrames={Math.round(SENIORS_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-QuestionA" component={ShortQuestionA} durationInFrames={Math.round(QUESTIONA_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-QuestionB" component={ShortQuestionB} durationInFrames={Math.round(QUESTIONB_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-SanstristesseA" component={ShortSansTristesseA} durationInFrames={Math.round(SANSTRISTESSEA_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-SanstristesseB" component={ShortSansTristesseB} durationInFrames={Math.round(SANSTRISTESSEB_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-JamaisdireA" component={ShortJamaisDireA} durationInFrames={Math.round(JAMAISDIREA_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-JamaisdireB" component={ShortJamaisDireB} durationInFrames={Math.round(JAMAISDIREB_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-DetropA" component={ShortDeTropA} durationInFrames={Math.round(DETROPA_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-DetropB" component={ShortDeTropB} durationInFrames={Math.round(DETROPB_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-DouleursA" component={ShortDouleursA} durationInFrames={Math.round(DOULEURSA_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-DouleursB" component={ShortDouleursB} durationInFrames={Math.round(DOULEURSB_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-ArretA" component={ShortArretA} durationInFrames={Math.round(ARRETA_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-ArretB" component={ShortArretB} durationInFrames={Math.round(ARRETB_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Cerveau" component={ShortCerveau} durationInFrames={Math.round(CERVEAU_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Hommes" component={ShortHommes} durationInFrames={Math.round(HOMMES_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Postpartum" component={ShortPostpartum} durationInFrames={Math.round(POSTPARTUM_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Antidep" component={ShortAntidep} durationInFrames={Math.round(ANTIDEP_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Voix" component={ShortVoix} durationInFrames={Math.round(VOIX_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Callyope" component={ShortCallyope} durationInFrames={Math.round(CALLYOPE_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Depression" component={ShortDepression} durationInFrames={Math.round(DEPRESSION_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Schizophrenie" component={ShortSchizophrenie} durationInFrames={Math.round(SCHIZO_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Short-Bipolaire" component={ShortBipolaire} durationInFrames={BIPOLAIRE_SECONDS * FPS} fps={FPS} width={1080} height={1920} />
      <Composition id="Film-3h12-v2" component={Film3h12v2} durationInFrames={Math.round(V2_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
      <Composition id="Film-3h12" component={Film3h12} durationInFrames={FILM_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
      <Composition id="Test-A-NuitDouce" component={NuitDouce} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
      <Composition id="Test-B-Carnet" component={Carnet} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
      <Composition id="Test-C-Neon" component={Neon} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    </>
  );
};
