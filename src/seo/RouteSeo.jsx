import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pageSeo, normalizePath, SITE_ORIGIN, isPrivatePath } from './pages';
import { applySeo } from './metadata';

export default function RouteSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = normalizePath(pathname);
    const seo = pageSeo(path);
    if (seo) { applySeo(seo); return; }
    // Preserve the server-rendered article metadata on a direct visit.
    if (path.startsWith('/news/') && document.querySelector('meta[property="og:type"]')?.content === 'article' && document.querySelector('link[rel="canonical"]')?.href === SITE_ORIGIN + path) return;
    // Neutral metadata for routes outside this phase; never inherit the home canonical.
    applySeo({ title: 'LvlUp Eight', description: 'Actualités et découvertes jeux vidéo sur LvlUp Eight.', canonical: SITE_ORIGIN + path, type: 'website', robots: isPrivatePath(path) ? 'noindex, follow' : undefined });
  }, [pathname]);
  return null;
}
