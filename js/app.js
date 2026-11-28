const $ = s => document.querySelector(s);
const TEMAS = { claro: 'Claro', escuro: 'Escuro', neon: 'Neon', sunset: 'Sunset' };
const DIAS = [
  ['Domingo de ofertas', 'Casa e cozinha com desconto até a meia-noite'],
  ['Segunda dos games', 'Consoles e acessórios em promoção'],
  ['Terça do áudio', 'Fones e caixas de som com preço reduzido'],
  ['Quarta de eletrônicos', 'Celulares, relógios e periféricos'],
  ['Quinta da moda', 'Tênis e calçados a preços especiais'],
  ['Sexta de novidades', 'Os lançamentos da semana chegaram'],
  ['Sábado de brinquedos', 'Monte, brinque e economize']
];
let cfg = {};
try { cfg = JSON.parse(localStorage.getItem('lumi:cfg') || '{}'); } catch (e) {}
cfg.carrinho = cfg.carrinho || [];
const salvar = () => { try { localStorage.setItem('lumi:cfg', JSON.stringify(cfg)); } catch (e) {} };
let filtro = 'Todos', termo = '', bannerIdx = 0, banners = [];
let fOrd = 'rel', fMarca = '', fMax = 0, fOf = false, pag = 1, chaveAnt = '';
const ROT = { Nacionais: '🚚 Nacionais', Internacionais: '✈️ Internacionais' };
const CATEMO = { Nacionais: '🚚', Internacionais: '✈️', Games: '🎮', Eletrônicos: '📱', Áudio: '🎧', Casa: '🏠', Moda: '👗', Esportes: '⚽', Livros: '📚', Beleza: '💄', Brinquedos: '🧸', Informática: '💻', 'Peças de PC': '🧩', Todos: '🛒', Pet: '🐶', Ferramentas: '🔧', Automotivo: '🚗', Papelaria: '✏️' };
const pv = p => p.precoBase * (1 - p.desconto / 100);
const okCat = p => filtro === 'Todos' || (filtro === 'Nacionais' ? p.origem === cfg.pais : filtro === 'Internacionais' ? p.origem !== cfg.pais : p.cat === filtro);
const okFiltros = p => (!fMarca || p.marca === fMarca) && (!fOf || p.desconto > 0) && (!fMax || pv(p) * pais().taxa * pais().fator <= fMax);
const ordenar = l => fOrd === 'rel' ? l : [...l].sort({ menor: (a, b) => pv(a) - pv(b), maior: (a, b) => pv(b) - pv(a), desc: (a, b) => b.desconto - a.desconto, az: (a, b) => a.nome.localeCompare(b.nome) }[fOrd]);

const pais = () => PAISES[cfg.pais];
const moeda = v => new Intl.NumberFormat(pais().locale, { style: 'currency', currency: pais().moeda }).format(v * pais().taxa * pais().fator);
const agoraLocal = () => new Date(new Date().toLocaleString('en-US', { timeZone: pais().tz }));

function card(p) {
  const d = p.desconto, v = p.precoBase * (1 - d / 100), ext = p.origem !== cfg.pais, st = stat(p);
  return `<article class="card" data-pid="${p.id}">
    <div class="arte" style="background:linear-gradient(135deg,${p.cores[0]},${p.cores[1]})"><span>${p.emoji}</span><button class="cmp" data-cmp="${p.id}" title="Comparar produtos" aria-label="Comparar ${p.nome}">⚖️</button><img class="foto" src="img/produtos/${p.id}.jpg" alt="${p.nome}" loading="lazy" decoding="async" onerror="fotoErro(this)">${d ? `<b class="selo">-${d}%</b>` : ''}</div>
    <div class="info"><small>${p.marca}</small><h3>${p.nome}</h3><p>${p.desc}</p>
    <div class="preco">${d ? `<s>${moeda(p.precoBase)}</s>` : ''}<strong>${moeda(v)}</strong></div>
    <div class="meta"><span class="estrelas">★ ${st.nota}</span><span>${fmtVend(st.vend)} vendidos</span></div><small class="prazo">${ext ? '✈️ Internacional · cerca de 1 mês' : '🚚 Nacional · cerca de 1 semana'}</small>
    ${botao(p)}</div></article>`;
}

const SIN = { celular: ['galaxy', 'redmi', 'smartphone'], smartphone: ['galaxy', 'redmi'], fone: ['headphone', 'airpods', 'buds'], televisao: ['tv'], console: ['playstation', 'xbox', 'switch'], tenis: ['air max', 'samba', 'chuteira'], notebook: ['aspire'], mouse: ['g203', 'mx master'] };
const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function render() {
  const pal = sem(termo).split(/\s+/).filter(Boolean), busca = pal.length > 0;
  const lista0 = PRODUTOS.filter(p => okCat(p) && okFiltros(p) && pal.every(w => { const h = p._h || (p._h = sem(`${p.nome} ${p.marca} ${p.cat} ${p.desc} ${p.id}`)); return [w, ...(SIN[w] || [])].some(x => h.includes(x)); }));
  const lista = ordenar(lista0);
  const hoje = agoraLocal().toDateString(), hash = x => [...x].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  if (!busca) {
    $('#ofertas').innerHTML = PRODUTOS.filter(p => p.tags.includes('oferta')).sort((x, y) => hash(hoje + x.id) - hash(hoje + y.id)).slice(0, 10).map(card).join('');
    $('#novos').innerHTML = PRODUTOS.filter(p => p.tags.includes('novo')).map(card).join('');
    $('#topv').innerHTML = [...PRODUTOS].sort((a, b) => stat(b).vend - stat(a).vend).slice(0, 10).map(card).join('');
    $('#catTiles').innerHTML = ['Nacionais', 'Internacionais', ...new Set(PRODUTOS.map(p => p.cat))].map(c => `<button class="cattile" data-cat="${c}"><span>${CATEMO[c] || '🛍️'}</span>${c}</button>`).join('');
  }
  $('#secOfertas').hidden = $('#secNovos').hidden = $('#secTop').hidden = $('#secCats').hidden = busca;
  $('#tituloCat').textContent = busca ? `Resultados para “${termo}” (${lista.length})` : 'Catálogo';
  const chave = [filtro, termo, fOrd, fMarca, fMax, fOf, cfg.pais].join('|'); if (chave !== chaveAnt) { pag = 1; chaveAnt = chave; }
  $('#verMais').innerHTML = lista.length > pag * 24 ? `<button class="pri" data-vm="1">Ver mais produtos (${lista.length - pag * 24})</button>` : '';
  $('#catalogo').innerHTML = lista.slice(0, pag * 24).map(card).join('') || '<p>Nenhum produto encontrado. Tente outro termo ou outra categoria.</p>';
  const cats = ['Todos', 'Nacionais', 'Internacionais', ...new Set(PRODUTOS.map(p => p.cat))];
  $('#filtros').innerHTML = cats.map(c => `<button class="chip ${c === filtro ? 'on' : ''}" data-cat="${c}">${ROT[c] || ((CATEMO[c] || '🛍️') + ' ' + c)}</button>`).join('');
  $('#btnPais').textContent = `${pais().flag} ${pais().moeda}`; $('#fMax').placeholder = 'até ' + pais().moeda;
  $('#nDesejos').textContent = (cfg.conta?.w || []).length;
  $('#carrinho').textContent = cfg.carrinho.length;
  montarBanners();
}

function bf(y) { const d = new Date(y, 10, 1); d.setDate(1 + (5 - d.getDay() + 7) % 7 + 21); return d; }
function montarBanners() {
  const hoje = agoraLocal(), y = hoje.getFullYear(), dia = DIAS[hoje.getDay()];
  banners = [{ t: dia[0], s: dia[1], img: 'promo', c: ['#1d4ed8', '#0ea5e9'], tag: 'Oferta do dia', emo: '🔥' }];
  EVENTOS.map(e => [e.e + ' ' + e.n, proxEvento(e, hoje), e.c, e]).forEach(([n, d, c, ev]) => {
    const f = Math.ceil((d - hoje) / 864e5);
    if (f >= 0 && f <= 30) banners.push(f ? { t: n, s: `Faltam ${f} dias. Ofertas especiais a caminho.`, img: 'calendario', c, tag: 'Evento', ev: ev.id, alvo: d.getTime(), emo: ev.e } : { t: n, s: 'É hoje! Aproveite as ofertas do dia.', img: 'confete', c, tag: 'Evento', ev: ev.id, alvo: d.getTime(), emo: ev.e });
  });
  PRODUTOS.filter(p => p.desconto >= 10).sort((a, b) => b.desconto - a.desconto).slice(0, 4).forEach(p => banners.push({ t: p.nome, s: `${p.desconto}% de desconto: de ${moeda(p.precoBase)} por ${moeda(pv(p))}`, c: p.cores, tag: `-${p.desconto}% hoje`, emo: p.emoji, pid: p.id }));
  banners.push({ t: 'Loja de customização', s: 'Banners e fontes para o seu nome, molduras, símbolos e temas, de Comum a Mítico.', c: ['#7c3aed', '#ec4899'], tag: 'Customização', emo: '🛍️', big: 1, go: 'loja', cta: 'Abrir a loja' },
    { t: 'Minigames', s: 'Fazendinha, xadrez, blackjack, quiz e mais. Jogue com calma e junte saldo!', c: ['#059669', '#22d3ee'], tag: 'Jogos', emo: '🎮', big: 1, go: 'jogos', cta: 'Jogar agora' },
    { t: 'Temporada do mês', s: 'Suba de nível e resgate molduras, temas e símbolos exclusivos.', c: ['#f59e0b', '#ef4444'], tag: 'Temporada', emo: '🌟', big: 1, go: 'temp', cta: 'Ver recompensas' });
  banners.push({ t: 'Frete grátis nos produtos do seu país', s: 'Importados com frete de apenas 10% do valor.', img: 'caminhao', c: ['#0f172a', '#2563eb'], tag: 'Frete', emo: '🚚' },
    { t: 'Ofertas relâmpago', s: 'Aproveite: os preços voltam ao normal à meia-noite.', img: 'relampago', c: ['#b45309', '#f59e0b'], tag: 'Relâmpago', emo: '⚡' });
  mostrarBanner();
}
function mostrarBanner() {
  const n = banners.length; bannerIdx = (bannerIdx % n + n) % n;
  const b = banners[bannerIdx];
  $('#banner').innerHTML = `<div class="bn" style="--b1:${b.c[0]};--b2:${b.c[1]}">
    <div class="bdeco">${[...Array(8)].map((_, i) => `<span style="left:${(i * 13 + 5) % 95}%;top:${(i * 29 + 8) % 80}%;animation-delay:${i * .5}s;font-size:${1.2 + (i % 3) * .6}rem">${b.emo || '✨'}</span>`).join('')}</div>
    <div class="btxt"><span class="btag">${b.tag || 'Monkamine'}</span><h1>${b.t}</h1><p>${b.s}</p>
    ${b.alvo ? `<div class="bcron">⏳ <span class="cron" data-alvo="${b.alvo}"></span></div>` : ''}
    ${b.go ? `<button class="bcta" data-go="${b.go}">${b.cta}</button>` : b.pid ? `<button class="bcta" data-pid="${b.pid}">Ver produto</button>` : b.ev ? `<button class="bcta" data-ev="${b.ev}">Ver evento</button>` : '<button class="bcta" data-bn="1">Próxima oferta</button>'}</div>
    ${b.big ? `<div class="bprod"><span>${b.emo}</span></div>` : b.pid ? `<div class="bprod"><span>${b.emo}</span><img class="foto" src="img/produtos/${b.pid}.jpg" alt="" onerror="fotoErro(this)"></div>` : `<img src="img/${b.img}.png" alt="">`}
    <button class="bseta e" data-bn="-1" aria-label="Anterior">‹</button><button class="bseta d" data-bn="1" aria-label="Próximo">›</button>
    <div class="pontos">${banners.map((_, i) => `<i data-bi="${i}" class="${i === bannerIdx ? 'on' : ''}"></i>`).join('')}</div><div class="prog"><i></i></div></div>`;
  if (typeof tickExtras === 'function') tickExtras();
}

