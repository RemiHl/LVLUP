export function metaEntries(seo) {
  return [ ['name','robots',seo.robots || 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'], ['name','description',seo.description], ['property','og:type',seo.type], ['property','og:title',seo.title], ['property','og:description',seo.description], ['property','og:url',seo.canonical], ['name','twitter:card',seo.image ? 'summary_large_image' : 'summary'], ['name','twitter:title',seo.title], ['name','twitter:description',seo.description], ['property','og:image',seo.image], ['name','twitter:image',seo.image] ];
}
export function applySeo(seo, doc = document) {
  doc.title = seo.title;
  for (const [attr,key,value] of metaEntries(seo)) {
    const nodes = [...doc.head.querySelectorAll(`meta[${attr}="${key}"]`)];
    if (!value) { nodes.forEach(n=>n.remove()); continue; }
    const node = nodes.shift() || doc.createElement('meta');
    nodes.forEach(n=>n.remove());
    node.setAttribute(attr,key); node.setAttribute('content',value);
    if (!node.parentNode) doc.head.append(node);
  }
  const nodes = [...doc.head.querySelectorAll('link[rel="canonical"]')];
  const link = nodes.shift() || doc.createElement('link');
  nodes.forEach(n=>n.remove());
  link.rel = 'canonical'; link.href = seo.canonical;
  if (!link.parentNode) doc.head.append(link);
  if (seo.type !== 'article') doc.head.querySelectorAll('script[type="application/ld+json"]').forEach(n=>n.remove());
}
