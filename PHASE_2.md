# Phase 2 — RSS et images

Extraire dans un nouveau dossier, puis `npm install` et `npm run dev` (Node 20+).
Tester http://localhost:5173/api/rss (XML), http://localhost:5173/sitemap.xml (XML), puis accueil, recherche, soluces, sorties et résumés. Le sitemap conserve les URL canoniques de production. Les articles pré-rendus nécessitent toujours Vercel ; leur shell est encore récupéré depuis la production (limite héritée de la phase 1).

Le flux Jeuxvideo.com est récupéré côté serveur, sans AllOrigins. Un 502 indique un échec distant ; consulter le terminal. Les illustrations SVG locales originales remplacent les quatre références Bakiverse du code ; leurs chemins sont centralisés dans src/config/images.js. Les éventuelles URL enregistrées dans MongoDB ne sont pas modifiées. Les autres images externes existantes sont conservées.

Tests automatisés : `node --test tests/rss.test.js`. Syntaxe JS vérifiée. Installation/build Vite non vérifiés : dépendances indisponibles dans le cache et accès réseau indisponible dans cet environnement. Flux réel et déploiement Vercel non vérifiés. Ne pas déployer avant validation locale et sur une preview Vercel.
