/** Os cinco carros da loja do nível 10, feitos em código e de frente para +z: dá para trocar a cor da lataria, a cor dos detalhes e a das rodas. */
import * as THREE from 'three';
import { Obra, economia, estrela } from '../festas/obra';
import { casco, solda, type Casco } from './casco';

type P3 = [number, number, number];
/** Cor de fábrica: lataria, detalhes e rodas. */
export const FABRICA: Record<string, { tinta: number; tinta2: number; aro: number }> = {
  joaninha: { tinta: 0xd9584a, tinta2: 0x46302b, aro: 0xf4e6d0 },
  jipe: { tinta: 0x86a566, tinta2: 0x5b4636, aro: 0xe6dcc6 },
  picape: { tinta: 0x5d9bcb, tinta2: 0xf6ead3, aro: 0xe9e3d8 },
  conversivel: { tinta: 0x86cdbf, tinta2: 0xfff1dc, aro: 0xeef1f2 },
  futuro: { tinta: 0xe8ecf3, tinta2: 0x7f86cf, aro: 0xcfd9ea },
};
export const ehDaLoja = (id: string): boolean => id in FABRICA;
/** Placa com o nome dela: [altura, z, para trás]. */
export const PLACAS: Record<string, [number, number, boolean][]> = {
  joaninha: [[0.27, -0.875, true]], jipe: [[0.33, -0.835, true], [0.29, 0.965, false]], picape: [[0.3, -1.055, true], [0.255, 1.085, false]], conversivel: [[0.29, -1.135, true], [0.225, 1.115, false]], futuro: [[0.3, -0.985, true]],
};

interface Molde { lata: THREE.BufferGeometry; det: THREE.BufferGeometry | null; resto: THREE.Group; vidro: THREE.BufferGeometry | null; pneu: THREE.BufferGeometry; aro: THREE.BufferGeometry; r: number; z: [number, number]; assento: number; atras: number }
const CROMO = 0xdfe5ea, PRETO = 0x2d2b31, COURO = 0xb67a4a;
const geoDe = (f: (o: Obra) => void): THREE.BufferGeometry | null => { const o = new Obra(); f(o); return ((o.fecha().children[0] as THREE.Mesh | undefined)?.geometry as THREE.BufferGeometry) ?? null; };
const dois = (f: (l: 1 | -1) => void) => { f(1); f(-1); };

