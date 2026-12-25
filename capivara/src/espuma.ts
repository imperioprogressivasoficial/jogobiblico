/** Espuma do banho: nasce onde a esponja passa e vai se espalhando até cobrir ela toda, menos o rostinho. */
import * as THREE from 'three';
import type { Capivara } from './capivara';

interface Bolha { osso: number; p: THREE.Vector3; no: THREE.Vector3; zona: number; q: number; alvo: number; raio: number; cai: number; fase: number }
/** Distância entre as bolhas grandes. */
const VAO = 0.105;
/** Bolhas novas por segundo enquanto esfrega (cobre tudo em uns 8 segundos). */
const RITMO = 46;

export class Espuma {
  private readonly bolhas: Bolha[] = [];
  private readonly malha: THREE.InstancedMesh;
  private sobra = 0;
  private t = 0;
  /** Quantas bolhas ela tem agora. */
  n = 0;

  constructor(private readonly capi: Capivara) {
    this.espalha();
    this.malha = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, emissive: 0xa9c4d6, emissiveIntensity: 0.2 }), this.bolhas.length);
    this.malha.frustumCulled = false;
    this.malha.count = 0;
    this.malha.receiveShadow = true;
  }
  get obj(): THREE.Object3D { return this.malha; }
  /** Já não cabe mais espuma? */
  get cheia(): boolean { return this.n > this.bolhas.length * 0.93; }

  /** Pontos bem distribuídos na pele, presos ao osso de cada parte: a espuma acompanha o corpo. */
  private espalha(): void {
    const g = this.capi.pele;
    const [P, N, I, W, Z] = ['position', 'normal', 'skinIndex', 'skinWeight', 'aZona'].map((k) => g.getAttribute(k));
    const ordem = Array.from({ length: P.count }, (_, i) => i);
    let s = 7;
    for (let i = ordem.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    const casas = new Map<string, THREE.Vector3[]>();
    for (const i of ordem) {
      const p = new THREE.Vector3().fromBufferAttribute(P, i);
      const no = new THREE.Vector3().fromBufferAttribute(N, i);
      // rosto livre (olhos, nariz e boca), e nada embaixo da água nem nas costas, que não aparecem
      if (p.z > 0.12 && p.y > 1.06 && p.y < 1.74 && Math.abs(p.x) < 0.53) continue;
      if (p.y < 0.36 || no.z < -0.45) continue;
      const c = [p.x, p.y, p.z].map((v) => Math.floor(v / VAO));
      let perto = false;
      for (let a = -1; a < 2 && !perto; a++) for (let b = -1; b < 2 && !perto; b++) for (let d = -1; d < 2 && !perto; d++) perto = (casas.get(`${c[0] + a},${c[1] + b},${c[2] + d}`) ?? []).some((o) => o.distanceTo(p) < VAO);
      if (perto) continue;
      const k = c.join();
      casas.set(k, [...(casas.get(k) ?? []), p]);
      let osso = 0;
      for (let q = 1; q < 4; q++) if (W.getComponent(i, q) > W.getComponent(i, osso)) osso = q;
      s = (s * 16807) % 2147483647;
      this.bolhas.push({ osso: I.getComponent(i, osso), p, no, zona: Math.min(1, Z.getX(i) + Z.getY(i)), q: 0, alvo: 0, raio: 0.062 + (s % 1000) / 1000 * 0.05, cai: 0, fase: (s % 628) / 100 });
    }
  }

  /** Onde a bolha está no corpo dela agora. */
  private onde(b: Bolha, out: THREE.Vector3): THREE.Vector3 {
    const [x, y, z] = this.capi.pivo(b.osso);
    out.copy(b.p).addScaledVector(b.no, 0.03);
    // barriga cheia empurra a espuma para fora
    const g = Math.max(0, this.capi.peso) * 0.36 * Math.exp(-(((b.p.y - 0.58) / 0.34) ** 2)) * (1 - b.zona);
    out.x *= 1 + g; out.z *= 1 + g;
    out.set(out.x - x, out.y - y, out.z - z);
    out.applyMatrix4(this.capi.osso(b.osso).matrixWorld);
    out.y -= b.cai;
    return out;
  }

  /** Esfregando em p: cresce primeiro perto da esponja e vai tomando o corpo. */
  esfrega(p: THREE.Vector3, dt: number): void {
    this.sobra += dt * RITMO;
    if (this.sobra < 1) return;
    const v = new THREE.Vector3();
    const livres = this.bolhas.filter((b) => !b.alvo).map((b) => ({ b, d: this.onde(b, v).distanceTo(p) + Math.random() * 0.22 })).sort((a, b) => a.d - b.d);
    for (const { b } of livres.slice(0, Math.floor(this.sobra))) { b.alvo = 1; b.cai = 0; }
    this.sobra %= 1;
  }
  /** Água caindo de o: leva a espuma que está embaixo do chuveirinho. */
  enxagua(o: THREE.Vector3, dt: number): void {
    const v = new THREE.Vector3();
    const resto = this.n < this.bolhas.length * 0.08;
    for (const b of this.bolhas) {
      if (!b.alvo && b.q <= 0) continue;
      this.onde(b, v);
      if (resto || (v.y < o.y + 0.45 && Math.abs(v.x - o.x) < 0.42)) { b.alvo = 0; b.q -= dt * 2.4; b.cai += dt * 0.75; }
    }
  }
  limpa(): void { for (const b of this.bolhas) b.q = b.alvo = b.cai = 0; this.n = this.malha.count = 0; }

  passo(dt: number): void {
    this.t += dt;
    if (this.n || this.bolhas.some((b) => b.alvo)) this.capi.raiz.updateMatrixWorld();
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    let n = 0;
    for (const b of this.bolhas) {
      if (b.alvo) b.q = Math.min(1, b.q + dt * 3.2); else if (b.q > 0) b.q = Math.max(0, b.q - dt * 1.6);
      if (b.q <= 0) { b.cai = 0; continue; }
      // cresce com um pulinho e fica respirando de leve
      const k = b.alvo ? 1 + Math.sin(b.q * Math.PI) * 0.28 : 1;
      const r = b.raio * b.q * k * (1 + Math.sin(this.t * 2.2 + b.fase) * 0.05) * this.capi.tamanho;
      this.onde(b, v);
      m.makeScale(r, r * 0.94, r).setPosition(v);
      this.malha.setMatrixAt(n++, m);
    }
    this.n = n;
    this.malha.count = n;
    this.malha.visible = n > 0;
    if (n) this.malha.instanceMatrix.needsUpdate = true;
  }
}
