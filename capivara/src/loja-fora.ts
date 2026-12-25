import * as THREE from 'three';
import { caixa, letreiro, malha } from './atelie-lugar';
import { massa, metal, pano, type Pano } from './estampas';
import { bola, chapa, cilindro, F, junta, poe, sup, torno, tubo, v3, type P3 } from './modela';

/* A loja de roupas na rua: aqui a roupa já vem pronta, é só provar e comprar (quem faz roupa é o ateliê). */
const { PI, sin, abs } = Math;
const mat = (color: number, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });
/** Metade do molde, espelhada. */
const molde = (p: [number, number][]) => { const s = new THREE.Shape(); p.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); [...p].reverse().forEach(([a, b]) => s.lineTo(-a, b)); s.closePath(); return s; };
const BLUSA = molde([[0, -0.03], [0.07, 0], [0.13, 0], [0.25, -0.13], [0.18, -0.21], [0.13, -0.17], [0.13, -0.42]]), VESTIDO = molde([[0, -0.05], [0.05, 0], [0.11, 0], [0.12, -0.2], [0.25, -0.55]]), SAIA = molde([[0, 0], [0.12, 0], [0.2, -0.24]]);

export function lojaFora(): THREE.Group {
  const g = new THREE.Group();
  const creme = mat(0xfff5e4), base = mat(0x5f7fb0), ouro = metal('ouro', 0.3), madeira = mat(0xb87a45, 0.6);
  malha(g, caixa(2.3, 1.36, 1.3, [0, 0, 0], 0.07), mat(0x9dc3e6));
  malha(g, caixa(2.36, 0.12, 1.36, [0, 0, 0], 0.04), base);
  malha(g, junta([caixa(2.44, 0.13, 1.46, [0, 1.32, 0], 0.05), caixa(2.3, 0.1, 0.07, [0, 1.44, 0.66], 0.03), caixa(2.3, 0.1, 0.07, [0, 1.44, -0.66], 0.03), caixa(0.07, 0.1, 1.3, [1.14, 1.44, 0], 0.03), caixa(0.07, 0.1, 1.3, [-1.14, 1.44, 0], 0.03)]), creme);
  malha(g, caixa(2.22, 0.03, 1.26, [0, 1.435, 0], 0.01), mat(0x7fb0dc));
  // as duas vitrines acesas, cada uma com um manequim vestido
  const luz = new THREE.MeshStandardMaterial({ color: 0xffecc2, roughness: 0.9, emissive: 0xffd98a, emissiveIntensity: 0.22 });
  const vitrines: [number, () => void][] = [[-0.72, () => { veste(-0.72, VESTIDO, { a: 'pink', b: 'branco', est: 'bolinhas' }); }], [0.72, () => { veste(0.72, BLUSA, { a: 'amarelo', b: 'branco', est: 'listras' }); peca(SAIA, 0.72, 0.49, { a: 'azul' }); }]];
  const peca = (s: THREE.Shape, x: number, y: number, p: Pano) => { const m = malha(g, chapa(s, 0.05, 0.02), pano({ ...p, rep: 2 })); m.position.set(x, y, 0.76); m.scale.setScalar(0.92); };
  const veste = (x: number, s: THREE.Shape, p: Pano) => { malha(g, junta([bola(0.06, { p: [x, 0.92, 0.76] }), cilindro(0.028, 0.03, 0.1, { p: [x, 0.84, 0.76], n: 12 }), cilindro(0.018, 0.018, 0.3, { p: [x, 0.24, 0.76], n: 10 }), cilindro(0.1, 0.11, 0.03, { p: [x, 0.135, 0.76], n: 24 })]), madeira); peca(s, x, 0.85, p); };
  for (const [x, monta] of vitrines) {
    malha(g, caixa(0.7, 0.86, 0.04, [x, 0.12, 0.64], 0.02), luz, false);
    malha(g, junta([caixa(0.8, 0.07, 0.24, [x, 0.07, 0.74], 0.02), caixa(0.8, 0.06, 0.12, [x, 0.96, 0.7], 0.02), ...[-0.38, 0.38].map((d) => caixa(0.06, 0.9, 0.12, [x + d, 0.1, 0.7], 0.02))]), creme);
    monta();
  }
  // porta com maçaneta e coração
  malha(g, caixa(0.56, 0.98, 0.08, [0, 0, 0.65], 0.06), creme); malha(g, caixa(0.44, 0.88, 0.08, [0, 0.02, 0.67], 0.05), mat(0xe2725b, 0.55));
  malha(g, chapa(F.coracao(0.11), 0.03).translate(0, 0.62, 0.74), new THREE.MeshStandardMaterial({ color: 0xcdeffd, roughness: 0.15, metalness: 0.1 })); malha(g, bola(0.034, { p: [0.14, 0.4, 0.77] }), ouro);
  malha(g, caixa(0.7, 0.025, 0.34, [0, 0.012, 0.92], 0.01), mat(0xe2725b, 1));
  // toldo listrado
  const lona = pano({ a: 'branco', b: 'mar', est: 'risca' }); lona.map!.repeat.set(6, 1); lona.side = THREE.DoubleSide;
  malha(g, sup(90, 10, (u, v) => { const x = (u - 0.5) * 2.34; const j = Math.min(1, v / 0.72); const cai = v > 0.72 ? (v - 0.72) / 0.28 : 0; return v3(x, 1.22 - j * 0.14 - cai * (0.04 + 0.045 * abs(sin(u * PI * 10))), 0.66 + j * 0.4 + cai * 0.012); }, { ru: 1, rv: 1 }), lona);
  malha(g, caixa(1.62, 0.36, 0.09, [0, 1.24, 0.74], 0.1), mat(0xd9654f, 0.6)); const l = letreiro('ROUPAS', 1.36, 0.3, '#fff6e2'); l.position.set(0, 1.42, 0.792); g.add(l);
  // a camisetona no cabide, em cima do telhado, para ver de longe
  const alto = new THREE.Group(); alto.position.set(0, 1.62, 0.2); g.add(alto);
  malha(alto, junta([-0.42, 0.42].map((x) => cilindro(0.035, 0.04, 0.62, { p: [x, 0.12, -0.12], n: 14 }))), madeira);
  const camisa = malha(alto, poe(chapa(molde([[0, -0.09], [0.08, -0.05], [0.15, 0], [0.42, -0.14], [0.56, -0.36], [0.4, -0.47], [0.31, -0.36], [0.32, -0.88], [0, -0.9]]), 0.16, 0.05), { p: [0, 1.02, 0] }), pano({ a: 'coral', tec: 'algodao', rep: 2 }));
  camisa.rotation.x = -0.04;
  malha(alto, chapa(F.coracao(0.17), 0.05, 0.02).translate(0, 0.56, 0.1), massa('creme', { rug: 0.5 }));
  const gancho: P3[] = [[0, 0.98, 0], [0, 1.1, 0], [0.07, 1.16, 0], [0.06, 1.26, 0], [-0.03, 1.28, 0], [-0.08, 1.21, 0]];
  malha(alto, tubo(gancho, 0.022, { n: 36, l: 8 }), ouro);
  // sacolas de compras ao lado da porta
  ([[0.42, 1.0, 0.2, 'coral', 0.3], [-0.45, 0.98, 0.17, 'menta', -0.25]] as [number, number, number, string, number][]).forEach(([x, z, w, c, giro]) => {
    const s = new THREE.Group(); malha(s, caixa(w, w * 1.2, w * 0.6, [0, 0, 0], 0.015), massa(c, { rug: 0.5 }));
    malha(s, junta([1, -1].map((k) => tubo([[-w * 0.26, w * 1.16, k * w * 0.2], [-w * 0.2, w * 1.52, k * w * 0.2], [w * 0.2, w * 1.52, k * w * 0.2], [w * 0.26, w * 1.16, k * w * 0.2]], 0.01, { n: 18, l: 6 }))), creme);
    malha(s, chapa(F.coracao(w * 0.2), 0.008, 0.004).translate(0, w * 0.62, w * 0.3), creme); s.position.set(x, 0, z); s.rotation.y = giro; g.add(s);
  });
  // vasinhos nos cantos
  for (const x of [-1.24, 1.24]) { malha(g, torno([[0, 0], [0.1, 0], [0.14, 0.2], [0.15, 0.22], [0.12, 0.22], [0, 0.19]], { n: 26 }).translate(x, 0, 0.82), mat(0xe08a5a)); malha(g, junta([[0, 0.3, 0], [0.07, 0.26, 0.05], [-0.07, 0.26, 0.04], [0, 0.27, -0.07]].map(([a, b, c]) => bola(0.09, { p: [x + a, b, 0.82 + c], n: 14 }))), mat(0x5d9f45)); }
  g.scale.setScalar(1.14); const fora = new THREE.Group(); fora.add(g);
  return fora;
}
