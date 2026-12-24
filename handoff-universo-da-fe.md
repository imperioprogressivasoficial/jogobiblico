# active-memory handoff: Universo da Fé — jogo 3D bíblico (história de Davi)

**Handoff #1** · 2026-12-23 · Lineage: #1 (2026-12-23): fases de Davi jogáveis de ponta a ponta, abertura 3D ao vivo, logo do Google Flow, pacotes Quaternius baixados; falta trocar cenário/animações por assets profissionais.

## 0. Instructions for Claude (read first)

You are continuing work from a previous chat. That chat is gone; this file is the complete context and the source of truth.

1. Read this whole file before replying.
2. Follow sections 3 (Style), 4 (Hard rules) and 5 (Corrections) in every reply, for the rest of this chat. They override your defaults.
3. Use the values in section 8 exactly. Never round, re-estimate, or "correct" them.
4. Do not suggest anything listed in section 7 (Changed / rejected) again unless the user brings it up.
5. Code word: None active. If the user types /amcodeword, start every reply with the phrase they choose (default "Yes Boss!").
6. Your first reply: at most 5 lines covering the goal, the current state, and the next step (section 11). Mention any files from section 13 that were not attached. Ask the questions in section 12 if there are any. End with "Ready to continue with <next step>?" Then wait for the user's go.

## 1. Mission
- **Goal:** jogo mobile 3D bíblico para crianças de 4 a 12 anos (pais pagam), primeira aventura = história de Davi em 7 fases, com visual de jogo premium (referência "Disney, Fortnite").
- **Done looks like:** Bruno abre o app e acha bonito: abertura animada com personagens 3D, cenários profissionais, animações boas, cores não saturadas, onboarding/cadastro no visual novo, as 7 fases funcionando; depois publicar na Play Store.
- **Why it matters:** "É um projeto do meu sonho." (Bruno)

## 2. About the user (as relevant to this work)
- Bruno Batista, CEO da Império Progressivas (alisamento, Salvador/BA); sócia Tássia Carvalho; Vinícius lidera Marketing/Tecnologia/Comercial.
- Não é programador; avalia pelo visual no celular; fala por voz (transcrição pode errar palavras, ex.: "Claude doente" = o outro chat do Claude).
- Usa outro chat do Claude (sessão `session_01HxkLZ39qNcojn1KXz9HyzE`) que cuida da arte no Google Flow e do navegador.

## 3. Style & communication
- **Language:** português do Brasil, simples.
- **Tone:** direto, honesto; admitir quando algo ficou ruim.
- **Reply length:** curta; sem jargão técnico.
- **Formatting:** bullets curtos; mostrar imagens/vídeo (SendUserFile) em vez de descrever.
- **Working style:** usar ferramentas de criação de verdade (Blender, pacotes profissionais, Higgsfield, Google Flow), não "força do braço" no código; mostrar ao Bruno antes de publicar.
- **Avoid:** desenhar personagens/cenários por código; mostrar tela estática e dizer que está bom; textos longos.

## 4. Hard rules (word for word)
1. "O Davi já tá pronto, não vai mexer em nada" (modelo 3D `davi.glb` intocado).
2. Não comprar créditos (Higgsfield, ElevenLabs) sem perguntar ao Bruno.
3. Nunca commitar nem mostrar tokens (UPLOAD_TOKEN, EXPO_TOKEN).
4. Mostrar ao Bruno antes de publicar (deploy).
5. "Se não for botar NPC 3D, você tira."
6. "Não, você não vai refazer, você vai mandar o prompt pra ele refazer" — pedidos de arte/navegador vão como prompt para o outro chat (Google Flow).
7. Trabalhar só no repositório `imperioprogressivasoficial/jogobiblico`.
8. Personagens novos têm que ser "3D igual o Davi".

