/** Capítulo 10, China: o Crisinhe não quis esperar a festa, estalou os dedos e apagou as lanternas da muralha. A criança leva a pipa-dragão pelo céu e acende uma por uma, dá voltas nas lanternas das torres, espera os foguetes passarem e, no fim, desenrola o Crisinhe com calma: com pressa, a linha aperta. */
import * as THREE from 'three';
import { buscaGente, comoBicho, type Pessoa } from '../../gente/ator';
import { Ator } from '../../jogos/ator';
import { macio, sorteio, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { ceuPintado } from '../../sonhos/base';
import { RodadaDele } from '../jogos/base';
import { antes, depois } from './china-cena';
import { Aviso, caixote, Dragao, foguete, lanterna, Linha, lua, montanhas, muralha, nuvem, pinheiro, torre, varal, volta, type Lanterna } from './china-pecas';
import { buscaPanda, Panda } from './panda';
import type { Roteiro } from './roteiros';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2, sign } = Math;
/** O plano onde a pipa voa, o tamanho de gente e o passo entre as torres. */
const Z = 0.35, GENTE = 0.58, VOO = 2.5;
type Fase = 'voa' | 'roda' | 'vai' | 'no' | 'solta' | 'fim';
interface Luz { l: Lanterna; x: number; y: number; f: number; feita: boolean }
interface Chuva { o: THREE.Group; x: number; y: number; f: number; anda: number; molha: number }
interface Campo { alvo: THREE.Vector3; l: number; a: number; de: THREE.Vector3 }
let gente: { crisinhe?: Pessoa } = {};

export class China extends RodadaDele {
  readonly etapas = 3; etapa = 0; fase: Fase = 'voa'; private readonly dei: boolean; /** O quanto a tela é comprida: 0 a 1. */ private readonly alta: number;
  private readonly X: number[] = []; private readonly voos: number[]; private readonly rodas: number[]; private readonly nos: number; readonly drag: Dragao; private readonly panda = new Panda(); private readonly longe = new THREE.Group(); private readonly cri: Ator | null;
  private readonly torres: { t: ReturnType<typeof torre>; v: ReturnType<typeof varal> }[] = []; /** As lanternas do céu de agora. */ luzes: Luz[] = []; nuvens: Chuva[] = [];
  /** Para onde a pipa vai, e se tem dedo na tela. */ private readonly alvo = v3(); private dedoNa = false; /** Por onde ela passou, para achar a volta que fecha. */ risco: THREE.Vector3[] = [];
  private sx = 0; private vx = 0; private prox = 0; private falta = 0; private faltaR = 0; private nasceu = 0;
  private readonly foguete = foguete(); private readonly caixa = caixote(); private readonly aviso = new Aviso(); private fg: { fase: 'espera' | 'avisa' | 'voa'; t: number; de: THREE.Vector3; ate: THREE.Vector3; bateu: boolean } = { fase: 'espera', t: 3, de: v3(), ate: v3(), bateu: false }; private disse = false;
  /** A linha que enrolou o Crisinhe. */ linha: Linha | null = null; onde = 0; quero = 0; private puxa = false; quem = 0; private readonly voltas: THREE.Group[] = []; private aperta = 0;
  private readonly c: Campo; private cam: Campo; private vel = 2.6; private festeja = 0; private subindo: { l: Lanterna; v: number; f: number }[] = [];

  constructor(p: Palco) {
    super(p, [-0.62, 0.3, 1.2], [0.06, 0.52, 1.3], 0.44, [], 0.5);
    const n = p.nivel, { l, a } = this.m.medida; this.dei = l > a; this.alta = this.dei ? 0 : min(1, max(0, (a / l - 1.6) / 0.5)); this.voos = [[4, 4, 5], [5, 5, 6], [6, 6, 7]][n]; this.rodas = [[2, 3, 3], [3, 4, 4], [4, 4, 5]][n]; this.nos = [2, 3, 4][n]; this.total = this.voos.reduce((q, b) => q + b, 0) + this.rodas.reduce((q, b) => q + b, 0) + this.nos; this.ajudaEm = [4, 9, 16][n]; this.tolera = [[3, 8], [3, 8], [3, 7]][n] as [number, number];
    let x = 0; for (const q of this.voos) { x += q * VOO + (this.dei ? 7.5 : 6); this.X.push(x); } const fim = x + 14;
    this.g.add(muralha((q) => this.h(q), -12, fim)); this.longe.add(montanhas(-30, 34)); const lu = lua(); lu.position.set(this.dei ? 7 : 3.4, this.dei ? 8.5 : 12.5, -42); this.longe.add(lu); this.g.add(this.longe);
    this.X.forEach((q, i) => { const t = torre(), lado = i % 2 ? 1 : -1, tx = q + lado * (this.dei ? 4.1 : 2.15); t.g.position.set(tx, this.h(tx) - 0.12, -2); t.g.scale.setScalar(0.86); const v = varal([tx - lado * 1.25, this.h(q) + 2.1, -1.3], [q - lado * (this.dei ? 5 : 2.7), this.h(q) + 1.75, -1.3], this.dei ? 9 : 6, 0.4); this.g.add(t.g, v.g); this.torres.push({ t, v }); });
    for (let i = 0, q = -7; q < fim - 2; i++, q += sorteio(3.4, 5.4)) { if (this.X.some((w, k) => abs(w + (k % 2 ? 1 : -1) * (this.dei ? 4.1 : 2.15) - q) < 2)) continue; const o = pinheiro(i); o.position.set(q, this.h(q) - 0.5, -1.85 - (i % 2) * 0.4); o.scale.setScalar(sorteio(0.75, 1)); this.g.add(o); }
    this.drag = new Dragao([13, 14, 15][n], 48); this.drag.poe(0.6, 2.6, Z); this.alvo.set(0.6, 2.6, Z); this.g.add(this.drag.g, this.panda.raiz, this.foguete, this.caixa, this.aviso.o); this.foguete.visible = this.caixa.visible = false; this.foguete.traverse((o) => { o.raycast = () => {}; }); this.panda.raiz.scale.setScalar(0.5);
    const c = gente.crisinhe; if (c) { c.humor = 'feliz'; c.careta = ''; c.raiz.visible = false; this.g.add(c.raiz); } this.cri = c ? new Ator(comoBicho(c), GENTE).poe(0, 0, 0) : null;
    this.cam = this.c = this.campoDe('voa'); p.meta(0, this.total); this.voa(); p.fala('pc_ch1');
  }
  /** A altura da muralha: plana nas torres, e sobe e desce no caminho. */
  h(x: number): number { let p = 1; for (const q of [0, ...this.X]) p = min(p, macio(min(1, max(0, (abs(x - q) - 3) / 2.6)))); return (sin(x * 0.52) * 0.42 + sin(x * 0.23 + 1.3) * 0.34) * p; }

