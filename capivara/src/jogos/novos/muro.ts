/** O muro de Neemias: faltam pedras no muro, e cada uma só encaixa no buraco do mesmo formato. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, inteiro, mistura, um, v3 } from './base';

type C = [number, number];
const U = 0.46, TONS = [0xe0cba0, 0xd2b98a, 0xc8b08c, 0xead9b4, 0xbfa57c], Z = -0.75, PE = 0.12;
const chaveDe = (l: C[]): string => { const x = Math.min(...l.map((q) => q[0])), y = Math.min(...l.map((q) => q[1])); return l.map(([a, b]) => `${a - x},${b - y}`).sort().join(' '); };
/** Uma pedra de vários quadradinhos, com o meio na origem. */
function pedra(l: C[], cor: number): THREE.Group {
  const o = new Obra();
  const xs = l.map((q) => q[0]), ys = l.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, tem = new Set(l.map((q) => q.join()));
  o.cor(cor, 0.95, 'pedra');
  for (const [x, y] of l) {
    const [a, b] = [(x - cx) * U, (y - cy) * U];
    o.cubo(U - 0.035, U - 0.035, 0.4, a, b - (U - 0.035) / 2, 0, 0, 0, 0, 0.06);
    if (tem.has(`${x + 1},${y}`)) o.cubo(U * 0.6, U - 0.075, 0.37, a + U / 2, b - (U - 0.075) / 2, 0, 0, 0, 0, 0.02);
    if (tem.has(`${x},${y + 1}`)) o.cubo(U - 0.075, U * 0.6, 0.37, a, b + U / 2 - U * 0.3, 0, 0, 0, 0, 0.02);
    if (tem.has(`${x + 1},${y}`) && tem.has(`${x},${y + 1}`) && tem.has(`${x + 1},${y + 1}`)) o.cubo(U * 0.6, U * 0.6, 0.37, a + U / 2, b + U / 2 - U * 0.3, 0, 0, 0, 0, 0.01);
  }
  return o.fecha();
}
interface Peca { chave: string; o: THREE.Group; casa: THREE.Vector3; chao: THREE.Vector3; k: number; posta: boolean }

