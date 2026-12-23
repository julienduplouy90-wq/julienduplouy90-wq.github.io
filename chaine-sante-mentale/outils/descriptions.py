# Génère shorts/<slug>.md (script, sources, textes YouTube / Instagram / Facebook, Callyope, 3114).
# Usage (depuis chaine-sante-mentale/) : python3 outils/descriptions.py outils/data/serie4.py
# Le fichier de données définit une liste V de dict (voir outils/data/serie4.py pour le format).
import sys
exec(open(sys.argv[1], encoding="utf-8").read())
CALL_YT = "📣 Tu vis avec une dépression, une schizophrénie ou un trouble bipolaire, tu as entre 18 et 65 ans et tu parles français ? Callyope développe une application pour améliorer le suivi en psychiatrie et cherche des testeurs : 20 minutes en visio, du 4 au 9 janvier. Carte-cadeau de 50 € offerte. Participation volontaire, tu peux arrêter à tout moment. Lien d'inscription dans le commentaire épinglé et sur ma chaîne."
PIN_YT = """📣 APPEL À TESTEURS — Callyope

Tu vis avec une dépression, une schizophrénie ou un trouble bipolaire ? Tu as entre 18 et 65 ans et tu parles français ?

Callyope développe une application pour améliorer le suivi en psychiatrie et cherche des personnes pour la tester :
🗓️ du 4 au 9 janvier
💻 20 minutes en visio
📄 tu lis un court document, tu découvres l'application et tu dis ce qui te paraît clair ou difficile à utiliser
🎁 carte-cadeau de 50 € pour chaque participant
✋ participation volontaire, tu peux arrêter à tout moment

👉 Inscris-toi ici : form.hopestage.com/et64p3
(le lien est aussi sur ma chaîne)

Collaboration rémunérée avec Callyope."""
HELP = "Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112."


def viral(v):
    """Shorts « viral » : hooks A/B, partage ou enregistrement, 3114 ; Callyope sauf si callyope=False."""
    raw = [l.strip() for l in open(f"vo/{v['slug']}.txt", encoding="utf-8") if l.strip()]
    corps = "\n".join(f"{i+2}. {l}" for i, l in enumerate(raw[2:]))
    src = "\n".join(f"- {x}" for x in v["src"])
    bul = "\n".join(f"→ {b}" for b in v["bullets"])
    pub = v.get("callyope", True)
    c_yt = CALL_YT + "\n\n" if pub else ""
    c_fin = "Collaboration rémunérée avec Callyope.\n\n" if pub else ""
    pin = f"📌 {HELP}\n\n{v['q']}" + ("\n\n" + PIN_YT if pub else "")
    n = "YouTube : cocher « Inclut une promotion payée »." if pub else "Pas d'annonce Callyope sur ce sujet (suicide) : ne coche pas « Inclut une promotion payée »."
    md = f"""# Short « {v['label']} » — format viral, {v['format']}

Rendu : `Short-{v['comp']}A` et `Short-{v['comp']}B` → `out/short-{v['slug']}-a.mp4` et `-b.mp4`. Modèle : `src/short/viral.tsx`.

## Script (une phrase = un plan)
Hook A. {raw[0][2:].strip()}
Hook B. {raw[1][2:].strip()}
{corps}
↺ retour au hook

## Sources
{src}

## YouTube Shorts

**Titre** : `{v['title']}`
Alternatives : {v['alts']}

**Description**
```
{v['desc']}

{v['cta']}

{c_yt}Sources : {v['srcs']}
Cette vidéo informe, elle ne pose pas de diagnostic. Si tu te reconnais, parles-en à un médecin ou à quelqu'un de confiance.

{HELP}

{c_fin}{v['tags']} #shorts
```

**Commentaire épinglé**
```
{pin}
```

## Instagram Reels et Facebook

**Texte de couverture** : `{v['cover']}`
```
{v['title']}

{bul}

{v['close']}

{v['cta']}

{c_fin}Sources : {v['srcs']}. Info, pas un diagnostic.
{HELP}

{v['tags']}
```

## Avant publication
- {n}
- « Contenu modifié ou synthétique » : Oui (voix de synthèse).
- Test A/B : ne publie pas A et B le même jour. Compare « regardé / balayé » et le pourcentage moyen visionné.
"""
    open(f"shorts/{v['slug']}.md", "w", encoding="utf-8", newline="\n").write(md)
    print("ok", v["slug"])


