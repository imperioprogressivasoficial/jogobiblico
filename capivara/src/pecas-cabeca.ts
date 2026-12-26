import * as THREE from 'three';
import { anel, bola, cab, chapa, cilindro, cola, F, fita, flor, junta, laco, liso, MEIO, mistura, poe, sup, torno, touca, tubo, v3, type P3 } from './modela';
import { massa, metal, pano, type Tecido } from './estampas';
import type { Faz, Pedaco, Tinta } from './pecas';

const { PI, sin, cos, abs } = Math;
const G = PI / 180;
export const T = (g: THREE.BufferGeometry, m: THREE.Material): Pedaco => ({ g, m, em: 'cabeca' });
/** Ponto da pele da cabeça na direção dada, e para onde a pele olha. */
export function cabD(x: number, y: number, z: number, fora = 0): { p: THREE.Vector3; n: THREE.Vector3 } { const d = v3(x, y, z).normalize(); return { p: cab(Math.atan2(d.x, d.z), Math.asin(d.y), fora), n: d }; }
const perola = () => massa(0xfff8ee, { rug: 0.18 });
export const joia = (c: string | number) => massa(c, { rug: 0.08, brilho: 2.4 });
/** Beirada do gorro: alta na testa (não cobre a sobrancelha) e mais baixa atrás. */
const testa = (frente = 41, atras = 4) => (az: number) => mistura(frente, atras, liso(0.7, 2.5, abs(az))) * G;
/** Fita que acompanha a beirada. */
export const barrado = (borda: (az: number) => number, larg: number, fora: number, sobe = 0, esp = 0.03) => fita(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * 2 * PI; const el = borda(a > PI ? a - 2 * PI : a) + sobe; const p = cab(a > PI ? a - 2 * PI : a, el, fora); return { p, n: p.clone().sub(MEIO).normalize() }; }), larg, esp, { fecha: true, ru: 1.4, rv: 11 });
const pompom = (r: number, p: P3) => { const g = new THREE.SphereGeometry(r, 40, 30); const q = g.getAttribute('position'); for (let i = 0; i < q.count; i++) { const v = v3().fromBufferAttribute(q, i); const k = 1 + 0.07 * sin(v.x * 95) * sin(v.y * 90 + 1) * sin(v.z * 98 + 2) + 0.035 * sin(v.x * 190 + v.y * 170); q.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return g.translate(...p); };
/** Passadeira: arco de uma orelha à outra, na frente delas. */
const ARCO = 0.13;
const noArco = (a: number, fora = 0) => cabD(sin(a), cos(a), ARCO, fora);
const arco = (larg = 0.075, esp = 0.035) => fita(Array.from({ length: 49 }, (_, i) => noArco(((i / 48) * 2 - 1) * 1.62, 0.03)), (t) => larg * (0.6 + 0.4 * sin(t * PI)), esp, { ru: 0.6, rv: 6 });
/** Enfeite em pé em cima da passadeira, olhando para a frente. */
const emPe = (g: THREE.BufferGeometry, a: number, alto: number, inclina = 1) => { const { p } = noArco(a, 0); return g.rotateX(-0.12).rotateZ(-a * inclina).translate(p.x + sin(a) * alto, p.y + cos(a) * alto, p.z + 0.03); };
/** Chapéu sentado no alto, entre as orelhas. */
export const CHAO = 1.81;

export const CABECA: Record<string, Faz> = {
  gorro: (t) => {
    const b = testa(40, 6); const la: Tecido = 'trico';
    return [T(touca(b, (az, k) => 0.045 + 0.05 * (1 - k) + 0.012 * abs(cos(az * 13)) * k, { ru: 7, rv: 3 }), pano({ ...t, tec: la })), T(barrado(b, 0.17, 0.085, 0.05, 0.055), pano({ a: t.b, tec: la })), T(pompom(0.15, [0, 2.02, -0.05]), pano({ a: t.c, b: t.b, tec: 'veludo' }))];
  },
  bone: (t) => {
    const b = (az: number) => mistura(40, 32, liso(0.5, 2.8, abs(az))) * G;
    const aba = sup(40, 14, (u, v) => {
      const a = (u - 0.5) * 2 * 1.02; const p = cab(a, 41 * G, 0.045); const k = v < 0.5 ? v * 2 : (1 - v) * 2; const baixo = v > 0.5 ? 0.03 : 0;
      const l = 0.40 * Math.sqrt(Math.max(0, 1 - (a / 1.06) ** 2)) * k;
      return v3(p.x * (1 + k * 0.1), p.y + 0.02 - baixo * (1 - k * 0.6) - l * 0.2 - abs(a) ** 2 * k * 0.05, p.z + l);
    }, { ru: 3, rv: 2, vira: true });
    const gomos = [0, 1, 2].map((i) => fita(Array.from({ length: 30 }, (_, j) => { const el = mistura(42, 138, j / 29) * G; const az = (i * 60 - 60) * G; const n = v3(cos(el) * sin(az), sin(el), cos(el) * cos(az)); return { p: cabD(n.x, n.y, n.z, 0.045 + 0.062 * sin((j / 29) * PI)).p, n }; }), 0.014, 0.012));
    return [T(touca(b, (_, k) => 0.045 + 0.062 * sin(Math.min(1, (1 - k) * 1.5 + 0.02) * PI * 0.5), { ru: 7, rv: 2.4 }), pano({ ...t, lado: THREE.DoubleSide })), T(aba, pano({ a: t.b, lado: THREE.DoubleSide })), T(junta([...gomos, bola(0.04, { p: [0, 1.985, -0.04], e: [1, 0.6, 1] })]), pano({ a: t.b })),
      T(cola(chapa(F.redondo(0.085), 0.03), cab(0, 56 * G, 0.115), v3(0, 0.75, 1)), pano({ a: t.c })), T(cola(chapa(F.estrela(0.06), 0.03), cab(0, 56 * G, 0.135), v3(0, 0.75, 1)), pano({ a: t.b }))];
  },
  /** Só na bicicleta e na moto: casca grossa, frisos de ar, beirada e a tira que fecha embaixo do queixo. */
  capacete: (t) => {
    const b = (az: number) => mistura(43, 20, liso(0.6, 2.7, abs(az))) * G;
    const frisos = [-34, 0, 34].map((g) => fita(Array.from({ length: 30 }, (_, j) => { const el = mistura(58, 146, j / 29) * G; const az = g * G; const n = v3(cos(el) * sin(az), sin(el), cos(el) * cos(az)); return { p: cabD(n.x, n.y, n.z, 0.115 + 0.04 * Math.min(1, 1.6 * sin((j / 29) * PI))).p, n }; }), 0.1, 0.035));
    const tira = [1, -1].map((s) => tubo(Array.from({ length: 12 }, (_, i) => { const p = cabD(s * sin(0.86 + i * 0.165), cos(0.86 + i * 0.165), 0.12 + i * 0.045, 0.035).p; return [p.x, p.y, p.z] as P3; }), 0.034, { n: 8 }));
    return [T(touca(b, (_, k) => 0.07 + 0.075 * sin(Math.min(1, (1 - k) * 1.5 + 0.02) * PI * 0.5), { ru: 7, rv: 2.4 }), massa(0xf0463b, { rug: 0.28 })), T(junta(frisos), massa(0xfff4e0, { rug: 0.35 })), T(barrado(b, 0.075, 0.085, 0.015, 0.05), massa(0x3a4a63, { rug: 0.5 })), T(junta(tira), massa(0x3a4a63, { rug: 0.6 }))];
  },
  boina: (t) => {
    const c = torno([[0, 0.17], [0.16, 0.172], [0.31, 0.14], [0.40, 0.07], [0.405, 0.015], [0.33, -0.035], [0.27, -0.05]], { n: 48, ru: 9, rv: 3, onda: (a, v) => 0.016 * sin(a * 9) * liso(0.4, 0.8, v) });
    const tomba: P3 = [0.1, 0, -0.2];
    return [T(poe(c, { g: tomba, p: [0.04, 1.885, -0.03] }), pano({ ...t, tec: t.est === 'liso' ? 'veludo' : 'algodao' })), T(poe(anel(0.285, 0.036, { e: [1, 1.3, 1] }), { g: tomba, p: [0.035, 1.84, -0.03] }), pano({ a: t.b })), T(tubo([[0.075, 2.05, -0.04], [0.085, 2.1, -0.04], [0.11, 2.13, -0.04]], 0.02, { n: 8 }), pano({ a: t.b }))];
  },
  praia: (t) => {
    const copa = torno([[0, 0.27], [0.12, 0.265], [0.23, 0.22], [0.275, 0.12], [0.285, 0], [0.285, 0], [0.4, -0.015], [0.56, 0.0], [0.67, 0.03], [0.685, 0.02], [0.67, 0.008], [0.5, -0.03], [0.285, -0.03]], { n: 64, ru: 9, rv: 4, cai: (a, r) => 0.035 * sin(a * 3 + 1) * liso(0.4, 0.68, r) });
    const l = laco(0.14, { pontas: true });
    const fitaL = torno([[0.283, 0.105], [0.3, 0.1], [0.306, 0.01], [0.29, -0.006]], { n: 48, ru: 8, rv: 0.6 });
    const sobe = (g: THREE.BufferGeometry) => poe(g, { g: [-0.06, 0, 0], p: [0, CHAO + 0.02, -0.04] });
    return [T(sobe(copa), pano({ a: 'pessego', tec: 'palha' })), T(sobe(fitaL), pano(t)), T(sobe(junta([l.fita, l.no]).rotateY(0.5).translate(0.15, 0.05, 0.29)), pano({ ...t, a: t.b, b: t.a }))];
  },
  cartola: (t) => {
    const sobe = (g: THREE.BufferGeometry) => poe(g, { g: [-0.07, 0, -0.1], p: [0.02, CHAO + 0.01, -0.04] });
    return [T(sobe(torno([[0, 0.42], [0.28, 0.42], [0.28, 0.42], [0.3, 0.41], [0.31, 0.39], [0.265, 0.2], [0.27, 0], [0.27, 0], [0.36, -0.01], [0.42, 0.03], [0.435, 0.025], [0.42, 0.0], [0.35, -0.035], [0.265, -0.03]], { n: 56, ru: 9, rv: 5 })), pano({ ...t, tec: 'veludo' })), T(sobe(torno([[0.266, 0.12], [0.283, 0.115], [0.287, 0.015], [0.272, 0]], { n: 48, ru: 8, rv: 0.6 })), pano({ a: t.b, tec: 'cetim' })),
      T(sobe(cola(chapa(F.caixa(0.1, 0.1, 0.02), 0.03), v3(0, 0.06, 0.285), v3(0, 0, 1))), metal())];
  },
  vaqueiro: (t) => {
    const aba = (a: number, r: number) => 0.20 * liso(0.33, 0.62, r) * cos(a * 2 + PI) + 0.02 * liso(0.33, 0.6, r);
    const sobe = (g: THREE.BufferGeometry) => poe(g, { g: [-0.05, 0, 0], p: [0, CHAO + 0.02, -0.04] });
    const copa = torno([[0, 0.24], [0.1, 0.26], [0.2, 0.3], [0.245, 0.24], [0.27, 0.12], [0.285, 0], [0.285, 0], [0.42, -0.01], [0.56, 0], [0.62, 0.012], [0.625, 0], [0.56, -0.025], [0.42, -0.035], [0.28, -0.03]], { n: 64, ez: 1.02, ru: 8, rv: 4, cai: (a, r) => aba(a, r) - 0.07 * liso(0.21, 0.02, r) * abs(cos(a)) ** 2 });
    return [T(sobe(copa), pano({ ...t, tec: 'couro' })), T(sobe(torno([[0.272, 0.085], [0.293, 0.08], [0.3, 0.01], [0.285, 0]], { n: 48, ru: 8, rv: 0.5 })), pano({ a: t.b, tec: 'couro' })), T(sobe(cola(chapa(F.estrela(0.075), 0.035), v3(0, 0.045, 0.3), v3(0, 0, 1))), metal())];
  },
  coroinha: (t) => {
    const R = 0.285; const n = 8; const sobe = (g: THREE.BufferGeometry) => poe(g, { g: [-0.08, 0, 0], p: [0, CHAO + 0.02, -0.04] });
    const alto = (a: number) => 0.13 + 0.15 * abs(cos((a * n) / 2)) ** 1.4;
    const corpo = sup(128, 9, (u, v) => { const a = u * 2 * PI; const h = alto(a); const l: [number, number][] = [[R, 0], [R + 0.018, 0.01], [R + 0.022, h * 0.5], [R + 0.032, h - 0.01], [R + 0.028, h], [R + 0.018, h - 0.008], [R + 0.004, h * 0.5], [R - 0.008, 0.01], [R, 0], [R, 0]]; const [r, y] = l[Math.round(v * 9)]; return v3(sin(a) * r, y, cos(a) * r); }, { fecha: true });
    const pontas = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return bola(0.034, { p: [sin(a) * (R + 0.03), 0.30, cos(a) * (R + 0.03)], n: 14 }); });
    const pedras = (k: number) => junta(Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === k).map((i) => { const a = (i / n) * 2 * PI; return cola(bola(0.038, { e: [1, 1.25, 0.5], n: 14 }), v3(sin(a) * (R + 0.026), 0.115, cos(a) * (R + 0.026)), v3(sin(a), 0, cos(a))); }));
    return [T(sobe(junta([corpo, anel(R + 0.012, 0.024, { n: 64, p: [0, 0.015, 0] }), ...pontas])), metal(t.est === 'prata' ? 'prata' : 'ouro', 0.2)), T(sobe(pedras(0)), joia(t.a)), T(sobe(pedras(1)), joia(t.b)), T(sobe(torno([[0, 0.17], [0.16, 0.16], [0.27, 0.04], [0.27, 0]], { n: 32, onda: (a) => 0.02 * cos(a * 8) })), pano({ a: t.a, tec: 'veludo' }))];
  },
  tiara: (t) => {
    const pts = Array.from({ length: 81 }, (_, i) => { const u = (i / 80) * 2 - 1; return { u, a: u * 1.35, h: 0.05 + 0.20 * Math.exp(-((u / 0.2) ** 2)) + 0.10 * Math.exp(-(((abs(u) - 0.4) / 0.11) ** 2)) + 0.05 * Math.exp(-(((abs(u) - 0.7) / 0.08) ** 2)) }; });
    const folha = sup(80, 5, (u, v) => { const q = pts[Math.round(u * 80)]; const { p, n } = noArco(q.a, 0.02); const k = [0, 0.9, 1, 0.9, 0, 0][Math.round(v * 5)]; const f = [0.018, 0.014, 0, -0.014, -0.018, 0.018][Math.round(v * 5)]; return p.add(v3(n.x * 0.35, 1, 0.12).normalize().multiplyScalar(q.h * k * (1 - 0.35 * abs(q.u)))).add(v3(0, 0, f)); }, {});
    const pe = (u: number, alto: number) => { const { p, n } = noArco(u * 1.35, 0.02); const h = pts[Math.round((u + 1) * 40)].h * alto * (1 - 0.35 * abs(u)); return p.add(v3(n.x * 0.35, 1, 0.12).normalize().multiplyScalar(h)); };
    return [T(junta([folha, arco(0.05, 0.04)]), metal(t.est === 'prata' ? 'prata' : 'ouro', 0.2)), T(junta([cola(chapa(F.coracao(0.05), 0.04), pe(0, 0.55).add(v3(0, 0, 0.025)), v3(0, 0.1, 1)), ...[-0.4, 0.4].map((u) => cola(chapa(F.gota(0.036), 0.03), pe(u, 0.5).add(v3(0, 0, 0.02)), v3(u, 0.1, 1)))]), joia(t.a)),
      T(junta([0, -0.4, 0.4, -0.7, 0.7].map((u) => bola(u ? 0.022 : 0.03, { p: pe(u, 1.02).toArray() as P3, n: 12 }))), perola()), T(junta([-0.22, 0.22, -0.56, 0.56].map((u) => bola(0.02, { p: pe(u, 0.5).add(v3(0, 0, 0.02)).toArray() as P3, n: 12 }))), joia(t.b))];
  },
  lacao: (t) => {
    const l = laco(0.27, { pontas: true, dobras: 2 }); const f = (g: THREE.BufferGeometry) => poe(g, { g: [-0.2, 0, 0], p: [0, 1.93, 0.05] });
    return [T(f(l.fita), pano({ ...t, tec: t.est === 'liso' ? 'cetim' : 'algodao', lado: THREE.DoubleSide })), T(f(l.no), pano({ a: t.b, tec: 'cetim' })), T(arco(0.05), pano({ a: t.b, tec: 'cetim' }))];
  },
  lacinhos: (t) => {
    const um = (s: number) => { const l = laco(0.155, { pontas: true }); const { p, n } = cabD(s * 0.62, 0.70, 0.42, 0.075); const d = n.clone().add(v3(0, 0, 1.1)); return [cola(l.fita, p, d, s * -0.55), cola(l.no, p, d, s * -0.55)]; };
    const [a, b] = [um(1), um(-1)];
    return [T(junta([a[0], b[0]]), pano({ ...t, lado: THREE.DoubleSide })), T(junta([a[1], b[1]]), pano({ a: t.b }))];
  },
  passadeira: (t) => {
    const f = { flores: 0, estrelas: 1, coracoes: 2, borboletas: 3, cruzes: 4, luas: 5 }[t.est] ?? 0;
    const l: Pedaco[] = [T(arco(0.085), pano({ a: t.a, tec: 'cetim' }))];
    const angs = [-0.86, -0.44, 0, 0.44, 0.86];
    if (t.est === 'perolas') return [...l, T(junta(Array.from({ length: 15 }, (_, i) => { const a = (i / 7 - 1) * 1.2; return emPe(bola(0.062 - 0.02 * abs(a), { n: 18 }), a, 0.055 - 0.012 * abs(a)); })), perola())];
    if (f === 0) { const fl = angs.map((a, i) => { const q = flor(i === 2 ? 0.135 : 0.105, 6); return { p: emPe(q.petalas, a, 0.09), m: emPe(q.miolo, a, 0.09), i }; }); l.push(T(junta(fl.filter((x) => x.i % 2 === 0).map((x) => x.p)), pano({ a: t.b })), T(junta(fl.filter((x) => x.i % 2).map((x) => x.p)), pano({ a: t.c })), T(junta(fl.map((x) => x.m)), pano({ a: 'amarelo' }))); }
    else if (f === 3) { const asa = (s: number) => poe(chapa(F.asa(0.16), 0.025), { e: [s, 1, 1], g: [0, s * -0.35, 0] }); l.push(T(junta([-0.6, 0, 0.6].flatMap((a) => [1, -1].map((s) => emPe(asa(s), a, 0.15)))), pano({ a: t.b, tec: 'cetim' })), T(junta([-0.6, 0, 0.6].map((a) => emPe(poe(new THREE.CapsuleGeometry(0.02, 0.12, 6, 12), {}), a, 0.14))), pano({ a: t.c }))); }
    else { const s = [F.estrela, F.estrela, F.coracao, F.coracao, (r: number) => F.cruz(r), (r: number) => F.estrela(r, 8, 0.7)][f]; l.push(T(junta([-0.7, 0, 0.7].map((a) => emPe(chapa(s(a ? 0.095 : 0.135), 0.05), a, a ? 0.1 : 0.13))), f === 1 || f === 4 ? metal() : pano({ a: t.b, tec: 'cetim' })), T(junta([-1, -0.35, 0.35, 1].map((a) => emPe(bola(0.032, { n: 14 }), a, 0.05))), pano({ a: t.c, tec: 'cetim' }))); }
    return l;
  },
  jardim: (t) => {
    const q = 15; const P = (i: number, f = 0.07) => { const a = (i / q) * 2 * PI; const n = v3(sin(a) * 0.66, 0.72 - 0.05 * cos(a), cos(a) * 0.66); return cabD(n.x, n.y, n.z, f); };
    const [p1, p2, m, fo]: THREE.BufferGeometry[][] = [[], [], [], []];
    for (let i = 0; i < q; i++) { const { p, n } = P(i); const g = i % 3 === 0; const f = flor(g ? 0.125 : 0.085, g ? 6 : 5); (i % 3 === 1 ? p2 : p1).push(cola(f.petalas, p, n, i)); m.push(cola(f.miolo, p.clone(), n, i)); for (const k of [0.33, 0.66]) { const w = P(i + k, 0.045); fo.push(cola(poe(chapa(F.folha(0.075), 0.018), { g: [0.4, 0, 0] }), w.p, w.n, i * 2.1 + k * 5)); } }
    return [T(junta(p1), pano({ a: t.a, tec: 'veludo' })), T(junta(p2), pano({ a: t.b, tec: 'veludo' })), T(junta(m), pano({ a: t.c === 'verde' ? 'amarelo' : t.c })), T(junta([...fo, tubo(Array.from({ length: 24 }, (_, i) => P((i / 24) * q, 0.03).p), 0.028, { fecha: true, n: 64 })]), pano({ a: 'verde' }))];
  },
  toalha: (t) => { // toalhinha enrolada depois do banho
    const b = testa(40, 14);
    const volta = (de: number, h: number, g: number) => { const p = Array.from({ length: 40 }, (_, i) => { const a = (i / 39 - 0.5) * 2 * PI * 0.98 + de; const az = a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; return cab(az, b(az) + (h + 0.12 * cos(a - de)) , 0.075); }); return tubo(p, (u) => g * (0.75 + 0.35 * sin(u * PI)), { n: 80, l: 14, ru: 8, rv: 1.4 }); };
    const topo = sup(44, 20, (u, v) => { const a = u * 2 * PI + v * 2.6; const r = 0.3 * (1 - v) ** 0.8 * (1 + 0.09 * cos(u * 2 * PI * 5)) + 0.045 * sin(v * PI); return v3(sin(a) * r + 0.10 * v * v, 1.86 + 0.24 * sin(v * PI * 0.5), cos(a) * r - 0.04 - 0.05 * v); }, { fecha: true, ru: 7, rv: 2.4, vira: true });
    const m = pano({ ...t, tec: 'veludo', lado: THREE.DoubleSide });
    return [T(touca(b, 0.05), m), T(junta([volta(0.25, 0.08, 0.085), volta(-0.5, 0.2, 0.07)]), m), T(topo, m), T(bola(0.075, { p: [0.12, 2.09, -0.1], e: [1.1, 0.9, 1] }), pano({ a: t.b, tec: 'veludo' })), T(tubo(Array.from({ length: 30 }, (_, i) => { const az = (i / 30) * 2 * PI - PI; return cab(az, b(az) - 0.02, 0.07); }), 0.022, { fecha: true, n: 80 }), pano({ a: t.b, tec: 'veludo' }))];
  },
  marinheiro: (t) => {
    const sobe = (g: THREE.BufferGeometry) => poe(g, { g: [-0.1, 0, -0.14], p: [0.03, CHAO + 0.02, -0.04] });
    const l = laco(0.1, { pontas: true });
    return [T(sobe(torno([[0, 0.21], [0.2, 0.2], [0.36, 0.16], [0.39, 0.12], [0.36, 0.09], [0.29, 0.07]], { n: 48, ru: 9, rv: 3 })), pano({ ...t })), T(sobe(torno([[0.275, -0.02], [0.3, -0.02], [0.318, 0.04], [0.31, 0.1], [0.29, 0.105]], { n: 48, ru: 8, rv: 0.6 })), pano({ a: t.b })), T(sobe(anel(0.322, 0.012, { p: [0, 0.045, 0] })), pano({ a: t.c })), T(sobe(junta([l.fita, l.no]).translate(0, 0.04, 0.35)), pano({ a: t.c })), T(sobe(pompom(0.06, [0, 0.23, 0])), pano({ a: t.c, tec: 'veludo' }))];
  },
  bichinho: (t) => {
    const b = testa(41, -6); const q = t.est; const m = pano({ a: t.a, tec: 'veludo' }); const d = pano({ a: t.b, tec: 'veludo' });
    const l: Pedaco[] = [T(touca(b, (_, k) => 0.05 + 0.03 * (1 - k)), m), T(barrado(b, 0.075, 0.07, 0.01, 0.05), d)];
    const nasce = (a: number, f = 0.05) => cabD(sin(a), cos(a), 0.05, f).p;
    if (q === 'coelho') for (const s of [1, -1]) { const p = nasce(0.32 * s); const o = (r: number, z: number) => poe(bola(1, { e: [0.105 * r, 0.3 * r, 0.05], n: 26 }), { p: [0, 0.25, z], g: [0, 0, 0] }).rotateZ(-0.22 * s).translate(p.x, p.y, p.z); l.push(T(o(1, 0), m), T(o(0.72, 0.026), d)); }
    else if (q === 'gato') for (const s of [1, -1]) { const p = nasce(0.42 * s, 0.03); const o = (r: number, z: number) => torno([[0, 0.27 * r], [0.03 * r, 0.25 * r], [0.13 * r, 0.04], [0.15 * r, -0.03]], { n: 28, ez: 0.42 }).rotateZ(-0.3 * s).translate(p.x, p.y, p.z + z); l.push(T(o(1, 0), m), T(o(0.7, 0.034), d)); }
    else if (q === 'urso' || q === 'panda') for (const s of [1, -1]) { const p = nasce(0.5 * s, 0.08); l.push(T(bola(0.125, { e: [1, 1, 0.55], p: p.toArray() as P3 }), m), T(bola(0.08, { e: [1, 1, 0.5], p: [p.x, p.y, p.z + 0.04] }), d)); }
    else if (q === 'sapo') for (const s of [1, -1]) { const p = nasce(0.34 * s, 0.1); l.push(T(bola(0.13, { p: p.toArray() as P3 }), m), T(bola(0.092, { p: [p.x, p.y + 0.01, p.z + 0.062], e: [1, 1, 0.7] }), pano({ a: 'branco' })), T(bola(0.05, { p: [p.x, p.y + 0.015, p.z + 0.12], e: [1, 1, 0.5] }), massa('preto', { rug: 0.15 }))); }
    else if (q === 'leao') { const j: THREE.BufferGeometry[] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; const az = a > PI ? a - 2 * PI : a; const p = cab(az, b(az) + 0.09, 0.075); j.push(cola(poe(bola(0.1, { e: [0.72, 1, 0.8], n: 14 }), {}), p, p.clone().sub(MEIO))); } l.push(T(junta(j), d)); for (const s of [1, -1]) { const p = nasce(0.42 * s, 0.08); l.push(T(bola(0.095, { e: [1, 1, 0.55], p: p.toArray() as P3 }), m)); } }
    else for (const s of [1, -1]) { const p = nasce(0.3 * s, 0.03); l.push(T(tubo([p, v3(p.x + 0.03 * s, p.y + 0.13, p.z), v3(p.x + 0.1 * s, p.y + 0.2, p.z + 0.03)], 0.018, { n: 14 }), pano({ a: 'preto' })), T(bola(0.05, { p: [p.x + 0.1 * s, p.y + 0.21, p.z + 0.03] }), d)); }
    return l;
  },
  bombeiro: (t) => {
    const b = (az: number) => mistura(41, 20, liso(0.6, 2.8, abs(az))) * G;
    const crista = fita(Array.from({ length: 40 }, (_, i) => { const e = mistura(44, 155, i / 39) * G; const n = v3(0, sin(e), cos(e)); return { p: cabD(0, n.y, n.z, 0.115).p, n }; }), 0.06, 0.075);
    const beira = sup(72, 8, (u, v) => { const a = u * 2 * PI - PI; const p = cab(a, b(a), 0.05); const w = 0.11 + 0.17 * liso(1.9, 3, abs(a)) + 0.05 * liso(0.9, 0, abs(a)); const k = [0, 0.5, 0.95, 1, 0.95, 0.5, 0, 0, 0][Math.round(v * 8)]; const h = [0.02, 0.018, 0.012, 0, -0.012, -0.012, -0.012, 0, 0.02][Math.round(v * 8)]; const d = v3(sin(a), 0, cos(a)); return p.addScaledVector(d, w * k).add(v3(0, h - 0.05 * k, 0)); }, { fecha: true, vira: true });
    return [T(junta([touca(b, 0.085), crista, beira]), massa(t.a, { rug: 0.32 })), T(cola(chapa(F.caixa(0.2, 0.22, 0.07), 0.035), cab(0, 57 * G, 0.135), v3(0, 0.7, 1)), massa(t.b, { rug: 0.4 })), T(cola(chapa(t.est === 'cruzes' ? F.cruz(0.075) : t.est === 'coracoes' ? F.coracao(0.065) : F.estrela(0.075), 0.03), cab(0, 57 * G, 0.16), v3(0, 0.7, 1)), metal())];
  },
  cozinheiro: (t) => {
    const sobe = (g: THREE.BufferGeometry) => poe(g, { g: [-0.06, 0, 0.1], p: [-0.02, CHAO, -0.04] });
    return [T(sobe(torno([[0, 0.47], [0.2, 0.46], [0.36, 0.38], [0.385, 0.29], [0.31, 0.19], [0.27, 0.15]], { n: 72, ru: 9, rv: 4, onda: (a, v) => 0.055 * cos(a * 10) * sin(v * PI) })), pano(t)), T(sobe(torno([[0.265, -0.02], [0.285, -0.02], [0.3, 0.06], [0.288, 0.17], [0.268, 0.17]], { n: 48, ru: 8, rv: 1 })), pano({ a: t.b }))];
  },
  festa: (t) => {
    const f = (g: THREE.BufferGeometry) => poe(g, { g: [-0.12, 0, -0.16], p: [0.03, CHAO + 0.02, -0.02] });
    return [T(f(torno([[0.012, 0.5], [0.13, 0.25], [0.235, 0.02], [0.24, 0], [0.225, 0]], { n: 44, ru: 5, rv: 4 })), pano(t)), T(f(pompom(0.075, [0, 0.52, 0])), pano({ a: t.b, tec: 'veludo' })), T(f(junta(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 2 * PI; return pompom(0.04, [sin(a) * 0.235, 0.01, cos(a) * 0.235]); }))), pano({ a: t.c, tec: 'veludo' }))];
  },
  fones: (t) => {
    const arcoF = fita(Array.from({ length: 41 }, (_, i) => { const a = ((i / 40) * 2 - 1) * 1.5; const n = v3(sin(a), cos(a), 0.2).normalize(); return { p: cabD(n.x, n.y, n.z, 0.06 + 0.05 * liso(0.9, 1.5, abs(a))).p, n }; }), 0.09, 0.045, { ru: 0.7, rv: 6 });
    const l: Pedaco[] = [T(arcoF, pano({ ...t, tec: 'couro' }))];
    for (const s of [1, -1]) { const p = v3(0.565 * s, 1.44, 0.03); const n = v3(s, 0.05, 0.12); l.push(T(cola(torno([[0, 0.055], [0.1, 0.05], [0.14, 0], [0.14, -0.05], [0.1, -0.07]], { n: 36 }).rotateX(PI / 2), p, n), massa(t.b, { rug: 0.3 })), T(cola(anel(0.115, 0.045).rotateX(PI / 2), p.clone().add(v3(-0.055 * s, 0, 0)), n), pano({ a: t.c, tec: 'veludo' })), T(cola(chapa(t.est === 'estrelas' ? F.estrela(0.075) : F.coracao(0.065), 0.03), p.clone().add(v3(0.06 * s, 0, 0.008)), n), massa(t.c, { rug: 0.3 }))); }
    return l;
  },
  lenco: (t) => {
    const b = testa(42, 2); const no = cab(PI, 8 * G, 0.06);
    const ponta = (s: number) => poe(sup(8, 14, (u, v) => v3((u - 0.5) * (0.07 + 0.13 * v) + s * v * 0.13, -v * 0.3 - (v === 1 ? 0.03 * cos((u - 0.5) * 6) : 0), -0.04 - 0.08 * sin(v * 2.6) + 0.012 * cos(u * 6.3)), { ru: 1, rv: 2 }), { p: no.toArray() as P3 });
    return [T(touca(b, (az, k) => 0.032 + 0.008 * sin(az * 11 + 2 * k) * k), pano({ ...t, rep: 0.8 })), T(barrado(b, 0.055, 0.048, 0.02, 0.022), pano({ a: t.b })), T(junta([ponta(1), ponta(-1), bola(0.065, { e: [1.2, 0.9, 0.8], p: no.toArray() as P3 })]), pano({ ...t, lado: THREE.DoubleSide }))];
  },
  formatura: (t) => {
    const f = (g: THREE.BufferGeometry) => poe(g, { g: [-0.1, 0.5, 0.06], p: [0, 1.99, -0.02] });
    return [T(touca((az) => mistura(42, 30, liso(0.7, 2.5, abs(az))) * G, 0.04), pano({ a: t.a })), T(f(chapa(F.caixa(0.72, 0.72, 0.03), 0.035).rotateX(PI / 2)), pano({ a: t.a, tec: 'cetim' })), T(f(junta([bola(0.03, { p: [0, 0.03, 0], e: [1, 0.6, 1] }), tubo([[0, 0.03, 0], [0.18, 0.035, 0.18], [0.34, 0.03, 0.34], [0.36, -0.03, 0.36], [0.36, -0.14, 0.36]], 0.012, { n: 30 }), cilindro(0.028, 0.045, 0.12, { p: [0.36, -0.19, 0.36] }), bola(0.034, { p: [0.36, -0.13, 0.36] })])), pano({ a: t.b, tec: 'cetim' }))];
  },
  aviador: (t) => {
    const b = testa(43, -14); const lado = (az: number) => b(az) - 40 * G * Math.exp(-(((abs(az) - 1.62) / 0.42) ** 2));
    const l: Pedaco[] = [T(touca(lado, 0.05, { ru: 8, rv: 3 }), pano({ a: t.a, tec: 'couro' })), T(barrado(lado, 0.085, 0.07, 0.01, 0.06), pano({ a: t.b, tec: 'veludo' }))];
    for (const s of [1, -1]) { const c = cab(0.36 * s, 55 * G, 0.115); const n = c.clone().sub(MEIO).normalize(); l.push(T(cola(anel(0.115, 0.03).rotateX(PI / 2), c, n), metal('ouro', 0.3)), T(cola(bola(0.108, { e: [1, 1, 0.35] }), c, n), massa(t.c, { rug: 0.06, op: 0.72, brilho: 2.5 }))); }
    l.push(T(barrado((az) => mistura(55, 26, liso(0.4, 2.6, abs(az))) * G, 0.05, 0.075, 0, 0.02), pano({ a: t.b, tec: 'couro' })));
    return l;
  },
};