function tick() {
  const c = pais();
  $('#relogio').textContent = new Date().toLocaleString(c.locale, { timeZone: c.tz, weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const s = Math.floor(((Math.floor(Date.now() / 216e5) + 1) * 216e5 - Date.now()) / 1000);
  $('#contagem').textContent = 'termina em ' + [s / 3600 | 0, (s % 3600) / 60 | 0, s % 60].map(x => String(x).padStart(2, '0')).join(':');
}

function abrirPais() {
  $('#listaPais').innerHTML = Object.entries(PAISES).map(([k, c]) => `<button class="chip" data-pais="${k}">${c.flag} ${c.nome} (${c.moeda})</button>`).join('');
  $('#modalPais').hidden = false;
}

document.addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.pais) { cfg.pais = t.dataset.pais; salvar(); $('#modalPais').hidden = true; render(); tick(); }
  else if (t.dataset.cat) { filtro = t.dataset.cat; render(); }
  else if (t.dataset.id) { cfg.carrinho.push(t.dataset.id); salvar(); notif('🛒 ' + prod(t.dataset.id).nome + ' adicionado ao carrinho'); $('#carrinho').textContent = cfg.carrinho.length; const o = t.textContent; t.textContent = 'Adicionado ao carrinho'; setTimeout(() => { t.textContent = o; }, 1200); }
  else if (t.id === 'btnPais') abrirPais();
  else if (t.dataset.bn) { bannerIdx += +t.dataset.bn; mostrarBanner(); }
  else if (t.dataset.bi !== undefined) { bannerIdx = +t.dataset.bi; mostrarBanner(); }
});
$('#busca').addEventListener('input', e => { termo = e.target.value.trim(); $('#limpaBusca').hidden = !termo; clearTimeout(window.tB); window.tB = setTimeout(render, 180); });
$('#busca').addEventListener('keydown', e => { if (e.key === 'Enter') $('#secCatalogo').scrollIntoView({ behavior: 'smooth' }); });
$('#tema').innerHTML = Object.entries(TEMAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
$('#tema').addEventListener('change', e => { cfg.tema = e.target.value; salvar(); document.body.dataset.tema = cfg.tema; });
cfg.tema = cfg.tema || 'claro';
$('#tema').value = cfg.tema; document.body.dataset.tema = cfg.tema;

if (!cfg.pais) { cfg.pais = 'BR'; abrirPais(); }
render(); tick();
setInterval(tick, 1000);
setInterval(() => { bannerIdx++; mostrarBanner(); }, 6000);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prod = id => PRODUTOS.find(p => p.id === id);
const preco = p => p.precoBase * (1 - p.desconto / 100);
const ETAPAS_EXT = [[0, 'Pedido confirmado'], [3, 'Despachado do país de origem'], [10, 'Em trânsito internacional'], [20, 'Em fiscalização aduaneira'], [27, 'Saiu para entrega'], [30, 'Entregue']];
const ETAPAS_NAC = [[0, 'Pedido confirmado'], [1, 'Em separação'], [2, 'Com a transportadora'], [5, 'Em rota de entrega'], [7, 'Entregue']];

const b64 = u8 => btoa([...u8].map(c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function deflate(data, comprimir) {
  const s = new (comprimir ? CompressionStream : DecompressionStream)('deflate-raw'), w = s.writable.getWriter();
  w.write(data); w.close();
  return new Uint8Array(await new Response(s.readable).arrayBuffer());
}
const gerarCodigo = async () => 'LUMI-' + b64(await deflate(new TextEncoder().encode(JSON.stringify(cfg.conta)), true));
const lerCodigo = async c => JSON.parse(new TextDecoder().decode(await deflate(unb64(c.trim().replace(/^LUMI-/, '')), false)));

function status(p) {
  const dias = (Date.now() - p.d) / DIA_MS, et = p.e ? ETAPAS_EXT : ETAPAS_NAC, prazo = p.e ? 30 : 7;
  let s = et[0][1]; et.forEach(([d, n]) => { if (dias >= d) s = n; });
  return { s, prev: new Date(p.d + prazo * DIA_MS), pct: Math.min(100, dias / prazo * 100) };
}
const pedidoHTML = p => {
  if (p.bo && !p.bo.ok) return boletoCardHTML(p);
  const s = status(p), loc = pais().locale;
  return `<div class="pedido"><div class="linha"><b>Pedido ${codPedido(p)} · ${new Date(p.d).toLocaleDateString(loc)}</b><b>${moeda(p.t)}</b></div>
    <p>${p.i.map(([id, q]) => `${q}× ${prod(id)?.nome ?? id}`).join(', ')}${p.a ? `<br>Entrega em ${esc(p.a)}. Pagamento: ${p.g}.` : ''}</p>
    ${s.pct < 100 ? '<img class="mini" src="img/caminhao.png" alt="">' : '<img class="mini" src="img/porta.png" alt="">'}<div class="barra"><i style="width:${s.pct}%"></i></div>
    <small>${s.s}.${s.pct < 100 ? ' Previsão de entrega: ' + s.prev.toLocaleDateString(loc) : ''}</small>${podeCancelar(p) ? `<br><button class="chip" data-acao="cancelar" data-d="${p.d}">Cancelar pedido</button> <small>Cancelamento liberado por mais <b data-bo="${p.d + DIA_MS}"></b></small>` : '<br><small>O prazo de cancelamento (24 horas após a compra) terminou.</small>'}</div>`;
};

function atualizarBotaoConta() { $('#btnConta').textContent = cfg.conta ? `${cfg.conta.av || '🐵'} ${cfg.conta.n}` : '👤 Entrar'; }

async function abrirConta(msg = '') {
  const c = cfg.conta, box = $('#contaCorpo'), aberto = !$('#modalConta').hidden; if (c) norm(c);
  const slAbas = aberto && box.querySelector('.abas') ? box.querySelector('.abas').scrollLeft : 0, slTopo = aberto ? box.scrollTop : 0;
  if (!c) {
    box.innerHTML = `<h2>Sua conta</h2><p>${msg || 'Crie uma conta para guardar seus pedidos.'}</p>
      <input id="cNome" placeholder="Seu nome (até 10 palavras)" maxlength="60" autocomplete="off"><input id="cSenha" type="password" placeholder="Crie uma senha (mínimo 4 caracteres)" autocomplete="new-password"><button class="pri" data-acao="criar">Criar conta</button>
      <hr><p><small>Já tem conta? Cole o código curto ou escolha o arquivo de save e digite a senha.</small></p><textarea id="cCod" rows="2" placeholder="Código de save"></textarea><input id="cArq" type="file" accept=".monka,.txt"><input id="cSenhaE" type="password" placeholder="Senha da conta" autocomplete="current-password">
      <button class="chip" data-acao="entrar">Entrar</button><button class="chip" data-fechar>Fechar</button>
      <p id="cErro" class="erro"></p>`;
  } else {
    const cod = '';
    box.innerHTML = contaHTML(c, cod);
    if (aberto) { const nv = box.querySelector('.abas'); if (nv) nv.scrollLeft = slAbas; box.scrollTop = slTopo; }
  }
  atualizarBotaoConta(); if (!aberto) render();
  $('#modalConta').hidden = false;
}

function abrirCarrinho() {
  const q = {}; cfg.carrinho.forEach(id => q[id] = (q[id] || 0) + 1);
  const ids = Object.keys(q); let t = 0, fr = 0, im = 0, ic = 0;
  const linhas = ids.map(id => {
    const p = prod(id), ext = p.origem !== cfg.pais, v = preco(p) * q[id], f = ext ? v * TX_FRETE : 0, i1 = ext ? v * TX_IMP : 0, i2 = ext ? v * TX_ICMS : 0;
    t += v; fr += f; im += i1; ic += i2;
    return `<div class="cl"><div class="linha"><span>${p.emoji} ${p.nome}</span><span><button class="chip" data-menos="${id}">-</button> ${q[id]} <button class="chip" data-mais="${id}">+</button></span></div>
      <div class="cl-i"><span class="origem ${ext ? 'int' : 'nac'}">${ext ? '✈️ Internacional' : '🚚 Nacional'}</span><small>${q[id]} × ${moeda(preco(p))} = ${moeda(v)}${ext ? ` · frete ${moeda(f)} · importação ${moeda(i1)} · ICMS ${moeda(i2)}` : ' · frete grátis, sem imposto'}</small><b>${moeda(v + f + i1 + i2)}</b></div></div>`;
  }).join('') || '<p>Seu carrinho está vazio. Que tal pensar se você precisa mesmo de algo antes de comprar?</p>';
  $('#cartCorpo').innerHTML = `<h2>Carrinho</h2>${linhas}
    ${ids.length ? `<div class="extrato"><div class="linha"><span>Subtotal dos produtos</span><span>${moeda(t)}</span></div><div class="linha"><span>Frete</span>${fr > 0 ? `<span>${moeda(fr)}</span>` : '<b class="verde">Grátis</b>'}</div>${im > 0 ? `<div class="linha"><span>Taxa de importação</span><span>${moeda(im)}</span></div><div class="linha"><span>ICMS</span><span>${moeda(ic)}</span></div>` : ''}
      <div class="linha total"><span>Total estimado</span><b>${moeda(t + fr + im + ic)}</b></div></div><p><small>Cupons e descontos do método de pagamento são aplicados na tela seguinte.</small></p><button class="pri" data-acao="finalizar">Ir para o pagamento</button>` : ''}
    <button class="chip" data-fechar>Fechar</button>`;
  $('#modalCarrinho').hidden = false;
}
const mexer = () => { salvar(); $('#carrinho').textContent = cfg.carrinho.length; abrirCarrinho(); };

document.addEventListener('click', async e => {
  const t = e.target, a = t.dataset.acao;
  if (t.closest('#btnCarrinho')) abrirCarrinho();
  else if (t.closest('#btnConta')) abrirConta();
  else if (t.dataset.mais) { cfg.carrinho.push(t.dataset.mais); notif('🛒 ' + prod(t.dataset.mais).nome + ' adicionado ao carrinho'); mexer(); }
  else if (t.dataset.menos) { const i = cfg.carrinho.indexOf(t.dataset.menos); if (i > -1) { cfg.carrinho.splice(i, 1); notif('🗑️ ' + prod(t.dataset.menos).nome + ' removido do carrinho'); } mexer(); }
  else if (t.hasAttribute('data-fechar')) t.closest('.modal').hidden = true;
  else if (t.classList.contains('modal') && t.id !== 'modalPais') t.hidden = true;
  else if (a === 'criar') {
    const n = $('#cNome').value.trim().replace(/\s+/g, ' '), sn = $('#cSenha').value;
    if (!n) { $('#cErro').textContent = 'Digite seu nome para criar a conta.'; return; }
    if (n.split(' ').length > 10) { $('#cErro').textContent = 'Use no máximo 10 palavras no nome.'; return; }
    if (sn.length < 4) { $('#cErro').textContent = 'Crie uma senha com pelo menos 4 caracteres.'; return; }
    cfg.conta = { n, p: [] }; await definirSenha(cfg.conta, sn); salvar(); abrirConta();
  } else if (a === 'entrar') {
    try {
      const arq = $('#cArq').files[0], c = await lerSave(arq ? await arq.text() : $('#cCod').value, $('#cSenhaE').value);
      if (!c.n || !Array.isArray(c.p)) throw 0;
      cfg.conta = c; salvar(); abrirConta();
    } catch (err) { $('#cErro').textContent = 'Não foi possível entrar. Confira o código (ou arquivo) e a senha.'; }
  } else if (a === 'copiar') {
    const ta = $('#cCodigo'); ta.select();
    try { await navigator.clipboard.writeText(ta.value); } catch (err) { document.execCommand('copy'); }
    t.textContent = 'Copiado!';
  } else if (a === 'sair') {
    if (confirm('Você salvou a sua conta (código ou arquivo) e lembra da senha? Sem isso não será possível recuperá-la.')) { cfg.conta = null; salvar(); abrirConta(); }
  } else if (a === 'finalizar') {
    if (!cfg.conta) { $('#modalCarrinho').hidden = true; return abrirConta('Crie uma conta para finalizar a compra.'); }
    if (cfg.carrinho.length) abrirCheckout();
  }
});
atualizarBotaoConta();

const norm = c => {
  c.a = c.a || []; c.ad = c.ad || 0; c.s = c.s || 0; c.pt = c.pt || 0; c.cp = c.cp || []; c.g = c.g || { m: 0, e: '😀' };
  c.w = (c.w || []).map(x => typeof x === 'string' ? x : x.id);
};
const TX_FRETE = 0.10, TX_NAC = 0, TX_IMP = 0.20, TX_ICMS = 0.17;
const nomeImposto = () => cfg.pais === 'BR' ? 'ICMS' : 'Impostos locais';
const fmtEnd = e => e.l || `${e.rua}, ${e.num}${e.comp ? ' - ' + e.comp : ''}, ${e.bairro}, ${e.cid}-${e.uf}, CEP ${e.cep}`;
const luhn = n => n.length >= 13 && n.length <= 19 && [...n].reverse().reduce((s, d, i) => { d = +d; if (i % 2) { d *= 2; if (d > 9) d -= 9; } return s + d; }, 0) % 10 === 0;
const contarCarrinho = () => { const q = {}; cfg.carrinho.forEach(id => q[id] = (q[id] || 0) + 1); return q; };

function ckTotal() {
  const c = cfg.conta, q = contarCarrinho(), m = document.querySelector('input[name=pg]:checked').value;
  const sel = [...document.querySelectorAll('input[name=cup]:checked')].map(x => +x.value);
  let k = 1, freteCupom = false;
  sel.forEach(i => { const d = c.cp[i]; if (d === 'F') freteCupom = true; else k *= 1 - d / 100; });
  let t = 0, nac = 0, imp = 0, icms = 0, frete = 0;
  Object.keys(q).forEach(id => {
    const p = prod(id), v = preco(p) * q[id] * k; t += v;
    if (p.origem === cfg.pais) nac += v * TX_NAC; else { imp += v * TX_IMP; icms += v * TX_ICMS; frete += v * TX_FRETE; }
  });
  const freteOrig = frete; if (freteCupom) frete = 0;
  const cartao = m === 'cc' || m === 'cd', n = m === 'cc' ? +$('#ckParc').value : 1, j = n > 3 ? (n - 3) * 0.02 : 0;
  const base = t + frete + nac + imp + icms, descSaldo = m === 'sd' ? base * 0.10 : 0;
  return { m, sel, t, nac, imp, icms, frete, freteCupom: freteCupom && freteOrig > 0, cartao, n, j, base, descSaldo, final: dinheiro((base - descSaldo) * (1 + j)) };
}
function ckResumo() {
  const r = ckTotal(), h = r.final / HORA;
  $('#ckCartao').hidden = !r.cartao; $('#ckParc').hidden = r.m !== 'cc'; $('#ckBoleto').hidden = r.m !== 'bo'; $('#ckNovo').hidden = $('#ckEnd').value !== 'novo';
  $('#ckResumo').innerHTML = `<div class="linha"><span>Subtotal</span><span>${moeda(r.t)}</span></div>
    <div class="linha"><span>${r.frete > 0 ? 'Frete internacional (10%)' : r.freteCupom ? 'Frete (cupom de frete grátis)' : 'Frete'}</span>${r.frete > 0 ? `<span>${moeda(r.frete)}</span>` : '<b class="verde">Grátis</b>'}</div>
    ${r.nac + r.icms > 0 ? `<div class="linha"><span>${nomeImposto()}</span><span>${moeda(r.nac + r.icms)}</span></div>` : ''}
    ${r.imp > 0 ? `<div class="linha"><span>Taxa de importação</span><span>${moeda(r.imp)}</span></div>` : ''}
    ${r.descSaldo ? `<div class="linha"><span>Desconto pagando com saldo (10%)</span><b class="verde">-${moeda(r.descSaldo)}</b></div>` : ''}
    ${r.j ? `<div class="linha"><span>Juros do parcelamento</span><span>${moeda(r.final - (r.base - r.descSaldo))}</span></div>` : ''}
    <div class="linha total"><span>Total</span><b>${moeda(r.final)}${r.m === 'cc' && r.n > 1 ? `, ${r.n}x de ${moeda(r.final / r.n)} ${r.j ? 'com juros' : 'sem juros'}` : ''}</b></div>
    ${avisoMeta(r)}`;
}
function abrirCheckout() {
  const c = cfg.conta; norm(c);
  $('#modalCarrinho').hidden = true;
  const campo = (id, ph, ex = '') => `<input id="${id}" placeholder="${ph}" autocomplete="off" ${ex}>`;
  $('#ckCorpo').innerHTML = `<h2>Finalizar compra</h2>
    <h3>Endereço de entrega</h3>
    <select id="ckEnd">${c.a.map((e, i) => `<option value="${i}" ${i === c.ad ? 'selected' : ''}>${esc(e.n)}: ${esc(fmtEnd(e))}</option>`).join('')}<option value="novo" ${c.a.length ? '' : 'selected'}>Novo endereço</option></select>
    <div id="ckNovo">${campo('eN', 'Nome do endereço (ex.: Casa)', 'maxlength="20"')}
      <div class="dupla">${campo('eCep', 'CEP', 'data-mask="cep" inputmode="numeric" maxlength="9"')}${campo('eNum', 'Número', 'data-mask="num" data-max="6" inputmode="numeric" maxlength="6"')}</div>
      ${campo('eRua', 'Rua ou avenida', 'maxlength="60"')}${campo('eComp', 'Complemento (opcional)', 'maxlength="30"')}${campo('eBairro', 'Bairro', 'maxlength="60"')}
      <div class="dupla">${campo('eCid', 'Cidade', 'data-mask="letras" maxlength="40"')}${campo('eUf', 'UF', 'data-mask="uf" maxlength="2"')}</div>
      <label><input type="checkbox" id="eSalvar" checked> Salvar e definir como padrão</label></div>
    <h3>Pagamento</h3>
    <label class="opg"><input type="radio" name="pg" value="cc" checked> 💳 Cartão de crédito</label>
    <label class="opg"><input type="radio" name="pg" value="cd"> 💳 Cartão de débito (à vista)</label>
    <label class="opg"><input type="radio" name="pg" value="sd"> 🎮 Saldo dos minigames (${moeda(c.s)}): 10% de desconto, pontos e XP em dobro, cupom de 5% e +1 giro na roleta por produto</label>
    <label class="opg"><input type="radio" name="pg" value="bo"> 🧾 Boleto bancário (vence em 24 horas)</label>
    <label class="opg off"><input type="radio" name="pg" value="px" disabled> ⚡ PIX <em>(indisponível no momento)</em></label>
    <div id="ckBoleto" class="infopg" hidden><small>O boleto vence em 24 horas. Depois de pagar, use “Verificar pagamento” para liberar o pedido: ele só é preparado após a confirmação.</small></div>
    <div id="ckCartao">${cartoesSalvosHTML()}${campo('kNum', 'Número do cartão', 'data-mask="cartao" inputmode="numeric" maxlength="19"')}${campo('kNome', 'Nome impresso no cartão', 'data-mask="letras" maxlength="30"')}
      <div class="dupla">${campo('kVal', 'Validade MM/AA', 'data-mask="val" inputmode="numeric" maxlength="5"')}${campo('kCvv', 'CVV', 'data-mask="num" data-max="3" inputmode="numeric" maxlength="3"')}</div>
      <label class="chk salvar"><input id="kSalvar" type="checkbox"> Salvar este cartão para as próximas compras (o CVV nunca é salvo)</label><select id="ckParc">${[...Array(12)].map((_, i) => `<option value="${i + 1}">${i + 1}x ${i < 3 ? 'sem juros' : 'com juros'}</option>`).join('')}</select></div>
    <h3>Cupons</h3>${c.cp.length ? c.cp.map((d, i) => `<label class="chk salvar"><input type="checkbox" name="cup" value="${i}"> ${d === 'F' ? '🚚 Frete grátis (abate o frete internacional)' : d + '% de desconto'}</label>`).join('') : '<p><small>Você não tem cupons agora. Gire a roleta diária!</small></p>'}
    <div id="ckResumo"></div>
    <label><input type="checkbox" id="ckPensei"> Pensei bem e realmente preciso destes itens.</label><br>
    <button class="pri" data-acao="pagar">Confirmar compra</button><button class="chip" data-fechar>Cancelar</button><p id="ckErro" class="erro"></p>`;
  $('#modalCheckout').hidden = false; ckResumo();
}
document.addEventListener('change', e => { if (e.target.closest('#modalCheckout')) ckResumo(); });

document.addEventListener('input', e => {
  const el = e.target, m = el.dataset && el.dataset.mask, so = el.value.replace(/\D/g, '');
  if (m === 'cartao') el.value = fmtCartao(so);
  else if (m === 'val') el.value = so.length > 2 ? so.slice(0, 2) + '/' + so.slice(2, 4) : so;
  else if (m === 'cep') el.value = so.length > 5 ? so.slice(0, 5) + '-' + so.slice(5, 8) : so;
  else if (m === 'num') el.value = so.slice(0, +el.dataset.max || 6);
  else if (m === 'letras') el.value = el.value.replace(/[^A-Za-zÀ-ÿ\s'-]/g, '');
  else if (m === 'uf') el.value = el.value.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2);
});

document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const a = t.dataset.acao, c = cfg.conta;
  if (a === 'padrao') { c.ad = +t.dataset.i; salvar(); abrirConta(); }
  else if (a === 'rmEnd') {
    const i = +t.dataset.i; c.a.splice(i, 1);
    c.ad = Math.max(0, Math.min(c.ad - (i < c.ad ? 1 : 0), c.a.length - 1)); salvar(); abrirConta();
  } else if (a === 'pagar') {
    const r = ckTotal(), erro = m => { $('#ckErro').textContent = m; }, v = id => $(id).value.trim(), novo = $('#ckEnd').value === 'novo';
    let end;
    if (novo) {
      end = { n: v('#eN'), cep: v('#eCep').replace(/\D/g, ''), rua: v('#eRua'), num: v('#eNum'), comp: v('#eComp'), bairro: v('#eBairro'), cid: v('#eCid'), uf: v('#eUf') };
      if (end.n.length < 2) return erro('Dê um nome ao endereço (ex.: Casa).');
      if (end.cep.length !== 8) return erro('O CEP deve ter 8 números.');
      if (end.rua.length < 3) return erro('Informe a rua ou avenida.');
      if (!end.num) return erro('Informe o número (somente números).');
      if (end.bairro.length < 2) return erro('Informe o bairro.');
      if (end.cid.length < 2) return erro('Informe a cidade.');
      if (end.uf.length !== 2) return erro('Informe a sigla do estado com 2 letras.');
    } else end = c.a[+$('#ckEnd').value];
    if (r.m === 'px') return erro('PIX indisponível no momento. Escolha outra forma de pagamento.');
    if (r.cartao) {
      const num = v('#kNum').replace(/\D/g, ''), m = v('#kVal').match(/^(\d{2})\/(\d{2})$/);
      if (v('#kNome').length < 3) return erro('Informe o nome impresso no cartão.');
      if (!cartaoOk(num)) return erro('O número do cartão deve ter exatamente 16 dígitos.');
      if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1], 1) <= new Date()) return erro('Validade inválida ou vencida. Use o formato MM/AA.');
      if (!/^\d{3}$/.test(v('#kCvv'))) return erro('CVV inválido. Digite os 3 números do verso do cartão.');
    } else if (r.m === 'sd' && c.s < r.final) return erro('Saldo insuficiente. Jogue minigames para ganhar mais dinheiro.');
    if (!$('#ckPensei').checked) return erro('Antes de comprar, confirme que pensou bem e que precisa destes itens.');

    if (novo && $('#eSalvar').checked) { c.a.push(end); c.ad = c.a.length - 1; }
    [...r.sel].sort((x, y) => y - x).forEach(i => {
      if (c.cp[i] === 'F' && !r.freteCupom) return;
      const j = (c.rc || []).findIndex(x => x.p === c.cp[i]); if (j > -1) c.rc.splice(j, 1);
      c.cp.splice(i, 1);
    });
    if (r.m === 'sd') { c.s = dinheiro(c.s - r.final); exAdd('Compra com saldo', -r.final); c.cp.push(5); }
    const q = contarCarrinho(), ids = Object.keys(q), ext = ids.some(id => prod(id).origem !== cfg.pais);
    const pts = pontosCompra(q, r), xp = Math.round(r.t / 5 * (r.m === 'sd' ? 1 : 0.5));
    const gx = r.m === 'sd' ? Object.values(q).reduce((a, b) => a + b, 0) : 0; if (gx) { ini(c); c.rb = (c.rb || 0) + gx; }
    c.w = c.w.filter(id => !ids.includes(id));
    const g = { cc: `cartão de crédito em ${r.n}x`, cd: 'cartão de débito', sd: 'saldo dos minigames', bo: 'boleto' }[r.m];
    const ped = { d: Date.now(), i: ids.map(id => [id, q[id]]), t: r.final, pt: pts, gx, ec: economiaCompra(q, r), e: ext, a: end.n + ': ' + fmtEnd(end), g };
    if (r.m === 'bo') ped.bo = novoBoleto(ped); else c.pt += pts;
    c.p.unshift(ped);
    if (r.cartao && $('#kSalvar') && $('#kSalvar').checked) { const nn = $('#kNum').value.replace(/\D/g, ''), cc = cfg.conta.cc = cfg.conta.cc || []; if (!cc.some(k => k.n === nn)) cc.push({ n: nn, h: $('#kNome').value.trim(), v: $('#kVal').value }); }
    cfg.carrinho = []; salvar(); $('#carrinho').textContent = 0; $('#modalCheckout').hidden = true; render();
    onCompra(r, ped);
    if (r.m === 'bo') return abrirBoleto(ped.d, true);
    mostrarSucesso({ tipo: 'compra', titulo: 'Compra realizada com sucesso!', sub: 'Obrigado por comprar na Monkamine. Seu pedido já está sendo preparado.',
      linhas: [['Total', moeda(r.final)], ['Pagamento', g[0].toUpperCase() + g.slice(1)], ...(r.sel.length ? [['Cupons usados', r.sel.length]] : []), ...(r.descSaldo ? [['Desconto do saldo', '-' + moeda(r.descSaldo)]] : []),
        ['Entrega prevista', ext ? 'em cerca de 1 mês' : 'em cerca de 1 semana'], ['Pontos ganhos', '+' + pts], ['XP ganho', '+' + xp], ...(r.m === 'sd' ? [['Cupom ganho', '5% de desconto'], ['Giros extras na roleta', '+' + gx]] : [])] });
  }
});

