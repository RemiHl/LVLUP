const API_BASE = 'https://lvlup-back.onrender.com/api/articles';
const SITE_ORIGIN = 'https://lvlup-eight.vercel.app';

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function toPlainText(html = '') {
  return String(html)
    .replace(/<(script|style|iframe|object|svg)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|h[1-6]|li|blockquote|div)>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function safeArticleMarkup(html = '') {
  return escapeHtml(toPlainText(html));
}

function replaceMeta(html, name, content, attribute = 'name') {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${escapedName}["'][^>]*>`, 'i');
  const tag = `<meta ${attribute}="${escapeHtml(name)}" content="${escapeHtml(content)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function replaceCanonical(html, url) {
  const tag = `<link rel="canonical" href="${escapeHtml(url)}" />`;
  const pattern = /<link\s+rel=["']canonical["'][^>]*>/i;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function replaceTitle(html, title) {
  const tag = `<title>${escapeHtml(title)}</title>`;
  return /<title>[^<]*<\/title>/i.test(html)
    ? html.replace(/<title>[^<]*<\/title>/i, tag)
    : html.replace('</head>', `    ${tag}\n  </head>`);
}

export default async function handler(req, res) {
  const id = req.query?.id;
  if (!id || !/^[a-f\d]{24}$/i.test(id)) {
    res.status(404).send('Article introuvable');
    return;
  }

  try {
    const [shellResponse, articleResponse] = await Promise.all([
      fetch(`${SITE_ORIGIN}/`, { headers: { 'User-Agent': 'LVLUP-SEO-Prerender/1.0' } }),
      fetch(`${API_BASE}/${encodeURIComponent(id)}`, { headers: { 'Accept': 'application/json' } })
    ]);

    if (!shellResponse.ok) throw new Error(`Impossible de charger le document principal (${shellResponse.status})`);
    if (articleResponse.status === 404) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).send('Article introuvable');
      return;
    }
    if (!articleResponse.ok) throw new Error(`API articles indisponible (${articleResponse.status})`);

    const article = await articleResponse.json();
    const shell = await shellResponse.text();
    const title = `${article.title || 'Article gaming'} | LVLUP`;
    const canonical = `${SITE_ORIGIN}/news/${encodeURIComponent(id)}`;
    const plainText = toPlainText(article.content || '');
    const description = (plainText || `Retrouvez cet article gaming sur LVLUP : ${article.title || ''}`)
      .slice(0, 160);
    const published = article.createdAt && !Number.isNaN(Date.parse(article.createdAt))
      ? new Date(article.createdAt).toISOString()
      : new Date().toISOString();
    const imageUrl = article.imageUrl || '';
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title || 'Article gaming',
      description,
      datePublished: published,
      dateModified: article.updatedAt && !Number.isNaN(Date.parse(article.updatedAt))
        ? new Date(article.updatedAt).toISOString()
        : published,
      mainEntityOfPage: canonical,
      publisher: { '@type': 'Organization', name: 'LVLUP', url: SITE_ORIGIN },
      ...(imageUrl ? { image: [imageUrl] } : {})
    };

    let html = replaceTitle(shell, title);
    html = replaceMeta(html, 'description', description);
    html = replaceMeta(html, 'robots', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
    html = replaceMeta(html, 'og:type', 'article', 'property');
    html = replaceMeta(html, 'og:title', title, 'property');
    html = replaceMeta(html, 'og:description', description, 'property');
    html = replaceMeta(html, 'og:url', canonical, 'property');
    html = replaceMeta(html, 'og:site_name', 'LVLUP', 'property');
    if (imageUrl) html = replaceMeta(html, 'og:image', imageUrl, 'property');
    html = replaceMeta(html, 'twitter:card', imageUrl ? 'summary_large_image' : 'summary');
    html = replaceMeta(html, 'twitter:title', title);
    html = replaceMeta(html, 'twitter:description', description);
    if (imageUrl) html = replaceMeta(html, 'twitter:image', imageUrl);
    html = replaceCanonical(html, canonical);
    html = html.replace('</head>', `    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>\n  </head>`);

    const dateMarkup = article.createdAt
      ? `<time datetime="${escapeHtml(published)}">Publié le ${new Date(published).toLocaleDateString('fr-FR')}</time>`
      : '';
    const imageMarkup = imageUrl
      ? `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(article.title || '')}" />`
      : '';
    const contentMarkup = safeArticleMarkup(article.content || '');
    const prerenderedArticle = `<article class="news-article-page"><header><h1>${escapeHtml(article.title || 'Article gaming')}</h1>${dateMarkup}</header>${imageMarkup}<div>${contentMarkup}</div></article>`;
    html = html.replace('<div id="root"></div>', `<div id="root">${prerenderedArticle}</div>`);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', article.type === 'weekly' ? 'no-store' : 'public, s-maxage=300, stale-while-revalidate=3600');
    res.status(200).send(html);
  } catch (error) {
    console.error('[LVLUP prerender article]', error);
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).send('Le contenu est temporairement indisponible.');
  }
}
