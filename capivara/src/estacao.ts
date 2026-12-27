/**
 * O céu do jogo: a hora do relógio dela pinta o dia, o pôr do sol e a noite, e cada pedaço do dia tem o seu tempo.
 *
 * As estações passam de quatro em quatro dias dela (primavera, verão, outono, inverno). O tempo é sorteado pelo dia, então sair e voltar
 * não muda a chuva. Os dois primeiros dias são sempre bonitos, para a criança aprender a jogar.
 */
import * as THREE from 'three';
import type { Estado } from './dados';
import type { Luz } from './festas/ceu';
import { horas, parte } from './relogio';

export type Estacao = 'primavera' | 'verao' | 'outono' | 'inverno';
export type Tempo = 'limpo' | 'sol' | 'nublado' | 'chuva' | 'neve';
export interface Agora { h: number; tempo: Tempo; estacao: Estacao; /** A chuva acabou de passar: arco-íris no céu. */ arco: boolean; noite: boolean }
export const ESTACOES: Estacao[] = ['primavera', 'verao', 'outono', 'inverno'];
export const NOME_TEMPO: Record<Tempo, string> = { limpo: 'Dia bonito', sol: 'Sol forte', nublado: 'Nublado', chuva: 'Chuva', neve: 'Neve' };
const DIAS = 4;
/** [até onde vai o sorteio, tempo], por estação e pedaço do dia. */
const CHANCE: Record<Estacao, { dia: [number, Tempo][]; tarde: [number, Tempo][] }> = {
  primavera: { dia: [[0.2, 'chuva'], [0.4, 'nublado']], tarde: [[0.3, 'chuva'], [0.45, 'nublado'], [0.6, 'sol']] },
  verao: { dia: [[0.5, 'sol']], tarde: [[0.6, 'sol'], [0.78, 'chuva']] },
  outono: { dia: [[0.25, 'chuva'], [0.6, 'nublado']], tarde: [[0.35, 'chuva'], [0.7, 'nublado']] },
  inverno: { dia: [[0.6, 'neve'], [0.8, 'nublado']], tarde: [[0.6, 'neve'], [0.75, 'nublado']] },
};
type E = Pick<Estado, 'rel'>;
/** Sempre o mesmo número para o mesmo dia e pedaço do dia. */
const sorte = (d: number, p: number): number => { const v = Math.sin(d * 127.1 + p * 311.7) * 43758.5453; return v - Math.floor(v); };
export const estacao = (d: number): Estacao => ESTACOES[Math.floor((Math.max(1, d) - 1) / DIAS) % 4];
function sorteia(d: number, p: 0 | 1 | 2): Tempo {
  if (d < 3) return 'limpo';
  if (d === 3) return p === 1 ? 'chuva' : 'limpo'; // a primeira chuva chega na tarde do terceiro dia, com arco-íris depois
  const e = estacao(d), l = CHANCE[e][p ? 'tarde' : 'dia'], k = sorte(d, p), t = l.find(([ate]) => k < ate)?.[1] ?? 'limpo';
  // o primeiro dia do inverno já amanhece branquinho; de noite não tem sol forte
  if (e === 'inverno' && (d - 1) % DIAS === 0) return 'neve';
  return p === 2 && t === 'sol' ? 'limpo' : t;
}

