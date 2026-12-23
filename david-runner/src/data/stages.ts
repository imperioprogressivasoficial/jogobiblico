/** As fases da aventura de Davi (1 Samuel 16–17): corrida com história no caminho e um final marcante. */
export interface StageDef {
  id: string;
  title: string;
  reference: string;
  mapId: string;
  /** Metros até o final (chefe ou chegada). */
  length: number;
  boss: 'golias' | 'pedras' | null;
  /** O que a criança precisa fazer (aparece antes de começar). */
  goal: string;
  victory: string;
  verse: string;
  /** Recompensa ao vencer pela primeira vez. */
  coins: number;
  /** Trechos da história, narrados ao passar pela distância (m). */
  chapters?: { at: number; title: string; text: string }[];
  /** Ordem na jornada. */
  order: number;
  /** Paradas: o herói para de correr e conversa com alguém da história. */
  stops?: StageStop[];
  /** Desafio final que não é luta (ex.: tocar harpa para o rei Saul). */
  finale?: 'harpa';
  /** Personagem que aparece no mapa da jornada. */
  cast?: 'davi' | 'golias' | 'samuel' | 'jesse' | 'saul' | 'eliabe';
}

export interface StageStop {
  at: number;
  speaker: string;
  /** Arte do personagem que fala (data/cast.ts). */
  cast?: 'davi' | 'golias' | 'samuel' | 'jesse' | 'saul' | 'eliabe';
  /** Cor do círculo com a inicial de quem fala. */
  color: string;
  lines: string[];
  /** Pergunta com escolha (ensina a lição da história). */
  choice?: { question: string; options: string[]; answer: number; right: string; wrong: string };
}

