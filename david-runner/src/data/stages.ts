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
  boss: 'golias' | 'mar' | null;
  /** O que a criança precisa fazer (aparece antes de começar). */
  goal: string;
  victory: string;
  verse: string;
  /** Recompensa ao vencer pela primeira vez. */
  coins: number;
  /** Fase ainda em construção (aparece como "em breve"). */
  soon?: boolean;
}

export const STAGES: StageDef[] = [
  {
    id: 'davi-golias',
    heroId: 'davi',
    title: 'Davi e o gigante',
    reference: '1 Samuel 17',
    mapId: 'vale',
    length: 650,
    boss: 'golias',
    goal: 'Corra pelo Vale de Elá até o acampamento. No final, desvie das lanças, junte 5 pedras lisas e enfrente Golias!',
    victory: 'Davi venceu o gigante! Não foi pela força dele, mas pela força de Deus.',
    verse: '“Você vem contra mim com espada, mas eu vou contra você em nome do Senhor.” 1 Samuel 17:45',
    coins: 500,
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
