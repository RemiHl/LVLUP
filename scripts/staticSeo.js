import { pageSeo, staticPaths, normalizePath, isPrivatePath } from '../src/seo/pages.js';
import { readFileSync } from 'node:fs';
import { metaEntries } from '../src/seo/metadata.js';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderSeo(html, seo) {
  html = html.replace(/<title>[^<]*<\/title>/i, () => `<title>${escape(seo.title)}</title>`);
  html = html.replace(/<link\s+rel="canonical"[^>]*>/i, () => `<link rel="canonical" href="${escape(seo.canonical)}" />`);
  for (const [attr,key,value] of metaEntries(seo)) {
    const pattern = new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`, 'i');
    const tag = value ? `<meta ${attr}="${key}" content="${escape(value)}" />` : '';
    html = pattern.test(html) ? html.replace(pattern, () => tag) : tag ? html.replace('</head>', () => `    ${tag}\n  </head>`) : html;
  }
  return html;
}
export function staticSeo() {
  return {
    name: 'lvlup-static-seo',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      const path = normalizePath(ctx.originalUrl?.split('?')[0] || ctx.path || '/');
      const seo = pageSeo(path) || pageSeo('/');
      return renderSeo(html, isPrivatePath(path) ? { ...seo, robots: 'noindex, follow' } : seo);
    },
    generateBundle: { order: 'post', handler(_options, bundle) {
      const shell = bundle['index.html'];
      if (!shell || shell.type !== 'asset') throw new Error('Document HTML Vite introuvable');
      for (const path of staticPaths.filter(p=>p !== '/')) this.emitFile({ type:'asset', fileName:`seo-pages${path}.html`, source:renderSeo(String(shell.source),pageSeo(path)) });
      for (const path of ['/admin', '/admin-login', '/search']) this.emitFile({ type:'asset', fileName:`seo-private${path}.html`, source:renderSeo(String(shell.source), { ...pageSeo('/'), robots:'noindex, follow', canonical:pageSeo('/').canonical.replace(/\/$/, '') + path }) });
    } },
    configurePreviewServer(server) {
      server.middlewares.use((req,_res,next)=>{
        const path = normalizePath(req.url?.split('?')[0] || '/');
        if (isPrivatePath(path)) {
          _res.setHeader('X-Robots-Tag', 'noindex, follow');
          req.url = `/seo-private${path.toLowerCase()}.html`;
          return next();
        }
        if (req.headers?.accept?.includes('text/html') && !pageSeo(path.toLowerCase()) && !/^\/(?:resume\/[^/]+|news\/[a-f0-9]{24})$/i.test(path) && !path.startsWith('/api/') && !/\.[^/]+$/.test(path)) {
          _res.statusCode = 404;
          _res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return _res.end(readFileSync(new URL('../public/404.html', import.meta.url)));
        }
        if (path !== '/' && pageSeo(path)) req.url = `/seo-pages${path}.html`;
        next();
      });
    }
  };
}
