/** Capítulo 8, Nova York: o Crisinhe multiplicou os balões, e as pombinhas ficaram presas nas bolhas. A criança liga os balões iguais, o escudo do Tom passa estourando todos, e o time pula de terraço em terraço. Em cada um o Príncipe entra numa caixa, e é preciso não perder ele de vista. No fim o próprio Crisinhe sobe demais, e o time traz ele de volta devagarinho. */
import * as THREE from 'three';
import { buscaGente, comoBicho, ESTALO, type Pessoa } from '../../gente/ator';
import type { Gesto as Jeito } from '../../gente/gestos';
import { Ator } from '../../jogos/ator';
import { inteiro, macio, sorteio, um, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { ceuPintado } from '../../sonhos/base';
import { RodadaDele } from '../jogos/base';
import type { Roteiro } from './roteiros';
import { antes, depois } from './novayork-cena';
import { Baloes, Cacos, caixa, CAIXA, CORES, estrelao, falso, fileira, marcos, naveRoxa, nuvens, pomba, predios, Risco, terraco, TERRACO } from './novayork-pecas';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2, sign, floor, ceil } = Math;
const DX = 0.93, DY = 0.97, Y0 = 2.0, FUNDO = -3.35, VAO = 9.2, GENTE = 0.58;
type Tipo = 'cor' | 'estrela' | 'pomba' | 'falso';
interface Casa { tipo: Tipo; cor: number; c: number; r: number; x: number; y: number; fase: number; o: THREE.Group | null; asas?: THREE.Object3D[]; bolha?: THREE.Mesh; ave?: THREE.Group; sai: boolean; brilho: number }
interface Presente { g: THREE.Group; tampa: THREE.Group; dele: boolean; boneco: THREE.Group | null; i: number }
let gente: Partial<Record<'leleco' | 'tom' | 'crisinhe', Pessoa>> = {};

export class NovaYork extends RodadaDele {
  readonly etapas: number; etapa = 0; fase: 'liga' | 'caixa' | 'mexe' | 'escolhe' | 'pula' | 'sobe' | 'desce' | 'fim' = 'liga';
  private readonly C: number; private readonly R: number; private readonly cores: number; readonly minimo: number; private readonly cotas: number[]; /** Quanto falta estourar neste terraço. */ falta = 0;
  casas: Casa[] = []; /** Os balões que o dedo já ligou. */ linha: Casa[] = []; private ponta: THREE.Vector3 | null = null; private ultimo: THREE.Vector3 | null = null; /** O escudo está no ar. */ voando = false; private premio = false;
  private readonly baloes = new Baloes(64); private readonly cacos = new Cacos(); private readonly risco = new Risco(); private readonly soltos: { x: number; y: number; z: number; cor: number; v: number; f: number }[] = [];
  private readonly tom: Ator | null; private readonly leo: Ator | null; private readonly cri: Ator | null; private readonly disco: THREE.Object3D; private readonly nave = naveRoxa(); private naveT = -1; private espera = 0; private readonly ritmo: number;
  private cx = 0; private zoom = 0; private zoomAlvo = 0; private readonly tetos: THREE.Group[] = []; private readonly longe = new THREE.Group(); private readonly mira = new Map<Ator, number>(); private festeja = 0; private leoAlvo = v3(1.72, 0.5, -1.35);
  caixas: Presente[] = []; private trocas = 0; private readonly N: number; /** Os balões que seguram o Crisinhe. */ cacho: { x: number; y: number; cor: number; f: number; on: boolean }[] = []; private alto = 0; private altoAlvo = 0; private balanca = 0; private tocou = -9; private readonly fios: THREE.LineSegments; private aves: { o: THREE.Group; asas: THREE.Object3D[]; v: THREE.Vector3; t: number }[] = [];

