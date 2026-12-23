# Músicas do jogo

Todas as músicas são gravações em **domínio público (CC0 1.0)**: podem ser usadas em produto pago, sem pagar nada e sem citar o autor. Guardamos a origem mesmo assim, para comprovar se alguém perguntar.

| Momento no jogo | Arquivo | Música original | Autor | Origem |
|---|---|---|---|---|
| Abertura e luta com Golias | `golias.mp3` | Heroic Adventure | não informado no arquivo | FreePD.com |
| Lobby e menus | `lobby.mp3` | Medieval: The Bard's Tale | RandomMind | opengameart.org/content/medieval-the-bards-tale |
| Fase 1, O pastor corajoso (e mapa Vale) | `pastor.mp3` | Stunted Adventure | Bryan Teoh | FreePD.com |
| Fase 2, a unção (e mapa Babilônia) | `uncao.mp3` | Medieval: Rejoicing | RandomMind | opengameart.org/content/medieval-rejoicing |
| Fase 3, a caminho do palácio (e mapa Jerusalém) | `palacio.mp3` | Medieval: The Old Tower Inn | RandomMind | opengameart.org/content/medieval-the-old-tower-inn |
| Fase 4, o recado (e mapa Deserto) | `recado.mp3` | Medieval: Minstrel Dance | RandomMind | opengameart.org/content/medieval-minstrel-dance |
| Fase 5, a armadura (e mapa Egito) | `armadura.mp3` | Medieval: Harvest Season | RandomMind | opengameart.org/content/medieval-harvest-season |
| Fase 6, o riacho, e corrida até Golias | `riacho.mp3` | Medieval: Battle | RandomMind | opengameart.org/content/medieval-battle |
| Histórias, quiz, memória e versículo | `historia.mp3` | Magic in the Garden | Rafael Krux | FreePD.com |
| Vitória | `vitoria.mp3` | Medieval: Victory Theme | RandomMind | opengameart.org/content/medieval-victory-theme |

O site FreePD.com saiu do ar; as cópias vieram do espelho `a.ocv.me/pub/stuff/music/freepd`, que guarda o texto da licença ("This music is all licensed CC0 1.0 Universal"). No OpenGameArt, a licença CC0 foi conferida na página de cada música em 23/12/2026.

**Atenção ao postar vídeo do jogo:** domínio público não impede que o robô do YouTube ou do Instagram marque uma música por engano. Se acontecer, conteste usando esta tabela.

## Como foram preparadas

- Corte de grave abaixo de 150 Hz e alívio até 260 Hz, com um pouco mais de brilho.
- Mesmo volume em todas (-18 LUFS); estéreo estreitado para nada sumir no alto-falante do celular.
- Ponto de repetição sem emenda. Os tempos estão em `david-runner/src/data/music.ts`; se trocar um arquivo, troque os tempos junto.
- MP3 de 96 kbps, 32 kHz: 6,6 MB no total, baixados aos poucos.

Quem toca é `src/game/MusicPlayer.ts`; o volume abaixa sozinho quando o narrador fala ou o jogo pausa. Na harpa do rei Saul a música para, porque quem toca é a criança.
