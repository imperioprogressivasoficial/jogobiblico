/** O filhotinho de estimação: corpo de pelinho igual ao dela, nove ossos e molas para tudo assentar macio. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { baixa } from './baixa';
import { Capivara } from './capivara';
import { envolve, frenteDe } from './medidas';
import { economia } from './leve/economia';
import { Tosa } from './leve/leves';
import { pisada } from './movimento';

export type PetComum = 'cachorrinho' | 'gatinho' | 'coelhinho' | 'patinho' | 'ursinho' | 'porquinho' | 'macaquinho';
/** O Príncipe tem corpo próprio (principe/pet.ts) e anda na mesma turminha. */
export type Pet = PetComum | 'principe';
/** O que a turminha e os cuidados usam de um bichinho, seja qual for o corpo dele. */
export type Companheiro = Omit<Pick<Filhote, keyof Filhote>, 'especie' | 'carregar'> & { readonly especie: Pet };
export type Pose = 'pe' | 'senta' | 'deita';
export type Graca = 'pula' | 'gira' | 'sacode' | 'cheira' | 'late' | 'empina';
const DURA: Record<Graca, number> = { pula: 0.62, gira: 1.1, sacode: 1.1, cheira: 1.7, late: 0.7, empina: 1.9 };
interface Jeito { orelha: number[]; rabo: number[]; olho: [number, number, number]; pelo: number; fio: number; nariz: number; coleira: number; abana: number }
const JEITOS: Record<PetComum, Jeito> = {
  cachorrinho: { orelha: [0.27, 1.0, 0.14], rabo: [0, 0.5, -0.45], olho: [0.155, 0.885, 0.074], pelo: 0.03, fio: 105, nariz: 0x3a2119, coleira: 0xe8505b, abana: 1 },
  gatinho: { orelha: [0.19, 1.02, 0.13], rabo: [0, 0.48, -0.45], olho: [0.158, 0.885, 0.076], pelo: 0.026, fio: 115, nariz: 0xf08a94, coleira: 0x3f9fe0, abana: 0.45 },
  coelhinho: { orelha: [0.115, 1.09, 0.1], rabo: [0, 0.42, -0.44], olho: [0.158, 0.885, 0.074], pelo: 0.034, fio: 105, nariz: 0xf08a9a, coleira: 0xff8fb0, abana: 0.7 },
  patinho: { orelha: [0.2, 1.1, 0], rabo: [0, 0.5, -0.32], olho: [0.152, 0.935, 0.07], pelo: 0.024, fio: 120, nariz: 0xf58a2e, coleira: 0x59b7f0, abana: 1 },
  ursinho: { orelha: [0.2, 1.0, 0.11], rabo: [0, 0.44, -0.46], olho: [0.155, 0.885, 0.072], pelo: 0.034, fio: 100, nariz: 0x35201a, coleira: 0x55b066, abana: 0.8 },
  porquinho: { orelha: [0.185, 1.0, 0.15], rabo: [0, 0.5, -0.43], olho: [0.17, 0.89, 0.072], pelo: 0.016, fio: 130, nariz: 0xb8566a, coleira: 0x8f7fe6, abana: 0.6 },
  macaquinho: { orelha: [0.31, 0.87, 0.08], rabo: [0, 0.48, -0.42], olho: [0.132, 0.89, 0.074], pelo: 0.026, fio: 110, nariz: 0x5a3323, coleira: 0xf2a02c, abana: 0.4 },
};
/** O focinho: altura e tamanho do nariz, altura e largura da boquinha. `sorriso` é um arco só, sem o tracinho do meio. */
interface Focinho { nariz: number; raio: number; boca: number; largura: number; sorriso?: boolean }
const FOCINHO: Record<Exclude<PetComum, 'patinho'>, Focinho> = {
  cachorrinho: { nariz: 0.795, raio: 0.05, boca: 0.713, largura: 0.075 },
  gatinho: { nariz: 0.787, raio: 0.033, boca: 0.705, largura: 0.075 },
  coelhinho: { nariz: 0.787, raio: 0.033, boca: 0.705, largura: 0.075 },
  ursinho: { nariz: 0.802, raio: 0.047, boca: 0.72, largura: 0.075 },
  porquinho: { nariz: 0.768, raio: 0.017, boca: 0.655, largura: 0.072, sorriso: true },
  macaquinho: { nariz: 0.815, raio: 0.026, boca: 0.715, largura: 0.105, sorriso: true },
};
const [CORPO, CABECA, ORE, ORD, FE, FD, TE, TD, RABO] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** Canais que passam por mola: giros de cada osso, altura, amassar e o nariz no chão. */
const N = 9 * 3 + 3;
const [ALTO, ESTICA, FRENTE] = [27, 28, 29];
const RIGIDO = Array.from({ length: N }, (_, i) => { const o = Math.floor(i / 3); return o === CABECA ? [13, 0.55] : o === ORE || o === ORD ? [15, 0.24] : o === RABO ? [12, 0.35] : i === ESTICA ? [20, 0.3] : [16, 0.72]; });

