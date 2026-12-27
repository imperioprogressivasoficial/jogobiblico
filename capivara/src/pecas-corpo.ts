import * as THREE from 'three';
import { anel, bola, chapa, cola, F, fita, flor, junta, laco, liso, mistura, noBraco, poe, sup, tor, torN, torno, tubo, v3, type P3 } from './modela';
import { cor, mascara, mascaraGrande, massa, metal, pano, PANOS, PESO, tinge, type Pano, type Tecido } from './estampas';
import { CORPO as CORPO_GLSL, PANO as PANO_GLSL } from './capivara';
import type { Faz, Pedaco, Tinta } from './pecas';

const { PI, sin, cos, abs } = Math;
const G = PI / 180;
/** Onde a blusa é cortada: até onde vai a manga, a altura da barra, a gola e a abertura da frente. */
export interface Corte { manga: number; barra: number; gola: 'redonda' | 'v' | 'canoa' | 'quadrada' | 'alta'; abre?: number }
const GOLAS = { redonda: [0.02, 0.3, 1], v: [0.24, 0.27, 0], canoa: [0.07, 0.42, 1], quadrada: [0.13, 0.24, 2], alta: [-0.1, 0.5, 1] } as const;
/** Números que o pelo e o pano leem para saber o que está coberto. */
export const numeros = (c: Corte): [THREE.Vector4, THREE.Vector3] => [new THREE.Vector4(c.manga, c.barra, c.abre ?? 0, 0), new THREE.Vector3(...GOLAS[c.gola])];

