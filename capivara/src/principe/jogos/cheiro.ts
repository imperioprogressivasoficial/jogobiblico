/** Siga o cheirinho: a criança desenha com o dedo um caminho até o cheiro, desviando das poças e dos canteiros, e ele anda pelo desenho. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mistura, sorteio, v3 } from '../../jogos/novos/base';
import { coisa } from '../../jogos/novos/objetos';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele, canteiro, jogoDele, poca } from './base';
import { osso } from './ossos';

const X = 1.5, Z0 = -2.45, Z1 = 1.15, CORPO = 0.27, PASSO = 0.06, PERTO = 0.64, MAX = 110;
/** Só comida que faz bem para cachorro, e uma flor. */
const CHEIROS = ['osso', 'cenoura', 'maca', 'banana', 'melancia', 'flor'];
type P2 = [x: number, z: number];
interface Pedra { x: number; z: number; r: number; g: THREE.Group; agua: boolean }
/** Uma patinha deitada no chão: marca o caminho desenhado. */
function pegada(): THREE.BufferGeometry {
  const l: THREE.BufferGeometry[] = [new THREE.CircleGeometry(0.046, 12).scale(1.1, 0.9, 1).translate(0, -0.014, 0)];
  for (const [x, y] of [[-0.05, 0.03], [-0.018, 0.058], [0.018, 0.058], [0.05, 0.03]]) l.push(new THREE.CircleGeometry(0.019, 8).translate(x, y, 0));
  const g = mergeGeometries(l); l.forEach((x) => x.dispose()); return g.rotateX(-Math.PI / 2).rotateY(Math.PI);
}
class Cheiro extends RodadaDele {
  private pedras: Pedra[] = [];
  private alvo: P2 = [0.6, -1.6]; private coisa: THREE.Object3D | null = null;
  private readonly ondas: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private readonly rastro: THREE.InstancedMesh;
  /** O caminho desenhado, com o ponto onde ele está primeiro. */
  private linha: P2[] = []; private desenha = false; private anda = -1; private vel = 0; private longo = 0; private some1 = 0;
  private ocupado = true; private sacola: string[] = [];
  constructor(p: Palco) {
    const { nivel: n, fase: f } = p;
    super(p, [-1.0, -3.15, 0.3], [0, 0.75, Math.PI], 0.5, [], 0.84);
    this.total = [4, 5, 5][n] + Math.floor(f / 5);
    this.tolera = [[1, 3], [1, 4], [2, 5]][n] as [number, number];
    p.meta(0, this.total);
    this.rastro = new THREE.InstancedMesh(pegada(), new THREE.MeshBasicMaterial({ color: 0xfff3d8, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false }), MAX);
    this.rastro.count = 0; this.rastro.frustumCulled = false; this.poe(this.rastro);
    // três ondinhas de cheiro subindo
    const curva = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map((i) => v3(Math.sin(i * 1.9) * 0.06, i * 0.12, 0))), onda = new THREE.TubeGeometry(curva, 18, 0.018, 6);
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(onda, new THREE.MeshBasicMaterial({ color: 0xffa6c4, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); this.ondas.push(this.poe(m)); }
    p.fala('j_pr_cheiro');
    this.nova(true);
  }
  vista() { return { alvo: v3(0, 0.2, -1.72), l: 3.75, a: 4.7, de: v3(0, 1.1, 1) }; }
  /** Quantas pedras no caminho, e de que tamanho: nas fases de cima, mais e maiores. */
  private nova(primeira = false): void {
    const { nivel: n, fase: f } = this.p, q = [2, 4, 6][n] + Math.floor(f / 5), d = this.dog.p, antes = this.pedras;
    for (const o of antes) this.some(o.g, 0, 0.25);
    for (let t = 0; ; t++) {
      this.alvo = [sorteio(-1.2, 1.2), d.z > -0.6 ? sorteio(-2.2, -1.1) : sorteio(0.2, 0.95)];
      if (Math.hypot(this.alvo[0] - d.x, this.alvo[1] - d.z) < 1.9 && t < 30) continue;
      this.pedras = [];
      for (let i = 0; i < 90 && this.pedras.length < q; i++) {
        const r = sorteio([0.3, 0.3, 0.33][n], [0.42, 0.46, 0.5][n]), [x, z] = [sorteio(-X + 0.1, X - 0.1), sorteio(Z0 + 0.2, Z1 - 0.2)];
        if (Math.hypot(x - d.x, z - d.z) < r + 0.5 || Math.hypot(x - this.alvo[0], z - this.alvo[1]) < r + 0.58) continue;
        if (this.pedras.some((o) => Math.hypot(x - o.x, z - o.z) < r + o.r + 0.62)) continue;
        // a primeira fica bem no meio do caminho: sem desvio não tem graça
        if (!this.pedras.length) { const k = sorteio(0.42, 0.58), mx = d.x + (this.alvo[0] - d.x) * k, mz = d.z + (this.alvo[1] - d.z) * k; if (Math.hypot(x - mx, z - mz) > 0.22 && i < 80) continue; }
        this.pedras.push({ x, z, r, g: null!, agua: this.pedras.length % 2 === 0 });
      }
      if (t > 60 || (this.pedras.length >= Math.min(q, 2) && this.acha().length)) break;
    }
    const cores = mistura([[0xf08aa8, 0xffe27a], [0xb79be8, 0xfff3d8], [0xf0973c, 0xfff3d8], [0xe8746a, 0xffe27a]]);
    this.pedras.forEach((o, i) => { o.g = this.poe(o.agua ? poca(o.r) : canteiro(o.r, cores[i % 4]), o.x, 0, o.z); o.g.rotation.y = sorteio(-0.4, 0.4); this.cresce(o.g, (primeira ? 0.1 : 0.3) + i * 0.05, 0.35); });
    if (!this.sacola.length) this.sacola = mistura(CHEIROS);
    const id = this.sacola.pop()!; this.coisa = this.poe(id === 'osso' ? osso(1.5) : coisa(id, 0.46), this.alvo[0], id === 'osso' ? 0.12 : 0, this.alvo[1]); this.cresce(this.coisa, primeira ? 0.3 : 0.5);
    this.depois(primeira ? 0.5 : 0.6, () => { this.ocupado = false; this.preso = 0; });
  }
  /** Encosta numa poça ou num canteiro? Devolve qual. */
  private bate(x: number, z: number, folga: number): Pedra | undefined { return this.pedras.find((o) => Math.hypot(x - o.x, z - o.z) < o.r + folga); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'sobe') { if (this.desenha) { this.desenha = false; this.larga(); } return; }
    if (this.ocupado || this.anda >= 0) return;
    const q = this.noPlano(d, 0); if (!q) return;
    if (tipo === 'desce') {
      const e = this.dog.p; if (!this.perto(d, [e], (x) => x.clone().setY(0.25), 86)) return;
      this.linha = [[e.x, e.z]]; this.longo = 0; this.desenha = true; this.rastro.count = 0; this.some1 = 0; this.m.som.fx('mole1', 0.22, 1.3); return;
    }
    if (this.desenha) this.estica(THREE.MathUtils.clamp(q.x, -X, X), THREE.MathUtils.clamp(q.z, Z0, Z1));
  };
  /** Leva a linha até o dedo, de passinho em passinho: perto da beirada ela desvia sozinha; por cima, apaga. */
  private estica(x: number, z: number): void {
    const [a, b] = this.linha[this.linha.length - 1], d = Math.hypot(x - a, z - b), n = Math.ceil(d / PASSO);
    if (d < PASSO) return;
    for (let i = 1; i <= n && this.linha.length < 260; i++) {
      let [u, w] = [a + ((x - a) * i) / n, b + ((z - b) * i) / n];
      const dentro = this.bate(u, w, -0.02); if (dentro) { this.apaga(dentro); return; }
      const o = this.bate(u, w, CORPO); if (o) { const k = (o.r + CORPO) / (Math.hypot(u - o.x, w - o.z) || 1); u = o.x + (u - o.x) * k; w = o.z + (w - o.z) * k; }
      const [c, e] = this.linha[this.linha.length - 1], q = Math.hypot(u - c, w - e); if (q < PASSO * 0.6) continue;
      this.linha.push([u, w]); this.longo += q; this.marca(u, w, c, e);
    }
  }
  private marca(x: number, z: number, a: number, b: number): void {
    const i = Math.floor(this.longo / 0.15); if (i <= this.rastro.count || this.rastro.count >= MAX) return;
    const t = Math.atan2(x - a, z - b), l = i % 2 ? 0.045 : -0.045;
    this.rastro.setMatrixAt(this.rastro.count, new THREE.Matrix4().makeRotationY(t).setPosition(x + Math.cos(t) * l, 0.02, z - Math.sin(t) * l));
    this.rastro.count++; this.rastro.instanceMatrix.needsUpdate = true;
    if (i % 3 === 0) this.m.som.sino(520 + Math.min(20, i) * 18);
  }
  private apaga(o: Pedra): void {
    this.desenha = false; this.linha = []; this.some1 = 0.45;
    this.errou(o.g); this.faz('inclina');
    if (o.agua) { this.m.som.fx('agua2', 0.35, 1.1); for (let i = 0; i < 9; i++) this.m.solta('agua', v3(o.x, 0.05, o.z), sorteio(0.04, 0.08), v3(sorteio(-1, 1), sorteio(1, 2), sorteio(-0.5, 0.7)), 0.6, 5); } else this.m.som.fx('mato1', 0.3, 1.1);
  }
  /** Solta o dedo: ele anda pelo desenho. Se ainda não chegou, espera ali para a criança continuar. */
  private larga(): void {
    if (this.longo < 0.3) { this.linha = []; this.rastro.count = 0; return; }
    // curvas mais redondas, sem chegar mais perto das poças
    for (let v = 0; v < 4; v++) for (let i = 1; i < this.linha.length - 1; i++) { const [a, b, c] = [this.linha[i - 1], this.linha[i], this.linha[i + 1]], x = (a[0] + 2 * b[0] + c[0]) / 4, z = (a[1] + 2 * b[1] + c[1]) / 4; if (!this.bate(x, z, CORPO - 0.015)) this.linha[i] = [x, z]; }
    const u = this.linha[this.linha.length - 1];
    if (Math.hypot(u[0] - this.alvo[0], u[1] - this.alvo[1]) < PERTO) { // chega do lado, sem subir em cima do cheirinho
      while (this.linha.length > 2 && Math.hypot(this.linha[this.linha.length - 1][0] - this.alvo[0], this.linha[this.linha.length - 1][1] - this.alvo[1]) < 0.52) this.linha.pop();
    }
    this.anda = 0; this.vel = 0; this.preso = 99; this.late('feliz', false);
  }
  private caminha(dt: number): void {
    let falta = 0; for (let i = Math.floor(this.anda); i < this.linha.length - 1; i++) falta += Math.hypot(this.linha[i + 1][0] - this.linha[i][0], this.linha[i + 1][1] - this.linha[i][1]);
    this.vel += (Math.min(2.05, 0.25 + falta * 3.2) - this.vel) * (1 - Math.exp(-dt * 7));
    let anda = this.vel * dt;
    while (anda > 0 && this.anda < this.linha.length - 1) {
      const i = Math.floor(this.anda), k = this.anda - i, [a, b] = [this.linha[i], this.linha[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-4, resta = l * (1 - k);
      if (anda < resta) { this.anda += anda / l; anda = 0; } else { this.anda = i + 1; anda -= resta; }
    }
    const i = Math.min(this.linha.length - 2, Math.floor(this.anda)), k = this.anda - i, [a, b] = [this.linha[i], this.linha[i + 1]], f = this.linha[Math.min(this.linha.length - 1, i + 3)];
    this.dog.p.x = a[0] + (b[0] - a[0]) * k; this.dog.p.z = a[1] + (b[1] - a[1]) * k; if (Math.hypot(f[0] - a[0], f[1] - a[1]) > 0.02) this.dog.angulo = Math.atan2(f[0] - a[0], f[1] - a[1]);
    if (this.anda >= this.linha.length - 1) { this.anda = -1; this.linha = []; this.some1 = 0.35; if (Math.hypot(this.dog.p.x - this.alvo[0], this.dog.p.z - this.alvo[1]) < PERTO + 0.1) this.chegou(); else { this.preso = 0; this.faz('cheira'); } }
  }
  private chegou(): void {
    this.ocupado = true; const [x, z] = this.alvo, c = this.coisa!, ultima = this.feito + 1 >= this.total;
    this.viraPara(x, z); this.focinho(0.8); this.m.som.fx('sopro', 0.16, 1.5);
    this.depois(0.75, () => { this.acertou(v3(x, 0.75, z), 10 + (this.erros ? 0 : 3), !ultima); this.late('feliz'); this.faz('pula'); this.anima(0.4, (k) => c.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.22)); });
    this.depois(1.35, () => {
      this.leva(c, v3(this.ela.p.x + 0.4, 0.85, this.ela.p.z + 0.45), 0.5, 0.7, () => { this.m.som.fx('mole2', 0.28, 1.2); this.some(c); });
      if (ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.jeito = 'senta'; this.dog.angulo = 0; this.vence(0.4); return; }
      this.nova();
    });
  }
  protected roda(dt: number): void {
    if (this.anda >= 0) this.caminha(dt);
    if (this.some1 > 0) { this.some1 -= dt; (this.rastro.material as THREE.MeshBasicMaterial).opacity = Math.max(0, this.some1 / 0.45) * 0.95; if (this.some1 <= 0) this.rastro.count = 0; } else (this.rastro.material as THREE.MeshBasicMaterial).opacity = 0.95;
    this.ondas.forEach((m, i) => { const k = (this.t * 0.45 + i / 3) % 1, c = this.coisa; m.position.set(this.alvo[0] + (i - 1) * 0.15, 0.42 + k * 0.3, this.alvo[1]); m.rotation.y = this.t + i * 2; m.material.opacity = c && !this.ocupado ? Math.sin(k * Math.PI) * 0.85 : 0; });
    const a = this.alvo, e = this.dog.p; if (this.anda < 0 && !this.ocupado) { this.viraPara(a[0], a[1]); this.lulu.olhar.set(THREE.MathUtils.clamp(a[0] - e.x, -0.5, 0.5), 0); }
    this.p.olhar.set(THREE.MathUtils.clamp(0.3 + e.x * 0.25, -0.35, 0.7), -0.35);
  }
  /** Um caminho que dá certo, para a mãozinha e para saber que sempre existe um: quadradinhos de 0,15. */
  private acha(): P2[] {
    const t = 0.15, W = Math.round((2 * X) / t) + 1, H = Math.round((Z1 - Z0) / t) + 1, e = this.dog.p, cel = (x: number, z: number) => Math.round((THREE.MathUtils.clamp(x, -X, X) + X) / t) + W * Math.round((THREE.MathUtils.clamp(z, Z0, Z1) - Z0) / t), de = cel(e.x, e.z), ate = cel(...this.alvo), veio = new Map([[de, -1]]), fila = [de];
    for (let i = 0; i < fila.length && !veio.has(ate); i++) { const c = fila[i], [cx, cz] = [c % W, Math.floor(c / W)]; for (const [a, b] of [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) { const [x, z] = [cx + a, cz + b], q = x + z * W; if (x < 0 || z < 0 || x >= W || z >= H || veio.has(q) || this.bate(x * t - X, z * t + Z0, CORPO + 0.03)) continue; veio.set(q, c); fila.push(q); } }
    if (!veio.has(ate)) return [];
    const r: P2[] = []; for (let c = ate; c !== -1; c = veio.get(c)!) r.unshift([(c % W) * t - X, Math.floor(c / W) * t + Z0]); return r;
  }
  /** Linha reta que não encosta em nada? */
  private livre(a: P2, b: P2): boolean { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05); for (let i = 0; i <= n; i++) if (this.bate(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 0.1)) return false; return true; }
  /** Um pedaço reto por vez: ele para no fim e a criança continua dali. */
  gesto() {
    if (this.ocupado || this.anda >= 0 || this.desenha) return null;
    const e = this.dog.p, c = this.acha(); let i = c.length - 1; while (i > 1 && !this.livre([e.x, e.z], c[i])) i--;
    return c[i] ? { de: v3(e.x, 0.05, e.z), ate: v3(c[i][0], 0, c[i][1]) } : null;
  }
}
export const cheiroDele = jogoDele('cheiro', 'Siga o cheirinho', 8, (p) => new Cheiro(p), 66);
