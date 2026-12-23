"""Écrit shorts/video-longue-depression.md : les heures des chapitres viennent des vraies durées des mp4 rendus.
python fiche_long.py"""
import json, subprocess
D = lambda c: 162.4 if c == "Long-1-Acte1" else float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"out/long/{c}.mp4"]))
C = ["Long-0-Accroche","Long-1-Acte1","Long-3-Acte2","Long-4-Acte3","Long-5-Acte4","Long-6-Fin"]
deb, t = {}, 0
for c in C: deb[c] = t; t += D(c)
S = lambda s, i: json.load(open(f"src/data/longdep-{s}.vo.json",encoding="utf-8"))["sentences"][i]["start"] + 2.5
f = lambda x: f"{int(x)//60}:{int(x)%60:02d}"
chap = [(0,"« Ça va ? »"),(deb[C[1]],"Acte 1 : « Ça va passer »"),(deb[C[1]]+S("acte1",12),"Le signe que presque tout le monde rate"),
 (deb[C[1]]+S("acte1",17),"Mauvaise passe ou dépression ?"),
 (deb[C[2]],"Acte 2 : « Le fond »"),(deb[C[2]]+S("acte2",12),"Ce qui se passe dans le cerveau"),
 (deb[C[3]],"Acte 3 : « Le premier pas »"),(deb[C[3]]+S("acte3",15),"Comment ça se soigne"),
 (deb[C[3]]+S("acte3",23),"L'envie vient après l'action"),(deb[C[4]],"Acte 4 : « Après »"),(deb[C[5]],"Si tu t'es reconnu")]
