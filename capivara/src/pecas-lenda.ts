/** As dez roupas lendárias do Passe da Capivara. Cada uma lembra uma passagem da Bíblia (os textos estão em passe.ts). */
import * as THREE from 'three';
import { massa, metal, pano } from './estampas';
import { anel, bola, cab, chapa, cola, F, fita, flor, junta, liso, mistura, noBraco, poe, sup, tor, torno, touca, tubo, v3, type P3 } from './modela';
import { B, C, M, T, alcas, asaPena, asas, cinto, cordao, pesc, pregado, punho, roda, saia } from './pecas-corpo';
import { CHAO, T as H, barrado, cabD, joia } from './pecas-cabeca';
import { S, bocaAnel, enfeitePe, noPe, normalPe, sola, tira } from './pecas-patas';
import type { Parte } from './dados';
import type { Faz } from './pecas';

const { PI, sin, cos, abs } = Math;
const G = PI / 180;
/** Dourado de brinquedo: claro também dentro de casa, onde o metal puro refletia a parede e ficava marrom. */
const ouro = (rug = 0.26) => { const m = massa(0xf2bd45, { met: 0.45, rug }); m.emissive = new THREE.Color(0xc07a10); m.emissiveIntensity = 0.2; return m; };
/** Luz própria bem de leve, para brilhar sem estourar. */
const luz = (c: string, brilho: number, tom = 0xffe3a0) => { const m = massa(c, { rug: 0.4 }); m.emissive = new THREE.Color(tom); m.emissiveIntensity = brilho; return m; };

/** Mechas da juba em volta da cabeça: pontudas, um pouco tortas e penteadas para trás. */
function mechas(n: number, z: number, fora: number, comp: number, gordo: number, vez: number, tras: number): THREE.BufferGeometry {
  return junta(Array.from({ length: n }, (_, i) => {
    const a = ((i + vez) / n) * 2 * PI, s = sin(i * 12.9898 + vez * 78.2), { p, n: d } = cabD(sin(a), cos(a), z, fora);
    const l = comp * (1 + 0.2 * s), eixo = v3(d.x, d.y, -tras).normalize(), lado = v3(cos(a), -sin(a), 0).multiplyScalar(0.05 * s);
    return tubo([p.clone().addScaledVector(eixo, -0.05), p.clone().addScaledVector(eixo, l * 0.4).add(lado), p.clone().addScaledVector(eixo, l * 0.75).addScaledVector(lado, 0.6).add(v3(0, 0, -0.02)), p.clone().addScaledVector(eixo, l).add(v3(0, -0.03, -0.05))], (u) => gordo * (u < 0.3 ? 0.75 + u * 0.83 : Math.max(0.05, 1 - ((u - 0.3) / 0.7) ** 1.7)), { n: 12, l: 9 });
  }));
}

