/** Os pedidos curtos do Príncipe. Em cada lugar são três, um de cada jeito: farejar o que sumiu (quente ou frio), juntar o que o vento levou, e guiar os filhotes para casa. */
import * as THREE from 'three';
import { macio, mistura, sorteio, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { redemoinho } from '../capitulos/australia-pecas';
import { RodadaDele, marca, poca } from '../jogos/base';
import { Bichinho } from './bichinhos';
import { coisa } from './coisas';
import { LUGARES_PEDIDO, obra, type Cenarinho, type Onde } from './lugares';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2 } = Math;
export type Modo = 'fareja' | 'junta' | 'guia';
type P2 = [x: number, z: number];
const Z0 = -0.75;
/** Por onde ele pode correr: a praça enche a tela, mais comprida no celular em pé e mais larga no deitado. */
const praca = (l: number, a: number): { X: number; Z1: number; alta: number } => { const alta = l > a ? 0 : min(1, max(0, (a / l - 1.6) / 0.5)); return { X: l > a ? 2.7 : 1.5, Z1: l > a ? 2.5 : 2.7 + alta * 2.1, alta }; };
interface Toca { g: THREE.Group; x: number; z: number; luz: THREE.Group | null }
interface Solta { g: THREE.Group; x: number; z: number; vx: number; vz: number; t: number; est: 'voa' | 'foi' }
interface Bebe { b: Bichinho; x: number; z: number; est: 'perdido' | 'fila' | 'casa'; susto: number }
interface Redemo { g: THREE.Group; t: number; k: number }
/** As dicas que ela já deu hoje: cada uma uma vez só. */
const ditas = new Set<string>();

