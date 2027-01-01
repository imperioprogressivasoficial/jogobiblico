/** O palquinho das histórias: a clareira, os bichos que andam e falam, o dedo da criança e os botões grandes. */
import * as THREE from 'three';
import { Abraco } from './abraco';
import { chaoLargo } from './leve/chao';
import { vizinho } from './brigas/elenco';
import { embala } from './caminho';
import { Obra } from './festas/obra';
import { coqueiro, guardaSol } from './praia/pecas';
import { Capivara, type Ato, type Especie } from './capivara';
import { desenho, modelo } from './cenarios';
import { solta } from './leve/aos-poucos';
import type { Estado } from './dados';
import FALAS from './falas.json';
import { I } from './icones';
import type { Som } from './som';

/** Quem mora na cidade também aparece no palco (`brigas/elenco.ts`). As falas deles ficam em `povo`, com o nome na frente. */
export type Vizinho = 'rubi' | 'nuvem' | 'nino' | 'bambu' | 'calma' | 'lili' | 'bento' | 'tonico' | 'leoncio' | 'bia' | 'teo' | 'tuca' | 'duda' | 'luli' | 'zeca' | 'flora' | 'rui' | 'iris' | 'cosmo' | 'vera';
type DeCasa = 'capi' | 'ovelha' | 'ovelha2' | 'coelho' | 'leao' | 'jumento' | 'tartaruga';
export type Voz = DeCasa | Vizinho;
export const NOME_BICHO: Record<DeCasa, string> = { capi: 'Capibara', ovelha: 'Lãzinha', ovelha2: 'Canela', coelho: 'Pulinho', leao: 'Judá', jumento: 'Tobias', tartaruga: 'Filó' };
/** Tamanho de cada um perto dela. */
const TAM: Record<DeCasa, number> = { capi: 0.8, ovelha: 0.52, ovelha2: 0.52, coelho: 0.5, leao: 0.62, jumento: 0.64, tartaruga: 0.5 };
export const deCasa = (v: Voz): v is DeCasa => v in TAM;
/** Onde está a fala: os da cidade dividem a mesma lista. */
export const ondeFala = (v: Voz, id: string): [string, string] => (deCasa(v) ? [v, id] : ['povo', `${v}_${id}`]);
/** O que o jogo empresta para as histórias. */
export interface Mesa {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Scene; cam: THREE.PerspectiveCamera; sol: THREE.DirectionalLight; amigos: Capivara[]; turma: Map<string, Capivara>; fotos: Record<string, string>;
  /** A porta das casas dos amigos (visitas/visitas.ts). */ visitas?(): { botao(): string; liga(j: HTMLElement): void } | null;
  medida: { l: number; a: number }; fala(id: string, quem: string, semBalao?: boolean): Promise<number>; solta(tipo: 'coracao' | 'brilho' | 'agua' | 'migalha', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  premio(xp: number, moedas?: number, motivo?: string): void; alegra(q: number): void; coracoes(n: number): void; aviso(t: string): void; olhaDe(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void;
  esconde(ceu: number): void; vai(): void; onde(): string; livre(): boolean; cortina(troca: () => unknown, espera?: number): void; salva(): void; fechaJanela(): void; pinta(): void; leve(): boolean; pelo(): number; volta(seg?: number): void; arte(id: string): string; ocupa(sim: boolean): void; /** Foto quadrada do que está em cena. */ quadrado(lado: number): string;
}
export const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sorte = (a: number) => (Math.random() - 0.5) * a;
/** A criança saiu no meio: a história para onde estiver. */
export class Saiu extends Error {}

/** Um bicho em cena. */
export interface Ator { c: Capivara; voz: Voz; tam: number; vai: THREE.Vector3 | null; vel: number; /** Velocidade de agora. */ indo: number; /** Embalo da virada: começa macio depois que chega. */ vira: number; giro: number; anda: number; ritmo: number; chegou: (() => void) | null; olha: THREE.Vector2 | null; /** A história cuida do giro. */ livre: boolean; antes: { p: THREE.Vector3; e: number; g: THREE.Euler; pai: THREE.Object3D | null; humor: Capivara['humor']; visivel: boolean } }
interface Espera { f: () => boolean; ok: () => void; nao: (e: Error) => void }
/** Tocar num ponto, arrastar de um até outro ou segurar por uns segundos. `ja: false` quando ainda não é a hora de tocar. */
export interface Gesto { de: THREE.Vector3; para?: THREE.Vector3; segura?: number; ja?: boolean }
export interface Dedo { baixo: boolean; x: number; y: number; dx: number; dy: number; raio: THREE.Ray }

/** As crianças da cidade são menores. */
const pequeno = new Set<Voz>(['bia', 'teo', 'luli']);
const extras = new Map<Voz, Promise<Capivara>>();
/** Ator de uma história só (a TV): entra em cena pelo nome e depois vai embora. */
export function contrata(voz: string, c: Capivara): void { extras.set(voz as Voz, Promise.resolve(c)); }
export function dispensa(voz: string): void { extras.delete(voz as Voz); }
/** Os quatro amigos já vieram com o jogo; a Filó e a Canela só são buscadas quando precisa. */
export function bicho(m: Mesa, voz: Voz): Promise<Capivara> {
  const de = voz === 'capi' ? m.capi : m.turma.get(voz);
  if (de) return Promise.resolve(de);
  let p = extras.get(voz);
  if (!p && !deCasa(voz)) { p = vizinho(voz); p.catch(() => extras.delete(voz)); extras.set(voz, p); }
  if (!p) {
    const especie = (voz === 'ovelha2' ? 'ovelha' : voz) as Especie;
    const c = new Capivara(especie);
    p = c.carregar(`./modelos/${especie}.bin`).then(() => { if (voz === 'ovelha2') c.tinge(0xd9ab7c); c.pelagem(m.pelo()); return c; });
    p.catch(() => extras.delete(voz));
    extras.set(voz, p);
  }
  return p;
}

const semente = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
export const liso = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });
export function malha(geo: THREE.BufferGeometry, cor: number | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(geo, typeof cor === 'number' ? liso(cor) : cor);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
/** Clareira com morros ao fundo. `anda` faz as plantas da beira correrem, como numa pista. */
function clareira(): { g: THREE.Group; anda: (d: number) => void; vento: (t: number) => void; trilha: THREE.Mesh; /** Troca o lugar da história. */ veste: (l: 'campo' | 'praia') => void } {
  const g = new THREE.Group();
  // grama com manchas largas e macias, sem emenda
  const verde = new THREE.MeshStandardMaterial({ color: 0x7cba52, roughness: 1 });
  const desliza = { value: 0 };
  verde.onBeforeCompile = (c) => {
    c.uniforms.uAnda = desliza;
    c.vertexShader = c.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <project_vertex>', '#include <project_vertex>\nvG = (modelMatrix * vec4(transformed, 1.)).xz;');
    c.fragmentShader = c.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vG; uniform float uAnda;
float ac(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ac(i), ac(i + vec2(1, 0)), f.x), mix(ac(i + vec2(0, 1)), ac(i + 1.), f.x), f.y); }`).replace('#include <color_fragment>', `#include <color_fragment>\n{ vec2 g = vec2(vG.x, vG.y - uAnda); float m = ru(g * .55) * .6 + ru(g * 1.7) * .28 + ru(g * vec2(9., 5.)) * .12; diffuseColor.rgb *= mix(vec3(.84, .9, .74), vec3(1.12, 1.08, .98), smoothstep(.25, .75, m)); }`);
  };
  const grama = malha(chaoLargo(70), verde);
  grama.rotation.x = -Math.PI / 2;
  grama.castShadow = false;
  g.add(grama);
  for (const [x, z, r, cor] of [[-15, -34, 15, 0x86c266], [13, -38, 18, 0x74b554], [-2, -46, 18, 0x9acf7a], [-31, -42, 17, 0x74b554], [31, -40, 15, 0x86c266]]) { const o = malha(new THREE.SphereGeometry(r, 40, 20), new THREE.MeshStandardMaterial({ color: cor, roughness: 1 }), x, -r * 0.6, z); o.castShadow = o.receiveShadow = false; g.add(o); }
  const nuvem = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.28, fog: false });
  const nuvens = [[-5.2, 11.2, 1.15], [4.6, 13.6, 1.5], [-1.5, 17.5, 1.2], [13, 11.5, 1.4], [-14, 14.5, 1.6]].map(([x, y, e]) => {
    const n = new THREE.Group();
    for (const [a, b, r] of [[0, 0, 0.8], [0.85, -0.12, 0.6], [-0.85, -0.1, 0.62], [0.42, 0.36, 0.58], [-0.36, 0.32, 0.5], [1.45, -0.26, 0.38], [-1.45, -0.26, 0.38]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), nuvem); o.position.set(a, b, 0); o.scale.y = 0.86; n.add(o); }
    n.position.set(x, y, -30); n.scale.setScalar(e); g.add(n);
    return n;
  });
  const correm: THREE.Object3D[] = [];
  const poe = (n: string, s: number, x: number, z: number, i: number) => { const o = modelo(`n_${n}`, s, x, 0, z, semente(i) * 6.28); correm.push(o); g.add(o); };
  ['tree_a', 'tree_b', 'pine_a', 'tree_c', 'tree_d', 'tree_a', 'pine_b', 'tree_b', 'tree_c', 'tree_d', 'tree_a', 'tree_b'].forEach((n, i) => { const l = i % 2 ? 1 : -1; poe(n, 0.5 + semente(i) * 0.16, l * (2.9 + semente(i + 3) * 1.5 + i * 0.22), -4.4 - i * 1.85, i); });
  ['bush_a', 'bush_b', 'rock_a', 'bush_a', 'bush_b', 'fern', 'bush_a', 'rock_b', 'bush_b', 'plant', 'bush_a', 'bush_b'].forEach((n, i) => { const l = i % 2 ? -1 : 1; poe(n, { rock_a: 0.26, rock_b: 0.24, fern: 0.4, plant: 0.4 }[n] ?? 0.55, l * (2.5 + semente(i + 40) * 1.1), -1.6 - i * 2.1, i + 60); });
  for (let i = 0; i < 64; i++) { const l = i % 2 ? 1 : -1; poe(['clover', 'flower_a', 'grass_b', 'flower_b', 'clover', 'grass_a'][i % 6], [0.24, 0.18, 0.16, 0.17, 0.27, 0.16][i % 6], l * (1.75 + semente(i + 90) * 3.4), 2.6 - semente(i + 300) * 27, i + 90); }
  const terra = desenho(256, 256, 1, 11, (c) => { c.fillStyle = '#e0bd84'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { c.fillStyle = ['#d3ad72', '#ecd09c', '#d9b57b'][i % 3]; c.beginPath(); c.ellipse(semente(i + 31) * 256, semente(i + 71) * 256, 3 + semente(i) * 10, 2 + semente(i) * 6, 0, 0, 7); c.fill(); } });
  const trilha = malha(new THREE.PlaneGeometry(3.1, 44), new THREE.MeshStandardMaterial({ map: terra, roughness: 1 }), 0, 0.012, -15);
  trilha.rotation.x = -Math.PI / 2;
  trilha.castShadow = false;
  trilha.visible = false;
  g.add(trilha);
  let praia: THREE.Group | null = null;
  const veste = (l: 'campo' | 'praia'): void => {
    const na = l === 'praia';
    if (na && !praia) {
      const p = (praia = new THREE.Group()), o = new Obra();
      for (const [x, z, a, r, c] of [[-2.7, -3.4, 3.1, 0.4, 0.3], [2.9, -4.4, 3.6, 2.6, 0.35], [-4.6, -6.2, 3.8, 1.4, 0.3], [5.4, -6.6, 3.4, 3.4, 0.3]]) coqueiro(o, x, z, a, r, c, 0, 0.6);
      guardaSol(o, 2.25, -1.9, 0.9);
      for (let i = 0; i < 16; i++) o.cor([0xffe3c4, 0xf6b9a4, 0xfff6e8][i % 3], 0.6).bola(0.045 + semente(i) * 0.03, (semente(i + 5) - 0.5) * 7, 0.02, 2.2 - semente(i + 50) * 7, 1, 0.55, 1, 0, 0, 0, 8);
      const mar = new THREE.Mesh(new THREE.PlaneGeometry(120, 50), new THREE.MeshStandardMaterial({ color: 0x3fb4d8, roughness: 0.25 })), espuma = new THREE.Mesh(new THREE.PlaneGeometry(120, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.75 }));
      mar.rotation.x = espuma.rotation.x = -Math.PI / 2; mar.position.set(0, 0.015, -33.5); espuma.position.set(0, 0.025, -8.5); espuma.name = 'espuma';
      p.add(o.fecha(), mar, espuma); g.add(p);
    }
    verde.color.set(na ? 0xf3d9a2 : 0x7cba52);
    if (praia) praia.visible = na;
    for (const o of correm) o.visible = !na;
  };
  return { g, trilha, veste, vento: (t) => { const e = praia?.visible && praia.getObjectByName('espuma'); if (e) e.position.z = -8.5 + Math.sin(t * 0.8) * 0.35; nuvens.forEach((n, i) => { n.position.x += Math.sin(t * 0.1 + i) * 0.0015; }); }, anda: (d) => { terra.offset.y += d / 4; desliza.value += d; for (const o of correm) { o.position.z += d; if (o.position.z > 5) o.position.z -= 32; else if (o.position.z < -27) o.position.z += 32; } } };
}
let chao: ReturnType<typeof clareira> | null = null;

