/** O Príncipe: um lulu da Pomerânia de verdade, nas quatro patas. Senta, anda, corre, late, abana o rabo e balança a juba. */
import * as THREE from 'three';
import { sombraLeve } from '../leve/leves';
import { baixa } from '../baixa';
import { camada, mechas, uniforme, type Uni } from './pelo';
import { rosto, type Medidas, type Rosto } from './rosto';

type Tipo = 'i2' | 'u1' | 'u2' | 'u4';
interface Cabeca { rosto: Medidas; ossos: [string, number, [number, number, number]][]; partes: Record<string, [number, number, Tipo]> }
const DEGRAUS = 5, FAIXA = 4;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), X = v3(1), lisa = (a: number, b: number, x: number) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
/** Ossos pelo nome. */
const O = { quadril: 0, coluna: 1, peito: 2, pescoco: 3, cabeca: 4, queixo: 5, oreE: 6, oreD: 7, ombro: 8, cotovelo: 10, punho: 12, coxa: 14, joelho: 16, jarrete: 18, pata: 20, rabo: 22 };
export type Jeito = 'pe' | 'senta' | 'deita' | 'agacha';
export type Gesto = 'late' | 'cocar' | 'pula' | 'gira' | 'inclina' | 'patinha' | 'sacode' | 'cheira' | 'reverencia' | 'uiva' | 'boceja';
export const DURA: Record<Gesto, number> = { late: 0.62, cocar: 2.6, pula: 0.95, gira: 1.6, inclina: 1.9, patinha: 2.2, sacode: 1.5, cheira: 2.4, reverencia: 2.2, uiva: 2.6, boceja: 2.2 };
/** Uma postura inteira do corpo. Ângulos em radianos: positivo abaixa a frente. */
interface Postura { y: number; z: number; quadril: number; coluna: number; peito: number; pescoco: number; cabeca: number; /** Patas da frente e de trás: para a frente, para o lado e quanto o jarrete deita (1 = no chão). */ fz: number; fx: number; fy: number; tz: number; tx: number; deita: number; rabo: number }
const POSTURA: Record<Jeito, Postura> = {
  pe: { y: 0, z: 0, quadril: 0, coluna: 0, peito: 0, pescoco: 0, cabeca: 0, fz: 0, fx: 0, fy: 0, tz: 0, tx: 0, deita: 0, rabo: 0 },
  senta: { y: -0.375, z: 0.02, quadril: -0.66, coluna: -0.20, peito: 0.02, pescoco: 0.44, cabeca: 0.38, fz: -0.075, fx: 0.012, fy: 0, tz: 0.20, tx: 0.075, deita: 1, rabo: -0.35 },
  deita: { y: -0.40, z: 0, quadril: -0.02, coluna: 0.02, peito: 0.02, pescoco: -0.06, cabeca: 0.04, fz: 0.30, fx: 0.02, fy: 0, tz: 0.16, tx: 0.10, deita: 1, rabo: -0.1 },
  /** No papel: as costas arredondam e as patas de trás vão para a frente. */
  agacha: { y: -0.19, z: 0.05, quadril: -0.42, coluna: 0.30, peito: 0.16, pescoco: 0.02, cabeca: 0.04, fz: -0.06, fx: 0.01, fy: 0, tz: 0.17, tx: 0.07, deita: 0.45, rabo: 0.25 },
};
const CHAVES = Object.keys(POSTURA.pe) as (keyof Postura)[];

