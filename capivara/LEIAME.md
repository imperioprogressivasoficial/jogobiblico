# Capibara

Jogo de cuidar de uma capivara 3D: casa, cidade, escola com 164 aulas, igreja, parque, praia, shopping, academia e joguinhos.
É separado do jogo do Davi: pasta, link e jogo salvo próprios (`capivara.v1` no aparelho).

- Rodar: `npm install` e `npm run dev`. Gerar: `npm run build` (sai em `dist/`).
- Ver os números por dentro: abrir com `?teste` (`window.__capi`).
- A capivara é nossa: esculpida por código em `ferramentas/` e salva em `public/modelos/capivara.bin`. O pelo é feito em `src/capivara.ts`.
- Pacotes livres (CC0): móveis Kenney Furniture Kit; comidas, plantas e coroa Quaternius; músicas na tabela abaixo.
- Amigos (ovelha, coelho, leão, jumento), roupas, níveis e versículos: `src/dados.ts`. Falas: `src/falas.json`; depois de mudar uma frase, gerar a voz com `ferramentas/vozes.py` (Qwen3-TTS, Apache 2.0; cada personagem tem a sua voz em `ferramentas/vozes-ref/`).
- Link: https://capibara.n8nimperio.tech/ (página de vendas em `/conheca/`, feita de `pagina/`).
- Cidade (`src/vila.ts` monta, `src/passeio.ts` faz funcionar): casa com formato e cores à escolha, igreja (4 histórias, música dos sininhos, oração), escola (veja abaixo), mercado (lista de compras) e garagem com 6 veículos.
- Moedas de cada atividade: cheias na primeira vez do dia. O mercado paga sempre. O que se compra lá vai para a cozinha.
- Modelos da rua (`public/modelos/mundo.glb`): Kenney Car Kit, Mini Shop e Furniture Kit (CC0), juntados com `ferramentas/junta.py`. Casas, igreja, escola, mercado, bicicleta e moto são feitos em código.
- Testes automáticos: com `npx vite preview --port 4330` ligado, `node testes/cuidar.cjs inicio|comer|roupa|banho|jogo|nivel` e `node testes/cidade.cjs rua|igreja|escola|mercado` e `node testes/som.cjs musica|ajustes|fila|volta|limite` e `node testes/abertura.cjs filme|pular|nocelular` e `node testes/efeitos.cjs arquivos|comeco|casa|corpo|banho|gestos|rua|cidade|jogo|novos|mistura`.
- Animação travada ou bugada: `node testes/trancos.cjs <parte> liso|firme|fraco` (partes em `testes/trancos-cenas.cjs`; `tempo` mede o engasgo da primeira vez). Acusa salto, parada seca, tremor, pé escorregando, coisa que some ou aparece de repente e bicho duro. `TIRA=<pasta> DE= CADA= N=12 SO=<cena>` tira a sequência de fotos. Movimento novo: `Caminho` e `Virada` (`src/caminho.ts`) para andar, `nasce` e `some` (`src/surge.ts`) para o que entra e sai de cena.
- Configurações (`src/ajustes.ts`): música, sons e voz separados, tela, jeito de jogar, contas (`src/contas.ts`: guardar, trazer, renomear, excluir com 30 dias para desfazer) e área dos pais (painel de cada criança em `src/pais.ts`, que lê `src/diario.ts`; tempo de tela em `src/opcoes.ts`; privacidade; créditos). Valem para o aparelho todo (`capivara.ajustes`).
- App Android e Google Play: `android/`, `loja/` e o guia `LOJA.md`.
- App para iPhone e iPad e App Store: `ios/`, `loja/apple/` e o guia `LOJA-APPLE.md`. Quem monta e testa é um Mac do GitHub (`.github/workflows/capibara-ios.yml`).

## Escola

