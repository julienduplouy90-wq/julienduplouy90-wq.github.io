---
name: video-produit
description: >-
  Use when someone wants a promo, teaser, launch or demo video for a product,
  app or site made from code as motion graphics with no camera, or wants to
  rebuild a trending reel around their own video. Triggers: « vidéo promo »,
  « vidéo produit », « fais une vidéo pour mon appli », « refais cette
  tendance », « motion design », direction document, script.md, product-video.
---

# Vidéo produit à partir de code

Les mots d'abord, l'image ensuite : on ne construit rien tant que le texte n'est pas approuvé, et on ne lance le rendu final qu'après un brouillon validé.

Tout se passe dans `product-video/`. Commencer par lire `product-video/CONTEXT.md` (étapes, commandes, vérifications) et `product-video/references/regles.md` ; ces règles passent avant celles des skills d'origine, notamment pour le son.

## 1. Le document de réalisation

L'utilisateur en a déjà un (Codex, ChatGPT) : l'enregistrer dans `output/<video>/script.md` et passer à l'étape 2.

Sinon, demander en **un seul message** ce qui manque : produit et site, la chose à retenir, le public, l'action attendue, format, durée, voix ou non, référence de style. Lire d'abord le site et les notes en mémoire pour ne pas redemander ce qui est connu. Puis écrire `script.md` :

1. Public, format, durée.
2. Le texte complet, en phrases courtes (voix off, ou textes à l'écran s'il n'y a pas de voix).
3. Le storyboard, scène par scène : temps, émotion, phrase dite, ce qui bouge, texte à l'écran.
4. Le rythme : où arrive chaque nouveauté, où ralentir.
5. La liste de chaque affirmation et de chaque chiffre, avec sa source. Ce qui n'a pas de source est retiré ou marqué [à confirmer].

Montrer ce texte et attendre l'accord. Garder les versions : `script-v1.md`, `script-v2.md`…

## 2. Construire

Lire le skill `explainer-high-energy` pour la méthode (page `seek(t)`, transitions portées par une forme, rythme calé sur la musique). Partir de `kit/depart.html` et de `kit/render.mjs`, pas de zéro.

- Mesurer le tempo de la musique (`librosa`) et caler son moment fort sur la scène forte.
- Images du produit : vraies captures et vrais films.
- Livrer une page autonome : polices, images et sons en base64.

Planche, corrections, brouillon, puis **s'arrêter** et envoyer le brouillon et la page. Dire ce qui est un exemple, d'où vient la musique, et que le son a été mesuré mais pas écouté.

## 3. Retours, puis final

Demander toutes les remarques en un message, avec les secondes. Refaire un brouillon à chaque tour. Rendu final seulement après un accord clair ; annoncer qu'il est long (16 fois plus d'images à calculer que le brouillon).

Voix off : une seule prise, découpée aux pauses, musique baissée dessous. Par défaut, proposer la voix de l'utilisateur ; ElevenLabs demande une clé et un abonnement payant pour un usage commercial.

## 4. Refaire une tendance autour de sa vidéo

1. Skill `watch` sur le lien (moteur `local` ; le moteur `gemini` envoie la vidéo à Google, donc seulement avec accord). En session cloud, installer d'abord `pip install yt-dlp`. Un compte privé ne se télécharge pas : demander le fichier.
2. Décrire seconde par seconde : mise en page, panneaux, mouvements, textes, sons. Lister ce qu'il faut pour reconstruire.
3. Reconstruire **l'idée** en une page HTML autour de la vidéo de l'utilisateur, avec ses couleurs et ses mots. Jamais les images, la musique ni le dessin exact d'un autre.
4. Ranger l'effet dans `kit/` sous forme réutilisable.

## Erreurs fréquentes

| Erreur | À faire |
|---|---|
| Images pas décodées au moment de la capture | `await img.decode()` avant de définir `window.seek` |
| Première image vide ou en désordre | La première image sert de vignette : l'accroche y est déjà lisible |
| Chiffres différents d'une scène à l'autre | Un seul potager, projet ou client d'exemple dans toute la vidéo |
| Texte sous les boutons du téléphone | Respecter la zone sûre de `regles.md` |
| Vidéo finie perdue | `output/` n'est pas dans git : envoyer les fichiers dans la conversation |

Sources : guide « Make a product promo video from code » de QX AI (qx-ai.space/skills/product-video) ; `explainer-high-energy` de Bart et `watch` de bradautomates, licence MIT.
