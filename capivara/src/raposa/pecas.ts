/** A Faísca e as coisas da história dela: máscara, capa, pegadas, árvore oca, moitas e o monstro de papelão. */
import * as THREE from 'three';
import { emCena } from '../brigas/elenco';
import type { Capivara } from '../capivara';
import { Obra } from '../festas/obra';
import { copa } from '../jogos/pecas';
import { frenteDe } from '../medidas';
import { v3 } from '../palco';
import { Bicho, OSSO, buscaPovo } from '../povo/bicho';
import { flor, lencoPescoco } from '../povo/coisas';

const { sin, cos, PI, max, min } = Math;
export const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const semente = (i: number): number => { const v = sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
export const TAM_FAISCA = 0.6;

/* ---------- a Faísca ---------- */
/** De onde sai cada osso no corpo parado: as peças são desenhadas no corpo e penduradas nele. */
const PIVO: Record<number, [number, number, number]> = { [OSSO.cabeca]: [0, 1, -0.05], [OSSO.peito]: [0, 0.36, 0] };
/** A máscara acompanha a curva do rosto, com um buraco para cada olho, e amarra atrás. */
function mascara(corpo: THREE.BufferGeometry): THREE.Group {
  const pele = frenteDe(corpo), L = 0.56, NX = 84, NY = 26, pos: number[] = [], ind: number[] = [];
  const alto = (x: number): number => { const q = Math.abs(x) / L; return 0.165 * (1 - q * q * 0.55) - 0.035 * Math.exp(-((x / 0.1) ** 2)); };
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) {
    const x = -L + (2 * L * i) / NX, v = (j / NY) * 2 - 1, y = 1.478 + 0.03 * (Math.abs(x) / L) + v * alto(x), borda = max(0, Math.abs(v) - 0.72) / 0.28;
    pos.push(x, y, pele(x * 0.97, y) + 0.062 - 0.03 * borda * borda);
  }
  const furo = (x: number, y: number): boolean => Math.hypot((Math.abs(x) - 0.255) / 1, (y - 1.478) / 1.1) < 0.086;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const a = i * (NY + 1) + j, b = a + NY + 1, cx = (pos[a * 3] + pos[b * 3]) / 2, cy = (pos[a * 3 + 1] + pos[(a + 1) * 3 + 1]) / 2;
    if (!furo(cx, cy)) ind.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
  const pano = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3b2a52, roughness: 0.85, side: THREE.DoubleSide }));
  const no = faz((o) => {
    o.cor(0x3b2a52, 0.9, 'pano');
    for (const l of [1, -1]) o.fio([[0.545 * l, 1.5, 0.27], [0.6 * l, 1.51, 0.02], [0.44 * l, 1.52, -0.36], [0.05 * l, 1.52, -0.56]], 0.03, 16);
    o.bola(0.075, 0, 1.52, -0.58, 1, 0.9, 0.8).tubo(0.03, 0.075, 0.26, -0.1, 1.26, -0.6, 0.12, 0, -0.42, 8).tubo(0.03, 0.075, 0.24, 0.1, 1.28, -0.6, 0.12, 0, 0.42, 8);
  });
  no.add(pano);
  return no;
}
/** Capinha roxa curta, com gola e botão dourado. */
const capa = (): THREE.Group => {
  const g = new THREE.Group(), N = 30, M = 9, pos: number[] = [], ind: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const a = PI * 0.5 + ((i / N) * 2 - 1) * -2.12 + PI, k = j / M, r = 0.47 + 0.36 * k ** 0.8 + 0.028 * sin(i * 1.7) * k, y = 1.0 - 0.52 * k + 0.02 * cos(i * 1.7) * k;
    pos.push(cos(a) * r, y, sin(a) * r * 0.92 - 0.015);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(ind); q.computeVertexNormals();
  const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: 0x7a4fa3, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = true;
  g.add(m, faz((o) => { o.cor(0x8f62ba, 0.9, 'pano').aro(0.47, 0.055, 0, 0.99, 0.02, PI / 2 - 0.16, 0, 0, 6.283, 30, 1, 0.94, 1.2); o.cor(0xf3c544, 0.3).bola(0.07, 0, 0.93, 0.47, 1, 1, 0.55); }));
  return g;
};
/** O cobertor nos ombros, aberto na frente, com barra amarela. */
const manta = (): THREE.Group => {
  const g = new THREE.Group(), N = 40, M = 12, pos: number[] = [], cor: number[] = [], ind: number[] = [], [lisa, faixa, barra] = [0x5fa8a0, 0xf0c25e, 0xe58a7a].map((c) => new THREE.Color(c));
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const a = -PI / 2 + ((i / N) * 2 - 1) * 2.62, k = j / M, r = 0.5 + 0.34 * sin(min(1, k * 1.25) * PI * 0.5) + 0.022 * sin(i * 1.15) * k, y = 1.05 - 0.9 * k, c = j === M - 1 || j === M - 2 ? faixa : j === M - 4 ? barra : lisa;
    pos.push(cos(a) * r, y, sin(a) * r * 0.95 - 0.01); cor.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); q.setIndex(ind); q.computeVertexNormals();
  const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.castShadow = true; g.add(m);
  return g;
};
/** A Faísca com tudo o que ela veste, para tirar e pôr no meio da cena. */
export interface Faisca { c: Capivara; mascara: THREE.Object3D; capa: THREE.Object3D; lenco: THREE.Object3D; flor: THREE.Object3D; manta: THREE.Object3D; /** Do bem: sem máscara, de lenço e flor. */ veste(doBem: boolean): void }
let pronta: Promise<Faisca> | null = null;
export function buscaFaisca(): Promise<Faisca> {
  pronta ??= buscaPovo().then(() => {
    const b = new Bicho('raposa', '', undefined, [], 0xffd9b8), corpo = (b.raiz.children.find((x) => x instanceof THREE.SkinnedMesh) as THREE.SkinnedMesh).geometry;
    b.cabeca = 1.06;
    const pendura = (o: THREE.Object3D, osso: number): THREE.Object3D => { const [x, y, z] = PIVO[osso], g = new THREE.Group(); o.position.set(-x, -y, -z); g.add(o); g.traverse((q) => { q.raycast = () => {}; }); b.osso(osso).add(g); return g; };
    const f = {
      c: emCena(b), mascara: pendura(mascara(corpo), OSSO.cabeca), capa: pendura(capa(), OSSO.peito),
      lenco: pendura(faz(lencoPescoco(0xf28aa8).faz), OSSO.peito), flor: pendura(faz(flor(0xf9a9c0, 0.36, 1.83, 0.16).faz), OSSO.cabeca), manta: pendura(manta(), OSSO.peito),
      veste(bem: boolean) { this.mascara.visible = this.capa.visible = !bem; this.lenco.visible = this.flor.visible = bem; this.manta.visible = false; },
    };
    f.veste(false);
    return f;
  });
  pronta.catch(() => { pronta = null; });
  return pronta;
}
/** Só o rabinho e as orelhas, para espiar de trás da moita. */
export function rabinho(): THREE.Group {
  const g = faz((o) => {
    o.cor(0xe5803c, 0.95, 'pano');
    for (const [k, r] of [[0, 0.055], [0.25, 0.085], [0.5, 0.11], [0.72, 0.108]] as const) o.bola(r, 0.05 * sin(k * 3), k * 0.42, 0, 1, 1.25, 1);
    o.cor(0xfff3e2, 0.95, 'pano').bola(0.09, 0.03, 0.36, 0, 1, 1.35, 1).bola(0.045, 0.02, 0.47, 0, 1, 1.4, 1);
  });
  return g;
}

