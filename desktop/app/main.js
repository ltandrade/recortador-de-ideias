/*
 * Recortador de ideias — aplicativo de desktop.
 * Abre o mesmo site (pasta web/) numa janela própria, sem servidor e sem internet.
 * O código do site não é alterado: este arquivo só cuida da janela, dos menus,
 * de abrir links no navegador, de salvar o .txt e de desinstalar.
 */
'use strict';
const { app, BrowserWindow, Menu, dialog, shell, protocol, session, clipboard } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawn } = require('node:child_process');

const NOME = 'Recortador de ideias';
const BUNDLE_ID = 'com.ltandrade.recortador-de-ideias';
const ESQUEMA = 'app';
const HOST = 'recortador';
const BASE = `${ESQUEMA}://${HOST}/`;
const WEB = path.join(__dirname, 'web');
const SITE = 'https://ltandrade.github.io/recortador-de-ideias/';
const REPO = 'https://github.com/ltandrade/recortador-de-ideias';

app.setName(NOME);

// O próprio Chromium também fica calado: sem atualização de componentes nem serviços em segundo plano.
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');

// Endereço próprio (app://recortador/) em vez de file://: mantém o caderno salvo
// sempre no mesmo lugar e deixa o botão Copiar funcionar.
protocol.registerSchemesAsPrivileged([
  { scheme: ESQUEMA, privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8'
};

/* ---------- Textos dos menus (segue o idioma do sistema) ---------- */
const TEXTOS = {
  pt: {
    sobre: `Sobre o ${NOME}`, desinstalar: `Desinstalar o ${NOME}…`, servicos: 'Serviços',
    ocultar: `Ocultar ${NOME}`, ocultarOutros: 'Ocultar outros', mostrarTudo: 'Mostrar tudo', sair: `Encerrar ${NOME}`,
    editar: 'Editar', desfazer: 'Desfazer', refazer: 'Refazer', recortar: 'Recortar', copiar: 'Copiar', colar: 'Colar', tudo: 'Selecionar tudo',
    ver: 'Visualizar', zoomReal: 'Tamanho real', zoomMais: 'Aumentar', zoomMenos: 'Diminuir', telaCheia: 'Tela cheia',
    janela: 'Janela', minimizar: 'Minimizar', zoom: 'Zoom', fechar: 'Fechar',
    ajuda: 'Ajuda', online: 'Versão online', codigo: 'Código no GitHub',
    abrirLink: 'Abrir no navegador', copiarLink: 'Copiar link',
    desBotao: 'Desinstalar', cancelar: 'Cancelar',
    desTitulo: `Desinstalar o ${NOME}?`,
    desDetalhe: 'O aplicativo vai para o Lixo e será fechado. Você pode recuperá-lo do Lixo enquanto não esvaziá-lo.',
    desDados: 'Apagar também o caderno e os textos salvos',
    desFalhou: 'Não foi possível mover o aplicativo para o Lixo.',
    desMover: `Mova o ${NOME} para a pasta Aplicativos e abra-o de lá antes de desinstalar. Se preferir, arraste o aplicativo para o Lixo.`,
    desDev: 'A desinstalação só funciona no aplicativo instalado.',
    credito: 'Gerador de ideias pelo método cut-up, inspirado no Verbasizer de David Bowie.\nFunciona sem internet: nada do que você escreve sai deste computador.',
    licenca: 'Licença MIT · ltandrade'
  },
  en: {
    sobre: `About ${NOME}`, desinstalar: `Uninstall ${NOME}…`, servicos: 'Services',
    ocultar: `Hide ${NOME}`, ocultarOutros: 'Hide Others', mostrarTudo: 'Show All', sair: `Quit ${NOME}`,
    editar: 'Edit', desfazer: 'Undo', refazer: 'Redo', recortar: 'Cut', copiar: 'Copy', colar: 'Paste', tudo: 'Select All',
    ver: 'View', zoomReal: 'Actual Size', zoomMais: 'Zoom In', zoomMenos: 'Zoom Out', telaCheia: 'Full Screen',
    janela: 'Window', minimizar: 'Minimize', zoom: 'Zoom', fechar: 'Close',
    ajuda: 'Help', online: 'Online version', codigo: 'Source on GitHub',
    abrirLink: 'Open in browser', copiarLink: 'Copy link',
    desBotao: 'Uninstall', cancelar: 'Cancel',
    desTitulo: `Uninstall ${NOME}?`,
    desDetalhe: 'The app will be moved to the Trash and closed. You can recover it from the Trash until you empty it.',
    desDados: 'Also delete the notebook and saved texts',
    desFalhou: 'The app could not be moved to the Trash.',
    desMover: `Move ${NOME} to the Applications folder and open it from there before uninstalling. Or simply drag the app to the Trash.`,
    desDev: 'Uninstalling only works in the installed app.',
    credito: 'Idea generator using the cut-up method, inspired by David Bowie’s Verbasizer.\nWorks offline: nothing you write leaves this computer.',
    licenca: 'MIT License · ltandrade'
  },
  es: {
    sobre: `Acerca de ${NOME}`, desinstalar: `Desinstalar ${NOME}…`, servicos: 'Servicios',
    ocultar: `Ocultar ${NOME}`, ocultarOutros: 'Ocultar otros', mostrarTudo: 'Mostrar todo', sair: `Salir de ${NOME}`,
    editar: 'Edición', desfazer: 'Deshacer', refazer: 'Rehacer', recortar: 'Cortar', copiar: 'Copiar', colar: 'Pegar', tudo: 'Seleccionar todo',
    ver: 'Visualización', zoomReal: 'Tamaño real', zoomMais: 'Ampliar', zoomMenos: 'Reducir', telaCheia: 'Pantalla completa',
    janela: 'Ventana', minimizar: 'Minimizar', zoom: 'Zoom', fechar: 'Cerrar',
    ajuda: 'Ayuda', online: 'Versión en línea', codigo: 'Código en GitHub',
    abrirLink: 'Abrir en el navegador', copiarLink: 'Copiar enlace',
    desBotao: 'Desinstalar', cancelar: 'Cancelar',
    desTitulo: `¿Desinstalar ${NOME}?`,
    desDetalhe: 'La aplicación se moverá a la Papelera y se cerrará. Puedes recuperarla de la Papelera mientras no la vacíes.',
    desDados: 'Borrar también el cuaderno y los textos guardados',
    desFalhou: 'No se pudo mover la aplicación a la Papelera.',
    desMover: `Mueve ${NOME} a la carpeta Aplicaciones y ábrela desde allí antes de desinstalar. O arrastra la aplicación a la Papelera.`,
    desDev: 'La desinstalación solo funciona en la aplicación instalada.',
    credito: 'Generador de ideas con el método cut-up, inspirado en el Verbasizer de David Bowie.\nFunciona sin internet: nada de lo que escribes sale de este ordenador.',
    licenca: 'Licencia MIT · ltandrade'
  }
};
let T = TEXTOS.pt;
function escolheIdioma() {
  const preferidos = [...(app.getPreferredSystemLanguages ? app.getPreferredSystemLanguages() : []), app.getLocale()];
  for (const p of preferidos) {
    const c = String(p).slice(0, 2).toLowerCase();
    if (TEXTOS[c]) { T = TEXTOS[c]; return; }
  }
  T = TEXTOS.en;
}

/* ---------- Janela ---------- */
let janela = null;
const arquivoJanela = () => path.join(app.getPath('userData'), 'janela.json');
function lerJanela() {
  try {
    const j = JSON.parse(fs.readFileSync(arquivoJanela(), 'utf8'));
    if (j && j.width >= 380 && j.height >= 480) return j;
  } catch (e) { /* primeira vez */ }
  return { width: 1280, height: 900 };
}
function gravarJanela() {
  if (!janela || janela.isDestroyed() || janela.isFullScreen() || janela.isMinimized()) return;
  try { fs.writeFileSync(arquivoJanela(), JSON.stringify(janela.getNormalBounds())); } catch (e) { /* sem disco */ }
}

function abreFora(url) {
  try {
    const u = new URL(url);
    if (['https:', 'http:', 'mailto:'].includes(u.protocol)) shell.openExternal(u.toString());
  } catch (e) { /* endereço inválido */ }
}

function criaJanela() {
  janela = new BrowserWindow(Object.assign(lerJanela(), {
    minWidth: 380,
    minHeight: 480,
    title: NOME,
    backgroundColor: '#f4f2ed',
    show: false,
    // No Mac a ortografia usa o corretor do sistema; nos outros sistemas exigiria baixar dicionários.
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: process.platform === 'darwin' }
  }));
  const wc = janela.webContents;
  janela.once('ready-to-show', () => janela.show());
  janela.on('close', gravarJanela);
  janela.on('closed', () => { janela = null; });
  janela.on('page-title-updated', e => e.preventDefault());

  // Links para fora (fontes, site do autor) abrem no navegador padrão.
  wc.setWindowOpenHandler(({ url }) => { abreFora(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e, url) => {
    if (!url.startsWith(BASE)) { e.preventDefault(); abreFora(url); }
  });

  wc.on('context-menu', (e, p) => {
    const itens = [];
    if (p.linkURL && /^https?:/.test(p.linkURL)) {
      itens.push({ label: T.abrirLink, click: () => abreFora(p.linkURL) });
      itens.push({ label: T.copiarLink, click: () => clipboard.writeText(p.linkURL) });
    }
    if (p.isEditable) {
      for (const s of (p.dictionarySuggestions || []).slice(0, 5)) itens.push({ label: s, click: () => wc.replaceMisspelling(s) });
      if (itens.length) itens.push({ type: 'separator' });
      itens.push(
        { label: T.recortar, role: 'cut', enabled: p.editFlags.canCut },
        { label: T.copiar, role: 'copy', enabled: p.editFlags.canCopy },
        { label: T.colar, role: 'paste', enabled: p.editFlags.canPaste },
        { type: 'separator' },
        { label: T.tudo, role: 'selectAll' }
      );
    } else if (p.selectionText && p.selectionText.trim()) {
      if (itens.length) itens.push({ type: 'separator' });
      itens.push({ label: T.copiar, role: 'copy' });
    }
    if (itens.length) Menu.buildFromTemplate(itens).popup({ window: janela });
  });

  janela.loadURL(BASE + 'index.html');
}

/* ---------- Desinstalar ---------- */
function caminhoDoApp() {
  if (process.platform !== 'darwin' || !app.isPackaged) return null;
  const p = path.resolve(process.execPath, '..', '..', '..');
  return p.endsWith('.app') ? p : null;
}

// Pastas que o aplicativo cria no Mac. Só entra na lista o que fica dentro de ~/Library.
function dadosDoApp() {
  const lib = path.join(os.homedir(), 'Library');
  const alvos = [
    app.getPath('userData'),
    path.join(lib, 'Preferences', BUNDLE_ID + '.plist'),
    path.join(lib, 'Saved Application State', BUNDLE_ID + '.savedState'),
    path.join(lib, 'Caches', BUNDLE_ID),
    path.join(lib, 'HTTPStorages', BUNDLE_ID)
  ];
  return alvos.filter(p => {
    const rel = path.relative(lib, path.resolve(p));
    const partes = rel.split(path.sep);
    const base = partes[partes.length - 1];
    return !rel.startsWith('..') && !path.isAbsolute(rel) && partes.length >= 2 &&
      (base.startsWith(BUNDLE_ID) || base === NOME);
  });
}

async function desinstala() {
  const opcoes = {
    type: 'warning',
    buttons: [T.desBotao, T.cancelar],
    defaultId: 1,
    cancelId: 1,
    message: T.desTitulo,
    detail: T.desDetalhe,
    checkboxLabel: T.desDados,
    checkboxChecked: true
  };
  const r = janela ? await dialog.showMessageBox(janela, opcoes) : await dialog.showMessageBox(opcoes);
  if (r.response !== 0) return;

  const bundle = caminhoDoApp();
  if (!bundle) { dialog.showMessageBox({ type: 'info', message: T.desDev }); return; }
  // Aberto direto da pasta de downloads, o macOS roda uma cópia temporária: não há o que mover para o Lixo.
  if (bundle.includes('/AppTranslocation/')) { dialog.showMessageBox({ type: 'info', message: T.desMover }); return; }

  try { await shell.trashItem(bundle); }
  catch (e) { dialog.showMessageBox({ type: 'error', message: T.desFalhou, detail: T.desMover }); return; }

  if (r.checkboxChecked) {
    const alvos = dadosDoApp();
    if (alvos.length) {
      // Roda depois que o aplicativo fechar, para nada ser recriado na saída.
      spawn('/bin/sh', ['-c', 'sleep 2; for p in "$@"; do rm -rf -- "$p"; done', 'sh', ...alvos],
        { detached: true, stdio: 'ignore' }).unref();
    }
  }
  janela = null;
  app.exit(0);
}

/* ---------- Menus ---------- */
function montaMenu() {
  const mac = process.platform === 'darwin';
  const modelo = [
    {
      label: NOME,
      submenu: [
        { label: T.sobre, role: 'about' },
        { type: 'separator' },
        { label: T.desinstalar, click: desinstala },
        { type: 'separator' },
        ...(mac ? [
          { label: T.servicos, role: 'services' },
          { type: 'separator' },
          { label: T.ocultar, role: 'hide' },
          { label: T.ocultarOutros, role: 'hideOthers' },
          { label: T.mostrarTudo, role: 'unhide' },
          { type: 'separator' }
        ] : []),
        { label: T.sair, role: 'quit' }
      ]
    },
    {
      label: T.editar,
      submenu: [
        { label: T.desfazer, role: 'undo' },
        { label: T.refazer, role: 'redo' },
        { type: 'separator' },
        { label: T.recortar, role: 'cut' },
        { label: T.copiar, role: 'copy' },
        { label: T.colar, role: 'paste' },
        { label: T.tudo, role: 'selectAll' }
      ]
    },
    {
      label: T.ver,
      submenu: [
        { label: T.zoomReal, role: 'resetZoom' },
        { label: T.zoomMais, role: 'zoomIn' },
        { label: T.zoomMenos, role: 'zoomOut' },
        { type: 'separator' },
        { label: T.telaCheia, role: 'togglefullscreen' }
      ]
    },
    {
      label: T.janela,
      role: 'window',
      submenu: [
        { label: T.minimizar, role: 'minimize' },
        { label: T.zoom, role: 'zoom' },
        { label: T.fechar, role: 'close' }
      ]
    },
    {
      label: T.ajuda,
      role: 'help',
      submenu: [
        { label: T.online, click: () => abreFora(SITE) },
        { label: T.codigo, click: () => abreFora(REPO) }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(modelo));
}

/* ---------- Início ---------- */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!janela) return;
    if (janela.isMinimized()) janela.restore();
    janela.focus();
  });

  app.whenReady().then(() => {
    escolheIdioma();

    // Serve a pasta web/ em app://recortador/.
    protocol.handle(ESQUEMA, async req => {
      try {
        const u = new URL(req.url);
        if (u.host !== HOST) return new Response('', { status: 404 });
        let rel = decodeURIComponent(u.pathname);
        if (rel === '/' || rel === '') rel = '/index.html';
        const alvo = path.normalize(path.join(WEB, rel));
        if (alvo !== WEB && !alvo.startsWith(WEB + path.sep)) return new Response('', { status: 403 });
        const corpo = await fs.promises.readFile(alvo);
        return new Response(corpo, {
          headers: { 'content-type': TIPOS[path.extname(alvo).toLowerCase()] || 'application/octet-stream' }
        });
      } catch (e) {
        return new Response('', { status: 404 });
      }
    });

    // Fora do Mac o corretor ortográfico baixaria dicionários; no Mac ele usa o do sistema.
    if (process.platform !== 'darwin') session.defaultSession.setSpellCheckerEnabled(false);

    // O aplicativo não precisa de rede: qualquer pedido para a internet é barrado.
    const bloqueados = global.__recortadorBloqueados = [];
    session.defaultSession.webRequest.onBeforeRequest((d, segue) => {
      const local = /^(app|blob|data|devtools|chrome-devtools|chrome-extension|about):/.test(d.url);
      if (!local) bloqueados.push(d.url);
      segue({ cancel: !local });
    });
    session.defaultSession.setPermissionRequestHandler((wc, permissao, responde) => {
      responde(permissao === 'clipboard-sanitized-write');
    });

    // Baixar .txt: abre a janela de salvar já na pasta Downloads.
    session.defaultSession.on('will-download', (e, item) => {
      item.setSaveDialogOptions({
        defaultPath: path.join(app.getPath('downloads'), item.getFilename()),
        filters: [{ name: 'Texto', extensions: ['txt'] }]
      });
    });

    app.setAboutPanelOptions({
      applicationName: NOME,
      applicationVersion: app.getVersion(),
      version: '',
      copyright: T.licenca,
      credits: T.credito
    });

    montaMenu();
    criaJanela();
  });

  // Aplicativo de uma janela só: fechar a janela encerra.
  app.on('window-all-closed', () => app.quit());
}
