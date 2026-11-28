
const DICAS = ['Espere 24 horas antes de comprar por impulso: muita vontade passa sozinha.', 'Pergunte a si mesmo: eu compraria isso se custasse horas do meu tempo?',
  'Use a lista de desejos: o que você ainda quer depois de uma semana vale mais a pena.', 'Promoção não é economia se você nem ia comprar.',
  'Antes de pagar, pense: onde isso vai ficar guardado daqui a um mês?', 'Defina uma meta de gastos para o mês e acompanhe no seu perfil.', 'Compare o preço com as horas de trabalho que ele custou.'];
const dicaDoDia = () => DICAS[Math.random() * DICAS.length | 0];

const _ld = $('#loader'); if (_ld) _ld.insertAdjacentHTML('beforeend', `<p class="dicaL">💡 ${dicaDoDia()}</p>`);

const modalBV = document.createElement('div'); modalBV.id = 'modalBoasVindas'; modalBV.className = 'modal'; modalBV.hidden = true;
modalBV.innerHTML = `<div class="caixa bv"><button class="x" data-fechar aria-label="Fechar">✕</button><img class="grande" src="img/mascote.png" alt="">
  <h2>Bem-vindo à Monkamine!</h2>
  <p>A Monkamine é uma loja <b>de brincadeira</b>, criada por RokhenDEV como projeto de portfólio. Nada é vendido, nenhuma cobrança é real e nenhum dado sai do seu navegador.</p>
  <h3>A ideia do projeto</h3>
  <p>Ajudar a acabar com o vício de comprar coisas desnecessárias na internet. Aqui, comprar dá um pouco de trabalho de propósito: o dinheiro vem dos minigames, aos poucos, cada preço mostra quantas horas de jogo ele vale e, antes de pagar, você confirma que pensou bem.</p>
  <h3>Para se divertir</h3>
  <ul class="lista"><li>🎮 Minigames para ganhar saldo</li><li>🎡 Roleta de cupons todos os dias</li><li>🏆 Níveis, conquistas e tarefas diárias</li><li>📦 Pedidos com entrega, rastreio e avaliação</li><li>♡ Lista de desejos para decidir com calma</li></ul>
  <p class="dica">💡 <b>Dica do mascote:</b> ${dicaDoDia()}</p>
  <div class="creditoDev"><img src="img/rokhendev-logo.png" alt="Logo RokhenDEV"><div><b>Desenvolvido por RokhenDEV</b><small>Dev. e design deste projeto de portfólio</small></div></div>
  <div class="linksDev">
    <a class="chip" href="https://github.com/RokhenDEV" target="_blank" rel="noopener"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg> GitHub</a>
    <a class="chip" href="https://rokhendev.github.io/portfolio-rokhen/" target="_blank" rel="noopener"><img class="ico" src="img/rokhendev-logo.png" alt=""> Portfólio</a>
  </div>
  <button class="pri" data-fechar>Entendi, vamos lá!</button></div>`;
document.body.appendChild(modalBV);
addEventListener('load', () => setTimeout(() => { modalBV.hidden = false; }, 1400));

let larg = 0;
const trava = () => {
  const abre = !!document.querySelector('.modal:not([hidden])'), b = document.body;
  if (abre === b.classList.contains('trava')) return;
  if (abre) larg = innerWidth - document.documentElement.clientWidth;
  b.classList.toggle('trava', abre); b.style.paddingRight = abre && larg > 0 ? larg + 'px' : '';
};
new MutationObserver(trava).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true });

