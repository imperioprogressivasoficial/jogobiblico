# Capibara na App Store (iPhone e iPad)

Tudo o que o App Store Connect pede, pronto para copiar e colar. O app fica em `ios/`: abre o jogo que vai inteiro dentro dele, sem internet. As regras foram conferidas nas páginas da Apple em 25/12/2026 (os endereços estão na seção 8).

| Dado | Valor |
|---|---|
| Identificador (Bundle ID) | `br.com.grupoipg.capibara` (**não pode mudar depois do primeiro envio**) |
| Versão | 1.2.0 (o número da montagem o Xcode escolhe sozinho) |
| Aparelhos | iPhone e iPad com iOS 16.4 ou mais novo |
| Preço | Gratuito, sem compras |
| Onde vender | Brasil primeiro (ver seção 6) |
| Política de privacidade | https://capibara.n8nimperio.tech/privacidade-iphone.html (só entra no ar quando o Bruno liberar o site; é a página do iPhone, sem citar outra loja nem o passe) |
| E-mail público | **a escolher pelo Bruno** |

## 1. O que SÓ o Bruno pode fazer

Faça nesta ordem. Do passo 6 em diante leva poucos minutos.

1. **Entrar no Apple Developer Program**: https://developer.apple.com/programs/enroll/. Custa **US$ 99 por ano**.
   - **Como empresa** (aparece o nome da empresa na loja): a Apple pede o número **D-U-N-S** da empresa, um site no ar com domínio próprio e um e-mail desse mesmo domínio.
   - **Como pessoa**: é mais rápido, mas o **seu nome completo aparece na loja** como vendedor.
   - Essa escolha pode levar de dias a semanas. É o passo mais demorado, então comece por ele.
2. **Aceitar os contratos**: em https://appstoreconnect.apple.com, abra *Business* e aceite o contrato de apps gratuitos. Sem isso nada é enviado.
3. **Escolher o e-mail público** e colocá-lo na página de privacidade, na parte "Fale com a gente" (me diga qual e eu coloco). A Apple exige que o endereço de suporte mostre um contato de verdade.
4. **Registrar o identificador**: https://developer.apple.com/account/resources/identifiers/list, botão **+**, *App IDs*, *App*. Descrição `Capibara`, tipo *Explicit*, `br.com.grupoipg.capibara`. Não marque nenhuma capacidade.
5. **Criar o app**: App Store Connect, *Apps*, botão **+**, *New App*:
   - Plataforma: iOS
   - Nome: `Capibara: Cuide e Aprenda`
   - Idioma principal: Português (Brasil)
   - Bundle ID: o do passo 4
   - SKU: `capibara`
   - Acesso: completo
6. **Criar a chave que envia o app**: App Store Connect, *Users and Access*, *Integrations*, *App Store Connect API*, *Team Keys*, botão **+**. Nome `Capibara GitHub`, função **Admin** (a assinatura guardada pela Apple costuma dar erro com função menor). Baixe o arquivo `.p8`: **ele só pode ser baixado uma vez**. Guarde como uma senha.
7. **Colar no GitHub**: no repositório, *Settings*, *Secrets and variables*, *Actions*, *New repository secret*. São quatro, com estes nomes exatos:

   | Nome do segredo | O que colar |
   |---|---|
   | `APPLE_API_CHAVE_P8` | o texto inteiro do arquivo `.p8`, da linha BEGIN até a linha END |
   | `APPLE_API_ID` | o *Key ID*, na lista de chaves |
   | `APPLE_API_EMISSOR` | o *Issuer ID*, em cima da lista de chaves |
   | `APPLE_TIME_ID` | o *Team ID*, em https://developer.apple.com/account, *Membership details* |

   Nunca mande esses valores por mensagem e nunca coloque em arquivo do repositório: ele é público.
8. **Enviar**: no GitHub, *Actions*, *Capibara iPhone e iPad*, *Run workflow*, marque **Depois do teste, montar o pacote assinado…** e confirme. Em cerca de uma hora a versão aparece no App Store Connect, na aba *TestFlight*.
9. **Testar no iPhone e no iPad de verdade** pelo app TestFlight, da Apple: ouvir o som, ligar e desligar o botão de silencioso, sair no meio e voltar, escrever o nome.
10. **Preencher a ficha** com as seções 2 a 5, escolher a versão enviada e clicar em *Add for Review*.

## 2. Ficha da loja (português do Brasil)

**Nome** (até 30 letras)

```
Capibara: Cuide e Aprenda
```