const GP = 2000;
const dinheiro = x => Math.round(x * 100) / 100;
const fmt = n => Math.floor(n).toLocaleString('pt-BR');
let aba = 'clique', mem = null;

function abrirJogos() {
  norm(cfg.conta);
  $('#jogosCorpo').innerHTML = `<h2>Minigames</h2>
    <p>Saldo: <b id="gSaldo"></b>. O dinheiro rende devagar de propósito: quem joga com calma junta mais.</p>
    <nav class="abas">${[['fazenda', '🌾 Fazendinha'], ['xadrez', '♞ Xadrez'], ['blackjack', '🃏 Blackjack'], ['clique', '👆 Clique'], ['memoria', '🧠 Memória'], ['velha', '⭕ Velha'], ['adivinha', '🔮 Adivinha'], ['dama', '♟️ Dama'], ['quiz', '❓ Quiz'], ['reflexo', '⚡ Reflexo'], ['toupeira', '🐹 Toupeira']].map(([k, n]) => `<button class="chip ${aba === k ? 'on' : ''}" data-aba="${k}">${n}</button>`).join('')}</nav>
    <button class="chip" data-fechar>Fechar</button><div id="gCorpo"></div>`;
  $('#modalJogos').hidden = false;
  rodaJogo();
}
function rodaJogo() {
  ({ clique: gClique, memoria: novaMemoria, velha: novaVelha, adivinha: novaAdivinha, dama: novaDama, quiz: novoQuiz, reflexo: novoReflexo, toupeira: novaToupeira, fazenda: novaFazenda, xadrez: novoXadrez, blackjack: novoBlackjack })[aba]();
  gAtualiza();
}
function gClique() {
  const g = cfg.conta.g;
  $('#gCorpo').innerHTML = `<p>Moedas: <b id="gM"></b>. Cada clique rende 1 moeda, e ${fmt(GP)} moedas valem ${moeda(1)} de saldo. Sem atalhos: o saldo vem com tempo de jogo.</p>
    <button class="emoji" data-acao="clicar" aria-label="Clicar">${g.e}</button>
    <div>${['😀', '🔥', '🐱', '🚀', '🍕', '👾', '🐵', '🦄'].map(e => `<button class="chip" data-emoji="${e}">${e}</button>`).join('')}</div>
    <div class="linha"><span>Trocar suas moedas por saldo</span><button class="chip" data-acao="resgatar">Resgatar</button></div>
    <p id="gMsg" class="erro"></p>`;
}
function gAtualiza() {
  const c = cfg.conta; if (!c || $('#modalJogos').hidden) return;
  const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
  set('gSaldo', moeda(c.s)); set('gM', fmt(c.g.m));
}
function novaMemoria() {
  const em = ['🍕', '🚀', '🎧', '🐱', '🌵', '⚽', '🍩', '🎸'];
  mem = { d: [...em, ...em].sort(() => Math.random() - .5), v: [], ok: new Set(), m: 0, lock: false };
  $('#gCorpo').innerHTML = `<p id="memInfo"></p><div id="memGrid"></div><button class="chip" data-acao="novaMem">Nova partida</button>`;
  memDesenha();
}
function memDesenha() {
  $('#memGrid').innerHTML = mem.d.map((e, i) => { const up = mem.ok.has(i) || mem.v.includes(i); return `<button class="carta ${up ? 'up' : ''}" data-carta="${i}" aria-label="Carta ${i + 1}">${up ? e : '?'}</button>`; }).join('');
  $('#memInfo').textContent = `Jogadas: ${mem.m}. Ache os 8 pares: quanto menos jogadas, mais você ganha (até ${moeda(0.1)}).`;
}
function virar(i) {
  if (mem.lock || mem.ok.has(i) || mem.v.includes(i)) return;
  mem.v.push(i);
  if (mem.v.length === 2) {
    mem.m++; const [a, b] = mem.v;
    if (mem.d[a] === mem.d[b]) {
      mem.ok.add(a); mem.ok.add(b); mem.v = []; memDesenha();
      if (mem.ok.size === 16) {
        const r = Math.max(0.03, 0.10 - 0.005 * (mem.m - 8));
        cfg.conta.s = dinheiro(cfg.conta.s + r); exAdd('Jogo: Memória', r); salvar(); gAtualiza();
        $('#memInfo').textContent = `Você venceu em ${mem.m} jogadas e ganhou ${moeda(r)}!`;
      }
      return;
    }
    mem.lock = true; memDesenha();
    setTimeout(() => { mem.v = []; mem.lock = false; memDesenha(); }, 800);
    return;
  }
  memDesenha();
}