export class Pedido extends RodadaDele {
  private readonly cen: Cenarinho; private readonly dei: boolean; private readonly alta: number; readonly X: number; readonly Z1: number; private readonly casa: P2; readonly mae: Bichinho; private readonly cesto: THREE.Group; private readonly alvo = v3(); private segue = false; private tonto = 0; private relogio = 0;
  /* farejar */ readonly tocas: Toca[] = []; private grade: P2 = [1, 1]; certo = 0; private cheiros = 0; private vez = 0;
  /* juntar */ readonly soltas: Solta[] = []; private vento = 0; private saiu = 0; private readonly giros: Redemo[] = [];
  /* guiar */ readonly bebes: Bebe[] = []; private readonly trilha: P2[] = []; private readonly pocas: { x: number; z: number; r: number }[] = []; private molhou = 0; private onda = 0;
  constructor(p: Palco, readonly onde: Onde, readonly modo: Modo) {
    super(p, [-1.1, -0.95, 0.3], [-0.1, 0.5, 0], 0.62, [], 0.56); const n = p.nivel, { l, a } = this.m.medida, L = LUGARES_PEDIDO[onde], q = praca(l, a), X = (this.X = q.X), Z1 = (this.Z1 = q.Z1); this.alta = q.alta; this.dei = l > a; const CASA: P2 = (this.casa = [this.dei ? 2.75 : X * 0.66, -0.95]); this.ela.poe(this.dei ? -2.75 : -X * 0.74, -0.95, 0.3); this.cen = L.monta(); this.cen.g.position.z -= L.recuo ?? 0; this.cen.g.traverse((o) => { o.raycast = () => {}; }); this.g.add(this.cen.g);
    this.mae = new Bichinho(onde, true); this.mae.g.position.set(CASA[0], 0, CASA[1]); this.mae.angulo = -0.25; this.cesto = obra((o) => { o.cor(0xc99457, 0.9, 'palha').torno([[0.001, 0.02], [0.24, 0.02], [0.33, 0.22], [0.35, 0.25], [0.31, 0.25], [0.24, 0.1], [0.001, 0.08]], 0, 0, 0, 30).cor(0xe06a5e, 0.9, 'pano').aro(0.33, 0.03, 0, 0.235, 0, PI / 2, 0, 0, PI * 2, 34); }); this.cesto.position.set(CASA[0] - 0.8, 0, -0.95); this.g.add(this.mae.g); this.ela.c.raiz.visible = true;
    this.ajudaEm = [3.5, 7, 12][n]; this.tolera = [[2, 6], [2, 5], [2, 5]][n] as [number, number];
    if (modo === 'fareja') { this.total = [3, 4, 5][n]; this.g.add(this.cesto); const gx = X * 0.8, gz = (Z1 - 0.45) / 2, xs = [-gx, 0, gx], zs = [0.32, 0.32 + gz, 0.32 + gz * 2], l: P2[] = []; this.grade = [gx, gz]; for (const z of zs) for (const x of xs) l.push([(x + sorteio(-0.11, 0.11)) * (1 - 0.17 * (z / 4.8)), z + sorteio(-0.1, 0.1)]); const usa = n ? mistura(l).slice(0, n > 1 ? 9 : 8) : l.filter((_, i) => i !== 4 && i !== 1 && i !== 7); usa.forEach(([x, z], i) => { const g = obra(L.esconde[i % 3]); g.position.set(x, 0, z); g.rotation.y = sorteio(-0.3, 0.3); this.g.add(g); this.tocas.push({ g, x, z, luz: null }); this.cresce(g, 0.1 + i * 0.05, 0.4, 1.02); }); this.certo = this.sorteia(); this.dog.poe(0.02, zs[0] + gz * 0.5, 0); this.vez = 0; }
    if (modo === 'junta') { this.total = [10, 14, 18][n]; this.g.add(this.cesto); for (let i = 0; i < n; i++) { const g = redemoinho(); g.scale.setScalar(0.7); this.g.add(g); this.saem.push(g); this.giros.push({ g, t: i * 1.2, k: i ? -1 : 1 }); } }
    if (modo === 'guia') { this.total = [4, 6, 9][n]; const l = mistura<P2>(([[-0.6, 0.17], [0.52, 0.25], [-0.2, 0.52], [0.45, 0.74], [-0.6, 0.8], [0.0, 0.36]] as P2[]).map(([u, v]) => [u * X, v * Z1])).slice(0, [2, 3, 4][n]); for (const [x, z] of l) { const r = sorteio(0.3, 0.36), g = poca(r); g.position.set(x, 0.004, z); this.g.add(g); this.saem.push(g); this.pocas.push({ x, z, r: r * 1.05 }); } const c = marca(0xffe08a, 0.62); c.position.set(CASA[0] - 0.15, 0, CASA[1] + 0.42); this.g.add(c); this.saem.push(c); this.chegam(); }
    this.alvo.copy(this.dog.p); this.preso = 2.9; this.olha(0); p.meta(0, this.total); p.fala(`pd_${onde}_${modo[0]}`);
  }
  /* ---------- a câmera: abre baixinha, mostrando o lugar, e sobe para a praça na hora de brincar; no fim volta para a foto ---------- */
  private readonly cam = { alvo: v3(), de: v3(0, 0.2, 1), l: 4, a: 7, k: 0 };
  private olha(k: number): void { const d = this.dei, al = this.alta, c = this.cam, s = (a: number, b: number) => a + (b - a) * k; c.k = k; c.alvo.set(0, s(d ? 1.25 : 1.75, 0.3), s(-1.3, d ? 0.2 : (this.Z1 - 1.95) / 2)); c.de.set(0, s(0.16, d ? 0.85 : 0.94), 1); c.l = s(d ? 7.2 : 3.9, d ? 7.6 : 3.95); c.a = s(d ? 4.1 : 5.4 + al * 1.6, d ? 5 : 6.5 + al * 1.9); }
  private filma(dt: number): void { const quer = this.acabando || this.t < 2.1 ? 0 : 1, c = this.cam; if (abs(quer - c.k) < 0.0005) return; this.olha(c.k + (quer - c.k) * (1 - exp(-dt * (quer ? 3.4 : 2.6)))); this.m.enquadra(); }
  vista() { return this.cam; }

