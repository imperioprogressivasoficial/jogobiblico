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

## Passo a passo para ligar

Só com a autorização do dono. Até lá `SERVIDOR` fica vazio, o botão não aparece e o jogo não tenta conectar.

1. No projeto Docker que já existe (`deploy/vps/docker-compose.yml`), acrescente o serviço e o volume `dr-dupla:`:

```yaml
  dupla:
    image: node:22-alpine
    restart: unless-stopped
    user: node
    read_only: true
    mem_limit: 128m
    working_dir: /app
    environment: [HOST=0.0.0.0, PROXY=1]
    volumes: [dr-dupla:/app:ro]
    command: [sh, -c, 'until [ -f dupla.mjs ]; do sleep 3; done; exec node dupla.mjs']
    labels:
      - traefik.enable=true
      - traefik.http.routers.dr-dupla.rule=Host(`srv1969277.hstgr.cloud`) && PathPrefix(`/capivara-dupla`)
      - traefik.http.routers.dr-dupla.entrypoints=websecure
      - traefik.http.routers.dr-dupla.tls.certresolver=letsencrypt
      - traefik.http.services.dr-dupla.loadbalancer.server.port=8790
```

2. No serviço `uploader`, monte `dr-dupla:/data/dupla` e troque `(site|expo|world)` por `(site|expo|world|dupla)`. Envie os dois arquivos: `tar czf dupla.tgz -C servidor dupla.mjs regras.mjs`, com `PUT` em `/david-runner-upload/dupla`. Numa troca de versão, reinicie o serviço `dupla`.
3. Confira: `https://srv1969277.hstgr.cloud/capivara-dupla` responde `ok`.
4. Escreva `wss://srv1969277.hstgr.cloud/capivara-dupla` em `SERVIDOR` (`src/dupla/endereco.ts`), rode `npm run build` e publique o site como sempre. Essa linha faz duas coisas: mostra o botão e libera só esse endereço na regra de segurança da página (`connect-src`). Com asterisco, sem `wss://` ou sem caminho, o build para e avisa.
5. Teste com dois celulares, um no Wi-Fi e outro nos dados do celular. Para desligar tudo: deixe `SERVIDOR` vazio e pare o serviço.

## O que ele garante

- Sala só na memória. Vence em 5 minutos sem o segundo celular e em 60 segundos sem sinal. No máximo 2 por sala, e o código serve uma vez.
- Só passam os recados da lista fechada de `regras.mjs`, todos números. Não existe campo de texto, então não há como conversar nem mandar nome.
- 1 KB por recado, 15 recados por segundo, 12 códigos errados por endereço a cada 10 minutos.
- A página só pode falar com o endereço exato que está em `SERVIDOR`; qualquer outro é barrado pelo navegador.
- Não grava nada e não escreve nome, endereço nem recado em registro. O endereço vira um resumo embaralhado, só na memória, para contar os limites; some uns 10 minutos depois que o celular sai, ou quando o servidor reinicia.

Testes nesta máquina, sem internet: `node testes/dupla.cjs servidor` (só o servidor), `regra` (a regra de segurança), `android` (a página como o app abre) e as outras partes listadas no começo do arquivo.