document.addEventListener('click', e => {
  const t = e.target, d = t.dataset, c = cfg.conta, g = c && c.g, msg = m => { const el = $('#gMsg'); if (el) el.textContent = m; };
  if (t.closest('#btnJogos')) return c ? abrirJogos() : abrirConta('Crie uma conta para jogar e guardar seu saldo.');
  if (d.aba) {
    aba = d.aba;
    if (t.closest('#jogosCorpo .abas')) { document.querySelectorAll('#jogosCorpo .abas [data-aba]').forEach(x => x.classList.toggle('on', x === t)); rodaJogo(); t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }
    else abrirJogos();
  }
  else if (d.emoji) { g.e = d.emoji; salvar(); gClique(); gAtualiza(); }
  else if (d.carta) virar(+d.carta);
  else if (d.acao === 'novaMem') novaMemoria();
  else if (d.acao === 'clicar') { g.m += 1; salvar(); gAtualiza(); }
  else if (d.acao === 'resgatar') {
    const n = Math.floor(g.m / GP);
    if (!n) return msg(`Junte pelo menos ${fmt(GP)} moedas para resgatar.`);
    g.m -= n * GP; c.s = dinheiro(c.s + n); exAdd('Jogo: Clique', n); salvar(); msg(''); gAtualiza();
  }
});

const ganhar = r => { cfg.conta.s = dinheiro(cfg.conta.s + r); exAdd('Jogo: ' + (NOME_JOGO[aba] || 'Minigame'), r); salvar(); gAtualiza(); };

let vel = null;
const LIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const venceu = (b, p) => LIN.some(l => l.every(i => b[i] === p));
function minimax(b, p) {
  if (venceu(b, 'O')) return 1; if (venceu(b, 'X')) return -1; if (b.every(x => x)) return 0;
  const sc = []; b.forEach((x, i) => { if (!x) { b[i] = p; sc.push(minimax(b, p === 'O' ? 'X' : 'O')); b[i] = ''; } });
  return p === 'O' ? Math.max(...sc) : Math.min(...sc);
}
function cpuVelha() {
  const b = vel.b, livres = b.map((x, i) => x ? -1 : i).filter(i => i >= 0); let m;
  if (Math.random() < 0.3) m = livres[Math.random() * livres.length | 0];
  else { let best = -2; livres.forEach(i => { b[i] = 'O'; const s = minimax(b, 'X'); b[i] = ''; if (s > best) { best = s; m = i; } }); }
  b[m] = 'O';
}
const velDesenha = () => { $('#velGrid').innerHTML = vel.b.map((x, i) => `<button class="carta ${x ? 'up' : ''}" data-v="${i}" aria-label="Casa ${i + 1}">${x}</button>`).join(''); };
function novaVelha() {
  vel = { b: Array(9).fill(''), fim: false };
  $('#gCorpo').innerHTML = `<p id="velMsg">Você é o X. Vitória rende ${moeda(0.05)} e empate ${moeda(0.02)}.</p><div id="velGrid"></div><button class="chip" data-acao="novaVelha">Nova partida</button>`;
  velDesenha();
}
function jogaVelha(i) {
  const b = vel.b; if (vel.fim || b[i]) return; b[i] = 'X'; let r = null;
  if (venceu(b, 'X')) r = 'X'; else if (b.every(x => x)) r = 'E';
  else { cpuVelha(); if (venceu(b, 'O')) r = 'O'; else if (b.every(x => x)) r = 'E'; }
  velDesenha(); if (!r) return;
  vel.fim = true; const g = { X: 0.05, E: 0.02, O: 0 }[r]; if (g) ganhar(g);
  $('#velMsg').textContent = { X: `Você venceu e ganhou ${moeda(g)}!`, E: `Empate. Você ganhou ${moeda(g)}.`, O: 'O computador venceu. Tente de novo.' }[r];
}

let adv = null;
function novaAdivinha() {
  adv = { n: 1 + Math.random() * 100 | 0, t: 7, fim: false };
  $('#gCorpo').innerHTML = `<p>Pensei em um número de 1 a 100. Você tem 7 tentativas.</p><input id="advN" type="number" min="1" max="100" placeholder="Seu palpite">
    <button class="pri" data-acao="chutar">Chutar</button><button class="chip" data-acao="novaAdv">Nova partida</button><p id="advMsg"></p>`;
}
function chutar() {
  const v = +$('#advN').value, m = x => { $('#advMsg').textContent = x; };
  if (adv.fim) return m('Partida encerrada. Comece uma nova.');
  if (!v || v < 1 || v > 100) return m('Digite um número de 1 a 100.');
  adv.t--;
  if (v === adv.n) { const r = 0.02 + 0.01 * adv.t; adv.fim = true; ganhar(r); m(`Acertou! Você ganhou ${moeda(r)}.`); }
  else if (!adv.t) { adv.fim = true; m(`Acabaram as tentativas. O número era ${adv.n}.`); }
  else m(`${v < adv.n ? 'Maior' : 'Menor'}. Restam ${adv.t} tentativas.`);
}