export class Lulu {
  readonly raiz = Object.assign(new THREE.Group(), { name: 'gente' });
  /** Tudo o que gira e dá pulinhos sem sair do lugar dele: ossos e pelo. */
  private readonly corpo = new THREE.Group();
  /** Em cima da cabeça, entre as orelhas: é onde a coroa fica. */
  readonly topo = new THREE.Group();
  readonly olhar = new THREE.Vector2();
  humor: 'normal' | 'feliz' | 'triste' | 'dormindo' = 'feliz';
  jeito: Jeito = 'pe';
  /** 0 a 1: língua de fora, ofegando. */ ofega = 0;
  /** Boca aberta com a língua para fora, ou fechada sem língua. No automático ele alterna sozinho. */ boca: 'auto' | 'aberta' | 'fechada' = 'auto';
  /** Segundos com o focinho na tigela. */ comendo = 0;
  /** 0 a 1: andando agachado, com a cabeça baixa (no túnel e puxando a corda). */ baixa = 0;
  /** 0 a 1: rabo abanando (sem dizer, segue o humor). */ abana: number | null = null;
  ossos: THREE.Bone[] = [];
  readonly uni: Uni = uniforme();
  private nomes: Cabeca['ossos'] = [];
  private camadas: THREE.SkinnedMesh[] = [];
  private fios!: THREE.SkinnedMesh;
  private quantas = 0; private risonho = 0.1; private arfa = true; private troca = 5;
  private cara!: Rosto;
  private t = Math.random() * 20;
  private agora: Postura = { ...POSTURA.pe };
  private mola = new Map<string, [number, number]>();
  private passo = 0; private corre = 0; private anda = 0;
  private fala = 0; private falaT = 0; private piscar = 1.5; private fecha = 0;
  private ato: { g: Gesto; t: number } | null = null;
  private antes = v3(); private giroAntes = 0; private vel = v3(); private vento = v3(); private ventoV = v3(); private visto = false;
  private M: THREE.Matrix4[] = []; private Q: THREE.Quaternion[] = [];

