/** As coisas da festa: o arco de balões, o painel do tema, as bandeirinhas, a mesa, o bolo que a criança monta, as velinhas, os presentes e as brincadeiras. */
import * as THREE from 'three';
import { Kit } from '../descobertas/kit';
import { busca } from '../descobertas/lista';
import { Obra, coracao, cordao, estrela, laco, reparte } from '../festas/obra';
import type { Bolo, Tema } from './dados';

type P3 = [number, number, number];
export type Desenha = (o: Obra) => void;
const { sin, cos, PI, max } = Math, OURO = 0xf2b93c, CREME = 0xfff6e4;
const claro = (c: number, q = 0.35): number => new THREE.Color(c).lerp(new THREE.Color(0xffffff), q).getHex();
const escuro = (c: number, q = 0.25): number => new THREE.Color(c).lerp(new THREE.Color(0x3a2418), q).getHex();
const pronta = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };

/** Os modelos do tema, do Caderno de descobertas. Sem sinal, a festa acontece do mesmo jeito, só sem eles. */
export async function traz(t: Tema): Promise<(Desenha | null)[]> {
  return Promise.all(t.l.map(async ([id, i]) => { try { const c = await busca(id); return (o: Obra) => c.f(new Kit(o), c.l[i].slice(2), i); } catch { return null; } }));
}
/** Um modelo do tema em pé no chão, com `alto` de altura (ou de largura, se for mais largo). */
export function dePe(f: Desenha | null, alto: number): THREE.Group {
  const g = new THREE.Group(); if (!f) return g;
  const m = pronta(f), cx = new THREE.Box3().setFromObject(m), t = cx.getSize(new THREE.Vector3()), k = alto / max(t.x, t.y), c = cx.getCenter(new THREE.Vector3());
  m.scale.setScalar(k); m.position.set(-c.x * k, -cx.min.y * k, -c.z * k); g.add(m); return g;
}

