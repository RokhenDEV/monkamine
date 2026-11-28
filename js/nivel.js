
const NV_MAX = 150;
const TIERS = [['Bronze', '🥉', '#cd7f32'], ['Prata', '🥈', '#a8b2c1'], ['Ouro', '🥇', '#e0a800'], ['Platina', '💠', '#1fb3c7'], ['Diamante', '💎', '#5b7cff']];
const xpPara = n => 100 * n + 20 * n * (n - 1);
function nivelDe(xp) { let n = 0; while (n < NV_MAX && xp >= xpPara(n + 1)) n++; return n; }
function tierDe(n) {
  if (n >= NV_MAX) return { nome: 'Lendário', emoji: '👑', cor: '#e11d8f' };
  const g = Math.floor(n / 10), [nome, emoji, cor] = TIERS[Math.floor(g / 3)];
  return { nome: `${nome} ${g % 3 + 1}`, emoji, cor };
}
const diaNum = () => { if (DIA_MS < 864e5) return Math.floor(Date.now() / DIA_MS); const l = agoraLocal(); return Math.floor((l.getTime() - l.getTimezoneOffset() * 60000) / 864e5); };
function tarefas(c) { if (!c.tr || c.tr.d !== diaNum()) c.tr = { d: diaNum(), a: 0, j: 0, v: [], w: 0, c: 0, r: 0, f: {}, ok: 0 }; return c.tr; }
const ini = c => { c.nv = c.nv || { x: 0, ta: 0, tj: 0 }; c.cq = c.cq || {}; c.st = c.st || {}; c.sq = c.sq || { n: 0, m: 0, u: -1 }; c.rb = c.rb || 0; tarefas(c); return c; };
function infoNivel(c) { ini(c); const n = nivelDe(c.nv.x), a = xpPara(n), b = n >= NV_MAX ? a : xpPara(n + 1); return { n, t: tierDe(n), feito: c.nv.x - a, falta: b - a, pct: n >= NV_MAX ? 100 : Math.round((c.nv.x - a) / (b - a) * 100) }; }
const nivelInner = c => { const i = infoNivel(c); return `<small class="nvlinha" style="color:${i.t.cor}"><b>${i.t.emoji} ${i.t.nome}</b> · Nível ${i.n}</small><div class="xpbar"><i style="width:${i.pct}%;background:${i.t.cor}"></i></div><small>${i.n >= NV_MAX ? 'Nível máximo!' : `${i.feito} / ${i.falta} XP para o nível ${i.n + 1}`}</small>`; };
const nivelBadgeHTML = c => `<div id="nvbox">${nivelInner(c)}</div>`;
const molduraStyle = c => (typeof molduraCosm === 'function' && molduraCosm(c)) || `box-shadow:0 0 0 3px ${infoNivel(c).t.cor}`;

const fila = []; let ocupado = false;
function proximo() { const t = fila.shift(); if (!t) { ocupado = false; return; } ocupado = true; notif(t); setTimeout(proximo, 2600); }
function avisar(t) { fila.push(t); if (!ocupado) proximo(); }

function ganharXP(n) {
  const c = cfg.conta; if (!c || n <= 0) return; ini(c);
  const antes = nivelDe(c.nv.x); c.nv.x += Math.round(n); const depois = nivelDe(c.nv.x);
  if (depois > antes) avisar(`⬆️ Nível ${depois}: ${tierDe(depois).emoji} ${tierDe(depois).nome}`);
}

