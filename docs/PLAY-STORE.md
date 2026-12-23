# Publicar o Jogo Bíblico no Google Play

Guia para o dono do produto. O app Android é o projeto Expo em `david-runner-expo/` (uma WebView em tela cheia com o jogo empacotado dentro dele, em `src/gameHtml.ts`).

- Pacote: `br.com.imperioprogressivas.davidrunner` (não pode mudar depois do primeiro envio)
- Versão: `1.0.0`, versionCode `1`
- Política de privacidade: `https://srv1969277.hstgr.cloud/david-runner/privacidade.html` (arquivo `landing/privacidade.html`; só fica no ar depois do próximo `deploy/vps/publicar.sh`)

---

## 0. Antes de enviar: o que falta decidir ou fornecer

| Item | Situação | Quem |
|---|---|---|
| **E-mail de contato** | Falta. Trocar `[EMAIL DE CONTATO]` em `landing/privacidade.html` e usar o mesmo no Play Console (o Google exige e-mail de contato público). | Dono |
| **Nome do app** | No celular o ícone hoje aparece como **"David Runner"** (`app.json` → `expo.name`). A ficha da loja abaixo usa **"Jogo Bíblico"**, que a landing chama de nome provisório. Escolher um e deixar igual nos dois lugares. | Dono |
| **Botão "Acesso rápido (equipe) · PIN 1234"** | **Bloqueia a publicação.** Está na primeira tela (`david-runner/src/ui/screens/OnboardingScreen.tsx`) e libera tudo para qualquer pessoa. Tirar (ou esconder fora da versão de teste) e rodar `npm run sync-game` no `david-runner-expo/` antes do build. | Agente do jogo |
| **Arte nova** | Em andamento. As capturas de tela e a imagem de destaque só devem ser feitas depois dela. | Agente do jogo |
| **Conta do Play Console** | Usar a conta que já existe (Grupo IPG, a mesma do Sua Escala 5x2) ou criar uma. Ver a seção 7. | Dono |
| **Conta Expo** | `app.json` já aponta para o dono `vinny825357` e um projectId do EAS. Fazer o build logado nessa conta. | Dono |
| **Prazo de guarda dos códigos** | A política diz "até 12 meses depois do vencimento". Confirmar ou ajustar. | Dono |

---

## 1. O que foi configurado no projeto Expo

- `david-runner-expo/eas.json`
  - `production`: gera **.aab** (Android App Bundle) para a Play Store, com `autoIncrement` do versionCode.
  - `preview`: gera **.apk** para instalar direto no celular e testar (distribuição interna).
  - `development`: build de desenvolvimento.
  - `appVersionSource: "local"`: o versionCode fica no `app.json`. A cada `eas build --profile production` o EAS soma 1 no `app.json`; **faça commit dessa mudança** depois do build.
  - `submit.production.android`: trilha `internal`, status `draft`.
- `david-runner-expo/app.json`
  - `android.versionCode: 1`.
  - Permissões só as necessárias: `INTERNET` (Mundo Aberto e código de acesso), `MODIFY_AUDIO_SETTINGS` (som) e `VIBRATE` (vem do React Native).
  - `android.blockedPermissions`: microfone (`RECORD_AUDIO`, que o `expo-audio` colocava sozinho), localização, câmera, arquivos e mídia, notificações, serviço em primeiro plano, contatos, telefone, janela sobreposta e **ID de publicidade (`AD_ID`)**.
  - Plugin `expo-audio` com `recordAudioAndroid: false`, `microphonePermission: false` e sem tocar em segundo plano (o jogo pausa quando sai da tela).
  - Ícone (`assets/icon.png`, 1024×1024), ícone adaptativo (frente e fundo, 1024×1024) e splash (plugin `expo-splash-screen`) conferidos.
