/** Cenários e objetos do farol, do circo, do castelo e da arca. */
import * as THREE from 'three';
import { desenho } from '../cenarios';
import { casco } from '../fe/pecas';
import { Obra } from '../festas/obra';
import { faz, semente } from './pecas';

const { sin, cos, PI } = Math;

/* ---------- farol ---------- */
/** A ilhota com o farol listrado, a casinha e o cais. O chão de cima fica em y = 0,24. */
export const ilhota = (): THREE.Group => faz((o) => {
  for (let i = 0; i < 22; i++) { const a = (i / 22) * PI * 2, r = 1 + semente(i) * 0.12; o.cor(o.um([0x8d8a86, 0x9a9690, 0x7b7977]), 0.98, 'pedra').bola(0.42, cos(a) * 2.5 * r, -0.06, sin(a) * 1.05 * r, 1.25, 0.8 + semente(i + 5) * 0.3, 1, 0, a, 0, 11); }
  o.cor(0x7fb552, 0.98).bola(1, 0, 0.04, 0, 2.5, 0.21, 1.06, 0, 0, 0, 34); for (let i = 0; i < 26; i++) { const a = semente(i) * 6.28, r = 0.5 + semente(i + 3) * 0.42; o.cor(o.um([0x6aa344, 0x8cc25c, 0x5f963b]), 0.96).bola(0.1, cos(a) * 2.2 * r, 0.2, sin(a) * 0.85 * r, 1.2, 0.55, 1, 0, 0, 0, 8); }
  // a torre
  const X = -0.95, Z = -0.2, N = 5; o.cor(0x9b948c, 0.95, 'pedra').tubo(0.5, 0.58, 0.22, X, 0.12, Z, 0, 0, 0, 30);
  for (let i = 0; i < N; i++) { const r = (y: number) => 0.44 - y * 0.15; o.cor(i % 2 ? 0xfaf4e8 : 0xe0564a, 0.7).tubo(r((i + 1) / N), r(i / N), 1.9 / N + 0.004, X, 0.32 + (i * 1.9) / N, Z, 0, 0, 0, 32); }
  o.cor(0x6b4630, 0.85, 'madeira').cubo(0.24, 0.42, 0.06, X, 0.32, Z + 0.42, -0.08, 0, 0, 0.03).cor(0xffe08a, 0.6, 'liso', 0.7); for (const y of [1.05, 1.62]) o.bola(0.075, X, y, Z + 0.4 - (y - 0.32) * 0.079, 1, 1.3, 0.35, 0, 0, 0, 14);
  o.cor(0x3c4a5c, 0.6).tubo(0.42, 0.38, 0.09, X, 2.2, Z, 0, 0, 0, 30).aro(0.4, 0.016, X, 2.5, Z, PI / 2); for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; o.barra([X + cos(a) * 0.4, 2.28, Z + sin(a) * 0.4], [X + cos(a) * 0.4, 2.5, Z + sin(a) * 0.4], 0.01, 0.01, 6); }
  o.cor(0xfff3c4, 0.2, 'liso', 1.1).tubo(0.2, 0.2, 0.32, X, 2.29, Z, 0, 0, 0, 22).halo(X, 2.45, Z + 0.24, 0xffe9a8, 1.7, 0, 0.6).cor(0x3c4a5c, 0.6); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; o.barra([X + cos(a) * 0.23, 2.28, Z + sin(a) * 0.23], [X + cos(a) * 0.23, 2.62, Z + sin(a) * 0.23], 0.013, 0.013, 6); }
  o.cor(0xe0564a, 0.6).torno([[0.3, 0], [0.31, 0.03], [0.16, 0.2], [0.03, 0.27], [0.001, 0.28]], X, 2.61, Z, 28).bola(0.05, X, 2.92, Z);
  // o cais
  o.cor(0xb98850, 0.95, 'madeira'); for (let i = 0; i < 9; i++) o.varia(0.1).cubo(0.5, 0.05, 0.155, 1.25, 0.2, 0.62 + i * 0.17, 0, 0, 0, 0.015); o.cor(0x7d4f2b, 0.95, 'madeira'); for (const z of [0.75, 1.35, 1.98]) for (const l of [-1, 1]) o.tubo(0.045, 0.05, 0.75, 1.25 + 0.27 * l, -0.3, z, 0, 0, 0, 10); for (const l of [-1, 1]) o.cor(0xffe2a0, 0.5, 'liso', 0.9).bola(0.05, 1.25 + 0.27 * l, 0.5, 1.98).halo(1.25 + 0.27 * l, 0.5, 2.05, 0xffd27a, 0.6, l, 0.5);
});
export const rochedo = (r: number, i: number): THREE.Group => faz((o) => { for (let k = 0; k < 4; k++) { const a = k * 1.9 + i; o.cor(o.um([0x8d8a86, 0x77767a, 0x9a9690]), 0.98, 'pedra').bola(r * (k ? 0.55 : 0.92), k ? cos(a) * r * 0.55 : 0, k ? 0.02 : 0.1, k ? sin(a) * r * 0.5 : 0, 1.1, k ? 0.75 : 1, 1, 0, a, 0.1, 12); } o.cor(0xf2fbff, 0.9, 'liso', 0.1).aro(r * 1.12, 0.022, 0, 0.03, 0, PI / 2, 0, 0, PI * 2, 26, 1, 1, 0.5); });
/** Barquinho pintado, de vela colorida. A proa aponta para x+. */
export const barquinho = (cor: number, vela: number, luz = true): THREE.Group => faz((o) => {
  casco(o, 3.3, 0.66, 0.8, cor); o.cor(0xfaf0dc, 0.85).cubo(0.24, 0.05, 1.2, -0.95, 0.6, 0); o.cor(0x7d4f2b, 0.9, 'madeira').tubo(0.05, 0.07, 2.7, 0.35, 0.3, 0);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-1.05, 0.15, -1.25, 0.05); s.quadraticCurveTo(-0.65, 1.1, 0, 2.0); s.closePath(); o.cor(vela, 0.95, 'pano').forma(s, 0.04, 0.3, 0.98, 0, 0, 0.95, 0, 1, 0.02);
  const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(0.6, 0.08, 0.95, 0); f.quadraticCurveTo(0.4, 0.7, 0, 1.55); f.closePath(); o.cor(0xfffaf0, 0.95, 'pano').forma(f, 0.04, 0.42, 1.02, 0, 0, 0.95, 0, 1, 0.02);
  o.cor(cor, 0.8).fio([[0.35, 3.0, 0], [0.1, 3.04, 0.02], [-0.12, 2.98, 0]], 0.05, 8); if (luz) o.cor(0xffe2a0, 0.5, 'liso', 1).bola(0.1, 1.35, 1.12, 0).halo(1.4, 1.12, 0.1, 0xffd27a, 1.5, 0, 0.6);
});
/** O facho: um cone de luz de 1 metro que se estica até onde ela aponta. */
export function facho(): THREE.Mesh {
  const g = new THREE.CylinderGeometry(0.1, 0.62, 1, 28, 1, true).translate(0, -0.5, 0);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { forca: { value: 1 } }, vertexShader: 'varying float vY; void main() { vY = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float forca; varying float vY; void main() { gl_FragColor = vec4(vec3(1., .88, .56) * forca * mix(.26, .1, vY), 1.); }' }));
}