  /* ---------- a câmera ---------- */
  private campoDe(q: 'voa' | 'roda' | 'no'): Campo {
    const d = this.dei, al = this.alta, x = q === 'voa' ? this.sx + (d ? 2.2 : 0.95) : this.X[min(this.etapa, 2)], y = this.h(x);
    if (q === 'no') return { alvo: v3(x, y + (d ? 1.75 : 2.3 + al * 1.35), 0), l: d ? 8.4 : 4.5, a: d ? 4 : 5.9 + al * 0.7, de: v3(0, 0.06, 1) };
    return { alvo: v3(x, y + (d ? 2.15 : 2.75 + al * 1.35), 0), l: d ? 9.2 : 4.75, a: d ? 4.9 : 6.7 + al * 1.3, de: v3(0, 0.05, 1) };
  }
  vista() { return this.c; }
  private camera(dt: number): void { if (this.fase === 'voa') this.cam = this.campoDe('voa'); const k = this.fase === 'voa' ? 1 - exp(-dt * 6) : 1 - exp(-dt * this.vel), c = this.c, b = this.cam; c.alvo.lerp(b.alvo, k); c.de.lerp(b.de, k); c.l += (b.l - c.l) * k; c.a += (b.a - c.a) * k; this.m.enquadra(); }
  /** Os limites do céu onde a pipa cabe. */
  private ceu(): { x0: number; x1: number; y0: number; y1: number } { const c = this.cam, m = this.m.medida, a = max(c.a, c.l / (m.l / m.a)), l = a * (m.l / m.a), y = c.alvo.y; return { x0: c.alvo.x - l / 2 + 0.5, x1: c.alvo.x + l / 2 - 0.72, y0: this.h(c.alvo.x) + 1.35, y1: min(y + a / 2 - (this.dei ? 1.05 : 1.45), this.h(c.alvo.x) + (this.fase === 'voa' ? 5.7 : 6.6)) }; }