  /** O que sai de cena na hora da festa, para a foto final ficar limpa. */
  private readonly saem: THREE.Object3D[] = [];
  /** A festa: a praça esvazia e ele vem para a frente, pular de alegria. */
  override vence(espera?: number): void {
    if (this.acabando) return; super.vence(espera); this.tonto = 0; this.dog.para(); [...this.tocas.map((t) => t.g), ...this.tocas.flatMap((t) => (t.luz ? [t.luz] : [])), ...this.saem].forEach((o, i) => this.some(o, 0.15 + i * 0.03, 0.3));
    this.depois(0.35, () => this.dog.vai(this.dei ? 0.9 : -0.12, 0.35, 3, () => { this.dog.angulo = 0; this.lulu.faz('pula'); this.late('feliz'); this.mae.feliz = 2; for (const b of this.bebes) b.b.feliz = 2; }));
  }
  private dica(id: string): void { if (ditas.has(id)) return; ditas.add(id); this.depois(0.5, () => this.p.fala(id)); }

  /* ---------- farejar: o nariz dele diz se está quente ou frio ---------- */
  private sorteia(): number { let i: number; do i = Math.floor(Math.random() * this.tocas.length); while (this.vez && i === this.certo); return i; }
  /** Mais perto do que isto é quente; mais longe do que o outro é frio. */
  private calor(i: number): 0 | 1 | 2 | 3 { const a = this.tocas[i], b = this.tocas[this.certo], [gx, gz] = this.grade, d = hypot((a.x - b.x) / gx, (a.z - b.z) / gz); return i === this.certo ? 3 : d < 1.22 ? 2 : d < 1.72 ? 1 : 0; }
  cheira(i: number): void {
    const t = this.tocas[i]; if (this.preso > 0 || !t) return; this.preso = 1e9; this.parada = 0; this.pula(t.g, 0.08, 0.35); const lado = t.x > this.dog.p.x ? -1 : 1, perto = abs(t.x - this.dog.p.x) > 0.5 ? lado * 0.5 : 0; this.dog.vai(t.x + perto, t.z + (perto ? 0.16 : 0.52), 3, () => { this.viraPara(t.x, t.z); this.focinho(0.55); this.m.som.fx('respira', 0.18, 1.6); this.depois(0.55, () => this.achou(i)); });
  }
  private achou(i: number): void {
    const t = this.tocas[i], q = this.calor(i), onde = v3(t.x, 1, t.z); if (q < 3) {
      this.cheiros++; this.dica('pd_frio'); const c = [0x5fa8ff, 0xffd34e, 0xff7a45][q]; this.p.letreiro(['Frio!', 'Morno!', 'Quente!'][q], onde, ['#bfe0ff', '#ffe58a', '#ffb48a'][q]); this.m.som.fx(['mole2', 'pop2', 'sineta'][q], 0.2, [0.8, 1, 1.3][q]); t.luz?.removeFromParent(); t.luz = marca(c, 0.47); t.luz.position.set(t.x, 0.01, t.z); this.g.add(t.luz); this.cresce(t.luz, 0, 0.3); this.treme(t.g); if (q === 2) this.late('um'); else this.lulu.faz('inclina'); if (this.cheiros > [5, 4, 4][this.nivel]) { this.cheiros = 2; this.errou(); } this.preso = 0.25; return;
    }
    const o = coisa(this.onde, 0); o.position.set(t.x, 0.35, t.z); this.g.add(o); this.m.som.fx('carrilhao', 0.18, 1.2); this.lulu.faz('pula'); this.pula(t.g, 0.2, 0.5); for (let k = 0; k < 8; k++) this.m.solta('brilho', v3(t.x, 0.5, t.z), 0.07, v3(sorteio(-0.8, 0.8), sorteio(0.6, 1.5), sorteio(-0.3, 0.6)), 0.7, 1.4); this.cresce(o, 0, 0.35, 1.25); this.anima(0.5, (k) => { o.position.y = 0.35 + sin(k * PI * 0.5) * 0.75; o.rotation.y = k * 7; }, () => { this.leva(o, this.boca(), 0.3, 0.12, () => { o.scale.setScalar(0.9); o.rotation.set(0, 0, 0); this.carrega = o; this.late('feliz'); this.dog.vai(this.cesto.position.x, -0.4, 2.9, () => { this.carrega = null; this.viraPara(this.cesto.position.x, -2); this.poeNoCesto(o, 15); this.seguinte(); }); }); });
  }
  private seguinte(): void { this.vez++; this.cheiros = 0; for (const t of this.tocas) if (t.luz) { const l = t.luz; t.luz = null; this.some(l, 0, 0.3); } if (this.feito >= this.total) return; this.certo = this.sorteia(); if (this.nivel > 1) { const [a, b] = mistura(this.tocas.slice()).slice(0, 2); this.troca(a, b); } else this.preso = 0.5; }
  /** No difícil, dois esconderijos trocam de lugar à vista de todos. */
  private troca(a: Toca, b: Toca): void { const A: P2 = [a.x, a.z], B: P2 = [b.x, b.z]; this.m.som.fx('vupt2', 0.14, 1.1); this.anima(0.7, (k) => { const s = macio(k), h = sin(k * PI) * 0.55; a.g.position.set(A[0] + (B[0] - A[0]) * s, h, A[1] + (B[1] - A[1]) * s); b.g.position.set(B[0] + (A[0] - B[0]) * s, h * 1.5, B[1] + (A[1] - B[1]) * s); }, () => { [a.x, a.z] = B; [b.x, b.z] = A; this.preso = 0.1; }, 0.35); }
  private poeNoCesto(o: THREE.Object3D, vale: number): void { const k = this.feito, a = k * 2.4, c = this.cesto.position, r = k ? 0.13 : 0; this.leva(o, v3(c.x + cos(a) * r, 0.2 + Math.floor(k / 5) * 0.09, c.z + sin(a) * r), 0.45, 0.5, () => { this.m.som.fx('plof', 0.14, 1.2); this.pula(this.cesto, 0.05, 0.3); this.mae.feliz = 0.9; }); this.acertou(v3(c.x, 1, c.z), vale); if (this.feito % 4 === 0) this.ela.c.agir('palmas'); }

