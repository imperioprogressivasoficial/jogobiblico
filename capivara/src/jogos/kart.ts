/** Corrida dos Amigos: ela e os quatro amigos, cada um no seu carrinho. O carro anda sozinho; a criança arrasta o dedo para dirigir, pega raio e solta o turbo. Encostar só empurra, poça só escorrega, e todo mundo chega. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { economia, estrela, Obra, solta3D } from '../festas/obra';
import { veiculoDela } from '../oficina/enfeita';
import { placa, type Veiculo } from '../vila';
import { Ator, puxa, suave } from './ator';
import type { Dedo, Jogo, Palco, Partida } from './nucleo';
import { dados, LUGARES, MEIA, NOITE, Pista, soltaPlacas, type Lugar } from './pista';
import { terreiro } from './terreiro';
import { treme } from '../opcoes';
import { Volante } from './volante';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const BEIRADA = MEIA - 0.46;
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
const { clamp, lerp } = THREE.MathUtils;
/** `v` é a velocidade, `anda` o comprimento da pista, `poca` quantas poças lado a lado, `ritmo` o passo da turma, `puxa` o quanto ela cola quando você escapa e `abre` o quanto se espalha. */
const NIVEL = [
  { v: 5.6, anda: 236, cresce: 5, poca: 1, ritmo: 0.97, puxa: 0.026, abre: 0.9 },
  { v: 6.7, anda: 296, cresce: 6, poca: 2, ritmo: 1.0, puxa: 0.029, abre: 1 },
  { v: 7.8, anda: 360, cresce: 7, poca: 3, ritmo: 1.03, puxa: 0.028, abre: 1.1 },
] as const;
/** As cinco faixas por onde passam as coisas, e até onde o carro vai. */
const FAIXA = [-1.52, -0.76, 0, 0.76, 1.52];
const BEIRA = MEIA - 0.46;
const DELA = 0.44, CARRO = 0.92, SEGUE = 0.42;
const AMIGOS = ['ovelha', 'coelho', 'leao', 'jumento'];
/** A cor de cada um, no carrinho e em volta da carinha. */
const COR: Record<string, number> = { capi: 0xf08a3c, ovelha: 0xe88fb4, coelho: 0x4aa3dd, leao: 0xe9b93a, jumento: 0x6cb65c };
/** Onde cada amigo costuma correr, medido de quem dá o passo da turma: dois na frente, dois atrás. */
const LUGAR = [4.6, 2.3, -1.4, -3.8];
const LARGADA: [number, number][] = [[1.75, -0.98], [1.75, 0.98], [0.1, -1.5], [0.1, 1.5]];
const TURBO = 1.9, SETA = 1.05, CARGAS = 3;
/** A partir de que força a curva deixa derrapar, quanto precisa segurar para valer impulso, e quanto tempo atrás de um amigo dá o vácuo. */
const FECHADA = 0.42, SEGURA = 0.65, VACUO = 0.95;
/** Em dupla as duas largam lado a lado, e correm com três amigos. */
const DUPLA = 0.52, LARGADA2: [number, number][] = [[1.75, -0.98], [1.75, 0.98], [-1.75, 0]];
/** Recados da corrida em dupla: estou pronta, largou, onde está cada carro, cruzei a chegada, a ordem do pódio. */
const [PRONTA, LARGOU, ANDOU, CHEGUEI, PODIO] = [10, 11, 12, 13, 14];
/** Nesta visita ela já derrapou? Então não precisa mais explicar. */
let sabe = false;
const cem = (v: number) => Math.round(v * 100) / 100;

type Tipo = 'laranja' | 'raio' | 'poca' | 'seta';
interface Coisa { tipo: Tipo; s: number; x: number; pegou: number }
interface Corredor {
  id: string; c: Capivara; carro: Veiculo; escala: number; tam: number;
  s: number; x: number; v: number; alvo: number; vira: number; tranco: number; turbo: number; seta: number; escorrega: number; salto: number;
  /** Colocação ao cruzar a chegada (0 = ainda corre). */
  chegou: number;
  /** De onde largou. */
  de: number;
  /** Onde sai o foguinho do turbo: para o lado, altura e para trás. */
  cano: THREE.Vector3;
  lugar: number; onda: number; pensa: number; festeja: number;
  /** Tempo de corrida ao cruzar a chegada. */
  tempo: number;
  /** O que o outro celular contou deste carro. */
  longe: { s: number; x: number; v: number; em: number } | null;
}

export const kart: Jogo = { id: 'kart', tipo: 'agilidade', abre: 2, nome: 'Corrida dos Amigos', foco: 45, icone: 'v_corrida', cria: (p) => new Kart(p) };

/** Só fala o que já existe em falas.json. */
const diz = (p: Palco, id: string) => p.fala(id);

/** O carrinho da turma: baixinho, de roda gorda, com bandeirinha da cor de cada um. */
function carrinho(cor: number): Veiculo {
  const o = new Obra();
  o.em(0, 0, 0, () => {
    const claro = 0xfff4e2, preto = 0x3a3d4c;
    o.cor(preto, 0.6).cubo(0.5, 0.08, 1.16, 0, 0.1, 0, 0, 0, 0, 0.03);
    // bico, laterais e traseira, tudo arredondado
    o.cor(cor, 0.32).bola(0.27, 0, 0.21, 0.4, 0.95, 0.52, 1.25).cubo(0.4, 0.13, 0.4, 0, 0.13, 0.3, 0, 0, 0, 0.06);
    for (const l of [-1, 1]) o.capsula(0.105, 0.42, 0.335 * l, 0.2, -0.02, Math.PI / 2, 0, 0, 1, 1, 0.95);
    o.cubo(0.6, 0.17, 0.26, 0, 0.16, -0.47, 0, 0, 0, 0.07);
    o.cor(claro, 0.4).bola(0.125, 0, 0.315, 0.45, 1, 0.36, 1, 0.16, 0, 0, 22).cor(cor, 0.4).forma(estrela(5, 0.5), 0.014, 0, 0.3645, 0.457, -1.41, 0, 0, 0.074, 0.003);
    o.cor(claro, 0.45).capsula(0.05, 0.5, 0, 0.14, 0.7, 0, 0, Math.PI / 2).capsula(0.045, 0.46, 0, 0.2, -0.64, 0, 0, Math.PI / 2);
    // banco alto, volante e escapamento
    o.cor(preto, 0.8, 'pano').cubo(0.46, 0.09, 0.4, 0, 0.17, -0.12, 0, 0, 0, 0.04).cubo(0.46, 0.4, 0.1, 0, 0.2, -0.33, -0.16, 0, 0, 0.05);
    o.cor(0x8a90a2, 0.35).barra([0, 0.22, 0.34], [0, 0.42, 0.2], 0.018).cor(preto, 0.5).aro(0.105, 0.021, 0, 0.43, 0.19, -0.62);
    for (const l of [-1, 1]) o.cor(0xb9bfcc, 0.3).tubo(0.042, 0.036, 0.2, 0.17 * l, 0.3, -0.56, -Math.PI / 2 - 0.25, 0, 0, 12).cor(0x2a2c38, 0.8).tubo(0.03, 0.03, 0.012, 0.17 * l, 0.348, -0.753, -Math.PI / 2 - 0.25, 0, 0, 12);
    o.cor(0xe6e9f0, 0.5).tubo(0.009, 0.012, 0.86, -0.25, 0.28, -0.5, -0.07, 0, 0, 6);
  }, 0, 1, 0, 0, 0.35);
  o.cor(cor, 0.8, 'pano', 0.06, 0, 0.5).forma(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.34, -0.11), new THREE.Vector2(0, -0.22)]), 0.012, -0.25, 1.13, -0.57, 0, Math.PI / 2, 0, 1, 0.005);
  const g = o.fecha(), rodas: THREE.Object3D[] = [];
  for (const [z, r, x] of [[0.42, 0.15, 0.36], [-0.42, 0.18, 0.38]]) {
    const q = new Obra();
    for (const l of [-1, 1]) {
      q.cor(0x33343f, 0.85).tubo(r, r, 0.17, x * l + 0.085, 0, 0, 0, 0, Math.PI / 2, 22).aro(r - 0.035, 0.036, x * l + 0.085 * l, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 22);
      q.cor(0xfff4e2, 0.4).tubo(r * 0.52, r * 0.52, 0.05, x * l + 0.08 * l + 0.025, 0, 0, 0, 0, Math.PI / 2, 16);
      for (let i = 0; i < 5; i++) q.cor(cor, 0.4).bola(0.02, x * l + 0.112 * l, Math.cos(i * 1.257) * r * 0.32, Math.sin(i * 1.257) * r * 0.32, 0.5, 1, 1, 0, 0, 0, 7);
    }
    const e = q.fecha(); e.position.set(0, r, z); g.add(e); rodas.push(e);
  }
  return { obj: g, assento: 0.25, atras: -0.1, rodas, raioRoda: 0.17 };
}