/** O par de rodas de um eixo: o pneu numa peça e o aro (que muda de cor) em outra. */
function rodas(r: number, larg: number, x: number, tipo: 'raio' | 'bola' | 'furo' | 'liso', extra?: (o: Obra, l: 1 | -1) => void): { pneu: THREE.BufferGeometry; aro: THREE.BufferGeometry } {
  const deita = -Math.PI / 2, k = 0.62;
  const pneu = geoDe((o) => dois((l) => {
    o.cor(PRETO, 0.85).torno([[r * k * 0.96, -larg * 0.42], [r * 0.88, -larg / 2], [r * 0.985, -larg * 0.34], [r, 0], [r * 0.985, larg * 0.34], [r * 0.88, larg / 2], [r * k * 0.96, larg * 0.42]], l * x, 0, 0, 30, 1, 0, 0, deita);
    o.cor(0x4a474e, 0.8).tubo(r * k, r * k, larg * 0.5, l * x - larg * 0.25, 0, 0, 0, 0, deita, 22);
    o.cor(CROMO, 0.25).bola(r * 0.17, l * (x + larg * 0.4), 0, 0, 0.55, 1, 1, 0, 0, 0, 14);
    extra?.(o, l);
  }))!;
  const aro = geoDe((o) => dois((l) => {
    const f = l * (x + larg * 0.34);
    o.cor(0xffffff, 0.4).aro(r * k * 0.95, r * 0.07, f, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 30);
    if (tipo === 'raio') for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5 + 0.3; o.barra([f, 0, 0], [f, Math.cos(a) * r * k * 0.95, Math.sin(a) * r * k * 0.95], r * 0.1, r * 0.075, 8); }
    if (tipo === 'bola') o.torno([[r * k * 0.94, -0.012], [r * k * 0.8, 0.018], [r * 0.3, 0.034], [0, 0.036]].map(([a, b]): [number, number] => [a, l > 0 ? b : b]), f - l * 0.01, 0, 0, 26, 1, 0, 0, l > 0 ? deita : -deita);
    if (tipo === 'furo') for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; o.barra([f, Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2], [f, Math.cos(a) * r * k * 0.95, Math.sin(a) * r * k * 0.95], r * 0.055, r * 0.085, 7); }
    if (tipo === 'liso') o.torno([[r * 0.93, -0.004], [r * 0.9, 0.02], [r * 0.45, 0.045], [0, 0.05]], l * (x + larg * 0.46), 0, 0, 30, 1, 0, 0, l > 0 ? deita : -deita);
  }))!;
  return { pneu, aro };
}
/** Volante, banco e painel: iguais na ideia, mudam a cor e o lugar. */
function dentro(o: Obra, banco: number, y: number, tras: number, larg: number, frente: number, alto = 0.34): void {
  o.cor(banco, 0.75).cubo(larg * 2 - 0.05, 0.1, 0.34, 0, y - 0.01, tras + 0.24, 0, 0, 0, 0.045).cubo(larg * 2 - 0.05, alto, 0.12, 0, y + 0.02, tras + 0.075, -0.12, 0, 0, 0.055);
  o.cor(PRETO, 0.6).aro(0.115, 0.017, 0, y + 0.33, frente - 0.14, -0.55).barra([0, y + 0.33, frente - 0.14], [0, y + 0.22, frente + 0.02], 0.016);
  o.cor(CROMO, 0.3).bola(0.026, 0, y + 0.335, frente - 0.15, 1, 1, 0.6);
}
/** Farol redondo com aro de metal. */
const farol = (o: Obra, x: number, y: number, z: number, r: number, cor = 0xfff3c4) => dois((l) => o.cor(CROMO, 0.25).tubo(r * 1.12, r * 1.02, r * 0.7, l * x, y, z - r * 0.45, Math.PI / 2, 0, 0, 22).cor(cor, 0.2, 'liso', 0.22).bola(r * 0.93, l * x, y, z + r * 0.2, 1, 1, 0.42, 0, 0, 0, 18));
const luzinha = (o: Obra, x: number, y: number, z: number, r: number, cor: number, luz = 0.25) => dois((l) => o.cor(cor, 0.3, 'liso', luz).bola(r, l * x, y, z, 1, 1, 0.5, 0, 0, 0, 12));
/** Para-lama: um arco sobre cada roda. */
const paralama = (o: Obra, x: number, r: number, zs: number[], t: number, larg = 1.7, arco = Math.PI) => { for (const z of zs) dois((l) => o.aro(r, t, l * x, r * 0.9, z, 0, Math.PI / 2, (Math.PI - arco) / 2, arco, 24, 1, 1, larg)); };
const caixote = (o: Obra, x: number, y: number, z: number, w: number, giro: number) => o.em(x, y, z, () => {
  o.cor(0xc99559, 0.9, 'madeira').cubo(w, 0.03, w * 0.75, 0, 0, 0, 0, 0, 0, 0.008);
  for (const h of [0.03, 0.095]) { o.varia(0.08); for (const q of [1, -1]) o.cubo(w, 0.05, 0.022, 0, h, q * w * 0.37, 0, 0, 0, 0.008).cubo(0.022, 0.05, w * 0.75, q * w * 0.49, h, 0, 0, 0, 0, 0.008); }
  o.cor(0xef8f33, 0.6); for (const [a, b, c] of [[-0.27, 0.13, -0.17], [0.03, 0.14, -0.18], [0.3, 0.13, -0.14], [-0.14, 0.14, 0.14], [0.18, 0.14, 0.16], [0, 0.23, 0]] as const) o.varia(0.06).bola(w * 0.165, a * w, b * 0.95, c * w, 1, 0.96, 1, 0, 0, 0, 12);
  o.cor(0x5f9a48, 0.7).bola(w * 0.06, 0.02, 0.29, 0.01, 2, 0.35, 0.9, 0, 0.5, 0.3, 8);
}, giro);
/** Vidro com moldura: [meia largura embaixo, meia largura em cima, altura]. */
function parabrisa(v: Obra, o: Obra, y: number, z: number, a: number, b: number, h: number, tomba: number, metal: number, grosso = 0.018): void {
  const s = new THREE.Shape(); s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(b, h - 0.04); s.quadraticCurveTo(b - 0.01, h, b - 0.05, h); s.lineTo(-b + 0.05, h); s.quadraticCurveTo(-b + 0.01, h, -b, h - 0.04); s.closePath();
  v.cor(0xcfeaf6, 0.08).em(0, y, z, () => v.forma(s, 0.008, 0, 0, 0, 0, 0, 0, 1, 0), 0, 1, -tomba);
  o.cor(metal, 0.3).em(0, y, z, () => o.fio([[-a, -0.02, 0], [-(a + b) / 2, h * 0.5, 0], [-b, h - 0.03, 0], [-b + 0.05, h, 0], [0, h + 0.004, 0], [b - 0.05, h, 0], [b, h - 0.03, 0], [(a + b) / 2, h * 0.5, 0], [a, -0.02, 0]], grosso, 34), 0, 1, -tomba);
}
/** Mancha redonda colada na lataria, virada para onde ela vira. */
function pinta(o: Obra, c: ReturnType<typeof casco>, x: number, z: number, r: number): void {
  const e = 0.02, y = c.topo(x, z), dz = (c.topo(x, z + e) - c.topo(x, z - e)) / (2 * e), dx = (c.topo(x + e, z) - c.topo(x - e, z)) / (2 * e);
  o.bola(r, x, y - 0.004, z, 1, 0.16, 1, Math.atan(dz) * -1, 0, Math.atan(dx), 18);
}