  /* ---------- o dedo leva ele ---------- */
  private corre(dt: number): void {
    const d = this.dog, a = this.alvo; this.tonto = max(0, this.tonto - dt); if (this.tonto > 0) { d.para(); d.angulo += dt * 9 * min(1, this.tonto); return; } const q = hypot(a.x - d.p.x, a.z - d.p.z); if (q > 0.12 && this.preso <= 0) d.vai(a.x, a.z, [2.7, 3.1, 3.4][this.nivel]); else if (q <= 0.12) d.para(); const P = this.trilha, u = P[P.length - 1]; if (!u || hypot(u[0] - d.p.x, u[1] - d.p.z) > 0.05) { P.push([d.p.x, d.p.z]); if (P.length > 140) P.shift(); }
  }
  /* ---------- juntar ---------- */
  private junta(dt: number): void {
    const { X, Z1 } = this, n = this.nivel, t = this.t, faltam = this.total - this.feito - this.soltas.length; this.vento += dt * 0.35; this.relogio -= dt; if (faltam > 0 && this.soltas.filter((s) => s.est === 'voa').length < [4, 5, 5][n] && this.relogio <= 0) { this.relogio = 0.35; this.saiu++; const g = coisa(this.onde, 1), lado = this.saiu % 2 ? -1 : 1; g.scale.setScalar(1.15); this.g.add(g); this.soltas.push({ g, x: lado * (X + 0.9), z: sorteio(Z0 + 0.4, Z1 - 0.3), vx: -lado * 1.2, vz: 0, t: Math.random() * 6, est: 'voa' }); this.m.som.fx('sopro', 0.06, 1.5); }
    const wx = cos(this.vento * 1.3) * [0.32, 0.5, 0.66][n], wz = sin(this.vento * 1.9) * [0.22, 0.34, 0.46][n]; for (const s of this.soltas.slice()) { if (s.est !== 'voa') continue; s.t += dt; const fora = abs(s.x) > X; s.vx += ((fora ? -Math.sign(s.x) * 0.9 : wx + sin(s.t * 1.1) * 0.25) - s.vx) * (1 - exp(-dt * 1.6)); s.vz += (wz + cos(s.t * 0.9) * 0.2 - s.vz) * (1 - exp(-dt * 1.6)); s.x += s.vx * dt; s.z += s.vz * dt; if (s.z < Z0 + 0.15) s.vz = abs(s.vz) + 0.2; if (s.z > Z1) s.vz = -abs(s.vz) - 0.2; if (abs(s.x) > X && !fora) s.vx *= -0.6; s.g.position.set(s.x, 0.34 + sin(s.t * 2.6) * 0.12, s.z); s.g.rotation.set(sin(s.t * 1.7) * 0.4, s.t * 1.2, sin(s.t * 2.1) * 0.35);
      if (this.tonto <= 0 && hypot(s.x - this.dog.p.x, s.z - this.dog.p.z) < 0.45) { s.est = 'foi'; this.soltas.splice(this.soltas.indexOf(s), 1); this.parada = 0; this.m.som.fx('pop1', 0.2, 1 + (this.seguidos % 6) * 0.08); this.lulu.faz('pula'); this.poeNoCesto(s.g, 10); } }
    for (const r of this.giros) { r.t += dt; const q = r.t * 0.42 * r.k, x = sin(q) * X * 0.8, z = Z1 * 0.42 + sin(q * 2 + r.k) * Z1 * 0.42; r.g.position.set(x, 0, z); r.g.children.forEach((c, i) => { c.rotation.y = t * (7 - i * 0.5) + i; }); if (this.tonto <= 0 && this.relogio < 90 && hypot(x - this.dog.p.x, z - this.dog.p.z) < 0.34) { this.tonto = 1.15; this.errou(); this.dica('pd_gira'); this.m.som.fx('vupt3', 0.2, 0.8); this.p.letreiro('Que tonteira!', v3(x, 1.1, z), '#fff3d8'); this.late('um', false); r.t += 3; } }
  }
  /* ---------- guiar ---------- */
  /** Mais filhotes aparecem no fundo do lugar, espalhados. */
  private chegam(): void { const { X, Z1 } = this, n = this.nivel, q = min([2, 3, 3][n], this.total - this.bebes.length); this.onda++; const l = mistura<P2>(([[-0.9, 0.5], [0.92, 0.5], [-0.5, 0.95], [0.25, 0.96], [0.92, 0.95], [-0.95, 0.05], [0.22, 0.38], [-0.1, 0.72]] as P2[]).map(([u, v]) => [u * X, v * Z1])).filter(([x, z]) => this.pocas.every((p) => hypot(p.x - x, p.z - z) > p.r + 0.22)); for (let i = 0; i < q; i++) { const b = new Bichinho(this.onde), [x, z] = l[i % l.length]; b.g.position.set(x, 0, z); b.angulo = sorteio(-0.8, 0.8); this.g.add(b.g); this.cresce(b.g, 0.15 + i * 0.12, 0.4, 0.82); this.bebes.push({ b, x, z, est: 'perdido', susto: 0 }); } }
  private guia(dt: number): void {
    const { X, Z1, casa: CASA } = this, d = this.dog.p, fila = this.bebes.filter((b) => b.est === 'fila'), P = this.trilha; this.molhou = max(0, this.molhou - dt);
    for (const b of this.bebes) { if (b.est === 'perdido') { b.susto = max(0, b.susto - dt); b.b.passo(dt, 0); if (b.susto <= 0 && hypot(b.x - d.x, b.z - d.z) < 0.5) { b.est = 'fila'; b.b.feliz = 0.5; this.parada = 0; this.m.som.fx('pop2', 0.2, 1.2 + fila.length * 0.1); this.m.solta('coracao', v3(b.x, 0.7, b.z), 0.1, v3(0, 0.6, 0), 0.8, 0); } } }
    // cada um pisa onde ele pisou
    fila.forEach((b, i) => { let falta = 0.5 + i * 0.36, k = P.length - 1, x = d.x, z = d.z; while (k >= 0 && falta > 0) { const [a, c] = P[k], q = hypot(a - x, c - z); if (q >= falta) { x += ((a - x) * falta) / q; z += ((c - z) * falta) / q; falta = 0; } else { falta -= q; x = a; z = c; k--; } } const dx = x - b.x, dz = z - b.z, q = hypot(dx, dz), v = min(q, dt * 4.2); if (q > 0.01) { b.x += (dx / q) * v; b.z += (dz / q) * v; if (q > 0.04) { const alvo = atan2(dx, dz); let g = alvo - b.b.angulo; g = atan2(sin(g), cos(g)); b.b.angulo += g * (1 - exp(-dt * 12)); } } b.b.g.position.set(b.x, 0, b.z); b.b.passo(dt, q > 0.03 ? v / max(dt, 0.001) : 0); });
    if (fila.length && hypot(d.x - CASA[0] + 0.15, d.z - CASA[1] - 0.42) < 0.66) { fila.forEach((b, i) => { b.est = 'casa'; const k = this.bebes.filter((q) => q.est === 'casa').length - 1, a = b.b.g.position.clone(), x = CASA[0] + [-0.52, 0.46, -0.3, 0.34, -0.68, 0.56, 0.02, -0.86, 0.2][k % 9], z = [-0.98, -0.62, -1.3, -1.35, -1.35, -1.15, -1.6, -1.05, -1.7][k % 9]; this.anima(0.5, (q) => { b.b.g.position.lerpVectors(a, v3(x, 0, z), macio(q)).setY(sin(q * PI) * 0.45); }, () => { b.b.angulo = sorteio(-0.3, 0.3); b.b.feliz = 0.8; }, i * 0.16); this.depois(0.15 + i * 0.16, () => { this.acertou(v3(CASA[0], 1.2, CASA[1]), 12); this.m.som.fx('sineta', 0.16, 1 + i * 0.12); }); }); this.mae.feliz = 1.2; this.m.coracoes(3); this.late('feliz'); this.depois(0.6 + fila.length * 0.16, () => { if (this.feito < this.total && this.bebes.length < this.total && !this.bebes.some((b) => b.est !== 'casa')) this.chegam(); }); }
    for (const b of this.bebes) if (b.est === 'casa') b.b.passo(dt, 0);
    if (this.molhou <= 0) for (const p of this.pocas) if (hypot(d.x - p.x, d.z - p.z) < p.r * 0.85) { this.molhou = 1.6; this.dica('pd_poca'); this.m.som.fx('agua2', 0.24, 1.2); for (let i = 0; i < 10; i++) this.m.solta('agua', v3(d.x, 0.12, d.z), 0.06, v3(sorteio(-0.9, 0.9), sorteio(0.8, 1.7), sorteio(-0.5, 0.9)), 0.6, 4); this.lulu.faz('sacode'); if (fila.length) { const b = fila[fila.length - 1]; b.est = 'perdido'; b.susto = 1; const a = v3(b.x, 0, b.z), q = atan2(b.x - p.x, b.z - p.z), [x, z] = [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, 3.1].map((u): P2 => [p.x + sin(q + u) * 0.85, p.z + cos(q + u) * 0.85]).find(([x, z]) => abs(x) <= X && z >= Z0 + 0.3 && z <= Z1 && this.pocas.every((o) => hypot(o.x - x, o.z - z) > o.r + 0.12)) ?? [0, 0.1]; this.anima(0.5, (k) => { b.b.g.position.lerpVectors(a, v3(x, 0, z), k).setY(sin(k * PI) * 0.3); }, () => { b.x = x; b.z = z; }); this.p.letreiro('Ih, molhou!', v3(d.x, 1.1, d.z), '#d8f0ff'); this.errou(); } break; }
  }

