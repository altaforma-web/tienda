// Lee el stock del proveedor (Núcleo Creativo) y guarda supplier/stock.json
const fs = require('fs');
const API = 'https://api.nucleocreativo.com.ar/api/store/catalogo/';
const CAT = 'b9b6c51a-db58-41c5-80e2-72435e974489'; // Remeras
const get = async u => { const r = await fetch(API + u, { headers: { accept: 'application/json' } }); if (!r.ok) throw new Error(u + ' -> ' + r.status); return (await r.json()).data; };
(async () => {
  const slugs = [];
  for (let page = 1; page < 10; page++) {
    const d = await get(`productos?categoria=${CAT}&orden=nuevos&page=${page}`);
    (d.items || []).forEach(p => slugs.push(p.slug));
    if (page >= (d.totalPages || 1)) break;
  }
  if (!slugs.length) throw new Error('sin productos');
  const out = {};
  for (const slug of slugs) {
    const p = await get('productos/' + slug);
    const m = {};
    (p.variantes || []).forEach(v => {
      const c = String(v.color || '').trim().toUpperCase(), z = String(v.talle || '').trim().toUpperCase();
      if (!c || !z) return;
      (m[c] = m[c] || {})[z] = v.disponible === false ? 0 : Math.max(0, Number(v.stock) || 0);
    });
    if (Object.keys(m).length) out[slug] = m;
  }
  if (!Object.keys(out).length) throw new Error('sin variantes');
  let old = {};
  try { old = JSON.parse(fs.readFileSync('supplier/stock.json', 'utf8')); } catch (e) {}
  if (JSON.stringify(old.products) === JSON.stringify(out)) { console.log('sin cambios'); return; }
  fs.writeFileSync('supplier/stock.json', JSON.stringify({ updated: new Date().toISOString(), products: out }, null, 1));
  console.log('stock actualizado:', Object.keys(out).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
