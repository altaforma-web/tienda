const fs = require('fs');
const API = 'https://api.nucleocreativo.com.ar/api/store/catalogo/';
(async () => {
  fs.mkdirSync('supplier/probe2', { recursive: true });
  const slugs = ['remera-oversize-lavada', 'remera-peinada-oversize'];
  const out = {};
  for (const s of slugs) {
    for (const u of [`productos/${s}`, `producto/${s}`, `productos/slug/${s}`, `productos?slug=${s}`]) {
      try { const r = await fetch(API + u); const t = await r.text(); out[`${s} :: ${u}`] = { status: r.status, body: t.slice(0, 20000) }; } catch (e) { out[`${s} :: ${u}`] = String(e); }
    }
  }
  fs.writeFileSync('supplier/probe2/detail.json', JSON.stringify(out, null, 1));
  const list = await (await fetch(API + 'productos?categoria=b9b6c51a-db58-41c5-80e2-72435e974489&orden=nuevos&page=1')).text();
  fs.writeFileSync('supplier/probe2/list_remeras.json', list);
})().catch(e => { fs.mkdirSync('supplier/probe2', { recursive: true }); fs.writeFileSync('supplier/probe2/error.txt', String(e)); });
