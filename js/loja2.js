
const NOME_JOGO = { clique: 'Clique', memoria: 'Memória', velha: 'Velha', adivinha: 'Adivinha', dama: 'Dama', quiz: 'Quiz', reflexo: 'Reflexo', toupeira: 'Toupeira', fazenda: 'Fazendinha' };
const dataCurta = t => new Date(t).toLocaleString(pais().locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const sinal = v => (v > 0 ? '+' : '−') + moeda(Math.abs(v));

function exAdd(d, v) {
  const c = cfg.conta; if (!c || !v) return;
  (c.ex = c.ex || []).unshift({ t: Date.now(), d, v: dinheiro(v), s: c.s }); if (c.ex.length > 150) c.ex.length = 150;
  metaCheck();
}
function carteiraTab(c) {
  const ex = c.ex || [], por = {}; let ent = 0, sai = 0;
  ex.forEach(e => { if (e.v > 0) { por[e.d] = (por[e.d] || 0) + e.v; ent += e.v; } else sai -= e.v; });
  const top = Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = top.length ? top[0][1] : 1;
  return `${metaHTML(c)}<h3>💰 Carteira</h3><div class="stats3"><div><b>${moeda(c.s)}</b><small>saldo atual</small></div><div><b class="verde">${moeda(ent)}</b><small>entrou</small></div><div><b class="verm">${moeda(sai)}</b><small>saiu</small></div></div>
    ${top.length ? `<h3>De onde veio o dinheiro</h3>${top.map(([n, v]) => `<div class="fonte"><span>${esc(n)}</span><div class="barra"><i style="width:${v / mx * 100}%"></i></div><b>${moeda(v)}</b></div>`).join('')}` : ''}
    <h3>Extrato</h3>${ex.slice(0, 40).map(e => `<div class="exl"><span><b>${esc(e.d)}</b><br><small>${dataCurta(e.t)} · saldo ${moeda(e.s)}</small></span><b class="${e.v > 0 ? 'verde' : 'verm'}">${sinal(e.v)}</b></div>`).join('') || '<p>Ainda não há movimentações. Jogue um minigame para começar!</p>'}`;
}

const custoMeta = p => preco(p) * (p.origem === cfg.pais ? 1 : 1 + TX_IMP + TX_ICMS + TX_FRETE) * 0.9;
function metaCheck() {
  const c = cfg.conta; if (!c || !c.meta) return; const p = prod(c.meta.id); if (!p) return;
  const ok = c.s >= dinheiro(custoMeta(p));
  if (ok && !c.meta.ok) { c.meta.ok = 1; avisar(`🎯 Meta alcançada! Você já pode comprar ${p.nome} com o saldo.`); } else if (!ok) c.meta.ok = 0;
}
function metaHTML(c) {
  const p = c.meta && prod(c.meta.id);
  if (!p) return '<h3>🎯 Cofre de metas</h3><p>Escolha um produto como objetivo e acompanhe o saldo dos minigames até alcançá-lo. Abra a página de qualquer produto e toque em "Definir como meta".</p>';
  const cu = dinheiro(custoMeta(p)), pct = Math.min(100, c.s / cu * 100), falta = Math.max(0, cu - c.s);
  return `<h3>🎯 Cofre de metas</h3><div class="cofre"><span class="cofre-e">${p.emoji}</span><div><b>${p.nome}</b><br><small>Custo pagando com saldo: ${moeda(cu)}${p.origem !== cfg.pais ? ' (com frete e impostos)' : ''}</small></div></div>
    <div class="barra"><i style="width:${pct}%"></i></div><p>${pct >= 100 ? '🎉 Meta alcançada! Você já pode comprar com o saldo.' : `Você tem ${moeda(c.s)} (${pct.toFixed(0)}%). Faltam ${moeda(falta)}, cerca de ${Math.ceil(falta / HORA)} h de minigames.`}</p>
    <button class="pri" data-pid="${p.id}">Ver produto</button> <button class="chip" data-meta="x">Remover meta</button>`;
}

const hsl = (h, s, l, a) => `hsl(${(h + 360) % 360} ${s}% ${l}%${a ? ' / ' + a : ''})`;
const vars = (h, d) => d ? `--bg:${hsl(h, 45, 9)};--card:${hsl(h, 40, 14)};--tx:${hsl(h, 40, 94)};--mut:${hsl(h, 18, 66)};--ac:${hsl(h, 90, 62)};--ac2:${hsl(h + 50, 90, 62)};--bd:${hsl(h, 35, 24)}`
  : `--bg:${hsl(h, 60, 96)};--card:#fff;--tx:${hsl(h, 40, 14)};--mut:${hsl(h, 14, 40)};--ac:${hsl(h, 75, 46)};--ac2:${hsl(h + 45, 90, 55)};--bd:${hsl(h, 35, 87)}`;
const SEAS = [['Neve Brilhante', 200, ['❄️', '⛄', '🧊', '🎿']], ['Carnaval Cósmico', 300, ['🎭', '🥁', '🪩', '🎊']], ['Cerejeiras em Flor', 335, ['🌸', '🍡', '🎏', '🐇']], ['Chuva de Estrelas', 250, ['☄️', '🌠', '🔭', '👽']],
  ['Jardim Encantado', 140, ['🌷', '🦋', '🐝', '🍄']], ['Festa Junina Neon', 25, ['🔥', '🌽', '🎆', '🪗']], ['Sol de Verão', 45, ['☀️', '🍉', '🏄', '🍦']], ['Maré Alta', 195, ['🌊', '🐚', '🦀', '🐬']],
  ['Primavera Digital', 95, ['🌼', '🐞', '🪁', '🌈']], ['Noite Sombria', 28, ['🎃', '🦇', '👻', '🕷️']], ['Outono Dourado', 38, ['🍂', '🍁', '🦃', '🌰']], ['Natal Estelar', 355, ['🎄', '🎅', '🦌', '🎁']]];
const RAR = { comum: { n: 'Comum', cor: '#94a3b8', x: 1 }, raro: { n: 'Raro', cor: '#3b82f6', x: 3 }, epico: { n: 'Épico', cor: '#a855f7', x: 8 }, lendario: { n: 'Lendário', cor: '#f59e0b', x: 20 }, mitico: { n: 'Mítico', cor: '#ec4899', x: 50 } };
const COSM_T = { sakura: { n: 'Sakura', h: 340, d: 0, r: 'raro' }, menta: { n: 'Menta', h: 165, d: 0, r: 'raro' }, lavanda: { n: 'Lavanda', h: 270, d: 0, r: 'raro' }, aurora: { n: 'Aurora', h: 165, d: 1, r: 'epico' }, oceano: { n: 'Oceano', h: 205, d: 1, r: 'epico' },
  esmeralda: { n: 'Esmeralda', h: 150, d: 0, r: 'epico' }, cafe: { n: 'Café', h: 28, d: 1, r: 'epico' }, dourado: { n: 'Dourado', h: 42, d: 1, r: 'lendario' }, rubi: { n: 'Rubi', h: 350, d: 1, r: 'lendario' }, meianoite: { n: 'Meia-noite', h: 230, d: 1, r: 'mitico' } };
const TEMAS_LOJA = Object.keys(COSM_T);
SEAS.forEach((s, m) => { COSM_T['ts' + m] = { n: 'Tema ' + s[0], h: s[1], d: m % 2 === 0 ? 1 : 0 }; });
document.head.insertAdjacentHTML('beforeend', `<style>${Object.entries(COSM_T).map(([k, t]) => `[data-tema=${k}]{${vars(t.h, t.d)}}`).join('')}</style>`);
const FR = { ouro: 'box-shadow:0 0 0 3px #f5c542,0 0 16px #f5c542aa', neon: 'box-shadow:0 0 0 3px #ff2bd6,0 0 18px #00d9ff', gelo: 'box-shadow:0 0 0 3px #7dd3fc,0 0 16px #e0f2fe', fogo: 'box-shadow:0 0 0 3px #f97316,0 0 18px #ef4444',
  real: 'box-shadow:0 0 0 3px #fff,0 0 0 6px #a855f7,0 0 16px #a855f799', arco: 'border:4px solid transparent;background:linear-gradient(135deg,var(--ac),var(--ac2)) padding-box,conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#6366f1,#d946ef,#ef4444) border-box',
  esmeralda: 'box-shadow:0 0 0 3px #10b981,0 0 16px #10b981aa', rubi: 'box-shadow:0 0 0 3px #e11d48,0 0 16px #e11d48aa', safira: 'box-shadow:0 0 0 3px #2563eb,0 0 16px #2563ebaa', ametista: 'box-shadow:0 0 0 3px #a855f7,0 0 16px #a855f7aa',
  sol: 'border:4px solid transparent;background:linear-gradient(135deg,var(--ac),var(--ac2)) padding-box,conic-gradient(#fde047,#f97316,#fde047) border-box', galaxia: 'border:4px solid transparent;background:linear-gradient(135deg,var(--ac),var(--ac2)) padding-box,conic-gradient(#312e81,#a21caf,#22d3ee,#312e81) border-box' };
function frameCss(id) {
  if (FR[id]) return FR[id]; const m = /^s(\d+)([ab])$/.exec(id); if (!m) return ''; const h = SEAS[+m[1]][1];
  return m[2] === 'a' ? `box-shadow:0 0 0 3px ${hsl(h, 85, 58)},0 0 16px ${hsl(h, 85, 58, .6)}` : `border:4px solid transparent;background:linear-gradient(135deg,var(--ac),var(--ac2)) padding-box,conic-gradient(${hsl(h, 90, 60)},${hsl(h + 60, 90, 60)},${hsl(h + 120, 90, 60)},${hsl(h, 90, 60)}) border-box`;
}
const NOME_FR = { gelo: ['Moldura Gelo', 'raro'], esmeralda: ['Moldura Esmeralda', 'raro'], rubi: ['Moldura Rubi', 'raro'], safira: ['Moldura Safira', 'raro'], ouro: ['Moldura Ouro', 'epico'], fogo: ['Moldura Fogo', 'epico'], ametista: ['Moldura Ametista', 'epico'],
  neon: ['Moldura Neon', 'lendario'], arco: ['Moldura Arco-íris', 'lendario'], sol: ['Moldura Sol', 'lendario'], real: ['Moldura Real', 'lendario'], galaxia: ['Moldura Galáxia', 'mitico'] };
const TITULOS = { madrugador: ['Madrugador', 'comum'], cacador: ['Caçador de Ofertas', 'raro'], mestre: ['Mestre do Carrinho', 'raro'], rei: ['Rei do Cupom', 'epico'], colecionador: ['Colecionador', 'epico'], estrategista: ['Estrategista', 'lendario'] };
const FUNDOS = { doce: ['Doces', '#f9a8d4', '#fbbf24', 'raro'], mata: ['Floresta', '#16a34a', '#065f46', 'raro'], mar: ['Oceano', '#0ea5e9', '#6366f1', 'epico'], sol: ['Pôr do sol', '#f97316', '#ec4899', 'epico'], neon: ['Neon', '#ff2bd6', '#00d9ff', 'lendario'], galaxia: ['Galáxia', '#312e81', '#a21caf', 'mitico'] };
const NB = { fita: ['Fita simples', 'background:#475569;color:#fff', 'comum'], gradiente: ['Gradiente', 'background:linear-gradient(90deg,#3b82f6,#06b6d4);color:#fff', 'raro'], listras: ['Listras', 'background:repeating-linear-gradient(45deg,#0ea5e9,#0ea5e9 8px,#38bdf8 8px,#38bdf8 16px);color:#fff', 'raro'],
  chamas: ['Chamas', 'background:linear-gradient(90deg,#dc2626,#f97316,#fde047);color:#fff;text-shadow:0 1px 3px #0008', 'epico'], neon: ['Neon', 'background:#0b0b1a;color:#fff;box-shadow:0 0 0 2px #ff2bd6,0 0 14px #00d9ff', 'epico'],
  cristal: ['Cristal', 'background:linear-gradient(120deg,#a5f3fc,#e0f2fe,#c4b5fd);color:#1e1b4b', 'lendario'], holo: ['Holográfico', 'background:linear-gradient(120deg,#f0abfc,#67e8f9,#fde68a,#f0abfc);background-size:200% 100%;color:#1e1b4b;animation:brilhoF 5s linear infinite', 'lendario'],
  arco: ['Arco-íris', 'background:linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#06b6d4,#6366f1,#d946ef,#ef4444);background-size:200% 100%;color:#fff;text-shadow:0 1px 3px #0008;animation:brilhoF 4s linear infinite', 'mitico'] };
const GT = '-webkit-background-clip:text;background-clip:text;color:transparent';
const NU = { classica: ['Clássica', 'font-family:Georgia,serif;font-style:italic', 'comum'], maquina: ['Máquina', 'font-family:"Courier New",monospace;font-weight:700', 'raro'], cursiva: ['Cursiva', 'font-family:"Brush Script MT","Segoe Script",cursive;font-size:1.15em', 'raro'],
  neonf: ['Neon', 'color:#67e8f9;text-shadow:0 0 6px #22d3ee,0 0 14px #06b6d4', 'epico'], fogo: ['Fogo', `background:linear-gradient(180deg,#fde047,#f97316,#dc2626);${GT}`, 'epico'], ouro: ['Ouro', `background:linear-gradient(180deg,#fde68a,#d97706);${GT};font-weight:800`, 'lendario'],
  cromo: ['Cromo', `background:linear-gradient(180deg,#f8fafc,#64748b,#e2e8f0);${GT};font-weight:800`, 'lendario'], arcof: ['Arco-íris', `background:linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#06b6d4,#6366f1,#d946ef);background-size:200% 100%;${GT};font-weight:800;animation:brilhoF 4s linear infinite`, 'mitico'] };
const EMO = [['🦋', 'comum'], ['🍀', 'comum'], ['🐸', 'comum'], ['🦉', 'comum'], ['🧁', 'comum'], ['🍔', 'comum'], ['🎸', 'comum'], ['🌙', 'comum'], ['⭐', 'comum'], ['🎯', 'comum'], ['🦁', 'raro'], ['🦊', 'raro'], ['🐼', 'raro'], ['🐙', 'raro'], ['🦖', 'raro'],
  ['🐉', 'epico'], ['🥷', 'epico'], ['🧙', 'epico'], ['🤖', 'epico'], ['👾', 'epico'], ['🛸', 'lendario'], ['🪐', 'lendario'], ['🔮', 'lendario'], ['🏆', 'mitico']];
const SIMB = [['🔥', 'raro'], ['⚡', 'raro'], ['🧿', 'raro'], ['🎖️', 'epico'], ['🦅', 'epico'], ['🛡️', 'epico'], ['💎', 'lendario'], ['🌟', 'lendario'], ['🐲', 'mitico']];
const LAY = [['classico', 'Clássico', 'comum'], ['lista', 'Lista compacta', 'raro'], ['revista', 'Revista', 'raro'], ['neo', 'Neo-brutalista', 'epico'], ['vitrine', 'Vitrine grande', 'epico'], ['vidro', 'Vidro', 'lendario']];
const SHOP = []; const RMAP = { 's:👑': 'mitico' };
const addI = (k, n, r, fator) => { SHOP.push([k, n, k === 'l:classico' ? 0 : Math.round(RAR[r].x * fator * 10) / 10, r]); RMAP[k] = r; };
LAY.forEach(([id, n, r]) => addI('l:' + id, 'Layout ' + n, r, 1.6)); Object.entries(NOME_FR).forEach(([id, [n, r]]) => addI('f:' + id, n, r, 1.2)); TEMAS_LOJA.forEach(id => addI('t:' + id, 'Tema ' + COSM_T[id].n, COSM_T[id].r, 1.4));
EMO.forEach(([e, r]) => addI('e:' + e, 'Emoji ' + e, r, .5)); SIMB.forEach(([e, r]) => addI('s:' + e, 'Símbolo ' + e, r, 1)); Object.entries(TITULOS).forEach(([id, [n, r]]) => addI('x:' + id, 'Título ' + n, r, .9));
Object.entries(FUNDOS).forEach(([id, f]) => addI('b:' + id, 'Fundo ' + f[0], f[3], 1.3)); Object.entries(NB).forEach(([id, f]) => addI('n:' + id, 'Banner ' + f[0], f[2], 1.2)); Object.entries(NU).forEach(([id, f]) => addI('u:' + id, 'Fonte ' + f[0], f[2], 1.1));
const PADRAO_RAR = { e: 'raro', s: 'raro', f: 'epico', t: 'lendario' };
const rar = k => RMAP[k] || PADRAO_RAR[k[0]] || 'raro';
const nomeItem = k => { const [t, id] = [k[0], k.slice(2)], x = SHOP.find(i => i[0] === k); if (x) return x[1]; if (t === 'e') return 'Emoji ' + id; if (t === 's') return 'Símbolo ' + id; if (t === 't') return COSM_T[id].n; const m = /^s(\d+)([ab])$/.exec(id); return m ? `Moldura ${SEAS[+m[1]][0]} ${m[2] === 'a' ? 'I' : 'II'}` : id; };
const tem = (c, k) => k === 'l:classico' || (c.inv || []).includes(k);
const avLista = c => [...AV, ...(c.inv || []).filter(k => k[0] === 'e').map(k => k.slice(2))];
const molduraCosm = c => c.eq && c.eq.f ? frameCss(c.eq.f) : null;
const simboloExtra = () => '';
const sq = c => { const q = c.me && typeof CQ !== 'undefined' && CQ.find(x => x[0] === c.me); return q ? q[1] : ''; };
function nomeFancy(c) {
  const e = c.eq || {}, L = e.sl || e.s || '', R = e.sr || sq(c), pl = e.n && NB[e.n], fo = e.u && NU[e.u];
  const ini = `${L ? `<span class="simb">${L}</span>` : ''}<span class="nomefonte" style="${fo ? fo[1] : ''}">${esc(c.n)}</span>${R ? `<span class="simb">${R}</span>` : ''}`;
  return pl ? `<span class="nomeplaca" style="${pl[1]}">${ini}</span>` : ini;
}
const tituloHTML = c => c.eq && c.eq.x && TITULOS[c.eq.x] ? `<small class="titulo">${TITULOS[c.eq.x][0]}</small>` : '';
const fundoCosm = c => { const f = c.eq && c.eq.b && FUNDOS[c.eq.b]; return f ? `background:linear-gradient(120deg,${f[1]},${f[2]});color:#fff;padding:1rem;border-radius:16px` : ''; };
const fundoClasse = c => c.eq && c.eq.b && FUNDOS[c.eq.b] ? 'comfundo' : '';
function syncTemas() {
  const c = cfg.conta; Object.keys(COSM_T).forEach(k => { if (c && tem(c, 't:' + k)) TEMAS[k] = COSM_T[k].n; else delete TEMAS[k]; });
  const sel = $('#tema'); sel.innerHTML = Object.entries(TEMAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  if (!TEMAS[cfg.tema]) { cfg.tema = 'claro'; document.body.dataset.tema = 'claro'; } sel.value = cfg.tema;
}
function previaItem(k) {
  const [t, id] = [k[0], k.slice(2)];
  if (t === 'n') return `<span class="nomeplaca" style="${NB[id][1]}">Seu nome</span>`;
  if (t === 'u') return `<span class="nomefonte" style="${NU[id][1]};font-size:1.2rem">Seu nome</span>`;
  if (t === 'x') return '<span class="pv">🏷️</span>';
  if (t === 'b') { const f = FUNDOS[id]; return `<span class="pv" style="border-radius:12px;width:64px;background:linear-gradient(120deg,${f[1]},${f[2]})"></span>`; }
  if (t === 'l') return `<span class="lpv" data-l="${id}"><i></i><i></i><i></i></span>`;
  if (t === 'f') return `<span class="pv avg" style="${frameCss(id)}">🐵</span>`;
  if (t === 't') { const x = COSM_T[id]; return `<span class="pv" style="background:linear-gradient(135deg,${hsl(x.h, 90, 62)},${hsl(x.h + 50, 90, 62)})"></span>`; }
  return `<span class="pv">${id}</span>`;
}
const eq0 = c => c.eq || (c.eq = {});
const usando = (c, k) => { const e = eq0(c), id = k.slice(2); return ({ l: (e.l || 'classico') === id, f: e.f === id, e: c.av === id, t: cfg.tema === id, x: e.x === id, b: e.b === id, n: e.n === id, u: e.u === id, s: e.sl === id || e.sr === id })[k[0]]; };
const botaoItem = (c, k) => {
  if (!tem(c, k)) return ''; const t = k[0], id = k.slice(2), e = eq0(c);
  if (t === 's') return `<span class="lados">${['sl', 'sr'].map((s, i) => e[s] === id ? `<button class="chip on" data-eqp="${s}:">${i ? 'Direita ✕' : '✕ Esquerda'}</button>` : `<button class="chip" data-eqp="${s}:${id}">${i ? 'Direita ▶' : '◀ Esquerda'}</button>`).join('')}</span>`;
  if ('fxbnu'.includes(t)) return usando(c, k) ? `<button class="chip on" data-eqp="${t}:">Tirar</button>` : `<button class="chip" data-eqp="${k}">Usar</button>`;
  return usando(c, k) ? '<button class="chip on" disabled>Em uso</button>' : `<button class="chip" data-eqp="${k}">Usar</button>`;
};
const TIPOS = [['l', '🖼️ Layouts'], ['f', '⭕ Molduras'], ['n', '🎀 Banners de nome'], ['u', '🔤 Fontes de nome'], ['s', '✨ Símbolos'], ['x', '🏷️ Títulos'], ['b', '🌅 Fundos'], ['t', '🎨 Temas'], ['e', '😎 Emojis']];
let lojaT = 'l', lojaR = '';
const cartaItem = (c, k, n, p, comprar) => { const r = rar(k), R = RAR[r]; return `<div class="item" style="--rc:${R.cor}"><span class="rar" style="background:${R.cor}">${R.n}</span>${previaItem(k)}<small>${n}</small>${comprar && !tem(c, k) ? `<button class="chip" data-buy="${k}">Comprar · ${moeda(p)}</button>${k[0] === 'l' ? `<button class="chip" data-lprev="${k.slice(2)}">👁️ Ver como fica</button>` : ''}` : botaoItem(c, k)}</div>`; };
function lojaItensHTML(c) {
  const l = SHOP.filter(i => i[0][0] === lojaT && (!lojaR || i[3] === lojaR)).sort((a, b) => RAR[a[3]].x - RAR[b[3]].x || a[2] - b[2]);
  return `<div class="lojagrid">${l.map(([k, n, p]) => cartaItem(c, k, n, p, true)).join('') || '<p>Nenhum item com esse filtro.</p>'}</div>`;
}
function lojaTab(c) {
  return `<p>Gaste o saldo dos minigames (<b id="lojaSaldo">${moeda(c.s)}</b>) em visuais para o seu perfil. Quanto mais rara a peça, mais exclusiva (e mais cara).</p>
    <div class="abas">${TIPOS.map(([t, n]) => `<button class="chip ${t === lojaT ? 'on' : ''}" data-lj="${t}">${n}</button>`).join('')}</div>
    <div class="abas">${[['', 'Todas as raridades'], ...Object.entries(RAR).map(([k, r]) => [k, r.n])].map(([k, n]) => `<button class="chip ${k === lojaR ? 'on' : ''}" data-lr="${k}">${n}</button>`).join('')}</div><div id="lojaItens">${lojaItensHTML(c)}</div>`;
}
function inventarioTab(c) {
  const comp = {}; c.p.filter(p => !p.x).forEach(p => p.i.forEach(([id, q]) => comp[id] = (comp[id] || 0) + q));
  const prods = Object.entries(comp).map(([id, q]) => { const p = prod(id); return p ? `<span class="chip">${p.emoji} ${q}× ${p.nome}</span>` : ''; }).join('');
  const meus = [...SHOP.map(i => i[0]), ...(c.inv || [])].filter((k, i, a) => a.indexOf(k) === i && tem(c, k));
  const grupos = TIPOS.map(([t, n]) => { const l = meus.filter(k => k[0] === t).sort((a, b) => RAR[rar(a)].x - RAR[rar(b)].x); const tot = SHOP.filter(i => i[0][0] === t).length;
    return l.length ? `<h3>${n} <small>${l.length}/${tot}+</small></h3><div class="lojagrid">${l.map(k => cartaItem(c, k, nomeItem(k), 0, false)).join('')}</div>` : ''; }).join('');
  return `<h3>🛒 Produtos comprados</h3><p>${prods || 'Você ainda não comprou nenhum produto.'}</p><h3>🎒 Itens de customização</h3>${grupos}<p><small>Compre mais peças na Loja de customização (menu ☰).</small></p>`;
}

const XP_NIV = 120, NIV_T = 20;
const idTemp = () => { const l = agoraLocal(); return l.getFullYear() + '-' + (l.getMonth() + 1); };
const premiosT = m => { const s = SEAS[m][2]; return { 2: 'e:' + s[0], 4: 's:' + s[1], 6: 'e:' + s[2], 8: `f:s${m}a`, 10: 't:ts' + m, 12: 's:' + s[3], 14: 'e:' + s[1], 16: `f:s${m}b`, 18: 'e:' + s[3], 20: 's:👑' }; };
function darPremio(c, k) { c.inv = c.inv || []; if (!c.inv.includes(k)) c.inv.push(k); }
function resgatar(c, te, n) { const k = premiosT(+te.id.split('-')[1] - 1)[n]; if (k && !te.ok.includes(n)) { te.ok.push(n); darPremio(c, k); return k; } }
function tempo(c) {
  const id = idTemp();
  if (c.te && c.te.id !== id) {
    for (let n = 1; n <= Math.min(NIV_T, Math.floor(c.te.x / XP_NIV)); n++) resgatar(c, c.te, n);
    const antes = c.s || 0; c.s = 0; if (antes) exAdd('Fim da temporada: saldo zerado', -antes); c.f = null; c.meta = null; avisar('🔄 Nova temporada! O saldo dos minigames e a fazendinha foram reiniciados.');
  }
  if (!c.te || c.te.id !== id) c.te = { id, x: 0, ok: [] };
  return c.te;
}
const nivT = c => Math.min(NIV_T, Math.floor(tempo(c).x / XP_NIV));
const _gxp = ganharXP;
ganharXP = function (n) { const c = cfg.conta; if (c && n > 0) { const a = nivT(c); tempo(c).x += Math.round(n); const b = nivT(c); if (b > a) avisar(`🌟 Temporada: nível ${b}!`); } return _gxp.apply(this, arguments); };
function temporadaTab(c) {
  const te = tempo(c), m = +te.id.split('-')[1] - 1, [nome, , em] = SEAS[m], niv = nivT(c), pr = premiosT(m), l = agoraLocal();
  const dias = new Date(l.getFullYear(), l.getMonth() + 1, 0).getDate() - l.getDate() + 1, resto = niv >= NIV_T ? 100 : te.x % XP_NIV / XP_NIV * 100;
  return `<div class="temp" style="--th:${SEAS[m][1]}"><span class="temp-e">${em[0]}</span><div><b>Temporada ${nome}</b><br><small>Termina em ${dias} dia(s). ⚠️ No fim da temporada o saldo dos minigames e a fazendinha são reiniciados; os prêmios que faltarem são entregues e ficam com você.</small></div></div>
    <p><b>Nível ${niv}</b> de ${NIV_T} · ${te.x} XP da temporada</p><div class="barra"><i style="width:${resto}%"></i></div><small>Ganhe XP comprando, jogando e cumprindo tarefas.</small>
    <h3>Prêmios</h3>${Object.entries(pr).map(([n, k]) => `<div class="exl"><span>${previaItem(k)} <b>Nível ${n}</b> <small>${nomeItem(k)}</small></span>${te.ok.includes(+n) ? '<span class="cupom">Resgatado</span>' : niv >= n ? `<button class="pri" data-tcl="${n}">Resgatar</button>` : '<small>🔒</small>'}</div>`).join('')}`;
}

const pDia = (p, n) => { const x = k => (H(p.id + ':' + k) % 1000) / 1000 - .5; return p.precoBase * (1 + (x(n) + x(n - 1)) * .07) * (H(p.id + 'p' + n) % 11 === 0 ? .92 : 1); };
function histPrecoHTML(p) {
  const hoje = Math.floor(Date.now() / 864e5), v = [...Array(29)].map((_, i) => pDia(p, hoje - 29 + i)); v.push(preco(p));
  const mn = Math.min(...v), mx = Math.max(...v), md = v.reduce((a, b) => a + b, 0) / v.length, at = v[29], W = 300, Hh = 80, y = x => Hh - 8 - (x - mn) / ((mx - mn) || 1) * (Hh - 16);
  const pts = v.map((x, i) => `${(5 + i / 29 * (W - 10)).toFixed(1)},${y(x).toFixed(1)}`).join(' ');
  const msg = at <= mn * 1.01 ? ['bom', '✅ Bom momento para comprar: é o menor preço dos últimos 30 dias.'] : at <= md * 0.97 ? ['bom', '✅ Bom momento para comprar: abaixo da média dos últimos 30 dias.']
    : at >= md * 1.03 ? ['alto', '⏳ Preço acima da média. Talvez valha esperar.'] : ['med', '➖ Preço dentro da média dos últimos 30 dias.'];
  return `<h3>Histórico de preço (30 dias)</h3><svg class="hist" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Gráfico de preço dos últimos 30 dias"><polyline points="5,${Hh} ${pts} ${W - 5},${Hh}" fill="var(--ac)" opacity=".12"/><polyline points="${pts}" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${W - 5}" cy="${y(at)}" r="4" fill="var(--ac2)"/></svg>
    <div class="histl"><span>Mín ${moeda(mn)}</span><span>Média ${moeda(md)}</span><span>Máx ${moeda(mx)}</span></div><p class="hmsg ${msg[0]}">${msg[1]}</p>`;
}

let cmp = [];
const mCmp = document.createElement('div'); mCmp.id = 'modalCmp'; mCmp.className = 'modal'; mCmp.hidden = true; mCmp.innerHTML = '<div class="caixa" id="cmpCorpo"></div>'; document.body.appendChild(mCmp);
const bCmp = document.createElement('div'); bCmp.id = 'cmpBar'; bCmp.hidden = true; document.body.appendChild(bCmp);
function cmpSync() {
  document.querySelectorAll('.cmp').forEach(b => b.classList.toggle('on', cmp.includes(b.dataset.cmp)));
  bCmp.hidden = !cmp.length;
  bCmp.innerHTML = cmp.length ? `<b>⚖️ Comparar</b>${cmp.map(id => `<span class="chip">${prod(id).emoji} ${prod(id).nome.slice(0, 16)} <a data-cmpx="${id}" role="button" aria-label="Tirar">✕</a></span>`).join('')}<button class="pri" data-cmpgo="1" ${cmp.length < 2 ? 'disabled' : ''}>Ver lado a lado</button><button class="chip" data-cmpclr="1">Limpar</button>` : '';
}
function cmpAlterna(id) { const i = cmp.indexOf(id); if (i > -1) cmp.splice(i, 1); else if (cmp.length >= 3) return notif('⚖️ Você pode comparar até 3 produtos.'); else cmp.push(id); cmpSync(); }
function abrirCmp() {
  const L = cmp.map(prod), st = L.map(stat), ext = p => p.origem !== cfg.pais;
  const lin = [['Preço', p => moeda(preco(p)), p => preco(p), 'min'], ['Desconto', p => p.desconto ? `-${p.desconto}%` : 'Sem desconto', p => p.desconto, 'max'], ['Nota', (p, i) => `★ ${st[i].nota}`, (p, i) => +st[i].nota, 'max'],
    ['Vendidos', (p, i) => fmtVend(st[i].vend), (p, i) => st[i].vend, 'max'], ['Origem', p => ext(p) ? '✈️ Internacional' : '🚚 Nacional', p => +ext(p), 'min'], ['Prazo', p => ext(p) ? 'cerca de 1 mês' : 'cerca de 1 semana', p => +ext(p), 'min'],
    ['Frete e impostos', p => ext(p) ? 'Frete 10% + importação + ICMS' : 'Frete grátis, sem imposto', p => +ext(p), 'min'], ['Custo pagando com saldo', p => moeda(custoMeta(p)), p => custoMeta(p), 'min'], ['Marca', p => p.marca], ['Categoria', p => p.cat], ['Garantia', () => '12 meses']];
  $('#cmpCorpo').innerHTML = `<div class="perfil"><div><h2>⚖️ Comparador</h2><small>O melhor valor de cada linha fica destacado.</small></div><button class="chip" data-fechar>✕</button></div>
    <div class="cmptab"><table><tr><th></th>${L.map(p => `<th><span class="cmp-e">${p.emoji}</span>${p.nome}</th>`).join('')}</tr>
    ${lin.map(([n, t, v, md]) => { const vs = v ? L.map((p, i) => v(p, i)) : [], b = v ? (md === 'min' ? Math.min(...vs) : Math.max(...vs)) : null, dif = v && new Set(vs).size > 1;
      return `<tr><td>${n}</td>${L.map((p, i) => `<td class="${dif && vs[i] === b ? 'melhor' : ''}">${t(p, i)}</td>`).join('')}</tr>`; }).join('')}
    <tr><td></td>${L.map(p => `<td><button class="chip" data-pid="${p.id}">Ver produto</button><button class="pri" data-id="${p.id}">Ao carrinho</button></td>`).join('')}</tr></table></div>`;
  $('#modalCmp').hidden = false;
}

const sf = document.createElement('section'); sf.id = 'secDesejos'; sf.innerHTML = '<h2>♥ Lista de desejos</h2><div id="gridDesejos" class="grid"></div>'; $('main').prepend(sf);
const l2_bf = document.createElement('button'); l2_bf.id = 'btnFoco'; l2_bf.className = 'chip'; $('#btnEventos').after(l2_bf);
function aplicaFoco() {
  document.body.classList.toggle('foco', !!cfg.foco); l2_bf.textContent = cfg.foco ? '🧘 Sair do modo foco' : '🧘 Modo foco';
  document.body.classList.toggle('comTermo', !!termo);
  if (cfg.foco) { const w = cfg.conta ? cfg.conta.w.map(prod).filter(Boolean) : []; $('#gridDesejos').innerHTML = w.map(card).join('') || `<p>${cfg.conta ? 'Sua lista está vazia. Toque no ♡ de um produto para guardá-lo.' : 'Entre na sua conta para usar a lista de desejos.'}</p>`; }
}
let lpT; function aplicaLayout() { const c = cfg.conta, l = c && c.eq && c.eq.l; document.body.dataset.layout = l && tem(c, 'l:' + l) ? l : 'classico'; }
const _render = render; let _rq = 0;
render = function () { if (_rq) return; _rq = requestAnimationFrame(() => { _rq = 0; _render(); cmpSync(); aplicaFoco(); aplicaLayout(); }); };

let cartSig = '', cartTs = Date.now(), lembreAte = 0, lembrou = false, lembId = '';
const lemb = document.createElement('div'); lemb.id = 'lembrete'; lemb.hidden = true; document.body.appendChild(lemb);
function lembrete() {
  lembId = cfg.carrinho[Math.random() * cfg.carrinho.length | 0]; const n = prod(lembId).nome, f = [
    `Psiu! O ${n} está no seu carrinho há um tempinho e já está criando teia. 🕸️ Você ainda precisa disso?`, `Seu carrinho mandou um recado: "Estou ficando pesado de saudade do ${n}." 🥺 Ainda quer?`,
    `O ${n} perguntou se vocês ainda estão juntos. 💔 Foi paixão de verdade ou só de promoção?`, `Pensa comigo: o ${n} ainda faz sentido ou foi impulso? 🤔 Eu não julgo, só pergunto.`,
    `O ${n} está parado no carrinho olhando para você, igual cachorro esperando passeio. 🐶 Vai levar?`, `Alerta de bom senso 🚨: o ${n} continua no carrinho. Você ainda precisa mesmo disso?`];
  lemb.innerHTML = `<img src="img/mascote.png" alt=""><div><p>${f[Math.random() * f.length | 0]}</p><button class="pri" data-lem="sim">Ainda preciso 🛒</button><button class="chip" data-lem="nao">Tirar do carrinho 🗑️</button><button class="chip" data-lem="depois">Me lembre depois ⏰</button></div>`;
  lemb.hidden = false; lembrou = true;
}
setInterval(() => {
  if (document.hidden) return; const sig = cfg.carrinho.join(',');
  if (sig !== cartSig) { cartSig = sig; cartTs = Date.now(); lembrou = false; if (!sig) lemb.hidden = true; return; }
  if (!cfg.carrinho.length || lembrou || Date.now() < lembreAte || document.querySelector('.modal:not([hidden])')) return;
  if (Date.now() - cartTs > (DIA_MS < 864e5 ? 60e3 : 4 * 60e3)) lembrete();
}, 15000);

document.addEventListener('click', async e => {
  const t = e.target.closest('button, a[data-cmpx]'); if (!t) return; const d = t.dataset, c = cfg.conta;
  if (d.cmp) cmpAlterna(d.cmp);
  else if (d.cmpx) cmpAlterna(d.cmpx);
  else if (d.cmpclr) { cmp = []; cmpSync(); }
  else if (d.cmpgo) abrirCmp();
  else if (d.acao === 'limparCanc') { if (!c || !confirm('Apagar do histórico todos os pedidos cancelados? Os reembolsos já feitos não são afetados.')) return; c.p = c.p.filter(p => !p.x); salvar(); notif('🧹 Histórico de cancelamentos limpo'); abrirConta(); }
  else if (t.id === 'btnFoco') { cfg.foco = !cfg.foco; salvar(); aplicaFoco(); notif(cfg.foco ? '🧘 Modo foco ligado' : 'Modo foco desligado'); }
  else if (d.lem) { lemb.hidden = true; if (d.lem === 'sim') { lembreAte = Date.now() + 10 * 60e3; $('#btnCarrinho') && $('#btnCarrinho').click(); } else if (d.lem === 'depois') lembreAte = Date.now() + 10 * 60e3; else { cfg.carrinho = cfg.carrinho.filter(x => x !== lembId); salvar(); $('#carrinho').textContent = cfg.carrinho.length; notif('🗑️ ' + prod(lembId).nome + ' saiu do carrinho'); } }
  else if (d.meta) {
    if (!c) return abrirConta('Crie uma conta para usar o cofre de metas.');
    if (d.meta === 'x') { c.meta = null; salvar(); return abrirConta(); }
    c.meta = { id: d.meta }; metaCheck(); salvar(); notif('🎯 Meta definida: ' + prod(d.meta).nome);
  } else if (c && d.buy) {
    const it = SHOP.find(i => i[0] === d.buy); if (!it || tem(c, it[0])) return;
    if (c.s < it[2]) return notif('Saldo insuficiente. Jogue minigames para ganhar mais!');
    c.s = dinheiro(c.s - it[2]); exAdd('Loja: ' + it[1], -it[2]); darPremio(c, it[0]); salvar(); gAtualiza(); syncTemas(); notif('🛍️ ' + it[1] + ' comprado!'); refrescaCosm();
  } else if (c && d.eqp !== undefined) {
    const p = d.eqp.indexOf(':'), k = d.eqp.slice(0, p), id = d.eqp.slice(p + 1), e = eq0(c);
    if (k === 'e') { if (id) c.av = id; } else if (k === 't') { cfg.tema = id; document.body.dataset.tema = id; $('#tema').value = id; } else e[k] = id;
    salvar(); aplicaLayout(); refrescaCosm();
  } else if (d.lprev) {
    $('#modalLoja').hidden = true; document.body.dataset.layout = d.lprev; notif('👁️ Pré-visualizando por 8 segundos…'); clearTimeout(lpT);
    lpT = setTimeout(() => { aplicaLayout(); abrirLoja(); }, 8000);
  } else if (c && d.tcl) {
    const k = resgatar(c, tempo(c), +d.tcl); if (k && nivT(c) >= +d.tcl) { salvar(); notif('🎁 ' + nomeItem(k) + ' resgatado!'); syncTemas(); abrirTemporada(); }
  }
});

const ub = document.createElement('button'); ub.id = 'userBox'; ub.className = 'userbox'; $('.top').insertBefore(ub, $('.acoes'));
let ubAnt = '', saldoAnt = null;
function userBoxHtml() {
  const c = cfg.conta; if (!c) return '<span class="ub-av">👤</span><span class="ub-t"><b>Entrar</b><small>Crie sua conta</small></span>';
  let mold = ''; try { mold = molduraStyle(c); } catch (e) {}
  return `<span class="ub-av avg" style="${mold}">${c.av || '🐵'}</span><span class="ub-t"><b>${nomeFancy(c)}</b><small class="ub-s" data-ac="wal">💰 ${moeda(c.s)}</small></span>`;
}
function userBoxUpdate() {
  const c = cfg.conta, h = userBoxHtml(); if (h === ubAnt) return; ub.innerHTML = h; ubAnt = h;
  if (c && saldoAnt !== null && c.s !== saldoAnt) { const s = ub.querySelector('.ub-s'); s.classList.add(c.s > saldoAnt ? 'sobe' : 'desce'); }
  saldoAnt = c ? c.s : null;
}
setInterval(userBoxUpdate, 1000); userBoxUpdate();
ub.addEventListener('click', e => { if (cfg.conta) abaConta = e.target.closest('.ub-s') ? 'wal' : 'res'; abrirConta(); });
syncTemas(); aplicaFoco(); aplicaLayout();

const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return .2126 * r + .7152 * g + .0722 * b; };
function eventoHoje() { const l = agoraLocal(), h0 = new Date(l.getFullYear(), l.getMonth(), l.getDate()).getTime(); return EVENTOS.find(e => proxEvento(e, l).getTime() === h0); }
const festaEl = document.createElement('div'); festaEl.id = 'faixaFesta'; festaEl.className = 'faixa'; festaEl.hidden = true; $('.top').after(festaEl);
const chuvaEl = document.createElement('div'); chuvaEl.id = 'chuvaFesta'; chuvaEl.hidden = true; document.body.appendChild(chuvaEl);
const btnFesta = document.createElement('button'); btnFesta.id = 'btnFesta'; btnFesta.className = 'chip'; btnFesta.hidden = true; $('#btnFoco').after(btnFesta);
function aplicaFesta() {
  const e = eventoHoje(), b = document.body, on = e && cfg.festivo !== false; btnFesta.hidden = !e;
  if (e) btnFesta.textContent = cfg.festivo === false ? '🎉 Ligar visual festivo' : '🎉 Desligar visual festivo';
  if (!on) { b.classList.remove('festivo'); delete b.dataset.evento; festaEl.hidden = chuvaEl.hidden = true; return; }
  if (b.dataset.evento === e.id && b.classList.contains('festivo')) return;
  const [c0, c1] = e.c, fa = lum(c0) < .2 ? c1 : c0, z = fa === c0 ? c1 : c0, fb = lum(z) >= .22 ? z : '#f43f5e';
  b.style.setProperty('--fa', fa); b.style.setProperty('--fb', fb); b.style.setProperty('--emo', `'${e.e}'`); b.style.setProperty('--on', lum(fa) > .5 ? '#1d1630' : '#fff');
  b.classList.add('festivo'); b.dataset.evento = e.id;
  festaEl.innerHTML = `<span>${e.e.repeat(3)}</span><b>Hoje é ${e.n}!</b><span>Ofertas especiais no ar.</span><button class="chip" data-ev="${e.id}">Ver evento</button><span>${e.e.repeat(3)}</span>`; festaEl.hidden = false;
  chuvaEl.innerHTML = [...Array(14)].map((_, i) => `<span style="left:${(i * 7.3 + 3) % 98}%;animation-duration:${7 + (i * 1.7) % 6}s;animation-delay:${-(i * 1.3) % 9}s;font-size:${1.1 + (i % 3) * .5}rem">${e.e}</span>`).join(''); chuvaEl.hidden = false;
  const dia = agoraLocal().toDateString(); if (cfg.festaVista !== dia) { cfg.festaVista = dia; salvar(); notif(`${e.e} Hoje é ${e.n}! O site está de festa.`); }
}
document.addEventListener('click', e => { if (e.target.closest('#btnFesta')) { cfg.festivo = cfg.festivo === false; salvar(); aplicaFesta(); } });
setInterval(aplicaFesta, 60000); aplicaFesta();
