/*
 * Verbasizer — versão secreta do Recortador de ideias.
 * Como Bowie descreveu o programa de 1995: cada frase digitada é dividida entre colunas;
 * ao randomizar, o programa pega pedaços de colunas diferentes e de frases (linhas) diferentes.
 * Cada coluna tem peso de 0 a 5, como no original.
 *
 * O código de acesso não fica no fonte: só o hash SHA-256 dele. Não é segurança de verdade
 * (é um site estático e público), é só a porta da brincadeira.
 */
(function () {
  'use strict';
  const M = window.Motor, DADOS = window.Dados;
  const HASH = '31207a2065f46a5b948fce6fe5c13e85abaf5631e2f894b47dcd4fce14f6c57b';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const guarda = {
    ler(k, d) { try { const v = localStorage.getItem('recortador_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    gravar(k, v) { try { localStorage.setItem('recortador_' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  };
  const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Textos ---------- */
  const T = {
    pt: {
      pular: 'Pular para o resultado', menu: 'Menu', arquivo: 'Arquivo', editar: 'Editar', verbasize: 'Verbasizar', ajuda: 'Ajuda', idioma: 'Idioma',
      mExemplo: 'Carregar exemplo', mLimpar: 'Limpar frases', mExportar: 'Exportar como texto', mVoltar: 'Voltar ao Recortador',
      mCopiar: 'Copiar resultado', mCopiarScrap: 'Copiar álbum', mSortear: 'Randomizar', mPesos: 'Pesos iguais', mSobre: 'Sobre o Verbasizer…',
      frase: 'Frase', frasePh: 'Digite uma frase e clique em Adicionar', adicionar: 'Adicionar', colunas: 'Colunas', mistura: 'Aleatoriedade', linhas: 'Linhas',
      legenda: 'Frases divididas em colunas', col: 'Col.', peso: 'Peso da coluna {n}', apagar: 'Apagar frase {n}', semFrases: 'Nenhuma frase ainda. Digite uma acima.',
      contagem: '{n} frases', contagem1: '1 frase', sortear: 'Randomizar', resultado: 'Resultado', vazio: 'Clique em Randomizar.',
      dica: 'Clique numa linha para guardá-la no Álbum. Tecla R randomiza.', album: 'Álbum', albumVazio: 'Nada guardado ainda.', copiar: 'Copiar', esvaziar: 'Esvaziar', remover: 'Remover',
      portaTit: 'Programa restrito', portaTxt: 'Digite o código de acesso para abrir o Verbasizer.', codigo: 'Código', cancelar: 'Cancelar', ok: 'OK', errado: 'Código errado. Tente de novo.',
      sobreTxt: 'Releitura do Verbasizer, o programa que Ty Roberts criou para David Bowie em 1995 e que foi usado no álbum Outside. Bowie digitava frases, o programa dividia cada uma em colunas e sorteava pedaços de colunas e frases diferentes. Projeto independente, sem ligação com Bowie ou Roberts.',
      anuncio: '{n} linhas novas.', copiado: 'Copiado', nada: 'Nada para copiar', guardada: 'Guardada no álbum', tirada: 'Tirada do álbum', naoCopiou: 'Não deu para copiar aqui', arquivoTxt: 'verbasizer.txt'
    },
    en: {
      pular: 'Skip to the result', menu: 'Menu', arquivo: 'File', editar: 'Edit', verbasize: 'Verbasize', ajuda: 'Help', idioma: 'Language',
      mExemplo: 'Load sample', mLimpar: 'Clear sentences', mExportar: 'Export as text', mVoltar: 'Back to the Idea Cutter',
      mCopiar: 'Copy result', mCopiarScrap: 'Copy scrapbook', mSortear: 'Randomize', mPesos: 'Equal weights', mSobre: 'About Verbasizer…',
      frase: 'Sentence', frasePh: 'Type a sentence and click Add', adicionar: 'Add', colunas: 'Columns', mistura: 'Randomness', linhas: 'Lines',
      legenda: 'Sentences split into columns', col: 'Col.', peso: 'Column {n} weight', apagar: 'Delete sentence {n}', semFrases: 'No sentences yet. Type one above.',
      contagem: '{n} sentences', contagem1: '1 sentence', sortear: 'Randomize', resultado: 'Result', vazio: 'Click Randomize.',
      dica: 'Click a line to keep it in the Scrapbook. Press R to randomize.', album: 'Scrapbook', albumVazio: 'Nothing kept yet.', copiar: 'Copy', esvaziar: 'Empty', remover: 'Remove',
      portaTit: 'Restricted program', portaTxt: 'Enter the access code to open the Verbasizer.', codigo: 'Code', cancelar: 'Cancel', ok: 'OK', errado: 'Wrong code. Try again.',
      sobreTxt: 'A re-creation of the Verbasizer, the program Ty Roberts built for David Bowie in 1995 and used on the album Outside. Bowie typed sentences, the program split each one into columns and drew pieces from different columns and sentences. Independent project, not affiliated with Bowie or Roberts.',
      anuncio: '{n} new lines.', copiado: 'Copied', nada: 'Nothing to copy', guardada: 'Kept in the scrapbook', tirada: 'Removed from the scrapbook', naoCopiou: 'Couldn’t copy here', arquivoTxt: 'verbasizer.txt'
    },
    es: {
      pular: 'Saltar al resultado', menu: 'Menú', arquivo: 'Archivo', editar: 'Edición', verbasize: 'Verbasizar', ajuda: 'Ayuda', idioma: 'Idioma',
      mExemplo: 'Cargar ejemplo', mLimpar: 'Borrar frases', mExportar: 'Exportar como texto', mVoltar: 'Volver al Recortador',
      mCopiar: 'Copiar resultado', mCopiarScrap: 'Copiar álbum', mSortear: 'Aleatorizar', mPesos: 'Pesos iguales', mSobre: 'Acerca de Verbasizer…',
      frase: 'Frase', frasePh: 'Escribe una frase y haz clic en Añadir', adicionar: 'Añadir', colunas: 'Columnas', mistura: 'Aleatoriedad', linhas: 'Líneas',
      legenda: 'Frases divididas en columnas', col: 'Col.', peso: 'Peso de la columna {n}', apagar: 'Borrar frase {n}', semFrases: 'Aún no hay frases. Escribe una arriba.',
      contagem: '{n} frases', contagem1: '1 frase', sortear: 'Aleatorizar', resultado: 'Resultado', vazio: 'Haz clic en Aleatorizar.',
      dica: 'Haz clic en una línea para guardarla en el Álbum. La tecla R aleatoriza.', album: 'Álbum', albumVazio: 'Aún no hay nada guardado.', copiar: 'Copiar', esvaziar: 'Vaciar', remover: 'Quitar',
      portaTit: 'Programa restringido', portaTxt: 'Escribe el código de acceso para abrir el Verbasizer.', codigo: 'Código', cancelar: 'Cancelar', ok: 'OK', errado: 'Código incorrecto. Inténtalo de nuevo.',
      sobreTxt: 'Recreación del Verbasizer, el programa que Ty Roberts creó para David Bowie en 1995 y que se usó en el álbum Outside. Bowie escribía frases, el programa dividía cada una en columnas y sorteaba trozos de columnas y frases distintas. Proyecto independiente, sin vínculo con Bowie ni Roberts.',
      anuncio: '{n} líneas nuevas.', copiado: 'Copiado', nada: 'Nada que copiar', guardada: 'Guardada en el álbum', tirada: 'Quitada del álbum', naoCopiou: 'No se pudo copiar aquí', arquivoTxt: 'verbasizer.txt'
    }
  };
  const LANG = { pt: 'pt-BR', en: 'en', es: 'es' };
  let idioma = guarda.ler('idioma', null);
  if (!T[idioma]) {
    const n = (navigator.language || '').toLowerCase();
    idioma = n.startsWith('es') ? 'es' : n.startsWith('en') ? 'en' : 'pt';
  }
  const t = (k, v) => String(T[idioma][k] ?? T.pt[k] ?? k).replace(/\{(\w+)\}/g, (m, x) => (v && x in v ? v[x] : m));

  function aplicaTextos() {
    document.documentElement.lang = LANG[idioma];
    $$('[data-t]').forEach(el => {
      const kbd = el.querySelector('kbd');
      el.textContent = t(el.dataset.t);
      if (kbd) { el.append(' '); el.append(kbd); }
    });
    $$('[data-ta]').forEach(el => el.dataset.ta.split(';').forEach(p => {
      const [a, k] = p.split(':'); el.setAttribute(a, t(k));
    }));
    $('#idioma').value = idioma;
  }

  /* ---------- Estado ---------- */
  const exemplo = () => M.frases(DADOS[idioma].verbasizer.cidade);
  const S = Object.assign({ frases: null, cols: 4, mistura: 70, nLinhas: 5, pesos: [5, 5, 5, 5, 5, 5, 5, 5] }, guarda.ler('verbasizer', {}));
  if (!Array.isArray(S.frases)) S.frases = exemplo();
  let album = guarda.ler('verbasizer_album', []);
  let saida = [];
  const salva = () => guarda.gravar('verbasizer', S);
  const mede = (n, p) => { if (window.Analytics) window.Analytics.evento(n, Object.assign({ pagina: 'verbasizer', idioma }, p)); };

  // Divide uma frase em n colunas, na ordem, como no motor principal.
  function divide(f) {
    const w = M.palavras(f), n = S.cols, base = Math.floor(w.length / n), extra = w.length % n, segs = [];
    let i = 0;
    for (let j = 0; j < n; j++) { const tam = base + (j < extra ? 1 : 0); segs.push(M.limpa(w.slice(i, i + tam).join(' '))); i += tam; }
    return segs;
  }
  const matriz = () => S.frases.map(divide);

  /* ---------- Grade ---------- */
  function desenhaGrade() {
    const m = matriz();
    const usados = new Set();
    saida.forEach(l => l.partes.forEach(c => usados.add(c.l + ':' + c.s)));
    const opcoes = v => [0, 1, 2, 3, 4, 5].map(n => `<option value="${n}"${n === v ? ' selected' : ''}>${n}</option>`).join('');
    $('#grade thead').innerHTML = '<tr><th scope="col">#</th>' +
      Array.from({ length: S.cols }, (_, j) => `<th scope="col">${esc(t('col'))} ${j + 1}<select data-peso="${j}" aria-label="${esc(t('peso', { n: j + 1 }))}">${opcoes(S.pesos[j])}</select></th>`).join('') +
      '<th scope="col"><span class="sr">' + esc(t('remover')) + '</span></th></tr>';
    $('#grade tbody').innerHTML = m.length
      ? m.map((row, i) => `<tr><th scope="row">${i + 1}</th>${row.map((seg, j) => `<td class="${usados.has(i + ':' + j) ? 'usado' : ''}">${esc(seg)}</td>`).join('')}` +
        `<td class="apaga"><button data-apaga="${i}" aria-label="${esc(t('apagar', { n: i + 1 }))}">×</button></td></tr>`).join('')
      : `<tr class="vazia"><td colspan="${S.cols + 2}">${esc(t('semFrases'))}</td></tr>`;
    $('#contagem').textContent = m.length === 1 ? t('contagem1') : t('contagem', { n: m.length });
  }
  $('#grade').addEventListener('change', e => {
    const j = e.target.dataset.peso; if (j == null) return;
    S.pesos[j] = +e.target.value; salva();
  });
  $('#grade').addEventListener('click', e => {
    const b = e.target.closest('[data-apaga]'); if (!b) return;
    const i = +b.dataset.apaga;
    S.frases.splice(i, 1); salva(); saida = []; desenhaSaida(); desenhaGrade();
    const prox = $(`[data-apaga="${Math.min(i, S.frases.length - 1)}"]`);
    (prox || $('#frase')).focus();
  });

  /* ---------- Controles ---------- */
  function preencheControles() {
    $('#cols').innerHTML = [2, 3, 4, 5, 6, 7, 8].map(n => `<option${n === S.cols ? ' selected' : ''}>${n}</option>`).join('');
    $('#nLinhas').innerHTML = [1, 2, 3, 4, 5, 6, 8, 10].map(n => `<option${n === S.nLinhas ? ' selected' : ''}>${n}</option>`).join('');
    $('#mistura').value = S.mistura; $('#misturaVal').textContent = S.mistura + '%';
  }
  $('#cols').addEventListener('change', e => { S.cols = +e.target.value; salva(); saida = []; desenhaSaida(); desenhaGrade(); });
  $('#nLinhas').addEventListener('change', e => { S.nLinhas = +e.target.value; salva(); });
  $('#mistura').addEventListener('input', e => { S.mistura = +e.target.value; $('#misturaVal').textContent = S.mistura + '%'; salva(); });
  $('#fEntrada').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#frase').value.trim(); if (!v) { $('#frase').focus(); return; }
    S.frases.push(v); salva(); $('#frase').value = ''; desenhaGrade(); $('#frase').focus();
    mede('verbasizer_frase');
  });

  /* ---------- Randomizar e saída ---------- */
  let animando = 0;
  function sorteia() {
    const m = matriz().filter(r => r.some(Boolean));
    if (!m.length) { desenhaSaida(); $('#frase').focus(); return; }
    const pesos = S.pesos.slice(0, S.cols).map(w => w * 20);
    const nova = [];
    for (let i = 0; i < S.nLinhas; i++) {
      const partes = M.linhaVerbasizer(matriz(), { pesos, mistura: S.mistura / 100 });
      if (partes.length) nova.push({ partes, texto: partes.map(c => c.t).join(' ') });
    }
    saida = nova;
    desenhaGrade();
    desenhaSaida(true);
    $('#anuncio').textContent = '';
    setTimeout(() => { $('#anuncio').textContent = t('anuncio', { n: saida.length }); }, 50);
    mede('verbasizer_randomizar', { colunas: S.cols });
  }

  function desenhaSaida(animar) {
    const lista = $('#saidaLista');
    const id = ++animando;
    if (!saida.length) { lista.innerHTML = `<li><p class="vazio">${esc(t('vazio'))}</p></li>`; return; }
    lista.innerHTML = saida.map((l, i) =>
      `<li><button data-linha="${i}" aria-pressed="${album.includes(l.texto)}"><span class="sr">${esc(l.texto)}</span><span class="vis" aria-hidden="true">${animar ? '' : esc(l.texto)}</span></button></li>`).join('');
    if (!animar || semMovimento()) { $$('#saidaLista .vis').forEach((el, i) => { el.textContent = saida[i].texto; }); return; }
    // Monta letra por letra, como a tela original.
    const vis = $$('#saidaLista .vis');
    let li = 0, ci = 0;
    const cursor = document.createElement('span'); cursor.className = 'cursor';
    (function passo() {
      if (id !== animando) return;
      if (li >= vis.length) { cursor.remove(); return; }
      const alvo = saida[li].texto;
      ci = Math.min(alvo.length, ci + 2);
      vis[li].textContent = alvo.slice(0, ci);
      vis[li].append(cursor);
      if (ci >= alvo.length) { li++; ci = 0; setTimeout(passo, 160); } else setTimeout(passo, 28);
    })();
  }
  $('#saidaLista').addEventListener('click', e => {
    const b = e.target.closest('[data-linha]'); if (!b) return;
    const x = saida[+b.dataset.linha].texto;
    const nova = !album.includes(x);
    album = nova ? [x, ...album] : album.filter(y => y !== x);
    guarda.gravar('verbasizer_album', album);
    b.setAttribute('aria-pressed', String(nova));
    desenhaAlbum(); toast(t(nova ? 'guardada' : 'tirada'));
    if (nova) mede('verbasizer_guardar');
  });
  $('#bSortear').addEventListener('click', sorteia);

  /* ---------- Álbum ---------- */
  function desenhaAlbum() {
    $('#albumLista').innerHTML = album.length
      ? album.map((x, i) => `<li><span>${esc(x)}</span><button data-tira="${i}" aria-label="${esc(t('remover'))}: ${esc(x)}">×</button></li>`).join('')
      : `<li class="vazio">${esc(t('albumVazio'))}</li>`;
  }
  $('#albumLista').addEventListener('click', e => {
    const b = e.target.closest('[data-tira]'); if (!b) return;
    album.splice(+b.dataset.tira, 1); guarda.gravar('verbasizer_album', album); desenhaAlbum(); desenhaSaida();
  });
  $('#bLimpaAlbum').addEventListener('click', () => { album = []; guarda.gravar('verbasizer_album', album); desenhaAlbum(); desenhaSaida(); });

  /* ---------- Utilidades ---------- */
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toast.id); toast.id = setTimeout(() => el.classList.remove('on'), 1600);
  }
  function copia(s) {
    if (!s) { toast(t('nada')); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => toast(t('copiado')), () => toast(t('naoCopiou')));
    else toast(t('naoCopiou'));
  }
  function exporta() {
    const corpo = '# Verbasizer — ' + new Date().toLocaleString(LANG[idioma]) + '\n\n' + saida.map(l => l.texto).join('\n') +
      (album.length ? '\n\n## ' + t('album') + '\n' + album.join('\n') : '') + '\n';
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([corpo], { type: 'text/plain;charset=utf-8' }));
      a.download = t('arquivoTxt'); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) { copia(corpo); }
  }

  /* ---------- Menus (padrão de divulgação: botão + lista) ---------- */
  function fechaMenus(exceto) {
    $$('.menu-btn').forEach(b => { if (b !== exceto) { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls')).hidden = true; } });
  }
  $$('.menu-btn').forEach(b => {
    b.addEventListener('click', () => {
      const abrir = b.getAttribute('aria-expanded') !== 'true';
      fechaMenus(b);
      b.setAttribute('aria-expanded', String(abrir));
      const lista = $('#' + b.getAttribute('aria-controls'));
      lista.hidden = !abrir;
      if (abrir) lista.querySelector('button').focus();
    });
  });
  $$('.menu-lista').forEach(lista => lista.addEventListener('keydown', e => {
    const itens = [...lista.querySelectorAll('button')], i = itens.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); itens[(i + 1) % itens.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); itens[(i - 1 + itens.length) % itens.length].focus(); }
    if (e.key === 'Escape') { const b = $(`[aria-controls="${lista.id}"]`); fechaMenus(); b.focus(); }
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) fechaMenus(); });

  const ACOES = {
    exemplo() { S.frases = exemplo(); salva(); saida = []; desenhaGrade(); sorteia(); },
    limpar() { S.frases = []; salva(); saida = []; desenhaGrade(); desenhaSaida(); $('#frase').focus(); },
    exportar: exporta,
    voltar() { location.href = 'index.html'; },
    copiar() { copia(saida.map(l => l.texto).join('\n')); },
    copiarScrap() { copia(album.join('\n')); },
    sortear: sorteia,
    pesos() { S.pesos = S.pesos.map(() => 5); salva(); desenhaGrade(); },
    sobre() { $('#sobre').showModal(); $('#bFechaSobre').focus(); }
  };
  $$('[data-acao]').forEach(b => b.addEventListener('click', () => { fechaMenus(); ACOES[b.dataset.acao](); }));
  $('#bFechaSobre').addEventListener('click', () => $('#sobre').close());

  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'r' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, dialog')) return;
    e.preventDefault(); sorteia();
  });

  $('#idioma').addEventListener('change', e => {
    const antes = exemplo().join('\n');
    idioma = e.target.value; guarda.gravar('idioma', idioma);
    if (S.frases.join('\n') === antes) { S.frases = exemplo(); salva(); saida = []; }
    aplicaTextos(); desenhaGrade(); desenhaSaida(); desenhaAlbum();
  });

  /* ---------- Relógio da barra ---------- */
  function relogio() { $('#relogio').textContent = new Date().toLocaleTimeString(LANG[idioma], { hour: '2-digit', minute: '2-digit' }); }
  relogio(); setInterval(relogio, 30000);

  /* ---------- Porta com código ---------- */
  async function hash(txt) {
    const dados = new TextEncoder().encode(txt.trim().toLowerCase());
    const buf = await crypto.subtle.digest('SHA-256', dados);
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const liberado = () => guarda.ler('secreto', false) === true;
  function trava(sim) {
    $('#mesa').inert = sim; $('.menubar').inert = sim;
  }
  function abrePorta() {
    trava(true);
    const d = $('#porta');
    d.showModal(); $('#codigo').focus();
  }
  $('#fPorta').addEventListener('submit', async e => {
    e.preventDefault();
    let ok = false;
    try { ok = (await hash($('#codigo').value)) === HASH; } catch (err) { ok = false; }
    if (ok) {
      guarda.gravar('secreto', true);
      $('#porta').close(); trava(false); $('#portaErro').textContent = '';
      mede('verbasizer_desbloqueio');
      $('#bSortear').focus(); sorteia();
    } else {
      $('#portaErro').textContent = t('errado');
      $('#codigo').select();
    }
  });
  $('#bCancela').addEventListener('click', () => { location.href = 'index.html'; });
  $('#porta').addEventListener('cancel', e => { e.preventDefault(); location.href = 'index.html'; });

  /* ---------- Início ---------- */
  aplicaTextos(); preencheControles(); desenhaGrade(); desenhaSaida(); desenhaAlbum();
  if (liberado()) sorteia(); else abrePorta();
})();
