/** As casas que ela constrói: seis modelos prontos, a mesma casa subindo aos pouquinhos (tijolo, telhado e tinta) e o que tem na rua. */
import * as THREE from 'three';
import { Obra, estrela, solta3D } from '../festas/obra';
import { FOLHA, flor, folha } from '../festas/pecas';
import { PAREDES } from '../dados';
import { casa } from '../vila';
import { LISTA_CASAS, type Planta } from './dados';

type O = Obra;
const { cos, sin, PI } = Math;
export const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** Onde a parede começa e acaba, e o tamanho do chão da casa. `r`: casa redonda. `foto`: até onde a casa vai, para a câmera. */
export const FORMA: Record<Planta, { w: number; d: number; y0: number; y1: number; r?: number; alto: number; z?: number }> = {
  chale: { w: 1.5, d: 1.3, y0: 0.1, y1: 0.78, alto: 2.15 }, varanda: { w: 2.0, d: 1.45, y0: 0.1, y1: 1.15, alto: 2.15 }, sobrado: { w: 1.7, d: 1.4, y0: 0.1, y1: 2.05, alto: 2.85 },
  cogumelo: { w: 1.6, d: 1.6, y0: 0.1, y1: 1.03, r: 0.8, alto: 2.15 }, arvore: { w: 1.24, d: 1.1, y0: 1.02, y1: 1.72, alto: 2.75 }, castelo: { w: 1.4, d: 1.2, y0: 0.1, y1: 1.8, alto: 2.95 },
};
const TELHA: Record<Planta, string> = { chale: 'verde', varanda: 'vermelho', sobrado: 'vermelho', cogumelo: 'vermelho', arvore: 'azul', castelo: 'roxo' };
/** As cores que ela pode escolher para pintar. */
export const CORES_CASA = PAREDES.slice(0, 7);
const tom = (cor: number) => CORES_CASA[cor % CORES_CASA.length];

/* ---------- pedaços ---------- */
/** Janelinha de madeira com vidro. */
export function janela(o: O, x: number, y: number, z: number, w = 0.3, h = 0.34, flores = false): void {
  o.cor(0xfff6e6, 0.7, 'madeira').cubo(w + 0.09, h + 0.09, 0.05, x, y - 0.045, z, 0, 0, 0, 0.018).cor(0x8fd4f2, 0.25).cubo(w, h, 0.05, x, y, z + 0.014, 0, 0, 0, 0.01).cor(0xffffff, 0.2, 'liso', 0.25).cubo(0.03, h * 0.55, 0.01, x - w * 0.27, y + h * 0.25, z + 0.041, 0, 0, -0.35, 0.004);
  o.cor(0xfff6e6, 0.7, 'madeira').cubo(0.028, h, 0.045, x, y, z + 0.026, 0, 0, 0, 0.008).cubo(w, 0.028, 0.045, x, y + h / 2 - 0.014, z + 0.026, 0, 0, 0, 0.008);
  if (!flores) return;
  o.cor(0x9a5c2e, 0.85, 'madeira').cubo(w + 0.12, 0.09, 0.12, x, y - 0.14, z + 0.07, 0, 0, 0, 0.02);
  for (let i = 0; i < 4; i++) flor(o, x - w * 0.42 + (i * w * 0.84) / 3, y - 0.02 + (i % 2) * 0.02, z + 0.09, 0.036, [0xf06f8f, 0xffffff, 0xf4cf66, 0xc58be0][i], 0xf2b632, 5);
}
export function portinha(o: O, x: number, y: number, z: number, w = 0.36, h = 0.62, cor = 0xb5623a): void {
  o.cor(0xfff6e6, 0.7, 'madeira').cubo(w + 0.1, h + 0.05, 0.05, x, y, z, 0, 0, 0, 0.02).cor(cor, 0.75, 'madeira').cubo(w, h, 0.05, x, y, z + 0.02, 0, 0, 0, 0.02);
  for (let i = 0; i < 2; i++) o.varia(0.06).cubo(w * 0.72, h * 0.34, 0.02, x, y + 0.07 + i * h * 0.46, z + 0.042, 0, 0, 0, 0.012);
  o.cor(0xf2b632, 0.35).bola(0.028, x + w * 0.34, y + h * 0.46, z + 0.06, 1, 1, 1, 0, 0, 0, 12);
}
/** Uma água de telhado com fileiras de telhas. `a`: beirada de baixo, `b`: cumeeira, nos eixos y e z (ou x, girando depois). */
export function telhas(o: O, larg: number, dy: number, dz: number, y: number, z: number, cor: number, linhas = 6): void {
  const longo = Math.hypot(dy, dz), rx = Math.atan2(dy, -dz) - PI / 2, col = Math.round(larg / 0.17);
  o.cor(cor, 0.85).cubo(larg, longo, 0.06, 0, y, z, rx, 0, 0, 0.01);
  for (let l = 0; l < linhas; l++) for (let i = 0; i < col; i++) { const k = (l + 0.42) / linhas; o.cor(cor, 0.75).varia(0.09).capsula(larg / col / 2.15, longo / linhas * 0.66, -larg / 2 + ((i + 0.5 + (l % 2 ? 0 : 0)) * larg) / col, y + dy * k + 0.022, z + dz * k + 0.026, rx, 0, 0, 1, 1, 0.42); }
}

