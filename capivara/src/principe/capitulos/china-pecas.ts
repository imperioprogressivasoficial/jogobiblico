/** As peças do capítulo 10: a pipa-dragão, as lanternas de papel, a muralha que sobe e desce o morro, as torres, os foguetes do Crisinhe, a nuvem de chuva e as montanhas na névoa. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Obra as Base } from '../../festas/obra';

const { PI, sin, cos, max, min, abs, floor, atan2 } = Math, v3 = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** Aqui os blocos são medidos pelo meio, e não pela base. */
class Obra extends Base { override cubo(w: number, h: number, d: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.03): this { const q = new THREE.Vector3(0, -h / 2, 0).applyEuler(new THREE.Euler(rx, ry, rz)); return super.cubo(w, h, d, x + q.x, y + q.y, z + q.z, rx, ry, rz, r); } }
const monta = (f: (o: Obra) => unknown): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const semSombra = <T extends THREE.Object3D>(g: T): T => { g.traverse((o) => { o.castShadow = false; }); return g; };
/** Sorteio que dá sempre o mesmo resultado: o cenário não muda de um dia para o outro. */
const acaso = (s: number) => (): number => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const VERMELHO = 0xe04a3c, OURO = 0xf3b84c, TEAL = 0x3fa59a, CREME = 0xfbe9cf, MADEIRA = 0x8d4b3a, TELHA = 0x5c8288, BAMBU = 0xc79a5c;

