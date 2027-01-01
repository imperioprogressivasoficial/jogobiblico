/** Capítulo 11, a Oficina das Estrelas: o Príncipe corre em volta de planetinhas e pula de um para o outro na hora em que a seta aponta; na oficina, a criança gira o céu até as estrelas formarem um desenho; e, no fim, liga os amigos à estrelinha apagada do Crisinhe. Ninguém fica de fora. */
import * as THREE from 'three';
import { buscaGente, comoBicho, type Pessoa } from '../../gente/ator';
import { Ator } from '../../jogos/ator';
import { macio, mola, sorteio, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { ceuPintado } from '../../sonhos/base';
import { RodadaDele } from '../jogos/base';
import { antes, depois } from './oficina-cena';
import { bolha, CASCO, Ceu, cometa, CONVES, CORES_CEU, espaco, estrelaAmiga, estrelaTriste, Laco, NOME, oficina, planeta, presente, QUANTOS, RAIO, Seta, type Desenho } from './oficina-pecas';
import type { Roteiro } from './roteiros';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2, acos, sign } = Math;
type Fase = 'corre' | 'mira' | 'voa' | 'pousa' | 'perde' | 'sobe' | 'ceu' | 'pronto' | 'amigos' | 'fim';
/** Um lugar onde ele pode pousar: um planetinha, ou a oficina redonda. */
interface Corpo { x: number; y: number; bx: number; by: number; R: number; f: number; g: THREE.Group; feito: boolean; pl?: ReturnType<typeof planeta>; of?: ReturnType<typeof oficina>; etapa: number }
interface Campo { alvo: THREE.Vector3; l: number; a: number; de: THREE.Vector3 }
const volta = (a: number): number => { a %= PI * 2; return a > PI ? a - PI * 2 : a < -PI ? a + PI * 2 : a; }, MEIO_CAO = 0.24, DECK = -0.68;
let gente: { crisinhe?: Pessoa } = {};

export class Oficina extends RodadaDele {
  readonly etapas = 3; etapa = 0; fase: Fase = 'corre'; private readonly dei: boolean; private readonly alta: number; private readonly lente: { y: number; r: number };
  private readonly voos: number[]; private readonly desenhos: Desenho[][]; readonly corpos: Corpo[] = []; private readonly fundo = espaco(); em = 0;
  /** O Príncipe: onde estão as patas, para onde é o alto dele, e para que lado ele corre. */ private readonly giro = new THREE.Group(); private ang = 0.4; lado = 1; private alto = 0; private voo = { x: 0, y: 0, dx: 0, dy: 1, t: 0, de: 0, rot: 0, gira: 0, ang: 0 }; private pouso = { t: 0, x: 0, y: 0, rot: 0 }; private perdeu = { t: 0, x: 0, y: 0, rot: 0 }; private faltas = 0;
  private readonly seta = new Seta(); private readonly cometas: { g: THREE.Group; x: number; y: number; a: number; f: number; v: number; susto: number }[] = [];
  /** A bolha que leva a capibara, e a que salva o Príncipe. */ private readonly bEla = bolha(0.62); private readonly bDog = bolha(0.44); private bolhaK = 1; private elaNo = false; private viaja = { t: 9, x: 0, y: 0 };
  /** O céu dentro da lente. */ ceu: Ceu | null = null; private qual = 0; girou = 0; tombou = 0; private quente = 0; private entra = 0; private vg = 0; private vt = 0; private ult: { x: number; y: number } | null = null; private degrau = 0;
  /** As estrelas dos amigos. */ amigas: { g: THREE.Group; p: THREE.Vector3; l: Laco; nome: string; ligada: boolean }[] = []; triste: THREE.Group | null = null; private feliz: THREE.Group | null = null; private puxa = -1; private readonly ponta = v3(); private readonly meio = v3(); private portalK = 0;
  private readonly cri: Ator | null; private readonly c: Campo; private cam: Campo; private vel = 2.4; private festeja = 0;

