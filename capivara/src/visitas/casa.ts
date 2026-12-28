/** A casa de cada amigo, por fora e por dentro: a fachada com a porta que abre, a sala com o papel de parede dele, a cômoda, a janela, o tapete e a mesinha do chá. */
import * as THREE from 'three';
import { modelo } from '../cenarios';
import { papel, piso, textura } from '../casinha/papeis';
import { Obra, coracao } from '../festas/obra';
import { v3 } from '../palco';
import { coisaDaCasa } from './coisas';
import type { Casa, Qual, Vista } from './dados';

const { cos, sin, PI } = Math, q = PI / 2;
const PAU = 0xa9743f, CLARO = 0xd9a565, CREME = 0xfff4e4, OURO = 0xe9b83e, BRANCO = 0xfffaf2;
export const clareia = (c: number, k = 0.55, com = 0xfff6e6): number => new THREE.Color(c).lerp(new THREE.Color(com), k).getHex();
export const escurece = (c: number, k = 0.8): number => new THREE.Color(c).multiplyScalar(k).getHex();
const junta = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };

/* ---------- por fora ---------- */
/** Onde fica a porta, e o ponto em que ela bate. */
export const PORTA_X = 0.42, BATE = v3(PORTA_X, 1.12, -0.86);
export interface Fachada { g: THREE.Group; /** Gira na dobradiça. */ porta: THREE.Group }
export function fachada(c: Casa, retrato: string): Fachada {
  const [a, b, d, e] = c.cores, g = new THREE.Group(), z = -1.05, muro = clareia(a, 0.62), x = PORTA_X, L = 1.9;
  g.add(junta((o) => {
    // a parede, com o vão da porta
    o.cor(muro, 0.95); o.cubo(x - 0.55 + L, 3.5, 0.22, (x - 0.55 - L) / 2, 0, z); o.cubo(L - x - 0.55, 3.5, 0.22, (L + x + 0.55) / 2, 0, z); o.cubo(1.1, 1.38, 0.22, x, 2.12, z);
    o.cor(escurece(muro, 0.9), 0.95, 'pedra').cubo(x - 0.55 + L, 0.34, 0.28, (x - 0.55 - L) / 2, 0, z).cubo(L - x - 0.55, 0.34, 0.28, (L + x + 0.55) / 2, 0, z);
    o.cor(BRANCO, 0.7); for (const l of [-1, 1]) o.cubo(0.1, 2.16, 0.3, x + l * 0.56, 0, z).cubo(0.12, 3.5, 0.28, l * L, 0, z); o.cubo(1.26, 0.12, 0.32, x, 2.1, z);
    // lá dentro está claro e quentinho
    o.cor(0xffe2ad, 0.9, 'liso', 0.5).cubo(1.6, 2.6, 0.06, x, 0, z - 1.5); o.cor(0xf0c98c, 0.9).cubo(0.06, 2.4, 1.5, x - 0.62, 0, z - 0.8).cubo(0.06, 2.4, 1.5, x + 0.62, 0, z - 0.8); o.cor(CLARO, 0.8, 'madeira').cubo(1.2, 0.02, 1.5, x, 0, z - 0.8);
    // telhado de telhinhas redondas
    for (let j = 0; j < 6; j++) for (let i = 0; i < 13; i++) { const k = i - 6 + (j % 2) * 0.5; if (Math.abs(k) > 6.4) continue; o.cor((i + j) % 3 ? e : escurece(e, 0.9), 0.8).bola(0.2, k * 0.335, 3.3 + j * 0.21, z + 0.42 - j * 0.12, 0.92, 0.9, 0.32, -0.5, 0, 0, 12); }
    o.cor(escurece(e, 0.75), 0.8).cubo(4.5, 0.12, 0.2, 0, 4.44, z - 0.24, 0, 0, 0, 0.05); o.cor(escurece(muro, 0.85), 0.9, 'pedra').cubo(0.42, 0.75, 0.36, -1.25, 4.1, z - 0.35, 0, 0, 0, 0.03).cor(BRANCO, 0.8).cubo(0.5, 0.1, 0.44, -1.25, 4.8, z - 0.35, 0, 0, 0, 0.03);
    // janela com floreira
    o.em(-0.98, 1.72, z + 0.12, () => { o.cor(0xffe9b8, 0.5, 'liso', 0.35).cubo(0.8, 0.86, 0.02, 0, -0.43, 0).cor(d, 0.9, 'pano'); for (const l of [-1, 1]) for (let i = 0; i < 4; i++) o.capsula(0.04, 0.4 - i * 0.05, l * (0.36 - i * 0.07), 0.16 + i * 0.03, 0.02, 0, 0, l * i * 0.07); o.cor(BRANCO, 0.7); for (const l of [-1, 1]) o.cubo(0.07, 0.98, 0.08, l * 0.42, -0.49, 0.03).cubo(0.94, 0.07, 0.08, 0, l * 0.45 - 0.035, 0.03); o.cubo(0.04, 0.86, 0.05, 0, -0.43, 0.03).cubo(0.8, 0.04, 0.05, 0, -0.02, 0.03); o.cor(escurece(a, 0.9), 0.8, 'madeira').cubo(0.94, 0.2, 0.22, 0, -0.72, 0.13, 0, 0, 0, 0.03); for (let i = 0; i < 9; i++) { const u = -0.38 + i * 0.095; o.cor(0x5c9a3f, 0.85).bola(0.075, u, -0.5, 0.13 + (i % 2) * 0.05, 1, 0.9, 0.9, 0, 0, 0, 10); o.cor([b, CREME, 0xf4cf62][i % 3], 0.7).bola(0.05, u, -0.44 + (i % 2) * 0.04, 0.18, 1, 1, 0.8, 0, 0, 0, 10); } });
    // toldo listrado em cima da porta
    for (let i = 0; i < 8; i++) o.cor(i % 2 ? CREME : b, 0.9, 'pano').cubo(0.185, 0.03, 0.62, x - 0.65 + i * 0.185, 2.3, z + 0.36, 0.42, 0, 0, 0.012).bola(0.093, x - 0.65 + i * 0.185, 2.2, z + 0.63, 1, 0.72, 0.18, 0, 0, 0, 14);
    // a plaquinha com a foto de quem mora
    o.cor(OURO, 0.4).aro(0.27, 0.035, x, 2.72, z + 0.15).cor(CREME, 0.8).tubo(0.26, 0.26, 0.02, x, 2.72, z + 0.12, q, 0, 0, 34);
    // capacho, degrau, campainha e caminho de pedras
    o.cor(0xd9c7a8, 0.95, 'pedra').cubo(1.5, 0.05, 0.62, x, 0, z + 0.36, 0, 0, 0, 0.025).cor(b, 0.98, 'palha').cubo(0.92, 0.025, 0.42, x, 0.05, z + 0.38, 0, 0, 0, 0.01).cor(CREME, 0.95).forma(coracao(), 0.006, x, 0.08, z + 0.38, -q, 0, 0, 0.12, 0.002);
    for (let i = 0; i < 5; i++) o.cor(0xd9c7a8, 0.95, 'pedra').tubo(0.34, 0.36, 0.03, x - 0.1 + (i % 2 ? 0.16 : -0.1), 0, z + 1.05 + i * 0.72, 0, i, 0, 9);
    for (const u of [-1.66, 1.4]) { o.cor(d, 0.85, 'pedra').torno([[0.001, 0], [0.14, 0], [0.2, 0.3], [0.21, 0.34], [0.17, 0.34], [0.001, 0.3]], u, 0, z + 0.38, 26).cor(0x5c9a3f, 0.85).bola(0.24, u, 0.56, z + 0.38, 1, 1.05, 1).bola(0.17, u, 0.86, z + 0.38); for (let i = 0; i < 7; i++) o.cor([b, CREME][i % 2], 0.7).bola(0.04, u + cos(i * 0.9) * 0.2, 0.56 + sin(i * 2.1) * 0.16, z + 0.55, 1, 1, 0.8, 0, 0, 0, 8); }
  }));
  const porta = junta((o) => {
    const p = escurece(a, 0.94); o.cor(p, 0.6, 'madeira').cubo(1.0, 2.06, 0.08, 0.5, 0.03, 0, 0, 0, 0, 0.03).cor(escurece(p, 0.85), 0.65, 'madeira'); for (const y of [0.18, 0.92]) o.cubo(0.72, 0.6, 0.03, 0.5, y, 0.04, 0, 0, 0, 0.02);
    o.cor(0xffe9b8, 0.4, 'liso', 0.35).forma(coracao(), 0.02, 0.5, 1.76, 0.04, 0, 0, 0, 0.19, 0.01).cor(OURO, 0.3).bola(0.05, 0.87, 1.02, 0.09).aro(0.075, 0.017, 0.5, 1.36, 0.075).bola(0.032, 0.5, 1.44, 0.07);
  });
  porta.position.set(x - 0.5, 0.02, z + 0.03); g.add(porta);
  const t = new THREE.TextureLoader().load(retrato); t.colorSpace = THREE.SRGBColorSpace;
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.245, 34), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9 })); f.position.set(x, 2.72, z + 0.15); g.add(f);
  for (const [n, s, u, w] of [['bush_a', 0.6, -2.3, -0.7], ['bush_b', 0.62, 2.2, -0.72], ['flower_a', 0.24, -1.35, -0.55], ['flower_b', 0.24, -0.62, -0.62], ['flower_a', 0.22, 1.62, -0.42]] as [string, number, number, number][]) g.add(modelo(`n_${n}`, s, u, 0, w, u * 3));
  return { g, porta };
}