/* ---------- as duas casas que ainda não existiam ---------- */
function chale(cor: number): THREE.Group {
  const p = tom(cor).tom, g = monta((o) => {
    o.cor(p, 0.88, 'madeira').cubo(1.5, 0.72, 1.3, 0, 0.06, 0, 0, 0, 0, 0.03);
    for (const l of [-1, 1]) o.cor(0xfff6e6, 0.75, 'madeira').cubo(0.09, 0.74, 0.09, 0.73 * l, 0.06, 0.64, 0, 0, 0, 0.02);
    // a frente em bico e o telhadão que quase encosta no chão
    const s = new THREE.Shape(); s.moveTo(-0.78, 0); s.lineTo(0.78, 0); s.lineTo(0, 1.22); s.closePath();
    o.cor(p, 0.88, 'madeira').forma(s, 1.18, 0, 0.79, -0.59, 0, 0, 0, 1, 0.01, 2);
    for (const l of [-1, 1]) o.em(0, 0, 0, (q) => { telhas(q, 1.62, 1.52, -0.98, 0.55, 0.98, 0x4f9a74, 8); }, (l * PI) / 2);
    o.cor(0x3d7d5c, 0.8).barra([0, 2.09, -0.84], [0, 2.09, 0.84], 0.055, 0.055, 12);
    // beiral de madeira recortado
    for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9; o.cor(0xfff6e6, 0.75, 'madeira').bola(0.062, l * (1.0 - 0.98 * k), 0.55 + 1.5 * k, 0.83, 1, 1, 0.4, 0, 0, 0, 12); }
    o.cor(0xc9bfb2, 0.95, 'pedra').cubo(0.24, 0.62, 0.24, 0.5, 1.36, -0.3, 0, 0, 0, 0.03).cor(0xb3a797, 0.95, 'pedra').cubo(0.3, 0.07, 0.3, 0.5, 1.95, -0.3, 0, 0, 0, 0.02);
    portinha(o, 0, 0.06, 0.65, 0.38, 0.62, 0xc96f45); janela(o, -0.49, 0.32, 0.65, 0.26, 0.28, true); janela(o, 0.49, 0.32, 0.65, 0.26, 0.28, true);
    o.cor(0xfff6e6, 0.7, 'madeira').aro(0.16, 0.03, 0, 1.24, 0.62, 0, 0, 0, PI * 2, 26).cor(0x8fd4f2, 0.25).tubo(0.155, 0.155, 0.03, 0, 1.24, 0.6, PI / 2, 0, 0, 26).cor(0xfff6e6, 0.7).cubo(0.022, 0.3, 0.02, 0, 1.09, 0.64).cubo(0.3, 0.022, 0.02, 0, 1.229, 0.64);
    o.cor(0xc9bfb2, 0.95, 'pedra').cubo(0.6, 0.07, 0.34, 0, 0, 0.86, 0, 0, 0, 0.03);
  });
  return g;
}
/** `so`: só a casinha, sem a árvore (na obra, a árvore já está lá e não leva tinta). */
function arvore(cor: number, so = false): THREE.Group {
  const p = tom(cor).tom;
  return monta((o) => {
    if (!so) tronco(o);
    o.cor(p, 0.88, 'madeira').cubo(1.24, 0.72, 1.1, 0, 1.0, 0, 0, 0, 0, 0.03);
    for (const l of [-1, 1]) for (const f of [-1, 1]) o.cor(0xfff6e6, 0.75, 'madeira').cubo(0.08, 0.74, 0.08, 0.6 * l, 1.0, 0.53 * f, 0, 0, 0, 0.02);
    const s = new THREE.Shape(); s.moveTo(-0.62, 0); s.lineTo(0.62, 0); s.lineTo(0, 0.56); s.closePath();
    o.cor(p, 0.88, 'madeira').forma(s, 1.02, 0, 1.73, -0.51, 0, 0, 0, 1, 0.01, 2);
    for (const l of [-1, 1]) o.em(0, 0, 0, (q) => telhas(q, 1.36, 0.72, -0.8, 1.62, 0.8, 0x5a8fce, 5), (l * PI) / 2);
    o.cor(0x426fa8, 0.8).barra([0, 2.35, -0.71], [0, 2.35, 0.71], 0.05, 0.05, 12);
    portinha(o, -0.24, 1.0, 0.55, 0.32, 0.54, 0xe0a03c); janela(o, 0.3, 1.24, 0.55, 0.28, 0.28, true);
    o.cor(0xffd45c, 0.4, 'liso', 0.3).forma(estrela(5, 0.5), 0.03, 0, 1.94, 0.53, 0, 0, 0, 0.11, 0.01, 3);
    if (!so) copa(o);
  });
}
/** O tronco com o tablado: a base da casa na árvore. */
export function tronco(o: O): void {
  o.cor(0x8a5a36, 0.95, 'madeira').varia(0.04).tubo(0.24, 0.36, 1.0, 0, 0, -0.12, 0, 0, 0, 18);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.3; o.cor(0x7c4f2e, 0.95, 'madeira').barra([cos(a) * 0.2, 0.2, sin(a) * 0.2 - 0.12], [cos(a) * 0.52, 0.0, sin(a) * 0.52 - 0.12], 0.1, 0.05, 10); }
  for (const l of [-1, 1]) o.cor(0x7c4f2e, 0.95, 'madeira').barra([0.12 * l, 0.5, 0], [0.62 * l, 0.94, 0.3], 0.07, 0.06, 10);
  for (let i = 0; i < 9; i++) o.cor(0xc58d55, 0.85, 'madeira').varia(0.08).cubo(0.182, 0.07, 1.56, -0.76 + i * 0.19, 0.94, 0.06, 0, 0, 0, 0.015);
  for (const x of [-0.82, 0.82]) { for (let i = 0; i < 4; i++) o.cor(0xb98450, 0.85, 'madeira').tubo(0.026, 0.026, 0.3, x, 1.0, 0.78 - i * 0.3, 0, 0, 0, 8); o.barra([x, 1.28, 0.8], [x, 1.28, -0.16], 0.03, 0.03, 8); }
  // escadinha de corda
  for (const l of [-1, 1]) o.cor(0xe6cf9c, 0.95, 'palha').barra([0.42 + 0.13 * l, 1.0, 0.86], [0.42 + 0.13 * l, 0.02, 0.98], 0.014, 0.014, 6);
  for (let i = 0; i < 6; i++) o.cor(0xb98450, 0.85, 'madeira').barra([0.27, 0.1 + i * 0.155, 0.975 - i * 0.019], [0.57, 0.1 + i * 0.155, 0.975 - i * 0.019], 0.02, 0.02, 8);
}
/** A copa da árvore em volta do telhado. */
export function copa(o: O): void {
  for (const [x, y, z, r] of [[-0.86, 1.7, -0.5, 0.42], [0.88, 1.75, -0.46, 0.44], [0, 2.3, -0.72, 0.5], [-0.62, 2.18, -0.62, 0.42], [0.64, 2.2, -0.6, 0.42], [-1.0, 1.32, -0.1, 0.26], [1.02, 1.36, -0.06, 0.26]]) {
    o.cor(FOLHA[Math.abs(Math.round(x * 10)) % FOLHA.length], 0.95).varia(0.06).bola(r, x, y, z, 1, 0.86, 0.9, 0, 0, 0, 18);
    for (let i = 0; i < 9; i++) { const a = o.s(0, 6.28), h = o.s(-0.2, 0.9); folha(o, x + cos(a) * r * 0.92, y + h * r * 0.7, z + sin(a) * r * 0.85, 0.13, -cos(a) * 0.9, -a); }
  }
}
/** A varandinha com rede da casa de quem gosta de sossego. */
function varandinha(o: O): void {
  o.cor(0xd9b48a, 0.85, 'madeira').cubo(2.2, 0.08, 0.72, 0, 0, 1.06, 0, 0, 0, 0.02);
  for (const x of [-1.02, -0.36, 0.36, 1.02]) o.cor(0xfff6e6, 0.75, 'madeira').tubo(0.035, 0.045, 0.92, x, 0.07, 1.34, 0, 0, 0, 12);
  o.em(0, 0, 0, (q) => telhas(q, 2.34, 0.2, -0.66, 0.94, 1.46, 0xd6583f, 3));
  for (const l of [-1, 1]) { o.cor(0xfff6e6, 0.75, 'madeira').barra([1.02 * l, 0.42, 1.34], [0.36 * l, 0.42, 1.34], 0.022, 0.022, 8); for (let i = 0; i < 4; i++) o.tubo(0.015, 0.015, 0.34, (0.48 + i * 0.13) * l, 0.08, 1.34, 0, 0, 0, 7); }
}

