# Capibara na Google Play

Tudo o que o Play Console pede, pronto para copiar e colar. App nativo em `android/`: abre o jogo que vai inteiro dentro dele, sem permissão de internet. A única permissão é a de compra da Google Play, para o passe.

| Dado | Valor |
|---|---|
| Nome do pacote | `br.com.grupoipg.capibara` (**não pode mudar depois do primeiro envio**) |
| Versão | 1.1.0, código 2 |
| Android | mínimo 7.0 (API 24), alvo API 36 |
| Tipo | Jogo, Educativo, gratuito, com 1 compra no app (o passe) |
| Política de privacidade | https://capibara.n8nimperio.tech/privacidade.html |
| Contato | e-mail público do Play Console, escolhido pelo Bruno |

## 1. Ficha da loja (português do Brasil)

**Nome do app** (até 30 letras)

```
Capibara: Cuide e Aprenda
```

**Descrição curta** (até 80 letras)

```
Cuide da sua capivara, passeie com os amigos e aprenda em 164 aulas divertidas.
```

**Descrição completa**

```
Uma capivara fofinha está esperando por você!

Ela nasce bebê, toma mamadeira, cresce e vira adulta com o seu cuidado. Dê comida, água, banho, carinho e uma boa noite de sono. Ela conversa em português, conta quando está com fome e faz a maior festa quando você chega. Passe o dedo rápido e ela roda até ficar tontinha!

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
• Shopping, mercado, academia e loja de roupas
• Garagem: bicicleta, moto, carro, van e outros

JOGOS PARA GANHAR MOEDINHAS
Pega-laranjas, pular corda, amarelinha, pega-varetas, corrida dos amigos e outros, que ficam mais difíceis aos poucos.

PASSE DA CAPIVARA
Todo dia tem um presente grátis esperando. São 30 casinhas, e quem falta não perde nada: o presente espera. A cada 5 níveis chega um troféu, até o nível 100.

AMIGOS QUE CHEGAM AOS POUCOS
Lãzinha, a ovelha. Pulinho, o coelho. Judá, o leão. Tobias, o jumento. E bichinhos para adotar, que seguem vocês por todo lugar.

APRENDE A CONVIVER
Ela sente medo, alegria e tristeza, e ensina o que fazer. Antes de algo errado, avisa com carinho e mostra o jeito certo.

TRANQUILO PARA OS PAIS
• Sem anúncios
• As moedinhas só se ganham brincando, nunca com dinheiro
• Uma única compra, opcional e só para adultos: o Passe lendário, com 10 roupas à mostra antes, sem sorteio e sem assinatura
• Funciona sem internet
• Não coleta nenhum dado
• Música, sons e voz com volume separado
• Área dos pais protegida, com painel da evolução de cada criança, tempo de tela e lembrete de descanso
• Até 6 crianças no mesmo aparelho, cada uma com a sua capivara

Para crianças de 4 a 12 anos.
```

**Novidades da versão**

```
<pt-BR>
Cuide da sua capivara, passeie pela cidade, brinque nos jogos e aprenda em 164 aulas. Novidades: 15 comidas novas, momentos especiais na aula, contas que os pais podem guardar em arquivo e um painel que mostra a evolução de cada criança.
</pt-BR>
```

**Imagens** (pasta `loja/`): `icone-512.png`, `capa-1024x500.png` e `tela-1.png` a `tela-8.png` (1080 × 2160). Todas saíram do próprio jogo.

## 2. Conteúdo do app

| Formulário | Resposta |
|---|---|
| Acesso ao app | Tudo pode ser usado sem login nem senha |
| Anúncios | Não tem anúncios |
| ID de publicidade | Não usa |
| Público-alvo | Marcar **até 5**, **6 a 8** e **9 a 12 anos**. Entra nas regras do programa Famílias |
| Apps governamentais | Não |
| Recursos financeiros | Nenhum |
| Saúde | Nenhum |
| Notícias | Não |

> No Sua Escala 5x2 marcamos 18 anos ou mais. **Aqui não pode**: o jogo é para criança, e declarar outra idade é motivo de remoção.

