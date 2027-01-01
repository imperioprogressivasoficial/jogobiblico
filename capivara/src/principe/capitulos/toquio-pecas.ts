/** As peças do capítulo 6: os tambores, as lanternas de papel, as trilhas de madeira, a bola de festa e o festival com as cerejeiras, a torre e o monte nevado. */
import * as THREE from 'three';
import { economia, estrela, Obra as Base } from '../../festas/obra';

const { PI, sin, cos } = Math;
/** Aqui os blocos são medidos pelo meio, e não pela base. */
class Obra extends Base { override cubo(w: number, h: number, d: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.03): this { const q = new THREE.Vector3(0, -h / 2, 0).applyEuler(new THREE.Euler(rx, ry, rz)); return super.cubo(w, h, d, x + q.x, y + q.y, z + q.z, rx, ry, rz, r); } }
const monta = (f: (o: Obra) => unknown): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** A cor de cada tambor: o do Príncipe, o dela e o do Tom. */
export const CORES = [0xf0973c, 0xe2577f, 0x4f8fd4] as const;
export const TRILHA = { x: 1.02, longe: -1.62, perto: 1.3, y: -0.34 };
const MADEIRA = 0xb9773f, MADEIRA2 = 0x8c5630, VERMELHO = 0xd8433a, ROSA = 0xf7b6c9;

