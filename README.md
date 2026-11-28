# 🐵 Monkamine

![Monkamine — Diga não às compras desnecessárias! Pare, pense e economize!](img/banner-pare-pense-economize.jpg)

**Sua loja online, mas do outro lado.** 🛍️

### 🌐 [Acesse o site: rokhendev.github.io/monkamine](https://rokhendev.github.io/monkamine/)

Projeto de portfólio feito por [RokhenDEV](https://github.com/RokhenDEV) em HTML, CSS e JavaScript puros. Nenhuma compra é real, nenhum dado sai do navegador e não existe servidor: tudo roda e fica salvo só no seu próprio aparelho. 🔒

## 🎯 Objetivo

O Monkamine não é só uma vitrine de produtos: ele fala sobre a **compra por impulso movida a dopamina** 🧠 — o clique rápido que vem antes de pensar se o produto é mesmo necessário.

Lojas de verdade usam, de propósito, gatilhos para provocar essa sensação: contagens regressivas, roletas de desconto, avisos de "fulano acabou de comprar"... O Monkamine recria esses mesmos gatilhos com dinheiro falso, para que a pessoa possa:

1. 👀 **Reconhecer os gatilhos** ao vivo, sem gastar nada de verdade;
2. 🎮 **Sentir a recompensa em outro lugar** — nos minigames, no saldo que sobe devagar — em vez de só no botão "comprar";
3. 🧘 **Praticar o hábito de parar e pensar**, com ferramentas que tornam isso mais fácil do que difícil.

Por isso o mascote segura a mensagem lá em cima: **comprar sem precisar também é um vício.**

## ⚙️ Como funciona

O site tem os mesmos gatilhos de uma loja de verdade — e, ao lado de cada um, uma ferramenta para neutralizá-lo:

| 😈 O que vicia | 🛡️ O que ajuda a parar |
|---|---|
| ⏰ **Urgência**: ofertas relâmpago, promoções diárias e cronômetro de eventos | 🧘 **Modo foco**: some com banners e ofertas, deixa só a busca e a lista de desejos |
| 🎰 **Recompensa variável**: roleta diária de cupons (5% a 50%, os maiores são raros) | 🏦 **Cofre de metas**: acompanha quanto falta para juntar o saldo de um produto |
| 🎭 **Prova social fabricada**: avisos de compra e avaliações de "jogadores" que mudam sozinhos | 📒 **Carteira com extrato**: mostra tudo que entra e sai, e quanto já foi economizado |
| 🏆 **Gamificação do gasto**: pontos, XP e níveis que rendem mais pagando com o saldo do jogo | 📉 **Histórico de preço de 30 dias**: avisa se o desconto é bom de verdade |
| 💳 **Cartão de crédito**: faz a compra parecer instantânea e sem custo | 🐌 **O dinheiro do jogo rende devagar**, de propósito, para o "direito" de comprar custar esforço |
| 🛒 Pressa para fechar a compra | 💭 **Carrinho que "lembra"**: pergunta, com bom humor, se você ainda precisa daquilo · ⚖️ **Comparador de produtos** · ↩️ **Cancelamento custa pontos e XP**, para toda escolha ter uma consequência |

Por fora, o Monkamine é, antes de tudo, uma loja crível e completa — é o que torna a experiência convincente.

## ✨ Recursos

**Loja:** catálogo com 100+ produtos · busca e filtros · ofertas relâmpago e promoções diárias · categorias Nacionais 🚚 e Internacionais ✈️ · país com moeda, câmbio e fuso próprios · visual festivo nos dias de evento · frete e impostos calculados por origem · página própria de produto (vendidos, avaliações, histórico de preço, parecidos) · suporte automático 💬 e calendário de eventos 🎉.

**Conta e progressão:** login com senha e save por código ou arquivo `.monka` · avatar, molduras, fundos, banners e fontes de nome · níveis, conquistas e temporadas mensais 🏆 · loja de customização com raridades (Comum a Mítico) · aba de inventário.

**Compra:** carrinho detalhado por produto · checkout com cartão, boleto ou saldo do jogo · rastreio com código próprio · devolução e reembolso em 7 dias · cancelamento até a saída para entrega.

**Minigames:** clique, memória, jogo da velha, adivinhação, dama, quiz (com perguntas sobre o Brasil), reflexo, toupeira, fazendinha 🌾 (idle, com ovo de ouro 🥚), xadrez ♟️, blackjack 🃏 e check-in diário 📅.

## 📁 Estrutura

```
index.html
css/style.css
img/                    logo, mascote e imagens do site
img/produtos/           fotos dos produtos (veja o LEIA-ME.txt)
js/countries.js         países, moedas e câmbio
js/products.js          catálogo
js/promos.js            ofertas relâmpago e promoções diárias
js/events.js            calendário de eventos
js/app.js               loja, conta, checkout e minigames
js/extras.js            roleta, página do produto, suporte e eventos
js/pagamentos.js        formas de pagamento, boleto e cupons
js/nivel.js             níveis, conquistas e tarefas
js/melhorias.js         ajustes gerais
js/loja2.js             cofre de metas, carteira, temporadas, loja, histórico de preço, comparador e modo foco
js/loja3.js             loja de customização, raridades, xadrez, blackjack, check-in e save com senha
```

## 🚀 Como rodar

O site já está no ar em **[rokhendev.github.io/monkamine](https://rokhendev.github.io/monkamine/)**. Para rodar localmente, abra o `index.html` no navegador; com `index.html?demo`, 1 dia vale 1 minuto, para ver entregas e eventos sem esperar.

## ⚠️ Avisos

- 💾 Projeto de demonstração: a conta fica salva só neste navegador; quem tiver o código, o arquivo de save e a senha acessa a conta.
- 🏷️ Marcas citadas pertencem aos seus donos; preços são estimativas fictícias.

## 📜 Licença

MIT — veja [LICENSE](LICENSE). Qualquer pessoa pode usar, copiar, modificar e redistribuir o código, inclusive para fins comerciais, desde que mantenha o aviso de direitos autorais. Entregue "como está", sem garantias.

Feito com 💙 por [RokhenDEV](https://github.com/RokhenDEV).
