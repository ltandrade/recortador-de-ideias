# Recortador de ideias

Gerador de ideias, títulos e letras pelo método **cut-up**, inspirado no **Verbasizer**, o programa que David Bowie usou nos anos 90 para escrever as letras do álbum *Outside*.

Você escreve frases sobre assuntos que não têm nada a ver um com o outro, o programa corta, mistura e devolve combinações inesperadas. O resultado não é o texto final: é a faísca para você reescrever.

**▶ Usar online:** https://ltandrade.github.io/recortador-de-ideias/

Disponível em **português, inglês e espanhol** (botões PT / EN / ES no topo). A interface, os textos de exemplo e as cartas de desvio mudam de idioma; o texto que você escreveu fica como está.

---

## Os quatro modos

| Modo | O que faz | De onde vem |
|---|---|---|
| **Verbasizer** | Cada frase é dividida entre 2 a 6 colunas. Cada linha nova pega um pedaço de cada coluna, vindo de frases diferentes. Você controla o peso de cada coluna e quanto as frases se misturam. Uma tabela mostra como suas frases foram fatiadas e quais pedaços estão na mesa. | Como Bowie descreveu o programa no documentário *Inspirations* (1997): ele dividia as frases entre colunas, usava de três a vinte e poucas frases e mandava randomizar. |
| **Cut-up** | Até quatro textos (diário, notícia, sonho, tema…) cortados em tiras de N palavras e religados ao acaso. Cada fonte tem peso. | O método que Bowie usava à mão desde os anos 70: parágrafos sobre assuntos diferentes, cortados em trechos de quatro ou cinco palavras, misturados e religados. |
| **Fold-in** | Junta a primeira metade de uma frase da página A com a segunda metade de uma frase da página B. | A variação de William Burroughs: dobrar duas páginas ao meio e encostar uma na outra. |
| **Grade** | Colunas de palavras (quem, faz, o quê, como, onde…). Cada linha sorteia uma palavra de cada coluna, com chance de aparecer. | O Verbasizer permitia restringir colunas a substantivos, verbos, adjetivos, cada uma com peso. |

Em todos os modos:

- **Fixar:** toque numa tira para fixá-la; ao embaralhar de novo, só as outras mudam.
- **Caderno:** a estrela guarda a linha. O caderno fica salvo no navegador.
- **Desfazer:** volta à mesa anterior (até 30 passos).
- **Copiar / Baixar .txt:** leva a mesa e o caderno para fora.
- **Desvio:** cartas com instruções curtas para quando travar, no espírito das *Oblique Strategies* de Brian Eno e Peter Schmidt. As frases são originais deste projeto, não as das cartas.
- **Atalho:** tecla `E` embaralha.
- **Idioma:** PT, EN ou ES. Na primeira visita segue o idioma do navegador; depois lembra a escolha.

## Como usar o resultado

1. Escreva material de verdade: coisas que você viu, leu, sonhou, o briefing do cliente. Quanto mais distantes os assuntos, melhores as colisões.
2. Embaralhe várias vezes sem julgar. Fixe as tiras que acenderem alguma coisa.
3. Guarde no caderno as linhas que pedem para ser continuadas.
4. Reescreva. Bowie dizia que o cut-up servia mais para despertar ideias do que para entregar a letra pronta.

Também serve para naming, conceitos de campanha, títulos e roteiros: use o exemplo **Briefing de marca** como ponto de partida.

## Estatísticas

O site publicado usa o Google Analytics (tag `GTM-NVSLM327`), mas só depois que a pessoa aceita o aviso de cookies; quem recusa não carrega nada do Google. Além das visitas, são registradas ações sem nenhum texto do usuário: `embaralhar`, `escolher_modo`, `copiar`, `baixar_txt`, `guardar_linha`, `tirar_carta`, `exemplo` e `trocar_idioma`, com o modo e o idioma em uso. Rodando localmente ou em outro endereço, o Analytics fica desligado.

## Rodar localmente

Não tem build nem dependências. Abra o `index.html` no navegador, ou sirva a pasta:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

Testes do motor (Node 18+):

```bash
npm test
```

## Aplicativo de Mac

A pasta [`desktop/`](desktop/) empacota este site como um aplicativo de Mac que funciona sem internet, guarda o caderno no computador e tem um item de menu para desinstalar. As instruções estão em [`desktop/README.md`](desktop/README.md).

## Estrutura

```
index.html        página
css/style.css     estilos
js/motor.js       lógica pura dos quatro modos (sem DOM, testável no Node)
js/i18n.js        textos da interface em PT, EN e ES
js/analytics.js   Google Analytics com aviso de consentimento
js/dados.js       textos de exemplo e cartas de desvio nos três idiomas
js/app.js         interface
test/             testes do motor (node --test)
```

`js/motor.js` funciona sozinho. Exemplo:

```js
const M = require('./js/motor.js');
const grade = M.colunas('o gato azul dorme no telhado\na chuva fina lava a rua', 3);
M.linhaVerbasizer(grade, { mistura: 0.8 });
// → [{ t: 'o gato', s: 0, l: 0, rot: 'Coluna 1' }, { t: 'fina lava', s: 1, l: 1, … }, …]
```

Todas as funções aceitam `r` (gerador aleatório). `M.semente(n)` cria um gerador reproduzível.

## Um pouco de história

- **Anos 1920:** os dadaístas montavam poemas tirando palavras recortadas de um chapéu.
- **1959:** o pintor Brion Gysin redescobre o corte e o apresenta a William Burroughs, que usa a técnica em livros como *Nova Express* e cria o fold-in.
- **1974:** no documentário *Cracked Actor* (BBC), Bowie mostra o cut-up feito à mão. Ele chamava o método de uma espécie de “tarô ocidental”.
- **1975–79:** Brian Eno e Peter Schmidt lançam as *Oblique Strategies*, usadas na trilogia de Berlim de Bowie (*Low*, *“Heroes”*, *Lodger*).
- **1995:** com o programador Ty Roberts (depois cofundador da Gracenote), Bowie leva o cut-up para um PowerBook: o **Verbasizer**, usado no álbum *Outside*.
- **2013:** Roberts recria o programa para a exposição *David Bowie Is*, no V&A, alimentado por notícias.

### Fontes

- [Vice — The Verbasizer was David Bowie’s 1995 lyric-writing Mac app](https://www.vice.com/en/article/the-verbasizer-was-david-bowies-1995-lyric-writing-mac-app/)
- [All About Jazz / Hypebot — Ty Roberts: from working with David Bowie to co-founding Gracenote](https://www.allaboutjazz.com/news/ty-roberts-from-working-with-david-bowie-to-co-founding-gracenote/)
- [Bowie Bible — 1.Outside: creative aids](https://bowiebible.com/albums/1-outside/2)
- [Wikipedia — Cut-up technique](https://en.wikipedia.org/wiki/Cut-up_technique)
- [Wikipedia — Oblique Strategies](https://en.wikipedia.org/wiki/Oblique_Strategies)
- [Open Culture — How David Bowie used William Burroughs’ cut-up technique](https://www.openculture.com/2015/02/bowie-cut-up-technique.html)

## Licença

MIT. Projeto independente, sem ligação com David Bowie, Ty Roberts ou Brian Eno. Textos de exemplo e cartas de desvio são originais.