/** A casa pronta e pintada. */
export function pronta(p: Planta, cor: number): THREE.Group {
  if (p === 'chale') return chale(cor);
  if (p === 'arvore') return arvore(cor);
  const g = casa({ modelo: p === 'varanda' ? 'casinha' : p, parede: tom(cor).id, telhado: TELHA[p] });
  if (p === 'varanda') g.add(monta(varandinha));
  return g;
}

/* ---------- a casa subindo ---------- */
const corpo = (p: Planta, cor: number): THREE.Group => (p === 'arvore' ? arvore(cor, true) : pronta(p, cor));
const MASSA = new THREE.Color(0xeee2cd), BARRO = new THREE.Color(0xdd9468);
/** A mesma casa cortada por um plano. `massa`: sem tinta, toda desta cor. Devolve o grupo. */
function cortada(g: THREE.Group, planos: THREE.Plane[], massa?: THREE.Color): THREE.Group {
  const feitos = new Map<THREE.Material, THREE.Material>(), cor = new THREE.Color();
  g.traverse((o) => {
    const m = o as THREE.Mesh, pintada = m.isMesh && massa ? (m.geometry.attributes.color as THREE.BufferAttribute | undefined) : undefined;
    if (!m.isMesh) { if ((o as THREE.Points).isPoints) o.visible = !massa; return; }
    if (pintada && massa) for (let i = 0; i < pintada.count; i++) { cor.fromBufferAttribute(pintada, i).lerp(massa, 0.94); pintada.setXYZ(i, cor.r, cor.g, cor.b); }
    const muda = (x: THREE.Material) => {
      let c = feitos.get(x) as THREE.MeshStandardMaterial | undefined;
      if (!c) { c = x.clone() as THREE.MeshStandardMaterial; c.onBeforeCompile = x.onBeforeCompile; c.customProgramCacheKey = x.customProgramCacheKey; c.clippingPlanes = planos; c.clipShadows = true; if (massa && c.color && !c.vertexColors) c.color.lerp(massa, 0.94); feitos.set(x, c); }
      return c;
    };
    m.material = Array.isArray(m.material) ? m.material.map(muda) : muda(m.material);
  });
  return g;
}
const CIMA = new THREE.Vector3(0, 1, 0), BAIXO = new THREE.Vector3(0, -1, 0), LADO = new THREE.Vector3(1, 0, 0), OUTRO = new THREE.Vector3(-1, 0, 0);
/**
 * A obra de uma casa no meio do terreno: a laje, os tijolos, a parede de massa, o telhado que desce e a tinta que passa.
 * Tudo mora em `g`, que pode ficar em qualquer lugar e tamanho; chame `acerta()` quando ele mudar de lugar.
 */
