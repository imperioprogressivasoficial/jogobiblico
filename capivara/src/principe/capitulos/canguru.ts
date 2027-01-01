/** A mamãe canguru e o filhote: uma malha só, com pelo curtinho, olhos que piscam, e as pernas que dobram de verdade para pular (ferramentas/canguru.py). */
import * as THREE from 'three';
import { baixa } from '../../baixa';
import { Obra } from '../../festas/obra';

const { sin, cos, PI, exp, max, min, atan2, acos, hypot } = Math, macio = (k: number): number => k * k * (3 - 2 * k), lim = THREE.MathUtils.clamp, CAMADAS = 5;
interface Ficha { n: number; t: number; pos: number; nor: number; cor: number; pelo: number; osso: number; peso: number; ind: number; ossos: [string, number, number[]][] }
let molde: { g: THREE.InstancedBufferGeometry; h: Ficha } | null = null, vindo: Promise<void> | null = null;
export function buscaCanguru(): Promise<void> {
  return (vindo ??= baixa('./principe/canguru.bin').then((buf) => {
    const k = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, k))) as Ficha, o = 4 + k, n = h.n, g = new THREE.InstancedBufferGeometry(), A = (a: THREE.TypedArray, t: number, nn = false): THREE.BufferAttribute => new THREE.BufferAttribute(a, t, nn);
    g.setAttribute('position', A(Float32Array.from(new Int16Array(buf, o + h.pos, n * 3), (v) => (v / 32767) * 2.5), 3)); g.setAttribute('normal', A(new Int8Array(buf, o + h.nor, n * 3), 3, true)); g.setAttribute('color', A(Float32Array.from(new Uint8Array(buf, o + h.cor, n * 3), (v) => (v / 255) ** 2), 3)); g.setAttribute('aPelo', A(new Uint8Array(buf, o + h.pelo, n), 1, true));
    g.setAttribute('skinIndex', A(new Uint8Array(buf, o + h.osso, n * 4), 4)); g.setAttribute('skinWeight', A(new Uint8Array(buf, o + h.peso, n * 4), 4, true)); g.setIndex(A(new Uint16Array(buf, o + h.ind, h.t), 1)); g.setAttribute('aL', new THREE.InstancedBufferAttribute(Float32Array.from({ length: CAMADAS }, (_, i) => i / (CAMADAS - 1)), 1)); g.instanceCount = CAMADAS; g.computeBoundingSphere(); g.boundingSphere!.radius *= 1.3; molde = { g, h };
  }).catch((e) => { vindo = null; throw e; }));
}
const H1 = 'float h1(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }';
/** Pelo curto, de bicho do deserto. */
function pelagem(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, alphaToCoverage: true }); m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPelo, aL; varying vec3 vRep; varying float vPelo, vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRep = position; vL = aL; vPelo = aPelo; { float c = .034 * aPelo; transformed += normal * (aL * c) + vec3(0., -.5, -.22) * (aL * aL * c); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRep; varying float vPelo, vL; ${H1}`).replace('#include <color_fragment>', `#include <color_fragment>
      float fio = .5; if (vL > 0.) { vec3 q = mat3(.36,.48,-.8, -.8,.6,0., .48,.64,.6) * vRep * 96., id = floor(q), c = fract(q) - .5 - (vec3(h1(id + 3.1), h1(id + 7.7), h1(id + 11.3)) - .5) * .5; fio = h1(id); float fino = 1. - vL / (fio * .55 + .5); if (vPelo < .06 || fino <= 0.) discard; float ra = .28 + .5 * fino, dc = length(c); diffuseColor.a = 1. - smoothstep(ra - fwidth(dc), ra + fwidth(dc), dc); if (diffuseColor.a < .05) discard; }
      diffuseColor.rgb *= mix(mix(.80, 1., 1. - min(1., vPelo * 1.3)), 1.12, vL) * (.95 + .1 * fio);`).replace('#include <opaque_fragment>', `float borda = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); outgoingLight += diffuseColor.rgb * vec3(1., .82, .6) * borda * .3 * (.35 + .65 * vL);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'canguru-pelo'; return m;
}
const monta = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** As pernas: do quadril ao joelho, e do joelho ao tornozelo, no plano de lado. */
const QUA = [0.59, -0.06], JOE = [0.375, 0.165], TOR = [0.118, -0.165], ang = (y: number, z: number): number => { const a = atan2(z, y); return a < 0 ? a + PI * 2 : a; }, L1 = hypot(JOE[0] - QUA[0], JOE[1] - QUA[1]), L2 = hypot(TOR[0] - JOE[0], TOR[1] - JOE[1]), A1 = ang(JOE[0] - QUA[0], JOE[1] - QUA[1]), A2 = ang(TOR[0] - JOE[0], TOR[1] - JOE[1]);

