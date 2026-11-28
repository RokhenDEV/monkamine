
const H = s => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const hms = s => [s / 3600 | 0, (s % 3600) / 60 | 0, s % 60].map(x => String(x).padStart(2, '0')).join(':');
const PAIS_NOME = { US: 'Estados Unidos', BR: 'Brasil', JP: 'Japão', CN: 'China', CH: 'Suíça', KR: 'Coreia do Sul', DK: 'Dinamarca', DE: 'Alemanha', TW: 'Taiwan', IT: 'Itália', FR: 'França' };
['modalEventos', 'modalEvento', 'modalRoleta', 'modalProd'].forEach(id => {
  const m = document.createElement('div'); m.id = id; m.className = 'modal'; m.hidden = true;
  m.innerHTML = `<div class="caixa" id="${id}Corpo"></div>`; document.body.appendChild(m);
});
[['btnRoleta', '🎡 Roleta'], ['btnEventos', '🎉 Eventos']].forEach(([id, t]) => {
  const b = document.createElement('button'); b.id = id; b.className = 'chip'; b.textContent = t; $('.acoes').insertBefore(b, $('#btnJogos'));
});

let pidAtual = null;
function abrirProduto(id) {
  const p = prod(id); if (!p) return; pidAtual = id;
  const h = H(id), d = p.desconto, ext = p.origem !== cfg.pais, on = (cfg.conta?.w || []).includes(id);
  const { vend, nota } = stat(p);
  const specs = [['Marca', p.marca], ['Categoria', p.cat], ['Origem', PAIS_NOME[p.origem] || p.origem], ['Garantia', '12 meses'],
    ['Envio', ext ? 'Internacional, cerca de 1 mês (frete de 10%)' : 'Nacional, cerca de 1 semana (frete grátis)'], ['Código', id.toUpperCase()]];
  const rev = avaliacoesDe(p);
  let rel = PRODUTOS.filter(x => x.cat === p.cat && x.id !== id).slice(0, 4);
  rel = rel.concat(PRODUTOS.filter(x => x.cat !== p.cat && x.id !== id).slice(0, 4 - rel.length));
  $('#modalProdCorpo').innerHTML = `<div class="parte" style="background:linear-gradient(135deg,${p.cores[0]},${p.cores[1]})"><span>${p.emoji}</span><img class="foto" src="img/produtos/${id}.jpg" alt="${p.nome}" onerror="fotoErro(this)">${d ? `<b class="selo">-${d}%</b>` : ''}</div>
    <small>${p.marca}</small><h2>${p.nome}</h2>
    <p class="nota"><b>★ ${nota}</b> · ${fmtVend(vend)} vendidos · ${ext ? '✈️ Internacional' : '🚚 Nacional'}</p><p>${p.desc}</p>
    <div class="preco">${d ? `<s>${moeda(p.precoBase)}</s>` : ''}<strong>${moeda(preco(p))}</strong></div>
    <div class="botoes"><button class="espera ${on ? 'on' : ''}" data-w="${id}">${on ? '♥ Na lista' : '♡ Lista de desejos'}</button><button data-id="${id}">Adicionar ao carrinho</button></div>
    ${histPrecoHTML(p)}<div class="botoes"><button class="espera" data-cmp="${id}">⚖️ Comparar</button><button class="espera" data-meta="${id}">🎯 Definir como meta</button></div><h3>Especificações</h3>${specs.map(([k, v]) => `<div class="linha"><span>${k}</span><b>${v}</b></div>`).join('')}
    <h3>Avaliações de clientes</h3>${rev.map(r => `<div class="aval">${r.pe ? personaHTML(r.pe) : `<b>${r.n}</b>`} <span class="est on">${est(r.s)}</span><p>“${r.c}”</p></div>`).join('')}
    <h3>Produtos parecidos</h3><div class="rel">${rel.map(x => `<button class="chip" data-pid="${x.id}">${x.emoji} ${x.nome}</button>`).join('')}</div>
    <button class="chip" data-fechar>Fechar</button>`;
  $('#modalProd').hidden = false; $('#modalProdCorpo').scrollTop = 0;
}

