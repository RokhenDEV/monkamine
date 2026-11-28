
function atualizaPromos() {
  const h = s => { let x = 7; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
  const w = Math.floor(Date.now() / 216e5), dia = Math.floor(Date.now() / 864e5);
  const rel = new Set([...PRODUTOS].sort((a, b) => h('r' + w + a.id) - h('r' + w + b.id)).slice(0, 10).map(p => p.id));
  const prom = new Set([...PRODUTOS].filter(p => !rel.has(p.id)).sort((a, b) => h('p' + dia + a.id) - h('p' + dia + b.id)).slice(0, 26).map(p => p.id));
  PRODUTOS.forEach(p => {
    p.tags = p.tags.filter(t => t !== 'oferta'); p.desconto = 0;
    if (rel.has(p.id)) { p.tags.push('oferta'); p.desconto = 20 + h('d' + w + p.id) % 26; } else if (prom.has(p.id)) p.desconto = 5 + h('q' + dia + p.id) % 11;
  });
  return w + ':' + dia;
}
let promoChave = atualizaPromos();
setInterval(() => { const k = atualizaPromos(); if (k !== promoChave) { promoChave = k; if (typeof render === 'function') render(); } }, 60000);