- Dependências alinhadas com o SDK 58 (`npx expo install --fix`) e instalado o `expo-asset`, que o `expo-audio` exige: sem ele o app podia fechar sozinho num build de verdade.
- O link simbólico `node_modules` que estava no Git (apontava para uma pasta de outro computador) foi tirado do repositório. Ele podia quebrar o `npm install` do EAS.

**Conferido aqui (sem conta, sem build na nuvem):**
- `npx expo-doctor`: 20 de 20 verificações OK.
- `npx tsc --noEmit`: sem erros.
- `npx expo config --type introspect`: o manifesto final só tem `INTERNET`, `VIBRATE` e `MODIFY_AUDIO_SETTINGS`.
- `npx expo export --platform android`: o JavaScript do app empacota sem erro.
- React Native 0.88 usa minSdk 24 e targetSdk 36, que é o que o Play Console pede hoje.

---

## 2. Textos da ficha da loja (pt-BR)

**Nome do app** (máx. 30; este tem 23):

```
Jogo Bíblico: Histórias
```

**Descrição curta** (máx. 80; esta tem 78):

```
Corra com Davi, Moisés e Ester e aprenda 68 histórias da Bíblia. Sem anúncios.
```

**Descrição completa** (máx. 4.000; esta tem cerca de 1.750):

```
Seu filho corre com os heróis da Bíblia e aprende as histórias brincando.

No Jogo Bíblico, a criança corre por Jerusalém, pelo deserto e pelo Egito com Davi, Moisés, Ester, Noé e outros heróis. Desvia de obstáculos, junta moedas e acha pergaminhos. Cada pergaminho abre a próxima história da Bíblia, em ordem, da Criação até a Igreja.

68 HISTÓRIAS DA BÍBLIA, EM ORDEM
Cada história tem livro ilustrado com narração, uma lição simples, um versículo para guardar no coração e perguntas para ver o que a criança aprendeu. Os textos são curtos e fiéis à Bíblia, em linguagem de criança.

JOGOS PARA APRENDER BRINCANDO
• Corrida Bíblica: pular, deslizar e trocar de pista
• Show da Fé: perguntas sobre as histórias
• Memória da Arca: ache os pares dos animais
• Monte o Versículo: coloque as palavras em ordem
• Exército de Gideão: contas simples com as trombetas
• Funda de Davi: mire e acerte o alvo

JORNADA DO DIA
Um pouquinho por dia: a história do dia, um minijogo e uma corrida curta. Quem completa ganha um baú de prêmios e mantém a sequência de dias.

PAINEL DOS PAIS
Protegido por PIN. Mostra o que a criança fez hoje, a lição e o versículo do dia e uma pergunta para conversar no jantar.

FEITO PARA CRIANÇAS, COM OS PAIS NO CONTROLE
• Sem anúncios
• Nenhuma compra dentro do app
• O progresso fica salvo só no aparelho, sem cadastro
• Mundo Aberto sem chat livre: só frases prontas e gestos
• Não pede localização, câmera nem microfone

COMO FUNCIONA
O app é gratuito para baixar. A Corrida e as primeiras histórias podem ser jogadas à vontade. O conteúdo completo é liberado com um código de acesso da família, que o responsável ativa na área dos pais, protegida por PIN.

Indicado para crianças de 4 a 12 anos, com o acompanhamento dos pais.
```

> Cuidado com a política de pagamentos: **não** colocar na ficha preço, link, site de compra, "compre no site" ou "assine". A frase "código de acesso da família" é informação, sem link, e é permitida para apps de "somente consumo" (ver seção 6).

**Categoria:** Jogo → Educativo (ou Casual). **Tags:** Educativo, Corrida, Infantil.
**Site:** a landing é aceitável, mas veja o risco da seção 6 se ela tiver botão de compra.
**E-mail:** [EMAIL DE CONTATO].

---

## 3. Segurança dos dados (Data safety)

Respostas para o formulário em **Conteúdo do app → Segurança dos dados**.

**Visão geral**