for v in V:
    if v.get("viral"):
        viral(v)
        continue
    lines = [l.strip() for l in open(f"vo/{v['slug']}.txt", encoding="utf-8") if l.strip()]
    script = "\n".join(f"{i+1}. {l}" for i, l in enumerate(lines))
    src = "\n".join(f"- {s}" for s in v["src"])
    bul = "\n".join(f"→ {b}" for b in v["bullets"])
    tags_ig = v["tags"] + " #santementalefrance #reels"
    md = f"""# Short « {v['label']} » (sous-sujet {v.get('sub', 'dépression')}) — voix off + motion premium plein écran, version calme

Rendu : `Short-{v['comp']}` → `out/short-{v['slug']}.mp4` (1080×1920). Code : `src/short/{v['comp']}.tsx` (couche premium `src/short/premium.tsx`, icônes `src/short/depkit.tsx`). Voix : `vo/{v['slug']}.txt` → `public/vo-{v['slug']}.mp3` (edge-tts, Vivienne, +12 %).

## Script (une phrase = un plan)
{script}

Fin : « Et toi ? » puis carte « Parles-en à un médecin. », 3114, « Info, pas un diagnostic. »

## Sources
{src}

---

## YouTube Shorts

**Titre**
```
{v['title']}
```
Alternatives : {v['alts']}

**Description**
```
{v['desc']}

{v['q']} Dis-le en commentaire 👇

{CALL_YT}

Sources : {v['srcs']}
Cette vidéo informe, elle ne pose pas de diagnostic. Si tu te reconnais, parles-en à un médecin ou à quelqu'un de confiance.

{HELP}

Collaboration rémunérée avec Callyope.

{v['tags']} #shorts
```

**Commentaire épinglé**
```
{PIN_YT}
```

---

## Instagram Reels

**Texte de couverture** : `{v['cover']}`

**Légende**
```
{v['title']}

{bul}

{v['close']}

Envoie-le à quelqu'un qui a besoin de l'entendre 💬

📣 Tu vis avec une dépression, une schizophrénie ou un trouble bipolaire, tu as 18 à 65 ans et tu parles français ? Callyope cherche des testeurs pour son application de suivi en psychiatrie : 20 min en visio, du 4 au 9 janvier, carte-cadeau de 50 €. Volontaire, tu peux arrêter à tout moment. Inscription : lien en bio.

Sources : {v['srcs']}. Info, pas un diagnostic.
Besoin d'aide maintenant : 3114 (gratuit, 24h/24) · urgence : 15 ou 112.

{tags_ig}
```
À cocher : « Partenariat rémunéré » (Callyope) et l'étiquette IA (voix de synthèse).

**Premier commentaire (épinglé)**
```
{v['q']} 👇

📣 Dépression, schizophrénie ou trouble bipolaire, 18-65 ans ? Callyope cherche des testeurs : 20 min en visio du 4 au 9 janvier, carte-cadeau de 50 €. Le lien pour t'inscrire est dans ma bio.
```

---

## Facebook

**Titre** : `{v['title']}`

**Texte**
```
{v['desc']}

📣 Tu vis avec une dépression, une schizophrénie ou un trouble bipolaire, tu as entre 18 et 65 ans et tu parles français ? Callyope cherche des testeurs pour son application de suivi en psychiatrie : 20 minutes en visio, du 4 au 9 janvier, carte-cadeau de 50 €. Volontaire, tu peux arrêter à tout moment.
👉 https://form.hopestage.com/et64p3

Sources : {v['srcs']}. Cette vidéo informe, elle ne pose pas de diagnostic.
{HELP}

Collaboration rémunérée avec Callyope.
```
À activer : « Contenu de marque » (Callyope).

**Commentaire épinglé**
```
👉 Inscription au test Callyope (20 min en visio, du 4 au 9 janvier, carte-cadeau de 50 €) : https://form.hopestage.com/et64p3
```

## Avant publication
- YouTube : cocher « Inclut une promotion payée » et « Contenu modifié ou synthétique : Oui ».
- Le lien du formulaire doit être dans les liens de la chaîne (liens non cliquables dans les Shorts).
"""
    open(f"shorts/{v['slug']}.md", "w", encoding="utf-8", newline="\n").write(md)
    print("ok", v["slug"])