### Segurança dos dados

- O app coleta ou compartilha dados? **Não.** O nome da criança e o progresso ficam só no aparelho; o app nem tem permissão de internet. O pagamento do passe é todo da Google Play: o app não vê nome, cartão nem e-mail, só pergunta se o passe já foi comprado.

### Classificação do conteúdo (IARC), categoria Jogo

Responder **Não** para: violência, sangue, medo, sexualidade, palavrões, drogas, apostas, conversa entre usuários, compartilhar localização, compartilhar dados pessoais e navegação livre na internet. Resultado esperado: **Livre**.

Compras digitais: responder **Sim** (é o passe). Se perguntar por **itens aleatórios pagos** (caixa surpresa): **Não**. O passe mostra as 10 roupas antes, e o baú, a roda e os presentes são sempre grátis.

## 3. Passo a passo

1. Play Console (conta Grupo IPG), **Criar app**: nome acima, Português (Brasil), Jogo, Gratuito.
2. Preencher **Conteúdo do app** com a seção 2.
3. Preencher a **Ficha principal** com a seção 1 e as imagens.
4. **Testes > Teste interno > Criar nova versão**, subir `capibara-1.1.0.aab` e instalar no celular pelo link do teste.
5. Criar o passe (seção 4). O produto só pode ser criado depois que o arquivo com a permissão de compra subir.
6. Jogou e gostou: **Produção > Países e regiões > Brasil**, criar a versão com o mesmo arquivo e enviar para revisão.

Se a conta for do tipo **pessoal** criada depois de 13/11/2023 e ainda sem app em produção, o Google exige antes um teste fechado com 12 pessoas por 14 dias. Conta de **organização** não precisa.

## 4. O Passe da Capivara

1. **Perfil de pagamentos**: em Configuração do Play Console, criar o perfil de comerciante da empresa (CNPJ e conta bancária). Sem ele não dá para vender.
2. **Monetizar > Produtos > Produtos únicos > Criar produto**:

| Campo | Valor |
|---|---|
| ID do produto | `passe_capivara` (**exatamente assim; não muda depois**) |
| Nome | Passe lendário |
| Descrição | 10 roupas lendárias da Bíblia para a sua capivara. Paga uma vez só. |
| Tipo | Comprar (não é aluguel nem assinatura) |
| Preço | escolhido pelo Bruno, só Brasil |

3. **Ativar** o produto. O preço aparece sozinho no jogo; para mudar, é só trocar aqui, sem enviar versão nova.
4. **Testar sem pagar**: em Configuração > Teste de licença, incluir o e-mail de quem vai testar. Instalar pelo link do teste interno e comprar com o cartão de teste.

Enquanto o produto não existir ou estiver desativado, o jogo não mostra nada de compra e a trilha grátis funciona normal.

Regras da casa: só o adulto chega na compra (pergunta de ano de nascimento ou senha), a criança não vê preço, nada pago tem sorteio, e o passe não dá moeda. Se a Google devolver o dinheiro, a trilha paga fecha e as roupas já ganhas ficam.

## 5. Chave de assinatura

A chave (`capibara-envio.jks`) e a senha **não ficam no Git**. O Bruno recebeu as duas no arquivo `capibara-chave.zip`. Toda atualização precisa ser assinada com ela. Se perder, dá para pedir a troca da chave de envio no Play Console (Integridade do app), porque a chave final fica com o Google.

## 6. Gerar uma versão nova

1. Subir `versionCode` (sempre maior) e `versionName` em `android/app/build.gradle`, e `version` em `package.json`.
2. `npm run build`
3. `cd android && CAPIBARA_CHAVE=/pasta/da/chave/chave.properties gradle :app:bundleRelease` (precisa do Android SDK 36 em `ANDROID_HOME` e JDK 21).
4. O arquivo sai em `android/app/build/outputs/bundle/release/`.

Se um dia o jogo passar a usar internet, login ou anúncios, mudar **antes** a política de privacidade, a Segurança dos dados e a descrição.