| Pergunta | Resposta |
|---|---|
| O app coleta ou compartilha algum dos tipos de dados exigidos? | **Sim** |
| Todos os dados coletados são criptografados em trânsito? | **Sim** (HTTPS e WSS) |
| Você oferece uma forma de pedir a exclusão dos dados? | **Sim**: pelo e-mail de contato (o app não tem conta; os dados do aparelho somem ao desinstalar) |
| O app foi validado por auditoria independente (MASA)? | Não |

**Tipos de dados coletados** (nada é **compartilhado** com terceiros)

| Tipo no formulário | Coletado? | Efêmero? | Obrigatório? | Finalidade |
|---|---|---|---|---|
| Informações pessoais → **Nome** (apelido no Mundo Aberto) | Sim | **Sim** (só na memória do servidor durante a conexão) | Opcional (só quem entra no Mundo Aberto) | Funcionalidade do app |
| Mensagens → **Outras mensagens no app** (frases prontas e gestos do Mundo Aberto) | Sim | **Sim** | Opcional | Funcionalidade do app |
| IDs do dispositivo ou outros → **IDs do dispositivo ou outros** (número aleatório da instalação, enviado só para ativar e conferir o código) | Sim | Não (fica ligado ao código no servidor) | Opcional (só quem ativa um código) | Funcionalidade do app; Prevenção de fraudes e segurança (limite de 3 aparelhos por código) |

**Não marcar:** localização, e-mail, dados financeiros, fotos, áudio, contatos, histórico do app, atividade, desempenho/diagnóstico, ID de publicidade.

Notas:
- O e-mail e o PIN dos pais ficam **só no aparelho** e nunca são enviados. O Google só considera "coletado" o que sai do aparelho, então eles não entram no formulário.
- A posição do personagem na praça do jogo não é localização do aparelho.
- O endereço IP usado no servidor para limitar tentativas não precisa ser declarado como tipo de dado, mas está explicado na política.
- Se um dia entrar analytics, Firebase, Sentry ou anúncios, o formulário e a política têm que mudar **antes** da versão sair.

---

## 4. Público-alvo e Famílias (Designed for Families)

**Conteúdo do app → Público-alvo e conteúdo**

- Faixas etárias: marcar **até 5 anos**, **6 a 8 anos** e **9 a 12 anos**. Não marcar 13+.
  - Ao marcar faixas infantis o app entra automaticamente nas regras do programa **Famílias**. Isso é o certo para este app.
- "O app pode atrair crianças sem querer?": não se aplica (ele é feito para crianças).
- Anúncios: **Não, o app não tem anúncios**.

**Checklist da política de Famílias**

- [x] Política de privacidade com link na ficha e conteúdo específico sobre crianças (`landing/privacidade.html`).
- [x] Sem anúncios e sem SDKs de anúncio, analytics ou redes sociais. Os únicos módulos nativos são do Expo e o `react-native-webview`, que não coletam dados.
- [x] Sem ID de publicidade (`AD_ID` bloqueado no manifesto). Declarar **Não** em "ID de publicidade".
- [x] Sem localização, câmera, microfone, contatos ou arquivos.
- [x] targetSdk 36 (exigência atual de API).
- [x] Nada vendido dentro do app; nada de preços ou links de compra.
- [x] Conteúdo adequado: histórias bíblicas em linguagem infantil.
- [x] Recurso social (Mundo Aberto) limitado: sem texto livre, sem mensagem privada, sem fotos, voz ou vídeo; nome filtrado e nada guardado.
- [ ] **Tirar o botão "Acesso rápido (equipe)"** antes de enviar.
- [ ] Recomendado: um interruptor no Painel dos Pais (com PIN) para **ligar/desligar o Mundo Aberto**. Hoje ele só abre com o código que o adulto ativa, o que já é um portão dos pais, mas um interruptor explícito deixa a revisão mais segura.
- [ ] Recomendado: a tela de "jogo completo" que a criança vê ("Tem muito mais esperando por você! … Peça para um adulto…") não deve pressionar a criança. O texto atual é leve. Evitar contagem regressiva, "só hoje" e parecidos.
- [ ] Opcional: inscrever no selo **Professor Aprovado** (Teacher Approved), que é avaliado depois do lançamento.

