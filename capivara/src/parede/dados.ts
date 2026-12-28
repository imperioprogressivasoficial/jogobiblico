/** As medalhas de desbloqueio: vinte jeitos de crescer, cada um de bronze, prata e ouro. A conta sai do que o salvo já guarda. */
import type { Estado } from '../dados';
import { total } from '../descobertas/plano';
import { PAGO } from '../missoes/guarda';

export interface Medalha { id: string; nome: string; /** O que fazer, em poucas palavras. */ como: string; /** O desenho do meio (missoes/coisas.ts). */ coisa: string; cor: number; fita: number; metas: [bronze: number, prata: number, ouro: number]; vale(e: Estado): number }
export const METAIS = ['bronze', 'prata', 'ouro'] as const;
export const PREMIO: [xp: number, moedas: number][] = [[5, 8], [12, 40], [30, 150]];
const soma = (o: Record<string, number>): number => Object.values(o).reduce((a, x) => a + x, 0);

/** Na ordem da parede: cinco por fileira, as mais fáceis em cima. */
export const MEDALHAS: Medalha[] = [
  { id: 'amigo', nome: 'Bom amigo', como: 'Resolver problemas dos amigos', coisa: 'coracao', cor: 0xfbe3e0, fita: 0xe2574c, metas: [3, 15, 40], vale: (e) => e.ajudou.length },
  { id: 'estudo', nome: 'Cabeça boa', como: 'Acertar perguntas na escola', coisa: 'livro', cor: 0xd9ecf8, fita: 0x4f9fdc, metas: [20, 100, 400], vale: (e) => e.acertos },
  { id: 'craque', nome: 'Craque', como: 'Ganhar três estrelas nos joguinhos', coisa: 'trofeu', cor: 0xe5dcf7, fita: 0x8a5cc9, metas: [5, 25, 80], vale: (e) => Object.values(e.jogos).reduce((a, f) => a + f.e.flat().filter((x) => x >= 3).length, 0) },
  { id: 'dia', nome: 'Todo dia', como: 'Cumprir as missões do dia', coisa: 'relogio', cor: 0xffeec2, fita: 0xf0964a, metas: [10, 60, 200], vale: (e) => e.estrelas },
  { id: 'bicho', nome: 'Amigo dos bichos', como: 'Fazer carinho nos bichos', coisa: 'gatinho', cor: 0xdff1cf, fita: 0x6fae4e, metas: [10, 60, 250], vale: (e) => soma(e.carinhos) },

  { id: 'limpa', nome: 'Casa brilhando', como: 'Deixar a casa toda limpa', coisa: 'cristal', cor: 0xd6f1f1, fita: 0x3fa7a0, metas: [3, 20, 80], vale: (e) => e.cuida.brilhou },
  { id: 'calma', nome: 'Calma no coração', como: 'Cuidar dos sentimentos', coisa: 'arcoiris', cor: 0xe3f0fb, fita: 0xf29ab6, metas: [5, 25, 80], vale: (e) => soma(e.sentiu) },
  { id: 'fe', nome: 'Coração de fé', como: 'Ouvir histórias da Bíblia', coisa: 'arca', cor: 0xfdf0cf, fita: 0x9a6fc4, metas: [3, 8, 15], vale: (e) => e.fe.ouviu.length },
  { id: 'olho', nome: 'Olho esperto', como: 'Achar descobertas escondidas', coisa: 'telescopio', cor: 0xdfe3f8, fita: 0x5b6fc4, metas: [10, 100, 500], vale: (e) => e.surpresas.length + total(e.caderno) },
  { id: 'estilo', nome: 'Muito estilo', como: 'Juntar roupas no armário', coisa: 'vestido', cor: 0xfbe0ec, fita: 0xe0709e, metas: [10, 40, 100], vale: (e) => e.tem.length },

  { id: 'heroi', nome: 'Grande missão', como: 'Terminar as missões grandes', coisa: 'escudo', cor: 0xe3e8ee, fita: 0xc94b4b, metas: [2, 15, 50], vale: (e) => Object.values(e.grandes).filter((x) => x === PAGO).length },
  { id: 'horta', nome: 'Mãos na terra', como: 'Colher na hortinha', coisa: 'regador', cor: 0xe2f2d2, fita: 0x8a5a35, metas: [10, 60, 250], vale: (e) => soma(e.horta.colheu) },
  { id: 'sonho', nome: 'Grandes sonhos', como: 'Vencer mundos dos sonhos', coisa: 'coroa', cor: 0xdcd8f6, fita: 0x4c4a9c, metas: [2, 6, 12], vale: (e) => Object.keys(e.sonhos).length },
  { id: 'nota', nome: 'Nota dez', como: 'Fazer aulas com três estrelas', coisa: 'estrela', cor: 0xfff1c4, fita: 0x4f9fdc, metas: [5, 30, 100], vale: (e) => Object.values(e.aulas).filter((x) => x >= 3).length },
  { id: 'fruto', nome: 'Fruto do bem', como: 'Encher a cesta da árvore', coisa: 'maca', cor: 0xe6f3d5, fita: 0xd9483b, metas: [1, 4, 12], vale: (e) => e.fe.cestas },

  { id: 'vizinho', nome: 'Boa vizinhança', como: 'Viver a história de um morador até o fim', coisa: 'carta', cor: 0xfde9d5, fita: 0x3f9c86, metas: [1, 4, 10], vale: (e) => Object.values(e.lacos).filter((l) => l.f).length },
  { id: 'venda', nome: 'Minha barraca', como: 'Atender fregueses', coisa: 'cofre', cor: 0xffe7cf, fita: 0xe2574c, metas: [10, 60, 300], vale: (e) => e.barraca.n },
  { id: 'ouvido', nome: 'Ouvido de ouro', como: 'Descobrir o país das músicas do rádio', coisa: 'radio', cor: 0xe0f0e4, fita: 0xb5653c, metas: [2, 4, 7], vale: (e) => e.radio.sabe.length },
  { id: 'mundo', nome: 'Volta ao mundo', como: 'Viajar de avião e de foguete', coisa: 'globo', cor: 0xd8eef9, fita: 0x2f7fb8, metas: [1, 3, 7], vale: (e) => e.passaporte.length },
  { id: 'obra', nome: 'Obra pronta', como: 'Construir e vender casas', coisa: 'tijolo', cor: 0xf6e3cf, fita: 0xd9921a, metas: [1, 5, 15], vale: (e) => e.casas.vendeu },
];
/** 0 nenhuma, 1 bronze, 2 prata, 3 ouro. */
export const degrau = (e: Estado, m: Medalha): number => { const v = m.vale(e); return m.metas.filter((x) => v >= x).length; };
/** O que já está pendurado na parede. A chave `_` marca um salvo de antes das medalhas: as que ela já merecia chegam todas juntas. */
export type EstadoMedalhas = Record<string, number>;
export function lerMedalhas(v: unknown): EstadoMedalhas {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { _: 1 };
  const r: EstadoMedalhas = {}, s = v as Record<string, unknown>;
  if (s._ === 1) r._ = 1;
  for (const m of MEDALHAS) { const n = s[m.id]; if (Object.hasOwn(s, m.id) && Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 3) r[m.id] = n as number; }
  return r;
}
export const pendentes = (e: Estado): Medalha[] => MEDALHAS.filter((m) => degrau(e, m) > (e.medalhas[m.id] ?? 0));
