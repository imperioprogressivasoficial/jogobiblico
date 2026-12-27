/** O bairro das viagens visto da rua: o aeroporto, o aviãozinho e a estação de foguete. O avião e o foguete também servem para as viagens. */
import * as THREE from 'three';
import { Obra, coracao } from '../festas/obra';
import { placa } from '../vila';

const CREME = 0xfbf1dd, OURO = 0xe0ac3f, CORAL = 0xe0604c, AZUL = 0x3f7fb0, CEU = 0x9fd6ea, CINZA = 0x5b6872, PRATA = 0xd5dde2, LUZ = 0xffe2a8;
const nova = (): Obra => { const o = new Obra(); o.quina = Math.max(o.quina, 0.03); return o; };

/** Aviãozinho de nariz redondo, virado para a frente (+z). O lugar dela é um buraco no meio; a hélice sai separada. */
export function aviao(): { g: THREE.Group; helice: THREE.Group } {
  const o = nova();
  // corpo: gordinho no nariz, fino no rabo
  o.cor(CREME, 0.45).geo(new THREE.LatheGeometry([[0.001, -1.55], [0.1, -1.52], [0.2, -1.2], [0.36, -0.6], [0.5, 0], [0.53, 0.45], [0.47, 0.8], [0.36, 0.98]].map(([a, b]) => new THREE.Vector2(a, b)), 26).rotateX(Math.PI / 2), new THREE.Matrix4());
  o.cor(CORAL, 0.4).geo(new THREE.LatheGeometry([[0.485, 0.72], [0.49, 0.8], [0.4, 1.0], [0.24, 1.1], [0.001, 1.13]].map(([a, b]) => new THREE.Vector2(a, b)), 26).rotateX(Math.PI / 2), new THREE.Matrix4());
  // onde ela senta: borda de couro
  o.cor(0x7a4a2c, 0.8).aro(0.37, 0.055, 0, 0.43, -0.12, Math.PI / 2, 0, 0, Math.PI * 2, 26, 1, 1.12, 1).cor(0x4a3024, 0.9).bola(0.36, 0, 0.36, -0.12, 1, 0.22, 1.1);
  o.cor(CEU, 0.15, 'liso', 0.1).cubo(0.56, 0.26, 0.03, 0, 0.44, 0.34, -0.45, 0, 0, 0.012).cor(OURO, 0.4).cubo(0.62, 0.035, 0.045, 0, 0.43, 0.35);
  // asas com faixa, rabo e lemezinho
  o.cor(CORAL, 0.5).cubo(3.0, 0.09, 0.62, 0, -0.1, 0.22, 0, 0, 0, 0.045); for (const l of [-1, 1]) o.cor(CREME, 0.5).cubo(0.24, 0.1, 0.63, 1.05 * l, -0.105, 0.22, 0, 0, 0, 0.03).cor(OURO, 0.4).cubo(0.1, 0.1, 0.63, 1.36 * l, -0.105, 0.22, 0, 0, 0, 0.03).cor(CORAL, 0.5).bola(0.31, 1.5 * l, -0.055, 0.22, 0.3, 0.15, 1);
  o.cor(CORAL, 0.5).cubo(1.06, 0.07, 0.34, 0, 0.04, -1.32, 0, 0, 0, 0.03).cubo(0.07, 0.62, 0.42, 0, 0.08, -1.36, -0.3, 0, 0, 0.03).cor(OURO, 0.4).forma(coracao(), 0.02, 0.05, 0.44, -1.44, 0, Math.PI / 2, 0, 0.1, 0.006).forma(coracao(), 0.02, -0.05, 0.44, -1.44, 0, Math.PI / 2, 0, 0.1, 0.006);
  // rodinhas e olhinhos simpáticos do motor
  for (const l of [-1, 1]) o.cor(PRATA, 0.35).barra([0.26 * l, -0.32, 0.5], [0.4 * l, -0.62, 0.52], 0.03).cor(0x33393f, 0.8).geo(new THREE.CylinderGeometry(0.15, 0.15, 0.11, 18).rotateZ(Math.PI / 2), new THREE.Matrix4().makeTranslation(0.42 * l, -0.66, 0.52)).cor(CREME, 0.5).geo(new THREE.CylinderGeometry(0.07, 0.07, 0.13, 12).rotateZ(Math.PI / 2), new THREE.Matrix4().makeTranslation(0.42 * l, -0.66, 0.52));
  o.cor(0x33393f, 0.8).bola(0.08, 0, -0.3, -1.3);
  const h = nova(); h.cor(OURO, 0.35).bola(0.12, 0, 0, 0, 1, 1, 1.2).cor(0x8a5a34, 0.5); for (const a of [0, Math.PI]) h.em(0, 0, 0.02, () => h.bola(0.3, 0, 0.36, 0, 0.26, 1.15, 0.09), 0, 1, 0, a);
  const g = new THREE.Group(), helice = h.fecha(); helice.position.z = 1.16; g.add(o.fecha(), helice);
  return { g, helice };
}