  /* ---------- voando pela muralha ---------- */
  private voa(): void { this.fase = 'voa'; this.falta = this.voos[this.etapa]; this.nasceu = 0; this.prox = this.sx + (this.dei ? 7 : 4.4); this.preso = 0.5; this.caixa.visible = false; if (!this.etapa) this.pandaVai(); }
  /** O panda nunca corre: quando a gente chega, ele já está lá, mastigando. */
  private pandaVai(): void { const x = this.X[this.etapa], k = this.dei ? 1.6 : 1; this.panda.raiz.position.set(x + (this.etapa === 2 ? 1.62 : 0.3) * k, this.h(x), -0.46); this.panda.raiz.rotation.y = this.etapa === 2 ? -0.35 : -0.1; }
  private poeLuz(x: number, y: number, atraso = 0): Luz { const l = lanterna(0.92); l.g.position.set(x, y, Z); this.g.add(l.g); this.cresce(l.g, atraso, 0.42, 0.92); const q: Luz = { l, x, y, f: Math.random() * 7, feita: false }; this.luzes.push(q); return q; }
  /** A chama passa do dragão para a lanterna. */
  private acende(q: Luz, vale = 10): void {
    if (q.feita) return; q.feita = true; q.l.acende(true); this.anima(0.4, (k) => q.l.g.scale.setScalar(0.92 * (1 + sin(k * PI) * 0.28))); this.acertou(v3(q.x, q.y + 0.35, Z), vale); this.m.som.fx('carrilhao', 0.16, 0.9 + (this.feito % 6) * 0.07); for (let i = 0; i < 7; i++) this.m.solta('brilho', v3(q.x + sorteio(-0.25, 0.25), q.y + sorteio(-0.25, 0.25), Z + 0.2), sorteio(0.05, 0.1), v3(sorteio(-0.9, 0.9), sorteio(-0.2, 1.1), 0.1), 0.7, 0.4); this.drag.cresce();
  }
  private voando(dt: number): void {
    const X = this.X[this.etapa], fim = this.falta <= 0, v = fim ? 3.4 : [1.75, 2.1, 2.45][this.nivel] * (this.dei ? 1.15 : 1); this.vx += (v - this.vx) * (1 - exp(-dt * 2.5)); this.sx += this.vx * dt; const alem = this.campoDe('voa').alvo.x - this.sx;
    // uma lanterna de cada vez, ora em cima, ora embaixo; a que passa volta mais para a frente
    const s = this.ceu(), parado = !fim && this.sx + alem > X - 0.6; if (this.etapa && abs(this.panda.raiz.position.x - this.sx) > (this.dei ? 8 : 4.6) && abs(this.panda.raiz.position.x - X) > 4) this.pandaVai(); if (!fim && !parado && this.sx + (this.dei ? 6.6 : 3.6) > this.prox) { const faltam = this.falta - this.luzes.filter((q) => !q.feita).length; if (faltam > 0) { const k = this.nasceu++, alt = k % 2 ? sorteio(0.62, 0.95) : sorteio(0.1, 0.42); this.poeLuz(this.prox, this.h(this.prox) + 1.55 + (s.y1 - s.y0) * alt * 0.94); if (this.nivel && k % 3 === 2) this.poeNuvem(this.prox + VOO * 0.5, this.h(this.prox) + 1.5 + (s.y1 - s.y0) * sorteio(0.3, 0.7), this.nivel > 1 ? 0.7 : 0.35); } this.prox += VOO; }
    for (const q of this.luzes) if (!q.feita && hypot(q.x - this.drag.p.x, q.l.g.position.y - this.drag.p.y) < 0.52) { this.acende(q); this.falta--; this.parada = 0; }
    this.luzes = this.luzes.filter((q) => { if (q.x > this.sx - (this.dei ? 7 : 4.6)) return true; q.l.g.removeFromParent(); return false; }); this.nuvens = this.nuvens.filter((q) => { if (q.x > this.sx - (this.dei ? 7 : 4.6)) return true; q.o.removeFromParent(); return false; });
    for (const q of this.nuvens) if (q.molha <= 0 && hypot(q.x - this.drag.p.x, q.o.position.y - this.drag.p.y) < 0.5) { q.molha = 1.6; this.molhou(q); }
    // a torre ficou para trás do caminho: se ainda falta lanterna, ela espera mais um pouquinho
    if (parado) { this.sx = X - 0.6 - alem; this.vx = 0; if (!this.luzes.some((q) => !q.feita)) this.poeLuz(sorteio(s.x0 + 0.4, s.x1 - 0.3), sorteio(s.y0 + 0.3, s.y1 - 0.2)); }
    if (fim && this.sx + alem >= X - 0.02) { this.sx = X - alem; this.vx = 0; this.chegou(); }
  }
  private poeNuvem(x: number, y: number, anda = 0): void { const o = nuvem(this.nuvens.length + this.etapa); o.position.set(x, y, Z); this.g.add(o); this.cresce(o, 0, 0.4); this.nuvens.push({ o, x, y, f: Math.random() * 7, anda, molha: 0 }); }
  private molhou(q: Chuva): void { this.drag.tonteia(); this.errou(); this.m.som.fx('trovao', 0.07, 1.5); this.m.som.fx('agua2', 0.2, 1.1); this.p.letreiro('Desvie da chuva!', v3(q.x, q.y + 0.55, Z), '#e6f1ff'); for (let i = 0; i < 9; i++) this.m.solta('agua', v3(q.x + sorteio(-0.3, 0.3), q.y - 0.25, Z + 0.1), sorteio(0.03, 0.06), v3(sorteio(-0.2, 0.2), -1, 0.1), 0.7, 2.4); this.zera(); }