export const LENDARIAS: Record<Parte, Record<string, Faz>> = {
  cabeca: {
    /** Juba de leão em volta do rosto, com as orelhinhas. */
    juba: () => {
      const pelo = (c: string | number) => pano({ a: c as string, tec: 'veludo' });
      const orelha = (s: number, r: number, f: number) => { const { p } = cabD(0.66 * s, 1, 0.12, 0.17); return bola(r, { e: [1, 1, 0.5], p: [p.x, p.y, p.z + f] }); };
      return [H(junta([mechas(9, -5, 0, 0.2, 0.13, 0.1, 1.6), mechas(20, -1.5, 0, 0.3, 0.12, 0.2, 0.7), mechas(24, -0.55, 0, 0.34, 0.115, 0.6, 0.8)]), pelo('marrom')), H(junta([mechas(26, -0.75, 0.03, 0.32, 0.1, 0, 1), mechas(28, -0.16, 0.02, 0.33, 0.1, 0.4, 0.65)]), pelo('caramelo')), H(mechas(28, 0.08, 0.03, 0.29, 0.09, 0, 0.45), pelo('mostarda')), H(mechas(26, 0.24, 0.025, 0.2, 0.078, 0.5, 0.2), pelo('caramelo')),
        H(junta([orelha(1, 0.14, 0), orelha(-1, 0.14, 0)]), pelo('mostarda')), H(junta([orelha(1, 0.085, 0.042), orelha(-1, 0.085, 0.042)]), pelo('creme'))];
    },
    /** Coroa alta da rainha Ester, com pérolas e um coração de pedra na frente. */
    ester: () => {
      const R = 0.3, n = 10; const sobe = (g: THREE.BufferGeometry) => poe(g, { g: [-0.07, 0, 0], p: [0, CHAO + 0.01, -0.04] });
      const alto = (a: number) => 0.15 + (0.17 + 0.09 * liso(1.1, 0, abs(Math.atan2(sin(a), cos(a))))) * abs(cos((a * n) / 2)) ** 1.8;
      const corpo = sup(160, 9, (u, v) => { const a = u * 2 * PI, h = alto(a); const l: [number, number][] = [[R, 0], [R + 0.02, 0.01], [R + 0.026, h * 0.5], [R + 0.055, h - 0.01], [R + 0.05, h], [R + 0.04, h - 0.008], [R + 0.006, h * 0.5], [R - 0.008, 0.01], [R, 0], [R, 0]]; const [r, y] = l[Math.round(v * 9)]; return v3(sin(a) * r, y, cos(a) * r); }, { fecha: true });
      const em = (i: number, k = 0) => ((i + k) / n) * 2 * PI;
      const perolas = junta(Array.from({ length: n }, (_, i) => { const a = em(i); return bola(0.036, { p: [sin(a) * (R + 0.056), alto(a) + 0.028, cos(a) * (R + 0.056)], n: 14 }); }).concat(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 2 * PI; return bola(0.019, { p: [sin(a) * (R + 0.036), 0.035, cos(a) * (R + 0.036)], n: 10 }); })));
      const pedra = (k: number) => junta(Array.from({ length: n }, (_, i) => i).filter((i) => i && i % 2 === k).map((i) => { const a = em(i); return cola(bola(0.036, { e: [1, 1.4, 0.5], n: 14 }), v3(sin(a) * (R + 0.032), 0.135, cos(a) * (R + 0.032)), v3(sin(a), 0, cos(a))); }));
      return [H(sobe(corpo), ouro()), H(sobe(perolas), massa(0xfff8ee, { rug: 0.18 })), H(sobe(pedra(0)), joia('pink')), H(sobe(pedra(1)), joia('ceu')), H(sobe(poe(chapa(F.coracao(0.068), 0.05), { p: [0, 0.15, R + 0.05] })), joia('vermelho')),
        H(sobe(torno([[0, 0.2], [0.17, 0.185], [0.285, 0.05], [0.285, 0]], { n: 32, onda: (a) => 0.02 * cos(a * 8) })), pano({ a: 'roxo', tec: 'veludo' }))];
    },
    /** Capacete dourado com penacho vermelho. */
    salvacao: () => {
      const b = (az: number) => mistura(44, 14, liso(0.55, 2.6, abs(az))) * G;
      const noMeio = (g: number, fora: number) => { const e = g * G; return { p: cabD(0, sin(e), cos(e), fora).p, n: v3(0, sin(e), cos(e)) }; };
      const crista = fita(Array.from({ length: 34 }, (_, i) => noMeio(mistura(50, 172, i / 33), 0.15)), 0.11, 0.05);
      const penacho = junta(Array.from({ length: 26 }, (_, i) => { const u = i / 25, { p, n } = noMeio(mistura(54, 170, u), 0.2); const l = 0.2 * sin((0.16 + u * 0.72) * PI) + 0.05; return bola(1, { e: [0.055, l, 0.06], n: 14 }).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), n)).translate(p.x + n.x * l * 0.7, p.y + n.y * l * 0.7, p.z + n.z * l * 0.7); }));
      const face = junta([1, -1].map((s) => { const pts = Array.from({ length: 12 }, (_, i) => cabD(s * sin(1.02 + i * 0.075), cos(1.02 + i * 0.075), 0.2 + i * 0.02, 0.055)); return fita(pts, (t) => 0.16 * (1 - 0.5 * t), 0.04, { ru: 1, rv: 8 }); }));
      const frente = cab(0, 57 * G, 0.15);
      return [H(touca(b, (_, k) => 0.06 + 0.075 * sin(Math.min(1, (1 - k) * 1.5 + 0.02) * PI * 0.5), { ru: 7, rv: 2.4 }), ouro()), H(barrado(b, 0.085, 0.085, 0.02, 0.055), ouro(0.34)), H(crista, ouro(0.34)), H(penacho, pano({ a: 'vermelho', tec: 'veludo' })), H(face, ouro()),
        H(cola(chapa(F.cruz(0.115, 0.26), 0.045), frente, v3(0, 0.62, 1)), massa('branco', { rug: 0.3 }))];
    },
  },
  rosto: {}, maos: {},
  pescoco: {
    /** O arco-íris da promessa a Noé, com nuvens nas pontas. */
    promessa: () => {
      const arco = (r: number, g: number) => new THREE.TorusGeometry(r, g, 10, 40, PI);
      const l = [0.17, 0.144, 0.118, 0.092, 0.066]; const c = ['vermelho', 'amarelo', 'verde', 'ceu', 'roxo'];
      const nuvem = (s: number) => [[0.118, -0.012, 0.05], [0.168, 0.006, 0.04], [0.07, 0.0, 0.038], [0.12, 0.034, 0.038]].map(([x, y, r]) => bola(r, { p: [x * s, y, 0.012], e: [1, 1, 0.75], n: 16 }));
      return [cordao(ouro(), 0.82, 0.016), ...l.map((r, i) => pregado(arco(r, 0.0145), massa(c[i], { rug: 0.2, brilho: 1.8 }), 0, 0.66, 0.105)), pregado(junta([...nuvem(1), ...nuvem(-1)]), massa('branco', { rug: 0.45 }), 0, 0.66, 0.11), pregado(junta([anel(0.026, 0.009).rotateX(PI / 2), bola(0.022, { p: [0, -0.03, 0], n: 12 })]), ouro(), 0, 0.875, 0.09),
        T(junta(roda(22, pesc(0.82, 1.0, 1.0), 0.085).filter((_, i) => i % 2 === 0 && i > 0).map((q) => bola(0.024, { p: q.p.toArray() as P3, n: 12 }))), massa(0xfff8ee, { rug: 0.18 }))];
    },
  },
  corpo: {
    /** A túnica de muitas cores que José ganhou do pai. */
    jose: () => {
      const y0 = 0.53, y1 = 0.17, abre = 0.12;
      const barra = (a: number, b: number) => sup(140, 6, (u, v) => { const az = u * 2 * PI - PI, j = mistura(a, b, Math.min(1, v * 1.2)), y = mistura(y0, y1, j) - (v > 0.9 ? 0.006 : 0); const p = tor(az, y), q = tor(az, y0); const r = Math.max(Math.hypot(p.x, p.z), Math.hypot(q.x, q.z)) + 0.05 + abre * j ** 1.3 + 0.02 * cos(az * 10) * j ** 0.8 + 0.006 * (1 - v) - (v > 0.9 ? 0.012 : 0); return v3(sin(az) * r, y, cos(az) * r); }, { fecha: true, ru: 14, rv: 1, vira: true });
      const cores = ['vermelho', 'amarelo', 'verde', 'ceu', 'roxo', 'coral'];
      return [M({ a: 'coral', corte: { manga: 0.41, barra: 0.45, gola: 'v' } }), ...[0.85, 0.785, 0.72, 0.655, 0.6].map((y, i) => T(cinto(y, 0.07, 0.05, 0.022), pano({ a: cores[i] }))),
        ...cores.map((c, i) => T(barra(i / 6, (i + 1) / 6 + 0.02), pano({ a: c, lado: THREE.DoubleSide }))), ...[0.13, 0.2, 0.27, 0.34].map((t, i) => B(punho(t, 0.163, 0.02, 0.068), pano({ a: cores[(i + 1) % 6] }))), B(punho(0.41, 0.17, 0.026), ouro()),
        T(cinto(0.545, 0.075, 0.078, 0.03), ouro()), T(tubo(roda(44, pesc(0.9, 1.0, 1.0), 0.062).map((q) => q.p), 0.024, { fecha: true, n: 80, l: 8 }), ouro()), pregado(chapa(F.estrela(0.062), 0.035), massa('branco', { rug: 0.3 }), 0, 0.545, 0.115)];
    },
    /** Armadura dourada por cima de uma túnica branca, com saiote de tiras. */
    couraca: () => {
      const peito = (de: number, ate: number, meio: number) => sup(40, 26, (u, v) => { const az = mistura(de, ate, u), y = mistura(0.965 - 0.05 * liso(0.5, 0, abs(az - meio)) - 0.1 * liso(0.75, 1.3, abs(az - meio)), 0.565, v); const beira = Math.min(1, 9 * Math.min(u, 1 - u, v, 1 - v)); return tor(az, y, 0.036 + 0.036 * Math.sqrt(beira) + 0.022 * Math.exp(-(((abs(az - meio) - 0.42) / 0.26) ** 2) - ((y - 0.82) / 0.085) ** 2)); }, { ru: 4, rv: 3 });
      const ombro = junta([1, -1].flatMap((s) => [0, 1].map((k) => poe(sup(30, 10, (u, v) => { const t = mistura(-0.03 + k * 0.1, 0.12 + k * 0.1, v), a = mistura(-0.5, PI + 0.5, u); return noBraco(t, a, 0.155 + 0.03 * sin(v * PI) + 0.02 * v - 0.012 * k); }, { ru: 4, rv: 1 }), { e: [s, 1, 1] }))));
      const tiras = Array.from({ length: 18 }, (_, i) => { const az = ((i + 0.5) / 18) * 2 * PI - PI; return { az, g: fita(Array.from({ length: 9 }, (_, j) => { const u = j / 8, y = mistura(0.53, 0.225, u), q = tor(az, 0.53), p = tor(az, y), r = Math.max(Math.hypot(q.x, q.z), Math.hypot(p.x, p.z)) + 0.062 + 0.06 * u; return { p: v3(sin(az) * r, y, cos(az) * r), n: v3(sin(az), 0.12, cos(az)).normalize() }; }), 0.125, 0.026, { ru: 1, rv: 4 }), b: (() => { const p = tor(az, 0.26), q = tor(az, 0.53), r = Math.max(Math.hypot(p.x, p.z), Math.hypot(q.x, q.z)) + 0.062 + 0.053; return bola(0.026, { p: [sin(az) * (r + 0.012), 0.265, cos(az) * (r + 0.012)], n: 12 }); })() }; });
      return [M({ a: 'branco', corte: { manga: 0.3, barra: 0.45, gola: 'redonda' } }), T(saia({ y0: 0.5, y1: 0.25, abre: 0.02, ondas: 12, alto: 0.01, fora: 0.045 }), pano({ a: 'branco', lado: THREE.DoubleSide })), T(peito(-1.32, 1.32, 0), Object.assign(ouro(), { side: THREE.DoubleSide })), T(peito(PI - 1.42, PI + 1.42, PI), Object.assign(ouro(), { side: THREE.DoubleSide })),
        B(ombro, Object.assign(ouro(0.3), { side: THREE.DoubleSide })), B(punho(0.3, 0.16, 0.022), pano({ a: 'vermelho' })), T(junta(tiras.map((x) => x.g)), pano({ a: 'vermelho', tec: 'couro' })), T(junta(tiras.map((x) => x.b)), ouro()), T(cinto(0.55, 0.085, 0.085, 0.034), pano({ a: 'marrom', tec: 'couro' })), pregado(junta([torno([[0, 0.03], [0.05, 0.028], [0.068, 0.012], [0.07, -0.01]], { n: 30 }).rotateX(PI / 2)]), ouro(), 0, 0.55, 0.125),
        pregado(chapa(F.cruz(0.125, 0.25), 0.04), massa('branco', { rug: 0.28 }), 0, 0.765, 0.105)];
    },
  },
  costas: {
    /** Escudo redondo azul com a cruz dourada. */
    escudo: () => {
      const cupula = torno([[0, 0.115], [0.14, 0.108], [0.28, 0.075], [0.385, 0.02], [0.4, -0.02], [0.36, -0.045], [0, -0.05]], { n: 56, ru: 4, rv: 3 }).rotateX(PI / 2);
      const estrelas = junta([1, -1].flatMap((x) => [1, -1].map((y) => cola(chapa(F.estrela(0.05), 0.026), v3(0.19 * x, 0.19 * y, 0.092), v3(0.32 * x, 0.32 * y, 1)))));
      return [alcas(pano({ a: 'marrom', tec: 'couro' }), 0.075), C(cupula, massa('azul', { rug: 0.22, brilho: 2 })), C(junta([poe(anel(0.4, 0.036, { n: 64 }), { g: [PI / 2, 0, 0] }), ...Array.from({ length: 12 }, (_, i) => bola(0.022, { p: [sin((i / 6) * PI) * 0.4, cos((i / 6) * PI) * 0.4, 0.034], n: 10 }))]), ouro()), C(chapa(F.cruz(0.29, 0.17), 0.05).translate(0, 0.02, 0.1), ouro()), C(estrelas, metal('prata', 0.25)), C(bola(0.052, { e: [1, 1, 0.6], p: [0, 0.105, 0.15] }), joia('vermelho'))];
    },
    /** Manto da noite: estrelas douradas no tecido azul-escuro. */
    estrelado: () => {
      const no = (u: number, v: number, dentro = 0) => { const a = (u - 0.5) * 2, az = PI + a * mistura(1.42, 1.2, v), y = mistura(0.985, 0.07, v), q = tor(az, Math.max(0.3, y)); const r = Math.hypot(q.x, q.z) + 0.07 + 0.26 * v ** 1.4 + 0.03 * cos(a * 13) * v - dentro * 0.012; return v3(sin(az) * r, y - 0.03 * cos(a * 13) * (v > 0.98 ? 1 : 0), cos(az) * r); };
      const pano3 = (d: number) => sup(64, 28, (u, v) => no(u, v, d), { ru: 8, rv: 4, vira: true });
      const est = junta([[0.5, 0.36, 0.1], [0.3, 0.52, 0.066], [0.7, 0.55, 0.066], [0.42, 0.7, 0.05], [0.62, 0.78, 0.058], [0.2, 0.76, 0.05], [0.82, 0.8, 0.05], [0.37, 0.24, 0.042], [0.64, 0.26, 0.042]].map(([u, v, r]) => { const p = no(u, v), d = v3(p.x, 0.12, p.z).normalize(); return cola(chapa(F.estrela(r), 0.03), p.clone().addScaledVector(d, 0.016), d, u * 7); }));
      const beira = tubo(Array.from({ length: 60 }, (_, i) => no(i / 59, 0.985)), 0.022, { n: 110, l: 8 });
      const pelo = junta(roda(30, pesc(0.94, 1.0, 1.0), 0.1).map((q, i) => bola(0.066 * (1 + 0.12 * sin(i * 2.7)), { p: q.p.toArray() as P3, n: 14 })));
      return [T(pano3(0), pano({ a: 'marinho', tec: 'cetim' })), T(pano3(1), pano({ a: 'roxo', tec: 'cetim', lado: THREE.BackSide })), T(est, luz('amarelo', 0.22)), T(beira, ouro()), T(pelo, pano({ a: 'branco', tec: 'veludo' })), pregado(bola(0.05, { e: [1, 1, 0.6] }), joia('ceu'), 0, 0.9, 0.17), pregado(anel(0.054, 0.013).rotateX(PI / 2), ouro(), 0, 0.9, 0.165)];
    },
    /** Asas grandes de três camadas, com luz nas pontas. */
    luz: () => {
      const par = (n: number, r: number, x: number, z: number) => junta([1, -1].map((s) => asaPena(s, n, r).translate(0, x, z)));
      return [alcas(pano({ a: 'branco', tec: 'cetim' }), 0.055), asas(par(9, 1.02, 0, 0), luz('amarelo', 0.3, 0xffc24a)), asas(par(8, 0.82, 0.02, -0.05), luz('creme', 0.24)), asas(par(6, 0.52, 0.04, -0.1), luz('branco', 0.2, 0xfff4d8)), C(chapa(F.estrela(0.12), 0.06), ouro(), 0.82, 0.72), C(junta([0, 1, 2, 3, 4].map((i) => bola(0.02, { p: [sin((i / 2.5) * PI) * 0.1, cos((i / 2.5) * PI) * 0.1, 0.035], n: 10 }))), massa('branco', { rug: 0.2 }), 0.82, 0.72)];
    },
  },
  pes: {
    /** Sandália dourada com ramo de oliveira. */
    paz: () => {
      const folhas = junta([-0.17, -0.105, -0.045, 0.045, 0.105, 0.17].map((x) => { const p = noPe(x, 0.2 - abs(x) * 0.3, 0.046); return cola(chapa(F.folha(0.056), 0.02), p, v3(x * 3, 1, 0.4).normalize(), x > 0 ? -0.9 : 0.9); }));
      const f = flor(0.05, 5);
      return [S(sola(0.055, 0.024), ouro()), S(sola(0.016, 0.006, 0.055), pano({ a: 'creme', tec: 'couro' })), S(junta([tira(0.31, 0.062, 0.0, 0.22), tira(0.2, 0.062, 0.0), tira(0.05, 0.062, 0.0)]), pano({ a: 'branco', tec: 'couro' })), S(fita(Array.from({ length: 14 }, (_, i) => { const z = mistura(0.36, 0.02, i / 13); return { p: noPe(0, z, 0.02), n: normalPe(z) }; }), 0.05, 0.02), pano({ a: 'branco', tec: 'couro' })),
        S(folhas, massa('verde', { rug: 0.4 })), S(enfeitePe(f.petalas, 0.21, 0.055), massa('branco', { rug: 0.35 })), S(enfeitePe(f.miolo, 0.21, 0.055), ouro()), S(junta([bocaAnel(0.31, 0.024, { r: 0.168, z: 0.04 }), bocaAnel(0.36, 0.018, { r: 0.166, z: 0.05 })]), ouro())];
    },
  },
};
