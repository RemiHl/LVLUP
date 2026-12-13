import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/rss.js';
function response(){return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},send(v){this.body=v;return this}}}
test('RSS: erreur distante, succès, cache et méthode', async () => {
 const original=globalThis.fetch;
 try {
 globalThis.fetch=async()=>new Response('error',{status:503});
 let res=response(); await handler({method:'GET'},res); assert.equal(res.code,502);
 globalThis.fetch=async()=>new Response('<html>error</html>');
 res=response(); await handler({method:'GET'},res); assert.equal(res.code,502);
 const xml='<rss version="2.0"><channel><item><title>Test</title></item></channel></rss>';
 globalThis.fetch=async(url)=>{assert.equal(url,'https://www.jeuxvideo.com/rss/rss.xml');return new Response(xml)};
 res=response(); await handler({method:'GET'},res); assert.equal(res.code,200);assert.equal(res.body,xml);
 globalThis.fetch=async()=>{throw Error('cache expected')};
 res=response();await handler({method:'GET'},res);assert.equal(res.body,xml);
 res=response();await handler({method:'POST'},res);assert.equal(res.code,405);
 } finally {globalThis.fetch=original}
});
