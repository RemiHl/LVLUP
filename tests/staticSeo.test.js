import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageSeo, staticPaths, articleSeo } from '../src/seo/pages.js';
import { renderSeo, staticSeo } from '../scripts/staticSeo.js';
const shell = readFileSync(new URL('../index.html', import.meta.url),'utf8');
test('all public static pages have unique metadata and one canonical',()=>{
  const titles = new Set(), descriptions = new Set();
  for(const path of staticPaths){
    const seo = pageSeo(path), html = renderSeo(shell,seo);
    titles.add(seo.title); descriptions.add(seo.description);
    assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
    assert.ok(html.includes(`href="${seo.canonical}"`));
    assert.ok(html.includes(`property="og:url" content="${seo.canonical}"`));
    assert.ok(html.includes('<div id="root"></div>'));
  }
  assert.equal(titles.size,staticPaths.length); assert.equal(descriptions.size,staticPaths.length);
});
test('build hook emits eight static pages with compiled asset references intact',()=>{
  const emitted=[]; const compiled=shell.replace('/src/main.jsx','/assets/main-test.js');
  staticSeo().generateBundle.handler.call({emitFile:f=>emitted.push(f)}, {}, {'index.html':{type:'asset',source:compiled}});
  assert.equal(emitted.filter(f=>f.fileName.startsWith('seo-pages/')).length,8);
  assert.equal(emitted.filter(f=>f.fileName.startsWith('seo-private/')).length,3);
  for(const file of emitted.filter(f=>f.fileName.startsWith('seo-pages/'))){assert.ok(file.source.includes('/assets/main-test.js'));assert.ok(file.source.includes(pageSeo(file.fileName.replace('seo-pages','').replace('.html','')).canonical));}
});
test('dev metadata uses requested path and ignores query string',()=>{
  const html=staticSeo().transformIndexHtml(shell,{originalUrl:'/resume?search=test'});
  assert.ok(html.includes('href="https://lvlup-eight.vercel.app/resume"'));
  assert.equal(pageSeo('/admin'),null); assert.equal(pageSeo('/resume/123'),null);
});
test('article metadata uses existing article data and escapes HTML',()=>{
  const seo=articleSeo('/news/123',{title:'A & B <test>',imageUrl:'https://example.com/image.png'},'Description');
  const html=renderSeo(shell,seo); assert.ok(html.includes('A &amp; B &lt;test&gt;')); assert.ok(html.includes('property="og:type" content="article"'));
});
