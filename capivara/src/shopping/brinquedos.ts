/** Os brinquedos da loja: nome, preço, nível e a brincadeira que ela faz com cada um. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { Obra } from '../festas/obra';
import { Mola, type Passageiro } from '../parque/pose';
import type { Som } from '../som';
import { PILHA, TRILHO, bambole, banquinho, baqueta, bloco, bola, casinha, cavalinho, foguete, monta, piano, piao, pipa, trem, trilho, ursinho, xilofone } from './pecas';

export interface Brinquedo { id: string; nome: string; preco: number; nivel: number; onde: 'quarto' | 'quintal'; faz(o: Obra): void; brinca(c: Palco): Promise<void> }
export interface Palco {
  /** Tudo que entra na brincadeira fica aqui e some no fim. */
  g: THREE.Group; p: Passageiro; capi: Capivara; som: Som; cam: THREE.PerspectiveCamera;
  /** O tamanho dela, e o do brinquedo (que diminui menos que ela). */
  s: number; k: number;
  /** Altura do chão ali na frente (o tapete é mais alto). */
  chao: number;
  faz(d: number, f?: (k: number, t: number) => void): Promise<void>;
  /** Enquadra: altura e largura que cabem, e a altura do meio, tudo no tamanho dela. */
  foco(alto: number, largo: number, y: number): void;
  solta(tipo: 'brilho' | 'espuma', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  coracoes(n: number): void;
  /** Ajuste fino do corpo dela, por cima da pose, em cada quadro. */
  depois: ((dt: number) => void) | null;
}

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, min, max } = Math;
const meia = (k: number, a = 0, b = 1) => THREE.MathUtils.smoothstep(k, a, b);
/** Sobe no começo e desce no fim (`e` segundos de cada lado). */
const envolve = (t: number, dur: number, e = 0.35) => meia(min(1, t / e, (dur - t) / e));
const mola = (k: number) => 1 - cos(k * 8) * Math.exp(-k * 5.5);
const tom = (st: number) => 2 ** (st / 12);
const poe = (c: Palco, f: (o: Obra) => void, x = 0, y = 0, z = 0, e = c.k): THREE.Group => { const g = new THREE.Group(); g.add(monta(f)); g.position.set(x, y, z); g.scale.setScalar(e); c.g.add(g); return g; };
/** Aparece crescendo com um pulinho. */
const surge = (c: Palco, g: THREE.Object3D, e = c.k, seg = 0.45) => { c.som.fx('pop1', 0.4, 1.1); return c.faz(seg, (k) => g.scale.setScalar(max(0.001, e * mola(k)))); };
const some = (c: Palco, g: THREE.Object3D, seg = 0.25) => { const e = g.scale.x; return c.faz(seg, (k) => g.scale.setScalar(max(0.001, e * (1 - k)))); };
/** As duas mãos em volta de um ponto. */
const maos = (c: Palco, q: number, x: number, y: number, z: number, aberta: number) => { for (const i of [0, 1] as const) { c.p.segura[i] = q; c.p.pega[i].set(x + (i ? -1 : 1) * aberta, y, z); } };
const solta = (c: Palco) => { const de = [...c.p.segura]; return c.faz(0.25, (k) => { c.p.segura = [de[0] * (1 - k), de[1] * (1 - k)]; }); };
/** Vira a cabeça para um ponto (x para o lado, y para cima). */
const olha = (c: Palco, x: number, y: number) => { const o = c.capi.osso(1); o.rotation.y += x; o.rotation.x -= y; };