/* ---------- a pipa-dragão ---------- */
/** Uma roda do corpo: papel pintado, aro de bambu e uma varinha com folha em cada ponta. */
const disco = (cor: number, meio: number): THREE.Mesh => monta((o) => { o.cor(cor, 0.75).tubo(0.19, 0.19, 0.03, -0.015, 0, 0, 0, 0, -PI / 2, 24).cor(meio, 0.75); for (const s of [-1, 1]) o.tubo(0.118, 0.118, 0.008, s * 0.019 - 0.004, 0, 0, 0, 0, -PI / 2, 20).cor(cor, 0.75).tubo(0.05, 0.05, 0.008, s * 0.025 - 0.004, 0, 0, 0, 0, -PI / 2, 14).cor(meio, 0.75); o.cor(OURO, 0.6).aro(0.19, 0.017, 0, 0, 0, 0, PI / 2, 0, PI * 2, 24).cor(BAMBU, 0.8); for (const s of [-1, 1]) o.barra([0, s * 0.18, 0], [-0.03, s * 0.31, 0], 0.009, 0.006).cor(s > 0 ? TEAL : OURO, 0.75).bola(0.058, -0.045, s * 0.335, 0, 0.5, 1, 0.3, 0, 0, s * 0.35, 10).cor(BAMBU, 0.8); }).children[0] as THREE.Mesh;
const cabeca = (): THREE.Group => monta((o) => {
  // o focinho comprido, a testa e as bochechas
  o.cor(VERMELHO, 0.7).bola(0.245, 0, 0.02, 0, 1.02, 0.96, 1.02, 0, 0, 0, 22).bola(0.165, 0.225, -0.015, 0, 1.25, 0.72, 0.98, 0, 0, 0.06, 20).bola(0.1, 0.13, -0.05, 0.15, 1, 0.9, 0.8).bola(0.1, 0.13, -0.05, -0.15, 1, 0.9, 0.8);
  o.cor(OURO, 0.55); for (const s of [-1, 1]) o.bola(0.05, 0.385, 0.065, s * 0.07, 1.05, 0.9, 1, 0, 0, 0, 12); o.cor(0x8a2f2a, 0.8); for (const s of [-1, 1]) o.bola(0.02, 0.425, 0.07, s * 0.075, 0.7, 0.8, 1, 0, 0, 0, 8);
  // a boca sorrindo
  o.cor(0xa83a34, 0.8).bola(0.14, 0.205, -0.105, 0, 1.3, 0.5, 0.86, 0, 0, 0.02, 18).cor(0xf7a29a, 0.7).bola(0.085, 0.25, -0.105, 0, 1.35, 0.45, 0.85, 0, 0, 0, 12).cor(CREME, 0.7).bola(0.13, 0.19, -0.155, 0, 1.3, 0.5, 0.9, 0, 0, 0.05, 18);
  o.cor(CREME, 0.7).fio([[0.43, -0.035, 0], [0.36, -0.055, 0.105], [0.2, -0.045, 0.172], [0.1, -0.005, 0.215]], 0.014, 12).fio([[0.43, -0.035, 0], [0.36, -0.055, -0.105], [0.2, -0.045, -0.172], [0.1, -0.005, -0.215]], 0.014, 12);
  // os olhos grandes e mansos
  for (const s of [-1, 1]) o.cor(0xffffff, 0.3).bola(0.088, 0.125, 0.155, s * 0.118, 0.9, 1.05, 0.9, 0, 0, 0, 18).cor(0x241512, 0.1).bola(0.058, 0.175, 0.155, s * 0.14, 0.75, 1.05, 0.85, 0, 0, 0, 16).cor(0xffffff, 1, 'liso', 1).bola(0.019, 0.208, 0.18, s * 0.152, 0.7, 1, 1, 0, 0, 0, 8).cor(OURO, 0.6).fio([[0.19, 0.25, s * 0.1], [0.1, 0.285, s * 0.15], [0, 0.26, s * 0.2]], 0.022, 8);
  // os chifres, a crina de papel, o bigode e a barbicha
  for (const s of [-1, 1]) { o.cor(OURO, 0.55).fio([[-0.02, 0.2, s * 0.1], [-0.11, 0.34, s * 0.14], [-0.25, 0.42, s * 0.15], [-0.36, 0.41, s * 0.14]], 0.026, 10).fio([[-0.13, 0.35, s * 0.14], [-0.15, 0.45, s * 0.17], [-0.22, 0.52, s * 0.19]], 0.018, 6).bola(0.026, -0.36, 0.41, s * 0.14).bola(0.018, -0.22, 0.52, s * 0.19); o.cor(TEAL, 0.7).fio([[0.37, 0.01, s * 0.12], [0.42, 0.02, s * 0.27], [0.3, -0.08, s * 0.4], [0.12, -0.14, s * 0.45], [0, -0.1, s * 0.5]], 0.0125, 16); }
  for (let i = 0; i < 13; i++) { const a = (i / 13) * PI * 2 + PI / 2, c = cos(a), q = sin(a), g = i % 2 ? 1 : 0.84; o.cor([TEAL, OURO, 0x69bfa8][i % 3], 0.75).bola(0.11 * g, -0.2, q * 0.25 * g + 0.03, c * 0.25 * g, 1.45, 0.62, 0.34, 0, 0, 0, 12); o.bola(0.085 * g, -0.1, q * 0.245 + 0.03, c * 0.245, 1.3, 0.55, 0.34, 0, 0, 0, 10); }
  o.cor(OURO, 0.7).bola(0.05, 0.2, -0.245, 0, 0.8, 1.5, 0.6, 0, 0, -0.35, 10).bola(0.036, 0.15, -0.27, 0.04, 0.8, 1.4, 0.6, 0, 0, -0.5, 8).bola(0.036, 0.15, -0.27, -0.04, 0.8, 1.4, 0.6, 0, 0, -0.5, 8);
});
/** As fitas da ponta do rabo. */
const fitas = (): THREE.Group => semSombra(monta((o) => { for (const [s, c, l] of [[-1, TEAL, 0.5], [0, VERMELHO, 0.66], [1, OURO, 0.5]] as const) o.cor(c, 0.75).fio([[0, 0, 0], [-l * 0.35, s * 0.07 + 0.03, s * 0.03], [-l * 0.7, s * 0.13 - 0.02, s * 0.05], [-l, s * 0.17 + 0.02, s * 0.06]], 0.016, 12).bola(0.045, -l - 0.02, s * 0.17 + 0.02, s * 0.06, 1.3, 0.8, 0.4, 0, 0, 0, 8); }));
export const PASSO = 0.2;
/** A pipa inteira. A cabeça vai para onde mandam, e cada roda do corpo passa pelo mesmo caminho. */
export class Dragao {
  readonly g = new THREE.Group(); readonly cab = new THREE.Group(); private readonly rabo = fitas(); private readonly inst: THREE.InstancedMesh[]; private readonly o = new THREE.Object3D(); private readonly linha: THREE.Mesh;
  /** O caminho da cabeça, do mais novo para o mais velho. */ readonly rastro: THREE.Vector3[] = []; /** Onde cada roda está agora. */ readonly rodas: THREE.Vector3[] = []; readonly p = v3(); readonly v = v3(); n: number; private lado = 1; private sobe = 0; private brilho = 0; private tonto = 0; private t = 0;
  constructor(n: number, private readonly max = 40) {
    this.n = n; const mats = [disco(VERMELHO, CREME), disco(OURO, VERMELHO), disco(TEAL, CREME)]; this.inst = mats.map((m) => { const i = new THREE.InstancedMesh(m.geometry, m.material as THREE.Material, Math.ceil(max / 3) + 1); i.frustumCulled = false; i.castShadow = true; i.raycast = () => {}; i.count = 0; this.g.add(i); return i; });
    const c = cabeca(); c.scale.setScalar(1.2); this.cab.add(c); this.cab.rotation.order = this.o.rotation.order = 'YXZ'; this.rabo.rotation.order = 'YXZ'; const lg = new THREE.BufferGeometry(), id: number[] = []; for (let i = 0; i < 16; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(34 * 3), 3)); lg.setIndex(id); this.linha = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0xfff3df, side: THREE.DoubleSide, toneMapped: false })); this.linha.frustumCulled = false; this.linha.raycast = () => {}; this.g.add(this.cab, this.rabo, this.linha);
    for (let i = 0; i < max; i++) this.rodas.push(v3());
  }
  get comp(): number { return this.n * PASSO; }
  /** Põe a pipa toda esticada para trás. */
  poe(x: number, y: number, z: number, dx = -1, dy = 0): void { this.p.set(x, y, z); this.rastro.length = 0; for (let i = 0; i < 160; i++) this.rastro.push(v3(x + dx * i * 0.07, y + dy * i * 0.07 + sin(i * 0.12) * 0.05, z)); this.v.set(-dx, -dy, 0); }
  cresce(): void { this.n = min(this.max, this.n + 1); this.brilho = 1; }
  tonteia(): void { this.tonto = 1; }
  /** Leva a cabeça na direção de um ponto, sem passar da velocidade. */
  vai(x: number, y: number, dt: number, vel = 5.2, pega = 9): void { const k = 1 - Math.exp(-dt * pega), dx = (x - this.p.x) * k, dy = (y - this.p.y) * k, d = Math.hypot(dx, dy), m = d > vel * dt ? (vel * dt) / d : 1; this.p.x += dx * m; this.p.y += dy * m; }
  passo(dt: number, mao?: THREE.Vector3): void {
    this.t += dt; this.brilho = max(0, this.brilho - dt * 1.1); this.tonto = max(0, this.tonto - dt * 1.2); const t = this.t, r = this.rastro; if (!r.length) return;
    // a cabeça marca o caminho de tempos em tempos
    if (dt > 0) { const d = this.p.distanceTo(r[0]); if (d > 0.07) { this.v.copy(this.p).sub(r[0]).normalize(); r.unshift(this.p.clone()); if (r.length > 260) r.length = 260; } }
    const k = 1 - Math.exp(-dt * 9), al = this.v.x >= -0.12 ? 1 : -1; this.lado += ((abs(this.v.x) < 0.3 ? Math.sign(this.lado) || 1 : al) - this.lado) * (dt ? k * 0.8 : 1); this.sobe += (Math.max(-1.1, min(1.1, atan2(this.v.y, max(0.25, abs(this.v.x))))) - this.sobe) * (dt ? k : 1);
    const q = (1 - this.lado) / 2; this.cab.position.copy(this.p); this.cab.position.y += sin(t * 2.3) * 0.025; this.cab.rotation.set(0, -(0.5 + (PI - 1) * q), this.sobe + sin(t * 2.3) * 0.05 + sin(t * 26) * 0.35 * this.tonto);
    // as rodas, uma atrás da outra, no mesmo caminho
    let i = 0, ac = 0, alvo = PASSO * 1.45; let a = this.p; const c = [0, 0, 0]; for (let j = 0; j < r.length && i < this.n; j++) { const b = r[j], l = a.distanceTo(b); while (i < this.n && l > 0 && ac + l >= alvo) { const u = (alvo - ac) / l, P = this.rodas[i], tx = a.x - b.x, ty = a.y - b.y, f = i / this.n, ond = sin(t * 3.2 - i * 0.5) * 0.035 * min(1, i / 4); P.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + ond, a.z - 0.02 - i * 0.004); this.o.position.copy(P); const ang = atan2(ty, tx); this.o.rotation.set(0, 0, 0); this.o.quaternion.setFromEuler(EU.set(0, 0, ang + sin(t * 26 + i) * 0.2 * this.tonto)).multiply(GIRA); this.o.scale.setScalar((f > 0.55 ? 1 - (f - 0.55) * 1.05 : 1) * (1 + this.brilho * 0.35 * max(0, sin((f * 1.4 - (1 - this.brilho)) * 9)))); this.o.updateMatrix(); this.inst[i % 3].setMatrixAt(c[i % 3]++, this.o.matrix); i++; alvo += PASSO; if (i === this.n) { this.rabo.position.copy(P); this.rabo.rotation.set(0, 0, ang + sin(t * 4) * 0.12); } } ac += l; a = b; }
    this.inst.forEach((m, j) => { m.count = c[j]; m.instanceMatrix.needsUpdate = true; });
    if (mao) { const at = this.linha.geometry.attributes.position as THREE.BufferAttribute, f = this.rodas[0], dx = f.x - mao.x, dy = f.y - mao.y, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * 0.008, ny = (dx / l) * 0.008; for (let j = 0; j <= 16; j++) { const u = j / 16, X = mao.x + dx * u, Y = mao.y + dy * u - sin(u * PI) * 0.16, Z = mao.z + (f.z - 0.05 - mao.z) * u; at.setXYZ(j * 2, X - nx, Y - ny, Z); at.setXYZ(j * 2 + 1, X + nx, Y + ny, Z); } at.needsUpdate = true; } this.linha.visible = !!mao;
  }
}
const EU = new THREE.Euler(), GIRA = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.95, 0));

