/** O Papai Noel cruza o céu de trenó, com as renas galopando. A mesma peça serve para fora de casa, para a janela e para o filme. */
import * as THREE from 'three';
import { presente } from './natal';
import { estrela, Obra, reparte } from './obra';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const [VERMELHO, OURO, BRANCO, PELE, RENA, CREME] = [0xc9242c, 0xf5bc3a, 0xfff6ea, 0xf2b48c, 0xa56a3c, 0xf0d6ad];
/** Um pouquinho de luz própria: de noite ele não some no céu. */
const L = 0.16;

function rena(o: Obra, x: number, z: number, nariz: boolean): void {
  o.em(x, 0, z, () => {
    o.cor(RENA, 0.85, 'pano', L).bola(0.25, 0, 0.66, 0, 1.45, 0.92, 0.84, 0, 0, 0.1, 22).bola(0.19, 0.27, 0.74, 0, 1, 1.05, 0.92);
    o.cor(CREME, 0.9, 'pano', L).bola(0.2, 0.02, 0.575, 0, 1.45, 0.75, 0.82, 0, 0, 0.1).bola(0.13, 0.36, 0.72, 0, 0.8, 1.15, 0.9).bola(0.085, -0.38, 0.8, 0, 1.1, 1, 0.8, 0, 0, 0.5);
    o.cor(RENA, 0.85, 'pano', L).barra([0.3, 0.76, 0], [0.46, 1.08, 0], 0.13, 0.115, 14).bola(0.185, 0.52, 1.16, 0, 1.08, 1, 0.96, 0, 0, 0, 20);
    o.cor(CREME, 0.85, 'pano', L).bola(0.12, 0.68, 1.09, 0, 1.1, 0.86, 0.95);
    if (nariz) o.cor(0xff3b30, 0.2, 'liso', 0.9).bola(0.062, 0.8, 1.125, 0).halo(0.84, 1.13, 0.05, 0xff5a48, 0.75, 0, 0.6);
    else o.cor(0x3a2016, 0.25).bola(0.048, 0.8, 1.12, 0, 0.8, 0.8, 1.1);
    for (const l of [1, -1]) {
      o.cor(0x1b0f0c, 0.12).bola(0.04, 0.625, 1.215, 0.115 * l, 0.8, 1.15, 0.8).cor(0xffffff, 0.3, 'liso', 0.7).bola(0.013, 0.655, 1.235, 0.135 * l);
      o.cor(RENA, 0.85, 'pano', L).bola(0.075, 0.42, 1.24, 0.2 * l, 0.62, 0.62, 1.5, -0.35 * l).cor(0xe9a48c, 0.9, 'pano', L).bola(0.05, 0.445, 1.24, 0.205 * l, 0.5, 0.45, 1.5, -0.35 * l);
      o.cor(0xe6c795, 0.7, 'madeira', L).fio([[0.47, 1.3, 0.07 * l], [0.4, 1.46, 0.15 * l], [0.41, 1.62, 0.22 * l], [0.52, 1.74, 0.23 * l]], 0.026, 14).barra([0.405, 1.5, 0.165 * l], [0.55, 1.58, 0.17 * l], 0.022, 0.014).barra([0.4, 1.58, 0.2 * l], [0.27, 1.7, 0.24 * l], 0.022, 0.014);
    }
    // arreio com guizos
    o.cor(VERMELHO, 0.6, 'pano', L).aro(0.235, 0.028, 0.13, 0.69, 0, 0, Math.PI / 2, 0, Math.PI * 2, 26, 0.92, 1, 1).aro(0.135, 0.028, 0.37, 0.9, 0, 0.0, Math.PI / 2, -0.45, Math.PI * 2, 22);
    o.cor(OURO, 0.25, 'liso', 0.25);
    for (let i = 0; i < 7; i++) { const a = -0.2 + i * 0.58; o.bola(0.033, 0.14, 0.69 + Math.cos(a) * 0.25, Math.sin(a) * 0.23, 1, 1, 1, 0, 0, 0, 8); }
    o.bola(0.045, 0.49, 0.83, 0.02, 1, 1, 1, 0, 0, 0, 10);
  });
}
/** Duas pernas (as da frente ou as de trás) de uma rena, penduradas na junta. */
function pernas(o: Obra, atras: boolean): void {
  const [x, z] = [0, 0];
  for (const l of [1, -1]) {
    const j = atras ? -0.07 : 0.07;
    o.cor(RENA, 0.85, 'pano', L).barra([x, 0.06, z + 0.11 * l], [x + j, -0.2, z + 0.11 * l], 0.068, 0.048, 10).barra([x + j, -0.2, z + 0.11 * l], [x - j * 0.6, -0.4, z + 0.11 * l], 0.046, 0.038, 10);
    o.cor(0x4a2c1a, 0.6).bola(0.052, x - j * 0.6, -0.42, z + 0.11 * l, 1.15, 0.85, 1, 0, 0, 0, 10);
  }
}
/** As duas renas de uma fila, uma um pouco à frente da outra. */
const LADO_A_LADO: [number, number][] = [[0, 0.3], [0.34, -0.34]];

