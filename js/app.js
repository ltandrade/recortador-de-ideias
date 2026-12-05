/* Interface do Recortador de ideias. Depende de Motor (motor.js) e Dados (dados.js). */
(function () {
  'use strict';
  const M = window.Motor, D = window.Dados;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const DESC = {
    verbasizer: 'Como o programa de Bowie: cada frase é dividida entre colunas, e cada linha nova pega pedaços de colunas e de frases diferentes.',
    cutup: 'O cut-up clássico: textos sobre assuntos sem relação, cortados em tiras de poucas palavras e religados ao acaso. O peso decide quanto cada fonte aparece.',
    foldin: 'A variação de Burroughs: duas páginas dobradas ao meio, metade de uma frase encostada na metade de outra.',
    grade: 'Colunas de palavras, como as colunas de substantivos, verbos e adjetivos do Verbasizer. Cada linha sorteia uma palavra de cada coluna.'
  };

  /* ---------- Estado ---------- */
  const guarda = {
    ler(k, d) { try { const v = localStorage.getItem('recortador_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    gravar(k, v) { try { localStorage.setItem('recortador_' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  };
  const padrao = () => ({
    modo: 'verbasizer',
    nLinhas: 6,
    vb: { texto: D.verbasizer.cidade, cols: 4, mistura: 70, pesos: [100, 100, 100, 100, 100, 100] },
    cu: { fontes: D.cutup.cidade.t.map((t, i) => ({ nome: D.cutup.cidade.n[i], texto: t, peso: 3 })), tam: 4, tiras: 3, irreg: true, alterna: true },
    fi: { a: D.foldin.cidade[0], b: D.foldin.cidade[1] },
    gr: { cols: JSON.parse(JSON.stringify(D.grade.cidade)) }
  });
  const S = Object.assign(padrao(), guarda.ler('estado', {}));
  let linhas = [];
  let historico = [];
  let caderno = guarda.ler('caderno', []);
  const salva = () => guarda.gravar('estado', S);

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
      historico.push(JSON.parse(JSON.stringify(linhas)));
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
  const texto = l => l.map(c => c.t).join(' / ');
  function desenhaMesa() {
    $('#bDesfaz').disabled = !historico.length;
    if (!linhas.length) {
      $('#linhas').innerHTML = '<p class="vazio-mesa">Escreva algo no material abaixo e toque em Embaralhar.</p>';
      return;
    }
    $('#linhas').innerHTML = linhas.map((l, i) => {
      const on = caderno.includes(texto(l));
      return '<div class="linha">' + l.map((c, j) =>
        `<button class="tira c${c.s % 6}${c.pin ? ' pin' : ''}" data-l="${i}" data-c="${j}" aria-pressed="${c.pin}">` +
        `<span class="rot">${esc(c.rot || '')}</span><span>${esc(c.t)}</span></button>`).join('') +
        `<button class="estrela${on ? ' on' : ''}" data-estrela="${i}" aria-label="Guardar linha no caderno" aria-pressed="${on}">★</button></div>`;
    }).join('');
  }
  $('#linhas').addEventListener('click', e => {
    const t = e.target.closest('.tira');
    if (t) { const c = linhas[t.dataset.l][t.dataset.c]; c.pin = !c.pin; desenhaMesa(); return; }
    const s = e.target.closest('[data-estrela]');
    if (s) {
      const x = texto(linhas[s.dataset.estrela]);
      caderno = caderno.includes(x) ? caderno.filter(y => y !== x) : [x, ...caderno];
      guarda.gravar('caderno', caderno);
      desenhaCaderno(); desenhaMesa();
    }
  });

  /* ---------- Painel: Verbasizer ---------- */
  function desenhaPesos() {
    $('#vbPesos').innerHTML = Array.from({ length: S.vb.cols }, (_, j) =>
      `<label class="label-s">Coluna ${j + 1}<input type="range" min="0" max="100" step="10" value="${S.vb.pesos[j]}" data-peso="${j}" aria-label="Peso da coluna ${j + 1}"><output>${S.vb.pesos[j]}%</output></label>`).join('');
  }
  function desenhaGrade() {
    const m = M.colunas(S.vb.texto, S.vb.cols);
    $('#vbConta').textContent = m.length === 1 ? '1 frase' : m.length + ' frases';
    const usados = new Set();
    linhas.forEach(l => l.forEach(c => c.l != null && usados.add(c.l + ':' + c.s)));
    const cab = '<tr><th>#</th>' + Array.from({ length: S.vb.cols }, (_, j) => `<th>Coluna ${j + 1}</th>`).join('') + '</tr>';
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
      <input type="text" data-i="${i}" data-k="nome" value="${esc(f.nome)}" aria-label="Nome da fonte ${i + 1}">
      <textarea rows="6" data-i="${i}" data-k="texto" aria-label="Texto da fonte ${i + 1}" placeholder="Escreva um ou dois parágrafos…">${esc(f.texto)}</textarea>
      <div class="peso">Peso <input type="range" min="0" max="5" value="${f.peso}" data-i="${i}" data-k="peso" aria-label="Peso da fonte ${i + 1}"><output>${f.peso}</output></div>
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
      <input type="text" data-i="${i}" data-k="nome" value="${esc(c.nome)}" aria-label="Nome da coluna ${i + 1}">
      <textarea rows="5" data-i="${i}" data-k="palavras" aria-label="Palavras da coluna ${i + 1}" placeholder="palavra, outra palavra, …">${esc(c.palavras)}</textarea>
      <div class="peso">Chance <input type="range" min="0" max="100" step="10" value="${c.peso}" data-i="${i}" data-k="peso" aria-label="Chance da coluna ${i + 1}"><output>${c.peso}%</output></div>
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
    const ex = b.dataset.ex, vazio = ex === 'limpar';
    if (S.modo === 'verbasizer') S.vb.texto = vazio ? '' : D.verbasizer[ex];
    if (S.modo === 'cutup') {
      const p = vazio ? null : D.cutup[ex];
      S.cu.fontes = S.cu.fontes.map((f, i) => ({ nome: p ? p.n[i] : f.nome, texto: p ? p.t[i] : '', peso: 3 }));
    }
    if (S.modo === 'foldin') { S.fi.a = vazio ? '' : D.foldin[ex][0]; S.fi.b = vazio ? '' : D.foldin[ex][1]; }
    if (S.modo === 'grade') {
      S.gr.cols = vazio ? S.gr.cols.map(c => ({ nome: c.nome, palavras: '', peso: c.peso }))
        : JSON.parse(JSON.stringify(D.grade[ex]));
    }
    salva(); preenche(); linhas = []; embaralha(false);
  }));

  /* ---------- Modos ---------- */
  function trocaModo(m) {
    S.modo = m; salva();
    $$('[data-modo]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.modo === m)));
    $$('[data-painel]').forEach(p => { p.hidden = p.dataset.painel !== m; });
    $('#modoDesc').textContent = DESC[m];
    linhas = []; historico = [];
    embaralha(false);
  }
  $$('[data-modo]').forEach(b => b.addEventListener('click', () => trocaModo(b.dataset.modo)));

  /* ---------- Barra ---------- */
  $('#bMix').addEventListener('click', () => embaralha());
  $('#bVer').addEventListener('click', () => {
    embaralha();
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
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('on'), 1800);
  }
  function copia(s) {
    if (!s) { toast('Nada para copiar'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(() => toast('Copiado'), () => toast('Não deu para copiar aqui'));
    } else toast('Não deu para copiar aqui');
  }
  $('#bCopia').addEventListener('click', () => copia(linhas.map(texto).join('\n')));
  $('#bBaixa').addEventListener('click', () => {
    const corpo = '# Recortador de ideias — ' + new Date().toLocaleString('pt-BR') + '\n\n## Mesa\n' +
      linhas.map(texto).join('\n') + (caderno.length ? '\n\n## Caderno\n' + caderno.join('\n') : '') + '\n';
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([corpo], { type: 'text/plain;charset=utf-8' }));
      a.download = 'recortes.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) { copia(corpo); }
  });

  /* ---------- Caderno ---------- */
  function desenhaCaderno() {
    $('#caderno').innerHTML = caderno.length
      ? caderno.map((x, i) => `<li><span>${esc(x)}</span><button data-apaga="${i}">Apagar</button></li>`).join('')
      : '<li class="vazio">Nenhuma linha guardada ainda.</li>';
  }
  $('#caderno').addEventListener('click', e => {
    const b = e.target.closest('[data-apaga]'); if (!b) return;
    caderno.splice(+b.dataset.apaga, 1); guarda.gravar('caderno', caderno); desenhaCaderno(); desenhaMesa();
  });
  $('#bCopCad').addEventListener('click', () => copia(caderno.join('\n')));
  $('#bLimpaCad').addEventListener('click', () => {
    if (!caderno.length) return;
    caderno = []; guarda.gravar('caderno', caderno); desenhaCaderno(); desenhaMesa(); toast('Caderno vazio');
  });

  /* ---------- Desvio ---------- */
  let ultima = -1;
  function carta() {
    let i;
    do { i = Math.floor(Math.random() * D.cartas.length); } while (i === ultima && D.cartas.length > 1);
    ultima = i; $('#carta').textContent = D.cartas[i];
  }
  $('#bCarta').addEventListener('click', carta);

  /* ---------- Atalho ---------- */
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'e' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea')) return;
    e.preventDefault(); embaralha();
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
  preenche(); desenhaCaderno(); carta();
  trocaModo(DESC[S.modo] ? S.modo : 'verbasizer');
})();