/* ---------- as lanternas ---------- */
function papel(luz: number): THREE.Group {
  return monta((o) => {
    const on = luz > 0, P: [number, number][] = [[0.085, -0.235], [0.2, -0.175], [0.262, -0.06], [0.262, 0.06], [0.2, 0.175], [0.085, 0.235]];
    o.cor(on ? 0xff7040 : 0x93564f, 0.85, 'liso', on ? 0.62 : 0).torno(P, 0, 0, 0, 22); if (on) o.cor(0xffe29a, 0.9, 'liso', 1).torno([[0.05, -0.236], [0.001, -0.236]].reverse() as [number, number][], 0, 0, 0, 12);
    o.cor(on ? 0xd8452f : 0x6f403d, 0.8); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; o.fio(P.map(([r, y]) => [cos(a) * (r + 0.004), y, sin(a) * (r + 0.004)] as [number, number, number]), 0.0065, 7); }
    o.cor(on ? OURO : 0xa48a5a, 0.5).tubo(0.095, 0.1, 0.045, 0, 0.225, 0, 0, 0, 0, 18).tubo(0.1, 0.095, 0.045, 0, -0.27, 0, 0, 0, 0, 18).aro(0.045, 0.01, 0, 0.3, 0).barra([0, -0.27, 0], [0, -0.35, 0], 0.01).bola(0.026, 0, -0.355, 0).cor(on ? 0xe8503c : 0x7b4540, 0.9).tubo(0.022, 0.036, 0.17, 0, -0.54, 0, 0, 0, 0, 12);
    if (on) o.halo(0, 0, 0.1, 0xffb25a, 1.5, 0, 0.55);
  });
}
let moldeA: THREE.Group | null = null, moldeB: THREE.Group | null = null;
export interface Lanterna { g: THREE.Group; acende(sim: boolean): void; acesa: boolean }
export function lanterna(tam = 1, acesa = false): Lanterna {
  moldeA ??= papel(0); moldeB ??= papel(1); const g = new THREE.Group(), a = moldeA.clone(), b = moldeB.clone(); semSombra(b); g.add(a, b); g.scale.setScalar(tam); g.traverse((o) => { o.raycast = () => {}; }); const l: Lanterna = { g, acesa, acende: (s) => { l.acesa = s; a.visible = !s; b.visible = s; } }; l.acende(acesa); return l;
}
/** Um varal de lanterninhas entre dois pontos. */
export function varal(a: [number, number, number], b: [number, number, number], n: number, tam = 0.46): { g: THREE.Group; acende(s: boolean): void } {
  const g = new THREE.Group(), q = (k: number): [number, number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sin(k * PI) * 0.34, a[2] + (b[2] - a[2]) * k]; g.add(semSombra(monta((o) => o.cor(0x5b3a30, 0.9).fio(Array.from({ length: 9 }, (_, i) => q(i / 8)), 0.011, 18))));
  const l = Array.from({ length: n }, (_, i) => { const x = lanterna(tam), p = q((i + 0.5) / n); x.g.position.set(p[0], p[1] - 0.34 * tam, p[2]); g.add(x.g); return x; }); return { g, acende: (s) => l.forEach((x) => x.acende(s)) };
}

