/** A cozinha de preparar para vender: a parede, a bancada, as panelas e o que ainda não existia de ingrediente. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { modelo, temMolde } from '../cenarios';
import { produto } from '../barraca/pecas';

type O = Obra;
const { cos, sin, PI } = Math;
const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
export const TAMPO = 0.76, FRENTE = 0.8;
const C = { parede: 0xf8dfb6, faixa: 0xe8705a, claro: 0xfff4de, madeira: 0xc98d52, escura: 0x8a5a30, verde: 0x5f9e78, azul: 0x5aa9c9, ouro: 0xf0b63e, prata: 0xc9d1d6 };

/** Parede com azulejo, janela com cortina, prateleira cheia e o chão. */
/** O morro que se vê pela janela, cortado na moldura. */
function morro(): THREE.Shape { const s = new THREE.Shape(); s.moveTo(-0.47, -0.46); s.lineTo(0.47, -0.46); s.lineTo(0.47, -0.16); s.bezierCurveTo(0.2, 0.02, -0.12, -0.02, -0.47, -0.24); return s; }
export function sala(): THREE.Group {
  return monta((o) => {
    o.cor(0xdca667, 0.8, 'madeira').cubo(14, 0.05, 9, 0, 0, 1.6, 0, 0, 0, 0.004); for (let i = -6; i <= 6; i++) o.cor(0xb98249, 0.9, 'madeira').cubo(0.018, 0.004, 9, i * 0.62, 0.049, 1.6, 0, 0, 0, 0.001);
    o.cor(C.parede, 0.95).cubo(12, 8, 0.1, 0, 0, -1.25, 0, 0, 0, 0.004);
    for (let l = 0; l < 4; l++) for (let i = -7; i <= 7; i++) o.cor((i + l) % 2 ? 0xe6f3ee : 0xb9dfda, 0.25).cubo(0.285, 0.285, 0.02, i * 0.3, 0.62 + l * 0.3, -1.19, 0, 0, 0, 0.012);
    o.cor(C.madeira, 0.8, 'madeira').cubo(4.7, 0.07, 0.07, 0, 1.83, -1.18, 0, 0, 0, 0.02);
    // janela com o dia lá fora
    o.em(-0.92, 2.62, -1.18, (q) => {
      q.cor(0x9fd9f2, 0.6, 'liso', 0.35).cubo(0.94, 0.94, 0.02, 0, -0.47, 0).cor(0xffffff, 0.9, 'liso', 0.3).bola(0.13, -0.16, 0.18, 0.012, 1.7, 0.6, 0.1).bola(0.09, 0.02, 0.21, 0.012, 1.5, 0.7, 0.1).cor(0x8cc862, 0.9, 'liso', 0.12).forma(morro(), 0.012, 0, 0, 0.012, 0, 0, 0, 1, 0.001);
      q.cor(C.claro, 0.7, 'madeira'); for (const l of [-1, 1]) q.cubo(0.08, 1.08, 0.08, l * 0.5, -0.54, 0.02, 0, 0, 0, 0.02).cubo(1.08, 0.08, 0.08, 0, l * 0.5 - 0.04, 0.02, 0, 0, 0, 0.02); q.cubo(0.045, 0.96, 0.05, 0, -0.48, 0.02, 0, 0, 0, 0.012).cubo(0.96, 0.045, 0.05, 0, -0.02, 0.02, 0, 0, 0, 0.012);
      for (const l of [-1, 1]) for (let i = 0; i < 5; i++) q.cor(i % 2 ? 0xfff1dc : C.faixa, 0.9, 'pano').capsula(0.045, 0.5 - i * 0.035, l * (0.52 - i * 0.075), 0.2 + i * 0.02, 0.08, 0, 0, l * i * 0.05);
      q.cor(C.escura, 0.7, 'madeira').barra([-0.66, 0.54, 0.08], [0.66, 0.54, 0.08], 0.025);
      q.cor(0xc96f45, 0.9, 'pedra').tubo(0.1, 0.075, 0.14, 0.2, -0.5, 0.12).cor(0x5c9a3f, 0.8); for (let i = 0; i < 7; i++) q.barra([0.2, -0.38, 0.12], [0.2 + cos(i * 0.9) * 0.12, -0.2 + (i % 3) * 0.03, 0.12 + sin(i * 0.9) * 0.06], 0.014, 0.004);
    });
    // prateleira com potes
    o.em(0.95, 2.22, -1.08, (q) => {
      for (const y of [0, 0.56]) { q.cor(C.madeira, 0.8, 'madeira').cubo(1.25, 0.05, 0.26, 0, y, 0, 0, 0, 0, 0.015); for (const l of [-1, 1]) q.cor(C.escura, 0.8, 'madeira').cubo(0.05, 0.14, 0.2, l * 0.48, y - 0.14, -0.02, 0, 0, 0, 0.015); }
      const pote = (x: number, y: number, c: number, h: number) => q.cor(c, 0.4).tubo(0.095, 0.095, h, x, y + 0.05, 0, 0, 0, 0, 20).cor(C.claro, 0.5).tubo(0.1, 0.1, 0.045, x, y + 0.05 + h, 0, 0, 0, 0, 20).bola(0.028, x, y + 0.115 + h, 0);
      pote(-0.46, 0, 0xe8705a, 0.2); pote(-0.22, 0, 0xf0b63e, 0.26); pote(0.02, 0, 0x5f9e78, 0.17);
      for (let i = 0; i < 4; i++) q.cor(i % 2 ? 0xfff7ea : 0x9fd2dc, 0.3).tubo(0.17, 0.11, 0.028, 0.37, 0.05 + i * 0.032, 0, 0, 0, 0, 26);
      q.cor(0x9fd2dc, 0.3).torno([[0.001, 0], [0.07, 0], [0.15, 0.13], [0.142, 0.13], [0.001, 0.03]], -0.38, 0.61, 0).cor(0xf6b9a4, 0.3).torno([[0.001, 0], [0.06, 0], [0.12, 0.11], [0.113, 0.11], [0.001, 0.03]], -0.38, 0.69, 0);
      pote(0.02, 0.56, 0x8f6bb5, 0.2); q.cor(0xc96f45, 0.9, 'pedra').tubo(0.1, 0.075, 0.14, 0.38, 0.61, 0).cor(0x5c9a3f, 0.8).bola(0.13, 0.38, 0.83, 0, 1, 0.85, 1).bola(0.09, 0.3, 0.88, 0.02).bola(0.09, 0.46, 0.89, 0);
    });
  });
}
/** A bancada, com portinhas e um pano pendurado. Ela trabalha atrás. */
export const bancada = (): THREE.Group => monta((o) => {
  o.cor(0xeec48a, 0.6, 'madeira').cubo(4.4, 0.07, 0.8, 0, TAMPO - 0.07, FRENTE, 0, 0, 0, 0.03).cor(C.verde, 0.75, 'madeira').cubo(4.24, 0.66, 0.66, 0, 0.03, FRENTE, 0, 0, 0, 0.02);
  for (let i = -1; i < 5; i++) { const x = -1.05 + i * 0.7; o.cor(0x73b48d, 0.7, 'madeira').cubo(0.6, 0.52, 0.03, x, 0.09, FRENTE + 0.335, 0, 0, 0, 0.02).cor(C.ouro, 0.35).bola(0.032, x + (i % 2 ? -0.22 : 0.22), 0.42, FRENTE + 0.37); }
  o.cor(C.escura, 0.9, 'madeira').cubo(4.24, 0.09, 0.6, 0, 0, FRENTE, 0, 0, 0, 0.01);
  for (let i = 0; i < 5; i++) o.cor(i % 2 ? 0xfff4de : C.faixa, 0.95, 'pano').cubo(0.066, 0.36, 0.02, 1.19 + i * 0.05 - 0.1, 0.34, FRENTE + 0.38, 0, 0, 0, 0.006);
});

