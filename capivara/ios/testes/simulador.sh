#!/bin/bash
# Abre o app no simulador, tira fotos e confere se o jogo salvo não se perde. Uso: simulador.sh <Capibara.app> <aparelho> <pasta das fotos>
set -euo pipefail
app="$1"; aparelho="$2"; pasta="$3"
id=br.com.grupoipg.capibara
aqui="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$pasta"; pasta="$(cd "$pasta" && pwd)"
sim="$(xcrun simctl list devices available | grep -F "    $aparelho (" | tail -1 | grep -oE '[0-9A-F-]{36}')"
echo "== $aparelho ($sim)"
xcrun simctl boot "$sim"
trap 'xcrun simctl shutdown "$sim"' EXIT
xcrun simctl bootstatus "$sim" >/dev/null
xcrun simctl install "$sim" "$app"

# o iPhone que dobra tem duas telas e às vezes recusa a foto: sem foto o teste continua, porque quem decide é o roteiro
foto() {
  xcrun simctl io "$sim" screenshot "$1" 2>/dev/null && return
  local tela ok=
  for tela in 1 3; do xcrun simctl io "$sim" screenshot --display=$tela "${1%.png}-tela$tela.png" 2>/dev/null && ok=1; done
  [ -n "$ok" ] || echo "::warning::$aparelho: não deu para fotografar $(basename "$1")"
}

# abre o app e espera o roteiro acabar, fotografando quando ele pede
rodada() { # $1 = nome da rodada, $2 = o que o roteiro precisa achar: NOVO ou SALVO
  local log="$pasta/$1.log" feitas=" " nome
  : > "$log"
  SIMCTL_CHILD_CAPIBARA_TESTE="$(cat "$aqui/roteiro.js")" xcrun simctl launch --terminate-running-process --stderr="$log" "$sim" "$id"
  for _ in $(seq 420); do
    for nome in $(sed -n 's/^TESTE FOTO //p' "$log"); do
      [[ "$feitas" == *" $nome "* ]] && continue
      sleep 2
      foto "$pasta/$1-$nome.png"
      feitas+="$nome "
    done
    grep -qE '^TESTE (ERRO|PRONTO)' "$log" && break
    sleep 1
  done
  cat "$log"
  if grep -q '^TESTE ERRO' "$log" || ! grep -q '^TESTE PRONTO' "$log" || ! grep -q "^TESTE $2" "$log"; then
    foto "$pasta/$1-falhou.png"
    echo "::error::$aparelho: a rodada '$1' não passou"
    return 1
  fi
}

rodada primeira NOVO
rodada volta SALVO # fechou e abriu: o jogo salvo continua lá
# o iOS pode apagar o que a página guardou; a cópia do app tem de trazer de volta
xcrun simctl terminate "$sim" "$id"
rm -rf "$(xcrun simctl get_app_container "$sim" "$id" data)/Library/WebKit"
rodada copia SALVO
