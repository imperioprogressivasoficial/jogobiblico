#!/bin/sh
# Põe o jogo pronto para as lojas (npm run build:loja) dentro do app. Quem chama é o Xcode, ao montar.
set -eu
de="$SRCROOT/../dist-loja"
para="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/jogo"
if [ ! -f "$de/index.html" ]; then
  echo "error: falta o jogo pronto. Na pasta capivara, rode: npm ci && npm run build:loja"
  exit 1
fi
rm -rf "$para"
cp -R "$de" "$para"
find "$para" -name .DS_Store -delete
# a política de privacidade daqui é a do iPhone: sem compras e sem falar de outra loja
mv "$para/privacidade-iphone.html" "$para/privacidade.html"
# o app não conversa com ninguém
if grep -qE '(https?|wss?)://' "$para/index.html"; then
  echo "error: sobrou endereço de internet no index.html"
  exit 1
fi
