/** As casas dos amigos: quem mora em cada uma, como ela é, o que tem para descobrir e quem convida hoje. É tudo conta feita no aparelho. */
import { AMIGOS, nivel, type Estado } from '../dados';
import { diaDe } from '../esperto';
import { amizade } from '../povo/memoria';

/** Só depois de crescida ela sai para visitar. */
export const VISITA = 7;
/** Corações que um morador da cidade precisa ter por ela para convidar. */
export const CORACOES = 2;
export type Qual = 'a' | 'b' | 'c';
/** `a` fica na cômoda, `b` no chão e `c` na parede. */
export const QUAIS: Qual[] = ['a', 'b', 'c'];
export type Vista = 'campo' | 'mar' | 'cidade' | 'ceu';
/** Como a coisa se mexe quando a criança toca. */
export type Ato = 'pula' | 'balanca' | 'gira' | 'treme';
export interface Casa {
  id: string; nome: string; papel: string; piso: string; vista: Vista;
  /** Cor da cômoda, do tapete (duas) e da cortina. */ cores: [number, number, number, number];
  /** O nome, o jeito de mexer e o som de cada coisa. */ coisas: [string, Ato, string][];
}
const casa = (id: string, nome: string, papel: string, piso: string, vista: Vista, cores: Casa['cores'], ...coisas: Casa['coisas']): Casa => ({ id, nome, papel, piso, vista, cores, coisas });
export const CASAS: Casa[] = [
  casa('ovelha', 'Lãzinha', 'nuvens', 'carpeterosa', 'campo', [0xf3c9cf, 0xfff4e6, 0xe9a7b3, 0xbfe0ee], ['O cesto de lã', 'pula', 'pano1'], ['A roda de fiar', 'treme', 'costura'], ['A colcha', 'balanca', 'pano2']),
  casa('coelho', 'Pulinho', 't_pessego', 'grama', 'campo', [0xf0a35e, 0x9ccf7a, 0xfff4e6, 0xf5b971], ['O vaso de cenouras', 'treme', 'mato1'], ['O pula-pula', 'pula', 'boing'], ['O relógio apressado', 'balanca', 'tique']),
  casa('leao', 'Judá', 'pedra', 'chocolate', 'campo', [0xb0713e, 0xc8544a, 0xf0c25a, 0xc8544a], ['A coroa', 'gira', 'estrelas'], ['O trono', 'pula', 'pmad1'], ['O escudo', 'balanca', 'gloc']),
  casa('jumento', 'Tobias', 'chale', 'tabua', 'ceu', [0x9c6b46, 0xe3bd7f, 0x8fae6a, 0x8fae6a], ['O lampião', 'balanca', 'chave'], ['A carrocinha', 'treme', 'carrinho'], ['A estrela de Belém', 'pula', 'estrelas']),
  casa('teo', 'Téo', 't_sol', 'carpeteazul', 'campo', [0x7fb0dc, 0x6f9c62, 0xf3d47c, 0x7fb0dc], ['O trenzinho', 'treme', 'buzina'], ['A cabana', 'balanca', 'pano1'], ['A pipa', 'balanca', 'sopro']),
  casa('bambu', 'Seu Bambu', 'folhas', 'tatame', 'campo', [0x8a5a34, 0xcfe0a8, 0x7fa858, 0xe9d9a8], ['A fruteira', 'treme', 'pop1'], ['O vaso de bambu', 'balanca', 'folha1'], ['A balança da feira', 'balanca', 'moedas']),
  casa('lili', 'Professora Lili', 'lambri', 'espinha', 'cidade', [0x6fa6a0, 0xf0c869, 0xfff4e6, 0xf0c869], ['O globo', 'gira', 'swish'], ['A estante', 'treme', 'papel'], ['A lousa', 'balanca', 'giz']),
  casa('nuvem', 'Dona Nuvem', 'poa', 'ladrilho', 'cidade', [0xf6e6d2, 0x8fc5b4, 0xfff4e6, 0xe98c86], ['A pilha de roupa', 'pula', 'pano2'], ['A tina de sabão', 'treme', 'bolhas'], ['O varal', 'balanca', 'pano1']),
  casa('bia', 'Bia', 'coracoes', 'carpeterosa', 'campo', [0xfbe3ea, 0xf0a9bd, 0xfff4e6, 0xf0a9bd], ['A caixinha de música', 'gira', 'caixinha'], ['A casa de bonecas', 'pula', 'porta'], ['As bandeirinhas', 'balanca', 'pano1']),
  casa('tonico', 'Seu Tonico', 't_menta', 'lajota', 'campo', [0xb98149, 0x9ccb7a, 0xf4d58a, 0xf4d58a], ['As mudinhas', 'pula', 'mato2'], ['O carrinho de flores', 'treme', 'carrinho'], ['As ferramentas', 'balanca', 'gloc']),
  casa('nino', 'Nino', 'listras', 'mel', 'cidade', [0x6fa6d6, 0xe07a55, 0xf5d58a, 0xe07a55], ['As cartas', 'pula', 'papel'], ['O patinete', 'balanca', 'sineta'], ['O mapa da cidade', 'balanca', 'papel']),
  casa('calma', 'Dona Calma', 't_mato', 'seixos', 'campo', [0xa5774c, 0xe3a7ad, 0xfff4e6, 0xcfe3b4], ['O jardim no pote', 'pula', 'agua1'], ['A rede', 'balanca', 'range1'], ['Os vasos suspensos', 'balanca', 'folha2']),
  casa('luli', 'Luli', 't_rosa', 'granilite', 'mar', [0x8ecfc0, 0xf6d79a, 0xf4a9bb, 0x8ecfc0], ['O castelo de areia', 'pula', 'plof'], ['O guarda-sol', 'gira', 'onda1'], ['O colar de conchas', 'balanca', 'kal']),
  casa('bento', 'Vô Bento', 't_azul', 'mel', 'mar', [0x7a5233, 0x7f8fb5, 0xf3e3c4, 0xf3e3c4], ['O navio na garrafa', 'balanca', 'ondinha'], ['A cadeira de balanço', 'balanca', 'range2'], ['A foto da família', 'balanca', 'toc']),
  casa('rubi', 'Rubi', 'flores', 'marmore', 'cidade', [0xc9a5d8, 0xf2a2b6, 0xfff4e6, 0xc9a5d8], ['A máquina de costura', 'treme', 'costura'], ['O manequim', 'gira', 'pano2'], ['Os carretéis', 'balanca', 'kal']),
  casa('leoncio', 'Professor Leôncio', 'tijolinho', 'cinza', 'cidade', [0x5fa8a0, 0xe8695a, 0xf0c25a, 0x5fa8a0], ['O troféu', 'gira', 'estrelas'], ['O peso', 'pula', 'halter1'], ['As medalhas', 'balanca', 'gloc']),
  casa('tuca', 'Dona Tuca', 't_coral', 'tatame', 'mar', [0xf3d9b0, 0x6fb8c0, 0xfff4e6, 0x6fb8c0], ['O aquário', 'treme', 'bolhas'], ['O coqueiro', 'balanca', 'folha1'], ['O leme', 'gira', 'pmad2']),
  casa('duda', 'Duda', 'escamas', 'tabua', 'mar', [0xfff0d8, 0xe0685a, 0xf5d06a, 0xe0685a], ['O binóculo', 'pula', 'chave'], ['A prancha', 'balanca', 'onda2'], ['A boia', 'gira', 'boing']),
  casa('zeca', 'Zeca', 't_lilas', 'dama', 'cidade', [0xd9654f, 0x6a4a8a, 0xf3d47c, 0xd9654f], ['A pipoqueira', 'treme', 'pop2'], ['O projetor', 'treme', 'tique'], ['O cartaz de cinema', 'balanca', 'papel']),
  casa('flora', 'Flora', 'tijolobranco', 'ladrilho', 'cidade', [0xf6fbf8, 0x8fcbb8, 0xfff4e6, 0x8fcbb8], ['O microscópio', 'pula', 'chave'], ['A régua de altura', 'balanca', 'toc'], ['O coração', 'pula', 'kal']),
  casa('rui', 'Rui', 'metro', 'tijolo', 'cidade', [0x4f86b8, 0xf0b64a, 0x44505a, 0xf0b64a], ['O robozinho', 'treme', 'motor'], ['A poltrona de pneu', 'pula', 'boing'], ['As chaves', 'balanca', 'gloc']),
  casa('iris', 'Comandante Íris', 't_ceu', 'carpeteazul', 'ceu', [0x3f6f96, 0xf2c14e, 0xfff4e6, 0x3f6f96], ['O avião', 'balanca', 'vupt'], ['A mala', 'pula', 'pmad3'], ['O mapa do mundo', 'balanca', 'papel']),
  casa('cosmo', 'Cosmo', 'estrelas', 'cinza', 'ceu', [0x3a3f78, 0x5a62a8, 0xf0964a, 0xf0964a], ['Os planetas', 'gira', 'estrelas'], ['O telescópio', 'balanca', 'chave'], ['A foto da Lua', 'balanca', 'gloc']),
  casa('vera', 'Vera', 'xadrez', 'espinha', 'ceu', [0xc98a5a, 0x8fc4d8, 0xd9654f, 0x8fc4d8], ['As bonecas de encaixar', 'pula', 'pop3'], ['O baú de viagem', 'pula', 'pmad1'], ['Os leques', 'balanca', 'sopro2']),
];
export const casaDe = (id: string): Casa => CASAS.find((c) => c.id === id) ?? CASAS[0];
/** Os quatro amigos do quintal vêm primeiro na lista e não são da cidade. */
export const doQuintal = (id: string): boolean => AMIGOS.some((a) => a.id === id);