- Nove matérias em `src/escola/materias/*.ts`, 164 aulas, três idades (`0` até 5, `1` de 6 a 8, `2` de 9 a 12). O jeito de escrever uma aula está no começo de `src/escola/aulas.ts`.
- A resposta certa é sempre a primeira da linha; o jogo embaralha. Cada aula sorteia 5 perguntas e dá de 1 a 3 estrelas e moedinhas (`src/dinheiro.ts`).
- A aula do dia muda de matéria a cada dia e está dentro da rotina: o relógio avisa, ela se arruma e vai (`src/relogio.ts`, `src/arrumar.ts`).
- Mudou ou criou uma pergunta: `ferramentas/vozes_aulas.py lista`, `grava`, `confere` e `entrega`. Frase sem voz aparece escrita, sem o botão de ouvir. Figura nova: `ferramentas/figuras_aulas.py`.
- Testes: `node testes/aulas.cjs lista|estuda|dia|pequeno|dinheiro|cabe`. O `lista` confere todas as perguntas, figuras e vozes; o `cabe` abre as mais compridas nas telas pequenas.

## Fotos das lojas

`node ferramentas/fotos_loja.cjs <largura> <altura> <escala> <pasta> <começo> <png|jpeg>` tira do próprio jogo. Os tamanhos de cada loja estão no começo do arquivo.

## Filme de abertura
- 15 segundos, 32 batidas da música da casa (130 por minuto): amanhece, ela acorda, sai de carro, os amigos chegam e o nome do jogo cai letra por letra.
- `src/filme.ts` tem o roteiro (`roteiro()` são os sons e reações por batida; `quadro()` é a imagem) e `src/mundinho.ts` tem o cenário, o céu e as letras. O relógio é o da música, então imagem e som não se separam.
- `src/letras.json` é o contorno da fonte Lilita One, feito por `ferramentas/letras.py`.
- Passa uma vez cada vez que o jogo é aberto; tem botão Pular. No navegador começa depois de um toque (regra do som); no app começa sozinho. Quem pede menos movimento no celular vai direto para o fim.
- Com `?teste` o filme não passa; use `?teste&filme`.

## Músicas

Todas em domínio público (CC0 1.0), com o grave cortado e volume igualado. `src/som.ts` guarda o ponto exato em que cada uma repete.

| Onde toca | Arquivo | Música | Origem |
|---|---|---|---|
| Abertura e cozinha | casa.mp3 | Happy Whistling Ukulele | FreePD.com |
| Rua | vila.mp3 | Ukulele Song | FreePD.com |
| Quintal | quintal.mp3 | Hippety Hop | FreePD.com |
| Pega-laranjas | jogo.mp3 | Joy Ride | opengameart.org/content/joy-ride |
| Banho | banho.mp3 | Forest Frolic | FreePD.com |
| Quarto | quarto.mp3 | Piano Magic Motive | FreePD.com |
| Igreja | igreja.mp3 | Amazing Grace | FreePD.com |
| Escola | escola.mp3 | Children's March Theme | opengameart.org/content/childrens-march-theme |
| Mercado, shopping e ateliê | mercado.mp3 | Funshine | FreePD.com |
| Praia | praia.mp3 | Cumbish (Kevin MacLeod) | FreePD.com |
| Academia | academia.mp3 | And Just Like That (Bryan Teoh) | FreePD.com |

A música nova só entra quando está pronta: a antiga vai sumindo enquanto a nova aparece, e cada uma continua de onde parou na última visita.

O FreePD.com saiu do ar; as cópias vieram do espelho `a.ocv.me/pub/stuff/music/freepd`, que guarda a licença.

## Efeitos sonoros

