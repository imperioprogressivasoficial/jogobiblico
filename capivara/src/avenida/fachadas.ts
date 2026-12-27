/** Os prédios da Avenida vistos da rua: o cinema, a loja de carros e o hospital. E o cadeadão de quem ainda não abriu. */
import * as THREE from 'three';
import { Obra, coracao, estrela } from '../festas/obra';
import { vaso } from '../festas/pecas';
import { placa, veiculo } from '../vila';

const CREME = 0xfbf1dd, OURO = 0xe0ac3f, VINHO = 0xa8434a, AZUL = 0x3f6f96, CORAL = 0xd9654f, MENTA = 0x8fcbb8, LUZ = 0xffe2a8, VIDRO = 0x9fd6ea, CINZA = 0x54606a;
const nova = (): Obra => { const o = new Obra(); o.quina = Math.max(o.quina, 0.03); return o; };

/** Balde de pipoca; `r` é o raio de cima. */
export function pipoca(o: Obra, r = 0.3, cheio = 1, listra = CORAL): void {
  const h = r * 2.1;
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); o.cor(i % 2 ? 0xfff6e6 : listra, 0.75).barra([x * r * 0.68, 0.01, z * r * 0.68], [x * r * 0.93, h, z * r * 0.93], r * 0.215, r * 0.225, 6); }
  o.cor(0xfff6e6, 0.7).aro(r * 1.02, r * 0.06, 0, h, 0, Math.PI / 2, 0, 0, Math.PI * 2, 28).cor(0xc9463e, 0.8).tubo(r * 0.9, r * 0.68, h * 0.96, 0, 0.01, 0, 0, 0, 0, 18);
  const n = Math.round(30 * cheio);
  for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt(i / 30) * r * 0.9, y = h * (0.45 + 0.55 * cheio) + (r - q) * 0.62; o.cor(o.um([0xfff3cf, 0xffe9a8, 0xfffaea]), 0.9); for (let k = 0; k < 3; k++) o.bola(r * 0.155, Math.cos(a) * q + o.s(-0.05, 0.05) * r * 2, y + k * r * 0.07, Math.sin(a) * q + o.s(-0.05, 0.05) * r * 2, 1, 0.85, 1, 0, 0, 0, 8); }
}
/** Rolo de filme de pé. */
export function rolo(o: Obra, r = 0.4): void {
  o.cor(0x5d6b78, 0.4).geo(new THREE.CylinderGeometry(r, r, r * 0.16, 36).rotateX(Math.PI / 2), new THREE.Matrix4()).cor(0xe9eef2, 0.35);
  for (const z of [-0.1, 0.1]) { o.aro(r * 0.96, r * 0.07, 0, 0, z * r, 0, 0, 0, Math.PI * 2, 34); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; o.cor(0x2f3a45, 0.6).bola(r * 0.23, Math.sin(a) * r * 0.58, Math.cos(a) * r * 0.58, z * r, 1, 1, 0.12, 0, 0, 0, 16).cor(0xe9eef2, 0.35); } }
  o.cor(OURO, 0.4).bola(r * 0.16, 0, 0, 0, 1, 1, 1.2);
}