const CQ = [
  ['c1', '🛍️', 'Primeira compra', 'Faça o seu primeiro pedido', c => c.p.some(p => !p.x && !(p.bo && !p.bo.ok))],
  ['c5', '🛒', 'Cliente fiel', 'Faça 5 pedidos', c => c.p.filter(p => !p.x).length >= 5],
  ['c15', '🏪', 'Super cliente', 'Faça 15 pedidos', c => c.p.filter(p => !p.x).length >= 15],
  ['sd', '🎮', 'Comprou jogando', 'Pague um pedido com o saldo dos minigames', c => c.p.some(p => !p.x && String(p.g).startsWith('saldo'))],
  ['bol', '🧾', 'Boleto em dia', 'Pague um boleto', c => c.p.some(p => p.bo && p.bo.ok)],
  ['cup', '🎟️', 'Dupla de cupons', 'Use 2 cupons na mesma compra', c => c.st.cup2],
  ['rlf', '🚚', 'Frete de graça', 'Ganhe um cupom de frete grátis na roleta', c => c.st.f],
  ['rlb', '🎰', 'Sorte grande', 'Ganhe um cupom de 40% ou 50% na roleta', c => c.st.big],
  ['ent', '📦', 'Chegou!', 'Receba um pedido', c => c.p.some(entregue)],
  ['ava', '⭐', 'Cliente que opina', 'Avalie uma entrega', c => c.p.some(p => p.v)],
  ['dw5', '♥', 'Colecionador', 'Tenha 5 itens na lista de desejos', c => c.w.length >= 5],
  ['j1', '🕹️', 'Primeiros passos', 'Jogue por 5 minutos nos minigames', c => c.nv.tj >= 300],
  ['j60', '🏆', 'Mestre dos jogos', 'Jogue por 1 hora nos minigames', c => c.nv.tj >= 3600],
  ['a1', '⏱️', 'Presença', 'Fique ativo por 1 hora', c => c.nv.ta >= 3600],
  ['a10', '⌛', 'Morador do site', 'Fique ativo por 10 horas', c => c.nv.ta >= 36000],
  ['s50', '💰', 'Cofrinho', 'Junte R$ 50 de saldo', c => c.s >= 50],
  ['t1', '📅', 'Tarefeiro', 'Conclua as tarefas de um dia', c => c.sq.n >= 1],
  ['t3', '🔥', 'Em chamas', '3 dias seguidos de tarefas', c => c.sq.m >= 3],
  ['t7', '🌟', 'Constância', '7 dias seguidos de tarefas', c => c.sq.m >= 7],
  ['n10', '🥉', 'Bronze 2', 'Chegue ao nível 10', c => nivelDe(c.nv.x) >= 10],
  ['n30', '🥈', 'Prata', 'Chegue ao nível 30', c => nivelDe(c.nv.x) >= 30],
  ['n60', '🥇', 'Ouro', 'Chegue ao nível 60', c => nivelDe(c.nv.x) >= 60],
  ['n90', '💠', 'Platina', 'Chegue ao nível 90', c => nivelDe(c.nv.x) >= 90],
  ['n120', '💎', 'Diamante', 'Chegue ao nível 120', c => nivelDe(c.nv.x) >= 120],
  ['n150', '👑', 'Lendário', 'Chegue ao nível 150', c => nivelDe(c.nv.x) >= 150]
];
function conquistasTick(c) {
  ini(c);
  CQ.forEach(([id, e, nome, , ok]) => { if (!c.cq[id] && ok(c)) { c.cq[id] = Date.now(); ganharXP(50); avisar(`🏆 Conquista: ${e} ${nome}`); } });
}
const simboloHTML = c => { const q = c.me && CQ.find(x => x[0] === c.me); return (q ? `<span class="simb" title="${q[2]}">${q[1]}</span>` : '') + (typeof simboloExtra === 'function' ? simboloExtra(c) : ''); };
function conquistasHTML(c) {
  ini(c);
  return `<h3>Conquistas <small>${Object.keys(c.cq).length} de ${CQ.length}</small></h3><p><small>Equipe uma conquista como símbolo do seu perfil.</small></p>${c.me ? '<button class="chip" data-eq="">Remover símbolo</button>' : ''}
    <div class="cqgrid">${CQ.map(([id, e, nome, desc]) => { const on = c.cq[id]; return `<div class="cq ${on ? 'on' : ''}"><span class="cqe">${on ? e : '🔒'}</span><b>${nome}</b><small>${desc}</small>${on ? (c.me === id ? '<span class="cupom">Equipado</span>' : `<button class="chip" data-eq="${id}">Equipar</button>`) : ''}</div>`; }).join('')}</div>`;
}

