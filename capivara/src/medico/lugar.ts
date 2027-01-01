/** O consultório do Doutor Zelo: maca, girafa de medir, armário dos vidrinhos e o quadro das figurinhas. */
import * as THREE from 'three';
import { azulejo, desenho, janela, listras, modelo, sala, type Cenario } from '../cenarios';
import { coracao, estrela, Obra } from '../festas/obra';

import { COR } from './pecas';

/** Quadro de enxergar: figurinhas que vão ficando pequenas. */
function quadro(): THREE.Mesh {
  const t = desenho(300, 420, 1, 1, (c) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 300, 420);
    const bola = (x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const cora = (x: number, y: number, r: number) => { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); c.fill(); };
    const estr = (x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.fill(); };
    const peixe = (x: number, y: number, r: number) => { c.beginPath(); c.ellipse(x - r * 0.15, y, r * 0.95, r * 0.6, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + r * 0.6, y); c.lineTo(x + r * 1.25, y - r * 0.55); c.lineTo(x + r * 1.25, y + r * 0.55); c.fill(); };
    const f = [cora, estr, bola, peixe], cores = ['#e8604f', '#3f7fb8', '#4c9d62', '#e2952b'];
    ([[1, 62, 82], [2, 42, 192], [3, 29, 276], [4, 20, 338], [5, 13, 386]] as [number, number, number][]).forEach(([n, r, y], l) => { for (let i = 0; i < n; i++) { const k = (i + l) % 4; c.fillStyle = cores[(i * 3 + l) % 4]; f[k](150 + (i - (n - 1) / 2) * r * 2.7, y, k === 2 ? r * 0.8 : r); } });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.29), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.position.set(1.62, 3.08, -2.605);
  return m;
}
/** A girafa que mede o tamanho: `0` a 2,6 de altura. */
function girafa(o: Obra): void {
  o.cor(0xf4bd55, 0.7).cubo(0.4, 2.3, 0.06, 0, 0.12, 0, 0, 0, 0, 0.03).cor(0xc9823a, 0.75);
  for (const [x, y, r] of [[-0.09, 0.5, 0.055], [0.1, 0.82, 0.065], [-0.07, 1.2, 0.06], [0.09, 1.55, 0.05], [-0.08, 1.9, 0.05]]) o.bola(r, x, y, 0.028, 1.1, 1, 0.3);
  o.cor(0x5a3a22, 0.7); for (let i = 0; i < 11; i++) o.cubo(i % 5 ? 0.09 : 0.16, 0.018, 0.02, 0.2 - (i % 5 ? 0.045 : 0.08), 0.3 + i * 0.2, 0.034, 0, 0, 0, 0.004);
  // a cabeça olha por cima
  o.em(0, 2.52, 0.03, () => {
    o.cor(0xf4bd55, 0.7).bola(0.25, 0, 0.02, 0, 1.05, 0.95, 0.5).cor(0xffe2a6, 0.7).bola(0.17, 0, -0.1, 0.09, 1.25, 0.72, 0.5).cor(0x5a3a22, 0.6);
    for (const s of [1, -1]) { o.bola(0.02, 0.07 * s, -0.08, 0.175).bola(0.036, 0.12 * s, 0.07, 0.115, 1, 1.2, 0.6); o.cor(0xffffff, 0.4).bola(0.011, 0.132 * s, 0.09, 0.138); o.cor(0xc9823a, 0.7).capsula(0.022, 0.11, 0.09 * s, 0.29, 0, 0, 0, -0.12 * s).bola(0.04, 0.1 * s, 0.37, 0); o.cor(0xf4bd55, 0.7).bola(0.085, 0.3 * s, 0.1, -0.02, 1.35, 0.6, 0.4, 0, 0, 0.35 * s).cor(0x5a3a22, 0.6); }
    o.aro(0.07, 0.011, 0, -0.1, 0.178, 0, 0, Math.PI, Math.PI, 14);
  });
}
/** A maca, com o papel esticado e o travesseiro. */
function maca(o: Obra): void {
  o.cor(COR.prata, 0.35); for (const x of [-0.62, 0.62]) for (const z of [-0.3, 0.3]) o.tubo(0.038, 0.038, 0.62, x, 0, z, 0, 0, 0, 12).bola(0.05, x, 0.03, z);
  o.cubo(1.4, 0.05, 0.05, 0, 0.2, 0.3).cubo(1.4, 0.05, 0.05, 0, 0.2, -0.3);
  o.cor(COR.azul, 0.6).cubo(1.62, 0.2, 0.84, 0, 0.62, 0, 0, 0, 0, 0.08).cor(COR.branco, 0.9, 'pano').cubo(1.64, 0.012, 0.52, 0, 0.815, 0, 0, 0, 0, 0.005).cor(0xeaf5fb, 0.95, 'pano').cubo(0.4, 0.15, 0.6, -0.55, 0.83, 0, 0, 0, 0.06, 0.07);
}
/** Armário de porta de vidro com os vidrinhos coloridos. */
function armario(o: Obra): void {
  o.cor(COR.branco, 0.6).cubo(1.42, 1.72, 0.5, 0, 0, 0, 0, 0, 0, 0.05).cor(0xbfe3da, 0.8).cubo(1.24, 1.16, 0.03, 0, 0.46, 0.238, 0, 0, 0, 0.02).cor(COR.branco, 0.6); for (const y of [0.82, 1.22]) o.cubo(1.26, 0.045, 0.16, 0, y, 0.24, 0, 0, 0, 0.012);
  o.cubo(1.26, 0.045, 0.16, 0, 0.45, 0.24, 0, 0, 0, 0.012).cor(0x9fd0c4, 0.6).cubo(0.6, 0.3, 0.03, -0.33, 0.08, 0.25, 0, 0, 0, 0.03).cubo(0.6, 0.3, 0.03, 0.33, 0.08, 0.25, 0, 0, 0, 0.03).cor(COR.mostarda, 0.35).bola(0.035, -0.08, 0.23, 0.275).bola(0.035, 0.08, 0.23, 0.275);
  const vidros = [COR.coral, COR.mostarda, 0x7cc48f, COR.azul, 0xb79be0, 0xf3a6b8];
  for (let l = 0; l < 3; l++) for (let i = 0; i < 5; i++) {
    const x = -0.5 + i * 0.25, y = [0.495, 0.865, 1.265][l], c = vidros[(i * 2 + l * 3) % 6], h = 0.13 + ((i + l) % 3) * 0.03;
    o.cor(c, 0.25).torno([[0.001, 0], [0.075, 0], [0.08, 0.02], [0.08, h], [0.04, h + 0.035], [0.001, h + 0.035]], x, y, 0.27, 16).cor(COR.branco, 0.5).tubo(0.043, 0.043, 0.045, x, y + h + 0.025, 0.27, 0, 0, 0, 14).cubo(0.07, 0.05, 0.012, x, y + h * 0.35, 0.346, 0, 0, 0, 0.005);
  }
  // em cima: ursinho não, um potinho de estrelas da coragem
  o.cor(0xffc93c, 0.4); for (let i = 0; i < 7; i++) o.forma(estrela(5, 0.6), 0.03, -0.35 + (i % 4) * 0.07 - 0.1, 1.79 + Math.floor(i / 4) * 0.075, 0.02 + (i % 2) * 0.05, 0.2 * i, 0.3 * i, 0.5 * i, 0.055, 0.012);
  o.cor(COR.menta, 0.5).torno([[0.17, 0], [0.19, 0.03], [0.19, 0.06], [0.17, 0.06]], -0.35, 1.72, 0.04, 22);
}