- `src/sons.ts` é a tabela: cada acontecimento tem suas camadas (gravação, volume, afinação, atraso). Para mudar um som, mexa só ali. `som.faz('nome')` toca.
- `src/toques.ts` liga o que acontece na tela (botões, janelas, letras, medidas baixas, dormir, orar) e os gestos dela, que `src/movimento.ts` avisa no instante certo. Botão novo já sai com som.
- As notinhas (kalimba, caixinha de música e sininho) seguem o tom da música que está tocando (`TOM`, em `src/som.ts`).
- `LUGARES` diz a música, o som de fundo e o chão (passos) de cada lugar. Lugar novo: uma linha ali e `som.lugar('nome')` na chegada; sem a linha ele soa como a rua, sem erro.
- Cada lugar tem um som de fundo bem baixinho (`amb_*.mp3`) que troca com suavidade, para junto com o app e abaixa quando alguém fala. Na praia passa uma gaivota de vez em quando (`SOLTOS`).
- Para não enjoar: `IRMAS` são gravações irmãs (sopro, vupt), `OUTRAS` são outros jeitos do mesmo som (festa, brilho, certo), e todo efeito varia um tiquinho na afinação, menos os instrumentos.
- Som contínuo (`som.continuo`): ao trocar de lugar, param todos sozinhos, menos a chuva. Desligar a chave ou sair do app cala tudo; na volta, só retoma o que ainda devia estar tocando.
- No fim da linha há uma trava e um teto: com tudo no volume máximo o pico fica abaixo de -1 dBTP (`testes/som.cjs limite` mede).

## Falas (voz)

- `som.fala()` é a fila, e quem chama é `fala()` em `main.ts`. Quem veio de um toque ou é importante (`IMPORTANTE`, em `sons.ts`: ensinar, contar história, orar, comemorar) entra na hora e a outra some em 70 ms; a que aparece sozinha espera a vez, uma só, e desiste se passar do ponto. A contagem (`NA_HORA`) nunca espera.
- O balão aparece junto com a voz. Fala sem mp3 fica só com o balão e não trava a fila.
- A boca segue o volume da voz de verdade (`som.boca()`, usado em `capivara.ts`), e cada gravação é nivelada ao carregar.
- No iPhone o som liga quando o dedo solta a tela. Se ele travar depois de uma ligação, o próximo toque monta tudo de novo.
- Joguinho de pegar: `contagem(n)`, `cai()`, `pegou()` (a nota sobe a cada seguida), `bonus()`, `ai()`, `escapou()`, `acelera()` e `fimDeJogo(recorde)`.
- Gravações em domínio público (CC0) do Freesound, cortadas e niveladas por `ferramentas/efeitos.py`, que guarda a origem de cada uma (`--creditos` escreve a lista de `public/creditos.html`). Regra: trecho mais forte perto de -25 dBFS, pico até -12.

## Crescimento, peso e carregamento

- **Idades** (`fase` em `src/dados.ts`): bebê (nível 1), jovem (nível 3) e adulta (nível 6). O tamanho de cada uma está em `IDADES`, em `src/capivara.ts`.
- **Peso** (`peso`, de -1 a 1): comer com a barriga cheia engorda, ficar com fome emagrece, pegar laranjas gasta. A forma do corpo é feita em `gordo()`, em `src/capivara.ts`.
- **Carregamento**: `vite.config.ts` cria cópias apertadas (`.z`) dos modelos e do programa; `src/baixa.ts` lê e mostra o andamento. Nos apps das lojas elas não entram.
- **Tamanho da tela**: sempre pelo tamanho do `#tela`, nunca por `innerHeight` (no iPhone ele encolhe com o teclado aberto).
- **Testes**: `node testes/corpo.cjs cresce|peso|tela`.

## Movimento (`src/movimento.ts`)

- O corpo tem quadril, peito, cabeça, orelhas, braço, antebraço e pés. Cada junta vai até a pose como uma mola: ganha embalo, passa um pouco e assenta.
- `pose()` monta o que ela quer fazer; `gesto()` tem os movimentos especiais (dançar, girar, palmas...). O que tem ritmo vai em `rapido`; o resto, em `alvo`.
- Um gesto cortado no meio continua de onde estava. Aceno, pulo e oração passam na frente da dança.
- `desvia()` faz a mão escorregar por fora da cabeça e da barriga.
- Teste: `node testes/movimento.cjs 0|1|2` (bebê, jovem, adulta).