export function cinemaFora(): THREE.Group {
  const o = nova();
  o.em(0, 0, 0, () => {
    // corpo de cinema antigo: torre no meio, lados mais baixos
    o.cor(0xd8cab4, 0.9, 'pedra').cubo(2.62, 0.08, 1.8, 0, 0, 0.16, 0, 0, 0, 0.03);
    o.cor(VINHO, 0.85).cubo(2.4, 1.72, 1.24, 0, 0.06, -0.04, 0, 0, 0, 0.06).cor(0x8f363e, 0.85).cubo(2.46, 0.14, 1.3, 0, 0.06, -0.04, 0, 0, 0, 0.03);
    o.cor(CREME, 0.7).cubo(2.5, 0.12, 1.34, 0, 1.74, -0.04, 0, 0, 0, 0.04);
    for (const l of [-1, 1]) for (const d of [0.62, 0.86, 1.1]) o.cor(CREME, 0.7).cubo(0.06, 0.72, 0.05, d * l, 1.02, 0.6, 0, 0, 0, 0.02);
    o.cor(CREME, 0.7).cubo(0.94, 1.2, 0.5, 0, 1.4, 0.36, 0, 0, 0, 0.05).cor(AZUL, 0.7).cubo(0.74, 1.06, 0.06, 0, 1.46, 0.62, 0, 0, 0, 0.03);
    o.cor(CREME, 0.7).tubo(0.47, 0.47, 0.5, 0, 2.6, 0.11, Math.PI / 2, 0, 0, 30).cor(AZUL, 0.7).tubo(0.37, 0.37, 0.06, 0, 2.6, 0.59, Math.PI / 2, 0, 0, 30);
    // portas duplas acesas
    o.cor(CREME, 0.7).cubo(0.9, 1.08, 0.08, 0, 0.06, 0.6, 0, 0, 0, 0.03).cor(LUZ, 0.9, 'liso', 0.5).cubo(0.74, 0.96, 0.06, 0, 0.08, 0.63, 0, 0, 0, 0.02);
    for (const l of [-1, 1]) o.cor(0x7a3038, 0.6).cubo(0.09, 0.96, 0.05, 0.33 * l, 0.08, 0.66, 0, 0, 0, 0.01).cor(OURO, 0.35).capsula(0.016, 0.2, 0.06 * l, 0.56, 0.69).cor(0x7a3038, 0.6).cubo(0.035, 0.96, 0.05, 0.018 * l, 0.08, 0.66, 0, 0, 0, 0.01);
    // marquise com lâmpadas
    o.cor(OURO, 0.45).cubo(1.9, 0.1, 0.74, 0, 1.13, 0.9, 0, 0, 0, 0.04).cor(CREME, 0.7).cubo(1.82, 0.26, 0.66, 0, 1.21, 0.9, 0, 0, 0, 0.04).cor(OURO, 0.45).cubo(1.9, 0.08, 0.74, 0, 1.46, 0.9, 0, 0, 0, 0.03);
  }, 0, 1, 0, 0, 0.3);
  for (let i = 0; i < 9; i++) o.cor(0xfff0b8, 0.5, 'liso', 0.75).bola(0.034, -0.84 + i * 0.21, 1.17, 1.28, 1, 1, 1, 0, 0, 0, 8);
  for (const l of [-1, 1]) for (let i = 0; i < 5; i++) o.cor(0xfff0b8, 0.5, 'liso', 0.75).bola(0.03, 0.42 * l, 1.62 + i * 0.22, 0.66, 1, 1, 1, 0, 0, 0, 8);
  // cartazes dos filmes
  for (const [x, c, f] of [[-0.82, 0x5fa8c8, 0], [0.82, 0xf0b45c, 1]] as const) {
    o.cor(OURO, 0.4).cubo(0.5, 0.72, 0.05, x, 0.24, 0.6, 0, 0, 0, 0.02).cor(c, 0.8).cubo(0.42, 0.64, 0.04, x, 0.28, 0.62, 0, 0, 0, 0.01);
    if (f) o.cor(0xfff3df, 0.8).bola(0.11, x, 0.66, 0.64, 1, 1, 0.2).cor(0xc9823a, 0.8).bola(0.09, x, 0.5, 0.645, 1.2, 0.8, 0.2).bola(0.06, x + 0.1, 0.57, 0.65, 1, 0.9, 0.2);
    else o.cor(0x9a5c2e, 0.8).bola(0.15, x, 0.48, 0.64, 1, 0.5, 0.2).cubo(0.16, 0.1, 0.02, x, 0.52, 0.642).cor(0xfff3df, 0.8).bola(0.05, x + 0.1, 0.78, 0.64, 1.4, 0.8, 0.3);
  }
  // rolo de filme no alto, tapete e o baldão de pipoca
  o.em(0, 3.12, 0.3, () => rolo(o, 0.36), -0.12);
  o.cor(CORAL, 0.95, 'pano').cubo(0.62, 0.024, 0.86, 0, 0.075, 1.16, 0, 0, 0, 0.01);
  for (const l of [-1, 1]) { o.cor(OURO, 0.35).tubo(0.02, 0.024, 0.44, 0.42 * l, 0.05, 1.42, 0, 0, 0, 12).bola(0.04, 0.42 * l, 0.52, 1.42).tubo(0.07, 0.08, 0.03, 0.42 * l, 0.05, 1.42, 0, 0, 0, 16).tubo(0.02, 0.024, 0.44, 0.42 * l, 0.05, 0.98, 0, 0, 0, 12).bola(0.04, 0.42 * l, 0.52, 0.98).cor(VINHO, 0.9, 'pano').fio([[0.42 * l, 0.46, 1.42], [0.42 * l, 0.34, 1.2], [0.42 * l, 0.46, 0.98]], 0.024, 12); }
  o.em(0.96, 0.06, 1.2, () => pipoca(o, 0.21), 0.2);
  const g = o.fecha();
  placa(g, 'CINEMA', 1.5, 0.23, 0, 1.23, 1.2, '#a8434a', '#fff0b8');
  return g;
}