/* ---------- no chão ---------- */
export type Pe = 'raposa' | 'pato' | 'coelho' | 'urso' | 'passarinho';
const TERRA = 0x7d5433;
/** Uma pegada deitada no chão, apontando para longe (−z). */
export function pegada(o: Obra, tipo: Pe, x: number, z: number, giro: number, t = 1, lado = 1): void {
  const p = (r: number, a: number, b: number, sx = 1, sz = 1, ry = 0): void => { o.bola(r, a, 0, b, sx, 0.16, sz, 0, ry, 0, 12); };
  o.cor(TERRA, 1).em(x, 0.022, z, () => {
    if (tipo === 'raposa') { p(0.085, 0, 0.06, 1.15, 0.95); for (const [a, b] of [[-0.105, -0.03], [-0.04, -0.1], [0.04, -0.1], [0.105, -0.03]]) p(0.04, a, b, 0.95, 1.25); }
    else if (tipo === 'pato') { for (const a of [-0.5, 0, 0.5]) o.barra([0, 0, 0.1], [sin(a) * 0.24, 0, 0.1 - cos(a) * 0.27], 0.02, 0.016); p(0.105, 0, -0.03, 1.05, 0.95); p(0.03, 0, 0.13); }
    else if (tipo === 'coelho') { for (const l of [1, -1]) { p(0.052, 0.075 * l, 0.03, 0.9, 2.5); p(0.034, 0.045 * l * lado, -0.2 - 0.05 * (l > 0 ? 1 : 0), 1, 1.25); } }
    else if (tipo === 'urso') { p(0.15, 0, 0.08, 1.2, 1.05); for (let i = -2; i <= 2; i++) { p(0.047, i * 0.082, -0.125 + Math.abs(i) * 0.024); p(0.016, i * 0.09, -0.21 + Math.abs(i) * 0.028, 0.8, 2); } }
    else { for (const a of [-0.55, 0, 0.55]) o.barra([0, 0, 0.03], [sin(a) * 0.16, 0, 0.03 - cos(a) * 0.17], 0.013, 0.008); o.barra([0, 0, 0.03], [0, 0, 0.13], 0.013, 0.008); }
  }, giro, t);
}
/** Um caminho de terra que começa em (0,0) e vai para longe, com as pegadas em cima. */
export function caminho(tipo: Pe, comprido = 5.2): THREE.Group {
  return faz((o) => {
    o.cor(0xe4c48c, 1);
    for (let i = 0; i < 13; i++) { const k = i / 12; o.bola(0.46 + semente(i) * 0.05, (semente(i + 40) - 0.5) * 0.09, 0.004, -k * comprido, 1, 0.02, 1.1, 0, 0, 0, 18); }
    const t = tipo === 'urso' ? 1.35 : tipo === 'passarinho' ? 1.35 : 1.3, passo = tipo === 'urso' ? 0.72 : 0.6;
    for (let i = 0; i < Math.floor(comprido / passo); i++) { const l = i % 2 ? 1 : -1; pegada(o, tipo, tipo === 'coelho' ? 0 : 0.13 * l, 0.02 - i * passo, 0, t, l); }
  });
}
const FOLHAS = [0x5f9a3f, 0x6fab48, 0x82bb56, 0x4f8a36];
/** Moita redonda do tamanho pedido (largura e altura), para esconder gente atrás. */
export function moita(l: number, a: number, s = 1): THREE.Group {
  return faz((o) => {
    const n = Math.round(26 + l * a * 22);
    o.cor(0x4a7f34, 0.95).bola(1, 0, a * 0.42, 0, l * 0.42, a * 0.44, l * 0.3, 0, 0, 0, 16);
    for (let i = 0; i < n; i++) {
      const y = (i + 0.5) / n, w = i * 2.399 + s, r = Math.sqrt(1 - (y * 1.25 - 0.34) ** 2 * 0.98);
      o.cor(FOLHAS[Math.floor(semente(i + s * 17) * 4)], 0.95).bola((0.13 + semente(i + s) * 0.05) * (0.75 + a * 0.3), cos(w) * r * l * 0.4, 0.06 + y * a * 0.88, sin(w) * r * l * 0.27, 1, 0.92, 1, 0, 0, 0, 9);
    }
    for (let i = 0; i < 5; i++) { const w = 0.5 + i * 0.52, y = 0.2 + semente(i + s * 5) * 0.55; o.cor([0xfff2f5, 0xf9b8c8, 0xffe08a][i % 3], 0.8).bola(0.034, cos(w) * l * 0.44, y * a, sin(w) * l * 0.3 + 0.05); }
  });
}