export const STAGES: StageDef[] = [
  // ---------------------------------------------------------------- Jornada de Davi (1 Samuel 16–17), na ordem da história
  {
    id: 'davi-1-pastor',
    cast: 'davi',
    order: 1,
    title: 'O pastor corajoso',
    reference: '1 Samuel 17:34-36',
    mapId: 'vale',
    length: 420,
    boss: null,
    goal: 'Corra pelos campos cuidando das ovelhas do seu pai. Cuidado: há um leão e um urso por perto!',
    victory: 'Com a ajuda de Deus, Davi salvou as ovelhas do leão e do urso!',
    verse: '“O Senhor me livrou das garras do leão e das garras do urso.” 1 Samuel 17:37',
    coins: 250,
    chapters: [
      { at: 0, title: 'Nos campos de Belém', text: 'Davi era o filho mais novo de Jessé e cuidava das ovelhas do pai.' },
      { at: 280, title: 'O urso', text: 'Outro dia veio um urso! E Deus ajudou Davi de novo.' },
    ],
    stops: [
      {
        at: 150,
        speaker: 'Narrador',
        color: '#c98a2e',
        lines: ['Um leão apareceu e pegou um cordeirinho do rebanho!'],
        choice: { question: 'O que Davi fez?', options: ['Fugiu com medo', 'Foi atrás do leão e salvou o cordeiro', 'Deixou o cordeiro para lá'], answer: 1, right: 'Isso! Davi confiou em Deus e salvou o cordeiro.', wrong: 'Não! Davi foi corajoso: correu atrás do leão e salvou o cordeiro.' },
      },
    ],
  },
  {
    id: 'davi-2-uncao',
    cast: 'samuel',
    order: 2,
    title: 'O pastor escolhido',
    reference: '1 Samuel 16:1-13',
    mapId: 'vale',
    length: 420,
    boss: null,
    goal: 'O profeta Samuel chegou a Belém! Corra até a casa de Jessé.',
    victory: 'Deus escolheu Davi! Deus não olha a aparência, olha o coração.',
    verse: '“O homem vê a aparência, mas o Senhor vê o coração.” 1 Samuel 16:7',
    coins: 250,
    chapters: [
      { at: 0, title: 'Samuel em Belém', text: 'Deus mandou o profeta Samuel à casa de Jessé para ungir um novo rei.' },
      { at: 260, title: 'Um recado urgente', text: 'Chamaram Davi: o profeta Samuel queria ver todos os filhos de Jessé!' },
    ],
    stops: [
      {
        at: 330,
        speaker: 'Samuel, o profeta', cast: 'samuel',
        color: '#6c7bff',
        lines: ['Davi! Deus me mandou aqui. Seus irmãos são altos e fortes, mas Deus não escolheu nenhum deles.', 'O Senhor escolheu você, Davi, para ser rei de Israel um dia!'],
        choice: { question: 'Por que Deus escolheu Davi?', options: ['Porque ele era o mais alto', 'Porque Deus olha o coração', 'Porque ele era o mais velho'], answer: 1, right: 'Isso! Deus olha o coração.', wrong: 'Não foi isso. Deus olha o coração, não a aparência.' },
      },
    ],
  },
  {
    id: 'davi-3-harpa',
    cast: 'saul',
    order: 3,
    title: 'O harpista do rei',
    reference: '1 Samuel 16:14-23',
    mapId: 'jerusalem',
    length: 450,
    boss: null,
    finale: 'harpa',
    goal: 'O rei Saul está triste e agitado. Corra até o palácio e toque a harpa para acalmá-lo!',
    victory: 'A música de Davi acalmou o rei Saul.',
    verse: '“Davi pegava a harpa e tocava, e Saul sentia alívio.” 1 Samuel 16:23',
    coins: 250,
    chapters: [
      { at: 0, title: 'A caminho do palácio', text: 'Os servos do rei procuravam alguém que tocasse bem a harpa. Falaram de Davi!' },
      { at: 300, title: 'O palácio do rei', text: 'Davi chegou ao palácio com a sua harpa.' },
    ],
    stops: [
      { at: 380, speaker: 'Rei Saul', cast: 'saul', color: '#c0392b', lines: ['Estou tão agitado... Dizem que você toca muito bem, menino.', 'Toque para mim, Davi.'] },
    ],
  },
  {
    id: 'davi-4-recado',
    cast: 'jesse',
    order: 4,
    title: 'O recado de Jessé',
    reference: '1 Samuel 17:12-22',
    mapId: 'vale',
    length: 520,
    boss: null,
    goal: 'Leve os pães e os queijos até o acampamento onde estão os seus irmãos.',
    victory: 'Davi chegou ao acampamento e ouviu falar do gigante Golias...',
    verse: '“Davi se levantou cedo e partiu, como Jessé tinha mandado.” 1 Samuel 17:20',
    coins: 250,
    chapters: [{ at: 0, title: 'O pedido do pai', text: 'Os irmãos de Davi estavam no exército, lutando contra os filisteus.' }],
    stops: [
      { at: 40, speaker: 'Jessé, o pai', cast: 'jesse', color: '#8a6a3a', lines: ['Davi, meu filho, leve estes pães e queijos para os seus irmãos.', 'Veja se eles estão bem e volte com notícias!'] },
      { at: 440, speaker: 'Eliabe, o irmão', cast: 'eliabe', color: '#2e7d32', lines: ['Davi?! O que você está fazendo aqui? Quem ficou com as ovelhas?', 'Você só veio ver a batalha!'], choice: { question: 'Como Davi deve responder ao irmão?', options: ['Brigar com ele', 'Responder com calma e seguir', 'Voltar chorando para casa'], answer: 1, right: 'Muito bem! Davi respondeu com calma.', wrong: 'Davi não fez isso: ele respondeu com calma e seguiu em frente.' } },
    ],
  },
  {
    id: 'davi-5-armadura',
    cast: 'eliabe',
    order: 5,
    title: 'Coragem no acampamento',
    reference: '1 Samuel 17:23-40',
    mapId: 'vale',
    length: 520,
    boss: null,
    goal: 'Atravesse o acampamento de Israel. Todos têm medo do gigante, mas Davi confia em Deus!',
    victory: 'Davi escolheu confiar em Deus, e não na armadura.',
    verse: '“O Senhor, que me livrou do leão e do urso, me livrará do filisteu.” 1 Samuel 17:37',
    coins: 300,
    chapters: [
      { at: 0, title: 'O acampamento de Israel', text: 'Todo dia o gigante Golias desafiava o exército, e os soldados tremiam de medo.' },
      { at: 330, title: 'A tenda do rei', text: 'Davi foi falar com o rei Saul.' },
    ],
    stops: [
      { at: 120, speaker: 'Soldado de Israel', color: '#546e7a', lines: ['Você viu aquele gigante? Ninguém tem coragem de lutar com ele!'] },
      {
        at: 420,
        speaker: 'Rei Saul', cast: 'saul',
        color: '#c0392b',
        lines: ['Você é só um menino, Davi! Golias é guerreiro desde jovem.', 'Pelo menos use a minha armadura e a minha espada.'],
        choice: { question: 'O que Davi escolheu levar?', options: ['A armadura pesada do rei', 'O cajado, a funda e a confiança em Deus', 'Nada, e fugiu'], answer: 1, right: 'Isso! Davi confiou em Deus.', wrong: 'A armadura era pesada demais. Davi levou a funda e confiou em Deus.' },
      },
    ],
  },
  {
    id: 'davi-6-riacho',
    cast: 'davi',
    order: 6,
    title: 'As cinco pedras',
    reference: '1 Samuel 17:40',
    mapId: 'vale',
    length: 380,
    boss: 'pedras',
    goal: 'Corra até o riacho e pegue 5 pedras lisas para a funda!',
    victory: 'Davi guardou as cinco pedras no alforje. Agora é hora de enfrentar o gigante!',
    verse: '“Escolheu cinco pedras lisas do riacho e as pôs no alforje.” 1 Samuel 17:40',
    coins: 300,
    chapters: [{ at: 0, title: 'O riacho', text: 'Davi pegou o seu cajado, a funda, e foi até o riacho.' }],
  },
  {
    id: 'davi-golias',
    cast: 'golias',
    order: 7,
    title: 'Davi e o gigante',
    reference: '1 Samuel 17:40-51',
    mapId: 'vale',
    length: 520,
    boss: 'golias',
    goal: 'Enfrente Golias: desvie das lanças, junte 5 pedras e toque em ATIRAR!',
    victory: 'Davi venceu o gigante! Não foi pela força dele, mas pela força de Deus.',
    verse: '“Você vem contra mim com espada, mas eu vou contra você em nome do Senhor.” 1 Samuel 17:45',
    coins: 500,
    chapters: [
      { at: 0, title: 'Diante do gigante', text: 'Com a funda e as cinco pedras, Davi desceu ao Vale de Elá.' },
      { at: 380, title: 'O Vale de Elá', text: 'Lá está o gigante! Davi correu ao encontro dele, em nome do Senhor.' },
    ],
    stops: [
      { at: 460, speaker: 'Golias', cast: 'golias', color: '#7a5a34', lines: ['Você vem contra mim com pedaços de pau, menino?!'] },
    ],
  },
];

export const getStage = (id: string): StageDef | undefined => STAGES.find((s) => s.id === id);

/** Próxima fase (ou undefined no fim). */
export const nextStage = (st: StageDef): StageDef | undefined => STAGES.find((s) => s.order === st.order + 1);

/** Uma fase só abre depois da anterior. */
export function stageUnlocked(st: StageDef, cleared: string[]): boolean {
  const prev = STAGES.find((s) => s.order === st.order - 1);
  return !prev || cleared.includes(prev.id);
}
