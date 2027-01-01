/** Capítulo 12, o Castelo de Lata: as paredes vêm com buracos no formato de cada amigo; o escudo do Tom gira em volta da turma e guarda todo mundo; o estalo do Crisinhe some com o chão do próprio castelo; e o Príncipe atravessa as pontes de luz para buscar ele. No fim, a criança desenrola a corda do robô. Amigo de verdade não vai embora. */
import * as THREE from 'three';
import { buscaGente, comoBicho, ESTALO, type Pessoa } from '../../gente/ator';
import { Ator } from '../../jogos/ator';
import { macio, mistura, mola, sorteio, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { ceuPintado } from '../../sonhos/base';
import { RodadaDele } from '../jogos/base';
import { antes, depois } from './castelo-cena';
import { ALTO, bolaDeLata, bom, cano, CANOS, castelao, CORES_CEU, escudao, moldura, nuvens, painel, patio, PISTA, ponte, portao, RAIO, Robo, rodinha, setaGira, TAM, torre, trecho, TRECHO, Trilho, type Vulto } from './castelo-pecas';
import type { Roteiro } from './roteiros';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2, sign, round, floor } = Math;
type Fase = 'corre' | 'bateu' | 'chega' | 'defende' | 'estalo' | 'mira' | 'cresce' | 'cai' | 'anda' | 'quebra' | 'chave' | 'fim';
interface Parede { g: THREE.Group; z: number; lis: { q: Vulto; m: THREE.Group; x: number }[]; passou: boolean; some: number; troca: number }
interface Coisa { g: THREE.Group; a: number; r: number; bom: boolean; est: 'avisa' | 'vem' | 'voa' | 'fim'; t: number; tri: Trilho; cano: number; gira: number }
interface Campo { alvo: THREE.Vector3; l: number; a: number; de: THREE.Vector3 }
const volta = (a: number): number => { a %= PI * 2; return a > PI ? a - PI * 2 : a < -PI ? a + PI * 2 : a; }, LA = 60, ESC = 1.06;
let gente: Partial<Record<'leleco' | 'tom' | 'crisinhe', Pessoa>> = {};

export class Castelo extends RodadaDele {
  readonly etapas = 3; etapa = 0; fase: Fase = 'corre'; private readonly dei: boolean; private readonly alta: number; private readonly c: Campo; private cam: Campo; private vel = 2.6;
  private readonly tom: Ator | null; private readonly leo: Ator | null; private readonly cri: Ator | null; private readonly quem: Record<Vulto, Ator | null>; private readonly fundo = new THREE.Group();
  /** A corrida: quem está em cada pista, e a parede que vem vindo. */ ordem: Vulto[] = ['dog', 'ela', 'tom']; parede: Parede | null = null; private readonly velhas: Parede[] = []; private readonly chao: THREE.Group[] = []; private readonly nP: number; private feitas = 0; private ritmo = 0; pega: Vulto | null = null; private dedoX = 0; private readonly lugar: Record<Vulto, { x: number; z: number; y: number }> = { ela: { x: 0, z: 0, y: 0 }, dog: { x: -PISTA, z: 0, y: 0 }, tom: { x: PISTA, z: 0, y: 0 } };
  /** O pátio: o escudo gira em volta da turma. */ private readonly patio = new THREE.Group(); private chaoP: ReturnType<typeof patio> | null = null; readonly robo = new Robo(); esc = 0; private escAlvo = 0; private readonly escudo = escudao(); readonly coisas: Coisa[] = []; private readonly nD: number; private soltas = 0; private proxima = 1.2; private readonly luzes: THREE.InstancedMesh; private cristal = 0; private readonly canos: THREE.Group[] = [];
  /** As torres e a ponte de luz. */ readonly torres: { g: THREE.Group; x: number; w: number; bx: number; f: number }[] = []; em = 0; comp = 0; private tomba = 0; private giro = 0; private readonly pt = ponte(); private readonly nT: number; private avisou = false;
  /** A chave no peito do robô. */ private readonly nK: number; gir = 0; private ult: number | null = null; private readonly seta = setaGira(); private clique = 0; soluco = 0; private soluA = 0; private proxSol = 1.5; private readonly flash: THREE.Mesh; private claro = 0; private festeja = 0; /** A hora em que o Crisinhe resolveu estalar. */ private quando = 0;