  constructor(p: Palco) {
    super(p, [0, 0, 0.3], [0, 0, 0], 0.4, [], 0.5);
    const n = p.nivel, { l, a } = this.m.medida; this.dei = l > a; this.alta = this.dei ? 0 : min(1, max(0, (a / l - 1.6) / 0.5)); this.lente = this.dei ? { y: 4.05, r: 1.42 } : { y: 4.55 + this.alta * 0.3, r: 1.98 };
    this.voos = [[4, 4, 5], [5, 5, 6], [6, 6, 7]][n]; this.desenhos = ([[['osso'], ['coroa'], ['coracao']], [['osso'], ['coroa', 'casinha'], ['nave', 'coracao']], [['osso', 'peixe'], ['coroa', 'casinha'], ['estrela', 'nave', 'coracao']]] as Desenho[][][])[n]; this.total = this.voos.reduce((q, b) => q + b, 0) + this.desenhos.reduce((q, b) => q + b.length, 0) + 4; this.ajudaEm = [4, 9, 16][n]; this.tolera = [[3, 8], [3, 8], [3, 7]][n] as [number, number];
    this.g.add(this.fundo.g, this.giro, this.seta.g, this.bEla, this.bDog); this.giro.add(this.dog.c.raiz); this.bDog.visible = false; this.seta.g.visible = false;
    const c = gente.crisinhe; if (c) { c.humor = 'triste'; c.careta = ''; c.raiz.visible = false; this.g.add(c.raiz); } this.cri = c ? new Ator(comoBicho(c), 0.5).poe(0, 0, 0) : null;
    this.novo(this.dei ? 0 : -1, this.dei ? 2.8 : 0, 0, true); this.voa(); this.ela.p.set(this.corpos[0].x + (this.dei ? -1.7 : 2.4), this.corpos[0].y - 0.5, 0.35); this.cam = this.c = this.campoDe(); p.meta(0, this.total); p.fala('pc_of1');
  }
  private novo(x: number, y: number, k: number, feito = false): Corpo { const pl = planeta((this.corpos.length + this.nivel * 3) % QUANTOS), q: Corpo = { x, y, bx: x, by: y, R: RAIO, f: this.corpos.length * 1.9, g: pl.g, feito, pl, etapa: k }; pl.g.position.set(x, y, 0); pl.acorda(feito ? 1 : 0); this.g.add(pl.g); this.corpos.push(q); return q; }
  /** Até onde a gravidade do lugar puxa. */
  private gr(q: Corpo): number { return (q.of ? CASCO + 0.6 : [1.55, 1.34, 1.16][this.nivel]) * (this.faltas > 1 ? 1.2 : 1); }

  /* ---------- a câmera ---------- */
  private campoDe(): Campo {
    const q = this.corpos[this.em], d = this.dei, al = this.alta, no = this.fase === 'voa' ? this.corpos[min(this.corpos.length - 1, this.em + 1)] : q;
    if (q.of && ['sobe', 'ceu', 'pronto', 'amigos', 'fim'].includes(this.fase)) { const lar = max(9.6, (5.15 * this.m.medida.l) / this.m.medida.a); return { alvo: v3(q.x - (d ? min(3.6, lar / 2 - 1.62) : 0), q.y + (d ? 3.6 : 4.35 + al * 0.95), 0), l: d ? 9.6 : 4.75, a: d ? 5.15 : 8.2 + al * 2, de: v3(0, 0.05, 1) }; }
    const y = q.of ? q.y + CONVES : q.y; return { alvo: d ? v3(q.x + 2.6, 3.25, 0) : v3(0, y + 1.9 + al * 1.1 + (no !== q ? 0.5 : 0), 0), l: d ? 10.2 : 4.75, a: d ? 5.2 : 8.2 + al * 2, de: v3(0, 0.03, 1) };
  }
  vista() { return this.c; }
  private camera(dt: number): void { this.cam = this.campoDe(); const k = 1 - exp(-dt * this.vel), c = this.c, b = this.cam; c.alvo.lerp(b.alvo, k); c.de.lerp(b.de, k); c.l += (b.l - c.l) * k; c.a += (b.a - c.a) * k; this.m.enquadra(); this.fundo.g.position.set(c.alvo.x * 0.96, c.alvo.y * 0.96, 0); }