/* ---------- por dentro ---------- */
/** Onde fica cada coisa, e o canto livre em que os dois fazem a ajudinha. */
export const LUGAR: Record<Qual, THREE.Vector3> = { a: v3(-0.98, 0.79, -1.06), b: v3(1.08, 0.02, -0.92), c: v3(-0.96, 2.42, -1.42) }, CANTO = 8, FUNDO = -1.45;
const CABE: Record<Qual, [number, number]> = { a: [0.74, 0.66], b: [0.98, 1.24], c: [1.02, 0.92] };
export const JANELA = v3(0.86, 2.46, FUNDO + 0.02);
const vistas: Record<Vista, (o: Obra) => void> = {
  campo: (o) => { o.cor(0x9ccf70, 0.9, 'liso', 0.15).bola(0.3, -0.16, -0.42, 0.004, 1, 0.8, 0.03).cor(0x7fbb5e, 0.9, 'liso', 0.15).bola(0.24, 0.2, -0.42, 0.01, 1, 0.9, 0.03).cor(PAU, 0.9).cubo(0.035, 0.12, 0.01, 0.2, -0.2, 0.018).cor(0x5c9a3f, 0.9).bola(0.1, 0.2, -0.03, 0.02, 1, 1.1, 0.1).cor(0xffd75e, 0.5, 'liso', 0.6).bola(0.07, -0.26, 0.26, 0.004, 1, 1, 0.1).cor(0xffffff, 0.9, 'liso', 0.3).bola(0.07, 0.1, 0.3, 0.006, 1.8, 0.7, 0.1); },
  mar: (o) => { o.cor(0x3fa9cf, 0.4, 'liso', 0.15).cubo(0.9, 0.3, 0.008, 0, -0.44, 0.004).cor(0xf3dca6, 0.95).cubo(0.9, 0.12, 0.012, 0, -0.45, 0.008).cor(0xffffff, 0.8, 'liso', 0.3); for (let i = 0; i < 4; i++) o.cubo(0.12, 0.012, 0.01, -0.3 + i * 0.2, -0.24 + (i % 2) * 0.05, 0.01); o.cor(0xe0685a, 0.6).bola(0.07, 0.12, -0.13, 0.014, 1.5, 0.5, 0.1).cor(PAU, 0.7).cubo(0.012, 0.2, 0.01, 0.12, -0.12, 0.014).cor(CREME, 0.8).forma(new THREE.Shape([[0, 0], [0.13, 0], [0, 0.17]].map(([x, y]) => new THREE.Vector2(x, y))), 0.004, 0.13, -0.09, 0.016, 0, 0, 0, 1, 0.001).cor(0xffd75e, 0.5, 'liso', 0.6).bola(0.08, -0.2, 0.24, 0.004, 1, 1, 0.1); },
  cidade: (o) => { [[-0.33, 0.42, 0xf0b9a0], [-0.14, 0.56, 0x9fc9d8], [0.06, 0.38, 0xf3d48a], [0.26, 0.5, 0xc9b3df]].forEach(([x, h, c], i) => { o.cor(c, 0.9, 'liso', 0.12).cubo(0.18, h, 0.01, x, -0.45, 0.004 + i * 0.001).cor(0xfff0b8, 0.6, 'liso', 0.5); for (let y = 0; y < Math.floor(h / 0.13) - 1; y++) for (const l of [-1, 1]) o.cubo(0.035, 0.05, 0.006, x + l * 0.04, -0.34 + y * 0.13, 0.012); }); o.cor(0xffffff, 0.9, 'liso', 0.3).bola(0.07, -0.16, 0.31, 0.006, 1.8, 0.7, 0.1).bola(0.05, 0.24, 0.25, 0.006, 1.8, 0.7, 0.1); },
  ceu: (o) => { o.cor(0xffffff, 0.9, 'liso', 0.35); for (const [x, y, r] of [[-0.26, -0.3, 0.13], [-0.08, -0.34, 0.12], [0.12, -0.3, 0.14], [0.29, -0.34, 0.11], [0.2, 0.2, 0.06], [-0.18, 0.08, 0.05]]) o.bola(r, x, y, 0.004, 1.2, 0.8, 0.08); [0xe0685a, 0xf4cf62, 0x6fae52, 0x4f86b8].forEach((c, i) => o.cor(c, 0.7, 'liso', 0.2).aro(0.3 - i * 0.035, 0.018, -0.02, -0.24, 0.004, 0, 0, 0, PI, 30)); },
};
/** Janela de madeira branca com cortina (`aberta`: a cortina não tampa nada do vidro). O meio fica em (0, 0). */
export function janela(v: Vista, cortina: number, aberta = false): THREE.Group {
  return junta((o) => {
    o.cor(0x9fd9f2, 0.6, 'liso', 0.35).cubo(0.92, 0.94, 0.01, 0, -0.47, -0.004); vistas[v](o);
    o.cor(BRANCO, 0.7, 'madeira'); for (const l of [-1, 1]) o.cubo(0.09, 1.1, 0.1, l * 0.5, -0.55, 0.04, 0, 0, 0, 0.02).cubo(1.09, 0.09, 0.1, 0, l * 0.5 - 0.045, 0.04, 0, 0, 0, 0.02); o.cubo(0.04, 0.94, 0.05, 0, -0.47, 0.04, 0, 0, 0, 0.012).cubo(0.94, 0.04, 0.05, 0, -0.02, 0.04, 0, 0, 0, 0.012).cubo(1.24, 0.06, 0.2, 0, -0.6, 0.08, 0, 0, 0, 0.02);
    for (const l of [-1, 1]) for (let i = 0; i < (aberta ? 4 : 5); i++) { o.cor(i % 2 ? clareia(cortina, 0.3) : cortina, 0.95, 'pano'); if (aberta) o.capsula(0.046, 0.98, l * (0.72 - i * 0.048), 0.03, 0.13); else o.capsula(0.052, 0.86 - i * 0.03, l * (0.62 - i * 0.075), 0.06 + i * 0.02, 0.13, 0, 0, l * i * 0.035); }
    o.cor(PAU, 0.6, 'madeira').barra([-0.76, 0.62, 0.13], [0.76, 0.62, 0.13], 0.026).bola(0.045, -0.78, 0.62, 0.13).bola(0.045, 0.78, 0.62, 0.13);
  });
}
export interface Sala { g: THREE.Group; coisas: Record<Qual, THREE.Group>; /** O tamanho de cada coisa parada. */ tam: Record<Qual, number>; comoda: THREE.Group; tapete: THREE.Group; janela: THREE.Group; planta: THREE.Group }
export async function sala(c: Casa): Promise<Sala> {
  const [cor, t1, t2, cort] = c.cores, g = new THREE.Group(), W = 28, X = 5;
  const [tp, tc] = await Promise.all([textura(papel(c.papel)!, W, 6.4), textura(piso(c.piso)!, W, 6.6)]);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(W, 6.4), new THREE.MeshStandardMaterial({ map: tp, roughness: 0.95 })), chao = new THREE.Mesh(new THREE.PlaneGeometry(W, 6.6), new THREE.MeshStandardMaterial({ map: tc, roughness: 0.85 }));
  parede.position.set(X, 3.2, FUNDO); chao.rotation.x = -q; chao.position.set(X, 0.016, FUNDO + 3.3); parede.receiveShadow = chao.receiveShadow = true; g.add(parede, chao);
  g.add(junta((o) => {
    o.cor(BRANCO, 0.7).cubo(W, 0.2, 0.05, X, 0, FUNDO + 0.02, 0, 0, 0, 0.01);
    // a luz do teto
    o.cor(escurece(cort, 0.9), 0.6).barra([0.02, 5.2, -0.95], [0.02, 3.86, -0.95], 0.012).torno([[0.3, 0], [0.31, 0.02], [0.2, 0.2], [0.06, 0.29], [0.001, 0.3]], 0.02, 3.58, -0.95, 34).cor(0xfff0b8, 0.4, 'liso', 1).bola(0.1, 0.02, 3.6, -0.95);
    // para as telas largas: abajur de um lado, poltrona do outro
    o.cor(PAU, 0.6, 'madeira').tubo(0.2, 0.22, 0.04, -2.35, 0.02, -0.9, 0, 0, 0, 26).barra([-2.35, 0.05, -0.9], [-2.35, 1.5, -0.9], 0.026).cor(t1, 0.9, 'pano').tubo(0.17, 0.3, 0.36, -2.35, 1.46, -0.9, 0, 0, 0, 30);
    o.em(3.0, 0, -0.75, () => o.cor(cort, 0.95, 'pano').cubo(0.95, 0.4, 0.8, 0, 0.12, 0, 0, 0, 0, 0.09).cubo(0.95, 1.0, 0.26, 0, 0.16, -0.36, -0.08, 0, 0, 0.11).cubo(0.22, 0.6, 0.8, -0.46, 0.12, 0, 0, 0, 0, 0.09).cubo(0.22, 0.6, 0.8, 0.46, 0.12, 0, 0, 0, 0, 0.09).cor(t2, 0.95, 'pano').cubo(0.4, 0.36, 0.14, 0, 0.5, -0.1, -0.2, 0, 0.1, 0.06), -0.35);
    for (const x of [CANTO - 2.6, CANTO + 2.6]) { o.cor(t1, 0.85, 'pedra').torno([[0.001, 0], [0.16, 0], [0.23, 0.34], [0.24, 0.4], [0.2, 0.4], [0.001, 0.34]], x, 0.02, -0.85, 28).cor(0x5c9a3f, 0.8); for (let i = 0; i < 9; i++) o.em(x, 0.4, -0.85, () => o.bola(0.2, 0.16, 0.34 + (i % 3) * 0.12, 0, 0.42, 1.3, 0.2, 0, 0, -0.42, 12), i * 0.7); }
  }));
  const comoda = junta((o) => {
    o.cor(cor, 0.6, 'madeira').cubo(0.98, 0.6, 0.48, 0, 0.12, 0, 0, 0, 0, 0.03).cor(escurece(cor, 0.88), 0.6, 'madeira').cubo(1.08, 0.055, 0.56, 0, 0.72, 0.01, 0, 0, 0, 0.022); for (const l of [-1, 1]) for (const z of [-0.17, 0.17]) o.tubo(0.045, 0.032, 0.14, l * 0.42, 0, z);
    for (let j = 0; j < 2; j++) for (const l of [-1, 1]) o.cor(clareia(cor, 0.35), 0.6, 'madeira').cubo(0.44, 0.24, 0.03, l * 0.235, 0.16 + j * 0.28, 0.24, 0, 0, 0, 0.02).cor(OURO, 0.35).bola(0.028, l * 0.235, 0.28 + j * 0.28, 0.27);
  });
  comoda.position.set(LUGAR.a.x, 0.02, LUGAR.a.z - 0.08); g.add(comoda);
  const tapete = junta((o) => { const r = (raio: number, y: number, cx: number): void => { o.cor(cx, 0.98, 'pano').geo(new THREE.CylinderGeometry(raio, raio, 0.014, 60).scale(1.36, 1, 0.8), new THREE.Matrix4().makeTranslation(0, y, 0)); }; r(1, 0.007, t1); r(0.86, 0.012, t2); r(0.76, 0.017, t1); r(0.36, 0.022, t2); });
  tapete.position.set(0, 0.018, 0.85); g.add(tapete);
  const j = janela(c.vista, cort); j.position.copy(JANELA); g.add(j);
  const planta = junta((o) => { o.cor(t2, 0.85, 'pedra').torno([[0.001, 0], [0.12, 0], [0.17, 0.26], [0.18, 0.3], [0.15, 0.3], [0.001, 0.26]], 0, 0, 0, 26).cor(0x5c9a3f, 0.8); for (let i = 0; i < 9; i++) o.em(0, 0.3, 0, () => o.bola(0.15, 0.11, 0.24 + (i % 3) * 0.09, 0, 0.4, 1.3, 0.2, 0, 0, -0.42, 12), i * 0.7); });
  planta.position.set(1.98, 0.02, -0.72); g.add(planta);
  const coisas = {} as Record<Qual, THREE.Group>, tam = {} as Record<Qual, number>, cx = new THREE.Box3(), m = v3();
  for (const k of ['a', 'b', 'c'] as Qual[]) { const o = (coisas[k] = coisaDaCasa(c.id, k)); cx.setFromObject(o).getSize(m); tam[k] = Math.min(1.15, CABE[k][0] / m.x, CABE[k][1] / m.y); o.scale.setScalar(tam[k]); o.position.copy(LUGAR[k]); if (k === 'c') o.position.y -= ((cx.max.y + cx.min.y) / 2) * tam[k]; if (k === 'b') o.rotation.y = -0.3; g.add(o); }
  return { g, coisas, tam, comoda, tapete, janela: j, planta };
}