/** Joga para o alto e pega de volta; no fim ela quica. */
async function comBola(c: Palco): Promise<void> {
  const { s, k: e, p } = c, r = 0.25 * e, [y0, z] = [0.62 * s, 0.7 * s + r * 0.7];
  c.foco(5.1, 3.0, 1.35);
  const b = new THREE.Group(), m = monta((o) => bola(o)); m.position.y = -0.25; b.add(m); b.position.set(0, y0, z); c.g.add(b);
  void surge(c, b);
  await c.faz(0.5, (k) => maos(c, meia(k), 0, y0, z, r * 0.92));
  for (let i = 0; i < 4; i++) {
    const alto = (1.1 + i * 0.22) * s, dur = 0.72 + i * 0.05;
    c.som.fx('vupt', 0.22, 1.1 + i * 0.08); c.capi.freia(0.35);
    await c.faz(dur, (k) => {
      const q = sin(PI * k), solto = meia(k, 0, 0.16) * (1 - meia(k, 0.82, 1));
      b.position.set(sin(i * 2 + k * 3) * 0.05 * s * q, y0 + alto * 4 * k * (1 - k), z); b.rotation.x = -k * PI * 2 * (i % 2 ? 1 : -1); b.rotation.z = k * 2;
      maos(c, 1, 0, y0 + (0.3 * solto - 0.05 * sin(PI * min(1, k * 7))) * s, z, r * 0.92 + 0.16 * s * solto);
      p.cabeca.x = -0.34 * q; p.riso.x = 0.3 + 0.6 * q;
    });
    c.som.fx('toc', 0.4, 0.85 + i * 0.05);
  }
  // escapa e sai quicando
  void solta(c);
  c.som.fx('boing', 0.4, 1.1);
  await c.faz(1.5, (k, t) => { b.position.set(t * 0.62 * s, r + Math.abs(cos(t * 5.2)) * (y0 - r) * Math.exp(-t * 1.4), z + t * 0.25 * s); b.rotation.z = -t * 5; p.cabeca.x *= 0.9; });
}
async function comPiao(c: Palco): Promise<void> {
  const { s, p } = c, e = c.k * 1.25;
  c.foco(4.4, 2.7, 1.0);
  const fora = new THREE.Group(), gira = monta(piao); fora.add(gira); c.g.add(fora); fora.scale.setScalar(e);
  const chao = V(0, c.chao, 1.08 * s);
  c.som.fx('vupt', 0.35, 0.9);
  await c.faz(0.4, (k) => { fora.position.set(-0.5 * s * (1 - k), chao.y + (1 - k * k) * 0.8 * s, chao.z); gira.rotation.y = k * 9; });
  c.som.fx('toc', 0.45, 1.2);
  let a = 0;
  const dur = 4.6;
  c.depois = () => olha(c, fora.position.x * 0.55, -0.2);
  for (let i = 0; i < 6; i++) void c.faz(0.15 + i * 0.7).then(() => c.som.fx('swish', 0.13, 1.7 - i * 0.12));
  await c.faz(dur, (k, t) => {
    const v = 1 - k * 0.72, w = 0.05 + 0.4 * k ** 5;
    a += v * 0.5; gira.rotation.y = a * 1.6;
    fora.rotation.set(sin(t * 6.5) * w, 0, cos(t * 6.5) * w);
    fora.position.set(sin(t * 1.5) * 0.3 * s, chao.y, chao.z + cos(t * 1.5) * 0.1 * s);
    p.riso.x = 0.35 * meia(k, 0, 0.2);
  });
  c.som.fx('toc', 0.4, 0.8); c.som.cuic();
  const de = fora.rotation.z;
  await c.faz(0.9, (k) => { fora.rotation.z = de + (-1.18 - de) * mola(min(1, k * 1.4)); fora.position.x += 0.004 * s; fora.position.y = chao.y + 0.03 * k * e; gira.rotation.y += 0.12 * (1 - k); p.riso.x = 1; });
}
async function comBlocos(c: Palco): Promise<void> {
  const { s, p } = c, e = c.k * 1.05, L = 0.235 * e, z = 0.92 * s;
  c.foco(4.4, 2.8, 1.05);
  const bs: THREE.Group[] = [];
  c.depois = () => { if (bs.length) olha(c, 0, -0.16); };
  for (let i = 0; i < 4; i++) {
    const b = poe(c, (o) => bloco(o, i), (i % 2 ? 0.62 : -0.62) * s, 0, z, e); bs.push(b);
    const [x0, y1, g] = [b.position.x, c.chao + i * L, (i % 2 ? 0.16 : -0.14)];
    b.scale.setScalar(0.001);
    await c.faz(0.62, (k) => {
      const q = meia(k, 0.1, 0.85);
      b.scale.setScalar(e * max(0.01, min(1, mola(min(1, k * 2.4)))));
      b.position.set(x0 * (1 - q), y1 * q + sin(q * PI) * 0.28 * s, z); b.rotation.y = g * q;
      maos(c, min(1, (i ? 1 : k * 5)), b.position.x * 0.8, min(0.86 * s, b.position.y + L / 2), z - 0.06 * s, L * 0.62);
      p.riso.x = 0.3;
    });
    c.som.fx('toc', 0.45, tom([0, 2, 4, 7, 9][i]));
  }
  await solta(c);
  c.som.cuic();
  await c.faz(0.5, (_, t) => bs.forEach((b, i) => { b.position.x = sin(t * 16) * 0.012 * i * s; p.riso.x = 0.9; }));
  // a torre desaba e ela morre de rir
  c.som.fx('boing', 0.45, 0.8);
  const v = bs.map((_, i) => V(((i * 7) % 5 - 2) * 0.24 + 0.1, 0.5 + i * 0.12, 0.12 + (i % 2) * 0.2).multiplyScalar(s)), quica = bs.map(() => 0);
  let antes = 0;
  await c.faz(1.5, (_, t) => {
    const dt = t - antes; antes = t;
    bs.forEach((b, i) => { v[i].y -= 5.5 * s * dt; b.position.addScaledVector(v[i], dt); if (b.position.y < c.chao) { b.position.y = c.chao; v[i].y *= -0.36; v[i].x *= 0.55; v[i].z *= 0.55; if (++quica[i] === 1) c.som.fx(`pmad${1 + (i % 3)}`, 0.3, 1.2); } if (quica[i] < 2) b.rotation.y += v[i].x * dt * 6; });
    c.depois = () => olha(c, 0, 0.1); p.riso.x = 1;
  });
}
async function comUrso(c: Palco): Promise<void> {
  const { s, p } = c, e = c.k * 1.12;
  c.foco(4.0, 2.6, 1.05);
  const u = poe(c, ursinho, 0, 0, 0, e), ate = V(0, 0.36 * s, 0.64 * s + 0.06 * e);
  c.som.fx('pano1', 0.4);
  await c.faz(0.55, (k) => { u.scale.setScalar(max(0.001, e * mola(k))); u.position.set(-0.7 * s * (1 - meia(k)), ate.y + sin(k * PI) * 0.4 * s, ate.z + 0.1 * s); maos(c, meia(k, 0.4, 1), 0, ate.y + 0.27 * e, ate.z + 0.12 * e, 0.42 * e); });
  c.coracoes(5); c.som.cuic();
  const dur = 3.6;
  await c.faz(dur, (_, t) => {
    const q = envolve(t, dur), a = sin(t * 2.6) * 0.11 * q;
    p.lado.x = a; p.cabeca.x = 0.13 * q; p.riso.x = 0.95 * q;
    u.position.set(-sin(a) * 0.6 * s, ate.y, ate.z + 0.1 * s * (1 - q)); u.rotation.z = a; u.rotation.x = -0.12 * q;
    maos(c, 1, u.position.x, ate.y + 0.27 * e, ate.z + 0.15 * e, (0.42 - 0.2 * q) * e);
  });
  c.coracoes(4);
  await Promise.all([solta(c), some(c, u, 0.3)]);
}
async function comTrem(c: Palco): Promise<void> {
  const { s, p } = c, e = max(0.62, s) * 1.02, R = TRILHO * e;
  c.foco(4.4, 2.75, 0.95);
  const t0 = poe(c, (o) => trilho(o), 0, c.chao, 0, 0.001);
  await surge(c, t0, e);
  const vs = [0, 1, 2].map((i) => poe(c, (o) => trem(o, i), 0, 0, 0, e * 1.12));
  const anda = (a: number) => vs.forEach((v, i) => { const q = a - i * 0.385; v.position.set(sin(q) * R, c.chao + 0.026 * e, cos(q) * R); v.rotation.y = q + PI / 2; });
  let a = -1.5, bufa = 0, antes = 0;
  c.som.fx('sopro', 0.4, 1.9); c.som.fx('sopro', 0.4, 1.9, 0.28);
  c.depois = () => { const f = cos(a) > -0.2 ? sin(a) * 0.55 : 0; olha(c, f, -0.12); };
  await c.faz(6.6, (k, t) => {
    const v = 2.5 * meia(k, 0, 0.16) * (1 - meia(k, 0.86, 1)), dt = t - antes; antes = t;
    a += v * dt; anda(a);
    p.riso.x = 0.55;
    if ((bufa += dt * v) > 0.5) { bufa = 0; c.som.fx(`pmad${1 + Math.floor(Math.random() * 3)}`, 0.14, 1.7); c.solta('espuma', vs[0].position.clone().add(V(0, 0.42 * e, 0)), 0.03 * e, V(0, 0.45, 0), 0.7); }
  });
  c.som.fx('sineta', 0.3, 1.3);
  await Promise.all([some(c, t0), ...vs.map((v) => some(c, v))]);
}
/** "Brilha, brilha, estrelinha" nas teclas coloridas. */
async function comXilofone(c: Palco): Promise<void> {
  const { s, p } = c, e = c.k * 1.3, [y, z] = [0.5 * s, 0.86 * s];
  c.foco(4.0, 2.6, 1.02);
  const x = poe(c, (o) => { xilofone(o); for (const l of [-1, 1]) o.cor(0xa8713f, 0.6, 'madeira').barra([0.26 * l, 0.03, 0], [0.3 * l, -0.46, 0.02], 0.022); }, 0, y, z, 0.001);
  x.rotation.x = 0.34;
  const bs = [0, 1].map((i) => { const b = poe(c, baqueta, (i ? -0.16 : 0.16) * e, y + 0.2 * e, z, e); b.rotation.x = -0.75; return b; });
  void c.faz(0.4, (k) => { p.segura = [k, k]; });
  await surge(c, x, e);
  const GAMA = [0, 2, 4, 5, 7, 9, 11], notas = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], lugar = [V(0.16 * e, 0, 0), V(-0.16 * e, 0, 0)];
  c.depois = () => olha(c, 0, -0.1);
  const mao = () => bs.forEach((b, i) => p.pega[i as 0 | 1].set(b.position.x, b.position.y + 0.21 * e, b.position.z - 0.2 * e));
  mao();
  for (let n = 0; n < notas.length; n++) {
    const xn = (-0.3 + notas[n] * 0.1) * e, i = xn > 0.02 ? 0 : xn < -0.02 ? 1 : n % 2, dur = n % 7 === 6 ? 0.62 : 0.31, de = lugar[i].x;
    void c.faz(dur * 0.45).then(() => { c.som.fx('kal', 0.5, tom(GAMA[notas[n]] + 12)); c.som.fx('gloc', 0.14, tom(GAMA[notas[n]] - 5)); c.solta('brilho', V(xn, y + 0.3 * e, z + 0.1), 0.03 * e, V((Math.random() - 0.5) * 0.4, 0.9, 0.1), 0.7); });
    await c.faz(dur, (k) => { const q = meia(k, 0, 0.4); bs[i].position.x = de + (xn - de) * q; bs[i].position.y = y + (0.13 + 0.12 * (1 - sin(PI * min(1, k / 0.9)) ** 2)) * e; mao(); p.lado.x = 0.05 * sin((n + k) * 1.57); p.riso.x = 0.45; });
    lugar[i].x = xn;
  }
  await Promise.all([solta(c), some(c, x), ...bs.map((b) => some(c, b))]);
}
async function comCavalo(c: Palco): Promise<void> {
  const { s, p, capi, cam } = c, e = 1.72 * s, eixo = 0.745;
  c.foco(5.0, 3.1, 1.42);
  const h = new THREE.Group(), m = monta(cavalinho), banco = new THREE.Object3D(); m.position.y = -eixo; h.add(m, banco); c.g.add(h);
  h.position.set(0, eixo * e, -0.1); banco.position.set(-0.05, 0.535 - eixo - 0.1 / 1.72, 0); banco.rotation.y = PI / 2;
  p.marca();
  await surge(c, h, e, 0.4);
  let f = 0, a = 0, antes = 0, passo = 0;
  const pernas = [new Mola(-0.7, 10, 0.5), new Mola(-0.7, 9.4, 0.5)];
  const prende = (dt: number, w: number) => {
    h.rotation.z = sin(f) * a; h.position.x = -h.rotation.z * 0.72 * e; h.updateMatrixWorld(true);
    p.poe(new THREE.Matrix4().compose(banco.getWorldPosition(V()), banco.getWorldQuaternion(new THREE.Quaternion()), capi.raiz.scale.clone()));
    for (const i of [0, 1] as const) { m.localToWorld(p.pega[i].set(0.27, 0.6, i ? 0.13 : -0.13)); p.segura[i] = w; p.perna[i].x = pernas[i].passo(-0.95 - h.rotation.z * 0.8, dt); }
    p.peito.x = 0.1 + h.rotation.z * 0.9 * w; p.cabeca.x = h.rotation.z * 0.4;
    p.paraCamera(cam.position, w, dt); p.riso.x = 0.9 * w;
  };
  c.som.pulo(); capi.pular();
  await c.faz(0.6, (_, t) => { const dt = t - antes; antes = t; p.monta = max(0.0001, min(1, (t - 0.1) / 0.46)); p.senta = meia((t - 0.22) / 0.3); prende(dt, meia((t - 0.34) / 0.26)); });
  p.monta = 1; p.senta = 1; antes = 0;
  const dur = 5.6;
  await c.faz(dur, (_, t) => {
    const dt = t - antes; antes = t;
    a = 0.27 * envolve(t, dur, 0.9); f += dt * 5; prende(dt, 1);
    const n = Math.floor(f / PI); if (n !== passo) { passo = n; c.som.fx(n % 2 ? 'pmad1' : 'pmad3', 0.32, 1.15); if (n % 4 === 1) c.som.cuic(); }
  });
  antes = 0; c.som.pulo(); capi.pular();
  await c.faz(0.6, (_, t) => { const dt = t - antes; antes = t; p.monta = max(0.0001, 1 - min(1, max(0, (t - 0.1) / 0.46))); p.senta = 1 - meia((t - 0.06) / 0.3); prende(dt, 1 - meia(t / 0.15)); });
  p.monta = p.senta = 0; p.segura = [0, 0]; capi.raiz.position.set(0, 0, 0); capi.raiz.rotation.set(0, 0, 0);
  await some(c, h);
}
/** Uma capibarinha de brinquedo, que mora na casinha. */
const boneca = (o: Obra, vestido: number) => {
  const pelo = 0xa86f3e;
  o.cor(vestido, 0.85, 'pano').torno([[0.075, 0.015], [0.062, 0.06], [0.04, 0.11], [0.001, 0.12]], 0, 0, 0, 18).cor(pelo, 0.9, 'pano').bola(0.055, 0, 0.155, 0, 1, 0.95, 1).bola(0.036, 0, 0.142, 0.042, 1.1, 0.8, 0.8);
  for (const l of [-1, 1]) o.cor(pelo, 0.9, 'pano').bola(0.017, 0.038 * l, 0.2, 0).bola(0.018, 0.062 * l, 0.085, 0.02).cor(0x2f2a2c, 0.2).bola(0.008, 0.025 * l, 0.168, 0.046).cor(0x5a3a26, 0.9).bola(0.02, 0.03 * l, 0.012, 0.012, 1, 0.6, 1.3);
};
async function comCasinha(c: Palco): Promise<void> {
  const { s, p } = c, e = c.k * 1.12;
  c.foco(4.4, 3.0, 1.05);
  const h = poe(c, casinha, 0.72 * s, c.chao, 0.72 * s, 0.001); h.rotation.y = -0.3;
  await surge(c, h, e);
  c.som.fx('porta', 0.25, 1.6);
  const ds = [0xdf7f9b, 0x4fa9a0, 0xe8b13d].map((cor) => { const d = poe(c, (o) => boneca(o, cor), 0, 0, 0, 0.001); d.position.copy(h.position); return d; });
  const fim = ds.map((_, i) => V((-0.62 + i * 0.32) * s, c.chao, (1.02 + (i % 2) * 0.12) * s));
  c.depois = () => olha(c, -0.12, -0.2);
  await Promise.all(ds.map(async (d, i) => {
    await c.faz(0.05 + i * 0.35);
    c.som.fx('pop2', 0.35, 1.1 + i * 0.12);
    await c.faz(0.9, (k) => { d.scale.setScalar(max(0.001, e * 1.25 * min(1, k * 3))); d.position.lerpVectors(h.position, fim[i], k); d.position.y = c.chao + Math.abs(sin(k * PI * 3)) * 0.16 * s; d.rotation.y = -1 + k; });
  }));
  // dançam em roda e ela bate palmas
  c.capi.agir('palmas');
  [0, 4, 7, 12, 7, 4, 7, 12].forEach((n, i) => void c.faz(0.02 + i * 0.32).then(() => c.som.fx('caixinha', 0.3, tom(n - 12))));
  await c.faz(2.8, (k, t) => { ds.forEach((d, i) => { d.position.y = c.chao + Math.abs(sin(t * 5 + i * 0.9)) * 0.1 * s; d.rotation.y = sin(t * 3 + i) * 0.9 + (k > 0.6 ? (k - 0.6) * PI * 5 : 0); }); p.riso.x = 0.75; });
  await Promise.all(ds.map((d, i) => c.faz(0.6 + i * 0.12, (k) => { d.position.lerpVectors(fim[i], h.position, k); d.position.y = c.chao + Math.abs(sin(k * PI * 3)) * 0.14 * s; d.scale.setScalar(max(0.001, e * 1.25 * min(1, (1 - k) * 3))); })));
  c.som.fx('porta', 0.2, 1.8);
  await some(c, h);
}
async function comFoguete(c: Palco): Promise<void> {
  const { s, p, som } = c, e = c.k * 1.1;
  c.foco(5.2, 2.9, 1.4);
  const f = poe(c, foguete, 0.62 * s, 0, 0.95 * s, 0.001), chao = f.position.clone();
  await surge(c, f, e);
  c.depois = () => olha(c, 0.3, max(-0.1, min(0.5, f.position.y * 0.3)));
  for (let i = 0; i < 3; i++) { som.fx('kal', 0.45, tom(i * 2)); await c.faz(0.5, (k) => f.scale.set(e * (1 + 0.05 * sin(k * PI)), e * (1 - 0.07 * sin(k * PI)), e * (1 + 0.05 * sin(k * PI)))); }
  som.fx('kal', 0.5, tom(12)); som.fx('sopro', 0.6, 0.6); som.fx('vupt', 0.4, 0.7, 0.1);
  let q = 0, antes = 0;
  const fogo = (t: number, forca: number) => { const dt = t - antes; antes = t; if ((q += dt * 26 * forca) < 1) return; q = 0; const o = f.position.clone().add(V((Math.random() - 0.5) * 0.08 * e, 0.02, 0)); c.solta('brilho', o, 0.035 * e, V((Math.random() - 0.5) * 0.5, -1.2, 0.2), 0.45); if (f.position.y < 0.7) c.solta('espuma', o.setY(0.05), 0.06 * e, V((Math.random() - 0.5) * 1.7, 0.25, (Math.random() - 0.3) * 0.9), 0.8); };
  await c.faz(1.7, (k, t) => { f.position.y = 5.4 * s * k * k * k + sin(t * 40) * 0.006 * (1 - k); f.position.x = chao.x - 0.1 * s * k; fogo(t, 1); p.riso.x = meia(k, 0.2, 0.5); });
  c.capi.pular(); som.pulo();
  await c.faz(0.7);
  antes = 0; som.fx('estrelas', 0.35);
  // desce de paraquedas, balançando
  const para = poe(c, (o) => { for (let i = 0; i < 8; i++) o.cor(i % 2 ? 0xfdf6e9 : 0xd96a52, 0.85, 'pano').geo(new THREE.SphereGeometry(0.34, 6, 8, (i * PI) / 4, PI / 4, 0, PI * 0.42), new THREE.Matrix4().makeTranslation(0, 1.02, 0)); for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; o.cor(0xfdf6e9, 0.8).barra([0, 0.78, 0], [sin(a) * 0.32, 1.1, cos(a) * 0.32], 0.004); } }, 0, 0, 0, 1);
  f.add(para);
  await c.faz(2.4, (k, t) => { f.position.y = 5 * s * (1 - k) ** 1.5; f.rotation.z = sin(t * 2.6) * 0.16 * (1 - meia(k, 0.75, 1)); f.position.x = chao.x + sin(t * 2.6) * 0.07 * s; p.riso.x = 0.6; });
  som.fx('mole1', 0.4); f.rotation.z = 0;
  await some(c, para, 0.3);
  await some(c, f);
}
/** O ponto do mundo que aparece em (x, y) da tela, na profundidade z. */
export function naTela(cam: THREE.PerspectiveCamera, x: number, y: number, z: number): THREE.Vector3 { cam.updateMatrixWorld(); const p = V(x, y, 0.5).unproject(cam).sub(cam.position).normalize(); return cam.position.clone().addScaledVector(p, (z - cam.position.z) / p.z); }
export const linha = () => monta((o) => o.cor(0xfdf6e9, 0.8).barra([0, 0, 0], [0, 1, 0], 0.006));
export function estica(l: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3): void { const d = b.clone().sub(a), t = d.length(); l.position.copy(a); l.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); l.scale.set(1, t, 1); }
async function comPipa(c: Palco): Promise<void> {
  const { s, p } = c, e = 0.75 + 0.5 * s;
  c.foco(5.7, 3.1, 1.62);
  const k0 = poe(c, pipa, -0.4 * s, 0.9 * s, 0.6 * s, 0.001), fio = linha(); c.g.add(fio);
  const mao = V(), solto = k0.position.clone();
  const puxa = () => { c.p.palma(1, mao); estica(fio, mao, k0.localToWorld(V(0, 0.02, 0))); };
  c.depois = () => { olha(c, -0.22, 0.24); puxa(); };
  await surge(c, k0, e, 0.35);
  c.som.fx('sopro', 0.5, 0.9);
  const dur = 6.4;
  let ventou = false;
  await c.faz(dur, (k, t) => {
    const ceu = naTela(c.cam, -0.44, 0.4, -0.9), sobe = meia(k, 0, 0.22), desce = meia(k, 0.88, 1), laco = meia(k, 0.48, 0.66) * PI * 2;
    ceu.x += sin(t * 1.25) * 0.24 + sin(laco) * 0.42; ceu.y += sin(t * 2.5) * 0.1 - (1 - cos(laco)) * 0.24;
    if (!ventou && k > 0.46) { ventou = true; c.som.fx('sopro', 0.55, 1.15); c.som.cuic(); }
    k0.position.lerpVectors(solto, ceu, sobe * (1 - desce));
    k0.rotation.set(-0.12, 0.2 * sin(t * 1.1), 0.24 * cos(t * 1.25) + (k > 0.48 && k < 0.66 ? -laco : 0));
    p.ergue[1].x = 0.62 * envolve(t, dur, 0.5) + 0.06 * sin(t * 5); p.frente[1] = 0.3; p.riso.x = 0.45 + 0.5 * meia(k, 0.45, 0.55) * (1 - meia(k, 0.75, 0.85)); p.lado.x = 0.05 * sin(t * 1.25);
  });
  p.ergue[1].x = 0; p.frente[1] = -0.26; c.depois = null; fio.visible = false;
  await some(c, k0);
}
async function comBambole(c: Palco): Promise<void> {
  const { s, p, capi } = c, e = (1.86 + 0.3 * max(0, capi.peso)) * s;
  c.foco(4.3, 2.9, 1.08);
  const a = new THREE.Group(); a.add(monta((o) => bambole(o))); a.children[0].rotation.x = PI / 2; c.g.add(a);
  c.som.fx('vupt', 0.35);
  await c.faz(0.6, (k) => { a.scale.setScalar(e); a.position.y = (2.9 - 2.34 * meia(k)) * s; p.ergue[0].x = p.ergue[1].x = meia(k); });
  let f = 0, antes = 0, volta = 0;
  const dur = 5.4;
  let q = 0;
  c.depois = () => { const o = capi.osso(0); o.position.x -= sin(f) * 0.07 * s * q; o.position.z -= cos(f) * 0.05 * s * q; o.rotation.z += sin(f) * 0.085 * q; o.rotation.x -= cos(f) * 0.05 * q; };
  await c.faz(dur, (_, t) => {
    const dt = t - antes; antes = t; q = envolve(t, dur, 0.5); f += dt * 6.6;
    a.position.set(sin(f) * 0.1 * s * q, (0.56 + 0.035 * sin(f * 2)) * s, (cos(f) * 0.09 + 0.03) * s); a.rotation.set(cos(f) * -0.13 * q, a.rotation.y + dt * 4, sin(f) * 0.13 * q);
    p.ergue[0].x = p.ergue[1].x = 1 - 0.3 * Math.abs(sin(f / 2)); p.riso.x = 0.85;
    const n = Math.floor(f / (2 * PI)); if (n !== volta) { volta = n; c.som.fx('swish', 0.16, 1.15 + (n % 3) * 0.08); }
  });
  c.depois = null;
  await c.faz(0.7, (k) => { a.position.y = 0.56 * (1 - k * k) * s + 0.03 * e; a.rotation.x = 0.12 * sin(k * 20) * (1 - k); a.rotation.z = 0; p.ergue[0].x = p.ergue[1].x = 1 - meia(k); });
  c.som.fx('toc', 0.35, 0.9);
  await some(c, a);
}
/** Senta no banquinho e toca o começo de "Noite feliz". */
async function comPiano(c: Palco): Promise<void> {
  const { s, p, capi, cam } = c, e = 1.36 * s, giro = 1.12;
  c.foco(4.3, 3.1, 1.02);
  const h = poe(c, piano, 0.66 * s, 0, 0.02, 0.001); h.rotation.y = giro - PI;
  const eu = V(-0.36 * s, 0, -0.16 * s), r = capi.raiz, b = poe(c, banquinho, eu.x, 0, eu.z, 0.001);
  void surge(c, b, 1.25 * s);
  await surge(c, h, e);
  await c.faz(0.6, (k) => { const q = meia(k); r.position.set(eu.x * q, sin(k * PI) * 0.22 * s + 0.22 * s * q, eu.z * q); r.rotation.y = giro * q; p.senta = q; p.perna[0].x = p.perna[1].x = -1.15 * q; });
  h.updateMatrixWorld(true);
  const tecla = [V(), V()], bate = [0, 0];
  let antes = 0;
  const quadro = (dt: number) => { for (const i of [0, 1] as const) { bate[i] = max(0, bate[i] - dt * 5); h.localToWorld(p.pega[i].copy(tecla[i]).setY(0.44 + 0.055 * (1 - sin(bate[i] * PI)))); } p.paraCamera(cam.position, 0.85, dt); };
  const N = [[7, 1.5], [9, 0.5], [7, 1], [4, 2.3], [7, 1.5], [9, 0.5], [7, 1], [4, 2.3], [14, 2], [14, 1], [11, 2.3], [12, 2], [12, 1], [7, 2.6]], u = 0.29, dur = N.reduce((a, [, d]) => a + d * u, 0) + 0.2;
  tecla[0].set(-0.1, 0, 0.17); tecla[1].set(0.14, 0, 0.17);
  let quando = 0.15;
  N.forEach(([n, d], i) => { void c.faz(quando).then(() => { const m = i % 2 ? 0 : 1; tecla[m].x = (n - 9) * 0.028 * -1; bate[m] = 1; c.som.fx('caixinha', 0.42, tom(n - 12)); c.som.fx('kal', 0.24, tom(n - 12)); if (i % 4 === 0) c.som.fx('kal', 0.2, tom((n > 9 ? 7 : 0) - 12)); c.solta('brilho', h.localToWorld(V(0, 0.75, 0)), 0.035 * s, V((Math.random() - 0.5) * 0.5, 0.8, 0.2), 0.9); }); quando += d * u; });
  await c.faz(dur, (_, t) => { quadro(t - antes); antes = t; const q = envolve(t, dur, 0.3); p.segura = [q, q]; p.lado.x = 0.05 * sin(t * 1.8) * q; p.peito.x = 0.08 * q; p.riso.x = 0.35 * q; });
  p.segura = [0, 0];
  await c.faz(0.55, (k) => { const q = 1 - meia(k); r.position.set(eu.x * q, sin(k * PI) * 0.2 * s + 0.22 * s * q, eu.z * q); r.rotation.y = giro * q; p.senta = q; p.perna[0].x = p.perna[1].x = -1.15 * q; });
  r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); p.senta = 0;
  await Promise.all([some(c, h), some(c, b)]);
}

