# Règles du projet « Quelle serre ? »

Lire `PRD.md` avant toute modification. Avancement dans `docs/AVANCEMENT.md`, idées hors cadre dans `docs/BACKLOG.md`.

- HTML, CSS, JavaScript sans build ni dépendance. Pas de compte, pas de base de données.
- `data.js` : types de serres, notes, prix, sources. `moteur.js` : calculs purs, sans page. `dessin.js` : dessin à l'échelle. `app.js` : la page.
- Tout chiffre ajouté à `data.js` porte une source de `SOURCES`, sinon la page le dit « estimation ». Mettre à jour `RELEVE` quand les prix sont revus.
- Le classement ne dépend jamais d'une rémunération.
- Après un changement dans `data.js` ou `moteur.js` : `node --test choix-serre/moteur.test.js`.
- Garder `noindex` tant que l'app n'a pas de vrai domaine. Mise en ligne seulement avec l'accord de l'utilisateur.
- Pas d'`alert`, `confirm` ni téléchargement direct (bloqués dans l'aperçu artifact).