const RL = [[5, 35], [10, 22], [15, 14], [20, 8], ['F', 9], [25, 5], [30, 4], [40, 2], [50, 1]];
const RCOR = ['#2563eb', '#f59e0b', '#10b981', '#ec4899', '#0ea5e9', '#8b5cf6', '#ef4444', '#06b6d4', '#facc15'];
const RSEG = 360 / RL.length, rlTxt = p => p === 'F' ? '🚚' : p + '%';
let girando = false;
const podeGirar = c => Date.now() >= c.rl.ult + DIA_MS || (c.rb || 0) > 0;
function abrirRoleta() {
  const c = cfg.conta; if (!c) return abrirConta('Crie uma conta para girar a roleta diária de cupons.');
  norm(c); c.rl = c.rl || { ult: 0, p: 0, ate: 0 };
  $('#modalRoletaCorpo').innerHTML = `<h2>🎡 Roleta de cupons</h2><p>Uma vez a cada 24 horas, mais os giros bônus das tarefas diárias. O cupom vale por 24 horas. Quanto maior o desconto, mais difícil de cair. Também pode sair frete grátis!</p>
    <div class="rl"><i class="rlp">▼</i><div id="rlRoda" class="roda" style="background:conic-gradient(${RL.map((_, i) => `${RCOR[i]} ${i * RSEG}deg ${(i + 1) * RSEG}deg`).join(',')})">${RL.map(([p], i) => `<span style="transform:rotate(${i * RSEG + RSEG / 2}deg)">${rlTxt(p)}</span>`).join('')}</div></div>
    <button id="rlGirar" class="pri">Girar a roleta</button><button class="chip" data-fechar>Fechar</button>
    <p id="rlMsg"></p><p id="rlStatus"></p>`;
  $('#modalRoleta').hidden = false; tickExtras();
}
function girar() {
  const c = cfg.conta; if (girando || !podeGirar(c)) return;
  girando = true; $('#rlGirar').disabled = true;
  const diario = Date.now() >= c.rl.ult + DIA_MS; if (!diario) c.rb--;
  let r = Math.random() * 100, i = 0; for (; i < RL.length - 1; i++) { r -= RL[i][1]; if (r < 0) break; }
  const p = RL[i][0], w = $('#rlRoda'); w.style.transition = 'transform 4s cubic-bezier(.17,.67,.2,1)'; w.style.transform = `rotate(${2160 - (i * RSEG + RSEG / 2)}deg)`;
  setTimeout(() => {
    const ate = Date.now() + DIA_MS; c.cp.push(p); (c.rc = c.rc || []).push({ p, ate }); if (diario) c.rl = { ult: Date.now(), p, ate }; salvar(); girando = false;
    const m = $('#rlMsg'); if (m) m.innerHTML = p === 'F' ? '🎉 Você ganhou um cupom de <b>frete grátis</b>! Use no pagamento em até 24 horas.' : `🎉 Você ganhou <b>${p}%</b> de desconto! Use no pagamento em até 24 horas.`;
    onRoleta(p); tickExtras();
  }, 4200);
}
function expirar() {
  const c = cfg.conta; if (!c) return;
  if (!c.rc) c.rc = c.rl && c.rl.ate > Date.now() ? [{ p: c.rl.p, ate: c.rl.ate }] : [];
  let mudou = false;
  c.rc = c.rc.filter(x => { if (Date.now() < x.ate) return true; const i = (c.cp || []).indexOf(x.p); if (i > -1) c.cp.splice(i, 1); mudou = true; return false; });
  if (mudou) salvar();
}