/** O desenho de cada um na pele do tambor: patinha, flor e estrela. */
function marca(o: Obra, i: number): void {
  o.cor(CORES[i], 0.5);
  if (i === 0) { o.bola(0.13, 0, -0.045, 0, 1.15, 0.95, 0.16); for (const [x, y] of [[-0.155, 0.07], [-0.055, 0.155], [0.055, 0.155], [0.155, 0.07]]) o.bola(0.052, x, y, 0, 0.9, 1.2, 0.3); }
  else if (i === 1) { for (let k = 0; k < 5; k++) { const a = (k / 5) * PI * 2; o.bola(0.085, sin(a) * 0.115, cos(a) * 0.115, 0, 0.82, 1.15, 0.2, 0, 0, -a); } o.cor(0xffd66b, 0.5).bola(0.05, 0, 0, 0.012, 1, 1, 0.4); }
  else o.forma(estrela(), 0.025, 0, 0, 0, 0, 0, 0, 0.23, 0.02);
}
/** Um tambor grande de madeira, com a pele virada para nós. A origem fica no meio da pele; `pele` é o que pisca na batida. */
export function tambor(i: number): { g: THREE.Group; pele: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> } {
  const g = monta((o) => {
    o.cor(0xfbf0da, 0.85).tubo(0.41, 0.41, 0.03, 0, 0, -0.03, PI / 2, 0, 0, 40).cor(CORES[i], 0.45).torno([[0.3, -0.62], [0.42, -0.56], [0.5, -0.34], [0.5, -0.24], [0.45, -0.06], [0.43, -0.02]], 0, 0, 0, 40, 1, PI / 2).cor(0x3a2a33, 0.6).aro(0.42, 0.036, 0, 0, -0.012, 0, 0, 0, PI * 2, 44).aro(0.385, 0.01, 0, 0, 0.004, 0, 0, 0, PI * 2, 40);
    o.cor(0xf5c542, 0.3); for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2; o.bola(0.024, sin(a) * 0.447, cos(a) * 0.447, -0.05, 1, 1, 1, 0, 0, 0, 8); }
    o.em(0, 0, 0.004, (q) => marca(q, i)); o.cor(MADEIRA2, 0.8, 'madeira'); for (const s of [-1, 1]) o.barra([s * 0.34, -0.3, -0.16], [s * 0.42, -0.52, -0.5], 0.045);
  });
  const pele = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); pele.position.z = 0.03; pele.renderOrder = 3; g.add(pele); return { g, pele };
}
/** O aro que fecha em volta do tambor: quando encosta nele, é a hora. */
export function aro(i: number): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> { const m = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.5, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(CORES[i]).lerp(new THREE.Color(0xffffff), 0.45), transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })); m.renderOrder = 6; return m; }
/** Uma lanterna de papel redonda, acesa por dentro. */
export const lampiao = (cor: number, r = 0.19): THREE.Group => monta((o) => {
  o.cor(cor, 0.6, 'liso', 0.5).bola(r, 0, 0, 0, 1, 0.86, 1, 0, 0, 0, 20); o.cor(new THREE.Color(cor).multiplyScalar(0.72).getHex(), 0.7, 'liso', 0.2); for (const y of [-0.55, -0.2, 0.15, 0.5]) o.aro(r * Math.sqrt(1 - y * y) * 1.005, r * 0.028, 0, y * r * 0.86, 0, PI / 2, 0, 0, PI * 2, 24);
  o.cor(0x33232c, 0.6).tubo(r * 0.42, r * 0.42, r * 0.16, 0, r * 0.8, 0, 0, 0, 0, 16).tubo(r * 0.42, r * 0.42, r * 0.16, 0, -r * 0.95, 0, 0, 0, 0, 16).cor(0xf5c542, 0.5).tubo(r * 0.05, r * 0.11, r * 0.42, 0, -r * 1.36, 0, 0, 0, 0, 8).cor(0xfff2c4, 0.4, 'liso', 0.9).bola(r * 0.42, 0, 0, r * 0.66, 1, 0.9, 0.34, 0, 0, 0, 12).halo(0, 0, 0, cor, r * 5.4, 0.2, 0.34);
});
/** As três trilhas por onde as lanternas chegam, com um friso da cor de cada uma. */
export const trilhas = (): THREE.Group => monta((o) => {
  const { x, longe, perto, y } = TRILHA, n = perto - longe + 0.3, z = (perto + longe) / 2; o.cor(0x4a2f45, 0.85).cubo(x * 2 + 1, 0.14, n + 0.16, 0, y - 0.2, z, 0, 0, 0, 0.05);
  for (let i = 0; i < 3; i++) { const c = (i - 1) * x; o.cor(MADEIRA, 0.75, 'madeira').varia(0.05); for (let k = 0; k < 9; k++) o.cubo(0.72, 0.05, n / 9 - 0.018, c, y - 0.11, longe - 0.1 + (k + 0.5) * (n / 9), 0, 0, 0, 0.012); o.cor(CORES[i], 0.5, 'liso', 0.25); for (const s of [-1, 1]) o.cubo(0.045, 0.085, n, c + s * 0.385, y - 0.09, z, 0, 0, 0, 0.015); }
});
/** A bola de festa: duas metades que se abrem e soltam papel picado. */
export function bola(): { g: THREE.Group; lados: [THREE.Object3D, THREE.Object3D]; fita: THREE.Object3D } {
  const g = new THREE.Group(), R = 0.46, meia = (s: number): THREE.Object3D => {
    const a = monta((o) => { const c = new THREE.SphereGeometry(R, 20, 16, s > 0 ? -PI / 2 : PI / 2, PI), d = new THREE.SphereGeometry(R * 0.94, 20, 16, s > 0 ? -PI / 2 : PI / 2, PI); d.scale(-1, 1, 1); d.scale(-1, 1, 1); o.cor(0xf2b632, 0.3).geo(c as THREE.BufferGeometry, new THREE.Matrix4().makeTranslation(0, -R, 0)); o.cor(0xe2577f, 0.5); for (let k = 0; k < 5; k++) { const t = ((k + 0.5) / 5) * PI; for (const q of [-0.5, 0.12, 0.62]) { const r = R * Math.sqrt(1 - q * q); o.bola(0.05, s * sin(t) * r, -R + q * R, cos(t) * r, 1, 1, 1, 0, 0, 0, 10); } } o.cor(0xffffff, 0.5).aro(R, 0.022, 0, -R, 0, 0, PI / 2, 0, PI * 2, 36); });
    a.traverse((m) => { const q = m as THREE.Mesh; if (q.isMesh) for (const t of [q.material].flat()) t.side = THREE.DoubleSide; }); g.add(a); return a;
  };
  const lados: [THREE.Object3D, THREE.Object3D] = [meia(-1), meia(1)]; g.add(monta((o) => o.cor(0x8c5630, 0.8).tubo(0.014, 0.014, 2.4, 0, 0, 0).cor(0xd8433a, 0.5).bola(0.06, 0, 0.02, 0)));
  const fita = monta((o) => { o.cor(0xffffff, 0.8, 'pano').cubo(0.3, 0.95, 0.014, 0, -0.5, 0, 0, 0, 0, 0.004).cor(0xd8433a, 0.6, 'pano').cubo(0.3, 0.05, 0.02, 0, -0.06, 0, 0, 0, 0, 0.004).cubo(0.3, 0.05, 0.02, 0, -0.94, 0, 0, 0, 0, 0.004).em(0, -0.26, 0.01, (q) => marca(q, 2), 0, 0.5).em(0, -0.5, 0.01, (q) => marca(q, 1), 0, 0.5).em(0, -0.75, 0.01, (q) => marca(q, 0), 0, 0.5); }); fita.position.y = -R; fita.visible = false; g.add(fita); return { g, lados, fita };
}