  constructor(p: Palco) {
    super(p, [-0.4, -1.15, PI - 0.9], [0.66, -0.95, PI + 0.7], 0.5, [], 0.6);
    const n = p.nivel, { l, a } = this.m.medida; if (l > a) { this.C = 8; this.R = 3; } else { this.C = 5; this.R = a / l > 1.95 ? 5 : 4; }
    this.cores = [3, 4, 5][n]; this.minimo = [2, 3, 3][n]; this.cotas = [[14, 17, 20], [18, 22, 26], [20, 24, 28, 32]][n]; this.etapas = this.cotas.length; this.N = [8, 11, 14][n]; this.ritmo = [20, 13, 9][n]; this.total = this.cotas.reduce((q, b) => q + b, 0) + this.etapas + this.N; this.ajudaEm = [3.5, 8, 15][n]; this.tolera = [[2, 6], [2, 5], [1, 4]][n] as [number, number];
    for (let i = 0; i < this.etapas; i++) { const t = terraco(i === this.etapas - 1 ? 3 : i, l > a); t.position.x = i * VAO; t.visible = i < 2; this.tetos.push(t); this.g.add(t); }
    // atrás dos balões, a cidade: perto, mais longe e os marcos
    const L = (this.etapas - 1) * VAO + 12, perto = [...fileira(-12, L, -8.6, -1.6, 1.7, 0.2), ...fileira(-15, L + 4, -12.5, 0.4, 3.6, 0.7), ...fileira(-20, L + 9, -20, 2.2, 5.6, 0.45)], ceu = nuvens(); ceu.position.z = -26; this.longe.add(predios(perto), marcos(), ceu); this.g.add(this.longe); this.longe.traverse((o) => { o.castShadow = false; });
    this.g.add(this.baloes.g, this.cacos.o, this.risco.o); const poe = (q: Pessoa | undefined, x: number, z: number, ang: number): Ator | null => { if (!q) return null; q.humor = 'feliz'; q.careta = ''; q.raiz.visible = true; this.g.add(q.raiz); return new Ator(comoBicho(q), GENTE).poe(x, z, ang); };
    this.tom = poe(gente.tom, -1.62, -1.25, PI - 0.55); this.leo = poe(gente.leleco, this.leoAlvo.x, this.leoAlvo.z, PI + 0.75); this.cri = poe(gente.crisinhe, 0, -6, 0); if (gente.leleco) { gente.leleco.voando = true; gente.leleco.extras.visorAberto = false; } if (this.cri) this.cri.c.raiz.visible = false;
    // o escudo que voa é o mesmo que ele segura
    const e = (gente.tom?.extras as unknown as { escudo?: THREE.Mesh | null } | undefined)?.escudo; this.disco = new THREE.Group(); if (e) { const q = new THREE.Mesh(e.geometry, e.material); q.castShadow = true; q.raycast = () => {}; this.disco.add(q); } this.disco.scale.setScalar(GENTE * 1.7); this.disco.visible = false; this.nave.visible = false; this.nave.scale.setScalar(0.9); this.g.add(this.disco, this.nave);
    const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.N * 6), 3)); this.fios = new THREE.LineSegments(gf, new THREE.LineBasicMaterial({ color: 0x8a6a52 })); this.fios.frustumCulled = false; this.fios.visible = false; this.fios.raycast = () => {}; this.g.add(this.fios);
    this.olham(); p.meta(0, this.total); this.enche(true); this.espera = this.ritmo; p.fala('pc_ny1');
  }

  /* ---------- a câmera ---------- */
  private get topo(): number { return Y0 + (this.R - 1) * DY + 0.5; }
  vista() {
    const { l, a } = this.m.medida, dei = l > a, k = macio(this.zoom), q = (x: number, y: number): number => x + (y - x) * k, cima = this.topo + (dei ? 1.35 : 1.5), baixo = dei ? -0.55 : -0.75;
    return { alvo: v3(this.cx, q((cima + baixo) / 2, dei ? 0.86 : 1.05), q(FUNDO + 0.6, 0)), l: q(this.C * DX + 0.34, 3.9), a: q(cima - baixo, dei ? 3.15 : 3.5), de: v3(0, q(0.13, dei ? 0.5 : 0.36), 1) };
  }
  /** Cada um olha para os balões; quando dá certo, olha para nós. */
  private olham(): void { const set = (a: Ator | null, g: number): void => { if (a) this.mira.set(a, g); }, f = this.festeja > 0 || this.zoomAlvo > 0.5; set(this.tom, f ? 0.3 : PI - 0.55); set(this.ela, f ? 0.12 : PI - 0.95); set(this.dog, f ? -0.25 : PI + 0.75); set(this.leo, f ? -0.35 : PI + 0.7); }

  /* ---------- os balões do terraço ---------- */
  private lugar(c: number, r: number): [number, number] { return [this.cx0 + (c - (this.C - 1) / 2) * DX, Y0 + (this.R - 1 - r) * DY]; }
  private get cx0(): number { return this.etapa * VAO; }
  em(c: number, r: number): Casa | undefined { return this.casas.find((q) => q.c === c && q.r === r && !q.sai); }
  private nasce(c: number, r: number, tipo: Tipo, desce: number): Casa {
    const [x, y] = this.lugar(c, r), q: Casa = { tipo, cor: inteiro(0, this.cores - 1), c, r, x, y: y - desce, fase: Math.random() * 7, o: null, sai: false, brilho: 0 };
    if (tipo === 'pomba') { const b = pomba(); q.o = b.g; q.asas = b.asas; q.bolha = b.bolha; q.ave = b.ave; } else if (tipo === 'falso') q.o = falso(); else if (tipo === 'estrela') q.o = estrelao(); if (q.o) { q.o.position.set(x, q.y, FUNDO); this.g.add(q.o); } this.casas.push(q); return q;
  }
  /** Completa as colunas: o que sobrou sobe, e os novos vêm lá de baixo, por trás da mureta. */
  private enche(comeco = false): void {
    const { C, R } = this, novos: [number, number, number][] = []; if (comeco) this.falta = this.cotas[this.etapa];
    for (let c = 0; c < C; c++) { const fila = this.casas.filter((q) => q.c === c && !q.sai).sort((a, b) => a.r - b.r); fila.forEach((q, r) => { q.r = r; }); for (let r = fila.length; r < R; r++) novos.push([c, r, r - fila.length]); }
    const sorte = novos.slice().sort(() => Math.random() - 0.5), quem = new Map<string, Tipo>(); if (comeco) { const pb = [1, 2, 3][this.nivel], f = [1, 2, 2][this.nivel]; const meio = sorte.filter(([, r]) => r > 0 && r < R - (R > 3 ? 1 : 0)); meio.slice(0, pb + f).forEach(([c, r], i) => quem.set(`${c},${r}`, i < pb ? 'pomba' : 'falso')); } else if (this.premio && sorte[0]) { quem.set(`${sorte[0][0]},${sorte[0][1]}`, 'estrela'); this.premio = false; }
    for (const [c, r, k] of novos) { const q = this.nasce(c, r, quem.get(`${c},${r}`) ?? 'cor', comeco ? 7 + r * 0.5 + c * 0.12 : DY * (this.R - r + 1 + k * 0.4) + 1.2); q.y = min(q.y, this.lugar(c, r)[1]); } this.garante(); this.dica = undefined;
  }
  private vizinhos(q: Casa): Casa[] { return this.casas.filter((b) => b !== q && !b.sai && abs(b.c - q.c) <= 1 && abs(b.r - q.r) <= 1); }
  private combina(a: Casa, cor: number | null): boolean { return a.tipo === 'estrela' || (a.tipo === 'cor' && (cor === null || a.cor === cor)); }
  private corDa(l: Casa[]): number | null { return l.find((q) => q.tipo === 'cor')?.cor ?? null; }
  /** O caminho mais comprido que dá para ligar agora; passar perto de uma pombinha vale mais. */
  melhor(teto = 6): Casa[] {
    let melhor: Casa[] = [], nota = -1; const anda = (l: Casa[]): void => { if (l.length >= this.minimo && this.corDa(l) !== null) { const n = l.length + (this.pombas().some((p) => l.some((q) => this.vizinhos(p).includes(q))) ? 4 : 0) + (l.some((q) => q.tipo === 'estrela') ? 1.5 : 0); if (n > nota) { nota = n; melhor = l.slice(); } } if (l.length >= teto) return; for (const v of this.vizinhos(l[l.length - 1])) if (!l.includes(v) && this.combina(v, this.corDa(l))) { l.push(v); anda(l); l.pop(); } };
    for (const q of this.casas) if (!q.sai && this.combina(q, null)) anda([q]); return melhor;
  }
  private dica: Casa[] | undefined;
  /** Sempre tem pelo menos um caminho. */
  private garante(): void { for (let v = 0; v < 12 && !this.melhor(this.minimo).length; v++) { const l = [um(this.casas.filter((q) => q.tipo === 'cor' && !q.sai))]; while (l.length < this.minimo) { const o = this.vizinhos(l[l.length - 1]).filter((q) => q.tipo === 'cor' && !l.includes(q)); if (!o.length) break; l.push(um(o)); } for (const q of l) q.cor = l[0].cor; } }
  pombas(): Casa[] { return this.casas.filter((q) => q.tipo === 'pomba' && !q.sai); }

  /* ---------- o dedo ---------- */
  private ponto(d: Dedo): THREE.Vector3 | null { return this.noPlano(d, FUNDO, v3(0, 0, 1)); }
  private pega(p: THREE.Vector3, raio = 0.46): Casa | null { let [q, m]: [Casa | null, number] = [null, raio]; for (const b of this.casas) { if (b.sai) continue; const e = hypot(b.x - p.x, b.y - p.y); if (e < m) { m = e; q = b; } } return q; }
  protected toca = (tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void => {
    const p = this.ponto(d); if (this.fase === 'desce') { if (tipo === 'desce' && p) this.solta(p); return; }
    if (this.fase === 'escolhe') { if (tipo !== 'desce') return; const q = this.perto(d, this.caixas, (b) => b.g.position.clone().add(v3(0, 0.45, 0.2)), 74); if (q) this.abre(q); return; }
    if (this.fase !== 'liga') return;
    if (tipo === 'desce') { this.linha = []; this.ultimo = p; const q = p && !this.voando ? this.pega(p, 0.56) : null; if (!q) return; if (this.combina(q, null)) { this.linha = [q]; this.nota(); } else { this.m.som.fx('cuic2', 0.2, 1.3); q.brilho = 1; } this.ponta = p; return; }
    if (tipo === 'anda') { if (!p || !this.linha.length) return; const de = this.ultimo ?? p, passos = max(1, ceil(de.distanceTo(p) / 0.22)); for (let i = 1; i <= passos; i++) this.liga(v3().lerpVectors(de, p, i / passos)); this.ultimo = this.ponta = p; this.parada = 0; return; }
    this.ponta = this.ultimo = null; const l = this.linha; if (l.length >= this.minimo && this.corDa(l) !== null) { this.linha = l; this.joga(l.slice()); } else { if (l.length > 1 || (l.length && this.minimo > 2)) { this.p.letreiro(`Junte ${this.minimo}!`, v3(l[l.length - 1].x, l[l.length - 1].y + 0.3, FUNDO + 0.5), '#fff3d8'); this.m.som.fx('toc', 0.16, 0.8); } this.linha = []; }
  };
  private nota(): void { const n = this.linha.length; this.m.som.sino([523, 587, 659, 784, 880, 1047, 1175, 1319][min(7, n - 1)]); this.linha[n - 1].brilho = 1; }
  private liga(p: THREE.Vector3): void { const q = this.pega(p), l = this.linha, u = l[l.length - 1]; if (!q || q === u) return; if (q === l[l.length - 2]) { l.pop(); return; } if (l.includes(q) || abs(q.c - u.c) > 1 || abs(q.r - u.r) > 1 || !this.combina(q, this.corDa(l))) return; l.push(q); this.nota(); }

  /* ---------- o escudo ---------- */
  joga(l: Casa[]): void {
    const som = this.m.som; this.voando = true; this.dica = undefined; this.linha = l; const mao = (): THREE.Vector3 => { const v = v3(); if (gente.tom) { gente.tom.pontoMao(-1, v); this.g.worldToLocal(v); } else v.set(this.cx0 - 1.5, 0.8, -1.4); return v; }; void gente.tom?.faz('lanca'); this.depois(0.3, () => {
      void gente.tom?.poe('escudo', false, true); const pts = [mao(), ...l.map((q) => v3(q.x, q.y, FUNDO + 0.25))], volta = mao(), T: number[] = [0]; for (let i = 1; i < pts.length; i++) T.push(T[i - 1] + max(0.085, pts[i].distanceTo(pts[i - 1]) / 14)); const fim = T[T.length - 1], dur = fim + pts[pts.length - 1].distanceTo(volta) / 12; this.disco.visible = true; som.fx('vupt3', 0.3, 1.15);
      this.anima(dur, (k) => { const t = k * dur; let i = 0; while (i < T.length - 1 && t > T[i + 1]) i++; const a = pts[i], ult = i >= T.length - 1, b = ult ? mao() : pts[i + 1], u = ult ? (t - fim) / (dur - fim) : (t - T[i]) / (T[i + 1] - T[i]); this.disco.position.lerpVectors(a, b, ult ? macio(u) : u); this.disco.position.z += sin(u * PI) * (ult ? 0.5 : 0.22); this.disco.rotation.set(0.25 * sin(t * 9), 0.35 * cos(t * 7), -t * 20); }, () => { this.disco.visible = false; void gente.tom?.poe('escudo', true, true); gente.tom?.para(); this.voando = false; som.fx('toc', 0.18, 1.1); });
      l.forEach((q, i) => this.depois(T[i + 1], () => { this.linha = this.linha.filter((b) => b !== q); this.estoura(q, i, i === l.length - 1 ? l.length : 0); })); this.depois(fim + 0.16, () => this.segue(l.length));
    });
  }
  /** Um balão estoura. `vale` é o tamanho do caminho, no último dele. */
  private estoura(q: Casa, i: number, vale = 0): void {
    if (q.sai) return; q.sai = true; const p = v3(q.x, q.y, FUNDO + 0.1); this.m.som.fx(`pop${1 + (i % 3)}`, 0.34, 0.95 + i * 0.07); this.cacos.solta(p, q.tipo === 'estrela' ? 0xffd24a : CORES[q.cor], vale ? 12 : 8); if (q.o) q.o.removeFromParent(); this.casas.splice(this.casas.indexOf(q), 1);
    if (this.falta > 0) { this.falta--; if (vale) this.acertou(p.add(v3(0, 0.2, 0.3)), min(30, vale * 2)); else { this.feito++; this.p.meta(this.feito, this.total); } } else if (vale) this.acertou(p, vale, false);
    for (const b of this.casas.filter((z) => z.tipo !== 'cor' && z.tipo !== 'estrela' && !z.sai && abs(z.c - q.c) <= 1 && abs(z.r - q.r) <= 1)) if (b.tipo === 'pomba') this.livra(b); else this.murcha(b); if (q.tipo === 'estrela') this.rasante(q.r);
  }
  /** A bolha estoura, e a pombinha vai embora para o ninho dela. */
  private livra(b: Casa): void { b.sai = true; this.casas.splice(this.casas.indexOf(b), 1); const o = b.o!; b.bolha!.removeFromParent(); this.m.som.fx('pop1', 0.3, 1.5); this.m.som.fx(`passaro${inteiro(1, 3)}`, 0.24, 1.1); for (let i = 0; i < 7; i++) this.m.solta(i % 2 ? 'agua' : 'brilho', v3(b.x + sorteio(-0.3, 0.3), b.y + sorteio(-0.3, 0.3), FUNDO + 0.3), sorteio(0.05, 0.09), v3(sorteio(-0.8, 0.8), sorteio(0, 1.2), 0.4), 0.7, 2); this.m.solta('coracao', v3(b.x, b.y + 0.2, FUNDO + 0.4), 0.16, v3(0, 0.9, 0.2), 1, 0); this.p.letreiro('Livre!', v3(b.x, b.y + 0.3, FUNDO + 0.5), '#dff3ff'); this.aves.push({ o, asas: b.asas!, v: v3(um([-1, 1]) * sorteio(0.9, 1.4), 1, 0.9), t: 0 }); }
  /** O balão-Príncipe esvazia e sai rodopiando. */
  private murcha(b: Casa): void { b.sai = true; this.casas.splice(this.casas.indexOf(b), 1); this.vai_embora(b.o!); }
  private vai_embora(o: THREE.Group): void { const de = o.position.clone(), L = um([-1, 1]), s = o.scale.x; this.m.som.fx('sopro2', 0.24, 1.7); this.m.som.fx('cuic1', 0.16, 1.5); this.anima(1.5, (k) => { const a = k * 17; o.position.set(de.x + L * (k * 2.4 + sin(a) * 0.5 * (1 - k)), de.y + k * 2.9 + sin(a * 1.3) * 0.34, de.z + 0.4 + k); o.rotation.set(sin(a) * 0.5, a * 0.5, a * L); o.scale.setScalar(max(0.01, s * (1 - k * 0.85))); }, () => o.removeFromParent()); }
  /** O Leleco passa voando e limpa a fila inteira. */
  private rasante(r: number): void {
    const y = this.lugar(0, r)[1], alvos = this.casas.filter((q) => q.r === r && !q.sai && !this.linha.includes(q)).sort((a, b) => a.x - b.x), leo = this.leo; this.m.som.fx('sopro', 0.3, 0.8); this.m.som.fx('carrilhao', 0.16, 1.2); this.leoOcupado = 1.5; if (leo) { const de = leo.p.clone(), a = v3(this.cx0 - 3.4, y - 0.5, FUNDO + 0.55), b = v3(this.cx0 + 3.4, y - 0.5, FUNDO + 0.55); this.anima(0.3, (k) => { leo.p.lerpVectors(de, a, macio(k)); leo.chao = leo.p.y; }, () => this.anima(0.7, (k) => { leo.p.lerpVectors(a, b, k); leo.chao = leo.p.y; this.mira.set(leo, PI / 2); }, () => { const c = leo.p.clone(); this.anima(0.5, (k) => { leo.p.lerpVectors(c, this.leoLugar(), macio(k)); leo.chao = leo.p.y; }, () => this.olham()); })); }
    alvos.forEach((q, i) => this.depois(0.3 + 0.7 * ((q.x - this.cx0 + 3.4) / 6.8), () => { if (!q.sai) { if (q.tipo === 'pomba') this.livra(q); else if (q.tipo === 'falso') this.murcha(q); else this.estoura(q, i, i === alvos.length - 1 ? alvos.length : 0); } })); this.adia = 1.05;
  }
  private leoOcupado = 0; private adia = 0; private leoLugar(): THREE.Vector3 { return v3(this.cx0 + this.leoAlvo.x, this.leoAlvo.y, this.leoAlvo.z); }
  /** Depois de cada jogada: completa os balões, comemora, e vê se este terraço já está livre. */
  private segue(n: number): void {
    if (this.adia > 0) { const s = this.adia; this.adia = 0; this.preso = max(this.preso, s + 0.05); this.depois(s, () => this.segue(n)); return; } if (this.fase !== 'liga') return;
    if (n >= 5) { this.premio = true; this.p.letreiro(um(['Que caminhão!', 'Sensacional!', 'Uau!']), v3(this.cx0, 1.9, FUNDO + 1), '#ffe27a'); } if (n >= 4) { this.festeja = 1.2; this.olham(); void gente.tom?.faz(um<Jeito>(['comemora', 'pula'])); this.ela.c.agir('palmas'); this.faz('pula'); this.late('feliz'); } else if (Math.random() < 0.5) { this.faz(um(['pula', 'patinha', 'inclina'])); if (Math.random() < 0.5) this.late('brinca'); }
    if (this.falta <= 0 && !this.pombas().length) this.limpa(); else this.enche();
  }

  /* ---------- o estalo no meio do caminho ---------- */
  private estala(): void {
    const cri = gente.crisinhe, c = this.cri, falsos = this.casas.filter((q) => q.tipo === 'falso').length; this.espera = this.ritmo; if (!cri || !c || this.naveT >= 0 || falsos >= [2, 3, 4][this.nivel]) return; this.naveT = 0; const L = um([-1, 1]), n = this.nave, y = Y0 + (this.R - 1) * DY * 0.55, de = this.cx0 + L * 6.5, para = this.cx0 + L * 0.9, sai = this.cx0 - L * 6.5; n.visible = c.c.raiz.visible = true; cri.humor = 'feliz'; this.m.som.fx('sopro', 0.14, 1.4);
    const voa = (x: number, k: number): void => { n.position.set(x, y + sin(this.t * 2.4) * 0.07, FUNDO - 1.7); n.rotation.set(0.12, this.t * 0.6, (x > para ? -1 : 1) * 0.1 * k); c.p.set(x, n.position.y - 0.02, FUNDO - 1.7); c.chao = c.p.y; c.angulo = -L * 0.25; };
    this.anima(1.1, (k) => voa(de + (para - de) * (1 - (1 - k) ** 3), 1 - k), () => { void cri.faz('estala'); this.depois(ESTALO, () => { this.m.som.fx('estalo', 0.42, 1); const o = this.casas.filter((q) => q.tipo === 'cor' && !q.sai && !this.linha.includes(q)); if (o.length && this.fase === 'liga') { const q = um(o); q.tipo = 'falso'; q.o = falso(); q.o.position.set(q.x, q.y, FUNDO); this.g.add(q.o); this.cresce(q.o, 0, 0.45, 1.15); this.cacos.solta(v3(q.x, q.y, FUNDO + 0.2), 0xffffff, 7); this.garante(); this.dica = undefined; if (this.linha.length && !this.voando) this.linha = this.linha.filter((b) => b !== q); } }); this.anima(2, () => voa(para, 0), () => this.anima(1, (k) => voa(para + (sai - para) * k * k, k), () => { n.visible = c.c.raiz.visible = false; this.naveT = -1; })); });
  }

  /* ---------- as caixas ---------- */
  private limpa(): void { // o terraço ficou livre: os que sobraram sobem para o céu
    this.fase = 'caixa'; this.preso = 1e9; this.festeja = 1.6; this.olham(); for (const q of this.casas.splice(0)) if (q.tipo === 'cor') this.soltos.push({ x: q.x, y: q.y, z: FUNDO, cor: q.cor, v: sorteio(1.4, 2.4), f: q.fase }); else if (q.o) { const o = q.o; this.anima(2, (k) => { o.position.y = q.y + k * k * 6; }, () => o.removeFromParent()); } this.m.som.fx('estrelas', 0.2, 1); this.late('feliz'); void gente.tom?.faz('comemora'); void gente.leleco?.faz('comemora'); this.ela.c.agir('comemora');
    this.depois(1.1, () => this.traz());
  }
  private vaga(i: number): THREE.Vector3 { const n = this.caixas.length, passo = n > 3 ? 0.93 : 1.16; return v3(this.cx0 + (i - (n - 1) / 2) * passo, 0, 0.5); }
  private traz(): void {
    this.zoomAlvo = 1; this.olham(); this.p.fala('pc_ny2'); const n = [3, 3, 4][this.nivel], C: [number, number][] = [[0xe2577f, 0xfff0c4], [0x4f8fd4, 0xffd24a], [0x62b356, 0xfff0c4], [0x8d6bc9, 0xffd24a]], meio = floor(n / 2); this.caixas = Array.from({ length: n }, (_, i) => { const b = caixa(...C[(i + this.etapa) % 4]); return { ...b, dele: i === meio, boneco: null, i }; });
    this.tom?.vai(this.cx0 - 1.45, -1.55, 1.4, () => this.olham()); this.ela.vai(this.cx0 - 0.3, -1.25, 1.2, () => this.olham()); this.caixas.forEach((b, i) => { const v = this.vaga(i); b.g.position.copy(v).setY(7); b.tampa.visible = false; this.g.add(b.g); this.anima(0.75, (k) => { const q = k < 0.62 ? 1 - (k / 0.62) ** 2 : sin(((k - 0.62) / 0.38) * PI) * 0.045; b.g.position.y = 7 * q; b.g.scale.y = 1 - (k > 0.62 ? sin(((k - 0.62) / 0.38) * PI) * 0.12 : 0); }, () => { this.m.som.fx('pouso', 0.24, 1.1); for (let j = 0; j < 4; j++) this.m.solta('migalha', v3(v.x + sorteio(-0.4, 0.4), 0.05, v.z + 0.4), 0.05, v3(sorteio(-0.8, 0.8), 0.6, 0.4), 0.5, 3); }, 0.25 + i * 0.16); });
    // ele fareja, toma distância e pula para dentro
    this.depois(1.5, () => { const a = this.vaga(meio), d = this.dog; d.vai(a.x, -0.42, 1.7, () => { d.angulo = 0; this.focinho(0.5); this.depois(0.65, () => { this.late('brinca'); d.salta(0.72, 0.5, 0.14, v3(a.x, 0.06, a.z - 0.02), () => { this.m.som.fx('pouso', 0.2, 0.9); this.lulu.jeito = 'senta'; this.caixas.forEach((b) => { if (!b.dele) { const f = falso(); f.position.set(0, 0.42, 0); b.g.add(f); b.boneco = f; this.cresce(f, 0.1, 0.5, 1); this.m.som.fx('cuic3', 0.14, 1.2); } }); this.depois(1.1, () => this.tampa()); }); }); }); });
  }
  private tampa(): void { // as tampas caem, e todo mundo some lá dentro
    this.lulu.jeito = 'deita'; this.dog.c.olhar.set(0, 0); for (const b of this.caixas) { const t = b.tampa; t.visible = true; this.anima(0.55, (k) => { const q = macio(k); t.position.set(0, CAIXA.a + (1 - q) * 1.5, 0); t.rotation.set((1 - q) * 0.5, 0, (1 - q) * 0.4); if (b.boneco) b.boneco.position.y = 0.42 - q * 0.05; }, () => { t.position.y = CAIXA.a; if (b.boneco) b.boneco.visible = false; }); } this.depois(0.42, () => { this.dog.c.raiz.visible = false; }); this.depois(0.56, () => { this.m.som.fx('toc', 0.26, 0.8); this.fase = 'mexe'; this.trocas = [3, 5, 7][this.nivel] + this.etapa; this.depois(0.5, () => this.troca()); });
  }
  private troca(): void {
    if (!this.trocas--) { this.fase = 'escolhe'; this.preso = 0.15; this.parada = 0; this.p.fala('pc_ny3'); return; }
    const l = this.caixas, dele = l.find((b) => b.dele)!, a = Math.random() < 0.7 ? dele : um(l), b = um(l.filter((q) => q !== a)), pa = this.vaga(a.i), pb = this.vaga(b.i), dur = [0.78, 0.56, 0.4][this.nivel] * (1 - 0.06 * this.etapa) * (1 + 0.16 * (abs(a.i - b.i) - 1)); [a.i, b.i] = [b.i, a.i]; this.m.som.fx('swish', 0.16, 1.1);
    this.anima(dur, (k) => { const q = macio(k), s = sin(k * PI); a.g.position.set(pa.x + (pb.x - pa.x) * q, s * 0.05, pa.z + s * 0.62); b.g.position.set(pb.x + (pa.x - pb.x) * q, s * 0.05, pb.z - s * 0.5); a.g.rotation.y = s * 0.22 * sign(pb.x - pa.x); b.g.rotation.y = -a.g.rotation.y; }, () => this.depois([0.16, 0.07, 0.03][this.nivel], () => this.troca()));
  }
  abre(q: Presente): void {
    this.preso = 1e9; const t = q.tampa, L = um([-1, 1]); this.m.som.fx('pop2', 0.3, 0.9); this.anima(0.8, (k) => { t.position.set(L * k * 1.1, CAIXA.a + sin(k * PI * 0.8) * 1.5 - k * k * 0.9, -k * 1.1); t.rotation.set(k * 3, 0, -L * k * 4); t.scale.setScalar(max(0.01, 1 - k * k)); }, () => { t.visible = false; });
    if (!q.dele) { const f = q.boneco!; f.visible = true; this.anima(0.3, (k) => { f.position.y = 0.4 + k * 0.6; }, () => { this.g.attach(f); this.vai_embora(f); this.errou(); this.p.letreiro('Era balão!', q.g.position.clone().add(v3(0, 1.3, 0.2)), '#fff3d8'); this.ela.c.agir('olha'); const i = this.caixas.indexOf(q); void i; this.anima(0.35, (k) => q.g.scale.setScalar(max(0.01, 1 - k)), () => q.g.removeFromParent(), 0.5); this.caixas = this.caixas.filter((b) => b !== q); this.preso = 0.7; }); return; }
    const d = this.dog, p = q.g.position; d.c.raiz.visible = true; d.chao = 0.06; d.poe(p.x, p.z, 0); this.lulu.jeito = 'pe'; this.depois(0.16, () => { this.late('feliz'); d.salta(0.95, 0.6, 0.06, v3(p.x, 0, this.m.medida.l > this.m.medida.a ? 1.16 : 1.42), () => { this.gira(0.9); this.faz('sacode'); }); this.m.coracoes(4); for (let i = 0; i < 14; i++) this.m.solta('brilho', v3(p.x + sorteio(-0.3, 0.3), 0.8, p.z), sorteio(0.05, 0.1), v3(sorteio(-1.2, 1.2), sorteio(1, 2.4), sorteio(0, 0.8)), 0.9, 2.4); this.acertou(v3(p.x, 1.35, p.z + 0.3), 20); this.ela.c.agir('palmas'); void gente.tom?.faz('comemora'); void gente.leleco?.faz('ri'); });
    for (const b of this.caixas) this.anima(0.4, (k) => b.g.scale.setScalar(max(0.01, 1 - k * k)), () => b.g.removeFromParent(), b === q ? 1.5 : 0.9); this.caixas = []; this.fase = 'pula'; this.depois(2.1, () => (this.etapa + 1 < this.etapas ? this.proximo() : this.subiu()));
  }

  /* ---------- de um terraço para o outro ---------- */
  private proximo(): void {
    this.zoomAlvo = 0; const de = this.cx0; this.etapa++; const para = this.cx0, beira = TERRACO.l / 2 - 0.62; this.tetos.forEach((t, i) => { t.visible = i === this.etapa || i === this.etapa - 1; }); this.m.som.fx('vupt2', 0.24, 0.9);
    const vai = (a: Ator | null, x: number, z: number, atraso: number, vel: number): void => { if (a) this.depois(atraso, () => a.vai(de + beira, z, vel, () => { this.m.som.fx('vupt', 0.2, 1.1); a.angulo = PI / 2; a.salta(1.25, 0.95, 0.1, v3(para - beira, 0, z), () => { this.m.som.fx('pouso', 0.2, 1); a.vai(para + x, z, vel, () => this.olham()); }); })); }; vai(this.dog, 0.66, -0.95, 0, 3.6); vai(this.ela, -0.4, -1.15, 0.28, 3.3); vai(this.tom, -1.62, -1.25, 0.55, 3.3);
    const leo = this.leo; if (leo) { const a = leo.p.clone(), b = this.leoLugar(); this.leoOcupado = 9; this.mira.set(leo, PI / 2); this.anima(2.7, (k) => { const q = macio(k); leo.p.lerpVectors(a, b, q); leo.p.y += sin(q * PI) * 1.1; leo.chao = leo.p.y; }, () => { this.leoOcupado = 0; this.olham(); }, 0.3); }
    this.anima(2.9, (k) => { this.cx = de + (para - de) * macio(k); this.m.enquadra(); }, () => { this.cx = para; this.m.enquadra(); this.enche(true); this.fase = 'liga'; this.preso = 0.9; this.espera = this.ritmo * 0.7; this.parada = 0; }, 0.5);
  }

  /* ---------- o Crisinhe sobe demais ---------- */
  private subiu(): void {
    const c = this.cri, q = gente.crisinhe, som = this.m.som; this.zoomAlvo = 0; this.fase = 'sobe'; this.preso = 1e9; this.ela.vai(this.cx0 - 1, -1.1, 1.6, () => this.mira.set(this.ela, 0.5)); this.tom?.vai(this.cx0 - 1.85, -1.3, 1.6, () => this.mira.set(this.tom!, 0.6)); this.dog.vai(this.cx0 + 1.05, -0.7, 1.8, () => this.mira.set(this.dog, -0.6)); if (c && q) { c.c.raiz.visible = true; c.chao = 0; c.poe(this.cx0 + 3.1, -1.5, -PI / 2); c.vai(this.cx0, -1.6, 2.1, () => { this.mira.set(c, 0); void q.faz('estala'); }); this.mira.delete(c); }
    // os balões amarram nele, um monte de cada vez
    const linhas = this.N <= 8 ? [3, 3, 2] : this.N <= 11 ? [3, 4, 3, 1] : [3, 4, 4, 3]; linhas.forEach((n, r) => { for (let i = 0; i < n; i++) this.cacho.push({ x: (i - (n - 1) / 2) * 0.64, y: 2.05 + r * 0.6, cor: (i * 2 + r) % this.cores, f: Math.random() * 7, on: false }); });
    this.depois(1.7 + ESTALO, () => { som.fx('estalo', 0.46, 1); this.fios.visible = true; this.cacho.forEach((b, i) => this.depois(i * 0.07, () => { b.on = true; b.f = this.t; som.fx(`pop${1 + (i % 3)}`, 0.16, 1.3 + i * 0.03); })); const t = this.N * 0.07; this.depois(t + 0.1, () => { this.altoAlvo = this.teto; if (q) { q.careta = 'medo'; void q.faz('susto'); } som.fx('sopro2', 0.24, 0.8); }); this.depois(t + 1.5, () => { this.p.fala('crisinhe_socorro', 'povo'); q?.falar(3); }); this.depois(t + 4.6, () => { this.p.fala('pc_ny4'); this.fase = 'desce'; this.preso = 0.1; this.parada = 0; }); });
  }
  /** Até onde ele sobe: o monte de balões ainda cabe na tela. */
  private get teto(): number { const { l, a } = this.m.medida; if (l > a) return 0.95; return max(1.3, this.topo + 0.75 - 2.05 - 0.6 * (this.N <= 8 ? 2 : 3) - 0.4); }
  private centro(b: { x: number; y: number; f: number }): THREE.Vector3 { return v3(this.cx0 + b.x + sin(this.t * 1.3 + b.x * 2) * 0.05 + this.balanca * b.y * 0.1, this.alto + b.y + sin(this.t * 1.7 + b.f) * 0.03, FUNDO + 1.75 + (b.x % 0.5) * 0.2); }
  solta(p: THREE.Vector3 | null, qual?: NovaYork['cacho'][number]): void {
    let b = qual ?? null; if (!b && p) { const o = this.m.cam.position, dir = p.clone().sub(o).normalize(); let m = 0.55; for (const q of this.cacho) if (q.on) { const c = this.centro(q), e = dir.clone().multiplyScalar(c.clone().sub(o).dot(dir)).add(o).distanceTo(c); if (e < m) { m = e; b = q; } } } if (!b) return;
    const depressa = this.nivel > 0 && this.t - this.tocou < 0.3; this.tocou = this.t; b.on = false; const c = this.centro(b), resta = this.cacho.filter((q) => q.on).length, q = gente.crisinhe; this.cacos.solta(c, CORES[b.cor], 12); this.m.som.fx(`pop${inteiro(1, 3)}`, 0.34, 1); this.altoAlvo = (this.teto * resta) / this.N; this.balanca += b.x < 0 ? 0.5 : -0.5; if (depressa) { this.balanca *= 2.4; this.p.letreiro('Devagar!', c.clone().add(v3(0, 0.3, 0.2)), '#ffd9c9'); void q?.faz('susto'); } else this.p.letreiro(resta ? String(resta) : 'Chegou!', c.clone().add(v3(0, 0.25, 0.2)), '#fff3d8');
    if (!resta) { this.fase = 'fim'; this.preso = 1e9; this.fios.visible = false; this.depois(0.55, () => { this.m.som.fx('pouso', 0.26, 0.9); if (q) { q.careta = ''; q.humor = 'feliz'; } const d = this.dog; d.vai(this.cx0 + 0.55, -1.05, 1.8, () => { d.angulo = -1.9; this.faz('patinha'); this.late('feliz'); this.m.coracoes(5); void q?.faz('ri'); this.mira.set(d, -1.2); }); this.acertou(v3(this.cx0, 1.6, -1.2), 20); }); } else this.acertou(c, 4);
  }

  /* ---------- a ajuda ---------- */
  gesto(): Gesto | null {
    if (this.fase === 'liga') { if (this.voando || this.linha.length) return null; this.dica ??= this.melhor(5); const l = this.dica; if (l.length < 2) return null; const a = l[0], b = l[l.length > 2 ? 2 : 1]; return { de: v3(a.x, a.y, FUNDO), ate: v3(b.x, b.y, FUNDO) }; }
    if (this.fase === 'escolhe') { const q = this.caixas.find((b) => b.dele); return q ? { de: q.g.position.clone().add(v3(0, 0.45, 0.42)) } : null; } if (this.fase === 'desce') { const b = this.cacho.filter((q) => q.on).pop(); return b ? { de: this.centro(b) } : null; } return null;
  }
  /** Para os testes: a melhor jogada de agora. */
  piloto(): void { if (this.preso > 0 || this.voando) return; if (this.fase === 'liga') { const l = this.melhor(5); if (l.length) this.joga(l); } else if (this.fase === 'escolhe') { const q = this.caixas.find((b) => b.dele); if (q) this.abre(q); } else if (this.fase === 'desce' && this.t - this.tocou > 0.55) this.solta(null, this.cacho.filter((q) => q.on).pop()); }

  /* ---------- quadro a quadro ---------- */
  protected roda(dt: number): void {
    const { baloes: B, t } = this; let n = 0; const pw = (v: number): number => 1 - exp(-dt * v); if (abs(this.zoom - this.zoomAlvo) > 0.001) { this.zoom += THREE.MathUtils.clamp(this.zoomAlvo - this.zoom, -dt / 1.1, dt / 1.1); this.m.enquadra(); } this.longe.position.x = this.cx * 0.45;
    if (this.fase === 'liga' && this.preso <= 0 && !this.voando && (this.espera -= dt) <= 0) this.estala(); if (this.festeja > 0 && (this.festeja -= dt) <= 0) this.olham();
    // os balões da grade
    for (const q of this.casas) { const [tx, ty] = this.lugar(q.c, q.r); q.x += (tx - q.x) * pw(8); q.y += THREE.MathUtils.clamp((ty - q.y) * pw(6), -dt * 9, dt * 9); q.brilho *= exp(-dt * 5); const on = this.linha.includes(q), b = sin(t * 1.6 + q.fase), s = 1 + (on ? 0.13 + 0.03 * sin(t * 12) : 0) + q.brilho * 0.16, y = q.y + b * 0.03; if (q.tipo === 'cor' && n < 60) B.poe(n++, q.x, y, FUNDO + (on ? 0.25 : 0), s, sin(t * 1.1 + q.fase * 2) * 0.07, q.cor, on ? 1.18 : 1, sin(q.fase) * 0.3); else if (q.o) { q.o.position.set(q.x, y, FUNDO + (on ? 0.25 : 0)); if (q.tipo !== 'pomba') q.o.rotation.set(0, sin(t * 0.9 + q.fase) * 0.45, sin(t * 1.3 + q.fase) * 0.09); else { q.asas!.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.25 + 0.55 * max(0, sin(t * 9 + q.fase)) * +(sin(t * 0.9 + q.fase) > 0.3)); }); q.ave!.rotation.y = sin(t * 0.8 + q.fase) * 0.5; } if (q.brilho > 0.01 || on) q.o.scale.setScalar(s * (q.tipo === 'falso' ? 1.15 : 1)); } }
    for (const q of this.soltos.slice()) { q.v += dt * 1.6; q.y += q.v * dt; q.x += sin(t * 1.4 + q.f) * dt * 0.3; if (q.y > 13) this.soltos.splice(this.soltos.indexOf(q), 1); else if (n < 60) B.poe(n++, q.x, q.y, q.z, 1, sin(t * 2 + q.f) * 0.1, q.cor); }
    // o Crisinhe pendurado no cacho
    const sobe = this.altoAlvo - this.alto; this.alto += THREE.MathUtils.clamp(sobe * pw(3.2), -dt * 2.4, dt * 2.4); this.balanca *= exp(-dt * 1.7); if (this.cacho.length) { const P = this.fios.geometry.attributes.position, c = this.cri, x = this.cx0 + sin(t * 1.5) * 0.05 * min(1, this.alto) + this.balanca * 0.05; if (c && (this.alto > 0.01 || this.fase === 'desce')) { c.p.set(x, this.alto, FUNDO + 1.75); c.chao = this.alto; c.c.raiz.rotation.z = sin(t * 2.1) * 0.07 * min(1, this.alto) - this.balanca * 0.12; } this.cacho.forEach((b, i) => { const q = this.centro(b); if (b.on && n < 64) { const k = min(1, (t - b.f) / 0.3 + (this.fase === 'sobe' ? 0 : 1)); B.poe(n++, q.x, q.y, q.z, 0.82 * (0.2 + 0.8 * macio(k)), -b.x * 0.16 + sin(t * 1.9 + b.f) * 0.05, b.cor); P.setXYZ(i * 2, q.x, q.y - 0.4, q.z); P.setXYZ(i * 2 + 1, x, this.alto + 1, FUNDO + 1.68); } else { P.setXYZ(i * 2, 0, -50, 0); P.setXYZ(i * 2 + 1, 0, -50, 0); } }); P.needsUpdate = true; }
    B.fecha(n); this.cacos.passa(dt);
    // o risco do dedo
    const l = this.linha.map((q) => v3(q.x, q.y + 0.03, FUNDO + 0.5)); if (this.ponta && l.length && !this.voando) l.push(this.ponta.clone().setZ(FUNDO + 0.5)); this.risco.mostra(l);
    for (const a of this.aves.slice()) { a.t += dt; const k = min(1, a.t); a.o.position.addScaledVector(a.v, dt * (0.4 + k)); a.v.y += dt * 1.1; a.o.rotation.y += (atan2(a.v.x, a.v.z) - a.o.rotation.y) * pw(5); a.asas.forEach((s, i) => { s.rotation.z = (i ? -1 : 1) * (0.2 + 0.85 * sin(a.t * 24)); }); if (a.t > 4.5) { a.o.removeFromParent(); this.aves.splice(this.aves.indexOf(a), 1); } }
    // todo mundo no lugar, olhando para onde interessa
    for (const a of [this.tom, this.ela, this.dog, this.leo, this.cri]) { const m = a ? this.mira.get(a) : undefined; if (!a || m === undefined || a.andando || a.pulando) continue; const d = ((m - a.angulo + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; a.angulo += d * pw(7); }
    if (this.leo) { if (this.leoOcupado > 0) this.leoOcupado -= dt; else { const v = this.leoLugar(); this.leo.p.x += (v.x - this.leo.p.x) * pw(3); this.leo.p.z += (v.z - this.leo.p.z) * pw(3); this.leo.p.y = v.y + sin(t * 1.9) * 0.06; this.leo.chao = this.leo.p.y; } } for (const a of [this.tom, this.leo, this.cri]) a?.passo(dt); this.p.olhar.set(0, this.fase === 'desce' || this.fase === 'sobe' ? 0.35 : this.zoom > 0.5 ? -0.25 : 0.2);
  }
  override acaba(): void { super.acaba(); this.lulu.jeito = 'pe'; this.dog.c.raiz.visible = true; for (const a of [this.tom, this.leo, this.cri]) if (a) { a.larga(); a.c.raiz.rotation.z = 0; } for (const q of Object.values(gente)) if (q) { q.raiz.removeFromParent(); q.raiz.visible = true; q.humor = 'normal'; q.careta = ''; q.voando = false; } void gente.leleco?.poe('armadura', false, true); void gente.tom?.poe('escudo', true, true); }
}
export const novayork: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'terraco', ceu: () => ceuPintado(['#f9ead2', '#e6eef2', '#bfe0f2', '#8ecbec', '#66b4e4', '#559fdb', '#4a92d4']), nevoa: [0xcfe3f0, 17, 62], prepara: async () => { const [leleco, tom, crisinhe] = await Promise.all([buscaGente('leleco'), buscaGente('tom'), buscaGente('crisinhe')]); gente = { leleco: leleco ?? undefined, tom: tom ?? undefined, crisinhe: crisinhe ?? undefined }; await Promise.all([leleco?.poe('armadura', true, true), tom?.poe('escudo', true, true), crisinhe?.poe('luva', true, true)]); }, cria: (p) => new NovaYork(p), antes, depois };