export const BRINQUEDOS: Brinquedo[] = [
  { id: 'bola', nome: 'Bola', preco: 40, nivel: 1, onde: 'quintal', faz: (o) => bola(o), brinca: comBola },
  { id: 'blocos', nome: 'Blocos', preco: 70, nivel: 2, onde: 'quarto', faz: (o) => PILHA.forEach(([x, y, z, r], i) => o.em(x, y, z, () => bloco(o, i), r)), brinca: comBlocos },
  { id: 'piao', nome: 'Pião', preco: 100, nivel: 3, onde: 'quarto', faz: piao, brinca: comPiao },
  { id: 'urso', nome: 'Ursinho', preco: 140, nivel: 5, onde: 'quarto', faz: ursinho, brinca: comUrso },
  { id: 'pipa', nome: 'Pipa', preco: 180, nivel: 7, onde: 'quintal', faz: (o) => o.em(0, 0.95, 0, () => pipa(o), 0, 1, 0, 0.18), brinca: comPipa },
  { id: 'bambole', nome: 'Bambolê', preco: 220, nivel: 9, onde: 'quintal', faz: (o) => o.em(0, 0.45, 0, () => bambole(o)), brinca: comBambole },
  { id: 'xilofone', nome: 'Xilofone', preco: 280, nivel: 11, onde: 'quarto', faz: (o) => o.em(0, 0.16, 0, () => { xilofone(o); for (const l of [-1, 1]) o.em(0.1 * l, 0.16, 0.06, () => baqueta(o), 0, 1, -1.5, 0.9 * l); }, 0, 1, 0.9), brinca: comXilofone },
  { id: 'trem', nome: 'Trenzinho', preco: 350, nivel: 13, onde: 'quarto', faz: (o) => { trem(o, 0); }, brinca: comTrem },
  { id: 'cavalo', nome: 'Cavalinho', preco: 430, nivel: 15, onde: 'quarto', faz: cavalinho, brinca: comCavalo },
  { id: 'casa', nome: 'Casinha', preco: 520, nivel: 17, onde: 'quarto', faz: casinha, brinca: comCasinha },
  { id: 'foguete', nome: 'Foguete', preco: 600, nivel: 19, onde: 'quintal', faz: foguete, brinca: comFoguete },
  { id: 'piano', nome: 'Piano', preco: 700, nivel: 20, onde: 'quarto', faz: piano, brinca: comPiano },
];
const GIRO: Record<string, number> = { trem: 1, cavalo: -0.35, piano: -0.4, casa: -0.3, blocos: -0.2 };
export const giroDe = (id: string) => GIRO[id] ?? -0.25;
export const retratosBrinquedos = (l: readonly Brinquedo[] = BRINQUEDOS): [string, THREE.Object3D, number][] => l.map((b) => [`br_${b.id}`, monta(b.faz), giroDe(b.id)]);
