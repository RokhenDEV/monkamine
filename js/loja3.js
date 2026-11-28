
Object.assign(NOME_JOGO, { xadrez: 'Xadrez', blackjack: 'Blackjack' });
const mesN = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); }, semN = () => Math.floor(Date.now() / (7 * 864e5)), diaN = () => Math.floor(Date.now() / 864e5);
const b36 = n => n.toString(36).toUpperCase();
const codPedido = p => 'MK-' + b36(H('o' + p.d)).padStart(6, '0').slice(-6);

function pontosCompra(q, r) {
  let soma = 0, base = 0;
  Object.keys(q).forEach(id => { const p = prod(id), v = preco(p) * q[id]; base += v; soma += v / 10 * (p.origem !== cfg.pais ? 1.5 : 1) * (1 + p.desconto / 100 * 2); });
  return Math.floor(soma * (base ? r.t / base : 1)) * (r.m === 'sd' ? 2 : 1);
}
function economiaCompra(q, r) { const bruto = Object.keys(q).reduce((a, id) => a + prod(id).precoBase * q[id], 0); return Math.max(0, dinheiro(bruto - r.t + (r.descSaldo || 0))); }
const nomeMes = k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleDateString(pais().locale, { month: 'short', year: '2-digit' }); };
function economiaHTML(c) {
  const ped = c.p.filter(p => !p.x && p.ec), tot = ped.reduce((a, p) => a + p.ec, 0), meses = {};
  ped.forEach(p => { const d = new Date(p.d), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); meses[k] = (meses[k] || 0) + p.ec; });
  const ks = Object.keys(meses).sort().slice(-6), mx = Math.max(1, ...ks.map(k => meses[k]));
  return `<h3>💸 Quanto você já economizou</h3><div class="eco"><b>${moeda(tot)}</b><small>em promoções, descontos e pagamentos com saldo</small></div>${ks.map(k => `<div class="fonte"><span>${nomeMes(k)}</span><div class="barra"><i style="width:${meses[k] / mx * 100}%"></i></div><b>${moeda(meses[k])}</b></div>`).join('') || '<p><small>Suas economias por mês aparecem aqui depois da próxima compra.</small></p>'}`;
}

const bytesB64 = b => { let s = ''; b.forEach(x => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64Bytes = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
const baseSenha = senha => crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey', 'deriveBits']);
const chaveDe = async (senha, sal) => crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: 120000, hash: 'SHA-256' }, await baseSenha(senha), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const hashSenha = async (senha, sal) => bytesB64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: sal, iterations: 120000, hash: 'SHA-256' }, await baseSenha(senha), 256)));
async function definirSenha(c, senha) { const sal = crypto.getRandomValues(new Uint8Array(16)); c.ps = bytesB64(sal); c.ph = await hashSenha(senha, sal); }
const checaSenha = async (c, senha) => !!c.ph && c.ph === await hashSenha(senha, b64Bytes(c.ps));
const enxuta = c => ({ ...c, p: c.p.slice(0, 12), ex: (c.ex || []).slice(0, 20) });
async function gerarSave(c, senha, curto) {
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = await deflate(new TextEncoder().encode(JSON.stringify(curto ? enxuta(c) : c)), true), cif = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveDe(senha, sal), dados));
  const out = new Uint8Array(28 + cif.length); out.set(sal); out.set(iv, 16); out.set(cif, 28); return 'MK2.' + bytesB64(out);
}
async function lerSave(txt, senha) {
  txt = txt.trim(); if (txt.startsWith('LUMI-')) return lerCodigo(txt);
  const b = b64Bytes(txt.replace(/^MK2\./, '')), dados = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, await chaveDe(senha, b.slice(0, 16)), b.slice(28)));
  return JSON.parse(new TextDecoder().decode(await deflate(dados, false)));
}