  /* ---------- o dedo, a mãozinha e o robô dos testes ---------- */
  protected override toca(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void {
    if (this.modo === 'fareja') { if (tipo !== 'desce' || this.preso > 0) return; const p = this.noPlano(d, 0.25); if (!p) return; let i = -1, m = 0.72; this.tocas.forEach((t, k) => { const q = hypot(t.x - p.x, t.z - p.z); if (q < m) { m = q; i = k; } }); if (i >= 0) this.cheira(i); return; }
    if (tipo === 'sobe') { this.segue = false; return; } const p = this.noPlano(d, 0.15); if (!p) return; const { X, Z1 } = this; this.segue = true; this.parada = 0; this.alvo.set(max(-X, min(X, p.x)), 0, max(Z0, min(Z1, p.z)));
  }
  private melhor(): P2 | null {
    const { X, casa: CASA } = this, d = this.dog.p, perto = (l: P2[]): P2 | null => l.sort((a, b) => hypot(a[0] - d.x, a[1] - d.z) - hypot(b[0] - d.x, b[1] - d.z))[0] ?? null; if (this.modo === 'junta') return perto(this.soltas.filter((s) => abs(s.x) < X).map((s): P2 => [s.x, s.z])); const fila = this.bebes.filter((b) => b.est === 'fila').length, soltos = this.bebes.filter((b) => b.est === 'perdido'); return soltos.length && fila < 3 ? perto(soltos.map((b): P2 => [b.x, b.z])) : fila ? [CASA[0] - 0.15, CASA[1] + 0.42] : null;
  }
  gesto(): Gesto | null { if (this.preso > 0) return null; if (this.modo === 'fareja') { const q = this.tocas.findIndex((t, i) => !t.luz && (this.cheiros > 2 ? i === this.certo : true)), t = this.tocas[q]; return t ? { de: v3(t.x, 0.3, t.z) } : null; } const a = this.melhor(); return a ? { de: v3(this.dog.p.x, 0.2, this.dog.p.z), ate: v3(a[0], 0.2, a[1]) } : null; }
  /** O caminho do robô dos testes: anda pelos quadradinhos secos, do alvo até ele. */
  private desvia(a: P2): P2 {
    const { X, Z1 } = this, p = 0.15, nx = Math.floor((2 * X) / p) + 1, nz = Math.floor((Z1 - Z0) / p) + 1, em = (i: number): P2 => [-X + (i % nx) * p, Z0 + Math.floor(i / nx) * p], de = ([x, z]: P2) => min(nx - 1, max(0, Math.round((x + X) / p))) + nx * min(nz - 1, max(0, Math.round((z - Z0) / p)));
    const eu = de([this.dog.p.x, this.dog.p.z]), veio = new Map<number, number>([[de(a), -1]]), fila = [de(a)]; for (const i of fila) { if (i === eu) break; const c = i % nx; for (const q of [c ? i - 1 : -1, c < nx - 1 ? i + 1 : -1, i - nx, i + nx]) { if (q < 0 || q >= nx * nz || veio.has(q)) continue; const [x, z] = em(q); if (q !== eu && this.pocas.some((o) => hypot(o.x - x, o.z - z) < o.r + 0.02)) continue; veio.set(q, i); fila.push(q); } }
    let i = eu; for (let k = 0; k < 3; k++) { const q = veio.get(i); if (q === undefined || q < 0) break; i = q; } return i === eu || i === de(a) ? a : em(i);
  }
  override piloto(): void { if (this.acabando || this.preso > 0) return; this.parada = 0; if (this.modo === 'fareja') { const l = this.tocas.map((_, i) => i).filter((i) => !this.tocas[i].luz); this.cheira(this.cheiros > 1 ? this.certo : l[Math.floor(Math.random() * l.length)]); return; } const a = this.melhor(); if (a) { const q = this.modo === 'guia' ? this.desvia(a) : a; this.alvo.set(q[0], 0, q[1]); } }

  protected override roda(dt: number): void {
    this.filma(dt); this.cen.passa?.(this.t); this.mae.passo(dt); if (this.modo !== 'fareja') { if (!this.acabando) this.corre(dt); if (this.modo === 'junta') this.junta(this.acabando ? 0 : dt); else this.guia(dt); } const p = this.dog.p; this.ela.c.olhar.set(max(-0.5, min(0.5, (p.x + 1.1) * 0.25)), 0.1); void this.segue;
  }
  override acaba(): void { super.acaba(); this.ela.c.olhar.set(0, 0); this.cen.solta?.(); }
}
