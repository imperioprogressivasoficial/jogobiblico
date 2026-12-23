/**
 * Fases dos heróis: cada herói vive a SUA história num lugar diferente, com começo,
 * desafios no caminho e um final marcante (chefe ou chegada). Pegada: corrida tipo
 * Subway Surfers, velocidade do Sonic e desafios no caminho como no Mario.
 */
export interface StageDef {
  id: string;
  heroId: string;
  title: string;
  reference: string;
  mapId: string;
  /** Metros até o final (chefe ou chegada). */
  length: number;
  boss: 'golias' | 'mar' | 'pedras' | null;
  /** O que a criança precisa fazer (aparece antes de começar). */
  goal: string;
  victory: string;
  verse: string;
  /** Recompensa ao vencer pela primeira vez. */
  coins: number;
  /** Fase ainda em construção (aparece como "em breve"). */
  soon?: boolean;
  /** Trechos da história, narrados ao passar pela distância (m). */
  chapters?: { at: number; title: string; text: string }[];
  /** Jornada (sequência de fases de um herói) e a ordem dentro dela. */
  journey?: string;
  order?: number;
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
    heroId: 'davi',
    journey: 'davi',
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
    heroId: 'davi',
    journey: 'davi',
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
    heroId: 'davi',
    journey: 'davi',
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
    heroId: 'davi',
    journey: 'davi',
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
    heroId: 'davi',
    journey: 'davi',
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
    heroId: 'davi',
    journey: 'davi',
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
    heroId: 'davi',
    journey: 'davi',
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
  {
    id: 'moises-mar',
    heroId: 'moises',
    title: 'A travessia do Mar Vermelho',
    reference: 'Êxodo 14',
    mapId: 'deserto',
    length: 900,
    boss: 'mar',
    goal: 'Deus abriu o mar! Corra pelo meio das paredes de água até chegar à outra margem.',
    victory: 'O povo atravessou o mar em terra seca. Deus abriu um caminho onde não havia caminho!',
    verse: '“O Senhor lutará por vocês; fiquem calmos.” Êxodo 14:14',
    coins: 500,
    chapters: [
      { at: 0, title: 'Fuga do Egito', text: 'O faraó perseguia o povo de Deus. Na frente, o mar. Atrás, os carros do Egito!' },
      { at: 120, title: 'O mar se abre', text: 'Moisés estendeu a mão e Deus abriu o mar com um vento forte. Corra pelo caminho seco!' },
      { at: 500, title: 'Paredes de água', text: 'As águas ficaram como um muro dos dois lados. Continue, falta pouco!' },
      { at: 820, title: 'A outra margem', text: 'O povo chegou do outro lado. Deus abriu um caminho onde não havia caminho!' },
    ],
  },
  { id: 'jose-egito', heroId: 'jose', title: 'José no Egito', reference: 'Gênesis 41', mapId: 'egito', length: 800, boss: null, goal: 'Corra pelo Egito e guarde o trigo para os anos de fome.', victory: 'José salvou muita gente da fome!', verse: '“Deus transformou o mal em bem.” Gênesis 50:20', coins: 400, soon: true },
  { id: 'daniel-leoes', heroId: 'daniel', title: 'Daniel e os leões', reference: 'Daniel 6', mapId: 'babilonia', length: 800, boss: null, goal: 'Atravesse a Babilônia e fique firme na fé.', victory: 'Deus fechou a boca dos leões!', verse: '“O meu Deus enviou o seu anjo e fechou a boca dos leões.” Daniel 6:22', coins: 400, soon: true },
  { id: 'noe-arca', heroId: 'noe', title: 'Noé e a arca', reference: 'Gênesis 6–8', mapId: 'jerusalem', length: 800, boss: null, goal: 'Leve os animais até a arca antes da chuva.', victory: 'Todos entraram na arca!', verse: '“Noé fez tudo como Deus lhe ordenou.” Gênesis 6:22', coins: 400, soon: true },
  { id: 'sansao-forca', heroId: 'sansao', title: 'A força de Sansão', reference: 'Juízes 16', mapId: 'vale', length: 800, boss: null, goal: 'Corra pela terra dos filisteus.', victory: 'Deus deu força a Sansão!', verse: '“Senhor, lembra-te de mim e fortalece-me.” Juízes 16:28', coins: 400, soon: true },
  { id: 'ester-rainha', heroId: 'ester', title: 'Ester, a rainha corajosa', reference: 'Ester 4–5', mapId: 'babilonia', length: 800, boss: null, goal: 'Atravesse o palácio para falar com o rei.', victory: 'Ester salvou o seu povo!', verse: '“Quem sabe você chegou a rainha para um momento como este?” Ester 4:14', coins: 400, soon: true },
  { id: 'rute-campos', heroId: 'rute', title: 'Rute nos campos', reference: 'Rute 2', mapId: 'jerusalem', length: 800, boss: null, goal: 'Junte as espigas nos campos de Belém.', victory: 'Rute foi fiel e Deus cuidou dela!', verse: '“O teu povo será o meu povo, e o teu Deus será o meu Deus.” Rute 1:16', coins: 400, soon: true },
  { id: 'miria-canto', heroId: 'miria', title: 'O canto de Miriã', reference: 'Êxodo 15', mapId: 'deserto', length: 800, boss: null, goal: 'Corra pela praia cantando a vitória.', victory: 'Miriã cantou louvores a Deus!', verse: '“Cantem ao Senhor, pois triunfou gloriosamente.” Êxodo 15:21', coins: 400, soon: true },
];

export const getStage = (id: string): StageDef | undefined => STAGES.find((s) => s.id === id);

/** Próxima fase da mesma jornada (ou undefined no fim). */
export function nextStage(st: StageDef): StageDef | undefined {
  if (!st.journey) return undefined;
  return STAGES.find((s) => s.journey === st.journey && s.order === (st.order ?? 0) + 1);
}

/** Uma fase de jornada só abre depois da anterior. */
export function stageUnlocked(st: StageDef, cleared: string[]): boolean {
  if (!st.journey || (st.order ?? 1) <= 1) return true;
  const prev = STAGES.find((s) => s.journey === st.journey && s.order === (st.order ?? 0) - 1);
  return !prev || cleared.includes(prev.id);
}