/* ---------- a decoração ---------- */
export const TOPO = 3.12;
export const painel = (t: Tema, f: Desenha | null): THREE.Group => pronta((o) => {
  const [fundo, a, b, c] = t.cores;
  o.cor(0xb8793f, 0.7, 'madeira'); for (const s of [-1, 1]) o.barra([s * 0.5, 0, -1.72], [s * 0.42, 1.5, -1.7], 0.035);
  o.cor(a, 0.6).tubo(0.92, 0.92, 0.05, 0, 1.92, -1.72, PI / 2, 0, 0, 56).cor(fundo, 0.8).tubo(0.84, 0.84, 0.06, 0, 1.92, -1.71, PI / 2, 0, 0, 56);
  for (let i = 0; i < 24; i++) { const q = (i / 24) * PI * 2; o.cor([b, CREME, c][i % 3], 0.5).bola(0.035, cos(q) * 0.88, 1.92 + sin(q) * 0.88, -1.66, 1, 1, 0.6); }
  for (let i = 0; i < 9; i++) { const q = i * 0.7 + 0.2, r = 0.64 + (i % 2) * 0.08; o.cor(claro(fundo, 0.5), 0.8).forma(estrela(5, 0.45), 0.01, cos(q) * r, 1.92 + sin(q) * r, -1.64, 0, 0, i, 0.045, 0.004); }
  if (f) o.encaixa(0, 2.02, -1.66, 0.6, f, -0.25, 0.4);
});
const CENTRO = 1.18, RAIO = 1.5;
/** O caminho do arco, do pé esquerdo (0) ao direito (1). */
function noArco(s: number): P3 { const l = CENTRO + PI * RAIO + CENTRO, d = s * l; if (d < CENTRO) return [-RAIO, d, -1.6]; if (d > l - CENTRO) return [RAIO, l - d, -1.6]; const a = PI - (d - CENTRO) / RAIO; return [cos(a) * RAIO, CENTRO + sin(a) * RAIO, -1.6]; }
export const MEIO_DO_ARCO = [0.16, 0.5, 0.84].map((s) => new THREE.Vector3(...noArco(s)));
/** Um terço do arco de balões: cada balão que a criança enche traz a sua parte. */
export const arco = (t: Tema, parte: number): THREE.Group => pronta((o) => {
  const [, a, b, c] = t.cores, L = [a, b, c, claro(a, 0.55), CREME]; o.s(); const n = 17;
  for (let i = 0; i < n; i++) {
    const s = (parte + (i + 0.5) / n) / 3, [x, y, z] = noArco(s), k = parte * n + i, r = 0.13 + ((k * 0.618) % 1) * 0.075, w = k * 2.4;
    o.cor(L[(k * 3) % 5], 0.18).bola(r, x + cos(w) * 0.07, max(r, y + sin(w) * 0.07), z + (k % 3) * 0.06, 1, 1.1, 1, 0, 0, sin(w) * 0.4, 18);
    if (k % 2) o.cor(L[(k * 3 + 2) % 5], 0.18).bola(r * 0.5, x + cos(w + 2.6) * 0.2, max(0.07, y + sin(w + 2.6) * 0.2), z + 0.14, 1, 1.1, 1, 0, 0, 0, 12);
  }
});
export const cilindro = (t: Tema): THREE.Group => pronta((o) => { const c = t.cores[1]; o.cor(c, 0.35).capsula(0.15, 0.34, 0, 0.34, 0).cor(escuro(c), 0.4).tubo(0.13, 0.15, 0.06, 0, 0, 0, 0, 0, 0, 24).cor(CREME, 0.5).aro(0.152, 0.014, 0, 0.3, 0, PI / 2).cor(OURO, 0.3).tubo(0.045, 0.06, 0.07, 0, 0.64, 0).tubo(0.022, 0.03, 0.08, 0, 0.7, 0).barra([0, 0.68, 0], [0.1, 0.7, 0.04], 0.014).bola(0.026, 0.11, 0.7, 0.045); });
/** O balão que cresce: o bico fica em y = 0 e, cheio, ele tem 30 centímetros de raio. */
export const CHEIO = 0.3;
export const balao = (c: number): THREE.Group => pronta((o) => o.cor(c, 0.14).torno([[0.0001, 0], [0.03, 0.012], [0.02, 0.035], [0.05, 0.075], [0.16, 0.17], [0.27, 0.32], [0.3, 0.44], [0.27, 0.57], [0.17, 0.67], [0.0001, 0.71]], 0, 0, 0, 34).cor(0xffffff, 0.1, 'liso', 0.35).bola(0.045, -0.14, 0.54, 0.205, 0.8, 1.5, 0.4, 0, -0.5, 0.5));
export const argolaDe = (r: number): THREE.Group => pronta((o) => o.cor(0xffc72e, 0.3, 'liso', 0.55).aro(r, 0.012, 0, 0, 0, 0, 0, 0, PI * 2, 48));

export const VAGAS = 7;
export const vagas = ((): P3[] => { const l: P3[] = []; reparte(cordao([[-1.5, TOPO, -1.2], [1.5, TOPO, -1.2]], 0.16), VAGAS, (p) => l.push(p)); return l; })();
export const varal = (): THREE.Group => pronta((o) => { o.cor(0xb8793f, 0.7, 'madeira'); for (const s of [-1, 1]) o.barra([s * 1.5, 0, -1.85], [s * 1.5, TOPO + 0.05, -1.2], 0.022); o.cor(CREME, 0.8).fio(cordao([[-1.5, TOPO, -1.2], [1.5, TOPO, -1.2]], 0.16), 0.01); });
/** Cada cor tem o seu desenho: quem confunde as cores também acerta. */
export const bandeira = (c: number, q: number): THREE.Group => pronta((o) => {
  const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.lineTo(0.15, -0.36); s.lineTo(0, -0.26); s.lineTo(-0.15, -0.36); s.closePath();
  o.cor(c, 0.8, 'pano').forma(s, 0.012, 0, 0, 0, 0, 0, 0, 1, 0.004).cor(CREME, 0.7); if (q === 0) o.tubo(0.06, 0.06, 0.012, 0, -0.13, 0.008, PI / 2, 0, 0, 24); else o.forma(q === 1 ? estrela(5, 0.45) : coracao(), 0.1, 0, -0.13, 0.014, 0, 0, 0, q === 1 ? 0.078 : 0.062, 0.01);
});