const dataEv = d => d.toLocaleDateString(pais().locale, { day: '2-digit', month: 'long' });
const decoEv = (emo, n = 10) => `<div class="bdeco">${[...Array(n)].map((_, i) => `<span style="left:${(i * 11 + 4) % 94}%;top:${(i * 31 + 6) % 78}%;animation-delay:${i * .4}s;font-size:${1.2 + (i % 3) * .7}rem">${emo}</span>`).join('')}</div>`;
function abrirEventos() {
  const hoje = agoraLocal(), h0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const lista = EVENTOS.map(e => { const d = proxEvento(e, hoje); return { e, d, dias: Math.round((d - h0) / 864e5) }; }).sort((a, b) => a.d - b.d);
  const logo = lista.filter(x => x.dias <= 30), breve = lista.filter(x => x.dias > 30);
  const quando = d => d.toLocaleDateString(pais().locale, d.getFullYear() === hoje.getFullYear() ? { day: '2-digit', month: 'long' } : { day: '2-digit', month: 'long', year: 'numeric' });
  $('#modalEventosCorpo').innerHTML = `<div class="perfil"><div><h2>🎉 Calendário de eventos</h2><small>Os eventos do próximo mês aparecem completos; os demais, só com a data.</small></div><button class="chip" data-fechar>✕</button></div>
    <h3>No próximo mês</h3>${logo.length ? `<div class="evgrid">${logo.map(({ e, d }) => `<div class="evtile" style="--b1:${e.c[0]};--b2:${e.c[1]}">${decoEv(e.e, 5)}<span class="evt-e">${e.e}</span><b>${e.n}</b><small>${quando(d)}</small><span class="cron" data-alvo="${d.getTime()}"></span><button class="bcta" data-ev="${e.id}">Ver evento</button></div>`).join('')}</div>` : '<p>Nenhum evento nos próximos 30 dias.</p>'}
    <h3>Em breve</h3>${breve.map(({ e, d }) => `<div class="linha"><span>${e.e} <b>${e.n}</b></span><span><span class="cupom">Em breve</span> <small>${quando(d)}</small></span></div>`).join('')}`;
  $('#modalEventos').hidden = false; tickExtras();
}
function abrirEvento(id) {
  const e = EVENTOS.find(x => x.id === id), d = proxEvento(e, agoraLocal());
  const sel = [...PRODUTOS].sort((a, b) => H(id + a.id) - H(id + b.id)).slice(0, 8);
  const caixa = (k) => `<div><b>00</b><small>${k}</small></div>`;
  $('#modalEventoCorpo').innerHTML = `<div class="evhero" style="--b1:${e.c[0]};--b2:${e.c[1]}">${decoEv(e.e, 12)}
      <button class="evx" data-fechar aria-label="Fechar">✕</button><span class="btag">Evento especial</span><div class="evemo">${e.e}</div><h2>${e.n}</h2>
      <p>${dataEv(d)} · ofertas selecionadas e frete grátis nos produtos do seu país</p>
      <div class="cbox" data-alvo2="${d.getTime()}">${['dias', 'horas', 'min', 'seg'].map(caixa).join('')}</div></div>
    <div class="evwrap"><div class="vantagens mini"><div><span>🚚</span><b>Frete grátis</b><small>produtos nacionais</small></div><div><span>💳</span><b>Até 12x</b><small>3x sem juros</small></div><div><span>🎡</span><b>Roleta diária</b><small>até 50% de cupom</small></div></div>
    <h3>Seleção do evento</h3><div class="grid">${sel.map(card).join('')}</div></div>`;
  $('#modalEvento').hidden = false; $('#modalEventoCorpo').scrollTop = 0; tickExtras();
}