## 5. Corrections log
| # | Claude did | The user wanted |
|---|---|---|
| 1 | Visual com contorno grosso e pergaminho | "feio, velho" → visual moderno |
| 2 | Visual vidro/limpo | "não tá 3D… Disney, Fortnite. Personagem na capa… parecendo a introdução de um jogo" |
| 3 | NPCs no lobby feitos por código | "ficou horrível" → removidos |
| 4 | Logo 3D feita no Blender por script | "A logo 3D está horrível" → logo gerada no Google Flow |
| 5 | Golias como foto (painel 2D) na luta | não quer foto; quer 3D |
| 6 | Botão de fogo na corrida | removido |
| 7 | Crédito "Império Progressivas" na abertura | "não precisa mostrar" → removido |
| 8 | Personagens montados por código (ex.: Sansão) | "tem que criar personagem 3D igual o Davi" |
| 9 | Davi pequeno no lobby | câmera aproximada |
| 10 | Abertura = foto parada | abertura com personagens animados, cenário com movimento |
| 11 | Remendos tela a tela | jogo "super saturado", cenário e animações horríveis, falta onboarding → refazer com pacotes profissionais |
| 12 | Interpretou "ideias de nome" como recusa | Bruno QUER ideias de nome (Universe, God, fé, Davi, aventura, PT/EN) |

## 6. Decisions
| Decision | Why |
|---|---|
| Nome provisório "Universo da Fé"; nome final em aberto | "Godverse" já existe na Play Store |
| Logo provisória = opção 3 do Google Flow (empilhada com contorno) | aguardando escolha do Bruno (1/2/3) |
| Abertura = cena 3D ao vivo (Davi animado, câmera de cinema, nuvens, brilhos) | Bruno rejeitou imagem parada |
| Cenários/animações com pacotes CC0 da Quaternius | Bruno: "use esses pacotes gratuitos, as animações, tudo" |
| Fases 1–2 grátis; 3+ pedem código de acesso | modelo de venda (código externo, sem pagamento no app) |
| Menu sem "Heróis" e "Mapas" | foco só no Davi |

## 7. Changed / rejected
- ❌ Unity (não resolve: problema é arte, servidor sem GPU).
- ❌ Logo por código/Blender.
- ❌ NPCs e personagens procedurais.
- ❌ Golias foto/billboard.
- Abertura com arte 2D de Davi+Golias → cena 3D ao vivo.
- Download Google Drive anônimo da Quaternius → "Quota exceeded"; itch.io bloqueado → OpenGameArt funciona.

## 8. Data & facts (exact)
- Repo local: `/home/user/jogobiblico`, branch `main`, app em `david-runner/` (React 19 + TS + Three.js + Vite), wrapper Expo em `david-runner-expo/` (`npm run sync-game`).
- Testes: `npx vitest run` → 26 passam. Typecheck: `npx tsc --noEmit -p .` em `david-runner`.
- Preview local: `npx vite preview --port 4312 --strictPort` (em `david-runner`).
- Deploy (só após OK do Bruno): em `/home/user/jogobiblico`: `DR_UPLOAD_TOKEN=[secret removed: re-enter it] bash deploy/vps/publicar.sh`; depois Hostinger `vps_docker_restart` {virtualMachineId:1969277, projectName:"david-runner"}; conferir `https://srv1969277.hstgr.cloud/david-runner/jogar/` = 200.
- Higgsfield: plano Plus, 219,5 créditos, conta em "grace period" (generate_3d recusado: "daily generation limit for your grace period"); custo meshy_v7_image_to_3d = 38 créditos/personagem; media_id da arte do Golias `08ec511e-cd50-48df-83d9-1bc59b8f738f`; tarefa agendada `trig_01R2giq8yHzyQa7ycjF7P8fv` (2026-12-24T13:04Z).
- IDs Drive (arte Google Flow): samuel `1U7kA3tv6FICzE_w9UHLUMjedPu8J6JYH`, jesse `1ZwjgTKkNltUw8SoPpbU7vxjdEWM2nEbb`, saul `1Ry3IzYHTZ-jAN0BdYff3OYUVR8pfmStC`, eliabe `1mY6yL9frmYdnPjRyNnqbViVSYoROj55n`, golias `1VBBlip1o4s0h30rnUBTqoA0_rYa5aeME`.
- Logos (Drive): 1-linha `18_n4xc3cNHNXmJZ6MNHK-J5kO5ZxNPli`, 2-empilhada `1e8KSGKfzCPF84QB9bcsLGpUxitafDVQW`, 3-arco `1JZhUWNr9yUmk4CIsSGB1FkK8etRHUf6l`. Recorte: remover branco ligado à borda (flood fill), sombra vira preto translúcido (rembg abre buracos no branco das letras).
- Pacotes Quaternius CC0 (OpenGameArt, `curl -sL`):
  - `https://opengameart.org/sites/default/files/stylized_nature_megakitstandard.zip` (104088529 bytes, OK)
  - `https://opengameart.org/sites/default/files/medieval_village_megakitstandard.zip` (veio truncado 65 MB; rebaixar com `-C -`)
  - `https://opengameart.org/sites/default/files/universal_animation_librarystandard.zip` (14541205 bytes, OK)
  - `https://opengameart.org/sites/default/files/universal_animation_library_2standard.zip` (10257419 bytes, OK)
  - Animais (Ultimate Animated Animals): Drive `1uJ3N5HfB7jKTseJUNQr3N4YaN0UuEtHk` (quota exceeded no download anônimo).
