const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.SUP_URL;
(async () => {
  fs.mkdirSync('supplier/probe', { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 2000 } });
  const calls = [];
  p.on('response', async r => {
    try {
      const ct = r.headers()['content-type'] || '';
      if (/json/.test(ct)) { const t = await r.text(); calls.push({ url: r.url(), status: r.status(), size: t.length, body: t.slice(0, 60000) }); }
    } catch (e) {}
  });
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);
  fs.writeFileSync('supplier/probe/list.html', (await p.content()).slice(0, 400000));
  fs.writeFileSync('supplier/probe/list.txt', await p.evaluate(() => document.body.innerText));
  const links = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map(a => a.href))].filter(h => /product|producto/i.test(h)).slice(0, 40));
  fs.writeFileSync('supplier/probe/links.json', JSON.stringify(links, null, 1));
  for (let i = 0; i < Math.min(3, links.length); i++) {
    try {
      await p.goto(links[i], { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2000);
      fs.writeFileSync(`supplier/probe/prod${i}.txt`, links[i] + '\n' + await p.evaluate(() => document.body.innerText));
      fs.writeFileSync(`supplier/probe/prod${i}.html`, (await p.content()).slice(0, 300000));
    } catch (e) { fs.writeFileSync(`supplier/probe/prod${i}.err`, String(e)); }
  }
  fs.writeFileSync('supplier/probe/json_calls.json', JSON.stringify(calls, null, 1));
  await b.close();
})().catch(e => { fs.mkdirSync('supplier/probe', { recursive: true }); fs.writeFileSync('supplier/probe/error.txt', String(e)); });