assert all(b[0]-a[0] >= 10 for a,b in zip(chap,chap[1:])), "YouTube exige 10 s par chapitre"
CH = "\n".join(f"{f(x)} {n}" for x,n in chap)
carte = open("src/long/Acte1.tsx",encoding="utf-8").read()
open("shorts/video-longue-depression.md","w",encoding="utf-8",newline="\n").write(f'''# Vidéo longue « Plume : un an de dépression »

Durée {f(t)}, 1920×1080, 30 i/s. Script : `shorts/script-video-longue-depression.md`. Code : `src/long/`.
Fichiers rendus (hors dépôt) : `livraison/video-longue-depression.mp4`, `livraison/miniature-long.png`, `livraison/short-long-*.mp4`.

## Titre (3 propositions « curiosité »)

1. **Dépression : pourquoi personne n'a rien vu (pas même lui)** — recommandé, il va avec la miniature
2. Il répondait « ça va ». Voici ce que son cerveau vivait vraiment
3. Le signe de la dépression que presque tout le monde rate

## Description

```
Plume répond « ça va » à tout le monde. Un jour, il ne répond plus. Pour comprendre, il faut revenir huit mois en arrière.

Un an avec Plume, 29 ans : les premiers signes, ce qui se passe dans le cerveau, la question qui change tout, et ce qui aide à aller mieux.

⏱️ CHAPITRES
{CH}

🤝 COLLABORATION RÉMUNÉRÉE AVEC CALLYOPE
Callyope développe une application pour améliorer le suivi en psychiatrie et cherche des personnes concernées pour la tester :
🗓️ du 4 au 9 janvier 2027 · 💻 20 minutes en visio
👤 18 à 65 ans, francophone, vivant avec une dépression, une schizophrénie ou un trouble bipolaire
🎁 carte-cadeau de 50 € · ✋ volontaire, tu peux arrêter à tout moment
👉 Inscription : https://form.hopestage.com/et64p3
L'application ne remplace pas ton médecin, ni ton psy.

🆘 BESOIN D'AIDE ?
Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112.

📚 SOURCES
• Assurance Maladie, symptômes de la dépression : https://www.ameli.fr/assure/sante/themes/depression-troubles-depressifs/symptomes-diagnostic-evolution
• Assurance Maladie, Mon soutien psy : https://www.ameli.fr/assure/remboursements/rembourse/remboursement-seance-psychologue-mon-soutien-psy
• Inserm, dossier Dépression : https://www.inserm.fr/dossier/depression/
• HAS, épisode dépressif caractérisé de l'adulte (2017) : https://www.has-sante.fr/jcms/c_1739917/fr/episode-depressif-caracterise-de-l-adulte-prise-en-charge-en-soins-de-premier-recours
• Circuits de la récompense : Keren et al., 2018, https://ajp.psychiatryonline.org/doi/10.1176/appi.ajp.2018.17101124 ; Ng et al., 2019, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6848107/
• Activation comportementale : Université d'Ottawa, https://www.uottawa.ca/campus-life/sites/g/files/bhrskd281/files/2021-08/lactivation_comportementale_fr.pdf
• Pour aller plus loin : Psycom, https://www.psycom.org ; Santé publique France, https://www.santepubliquefrance.fr

ℹ️ Plume est un personnage fictif. Cette vidéo informe, elle ne pose pas de diagnostic et ne remplace pas l'avis d'un professionnel de santé. Voix de synthèse, musique originale.

#dépression #santémentale #cerveau
```

## Commentaire épinglé

```
Quelle phrase t'a vraiment aidé, un jour où ça n'allait pas ? 👇

🤝 Collaboration rémunérée avec Callyope : pour tester l'application (20 min en visio, du 4 au 9 janvier, carte-cadeau de 50 €, volontaire) 👉 https://form.hopestage.com/et64p3

Si c'est trop lourd aujourd'hui : 3114, gratuit, 24h/24.
```

## Tags

```
dépression, symptômes dépression, signes de la dépression, dépression souriante, anhédonie, fatigue dépression, santé mentale, cerveau et dépression, aider un proche dépressif, mon soutien psy, psychologue remboursé, antidépresseur, rechute dépression, le cerveau expliqué, animation santé mentale
```

## Miniature

`miniature-long.png` (composition `Long-Miniature`, code dans `src/long/Miniature.tsx`) : le visage de Plume coupé en deux, moitié sourire sur papier clair, moitié éteinte sur fond nuit, et deux mots : « Juste fatigué ? ». Elle ne répète pas le titre 1, elle le complète.

## Réglages YouTube

- « Inclut une promotion payée » : **oui, par prudence** : la vidéo ne parle plus de Callyope, mais la description et le commentaire contiennent un lien rémunéré.
- « Contenu modifié ou synthétique » : **oui** (voix de synthèse).
- Pas conçue pour les enfants ; catégorie Éducation ; langue français.
- Écran de fin : les 9 dernières secondes laissent deux cadres vides (une vidéo, une playlist).
- Date conseillée : au plus tard le 28 décembre 2026, pour laisser le temps de s'inscrire au test (4 au 9 janvier 2027).
- Après le 9 janvier : retirer le passage Callyope de la description et du commentaire épinglé. La vidéo n'en parle pas, rien à y couper.

## 3 Shorts extraits (1080×1920)

À publier après la vidéo longue, avec elle en « vidéo associée ». Description commune :

```
Toute l'histoire de Plume est dans la vidéo longue, sur ma chaîne.
Info, pas un diagnostic. Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112.
Sources : Assurance Maladie, Inserm (liens complets sous la vidéo longue).
#dépression #santémentale #shorts
```

| Fichier | Moment | Titre |
|---|---|---|
| `short-long-accroche.mp4` | L'accroche, puis les deux grands signes | On peut être en dépression sans se sentir triste |
| `short-long-piege.mp4` | Le cercle « moins de monde, moins d'énergie » | Le piège de la dépression que personne ne voit de l'intérieur |
| `short-long-moyen.mp4` | Le retournement final | « Ça va ? » : la réponse la plus courageuse de sa vie |

## À vérifier avant de publier

- Le formulaire n'affiche ni les 50 €, ni la tranche d'âge 18-65 ans : à faire confirmer par Callyope.
- Prévenir Callyope que la mention est seulement en description et en commentaire épinglé, pas dans la vidéo.
- Une relecture par un professionnel de santé est conseillée.
''')
print(CH, f(t))
