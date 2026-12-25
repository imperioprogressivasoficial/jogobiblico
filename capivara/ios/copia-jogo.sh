#!/bin/sh
# Põe o jogo pronto (npm run build) dentro do app. Quem chama é o Xcode, ao montar.
set -eu
de="$SRCROOT/../dist"
para="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/jogo"
if [ ! -f "$de/index.html" ]; then
  echo "error: falta o jogo pronto. Na pasta capivara, rode: npm ci && npm run build"
  exit 1
fi
rm -rf "$para"
cp -R "$de" "$para"
# as cópias apertadas (.z) são só para o link da internet
find "$para" \( -name '*.z' -o -name .DS_Store \) -delete
# o app não conversa com ninguém: sai da página até a licença para o servidor do jogo em dupla
perl -pi -e 's# wss?://[^ ;"]+##g' "$para/index.html"
if grep -qE '(https?|wss?)://' "$para/index.html"; then
  echo "error: sobrou endereço de internet no index.html"
  exit 1
fi
