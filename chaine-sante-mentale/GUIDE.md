# Chaîne YouTube santé mentale : les prompts du tutoriel, adaptés

Ce dossier, `chaine-sante-mentale/`, est ton dossier **Channel**. Ouvre-le dans l'app Claude desktop (onglet Code, mode Auto), avec les connecteurs **vidIQ** (`https://mcp.vidiq.com/mcp`) et **ElevenLabs** (`https://api.elevenlabs.io/v1/mcp`) ajoutés.

## Où on en est

| Étape | Statut | Fichier |
|---|---|---|
| 1. Créer la chaîne | à faire par toi | — |
| 2. Installer Remotion, ses skills, whisperX et ffmpeg (Prompt 1) | ✅ fait dans la session cloud. Sur ton ordi : `npm install`, puis le Prompt 1 pour whisperX | `package.json`, `.claude/skills/` |
| 3. Format | ✅ « Ce qui se passe dans ta tête quand… » | `ideas.md` |
| 4. Idées (Prompt 2) | ✅ v1, mais les vues et la demande restent à vérifier avec vidIQ | `ideas.md` |
| 5. Règles de script (Prompt 3) + script (Prompt 4) | ✅ v1 | `script-rules.md`, `script.md` |
| 6. Voix off (Prompt 5) | ⚠️ voix robot **provisoire** (espeak), seulement pour caler le montage | `voiceover-provisoire.mp3` |
| 7. Trois clips de test (Prompt 6) | ✅ | `out/test-*.mp4` |
| 7. Style en mémoire (Prompt 7) | ⏳ choisis un style A, B ou C | `CLAUDE.md` |
| 7. Vidéo complète (Prompt 8) | ⏳ | — |
| 8. Titres, miniatures (Prompt 9) | ⏳ | — |

## Les prompts, prêts à coller

**Prompt 2 (refaire avec vidIQ pour avoir de vrais chiffres)**
> Use vidIQ to find video ideas for my new YouTube channel. My format is: animated explainers about mental health and psychology, told directly to the viewer ("you"), calm narrator, real science, around 8 minutes long. Search both English and French videos. First, find long-form outlier videos in this format from the last 6 months: videos getting at least 3 times more views than their channel normally gets. Then work out what the top 20 have in common: the title pattern, the topic, the length, and what the thumbnail shows. Then fill in the missing columns of ideas.md (outlier video, views, search demand checked with vidIQ keyword research, in French) and replace any weak idea with a stronger one. Keep the mental health rules at the bottom of ideas.md. Mark the 3 strongest.

**Prompt 3 (compléter les règles)**
> Use vidIQ to get the transcripts of the 3 most viewed long-form videos from this channel: https://www.youtube.com/@Psych2go. Study how they're written: hook, structure and length of each part, sentence style, where the twist goes, how each video ends. Update script-rules.md with what you learn, in your own words, in French, without copying any of their lines. Keep the existing "Faits" and "Interdits" sections.

**Prompt 4 (les vidéos suivantes)**
> Write the full script for my video: [IDÉE ET TITRE DE ideas.md]. Follow script-rules.md. Write it in French, about 8 minutes when read aloud (around 1 150 words). Only the narrator's words, no scene directions, headings or emojis. Check that every fact is true, and list your sources in sources.md (for the YouTube description). Save it as script.md and show it to me.

**Prompt 5 (vraie voix)**
> Use ElevenLabs to turn script.md into a voiceover. It's in French. First, show me 4 calm, warm French voices that would suit a mental health channel, and tell me how many credits the full voiceover will cost. Wait for me to pick one. Then generate it with the Eleven v4 model (or the best multilingual model available), and download it into this folder as voiceover.mp3.

**Prompt 7**
> I'm going with [A Nuit douce / B Carnet / C Néon] from src/tests/. Write the rules for my channel's videos into CLAUDE.md: the animation style, how the characters are drawn, the colors, how text appears, how things move, the pacing and the sound effects (the ones in public/sfx). Also add the mental health rules from ideas.md. Keep it short and clear, so every video you make from now on looks the same.

**Prompt 8** : à utiliser tel quel (voir le tutoriel), avec `voiceover.mp3`.

**Prompt 9**
> Read ideas.md, and use vidIQ to look at the titles and thumbnails of the outlier videos in it. Then write 5 French titles for my video that follow the same patterns, and score each one with vidIQ. Write a short French description for the video too, with the sources from sources.md and this line at the end: « Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112. » Then make 3 thumbnails in my channel's style, at 1280 by 720, using a character or moment from my video, with no more than 3 words of text on each. Save them in a folder called thumbnails.

## À l'upload : spécificités santé mentale
- **Made for kids** : Non.
- **Contenu modifié/synthétique** : Non (c'est de l'animation). Si tu utilises une voix clonée réaliste d'une vraie personne, réponds Oui.
- Les sources et le 3114 vont dans la description, à chaque vidéo.
- YouTube peut ajouter automatiquement un panneau « informations de santé » ou un panneau d'aide en cas de crise : c'est normal.
- Monétisation : 1 000 abonnés + 4 000 h de visionnage sur 12 mois (8 000 h pour les nouvelles chaînes à partir du 1er février 2027, d'après le tutoriel).

## Commandes utiles
- `npm install`, puis `npm run studio` : ouvre Remotion Studio.
- `npx remotion render src/index.ts Test-A-NuitDouce out/test-A.mp4` : rendu d'un clip.
- `.venv/bin/python transcribe.py public/vo-test.mp3 src/data/vo-test.words.json` : timings mot par mot avec whisperX.