export function carrosFora(): THREE.Group {
  const o = nova();
  o.em(0, 0, 0, () => {
    o.cor(0xd8cab4, 0.9, 'pedra').cubo(2.62, 0.08, 1.9, 0, 0, 0.12, 0, 0, 0, 0.03);
    o.cor(0xeaf1f4, 0.85).cubo(2.4, 1.36, 0.6, 0, 0.06, -0.42, 0, 0, 0, 0.05).cor(0xf4efe4, 0.9).cubo(2.34, 0.03, 1.3, 0, 0.075, 0.1, 0, 0, 0, 0.01);
    // cobertura curva em laranja com friso claro
    o.cor(0xe88b3c, 0.6).cubo(2.62, 0.2, 1.6, 0, 1.42, 0.02, 0, 0, 0, 0.09).cor(CREME, 0.7).cubo(2.66, 0.06, 1.64, 0, 1.4, 0.02, 0, 0, 0, 0.02);
    for (const x of [-1.16, 1.16]) for (const z of [-0.5, 0.72]) o.cor(CREME, 0.6).tubo(0.06, 0.07, 1.36, x, 0.06, z, 0, 0, 0, 16);
  }, 0, 1, 0, 0, 0.25);
  // lá dentro: parede acesa com listras de corrida, e o palco redondo do carro
  o.cor(LUZ, 0.9, 'liso', 0.35).cubo(2.16, 1.1, 0.03, 0, 0.18, -0.11, 0, 0, 0, 0.01).cor(0xe88b3c, 0.7).cubo(2.16, 0.1, 0.02, 0, 0.92, -0.09, 0, 0, 0, 0.004).cor(AZUL, 0.7).cubo(2.16, 0.06, 0.02, 0, 0.8, -0.09, 0, 0, 0, 0.004);
  o.cor(CREME, 0.5).tubo(0.82, 0.88, 0.1, 0, 0.09, 0.52, 0, 0, 0, 40).cor(0xe88b3c, 0.5).aro(0.83, 0.03, 0, 0.19, 0.52, Math.PI / 2, 0, 0, Math.PI * 2, 40);
  // placa de volante no telhado e bandeirinhas quadriculadas
  o.em(0, 2.12, 0.42, () => {
    o.cor(CINZA, 0.5).tubo(0.03, 0.035, 0.4, 0, -0.52, 0, 0, 0, 0, 12).cor(0x39434d, 0.5).aro(0.32, 0.06, 0, 0, 0, 0, 0, 0, Math.PI * 2, 34).cor(0xe9eef2, 0.35).bola(0.1, 0, 0, 0, 1, 1, 0.5);
    for (const a of [0, 2.2, -2.2]) o.barra([0, 0, 0], [Math.sin(a) * 0.3, -Math.cos(a) * 0.3, 0], 0.03);
    o.cor(CORAL, 0.5).forma(coracao(), 0.03, 0, 0.005, 0.05, 0, 0, 0, 0.055, 0.01);
  });
  for (const l of [-1, 1]) { o.cor(0xf4efe4, 0.5).tubo(0.018, 0.018, 0.66, 1.12 * l, 1.6, 0.6, 0, 0, 0, 10); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) o.cor((i + k) % 2 ? 0x39434d : 0xfffaf0, 0.9, 'pano', 0, 0, 0.4).cubo(0.09, 0.075, 0.012, (1.12 + 0.06) * l + i * 0.088 * l, 2.0 + k * 0.074, 0.6, 0, 0, 0, 0.002); }
  // pneus empilhados com flor
  o.em(-1.18, 0.06, 1.12, () => { for (let i = 0; i < 3; i++) o.cor([0x39434d, 0x4a5560, 0x39434d][i], 0.8).aro(0.14, 0.066, 0, 0.066 + i * 0.125, 0, Math.PI / 2, 0, 0, Math.PI * 2, 24); o.em(0, 0.3, 0, () => vaso(o, 0x39434d, [0xf6c944, 0xe58aa0], 5, 0.4)); });
  const g = o.fecha(), c = veiculo('conversivel').obj;
  c.position.set(0, 0.2, 0.52); c.rotation.y = 0.75; c.scale.setScalar(0.74); g.add(c);
  placa(g, 'CARROS', 1.5, 0.28, 0, 1.4, 0.83, '#3f6f96');
  return g;
}