export class Palco {
  readonly grupo = new THREE.Group();
  readonly atores = new Map<Voz, Ator>();
  readonly cenario = (chao ??= clareira());
  /** Tudo o que já esteve em cena: no fim, sai da memória da placa de vídeo. */
  readonly postas: THREE.Object3D[] = [];
  /** O joguinho do momento, a cada quadro. */
  jogo: ((dt: number) => void) | null = null;
  aoPegar: ((d: Dedo) => void) | null = null;
  aoMover: ((d: Dedo) => void) | null = null;
  aoSoltar: ((d: Dedo) => void) | null = null;
  t = 0;
  /** O gesto que resolve agora. Se a criança fica parada, a mãozinha mostra (e o teste joga por ele). */
  certo: (() => Gesto | null) | null = null;
  /** Quanto tempo faz que ninguém toca. */
  parado = 0;
  /** Até onde a fala pode descer na tela, quando há outro balão embaixo dela. */
  teto: (() => number) | null = null;
  private ensinando = false;
  /** Balão debaixo dos pés, para não tapar o que está na cabeça. */
  falaBaixo = false;
  /** O balão fica no pé da tela, sem bico: a câmera está mostrando outra coisa e nada pode ficar tampado. */ falaPe = false;
  readonly dedo: Dedo = { baixo: false, x: 0, y: 0, dx: 0, dy: 0, raio: new THREE.Ray() };
  private esperas: Espera[] = [];
  private voando: { o: THREE.Object3D; v: THREE.Vector3; vida: number; total: number; peso: number; giro: number; tam: number }[] = [];
  private falando: { a: Ator; ate: number; desde: number } | null = null;
  private acabou = false;
  private quadro = { x: 0, y: 1, z: 0, largo: 3, alto: 4, inclina: 0.13 };
  private readonly rc = new THREE.Raycaster();
  readonly tela = $('#palco');