/** Uma cerejeira em flor. */
export function cerejeira(o: Obra, x: number, z: number, t: number, k = 0): void {
  o.em(x, 0, z, (q) => { q.cor(0x6e4636, 0.9).barra([0, 0, 0], [0.06, 0.8, 0], 0.12, 0.085).barra([0.06, 0.75, 0], [-0.32, 1.3, 0.06], 0.07, 0.04).barra([0.06, 0.75, 0], [0.4, 1.36, -0.04], 0.07, 0.04).barra([0.05, 0.8, 0], [0.04, 1.5, -0.1], 0.06, 0.04);
    const L: [number, number, number, number][] = [[-0.42, 1.42, 0.1, 0.33], [0.02, 1.66, -0.06, 0.4], [0.46, 1.5, 0, 0.35], [-0.14, 1.36, 0.3, 0.27], [0.26, 1.34, 0.28, 0.26], [-0.62, 1.22, -0.08, 0.24], [0.7, 1.28, 0.1, 0.23]]; if (!economia.leve) for (let i = 0; i < 26; i++) { const [a, b, c, r] = L[i % 7], u = i * 2.4, v = 0.9 - ((i * 0.37) % 1.3); L.push([a + sin(u) * r * 0.92, b + v * r * 0.8, c + cos(u) * r * 0.85 + 0.02, 0.085 + (i % 4) * 0.018]); } L.forEach(([a, b, c, r], i) => q.cor([ROSA, 0xf9c6d5, 0xf3a3bb][(i + k) % 3], 0.95, 'liso').varia(0.03).bola(r, a, b, c, 1.1, 0.86, 1, 0, i, 0, economia.leve ? 14 : 16)); }, k, t);
}
function barraca(o: Obra, x: number, z: number, ry: number, c: number, k: number, y = 0): void {
  o.em(x, y, z, (q) => { q.cor(MADEIRA, 0.8, 'madeira').cubo(1.15, 0.5, 0.5, 0, 0.27, 0, 0, 0, 0, 0.03).cor(0xf6e6c6, 0.8).cubo(1.22, 0.06, 0.58, 0, 0.55, 0.02, 0, 0, 0, 0.02).cor(MADEIRA2, 0.8, 'madeira'); for (const s of [-1, 1]) q.cubo(0.06, 1.3, 0.06, s * 0.55, 0.65, -0.2, 0, 0, 0, 0.01);
    for (let i = 0; i < 6; i++) q.cor(i % 2 ? 0xfff6e6 : c, 0.9, 'pano').cubo(0.215, 0.03, 0.72, -0.54 + i * 0.216, 1.3, 0.06, 0.32, 0, 0, 0.008).cubo(0.215, 0.16, 0.02, -0.54 + i * 0.216, 1.12, 0.4, 0, 0, 0, 0.008);
    if (k) for (let i = 0; i < 4; i++) q.cor([0xf7b6c9, 0xfff3e0, 0x9ccf8a][i % 3], 0.7).bola(0.07, -0.3 + i * 0.2, 0.63, 0.1).cor(0xe9cf9a, 0.8).barra([-0.3 + i * 0.2, 0.58, 0.1], [-0.3 + i * 0.2, 0.84, 0.06], 0.008); else for (let i = 0; i < 3; i++) q.cor([0xe2574b, 0xf4c440, 0x62b356][i], 0.5).bola(0.08, -0.28 + i * 0.28, 0.65, 0.08, 1, 1, 0.6).forma(estrela(), 0.02, -0.28 + i * 0.28, 0.82, 0.05, 0, 0, 0, 0.07, 0.01); }, ry);
}
/** Ao longe: o monte de neve, a torre vermelha e branca e os prédios com as janelas acesas. */
export function longe(o: Obra, z: number): void {
  o.cor(0x7f86b8, 1, 'liso').torno([[3.6, 0], [2.5, 0.9], [1.35, 2.1], [0.62, 2.95], [0.34, 3.12], [0.001, 3.08]], -2.1, -0.2, z - 2.6, 40).cor(0xffffff, 0.9, 'liso').torno([[1.05, 2.48], [0.9, 2.6], [0.64, 2.98], [0.36, 3.15], [0.001, 3.11]], -2.1, -0.2, z - 2.6, 40);
  const P: [number, number, number, number][] = [[-3.1, 0.9, 1.3, 0x8f7fb5], [-2.1, 0.8, 1.8, 0x7d83bd], [-1.2, 0.72, 1.35, 0xa488b8], [0.1, 0.8, 1.6, 0x7f8cc4], [2.45, 0.85, 1.7, 0x9580b6], [3.3, 0.9, 1.25, 0x7d83bd]];
  P.forEach(([x, w, h, c], i) => { o.cor(c, 0.95, 'liso').cubo(w, h, 0.5, x, h / 2 - 0.05, z - (i % 2) * 0.3, 0, 0, 0, 0.04).cor(0xffe3a0, 0.6, 'liso', 0.7); for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 0.3); b++) if ((a * 7 + b * 5 + i) % 4) o.cubo(0.12, 0.14, 0.02, x + (a - 1) * 0.22, 0.25 + b * 0.27, z - (i % 2) * 0.3 + 0.255, 0, 0, 0, 0.004); });
  // a torre
  o.em(1.35, 0, z + 0.1, (q) => { const H = [0, 0.75, 1.4, 2.0, 2.55, 3.0], L = [0.62, 0.4, 0.27, 0.18, 0.11, 0.06]; for (let i = 0; i < 5; i++) { q.cor(i % 2 ? 0xfff4ea : 0xe5533d, 0.6); for (const a of [-1, 1]) for (const b of [-1, 1]) q.barra([a * L[i], H[i], b * L[i] * 0.6], [a * L[i + 1], H[i + 1], b * L[i + 1] * 0.6], 0.05 - i * 0.006); q.barra([-L[i], H[i], L[i] * 0.6], [L[i + 1], H[i + 1], L[i + 1] * 0.6], 0.022).barra([L[i], H[i], L[i] * 0.6], [-L[i + 1], H[i + 1], L[i + 1] * 0.6], 0.022).cubo(L[i + 1] * 2.1, 0.05, L[i + 1] * 1.4, 0, H[i + 1], 0, 0, 0, 0, 0.01); } q.cor(0xfff4ea, 0.6).cubo(0.5, 0.2, 0.36, 0, 1.52, 0, 0, 0, 0, 0.05).cor(0xffe3a0, 0.5, 'liso', 0.7).cubo(0.46, 0.07, 0.37, 0, 1.54, 0, 0, 0, 0, 0.01).cor(0xe5533d, 0.6).tubo(0.012, 0.035, 0.6, 0, 3, 0, 0, 0, 0, 8).cor(0xffd25a, 0.4, 'liso', 1).bola(0.045, 0, 3.6, 0); });
}
/** O palco do festival no jogo: tablado, o degrau do fundo com o tambor gigante, cerejeiras e a cidade. */
export const palcoFesta = (): THREE.Group => monta((o) => {
  o.cor(MADEIRA, 0.72, 'madeira').varia(0.05); for (let i = 0; i < 12; i++) o.cubo(0.49, 0.1, 2.7, -2.75 + i * 0.5, -0.05, -2.95, 0, 0, 0, 0.012); o.cor(VERMELHO, 0.6).cubo(6.1, 0.42, 0.08, 0, -0.2, -1.58, 0, 0, 0, 0.02).cor(0xf5c542, 0.4).cubo(6.1, 0.03, 0.1, 0, 0, -1.56, 0, 0, 0, 0.01).cubo(6.1, 0.03, 0.1, 0, -0.39, -1.56, 0, 0, 0, 0.01);
  o.cor(0x8a3a5c, 0.85, 'pano').cubo(4.6, 0.48, 0.9, 0, 0.24, -4, 0, 0, 0, 0.03).cor(0xf5c542, 0.4).cubo(4.62, 0.035, 0.03, 0, 0.47, -3.55, 0, 0, 0, 0.01).cor(MADEIRA, 0.75, 'madeira').cubo(4.6, 0.03, 0.9, 0, 0.485, -4, 0, 0, 0, 0.01); o.cor(0x6b4a78, 1).cubo(20, 0.1, 18, 0, -0.98, 0, 0, 0, 0, 0.02);
  // o tambor gigante, de frente
  o.em(0, 1.26, -4.05, (q) => { q.cor(0xfbf0da, 0.85).tubo(0.62, 0.62, 0.03, 0, 0, 0.02, PI / 2, 0, 0, 44).cor(VERMELHO, 0.5).torno([[0.5, -0.8], [0.72, -0.5], [0.76, -0.38], [0.68, -0.02]], 0, 0, 0, 44, 1, PI / 2).cor(0x3a2a33, 0.6).aro(0.645, 0.05, 0, 0, 0.03, 0, 0, 0, PI * 2, 48).cor(0xf5c542, 0.3); for (let k = 0; k < 18; k++) { const a = (k / 18) * PI * 2; q.bola(0.03, sin(a) * 0.68, cos(a) * 0.68, -0.02, 1, 1, 1, 0, 0, 0, 8); } q.em(0, 0, 0.045, (r) => marca(r, 1), 0, 1.8); q.cor(MADEIRA2, 0.8, 'madeira'); for (const s of [-1, 1]) q.cubo(0.12, 0.9, 0.12, s * 0.66, -0.42, -0.2, 0, 0, s * 0.18, 0.02); });
  cerejeira(o, -2.15, -4.3, 1.5, 0); cerejeira(o, 2.25, -4.5, 1.6, 1); cerejeira(o, -3.6, -3.6, 1.4, 2); cerejeira(o, 3.7, -3.6, 1.4, 0); longe(o, -6.6); barraca(o, -3.3, -0.7, 0.55, VERMELHO, 1, -0.93); barraca(o, 3.3, -0.7, -0.55, 0x4f8fd4, 0, -0.93); barraca(o, -4.9, 0.2, 0.75, 0x62b356, 0, -0.93); barraca(o, 4.9, 0.2, -0.75, 0xf0973c, 1, -0.93);
});
/** A praça do festival, para as cenas. */
export const praca = (): THREE.Group => monta((o) => {
  o.cor(0xd9c7b4, 0.95, 'pedra').cubo(26, 0.06, 22, 0, -0.022, 0, 0, 0, 0, 0.01).cor(0xcbb5a2, 0.95, 'pedra'); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) o.cubo(0.94, 0.02, 0.94, (i - 4) * 0.96, 0.004, 3.4 - j * 0.96, 0, 0, 0, 0.006);
  o.cor(0xb7d49a, 1).cubo(26, 0.05, 8, 0, 0.002, -7.4, 0, 0, 0, 0.01); cerejeira(o, -2.05, -2.6, 1.45, 0); cerejeira(o, 2.2, -2.9, 1.6, 1); cerejeira(o, -3.6, -3.4, 1.6, 2); cerejeira(o, 3.9, -3.2, 1.5, 0); cerejeira(o, 0.5, -4.6, 1.1, 2); barraca(o, -0.95, -2.35, 0.1, VERMELHO, 1); barraca(o, 1.05, -2.45, -0.12, 0x4f8fd4, 0); longe(o, -6.4);
  // o varal de lanternas
  const P = (k: number): [number, number, number] => [-2.6 + k * 5.2, 2.55 - sin(k * PI) * 0.42, -1.7]; o.cor(0x4a3040, 0.8).fio(Array.from({ length: 13 }, (_, i) => P(i / 12)), 0.012, 40); for (let i = 0; i < 9; i++) { const [x, y, z] = P((i + 0.5) / 9), c = CORES[i % 3]; o.cor(c, 0.6, 'liso', 0.3).bola(0.13, x, y - 0.17, z, 1, 0.9, 1, 0, 0, 0, 16).cor(0x33232c, 0.6).tubo(0.055, 0.055, 0.03, x, y - 0.06, z, 0, 0, 0, 12).tubo(0.055, 0.055, 0.03, x, y - 0.3, z, 0, 0, 0, 12); }
});
/** As pétalas caindo: um desenho só, que se repete para sempre. */
export function petalas(n: number, caixa: [w: number, h: number, d: number], meio: THREE.Vector3): { o: THREE.InstancedMesh; passa(t: number): void } {
  const o = new THREE.InstancedMesh(new THREE.CircleGeometry(0.035, 7).scale(1, 0.7, 1), new THREE.MeshBasicMaterial({ color: 0xffc9d8, side: THREE.DoubleSide }), n), q = new THREE.Object3D(); o.frustumCulled = false;
  return { o, passa: (t) => { for (let i = 0; i < n; i++) { const a = i * 2.399, k = ((i * 0.618 + t * (0.05 + (i % 5) * 0.008)) % 1 + 1) % 1; q.position.set(meio.x + (((i * 0.377) % 1) - 0.5) * caixa[0] + sin(t * 0.9 + a) * 0.22, meio.y + (0.5 - k) * caixa[1], meio.z + (((i * 0.713) % 1) - 0.5) * caixa[2]); q.rotation.set(t * 1.3 + a, t * 0.8 + a * 2, a); q.updateMatrix(); o.setMatrixAt(i, q.matrix); } o.instanceMatrix.needsUpdate = true; } };
}