  async carregar(base = './modelos/'): Promise<this> {
    const [buf, folha] = await Promise.all([baixa(`${base}principe.bin`), new THREE.TextureLoader().loadAsync(`${base}mecha.webp`)]);
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Cabeca;
    const le = (k: string) => { const [o, q, t] = h.partes[k], i = 4 + n + o; return t === 'i2' ? new Int16Array(buf.slice(i, i + q * 2)) : t === 'u1' ? new Uint8Array(buf.slice(i, i + q)) : t === 'u2' ? new Uint16Array(buf.slice(i, i + q * 2)) : new Uint32Array(buf.slice(i, i + q * 4)); };
    const real = (k: string, e: number) => Float32Array.from(le(k), (v) => (v / 32767) * e), cor = (k: string) => Float32Array.from(le(k), (v) => (v / 255) ** 2);
    folha.colorSpace = THREE.NoColorSpace; folha.anisotropy = 4; folha.wrapS = THREE.ClampToEdgeWrapping;
    this.nomes = h.ossos; this.ossos = h.ossos.map(([nome]) => Object.assign(new THREE.Bone(), { name: nome }));
    h.ossos.forEach(([, p, o], i) => { const q = p < 0 ? [0, 0, 0] : h.ossos[p][2]; this.ossos[i].position.set(o[0] - q[0], o[1] - q[1], o[2] - q[2]); if (p >= 0) this.ossos[p].add(this.ossos[i]); });
    this.raiz.add(this.corpo); this.corpo.add(this.ossos[0]); this.raiz.updateMatrixWorld(true); this.M = this.ossos.map(() => new THREE.Matrix4()); this.Q = this.ossos.map(() => new THREE.Quaternion());
    const esq = new THREE.Skeleton(this.ossos), caixa = new THREE.Sphere(v3(0, 0.85, 0.05), 1.9);

    const g = new THREE.BufferGeometry(), poe = (k: string, a: ArrayLike<number> & ArrayBufferView, q: number, norma = false) => g.setAttribute(k, new THREE.BufferAttribute(a as never, q, norma));
    poe('position', real('pos', 2), 3); poe('normal', real('nor', 1), 3); poe('color', cor('cor'), 3); poe('aPelo', Float32Array.from(le('pelo'), (v) => (v / 255) * 0.064), 1); poe('aRumo', real('rumo', 1), 3);
    poe('skinIndex', Uint16Array.from(le('osso')), 4); poe('skinWeight', inteiro(le('peso')), 4); g.setIndex(new THREE.BufferAttribute(le('ind') as Uint16Array, 1)); g.boundingSphere = caixa;
    for (let i = 0; i < 9; i++) {
      const m = new THREE.SkinnedMesh(g, camada(i / 8, this.uni)); m.bind(esq, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = i === 0; m.renderOrder = i; this.corpo.add(m); this.camadas.push(m);
    }
    void sombraLeve('principe', g, this.camadas[0]).then((c) => { if (c) this.camadas[0].geometry = c; });
    // as mechas: cada uma vira uma fita de alguns degraus
    const mp = real('mpos', 2), mn = real('mnor', 1), mr = real('mrumo', 1), mc = cor('mcor'), mt = le('mtam'), ma = le('macaso'), mo = le('mosso'), mw = inteiro(le('mpeso')), q = mp.length / 3, por = DEGRAUS * 2;
    const A = { p: new Float32Array(q * por * 3), n: new Float32Array(q * por * 3), r: new Float32Array(q * por * 3), c: new Float32Array(q * por * 3), f: new Float32Array(q * por * 4), s: new Float32Array(q * por * 4), uv: new Float32Array(q * por * 2), o: new Uint16Array(q * por * 4), w: new Float32Array(q * por * 4) }, ind = new Uint32Array(q * (DEGRAUS - 1) * 6);
    let k = 0;
    for (let i = 0; i < q; i++) {
      const [compr, larg, ergue, cai] = [mt[i * 4] / 255 * 0.7, mt[i * 4 + 1] / 255 * 0.1, mt[i * 4 + 2] / 255, mt[i * 4 + 3] / 255], [a0, a1, a2, a3] = [0, 1, 2, 3].map((j) => ma[i * 4 + j] / 255), col = Math.min(FAIXA - 1, Math.floor(a2 * FAIXA)), vira = a3 > 0.5;
      for (let d = 0; d < DEGRAUS; d++) for (let l = 0; l < 2; l++) {
        const j = i * por + d * 2 + l, alto = d / (DEGRAUS - 1);
        for (let e = 0; e < 3; e++) { A.p[j * 3 + e] = mp[i * 3 + e]; A.n[j * 3 + e] = mn[i * 3 + e]; A.r[j * 3 + e] = mr[i * 3 + e]; A.c[j * 3 + e] = mc[i * 3 + e]; }
        for (let e = 0; e < 4; e++) { A.o[j * 4 + e] = mo[i * 4 + e]; A.w[j * 4 + e] = mw[i * 4 + e]; }
        A.f.set([l * 2 - 1, alto, compr * (0.82 + 0.36 * a1), larg], j * 4); A.s.set([a0, a1, ergue, cai], j * 4); A.uv.set([(col + 0.02 + 0.96 * (vira ? 1 - l : l)) / FAIXA, alto * 0.985], j * 2);
      }
      for (let d = 0; d < DEGRAUS - 1; d++) { const b = i * por + d * 2; ind.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], k); k += 6; }
    }
    const f = new THREE.BufferGeometry(); for (const [n1, a, z] of [['position', A.p, 3], ['normal', A.n, 3], ['aRumo', A.r, 3], ['color', A.c, 3], ['aFita', A.f, 4], ['aSorte', A.s, 4], ['uv', A.uv, 2], ['skinIndex', A.o, 4], ['skinWeight', A.w, 4]] as const) f.setAttribute(n1, new THREE.BufferAttribute(a as Float32Array, z));
    f.setIndex(new THREE.BufferAttribute(ind, 1)); f.boundingSphere = caixa; this.quantas = q;
    this.fios = new THREE.SkinnedMesh(f, mechas(folha, this.uni)); this.fios.bind(esq, new THREE.Matrix4()); this.fios.frustumCulled = false;  this.fios.renderOrder = 10; this.corpo.add(this.fios);

