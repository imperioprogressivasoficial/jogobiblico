/** Os temas das festas de aniversário. Sem importar nada: o catálogo de roupas precisa deles logo que o jogo abre. */
/** Cada tema: as cores (fundo, três de balão, pano da mesa), o chapéu da lojinha e os modelos que enfeitam (coleção e número do Caderno de descobertas). */
export interface Tema { id: string; nome: string; cores: [fundo: number, a: number, b: number, c: number, pano: number]; chapeu: [string, string, string, string]; /** O do painel, o do bolo e os do chão. */ l: [string, number][] }
export const TEMAS: Tema[] = [
  { id: 'jardim', nome: 'Jardim encantado', cores: [0xbfe6a0, 0xf27ab0, 0xffd23c, 0x8fd16a, 0xfff2f6], chapeu: ['verde', 'rosa', 'amarelo', 'bolinhas'], l: [['bor', 1], ['flo', 2], ['ins', 0], ['flo', 0]] },
  { id: 'mar', nome: 'Fundo do mar', cores: [0x8fd8ee, 0x3f9fe0, 0xff9a5c, 0x5fd0c0, 0xeafaff], chapeu: ['azul', 'branco', 'laranja', 'listras'], l: [['pei', 0], ['con', 9], ['fun', 9], ['fun', 0]] },
  { id: 'espaco', nome: 'Viagem ao espaço', cores: [0x39407c, 0x8a6ae0, 0xffc93c, 0x4fb0f0, 0xdfe2ff], chapeu: ['marinho', 'amarelo', 'branco', 'estrelas'], l: [['ast', 7], ['ast', 11], ['esp', 0], ['esp', 4]] },
  { id: 'dino', nome: 'Terra dos dinos', cores: [0xf6dca0, 0x6fbf5a, 0xf58a3c, 0xc8a05a, 0xf6ffe6], chapeu: ['verde', 'laranja', 'amarelo', 'zigue'], l: [['din', 1], ['din', 18], ['din', 0], ['din', 3]] },
  { id: 'circo', nome: 'Circo alegre', cores: [0xffe9a8, 0xe8483c, 0xffc42c, 0x3f8fe0, 0xffffff], chapeu: ['vermelho', 'amarelo', 'branco', 'listras'], l: [['cir', 0], ['cir', 14], ['cir', 8], ['cir', 6]] },
  { id: 'arca', nome: 'Arca de Noé', cores: [0xbfe8ff, 0xf0605a, 0xffd23c, 0x5fb8f0, 0xfff7e0], chapeu: ['azul', 'amarelo', 'vermelho', 'listras'], l: [['bib', 0], ['ani', 0], ['bar', 7], ['ani', 5]] },
  { id: 'doce', nome: 'Terra dos doces', cores: [0xffd0e2, 0xff7fb0, 0x8fd8f0, 0xfff0a0, 0xffffff], chapeu: ['rosa', 'branco', 'azul', 'confete'], l: [['doc', 17], ['doc', 0], ['doc', 18], ['doc', 9]] },
  { id: 'safari', nome: 'Safári', cores: [0xffe0a0, 0xe8a03c, 0x7fb85a, 0xc86a3c, 0xfff6dc], chapeu: ['laranja', 'verde', 'creme', 'bolinhas'], l: [['sav', 10], ['sav', 6], ['sav', 1], ['sav', 0]] },
  { id: 'musica', nome: 'Festa da música', cores: [0xe2d0ff, 0xf0609a, 0x5fc8e8, 0xffc42c, 0xffffff], chapeu: ['roxo', 'rosa', 'amarelo', 'estrelas'], l: [['mus', 5], ['mus', 7], ['mus', 0], ['mus', 12]] },
  { id: 'carros', nome: 'Pista de corrida', cores: [0xcfe0ea, 0xe8403c, 0x3f7fe0, 0xffd23c, 0xffffff], chapeu: ['vermelho', 'branco', 'preto', 'xadrez'], l: [['vei', 16], ['tes', 12], ['vei', 0], ['vei', 9]] },
  { id: 'arraial', nome: 'Arraial', cores: [0xffd08a, 0xe8503c, 0x3fa85a, 0xffd23c, 0xfff0d0], chapeu: ['amarelo', 'vermelho', 'verde', 'xadrez'], l: [['fes', 7], ['ver', 2], ['fes', 6], ['jog', 19]] },
  { id: 'aves', nome: 'Passarinhos do Brasil', cores: [0xc8f0c0, 0x2f8fe0, 0xf5503c, 0xffd23c, 0xf4fff0], chapeu: ['verde', 'amarelo', 'azul', 'bolinhas'], l: [['pas', 2], ['pas', 3], ['pas', 0], ['pas', 9]] },
];
export const temaDe = (id: string): Tema => TEMAS.find((t) => t.id === id) ?? TEMAS[0];
export const chapeuDe = (id: string): string => `niver_${id}`;