  /* ---------- dando a volta nas lanternas ---------- */
  private chegou(): void {
    this.fase = 'roda'; this.cam = this.campoDe('roda'); this.vel = 2.6; this.preso = 0.5; this.parada = 0; this.zera(); this.faltaR = this.rodas[this.etapa]; for (const q of this.luzes) { const g = q.l.g; this.some(g, 0, 0.4); } this.luzes = []; for (const q of this.nuvens) this.some(q.o, 0, 0.3); this.nuvens = [];
    this.p.fala(this.etapa ? 'pc_ch2b' : 'pc_ch2'); void this.panda.faz('acena'); this.enche();
    // o Crisinhe, com a caixa de foguetes dele
    if (this.nivel || this.etapa) { const x = this.X[this.etapa], k = this.dei ? 1.6 : 1, u = this.etapa === 2, cx = x + (u ? 0.82 : 1.8) * k; this.caixa.position.set(cx, this.h(cx), 0.42); this.caixa.visible = true; this.cresce(this.caixa, 0.2); const c = this.cri; if (c) { c.c.raiz.visible = true; c.chao = this.h(cx); c.poe(cx - 0.62, 0.2, -0.25); void gente.crisinhe?.faz('ri'); } this.fg.fase = 'espera'; this.fg.t = 2.6; }
  }
  /** As lanternas da torre, cada uma com espaço para a volta; nos níveis mais altos, uma nuvem fica no meio. */
  private enche(): void {
    const s = this.ceu(), n = this.faltaR, l: { x: number; y: number }[] = [], r = this.dei ? 1.35 : 1.28, nu = this.nivel ? min(this.nivel, this.etapa + (this.nivel > 1 ? 1 : 0)) : 0;
    for (let i = 0, t = 0; i < n + nu && t < 900; t++) { const f = 1 - t / 1600, q = { x: sorteio(s.x0 + 0.42, s.x1 - 0.42), y: sorteio(s.y0 + 0.5, s.y1 - 0.42) }; if (l.every((w) => hypot(w.x - q.x, w.y - q.y) > r * f) && hypot(q.x - this.drag.p.x, q.y - this.drag.p.y) > 0.75 * f) { l.push(q); i++; } }
    l.forEach((q, i) => { if (i < n) this.poeLuz(q.x, q.y, 0.1 + i * 0.14); else this.poeNuvem(q.x, q.y); });
  }
  private zera(): void { this.risco = [this.drag.p.clone()]; }
  /** Cada passinho da cabeça entra no desenho; quando a linha fecha, acende o que ficou dentro. */
  private desenha(): void {
    const l = this.risco, p = this.drag.p, u = l[l.length - 1]; if (!u) { this.zera(); return; } if (hypot(p.x - u.x, p.y - u.y) < 0.09) return; l.push(p.clone()); const maxi = Math.ceil((this.drag.comp + 1.4) / 0.09); if (l.length > maxi) l.splice(0, l.length - maxi);
    const n = l.length - 1; let ac = 0; for (let j = n - 1; j >= 1; j--) { ac += hypot(l[j + 1].x - l[j].x, l[j + 1].y - l[j].y); if (ac < 1.15) continue; const cruza = corta(l[n - 1], l[n], l[j - 1], l[j]), perto = ac > 1.7 && hypot(l[j].x - p.x, l[j].y - p.y) < 0.34; if (!cruza && !perto) continue; const poli = l.slice(j); if (area(poli) < 0.16) continue; this.fecha(poli); return; }
  }
  private fecha(poli: THREE.Vector3[]): void {
    const nu = this.nuvens.find((q) => dentro(poli, q.o.position)), lz = this.luzes.filter((q) => !q.feita && dentro(poli, q.l.g.position)); if (!nu && !lz.length) { this.zera(); return; }
    if (nu) { nu.molha = 1.6; this.molhou(nu); return; } for (let i = 0; i < poli.length; i += 3) this.m.solta('brilho', poli[i].clone(), sorteio(0.05, 0.09), v3(0, 0.25, 0.1), 0.6, 0); lz.forEach((q, i) => this.depois(i * 0.12, () => this.acende(q, 20))); this.faltaR -= lz.length; this.parada = 0; if (lz.length > 1) this.p.letreiro(lz.length > 2 ? 'Três de uma vez!' : 'Duas de uma vez!', this.drag.p.clone().add(v3(0, 0.6, 0)), '#fff0c0'); this.zera(); if (this.faltaR <= 0) { this.preso = 1e9; this.depois(0.5 + lz.length * 0.12, () => this.torreAcesa()); }
  }
  private torreAcesa(): void {
    const t = this.torres[this.etapa]; t.t.acende(true); t.v.acende(true); this.m.som.fx('estrelas', 0.3, 1); this.festeja = 2; this.late('feliz'); this.lulu.faz('pula'); void this.panda.faz('palmas'); this.aviso.o.visible = this.foguete.visible = false; this.fg.fase = 'espera'; this.fg.t = 9; for (const q of this.nuvens) this.some(q.o, 0.1, 0.4); this.nuvens = [];
    for (const q of this.luzes) { this.subindo.push({ l: q.l, v: sorteio(0.5, 0.9), f: q.f }); } this.luzes = []; const c = this.cri; if (c && c.c.raiz.visible && this.etapa < 2) { void gente.crisinhe?.faz('nega'); this.depois(0.9, () => { this.some(this.caixa, 0, 0.3, () => { this.g.add(this.caixa); this.caixa.visible = false; }); c.vai(c.p.x + 7, 0.1, 3.4, () => { c.c.raiz.visible = false; }); }); }
    this.depois(1.5, () => { this.etapa++; if (this.etapa < this.etapas) { this.sx = this.X[this.etapa - 1] - (this.campoDe('voa').alvo.x - this.sx); this.voa(); } else { this.etapa = 2; this.enrolou(); } });
  }

