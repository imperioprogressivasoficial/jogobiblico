#!/bin/bash
# Abre o app no simulador, tira fotos e confere se o jogo salvo não se perde. Uso: simulador.sh <Capibara.app> <aparelho> <pasta das fotos>
set -euo pipefail
app="$1"; aparelho="$2"; pasta="$3"
id=br.com.grupoipg.capibara
aqui="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$pasta"; pasta="$(cd "$pasta" && pwd)"
sim="$(xcrun simctl list devices available | grep -F "    $aparelho (" | tail -1 | grep -oE '[0-9A-F-]{36}')"
echo "== $aparelho ($sim)"

# o simulador do GitHub às vezes trava no meio de um comando: cada um tem um tempo máximo, em segundos, e diz a hora em que começou
sim() { # $1 = segundos, o resto = comando do simctl
  local s="$1"; shift
  echo "$(date +%T) simctl $1" >&2
  perl -e 'alarm shift; exec @ARGV or exit 127' "$s" xcrun simctl "$@"
}
liga() { sim 120 boot "$sim" && sim 480 bootstatus "$sim" >/dev/null; }
trap 'sim 60 shutdown "$sim" || true' EXIT
liga || { echo "::warning::$aparelho: o simulador travou ao ligar, tentando de novo"; sim 60 shutdown "$sim" || true; sim 60 erase "$sim"; liga; }
sim 300 install "$sim" "$app"

# o iPhone que dobra tem duas telas e às vezes recusa a foto: sem foto o teste continua, porque quem decide é o roteiro
foto() {
  sim 40 io "$sim" screenshot "$1" 2>/dev/null && return
  local tela ok=
  for tela in 1 3; do sim 40 io "$sim" screenshot --display=$tela "${1%.png}-tela$tela.png" 2>/dev/null && ok=1; done
  [ -n "$ok" ] || echo "::warning::$aparelho: não deu para fotografar $(basename "$1")"
}

# abre o app e espera o roteiro acabar, fotografando quando ele pede
rodada() { # $1 = nome da rodada, $2 = o que o roteiro precisa achar: NOVO ou SALVO
  local log="$pasta/$1.log" feitas=" " nome
  : > "$log"
  export SIMCTL_CHILD_CAPIBARA_TESTE="$(cat "$aqui/roteiro.js")"
  sim 120 launch --terminate-running-process --stderr="$log" "$sim" "$id" || { echo "::warning::$aparelho: o app demorou para abrir, tentando de novo"; sim 120 launch --terminate-running-process --stderr="$log" "$sim" "$id"; }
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
sim 60 terminate "$sim" "$id"
dados="$(sim 60 get_app_container "$sim" "$id" data)"
[ -d "$dados" ] || { echo "::error::$aparelho: não achei a pasta do app"; exit 1; }
rm -rf "$dados/Library/WebKit"
rodada copia SALVO