const SUP = {
  pedido: ['Onde está meu pedido?', () => { const n = (cfg.conta?.p || []).filter(p => !p.x && !entregue(p)).length; return !cfg.conta ? 'Entre na sua conta para acompanhar seus pedidos pelo perfil.' : n ? `Você tem ${n} pedido(s) a caminho. O rastreio está no seu perfil.` : 'Nenhum pedido a caminho agora. Os entregues ficam em “Produtos que você já comprou”.'; }],
  prazo: ['Prazo e frete', 'Produtos do seu país: frete grátis e entrega em cerca de 1 semana. Importados: cerca de 1 mês, frete de 10% do valor, mais taxa de importação e ICMS.'],
  pag: ['Formas de pagamento', 'Cartão de crédito (até 12x), débito, boleto ou saldo dos minigames. Com o saldo você ganha 10% de desconto, pontos e XP em dobro, cupom de 5% e +1 giro na roleta por produto comprado. Nas outras formas os pontos e o XP são menores.'],
  cupom: ['Cupons e roleta', 'Gire a roleta uma vez a cada 24 horas e ganhe de 5% a 50% de desconto. O cupom vale por 24 horas.'],
  troca: ['Trocas e devoluções', 'Depois da compra não é possível fazer trocas, somente cancelar o pedido em até 24 horas após a compra (Perfil > Pedidos > Cancelar pedido). Se o produto já chegou, você ainda pode pedir o reembolso em até 7 dias.'],
  humano: ['Falar com atendente', 'Nossos atendentes estão ocupados agora. Envie sua dúvida na avaliação do pedido e respondemos em até 1 dia útil.']
};
const chat = document.createElement('div'); chat.id = 'chatSup'; chat.hidden = true;
chat.innerHTML = '<header><span class="supTit"><img src="img/suporte.png" alt=""><b>Suporte Monkamine</b></span><button data-sup="x" aria-label="Fechar">✕</button></header><div id="supMsgs"></div><div id="supOps"></div>';
document.body.appendChild(chat);
const bs = document.createElement('button'); bs.id = 'btnSup'; bs.className = 'pri'; bs.innerHTML = '<img src="img/suporte.png" alt=""> Ajuda'; bs.dataset.sup = 'abrir'; document.body.appendChild(bs);
function supMsg(t, q) { const d = document.createElement('div'); d.className = 'bolha ' + q; d.textContent = t; $('#supMsgs').appendChild(d); $('#supMsgs').scrollTop = 1e5; return d; }
function supAbrir() {
  chat.hidden = !chat.hidden;
  if (!chat.hidden && !$('#supMsgs').children.length) {
    supMsg('Olá! Sou o assistente da Monkamine. Como posso ajudar?', 'bot');
    $('#supOps').innerHTML = Object.entries(SUP).map(([k, [n]]) => `<button class="chip" data-sup="${k}">${n}</button>`).join('');
  }
}

function tickExtras() {
  expirar(); if (document.hidden) return;
  document.querySelectorAll('[data-alvo]').forEach(el => {
    const s = Math.floor((+el.dataset.alvo - agoraLocal()) / 1000);
    el.textContent = s <= 0 ? 'É hoje! 🎉' : `${s / 86400 | 0}d ${hms(s % 86400)}`;
  });
  document.querySelectorAll('[data-alvo2]').forEach(el => {
    const s = Math.floor((+el.dataset.alvo2 - agoraLocal()) / 1000);
    if (s <= 0) { el.innerHTML = '<div class="hoje">É hoje! 🎉 Aproveite as ofertas</div>'; return; }
    [s / 86400 | 0, (s % 86400) / 3600 | 0, (s % 3600) / 60 | 0, s % 60].forEach((v, i) => { const b = el.children[i] && el.children[i].firstChild; if (b) b.textContent = String(v).padStart(2, '0'); });
  });
  const c = cfg.conta, st = $('#rlStatus'); if (!st || !c || !c.rl) return;
  const falta = Math.ceil((c.rl.ult + DIA_MS - Date.now()) / 1000), t = [];
  (c.rc || []).forEach(x => t.push(`Cupom de <b>${cupomTxt(x.p)}</b>: expira em ${hms(Math.max(0, Math.ceil((x.ate - Date.now()) / 1000)))}.`));
  if (c.rb) t.push(`🎁 Giros bônus guardados: <b>${c.rb}</b>.`);
  t.push(falta > 0 ? `Próximo giro diário em <b>${hms(falta)}</b>.` : 'Você já pode girar!');
  st.innerHTML = t.join('<br>');
  const b = $('#rlGirar'); if (b && !girando) b.disabled = !podeGirar(c);
}
setInterval(tickExtras, 1000);