  /* ---------- os foguetes ---------- */
  private foguetes(dt: number): void {
    const f = this.fg, c = this.cri; if (this.fase !== 'roda' || !this.caixa.visible) { this.foguete.visible = this.aviso.o.visible = false; return; } f.t -= dt;
    if (f.fase === 'espera') { if (f.t > 0 || this.preso > 0) return; const s = this.ceu(); f.de.copy(this.caixa.position).add(v3(0, 0.55, Z - 0.15)); const alvo = this.drag.p; let dx = alvo.x - f.de.x + sorteio(-0.5, 0.5), dy = max(0.8, alvo.y - f.de.y); const d = hypot(dx, dy); dx /= d; dy /= d; const k = (s.y1 + 1.9 - f.de.y) / max(0.35, dy); f.ate.set(f.de.x + dx * k, f.de.y + dy * k, Z); f.fase = 'avisa'; f.t = [1.7, 1.35, 1.1][this.nivel]; f.bateu = false; void gente.crisinhe?.faz('aponta'); this.m.som.fx('tique', 0.3, 0.8); if (!this.disse) { this.disse = true; this.p.fala('pc_ch4'); } }
    else if (f.fase === 'avisa') { this.aviso.mostra(f.de, f.ate, this.t); if (f.t <= 0) { f.fase = 'voa'; f.t = 0; this.aviso.o.visible = false; this.foguete.visible = true; this.foguete.rotation.z = atan2(f.ate.y - f.de.y, f.ate.x - f.de.x) - PI / 2; this.m.som.fx('vupt2', 0.24, 1.1); } }
    else { const k = -f.t / 0.95; this.foguete.position.lerpVectors(f.de, f.ate, min(1, k * k * 0.5 + k * 0.5)); const q = this.foguete.position; if (Math.random() < 0.6) this.m.solta('brilho', q.clone().add(v3(sorteio(-0.05, 0.05), -0.2, 0)), 0.05, v3(sorteio(-0.2, 0.2), -0.6, 0), 0.4, 0);
      if (!f.bateu) { const r = this.drag.rodas; let b = hypot(q.x - this.drag.p.x, q.y - this.drag.p.y) < 0.42; for (let i = 0; i < this.drag.n && !b; i += 2) b = hypot(q.x - r[i].x, q.y - r[i].y) < 0.26; if (b && this.preso <= 0) { f.bateu = true; this.drag.tonteia(); this.errou(); this.m.som.fx('boing', 0.2, 0.8); this.p.letreiro('Espere ele passar!', this.drag.p.clone().add(v3(0, 0.6, 0)), '#fff3d8'); this.zera(); } }
      if (k >= 1) { this.estoura(this.foguete.position, 16); this.foguete.visible = false; f.fase = 'espera'; f.t = [4.2, 3.2, 2.3][this.nivel]; if (c) void gente.crisinhe?.faz('comemora'); } }
  }
  private estoura(q: THREE.Vector3, n: number): void { this.m.som.fx('pop2', 0.2, 0.7); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, v = sorteio(1.1, 1.9); this.m.solta(i % 4 ? 'brilho' : 'coracao', v3(q.x, min(q.y, this.cam.alvo.y + this.cam.a / 2 - 0.9), Z), sorteio(0.07, 0.13), v3(cos(a) * v, sin(a) * v, 0), 0.9, 0.7); } }

  /* ---------- a linha enrolada ---------- */
  private enrolou(): void {
    const c = this.cri, x = this.X[2], y = this.h(x); this.fase = 'vai'; this.preso = 1e9; this.cam = this.campoDe('no'); this.vel = 2; this.some(this.caixa, 0, 0.3, () => { this.g.add(this.caixa); this.caixa.visible = false; }); this.ela.vai(x - (this.dei ? 2.7 : 1.6), 0.3, 2.2); this.dog.vai(x - (this.dei ? 1.9 : 0.98), 0.62, 2.2);
    if (c) { c.c.raiz.visible = true; c.chao = y; if (!this.nivel && !this.etapa) c.poe(x, 0.05, 0); else c.vai(x, 0.05, 1.6, () => { c.angulo = 0; }); this.anima(0.6, (k) => { c.escala = GENTE * (1 + 0.28 * k); }); const q = gente.crisinhe!; q.careta = 'medo'; q.humor = 'triste'; void q.faz('susto'); } this.m.som.fx('vupt3', 0.26, 0.9);
    for (let i = 0; i < this.nos; i++) { const o = volta(0.27 + (i % 2) * 0.03, i); o.position.set(x, y + 0.2 + (i * 0.5) / max(1, this.nos - 1), 0.05); this.g.add(o); this.cresce(o, 0.1 + i * 0.15, 0.35); this.voltas.push(o); } this.p.fala('pc_ch3'); this.depois(1.4, () => this.poeLinha());
  }
  /** Cada volta tem o seu desenho, e um vai ficando mais comprido que o outro. */
  private poeLinha(): void {
    const x = this.X[2], y = this.h(x), d = this.dei, k = this.quem + (this.nivel === 2 ? 1 : 0), L = d ? 2.6 : 1.55, b = y + (d ? 1.28 : 1.5), A = d ? 1.75 : 2.5 + this.alta * 0.4, s = this.quem % 2 ? -1 : 1, P = (u: number, v: number, z = 0): [number, number, number] => [x + u * L * s, b + v * A, Z + 0.1 + z], nos: [number, number, number][][] = [
      [P(-0.9, 0.1), P(-0.45, 0.75), P(0, 0.3), P(0.45, 0.85), P(0.92, 0.35)],
      [P(-0.95, 0.15), P(-0.35, 0.2), P(0.35, 0.55), P(0.3, 0.95), P(-0.3, 0.95), P(-0.32, 0.55, 0.1), P(0.35, 0.15, 0.1), P(0.95, 0.3)],
      [P(-0.95, 0.9), P(-0.5, 0.2), P(0.05, 0.25), P(0.1, 0.75), P(-0.38, 0.8), P(-0.3, 0.35, 0.1), P(0.4, 0.1, 0.1), P(0.9, 0.5), P(0.5, 0.95)],
      [P(-0.95, 0.5), P(-0.6, 0.95), P(-0.2, 0.5), P(-0.55, 0.12), P(-0.9, 0.35, 0.08), P(-0.3, 0.9, 0.1), P(0.25, 0.3), P(0.75, 0.15), P(0.95, 0.55), P(0.55, 0.95), P(0.25, 0.6, 0.1), P(0.9, 0.05, 0.1)],
      [P(-0.9, 0.08), P(0.85, 0.08), P(0.92, 0.95), P(-0.75, 0.95), P(-0.72, 0.38), P(0.5, 0.36), P(0.48, 0.68), P(-0.28, 0.66)]];
    const l = new Linha(nos[min(k, nos.length - 1)]); this.linha = l; this.onde = this.quero = 0; this.puxa = false; this.g.add(l.g); this.cresce(l.g, 0, 0.01); this.m.som.fx('mole1', 0.16, 1); this.fase = 'no'; this.preso = 0.3; this.parada = 0;
  }
  /** O dedo mais perto de qual pedacinho da linha, sem pular para o outro lado do laço. */
  private naLinha(q: THREE.Vector3): { s: number; d: number } { const l = this.linha!; let s = this.quero, d = 99; for (let u = -0.5; u <= 1.5; u += 0.06) { const w = min(l.comp, max(0, this.quero + u)), p = l.curva.getPointAt(w / l.comp, T1), e = hypot(p.x - q.x, p.y - q.y); if (e < d - 0.004) { d = e; s = w; } } return { s, d }; }
  /** A conta corre atrás do dedo, sem pressa. Se o dedo foge dela, a linha aperta. */
  private desata(dt: number): void {
    const l = this.linha; if (!l) return; const v = [1.75, 1.6, 1.5][this.nivel] * (this.dei ? 1.15 : 1); if (this.puxa) { const a = this.quero - this.onde; if (a > [2.1, 1.7, 1.35][this.nivel]) { this.apertou(); return; } const q = min(max(0, a), v * dt); if (q > 0) { this.onde += q; this.parada = 0; if (Math.floor(this.onde / 0.35) !== Math.floor((this.onde - q) / 0.35)) this.m.som.fx('tique', 0.1, 0.8 + (this.onde / l.comp) * 0.5); } } else this.quero = this.onde; l.anda(this.onde);
    if (this.onde >= l.comp - 0.05) { const o = this.voltas.pop(), fim = v3().copy(l.conta.position); this.linha = null; this.some(l.g, 0.1, 0.35, () => l.solta()); this.acertou(fim.clone().add(v3(0, 0.3, 0)), 30); this.m.som.fx('range1', 0.14, 1.4); this.m.som.fx('carrilhao', 0.18, 1.1); if (o) { this.anima(0.7, (k) => { o.scale.setScalar(1 + k * 1.1); o.rotation.y = k * 5; o.position.y += 0.02; }, () => o.removeFromParent()); } const c = gente.crisinhe; if (c) void c.faz(this.voltas.length ? 'pula' : 'comemora'); this.quem++; this.fase = 'vai'; this.preso = 1e9; if (this.quem < this.nos) this.depois(1, () => this.poeLinha()); else this.livre(); }
  }
  private apertou(): void { this.puxa = false; this.onde = max(0, this.onde - 0.9); this.quero = this.onde; this.aperta = 1; this.preso = 0.5; this.errou(); this.m.som.fx('range2', 0.2, 0.8); this.p.letreiro('Apertou! Devagar...', this.linha!.conta.position.clone().add(v3(0, 0.5, 0)), '#fff3d8'); void gente.crisinhe?.faz('susto'); void this.panda.faz('respira'); }
  /** Solto! As lanternas todas sobem para o céu. */
  private livre(): void {
    this.fase = 'solta'; const q = gente.crisinhe, x = this.X[2]; if (q) { q.careta = ''; q.humor = 'feliz'; } this.festeja = 9; this.cam = { ...this.campoDe('roda'), a: this.campoDe('roda').a * 1.06 }; this.vel = 1.3; this.late('feliz'); this.gira(); void this.panda.faz('ri'); this.m.coracoes(6); const s = this.ceu();
    for (let i = 0; i < 16; i++) this.depois(0.1 + i * 0.11, () => { const l = lanterna(sorteio(0.45, 0.85), true); l.g.position.set(x + sorteio(s.x0 - x - 0.4, s.x1 - x + 0.4), this.h(x) + sorteio(0.4, 1.4), i % 3 ? sorteio(-1.2, -3) : Z); this.g.add(l.g); this.subindo.push({ l, v: sorteio(0.7, 1.35), f: i }); if (i % 4 === 0) this.m.som.fx('sopro2', 0.1, 1.3); }); this.depois(1.1, () => this.estoura(v3(x - 1, s.y1 - 0.4, Z), 14)); this.depois(1.7, () => this.estoura(v3(x + 1.1, s.y1 - 0.9, Z), 14)); this.depois(2.3, () => { this.fase = 'fim'; this.vence(0.5); });
  }

  /* ---------- o dedo ---------- */
  gesto(): Gesto | null {
    if (this.preso > 0) return null; const p = this.drag.p;
    if (this.fase === 'voa') { const q = this.luzes.find((w) => !w.feita && w.x > p.x + 0.3); return q ? { de: p.clone(), ate: v3(min(q.x, this.ceu().x1), q.l.g.position.y, Z) } : null; }
    if (this.fase === 'roda') { const q = this.proxima(); if (!q) return null; const a = (this.t % 2.4) / 2.4 * PI * 2 + atan2(p.y - q.y, p.x - q.x), c = (b: number): THREE.Vector3 => v3(q.x + cos(b) * 0.66, q.y + sin(b) * 0.72, Z); return { de: c(a), ate: c(a + 0.5) }; }
    if (this.fase === 'no' && this.linha) { const l = this.linha, q = (s: number): THREE.Vector3 => l.curva.getPointAt(min(1, s / l.comp)); return { de: q(this.onde), ate: q(this.onde + 0.8) }; } return null;
  }
  private proxima(): Luz | undefined { const p = this.drag.p; return this.luzes.filter((q) => !q.feita).sort((a, b) => hypot(a.x - p.x, a.y - p.y) - hypot(b.x - p.x, b.y - p.y))[0]; }
  /** O robô dos testes joga como a criança: vai até a lanterna, dá a volta nela, e segue a linha sem correr. */
  private rota: THREE.Vector3[] = []; private seguida: Luz | null = null;
  override piloto(): void {
    if (this.preso > 0 || this.acabando) return; this.parada = 0;
    if (this.fase === 'voa') { const q = this.luzes.find((w) => !w.feita && w.x > this.drag.p.x - 0.25); this.dedoNa = true; if (q) this.alvo.set(min(q.x, this.ceu().x1), q.l.g.position.y, Z); }
    else if (this.fase === 'roda') { const q = this.proxima(); if (!q) { this.rota = []; return; } if (q !== this.seguida || !this.rota.length) { this.seguida = q; const a = atan2(this.drag.p.y - q.y, this.drag.p.x - q.x), s = this.ceu(); this.rota = Array.from({ length: 16 }, (_, i) => v3(min(s.x1, max(s.x0, q.x + cos(a + i * 0.5) * 0.62)), min(s.y1, max(s.y0, q.y + sin(a + i * 0.5) * 0.64)), Z)); } this.dedoNa = true; this.alvo.copy(this.rota[0]); if (hypot(this.alvo.x - this.drag.p.x, this.alvo.y - this.drag.p.y) < 0.22) this.rota.shift(); }
    else if (this.fase === 'no' && this.linha) { this.puxa = true; this.quero = min(this.linha.comp, this.onde + 0.5); }
  }
  protected override toca(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void {
    if (tipo === 'sobe') { this.dedoNa = false; this.puxa = false; return; } const q = this.noPlano(d, Z, v3(0, 0, 1)); if (!q) return; this.parada = 0;
    if (this.fase === 'no' && this.linha) { const c = this.linha.conta.position; if (tipo === 'desce') { this.puxa = hypot(q.x - c.x, q.y - c.y) < 0.7; this.quero = this.onde; if (!this.puxa) this.pula(this.linha.conta, 0.1, 0.3); } else if (this.puxa) { const { s, d: e } = this.naLinha(q); if (e < 0.75) this.quero = max(this.quero - 0.4, s); } return; }
    this.dedoNa = true; this.alvo.set(q.x, q.y + 0.18, Z);
  }

  /* ---------- cada instante ---------- */
  protected override roda(dt: number): void {
    const t = this.t, D = this.drag, c = this.cri; this.camera(dt); this.longe.position.x = this.c.alvo.x * 0.92; this.festeja = max(0, this.festeja - dt); this.aperta = max(0, this.aperta - dt * 2); if (this.fase === 'voa' && this.preso <= 0) this.voando(dt);
    // a pipa: vai para o dedo, ou fica passeando
    const s = this.ceu(); if (this.fase === 'voa' || this.fase === 'roda') { const ax = this.dedoNa ? this.alvo.x : this.fase === 'voa' ? this.sx + (this.dei ? 2.4 : 1.15) : D.p.x + sin(t * 1.1) * 0.25, ay = this.dedoNa ? this.alvo.y : D.p.y + sin(t * 2) * 0.1; if (this.fase === 'voa' && this.preso <= 0) { D.p.x += this.vx * dt; if (this.dedoNa) this.alvo.x += this.vx * dt; } D.vai(min(s.x1, max(s.x0, ax)), min(s.y1, max(s.y0, ay)), dt, this.fase === 'voa' ? 5 : 5.4, 10); if (this.fase === 'roda' && this.preso <= 0) this.desenha(); }
    else { const x = this.X[2], r = this.dei ? 3.4 : 1.7; const fundo = this.dei ? -6.5 : -3.4, y = this.cam.alvo.y; D.p.z += (fundo - D.p.z) * (1 - exp(-dt * 2)); D.vai(x + sin(t * 0.55) * r * (this.dei ? 1.2 : 1), y + (s.y1 - 0.2 - y) * (this.dei ? 1.75 : 1.2) + sin(t * 1.1) * 0.2, dt, this.fase === 'vai' ? 6 : 3, this.fase === 'vai' ? 5 : 3); }
    // quem corre na muralha
    for (const [a, dx, z] of [[this.ela, -0.62, 0.3], [this.dog, 0.06, 0.52]] as const) { if (this.fase === 'voa') { const x = this.sx + dx - (this.dei ? 1.6 : 0.5); if (x - a.p.x > 0.1) a.vai(x + 0.5, z, max(1.2, this.vx + (x - a.p.x) * 2.2)); else if (this.vx < 0.3) a.para(); } a.chao = this.h(a.p.x); if (!a.pulando) a.p.y = a.chao; if (!a.andando) { const alvo = this.festeja > 0 ? 0 : a === this.ela ? 0.45 : 0.25; a.angulo += atan2(sin(alvo - a.angulo), cos(alvo - a.angulo)) * (1 - exp(-dt * 6)); } }
    const alto = this.fase === 'no' ? 0.2 : 0.5; this.ela.c.olhar.set(0.1, alto); this.lulu.olhar.set(0.1, alto); D.passo(dt, this.boca());
    // as lanternas balançam, as nuvens passeiam, e as acesas sobem
    for (const q of this.luzes) { q.l.g.position.y = q.y + sin(t * 1.5 + q.f) * 0.06; q.l.g.rotation.z = sin(t * 1.2 + q.f) * 0.07; } for (const q of this.nuvens) { q.molha = max(0, q.molha - dt); q.o.position.set(q.x + sin(t * 2.2 + q.f) * 0.03, q.y + sin(t * 0.9 + q.f) * (0.05 + q.anda), Z); q.o.scale.set(1 + sin(t * 2.4 + q.f) * 0.03, 1 - sin(t * 2.4 + q.f) * 0.03, 1); }
    this.subindo = this.subindo.filter((q) => { const g = q.l.g; g.position.y += q.v * dt; g.position.x += sin(t * 0.8 + q.f) * 0.12 * dt; g.rotation.z = sin(t * 1.3 + q.f) * 0.08; if (g.position.y < this.c.alvo.y + this.c.a * 0.75 + 1) return true; g.removeFromParent(); return false; });
    this.foguetes(dt); if (this.fase === 'no' && this.preso <= 0) this.desata(dt); if (this.linha) { this.linha.g.position.x = this.aperta ? sin(t * 60) * 0.03 * this.aperta : 0; this.linha.conta.scale.setScalar(1 + sin(t * 5) * (this.puxa ? 0.04 : 0.12)); }
    if (c) { c.passo(dt); for (const o of this.voltas) { o.position.x = c.p.x + sin(t * 6) * 0.006; } } this.panda.come = this.fase !== 'solta'; const px = this.panda.raiz.position.x, olha = this.fase === 'roda' || this.fase === 'voa'; this.panda.olha.set(olha ? max(-0.7, min(0.7, (D.p.x - px) * 0.3)) : sign(this.X[2] - px) * 0.5, olha ? 0.35 : 0.05); this.panda.passo(dt);
  }
  override acaba(): void { super.acaba(); this.lulu.jeito = 'pe'; this.cri?.larga(); this.panda.solta(); this.linha?.solta(); for (const q of Object.values(gente)) if (q) { q.raiz.removeFromParent(); q.raiz.visible = true; q.humor = 'normal'; q.careta = ''; } }
}
const T1 = new THREE.Vector3();
/** Dois pedacinhos de linha se cruzam? */
function corta(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3): boolean { const o = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3): number => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
function area(l: THREE.Vector3[]): number { let s = 0; l.forEach((p, i) => { const q = l[(i + 1) % l.length]; s += p.x * q.y - q.x * p.y; }); return abs(s) / 2; }
function dentro(l: THREE.Vector3[], p: THREE.Vector3): boolean { let d = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i].y > p.y !== l[j].y > p.y && p.x < ((l[j].x - l[i].x) * (p.y - l[i].y)) / (l[j].y - l[i].y) + l[i].x) d = !d; return d; }
export const china: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'muralha', ceu: () => ceuPintado(['#ffe3cf', '#fbd3cb', '#e7bfd2', '#bfa9d6', '#8f93cf', '#6c7cc0', '#5a69b0']), nevoa: [0xf0d9dc, 20, 62], prepara: async () => { const [c] = await Promise.all([buscaGente('crisinhe'), buscaPanda()]); gente = { crisinhe: c ?? undefined }; await c?.poe('luva', true, true); }, cria: (p) => new China(p), antes, depois };