const TAREFAS = [
  { id: 'at', emoji: '⏱️', nome: 'Fique 5 minutos ativo no site', meta: 300, val: t => t.a, tempo: 1 },
  { id: 'jg', emoji: '🎮', nome: 'Jogue por 3 minutos nos minigames', meta: 180, val: t => t.j, tempo: 1 },
  { id: 'pv', emoji: '🔎', nome: 'Veja 3 produtos diferentes', meta: 3, val: t => t.v.length },
  { id: 'dw', emoji: '♡', nome: 'Salve 1 item na lista de desejos', meta: 1, val: t => t.w },
  { id: 'ca', emoji: '🛒', nome: 'Coloque 2 itens no carrinho', meta: 2, val: t => t.c },
  { id: 'rl', emoji: '🎡', nome: 'Gire a roleta de cupons', meta: 1, val: t => t.r }
];
const fmtTar = (k, v) => k.tempo ? `${Math.floor(v / 60)}/${k.meta / 60} min` : `${v}/${k.meta}`;
function tarefasTick(c) {
  const t = tarefas(c); let n = 0;
  TAREFAS.forEach(k => { if (k.val(t) >= k.meta) { n++; if (!t.f[k.id]) { t.f[k.id] = 1; ganharXP(30); avisar(`✅ Tarefa concluída: ${k.nome}`); } } });
  if (n === TAREFAS.length && !t.ok) {
    t.ok = 1; c.rb = (c.rb || 0) + 1; ganharXP(100);
    const hoje = diaNum(); c.sq.n = c.sq.u === hoje - 1 ? c.sq.n + 1 : 1; c.sq.u = hoje; c.sq.m = Math.max(c.sq.m, c.sq.n);
    avisar('🎁 Tarefas concluídas! Você ganhou 1 giro bônus na roleta');
  }
}
function tarefasHTML(c) {
  ini(c); const t = tarefas(c), feitas = TAREFAS.filter(k => k.val(t) >= k.meta).length;
  return `<div class="tarbonus"><img src="img/confete.png" alt=""><div><b>Complete todas e ganhe 1 giro bônus na roleta</b><small>${t.ok ? '✅ Bônus de hoje já coletado' : `${feitas} de ${TAREFAS.length} concluídas`}</small></div></div>
    ${TAREFAS.map(k => { const v = Math.min(k.val(t), k.meta), ok = v >= k.meta; return `<div class="tarefa ${ok ? 'feita' : ''}"><span class="te">${ok ? '✅' : k.emoji}</span><div><b>${k.nome}</b><div class="barra"><i style="width:${v / k.meta * 100}%"></i></div></div><small>${fmtTar(k, v)}</small></div>`; }).join('')}
    <p><small>As tarefas renovam todo dia. Sequência atual: ${c.sq.n} dia(s). Giros bônus guardados: ${c.rb}.</small></p><button class="pri" data-acao="irRoleta">🎡 Ir para a roleta</button>`;
}
function refrescar() {
  const c = cfg.conta, m = $('#modalConta'); if (!c || m.hidden) return;
  const box = $('#nvbox'); if (box) box.innerHTML = nivelInner(c);
  const ab = m.querySelector('.abaconta'); if (ab && abaConta === 'tar') ab.innerHTML = tarefasHTML(c);
}
function tar(f) { const c = cfg.conta; if (!c) return; ini(c); f(c.tr); tarefasTick(c); conquistasTick(c); salvar(); refrescar(); }

function onCompra(r, ped) { const c = cfg.conta; ini(c); if (r.sel.length >= 2) c.st.cup2 = 1; if (!ped.bo) ganharXP(Math.round(r.t / 5 * (r.m === 'sd' ? 1 : 0.5))); conquistasTick(c); salvar(); refrescar(); }
function onPagamentoBoleto(p) { const c = cfg.conta; ini(c); ganharXP(Math.round(p.t / 10)); conquistasTick(c); salvar(); }
function onRoleta(p) { const c = cfg.conta; ini(c); if (p === 'F') c.st.f = 1; if (p >= 40) c.st.big = 1; tar(t => { t.r = 1; }); }
const _abrirProduto = abrirProduto; abrirProduto = id => { _abrirProduto(id); tar(t => { if (!t.v.includes(id)) t.v.push(id); }); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !cfg.conta) return; const d = b.dataset;
  if (d.id || d.mais || d.comprar) tar(t => { t.c++; });
  else if (d.w && !(cfg.conta.w || []).includes(d.w)) tar(t => { t.w++; });
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !cfg.conta) return; const d = b.dataset;
  if (d.eq !== undefined) { cfg.conta.me = d.eq || null; salvar(); abrirConta(); }
  else if (d.acao === 'irRoleta') { $('#modalConta').hidden = true; abrirRoleta(); }
});

let ultAtv = Date.now();
['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach(ev => addEventListener(ev, () => { ultAtv = Date.now(); }, { passive: true }));
setInterval(() => {
  const c = cfg.conta; if (!c || document.hidden || Date.now() - ultAtv > 60000) return;
  ini(c); const jogando = !$('#modalJogos').hidden;
  c.nv.ta += 6; c.tr.a += 6; if (jogando) { c.nv.tj += 6; c.tr.j += 6; }
  ganharXP(jogando ? 3 : 1); tarefasTick(c); conquistasTick(c); salvar(); refrescar();
}, 6000);
