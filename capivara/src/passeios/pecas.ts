/** Cenários e objetos da fazenda, da cachoeira, do acampamento e do labirinto. */
import * as THREE from 'three';
import { desenho } from '../cenarios';
import { Obra, tempo } from '../festas/obra';

const { sin, cos, PI } = Math;
export const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
export const semente = (i: number): number => { const v = sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };

/* ---------- fazenda ---------- */
/** O celeiro vermelho: telhado de duas quedas, portas com X e a janelinha do feno. A frente fica em z = 0. */
export const celeiro = (): THREE.Group => faz((o) => {
  const L = 1.75, H = 1.9, F = 2.6, branco = 0xfbf3e4;
  o.cor(0x9b948c, 0.95, 'pedra').cubo(L * 2 + 0.16, 0.2, F + 0.1, 0, 0, -F / 2);
  o.cor(0xc4473b, 0.9, 'madeira').cubo(L * 2, H, F, 0, 0.14, -F / 2, 0, 0, 0, 0.02);
  const s = new THREE.Shape(); s.moveTo(-L, 0); s.lineTo(L, 0); s.lineTo(L * 0.66, 0.86); s.lineTo(0, 1.32); s.lineTo(-L * 0.66, 0.86); s.closePath();
  o.forma(s, F - 0.04, 0, H + 0.12, -F + 0.03, 0, 0, 0, 1, 0.01);
  o.cor(0xa93a30, 0.95, 'madeira'); for (let i = -7; i <= 7; i++) o.cubo(0.018, H - 0.02, 0.02, i * 0.23, 0.16, 0.005, 0, 0, 0, 0.004);
  // o telhado
  o.cor(0x6c7886, 0.75);
  for (const l of [-1, 1]) { const q = (x0: number, y0: number, x1: number, y1: number): void => { const c = Math.hypot(x1 - x0, y1 - y0) + 0.12; o.em(l * (x0 + x1) / 2, H + 0.16 + (y0 + y1) / 2, -F / 2 + 0.08, () => { o.cubo(c, 0.09, F + 0.34, 0, 0, 0, 0, 0, 0, 0.03); }, 0, 1, 0, l * Math.atan2(y1 - y0, x1 - x0)); }; q(L + 0.1, -0.12, L * 0.66, 0.88); q(L * 0.68, 0.86, 0, 1.36); }
  // moldura branca, portão e janelinha
  o.cor(branco, 0.85); for (const l of [-1, 1]) o.cubo(0.12, H, 0.06, l * (L - 0.04), 0.14, 0.02); o.cubo(L * 2, 0.1, 0.06, 0, H + 0.08, 0.02);
  o.cubo(1.62, 1.46, 0.05, 0, 0.12, 0.02); for (const l of [-1, 1]) { o.cor(0xb43d33, 0.9, 'madeira').cubo(0.68, 1.3, 0.06, 0.375 * l, 0.16, 0.035, 0, 0, 0, 0.015).cor(branco, 0.85); for (const k of [-1, 1]) o.barra([0.375 * l - 0.31 * k, 0.22, 0.08], [0.375 * l + 0.31 * k, 1.4, 0.08], 0.032, 0.032, 6); o.cubo(0.68, 0.07, 0.05, 0.375 * l, 0.78, 0.06); }
  o.cubo(0.86, 0.72, 0.05, 0, H + 0.22, 0.02).cor(0x3a2620, 0.95).cubo(0.68, 0.54, 0.05, 0, H + 0.31, 0.03).cor(0xe9c25c, 1, 'palha'); for (let i = 0; i < 16; i++) o.bola(0.13, (semente(i) - 0.5) * 0.58, H + 0.36 + semente(i + 9) * 0.2, 0.06 + semente(i + 20) * 0.05, 1.3, 0.7, 0.6, 0, 0, semente(i + 4) * 3, 8);
  // o galo do vento
  o.cor(0x3c4450, 0.6).barra([0, H + 1.5, -0.5], [0, H + 1.98, -0.5], 0.018).barra([-0.24, H + 1.84, -0.5], [0.24, H + 1.84, -0.5], 0.012).bola(0.09, 0, H + 2.02, -0.5, 1.4, 0.8, 0.4).bola(0.05, 0.12, H + 2.11, -0.5, 1, 1, 0.5).tubo(0.001, 0.07, 0.2, -0.1, H + 2.02, -0.5, 0, 0, 1.0, 8);
});
/** Um pedaço de cerca de madeira. */
export const cercado = (n: number, passo = 0.62): THREE.Group => faz((o) => { o.cor(0xf5ecdc, 0.88, 'madeira'); for (let i = 0; i <= n; i++) o.cubo(0.09, 0.62, 0.07, (i - n / 2) * passo, 0, 0, 0, 0, 0, 0.02).cubo(0.12, 0.05, 0.1, (i - n / 2) * passo, 0.62, 0, 0, 0, 0, 0.02); for (const y of [0.2, 0.44]) o.cubo(n * passo, 0.075, 0.04, 0, y, 0.03, 0, 0, 0, 0.015); });
export const feno = (o: Obra, x: number, y: number, z: number, ry: number, t = 1): void => { o.em(x, y, z, () => { o.cor(0xe6bd55, 1, 'palha').tubo(0.32, 0.32, 0.6, -0.3, 0.32, 0, 0, 0, -PI / 2, 26).cor(0xd3a640, 1, 'palha'); for (const r of [0.24, 0.15, 0.06]) for (const l of [-1, 1]) o.aro(r, 0.02, 0.302 * l, 0.32, 0, 0, PI / 2, 0, PI * 2, 24); o.cor(0xc9923a, 0.9); for (const q of [-0.14, 0.14]) o.aro(0.324, 0.012, q, 0.32, 0, 0, PI / 2, 0, PI * 2, 28); }, ry, t); };
export const cocho = (cor: number): THREE.Group => faz((o) => { o.cor(0x9a6a42, 0.9, 'madeira').cubo(0.72, 0.06, 0.34, 0, 0.06, 0, 0, 0, 0, 0.02); for (const l of [-1, 1]) o.cubo(0.74, 0.2, 0.05, 0, 0.08, 0.17 * l, 0.14 * l, 0, 0, 0.02).cubo(0.05, 0.22, 0.36, 0.35 * l, 0.06, 0, 0, 0, 0, 0.02); o.cor(cor, 0.85).cubo(0.3, 0.07, 0.02, 0, 0.14, 0.215, 0.14, 0, 0, 0.02); });
export type Racao = 'capim' | 'abobora' | 'cenoura' | 'milho' | 'folha';
/** A comida de cada bicho, com uns 35 cm. */
export const racao = (r: Racao): THREE.Group => faz((o) => {
  if (r === 'capim') for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26) * 0.13; o.cor(o.um([0x6fb23f, 0x86c44e, 0x5a9a35]), 0.95).fio([[cos(a) * q * 0.5, 0, sin(a) * q * 0.5], [cos(a) * q * 0.75, 0.13, sin(a) * q * 0.75], [cos(a) * q * 1.9, 0.27 + semente(i) * 0.08, sin(a) * q * 1.9]], 0.013, 8); }
  if (r === 'capim') o.cor(0xd9a441, 0.8).aro(0.085, 0.018, 0, 0.11, 0, PI / 2);
  if (r === 'abobora') { for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; o.cor(i % 2 ? 0xf08a2c : 0xe97b1e, 0.7).bola(0.105, cos(a) * 0.075, 0.125, sin(a) * 0.075, 0.85, 1.15, 0.85, 0, 0, 0, 14); } o.cor(0x6f8f3a, 0.9).fio([[0, 0.22, 0], [0.01, 0.29, 0], [0.05, 0.33, 0.01]], 0.022, 8).bola(0.05, -0.07, 0.25, 0.03, 1.5, 0.3, 1, 0.2, 0.5, 0.3, 8); }
  if (r === 'cenoura') for (const [x, a] of [[-0.09, 0.22], [0.03, -0.05], [0.12, -0.3]]) o.em(x, 0.06, 0.02 * a, () => { o.cor(0xf58a32, 0.7).torno([[0.001, -0.02], [0.022, 0.01], [0.05, 0.17], [0.056, 0.23], [0.03, 0.255], [0.001, 0.26]], 0, 0, 0, 16).cor(0xde7420, 0.8); for (const y of [0.08, 0.14, 0.2]) o.aro(0.024 + y * 0.13, 0.004, 0, y, 0, PI / 2, 0, 0, PI * 2, 14); o.cor(0x5fa03c, 0.9); for (let i = 0; i < 4; i++) o.fio([[0, 0.25, 0], [(i - 1.5) * 0.03, 0.32, 0.01], [(i - 1.5) * 0.065, 0.38, 0]], 0.011, 6); }, 0, 1, 0, a);
  if (r === 'milho') { for (const [x, a] of [[-0.07, 0.3], [0.07, -0.24]]) o.em(x, 0.02, 0, () => { o.cor(0xf6d04a, 0.6).capsula(0.056, 0.17, 0, 0.17, 0); for (let i = 0; i < 48; i++) { const b = (i % 8) * 0.785, y = 0.06 + Math.floor(i / 8) * 0.042; o.cor(i % 3 ? 0xf9da5c : 0xeec033, 0.5).bola(0.021, cos(b) * 0.055, y, sin(b) * 0.055, 1, 0.95, 1, 0, 0, 0, 6); } o.cor(0x86b84c, 0.9); for (let i = 0; i < 4; i++) { const b = i * 1.57 + 0.5; o.bola(0.05, cos(b) * 0.05, 0.07, sin(b) * 0.05, 0.75, 1.9, 0.35, 0, -b, 0, 10); } }, 0, 1, 0, a); }
  if (r === 'folha') { for (let i = 0; i < 15; i++) { const a = i * 2.4, q = 0.035 + i * 0.008; o.cor(i > 8 ? 0x7cbc46 : 0xa5d468, 0.8).bola(0.085 + i * 0.002, cos(a) * q, 0.12 - i * 0.002, sin(a) * q, 1, 1.05, 0.26, 0.35 - i * 0.02, -a + PI / 2, 0, 12); } }
});
export const ninho = (): THREE.Group => faz((o) => { for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.17 + semente(i) * 0.05; o.cor(o.um([0xdcb25a, 0xc99a44, 0xeac977]), 1, 'palha').barra([cos(a) * r, 0.02 + semente(i + 7) * 0.1, sin(a) * r], [cos(a + 0.9) * r, 0.02 + semente(i + 3) * 0.1, sin(a + 0.9) * r], 0.014, 0.01, 5); } o.cor(0xb98a3c, 1, 'palha').tubo(0.17, 0.14, 0.03, 0, 0, 0, 0, 0, 0, 18); });
export const ovo = (cor = 0xfbeedb): THREE.Group => faz((o) => o.cor(cor, 0.5).torno([[0.001, 0], [0.05, 0.012], [0.076, 0.055], [0.07, 0.11], [0.042, 0.158], [0.001, 0.174]], 0, 0, 0, 20));
/** As duas metades da casca, em pé: a de baixo tem dentes. */
export const cascas = (): [THREE.Group, THREE.Group] => [faz((o) => { o.cor(0xfbeedb, 0.5).torno([[0.001, 0], [0.05, 0.012], [0.076, 0.055], [0.075, 0.08]], 0, 0, 0, 20); for (let i = 0; i < 9; i++) o.tubo(0.001, 0.028, 0.035, cos(i * 0.698) * 0.066, 0.075, sin(i * 0.698) * 0.066, 0, 0, 0, 5); }), faz((o) => o.cor(0xfbeedb, 0.5).torno([[0.074, 0], [0.066, 0.03], [0.042, 0.078], [0.001, 0.094]], 0, 0, 0, 20))];
export const pintinho = (): THREE.Group => faz((o) => { o.cor(0xffdc5c, 0.98).bola(0.085, 0, 0.09, 0, 1, 0.95, 1.05, 0, 0, 0, 18).bola(0.066, 0, 0.185, 0.03, 1, 1, 1, 0, 0, 0, 18); for (const l of [-1, 1]) o.cor(0xf5c93e, 0.98).bola(0.045, 0.078 * l, 0.095, -0.005, 0.4, 0.8, 1.2, 0, 0, 0, 10).cor(0x241c1a, 0.15).bola(0.012, 0.027 * l, 0.197, 0.086, 1, 1.1, 0.6, 0, 0, 0, 8).cor(0xf0963c, 0.6).bola(0.024, 0.032 * l, 0.012, 0.03, 1, 0.4, 1.5, 0, 0, 0, 8); o.cor(0xf0963c, 0.5).tubo(0.001, 0.018, 0.04, 0, 0.175, 0.086, PI / 2, 0, 0, 8); });
/** Balde de lata; o leite sobe com `userData.leite`. */
export function baldeLeite(): { g: THREE.Group; leite: THREE.Mesh } {
  const g = faz((o) => { o.cor(0xb9c3cc, 0.35).torno([[0.15, 0], [0.16, 0.02], [0.215, 0.3], [0.225, 0.305], [0.2, 0.3], [0.14, 0.025], [0.001, 0.025]], 0, 0, 0, 26).cor(0x98a4ae, 0.4).aro(0.187, 0.008, 0, 0.16, 0, PI / 2); }), leite = new THREE.Mesh(new THREE.CircleGeometry(1, 26).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0xfffdf6, roughness: 0.4 })); leite.position.y = 0.04; leite.scale.setScalar(0.14); leite.visible = false; g.add(leite); return { g, leite };
}