/* ---------- o que ajudar ---------- */
export type Ajudinha = 'quadros' | 'livros' | 'padrao' | 'achados' | 'luzinhas' | 'novelo' | 'ninar' | 'janela' | 'pares';
export const AJUDINHAS: Ajudinha[] = ['achados', 'quadros', 'pares', 'luzinhas', 'livros', 'ninar', 'padrao', 'janela', 'novelo'];

/* ---------- o que fica guardado ---------- */
export interface EstadoVisitas { /** Por casa: quantas visitas e o que já descobriu ("ab"). */ c: Record<string, { n: number; o: string }>; dia: string; /** Quem ela visitou hoje. */ hoje: string[] }
export const visitasNovas = (): EstadoVisitas => ({ c: {}, dia: '', hoje: [] });
export function lerVisitas(v: unknown): EstadoVisitas {
  const s = visitasNovas(), q = (v && typeof v === 'object' ? v : {}) as Partial<EstadoVisitas>;
  if (q.c && typeof q.c === 'object') for (const c of CASAS) {
    const x = Object.prototype.hasOwnProperty.call(q.c, c.id) ? (q.c as Record<string, { n?: unknown; o?: unknown }>)[c.id] : null;
    if (x && typeof x === 'object') s.c[c.id] = { n: typeof x.n === 'number' && x.n > 0 ? Math.min(9999, Math.floor(x.n)) : 0, o: QUAIS.filter((k) => typeof x.o === 'string' && x.o.includes(k)).join('') };
  }
  if (typeof q.dia === 'string' && /^\d{4}-\d\d-\d\d$/.test(q.dia)) { s.dia = q.dia; if (Array.isArray(q.hoje)) s.hoje = CASAS.map((c) => c.id).filter((id) => q.hoje!.includes(id)); }
  return s;
}
export const visitaDe = (e: Estado, id: string): { n: number; o: string } => e.visitas.c[id] ?? { n: 0, o: '' };
export const foiHoje = (e: Estado, id: string): boolean => e.visitas.dia === diaDe() && e.visitas.hoje.includes(id);