  constructor(p: Palco) {
    super(p, [0, 0, PI], [-PISTA, 0, PI], TAM.dog, [], 0.5); const n = p.nivel, { l, a } = this.m.medida; this.dei = l > a; this.alta = this.dei ? 0 : min(1, max(0, (a / l - 1.6) / 0.5)); this.nP = [5, 7, 8][n]; this.nD = [8, 10, 12][n]; this.nT = [5, 6, 7][n]; this.nK = [3, 4, 5][n]; this.total = this.nP + this.nD + this.nT + this.nK; this.ajudaEm = [4, 9, 16][n]; this.tolera = [[3, 8], [3, 8], [3, 7]][n] as [number, number];
    const poe = (q: Pessoa | undefined, e: number): Ator | null => { if (!q) return null; q.humor = 'feliz'; q.careta = ''; q.raiz.visible = true; this.g.add(q.raiz); return new Ator(comoBicho(q), e); }; this.tom = poe(gente.tom, TAM.tom); this.leo = poe(gente.leleco, 0.5); this.cri = poe(gente.crisinhe, 0.5); this.ela.escala = TAM.ela; this.quem = { ela: this.ela, dog: this.dog, tom: this.tom }; if (this.leo) { gente.leleco!.voando = true; this.leo.c.raiz.visible = false; }
    this.g.add(this.fundo, this.patio, this.pt, this.seta, this.escudo); const C = castelao(); C.position.set(0, -3, -46); this.fundo.add(C, nuvens(34, 60, -4.5, -18, 14, 1.7), nuvens(16, 34, -5.2, -4, 8, 1.3)); this.pt.visible = this.seta.visible = this.escudo.visible = false; for (let i = 0; i < 5; i++) { const t = trecho(i); t.position.z = 4 - i * TRECHO; this.g.add(t); this.chao.push(t); }
    // o pátio inteiro vem vindo no fim do corredor
    const q = (this.chaoP = patio()); this.patio.add(q.g); this.luzes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), 8); this.luzes.raycast = () => {}; const o = new THREE.Object3D(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, k = cano(); k.position.set(sin(a) * CANOS, 0, cos(a) * CANOS); k.rotation.y = a; this.patio.add(k); this.canos.push(k); o.position.set(sin(a) * (CANOS + 0.12), 0.54, cos(a) * (CANOS + 0.12)); o.updateMatrix(); this.luzes.setMatrixAt(i, o.matrix); this.luzes.setColorAt(i, APAGADA); } this.patio.add(this.luzes); const b = torre(3.3, 0); b.position.set(0, 0.35, -4.5); b.scale.z = 1.2; this.patio.add(b); this.robo.aberto = 0; this.robo.g.position.set(-0.55, 0.35, -4.45); this.robo.g.scale.setScalar(0.92); this.patio.add(this.robo.g); this.patio.visible = false;
    this.flash = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); this.flash.renderOrder = 50; this.flash.visible = false; this.flash.raycast = () => {}; this.g.add(this.flash);
    if (this.cri) this.cri.c.raiz.visible = false; for (const k of Object.values(this.quem)) k?.vai(0, -999, 1.5); this.ritmo = this.passada; this.preso = 0.4; this.novaParede(); this.cam = this.c = this.campoDe(); p.meta(0, this.total); p.fala('pc_ca1');
  }
  private get passada(): number { return [3.7, 4.7, 5.5][this.nivel]; }

  /* ---------- a câmera ---------- */
  private campoDe(): Campo {
    const d = this.dei, al = this.alta, f = this.fase; if (f === 'corre' || f === 'bateu') return { alvo: v3(0, d ? 0.6 : 1.2, d ? -1.7 : -2.2 - al * 0.6), l: d ? 8 : 4.9, a: d ? 5 : 8 + al * 1.6, de: v3(0, d ? 0.46 : 0.5, 1) };
    if (f === 'estalo' && this.t - this.quando < 1.5 + ESTALO) return { alvo: v3(d ? 0.1 : 0.55, d ? 1.5 : 1.65, -4.3), l: d ? 7.4 : 3.5, a: d ? 3.9 : 5.8, de: v3(0, 0.3, 1) }; if (f === 'estalo' && d) return { alvo: v3(0, 1.45, -2), l: 9, a: 7.6, de: v3(0, 0.62, 1) };
    if (f === 'chega' || f === 'defende' || f === 'estalo') return { alvo: v3(0, d ? 0.75 : 0.5, d ? -0.75 : -1.25), l: d ? 9 : 5.3, a: d ? 6.5 : 8.4 + al * 1.6, de: v3(0, d ? 0.72 : 0.98, 1) };
    const T = this.torres[this.em], x = T.x; if (f === 'chave' || f === 'fim') return { alvo: v3(x + 0.1, d ? 1.55 : 1.75, 0), l: d ? 8 : 4.5, a: d ? 4.5 : 7.4 + al * 1.4, de: v3(0, 0.1, 1) }; return { alvo: v3(x + (d ? 1.9 : 1.05), d ? 0.55 : 0.85, 0), l: d ? 8.4 : 4.9, a: d ? 4.5 : 8 + al * 1.6, de: v3(0, 0.14, 1) };
  }
  vista() { return this.c; }
  private camera(dt: number): void { this.cam = this.campoDe(); const k = 1 - exp(-dt * this.vel), c = this.c, b = this.cam; c.alvo.lerp(b.alvo, k); c.de.lerp(b.de, k); c.l += (b.l - c.l) * k; c.a += (b.a - c.a) * k; this.m.enquadra(); this.fundo.position.x = c.alvo.x * 0.94; }

  /* ---------- a corrida das paredes ---------- */
  private novaParede(): void {
    const n = this.nivel; let o = this.ordem.slice(); if (!n) { const i = Math.random() < 0.5 ? 0 : 1; [o[i], o[i + 1]] = [o[i + 1], o[i]]; } else while (o.every((q, i) => q === this.ordem[i])) o = mistura(o); const g = new THREE.Group(), lis = o.map((q, i) => { const m = painel(q), x = (i - 1) * PISTA; m.position.x = x; g.add(m); return { q, m, x }; }); g.add(moldura()); this.g.add(g); this.parede = { g, z: -22, lis, passou: false, some: 0, troca: n > 1 && this.feitas > 1 && Math.random() < 0.5 ? 1 : 0 }; g.position.set(0, -0.0, -22);
  }
  private pos(q: Vulto): number { return this.ordem.indexOf(q); }
  /** Com a parede em cima deles, ninguém troca de pista: o corpo ia passar por dentro da lata. */
  private get preso2(): boolean { return (!!this.parede && this.parede.z > -1.2) || this.velhas.some((o) => o.z < 0.8 && o.some < 0.3); }
  /** Leva um amigo para outra pista; quem estava lá troca com ele. */
  muda(q: Vulto, pista: number): void { if (this.preso2) return; let i = this.pos(q); pista = max(0, min(2, pista)); while (i !== pista) { const j = i + sign(pista - i); [this.ordem[i], this.ordem[j]] = [this.ordem[j], this.ordem[i]]; i = j; this.m.som.fx('vupt2', 0.13, 1.3); } }
  private correndo(dt: number): void {
    const alvo = this.fase === 'corre' ? this.passada : this.fase === 'chega' ? 8.5 : 0; this.ritmo += (alvo - this.ritmo) * (1 - exp(-dt * (this.fase === 'bateu' ? 14 : 3))); this.rola(this.ritmo * dt);
    const w = this.parede; if (this.fase === 'corre' && w) { w.z += this.ritmo * dt; w.g.position.z = w.z; if (w.troca === 1 && w.z > -13.5) { w.troca = 2; const i = Math.random() < 0.5 ? 0 : 1, A = w.lis[i], B = w.lis[i + 1], a = A.x, b = B.x; this.m.som.fx('range1', 0.2, 1.2); this.p.letreiro('Trocou!', v3((a + b) / 2, ALTO + 0.6, w.z), '#fff3d8'); w.lis[i] = B; w.lis[i + 1] = A; this.anima(0.5, (k) => { const e = macio(k); A.m.position.set(a + (b - a) * e, 0, -sin(k * PI) * 0.3); B.m.position.set(b + (a - b) * e, 0, sin(k * PI) * 0.3); A.x = A.m.position.x; B.x = B.m.position.x; }); }
      if (!w.passou && w.z > -0.42) { const ruins = w.lis.filter((l, i) => this.ordem[i] !== l.q); if (ruins.length) this.bate(w, ruins.map((l) => this.ordem[w.lis.indexOf(l)])); else { w.passou = true; this.feitas++; this.acertou(v3(0, ALTO + 0.5, 0), 12); this.m.som.fx('carrilhao', 0.12, 1.3); if (this.feitas % 2) this.late('feliz'); this.parede = null; this.velhas.push(w); if (this.feitas < this.nP) this.novaParede(); else this.chega(); } } }
    for (const o of this.velhas.slice()) { o.z += this.ritmo * dt; if (o.z > 0.35) o.some += dt; o.g.position.set(0, -2.9 * macio(min(1, o.some / 0.4)), o.z); if (o.some > 0.4) { o.g.removeFromParent(); this.velhas.splice(this.velhas.indexOf(o), 1); } }
    // cada um corre na sua pista
    for (const q of ['ela', 'dog', 'tom'] as const) { const l = this.lugar[q], X = this.pega === q && !this.preso2 ? max(-PISTA * 1.1, min(PISTA * 1.1, this.dedoX)) : (this.pos(q) - 1) * PISTA, d = X - l.x; l.x += d * (1 - exp(-dt * 16)); l.z += (0 - l.z) * (1 - exp(-dt * 4)); const alto = this.pega === q ? 0.2 : min(0.3, abs(d) * 0.5); l.y += (alto - l.y) * (1 - exp(-dt * 14)); this.quem[q]?.p.set(l.x, l.y, l.z); }
  }
  /** O chão anda para trás, e a turma parece correr. */
  private rola(d: number): void { let perto = 99; for (const t of this.chao) perto = min(perto, t.position.z); for (const t of this.chao) { t.position.z += d; if (t.position.z > 12 && !this.patio.visible) { t.position.z = perto + d - TRECHO; perto = t.position.z - d; } else if (t.position.z > 15) t.visible = false; } if (this.patio.visible && this.fase === 'chega') { this.patio.position.z = min(0, this.patio.position.z + d); if (this.patio.position.z >= 0) this.pronto(); } }
  private bate(w: Parede, quem: Vulto[]): void {
    this.fase = 'bateu'; this.preso = 1.6; this.pega = null; this.errou(); this.m.som.fx('range2', 0.2, 1.3); this.anima(0.5, (k) => { w.g.rotation.z = sin(k * 26) * 0.03 * (1 - k); w.g.position.y = abs(sin(k * 18)) * 0.05 * (1 - k); }, () => { w.g.rotation.z = 0; }); for (const q of quem) { const l = this.lugar[q]; l.z = 0; this.anima(0.45, (k) => { l.z = sin(k * PI * 0.5) * 0.55; l.y = sin(k * PI) * 0.32; }); for (let i = 0; i < 4; i++) this.m.solta('brilho', v3(l.x, 1.1, 0.1), 0.07, v3(sorteio(-1, 1), sorteio(0.4, 1.4), 0.3), 0.5, 2); } const z = w.z; this.anima(0.85, (k) => { w.z = z + (-10.5 - z) * macio(k); w.g.position.z = w.z; }, () => { if (this.fase === 'bateu') this.fase = 'corre'; }, 0.7);
  }
  private chega(): void {
    this.fase = 'chega'; this.preso = 1e9; this.pega = null; let z = 99; for (const t of this.chao) z = min(z, t.position.z); this.patio.position.z = z - TRECHO / 2 - RAIO + 0.3; this.patio.visible = true; const P = portao(); P.position.z = this.patio.position.z + RAIO + 0.2; this.g.add(P); let s = 0; this.anima(6, () => { P.position.z = this.patio.position.z + RAIO + 0.2; if (P.position.z > 0.6) s = min(1, s + 0.04); P.position.y = -5 * macio(s); if (s >= 1) P.visible = false; }, () => P.removeFromParent());
    if (this.cri) { const c = this.cri; c.c.raiz.visible = true; this.patio.add(c.c.raiz); c.chao = 0.35; c.poe(1.38, -4.3, -0.2); gente.crisinhe!.careta = 'medo'; }
  }

  /* ---------- o pátio e o escudo ---------- */
  private pronto(): void {
    this.etapa = 1; this.fase = 'defende'; this.ritmo = 0; const L: Record<Vulto, [number, number, number]> = { ela: [0, -0.32, 0.46], dog: [0.36, 0.3, 0.46], tom: [-0.38, 0.26, 0.44] }; for (const q of ['ela', 'dog', 'tom'] as const) { const a = this.quem[q], [x, z, e] = L[q], l = this.lugar[q]; if (!a) continue; a.para(); const [x0, z0, e0] = [l.x, l.z, TAM[q]], g0 = a.angulo; this.anima(0.6, (k) => { const s = macio(k); l.x = x0 + (x - x0) * s; l.z = z0 + (z - z0) * s; l.y = sin(k * PI) * 0.35; a.escala = e0 + (e - e0) * s; a.angulo = g0 - g0 * s; }); }
    const t = gente.tom; if (t) void t.poe('escudo', false, true); this.escudo.visible = true; this.cresce(this.escudo, 0.35, 0.5); this.m.som.fx('estrelas', 0.18, 1.1); this.p.fala('pc_ca2'); this.preso = 1.1; this.proxima = 2.1; this.parada = 0; this.soltas = 0;
  }
  private lanca(): void {
    const n = this.nivel, i = this.soltas++, e = [[3, 6], [2, 5, 8], [1, 4, 6, 9]][n].includes(i), livres = (n ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 7, 2, 6]).filter((c) => c !== this.ultC && !this.coisas.some((q) => q.cano === c && q.est !== 'voa')), c = livres[floor(Math.random() * livres.length)], a = (c / 8) * PI * 2; this.ultC = c; const g = e ? bom(i) : i % 2 ? rodinha() : bolaDeLata(); g.visible = false; this.g.add(g); const tri = new Trilho(7); this.g.add(tri.g); this.coisas.push({ g, a, r: CANOS - 0.2, bom: e, est: 'avisa', t: 0, tri, cano: c, gira: 0 }); this.luzes.setColorAt(c, e ? BOA : ACESA); this.luzes.instanceColor!.needsUpdate = true; this.m.som.fx(e ? 'sineta' : 'toc', 0.14, e ? 1.3 : 0.8);
  }
  private ultC = -1;
  private defende(dt: number): void {
    const n = this.nivel, t = this.t, avisa = [1.5, 1.15, 0.9][n], v = [0.62, 0.78, 0.95][n], cob = [0.66, 0.56, 0.47][n]; if (this.fase === 'defende' && this.preso <= 0) { this.proxima -= dt; const vivas = this.coisas.filter((q) => q.est === 'avisa' || q.est === 'vem').length, faltam = this.nP + this.nD - this.feito; if (this.proxima <= 0 && vivas < min(faltam, n ? 2 : 1)) { this.lanca(); this.proxima = [0.5, 1.5, 1.15][n]; } else if (!vivas && faltam > 0) this.proxima = min(this.proxima, 0.35); }
    this.esc += volta(this.escAlvo - this.esc) * (1 - exp(-dt * 16)); this.escudo.position.set(sin(this.esc) * ESC, 0.56 + sin(t * 2.4) * 0.03, cos(this.esc) * ESC); this.escudo.rotation.set(0, this.esc, 0);
    for (const q of this.coisas.slice()) { q.t += dt; const S = sin(q.a), K = cos(q.a); if (q.est === 'avisa') { q.tri.mostra(q.a, CANOS - 0.35, 0.75, q.bom ? 0xffd45e : 0xff8f78, t); if (q.t > avisa) { q.est = 'vem'; q.g.visible = true; this.cresce(q.g, 0, 0.25); this.apaga(q.cano); this.m.som.fx('pop2', 0.16, 0.9); } } else if (q.est === 'vem') {
      q.r -= v * dt; q.gira += (v * dt) / 0.17; q.tri.mostra(q.a, q.r - 0.2, 0.7, q.bom ? 0xffd45e : 0xff8f78, t); q.g.position.set(S * q.r, q.bom ? 0.34 + sin(t * 4) * 0.04 : 0.19, K * q.r); if (!q.bom) { q.g.rotation.set(0, q.a + PI / 2, 0); q.g.rotateZ(q.gira); } else q.g.rotation.y = sin(t * 2) * 0.5; if (q.r < ESC + 0.2 && q.r > ESC - 0.16 && abs(volta(q.a - this.esc)) < cob) { if (q.bom) { this.errou(); this.p.letreiro('Esse era presente!', v3(S * 1.2, 1.1, K * 1.2), '#fff3d8'); } else { this.acertou(v3(S * 1.1, 1.1, K * 1.1), 12); this.m.som.fx('toc', 0.26, 1.2); } this.anima(0.28, (k) => { const s = 1 + sin(k * PI) * 0.16; this.escudo.scale.setScalar(s); }); this.voa(q, q.bom); } else if (q.r < 0.66) { if (q.bom) { this.acertou(v3(0, 1.3, 0.2), 15); this.m.coracoes(3); this.ela.c.agir('palmas'); this.lulu.faz('pula'); this.fecha(q); } else { this.errou(); this.cristal = 0.5; this.m.som.fx('mole2', 0.2, 1.1); for (const w of ['ela', 'dog', 'tom'] as const) { const l = this.lugar[w]; this.anima(0.4, (k) => { l.y = abs(sin(k * PI)) * 0.25; }); } this.voa(q, false); } } } }
    if (this.fase === 'defende' && this.feito >= this.nP + this.nD && !this.coisas.length) this.estala();
  }
  private apaga(c: number): void { this.luzes.setColorAt(c, APAGADA); this.luzes.instanceColor!.needsUpdate = true; }
  private fecha(q: Coisa): void { q.est = 'fim'; q.tri.g.removeFromParent(); this.some(q.g, 0, 0.2); this.coisas.splice(this.coisas.indexOf(q), 1); }
  /** Bateu no escudo: sai voando por cima do muro. */
  private voa(q: Coisa, calmo: boolean): void { q.est = 'voa'; q.tri.g.visible = false; const a = q.g.position.clone(), b = v3(sin(q.a) * 4.6, -2.4, cos(q.a) * 4.6), r = q.g.rotation.x; this.anima(0.85, (k) => { q.g.position.lerpVectors(a, b, k); q.g.position.y += sin(min(1, k * 1.15) * PI) * (calmo ? 1 : 1.7); q.g.rotation.x = r + k * 9; }, () => this.fecha(q)); }

  /* ---------- o estalo ---------- */
  private estala(): void {
    this.fase = 'estalo'; this.quando = this.t; this.preso = 1e9; this.escudo.visible && this.some(this.escudo, 0.2, 0.3); const c = gente.crisinhe, t = this.tom; this.p.fala('crisinhe_estalo', 'povo'); if (c) c.careta = ''; this.depois(1.5, () => { if (c) void c.faz('estala'); }); this.depois(1.5 + ESTALO, () => { this.m.som.fx('estalo', 0.34, 1); this.claro = 0.55; this.m.som.fx('sopro', 0.2, 0.9); this.anima(1.5, (k) => this.chaoP!.some(k)); this.luzes.visible = false; this.canos.forEach((c, i) => this.some(c, 0.12 + i * 0.07, 0.35)); for (let i = 0; i < 26; i++) { const a = sorteio(0, 6.3), r = sorteio(1.5, 3); this.m.solta('brilho', v3(sin(a) * r, 0.1, cos(a) * r), sorteio(0.06, 0.12), v3(sin(a) * 0.5, sorteio(0.5, 1.6), cos(a) * 0.5), sorteio(0.7, 1.3), 0.3); } for (const k of this.chao) this.anima(0.8, (q) => { k.position.y = -6 * q * q; }, () => { k.visible = false; }); });
    this.depois(2.2 + ESTALO, () => { if (c) { c.careta = 'medo'; void c.faz('susto'); } this.p.fala('crisinhe_sumiu', 'povo'); this.late('triste'); });
    this.depois(3 + ESTALO, () => { if (!t) return; const l = this.lugar.tom, a = v3(l.x, 0, l.z); void gente.tom!.faz('pula'); this.m.som.fx('vupt1', 0.2); this.anima(0.75, (k) => { l.x = a.x + (0.86 - a.x) * k; l.z = a.z + (-4 - a.z) * k; l.y = sin(k * PI) * 1.5 + 0.35 * k; t.angulo = PI * (1 - macio(max(0, k - 0.7) / 0.3)); }, () => { this.m.som.fx('pouso', 0.2); this.p.fala('tom_segura', 'povo'); }); });
    this.depois(5.2 + ESTALO, () => { this.claro = 1; }); this.depois(5.55 + ESTALO, () => this.torreS());
  }
  /** Uma torre atrás da outra, no meio das nuvens; na última estão o robô, o Tom e o Crisinhe. */
  private torreS(): void {
    const n = this.nivel; this.etapa = 2; this.patio.visible = false; for (const k of this.chao) k.visible = false; let x = LA; for (let i = 0; i <= this.nT; i++) { const ult = i === this.nT, w = ult ? 4.2 : i ? sorteio([1.25, 1.05, 0.9][n], [1.5, 1.3, 1.15][n]) : 1.9, g = torre(w, i), a = this.torres[i - 1]; if (a) x = a.x + a.w / 2 + sorteio(0.65, [1.2, 1.4, 1.5][n]) + w / 2; g.position.set(x, 0, 0); this.g.add(g); this.torres.push({ g, x, w, bx: x, f: Math.random() * 6 }); } const F = this.torres[this.nT].x, R = this.robo.g; R.position.set(F + 0.06, 0, -0.14); R.scale.setScalar(0.95); this.g.add(R, nuvens(44, 64, -3.9, 1.6, 4.5, 1.05).translateX(LA + 9)); R.position.y = 0;
    const t = this.tom, c = this.cri; if (c) { this.g.add(c.c.raiz); c.chao = 0; c.escala = 0.52; c.poe(F + 1.72, 0.3, -0.4); gente.crisinhe!.humor = 'triste'; gente.crisinhe!.careta = ''; } if (t) { t.escala = 0.52; this.lugar.tom = { x: F + 1.36, y: 0, z: -0.28 }; t.angulo = 0.1; } this.ela.escala = 0.54; this.dog.escala = 0.56; const b = LA + this.torres[0].w / 2; this.dog.chao = this.ela.chao = 0; this.ela.poe(b - 1.1, -0.1, PI / 2 - 0.5); this.dog.poe(b - 0.36, 0.1, PI / 2 - 0.3); if (this.leo) { this.leo.c.raiz.visible = true; this.leo.chao = this.dei ? 0.95 : 1.75; this.leo.poe(b - 1.5, -0.7, 0.7); } this.em = 0; this.fase = 'mira'; const q = this.cam = this.campoDe(); this.c.alvo.copy(q.alvo); this.c.de.copy(q.de); this.c.l = q.l; this.c.a = q.a; this.preso = 1; this.parada = 0; this.p.fala('pc_ca3'); this.zera();
  }

  /* ---------- as pontes ---------- */
  private zera(): void { this.comp = 0; this.tomba = 0; this.giro = 0; this.avisou = false; this.pt.visible = false; }
  private get beira(): number { const t = this.torres[this.em]; return t.x + t.w / 2; }
  /** Onde a ponta cairia agora, contando do meio da próxima torre (e quanto pode errar). */
  private mede(): { d: number; pode: number } { const b = this.torres[this.em + 1]; return { d: this.beira + this.comp - b.x, pode: b.w / 2 + [0.1, 0.05, 0.02][this.nivel] }; }
  solta(): void { if (this.fase !== 'cresce') return; this.fase = 'cai'; this.giro = 0; this.m.som.fx('vupt3', 0.16, 0.9); }
  private pontes(dt: number): void {
    const n = this.nivel, t = this.t, P = this.pt; for (let i = this.em + 1; i < this.nT; i++) { const b = this.torres[i]; if (n > 1 && i > 2 && i % 2 && !(i === this.em + 1 && (this.fase === 'cai' || this.fase === 'anda'))) b.x = b.bx + sin(t * 1.25 + b.f) * 0.24; b.g.position.x = b.x; }
    if (this.fase === 'cresce') { this.comp += dt * [1.05, 1.35, 1.7][n]; const { d, pode } = this.mede(), bom = abs(d) < pode; if (bom && !this.avisou) { this.avisou = true; if (n < 2) this.m.som.fx('tique', 0.2, 1.4); } (this.lado(0)).color.set(bom && n < 2 ? 0x6fdc5c : 0xffb02e); if (Math.random() < 0.4) this.m.solta('brilho', v3(this.beira, this.comp, 0.3), 0.05, v3(sorteio(-0.5, 0.5), sorteio(0, 0.5), 0.1), 0.4, 0.5); if (this.comp > 3.1) this.solta(); }
    if (this.fase === 'cai' || this.fase === 'quebra') { this.giro += dt * 11; this.tomba += this.giro * dt; if (this.fase === 'cai' && this.tomba >= PI / 2) { const { d, pode } = this.mede(); if (abs(d) <= pode) { this.tomba = PI / 2; this.passa(abs(d) < 0.13); } else this.quebra(d < 0); } if (this.fase === 'quebra') { P.position.y -= dt * this.giro * 0.5; if (this.tomba > 3.1) { this.zera(); this.fase = 'mira'; this.preso = 0.25; } } }
    if (this.comp > 0) { P.visible = true; P.position.x = this.beira - 0.04; if (this.fase !== 'quebra') P.position.y = -0.05; P.scale.set(1, max(0.02, this.comp + 0.04), 1); P.rotation.z = -this.tomba; }
  }
  private lado(i: number): THREE.MeshBasicMaterial { return (this.pt.children[i] as THREE.Mesh).material as THREE.MeshBasicMaterial; }
  private quebra(curta: boolean): void { this.fase = 'quebra'; this.preso = 1e9; this.giro = 3; this.errou(); this.p.letreiro(curta ? 'Faltou um pouquinho!' : 'Passou do ponto!', v3(this.beira + 0.7, 1.2, 0.3), '#fff3d8'); this.lulu.faz('inclina'); this.late('um', false); }
  private passa(perfeito: boolean): void {
    const b = this.torres[this.em + 1], ult = this.em + 1 === this.nT, x1 = b.x + b.w / 2; this.fase = 'anda'; this.preso = 1e9; this.m.som.fx('pouso', 0.24, 1.1); this.lado(0).color.set(0xffb02e); this.acertou(v3(b.x, 1, 0.3), perfeito ? 20 : 12); if (perfeito) { this.p.letreiro('Na medida certa!', v3(b.x, 1.5, 0.3), '#fff0c0'); this.m.brilhos(6); } const X = ult ? b.x - 1.36 : x1 - 0.36, v = 2; this.late('chama', false); this.dog.vai(X, ult ? 0.62 : 0.1, v, () => { this.dog.angulo = ult ? 0.5 : PI / 2 - 0.3; this.m.som.fx('pop1', 0.12, 1.2); }); this.depois(0.25, () => this.ela.vai(ult ? b.x - 1.62 : x1 - 1.02, -0.1, v, () => { this.ela.angulo = ult ? 0.35 : PI / 2 - 0.5; this.em++; this.zera(); if (ult) this.chave(); else { this.fase = 'mira'; this.preso = 0.15; this.parada = 0; } }));
  }

  /* ---------- a corda do robô ---------- */
  /** O meio da chave, parado (o robô balança, mas o dedo não precisa correr atrás). */
  private meio(): THREE.Vector3 { const r = this.robo.g; return v3(r.position.x, r.position.y + 1.22 * r.scale.y, r.position.z + 1.1 * r.scale.z); }
  private chave(): void { this.fase = 'chave'; this.preso = 0.9; this.parada = 0; this.gir = 0; this.p.fala('pc_ca4'); this.seta.visible = true; this.seta.position.copy(this.meio()); this.cresce(this.seta, 0.3, 0.4); const c = gente.crisinhe; if (c) { c.humor = 'normal'; void c.faz('acena'); } }
  /** Gira a chave um tanto: para a esquerda desenrola, para a direita não adianta. */
  torce(d: number): void {
    if (this.fase !== 'chave' || this.preso > 0) return; if (this.soluco > 0) { this.soluA += abs(d); if (this.soluA > 0.9) { this.soluco = 0; this.gir = floor(this.gir / (PI * 2)) * PI * 2; this.errou(); this.m.som.fx('mole1', 0.2, 0.8); this.preso = 0.5; } return; } const antes = floor(this.gir / (PI * 2) + 1e-6); this.gir = max(antes * PI * 2, this.gir + d); if (d > 0) this.parada = 0; if (abs(this.gir - this.clique) > 0.5) { this.clique = this.gir; this.m.som.fx('tique', 0.13, 0.8 + (this.gir / (this.nK * PI * 2)) * 0.5); }
    if (floor(this.gir / (PI * 2) + 1e-6) > antes) { this.acertou(this.meio().add(v3(0, 1, 0.3)), 15); this.m.som.fx('range1', 0.14, 1.4); if (this.gir >= this.nK * PI * 2 - 1e-3) this.acalma(); } else if (this.nivel && this.gir > this.proxSol * PI * 2) { this.proxSol += this.nivel > 1 ? 1 : 1.5; this.soluco = 1.25; this.soluA = 0; this.m.som.fx('boing', 0.22, 0.8); this.p.letreiro('Soluço! Não mexa!', this.meio().add(v3(0, 1.25, 0.4)), '#fff3d8'); }
  }
  private acalma(): void { this.fase = 'fim'; this.preso = 1e9; this.some(this.seta, 0, 0.3); const r = this.robo; r.feliz = true; this.festeja = 9; this.m.som.fx('carrilhao', 0.24, 0.9); this.m.coracoes(8); this.anima(1, (k) => { r.abraca = macio(k); }, undefined, 0.5); const c = gente.crisinhe; if (c) { c.humor = 'feliz'; void c.faz('comemora'); } void gente.tom?.faz('comemora'); this.lulu.faz('pula'); this.late('feliz'); this.vence(1.3); }

  /* ---------- o dedo ---------- */
  gesto(): Gesto | null {
    if (this.preso > 0) return null; if (this.fase === 'corre') { const w = this.parede; if (!w) return null; for (let i = 0; i < 3; i++) { const q = this.ordem[i], j = w.lis.findIndex((l) => l.q === q); if (j !== i) return { de: v3((i - 1) * PISTA, 0.6, 0), ate: v3((j - 1) * PISTA, 0.6, 0) }; } return null; }
    if (this.fase === 'defende') { const q = this.coisas.filter((w) => !w.bom && (w.est === 'vem' || w.est === 'avisa')).sort((a, b) => a.r - b.r || b.t - a.t)[0]; return q && abs(volta(q.a - this.esc)) > 0.35 ? { de: v3(sin(this.esc) * ESC, 0.5, cos(this.esc) * ESC), ate: v3(sin(q.a) * ESC, 0.5, cos(q.a) * ESC) } : null; }
    if (this.fase === 'mira') return { de: v3(this.beira, 0.3, 0.3) }; if (this.fase === 'chave' && this.soluco <= 0) { const m = this.meio(), a = this.t * 2; return { de: m.clone().add(v3(cos(a) * 0.6, sin(a) * 0.6, 0.2)), ate: m.clone().add(v3(cos(a + 1.2) * 0.6, sin(a + 1.2) * 0.6, 0.2)) }; } return null;
  }
  private conta = 0;
  /** O robô dos testes joga como a criança. */
  override piloto(): void {
    if (this.acabando) return; if (this.fase === 'cresce') { const { d } = this.mede(); if (d > -0.03) this.solta(); return; } if (this.preso > 0) return; this.parada = 0; if (this.fase === 'corre' && this.parede && ++this.conta % 14 === 0) { const g = this.gesto(); if (g?.ate) this.muda(this.ordem[round(g.de.x / PISTA) + 1], round(g.ate.x / PISTA) + 1); } else if (this.fase === 'defende') { const q = this.coisas.filter((w) => w.est === 'vem').sort((a, b) => a.r - b.r)[0]; if (q) this.escAlvo = q.bom ? q.a + PI : q.a; } else if (this.fase === 'mira') { this.fase = 'cresce'; } else if (this.fase === 'chave' && this.soluco <= 0) this.torce(0.075);
  }
  protected override toca(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void {
    if (this.fase === 'corre' || this.fase === 'bateu') { if (tipo === 'sobe') { this.pega = null; return; } const p = this.noPlano(d, 0.55, v3(0, 0, 1)) ?? this.noPlano(d, 0.5); if (!p) return; const x = this.noPlano(d, 0, v3(0, 0, 1))?.x ?? p.x, i = max(0, min(2, round(x / PISTA) + 1)); this.dedoX = x; if (tipo === 'desce') { this.pega = this.ordem[i]; this.m.som.fx('pop1', 0.1, 1.3); } else if (this.pega && this.fase === 'corre') { const k = this.pos(this.pega), meio = (k - 1) * PISTA; if (abs(x - meio) > PISTA * 0.56) { this.muda(this.pega, k + sign(x - meio)); this.parada = 0; } } return; }
    if (this.fase === 'defende') { if (tipo === 'sobe') return; const p = this.noPlano(d, 0.4); if (p && hypot(p.x, p.z) > 0.25) { this.escAlvo = atan2(p.x, p.z); this.parada = 0; } return; }
    if (tipo === 'desce' && this.fase === 'mira') { this.fase = 'cresce'; this.parada = 0; this.m.som.fx('estrelas', 0.1, 1.5); return; } if (tipo === 'sobe' && this.fase === 'cresce') { this.solta(); return; }
    if (this.fase !== 'chave') return; if (tipo === 'sobe') { this.ult = null; return; } const m = this.meio(), p = this.noPlano(d, m.z, v3(0, 0, 1)); if (!p) return; const x = p.x - m.x, y = p.y - m.y; if (hypot(x, y) < 0.14) { this.ult = null; return; } const a = atan2(y, x); if (tipo === 'anda' && this.ult !== null) this.torce(max(-1, min(1, volta(a - this.ult)))); this.ult = a;
  }

  /* ---------- cada instante ---------- */
  protected override roda(dt: number): void {
    const t = this.t, r = this.robo, f = this.fase; this.festeja = max(0, this.festeja - dt); this.cristal = max(0, this.cristal - dt); this.claro = max(0, this.claro - dt * (this.claro > 0.6 ? 0 : 1.1)); if (f === 'corre' || f === 'bateu' || f === 'chega') this.correndo(dt); if (this.coisas.length || f === 'defende') this.defende(dt);
    if (this.etapa === 1 || (f === 'estalo' && this.etapa < 2)) for (const q of ['ela', 'dog', 'tom'] as const) { const l = this.lugar[q]; this.quem[q]?.p.set(l.x, l.y, l.z); } if (this.etapa === 2) { this.pontes(dt); for (const a of [this.ela, this.dog]) if (!a.pulando) a.p.y = 0.0; const l = this.lugar.tom; this.tom?.p.set(l.x, l.y, l.z); if (this.claro >= 1) this.claro = 0.6; }
    r.agito = f === 'fim' ? max(0, r.agito - dt * 1.5) : f === 'chave' ? 1 - (this.gir / (this.nK * PI * 2)) * 0.85 : 1; if (this.patio.visible || this.etapa === 2) r.passo(t, dt); if (f === 'chave') { r.chave.rotation.z = this.gir; r.corda(1 - this.gir / (this.nK * PI * 2)); this.seta.rotation.z = t * 1.8; const s = this.soluco > 0; this.soluco = max(0, this.soluco - dt); this.seta.visible = !s && (this.nivel < 2 || this.gir < PI * 2); if (s) r.corpo.position.y += abs(sin(this.soluco * 15)) * 0.14; } else if (f !== 'fim') r.chave.rotation.z = -t * 7;
    if (this.etapa === 1 && f === 'defende') { this.ela.c.olhar.set(sin(this.esc) * 0.4, 0.1); this.lulu.olhar.set(sin(this.esc) * 0.4, 0); if (this.tom) this.tom.angulo += volta(this.esc * 0.5 - this.tom.angulo) * (1 - exp(-dt * 6)); }
    const L = this.leo; if (L && this.etapa === 2 && this.torres.length) { const x = f === 'chave' || f === 'fim' ? this.torres[this.em].x - (this.dei ? 2.5 : 1.5) : this.beira - (this.dei ? 2.15 : 1.35), y = (this.dei ? (f === 'chave' || f === 'fim' ? 1.3 : 0.95) : f === 'chave' || f === 'fim' ? 2.35 : 1.75) + sin(t * 1.7) * 0.08; L.p.x += (x - L.p.x) * (1 - exp(-dt * 2.2)); L.chao += (y - L.chao) * (1 - exp(-dt * 2)); L.passo(dt); L.p.y = L.chao; } this.tom?.passo(dt); if (this.tom) { const l = this.lugar.tom; this.tom.p.set(l.x, l.y, l.z); } if (this.cri?.c.raiz.visible) { this.cri.passo(dt); this.cri.p.y = this.cri.chao; }
    this.camera(dt); const F = this.flash, k = min(1, this.claro * 1.6); F.visible = k > 0.01; if (F.visible) { (F.material as THREE.MeshBasicMaterial).opacity = k; F.position.copy(this.m.cam.position).add(this.m.cam.getWorldDirection(v3()).multiplyScalar(4)); F.quaternion.copy(this.m.cam.quaternion); }
  }
  override acaba(): void { super.acaba(); this.ela.c.olhar.set(0, 0); this.tom?.larga(); this.leo?.larga(); this.cri?.larga(); for (const q of Object.values(gente)) if (q) { q.raiz.removeFromParent(); q.raiz.visible = true; q.humor = 'normal'; q.careta = ''; q.voando = false; } void gente.leleco?.poe('armadura', false, true); }
}
const APAGADA = new THREE.Color(0x6b5c8f), ACESA = new THREE.Color(0xff6b57), BOA = new THREE.Color(0xffd75e);
export const casteloDeLata: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'castelo', ceu: () => ceuPintado([...CORES_CEU]), nevoa: [0xcdb9ea, 45, 130], prepara: async () => { const [l, t, c] = await Promise.all([buscaGente('leleco'), buscaGente('tom'), buscaGente('crisinhe')]); gente = { leleco: l ?? undefined, tom: t ?? undefined, crisinhe: c ?? undefined }; await Promise.all([l?.poe('armadura', true, true), t?.poe('escudo', true, true), c?.poe('luva', true, true)]); if (l) l.extras.visorAberto = true; }, cria: (p) => new Castelo(p), antes, depois };
void mola;