**Outras declarações em Conteúdo do app**

| Seção | Resposta |
|---|---|
| Anúncios | Não contém anúncios |
| ID de publicidade | Não usa |
| Acesso ao app | Todo o conteúdo principal pode ser acessado sem restrições? **Não**: parte é liberada com código. Fornecer **um código de acesso de teste** para o revisor (gerar com `/access/issue`, plano de teste, sem prazo curto) e explicar: "Abra Painel dos Pais, crie o PIN, toque em Jogo completo e digite o código." |
| Apps governamentais | Não |
| Recursos financeiros | Nenhum |
| Saúde | Nenhum |
| Notícias | Não |
| Status do comerciante / Comércio | O app não vende nada dentro dele |

---

## 5. Classificação do conteúdo (questionário IARC)

Categoria: **Jogo**. E-mail: [EMAIL DE CONTATO]. Respostas honestas com base no código atual:

| Pergunta | Resposta | Por quê |
|---|---|---|
| Violência | **Sim, violência de fantasia/desenho, leve** | Na Funda de Davi a criança mira pedras no capacete e no escudo de Golias (desenho, sem sangue, sem morte mostrada). As histórias contam batalhas da Bíblia em texto infantil. |
| Sangue | Não | |
| Medo / terror | Não | |
| Sexualidade / nudez | Não | |
| Linguagem imprópria | Não | |
| Drogas, álcool, tabaco | Não | |
| Jogos de azar ou simulação de apostas | Não | Os baús dão prêmios fixos, sem sorteio pago. |
| Compra de bens digitais no app | **Não** | A loja do jogo usa só moedas ganhas jogando. |
| Os usuários podem interagir ou trocar conteúdo? | **Sim** | Mundo Aberto online: outros jogadores veem o apelido e frases prontas. Informar que **não há chat livre**. |
| Compartilha a localização do usuário com outros usuários? | Não | |
| Compartilha informações pessoais com terceiros? | Não | |
| Acesso irrestrito à internet (navegador)? | Não | A WebView só carrega o jogo empacotado. |
| Conteúdo religioso | O IARC não pergunta, mas não há problema: é conteúdo educativo cristão. | |

Resultado esperado: **Livre (ClassInd)** / PEGI 3 ou 7 / ESRB Everyone, com o aviso "Usuários interagem". Se vier mais alto, revisar a resposta de violência.

---

## 6. Modelo do código de acesso e a política de pagamentos

**Como é:** o app é grátis, não vende nada, não mostra preço nem link de compra. A família compra fora do app (site, WhatsApp) e recebe um código. O responsável digita o código na área dos pais, protegida por PIN, e o jogo completo é liberado.

**O que diz a política do Google Play (Pagamentos):**
- Conteúdo digital de jogo (fases, personagens, recursos) vendido **dentro do app** precisa usar o faturamento do Google Play.
- Mas o Google permite apps de **"somente consumo"**: o usuário acessa no app o que comprou em outro lugar, desde que o app **não venda nada** e **não leve o usuário a outra forma de pagamento**. A política proíbe links, botões, WebViews ou textos que incentivem comprar fora ("compre no nosso site", "assine em…"), dentro do app e na ficha da loja. Apps de somente consumo podem dar "informações sobre opções de compra sem links diretos".
- Fonte: Central de Ajuda do Play Console, "Understanding Google Play's Payments policy" (answer/10281818) e a política de Pagamentos (answer/9858738), consultadas em dezembro de 2026.