let dama = null;
function dMoves(b, s, only = null) {
  const out = [], caps = [];
  for (let i = 0; i < 64; i++) {
    if (b[i] * s <= 0 || (only !== null && i !== only)) continue;
    const r = i >> 3, c = i & 7, k = Math.abs(b[i]) === 2;
    for (const dr of [-1, 1]) for (const dc of [-1, 1]) {
      const r1 = r + dr, c1 = c + dc; if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
      const j = r1 * 8 + c1;
      if (b[j] === 0) { if (k || dr === -s) out.push({ f: i, t: j, x: -1 }); }
      else if (b[j] * s < 0) { const r2 = r1 + dr, c2 = c1 + dc; if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r2 * 8 + c2] === 0) caps.push({ f: i, t: r2 * 8 + c2, x: j }); }
    }
  }
  return caps.length ? caps : (only !== null ? [] : out);
}
function aplicar(m, s) {
  const b = dama.b, k = Math.abs(b[m.f]) === 2;
  b[m.t] = b[m.f]; b[m.f] = 0; if (m.x >= 0) b[m.x] = 0;
  const r = m.t >> 3, promo = !k && ((s === 1 && r === 0) || (s === -1 && r === 7));
  if (promo) b[m.t] = 2 * s;
  return m.x >= 0 && !promo && dMoves(b, s, m.t).length ? m.t : null;
}
function novaDama() {
  const b = Array(64).fill(0);
  for (let i = 0; i < 64; i++) { const r = i >> 3, c = i & 7; if ((r + c) % 2) { if (r < 3) b[i] = -1; else if (r > 4) b[i] = 1; } }
  dama = { b, sel: null, only: null, turn: 1, fim: false };
  $('#gCorpo').innerHTML = `<p id="damaMsg"></p><div id="damaGrid"></div><button class="chip" data-acao="novaDama">Nova partida</button>`;
  damaDesenha();
}
function damaDesenha(msg) {
  const d = dama, legal = d.turn === 1 ? dMoves(d.b, 1, d.only) : [];
  $('#damaGrid').innerHTML = d.b.map((v, i) => {
    const e = ((i >> 3) + (i & 7)) % 2, alvo = d.sel !== null && legal.some(m => m.f === d.sel && m.t === i);
    return `<button class="casa ${e ? 'esc' : ''} ${i === d.sel ? 'sel' : ''} ${alvo ? 'alvo' : ''}" data-dc="${i}" aria-label="Casa ${i + 1}">${v ? `<span class="pc ${v > 0 ? 'p1' : 'p2'}">${Math.abs(v) === 2 ? '♛' : '●'}</span>` : ''}</button>`;
  }).join('');
  $('#damaMsg').textContent = msg || (d.fim ? '' : d.turn === 1 ? (d.only !== null ? 'Continue capturando com a mesma peça.' : 'Sua vez. As capturas são obrigatórias.') : 'O computador está pensando...');
}
function clicaDama(i) {
  const d = dama; if (d.fim || d.turn !== 1) return;
  const legal = dMoves(d.b, 1, d.only), m = d.sel !== null && legal.find(x => x.f === d.sel && x.t === i);
  if (m) {
    const prox = aplicar(m, 1);
    if (prox !== null) { d.only = prox; d.sel = prox; return damaDesenha(); }
    d.only = null; d.sel = null;
    if (!dMoves(d.b, -1).length) { d.fim = true; ganhar(0.2); return damaDesenha(`Você venceu e ganhou ${moeda(0.2)}!`); }
    d.turn = -1; damaDesenha(); setTimeout(cpuDama, 600);
  } else if (d.only === null && d.b[i] > 0 && legal.some(x => x.f === i)) { d.sel = i; damaDesenha(); }
}
function cpuDama() {
  const d = dama; let only = null;
  do {
    const ms = dMoves(d.b, -1, only); if (!ms.length) break;
    const m = ms.map(x => [x, (x.t >> 3) + Math.random() * 2]).sort((a, b) => b[1] - a[1])[0][0];
    only = aplicar(m, -1);
  } while (only !== null);
  d.turn = 1;
  if (!dMoves(d.b, 1).length) { d.fim = true; return damaDesenha('Você ficou sem jogadas. O computador venceu.'); }
  damaDesenha();
}

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.v !== undefined) jogaVelha(+d.v);
  else if (d.dc !== undefined) clicaDama(+d.dc);
  else if (d.acao === 'novaVelha') novaVelha();
  else if (d.acao === 'novaAdv') novaAdivinha();
  else if (d.acao === 'novaDama') novaDama();
  else if (d.acao === 'chutar') chutar();
});

const HORA = 5;
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal:not(#modalPais)').forEach(m => { m.hidden = true; }); });

const AV = ['🐵', '😎', '🦊', '🐼', '🚀', '🎮', '🌟', '🦄', '🐱', '🍕', '⚽', '🎧'];
function botao(p) {
  const on = (cfg.conta?.w || []).includes(p.id);
  return `<div class="botoes"><button class="espera ${on ? 'on' : ''}" data-w="${p.id}" aria-pressed="${on}">${on ? '♥ Na lista' : '♡ Lista de desejos'}</button><button data-id="${p.id}">Adicionar ao carrinho</button></div>`;
}
function abrirDesejos() {
  const c = cfg.conta; norm(c);
  const itens = c.w.filter(prod).map(id => { const p = prod(id);
    return `<div class="linha"><span>${p.emoji} ${p.nome}<br><small>${p.marca}</small></span><span><b>${moeda(preco(p))}</b> <button class="chip" data-id="${id}">Ao carrinho</button><button class="chip" data-acao="rmDesejo" data-wid="${id}">Remover</button></span></div>`; }).join('')
    || '<p>Sua lista está vazia. Toque em “Lista de desejos” em um produto para guardá-lo para depois.</p>';
  $('#desejosCorpo').innerHTML = `<h2>Lista de desejos</h2><p>Guarde aqui os itens que você quer comprar no futuro.</p>${itens}<button class="chip" data-fechar>Fechar</button>`;
  $('#modalDesejos').hidden = false;
}

const NOMES = ['Gabriel', 'Mariana', 'Lucas', 'Beatriz', 'Rafael', 'Camila', 'Pedro', 'Juliana', 'Thiago', 'Larissa', 'Matheus', 'Isabela', 'Felipe', 'Amanda', 'Bruno', 'Carolina', 'Diego', 'Fernanda', 'Henrique', 'Letícia'];
const COMENTARIOS = ['Chegou perfeitamente e super rápido!', 'Produto igual ao anunciado. Recomendo!', 'Entrega antes do prazo, adorei.', 'Embalagem impecável e atendimento nota 10.', 'Melhor custo-benefício que já encontrei.', 'Superou minhas expectativas!', 'Minha família amou, voltarei a comprar.', 'Qualidade excelente, chegou em 5 dias.'];
const sorteia = l => l[Math.random() * l.length | 0];
function avisoCompra() {
  const itens = [...new Set([...Array(1 + (Math.random() * 2 | 0))].map(() => sorteia(PRODUTOS)))];
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<img src="img/mascote.png" alt=""><div><b>${sorteia(NOMES)}</b> comprou ${itens.map(p => `${1 + (Math.random() * 2 | 0)}x ${p.nome}`).join(', ')}${Math.random() < 0.5 ? `<br><small>“${sorteia(COMENTARIOS)}” ★★★★★</small>` : ''}</div>`;
  $('#avisos').appendChild(el); setTimeout(() => el.remove(), 6000);
}
setTimeout(function ciclo() { avisoCompra(); setTimeout(ciclo, 18000 + Math.random() * 20000); }, 9000);

if (!cfg.cookies) $('#cookies').hidden = false;
window.addEventListener('load', () => setTimeout(() => { const l = $('#loader'); l.classList.add('fim'); setTimeout(() => l.remove(), 600); }, 600));
setTimeout(() => document.body.classList.remove('inicio'), 2500);

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (t.id === 'btnDesejos') return cfg.conta ? abrirDesejos() : abrirConta('Crie uma conta para guardar sua lista de desejos.');
  if (t.id === 'limpaBusca') { termo = ''; $('#busca').value = ''; t.hidden = true; render(); }
  else if (d.ck) { cfg.cookies = d.ck; salvar(); $('#cookies').hidden = true; }
  else if (d.av) { cfg.conta.av = d.av; salvar(); abrirConta(); }
  else if (d.w) {
    if (!cfg.conta) return abrirConta('Crie uma conta para guardar sua lista de desejos.');
    norm(cfg.conta); const w = cfg.conta.w, i = w.indexOf(d.w);
    i < 0 ? w.push(d.w) : w.splice(i, 1);
    salvar(); render();
  } else if (d.acao === 'rmDesejo') {
    const w = cfg.conta.w, i = w.indexOf(d.wid); if (i >= 0) w.splice(i, 1);
    salvar(); render(); abrirDesejos();
  }
});

const DIA_MS = location.search.includes('demo') ? 60000 : 864e5;
const entregue = p => !p.x && !(p.bo && !p.bo.ok) && Date.now() - p.d >= (p.e ? 30 : 7) * DIA_MS;
const est = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const ASP = [['e', 'Tempo de entrega'], ['d', 'Entregador'], ['q', 'Qualidade do produto']];
const itensTexto = p => p.i.map(([id, q]) => `${q}× ${prod(id)?.nome ?? id}`).join(', ');

function recebidosHTML(c) {
  const lista = c.p.filter(entregue).map(p => {
    const v = p.v, quando = new Date(p.d + (p.e ? 30 : 7) * DIA_MS).toLocaleDateString(pais().locale);
    return `<div class="pedido"><b>${itensTexto(p)}</b><br><small>Pedido ${codPedido(p)} · Entregue em ${quando}</small>` + (v
      ? `<div class="aval">${ASP.map(([k, n]) => `<div class="linha"><span>${n}</span><span class="est on">${est(v[k])}</span></div>`).join('')}${v.c ? `<p>“${esc(v.c)}”</p>` : ''}</div>`
      : `<br><button class="chip" data-acao="avaliar" data-d="${p.d}">Avaliar entrega</button>`) + devHTML(p) + '</div>';
  }).join('');
  return `<h3>Produtos que você já comprou</h3>${lista || '<p>Quando seus pedidos chegarem, eles aparecem aqui com a sua avaliação.</p>'}`;
}
function checarEntregas() {
  const c = cfg.conta; if (!c || !c.p || document.querySelector('.modal:not([hidden])')) return;
  const p = c.p.find(x => entregue(x) && !x.n && !x.v); if (!p) return;
  p.n = 1; salvar();
  $('#chegouCorpo').innerHTML = `<img class="grande" src="img/porta.png" alt=""><h2>Seu produto chegou!</h2><p>${itensTexto(p)}</p>
    <p>Como foi a sua experiência? Leva menos de 1 minuto.</p><button class="pri" data-acao="avaliar" data-d="${p.d}">Avaliar agora</button><button class="chip" data-fechar>Depois</button>`;
  $('#modalChegou').hidden = false;
}
function abrirAvaliacao(ts) {
  const p = cfg.conta.p.find(x => x.d === ts); if (!p) return;
  $('#chegouCorpo').innerHTML = `<h2>Avalie seu pedido</h2><p>${itensTexto(p)}</p>
    ${ASP.map(([k, n]) => `<div class="linha"><span>${n}</span><span class="estrelas" data-asp="${k}" data-val="0">${[1, 2, 3, 4, 5].map(i => `<button class="est" data-nota="${i}" aria-label="${i} estrela${i > 1 ? 's' : ''}">★</button>`).join('')}</span></div>`).join('')}
    <textarea id="avCom" rows="3" maxlength="200" placeholder="Conte como foi (opcional)"></textarea>
    <button class="pri" data-acao="enviarAv" data-d="${ts}">Enviar avaliação</button><button class="chip" data-fechar>Cancelar</button><p id="avErro" class="erro"></p>`;
  $('#modalChegou').hidden = false;
}
setInterval(checarEntregas, 5000); setTimeout(checarEntregas, 1500);
if (DIA_MS < 864e5) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = 'Modo demonstração: 1 dia vale 1 minuto.'; $('#avisos').appendChild(el); setTimeout(() => el.remove(), 7000); }

document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.acao === 'avaliar') { $('#modalConta').hidden = true; abrirAvaliacao(+d.d); }
  else if (d.nota) { const g = t.parentElement; g.dataset.val = d.nota; [...g.children].forEach((b, i) => b.classList.toggle('on', i < +d.nota)); }
  else if (d.acao === 'enviarAv') {
    const nota = {}; document.querySelectorAll('.estrelas[data-asp]').forEach(g => { nota[g.dataset.asp] = +g.dataset.val; });
    if (Object.values(nota).some(v => !v)) { $('#avErro').textContent = 'Dê de 1 a 5 estrelas para cada item.'; return; }
    cfg.conta.p.find(x => x.d === +d.d).v = { ...nota, c: $('#avCom').value.trim() };
    salvar(); $('#modalChegou').hidden = true; abaConta = 'ped'; await abrirConta();
    $('#contaCorpo').insertAdjacentHTML('afterbegin', '<p class="ok"><img class="mini" src="img/mascote.png" alt="">Obrigado pela sua avaliação!</p>');
  }
});

let abaConta = 'res';
function contaHTML(c, cod) {
  const aguard = c.p.filter(p => !p.x && p.bo && !p.bo.ok), pend = c.p.filter(p => !p.x && !entregue(p) && !(p.bo && !p.bo.ok)), rec = c.p.filter(entregue);
  const abas = [['res', '🏠 Resumo'], ['ped', '📦 Pedidos'], ['end', '📍 Endereços'], ['car', '💳 Cartões'], ['wal', '💰 Carteira'], ['inv', '🎒 Inventário'], ['tar', '📅 Tarefas'], ['con', '🏆 Conquistas'], ['cfg', '⚙️ Perfil']];
  const corpo = {
    res: () => `${economiaHTML(c)}<div class="stats3"><div><b>${pend.length}</b><small>a caminho</small></div><div><b>${rec.length}</b><small>recebidos</small></div><div><b>${c.w.length}</b><small>na lista de desejos</small></div></div>
      <h3>Cupons disponíveis</h3><p>${c.cp.length ? c.cp.map(d => `<span class="cupom">${cupomTxt(d)}</span>`).join('') : 'Nenhum cupom agora. Gire a roleta diária!'}</p>
      <h3>Próxima entrega</h3>${pend[0] ? pedidoHTML(pend[0]) : '<p>Nenhum pedido a caminho no momento.</p>'}${gastosHTML(c)}`,
    ped: () => `${aguard.length ? '<h3>Aguardando pagamento</h3>' + aguard.map(boletoCardHTML).join('') : ''}<h3>A caminho</h3>${pend.map(pedidoHTML).join('') || '<p>Nenhum pedido a caminho no momento.</p>'}${recebidosHTML(c)}${canceladosHTML(c)}`,
    end: () => `<h3>Meus endereços</h3>${c.a.map((e, i) => `<div class="endcard ${i === c.ad ? 'pad' : ''}"><div><b>${esc(e.n)}</b>${i === c.ad ? ' <span class="cupom">padrão</span>' : ''}<br><small>${esc(fmtEnd(e))}</small></div><span>${i === c.ad ? '' : `<button class="chip" data-acao="padrao" data-i="${i}">Tornar padrão</button>`}<button class="chip" data-acao="rmEnd" data-i="${i}">Remover</button></span></div>`).join('') || '<p>Nenhum endereço salvo. Cadastre abaixo ou adicione na hora da compra.</p>'}${enderecoFormHTML()}`,
    car: () => cartoesTab(c), wal: () => carteiraTab(c), tem: () => temporadaTab(c), inv: () => inventarioTab(c), tar: () => tarefasHTML(c), con: () => conquistasHTML(c),
    cfg: () => `<h3>Avatar</h3><div class="avs">${avLista(c).map(e => `<button class="chip ${e === (c.av || '🐵') ? 'on' : ''}" data-av="${e}">${e}</button>`).join('')}</div>
      <h3>Salvar a conta</h3><p>Seu progresso fica neste navegador. Para levar para outro aparelho, gere o código curto ou baixe o arquivo de save: os dois ficam protegidos pela sua senha.</p>
      <input id="sSenha" type="password" placeholder="Sua senha" autocomplete="current-password"><button class="chip" data-acao="gerarSave">Gerar código curto</button><button class="chip" data-acao="baixarSave">Baixar arquivo de save</button>
      <textarea id="cCodigo" rows="2" readonly placeholder="O código curto aparece aqui"></textarea><button class="chip" data-acao="copiar">Copiar código</button> <span id="sMsg" class="fz-msg"></span><br><button class="chip" data-acao="sair">Sair da conta</button>`
  }; window.corpoConta = corpo; const corpoAtual = corpo[abaConta]();
  return `<div class="perfil ${fundoClasse(c)}" style="${fundoCosm(c)}"><span class="avg" style="${molduraStyle(c)}">${c.av || '🐵'}</span><div><h2>Olá, ${nomeFancy(c)}</h2>${tituloHTML(c)}${nivelBadgeHTML(c)}</div><button class="chip" data-fechar>✕</button></div>
    <div class="stats3 topo"><div><b>${moeda(c.s)}</b><small>saldo dos minigames</small></div><div><b>${c.pt}</b><small>pontos</small></div><div><b>${c.cp.length}</b><small>cupons</small></div></div>
    <nav class="abas">${abas.map(([k, n]) => `<button class="chip ${k === abaConta ? 'on' : ''}" data-ac="${k}">${n}</button>`).join('')}</nav><div class="abaconta">${corpoAtual}</div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button[data-ac]'); if (!b) return; const k = b.dataset.ac;
  if (!window.corpoConta || !window.corpoConta[k] || !$('.abaconta')) { abaConta = k; abrirConta(); return; }
  abaConta = k; document.querySelectorAll('.abas [data-ac]').forEach(x => x.classList.toggle('on', x === b));
  $('.abaconta').innerHTML = window.corpoConta[k](); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
});