/* ---------- circo ---------- */
const listras = (a: string, b: string, n: number): THREE.Texture => desenho(512, 64, n, 1, (c) => { c.fillStyle = a; c.fillRect(0, 0, 512, 64); c.fillStyle = b; c.fillRect(0, 0, 256, 64); c.fillStyle = 'rgba(70,20,30,.14)'; for (const x of [0, 236, 256, 492]) c.fillRect(x, 0, 20, 64); });
/** A lona por dentro, o picadeiro e as arquibancadas. */
export function tenda(): THREE.Group {
  const g = new THREE.Group(), R = 6.2, mapa = listras('#fbf0da', '#d9483f', 14), pano = new THREE.MeshStandardMaterial({ map: mapa, roughness: 1, side: THREE.BackSide, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0.3 });
  const parede = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 3.1, 84, 1, true).translate(0, 1.55, 0), pano), claro = pano.clone(), teto = new THREE.Mesh(new THREE.CylinderGeometry(0.4, R + 0.1, 4.6, 84, 1, true).translate(0, 5.3, 0), claro); claro.emissiveIntensity = 0.62; g.add(parede, teto);
  const chao = new THREE.Mesh(new THREE.CircleGeometry(R * 1.7, 60).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0x8a5f45, roughness: 1 })), areia = new THREE.Mesh(new THREE.CircleGeometry(2.62, 50).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0xeac98c, roughness: 1 })); chao.position.y = 0.004; areia.position.y = 0.014; chao.receiveShadow = areia.receiveShadow = true; g.add(chao, areia);
  g.add(faz((o) => {
    for (let i = 0; i < 30; i++) { const a = (i / 30) * PI * 2; o.em(cos(a) * 2.72, 0, sin(a) * 2.72, () => o.cor(i % 2 ? 0xd9483f : 0xffd45c, 0.8).cubo(0.24, 0.24, 0.585, 0, 0, 0, 0, 0, 0, 0.05), -a); }
    // o babado da lona e os mastros
    for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; if (sin(a) > 0.5) continue; o.cor(i % 2 ? 0xffd45c : 0x4fa3c9, 0.95, 'pano').em(cos(a) * (R - 0.12), 3.1, sin(a) * (R - 0.12), () => o.bola(0.46, 0, 0, 0, 1, 0.72, 0.14, 0, 0, 0, 16), -a + PI / 2); }
    for (const l of [-1, 1]) o.cor(0xffd45c, 0.6).tubo(0.07, 0.09, 6.6, 2.95 * l, 0, -2.75, 0, 0, 0, 16);
    // três degraus de arquibancada
    for (let k = 0; k < 3; k++) for (let i = 0; i < 20; i++) { const a = PI + 0.1 + (i / 19) * (PI - 0.2), r = 3.55 + k * 0.72; o.em(cos(a) * r, 0, sin(a) * r, () => o.cor([0x4fa3c9, 0xd9483f][(i + k) % 2], 0.9, 'madeira').cubo(0.72, 0.3 + k * 0.36, r * 0.168, 0, 0, 0, 0, 0, 0, 0.03), -a); }
  }));
  return g;
}
const PELO = [0xb98a5e, 0xf2e3cf, 0xe58a4e, 0x9aa7b5, 0xf0c04e, 0x8a6a50, 0xf6c9c4, 0x7fae6a];
/** A plateia: bichinhos simples, em três grupos que pulam em horas diferentes. */
export const plateia = (grupo: number): THREE.Group => faz((o) => {
  for (let k = 0; k < 3; k++) for (let i = 0; i < 13; i++) { if ((i + k) % 3 !== grupo) continue; const a = PI + 0.2 + ((i + k * 0.5) / 13.5) * (PI - 0.4), r = 3.55 + k * 0.72, y = 0.3 + k * 0.36, q = i * 7 + k * 13, cor = PELO[Math.floor(semente(q) * PELO.length)]; o.em(cos(a) * r, y, sin(a) * r, () => {
    o.cor([0x4f86b8, 0xe0a13f, 0x6fae5a, 0xc9607c, 0x8a6fb0][q % 5], 0.95, 'pano').bola(0.2, 0, 0.16, 0, 1, 1.05, 0.85, 0, 0, 0, 14).cor(cor, 0.95).bola(0.2, 0, 0.47, 0, 1.05, 0.95, 0.95, 0, 0, 0, 16).cor(0xfdf3e4, 0.9).bola(0.085, 0, 0.42, 0.15, 1.2, 0.8, 0.7, 0, 0, 0, 10).cor(0x3a2620, 0.4).bola(0.025, 0, 0.45, 0.215, 1.2, 0.9, 0.7, 0, 0, 0, 7);
    const e = q % 3; for (const l of [-1, 1]) { o.cor(cor, 0.95).bola(0.065, (e === 1 ? 0.09 : 0.14) * l, e === 1 ? 0.74 : 0.64, 0, e === 1 ? 0.75 : 1, e === 1 ? 2 : 1, 0.6, 0, 0, -0.15 * l, 9).cor(0x241c1a, 0.15).bola(0.026, 0.075 * l, 0.51, 0.17, 1, 1.15, 0.6, 0, 0, 0, 8); }
  }, -a - PI / 2); }
});
export const vareta = (alto: number, cor: number): THREE.Group => faz((o) => { o.cor(0x5a4a78, 0.8).tubo(0.1, 0.16, 0.07, 0, 0, 0, 0, 0, 0, 18).cor(0xfaf0dc, 0.6).barra([0, 0.05, 0], [0, alto, 0], 0.02, 0.011, 10).cor(cor, 0.6); for (let i = 0; i < 5; i++) o.aro(0.021, 0.008, 0, 0.25 + i * (alto - 0.4) / 4, 0, PI / 2, 0, 0, PI * 2, 12); });
export const prato = (cor: number, claro: number): THREE.Group => faz((o) => { o.cor(cor, 0.35).torno([[0.001, 0], [0.13, 0.005], [0.27, 0.05], [0.31, 0.085], [0.305, 0.1], [0.26, 0.07], [0.13, 0.028], [0.001, 0.025]], 0, 0, 0, 34).cor(claro, 0.4); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; o.bola(0.045, cos(a) * 0.24, 0.036, sin(a) * 0.24, 1, 0.55, 1, 0, 0, 0, 10); } o.aro(0.308, 0.014, 0, 0.09, 0, PI / 2, 0, 0, PI * 2, 34).cor(claro, 0.4).bola(0.05, 0, 0.004, 0, 1, 0.6, 1); });

