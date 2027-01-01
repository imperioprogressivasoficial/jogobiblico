/** Capítulo 3, Paris sem cor: o Príncipe corre pelos andares da torre, um toque pula, e a cor volta por onde ele passa. Lá no alto, respirar junto com quem está com medo. */
import * as THREE from 'three';
import { economia, Obra } from '../../festas/obra';
import { buscaGente, comoBicho, type Pessoa } from '../../gente/ator';
import { Ator } from '../../jogos/ator';
import { inteiro, macio, sorteio, v3, type Gesto } from '../../jogos/novos/base';
import type { Palco } from '../../jogos/nucleo';
import { ceuPintado } from '../../sonhos/base';
import { RodadaDele } from '../jogos/base';
import { CABINE, Nave } from '../nave';
import { antes, depois } from './paris-cena';
import { parisAoLonge, pontaDaTorre } from './paris-cidade';
import type { Roteiro } from './roteiros';
import { SemCor } from './tinta';

const { PI, sin, cos, abs, min, max } = Math;
/** Altura entre dois andares, e onde fica na tela o andar em que ele está. */
const H = 1.52, NA_TELA = 2.45;
/** As cores que voltam, uma em cada andar, com o nome em francês. */
const CORES: [string, string, number][] = [['Vermelho', 'rouge', 0xe2574b], ['Laranja', 'orange', 0xf0973c], ['Amarelo', 'jaune', 0xf4c440], ['Verde', 'vert', 0x62b356], ['Azul', 'bleu', 0x4f8fd4], ['Roxo', 'violet', 0x8d6bc9]];
const FERRO = 0xc98d52, FERRO2 = 0xa86e3c;
type Tipo = 'balde' | 'rola' | 'vao';
interface Coisa { tipo: Tipo; x: number; o: THREE.Object3D | null; vel: number; foi: boolean; bateu: boolean }
interface Andar { i: number; y: number; w: number; /** Para onde ele corre aqui. */ d: number; g: THREE.Group; tinta: SemCor; coisas: Coisa[]; mola: THREE.Object3D }
const meia = (i: number, n: number): number => 1.66 - 0.34 * (i / n);

let vilao: Pessoa | null = null;

function balde(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(0xd9dde2, 0.35).tubo(0.15, 0.125, 0.25, 0, 0, 0, 0, 0, 0, 20).cor(0xb9c0c8, 0.35).aro(0.15, 0.014, 0, 0.245, 0, PI / 2, 0, 0, PI * 2, 24).aro(0.15, 0.009, 0, 0.25, 0, 0, 0, 0, PI, 18);
  o.cor(cor, 0.3).tubo(0.136, 0.136, 0.02, 0, 0.226, 0, 0, 0, 0, 20).cubo(0.05, 0.13, 0.02, 0.05, 0.11, 0.128, -0.1, 0.35, 0, 0.01).cubo(0.04, 0.08, 0.02, -0.03, 0.16, 0.137, -0.1, -0.2, 0, 0.01); return o.fecha();
}
/** O que rola pela torre: lata de tinta deitada, queijo redondo ou rosquinha. */
function rolante(k: number, cor: number): THREE.Group {
  const o = new Obra();
  if (k === 0) o.cor(0xd9dde2, 0.35).tubo(0.17, 0.17, 0.34, 0, 0, -0.17, PI / 2, 0, 0, 22).cor(cor, 0.35).tubo(0.174, 0.174, 0.17, 0, 0, -0.085, PI / 2, 0, 0, 22).cor(0xffffff, 0.5).bola(0.05, 0.07, 0.05, 0.168, 1, 1, 0.3);
  else if (k === 1) o.cor(0xf4cf62, 0.5).tubo(0.18, 0.18, 0.22, 0, 0, -0.11, PI / 2, 0, 0, 24).cor(0xe2574b, 0.45).tubo(0.186, 0.186, 0.13, 0, 0, -0.065, PI / 2, 0, 0, 24).cor(0xdcae3c, 0.6).bola(0.036, 0.06, 0.07, 0.108, 1, 1, 0.3).bola(0.03, -0.08, -0.02, 0.108, 1, 1, 0.3).bola(0.024, 0.04, -0.09, 0.108, 1, 1, 0.3);
  else { o.cor(0xd9a25a, 0.7).aro(0.115, 0.07, 0, 0, 0, 0, 0, 0, PI * 2, 26).cor(0xf3a6bd, 0.4).aro(0.115, 0.058, 0, 0, 0.024, 0, 0, 0, PI * 2, 26); for (let i = 0; i < 7; i++) o.cor(CORES[i % 6][2], 0.5).capsula(0.009, 0.03, cos(i * 0.9) * 0.115, sin(i * 0.9) * 0.115, 0.084, 0, 0, i * 1.7); }
  return o.fecha();
}
function molinha(): THREE.Group {
  const o = new Obra(), f: [number, number, number][] = Array.from({ length: 33 }, (_, i) => { const k = i / 32; return [cos(k * PI * 8) * 0.13, 0.03 + k * 0.13, sin(k * PI * 8) * 0.13]; });
  o.cor(0xaab4bd, 0.35).fio(f, 0.016, 80).cor(0xe2574b, 0.45).tubo(0.2, 0.2, 0.05, 0, 0.16, 0, 0, 0, 0, 26).cor(0xfff3d8, 0.5).tubo(0.1, 0.1, 0.012, 0, 0.205, 0, 0, 0, 0, 22); return o.fecha();
}