function treno(o: Obra): void {
  const casco = new THREE.Shape();
  casco.moveTo(-0.86, 1.18);
  casco.bezierCurveTo(-1.02, 1.2, -1.04, 1.02, -0.92, 1.0);
  casco.bezierCurveTo(-0.84, 0.72, -0.8, 0.34, -0.52, 0.3);
  casco.lineTo(0.42, 0.3);
  casco.bezierCurveTo(0.74, 0.32, 0.84, 0.6, 0.86, 0.86);
  casco.bezierCurveTo(0.96, 0.9, 0.9, 1.04, 0.78, 0.98);
  casco.bezierCurveTo(0.7, 0.72, 0.5, 0.66, 0.3, 0.68);
  casco.bezierCurveTo(0.0, 0.7, -0.3, 0.76, -0.5, 0.98);
  casco.bezierCurveTo(-0.6, 1.1, -0.7, 1.18, -0.86, 1.18);
  o.cor(VERMELHO, 0.35, 'liso', L).forma(casco, 0.78, 0, 0, 0, 0, 0, 0, 1, 0.035, 16);
  const borda: [number, number][] = [[-0.98, 1.06], [-0.86, 1.2], [-0.66, 1.15], [-0.48, 0.98], [-0.26, 0.79], [0.1, 0.7], [0.42, 0.68], [0.64, 0.78], [0.8, 1.0], [0.92, 0.95]];
  for (const l of [1, -1]) {
    o.cor(OURO, 0.25, 'liso', 0.22).fio(borda.map(([x, y]) => [x, y, 0.42 * l]), 0.034, 40);
    // esqui dourado
    o.fio([[-0.95, 0.06, 0.34 * l], [-0.3, 0.02, 0.34 * l], [0.5, 0.02, 0.34 * l], [0.92, 0.1, 0.34 * l], [1.12, 0.34, 0.34 * l], [1.02, 0.54, 0.34 * l], [0.9, 0.46, 0.34 * l]], 0.034, 40);
    for (const x of [-0.5, 0.35]) o.barra([x, 0.03, 0.34 * l], [x + 0.04, 0.34, 0.34 * l], 0.026);
    o.forma(estrela(5, 0.5), 0.03, -0.14, 0.5, 0.435 * l, 0, 0, 0, 0.13, 0.01);
    reparte([[-0.66, 0.46, 0.44 * l], [-0.2, 0.36, 0.44 * l], [0.3, 0.36, 0.44 * l], [0.7, 0.56, 0.44 * l]], 7, ([x, y, z], i) => { const c = [0xffd35a, 0x5ad07a, 0x62b4ff][i % 3]; o.cor(c, 0.25, 'liso', 1, 0.1 + i * 0.13).bola(0.034, x, y, z, 1, 1, 1, 0, 0, 0, 8).halo(x, y, z + 0.03 * l, c, 0.3, 0.1 + i * 0.13, 0.35); });
    // rédeas
    o.cor(0x7a3b1c, 0.7).fio([[0.24, 1.12, 0.12 * l], [0.95, 1.0, 0.24 * l], [1.75, 0.92, 0.3 * l], [3.15, 0.95, 0.3 * l]], 0.013, 24);
  }
  // saco de presentes
  o.cor(0x8a5230, 0.95, 'pano', L).bola(0.42, -0.62, 1.2, -0.02, 1, 1.02, 0.88, 0, 0, 0.12, 22).cor(OURO, 0.4).aro(0.24, 0.03, -0.66, 1.56, -0.02, Math.PI / 2, 0.12);
  presente(o, -0.72, 1.52, 0.06, 0.3, 0.26, 0.28, 0.4, 0x2f6fc4, CREME);
  presente(o, -0.5, 1.5, -0.12, 0.26, 0.3, 0.24, -0.3, 0x2c7a45, OURO);
  o.em(-0.86, 1.42, 0.02, () => o.cor(0xffffff, 0.4, 'liso', L).fio([[0, 0, 0.18], [0, 0.44, 0.18], [-0.05, 0.55, 0.18], [-0.16, 0.52, 0.18], [-0.18, 0.42, 0.18]], 0.035).cor(VERMELHO, 0.4, 'liso', L).aro(0.036, 0.012, 0, 0.12, 0.18, 1.2).aro(0.036, 0.012, 0, 0.26, 0.18, 1.2).aro(0.036, 0.012, 0, 0.4, 0.18, 1.2), 0, 1);
}

