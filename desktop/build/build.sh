#!/usr/bin/env bash
# Gera o aplicativo de Mac (Apple Silicon) e o .zip em dist/.
# Funciona no macOS e no Linux. Uso: npm run build
set -euo pipefail
cd "$(dirname "$0")/.."

NOME="Recortador de ideias"
VERSAO=$(node -p "require('./app/package.json').version")
ELECTRON=$(node -p "require('electron/package.json').version")
PASTA="dist/$NOME-darwin-arm64"
APP="$PASTA/$NOME.app"

node build/prepare.js
rm -rf dist
npx electron-packager app "$NOME" \
  --platform=darwin --arch=arm64 --electron-version="$ELECTRON" \
  --out=dist --overwrite --asar \
  --icon=build/icon.icns \
  --app-bundle-id=com.ltandrade.recortador-de-ideias \
  --app-version="$VERSAO" --build-version=1 \
  --app-category-type=public.app-category.productivity \
  --app-copyright="Licença MIT · ltandrade"

python3 build/ajusta_bundle.py "$APP"

# Macs com chip Apple só abrem aplicativos assinados. Sem conta de desenvolvedor,
# a assinatura é local ("ad-hoc"): codesign no Mac, rcodesign no Linux.
if command -v codesign >/dev/null 2>&1; then
  codesign --force --deep --sign - "$APP"
elif command -v rcodesign >/dev/null 2>&1; then
  rcodesign sign "$APP" >/dev/null 2>&1
else
  echo "Falta assinar: instale o rcodesign (cargo install apple-codesign) ou rode no macOS." >&2
  exit 1
fi

(cd "$PASTA" && zip -qry -9 "../Recortador-de-ideias-$VERSAO-mac.zip" "$NOME.app")
echo "Pronto: $APP"
echo "        dist/Recortador-de-ideias-$VERSAO-mac.zip"
