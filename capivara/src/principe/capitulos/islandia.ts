/** Capítulo 7, Islândia: o trenó desce a neve e o Príncipe corre na frente. O dedo guia, pega as faíscas quentinhas e depois esfrega o gelo até derreter. No fim, quem está congelado é o próprio Crisinhe, e o que esquenta ele é o cobertor dividido. */
import * as THREE from 'three';
import { economia, Obra } from '../../festas/obra';
import { buscaGente, comoBicho, type Pessoa } from '../../gente/ator';
import { Ator } from '../../jogos/ator';
import { macio, mistura, sorteio, um, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { boneco } from '../../mundos/neve';
import { ceuPintado } from '../../sonhos/base';
import type { LuluAtor } from '../ator';
import { RodadaDele } from '../jogos/base';
import type { Roteiro } from './roteiros';
import { antes, depois } from './islandia-cena';
import { altura, aurora, bolaDeNeve, brilho, curva, dobrado, faisca, flocos, geiser, Gelo, inclina, joiaVerde, ladeira, lados, manta, Marcas, montanhas, naveFria, papagaio, PED, pedregulho, PERFIL, PISTA, pista, poca, rampa, treno, VOLTA } from './islandia-pecas';

const { PI, sin, abs, min, max, sign, exp, floor } = Math;
const clampa = THREE.MathUtils.clamp;
/** Onde ela senta, quanto ele corre na frente, a que distância o trenó para do gelo e até onde a pista já nasce pronta. */
const BANCO = 0.06, FRENTE = 1.2, PARA = 1.55, VE = 19, FAIXAS = [-0.85, 0, 0.85], ENCOSTA = 0.74;
type Tipo = 'pedra' | 'boneco' | 'bola' | 'poca';
interface Coisa { tipo: Tipo; o: THREE.Object3D; x: number; s: number; r: number; anda: number; foi: boolean; bateu: number }
interface Fagulha { x: number; s: number; h: number; foi: boolean; some: number }
type Preso = 'papagaio' | 'ovelha' | 'coelho' | 'crisinhe';
interface Parada { s: number; quem: Preso; gelo: Gelo; partes: number; lado: -1 | 1; gei: ReturnType<typeof geiser> | null; alto: number }

let vilao: Pessoa | null = null;

export class Islandia extends RodadaDele {
  private readonly mundo = new THREE.Group(); private readonly treno = treno(); private readonly dobra = dobrado(); private readonly luz = brilho(0xffa64a, 0.5, 0.5); private readonly neve = flocos(economia.leve ? 40 : 80, [6, 5.4, 9], v3(0, 1.9, -1.6)); private readonly marcas = new Marcas();
  private readonly fundo = new THREE.Group(); private readonly luzes = aurora(); private readonly pedacos = new Map<number, THREE.Object3D>(); private readonly moldes: THREE.Group[] = [];
  private readonly tipos: Record<Tipo, THREE.Object3D>; private coisas: Coisa[] = []; private rampas: { s: number; o: THREE.Object3D }[] = [];
  private fogo: Fagulha[] = []; private readonly fogos: THREE.InstancedMesh[] = []; private readonly halo: THREE.InstancedMesh; private readonly q = new THREE.Object3D();
  private readonly cota: number[]; private readonly quem: Preso[]; private pegou = 0; /** Em que parada ela está indo. */ etapa = 0;
  private nasce = 9; private trecho = 0; private antes_ = -1; private readonly ave = papagaio(); private readonly cri: Ator | null; private nave: THREE.Group | null = null; private readonly capa = manta(); private readonly joia = joiaVerde();
  /** Quanto já desceu, onde está de lado e para onde o dedo mandou. */
  dist = 0; x = 0; alvo = 0; vel = 0; private vira = 0; private tonto = 0; private roda_ = 0; private cam = 0; private alta = 0; private dogX = 0; private dogS = FRENTE; private pulou = false; private risco = 0; private pata = 0; private zoom = 0; private forca = 0.5; private brr = 0;
  fase: 'desce' | 'gelo' | 'manta' | 'cena' | 'fim' = 'desce';
  parada_: Parada | null = null; private velhas: Parada[] = []; private dedoEm: [number, number] | null = null; private pega = false;

  constructor(p: Palco) {
    super(p, [0, BANCO, PI], [0, -FRENTE, PI], 0.5, [['ovelha', 9, 0, 0, 0.44], ['coelho', 9, 0, 0, 0.44]], 0.46);
    const nv = p.nivel; this.quem = nv ? ['papagaio', 'ovelha', 'coelho', 'crisinhe'] : ['papagaio', 'ovelha', 'crisinhe']; this.cota = this.quem.map((_, i) => [15, 17, 20][nv] + i * 2); this.total = this.cota.reduce((a, b) => a + b, 0) + this.quem.length * 4 + 1; this.tolera = [3, 8]; p.meta(0, this.total); this.ajudaEm = [3.5, 7, 12][nv];
    for (let i = 0; i < VOLTA; i++) { const g = lados(i); g.traverse((o) => { o.castShadow = false; }); g.add(pista(i)); this.moldes.push(g); }
    this.tipos = { pedra: pedregulho(), boneco: (() => { const o = new Obra(); boneco(o); const g = new THREE.Group(), b = o.fecha(); b.scale.setScalar(0.42); g.add(b); return g; })(), bola: bolaDeNeve(), poca: poca() };
    const f = faisca(), n = 44; f.updateMatrixWorld(true); f.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const i = new THREE.InstancedMesh(m.geometry, m.material, n); i.frustumCulled = false; this.fogos.push(i); } });
    this.halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: this.luz.material.map, color: 0xff9a3c, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), n); this.halo.frustumCulled = false;
    this.g.add(this.mundo, this.treno, this.fundo, this.neve.o); this.mundo.add(this.marcas.o, this.halo, ...this.fogos, this.ave.g); this.ave.g.visible = false; this.dobra.position.set(0, 0.22, 0.46); this.treno.add(this.dobra, this.luz); this.luz.position.set(0, 0.48, -0.65);
    const mt = montanhas(); mt.scale.set(1.25, 0.72, 1.25); mt.position.set(0, -1.6, -40); mt.renderOrder = -1; this.luzes.o.position.set(0, 12.4, -54); this.luzes.o.scale.setScalar(1.65); this.fundo.add(this.luzes.o, mt);
    this.turma.forEach((a) => { a.c.raiz.visible = false; }); if (vilao) { vilao.poe('luva', true); vilao.humor = 'triste'; vilao.careta = 'medo'; this.g.add(vilao.raiz); vilao.raiz.visible = false; this.cri = new Ator(comoBicho(vilao), 0.5); } else this.cri = null;
    this.capa.visible = this.joia.visible = false; this.g.add(this.capa, this.joia); this.monta_(); this.semeia(); this.arruma(0); p.fala('pc_islandia1');
  }
  vista() {
    const k = macio(this.zoom), deitada = this.m.medida.l > this.m.medida.a, ult = this.parada_?.quem === 'crisinhe', q = (a: number, b: number): number => a + (b - a) * k;
    return { alvo: v3(0, q(deitada ? 1.02 : 1.3, ult ? 0.95 : 0.74), q(-2, -1.3)), l: q(3.2, ult ? 2.9 : 2.5), a: q(deitada ? 5.3 : 5.4, ult ? 4.1 : 3.7), de: v3(0, q(0.25, 0.36), 1) };
  }

  /* ---------- a pista nasce na frente ---------- */
  private naPista<T extends THREE.Object3D>(o: T, x: number, s: number, h = 0): T { o.position.set(curva(s) + x, altura(s) + h, -s); return o; }
  private noMundo(x: number, s: number, h = 0): THREE.Vector3 { return v3(curva(s) + x - this.cam, altura(s) + h - this.alta, this.dist - s); }
  private monta_(): void {
    const a = floor((this.dist - 5) / PED), b = floor((this.dist + (economia.leve ? 24 : 30)) / PED); for (const [n, o] of this.pedacos) if (n < a) { o.removeFromParent(); this.pedacos.delete(n); }
    for (let n = a; n <= b; n++) if (!this.pedacos.has(n)) { const o = this.moldes[((n % VOLTA) + VOLTA) % VOLTA].clone(); o.position.z = -n * PED; this.mundo.add(o); this.pedacos.set(n, o); }
  }
  private poeCoisa(tipo: Tipo, x: number, s: number, anda = 0): void { const o = this.tipos[tipo].clone(); if (tipo === 'pedra') o.rotation.y = s * 2.3; if (tipo === 'boneco') o.rotation.y = -x * 0.3; this.mundo.add(this.naPista(o, x, s, tipo === 'bola' ? 0.28 : tipo === 'poca' ? 0.01 : 0)); this.coisas.push({ tipo, o, x, s, r: { pedra: 0.32, boneco: 0.27, bola: 0.28, poca: 0.34 }[tipo], anda, foi: false, bateu: -9 }); }
  private poeFogo(x: number, s: number, h = 0.3): void { this.fogo.push({ x, s, h, foi: false, some: 0 }); }
  /** Os trechos da descida: uma fila de faíscas e o que atrapalha ao lado. Nunca o mesmo trecho duas vezes seguidas. */
  private semeia(): void {
    while (!this.parada_ && this.nasce < this.dist + VE) {
      const nv = this.nivel, s = this.nasce, n = this.trecho++; if (n % 5 === 3) { this.salto(s + 0.6); this.nasce += 7.6; continue; }
      const t = um([0, 1, 2, 3].filter((q) => q !== this.antes_ && (q !== 3 || nv > 0 || n > 4))); this.antes_ = t; const [a, b, c] = mistura(FAIXAS), passo = 0.62;
      if (t === 0) { for (let i = 0; i < 5; i++) this.poeFogo(a, s + 1 + i * passo); this.poeCoisa(n % 2 ? 'boneco' : 'pedra', b, s + 2.2); if (nv) this.poeCoisa('pedra', c, s + 3.1 + nv * 0.2); this.nasce += 5.6 - nv * 0.35; }
      else if (t === 1) { const l = um([-1, 1]); for (let i = 0; i < 6; i++) this.poeFogo(l * 0.85 * Math.cos((i / 5) * PI), s + 0.7 + i * passo); this.poeCoisa('pedra', -l * 0.9, s + 0.9); this.poeCoisa('boneco', l * 0.9, s + 3.9); this.nasce += 6 - nv * 0.3; }
      else if (t === 2) { this.poeCoisa('poca', a, s + 2); for (let i = 0; i < 4; i++) this.poeFogo(b, s + 0.9 + i * passo); if (nv > 1) this.poeCoisa('boneco', c, s + 2.4); this.nasce += 5 - nv * 0.3; }
      else { this.poeCoisa('bola', 0, s + 2.4, [0.8, 1, 1.25][nv]); for (let i = 0; i < 3; i++) this.poeFogo(-0.85, s + 0.6 + i * passo); for (let i = 0; i < 3; i++) this.poeFogo(0.85, s + 3 + i * passo); this.nasce += 6; }
    }
  }
  private salto(s: number): void { const o = this.naPista(rampa(s), 0, s); this.mundo.add(o); this.rampas.push({ s, o }); for (let i = 0; i < 5; i++) { const q = s + 0.75 + i * 0.42; this.poeFogo(0, q, max(0.3, this.voo(q) + 0.42)); } }
  /** A altura de quem passa na rampa: sobe por ela, voa e cai. Depende só do lugar, então ninguém se desencontra. */
  private voo(s: number): number {
    for (const r of this.rampas) { const d = s - r.s; if (d < -0.75 || d > 3.2) continue; if (d < 0.55) { const P = PERFIL; for (let i = 0; i < 3; i++) if (d <= P[i + 1][0]) return P[i][1] + ((P[i + 1][1] - P[i][1]) * (d - P[i][0])) / (P[i + 1][0] - P[i][0]); } const u = (d - 0.55) / 3.4; return max(0, 0.33 + 2 * u - 3.4 * u * u); } return 0;
  }

  /* ---------- quem está no gelo ---------- */
  private prepara(): void {
    const quem = this.quem[this.etapa], s = this.dist + VE - 2, ult = quem === 'crisinhe', lado = this.etapa % 2 ? 1 : -1, alto = { papagaio: 0.76, ovelha: 0.78, coelho: 0.86, crisinhe: 0.94 }[quem], gelo = new Gelo(ult ? 0.36 : 0.44, 0.94); gelo.o.scale.setScalar(alto); this.mundo.add(this.naPista(gelo.o, 0, s));
    for (const c of this.coisas) if (c.s > s - 4.5) { c.foi = true; c.o.removeFromParent(); } this.coisas = this.coisas.filter((c) => !c.foi || c.o.parent); this.fogo = this.fogo.filter((f) => f.s < s - 3.5); for (const r of this.rampas) if (r.s > s - 6.5) r.o.removeFromParent(); this.rampas = this.rampas.filter((r) => r.o.parent);
    let gei: Parada['gei'] = null; if (!ult) { gei = geiser(); this.mundo.add(this.naPista(gei.g, -lado * (PISTA + 0.42), s + 2.6, 0.04)); } else { this.nave = naveFria(); this.nave.rotation.y = 0.3; this.mundo.add(this.naPista(this.nave, 0.15, s + 2.1, -0.04)); }
    if (quem === 'papagaio') { this.ave.g.visible = true; this.ave.g.rotation.set(0, 0, 0); this.ave.g.scale.setScalar(1.25); this.naPista(this.ave.g, 0, s); }
    const a = this.atorDe(quem); if (a) { a.c.raiz.visible = true; a.angulo = 0; if (a !== this.cri) a.c.humor = 'triste'; } this.parada_ = { s, quem, gelo, partes: 0, lado: lado as -1 | 1, gei, alto };
  }
  private atorDe(q: Preso): Ator | null { return q === 'ovelha' ? this.turma[0] : q === 'coelho' ? this.turma[1] : q === 'crisinhe' ? this.cri : null; }
  private chegou(): void {
    const ult = this.parada_!.quem === 'crisinhe'; this.fase = 'gelo'; this.vel = 0; this.preso = 0.35; this.parada = 0.4; this.m.som.fx('pouso', 0.16, 0.9); this.jeito = 'senta'; if (ult) { this.p.fala('pc_islandia3'); this.late('chama'); } else if (!this.etapa) this.p.fala('pc_islandia2'); else this.late('chama');
  }
  /** O dedo esfrega: o que está perto dele vai derretendo. */
  private esfrega(x: number, y: number, quanto: number): void {
    const P = this.parada_; if (!P || this.fase !== 'gelo') return; const g = P.gelo, v = v3(), raio = 50 * max(1, min(1.6, this.m.medida.l / 390)); let pingou = 0;
    for (let i = 0; i < g.n; i++) { if (g.vida[i] <= 0) continue; const [a, b] = this.p.tela(g.onde(i, v)), d = Math.hypot(a - x, b - y); if (d > raio) continue; const antes_ = g.vida[i]; g.vida[i] -= quanto * (1.15 - (d / raio) * 0.6); if (pingou < 2 && (floor(antes_ * 3) !== floor(g.vida[i] * 3) || g.vida[i] <= 0)) { pingou++; this.m.solta('agua', v.clone(), sorteio(0.025, 0.05), v3(sorteio(-0.5, 0.5), sorteio(0.2, 0.8), sorteio(0.1, 0.5)), 0.6, 3.2); } }
    if (!pingou && quanto < 0.2) { g.arruma(); return; } g.arruma(); this.parada = 0; if (this.t - this.som_ > 0.16) { this.som_ = this.t; this.m.som.fx(um(['agua1', 'agua2', 'bolha']), 0.11, sorteio(1.2, 1.5)); }
    while (this.fase === 'gelo' && P.partes < 4 && 1 - g.resta >= (P.partes + 1) * 0.225) { P.partes++; this.acertou(this.noMundo(0, P.s, P.alto * 0.9), 6); this.m.som.fx('tique', 0.2, 0.9 + P.partes * 0.12); if (P.partes === 4) this.solto(P); }
  }
  private som_ = 0;
  /** Derreteu tudo: o amigo sai pulando, e o gêiser volta a esguichar água quente. */
  private solto(P: Parada): void {
    this.fase = 'cena'; this.preso = 1e9; const g = P.gelo, de = [...g.vida], onde = this.noMundo(0, P.s, 0.4); this.anima(0.35, (k) => { for (let i = 0; i < g.n; i++) g.vida[i] = de[i] * (1 - k); g.arruma(); }, () => { g.o.removeFromParent(); g.o.geometry.dispose(); });
    for (let i = 0; i < 14; i++) this.m.solta('agua', onde.clone(), sorteio(0.03, 0.06), v3(sorteio(-1.1, 1.1), sorteio(0.5, 1.7), sorteio(-0.3, 0.7)), 0.8, 3.4); this.m.som.fx('agua3', 0.2, 1.2); this.late('feliz'); this.jeito = 'pe';
    if (P.quem === 'crisinhe') { this.depois(0.4, () => { this.p.letreiro('Brrr!', this.noMundo(0, P.s, 1.15), '#d9efff'); this.brr = 1; if (vilao) { vilao.careta = 'medo'; vilao.falar(2.6); } this.p.fala('crisinhe_brr', 'povo'); }); this.depois(3.3, () => { this.p.fala('pc_islandia4'); this.pegaManta(); }); return; }
    const a = this.atorDe(P.quem); if (a) { a.c.humor = 'feliz'; a.c.agir('comemora'); } this.p.letreiro(um(['Ufa! Que quentinho!', 'Obrigado!', 'Que alívio!']), this.noMundo(0, P.s, P.alto + 0.35), '#fff3d8'); this.ela.c.agir('palmas'); this.m.coracoes(3);
    this.depois(0.75, () => this.anima(1.15, (k) => this.sai(P, macio(k)), () => this.segue()));
    if (P.gei) { const e = P.gei; this.depois(0.5, () => { const y = e.tampa.position.y; this.m.som.fx('sopro2', 0.16, 0.8); this.anima(0.5, (k) => { e.tampa.position.y = y + k * 1.6 - k * k * 0.5; e.tampa.rotation.z = k * 3; e.tampa.scale.setScalar(max(0.001, 1 - k)); }, () => { e.tampa.visible = false; }); e.agua.visible = true; this.anima(0.6, (k) => e.agua.scale.set(0.8 + 0.2 * k, max(0.01, macio(k)), 0.8 + 0.2 * k)); }); }
  }
  /** Pula para fora da pista, para o trenó passar. */
  private sai(P: Parada, k: number): void {
    const x = P.lado * (PISTA + 0.45) * k, h = abs(sin(k * PI * 2)) * 0.28 + 0.06 * k, a = this.atorDe(P.quem); this.lugar = [x, h]; if (P.quem === 'papagaio') { this.naPista(this.ave.g, x, P.s, h); this.ave.g.rotation.y = P.lado * sin(k * PI) * 1.2; this.ave.asas.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.22 + abs(sin(k * 26)) * 1.3 * (1 - k)); }); } else if (a) a.angulo = P.lado * sin(k * PI) * 1.2;
  }
  private lugar: [number, number] = [0, 0];
  private segue(): void { const P = this.parada_!; this.velhas.push(P); this.velho = { P, x: this.lugar[0] }; this.etapa++; this.pegou = 0; this.parada_ = null; this.lugar = [0, 0]; this.nasce = P.s + 4.5; this.trecho = this.etapa; this.fase = 'desce'; this.preso = 0; this.parada = 0; this.semeia(); this.m.som.fx('sopro2', 0.1, 1.2); }
  private velho: { P: Parada; x: number } | null = null;

  /* ---------- o cobertor ---------- */
  private pegaManta(): void {
    const o = this.dobra, de = this.treno.localToWorld(o.position.clone()); o.removeFromParent(); this.g.add(o); o.position.copy(de); const ate = this.ondeManta(); this.m.som.fx('pano1', 0.24, 1); this.anima(0.6, (k) => { o.position.lerpVectors(de, ate, macio(k)); o.position.y += sin(k * PI) * 0.3; o.scale.setScalar(1 + 0.35 * k); }, () => { this.fase = 'manta'; this.preso = 0; this.parada = this.ajudaEm * 0.4; });
  }
  /** Do lado do trenó, à mostra, sem cobrir ninguém. */
  private ondeManta(): THREE.Vector3 { return v3(this.treno.position.x + this.parada_!.lado * 0.62, 0.36, 0.55); }
  private enrola(): void {
    if (this.fase !== 'manta') return; const P = this.parada_!, o = this.dobra, de = o.position.clone(), para = this.noMundo(0, P.s, 0.75), som = this.m.som; this.fase = 'cena'; this.pega = false; this.preso = 1e9; som.fx('pano2', 0.3, 0.9);
    this.anima(0.4, (k) => { o.position.lerpVectors(de, para, macio(k)); o.position.y += sin(k * PI) * 0.25; o.rotation.y = k * 3; o.scale.setScalar(1.35 * (1 - 0.7 * k * k)); }, () => { o.visible = false; this.capa.visible = true; this.brr = 0; som.fx('mole1', 0.24, 0.9); this.m.coracoes(6); this.anima(0.5, (k) => { this.capaT = macio(k); }, () => { this.capaT = 1; }); if (vilao) { vilao.careta = ''; vilao.humor = 'feliz'; } this.late('feliz'); this.ela.c.agir('palmas'); });
    // quem foi cuidado também quer cuidar: ele mesmo devolve a luz da joia
    this.depois(1.7, () => { const j = this.joia, a = this.noMundo(0.05, P.s, 0.42); a.z += 0.3; if (vilao) void vilao.faz('mostra'); j.visible = true; j.position.copy(a); this.cresce(j, 0, 0.5, 0.95); som.fx('estrelas', 0.24, 1.05); this.p.fala('crisinhe_paz', 'povo'); if (vilao) vilao.falar(2.4); this.depois(2.3, () => { const d = j.position.clone(); this.anima(1.2, (k) => { j.position.lerpVectors(d, this.cabeca(), macio(k)); j.position.y += sin(k * PI) * 0.5; j.scale.setScalar(0.95 * (1 - 0.72 * k * k)); }, () => { j.visible = false; this.faz('pula'); this.fase = 'fim'; this.acertou(this.cabeca(), 20); }); }); });
  }
  private capaT = 0;

  /* ---------- o dedo ---------- */
  protected toca = (tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void => {
    if (this.fase === 'desce') { if (tipo === 'sobe') return; const [a] = this.p.tela(v3(0, 0.2, 0)), [b] = this.p.tela(v3(1, 0.2, 0)); this.alvo = clampa((d.x - a) / max(1, b - a) + this.cam - curva(this.dist), -PISTA, PISTA); this.parada = 0; return; }
    if (this.fase === 'gelo') { if (tipo === 'sobe') { this.dedoEm = null; return; } const antes_ = this.dedoEm, l = antes_ ? Math.hypot(d.x - antes_[0], d.y - antes_[1]) : 0; if (tipo === 'desce') this.esfrega(d.x, d.y, 0.34); else if (antes_) { const n = min(6, Math.ceil(l / 22)); for (let i = 1; i <= n; i++) this.esfrega(antes_[0] + ((d.x - antes_[0]) * i) / n, antes_[1] + ((d.y - antes_[1]) * i) / n, min(0.3, l / n / 105)); } this.dedoEm = [d.x, d.y]; return; }
    if (this.fase === 'manta') { const o = this.dobra, P = this.parada_!, [cx, cy] = this.p.tela(this.noMundo(0, P.s, 0.5)), noCri = Math.hypot(d.x - cx, d.y - cy) < 78 * max(1, min(1.6, this.m.medida.l / 390)); if (tipo === 'desce') { const [a, b] = this.p.tela(o.position); if (Math.hypot(d.x - a, d.y - b) < 90) { this.pega = true; this.m.som.fx('pano1', 0.2, 1.1); } else if (noCri) this.enrola(); return; } if (!this.pega) return; if (noCri) { this.enrola(); return; } if (tipo === 'anda') { o.position.copy(this.junto(d, o.position)); return; } this.pega = false; this.leva(o, this.ondeManta(), 0.4, 0.15); }
  };
  gesto(): Gesto | null {
    if (this.fase === 'desce') { const f = this.fogo.find((q) => !q.foi && q.s > this.dist + 1.2); if (this.parada_ || !f) return null; const de = this.noMundo(this.x, this.dist, 0.3); return { de, ate: de.clone().add(v3(clampa((f.x - this.x) * 1.2 || 0.5, -0.9, 0.9), 0, 0)) }; }
    const P = this.parada_; if (!P) return null; if (this.fase === 'gelo') { const v = v3(), g = P.gelo; let y = P.alto * 0.5; for (let i = g.n - 1; i >= 0; i--) if (g.vida[i] > 0.2) { y = g.onde(i, v).y; break; } const c = this.noMundo(0, P.s); return { de: v3(c.x - 0.32, y, c.z + 0.3), ate: v3(c.x + 0.34, y, c.z + 0.3) }; }
    return this.fase === 'manta' ? { de: this.dobra.position.clone(), ate: this.noMundo(0, P.s, 0.5) } : null;
  }
  /** O jeito certo de guiar: a faísca mais perto, sem bater em nada. */
  piloto(): void {
    if (this.fase === 'manta') { this.enrola(); return; } if (this.fase === 'gelo') { if (this.preso > 0) return; const g = this.parada_!.gelo, i = g.vida.findIndex((q) => q > 0); if (i >= 0) { const [a, b] = this.p.tela(g.onde(i, v3())); this.esfrega(a, b, 0.25); } return; }
    if (this.fase !== 'desce' || this.parada_) return; const f = this.fogo.find((q) => !q.foi && q.s > this.dist - 0.1 && q.s < this.dist + 5), vem = this.coisas.filter((c) => c.tipo !== 'poca' && !c.foi && c.s - this.dist > -0.9 && c.s - this.dist < 2.8); let [melhor, nota] = [this.x, -1e9];
    for (let i = -11; i <= 11; i++) { const x = i * 0.1, folga = vem.length ? min(...vem.map((c) => abs(c.x - x) - c.r - 0.33)) : 1, n = min(folga, 0.12) * 40 - abs(x - (f?.x ?? 0)) - abs(x - this.x) * 0.1; if (n > nota) { nota = n; melhor = x; } } this.alvo = melhor;
  }

  /* ---------- descendo ---------- */
  private desce(dt: number): void {
    const v = [2.9, 3.5, 4.1][this.nivel] * (1 + this.p.fase * 0.012) * (1 - ladeira(this.dist) * 1.1), P = this.parada_; let quer = v; if (P) { const falta = P.s - PARA - this.dist; quer = min(v, max(0.1, falta * 1.5)); if (falta < 5) this.alvo += (-ENCOSTA * P.lado - this.alvo) * (1 - exp(-dt * 3)); if (falta < 0.04) { this.chegou(); return; } }
    if (this.tonto > 0) { this.tonto -= dt; quer = this.tonto > 0.4 ? -0.5 : 0.4; } this.vel += (quer - this.vel) * (1 - exp(-dt * (this.tonto > 0 ? 9 : quer < this.vel ? 6 : 1.9))); this.dist += this.vel * dt;
    const lim = PISTA - 0.36, x0 = this.x; this.x += clampa((clampa(this.alvo, -lim, lim) - this.x) * (1 - exp(-dt * 7)), -3.6 * dt, 3.6 * dt); this.vira += ((this.x - x0) / max(dt, 1e-3) - this.vira) * (1 - exp(-dt * 8));
    const voa = this.voo(this.dist) > 0.34; if (voa && !this.pulou) { this.pulou = true; this.m.som.fx('vupt2', 0.16, 1.1); this.p.letreiro('Uhuu!', this.noMundo(this.x, this.dist, 1.5), '#fff3d8'); this.ela.c.agir('comemora'); } else if (this.pulou && !this.voo(this.dist)) { this.pulou = false; this.m.som.fx('pouso', 0.24, 0.8); this.poeira(10); }
    this.esbarra(); this.cata(); if (!this.parada_) { if (this.pegou >= this.cota[this.etapa]) this.prepara(); else this.semeia(); } this.risca();
  }
  private poeira(n: number, x = this.x, s = this.dist): void { const o = this.noMundo(x, s, 0.1); for (let i = 0; i < n; i++) this.m.solta('espuma', o.clone().add(v3(sorteio(-0.3, 0.3), 0, sorteio(-0.2, 0.5))), sorteio(0.03, 0.07), v3(sorteio(-1, 1), sorteio(0.4, 1.3), sorteio(-0.2, 0.9)), 0.6, 2.8); }
  private cata(): void {
    const h = this.voo(this.dist); for (const f of this.fogo) { if (f.foi || f.s - this.dist > 0.75 || f.s - this.dist < -0.5 || abs(f.x - this.x) > 0.5 || f.h - h > 0.75) continue; f.foi = true; this.m.som.fx('pop1', 0.14, 1.1 + (this.pegou % 5) * 0.08); this.calor = 1; const onde = this.noMundo(f.x, f.s, f.h + 0.2); if (this.pegou < this.cota[this.etapa]) { this.pegou++; this.acertou(onde, 2); } else this.p.ganha(2, onde, '#ffe27a'); }
  }
  private calor = 0;
  private esbarra(): void {
    if (this.voo(this.dist) > 0.2) return; for (const c of this.coisas) {
      if (c.foi) continue; const ds = c.s - this.dist, dx = c.x - this.x; if (abs(ds) > 0.95 + c.r * 0.4) continue; const larg = 0.29 * (1 - (abs(ds) / 1.25) ** 3), falta = c.r + larg - abs(dx); if (falta < 0) continue;
      if (c.tipo === 'poca') { if (abs(ds) > 0.3) continue; c.foi = true; this.p.letreiro('Uiii!', this.noMundo(this.x, this.dist, 1.5), '#d9efff'); this.m.som.fx('vupt3', 0.16, 1.2); this.anima(1, (k) => { this.roda_ = macio(k) * PI * 2; }, () => { this.roda_ = 0; }); continue; }
      const novo = this.t - c.bateu > 2; if (novo) { c.bateu = this.t; this.tonto = 0.8; this.vel = -0.7; this.errou(); this.poeira(12, c.x, c.s); }
      // na pedra ele bate, volta um pouco e escorrega para o lado livre; a neve fofa se desmancha
      if (c.tipo === 'pedra') { const livre = (q: number): boolean => abs(c.x + q * (c.r + 0.36)) < 1.14, l = livre(dx >= 0 ? -1 : 1) ? (dx >= 0 ? -1 : 1) : dx >= 0 ? 1 : -1; if (sign(this.alvo - c.x) !== l || abs(this.alvo - c.x) < c.r + 0.34) this.alvo = c.x + l * (c.r + 0.42); if (novo) this.m.som.fx('toc', 0.28, 0.7); this.x += l * min(falta, 0.04); if (ds > 0.3) this.dist = min(this.dist, c.s - 0.8); }
      else { c.foi = true; this.p.letreiro('Puf!', this.noMundo(c.x, c.s, 0.9), '#ffffff'); this.m.som.fx('plof', 0.24, 1.1); this.some(c.o, 0, 0.18); } return;
    }
  }
  /** O risco dos esquis e as patinhas na neve. */
  private risca(): void {
    const no = (x: number, s: number, l: number, c: number): void => this.marcas.poe(curva(s) + x, altura(s) + 0.008, -s, -Math.atan(inclina(s)), l, c, ladeira(s)); while (this.risco < this.dist) { this.risco += 0.2; if (this.voo(this.risco - 0.5) > 0) continue; for (const l of [1, -1]) no(this.x + l * 0.26, this.risco - 0.5, 0.055, 0.22); }
    while (this.pata < this.dist) { this.pata += 0.17; const s = this.pata + this.dogS; if (this.voo(s) > 0) continue; this.lado_ = -this.lado_; no(this.dogX + this.lado_ * 0.055, s, 0.06, 0.075); }
  }
  private lado_ = 1; private ladoDog = 1;

  /* ---------- quadro a quadro ---------- */
  private arruma(dt: number): void {
    const t = this.t, puxa = (k: number): number => (dt ? 1 - exp(-dt * k) : 1), meio = curva(this.dist), h = this.voo(this.dist); this.cam += (meio + this.x * 0.42 - this.cam) * puxa(5); this.alta += (altura(this.dist) + h * 0.3 - this.alta) * puxa(6); this.mundo.position.set(-this.cam, -this.alta, this.dist); this.fundo.position.x = -this.cam * 0.25; this.mundo.updateMatrixWorld(true);
    const o = this.treno, lad = ladeira(this.dist), ar = this.voo(this.dist + 0.2) - this.voo(this.dist - 0.2); o.position.set(meio + this.x - this.cam, altura(this.dist) + h - this.alta + sin(t * 17) * 0.003 * min(1, this.vel), 0); o.rotation.set(clampa(lad + ar * 1.1, -0.42, 0.42), -Math.atan(inclina(this.dist)) - clampa(this.vira * 0.13, -0.4, 0.4) + this.roda_, clampa(-this.vira * 0.05, -0.14, 0.14), 'YXZ'); o.updateMatrixWorld(true);
    const w = o.localToWorld(v3(0, 0.245, BANCO)), olha = this.fase === 'desce' ? 0 : 1; this.ela.chao = w.y; this.ela.p.copy(w); this.ela.angulo = PI + o.rotation.y - 0.5 * olha * (this.parada_?.lado ?? 0); const g = this.fase === 'desce' && !h ? 1 : 0; this.alcance += (0.5 * g - this.alcance) * puxa(6); this.bracoE += (0.5 * g - this.bracoE) * puxa(6);
    this.calor = max(0, this.calor - dt * 2.5); this.luz.scale.setScalar(0.45 + 0.5 * min(1, this.pegou / (this.cota[this.etapa] || 1)) + this.calor * 0.3 + sin(t * 9) * 0.02);
    // ele corre na frente e mostra o caminho, sem encostar em nada; quando o trenó para, senta do lado para olhar
    const para = this.fase !== 'desce', perto = this.parada_ && this.parada_.s - PARA - this.dist < 2.2; if (this.x * this.ladoDog > 0.42) this.ladoDog = this.ladoDog > 0 ? -1 : 1; const L = this.parada_?.lado ?? 1; let x = para || perto ? L * 0.66 : clampa(this.x + this.ladoDog * 0.66, -1.24, 1.24); const sx = para || perto ? 0.42 : FRENTE; if (!para && !perto) for (const c of this.coisas) { const ds = c.s - this.dist - this.dogS; if (c.tipo === 'poca' || ds < -0.5 || ds > 1.5 || !c.o.parent) continue; const d = x - c.x, m = c.r + 0.27; if (abs(d) < m) { const l = sign(this.dogX - c.x) || 1; x = abs(c.x + l * m) > 1.25 ? c.x - l * m : c.x + l * m; } }
    const dx0 = this.dogX, ds0 = this.dogS; this.dogX += clampa((x - this.dogX) * puxa(6), -3.4 * dt, 3.4 * dt) || (dt ? 0 : x); this.dogS += (sx - this.dogS) * puxa(3.5); const ds = this.dist + this.dogS, n = this.noMundo(this.dogX, ds, this.voo(ds)), vx = dt ? (this.dogX - dx0) / dt : 0, vs = dt ? (this.dogS - ds0) / dt + this.vel : 0; this.dog.chao = n.y; this.dog.p.copy(n); const anda = Math.hypot(vx, vs); this.corre_(anda);
    this.dog.angulo = anda > 0.35 ? PI - Math.atan(inclina(ds)) - clampa(vx * 0.16, -0.6, 0.6) : this.fase === 'desce' ? PI : PI + 0.62 * (this.parada_?.lado ?? 1);
    // quem está (ou esteve) no gelo
    const P = this.parada_; if (P) { const a = this.atorDe(P.quem), frio = P.partes < 4 || this.brr ? sin(t * 41) * 0.006 : 0; if (a) { const q = this.noMundo(this.lugar[0] + frio, P.s, this.lugar[1]); a.chao = q.y; a.p.copy(q); } else if (P.partes < 4) this.naPista(this.ave.g, frio, P.s); if (P.quem === 'crisinhe' && this.capa.visible) { const q = this.noMundo(0, P.s); this.capa.position.copy(q); const k = this.capaT; this.capa.scale.set(0.98 * (1.5 - 0.5 * k), 0.98 * max(0.05, k), 0.98 * (1.5 - 0.5 * k)); this.capa.rotation.y = (1 - k) * 2; } if (this.joia.visible) this.joia.rotation.y = sin(t * 2) * 0.5; }
    if (this.velho) { const { P: q, x: lx } = this.velho, a = this.atorDe(q.quem), lon = this.dist - q.s; if (a) { const w2 = this.noMundo(lx, q.s, 0.06); a.chao = w2.y; a.p.copy(w2); a.angulo = -q.lado * 0.5; } else { this.ave.g.position.y = altura(q.s) + 0.06 + abs(sin(t * 5)) * 0.05; } if (lon > 4) { if (a) a.c.raiz.visible = false; else this.ave.g.visible = false; this.velho = null; } }
    for (const q of this.velhas) if (q.gei?.agua.visible) { q.gei.agua.scale.y = 0.94 + sin(t * 6) * 0.08; if (Math.random() < dt * 9) this.m.solta('agua', this.noMundo(-q.lado * (PISTA + 0.42), q.s + 2.6, 1.7), sorteio(0.03, 0.06), v3(sorteio(-0.5, 0.5), sorteio(0.1, 0.5), sorteio(-0.3, 0.3)), 0.8, 2.6); }
    for (let i = this.velhas.length - 1; i >= 0; i--) { const q = this.velhas[i]; if (this.dist - q.s > 7) { q.gei?.g.removeFromParent(); this.velhas.splice(i, 1); } }
    this.acende(dt); this.forca += ((this.fase === 'fim' || (this.joia.visible && this.fase === 'cena') ? 1.15 : 0.5 + 0.45 * (this.feito / this.total)) - this.forca) * puxa(0.9); this.luzes.passa(t, this.forca); this.neve.passa(t, this.dist);
  }
  /** As faíscas flutuam; a que ela pega voa para o lampião do trenó. */
  private acende(dt: number): void {
    const { q } = this, lamp = this.mundo.worldToLocal(this.treno.localToWorld(v3(0, 0.48, -0.65))); let n = 0; this.fogo = this.fogo.filter((f) => f.some < 1 && this.dist - f.s < 0.9); for (const f of this.fogo) { if (n >= 44) break; if (f.s - this.dist > VE + 2) continue; if (f.foi) f.some = min(1, f.some + dt * 4.5); this.naPista(q, f.x, f.s, f.h + sin(this.t * 3 + f.s * 2) * 0.03); if (f.foi) q.position.lerp(lamp, macio(f.some)); const e = (1 + sin(this.t * 7 + f.s * 5) * 0.06) * (f.foi ? 1 - 0.7 * f.some : clampa((f.s - this.dist + 0.9) * 2.5, 0.01, 1)); q.rotation.set(0, 0, 0); q.scale.set(e, e * (1 + sin(this.t * 9 + f.s) * 0.07), e); q.updateMatrix(); for (const o of this.fogos) o.setMatrixAt(n, q.matrix); q.position.z += 0.02; q.updateMatrix(); this.halo.setMatrixAt(n, q.matrix); n++; }
    for (const o of [...this.fogos, this.halo]) { o.count = n; o.instanceMatrix.needsUpdate = true; }
  }
  /** Ele corre sem sair do lugar da tela: quem anda é o chão. */
  private corre_(v: number | null): void { (this.dog.c as unknown as LuluAtor).passada = v === null ? null : v > 0.08 ? min(4, v * 1.35) : 0; }
  protected roda(dt: number): void {
    if (this.fase === 'desce') this.desce(dt); else { this.vel *= exp(-dt * 6); this.vira *= exp(-dt * 6); }
    for (const c of this.coisas) { if (c.anda && c.o.parent) { const x0 = c.x; c.x = sin(this.t * c.anda + c.s) * 1.05; this.naPista(c.o, c.x, c.s, 0.28); c.o.rotation.z -= (c.x - x0) / 0.3; } }
    this.coisas = this.coisas.filter((c) => { if (this.dist - c.s < 4) return true; c.o.removeFromParent(); return false; }); this.rampas = this.rampas.filter((r) => { if (this.dist - r.s < 5) return true; r.o.removeFromParent(); return false; });
    const perto = this.parada_ && (this.fase !== 'desce' || this.parada_.s - PARA - this.dist < 1.6) && !(this.fase === 'cena' && this.lugar[0]), z = clampa(this.zoom + (perto ? dt / 0.9 : -dt / 0.9), 0, 1); if (z !== this.zoom) { this.zoom = z; this.m.enquadra(); }
    this.monta_(); this.arruma(dt); if (this.cri?.c.raiz.visible) this.cri.passo(dt);
  }
  override acaba(): void { this.corre_(null); super.acaba(); if (vilao) { this.cri?.larga(); vilao.raiz.removeFromParent(); vilao.raiz.visible = true; vilao.humor = 'normal'; vilao.careta = ''; } }
}
export const islandia: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'neve', ceu: () => ceuPintado(['#9fb2e0', '#9fb2e0', '#9fb2e0', '#8fa3d8', '#6c80bf', '#44549a', '#2b3872', '#1c2654'], 130), nevoa: [0x9fb2e0, 18, 44], prepara: async () => { vilao = await buscaGente('crisinhe'); }, cria: (p) => new Islandia(p), antes, depois };