/* ---------- a mesa e o bolo ---------- */
export const MESA_Z = 0.05, ALTO = 0.52, RAIO_MESA = 0.52;
export const mesa = (t: Tema): THREE.Group => pronta((o) => {
  const [, a, b, , pano] = t.cores; o.cor(pano, 0.9, 'pano').torno([[0.47, 0], [0.495, 0.02], [0.49, 0.3], [0.5, 0.48], [0.49, 0.515], [0.46, 0.52], [0.0001, 0.52]], 0, 0, 0, 48);
  for (let i = 0; i < 18; i++) { const q = (i / 18) * PI * 2; o.cor(i % 2 ? a : b, 0.8, 'pano').em(sin(q) * 0.497, 0.47, cos(q) * 0.497, () => { const s = new THREE.Shape(); s.moveTo(-0.075, 0.03); s.lineTo(0.075, 0.03); s.lineTo(0, -0.13); s.closePath(); o.forma(s, 0.006, 0, 0, 0, 0, 0, 0, 1, 0.003); }, q); }
  o.cor(a, 0.6).aro(0.5, 0.012, 0, 0.5, 0, PI / 2, 0, 0, PI * 2, 48);
});
const MASSA = [0x7a4426, 0xf6d590, 0xf29bb2], COBRE = [0xfffaf0, 0x5d331f, 0xf67fae, 0x74c4ef];
/** Raio, altura e pé de cada andar (o prato é o chão). */
export const ANDAR = [{ r: 0.27, h: 0.15, y: 0.03 }, { r: 0.175, h: 0.13, y: 0.18 }] as const;
export const ALTURA = 0.31;
const andar = (o: Obra, i: 0 | 1, m: number, c: number | null): void => {
  const { r, h, y } = ANDAR[i], M = MASSA[m];
  o.cor(M, 0.9, 'pedra').tubo(r - 0.006, r - 0.006, h * 0.46, 0, y, 0, 0, 0, 0, 48).tubo(r - 0.006, r - 0.006, h * 0.44, 0, y + h * 0.56, 0, 0, 0, 0, 48).cor(CREME, 0.5).tubo(r, r, h * 0.12, 0, y + h * 0.45, 0, 0, 0, 0, 48);
  if (c === null) return; const C = COBRE[c], n = i ? 13 : 19;
  o.cor(C, 0.35).torno([[0.0001, y + h + 0.012], [r - 0.012, y + h + 0.012], [r + 0.007, y + h + 0.002], [r + 0.01, y + h - 0.03], [r - 0.004, y + h - 0.04]], 0, 0, 0, 48);
  for (let k = 0; k < n; k++) { const q = (k / n) * PI * 2, l = 0.028 + ((k * 0.618 + i * 0.3) % 1) * 0.05; o.capsula(0.019, l, sin(q) * (r + 0.001), y + h - 0.026 - l / 2, cos(q) * (r + 0.001)); }
};
const prato = (o: Obra): void => { o.cor(0xffffff, 0.25).torno([[0.0001, 0], [0.13, 0], [0.14, 0.008], [0.33, 0.018], [0.35, 0.03], [0.33, 0.03], [0.0001, 0.028]], 0, 0, 0, 44); };
/** O bolo até onde a criança já fez: quantos andares e se já tem cobertura. */
export const bolo = (b: Bolo, andares: number, cobre: boolean): THREE.Group => pronta((o) => { prato(o); if (andares > 0) andar(o, 0, b.a, cobre ? b.c : null); if (andares > 1) andar(o, 1, b.b, cobre ? b.c : null); });
const fatiado = (o: Obra, b: Bolo, a: number): void => {
  const { r, h, y } = ANDAR[0], s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r - 0.004, 0, a, false); s.lineTo(0, 0); const M = MASSA[b.a], f = (c: number, y0: number, alt: number, asp = 0.9): void => { o.cor(c, asp).forma(s, alt, 0, y0 + alt / 2, 0, -PI / 2, 0, 0, 1, 0, 24); };
  f(M, y, h * 0.45); f(CREME, y + h * 0.45, h * 0.12, 0.5); f(M, y + h * 0.57, h * 0.43); f(COBRE[b.c], y + h, 0.016, 0.35);
};
/** O que sobra do bolo depois de cada fatia (`a`: quanto sobra, em radianos). */
export const resto = (b: Bolo, a: number): THREE.Group => pronta((o) => { prato(o); if (a > 0.05) fatiado(o, b, a); });
/** Uma fatia no pratinho, com um enfeite em cima. */
export const fatia = (b: Bolo, a: number, q: number): THREE.Group => pronta((o) => {
  o.cor(0xffffff, 0.3).torno([[0.0001, 0], [0.09, 0], [0.15, 0.014], [0.15, 0.02], [0.0001, 0.012]], 0, 0, 0, 30).em(-0.13, -0.014, 0, () => { o.em(0, 0, 0, () => fatiado(o, b, Math.min(a, 1.35)), -Math.min(a, 1.35) / 2 + 0); });
  o.em(0.02, 0.195, 0, () => enfeite0(o, q), 0, 1.1);
});
export const ENFEITES = ['Morango', 'Brigadeiro', 'Estrela', 'Flor', 'Coração', 'Mirtilo'];
/** Os enfeites do bolo: o pé fica em y = 0. */
const enfeite0 = (o: Obra, q: number): void => {
  if (q === 0) { o.cor(0xe8303c, 0.3).torno([[0.0001, 0.058], [0.014, 0.05], [0.028, 0.02], [0.026, 0.004], [0.0001, 0]], 0, 0, 0, 16).cor(0xffe08a, 0.6); for (let i = 0; i < 9; i++) { const a = i * 2.4; o.bola(0.0028, cos(a) * 0.024, 0.014 + (i % 3) * 0.012, sin(a) * 0.024 * (1 - (i % 3) * 0.12)); } o.cor(0x5fb04a, 0.6); for (let i = 0; i < 5; i++) o.bola(0.011, cos(i * 1.257) * 0.014, 0.002, sin(i * 1.257) * 0.014, 1.3, 0.35, 1); }
  else if (q === 1) { o.cor(0x5a2e1a, 0.5).bola(0.027, 0, 0.024, 0); for (let i = 0; i < 16; i++) { const y = 1 - (i + 0.5) / 9, r = Math.sqrt(max(0, 1 - y * y)), a = i * 2.4; o.cor(i % 3 ? 0x3a1c10 : 0x8a5230, 0.5).capsula(0.003, 0.008, cos(a) * r * 0.027, 0.024 + y * 0.027, sin(a) * r * 0.027, a, i, 0); } }
  else if (q === 2) o.cor(0xffc72e, 0.35).forma(estrela(5, 0.48), 0.4, 0, 0.012, 0, -PI / 2, 0, 0, 0.032, 0.12);
  else if (q === 3) { for (let i = 0; i < 5; i++) o.cor(0xffffff, 0.5).bola(0.016, cos(i * 1.257) * 0.018, 0.011, sin(i * 1.257) * 0.018, 1, 0.6, 1); o.cor(0xffc72e, 0.5).bola(0.012, 0, 0.016, 0); }
  else if (q === 4) o.cor(0xf03c6a, 0.3).forma(coracao(), 0.4, 0, 0.013, 0, -PI / 2, 0, 0, 0.03, 0.15);
  else o.cor(0x4a5fc0, 0.4).bola(0.021, 0, 0.018, 0).cor(0x33438f, 0.5).aro(0.008, 0.003, 0, 0.038, 0, PI / 2);
};
export const enfeite = (q: number): THREE.Group => pronta((o) => enfeite0(o, q));
export const vela = (c: number): THREE.Group => pronta((o) => { o.cor(c, 0.4).tubo(0.009, 0.009, 0.1, 0, -0.01, 0, 0, 0, 0, 12).cor(0xffffff, 0.4); for (let i = 0; i < 4; i++) o.aro(0.0092, 0.0022, 0, 0.012 + i * 0.022, 0, PI / 2 + 0.3, 0, 0, PI * 2, 14); o.cor(0x3a2a22, 0.8).barra([0, 0.088, 0], [0, 0.102, 0], 0.0018); });
/** Os algarismos em linhas, de 0 a 1 (x, y). O desenho do caderno mora em outro pedaço do programa, que só chega depois. */
const TRACOS: [number, number][][] = [[[0.5, 0], [0.12, 0.2], [0, 0.5], [0.12, 0.8], [0.5, 1], [0.88, 0.8], [1, 0.5], [0.88, 0.2], [0.5, 0]], [[0.15, 0.75], [0.6, 1], [0.6, 0]], [[0.04, 0.78], [0.25, 0.97], [0.7, 0.97], [0.95, 0.75], [0.8, 0.5], [0, 0], [1, 0]], [[0.04, 0.88], [0.4, 1], [0.85, 0.88], [0.85, 0.62], [0.4, 0.53], [0.95, 0.4], [0.92, 0.12], [0.45, 0], [0, 0.12]], [[0.75, 0], [0.75, 1], [0, 0.3], [1, 0.3]], [[0.92, 1], [0.12, 1], [0.06, 0.56], [0.6, 0.62], [0.98, 0.36], [0.75, 0.04], [0.25, 0], [0, 0.12]], [[0.82, 0.96], [0.3, 0.72], [0.02, 0.32], [0.22, 0.03], [0.72, 0.02], [0.96, 0.3], [0.7, 0.55], [0.1, 0.42]], [[0, 1], [1, 1], [0.35, 0]], [[0.5, 0.54], [0.08, 0.76], [0.28, 1], [0.72, 1], [0.92, 0.76], [0.5, 0.54], [0, 0.26], [0.25, 0], [0.75, 0], [1, 0.26], [0.5, 0.54]], [[0.92, 0.58], [0.3, 0.45], [0.04, 0.7], [0.28, 0.98], [0.75, 0.98], [0.98, 0.66], [0.7, 0.22], [0.2, 0]]];
const algarismo = (o: Obra, n: number, y: number, z: number, h: number, c: number, g: number, asp: number): void => { const w = h * 0.62, p = TRACOS[n] ?? []; o.cor(c, asp); for (let j = 1; j < p.length; j++) o.barra([(p[j - 1][0] - 0.5) * w, y + (p[j - 1][1] - 0.5) * h, z], [(p[j][0] - 0.5) * w, y + (p[j][1] - 0.5) * h, z], g, g, 7); };
export const numero = (d: string, c: number): THREE.Group => pronta((o) => { o.cor(0xffffff, 0.5).tubo(0.005, 0.005, 0.06, 0, -0.03, 0, 0, 0, 0, 8); algarismo(o, +d, 0.085, 0, 0.115, c, 0.0165, 0.35); algarismo(o, +d, 0.085, 0.012, 0.115, claro(c, 0.6), 0.006, 0.4); o.cor(0x3a2a22, 0.8).barra([0, 0.155, 0], [0, 0.172, 0], 0.002); });
export const chama = (brilha = true): THREE.Group => pronta((o) => { o.cor(0xff9a2c, 0.3, 'liso', 0.9).torno([[0.0001, 0], [0.0085, 0.007], [0.0085, 0.014], [0.0035, 0.029], [0.0001, 0.038]], 0, 0, 0, 12).cor(0xfff0a0, 0.3, 'liso', 1.1).bola(0.0045, 0, 0.011, 0.005, 1, 1.5, 1); if (brilha) o.halo(0, 0.016, 0.01, 0xffb84a, 0.16, 0.3, 0.45); });

