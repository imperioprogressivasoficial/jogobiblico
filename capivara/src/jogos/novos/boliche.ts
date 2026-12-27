/** Boliche: puxa a bola para trás, mira e solta. Os pinos batem uns nos outros e caem de verdade. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, sorteio, um, v3 } from './base';

const RB = 0.24, RP = 0.115, LARGA = 1.02, INICIO = 1.45;
function pino(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(0xfdf8ec, 0.3).torno([[0, 0], [0.085, 0], [0.115, 0.1], [0.135, 0.24], [0.115, 0.4], [0.062, 0.52], [0.06, 0.58], [0.085, 0.68], [0.072, 0.77], [0, 0.81]], 0, 0, 0, 22);
  o.cor(cor, 0.4).aro(0.066, 0.014, 0, 0.51, 0, Math.PI / 2).aro(0.061, 0.014, 0, 0.56, 0, Math.PI / 2);
  return o.fecha();
}
function bolao(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(cor, 0.22).bola(RB, 0, 0, 0, 1, 1, 1, 0, 0, 0, 30);
  o.cor(0x2b2422, 0.7); for (const [a, b] of [[0, 0.28], [0.32, 0.06], [-0.32, 0.06]]) { const n = v3(Math.sin(a), 0.85, b + 0.3).normalize().multiplyScalar(RB * 0.985); o.bola(0.033, n.x, n.y, n.z); }
  o.cor(0xffffff, 0.3).bola(0.05, -0.09, 0.16, 0.13, 1, 0.7, 0.6, 0, 0, 0.6);
  return o.fecha();
}
interface Pino { o: THREE.Group; x: number; z: number; vx: number; vz: number; cai: number; dir: number; fora: boolean }

class Boliche extends Rodada {
  readonly pinos: Pino[] = [];
  readonly bola: THREE.Group;
  private vel = v3();
  private estado: 'mira' | 'rola' | 'espera' = 'mira';
  private puxa: { x: number; z: number } | null = null;
  private readonly seta: THREE.Group;
  private readonly pontos: THREE.Mesh[] = [];
  private tempo = 0;
  private jogada = 0;
  private readonly rodadas: number;
  private rodada = 0;
  private readonly cones: { o: THREE.Group; x: number; z: number; a: number; v: number }[] = [];
  private readonly rolagem = new THREE.Quaternion();
  private readonly quantos: number;
  constructor(p: Palco) {
    super(p, [-1.66, -1.75, 0.6], [[VIZINHOS[p.fase % 4], 1.66, -1.85, -0.6, 0.74], [VIZINHOS[(p.fase + 1) % 4], 1.72, -3.5, -0.5, 0.68]], 0.86);
    const { nivel: n, fase: f } = p;
    this.quantos = n === 0 ? (f < 4 ? 3 : 6) : f < 4 && n === 1 ? 6 : 10;
    this.rodadas = [3, 3, 4][n];
    this.total = this.quantos * this.rodadas;
    this.tolera = [Math.ceil(this.total * [0.25, 0.2, 0.18][n]), Math.ceil(this.total * 0.5)];
    p.meta(0, this.total);
    this.obra((o) => {
      o.cor(0xe2b27a, 0.35, 'madeira'); for (let i = 0; i < 7; i++) o.varia(0.05).cubo((LARGA * 2) / 7 - 0.006, 0.06, 7.4, (i - 3) * ((LARGA * 2) / 7), 0, -1.2, 0, 0, 0, 0.008).cor(0xe2b27a, 0.35, 'madeira');
      for (const s of [-1, 1]) { o.cor(0x5d8fc9, 0.6).cubo(0.16, 0.2, 7.4, s * (LARGA + 0.1), 0, -1.2, 0, 0, 0, 0.05); for (let i = 0; i < 9; i++) o.cor(0xfff3d8, 0.7).bola(0.045, s * (LARGA + 0.1), 0.2, 1.9 - i * 0.78, 1, 0.5, 1); }
      o.cor(0xd9574b, 0.6).cubo(2.6, 0.95, 0.12, 0, 0.62, -4.85, 0, 0, 0, 0.05); o.cor(0xfff3d8, 0.8).cubo(2.3, 0.6, 0.05, 0, 0.8, -4.78, 0, 0, 0, 0.03); for (const s of [-1, 1]) o.cor(0xd9574b, 0.6).cubo(0.16, 1.5, 0.3, s * 1.24, 0, -4.8, 0, 0, 0, 0.05);
      o.cor(0xc98a45, 0.6); for (let i = -2; i <= 2; i++) o.cubo(0.06, 0.012, 0.22, i * 0.28, 0.056, 0.2 - Math.abs(i) * 0.12, 0, 0, 0, 0.005);
    });
    const deco = this.obra((o) => { for (const [i, x] of [-0.78, -0.39, 0, 0.39, 0.78].entries()) o.cor([0xe2574b, 0xf4c440, 0x62b356, 0x4f8fd4, 0x8d6bc9][i], 0.5).bola(0.13, x, 1.1, -4.73, 1, 1, 0.4); });
    deco.name = 'placar';
    this.bola = this.poe(bolao(um([0x4a7fd0, 0xd9483f, 0x8a5cc4, 0x3f9d98])), 0, RB + 0.06, INICIO);
    const s = new Obra();
    s.cor(0xffe27a, 0.6, 'liso', 0.25); const t = new THREE.Shape(); t.moveTo(-0.17, 0); t.lineTo(0.17, 0); t.lineTo(0, 0.3); t.closePath(); s.forma(t, 0.03, 0, 0, 0, -Math.PI / 2, 0, 0, 1, 0.01);
    this.seta = this.poe(s.fecha(), 0, 0.09, 0);
    this.seta.visible = false;
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.9 })); b.rotation.x = -Math.PI / 2; b.visible = false; this.pontos.push(this.poe(b, 0, 0.075, 0)); }
    const cones = n === 0 ? 0 : n === 1 ? (f > 4 ? 1 : 0) : 1 + (f > 6 ? 1 : 0);
    for (let i = 0; i < cones; i++) { const o = new Obra(); o.cor(0xf08a3a, 0.5).torno([[0, 0], [0.16, 0], [0.16, 0.03], [0.11, 0.03], [0.03, 0.4], [0, 0.41]], 0, 0, 0, 20); o.cor(0xffffff, 0.6).torno([[0.082, 0.16], [0.058, 0.27]], 0, 0, 0, 20); this.cones.push({ o: this.poe(o.fecha(), 0, 0.06, -0.9 - i * 1.1), x: 0, z: -0.9 - i * 1.1, a: i * 2, v: 0.8 + n * 0.25 + i * 0.3 }); }
    p.fala('j_boliche');
    this.arma();
  }
  vista() { return { alvo: v3(0, 0.55, -1.05), l: 3.35, a: 4.6, de: v3(0, 0.62, 1) }; }
  private arma(): void {
    for (const q of this.pinos.splice(0)) q.o.removeFromParent();
    const linhas = this.quantos === 3 ? 2 : this.quantos === 6 ? 3 : 4;
    const molde = pino(0xd9483f);
    for (let l = 0; l < linhas; l++) for (let i = 0; i <= l; i++) {
      const [x, z] = [(i - l / 2) * 0.42, -3.1 - l * 0.36];
      const o = this.poe(molde.clone(), x, 0.06, z);
      this.pinos.push({ o, x, z, vx: 0, vz: 0, cai: 0, dir: 0, fora: false });
      this.cresce(o, 0.1 + this.pinos.length * 0.04, 0.34);
    }
    this.jogada = 0;
  }
  private volta(): void { this.estado = 'mira'; this.vel.set(0, 0, 0); this.bola.position.set(0, RB + 0.06, INICIO); this.bola.visible = true; this.cresce(this.bola, 0, 0.3); this.puxa = null; this.m.som.fx('rom1', 0.2, 1.6); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (this.estado !== 'mira') return;
    const q = this.noPlano(d, RB);
    if (!q) return;
    if (tipo === 'desce') { this.puxa = { x: q.x, z: q.z }; return; }
    if (!this.puxa) return;
    // tanto faz puxar para trás ou empurrar para a frente: a bola sempre vai para os pinos
    const atras = q.z > this.puxa.z;
    const [dx, dz] = atras ? [this.puxa.x - q.x, q.z - this.puxa.z] : [q.x - this.puxa.x, this.puxa.z - q.z];
    const forca = Math.min(1, Math.hypot(dx, dz) / 0.6);
    const ang = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.42, 0.42);
    if (tipo === 'anda') {
      this.bola.position.set(atras ? -Math.sin(ang) * forca * 0.35 : 0, RB + 0.06, INICIO + (atras ? forca * 0.3 : 0));
      this.mostra(forca > 0.12 ? ang : null);
      return;
    }
    this.mostra(null);
    this.puxa = null;
    if (forca < 0.16) { this.bola.position.set(0, RB + 0.06, INICIO); return; }
    this.lanca(ang, 0.6 + 0.4 * forca);
  };
  private mostra(a: number | null): void {
    this.seta.visible = a !== null;
    this.pontos.forEach((p, i) => { p.visible = a !== null; if (a !== null) p.position.set(Math.sin(a) * (0.5 + i * 0.36), 0.075, INICIO - Math.cos(a) * (0.5 + i * 0.36)); });
    if (a !== null) { this.seta.position.set(Math.sin(a) * 3.05, 0.09, INICIO - Math.cos(a) * 3.05); this.seta.rotation.y = -a; }
  }
  lanca(ang: number, forca: number): void {
    this.estado = 'rola';
    this.tempo = 0;
    this.jogada++;
    this.vel.set(Math.sin(ang) * 6.2 * forca, 0, -Math.cos(ang) * 6.2 * forca);
    this.alcance = 1;
    this.m.som.fx('rom1', 0.5, 1.1);
    this.turma[0].c.agir('palmas');
  }
  private bate(q: Pino, nx: number, nz: number, f: number): void {
    q.vx += nx * f; q.vz += nz * f;
    if (!q.cai) { q.cai = 0.001; q.dir = Math.atan2(nx, nz); this.m.som.fx('toc', Math.min(0.6, 0.25 + f * 0.1), sorteio(1.2, 1.6)); this.acertou(v3(q.x, 0.9, q.z), 5); }
  }
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    for (const c of this.cones) { c.a += dt * c.v; c.x = Math.sin(c.a) * 0.72; c.o.position.x = c.x; c.o.rotation.z = -Math.cos(c.a) * 0.1; }
    const n = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / n;
    const b = this.bola.position;
    for (let k = 0; k < n; k++) {
      if (this.estado === 'rola') {
        b.x += this.vel.x * h; b.z += this.vel.z * h;
        if (b.z > -4.6) { if (Math.abs(b.x) > LARGA - RB) { b.x = Math.sign(b.x) * (LARGA - RB); this.vel.x *= -0.72; this.m.som.fx('toc', 0.25, 0.8); } }
        for (const c of this.cones) { const [dx, dz] = [b.x - c.x, b.z - c.z]; const e = Math.hypot(dx, dz); if (e < RB + 0.13 && this.vel.z < 0) { const [nx, nz] = [dx / e, dz / e]; const v = this.vel.x * nx + this.vel.z * nz; if (v < 0) { this.vel.x -= 1.3 * v * nx; this.vel.z = Math.min(-2.2, this.vel.z - 0.9 * v * nz); this.m.som.fx('boing', 0.3, 1.3); this.pula(c.o, 0.3, 0.5); } } }
        for (const q of this.pinos) { if (q.fora) continue; const [dx, dz] = [q.x - b.x, q.z - b.z]; const e = Math.hypot(dx, dz) || 1; if (e < RB + RP && q.cai < 0.4) { const v = Math.max(1.2, (this.vel.x * dx + this.vel.z * dz) / e); this.bate(q, dx / e, dz / e, v * 0.85); this.vel.x -= (dx / e) * v * 0.16; this.vel.z -= (dz / e) * v * 0.1; } }
      }
      for (const q of this.pinos) {
        if (!q.cai || q.fora) continue;
        q.x += q.vx * h; q.z += q.vz * h;
        const a = Math.exp(-h * 2.6); q.vx *= a; q.vz *= a;
        if (Math.abs(q.x) > LARGA - 0.1 && q.z > -4.7) { q.x = Math.sign(q.x) * (LARGA - 0.1); q.vx *= -0.5; }
        for (const w of this.pinos) { if (w === q || w.fora) continue; const [dx, dz] = [w.x - q.x, w.z - q.z]; const e = Math.hypot(dx, dz) || 1; const toca = RP * 2 + Math.min([0.2, 0.12, 0.06][this.nivel], q.cai * 0.34) * (w.cai ? 0 : 1); if (e < toca && !w.cai) { const v = (q.vx * dx + q.vz * dz) / e; if (v > 0.5) { this.bate(w, dx / e, dz / e, v * 0.58); q.vx -= (dx / e) * v * 0.45; q.vz -= (dz / e) * v * 0.45; } } }
      }
    }
    if (this.estado === 'rola') {
      this.tempo += dt;
      const v = Math.hypot(this.vel.x, this.vel.z);
      this.rolagem.setFromAxisAngle(v3(this.vel.z, 0, -this.vel.x).normalize(), (v * dt) / RB);
      this.bola.quaternion.premultiply(this.rolagem);
      if (b.z < -4.6) { this.bola.position.y -= dt * 3; if (b.z < -5.1) this.bola.visible = false; }
      if (this.tempo > 2.6 || (b.z < -5.2 && this.tempo > 1.9)) this.confere();
    }
    for (const q of this.pinos) {
      if (!q.cai) { q.o.position.set(q.x, 0.06, q.z); continue; }
      q.cai = Math.min(1.7, q.cai + dt * (2.2 + q.cai * 7));
      const a = Math.min(Math.PI / 2, q.cai);
      const quica = q.cai >= 1.7 ? 0 : Math.max(0, Math.sin((q.cai - 1.35) * 9)) * 0.03;
      q.o.position.set(q.x, 0.06 + Math.sin(a) * 0.12 + quica, q.z);
      q.o.rotation.set(0, 0, 0);
      q.o.rotateOnWorldAxis(v3(Math.cos(q.dir), 0, -Math.sin(q.dir)), a);
    }
    this.p.olhar.set(THREE.MathUtils.clamp(0.4 + b.x * 0.3, -0.7, 0.8), -0.2);
  }
  private confere(): void {
    if (this.acabando) return;
    this.estado = 'espera';
    const resta = this.pinos.filter((q) => !q.cai).length;
    if (!resta && this.jogada === 1) { this.p.fala('j_strike'); this.p.ganha(20, v3(0, 1.3, -3), '#fff2a8'); this.m.brilhos(8); this.ela.c.agir('comemora'); }
    // os derrubados saem; quem ficou espera a segunda bola
    for (const q of this.pinos) if (q.cai) { q.fora = true; this.some(q.o, 0.1, 0.25); }
    const troca = !resta || this.jogada >= 2;
    if (troca) {
      this.erros += resta;
      this.rodada++;
      this.feito += resta;
      this.p.meta(this.feito, this.total);
      if (this.rodada >= this.rodadas) { this.vence(0.5); return; }
    }
    this.depois(0.45, () => { if (troca) this.arma(); this.volta(); });
  }
  gesto() {
    if (this.estado !== 'mira') return null;
    // mira no meio dos que estão em pé, desviando do cone
    const pe = this.pinos.filter((q) => !q.cai && !q.fora);
    if (!pe.length) return null;
    const alvo = pe.reduce((a, q) => (q.z > a.z ? q : a), pe[0]);
    const a = Math.atan2(alvo.x + (alvo.x ? 0 : 0.05), INICIO - alvo.z);
    return { de: v3(0, RB, INICIO), ate: v3(-Math.sin(a) * 0.55, RB, INICIO + Math.cos(a) * 0.55) };
  }
}
export const boliche: Jogo = { id: 'boliche', tipo: 'agilidade', abre: 5, nome: 'Boliche dos amigos', foco: 45, icone: 'j_boliche', cria: (p) => new Boliche(p), objeto: () => { const g = new THREE.Group(); const a = pino(0xd9483f), b = bolao(0x4a7fd0); a.position.set(0.16, 0, -0.1); b.position.set(-0.2, RB, 0.16); g.add(a, b); return g; } };