/** Foguete gordinho com 3 unidades de altura, o zero no chão. A cabine de cima é aberta: ela vai dentro da bolha de vidro. */
export function foguete(comBico = true): { g: THREE.Group; fogo: THREE.Group; boca: number } {
  const o = nova();
  o.cor(CREME, 0.4).torno([[0.3, 0.42], [0.42, 0.5], [0.62, 0.95], [0.68, 1.5], [0.62, 2.0], [0.55, 2.2]], 0, 0, 0, 30).cor(CORAL, 0.4).torno([[0.625, 0.9], [0.655, 0.95], [0.685, 1.15], [0.67, 1.2]], 0, 0, 0, 30).cor(OURO, 0.35).torno([[0.56, 2.1], [0.63, 2.12], [0.63, 2.24], [0.55, 2.26]], 0, 0, 0, 30);
  o.cor(CINZA, 0.4).torno([[0.38, 0.2], [0.4, 0.22], [0.3, 0.44], [0.26, 0.5]], 0, 0, 0, 24).cor(0x33393f, 0.7).tubo(0.24, 0.34, 0.2, 0, 0.22, 0, 0, 0, 0, 20);
  for (let i = 0; i < 4; i++) o.em(0, 0, 0, () => { const f = new THREE.Shape(); f.moveTo(0.5, 1.15); f.quadraticCurveTo(1.02, 0.86, 1.06, 0.06); f.quadraticCurveTo(0.86, 0.34, 0.42, 0.42); f.closePath(); o.cor(CORAL, 0.45).forma(f, 0.07, 0, 0, 0, 0, 0, 0, 1, 0.03, 10).cor(OURO, 0.35).bola(0.075, 1.05, 0.08, 0); }, (i * Math.PI) / 2 + Math.PI / 4);
  // janelinha redonda e um coração
  o.cor(OURO, 0.35).aro(0.2, 0.045, 0, 1.62, 0.66, 0, 0, 0, Math.PI * 2, 26).cor(CEU, 0.12, 'liso', 0.15).bola(0.19, 0, 1.62, 0.62, 1, 1, 0.35).cor(CORAL, 0.4).forma(coracao(), 0.03, 0, 0.74, 0.56, 0.32, 0, 0, 0.1, 0.01);
  if (comBico) o.cor(CORAL, 0.4).torno([[0.56, 2.24], [0.5, 2.46], [0.3, 2.86], [0.08, 3.1], [0.001, 3.14]], 0, 0, 0, 30).cor(OURO, 0.35).bola(0.09, 0, 3.18, 0);
  else o.cor(0x6b3f3a, 0.9).tubo(0.52, 0.52, 0.04, 0, 1.95, 0, 0, 0, 0, 26);
  const f = nova(); f.cor(0xff9a3c, 0.6, 'liso', 0.9).torno([[0.001, -1.1], [0.16, -0.62], [0.3, -0.16], [0.24, 0.1], [0.001, 0.14]], 0, 0, 0, 18).cor(0xfff0b0, 0.6, 'liso', 1).torno([[0.001, -0.62], [0.09, -0.36], [0.17, -0.06], [0.13, 0.12], [0.001, 0.15]], 0, 0, 0.09, 14);
  const g = new THREE.Group(), fogo = f.fecha(); fogo.position.y = 0.18; fogo.visible = false; g.add(o.fecha(), fogo);
  return { g, fogo, boca: 1.99 };
}