/* ---------- a muralha ---------- */
function tijolos(): THREE.CanvasTexture {
  const L = 256, c = document.createElement('canvas'), r = acaso(77); c.width = c.height = L; const x = c.getContext('2d')!; x.fillStyle = '#a58f80'; x.fillRect(0, 0, L, L); const N = 8, h = L / N;
  for (let i = 0; i < N; i++) { const cs = [r(), r(), r(), r()]; for (let j = -1; j < 4; j++) { const w = L / 4, k = cs[(j + 4) % 4], a = j * w + (i % 2 ? w / 2 : 0); x.fillStyle = ['#d3bfac', '#cbb5a2', '#dac8b6', '#c6ae9c', '#d6bda8'][floor(k * 5)]; x.beginPath(); x.roundRect(a + 2, i * h + 2, w - 4, h - 4, 5); x.fill(); x.fillStyle = 'rgba(255,246,232,.35)'; x.fillRect(a + 7, i * h + 3.5, w - 14, 2.5); x.fillStyle = 'rgba(96,70,62,.13)'; x.fillRect(a + 6, (i + 1) * h - 7, w - 12, 3); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
let pedra: THREE.MeshStandardMaterial | null = null; const daPedra = (): THREE.MeshStandardMaterial => (pedra ??= new THREE.MeshStandardMaterial({ map: tijolos(), roughness: 1 }));
/** Um trecho da muralha, de a até b, com a altura que o morro manda. */
export function muralha(h: (x: number) => number, a: number, b: number, /** Até onde vai o chão na frente; longe, sem o murinho, para as cenas. */ F = 0.86): THREE.Group {
  const g = new THREE.Group(), n = Math.ceil((b - a) / 0.4), xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), gs: THREE.BufferGeometry[] = [];
  // cada faixa é uma tira: dois cantos por ponto
  const tira = (A: (x: number) => [number, number], B: (x: number) => [number, number], emPe: boolean): void => { const q = new THREE.BufferGeometry(), p: number[] = [], u: number[] = [], id: number[] = []; xs.forEach((x, i) => { const [ya, za] = A(x), [yb, zb] = B(x); p.push(x, ya, za, x, yb, zb); u.push(x / 1.7, emPe ? ya / 1.7 : za / 1.7, x / 1.7, emPe ? yb / 1.7 : zb / 1.7); if (i) { const k = i * 2; id.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); q.setIndex(id); q.computeVertexNormals(); gs.push(q); };
  const T = -0.9, praca = F > 2; tira((x) => [h(x), T], (x) => [h(x), F], false); if (!praca) tira((x) => [h(x) + 0.2, F], (x) => [h(x) + 0.2, F + 0.16], false); if (!praca) { tira((x) => [h(x) + 0.2, F + 0.16], (x) => [h(x) - 6, F + 0.16], true); tira((x) => [h(x), F], (x) => [h(x) + 0.2, F], true); }
  tira((x) => [h(x) + 0.42, T], (x) => [h(x), T], true); tira((x) => [h(x) + 0.42, T - 0.16], (x) => [h(x) + 0.42, T], false); const m = new THREE.Mesh(mergeGeometries(gs), daPedra()); m.receiveShadow = true; m.raycast = () => {}; g.add(m);
  // os dentes da muralha
  const d = new THREE.BoxGeometry(0.34, 0.24, 0.17), uv = d.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.22, uv.getY(i) * 0.13 + 0.008); const N = floor((b - a) / 0.62), o = new THREE.Object3D(); for (const [z, y, alto] of [[F + 0.08, 0.2, 0.62], [T - 0.08, 0.42, 1]] as const) { if (praca && z > 0) continue; const q = new THREE.InstancedMesh(d, daPedra(), N); for (let i = 0; i < N; i++) { const x = a + (i + 0.5) * 0.62; o.position.set(x, h(x) + y + 0.12 * alto, z); o.scale.set(1, alto, 1); o.rotation.z = atan2(h(x + 0.2) - h(x - 0.2), 0.4); o.updateMatrix(); q.setMatrixAt(i, o.matrix); } q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.raycast = () => {}; g.add(q); }
  return g;
}
/** O telhado chinês: fundo no meio, e com as quatro pontas levantadas. */
function telhado(o: Obra, w: number, d: number, alt: number, x: number, y: number, z: number, cume = 0.34): void {
  const U = 10, V = 6, faz = (baixo: number): THREE.BufferGeometry => { const p: number[] = [], id: number[] = []; for (let s = 0; s < 4; s++) for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) { const t = (u / U) * 2 - 1, k = v / V, ponta = abs(t) ** 3 * (1 - k) ** 2, ex = 1 + ponta * 0.09, a = (w / 2) * (1 - k) + w * cume * 0.5 * k, b = (d / 2) * (1 - k) + d * 0.03 * k, Y = alt * k ** 1.75 + ponta * 0.24 - baixo, [X, Z] = s === 0 ? [t * a * ex, b * ex] : s === 1 ? [a * ex, -t * b * ex] : s === 2 ? [-t * a * ex, -b * ex] : [-a * ex, t * b * ex]; p.push(X, Y, Z); if (u && v) { const q = s * (V + 1) * (U + 1) + v * (U + 1) + u, e = q - 1, c = q - U - 1, f = c - 1; if (baixo) id.push(f, e, c, c, e, q); else id.push(f, c, e, c, q, e); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };
  const m = new THREE.Matrix4().makeTranslation(x, y, z); o.cor(TELHA, 0.7).geo(faz(0), m).cor(0x7d3f34, 0.9).geo(faz(0.07), m);
  // as quinas de ouro, as telhas e o cume
  const P = (s: number, t: number, k: number): [number, number, number] => { const ponta = abs(t) ** 3 * (1 - k) ** 2, ex = 1 + ponta * 0.09, a = (w / 2) * (1 - k) + w * cume * 0.5 * k, b = (d / 2) * (1 - k) + d * 0.03 * k, Y = alt * k ** 1.75 + ponta * 0.24 + 0.012; const [X, Z] = s === 0 ? [t * a * ex, b * ex] : s === 1 ? [a * ex, -t * b * ex] : s === 2 ? [-t * a * ex, -b * ex] : [-a * ex, t * b * ex]; return [x + X, y + Y, z + Z]; };
  o.cor(0x4d7178, 0.7); for (const s of [0, 1, 3]) for (let i = 1; i < (s ? 5 : 9); i++) { const t = (i / (s ? 5 : 9)) * 2 - 1; o.fio([0, 0.3, 0.6, 0.97].map((k) => P(s, t, k)), 0.02, 7); } o.cor(OURO, 0.55); for (const s of [0, 1, 2, 3]) o.fio([0, 0.25, 0.5, 0.75, 1].map((k) => P(s, 1, k)), 0.032, 10).bola(0.055, ...P(s, 1, 0)); for (const s of [0, 1, 3]) o.fio([-1, -0.6, -0.2, 0.2, 0.6, 1].map((t) => { const q = P(s, t, 0); return [q[0], q[1] - 0.04, q[2]] as [number, number, number]; }), 0.027, 14); const c = w * cume * 0.5; o.barra([x - c, y + alt + 0.02, z], [x + c, y + alt + 0.02, z], 0.05).bola(0.075, x - c, y + alt + 0.05, z).bola(0.075, x + c, y + alt + 0.05, z);
}
/** A torre de vigia: pedra embaixo, sala de madeira em cima. As janelas acendem. */
export function torre(): { g: THREE.Group; acende(s: boolean): void } {
  const g = new THREE.Group(), cx = new THREE.BoxGeometry(2.5, 1.9, 1.5), p = cx.attributes.position, n = cx.attributes.normal, uv = cx.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i)) / 1.7, p.getY(i) / 1.7); const base = new THREE.Mesh(cx, daPedra()); base.position.y = 0.95; base.castShadow = base.receiveShadow = true; g.add(base);
  g.add(monta((o) => {
    o.cor(0x5a3a34, 1).cubo(0.62, 0.66, 0.06, 0, 0.35, 0.74, 0, 0, 0, 0.02).tubo(0.31, 0.31, 0.06, 0, 0.68, 0.71, PI / 2, 0, 0, 20).cor(0xbba491, 1).aro(0.35, 0.06, 0, 0.68, 0.76, 0, 0, 0, PI, 18).cubo(0.1, 0.68, 0.1, -0.35, 0.34, 0.76).cubo(0.1, 0.68, 0.1, 0.35, 0.34, 0.76);
    o.cor(0xcdb7a4, 1).cubo(2.7, 0.14, 1.7, 0, 1.94, 0); o.cor(0xd9b48c, 0.95, 'madeira').cubo(1.9, 0.85, 1.05, 0, 2.43, 0);
    o.cor(0xc0443a, 0.7); for (const x of [-1, -0.34, 0.34, 1]) for (const z of [-0.6, 0.6]) o.tubo(0.06, 0.06, 0.86, x, 2.01, z, 0, 0, 0, 14); o.cubo(2.2, 0.1, 0.1, 0, 2.86, 0.6).cubo(2.2, 0.1, 0.1, 0, 2.86, -0.6).cor(0xa83a33, 0.8).cubo(2.14, 0.05, 0.05, 0, 2.27, 0.62).cor(OURO, 0.6); for (const x of [-0.67, 0, 0.67]) o.bola(0.045, x, 2.86, 0.66);
    telhado(o, 2.95, 1.95, 0.72, 0, 2.93, 0); o.cor(0xd9b48c, 0.95, 'madeira').cubo(1.05, 0.34, 0.66, 0, 3.62, 0).cor(0xc0443a, 0.7); for (const x of [-0.5, 0.5]) o.tubo(0.045, 0.045, 0.36, x, 3.45, 0.34, 0, 0, 0, 12); telhado(o, 1.75, 1.2, 0.52, 0, 3.8, 0, 0.3);
  }));
  const jan = (on: boolean): THREE.Group => semSombra(monta((o) => { o.cor(on ? 0xffd68a : 0x7a6a66, 0.9, 'liso', on ? 0.9 : 0); for (const x of [-0.67, 0, 0.67]) o.cubo(0.44, 0.46, 0.03, x, 2.54, 0.54, 0, 0, 0, 0.01); o.cubo(0.5, 0.2, 0.03, 0, 3.64, 0.345, 0, 0, 0, 0.01); o.cor(MADEIRA, 0.85); for (const x of [-0.67, 0, 0.67]) { for (const k of [-0.07, 0.07]) o.cubo(0.02, 0.46, 0.04, x + k, 2.54, 0.55).cubo(0.44, 0.02, 0.04, x, 2.54 + k, 0.55); } if (on) o.halo(0, 2.55, 0.8, 0xffbf6b, 2.6, 0, 0.35); })), a = jan(false), b = jan(true); b.visible = false; g.add(a, b); g.traverse((o) => { o.raycast = () => {}; });
  return { g, acende: (s) => { a.visible = !s; b.visible = s; } };
}
/** O pinheiro torto, com as copas em pratos. */
export const pinheiro = (k: number): THREE.Group => monta((o) => { const r = acaso(k * 13 + 5), s = k % 2 ? 1 : -1; o.cor(0x7a5546, 0.95, 'madeira').fio([[0, -0.2, 0], [s * 0.12, 0.5, 0], [-s * 0.08, 1.05, 0.03], [s * 0.18, 1.6, 0], [s * 0.1, 2.1, 0]], 0.085, 14).fio([[-s * 0.02, 0.9, 0], [-s * 0.4, 1.15, 0.05], [-s * 0.72, 1.2, 0.05]], 0.045, 8).fio([[s * 0.1, 1.35, 0], [s * 0.5, 1.55, 0.05]], 0.04, 6); for (const [x, y, t] of [[-s * 0.74, 1.3, 0.42], [s * 0.56, 1.66, 0.46], [-s * 0.12, 1.86, 0.4], [s * 0.12, 2.26, 0.5]] as const) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + r(); o.cor([0x6f9a74, 0x7ea982, 0x5f8a68][i % 3], 0.95).bola(t * (0.5 + r() * 0.14), x + cos(a) * t * 0.55, y + r() * 0.07, sin(a) * t * 0.35, 1, 0.42, 0.85, 0, 0, 0, 12); } });