/* ---------- cachoeira ---------- */
const RUIDO = `float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float r(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }`;
/** O lago redondo: `limpo` vai de 0 (água turva) a 1 (azul clarinho). */
export function lago(raio: number, chato: number): { o: THREE.Mesh; limpo: { value: number } } {
  const u = { uT: tempo, limpo: { value: 0 }, raio: { value: raio } };
  const o = new THREE.Mesh(new THREE.CircleGeometry(raio, 64).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT, limpo, raio; varying vec2 vP; ${RUIDO}
      void main() { float d = length(vP) / raio, a = atan(vP.y, vP.x); float n = r(vP * vec2(2.2, 3.6) + vec2(uT * .2, uT * .32)) * .6 + r(vP * vec2(5., 8.) - uT * .35) * .4;
        vec3 suja = mix(vec3(.21, .27, .13), vec3(.36, .4, .2), n), boa = mix(vec3(.02, .3, .47), vec3(.12, .62, .74), smoothstep(.25, .85, n + d * .25));
        vec3 c = mix(suja, boa, limpo); c = mix(c, vec3(1.), smoothstep(.76, .82, n) * mix(.12, .55, limpo));
        c = mix(c, mix(vec3(.6, .62, .45), vec3(.93, .99, 1.), limpo), smoothstep(.93, .96, d + .012 * sin(a * 11. + uT * 1.3)) * .75);
        gl_FragColor = vec4(c, 1. - smoothstep(.985, 1., d));
        #include <colorspace_fragment>
      }`,
  }));
  o.scale.z = chato; o.renderOrder = 1; return { o, limpo: u.limpo };
}
/** O pano d'água da cachoeira. */
export function queda(larga: number, alta: number): THREE.Mesh {
  const g = new THREE.PlaneGeometry(larga, alta, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, cos((p.getX(i) / larga) * PI) * 0.16 + (0.5 - p.getY(i) / alta) * 0.22);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uT: tempo }, transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec2 vU; ${RUIDO}
      void main() { float n = r(vec2(vU.x * 17., vU.y * 2.6 + uT * 2.1)) * .6 + r(vec2(vU.x * 36., vU.y * 5. + uT * 3.3)) * .4, e = min(vU.x, 1. - vU.x) + .035 * r(vec2(vU.y * 9. + uT * 3., vU.x * 2.));
        vec3 c = mix(vec3(.3, .68, .86), vec3(.97, 1., 1.), smoothstep(.34, .72, n + (1. - vU.y) * .16 + smoothstep(.9, 1., vU.y) * .3));
        gl_FragColor = vec4(c, smoothstep(.015, .07, e) * .97);
        #include <colorspace_fragment>
      }` }));
  return o;
}
/** O paredão de pedra com degraus dos dois lados da queda. */
export const paredao = (): THREE.Group => faz((o) => {
  const pedra = (x: number, y: number, z: number, w: number, h: number, d: number, i: number): void => { o.cor(o.um([0x8d8a86, 0x9a9690, 0x7f7d7c, 0xa39d94]), 0.98, 'pedra').bola(0.5, x, y + h / 2, z, w, h, d, 0, semente(i) * 0.8 - 0.4, (semente(i + 5) - 0.5) * 0.16, 14); };
  for (let i = 0; i < 9; i++) for (const l of [-1, 1]) { const y = i * 0.42, w = 1.5 + semente(i + l * 3) * 0.7; pedra(l * (1.05 + semente(i * 3 + l) * 0.24 + w * 0.12), y - 0.2, -0.3 - i * 0.05, w, 0.95, 1.2, i * 2 + l); if (i < 6) pedra(l * (2.25 + semente(i + 40) * 0.5), y - 0.25, -0.55 - i * 0.06, 1.6, 1.0, 1.2, i * 5 + l); if (i < 4) pedra(l * (3.4 + semente(i + 60) * 0.5), y - 0.25, -0.9, 1.7, 1.0, 1.2, i * 7 + l); }
  for (let i = 0; i < 6; i++) pedra(-0.55 + i * 0.22, 0.2 + i * 0.6, -0.85, 1.6, 1.1, 0.8, i + 80); pedra(0, 3.45, -0.75, 2.3, 0.55, 1.1, 99);
  // mato no topo e nos degraus
  for (let i = 0; i < 46; i++) { const l = i % 2 ? 1 : -1, y = 0.55 + semente(i) * 3.2, x = l * (0.8 + semente(i + 7) * (y > 2.4 ? 0.9 : 2.2)); o.cor(o.um([0x5f9a3f, 0x7bb550, 0x4f8a36, 0x8cc25c]), 0.95).bola(0.13 + semente(i + 9) * 0.1, x, y, 0.22 - y * 0.06, 1.2, 0.8, 0.9, 0, 0, 0, 9); if (i % 5 === 0) o.cor(o.um([0xf9b8c8, 0xffe08a, 0xffffff]), 0.8).bola(0.045, x + 0.08, y + 0.1, 0.34 - y * 0.06, 1, 1, 1, 0, 0, 0, 8); }
});
export const vitoriaRegia = (r: number, flor = false): THREE.Group => faz((o) => { o.cor(0x6fae4a, 0.6).tubo(r, r * 0.95, 0.025, 0, 0, 0, 0, 0, 0, 26).cor(0x8cc562, 0.6); for (let i = 0; i < 8; i++) { const a = i * 0.785; o.barra([0, 0.027, 0], [cos(a) * r * 0.9, 0.027, sin(a) * r * 0.9], 0.008, 0.004, 5); } if (flor) for (const [n, q, y, c] of [[7, 0.075, 0.05, 0xf6c3d6], [5, 0.045, 0.075, 0xfde6ee]]) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + n; o.cor(c, 0.6).bola(0.045, cos(a) * q, y, sin(a) * q, 0.6, 1.2, 0.35, 0.5, -a + PI / 2, 0, 10); } });
export type Lixo = 'garrafa' | 'sacola' | 'copo' | 'jornal' | 'caixa' | 'lata' | 'tampa';
export const LIXOS: Record<Lixo, 0 | 1 | 2> = { garrafa: 0, sacola: 0, copo: 0, jornal: 1, caixa: 1, lata: 2, tampa: 2 };
export const LIXEIRAS: [nome: string, cor: number][] = [['Plástico', 0xe5453c], ['Papel', 0x3b86dc], ['Metal', 0xf5c52e]];
export const lixo = (t: Lixo): THREE.Group => faz((o) => {
  if (t === 'garrafa') o.em(0, 0.07, 0, () => { o.cor(0x8fd0e8, 0.25).torno([[0.001, 0], [0.075, 0.01], [0.08, 0.05], [0.072, 0.12], [0.08, 0.19], [0.055, 0.26], [0.026, 0.3], [0.026, 0.33]], 0, -0.17, 0, 18).cor(0xe5453c, 0.5).tubo(0.034, 0.034, 0.045, 0, 0.155, 0, 0, 0, 0, 12).cor(0xffffff, 0.7).tubo(0.081, 0.081, 0.07, 0, -0.08, 0, 0, 0, 0, 18); }, 0.3, 1, 0, -1.35);
  if (t === 'copo') o.em(0, 0.07, 0, () => o.cor(0xf5f7f8, 0.5).torno([[0.055, 0], [0.085, 0.2], [0.095, 0.205], [0.08, 0.195], [0.05, 0.01], [0.001, 0.01]], 0, -0.1, 0, 18).cor(0xf07a9a, 0.5).tubo(0.075, 0.068, 0.05, 0, -0.03, 0, 0, 0, 0, 18).barra([0.02, -0.08, 0], [0.07, 0.24, 0.02], 0.011), 0.4, 1.1, 0, -1.2);
  if (t === 'sacola') { o.cor(0xf3f5f7, 0.6, 'pano').bola(0.15, 0, 0.1, 0, 1, 0.72, 0.8, 0, 0, 0, 14).bola(0.08, 0.08, 0.13, 0.04, 1, 0.8, 0.8, 0, 0, 0, 10); for (const l of [-1, 1]) o.fio([[0.07 * l - 0.04, 0.16, 0], [0.07 * l, 0.27, 0.01], [0.07 * l + 0.04, 0.16, 0]], 0.016, 12); o.cor(0x57b27a, 0.7).bola(0.045, 0, 0.11, 0.115, 1, 1, 0.3); }
  if (t === 'jornal') { o.cor(0xf2ecdc, 0.95).cubo(0.34, 0.035, 0.24, 0, 0.03, 0, 0, 0.2, 0.05, 0.01).cor(0x6c6a66, 0.95).cubo(0.24, 0.008, 0.035, 0, 0.068, -0.07, 0, 0.2, 0.05, 0.002); for (let i = 0; i < 4; i++) o.cubo(0.11, 0.008, 0.012, -0.07, 0.066, -0.02 + i * 0.03, 0, 0.2, 0.05, 0.002); o.cor(0x9fc4d8, 0.95).cubo(0.1, 0.008, 0.09, 0.075, 0.074, 0.025, 0, 0.2, 0.05, 0.002); }
  if (t === 'caixa') o.cor(0xc99a62, 0.95).cubo(0.26, 0.18, 0.2, 0, 0.02, 0, 0, 0.4, 0, 0.01).cor(0xb58549, 0.95).cubo(0.27, 0.015, 0.045, 0, 0.2, 0, 0, 0.4, 0, 0.004).cor(0xc99a62, 0.95).cubo(0.12, 0.012, 0.19, 0.17, 0.21, -0.07, 0, 0.4, 0.7, 0.004);
  if (t === 'lata') o.em(0, 0.07, 0, () => o.cor(0x4fae6b, 0.35).tubo(0.07, 0.07, 0.18, 0, -0.09, 0, 0, 0, 0, 20).cor(0xd3dadf, 0.25).tubo(0.058, 0.07, 0.02, 0, 0.09, 0, 0, 0, 0, 20).tubo(0.07, 0.058, 0.02, 0, -0.11, 0, 0, 0, 0, 20).cor(0xffffff, 0.4).bola(0.035, 0, 0, 0.058, 1, 1, 0.4), 0.5, 1.1, 0, -1.25);
  if (t === 'tampa') o.cor(0xc9d1d7, 0.28).tubo(0.12, 0.13, 0.03, 0, 0.03, 0, 0.12, 0, 0, 24).aro(0.13, 0.012, 0, 0.035, 0, PI / 2 + 0.12).cor(0xaab4bc, 0.3).bola(0.03, 0, 0.075, 0, 1, 0.6, 1);
});
/** Lixeira com a boca aberta e o desenho do que entra nela. */
export const lixeira = (cor: number, qual: 0 | 1 | 2 | 3): THREE.Group => faz((o) => {
  o.cor(cor, 0.6).torno([[0.17, 0], [0.18, 0.01], [0.225, 0.46], [0.245, 0.465], [0.245, 0.5], [0.2, 0.5], [0.16, 0.04], [0.001, 0.04]], 0, 0, 0, 28).cor(0xfffdf6, 0.7);
  const f = (fz: () => void): void => { o.em(0, 0.26, 0.2, fz, 0, 1, -0.1); }; f(() => { o.bola(0.115, 0, 0, 0, 1, 1, 0.12, 0, 0, 0, 22).cor(cor, 0.6); if (qual === 0) o.tubo(0.035, 0.035, 0.09, 0, -0.07, 0.012, 0, 0, 0, 10).tubo(0.014, 0.034, 0.03, 0, 0.02, 0.012, 0, 0, 0, 10).tubo(0.016, 0.016, 0.025, 0, 0.05, 0.012, 0, 0, 0, 8); if (qual === 1) o.cubo(0.1, 0.12, 0.02, 0, -0.06, 0.012, 0, 0, 0, 0.005).cor(0xfffdf6, 0.7).cubo(0.065, 0.012, 0.012, 0, 0.02, 0.024).cubo(0.065, 0.012, 0.012, 0, -0.01, 0.024).cubo(0.065, 0.012, 0.012, 0, -0.04, 0.024); if (qual === 2) o.tubo(0.04, 0.04, 0.105, 0, -0.053, 0.008, 0, 0, 0, 14).cor(0xfffdf6, 0.7).cubo(0.085, 0.025, 0.012, 0, -0.012, 0.045); if (qual === 3) for (let i = 0; i < 3; i++) o.aro(0.055, 0.014, 0, 0, 0.018, 0, 0, i * 2.09, 1.5, 12); });
});
export const peixinho = (cor: number, claro: number): THREE.Group => faz((o) => { o.cor(cor, 0.5).bola(0.11, 0, 0, 0, 0.55, 0.8, 1.35, 0, 0, 0, 16).cor(claro, 0.5).bola(0.08, 0, -0.02, 0.03, 0.62, 0.8, 1.35, 0, 0, 0, 12).cor(cor, 0.5); for (const l of [-1, 1]) o.bola(0.05, 0, 0.032 * l, -0.18, 0.25, 1.1, 0.9, 0.6 * l, 0, 0, 10).cor(0x241c1a, 0.15).bola(0.015, 0.05 * l, 0.018, 0.09, 0.6, 1, 1, 0, 0, 0, 8).cor(cor, 0.5); o.bola(0.045, 0, 0.09, -0.02, 0.2, 0.8, 1.3); });