const RECEITA: Record<string, () => Molde> = {
  joaninha: () => {
    const f: Casco = { de: -0.84, ate: 0.84, w: [[-0.84, 0.43], [-0.3, 0.46], [0.3, 0.46], [0.84, 0.42]], cima: [[-0.84, 0.36], [0, 0.41], [0.84, 0.35]], b: [[-0.84, 0.2], [-0.4, 0.15], [0.4, 0.15], [0.84, 0.19]], t: [[-0.84, 0.5], [-0.5, 0.63], [-0.1, 0.59], [0.28, 0.62], [0.55, 0.58], [0.84, 0.44]], rb: 0.12, rt: 0.13, coroa: 0.05, ponta: 2.5, alto: 2.3, buracos: [{ de: -0.46, ate: 0.24, w: 0.29, y: 0.28 }] };
    const c = casco(f), o = new Obra(), v = new Obra(), r = 0.205, zs: [number, number] = [0.5, -0.5];
    const det = geoDe((d) => {
      d.cor(0xffffff); paralama(d, 0.4, 0.235, zs, 0.052, 2.2);
      for (const [x, z, q] of [[0.17, 0.4, 0.075], [-0.17, 0.4, 0.075], [0, 0.53, 0.06], [0.24, -0.58, 0.07], [-0.24, -0.58, 0.07], [0, -0.66, 0.06]]) pinta(d, c, x, z, q);
      dois((l) => { for (const [y, z, q] of [[0.43, -0.12, 0.085], [0.34, 0.13, 0.055]]) d.bola(q, l * (c.lado(y, z) - 0.003), y, z, 0.16, 1, 1, 0, 0, l * 0.12, 18); });
      dois((l) => d.fio([[l * 0.07, 0.6, 0.36], [l * 0.1, 0.76, 0.4], [l * 0.17, 0.84, 0.48], [l * 0.2, 0.83, 0.56]], 0.012, 14).bola(0.036, l * 0.2, 0.825, 0.575, 1, 1, 1, 0, 0, 0, 14));
    });
    // os olhos são os faróis; embaixo, um sorriso
    dois((l) => o.cor(0xfffdf6, 0.25, 'liso', 0.1).bola(0.115, l * 0.19, 0.55, 0.66, 1, 1.08, 0.8, 0, 0, 0, 20).cor(0x33211c, 0.2).bola(0.062, l * 0.175, 0.555, 0.735, 1, 1.15, 0.5, 0, 0, 0, 16).cor(0xffffff, 0.2, 'liso', 0.3).bola(0.02, l * 0.175 + 0.022, 0.59, 0.765, 1, 1, 0.5, 0, 0, 0, 8));
    o.cor(0x5a2420, 0.6).fio([[-0.16, 0.385, 0.795], [-0.08, 0.335, 0.83], [0, 0.32, 0.84], [0.08, 0.335, 0.83], [0.16, 0.385, 0.795]], 0.014, 18);
    dois((l) => o.cor(0xf0a196, 0.7).bola(0.045, l * 0.29, 0.41, 0.725, 1.1, 0.7, 0.35, 0, l * 0.6, 0, 12));
    o.cor(CROMO, 0.3).fio([[-0.36, 0.2, 0.68], [-0.2, 0.195, 0.83], [0, 0.195, 0.87], [0.2, 0.195, 0.83], [0.36, 0.2, 0.68]], 0.03, 20).fio([[-0.36, 0.2, -0.68], [-0.2, 0.195, -0.83], [0, 0.195, -0.87], [0.2, 0.195, -0.83], [0.36, 0.2, -0.68]], 0.03, 20);
    luzinha(o, 0.27, 0.42, -0.745, 0.05, 0xe5483c); dentro(o, 0xf6e6cc, 0.28, -0.46, 0.29, 0.24);
    parabrisa(v, o, 0.615, 0.27, 0.29, 0.22, 0.2, 0.45, CROMO);
    return { lata: c.um, det, resto: o.fecha(), vidro: geo1(v), ...rodas(r, 0.15, 0.4, 'bola'), r, z: zs, assento: 0.31, atras: -0.12 };
  },
  jipe: () => {
    const f: Casco = { de: -0.8, ate: 0.86, w: [[-0.8, 0.41], [0.2, 0.41], [0.5, 0.39], [0.86, 0.37]], cima: [[-0.8, 0.41], [0.2, 0.41], [0.86, 0.36]], b: [[-0.8, 0.25], [0.86, 0.25]], t: [[-0.8, 0.62], [-0.5, 0.62], [-0.38, 0.47], [0.08, 0.47], [0.2, 0.63], [0.3, 0.65], [0.86, 0.6]], rb: 0.05, rt: 0.035, coroa: 0.018, ponta: 12, alto: 14, buracos: [{ de: -0.52, ate: 0.18, w: 0.36, y: 0.3 }] };
    const c = casco(f), o = new Obra(), v = new Obra(), r = 0.265, zs: [number, number] = [0.54, -0.5];
    const det = geoDe((d) => {
      d.cor(0xffffff);
      for (const z of zs) dois((l) => d.cubo(0.22, 0.045, 0.36, l * 0.46, 0.575, z, 0, 0, 0, 0.02).cubo(0.22, 0.045, 0.2, l * 0.46, 0.49, z + 0.235, 0.85, 0, 0, 0.02).cubo(0.22, 0.045, 0.2, l * 0.46, 0.49, z - 0.235, -0.85, 0, 0, 0.02));
      // a barra que protege, atrás do banco
      dois((l) => d.barra([l * 0.37, 0.6, -0.6], [l * 0.35, 1.1, -0.6], 0.027).barra([l * 0.36, 0.95, -0.6], [l * 0.38, 0.62, -0.78], 0.02).bola(0.027, l * 0.35, 1.1, -0.6)); d.barra([-0.35, 1.1, -0.6], [0.35, 1.1, -0.6], 0.027);
      dois((l) => d.barra([l * 0.45, 0.24, 0.24], [l * 0.45, 0.24, -0.2], 0.026));
    });
    // grade, faróis redondos e para-choque com guincho
    o.cor(0x3a3530, 0.7); for (let i = -2; i <= 2; i++) o.capsula(0.018, 0.12, i * 0.062, 0.47, 0.865, 0, 0, 0, 1, 1, 0.6);
    farol(o, 0.255, 0.48, 0.865, 0.072); luzinha(o, 0.3, 0.365, 0.865, 0.03, 0xf2a03c);
    o.cor(0x45403c, 0.6).cubo(0.86, 0.11, 0.1, 0, 0.235, 0.91, 0, 0, 0, 0.035).cubo(0.8, 0.09, 0.08, 0, 0.25, -0.83, 0, 0, 0, 0.03); dois((l) => o.cor(0xe58a3a, 0.5).aro(0.032, 0.012, l * 0.3, 0.29, 0.965, 0, Math.PI / 2));
    // no alto da barra, os farolzinhos de noite
    for (const x of [-0.24, -0.08, 0.08, 0.24]) o.cor(0x45403c, 0.6).tubo(0.052, 0.045, 0.05, x, 1.155, -0.61, Math.PI / 2, 0, 0, 16).cor(0xfff0b8, 0.2, 'liso', 0.3).bola(0.045, x, 1.155, -0.56, 1, 1, 0.3, 0, 0, 0, 14);
    // o estepe atrás, a corda e o galão de água
    o.em(0.08, 0.6, -0.88, () => { o.cor(PRETO, 0.85).aro(0.155, 0.07, 0, 0, 0, 0, 0, 0, Math.PI * 2, 26).cor(0xe6dcc6, 0.4).tubo(0.11, 0.11, 0.06, 0, 0, 0.02, -Math.PI / 2, 0, 0, 20).cor(CROMO, 0.3).bola(0.035, 0, 0, -0.045); }, 0, 1.05);
    o.cor(0x6fb0c9, 0.5).cubo(0.15, 0.22, 0.1, -0.27, 0.48, -0.86, 0, 0, 0, 0.03).cor(0xf4e6d0, 0.5).tubo(0.022, 0.022, 0.03, -0.31, 0.7, -0.86);
    luzinha(o, 0.36, 0.38, -0.81, 0.038, 0xe5483c);
    dentro(o, COURO, 0.3, -0.52, 0.34, 0.18, 0.36);
    parabrisa(v, o, 0.645, 0.25, 0.36, 0.35, 0.24, 0.12, 0x45403c, 0.02);
    dois((l) => o.cor(0x45403c, 0.5).barra([l * 0.37, 0.66, 0.24], [l * 0.46, 0.72, 0.24], 0.01).cubo(0.09, 0.08, 0.025, l * 0.48, 0.69, 0.24, 0, 0, 0, 0.012));
    return { lata: c.um, det, resto: o.fecha(), vidro: geo1(v), ...rodas(r, 0.2, 0.45, 'furo', (q, l) => { q.cor(PRETO, 0.85); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; q.cubo(0.19, 0.028, 0.05, l * 0.45, 0, 0, 0, 0, 0, 0.008); q.em(0, 0, 0, () => q.cubo(0.19, 0.03, 0.055, l * 0.45, r - 0.017, 0, 0, 0, 0, 0.008), 0, 1, a); } }), r, z: zs, assento: 0.33, atras: -0.16 };
  },
  picape: () => {
    const f: Casco = { de: -1.0, ate: 1.0, w: [[-1, 0.44], [0.3, 0.44], [0.7, 0.4], [1, 0.36]], cima: [[-1, 0.42], [0.25, 0.41], [0.7, 0.34], [1, 0.29]], b: [[-1, 0.21], [1, 0.21]], t: [[-1, 0.58], [-0.4, 0.58], [-0.3, 0.56], [0.1, 0.56], [0.26, 0.63], [0.6, 0.63], [1, 0.55]], rb: 0.07, rt: 0.06, coroa: 0.04, ponta: 7, alto: 6, buracos: [{ de: -0.95, ate: -0.46, w: 0.36, y: 0.35 }, { de: -0.38, ate: 0.24, w: 0.33, y: 0.28 }] };
    const c = casco(f, (_x, y, _z, cima) => !cima && y < 0.37), o = new Obra(), v = new Obra(), r = 0.23, zs: [number, number] = [0.6, -0.62];
    // para-lamas gordinhos, como os das picapes antigas
    const bojo = geoDe((d) => { d.cor(0xffffff); for (const z of zs) dois((l) => d.bola(0.3, l * 0.39, 0.28, z, 0.36, 0.86, 1.06, 0, 0, 0, 24)); });
    o.cor(CROMO, 0.28); for (let i = 0; i < 4; i++) o.capsula(0.014, 0.34 - i * 0.03, 0, 0.53 - i * 0.055, 0.985 + i * 0.006, 0, 0, Math.PI / 2, 1, 1, 0.8);
    farol(o, 0.37, 0.47, 0.88, 0.075);
    o.cor(CROMO, 0.28).fio([[-0.47, 0.22, 0.86], [-0.42, 0.22, 1.03], [0, 0.22, 1.06], [0.42, 0.22, 1.03], [0.47, 0.22, 0.86]], 0.042, 22).capsula(0.04, 0.8, 0, 0.23, -1.03, 0, 0, Math.PI / 2);
    luzinha(o, 0.4, 0.42, -0.995, 0.045, 0xe5483c); luzinha(o, 0.36, 0.335, 0.965, 0.03, 0xf2a03c);
    // caçamba com ripas de madeira, laranja e capim
    o.cor(0xb98a55, 0.9, 'madeira').cubo(0.7, 0.02, 0.48, 0, 0.35, -0.705, 0, 0, 0, 0.005); dois((l) => { for (const z of [-0.93, -0.7, -0.48]) o.cubo(0.035, 0.24, 0.035, l * 0.4, 0.57, z, 0, 0, 0, 0.01); o.varia(0.06).cubo(0.025, 0.06, 0.5, l * 0.4, 0.66, -0.705, 0, 0, 0, 0.01).cubo(0.025, 0.06, 0.5, l * 0.4, 0.75, -0.705, 0, 0, 0, 0.01); });
    caixote(o, 0.17, 0.38, -0.72, 0.31, 0.12); caixote(o, -0.16, 0.38, -0.79, 0.28, -0.1);
    o.cor(0xdcb75c, 0.95, 'palha').cubo(0.28, 0.15, 0.14, -0.16, 0.38, -0.55, 0, 0.05, 0, 0.03);
    dentro(o, COURO, 0.28, -0.38, 0.31, 0.24, 0.36);
    parabrisa(v, o, 0.63, 0.27, 0.36, 0.31, 0.24, 0.3, CROMO);
    dois((l) => o.cor(CROMO, 0.28).barra([l * 0.4, 0.6, 0.2], [l * 0.49, 0.7, 0.2], 0.01).bola(0.05, l * 0.5, 0.71, 0.2, 0.9, 0.8, 0.35, 0, 0, 0, 14).cubo(0.03, 0.022, 0.1, l * 0.445, 0.47, -0.2, 0, 0, 0, 0.008));
    return { lata: solda([c.um, bojo])!, det: c.dois, resto: o.fecha(), vidro: geo1(v), ...rodas(r, 0.16, 0.468, 'bola'), r, z: zs, assento: 0.31, atras: -0.1 };
  },
  conversivel: () => {
    const f: Casco = { de: -1.08, ate: 1.06, w: [[-1.08, 0.42], [-0.3, 0.45], [0.5, 0.45], [1.06, 0.41]], cima: [[-1.08, 0.37], [-0.3, 0.41], [0.5, 0.4], [1.06, 0.34]], b: [[-1.08, 0.2], [-0.5, 0.16], [0.6, 0.16], [1.06, 0.19]], t: [[-1.08, 0.5], [-0.6, 0.53], [-0.1, 0.5], [0.24, 0.55], [0.7, 0.53], [1.06, 0.46]], rb: 0.08, rt: 0.075, coroa: 0.03, ponta: 5, alto: 3.6, buracos: [{ de: -0.5, ate: 0.24, w: 0.33, y: 0.26 }] };
    const c = casco(f), o = new Obra(), v = new Obra(), r = 0.21, zs: [number, number] = [0.63, -0.64];
    const rabo = new THREE.Shape(); rabo.moveTo(-1.03, 0.36); rabo.lineTo(-1.09, 0.66); rabo.quadraticCurveTo(-1.08, 0.7, -1.0, 0.685); rabo.quadraticCurveTo(-0.62, 0.62, -0.28, 0.49); rabo.lineTo(-0.3, 0.4); rabo.closePath();
    const asas = geoDe((d) => { d.cor(0xffffff); dois((l) => d.forma(rabo, 0.045, l * 0.395, 0, 0, 0, -Math.PI / 2, 0, 1, 0.016)); });
    const lanca = new THREE.Shape(); lanca.moveTo(-0.9, 0.25); lanca.quadraticCurveTo(-0.98, 0.34, -0.9, 0.43); lanca.quadraticCurveTo(-0.3, 0.445, 0.3, 0.405); lanca.quadraticCurveTo(0.12, 0.34, -0.12, 0.31); lanca.quadraticCurveTo(-0.36, 0.28, -0.37, 0.25); lanca.closePath();
    const det = geoDe((d) => {
      d.cor(0xffffff); dois((l) => d.forma(lanca, 0.02, l * 0.446, 0, 0, 0, -Math.PI / 2, 0, 1, 0.006, 16));
      // a capota dobrada atrás do banco
      for (let i = 0; i < 3; i++) d.capsula(0.055 - i * 0.004, 0.58 - i * 0.04, 0, 0.575 + i * 0.035, -0.56 - i * 0.055, 0, 0, Math.PI / 2);
    });
    o.cor(CROMO, 0.22);
    dois((l) => o.fio([[l * 0.462, 0.415, 0.42], [l * 0.468, 0.455, -0.2], [l * 0.458, 0.46, -0.92]], 0.009, 16));
    o.fio([[-0.46, 0.23, 0.86], [-0.4, 0.23, 1.05], [0, 0.225, 1.1], [0.4, 0.23, 1.05], [0.46, 0.23, 0.86]], 0.038, 24).fio([[-0.45, 0.25, -0.9], [-0.4, 0.25, -1.08], [0, 0.25, -1.11], [0.4, 0.25, -1.08], [0.45, 0.25, -0.9]], 0.038, 24); dois((l) => o.bola(0.055, l * 0.2, 0.245, 1.085, 1, 1, 1.2));
    o.capsula(0.045, 0.42, 0, 0.36, 1.03, 0, 0, Math.PI / 2, 1, 1, 0.55); o.cor(0x5b5f68, 0.4); for (let i = -3; i <= 3; i++) o.capsula(0.008, 0.045, i * 0.062, 0.36, 1.055);
    farol(o, 0.32, 0.41, 0.985, 0.068);
    dois((l) => o.cor(0xe5483c, 0.25, 'liso', 0.3).bola(0.042, l * 0.395, 0.62, -1.08, 0.75, 1.1, 1.3, 0, 0, 0, 14).cor(0xe5483c, 0.25, 'liso', 0.3).bola(0.032, l * 0.3, 0.38, -1.06, 1.2, 0.8, 0.5, 0, 0, 0, 12));
    o.cor(0xf2c64a, 0.3).forma(estrela(5, 0.5), 0.02, 0, c.topo(0, 0.86) + 0.055, 0.86, 0, 0, 0, 0.05, 0.006).cor(CROMO, 0.25).barra([0, c.topo(0, 0.86) - 0.01, 0.86], [0, c.topo(0, 0.86) + 0.03, 0.86], 0.008);
    dentro(o, 0xe8806f, 0.26, -0.5, 0.32, 0.24, 0.34); o.cor(0xfff4e2, 0.7); for (const x of [-0.2, -0.07, 0.07, 0.2]) o.cubo(0.014, 0.3, 0.01, x, 0.3, -0.36, -0.12, 0, 0, 0.004);
    parabrisa(v, o, 0.555, 0.25, 0.36, 0.29, 0.21, 0.5, CROMO);
    dois((l) => o.cor(CROMO, 0.22).barra([l * 0.42, 0.52, 0.14], [l * 0.47, 0.59, 0.14], 0.009).bola(0.042, l * 0.475, 0.6, 0.14, 1, 0.8, 0.35, 0, 0, 0, 14).capsula(0.018, 0.12, l * 0.28, 0.17, -1.08, Math.PI / 2));
    return { lata: solda([c.um, asas])!, det, resto: o.fecha(), vidro: geo1(v), ...rodas(r, 0.14, 0.42, 'raio', (q, l) => q.cor(0xfff6e8, 0.6).aro(r * 0.76, r * 0.075, l * (0.42 + 0.062), 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 30, 1, 1, 0.5)), r, z: zs, assento: 0.29, atras: -0.14 };
  },
  futuro: () => {
    const f: Casco = { de: -1.0, ate: 1.0, w: [[-1, 0.42], [-0.4, 0.48], [0.4, 0.47], [1, 0.38]], cima: [[-1, 0.3], [-0.2, 0.38], [0.4, 0.35], [1, 0.26]], b: [[-1, 0.2], [-0.5, 0.12], [0.5, 0.12], [1, 0.16]], t: [[-1, 0.5], [-0.55, 0.62], [-0.1, 0.56], [0.24, 0.56], [0.6, 0.47], [1, 0.34]], rb: 0.11, rt: 0.15, coroa: 0.05, ponta: 3.2, alto: 2.6, buracos: [{ de: -0.46, ate: 0.22, w: 0.3, y: 0.27 }] };
    const c = casco(f, (_x, y, _z, cima) => !cima && y < 0.235), o = new Obra(), v = new Obra(), r = 0.205, zs: [number, number] = [0.56, -0.58];
    const quilha = new THREE.Shape(); quilha.moveTo(-0.5, 0.58); quilha.quadraticCurveTo(-0.8, 0.66, -1.02, 0.84); quilha.quadraticCurveTo(-1.06, 0.86, -1.05, 0.8); quilha.lineTo(-0.92, 0.5); quilha.closePath();
    const det = solda([c.dois, geoDe((d) => { d.cor(0xffffff); dois((l) => d.em(l * 0.23, 0, 0, () => d.forma(quilha, 0.03, 0, 0, 0, 0, -Math.PI / 2, 0, 1, 0.012, 14), 0, 1, 0, -l * 0.28)); })]);
    // faixa de luz na frente e atrás, e o motor de vento
    const boca = (z: number, s: number): P3[] => [-0.3, -0.17, 0, 0.17, 0.3].map((x): P3 => [x, z > 0 ? 0.315 : 0.42, z - s * (Math.abs(x) ** 2.2) * 1.55]);
    o.cor(0x2f3552, 0.35).fio(boca(0.965, 1), 0.042, 26).cor(0xa8f0ff, 0.2, 'liso', 0.85).fio(boca(1.0, 1), 0.019, 26).cor(0x2f3552, 0.35).fio(boca(-0.945, -1), 0.04, 26).cor(0xff8f8a, 0.2, 'liso', 0.6).fio(boca(-0.982, -1), 0.017, 26);
    dois((l) => o.cor(0x9aa3c8, 0.3).tubo(0.07, 0.055, 0.12, l * 0.14, 0.285, -0.86, -Math.PI / 2, 0, 0, 20).cor(0x8fe6ff, 0.2, 'liso', 0.8).bola(0.05, l * 0.14, 0.285, -0.975, 1, 1, 0.35, 0, 0, 0, 16));
    if (!economia.leve) { dois((l) => o.halo(l * 0.14, 0.285, -1.0, 0x8fe6ff, 0.34, 0, 0.35)); o.halo(0, 0.31, 1.03, 0xa8f0ff, 0.5, 0, 0.28); }
    o.cor(0xa8f0ff, 0.2, 'liso', 0.7); dois((l) => o.barra([l * (c.lado(0.4, -0.2) + 0.002), 0.4, -0.22], [l * (c.lado(0.4, 0.16) + 0.002), 0.4, 0.16], 0.009));
    dentro(o, 0x9fa6e0, 0.27, -0.46, 0.3, 0.22, 0.38);
    // a bolha de vidro, aberta em cima
    v.cor(0xbfeaff, 0.05).geo(new THREE.SphereGeometry(0.4, 30, 10, 0, Math.PI, Math.PI * 0.27, Math.PI * 0.25), new THREE.Matrix4().compose(new THREE.Vector3(0, 0.53, 0.06), new THREE.Quaternion(), new THREE.Vector3(0.92, 0.92, 1.05)));
    o.cor(0xe8ecf3, 0.25).em(0, 0.53, 0.06, () => o.aro(0.4 * Math.sin(Math.PI * 0.27), 0.014, 0, 0.4 * Math.cos(Math.PI * 0.27) * 0.92, 0, Math.PI / 2, 0, 0, Math.PI, 26, 0.92, 1.05, 1));
    return { lata: c.um, det, resto: o.fecha(), vidro: geo1(v), ...rodas(r, 0.14, 0.42, 'liso', (q, l) => q.cor(0xa8f0ff, 0.2, 'liso', 0.7).aro(r * 0.5, 0.01, l * 0.535, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 26)), r, z: zs, assento: 0.3, atras: -0.13 };
  },
};
const geo1 = (o: Obra): THREE.BufferGeometry | null => ((o.fecha().children[0] as THREE.Mesh | undefined)?.geometry as THREE.BufferGeometry) ?? null;

