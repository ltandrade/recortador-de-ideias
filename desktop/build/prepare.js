/*
 * Monta a pasta app/web a partir do repositório do site.
 * - Copia index.html, css/ e js/ sem mexer no código do site.
 * - Troca o link do Google Fonts por fontes embutidas (o app funciona sem internet).
 * Uso: node build/prepare.js [pasta do site] (padrão: a raiz deste repositório)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const origem = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
const raiz = path.resolve(__dirname, '..');
const destino = path.join(raiz, 'app', 'web');
const nm = path.join(raiz, 'node_modules', '@fontsource');

// As mesmas famílias e pesos que o site pede ao Google Fonts.
const FONTES = [
  ['space-grotesk', ['500', '700']],
  ['instrument-serif', ['400-italic']],
  ['inter', ['400', '600']],
  ['roboto-mono', ['400', '500']]
];
const SUBCONJUNTOS = ['latin', 'latin-ext'];

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(path.join(destino, 'fonts', 'licencas'), { recursive: true });

for (const item of ['css', 'js']) fs.cpSync(path.join(origem, item), path.join(destino, item), { recursive: true });
fs.copyFileSync(path.join(origem, 'LICENSE'), path.join(destino, 'LICENSE'));

// Fontes: aproveita os @font-face do pacote, só em woff2, só latin e latin-ext.
let css = '/* Fontes embutidas no aplicativo (SIL Open Font License 1.1; ver fonts/licencas). */\n';
for (const [familia, variantes] of FONTES) {
  for (const variante of variantes) {
    const bruto = fs.readFileSync(path.join(nm, familia, variante + '.css'), 'utf8');
    for (const bloco of bruto.split('/*').slice(1)) {
      const nome = bloco.slice(0, bloco.indexOf('*/')).trim();
      if (!SUBCONJUNTOS.some(s => nome === `${familia}-${s}-${variante.replace(/^(\d+)$/, '$1-normal')}`)) continue;
      const arquivo = nome + '.woff2';
      fs.copyFileSync(path.join(nm, familia, 'files', arquivo), path.join(destino, 'fonts', arquivo));
      const face = bloco.slice(bloco.indexOf('@font-face'))
        .replace(/src:[^;]*;/, `src: url(${arquivo}) format('woff2');`)
        .replace(/font-display:\s*swap/, 'font-display: block');
      css += face.trim() + '\n';
    }
  }
  fs.copyFileSync(path.join(nm, familia, 'LICENSE'), path.join(destino, 'fonts', 'licencas', familia + '.txt'));
}
fs.writeFileSync(path.join(destino, 'fonts', 'fonts.css'), css);

// index.html: sai o Google Fonts, entram as fontes locais.
let html = fs.readFileSync(path.join(origem, 'index.html'), 'utf8');
const antes = html;
html = html
  .replace(/<link rel="preconnect"[^>]*>\n?/g, '')
  .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">');
if (html === antes || /fonts\.g(oogleapis|static)\.com/.test(html)) {
  throw new Error('index.html mudou: não encontrei o link do Google Fonts para trocar.');
}
fs.writeFileSync(path.join(destino, 'index.html'), html);

const n = fs.readdirSync(path.join(destino, 'fonts')).filter(f => f.endsWith('.woff2')).length;
console.log(`web pronto em ${destino} (${n} arquivos de fonte)`);
