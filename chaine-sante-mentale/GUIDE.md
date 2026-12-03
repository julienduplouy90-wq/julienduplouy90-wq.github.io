# Chaîne YouTube santé mentale : les prompts du tutoriel, adaptés

Ce dossier, `chaine-sante-mentale/`, est ton dossier **Channel**. Ouvre-le dans l'app Claude desktop (onglet Code, mode Auto), avec les connecteurs **vidIQ** (`https://mcp.vidiq.com/mcp`) et **ElevenLabs** (`https://api.elevenlabs.io/v1/mcp`) ajoutés.

## Où on en est

| Étape | Statut | Fichier |
|---|---|---|
| 1. Créer la chaîne | à faire par toi | — |
| 2. Installer Remotion, ses skills et ffmpeg (Prompt 1) | ✅ fait dans la session cloud. Sur ton ordi : `npm install` (whisperX n'est plus utile sans voix) | `package.json`, `.claude/skills/` |
| 3. Format | ✅ films **sans voix**, style B « Carnet » | `ideas.md` |
| 4. Idées (Prompt 2) | ✅ v1, mais les vues et la demande restent à vérifier avec vidIQ | `ideas.md` |
| 5. Règles (Prompt 3, version sans voix) + liste des scènes (Prompt 4, version sans voix) | ✅ v1 | `script-rules.md`, `scenes.md` |
| 6. Voix off | ⏭️ inutile (format sans voix) | — |
| 7. Trois clips de test (Prompt 6) | ✅ | `out/test-*.mp4` |
| 7. Style en mémoire (Prompt 7) | ✅ Carnet, sans voix | `CLAUDE.md` |
| 7. Film complet (Prompt 8, version sans voix) | ✅ v2 dynamique (1 min 14), musique **provisoire** à remplacer | `src/film2/`, `out/film-3h12-v2.mp4` |
| 8. Titres, miniatures (Prompt 9) | ⏳ | — |

## Les prompts, prêts à coller

**Prompt 2 (refaire avec vidIQ pour avoir de vrais chiffres)**
> Use vidIQ to find video ideas for my new YouTube channel. My format is: animated explainers about mental health and psychology, told directly to the viewer ("you"), calm narrator, real science, around 8 minutes long. Search both English and French videos. First, find long-form outlier videos in this format from the last 6 months: videos getting at least 3 times more views than their channel normally gets. Then work out what the top 20 have in common: the title pattern, the topic, the length, and what the thumbnail shows. Then fill in the missing columns of ideas.md (outlier video, views, search demand checked with vidIQ keyword research, in French) and replace any weak idea with a stronger one. Keep the mental health rules at the bottom of ideas.md. Mark the 3 strongest.

**Prompt 3, version sans voix (compléter les règles)**
> Use vidIQ to find 3 popular wordless animated short films about mental health or emotions (no narration, 2 to 5 minutes), and describe each scene. Study how the stories are told: how the first few seconds pull the viewer in, the structure and length of each part, how text appears on screen, and how each film ends. Update script-rules.md with what you learn, in your own words, in French, without copying any of their stories. Keep the existing "Interdits" section.

**Prompt 4, version sans voix (les vidéos suivantes)**
> Write a scene list for my film: [IDÉE ET TITRE DE ideas.md]. Follow script-rules.md and CLAUDE.md. For each scene, describe the action and any text on screen (in French). Make it about 3 minutes long. Check that every fact it shows is true, and list your sources in sources.md (for the YouTube description). Save it as scenes.md and show it to me.

**Prompt 8, version sans voix**
> Make my full film from scenes.md, following CLAUDE.md, with public/[NOM DU MORCEAU] as the music. Plan it scene by scene and time the scenes to the music. Show me the plan and wait for my OK. Once I say go, build it in Remotion. Check your own frames as you go and fix anything that looks wrong. When it's done, give me the Remotion Studio link so I can watch it.

**Prompt 9**
> Read ideas.md, and use vidIQ to look at the titles and thumbnails of the outlier videos in it. Then write 5 French titles for my video that follow the same patterns, and score each one with vidIQ. Write a short French description for the video too, with the sources from sources.md and this line at the end: « Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112. » Then make 3 thumbnails in my channel's style, at 1280 by 720, using a character or moment from my video, with no more than 3 words of text on each. Save them in a folder called thumbnails.

## À l'upload : spécificités santé mentale
- **Made for kids** : Non.
- **Contenu modifié/synthétique** : Non (c'est de l'animation). Si tu utilises une voix clonée réaliste d'une vraie personne, réponds Oui.
- Les sources et le 3114 vont dans la description, à chaque vidéo.
- YouTube peut ajouter automatiquement un panneau « informations de santé » ou un panneau d'aide en cas de crise : c'est normal.
- Monétisation : 1 000 abonnés + 4 000 h de visionnage sur 12 mois (8 000 h pour les nouvelles chaînes à partir du 1er février 2027, d'après le tutoriel).

## Remplacer la musique provisoire
1. Mets ton morceau de la YouTube Audio Library dans `public/` (par exemple `public/musique.mp3`).
2. Dans `src/film2/Film3h12v2.tsx`, remplace `musique-provisoire-v2.mp3` par son nom.
3. Idéalement, choisis un morceau qui monte en tension, et demande à Claude de couper le son de 0:34 à 0:38 (le gel et le CLAC).
4. `npx remotion render src/index.ts Film-3h12-v2 out/film-3h12-v2.mp4`

## Commandes utiles
- `npm install`, puis `npm run studio` : ouvre Remotion Studio.
- `npx remotion render src/index.ts Test-A-NuitDouce out/test-A.mp4` : rendu d'un clip.
