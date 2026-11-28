
const cupomTxt = d => d === 'F' ? '🚚 Frete grátis' : `${d}% OFF`;
const destinoReembolso = p => String(p.g).startsWith('saldo') ? 'Saldo dos minigames' : p.bo ? 'Conta bancária' : String(p.g).includes('débito') ? 'Conta corrente' : 'Fatura do cartão';
const textoReembolso = p => (p.bo && !p.bo.ok) ? 'Boleto vencido ou cancelado antes do pagamento. Nenhum valor foi cobrado.'
  : String(p.g).startsWith('saldo') ? 'O valor já voltou para o seu saldo.'
  : `O valor de ${moeda(p.t)} volta para ${p.bo ? 'a sua conta bancária' : String(p.g).includes('débito') ? 'a sua conta corrente' : 'a fatura do cartão'} em até 5 dias.`;
const esperar = ms => new Promise(r => setTimeout(r, ms));

['modalBoleto', 'modalVerif'].forEach(id => {
  const m = document.createElement('div'); m.id = id; m.className = 'modal'; m.hidden = true;
  m.innerHTML = `<div class="caixa" id="${id === 'modalBoleto' ? 'boletoCorpo' : 'verifCorpo'}"></div>`; document.body.appendChild(m);
});

const mod10 = s => { let t = 0, m = 2; for (let i = s.length - 1; i >= 0; i--) { const n = s[i] * m; t += n > 9 ? n - 9 : n; m = m === 2 ? 1 : 2; } return (10 - t % 10) % 10; };
const mod11 = s => { let t = 0, m = 2; for (let i = s.length - 1; i >= 0; i--) { t += s[i] * m; m = m === 9 ? 2 : m + 1; } const d = 11 - t % 11; return d === 0 || d === 10 || d === 11 ? 1 : d; };
function novoBoleto(p) {
  const fator = String(1000 + Math.floor((p.d + DIA_MS) / DIA_MS) % 9000).padStart(4, '0'), valor = String(Math.round(p.t * 100)).padStart(10, '0').slice(-10);
  const livre = (String(H('b' + p.d)).padStart(10, '0') + String(H('c' + p.d)).padStart(10, '0') + String(p.d).slice(-5)).slice(0, 25);
  const sem = '9999' + fator + valor + livre, dv = mod11(sem), cod = sem.slice(0, 4) + dv + sem.slice(4);
  const c1 = cod.slice(0, 4) + cod.slice(19, 24), c2 = cod.slice(24, 34), c3 = cod.slice(34, 44);
  const ld = `${c1.slice(0, 5)}.${c1.slice(5)}${mod10(c1)} ${c2.slice(0, 5)}.${c2.slice(5)}${mod10(c2)} ${c3.slice(0, 5)}.${c3.slice(5)}${mod10(c3)} ${dv} ${cod.slice(5, 19)}`;
  return { cod, ld, ate: p.d + DIA_MS, ok: false };
}
const ITF = ['nnwwn', 'wnnnw', 'nwnnw', 'wwnnn', 'nnwnw', 'wnwnn', 'nwwnn', 'nnnww', 'wnnwn', 'nwnwn'];
function barrasSVG(cod) {
  let x = 0, out = ''; const N = 1.6, W = 4.2, w = ch => ch === 'w' ? W : N;
  const barra = l => { out += `<rect x="${x.toFixed(1)}" y="0" width="${l}" height="70"/>`; x += l; }, vao = l => { x += l; };
  [N, N, N, N].forEach((l, i) => i % 2 ? vao(l) : barra(l));
  for (let i = 0; i < cod.length; i += 2) { const a = ITF[+cod[i]], b = ITF[+cod[i + 1]]; for (let k = 0; k < 5; k++) { barra(w(a[k])); vao(w(b[k])); } }
  barra(W); vao(N); barra(N);
  return `<svg class="barras" viewBox="0 0 ${x.toFixed(1)} 70" preserveAspectRatio="none" role="img" aria-label="Código de barras do boleto">${out}</svg>`;
}

const boletoCardHTML = p => `<div class="pedido boleto"><div class="linha"><b>🧾 Boleto de ${new Date(p.d).toLocaleDateString(pais().locale)}</b><b>${moeda(p.t)}</b></div>
  <p>${itensTexto(p)}</p><small>Aguardando pagamento. Vence em <b data-bo="${p.bo.ate}"></b>.</small><br>
  <button class="chip" data-acao="verBoleto" data-d="${p.d}">Ver boleto</button><button class="pri" data-acao="verPag" data-d="${p.d}">Verificar pagamento</button><button class="chip" data-acao="cancelarBo" data-d="${p.d}">Cancelar</button></div>`;