/* ---------- presentes e brincadeiras ---------- */
export function presente(c: number, fita: number): { g: THREE.Group; tampa: THREE.Group } {
  const g = pronta((o) => { o.cor(c, 0.55).cubo(0.26, 0.2, 0.26, 0, 0, 0, 0, 0, 0, 0.012).cor(fita, 0.4).cubo(0.05, 0.202, 0.266, 0, 0, 0, 0, 0, 0, 0.003).cubo(0.266, 0.202, 0.05, 0, 0, 0, 0, 0, 0, 0.003); });
  const tampa = pronta((o) => { o.cor(claro(c, 0.18), 0.55).cubo(0.285, 0.06, 0.285, 0, 0, 0, 0, 0, 0, 0.012).cor(fita, 0.4).cubo(0.052, 0.062, 0.29, 0, 0, 0, 0, 0, 0, 0.003).cubo(0.29, 0.062, 0.052, 0, 0, 0, 0, 0, 0, 0.003); laco(o, 0, 0.09, 0, 0.085, fita); });
  tampa.position.y = 0.195; g.add(tampa); return { g, tampa };
}
export type Mimo = 'chapeu' | 'cartao' | 'moedas' | 'bolo';
export const mimo = (q: Mimo, t: Tema, b: Bolo): THREE.Group => (q === 'bolo' ? fatia(b, 1.2, 0) : pronta((o) => {
  const [, a, c, d] = t.cores;
  if (q === 'chapeu') { o.cor(a, 0.7, 'pano').torno([[0.0001, 0.32], [0.012, 0.31], [0.13, 0]], 0, 0, 0, 34); for (let i = 0; i < 12; i++) o.cor(c, 0.9, 'pano').bola(0.026, cos(i * 0.5236) * 0.128, 0.008, sin(i * 0.5236) * 0.128); o.cor(d, 0.9, 'pano').bola(0.04, 0, 0.33, 0); for (let i = 0; i < 14; i++) { const y = 0.05 + ((i * 0.618) % 1) * 0.2, r = 0.13 * (1 - y / 0.32) + 0.004, w = i * 2.4; o.cor(i % 2 ? CREME : c, 0.6).bola(0.013, cos(w) * r, y, sin(w) * r, 1, 1, 1); } }
  else if (q === 'cartao') { o.cor(CREME, 0.8).cubo(0.24, 0.3, 0.012, 0, 0, 0, 0.12, 0, 0, 0.006).cor(a, 0.7).cubo(0.24, 0.3, 0.012, 0.0, 0, -0.03, -0.1, 0, 0, 0.006).cor(0xf03c6a, 0.35).forma(coracao(), 0.18, 0, 0.18, 0.03, 0.12, 0, 0, 0.072, 0.05); }
  else for (let i = 0; i < 9; i++) { const k = i < 5 ? 0 : i < 8 ? 1 : 2, x = [-0.09, 0.08, 0][k], n = k === 0 ? i : k === 1 ? i - 5 : 0; o.cor(i % 2 ? OURO : 0xffd45a, 0.2).tubo(0.075, 0.075, 0.024, x, n * 0.026, k === 2 ? 0.1 : 0, k === 2 ? 1.2 : 0, 0, 0, 30); }
}));
/** A estrela surpresa, pendurada pelo topo (y = 0). */
export const pote = (t: Tema): THREE.Group => pronta((o) => {
  const [, a, b, c] = t.cores; o.cor(0xe8d8b0, 0.9).barra([0, 1.9, 0], [0, 0, 0], 0.012).em(0, -0.4, 0, () => { o.cor(a, 0.8, 'pano').forma(estrela(5, 0.5), 0.22, 0, 0, 0, 0, 0, 0, 0.4, 0.05); for (let i = 0; i < 5; i++) { const q = PI / 2 + i * 1.2566; o.cor(i % 2 ? b : c, 0.8, 'pano').barra([cos(q) * 0.1, sin(q) * 0.1, 0.075], [cos(q) * 0.33, sin(q) * 0.33, 0.06], 0.03, 0.012); } o.cor(b, 0.6).bola(0.09, 0, 0, 0.08, 1, 1, 0.5); for (const s of [-1, 1]) o.cor(0x2a1a14, 0.3).bola(0.016, s * 0.034, 0.012, 0.12).cor(c, 0.9, 'pano').fio([[s * 0.2, -0.3, 0], [s * 0.24, -0.42, 0.03], [s * 0.2, -0.54, 0]], 0.014); });
});
export const fruta = (q: number): THREE.Group => pronta((o) => {
  if (q === 0) o.cor(0xe0303c, 0.25).torno([[0.0001, 0.01], [0.04, 0], [0.08, 0.05], [0.075, 0.11], [0.03, 0.125], [0.0001, 0.11]], 0, 0, 0, 22).cor(0x6a4020, 0.8).barra([0, 0.11, 0], [0.01, 0.155, 0], 0.006).cor(0x5fb04a, 0.6).bola(0.024, 0.03, 0.145, 0, 1.4, 0.4, 0.8, 0, 0, 0.4);
  else if (q === 1) o.cor(0xff962c, 0.6).bola(0.075, 0, 0.073, 0).cor(0x5fb04a, 0.6).bola(0.022, 0.012, 0.148, 0, 1.5, 0.4, 0.8);
  else if (q === 2) o.cor(0xffd93c, 0.45).fio([[-0.1, 0.07, 0], [-0.05, 0.03, 0], [0.03, 0.028, 0], [0.1, 0.075, 0]], 0.03).bola(0.026, -0.1, 0.07, 0).cor(0x6a4a24, 0.7).bola(0.017, 0.108, 0.083, 0);
  else { o.cor(0x7a3fb0, 0.35); for (const [x, y] of [[0, 0.03], [-0.034, 0.066], [0.034, 0.066], [-0.062, 0.104], [0, 0.104], [0.062, 0.104]]) o.bola(0.034, x, y, 0).bola(0.03, x * 0.7, y + 0.01, -0.035); o.cor(0x6a4020, 0.8).barra([0, 0.12, 0], [0.01, 0.17, 0], 0.007); }
});

