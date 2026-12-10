/*
 * Teste de fumaça do aplicativo: abre a janela de verdade e usa a interface.
 * Uso: xvfb-run -a npx electron --no-sandbox test/smoke.js <pasta-de-saida> [fase]
 * Fase 1 usa tudo e guarda uma linha no caderno; fase 2 reabre e confere se o caderno ficou salvo.
 */
'use strict';
const electron = require('electron');
const { app, session, clipboard } = electron;
const path = require('node:path');
const fs = require('node:fs');

const saida = path.resolve(process.argv.find(a => a.startsWith('--saida='))?.slice(8) || '/tmp/recortador-teste');
const fase = Number(process.argv.find(a => a.startsWith('--fase='))?.slice(7) || 1);
fs.mkdirSync(saida, { recursive: true });
app.setPath('userData', path.join(saida, 'perfil'));

const abertosFora = [];
electron.shell.openExternal = async url => { abertosFora.push(url); };

require(process.argv.find(a => a.startsWith('--main='))?.slice(7) || '../app/main.js');

const resultados = [];
const confere = (nome, ok, extra) => { resultados.push({ nome, ok: !!ok, extra }); };
const espera = ms => new Promise(r => setTimeout(r, ms));

app.on('browser-window-created', (e, janela) => {
  const wc = janela.webContents;
  const js = codigo => wc.executeJavaScript(codigo, true);
  let baixado = null;
  session.defaultSession.on('will-download', (ev, item) => {
    const destino = path.join(saida, 'baixado.txt');
    item.setSavePath(destino);
    item.once('done', (e2, estado) => { baixado = estado === 'completed' ? destino : 'falhou:' + estado; });
  });

  wc.once('did-finish-load', async () => {
    try {
      janela.show(); janela.focus(); wc.focus();
      await js('document.fonts.ready.then(() => true)');
      await espera(500);

      confere('endereço local', (await js('location.href')).startsWith('app://recortador/'));
      confere('contexto seguro', await js('isSecureContext'));
      confere('analytics desligado', await js('window.Analytics && window.Analytics.ativo === false'));
      confere('aviso de cookies escondido', await js('document.getElementById("cookies").hidden && document.getElementById("bCookies").hidden'));

      const fontes = await js(`Promise.all(['500 20px "Space Grotesk"','700 20px "Space Grotesk"','italic 400 20px "Instrument Serif"','400 16px Inter','600 16px Inter','400 13px "Roboto Mono"','500 13px "Roboto Mono"'].map(f => document.fonts.load(f).then(r => [f, r.length])))`);
      confere('fontes embutidas carregam', fontes.every(f => f[1] > 0), fontes);
      const usadas = await js('[...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.weight + " " + f.style)');
      confere('fontes em uso na página', usadas.length >= 5, usadas);

      if (fase === 2) {
        const cad = await js('JSON.parse(localStorage.getItem("recortador_caderno") || "[]")');
        confere('caderno continua salvo depois de fechar e abrir', cad.length === 1, cad);
        confere('idioma continua salvo', (await js('document.documentElement.lang')).startsWith('en'), await js('document.documentElement.lang'));
      } else {
        for (const modo of ['verbasizer', 'cutup', 'foldin', 'grade']) {
          await js(`document.querySelector('[data-modo="${modo}"]').click()`);
          await espera(150);
          const n = await js('[document.querySelectorAll("#linhas .linha").length, document.querySelectorAll("#linhas .tira").length]');
          confere('modo ' + modo + ' gera linhas', n[0] > 0 && n[1] >= n[0], n);
        }
        await js('document.querySelector(\'[data-modo="verbasizer"]\').click()');
        const antes = await js('document.querySelector("#linhas").textContent');
        await js('document.getElementById("bMix").click()');
        confere('embaralhar muda a mesa', antes !== await js('document.querySelector("#linhas").textContent'));

        await js('document.querySelector("[data-estrela]").click()');
        confere('estrela guarda no caderno', (await js('JSON.parse(localStorage.getItem("recortador_caderno")).length')) === 1);

        await clipboard.writeText('vazio');
        await js('document.getElementById("bCopia").click()');
        await espera(400);
        const toast = await js('document.getElementById("toast").textContent');
        const area = String(await clipboard.readText());
        confere('copiar leva a mesa para a área de transferência', area.includes(' / ') && area !== 'vazio', { toast, amostra: area.slice(0, 60) });

        await js('document.getElementById("bBaixa").click()');
        for (let i = 0; i < 40 && !baixado; i++) await espera(100);
        const txt = baixado && fs.existsSync(baixado) ? fs.readFileSync(baixado, 'utf8') : '';
        confere('baixar .txt salva o arquivo', txt.startsWith('# ') && txt.includes(' / '), { baixado, inicio: txt.slice(0, 50) });

        await js('document.querySelector(".fontes-lista a").click()');
        await espera(300);
        confere('link de fonte abre no navegador, não na janela', abertosFora.length === 1 && abertosFora[0].startsWith('https://www.vice.com/') && (await js('location.href')).startsWith('app://recortador/'), abertosFora);
        await js('document.querySelector(".rodape-links a[target=_blank]").click()');
        await espera(300);
        confere('link do rodapé abre no navegador', abertosFora.includes('https://www.ltandrade.com/'), abertosFora);

        await js('window.scrollTo(0, 0)');
        await espera(200);
        fs.writeFileSync(path.join(saida, 'tela-topo.png'), (await wc.capturePage()).toPNG());
        await js('document.getElementById("mesa").scrollIntoView()');
        await espera(300);
        fs.writeFileSync(path.join(saida, 'tela-mesa.png'), (await wc.capturePage()).toPNG());

        await js('document.querySelector(\'[data-lang="en"]\').click()');
        await espera(200);
        confere('troca de idioma', (await js('document.documentElement.lang')).startsWith('en'), await js('document.querySelector(".lead").textContent'));
      }

      confere('nenhum pedido para a internet', (global.__recortadorBloqueados || []).length === 0, global.__recortadorBloqueados);
      const menu = electron.Menu.getApplicationMenu();
      const rotulos = menu.items.map(i => i.label);
      const itensApp = menu.items[0].submenu.items.map(i => i.label).filter(Boolean);
      confere('menu tem Desinstalar', itensApp.some(l => /Desinstalar|Uninstall/.test(l)), { rotulos, itensApp });
    } catch (erro) {
      confere('teste rodou até o fim', false, String(erro && erro.stack || erro));
    }
    fs.writeFileSync(path.join(saida, `resultado-fase${fase}.json`), JSON.stringify(resultados, null, 2));
    for (const r of resultados) console.log((r.ok ? 'OK    ' : 'FALHA ') + r.nome + (r.ok ? '' : ' -> ' + JSON.stringify(r.extra)));
    await espera(300);
    app.exit(resultados.every(r => r.ok) ? 0 : 1);
  });
});
