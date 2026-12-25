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

O Traefik repassa WebSocket sozinho: basta a regra do caminho e a porta 8790. Deixe o registro de acesso desligado nesse caminho, para nenhum endereço ficar guardado.

Depois, escreva o endereço em `src/dupla/ligar.ts` (`SERVIDOR`). Enquanto estiver vazio, o botão não aparece.

## O que ele garante

- Sala só na memória. Vence em 5 minutos sem o segundo celular e em 60 segundos sem sinal. No máximo 2 por sala, e o código serve uma vez.
- Só passam os recados da lista fechada de `regras.mjs`, todos números. Não existe campo de texto, então não há como conversar nem mandar nome.
- 1 KB por recado, 15 recados por segundo, 12 códigos errados por endereço a cada 10 minutos.
- Não grava nada e não escreve nome, endereço nem recado em registro. O endereço vira um resumo embaralhado, só na memória, para contar os limites.

Teste: `node testes/dupla.cjs servidor`.