export class CasaEmObra {
  readonly g = new THREE.Group();
  readonly laje: THREE.Group;
  /** Fileiras de tijolo, de baixo para cima. */
  readonly fiadas: THREE.Group[];
  /** Altura de cada fiada. */
  readonly passo: number;
  private massa: THREE.Group | null = null;
  private teto: THREE.Group | null = null;
  private tinta: THREE.Group | null = null;
  private readonly corteBaixo = new THREE.Plane(); private readonly corteCima = new THREE.Plane(); private readonly frente = new THREE.Plane(); private readonly atras = new THREE.Plane();
  /** Quanto o telhado ainda está no ar. */
  sobe = 0;
  /** Quanto já pintou, de 0 a 1. */
  pintou = 0;
  constructor(readonly p: Planta, public cor = 0, readonly n = 5) {
    const f = FORMA[p];
    this.passo = (f.y1 - f.y0) / n;
    this.laje = monta((o) => { if (p === 'arvore') { tronco(o); copa(o); } else if (f.r) o.cor(0xb9b0a3, 0.95, 'pedra').tubo(f.r + 0.1, f.r + 0.14, 0.1, 0, 0, 0, 0, 0, 0, 36); else o.cor(0xb9b0a3, 0.95, 'pedra').cubo(f.w + 0.22, 0.1, f.d + 0.22, 0, 0, 0, 0, 0, 0, 0.03); });
    this.fiadas = Array.from({ length: n }, (_, i) => fiada(p, i, this.passo));
    this.g.add(this.laje, ...this.fiadas);
    this.fiadas.forEach((x, i) => { x.position.y = f.y0 + i * this.passo; x.visible = false; });
    this.laje.visible = false;
  }
  /** Mostra a obra na etapa em que ela parou. */
  mostra(etapa: number): void {
    this.laje.visible = etapa >= 1; this.fiadas.forEach((f) => { f.visible = etapa === 2; });
    if (etapa === 3) { this.telhado(); this.sobe = 0; } else if (etapa >= 4) { this.telhado(); this.sobe = 0; this.comTinta(); this.pintou = 1; }
    this.acerta();
  }
  /** Os tijolos viram parede de massa e o telhado aparece no guindaste. */
  telhado(): void {
    if (this.massa) return;
    this.massa = cortada(corpo(this.p, this.cor), [this.corteBaixo], MASSA); this.teto = cortada(corpo(this.p, this.cor), [this.corteCima], BARRO);
    this.g.add(this.massa, this.teto); this.fiadas.forEach((f) => { f.visible = false; });
    this.acerta();
  }
  /** A casa pintada por baixo da massa: aparece de um lado para o outro conforme a tinta passa. */
  comTinta(cor = this.cor): void {
    if (this.tinta) solta3D(this.tinta);
    this.cor = cor; this.tinta = cortada(corpo(this.p, cor), [this.frente]); this.g.add(this.tinta);
    this.acerta();
  }
  /** Os cortes são no mundo: seguem a casa. */
  acerta(): void {
    this.g.updateWorldMatrix(true, false);
    const t = this.g.getWorldScale(new THREE.Vector3()).x, c = this.g.getWorldPosition(new THREE.Vector3()), f = FORMA[this.p], y = c.y + f.y1 * t, l = (f.w / 2 + 0.85) * t, x = c.x - l + 2 * l * this.pintou;
    this.corteBaixo.set(BAIXO, y); this.corteCima.set(CIMA, -(y + this.sobe * t));
    this.frente.set(OUTRO, x); this.atras.set(LADO, -x);
    if (this.teto) this.teto.position.y = this.sobe;
    const pinta = !!this.tinta && this.pintou > 0;
    if (this.massa && this.teto) { const falta = this.pintou < 1 || !this.tinta; this.massa.visible = this.teto.visible = falta; for (const [g, base] of [[this.massa, this.corteBaixo], [this.teto, this.corteCima]] as const) g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) { const quer = pinta ? 2 : 1; if ((m.clippingPlanes?.length ?? 0) !== quer) { m.clippingPlanes = pinta ? [base, this.atras] : [base]; m.needsUpdate = true; } } }); }
    if (this.tinta) this.tinta.visible = pinta;
  }
  tira(): void { solta3D(this.g); }
}
/** Uma volta de tijolos. */
function fiada(p: Planta, i: number, h: number): THREE.Group {
  const f = FORMA[p], tij = [0xd98257, 0xcf7549, 0xe08f63, 0xc96d44];
  return monta((o) => {
    const b = (x: number, z: number, w: number, d: number, ry: number) => o.cor(o.um(tij), 0.95, 'pedra').varia(0.05).cubo(w - 0.012, h - 0.014, d, x, 0, z, 0, ry, 0, 0.016);
    if (f.r) { const n = 16; o.cor(0xe9dfcf, 0.95).tubo(f.r - 0.03, f.r - 0.03, h - 0.004, 0, 0, 0, 0, 0, 0, 32); for (let k = 0; k < n; k++) { const a = ((k + (i % 2) / 2) / n) * PI * 2; b(sin(a) * f.r, cos(a) * f.r, (f.r * PI * 2) / n, 0.13, a); } return; }
    o.cor(0xe9dfcf, 0.95).cubo(f.w - 0.06, h - 0.004, f.d - 0.06, 0, 0, 0, 0, 0, 0, 0.004);
    const nx = Math.round(f.w / 0.3), nz = Math.round(f.d / 0.3);
    for (let k = 0; k <= nx; k++) { const meia = i % 2 && (k === 0 || k === nx), x = i % 2 ? Math.max(-f.w / 2 + f.w / nx / 4, Math.min(f.w / 2 - f.w / nx / 4, -f.w / 2 + (k * f.w) / nx)) : -f.w / 2 + ((k + 0.5) * f.w) / nx; if (!(i % 2) && k === nx) continue; for (const l of [-1, 1]) b(x, (f.d / 2) * l, meia ? f.w / nx / 2 : f.w / nx, 0.13, 0); }
    for (let k = 0; k < nz; k++) for (const l of [-1, 1]) b((f.w / 2) * l, -f.d / 2 + ((k + 0.5) * f.d) / nz, f.d / nz, 0.13, PI / 2);
  });
}