**Subtítulo** (até 30 letras)

```
Histórias da Bíblia e carinho
```

**Texto promocional** (até 170 letras; pode mudar a qualquer hora, sem revisão)

```
Cuide de uma capivara fofinha, passeie pela cidade com os amigos e aprenda em 164 aulas com voz. Sem anúncios, sem compras e sem internet.
```

**Descrição** (até 4.000 letras)

```
Uma capivara fofinha está esperando por você!

Ela nasce bebê, toma mamadeira, cresce e vira adulta com o seu cuidado. Dê comida, água, banho, carinho e uma boa noite de sono. Ela conversa em português, conta quando está com fome e faz a maior festa quando você chega.

DO SEU JEITO
• Escolha menina ou menino, a cor do pelo e o nome
• Laços, chapéus, óculos, camisetas, maquiagem e muito mais no armário
• Crie as suas próprias roupinhas no ateliê
• Decore a casa por dentro e por fora, e o carro também

UMA ESCOLA DE VERDADE
• 164 aulas curtinhas de português, matemática, inglês, ciências, história, geografia, artes, saúde e Bíblia
• Três idades: até 5, de 6 a 8 e de 9 a 12 anos
• A professora lê as perguntas em voz alta, e em inglês também
• Tem hora de se arrumar e ir para a aula, e estudar vale moedinhas

UMA CIDADE PARA PASSEAR
• Igreja: histórias da Bíblia contadas pelos amigos, música nos sininhos e oração
• Parque: balanço, gangorra, escorregador e gira-gira
• Praia: castelo de areia, conchas e surfe
• Aeroporto, foguete e máquina do tempo, que abrem conforme ela cresce
• Shopping, mercado, academia e loja de roupas
• Garagem: bicicleta, moto, carro, van e outros

JOGOS PARA GANHAR MOEDINHAS
Mais de 50 joguinhos de números, letras, memória, ritmo e pontaria: pizza das frações, trem do alfabeto, pega-laranjas, corrida dos amigos e muitos outros, que ficam mais difíceis aos poucos.

HISTÓRIAS DA BÍBLIA NA TV
Vinte histórias curtinhas contadas pelo Vô Bento, com os bichinhos fazendo os papéis.

AMIGOS QUE CHEGAM AOS POUCOS
Lãzinha, a ovelha. Pulinho, o coelho. Judá, o leão. Tobias, o jumento. E bichinhos para adotar, que seguem vocês por todo lugar.

APRENDE A CONVIVER
Ela sente medo, alegria e tristeza, e ensina o que fazer. Antes de algo errado, avisa com carinho e mostra o jeito certo.

TRANQUILO PARA OS PAIS
• Sem anúncios
• Sem compras: as moedinhas só se ganham brincando
• Funciona sem internet
• Não coleta nenhum dado
• Música, sons e voz com volume separado
• Pausa para descansar a cada 30 minutos, já ligada; o adulto muda ou desliga
• As fotos da capivara ficam no aparelho e só saem com um adulto
• Área dos pais protegida, com painel de cada criança e tempo de tela
• Até 6 crianças no mesmo aparelho, cada uma com a sua capivara
```

**Palavras-chave** (até 100 bytes; letra com acento conta 2; esta linha tem 98)

```
capivara,bichinho,cristão,infantil,igreja,oração,escola,números,letras,contar,vestir,banho,pet
```

| Campo | O que colocar |
|---|---|
| URL de suporte | a mesma página de privacidade do iPhone, **depois** que o e-mail do passo 3 estiver nela |
| URL de marketing | deixar em branco |
| Copyright | `2026` e o nome do dono da conta (empresa ou pessoa) |
| Categoria principal | Jogos (subcategorias: Família e Simulação) |
| Categoria secundária | Educação |
| Direitos de conteúdo | Sim, usa conteúdo de outras pessoas e tem o direito de usar (sons e modelos de domínio público, letras e programas de licença livre; a lista está em `public/creditos.html`) |

Não cite outra loja nem outro sistema de celular em nenhum campo: a Apple recusa (regra 2.3.10).

## 3. Fotos (pasta `loja/apple/`)

