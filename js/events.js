
const nth = (y, m, wd, n) => { const d = new Date(y, m, 1); d.setDate(1 + (wd - d.getDay() + 7) % 7 + (n - 1) * 7); return d; };
const PAL = [['#1d4ed8', '#22d3ee'], ['#7c3aed', '#f472b6'], ['#0f766e', '#84cc16'], ['#be123c', '#fb923c'], ['#4338ca', '#38bdf8'], ['#b45309', '#facc15']];
const EVENTOS = [
  { id: 'ano', n: 'Ano Novo e 1.1', e: '🎆', c: ['#7c2d12', '#eab308'], d: y => new Date(y, 0, 1) },
  ...[...Array(11)].map((_, i) => ({ id: `dd${i + 2}`, n: `${i + 2}.${i + 2}`, e: '🛍️', c: PAL[i % PAL.length], d: y => new Date(y, i + 1, i + 2) })),
  { id: 'cons', n: 'Dia do Consumidor', e: '🏷️', c: ['#1d4ed8', '#22d3ee'], d: y => new Date(y, 2, 15) },
  { id: 'maes', n: 'Dia das Mães', e: '💐', c: ['#be185d', '#fda4af'], d: y => nth(y, 4, 0, 2) },
  { id: 'nam', n: 'Dia dos Namorados', e: '💘', c: ['#be185d', '#fb7185'], d: y => new Date(y, 5, 12) },
  { id: 'pais', n: 'Dia dos Pais', e: '👔', c: ['#1e3a8a', '#60a5fa'], d: y => nth(y, 7, 0, 2) },
  { id: 'cri', n: 'Dia das Crianças', e: '🧸', c: ['#7c3aed', '#38bdf8'], d: y => new Date(y, 9, 12) },
  { id: 'hal', n: 'Halloween', e: '🎃', c: ['#1f1235', '#f97316'], d: y => new Date(y, 9, 31) },
  { id: 'bf', n: 'Black Friday', e: '🖤', c: ['#111827', '#ca8a04'], d: y => nth(y, 10, 5, 4) },
  { id: 'cyber', n: 'Cyber Monday', e: '💻', c: ['#0f172a', '#06b6d4'], d: y => { const d = nth(y, 10, 5, 4); d.setDate(d.getDate() + 3); return d; } },
  { id: 'natal', n: 'Natal', e: '🎄', c: ['#991b1b', '#166534'], d: y => new Date(y, 11, 25) }
];

function proxEvento(ev, hoje) {
  const h0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  let d = ev.d(hoje.getFullYear());
  if (d < h0) d = ev.d(hoje.getFullYear() + 1);
  return d;
}