const url = new URLSearchParams(location.search), teste = url.has('teste');
/** Para ver na hora: ?tempo=chuva, ?tempo=neve, ?horas=18.5 */
export const pedido = { tempo: url.get('tempo') as Tempo | null, h: url.has('horas') ? Number(url.get('horas')) : null };
export function pede(tempo: Tempo | null, h: number | null = pedido.h): void { pedido.tempo = tempo; pedido.h = h; }
export function agora(e: E): Agora {
  // nos testes antigos é sempre um dia bonito às dez da manhã
  if (teste && !pedido.tempo && pedido.h === null && !url.has('estacao')) return { h: 10, tempo: 'limpo', estacao: 'primavera', arco: false, noite: false };
  const d = e.rel.d, q = parte(e), p = q === 'tarde' ? 1 : q === 'noite' ? 2 : 0;
  const h = pedido.h ?? horas(e), tempo = pedido.tempo && pedido.tempo in NOME_TEMPO ? pedido.tempo : sorteia(d, p);
  const antes = p ? sorteia(d, (p - 1) as 0 | 1) : 'limpo', dia = h < 18;
  // o arco-íris aparece quando a chuva passa e ainda tem sol; na primeira vez, já no comecinho da noite clara
  const arco = !pedido.tempo && antes === 'chuva' && (tempo === 'limpo' || tempo === 'sol') && (dia || h < 18.7);
  return { h, tempo, estacao: estacao(d), arco, noite: h >= 18.6 };
}