export class Paris extends RodadaDele {
  private readonly torre = new THREE.Group(); private readonly cidade: THREE.Group; private readonly corCidade: SemCor;
  private readonly andares: Andar[] = []; private readonly n: number; private agora = 0;
  private readonly nave = new Nave(); private alto = 0;
  /** Onde ele está na torre, e como. */
  private x = 0; private y = 0; private vy = 0; private noAr = false; private vel = 0; private voa: { t: number; de: THREE.Vector3; para: THREE.Vector3 } | null = null; private tonto = 0; private pediu = -9; private esperou = 0; private cai = false;
  private vilao: Ator | null = null; private gema: THREE.Object3D | null = null;
  /** 0 subindo, 1 chegou, 2 respirando. */
  etapa = 0;
  private roda_: THREE.Group | null = null; private miolo: THREE.Mesh | null = null; private ar = 0; private puxou = false; private segura = false; private cheio = 0;

  constructor(p: Palco) {
    super(p, [0, 0, 0.35], [0, 0, 1.3], 0.4, [], 0.44);
    const nv = p.nivel; this.n = [10, 13, 16][nv]; this.total = this.n + 3; this.tolera = [2, 6]; p.meta(0, this.total); this.ajudaEm = [3, 8, 14][nv];
    const c = this.cidade = parisAoLonge(); this.corCidade = new SemCor(c, 1.05); this.g.add(c, this.torre);
    for (let i = 0; i < this.n; i++) this.andares.push(this.monta(i));
    this.topo();
    this.nave.pouso = 0; this.nave.flutua = 1; this.nave.g.scale.setScalar(0.52); this.nave.g.rotation.y = 0.35; this.g.add(this.nave.g); if (economia.leve) this.nave.g.traverse((o) => { o.castShadow = false; });
    this.x = -this.andares[0].w + 0.3; this.alto = 0; this.arruma(1); this.preso = 1; p.fala('pc_paris1');
  }
  vista() { return { alvo: v3(0, 2.75, 0), l: 3.72, a: 5.5, de: v3(0, 0.05, 1) }; }