/* ---------- a pressa do Crisinhe ---------- */
/** O foguetinho: sobe reto, e estoura lá em cima. A ponta é +y. */
export const foguete = (): THREE.Group => monta((o) => { o.cor(0xe0503f, 0.6).tubo(0.07, 0.07, 0.26, 0, -0.13, 0, 0, 0, 0, 16).cor(OURO, 0.5).tubo(0.073, 0.073, 0.04, 0, -0.02, 0, 0, 0, 0, 16).tubo(0.002, 0.085, 0.15, 0, 0.13, 0, 0, 0, 0, 16).cor(BAMBU, 0.9).barra([0.05, 0.05, 0], [0.05, -0.55, 0], 0.01).cor(0xffe08a, 1, 'liso', 1).bola(0.05, 0, -0.17, 0, 0.9, 1.7, 0.9).halo(0, -0.2, 0.05, 0xffb04a, 0.8, 0, 0.7); });
/** A caixa de foguetes dele. */
export const caixote = (): THREE.Group => monta((o) => { o.cor(0x9a6a48, 0.9, 'madeira').cubo(0.5, 0.3, 0.36, 0, 0.15, 0).cor(0x7c523a, 0.9, 'madeira').cubo(0.54, 0.05, 0.4, 0, 0.29, 0); for (const [x, z, a] of [[-0.14, 0.04, 0.12], [0.02, -0.06, -0.05], [0.15, 0.05, -0.16]] as const) o.em(x, 0.44, z, (q) => q.cor(0xe0503f, 0.6).tubo(0.05, 0.05, 0.2, 0, -0.1, 0, 0, 0, 0, 14).cor(OURO, 0.5).tubo(0.002, 0.062, 0.11, 0, 0.1, 0, 0, 0, 0, 14), 0, 1, 0, a); });
/** A nuvenzinha de chuva. */
export const nuvem = (k: number): THREE.Group => semSombra(monta((o) => { const r = acaso(k * 31 + 3); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; o.cor([0x9fb0cc, 0xb3c1d9, 0x8fa2c2][i % 3], 1).bola(0.17 + r() * 0.06, cos(a) * 0.25, sin(a) * 0.1 + 0.02, sin(a * 2) * 0.06, 1, 0.86, 0.9, 0, 0, 0, 14); } o.cor(0xc4d0e4, 1).bola(0.25, 0, 0.09, 0.04, 1.15, 0.85, 0.9, 0, 0, 0, 16); o.cor(0x6fa3dc, 0.25); for (let i = 0; i < 4; i++) o.bola(0.028, -0.2 + i * 0.13, -0.24 - (i % 2) * 0.09, 0.08, 0.75, 1.5, 0.75, 0, 0, 0, 10); }));
/** O aviso do foguete: bolinhas piscando por onde ele vai passar. */
export class Aviso {
  readonly o: THREE.InstancedMesh; private readonly q = new THREE.Object3D(); constructor(private readonly n = 26) { this.o = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffdf7a }), n); this.o.frustumCulled = false; this.o.visible = false; this.o.raycast = () => {}; }
  mostra(a: THREE.Vector3, b: THREE.Vector3, t: number): void { this.o.visible = true; for (let i = 0; i < this.n; i++) { const k = (i + 0.5) / this.n; this.q.position.lerpVectors(a, b, k); this.q.scale.setScalar(0.55 + 0.65 * max(0, sin(t * 11 - i * 0.55))); this.q.updateMatrix(); this.o.setMatrixAt(i, this.q.matrix); } this.o.instanceMatrix.needsUpdate = true; }
}