/* ---------- acampamento ---------- */
export const barraca = (cor: number, faixa: number): THREE.Group => faz((o) => {
  const H = 1.25, L = 0.95, F = 1.7; for (const l of [-1, 1]) { const c = Math.hypot(H, L); o.em(l * L / 2, H / 2, -F / 2, () => { o.cor(cor, 0.95, 'pano').cubo(0.04, c, F, 0, -c / 2, 0, 0, 0, 0, 0.015).cor(faixa, 0.95, 'pano').cubo(0.046, 0.14, F + 0.01, 0, -c / 2 + 0.1, 0, 0, 0, 0, 0.015); }, 0, 1, 0, l * Math.atan2(L, H)); }
  const s = new THREE.Shape(); s.moveTo(-L, 0); s.lineTo(L, 0); s.lineTo(0, H); s.closePath(); o.cor(0x3a2c44, 0.98).forma(s, 0.02, 0, 0, -0.32, 0, 0, 0, 1, 0);
  for (const l of [-1, 1]) { const p = new THREE.Shape(); p.moveTo(l * L, 0); p.quadraticCurveTo(l * L * 0.62, H * 0.2, l * L * 0.6, H * 0.36); p.lineTo(0, H); p.closePath(); o.cor(faixa, 0.95, 'pano').forma(p, 0.025, 0, 0, 0, 0, 0, 0, 1, 0.004).cor(0xf0e4cc, 0.9).barra([l * 0.02, H + 0.12, 0.04], [l * L * 1.04, 0, 0.04], 0.026, 0.03, 8); }
  o.cor(0xffe2a0, 0.9, 'liso', 0.9).bola(0.07, 0, H * 0.62, -0.24).halo(0, H * 0.62, -0.1, 0xffc878, 1.5, 0, 0.4);
});
export const toco = (r = 0.24, h = 0.32): THREE.Group => faz((o) => { o.cor(0x7a5436, 0.95, 'madeira').tubo(r, r * 1.08, h, 0, 0, 0, 0, 0, 0, 20).cor(0xd9b07c, 0.9).tubo(r * 0.93, r * 0.93, 0.012, 0, h, 0, 0, 0, 0, 20).cor(0xb98a58, 0.9); for (const q of [0.3, 0.6]) o.aro(r * q, 0.006, 0, h + 0.013, 0, PI / 2, 0, 0, PI * 2, 18); });
export const lenha = (): THREE.Group => faz((o) => { o.cor(0x8a5c38, 0.95, 'madeira').barra([-0.27, 0.07, 0], [0.27, 0.07, 0], 0.068, 0.062, 12).cor(0xe0b885, 0.9); for (const l of [-1, 1]) o.tubo(0.058, 0.058, 0.01, 0.27 * l, 0.07, 0, 0, 0, -PI / 2 * l, 12); o.cor(0x8a5c38, 0.95, 'madeira').barra([0.08, 0.1, 0.02], [0.14, 0.2, 0.05], 0.026, 0.02, 8); });
/** Roda de pedras e, à parte, a chama. */
export const rodaDePedra = (): THREE.Group => faz((o) => { o.cor(0x4a3a30, 1).tubo(0.36, 0.38, 0.02, 0, 0, 0, 0, 0, 0, 22); for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2; o.cor(0x9b948c, 0.95, 'pedra').varia(0.12).bola(0.1, cos(a) * 0.42, 0.05, sin(a) * 0.42, 1.15, 0.85, 1, 0, a, 0, 10); } });
export const chama = (): THREE.Group => faz((o) => { const c = (x: number, z: number, r: number, h: number, cor: number, luz: number): void => { o.cor(cor, 0.6, 'liso', luz, 0, 1.3).torno([[0.001, 0], [r * 0.7, h * 0.06], [r, h * 0.24], [r * 0.82, h * 0.45], [r * 0.4, h * 0.72], [r * 0.12, h * 0.92], [0.001, h]], x, 0, z, 14); }; c(0, 0, 0.2, 0.74, 0xf0661f, 0.85); c(-0.12, 0.04, 0.12, 0.48, 0xf27a24, 0.85); c(0.12, 0.03, 0.12, 0.52, 0xf27a24, 0.85); c(0.02, 0.12, 0.13, 0.46, 0xffb02e, 1); c(-0.04, 0.17, 0.075, 0.3, 0xffd968, 1.1); o.halo(0, 0.44, 0.2, 0xffa24a, 1.05, 0.21, 0.5); });
/** Um clarão no chão (o do fogo, o do sol nascendo). */
export const clarao = (raio: number, cor: string, forca = 0.6): THREE.Mesh => { const m = new THREE.Mesh(new THREE.PlaneGeometry(raio * 2, raio * 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: desenho(128, 128, 1, 1, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, cor); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), transparent: true, opacity: forca, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.y = 0.018; m.renderOrder = 1; return m; };
/** O espeto com o doce na ponta: a cor vai de branco a dourado e a queimado. */
export function espeto(): { g: THREE.Group; doce: THREE.MeshStandardMaterial; tudo: THREE.Mesh } {
  const g = faz((o) => o.cor(0x9a6d42, 0.9, 'madeira').barra([0, 0, 0], [0, 0, 1.15], 0.014, 0.011, 7)), doce = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.8 }), tudo = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.06, 6, 18).rotateX(PI / 2), doce); tudo.position.z = 1.08; tudo.castShadow = true; g.add(tudo); return { g, doce, tudo };
}