    const onde = (i: number, x: number, y: number, z: number, o: THREE.Object3D) => { const p = h.ossos[i][2]; o.position.set(x - p[0], y - p[1], z - p[2]); this.ossos[i].add(o); };
    onde(O.cabeca, 0, 1.482, 0.385, this.topo); this.topo.rotation.x = -0.06;
    this.cara = rosto(h.rosto, (i, o) => { const p = h.ossos[i][2]; o.position.sub(v3(...p)); this.ossos[i].add(o); });
    { const r = h.rosto; this.uni.uLabio.value.set(r.ly, r.sorri, r.lb, 0.545); this.uni.uOlho.value.set(r.ox, r.oy, r.olho, 0); } this.risonho = { aberta: 0.16, lingua: 0.46, fechada: 0 }[h.rosto.boca]; this.pelagem(2); this.atualizar(0);
    return this;
  }
  /** Quanto pelo desenhar: 0 no celular simples, 1 no comum, 2 no melhor. */
  pelagem(q: 0 | 1 | 2): void {
    const quais = [[0, 3, 6], [0, 2, 4, 6, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]][q]; this.camadas.forEach((m, i) => { m.visible = quais.includes(i); });
    this.fios.geometry.setDrawRange(0, Math.floor(this.quantas * [0.24, 0.50, 1][q]) * (DEGRAUS - 1) * 6); this.uni.uLarga.value = [1.5, 1.2, 1][q];
  }
  /** Sai macio do gesto de agora, para outro poder entrar logo. */
  larga(): void { if (this.ato) this.ato.t = Math.max(this.ato.t, DURA[this.ato.g] - 0.4); }
  faz(g: Gesto): void { if (!this.ato || this.ato.t > DURA[this.ato.g] * 0.7) this.ato = { g, t: 0 }; }
  get agindo(): boolean { return !!this.ato; }
  falar(seg: number): void { this.fala = Math.max(0, seg); }
  private latidos: [quando: number, forca: number, dura: number][] = [];
  /** A boca abre em cada latido: daqui a quanto tempo, com que força e por quanto tempo (late.ts). */
  late(l: [number, number, number][]): void { this.latidos = l; this.fala = 0; }

  /* ---------- o corpo ---------- */
  /** Mola: vai até o alvo com embalo, sem tranco. */
  private solta(k: string, alvo: number, dt: number, rapidez = 9, balanco = 0.75): number {
    const m = this.mola.get(k); if (!m || dt <= 0) { if (!m) this.mola.set(k, [alvo, 0]); return m?.[0] ?? alvo; }
    for (let r = Math.min(dt, 0.1); r > 0; r -= 1 / 120) { const h = Math.min(r, 1 / 120); m[1] += ((alvo - m[0]) * rapidez * rapidez - 2 * balanco * rapidez * m[1]) * h; m[0] += m[1] * h; }
    return m[0];
  }
  /** `andando` de 0 a 1; `ritmo` é a velocidade de verdade, em metros do modelo por segundo. */
  atualizar(dt: number, andando = 0, ritmo = andando * 1.1): void {
    this.t += dt; const { t, ossos } = this, B = this.nomes, a = this.agora, P = POSTURA[andando > 0.05 ? 'pe' : this.jeito], g = this.ato;
    if (g && (g.t += dt) >= DURA[g.g]) this.ato = null;
    const at = (n: Gesto) => (this.ato?.g === n ? this.ato.t : -1), q = (n: Gesto, ent = 0.25, sai = 0.3) => { const s = at(n); return s < 0 ? 0 : lisa(0, ent, s) * (1 - lisa(DURA[n] - sai, DURA[n], s)); };
    for (const k of CHAVES) a[k] = this.solta(k, P[k], dt, k === 'y' || k === 'quadril' ? 7.5 : 9, 0.82);
    this.anda = this.solta('anda', Math.min(1, andando), dt, 10, 1); this.corre = this.solta('corre', lisa(1.5, 3.2, ritmo), dt, 6, 1);
    const w = Math.max(0, this.anda), co = Math.min(1, Math.max(0, this.corre)) * w, triste = this.solta('triste', +(this.humor === 'triste'), dt, 5, 1), dorme = this.solta('dorme', +(this.humor === 'dormindo'), dt, 4, 1);
    // cadência de cada andadura: o pé recua no chão tanto quanto o corpo avança
    const cad = (1.5 + 0.62 * Math.min(ritmo, 5)) * (1 - 0.18 * co), apoio = 0.60 - 0.12 * lisa(0.8, 1.8, ritmo) - 0.20 * co, meio = Math.min(0.27, (ritmo * apoio) / Math.max(0.5, cad) / 2); this.passo = (this.passo + dt * cad * Math.min(1, w * 1.5)) % 1;
    const fa = this.passo * Math.PI * 2, resp = Math.sin(t * (this.ofega > 0.3 ? 15 : 2.1)) * (this.ofega > 0.3 ? 0.35 : 1), sac = q('sacode', 0.12, 0.35), sx = sac * Math.sin(t * 34);
    const pul = at('pula'), ar = pul < 0 ? 0 : Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (pul - 0.18) / 0.5)))), agacha = pul < 0 ? 0 : lisa(0, 0.12, pul) * (1 - lisa(0.14, 0.24, pul)) + lisa(0.66, 0.74, pul) * (1 - lisa(0.76, 0.95, pul)), rev = q('reverencia', 0.35, 0.4), lt = at('late'), lat0 = lt < 0 ? 0 : Math.sin(Math.PI * Math.min(1, lt / 0.24)) * (lt < 0.24 ? 1 : 0) + (lt > 0.3 ? 0.8 * Math.sin(Math.PI * Math.min(1, (lt - 0.3) / 0.24)) : 0);
    let lat = lat0; for (const l of this.latidos) { l[0] -= dt; if (l[0] <= 0 && -l[0] < l[2]) lat = Math.max(lat, l[1] * Math.sin((Math.PI * -l[0]) / l[2])); }
    if (this.latidos.length) this.latidos = this.latidos.filter((l) => -l[0] < l[2]);
    // a volta: três pulinhos e uma volta inteira, que acaba antes de outro gesto poder entrar
    const gi = at('gira'), vo = gi < 0 ? 0 : lisa(0.04, 1.1, gi); this.corpo.rotation.y = vo * Math.PI * 2; this.corpo.position.y = gi < 0 ? 0 : Math.abs(Math.sin(Math.PI * 3 * Math.min(1, Math.max(0, (gi - 0.04) / 1.06)))) * 0.11;
    const bx = this.solta('baixa', this.baixa, dt, 11, 1);
    const galope = Math.sin(fa), dobra = co * Math.sin(fa + 0.6);
    // tronco
    const base = ossos[O.quadril]; base.position.set(sx * 0.012, B[0][2][1] + a.y + w * (1 - co) * Math.abs(Math.sin(fa)) * 0.018 + co * (0.05 + 0.055 * Math.sin(fa * 1 - 0.9)) + ar * 0.42 - agacha * 0.10 - bx * 0.19 + resp * 0.003, B[0][2][2] + a.z);
    base.rotation.set(a.quadril + co * galope * 0.13 - ar * 0.10 + rev * 0.30, sx * 0.05 + (1 - co) * w * Math.sin(fa) * 0.035, sx * 0.24 + (1 - co) * w * Math.cos(fa) * 0.028);
    ossos[O.coluna].rotation.set(a.coluna - dobra * 0.20 + rev * 0.10, 0, sx * 0.10); ossos[O.peito].rotation.set(a.peito - dobra * 0.16 + resp * 0.012 + rev * 0.10, 0, sx * 0.08);
    // pescoço e cabeça: o olhar comanda, e no trote a cabeça compensa o corpo
    const inc = q('inclina', 0.3, 0.35) * (Math.floor(this.t0(at('inclina'))) % 2 ? -1 : 1), ox = this.solta('ox', this.olhar.x, dt, 8, 0.8), oy = this.solta('oy', this.olhar.y, dt, 8, 0.8), coe = this.solta('come', +(this.comendo > 0), dt, 7, 1), che = Math.max(q('cheira', 0.4, 0.4), coe * 1.25), uiv = q('uiva', 0.45, 0.5), boc = q('boceja', 0.5, 0.5), coc = q('cocar', 0.3, 0.35), reage = this.solta('reage', lat, dt, 24, 0.5);
    ossos[O.pescoco].rotation.set(a.pescoco + bx * 0.62 - oy * 0.18 + triste * 0.32 + dorme * 0.4 - uiv * 0.42 + che * 0.55 - co * 0.12 - rev * 0.36 - reage * 0.10, ox * 0.30, sx * 0.16 + coc * 0.28);
    ossos[O.cabeca].rotation.set(a.cabeca - bx * 0.34 - oy * 0.32 + triste * 0.22 + dorme * 0.18 - uiv * 0.52 + che * (0.30 + 0.05 * Math.sin(t * 17)) - co * galope * 0.10 - w * (1 - co) * Math.abs(Math.sin(fa)) * 0.03 - reage * 0.22 - boc * 0.25 - rev * 0.12 + (this.fala > 0 ? Math.sin(t * 5.3) * 0.035 : 0), ox * 0.52 + Math.sin(t * 0.43) * 0.05, inc * 0.40 + sx * 0.36 + coc * 0.20 + Math.sin(t * 0.31) * 0.02);
    // orelhas: em pé quando presta atenção, para trás na corrida e na tristeza
    const atras = Math.max(co * 0.75, triste * 0.9, dorme * 0.6), tique = Math.max(0, Math.sin(t * 0.9) - 0.985) * 40; for (const [i, l] of [[O.oreE, 1], [O.oreD, -1]] as const) ossos[i].rotation.set(-atras * 0.55 + Math.sin(t * 24) * tique * +(l > 0) * 0.2 - reage * 0.15, l * atras * 0.45, l * (-atras * 0.32 - inc * 0.05) + sx * 0.7);
    // boca: aberta é com a língua para fora; fechada, sem língua nenhuma
    if ((this.troca -= dt) <= 0) { this.arfa = !this.arfa; this.troca = this.arfa ? 5 + Math.random() * 6 : 3.5 + Math.random() * 4; }
    const ri = this.fala <= 0 && this.comendo <= 0 && dorme < 0.3 && triste < 0.3 && (this.boca === 'aberta' || (this.boca === 'auto' && (this.corre * this.anda > 0.4 || (this.arfa && this.humor === 'feliz'))));
    this.falaT = this.fala > 0 ? this.falaT + dt : 0; this.fala = Math.max(0, this.fala - dt); this.comendo = Math.max(0, this.comendo - dt);
    const diz = this.fala > 0 ? Math.abs(Math.sin(this.falaT * 8.6) * 0.62 + Math.sin(this.falaT * 13.7 + 1) * 0.38) : 0, abre = this.solta('abre', Math.max(diz * 0.30, reage * 0.42, this.ofega * (0.42 + 0.04 * Math.sin(t * 15)), boc * 0.62, uiv * 0.26, coe * (0.10 + 0.10 * Math.sin(t * 16)), ri ? this.risonho + 0.035 * Math.sin(t * 9) : 0), dt, 22, 0.8); ossos[O.queixo].rotation.set(Math.max(0, abre) - 0.085, 0, sx * 0.1);
    // rabo: a pluma sobre as costas, abanando
    const ab = this.abana ?? (this.humor === 'feliz' ? 0.8 : this.humor === 'normal' ? 0.35 : 0), am = this.solta('abana', ab * (1 - dorme), dt, 5, 1), ra = Math.sin(t * (7.5 + 6 * am)) * am; for (let i = 0; i < 3; i++) ossos[O.rabo + i].rotation.set((i ? 0 : a.rabo - triste * 1.35 - dorme * 0.7 - co * 0.42 - bx * 1.0) - triste * 0.35, 0, 0), ossos[O.rabo + i].rotateZ(ra * [0.34, 0.26, 0.22][i] * (1 + 0.3 * co) + sx * 0.3);
    // pernas: cada pata tem um lugar no chão, e a perna se dobra para chegar lá
    this.frente();
    const passada = (fase: number, alto: number): [number, number, number] => { const u = (this.passo + fase) % 1; if (u < apoio) return [meio * (1 - (2 * u) / apoio), 0, 0]; const s = (u - apoio) / (1 - apoio), e = s * s * (3 - 2 * s); return [meio * (2 * e - 1), Math.sin(Math.PI * s) * alto, Math.sin(Math.PI * Math.min(1, s * 1.25))]; };
    const fases = [[0.25, 0.75, 0, 0.5], [0.42, 0.55, 0.0, 0.11]].map((l) => l), pat = q('patinha', 0.35, 0.4);
    for (const l of [0, 1] as const) {
      const s = l ? -1 : 1, fase = co > 0.5 ? fases[1] : fases[0], [az, ay, ad] = passada(fase[l], 0.10 + 0.08 * co), [bz, by, bd] = passada(fase[2 + l], 0.085 + 0.07 * co), Fp = B[O.punho + l][2], T = B[O.pata + l][2];
      const da = pat * +(l === 0), alvoF = v3(Fp[0] + s * a.fx, Fp[1] + a.fy + ay * w + ar * 0.40 + da * (0.56 + 0.05 * Math.sin(t * 9)) , Fp[2] + a.fz + az * w * (1 + 0.25 * co) - ar * 0.05 + da * 0.42 + rev * 0.20); if (rev) alvoF.y -= rev * 0.02;
      this.dobra2(O.ombro + l, O.cotovelo + l, O.punho + l, alvoF, v3(0, -0.25, -1)); this.pisa(O.punho + l, (ad * w * 1.0 + da * 0.9 + ar * 0.5) * 1);
      const cs = coc * +(l === 0), cz = cs * Math.sin(t * 30), deita = Math.min(1, Math.max(0, a.deita)), pz = T[2] + a.tz + bz * w * (1 + 0.35 * co) - ar * 0.06, ang = -0.22 + 1.70 * deita + bd * w * -0.5 + ar * -0.4, alt = 0.138, pé = v3(T[0] + s * (a.tx + cs * 0.06), T[1] + by * w + ar * 0.42 - deita * 0.018, pz);
      if (cs > 0.01) { pé.y += cs * (0.58 + cz * 0.035); pé.z += cs * (0.44 + cz * 0.02); pé.x += cs * 0.05; }
      const jar = v3(pé.x, pé.y + Math.cos(ang) * alt, pé.z - Math.sin(ang) * alt);
      this.dobra2(O.coxa + l, O.joelho + l, O.jarrete + l, jar, v3(s * 0.25 * deita, 0.35, 1)); this.aponta(O.jarrete + l, O.pata + l, pé); this.pisa(O.pata + l, bd * w * 0.8 + cs * -0.6);
    }
    // pálpebras
    if ((this.piscar -= dt) <= 0) { this.piscar = 1.6 + Math.random() * 3.6; this.fecha = 0.17; } this.fecha = Math.max(0, this.fecha - dt);
    const pisca = Math.max(this.fecha > 0 ? Math.sin((Math.PI * this.fecha) / 0.17) : 0, dorme, boc * 0.9, uiv * 0.85, sac); this.uni.uOlho.value.w = +(pisca > 0.86);
    this.cara.passo({ pisca, feliz: +(this.humor === 'feliz') * 0.22 + this.ofega * 0.15, triste, olha: this.olhar, lingua: Math.max(this.ofega, boc * 0.5, ri ? 0.85 : 0), abre: Math.max(0, abre), t });
    this.brisa(dt);
  }
  private t0(s: number): number { return s < 0 ? 0 : (this.t - s) * 7.3; }
  /** O pelo fica para trás quando ele anda, corre, vira ou é balançado. */
  private brisa(dt: number): void {
    const p = this.raiz.getWorldPosition(P1), e = this.raiz.getWorldScale(P2).y || 1; const ro = this.raiz.rotation.y + this.corpo.rotation.y; if (!this.visto || dt <= 0) { this.antes.copy(p); this.giroAntes = ro; this.visto = true; }
    if (dt > 0) {
      const v = P2.copy(p).sub(this.antes).divideScalar(dt * e); this.antes.copy(p); if (v.length() > 14) v.set(0, 0, 0); this.vel.lerp(v, 1 - Math.exp(-dt * 12));
      const gi = Math.atan2(Math.sin(ro - this.giroAntes), Math.cos(ro - this.giroAntes)) / dt; this.giroAntes = ro;
      this.corpo.getWorldQuaternion(Q1).invert(); const alvo = P1.copy(this.vel).applyQuaternion(Q1).multiplyScalar(-0.20); alvo.x -= Math.max(-3, Math.min(3, gi)) * 0.10; alvo.z -= this.corre * this.anda * 0.55; alvo.y += this.corre * this.anda * 0.18 * Math.sin(this.passo * Math.PI * 2); alvo.clampLength(0, 1.05);
      const F = P2.copy(alvo).sub(this.vento).multiplyScalar(90).addScaledVector(this.ventoV, -9); this.ventoV.addScaledVector(F, Math.min(dt, 0.03)); this.vento.addScaledVector(this.ventoV, Math.min(dt, 0.03)); this.vento.clampLength(0, 1.3);
    }
    this.uni.uVento.value.copy(this.vento).addScaledVector(this.extra, 1); this.uni.uT.value = this.t;
  }
  /** Vento de fora (no carro, com a janela aberta). */ readonly extra = v3();

  /* ---------- as contas das pernas ---------- */
  /** Matrizes do tronco no espaço do corpo, sem depender de onde ele está no mundo. */
  private frente(): void { for (let i = 0; i <= O.oreD; i++) this.conta(i); }
  private conta(i: number): void { const b = this.ossos[i], p = this.nomes[i][1]; b.updateMatrix(); if (p < 0) { this.M[i].copy(b.matrix); this.Q[i].copy(b.quaternion); } else { this.M[i].multiplyMatrices(this.M[p], b.matrix); this.Q[i].copy(this.Q[p]).multiply(b.quaternion); } }
  /** Dobra dois ossos para a ponta chegar no alvo; `polo` é para onde o joelho aponta. */
  private dobra2(a: number, b: number, c: number, alvo: THREE.Vector3, polo: THREE.Vector3): void {
    const N0 = this.nomes, pai = N0[a][1], A = A1.fromArray(N0[a][2]).sub(A2.fromArray(N0[pai][2])).applyMatrix4(this.M[pai]), L1 = A2.fromArray(N0[a][2]).distanceTo(A3.fromArray(N0[b][2])), L2 = A3.distanceTo(A4.fromArray(N0[c][2]));
    const r = A2.copy(alvo).sub(A), d = Math.min(L1 + L2 - 0.001, Math.max(Math.abs(L1 - L2) + 0.01, r.length())), u = r.normalize(), n = A3.copy(polo).addScaledVector(u, -polo.dot(u)).normalize(), cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), alt = L1 * Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const J = A4.copy(A).addScaledVector(u, L1 * cosA).addScaledVector(n, alt), fim = A5.copy(A).addScaledVector(u, d); this.aponta(a, b, J); this.aponta(b, c, fim);
  }
  /** Gira o osso para o próximo cair em cima do ponto. */
  private aponta(a: number, b: number, ponto: THREE.Vector3): void {
    const N0 = this.nomes, pai = N0[a][1], A = A6.fromArray(N0[a][2]).sub(A7.fromArray(N0[pai][2])).applyMatrix4(this.M[pai]), de = A7.fromArray(N0[b][2]).sub(A8.fromArray(N0[a][2])).normalize(), para = A8.copy(ponto).sub(A).normalize();
    this.ossos[a].quaternion.copy(Q1.copy(this.Q[pai]).invert()).multiply(Q2.setFromUnitVectors(de, para)); this.conta(a);
  }
  /** A pata: chata no chão, ou solta quando levanta. */
  private pisa(i: number, solta: number): void { const pai = this.nomes[i][1]; this.ossos[i].quaternion.copy(Q1.copy(this.Q[pai]).invert()).multiply(Q2.setFromAxisAngle(X, solta)); this.conta(i); }
}
const [P1, P2, A1, A2, A3, A4, A5, A6, A7, A8] = Array.from({ length: 10 }, () => new THREE.Vector3()), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
/** Os pesos guardados em bytes voltam a somar um. */
function inteiro(a: ArrayLike<number>): Float32Array { const r = new Float32Array(a.length); for (let i = 0; i < a.length; i += 4) { const s = a[i] + a[i + 1] + a[i + 2] + a[i + 3] || 1; for (let j = 0; j < 4; j++) r[i + j] = a[i + j] / s; } return r; }