/* ---------- o que tem na rua ---------- */
/** Plaquinha de madeira fincada no terreno. */
export function plaquinha(): THREE.Group { return monta((o) => { o.cor(0x9a6a3c, 0.9, 'madeira').tubo(0.03, 0.04, 0.5, 0, 0, 0, 0, 0, 0, 8).cor(0xd9a765, 0.85, 'madeira').cubo(0.62, 0.36, 0.05, 0, 0.42, 0.02, 0, 0, 0, 0.03).cor(0xfff4dc, 0.9).cubo(0.52, 0.27, 0.02, 0, 0.465, 0.045, 0, 0, 0, 0.02); }); }
/** Terra batida do terreno com cordinha em volta (à venda) ou estaquinhas (dela). */
export function chaoLote(dela: boolean): THREE.Group {
  return monta((o) => {
    o.cor(dela ? 0xc99a68 : 0xb9c97c, 1, 'pedra').tubo(1.34, 1.42, 0.05, 0, 0, 0, 0, 0, 0, 40);
    const n = 10; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + 0.31, b = ((i + 1) / n) * PI * 2 + 0.31, p = (q: number, y: number): [number, number, number] => [cos(q) * 1.3, y, sin(q) * 1.3]; o.cor(0xb98450, 0.85, 'madeira').tubo(0.026, 0.032, 0.26, ...p(a, 0.03), 0, 0, 0, 8); if (!dela) o.cor(0xf4e3bd, 0.95, 'palha').fio([p(a, 0.24), [cos((a + b) / 2) * 1.26, 0.17, sin((a + b) / 2) * 1.26], p(b, 0.24)], 0.011, 8); else if (i % 2) flor(o, cos(a) * 1.18, 0.1, sin(a) * 1.18, 0.05, [0xf06f8f, 0xffffff, 0xf4cf66][i % 3], 0xf2b632, 5); }
  });
}
/** O guindaste de brinquedo: a torre, o braço e a corda que balança. */
export function guindaste(): THREE.Group {
  return monta((o) => {
    o.cor(0x5d6470, 0.7).cubo(0.5, 0.1, 0.5, 0, 0, 0, 0, 0, 0, 0.03).cor(0xf2b632, 0.6);
    for (const x of [-0.1, 0.1]) for (const z of [-0.1, 0.1]) o.barra([x, 0.1, z], [x, 3.3, z], 0.024, 0.024, 6);
    for (let i = 0; i < 10; i++) for (const z of [-0.1, 0.1]) o.barra([-0.1, 0.12 + i * 0.32, z], [0.1, 0.44 + i * 0.32, z], 0.014, 0.014, 5);
    o.cor(0xe0675f, 0.6).cubo(0.34, 0.32, 0.34, 0, 3.24, 0, 0, 0, 0, 0.05).cor(0x9fdcf2, 0.2).cubo(0.22, 0.16, 0.02, 0, 3.33, 0.17, 0, 0, 0, 0.01);
    o.cor(0xf2b632, 0.6); for (const z of [-0.08, 0.08]) o.barra([0.6, 3.62, z], [-2.5, 3.62, z], 0.024, 0.024, 6); for (let i = 0; i < 10; i++) o.barra([0.6 - i * 0.31, 3.62, -0.08], [0.29 - i * 0.31, 3.62, 0.08], 0.013, 0.013, 5);
    o.cor(0x5d6470, 0.7).cubo(0.3, 0.24, 0.3, 0.5, 3.4, 0, 0, 0, 0, 0.03);
  });
}
export const martelo = (): THREE.Group => monta((o) => { o.cor(0xb5763f, 0.85, 'madeira').tubo(0.028, 0.034, 0.42, 0, 0, 0, 0, 0, 0, 10).cor(0xb9c2c9, 0.35).cubo(0.24, 0.11, 0.11, 0, 0.4, 0, 0, 0, 0, 0.025); });
export const rolo = (): THREE.Group => monta((o) => { o.cor(0xe0675f, 0.6).tubo(0.03, 0.036, 0.24, 0, -0.42, 0, 0, 0, 0, 10).cor(0xb9c2c9, 0.35).fio([[0, -0.18, 0], [0, -0.1, 0], [0.2, -0.08, 0], [0.2, 0, 0]], 0.012, 12).cor(0xfff4dc, 0.95, 'pano').tubo(0.062, 0.062, 0.34, 0.17, 0, 0, 0, 0, PI / 2, 16); });
/** Os balões que levam a casa para a família nova. */
export function baloes(): THREE.Group {
  return monta((o) => {
    const c = [0xe8657f, 0xf4b942, 0x5aa9d6, 0x7cc27a, 0xa883d4, 0xf08a5a, 0xffffff];
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.16 + 0.2 * Math.sqrt(i) , y = 1.9 + (i % 5) * 0.2 + (1 - r) * 0.5, x = cos(a) * r, z = sin(a) * r * 0.8; o.cor('#fff3da', 0.9, 'palha').barra([0, 0, 0], [x, y - 0.22, z], 0.005, 0.005, 4).cor(c[i % c.length], 0.25).bola(0.2, x, y, z, 0.9, 1.12, 0.9, 0, 0, 0, 18).tubo(0.001, 0.03, 0.04, x, y - 0.25, z, 0, 0, 0, 8); }
  });
}

/** As figuras dos cartões: [nome, objeto, giro, inclinação]. */
export const FOTOS_CASA = LISTA_CASAS.map((p) => `cs_${p}`);
export const retratosCasa = (so?: string[]): [string, THREE.Object3D, number, number][] => LISTA_CASAS.filter((p) => !so || so.includes(`cs_${p}`)).map((p, i) => [`cs_${p}`, pronta(p, [3, 0, 2, 6, 1, 4][i]), -0.42, 0.14]);