const mesKey = (d = new Date()) => d.getFullYear() * 12 + d.getMonth();
const gastoMes = (c, k) => c.p.filter(p => !p.x && !(p.bo && !p.bo.ok) && mesKey(new Date(p.d)) === k).reduce((s, p) => s + p.t, 0);
function gastosHTML(c) {
  const atual = mesKey(), meses = [...Array(6)].map((_, i) => atual - 5 + i), tot = meses.map(k => gastoMes(c, k)), meta = c.meta || 0, max = Math.max(...tot, meta, 1);
  const cur = tot[5], prev = tot[4], h = cur / HORA, nome = k => new Date(Math.floor(k / 12), k % 12, 1).toLocaleDateString(pais().locale, { month: 'short' });
  const comp = prev > 0 && cur > 0 ? ` (${Math.abs(Math.round((cur - prev) / prev * 100))}% ${cur >= prev ? 'a mais' : 'a menos'} que no mês passado)` : '';
  return `<h3>Gastos do mês</h3><p>Neste mês você gastou <b>${moeda(cur)}</b>${comp}. Isso equivale a ${h < 1 ? 'menos de 1 hora' : 'cerca de ' + Math.round(h) + ' horas'} de minigames.</p>
    <div class="gbarras" role="img" aria-label="Gastos dos últimos 6 meses">${tot.map((v, i) => `<div title="${moeda(v)}"><i style="height:${Math.round(v / max * 70)}px"></i><small>${nome(meses[i])}</small></div>`).join('')}</div>
    <h3>Minha meta de gastos</h3>${meta ? `<div class="barra"><i style="width:${Math.min(100, cur / meta * 100)}%;${cur > meta ? 'background:#ef4444' : ''}"></i></div>
      <p><small>${cur > meta ? `Você passou da meta em ${moeda(cur - meta)}.` : `Ainda dá para gastar ${moeda(meta - cur)} neste mês.`} Meta: ${moeda(meta)}.</small></p>`
      : '<p><small>Defina um limite para o mês. Se uma compra passar dele, você é avisado antes de pagar.</small></p>'}
    <input id="metaIn" data-mask="num" data-max="7" inputmode="numeric" maxlength="7" placeholder="Meta mensal em reais (R$)" autocomplete="off">
    <button class="pri" data-acao="salvarMeta">${meta ? 'Atualizar meta' : 'Definir meta'}</button>${meta ? '<button class="chip" data-acao="tirarMeta">Remover meta</button>' : ''}`;
}
function avisoMeta(r) {
  const c = cfg.conta; if (!c || !c.meta) return '';
  const gasto = gastoMes(c, mesKey()), apos = gasto + r.final;
  return apos > c.meta ? `<p class="avmeta">⚠️ Com esta compra você ${gasto > c.meta ? 'continua' : 'passa'} da sua meta do mês: ${moeda(apos - c.meta)} acima de ${moeda(c.meta)}. Vale pensar mais um pouco.</p>`
    : `<p class="avmeta bom">✅ Esta compra cabe na sua meta do mês (restam ${moeda(c.meta - apos)}).</p>`;
}

const sug = document.createElement('div'); sug.id = 'sugest'; sug.className = 'sugest'; sug.hidden = true; $('.busca').appendChild(sug);
function sugerir() {
  const q = sem($('#busca').value.trim()); if (q.length < 2) { sug.hidden = true; return; }
  const l = PRODUTOS.filter(p => sem(`${p.nome} ${p.marca} ${p.cat}`).includes(q)).slice(0, 6);
  sug.innerHTML = l.map(p => `<button type="button" data-sug="${p.id}"><span>${p.emoji}</span><b>${p.nome}</b><small>${p.marca}</small><em>${moeda(preco(p))}</em></button>`).join('');
  sug.hidden = !l.length;
}
$('#busca').addEventListener('input', sugerir);
$('#busca').addEventListener('keydown', e => { if (e.key === 'Escape') sug.hidden = true; });

document.addEventListener('click', e => {
  const t = e.target.closest('button'), d = t ? t.dataset : {};
  if (!e.target.closest('.busca')) sug.hidden = true;
  if (!t) return;
  if (d.sug) { sug.hidden = true; abrirProduto(d.sug); }
  else if (d.acao === 'salvarMeta') {
    const v = +$('#metaIn').value; if (!v) return notif('Digite um valor para a meta.');
    cfg.conta.meta = v; salvar(); abrirConta(); notif('Meta mensal definida');
  } else if (d.acao === 'tirarMeta') { delete cfg.conta.meta; salvar(); abrirConta(); }
});