/** Várias pecinhas paradas da mesma cor viram uma só: três bichinhos na tela sem pesar. */
function une(pecas: THREE.Mesh[]): THREE.Mesh {
  const l = pecas.map((o) => { o.updateMatrix(); return o.geometry.applyMatrix4(o.matrix); }), g = mergeGeometries(l);
  l.forEach((x) => x.dispose());
  return new THREE.Mesh(g, pecas[0].material);
}

export class Filhote {
  readonly raiz = new THREE.Group();
  readonly olhar = new THREE.Vector2();
  pose: Pose = 'pe';
  /** 'saudade' é o máximo de tristeza que ele tem: olhinho pidão e orelha baixa. */
  humor: 'normal' | 'feliz' | 'saudade' = 'normal';
  /** 0 recém-chegado, 1 já crescidinho. */
  idade = 0;
  sujo = 0;
  molhado = 0;
  /** De carona: orelhinhas para trás, no vento. */
  vento = 0;
  private uni = { uSujo: { value: 0 }, uMolhado: { value: 0 }, uPelo: { value: 0.03 }, uFio: { value: 105 }, uVeste: { value: 0 }, uPeso: { value: 0 }, uMaq: { value: null }, uMaqL: { value: 0 } };
  private ossos: THREE.Bone[] = [];
  private camadas: THREE.SkinnedMesh[] = [];
  private pivos: number[][];
  private olhos: THREE.Group[] = [];
  private fechados: THREE.Mesh[] = [];
  private boca = new THREE.Group();
  private bicoBaixo: THREE.Object3D | null = null;
  private x = new Float32Array(N);
  private v = new Float32Array(N);
  private alvo = new Float32Array(N);
  private t = Math.random() * 9;
  /** Compasso e força do rabinho e o do respiro: vão somando, para mudar de rapidez sem dar um pulo. */
  private rabo = 0;
  private abana = 0;
  private folego = Math.random() * 9;
  private fase = 0;
  private piscar = 2;
  private fechado = 0;
  private falando = 0;
  private carinho = 0;
  private comendo = 0;
  private graca: { nome: Graca; t: number } | null = null;
  private readonly j: Jeito;
  readonly pato: boolean;

  constructor(readonly especie: PetComum) {
    const j = (this.j = JEITOS[especie]);
    this.pato = especie === 'patinho';
    const [ox, oy, oz] = j.orelha;
    this.pivos = this.pato
      ? [[0, 0.26, 0], [0, 0.66, 0.05], [ox, oy, oz], [-ox, oy, oz], [0.29, 0.58, -0.02], [-0.29, 0.58, -0.02], [0.13, 0.2, 0], [-0.13, 0.2, 0], j.rabo]
      : [[0, 0.34, -0.3], [0, 0.62, 0.08], [ox, oy, oz], [-ox, oy, oz], [0.13, 0.36, 0.07], [-0.13, 0.36, 0.07], [0.15, 0.34, -0.3], [-0.15, 0.34, -0.3], j.rabo];
    this.uni.uPelo.value = j.pelo;
    this.uni.uFio.value = j.fio;
  }

