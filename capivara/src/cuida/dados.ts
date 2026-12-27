/** A casa suja com o uso: cada refeição, banho e brincadeira deixa uma coisinha fora do lugar. Aqui ficam só as regras, sem tela nem 3D. */
export type Comodo = 'cozinha' | 'banho' | 'quarto';
export const COMODOS: Comodo[] = ['cozinha', 'banho', 'quarto'];
/** Quantos cantos cada cômodo tem para sujar. Cheio, chega a visita (o ratinho ou as bactérias). */
export const CANTOS: Record<Comodo, number> = { cozinha: 6, banho: 6, quarto: 7 };
export interface EstadoCuida { /** Os cantos sujos agora, na ordem em que sujaram. */ sujo: Record<Comodo, number[]>; /** Quantas vezes ela já ajudou o ratinho e lavou as bactérias. */ rato: number; germes: number; /** Vezes que um cômodo ficou brilhando. */ brilhou: number }
export const cuidaNova = (): EstadoCuida => ({ sujo: { cozinha: [], banho: [], quarto: [] }, rato: 0, germes: 0, brilhou: 0 });
/** Antes deste nível a casa se cuida sozinha: a criança ainda está aprendendo o básico. */
export const NIVEL_CUIDA = 2;
const conta = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(9999, Math.max(0, Math.floor(v))) : 0);
export function lerCuida(v: unknown): EstadoCuida {
  const s = (v && typeof v === 'object' ? v : {}) as Partial<EstadoCuida>, u = (s.sujo && typeof s.sujo === 'object' ? s.sujo : {}) as Partial<Record<Comodo, unknown>>, r = cuidaNova();
  for (const c of COMODOS) if (Array.isArray(u[c])) r.sujo[c] = [...new Set(u[c] as unknown[])].filter((n): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < CANTOS[c]);
  r.rato = conta(s.rato); r.germes = conta(s.germes); r.brilhou = conta(s.brilhou);
  return r;
}
/** O que aconteceu e quanto sujou: [cômodo, cantos]. */
export function suja(id: string): [Comodo, number] | null {
  if (id.startsWith('come_') && id !== 'come_mamadeira') return ['cozinha', 1];
  if (id === 'limpou') return ['banho', 2];
  if (id === 'escovou') return ['banho', 1];
  if (id === 'dormiu' || id === 'vestiu' || id.startsWith('brinquedo_')) return ['quarto', 1];
  return null;
}
/** Suja mais `n` cantos livres; devolve os que sujaram agora. A ordem muda de um dia para o outro. */
export function mais(e: EstadoCuida, c: Comodo, n: number, sorte: () => number = Math.random): number[] {
  const novos: number[] = [];
  for (let i = 0; i < n; i++) {
    const livres = Array.from({ length: CANTOS[c] }, (_, k) => k).filter((k) => !e.sujo[c].includes(k));
    if (!livres.length) break;
    const k = livres[Math.floor(sorte() * livres.length) % livres.length];
    e.sujo[c].push(k); novos.push(k);
  }
  return novos;
}
export const cheio = (e: EstadoCuida, c: Comodo): boolean => e.sujo[c].length >= CANTOS[c];
export const limpa = (e: EstadoCuida, c: Comodo, k: number): boolean => { e.sujo[c] = e.sujo[c].filter((x) => x !== k); return !e.sujo[c].length; };

/* ---------- o jogo do ratinho: cada resto na sua lixeira, e o caminho dos queijos ---------- */
export type Lixo = 'resto' | 'papel' | 'plastico' | 'vidro' | 'metal';
/** As cores da coleta seletiva no Brasil. */
export const LIXEIRAS: Record<Lixo, { nome: string; cor: number }> = {
  resto: { nome: 'Restos', cor: 0x8a5a34 }, papel: { nome: 'Papel', cor: 0x2f7fd0 }, plastico: { nome: 'Plástico', cor: 0xd8413a }, vidro: { nome: 'Vidro', cor: 0x3f9e4d }, metal: { nome: 'Metal', cor: 0xf0bd35 },
};
export const COISAS: Record<string, Lixo> = { casca: 'resto', maca: 'resto', caixa: 'papel', bola: 'papel', garrafa: 'plastico', copo: 'plastico', pote: 'vidro', frasco: 'vidro', lata: 'metal', tampa: 'metal' };
/** Quais lixeiras e quantas coisas, pela idade (4 a 6, 7 a 9, 10 a 12). */
export const SEPARA: { lixeiras: Lixo[]; coisas: number }[] = [{ lixeiras: ['resto', 'papel'], coisas: 5 }, { lixeiras: ['resto', 'papel', 'plastico'], coisas: 7 }, { lixeiras: ['resto', 'papel', 'plastico', 'vidro', 'metal'], coisas: 9 }];
export function sorteiaCoisas(idade: 0 | 1 | 2, sorte: () => number = Math.random): string[] {
  const { lixeiras, coisas } = SEPARA[idade], pode = Object.keys(COISAS).filter((c) => lixeiras.includes(COISAS[c]));
  const l = lixeiras.map((x) => { const q = pode.filter((c) => COISAS[c] === x); return q[Math.floor(sorte() * q.length) % q.length]; }); // cada lixeira recebe pelo menos uma
  while (l.length < coisas) { const c = pode[Math.floor(sorte() * pode.length) % pode.length]; if (c !== l[l.length - 1] || pode.length < 2) l.push(c); }
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
/** O caminho dos queijos: a conta que a criança segue, na ordem, e os números que só confundem. */
export function caminho(idade: 0 | 1 | 2, sorte: () => number = Math.random): { passo: number; certos: number[]; outros: number[] } {
  if (!idade) return { passo: 1, certos: [1, 2, 3, 4, 5], outros: [] };
  const passo = idade === 1 ? [2, 5, 10][Math.floor(sorte() * 3) % 3] : [3, 4, 6, 7][Math.floor(sorte() * 4) % 4], n = idade === 1 ? 5 : 6;
  const certos = Array.from({ length: n }, (_, i) => passo * (i + 1)), outros: number[] = [];
  for (let k = 0; outros.length < (idade === 1 ? 2 : 3) && k < 99; k++) { const x = 1 + Math.floor(sorte() * passo * n); if (x % passo && !outros.includes(x)) outros.push(x); }
  return { passo, certos, outros };
}

/* ---------- o mundo das bactérias ---------- */
/** Ondas de bactérias: quantas sujas, quantas do bem e a velocidade com que descem (metros por segundo). */
export const ONDAS: { sujas: number; boas: number; desce: number }[][] = [
  [{ sujas: 4, boas: 0, desce: 0.2 }, { sujas: 5, boas: 1, desce: 0.24 }],
  [{ sujas: 5, boas: 1, desce: 0.28 }, { sujas: 7, boas: 2, desce: 0.33 }, { sujas: 8, boas: 2, desce: 0.37 }],
  [{ sujas: 6, boas: 2, desce: 0.34 }, { sujas: 8, boas: 3, desce: 0.41 }, { sujas: 10, boas: 3, desce: 0.47 }],
];
/** Lavar a mão de verdade leva uns 20 segundos: no fim a criança esfrega, e o relógio só anda enquanto ela esfrega. */
export const ESFREGA = [9, 12, 15];
