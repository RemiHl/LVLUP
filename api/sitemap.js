const API_URL = 'https://lvlup-back.onrender.com/api/articles';
const SITE_ORIGIN = 'https://lvlup-eight.vercel.app';


export default async function handler(_req, res) {
  try {
    const response = await fetch(API_URL, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`API articles indisponible (${response.status})`);
    const articles = await response.json();

    const staticRoutes = [
      { path: '/', changefreq: 'weekly', priority: '1.0' },
      { path: '/lvlup-news', changefreq: 'weekly', priority: '0.8' },
      { path: '/about', changefreq: 'monthly', priority: '0.4' },
      { path: '/contact', changefreq: 'monthly', priority: '0.3' },
      { path: '/faq', changefreq: 'monthly', priority: '0.4' },
      { path: '/releases', changefreq: 'daily', priority: '0.7' },
      { path: '/resume', changefreq: 'weekly', priority: '0.6' }
    ];

    const urls = staticRoutes.map((route) => `
      <url>
        <loc>${SITE_ORIGIN}${route.path}</loc>
        <changefreq>${route.changefreq}</changefreq>
        <priority>${route.priority}</priority>
      </url>`);

    for (const article of articles) {
      if (!article?._id) continue;
      const lastmodValue = article.updatedAt || article.createdAt;
      const lastmod = lastmodValue && !Number.isNaN(Date.parse(lastmodValue))
        ? `<lastmod>${new Date(lastmodValue).toISOString()}</lastmod>`
        : '';
      urls.push(`
      <url>
        <loc>${SITE_ORIGIN}/news/${encodeURIComponent(article._id)}</loc>
        ${lastmod}
        <changefreq>yearly</changefreq>
        <priority>0.7</priority>
      </url>`);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}
      </urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    res.status(200).send(xml);
  } catch (error) {
    console.error('[LVLUP sitemap]', error);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).send('Sitemap temporairement indisponible.');
  }
}