$('#fMarca').innerHTML += [...new Set(PRODUTOS.map(p => p.marca))].sort().map(m => `<option>${m}</option>`).join('');
const lerFiltros = () => { fOrd = $('#fOrd').value; fMarca = $('#fMarca').value; fMax = Math.max(0, +$('#fMax').value || 0); fOf = $('#fOf').checked; render(); };
['input', 'change'].forEach(ev => $('#fbusca').addEventListener(ev, lerFiltros));
$('#fLimpa').addEventListener('click', () => {
  $('#fOrd').value = 'rel'; $('#fMarca').value = ''; $('#fMax').value = ''; $('#fOf').checked = false;
  filtro = 'Todos'; termo = ''; $('#busca').value = ''; $('#limpaBusca').hidden = true; lerFiltros();
});

const bandeira = n => /^(636368|438935|504175|451416|5067|509|6362|6363|65003|65004|65005)/.test(n) ? 'Elo' : /^4/.test(n) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^(606282|3841)/.test(n) ? 'Hipercard' : /^(6011|65|64[4-9])/.test(n) ? 'Discover' : '';
const cartaoOk = n => /^\d{16}$/.test(n);
function fmtCartao(so) { return so.slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); }

const PRAZO_DEV = 7, MOTIVOS = ['Produto com defeito', 'Chegou danificado', 'Diferente do anunciado', 'Não quero mais (arrependimento)', 'Outro motivo'];
const ETAPAS_DEV = [[0, 'Devolução solicitada'], [1, 'Devolução aprovada'], [3, 'Produto coletado'], [5, 'Reembolso concluído']];
const podeDevolver = p => entregue(p) && !p.bo && !p.dv && Date.now() < p.d + ((p.e ? 30 : 7) + PRAZO_DEV) * DIA_MS;
const statusDev = p => { const dias = (Date.now() - p.dv.t) / DIA_MS; let s = ETAPAS_DEV[0][1]; ETAPAS_DEV.forEach(([d, n]) => { if (dias >= d) s = n; }); return { s, fim: dias >= 5, pct: Math.min(100, dias / 5 * 100) }; };
function devHTML(p) {
  if (p.dv) {
    const s = statusDev(p), saldo = p.g.startsWith('saldo');
    return `<div class="dev"><b>↩️ Devolução: ${esc(p.dv.m)}</b><div class="barra"><i style="width:${s.pct}%"></i></div><small>${s.s}. ${s.fim ? (saldo ? 'O valor voltou para o seu saldo.' : 'O valor volta para a fatura do seu cartão.') : 'Reembolso de ' + moeda(p.t) + ' em até 5 dias.'}${p.dv.pt ? ' Pontos removidos: ' + p.dv.pt + '.' : ''}</small></div>`;
  }
  return podeDevolver(p) ? `<br><button class="chip" data-acao="devolver" data-d="${p.d}">↩️ Devolver ou pedir reembolso</button>` : (p.bo ? '<br><small>Pedidos pagos no boleto não têm cancelamento nem reembolso.</small>' : '<br><small>Prazo de devolução encerrado.</small>');
}
const aviso = t => { const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = `<img src="img/mascote.png" alt=""><div>${t}</div>`; $('#avisos').appendChild(el); setTimeout(() => el.remove(), 7000); };
function liquidarReembolsos() {
  const c = cfg.conta; if (!c || !c.p) return; let mud = false;
  c.p.forEach(p => { if (p.dv && !p.dv.ok && statusDev(p).fim) { p.dv.ok = 1; mud = true; if (p.g.startsWith('saldo')) { c.s = dinheiro((c.s || 0) + p.t); exAdd(p.x ? 'Pedido cancelado' : 'Reembolso', p.t); } aviso(`Reembolso realizado com sucesso! ${moeda(p.t)} devolvidos.`); } });
  if (mud) { salvar(); gAtualiza(); }
}
setInterval(liquidarReembolsos, 5000); setTimeout(liquidarReembolsos, 1000);
function abrirDevolucao(ts) {
  const p = cfg.conta.p.find(x => x.d === ts); if (!p) return;
  $('#chegouCorpo').innerHTML = `<h2>↩️ Devolução e reembolso</h2><p>${itensTexto(p)}<br>Total pago: <b>${moeda(p.t)}</b></p>
    <p>Você tem até ${PRAZO_DEV} dias após receber o pedido. O reembolso é integral: ${p.g.startsWith('saldo') ? 'o valor volta ao seu saldo dos minigames' : 'o valor volta para a fatura do cartão'} em até 5 dias após a aprovação.</p>
    <p>Os ${ptsPedido(p)} pontos ganhos nessa compra serão removidos.</p>
    <select id="dvMotivo">${MOTIVOS.map(m => `<option>${m}</option>`).join('')}</select>
    <textarea id="dvCom" rows="3" maxlength="200" placeholder="Conte o que aconteceu (opcional)"></textarea>
    <button class="pri" data-acao="enviarDev" data-d="${ts}">Solicitar devolução</button><button class="chip" data-fechar>Cancelar</button>`;
  $('#modalChegou').hidden = false;
}