**Riscos, com honestidade:**
1. **O modelo é permitido, mas fica numa zona cinzenta para jogos.** O exemplo do próprio Google ("Precisa de vidas extras? Compre no nosso site") só é aceito porque o app não vende. O revisor pode entender que "liberar histórias e modos do jogo" é conteúdo de jogo que deveria usar o faturamento do Play. Isso pode levar a rejeição ou pedido de ajuste. Não há garantia.
2. **Qualquer texto que leve à compra derruba o argumento.** Hoje o app diz "O código chega por e-mail ou WhatsApp depois da compra" e "Renove o acesso da família". São informativos e sem link, o que é aceitável, mas **não** pode entrar link, número de WhatsApp, endereço do site ou preço. O e-mail de suporte também não pode virar canal de venda dentro do app.
3. **Site na ficha:** se o campo "Site" da ficha apontar para a landing, e a landing tiver botão de compra/checkout, o Google pode entender que a ficha leva a outra forma de pagamento. Mais seguro: apontar o "Site" para a página de privacidade ou para uma página sem venda.
4. **Público infantil aumenta o cuidado.** A política de Famílias pede que crianças não sejam pressionadas a comprar. A tela de jogo completo fala com a criança ("Peça para um adulto…"); manter o tom leve.
5. **Brasil:** em dezembro de 2026 não encontrei acordo do Google com o CADE que libere links externos de pagamento no Brasil (houve um da Apple, e a Apple proíbe esses links em apps infantis). Os programas do Google de "faturamento alternativo" e "ofertas externas" valem só em países específicos e têm regras próprias. **Não** contar com eles.
6. **Alternativa mais segura**, se a revisão recusar: vender o "jogo completo" também pelo faturamento do Google Play (compra única ou assinatura, atrás do PIN dos pais) e manter o código para quem comprou fora. Isso exige mudar o app e a declaração "contém compras no app".

**Recomendação:** enviar como está (somente consumo), com o código de teste para o revisor e a explicação acima no campo de instruções. Ler com atenção qualquer e-mail do Google sobre "Payments policy" e responder sem mudar o modelo às pressas.

---

## 7. Imagens da ficha (fazer depois da arte nova)

| Item | Tamanho / formato | Obrigatório | Observação |
|---|---|---|---|
| Ícone do app | **512×512**, PNG 32 bits, até 1 MB | Sim | Pode sair do `david-runner-expo/assets/icon.png` (1024). O Google aplica o arredondamento; não pôr cantos nem sombra. |
| Imagem de destaque (feature graphic) | **1024×500**, JPG ou PNG 24 bits (sem transparência) | Sim | Herói + nome do app. Sem texto pequeno; o centro pode ser coberto por botão de play. |
| Capturas de celular | 2 a 8; lado de 320 a 3.840 px; proporção até 2:1. Recomendado **1080×1920** (retrato) | Mínimo 2 | O jogo é só retrato. **Tirar depois da arte nova.** Mostrar: corrida, livro da história, um minijogo, Painel dos Pais. Para entrar nas recomendações de jogos, o Google pede pelo menos 4 capturas de 1080 px ou mais. |
| Capturas de tablet 7" e 10" | Mesmas regras, mínimo 1080 px no menor lado para destaque | Opcional (recomendado, pois `supportsTablet`) | |
| Vídeo do YouTube | Link público ou não listado, sem anúncios | Opcional | Bom para pais verem o jogo. |

Não usar nas imagens: preços, "grátis por tempo limitado", selos de prêmios que não existem ou logotipos de terceiros.

---

## 8. Passo a passo para publicar

### 8.1 Conta do Google Play Console
1. Se a conta **Grupo IPG** já existe (a mesma do Sua Escala 5x2), use ela e pule para 8.2.
2. Para criar uma conta nova: acesse play.google.com/console, escolha **Organização** (recomendado, precisa de CNPJ e número D-U-N-S, gratuito) ou **Pessoal**, pague a taxa única de **US$ 25** e faça a verificação de identidade (documento e, para organização, telefone e site).
3. **Atenção, conta pessoal criada depois de 13/11/2023:** antes de pedir acesso à produção, o Google exige um **teste fechado com pelo menos 12 testadores inscritos sem parar por 14 dias seguidos** (regra conferida na Central de Ajuda do Play Console em dezembro de 2026, answer/14151465). Conta de organização não tem essa exigência. Se a Grupo IPG já publicou app em produção, ela também já cumpriu essa etapa.