  constructor(readonly m: Mesa) {
    this.grupo.add(this.cenario.g);
    this.cenario.g.visible = true; // um joguinho com cenário próprio pode ter escondido
    this.cenario.trilha.visible = false;
    m.cena.add(this.grupo);
    this.tela.className = 'on';
    this.tela.innerHTML = `<button class="redondo sai" aria-label="Sair da história">${I.fechar}</button><div class="dica"></div><div class="fala"></div><div class="baixo"></div><div class="maozinha">${I.mao}</div>`;
    this.tela.onpointerdown = (ev) => this.toca(ev, 0);
    this.tela.onpointermove = (ev) => this.toca(ev, 1);
    this.tela.onpointerup = this.tela.onpointercancel = (ev) => this.toca(ev, 2);
  }

  /* ---------- dedo ---------- */
  /** No cinema e na TV ninguém mexe na história: ela passa sozinha (teatro.ts, `sozinha`). */
  soVe = false;
  private toca(ev: PointerEvent, fase: 0 | 1 | 2): void {
    if (this.soVe || (fase === 0 && (ev.target as HTMLElement).closest('button'))) return;
    this.mexe(ev.clientX, ev.clientY, fase);
  }
  mexe(x: number, y: number, fase: 0 | 1 | 2): void {
    const d = this.dedo;
    this.parado = 0;
    if (this.ensinando && (fase === 0 || d.baixo)) { this.ensinando = false; this.mao(null); }
    [d.dx, d.dy] = [x - d.x, y - d.y];
    [d.x, d.y] = [x, y];
    this.rc.setFromCamera(new THREE.Vector2((d.x / this.m.medida.l) * 2 - 1, 1 - (d.y / this.m.medida.a) * 2), this.m.cam);
    d.raio.copy(this.rc.ray);
    if (fase === 0) {
      [d.baixo, d.dx, d.dy] = [true, 0, 0];
      if (this.falando && !this.soVe && this.t - this.falando.desde > 0.5) { this.falando.ate = 0; this.m.som.toque(); }
      this.aoPegar?.(d);
    } else if (fase === 1) this.aoMover?.(d);
    else if (d.baixo) { d.baixo = false; this.aoSoltar?.(d); }
  }
  /** Onde o dedo aponta: no chão (altura y) ou num plano de frente (profundidade z). */
  noChao(y = 0): THREE.Vector3 { return this.dedo.raio.intersectPlane(new THREE.Plane(v3(0, 1, 0), -y), v3()) ?? v3(); }
  naFrente(z = 0): THREE.Vector3 { return this.dedo.raio.intersectPlane(new THREE.Plane(v3(0, 0, 1), -z), v3()) ?? v3(); }
  /** Qual bicho está debaixo do dedo. */
  quem(...vozes: Voz[]): Ator | null {
    const cx = new THREE.Box3();
    return vozes.map((v) => this.atores.get(v)!).filter((a) => { const s = a.c.raiz.scale.y * a.c.tamanho; return this.dedo.raio.intersectsBox(cx.setFromCenterAndSize(a.c.raiz.position.clone().add(v3(0, 1.05 * s, 0)), v3(1.6, 2.3, 1.2).multiplyScalar(s))); })
      .sort((a, b) => b.c.raiz.position.z - a.c.raiz.position.z)[0] ?? null;
  }
  /** Ponto do mundo na tela, em pixels. */
  naTela(p: THREE.Vector3): { x: number; y: number } { const q = p.clone().project(this.m.cam); return { x: ((q.x + 1) / 2) * this.m.medida.l, y: ((1 - q.y) / 2) * this.m.medida.a }; }