- Esqueleto do Davi (24 ossos): Hips, Spine02, Spine01, Spine, neck, Head, head_end, headfront, Left/RightShoulder, Left/RightArm, Left/RightForeArm, Left/RightHand, Left/RightUpLeg, Left/RightLeg, Left/RightFoot, Left/RightToeBase; animações atuais: run, jump, idle.
- Esqueleto UAL: Rigify `root`, `DEF-hips`, `DEF-spine.001..003`, `DEF-neck`, `DEF-head`, `DEF-shoulder.L`, `DEF-upper_arm.L`, `DEF-forearm.L`, `DEF-hand.L` … (53 ossos). Arquivos: `Animation Library[Standard]/Godot/AnimationLibrary_Godot_Standard.glb` (46 anims) e `Universal Animation Library 2 [Standard]/Unreal-Godot/UAL2_Standard.glb` (43 anims).
- Animações úteis UAL: Sprint_Loop, Jog_Fwd_Loop, Jump_Start, Jump_Loop, Jump_Land, Roll, Hit_Chest, Dance_Loop, Idle_Loop, Idle_Talking_Loop, Walk_Loop; UAL2: Slide_Start, Slide_Loop, Slide_Exit, OverhandThrow (funda), Yes, Idle_FoldArms_Loop, Hit_Knockback.
- Nature MegaKit glTF: CommonTree_1–5, Pine_1–5, TwistedTree_1–5, DeadTree_1–5, Bush_Common(_Flowers), Rock_Medium_1–3, Pebble_*, RockPath_*, Grass_*, Flower_*, Fern_1, Clover_*, Mushroom_*, Plant_*.
- Blender: `bpy` 5.0.1 instalável com `uv` em venv Python 3.11 (`uv venv -p 3.11 blend; VIRTUAL_ENV=blend uv pip install bpy`); render Cycles CPU (4 núcleos, sem GPU).
- Ideias de nome já enviadas: Heróis da Fé / Faith Heroes (recomendados), Aventuras da Fé, Mundo da Fé, Jornada da Fé, Aventura com Deus, Universo Bíblico, Pequenos Heróis da Fé, Faith Universe, Faith Adventure, God's Adventure, Universe of Faith, Bible Heroes Adventure, Faith Quest, Faith Universo, Universo Faith, Fé Adventure, Adventure da Fé, Universo Kids da Fé, Davi: A Aventura da Fé, Davi e o Gigante, Davi Adventure, Little Davi, Davi Hero.