/* ---------- o chá ---------- */
export const MESA = v3(0, 0, 1.42), ALTO = 0.56;
export function mesinha(pano: number, borda: number): THREE.Group {
  return junta((o) => {
    o.cor(PAU, 0.6, 'madeira').torno([[0.001, 0], [0.26, 0], [0.24, 0.05], [0.07, 0.1], [0.06, ALTO - 0.08], [0.001, ALTO - 0.08]], 0, 0.02, 0, 30).tubo(0.6, 0.57, 0.05, 0, ALTO - 0.075, 0, 0, 0, 0, 44);
    o.cor(pano, 0.95, 'pano').tubo(0.63, 0.63, 0.022, 0, ALTO - 0.022, 0, 0, 0, 0, 48); for (let i = 0; i < 20; i++) o.cor(i % 2 ? pano : borda, 0.95, 'pano').bola(0.1, cos(i * 0.314) * 0.625, ALTO - 0.05, sin(i * 0.314) * 0.625, 1, 0.82, 1, 0, 0, 0, 12);
  });
}
/** O bule: o bico aponta para −x. */
export function bule(c: number): THREE.Group {
  return junta((o) => {
    o.cor(c, 0.3).torno([[0.001, 0], [0.1, 0], [0.17, 0.06], [0.185, 0.14], [0.15, 0.23], [0.09, 0.27], [0.001, 0.275]], 0, 0, 0, 36).fio([[-0.15, 0.1, 0], [-0.24, 0.13, 0], [-0.28, 0.22, 0], [-0.33, 0.27, 0]], 0.03).aro(0.1, 0.02, 0.19, 0.15, 0, 0, 0, -q, PI, 22);
    o.cor(clareia(c, 0.35), 0.3).torno([[0.095, 0.26], [0.1, 0.275], [0.05, 0.315], [0.001, 0.325]], 0, 0, 0, 30).cor(OURO, 0.35).bola(0.028, 0, 0.345, 0).cor(CREME, 0.5).forma(coracao(), 0.008, 0, 0.13, 0.184, 0, 0, 0, 0.045, 0.004);
  });
}
/** A ponta do bico, com o bule deitado para servir. */
export const BICO = v3(-0.33, 0.27, 0);
export interface Copo { g: THREE.Group; /** De 0 a 1. */ enche(k: number): void; /** Até onde é para encher. */ linha: number }
export function copo(c: number, linha: number): Copo {
  const g = new THREE.Group(), R = 0.115, H = 0.2;
  const v = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.004], [R * 0.72, 0.004], [R * 0.9, 0.05], [R, H], [R * 0.94, H], [R * 0.84, 0.055], [0.001, 0.014]].map(([a, b]) => new THREE.Vector2(a, b)), 34), new THREE.MeshStandardMaterial({ color: 0xe6f6fb, roughness: 0.05, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide })); v.renderOrder = 3;
  const cha = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.78, 1, 30), new THREE.MeshStandardMaterial({ color: 0xc9762f, roughness: 0.2, transparent: true, opacity: 0.88 })); cha.visible = false; cha.renderOrder = 2;
  g.add(junta((o) => { o.cor(c, 0.35).torno([[0.001, 0], [0.1, 0], [0.19, 0.022], [0.19, 0.03], [0.1, 0.012], [0.001, 0.012]], 0, -0.012, 0, 36).aro(0.062, 0.014, R + 0.035, 0.11, 0, 0, 0, -q, PI, 18).aro(R * 1.0, 0.0065, 0, 0.02 + (H - 0.03) * linha, 0, q, 0, 0, 2 * PI, 34); }), cha, v);
  return { g, linha, enche: (k) => { const h = Math.max(0.001, (H - 0.03) * Math.min(1, k)); cha.visible = k > 0.01; cha.scale.y = h; cha.position.y = 0.018 + h / 2; } };
}
/** O vasinho de hortelã, e uma folhinha dela. */
export const hortela = (c: number): THREE.Group => junta((o) => { o.cor(c, 0.8, 'pedra').torno([[0.001, 0], [0.08, 0], [0.115, 0.13], [0.12, 0.15], [0.1, 0.15], [0.001, 0.13]], 0, 0, 0, 30).cor(0x6b4a32, 0.95).tubo(0.1, 0.1, 0.01, 0, 0.13, 0, 0, 0, 0, 22); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 0.022 * Math.sqrt(i), y = 0.2 + (i % 4) * 0.034; o.cor(i % 3 ? 0x5fae5a : 0x7cc46a, 0.75).bola(0.042, cos(a) * d * 1.3, y, sin(a) * d * 1.3, 1, 0.3, 0.72, 0.3 * sin(a), a, 0.35 * cos(a), 10); } });
export const folhinha = (): THREE.Group => junta((o) => o.cor(0x5fae5a, 0.7).bola(0.036, 0, 0, 0, 1.15, 0.22, 0.72, 0, 0, 0, 14).cor(0x9bd98a, 0.8).barra([-0.036, 0.006, 0], [0.036, 0.006, 0], 0.003));
export const pratinho = (c: number, r = 0.2): THREE.Group => junta((o) => { o.cor(0xfffdf8, 0.3).torno([[0.001, 0], [r * 0.6, 0], [r, 0.024], [r, 0.032], [r * 0.6, 0.012], [0.001, 0.012]], 0, 0, 0, 40).cor(c, 0.4).aro(r * 0.95, 0.007, 0, 0.03, 0, q, 0, 0, 2 * PI, 40); });
/** Biscoito de coração, de estrela ou redondo, com gotinhas. */
export const biscoito = (i: number): THREE.Group => junta((o) => { o.cor(0xdba262, 0.85).tubo(0.062, 0.066, 0.024, 0, 0, 0, 0, 0, 0, 22).cor([0xf0a9bd, 0xfff4e4, 0x8a5a3a][i % 3], 0.6).tubo(0.048, 0.05, 0.008, 0, 0.022, 0, 0, 0, 0, 20); for (let k = 0; k < 4; k++) o.cor([0xe0685a, 0xf4cf62, 0x4f86b8, 0x6fae52][(i + k) % 4], 0.5).bola(0.008, cos(k * 1.7 + i) * 0.028, 0.032, sin(k * 1.7 + i) * 0.028, 1, 1, 1, 0, 0, 0, 6); });
/** Argola que pulsa em volta do que dá para tocar. */
export function argola(c = 0xffe9a0): THREE.Mesh { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.renderOrder = 4; return m; }
