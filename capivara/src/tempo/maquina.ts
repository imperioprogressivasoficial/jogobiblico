/** A máquina do tempo: o prédio na rua, a cabine com o relógio grande e o túnel por onde ela viaja. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { placa } from '../vila';
import { quadro } from '../vivo/pecas';

const { PI, sin, cos, floor } = Math;
const CREME = 0xfbf1dd, OURO = 0xe0ac3f, ROXO = 0x7a5ab0, ESCURO = 0x4a3a78, AGUA = 0x6fc6c4, VIDRO = 0x9fdcea, CORAL = 0xe0604c, LUZ = 0xffe2a8;
const nova = (): Obra => { const o = new Obra(); o.quina = Math.max(o.quina, 0.03); return o; };
/** Engrenagem de frente para a câmera. */
export function engrenagem(o: Obra, r: number, dentes: number, cor: number, x = 0, y = 0, z = 0, giro = 0): void {
  const s = new THREE.Shape(), n = dentes * 4; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + giro, k = i % 4 < 2 ? r : r * 0.82; if (i) s.lineTo(cos(a) * k, sin(a) * k); else s.moveTo(cos(a) * k, sin(a) * k); } s.closePath();
  const f = new THREE.Path(); f.absarc(0, 0, r * 0.34, 0, PI * 2, true); s.holes.push(f); o.cor(cor, 0.4).forma(s, r * 0.22, x, y, z, 0, 0, 0, 1, r * 0.03, 14).cor(OURO, 0.35).aro(r * 0.34, r * 0.06, x, y, z + r * 0.12);
}
/** Os números e risquinhos do mostrador. */
function numeros(c: CanvasRenderingContext2D, w: number): void {
  const m = w / 2; c.translate(m, m); c.fillStyle = '#4a3a78'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 ${floor(w * 0.115)}px 'Lilita One', sans-serif`;
  for (let i = 0; i < 60; i++) { const a = (i / 60) * PI * 2, g = i % 5 === 0; c.save(); c.rotate(a); c.fillRect(-w * (g ? 0.008 : 0.003), -m * 0.95, w * (g ? 0.016 : 0.006), m * (g ? 0.1 : 0.05)); c.restore(); }
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * PI * 2; c.fillText(String(i), sin(a) * m * 0.7, -cos(a) * m * 0.7 + w * 0.006); }
}
export interface Relogio { g: THREE.Group; /** Ponteiros em minutos desde o 12. */ marca(min: number, cheia?: boolean): void; solta(): void }
/** Relógio de parede, com o centro no zero. */
export function relogio(r: number, px = 220): Relogio {
  const g = nova().cor(OURO, 0.32).aro(r * 1.05, r * 0.1, 0, 0, 0, 0, 0, 0, PI * 2, 48).cor(CREME, 0.6).tubo(r * 1.02, r * 1.02, r * 0.06, 0, 0, -r * 0.05, PI / 2, 0, 0, 48).fecha();
  const q = quadro(r * 1.9, r * 1.9, (c, w) => numeros(c, w), px / r); q.refaz(1); q.g.position.z = r * 0.035; g.add(q.g);
  const mao = (l: number, w: number, cor: number, z: number): THREE.Group => { const h = nova().cor(cor, 0.4).cubo(w, l, r * 0.03, 0, -r * 0.1, 0, 0, 0, 0, w * 0.45).em(0, l - r * 0.1, 0, (o) => o.tubo(0.001, w * 1.25, w * 2.4, 0, 0, 0, 0, 0, 0, 4)).fecha(); h.position.z = z; g.add(h); return h; };
  const H = mao(r * 0.52, r * 0.12, CORAL, r * 0.07), M = mao(r * 0.78, r * 0.075, ESCURO, r * 0.11); const pino = nova().cor(OURO, 0.3).bola(r * 0.085, 0, 0, r * 0.13, 1, 1, 0.6).fecha(); g.add(pino);
  return { g, marca: (m, cheia = false) => { H.rotation.z = -(m / 720) * PI * 2; M.rotation.z = cheia ? 0 : -((m % 60) / 60) * PI * 2; }, solta: () => (q.g.userData.solta as () => void)() };
}

/** Vista da rua: uma cápsula redonda com o relógio em cima da porta. */
export function maquinaFora(): THREE.Group {
  const o = nova();
  o.cor(0xd8cab4, 0.9, 'pedra').tubo(1.42, 1.5, 0.1, 0, 0, 0, 0, 0, 0, 40).cor(OURO, 0.5).aro(1.3, 0.03, 0, 0.11, 0, PI / 2, 0, 0, PI * 2, 44);
  o.cor(ROXO, 0.5).torno([[1.02, 0.1], [1.1, 0.14], [1.16, 0.5], [1.14, 1.2], [1.0, 1.72], [0.78, 2.02]], 0, 0, 0, 36).cor(OURO, 0.35).torno([[1.12, 0.1], [1.17, 0.12], [1.18, 0.22], [1.13, 0.25]], 0, 0, 0, 36).torno([[0.8, 1.96], [0.86, 2.0], [0.84, 2.08], [0.74, 2.1]], 0, 0, 0, 36);
  o.cor(VIDRO, 0.12, 'liso', 0.22).geo(new THREE.SphereGeometry(0.76, 30, 14, 0, PI * 2, 0, PI / 2), new THREE.Matrix4().makeTranslation(0, 2.06, 0)).cor(OURO, 0.35).bola(0.1, 0, 2.86, 0).tubo(0.02, 0.03, 0.3, 0, 2.86, 0, 0, 0, 0, 10).cor(LUZ, 0.4, 'liso', 0.95, 0.2, 0).bola(0.085, 0, 3.2, 0).halo(0, 3.2, 0, 0xffe2a8, 0.9, 0.2, 0.6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.52; o.cor(OURO, 0.35).barra([sin(a) * 1.14, 0.2, cos(a) * 1.14], [sin(a) * 1.13, 1.2, cos(a) * 1.13], 0.03).barra([sin(a) * 1.13, 1.2, cos(a) * 1.13], [sin(a) * 0.82, 2.0, cos(a) * 0.82], 0.03); }
  // a porta iluminada e o tapete
  o.cor(OURO, 0.35).cubo(0.84, 1.02, 0.16, 0, 0.1, 1.07, 0, 0, 0, 0.12).cor(LUZ, 0.7, 'liso', 0.55).cubo(0.66, 0.9, 0.16, 0, 0.1, 1.1, 0, 0, 0, 0.12).cor(ESCURO, 0.5).cubo(0.04, 0.9, 0.17, 0, 0.1, 1.105, 0, 0, 0, 0.01).cor(CORAL, 0.95, 'pano').cubo(0.72, 0.03, 0.55, 0, 0.1, 1.36, 0, 0, 0, 0.01);
  // engrenagens do lado de fora
  o.em(-0.98, 0.66, 0.72, () => { engrenagem(o, 0.34, 9, AGUA); engrenagem(o, 0.22, 7, CORAL, 0.02, 0.54, 0.03, 0.2); }, -0.85); o.em(1.0, 0.86, 0.7, () => { engrenagem(o, 0.28, 8, CORAL); engrenagem(o, 0.2, 6, AGUA, -0.03, -0.46, 0.02, 0.3); }, 0.88);
  const g = o.fecha(), r = relogio(0.4, 200); r.marca(130); r.g.position.set(0, 1.62, 1.06); r.g.rotation.x = -0.2; g.add(r.g);
  placa(g, 'TEMPO', 0.95, 0.2, 0, 0.0, 1.66, '#4a3a78', '#ffe9a8');
  return g;
}

/** Por dentro: parede redonda, janelinhas, painel com botões, o relógio e a alavanca. */
export function cabine(): { g: THREE.Group; relogio: Relogio; alavanca: THREE.Group; engrenagens: THREE.Group[]; luzes: THREE.Group } {
  const o = nova();
  o.cor(0xb59a74, 0.95, 'madeira').tubo(3.6, 3.6, 0.06, 0, -0.06, -0.4, 0, 0, 0, 44).cor(0x8f7bc0, 0.9, 'pano').tubo(1.5, 1.5, 0.015, 0, 0, 0.35, 0, 0, 0, 44).cor(0xc9bbe6, 0.9, 'pano').aro(1.36, 0.03, 0, 0.012, 0.35, PI / 2, 0, 0, PI * 2, 48, 1, 1, 0.4);
  o.cor(0x6b5a9a, 0.85).geo(new THREE.CylinderGeometry(3.3, 3.3, 6.4, 48, 1, true, PI * 0.5, PI).scale(-1, 1, 1), new THREE.Matrix4().makeTranslation(0, 3.2, -0.2));
  for (let i = -4; i <= 4; i++) { const a = PI + i * 0.36; o.cor(OURO, 0.4).barra([sin(a) * 3.24, 0, cos(a) * 3.24 - 0.2], [sin(a) * 3.24, 6.2, cos(a) * 3.24 - 0.2], 0.05); }
  o.cor(OURO, 0.4).geo(new THREE.TorusGeometry(3.22, 0.07, 8, 60, PI).rotateX(-PI / 2), new THREE.Matrix4().makeTranslation(0, 0.5, -0.2)).geo(new THREE.TorusGeometry(3.22, 0.07, 8, 60, PI).rotateX(-PI / 2), new THREE.Matrix4().makeTranslation(0, 3.95, -0.2));
  // janelinhas que mostram as estrelas
  for (const l of [-1, 1]) o.em(l * 1.9, 3.05, -2.3, () => { o.cor(OURO, 0.35).aro(0.36, 0.07, 0, 0, 0, 0, 0, 0, PI * 2, 34).cor(0x2a2f66, 0.3).tubo(0.36, 0.36, 0.03, 0, 0, -0.03, PI / 2, 0, 0, 34); for (let i = 0; i < 6; i++) o.cor(0xfff3c8, 0.5, 'liso', 0.9).bola(0.016 + (i % 3) * 0.008, sin(i * 2.4) * 0.22, cos(i * 1.9) * 0.22, 0.01, 1, 1, 0.4, 0, 0, 0, 8); }, -l * 0.62);
  // o painel embaixo do relógio
  o.em(0, 0, -1.62, () => {
    o.cor(CREME, 0.6).cubo(2.5, 0.86, 0.6, 0, 0, 0, 0, 0, 0, 0.12).cor(OURO, 0.35).cubo(2.56, 0.07, 0.66, 0, 0.82, 0, 0, 0, 0, 0.03).cor(ROXO, 0.5).cubo(2.2, 0.5, 0.04, 0, 0.2, 0.3, 0, 0, 0, 0.02);
    for (let i = 0; i < 7; i++) o.cor([CORAL, AGUA, OURO][i % 3], 0.35, 'liso', 0.2).tubo(0.07, 0.08, 0.045, -0.9 + i * 0.3, 0.45, 0.31, PI / 2, 0, 0, 20);
    for (const x of [-0.78, 0.78]) o.cor(OURO, 0.35).aro(0.13, 0.022, x, 0.3, 0.33, 0, 0, 0, PI * 2, 24).cor(CREME, 0.6).tubo(0.13, 0.13, 0.015, x, 0.3, 0.32, PI / 2, 0, 0, 24).cor(CORAL, 0.4).barra([x, 0.3, 0.345], [x + 0.06, 0.38, 0.345], 0.01, 0.008, 6);
  });
  // coluna e moldura do relógio
  o.cor(ESCURO, 0.5).cubo(1.0, 1.4, 0.22, 0, 0.84, -1.78, 0, 0, 0, 0.08).cor(OURO, 0.35).aro(1.02, 0.07, 0, 2.45, -1.66, 0, 0, 0, PI * 2, 56);
  // a caixa da alavanca
  o.em(1.32, 0, -0.62, () => { o.cor(CREME, 0.6).cubo(0.44, 0.52, 0.5, 0, 0, 0, 0, 0, 0, 0.08).cor(OURO, 0.35).cubo(0.48, 0.05, 0.54, 0, 0.5, 0, 0, 0, 0, 0.02).cor(ESCURO, 0.7).cubo(0.09, 0.02, 0.4, 0, 0.545, 0, 0, 0, 0, 0.006); });
  const g = o.fecha(), r = relogio(0.92, 420); r.g.position.set(0, 2.45, -1.58); g.add(r.g);
  const alavanca = nova().cor(0xb9c2c8, 0.3).barra([0, 0, 0], [0, 0.82, 0], 0.042, 0.036, 12).cor(CORAL, 0.35).bola(0.13, 0, 0.92, 0).fecha(); alavanca.position.set(1.32, 0.5, -0.62); alavanca.rotation.x = -0.5; g.add(alavanca);
  const roda = (tam: number, dentes: number, cor: number, x: number, y: number, z: number): THREE.Group => { const q = nova(); engrenagem(q, tam, dentes, cor); const h = q.fecha(); h.position.set(x, y, z); g.add(h); return h; };
  const engrenagens = [roda(0.42, 10, AGUA, -1.42, 2.0, -1.95), roda(0.28, 8, CORAL, -1.32, 1.34, -1.9), roda(0.36, 9, OURO, 1.42, 1.78, -1.95)];
  const luzes = nova(); for (let i = 0; i < 9; i++) { const a = -1.15 + (i / 8) * 2.3; luzes.cor(LUZ, 0.4, 'liso', 0.95, i * 0.11).bola(0.05, sin(a) * 1.22, 2.45 + cos(a) * 1.22, -1.6, 1, 1, 0.6, 0, 0, 0, 10).halo(sin(a) * 1.22, 2.45 + cos(a) * 1.22, -1.55, 0xffd98a, 0.34, i * 0.11, 0.55); } const L = luzes.fecha(); L.visible = false; g.add(L);
  return { g, relogio: r, alavanca, engrenagens, luzes: L };
}

/** O túnel: arcos de luz que vêm de longe e relógios que passam girando. */
export function tunel(): { g: THREE.Group; passo(dt: number, vel: number): void } {
  const g = new THREE.Group(), N = 13, PASSO = 2.3, FUNDO = -N * PASSO + 4, cores = [0x6a5bd0, 0x8f6fe0, 0xc77fd8, 0x5fb0e0, 0x59c9c0];
  const arcos = Array.from({ length: N }, (_, i) => { const q = nova(); q.cor(cores[i % 5], 0.6, 'liso', 0.75).aro(2.75, 0.05, 0, 0, 0, 0, 0, 0, PI * 2, 56); for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2, G = k % 3 === 0; q.cor(0xfff0c4, 0.6, 'liso', 0.9).cubo(G ? 0.09 : 0.05, G ? 0.36 : 0.2, 0.05, sin(a) * 2.52, cos(a) * 2.52 - (G ? 0.18 : 0.1), 0, 0, 0, 0, 0.01); } const h = q.fecha(); h.position.z = FUNDO + i * PASSO; h.rotation.z = i * 0.21; g.add(h); return h; });
  const coisas = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, d = 1.5 + (i % 3) * 0.3; let h: THREE.Group; if (i % 3 === 0) { const r = relogio(0.26 + (i % 2) * 0.08, 130); r.marca(i * 95); h = r.g; } else if (i % 3 === 1) { const q = nova(); engrenagem(q, 0.24, 8, cores[i % 5]); h = q.fecha(); } else h = nova().cor(OURO, 0.4, 'liso', 0.3).torno([[0.001, 0], [0.15, 0.01], [0.15, 0.05], [0.03, 0.22], [0.15, 0.39], [0.15, 0.43], [0.001, 0.44]], 0, -0.22, 0, 20).fecha(); h.position.set(sin(a) * d, cos(a) * d, FUNDO + i * 3.2); g.add(h); return h; });
  const pontos = nova(); for (let i = 0; i < 90; i++) { const a = i * 2.399, d = 0.9 + (i % 9) * 0.22; pontos.halo(sin(a) * d, cos(a) * d, FUNDO + (i / 90) * N * PASSO, [0xffffff, 0xffe9b0, 0xcfd6ff][i % 3], 0.14 + (i % 4) * 0.06, i * 0.1, 0.8); } const P1 = pontos.fecha(), P2 = P1.clone(); P2.position.z = -N * PASSO; g.add(P1, P2);
  return { g, passo: (dt, vel) => { const d = dt * vel; for (const a of arcos) { a.position.z += d; a.rotation.z += dt * 0.5; if (a.position.z > 4.4) a.position.z -= N * PASSO; else if (a.position.z < 4.4 - N * PASSO) a.position.z += N * PASSO; } coisas.forEach((h, i) => { h.position.z += d * 0.9; h.rotation.z += dt * (i % 2 ? 1.4 : -1.2); h.rotation.y += dt * 0.9; if (h.position.z > 4) h.position.z -= N * PASSO; else if (h.position.z < 4 - N * PASSO) h.position.z += N * PASSO; }); for (const q of [P1, P2]) { q.position.z += d * 1.2; if (q.position.z > N * PASSO) q.position.z -= 2 * N * PASSO; else if (q.position.z < -N * PASSO) q.position.z += 2 * N * PASSO; } } };
}