/** Sentado no trenó, virado um pouco para quem está olhando. `solto`: só o Papai Noel, de frente, da cintura para cima e sem braços (quem chama põe os braços). */
export function noel(o: Obra, solto = false): void {
  o.em(solto ? 0 : 0.02, solto ? 0 : 0.72, solto ? 0 : 0.04, () => {
    o.cor(VERMELHO, 0.85, 'pano', L).bola(0.37, 0, 0.27, 0, 1, 1.12, 0.94, 0, 0, 0, 24);
    o.cor(0x2a1a14, 0.4).aro(0.358, 0.042, 0, 0.17, 0, Math.PI / 2, 0, 0, Math.PI * 2, 32, 1, 0.95, 1.2).cor(OURO, 0.25, 'liso', 0.25).cubo(0.13, 0.11, 0.04, 0, 0.115, 0.335, 0, 0, 0, 0.02);
    o.cor(BRANCO, 1, 'pedra', L); for (let i = 0; i < 6; i++) o.bola(0.05, 0, 0.24 + i * 0.07, 0.345 - i * i * 0.005, 1.1, 0.9, 0.8, 0, 0, 0, 10);
    // braço que segura as rédeas
    if (!solto) o.cor(VERMELHO, 0.85, 'pano', L).barra([0.29, 0.46, 0.06], [0.37, 0.27, 0.27], 0.105, 0.09, 12).cor(BRANCO, 1, 'pedra', L).bola(0.1, 0.375, 0.26, 0.29, 1, 0.8, 1).cor(0x2c7a45, 0.8, 'pano', L).bola(0.092, 0.37, 0.24, 0.38);
    // cabeça
    o.cor(PELE, 0.7, 'liso', L).bola(0.235, 0, 0.8, 0.03, 1, 0.98, 0.95, 0, 0, 0, 24).cor(0xf09a80, 0.8, 'liso', L).bola(0.06, 0.125, 0.765, 0.2, 1, 0.8, 0.5).bola(0.06, -0.125, 0.765, 0.2, 1, 0.8, 0.5).cor(0xec9378, 0.6, 'liso', L).bola(0.055, 0, 0.79, 0.27);
    for (const l of [1, -1]) {
      o.cor(0x1b0f0c, 0.12).bola(0.031, 0.085 * l, 0.855, 0.238, 0.9, 1.25, 0.6).cor(0xffffff, 0.3, 'liso', 0.7).bola(0.01, 0.085 * l + 0.01, 0.872, 0.256);
      o.cor(BRANCO, 1, 'pedra', L).capsula(0.024, 0.07, 0.088 * l, 0.925, 0.232, 0, 0, Math.PI / 2 - 0.25 * l).bola(0.072, 0.065 * l, 0.725, 0.262, 1.35, 0.62, 0.7, 0, 0, -0.32 * l);
    }
    // barba em cachos
    for (const [x, y, z, r] of [[0, 0.56, 0.2, 0.15], [0.12, 0.62, 0.18, 0.115], [-0.12, 0.62, 0.18, 0.115], [0.19, 0.71, 0.11, 0.09], [-0.19, 0.71, 0.11, 0.09], [0.07, 0.48, 0.24, 0.105], [-0.07, 0.48, 0.24, 0.105], [0, 0.42, 0.26, 0.085], [0.21, 0.8, 0.05, 0.065], [-0.21, 0.8, 0.05, 0.065]] as const) o.cor(BRANCO, 1, 'pedra', L).varia(0.03).bola(r, x, y, z, 1, 1, 0.85, 0, 0, 0, 14);
    // gorro caído para trás
    o.cor(BRANCO, 1, 'pedra', L).aro(0.205, 0.062, 0, 0.95, 0.0, Math.PI / 2 - 0.12, 0, 0, Math.PI * 2, 26);
    o.cor(VERMELHO, 0.85, 'pano', L).bola(0.205, 0, 0.98, -0.01, 1, 0.95, 1, 0, 0, 0, 20).barra([-0.02, 1.08, -0.02], [-0.18, 1.2, -0.05], 0.16, 0.1, 14).bola(0.1, -0.18, 1.2, -0.05).barra([-0.18, 1.2, -0.05], [-0.33, 1.08, -0.05], 0.1, 0.055, 12);
    o.cor(BRANCO, 1, 'pedra', L).bola(0.082, -0.36, 1.02, -0.05);
  }, solto ? 0 : 0.62, 1.06);
}
/** Um braço do Papai Noel, com o ombro na origem e a luva para cima. */
export const bracoNoel = (o: Obra): Obra => o.cor(VERMELHO, 0.85, 'pano', L).barra([0, 0, 0], [0, 0.4, 0.02], 0.115, 0.088, 12).bola(0.115).cor(BRANCO, 1, 'pedra', L).bola(0.102, 0, 0.42, 0.02, 1, 0.75, 1).cor(0x2c7a45, 0.8, 'pano', L).bola(0.1, 0, 0.52, 0.03, 1, 1.1, 0.9).bola(0.045, 0.085, 0.5, 0.05);

