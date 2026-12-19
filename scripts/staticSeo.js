import { pageSeo, staticPaths, normalizePath } from '../src/seo/pages.js';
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
    transformIndexHtml(html, ctx) { return renderSeo(html, pageSeo(normalizePath(ctx.originalUrl?.split('?')[0] || ctx.path || '/')) || pageSeo('/')); },
    generateBundle: { order: 'post', handler(_options, bundle) {
      const shell = bundle['index.html'];
      if (!shell || shell.type !== 'asset') throw new Error('Document HTML Vite introuvable');
      for (const path of staticPaths.filter(p=>p !== '/')) this.emitFile({ type:'asset', fileName:`seo-pages${path}.html`, source:renderSeo(String(shell.source),pageSeo(path)) });
    } },
    configurePreviewServer(server) {
      server.middlewares.use((req,_res,next)=>{
        const path = normalizePath(req.url?.split('?')[0] || '/');
        if (path !== '/' && pageSeo(path)) req.url = `/seo-pages${path}.html`;
        next();
      });
    }
  };
}