/* ---------- as figuras dos botões ---------- */
export const FOTOS_NIVER = ['nv_bolo', 'nv_vela', ...[0, 1, 2].map((i) => `nv_m${i}`), ...[0, 1, 2, 3].map((i) => `nv_c${i}`), ...ENFEITES.map((_, i) => `nv_e${i}`)];
export function retratosNiver(so?: string[]): [string, THREE.Object3D, number, number][] {
  const faz = (id: string): THREE.Object3D => {
    const n = +id.slice(-1);
    if (id === 'nv_vela') { const g = vela(0xf27ab0), f = chama(false); f.position.y = 0.1; g.add(f); return g; }
    if (id === 'nv_bolo') { const b: Bolo = { a: 1, b: 2, c: 2, t: [] }, g = bolo(b, 2, true); for (let i = 0; i < 9; i++) { const e = enfeite(i % 3 ? 2 : 0), a = (i / 9) * PI * 2; e.position.set(cos(a) * 0.225, 0.19, sin(a) * 0.225); g.add(e); } for (let i = 0; i < 3; i++) { const v = vela([0x3f9fe0, 0xffc72e, 0x5fc070][i]), f = chama(false); f.position.y = 0.1; v.add(f); v.position.set((i - 1) * 0.07, ALTURA + 0.01, 0.02); v.scale.setScalar(1.5); g.add(v); } return g; }
    if (id[3] === 'm') return pronta((o) => andar(o, 0, n, null));
    if (id[3] === 'c') return pronta((o) => andar(o, 0, 1, n));
    const g = enfeite(n); g.scale.setScalar(8); if (!n) g.rotation.x = PI; // o morango da figura fica com a folhinha para cima
    /* pequenino demais, a câmera das figuras corta a frente dele */ return g;
  };
  return FOTOS_NIVER.filter((x) => !so || so.includes(x)).map((x) => [x, faz(x), -0.4, x === 'nv_vela' ? 0.05 : 0.42]);
}
