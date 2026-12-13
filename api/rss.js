const FEED_URL = 'https://www.jeuxvideo.com/rss/rss.xml';
let cached = null;
let pending = null;

async function loadFeed() {
  const response = await fetch(FEED_URL, {
    headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'User-Agent': 'LVLUP RSS Reader/1.0' },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(`RSS HTTP ${response.status}`);
  const xml = await response.text();
  if (!/<rss(?:\s|>)/i.test(xml) || !/<channel(?:\s|>)/i.test(xml)) throw new Error('Flux RSS invalide');
  cached = { xml, time: Date.now() };
  return xml;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('Méthode non autorisée');
  }
  try {
    let xml;
    if (cached && Date.now() - cached.time < 300000) xml = cached.xml;
    else {
      pending ??= loadFeed().finally(() => { pending = null; });
      try { xml = await pending; }
      catch (error) {
        if (!cached || Date.now() - cached.time > 3600000) throw error;
        xml = cached.xml;
      }
    }
    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(xml);
  } catch (error) {
    console.error('[LVLUP RSS]', error);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).send('Flux RSS temporairement indisponible.');
  }
}