/** Onde vai a comida: a peça, o meio dela, o raio e o conteúdo que sobe e muda de cor. */
export interface Vasilha { g: THREE.Group; massa: THREE.Mesh; boca: THREE.Vector3; raio: number; fundo: number; alto: number }
const conteudo = (r: number, r2: number, h: number, brilho = 0.45): THREE.Mesh => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, 36).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: brilho })); m.receiveShadow = true; m.visible = false; return m; };
export function tigela(): Vasilha {
  const g = new THREE.Group(), massa = conteudo(0.3, 0.16, 0.15);
  g.add(monta((o) => o.cor(0xfff4e4, 0.3).torno([[0.001, 0], [0.15, 0], [0.17, 0.02], [0.29, 0.13], [0.345, 0.25], [0.36, 0.262], [0.345, 0.272], [0.325, 0.252], [0.27, 0.14], [0.15, 0.035], [0.001, 0.03]], 0, 0, 0, 40).cor(C.azul, 0.35).aro(0.318, 0.012, 0, 0.19, 0, PI / 2).aro(0.282, 0.008, 0, 0.13, 0, PI / 2)), massa);
  return { g, massa, boca: new THREE.Vector3(0, 0.26, 0), raio: 0.3, fundo: 0.04, alto: 1 };
}
export function panela(): Vasilha {
  const g = new THREE.Group(), massa = conteudo(0.285, 0.285, 0.16);
  g.add(monta((o) => {
    o.cor(0x5b6166, 0.5).cubo(0.8, 0.09, 0.56, 0, 0, 0, 0, 0, 0, 0.03).cor(0x33383b, 0.6); for (let i = 0; i < 4; i++) o.barra([cos(i * PI / 2 + 0.78) * 0.1, 0.105, sin(i * PI / 2 + 0.78) * 0.1], [cos(i * PI / 2 + 0.78) * 0.3, 0.105, sin(i * PI / 2 + 0.78) * 0.3], 0.014);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; o.cor(0x4fb3f0, 0.4, 'liso', 0.9, 0.1 + i * 0.07).bola(0.022, cos(a) * 0.19, 0.105, sin(a) * 0.19, 1, 1.5, 1, 0, 0, 0, 8); }
    for (const l of [-1, 1]) o.cor(C.faixa, 0.4).tubo(0.035, 0.035, 0.03, l * 0.27, 0.045, 0.28, PI / 2);
    o.cor(0xd9483f, 0.32).torno([[0.001, 0.125], [0.27, 0.125], [0.31, 0.16], [0.31, 0.375], [0.322, 0.385], [0.31, 0.395], [0.293, 0.38], [0.29, 0.17], [0.001, 0.15]], 0, 0, 0, 40).cor(0xf6ead2, 0.4).aro(0.312, 0.01, 0, 0.3, 0, PI / 2);
    for (const l of [-1, 1]) o.cor(0x33383b, 0.5).aro(0.07, 0.02, l * 0.36, 0.31, 0, PI / 2, 0, 0);
  }), massa);
  return { g, massa, boca: new THREE.Vector3(0, 0.39, 0), raio: 0.28, fundo: 0.16, alto: 1 };
}
export function liquidificador(): Vasilha {
  const g = new THREE.Group(), massa = conteudo(0.185, 0.13, 0.3, 0.3);
  const vidro = new THREE.Mesh(new THREE.LatheGeometry([[0.13, 0], [0.145, 0.02], [0.2, 0.42], [0.21, 0.43]].map(([a, b]) => new THREE.Vector2(a, b)), 36), new THREE.MeshStandardMaterial({ color: 0xdff4fb, roughness: 0.08, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }));
  vidro.position.y = 0.23; vidro.renderOrder = 2;
  g.add(monta((o) => {
    o.cor(0xf0b63e, 0.35).torno([[0.001, 0], [0.2, 0], [0.215, 0.03], [0.2, 0.1], [0.14, 0.21], [0.001, 0.215]], 0, 0, 0, 36).cor(0xfff4de, 0.4).tubo(0.05, 0.05, 0.03, 0, 0.09, 0.185, PI / 2 - 0.35).cor(0xe8705a, 0.4).tubo(0.03, 0.03, 0.05, 0, 0.09, 0.185, PI / 2 - 0.35);
    o.cor(0xb8c4ca, 0.25).tubo(0.13, 0.14, 0.04, 0, 0.2, 0).cor(0xeaf6fb, 0.15); for (const y of [0.34, 0.44, 0.54]) o.cubo(0.05, 0.008, 0.006, 0, y, 0.15 + (y - 0.23) * 0.13, 0, 0, 0, 0.002);
    o.cor(0xdff1f7, 0.15).aro(0.09, 0.02, 0.23, 0.44, 0, 0, 0, -PI / 2, PI);
  }), massa, vidro);
  return { g, massa, boca: new THREE.Vector3(0, 0.66, 0), raio: 0.17, fundo: 0.24, alto: 1 };
}
export const tampa = (): THREE.Group => monta((o) => o.cor(0xe8705a, 0.4).tubo(0.215, 0.205, 0.05, 0, 0, 0, 0, 0, 0, 34).cor(0xfff4de, 0.4).tubo(0.07, 0.08, 0.05, 0, 0.05, 0, 0, 0, 0, 24));
export function tabua(): Vasilha {
  const g = new THREE.Group(), massa = conteudo(0.01, 0.01, 0.01);
  g.add(monta((o) => o.cor(0xd9a565, 0.7, 'madeira').cubo(1.06, 0.05, 0.5, 0, 0, 0, 0, 0, 0, 0.022).cor(0xc18a4b, 0.8, 'madeira').cubo(0.94, 0.006, 0.4, 0, 0.049, 0, 0, 0, 0, 0.003).cor(0x8a5a30, 0.8).tubo(0.035, 0.035, 0.008, 0.46, 0.047, 0)), massa);
  return { g, massa, boca: new THREE.Vector3(0, 0.06, 0), raio: 0.4, fundo: 0.05, alto: 0 };
}
/** Forninho com porta de vidro; `luz` acende por dentro. */
export function forno(): { g: THREE.Group; luz: THREE.MeshStandardMaterial; dentro: THREE.Vector3 } {
  const g = new THREE.Group(), luz = new THREE.MeshStandardMaterial({ color: 0x3a2c28, emissive: 0xff9a2e, emissiveIntensity: 0, roughness: 0.3 });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), luz); fundo.position.set(-0.03, 0.27, 0.02);
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), new THREE.MeshStandardMaterial({ color: 0xffe2b0, roughness: 0.1, transparent: true, opacity: 0.16, depthWrite: false })); vidro.position.set(-0.03, 0.27, 0.232); vidro.renderOrder = 2;
  g.add(monta((o) => {
    o.cor(0xe8705a, 0.4).cubo(0.68, 0.09, 0.44, 0, 0.02, 0, 0, 0, 0, 0.03).cubo(0.68, 0.09, 0.44, 0, 0.43, 0, 0, 0, 0, 0.03).cubo(0.08, 0.42, 0.44, -0.3, 0.06, 0, 0, 0, 0, 0.02).cubo(0.14, 0.42, 0.44, 0.27, 0.06, 0, 0, 0, 0, 0.02).cubo(0.6, 0.42, 0.04, 0, 0.06, -0.2);
    o.cor(0xfff4de, 0.4); for (const y of [0.18, 0.29, 0.4]) o.tubo(0.034, 0.034, 0.03, 0.275, y, 0.22, PI / 2); o.cor(0xf6ead2, 0.35).barra([-0.23, 0.435, 0.26], [0.17, 0.435, 0.26], 0.016).cor(0x5b4038, 0.6); for (const x of [-0.26, 0.26]) for (const z of [-0.15, 0.15]) o.tubo(0.03, 0.03, 0.025, x, 0, z);
  }), fundo, vidro);
  return { g, luz, dentro: new THREE.Vector3(-0.03, 0.13, 0.12) };
}
export const colher = (): THREE.Group => monta((o) => o.cor(0xc08a4e, 0.75, 'madeira').barra([0, 0.04, 0], [0, 0.62, 0], 0.02, 0.024).bola(0.075, 0, 0, 0, 1, 1.25, 0.45));
export const faca = (): THREE.Group => monta((o) => { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.3, 0); f.quadraticCurveTo(0.36, 0.05, 0.3, 0.1); f.lineTo(0, 0.1); f.closePath(); o.cor(0xe3eaee, 0.22).forma(f, 0.008, 0, 0, 0, 0, 0, 0, 1, 0.003).cor(0xe8705a, 0.45).capsula(0.026, 0.12, -0.1, 0.055, 0, 0, 0, PI / 2); });
export const assadeira = (): THREE.Group => monta((o) => o.cor(0x9aa4aa, 0.3).cubo(0.4, 0.02, 0.22, 0, 0, 0, 0, 0, 0, 0.008).cubo(0.4, 0.035, 0.012, 0, 0, 0.105, 0, 0, 0, 0.004).cubo(0.4, 0.035, 0.012, 0, 0, -0.105, 0, 0, 0, 0.004));
/** Massa crua numa forminha, para entrar no forno. */
export const forminha = (cor: number): THREE.Group => monta((o) => o.cor(0xfff1d6, 0.8, 'pano').torno([[0.001, 0], [0.034, 0], [0.05, 0.05], [0.001, 0.05]], 0, 0, 0, 14).cor(cor, 0.6).bola(0.047, 0, 0.05, 0, 1, 0.45, 1));
export const travessa = (): THREE.Group => monta((o) => { o.cor(0xc98d52, 0.75, 'madeira').cubo(1.42, 0.03, 0.56, 0, 0, 0, 0, 0, 0, 0.014).cor(0x8a5a30, 0.8, 'madeira'); for (const l of [-1, 1]) o.cubo(1.42, 0.05, 0.02, 0, 0, l * 0.275, 0, 0, 0, 0.008).cubo(0.02, 0.05, 0.56, l * 0.705, 0, 0, 0, 0, 0, 0.008); });