document.addEventListener('click', e => {
  const t = e.target, b = t.closest('button');
  const card = t.closest('.card[data-pid]');
  if (card && !b) return abrirProduto(card.dataset.pid);
  if (!b) return;
  const d = b.dataset;
  if (d.vm) { pag++; render(); }
  else if (b.classList.contains('cattile')) $('#secCatalogo').scrollIntoView({ behavior: 'smooth' });
  else if (d.pid) abrirProduto(d.pid);
  else if (d.ev) abrirEvento(d.ev);
  else if (b.id === 'btnRoleta') abrirRoleta();
  else if (b.id === 'btnEventos') abrirEventos();
  else if (b.id === 'rlGirar') girar();
  else if (d.sup === 'abrir' || d.sup === 'x') supAbrir();
  else if (d.sup) {
    const [n, r] = SUP[d.sup]; supMsg(n, 'eu'); const w = supMsg('digitando...', 'bot');
    setTimeout(() => { w.textContent = typeof r === 'function' ? r() : r; $('#supMsgs').scrollTop = 1e5; }, 700);
  } else if (d.w && b.closest('#modalProdCorpo')) { if (!cfg.conta) $('#modalProd').hidden = true; else abrirProduto(pidAtual); }
});

const menu = document.createElement('aside'); menu.id = 'menuLateral';
menu.innerHTML = '<div class="mtopo"><img src="img/mascote.png" alt=""><b>Menu</b><button class="chip" data-menu="x" aria-label="Fechar menu">✕</button></div><div class="mcorpo"></div>';
const fundoMenu = document.createElement('div'); fundoMenu.id = 'menuFundo'; fundoMenu.dataset.menu = 'x';
document.body.append(fundoMenu, menu);
[['relogio'], ['btnConta'], ['btnDesejos'], ['btnRoleta'], ['btnJogos'], ['btnEventos'], ['btnPais', 'País e moeda'], ['tema', 'Tema']].forEach(([id, rot]) => {
  const el = document.getElementById(id); if (!el) return;
  if (rot) { const l = document.createElement('small'); l.className = 'mrot'; l.textContent = rot; menu.querySelector('.mcorpo').appendChild(l); }
  menu.querySelector('.mcorpo').appendChild(el);
});
const menuAberto = v => document.body.classList.toggle('menuAberto', v);
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#btnMenu')) menuAberto(true);
  else if (t.dataset.menu) menuAberto(false);
  else if (t.closest('#menuLateral button')) setTimeout(() => menuAberto(false), 0);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') menuAberto(false); });