### 8.2 Conta Expo e build
1. Crie ou entre na conta em expo.dev (o `app.json` aponta para o dono `vinny825357`).
2. No computador, dentro de `david-runner-expo/`:
   ```bash
   npm install
   npm run sync-game                     # copia o jogo mais novo para dentro do app
   npx eas-cli@latest login
   npx eas-cli@latest build -p android --profile preview      # APK para testar no seu celular
   npx eas-cli@latest build -p android --profile production   # AAB para a Play Store
   ```
3. Na primeira vez o EAS pergunta se pode **gerar a chave de assinatura (keystore)**: responda sim. Ela fica guardada no EAS; **não apague**. O Play vai usar o "Assinatura de apps do Google Play" por cima dela.
4. Depois do build de produção, faça commit do `app.json` (o versionCode sobe sozinho).
5. Baixe o `.aab` pelo link que o EAS mostra.

### 8.3 Criar o app no Play Console
1. **Criar app**: nome, idioma padrão **Português (Brasil)**, **Jogo**, **Gratuito**, aceitar as declarações.
2. Preencher **Conteúdo do app** com as seções 3, 4 e 5 deste documento e o link da política de privacidade.
3. Preencher a **Ficha principal da loja** (seção 2) e subir as imagens (seção 7).
4. Em **Acesso ao app**, colar o código de teste e as instruções para o revisor.

### 8.4 Teste interno (rápido, até 100 pessoas)
1. **Testar → Teste interno → Criar nova versão**.
2. Subir o `.aab` **manualmente** (o Google exige que o primeiro envio seja pelo site; depois dá para usar `eas submit` com uma conta de serviço).
3. Notas da versão:
   ```
   <pt-BR>
   Primeira versão do Jogo Bíblico.
   </pt-BR>
   ```
4. Criar a lista de testadores (e-mails), salvar e enviar. Mandar o link de inscrição para a família e a equipe testarem no celular de verdade.

### 8.5 Teste fechado (obrigatório só para conta pessoal nova)
1. **Testar → Teste fechado → Criar trilha**, subir o mesmo `.aab` (ou um mais novo), escolher os países (Brasil).
2. Adicionar **12 ou mais testadores** (lista de e-mails ou Grupo do Google). Cada um aceita o convite pelo link e instala o app.
3. Manter os 12 inscritos por **14 dias seguidos**. Peça para abrirem o app algumas vezes.
4. Depois dos 14 dias, em **Painel → Solicitar acesso à produção**, responder as perguntas sobre o teste.

### 8.6 Produção
1. **Produção → Países/regiões**: marcar **Brasil** (e outros, se quiser). Sem país o envio dá erro.
2. **Produção → Criar nova versão**: promover a versão testada ou subir o `.aab`, notas em `<pt-BR>…</pt-BR>`, **Salvar** e **Avançar**. Ler erros e avisos (o aviso de "arquivo de desofuscação" é opcional).
3. **Visão geral da publicação → Enviar mudanças para revisão.**
4. A revisão costuma levar de alguns dias até 7 dias (apps para crianças às vezes demoram mais). Responder qualquer e-mail do Google com calma e com o texto exato do problema.

### 8.7 Próximas versões
- `npm run sync-game` → `eas build -p android --profile production` → commit do `app.json` → subir na trilha → produção.
- O versionCode precisa ser sempre maior que o anterior (o `autoIncrement` cuida disso).
- Se o app passar a enviar qualquer dado novo, atualizar a política e a Segurança dos dados **antes**.