  /* ---------- câmera ---------- */
  /** Enquadra um pedaço da clareira que tem de caber inteiro, em qualquer celular. */
  camera(x: number, y: number, z: number, largo: number, alto: number, seg = 1.1, inclina = 0.13): void { this.quadro = { x, y, z, largo, alto, inclina }; this.enquadra(seg); }
  enquadra(seg = 0): void {
    const { x, y, z, largo, alto, inclina } = this.quadro;
    const { cam, medida } = this.m;
    const a = medida.l / medida.a;
    const d = Math.max(alto, largo / a) / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    this.m.olhaDe(v3(x, y + Math.sin(inclina) * d, z + Math.cos(inclina) * d), v3(x, y, z), seg);
    cam.updateProjectionMatrix();
  }

  /* ---------- bichos ---------- */
  async entra(voz: Voz, x: number, z: number, giro = 0, tam = deCasa(voz) ? TAM[voz] : pequeno.has(voz) ? 0.56 : 0.66): Promise<Ator> {
    const c = await bicho(this.m, voz);
    if (this.acabou) throw new Saiu();
    let a = this.atores.get(voz);
    if (!a) {
      const r = c.raiz;
      a = { c, voz, tam, vai: null, vel: 1.5, indo: 0, vira: 1, giro, anda: 0, ritmo: 0, chegou: null, olha: null, livre: false, antes: { p: r.position.clone(), e: r.scale.x, g: r.rotation.clone(), pai: r.parent, humor: c.humor, visivel: r.visible } };
      this.atores.set(voz, a);
    }
    this.grupo.add(c.raiz);
    c.raiz.visible = true;
    c.humor = 'normal';
    c.careta = '';
    c.assento.set(0, 0, 0);
    c.raiz.position.set(x, 0, z);
    c.raiz.rotation.set(0, giro, 0);
    c.raiz.scale.setScalar(tam);
    c.olhar.set(0, 0);
    a.giro = giro;
    c.ajusta();
    c.atualizar(0.001);
    return a;
  }
  a(voz: Voz): Ator { return this.atores.get(voz)!; }
  /** Anda até lá e, no fim, vira para `giro`. */
  anda(voz: Voz, x: number, z: number, giro = 0, vel = 1.5): Promise<void> {
    const a = this.a(voz);
    a.chegou?.();
    a.vai = v3(x, 0, z);
    a.vel = vel;
    a.giro = giro;
    let feito = false;
    a.chegou = () => { feito = true; };
    return this.ate(() => feito);
  }
  vira(voz: Voz, giro: number): void { this.a(voz).giro = giro; }
  private abracos: Abraco[] = [];
  /**
   * Os dois andam até perto, se abraçam de verdade (`abraco.ts`) e se soltam. `x` e `z`: onde fica o meio do abraço (sem isso, onde eles já estão); `seg`: quanto dura o aperto.
   * Termina quando se soltam. `coracoes`: quantos soltam a cada vez.
   */
  async abraca(a: Voz, b: Voz, o: { x?: number; z?: number; seg?: number; vel?: number; coracoes?: number } = {}): Promise<void> {
    const [A, B] = [this.a(a), this.a(b)], [p0, q0] = [A.c.raiz.position.clone(), B.c.raiz.position.clone()], seg = o.seg ?? 2.2;
    const ab = new Abraco(A.c, B.c, { meio: v3(o.x ?? (p0.x + q0.x) / 2, 0, o.z ?? (p0.z + q0.z) / 2), seg });
    await Promise.all([[a, A] as const, [b, B] as const].map(([v, k]) => {
      const l = ab.lugar(k.c), r = k.c.raiz.position, m = o.x ?? (p0.x + q0.x) / 2;
      // já está perto: não anda para trás, só se vira
      if (Math.abs(r.z - l.z) < 0.25 && Math.abs(r.x - m) <= Math.abs(l.x - m) + 0.05 && (r.x - m) * (l.x - m) > 0) { this.vira(v, l.giro); return this.espera(0.25); }
      return this.anda(v, l.x, l.z, l.giro, o.vel ?? 1.5);
    }));
    for (const k of [A, B]) { k.livre = true; k.c.falar(0); }
    this.abracos.push(ab.comeca()); this.m.som.fx('esponja', 0.26, 0.9, 0.35);
    const n = o.coracoes ?? 3; let k = 0;
    if (n) void (async () => { for (await this.espera(0.8); !ab.acabou && k < seg / 0.7; k++) { this.coracoes(A, n); this.coracoes(B, n); await this.espera(0.7); } })().catch(() => 0);
    await this.ate(() => { for (const x of [A, B]) x.anda = ab.acabou ? 0 : ab.passinho; return ab.acabou; });
    for (const x of [A, B]) if (x.livre) { x.giro = x.c.raiz.rotation.y; x.livre = false; x.vira = 0; }
  }
  /** Estão no aperto do abraço agora. */
  get abracados(): boolean { return this.abracos.some((x) => x.apertado); }
  /** Pede para quem está abraçado se soltar, com calma. */
  solta(): void { this.abracos.forEach((x) => x.seg(0)); }
  /** Solta na hora (a cena mudou). */
  larga(): void { this.abracos.splice(0).forEach((x) => x.larga()); }
  faz(ato: Ato, ...vozes: Voz[]): void { for (const v of vozes) this.a(v).c.agir(ato); }
  alegres(...vozes: Voz[]): void { for (const v of vozes) { const c = this.a(v).c; c.careta = ''; c.humor = 'feliz'; } }
  cabeca(a: Ator, mais = 0.25): THREE.Vector3 { return a.c.topo.getWorldPosition(v3()).add(v3(0, mais * a.c.raiz.scale.y, 0)); }