export type Trilho = { modo: 'fora'; alto: number; sobe: number } | { modo: 'janela'; v: THREE.Mesh };
/** O que ele precisa do jogo. */
export interface Ajuda { faisca(p: THREE.Vector3): void; meio(): void }
export class Noel {
  readonly g = new THREE.Group();
  /** De 0 a 1 enquanto passa; -1 parado. */
  k = -1;
  private corpo = new THREE.Group();
  private filas: { corpo: THREE.Object3D; frente: THREE.Object3D[]; atras: THREE.Object3D[]; x: number }[] = [];
  private braco: THREE.Object3D;
  private t = 0;
  /** Compasso do aceno. */
  private onda = 0;
  private dur = 8;
  private contente = 0;
  private trilho: Trilho = { modo: 'fora', alto: 0.5, sobe: 0.1 };
  private falou = false;

  constructor(private a: Ajuda) {
    const peca = (f: (o: Obra) => void) => { const o = new Obra(); f(o); const g = o.fecha(); g.traverse((m) => { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; }); return g; };
    this.corpo.add(peca((o) => {
      treno(o); noel(o);
      // rastro de estrelinhas
      for (let i = 0; i < 26; i++) { const q = i / 25; o.halo(-1.05 - q * 3.6, 0.55 + Math.sin(i * 2.4) * (0.1 + q * 0.4) - q * 0.35, Math.cos(i * 2.4) * 0.3, i % 3 ? 0xffdf8a : 0xffffff, (0.62 - q * 0.42) * (0.6 + o.s(0, 0.7)), 0.05 + o.s(0, 0.9), 0.5 * (1 - q * 0.75)); }
    }));
    const [pf, pt] = [peca((o) => pernas(o, false)), peca((o) => pernas(o, true))];
    [1.95, 3.35].forEach((x, i) => {
      const corpo = peca((o) => LADO_A_LADO.forEach(([dx, z], n) => rena(o, dx, z, i === 1 && !n)));
      const junta = (atras: boolean) => LADO_A_LADO.map(([dx, z]) => { const p = (atras ? pt : pf).clone(); p.position.set(dx + (atras ? -0.24 : 0.24), 0.58, z); corpo.add(p); return p; });
      this.filas.push({ corpo, frente: junta(false), atras: junta(true), x });
      corpo.position.x = x;
      this.corpo.add(corpo);
    });
    const ombro = new THREE.Group();
    ombro.position.set(-0.2, 1.24, 0.24);
    ombro.rotation.y = 0.62;
    this.braco = peca((o) => o.cor(VERMELHO, 0.85, 'pano', L).barra([0, 0, 0], [-0.13, 0.36, 0.05], 0.11, 0.085, 12).bola(0.11).cor(BRANCO, 1, 'pedra', L).bola(0.1, -0.14, 0.38, 0.05, 1, 0.75, 1).cor(0x2c7a45, 0.8, 'pano', L).bola(0.098, -0.165, 0.49, 0.06, 0.95, 1.15, 0.7).bola(0.045, -0.075, 0.46, 0.07, 0.8, 1.3, 0.8, 0, 0, -0.7));
    ombro.add(this.braco);
    this.corpo.add(ombro);
    this.corpo.position.set(-1.6, -0.75, 0); // o meio do cortejo fica na origem
    this.g.add(this.corpo);
    this.g.visible = false;
    this.g.name = 'noel';
  }
  get passando(): boolean { return this.k >= 0; }
  sai(trilho: Trilho, dur = 8.5): void { this.trilho = trilho; this.dur = dur; this.k = 0; this.falou = false; this.contente = 0; }
  /** Acena mais forte por um tempinho. */
  acena(seg = 1.6): void { this.contente = seg; }
  para(): void { this.k = -1; this.g.visible = false; }
  /** A criança tocou nele? */
  aponta(t: Trilho): void { this.trilho = t; }
  toca(raio: THREE.Ray): boolean {
    if (!this.passando || !this.g.visible) return false;
    const r = this.g.scale.x;
    const c = this.g.position;
    const perto = raio.closestPointToPoint(c, V());
    const d = perto.sub(c);
    if (Math.abs(d.y) > 1.15 * r || Math.hypot(d.x, d.z) > 2.9 * r) return false;
    this.contente = 2.4;
    return true;
  }
  /** Avança o voo, visto por esta câmera. */
  passo(dt: number, cam: THREE.PerspectiveCamera): void {
    if (this.k < 0) return;
    this.k += dt / this.dur;
    if (this.k >= 1) { this.para(); return; }
    this.poe(this.k, dt, cam);
    if (this.k > 0.4 && !this.falou) { this.falou = true; this.a.meio(); }
  }
  poe(k: number, dt: number, cam: THREE.PerspectiveCamera, solta = true): void {
    this.t += dt;
    this.contente = Math.max(0, this.contente - dt);
    this.onda += dt * (this.contente > 0 ? 9 : 6);
    const { g, t } = this;
    g.visible = true;
    const T = this.trilho;
    if (T.modo === 'fora') {
      const D = 6.4;
      const alto = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * D;
      const largo = alto * cam.aspect;
      const s = Math.min(0.6, (largo * 2 * 0.86) / 4.9);
      // entra ligeiro, passa devagar no meio e vai embora ligeiro
      const u = k * 2 - 1;
      const x = (0.62 * u + 0.38 * u ** 3) * (largo + 4.6 * s);
      const y = alto * (T.alto + T.sobe * u) + Math.sin(t * 1.7) * 0.05 * s + Math.sin(u * 1.6) * 0.06;
      g.position.set(x, y, -D).applyMatrix4(cam.matrixWorld);
      g.scale.setScalar(s);
      g.rotation.set(0, 0.2, 0.05 + T.sobe * 0.5 + Math.sin(t * 1.7 + 0.8) * 0.025);
      if (solta && Math.random() < dt * 9) this.a.faisca(g.position.clone().add(V((-2.4 - Math.random()) * s, -0.1 * s, 0.1)));
    } else {
      // lá longe, pela janela: nasce no horizonte, passa e some no alto, sem encostar na moldura
      const { width: w, height: h } = (T.v.geometry as THREE.PlaneGeometry).parameters;
      const q = Math.sin(Math.PI * k) ** 0.8;
      const s = (w * 0.62 * q) / 4.9;
      g.position.copy(T.v.getWorldPosition(V())).add(V((k - 0.5) * w * 0.62, h * (-0.5 + 0.4 * k) + Math.sin(k * 6) * h * 0.02, 0.022));
      g.scale.set(s, s, s * 0.02);
      g.rotation.set(0, 0, 0.12);
    }
    this.galopa();
  }
  /** Só o movimento: renas galopando e o aceno. Os joguinhos usam isto e cuidam eles mesmos do lugar do trenó. */
  galopa(dt = 0): void {
    this.t += dt;
    if (dt) { this.contente = Math.max(0, this.contente - dt); this.onda += dt * (this.contente > 0 ? 9 : 6); }
    const { t } = this;
    // galope: as pernas da frente e as de trás se abrem e se juntam, e o corpo sobe no embalo
    this.filas.forEach(({ corpo, frente, atras, x }, i) => {
      const f = t * 9.5 - i * 1.1;
      frente.forEach((p, n) => { p.rotation.z = 0.25 + Math.sin(f - n * 0.7) * 0.68; });
      atras.forEach((p, n) => { p.rotation.z = -0.25 - Math.sin(f + 0.5 - n * 0.7) * 0.68; });
      corpo.position.set(x, 0.08 + Math.sin(f + 1.2) * 0.065, 0);
      corpo.rotation.z = Math.cos(f + 1.2) * 0.06;
    });
    const viva = this.contente > 0 ? 1 : 0;
    this.braco.rotation.z = Math.sin(this.onda) * (0.3 + viva * 0.14) - 0.05;
  }
}
