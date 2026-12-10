# Recortador de ideias — aplicativo de Mac

Esta pasta transforma o site em um aplicativo de Mac que roda sem internet. O código do site (`index.html`, `css/`, `js/`) não é alterado: o aplicativo copia esses arquivos na hora de montar e só troca o link do Google Fonts por fontes embutidas.

## O que o aplicativo faz diferente do site

- **Funciona offline.** As quatro fontes vão dentro do aplicativo e qualquer pedido para a internet é barrado. O Google Analytics fica desligado e o aviso de cookies não aparece.
- **Caderno salvo no Mac.** O caderno, os textos e o idioma ficam em `~/Library/Application Support/Recortador de ideias`.
- **Baixar .txt** abre a janela de salvar do sistema, já na pasta Downloads.
- **Links** das fontes e do rodapé abrem no navegador padrão.
- **Desinstalar.** No menu do aplicativo, *Desinstalar o Recortador de ideias…* manda o aplicativo para o Lixo e, se a caixa estiver marcada, apaga os dados salvos.
- **Menus** em português, inglês ou espanhol, conforme o idioma do sistema.

## Gerar o aplicativo

Precisa de Node 22+, Python 3 e, fora do macOS, do `rcodesign` (`cargo install apple-codesign`).

```bash
cd desktop
npm install
npm run build
```

O resultado fica em `dist/`:

- `Recortador de ideias-darwin-arm64/Recortador de ideias.app`
- `Recortador-de-ideias-<versão>-mac.zip`

O aplicativo é para Macs com chip Apple (M1 em diante), macOS 13 ou mais novo.

Sempre que o site mudar, rode `npm run build` de novo para o aplicativo acompanhar.

## Instalar em outro Mac

Abra o `.zip` e arraste o aplicativo para a pasta Aplicativos.

O aplicativo tem assinatura local, não a assinatura paga da Apple. Por isso, quando ele chega por download, o macOS bloqueia a primeira abertura. Para liberar: tente abrir uma vez, depois vá em Ajustes do Sistema > Privacidade e Segurança e clique em **Abrir Mesmo Assim**.

## Testar

```bash
npm start      # abre o aplicativo sem empacotar
npm test       # abre a janela, usa os quatro modos, o caderno, copiar, baixar e os links
```

No Linux sem tela, rode o teste com `xvfb-run -a npm test` (como root, acrescente `-- --no-sandbox`).

## Estrutura

```
app/main.js             janela, menus, links, salvar .txt, desinstalar
app/package.json        nome e versão do aplicativo
build/prepare.js        copia o site para app/web e embute as fontes
build/build.sh          empacota, assina e gera o .zip
build/ajusta_bundle.py  tira do .app permissões e idiomas que ele não usa
build/icone.py          desenha o ícone (icon.png e icon.icns)
test/smoke.js           teste de ponta a ponta
```

Para trocar o ícone, substitua `build/icon.icns` (ou edite `build/icone.py` e rode `npm run icone`).

## Licenças

O aplicativo usa o Electron (MIT). As fontes Space Grotesk, Instrument Serif, Inter e Roboto Mono vêm dos pacotes `@fontsource` e são distribuídas com suas licenças (SIL Open Font License 1.1) em `web/fonts/licencas`.