  /* ---------- a torre ---------- */
  private monta(i: number): Andar {
    const n = this.n, w = meia(i, n), d = i % 2 ? -1 : 1, y = i * H, cor = CORES[i % 6][2], o = new Obra(), w2 = meia(i + 1, n);
    // a entrada do andar é mais curta: é por ali que ele sobe
    const a = i ? -d * (w - 0.46) : -d * w, b = d * w, coisas: Coisa[] = [];
    const lista = this.sorteia(i); const vao = lista.find((q) => q.tipo === 'vao'), pedaco = (q: number, r: number): void => {
      const [e, f] = q < r ? [q, r] : [r, q], m = (e + f) / 2, l = f - e; if (l < 0.05) return;
      o.cor(0xd9a066, 0.7, 'madeira').cubo(l, 0.07, 0.72, m, -0.07, 0, 0, 0, 0, 0.02).cor(FERRO, 0.5).cubo(l, 0.09, 0.05, m, -0.17, 0.33, 0, 0, 0, 0.015).cubo(l, 0.09, 0.05, m, -0.17, -0.33, 0, 0, 0, 0.015).cor(cor, 0.5).cubo(l, 0.045, 0.06, m, -0.055, 0.35, 0, 0, 0, 0.015);
      for (let x = e + 0.16; x < f - 0.05; x += 0.3) o.cor(FERRO2, 0.5).barra([x - 0.1, -0.16, 0.33], [x, -0.28, 0.33], 0.014, 0.014, 6).barra([x + 0.1, -0.16, 0.33], [x, -0.28, 0.33], 0.014, 0.014, 6);
      o.cor(FERRO2, 0.5).barra([e + 0.04, -0.285, 0.33], [f - 0.04, -0.285, 0.33], 0.018, 0.018, 6);
    };
    if (vao) { pedaco(a, vao.x - d * 0.3); pedaco(vao.x + d * 0.3, b); } else pedaco(a, b);
    // as pernas da torre, com o trançado atrás
    for (const s of [-1, 1]) o.cor(FERRO, 0.5).barra([s * w * 0.99, -0.1, -0.5], [s * w2 * 0.99, H - 0.1, -0.5], 0.07, 0.07, 6).barra([s * (w - 0.42), -0.1, -0.5], [s * (w2 - 0.42), H - 0.1, -0.5], 0.05, 0.05, 6).cor(FERRO2, 0.5).barra([s * w * 0.99, -0.1, -0.5], [s * (w2 - 0.42), H - 0.1, -0.5], 0.03, 0.03, 6).barra([s * (w - 0.42), -0.1, -0.5], [s * w2 * 0.99, H - 0.1, -0.5], 0.03, 0.03, 6);
    o.cor(FERRO2, 0.5).barra([-(w - 0.42), 0, -0.52], [w2 - 0.42, H - 0.2, -0.52], 0.026, 0.026, 6).barra([w - 0.42, 0, -0.52], [-(w2 - 0.42), H - 0.2, -0.52], 0.026, 0.026, 6);
    // bandeirinhas na cor do andar
    const q = 9; for (let k = 0; k <= q; k++) { const x = -w + 0.1 + ((w * 2 - 0.2) * k) / q, yy = H - 0.42 - sin((k / q) * PI) * 0.16; if (k < q) { const x1 = -w + 0.1 + ((w * 2 - 0.2) * (k + 1)) / q, y1 = H - 0.42 - sin(((k + 1) / q) * PI) * 0.16; o.cor(0xf3e6cc, 0.8).barra([x, yy, -0.4], [x1, y1, -0.4], 0.008, 0.008, 5); } o.cor(k % 2 ? cor : 0xfff3d8, 0.7, 'pano').tubo(0.07, 0.001, 0.13, x, yy - 0.13, -0.4, 0, PI / 6, 0, 3); }
    if (!economia.leve) for (const s of [-1, 1]) o.cor(0xffe2a0, 0.5, 'liso', 0.8).bola(0.045, s * (w - 0.05), 0.02, 0.42, 1, 1, 1, 0, 0, 0, 10).halo(s * (w - 0.05), 0.03, 0.44, 0xffdf9a, 0.34, 0.2 + i * 0.13, 0.3);
    const g = o.fecha(); g.position.y = y; if (economia.leve) g.traverse((m) => { m.castShadow = false; }); this.torre.add(g);
    for (const c of lista) { const x: Coisa = { ...c, o: null, foi: false, bateu: false }; if (c.tipo !== 'vao') { x.o = c.tipo === 'balde' ? balde(cor) : rolante(inteiro(0, 2), cor); x.o.position.set(c.x, c.tipo === 'balde' ? 0 : 0.18, 0.05); if (c.tipo === 'rola') x.o.visible = false; g.add(x.o); } coisas.push(x); }
    const m = molinha(); m.position.set(d * (w - 0.2), 0, 0.05); g.add(m);
    return { i, y, w, d, g, tinta: new SemCor(g.children[0]), coisas, mola: m };
  }
  /** O que aparece em cada andar: começa com baldes parados, depois coisas que rolam e vãos. */
  private sorteia(i: number): { tipo: Tipo; x: number; vel: number }[] {
    const nv = this.nivel, d = i % 2 ? -1 : 1, w = meia(i, this.n), meio = (k: number): number => d * (-w + 0.75 + (w * 2 - 1.5) * k); if (!i) return [{ tipo: 'balde', x: meio(0.72), vel: 0 }];
    const tipos: Tipo[] = i < 3 ? ['balde'] : nv === 0 ? ['balde', 'rola'] : ['balde', 'rola', 'vao'], t = tipos[i < 3 ? 0 : (i + this.p.fase) % tipos.length];
    const um = { tipo: t, x: t === 'rola' ? d * (w - 0.5) : meio(sorteio(0.4, 0.75)), vel: t === 'rola' ? [0.55, 0.8, 1][nv] : 0 };
    return nv === 2 && i > 4 && t !== 'rola' && i % 3 === 0 ? [{ ...um, tipo: 'balde', x: meio(0.5) }, { tipo: 'balde', x: meio(0.5) + d * 0.3, vel: 0 }] : [um];
  }
  private topo(): void {
    const g = pontaDaTorre(); g.position.y = this.n * H; this.torre.add(g);
    if (!vilao) return; vilao.poe('luva', true); vilao.humor = 'medo'; vilao.careta = 'medo'; this.vilao = new Ator(comoBicho(vilao), 0.62); this.torre.add(vilao.raiz); this.vilao.chao = this.n * H; this.vilao.poe(0.55, -0.1, -0.55); vilao.raiz.visible = false;
    const o = new Obra(); o.cor(0xe2574b, 0.15, 'liso', 0.55).bola(0.13, 0, 0, 0, 1, 1.15, 0.7, 0, 0, 0, 20).cor(0xffffff, 0.2, 'liso', 0.8).bola(0.03, -0.045, 0.06, 0.08, 1, 1, 0.5).cor(0xe7a92f, 0.3).aro(0.13, 0.02, 0, 0, 0, 0, 0, 0, PI * 2, 26, 1, 1.15, 1).halo(0, 0, 0.05, 0xff8a7a, 1.3, 0.3, 0.6);
    this.gema = o.fecha(); this.gema.position.set(0.02, this.n * H + 1.55, 0.1); this.torre.add(this.gema);
  }