/** Pelo mais curtinho enquanto corre (de longe ninguém vê) e o rosto fora do desenho quando está de costas. */
class Leveza {
  private readonly pelo: THREE.Mesh[] = [];
  private readonly face: THREE.Object3D[] = [];
  private antes = 0;
  private agora = 0;
  private ve = true;
  constructor(readonly c: Capivara) {
    c.raiz.traverse((q) => { if ((q as THREE.SkinnedMesh).isSkinnedMesh && (q as THREE.Mesh).geometry === c.pele) this.pelo.push(q as THREE.Mesh); });
    for (const q of c.osso(1).children) if (!(q as THREE.Bone).isBone && q !== c.topo && q !== c.olhosAcessorio) q.traverse((k) => { if ((k as THREE.Mesh).isMesh) this.face.push(k); });
  }
  /** `n` camadas; se o aparelho mudar de qualidade no meio, guarda a nova conta para devolver. */
  tosa(n: number): void {
    let q = 0;
    for (const m of this.pelo) if (m.visible) q++;
    if (q === this.agora && q === n) return;
    if (q !== this.agora) this.antes = q;
    this.c.pelagem((this.agora = Math.min(n, this.antes)));
  }
  sombra(sim: boolean): void { if (this.pelo[0]) this.pelo[0].castShadow = sim; }
  rosto(sim: boolean): void { if (sim === this.ve) return; this.ve = sim; for (const q of this.face) { if (sim) q.layers.enable(0); else q.layers.disable(0); } }
  devolve(): void { this.rosto(true); this.sombra(true); if (this.antes) this.c.pelagem(this.antes); }
}

/** Várias cópias de uma peça num desenho só. */
function fileira(o: THREE.Object3D, n: number, sombra: boolean): { i: THREE.InstancedMesh; base: THREE.Matrix4 } {
  o.updateMatrixWorld(true);
  let k!: THREE.Mesh; o.traverse((q) => { if (!k && (q as THREE.Mesh).isMesh) k = q as THREE.Mesh; });
  const i = new THREE.InstancedMesh(k.geometry, k.material as THREE.Material, n);
  i.frustumCulled = false; i.castShadow = sombra; i.receiveShadow = true; i.count = 0; i.raycast = () => {};
  return { i, base: k.matrixWorld.clone() };
}
/** Gotinha macia, para a sombra embaixo dos carros. */
function redondo(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, '#000'); g.addColorStop(0.55, '#000a'); g.addColorStop(1, '#0000');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
/** Foguinho do turbo: gorda na boca do cano, fina na ponta, de amarelo claro a laranja. */
function labareda(): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry([[0, 0], [0.045, 0.015], [0.066, 0.07], [0.058, 0.15], [0.034, 0.25], [0.012, 0.33], [0, 0.36]].map(([x, y]) => new THREE.Vector2(x, y)), 14).rotateX(Math.PI / 2);
  const p = g.attributes.position, l = new Float32Array(p.count * 3), [a, b, c] = [new THREE.Color(0xfff3b8), new THREE.Color(0xff9a3c), new THREE.Color()];
  for (let i = 0; i < p.count; i++) c.lerpColors(a, b, suave(0.02, 0.26, p.getZ(i))).toArray(l, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(l, 3));
  return g;
}
const RAIO = new THREE.Shape([[0.14, 1], [-0.62, -0.1], [-0.08, -0.1], [-0.22, -1], [0.62, 0.22], [0.06, 0.22], [0.42, 1]].map(([x, y]) => new THREE.Vector2(x, y)));
const RAIO_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M58 6 18 55h27l-9 39 46-55H54L76 6Z"/></svg>';
const mz = new THREE.Matrix4(), ob = new THREE.Object3D(), pt = v3();