const PN1 = ['Gabriel', 'Mariana', 'Lucas', 'Beatriz', 'Rafael', 'Camila', 'Pedro', 'Juliana', 'Thiago', 'Larissa', 'Matheus', 'Isabela', 'Felipe', 'Amanda', 'Bruno', 'Carolina', 'Diego', 'Fernanda', 'Henrique', 'Letícia', 'Vinícius', 'Bianca', 'Leonardo', 'Natália', 'Rodrigo', 'Aline', 'Caio', 'Renata', 'Eduardo', 'Vitória', 'Gustavo', 'Débora', 'Samuel', 'Helena', 'Arthur', 'Sofia', 'Davi', 'Laura', 'Miguel', 'Alice', 'Heitor', 'Valentina', 'Enzo', 'Manuela', 'Nicolas', 'Lívia', 'Otávio', 'Yasmin', 'João', 'Maria', 'Anderson', 'Priscila', 'Marcelo', 'Tatiane', 'Fábio', 'Raquel', 'Igor', 'Paula', 'Kauê', 'Ágatha'];
const PN2 = ['Silva', 'Souza', 'Oliveira', 'Santos', 'Lima', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Carvalho', 'Gomes', 'Martins', 'Araújo', 'Ribeiro', 'Rocha', 'Barbosa', 'Cardoso', 'Moreira', 'Teixeira', 'Dias', 'Ramos', 'Freitas', 'Mendes', 'Nunes', 'Pinto', 'Moura', 'Cavalcante', 'Campos', 'Fernandes'];
const AVP = ['🐵', '🦊', '🐼', '🐯', '🦁', '🐸', '🦄', '🐙', '🚀', '🎮', '🍕', '👾', '🤖', '🐱', '🐶', '🦉', '🌟', '🔥', '🍀', '🎧'];
const RORD = ['comum', 'raro', 'epico', 'lendario', 'mitico'];
const pickRar = (arr, alvo, x) => { for (let t = RORD.indexOf(alvo); t >= 0; t--) { const c = arr.filter(a => RORD.indexOf(a[1]) === t); if (c.length) return c[x % c.length][0]; } return null; };
const LISTA_F = Object.entries(NOME_FR).map(([id, v]) => [id, v[1]]), LISTA_B = Object.entries(NB).map(([id, v]) => [id, v[2]]), LISTA_U = Object.entries(NU).map(([id, v]) => [id, v[2]]);
function persona(seed) {
  const r = k => H('p' + seed + k), m = mesN(), s = semN(), a = PN1[(r('a') + m) % PN1.length], b = PN2[(r('b') + m * 3) % PN2.length];
  const nome = [`${a} ${b}`, `${a} ${b[0]}.`, `${a.toLowerCase()}_${b.toLowerCase()}`, `${a}${10 + r('n') % 90}`, `${b} ${a}`, `${a}.${b.toLowerCase()}`, `xX_${a}_Xx`][r('f') % 7];
  const nv = 4 + r('v') % 38 + (s + r('w')) % 30, p = r('r') % 100 + nv * .35, rb = p > 135 ? 'mitico' : p > 115 ? 'lendario' : p > 92 ? 'epico' : p > 60 ? 'raro' : 'comum';
  return { nome, nv, r: rb, av: AVP[(r('e') + m) % AVP.length], f: r('x') % 10 < 6 ? pickRar(LISTA_F, rb, r('f2')) : null, b: r('y') % 10 < 5 ? pickRar(LISTA_B, rb, r('b2')) : null, u: r('z') % 10 < 4 ? pickRar(LISTA_U, rb, r('u2')) : null, s: r('s') % 10 < 4 ? pickRar(SIMB, rb, r('s2')) : null };
}
function personaHTML(pe) {
  const ini = `<span class="nomefonte" style="${pe.u ? NU[pe.u][1] : ''}">${esc(pe.nome)}</span>${pe.s ? `<span class="simb">${pe.s}</span>` : ''}`;
  return `<span class="pe"><span class="pe-av avg" style="${pe.f ? frameCss(pe.f) : ''}">${pe.av}<i class="pe-nv" style="background:${RAR[pe.r].cor}">${pe.nv}</i></span><span class="pe-n">${pe.b ? `<span class="nomeplaca" style="${NB[pe.b][1]}">${ini}</span>` : ini}</span></span>`;
}
avisoCompra = function () {
  const itens = [...new Set([...Array(1 + (Math.random() * 2 | 0))].map(() => sorteia(PRODUTOS)))], el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<img src="img/mascote.png" alt=""><div>${personaHTML(persona(Math.random() * 2000 | 0))} comprou ${itens.map(p => `${1 + (Math.random() * 2 | 0)}x ${p.nome}`).join(', ')}${Math.random() < 0.5 ? `<br><small>“${sorteia(COMENTARIOS)}” ★★★★★</small>` : ''}</div>`;
  $('#avisos').appendChild(el); setTimeout(() => el.remove(), 6000);
};
const _avaliacoes = avaliacoesDe;
avaliacoesDe = (p, k) => _avaliacoes({ ...p, id: p.id + '#' + mesN() }, k).map((r, i) => ({ ...r, pe: persona(H(p.id) % 5000 + i * 131) }));

['modalLoja', 'modalTemp', 'modalCheckin'].forEach(id => { const m = document.createElement('div'); m.id = id; m.className = 'modal'; m.hidden = true; m.innerHTML = `<div class="caixa" id="${id}Corpo" style="max-width:min(900px,100%);width:min(900px,100%)"></div>`; document.body.appendChild(m); });
const cabeca = (tit, sub) => `<div class="perfil"><div><h2>${tit}</h2><small>${sub}</small></div><button class="chip" data-fechar>✕</button></div>`;
const exigeConta = txt => { if (cfg.conta) return false; abrirConta(txt); return true; };
function abrirLoja() { if (exigeConta('Crie uma conta para usar a loja de customização.')) return; const box = $('#modalLojaCorpo'), st = box.scrollTop; box.innerHTML = cabeca('🛍️ Loja de customização', 'Banners e fontes para o seu nome, molduras, símbolos, temas e layouts, de Comum a Mítico') + lojaTab(cfg.conta); $('#modalLoja').hidden = false; box.scrollTop = st; }
function abrirTemporada() { if (exigeConta('Crie uma conta para participar da temporada.')) return; const box = $('#modalTempCorpo'), st = box.scrollTop; box.innerHTML = cabeca('🌟 Temporada', 'Ganhe XP, suba de nível e resgate prêmios exclusivos') + temporadaTab(cfg.conta); $('#modalTemp').hidden = false; box.scrollTop = st; }
function refrescaCosm() { const c = cfg.conta; if (!$('#modalLoja').hidden) { $('#lojaItens').innerHTML = lojaItensHTML(c); $('#lojaSaldo').textContent = moeda(c.s); } else if (!$('#modalTemp').hidden) abrirTemporada(); else abrirConta(); }
[['btnLoja', '🛍️ Loja de customização'], ['btnTemp', '🌟 Temporada'], ['btnCheckin', '📅 Check-in diário']].reverse().forEach(([id, t]) => { const b = document.createElement('button'); b.id = id; b.className = 'chip'; b.textContent = t; $('#btnJogos').after(b); });

const CHK = [['+40 XP', c => ganharXP(40)], ['+1 giro na roleta', c => { c.rb = (c.rb || 0) + 1; }], ['+60 XP', c => ganharXP(60)], ['+R$ 0,05 de saldo', c => { c.s = dinheiro(c.s + 0.05); exAdd('Check-in diário', 0.05); }], ['+1 giro na roleta', c => { c.rb = (c.rb || 0) + 1; }], ['+100 XP', c => ganharXP(100)], ['+2 giros e +200 XP', c => { c.rb = (c.rb || 0) + 2; ganharXP(200); }]];
function abrirCheckin() {
  const c = cfg.conta; if (exigeConta('Crie uma conta para fazer o check-in diário.')) return; ini(c); c.ci = c.ci || { d: -1, n: 0 };
  const hoje = diaN(), feito = c.ci.d === hoje, seq = c.ci.d === hoje - 1 || feito ? c.ci.n : 0, prox = feito ? c.ci.n % 7 : seq % 7;
  $('#modalCheckinCorpo').innerHTML = cabeca('📅 Check-in diário', 'Volte todo dia para uma sequência de recompensas') + `<p>Sequência atual: <b>${seq}</b> dia(s).</p><div class="chkgrid">${CHK.map(([t], i) => `<div class="chk-d ${feito ? i < c.ci.n % 7 || (c.ci.n % 7 === 0 && c.ci.n > 0) ? 'ok' : '' : i < seq % 7 ? 'ok' : i === prox ? 'hoje' : ''}"><b>Dia ${i + 1}</b><small>${t}</small></div>`).join('')}</div>
    <button class="pri" data-acao="checkin" ${feito ? 'disabled' : ''}>${feito ? 'Check-in de hoje feito ✔' : 'Receber a recompensa de hoje'}</button>`;
  $('#modalCheckin').hidden = false;
}

let ovoSeg = 0, ovoEl = null, oculto = 0;
const ovoSome = () => { if (ovoEl) { ovoEl.remove(); ovoEl = null; ovoSeg = 0; } };
setInterval(() => {
  if (!cfg.conta) return;
  if (document.hidden) { if (!oculto) oculto = Date.now(); else if (Date.now() - oculto > 60000) ovoSome(); return; }
  oculto = 0; if (ovoEl) return;
  if (++ovoSeg >= 1200) { ovoSeg = 0; ovoEl = document.createElement('button'); ovoEl.id = 'ovoGlobal'; ovoEl.dataset.ovo = '1'; ovoEl.innerHTML = '<span>🥚</span><small>Ovo de ouro!</small>'; document.body.appendChild(ovoEl); notif('🥚 Um ovo de ouro apareceu! Toque nele para pegar.'); }
}, 1000);
window.addEventListener('pagehide', ovoSome);

if (cfg.conta) { tempo(cfg.conta); salvar(); }
setInterval(() => { if (cfg.conta) { tempo(cfg.conta); } }, 60000);

function premio(v) { const c = cfg.conta, d = diaN(); c.jl = c.jl && c.jl.d === d ? c.jl : { d, n: 0 }; if (c.jl.n >= 8) return false; c.jl.n++; ganharSaldoJogo(v); return true; }
const ganharSaldoJogo = v => ganhar(v);

const XP_ = { P: '♙', N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔', p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' }, XV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const XINI = 'rnbqkbnrpppppppp' + ' '.repeat(32) + 'PPPPPPPPRNBQKBNR';
let xd = null;
function xMov(b, i) {
  const ch = b[i], w = ch === ch.toUpperCase(), t = ch.toLowerCase(), r = i >> 3, c = i & 7, out = [], dono = x => x !== ' ' && (x === x.toUpperCase()) === w;
  const tenta = (rr, cc, soCap) => { if (rr < 0 || rr > 7 || cc < 0 || cc > 7) return false; const j = rr * 8 + cc, a = b[j]; if (dono(a)) return false; if (soCap && a === ' ') return false; out.push(j); return a === ' '; };
  if (t === 'p') { const d = w ? -1 : 1, ini = w ? 6 : 1; if (r + d >= 0 && r + d < 8 && b[(r + d) * 8 + c] === ' ') { out.push((r + d) * 8 + c); if (r === ini && b[(r + 2 * d) * 8 + c] === ' ') out.push((r + 2 * d) * 8 + c); } [-1, 1].forEach(dc => tenta(r + d, c + dc, true)); }
  else if (t === 'n') [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(([a, e]) => tenta(r + a, c + e));
  else if (t === 'k') { for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) if (a || e) tenta(r + a, c + e); }
  else (t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]).forEach(([a, e]) => { let rr = r + a, cc = c + e; while (tenta(rr, cc)) { rr += a; cc += e; } });
  return out;
}
const xFaz = (b, i, j) => { const n = b.split(''); n[j] = n[i]; n[i] = ' '; if (n[j] === 'P' && j < 8) n[j] = 'Q'; if (n[j] === 'p' && j > 55) n[j] = 'q'; return n.join(''); };
function xCheque(b, branco) { const rei = b.indexOf(branco ? 'K' : 'k'); if (rei < 0) return true; for (let i = 0; i < 64; i++) { const ch = b[i]; if (ch !== ' ' && (ch === ch.toUpperCase()) !== branco && xMov(b, i).includes(rei)) return true; } return false; }
function xLegais(b, branco) { const out = []; for (let i = 0; i < 64; i++) { const ch = b[i]; if (ch === ' ' || (ch === ch.toUpperCase()) !== branco) continue; xMov(b, i).forEach(j => { if (!xCheque(xFaz(b, i, j), branco)) out.push([i, j]); }); } return out; }
const xAval = b => { let s = 0; for (let i = 0; i < 64; i++) { const ch = b[i]; if (ch === ' ') continue; const v = XV[ch.toLowerCase()] + ((i >> 3) > 1 && (i >> 3) < 6 && (i & 7) > 1 && (i & 7) < 6 ? 8 : 0); s += ch === ch.toUpperCase() ? v : -v; } return s; };
function xNega(b, prof, branco, a, be) {
  const l = xLegais(b, branco); if (!l.length) return xCheque(b, branco) ? -99999 - prof : 0; if (!prof) return (branco ? 1 : -1) * xAval(b);
  l.sort((x, y) => (b[y[1]] !== ' ') - (b[x[1]] !== ' ')); let m = -1e9;
  for (const [i, j] of l) { const v = -xNega(xFaz(b, i, j), prof - 1, !branco, -be, -a); if (v > m) m = v; if (m > a) a = m; if (a >= be) break; } return m;
}
function xIA(b) { const l = xLegais(b, false); let melhor = null, mv = -1e9; l.sort(() => Math.random() - .5); for (const [i, j] of l) { const v = -xNega(xFaz(b, i, j), 2, true, -1e9, 1e9); if (v > mv) { mv = v; melhor = [i, j]; } } return melhor; }
function novoXadrez() { xd = { b: XINI, sel: -1, vez: true, fim: '' }; xTela(); }
function xTela() {
  const sel = xd.sel >= 0 ? xLegais(xd.b, true).filter(m => m[0] === xd.sel).map(m => m[1]) : [];
  $('#gCorpo').innerHTML = `<p>Você joga de brancas contra o computador. Vitória rende ${moeda(0.06)} e empate ${moeda(0.02)} (até 8 prêmios por dia entre xadrez e blackjack).</p><div id="xTab">${[...xd.b].map((ch, i) => `<button class="xc ${((i >> 3) + (i & 7)) % 2 ? 'esc' : 'cla'} ${i === xd.sel ? 'sel' : ''} ${sel.includes(i) ? 'alvo' : ''}" data-xc="${i}" aria-label="casa ${i + 1}">${ch === ' ' ? '' : XP_[ch]}</button>`).join('')}</div>
    <p id="xMsg">${xd.fim || (xd.vez ? (xCheque(xd.b, true) ? '⚠️ Seu rei está em xeque!' : 'Sua vez.') : 'O computador está pensando...')}</p><button class="chip" data-acao="novoX">Nova partida</button>`;
}
function xFim() {
  const l = xLegais(xd.b, xd.vez); if (l.length) return false; const c = xCheque(xd.b, xd.vez);
  if (c && !xd.vez) { xd.fim = '🏆 Xeque-mate! Você venceu.' + (premio(0.06) ? ` +${moeda(0.06)}` : ' (limite de prêmios de hoje atingido)'); } else if (c) xd.fim = 'Xeque-mate. O computador venceu.'; else { xd.fim = 'Empate por afogamento.'; premio(0.02); }
  xTela(); return true;
}
function xClica(i) {
  if (!xd || xd.fim || !xd.vez) return; const ch = xd.b[i];
  if (xd.sel >= 0 && xLegais(xd.b, true).some(m => m[0] === xd.sel && m[1] === i)) {
    xd.b = xFaz(xd.b, xd.sel, i); xd.sel = -1; xd.vez = false; if (xFim()) return; xTela();
    setTimeout(() => { if (!xd || $('#xTab') === null) return; const m = xIA(xd.b); if (m) xd.b = xFaz(xd.b, m[0], m[1]); xd.vez = true; if (!xFim()) xTela(); }, 350);
  } else { xd.sel = ch !== ' ' && ch === ch.toUpperCase() ? i : -1; xTela(); }
}

let bj = null;
const bjBaralho = () => [...'A23456789TJQK'].flatMap(v => ['♠', '♥', '♦', '♣'].map(n => v + n)).sort(() => Math.random() - .5);
const bjVal = m => { let s = 0, as = 0; m.forEach(c => { const v = c[0]; if (v === 'A') { as++; s += 11; } else s += 'TJQK'.includes(v) ? 10 : +v; }); while (s > 21 && as--) s -= 10; return s; };
const bjCarta = c => `<span class="carta-bj ${'♥♦'.includes(c[1]) ? 'verm' : ''}">${c[0] === 'T' ? '10' : c[0]}${c[1]}</span>`;
function novoBlackjack() { bj = { d: bjBaralho(), j: [], c: [], fim: '' }; bj.j.push(bj.d.pop(), bj.d.pop()); bj.c.push(bj.d.pop(), bj.d.pop()); if (bjVal(bj.j) === 21) bjFim(); else bjTela(); }
function bjTela() {
  $('#gCorpo').innerHTML = `<p>Chegue o mais perto de 21 sem passar. Vitória rende ${moeda(0.03)} (blackjack ${moeda(0.05)}), até 8 prêmios por dia entre xadrez e blackjack.</p>
    <h3>Banca ${bj.fim ? '(' + bjVal(bj.c) + ')' : ''}</h3><div>${bj.c.map((c, i) => !bj.fim && i ? '<span class="carta-bj">🂠</span>' : bjCarta(c)).join('')}</div>
    <h3>Você (${bjVal(bj.j)})</h3><div>${bj.j.map(bjCarta).join('')}</div><p id="bjMsg">${bj.fim}</p>
    ${bj.fim ? '<button class="pri" data-acao="novoBJ">Nova rodada</button>' : '<button class="pri" data-acao="bjPedir">Pedir carta</button><button class="chip" data-acao="bjParar">Parar</button>'}`;
}
function bjFim() {
  while (bjVal(bj.c) < 17) bj.c.push(bj.d.pop()); const j = bjVal(bj.j), c = bjVal(bj.c), nat = j === 21 && bj.j.length === 2; let t;
  if (j > 21) t = 'Você estourou. A banca venceu.'; else if (c > 21 || j > c) { const v = nat ? 0.05 : 0.03; t = `🏆 Você venceu! ${premio(v) ? '+' + moeda(v) : '(limite de prêmios de hoje atingido)'}`; } else if (j === c) t = 'Empate.'; else t = 'A banca venceu.';
  bj.fim = t; bjTela();
}

document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, c = cfg.conta, msg = (id, x) => { const m = $(id); if (m) m.textContent = x; };
  if (t.id === 'btnLoja') abrirLoja(); else if (t.id === 'btnTemp') abrirTemporada(); else if (t.id === 'btnCheckin') abrirCheckin();
  else if (d.go) { if (d.go === 'loja') abrirLoja(); else if (d.go === 'temp') abrirTemporada(); else if (c) abrirJogos(); else abrirConta('Crie uma conta para jogar e guardar seu saldo.'); }
  else if (d.lj) { lojaT = d.lj; document.querySelectorAll('[data-lj]').forEach(x => x.classList.toggle('on', x === t)); $('#lojaItens').innerHTML = lojaItensHTML(c); t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }
  else if (d.lr !== undefined) { lojaR = d.lr; document.querySelectorAll('[data-lr]').forEach(x => x.classList.toggle('on', x === t)); $('#lojaItens').innerHTML = lojaItensHTML(c); t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }
  else if (d.ovo && c) { const v = 50000 + Math.floor(Math.random() * 50001), f = fz(); f.m += v; f.t = (f.t || 0) + v; ovoSome(); salvar(); notif(`🥚 Ovo de ouro: +${fmt(v)} moedas da fazenda!`); fzAtualiza(); }
  else if (d.acao === 'checkin' && c) { const hoje = diaN(); if (c.ci.d === hoje) return; c.ci.n = c.ci.d === hoje - 1 ? c.ci.n + 1 : 1; c.ci.d = hoje; const [txt, fn] = CHK[(c.ci.n - 1) % 7]; fn(c); salvar(); notif('📅 Check-in feito: ' + txt); abrirCheckin(); gAtualiza(); }
  else if (d.acao === 'gerarSave' || d.acao === 'baixarSave') {
    if (!c) return; const senha = $('#sSenha').value; if (senha.length < 4) return msg('#sMsg', 'Digite a sua senha (mínimo 4 caracteres).');
    if (!c.ph) await definirSenha(c, senha); else if (!await checaSenha(c, senha)) return msg('#sMsg', 'Senha incorreta.');
    salvar();
    if (d.acao === 'gerarSave') { $('#cCodigo').value = await gerarSave(c, senha, true); msg('#sMsg', 'Código gerado. O código curto guarda os últimos pedidos; o arquivo guarda tudo.'); }
    else { const url = URL.createObjectURL(new Blob([await gerarSave(c, senha, false)], { type: 'text/plain' })), a = document.createElement('a'); a.href = url; a.download = 'monkamine-save.monka'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); msg('#sMsg', 'Arquivo baixado. Guarde-o com a sua senha.'); }
  }
  else if (d.xc !== undefined) xClica(+d.xc); else if (d.acao === 'novoX') novoXadrez();
  else if (d.acao === 'bjPedir') { bj.j.push(bj.d.pop()); if (bjVal(bj.j) >= 21) bjFim(); else bjTela(); } else if (d.acao === 'bjParar') bjFim(); else if (d.acao === 'novoBJ') novoBlackjack();
});