/** Uma ambulância pequena, de lado para a rua. */
export function ambulancia(o: Obra): void {
  o.cor(0xfffaf2, 0.5).cubo(1.02, 0.44, 0.5, -0.1, 0.13, 0, 0, 0, 0, 0.08).cubo(0.44, 0.28, 0.48, 0.52, 0.13, 0, 0, 0, 0, 0.08).cubo(0.3, 0.18, 0.44, 0.44, 0.36, 0, 0, 0, 0, 0.07);
  o.cor(VIDRO, 0.15).cubo(0.03, 0.15, 0.36, 0.585, 0.375, 0, 0, 0, 0.22, 0.01).cubo(0.2, 0.13, 0.455, 0.46, 0.38, 0, 0, 0, 0, 0.02).cor(CORAL, 0.6).cubo(1.4, 0.07, 0.512, 0.03, 0.24, 0, 0, 0, 0, 0.01);
  o.cor(CORAL, 0.5).forma(coracao(), 0.02, -0.2, 0.43, 0.252, 0, 0, 0, 0.09, 0.01).cor(0xff8a6b, 0.4, 'liso', 0.6).capsula(0.035, 0.12, 0.1, 0.61, 0, 0, 0, Math.PI / 2);
  for (const x of [-0.38, 0.46]) for (const z of [-0.24, 0.24]) o.cor(0x39434d, 0.8).geo(new THREE.CylinderGeometry(0.115, 0.115, 0.1, 20).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(x, 0.115, z)).cor(0xe9eef2, 0.4).geo(new THREE.CylinderGeometry(0.055, 0.055, 0.112, 14).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(x, 0.115, z));
  o.cor(0xfff0b8, 0.4, 'liso', 0.5).bola(0.04, 0.745, 0.27, 0.15).bola(0.04, 0.745, 0.27, -0.15);
}

export function hospitalFora(): THREE.Group {
  const o = nova();
  o.em(0, 0, 0, () => {
    o.cor(0xd8cab4, 0.9, 'pedra').cubo(5.5, 0.1, 2.2, 0, 0, 0.12, 0, 0, 0, 0.03);
    // dois lados de dois andares e um corpo do meio mais alto
    for (const l of [-1, 1]) {
      o.cor(0xf7f3e8, 0.88).cubo(1.9, 1.9, 1.5, 1.72 * l, 0.08, -0.12, 0, 0, 0, 0.06).cor(MENTA, 0.7).cubo(1.96, 0.13, 1.56, 1.72 * l, 0.98, -0.12, 0, 0, 0, 0.03).cubo(1.98, 0.14, 1.58, 1.72 * l, 1.94, -0.12, 0, 0, 0, 0.04).cubo(1.96, 0.16, 1.56, 1.72 * l, 0.08, -0.12, 0, 0, 0, 0.03);
      for (const y of [0.42, 1.28]) for (const d of [-0.52, 0, 0.52]) {
        const x = 1.72 * l + d;
        o.cor(0xffffff, 0.6).cubo(0.4, 0.48, 0.06, x, y - 0.04, 0.62, 0, 0, 0, 0.03).cor(0x79bdd6, 0.2).cubo(0.32, 0.4, 0.05, x, y, 0.635, 0, 0, 0, 0.02).cor(0xffffff, 0.6).cubo(0.025, 0.4, 0.05, x, y, 0.645, 0, 0, 0, 0.005);
        if ((d === 0) === (y > 1)) o.cor(0xf5d9a5, 0.9, 'pano').cubo(0.13, 0.34, 0.03, x - 0.09, y + 0.05, 0.65, 0, 0, 0.12, 0.01);
        o.cor(CORAL, 0.8).cubo(0.4, 0.07, 0.1, x, y - 0.1, 0.68, 0, 0, 0, 0.02); for (let i = 0; i < 4; i++) o.cor(i % 2 ? 0xf6c944 : 0xe58aa0, 0.9).bola(0.045, x - 0.13 + i * 0.087, y + 0.0, 0.7, 1, 1, 1, 0, 0, 0, 7);
      }
    }
    o.cor(0xffffff, 0.8).cubo(1.66, 2.36, 1.62, 0, 0.08, -0.02, 0, 0, 0, 0.07).cor(MENTA, 0.7).cubo(1.76, 0.15, 1.72, 0, 2.42, -0.02, 0, 0, 0, 0.05);
    // porta larga de vidro com luz e a marquise
    o.cor(MENTA, 0.6).cubo(1.12, 1.06, 0.08, 0, 0.1, 0.8, 0, 0, 0, 0.04).cor(LUZ, 0.9, 'liso', 0.45).cubo(0.96, 0.94, 0.06, 0, 0.12, 0.83, 0, 0, 0, 0.02).cor(0xd4f0f7, 0.12).cubo(0.4, 0.92, 0.03, -0.3, 0.12, 0.87, 0, 0, 0, 0.01).cubo(0.4, 0.92, 0.03, 0.3, 0.12, 0.87, 0, 0, 0, 0.01).cor(0xffffff, 0.5).cubo(0.03, 0.92, 0.04, 0, 0.12, 0.88, 0, 0, 0, 0.01);
    o.cor(CORAL, 0.6).cubo(1.42, 0.12, 0.66, 0, 1.2, 1.08, 0, 0, 0, 0.05); for (const x of [-0.6, 0.6]) o.cor(0xffffff, 0.5).tubo(0.035, 0.04, 1.12, x, 0.09, 1.32, 0, 0, 0, 14);
  }, 0, 1, 0, 0, 0.28);
  // o coração grandão na fachada, com o sinal de mais
  o.cor(CORAL, 0.45).forma(coracao(), 0.12, 0, 2.0, 0.82, 0, 0, 0, 0.34, 0.05).cor(0xffffff, 0.5).cubo(0.085, 0.3, 0.05, 0, 1.87, 0.94, 0, 0, 0, 0.015).cubo(0.3, 0.085, 0.05, 0, 1.977, 0.94, 0, 0, 0, 0.015);
  o.em(-1.86, 0.1, 1.36, () => ambulancia(o), 0.12, 0.92);
  o.em(1.2, 0.1, 1.2, () => vaso(o, 0x8fcbb8, [0xffffff, 0xe58aa0, 0xf6c944], 8, 0.6));
  o.cor(0xb67c48, 0.8, 'madeira').cubo(0.72, 0.05, 0.22, 2.05, 0.28, 1.24).cubo(0.72, 0.16, 0.04, 2.05, 0.4, 1.14).cor(CINZA, 0.5).cubo(0.05, 0.2, 0.2, 1.77, 0.09, 1.24).cubo(0.05, 0.2, 0.2, 2.33, 0.09, 1.24);
  const g = o.fecha();
  placa(g, 'HOSPITAL', 1.3, 0.28, 0, 1.38, 0.86, '#3f8f7c');
  return g;
}

