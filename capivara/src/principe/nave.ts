/** A nave do Leleco e o portal do multiverso por onde ela chega. Tudo desenhado aqui: casco redondo, cabine de vidro que abre, porta que vira rampa e três pezinhos de mola. */
import * as THREE from 'three';
import { Obra, tempo } from '../festas/obra';
import type { Palco } from '../palco';

const { sin, cos, PI, max, min, sqrt, hypot } = Math;
const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const liso = (a: number, b: number, x: number): number => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/* ---------- o casco ---------- */
const PERFIL: [number, number][] = [[0.001, 0.2], [0.62, 0.205], [1.02, 0.265], [1.3, 0.42], [1.46, 0.68], [1.5, 0.95], [1.47, 1.2], [1.33, 1.45], [1.08, 1.64], [0.82, 1.76], [0.73, 1.8]];
const CURVA = new THREE.CatmullRomCurve3(PERFIL.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal').getPoints(160);
/** O raio do casco em cada altura. */
const raio = (y: number): number => { let i = 1; while (i < CURVA.length - 1 && CURVA[i].y < y) i++; const [a, b] = [CURVA[i - 1], CURVA[i]]; return a.x + (b.x - a.x) * min(1, max(0, (y - a.y) / max(1e-5, b.y - a.y))); };
/** A porta: chão, meia largura e onde o arco começa. */
const CHAO = 0.42, MEIA = 0.5, ARCO = 0.94, TOPO = ARCO + MEIA;
const vao = (y: number): number => (y < CHAO - 1e-4 || y >= TOPO ? 0 : y <= ARCO ? MEIA : sqrt(max(0, MEIA * MEIA - (y - ARCO) ** 2)));
const LILAS = new THREE.Color(0xa795d6), CREME = new THREE.Color(0xf8ead4), CLARO = new THREE.Color(0xbcaae6);
const naPele = (x: number, y: number, fora = 0): number => sqrt(max(0, (raio(y) + fora) ** 2 - x * x));

function malha(pos: number[], ind: number[], cor?: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (cor) g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(ind); g.computeVertexNormals(); return g;
}
function casco(): THREE.BufferGeometry {
  // alturas: todas as da curva, mais uma dupla em cada troca de cor e na soleira, para a linha sair limpa
  const TROCA = [0.5, 1.46], ys = CURVA.map((v) => v.y).filter((y) => Math.abs(y - CHAO) > 0.006 && TROCA.every((q) => Math.abs(y - q) > 0.006));
  const l: [y: number, abre: number, cor: THREE.Color][] = [...ys.map((y) => [y, vao(y), y < TROCA[0] ? LILAS : y < TROCA[1] ? CREME : CLARO] as [number, number, THREE.Color]), [CHAO - 1e-5, 0, LILAS], [CHAO, MEIA, LILAS], [TROCA[0] - 1e-5, MEIA, LILAS], [TROCA[0], MEIA, CREME], [TROCA[1] - 1e-5, 0, CREME], [TROCA[1], 0, CLARO], [TOPO, 0, CREME]];
  l.sort((a, b) => a[0] - b[0]);
  const N = 84, pos: number[] = [], cor: number[] = [], ind: number[] = [];
  l.forEach(([y, w, c]) => { const r = raio(y), g = w ? Math.asin(min(1, w / r)) : 0; for (let i = 0; i <= N; i++) { const a = g + (i / N) * (PI * 2 - 2 * g); pos.push(sin(a) * r, y, cos(a) * r); cor.push(c.r, c.g, c.b); } });
  for (let j = 0; j < l.length - 1; j++) { if (l[j + 1][0] - l[j][0] < 1e-4) continue; for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = malha(pos, ind, cor), n = g.attributes.normal;
  // a emenda da frente (acima e abaixo da porta) some: as duas pontas ficam com a mesma direção
  for (let j = 0; j < l.length; j++) if (!l[j][1]) { const a = j * (N + 1), b = a + N, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
/** O contorno da porta, de um pé ao outro do arco. */
const contorno = (n: number): [number, number][] => Array.from({ length: n + 1 }, (_, i): [number, number] => {
  const k = (i / n) * 2 - 1, reto = ARCO - CHAO, curva = MEIA * PI * 0.5, s = Math.abs(k) * (reto + curva), l = Math.sign(k) || 1;
  return s > curva ? [MEIA * l, ARCO - (s - curva)] : [sin(s / MEIA) * MEIA * l, ARCO + cos(s / MEIA) * MEIA];
});
const FUNDO = 0.1;
/** O corredor de dentro: paredes em arco, piso e o fundo que brilha quentinho. */
function corredor(): THREE.Group {
  const g = new THREE.Group(), C = contorno(40), M = 8, pos: number[] = [], ind: number[] = [], cor: number[] = [], perto = new THREE.Color(0xe9c39a), longe = new THREE.Color(0xffe3a8), w = new THREE.Color();
  C.forEach(([x, y]) => { for (let j = 0; j <= M; j++) { const k = j / M; pos.push(x, y, FUNDO + (naPele(x, y) - FUNDO) * k); w.lerpColors(longe, perto, k); cor.push(w.r, w.g, w.b); } });
  for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  const quente = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffc98a, emissiveIntensity: 0.32 });
  const parede = new THREE.Mesh(malha(pos, ind, cor), quente);
  const piso: number[] = [], pc: number[] = [], pi: number[] = [];
  for (let i = 0; i <= 12; i++) { const x = -MEIA + (i / 12) * MEIA * 2; for (const k of [0, 1]) { piso.push(x, CHAO, k ? naPele(x, CHAO) : FUNDO); w.lerpColors(longe, perto, k); pc.push(w.r, w.g, w.b); } }
  for (let i = 0; i < 12; i++) { const a = i * 2; pi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const fundo = new THREE.Shape(); C.forEach(([x, y], i) => (i ? fundo.lineTo(x, y) : fundo.moveTo(x, y))); fundo.closePath();
  const luz = new THREE.Mesh(new THREE.ShapeGeometry(fundo, 1), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; void main(){ float d = length((v - vec2(0., .86)) / vec2(.62, .66)); gl_FragColor = vec4(mix(vec3(1., .93, .74), vec3(.93, .66, .42), smoothstep(0., 1.05, d)), 1.); }', side: THREE.DoubleSide }));
  luz.position.z = FUNDO + 0.002;
  g.add(parede, new THREE.Mesh(malha(piso, pi, pc), quente), luz);
  g.traverse((o) => { o.castShadow = false; });
  return g;
}
/** A porta fechada é um pedaço do casco; aberta, o lado de dentro é a rampa. */
function folha(): THREE.Group {
  const g = new THREE.Group(), H = 26, N = 16, FORA = 0.004, pos: number[] = [], cor: number[] = [], ind: number[] = [], z0 = raio(CHAO);
  for (let j = 0; j <= H; j++) { const y = CHAO + 0.012 + ((TOPO - 0.016 - CHAO - 0.012) * j) / H, w = max(0.001, vao(y) - 0.012), c = y < 0.5 ? LILAS : CREME; for (let i = 0; i <= N; i++) { const x = -w + (i / N) * w * 2; pos.push(x, y - CHAO, naPele(x, y, FORA) - z0); cor.push(c.r, c.g, c.b); } }
  for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  const pele = new THREE.Mesh(malha(pos, ind, cor), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, side: THREE.DoubleSide }));
  // por dentro: tapete coral com frisos, reto, encostado nas duas pontas da porta
  const dz = naPele(0, TOPO - 0.05) - z0, comprido = hypot(TOPO - 0.05 - CHAO, dz), deita = Math.atan2(dz, TOPO - 0.05 - CHAO);
  const rampa = faz((o) => {
    const s = new THREE.Shape(), m = MEIA - 0.06, reto = comprido - m; s.moveTo(-m, 0.02); s.lineTo(-m, reto); s.absarc(0, reto, m, PI, 0, true); s.lineTo(m, 0.02); s.closePath();
    o.cor(0xe9cfa8, 0.8).forma(s, 0.03, 0, 0, -0.035, 0, 0, 0, 1, 0.008, 18).cor(0xe79a88, 0.95, 'pano').forma(s, 0.012, 0, 0.055, -0.058, 0, 0, 0, 0.88, 0.006, 18);
    for (let i = 0; i < 6; i++) { const y = 0.13 + i * 0.13, w = (y > reto ? sqrt(max(0, m * m - (y - reto) ** 2)) : m) * 0.8; o.cor(0xf6d9b4, 0.9).capsula(0.011, w * 1.7, 0, y, -0.068, 0, 0, PI / 2); }
  });
  rampa.rotation.x = deita; g.add(pele, rampa);
  // a estrela do Leleco do lado de fora
  const y = 1.0; g.add(faz((o) => { const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.085 : 0.175, a = PI / 2 + (i * PI) / 5; i ? e.lineTo(cos(a) * r, sin(a) * r) : e.moveTo(cos(a) * r, sin(a) * r); } e.closePath(); o.cor(0xe9b955, 0.32).forma(e, 0.02, 0, y - CHAO, naPele(0, y) - z0 + 0.03, -0.02, 0, 0, 1, 0.014, 6); }));
  return g;
}

/* ---------- a nave ---------- */
/** Onde a rampa acaba, medindo do meio da nave. */
const PONTA_Y = 0.035, COMPRIDA = hypot(TOPO - 0.05 - CHAO, naPele(0, TOPO - 0.05) - raio(CHAO)), DESCE = Math.asin((CHAO - PONTA_Y) / COMPRIDA);
const ABRE = PI / 2 - Math.atan2(naPele(0, TOPO - 0.05) - raio(CHAO), TOPO - 0.05 - CHAO) + DESCE;
/** Tamanho dela no palco: o Príncipe passa de pé pela porta, sem encostar no arco. */
export const TAM_NAVE = 1.25;
export const RAMPA = { de: raio(CHAO), ate: raio(CHAO) + cos(DESCE) * COMPRIDA };
/** Onde ficam os pés do Leleco, dentro da cabine. */
export const CABINE = 1.46;

export class Nave {
  readonly g = new THREE.Group(); readonly corpo = new THREE.Group(); readonly cabine = new THREE.Group();
  private porta = new THREE.Group(); private vidro = new THREE.Group(); private pes: THREE.Group[] = []; private sombra: THREE.Mesh; private facho: THREE.Mesh;
  /** 0 fechada, 1 aberta. */ abrePorta = 0; abreVidro = 0;
  /** Pés: 0 recolhidos, 1 esticados. */ pouso = 0;
  /** Quanto o corpo desceu na mola. */ private mola = 0; private vel = 0; private t = 0;
  /** Flutua no ar (1) ou está parada no chão (0). */ flutua = 1;
  constructor() {
    this.g.name = 'nave-leleco';
    const pintura = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0, side: THREE.DoubleSide });
    const c = new THREE.Mesh(casco(), pintura); c.castShadow = c.receiveShadow = true;
    const OURO = 0xe3b25a, arco = contorno(44).map(([x, y]): [number, number, number] => [x, y, naPele(x, y) + 0.012]);
    const enfeite = faz((o) => {
      // debruns, a moldura da porta e a soleira
      o.cor(0xe58f7c, 0.45).aro(raio(1.46) + 0.004, 0.03, 0, 1.46, 0, PI / 2, 0, 0, PI * 2, 64);
      o.cor(OURO, 0.32).aro(0.745, 0.05, 0, 1.805, 0, PI / 2, 0, 0, PI * 2, 48).fio(arco, 0.032, 90);
      o.fio(Array.from({ length: 9 }, (_, i): [number, number, number] => { const x = -MEIA + (i / 8) * MEIA * 2; return [x, CHAO - 0.005, naPele(x, CHAO) + 0.012]; }), 0.032, 20);
      // janelinhas redondas
      for (const a of [1.02, -1.02, 2.2, -2.2]) { const r = raio(0.98); o.em(sin(a) * r, 0.98, cos(a) * r, () => { o.cor(OURO, 0.32).aro(0.19, 0.034, 0, 0, 0.0, 0, 0, 0, PI * 2, 30).cor(0x8fcbe0, 0.12, 'liso', 0.16).bola(0.185, 0, 0, -0.02, 1, 1, 0.3, 0, 0, 0, 20).cor(0xffffff, 0.3, 'liso', 0.5).bola(0.035, -0.06, 0.07, 0.03, 1.5, 0.8, 0.3, 0, 0, 0.6, 8); }, a); }
      // luzinhas que piscam no ombro da nave
      for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 + 0.196, y = 1.6, r = raio(y); o.cor([0xffd98a, 0xf7a99a, 0xa9e0dc, 0xfff3dc][i % 4], 0.4, 'liso', 0.55, 0.06 + (i % 4) * 0.25).bola(0.05, sin(a) * r, y + 0.006, cos(a) * r, 1, 0.8, 1, 0, 0, 0, 12); }
      // asinhas gordinhas dos lados e atrás
      for (const a of [PI * 0.5, -PI * 0.5, PI]) o.em(sin(a) * 1.44, 0.86, cos(a) * 1.44, () => { o.cor(0xe58f7c, 0.45).bola(0.3, 0, 0.02, 0.1, 0.3, 0.95, 1, 0.5, 0, 0, 18).cor(0xf6c5b4, 0.5).bola(0.1, 0, 0.2, 0.34, 0.62, 0.9, 0.9, 0, 0, 0, 12); }, a);
      // antenas de mola com estrela
      for (const l of [1, -1]) { const a = PI - 0.62 * l, r = raio(1.62), x = sin(a) * r, z = cos(a) * r, pts: [number, number, number][] = Array.from({ length: 29 }, (_, i) => { const k = i / 28, w = k * PI * 8; return [x + cos(w) * 0.032 + 0.1 * l * k * k, 1.6 + k * 0.46, z + sin(w) * 0.032 - 0.05 * k]; }); o.cor(OURO, 0.32).fio(pts, 0.011, 110).cor(l > 0 ? 0xf7c46a : 0xa9e0dc, 0.4, 'liso', 0.28).bola(0.075, x + 0.1 * l, 2.11, z - 0.05, 1, 1, 1, 0, 0, 0, 14); }
      // o bocal de baixo, com luz macia
      o.cor(OURO, 0.32).aro(0.52, 0.045, 0, 0.2, 0, PI / 2, 0, 0, PI * 2, 36).cor(0xbfe9ea, 0.5, 'liso', 0.5).bola(0.48, 0, 0.215, 0, 1, 0.1, 1, 0, 0, 0, 22);
    });
    // a cabine: copinho macio por dentro e o painel
    const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.7, 0.36, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x8f7cc0, roughness: 0.9, side: THREE.BackSide })); copo.position.y = 1.63;
    const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.7, 40), new THREE.MeshStandardMaterial({ color: 0x8472b4, roughness: 0.95 })); fundo.rotation.x = -PI / 2; fundo.position.y = CABINE - 0.005;
    this.cabine.position.y = CABINE;
    // o vidro: uma bolha que abre para trás
    const bolha = new THREE.Mesh(new THREE.SphereGeometry(1, 44, 22, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0xd8f1f7, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); bolha.scale.set(0.72, 1.02, 0.72); bolha.renderOrder = 3; bolha.castShadow = false;
    const brilho = faz((o) => { o.cor(OURO, 0.32).aro(0.72, 0.034, 0, 0.0, 0, PI / 2, 0, 0, PI * 2, 48); const q = (a: number, b: number, n: number): [number, number, number][] => Array.from({ length: n }, (_, i) => { const k = a + ((b - a) * i) / (n - 1); return [-sin(k) * 0.725 * 0.8, cos(k) * 1.025, sin(k) * 0.725 * 0.6]; }); o.cor(0xffffff, 0.4, 'liso', 0.5).fio(q(0.5, 0.95, 8), 0.016, 20).fio(q(1.06, 1.16, 4), 0.016, 8); });
    brilho.traverse((o) => { o.castShadow = false; });
    const dobra = new THREE.Group(); dobra.position.set(0, 0, 0.74); dobra.add(bolha, brilho); this.vidro.add(dobra); this.vidro.position.set(0, 1.85, -0.74);
    this.porta.position.set(0, CHAO, raio(CHAO)); this.porta.add(folha());
    this.corpo.add(c, enfeite, corredor(), copo, fundo, this.cabine, this.vidro, this.porta);
    // pés de mola: dois do lado da frente (longe da rampa) e um atrás
    for (const a of [1.12, -1.12, PI]) {
      const pe = new THREE.Group(); pe.add(faz((o) => { o.cor(0xcfc6e6, 0.35).barra([0, 0.5, 0], [0, 0.1, 0.12], 0.045, 0.045, 12); const m: [number, number, number][] = Array.from({ length: 41 }, (_, i) => { const k = i / 40, w = k * PI * 10; return [cos(w) * 0.075, 0.1 + k * 0.3, 0.12 * (1 - k * 0.75) + sin(w) * 0.075]; }); o.cor(OURO, 0.32).fio(m, 0.014, 120).cor(0xe58f7c, 0.55).bola(0.19, 0, 0.055, 0.13, 1, 0.34, 1, 0, 0, 0, 20); }));
      pe.position.set(sin(a) * 1.05, 0, cos(a) * 1.05); pe.rotation.y = a; this.pes.push(pe); this.g.add(pe);
    }
    // sombra macia no chão (vale também quando o aparelho desliga as sombras) e a luz que sai pela porta
    const mancha = (cor: number, soma: boolean) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: soma ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uC: { value: new THREE.Color(cor) }, uK: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform vec3 uC; uniform float uK; void main(){ float d = length(v); gl_FragColor = vec4(uC, uK * pow(max(0., 1. - d), 1.6)); }' });
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), mancha(0x1d3318, false)); this.sombra.rotation.x = -PI / 2; this.sombra.position.y = 0.016; this.sombra.renderOrder = 1;
    this.facho = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.4), mancha(0xffd28a, true)); this.facho.rotation.x = -PI / 2; this.facho.position.set(0, 0.022, 2.2); this.facho.renderOrder = 2;
    this.g.add(this.corpo, this.sombra, this.facho);
    this.g.traverse((o) => { o.raycast = () => {}; });
  }
  /** O baque macio do pouso. */
  pousa(): void { this.flutua = 0; this.vel = -1.15; }
  /** Alguém pulou lá dentro. */
  sacode(q = 0.35): void { this.vel -= q; }
  /** A altura do chão para quem sai pela porta (ponto do mundo). */
  altura(p: THREE.Vector3): number { const l = this.g.worldToLocal(p.clone()); if (Math.abs(l.x) > MEIA + 0.1 || l.z > RAMPA.ate) return 0; const b = CHAO + this.mola; return this.g.scale.y * (l.z < RAMPA.de ? b : max(0, b + (PONTA_Y - b) * ((l.z - RAMPA.de) / (RAMPA.ate - RAMPA.de)) + 0.03 * (1 - liso(RAMPA.ate - 0.12, RAMPA.ate, l.z)))); }
  /** De medida da nave para medida do palco. */
  ponto(x: number, z: number): THREE.Vector3 { return this.g.localToWorld(new THREE.Vector3(x, 0, z)); }
  passo(dt: number): void {
    this.t += dt; const t = this.t;
    for (let r = min(dt, 0.1); r > 0; r -= 1 / 120) { const h = min(r, 1 / 120); this.vel += (-this.mola * 150 - this.vel * 11) * h; this.mola += this.vel * h; }
    const f = this.flutua, c = this.corpo; c.position.y = max(-0.12, this.mola) + f * 0.05 * sin(t * 2.3);
    c.rotation.set(f * 0.03 * sin(t * 1.7), 0, f * 0.045 * sin(t * 1.3 + 1) + this.mola * 0.06);
    this.porta.rotation.x = ABRE * this.abrePorta; this.vidro.rotation.x = -1.86 * this.abreVidro;
    for (const p of this.pes) { const s = 0.15 + 0.85 * this.pouso; p.scale.set(s, s, s); p.position.y = (1 - this.pouso) * 0.34; }
    // recolhidos ou esticados, os pés ficam debaixo do corpo; a sombra fica sempre no chão
    const alto = this.g.position.y, e = this.g.scale.y || 1; this.sombra.position.y = (0.016 - alto) / e; this.sombra.scale.setScalar(1 + max(0, alto) * 0.12);
    (this.sombra.material as THREE.ShaderMaterial).uniforms.uK.value = 0.5 * (1 - liso(0, 4.2, alto)) * liso(0.3, 1, e); (this.facho.material as THREE.ShaderMaterial).uniforms.uK.value = 0.13 * this.abrePorta;
  }
  dispose(): void { this.g.removeFromParent(); this.g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.name !== 'obra') { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } else if (m.isMesh) m.geometry.dispose(); }); }
}