  /* ---------- ele correndo ---------- */
  private get andar(): Andar { return this.andares[this.agora]; }
  private arruma(k: number): void {
    const alvo = this.etapa ? this.n * H : this.agora * H; this.alto += (alvo - this.alto) * k; this.torre.position.y = NA_TELA - this.alto; this.cidade.position.y = -this.alto * 0.2;
    this.dog.chao = NA_TELA + this.y - this.alto; this.dog.p.set(this.x, this.dog.chao, 0.05);
  }
  protected toca = (tipo: string): void => {
    if (this.etapa === 2) { if (tipo === 'desce') this.segura = true; if (tipo === 'sobe') this.segura = false; return; }
    if (tipo !== 'desce' || this.etapa) return; this.pediu = this.t; this.tenta();
  };
  private tenta(): void {
    if (this.noAr || this.voa || this.tonto > 0 || this.cai || this.t - this.pediu > 0.17) return;
    this.pediu = -9; this.noAr = true; this.vy = 4.1; this.vel = Math.max(this.vel, this.ritmo); this.faz('pula'); this.m.som.fx('mole1', 0.26, 1.35); this.esperou = 0;
  }
  private get ritmo(): number { return [1.18, 1.5, 1.8][this.nivel] * (1 + this.p.fase * 0.02); }
  private corre(dt: number): void {
    const a = this.andar, nv = this.nivel, som = this.m.som, v = this.ritmo;
    if (this.voa) { // a molinha joga ele para o andar de cima
      const q = this.voa; q.t += dt / 0.62; const k = min(1, q.t); this.x = q.de.x + (q.para.x - q.de.x) * macio(k) + sin(k * PI) * a.d * 0.2; this.y = q.de.y + (q.para.y - q.de.y) * (1 - (1 - k) ** 2.1) + sin(k * PI) * 0.25;
      if (k >= 1) { this.voa = null; this.y = q.para.y; if (this.agora + 1 >= this.n) { this.chegou(); return; } this.agora++; this.vel = 0.5; som.fx('mole2', 0.2, 1.3); }
      return;
    }
    if (this.tonto > 0) { this.tonto -= dt; this.vel = 0; if (this.tonto > 0) return; }
    if (this.cai) { this.vy -= 9 * dt; this.y += this.vy * dt; if (this.vy < 0 && this.y < a.y - 0.75) { this.vy = 4.9; som.fx('boing', 0.26, 1.1); this.p.letreiro('Opa!', this.cabeca(), '#ffffff'); this.nuvem(); } this.x += a.d * dt * (this.vy > 0 && this.y < a.y ? 0.7 : 0.25); if (this.vy < 0 && this.y <= a.y && !this.sobreVao()) { this.y = a.y; this.cai = false; } return; }
    // no fácil ele freia e espera o toque; nos outros, não
    const perto = a.coisas.find((c) => !c.foi && c.tipo !== 'rola' && (c.x - this.x) * a.d > 0 && (c.x - this.x) * a.d < 0.5), espera = nv === 0 && !!perto && !this.noAr;
    this.vel += ((espera ? 0 : v) - this.vel) * (1 - Math.exp(-dt * (espera ? 16 : 7))); if (espera) { if (!this.esperou) { this.esperou = 1; this.late('curto'); } } else this.esperou = 0;
    this.x += a.d * this.vel * dt * (this.noAr ? 1.12 : 1); if (this.noAr && this.x * a.d > a.w - 0.2) this.x = a.d * (a.w - 0.2); // quem pula perto do fim cai em cima da molinha
    if (this.noAr) { this.vy -= 11.6 * dt; this.y += this.vy * dt; if (this.y <= a.y && this.vy < 0) { if (this.sobreVao()) this.despenca(); else { this.y = a.y; this.noAr = false; som.fx('passo', 0.2, 1.3); this.tenta(); } } } else if (this.sobreVao()) this.despenca();
    a.tinta.passa(this.x, a.d);
    for (const c of a.coisas) {
      if (c.tipo === 'rola' && c.o) { if (!c.o.visible && (this.x - -a.d * a.w) * a.d > 0.35) { c.o.visible = true; this.cresce(c.o, 0, 0.2); som.fx('kal', 0.12, 1.2); } if (c.o.visible) { c.x -= a.d * c.vel * dt; c.o.position.x = c.x; c.o.rotation.z += (a.d * c.vel * dt) / 0.18; if (abs(c.x) > a.w + 0.1 && (c.x - this.x) * a.d < 0) { c.o.visible = false; c.foi = true; } } }
      const dx = (c.x - this.x) * a.d; if (c.foi && c.tipo !== 'rola') continue;
      if (c.tipo !== 'vao' && !c.bateu && c.o?.visible && abs(dx) < 0.24 && this.y - a.y < 0.24) this.bate(c);
      if (dx < -0.3 && !c.foi) { c.foi = c.tipo !== 'rola' || !c.o?.visible; if (!c.bateu) { c.bateu = true; this.p.ganha(5, this.cabeca(), '#ffe27a'); } }
    }
    if (!this.noAr && (this.x - a.d * (a.w - 0.24)) * a.d > 0) this.sobe();
  }
  private sobreVao(): boolean { const c = this.andar.coisas.find((q) => q.tipo === 'vao'); return !!c && abs(this.x - c.x) < 0.24; }
  private despenca(): void { this.cai = true; this.noAr = false; this.vy = min(this.vy, 0); const c = this.andar.coisas.find((q) => q.tipo === 'vao')!; c.foi = c.bateu = true; this.errou(); this.late('triste'); }
  private nuvem(): void { for (let i = 0; i < 7; i++) this.m.solta('espuma', v3(this.x + sorteio(-0.25, 0.25), NA_TELA + this.y - this.alto - 0.1, 0.2), sorteio(0.1, 0.17), v3(sorteio(-0.5, 0.5), sorteio(0, 0.35), 0), 0.8, 0.2); }
  private bate(c: Coisa): void {
    c.bateu = true; c.foi = true; this.tonto = 0.55; this.noAr = false; this.y = this.andar.y; this.faz('sacode'); this.m.som.fx('kal', 0.3, 0.9); this.errou(); const o = c.o!, x = o.position.x, d = this.andar.d;
    this.anima(0.55, (k) => { o.position.set(x + d * k * 0.9, 0.18 + sin(k * PI) * 0.7 - k * k * 1.4, 0.05 + k * 0.9); o.rotation.z -= d * 0.3; }, () => { o.visible = false; });
  }
  private sobe(): void {
    const a = this.andar, b = this.andares[this.agora + 1], cor = CORES[a.i % 6], y = (this.agora + 1) * H, m = a.mola; a.tinta.passa(a.d * 9, a.d); this.corCidade.tudo((this.agora + 1) / this.n);
    this.voa = { t: 0, de: v3(this.x, this.y), para: v3(b ? a.d * (b.w - 0.72) : a.d * 0.55, y) }; this.faz('pula'); this.m.som.fx('boing', 0.3, 1 + this.agora * 0.03); this.anima(0.5, (k) => { m.scale.y = 1 + sin(k * PI * 3) * 0.5 * (1 - k); });
    this.acertou(this.cabeca()); this.p.letreiro(`${cor[0]}! ${cor[1]}!`, v3(0, NA_TELA + 0.95, 0.4), `#${cor[2].toString(16).padStart(6, '0')}`); if (this.feito % 5 === 0) this.late('feliz');
  }
  /* ---------- lá no alto ---------- */
  private chegou(): void {
    this.etapa = 1; this.noAr = false; this.vel = 0; this.y = this.n * H; this.preso = 1e9; this.corCidade.tudo(1); const q = this.vilao; if (q) { q.c.raiz.visible = true; } this.m.som.fx('carrilhao', 0.24, 1);
    const de = this.x; this.anima(0.7, (k) => { this.x = de + (-0.72 - de) * macio(k); this.vel = 1.1 * (1 - k); }, () => { this.vel = 0; this.dog.angulo = 1.1; this.late('chama'); });
    this.depois(1.1, () => { this.vilao?.c.falar(2.4); this.p.fala('crisinhe_alto', 'povo'); });
    this.depois(4.2, () => { this.etapa = 2; this.preso = 0.2; this.p.fala('pc_paris2'); this.montaRoda(); });
  }
  /** A roda que enche quando a criança segura (puxa o ar) e murcha quando ela solta. */
  private montaRoda(): void {
    const g = new THREE.Group(), m = (cor: number, op: number) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, depthTest: false, toneMapped: false });
    const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.86, 48), m(0xffffff, 0.25)), borda = new THREE.Mesh(new THREE.RingGeometry(0.8, 0.88, 56), m(0xffffff, 0.95)); this.miolo = new THREE.Mesh(new THREE.CircleGeometry(0.78, 48), m(0x7ad3ea, 0.9));
    [fundo, borda, this.miolo].forEach((o, i) => { o.renderOrder = 40 + i; }); this.miolo.renderOrder = 41; borda.renderOrder = 42; g.add(fundo, this.miolo, borda); g.position.set(0.42, 1.05, 1.1); this.roda_ = g; this.g.add(g); this.cresce(g, 0, 0.4); this.ar = 0; this.pintaRoda();
  }
  private pintaRoda(): void { const k = 0.3 + 0.7 * macio(this.ar); this.miolo!.scale.setScalar(k); (this.miolo!.material as THREE.MeshBasicMaterial).color.set(this.puxou ? 0x8fdc9a : 0x7ad3ea); }
  private respira(dt: number): void {
    if (!this.roda_) return; const som = this.m.som;
    if (this.segura && !this.puxou) { if (this.ar < 0.02) som.fx('inspira', 0.3, 1); this.ar = min(1, this.ar + dt / 2.1); this.parada = 0; if (this.ar >= 1) { this.puxou = true; som.sino(659); this.p.letreiro('Solte!', v3(0.42, 1.95, 1.1), '#ffffff'); } }
    else if (!this.segura && this.ar > 0) { if (this.cheio !== 1) { this.cheio = 1; som.fx('expira', 0.3, 1); } this.ar = max(0, this.ar - dt / (this.puxou ? 2 : 0.7)); if (this.ar <= 0) { this.cheio = 0; if (this.puxou) { this.puxou = false; this.calmou(); } } }
    const q = vilao; if (q) q.respiro = this.ar; this.pintaRoda();
  }
  private calmou(): void {
    const q = vilao, ultima = this.feito + 1 >= this.total; if (q) { const falta = this.total - this.feito - 1; q.careta = falta > 1 ? 'medo' : ''; q.humor = falta > 1 ? 'triste' : falta ? 'normal' : 'feliz'; }
    if (!ultima) { this.acertou(v3(0.5, NA_TELA + 1, 0)); return; }
    // perdeu o medo: entrega a luz, e ela voa para a coroa
    this.preso = 1e9; this.some(this.roda_!, 0, 0.3); this.roda_ = null; q?.falar(1.8); this.p.fala('crisinhe_calma', 'povo'); void q?.faz('acena');
    const g = this.gema!; this.depois(1.7, () => { const de = g.position.clone(); this.m.som.fx('estrelas', 0.24, 1); this.anima(1.1, (k) => { const c = this.torre.worldToLocal(this.cabeca()); g.position.lerpVectors(de, c, macio(k)); g.position.y += sin(k * PI) * 0.35; g.scale.setScalar(1 - 0.72 * k * k); }, () => { g.visible = false; this.faz('gira'); this.late('feliz'); this.acertou(this.cabeca(), 20); }); });
  }
  gesto(): Gesto | null {
    if (this.etapa === 2) return this.segura || this.puxou ? null : { de: v3(0.42, 1.05, 1.1) };
    if (this.etapa || this.noAr || this.voa || this.tonto > 0 || this.cai) return null; const a = this.andar, c = a.coisas.find((q) => !q.foi && !q.bateu && (q.tipo !== 'rola' || q.o?.visible) && (q.x - this.x) * a.d > 0);
    if (!c) return null; const d = (c.x - this.x) * a.d, v = this.vel * 1.12 + c.vel, ja = c.tipo === 'rola' ? d < 0.26 + v * 0.3 : d < 0.52; return ja ? { de: v3(this.x, NA_TELA + 0.3, 0) } : null;
  }
  protected roda(dt: number): void {
    const t = this.t; this.nave.passo(dt);
    if (this.etapa === 0 && this.preso <= 0) this.corre(dt); else if (this.etapa === 2) this.respira(dt);
    this.arruma(1 - Math.exp(-dt * 4.2)); if (!this.etapa) { this.dog.angulo = this.andar.d * 1.32; this.jeito = 'pe'; }
    for (const a of this.andares) a.g.visible = abs(a.y - this.alto) < H * 3.4;
    // ela vai do lado, pilotando a nave do Leleco
    const s = this.nave.g.scale.x, x = -1.12 + sin(t * 0.7) * 0.07, y = (this.etapa === 2 ? -0.35 : 0.12) + sin(t * 1.3) * 0.05 - (1 - macio(min(1, t / 1.2))) * 2.4; this.nave.g.position.set(x, this.nave.g.position.y + (y - this.nave.g.position.y) * (t < 1.3 ? 1 : 1 - Math.exp(-dt * 3)), 1);
    const c = this.ela; c.p.set(x, (c.chao = this.nave.g.position.y + CABINE * s + 0.02), 1); c.angulo = 0.25; this.p.olhar.set(0.35, 0.55);
    if (this.gema?.visible && this.etapa < 2) this.gema.position.y = this.n * H + 1.55 + sin(t * 2) * 0.05;
    this.vilao?.passo(dt);
  }
  override acaba(): void { super.acaba(); this.nave.dispose(); this.vilao?.larga(); if (vilao) { vilao.raiz.removeFromParent(); vilao.respiro = 0; vilao.careta = ''; vilao.humor = 'normal'; } }
}
export const paris: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'jogo', ceu: () => ceuPintado(['#fbe3c9', '#f8d6cf', '#dfe0ec', '#aed8f0', '#7fbfe8']), nevoa: [0xe9dfe4, 16, 46], prepara: async () => { vilao = await buscaGente('crisinhe'); }, cria: (p) => new Paris(p), antes, depois };