/* ---------- a linha enrolada ---------- */
/** A linha vermelha por onde o dedo passa: o que já foi fica dourado. */
export class Linha {
  readonly g = new THREE.Group(); readonly curva: THREE.CatmullRomCurve3; readonly comp: number; private readonly falta: THREE.Mesh; private readonly feita: THREE.Mesh; readonly conta: THREE.Group; private readonly total: number; private readonly seg: number;
  constructor(pts: [number, number, number][]) {
    this.curva = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'); this.comp = this.curva.getLength(); this.seg = Math.ceil(this.comp / 0.07); const g = new THREE.TubeGeometry(this.curva, this.seg, 0.05, 10), m = (c: number, e: number): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, emissive: e, emissiveIntensity: 0.5 });
    this.falta = new THREE.Mesh(g, m(0xd9483c, 0x3a0a06)); this.feita = new THREE.Mesh(g.clone().setIndex(g.index!.clone()), m(0xf7c65a, 0x6b4208)); this.total = g.index!.count; this.conta = monta((o) => { o.cor(0xfff0c4, 0.35, 'liso', 0.5).bola(0.17, 0, 0, 0, 1, 1, 1, 0, 0, 0, 22).cor(OURO, 0.5).aro(0.175, 0.03, 0, 0, 0, 0, 0, 0, PI * 2, 28).halo(0, 0, 0.1, 0xffd27a, 1.1, 0, 0.5); }); this.g.add(this.falta, this.feita, this.conta); this.g.traverse((o) => { o.raycast = () => {}; }); this.anda(0);
  }
  anda(s: number): void { const k = min(1, max(0, s / this.comp)), c = Math.round((this.total * k) / 60) * 60; this.feita.geometry.setDrawRange(0, c); this.falta.geometry.setDrawRange(c, this.total - c); this.curva.getPointAt(k, this.conta.position); this.conta.position.z += 0.06; }
  solta(): void { this.g.removeFromParent(); this.falta.geometry.dispose(); this.feita.geometry.dispose(); (this.falta.material as THREE.Material).dispose(); (this.feita.material as THREE.Material).dispose(); }
}
/** As voltas de linha em volta de quem se enrolou. */
export const volta = (r: number, i: number): THREE.Group => monta((o) => o.cor(0xd9483c, 0.8).aro(r, 0.03, 0, 0, 0, PI / 2 + 0.16 * (i % 2 ? 1 : -1), 0.1 * i, 0, PI * 2, 30));