export function consultorio(): Cenario {
  const g = sala(listras('#bfe6dc', '#b3ddd2'), azulejo('#f6efdf', '#dcceb2', 12, 8), 0xffffff), o = new Obra();
  // barrado mais escuro com friso, para a parede não ficar vazia
  o.cor(0x7cc0b0, 0.9).cubo(44, 1.0, 0.03, 0, 0.2, -2.68, 0, 0, 0, 0.01).cor(COR.branco, 0.6).cubo(44, 0.08, 0.07, 0, 1.18, -2.66, 0, 0, 0, 0.02);
  o.em(-1.95, 0, -1.55, () => maca(o), 0.5).em(-0.98, 0.1, -2.6, () => girafa(o)).em(1.62, 0, -2.3, () => armario(o));
  o.cor(COR.madeira, 0.6, 'madeira').cubo(1.06, 1.43, 0.05, 1.62, 2.365, -2.65, 0, 0, 0, 0.03);
  // um coração na parede, com a linha das batidas
  o.cor(COR.coral, 0.5).forma(coracao(), 0.06, -2.05, 2.75, -2.62, 0, 0, 0, 0.3, 0.03).cor(COR.branco, 0.5).fio([[-2.3, 2.74, -2.56], [-2.16, 2.74, -2.56], [-2.1, 2.86, -2.56], [-2.02, 2.6, -2.56], [-1.95, 2.8, -2.56], [-1.91, 2.74, -2.56], [-1.8, 2.74, -2.56]], 0.016, 40);
  const m = o.fecha();
  g.add(m, quadro(), modelo('bear', 0.5, -1.72, 0.83, -1.6, 0.5), modelo('ruground', 3.5, 0.15, 0.01, 0.25), modelo('pottedplant', 1.15, 2.75, 0, -1.9));
  janela(g, 0.28, 3.05, 1.25, 1.25, 0x4db4f5);
  g.traverse((x) => { const y = x as THREE.Mesh; if (y.isMesh && y.name !== 'vidro' && y.geometry.type !== 'PlaneGeometry') y.castShadow = y.receiveShadow = true; });
  return { grupo: g, ceu: 0xbfe6dc };
}
