# LVLUP — Phase 1 SEO technique

Cette archive contient le front-end LVLUP avec les premiers changements SEO. Le back-end Express/MongoDB n'a pas été modifié : les routes existantes `/api/articles` et `/api/articles/:id` sont réutilisées.

## Modifications

- `index.html` : titre et description d'accueil clarifiés, canonical, robots, Open Graph et Twitter Cards.
- `public/robots.txt` : autorise l'exploration et déclare le sitemap public.
- `vercel.json` : réécrit `/news/:id` vers une fonction de pré-rendu et `/sitemap.xml` vers une fonction de sitemap, puis conserve le fallback SPA existant.
- `api/news/[id].js` : renvoie une version HTML pré-rendue d'un article avec H1, contenu, canonical, métadonnées sociales et données structurées Schema.org `Article`. Le bundle React reste chargé et conserve le fonctionnement client existant.
- `api/sitemap.js` : génère le sitemap depuis les articles du back-end et les pages publiques retenues.

## Déploiement

1. Remplacer le contenu du dossier front `main` par le contenu de cette archive (ou recopier les fichiers modifiés en conservant le reste du projet).
2. Ne pas modifier le projet `back` pour cette phase.
3. Déployer le front sur Vercel comme auparavant.
4. Après déploiement, vérifier :
   - `https://lvlup-eight.vercel.app/robots.txt`
   - `https://lvlup-eight.vercel.app/sitemap.xml`
   - une URL réelle d'article `https://lvlup-eight.vercel.app/news/ID_MONGODB`
5. Dans le code source HTML de l'URL d'un article (Afficher le code source de la page, pas seulement l'inspecteur DOM), vérifier que le titre, la description, le H1 et le texte de l'article sont présents avant l'exécution de React.
6. Soumettre `https://lvlup-eight.vercel.app/sitemap.xml` dans Google Search Console.

## Tests effectués ici

- Vérification syntaxique Node.js des deux fonctions Vercel.
- Test simulé de la réponse HTML pré-rendue d'un article et de ses métadonnées JSON-LD.
- Test simulé de la génération du sitemap.

Le build Vite complet n'a pas pu être exécuté dans cet environnement : l'installation `npm ci` a dépassé le délai disponible. Le déploiement Vercel réel reste donc à valider avant de demander une nouvelle indexation.

## Points de vigilance

- Le pré-rendu ciblé concerne les articles `/news/:id`. Les autres pages restent servies par l'application React habituelle à ce stade.
- Le domaine canonique est actuellement `https://lvlup-eight.vercel.app`, conformément au domaine de production communiqué. Si un nom de domaine personnalisé est utilisé, il faudra remplacer cette origine dans `index.html`, `api/news/[id].js`, `api/sitemap.js` et `public/robots.txt`.
- Les articles sont toujours chargés par React comme auparavant. La version HTML pré-rendue sert aux robots et aux aperçus qui lisent le HTML initial.
- Aucun article ni aucune donnée MongoDB n'est modifié.