/* ---------- árvore oca ---------- */
/** O esconderijo: tronco gordo com uma porta em arco. A boca fica virada para a frente (z+). */
export function ocada(): THREE.Group {
  const abre = 0.98, H = 1.12, R = 0.92, m = new THREE.Matrix4();
  const g = faz((o) => {
    const casca = 0x9a6b43, fundo = new THREE.CylinderGeometry(R - 0.12, R, H + 0.42, 26, 1, true, abre / 2, PI * 2 - abre);
    // por dentro, escurinho
    const dentro = new THREE.CylinderGeometry(R - 0.17, R - 0.07, H + 0.42, 22, 1, true, abre / 2, PI * 2 - abre); dentro.scale(-1, 1, 1);
    o.cor(0x4a3123, 1).geo(dentro, m.clone().makeTranslation(0, (H + 0.42) / 2, 0)).bola(0.9, 0, 0.012, 0, 1, 0.02, 1, 0, 0, 0, 20);
    o.cor(casca, 0.95, 'madeira').geo(fundo, m.clone().makeTranslation(0, (H + 0.42) / 2, 0)).tubo(0.52, R - 0.12, 1.15, 0, H + 0.4, 0, 0, 0, 0, 26);
    // a porta: arco de casca mais clara
    const x = sin(abre / 2) * R, z = cos(abre / 2) * R;
    o.cor(0xb98456, 0.9, 'madeira').fio([[-x, 0, z], [-x * 0.99, 0.6, z - 0.03], [-x * 0.72, 1.02, z + 0.05], [0, 1.2, z + 0.1], [x * 0.72, 1.02, z + 0.05], [x * 0.99, 0.6, z - 0.03], [x, 0, z]], 0.085, 40);
    o.cor(casca, 0.95, 'madeira'); for (const [a, b] of [[-0.44, 1.32], [-0.2, 1.42], [0.05, 1.44], [0.3, 1.4], [0.47, 1.3]]) o.bola(0.2, a, b - 0.06, 0.62, 1.1, 1, 0.75);
    // raízes, nós da madeira e cogumelos
    for (let i = 0; i < 7; i++) { const w = 1.15 + (i / 6) * 4.0 + PI / 2; o.barra([cos(w) * 0.8, 0.26, sin(w) * 0.8], [cos(w) * 1.42, 0.02, sin(w) * 1.42], 0.17, 0.06); }
    for (const [w, y] of [[2.35, 0.9], [0.75, 1.55], [2.0, 1.9]]) o.cor(0x7c5333, 0.95).aro(0.1, 0.022, cos(w) * 0.8, y, sin(w) * 0.8, 0, PI / 2 - w, 0);
    for (const [px, pz, t] of [[-1.05, 0.72, 1], [-0.9, 0.95, 0.7], [1.12, 0.66, 0.85]]) o.cor(0xfdf2e0, 0.9).tubo(0.035 * t, 0.045 * t, 0.13 * t, px, 0, pz).cor(0xe0685a, 0.7).bola(0.1 * t, px, 0.13 * t, pz, 1, 0.62, 1).cor(0xffffff, 0.8).bola(0.02 * t, px + 0.04 * t, 0.175 * t, pz + 0.05 * t).bola(0.016 * t, px - 0.04 * t, 0.17 * t, pz + 0.05 * t);
  });
  const c = copa([[0, 3.15, 0, 1.25], [-1.0, 2.75, 0.2, 0.92], [1.02, 2.8, 0.15, 0.95], [0, 2.7, 0.7, 0.85], [-0.45, 3.85, 0, 0.85], [0.6, 3.8, 0.1, 0.8]], 130, FOLHAS, 0.6, true, 0x47802f);
  g.add(c);
  return g;
}