export class Canguru {
  readonly raiz = new THREE.Group(); private readonly o: Record<string, THREE.Bone> = {}; private readonly casa: Record<string, THREE.Vector3> = {}; private readonly vivo: THREE.Object3D[] = []; private readonly fecha: THREE.Object3D[] = []; t = Math.random() * 9;
  /** Quanto ela está abaixada, pronta para pular (0 a 1). */ agacha = 0; /** Onde ela está no pulo: -1 no chão, 0 saindo, 1 chegando. */ ar = -1; /** Para onde a cabeça olha: lado e cima. */ readonly olha = new THREE.Vector2(); /** Os braços em volta de quem vai na bolsa. */ abraca = 0; feliz = 0;
  private a_ = 0; private pisca = 2; private ix = 0; private iy = 0; private ab = 0; readonly corpo: THREE.SkinnedMesh; /** Um lugar preso na bolsa, para quem vai de carona. */ readonly bolsa = new THREE.Group();
  constructor(readonly filhote = false) {
    const { g, h } = molde!, l = h.ossos.map(([n, pai, p], i) => { const b = new THREE.Bone(); b.name = n; const q = new THREE.Vector3(...(p as [number, number, number])), d = pai < 0 ? q : q.clone().sub(new THREE.Vector3(...(h.ossos[pai][2] as [number, number, number]))); b.position.copy(d); this.o[n] = b; this.casa[n] = d.clone(); return [b, pai, i] as const; }); for (const [b, pai] of l) if (pai >= 0) l[pai][0].add(b);
    this.corpo = new THREE.SkinnedMesh(g, pelagem()); this.corpo.add(l[0][0]); this.corpo.bind(new THREE.Skeleton(l.map(([b]) => b))); this.corpo.castShadow = this.corpo.receiveShadow = true; this.corpo.raycast = () => {}; this.raiz.add(this.corpo);
    // os olhos, o nariz e os cílios
    const C = h.ossos[2][2]; for (const s of [1, -1]) { const e = new THREE.Group(); e.position.set(0.182 * s - C[0], 1.602 - C[1], 0.262 - C[2]); e.rotation.set(-0.08, 0.62 * s, 0); const abre = monta((o) => o.cor(0x1b0f0c, 0.07).bola(0.072, 0, 0, 0, 0.94, 1.12, 0.62, 0, 0, 0, 18).cor(0xffffff, 1, 'liso', 1).bola(0.021, 0.018 - 0.006 * s, 0.03, 0.036, 1, 1, 0.35, 0, 0, 0, 10).bola(0.01, -0.02, -0.024, 0.036, 1, 1, 0.35, 0, 0, 0, 8)), cil = monta((o) => { o.cor(0x2b1712, 0.7); if (!filhote) for (let k = 0; k < 3; k++) { const a = 0.5 + k * 0.36; o.barra([s * cos(a) * 0.062, sin(a) * 0.072, 0.022], [s * cos(a) * 0.104, sin(a) * 0.112, 0.014], 0.0085, 0.003); } }), dorme = monta((o) => o.cor(0x2b1712, 0.7).bola(0.001, 0, 0, 0).cor(0xc98d5e, 0.95).bola(0.069, 0, 0, -0.004, 0.96, 1.1, 0.5, 0, 0, 0, 16).cor(0x2b1712, 0.7).aro(0.056, 0.0105, 0, -0.02, 0.034, 0, 0, PI * 0.1, PI * 0.8, 12, 1, 0.75)); dorme.visible = false; e.add(abre, cil, dorme); this.o.cabeca.add(e); this.vivo.push(abre); this.fecha.push(dorme); }
    const na = monta((o) => o.cor(0x3a211b, 0.28).bola(0.056, 0, 0, 0, 1.15, 0.78, 0.72, 0, 0, 0, 16)); na.position.set(-C[0], 1.512 - C[1], 0.525 - C[2]); this.o.cabeca.add(na); const bz = (x: number, y: number): number => 0.43 + Math.sqrt(max(0.0005, 0.0108 - (y - 1.472) ** 2 - x * x)), boca = monta((o) => { const l: [number, number, number][] = []; for (let i = -6; i <= 6; i++) { const x = i * 0.0135, y = 1.438 - 0.016 * Math.abs(sin((i / 6) * PI)) + Math.abs(x) * 0.16; l.push([x, y, bz(x, y) + 0.004]); } o.cor(0x2b1712, 0.7).fio(l, 0.0068, 18).fio([[0, 1.438, bz(0, 1.438) + 0.004], [0, 1.47, bz(0, 1.47) + 0.006], [0, 1.495, bz(0, 1.495) + 0.006]], 0.006, 5); }); boca.position.set(-C[0], -C[1], -C[2]); this.o.cabeca.add(boca); this.bolsa.position.set(0, 0.46 - 0.6, 0.17 + 0.06); this.o.quadril.add(this.bolsa);
    if (filhote) { this.raiz.scale.setScalar(0.5); this.o.cabeca.scale.setScalar(1.42); for (const m of 'ED') { this.o[`ore${m}`].scale.setScalar(0.86); } } this.raiz.traverse((q) => { q.raycast = () => {}; }); this.passo(0);
  }
  passo(dt: number): void {
    this.t += dt; const { o, casa, t } = this, p = (v: number): number => 1 - exp(-dt * v), ar = this.ar; this.a_ += (this.agacha - this.a_) * (dt ? p(14) : 1); this.ix += (this.olha.x - this.ix) * p(6); this.iy += (this.olha.y - this.iy) * p(6); this.ab += (this.abraca - this.ab) * (dt ? p(8) : 1); this.feliz = max(0, this.feliz - dt);
    const c = this.a_, res = sin(t * 2.3), no = ar >= 0, k = lim(ar, 0, 1), fe = min(1, this.feliz * 2);
    // no ar: estica para sair, encolhe no alto, e alcança o chão com os pés
    const sai = no ? 1 - macio(min(1, k / 0.35)) : 0, vem = no ? macio(max(0, (k - 0.6) / 0.4)) : 0, meio = no ? 1 - max(sai, vem) : 0, y = -0.20 * c + res * 0.006 + fe * 0.02 * sin(t * 12), cai = 0.16 * c + (no ? -0.22 * sai + 0.20 * meio - 0.10 * vem : 0) + res * 0.008;
    o.quadril.position.y = casa.quadril.y + y; o.quadril.rotation.x = cai; o.peito.rotation.x = 0.10 * c + (no ? 0.10 * meio - 0.05 * sai : 0) + res * 0.012; o.cabeca.rotation.set(-cai * 0.9 - 0.12 * c - this.iy * 0.5 + (no ? 0.06 * vem : 0), this.ix * 0.9, this.ix * -0.12 + sin(t * 0.9) * 0.02);
    const pz = no ? -0.20 * sai + 0.16 * meio + 0.20 * vem : 0, py = no ? -0.16 * sai + 0.10 * meio - 0.06 * vem : 0, pe = no ? 0.95 * sai + 0.25 * meio - 0.35 * vem : 0;
    for (const m of ['E', 'D'] as const) {
      // o quadril desceu e virou: o pé continua onde estava
      const hy = QUA[0] - 0.6, hz = QUA[1] + 0.06, cx = cos(cai), sx = sin(cai), qy = casa.quadril.y + y + hy * cx - hz * sx, qz = casa.quadril.z + hy * sx + hz * cx, ty = TOR[0] + py - qy, tz = TOR[1] + pz - qz, d = lim(hypot(ty, tz), abs_(L1 - L2) + 0.02, L1 + L2 - 0.005), f = ang(ty, tz), al = acos(lim((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), f1 = f - al, ky = cos(f1) * L1, kz = sin(f1) * L1, ey = cos(f) * d, ez = sin(f) * d, f2 = ang(ey - ky, ez - kz), r1 = f1 - A1 - cai, r2 = f2 - A2 - (f1 - A1);
      o[`coxa${m}`].rotation.x = r1; o[`canela${m}`].rotation.x = r2; o[`pe${m}`].rotation.x = pe - (f2 - A2); const s = m === 'E' ? 1 : -1, or = o[`ore${m}`]; or.rotation.set(-0.35 * (no ? sai + meio * 0.5 : 0) + sin(t * 1.3 + s) * 0.03, 0, s * (0.06 * c - 0.05 * fe) + (sin(t * 0.47 + s * 2) > 0.985 ? sin(t * 40) * 0.1 : 0));
      const b = this.ab; o[`braco${m}`].rotation.set(0.25 * meio - 0.3 * sai + res * 0.03 - fe * 0.9 * (1 - b) + b * 0.15, -s * 0.1 * b, s * (b * 0.42 + fe * 0.3)); o[`mao${m}`].rotation.set(-0.25 * meio - b * 0.1 - fe * 0.4 * (1 - b), -s * b * 0.75, 0);
    }
    const ra = no ? -0.42 * sai + 0.10 * meio + 0.30 * vem : 0; o.rabo1.rotation.set(0.17 * c - cai * 0.7 + ra * 0.6, sin(t * 1.1) * 0.05, 0); o.rabo2.rotation.set(ra * 0.5 + 0.02 * c, sin(t * 1.1 - 0.7) * 0.07, 0); o.rabo3.rotation.set(ra * 0.5, sin(t * 1.1 - 1.4) * 0.09, 0);
    if ((this.pisca -= dt) < 0) this.pisca = 1.8 + Math.random() * 3.4; const dorme = this.pisca < 0.12 || fe > 0.3; for (const q of this.vivo) q.visible = !dorme; for (const q of this.fecha) q.visible = dorme;
  }
  solta(): void { this.raiz.removeFromParent(); (this.corpo.material as THREE.Material).dispose(); this.corpo.skeleton.dispose(); }
}
const abs_ = Math.abs;