export interface Malha extends Pano { corte: Corte; frente?: string; fofo?: number; gomos?: number; barrado?: string | number; peito?: string | number; /** Altura do cós: dali para baixo o pano é da cor `peito` (bermuda da farda), sem o peitilho da jardineira. */ calca?: number }
/** Pano que veste a própria forma do corpo (a malha dela, um pouco para fora). */
export function malha(o: Malha): THREE.MeshStandardMaterial {
  const m = pano({ ...o, lado: THREE.DoubleSide });
  m.alphaToCoverage = true;
  const cores = [o.a, o.b ?? 'branco', o.c ?? o.b ?? 'branco'].map((x) => new THREE.Color(cor(x)));
  const veludo = { trico: 0.5, veludo: 1, jeans: 0.12, cetim: 0.25, couro: 0.1, borracha: 0.05 }[o.tec ?? ''] ?? 0.3;
  const [corte, gola] = numeros(o.corte);
  m.userData.malha = true;
  const peso = PESO.u;
  m.onBeforeCompile = (s) => {
    s.uniforms.uPeso = peso;
    tinge(s, cores, veludo);
    Object.assign(s.uniforms, { uCorte: { value: corte }, uGola: { value: gola }, uFrente: { value: o.frente ? mascaraGrande(o.frente) : mascara('liso') }, uTem: { value: o.frente ? 1 : 0 }, uFofo: { value: o.fofo ?? 0 }, uGomos: { value: o.gomos ?? 0 }, uBarra: { value: new THREE.Color(cor(o.barrado ?? o.b ?? o.a)) }, uPeito: { value: new THREE.Color(cor(o.peito ?? o.a)) }, uMac: { value: o.peito === undefined ? 0 : 1 }, uCalca: { value: o.calca ?? 0 }, uRep: { value: (o.rep ?? 1) / (PANOS[o.est ?? 'liso']?.rep ?? 1) } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aZona; uniform float uPeso, uFofo, uGomos; varying vec3 vRep, vZona;' + CORPO_GLSL)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRep = position; vZona = aZona;
        float gomo = uGomos * sqrt(abs(sin((aZona.x > .4 ? dot(position, vec3(.79, -.496, .364)) : position.y) * 26.0)));
        transformed += gordo(position, aZona, uPeso) + normal * (0.034 + uFofo + gomo + 0.02 * max(uPeso, 0.0) + 0.006 * sin(position.y * 26.0 + position.x * 5.0) * smoothstep(0.7, 0.4, position.y));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uFrente; uniform float uTem, uMac, uCalca, uRep; uniform vec3 uBarra, uPeito; varying vec3 vRep, vZona;${PANO_GLSL}
        vec2 pele(vec3 p, vec3 z, out vec4 d){ // u, v do pano no tronco e na manga, sem risco nas costas
          vec3 q = p; float k = 1.9; if (z.x > .4) { vec3 b = vec3(abs(p.x), p.yz) - vec3(.5, .93, .12); q = vec3(dot(b, vec3(-.418, 0., .908)), dot(b, vec3(.789, -.495, .364)), dot(b, vec3(.45, .869, .207))); k = .5; }
          vec3 dx = dFdx(p), dy = dFdy(p); if (z.x > .4) { dx.x *= sign(p.x); dy.x *= sign(p.x); dx = vec3(dot(dx, vec3(-.418, 0., .908)), dot(dx, vec3(.789, -.495, .364)), dot(dx, vec3(.45, .869, .207))); dy = vec3(dot(dy, vec3(-.418, 0., .908)), dot(dy, vec3(.789, -.495, .364)), dot(dy, vec3(.45, .869, .207))); }
          float r = max(.01, dot(q.xz, q.xz)); d = vec4(k * (q.z * dx.x - q.x * dx.z) / r, 3.6 * dx.y, k * (q.z * dy.x - q.x * dy.z) / r, 3.6 * dy.y) * uRep;
          return vec2(atan(q.x, q.z) * k, q.y * 3.6) * uRep; }`)
      .replace('vec4 msk = texture2D(map, vMapUv);', `float dp = panoD(vRep, vZona); if (dp < 0.0) discard; diffuseColor.a = smoothstep(0.0, max(fwidth(dp) * 1.2, 1e-4), dp);
        vec4 gr; vec2 fuv = pele(vRep, vZona, gr); vec4 msk = textureGrad(map, fuv, gr.xy, gr.zw);
        if (uMac > .5) msk = vec4(0.0);`)
      .replace('texture2D(bumpMap, vBumpMapUv).r);', `textureGrad(bumpMap, fuv * 5.0, gr.xy * 5.0, gr.zw * 5.0).r);
        if (uTem > .5 && vRep.z > .1 && vZona.x < .4) { vec2 fq = vec2(vRep.x, vRep.y - .665) / .37 + .5; if (fq.x > 0. && fq.x < 1. && fq.y > 0. && fq.y < 1.) { vec4 fm = texture2D(uFrente, fq); diffuseColor.rgb = mix(mix(diffuseColor.rgb, uB, fm.r), uC, fm.g); } }
        if (uMac > .5) { float md = uCalca > 0. ? uCalca - vRep.y : max(min(.60 - vRep.y, 1.), min(min(.27 - abs(vRep.x), .84 - vRep.y), vRep.z)); if (vZona.x < .3) diffuseColor.rgb = mix(diffuseColor.rgb, uPeito * mix(.82, 1.06, textureGrad(bumpMap, fuv * 5.0, gr.xy * 5.0, gr.zw * 5.0).r) * mix(1.25, 1., step(.012, abs(md - .03))), smoothstep(0., .006, md)); }
        diffuseColor.rgb = mix(uBarra, diffuseColor.rgb, smoothstep(.034, .040, dp));`);
    // a trama do pano não tem uv na malha dela: o relevo vem só da cor
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '');
  };
  m.customProgramCacheKey = () => 'peca-malha';
  return m;
}
export const T = (g: THREE.BufferGeometry, m: THREE.Material, firme?: P3): Pedaco => ({ g, m, em: 'tronco', firme });
export const B = (g: THREE.BufferGeometry, m: THREE.Material): Pedaco => ({ g, m, em: 'braco' });
export const M = (o: Malha): Pedaco => ({ g: null as unknown as THREE.BufferGeometry, m: malha(o), em: 'tronco', corte: o.corte });
/** Pecinha colada na barriga: não estica quando ela engorda. */
export const pregado = (g: THREE.BufferGeometry, m: THREE.Material, az: number, y: number, fora = 0.05, giro = 0): Pedaco => { const p = tor(az, y, fora); return T(cola(g, p, torN(az, y), giro), m, tor(az, y).toArray() as P3); };
export const roda = (n: number, y: (az: number) => number, fora: number) => Array.from({ length: n }, (_, i) => { const az = (i / n) * 2 * PI; const a = az > PI ? az - 2 * PI : az; return { p: tor(a, y(a), fora), n: torN(a, Math.min(0.9, y(a))) }; });
/** Beirada enrolada na barra. */
const barraRolo = (y: number, fora = 0.04, g = 0.02) => tubo(roda(56, () => y + 0.012, fora).map((q) => q.p), g, { fecha: true, n: 90, l: 8 });
/** Punho nas duas mangas. */
export const punho = (t: number, r = 0.158, g = 0.02, larg = 0) => junta([1, -1].map((s) => { const c = larg ? sup(32, 10, (u, v) => { const a = v * 2 * PI; return noBraco(t - larg / 2 + cos(a) * larg * 0.5, u * 2 * PI, r + sin(a) * g); }, { fecha: true, ru: 6, rv: 1, vira: false }) : tubo(Array.from({ length: 28 }, (_, i) => noBraco(t, (i / 28) * 2 * PI, r)), g, { fecha: true, n: 48, l: 8 }); return poe(c, { e: [s, 1, 1] }); }));
/** Linha da gola, em volta do pescoço. */
export const pesc = (frente = 0.93, lado = 1.0, tras = 1.0) => (az: number) => { const a = abs(az); return a < PI / 2 ? mistura(frente, lado, liso(0.1, PI / 2, a)) : mistura(lado, tras, liso(PI / 2, PI, a)); };
const colarinho = (abre: number, larg: number, fora = 0.06, frente = 0.94) => junta([1, -1].map((s) => sup(26, 8, (u, v) => { // duas abas que caem da gola
  const az = s * mistura(abre, PI, u); const y = pesc(frente)(az); const bico = larg * (1 + 0.55 * liso(0.28, 0, u)); const k = Math.min(1, v * 1.4); const sob = v > 0.72 ? 0.02 : 0;
  return tor(az, y + 0.03 - bico * k + sob, fora + 0.03 * sin(k * PI) + 0.012 + (v > 0.72 ? -0.014 : 0));
}, { ru: 4, rv: 0.6, vira: s > 0 })));
const botoes = (ys: number[], m: THREE.Material, r = 0.028, az = 0) => ys.map((y) => pregado(junta([torno([[0, 0.012], [r * 0.6, 0.012], [r * 0.75, 0.02], [r, 0.012], [r, -0.01]], { n: 18, passo: 2 }).rotateX(PI / 2)]), m, az, y, 0.062));
const bolso = (m: THREE.Material, az: number, y: number, w = 0.15, h = 0.15) => pregado(chapa(F.caixa(w, h, 0.03), 0.022), m, az, y, 0.05);
const debrum = (t: Tinta) => pano({ a: t.b });
/** Saia rodada: da cintura até a barra, abrindo; babado faz as ondas. */
export function saia(o: { y0?: number; y1?: number; abre?: number; ondas?: number; alto?: number; fora?: number; ru?: number; /** Só este pedaço da mesma saia, um tiquinho para fora: a listra da barra acompanha cada prega. */ listra?: [number, number] }): THREE.BufferGeometry {
  const [y0, y1, ab, n, al] = [o.y0 ?? 0.56, o.y1 ?? 0.24, o.abre ?? 0.17, o.ondas ?? 13, o.alto ?? 0.03];
  return sup(156, o.listra ? 4 : 16, (u, w) => {
    const v = o.listra ? mistura(o.listra[0], o.listra[1], w) : w, sai = o.listra ? 0.007 : 0; const az = u * 2 * PI - PI; const j = Math.min(1, v * 1.07); const y = mistura(y0, y1, j) - (v > 0.94 ? 0.008 : 0);
    const cheio = Math.max(tor(az, y0, 0).length() * 0 + Math.hypot(tor(az, y).x, tor(az, y).z), Math.hypot(tor(az, y0).x, tor(az, y0).z)) + (o.fora ?? 0.05);
    const r = cheio + ab * j ** 1.3 + al * cos(az * n) * j ** 0.8 - (v > 0.94 ? 0.012 : 0);
    return v3(sin(az) * (r + sai), y, cos(az) * (r + sai));
  }, { fecha: true, ru: o.ru ?? 16, rv: 2, vira: true });
}
export const cinto = (y: number, larg: number, fora = 0.06, esp = 0.03) => fita(roda(64, () => y, fora), larg, esp, { fecha: true, ru: 0.7, rv: 12 });
const zMac = (az: number, y: number, f = 0.055) => tor(az, y, f);
const alca = (s: number, y0: number, fora = 0.062) => fita(new THREE.CatmullRomCurve3([[24, y0], [27, 0.9], [38, 0.97], [66, 1.02], [100, 1.03], [135, 1.0], [160, 0.9], [168, 0.72]].map(([a, y]) => zMac(s * a * G, y, fora))).getPoints(34).map((p) => ({ p, n: v3(p.x * 0.4, p.y > 0.96 ? 1 : 0.1, p.z).normalize() })), 0.085, 0.024, { rv: 5, ru: 0.6 });
const CURTA: Corte = { manga: 0.27, barra: 0.33, gola: 'redonda' };
const LONGA: Corte = { manga: 0.42, barra: 0.32, gola: 'redonda' };
const DES = ['coracao', 'estrela', 'cruz', 'pata', 'flor', 'peixe', 'nuvem', 'pomba', 'coroa', 'sol', 'arco', 'barco', 'foguete', 'sete', 'borboleta', 'capi', 'morango', 'nota', 'raio', 'lua', 'folha', 'cereja'];
/** Estampa que começa com '#' é um desenho grande na frente. */
const separa = (t: Tinta) => (t.est.startsWith('#') || DES.includes(t.est) ? { frente: t.est.replace('#', ''), est: 'liso' } : { est: t.est });

const capuz = (dentro: number) => sup(44, 18, (u, v) => { const az = mistura(0.62, 2 * PI - 0.62, u); const w = sin(u * PI) ** 0.7; const a = v * PI * 1.12; const r = (0.03 + 0.10 * w) * (1 - dentro * 0.18); const p = tor(az, 0.99, 0.10 + 0.09 * w); const n = v3(sin(az), 0, cos(az)); return p.addScaledVector(n, cos(a) * r * 1.1).add(v3(0, sin(a) * r * 0.9 - 0.02 + 0.03 * w, 0)); }, { ru: 8, rv: 1.4, vira: false });
const cordinhas = () => junta([1, -1].flatMap((s) => [tubo([tor(s * 0.2, 0.93, 0.07), tor(s * 0.21, 0.86, 0.09), tor(s * 0.19, 0.77, 0.075)], 0.014, { n: 16, l: 8 }), poe(new THREE.CapsuleGeometry(0.019, 0.04, 6, 12), { p: tor(s * 0.19, 0.755, 0.078).toArray() as P3 })]));
/** Bolso canguru, que acompanha a barriga. */
function canguru(): THREE.BufferGeometry {
  const f = new THREE.Shape(); f.moveTo(-0.24, -0.1); f.lineTo(0.24, -0.1); f.lineTo(0.24, -0.02); f.lineTo(0.15, 0.11); f.lineTo(-0.15, 0.11); f.lineTo(-0.24, -0.02); f.closePath();
  const g = chapa(f, 0.03); const q = g.getAttribute('position'); for (let i = 0; i < q.count; i++) { const p = tor(q.getX(i) / 0.6, 0.5 + q.getY(i), 0.062 + q.getZ(i)); q.setXYZ(i, p.x, p.y, p.z); } g.computeVertexNormals(); return g;
}
const ziper = (ab: number, fora = 0.062, larg = 0.045, y1 = 0.33) => junta([1, -1].map((s) => fita(Array.from({ length: 20 }, (_, i) => { const y = mistura(0.95, y1, i / 19); const az = s * Math.asin(Math.min(0.9, ab / 0.5)); return { p: tor(az, y, fora), n: torN(az, y) }; }), larg, 0.026, { rv: 6 })));
/** Roupa feita no ateliê: tipo, tecido, onde foi cortada e os enfeites [desenho, ângulo, altura, cor, giro]. */
export type Enfeite = [string, number, number, string, number];
export interface Criada { tipo: 'blusa' | 'vestido' | 'conjunto' | 'moletom' | 'jaqueta' | 'tunica'; tec: Tecido; manga: number; barra: number; gola: Corte['gola']; enf: Enfeite[]; linha?: boolean }
export const ENFEITES: Record<string, (c: string) => Omit<Pedaco, 'em' | 'firme'>[]> = {
  botao: (c) => [{ g: torno([[0, 0.014], [0.03, 0.014], [0.038, 0.026], [0.052, 0.024], [0.056, 0.004], [0.05, -0.012]], { n: 26, passo: 2 }).rotateX(PI / 2), m: massa(c, { rug: 0.25 }) }, { g: junta([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => bola(0.007, { p: [0.012 * x, 0.012 * y, 0.016], n: 8 }))), m: massa('marrom') }],
  coracao: (c) => [{ g: chapa(F.coracao(0.066), 0.035), m: pano({ a: c, tec: 'veludo' }) }],
  estrela: (c) => [{ g: chapa(F.estrela(0.078), 0.035), m: c === 'ouro' || c === 'prata' ? metal(c) : pano({ a: c, tec: 'cetim' }) }],
  cruz: (c) => [{ g: chapa(F.cruz(0.08), 0.035), m: c === 'ouro' || c === 'prata' ? metal(c) : pano({ a: c, tec: 'cetim' }) }],
  flor: (c) => { const f = flor(0.085, 6); return [{ g: f.petalas, m: pano({ a: c, tec: 'veludo' }) }, { g: f.miolo, m: pano({ a: c === 'amarelo' ? 'branco' : 'amarelo' }) }]; },
  laco: (c) => { const l = laco(0.085, { pontas: true }); return [{ g: junta([l.fita, l.no]), m: pano({ a: c, tec: 'cetim', lado: THREE.DoubleSide }) }]; },
  perola: (c) => [{ g: bola(0.036, { n: 18 }), m: massa(c, { rug: 0.14, brilho: 2 }) }],
  peixe: (c) => [{ g: chapa(F.peixe(0.085), 0.03), m: pano({ a: c, tec: 'cetim' }) }],
};
/** Quanto a roupa criada fica longe da pele naquela altura (a saia abre para baixo). */
export function longe(x: Criada, y: number, az = 0): number {
  const fofo = x.tipo === 'moletom' ? 0.022 : x.tipo === 'jaqueta' ? 0.016 : x.tec === 'trico' ? 0.014 : 0;
  if (x.tipo === 'blusa' || x.tipo === 'moletom' || x.tipo === 'jaqueta' || y > 0.55) return 0.045 + fofo;
  const j = Math.min(1, (0.56 - y) / Math.max(0.05, 0.56 - x.barra)); const r = (h: number) => { const p = tor(az, h); return Math.hypot(p.x, p.z); }; const tun = x.tipo === 'tunica';
  return Math.max(0, r(0.56) - r(y)) + 0.055 + (tun ? 0.09 : 0.17) * j ** 1.3 + (tun ? 0.016 : 0.03) * cos(az * (tun ? 9 : 13)) * j ** 0.8;
}
/** Onde a linha passa: uma manga, a outra e a barra. Cada ponto: lugar, para onde olha e o rumo da linha. */
export function costuras(x: Criada, volta = false): { p: THREE.Vector3; n: THREE.Vector3; d: THREE.Vector3 }[][] {
  const l: { p: THREE.Vector3; n: THREE.Vector3 }[][] = []; const fofo = longe(x, 0.9) - 0.045;
  if (x.manga > 0.1) for (const s of [1, -1]) l.push(Array.from({ length: volta ? 26 : 15 }, (_, i) => { const a = volta ? (i / 26) * 2 * PI : mistura(-1.35, 1.35, i / 14); const p = noBraco(x.manga - 0.05, a, 0.158 + fofo); const n = p.clone().sub(noBraco(x.manga - 0.05)).normalize(); p.x *= s; n.x *= s; return { p, n }; }));
  const y = x.barra + 0.045; const N = volta ? 84 : 26;
  l.push(Array.from({ length: N }, (_, i) => { const az = volta ? (i / N) * 2 * PI - PI : mistura(-1.12, 1.12, i / (N - 1)); return { p: tor(az, y, longe(x, y, az) + 0.004), n: torN(az, y).setY(0.12).normalize() }; }));
  return l.map((q) => q.map((o, i) => ({ ...o, d: q[Math.min(q.length - 1, i + 1)].p.clone().sub(q[Math.max(0, i - 1)].p).normalize() })));
}
const pontinhos = (x: Criada, braco: boolean) => { const l = costuras(x, true); const q = (braco ? l.slice(0, -1) : l.slice(-1)).flat(); return q.length ? junta(q.map(({ p, n, d }) => { const b = d.clone().cross(n).normalize(); return new THREE.CapsuleGeometry(0.0085, 0.032, 2, 5).applyMatrix4(new THREE.Matrix4().makeBasis(b, d, n).setPosition(p)); })) : null; };
/** O enfeite costurado no lugar onde a criança tocou. */
export function enfeite([d, az, y, c, giro]: Enfeite, fora = 0.062): Pedaco[] { const p = tor(az, y, fora + 0.012); const n = torN(az, y); const firme = tor(az, y).toArray() as P3; return ENFEITES[d](c).map((q) => ({ g: cola(q.g, p.clone(), n, giro), m: q.m, em: 'tronco' as const, firme })); }

export const CORPO: Record<string, Faz> = {
  criada: (t) => {
    const x = t.extra as Criada; const p: Pano = { a: t.a, b: t.b, c: t.c, est: t.est, tec: x.tec }; const deb = pano({ a: t.b, tec: x.tec });
    const rodada = x.tipo === 'vestido' || x.tipo === 'tunica'; const conj = x.tipo === 'conjunto'; const jaq = x.tipo === 'jaqueta'; const mol = x.tipo === 'moletom';
    const barra = rodada || conj ? 0.5 : x.barra; const fofo = longe(x, 0.9) - 0.045;
    const l = [M({ ...p, corte: { manga: x.manga, barra, gola: x.gola, ...(jaq ? { abre: 0.085 } : {}) }, fofo })];
    if (x.manga > 0.05) l.push(B(punho(x.manga - 0.006, 0.15 + fofo, mol ? 0.03 : 0.02, x.manga > 0.38 ? 0.05 : 0), deb));
    if (rodada) l.push(T(saia({ y1: x.barra, abre: x.tipo === 'tunica' ? 0.09 : 0.17, ondas: x.tipo === 'tunica' ? 9 : 13, alto: x.tipo === 'tunica' ? 0.016 : 0.03 }), pano({ ...p, lado: THREE.DoubleSide })), T(cinto(0.565, 0.07), deb));
    else if (conj) l.push(T(saia({ y1: x.barra, abre: 0.17 }), pano({ a: t.b, b: t.a, c: t.c, est: 'liso', tec: x.tec, lado: THREE.DoubleSide })), T(cinto(0.56, 0.06), pano({ a: t.c, tec: 'cetim' })));
    else l.push(T(barraRolo(barra + 0.004, 0.04 + fofo * 0.7, mol || jaq ? 0.032 : 0.02), deb));
    if (mol) l.push(T(capuz(0), pano({ ...p, lado: THREE.DoubleSide })), T(capuz(1), pano({ a: t.b, lado: THREE.BackSide })), T(cordinhas(), pano({ a: t.c })), T(canguru(), pano(p)));
    if (jaq) l.push(T(ziper(0.085, 0.062, 0.045, barra), metal('prata', 0.35)), T(colarinho(0.24, 0.13, 0.075), pano({ a: t.b, tec: 'veludo' })));
    if (x.linha) { const fio = pano({ a: t.c, tec: 'cetim' }); l.push(T(pontinhos(x, false)!, fio)); const m = pontinhos(x, true); if (m) l.push(B(m, fio)); }
    return l.concat(x.enf.flatMap((q) => enfeite(q, longe(x, q[2], q[1]))));
  },
  camiseta: (t) => [M({ ...t, ...separa(t), corte: CURTA }), T(barraRolo(0.33), debrum(t)), B(punho(0.262), debrum(t))],
  regata: (t) => [M({ ...t, ...separa(t), corte: { manga: 0, barra: 0.33, gola: 'canoa' } }), T(barraRolo(0.33), debrum(t))],
  mangalonga: (t) => [M({ ...t, ...separa(t), corte: LONGA }), T(barraRolo(0.32), debrum(t)), B(punho(0.415, 0.152, 0.022, 0.06), debrum(t))],
  polo: (t) => [M({ ...t, corte: CURTA }), T(barraRolo(0.33), debrum(t)), B(punho(0.262, 0.156, 0.022, 0.05), debrum(t)), T(colarinho(0.16, 0.1), debrum(t)), T(fita([0.96, 0.9, 0.84, 0.78].map((y) => ({ p: tor(0, y, 0.045), n: torN(0, y) })), 0.075, 0.016), pano(t)), ...botoes([0.89, 0.81], pano({ a: t.c }), 0.022)],
  social: (t) => [M({ ...t, corte: { ...LONGA, manga: 0.41 } }), T(barraRolo(0.32), pano(t)), B(punho(0.415, 0.156, 0.022, 0.08), pano({ a: t.b })), T(colarinho(0.12, 0.13, 0.062), pano({ a: t.b })), T(fita(Array.from({ length: 16 }, (_, i) => { const y = mistura(0.95, 0.34, i / 15); return { p: tor(0, y, 0.043), n: torN(0, y) }; }), 0.08, 0.016, { rv: 6, ru: 0.8 }), pano({ a: t.b })), ...botoes([0.86, 0.74, 0.62, 0.5, 0.39], massa(t.c, { rug: 0.3 }), 0.024), bolso(pano({ a: t.b }), 0.52, 0.72, 0.15, 0.14)],
  moletom: (t) => {
    const pe: Pano = { ...t, tec: 'algodao', ...separa(t) };
    return [M({ ...pe, ...separa(t), corte: { ...LONGA, barra: 0.31 }, fofo: 0.022 }), T(barraRolo(0.32, 0.055, 0.034), debrum(t)), B(punho(0.42, 0.158, 0.034, 0.075), debrum(t)), T(capuz(0), pano({ ...pe, lado: THREE.DoubleSide })), T(capuz(1), pano({ a: t.b, lado: THREE.BackSide })), T(cordinhas(), pano({ a: t.c })), T(canguru(), pano({ ...pe }))];
  },
  jaqueta: (t) => {
    const ab = 0.085;
    return [M({ ...t, ...(DES.includes(t.est) ? { est: 'liso' } : {}), tec: t.est === 'liso' ? 'couro' : 'jeans', corte: { ...LONGA, abre: ab }, fofo: 0.016 }), T(ziper(ab), metal('prata', 0.35)), T(colarinho(0.24, 0.13, 0.075), pano({ a: t.b, tec: 'veludo' })), T(barraRolo(0.32, 0.055, 0.032), debrum(t)), B(punho(0.42, 0.158, 0.032, 0.07), debrum(t)), bolso(pano({ a: t.b }), 0.62, 0.52, 0.16, 0.12), bolso(pano({ a: t.b }), -0.62, 0.52, 0.16, 0.12)];
  },
  colete: (t) => {
    const ab = 0.06; const zip = (s: number) => fita(Array.from({ length: 20 }, (_, i) => { const y = mistura(0.95, 0.34, i / 19); const az = s * Math.asin(ab / 0.5); return { p: tor(az, y, 0.075), n: torN(az, y) }; }), 0.05, 0.04, { rv: 6 });
    return [M({ ...t, corte: { manga: 0, barra: 0.32, gola: 'redonda', abre: ab }, fofo: 0.02, gomos: 0.04, tec: 'cetim' }), T(junta([zip(1), zip(-1)]), pano({ a: t.b })), T(tubo(roda(40, pesc(0.95, 1.0, 1.0), 0.085).map((q) => q.p), 0.045, { fecha: true, n: 80 }), pano({ a: t.b, tec: 'veludo' })), T(barraRolo(0.33, 0.06, 0.035), debrum(t)), ...botoes([0.82, 0.66, 0.5], metal(), 0.03, 0.16)];
  },
  sueter: (t) => [M({ ...t, tec: 'trico', corte: { ...LONGA, gola: 'alta' }, fofo: 0.018, rep: 0.9 }), T(barraRolo(0.33, 0.055, 0.04), pano({ a: t.b, tec: 'trico' })), B(punho(0.43, 0.156, 0.036, 0.1), pano({ a: t.b, tec: 'trico' })), T(tubo(roda(44, pesc(0.955, 1.0, 1.01), 0.055).map((q) => q.p), 0.06, { fecha: true, n: 90, ru: 1, rv: 10 }), pano({ a: t.b, tec: 'trico' }))],
  vestido: (t) => {
    const l = laco(0.13, { pontas: true });
    return [M({ ...t, corte: { manga: 0.2, barra: 0.5, gola: 'redonda' } }), B(punho(0.2, 0.165, 0.03), debrum(t)), T(saia({}), pano({ ...t, lado: THREE.DoubleSide })), T(saia({ y0: 0.31, y1: 0.225, abre: 0.05, fora: 0.17, alto: 0.03 }), pano({ a: t.b, lado: THREE.DoubleSide })), T(cinto(0.565, 0.07), pano({ a: t.b, tec: 'cetim' })), pregado(junta([l.fita, l.no]), pano({ a: t.b, tec: 'cetim', lado: THREE.DoubleSide }), 0.42, 0.56, 0.1)];
  },
  princesa: (t) => {
    const cam = [0, 1, 2].map((i) => saia({ y0: 0.6 - i * 0.12, y1: 0.42 - i * 0.095, abre: 0.10 + i * 0.015, fora: 0.055 + i * 0.045, ondas: 16 + i * 3, alto: 0.028 }));
    const fofa = junta([1, -1].map((s) => poe(sup(30, 14, (u, v) => { const a = v * PI; return noBraco(0.02 + v * 0.17, u * 2 * PI, 0.13 + 0.07 * sin(a) * (1 + 0.07 * cos(u * 2 * PI * 9))); }, { fecha: true, vira: true, ru: 6, rv: 1 }), { e: [s, 1, 1] })));
    return [M({ ...t, corte: { manga: 0.06, barra: 0.55, gola: 'quadrada' }, tec: 'cetim' }), B(fofa, pano({ a: t.b, tec: 'cetim' })), T(junta([cam[0], cam[2]]), pano({ ...t, tec: 'cetim', lado: THREE.DoubleSide })), T(cam[1], pano({ a: t.b, tec: 'cetim', lado: THREE.DoubleSide })), T(cinto(0.61, 0.055), metal()), pregado(chapa(F.coracao(0.07), 0.04), massa(t.c, { rug: 0.08, brilho: 2.4 }), 0, 0.61, 0.1)];
  },
  bailarina: (t) => {
    const tule = [0, 1, 2, 3].map((i) => saia({ y0: 0.54 - i * 0.012, y1: 0.36 - i * 0.045, abre: 0.27 - i * 0.045, ondas: 22 + i * 3, alto: 0.028, ru: 20 }));
    const f = flor(0.1, 6);
    return [M({ ...t, corte: { manga: 0, barra: 0.5, gola: 'canoa' }, tec: 'cetim' }), T(junta([tule[0], tule[2]]), Object.assign(pano({ a: t.a, lado: THREE.DoubleSide }), { transparent: true, opacity: 0.86 })), T(junta([tule[1], tule[3]]), Object.assign(pano({ a: t.b, lado: THREE.DoubleSide }), { transparent: true, opacity: 0.86 })), T(cinto(0.55, 0.06), pano({ a: t.b, tec: 'cetim' })), pregado(f.petalas, pano({ a: t.c }), -0.4, 0.56, 0.1), pregado(f.miolo, pano({ a: 'amarelo' }), -0.4, 0.56, 0.1)];
  },
  /** Farda da escola: camisa polo com brasão; bermuda para ele, saia de prega para ela. */
  farda: (t) => {
    const saiote = t.est === 'saia', cos = 0.47;
    const escudo = (r: number) => { const f = new THREE.Shape(); f.moveTo(-r, r * 0.9); f.quadraticCurveTo(0, r * 1.15, r, r * 0.9); f.lineTo(r, -r * 0.1); f.quadraticCurveTo(r * 0.95, -r * 0.8, 0, -r * 1.25); f.quadraticCurveTo(-r * 0.95, -r * 0.8, -r, -r * 0.1); f.closePath(); return f; };
    const l = [
      M({ a: t.a, b: t.b, c: t.c, est: 'liso', corte: { ...CURTA, barra: saiote ? 0.42 : 0.14 }, barrado: t.b, ...(saiote ? {} : { peito: t.b, calca: cos }) }),
      B(punho(0.262, 0.157, 0.022, 0.045), pano({ a: t.b })), B(punho(0.222, 0.157, 0.008), pano({ a: t.c })), T(colarinho(0.16, 0.115, 0.064), pano({ a: t.b })),
      T(fita([0.93, 0.87, 0.81, 0.75].map((y) => ({ p: tor(0, y, 0.045), n: torN(0, y) })), 0.085, 0.016), pano({ a: t.a })), ...botoes([0.8, 0.745], metal(t.c, 0.3), 0.017),
      // o brasão: escudo de ouro, fundo azul e um coração
      pregado(chapa(escudo(0.088), 0.03), metal(t.c, 0.32), 0.52, 0.72, 0.056), pregado(chapa(escudo(0.071), 0.02), pano({ a: t.b, tec: 'veludo' }), 0.52, 0.72, 0.07), pregado(chapa(F.coracao(0.036), 0.02), massa(t.a, { rug: 0.35 }), 0.52, 0.722, 0.083),
    ];
    if (saiote) {
      const k = laco(0.1, { pontas: true });
      l.push(T(saia({ y0: 0.5, y1: 0.225, abre: 0.125, ondas: 20, alto: 0.02, fora: 0.052, ru: 20 }), pano({ a: t.b, lado: THREE.DoubleSide })), T(saia({ y0: 0.5, y1: 0.225, abre: 0.125, ondas: 20, alto: 0.02, fora: 0.052, ru: 20, listra: [0.72, 0.84] }), pano({ a: t.a, lado: THREE.DoubleSide })),
        T(cinto(0.505, 0.06), pano({ a: t.b, tec: 'cetim' })), pregado(k.fita, pano({ a: 'vermelho', tec: 'cetim', lado: THREE.DoubleSide }), 0, 0.875, 0.105), pregado(k.no, pano({ a: 'vermelho', tec: 'cetim' }), 0, 0.875, 0.105));
    } else {
      l.push(T(barraRolo(0.145, 0.045, 0.022), pano({ a: t.b })), T(cinto(cos + 0.005, 0.055, 0.052, 0.022), pano({ a: 'marrom', tec: 'couro' })), pregado(chapa(F.caixa(0.085, 0.065, 0.02), 0.02), metal(t.c, 0.28), 0, cos + 0.005, 0.066), bolso(pano({ a: t.b }), 0.62, 0.34, 0.13, 0.11), bolso(pano({ a: t.b }), -0.62, 0.34, 0.13, 0.11),
        pregado(chapa(escudo(0.052), 0.05), pano({ a: 'vermelho', tec: 'cetim' }), 0, 0.885, 0.096), T(sup(12, 14, (u, v) => { const w = v < 0.78 ? mistura(0.045, 0.1, v / 0.78) : 0.1 * (1 - (v - 0.78) / 0.22); return tor(((u - 0.5) * w) / 0.5, 0.86 - v * 0.2, 0.08 + 0.01 * (1 - (2 * u - 1) ** 2)); }, { vira: true }), pano({ a: 'vermelho', tec: 'cetim', lado: THREE.DoubleSide })));
    }
    return l;
  },
  jardineira: (t) => {
    const fivela = (s: number) => pregado(torno([[0, 0.012], [0.03, 0.014], [0.036, 0], [0.03, -0.01]], { n: 20 }).rotateX(PI / 2), metal('ouro', 0.3), s * 0.42, 0.8, 0.085);
    return [M({ a: t.b, b: t.c, est: t.est, corte: { manga: 0.27, barra: 0.14, gola: 'redonda' }, peito: t.a, barrado: t.a, tec: 'jeans' }), B(punho(0.262), pano({ a: t.b })), T(junta([alca(1, 0.8), alca(-1, 0.8)]), pano({ a: t.a, tec: 'jeans' })), fivela(1), fivela(-1), bolso(pano({ a: t.a, tec: 'jeans' }), 0, 0.68, 0.24, 0.16), pregado(chapa(t.est === 'liso' ? F.estrela(0.05) : F.coracao(0.045), 0.02), pano({ a: t.c }), 0, 0.68, 0.07)];
  },
  bata: (t) => {
    const bab = (y: number, l: number, f: number) => sup(150, 8, (u, v) => { const az = u * 2 * PI - PI; const yy = pesc(y, 1.0, 1.0)(az); return tor(az, yy - l * v, f + 0.05 * v + 0.02 * cos(az * 17) * v); }, { fecha: true, vira: true, ru: 16, rv: 1 });
    const f = flor(0.07, 5);
    return [M({ ...t, corte: { manga: 0.3, barra: 0.31, gola: 'canoa' } }), T(bab(0.93, 0.13, 0.05), pano({ a: t.b, lado: THREE.DoubleSide })), T(saia({ y0: 0.36, y1: 0.26, abre: 0.05, ondas: 18, alto: 0.022 }), pano({ a: t.b, lado: THREE.DoubleSide })), B(punho(0.3, 0.16, 0.03), debrum(t)), pregado(f.petalas, pano({ a: t.c }), 0, 0.83, 0.11), pregado(f.miolo, pano({ a: 'amarelo' }), 0, 0.83, 0.11)];
  },
  tunica: (t) => {
    const faixas = fita(Array.from({ length: 22 }, (_, i) => { const y = mistura(0.95, 0.24, i / 21); return { p: tor(0, y, 0.05 + (y < 0.4 ? (0.4 - y) * 0.42 : 0)), n: torN(0, Math.max(0.42, y)) }; }), 0.12, 0.02, { rv: 6 });
    const ponta = (az: number, l: number) => pregado(junta([sup(6, 12, (u, v) => v3((u - 0.5) * 0.085, -v * l, 0.012 * sin(v * 6)), { rv: 2 }), ...[-0.03, 0, 0.03].map((x) => poe(new THREE.CapsuleGeometry(0.009, 0.05, 4, 8), { p: [x, -l - 0.02, 0] }))]), pano({ a: t.b, lado: THREE.DoubleSide }), az, 0.53, 0.1);
    return [M({ ...t, corte: { manga: 0.4, barra: 0.45, gola: 'v' }, rep: 0.8 }), T(saia({ y0: 0.52, y1: 0.17, abre: 0.10, ondas: 9, alto: 0.018 }), pano({ ...t, lado: THREE.DoubleSide, rep: 0.8 })), T(faixas, pano({ a: t.c })), B(punho(0.4, 0.168, 0.026), debrum(t)), T(cinto(0.55, 0.09, 0.065), pano({ a: t.b })), ponta(0.3, 0.2), ponta(0.42, 0.15), pregado(bola(0.05, { e: [1.2, 1, 0.8] }), pano({ a: t.b }), 0.36, 0.55, 0.09)];
  },
  pijama: (t) => [M({ ...t, corte: { ...LONGA, barra: 0.28 }, fofo: 0.012, barrado: t.b }), T(colarinho(0.14, 0.11, 0.066), pano({ a: t.b })), B(punho(0.415, 0.158, 0.026, 0.06), debrum(t)), T(barraRolo(0.29, 0.05, 0.026), debrum(t)), ...botoes([0.84, 0.7, 0.56, 0.42], pano({ a: t.b }), 0.032), bolso(pano({ a: t.b }), 0.5, 0.7, 0.16, 0.15), pregado(chapa(F.estrela(0.045), 0.018), pano({ a: t.c }), 0.5, 0.7, 0.07)],
  chuva: (t) => {
    const cap = sup(44, 16, (u, v) => { const az = mistura(0.55, 2 * PI - 0.55, u); const w = sin(u * PI) ** 0.6; const a = v * PI * 1.1; const r = 0.03 + 0.085 * w; return tor(az, 0.99, 0.1 + 0.08 * w).addScaledVector(v3(sin(az), 0, cos(az)), cos(a) * r).add(v3(0, sin(a) * r * 0.9 - 0.02, 0)); }, { ru: 8, rv: 1.4, vira: true });
    return [M({ ...t, corte: { ...LONGA, barra: 0.4 }, tec: 'borracha', fofo: 0.018 }), T(saia({ y0: 0.46, y1: 0.2, abre: 0.07, ondas: 6, alto: 0.012, fora: 0.052 }), pano({ ...t, tec: 'borracha', lado: THREE.DoubleSide })), T(cap, pano({ ...t, tec: 'borracha', lado: THREE.DoubleSide })), B(punho(0.42, 0.165, 0.022), pano({ a: t.b, tec: 'borracha' })), ...botoes([0.82, 0.66, 0.5], massa(t.b, { rug: 0.2 }), 0.042), bolso(pano({ a: t.b, tec: 'borracha' }), 0.55, 0.46, 0.17, 0.12), bolso(pano({ a: t.b, tec: 'borracha' }), -0.55, 0.46, 0.17, 0.12)];
  },
};

/* ---------- pescoço ---------- */
const colar = (n: number, frente: number, fora = 0.075) => roda(n, pesc(frente, 1.0, 1.0), fora);
/** Cordão com pingente pendurado na frente. */
export const cordao = (m: THREE.Material, frente = 0.82, g = 0.012) => T(tubo(colar(48, frente, 0.066).map((q) => q.p), g, { fecha: true, n: 110, l: 8 }), m);
const contas_ = (n: number, r: number, frente: number, qual: (i: number) => boolean) => junta(colar(n, frente, 0.055 + r * 0.6).filter((_, i) => qual(i)).map((q) => bola(r, { p: q.p.toArray() as P3, n: 14 })));
export const PESCOCO: Record<string, Faz> = {
  gravata: (t) => {
    const g = sup(20, 26, (u, v) => { const L = 0.46; const w = v < 0.08 ? 0.075 : v < 0.8 ? mistura(0.062, 0.165, (v - 0.08) / 0.72) : 0.165 * (1 - (v - 0.8) / 0.2); const x = (u - 0.5) * w; const y = 0.9 - v * L; return tor(x / 0.5, y, 0.078 + 0.014 * (1 - (2 * u - 1) ** 2)); }, { ru: 0.9, rv: 3.4, vira: true });
    return [T(g, pano({ ...t, lado: THREE.DoubleSide, tec: 'cetim' })), pregado(poe(chapa(F.caixa(0.1, 0.085, 0.025), 0.06), {}), pano({ ...t, tec: 'cetim', a: t.a }), 0, 0.905, 0.095), T(colarinho(0.1, 0.09, 0.062), pano({ a: t.b }))];
  },
  borboleta: (t) => { const l = laco(0.155, { dobras: 1 }); return [pregado(l.fita, pano({ ...t, lado: THREE.DoubleSide, tec: 'cetim' }), 0, 0.89, 0.11), pregado(l.no, pano({ a: t.b, tec: 'cetim' }), 0, 0.89, 0.11), T(fita(colar(56, 0.915, 0.06), 0.045, 0.022, { fecha: true, rv: 10, ru: 0.4 }), pano({ a: t.b, tec: 'cetim' }))]; },
  cachecol: (t) => {
    const volta = sup(72, 14, (u, v) => { const az = u * 2 * PI - PI; const a = v * 2 * PI; const y = pesc(0.905, 0.985, 0.99)(az); const r = 0.075 * (1 + 0.1 * cos(a * 3 + az * 2)); return tor(az, y + sin(a) * r * 1.05, 0.10 + cos(a) * r); }, { fecha: true, ru: 9, rv: 1.6, vira: true });
    const ponta = (az: number, L: number, k: number) => sup(12, 26, (u, v) => { const x = (u - 0.5) * 0.17; const y = 0.9 - v * L; const q = tor(az + x / 0.5, y, 0.10 + k + 0.012 * sin(v * 9)); return q; }, { ru: 1, rv: 3, vira: true });
    const franja = (az: number, L: number, k: number) => junta(Array.from({ length: 7 }, (_, i) => { const a = az + ((i / 6 - 0.5) * 0.16) / 0.5; return poe(new THREE.CapsuleGeometry(0.011, 0.06, 4, 8), { p: tor(a, 0.87 - L, 0.10 + k).toArray() as P3 }); }));
    const la = pano({ ...t, tec: 'trico', lado: THREE.DoubleSide, rep: 0.9 });
    return [T(volta, la), T(junta([ponta(0.34, 0.42, 0.02), ponta(0.2, 0.3, 0)]), la), T(junta([franja(0.34, 0.42, 0.02), franja(0.2, 0.3, 0)]), pano({ a: t.b, tec: 'trico' }))];
  },
  lencinho: (t) => {
    const tri = sup(36, 18, (u, v) => { const az = (u - 0.5) * 2 * 1.25 * (1 - v * 0.985); const topo = pesc(0.925, 1.0, 1.0)(az); const y = mistura(topo, 0.9 - 0.36 * (1 - v) ** 0 * v, v); return tor(az, y, 0.07 + 0.022 * sin(v * PI) + 0.01 * cos(az * 7) * (1 - v)); }, { ru: 4, rv: 1.8, vira: true });
    return [T(tri, pano({ ...t, lado: THREE.DoubleSide, rep: 0.9 })), T(tubo(colar(48, 0.935, 0.075).map((q) => q.p), 0.03, { fecha: true, n: 90, rv: 9 }), pano({ ...t, rep: 0.9 }))];
  },
  perolas: (t) => [T(contas_(34, 0.036, 0.86, () => true), massa(t.a, { rug: 0.16, brilho: 1.8 })), ...(t.est === 'liso' ? [] : [T(contas_(30, 0.027, 0.76, () => true), massa(t.b, { rug: 0.16, brilho: 1.8 }))]), pregado(junta([chapa(F.gota(0.055), 0.05)]), massa(t.c, { rug: 0.06, brilho: 2.6 }), 0, t.est === 'liso' ? 0.79 : 0.68, 0.085)],
  pingente: (t) => {
    const f = { coracoes: F.coracao, estrelas: F.estrela, cruzes: F.cruz, flores: F.flor, peixes: F.peixe, folhas: F.folha, gotas: F.gota }[t.est] ?? F.coracao;
    return [cordao(metal(t.b === 'prata' ? 'prata' : 'ouro')), pregado(chapa(f(0.115) as THREE.Shape, 0.055), t.a === 'ouro' || t.a === 'prata' ? metal(t.a, 0.2) : massa(t.a, { rug: 0.12, brilho: 2 }), 0, 0.71, 0.095), pregado(anel(0.025, 0.008).rotateX(PI / 2), metal(t.b === 'prata' ? 'prata' : 'ouro'), 0, 0.83, 0.09)];
  },
  medalha: (t) => {
    const tira = (s: number) => fita(Array.from({ length: 20 }, (_, i) => { const u = i / 19; const az = s * mistura(1.15, 0.03, u); const y = mistura(1.0, 0.7, u ** 1.25); return { p: tor(az, y, 0.066 + 0.02 * u), n: torN(az, Math.min(0.9, y)) }; }), 0.08, 0.016, { ru: 1, rv: 4 });
    return [T(junta([tira(1), tira(-1)]), pano({ ...t, lado: THREE.DoubleSide, tec: 'cetim' })), pregado(torno([[0, 0.02], [0.085, 0.02], [0.1, 0.034], [0.115, 0.03], [0.12, 0], [0.115, -0.02], [0, -0.02]], { n: 44 }).rotateX(PI / 2), metal(t.c === 'prata' ? 'prata' : 'ouro', 0.22), 0, 0.6, 0.095), pregado(chapa((t.est === 'cruzes' ? F.cruz(0.07) : t.est === 'coracoes' ? F.coracao(0.065) : F.estrela(0.075)), 0.025), metal(t.c === 'prata' ? 'prata' : 'ouro', 0.12), 0, 0.6, 0.12)];
  },
  havaiano: (t) => {
    const n = 20; const q = colar(n, 0.8, 0.08); const l = q.map((x, i) => { const f = flor(0.095, 5); return { i, p: cola(f.petalas, x.p, x.n, i), m: cola(f.miolo, x.p.clone(), x.n, i) }; });
    return [T(junta(l.filter((x) => x.i % 2 === 0).map((x) => x.p)), pano({ a: t.a, tec: 'veludo' })), T(junta(l.filter((x) => x.i % 2).map((x) => x.p)), pano({ a: t.b, tec: 'veludo' })), T(junta(l.map((x) => x.m)), pano({ a: t.c })), T(tubo(q.map((x) => tor(Math.atan2(x.p.x, x.p.z), x.p.y, 0.055)), 0.02, { fecha: true, n: 80 }), pano({ a: 'verde' }))];
  },
  sininho: (t) => [T(fita(colar(60, 0.9, 0.066), 0.075, 0.03, { fecha: true, ru: 0.6, rv: 10 }), pano({ ...t, tec: t.est === 'liso' ? 'couro' : 'algodao' })), pregado(junta([torno([[0.012, 0.085], [0.045, 0.075], [0.075, 0.03], [0.082, -0.03], [0.098, -0.055], [0.094, -0.065], [0.07, -0.055]], { n: 36 }), bola(0.028, { p: [0, -0.065, 0] }), anel(0.022, 0.008, { p: [0, 0.095, 0], g: [PI / 2, 0, 0] })]), metal(t.b === 'prata' ? 'prata' : 'ouro', 0.2), 0, 0.79, 0.115)],
  lacarote: (t) => { const l = laco(0.23, { pontas: true }); return [pregado(l.fita, pano({ ...t, lado: THREE.DoubleSide }), 0, 0.85, 0.12), pregado(l.no, pano({ a: t.b }), 0, 0.85, 0.12), T(fita(colar(56, 0.92, 0.062), 0.05, 0.02, { fecha: true, rv: 10, ru: 0.4 }), pano({ a: t.b }))]; },
  renda: (t) => {
    const g = (l: number, f: number, n: number) => sup(168, 9, (u, v) => { const az = u * 2 * PI - PI; const y = pesc(0.94, 1.0, 1.0)(az); const bico = 1 + 0.16 * abs(cos((az * n) / 2)); return tor(az, y - l * bico * v, f + 0.035 * sin(v * 1.6)); }, { fecha: true, vira: true, ru: 14, rv: 1 });
    return [T(g(0.2, 0.05, 18), pano({ ...t, lado: THREE.DoubleSide })), T(g(0.11, 0.066, 18), pano({ a: t.b, lado: THREE.DoubleSide })), ...[0.86].map((y) => pregado(chapa(F.coracao(0.045), 0.03), massa(t.c, { rug: 0.12, brilho: 2 }), 0, y, 0.11))];
  },
  micangas: (t) => { const k = [t.a, t.b, t.c, 'amarelo']; return k.map((c, j) => T(contas_(32, 0.033, 0.83, (i) => i % 4 === j), massa(c, { rug: 0.3 }))).concat(pregado(chapa(({ estrelas: F.estrela(0.085), coracoes: F.coracao(0.075), cruzes: F.cruz(0.085), flores: F.flor(0.08) } as Record<string, THREE.Shape>)[t.est] ?? F.redondo(0.07), 0.045), massa(t.a, { rug: 0.25 }), 0, 0.76, 0.095)); },
};

/* ---------- costas ---------- */
/** Alças de mochila: saem de trás, passam no ombro e voltam por baixo do braço. */
export const alcas = (m: THREE.Material, larg = 0.095, fora = 0): Pedaco => T(junta([1, -1].map((s) => fita(new THREE.CatmullRomCurve3([[158, 0.86], [138, 0.98], [108, 1.03], [78, 1.03], [54, 0.98], [41, 0.89], [40, 0.79], [47, 0.69], [62, 0.62], [84, 0.585], [112, 0.58], [140, 0.6], [164, 0.62]].map(([a, y]) => tor(s * a * G, y, (a > 55 && y < 0.7 ? 0.05 : 0.064) + fora))).getPoints(60).map((p) => ({ p, n: v3(p.x, p.y > 0.97 ? 0.6 : 0, p.z).normalize() })), larg, 0.034, { rv: 9, ru: 0.7 }))), m);
const ATRAS: P3 = [0, 0.62, -0.56];
/** Põe nas costas o que foi feito de frente (a frente da peça olha para trás dela). */
export const C = (g: THREE.BufferGeometry, m: THREE.Material, y = 0.64, fundo = 0.6): Pedaco => T(poe(g, { g: [0.04, PI, 0], p: [0, y, -fundo] }), m, ATRAS);
const almofadado = (w: number, h: number, f: number, e = 0.45): THREE.BufferGeometry => sup(48, 28, (u, v) => { const [a, b] = [u * 2 * PI, (v - 0.5) * PI]; const s = (x: number, k: number) => Math.sign(x) * abs(x) ** k; const c = s(cos(b), e); return v3(s(cos(a), e) * c * w * 0.5, s(sin(b), e) * h * 0.5, s(sin(a), e) * c * f * 0.5); }, { fecha: true, vira: true, ru: 7, rv: 3 });
export const asaPena = (s: number, n: number, r: number) => junta(Array.from({ length: n }, (_, i) => { const u = i / (n - 1); const a = mistura(1.25, -0.55, u); const l = r * (0.62 + 0.42 * sin((0.25 + u * 0.75) * PI)); return poe(bola(1, { e: [l * 0.5, l * 0.17, 0.035], n: 18 }), { p: [l * 0.45, 0, 0] }).rotateZ(a * 0.95).translate(0.06, 0.02 - u * 0.1, 0.012 * i).applyMatrix4(new THREE.Matrix4().makeScale(s, 1, 1)); }).map((g) => { if (s < 0) { const i = g.getIndex()!; for (let k = 0; k < i.count; k += 3) { const x = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, x); } } return g; }));
export const asas = (g: THREE.BufferGeometry, m: THREE.Material, y = 0.8): Pedaco => T(poe(g, { p: [0, y, -0.60] }), m, [0, 0.8, -0.5]);
export const COSTAS: Record<string, Faz> = {
  /** A mochila da escola: bolso com a carinha de capivara, garrafinha do lado e o lápis para fora. */
  escolinha: (t) => {
    const zip = metal('ouro', 0.3), rosto = pano({ a: 'caramelo', tec: 'veludo' }), escuro = massa('preto', { rug: 0.15 });
    return [alcas(pano({ a: t.a }), 0.1, 0.026), C(almofadado(0.72, 0.78, 0.36), pano({ a: t.a })), C(almofadado(0.66, 0.3, 0.27, 0.6).translate(0, 0.245, 0.07), pano({ a: t.b })), C(almofadado(0.56, 0.38, 0.17).translate(0, -0.165, 0.17), pano({ a: t.c })),
      C(tubo([[-0.27, 0.115, 0.17], [-0.12, 0.105, 0.205], [0.12, 0.105, 0.205], [0.27, 0.115, 0.17]], 0.012, { n: 26 }), zip), C(junta([poe(new THREE.CapsuleGeometry(0.017, 0.055, 4, 10), { p: [0.2, 0.065, 0.2] }), anel(0.02, 0.007, { p: [0.2, 0.108, 0.2], g: [PI / 2, 0, 0] })]), zip),
      C(tubo([[-0.1, 0.36, 0], [-0.09, 0.46, 0], [0.09, 0.46, 0], [0.1, 0.36, 0]], 0.024, { n: 22 }), pano({ a: t.b })),
      // a carinha no bolso
      C(junta([bola(0.13, { e: [1.12, 0.9, 0.34], p: [0, -0.15, 0.25] }), ...[1, -1].map((s) => bola(0.036, { e: [1, 1, 0.6], p: [0.1 * s, -0.055, 0.25], n: 14 }))]), rosto), C(bola(0.075, { e: [1.2, 0.82, 0.42], p: [0, -0.185, 0.285] }), pano({ a: 'marrom', tec: 'veludo' })),
      C(junta([...[1, -1].map((s) => bola(0.017, { p: [0.062 * s, -0.115, 0.29], n: 12 })), ...[1, -1].map((s) => bola(0.009, { p: [0.022 * s, -0.172, 0.318], n: 8 }))]), escuro),
      // garrafinha de um lado, lápis do outro
      C(torno([[0, -0.3], [0.066, -0.3], [0.07, -0.27], [0.07, -0.07], [0.045, -0.03]], { n: 26 }).translate(0.405, 0, 0.03), massa('ceu', { rug: 0.12, brilho: 2 })), C(torno([[0.05, -0.04], [0.052, 0.02], [0.03, 0.035], [0.018, 0.075], [0, 0.08]], { n: 22 }).translate(0.405, 0, 0.03), massa('vermelho', { rug: 0.3 })), C(almofadado(0.19, 0.18, 0.2).translate(0.395, -0.245, 0.03), pano({ a: t.b })),
      C(poe(torno([[0, -0.2], [0.028, -0.2], [0.028, -0.2], [0.028, 0.02]], { n: 8 }), { g: [0, 0, 0.16], p: [-0.37, 0.02, 0.05] }), massa('amarelo', { rug: 0.4 })), C(poe(torno([[0.028, 0.02], [0.011, 0.07]], { n: 8 }), { g: [0, 0, 0.16], p: [-0.37, 0.02, 0.05] }), massa('creme', { rug: 0.7 })), C(poe(torno([[0.011, 0.07], [0, 0.092]], { n: 8 }), { g: [0, 0, 0.16], p: [-0.37, 0.02, 0.05] }), massa('azul', { rug: 0.5 })), C(almofadado(0.17, 0.2, 0.18).translate(-0.385, -0.22, 0.03), pano({ a: t.b }))];
  },
  escolar: (t) => [alcas(pano({ a: t.b })), C(almofadado(0.66, 0.72, 0.34), pano({ ...t, rep: 0.8 })), C(almofadado(0.5, 0.34, 0.16).translate(0, -0.15, 0.17), pano({ a: t.b })), C(junta([tubo([[-0.28, 0.12, 0.12], [-0.22, 0.27, 0.13], [0, 0.31, 0.13], [0.22, 0.27, 0.13], [0.28, 0.12, 0.12]], 0.013, { n: 40 }), tubo([[-0.2, -0.02, 0.24], [0, -0.01, 0.262], [0.2, -0.02, 0.24]], 0.012, { n: 20 }), poe(new THREE.CapsuleGeometry(0.016, 0.05, 4, 10), { p: [0.18, -0.06, 0.255] })]), metal('ouro', 0.3)), C(tubo([[-0.09, 0.35, 0], [-0.08, 0.44, 0], [0.08, 0.44, 0], [0.09, 0.35, 0]], 0.022, { n: 20 }), pano({ a: t.b })), C(chapa((t.est === 'liso' ? F.estrela(0.08) : F.coracao(0.07)), 0.03).translate(0, -0.17, 0.262), pano({ a: t.c }))],
  bicho: (t) => {
    const olho = [1, -1].flatMap((s) => [bola(0.042, { p: [0.14 * s, 0.05, 0.2], e: [1, 1.1, 0.6], n: 16 })]);
    const or = { coelho: (s: number) => poe(bola(1, { e: [0.075, 0.23, 0.05] }), { g: [0, 0, -0.2 * s], p: [0.15 * s, 0.42, 0] }), sapo: (s: number) => bola(0.11, { p: [0.17 * s, 0.28, 0.06] }), gato: (s: number) => poe(torno([[0, 0.19], [0.1, 0.02], [0.11, -0.03]], { n: 24, ez: 0.45 }), { g: [0, 0, -0.35 * s], p: [0.2 * s, 0.26, 0] }) }[t.est as 'coelho'] ?? ((s: number) => bola(0.11, { p: [0.23 * s, 0.27, 0], e: [1, 1, 0.55] }));
    return [alcas(pano({ a: t.b })), C(junta([almofadado(0.68, 0.62, 0.36, 0.75), or(1), or(-1)]), pano({ a: t.a, tec: 'veludo' })), C(junta([bola(0.15, { e: [1.25, 0.85, 0.5], p: [0, -0.09, 0.14] }), ...[1, -1].map((s) => bola(0.05, { p: [0.23 * s, -0.05, 0.15], e: [1, 0.8, 0.4] }))]), pano({ a: t.b, tec: 'veludo' })), C(junta([...olho, bola(0.038, { e: [1.3, 0.9, 0.7], p: [0, -0.035, 0.215] }), tubo([[-0.05, -0.11, 0.205], [0, -0.13, 0.212], [0.05, -0.11, 0.205]], 0.009, { n: 14 })]), massa('preto', { rug: 0.15 })), C(junta([1, -1].map((s) => bola(0.013, { p: [0.14 * s + 0.014, 0.068, 0.225], n: 8 }))), massa('branco'))];
  },
  anjo: (t) => [alcas(pano({ a: t.b }), 0.06), asas(junta([asaPena(1, 7, 0.72), asaPena(-1, 7, 0.72)]), pano({ a: t.a, tec: 'veludo' })), asas(junta([asaPena(1, 5, 0.46).translate(0, 0.03, -0.05), asaPena(-1, 5, 0.46).translate(0, 0.03, -0.05)]), pano({ a: t.b, tec: 'veludo' })), C(chapa(F.coracao(0.09), 0.05), pano({ a: t.c, tec: 'cetim' }), 0.8, 0.68)],
  fada: (t) => {
    const asa = (s: number, r: number, k = 1) => poe(chapa(F.asa(r), 0.022, 0.008), { e: [s * k, k, 1], g: [0, s * 0.28, 0] }); const m = Object.assign(massa(t.a, { rug: 0.15, op: 0.78, brilho: 2 }), { side: THREE.DoubleSide });
    const bol = junta([1, -1].flatMap((s) => [[0.62, 0.42, 0.075], [0.75, 0.24, 0.05], [0.42, -0.26, 0.06], [0.38, 0.3, 0.055]].map(([x, y, r]) => bola(r, { e: [1, 1, 0.3], p: [x * s * 0.95, y, -0.275 * x - 0.008], n: 16 }))));
    return [alcas(pano({ a: t.b }), 0.055), asas(junta([asa(1, 0.82), asa(-1, 0.82)]), m), asas(bol, pano({ a: t.b, tec: 'cetim' })), asas(junta([1, -1].map((s) => tubo([[0.02 * s, -0.1, -0.02], [0.33 * s, 0.33, -0.115], [0.62 * s, 0.55, -0.19]], (u) => 0.02 * (1 - u * 0.6), { n: 24 }))), pano({ a: t.c })), C(poe(new THREE.CapsuleGeometry(0.05, 0.34, 8, 18), {}), pano({ a: t.c }), 0.8, 0.64)];
  },
  joaninha: (t) => {
    const casca = (s: number) => poe(sup(30, 20, (u, v) => { const a = u * PI; const b = v * PI; return v3(0.37 * sin(b) * sin(a / 2) * 1.0, 0.40 * cos(b), 0.24 * sin(b) * cos(a / 2)); }, { vira: true }), { e: [s, 1, 1], g: [0, 0, s * 0.10], p: [0.025 * s, 0, 0] });
    const pin = junta([1, -1].flatMap((s) => [[0.14, 0.2], [0.24, 0.0], [0.13, -0.17], [0.07, 0.03]].map(([x, y]) => { const z = 0.24 * Math.sqrt(Math.max(0, 1 - (x / 0.38) ** 2 - (y / 0.41) ** 2)); return cola(bola(0.055, { e: [1, 1, 0.25], n: 16 }), v3((x + 0.02) * s, y, z), v3((x * s) / 0.14, y / 0.17, z / 0.058)); })));
    return [alcas(pano({ a: t.b })), C(junta([casca(1), casca(-1)]), massa(t.a, { rug: 0.22 })), C(pin, massa(t.b, { rug: 0.3 })), C(junta([bola(1, { e: [0.33, 0.37, 0.16] }), bola(0.17, { p: [0, 0.4, 0.02], e: [1.15, 0.8, 0.8] })]), pano({ a: t.b })), C(junta([1, -1].flatMap((s) => [tubo([[0.05 * s, 0.5, 0.03], [0.1 * s, 0.6, 0.05], [0.16 * s, 0.64, 0.07]], 0.011, { n: 12 }), bola(0.028, { p: [0.16 * s, 0.645, 0.07], n: 12 })])), pano({ a: t.b })), C(junta([1, -1].map((s) => bola(0.036, { p: [0.075 * s, 0.43, 0.14], n: 12 }))), massa('branco'))];
  },
  capa: (t) => {
    const g = (dentro: number) => sup(60, 26, (u, v) => { const a = (u - 0.5) * 2; const az = PI + a * mistura(1.35, 1.12, v); const y = mistura(0.985, 0.10, v); const r = Math.hypot(tor(az, Math.max(0.3, y)).x, tor(az, Math.max(0.3, y)).z) + 0.07 + 0.20 * v ** 1.4 + 0.026 * cos(a * 14) * v - dentro * 0.012; return v3(sin(az) * r, y - 0.03 * cos(a * 14) * (v > 0.98 ? 1 : 0), cos(az) * r); }, { ru: 8, rv: 4, vira: true });
    const gola = tubo(roda(40, pesc(0.93, 1.0, 1.0), 0.078).map((q) => q.p), 0.034, { fecha: true, n: 80, rv: 8 });
    return [T(g(0), pano({ ...t, tec: 'cetim' })), T(g(1), pano({ a: t.b, tec: 'cetim', lado: THREE.BackSide })), T(gola, pano({ a: t.b, tec: 'cetim' })), pregado(chapa(t.est === 'cruzes' ? F.cruz(0.08) : t.est === 'coracoes' ? F.coracao(0.07) : F.estrela(0.08), 0.045), metal(), 0, 0.91, 0.115)];
  },
  casco: (t) => {
    const R = (x: number, y: number) => 0.30 * Math.sqrt(Math.max(0, 1 - (x / 0.43) ** 2 - (y / 0.46) ** 2));
    const placas = junta([[0, 0, 0.13], ...Array.from({ length: 6 }, (_, i) => [sin((i * PI) / 3) * 0.235, cos((i * PI) / 3) * 0.25, 0.105])].map(([x, y, r]) => { const z = R(x, y) + 0.012; return cola(torno([[0, 0.028], [r * 0.7, 0.024], [r * 0.95, 0.004], [r, -0.03]], { n: 6, passo: 3 }).rotateX(PI / 2), v3(x, y, z), v3(x / 0.185, y / 0.21, z / 0.09)); }));
    return [alcas(pano({ a: t.c })), C(junta([bola(1, { e: [0.43, 0.46, 0.30], n: 36 })]), pano({ a: t.a, tec: 'couro' })), C(placas, pano({ a: t.b, tec: 'couro' })), C(poe(anel(0.44, 0.045, { e: [1, 1, 1.07] }), { g: [PI / 2, 0, 0] }), pano({ a: t.c, tec: 'couro' }))];
  },
  foguete: (t) => {
    const tubo_ = (x: number) => torno([[0, 0.42], [0.06, 0.34], [0.12, 0.2], [0.135, 0.05], [0.135, -0.2], [0.11, -0.28], [0.11, -0.28], [0.14, -0.34], [0.12, -0.35], [0, -0.33]], { n: 32, ru: 3, rv: 3 }).translate(x, 0, 0);
    const fogo = (x: number, r: number, h: number) => torno([[0, -h], [r * 0.5, -h * 0.72], [r, -h * 0.25], [r * 0.8, 0], [0, 0.02]], { n: 24 }).translate(x, -0.34, 0);
    return [alcas(pano({ a: t.b })), C(junta([tubo_(0.17), tubo_(-0.17)]), pano({ ...t, tec: 'cetim' })), C(junta([-0.17, 0.17].flatMap((x) => [torno([[0, 0.425], [0.065, 0.335], [0.105, 0.24], [0.11, 0.235]], { n: 28 }).translate(x, 0.008, 0), poe(anel(0.138, 0.018), { p: [x, -0.18, 0] })]).concat(chapa(F.caixa(0.2, 0.26, 0.05), 0.12))), massa(t.b, { rug: 0.3 })), C(cola(chapa(F.estrela(0.075), 0.03), v3(0, 0, 0.075), v3(0, 0, 1)), metal()), C(junta([fogo(0.17, 0.09, 0.24), fogo(-0.17, 0.09, 0.24)]), Object.assign(massa('mostarda', { rug: 0.9 }), { emissive: new THREE.Color(0xff8a2a), emissiveIntensity: 0.5 })), C(junta([fogo(0.17, 0.05, 0.15).translate(0, 0, 0.045), fogo(-0.17, 0.05, 0.15).translate(0, 0, 0.045)]), Object.assign(massa('amarelo', { rug: 0.9 }), { emissive: new THREE.Color(0xffd35a), emissiveIntensity: 0.6 }))];
  },
  cesta: (t) => {
    const q = [[-0.13, 0.2, 'vermelho', 0.12], [0.12, 0.22, 'verde', 0.115], [0, 0.27, 'amarelo', 0.12]] as const;
    return [alcas(pano({ a: t.b })), C(torno([[0, -0.36], [0.25, -0.36], [0.27, -0.34], [0.31, 0], [0.335, 0.17], [0.35, 0.18], [0.35, 0.21], [0.32, 0.2], [0.3, 0.1]], { n: 48, ru: 7, rv: 4, ez: 0.72 }), pano({ a: 'caramelo', tec: 'palha' })), C(sup(96, 9, (u, v) => { const a = u * 2 * PI; const r = 0.35 + 0.012 * cos(a * 12); return v3(sin(a) * r, 0.215 - v * (0.10 + 0.035 * abs(cos(a * 5))), cos(a) * r * 0.74); }, { fecha: true, ru: 12, rv: 1, vira: true }), pano({ ...t, lado: THREE.DoubleSide })), ...q.map(([x, y, c, r]) => C(bola(r, { p: [x, y, 0] }), massa(c, { rug: 0.35 }))), C(junta(q.map(([x, y, , r]) => poe(chapa(F.folha(0.055), 0.014), { g: [0.5, 0, 0.6], p: [x + 0.03, y + r + 0.02, 0.02] }))), pano({ a: 'verde' }))];
  },
  violao: (t) => {
    const cx = new THREE.Shape(); cx.moveTo(0, -0.44); cx.bezierCurveTo(0.36, -0.44, 0.36, -0.1, 0.2, -0.02); cx.bezierCurveTo(0.12, 0.04, 0.27, 0.12, 0.22, 0.24); cx.bezierCurveTo(0.16, 0.36, -0.16, 0.36, -0.22, 0.24); cx.bezierCurveTo(-0.27, 0.12, -0.12, 0.04, -0.2, -0.02); cx.bezierCurveTo(-0.36, -0.1, -0.36, -0.44, 0, -0.44);
    const g = (x: THREE.BufferGeometry) => x.rotateZ(-0.55).translate(-0.02, -0.02, 0.03);
    const corda = T(fita(new THREE.CatmullRomCurve3([[-155, 0.9], [-120, 1.02], [-80, 1.03], [-48, 0.95], [-20, 0.84], [12, 0.7], [45, 0.56], [80, 0.45], [120, 0.42], [150, 0.44]].map(([a, y]) => tor(a * G, y, 0.068))).getPoints(60).map((p) => ({ p, n: v3(p.x, p.y > 0.97 ? 0.6 : 0, p.z).normalize() })), 0.08, 0.026, { rv: 10, ru: 0.7 }), pano({ ...t, a: t.b, b: t.a }));
    return [corda, C(g(chapa(cx, 0.15, 0.03, 20)), massa(t.a, { rug: 0.25 })), C(g(chapa(cx, 0.02, 0.004, 20).scale(0.93, 0.93, 1).translate(0, 0, 0.075)), massa('pessego', { rug: 0.35 })), C(g(junta([torno([[0, 0.012], [0.085, 0.012], [0.095, 0]], { n: 28 }).rotateX(PI / 2).translate(0, 0.02, 0.086), chapa(F.caixa(0.16, 0.035, 0.01), 0.03).translate(0, -0.22, 0.095), chapa(F.caixa(0.085, 0.62, 0.02), 0.06).translate(0, 0.52, 0.055)])), massa('marrom', { rug: 0.4 })), C(g(junta([chapa(F.caixa(0.14, 0.17, 0.03), 0.055).translate(0, 0.9, 0.05), ...[1, -1].flatMap((s) => [0.85, 0.94].map((y) => bola(0.022, { p: [0.09 * s, y, 0.05], n: 10 })))])), massa(t.a, { rug: 0.3 })), C(g(junta([-0.022, 0, 0.022].map((x) => tubo([[x, -0.22, 0.115], [x, 0.4, 0.1], [x, 0.84, 0.09]], 0.004, { n: 6, l: 6 })))), metal('prata'))];
  },
  acampar: (t) => {
    const rolo = (y: number, r: number) => torno([[0, 0.34], [r - 0.02, 0.34], [r, 0.32], [r, -0.32], [r - 0.02, -0.34], [0, -0.34]], { n: 28, ru: 4, rv: 4 }).rotateZ(PI / 2).translate(0, y, 0.02);
    return [alcas(pano({ a: t.b })), C(almofadado(0.62, 0.66, 0.36), pano({ ...t, tec: 'couro' })), C(almofadado(0.64, 0.24, 0.4, 0.5).translate(0, 0.24, 0.02), pano({ a: t.b, tec: 'couro' })), C(rolo(0.47, 0.115), pano({ a: t.c })), C(junta([-0.18, 0.18].flatMap((x) => [poe(anel(0.122, 0.016), { g: [0, 0, PI / 2], p: [x, 0.47, 0.02] }), tubo([[x, 0.36, 0.17], [x, 0.14, 0.235], [x, -0.02, 0.2]], 0.016, { n: 12 })])), pano({ a: t.b, tec: 'couro' })), C(junta([-0.18, 0.18].map((x) => chapa(F.caixa(0.06, 0.05, 0.01), 0.025).translate(x, 0.05, 0.225))), metal()), ...[1, -1].map((s) => C(almofadado(0.14, 0.26, 0.2).translate(0.35 * s, -0.12, 0), pano({ a: t.b, tec: 'couro' })))];
  },
  almofada: (t) => {
    const f = ({ coracoes: F.coracao(0.37), estrelas: F.estrela(0.44, 5, 0.6), flores: F.flor(0.42, 6), nuvens: F.flor(0.40, 7) } as Record<string, THREE.Shape>)[t.est] ?? F.coracao(0.37);
    const g = new THREE.ExtrudeGeometry(f, { depth: 0.04, bevelSize: 0.1, bevelThickness: 0.13, bevelOffset: -0.08, bevelSegments: 10, curveSegments: 28 }); g.translate(0, 0, -0.02);
    return [alcas(pano({ a: t.b })), C(g, pano({ a: t.a, tec: 'veludo' })), C(junta([1, -1].map((s) => bola(0.034, { p: [0.11 * s, 0.03, 0.15], e: [1, 1.15, 0.5], n: 14 })).concat(tubo([[-0.055, -0.05, 0.152], [0, -0.085, 0.155], [0.055, -0.05, 0.152]], 0.011, { n: 14 }))), massa('preto', { rug: 0.15 })), C(junta([1, -1].map((s) => bola(0.042, { p: [0.19 * s, -0.045, 0.14], e: [1, 0.7, 0.3], n: 14 }))), pano({ a: t.b, tec: 'veludo' })), C(tubo([[-0.07, 0.33, -0.03], [-0.06, 0.44, -0.03], [0.06, 0.44, -0.03], [0.07, 0.33, -0.03]], 0.02, { n: 20 }), pano({ a: t.b }))];
  },
};