/* ---------- o portal ---------- */
export class Portal {
  readonly g = new THREE.Group(); private disco: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private estrelas: THREE.Group; private t = 0;
  /** 0 fechado, 1 aberto. */ abre = 0;
  constructor() {
    this.disco = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uA: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 v; uniform float uT, uA;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
        void main(){
          float d = length(v) * 1.32, a = atan(v.y, v.x), giro = a + uT * .55 + 2.6 * (1. - d) * (1. - d);
          vec2 q = vec2(cos(giro), sin(giro)) * d; float n = r(q * 3.1 + 4.) * .6 + r(q * 6.7 - 2.) * .4, faixa = .5 + .5 * sin(giro * 3. + d * 7. + n * 2.4);
          vec3 lilas = vec3(.66, .55, .90), agua = vec3(.52, .83, .86), pesse = vec3(.98, .77, .62), creme = vec3(1., .95, .84), fundo = vec3(.36, .31, .62);
          vec3 c = mix(lilas, agua, smoothstep(.25, .8, faixa)); c = mix(c, pesse, smoothstep(.5, .95, n) * .85);
          c = mix(c, fundo, (1. - smoothstep(.0, .62, d)) * .62); c = mix(c, creme, .85 * smoothstep(.80, .94, d));
          vec2 cel = floor(q * 13.), no = fract(q * 13.) - .5 - (vec2(h(cel + 3.), h(cel + 9.)) - .5) * .6; c = mix(c, creme, step(.9, h(cel)) * (1. - smoothstep(.05, .13, length(no))) * (1. - smoothstep(.5, .9, d)) * .9);
          float borda = 1. - smoothstep(.95, 1.02 + .03 * sin(a * 5. + uT * 2.), d), aura = .34 * pow(max(0., 1. - (d - .96) / .34), 2.) * step(.9, d);
          gl_FragColor = vec4(c, max(borda * .96, aura) * uA);
        }`,
    }));
    this.disco.renderOrder = 1;
    this.estrelas = faz((o) => { const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.05 : 0.11, a = PI / 2 + (i * PI) / 5; i ? e.lineTo(cos(a) * r, sin(a) * r) : e.moveTo(cos(a) * r, sin(a) * r); } e.closePath(); for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2, r = 1.98 + (i % 3) * 0.13; o.cor([0xffdf9a, 0xf9b7a8, 0xb5e6e2, 0xfff3dc][i % 4], 0.5, 'liso', 0.35, 0.1 + (i % 5) * 0.18).forma(e, 0.03, cos(a) * r, sin(a) * r, 0.05, 0, 0, a, 0.75 + (i % 4) * 0.18, 0.012, 6); } });
    this.estrelas.traverse((o) => { o.castShadow = o.receiveShadow = false; });
    this.g.add(this.disco, this.estrelas); this.g.traverse((o) => { o.raycast = () => {}; }); this.g.scale.setScalar(0.001);
  }
  passo(dt: number): void {
    this.t += dt; const u = this.disco.material.uniforms; u.uT.value = this.t; u.uA.value = liso(0, 0.35, this.abre); this.g.visible = this.abre > 0.002;
    this.g.scale.setScalar(max(0.001, this.abre * (1 + 0.012 * sin(this.t * 2.1)))); this.estrelas.rotation.z = -this.t * 0.22;
  }
  dispose(): void { this.g.removeFromParent(); this.disco.geometry.dispose(); this.disco.material.dispose(); this.estrelas.traverse((o) => { (o as THREE.Mesh).geometry?.dispose(); }); }
}
void tempo;
/** Tira do lugar do pouso as florzinhas e moitas, para nada ficar dentro da nave. Devolve tudo no fim. */
export function limpaPouso(p: Palco, x: number, z: number, r: number): () => void {
  const l = p.cenario.g.children.filter((o) => o.visible && o.position.y === 0 && hypot(o.position.x - x, o.position.z - z) < r && hypot(o.position.x, o.position.z) > 0.01);
  for (const o of l) o.visible = false; return () => { for (const o of l) o.visible = true; };
}