/* ---------- castelo ---------- */
/** A muralha, o portão, duas torres e as bandeiras. A frente fica em z = 0. */
export const muralha = (): THREE.Group => faz((o) => {
  const P = [0xc9beb0, 0xd6ccbe, 0xbcb0a2, 0xded5c8]; let n = 0;
  const parede = (x0: number, x1: number, y0: number, y1: number, z: number): void => { for (let f = 0, y = y0; y < y1 - 0.01; f++, y += 0.26) for (let x = x0 - (f % 2) * 0.22; x < x1; x += 0.44) { const a = Math.max(x0, x), b = Math.min(x1, x + 0.43); if (b - a < 0.06) continue; o.cor(P[Math.floor(semente(n++) * 4)], 0.96, 'pedra').cubo(b - a, 0.25, 0.3, (a + b) / 2, y, z, 0, 0, 0, 0.03); } };
  parede(-3.6, -0.72, 0, 2.5, -0.2); parede(0.72, 3.6, 0, 2.5, -0.2); parede(-0.8, 0.8, 1.7, 2.5, -0.2); for (let i = 0; i < 11; i++) o.cor(P[i % 4], 0.96, 'pedra').cubo(0.38, 0.34, 0.34, -3.3 + i * 0.66, 2.5, -0.2, 0, 0, 0, 0.04);
  // o arco e o portão, com pedra escura por trás para não vazar o campo
  o.cor(0x8f8375, 0.98, 'pedra').cubo(1.7, 1.78, 0.1, 0, 0, -0.34); for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI; o.cor(0xa89a8a, 0.95, 'pedra').cubo(0.21, 0.26, 0.36, cos(a) * 0.78, 1.02 + sin(a) * 0.7 - 0.13, -0.18, 0, 0, a - PI / 2, 0.04); } for (const l of [-1, 1]) for (let i = 0; i < 4; i++) o.cor(0xa89a8a, 0.95, 'pedra').cubo(0.24, 0.25, 0.36, 0.78 * l, i * 0.255, -0.18, 0, 0, 0, 0.04);
  for (let i = 0; i < 6; i++) { const x = -0.55 + i * 0.22, h = 1.0 + Math.sqrt(Math.max(0, 0.44 - x * x)); o.cor(0x8a5a34, 0.92, 'madeira').varia(0.1).cubo(0.21, h, 0.08, x, 0, -0.26, 0, 0, 0, 0.015); } o.cor(0x4a4a55, 0.5); for (const y of [0.35, 1.0]) o.cubo(1.26, 0.07, 0.03, 0, y, -0.2, 0, 0, 0, 0.01); o.cor(0xe9b93e, 0.35).aro(0.07, 0.016, 0.14, 0.7, -0.17);
  // torres
  for (const l of [-1, 1]) { const X = 1.75 * l; for (let f = 0; f < 13; f++) for (let i = 0; i < 9; i++) { const a = ((i + (f % 2) * 0.5) / 9) * PI * 2; if (sin(a) < -0.35) continue; o.cor(P[Math.floor(semente(n++) * 4)], 0.96, 'pedra').em(X + cos(a) * 0.56, f * 0.265, -0.15 + sin(a) * 0.56, () => o.cubo(0.16, 0.255, 0.4, 0, 0, 0, 0, 0, 0, 0.03), -a); }
    o.cor(0xa89a8a, 0.95, 'pedra').tubo(0.74, 0.66, 0.16, X, 3.42, -0.15, 0, 0, 0, 26).cor(0x5a7fb8, 0.8).torno([[0.78, 0], [0.5, 0.5], [0.2, 1.05], [0.001, 1.35]], X, 3.56, -0.15, 28).cor(0xe9b93e, 0.4).bola(0.07, X, 4.95, -0.15).cor(0x4a3c50, 0.9).cubo(0.2, 0.42, 0.05, X, 2.1, 0.6, 0, 0, 0, 0.02).cor(0xa89a8a, 0.95, 'pedra').cubo(0.32, 0.07, 0.12, X, 2.04, 0.62); }
  // estandartes com o coração
  for (const l of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.lineTo(0.24, -0.8); s.lineTo(0, -1.02); s.lineTo(-0.24, -0.8); s.closePath(); o.cor(0xd9483f, 0.95, 'pano').forma(s, 0.03, 1.75 * l, 1.86, 0.66, 0, 0, 0, 1, 0.01).cor(0xffd45c, 0.9); for (const k of [-1, 1]) o.bola(0.075, 1.75 * l + 0.05 * k, 1.5, 0.71, 1, 1.15, 0.3, 0, 0, 0.5 * k, 12); o.bola(0.06, 1.75 * l, 1.43, 0.71, 1, 1.2, 0.3, 0, 0, 0, 12); }
});
export type Arma = 'cinto' | 'couraca' | 'botas' | 'escudo' | 'elmo' | 'espada';
const OURO = 0xf2c14a, CARMIM = 0xd0483f;
/** As peças da armadura, soltas, do tamanho de pegar com o dedo. */
export const arma = (a: Arma): THREE.Group => faz((o) => {
  if (a === 'cinto') o.em(0, 0.12, 0, () => o.cor(0x8a5330, 0.85, 'pano').aro(0.17, 0.03, 0, 0, 0, PI / 2, 0, 0, PI * 2, 34, 1, 1, 1.9).cor(OURO, 0.3).cubo(0.11, 0.12, 0.03, 0, -0.06, 0.19, 0, 0, 0, 0.02).cor(0x8a5330, 0.85).cubo(0.055, 0.06, 0.035, 0, -0.03, 0.192, 0, 0, 0, 0.01), 0, 1, 0.45);
  if (a === 'couraca') { const s = new THREE.Shape(); s.moveTo(-0.13, 0.36); s.quadraticCurveTo(0, 0.27, 0.13, 0.36); s.quadraticCurveTo(0.23, 0.36, 0.23, 0.24); s.quadraticCurveTo(0.17, 0.18, 0.2, 0.0); s.quadraticCurveTo(0, -0.07, -0.2, 0.0); s.quadraticCurveTo(-0.17, 0.18, -0.23, 0.24); s.quadraticCurveTo(-0.23, 0.36, -0.13, 0.36); o.cor(OURO, 0.3).forma(s, 0.09, 0, 0.07, -0.04, 0, 0, 0, 1, 0.035, 14).cor(0xfffaf0, 0.4).cubo(0.035, 0.17, 0.03, 0, 0.15, 0.075).cubo(0.11, 0.035, 0.03, 0, 0.24, 0.075).cor(CARMIM, 0.9); for (let i = -2; i <= 2; i++) o.cubo(0.065, 0.1, 0.05, i * 0.078, 0, 0, 0, 0, 0, 0.015); }
  if (a === 'botas') for (const l of [-1, 1]) o.cor(OURO, 0.32).bola(0.09, 0.11 * l, 0.06, 0.04, 0.95, 0.72, 1.55, 0, 0, 0, 16).tubo(0.082, 0.075, 0.15, 0.11 * l, 0.06, -0.03, 0, 0, 0, 16).cor(0xfffaf0, 0.7).aro(0.082, 0.014, 0.11 * l, 0.205, -0.03, PI / 2).cor(0x7fb552, 0.6).bola(0.032, 0.11 * l - 0.02, 0.13, 0.12, 1.3, 0.45, 0.8, 0.5, 0, 0.6, 9).bola(0.032, 0.11 * l + 0.025, 0.125, 0.125, 1.3, 0.45, 0.8, 0.5, 0, -0.6, 9);
  if (a === 'escudo') escudoAzul(o, 0.24);
  if (a === 'elmo') { o.cor(OURO, 0.28).torno([[0.19, 0], [0.2, 0.03], [0.185, 0.15], [0.12, 0.24], [0.001, 0.275]], 0, 0.06, 0, 30).cor(0xd89f2c, 0.35).aro(0.197, 0.018, 0, 0.08, 0, PI / 2).cor(0xfffaf0, 0.4).cubo(0.03, 0.12, 0.03, 0, 0.12, 0.185).cubo(0.09, 0.03, 0.03, 0, 0.175, 0.18); for (let i = 0; i < 8; i++) { const q = -1.0 + (i / 7) * 2.1; o.cor(i % 2 ? CARMIM : 0xe25a4e, 0.95).bola(0.045, 0, 0.075 + cos(q) * 0.27, -sin(q) * 0.24, 0.62, 1.5, 0.8, -q, 0, 0, 10); } }
  if (a === 'espada') espadaDeLuz(o, 0.55);
});
/** Escudo redondo azul com cruz dourada (meio em y = 0,24 quando `r` é 0,24). */
export function escudoAzul(o: Obra, r: number, y = r + 0.02): void { o.cor(0x3f7fc4, 0.35).bola(r, 0, y, 0, 1, 1, 0.26, 0, 0, 0, 32).cor(OURO, 0.3).aro(r * 0.97, r * 0.085, 0, y, 0.01, 0, 0, 0, PI * 2, 40).cubo(r * 0.17, r * 1.1, r * 0.12, 0, y - r * 0.55, r * 0.24, 0, 0, 0, r * 0.04).cubo(r * 0.72, r * 0.17, r * 0.12, 0, y + r * 0.08, r * 0.24, 0, 0, 0, r * 0.04).cor(0xe8eef4, 0.3); for (const [x, q] of [[-0.55, 0.5], [0.55, 0.5], [-0.5, -0.55], [0.5, -0.55]]) o.bola(r * 0.075, x * r, y + q * r, r * 0.17, 1, 1, 0.6, 0, 0, 0, 10); }
/** A espada do Espírito: a lâmina é clara como luz. */
export function espadaDeLuz(o: Obra, alto: number): void { o.cor(0x8a5330, 0.85).tubo(0.022, 0.024, alto * 0.2, 0, 0.02, 0, 0, 0, 0, 12).cor(OURO, 0.3).bola(0.036, 0, 0.012, 0).cubo(alto * 0.36, 0.04, 0.05, 0, alto * 0.22, 0, 0, 0, 0, 0.018).cor(0xfdf6dc, 0.25, 'liso', 0.45); const s = new THREE.Shape(); s.moveTo(-0.036, 0); s.lineTo(0.036, 0); s.lineTo(0.03, alto * 0.62); s.lineTo(0, alto * 0.74); s.lineTo(-0.03, alto * 0.62); s.closePath(); o.forma(s, 0.02, 0, alto * 0.27, -0.01, 0, 0, 0, 1, 0.006).halo(0, alto * 0.62, 0.03, 0xffefb0, alto * 0.95, 0, 0.35); }
export const cavalete = (): THREE.Group => faz((o) => { o.cor(0xa9744a, 0.92, 'madeira').cubo(3.0, 0.07, 0.62, 0, 0.3, 0, 0, 0, 0, 0.02); for (const x of [-1.3, 0, 1.3]) for (const z of [-0.22, 0.22]) o.tubo(0.04, 0.05, 0.31, x, 0, z, 0, 0, 0, 10); o.cor(0xd9483f, 0.95, 'pano').cubo(3.04, 0.016, 0.44, 0, 0.365, 0, 0, 0, 0, 0.005).cor(0xffd45c, 0.9, 'pano'); for (const z of [-0.2, 0.2]) o.cubo(3.045, 0.02, 0.03, 0, 0.365, z, 0, 0, 0, 0.004); });
/** Bolota do medo: um pompom roxo de cara assustada. */
export const bolota = (i: number): THREE.Group => faz((o) => {
  const c = [0x7a5aa8, 0x5f6fae, 0x8a5a92][i % 3]; o.cor(c, 1).bola(0.17, 0, 0, 0, 1, 1, 1, 0, 0, 0, 18); for (let k = 0; k < 40; k++) { const y = 1 - ((k + 0.5) / 40) * 2, r = Math.sqrt(1 - y * y), a = k * 2.4; o.cor(c, 1).varia(0.12).bola(0.052, cos(a) * r * 0.165, y * 0.165, sin(a) * r * 0.165, 1, 1, 1, 0, 0, 0, 7); }
  for (const l of [-1, 1]) o.cor(0xffffff, 0.4).bola(0.052, 0.066 * l, 0.045, 0.16, 1, 1.15, 0.7, 0, 0, 0, 14).cor(0x241c1a, 0.15).bola(0.022, 0.06 * l, 0.036, 0.197, 1, 1.1, 0.5, 0, 0, 0, 8).cor(0x3c2c54, 0.9).barra([0.03 * l, 0.125, 0.19], [0.11 * l, 0.105, 0.17], 0.012, 0.012, 6); o.cor(0x3c2c54, 0.9).bola(0.032, 0, -0.055, 0.19, 1.2, 0.9, 0.5, 0, 0, 0, 10);
});

