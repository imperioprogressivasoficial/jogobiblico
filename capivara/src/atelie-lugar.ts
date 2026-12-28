import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { CaixaRedonda as RoundedBoxGeometry } from './leve/caixa';
import { desenho, listras, sala, tacos, type Cenario } from './cenarios';
import { massa, metal, pano, type Pano } from './estampas';
import { economia } from './festas/obra';
import { bola, chapa, cilindro, F, junta, mistura, poe, sup, torno, tubo, v3, type P3 } from './modela';

/* O ateliê de costura: a casinha na rua, o lado de dentro e as ferramentas. */
const { PI, sin, cos, abs } = Math;
const mat = (color: number, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });
const CREME = mat(0xfff5e4), MADEIRA = mat(0xb87a45, 0.6), ESCURA = mat(0x7b4a2a, 0.65), OURO = metal('ouro', 0.3), PRATA = metal('prata', 0.28), ACO = massa(0xd9dfe6, { met: 0.35, rug: 0.32 });
export const malha = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, sombra = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = sombra; o.receiveShadow = true; g.add(o); return o; };
export const caixa = (w: number, h: number, d: number, p: P3, r = 0.04) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)).translate(p[0], p[1] + h / 2, p[2]);
export const letreiro = (texto: string, w: number, h: number, cor: string) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.7, transparent: true, map: desenho(512, Math.round((512 * h) / w), 1, 1, (c) => { const H = (512 * h) / w; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${H * 0.72}px "Lilita One"`; c.fillStyle = cor; c.fillText(texto, 256, H * 0.54, 486); }) }));

/** Carretel de linha em pé. */
export function carretel(cor: string, r = 0.1, h = 0.24, longe = economia.leve): THREE.Group {
  const g = new THREE.Group();
  const voltas = Math.round(h / (r * 0.13)), q = longe ? 2 : 4; // na rua, metade dos anéis já mostra a linha enrolada
  malha(g, torno(Array.from({ length: voltas * q + 1 }, (_, i): [number, number] => { const v = i / (voltas * q); return [r * (0.8 + 0.06 * sin(v * PI) + 0.03 * abs(sin(v * voltas * PI))), mistura(-h * 0.38, h * 0.38, v)]; }), { n: longe ? 20 : 30, passo: 1 }), pano({ a: cor, tec: 'cetim' }));
  malha(g, junta([1, -1].map((s) => cilindro(r * 1.12, r * 1.12, h * 0.12, { p: [0, s * h * 0.44, 0], n: 32 }))), MADEIRA);
  malha(g, cilindro(r * 0.28, r * 0.28, h * 0.02, { p: [0, h * 0.505, 0] }), ESCURA);
  return g;
}
/** Rolo de tecido deitado, com a ponta caída na frente. Mostra a cor e a estampa. */
export function rolo(p: Pano, r = 0.17, larg = 0.62): THREE.Group {
  const g = new THREE.Group(); const m = pano({ ...p, lado: THREE.DoubleSide, rep: 1 });
  malha(g, sup(40, 10, (u, v) => { const a = u * 2 * PI; return v3((v - 0.5) * larg, cos(a) * r, sin(a) * r); }, { fecha: true, ru: 1.6, rv: 1.1, vira: true }), m);
  malha(g, sup(36, 14, (u, v) => { const x = (u - 0.5) * larg * 0.985; const j = v * 1.05; const y = r * cos(Math.min(1, j * 3) * PI * 0.5) - Math.max(0, j - 0.33) * 0.78; const z = r * 1.03 * sin(Math.min(1, j * 3) * PI * 0.5) + 0.03 * sin(u * 15) * j * j + 0.09 * Math.max(0, j - 0.7) * (1 - abs(u - 0.5)); return v3(x, y, z + 0.004); }, { ru: 1.6, rv: 1.2, vira: true }), m);
  // a pontinha enrolada, dos dois lados
  const volta = (s: number) => tubo(Array.from({ length: 60 }, (_, i): P3 => { const a = i * 0.34; const q = r * (0.94 - (i / 60) * 0.7); return [s * larg * 0.502, cos(a) * q, sin(a) * q]; }), r * 0.045, { n: 120, l: 6 });
  malha(g, junta([volta(1), volta(-1)]), pano({ a: p.b ?? p.a }));
  malha(g, cilindro(r * 0.2, r * 0.2, larg * 1.12, { g: [0, 0, PI / 2] }), MADEIRA);
  return g;
}
/** Tesoura: o corpo e as duas partes que abrem (o corte aponta para cima). */
export function tesoura(): { obj: THREE.Group; abre(a: number): void } {
  const obj = new THREE.Group(); const cabo = massa('coral', { rug: 0.28 });
  const lado = (s: number) => {
    const g = new THREE.Group(); const f = new THREE.Shape(); f.moveTo(-0.035, -0.05); f.lineTo(0.035, -0.05); f.quadraticCurveTo(0.052, 0.12, 0.004, 0.36); f.quadraticCurveTo(-0.03, 0.3, -0.035, -0.05);
    malha(g, poe(chapa(f, 0.022, 0.008), { e: [s, 1, 1], p: [0, 0, s * 0.012] }), ACO);
    malha(g, junta([tubo([[0, -0.03, s * 0.012], [-s * 0.03, -0.1, 0], [-s * 0.075, -0.15, 0]], 0.026, { n: 16, achata: 0.8 }), poe(new THREE.TorusGeometry(0.078, 0.026, 14, 40), { e: [1, 1.24, 1], p: [-s * 0.10, -0.235, 0] })]), cabo);
    obj.add(g); return g;
  };
  const [a, b] = [lado(1), lado(-1)];
  malha(obj, poe(torno([[0, 0.012], [0.018, 0.012], [0.024, 0.004], [0.024, -0.05]], { n: 18, passo: 2 }), { g: [PI / 2, 0, 0], p: [0, 0, 0.03] }), OURO);
  const abre = (x: number) => { a.rotation.z = -x; b.rotation.z = x; };
  abre(0.3); return { obj, abre };
}
/** Agulha com a linha passada (a ponta é a origem, apontando para baixo). */
export function agulha(cor: string): THREE.Group {
  const g = new THREE.Group();
  malha(g, junta([poe(torno([[0, 0], [0.006, 0.04], [0.013, 0.2], [0.014, 0.3], [0.016, 0.33]], { n: 14 }), {}), poe(new THREE.TorusGeometry(0.022, 0.008, 10, 24), { e: [0.75, 1.5, 1], p: [0, 0.36, 0] })]), PRATA);
  malha(g, tubo([[0, 0.365, 0], [0.06, 0.40, 0.02], [0.13, 0.33, 0.02], [0.17, 0.42, 0], [0.26, 0.4, -0.02], [0.3, 0.5, -0.03]], 0.007, { n: 50, l: 6 }), pano({ a: cor, tec: 'cetim' }));
  return g;
}

/** Coisinhas de costura para a passagem entre as telas. */
export function costura(): [string, THREE.Object3D][] {
  const botao = (c: string) => { const b = new THREE.Group(); malha(b, torno([[0, 0.03], [0.1, 0.03], [0.125, 0.055], [0.165, 0.05], [0.175, 0.01], [0.16, -0.03]], { n: 40, passo: 3 }).rotateX(PI / 2), massa(c, { rug: 0.3 })); malha(b, junta([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => bola(0.021, { p: [0.04 * x, 0.04 * y, 0.032], n: 12 }))), ESCURA, false); return b; };
  return [['p_carretel', carretel('pink', 0.12, 0.26)], ['p_botao', botao('amarelo')], ['p_tesoura', tesoura().obj], ['p_novelo', novelo('mar')], ['p_botao2', botao('mar')]];
}
function novelo(c: string, r = 0.1): THREE.Group {
  const b = new THREE.Group(); malha(b, bola(r, { n: 26 }), pano({ a: c, tec: 'trico' }));
  malha(b, junta(Array.from({ length: 9 }, (_, k) => poe(new THREE.TorusGeometry(r * 0.985, r * 0.07, economia.leve ? 4 : 7, economia.leve ? 24 : 44), { g: [(k % 3) * 0.24 - 0.24 + ((k / 3) | 0) * 1.05, ((k / 3) | 0) * 1.1, 0] }))), pano({ a: c })); return b;
}

/* ---------- na rua ---------- */
export function atelieFora(): THREE.Group {
  const g = new THREE.Group();
  const parede = mat(0xefb3bb), base = mat(0x9f6f8e);
  malha(g, caixa(2.1, 1.22, 1.3, [0, 0, 0], 0.07), parede);
  malha(g, junta([caixa(2.16, 0.14, 1.36, [0, 0, 0], 0.04)]), base);
  malha(g, caixa(2.28, 0.13, 1.48, [0, 1.18, 0], 0.05), CREME);
  // o telhado é uma almofadinha de alfinetes
  const gomo = (a: number) => -0.10 * abs(cos(a * 4)) ** 14;
  malha(g, torno([[0, 0.60], [0.22, 0.66], [0.62, 0.60], [0.95, 0.36], [1.0, 0.13], [0.9, 0.0], [0.7, -0.03]], { n: 96, ez: 0.66, onda: gomo }).translate(0, 1.32, 0), pano({ a: 'coral', tec: 'veludo' }));
  malha(g, junta(Array.from({ length: 4 }, (_, i) => { const a = (i * PI) / 4 + PI / 8; return tubo(Array.from({ length: 25 }, (_, k): P3 => { const t = (k / 24) * PI; const q = cos(t); const s = sin(t) ** 0.55; return [sin(a) * q * 0.985 * 0.93, 1.32 + s * 0.6, cos(a) * q * 0.985 * 0.93 * 0.66]; }), 0.018, { n: 50, l: 6 }); })), pano({ a: 'creme' }));
  malha(g, poe(chapa(F.estrela(0.4, 6, 0.42), 0.09, 0.03), { g: [-PI / 2, 0, 0.2], p: [0, 1.99, 0], e: [1, 1, 1] }), pano({ a: 'menta', tec: 'veludo' }));
  const pontas: [number, number, number, number, number][] = [[-0.62, 1.86, 0.18, 0.4, 0xf4c653], [-0.38, 1.98, 0.3, 0.16, 0x4684c8], [0.42, 1.98, 0.28, -0.16, 0xe0568a], [0.7, 1.8, 0.16, -0.42, 0x55a566], [0.55, 1.95, -0.1, -0.24, 0xfbf6ec]];
  for (const [x, y, z, gr, c] of pontas) { const o = new THREE.Group(); malha(o, cilindro(0.012, 0.012, 0.36, { p: [0, 0.1, 0], n: 10 }), PRATA); malha(o, bola(0.062, { p: [0, 0.29, 0] }), massa(c, { rug: 0.18, brilho: 1.6 })); o.position.set(x, y, z); o.rotation.set(0.12, 0, gr); g.add(o); }
  // agulhona espetada, com a linha que desce até o carretel
  const ag = new THREE.Group(); malha(ag, junta([torno([[0, -0.4], [0.02, -0.1], [0.032, 0.35], [0.034, 0.5]], { n: 14 }), poe(new THREE.TorusGeometry(0.055, 0.019, 10, 28), { e: [0.7, 1.7, 1], p: [0, 0.57, 0] })]), PRATA); ag.position.set(-0.86, 2.0, 0.1); ag.rotation.z = 0.36; g.add(ag);
  malha(g, tubo([[-1.05, 2.54, 0.1], [-1.22, 2.42, 0.3], [-1.3, 1.95, 0.55], [-1.18, 1.5, 0.82], [-1.0, 1.1, 0.95], [-0.9, 0.86, 0.96]], 0.017, { n: 70, l: 8 }), pano({ a: 'mar', tec: 'cetim' }));
  // carretéis de coluna, porta e toldo
  ([['mar', -0.72], ['amarelo', 0.72]] as [string, number][]).forEach(([c, x]) => { const o = carretel(c, 0.2, 0.92, true); o.position.set(x, 0.46, 0.82); g.add(o); });
  const arco = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return s; };
  malha(g, new THREE.ExtrudeGeometry(arco(0.62, 0.92), { depth: 0.06, bevelEnabled: false }).translate(0, 0, 0.64), CREME);
  malha(g, new THREE.ExtrudeGeometry(arco(0.5, 0.85), { depth: 0.08, bevelEnabled: false }).translate(0, 0, 0.65), mat(0x4fa7a0, 0.55));
  const vid = chapa(F.coracao(0.12), 0.03); vid.translate(0, 0.6, 0.74); malha(g, vid, new THREE.MeshStandardMaterial({ color: 0xcdeffd, roughness: 0.15, metalness: 0.1 }));
  malha(g, bola(0.036, { p: [0.16, 0.38, 0.77] }), OURO);
  const lona = pano({ a: 'branco', b: 'pink', est: 'risca' }); lona.map!.repeat.set(5, 1); lona.side = THREE.DoubleSide;
  malha(g, sup(90, 10, (u, v) => { const x = (u - 0.5) * 2.04; const j = Math.min(1, v / 0.72); const cai = v > 0.72 ? (v - 0.72) / 0.28 : 0; return v3(x, 1.16 - j * 0.16 - cai * (0.05 + 0.055 * abs(sin(u * PI * 9))), 0.66 + j * 0.42 + cai * 0.012); }, { ru: 1, rv: 1 }), lona);
  // letreiro: um botão grande de madeira de cada lado
  malha(g, caixa(1.26, 0.34, 0.09, [0, 1.17, 0.72], 0.12), mat(0x8a5a86, 0.6)); const l = letreiro('ATELIÊ', 1.0, 0.27, '#fff6e2'); l.position.set(0, 1.345, 0.772); g.add(l);
  for (const s of [1, -1]) { const b = new THREE.Group(); malha(b, torno([[0, 0.03], [0.1, 0.03], [0.125, 0.055], [0.165, 0.05], [0.175, 0.01], [0.16, -0.03]], { n: 36, passo: 3 }).rotateX(PI / 2), massa(s > 0 ? 'amarelo' : 'mar', { rug: 0.3 })); malha(b, junta([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => bola(0.02, { p: [0.038 * x, 0.038 * y, 0.032], n: 10 }))), ESCURA, false); b.position.set(s * 0.74, 1.35, 0.76); g.add(b); }
  g.scale.setScalar(1.22); const fora = new THREE.Group(); fora.add(g);
  return fora;
}

/** Varal com roupinhas secando ao sol, ao lado do ateliê. */
export function varal(): THREE.Group {
  const g = new THREE.Group(), L = 1.0, A = 1.3, y = (x: number) => A - 0.13 * (1 - (x / L) ** 2);
  for (const s of [1, -1]) { malha(g, junta([cilindro(0.045, 0.055, A + 0.12, { p: [s * L, (A + 0.12) / 2, 0], n: 18 }), poe(new THREE.CapsuleGeometry(0.036, 0.3, 6, 14), { g: [PI / 2, 0, 0], p: [s * L, A, 0] })]), MADEIRA); malha(g, bola(0.075, { p: [s * L, A + 0.15, 0] }), massa(s > 0 ? 'coral' : 'mar', { rug: 0.4 })); }
  malha(g, tubo(Array.from({ length: 25 }, (_, i): P3 => { const x = -L + (i / 12) * L; return [x, y(x), 0]; }), 0.012, { n: 60, l: 8 }), massa('creme'));
  const f = (p: [number, number][]) => { const s = new THREE.Shape(); p.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); [...p].reverse().forEach(([a, b]) => s.lineTo(-a, b)); s.closePath(); return s; };
  const blusa = f([[0, -0.03], [0.07, 0], [0.13, 0], [0.25, -0.13], [0.18, -0.21], [0.13, -0.17], [0.13, -0.42]]), vestido = f([[0, -0.05], [0.05, 0], [0.11, 0], [0.12, -0.2], [0.25, -0.55]]), calca = f([[0, 0], [0.15, 0], [0.18, -0.34], [0.03, -0.34], [0, -0.14]]);
  ([[blusa, -0.68, 0.05, { a: 'amarelo', b: 'branco', est: 'listras' }], [vestido, -0.17, -0.04, { a: 'pink', b: 'branco', est: 'bolinhas' }], [calca, 0.29, 0.03, { a: 'azul' }], [blusa, 0.71, -0.05, { a: 'menta', b: 'branco', est: 'bolinhas' }]] as [THREE.Shape, number, number, Pano][]).forEach(([s, x, gira, p]) => {
    const o = new THREE.Group(); malha(o, chapa(s, 0.035, 0.014), pano({ ...p, rep: 2 }));
    malha(o, junta([1, -1].map((l) => caixa(0.026, 0.085, 0.05, [l * 0.095, -0.035, 0.0], 0.01))), MADEIRA);
    o.position.set(x, y(x) + 0.012, 0); o.rotation.set(0.05, gira * 3, gira); g.add(o);
  });
  return g;
}

/* ---------- por dentro ---------- */
/** Onde fica o manequim e o espelho. */
export const MANEQUIM = v3(1.55, 0, -0.62);
export const ESPELHO = v3(0.5, 0, -2.2);
/** Quem aparece no espelho: a capibara, o chão e o tapete. */
export const NO_ESPELHO = 2;

function maquina(): THREE.Group {
  const g = new THREE.Group(); const cor = massa('menta', { rug: 0.3 }), cl = massa('creme', { rug: 0.35 });
  malha(g, caixa(0.92, 0.11, 0.36, [0, 0, 0], 0.05), cl);
  malha(g, junta([caixa(0.22, 0.5, 0.27, [0.32, 0.08, 0], 0.08), caixa(0.84, 0.2, 0.25, [0, 0.42, 0], 0.09), caixa(0.2, 0.26, 0.24, [-0.34, 0.3, 0], 0.07)]), cor);
  malha(g, junta([poe(torno([[0, 0.03], [0.09, 0.03], [0.115, 0.02], [0.115, -0.03]], { n: 32, passo: 2 }), { g: [0, 0, -PI / 2], p: [0.47, 0.42, 0] }), cilindro(0.012, 0.012, 0.2, { p: [-0.34, 0.24, 0.02] }), cilindro(0.03, 0.03, 0.05, { p: [-0.34, 0.29, 0.02] }), poe(chapa(F.caixa(0.09, 0.05, 0.02), 0.014), { g: [-PI / 2, 0, 0], p: [-0.34, 0.125, 0.05] })]), PRATA);
  malha(g, junta([poe(torno([[0, 0.014], [0.03, 0.014], [0.036, 0]], { n: 20 }), { g: [PI / 2, 0, 0], p: [0.05, 0.53, 0.128] }), poe(torno([[0, 0.014], [0.03, 0.014], [0.036, 0]], { n: 20 }), { g: [PI / 2, 0, 0], p: [0.17, 0.53, 0.128] })]), OURO);
  malha(g, poe(chapa(F.flor(0.06), 0.02), { p: [-0.14, 0.52, 0.13] }), pano({ a: 'rosa' }));
  const c = carretel('pink', 0.055, 0.15); c.position.set(0.14, 0.7, 0); g.add(c);
  malha(g, tubo([[0.14, 0.72, 0.05], [-0.05, 0.75, 0.08], [-0.25, 0.68, 0.1], [-0.34, 0.6, 0.13], [-0.36, 0.4, 0.13], [-0.34, 0.27, 0.06]], 0.005, { n: 50, l: 5 }), pano({ a: 'pink', tec: 'cetim' }));
  // o pano que está sendo costurado
  const p = pano({ a: 'amarelo', b: 'branco', est: 'bolinhas', lado: THREE.DoubleSide }); p.map!.repeat.multiplyScalar(2.4);
  malha(g, sup(24, 26, (u, v) => { const z = mistura(-0.2, 0.42, v); const cai = Math.max(0, z - 0.2); return v3(-0.34 + (u - 0.5) * 0.5 + 0.02 * sin(v * 9), 0.128 + 0.012 * sin(u * 9 + v * 6) - cai * cai * 7, z - cai * 0.6); }, {}), p);
  return g;
}
export function atelieDentro(): Cenario & { espelho: Reflector } {
  const g = sala(listras('#f7dfe1', '#f2d3d8'), tacos('#cf9a66', '#c48d59'), 0xfffaf0);
  const chao = g.children[1]; chao.layers.enable(NO_ESPELHO);
  const redondo = (r: number, y: number, c: string) => { const o = malha(g, new THREE.CylinderGeometry(r, r + 0.02, 0.022, 72).translate(0, y, 0.15), pano({ a: c, tec: 'trico' }), false); o.layers.enable(NO_ESPELHO); };
  redondo(1.42, 0.008, 'creme'); redondo(1.24, 0.013, 'mar'); redondo(0.86, 0.018, 'creme'); redondo(0.7, 0.023, 'mar');
  // estante dos tecidos
  const est = new THREE.Group(); est.position.set(-1.72, 0, -2.32); g.add(est);
  malha(est, junta([caixa(0.09, 2.5, 0.5, [-0.78, 0, 0]), caixa(0.09, 2.5, 0.5, [0.78, 0, 0]), ...[0.1, 0.72, 1.34, 1.96, 2.48].map((y) => caixa(1.62, 0.07, 0.5, [0, y, 0], 0.025))]), MADEIRA);
  malha(est, caixa(1.56, 2.5, 0.04, [0, 0, -0.22], 0.01), ESCURA);
  const panos: Pano[] = [{ a: 'mar', b: 'branco', est: 'bolinhas' }, { a: 'amarelo' }, { a: 'pink', b: 'branco', est: 'coracoes' }, { a: 'azul', b: 'branco', est: 'listras' }, { a: 'lilas', b: 'branco', est: 'flores' }, { a: 'coral' }, { a: 'verde', b: 'creme', est: 'xadrez' }, { a: 'creme', b: 'vermelho', est: 'cerejas' }, { a: 'roxo', b: 'amarelo', est: 'estrelas' }, { a: 'ceu', b: 'branco', est: 'nuvens' }, { a: 'caramelo' }, { a: 'menta', b: 'rosa', est: 'zigue' }, { a: 'vermelho', b: 'branco', est: 'patinhas' }, { a: 'marinho', b: 'amarelo', est: 'luas' }, { a: 'bebe', b: 'pink', est: 'borboletas' }];
  panos.forEach((p, i) => {
    const [x, y] = [-0.56 + (i % 5) * 0.28, [0.31, 0.93, 1.55][(i / 5) | 0]]; const m = pano({ ...p, rep: 1.6 });
    malha(est, poe(torno([[0, 0.21], [0.03, 0.21], [0.03, 0.215], [0.1, 0.215], [0.128, 0.19], [0.13, 0.15], [0.13, -0.2]], { n: economia.leve ? 18 : 30, passo: economia.leve ? 1 : 3, ru: 2, rv: 2 }), { g: [PI / 2, 0, 0], p: [x, y, 0.06] }), m);
    malha(est, poe(tubo(Array.from({ length: 34 }, (_, k): P3 => { const a = k * 0.42; const q = 0.116 - k * 0.0027; return [cos(a) * q, sin(a) * q, 0]; }), 0.006, { n: economia.leve ? 48 : 80, l: economia.leve ? 3 : 5 }), { p: [x, y, 0.276] }), CREME, false);
    malha(est, cilindro(0.026, 0.026, 0.06, { g: [PI / 2, 0, 0], p: [x, y, 0.27] }), ESCURA, false);
  });
  (['rosa', 'menta', 'amarelo', 'ceu', 'creme'] as string[]).forEach((c, i) => malha(est, caixa(0.52 - (i % 2) * 0.03, 0.082, 0.36, [-0.42 + (i % 2) * 0.012, 2.035 + i * 0.082, 0.03], 0.035), pano({ a: c, rep: 1.4 })));
  const cesta = new THREE.Group(); malha(cesta, torno([[0, 0], [0.2, 0], [0.235, 0.05], [0.26, 0.24], [0.27, 0.26], [0.25, 0.27], [0.235, 0.24], [0.2, 0.06], [0, 0.05]], { n: 40, ru: 3, rv: 2 }), pano({ a: 'caramelo', tec: 'palha' }));
  (['pink', 'mar', 'amarelo', 'lilas'] as string[]).forEach((c, i) => { const b = novelo(c); b.position.set([-0.09, 0.1, 0.0, 0.02][i], [0.24, 0.25, 0.3, 0.22][i], [0.02, 0.05, -0.09, 0.12][i]); b.rotation.set(i, i * 2, 0); cesta.add(b); });
  cesta.position.set(0.4, 2.03, 0.02); est.add(cesta);
  // espelho de moldura dourada
  const E = 0.6, H = 2.15; const forma = new THREE.Shape(); forma.moveTo(-E, 0); forma.lineTo(-E, H - E); forma.absarc(0, H - E, E, PI, 0, true); forma.lineTo(E, 0); forma.closePath();
  const vidro = new THREE.ShapeGeometry(forma, 40); const uv = vidro.getAttribute('uv'); const ps = vidro.getAttribute('position'); for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / (2 * E) + 0.5, ps.getY(i) / H);
  const espelho = new Reflector(vidro, { textureWidth: 420, textureHeight: 760, color: 0xb9b4ae, multisample: 2 });
  espelho.position.copy(ESPELHO).setY(0.34); espelho.rotation.y = -0.3; { const e = espelho as unknown as { getReflectionCamera(c: THREE.Camera): THREE.Camera }; const dela = e.getReflectionCamera; e.getReflectionCamera = (c) => { const r = dela.call(e, c); r.layers.set(NO_ESPELHO); return r; }; } g.add(espelho);
  // não precisa refazer o reflexo em todo quadro
  const reflete = espelho.onBeforeRender; let vez = 0; espelho.onBeforeRender = function (...a) { if (vez++ % 2 === 0) reflete.apply(this, a); };
  const beira: P3[] = [[-E, 0, 0], [-E, 0.5, 0], [-E, 1, 0], ...Array.from({ length: 17 }, (_, i): P3 => { const a = PI - (i / 16) * PI; return [cos(a) * E, H - E + sin(a) * E, 0]; }), [E, 1, 0], [E, 0.5, 0], [E, 0, 0]];
  const mold = new THREE.Group(); mold.position.copy(espelho.position); mold.rotation.y = -0.3; g.add(mold);
  malha(mold, junta([tubo(beira.map(([x, y, z]): P3 => [x * 1.045, y + (y > 1.4 ? 0.02 : 0), z]), 0.062, { n: 120, l: 12 }), caixa(1.42, 0.13, 0.16, [0, -0.1, 0], 0.05), poe(chapa(F.coracao(0.13), 0.09, 0.035), { p: [0, H + 0.1, 0.02] }), ...[1, -1].map((s) => bola(0.07, { p: [s * 0.3, H - 0.02, 0.03], n: 16 })), ...[1, -1].map((s) => tubo([[s * 0.55, -0.05, 0], [s * 0.6, -0.3, 0.06]], 0.045, { n: 10 }))]), OURO);
  malha(mold, new THREE.ShapeGeometry(forma, 40).translate(0, 0, -0.03), CREME, false);
  // mesa com a máquina de costura
  const mesa = new THREE.Group(); mesa.position.set(2.15, 0, -2.05); g.add(mesa);
  malha(mesa, caixa(1.62, 0.09, 0.8, [0, 0.82, 0], 0.035), CREME);
  malha(mesa, junta([caixa(0.5, 0.8, 0.66, [0.5, 0.02, 0], 0.04), caixa(0.08, 0.82, 0.08, [-0.7, 0, 0.3]), caixa(0.08, 0.82, 0.08, [-0.7, 0, -0.3])]), MADEIRA);
  malha(mesa, junta([0.08, 0.32, 0.56].map((y) => caixa(0.42, 0.2, 0.05, [0.5, y, 0.33], 0.03))), massa('bebe', { rug: 0.5 })); malha(mesa, junta([0.18, 0.42, 0.66].map((y) => bola(0.028, { p: [0.5, y, 0.37] }))), OURO);
  const maq = maquina(); maq.position.set(-0.2, 0.91, -0.02); mesa.add(maq);
  // quadro de linhas na parede
  const q = new THREE.Group(); q.position.set(2.15, 2.35, -2.58); g.add(q);
  malha(q, junta([caixa(1.5, 0.08, 0.1, [0, 0.52, 0]), caixa(1.5, 0.08, 0.1, [0, -0.6, 0]), caixa(0.08, 1.2, 0.1, [-0.72, -0.6, 0]), caixa(0.08, 1.2, 0.1, [0.72, -0.6, 0]), caixa(1.4, 0.04, 0.16, [0, -0.02, 0.05])]), MADEIRA); malha(q, caixa(1.44, 1.14, 0.03, [0, -0.57, -0.03], 0.01), CREME);
  'pink amarelo mar roxo coral verde ceu vermelho lilas menta'.split(' ').forEach((c, i) => { const o = carretel(c, 0.075, 0.2); o.position.set(-0.52 + (i % 5) * 0.26, i < 5 ? 0.13 : -0.44, 0.09); q.add(o); });
  // bandeirinhas de retalhos
  const fio = Array.from({ length: 41 }, (_, i): P3 => { const x = -3.4 + i * 0.17; return [x, 3.36 - 0.13 * abs(sin((x * PI) / 1.7)), -2.5]; }); malha(g, tubo(fio, 0.012, { n: 160, l: 6 }), CREME, false);
  const cores: Pano[] = [{ a: 'pink', b: 'branco', est: 'bolinhas' }, { a: 'amarelo', b: 'branco', est: 'listras' }, { a: 'mar', b: 'branco', est: 'flores' }, { a: 'lilas' }, { a: 'coral', b: 'creme', est: 'xadrez' }, { a: 'ceu', b: 'branco', est: 'estrelas' }];
  for (let i = 0; i < 17; i++) { const x = -3.2 + i * 0.4; const y = 3.36 - 0.13 * abs(sin((x * PI) / 1.7)); const f = new THREE.Shape(); f.moveTo(-0.16, 0); f.lineTo(0.16, 0); f.lineTo(0, -0.34); f.closePath(); const o = malha(g, chapa(f, 0.02, 0.006).translate(x, y, -2.49), pano({ ...cores[i % 6], lado: THREE.DoubleSide }), false); (o.material as THREE.MeshStandardMaterial).map?.repeat.multiplyScalar(3); }
  g.traverse((o) => { if (o instanceof THREE.Mesh && o !== espelho) o.receiveShadow = true; });
  return { grupo: g, ceu: 0xf7dfe1, espelho };
}