/** O cadeadão dourado que balança na porta do que ainda não abriu. O zero é no meio dele. */
export function cadeadao(): THREE.Group {
  const o = new Obra();
  o.cor(0xb9c3cb, 0.3).aro(0.19, 0.05, 0, 0.2, 0, 0, 0, 0, Math.PI, 26).barra([-0.19, 0.2, 0], [-0.19, 0.06, 0], 0.05).barra([0.19, 0.2, 0], [0.19, 0.06, 0], 0.05);
  o.cor(0xf0b93a, 0.35).cubo(0.6, 0.46, 0.24, 0, -0.34, 0, 0, 0, 0, 0.1).cor(0xffd873, 0.35).cubo(0.5, 0.36, 0.25, 0, -0.29, 0, 0, 0, 0, 0.09);
  o.cor(0x7a4a2c, 0.6).bola(0.062, 0, -0.08, 0.125, 1, 1, 0.25).cubo(0.055, 0.15, 0.02, 0, -0.23, 0.122, 0, 0, 0, 0.01);
  o.cor(0xfff3c4, 0.4).forma(estrela(4, 0.35), 0.01, -0.19, 0.01, 0.13, 0, 0, 0.3, 0.05, 0.005);
  return o.fecha();
}
/** O verde da Avenida: árvores redondas dos dois lados e moitas entre os prédios. */
export const verdeDaAvenida: [string, number, number, number][] = [['tree_c', 0.42, -3.95, -1.0], ['tree_a', 0.4, 3.9, -0.95], ['tree_b', 0.46, -3.9, -6.6], ['pine_a', 0.5, 3.8, -6.4], ['tree_a', 0.46, -2.2, -8.2], ['tree_d', 0.44, 2.4, -8.0], ['tree_c', 0.44, 0.3, -8.8], ['bush_a', 0.32, -3.4, -3.5], ['bush_b', 0.32, 3.4, -3.5], ['bush_b', 0.3, -0.05, -0.75], ['bush_a', 0.3, -3.5, 4.2], ['bush_b', 0.32, 3.3, 4.4], ['tree_d', 0.34, -3.95, 1.25]];