  async carregar(leve = false): Promise<this> {
    const buf = await baixa(`./modelos/${this.especie}.bin`);
    const n = new DataView(buf).getUint32(0, true);
    const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Record<string, [number, number]>;
    const f = (k: string) => new Float32Array(buf.slice(4 + n + h[k][0], 4 + n + h[k][0] + h[k][1] * 4));
    const g = new THREE.BufferGeometry();
    for (const [nome, k, t] of [['position', 'pos', 3], ['normal', 'nor', 3], ['color', 'cor', 3], ['aPelo', 'pelo', 1], ['skinWeight', 'peso', 4]] as const) g.setAttribute(nome, new THREE.BufferAttribute(f(k), t));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(buf.slice(4 + n + h.osso[0], 4 + n + h.osso[0] + h.osso[1] * 2)), 4));
    g.setAttribute('aZona', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 3), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf.slice(4 + n + h.ind[0], 4 + n + h.ind[0] + h.ind[1] * 4)), 1));
    this.ossos = this.pivos.map((p, i) => { const b = new THREE.Bone(); const o = i ? this.pivos[this.pai(i)] : [0, 0, 0]; b.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); return b; });
    this.ossos.forEach((b, i) => { if (i) this.ossos[this.pai(i)].add(b); });
    this.raiz.add(this.ossos[0]);
    this.raiz.updateMatrixWorld(true);
    const esq = new THREE.Skeleton(this.ossos);
    const camadas = leve ? 5 : 9;
    for (let i = 0; i < camadas; i++) {
      const m = new THREE.SkinnedMesh(g, Capivara.pelo(i / (camadas - 1), this.uni));
      m.bind(esq, new THREE.Matrix4());
      m.frustumCulled = false;
      m.castShadow = i === 0;
      m.receiveShadow = true;
      m.renderOrder = i;
      envolve(m);
      this.raiz.add(m);
      this.camadas.push(m);
    }
    this.rosto(frenteDe(g, 0.4));
    for (let i = 0; i < 30; i++) this.atualizar(1 / 30);
    return this;
  }
  /** Quantas camadas de pelo aparecem: na rua ele é pequenininho e precisa de poucas. */
  pelagem(q: number): void {
    const n = this.camadas.length, k = Math.min(q, n), quais = new Set(Array.from({ length: k }, (_, i) => Math.round((i * (n - 1)) / Math.max(1, k - 1))));
    this.camadas.forEach((m, i) => { m.visible = quais.has(i); });
    (this.tosa ??= new Tosa(this.especie, this.camadas[0].geometry, this.camadas)).poe(economia.leve ? 2 : 0);
  }
  private tosa: Tosa | null = null;
  sombra(sim: boolean): void { if (this.camadas[0]) this.camadas[0].castShadow = sim; }
  /** Ficou em casa: devolve a memória da placa. */
  solta(): void {
    this.raiz.removeFromParent();
    this.raiz.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
    this.camadas[0]?.skeleton.dispose(); this.tosa?.solta();
  }
  private pai(i: number): number { return i === ORE || i === ORD ? CABECA : this.pato && (i === TE || i === TD) ? CORPO : CORPO; }

  private rosto(frente: (x: number, y: number) => number): void {
    const [, cy, cz] = this.pivos[CABECA];
    const cab = this.ossos[CABECA];
    const poe = (o: THREE.Object3D, x: number, y: number, z: number) => { o.position.set(x, y - cy, z - cz); cab.add(o); };
    const preto = new THREE.MeshPhysicalMaterial({ color: 0x1b0f0c, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 });
    const branco = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const linha = new THREE.MeshStandardMaterial({ color: 0x3a2018, roughness: 0.7 });
    const [ex, ey, er] = this.j.olho;
    for (const l of [1, -1]) {
      const z = frente(ex * l, ey);
      const olho = new THREE.Group();
      const bola = new THREE.Mesh(new THREE.SphereGeometry(er, 26, 20), preto);
      bola.scale.set(1, 1.14, 0.62);
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(er * 0.29, 12, 10), branco);
      b1.position.set(er * 0.28, er * 0.42, er * 0.5); b1.scale.z = 0.35;
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(er * 0.14, 10, 8), branco);
      b2.position.set(-er * 0.3, -er * 0.34, er * 0.5); b2.scale.z = 0.35;
      olho.add(bola, une([b1, b2]));
      olho.rotation.y = 0.3 * l;
      poe(olho, ex * l, ey, z + 0.012);
      this.olhos.push(olho);
      const arco = new THREE.Mesh(new THREE.TorusGeometry(er * 0.8, 0.0125, 8, 22, Math.PI * 0.8), linha);
      arco.rotation.set(0, 0.3 * l, Math.PI * 0.1);
      arco.visible = false;
      poe(arco, ex * l, ey - er * 0.3, z + er * 0.62);
      this.fechados.push(arco);
    }
    const cor = new THREE.MeshStandardMaterial({ color: this.j.nariz, roughness: 0.38 });
    if (this.pato) {
      const bico = (alto: number) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.1, 28, 18), cor); o.scale.set(1.12, alto * 1.25, 1.1); o.castShadow = true; return o; };
      const cima = bico(0.34);
      poe(cima, 0, 0.835, frente(0, 0.835) + 0.045);
      cima.rotation.x = 0.12;
      const baixo = bico(0.24);
      const g = (this.bicoBaixo = new THREE.Group());
      baixo.position.set(0, -0.014, 0.05); baixo.scale.multiplyScalar(0.88); g.add(baixo);
      poe(g, 0, 0.825, frente(0, 0.835) - 0.005);
      for (const l of [1, -1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), linha); poe(o, 0.028 * l, 0.866, frente(0, 0.835) + 0.09); }
      return;
    }
    const { nariz: ny, raio: nr, boca: by, largura: larg, sorriso } = FOCINHO[this.especie as Exclude<PetComum, 'patinho'>];
    if (this.especie === 'porquinho') { // os dois furinhos da tomada
      const furo = (l: number) => { const o = new THREE.Mesh(new THREE.SphereGeometry(nr, 16, 12), cor); o.scale.set(0.95, 1.55, 0.4); o.position.set(0.04 * l, ny - cy, frente(0.04 * l, ny) + 0.002 - cz); return o; };
      cab.add(une([furo(1), furo(-1)]));
    } else {
      const nariz = new THREE.Mesh(new THREE.SphereGeometry(nr, 20, 14), cor);
      nariz.scale.set(1.2, 0.8, 0.7);
      poe(nariz, 0, ny, frente(0, ny) + 0.014);
    }
    const pts = Array.from({ length: 25 }, (_, i) => { const x = ((i - 12) / 12) * larg; const y = sorriso ? by - 0.016 + 0.042 * (x / larg) ** 2 : by + Math.abs(x) * 0.16 - 0.026 * Math.sin((Math.abs(x) / larg) * Math.PI); return new THREE.Vector3(x, y - cy, frente(x, y) + 0.009 - cz); });
    const tracos = [new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.0092, 8), linha)];
    if (!sorriso) tracos.push(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([by + 0.004, by + 0.032, by + 0.06].map((y) => new THREE.Vector3(0, y - cy, frente(0, y) + 0.009 - cz))), 8, 0.008, 8), linha));
    cab.add(une(tracos));
    // boquinha aberta com língua
    const dentro = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), new THREE.MeshStandardMaterial({ color: 0x6a2124, roughness: 0.8 }));
    dentro.scale.set(1, 1, 0.4);
    const lingua = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf4838c, roughness: 0.5 }));
    lingua.scale.set(1, 1.05, 0.4); lingua.position.set(0, -0.026, 0.016);
    this.boca.add(dentro, lingua);
    poe(this.boca, 0, by - (sorriso ? 0.03 : 0.026), frente(0, by - 0.018) - 0.004);
    if (this.especie === 'gatinho') {
      const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
      cab.add(une([1, -1].flatMap((l) => [-1, 0, 1].map((k) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0035, 0.17, 5), m);
        b.rotation.z = Math.PI / 2 + k * 0.17 * l; b.rotation.y = -0.35 * l;
        b.position.set(0.2 * l, 0.755 + k * 0.022 - cy, frente(0.12 * l, 0.75) - cz);
        return b;
      }))));
    }
  }
  /** Coleira com medalhinha de coração. */
  poeColeira(): void {
    const g = new THREE.Group();
    const [raio, y, z, gira] = this.pato ? [0.245, 0.635, 0.03, 0.12] : [0.212, 0.565, 0.07, 0.5];
    const fita = new THREE.Mesh(new THREE.TorusGeometry(raio, 0.026, 12, 40), new THREE.MeshStandardMaterial({ color: this.j.coleira, roughness: 0.6 }));
    fita.rotation.x = Math.PI / 2;
    fita.castShadow = true;
    const ouro = new THREE.MeshStandardMaterial({ color: 0xffc63a, roughness: 0.28, metalness: 0.55 });
    const med = new THREE.Mesh(new THREE.SphereGeometry(0.042, 20, 14), ouro);
    med.position.set(0, -0.05, raio + 0.02);
    g.add(fita, med);
    g.rotation.x = gira;
    const [, cy, cz] = this.pivos[CORPO];
    g.position.set(0, y - cy, z - cz);
    this.ossos[CORPO].add(g);
  }

  /* ---------- o que ele faz ---------- */
  agir(g: Graca): void { if (!this.graca) this.graca = { nome: g, t: 0 }; }
  get agindo(): boolean { return !!this.graca; }
  acariciar(): void { this.carinho = 1; }
  get noCarinho(): boolean { return this.carinho > 0.2; }
  comer(seg: number): void { this.comendo = seg; }
  falar(seg = 0.35): void { this.falando = seg; }
  boca3(out = new THREE.Vector3()): THREE.Vector3 { return (this.pato ? this.bicoBaixo! : this.boca).getWorldPosition(out); }
  cabeca(out = new THREE.Vector3()): THREE.Vector3 { return this.ossos[CABECA].getWorldPosition(out).add(new THREE.Vector3(0, 0.62 * this.raiz.scale.y, 0)); }

  /** `vel`: metros por segundo de verdade, para o passo não patinar. */
  atualizar(dt: number, vel = 0): void {
    if (!this.ossos.length) return;
    this.t += dt;
    const { t, alvo: a, pato } = this;
    const anda = Math.min(1, vel / 0.25);
    this.carinho = Math.max(0, this.carinho - dt);
    this.falando = Math.max(0, this.falando - dt);
    this.comendo = Math.max(0, this.comendo - dt);
    this.uni.uSujo.value += (this.sujo - this.uni.uSujo.value) * (1 - Math.exp(-dt * 3));
    this.uni.uMolhado.value += (this.molhado - this.uni.uMolhado.value) * (1 - Math.exp(-dt * 3));
    a.fill(0);
    const gira = (o: number, x = 0, y = 0, z = 0) => { a[o * 3] += x; a[o * 3 + 1] += y; a[o * 3 + 2] += z; };
    const feliz = this.humor === 'feliz' || this.carinho > 0.1;
    const triste = this.humor === 'saudade' && !feliz;
    const dorme = this.pose === 'deita';
    const senta = this.pose === 'senta' && anda < 0.1;
    const resp = Math.sin((this.folego += dt * (dorme ? 1.5 : 2.4)));

    a[ESTICA] = resp * (dorme ? 0.022 : 0.011);
    gira(CABECA, -this.olhar.y * 0.5, this.olhar.x * 0.75, Math.sin(t * 0.7) * 0.05);
    gira(ORE, 0, 0, Math.sin(t * 1.3) * 0.03); gira(ORD, 0, 0, -Math.sin(t * 1.3 + 1) * 0.03);
    if (triste) { gira(CABECA, 0.2, 0, Math.sin(t * 0.8) * 0.1); this.orelhas(gira, -0.28); gira(RABO, pato ? 0.2 : -0.5); }
    if (feliz) { gira(CABECA, -0.1, 0, Math.sin(t * 3) * 0.09); this.orelhas(gira, 0.12); }
    if (senta) {
      if (pato) { a[ALTO] -= 0.12; gira(TE, -0.5); gira(TD, -0.5); }
      else { a[ALTO] -= 0.135; gira(CORPO, -0.52); gira(FE, 0.5); gira(FD, 0.5); gira(TE, -0.72, 0.3); gira(TD, -0.72, -0.3); gira(CABECA, 0.46); gira(RABO, 0.5); a[FRENTE] -= 0.05; }
    }
    if (dorme) {
      if (pato) { a[ALTO] -= 0.17; gira(TE, -0.8); gira(TD, -0.8); gira(CABECA, 0.3, 0.7, 0.12); }
      else { a[ALTO] -= 0.215; gira(FE, -1.3, 0.2); gira(FD, -1.3, -0.2); gira(TE, -1.25, 0.45); gira(TD, -1.25, -0.45); gira(CABECA, 0.24, 0.2, 0.16); gira(RABO, -0.5, 0.8); }
      this.orelhas(gira, -0.12);
    }
    if (this.comendo > 0) { gira(CABECA, pato ? 0.75 : 0.62); if (!pato) { gira(CORPO, 0.12); gira(FE, -0.12); gira(FD, -0.12); } else gira(CORPO, 0.35); }
    if (this.carinho > 0) gira(CABECA, -0.12, 0, Math.sin(t * 5) * 0.14);
    if (this.vento > 0.02) { const q = this.vento; gira(CABECA, -0.14 * q); for (const [o, l] of [[ORE, 1], [ORD, -1]]) gira(o, -0.5 * q + Math.sin(t * 19 + o) * 0.09 * q, 0, 0.3 * l * q * (this.especie === 'cachorrinho' ? 1.6 : 0.3)); }
    let salto = 0;
    let rodada = 0;
    if (this.graca) {
      const { nome } = this.graca;
      const u = (this.graca.t += dt) / DURA[nome];
      if (u >= 1) this.graca = null;
      else if (nome === 'pula') { const k = Math.max(0, Math.min(1, (u - 0.2) / 0.62)); salto = Math.sin(k * Math.PI) * 0.34; a[ESTICA] += u < 0.2 ? -0.2 : k < 1 ? 0.1 : -0.12; if (k > 0 && k < 1) { this.orelhas(gira, 0.35 - k * 0.6); if (pato) { gira(FE, 0, 0, 1.1); gira(FD, 0, 0, -1.1); } else { gira(FE, -0.5); gira(FD, -0.5); gira(TE, 0.6); gira(TD, 0.6); } } }
      else if (nome === 'gira') { rodada = (u * u * (3 - 2 * u)) * Math.PI * 2; salto = Math.abs(Math.sin(u * Math.PI * 3)) * 0.07; gira(CABECA, 0, 0.35); }
      else if (nome === 'cheira') { const w = Math.sin(u * Math.PI); gira(CABECA, 0.75 * w, Math.sin(t * 3) * 0.3 * w); if (!pato) { gira(CORPO, 0.16 * w); gira(FE, -0.16 * w); gira(FD, -0.16 * w); } }
      else if (nome === 'late') { gira(CABECA, -0.3 * Math.sin(u * Math.PI)); a[ESTICA] += Math.sin(u * Math.PI) * 0.05; }
      else if (nome === 'empina' && !pato) { const w = Math.min(1, Math.sin(u * Math.PI) * 1.8); gira(CORPO, -1.05 * w); gira(TE, 0.95 * w); gira(TD, 0.95 * w); gira(FE, -0.55 * w); gira(FD, -0.55 * w); gira(CABECA, 0.8 * w); gira(RABO, 0.6 * w); a[FRENTE] -= 0.12 * w; }
    }
    // molas
    const n = Math.max(1, Math.ceil(dt / 0.012));
    const h = dt / n;
    for (let i = 0; i < N; i++) {
      const [w, z] = RIGIDO[i];
      for (let q = 0; q < n; q++) { this.v[i] += (w * w * (a[i] - this.x[i]) - 2 * w * z * this.v[i]) * h; this.x[i] += this.v[i] * h; }
    }
    const { x, ossos: b } = this;
    for (let i = 0; i < 9; i++) b[i].rotation.set(x[i * 3], x[i * 3 + 1], x[i * 3 + 2]);
    // o que é ritmado entra direto, por cima
    const escala = Math.max(0.05, this.raiz.scale.y);
    // devagar ele trota; com pressa galopa, com passadas mais compridas, para as patinhas não patinarem
    const v = vel / escala, perna = this.pivos[TE][1];
    const g = pato ? 0 : THREE.MathUtils.smoothstep(v, 3.4, 6);
    // no trote a passada tem o tamanho do caminho: a patinha no chão recua tanto quanto o corpo avança
    const trote = Math.min(pato ? 25 : 22, Math.max(6, (v * 2.7) / perna));
    const ritmo = this.especie === 'coelhinho' ? Math.min(19, Math.max(7, v * 2.4)) : pato ? trote : THREE.MathUtils.lerp(trote, Math.min(27, 10 + v * 0.95), g);
    const passada = Math.asin(Math.min(0.72, (v * Math.PI) / (2 * ritmo * perna))) * anda * (1 - g);
    const pisa = (pata: number, meia: number) => { const [ez, ey] = pisada(this.fase / (Math.PI * 2) + meia, 0.5); b[pata].rotation.x -= ez * passada; b[pata].position.y = this.pivos[pata][1] - this.pivos[CORPO][1] + ey * 0.16 * perna * anda * (1 - g); };
    this.fase += dt * ritmo * (anda > 0.02 ? 1 : 0);
    const s = Math.sin(this.fase);
    let sobe = 0;
    if (anda > 0.02) {
      if (pato) { const c = Math.min(1, v / 8); pisa(TE, 0); pisa(TD, 0.5); b[CORPO].rotation.z += Math.cos(this.fase) * 0.13 * anda; b[CORPO].rotation.x += 0.16 * c; b[CABECA].rotation.z -= Math.cos(this.fase) * 0.09 * anda; b[CABECA].rotation.x += Math.sin(this.fase * 2) * 0.07 * anda; sobe = Math.abs(s) * (0.02 + 0.05 * c) * anda; const bate = 0.16 * anda + c * (0.55 + 0.45 * Math.sin(t * 26)); b[FE].rotation.z += bate; b[FD].rotation.z -= bate; }
      else if (this.especie === 'coelhinho') { const p = Math.max(0, s); sobe = p * (0.17 + 0.06 * g) * anda; b[CORPO].rotation.x += -Math.cos(this.fase) * 0.2 * anda; for (const o of [FE, FD]) b[o].rotation.x += Math.cos(this.fase) * 0.7 * anda; for (const o of [TE, TD]) b[o].rotation.x -= Math.cos(this.fase + 0.4) * 0.8 * anda; b[CABECA].rotation.x += Math.cos(this.fase) * 0.13 * anda; for (const [o, l] of [[ORE, 1], [ORD, -1]]) { b[o].rotation.x -= p * 0.3 * anda; b[o].rotation.z -= p * 0.1 * l * anda; } }
      else {
        const c = Math.cos(this.fase);
        pisa(FE, 0); pisa(TD, 0); pisa(FD, 0.5); pisa(TE, 0.5);
        sobe = Math.abs(c) * 0.028 * anda * (1 - g) + (0.02 + 0.11 * Math.max(0, s)) * g;
        // galope: as de trás empurram juntas, ele se estica no ar e cai nas da frente
        b[TE].rotation.x += Math.sin(this.fase + 0.18) * 0.95 * g; b[TD].rotation.x += Math.sin(this.fase - 0.18) * 0.95 * g;
        b[FE].rotation.x -= Math.sin(this.fase - 0.35) * 0.9 * g; b[FD].rotation.x -= Math.sin(this.fase - 0.05) * 0.9 * g;
        b[CORPO].rotation.x -= c * 0.13 * g; b[CABECA].rotation.x += c * 0.1 * g - 0.06 * g; b[RABO].rotation.x -= 0.25 * g;
        b[CORPO].rotation.z += s * 0.035 * anda * (1 - g); b[CABECA].rotation.x += Math.sin(this.fase * 2) * 0.05 * anda * (1 - g);
        for (const [o, l] of [[ORE, 1], [ORD, -1]]) { b[o].rotation.z += Math.abs(c) * 0.16 * l * anda * (this.especie === 'cachorrinho' ? 1 + g * 1.4 : 0.3); b[o].rotation.x -= 0.22 * g; }
      }
    }
    const abana = this.j.abana * (dorme ? 0 : feliz ? 1 : triste ? 0.12 : 0.45 + anda * 0.3);
    this.rabo += dt * (this.especie === 'gatinho' || this.especie === 'macaquinho' ? 3.2 : feliz ? 17 : 9);
    this.abana += (abana - this.abana) * (1 - Math.exp(-dt * 7));
    b[RABO].rotation.y += Math.sin(this.rabo) * 0.62 * this.abana;
    if (this.especie === 'gatinho') b[RABO].rotation.z += Math.sin(t * 1.7) * 0.2;
    if (this.graca?.nome === 'sacode') { const w = Math.sin((this.graca.t / DURA.sacode) * Math.PI); const q = Math.sin(t * 32) * w; b[CORPO].rotation.z += q * 0.16; b[CABECA].rotation.z -= q * 0.3; b[ORE].rotation.z += q * 0.4; b[ORD].rotation.z += q * 0.4; }
    if (this.comendo > 0) b[CABECA].rotation.x += Math.abs(Math.sin(t * 9)) * 0.12;
    if (pato && feliz && !dorme) { const q = Math.abs(Math.sin(t * 11)) * 0.55; b[FE].rotation.z += q; b[FD].rotation.z -= q; }
    const p0 = this.pivos[CORPO];
    b[CORPO].position.set(0, p0[1] + x[ALTO] + sobe + salto, p0[2] + x[FRENTE]);
    b[CORPO].rotation.y += rodada;
    const e = x[ESTICA];
    b[CORPO].scale.set(1 - e * 0.5, 1 + e, 1 - e * 0.5);
    // bebê tem a cabeça maior; crescendo, o corpo alcança
    b[CABECA].scale.setScalar(1.1 - 0.12 * this.idade);
    // olhos e boca
    this.piscar -= dt;
    if (this.piscar < -0.12) this.piscar = 1.8 + Math.random() * 3;
    const some = dorme || this.carinho > 0.05 || (feliz && this.especie !== 'gatinho' && Math.sin(t * 0.9) > 0.55);
    this.fechado += (+some - this.fechado) * (1 - Math.exp(-dt * 16));
    const visto = this.fechado < 0.5;
    this.olhos.forEach((o) => { o.visible = visto; o.scale.set(triste ? 1.12 : 1, (this.piscar < 0 ? 0.12 : 1) * Math.max(0.1, 1 - this.fechado * 1.6) * (triste ? 1.1 : 1), 1); });
    this.fechados.forEach((o) => { o.visible = !visto; o.rotation.z = dorme ? Math.PI * 1.1 : Math.PI * 0.1; o.position.y = this.j.olho[1] - this.pivos[CABECA][1] + (dorme ? 0.012 : -0.022); });
    const abre = this.falando > 0 ? 0.55 + 0.45 * Math.sin(t * 24) : this.comendo > 0 ? Math.abs(Math.sin(t * 9)) * 0.7 : feliz && !dorme && this.especie === 'cachorrinho' ? 0.75 + Math.sin(t * 13) * 0.1 : 0;
    if (this.bicoBaixo) this.bicoBaixo.rotation.x = abre * 0.5;
    else { this.boca.visible = abre > 0.06; this.boca.scale.set(0.75 + abre * 0.25, Math.max(0.05, abre), 1); }
  }
  /** Sobe (+) ou abaixa (-) as orelhas, do jeito de cada um. */
  private orelhas(gira: (o: number, x?: number, y?: number, z?: number) => void, q: number): void {
    if (this.pato) return;
    const l = this.especie === 'cachorrinho' ? 1.4 : 1;
    gira(ORE, q < 0 ? q * 0.8 : 0, 0, q * l); gira(ORD, q < 0 ? q * 0.8 : 0, 0, -q * l);
  }
}
