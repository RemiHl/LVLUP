import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import rss from './api/rss.js'
import sitemap from './api/sitemap.js'
import { staticSeo } from './scripts/staticSeo.js'

function localApi() {
  function configure(server) {
    server.middlewares.use((req, res, next) => {
      const path = req.url?.split('?')[0];
      const handler = path === '/api/rss' ? rss : path === '/sitemap.xml' || path === '/api/sitemap' ? sitemap : null;
      if (!handler) return next();
      res.status = (code) => { res.statusCode = code; return res; };
      res.send = (body) => res.end(body);
      Promise.resolve(handler(req, res)).catch((error) => {
        console.error(error);
        if (!res.headersSent) res.statusCode = 500;
        res.end();
      });
    });
  }
  return { name: 'lvlup-local-api', configureServer: configure, configurePreviewServer: configure };
}

export default defineConfig({
  server: { proxy: { '^/api/(admin|rawg|articles)(/|$)': {target:'http://localhost:5000',changeOrigin:true} } },
  preview: { proxy: { '^/api/(admin|rawg|articles)(/|$)': {target:'http://localhost:5000',changeOrigin:true} } },
  plugins: [react(), localApi(), staticSeo()],
  build: { minify: 'esbuild' },
})
