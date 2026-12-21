# Construit shorts/facebook-callyope.md (Reels Facebook, lien Callyope en tête). Lancer depuis chaine-sante-mentale/shorts/ : python3 ../outils/facebook_callyope.py
import re, datetime
ORDER = ["callyope","signes","cerveau","bipolaire-voix","manie","voix","hommes","ados","delire","lunatique","postpartum","saison","cannabis","sommeil","souriante","proche","antidep","aider","diagnostic","burnout","psy","negatifs","brouillard","traitement","bouger","danger","seniors"]
TOPIC = {"signes":"schizophrénie","voix":"schizophrénie","delire":"schizophrénie","cannabis":"schizophrénie","proche":"schizophrénie",
 "bipolaire-voix":"trouble bipolaire","manie":"trouble bipolaire","lunatique":"trouble bipolaire","sommeil":"trouble bipolaire","diagnostic":"trouble bipolaire","traitement":"trouble bipolaire","negatifs":"schizophrénie","danger":"schizophrénie"}
JOURS=['lun.','mar.','mer.','jeu.','ven.','sam.','dim.']
slots=[(datetime.date(2026,12,21),"18:30")]
d=datetime.date(2026,12,22)
while len(slots)<len(ORDER):
    for h in ("12:30","18:30"): slots.append((d,h))
    d+=datetime.timedelta(days=1)
LINK="https://form.hopestage.com/et64p3"
CTA=("📣 Tu as entre 18 et 65 ans, tu parles français et tu vis avec une dépression, une schizophrénie ou un trouble bipolaire ? "
     "Callyope cherche des volontaires pour tester son application de suivi en psychiatrie : 20 min en visio, du 4 au 9 janvier, carte-cadeau de 50 €.\n"
     f"👉 Je participe : {LINK}")
END=("Participation volontaire, tu peux arrêter à tout moment. Tu connais quelqu'un de concerné ? Partage-lui cette vidéo 🙏")
out=["# Reels Facebook — page « Julien Duplouy » : objectif inscriptions Callyope",
 "",
 "2 Reels par jour (12h30 et 18h30, heure de Paris), du 21/12 au 03/01 (les 6 derniers, ajoutés le 21/12, occupent le 01, le 02 et le 03/01 ; les 04 au 07/01 restent libres pour décaler). Le lien du formulaire est dans les 2 premières lignes (visible avant « Voir plus ») et dans le commentaire épinglé.",
 "Fichiers : dossier `Téléchargements/reels-le-cerveau-explique` (versions corrigées du 21/12).",
 "Déjà sur la page avant ce calendrier : short-depression (« Juste triste ? ») et short-schizophrenie (« Double personnalité ? »).",""]
for (slug,(day,h)) in zip(ORDER,slots):
    s=open(f"{slug}.md").read()
    fb=s[s.index("## Facebook"):]
    title=re.search(r"\*\*Titre\*\* : `([^`]*)`",fb).group(1)
    text=re.search(r"\*\*Texte\*\*\n```\n(.*?)\n```",fb,re.S).group(1)
    if slug=="callyope":
        new=text.replace("👉 Inscription :","👉 Je participe :")
        new=new.replace("\n\nSi tu traverses", f"\n\n{END}\n\nSi tu traverses")
        com=f"👉 Je participe au test Callyope : {LINK}\n18–65 ans, dépression, schizophrénie ou trouble bipolaire · 20 min en visio du 4 au 9 janvier · carte-cadeau de 50 €. Tu connais quelqu'un de concerné ? Identifie-le en commentaire 👇"
    else:
        body=text.split("\n\n📣")[0].strip()
        rest=text[text.index("Sources"):] if "Sources" in text else "Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112.\n\nCollaboration rémunérée avec Callyope."
        new=f"{CTA}\n\n{body}\n\n{END}\n\n{rest}"
        com=f"👉 Tu vis avec une dépression, une schizophrénie ou un trouble bipolaire (18–65 ans) ? Teste l'application Callyope : 20 min en visio du 4 au 9 janvier, carte-cadeau de 50 €. Inscription : {LINK}"
    assert LINK in new and "3114" in new and "Collaboration rémunérée" in new, slug
    out+=["---","",f"## {JOURS[day.weekday()]} {day:%d/%m} à {h} — short-{slug}.mp4",f"**Titre** : `{title}`","","**Texte**","```",new,"```","À activer : « Contenu de marque » / partenariat rémunéré avec Callyope.","","**Commentaire épinglé**","```",com,"```",""]
open("facebook-callyope.md","w").write("\n".join(out))
for slug,(day,h) in zip(ORDER,slots): print(f"{JOURS[day.weekday()]} {day:%d/%m} {h} {slug}")
