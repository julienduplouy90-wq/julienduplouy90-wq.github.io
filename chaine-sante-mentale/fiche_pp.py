"""Écrit shorts/video-longue-postpartum.md : les heures des chapitres viennent des vraies durées des mp4 rendus.
python fiche_pp.py"""
import json, subprocess
D = lambda c: float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"out/long/{c}.mp4"]))
C = ["Pp-0-Accroche","Pp-1-Acte1","Pp-2-Acte2","Pp-3-Acte3","Pp-4-Acte4","Pp-5-Fin"]
deb, t = {}, 0
for c in C: deb[c] = t; t += D(c)
S = lambda s, i: json.load(open(f"src/data/pp-{s}.vo.json",encoding="utf-8"))["sentences"][i]["start"] + 2.5
f = lambda x: f"{int(x)//60}:{int(x)%60:02d}"
chap = [(0,"3 h 13 du matin, un SMS"),(deb[C[1]],"Acte 1 : le petit nuage"),(deb[C[1]]+S("acte1",4),"Le baby blues"),
 (deb[C[1]]+S("acte1",19),"Les pensées qu'elle n'ose pas dire"),
 (deb[C[2]],"Acte 2 : la règle des deux semaines"),(deb[C[2]]+S("acte2",6),"Le premier sourire"),
 (deb[C[2]]+S("acte2",12),"Les signes de la dépression post-partum"),(deb[C[2]]+S("acte2",18),"Pourquoi après la naissance ?"),
 (deb[C[3]],"Acte 3 : « Et vous, ça va ? »"),(deb[C[3]]+S("acte3",12),"L'entretien postnatal précoce"),
 (deb[C[3]]+S("acte3",15),"La question qui a tout changé"),
 (deb[C[4]],"Acte 4 : le premier anniversaire"),(deb[C[5]],"Si c'est toi, ou quelqu'un que tu aimes")]
assert all(b[0]-a[0] >= 10 for a,b in zip(chap,chap[1:])), "YouTube exige 10 s par chapitre"
CH = "\n".join(f"{f(x)} {n}" for x,n in chap)
AIDE = "Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112."
SRC = """• Santé publique France, Enquête nationale périnatale 2021, dépression et anxiété à deux mois post-partum : https://www.santepubliquefrance.fr/sante-mentale/depression-et-anxiete/article/prevalence-de-la-depression-de-lanxiete-et-des-idees-suicidaires-a-deux-mois-postpartum-donnees-de
• Sante.fr, le suivi médical après l'accouchement (entretien postnatal précoce) : https://www.sante.fr/le-suivi-medical-apres-laccouchement
• Sante.fr, le baby blues et la dépression post-partum : https://www.sante.fr/le-baby-blues-et-la-depression-post-partum"""
def short(titre, accroche, tags):
    return f"""**Titre :** {titre}

```
{accroche}

La vidéo complète sur l'histoire de Clara est sur la chaîne.

🆘 {AIDE}

📚 Sources : Santé publique France (Enquête nationale périnatale 2021), Sante.fr.
ℹ️ Clara est un personnage fictif. Info, pas un diagnostic.

{tags}
```"""
open("shorts/video-longue-postpartum.md","w",encoding="utf-8",newline="\n").write(f'''# Vidéo longue « La dépression post-partum : l'histoire de Clara »

Durée {f(t)}, 1920×1080, 30 i/s. Script : `shorts/script-video-longue-postpartum.md`. Code : `src/pp/`.
Fichiers rendus (hors dépôt) : `livraison/video-longue-postpartum.mp4`, `livraison/miniature-postpartum.png`, `livraison/short-pp-*.mp4`.

## Titre (3 propositions)

1. **Tout le monde lui disait d'être heureuse. Elle était en dépression.** (recommandé, il va avec la miniature « Heureuse ? »)
2. Baby blues ou dépression ? La règle que personne ne t'explique
3. Elle a menti à 3 h du matin (dépression post-partum)

## Description

```
3 h 13 du matin. Clara écrit « Je n'en peux plus ». Elle efface. Elle envoie : « On est trop heureux ❤️ ». Clara n'est pas une mauvaise mère. Elle fait une dépression post-partum, comme près d'une maman sur six.

Baby blues ou dépression ? La règle des deux semaines, les signes qu'on ne voit pas (dont le premier sourire qui ne fait rien ressentir), pourquoi ça arrive, et la seule question qui a vraiment aidé Clara.

⏱️ CHAPITRES
{CH}

🆘 BESOIN D'AIDE ?
{AIDE}
Après une naissance, tu peux en parler à ta sage-femme, ton médecin ou la PMI. L'entretien postnatal précoce (entre la 4e et la 8e semaine) est fait pour ça.

📚 SOURCES
{SRC}

ℹ️ Clara est un personnage fictif. Cette vidéo informe, elle ne pose pas de diagnostic et ne remplace pas l'avis d'un professionnel de santé. Voix de synthèse, musique originale.

#dépressionpostpartum #babyblues #santémentale
```

## Tags

dépression post-partum, baby blues, dépression après accouchement, maternité, jeune maman, santé mentale, entretien postnatal précoce, PMI, sage-femme, dépression, post partum, devenir parent, charge mentale, culpabilité maternelle

## Réglages YouTube

- Public : pas « conçue pour les enfants ». Catégorie : Éducation. Langue : français.
- Contenu modifié ou synthétique : Oui (voix de synthèse).
- Écran de fin (les 20 dernières secondes) : la vidéo de Tom et la vidéo de Plume dans les deux cadres vides, plus « S'abonner ».
- Pas de promotion payante.

## Les 3 Shorts (mini-histoires, hooks A et B)

Fichiers : `livraison/short-pp-message-a.mp4` / `-b`, `short-pp-sourire-a.mp4` / `-b`, `short-pp-question-a.mp4` / `-b`. Publier d'abord le A ; le B sert de test si le A décroche tôt.

### Short 1 · Le message de 3 h du matin

{short("Elle a répondu « on est trop heureux ». C'était faux. #shorts", "Trois heures du matin. Un SMS. Elle tape la vérité… puis elle l'efface. Pourquoi tant de jeunes mamans font pareil ?", "#dépressionpostpartum #maternité #santémentale")}

### Short 2 · Le premier sourire

{short("Son bébé lui a souri pour la première fois. Elle n'a rien ressenti. #shorts", "Le premier sourire de son bébé. Le moment que tout le monde attend. Et Clara… rien. Ce n'est pas un manque d'amour.", "#babyblues #dépressionpostpartum #santémentale")}

### Short 3 · La question que personne ne pose

{short("En 7 semaines, personne ne lui avait posé cette question #shorts", "Il fait ses nuits ? Il pèse combien ? Toutes les questions étaient pour le bébé. Jusqu'à celle-ci.", "#jeunemaman #dépressionpostpartum #santémentale")}
''')
print("écrit, durée", f(t))