/* ---------- arca ---------- */
const TABUA = [0xb9834f, 0xc4905b, 0xad7845, 0xc99a64];
/** Dentro da arca: parede de tábuas, vigas curvas, uma janela para a chuva. A frente da parede fica em z = 0. */
export const porao = (): THREE.Group => faz((o) => {
  o.cor(0x6b4524, 1).cubo(6.4, 6.6, 0.04, -3.74, 0, -0.13).cubo(6.4, 6.6, 0.04, 3.74, 0, -0.13).cubo(1.2, 2.5, 0.04, 0, 0, -0.13).cubo(1.2, 3.1, 0.04, 0, 3.5, -0.13);
  for (let f = 0; f < 24; f++) for (let i = 0; i < 9; i++) { const x0 = -6.8 + i * 1.6 - (f % 3) * 0.5, y = f * 0.27; if (f >= 9 && f <= 12 && x0 < 0.52 && x0 + 1.58 > -0.52) { for (const [a, b] of [[x0, -0.52], [0.52, x0 + 1.58]]) if (b - a > 0.05) o.cor(TABUA[(f * 3 + i) % 4], 0.92, 'madeira').varia(0.05).cubo(b - a, 0.262, 0.1, (a + b) / 2, y, -0.05, 0, 0, 0, 0.012); continue; } o.cor(TABUA[(f * 3 + i) % 4], 0.92, 'madeira').varia(0.05).cubo(1.585, 0.262, 0.1, x0 + 0.79, y, -0.05, 0, 0, 0, 0.012); }
  for (const x of [-4.6, -3.3, -2.15, -1.05, 1.05, 2.15, 3.3, 4.6]) o.cor(0x8a5a34, 0.92, 'madeira').fio([[x, -0.05, 0.12], [x * 1.02, 1.6, 0.05], [x * 0.98, 3.1, 0.16], [x * 0.88, 4.4, 0.5], [x * 0.7, 6.2, 1.2]], 0.095, 26);
  o.cor(0x7d4f2b, 0.92, 'madeira').cubo(1.24, 0.1, 0.2, 0, 2.36, 0.02, 0, 0, 0, 0.02).cubo(1.24, 0.1, 0.16, 0, 3.5, 0.02, 0, 0, 0, 0.02); for (const l of [-1, 1]) o.cubo(0.1, 1.1, 0.16, 0.55 * l, 2.42, 0.02, 0, 0, 0, 0.02);
  for (let i = 0; i < 23; i++) o.cor(TABUA[(i * 5) % 4], 0.92, 'madeira').varia(0.07).cubo(14, 0.05, 0.3, 0, -0.05, 0.1 + i * 0.31, 0, 0, 0, 0.01);
  // palha nos cantos e a lamparina
  for (const l of [-1, 1]) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 0.55; o.cor([0xe6bd55, 0xd3a640, 0xefcf78][i % 3], 1, 'palha').barra([l * 1.75 + cos(a) * r, 0.02 + (1 - r) * 0.12, 0.62 + sin(a) * r * 0.6], [l * 1.75 + cos(a + 0.6) * r * 1.15, 0.04 + (1 - r) * 0.08, 0.62 + sin(a + 0.6) * r * 0.7], 0.018, 0.012, 5); }
  o.cor(0x4a4a55, 0.5).fio([[-1.05, 3.5, 0.2], [-1.05, 3.42, 0.42], [-1.05, 3.2, 0.44]], 0.018, 10).cor(0xffe2a0, 0.4, 'liso', 1).bola(0.1, -1.05, 3.02, 0.44, 0.9, 1.15, 0.9).halo(-1.05, 3.02, 0.5, 0xffc878, 2.4, 0, 0.5).cor(0x4a4a55, 0.5).tubo(0.05, 0.12, 0.08, -1.05, 3.12, 0.44).tubo(0.11, 0.11, 0.03, -1.05, 2.88, 0.44);
});
export const furo = (): THREE.Group => faz((o) => o.cor(0x3a2416, 1).bola(0.075, 0, 0, 0, 1.25, 0.8, 0.12, 0, 0, 0.4, 12).cor(0x5a3a22, 1).fio([[-0.15, 0.03, 0.004], [-0.05, 0.0, 0.006], [0.06, 0.02, 0.006], [0.16, -0.03, 0.004]], 0.009, 8));
export const remendo = (i: number): THREE.Group => faz((o) => { o.em(0, 0, 0, () => { o.cor([0xe0b27a, 0xd6a468, 0xe8bd88][i % 3], 0.92, 'madeira').cubo(0.52, 0.17, 0.045, 0, -0.085, 0.03, 0, 0, 0, 0.012); }, 0, 1, 0, (semente(i) - 0.5) * 0.5); });
export const prego = (): THREE.Group => faz((o) => o.cor(0x8d96a0, 0.35).bola(0.026, 0, 0, 0, 1, 1, 0.55, 0, 0, 0, 10));
/** Pingos que caem do furo até o chão, num desenho só. */
export function pingos(alto: number): THREE.Mesh {
  const g = new THREE.PlaneGeometry(0.3, alto, 1, 1).translate(0, -alto / 2, 0);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, forca: { value: 1 }, alto: { value: alto } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uT, forca, alto; varying vec2 vU; void main() { float y = (1. - vU.y) * alto, k = y * 1.7 - uT * 3.4, f = fract(k), n = floor(k); float x = (vU.x - .5) * .16 + sin(n * 7.3) * .02; float g = smoothstep(.045, .012, length(vec2(x, (f - .5) * .34 * (f > .5 ? .8 : 1.5)))); float fio = smoothstep(.016, .004, abs((vU.x - .5) * .16)) * smoothstep(.5, 0., y / alto) * .8; float a = max(g, fio) * forca; if (a < .02) discard; gl_FragColor = vec4(mix(vec3(.35, .68, .9), vec3(.9, .98, 1.), g * .5), a);
    #include <colorspace_fragment>
  }` }));
}
export const martelo = (): THREE.Group => faz((o) => o.cor(0xa9744a, 0.9, 'madeira').barra([0, 0, 0], [0, 0.4, 0], 0.024, 0.021, 10).cor(0x8d96a0, 0.35).cubo(0.09, 0.1, 0.22, 0, 0.36, 0, 0, 0, 0, 0.02));