/* ---------- a paisagem ---------- */
/** As montanhas em pé da China, em fileiras que somem na névoa, com a muralha passando por cima. */
export function montanhas(de: number, ate: number): THREE.Group {
  const g = new THREE.Group(), cam: [z: number, alto: number, cor: number, passo: number][] = [[-15, 3.4, 0x8fa59a, 4.2], [-23, 6.4, 0xa3aebb, 4.6], [-33, 9.6, 0xbdb9cf, 6.4]];
  for (const [z, alto, cor, passo] of cam) g.add(semSombra(monta((o) => { const r = acaso(floor(-z) * 7); o.poupa = 0.8; for (let x = de; x < ate; x += passo * (0.7 + r() * 0.6)) { const h = alto * (0.55 + r() * 0.6), w = passo * (0.34 + r() * 0.2); o.cor(cor, 1).varia(0.05).torno([[w * 1.5, -6], [w * 1.22, -1], [w * 1.02, h * 0.35], [w * 0.8, h * 0.68], [w * 0.52, h * 0.9], [w * 0.2, h], [0.001, h * 1.015]], x, 0, z + r() * 2, 14, 1, 0, r() * 6, 0); if (z > -20) for (let i = 0; i < 5; i++) { const a = r() * 7; o.cor(0x7c9a80, 1).varia(0.07).bola(w * (0.3 + r() * 0.16), x + cos(a) * w * 0.5, h * (0.72 + r() * 0.2), z + 1 + sin(a) * w * 0.4, 1.2, 0.7, 1, 0, 0, 0, 10); } } })));
  // a muralha de longe, sobe e desce pelos morros
  g.add(semSombra(monta((o) => { const y = (x: number): number => 1.5 + sin(x * 0.42) * 0.8 + sin(x * 0.17 + 1) * 0.9; for (let x = de; x < ate; x += 0.62) { const a = atan2(y(x + 0.3) - y(x - 0.3), 0.6); o.cor(0xcdb8ab, 1).cubo(0.68, 0.5, 0.4, x, y(x), -12.6, 0, 0, a, 0.01).cubo(0.22, 0.16, 0.42, x, y(x) + 0.32, -12.6, 0, 0, a, 0.01); } for (let x = de + 3; x < ate; x += 9.5) { o.cor(0xc2ab9d, 1).cubo(1.1, 1.5, 0.9, x, y(x) + 0.5, -12.6, 0, 0, 0, 0.02).cor(0xffd68a, 1, 'liso', 0.7).cubo(0.2, 0.24, 0.92, x - 0.25, y(x) + 0.85, -12.58).cubo(0.2, 0.24, 0.92, x + 0.25, y(x) + 0.85, -12.58); telhado(o, 1.6, 1.3, 0.5, x, y(x) + 1.25, -12.6); } })));
  // a névoa entre as fileiras
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d')!, l = x.createLinearGradient(0, 0, 0, 128); for (const [k, a] of [[0, 0], [0.45, 0.6], [0.7, 0.9], [1, 1]] as const) l.addColorStop(k, `rgba(255,232,222,${a})`); x.fillStyle = l; x.fillRect(0, 0, 4, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; for (const [z, y, h, o] of [[-11.4, -1.5, 4.4, 0.92], [-18, -0.4, 6, 0.85], [-28, 0.6, 9, 0.8]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(ate - de + 50, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: o, depthWrite: false, fog: false })); m.position.set((de + ate) / 2, y, z); m.raycast = () => {}; g.add(m); }
  return g;
}
/** A encosta logo atrás do murinho, com os arbustos: nas cenas, ela cobre o gramado de casa. */
export function encosta(): THREE.Group {
  const g = new THREE.Group(), c = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({ color: 0xb4c3b4, fog: false })); c.rotation.x = -PI / 2; c.position.set(0, 0.022, -21.2); g.add(c, semSombra(monta((o) => { const r = acaso(91); o.poupa = 0.8; for (let i = 0; i < 46; i++) { const x = -11 + i * 0.49 + r() * 0.2, t = 0.34 + r() * 0.2; o.cor([0x86a389, 0x93ae92, 0x7c9a84][i % 3], 1).bola(t, x, 0.3 + r() * 0.16, -1.75 - r() * 0.5, 1.2, 1, 0.8, 0, 0, 0, 12); } }))); return g;
}
/** A lua cheia da festa. */
export function lua(): THREE.Group {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!, l = x.createRadialGradient(128, 128, 40, 128, 128, 128); l.addColorStop(0, 'rgba(255,244,214,.75)'); l.addColorStop(0.4, 'rgba(255,232,196,.26)'); l.addColorStop(1, 'rgba(255,226,190,0)'); x.fillStyle = l; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff6df'; x.beginPath(); x.arc(128, 128, 56, 0, 7); x.fill(); x.fillStyle = 'rgba(238,214,178,.5)'; for (const [a, b, r] of [[112, 112, 13], [146, 136, 9], [122, 150, 7], [142, 104, 6]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.raycast = () => {}; const g = new THREE.Group(); g.add(m); return g;
}