class Muro extends Rodada {
  private pecas: Peca[] = [];
  private fixas: THREE.Object3D[] = [];
  private buracos: { chave: string; p: THREE.Vector3; cheio: boolean }[] = [];
  private pega: Peca | null = null;
  private folga = v3();
  private readonly quantas: number;
  private readonly L: number;
  private readonly A: number;
  constructor(p: Palco) {
    super(p, [-1.3, -1.75, 0.35], [[VIZINHOS[(p.fase + 2) % 4], 1.35, -1.8, -0.35, 0.9]], 1.05);
    const { nivel: n, fase: f } = p;
    this.quantas = [3, 4, 5][n];
    this.L = 7; this.A = [3, 4, 4][n];
    this.total = this.quantas * ([3, 3, 3][n] + Math.floor(f / 6));
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.obra((o) => {
      o.cor(0x6b5138, 1).cubo(this.L * U + 0.02, this.A * U + 0.02, 0.1, 0, PE, Z - 0.17, 0, 0, 0, 0.02).cor(0xb39b78, 1, 'pedra').cubo(this.L * U + 0.3, PE, 0.62, 0, 0, Z, 0, 0, 0, 0.03);
      // as torres dos dois lados
      for (const s of [-1, 1]) { const x = s * (this.L * U / 2 + 0.2); o.cor(0xcdb68d, 1, 'pedra').cubo(0.42, this.A * U + 0.5, 0.62, x, 0, Z, 0, 0, 0, 0.05).cor(0xe0cba0, 1, 'pedra'); for (const k of [-1, 1]) o.cubo(0.17, 0.2, 0.62, x + k * 0.125, this.A * U + 0.48, Z, 0, 0, 0, 0.03); }
    });
    // elas olham de cima do andaime, atrás do muro
    const alto = PE + this.A * U - 0.62;
    this.obra((o) => { o.cor(0xb57d43, 0.8, 'madeira').cubo(3.4, 0.08, 1.1, 0, alto - 0.08, -1.75).cubo(0.1, alto - 0.08, 0.1, -1.55, 0, -2.1).cubo(0.1, alto - 0.08, 0.1, 1.55, 0, -2.1); });
    this.ela.chao = alto; this.ela.poe(-0.85, -1.62, 0.2); for (const a of this.turma) { a.chao = alto; a.poe(0.9, -1.66, -0.2); }
    p.fala('j_muro');
    this.nova();
  }
  vista() { return { alvo: v3(0, this.A > 3 ? 1.5 : 1.25, -0.1), l: 3.95, a: this.A > 3 ? 5.9 : 5, de: v3(0, 0.42, 1) }; }
  private corta(): C[][] {
    const { L, A } = this, dono = Array.from({ length: L }, () => Array<number>(A).fill(-1)), pecas: C[][] = [];
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
      if (dono[x][y] >= 0) continue;
      const l: C[] = [[x, y]], alvo = [2, inteiro(2, 3), inteiro(3, 4)][this.nivel]; dono[x][y] = pecas.length;
      while (l.length < alvo) {
        const op = l.flatMap(([a, b]): C[] => [[a + 1, b], [a - 1, b], [a, b + 1]]).filter(([a, b]) => { if (a < 0 || a >= L || b >= A || dono[a][b] >= 0) return false; const xs = [...l.map((q) => q[0]), a], ys = [...l.map((q) => q[1]), b]; return Math.max(...xs) - Math.min(...xs) < 3 && Math.max(...ys) - Math.min(...ys) < 2; });
        if (!op.length) break;
        const q = um(op); dono[q[0]][q[1]] = pecas.length; l.push(q);
      }
      pecas.push(l);
    }
    return pecas;
  }
  private nova(): void {
    for (const q of this.pecas.splice(0)) this.some(q.o);
    for (const o of this.fixas.splice(0)) this.some(o);
    let cortes: C[][] = [], soltas: number[] = [];
    for (let vez = 0; vez < 80; vez++) {
      cortes = this.corta();
      const vistas = new Set<string>(); soltas = [];
      for (const i of mistura(cortes.map((_, k) => k))) { const c = chaveDe(cortes[i]); if (cortes[i].length < 2 || vistas.has(c)) continue; vistas.add(c); soltas.push(i); if (soltas.length === this.quantas) break; }
      if (soltas.length === this.quantas) break;
    }
    // se faltou variedade, repete formato: a pedra serve em qualquer buraco igual
    for (const i of mistura(cortes.map((_, k) => k))) if (soltas.length < this.quantas && !soltas.includes(i) && cortes[i].length > 1) soltas.push(i);
    const meio = (l: C[]) => { const xs = l.map((q) => q[0]), ys = l.map((q) => q[1]); return v3(((Math.min(...xs) + Math.max(...xs)) / 2 - (this.L - 1) / 2) * U, PE + ((Math.min(...ys) + Math.max(...ys)) / 2 + 0.5) * U, Z); };
    this.buracos = [];
    const ordem = mistura(soltas.map((_, i) => i)), cols = Math.min(3, Math.ceil(soltas.length / (soltas.length > 3 ? 2 : 1))), vaga = 3.6 / cols;
    cortes.forEach((l, i) => {
      const o = this.poe(pedra(l, TONS[(i * 3 + this.feito) % 5])), p = meio(l), s = soltas.indexOf(i);
      if (s < 0) { o.position.copy(p); this.cresce(o, 0.02 * i, 0.3); this.fixas.push(o); return; }
      const w = Math.max(...l.map((q) => q[0])) - Math.min(...l.map((q) => q[0])) + 1, k = Math.min(0.86, (vaga * 0.8) / (w * U));
      const fila = Math.floor(ordem[s] / cols), na = Math.min(cols, soltas.length - fila * cols), chao = v3(((ordem[s] % cols) - (na - 1) / 2) * vaga, 0.34, 0.8 + fila * 1.15);
      o.position.copy(chao); this.cresce(o, 0.35 + ordem[s] * 0.08, 0.35, k);
      this.pecas.push({ chave: chaveDe(l), o, casa: p, chao, k, posta: false });
      this.buracos.push({ chave: chaveDe(l), p, cheio: false });
    });
    this.preso = 0.75;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'desce') {
      this.pega = this.perto(d, this.pecas.filter((q) => !q.posta), (q) => q.chao, 66);
      const q = this.pega; if (!q) return;
      this.m.som.fx('toc', 0.3, 0.8); this.alcance = 0.5;
      const k0 = q.o.scale.x; this.anima(0.14, (k) => { if (!q.posta) q.o.scale.setScalar(k0 + (1 - k0) * k); });
      this.folga.set(0, 0.35, 0);
      return;
    }
    const q = this.pega;
    if (!q) return;
    if (tipo === 'anda') { const e = this.noPlano(d, Z + 0.45, v3(0, 0, 1)); if (e) q.o.position.set(e.x, Math.max(0.3, e.y + 0.18), Z + 0.45); return; }
    this.pega = null;
    const p = q.o.position, b = this.buracos.filter((x) => !x.cheio && x.chave === q.chave).map((x) => ({ x, e: Math.hypot(x.p.x - p.x, x.p.y - p.y) })).sort((a, c) => a.e - c.e)[0];
    const noMuro = p.z < 0.2 && p.y > PE && p.y < this.A * U + 0.6;
    if (!b || b.e > 0.42 || !noMuro) { if (noMuro && Math.abs(p.x) < this.L * U / 2 + 0.2 && p.y > 0.45) this.errou(); this.leva(q.o, q.chao, 0.3, 0.1); const s = q.o.scale.x; this.anima(0.3, (k) => q.o.scale.setScalar(s + (q.k - s) * k)); return; }
    b.x.cheio = true; q.posta = true;
    q.o.scale.setScalar(1);
    this.alcance = 1;
    this.leva(q.o, b.x.p, 0.18, 0, () => { this.m.som.fx('pouso', 0.45, 0.9); for (let i = 0; i < 4; i++) this.m.solta('espuma', b.x.p.clone().add(v3((i - 1.5) * 0.15, -0.15, 0.3)), 0.05, v3((i - 1.5) * 0.3, 0.3, 0.4), 0.5, 1); });
    this.acertou(b.x.p.clone().add(v3(0, 0.4, 0.4)));
    if (this.pecas.some((x) => !x.posta)) return;
    this.preso = 9;
    // muro inteiro: ganha as ameias em cima
    const ameias = this.obra((o) => { o.cor(0xe0cba0, 1, 'pedra'); for (let i = 0; i < 5; i++) o.cubo(0.34, 0.24, 0.4, (i - 2) * 0.64, 0, 0, 0, 0, 0, 0.04); }, 0, PE + this.A * U, Z);
    ameias.visible = false; this.fixas.push(ameias);
    this.depois(0.35, () => { ameias.visible = true; this.cresce(ameias, 0, 0.35); this.m.som.sino(1047); this.m.brilhos(5); });
    if (!this.acabando) this.depois(1.5, () => { this.preso = 0; this.nova(); });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.25, -0.35); }
  gesto() { const q = this.pecas.find((x) => !x.posta), b = q && this.buracos.find((x) => !x.cheio && x.chave === q.chave); return q && b ? { de: q.chao.clone(), ate: b.p.clone().add(v3(0, -0.18, 0.45)) } : null; }
}
export const muro: Jogo = { id: 'muro', tipo: 'pensar', abre: 9, nome: 'O muro de Neemias', foco: 45, icone: 'j_muro', cria: (p) => new Muro(p), objeto: () => { const g = new THREE.Group(); const l: [C[], number, number, number][] = [[[[0, 0], [1, 0]], 0, -0.23, 0.23], [[[0, 0]], 1, 0.46, 0.23], [[[0, 0]], 2, -0.46, 0.69], [[[0, 0], [1, 0]], 3, 0.23, 0.69], [[[0, 0]], 1, -0.46, 1.15], [[[0, 0]], 0, 0.46, 1.15]]; l.forEach(([c, t, x, y]) => { const o = pedra(c, TONS[t]); o.position.set(x, y, 0); g.add(o); }); return g; } };