/* ---------- ingredientes ---------- */
/** Por fora e por dentro: a cor da massa e a das fatias. */
export const COR: Record<string, [number, number]> = {
  ovo: [0xf3d3ae, 0xf8d667], cenoura: [0xf08a35, 0xf9a653], milho: [0xf5cf4a, 0xf9df7d], banana: [0xf4d03f, 0xfbecb4], maca: [0xd8323c, 0xfbeec8], laranja: [0xf28a1c, 0xfbb14e], morango: [0xe03a48, 0xf58a93], melancia: [0x4c9a45, 0xf0606a], uva: [0x7d3f9a, 0xa874c4], kiwi: [0x8a6a3c, 0x9ccb52], pera: [0xb8cc5a, 0xf3f0c4], alface: [0x6fb544, 0xa6d673], queijo: [0xf0b93c, 0xfbe08a],
  leite: [0xfdf6ea, 0xfdf6ea], chocolate: [0x5a2f1c, 0x6e3c24], limao: [0x7dbb3c, 0xdfee9a], gelo: [0xdcf2fa, 0xeaf8fd], farinha: [0xf4e6cb, 0xf6ead2], coco: [0x6fae45, 0xfbf5e6], feijao: [0xa65a2e, 0xc67a42], camarao: [0xf58b62, 0xf9b08e],
};
const FEITOS: Record<string, (o: O) => void> = {
  leite: (o) => { o.cor(0xfdf8ee, 0.5).cubo(0.17, 0.25, 0.17, 0, 0, 0, 0, 0, 0, 0.012).cor(0x5aa9c9, 0.5).cubo(0.173, 0.08, 0.173, 0, 0.05, 0, 0, 0, 0, 0.012).cor(0xfdf8ee, 0.5).cubo(0.17, 0.09, 0.03, 0, 0.27, 0, 0, 0, 0, 0.008); for (const l of [-1, 1]) o.cubo(0.168, 0.1, 0.01, 0, 0.24, l * 0.045, l * -0.8, 0, 0, 0.004); o.cor(0x5aa9c9, 0.5).tubo(0.028, 0.028, 0.02, 0.0, 0.28, 0.07, 0.8); },
  chocolate: (o) => { o.cor(0x5a2f1c, 0.45).cubo(0.26, 0.04, 0.19, 0, 0, 0, 0, 0, 0, 0.01); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) o.cor(0x6e3c24, 0.4).cubo(0.055, 0.02, 0.052, -0.095 + i * 0.063, 0.036, -0.062 + j * 0.062, 0, 0, 0, 0.008); },
  limao: (o) => { for (const [x, z, k] of [[-0.07, 0, 1], [0.08, 0.03, 0.92]]) o.cor(0x7dbb3c, 0.4).bola(0.085 * k, x, 0.083 * k, z, 1.12, 0.96, 1).cor(0x5c9a3f, 0.6).bola(0.016, x + 0.095 * k, 0.083 * k, z); },
  gelo: (o) => { for (const [x, y, z, a] of [[-0.075, 0, 0.01, 0.2], [0.07, 0, -0.02, -0.4], [0, 0.105, 0, 0.7]]) o.cor(0xdcf2fa, 0.1, 'liso', 0.08).cubo(0.115, 0.105, 0.115, x, y, z, 0, a, 0, 0.022); },
  farinha: (o) => { o.cor(0xf4e6cb, 0.95, 'pano').torno([[0.001, 0], [0.1, 0], [0.125, 0.05], [0.115, 0.17], [0.075, 0.21], [0.1, 0.25], [0.001, 0.235]], 0, 0, 0, 22).cor(0xe8705a, 0.8, 'pano').aro(0.078, 0.013, 0, 0.21, 0, PI / 2).cor(0xf0b63e, 0.6).forma(espiga(), 0.006, 0, 0.1, 0.118, 0, 0, 0, 1, 0.003); },
  feijao: (o) => { o.cor(0xfff4e4, 0.4).torno([[0.001, 0], [0.07, 0], [0.13, 0.09], [0.12, 0.09], [0.001, 0.06]], 0, 0, 0, 26); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.1 * Math.sqrt(i / 26); o.cor(i % 3 ? 0xa65a2e : 0xc67a42, 0.5).bola(0.022, cos(a) * r, 0.095 + (0.1 - r) * 0.25, sin(a) * r, 1.35, 0.8, 0.9, 0, a, 0, 9); } },
  camarao: (o) => { for (const [x, z, g] of [[-0.06, 0.02, 0.4], [0.07, 0, -0.5]]) o.em(x, 0.07, z, (q) => { for (let k = 0; k < 7; k++) { const a = 0.2 + k * 0.52; q.cor(k % 2 ? 0xf58b62 : 0xf9a683, 0.4).bola(0.034 - k * 0.0028, cos(a) * 0.052, sin(a) * 0.052, 0, 1, 1, 1, 0, 0, 0, 11); } q.cor(0xf9b08e, 0.5).bola(0.022, 0.03, -0.045, 0, 1.4, 0.5, 1); }, g); },
};
function espiga(): THREE.Shape { const s = new THREE.Shape(); s.moveTo(0, -0.045); s.bezierCurveTo(0.04, -0.01, 0.035, 0.035, 0, 0.055); s.bezierCurveTo(-0.035, 0.035, -0.04, -0.01, 0, -0.045); return s; }
/** Qualquer ingrediente, do mesmo tamanho, com o pé na bancada. */
export function ingrediente(id: string, tam = 0.3): THREE.Group {
  const g = new THREE.Group(), o: THREE.Object3D = FEITOS[id] ? monta(FEITOS[id]) : id === 'coco' ? produto('coco') : temMolde(`c_${id}`) ? modelo(`c_${id}`, 1) : monta((q) => q.cor((COR[id] ?? COR.laranja)[0], 0.45).bola(0.14, 0, 0.14, 0));
  g.add(o); g.updateMatrixWorld(true);
  const cx = new THREE.Box3().setFromObject(o, true), t = cx.getSize(new THREE.Vector3()), k = tam / Math.max(t.x, t.y, t.z, 0.001), m = cx.getCenter(new THREE.Vector3());
  o.position.sub(new THREE.Vector3(m.x, cx.min.y, m.z)).multiplyScalar(k); o.scale.multiplyScalar(k);
  return g;
}
/** Uma rodela, em pé e meio deitada. */
export const rodela = (id: string): THREE.Group => { const [f, d] = COR[id] ?? COR.laranja; return monta((o) => o.em(0, 0.02, 0, (q) => q.cor(f, 0.5).tubo(0.075, 0.075, 0.026, 0, -0.013, 0, 0, 0, 0, 24).cor(d, 0.5).tubo(0.064, 0.064, 0.03, 0, -0.015, 0, 0, 0, 0, 24), 0, 1, -0.28)); };
