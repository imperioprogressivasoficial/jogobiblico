# Servidor do jogo em dupla

Junta 2 celulares numa sala e passa recados curtos de um para o outro. Node 20 ou mais novo, sem pacotes e sem banco de dados.
Precisa só de dois arquivos: `dupla.mjs` e `regras.mjs` (as mesmas regras que o celular usa).

```bash
node dupla.mjs            # ouve em 127.0.0.1:8790
```

| Variável | Para quê | Padrão |
| --- | --- | --- |
| `PORTA`, `HOST` | onde ouvir (dentro de um contêiner, use `HOST=0.0.0.0`) | `8790`, `127.0.0.1` |
| `PROXY=1` | atrás de um proxy: usa o último endereço de `X-Forwarded-For` nos limites | desligado |
| `ORIGENS` | sites que podem conectar, separados por vírgula | o site do jogo e o app Android |
| `ESPERA`, `SUMIDO` | segundos sem o segundo celular; segundos sem sinal | `300`, `60` |
| `SALAS` | salas ao mesmo tempo | `300` |
| `POR_ENDERECO` | conexões abertas por endereço (uma escola inteira pode sair pelo mesmo) | `24` |

## Atrás de um proxy com https

O site é https, então o endereço precisa ser `wss://`. O proxy cuida do certificado e repassa para a porta 8790. Sem `PROXY=1`, todas as crianças contam como um endereço só.

nginx:

```nginx
location /capivara-dupla {
  proxy_pass http://127.0.0.1:8790;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_read_timeout 60s;
  access_log off;
}
```

O Traefik repassa WebSocket sozinho (veja abaixo). Deixe o registro de acesso desligado nesse caminho, para nenhum endereço ficar guardado.

## Como está ligado

Desde 25/12/2026, com a autorização do dono, no projeto Docker `capibara-dupla` da VPS (arquivo `docker-compose.yml` desta pasta), separado do projeto `david-runner`. Endereço: `wss://srv1969277.hstgr.cloud/capivara-dupla`. O Traefik da VPS não guarda registro de acesso.

O contêiner baixa `dupla.mjs` e `regras.mjs` de `/david-runner/capibara-servidor/` e só liga se a impressão digital (sha256) dos dois conferir com a do `docker-compose.yml`.

**Trocar a versão:** envie os dois arquivos (pasta `capibara-servidor/` num `.tgz`, com `PUT` em `/david-runner-upload/site`), troque as duas somas no `docker-compose.yml` e publique de novo o projeto `capibara-dupla`. Quem estiver brincando volta sozinho para a sala nova só se chamar outra vez.

**Conferir:** `https://srv1969277.hstgr.cloud/capivara-dupla` responde `ok`.

**Desligar:** deixe `SERVIDOR` vazio em `src/dupla/endereco.ts`, publique o jogo e pare o projeto `capibara-dupla`. Essa linha mostra o botão e também libera só esse endereço na regra de segurança da página (`connect-src`).

**No app Android:** continua escondido (`NO_APP = false`), porque o app não tem permissão de internet.

## O que ele garante

- Sala só na memória. Vence em 5 minutos sem o segundo celular e em 60 segundos sem sinal. No máximo 2 por sala, e o código serve uma vez.
- Só passam os recados da lista fechada de `regras.mjs`, todos números. Não existe campo de texto, então não há como conversar nem mandar nome.
- 1 KB por recado, 15 recados por segundo, 12 códigos errados por endereço a cada 10 minutos.
- A página só pode falar com o endereço exato que está em `SERVIDOR`; qualquer outro é barrado pelo navegador.
- Não grava nada e não escreve nome, endereço nem recado em registro. O endereço vira um resumo embaralhado, só na memória, para contar os limites; some uns 10 minutos depois que o celular sai, ou quando o servidor reinicia.

Testes nesta máquina, sem internet: `node testes/dupla.cjs servidor` (só o servidor), `regra` (a regra de segurança), `android` (a página como o app abre) e as outras partes listadas no começo do arquivo.

# Servidor das contas das famílias

**Está pronto e desligado.** Enquanto `CONTAS` estiver vazio em `src/conta/endereco.ts`, nenhuma tela de cadastro aparece e nada sai do aparelho.

O adulto cria a conta com e-mail e senha (confirma por um código de 6 números) e os jogos das crianças abrem em outro celular. Jogar sem conta continua valendo. Node 22, sem pacotes, com o banco do próprio Node (SQLite). Dois arquivos: `contas.mjs` e `correio.mjs`.

## Para ligar

1. **Ter uma caixa de e-mail só do jogo**, que manda os códigos (SMTP com TLS na porta 465). O domínio dela precisa de SPF, DKIM e DMARC, senão o código cai no spam.
2. **Preencher `src/conta/endereco.ts`**: `CONTAS`, `RESPONSAVEL` (pessoa ou empresa que responde pelos dados) e `CONTATO` (e-mail público). Sem os dois últimos, o jogo não monta. Conferir a data em `public/privacidade.html` e repetir em `ACEITE`.
3. **Criar o projeto `capibara-contas` na VPS** com `contas.compose.yml`, separado dos outros. Os valores secretos entram só no painel da VPS. A `CHAVE` (`openssl rand -base64 32`) precisa de uma cópia guardada fora de lá: sem ela ninguém lê o banco, nem o dono.
4. Subir `contas.mjs` e `correio.mjs` para `capibara-servidor/` e conferir as duas somas do `contas.compose.yml`.
5. Conferir onde a VPS está: hoje é Boston, e a caixinha de autorização e a política dizem Estados Unidos. Mudou de lugar, mudam as duas.
6. Testar com uma conta de verdade, em dois celulares, antes de contar para alguém.

O app Android continua sem a tela (`NO_APP`), porque não tem permissão de internet. Para ligar lá, mudam também a permissão e a declaração de segurança dos dados na Play Store.

| Variável | Para quê | Padrão |
| --- | --- | --- |
| `CHAVE` | 32 bytes em base64 que cifram o banco | obrigatória |
| `SMTP_HOST`, `SMTP_USUARIO`, `SMTP_SENHA` | a caixa que manda os códigos (`SMTP_PORTA` 465, `SMTP_DE` igual ao usuário) | obrigatórias |
| `BANCO` | arquivo do banco | `./contas.db` |
| `PORTA`, `HOST`, `PROXY=1`, `ORIGENS` | como no servidor da dupla | `8791`, `127.0.0.1` |

## O que ele garante

- E-mail, nomes e jogos cifrados no banco (AES-256-GCM); a senha só embaralhada (scrypt). O tempo de tela, a rotina e o que a criança contou do dia nunca saem do celular.
- Criar conta, entrar e esquecer a senha respondem igual para quem tem e para quem não tem cadastro.
- Código de 6 números: vale 15 minutos, uma vez, com 5 tentativas. Muitos erros de senha travam por 10 minutos.
- Só os sites de `ORIGENS` conseguem usar. Cada família só enxerga os próprios jogos.
- Excluir a conta apaga tudo na hora. Cópia de segurança do banco uma vez por dia; ficam as 7 últimas.
- Conta parada por quase dois anos recebe um aviso e some 30 dias depois.
- Nenhum e-mail, nome, código ou endereço aparece em registro.

**Testes:** `node testes/nuvem-servidor.mjs` (só o servidor) e `node testes/nuvem.cjs dois|apaga|emprestado|telas|erros|desligada` (no navegador, com dois celulares).
