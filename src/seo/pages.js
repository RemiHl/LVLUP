export const SITE_ORIGIN = 'https://lvlup-eight.vercel.app';
const pages = {
  '/': ['LvlUp Eight – Actualités et découvertes jeux vidéo', 'Retrouvez les dernières actualités gaming, les sorties à venir, les fiches de jeux et le résumé de la semaine sur LvlUp Eight.'],
  '/lvlup-news': ['Actualités jeux vidéo – LVLUP News | LvlUp Eight', 'Découvrez les articles de LvlUp Eight, les dernières annonces, les nouveautés et les événements marquants du jeu vidéo.'],
  '/resume': ['Explorer les jeux vidéo – Catalogue | LvlUp Eight', 'Explorez les jeux vidéo par genre, plateforme, année de sortie et note Metacritic. Retrouvez les fiches détaillées de vos jeux.'],
  '/releases': ['Sorties jeux vidéo à venir – Calendrier | LvlUp Eight', 'Découvrez le calendrier des prochaines sorties de jeux vidéo sur PC et consoles, et retrouvez les dates de lancement.'],
  '/about': ['À propos | LvlUp Eight', 'Découvrez le projet éditorial de LvlUp Eight, consacré à l’actualité et à la découverte des jeux vidéo.'],
  '/contact': ['Contact | LvlUp Eight', 'Contactez LvlUp Eight pour vos questions, suggestions et propositions de collaboration.'],
  '/faq': ['Questions fréquentes – FAQ | LvlUp Eight', 'Retrouvez les réponses aux questions fréquentes concernant LvlUp Eight et ses fonctionnalités.'],
  '/privacy-policy': ['Politique de confidentialité | LvlUp Eight', 'Consultez la politique de confidentialité de LvlUp Eight.'],
  '/terms': ['Conditions d’utilisation | LvlUp Eight', 'Consultez les conditions d’utilisation de LvlUp Eight.'],
};
export const staticPaths = Object.keys(pages);
export function normalizePath(path) { return path.replace(/\/+$/, '') || '/'; }
export function pageSeo(path) {
  path = normalizePath(path);
  if (!Object.hasOwn(pages, path)) return null;
  const [title, description] = pages[path];
  return { title, description, canonical: SITE_ORIGIN + path, type: 'website' };
}
export function articleSeo(path, article, plainText) {
  return { title: `${article.title || 'Article gaming'} | LVLUP`, description: (plainText || `Retrouvez cet article gaming sur LVLUP : ${article.title || ''}`).slice(0,160), canonical: SITE_ORIGIN + normalizePath(path), type: 'article', image: article.imageUrl || '' };
}

export function isPrivatePath(path) {
  return ['/admin', '/admin-login', '/search'].includes(normalizePath(path).toLowerCase());
}
