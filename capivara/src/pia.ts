/** As peças da pia da cozinha vistas de perto (maos.ts): o tampo com a cuba de louça, a torneira, a água, a espuma, as bolhas e as gotas. */
import * as THREE from 'three';
import { Obra } from './festas/obra';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, min, max, sqrt, random } = Math;
const TAU = PI * 2;
/** Tampo da pia: altura; e a cuba: meio (a partir do meio do armário), metade da largura e da fundura, altura da água. */
export const TAMPO = 1.42, CUBA = { x: 0.02, z: -0.57, l: 0.47, f: 0.36, agua: 1.19 };

/** A tábua fica a esta distância da beirada da cuba. */
export const TABUA = 0.15;

/** Contorno de um retângulo de cantos bem redondos. */
const canto = (a: number, l: number, f: number): [number, number] => { const c = cos(a), s = sin(a), r = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** (-1 / 5); return [c * r * l, s * r * f]; };
/** Uma tigela: anéis de contorno redondo, um embaixo do outro (`[quanto encolhe em metros, altura]`). */
function tigela(l: number, f: number, aneis: [number, number][], n = 52): THREE.BufferGeometry {
  const p: number[] = [], i: number[] = [];
  aneis.forEach(([d, y], k) => { for (let j = 0; j <= n; j++) { const [x, z] = canto((j / n) * TAU, max(0.001, l - d), max(0.001, f - d)); p.push(x, y, z); if (k && j) { const a = (k - 1) * (n + 1) + j, b = k * (n + 1) + j; i.push(a - 1, a, b - 1, a, b, b - 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals(); return g;
}
const desenho = (l: number, a: number, f: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture => { const c = document.createElement('canvas'); c.width = l; c.height = a; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** O tampo com a cuba redondinha de louça e uma tábua de madeira do lado. */
export function tampo(): THREE.Group {
  const { x, z, l, f } = CUBA, chapa = new THREE.Shape(), furo = new THREE.Path();
  // a chapa é desenhada deitada: o y do desenho vira -z
  chapa.moveTo(-0.65, -0.04).lineTo(0.65, -0.04).lineTo(0.65, 1.38).lineTo(-0.65, 1.38).closePath();
  for (let i = 0; i <= 40; i++) { const [a, b] = canto((-i / 40) * TAU, l - 0.02, f - 0.02); if (i) furo.lineTo(x + a, -z + b); else furo.moveTo(x + a, -z + b); }
  chapa.holes.push(furo);
  const o = new Obra(); o.quina = 0; o.poupa = 1;
  o.cor(0xd9d3c8, 0.42).forma(chapa, 0.07, 0, TAMPO - 0.045, 0, -PI / 2, 0, 0, 1, 0.012);
  // tábua atravessada na cuba, onde a comida espera
  o.cor(0xd29a5c, 0.7, 'madeira').cubo(0.27, 0.035, 0.86, x + l - TABUA, TAMPO + 0.036, z, 0, 0, 0, 0.016);
  const g = o.fecha(), louca = new THREE.MeshStandardMaterial({ color: 0xf3f6f7, roughness: 0.16, side: THREE.DoubleSide, envMapIntensity: 1.6 });
  const c = new THREE.Mesh(tigela(l, f, [[-0.045, TAMPO - 0.01], [-0.047, TAMPO + 0.014], [-0.032, TAMPO + 0.026], [-0.01, TAMPO + 0.022], [0.006, TAMPO], [0.016, TAMPO - 0.1], [0.032, TAMPO - 0.24], [0.07, TAMPO - 0.31], [0.15, TAMPO - 0.34], [0.34, TAMPO - 0.35]]), louca);
  c.position.set(x, 0, z); c.receiveShadow = true;
  const ralo = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0x8b979f, roughness: 0.3 }));
  ralo.position.set(x - 0.06, TAMPO - 0.342, z);
  g.add(c, ralo);
  return g;
}

/** Torneira de pescoço alto, com as duas chavinhas. O bico fica em `BICO`, a partir do pé dela. */
export const BICO = V(0, 0.4, 0.52);
export function torneira(): THREE.Group {
  const o = new Obra(); o.quina = 0; o.poupa = 1;
  o.cor(0xdfe6ea, 0.12).tubo(0.066, 0.078, 0.03, 0, 0, 0, 0, 0, 0, 24).tubo(0.044, 0.056, 0.1, 0, 0.03, 0, 0, 0, 0, 22)
    .fio([[0, 0.1, 0], [0, 0.34, 0], [0, 0.45, 0.05], [0, 0.505, 0.18], [0, 0.505, 0.36], [0, 0.475, 0.48], [0, 0.43, 0.52]], 0.032, 40).tubo(0.041, 0.037, 0.035, 0, 0.4, 0.52, 0, 0, 0, 20);
  for (const [l, cor] of [[1, 0xef8f87], [-1, 0x86c9e6]] as const) o.cor(0xdfe6ea, 0.12).tubo(0.022, 0.022, 0.13, 0, 0.09, 0, 0, 0, (-l * PI) / 2, 12).cor(cor, 0.3).bola(0.047, l * 0.145, 0.09, 0, 0.8, 1, 1, 0, 0, 0, 18).capsula(0.014, 0.07, l * 0.15, 0.135, 0, 0, 0, 0);
  return o.fecha();
}
/** Pratinho com o sabonete. */
export function sabonete(): THREE.Group {
  const o = new Obra(); o.quina = 0;
  return o.cor(0xf4ead9, 0.35).torno([[0, 0], [0.085, 0], [0.12, 0.025], [0.108, 0.03], [0.08, 0.012], [0, 0.012]], 0, 0, 0, 28).cor(0xf3b0c3, 0.42).cubo(0.15, 0.055, 0.1, 0, 0.042, 0, 0, 0.35, 0, 0.027).fecha();
}
/** O outro lado da cozinha, que só aparece de frente para ela: parede, armarinho com pratos e uma prateleira. */
export function fundo(parede: THREE.Material | null): THREE.Group {
  const o = new Obra(), g = new THREE.Group();
  o.cor(0xfff8ea, 0.7).cubo(15, 0.26, 0.08, 0, 0.13, 0.0, 0, 0, 0, 0.02);
  o.em(-1.62, 0, -0.32, () => {
    o.cor(0xc98a4b, 0.7, 'madeira').cubo(1.9, 1.02, 0.52, 0, 0.6, 0, 0, 0, 0, 0.05).cor(0xe4b173, 0.6, 'madeira').cubo(2.02, 0.07, 0.62, 0, 1.14, 0, 0, 0, 0, 0.03);
    for (const x of [-0.47, 0.47]) o.cor(0xdba469, 0.7, 'madeira').cubo(0.82, 0.78, 0.05, x, 0.6, -0.27, 0, 0, 0, 0.03).cor(0xfff3dc, 0.4).bola(0.04, x * 0.3, 0.68, -0.32);
    for (const x of [-0.8, 0.8]) o.cor(0xa86d38, 0.7, 'madeira').cubo(0.12, 0.12, 0.4, x, 0.06, 0, 0, 0, 0, 0.03);
    // pratos em pé, bule e pote de colheres de pau
    [0xf7f1e6, 0xf3b7a9, 0xa9d4c3].forEach((c, i) => o.cor(c, 0.35).torno([[0, 0], [0.13, 0], [0.24, 0.035], [0.23, 0.045], [0.12, 0.014], [0, 0.014]], -0.66 + i * 0.3, 1.42, 0.1, 30, 1, -1.35));
    o.cor(0x8fbfd8, 0.35).bola(0.17, 0.4, 1.33, 0, 1, 0.92, 1).tubo(0.05, 0.09, 0.05, 0.4, 1.46, 0).bola(0.035, 0.4, 1.53, 0).fio([[0.54, 1.3, 0], [0.64, 1.36, 0], [0.68, 1.46, 0]], 0.03).fio([[0.26, 1.42, 0], [0.16, 1.4, 0], [0.18, 1.26, 0], [0.27, 1.24, 0]], 0.02);
  });
  o.em(1.75, 0, -0.3, () => {
    o.cor(0xd29a5c, 0.7, 'madeira').tubo(0.75, 0.75, 0.07, 0, 1.0, 0, 0, 0, 0, 40).tubo(0.09, 0.12, 0.98, 0, 0.04, 0, 0, 0, 0, 18).tubo(0.36, 0.42, 0.06, 0, 0, 0, 0, 0, 0, 30);
    o.cor(0xf7f1e6, 0.4).torno([[0, 0], [0.16, 0], [0.32, 0.16], [0.3, 0.17], [0.14, 0.03], [0, 0.03]], 0, 1.07, 0, 32).cor(0xf2a24e, 0.6).bola(0.13, -0.11, 1.22, -0.04).cor(0xe06a5c, 0.5).bola(0.125, 0.12, 1.22, -0.06).cor(0xf3cf62, 0.5).bola(0.11, 0.02, 1.33, 0.02);
  });
  const m = o.fecha(); m.traverse((x) => { x.castShadow = false; }); g.add(m);
  const p = new THREE.PlaneGeometry(15, 7), uv = p.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (15 / 44), uv.getY(i) * (7 / 16));
  const w = new THREE.Mesh(p, parede ?? new THREE.MeshStandardMaterial({ color: 0xf6c874, roughness: 0.95 })); w.position.set(0, 3.5, 0.05); w.rotation.y = PI; w.receiveShadow = true; g.add(w);
  return g;
}

/** Tudo o que se mexe na pia: um desenho por tipo, para o celular fraco também dar conta. */
export class Agua {
  readonly g = new THREE.Group();
  private readonly fio: THREE.Mesh; private readonly nucleo: THREE.Mesh; private readonly lencol: THREE.Mesh; private readonly tampa: THREE.Mesh; private readonly fios: THREE.Mesh[] = []; private readonly ondas: THREE.Mesh[] = [];
  private readonly gotas: THREE.InstancedMesh; private readonly espuma: THREE.InstancedMesh; private readonly bolhas: THREE.InstancedMesh; private readonly brilhos: THREE.InstancedMesh;
  private readonly pingos: { p: THREE.Vector3; v: THREE.Vector3; r: number; viva: boolean }[] = [];
  private readonly flocos: { em: 0 | 1 | 2; o: THREE.Vector3; r: number; cheio: number; vai: number; cai: number; atraso: number }[] = [];
  private readonly soltas: { p: THREE.Vector3; v: THREE.Vector3; r: number; t: number; dura: number }[] = [];
  private readonly pontas: { p: THREE.Vector3; r: number; t: number }[] = [];
  private readonly texturas: THREE.CanvasTexture[]; private readonly M = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion();
  private t = 0; private onda = 0; private vaza = 0;
  /** Quanto a torneira está aberta (0 a 1) e quanta espuma tem (0 a 1). */
  aberta = 0; quanta = 0;
  /** As mãos (ou a comida) embaixo do fio de água: onde a água bate, e a largura. */
  bate: THREE.Vector3 | null = null; largo = 0.12;
  /** As duas palmas, no mundo, e o tamanho da mão. */
  readonly palmas = [V(), V()]; mao = 0.1;
  constructor(private readonly bico: THREE.Vector3, private readonly meio: THREE.Vector3, fraco: boolean) {
    const riscos = desenho(64, 128, (c) => { c.fillStyle = '#c9ecfa'; c.fillRect(0, 0, 64, 128); for (let i = 0; i < 16; i++) { c.strokeStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(120,196,228,.7)'; c.lineWidth = 1.5 + (i % 4); const x = (i * 23) % 64, y = (i * 41) % 128; for (const d of [0, 128, -128]) { c.beginPath(); c.moveTo(x, y + d); c.quadraticCurveTo(x + 4, y + d + 26, x, y + d + 52); c.stroke(); } } });
    riscos.wrapS = riscos.wrapT = THREE.RepeatWrapping;
    // a luz dançando na água
    const luzes = desenho(128, 128, (c) => { c.fillStyle = '#7fcdea'; c.fillRect(0, 0, 128, 128); c.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = (i * 47) % 128, y = (i * 83) % 128, r = 9 + (i % 5) * 3; c.strokeStyle = `rgba(255,255,255,${0.22 + (i % 3) * 0.1})`; for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) { c.beginPath(); c.ellipse(x + dx, y + dy, r, r * 0.62, i, 0, TAU); c.stroke(); } } });
    luzes.wrapS = luzes.wrapT = THREE.RepeatWrapping; luzes.repeat.set(1.6, 1.3);
    const bola = desenho(96, 96, (c) => {
      const r = c.createRadialGradient(48, 48, 20, 48, 48, 45); r.addColorStop(0, 'rgba(255,255,255,.05)'); r.addColorStop(0.62, 'rgba(206,238,255,.14)'); r.addColorStop(0.84, 'rgba(255,205,232,.5)'); r.addColorStop(0.95, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = r; c.beginPath(); c.arc(48, 48, 45, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(33, 30, 9, 5.5, -0.8, 0, TAU); c.fill(); c.beginPath(); c.arc(63, 66, 3, 0, TAU); c.fill();
    });
    // onde a água bate: um brilho macio, com raiozinhos
    const poca = desenho(96, 96, (c) => { const r = c.createRadialGradient(48, 48, 2, 48, 48, 47); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.35, 'rgba(226,247,255,.62)'); r.addColorStop(0.7, 'rgba(190,232,250,.26)'); r.addColorStop(1, 'rgba(190,232,250,0)'); c.fillStyle = r; c.fillRect(0, 0, 96, 96); });
    const luz = desenho(96, 96, (c) => { c.translate(48, 48); for (const [t, l] of [[46, 5], [22, 3.4]] as const) { c.rotate(t === 22 ? PI / 4 : 0); for (let i = 0; i < 4; i++) { c.rotate(PI / 2); const r = c.createLinearGradient(0, 0, t, 0); r.addColorStop(0, 'rgba(255,250,214,1)'); r.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = r; c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(t * 0.25, -l * 0.35, t, 0); c.quadraticCurveTo(t * 0.25, l * 0.35, 0, l); c.fill(); } } const r = c.createRadialGradient(0, 0, 0, 0, 0, 13); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,248,210,0)'); c.fillStyle = r; c.fillRect(-14, -14, 28, 28); });
    this.texturas = [riscos, luzes, bola, poca, luz];
    const clara = new THREE.MeshStandardMaterial({ map: riscos, transparent: true, opacity: 0.72, roughness: 0.05, depthWrite: false, emissive: 0x9fdcf3, emissiveIntensity: 0.22 }), cheia = new THREE.MeshStandardMaterial({ color: 0xf2fbff, transparent: true, opacity: 0.8, roughness: 0.05, emissive: 0xffffff, emissiveIntensity: 0.2 });
    const cano = new THREE.CylinderGeometry(0.03, 0.036, 1, 16, 1, true).translate(0, -0.5, 0);
    this.fio = new THREE.Mesh(cano, clara); this.nucleo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.017, 1, 10, 1, true).translate(0, -0.5, 0), cheia);
    this.fio.position.copy(bico); this.nucleo.position.copy(bico);
    // a água que se espalha em cima da mão
    this.lencol = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: poca, transparent: true, depthWrite: false }));
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 1, 8, 1, true).translate(0, -0.5, 0), clara); this.fios.push(f); this.g.add(f); }
    this.tampa = new THREE.Mesh(tigela(CUBA.l - 0.022, CUBA.f - 0.022, [[1, 0], [0, 0]], 44), new THREE.MeshStandardMaterial({ map: luzes, transparent: true, opacity: 0.62, roughness: 0.06, side: THREE.DoubleSide, envMapIntensity: 1.5 }));
    const uv: number[] = [], pos = this.tampa.geometry.getAttribute('position'); for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i), pos.getZ(i)); this.tampa.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); 
    const nor = this.tampa.geometry.getAttribute('normal'); for (let i = 0; i < nor.count; i++) nor.setXYZ(i, 0, 1, 0);
    this.tampa.position.set(meio.x, CUBA.agua, meio.z);
    for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); a.userData.t = 9; this.ondas.push(a); this.g.add(a); }
    const bolinha = new THREE.SphereGeometry(1, fraco ? 7 : 10, fraco ? 5 : 8), nG = fraco ? 34 : 64, nE = fraco ? 60 : 104, nB = fraco ? 6 : 11;
    this.gotas = new THREE.InstancedMesh(bolinha, new THREE.MeshStandardMaterial({ color: 0xbfe9fa, transparent: true, opacity: 0.86, roughness: 0.05, emissive: 0x8fd4ee, emissiveIntensity: 0.2 }), nG);
    this.espuma = new THREE.InstancedMesh(bolinha, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0xc4dcea, emissiveIntensity: 0.3 }), nE);
    this.bolhas = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: bola, transparent: true, depthWrite: false }), nB);
    this.brilhos = new THREE.InstancedMesh(this.bolhas.geometry.clone(), new THREE.MeshBasicMaterial({ map: luz, transparent: true, depthWrite: false, depthTest: false }), 9); for (let i = 0; i < 9; i++) this.pontas.push({ p: V(), r: 0, t: 9 });
    for (let i = 0; i < nG; i++) this.pingos.push({ p: V(), v: V(), r: 0.01, viva: false });
    for (let i = 0; i < nE; i++) {
      // a maior parte fica em cima das patas; o resto boia na água
      const em = (i % 9 === 8 ? 2 : i % 2) as 0 | 1 | 2, a = random() * TAU, u = random(), o = em === 2 ? V(cos(a) * sqrt(u) * 0.24 + 0.02, 0, sin(a) * sqrt(u) * 0.17) : V(cos(a) * 0.95 * sqrt(u), 0.25 + 0.62 * (1 - u) + random() * 0.18, sin(a) * 1.05 * sqrt(u) - 0.18);
      this.flocos.push({ em, o, r: em === 2 ? 0.014 + random() * 0.02 : 0.2 + random() * 0.24, cheio: (i + random()) / nE, vai: 0, cai: 0, atraso: random() });
    }
    for (let i = 0; i < nB; i++) this.soltas.push({ p: V(), v: V(), r: 0, t: 9, dura: 1 });
    for (const x of [this.gotas, this.espuma, this.bolhas, this.brilhos]) { x.frustumCulled = false; this.g.add(x); }
    this.bolhas.renderOrder = 4; this.brilhos.renderOrder = 5; this.lencol.renderOrder = 2; this.gotas.renderOrder = 3;
    this.g.add(this.tampa, this.nucleo, this.fio, this.lencol); this.passo(0, new THREE.Quaternion());
  }
  /** Um pinguinho. */
  pinga(p: THREE.Vector3, v: THREE.Vector3, r = 0.008 + random() * 0.009): void { const g = this.pingos.find((x) => !x.viva); if (!g) return; g.p.copy(p); g.v.copy(v); g.r = r; g.viva = true; }
  /** Uma bolha de sabão, que sai para o lado e sobe, sem passar na frente do rosto. */
  bolha(p: THREE.Vector3): void { const b = this.soltas.find((x) => x.t > x.dura), l = p.x < this.meio.x ? -1 : 1; if (!b) return; b.p.copy(p); b.v.set(l * (0.2 + random() * 0.16), 0.14 + random() * 0.14, -0.05); b.r = 0.03 + random() * 0.04; b.t = 0; b.dura = 1.5 + random() * 0.9; }
  /** Ficou limpinho: estrelinhas de luz em volta de `p`, uma depois da outra. */
  brilha(p: THREE.Vector3, r: number): void { this.pontas.forEach((q, i) => { const a = i * 2.4; q.p.set(p.x + cos(a) * r * (0.55 + (i % 3) * 0.25), p.y + sin(a) * r * (0.5 + (i % 3) * 0.2), p.z - 0.12); q.r = 0.05 + (i % 3) * 0.022; q.t = -i * 0.07; }); }
  /** A água leva a espuma embora. */
  enxagua(): void { this.quanta = 0; for (const f of this.flocos) f.cai = 0.001; }
  passo(dt: number, olho: THREE.Quaternion): void {
    this.t += dt; const { t, M, Q, bico, meio } = this, [riscos, luzes] = this.texturas, agua = CUBA.agua, ab = this.aberta;
    riscos.offset.y = (riscos.offset.y + dt * 2.6) % 1; luzes.offset.set(sin(t * 0.5) * 0.05, (t * 0.035) % 1);
    // o fio de água vai do bico até as mãos, ou até a cuba
    const chao = this.bate ? max(agua, this.bate.y) : agua, alto = (bico.y - chao) * min(1, ab * 1.4), treme = 1 + sin(t * 31) * 0.05 + sin(t * 47) * 0.04;
    for (const [m, l] of [[this.fio, 1], [this.nucleo, 0.9]] as const) { m.visible = ab > 0.02; m.scale.set(max(0.01, ab * treme * l), max(0.01, alto), max(0.01, ab * (2 - treme) * l)); }
    const b = this.bate, molha = b ? macio((ab - 0.6) * 2.5) : 0; this.lencol.visible = molha > 0.02;
    if (b) { this.lencol.position.set(b.x, b.y - 0.012, b.z - 0.035); this.lencol.quaternion.copy(olho); this.lencol.scale.set(this.largo * 0.95 * molha * (1 + sin(t * 23) * 0.07), this.largo * 0.5 * molha * (1 + cos(t * 19) * 0.08), 1); }
    // e escorre delas para a cuba em fiozinhos
    this.fios.forEach((f, i) => { const s = i < 2 ? -1 : 1, x = b ? b.x + s * this.largo * (0.62 + 0.3 * (i % 2)) + sin(t * 3 + i * 2) * 0.008 : 0, z = b ? b.z + (i % 2 ? -0.35 : 0.3) * this.largo : 0, y = b ? b.y - 0.07 : 0, q = molha * max(0, 0.72 + 0.5 * sin(t * (2.3 + i * 0.7) + i * 1.9)); f.visible = q > 0.08; if (f.visible) { f.position.set(x, y, z); f.scale.set(q * 1.25, y - agua, q * 1.25); } });
    // gotas pulando de onde a água bate
    this.vaza += dt * ab * (b ? 46 : 24);
    while (this.vaza > 1) { this.vaza--; const a = random() * TAU, q = b ? 1 : 0.55, r = b ? this.largo * 0.7 : 0.03; this.pinga(V((b?.x ?? bico.x) + cos(a) * r, (b ? b.y : agua) + 0.015, (b?.z ?? bico.z) + sin(a) * r), V(cos(a) * (0.16 + random() * 0.3) * q, (0.35 + random() * 0.65) * q, sin(a) * (0.14 + random() * 0.24) * q)); }
    this.pingos.forEach((p, i) => {
      if (p.viva) { p.v.y -= 5.2 * dt; p.p.addScaledVector(p.v, dt); const [dx, dz] = [p.p.x - meio.x, p.p.z - meio.z], cai = Math.abs(dx) < CUBA.l - 0.03 && Math.abs(dz) < CUBA.f - 0.03 ? agua : TAMPO + 0.02; if (p.p.y < cai) { p.viva = false; if (cai === agua && random() < 0.25) this.faz(p.p.x, p.p.z, 0.05 + random() * 0.05); } }
      const e = p.viva ? p.r : 0; this.gotas.setMatrixAt(i, M.compose(p.p, Q.identity(), V(e * 0.82, e * (1 + min(0.9, Math.abs(p.v.y) * 0.35)), e * 0.82)));
    });
    this.onda -= dt; if (ab > 0.3 && this.onda < 0) { this.onda = 0.34; const u = b ? V(b.x + (random() - 0.5) * this.largo * 2, 0, b.z + (random() - 0.5) * this.largo) : bico; this.faz(u.x, u.z, 0.17); }
    for (const a of this.ondas) { a.userData.t += dt; const k = a.userData.t / 1.1, r = a.userData.r * (0.2 + 0.8 * sqrt(min(1, k))); a.visible = k < 1; a.position.y = agua + 0.004; a.scale.setScalar(max(0.001, r)); (a.material as THREE.MeshBasicMaterial).opacity = 0.55 * max(0, 1 - k); }
    this.flocos.forEach((f, i) => {
      const quer = f.cai ? 0 : this.quanta > f.cheio ? 1 : 0; if (!f.cai) f.vai += (quer - f.vai) * min(1, dt * 7);
      if (f.cai) { f.cai += dt; if (f.cai > 0.2 + f.atraso * 0.5) f.vai = max(0, f.vai - dt * 2.4); if (f.vai <= 0 && f.cai > 1.4) { f.cai = 0; } }
      const e = f.em === 2 ? 1 : this.mao, q = f.em === 2 ? V(meio.x + f.o.x + sin(t * 0.7 + i) * 0.012, agua + 0.004, meio.z + f.o.z) : this.palmas[f.em].clone().addScaledVector(f.o, e);
      if (f.cai && f.em !== 2) q.y -= min(0.24, f.cai * f.cai * (0.2 + f.atraso * 0.35));
      const r = f.r * e * f.vai * (1 + 0.05 * sin(t * 6 + i)); this.espuma.setMatrixAt(i, M.compose(q, Q.identity(), V(r, r * (f.em === 2 ? 0.5 : 0.94), r)));
    });
    this.soltas.forEach((s, i) => { s.t += dt; const k = s.t / s.dura; if (k < 1) { s.p.addScaledVector(s.v, dt); s.v.x *= 1 - dt * 0.5; s.p.x += sin(s.t * 4 + i) * dt * 0.05; } const r = k < 1 ? s.r * min(1, k * 7) * (k > 0.95 ? 1 + (k - 0.95) * 9 : 1) : 0; this.bolhas.setMatrixAt(i, M.compose(s.p, olho, V(r * (1 + 0.05 * sin(s.t * 7)), r * (1 - 0.05 * sin(s.t * 7)), r))); });
    this.pontas.forEach((s, i) => { s.t += dt; const k = s.t / 0.75, r = k > 0 && k < 1 ? s.r * sin(k * PI) : 0; this.brilhos.setMatrixAt(i, M.compose(s.p, olho, V(r, r, r))); });
    for (const x of [this.gotas, this.espuma, this.bolhas, this.brilhos]) x.instanceMatrix.needsUpdate = true;
  }
  private faz(x: number, z: number, r: number): void { const a = this.ondas.reduce((q, w) => (w.userData.t > q.userData.t ? w : q)); a.userData.t = 0; a.userData.r = r; a.position.x = x; a.position.z = z; }
  larga(): void { this.g.removeFromParent(); this.g.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); (m.material as THREE.Material).dispose(); (m as THREE.InstancedMesh).dispose?.(); }); this.texturas.forEach((q) => q.dispose()); }
}
const macio = (x: number): number => { const k = min(1, max(0, x)); return k * k * (3 - 2 * k); };