  /* ---------- tempo ---------- */
  ate(f: () => boolean): Promise<void> {
    if (this.acabou) return Promise.reject(new Saiu());
    return new Promise((ok, nao) => this.esperas.push({ f, ok, nao }));
  }
  espera(seg: number): Promise<void> { const fim = this.t + seg; return this.ate(() => this.t >= fim); }

  /* ---------- conversa ---------- */
  /** Fala num balão em cima do bicho. Um toque passa para a próxima. */
  async diz(voz: Voz, id: string, espera = true): Promise<void> {
    const a = this.a(voz);
    const [quem, chave] = ondeFala(voz, id);
    const t = (voz === 'capi' && this.m.e.sexo === 'menino' && (FALAS.capim as Record<string, string>)[id]) || ((FALAS as Record<string, Record<string, string>>)[quem])[chave];
    const lido = 1.3 + t.length * 0.062;
    const f = this.poeBalao(a, t, lido);
    void this.m.fala(chave, quem, true).then((d) => { if (this.falando === f && f.ate) { f.ate = f.desde + d + 0.4; a.c.falar(Math.max(0.3, d - 0.3)); } });
    a.c.falar(lido - 0.7);
    this.balao();
    if (!espera) return;
    await this.ate(() => this.falando !== f);
  }
  /** Alguém que não está na cena fala pelo rádio: a voz é dele, e o balão sai de `perto`. */
  async radio(voz: Voz, id: string, perto: Voz, espera = true): Promise<void> {
    const t = (FALAS.povo as Record<string, string>)[`${voz}_${id}`], f = this.poeBalao(this.a(perto), t, 1.3 + t.length * 0.062);
    void this.m.fala(`${voz}_${id}`, 'povo', true).then((d) => { if (this.falando === f && f.ate) f.ate = f.desde + d + 0.4; });
    this.balao(); if (espera) await this.ate(() => this.falando !== f);
  }
  private poeBalao(a: Ator, t: string, seg: number): { a: Ator; ate: number; desde: number } {
    const b = this.tela.querySelector<HTMLElement>('.fala')!;
    b.textContent = t;
    b.classList.remove('on');
    void b.offsetWidth;
    b.classList.add('on');
    this.atores.forEach((o) => { if (o !== a) o.c.falar(0); });
    return (this.falando = { a, ate: this.t + seg, desde: this.t });
  }
  /** Balão de quem não fala: só o som escrito, sem voz gravada (o latido do Príncipe). */
  async som(voz: Voz, t: string, seg: number, espera = true): Promise<void> {
    const f = this.poeBalao(this.a(voz), t, seg);
    this.balao();
    if (espera) await this.ate(() => this.falando !== f);
  }
  /** A criança já respondeu: a pergunta sai da tela. */
  fechaBalao(): void { if (this.falando) this.falando.ate = this.t; }
  private balao(): void {
    const f = this.falando;
    const b = this.tela.querySelector<HTMLElement>('.fala')!;
    if (!f) return;
    if (this.t >= f.ate) { this.falando = null; b.classList.remove('on'); f.a.c.falar(0); return; }
    const { l } = this.m.medida;
    const p = this.naTela(this.falaBaixo ? f.a.c.raiz.position.clone().add(v3(0, -0.12, 0.3)) : this.cabeca(f.a));
    b.classList.toggle('sob', this.falaBaixo); b.classList.toggle('pe', this.falaPe);
    if (this.falaPe) { b.style.translate = `calc(${l / 2}px - 50%) calc(${this.m.medida.a - 34}px - 100%)`; return; }
    const w = b.offsetWidth / 2 + 10;
    const x = THREE.MathUtils.clamp(p.x, w, l - w);
    const y = this.falaBaixo ? p.y + b.offsetHeight + 14 : Math.max(b.offsetHeight + 74, Math.min(p.y - 12, this.teto?.() ?? Infinity));
    b.style.translate = `calc(${x}px - 50%) calc(${y}px - 100%)`;
    b.style.setProperty('--bico', `${THREE.MathUtils.clamp(p.x - x, 28 - w, w - 28)}px`);
  }
  /** Uma instrução curta no alto da tela ('' tira). */
  dica(t: string): void { const d = this.tela.querySelector<HTMLElement>('.dica'); if (!d) return; if (t) d.textContent = t; d.classList.toggle('on', !!t); }
  /** Plaquinha com um número (ou texto) presa num ponto do mundo. '' tira. */
  etiqueta(id: string, t: string, p?: THREE.Vector3): void {
    let o = this.tela.querySelector<HTMLElement>(`[data-et="${id}"]`);
    if (!t || !p) { o?.remove(); return; }
    if (!o) { o = document.createElement('b'); o.className = 'etiqueta'; o.dataset.et = id; this.tela.append(o); }
    if (o.textContent !== t) { o.textContent = t; o.animate([{ scale: 1.5 }, { scale: 1 }], 220); }
    const q = this.naTela(p);
    o.style.translate = `calc(${q.x}px - 50%) calc(${q.y}px - 50%)`;
  }
  /** Mãozinha mostrando o gesto: toca num ponto ou arrasta de um até outro. */
  mao(de: THREE.Vector3 | null, para?: THREE.Vector3): void {
    const b = this.tela.querySelector<HTMLElement>('.maozinha');
    if (!b) return; // a criança saiu no meio
    b.className = 'maozinha';
    if (!de) return;
    const p = this.naTela(de);
    b.style.left = `${p.x}px`;
    b.style.top = `${p.y}px`;
    if (para) { const q = this.naTela(para); b.style.setProperty('--dx', `${q.x - p.x}px`); b.style.setProperty('--dy', `${q.y - p.y}px`); }
    void b.offsetWidth;
    b.classList.add(para ? 'arrasta' : 'toca');
  }
  /** Botões grandes embaixo. Devolve o número do escolhido. */
  async escolhe(l: { foto: string; texto: string }[]): Promise<number> {
    const b = this.baixo(l.map((o, i) => `<button data-i="${i}">${o.foto.startsWith('<') ? o.foto : `<img src="${o.foto}" alt="">`}<span>${o.texto}</span></button>`).join(''), 'escolhas');
    let qual = -1;
    b.querySelectorAll<HTMLElement>('button').forEach((x) => { x.onclick = () => { if (qual >= 0) return; qual = Number(x.dataset.i); this.m.som.cuic(); x.classList.add('foi'); }; });
    await this.ate(() => qual >= 0);
    await this.espera(0.25);
    this.baixo('');
    return qual;
  }
  baixo(html: string, classe = ''): HTMLElement { const b = this.tela.querySelector<HTMLElement>('.baixo')!; b.className = `baixo ${classe}`; b.innerHTML = html; return b; }