const PERGS = [["Qual é a capital do Brasil?", "Brasília", "São Paulo", "Rio de Janeiro", "Salvador"], ["Qual é o maior estado do Brasil em área?", "Amazonas", "Pará", "Minas Gerais", "Bahia"], ["Qual é o maior rio do Brasil?", "Amazonas", "São Francisco", "Paraná", "Tocantins"], ["Em que ano os portugueses chegaram ao Brasil?", "1500", "1492", "1822", "1580"], ["Quem proclamou a Independência do Brasil?", "Dom Pedro I", "Dom Pedro II", "Tiradentes", "Getúlio Vargas"], ["Em que ano foi proclamada a República do Brasil?", "1889", "1822", "1930", "1964"], ["Qual é o prato típico de feijão com carnes?", "Feijoada", "Moqueca", "Vatapá", "Baião de dois"], ["Quantos estados tem o Brasil, sem contar o Distrito Federal?", "26", "27", "25", "24"], ["Qual é a capital de Minas Gerais?", "Belo Horizonte", "Uberlândia", "Ouro Preto", "Montes Claros"], ["Qual festa brasileira acontece antes da Quaresma?", "Carnaval", "Festa Junina", "Círio de Nazaré", "Parintins"], ["Qual é o maior bioma do Brasil?", "Amazônia", "Cerrado", "Mata Atlântica", "Caatinga"], ["Em qual cidade fica o Cristo Redentor?", "Rio de Janeiro", "Salvador", "São Paulo", "Recife"], ["Quantas Copas do Mundo masculinas o Brasil ganhou?", "5", "4", "6", "3"], ["Quem é conhecido como Rei do Futebol?", "Pelé", "Garrincha", "Zico", "Ronaldo"], ["Qual é a moeda do Brasil?", "Real", "Cruzeiro", "Peso", "Dólar"], ["Qual é a capital da Bahia?", "Salvador", "Recife", "Fortaleza", "Aracaju"], ["Qual ritmo brasileiro ficou famoso com João Gilberto?", "Bossa Nova", "Samba-canção", "Forró", "Axé"], ["Qual bioma brasileiro é a maior planície alagada do mundo?", "Pantanal", "Pampa", "Caatinga", "Cerrado"], ["Qual é a cidade mais populosa do Brasil?", "São Paulo", "Rio de Janeiro", "Brasília", "Salvador"], ["Quem escreveu o livro Dom Casmurro?", "Machado de Assis", "José de Alencar", "Monteiro Lobato", "Clarice Lispector"], ["Qual é o ponto mais alto do Brasil?", "Pico da Neblina", "Pico da Bandeira", "Monte Roraima", "Pedra da Mina"], ["Qual fruta amazônica é servida em tigela com granola?", "Açaí", "Cupuaçu", "Caju", "Pitanga"], ["Qual conjunto de cachoeiras fica entre Brasil e Argentina?", "Cataratas do Iguaçu", "Cachoeira da Fumaça", "Salto Angel", "Cataratas do Niágara"], ["Qual é o idioma oficial do Brasil?", "Português", "Espanhol", "Tupi", "Inglês"], ["Qual é o maior planeta do Sistema Solar?", "Júpiter", "Saturno", "Terra", "Netuno"], ["Qual é o menor país do mundo?", "Vaticano", "Mônaco", "Malta", "San Marino"], ["Quantos planetas tem o Sistema Solar?", "8", "7", "9", "10"], ["Qual é o maior oceano do mundo?", "Pacífico", "Atlântico", "Índico", "Ártico"], ["Quem pintou a Mona Lisa?", "Leonardo da Vinci", "Van Gogh", "Picasso", "Michelangelo"], ["Quantos jogadores um time de futebol tem em campo?", "11", "9", "10", "12"], ["Quanto é 7 x 8?", "56", "54", "48", "64"], ["Quanto é 15 + 27?", "42", "41", "43", "32"], ["Qual é o maior animal do planeta?", "Baleia-azul", "Elefante", "Girafa", "Tubarão-branco"], ["Em que continente fica o Egito?", "África", "Ásia", "Europa", "Oceania"], ["Qual é a fórmula da água?", "H2O", "CO2", "O2", "HO"], ["Quantos dias tem um ano bissexto?", "366", "365", "364", "367"], ["Qual país é famoso pela pizza?", "Itália", "França", "Japão", "Grécia"], ["Qual é a moeda do Japão?", "Iene", "Won", "Yuan", "Dólar"], ["Qual é o planeta vermelho?", "Marte", "Vênus", "Mercúrio", "Júpiter"], ["Em que país fica a Torre Eiffel?", "França", "Itália", "Espanha", "Inglaterra"], ["Qual é o osso mais longo do corpo humano?", "Fêmur", "Úmero", "Tíbia", "Costela"], ["Quem criou a teoria da relatividade?", "Albert Einstein", "Isaac Newton", "Galileu", "Stephen Hawking"], ["Qual é o maior deserto quente do mundo?", "Saara", "Gobi", "Atacama", "Kalahari"], ["Qual é a capital da Argentina?", "Buenos Aires", "Montevidéu", "Santiago", "Lima"], ["Qual animal é símbolo da Austrália?", "Canguru", "Coala", "Avestruz", "Ornitorrinco"], ["Quantos lados tem um hexágono?", "6", "5", "8", "7"]];
let qz = null, rf = null, tp = null;
function novoQuiz() { qz = { l: [...PERGS].sort(() => Math.random() - .5).slice(0, 5), i: 0, ok: 0 }; quizTela(); }
function quizTela() {
  const g = $('#gCorpo');
  if (qz.i >= 5) { const r = dinheiro(qz.ok * 0.01); if (r) ganhar(r); g.innerHTML = `<p>Você acertou ${qz.ok} de 5${r ? ` e ganhou ${moeda(r)}` : ''}.</p><button class="chip" data-acao="novoQuiz">Jogar de novo</button>`; return; }
  const [q, ...o] = qz.l[qz.i]; qz.c = o[0];
  g.innerHTML = `<p>Pergunta ${qz.i + 1} de 5. Cada acerto vale ${moeda(0.01)}.</p><h3>${q}</h3>${[...o].sort(() => Math.random() - .5).map(x => `<button class="chip" data-qz="${x}">${x}</button>`).join('')}`;
}
function novoReflexo() {
  rf = { e: 'espera' };
  $('#gCorpo').innerHTML = `<p>Clique quando o quadrado ficar verde. Abaixo de 350 ms rende ${moeda(0.04)}.</p><button id="rfBox" class="rf" data-acao="reflexo">Clique para começar</button><p id="rfMsg"></p>`;
}
function clicaReflexo() {
  const b = $('#rfBox'), m = $('#rfMsg'); if (!b) return;
  if (rf.e === 'espera' || rf.e === 'fim') {
    rf = { e: 'aguarda' }; b.className = 'rf'; b.textContent = 'Espere ficar verde...'; m.textContent = '';
    rf.t = setTimeout(() => { const x = $('#rfBox'); if (!x) return; rf.e = 'vai'; rf.ini = performance.now(); x.className = 'rf go'; x.textContent = 'JÁ!'; }, 1000 + Math.random() * 2500);
  } else if (rf.e === 'aguarda') { clearTimeout(rf.t); rf.e = 'fim'; b.textContent = 'Cedo demais! Clique para tentar de novo.'; }
  else if (rf.e === 'vai') {
    const ms = Math.round(performance.now() - rf.ini); rf.e = 'fim'; b.className = 'rf'; b.textContent = `${ms} ms. Clique para jogar de novo.`;
    if (ms < 350) { ganhar(0.04); m.textContent = `Rápido! Você ganhou ${moeda(0.04)}.`; } else m.textContent = 'Precisa de menos de 350 ms para ganhar.';
  }
}
function novaToupeira() {
  if (tp) clearInterval(tp.t); tp = { h: 0, n: 0, pos: -1 };
  $('#gCorpo').innerHTML = `<p>Acerte as toupeiras! 15 aparições, ${moeda(0.004)} por acerto (até ${moeda(0.06)}).</p><div id="tpGrid">${[...Array(9)].map((_, i) => `<button class="carta" data-tp="${i}" aria-label="Buraco ${i + 1}"></button>`).join('')}</div><p id="tpMsg"></p><button class="chip" data-acao="tpIniciar">Começar</button>`;
}
function tpIniciar() {
  clearInterval(tp.t); tp.h = 0; tp.n = 0; $('#tpMsg').textContent = '';
  tp.t = setInterval(() => {
    const g = $('#tpGrid'); if (!g) return clearInterval(tp.t);
    if (tp.n >= 15) { clearInterval(tp.t); tp.pos = -1; [...g.children].forEach(b => { b.textContent = ''; }); const r = dinheiro(tp.h * 0.004); if (r) ganhar(r); $('#tpMsg').textContent = `Fim! ${tp.h} acertos${r ? ` e ${moeda(r)} ganhos` : ''}.`; return; }
    tp.n++; tp.pos = Math.random() * 9 | 0; [...g.children].forEach((b, i) => { b.textContent = i === tp.pos ? '🐹' : ''; });
  }, 800);
}

document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, c = cfg.conta;
  if (d.acao === 'devolver') { $('#modalConta').hidden = true; abrirDevolucao(+d.d); }
  else if (d.acao === 'enviarDev') {
    const p = c.p.find(x => x.d === +d.d); if (!p || !podeDevolver(p)) return;
    const rm = Math.min(c.pt || 0, ptsPedido(p)); c.pt = (c.pt || 0) - rm; if (p.gx) c.rb = Math.max(0, (c.rb || 0) - p.gx);
    p.dv = { t: Date.now(), m: $('#dvMotivo').value, c: $('#dvCom').value.trim(), pt: rm }; salvar(); $('#modalChegou').hidden = true; render();
    mostrarSucesso(reembolsoInfo(p, p.dv.pt, 'Sua devolução foi registrada e o reembolso está a caminho.', false));
  }
  else if (d.acao === 'cancelar') {
    const p = c.p.find(x => x.d === +d.d); if (!p) return; if (!podeCancelar(p)) return notif('O prazo de 24 horas para cancelar já terminou.');
    if (!confirm('Cancelar este pedido? O valor de ' + moeda(p.t) + ' será reembolsado integralmente. Os ' + ptsPedido(p) + ' pontos ganhos nessa compra serão removidos.')) return;
    const rm = Math.min(c.pt || 0, ptsPedido(p)); c.pt = (c.pt || 0) - rm; if (p.gx) c.rb = Math.max(0, (c.rb || 0) - p.gx);
    p.x = { t: Date.now(), pt: rm }; if (p.g.startsWith('saldo')) { c.s = dinheiro((c.s || 0) + p.t); exAdd(p.x ? 'Pedido cancelado' : 'Reembolso', p.t); }
    salvar(); render(); gAtualiza();
    mostrarSucesso(reembolsoInfo(p, rm, 'Seu pedido foi cancelado.', true));
  }
  else if (d.qz !== undefined && qz) { if (d.qz === qz.c) qz.ok++; qz.i++; quizTela(); }
  else if (d.acao === 'novoQuiz') novoQuiz();
  else if (d.acao === 'reflexo') clicaReflexo();
  else if (d.tp !== undefined && tp) { if (+d.tp === tp.pos) { tp.h++; tp.pos = -1; t.textContent = ''; $('#tpMsg').textContent = `Acertos: ${tp.h}`; } }
  else if (d.acao === 'tpIniciar') tpIniciar();
});

const podeCancelar = p => !p.x && !p.bo && !entregue(p) && Date.now() - p.d < DIA_MS;
function canceladosHTML(c) {
  const l = c.p.filter(p => p.x); if (!l.length) return '';
  return `<h3>Cancelados</h3><button class="chip" data-acao="limparCanc">🧹 Limpar histórico de cancelamentos</button>${l.map(p => `<div class="pedido"><b>${itensTexto(p)}</b><br><small>Pedido ${codPedido(p)} · Cancelado em ${new Date(p.x.t).toLocaleDateString(pais().locale)}. ${textoReembolso(p)}${p.x.pt ? ' Pontos removidos: ' + p.x.pt + '.' : ''}</small></div>`).join('')}`;
}

const ptsPedido = p => p.pt ?? Math.floor(p.t / 10) * (String(p.g).startsWith('saldo') ? 2 : 1);
const reembolsoInfo = (p, pts, sub, imediato) => ({ tipo: 'reembolso', titulo: 'Reembolso realizado com sucesso!', sub,
  linhas: [['Valor reembolsado', moeda(p.t)], ['Destino', destinoReembolso(p)], ['Prazo', imediato && p.g.startsWith('saldo') ? 'Imediato' : 'em até 5 dias'], ['Pontos removidos', '-' + pts]] });