/* ---------- as cores ---------- */
/** [hora, alto do céu, horizonte (0 = a cor do lugar), estrelas, sol, força, ar, força do ar, claridade, janela] */
type Q = [number, number, number, number, number, number, number, number, number, number];
const QUADROS: Q[] = [
  [7, 0x79b9e6, 0xffe6c6, 0, 0xffe0b6, 0.92, 0xfff2e6, 1, 1, 0xfff0dc],
  [8.4, 0, 0, 0, 0xfff1dc, 1, 0xffffff, 1, 1, 0xffffff],
  [16.2, 0, 0, 0, 0xfff1dc, 1, 0xffffff, 1, 1, 0xffffff],
  [17.2, 0x6fa0da, 0xffd9a6, 0, 0xffd598, 0.96, 0xfff0de, 1.02, 0.95, 0xffe0b8],
  [18, 0x5c62b2, 0xffab84, 0.12, 0xffb680, 0.82, 0xf6d6d6, 1.08, 0.62, 0xf2ab92],
  [18.7, 0x2f3a82, 0x9c7dba, 0.7, 0xd9c2ff, 0.7, 0xc8beff, 1.18, 0.34, 0x8475bc],
  [19.4, 0x18245c, 0x5a62ac, 1, 0xcfd2ff, 0.64, 0xb6baff, 1.28, 0.22, 0x4a56a2],
];
const DO_TEMPO: Record<Exclude<Tempo, 'limpo'>, { topo: number; base: number; quanto: number; forca: number; ar: number; arForca: number }> = {
  sol: { topo: 0x3d9be6, base: 0xa9dcf6, quanto: 0.7, forca: 1.14, ar: 0xfffaf0, arForca: 1.02 },
  nublado: { topo: 0x9db4c6, base: 0xd0dce4, quanto: 0.82, forca: 0.84, ar: 0xeaf0f5, arForca: 1.1 },
  chuva: { topo: 0x66809a, base: 0xaebfcc, quanto: 0.94, forca: 0.7, ar: 0xd2dfea, arForca: 1.2 },
  neve: { topo: 0x8cb0d6, base: 0xe6eef6, quanto: 0.94, forca: 0.9, ar: 0xe3ecf8, arForca: 1.12 },
};
export interface Cores { topo: THREE.Color; base: THREE.Color; sol: THREE.Color; ar: THREE.Color; janela: THREE.Color; estrelas: number; forca: number; arForca: number; claro: number }
export const cores = (): Cores => ({ topo: new THREE.Color(), base: new THREE.Color(), sol: new THREE.Color(), ar: new THREE.Color(), janela: new THREE.Color(), estrelas: 0, forca: 1, arForca: 1, claro: 1 });
const A = new THREE.Color();
/** As cores desta hora e deste tempo. `ceu` é a cor de sempre do lugar; `noiteDe`, a noite própria de uma festa. */
export function pinta(c: Cores, a: Agora, fora: boolean, ceu: number, noiteDe?: Luz | null): Cores {
  let i = 0;
  while (i < QUADROS.length - 2 && a.h >= QUADROS[i + 1][0]) i++;
  const [q, r] = [QUADROS[i], QUADROS[i + 1]], k = THREE.MathUtils.clamp((a.h - q[0]) / (r[0] - q[0]), 0, 1), mix = (n: number) => q[n] + (r[n] - q[n]) * k;
  if (!fora) ceu = 0x6cc0f2; // a cor de um cômodo não é a do céu da janela
  const cor = (alvo: THREE.Color, n: number) => alvo.set(q[n] || ceu).lerp(A.set(r[n] || ceu), k);
  cor(c.topo, 1); cor(c.base, 2); cor(c.sol, 4); cor(c.ar, 6); cor(c.janela, 9);
  c.estrelas = mix(3); c.forca = mix(5); c.arForca = mix(7); c.claro = mix(8);
  if (noiteDe && a.h > 17.2) {
    const n = THREE.MathUtils.smoothstep(a.h, 17.2, 18.6);
    c.topo.lerp(A.set(noiteDe.topo), n); c.base.lerp(A.set(noiteDe.base), n); c.sol.lerp(A.set(noiteDe.sol), n); c.ar.lerp(A.set(noiteDe.ar), n);
    c.forca += (noiteDe.forca - c.forca) * n; c.arForca += (noiteDe.arForca - c.arForca) * n; c.estrelas += (noiteDe.estrelas - c.estrelas) * n;
  }
  if (a.tempo !== 'limpo') {
    const t = DO_TEMPO[a.tempo], luz = 0.24 + 0.76 * c.claro; // de noite a nuvem também escurece
    c.topo.lerp(A.set(t.topo).multiplyScalar(luz), t.quanto); c.base.lerp(A.set(t.base).multiplyScalar(luz), t.quanto);
    if (c.claro > 0.5) c.sol.lerp(A.set(0xeef3f8), a.tempo === 'sol' ? 0 : 0.6);
    c.ar.lerp(A.set(t.ar), 0.6 * c.claro);
    c.janela.lerp(A.set(t.base).multiplyScalar(luz), a.tempo === 'sol' ? 0 : 0.4);
    c.forca *= t.forca; c.arForca *= t.arForca;
    if (a.tempo !== 'sol') c.estrelas *= 0.1;
  }
  if (!fora) {
    // dentro de casa a noite é de luz acesa: mais quentinha e nunca escura
    const n = 1 - c.claro;
    c.sol.set(0xfff1dc).lerp(A.set(0xffd9a4), n * 0.8); c.ar.set(0xffffff).lerp(A.set(0xe2d6fb), n);
    c.forca = (1 - 0.2 * n) * (a.tempo === 'chuva' || a.tempo === 'nublado' ? 0.93 : 1); c.arForca = 1 - 0.02 * n;
  }
  return c;
}
/** Chega nas cores novas devagarinho. */
export function vai(c: Cores, alvo: Cores, k: number): void {
  for (const n of ['topo', 'base', 'sol', 'ar', 'janela'] as const) c[n].lerp(alvo[n], k);
  for (const n of ['estrelas', 'forca', 'arForca', 'claro'] as const) c[n] += (alvo[n] - c[n]) * k;
}
/** Onde está o sol ou a lua no céu: direção e tamanho. O sol se põe na frente da criança; a lua sobe logo depois. */
export function astro(a: Agora, dir: THREE.Vector3): { lua: number; vale: number } {
  const lua = a.h >= 18.35, t = lua ? THREE.MathUtils.clamp((a.h - 18.35) / 1.5, 0, 1) : (a.h - 6) / 12.3;
  const alto = lua ? 0.02 + 0.15 * t * (2 - t) : Math.sin(Math.PI * THREE.MathUtils.clamp(t, 0, 1)) * 1.25 - 0.01, lado = lua ? -0.1 : THREE.MathUtils.lerp(-0.7, 0.1, t);
  dir.set(Math.sin(lado) * Math.cos(alto), Math.sin(alto), -Math.cos(lado) * Math.cos(alto));
  return { lua: lua ? 1 : 0, vale: a.tempo === 'chuva' || a.tempo === 'neve' || a.tempo === 'nublado' ? 0.12 : 1 };
}