export function aeroportoFora(): THREE.Group {
  const o = nova();
  // terminal comprido de vidro, com teto em onda
  o.cor(0xd8cab4, 0.9, 'pedra').cubo(4.3, 0.08, 2.0, 0, 0, 0.12, 0, 0, 0, 0.03).cor(CREME, 0.75).cubo(3.9, 1.25, 1.3, 0, 0.06, -0.1, 0, 0, 0, 0.05);
  for (let i = 0; i < 6; i++) { const x = -1.6 + i * 0.64; if (i === 2 || i === 3) continue; o.cor(AZUL, 0.6).cubo(0.56, 0.86, 0.06, x, 0.26, 0.54, 0, 0, 0, 0.02).cor(CEU, 0.12, 'liso', 0.12).cubo(0.48, 0.78, 0.06, x, 0.3, 0.56, 0, 0, 0, 0.015).cor(0xffffff, 0.4).cubo(0.03, 0.78, 0.02, x, 0.3, 0.6); }
  o.cor(AZUL, 0.6).cubo(1.2, 1.02, 0.08, 0, 0.08, 0.56, 0, 0, 0, 0.03).cor(LUZ, 0.9, 'liso', 0.45).cubo(1.06, 0.92, 0.06, 0, 0.1, 0.59, 0, 0, 0, 0.02); for (const x of [-0.27, 0, 0.27]) o.cor(AZUL, 0.6).cubo(0.035, 0.92, 0.05, x, 0.1, 0.62);
  o.cor(AZUL, 0.5).geo(new THREE.CylinderGeometry(2.6, 2.6, 1.72, 40, 1, false, -0.82, 1.64).rotateX(-Math.PI / 2).rotateZ(0), new THREE.Matrix4().makeScale(1.12, 0.52, 1).setPosition(0, 0.32, -0.02));
  o.cor(CORAL, 0.5).cubo(1.7, 0.09, 0.5, 0, 1.12, 0.82, 0, 0, 0, 0.03); for (const x of [-0.76, 0.76]) o.cor(PRATA, 0.35).tubo(0.03, 0.03, 1.08, x, 0.06, 1.02, 0, 0, 0, 12);
  // torre de controle
  o.em(1.62, 0, -0.7, () => { o.cor(CREME, 0.7).torno([[0.4, 0.05], [0.3, 0.5], [0.26, 1.9], [0.42, 2.12]], 0, 0, 0, 24).cor(CORAL, 0.5).torno([[0.42, 2.1], [0.58, 2.16], [0.58, 2.24]], 0, 0, 0, 24).cor(CEU, 0.12, 'liso', 0.15).torno([[0.5, 2.22], [0.6, 2.62], [0.5, 2.64]], 0, 0, 0, 24).cor(CORAL, 0.5).torno([[0.66, 2.6], [0.6, 2.72], [0.2, 2.86], [0.001, 2.88]], 0, 0, 0, 24).cor(PRATA, 0.35).tubo(0.018, 0.018, 0.4, 0, 2.86, 0).cor(CORAL, 0.4, 'liso', 0.9).bola(0.05, 0, 3.28, 0); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; o.cor(CREME, 0.6).barra([Math.sin(a) * 0.5, 2.22, Math.cos(a) * 0.5], [Math.sin(a) * 0.6, 2.62, Math.cos(a) * 0.6], 0.018); } });
  // malas no carrinho
  o.em(-1.5, 0.08, 1.0, () => { o.cor(PRATA, 0.35).cubo(0.62, 0.04, 0.36, 0, 0.1, 0).barra([-0.3, 0.12, 0], [-0.36, 0.55, 0], 0.018).cor(CORAL, 0.6).cubo(0.34, 0.26, 0.24, 0.08, 0.14, 0, 0, 0, 0, 0.05).cor(OURO, 0.5).cubo(0.26, 0.2, 0.2, 0.06, 0.4, 0, 0, 0.2, 0, 0.05).cor(0x4a3024, 0.7).aro(0.05, 0.013, 0.08, 0.42, 0, 0, 0, 0, Math.PI, 12); for (const x of [-0.24, 0.24]) o.cor(0x33393f, 0.8).bola(0.05, x, 0.05, 0.12).bola(0.05, x, 0.05, -0.12); }, -0.3);
  const g = o.fecha();
  placa(g, 'AEROPORTO', 1.5, 0.22, 0, 1.3, 0.96, '#3f7fb0', '#ffffff');
  return g;
}
/** O avião esperando na pista, com o vento soprando a biruta. */
export function pistaFora(): THREE.Group {
  const o = nova();
  o.cor(0x6f7480, 1).cubo(2.9, 0.04, 2.3, 0, 0, 0, 0, 0, 0, 0.02).cor(0xfff3c8, 1); for (let i = 0; i < 4; i++) o.cubo(0.34, 0.012, 0.07, -1.0 + i * 0.66, 0.04, 0.9);
  for (const x of [-1.35, -0.45, 0.45, 1.35]) o.cor(PRATA, 0.4).tubo(0.05, 0.06, 0.05, x, 0.04, 1.06, 0, 0, 0, 12).cor(LUZ, 0.4, 'liso', 0.85).bola(0.045, x, 0.1, 1.06, 1, 1, 1, 0, 0, 0, 10);
  o.cor(PRATA, 0.35).tubo(0.022, 0.026, 1.2, 1.24, 0.03, -0.8, 0, 0, 0, 12); for (let i = 0; i < 4; i++) o.cor(i % 2 ? 0xffffff : CORAL, 0.9, 'pano').geo(new THREE.CylinderGeometry(0.1 - i * 0.014, 0.115 - i * 0.014, 0.16, 16).rotateZ(Math.PI / 2 + 0.25), new THREE.Matrix4().makeTranslation(1.16 - i * 0.155, 1.18 - i * 0.04, -0.8));
  const g = o.fecha(), a = aviao(); a.g.position.set(-0.05, 0.68, -0.1); a.g.rotation.y = 0.6; a.g.scale.setScalar(0.78); g.add(a.g);
  return g;
}
export function fogueteFora(): THREE.Group {
  const o = nova();
  // plataforma redonda, com faixas e luzes
  o.cor(0xb9c2c8, 0.8, 'pedra').tubo(1.5, 1.62, 0.16, 0, 0, 0, 0, 0, 0, 40).cor(OURO, 0.6).aro(1.36, 0.035, 0, 0.17, 0, Math.PI / 2, 0, 0, Math.PI * 2, 44).cor(CINZA, 0.6).tubo(0.86, 0.96, 0.14, 0, 0.15, 0, 0, 0, 0, 32);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; o.cor(LUZ, 0.4, 'liso', 0.85).bola(0.05, Math.sin(a) * 1.46, 0.17, Math.cos(a) * 1.46, 1, 0.8, 1, 0, 0, 0, 10); }
  // torre vermelha com escada e braço
  o.em(-0.98, 0.16, -0.42, () => { for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) o.cor(CORAL, 0.5).tubo(0.035, 0.035, 3.0, x, 0, z, 0, 0, 0, 10); for (let i = 0; i < 6; i++) { const y = 0.2 + i * 0.5; for (const z of [-0.18, 0.18]) o.cor(CORAL, 0.5).barra([-0.18, y, z], [0.18, y + 0.5, z], 0.02).barra([-0.18, y, z], [0.18, y, z], 0.02); o.barra([0.18, y, -0.18], [0.18, y + 0.5, 0.18], 0.02); } o.cor(OURO, 0.5).cubo(0.9, 0.07, 0.24, 0.42, 2.0, 0.06, 0, 0.42, 0, 0.02).cor(CREME, 0.6).cubo(0.5, 0.07, 0.5, 0, 3.0, 0, 0, 0, 0, 0.02).cor(CORAL, 0.4, 'liso', 0.9).bola(0.07, 0, 3.14, 0); });
  o.cor(OURO, 0.45).em(1.12, 0.16, 0.82, () => { o.cor(PRATA, 0.4).tubo(0.03, 0.04, 0.5, 0, 0, 0, 0, 0, 0, 12).cor(CREME, 0.5).em(0, 0.62, 0.02, () => o.geo(new THREE.SphereGeometry(0.3, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.Matrix4().makeRotationX(2.1)).cor(CORAL, 0.4).bola(0.04, 0, 0.12, 0.2)); });
  const g = o.fecha(), f = foguete(); f.g.position.y = 0.28; g.add(f.g);
  placa(g, 'FOGUETE', 1.24, 0.24, 0, 0.0, 1.62, '#3a3f78', '#ffe9a8');
  return g;
}
export const verdeDaViagem: [string, number, number, number][] = [['tree_a', 0.42, -4.05, -1.1], ['tree_c', 0.4, 4.0, -1.6], ['pine_a', 0.5, -4.1, -6.6], ['tree_b', 0.46, 4.1, -6.8], ['tree_d', 0.44, -2.4, -8.6], ['tree_a', 0.46, 2.2, -8.4], ['tree_c', 0.44, 0.1, -9.2], ['bush_a', 0.3, -3.6, 4.3], ['bush_b', 0.32, 3.4, 4.5], ['bush_a', 0.3, 0.05, -0.8]];