/* ---------- labirinto ---------- */
/** Cerca viva: caixa de folhas com o topo fofo e umas florzinhas. */
export function cercaViva(o: Obra, x: number, z: number, w: number, d: number, i: number, alto = 0.4): void {
  o.cor(0x4f8f38, 0.96).cubo(w, alto, d, x, 0, z, 0, 0, 0, 0.05); const n = Math.max(1, Math.round(Math.max(w, d) / 0.17));
  for (let k = 0; k < n; k++) { const q = (k + 0.5) / n - 0.5, r = Math.min(w, d) * (0.52 + semente(i * 9 + k) * 0.12); o.cor([0x6fb04a, 0x5da03f, 0x82c058, 0x64a845][Math.floor(semente(i * 7 + k) * 4)], 0.96).bola(r, x + (w > d ? q * w : 0), alto, z + (w > d ? 0 : q * d), 1.05, 0.62, 1.05, 0, 0, 0, 9); }
  if (semente(i + 0.5) > 0.55) o.cor([0xfff2f5, 0xf9b8c8, 0xffe08a][i % 3], 0.8).bola(0.034, x + (semente(i) - 0.5) * w * 0.6, alto + Math.min(w, d) * 0.3, z + (semente(i + 3) - 0.5) * d * 0.6, 1, 0.8, 1, 0, 0, 0, 8);
}
export const chaoDeAreia = (w: number, d: number): THREE.Mesh => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: desenho(256, 256, 2, 3, (c) => { c.fillStyle = '#ecd2a0'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { c.fillStyle = ['#e2c48c', '#f4dfb6', '#dcbb82'][i % 3]; c.beginPath(); c.ellipse(semente(i + 31) * 256, semente(i + 71) * 256, 2 + semente(i) * 6, 2 + semente(i) * 4, 0, 0, 7); c.fill(); } }), roughness: 1 })); m.position.y = 0.012; m.receiveShadow = true; return m; };
export const estrelaDourada = (t = 0.2): THREE.Group => faz((o) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5, r = i % 2 ? t * 0.5 : t; if (i) s.lineTo(cos(a) * r, sin(a) * r); else s.moveTo(cos(a) * r, sin(a) * r); } s.closePath(); o.cor(0xffcf3e, 0.4, 'liso', 0.35).forma(s, t * 0.22, 0, 0, -t * 0.11, 0, 0, 0, 1, t * 0.09).halo(0, 0, 0.05, 0xffe08a, t * 5, 0.3, 0.35); });
