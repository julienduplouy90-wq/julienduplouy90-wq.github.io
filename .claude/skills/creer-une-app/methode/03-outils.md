# Étape 3 – Connecter les outils

**Objectif :** que tu puisses créer le dépôt, le site et la base de données toi-même,
sans que l'utilisateur ait à tout configurer à la main.

Connecte uniquement ce que le PRD demande. Pour chaque outil, explique en une phrase
à quoi il sert, puis guide l'utilisateur. Vérifie que la connexion fonctionne avant de
passer au suivant.

## GitHub (toujours)

À quoi il sert : la sauvegarde en ligne du code, et les pull requests.
1. Vérifie si GitHub CLI est installé (`gh --version`). Sinon, donne la commande
   d'installation adaptée à son système (ex. `brew install gh` sur Mac).
2. L'utilisateur lance `gh auth login` et suit les étapes dans son navigateur.
3. Vérifie avec `gh auth status`.
S'il n'a pas de compte GitHub, envoie-le sur github.com pour en créer un (gratuit).

## Netlify (toujours, sauf autre hébergeur choisi au PRD)

À quoi il sert : mettre l'app en ligne, et créer un lien de preview pour chaque pull request.
1. Compte gratuit sur netlify.com, connecté avec GitHub (le plus simple).
2. Connexion du serveur MCP de Netlify, dans un terminal :
   `claude mcp add --transport http netlify https://mcp.netlify.com/mcp`
3. Redémarre Claude Code si besoin, et vérifie que les outils Netlify sont disponibles.
Signale que l'offre gratuite fonctionne avec des crédits mensuels, et que c'est
largement suffisant pour démarrer.

## Supabase (seulement si le PRD prévoit des comptes ou une base de données)

À quoi il sert : la base de données et les comptes utilisateurs.
1. Compte gratuit sur supabase.com.
2. Connexion du serveur MCP de Supabase :
   `claude mcp add --transport http supabase https://mcp.supabase.com/mcp`
   (On peut limiter l'accès à un seul projet avec `?project_ref=...` dans l'URL.)
3. Vérifie que les outils Supabase sont disponibles.

## Alternatives

Si l'utilisateur préfère d'autres outils (Vercel, Cloudflare Pages, Firebase…), la méthode
reste la même. Vérifie leur documentation officielle pour la connexion à Claude Code.

## Les pièges à signaler

- Connecter des outils « au cas où » : chacun ajoute des coûts et de la configuration.
- Coller une clé ou un mot de passe dans le chat : jamais. Les connexions ci-dessus évitent ça.

## Fin de l'étape

Liste ce qui est connecté, mets à jour l'avancement.
