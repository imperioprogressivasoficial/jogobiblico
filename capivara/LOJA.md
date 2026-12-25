# Capibara na Google Play

Tudo o que o Play Console pede, pronto para copiar e colar. App nativo em `android/`: abre o jogo que vai inteiro dentro dele, sem internet e **sem nenhuma permissão**.

| Dado | Valor |
|---|---|
| Nome do pacote | `br.com.grupoipg.capibara` (**não pode mudar depois do primeiro envio**) |
| Versão | 1.0.0, código 1 |
| Android | mínimo 7.0 (API 24), alvo API 36 |
| Tipo | Jogo, Educativo, gratuito |
| Política de privacidade | https://srv1969277.hstgr.cloud/david-runner/capivara/privacidade.html |
| Contato | e-mail público do Play Console, escolhido pelo Bruno |

## 1. Ficha da loja (português do Brasil)

**Nome do app** (até 30 letras)

```
Capibara: Cuide e Aprenda
```

**Descrição curta** (até 80 letras)

```
Cuide da sua capivara, passeie com os amigos e aprenda histórias da Bíblia.
```

**Descrição completa**

```
Uma capivara fofinha está esperando por você!

Dê comida, banho, carinho e uma boa noite de sono. Ela conversa em português, conta quando está com fome e faz a maior festa quando você cuida dela.

DO SEU JEITO
• Escolha menina ou menino, a cor do pelo e o nome
• Passadeiras, chapéus, óculos e camisetas que aparecem conforme você joga
• Uma casinha para personalizar: casinha, sobrado, cogumelo ou castelo, com as cores que você quiser

UMA CIDADE PARA PASSEAR
• Igreja: histórias da Bíblia contadas pelos amigos, música nos sininhos e oração
• Escola: 164 aulas curtinhas de português, matemática, inglês, ciências, história, geografia, artes, saúde e Bíblia, para 3 idades
• Mercado: ache os itens da lista e ganhe moedinhas
• Garagem: bicicleta, moto, carro, van e muito mais

AMIGOS QUE CHEGAM AOS POUCOS
Lãzinha, a ovelha. Pulinho, o coelho. Judá, o leão. Tobias, o jumento. Cada um tem uma história para contar.

TRANQUILO PARA OS PAIS
• Sem anúncios
• Sem compras
• Funciona sem internet
• Não coleta nenhum dado
• Música, sons e voz com volume separado
• Área dos pais protegida
• Até 6 crianças no mesmo aparelho, cada uma com a sua capivara

Para crianças de 4 a 12 anos.
```

**Novidades da versão**

```
<pt-BR>
Primeira versão do Capibara. Cuide da sua capivara, passeie pela cidade e aprenda com os amigos!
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

- O app coleta ou compartilha dados? **Não.** O nome da criança e o progresso ficam só no aparelho; o app nem tem permissão de internet.

### Classificação do conteúdo (IARC), categoria Jogo

Responder **Não** para: violência, sangue, medo, sexualidade, palavrões, drogas, apostas, compras digitais, conversa entre usuários, compartilhar localização, compartilhar dados pessoais e navegação livre na internet. Resultado esperado: **Livre**.

## 3. Passo a passo

1. Play Console (conta Grupo IPG), **Criar app**: nome acima, Português (Brasil), Jogo, Gratuito.
2. Preencher **Conteúdo do app** com a seção 2.
3. Preencher a **Ficha principal** com a seção 1 e as imagens.
4. **Testes > Teste interno > Criar nova versão**, subir `capibara-1.0.0.aab` e instalar no celular pelo link do teste.
5. Jogou e gostou: **Produção > Países e regiões > Brasil**, criar a versão com o mesmo arquivo e enviar para revisão.

Se a conta for do tipo **pessoal** criada depois de 13/11/2023 e ainda sem app em produção, o Google exige antes um teste fechado com 12 pessoas por 14 dias. Conta de **organização** não precisa.

## 4. Chave de assinatura

A chave (`capibara-envio.jks`) e a senha **não ficam no Git**. O Bruno recebeu as duas no arquivo `capibara-chave.zip`. Toda atualização precisa ser assinada com ela. Se perder, dá para pedir a troca da chave de envio no Play Console (Integridade do app), porque a chave final fica com o Google.

## 5. Gerar uma versão nova

1. Subir `versionCode` (sempre maior) e `versionName` em `android/app/build.gradle`, e `version` em `package.json`.
2. `npm run build`
3. `cd android && CAPIBARA_CHAVE=/pasta/da/chave/chave.properties gradle :app:bundleRelease` (precisa do Android SDK 36 em `ANDROID_HOME` e JDK 21).
4. O arquivo sai em `android/app/build/outputs/bundle/release/`.

Se um dia o jogo passar a usar internet, login ou anúncios, mudar **antes** a política de privacidade, a Segurança dos dados e a descrição.
