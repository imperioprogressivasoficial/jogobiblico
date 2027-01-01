/** Cão pastor: a criança leva ele com o dedo, e as ovelhinhas se afastam dele. Com calma, ele guia todas para o cercado. Chegar perto demais assusta a ovelhinha. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { macio, sorteio, v3 } from '../../jogos/novos/base';
import { ovelhinha } from '../../jogos/novos/ovelha';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele, canteiro, jogoDele, marca } from './base';

/** O pasto das ovelhas, o pasto dele (mais largo, para ele caber atrás delas) e o cercado com a porteira. */
const OX = 1.05, OZ0 = -1.05, OZ1 = 0.95, DX = 1.6, DZ0 = -1.3, DZ1 = 1.45;
const CERCA = -1.62, FUNDO = -2.72, LADO = 1.22, VAO = 0.42, TAM = 0.62, CORPO = 0.25, NELE = 0.5, VE = 1.35;
interface Ove { g: THREE.Group; x: number; z: number; vx: number; vz: number; ang: number; pulo: number; susto: number; aperto: number; passeia: number; px: number; pz: number; estado: 'vem' | 'solta' | 'entra' | 'dentro' }

class Pastor extends RodadaDele {
  private readonly ovelhas: Ove[] = []; private readonly molde = ovelhinha();
  private readonly pedras: { x: number; z: number; r: number }[] = [];
  private readonly luz = this.poe(marca(0xffe27a, 0.3)); private readonly portao: THREE.Group;
  private alvo: THREE.Vector3 | null = null; private vx = 0; private vz = 0; private nascidas = 0; private dentro = 0; private balido = 2;
  /** Há quanto tempo nenhuma entra. Demorou, a mais perto da porteira vai sozinha: ninguém fica preso no jogo. */
  private seca = 0;
  constructor(p: Palco) {
    const { nivel: n, fase: f } = p;
    super(p, [0, -3.25, 0], [0, 1.2, Math.PI], 0.5, [], 0.82);
    this.total = [5, 7, 9][n] + Math.floor(f / 6);
    this.tolera = [[2, 5], [3, 7], [4, 9]][n] as [number, number];
    p.meta(0, this.total);
    const pau = (o: Obra, de: number, ate: number, z: number) => { const q = Math.max(1, Math.round((ate - de) / 0.38)); o.cor(0xc99a5a, 0.85, 'madeira'); for (let i = 0; i <= q; i++) o.cubo(0.085, 0.5, 0.085, de + ((ate - de) * i) / q, 0, z, 0, 0, 0, 0.025); o.cor(0xdcb06c, 0.85, 'madeira'); for (const y of [0.16, 0.34]) o.cubo(ate - de, 0.07, 0.045, (de + ate) / 2, y, z, 0, 0, 0, 0.018); };
    this.obra((o) => {
      o.cor(0xe9d9a6, 0.95).cubo(LADO * 2, 0.012, CERCA - FUNDO, 0, 0.002, (CERCA + FUNDO) / 2, 0, 0, 0, 0.004);
      pau(o, -LADO, LADO, FUNDO); pau(o, -LADO, -VAO, CERCA); pau(o, VAO, LADO, CERCA);
      for (const x of [-LADO, LADO]) { o.cor(0xc99a5a, 0.85, 'madeira'); for (const k of [0.33, 0.66]) o.cubo(0.085, 0.5, 0.085, x, 0, FUNDO + (CERCA - FUNDO) * k, 0, 0, 0, 0.025); o.cor(0xdcb06c, 0.85, 'madeira'); for (const y of [0.16, 0.34]) o.cubo(0.045, 0.07, CERCA - FUNDO, x, y, (CERCA + FUNDO) / 2, 0, 0, 0, 0.018); }
      // os dois mourões da porteira, com uma bolinha colorida
      for (const x of [-VAO, VAO]) o.cor(0xa8703c, 0.8, 'madeira').cubo(0.12, 0.7, 0.12, x, 0, CERCA, 0, 0, 0, 0.03).cor(0xe8746a, 0.5).bola(0.075, x, 0.75, CERCA);
      // capim e florzinhas pelo pasto, baixinhos
      for (let i = 0; i < 16; i++) { const a = i * 2.4, x = Math.cos(a) * (0.5 + (i % 5) * 0.26), z = -0.1 + Math.sin(a) * (0.35 + (i % 4) * 0.25); o.cor(0x6fb255, 1).tubo(0, 0.02, 0.07, x, 0, z, 0.2, 0, 0.2, 5).tubo(0, 0.02, 0.08, x + 0.04, 0, z, -0.1, 0, -0.25, 5); if (i % 3 === 0) o.cor([0xfff3d8, 0xf08aa8, 0xffe27a][(i / 3) % 3 | 0], 0.8).bola(0.026, x + 0.02, 0.075, z + 0.03, 1, 0.6, 1); }
    });
    const g = new Obra(); pau(g, 0.06, VAO * 2 - 0.06, 0); this.portao = this.poe(g.fecha(), -VAO - 0.8, 0, CERCA + 0.1);
    if (n) for (const [x, z, r] of n === 1 ? (f % 2 ? [[0.45, -0.1, 0.3]] : [[-0.45, 0.05, 0.3]]) : f % 2 ? [[-0.55, -0.3, 0.3], [0.6, 0.35, 0.28]] : [[0.5, -0.35, 0.3], [-0.55, 0.3, 0.28]]) { this.pedras.push({ x, z, r }); this.poe(canteiro(r, f % 3 ? [0xf08aa8, 0xffe27a] : [0xb79be8, 0xfff3d8]), x, 0, z); }
    this.luz.visible = false;
    for (let i = 0; i < [2, 3, 4][n]; i++) this.nasce(true);
    p.fala('j_pr_pastor'); this.preso = 1;
  }
  vista() { return { alvo: v3(0, 0.1, -1.72), l: 4.15, a: 5.0, de: v3(0, 1.15, 1) }; }
  /** As primeiras já estão no pasto; as outras chegam andando pelos lados. */
  private nasce(ja = false): void {
    if (this.nascidas >= this.total) return;
    const i = this.nascidas++, l = i % 2 ? 1 : -1; let [x, z] = [0, 0];
    for (let t = 0; t < 40; t++) { x = l * sorteio(0.35, 0.95); z = sorteio(-0.75, 0.55); if (!this.pedras.some((q) => Math.hypot(q.x - x, q.z - z) < q.r + 0.34) && !this.ovelhas.some((q) => q.estado !== 'dentro' && Math.hypot(q.px - x, q.pz - z) < 0.55) && Math.hypot(this.dog.p.x - x, this.dog.p.z - z) > 0.95) break; }
    const g = this.poe(this.molde.clone()); g.scale.setScalar(TAM);
    const o: Ove = { g, x: ja ? x : l * 2.7, z, vx: 0, vz: 0, ang: -l * 1.2, pulo: Math.random(), susto: 0, aperto: 0, passeia: 1, px: x, pz: z, estado: ja ? 'solta' : 'vem' };
    g.position.set(o.x, 0, o.z); g.rotation.y = o.ang; if (ja) this.cresce(g, i * 0.08, 0.38, TAM); this.ovelhas.push(o);
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'sobe') { this.alvo = null; this.luz.visible = false; return; }
    const q = this.noPlano(d, 0); if (!q) return;
    this.alvo = v3(THREE.MathUtils.clamp(q.x, -DX, DX), 0, THREE.MathUtils.clamp(q.z, DZ0, DZ1)); this.luz.visible = true; this.luz.position.copy(this.alvo); this.parada = 0;
  };
  /** Até onde vai o corpo dele para o lado de (x, z): comprido na frente e atrás, estreito dos lados. */
  private corpo(x: number, z: number): number { const a = this.dog.c.raiz.rotation.y, l = Math.hypot(x, z) || 1, c = (x * Math.sin(a) + z * Math.cos(a)) / l; return 0.29 + (NELE - 0.29) * c * c; }
  /** Ele corre até o dedo, dá a volta nos canteiros e nunca encosta nas ovelhinhas. */
  private corre(dt: number): void {
    const e = this.dog.p, a = this.acabando ? null : this.alvo; let [qx, qz] = [0, 0];
    if (a && this.preso <= 0) {
      const d = Math.hypot(a.x - e.x, a.z - e.z), v = Math.min([2.0, 2.15, 2.3][this.nivel], d * 4.5); if (d > 0.05) { qx = ((a.x - e.x) / d) * v; qz = ((a.z - e.z) / d) * v; }
      for (const o of this.pedras) { const x = e.x - o.x, z = e.z - o.z, l = Math.hypot(x, z) || 1, perto = l - o.r - NELE; if (perto < 0.28 && qx * x + qz * z < 0) { const s = Math.sign(qx * -z + qz * x) || 1, k = (1 - Math.max(0, perto) / 0.28) * Math.hypot(qx, qz); qx += (-z / l) * s * k; qz += (x / l) * s * k; } }
    }
    // perto de uma ovelhinha ele vai devagarinho, como cão pastor de verdade
    for (const o of this.ovelhas) { if (o.estado !== 'solta') continue; const x = o.x - e.x, z = o.z - e.z, l = Math.hypot(x, z) || 1, vai = (qx * x + qz * z) / l; if (vai > 0 && l < 1.35) { const s = vai * (1 - THREE.MathUtils.clamp((l - this.corpo(x, z) - CORPO) / 0.6, 0.12, 1)); qx -= (x / l) * s; qz -= (z / l) * s; } }
    const k = 1 - Math.exp(-dt * (qx || qz ? 9 : 12)); this.vx += (qx - this.vx) * k; this.vz += (qz - this.vz) * k;
    let [x, z] = [e.x + this.vx * dt, e.z + this.vz * dt];
    for (const o of this.pedras) { const u = x - o.x, w = z - o.z, l = Math.hypot(u, w) || 1, m = o.r + NELE; if (l < m) { x = o.x + (u / l) * m; z = o.z + (w / l) * m; } }
    for (const o of this.ovelhas) if (o.estado !== 'dentro') { const u = x - o.x, w = z - o.z, l = Math.hypot(u, w) || 1, m = this.corpo(u, w) + CORPO; if (l < m) { x = o.x + (u / l) * m; z = o.z + (w / l) * m; } }
    x = THREE.MathUtils.clamp(x, -DX, DX); z = THREE.MathUtils.clamp(z, DZ0, DZ1);
    const v = Math.hypot(this.vx, this.vz); if (v > 0.12) this.dog.angulo = Math.atan2(this.vx, this.vz);
    e.x = x; e.z = z;
  }
  private bando(dt: number): void {
    const e = this.dog.p, [forca, max] = [[7.5, 8.5, 9.5][this.nivel], [1.15, 1.35, 1.55][this.nivel]];
    this.seca += dt; const soltas = this.ovelhas.filter((o) => o.estado === 'solta'), ajuda = this.seca > [11, 15, 19][this.nivel] && soltas.length ? soltas.reduce((a, b) => (Math.hypot(a.x, a.z - CERCA) < Math.hypot(b.x, b.z - CERCA) ? a : b)) : null;
    for (const o of this.ovelhas) {
      if (o.estado === 'dentro') continue;
      let [ax, az] = [0, 0]; o.susto = Math.max(0, o.susto - dt);
      if (o.estado === 'solta') {
        const u = o.x - e.x, w = o.z - e.z, d = Math.hypot(u, w) || 1;
        if (d < VE) { const k = (1 - d / VE) * forca + 0.9; ax += (u / d) * k; az += (w / d) * k; }
        // apertou demais: ela leva um susto e sai correndo
        o.aperto = d < this.corpo(u, w) + CORPO + 0.03 && this.alvo && (this.alvo.x - e.x) * u + (this.alvo.z - e.z) * w > 0.25 * d ? o.aperto + dt : Math.max(0, o.aperto - dt * 2);
        if (o.aperto > [0.75, 0.6, 0.5][this.nivel] && !o.susto && this.preso <= 0 && !this.acabando) { o.aperto = 0; o.susto = 2.6; o.vx += (u / d) * 1.3; o.vz += (w / d) * 1.3; this.errou(); this.m.som.fx('../../bichos/me1', 0.42, 1.35); this.p.letreiro('Calma!', v3(o.x, 0.95, o.z), '#fff3d8'); }
        // encostada na cerca da frente, ela vai escorregando para a porteira (se ele não estiver no caminho)
        if (d < VE + 0.15 && o.z < -0.45 && Math.abs(o.x) > 0.2 && (e.x - o.x) * -o.x < 0.25) ax -= Math.sign(o.x) * [5.2, 4.2, 3.4][this.nivel] * THREE.MathUtils.clamp((-0.45 - o.z) / 0.4, 0, 1);
        if (o === ajuda) { const x = -o.x, z = CERCA + 0.5 - o.z, m = Math.hypot(x, z) || 1; ax += (x / m) * 4.5; az += (z / m) * 4.5; }
        // passeia devagar quando ninguém chega perto, sem ficar nos cantos
        if (d > VE) { o.passeia -= dt; if (o.passeia < 0) { o.passeia = sorteio(2, 4.5); o.px = THREE.MathUtils.clamp(o.x + sorteio(-0.5, 0.5), -0.85, 0.85); o.pz = THREE.MathUtils.clamp(o.z + sorteio(-0.45, 0.45), -0.7, 0.6); } const m = Math.hypot(o.px - o.x, o.pz - o.z); if (m > 0.08) { ax += ((o.px - o.x) / m) * 0.75; az += ((o.pz - o.z) / m) * 0.75; } }
        // na frente da porteira ela já enxerga o cercado e entra
        const larga = [0.72, 0.56, 0.46][this.nivel]; if (o.z < CERCA + 0.72 && Math.abs(o.x) < larga) { o.estado = 'entra'; }
      } else if (o.estado === 'entra') { const dentro = o.z < CERCA + 0.34, x = 0, z = dentro || Math.abs(o.x) < 0.14 ? CERCA - 0.34 : CERCA + 0.42, m = Math.hypot(x - o.x, z - o.z) || 1; ax = ((x - o.x) / m) * 7; az = ((z - o.z) / m) * 7; if (o.z < CERCA - 0.24) { this.entrou(o); continue; } }
      else { const m = Math.hypot(o.px - o.x, o.pz - o.z) || 1; ax = ((o.px - o.x) / m) * 4; az = ((o.pz - o.z) / m) * 4; if (Math.abs(o.x) < OX + 0.15) { o.estado = 'solta'; o.passeia = 1.5; } }
      for (const q of this.ovelhas) { if (q === o || q.estado === 'dentro') continue; const u = o.x - q.x, w = o.z - q.z, d = Math.hypot(u, w) || 1; if (d < 0.6) { const k = (1 - d / 0.6) * 5; ax += (u / d) * k; az += (w / d) * k; } }
      for (const q of this.pedras) { const u = o.x - q.x, w = o.z - q.z, d = Math.hypot(u, w) || 1; if (d < q.r + 0.42) { const k = (1 - (d - q.r) / 0.42) * 5; ax += (u / d) * k; az += (w / d) * k; } }
      const atrito = Math.exp(-dt * 3.6); o.vx = (o.vx + ax * dt) * atrito; o.vz = (o.vz + az * dt) * atrito;
      const v = Math.hypot(o.vx, o.vz), m = max * (o.susto > 1.9 ? 1.5 : 1); if (v > m) { o.vx *= m / v; o.vz *= m / v; }
      o.x += o.vx * dt; o.z += o.vz * dt;
      for (const q of this.pedras) { const u = o.x - q.x, w = o.z - q.z, d = Math.hypot(u, w) || 1, f = q.r + CORPO; if (d < f) { o.x = q.x + (u / d) * f; o.z = q.z + (w / d) * f; } }
      for (const q of this.ovelhas) { if (q === o || q.estado === 'dentro') continue; const u = o.x - q.x, w = o.z - q.z, d = Math.hypot(u, w) || 1; if (d < CORPO * 1.9) { o.x = q.x + (u / d) * CORPO * 1.9; o.z = q.z + (w / d) * CORPO * 1.9; } }
      { const u = o.x - e.x, w = o.z - e.z, d = Math.hypot(u, w) || 1, f = this.corpo(u, w) + CORPO - 0.02; if (d < f && o.estado !== 'vem') { o.x = e.x + (u / d) * f; o.z = e.z + (w / d) * f; } }
      if (o.estado === 'solta') { o.x = THREE.MathUtils.clamp(o.x, -OX, OX); o.z = THREE.MathUtils.clamp(o.z, OZ0, OZ1); }
      this.saltita(o, dt);
    }
  }
  /** Anda aos pulinhos, virada para onde vai. */
  private saltita(o: Ove, dt: number): void {
    const v = Math.hypot(o.vx, o.vz); if (v > 0.09) { const a = Math.atan2(o.vx, o.vz), d = Math.atan2(Math.sin(a - o.ang), Math.cos(a - o.ang)); o.ang += d * (1 - Math.exp(-dt * 7)); }
    o.pulo = (o.pulo + dt * (1.1 + v * 1.9) * Math.min(1, v * 6)) % 1; const s = Math.sin(o.pulo * Math.PI), q = Math.min(1, v * 2.2);
    o.g.position.set(o.x, s * 0.085 * q, o.z); o.g.rotation.set(Math.cos(o.pulo * Math.PI) * -0.07 * q, o.ang, 0);
  }
  /** Passou da porteira: vai sozinha para o lugarzinho dela, os do fundo primeiro. */
  private entrou(o: Ove): void {
    this.seca = 0; o.estado = 'dentro'; const i = this.dentro++, cols = 5, l = Math.floor(i / cols), ordem = [-2, 2, -1, 1, 0][i % cols], x = ordem * 0.44, z = l ? CERCA - 0.3 : FUNDO + 0.3, de = { x: o.x, z: o.z, a: o.ang }, a = Math.atan2(x - de.x, z - de.z), d = Math.hypot(x - de.x, z - de.z), ultima = this.dentro >= this.total, n = Math.max(2, Math.round(d / 0.28)), vira = (b: number, c: number, k: number) => b + Math.atan2(Math.sin(c - b), Math.cos(c - b)) * k;
    this.anima(Math.max(0.35, d / 1.15), (k) => { const e = macio(k); o.g.position.set(de.x + (x - de.x) * e, Math.abs(Math.sin(k * Math.PI * n)) * 0.08, de.z + (z - de.z) * e); o.g.rotation.set(0, vira(de.a, a, Math.min(1, k * 4)), 0); }, () => { this.anima(0.45, (k) => { o.g.rotation.y = vira(a, ordem * -0.12, macio(k)); }); });
    this.m.som.fx('../../bichos/me1', 0.34, 1.05 + (i % 4) * 0.08);
    this.acertou(v3(0, 0.95, CERCA), 10, !ultima); if (this.dentro % 2) this.late('curto', true, true);
    if (!ultima) { this.depois(0.5, () => this.nasce()); return; }
    this.feito = this.total; this.p.meta(this.total, this.total); this.luz.visible = false; this.alvo = null;
    const px = this.portao.position.x; this.depois(0.9, () => { this.m.som.fx('mole2', 0.25, 0.9); this.anima(0.6, (k) => { this.portao.position.x = px + (-VAO - px) * macio(k); }); });
    this.depois(1.0, () => { this.dog.angulo = 0; this.jeito = 'senta'; this.late('feliz'); }); this.vence(1.5);
  }
  protected roda(dt: number): void {
    this.corre(dt); this.bando(dt);
    if (this.luz.visible) this.luz.scale.setScalar(1 + Math.sin(this.t * 7) * 0.07);
    if ((this.balido -= dt) < 0) { this.balido = sorteio(5, 9); this.m.som.fx('../../bichos/me1', 0.16, sorteio(0.95, 1.25)); }
    this.p.olhar.set(THREE.MathUtils.clamp(this.dog.p.x * 0.3, -0.5, 0.5), -0.35); this.lulu.olhar.set(0, -0.05);
  }
  /** Para onde ele deve ir agora: atrás da ovelhinha mais perto da porteira, do lado de lá. */
  private certo(): THREE.Vector3 | null {
    const l = this.ovelhas.filter((o) => o.estado === 'solta'); if (!l.length) return null;
    const e = this.dog.p, o = l.reduce((a, b) => (Math.hypot(a.x, a.z - CERCA) < Math.hypot(b.x, b.z - CERCA) ? a : b));
    const gx = 0, gz = Math.abs(o.x) > 0.4 && o.z < -0.75 ? o.z - 0.05 : CERCA + 0.45, u = o.x - gx, w = o.z - gz, d = Math.hypot(u, w) || 1, tx = o.x + (u / d) * 1.0, tz = o.z + (w / d) * 1.0;
    // se ela está no meio do caminho, dá a volta por fora
    const ax = tx - e.x, az = tz - e.z, q = Math.hypot(ax, az) || 1, k = THREE.MathUtils.clamp(((o.x - e.x) * ax + (o.z - e.z) * az) / (q * q), 0, 1), fx = e.x + ax * k - o.x, fz = e.z + az * k - o.z, f = Math.hypot(fx, fz);
    if (q > 0.3 && f < 0.9 && k > 0.02 && k < 1) { let [nx, nz] = f > 0.05 ? [fx / f, fz / f] : [-az / q, ax / q]; if (Math.abs(o.x + nx * 1.15) > DX) { nx = -nx; nz = -nz; } return v3(THREE.MathUtils.clamp(o.x + nx * 1.15, -DX, DX), 0, THREE.MathUtils.clamp(o.z + nz * 1.15, DZ0, DZ1)); }
    return v3(THREE.MathUtils.clamp(tx, -DX, DX), 0, THREE.MathUtils.clamp(tz, DZ0, DZ1));
  }
  /** De vez em quando recua, como uma criança faria, para elas se espalharem de novo. */
  piloto(): void { this.alvo = this.preso > 0 ? null : this.t % 13 > 10.8 ? v3(0, 0, DZ1) : this.certo(); this.parada = 0; }
  gesto() { const a = this.preso > 0 || this.acabando ? null : this.certo(); return a ? { de: v3(this.dog.p.x, 0.15, this.dog.p.z), ate: a } : null; }
}
export const pastorDele = jogoDele('pastor', 'Cão pastor', 15, (p) => new Pastor(p), 62);
