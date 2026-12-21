# Prompt : Shorts « viral » (22 à 30 s, hooks A/B, en boucle)

```
SUJET : <sujet, ou « propose-moi 6 sujets pas encore traités »>
FORMAT : <3 phrases à ne jamais dire | Vrai / Faux | Ce que les proches ne voient pas> (différent du Short précédent)

Tu travailles sur « Le cerveau expliqué » (santé mentale, français, tutoiement), dossier chaine-sante-mentale/, branche claude/relaxed-ptolemy-az06sf uniquement, sans pull request.
Lis d'abord CLAUDE.md (section « Shorts viral »), src/short/Question.tsx, src/short/viral.tsx et la liste de shorts/.

1. SCRIPT (vo/<slug>.txt)
- Trouve 1 à 3 sources officielles (HAS, ameli, Inserm, OMS, Psycom, SPF, 3114) : donne l'URL et le passage qui prouve chaque fait. Pas de source : pas de phrase.
- Ligne 1 « A: » : hook par contradiction ou erreur. Ligne 2 « B: » : hook par situation vécue. 12 mots max chacun.
  Interdit : « Chez les… », « Dans le trouble… », « Aujourd'hui on parle de… ».
- Puis 5 à 8 phrases, une par ligne, une idée chacune, 15 mots max : trois points concrets, un geste utile (avec un médecin si le sujet le demande), un CTA de partage ou d'enregistrement.
- Dernière phrase : elle s'enchaîne avec A ET avec B. Lis-les à la suite.
- Pas de diagnostic, pas de promesse, aucune méthode ni image de suicide ou d'automutilation.
- Montre les scripts et ATTENDS MON OK avant de produire.

2. VOIX : python vo_build.py vo/<slug>.txt public/vo-<slug>-a.mp3 --hook A (puis -b et --hook B). Corrige le script si la durée sort de 22–30 s.
3. SOUS-TITRES : node outils/test_soustitres.mjs <slug>-a <slug>-b (0 erreur ; relis chaque groupe).
4. PLANS : src/short/<Nom>.tsx copié de Question.tsx. Une métaphore par phrase, aucun texte, plan 1 complet dès l'image 0. Compositions Short-<Nom>A et Short-<Nom>B dans src/Root.tsx. npx tsc --noEmit.
5. MUSIQUE : une entrée « <slug> » différente dans TRACKS, puis python music_gen.py <slug>-a <slug>-b. python outils/test_musiques.py doit afficher 0 problème.
6. CONTRÔLE : bash outils/planches.sh <dossier> <slug>-a <slug>-b ; regarde les images : rien de coupé ni superposé, première image = dernière image.
7. RENDU : bash outils/rendu.sh <Nom>A <Nom>B, puis python outils/glitch.py out/short-<slug>-a.mp4 out/short-<slug>-b.mp4.
8. TEXTES : une entrée viral=True dans outils/data/ (modèle : viral1.py), puis python outils/descriptions.py <fichier>. Sujet suicide : callyope=False. Après le 9 janvier, callyope=False partout.
9. Envoie les vidéos, commit et push.
```