export class Kart implements Partida {
  estado: 'chega' | 'pronta' | 'conta' | 'corre' | 'passou' | 'podio' = 'chega';
  readonly fim: number;
  readonly pista: Pista;
  readonly coisas: Coisa[] = [];
  readonly turma: Corredor[] = [];
  readonly eu: Corredor;
  laranjas = 0;
  cargas = 0;
  usou = 0;
  batidas = 0;
  empurroes = 0;
  /** Colocação dela agora e, no fim, a que valeu. */
  posto = 3;
  protected t = 0;
  /** Quem dá o passo da turma: uma corredora de mentira que nunca se afasta muito dela. */
  passoDaTurma = 0;
  protected readonly regra: (typeof NIVEL)[number];
  protected readonly leves = new Map<string, Leveza>();
  protected readonly filas: Record<Tipo, { i: THREE.InstancedMesh; base: THREE.Matrix4 }>;
  protected readonly moldes: THREE.Object3D[] = [];
  protected readonly sombras: THREE.InstancedMesh;
  protected readonly fogo: THREE.InstancedMesh;
  protected readonly portal: THREE.Group;
  protected podio: { g: THREE.Group; quem: Ator[]; papel: THREE.InstancedMesh; l: { p: THREE.Vector3; v: number; g: number; f: number }[]; t: number; dela: number } | null = null;
  protected readonly painel = document.createElement('div');
  protected readonly botao = document.createElement('button');
  protected readonly numero = document.createElement('b');
  protected readonly veu = document.createElement('div');
  protected readonly caras = new Map<string, HTMLElement>();
  protected readonly ar: THREE.HemisphereLight;
  protected readonly antes: { nevoa: THREE.Scene['fog']; fundo: THREE.Scene['background']; fov: number; humor: Map<Capivara, Capivara['humor']>; sol: THREE.Color; ar: THREE.Color; chao: THREE.Color };
  protected contou = 4;
  protected motor = false;
  protected abriu = 0;
  protected desenhou = 0;
  protected troca = 0;
  protected bateu = 0;
  protected faisca = 0;
  protected espera = 0;
  protected primeiraCarga = true;
  protected tchau = false;
  readonly vol: Volante;
  /** Há quanto tempo ela derrapa por dentro da curva, e para que lado. */
  derrapa = 0;
  derrapadas = 0;
  protected ladoCurva = 1;
  protected giro = 0;
  protected perdeu = 0;
  /** Há quanto tempo ela corre no ventinho de um amigo; negativo, espera para valer de novo. */
  vento = 0;
  protected riscos = 0;
  protected ventou = false;
  protected quisLargar = -9;
  protected largouBem = false;
  /** A amiga do outro celular, se a corrida é para duas. */
  readonly amiga: Corredor | null = null;
  protected relogio = 0;
  protected avisa = 0;
  protected prontaDela = false;
  protected largou = false;
  protected ordem: number[] | null = null;
  protected pediu = false;
  protected abre = 0;
  protected readonly olho = { alvo: v3(), l: 4, a: 6, de: v3(0, 0.3, 1) };
  protected readonly tecla = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { this.eu.alvo = clamp(this.eu.alvo + (e.key === 'ArrowLeft' ? -0.76 : 0.76), -BEIRA, BEIRA); e.preventDefault(); }
    if (e.key === ' ' || e.key === 'ArrowUp') { this.solta(); e.preventDefault(); }
  };

  /** `jeito`: a mesma corrida em outro lugar, mais comprida ou com menos amigos (a missão do Príncipe). */
  constructor(readonly p: Palco, jeito: { lugar?: Lugar; anda?: number; amigos?: number } = {}) {
    const { m, nivel, fase } = p;
    this.regra = NIVEL[nivel];
    this.fim = (this.regra.anda + fase * this.regra.cresce) * (jeito.anda ?? 1);
    const sorte = dados(nivel * 100 + fase * 7 + 3);
    this.ar = m.cena.children.find((o): o is THREE.HemisphereLight => (o as THREE.HemisphereLight).isHemisphereLight)!;
    this.antes = { nevoa: m.cena.fog, fundo: m.cena.background, fov: m.cam.fov, humor: new Map(), sol: m.sol.color.clone(), ar: this.ar.color.clone(), chao: this.ar.groundColor.clone() };
    terreiro().grupo.visible = false;
    this.pista = new Pista(jeito.lugar ?? LUGARES[fase % 3], this.fim, sorte, [0.8, 1, 1.1][nivel]);
    m.cena.background = null; m.cena.fog = this.pista.nevoa();
    m.sol.position.set(4.5, 9, 4.5); m.sol.target.position.set(0, 0, -3);
    Object.assign(m.sol.shadow.camera, { left: -6, right: 6, top: 8, bottom: -6, far: 26 }); m.sol.shadow.camera.updateProjectionMatrix();
    if (NOITE.has(this.pista.lugar)) m.cena.onBeforeRender = () => { m.sol.intensity = 1.55; m.sol.color.set(0xc9d4ff); this.ar.intensity = 1.05; this.ar.color.set(0xa9b8ff); this.ar.groundColor.set(0x6f6a9e); m.cena.environmentIntensity = 0.3; };

    // ela e a turma, cada um no seu carrinho; a ordem dos amigos muda de fase em fase
    const monta = (id: string, c: Capivara, carro: Veiculo, escala: number, s: number, x: number, lugar: number): Corredor => {
      this.antes.humor.set(c, c.humor); c.humor = 'feliz'; c.raiz.visible = true;
      const b = new THREE.Box3().setFromObject(carro.obj), cano = this.moldes.includes(carro.obj) ? v3(0.17, 0.34, -0.78) : v3(Math.min(0.2, b.max.x * 0.5), carro.raioRoda * 0.9, b.min.z + 0.06);
      carro.obj.scale.setScalar(escala); p.grupo.add(carro.obj);
      if (economia.leve) carro.obj.traverse((q) => { q.castShadow = false; }); // a manchinha embaixo já faz a sombra
      const tam = id === 'capi' || id === 'amiga' ? DELA : 0.42;
      c.raiz.scale.setScalar(tam);
      c.assento.set(0, (carro.assento * escala) / tam, (carro.atras * escala) / tam);
      const lv = new Leveza(c); lv.sombra(false); this.leves.set(id, lv);
      return { id, c, carro, escala, tam, s, x, v: 0, alvo: x, vira: 0, tranco: 0, turbo: 0, seta: 0, escorrega: 0, salto: 0, chegou: 0, de: s, cano, lugar, onda: acaso(0, 6), pensa: acaso(0.4, 1.2), festeja: acaso(4, 9), tempo: 0, longe: null };
    };
    const meu = (id: string) => { const v = carrinho(COR[id]); this.moldes.push(v.obj); return v; };
    this.eu = monta('capi', m.capi, veiculoDela(m.e), CARRO, 0, p.par ? (p.par.manda ? -DUPLA : DUPLA) : 0, 0); // o dela, com a decoração que ela escolheu
    this.turma.push(this.eu);
    if (p.par) {
      const v = carrinho(p.par.cor); this.moldes.push(v.obj);
      this.turma.push((this.amiga = monta('amiga', p.par.amiga, v, 1, 0, -this.eu.x, 0.4)));
      p.par.ouve = (q, s) => this.ouve(q, s);
    }
    AMIGOS.forEach((_, i) => { const id = AMIGOS[(i + fase) % 4], c = m.turma.get(id); if (c && i < (jeito.amigos ?? 4) && (!p.par || i < 3)) { const [s, x] = (p.par ? LARGADA2 : LARGADA)[i]; this.turma.push(monta(id, c, meu(id), 1, s, x, LUGAR[i] * this.regra.abre)); c.jeito = null; } });

    // o que há na pista
    const laranja = new Obra().cor(0xf5962e, 0.42).bola(0.19, 0, 0, 0, 1, 0.96, 1, 0, 0, 0, 20).cor(0x5a8f3a, 0.6).bola(0.075, 0.065, 0.185, 0, 1.15, 0.22, 0.6, 0, 0.3, 0.35, 10).cor(0x6b4a2c, 0.8).tubo(0.012, 0.016, 0.05, 0, 0.17, 0, 0, 0, 0, 6).fecha();
    const raio = new Obra().cor(0xffcf3a, 0.28, 'liso', 0.35).forma(RAIO, 0.2, 0, 0, 0, 0, 0, 0, 0.32, 0.07).fecha();
    const poca = new Obra().cor(0x57aed8, 0.14).bola(0.44, 0, 0.01, 0, 1, 0.035, 0.8, 0, 0, 0, 30).bola(0.24, 0.3, 0.01, 0.18, 1, 0.055, 0.8, 0, 0, 0, 22).bola(0.2, -0.32, 0.01, -0.15, 1, 0.065, 0.8, 0, 0, 0, 22).cor(0xdff4ff, 0.1, 'liso', 0.22).bola(0.11, -0.11, 0.018, 0.09, 1.7, 0.055, 0.5, 0, 0.4, 0, 14).fecha();
    const seta = new Obra(), v = new THREE.Shape([[-0.42, -0.2], [0, 0.12], [0.42, -0.2], [0.42, 0.04], [0, 0.36], [-0.42, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)));
    seta.cor(0x4358a8, 0.6).cubo(1.06, 0.02, 1.7, 0, 0.004, 0, 0, 0, 0, 0.01);
    for (let i = 0; i < 3; i++) seta.cor([0xffb52e, 0xffc94a, 0xffde72][i], 0.5, 'liso', 0.5, 0.12 + i * 0.3).forma(v, 0.012, 0, 0.032, 0.52 - i * 0.52, -Math.PI / 2, 0, 0, 1, 0.004);
    this.moldes.push(laranja, raio, poca); const st = seta.fecha(); this.moldes.push(st);
    this.filas = { laranja: fileira(laranja, 40, !economia.leve), raio: fileira(raio, 10, true), poca: fileira(poca, 16, false), seta: fileira(st, 8, false) };
    this.semeia(sorte);

    this.sombras = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.15, 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: redondo(), color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }), 5);
    this.fogo = new THREE.InstancedMesh(labareda(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false }), 10);
    for (const i of [this.sombras, this.fogo]) { i.frustumCulled = false; i.raycast = () => {}; }
    this.sombras.renderOrder = 1;
    this.portal = this.pista.portal();
    p.grupo.add(this.pista.grupo, this.portal, this.sombras, this.fogo, ...Object.values(this.filas).map((f) => f.i));
    this.tela();
    this.vol = new Volante(p, BEIRA, 0.76, !!p.par);

    document.body.classList.add('com-kart');
    addEventListener('keydown', this.tecla);
    this.poe(0);
    this.liga(true);
    this.oi();
  }

  protected oi(): void { if (this.p.primeira) this.vol.ensina('j_kart'); else diz(this.p, 'j_kart_vamos'); }

  /* ---------- a tela ---------- */
  protected tela(): void {
    const ui = document.querySelector('#ui')!;
    this.painel.id = 'kart';
    this.painel.innerHTML = '<b class="posto"><i>3</i><sup>o</sup></b><div class="trilha"><u></u></div>';
    const trilha = this.painel.querySelector('.trilha')!;
    for (const c of [...this.turma].reverse()) { const i = new Image(); i.src = c === this.amiga ? this.p.par!.foto : `./amigos/${c.id}.webp`; i.alt = ''; i.dataset.q = c.id; i.style.setProperty('--c', `#${(c === this.amiga ? this.p.par!.cor : COR[c.id]).toString(16).padStart(6, '0')}`); trilha.append(i); this.caras.set(c.id, i); }
    this.botao.id = 'turbo'; this.botao.className = 'fora vazio'; this.botao.setAttribute('aria-label', 'Turbo');
    this.botao.innerHTML = `${RAIO_SVG}<span>${'<i></i>'.repeat(CARGAS)}</span>`;
    this.botao.onpointerdown = (e) => { e.preventDefault(); this.solta(); };
    this.numero.id = 'kconta'; this.veu.id = 'kveu';
    ui.append(this.painel, this.botao, this.numero, this.veu);
  }
  protected mostra(): void {
    // na barrinha a distância entre eles aparece maior, senão uma carinha tapa a outra; perto da largada e da chegada volta ao natural
    const { eu, fim } = this, k = clamp(Math.min(eu.s, fim - eu.s) / 14, 1, 5);
    for (const c of this.turma) this.caras.get(c.id)!.style.left = `${clamp((eu.s + (c.s - eu.s) * k) / fim, 0, 1) * 100}%`;
    const b = this.painel.querySelector<HTMLElement>('.posto')!;
    if (b.dataset.n !== String(this.posto)) { b.dataset.n = String(this.posto); b.querySelector('i')!.textContent = String(this.posto); b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula'); }
  }
  protected carrega(n: number): void {
    this.cargas = n;
    this.botao.classList.toggle('vazio', !n);
    this.botao.querySelectorAll('i').forEach((q, i) => q.classList.toggle('cheio', i < n));
  }

  /* ---------- a pista ---------- */
  /** O caminho: laranjas em fila ou em onda, setas, raios e poças, sempre com lugar para passar. */
  protected semeia(sorte: () => number): void {
    const { regra, fim } = this, passo = regra.v * 1.62;
    const junta = (tipo: Tipo, s: number, x: number) => { this.coisas.push({ tipo, s, x, pegou: -1 }); };
    let saco: string[] = [], s = 15, f = 2;
    while (s < fim - 13) {
      if (!saco.length) { saco = ['seta', 'poca', 'fila', 'raio', 'onda', 'poca', 'seta', 'raio']; for (let i = saco.length - 1; i > 0; i--) { const k = Math.floor(sorte() * (i + 1)); [saco[i], saco[k]] = [saco[k], saco[i]]; } if (s < 20) saco.push('raio', 'fila'); }
      const q = saco.pop()!, g = clamp(f + (sorte() < 0.5 ? -1 : 1) * (sorte() < 0.35 ? 2 : 1), 0, 4);
      // na curva fechada as laranjas ficam do lado de dentro: é por ali que se derrapa
      const k = this.pista.rumo.curva(s + 2.5), h = q === 'fila' || q === 'onda' ? (Math.abs(k) > FECHADA ? (k > 0 ? 4 : 0) : g) : g;
      if (h !== g) for (let i = 0; i < 5; i++) junta('laranja', s + i * 1.25, FAIXA[h] * 0.8);
      else if (q === 'fila') for (let i = 0; i < 5; i++) junta('laranja', s + i * 1.25, FAIXA[g]);
      else if (q === 'onda') for (let i = 0; i < 6; i++) junta('laranja', s + i * 1.2, lerp(FAIXA[f], FAIXA[g], suave(0, 5, i)));
      else if (q === 'seta') { junta('seta', s + 1, FAIXA[g]); for (let i = 0; i < 3; i++) junta('laranja', s + 4.6 + i * 1.5, FAIXA[g]); }
      else if (q === 'raio') { junta('raio', s + 1, FAIXA[g]); junta('raio', s + 1, FAIXA[g > 2 ? g - 3 : g + 2 > 4 ? g - 2 : g + 2]); }
      else {
        // as poças ficam juntas de um lado; a fila de laranjas mostra por onde passar
        const n = Math.max(1, regra.poca - (sorte() < 0.4 ? 1 : 0)), de = g > 1 ? 0 : 5 - n, livre = g > 1 ? Math.max(g, n + 1 > 4 ? 4 : n + 1) : Math.min(g, Math.max(0, de - 2));
        for (let i = 0; i < n; i++) junta('poca', s + 2 + (i % 2) * 0.7, FAIXA[de + i] + (sorte() - 0.5) * 0.1);
        for (let i = 0; i < 3; i++) junta('laranja', s + 0.8 + i * 1.25, FAIXA[livre]);
      }
      f = h; s += passo * (0.95 + sorte() * 0.2);
    }
    this.coisas.sort((a, b) => a.s - b.s);
  }

  /* ---------- controles ---------- */
  vista() {
    const { medida: { l: L, a: A }, cam } = this.p.m, q = this.olho, prop = L / A;
    // lente mais aberta que a do quintal: a pista parece mais comprida e o carro, mais rápido
    cam.fov = this.podio ? this.antes.fov : prop < 0.8 ? 52 : 40;
    if (this.podio) {
      // o pódio inteiro e ela sempre dentro da tela
      q.alvo.set(0, prop < 0.8 ? 1.25 : 1.42, 0); q.l = 4.25; q.a = 4.1; q.de.set(0, 0.16, 1);
      return q;
    }
    const k = this.abriu, a = suave(0, 1, k), volta = (1 - a) * 2.75, turbo = clamp(this.eu.turbo, 0, 1) * 0.3;
    q.alvo.set(0, lerp(0.62, prop < 0.8 ? 1.5 : 1.05, a), lerp(-0.5, -1.7, a));
    q.l = lerp(4.3, 4.35 + turbo, a); q.a = lerp(3.6, 5 + turbo, a);
    q.de.set(Math.sin(volta), lerp(0.3, 0.33, a), Math.cos(volta));
    return q;
  }
  dedo(tipo: string, d: Dedo): void {
    if (this.estado === 'podio' || this.estado === 'passou' || (tipo === 'anda' && !d.apertado)) return;
    if (tipo === 'desce') this.arranca();
    this.eu.alvo = this.vol.dedo(tipo, d, this.eu.alvo, this.eu.x);
  }
  /** Tocar bem na hora do "Já!" dá uma arrancada. */
  protected arranca(): void {
    this.quisLargar = this.t;
    if (this.estado === 'corre' && this.t < 0.45) this.largaBem();
  }
  protected largaBem(): void {
    if (this.largouBem) return;
    this.largouBem = true; this.eu.turbo = Math.max(this.eu.turbo, 0.95); this.p.m.som.faz('acelera'); treme(25);
    this.p.letreiro('Largada perfeita!', v3(this.eu.x - this.pista.cam, 1.25, 0), '#ffd23f');
  }
  /** Um impulso curtinho: saiu bem da curva ou pegou o vento de um amigo. */
  protected embala(quanto: number, texto: string, vale: number): void {
    const { eu, p } = this, onde = v3(eu.x - this.pista.cam, 1.15, 0);
    eu.seta = Math.max(eu.seta, quanto); eu.salto = Math.max(eu.salto, 0.3); p.m.som.fx('vupt', 0.36, 1.25); treme(16);
    p.ganha(vale); p.letreiro(texto, onde, '#a6ee6a');
  }
  /** Solta o turbo. */
  solta(): void {
    const { eu, p } = this;
    this.arranca();
    if (this.estado !== 'corre' || !this.cargas || eu.turbo > TURBO - 0.4) return;
    this.carrega(this.cargas - 1);
    eu.turbo = TURBO; this.usou++; this.espera = 0;
    this.botao.classList.remove('chama');
    p.m.som.faz('acelera');
    if (this.usou === 1) diz(p, 'j_kart_turbo');
  }
  protected liga(sim: boolean): void { if (this.motor === sim) return; this.motor = sim; const v = this.p.m.e.veiculo || 'corrida'; if (sim) this.p.m.som.motor(); this.p.m.som.roda(sim, v); }

  /* ---------- o jogo ---------- */
  passo(dt: number): number {
    const { p, eu } = this;
    this.liga(!this.vol.parado && !this.podio && !this.tchau);
    if (this.vol.parado) { this.poe(0); return 0; }
    this.t += dt;
    this.vol.mostra(this.estado === 'corre' || this.estado === 'conta');
    if (this.estado === 'podio') { this.comemora(dt); return 0; }
    if (this.estado === 'chega' && this.t > 0.5) {
      // eles aparecem de frente e a câmera dá a volta até ficar atrás dela
      const antes = this.abriu; this.abriu = Math.min(1, this.abriu + dt / 2.1);
      if (antes < 1) p.m.enquadra();
      if (this.abriu >= 1) { this.estado = p.par ? 'pronta' : 'conta'; this.t = 0; }
    }
    if (this.estado === 'pronta') this.combina(dt);
    if (this.estado === 'conta') {
      const n = 3 - Math.floor(this.t / 0.85);
      if (n !== this.contou && n >= 0) { this.contou = n; this.conta(n); if (!n) this.larga(); }
    }
    if (this.estado === 'corre' || this.estado === 'passou') this.corre(dt);
    this.poe(dt);
    if (this.estado === 'passou' && this.t > 2.1 && this.chegaram(dt)) { this.veu.classList.add('on'); if ((this.abre += dt) > 0.45) this.sobe(); }

    if ((this.desenhou += dt) > 0.1) { this.desenhou = 0; this.mostra(); }
    if (p.primeira && this.vol.mao && this.estado === 'corre' && eu.s < 26) { this.pista.poe(ob, 0.2, eu.x, 0.3); p.mao(ob.position, pt.copy(ob.position).setX(ob.position.x + (eu.x > 0.1 ? -0.9 : 0.9))); } else p.mao(null);
    p.olhar.set(clamp((eu.alvo - eu.x) * 0.6, -1, 1), 0.1);
    p.m.capi.abrirBoca(eu.turbo > 0 ? 0.6 : 0);
    return 0;
  }
  protected conta(n: number): void {
    const b = this.numero;
    b.textContent = n ? String(n) : 'Já!';
    b.className = ''; void b.offsetWidth; b.className = n ? 'on' : 'on ja';
    this.p.m.som.contagem(n);
    if (n) for (const c of this.turma) c.tranco = 0.5;
  }
  protected larga(): void {
    this.estado = 'corre'; this.t = 0; this.passoDaTurma = 0;
    this.botao.classList.remove('fora');
    for (const c of this.turma) if (c !== this.eu) c.v = 0;
    if (this.quisLargar > 3 * 0.85 - 0.35) this.largaBem();
  }

  /* ---------- corrida em dupla ---------- */
  /** As duas prontas: quem chamou dá a largada. Se a outra demora ou ficou sem sinal, a corrida começa do mesmo jeito. */
  protected combina(dt: number): void {
    const par = this.p.par!;
    if (this.t > 0.7) par.aviso('Esperando seu amigo');
    if ((this.avisa -= dt) <= 0) { this.avisa = 0.4; par.diz(PRONTA); }
    const vai = par.manda ? this.prontaDela || !par.aqui() || this.t > 12 : this.largou || !par.aqui() || this.t > 16;
    if (!vai) return;
    if (par.manda && !this.pediu) {
      // o recado leva um tempinho para chegar: a contagem daqui espera esse tempo, e as duas ouvem o "Já!" juntas
      this.pediu = true; par.diz(LARGOU); par.aviso('');
      this.estado = 'conta'; this.t = -Math.min(0.5, par.aqui() ? par.atraso() : 0);
      return;
    }
    par.aviso('');
    this.estado = 'conta'; this.t = 0;
  }
  protected ouve(q: number, s: number[]): void {
    const { amiga, p } = this;
    if (!amiga) return;
    if (q === PRONTA) { this.prontaDela = true; if (p.par!.manda && this.pediu) p.par!.diz(LARGOU); }
    else if (q === LARGOU) this.largou = true;
    else if (q === ANDOU && s.length >= 4) {
      const em = performance.now() / 1000;
      if (s[0] > 1) this.largou = true; // ela já está correndo: não espera mais
      amiga.longe = { s: s[0], x: s[1], v: s[2], em };
      amiga.turbo = Math.max(amiga.turbo, s[3] * 0.35);
      if (!p.par!.manda) this.turma.slice(2).forEach((c, i) => {
        const a = s[4 + i * 2], x = s[5 + i * 2], antes = c.longe;
        if (a === undefined || x === undefined) return;
        c.longe = { s: a, x, v: antes && em > antes.em ? clamp((a - antes.s) / Math.max(0.05, em - antes.em), 0, 16) * 0.5 + antes.v * 0.5 : this.regra.v, em };
      });
    } else if (q === CHEGUEI && s.length) { if (!amiga.tempo) amiga.tempo = Math.max(1, s[0]); }
    else if (q === PODIO && s.length === this.turma.length) this.ordem = s;
  }
  protected conta1(dt: number): void {
    const { eu } = this, par = this.p.par!;
    if ((this.avisa -= dt) > 0) return;
    this.avisa = 0.11;
    const bichos = par.manda ? this.turma.slice(2).flatMap((c) => [cem(c.s), cem(c.x)]) : [];
    par.diz(ANDOU, cem(eu.s), cem(eu.x), cem(eu.v), eu.turbo > 0 || eu.seta > 0 ? 1 : 0, ...bichos);
    if (eu.tempo) par.diz(CHEGUEI, cem(eu.tempo));
  }
  /** Um carro que quem manda é o outro celular: anda liso entre um recado e outro. */
  protected segue(c: Corredor, dt: number): void {
    const l = c.longe!, idade = Math.min(0.9, performance.now() / 1000 - l.em + this.p.par!.atraso());
    const alvo = l.s + l.v * idade;
    c.v += (l.v - c.v) * puxa(dt, 8);
    c.s += c.v * dt;
    c.s = Math.abs(alvo - c.s) > 9 ? alvo : c.s + (alvo - c.s) * puxa(dt, 4);
    c.alvo = clamp(l.x, -BEIRA, BEIRA);
    this.guia(c, dt, 7);
    if ((c.festeja -= dt) < 0) { c.festeja = acaso(6, 13); c.c.acenar(); }
  }
  /** Já pode subir ao pódio? Quem chegou antes espera a amiga, e as duas veem a mesma ordem. */
  protected chegaram(dt: number): boolean {
    const par = this.p.par, { amiga, eu } = this;
    if (!par || !amiga || this.abre) return true;
    if (this.ordem && !par.manda) { this.arruma(this.ordem); return true; }
    if (!amiga.tempo && par.aqui() && this.t < 20) { par.aviso('Esperando seu amigo chegar'); return false; }
    if (!par.manda && par.aqui() && this.t < 24) return false;
    par.aviso('');
    if (!par.manda) return true;
    const nota = (c: Corredor) => c.tempo || 1e5 - c.s;
    const certa = [...this.turma].sort((a, b) => nota(a) - nota(b)).map((c) => this.turma.indexOf(c));
    par.diz(PODIO, ...certa);
    certa.forEach((q, i) => { this.turma[q].chegou = i + 1; });
    this.posto = eu.chegou;
    return true;
  }
  /** A ordem vem com os números de quem chamou: lá, 0 é ela e 1 sou eu. */
  protected arruma(ordem: number[]): void {
    this.p.par!.aviso('');
    ordem.forEach((q, i) => { const c = this.turma[q === 0 ? 1 : q === 1 ? 0 : q]; if (c) c.chegou = i + 1; });
    this.posto = this.eu.chegou;
  }

  protected corre(dt: number): void {
    const { p, eu, regra, fim, amiga } = this, junto = !!amiga && p.par!.aqui();
    this.relogio += dt;
    // ela
    for (const c of this.turma) { c.turbo = Math.max(0, c.turbo - dt); c.seta = Math.max(0, c.seta - dt); c.escorrega = Math.max(0, c.escorrega - dt * 1.2); c.salto = Math.max(0, c.salto - dt * 2.4); c.tranco = Math.max(0, c.tranco - dt * 2.2); }
    if (this.estado === 'corre') { eu.alvo = this.vol.passo(dt, eu.alvo, eu.x); this.curva(dt); this.vacuo(dt); }
    let quer = regra.v * (1 + (eu.turbo > 0 ? 0.55 : eu.seta > 0 ? 0.42 : 0)) * (1 - 0.42 * eu.escorrega);
    // em dupla, quem ficou para trás corre um tiquinho mais: as duas brincam perto uma da outra
    if (junto) quer *= 1 + clamp((amiga.s - eu.s - 1) * 0.012, 0, 0.1);
    if (this.estado === 'passou') quer = regra.v * Math.max(eu.s > fim + 6 ? 0 : 0.12, 1 - this.t * 0.5);
    eu.v += (quer - eu.v) * puxa(dt, quer > eu.v ? 2.6 : 1.9);
    eu.s += eu.v * dt;
    this.guia(eu, dt, 7.5);
    // quem dá o passo: puxa um pouquinho quando ela escapa e espera quando ela fica
    const falta = (junto ? (eu.s + amiga.s) / 2 : eu.s) - this.passoDaTurma, k = clamp(falta * (falta > 0 ? regra.puxa : 0.055), -0.42, 0.36);
    if (this.estado === 'corre') this.passoDaTurma += regra.v * regra.ritmo * (1 + k) * suave(0, 0.9, this.t) * dt; else this.passoDaTurma += regra.v * regra.ritmo * dt;
    this.amigos(dt, junto);
    if (junto) this.conta1(dt);
    this.encosta(dt);
    this.pega();
    // colocação, sem ficar piscando quando dois vão lado a lado
    if (this.estado === 'corre') {
      let n = 1; for (const c of this.turma) if (c !== eu && (c.chegou || c.s > eu.s + (this.posto > n ? 0 : 0.12))) n++;
      this.troca = n === this.posto ? 0 : this.troca + dt;
      if (this.troca > 0.22) { if (n < this.posto) p.m.som.faz('estrelinha', 0.5); this.posto = n; this.troca = 0; }
    }
    for (const c of this.turma) if (!c.chegou && c.s >= fim) { c.chegou = 1 + this.turma.filter((q) => q.chegou).length; if (c !== amiga || !junto) c.tempo = this.relogio; if (c === eu) this.passou(); }
    // o raio está guardado e a criança não usou: o botão chama
    if (this.cargas && this.estado === 'corre') { this.espera += dt; if (this.espera > 1.6) this.botao.classList.add('chama'); }
  }
  /** Por dentro da curva o carro derrapa; quem segura até o fim dela sai com um empurrão. */
  protected curva(dt: number): void {
    const { eu, p } = this, k = this.pista.rumo.curva(), l = Math.sign(k);
    const dentro = Math.abs(k) > FECHADA && eu.x * l > 0.42 && !eu.escorrega && (!this.derrapa || l === this.ladoCurva);
    if (dentro) {
      if (!this.derrapa) { this.ladoCurva = l; p.m.som.fx('vupt1', 0.14, 0.8); }
      const antes = this.derrapa; this.derrapa += dt;
      if (antes < SEGURA && this.derrapa >= SEGURA) treme(10);
      if ((this.riscos += dt) > 0.05) {
        this.riscos = 0; const bom = this.derrapa > SEGURA;
        for (const q of [-1, 1]) p.m.solta(bom ? 'brilho' : 'espuma', v3(eu.x - this.pista.cam + q * 0.3, 0.08, 0.5), acaso(0.04, bom ? 0.07 : 0.09), v3(-l * acaso(0.4, 1.5), acaso(0.3, bom ? 1.4 : 0.6), acaso(0.8, 2)), 0.4, 1.5);
      }
    } else if (this.derrapa) {
      if (this.derrapa > SEGURA && !eu.escorrega) { this.derrapadas++; sabe = true; const muito = this.derrapa > SEGURA * 2.2; this.embala(muito ? 1.1 : 0.7, muito ? 'Super curva!' : 'Boa curva!', muito ? 5 : 3); }
      this.derrapa = 0;
    }
    if (!sabe && this.relogio > 5 && Math.abs(k) > FECHADA && !this.derrapa && (this.perdeu += dt) > 0.5) { sabe = true; diz(p, 'j_derrapa'); }
    this.giro += ((this.derrapa ? -this.ladoCurva * 0.42 * suave(0, 0.3, this.derrapa) : 0) - this.giro) * puxa(dt, 9);
  }
  /** Logo atrás de um amigo o vento empurra: fica um pouquinho ali e ganha embalo para passar. */
  protected vacuo(dt: number): void {
    const { eu, p } = this;
    if (this.vento < 0) { this.vento = Math.min(0, this.vento + dt); return; }
    const atras = eu.seta <= 0 && eu.turbo <= 0 && this.turma.some((c) => c !== eu && c.s - eu.s > 1.1 && c.s - eu.s < 4.6 && Math.abs(c.x - eu.x) < 0.5);
    this.vento = Math.max(0, this.vento + (atras ? dt : -dt * 2));
    if (atras && this.vento > 0.2 && (this.riscos += dt) > 0.06) { this.riscos = 0; for (const q of [-1, 1]) p.m.solta('espuma', v3(eu.x - this.pista.cam + q * acaso(0.4, 0.6), acaso(0.2, 0.75), -1.6), acaso(0.02, 0.035), v3(0, 0, 7), 0.45, 0); }
    if (this.vento > VACUO) { this.vento = -3.2; this.embala(0.85, 'Vento a favor!', 2); if (!this.ventou) { this.ventou = true; diz(p, 'j_vento'); } }
  }
  /** Vai para o lado do alvo, com o carro virando junto. */
  protected guia(c: Corredor, dt: number, pressa: number): void {
    const antes = c.x;
    c.x = clamp(c.x + (c.alvo - c.x) * puxa(dt, pressa) * Math.min(1, c.v / 2.2) * (1 - 0.55 * c.escorrega), -BEIRA, BEIRA);
    const lado = (c.x - antes) / Math.max(dt, 0.001);
    c.vira += (clamp(-lado * 0.11, -0.36, 0.36) - c.vira) * puxa(dt, 9);
  }
  /** Os amigos correm num elástico: cada um tem o seu lugar em volta de quem dá o passo, com ultrapassagens no caminho. */
  protected amigos(dt: number, junto = false): void {
    const { eu, fim, regra } = this, u = clamp(eu.s / fim, 0, 1);
    for (const c of this.turma) {
      if (c === eu) continue;
      if (junto && c.longe && (c === this.amiga || !this.p.par!.manda)) { this.segue(c, dt); continue; }
      const onda = 2.3 * Math.sin(this.t * 0.6 + c.onda) * (1 - suave(0.7, 0.92, u)), entra = suave(0.4, 6, this.t);
      const alvo = this.passoDaTurma + lerp(c.de, c.lugar + onda, entra);
      let quer = c.chegou ? regra.v * Math.max(0.1, 1 - (c.s - fim) * 0.16) : clamp(regra.v * regra.ritmo * suave(0, 0.8, this.t) + (alvo - c.s) * 0.75, 0, regra.v * 1.5);
      if (c.s > fim + 5.5) quer = 0;
      c.v += (quer - c.v) * puxa(dt, 3.2);
      c.s += c.v * dt;
      if (c.v > regra.v * 1.24 && c.turbo <= 0 && !c.chegou) c.turbo = 0.5;
      // escolhe por onde ir: foge das poças e dos outros carros
      if ((c.pensa -= dt) <= 0) {
        c.pensa = acaso(0.5, 1.1);
        let [melhor, custo] = [c.alvo, 1e9];
        for (const x of FAIXA) {
          let q = Math.abs(x - c.x) * 0.6 + Math.random() * 0.9;
          for (const i of this.coisas) if (i.tipo === 'poca' && i.s > c.s && i.s < c.s + 9 && Math.abs(i.x - x) < 0.7) q += 4; else if (i.tipo === 'seta' && i.s > c.s + 1 && i.s < c.s + 9 && Math.abs(i.x - x) < 0.3) q -= 1.1;
          for (const o of this.turma) if (o !== c && Math.abs(o.s - c.s - 0.8) < 2.4 && Math.abs(o.x - x) < 0.85) q += o === eu ? 3 : 2;
          if (c.s < eu.s - 0.8 && c.s > eu.s - 6 && Math.abs(eu.x - x) < 0.9) q += 3.5; // atrás dela, corre ao lado, para não tapar a vista
          if (q < custo) [melhor, custo] = [x, q];
        }
        c.alvo = clamp(melhor + acaso(-0.12, 0.12), -BEIRA, BEIRA);
      }
      this.guia(c, dt, 2.6);
      if ((c.festeja -= dt) < 0) { c.festeja = acaso(6, 13); c.c.acenar(); }
    }
  }
  /** Encostou: um empurrãozinho macio para o lado, e ninguém para. */
  protected encosta(dt: number): void {
    const { turma, eu, p } = this;
    this.bateu = Math.max(0, this.bateu - dt);
    for (let i = 0; i < turma.length; i++) for (let k = i + 1; k < turma.length; k++) {
      const [a, b] = [turma[i], turma[k]], dx = b.x - a.x, ds = Math.abs(b.s - a.s), junto = 0.8 - Math.abs(dx);
      if (ds > 1.15 || junto <= 0) continue;
      const l = (dx || (b.x > 0 ? -0.01 : 0.01)) > 0 ? 1 : -1, forca = junto * puxa(dt, 12) * (1 - suave(0.75, 1.15, ds));
      const dela = a === eu ? 0.3 : 0.5;
      // quem está na beirada não tem para onde ir: o outro é que cede
      const bx = clamp(b.x + l * forca * (1 - dela), -BEIRA, BEIRA), ax = clamp(a.x - l * (forca - Math.abs(bx - b.x)), -BEIRA, BEIRA);
      b.x = clamp(ax + l * (Math.abs(dx) + forca), -BEIRA, BEIRA); a.x = ax;
      if (a !== eu) continue;
      b.alvo = clamp(b.x + l * 0.5, -BEIRA, BEIRA); b.pensa = 0.8;
      if (junto > 0.12 && !this.bateu && this.estado === 'corre') { this.bateu = 1.1; this.empurroes++; treme(18); a.tranco = b.tranco = 1; p.m.som.faz('toing', 0.55); if (this.empurroes % 3 === 1) { if (b === this.amiga) p.m.som.cuic(); else p.m.som.amigo(b.id, 0.45); } }
    }
  }
  protected pega(): void {
    const { p, eu } = this; const { som } = p.m;
    for (const i of this.coisas) {
      if (i.s > eu.s + 9) break;
      if (i.s < eu.s - 2) continue;
      const ds = i.s - eu.s, dx = Math.abs(i.x - eu.x);
      if (i.tipo === 'seta') for (const c of this.turma) if (c !== eu && c.seta <= 0 && Math.abs(i.s - c.s) < 0.7 && Math.abs(i.x - c.x) < 0.6) c.seta = 0.7;
      if (i.pegou >= 0 || this.estado !== 'corre' || Math.abs(ds) > (i.tipo === 'seta' ? 0.85 : 0.55)) continue;
      if (i.tipo === 'laranja' && dx < 0.55) { i.pegou = 0; this.laranjas++; som.pegou(); this.pista.poe(ob, ds, i.x, 0.5); p.ganha(1, ob.position, '#ffb35c'); }
      else if (i.tipo === 'raio' && dx < 0.62) {
        i.pegou = 0; this.pista.poe(ob, ds, i.x, 0.6); som.bonus();
        for (let k = 0; k < 7; k++) p.m.solta('brilho', ob.position.clone(), 0.05, v3(acaso(-1.2, 1.2), acaso(0.4, 1.6), 0.3), 0.7, 2);
        if (this.cargas < CARGAS) { this.carrega(this.cargas + 1); this.espera = 0; } else p.ganha(3, ob.position, '#ffd23f');
        if (this.primeiraCarga) { this.primeiraCarga = false; diz(p, 'j_kart_raio'); }
      } else if (i.tipo === 'seta' && dx < 0.72) { i.pegou = 0; eu.seta = SETA; eu.salto = 0.55; som.fx('vupt', 0.4, 1.1); }
      else if (i.tipo === 'poca' && dx < 0.5 && !eu.escorrega) {
        i.pegou = 0; this.batidas++; treme(35); eu.escorrega = 1; eu.turbo = Math.min(eu.turbo, 0.2); som.mergulho();
        for (let k = 0; k < 12; k++) p.m.solta('agua', v3(eu.x - this.pista.cam + acaso(-0.4, 0.4), 0.1, acaso(-0.3, 0.3)), acaso(0.03, 0.06), v3(acaso(-1.5, 1.5), acaso(1.2, 2.4), acaso(-0.4, 0.8)), 0.7, 5);
        if (this.batidas < 3) diz(p, 'j_poca');
      }
    }
  }
  /** Põe todo mundo no lugar certo da pista. */
  protected poe(dt: number): void {
    const { pista, eu, p } = this, T = p.t, corre = this.estado === 'corre' || this.estado === 'passou';
    pista.cam += (eu.x * SEGUE - pista.cam) * (dt ? puxa(dt, 9) : 1);
    pista.passo(eu.s, eu.x);
    const [frente, atras] = [pista.longe, -7];
    let fogo = false;
    this.turma.forEach((c, i) => {
      const d = c.s - eu.s, ve = d > atras && d < frente - 6;
      c.carro.obj.visible = c.c.raiz.visible = ve;
      this.fogo.setMatrixAt(i * 2, mz.makeScale(0, 0, 0)); this.fogo.setMatrixAt(i * 2 + 1, mz);
      ob.scale.setScalar(ve ? 1 : 0); ob.position.set(0, 0, 0);
      if (ve) {
        const roda = Math.sin(c.escorrega * 13) * c.escorrega * 0.5 + Math.sin(c.tranco * 15) * c.tranco * 0.09 + (c === eu ? this.giro : 0);
        const y = (c.v > 0.3 ? Math.abs(Math.sin(T * 13 + i)) * 0.012 : Math.sin(T * 21 + i) * 0.003) + Math.sin(c.salto * Math.PI) * 0.16;
        pista.poe(ob, d, c.x, 0.022, Math.PI + c.vira + roda); ob.updateMatrix(); this.sombras.setMatrixAt(i, ob.matrix);
        ob.position.y += y - 0.022; ob.rotation.z = c.vira * 0.24 + Math.sin(c.tranco * 12) * c.tranco * 0.05;
        const o = c.carro.obj, r = c.c.raiz;
        o.position.copy(ob.position); r.position.copy(ob.position);
        o.rotation.copy(ob.rotation); r.rotation.copy(ob.rotation);
        for (const q of c.carro.rodas) q.rotation.x += (c.v * dt) / (c.carro.raioRoda * c.escala);
        // fogo do escapamento no turbo
        const f = corre ? Math.max(suave(0, 0.35, c.turbo), suave(0, 0.3, c.seta) * 0.6) : 0;
        if (f > 0.02) for (const l of [0, 1]) { fogo = true; ob.scale.setScalar(f * (0.85 + 0.25 * Math.sin(T * 40 + l * 2 + i))); ob.position.copy(o.position).addScaledVector(pt.copy(c.cano).setX(l ? c.cano.x : -c.cano.x).applyEuler(o.rotation), c.escala); ob.rotation.y += Math.PI; ob.updateMatrix(); this.fogo.setMatrixAt(i * 2 + l, ob.matrix); ob.rotation.y -= Math.PI; }
        if (c !== eu) c.c.atualizar(dt, 0);
        const lv = this.leves.get(c.id)!, costas = this.abriu > 0.75;
        lv.rosto(!costas);
        lv.tosa(economia.leve ? (c === eu ? 2 : d < 3.4 && costas ? 2 : 1) : c === eu ? 4 : d < 8 ? 3 : 2);
      } else { ob.updateMatrix(); this.sombras.setMatrixAt(i, ob.matrix); }
      ob.scale.setScalar(1);
    });
    this.fogo.visible = fogo;
    this.sombras.instanceMatrix.needsUpdate = this.fogo.instanceMatrix.needsUpdate = true;
    this.portal.visible = this.fim - eu.s < frente && eu.s - this.fim < 7;
    if (this.portal.visible) pista.poe(this.portal, this.fim - eu.s, 0);
    // laranjas, raios, poças e setas
    for (const t in this.filas) this.filas[t as Tipo].i.count = 0;
    for (const i of this.coisas) {
      const d = i.s - eu.s;
      if (d > frente) break;
      if (d < atras) continue;
      if (i.pegou >= 0) i.pegou += dt;
      const f = this.filas[i.tipo], some = i.tipo === 'laranja' || i.tipo === 'raio' ? (i.pegou >= 0 ? 1 - i.pegou / 0.16 : 1) : 1;
      if (some <= 0 || f.i.count >= f.i.instanceMatrix.count) continue;
      const voa = i.tipo === 'laranja' || i.tipo === 'raio';
      pista.poe(ob, d, i.x, voa ? (i.tipo === 'raio' ? 0.52 : 0.36) + Math.sin(T * 3 + i.s) * 0.05 : 0.014, voa ? T * 1.8 + i.s : 0);
      if (i.tipo === 'raio') ob.rotation.y = Math.sin(T * 1.7 + i.s) * 0.7;
      ob.scale.setScalar(some * (i.pegou >= 0 ? 1.25 : 1)); ob.updateMatrix(); ob.scale.setScalar(1);
      f.i.setMatrixAt(f.i.count++, mz.multiplyMatrices(ob.matrix, f.base));
    }
    for (const t in this.filas) { const { i } = this.filas[t as Tipo]; i.visible = i.count > 0; i.instanceMatrix.needsUpdate = true; }
    // estrelinhas atrás dela no turbo, e a câmera abre um tantinho
    if (corre && eu.turbo > 0 && (this.faisca += dt) > 0.06) { this.faisca = 0; p.m.solta('brilho', v3(eu.x - pista.cam + acaso(-0.3, 0.3), acaso(0.15, 0.45), 0.8), acaso(0.03, 0.055), v3(acaso(-0.6, 0.6), acaso(0.1, 0.7), acaso(1.5, 3)), 0.5, 1); }
    if (corre && eu.turbo > 0) p.m.enquadra();
  }

  /* ---------- a chegada ---------- */
  protected passou(): void {
    const { p, eu } = this;
    this.estado = 'passou'; this.t = 0; this.posto = eu.chegou; eu.alvo = clamp(eu.x, -0.7, 0.7); eu.turbo = eu.seta = 0;
    this.botao.classList.add('fora'); this.vol.mostra(false); this.derrapa = this.vento = this.giro = 0; this.botao.classList.remove('chama');
    this.mostra();
    p.ganha([15, 10, 8, 5, 5][eu.chegou - 1], v3(eu.x - this.pista.cam, 1.2, 0), '#ffd23f');
    p.m.som.festa(); p.m.brilhos(12);
  }
  estrelas(): number { return this.posto === 1 ? 3 : this.posto <= 3 ? 2 : 1; }
  /** O pódio: os três primeiros em cima, os outros dois ao lado, todo mundo comemorando. */
  protected sobe(): void {
    const { p, eu, pista } = this; const { m } = p;
    this.estado = 'podio'; this.t = 0; this.liga(false); p.mao(null);
    const ordem = [...this.turma].sort((a, b) => (a.chegou || 9) - (b.chegou || 9) || b.s - a.s);
    ordem.forEach((c, i) => { c.chegou = i + 1; });
    pista.cam = 0; pista.passo(this.fim - 2.3, 0);
    for (const i of [this.fogo, ...Object.values(this.filas).map((f) => f.i)]) i.visible = false;
    pista.poe(this.portal, -1, 0); this.portal.position.set(0, 0, -2.3); this.portal.rotation.set(0, 0, 0); this.portal.visible = true;
    // os carrinhos descansam atrás (no aparelho fraco, ficam na garagem)
    this.turma.forEach((c, i) => { const o = c.carro.obj; o.visible = !economia.leve; o.traverse((q) => { q.castShadow = false; }); o.position.set((i - 2) * 1.02, 0, -3.6 - (i % 2) * 0.5); o.rotation.set(0, (i - 2) * 0.12, 0); });
    const o = new Obra(), alto = [0.72, 0.5, 0.34], onde = [0, -0.98, 0.98], g = new THREE.Group();
    [0, 1, 2].forEach((i) => { o.cor([0xf3c14b, 0xcfd6e2, 0xd99a66][i], 0.45).cubo(0.94, alto[i], 0.86, onde[i], 0, 0, 0, 0, 0, 0.06).cor(0xfff6e6, 0.6).cubo(0.98, 0.07, 0.9, onde[i], alto[i] - 0.05, 0, 0, 0, 0, 0.03); });
    g.add(o.fecha());
    [0, 1, 2].forEach((i) => placa(g, String(i + 1), 0.3, 0.3, onde[i], alto[i] * 0.42 - 0.05, 0.45, ['#d79a1f', '#8d97a8', '#b87440'][i]));
    p.grupo.add(g);
    const quem = ordem.map((c, i) => {
      const lv = this.leves.get(c.id)!;
      lv.rosto(true); lv.sombra(c === eu && !economia.leve); lv.tosa(economia.leve ? (c === eu ? 2 : 1) : c === eu ? 3 : 2);
      c.c.assento.set(0, 0, 0); c.c.raiz.visible = true;
      const a = new Ator(c.c, c.tam, c === eu);
      if (i < 3) { a.chao = alto[i] + 0.02; a.poe(onde[i], 0, 0); } else { const l = i === 3 ? -1 : 1; a.poe(l * 1.62, 0.62, -l * 0.35); }
      a.c.raiz.position.y = a.chao;
      ob.position.set(a.c.raiz.position.x, a.chao + 0.012, a.c.raiz.position.z + 0.04); ob.rotation.set(0, 0, 0); ob.scale.set(0.78, 1, 0.5); ob.updateMatrix(); this.sombras.setMatrixAt(i, ob.matrix); ob.scale.setScalar(1);
      return a;
    });
    this.sombras.instanceMatrix.needsUpdate = true;
    const papel = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.05), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), economia.leve ? 50 : 90);
    const cores = [0xe2675a, 0xffc83d, 0x59b7f0, 0x6cc65a, 0xb48cf2].map((c) => new THREE.Color(c));
    const l = Array.from({ length: papel.count }, (_, i) => { papel.setColorAt(i, cores[i % 5]); return { p: v3(acaso(-2.6, 2.6), acaso(2.4, 6.4), acaso(-1.6, 1.8)), v: acaso(0.6, 1.1), g: acaso(1, 4), f: acaso(0, 6) }; });
    papel.frustumCulled = false; papel.raycast = () => {};
    p.grupo.add(papel);
    this.podio = { g, quem, papel, l, t: 0, dela: ordem.indexOf(eu) };
    this.painel.classList.add('fora'); document.body.classList.add('no-podio');
    this.comemora(0);
    p.m.enquadra();
    m.som.festa();
    diz(p, this.posto === 1 ? 'j_kart_venci' : this.posto <= 3 ? 'j_kart_podio' : 'j_kart_fim');
  }
  protected comemora(dt: number): void {
    const q = this.podio!, antes = q.t;
    q.t += dt;
    if (antes < 0.12 && q.t >= 0.12) this.veu.classList.remove('on');
    q.quem.forEach((a, i) => {
      a.passo(dt);
      if (a.pulando || q.t < 0.5) return;
      if (Math.random() < dt * (i ? 0.75 : 1.1)) a.salta(i ? 0.16 : 0.24, 0.42);
      else if (Math.random() < dt * 0.5) a.c.agir(i > 2 ? 'palmas' : 'comemora');
    });
    q.l.forEach((k, i) => {
      k.p.y -= k.v * dt; if (k.p.y < 0) k.p.y += 6;
      ob.position.set(k.p.x + Math.sin(q.t * 1.4 + k.f) * 0.22, k.p.y, k.p.z); ob.rotation.set(q.t * k.g, k.f, q.t * k.g * 0.7); ob.scale.setScalar(1); ob.updateMatrix(); q.papel.setMatrixAt(i, ob.matrix);
    });
    q.papel.instanceMatrix.needsUpdate = true;
    this.p.m.capi.abrirBoca(q.t > 0.4 && q.t < 3.4 ? 0.5 : 0);
    if (q.t > 4.4 && !this.tchau) { this.tchau = true; this.p.fim(this.estrelas()); }
  }

  acaba(): void {
    const { m } = this.p;
    this.liga(false); m.som.roda(false); this.vol.acaba();
    terreiro().grupo.visible = true; m.cena.fog = this.antes.nevoa; m.cena.background = this.antes.fundo;
    m.cena.onBeforeRender = () => {}; m.sol.color.copy(this.antes.sol); this.ar.color.copy(this.antes.ar); this.ar.groundColor.copy(this.antes.chao);
    m.cam.fov = this.antes.fov;
    this.podio?.quem.forEach((a) => a.larga());
    for (const c of this.turma) { c.c.assento.set(0, 0, 0); c.c.humor = this.antes.humor.get(c.c)!; }
    for (const l of this.leves.values()) l.devolve();
    for (const e of [this.painel, this.botao, this.numero, this.veu]) e.remove();
    document.body.classList.remove('com-kart', 'no-podio');
    removeEventListener('keydown', this.tecla);
    for (const t in this.filas) this.filas[t as Tipo].i.dispose();
    for (const o of this.moldes) solta3D(o);
    this.eu.carro.obj.userData.solta();
    for (const i of [this.sombras, this.fogo, this.podio?.papel]) if (i) { i.dispose(); i.geometry.dispose(); const mt = i.material as THREE.MeshBasicMaterial; mt.map?.dispose(); mt.dispose(); i.removeFromParent(); }
    if (this.podio) { soltaPlacas(this.podio.g); solta3D(this.podio.g); }
    this.pista.solta();
  }
}