  /* ---------- coisinhas voando ---------- */
  voa(o: THREE.Object3D, p: THREE.Vector3, v: THREE.Vector3, vida: number, peso = 0, giro = 3): void {
    if (this.voando.length > 110) return;
    o.position.copy(p);
    this.grupo.add(o);
    this.voando.push({ o, v, vida, total: vida, peso, giro, tam: o.scale.x });
    o.scale.setScalar(0.01);
  }
  coracoes(a: Ator, n = 4): void { const s = a.c.raiz.scale.y * a.c.tamanho; for (let i = 0; i < n; i++) this.m.solta('coracao', a.c.raiz.position.clone().add(v3(sorte(1.3) * s, (1.6 + sorte(0.5)) * s, 0.7 * s)), 0.06, v3(sorte(0.5), 0.8 + Math.random() * 0.5, 0), 1.2); }
  brilhos(p: THREE.Vector3, n = 8): void { for (let i = 0; i < n; i++) { const r = Math.random() * 6.28; this.m.solta('brilho', p.clone().add(v3(Math.cos(r) * 0.2, sorte(0.3), Math.sin(r) * 0.2)), 0.045 + Math.random() * 0.04, v3(Math.cos(r) * 0.9, 0.7 + Math.random(), 0.3), 1, 1.4); } this.m.som.brilho(); }
  poeira(p: THREE.Vector3, n = 5, cor = PO): void { for (let i = 0; i < n; i++) { const o = new THREE.Mesh(BOLINHA, cor); o.scale.setScalar(0.05 + Math.random() * 0.06); this.voa(o, p.clone().add(v3(sorte(0.9), 0.05, -0.12 - Math.random() * 0.2)), v3(sorte(1), 0.18 + Math.random() * 0.25, sorte(0.3)), 0.6, 0); } }
  folhas(p: THREE.Vector3, n = 14, forca = 2.4, cores = VERDES): void { for (let i = 0; i < n; i++) { const o = new THREE.Mesh(FOLHA, cores[i % cores.length]); o.scale.setScalar(0.6 + Math.random() * 0.7); o.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); const r = Math.random() * 6.28; this.voa(o, p.clone().add(v3(sorte(1.2), sorte(1), sorte(0.6))), v3(Math.cos(r) * forca, 1 + Math.random() * forca, Math.sin(r) * forca * 0.6), 1.8 + Math.random(), 2.6, 5); } }
  confete(): void { const a = this.quadro; for (let i = 0; i < 46; i++) { const o = new THREE.Mesh(PAPEL, FESTA[i % FESTA.length]); o.rotation.set(Math.random() * 6, Math.random() * 6, 0); this.voa(o, v3(a.x + sorte(a.largo * 1.3), a.y + a.alto * 0.55 + Math.random() * 1.6, a.z + sorte(1.8)), v3(sorte(0.5), -0.5 - Math.random() * 0.5, 0), 3.6, 0.22, 7); } }

  passo(dt: number): void {
    this.t += dt;
    this.jogo?.(dt);
    if (this.certo && !this.dedo.baixo && (this.parado += dt) > 4.5 && !this.ensinando) { const g = this.certo(); if (g && g.ja !== false) { this.ensinando = true; this.mao(g.de, g.para); } }
    if (!this.certo && this.ensinando) { this.ensinando = false; this.mao(null); }
    this.cenario.vento(this.t);
    for (const a of this.atores.values()) {
      const r = a.c.raiz;
      let mexe = a.anda;
      let alvo = a.giro;
      if (a.vai) {
        const d = v3(a.vai.x - r.position.x, 0, a.vai.z - r.position.z);
        const falta = d.length();
        a.indo = embala(a.indo, a.vel, falta, dt);
        if (falta < a.indo * dt + 0.015) { r.position.set(a.vai.x, r.position.y, a.vai.z); a.vai = null; a.vira = 0; a.c.freia(0.7); const f = a.chegou; a.chegou = null; f?.(); }
        else { r.position.addScaledVector(d, (a.indo * dt) / falta); alvo = Math.atan2(d.x, d.z); mexe = Math.min(1, a.indo / 0.45); }
      } else a.indo = 0;
      a.vira = Math.min(1, a.vira + dt * 5);
      if (!a.livre) r.rotation.y += Math.atan2(Math.sin(alvo - r.rotation.y), Math.cos(alvo - r.rotation.y)) * (1 - Math.exp(-dt * 8 * a.vira));
      const q = this.falando && this.falando.a !== a ? this.falando.a.c.raiz.position : null;
      // quem escuta olha para quem fala
      if (a.olha) a.c.olhar.copy(a.olha);
      else if (q) { const g = Math.atan2(q.x - r.position.x, q.z - r.position.z) - r.rotation.y; a.c.olhar.set(THREE.MathUtils.clamp(Math.atan2(Math.sin(g), Math.cos(g)) * 1.1, -1.3, 1.3), 0.1); }
      else a.c.olhar.set(Math.sin(this.t / 2 + r.position.x * 3) * 0.3, 0.08);
      a.c.atualizar(dt, mexe, a.ritmo);
    }
    for (let i = this.abracos.length - 1; i >= 0; i--) { this.abracos[i].passo(dt); if (this.abracos[i].acabou) this.abracos.splice(i, 1); }
    for (let i = this.voando.length - 1; i >= 0; i--) {
      const g = this.voando[i];
      g.vida -= dt;
      g.v.y -= g.peso * dt;
      g.v.multiplyScalar(1 - dt * 0.7);
      g.o.position.addScaledVector(g.v, dt);
      if (g.o.position.y < 0.02 && g.peso) { g.o.position.y = 0.02; g.v.set(0, 0, 0); } else { g.o.rotation.x += dt * g.giro; g.o.rotation.y += dt * g.giro * 0.7; }
      g.o.scale.setScalar(g.tam * Math.max(0.01, Math.min(1, (g.vida / g.total) * 4, (g.total - g.vida) / 0.12)));
      if (g.vida <= 0) { this.grupo.remove(g.o); this.voando.splice(i, 1); }
    }
    this.balao();
    for (let i = this.esperas.length - 1; i >= 0; i--) if (this.esperas[i].f()) this.esperas.splice(i, 1)[0].ok();
  }

  /** Desmonta tudo e devolve cada bicho para o seu lugar, do jeito que estava. */
  fecha(): void {
    this.acabou = true;
    this.abracos.splice(0).forEach((x) => x.larga());
    this.esperas.splice(0).forEach((x) => x.nao(new Saiu()));
    for (const a of this.atores.values()) {
      const { c, antes } = a;
      c.raiz.removeFromParent(); // pode estar dentro de um barco
      if (antes.pai) antes.pai.add(c.raiz);
      c.raiz.position.copy(antes.p);
      c.raiz.scale.setScalar(antes.e);
      c.raiz.rotation.copy(antes.g);
      c.raiz.visible = antes.visivel;
      c.humor = antes.humor;
      c.careta = '';
      c.assento.set(0, 0, 0);
      c.abrirBoca(0);
      c.falar(0);
      c.ajusta();
    }
    this.m.cena.remove(this.grupo);
    solta([...this.grupo.children.filter((o) => o !== this.cenario.g), ...this.postas.splice(0)], [...this.m.cena.children, this.cenario.g, ...this.m.turma.values()].map((o) => ('raiz' in o ? (o as unknown as { raiz: THREE.Object3D }).raiz : (o as THREE.Object3D))));
    this.tela.className = '';
    this.tela.innerHTML = '';
  }
}
/** Um modelo do pacote com a altura (ou a largura, se for maior) pedida, de pé no chão e no meio. */
export function coisa(nome: string, tam: number, giro = 0): THREE.Group {
  const o = modelo(nome);
  const cx = new THREE.Box3().setFromObject(o);
  const t = cx.getSize(v3());
  const c = cx.getCenter(v3());
  const e = tam / Math.max(t.x, t.y, t.z);
  const g = new THREE.Group();
  o.position.set(-c.x, -cx.min.y, -c.z);
  const m = new THREE.Group();
  m.add(o); m.scale.setScalar(e); m.rotation.y = giro;
  g.add(m);
  g.userData.alto = t.y * e;
  g.traverse((x) => { x.castShadow = true; });
  return g;
}
/** Cestinha de palha. */
export function cesta(raio = 0.34, fita = 0xff7fa6): THREE.Group {
  const g = new THREE.Group();
  const palha = new THREE.MeshStandardMaterial({ map: desenho(128, 64, 6, 2, (c) => { c.fillStyle = '#c48a48'; c.fillRect(0, 0, 128, 64); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#dba765' : '#cf9853'; c.beginPath(); c.roundRect(i * 32 + 1, j * 32 + 2, 30, 28, 9); c.fill(); } }), roughness: 0.9, side: THREE.DoubleSide });
  g.add(malha(new THREE.LatheGeometry([[0, 0.02], [raio * 0.74, 0.02], [raio * 0.8, 0.05], [raio * 0.97, raio * 0.8], [raio * 0.93, raio * 0.8], [raio * 0.7, 0.08], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 32), palha));
  const aro = malha(new THREE.TorusGeometry(raio * 0.96, 0.03, 10, 36), palha, 0, raio * 0.8); aro.rotation.x = Math.PI / 2;
  const laco = malha(new THREE.TorusGeometry(raio * 0.9, 0.024, 8, 36), fita, 0, raio * 0.42); laco.rotation.x = Math.PI / 2;
  g.add(aro, laco);
  return g;
}
const BOLINHA = new THREE.SphereGeometry(1, 10, 8);
const PO = new THREE.MeshStandardMaterial({ color: 0xf0dfc0, roughness: 1, transparent: true, opacity: 0.6, depthWrite: false });
const formaF = new THREE.Shape();
formaF.moveTo(0, -0.11);
formaF.quadraticCurveTo(0.075, 0, 0, 0.11);
formaF.quadraticCurveTo(-0.075, 0, 0, -0.11);
const FOLHA = new THREE.ExtrudeGeometry(formaF, { depth: 0.008, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 6 });
const VERDES = [0x6fae46, 0x8cc569, 0xd9b04a, 0xc9833f].map((c) => liso(c));
const PAPEL = new THREE.BoxGeometry(0.075, 0.11, 0.006);
const FESTA = [0xffd23f, 0xff7fa6, 0x59b7f0, 0x6cc65a, 0xff9130, 0xb48cf2].map((c) => liso(c, 0.6));