/* ---------- no escuro ---------- */
/** O monstro de papelão: caixa grande com boca de dentes pintada e chifres de rolo de papel. */
export function monstro(): { g: THREE.Group; fitas: THREE.Group[]; onde: THREE.Vector3[] } {
  const P = 0xcf9f66, g = faz((o) => {
    o.cor(P, 0.95).cubo(1.02, 1.18, 0.86, 0, 0, 0, 0, 0, 0, 0.02).cor(0xb98750, 0.95).cubo(0.5, 0.012, 0.9, -0.27, 1.19, 0, 0, 0, 0.1, 0.004).cubo(0.5, 0.012, 0.9, 0.27, 1.19, 0, 0, 0, -0.1, 0.004);
    for (const l of [1, -1]) { o.cor(0xe7c391, 0.95).tubo(0.05, 0.1, 0.34, 0.33 * l, 1.18, 0.05, 0, 0, -0.28 * l, 14).cor(0xd86b6b, 0.8).aro(0.085, 0.016, 0.36 * l, 1.29, 0.05, PI / 2, 0.28 * l); o.cor(0xffffff, 0.8).bola(0.15, 0.24 * l, 0.88, 0.43, 1, 1, 0.18).cor(0x4c8f5a, 0.7).bola(0.075, 0.22 * l, 0.86, 0.455, 1, 1, 0.2).cor(0x241b22, 0.6).bola(0.036, 0.21 * l, 0.85, 0.468, 1, 1, 0.2); }
    const boca = new THREE.Shape(); boca.moveTo(-0.36, 0.13); boca.quadraticCurveTo(0, 0.02, 0.36, 0.13); boca.quadraticCurveTo(0.3, -0.21, 0, -0.21); boca.quadraticCurveTo(-0.3, -0.21, -0.36, 0.13);
    o.cor(0x6d2f45, 0.9).forma(boca, 0.012, 0, 0.5, 0.432, 0, 0, 0, 1, 0.002);
    for (let i = 0; i < 6; i++) { const x = -0.26 + i * 0.104, s = new THREE.Shape(); s.moveTo(-0.045, 0); s.lineTo(0.045, 0); s.lineTo(0, -0.1); o.cor(0xffffff, 0.8).forma(s, 0.01, x, 0.5 + 0.062 + Math.abs(x) * 0.13, 0.45, 0, 0, 0, 1, 0.002); }
  });
  const onde = [v3(-0.3, 0.26, 0.47), v3(0.32, 0.3, 0.47), v3(0, 1.08, 0.47)];
  const fitas = onde.map((p, i) => { const f = faz((o) => o.cor(0x5fa8c9, 0.5).cubo(0.42, 0.1, 0.014, 0, -0.05, 0, 0, 0, 0, 0.005).cor(0x86c3dc, 0.5).cubo(0.42, 0.02, 0.016, 0, -0.01, 0, 0, 0, 0, 0.003)); f.position.copy(p); f.rotation.z = [0.5, -0.45, 0.05][i]; g.add(f); return f; });
  return { g, fitas, onde };
}
/** Lençol no varal: no escuro parece fantasma. */
export const varal = (): THREE.Group => faz((o) => {
  for (const l of [1, -1]) o.cor(0xa9744a, 0.9, 'madeira').tubo(0.03, 0.04, 1.2, 0.52 * l, 0, 0);
  o.cor(0xe9e2d2, 0.9).fio([[-0.52, 1.16, 0], [0, 1.1, 0], [0.52, 1.16, 0]], 0.012, 12);
  const N = 12, s = new THREE.PlaneGeometry(0.8, 0.86, N, 6), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, sin(x * 13) * 0.045 * (0.5 - y)); if (y < -0.3) p.setY(i, y + Math.abs(sin(x * 8)) * 0.06); }
  s.computeVertexNormals(); const tras = s.clone(); tras.scale(-1, 1, 1);
  o.cor(0xfbf7ff, 0.95, 'pano').geo(s, new THREE.Matrix4().makeTranslation(0, 0.7, 0)).geo(tras, new THREE.Matrix4().makeTranslation(0, 0.7, -0.004));
  for (const l of [1, -1]) o.cor(0xe0685a, 0.6).cubo(0.03, 0.1, 0.05, 0.3 * l, 1.07, 0);
});
/** Vagalumes e estrelas do escuro ficam por conta do céu; aqui, a lua. */
export const lua = (): THREE.Group => faz((o) => { o.cor(0xfff4cf, 0.9, 'liso', 1).bola(1.1, 0, 0, 0, 1, 1, 0.3, 0, 0, 0, 26); o.halo(0, 0, 0.2, 0xfff0c0, 4.5, 0, 0.5); for (let i = 0; i < 44; i++) o.halo((semente(i) - 0.5) * 22, (semente(i + 60) - 0.62) * 9, -0.5, 0xffffff, 0.22 + semente(i + 9) * 0.25, i, 0.8); });
/** Mesa baixinha de madeira com toalha. */
export const mesinha = (): THREE.Group => faz((o) => { for (const [x, z] of [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]) o.cor(0xa9744a, 0.9, 'madeira').tubo(0.035, 0.045, 0.5, x, 0, z); o.cor(0xc08a58, 0.85, 'madeira').cubo(1.06, 0.06, 0.7, 0, 0.5, 0, 0, 0, 0, 0.02).cor(0xfdf4e4, 0.9, 'pano').cubo(0.62, 0.014, 0.74, 0, 0.56, 0, 0, 0, 0, 0.004).cubo(0.62, 0.16, 0.012, 0, 0.41, 0.37, 0, 0, 0, 0.004); });
/** Balões presos no chão, para a festa. */
export const baloes = (x: number, s = 0): THREE.Group => faz((o) => { for (let i = 0; i < 3; i++) { const a = x + (i - 1) * 0.2, y = 1.35 + (i % 2) * 0.24 + semente(i + s) * 0.12; o.cor(0xf5efe4, 0.9).fio([[x, 0, 0], [x + (a - x) * 0.4, 0.6, 0.02], [a, y - 0.18, 0]], 0.008, 10); o.cor([0xf28aa8, 0xf5c84f, 0x7fb8e0, 0x8cc569, 0xb58fd8][(i + s) % 5], 0.35).bola(0.17, a, y, 0, 1, 1.16, 1, 0, 0, 0, 20).tubo(0.004, 0.026, 0.04, a, y - 0.225, 0); } });
export const suave = (k: number): number => { const q = min(1, max(0, k)); return q * q * (3 - 2 * q); };