const COM_A = ['Chegou antes do prazo!', 'Entrega rápida e bem embalada.', 'Demorou um pouquinho, mas valeu a espera.', 'Pedido chegou certinho.', 'A embalagem veio impecável.', 'Recebi em perfeito estado.', 'Atendimento ótimo na compra.', 'Comprei na promoção e valeu muito.', 'Já é a segunda vez que compro aqui.', 'Foi um presente e a pessoa amou.', 'Estava com receio, mas me surpreendi.', 'Tudo conforme o anunciado.', 'Compra tranquila do começo ao fim.', 'Veio bem protegido na caixa.', 'Fiz o pedido na segunda e já chegou.', 'Rastreio certinho até a porta de casa.'];
const COM_B = ['O {p} superou minhas expectativas.', 'O {p} funciona muito bem no dia a dia.', 'Gostei bastante do acabamento do {p}.', 'O {p} tem ótimo custo-benefício.', 'Uso o {p} todo dia e não tenho do que reclamar.', 'A qualidade do {p} é excelente pelo preço.', 'O {p} é exatamente como nas fotos.', 'Meu {p} chegou novo e lacrado.', 'O {p} é bem melhor do que eu esperava.', 'Vale cada centavo pago no {p}.', 'Minha família adorou o {p}.', 'O {p} é prático e muito bem feito.', 'Comparei vários e o {p} foi a melhor escolha.', 'O {p} entrega o que promete.', 'Já troquei o antigo pelo {p} e senti a diferença.', 'Achei o {p} mais bonito pessoalmente.'];
const COM_C = ['Super indico!', 'Nota 10.', 'Comprarei de novo.', 'Já indiquei para os amigos.', 'Quero outro igual.', 'Vale a pena!', 'Fiquei muito feliz.', 'Sem dúvidas, recomendo.', 'Aprovado!', 'Tudo certo.', 'Voltarei a comprar.', 'Recomendo a todos.'];
const NOMES2 = ['Gabriel', 'Mariana', 'Lucas', 'Beatriz', 'Rafael', 'Camila', 'Pedro', 'Juliana', 'Thiago', 'Larissa', 'Felipe', 'Amanda', 'Bruno', 'Letícia', 'Diego', 'Fernanda', 'Mateus', 'Isabela', 'Vinícius', 'Carolina', 'Henrique', 'Bianca', 'Leonardo', 'Patrícia', 'André', 'Natália', 'Rodrigo', 'Aline', 'Caio', 'Renata', 'Eduardo', 'Vitória', 'Gustavo', 'Débora', 'Samuel', 'Helena'];
function avaliacoesDe(p, k = 5) {
  let sd = H(p.id); const r = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296, pick = l => l[r() * l.length | 0], usados = new Set(), nomes = new Set(), out = [];
  while (out.length < k) {
    const a = pick(COM_A), b = pick(COM_B).replace('{p}', p.nome), cc = pick(COM_C), n = pick(NOMES2), ch = String.fromCharCode(65 + r() * 26 | 0);
    if (usados.has(a) || usados.has(b) || nomes.has(n)) continue; usados.add(a); usados.add(b); nomes.add(n);
    out.push({ n: `${n} ${ch}.`, s: r() < .75 ? 5 : 4, c: `${a} ${b} ${cc}` });
  }
  return out;
}

(() => {
  const SEL = '.fila, .cattiles, .filtros, .abas';
  const montar = el => {
    if (el.dataset.seta) return; el.dataset.seta = '1';
    const w = document.createElement('div'); w.className = 'carro' + (el.matches('.filtros, .abas') ? ' mini' : '');
    el.parentNode.insertBefore(w, el); w.appendChild(el);
    const mk = (cls, txt, rotulo) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'seta ' + cls; b.textContent = txt; b.setAttribute('aria-label', rotulo); w.appendChild(b); return b; };
    const e = mk('esq', '‹', 'Voltar'), d = mk('dir', '›', 'Avançar');
    const passo = dir => {
      const ant = el.style.scrollSnapType; el.style.scrollSnapType = 'none';
      el.scrollTo({ left: Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + dir * Math.max(160, el.clientWidth * 0.8))), behavior: 'smooth' });
      clearTimeout(el._t); el._t = setTimeout(() => { el.style.scrollSnapType = ant; w._up(); }, 650);
    };
    e.onclick = () => passo(-1); d.onclick = () => passo(1);
    w._up = () => { e.hidden = el.scrollLeft < 4; d.hidden = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4; };
    el.addEventListener('scroll', w._up, { passive: true }); el.addEventListener('scrollend', w._up); if (window.ResizeObserver) new ResizeObserver(() => w._up()).observe(el); w._up();
  };
  let agendado = false;
  const varrer = () => { agendado = false; document.querySelectorAll(SEL).forEach(montar); document.querySelectorAll('.carro').forEach(w => w._up && w._up()); };
  new MutationObserver(muts => {
    if (agendado || !muts.some(m => m.addedNodes.length && [...m.addedNodes].some(n => n.nodeType === 1))) return;
    agendado = true; requestAnimationFrame(varrer);
  }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', varrer); varrer();
})();
