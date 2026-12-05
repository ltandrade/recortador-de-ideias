// Testes do motor: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/motor.js');
const DADOS = require('../js/dados.js');
const I = require('../js/i18n.js');
const D = DADOS.pt;

test('frases separa por linha e por pontuação final', () => {
  assert.deepEqual(M.frases('Um dois. Três quatro!\nCinco'), ['Um dois.', 'Três quatro!', 'Cinco']);
});

test('colunas divide cada frase em n pedaços na ordem', () => {
  const m = M.colunas('a b c d e f g', 3);
  assert.deepEqual(m, [['a b c', 'd e', 'f g']]);
  assert.equal(M.colunas('curta', 3)[0].filter(Boolean).length, 1);
});

test('Verbasizer com mistura 0 reconstrói uma frase original', () => {
  const texto = 'o gato azul dorme no telhado\na chuva fina lava a rua';
  const m = M.colunas(texto, 3);
  const r = M.semente(7);
  for (let i = 0; i < 20; i++) {
    const l = M.linhaVerbasizer(m, { mistura: 0, r });
    const linha = l[0].l;
    assert.ok(l.every(c => c.l === linha), 'todas as tiras vêm da mesma frase');
    assert.deepEqual(l.map(c => c.s), [0, 1, 2], 'colunas em ordem');
  }
});

test('Verbasizer respeita peso 0 de uma coluna', () => {
  const m = M.colunas(D.verbasizer.cidade, 4);
  const r = M.semente(3);
  for (let i = 0; i < 50; i++) {
    const l = M.linhaVerbasizer(m, { pesos: [100, 0, 100, 100], r });
    assert.ok(!l.some(c => c.s === 1));
  }
});

test('Cut-up corta no tamanho pedido e ignora fonte com peso 0', () => {
  const pool = M.pedacos([{ texto: 'um dois três quatro cinco seis', peso: 1 }, { texto: 'nunca aparece', peso: 0 }], { tam: 2, irregular: false });
  assert.deepEqual(pool.map(p => p.t), ['um dois', 'três quatro', 'cinco seis']);
});

test('Cut-up alterna fontes e não repete tira', () => {
  const fontes = D.cutup.cidade.t.map((t, i) => ({ nome: 'F' + i, texto: t, peso: 3 }));
  const pool = M.pedacos(fontes, { r: M.semente(1) });
  const usados = new Set();
  const l = M.linhaCutup(pool, { tiras: 5, usados, r: M.semente(2) });
  assert.equal(l.length, 5);
  for (let j = 1; j < l.length; j++) assert.notEqual(l[j].s, l[j - 1].s);
  assert.equal(new Set(l.map(c => c.t)).size, 5);
});

test('Fold-in junta pedaços das duas páginas', () => {
  const r = M.semente(5);
  for (let i = 0; i < 20; i++) {
    const l = M.linhaFoldIn(D.foldin.cidade[0], D.foldin.cidade[1], { r });
    assert.ok(l.length >= 1 && l.length <= 2);
    if (l.length === 2) assert.notEqual(l[0].s, l[1].s);
  }
  assert.deepEqual(M.linhaFoldIn('', 'algo'), []);
});

test('Grade sorteia uma palavra por coluna com peso 100', () => {
  const cols = [{ nome: 'A', palavras: 'x, y', peso: 100 }, { nome: 'B', palavras: 'z', peso: 100 }, { nome: 'C', palavras: '', peso: 100 }];
  const l = M.linhaGrade(cols, { r: M.semente(9) });
  assert.equal(l.length, 2);
  assert.equal(l[1].t, 'z');
});

test('mescla mantém tiras fixadas na posição', () => {
  const antiga = [{ t: 'a', pin: false }, { t: 'b', pin: true }];
  const nova = [{ t: 'x' }, { t: 'y' }, { t: 'z' }];
  assert.deepEqual(M.mescla(antiga, nova).map(c => c.t), ['x', 'b', 'z']);
  assert.deepEqual(M.mescla([{ t: 'a' }, { t: 'b' }, { t: 'c', pin: true }], [{ t: 'x' }]).map(c => c.t), ['x', 'c']);
});

test('limpa tira pontuação espanhola do começo', () => {
  assert.equal(M.limpa('¿quién más'), 'quién más');
  assert.equal(M.limpa('¡ya!'), 'ya');
});

test('os três idiomas têm as mesmas chaves de interface', () => {
  const base = Object.keys(I.textos.pt).sort();
  for (const l of ['en', 'es']) assert.deepEqual(Object.keys(I.textos[l]).sort(), base, l);
  for (const l of I.IDIOMAS) assert.equal(I.textos[l].faixa.length, I.textos.pt.faixa.length);
});

test('os três idiomas têm exemplos com o mesmo formato', () => {
  for (const l of ['pt', 'en', 'es']) {
    const d = DADOS[l];
    for (const ex of ['cidade', 'marca']) {
      assert.ok(M.frases(d.verbasizer[ex]).length >= 8, l + ' verbasizer ' + ex);
      assert.equal(d.cutup[ex].n.length, 4); assert.equal(d.cutup[ex].t.length, 4);
      assert.equal(d.foldin[ex].length, 2);
      assert.equal(d.grade[ex].length, 5);
    }
    assert.equal(d.cartas.length, DADOS.pt.cartas.length, l + ' cartas');
  }
});

test('t() troca variáveis e detecta idioma do navegador', () => {
  I.idioma = 'en';
  assert.equal(I.t('fraseN', { n: 3 }), '3 sentences');
  I.idioma = 'pt';
  assert.equal(I.detecta(null, 'es-AR'), 'es');
  assert.equal(I.detecta(null, 'fr-FR'), 'pt');
  assert.equal(I.detecta('en', 'pt-BR'), 'en');
});
