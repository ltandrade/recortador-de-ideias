/*
 * Motor do Recortador de ideias.
 * Funções puras (sem DOM) para os quatro modos: Verbasizer, Cut-up, Fold-in e Grade.
 * Funciona no navegador (window.Motor) e no Node (module.exports), para os testes.
 * Toda função aceita r = gerador de números aleatórios [0,1) — padrão Math.random.
 */
(function (root) {
  'use strict';

  const rnd = (n, r) => Math.floor(r() * n);

  function palavras(texto) {
    return String(texto || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  }

  // Divide em frases: quebra de linha ou pontuação final seguida de espaço.
  function frases(texto) {
    return String(texto || '')
      .split(/\n+/)
      .flatMap(l => l.split(/(?<=[.!?;…])\s+/))
      .map(s => s.trim())
      .filter(Boolean);
  }

  const limpa = s => String(s).replace(/^[,;:—–\-"“”'‘’(¿¡]+|[.,;:!?…"“”'‘’)]+$/g, '').trim();

  function escolhePeso(itens, peso, r) {
    const tot = itens.reduce((a, x) => a + Math.max(0, peso(x)), 0);
    if (tot <= 0) return itens[rnd(itens.length, r)];
    let v = r() * tot;
    for (const x of itens) { v -= Math.max(0, peso(x)); if (v < 0) return x; }
    return itens[itens.length - 1];
  }

  /* ---------- Verbasizer ----------
   * Como Bowie descreveu: cada frase é dividida entre colunas; ao randomizar,
   * o programa escolhe pedaços de colunas diferentes e de linhas (frases) diferentes.
   */
  function colunas(texto, n) {
    n = Math.max(1, n | 0);
    return frases(texto).map(f => {
      const w = palavras(f);
      const base = Math.floor(w.length / n), extra = w.length % n;
      const segs = [];
      let i = 0;
      for (let j = 0; j < n; j++) {
        const tam = base + (j < extra ? 1 : 0);
        segs.push(limpa(w.slice(i, i + tam).join(' ')));
        i += tam;
      }
      return segs;
    });
  }

  // pesos: % de chance de cada coluna aparecer (0–100). mistura: 0 = mantém a frase, 1 = troca a cada coluna.
  function linhaVerbasizer(matriz, { pesos = [], mistura = 0.7, r = Math.random } = {}) {
    if (!matriz.length) return [];
    const n = matriz[0].length;
    let linha = rnd(matriz.length, r);
    const out = [];
    for (let j = 0; j < n; j++) {
      const p = pesos[j] == null ? 100 : pesos[j];
      if (r() * 100 >= p) continue;
      if (r() < mistura) linha = rnd(matriz.length, r);
      let seg = matriz[linha][j];
      if (!seg) {
        const comTexto = matriz.map((m, i) => i).filter(i => matriz[i][j]);
        if (!comTexto.length) continue;
        linha = comTexto[rnd(comTexto.length, r)];
        seg = matriz[linha][j];
      }
      out.push({ t: seg, s: j, l: linha, rot: 'Coluna ' + (j + 1) });
    }
    if (!out.length) {
      const todos = [];
      matriz.forEach((m, l) => m.forEach((seg, j) => seg && todos.push({ t: seg, s: j, l, rot: 'Coluna ' + (j + 1) })));
      if (todos.length) out.push(todos[rnd(todos.length, r)]);
    }
    return out;
  }

  /* ---------- Cut-up ----------
   * O método que Bowie descrevia: parágrafos sobre assuntos diferentes,
   * cortados em trechos de quatro ou cinco palavras, misturados e religados.
   */
  function pedacos(fontes, { tam = 4, irregular = true, r = Math.random } = {}) {
    const pool = [];
    fontes.forEach((f, s) => {
      if (!f || !(f.peso > 0)) return;
      const w = palavras(f.texto);
      let i = 0;
      while (i < w.length) {
        const n = Math.max(1, tam + (irregular ? rnd(3, r) - 1 : 0));
        const t = limpa(w.slice(i, i + n).join(' '));
        if (t) pool.push({ t, s, peso: f.peso, rot: f.nome || 'Fonte ' + (s + 1) });
        i += n;
      }
    });
    return pool;
  }

  function linhaCutup(pool, { tiras = 3, alternar = true, usados = new Set(), r = Math.random } = {}) {
    if (!pool.length) return [];
    const out = [];
    for (let j = 0; j < tiras; j++) {
      const prev = out[j - 1];
      let cand = pool.filter(p => !usados.has(p.t) && (!alternar || !prev || p.s !== prev.s));
      if (!cand.length) cand = pool.filter(p => !usados.has(p.t));
      if (!cand.length) cand = pool;
      const p = escolhePeso(cand, x => x.peso, r);
      usados.add(p.t);
      out.push({ t: p.t, s: p.s, rot: p.rot });
    }
    return out;
  }

  /* ---------- Fold-in ----------
   * Variação de Burroughs: dobrar duas páginas ao meio e ler a metade de uma
   * colada na metade da outra.
   */
  function linhaFoldIn(textoA, textoB, { r = Math.random, nomes = ['Página A', 'Página B'] } = {}) {
    const fa = frases(textoA), fb = frases(textoB);
    if (!fa.length || !fb.length) return [];
    const wa = palavras(fa[rnd(fa.length, r)]), wb = palavras(fb[rnd(fb.length, r)]);
    const corte = w => Math.min(w.length - 1, Math.max(1, Math.round(w.length / 2) + rnd(3, r) - 1));
    const ca = wa.length > 1 ? corte(wa) : 1, cb = wb.length > 1 ? corte(wb) : 0;
    const esq = { t: limpa(wa.slice(0, ca).join(' ')), s: 0, rot: nomes[0] };
    const dir = { t: limpa(wb.slice(cb).join(' ')), s: 1, rot: nomes[1] };
    const par = r() < 0.5 ? [esq, dir] : [
      { t: limpa(wb.slice(0, cb || 1).join(' ')), s: 1, rot: nomes[1] },
      { t: limpa(wa.slice(ca).join(' ')) || esq.t, s: 0, rot: nomes[0] }
    ];
    return par.filter(x => x.t);
  }

  /* ---------- Grade gramatical ----------
   * O Verbasizer permitia colunas restritas a substantivos, verbos, adjetivos…
   * cada uma com peso. Aqui cada coluna é uma lista de palavras com chance de aparecer.
   */
  function listaPalavras(s) {
    return String(s || '').split(/[,\n]+/).map(x => x.trim()).filter(Boolean);
  }

  function linhaGrade(cols, { r = Math.random } = {}) {
    const out = [];
    cols.forEach((c, s) => {
      const l = listaPalavras(c.palavras);
      if (!l.length) return;
      const p = c.peso == null ? 100 : c.peso;
      if (r() * 100 >= p) return;
      out.push({ t: l[rnd(l.length, r)], s, rot: c.nome || 'Coluna ' + (s + 1) });
    });
    if (!out.length) {
      const todas = cols.map((c, s) => ({ c, s, l: listaPalavras(c.palavras) })).filter(x => x.l.length);
      if (todas.length) {
        const x = todas[rnd(todas.length, r)];
        out.push({ t: x.l[rnd(x.l.length, r)], s: x.s, rot: x.c.nome || 'Coluna ' + (x.s + 1) });
      }
    }
    return out;
  }

  /* ---------- Fixar tiras ----------
   * Mantém as tiras fixadas na mesma posição e preenche o resto com a linha nova.
   */
  function mescla(antiga, nova) {
    if (!antiga || !antiga.some(c => c.pin)) return nova;
    const out = nova.slice();
    antiga.forEach((c, i) => {
      if (!c.pin) return;
      if (i < out.length) out[i] = c; else out.push(c);
    });
    return out;
  }

  // Gerador reproduzível (para testes e para "semente").
  function semente(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const Motor = {
    palavras, frases, limpa, escolhePeso, colunas, linhaVerbasizer,
    pedacos, linhaCutup, linhaFoldIn, listaPalavras, linhaGrade, mescla, semente
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Motor;
  else root.Motor = Motor;
})(typeof window !== 'undefined' ? window : globalThis);
