/* Interface do Recortador de ideias. Depende de Motor (motor.js), I18N (i18n.js) e Dados (dados.js). */
(function () {
  'use strict';
  const M = window.Motor, I = window.I18N, DADOS = window.Dados;
  const t = I.t;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const copiaObj = o => JSON.parse(JSON.stringify(o));

  /* ---------- Estado ---------- */
  const guarda = {
    ler(k, d) { try { const v = localStorage.getItem('recortador_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    gravar(k, v) { try { localStorage.setItem('recortador_' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  };

  I.idioma = I.detecta(guarda.ler('idioma', null), navigator.language);
  const D = () => DADOS[I.idioma];

  const padrao = () => ({
    modo: 'verbasizer',
    nLinhas: 6,
    vb: { texto: D().verbasizer.cidade, cols: 4, mistura: 70, pesos: [100, 100, 100, 100, 100, 100] },
    cu: { fontes: D().cutup.cidade.t.map((tx, i) => ({ nome: D().cutup.cidade.n[i], texto: tx, peso: 3 })), tam: 4, tiras: 3, irreg: true, alterna: true },
    fi: { a: D().foldin.cidade[0], b: D().foldin.cidade[1] },
    gr: { cols: copiaObj(D().grade.cidade) }
  });
  const S = Object.assign(padrao(), guarda.ler('estado', {}));
  let linhas = [];
  let historico = [];
  let caderno = guarda.ler('caderno', []);
  const salva = () => guarda.gravar('estado', S);
  // Envia só o nome da ação; nunca o texto do usuário. Não faz nada sem consentimento.
  const mede = (nome, params) => { if (window.Analytics) window.Analytics.evento(nome, Object.assign({ modo: S.modo, idioma: I.idioma }, params)); };

  /* ---------- Geração ---------- */
  function gerador() {
    const r = Math.random;
    if (S.modo === 'verbasizer') {
      const m = M.colunas(S.vb.texto, S.vb.cols);
      return () => M.linhaVerbasizer(m, { pesos: S.vb.pesos.slice(0, S.vb.cols), mistura: S.vb.mistura / 100, r });
    }
    if (S.modo === 'cutup') {
      const pool = M.pedacos(S.cu.fontes, { tam: S.cu.tam, irregular: S.cu.irreg, r });
      const usados = new Set();
      linhas.forEach(l => l.forEach(c => c.pin && usados.add(c.t)));
      return () => M.linhaCutup(pool, { tiras: S.cu.tiras, alternar: S.cu.alterna, usados, r });
    }
    if (S.modo === 'foldin') return () => M.linhaFoldIn(S.fi.a, S.fi.b, { r });
    return () => M.linhaGrade(S.gr.cols, { r });
  }

  function embaralha(guardarHistorico = true) {
    if (guardarHistorico && linhas.length) {
      historico.push(copiaObj(linhas));
      if (historico.length > 30) historico.shift();
    }
    const gera = gerador();
    const nova = [];
    for (let i = 0; i < S.nLinhas; i++) {
      const l = gera();
      if (!l.length) break;
      nova.push(M.mescla(linhas[i], l.map(c => Object.assign({ pin: false }, c))));
    }
    linhas = nova;
    desenhaMesa();
    if (S.modo === 'verbasizer') desenhaGrade();
  }

  /* ---------- Mesa ---------- */
  // O rótulo de cada tira vem do idioma atual e dos nomes que o usuário deu às fontes e colunas.
  function rotulo(c) {
    if (S.modo === 'verbasizer') return t('coluna') + ' ' + (c.s + 1);
    if (S.modo === 'foldin') return c.s === 0 ? t('fi.a') : t('fi.b');
    if (S.modo === 'cutup') return (S.cu.fontes[c.s] && S.cu.fontes[c.s].nome) || c.rot || '';
    return (S.gr.cols[c.s] && S.gr.cols[c.s].nome) || c.rot || '';
  }
  const texto = l => l.map(c => c.t).join(' / ');
  function desenhaMesa() {
    $('#bDesfaz').disabled = !historico.length;
    if (!linhas.length) {
      $('#linhas').innerHTML = `<p class="vazio-mesa">${esc(t('mesa.vazia'))}</p>`;
      return;
    }
    $('#linhas').innerHTML = linhas.map((l, i) => {
      const on = caderno.includes(texto(l));
      return '<div class="linha">' + l.map((c, j) =>
        `<button class="tira c${c.s % 6}${c.pin ? ' pin' : ''}" data-l="${i}" data-c="${j}" aria-pressed="${c.pin}">` +
        `<span class="rot">${esc(rotulo(c))}${c.pin ? ' ✦ ' + esc(t('fixada')) : ''}</span><span>${esc(c.t)}</span></button>`).join('') +
        `<button class="estrela${on ? ' on' : ''}" data-estrela="${i}" aria-label="${esc(t('aria.estrela'))}" aria-pressed="${on}">★</button></div>`;
    }).join('');
  }
  $('#linhas').addEventListener('click', e => {
    const tira = e.target.closest('.tira');
    if (tira) { const c = linhas[tira.dataset.l][tira.dataset.c]; c.pin = !c.pin; desenhaMesa(); return; }
    const s = e.target.closest('[data-estrela]');
    if (s) {
      const x = texto(linhas[s.dataset.estrela]);
      const nova = !caderno.includes(x);
      caderno = nova ? [x, ...caderno] : caderno.filter(y => y !== x);
      guarda.gravar('caderno', caderno);
      if (nova) mede('guardar_linha');
      desenhaCaderno(); desenhaMesa();
    }
  });

  /* ---------- Painel: Verbasizer ---------- */
  function desenhaPesos() {
    $('#vbPesos').innerHTML = Array.from({ length: S.vb.cols }, (_, j) =>
      `<label class="label-s">${esc(t('coluna'))} ${j + 1}<input type="range" min="0" max="100" step="10" value="${S.vb.pesos[j]}" data-peso="${j}" aria-label="${esc(t('aria.pesoColuna', { n: j + 1 }))}"><output>${S.vb.pesos[j]}%</output></label>`).join('');
  }
  function desenhaGrade() {
    const m = M.colunas(S.vb.texto, S.vb.cols);
    $('#vbConta').textContent = m.length === 1 ? t('frase1') : t('fraseN', { n: m.length });
    const usados = new Set();
    linhas.forEach(l => l.forEach(c => c.l != null && usados.add(c.l + ':' + c.s)));
    const cab = '<tr><th>#</th>' + Array.from({ length: S.vb.cols }, (_, j) => `<th>${esc(t('coluna'))} ${j + 1}</th>`).join('') + '</tr>';
    $('#vbGrade').innerHTML = '<thead>' + cab + '</thead><tbody>' + m.map((row, i) =>
      `<tr><td>${i + 1}</td>${row.map((seg, j) => `<td class="${usados.has(i + ':' + j) ? 'usado' : ''}">${esc(seg)}</td>`).join('')}</tr>`).join('') + '</tbody>';
  }
  $('#vbTexto').addEventListener('input', e => { S.vb.texto = e.target.value; salva(); desenhaGrade(); });
  $('#vbTexto').addEventListener('change', () => { linhas = []; embaralha(false); });
  $('#vbCols').addEventListener('input', e => {
    S.vb.cols = +e.target.value; $('#oVbCols').textContent = S.vb.cols; salva();
    desenhaPesos(); linhas = []; embaralha(false);
  });
  $('#vbMix').addEventListener('input', e => { S.vb.mistura = +e.target.value; $('#oVbMix').textContent = S.vb.mistura + '%'; salva(); });
  $('#vbMix').addEventListener('change', () => embaralha());
  $('#vbPesos').addEventListener('input', e => {
    const j = e.target.dataset.peso; if (j == null) return;
    S.vb.pesos[j] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value + '%'; salva();
  });
  $('#vbPesos').addEventListener('change', () => embaralha());

  /* ---------- Painel: Cut-up ---------- */
  function desenhaFontes() {
    $('#fontes').innerHTML = S.cu.fontes.map((f, i) => `<div>
      <input type="text" data-i="${i}" data-k="nome" value="${esc(f.nome)}" aria-label="${esc(t('aria.nomeFonte', { n: i + 1 }))}">
      <textarea rows="6" data-i="${i}" data-k="texto" aria-label="${esc(t('aria.textoFonte', { n: i + 1 }))}" placeholder="${esc(t('fonte.ph'))}">${esc(f.texto)}</textarea>
      <div class="peso">${esc(t('peso'))} <input type="range" min="0" max="5" value="${f.peso}" data-i="${i}" data-k="peso" aria-label="${esc(t('aria.pesoFonte', { n: i + 1 }))}"><output>${f.peso}</output></div>
    </div>`).join('');
  }
  $('#fontes').addEventListener('input', e => {
    const el = e.target, k = el.dataset.k; if (!k) return;
    const f = S.cu.fontes[+el.dataset.i];
    f[k] = k === 'peso' ? +el.value : el.value;
    if (k === 'peso') el.nextElementSibling.textContent = el.value;
    salva();
  });
  $('#fontes').addEventListener('change', () => embaralha());
  [['tam', 'oTam', 'tam'], ['tiras', 'oTiras', 'tiras']].forEach(([id, out, k]) => {
    $('#' + id).addEventListener('input', e => { S.cu[k] = +e.target.value; $('#' + out).textContent = e.target.value; salva(); });
    $('#' + id).addEventListener('change', () => { if (k === 'tam') linhas = []; embaralha(); });
  });
  [['irreg', 'irreg'], ['alterna', 'alterna']].forEach(([id, k]) =>
    $('#' + id).addEventListener('change', e => { S.cu[k] = e.target.checked; salva(); embaralha(); }));

  /* ---------- Painel: Fold-in ---------- */
  [['fiA', 'a'], ['fiB', 'b']].forEach(([id, k]) => {
    $('#' + id).addEventListener('input', e => { S.fi[k] = e.target.value; salva(); });
    $('#' + id).addEventListener('change', () => embaralha());
  });

  /* ---------- Painel: Grade ---------- */
  function desenhaGradeCols() {
    $('#gradeCols').innerHTML = S.gr.cols.map((c, i) => `<div>
      <input type="text" data-i="${i}" data-k="nome" value="${esc(c.nome)}" aria-label="${esc(t('aria.nomeColuna', { n: i + 1 }))}">
      <textarea rows="5" data-i="${i}" data-k="palavras" aria-label="${esc(t('aria.palavrasColuna', { n: i + 1 }))}" placeholder="${esc(t('grade.ph'))}">${esc(c.palavras)}</textarea>
      <div class="peso">${esc(t('chance'))} <input type="range" min="0" max="100" step="10" value="${c.peso}" data-i="${i}" data-k="peso" aria-label="${esc(t('aria.chanceColuna', { n: i + 1 }))}"><output>${c.peso}%</output></div>
    </div>`).join('');
  }
  $('#gradeCols').addEventListener('input', e => {
    const el = e.target, k = el.dataset.k; if (!k) return;
    const c = S.gr.cols[+el.dataset.i];
    c[k] = k === 'peso' ? +el.value : el.value;
    if (k === 'peso') el.nextElementSibling.textContent = el.value + '%';
    salva();
  });
  $('#gradeCols').addEventListener('change', () => embaralha());

  /* ---------- Exemplos ---------- */
  $$('[data-ex]').forEach(b => b.addEventListener('click', () => {
    const ex = b.dataset.ex, vazio = ex === 'limpar', d = D();
    if (S.modo === 'verbasizer') S.vb.texto = vazio ? '' : d.verbasizer[ex];
    if (S.modo === 'cutup') {
      const p = vazio ? null : d.cutup[ex];
      S.cu.fontes = S.cu.fontes.map((f, i) => ({ nome: p ? p.n[i] : f.nome, texto: p ? p.t[i] : '', peso: 3 }));
    }
    if (S.modo === 'foldin') { S.fi.a = vazio ? '' : d.foldin[ex][0]; S.fi.b = vazio ? '' : d.foldin[ex][1]; }
    if (S.modo === 'grade') {
      S.gr.cols = vazio ? S.gr.cols.map(c => ({ nome: c.nome, palavras: '', peso: c.peso })) : copiaObj(d.grade[ex]);
    }
    salva(); preenche(); linhas = []; embaralha(false);
    mede('exemplo', { exemplo: ex });
  }));

  /* ---------- Idioma ----------
   * Ao trocar de idioma, só os textos de exemplo que o usuário não alterou são traduzidos.
   * Qualquer texto escrito pelo usuário fica como está.
   */
  function traduzExemplos(de, para) {
    const A = DADOS[de], B = DADOS[para];
    let mudou = false;
    const troca = (atual, achaOrigem) => {
      for (const ex of ['cidade', 'marca']) {
        const r = achaOrigem(ex);
        if (r && atual === r[0]) { if (r[0] !== r[1]) mudou = true; return r[1]; }
      }
      return atual;
    };
    S.vb.texto = troca(S.vb.texto, ex => [A.verbasizer[ex], B.verbasizer[ex]]);
    S.cu.fontes.forEach((f, i) => {
      f.nome = troca(f.nome, ex => [A.cutup[ex].n[i], B.cutup[ex].n[i]]);
      f.texto = troca(f.texto, ex => [A.cutup[ex].t[i], B.cutup[ex].t[i]]);
    });
    S.fi.a = troca(S.fi.a, ex => [A.foldin[ex][0], B.foldin[ex][0]]);
    S.fi.b = troca(S.fi.b, ex => [A.foldin[ex][1], B.foldin[ex][1]]);
    S.gr.cols.forEach((c, i) => {
      c.nome = troca(c.nome, ex => A.grade[ex][i] && [A.grade[ex][i].nome, B.grade[ex][i].nome]);
      c.palavras = troca(c.palavras, ex => A.grade[ex][i] && [A.grade[ex][i].palavras, B.grade[ex][i].palavras]);
    });
    return mudou;
  }

  function aplicaTextos() {
    I.aplica(document);
    const volta = t('faixa').map(x => `<span>${esc(x)}</span><i>✦</i>`).join('');
    $('#faixa').innerHTML = volta + volta;
    $('#modoDesc').textContent = t('desc.' + S.modo);
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === I.idioma)));
  }

  function trocaIdioma(novo) {
    if (novo === I.idioma) return;
    const antigo = I.idioma;
    I.idioma = novo;
    guarda.gravar('idioma', novo);
    const mudou = traduzExemplos(antigo, novo);
    salva();
    aplicaTextos();
    preenche();
    desenhaCaderno();
    carta();
    if (mudou) { linhas = []; historico = []; embaralha(false); }
    else { desenhaMesa(); if (S.modo === 'verbasizer') desenhaGrade(); }
  }
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => { trocaIdioma(b.dataset.lang); mede('trocar_idioma'); }));

  /* ---------- Modos ---------- */
  function trocaModo(m) {
    S.modo = m; salva();
    $$('[data-modo]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.modo === m)));
    $$('[data-painel]').forEach(p => { p.hidden = p.dataset.painel !== m; });
    $('#modoDesc').textContent = t('desc.' + m);
    linhas = []; historico = [];
    embaralha(false);
  }
  $$('[data-modo]').forEach(b => b.addEventListener('click', () => { trocaModo(b.dataset.modo); mede('escolher_modo'); }));

  /* ---------- Barra ---------- */
  $('#bMix').addEventListener('click', () => { embaralha(); mede('embaralhar'); });
  $('#bVer').addEventListener('click', () => {
    embaralha(); mede('embaralhar', { origem: 'material' });
    $('#mesa').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  $('#bDesfaz').addEventListener('click', () => {
    if (!historico.length) return;
    linhas = historico.pop(); desenhaMesa();
    if (S.modo === 'verbasizer') desenhaGrade();
  });
  $('#bSolta').addEventListener('click', () => { linhas.forEach(l => l.forEach(c => { c.pin = false; })); desenhaMesa(); });
  $('#lin').addEventListener('input', e => { S.nLinhas = +e.target.value; $('#oLin').textContent = S.nLinhas; salva(); });
  $('#lin').addEventListener('change', () => embaralha());

  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toast.id); toast.id = setTimeout(() => el.classList.remove('on'), 1800);
  }
  function copia(s) {
    if (!s) { toast(t('toast.nada')); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(() => toast(t('toast.copiado')), () => toast(t('toast.naoCopiou')));
    } else toast(t('toast.naoCopiou'));
  }
  $('#bCopia').addEventListener('click', () => { copia(linhas.map(texto).join('\n')); mede('copiar'); });
  $('#bBaixa').addEventListener('click', () => {
    const corpo = '# ' + t('meta.title') + ' — ' + new Date().toLocaleString(document.documentElement.lang) + '\n\n## ' + t('txt.mesa') + '\n' +
      linhas.map(texto).join('\n') + (caderno.length ? '\n\n## ' + t('caderno.h') + '\n' + caderno.join('\n') : '') + '\n';
    mede('baixar_txt');
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([corpo], { type: 'text/plain;charset=utf-8' }));
      a.download = t('txt.arquivo');
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) { copia(corpo); }
  });

  /* ---------- Caderno ---------- */
  function desenhaCaderno() {
    $('#caderno').innerHTML = caderno.length
      ? caderno.map((x, i) => `<li><span>${esc(x)}</span><button data-apaga="${i}">${esc(t('cad.apagar'))}</button></li>`).join('')
      : `<li class="vazio">${esc(t('cad.vazio'))}</li>`;
  }
  $('#caderno').addEventListener('click', e => {
    const b = e.target.closest('[data-apaga]'); if (!b) return;
    caderno.splice(+b.dataset.apaga, 1); guarda.gravar('caderno', caderno); desenhaCaderno(); desenhaMesa();
  });
  $('#bCopCad').addEventListener('click', () => copia(caderno.join('\n')));
  $('#bLimpaCad').addEventListener('click', () => {
    if (!caderno.length) return;
    caderno = []; guarda.gravar('caderno', caderno); desenhaCaderno(); desenhaMesa(); toast(t('toast.cadVazio'));
  });

  /* ---------- Desvio ---------- */
  let ultima = -1;
  function carta() {
    const cartas = D().cartas;
    let i;
    do { i = Math.floor(Math.random() * cartas.length); } while (i === ultima && cartas.length > 1);
    ultima = i; $('#carta').textContent = cartas[i];
  }
  $('#bCarta').addEventListener('click', () => { carta(); mede('tirar_carta'); });

  /* ---------- Atalho ---------- */
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'e' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea')) return;
    e.preventDefault(); embaralha();
  });

  /* ---------- Entrada secreta ----------
   * Teclado: digitar o código em qualquer lugar fora dos campos abre o Verbasizer já liberado.
   * Toque: 7 toques rápidos no título abrem o Verbasizer, que pede o código.
   * O código não aparece no fonte: só o hash SHA-256 dele.
   */
  const SEGREDO = '31207a2065f46a5b948fce6fe5c13e85abaf5631e2f894b47dcd4fce14f6c57b';
  let digitado = '';
  document.addEventListener('keydown', async e => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select')) return;
    digitado = (digitado + e.key.toLowerCase()).slice(-7);
    if (digitado.length < 7 || !(window.crypto && crypto.subtle)) return;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(digitado));
    const h = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    if (h === SEGREDO) { guarda.gravar('secreto', true); location.href = 'verbasizer.html'; }
  });
  let toques = 0, ultimoToque = 0;
  $('.titulo').addEventListener('click', () => {
    const agora = Date.now();
    toques = agora - ultimoToque < 600 ? toques + 1 : 1;
    ultimoToque = agora;
    if (toques >= 7) location.href = 'verbasizer.html';
  });

  /* ---------- Início ---------- */
  function preenche() {
    $('#vbTexto').value = S.vb.texto;
    $('#vbCols').value = S.vb.cols; $('#oVbCols').textContent = S.vb.cols;
    $('#vbMix').value = S.vb.mistura; $('#oVbMix').textContent = S.vb.mistura + '%';
    $('#tam').value = S.cu.tam; $('#oTam').textContent = S.cu.tam;
    $('#tiras').value = S.cu.tiras; $('#oTiras').textContent = S.cu.tiras;
    $('#irreg').checked = S.cu.irreg; $('#alterna').checked = S.cu.alterna;
    $('#fiA').value = S.fi.a; $('#fiB').value = S.fi.b;
    $('#lin').value = S.nLinhas; $('#oLin').textContent = S.nLinhas;
    desenhaPesos(); desenhaFontes(); desenhaGradeCols(); desenhaGrade();
  }
  aplicaTextos(); preenche(); desenhaCaderno(); carta();
  trocaModo(['verbasizer', 'cutup', 'foldin', 'grade'].includes(S.modo) ? S.modo : 'verbasizer');
})();
