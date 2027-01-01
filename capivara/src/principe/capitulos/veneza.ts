/** Capítulo 4, Veneza: o dedo guia a gôndola. Na encruzilhada, a placa do meio mente: quem acha o caminho é o olho (o desenho na ponte) e o faro do Príncipe. O último passageiro é o próprio Crisinhe, perdido. */
import * as THREE from 'three';
import { economia } from '../../festas/obra';
import { buscaGente, comoBicho, type Pessoa } from '../../gente/ator';
import { Ator } from '../../jogos/ator';
import { macio, mistura, sorteio, um, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { ceuPintado } from '../../sonhos/base';
import { RodadaDele } from '../jogos/base';
import type { Roteiro } from './roteiros';
import { antes, depois } from './veneza-cena';
import { aguaDoCanal, CRUZA, emblema, encruzilhada, feira, florzinha, gondola, MEIO, NOMES, patos, pedaco, PEDACO, pier, placa, pontinha, poste, prato, remo, RUMO, type Emblema } from './veneza-pecas';

const { PI, sin, abs, min, max, sign, exp } = Math;
const TODOS = Object.keys(NOMES) as Emblema[], clampa = THREE.MathUtils.clamp;
/** Onde a gôndola espera se ninguém escolheu, onde ela encosta, e de onde cada um fica dentro dela. */
const PARA = 2.2, CAIS = 9.4, BANCO = v3(0.1, 0.1, 0.1), POPA = 1.02, PROA = -0.86;
type Boiando = 'poste' | 'feira' | 'patos' | 'flor';
interface Boia { tipo: Boiando; o: THREE.Object3D; x: number; s: number; r: number; meio: number; anda: number; fase: number; foi: boolean; bateu: boolean }
interface Gente { a: Ator; em: 'cais' | 'barco' | 'pulo' | 'fora'; p: THREE.Vector3; alt: number }
interface Cruz { s: number; cx: number; certo: -1 | 1; esq: Emblema; dir: Emblema; g: THREE.Group; setas: [THREE.Group, THREE.Group]; pratos: [THREE.Group, THREE.Group]; pontes: THREE.Group[]; depois: [THREE.Object3D[], THREE.Object3D[]]; placaCerta: boolean }

let vilao: Pessoa | null = null;

export class Veneza extends RodadaDele {
  private readonly mundo = new THREE.Group(); private readonly agua = aguaDoCanal(); private readonly barco = new THREE.Group(); private readonly remo = remo();
  private readonly ruas: THREE.Group[] = []; private coisas: { o: THREE.Object3D; s: number; l: number }[] = []; private boias: Boia[] = [];
  private readonly rotas: Emblema[][]; private viagem = 0; private passo_ = 0; private cruz!: Cruz;
  private gente: Gente[] = []; private balao = new THREE.Group(); private balaoT = 0;
  /** Quanto já andou, onde está de lado, o meio do canal de agora e a câmera. */
  dist = 0; x = 0.36; private cx = 0; private cam = 0; private vel = 0; private alvo = 0.36; private vira = 0; private sFim = -PEDACO; private tonto = 0; private avisou = false; private k = 0;
  /** O que está acontecendo: subindo no barco, remando, voltando do canal errado ou encostando. */
  fase: 'sobe' | 'rema' | 'volta' | 'desce' | 'fim' = 'sobe';
  /** O canal em que ela entrou (0 = ainda não escolheu). */
  lado: -1 | 0 | 1 = 0;

  constructor(p: Palco) {
    super(p, [0, POPA, PI], [0, PROA, PI], 0.46, [['ovelha', 9, 0, 0, 0.38], ['coelho', 9, 0, 0, 0.38], ['leao', 9, 0, 0, 0.38]], 0.42);
    const nv = p.nivel, passos = [[1, 1, 1], [1, 1, 2, 1], [2, 1, 2, 2]][nv]; let antes: Emblema | null = null;
    this.rotas = passos.map((n, i) => { const r: Emblema[] = []; while (r.length < n) { const fim = i === passos.length - 1 && r.length === n - 1, e: Emblema = fim ? 'sorvete' : um(TODOS.filter((q) => q !== antes && (q !== 'sorvete' || i < passos.length - 2))); r.push(e); antes = e; } return r; });
    this.total = passos.reduce((a, b) => a + b, 0); this.tolera = [2, 6]; p.meta(0, this.total); this.ajudaEm = [3.5, 8, 14][nv];
    for (let i = 0; i < (economia.leve ? 3 : 4); i++) this.ruas.push(pedaco(i));
    this.g.add(this.mundo, this.agua.o, this.barco, this.balao); this.barco.add(gondola(), this.remo);
    for (const a of this.turma) this.gente.push({ a, em: 'fora', p: v3(), alt: 0 });
    if (vilao) { vilao.poe('luva', true); vilao.humor = 'triste'; vilao.careta = ''; this.g.add(vilao.raiz); this.gente.push({ a: new Ator(comoBicho(vilao), 0.5), em: 'fora', p: v3(), alt: 0 }); }
    this.rua(0, -PEDACO); this.sFim = 0; this.perna([3, 4, 4][nv]); this.cais(0, 0, 1); this.espera(0, 1, 0); this.arruma(0);
    p.fala('pc_veneza1'); this.embarca(0.9);
  }
  /** 0 remando, 1 na encruzilhada: a câmera abre para caberem as duas pontes. */
  private abre = 0;
  vista() { const k = macio(this.abre), q = (a: number, b: number): number => a + (b - a) * k; return { alvo: v3(0, q(1.02, 1.4), q(-2, -3.1)), l: q(3.25, 5), a: q(5.2, this.m.medida.l > this.m.medida.a ? 8.4 : 6.6), de: v3(0, q(0.4, 0.34), 1) }; }
  private get quem(): Gente { const ult = this.viagem === this.rotas.length - 1; return ult && vilao ? this.gente[this.gente.length - 1] : this.gente[this.viagem % 3]; }
  private get quer(): Emblema { return this.rotas[this.viagem][this.passo_]; }
  /** O meio do canal em que ela está (ou no qual entrou). */
  private get meio(): number { return this.cx + this.lado * RUMO; }

  /* ---------- a cidade vai sendo montada na frente ---------- */
  private poeEm<T extends THREE.Object3D>(o: T, x: number, s: number, l = 1, y = 0): T { o.position.set(x, y, -s); this.mundo.add(o); this.coisas.push({ o, s, l }); return o; }
  private rua(x: number, s: number): THREE.Object3D { return this.poeEm(this.ruas[this.k++ % this.ruas.length].clone(), x, s, PEDACO); }
  /** Uma perna do passeio: `n` pedaços de canal e a encruzilhada no fim. */
  private perna(n: number): void {
    const de = this.sFim; for (let i = 0; i < n; i++) this.rua(this.cx, this.sFim + i * PEDACO); const s = this.sFim + n * PEDACO, cx = this.cx, certo = Math.random() < 0.5 ? -1 : 1, quer = this.quer;
    const outro = um(TODOS.filter((e) => e !== quer)), esq = certo < 0 ? quer : outro, dir = certo > 0 ? quer : outro, placaCerta = this.feito > 0 && Math.random() < [0.25, 0.4, 0.45][this.nivel];
    const g = this.poeEm(encruzilhada(this.k), cx, s, CRUZA), pl = placaCerta ? placa(esq, dir) : placa(dir, esq); pl.g.position.set(0, 0.1, -4.95); g.add(pl.g);
    const pratos = [-1, 1].map((q) => { const o = prato(q < 0 ? esq : dir); o.scale.setScalar(0.92); o.position.set(-q * 0.5, 2.5, 0.3); return o; }) as [THREE.Group, THREE.Group], pontes = [-1, 1].map((q, i) => { const o = pontinha(); o.position.set(q * RUMO, 0, -7.2); o.add(pratos[i]); g.add(o); return o; });
    const dep = [-1, 1].map((q) => [0, 1].map((i) => this.rua(cx + q * RUMO, s + CRUZA + i * PEDACO))) as [THREE.Object3D[], THREE.Object3D[]];
    this.cruz = { s, cx, certo, esq, dir, g, setas: pl.setas, pratos, pontes, depois: dep, placaCerta }; this.lado = 0; this.avisou = false; this.solta(max(de, this.dist) + (this.feito ? 4.5 : 3.6), s - 1.1); this.sFim = s + CRUZA + 2 * PEDACO;
  }
  /** O que boia no caminho: sempre sobra uma passagem larga. */
  private solta(de: number, ate: number): void {
    const nv = this.nivel, passo = [2.9, 2.35, 2][nv] * (1 - min(0.15, this.p.fase * 0.02)), tipos: Boiando[] = nv ? ['poste', 'feira', 'patos'] : ['poste', 'patos', 'feira']; let i = this.feito, faixa = 0;
    for (let s = de; s < ate; s += passo) {
      const t = tipos[i++ % 3], lados = mistura([-0.72, 0, 0.72].filter((q) => q !== faixa)), x = (faixa = lados[0]); const o = t === 'poste' ? poste(i) : t === 'feira' ? feira(i) : patos(), anda = t === 'poste' ? 0 : t === 'patos' ? [0.35, 0.55, 0.7][nv] : nv ? 0.34 : 0;
      this.boias.push({ tipo: t, o: this.poeEm(o, this.cx + x, s), x: this.cx + x, s, r: t === 'poste' ? 0.13 : t === 'feira' ? 0.4 : 0.3, meio: this.cx + (anda ? x * 0.55 : x), anda, fase: sorteio(0, 6), foi: false, bateu: false });
      const f = lados[1]; for (const q of [0, 0.5]) if (Math.random() < 0.8) this.boias.push({ tipo: 'flor', o: this.poeEm(florzinha(), this.cx + f, s + q), x: this.cx + f, s: s + q, r: 0.2, meio: this.cx + f, anda: 0, fase: sorteio(0, 6), foi: false, bateu: false });
    }
  }
  private cais(x: number, s: number, l: number): void { const o = this.poeEm(pier(), x + l * (MEIO - 0.28), s); o.scale.x = l; }
  /** O próximo passageiro fica esperando na calçada. */
  private espera(x: number, l: number, s: number): void { const q = this.quem; q.em = 'cais'; q.p.set(x + l * (MEIO + 0.02), 0.19, s - 0.5); q.a.angulo = -l * 0.7; q.a.c.raiz.visible = true; }

  /* ---------- quem sobe e quem desce ---------- */
  private pulo(q: Gente, para: THREE.Vector3, em: Gente['em'], fim: () => void): void {
    const de = q.em === 'barco' ? v3(this.x + BANCO.x, BANCO.y, this.dist - BANCO.z) : q.p.clone(); q.em = 'pulo'; this.m.som.fx('mole1', 0.22, 1.2);
    this.anima(0.62, (k) => { const a = macio(k); q.p.lerpVectors(de, para, a); q.alt = sin(k * PI) * 0.5; }, () => { q.em = em; q.alt = 0; this.m.som.fx(em === 'barco' ? 'agua1' : 'pouso', 0.2, 1.2); fim(); });
  }
  private embarca(atraso = 0.5): void {
    this.fase = 'sobe'; this.preso = 1e9; const q = this.quem, ult = this.viagem === this.rotas.length - 1 && !!vilao;
    const vai = (): void => this.pulo(q, v3(this.x + BANCO.x, BANCO.y, this.dist - BANCO.z), 'barco', () => { this.mostra(); this.fase = 'rema'; this.preso = 0; this.alvo = this.x; if (ult) vilao!.humor = 'normal'; });
    if (!ult) { this.depois(atraso, () => { q.a.c.agir('palmas'); this.depois(0.45, vai); }); return; }
    // o último é o Crisinhe: ele mesmo se perdeu
    this.depois(atraso, () => { vilao!.falar(3.6); this.p.fala('crisinhe_perdido', 'povo'); this.late('duas'); }); this.depois(atraso + 4, () => this.p.fala('pc_veneza3')); this.depois(atraso + 6.4, vai);
  }
  /** O balão em cima do passageiro, com aonde ele quer ir (um ou dois lugares, na ordem). */
  private mostra(): void {
    const r = this.rotas[this.viagem], b = this.balao; b.clear(); b.visible = true; r.forEach((e, i) => { if (i < this.passo_) return; const o = prato(e, i === this.passo_ ? 0x62b356 : 0xd8c7a8), n = r.length - this.passo_; o.scale.setScalar(i === this.passo_ ? 0.4 : 0.26); o.position.set(n > 1 ? (i === this.passo_ ? -0.2 : 0.36) : 0, 0, 0); b.add(o); });
    this.balaoT = 0; const [pt, it] = NOMES[this.quer]; this.p.letreiro(`${pt}! ${it}!`, v3(this.x - this.cam, 1.75, 0), '#fff3d8'); this.m.som.fx('pop2', 0.22, 1.1);
  }
  private encostou(): void {
    this.fase = 'desce'; this.preso = 1e9; const q = this.quem, l = this.lado || 1, ult = this.viagem === this.rotas.length - 1, c = this.cruz; this.balao.visible = false; this.m.som.fx('toc', 0.2, 0.8);
    this.pulo(q, v3(this.meio + l * (MEIO + 0.02), 0.19, c.s + CAIS + 1.5), 'cais', () => {
      q.a.angulo = -l * 0.6; q.a.c.agir('palmas'); this.p.letreiro('Grazie!', this.noMundo(q.p).add(v3(0, 1, 0)), '#ffffff'); this.late('feliz');
      if (ult) { this.fase = 'fim'; if (vilao) { vilao.humor = 'feliz'; void vilao.faz('comemora'); } this.depois(0.9, () => this.acertou(this.noMundo(q.p).add(v3(0, 0.7, 0)), 20)); return; }
      this.cx = this.meio; this.lado = 0; this.viagem++; this.passo_ = 0; this.espera(this.cx, l, c.s + CAIS); this.perna([1, 2, 2][this.nivel]); this.embarca();
    });
    if (!ult) { /* quem vem depois já aparece na calçada enquanto este desce */ }
  }

  /* ---------- remando ---------- */
  protected toca = (tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void => { if (tipo === 'sobe' || this.fase !== 'rema') return; const { l, a } = this.m.medida, lado = d.x / l - 0.5; if (this.noLargo() && d.y < a * 0.5) { if (abs(lado) > 0.08) this.alvo = this.cx + sign(lado) * (RUMO + 0.5); return; } const q = this.noPlano(d, 0.2); if (!q || q.z > 6) return; this.alvo = q.x + this.cam; }; // tocar lá no alto, na ponte, também escolhe o canal
  private noMundo(p: THREE.Vector3): THREE.Vector3 { return v3(p.x - this.cam, p.y, this.dist - p.z); }
  private noLargo(): boolean { return this.lado === 0 && this.dist > this.cruz.s - 0.1; }
  private rema(dt: number): void {
    const c = this.cruz, v = [1.75, 2.15, 2.6][this.nivel] * (1 + this.p.fase * 0.015), largo = this.noLargo(), meio = this.meio; let quer = v;
    // na encruzilhada ela vai devagar e espera a escolha
    if (largo) { quer = v * 0.72; if (abs(this.x - this.cx) < 1) quer = min(quer, max(0, (c.s + PARA - this.dist) * 2)); }
    const ultimo = this.passo_ === this.rotas[this.viagem].length - 1, chega = this.lado === c.certo && ultimo && this.dist > c.s + 6; if (chega) { quer = min(v, max(0.12, (c.s + CAIS - this.dist) * 1.7)); this.alvo = meio + this.lado * 0.36; }
    if (this.tonto > 0) { this.tonto -= dt; quer = this.tonto > 0.35 ? -0.7 : 0.3; }
    this.vel += (quer - this.vel) * (1 - exp(-dt * (this.tonto > 0 ? 9 : 3.2))); this.dist += this.vel * dt;
    const lim = largo ? RUMO + 0.6 : this.lado ? 0.55 : MEIO - 0.44, base = largo ? this.cx : meio, x0 = this.x, al = clampa(this.alvo, base - lim, base + lim); this.x += clampa((al - this.x) * (1 - exp(-dt * 5.5)), -3.4 * dt, 3.4 * dt); this.vira += ((this.x - x0) / max(dt, 1e-3) - this.vira) * (1 - exp(-dt * 6));
    if (largo && this.dist >= c.s + PARA - 0.15 && abs(this.x - this.cx) >= 1) { this.lado = this.x > this.cx ? 1 : -1; this.alvo = this.meio; }
    if (this.lado && this.dist > c.s + 7.9) this.afunda(c.pontes[this.lado < 0 ? 0 : 1], 2.6, 0.3);
    if (this.lado && this.lado !== c.certo && this.dist > c.s + 4.9) { this.enganou(); return; }
    if (this.lado === c.certo && !this.avisou && this.dist > c.s + 4.9) { this.avisou = true; this.achou(); }
    if (this.lado === c.certo && this.dist > c.s + CAIS - 0.06) { if (ultimo) { this.encostou(); return; } this.cx = this.meio; this.lado = 0; this.passo_++; this.mostra(); this.perna([1, 2, 2][this.nivel]); }
    if (!this.feito && !this.falou && this.dist > c.s - 4.2) { this.falou = true; this.p.fala('pc_veneza2'); }
    this.esbarra();
  }
  private falou = false;
  /** O que ficou entre a câmera e o barco sai da frente: desce depressa para dentro da água. */
  private afunda(o: THREE.Object3D, quanto: number, seg: number): void { if (o.userData.foi) return; o.userData.foi = true; const y = o.position.y; this.anima(seg, (k) => { o.position.y = y - quanto * k * k; }, () => { o.visible = false; o.userData.some = true; }); }
  private esbarra(): void {
    for (const b of this.boias) {
      if (b.foi) continue; const dz = b.s - this.dist, dx = b.x - this.x; if (dz < -1.5) { b.foi = true; continue; } if (dz > 1.6) continue;
      const larg = 0.34 * (1 - (abs(dz) / 1.7) ** 2.4), toca = abs(dx) < b.r + larg;
      if (b.tipo === 'flor') { if (toca || (abs(dx) < 0.42 && dz < 1)) { b.foi = true; const o = b.o; this.p.ganha(3, this.noMundo(v3(b.x, 0.4, b.s)), '#ffc4d6'); this.m.som.fx('pop1', 0.22, 1.2 + Math.random() * 0.2); this.some(o, 0, 0.22); } continue; }
      if (!toca) continue;
      if (!b.bateu) { b.bateu = true; this.tonto = 0.75; this.vel = -0.9; this.faz('sacode'); this.errou(); this.m.som.fx(b.tipo === 'patos' ? 'pop3' : 'toc', 0.3, b.tipo === 'patos' ? 0.7 : 0.7); this.m.som.fx('agua2', 0.16, 1.2); this.respinga(b); if (b.tipo !== 'poste') { const para = b.meio, de = b.x, ate = clampa(this.x + (dx >= 0 ? 1 : -1) * 1.15, this.cx - MEIO + b.r, this.cx + MEIO - b.r); void para; b.anda = 0; this.anima(0.7, (k) => { b.x = de + (ate - de) * macio(k); }); } }
      // ninguém atravessa ninguém: a gôndola escorrega para o lado livre
      const falta = b.r + larg - abs(dx), para = dx >= 0 ? -1 : 1; if (b.tipo === 'poste') { this.x += para * min(falta, 0.05); if (sign(this.alvo - b.x) !== para) this.alvo = b.x + para * 0.62; if (abs(this.x - this.cx) > MEIO - 0.4) { this.x = this.cx + sign(this.x - this.cx) * (MEIO - 0.4); } }
    }
  }
  private respinga(b: Boia): void { const o = this.noMundo(v3(b.x, 0.12, b.s)); for (let i = 0; i < 12; i++) this.m.solta('agua', o.clone(), sorteio(0.03, 0.06), v3(sorteio(-0.9, 0.9), sorteio(0.8, 1.9), sorteio(-0.5, 0.7)), 0.7, 3.4); }
  private achou(): void {
    const c = this.cruz, i = c.certo < 0 ? 0 : 1, o = c.pratos[i], ponto = this.noMundo(v3(c.cx + c.certo * (RUMO - 0.5), 2.5, c.s + 6.9)), ultimo = this.feito + 1 >= this.total; this.acertou(ponto, 10, !ultimo);
    this.anima(0.8, (k) => { o.rotation.z = sin(k * PI * 4) * 0.14 * (1 - k); o.position.y = 2.5 + sin(k * PI) * 0.3; o.scale.setScalar(0.92 * (1 + sin(k * PI) * 0.16)); }); if (this.feito % 2) this.late('feliz');
    if (!c.placaCerta) { const [a, b] = c.setas, ya = a.position.y, yb = b.position.y; this.m.som.fx('tique', 0.3, 1.3); this.anima(0.6, (k) => { const q = macio(k); a.rotation.y = q * PI; b.rotation.y = q * PI; a.position.y = ya + (yb - ya) * q; b.position.y = yb + (ya - yb) * q; }); } // a placa volta a dizer a verdade
  }
  private enganou(): void {
    const c = this.cruz, e = this.lado < 0 ? c.esq : c.dir, [pt] = NOMES[e], de = this.dist, x0 = this.x, ate = c.s + 0.5, q = this.quem; this.fase = 'volta'; this.preso = 1e9; this.errou(); this.p.letreiro(`Opa! ${pt}!`, v3(x0 - this.cam, 1.9, -1), '#ffffff'); this.late('triste'); q.a.c.agir('olha');
    this.m.som.fx('agua3', 0.18, 0.9); this.anima(1.5, (k) => { const a = macio(k); this.dist = de + (ate - de) * a; this.x = x0 + (this.cx - x0) * macio(max(0, k * 1.6 - 0.6)); this.vel = 0; }, () => { this.lado = 0; this.alvo = this.x = this.cx; this.fase = 'rema'; this.preso = 0; this.parada = this.ajudaEm * 0.5; }, 0.5);
  }

  gesto(): Gesto | null {
    if (this.fase !== 'rema' || this.lado || this.dist < this.cruz.s + 0.2) return null; const c = this.cruz; return { de: this.noMundo(v3(c.cx + c.certo * (RUMO - 0.5), 2.5, c.s + 6.9)) };
  }
  /** O jeito certo de guiar: a passagem livre mais perto, e na encruzilhada o canal certo. */
  piloto(): void {
    if (this.fase !== 'rema') return; if (this.noLargo()) { this.alvo = this.cx + this.cruz.certo * RUMO; return; } if (this.lado) return;
    const vem = this.boias.filter((b) => b.tipo !== 'flor' && !b.foi && b.s - this.dist > -1.3 && b.s - this.dist < 2.5); if (!vem.length) return;
    let [melhor, nota] = [this.x, -1e9]; for (let i = -9; i <= 9; i++) { const x = this.cx + i * 0.1, folga = min(...vem.map((b) => abs((b.anda ? b.meio + sin((this.t + 0.5) * b.anda * 1.3 + b.fase) * 0.45 : b.x) - x) - b.r - 0.34)), n = min(folga, 0.25) * 10 - abs(x - this.x) * 0.5; if (n > nota) { nota = n; melhor = x; } } this.alvo = melhor;
  }

  private arruma(dt: number): void {
    const t = this.t, largo = this.noLargo() || this.fase === 'volta', meio = largo ? this.cx : this.meio, fora = this.x - meio, cam = meio + (largo ? sign(fora) * max(0, abs(fora) - 0.9) * 1.1 : fora * 0.45); this.cam += dt ? (cam - this.cam) * (1 - exp(-dt * 4)) : cam - this.cam;
    this.mundo.position.set(-this.cam, 0, this.dist); this.agua.anda(this.cam, this.dist, t);
    const b = this.barco, x = this.x - this.cam, y = sin(t * 1.9) * 0.014, rola = clampa(this.vira * 0.05, -0.12, 0.12) + sin(t * 1.3) * 0.012; b.position.set(x, y, 0); b.rotation.set(0, clampa(-this.vira * 0.16, -0.36, 0.36), -rola);
    b.updateMatrixWorld(true); const em = (q: Ator, z: number, yy: number, xx = 0): void => { const w = b.localToWorld(v3(xx, yy, z)); q.chao = w.y; q.p.set(w.x, w.y, w.z); };
    em(this.ela, POPA, 0.15, -0.14); em(this.dog, PROA, 0.32, -0.1); const giro = b.rotation.y; this.ela.angulo = PI - 0.5 + giro; const forca = this.fase === 'rema' ? 1 : 0.25, r = t * 2.6; this.alcance = 0.55 + sin(r) * 0.22 * forca; this.bracoE = 0.5 + sin(r) * 0.2 * forca;
    this.remo.position.set(0.3, 0.62, POPA - 0.12); this.remo.rotation.set(0.35 + sin(r) * 0.34 * forca, 0, 0.3 + Math.cos(r) * 0.06 * forca);
    // o faro: na encruzilhada ele vira a cabeça para o lado certo
    const ajuda = this.noLargo() && this.fase === 'rema' && this.parada > this.ajudaEm * 0.45, c = this.cruz; this.dog.angulo += ((ajuda ? PI - c.certo * 0.75 : PI - 0.25 * sin(t * 0.5)) + giro - this.dog.angulo) * (dt ? 1 - exp(-dt * 5) : 1); if (ajuda && !this.apontou) { this.apontou = true; this.late('chama'); } if (!this.noLargo()) this.apontou = false;
    for (const q of this.gente) { if (q.em === 'fora') { q.a.c.raiz.visible = false; continue; } if (q.em === 'barco') { em(q.a, BANCO.z, BANCO.y); q.a.angulo = giro * 0.6 + sin(t * 0.6) * 0.18; } else { const w = this.noMundo(q.p); q.a.chao = w.y + q.alt; q.a.p.set(w.x, w.y + q.alt, w.z); q.a.c.raiz.visible = w.z < 5; if (w.z > 5) q.em = 'fora'; } }
    if (this.balao.visible) { this.balaoT += dt; const q = this.quem, s = this.cam; void s; this.balao.position.set(x + 0.3, 1.3 + sin(t * 2) * 0.02, BANCO.z - 0.1); this.balao.scale.setScalar(min(1, this.balaoT * 4)); this.balao.rotation.x = -0.45; void q; }
  }
  private apontou = false;
  protected roda(dt: number): void {
    if (this.fase === 'rema') this.rema(dt); else if (this.fase !== 'volta') { this.vel *= exp(-dt * 4); this.vira *= exp(-dt * 4); if (this.fase === 'sobe' && this.viagem) this.alvo = this.x; }
    for (const b of this.boias) { if (b.anda) { const x0 = b.x; b.x = b.meio + sin(this.t * b.anda * 1.3 + b.fase) * 0.45; if (b.tipo === 'patos') b.o.rotation.y = b.x > x0 ? 0 : PI; } b.o.position.x = b.x; if (b.tipo !== 'poste') b.o.position.y = sin(this.t * 2 + b.fase) * 0.015; }
    const perto = (this.lado === 0 || this.fase === 'volta') && this.dist > this.cruz.s - 2.6 && this.fase !== 'sobe'; const abre = clampa(this.abre + (perto ? dt / 1.1 : -dt / 1.3), 0, 1); if (abre !== this.abre) { this.abre = abre; this.m.enquadra(); }
    this.arruma(dt);
    // o que ficou para trás sai da memória da tela; o que está longe espera
    for (let i = this.coisas.length - 1; i >= 0; i--) { const c = this.coisas[i], z = this.dist - c.s - c.l; if (z > 7) { c.o.removeFromParent(); this.coisas.splice(i, 1); } else c.o.visible = this.dist - c.s > -30 && !c.o.userData.some; }
    if (this.lado === 0 && this.dist > this.cruz.s - 1.5) for (const c of this.coisas) if (c.s + c.l <= this.cruz.s + 0.1 && c.l === PEDACO) this.afunda(c.o, 6, 0.5);
    this.boias = this.boias.filter((b) => this.dist - b.s < 7); for (const q of this.gente) if (q === this.gente[this.gente.length - 1] && vilao) q.a.passo(dt);
  }
  override acaba(): void { super.acaba(); if (vilao) { this.gente[this.gente.length - 1].a.larga(); vilao.raiz.removeFromParent(); vilao.humor = 'normal'; vilao.careta = ''; } }
}
export const veneza: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'jogo', ceu: () => ceuPintado(['#f3dccb', '#f3dccb', '#f3dccb', '#f3dccb', '#f3dccb', '#f3dccb', '#eadcd2', '#b6d8e6']), nevoa: [0xf3dccb, 18, 44], prepara: async () => { vilao = await buscaGente('crisinhe'); }, cria: (p) => new Veneza(p), antes, depois };
export { emblema };