/* ---------- quem convida ---------- */
export const crescida = (e: Estado): boolean => nivel(e.xp) >= VISITA;
/** Por que ainda não dá para visitar ('' quando dá). */
export function motivo(e: Estado, id: string): string {
  const a = AMIGOS.find((x) => x.id === id);
  if (a) return nivel(e.xp) >= a.nivel ? '' : `Nível ${a.nivel}`;
  return amizade(e.lacos[id]) >= CORACOES ? '' : 'Conversem mais';
}
export const abertas = (e: Estado): Casa[] => (crescida(e) ? CASAS.filter((c) => !motivo(e, c.id)) : []);
/** O convite do dia: vem de quem ela menos visitou, e muda todo dia. */
export function convite(e: Estado, dia = Math.floor(Date.parse(diaDe()) / 864e5)): Casa | null {
  const l = abertas(e); if (!l.length) return null;
  const n = (c: Casa): number => visitaDe(e, c.id).n - (foiHoje(e, c.id) ? 1 : 0), menos = Math.min(...l.map(n)), q = l.filter((c) => n(c) === menos);
  return q[(dia * 7) % q.length];
}
/** Guarda a visita e devolve o que ela tem de novo. */
export function visitou(e: Estado, id: string, achou: string): { primeira: boolean; completou: boolean } {
  const d = diaDe(), v = e.visitas, c = (v.c[id] ??= { n: 0, o: '' }), antes = c.o.length;
  if (v.dia !== d) { v.dia = d; v.hoje = []; }
  if (!v.hoje.includes(id)) v.hoje.push(id);
  c.n++; c.o = QUAIS.filter((k) => c.o.includes(k) || achou.includes(k)).join('');
  return { primeira: c.n === 1, completou: antes < 3 && c.o.length === 3 };
}