  /* ---------- os planetinhas ---------- */
  /** Os planetinhas desta etapa, e a oficina no fim do caminho. */
  private voa(): void {
    const k = this.etapa, ult = this.corpos[this.corpos.length - 1], n = this.voos[k], d = this.dei; let s = k ? (k % 2 ? 1 : -1) : 1, x = ult.x, y = ult.y;
    for (let i = 0; i < n; i++) { if (d) { x = ult.x + (k ? 3.35 : 2.75) + i * 2.75; y = 3.25 + s * 0.72; } else { x = s; y = ult.y + (k ? 4.5 : 2.35) + i * 2.35; } const q = this.novo(x, y, k); this.cresce(q.g, 0.1 + i * 0.09, 0.5); if (this.nivel && i && (this.nivel > 1 ? i % 2 : k && i === 2)) { const a = this.corpos[this.corpos.length - 2], g = cometa(); this.g.add(g); this.cometas.push({ g, x: (a.bx + x) / 2, y: (a.by + y) / 2, a: d ? 1.25 : 1.75, f: Math.random() * 7, v: this.nivel > 1 ? 1.15 : 0.85, susto: 0 }); } s = -s; }
    const o = oficina(k, this.lente), g = o.g, of: Corpo = { x: d ? x + 3.9 : 0, y: d ? 0 : y + 4.35, bx: 0, by: 0, R: CASCO, f: 0, g, feito: false, of: o, etapa: k }; of.bx = of.x; of.by = of.y; g.position.set(of.x, of.y, 0); this.g.add(g); this.corpos.push(of); this.fase = k ? 'mira' : 'corre'; this.preso = k ? 0.5 : 0.3; this.vel = 2.4; this.faltas = 0; this.elaNo = false; this.viaja.t = 9;
    if (k === 2 && this.cri) { const c = this.cri; c.c.raiz.visible = true; c.chao = of.y + CONVES; c.poe(of.x + 0.78, 0.25, -0.35); }
  }
  /** O chão do lugar naquele ponto da volta: na oficina, em cima é reto. */
  private chaoDe(q: Corpo, a: number): { x: number; y: number; n: number; z: number } { let y = sin(a) * q.R, n = a, z = 0.08; const x = cos(a) * q.R; if (q.of) { const t = min(1, max(0, (y - CONVES + 0.16) / 0.16)); if (y > CONVES) y = CONVES; n = a + volta(PI / 2 - a) * t; z = 0.08 + 0.24 * t; } return { x: q.x + x, y: q.y + y, n, z }; }
  private patas(x: number, y: number, n: number, z = 0.08): void { this.giro.position.set(x, y, z); this.giro.rotation.z = n - PI / 2; this.alto = n; }
  /** De onde sai o pulo, e para onde. */
  private saida(): { x: number; y: number; a: number } { const q = this.corpos[this.em]; if (this.fase === 'mira') { const a = this.mirando(); return { x: q.x, y: q.y + CONVES + MEIO_CAO, a }; } return { x: q.x + cos(this.ang) * (q.R + MEIO_CAO), y: q.y + sin(this.ang) * (q.R + MEIO_CAO), a: this.ang }; }
  /** Na oficina ele fica parado, e a seta é que balança. */
  private mirando(): number { const q = this.corpos[this.em], b = this.corpos[this.em + 1]; return atan2(b.y - q.y - CONVES, b.x - q.x) + sin(this.t * [1.35, 1.7, 2.1][this.nivel] * (this.faltas > 1 ? 0.75 : 1)) * 0.72; }
  /** Em que lugar ele cai se pular agora (-1: em nenhum). */
  acerta(): number { const s = this.saida(), dx = cos(s.a), dy = sin(s.a); let m = -1, perto = 99; for (let i = 0; i < this.corpos.length; i++) { if (i === this.em) continue; const q = this.corpos[i], X = q.x - s.x, Y = q.y - s.y, t = X * dx + Y * dy, r = this.gr(q) * 0.92; if (t < 0 || abs(X * dy - Y * dx) > r || t > perto || t > 7.5) continue; perto = t; m = i; } return m; }
  pula_(): void {
    if (this.preso > 0 || (this.fase !== 'corre' && this.fase !== 'mira')) return; const s = this.saida(), i = this.acerta(), q = this.corpos[max(0, i)], t = i < 0 ? 0 : max(0.2, (hypot(q.x - s.x, q.y - s.y) - this.gr(q)) / this.rapido), vira = i < 0 ? 0 : volta(atan2(s.y - q.y, s.x - q.x) - this.alto); this.voo = { x: s.x, y: s.y, dx: cos(s.a), dy: sin(s.a), t: 0, de: this.em, rot: this.alto, gira: i < 0 ? 4.2 * this.lado : (abs(vira) < 0.4 ? vira + PI * 2 * this.lado : vira) / t, ang: this.ang }; this.fase = 'voa'; this.seta.g.visible = false; this.parada = 0; this.dog.para(); this.dog.salta(0.01, 0.9, 0); this.m.som.fx('vupt1', 0.24, 1.15); this.late('curto', false); for (let k = 0; k < 6; k++) this.m.solta('brilho', v3(s.x, s.y, 0.1), sorteio(0.04, 0.08), v3(-cos(s.a) * 0.8 + sorteio(-0.5, 0.5), -sin(s.a) * 0.8 + sorteio(-0.5, 0.5), 0), 0.5, 0);
  }
  private get rapido(): number { return [4.7, 5.2, 5.7][this.nivel]; }
  private voando(dt: number): void {
    const v = this.voo; v.t += dt; v.x += v.dx * this.rapido * dt; v.y += v.dy * this.rapido * dt; const n = v.rot + v.gira * v.t; this.patas(v.x - cos(n) * MEIO_CAO, v.y - sin(n) * MEIO_CAO, n, 0.12); if (Math.random() < 0.5) this.m.solta('brilho', v3(v.x, v.y, 0), 0.05, v3(sorteio(-0.2, 0.2), sorteio(-0.2, 0.2), 0), 0.5, 0);
    for (let i = 0; i < this.corpos.length; i++) { const q = this.corpos[i], d = hypot(q.x - v.x, q.y - v.y); if (i === v.de && v.t < 0.6) continue; if (d < this.gr(q)) { this.pega(i); return; } }
    for (const q of this.cometas) if (hypot(q.g.position.x - v.x, q.g.position.y - v.y) < 0.47) { q.susto = 1; this.p.letreiro('Cuidado com o cometa!', v3(v.x, v.y + 0.5, 0.3), '#fff3d8'); this.escapou(); return; }
    const c = this.c, m = this.m.medida, a = max(c.a, c.l / (m.l / m.a)), l = a * (m.l / m.a); if (abs(v.x - c.alvo.x) > l / 2 + 0.25 || abs(v.y - c.alvo.y) > a / 2 + 0.25 || v.t > 2) this.escapou();
  }
  /** O lugar puxa ele, e ele já cai correndo. */
  private pega(i: number): void {
    const v = this.voo, q = this.corpos[i], rx = v.x - q.x, ry = v.y - q.y, s = rx * v.dy - ry * v.dx; this.lado = abs(s) < 0.02 ? this.lado : sign(s); this.ang = atan2(ry, rx); this.pouso = { t: 0, x: this.giro.position.x, y: this.giro.position.y, rot: this.alto }; this.em = i; this.fase = 'pousa'; if (i !== v.de) this.faltas = 0; if (q.of) { const a = volta(this.ang - PI / 2); this.lado = a > 0 ? -1 : 1; } }
  private pousando(dt: number): void {
    const u = this.pouso, q = this.corpos[this.em]; u.t += dt; const k = min(1, u.t / 0.3); this.ang += this.lado * this.corre(q) * dt * k; const c = this.chaoDe(q, this.ang), e = macio(k); this.patas(u.x + (c.x - u.x) * e, u.y + (c.y - u.y) * e, u.rot + volta(c.n - u.rot) * e, c.z); if (k < 1) return; this.m.som.fx('plof', 0.22, 1.2); for (let i = 0; i < 6; i++) this.m.solta('migalha', v3(c.x, c.y, 0.2), 0.045, v3(sorteio(-0.9, 0.9) + cos(c.n) * 0.5, sorteio(-0.9, 0.9) + sin(c.n) * 0.5, 0.2), 0.4, 0); this.corredor();
    if (q.of) { this.fase = 'sobe'; this.preso = 1e9; this.vel = 2.6; this.viaja = { t: 0, x: this.ela.p.x, y: this.ela.p.y }; } else { this.fase = 'corre'; this.preso = 0.12; }
    // os que ficaram para trás também acordam: pular dois de uma vez vale os dois
    const novos = this.corpos.filter((b, j) => b.pl && !b.feito && j <= this.em); if (novos.length > 1) this.p.letreiro('Pulo duplo!', v3(c.x, c.y + 0.9, 0.3), '#fff0c0'); novos.forEach((b, j) => this.depois(j * 0.14, () => this.acorda(b)));
  }
  private acorda(b: Corpo): void { b.feito = true; this.acertou(v3(b.x, b.y + b.R + 0.35, 0.3), 10); this.m.som.fx('pop1', 0.2, 1.1); this.anima(0.7, (k) => { b.pl!.acorda(macio(k)); b.g.scale.setScalar(1 + sin(min(1, k * 1.25) * PI) * 0.13); }, () => b.g.scale.setScalar(1)); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; this.m.solta(i % 3 ? 'brilho' : 'coracao', v3(b.x + cos(a) * 0.7, b.y + sin(a) * 0.7, 0.2), sorteio(0.06, 0.1), v3(cos(a) * 0.9, sin(a) * 0.9, 0), 0.7, 0.3); } }
  private corre(q: Corpo): number { return q.of ? 1.75 : [1.5, 1.85, 2.25][this.nivel] * (this.faltas > 1 ? 0.72 : 1); }
  /** Anda no lugar: quem gira é o planeta debaixo das patas. */
  private corredor(): void { this.dog.vai(-this.lado * 999, 0, 1.25); }
  private escapou(): void { this.fase = 'perde'; this.faltas++; this.perdeu = { t: 0, x: this.voo.x, y: this.voo.y, rot: this.alto }; this.bDog.visible = true; this.dog.para(); this.errou(); this.m.som.fx('mole1', 0.2, 1.2); this.preso = 1e9; }
  /** A bolha traz ele de volta, sem susto. */
  private voltando(dt: number): void {
    const u = this.perdeu, v = this.voo, q = this.corpos[v.de]; u.t += dt; const k = min(1, u.t / 1.35), e = macio(k), a = v.ang, f = q.of ? { x: q.x + 0.05, y: q.y + CONVES, n: PI / 2, z: 0.32 } : this.chaoDe(q, a), cx = f.x + cos(f.n) * MEIO_CAO, cy = f.y + sin(f.n) * MEIO_CAO, n = u.rot + volta(f.n - u.rot) * e, x = u.x + (cx - u.x) * e + cos(f.n) * sin(k * PI) * 0.5, y = u.y + (cy - u.y) * e + sin(f.n) * sin(k * PI) * 0.5; this.patas(x - cos(n) * MEIO_CAO, y - sin(n) * MEIO_CAO, n, 0.08 + (f.z - 0.08) * e); this.bDog.position.set(x, y, 0.1); this.bDog.scale.setScalar(min(1, mola(min(1, u.t / 0.25))) * (1 + sin(u.t * 9) * 0.02)); if (k < 1) return;
    this.bDog.visible = false; this.m.som.fx('pop3', 0.18, 1.3); for (let i = 0; i < 7; i++) this.m.solta('espuma', v3(x, y, 0.2), 0.05, v3(sorteio(-1, 1), sorteio(-1, 1), 0.2), 0.35, 0); this.em = v.de; this.ang = a; this.preso = 0.25; if (q.of) this.fase = 'mira'; else { this.fase = 'corre'; this.corredor(); }
  }

  /* ---------- girando o céu ---------- */
  /** Chegou na oficina: ele dá a volta até o convés, e a bolha dela pousa ao lado. */
  private subindo(dt: number): void {
    const q = this.corpos[this.em], falta = volta(PI / 2 - this.ang); if (abs(falta) > 0.03) { this.ang += sign(falta) * min(abs(falta), this.corre(q) * dt); const c = this.chaoDe(q, this.ang); this.patas(c.x, c.y, c.n, c.z); this.lado = sign(falta); if (!this.dog.andando) this.corredor(); return; }
    if (this.dog.andando) { this.dog.para(); this.dog.angulo = -0.25; this.late('feliz'); } if (this.viaja.t < 1.55 || this.ceu) return; this.fase = 'ceu'; this.qual = 0; this.p.fala(this.etapa ? 'pc_of2b' : 'pc_of2'); this.abre();
  }
  /** O meio da lente, visto da câmera, num plano mais perto de quem joga. */
  private centro(z: number): THREE.Vector3 { const q = this.corpos[this.em], c = this.m.cam.position, L = v3(q.x, q.y + this.lente.y, -1.15); return L.lerp(c, (z + 1.15) / (c.z + 1.15)); }
  private vira(): void { const u = this.ceu; if (!u) return; u.g.position.copy(this.centro(0.35)); u.g.lookAt(this.m.cam.position); }
  private abre(): void {
    const d = this.desenhos[this.etapa][this.qual], L = this.lente.r, n = this.nivel, c = this.m.cam.position; this.ceu?.solta(); const u = (this.ceu = new Ceu(d, L * 0.76, L * [0.52, 0.6, 0.66][n], n > 1 ? 5 : 0, c.z - 0.35)); this.g.add(u.g); this.vira(); const s = Math.random() < 0.5 ? -1 : 1; this.girou = s * sorteio(1, 1.85); this.tombou = n ? (Math.random() < 0.5 ? -1 : 1) * sorteio(0.4, n > 1 ? 0.9 : 0.65) : 0; this.quente = this.vg = this.vt = this.degrau = 0; this.entra = 0; this.ult = null; this.fase = 'ceu'; this.preso = 0.5; this.parada = 0; this.m.som.fx('estrelas', 0.2, 1.1);
  }
  /** Quanto falta para o desenho: de frente ou de costas, vale do mesmo jeito. */
  private get falta(): number { return acos(min(1, abs(cos(this.girou) * cos(this.tombou)))); }
  private girando(dt: number): void {
    const u = this.ceu!; this.entra = min(1, this.entra + dt * 2); if (!this.ult) { this.girou += this.vg * dt; this.tombou = max(-1.15, min(1.15, this.tombou + this.vt * dt)); const k = exp(-dt * 4); this.vg *= k; this.vt *= k; } const f = this.falta; this.quente = max(0, 1 - f / 1.15) ** 1.4; const g = f < 0.3 ? 4 : f < 0.5 ? 3 : f < 0.75 ? 2 : f < 1 ? 1 : 0; if (g > this.degrau) this.m.som.fx('tique', 0.22, 0.7 + g * 0.22); this.degrau = g; u.mostra(this.girou, this.tombou, 0, this.quente * 0.85, this.t, macio(this.entra)); if (this.preso <= 0 && f < [0.25, 0.19, 0.15][this.nivel]) this.fecha();
  }
  private fecha(): void {
    const u = this.ceu!, g0 = this.girou, t0 = this.tombou, h0 = this.quente * 0.85, alvo = Math.round(g0 / PI) * PI, at = this.centro(0.5); this.fase = 'pronto'; this.preso = 1e9; this.anima(0.5, (k) => { const e = macio(k); u.mostra(g0 + (alvo - g0) * e, t0 * (1 - e), e, h0 + (1 - h0) * e, this.t, 1); }, () => {
      this.acertou(at.clone().add(v3(0, this.lente.r * 0.9, 0)), 25); this.m.som.fx('carrilhao', 0.22, 1); this.p.letreiro(NOME[u.d], at.clone().add(v3(0, this.lente.r * 0.62, 0.3)), '#fff0c0'); for (const s of u.onde) this.m.solta('brilho', u.g.localToWorld(s.clone()), sorteio(0.06, 0.1), v3(sorteio(-0.5, 0.5), sorteio(-0.2, 0.8), 0.2), 0.7, 0.3); const o = presente(u.d); o.position.copy(at); this.g.add(o); const T = this.lente.r * 0.62; this.cresce(o, 0.15, 0.5, T); this.anima(0.5, (k) => u.mostra(alvo, 0, 1, 1, this.t, 1 - k * 0.999), () => { u.solta(); this.ceu = null; }, 0.35); this.anima(1.5, (k) => { o.rotation.y = sin(k * PI * 2) * 0.35; }); this.late('feliz'); this.lulu.faz('pula'); this.ela.c.agir('palmas');
      // o presente desce para o convés e vira poeira de estrela em cima do Príncipe
      this.depois(1.65, () => { this.leva(o, v3(this.giro.position.x, this.giro.position.y + 0.8, 0.4), 0.55, 0.25, () => { this.m.brilhos(8); o.removeFromParent(); }); this.anima(0.55, (k) => o.scale.setScalar(max(0.001, T * (1 - k * 0.85)))); }); this.depois(2.35, () => { this.qual++; if (this.qual < this.desenhos[this.etapa].length) { this.p.fala('pc_of2b'); this.abre(); } else this.acesa(); });
    });
  }
  /** A oficina se acende, e o caminho continua. */
  private acesa(): void { const q = this.corpos[this.em]; q.of!.luzes(1); q.feito = true; this.festeja = 1.6; this.m.som.fx('estrelas', 0.28, 1); this.lulu.faz('gira'); if (this.etapa < 2) { const l = q.of!.lente; this.depois(0.7, () => { this.m.som.fx('sopro', 0.14, 1.3); this.anima(0.5, (k) => { l.scale.setScalar(max(0.001, 1 - macio(k))); l.rotation.z = k * 0.5; }, () => { l.visible = false; }); }); this.depois(1.15, () => { this.etapa++; this.voa(); }); } else this.depois(0.9, () => this.reune()); }

  /* ---------- a estrelinha apagada ---------- */
  private reune(): void {
    const L = this.lente.r, o = this.meio.copy(this.centro(0.2)); this.fase = 'amigos'; this.preso = 0.7; this.parada = 0; this.p.fala('pc_of3'); this.triste = estrelaTriste(); this.triste.position.copy(o); this.g.add(this.triste); this.cresce(this.triste, 0.1, 0.5); const l: [number, string, number, number][] = [[0xf2a35c, 'Capibara!', -1, -1], [0xffefcc, 'Príncipe!', 1, -1], [0x55cdc4, 'Leleco!', -1, 1], [0x8ed07c, 'Tom!', 1, 1]];
    l.forEach(([c, nome, a, b], i) => { const g = estrelaAmiga(c, this.dei ? 0.27 : 0.33), p = v3(o.x + a * L * (b < 0 ? 0.66 : this.dei ? 0.32 : 0.55), o.y + (b > 0 ? L * 0.6 : -L * 0.3), 0.2), la = new Laco(c); g.position.copy(p); this.g.add(g, la.m); this.cresce(g, 0.25 + i * 0.12, 0.45); this.amigas.push({ g, p, l: la, nome, ligada: false }); });
  }
  private liga(i: number): void {
    const a = this.amigas[i]; if (a.ligada) return; a.ligada = true; this.puxa = -1; const n = this.amigas.filter((q) => q.ligada).length, t = this.triste!, c = gente.crisinhe; this.acertou(t.position.clone().add(v3(0, 0.55, 0.2)), 20); this.p.letreiro(a.nome, a.p.clone().add(v3(0, 0.45, 0.3)), '#fff0c0'); this.m.som.fx('carrilhao', 0.18, 0.85 + n * 0.1); if (a.nome === 'Príncipe!') this.late('feliz'); this.anima(0.4, (k) => { t.scale.setScalar(1 + n * 0.08 + sin(k * PI) * 0.25); a.g.scale.setScalar(1 + sin(k * PI) * 0.2); }); if (c) { c.humor = n > 2 ? 'feliz' : 'normal'; if (n === 1) void c.faz('pensa'); } if (n < 4) return;
    this.fase = 'fim'; this.preso = 1e9; const f = (this.feliz = estrelaAmiga(0xc79cff, 0.46)); f.position.copy(t.position); this.g.add(f); this.cresce(f, 0.35, 0.6); this.some(t, 0.3, 0.3); this.m.som.fx('estrelas', 0.34, 1); this.festeja = 9; this.ela.c.agir('comemora'); this.lulu.faz('pula'); void c?.faz('comemora'); this.m.coracoes(8); const o = this.corpos[this.em].of!; this.depois(1, () => { o.portal.visible = true; this.anima(1.1, (k) => { this.portalK = macio(k); }); this.m.som.fx('sopro', 0.22, 0.8); this.gira(); }); this.depois(2.6, () => this.vence(0.4));
  }

  /* ---------- o dedo ---------- */
  gesto(): Gesto | null {
    if (this.preso > 0) return null; if (this.fase === 'corre' || this.fase === 'mira') { const s = this.saida(); return this.acerta() > this.em ? { de: v3(s.x, s.y, 0.2) } : null; } if (this.fase === 'ceu') { const { x, y } = this.centro(0.4); const a = Math.round(this.girou / PI) * PI - this.girou, b = this.nivel ? this.tombou : 0, m = max(0.01, hypot(a, b)); return { de: v3(x - (a / m) * 0.7, y - (b / m) * 0.7, 0.4), ate: v3(x + (a / m) * 0.9, y + (b / m) * 0.9, 0.4) }; } if (this.fase === 'amigos') { const a = this.amigas.find((w) => !w.ligada); return a ? { de: a.p.clone(), ate: this.triste!.position.clone() } : null; } return null;
  }
  /** O robô dos testes joga como a criança: espera a seta ficar dourada, gira o céu e liga as estrelas. */
  private calma_ = 0;
  override piloto(): void {
    if (this.preso > 0 || this.acabando) return; this.parada = 0; if (this.fase === 'corre' || this.fase === 'mira') { const s = this.saida(), b = this.corpos[this.em + 1]; if (this.acerta() > this.em && abs(volta(atan2(b.y - s.y, b.x - s.x) - s.a)) < 0.25) this.pula_(); } else if (this.fase === 'ceu') { const a = Math.round(this.girou / PI) * PI - this.girou; this.girou += sign(a) * min(abs(a), 0.025); this.tombou -= sign(this.tombou) * min(abs(this.tombou), 0.018); } else if (this.fase === 'amigos' && ++this.calma_ % 40 === 0) { const i = this.amigas.findIndex((w) => !w.ligada); if (i >= 0) this.liga(i); }
  }
  protected override toca(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void {
    if (this.fase === 'corre' || this.fase === 'mira') { if (tipo === 'desce') this.pula_(); return; }
    if (this.fase === 'ceu') { if (tipo === 'sobe') { this.ult = null; return; } const u = this.ult, l = min(this.m.medida.l, this.m.medida.a); if (tipo === 'anda' && u) { const k = (PI * 1.05) / l, a = (d.x - u.x) * k, b = this.nivel ? (d.y - u.y) * k * 0.85 : 0; this.girou += a; this.tombou = max(-1.15, min(1.15, this.tombou + b)); this.vg = this.vg * 0.6 + a * 60 * 0.4; this.vt = this.vt * 0.6 + b * 60 * 0.4; this.vg = max(-5, min(5, this.vg)); this.vt = max(-4, min(4, this.vt)); this.parada = 0; } this.ult = { x: d.x, y: d.y }; return; }
    if (this.fase !== 'amigos') return; const t = this.triste!; if (tipo === 'desce') { const a = this.perto(d, this.amigas.filter((q) => !q.ligada), (q) => q.p, 62); this.puxa = a ? this.amigas.indexOf(a) : this.perto(d, [t], (q) => q.position, 62) ? 9 : -1; if (a) { this.ponta.copy(a.p); this.anima(0.3, (k) => a.g.scale.setScalar(1 + sin(k * PI) * 0.15)); } } if (this.puxa < 0) return; if (tipo === 'sobe') { this.puxa = -1; return; }
    const p = this.noPlano(d, 0.2, v3(0, 0, 1)); if (!p) return; this.parada = 0; this.ponta.copy(p); if (this.puxa === 9) { const i = this.amigas.findIndex((q) => !q.ligada && hypot(q.p.x - p.x, q.p.y - p.y) < 0.45); if (i >= 0) this.liga(i); } else if (hypot(t.position.x - p.x, t.position.y - p.y) < 0.45) this.liga(this.puxa);
  }

  /* ---------- cada instante ---------- */
  protected override roda(dt: number): void {
    const t = this.t, q = this.corpos[this.em], c = this.cri; this.fundo.passo(t); this.festeja = max(0, this.festeja - dt); this.dog.p.set(0, 0, 0);
    // os planetas passeiam um tiquinho, e os cometas cruzam o caminho
    const m = [0, 0.16, 0.3][this.nivel]; for (const b of this.corpos) { if (b.pl) { b.x = b.bx + sin(t * 0.8 + b.f) * m; b.y = b.by + sin(t * 1.1 + b.f) * 0.05; b.g.position.set(b.x, b.y, 0); const mat = b.pl.aro.material as THREE.MeshBasicMaterial, alvo = b === this.corpos[this.em + 1]; b.pl.aro.scale.setScalar(this.gr(b) * (1 + sin(t * 3) * 0.02)); mat.opacity += ((alvo ? 0.5 : 0.1) - mat.opacity) * (1 - exp(-dt * 5)); } else b.of!.rodas.forEach((r, i) => { r.rotation.z += dt * (i % 2 ? -0.9 : 0.7); }); }
    for (const k of this.cometas) { const a = t * k.v + k.f, s = sin(a) * k.a, v = cos(a); k.susto = max(0, k.susto - dt); k.g.position.set(k.x + (this.dei ? 0 : s), k.y + (this.dei ? s : sin(t * 2 + k.f) * 0.05), 0.1); const vira = sign(v) || 1; k.g.scale.set(this.dei ? 1 : vira, 1, 1); k.g.rotation.z = (this.dei ? (vira * PI) / 2 : 0) + sin(k.susto * 40) * 0.25 * k.susto; }
    if (this.fase === 'corre') { this.ang = volta(this.ang + this.lado * this.corre(q) * dt); const f = this.chaoDe(q, this.ang); this.patas(f.x, f.y, f.n, f.z); if (!this.dog.andando) this.corredor(); } else if (this.fase === 'voa') this.voando(dt); else if (this.fase === 'pousa') this.pousando(dt); else if (this.fase === 'perde') this.voltando(dt); else if (this.fase === 'sobe') this.subindo(dt); else if (this.fase === 'ceu' && this.ceu) this.girando(dt); else if (this.fase === 'mira') this.patas(q.x + 0.05, q.y + CONVES, PI / 2, 0.32);
    if ((this.fase === 'corre' || this.fase === 'mira') && this.preso <= 0) { const s = this.saida(); this.seta.mostra(s.x + cos(s.a) * 0.42, s.y + sin(s.a) * 0.42, s.a, this.acerta() > this.em, t, [1.25, 1.1, 0.85][this.nivel]); } else this.seta.g.visible = false;
    // a bolha dela passeia do lado vazio, e pousa no convés
    const e = this.ela, v = this.viaja; if (v.t < 9) { v.t = min(8, v.t + dt); const k = min(1, v.t / 1.5), s = macio(k), X = q.x + DECK, Y = q.y + CONVES; e.p.set(v.x + (X - v.x) * s, v.y + (Y - v.y) * s, 0.35 + sin(k * PI) * 2.6); if (k >= 1 && !this.elaNo) { this.elaNo = true; this.m.som.fx('pop3', 0.16, 1.1); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; this.m.solta('espuma', v3(X + cos(a) * 0.58, Y + 0.5 + sin(a) * 0.58, 0.3), 0.05, v3(cos(a), sin(a), 0), 0.35, 0); } } } else { const X = this.dei ? q.x - 1.75 : q.of ? q.x + DECK * 2.1 : -sign(q.bx) * 1.42, Y = this.dei ? 1.35 : q.of ? q.y + CONVES + 1.1 : q.y - 0.72, k = 1 - exp(-dt * 1.5); e.p.x += (X - e.p.x) * (1 - exp(-dt * (this.dei ? 1.9 : 3.2))); e.p.y += (Y + sin(t * 1.6) * 0.07 - e.p.y) * k; e.p.z += (0.35 - e.p.z) * k; }
    this.bolhaK += ((this.elaNo ? 0 : 1) - this.bolhaK) * (1 - exp(-dt * (this.elaNo ? 22 : 6))); this.bEla.visible = this.bolhaK > 0.03; this.bEla.scale.setScalar(max(0.01, this.bolhaK) * (1 + sin(t * 2.3) * 0.015)); this.bEla.position.set(e.p.x, e.p.y + 0.5, e.p.z); e.chao = e.p.y; const olha = this.elaNo ? 0 : (this.giro.position.x - e.p.x) * 0.35; e.angulo = max(-0.9, min(0.9, this.elaNo ? 0.15 : olha)); e.c.olhar.set(this.elaNo ? 0.1 : max(-0.6, min(0.6, olha)), this.elaNo && this.festeja <= 0 ? 0.6 : 0.15); this.lulu.olhar.set(0, this.elaNo && this.festeja <= 0 && !this.dog.andando ? 0.6 : 0);
    if (c) { c.passo(dt); gente.crisinhe!.raiz.position.y = c.chao; }
    if (this.amigas.length) { const o = this.meio, s = this.triste!, r = this.nivel ? 0.16 + this.nivel * 0.12 : 0; if (this.fase === 'amigos') s.position.set(o.x + sin(t * 0.9) * r, o.y + sin(t * 1.3) * r * 0.7 + sin(t * 2) * 0.03, 0.2); s.rotation.z = sin(t * 1.4) * 0.1; this.feliz?.rotation.set(0, sin(t * 1.5) * 0.3, sin(t * 2) * 0.12); this.amigas.forEach((a, i) => { a.g.position.y = a.p.y + sin(t * 1.8 + i) * 0.04; a.g.rotation.z = sin(t * 1.5 + i * 2) * 0.1; if (a.ligada) a.l.liga(a.g.position, (this.feliz ?? s).position, 1 + sin(t * 5 + i) * 0.15); else if (this.puxa === i) a.l.liga(a.g.position, this.ponta, 0.8); else a.l.m.visible = false; }); const w = this.corpos[this.em].of!.portal.material as THREE.ShaderMaterial; w.uniforms.t.value = t; w.uniforms.k.value = this.portalK; }
    this.camera(dt); this.vira();
  }
  override acaba(): void { this.g.add(this.dog.c.raiz); this.dog.p.set(0, 0, 0); super.acaba(); this.lulu.jeito = 'pe'; this.cri?.larga(); this.ceu?.solta(); for (const q of Object.values(gente)) if (q) { q.raiz.removeFromParent(); q.raiz.visible = true; q.humor = 'normal'; q.careta = ''; } }
}
export const oficinaDasEstrelas: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'oficina', ceu: () => ceuPintado([...CORES_CEU]), nevoa: [0x8f86cf, 60, 160], prepara: async () => { const c = await buscaGente('crisinhe'); gente = { crisinhe: c ?? undefined }; await c?.poe('luva', true, true); }, cria: (p) => new Oficina(p), antes, depois };