(() => { const m = document.createElement('div'); m.id = 'modalSucesso'; m.className = 'modal'; m.hidden = true; m.innerHTML = '<div class="caixa" id="sucessoCorpo"></div>'; document.body.appendChild(m); })();
function mostrarSucesso({ tipo, titulo, sub, linhas }) {
  const conf = [...Array(26)].map(() => `<i style="left:${Math.random() * 100}%;background:hsl(${tipo === 'compra' ? 80 + Math.random() * 120 : 190 + Math.random() * 90},85%,60%);animation-delay:${Math.random() * 1.5}s"></i>`).join('');
  $('#sucessoCorpo').innerHTML = `<div class="suc ${tipo}"><div class="confete">${conf}</div>${tipo === 'compra' ? '<img class="sucmasc" src="img/compra.png" alt="">' : '<svg class="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg>'}<h2>${titulo}</h2><p>${sub}</p></div>
    <div class="sucresumo">${linhas.map(([k, v]) => `<div class="linha"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    <div class="sucbtn"><button class="pri" data-acao="verPedidos">Ver meus pedidos</button><button class="chip" data-fechar>Fechar</button></div>`;
  $('#modalSucesso').hidden = false;
}

const FZ = [
  { id: 'galinha', e: '🐔', n: 'Galinheiro', d: 'Põe ovos o dia inteiro.', c: 50, p: 0.1 },
  { id: 'milho', e: '🌽', n: 'Milharal', d: 'Colheita farta de milho.', c: 400, p: 0.5 },
  { id: 'vaca', e: '🐄', n: 'Curral', d: 'Leite fresco toda hora.', c: 2500, p: 2 },
  { id: 'colmeia', e: '🐝', n: 'Colmeia', d: 'Mel das flores do campo.', c: 14000, p: 7 },
  { id: 'pomar', e: '🍎', n: 'Pomar', d: 'Frutas para a feira.', c: 80000, p: 28 },
  { id: 'trator', e: '🚜', n: 'Trator', d: 'Colhe bem mais rápido.', c: 400000, p: 110 }];
const FZU = [{ id: 'adubo', e: '🌱', n: 'Adubo', d: 'Produção +25%', c: 10000, m: 1.25 }, { id: 'racao', e: '🥣', n: 'Ração premium', d: 'Produção +50%', c: 120000, m: 1.5 }, { id: 'estufa', e: '🏡', n: 'Estufa', d: 'Produção ×2', c: 1200000, m: 2 }];
const FZ_MAX = 20;
const fz = () => { const c = cfg.conta; c.f = c.f || { n: { galinha: 1 }, u: [], m: 0, t: 0 }; Object.keys(c.f.n).forEach(k => { if (c.f.n[k] > FZ_MAX) c.f.n[k] = FZ_MAX; }); return c.f; };
const fzMult = f => FZU.reduce((m, u) => f.u.includes(u.id) ? m * u.m : m, 1);
const fzProd = f => FZ.reduce((s, b) => s + b.p * (f.n[b.id] || 0), 0) * fzMult(f);
const fzCusto = (b, f) => Math.floor(b.c * 1.18 ** (f.n[b.id] || 0));
const fzAberta = () => aba === 'fazenda' && !$('#modalJogos').hidden && $('#fzCampo');
function novaFazenda() {
  const f = fz(), n = id => f.n[id] || 0;
  $('#gCorpo').innerHTML = `<div class="fz-top"><div><small>Moedas da fazenda</small><b id="fzM"></b></div><div><small>Por segundo</small><b id="fzP"></b></div><div><small>Vale em saldo</small><b id="fzR"></b></div></div>
    <div id="fzCampo" class="fz-campo">${FZ.map(b => [...Array(Math.min(n(b.id), 8))].map((_, i) => `<span class="fz-bicho" style="animation-delay:${(i * .37 + FZ.indexOf(b) * .21) % 2}s">${b.e}</span>`).join('')).join('')}</div>
    <button class="pri" data-fz="vender">Vender colheita por saldo</button> <span id="fzMsg" class="fz-msg"></span>
    <p><small>Sua fazenda produz sozinha, mas só enquanto o site estiver aberto. 400 moedas valem ${moeda(0.01)}. Cada melhoria vai até o nível 20. A cada 20 minutos com o site aberto aparece um ovo de ouro: pegue antes de sair!</small></p>
    <h3>Fazenda</h3>${FZ.map(b => `<div class="linha"><span>${b.e} <b>${b.n}</b> <small>nível ${n(b.id)}/${FZ_MAX}</small><br><small>${b.d} +${(b.p * fzMult(f)).toFixed(1)}/s cada</small></span>${n(b.id) >= FZ_MAX ? '<span class="cupom">Nível máximo</span>' : `<button class="chip" data-fzb="${b.id}" data-custo="${fzCusto(b, f)}">Comprar · ${fmt(fzCusto(b, f))}</button>`}</div>`).join('')}
    <h3>Upgrades</h3>${FZU.map(u => `<div class="linha"><span>${u.e} <b>${u.n}</b><br><small>${u.d}</small></span>${f.u.includes(u.id) ? '<span class="cupom">Comprado</span>' : `<button class="chip" data-fzu="${u.id}" data-custo="${u.c}">Comprar · ${fmt(u.c)}</button>`}</div>`).join('')}`;
  fzAtualiza();
}
function fzAtualiza() {
  if (!fzAberta()) return; const f = fz();
  $('#fzM').textContent = fmt(f.m); $('#fzP').textContent = fzProd(f).toFixed(1); $('#fzR').textContent = moeda(Math.floor(f.m / 400) / 100);
  document.querySelectorAll('[data-custo]').forEach(b => { b.disabled = f.m < +b.dataset.custo; });
}
function ovoOuro() {
  const campo = $('#fzCampo'); if (!campo || $('#ovoOuro')) return;
  const b = document.createElement('button'); b.id = 'ovoOuro'; b.className = 'ovo'; b.dataset.fz = 'ovo'; b.textContent = '🥚';
  b.style.left = 5 + Math.random() * 85 + '%'; b.style.top = 5 + Math.random() * 50 + '%'; campo.appendChild(b); setTimeout(() => b.remove(), 8000);
}
let fzUlt = Date.now(), fzSalvo = 0;
setInterval(() => {
  const agora = Date.now(), dt = Math.min((agora - fzUlt) / 1000, 5); fzUlt = agora;
  if (!cfg.conta) return;
  const f = fz(), g = fzProd(f) * dt; f.m = Math.round((f.m + g) * 100) / 100; f.t = Math.round(((f.t || 0) + g) * 100) / 100;
  if (agora - fzSalvo > 10000) { fzSalvo = agora; salvar(); }
  fzAtualiza();
}, 1000);
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || !cfg.conta) return; const d = t.dataset, msg = x => { const m = $('#fzMsg'); if (m) m.textContent = x; };
  if (d.fzb) { const b = FZ.find(x => x.id === d.fzb), f = fz(), cu = fzCusto(b, f); if (f.m < cu || (f.n[b.id] || 0) >= FZ_MAX) return; f.m -= cu; f.n[b.id] = (f.n[b.id] || 0) + 1; salvar(); novaFazenda(); }
  else if (d.fzu) { const u = FZU.find(x => x.id === d.fzu), f = fz(); if (f.m < u.c || f.u.includes(u.id)) return; f.m -= u.c; f.u.push(u.id); salvar(); novaFazenda(); }
  else if (d.fz === 'vender') { const f = fz(), n = Math.floor(f.m / 400); if (!n) return msg('Junte pelo menos 400 moedas para vender.'); f.m -= n * 400; ganhar(n / 100); salvar(); msg(`Vendido! +${moeda(n / 100)}`); fzAtualiza(); }
  else if (d.fz === 'ovo') { const f = fz(), r = Math.max(60, Math.round(fzProd(f) * 60)); f.m += r; t.remove(); msg(`🥚 Ovo de ouro! +${fmt(r)} moedas`); fzAtualiza(); }
  else if (d.acao === 'verPedidos') { $('#modalSucesso').hidden = true; abaConta = 'ped'; abrirConta(); }
});

function stat(p) { let h = 7; for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return { nota: (4.2 + (h % 8) / 10).toFixed(1), vend: 300 + h % 9700 }; }
function fmtVend(v) { return v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' mil' : v; }
function fotoErro(i) { const ex = ['.png', '.webp'], n = +i.dataset.t || 0; if (n < ex.length) { i.dataset.t = n + 1; i.src = i.src.replace(/\.[a-z]+$/, ex[n]); } else i.remove(); }
let tN;
function notif(t) {
  let el = $('#notif'); if (!el) { el = document.createElement('div'); el.id = 'notif'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = t; el.classList.add('on'); clearTimeout(tN); tN = setTimeout(() => el.classList.remove('on'), 2200);
}
const cartoesSalvosHTML = () => { const l = cfg.conta?.cc || []; return l.length ? `<div class="ccs">${l.map((k, i) => `<button type="button" class="chip" data-cc="${i}">💳 •••• ${k.n.slice(-4)} · ${esc(k.h)}</button>`).join('')}</div>` : ''; };
const enderecoFormHTML = () => `<h3>Cadastrar endereço</h3><input id="peN" maxlength="20" placeholder="Nome do endereço (ex.: Casa)" autocomplete="off">
    <div class="dupla"><input id="peCep" data-mask="cep" inputmode="numeric" maxlength="9" placeholder="CEP" autocomplete="off"><input id="peNum" data-mask="num" data-max="6" inputmode="numeric" maxlength="6" placeholder="Número" autocomplete="off"></div>
    <input id="peRua" maxlength="60" placeholder="Rua ou avenida" autocomplete="off"><input id="peComp" maxlength="30" placeholder="Complemento (opcional)" autocomplete="off"><input id="peBairro" maxlength="60" placeholder="Bairro" autocomplete="off">
    <div class="dupla"><input id="peCid" data-mask="letras" maxlength="40" placeholder="Cidade" autocomplete="off"><input id="peUf" data-mask="uf" maxlength="2" placeholder="UF" autocomplete="off"></div>
    <label class="chk salvar"><input id="pePad" type="checkbox"> Definir como endereço padrão</label>
    <button class="pri" data-acao="addEnd">Salvar endereço</button> <span id="peMsg" class="fz-msg"></span>`;
async function addEndereco(c) {
  const v = id => $(id).value.trim(), msg = z => { $('#peMsg').textContent = z; };
  const e = { n: v('#peN'), cep: v('#peCep').replace(/\D/g, ''), rua: v('#peRua'), num: v('#peNum'), comp: v('#peComp'), bairro: v('#peBairro'), cid: v('#peCid'), uf: v('#peUf') };
  if (e.n.length < 2) return msg('Dê um nome ao endereço (ex.: Casa).');
  if (e.cep.length !== 8) return msg('O CEP deve ter 8 números.');
  if (e.rua.length < 3) return msg('Informe a rua ou avenida.');
  if (!e.num) return msg('Informe o número (somente números).');
  if (e.bairro.length < 2) return msg('Informe o bairro.');
  if (e.cid.length < 2) return msg('Informe a cidade.');
  if (e.uf.length !== 2) return msg('Informe a sigla do estado com 2 letras.');
  c.a.push(e); if ($('#pePad').checked || c.a.length === 1) c.ad = c.a.length - 1;
  salvar(); abaConta = 'end'; await abrirConta(); notif('Endereço salvo');
}
function cartoesTab(c) {
  const l = c.cc || [];
  return `<h3>Meus cartões</h3>${l.map((k, i) => `<div class="endcard"><div><b>💳 •••• ${k.n.slice(-4)}</b><br><small>${esc(k.h)} · validade ${esc(k.v)}</small></div><button class="chip" data-rmcc="${i}">Remover</button></div>`).join('') || '<p>Nenhum cartão salvo. Cadastre abaixo ou marque "Salvar este cartão" ao pagar.</p>'}
    <h3>Cadastrar cartão</h3><input id="pcNum" data-mask="cartao" inputmode="numeric" maxlength="19" placeholder="Número do cartão (16 dígitos)"><input id="pcNome" data-mask="letras" maxlength="30" placeholder="Nome impresso no cartão"><input id="pcVal" data-mask="val" inputmode="numeric" maxlength="5" placeholder="Validade MM/AA">
    <p><small>O CVV nunca é salvo: você digita a cada compra.</small></p><button class="pri" data-acao="addCartao">Salvar cartão</button> <span id="pcMsg" class="fz-msg"></span>`;
}
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, c = cfg.conta; if (!c) return;
  if (d.cc !== undefined) { const k = (c.cc || [])[+d.cc]; if (k) { $('#kNum').value = fmtCartao(k.n); $('#kNome').value = k.h; $('#kVal').value = k.v; } }
  else if (d.rmcc !== undefined) { c.cc.splice(+d.rmcc, 1); salvar(); abaConta = 'car'; abrirConta(); }
  else if (d.acao === 'addCartao') {
    const n = $('#pcNum').value.replace(/\D/g, ''), hn = $('#pcNome').value.trim(), v = $('#pcVal').value, m = v.match(/^(\d{2})\/(\d{2})$/), msg = z => { $('#pcMsg').textContent = z; };
    if (!cartaoOk(n)) return msg('O número do cartão deve ter 16 dígitos.'); if (hn.length < 3) return msg('Informe o nome impresso no cartão.'); if (!m || +m[1] < 1 || +m[1] > 12) return msg('Validade inválida.');
    c.cc = c.cc || []; if (c.cc.some(k => k.n === n)) return msg('Esse cartão já está salvo.');
    c.cc.push({ n, h: hn, v }); salvar(); abaConta = 'car'; await abrirConta();
  }
  else if (d.acao === 'addEnd') await addEndereco(c);
});