## 9. People, terms & names
- **People:** Bruno Batista (CEO, decide tudo); Tássia Carvalho (sócia); Vinícius (Marketing/Tecnologia/Comercial).
- **Terms:** "o outro chat"/"Claude doente" = sessão `session_01HxkLZ39qNcojn1KXz9HyzE` (arte Google Flow + navegador; responder com send_message); "foguinho" = botão de poder/carruagem (removido).
- **Names in use:** `src/assets/logo-universo.webp` (logo, troca num arquivo só); `src/assets/heroes/davi.glb`; `src/assets/cast/*.webp`; `src/assets/scene/*.webp` (vale, noite, pastagem, palacio, acampamento); `src/data/cast.ts`; `src/data/stages.ts`; `src/ui/tema-aventura.css`; `src/game/CameraController.ts` (modo `'title'`); `src/game/bosses/GoliasBoss.ts` (aceita `src/assets/bosses/golias.glb` opcional); `src/game/models/glbHero.ts`; `src/game/PlayerController.ts` (`heroReady`); `src/ui/screens/OnboardingScreen.tsx`.
- Fases: davi-1-pastor, davi-2-uncao, davi-3-harpa, davi-4-recado, davi-5-armadura, davi-6-riacho (pedras), davi-golias.

## 10. Work state
| Item | Status | Version / location | Notes |
|---|---|---|---|
| Escopo | só Davi | main | saíram Mundo Aberto, outros heróis, roupas e poderes deles (no histórico até `ea7288c`) |
| 7 fases de Davi | funcionando | main | não publicado no link oficial |
| Abertura em filme | feita | `game/hero/Opening.ts`, `SplashScreen.tsx`, `ui/abertura.css` | Davi desce a trilha, salta e atira a pedra; um toque pula |
| Animações do Davi | feitas | `game/hero/DaviModel.ts` + `davi-anims.json` | malha `davi.glb` intocada |
| Fogo do Céu | refeito | `game/hero/FireEffect.ts` | sem botão na tela: toque duplo ou tecla E |
| Músicas | feitas (23/12), aguardam o ouvido do Bruno | `src/data/music.ts`, `game/MusicPlayer.ts`, `docs/MUSICAS.md` | 10 gravações CC0 sem grave, uma por momento; o app Expo só recebe com `npm run sync-game` (ainda não rodado; o HTML único foi a 16 MB) |
| Cenário, cores, lobby, cadastro | visual novo | `game/scenery/`, `OnboardingScreen.tsx` | Nature MegaKit |
| Ovelhas | feitas (24/12) | `game/models/Sheep.ts`, `assets/bichos/ovelha.glb` | lobby, beira da trilha e obstáculo que atravessa; com fogo/funda ela só se assusta e foge |
| Casas de Belém, tendas e pedras | a fazer | — | ainda feitas em código |
| Logo | provisória (opção 3) | logo-universo.webp | aguardando escolha/nome |
| Golias 3D | feito (24/12), sem créditos | `game/bosses/GoliasModel.ts`, `assets/bosses/golias.glb` | gerado da arte aprovada com TRELLIS no processador (`ferramentas/arte/LEIAME.md`); entrada em close, risada, lança, tontura e queda; tarefa agendada desligada; Bruno ainda não avaliou a versão no jogo |
| Landing | desatualizada | `landing/*.html` | ainda fala do Mundo Aberto e de outros heróis; acertar junto com a publicação |

## 11. Next steps
1. **Next action:** acampamento (tendas e pedras) e casas de Belém com os pacotes gratuitos já baixados.
2. Samuel, Jessé, Saul e Eliabe em 3D pelo mesmo caminho do Golias (sem créditos), se o Bruno quiser.
3. Acertar a landing e a política de privacidade (sem Mundo Aberto).
4. Publicar no link oficial só com OK do Bruno.

## 12. Open questions ⚠️
- Qual logo (1, 2 ou 3) e qual nome final?
- Higgsfield segue em grace period, mas não é mais necessária para personagens 3D (o Golias saiu pelo gerador local).
- Publicar a versão atual antes ou esperar os personagens 3D?

## 13. Re-attach checklist
- Nothing to attach. (Tudo está no repositório ou nos links da seção 8.)

---
<sub>Audit: 13/13 sections · 8 rules · 12 corrections · 40+ data points · secrets removed: yes · generated by active-memory</sub>