const prontos = new Map<string, Molde>();
const VIDRO = new THREE.MeshStandardMaterial({ color: 0xd8f1fb, roughness: 0.06, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
/** Um carro da loja, novinho. As formas ficam guardadas: abrir de novo é na hora. */
export function carroNovo(id: string): { obj: THREE.Group; assento: number; atras: number; rodas: THREE.Object3D[]; raioRoda: number } {
  const chave = `${id}${economia.leve ? '-' : ''}`, m = prontos.get(chave) ?? prontos.set(chave, RECEITA[id]()).get(chave)!, t = FABRICA[id], g = new THREE.Group();
  const poe = (geo: THREE.BufferGeometry | null, cor: number, rug: number, onde: THREE.Object3D = g) => { if (!geo) return; const x = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, roughness: rug })); x.castShadow = x.receiveShadow = true; onde.add(x); };
  poe(m.lata, t.tinta, 0.34); poe(m.det, t.tinta2, 0.42);
  g.add(m.resto.clone());
  if (m.vidro) { const x = new THREE.Mesh(m.vidro, VIDRO); x.renderOrder = 4; x.raycast = () => {}; g.add(x); }
  const base = (m.resto.children[0] as THREE.Mesh).material as THREE.Material;
  const rodas = m.z.map((z) => { const e = new THREE.Group(); e.position.set(0, m.r, z); const p = new THREE.Mesh(m.pneu, base); p.name = 'obra'; p.castShadow = true; e.add(p); poe(m.aro, t.aro, 0.35, e); g.add(e); return e; });
  return { obj: g, assento: m.assento, atras: m.atras, rodas, raioRoda: m.r };
}
