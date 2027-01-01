/** Cabo de guerra: ele puxa a corda com a boca, contra um amigo de cada vez. Um toque de um lado, um do outro, no ritmo. */
import * as THREE from 'three';
import { chegaDeLado } from '../../abraco';
import { Obra } from '../../festas/obra';
import type { Ator } from '../../jogos/ator';
import { macio, v3, type Quem } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele, jogoDele } from './base';

/** Cada volta é com um amigo mais forte. */
const RIVAIS: Quem[] = ['coelho', 'jumento', 'leao'];
const DX = -1.02, AX = 1.0, Z = -0.1, ANDA = 0.46, PZ = 1.5, PX = 0.78, FORA = 2.75;
const CORES = [0x5b9bd8, 0xe8746a];
interface Pedal { g: THREE.Group; luz: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; p: THREE.Vector3 }
function pedal(cor: number): THREE.Group {
  const o = new Obra(); o.cor(0xfff3d8, 0.8).tubo(0.43, 0.46, 0.06, 0, 0, 0, 0, 0, 0, 40).cor(cor, 0.5).tubo(0.37, 0.39, 0.06, 0, 0.04, 0, 0, 0, 0, 40).cor(0xfff3d8, 0.7).bola(0.13, 0, 0.1, 0.06, 1.15, 0.22, 0.95);
  for (const [x, z] of [[-0.17, -0.06], [-0.065, -0.17], [0.065, -0.17], [0.17, -0.06]]) o.bola(0.058, x, 0.1, z, 0.9, 0.4, 1.15);
  return o.fecha();
}
const GOMOS = 18;
/** A corda é de gominhos de duas cores, para ficar esticada na briga e mole quando alguém solta. */
function corda(): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.034, 1, 9), new THREE.MeshStandardMaterial({ roughness: 0.95 }), GOMOS);
  for (let i = 0; i < GOMOS; i++) m.setColorAt(i, new THREE.Color(i % 2 ? 0xe2b878 : 0xc68f4a));
  m.castShadow = true; m.frustumCulled = false; return m;
}
class Cabo extends RodadaDele {
  private readonly corda = this.poe(corda());
  private readonly laco: THREE.Group;
  /** O lugar de sempre dos antebraços e dos ombros de cada amigo. */
  private readonly repouso: THREE.Vector3[][];
  private readonly pedais: Pedal[] = [];
  private readonly anel: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly puxoes: number; private readonly tempo: number; private readonly folga: number;
  private volta = 0; private foi = 0; private lado = 0; private iguais = 1; private bate = 9;
  /** Quanto a fita já andou para o lado dele (0 a 1), e quanto escapou num erro. */
  private u = 0; private escapou = 0; private tranco = 0; private joga = false;
  /** A ponta da corda na mão do amigo (1) ou caída na grama (0). */
  private pega = 1;
  constructor(p: Palco) {
    const { nivel: n, fase: f } = p;
    super(p, [-0.05, -1.75, 0], [DX, Z, Math.PI / 2], 0.78, RIVAIS.map((q) => [q, FORA, Z, -Math.PI / 2, 0.68] as [Quem, number, number, number, number]), 0.88);
    this.puxoes = [4, 5, 6][n] + Math.floor(f / 4); this.total = this.puxoes * 3;
    this.tolera = [[2, 5], [3, 7], [4, 9]][n] as [number, number];
    this.tempo = [1, 0.98, 0.76][n] - f * 0.01; this.folga = [9, 0.3, 0.22][n];
    p.meta(0, this.total);
    this.turma.forEach((a, i) => {
      a.c.raiz.visible = !i; if (!i) a.poe(AX, Z, -Math.PI / 2);
      a.pose = (q) => { if (this.atual !== a) return; const k = this.pega, t = this.tranco; for (const l of [1, -1] as const) q.braco(l, 0.2 * k, 0.6 * k); q.gira('peito', (0.05 + 0.16 * t) * k, 0, 0); };
    });
    this.repouso = this.turma.map((x) => [9, 10, 4, 5].map((o) => x.c.osso(o).position.clone()));
    // no chão: a risca do meio e a risca da vitória, do lado dele
    this.obra((o) => { o.cor(0xfff8ea, 0.95).cubo(0.055, 0.012, 1.0, this.meio(0), 0.002, Z, 0, 0, 0, 0.004).cor(0xf4c440, 0.9).cubo(0.07, 0.012, 1.0, this.meio(1), 0.002, Z, 0, 0, 0, 0.004); });
    const l = new Obra(); l.cor(0xe2574b, 0.85, 'pano').bola(0.055, 0, 0, 0).cubo(0.1, 0.24, 0.02, -0.045, -0.26, 0.03, 0, 0, -0.16, 0.008).cubo(0.1, 0.24, 0.02, 0.045, -0.26, 0.03, 0, 0, 0.16, 0.008); this.laco = this.poe(l.fecha());
    CORES.forEach((cor, i) => {
      const g = this.poe(pedal(cor), i ? PX : -PX, 0, PZ), luz = new THREE.Mesh(new THREE.CircleGeometry(0.4, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      luz.position.y = 0.145; g.add(luz); this.cresce(g, i * 0.1); this.pedais.push({ g, luz, p: g.position });
    });
    this.anel = this.poe(new THREE.Mesh(new THREE.RingGeometry(0.43, 0.49, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff3a8, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })), 0, 0.15, PZ);
    this.lulu.baixa = 0.55; this.lulu.boca = 'fechada'; this.lulu.abana = 1;
    p.fala('j_pr_cabo');
    this.preso = 1; this.depois(1, () => this.comeca());
  }
  private get atual(): Ator { return this.turma[this.volta]; }
  private meio(u: number): number { return 0.06 - u * ANDA; }
  vista() { return { alvo: v3(0, 1.0, 0), l: 3.7, a: 3.9, de: v3(0, 0.5, 1) }; }
  private comeca(): void { this.joga = true; this.foi = 0; this.lado = Math.random() < 0.5 ? 0 : 1; this.iguais = 1; this.bate = this.tempo * 1.4; this.preso = 0; }
  private outra(): void {
    // no fácil é sempre um de cada lado; no difícil às vezes repete, e é preciso olhar
    const repete = this.iguais < 2 && Math.random() < [0, 0.12, 0.34][this.nivel];
    if (repete) this.iguais++; else { this.lado = 1 - this.lado; this.iguais = 1; }
    this.bate = this.tempo;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce' || !this.joga) return;
    const x = this.perto(d, this.pedais, (q) => q.p, 92); if (!x) return;
    const i = this.pedais.indexOf(x);
    this.anima(0.18, (k) => { x.g.position.y = -Math.sin(k * Math.PI) * 0.035; }, () => { x.g.position.y = 0; });
    if (i !== this.lado) { this.escapa(x.g); return; }
    // adiantado demais: só não vale ainda
    if (this.nivel && this.bate > this.folga) { this.m.som.fx('toc', 0.16, 0.9); return; }
    this.puxa(x);
  };
  private puxa(x: Pedal): void {
    this.foi++; this.escapou = 0; this.tranco = 1; this.parada = 0;
    const certinho = this.nivel > 0 && Math.abs(this.bate) < 0.1, fim = this.foi >= this.puxoes, ultima = this.feito + 1 >= this.total;
    this.anima(0.3, (k) => { x.luz.material.opacity = 0.75 * (1 - k); });
    this.m.som.fx('pano1', 0.24, 0.9 + this.foi * 0.05);
    this.acertou(v3(this.meio(this.u), 1.0, Z), certinho ? 8 : 5, !ultima);
    if (this.foi % 3 === 1) this.m.som.fx('../../bichos/ronrom', 0.16, 1.9);
    if (!fim) { this.outra(); return; }
    this.joga = false; this.preso = 99; this.venceu(ultima);
  }
  private escapa(o?: THREE.Object3D): void { this.errou(o); this.escapou = Math.min(0.3, this.escapou + 0.2); this.tranco = -0.6; this.atual.c.agir('forca'); if (this.nivel) this.bate = this.tempo * 1.25; }
  /** A fita passou da risca: o amigo solta a corda, dá parabéns e chama o próximo. */
  private venceu(ultima: boolean): void {
    const a = this.atual;
    this.depois(0.45, () => { this.anima(0.35, (k) => { this.pega = 1 - macio(k); }); this.late('feliz'); this.faz('pula'); this.m.capi.agir('palmas'); a.c.agir(ultima ? 'palmas' : 'comemora'); this.lulu.baixa = 0; });
    if (ultima) { this.depois(0.8, () => { this.feito = this.total; this.p.meta(this.total, this.total); this.jeito = 'senta'; this.vence(0.1); }); return; }
    this.depois(1.35, () => {
      a.vai(FORA, Z - 0.7, 2.1, () => { a.c.raiz.visible = false; });
      const b = this.turma[this.volta + 1]; b.poe(FORA, Z + 0.75, -Math.PI / 2); b.c.raiz.visible = true;
      this.depois(0.35, () => b.vai(AX, Z, 2.1, () => {
        b.angulo = -Math.PI / 2; this.volta++; this.foi = 0; this.u = Math.max(0, this.u);
        this.anima(0.4, (k) => { this.pega = macio(k); }, () => { this.lulu.baixa = 0.55; this.late('brinca', true, true); this.depois(0.45, () => this.comeca()); });
      }));
    });
  }
  protected roda(dt: number): void {
    const n = this.nivel, a = this.atual;
    this.escapou = Math.max(0, this.escapou - dt * 0.22); this.tranco *= Math.exp(-dt * 6);
    const quer = this.foi / this.puxoes - this.escapou; this.u += (quer - this.u) * (1 - Math.exp(-dt * (quer < this.u && this.foi === 0 ? 2.4 : 7)));
    const e = this.u * ANDA;
    // ele anda para trás puxando; o amigo vem junto, de frente
    this.dog.p.x = DX - e * 0.62 - this.tranco * 0.03; this.dog.p.z = Z; this.dog.angulo = Math.PI / 2;
    if (this.pega > 0.02 && !a.andando) { a.p.x = AX - e * this.pega * (this.joga || this.foi ? 1 : 0); a.angulo = -Math.PI / 2; }
    if (this.joga) {
      if (n) { this.bate -= dt; if (this.bate < -this.folga) { this.escapa(); this.bate = this.tempo * 1.25; } }
      const x = this.pedais[this.lado], k = n ? Math.max(0, this.bate) / this.tempo : 0.25 + 0.25 * Math.sin(this.t * 5);
      this.anel.position.set(x.p.x, 0.15, x.p.z); this.anel.scale.setScalar(0.94 + k * 0.85); this.anel.material.opacity = n ? Math.min(1, 1.25 - k * 0.6) : 0.95; this.anel.material.color.setHex(n && this.bate < this.folga ? 0xffffff : 0xfff3a8);
    } else this.anel.material.opacity = 0;
    this.pedais.forEach((x, i) => { const s = this.joga && i === this.lado ? 1.05 : 0.94; x.g.scale.x += (s - x.g.scale.x) * (1 - Math.exp(-dt * 12)); x.g.scale.y = x.g.scale.z = x.g.scale.x; });
    this.p.olhar.set(THREE.MathUtils.clamp(0.1 - e * 0.5, -0.4, 0.5), -0.25);
    this.lulu.olhar.set(0, 0.1);
  }
  /** A corda vai da boca dele até as mãos do amigo, sempre esticada, e as mãos fecham nela. */
  private estica(): void {
    const c = this.atual.c, i = this.volta, r = this.repouso[i], fim = c.raiz.localToWorld(v3(0, 0.78, 0.66)), A = this.boca();
    [0, 1].forEach((l) => { c.osso(9 + l).position.copy(r[l]); c.osso(4 + l).position.copy(r[2 + l]); }); c.raiz.updateMatrixWorld(true);
    const B = v3(Math.max(0.2, A.x + 1.1), 0.035, Z + 0.1).lerp(this.g.worldToLocal(fim.clone()), this.pega), d = B.clone().sub(A), l = d.length(), u = d.clone().divideScalar(l);
    if (this.pega > 0.01) ([0, 1] as const).forEach((m) => { const p = this.g.localToWorld(B.clone().addScaledVector(u, m ? -0.07 : -0.22)); chegaDeLado(c, m, r[m], r[2 + m], p, c.raiz.localToWorld(v3(m ? -0.95 : 0.95, 0.75, 0.25)), this.pega); });
    const C = v3(A.x + 0.16, 0.05, Z + 0.06).lerp(A.clone().lerp(B, 0.5), this.pega), em = (q: number) => v3().copy(A).multiplyScalar((1 - q) ** 2).addScaledVector(C, 2 * q * (1 - q)).addScaledVector(B, q * q);
    const alvo = this.meio(this.u), cima = v3(0, 1, 0), eixo = v3(), gira = new THREE.Quaternion(), M = new THREE.Matrix4(); let de = A.clone(), posto = false;
    for (let k = 0; k < GOMOS; k++) {
      const ate = em((k + 1) / GOMOS); eixo.copy(ate).sub(de); const tam = eixo.length() || 0.001; gira.setFromUnitVectors(cima, eixo.divideScalar(tam));
      this.corda.setMatrixAt(k, M.compose(de.clone().lerp(ate, 0.5), gira, v3(1, tam * 1.06, 1)));
      if (!posto && k > 1 && (ate.x >= alvo || k === GOMOS - 3)) { posto = true; this.laco.position.copy(de).lerp(ate, THREE.MathUtils.clamp((alvo - de.x) / (ate.x - de.x || 1), 0, 1)); }
      de = ate;
    }
    this.corda.instanceMatrix.needsUpdate = true;
    // no chão, a fita deita em vez de entrar na grama
    this.laco.position.y = Math.max(0.06, this.laco.position.y); this.laco.rotation.set(-1.45 * (1 - THREE.MathUtils.clamp((this.laco.position.y - 0.06) / 0.34, 0, 1)), 0, this.tranco * 0.5);
  }
  acaba(): void { this.turma.forEach((a, i) => { const r = this.repouso[i]; [0, 1].forEach((l) => { a.c.osso(9 + l).position.copy(r[l]); a.c.osso(4 + l).position.copy(r[2 + l]); }); a.c.raiz.visible = true; }); super.acaba(); }
  passo(dt: number): number { const q = super.passo(dt); this.dog.c.raiz.updateMatrixWorld(true); this.atual.c.raiz.updateMatrixWorld(true); this.estica(); return q; }
  gesto() { return this.joga && (!this.nivel || Math.abs(this.bate) < 0.05) ? { de: this.pedais[this.lado].p.clone().setY(0.1) } : null; }
}
export const caboDele = jogoDele('cabo', 'Cabo de guerra', 10, (p) => new Cabo(p), 50);