/* ---------- óculos ---------- */
const [OX, OY, OZ, OG] = [0.285, 1.497, 0.652, 0.3];
type Contorno = (a: number) => [number, number];
const doForma = (f: THREE.Shape): Contorno => { const p = f.getSpacedPoints(96); return (a) => { const q = p[Math.round((a / (2 * PI)) * 96) % 96]; return [q.x, q.y]; }; };
/** Leva o que foi feito na lente (de frente, em volta de 0, 0) para o olho esquerdo ou direito. */
const noOlho = (g: THREE.BufferGeometry, s: number) => poe(g, { e: [s, 1, 1] }).applyMatrix4(new THREE.Matrix4().makeRotationY(OG * s).setPosition(OX * s, OY, OZ));
const barriga = (x: number, y: number) => 0.05 * (1 - (x * x + y * y) / 0.045);
function armacao(c: Contorno, aro: THREE.Material, lente: THREE.Material, o: { g?: number; ponte?: boolean; esp?: number } = {}): Pedaco[] {
  const [l, v]: THREE.BufferGeometry[][] = [[], []]; const gr = o.g ?? 0.024;
  for (const s of [1, -1]) {
    if (gr) l.push(noOlho(tubo(Array.from({ length: 72 }, (_, i) => { const [x, y] = c((i / 72) * 2 * PI); return v3(x, y, 0.004); }), gr, { fecha: true, n: 120, l: 10 }), s));
    v.push(noOlho(sup(64, 8, (u, w) => { const [x, y] = c(u * 2 * PI); return v3(x * w, y * w, barriga(x * w, y * w) - barriga(x, y)); }, { fecha: true, vira: false }), s));
    const [ex] = c(PI / 2); const q = v3(Math.abs(ex) * s, 0.02, 0).applyMatrix4(new THREE.Matrix4().makeRotationY(OG * s).setPosition(OX * s, OY, OZ));
    l.push(fita(curvaN([q, v3(0.535 * s, 1.515, 0.42), v3(0.55 * s, 1.52, 0.16), v3(0.535 * s, 1.52, -0.04), v3(0.5 * s, 1.46, -0.14)], s), 0.042, 0.022));
  }
  if (o.ponte !== false) { const [ix] = c(1.5 * PI); const q = (s: number) => v3(-Math.abs(ix) * s, 0.015, 0).applyMatrix4(new THREE.Matrix4().makeRotationY(OG * s).setPosition(OX * s, OY, OZ)); l.push(tubo([q(1), v3(0, OY + 0.055, OZ + 0.055), q(-1)], Math.max(0.018, gr * 0.9), { n: 16 })); }
  return [T(junta(l), aro), T(junta(v), lente)];
}
const curvaN = (p: THREE.Vector3[], s: number) => new THREE.CatmullRomCurve3(p).getPoints(26).map((q) => ({ p: q, n: v3(s, 0, 0.15) }));
const escura = (c: string | number = 'preto') => massa(c, { rug: 0.05, op: 0.86, brilho: 3 });
const clara = (c: string | number = 'ceu') => massa(c, { rug: 0.04, op: 0.32, brilho: 3 });
/** 'liso' = lente clara de ler; senão, lente de sol na terceira cor. */
const lente = (t: Tinta) => (t.est === 'clara' ? clara() : escura(t.c));
const aro = (t: Tinta) => (t.a === 'ouro' || t.a === 'prata' ? metal(t.a) : massa(t.a, { rug: 0.22 }));
const elip = (a: number, b: number, k = 1): Contorno => (g) => { const e = (x: number) => Math.sign(x) * Math.abs(x) ** k; return [e(sin(g)) * a, e(cos(g)) * b]; };
export const ROSTO: Record<string, Faz> = {
  redondo: (t) => armacao(elip(0.165, 0.165), aro(t), lente(t)),
  quadrado: (t) => armacao(elip(0.175, 0.145, 0.52), aro(t), lente(t), { g: 0.029 }),
  gatinho: (t) => { const c: Contorno = (a) => { const x = sin(a); const y = cos(a); return [x * 0.175 + 0.045 * Math.max(0, y) * Math.max(0, x) ** 2, y * 0.135 + 0.085 * Math.max(0, y) * Math.max(0, x) ** 3]; }; return [...armacao(c, aro(t), lente(t), { g: 0.027 }), T(junta([1, -1].flatMap((s) => [0, 1, 2].map((i) => noOlho(bola(0.014, { p: [0.165 - i * 0.045, 0.118 + 0.018 - i * 0.004, 0.03], n: 10 }), s)))), joia(t.b))]; },
  coracao: (t) => armacao(doForma(F.coracao(0.175)), aro(t), lente(t)),
  estrela: (t) => { const c = doForma(F.estrela(0.215, 5, 0.6)); return armacao(c, aro(t), lente(t)); },
  florzinha: (t) => armacao(doForma(F.flor(0.19, 6)), aro(t), lente(t), { g: 0.022 }),
  aviadores: (t) => { const c: Contorno = (a) => { const x = sin(a); const y = cos(a); return [x * (0.17 - 0.025 * Math.max(0, -y)) - 0.03 * Math.max(0, -y), y * (y < 0 ? 0.175 : 0.12)]; }; return [...armacao(c, metal(t.a === 'prata' ? 'prata' : 'ouro'), escura(t.c), { g: 0.015 }), T(tubo([v3(0.15, OY + 0.115, OZ + 0.05), v3(0, OY + 0.125, OZ + 0.075), v3(-0.15, OY + 0.115, OZ + 0.05)], 0.014, { n: 16 }), metal(t.a === 'prata' ? 'prata' : 'ouro'))]; },
  hexagono: (t) => armacao((a) => { const k = PI / 3; const m = ((a + k / 2) % k) - k / 2; const r = (0.158 / Math.max(0.88, cos(m))); return [sin(a) * r, cos(a) * r]; }, aro(t), lente(t), { g: 0.02 }),
  nuvem: (t) => armacao((a) => { const r = 0.145 + 0.03 * abs(sin(a * 2.5)); return [sin(a) * r * 1.12, cos(a) * r * 0.95 + (cos(a) < -0.5 ? 0.02 : 0)]; }, aro(t), lente(t)),
  borboleta: (t) => { const f = F.asa(0.2); const p = f.getSpacedPoints(96); return [...armacao((a) => { const q = p[Math.round((a / (2 * PI)) * 96) % 96]; return [q.x - 0.115, q.y - 0.02]; }, aro(t), lente(t), { ponte: false }), T(junta([tubo([v3(0, OY - 0.06, OZ + 0.09), v3(0, OY + 0.11, OZ + 0.03)], 0.028, { n: 8 }), ...[1, -1].flatMap((s) => [tubo([v3(0, OY + 0.1, OZ + 0.03), v3(0.03 * s, OY + 0.2, OZ), v3(0.075 * s, OY + 0.24, OZ)], 0.01, { n: 12 }), bola(0.022, { p: [0.075 * s, OY + 0.24, OZ], n: 12 })]), tubo([v3(0.18, OY + 0.0, OZ + 0.045), v3(0, OY + 0.02, OZ + 0.085), v3(-0.18, OY + 0.0, OZ + 0.045)], 0.018, { n: 12 })]), aro({ ...t, a: t.b }))]; },
  esporte: (t) => {
    const q = (u: number, v: number, f = 0) => { const a = (u - 0.5) * 2; const h = 0.15 * (1 - 0.45 * abs(a) ** 3) * (1 - 0.32 * Math.exp(-((a / 0.16) ** 2)) * liso(0.5, 1, v)); return v3(sin(a * 1.05) * (0.525 + f), OY + 0.045 + (0.5 - v) * 2 * h * 0.9 - (v > 0.5 ? 0 : 0), 0.20 + cos(a * 1.05) * (0.53 + f) + 0.02); };
    return [T(sup(48, 14, (u, v) => q(u, v)), Object.assign(escura(t.c), { side: THREE.DoubleSide })), T(junta([tubo(Array.from({ length: 30 }, (_, i) => q(i / 29, 0, 0.004)), 0.03, { n: 60 }), tubo(Array.from({ length: 30 }, (_, i) => q(i / 29, 1, 0.004)), 0.016, { n: 60 }), ...[1, -1].map((s) => fita(curvaN([v3(0.455 * s, OY + 0.05, 0.47), v3(0.535 * s, OY + 0.05, 0.3), v3(0.555 * s, 1.52, 0.1), v3(0.53 * s, 1.5, -0.1)], s), 0.07, 0.03))]), massa(t.a, { rug: 0.3 }))];
  },
  mergulho: (t) => {
    const c = elip(0.185, 0.155, 0.7); const [m, v] = armacao(c, massa(t.a, { rug: 0.3 }), clara(t.c), { g: 0.042, ponte: true });
    const tira = fita(Array.from({ length: 50 }, (_, i) => { const a = mistura(0.95, 2 * PI - 0.95, i / 49); const { p, n } = cabD(sin(a), 0.12, cos(a), 0.055); return { p, n }; }), 0.09, 0.02, { rv: 8, ru: 0.7 });
    return [m, v, T(tira, pano({ a: t.b, tec: 'couro' })), T(junta([1, -1].map((s) => bola(0.045, { p: [0.49 * s, OY, 0.40], e: [0.6, 1, 1] }))), metal('prata', 0.3))];
  },
  sol: (t) => { const raio = [1, -1].map((s) => junta(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * PI; return noOlho(poe(torno([[0, 0.075], [0.012, 0.06], [0.032, 0], [0, -0.005]], { n: 12, ez: 0.6 }), { p: [0, 0.165, 0] }).rotateZ(a), s); }))); return [...armacao(elip(0.145, 0.145), aro(t), lente(t), { g: 0.026 }), T(junta(raio), aro({ ...t, a: t.b }))]; },
};
