import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { staticSeo } from '../scripts/staticSeo.js';
import { pageSeo, isPrivatePath } from '../src/seo/pages.js';
import { metaEntries } from '../src/seo/metadata.js';
import sitemap from '../api/sitemap.js';
const read = p => readFileSync(new URL('../'+p, import.meta.url),'utf8');
const shell = read('index.html');
test('private documents noindex, public robots restored',()=>{
 const files=[]; staticSeo().generateBundle.handler.call({emitFile:f=>files.push(f)}, {}, {'index.html':{type:'asset',source:shell}});
 for(const path of ['/admin','/admin-login','/search']) {
  assert.ok(isPrivatePath(path+'/')); const html=files.find(f=>f.fileName===`seo-private${path}.html`).source;
  assert.match(html,/name="robots" content="noindex, follow"/);
  assert.equal((html.match(/name="robots"/g)||[]).length,1);
 }
 assert.match(metaEntries(pageSeo('/resume')).find(x=>x[1]==='robots')[2],/^index,follow/);
 assert.match(staticSeo().transformIndexHtml(shell,{originalUrl:'/search?q=test'}),/name="robots" content="noindex, follow"/);
});
test('Vercel routing preserves valid pages and uses 404 fallback',()=>{
 const routes=JSON.parse(read('vercel.json')).routes;
 const match=path=>routes.find(r=>r.src&&new RegExp('^'+r.src+'$').test(path));
 for(const path of ['/admin','/admin-login','/search','/ADMIN/']) assert.equal(match(path).headers['X-Robots-Tag'],'noindex, follow');
 assert.equal(match('/resume/123').dest,'/index.html');
 assert.equal(match('/news/0123456789abcdef01234567/').dest,'/api/news?id=$1');
 assert.equal(match('/resume').dest,'/seo-pages/$1.html');
 assert.equal(match('/inconnue').status,404);
 assert.equal(match('/news/invalide').status,404);
 assert.match(read('public/404.html'),/noindex, follow/);
 assert.match(read('public/robots.txt'),/Allow: \//);
});
test('sitemap filters invalid, duplicate and weekly IDs without additional fetch',async()=>{
 const original=globalThis.fetch; let calls=0; const id='0123456789abcdef01234567';
 globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>[{_id:id,type:'news',updatedAt:'2026-12-19'},{_id:id.toUpperCase()},{_id:'bad'},{_id:'1123456789abcdef01234567',type:'weekly'}]}};
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},send(v){this.body=v}};
 try {await sitemap({},res);assert.equal(calls,1);assert.equal(res.code,200);assert.equal((res.body.match(/<loc>/g)||[]).length,8);assert.ok(res.body.includes('/news/'+id));assert.ok(!res.body.includes('/admin'));assert.ok(!res.body.includes('1123456789abcdef01234567'));} finally {globalThis.fetch=original;}
});