| Aparelho | Medida | Arquivos |
|---|---|---|
| iPhone grande (6,9") | 1320 × 2868 | `iphone-1.jpg` a `iphone-10.jpg` |
| iPad 13" | 2064 × 2752 | `ipad-1.jpg` a `ipad-10.jpg` |

Coloque nessa ordem; as três primeiras aparecem na busca. São: começo, comida, cidade, aula, viagem no tempo, TV, joguinho da pizza, matérias da escola, loja de roupas e painel dos pais, sem tema de Natal. A Apple aceita de 1 a 10 por tamanho e reduz sozinha para os aparelhos menores. Todas saíram do próprio jogo. **A partir de abril de 2027** ela vai pedir também fotos do iPhone Duo (1398 × 2034 e 2007 × 2853) nas versões novas.

## 4. Privacidade, idade e categoria Kids

**Privacidade do app** (*App Privacy*): responda **Não, não coletamos dados deste app**. Na loja aparece "Dados não coletados". É verdade: o nome, a idade, as respostas do dia, as fotos da capivara e o progresso ficam só no aparelho. O app não manda nada sozinho: só a foto pode sair, quando um adulto passa pela porta dos pais e escolhe para onde na folha de compartilhar do iPhone.

**Feito para crianças** (*Made for Kids*): marque **Sim, 6 a 8 anos**. A Apple só deixa escolher uma faixa, e essa é a do meio do nosso público.

> **Isso não volta atrás.** Depois de aprovado, o app fica preso às regras de Kids para sempre: nada de anúncio, ferramenta de medição de terceiros, link ou compra sem portão dos pais.

**Classificação etária**: responda assim ao questionário.

| Pergunta | Resposta |
|---|---|
| Controles dos pais (*Parental Controls*) | **Sim**: Área dos pais protegida, pausa a cada 30 minutos (já ligada), limite por dia, senha e resumo por criança |
| Confirmação de idade (*Age Assurance*) | Não |
| Navegação livre na internet, conteúdo de usuários, rede social, mensagens, localização, anúncios | Não |
| Palavrão, terror, álcool, tabaco, drogas | Nenhum |
| Assuntos médicos, de saúde ou bem-estar | Não (escovar os dentes e a academia da praça são faz de conta, sem orientação de saúde) |
| Conteúdo sexual ou nudez | Nenhum |
| Violência de qualquer tipo, armas | Nenhum (ver a observação sobre Davi, logo abaixo) |
| Apostas, simulação de apostas, concursos, caixas surpresa pagas | Não |

Resultado esperado: **4+**, e **Livre** no Brasil.

**Uma resposta é interpretação nossa**: na história "Davi e o gigante", os amigos fazem um teatrinho em que Davi gira a funda, a pedrinha faz "plim" no capacete e o gigante escorrega e senta. Não há luta nem ferido, por isso "Nenhum". Se o revisor discordar, marque *Cartoon or Fantasy Violence* como pouco frequente (*Infrequent*). A idade sobe para **9+**, e o app continua podendo ficar em Kids.

**Criptografia**: o app já declara que não usa criptografia que precise de documento. Ele só usa a do próprio iOS, para embaralhar a senha dos pais no aparelho.

## 5. Recado para o revisor (*Notes for Review*, em inglês)

Não marque "Sign-in required". Nome, telefone e e-mail do contato são os do Bruno (só a Apple vê).

```
Capibara is an original 3D game for children in Brazilian Portuguese. The child takes care of a capybara, visits a small town, hears Bible stories and practises numbers and letters.

- No account, no login. Tap "Jogar" (Play), type any name and choose the capybara.
- Everything is inside the app: all code, 3D models, voices and music. It works in airplane mode. The app makes no network requests and blocks every external address.
- No ads, no in-app purchases, no analytics, no third-party SDKs, no external links. The coins are earned only by playing and cannot be bought.
- Parental Controls: gear icon > "Área dos pais" (Parents' area). The gate asks an adult for the year of birth (used only for the check and not stored) or for the password the parents created. Inside: rest break (on by default, every 30 minutes; it can be changed or turned off), daily limit, bedtime, parents' password, a summary for each child, delete a player, and the privacy policy.
- Pictures: the camera button takes a picture of the capybara inside the game, never of the child. It does not use the device camera or the photo library, and asks for no permission. Pictures stay in the app. Sending one out goes through the same adult gate and then opens the system share sheet.
- The sound follows the silent switch: please turn silent mode off to hear the voices.
- The game is drawn with WebGL in a WKWebView, from files bundled in the binary. It is a complete game, not a website: it has native haptics, its own save backup, and layouts for iPhone, iPad, Split View and Stage Manager.
- Everything saved stays on the device and is excluded from backups.
```

## 6. Riscos de recusa, com franqueza

| Risco | Tamanho | Como o app se protege |
|---|---|---|
| **4.2, "é só um site"** | Médio. É a recusa mais comum de app feito com tela web, e o mesmo jogo existe em um link | Vai tudo dentro do app, funciona em modo avião, treme de leve no toque, respeita o silencioso, guarda cópia do jogo salvo e aumenta os botões no iPad. O recado ao revisor explica isso. Se recusarem, responda no próprio App Store Connect com esses pontos |
| **1.3 e 5.1.4, Kids** | Baixo | Sem link, compra, anúncio ou medição. A Área dos pais e o envio da foto têm portão |
| **2.3.6, controles dos pais não encontrados** | Baixo | O caminho está no recado. Se insistirem, troque a resposta para Não |
| **2.3.10, citar outra loja** | Resolvido | A página de privacidade do iPhone é separada e não cita outra loja nem o passe; a montagem falha se citar |
| **1.5, suporte sem contato** | **Aberto até o passo 3** | Falta o e-mail público |
| **Primeiro envio automático falhar** | Médio. O pacote assinado só pode ser testado com a conta paga | O roteiro do GitHub mostra o erro. Me mande a tela que eu corrijo |

**Por que só o Brasil no começo**: o jogo está em português, e para vender na União Europeia a Apple exige publicar endereço e telefone de quem vende como comerciante. Dá para abrir outros países depois.

## 7. Como o app funciona (para quem for mexer)

- `ios/project.yml` é a receita do projeto. No Mac: `npm ci && npm run build:loja`, depois `cd ios && xcodegen generate` e abrir o `Capibara.xcodeproj`. A cada montagem o Xcode copia a pasta `dist-loja/` para dentro do app (`copia-jogo.sh`): sem o jogo em dupla, sem endereço de internet, e com a página de privacidade do iPhone.
- **Som**: segue o botão de silencioso. Foi escolha nossa: na igreja ou na sala de espera, o pai cala o jogo pelo botão, e a música que ele já ouvia não para.
- **Jogo salvo**: fica na memória da tela web, e o app guarda uma cópia. Se o iOS apagar a memória para liberar espaço, o jogo volta da cópia. Nada vai para o iCloud.
- **Se a tela 3D cair** três vezes em cinco minutos, o app para e explica, igual ao outro.
- **Foto**: o botão de máquina guarda a foto no jogo. Para mandar para fora, porta dos pais e folha de compartilhar do iPhone. "Salvar imagem" foi tirado da folha, porque pediria permissão da galeria; dá para salvar em Arquivos.
- **iPad**: a Apple não deixa mais travar em pé; o jogo aceita qualquer posição e a tela dividida.
- **Teste automático**: cada mudança em `ios/` monta o app num Mac do GitHub, joga num iPhone, num iPad e num iPhone Duo e guarda as fotos (*Actions*, a execução, *fotos-do-simulador*). É de graça, porque o repositório é público.
- **Versão nova**: suba `MARKETING_VERSION` em `ios/project.yml` e repita o passo 8.
- **Todo ano**: a Apple aumenta o Xcode mínimo. Hoje é o 26; a partir de abril de 2027, o 27, que já é o usado aqui.

## 8. De onde vieram as regras

- Xcode e SDK mínimos: https://developer.apple.com/news/upcoming-requirements/ e https://developer.apple.com/news?id=k1mtkt1k
- Regras de revisão (1.3, 1.5, 2.3.6, 2.3.8, 2.3.10, 4.2, 5.1.1, 5.1.4): https://developer.apple.com/app-store/review/guidelines/
- Apps para crianças: https://developer.apple.com/kids/
- Classificação etária: https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/ e https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/
- Medidas das fotos: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/
- iPad sem trava de posição (TN3192): https://developer.apple.com/documentation/technotes/tn3192-migrating-your-app-from-the-deprecated-uirequiresfullscreen-key
- Cenas e tela de abertura obrigatórias (TN3187, TN3208): https://developer.apple.com/documentation/technotes/tn3187-migrating-to-the-uikit-scene-based-life-cycle
- iPhone Duo: https://developer.apple.com/documentation/technologyoverviews/preparing-your-app-for-iphone-duo
- Inscrição e D-U-N-S: https://developer.apple.com/programs/enroll/
- Chave da API: https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/
- Assinatura guardada pela Apple: https://developer.apple.com/help/account/certificates/cloud-managed-certificates/
- Privacidade: https://developer.apple.com/app-store/app-privacy-details/
- Criptografia: https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations
- Vendedor na União Europeia: https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/
- Mac do GitHub com Xcode 27: https://github.blog/changelog/2026-10-15-xcode-27-runner-image-generally-available