function abrirBoleto(ts, novo) {
  const c = cfg.conta, p = c && c.p.find(x => x.d === ts); if (!p || !p.bo) return;
  $('#boletoCorpo').innerHTML = `${novo ? '<p class="ok"><img class="mini" src="img/mascote.png" alt="">Boleto gerado! Você tem 24 horas para pagar.</p>' : ''}
    <div class="bol"><div class="bolcab"><img src="img/logo.png" alt=""><div><b>Boleto bancário</b><small>Monkamine Pagamentos</small></div></div>
    <div class="bolinfo"><div><small>Pagador</small><b>${esc(c.n)}</b></div><div><small>Vencimento</small><b>${new Date(p.bo.ate).toLocaleString(pais().locale, { dateStyle: 'short', timeStyle: 'short' })}</b></div><div><small>Valor</small><b>${moeda(p.t)}</b></div></div>
    <div class="bolbarras">${barrasSVG(p.bo.cod)}</div><p class="linhadig">${p.bo.ld}</p></div>
    <p><small>Vence em <b data-bo="${p.bo.ate}"></b>. Depois de pagar, toque em “Verificar pagamento”.</small></p>
    <button class="pri" data-acao="verPag" data-d="${ts}">Verificar pagamento</button><button class="chip" data-acao="copiarBo" data-d="${ts}">Copiar código</button><button class="chip" data-fechar>Fechar</button>`;
  $('#modalBoleto').hidden = false; tickBoleto();
}

async function verificarPagamento(ts) {
  const c = cfg.conta, p = c && c.p.find(x => x.d === ts); if (!p || !p.bo || p.bo.ok || p.x) return;
  $('#modalBoleto').hidden = true; $('#modalConta').hidden = true;
  const passos = ['Conectando ao banco…', 'Localizando o seu boleto…', 'Conferindo valor e vencimento…', 'Confirmando o pagamento…'];
  $('#verifCorpo').innerHTML = `<img class="grande" src="img/suporte.png" alt=""><h2>Verificando pagamento</h2><div class="spin"></div><ul class="passos">${passos.map((s, i) => `<li data-p="${i}">${s}</li>`).join('')}</ul>`;
  $('#modalVerif').hidden = false;
  for (let i = 0; i < passos.length; i++) {
    const li = $(`#verifCorpo li[data-p="${i}"]`); li.classList.add('on'); await esperar(1000); li.classList.replace('on', 'feito');
  }
  await esperar(500); $('#modalVerif').hidden = true;
  const agora = Date.now(); p.bo.ok = true; p.d = agora; c.pt += p.pt; salvar(); render();
  onPagamentoBoleto(p);
  mostrarSucesso({ tipo: 'compra', titulo: 'Pagamento confirmado!', sub: 'Recebemos o pagamento do seu boleto. Seu pedido já está sendo preparado.',
    linhas: [['Pagamento', 'Boleto bancário'], ['Total', moeda(p.t)], ['Entrega prevista', p.e ? 'em cerca de 1 mês' : 'em cerca de 1 semana'], ['Pontos ganhos', '+' + p.pt], ['XP ganho', '+' + Math.round(p.t / 10)]] });
}

function tickBoleto() {
  const c = cfg.conta; if (!c || !c.p) return; let venceu = false;
  c.p.forEach(p => { if (p.bo && !p.bo.ok && !p.x && Date.now() >= p.bo.ate) { p.x = { t: Date.now(), pt: 0 }; venceu = true; } });
  if (venceu) { salvar(); render(); avisar('🧾 Um boleto venceu e o pedido foi cancelado.'); $('#modalBoleto').hidden = true; if (!$('#modalConta').hidden) abrirConta(); }
  document.querySelectorAll('[data-bo]').forEach(el => { el.textContent = hms(Math.max(0, Math.ceil((+el.dataset.bo - Date.now()) / 1000))); });
}
setInterval(tickBoleto, 1000);

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, c = cfg.conta;
  if (d.acao === 'verBoleto') { $('#modalConta').hidden = true; abrirBoleto(+d.d); }
  else if (d.acao === 'verPag') verificarPagamento(+d.d);
  else if (d.acao === 'copiarBo') { const p = c.p.find(x => x.d === +d.d); if (p) { try { navigator.clipboard.writeText(p.bo.ld.replace(/\D/g, '')); } catch (err) {} notif('Código do boleto copiado'); } }
  else if (d.acao === 'cancelarBo') {
    const p = c.p.find(x => x.d === +d.d); if (!p || !confirm('Cancelar este boleto? Nenhum valor foi cobrado.')) return;
    p.x = { t: Date.now(), pt: 0 }; salvar(); render(); abrirConta();
  }
});
