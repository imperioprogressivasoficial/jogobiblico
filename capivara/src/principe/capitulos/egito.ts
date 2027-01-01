/** Capítulo 5, Egito: o labirinto no escuro. O dedo diz aonde ir, a lanterna abre um buraco de luz, cada tocha acesa fica acesa, e o faro do Príncipe deixa pegadas no caminho certo. A porta só abre para quem acha o desenho que falta. A múmia que anda por ali é o Crisinhe enrolado na faixa. */
import * as THREE from 'three';
import { buscaGente, comoBicho, type Pessoa } from '../../gente/ator';
import { Ator } from '../../jogos/ator';
import { inteiro, macio, sorteio, um, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele } from '../jogos/base';
import { antes, depois } from './egito-cena';
import { ALTO, C, chama, DESENHOS, desenho, escuro, joiaAzul, lajota, lanterna, LUZES, mumia, pedacoDe, pegada, porta, quadro, sombrinha, tesouro, tocha, type Desenho } from './egito-pecas';
import type { Roteiro } from './roteiros';

const { PI, sin, cos, abs, min, max, hypot, exp, atan2 } = Math;
/** O labirinto tem 7 casas de largura; a porta fica sempre na do meio. */
const W = 7, MEIO = 3, LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const px = (i: number): number => (i - MEIO) * C, pz = (j: number): number => -j * C;
type Casa = [i: number, j: number];
interface Tocha { c: Casa; g: THREE.Group; fogo: THREE.Group; acesa: number }
interface Lajota { c: Casa; e: Desenho; g: THREE.Group; certa: boolean; usada: boolean }
interface Secao { de: number; ate: number; g: THREE.Group; tochas: Tocha[]; lajotas: Lajota[]; quadro: THREE.Group; falta: THREE.Vector3; certa: Desenho; porta: THREE.Group; casa: Casa; acordou: boolean; aberta: boolean; brilho: number; livres: Casa[] }

let vilao: Pessoa | null = null;

export class Egito extends RodadaDele {
  private readonly livre: boolean[][] = []; private readonly secoes: Secao[] = []; private readonly veu = escuro(); private readonly lanterna = lanterna(); private readonly pegadas = Array.from({ length: 9 }, pegada);
  private readonly sombras = [sombrinha(0.2), sombrinha(0.17), sombrinha(0.2)]; private readonly mum = mumia(); private readonly joia = joiaAzul(); private readonly sala: THREE.Group; private readonly salaDe: number;
  /** Onde ela está, para onde vai e com que pressa. */
  x = 0; z = pz(2); private v = 0; private rumo = PI; private rota: THREE.Vector2[] = []; private trilha: THREE.Vector2[] = []; private d: Dedo | null = null; private refaz = 0;
  private cam = v3(0, 0, pz(2)); private larga_ = 0; private lado = 0; private aperto = false; private acesa = 0; private secao = 0; private raio = 0; private faroEm = 0; private faroPode = 0; private explicou = false; private viu = false;
  private m_ = { on: false, x: 0, z: 0, rota: [] as Casa[], para: 0, susto: 0, gira: 0, magra: 1, rumo: 0, passo: 0, alto: 0 }; private crisinhe: Ator | null = null;
  /** anda pelo labirinto; puxa a faixa da múmia; fim. */
  fase: 'anda' | 'puxa' | 'fim' = 'anda'; private puxoes = 0; private puxando: number | null = null; private fita: THREE.Mesh; private novelo = new THREE.Group();

  constructor(p: Palco) {
    super(p, [0, pz(2), PI], [0, pz(2) + 0.74, PI], 0.39, [], 0.4);
    const nv = p.nivel, H = [7, 9, 11][nv], ns = [2, 3, 3][nv], nt = [2, 2, 3][nv]; this.ajudaEm = [3, 8, 15][nv]; this.tolera = [2, 6];
    this.livre.push(Array(W).fill(false)); for (let k = 0; k < ns; k++) this.secoes.push(this.monta(k, H, nt));
    // a sala do tesouro, depois da última porta
    const s0 = (this.salaDe = this.livre.length); this.livre.push(this.fila([MEIO])); for (let j = 0; j < 4; j++) this.livre.push(this.fila([1, 2, 3, 4, 5])); this.livre.push(this.fila([]));
    this.livre[s0 + 4] = this.fila([2, 4]); this.livre[s0 + 4][2] = this.livre[s0 + 4][4] = false; this.livre[s0 + 3][1] = this.livre[s0 + 3][5] = false; // o pedestal e as arcas
    const chao = this.livre.map((l) => l.slice()); for (let j = s0 + 1; j < s0 + 5; j++) for (let i = 1; i < 6; i++) chao[j][i] = true;
    for (const s of this.secoes) { for (const t of s.tochas) chao[t.c[1]][t.c[0]] = true; } for (const s of this.secoes) s.g.add(pedacoDe(chao, s.de, s.ate, (i, j) => chao[j][i])), this.g.add(s.g);
    this.sala = new THREE.Group(); this.sala.add(pedacoDe(chao, s0, this.livre.length - 1, (i, j) => chao[j][i])); const t = tesouro(); t.position.set(0, 0, pz(s0 + 3)); this.sala.add(t); this.g.add(this.sala);
    const inicio = pedacoDe([this.fila([]), this.fila([]), this.fila([]), ...this.livre.slice(0, 1)], 0, 3, () => false); inicio.position.z = 3 * C; this.g.add(inicio);
    for (const q of this.secoes) this.trancada(q);
    this.joia.position.set(0, 0.86, pz(s0 + 3) - C * 1.05); this.joia.visible = false; this.g.add(this.joia, this.veu.o, this.lanterna, ...this.pegadas, ...this.sombras, this.mum.g, this.novelo); this.mum.g.scale.setScalar(0.72); this.mum.g.visible = false; this.sombras[2].visible = false;
    this.fita = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.01, 1).translate(0, 0, 0.5), new THREE.MeshStandardMaterial({ color: 0xf1e7d2, roughness: 0.95 })); this.fita.visible = false; this.g.add(this.fita);
    if (vilao) { vilao.poe('luva', true); vilao.humor = 'feliz'; vilao.careta = ''; vilao.raiz.visible = false; this.g.add(vilao.raiz); this.crisinhe = new Ator(comoBicho(vilao), 0.46); }
    this.total = ns * (nt + 1) + [3, 4, 5][nv]; p.meta(0, this.total); this.marcaTrilha(true); this.poeTodos(1); this.preso = 0.8; p.fala('pc_egito1'); this.depois(2.6, () => this.fareja(true));
  }
  private fila(l: number[]): boolean[] { return Array.from({ length: W }, (_, i) => l.includes(i)); }
  vista() { const k = macio(this.larga_), pe = this.m.medida.l <= this.m.medida.a; return { alvo: v3(this.cam.x * (1 - k), 0.25, this.cam.z - 0.55 - 0.75 * k), l: 4.1 + 1.25 * k, a: pe ? 5.6 + 1.4 * k : 4.9 + k, de: v3(0, 1, 0.78) }; }

  /* ---------- o labirinto ---------- */
  private monta(k: number, H: number, nt: number): Secao {
    const j0 = this.livre.length; let mapa: boolean[][] = [], pontas: Casa[] = [];
    for (let vez = 0; vez < 300; vez++) { // sorteia até sair um com becos para as tochas
      mapa = Array.from({ length: H }, () => this.fila([])); const visto = new Set<string>(), pilha: Casa[] = [[MEIO, 1]]; mapa[1][MEIO] = true; visto.add('3,1');
      while (pilha.length) { const [i, j] = pilha[pilha.length - 1], l = LADOS.map(([a, b]) => [i + a * 2, j + b * 2] as Casa).filter(([a, b]) => a > 0 && a < W - 1 && b > 0 && b < H - 1 && !visto.has(`${a},${b}`)); if (!l.length) { pilha.pop(); continue; } const [a, b] = um(l); mapa[(j + b) / 2][(i + a) / 2] = mapa[b][a] = true; visto.add(`${a},${b}`); pilha.push([a, b]); }
      pontas = []; for (let j = 1; j < H; j += 2) for (let i = 1; i < W; i += 2) if (!(i === MEIO && (j === 1 || j === H - 2)) && LADOS.filter(([a, b]) => mapa[j + b]?.[i + a]).length === 1) pontas.push([i, j]);
      if (pontas.length >= nt) break;
    }
    mapa[0][MEIO] = mapa[H - 1][MEIO] = true; this.livre.push(...mapa, this.fila([1, 2, 3, 4, 5]), this.fila([1, 2, 3, 4, 5]));
    const g = new THREE.Group(), tochas = pontas.sort(() => Math.random() - 0.5).slice(0, nt).map(([i, j]): Tocha => { const c: Casa = [i, j + j0], q = tocha(), f = chama(); q.position.set(px(i), 0, pz(c[1])); f.position.y = 0.46; f.visible = false; q.add(f); g.add(q); this.livre[c[1]][i] = false; return { c, g: q, fogo: f, acesa: 0 }; });
    // o segredo: uma fileira que se repete, com um desenho faltando
    const nv = this.nivel, [A, B, D] = [...DESENHOS].sort(() => Math.random() - 0.5), tipo = (k + inteiro(0, 2)) % 3, seq = nv === 0 ? [[A, B, A, B, A], [A, A, B, A, A], [A, B, B, A, B]][tipo] : nv === 1 ? [[A, B, D, A, B, D], [A, A, B, B, A, A], [A, B, A, B, A, B]][tipo] : [[A, B, D, A, B, D], [A, B, B, A, B, B], [A, A, B, D, A, A]][tipo];
    const onde = nv < 2 ? seq.length - 1 : inteiro(2, seq.length - 1), certa = seq[onde], outras = [A, B, D].filter((e) => e !== certa), q = quadro(seq.map((e, i) => (i === onde ? null : e))), jp = j0 + H + 2;
    q.g.position.set(0, ALTO + 0.36, pz(jp) + 0.1); q.g.rotation.x = -0.62; g.add(q.g);
    const lajotas = [certa, ...outras].sort(() => Math.random() - 0.5).map((e, i): Lajota => { const c: Casa = [1 + i * 2, j0 + H + 1], l = lajota(e); l.position.set(px(c[0]), -0.065, pz(c[1])); g.add(l); return { c, e, g: l, certa: e === certa, usada: false }; });
    const pt = porta(); pt.position.set(0, 0, pz(jp)); g.add(pt); const livres: Casa[] = []; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (this.livre[j + j0][i]) livres.push([i, j + j0]);
    return { de: j0, ate: j0 + H + 1, g, tochas, lajotas, quadro: q.g, falta: q.falta, certa, porta: pt, casa: [MEIO, jp], acordou: false, aberta: false, brilho: 0, livres };
  }
  private trancada(s: Secao): void { this.livre[s.casa[1]][s.casa[0]] = s.aberta; }
  private passa(i: number, j: number): boolean { return !!this.livre[j]?.[i]; }
  private casaDe(x: number, z: number): Casa { return [THREE.MathUtils.clamp(Math.round(x / C) + MEIO, 0, W - 1), THREE.MathUtils.clamp(Math.round(-z / C), 0, this.livre.length - 1)]; }
  /** As distâncias andando, a partir de uma casa. */
  private distancias(de: Casa, ate = 1e9): Map<number, { d: number; de: number }> {
    const r = new Map([[de[1] * W + de[0], { d: 0, de: -1 }]]), fila = [de]; for (let n = 0; n < fila.length; n++) { const [i, j] = fila[n], a = r.get(j * W + i)!; if (a.d >= ate) continue; for (const [q, w] of LADOS) { const c = (j + w) * W + i + q; if (this.passa(i + q, j + w) && !r.has(c)) { r.set(c, { d: a.d + 1, de: j * W + i }); fila.push([i + q, j + w]); } } } return r;
  }
  private caminho(de: Casa, para: Casa, ate?: number): Casa[] | null { const m = this.distancias(de, ate); let c = para[1] * W + para[0]; if (!m.has(c)) return null; const l: Casa[] = []; while (c >= 0) { l.unshift([c % W, Math.floor(c / W)]); c = m.get(c)!.de; } return l; }

  /* ---------- o dedo ---------- */
  protected toca = (tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void => {
    if (this.fase === 'puxa') { if (tipo === 'desce') this.puxando = d.y; else if (this.puxando !== null && (tipo === 'sobe' || d.y - this.puxando > 42)) { this.puxando = null; this.puxa(); } return; }
    if (this.fase !== 'anda') return; if (tipo === 'sobe') { this.d = null; return; }
    if (tipo === 'desce' && this.perto(d, [0], () => this.cabeca().setY(0.3), 34) !== null && this.faroPode <= 0) { this.fareja(); return; } // tocou nele: ele cheira
    if (tipo === 'anda' && !this.d) return; this.d = d; this.segue();
  };
  /** Vai até a casa mais perto do dedo que dá para alcançar andando um pouco: assim ela nunca fica presa na parede. */
  private segue(): void {
    const d = this.d; if (!d) return; d.raio.setFromCamera(new THREE.Vector2((d.x / this.m.medida.l) * 2 - 1, 1 - (d.y / this.m.medida.a) * 2), this.m.cam); const q = this.noPlano(d, 0.1); if (!q) return; this.refaz = 0.14; this.parada = 0;
    const aqui = this.casaDe(this.x, this.z), m = this.distancias(aqui, 7); let melhor = -1, nota = 1e9; for (const [c, { d: n }] of m) { const e = hypot(px(c % W) - q.x, pz(Math.floor(c / W)) - q.z) + n * 0.03; if (e < nota) { nota = e; melhor = c; } }
    if (melhor >= 0) this.vai(this.caminho(aqui, [melhor % W, Math.floor(melhor / W)], 7));
  }
  private vai(l: Casa[] | null): void {
    if (!l) return; const p = l.map(([i, j]) => new THREE.Vector2(px(i), pz(j))); if (p.length > 1) { // só passa pelo meio da casa de agora se precisar dobrar
      const [a, b] = p, lado = abs(b.x - a.x) > 0.1 ? abs(this.z - a.y) : abs(this.x - a.x); if (lado < 0.13) p.shift(); }
    this.rota = p;
  }
  /** O próximo lugar certo: a tocha apagada mais perto, a lajota do desenho que falta, a porta ou a sala. */
  private alvo(): Casa | null {
    const s = this.secoes[this.secao], aqui = this.casaDe(this.x, this.z), m = this.distancias(aqui); if (!s) return [MEIO, this.salaDe + 1]; const volta = (c: Casa): Casa | null => LADOS.map(([a, b]) => [c[0] + a, c[1] + b] as Casa).find(([i, j]) => this.passa(i, j)) ?? null;
    const falta = s.tochas.filter((t) => !t.acesa).map((t) => volta(t.c)!).sort((a, b) => (m.get(a[1] * W + a[0])?.d ?? 99) - (m.get(b[1] * W + b[0])?.d ?? 99)); if (falta[0]) return falta[0];
    if (!s.aberta) return s.lajotas.find((l) => l.certa)!.c; return [MEIO, s.casa[1] + 1];
  }
  /** Para os testes: anda pelo caminho certo. */
  piloto(): void { const a = this.fase === 'anda' && !this.rota.length ? this.alvo() : null; if (a) this.vai(this.caminho(this.casaDe(this.x, this.z), a)); }
  /** Ele abaixa o focinho e as pegadas de luz aparecem no caminho. */
  private fareja(calado = false): void {
    if (this.fase !== 'anda' || this.acabando) return; const a = this.alvo(), l = a && this.caminho(this.casaDe(this.x, this.z), a); if (!l) return; this.faroPode = 3.2; this.faroEm = [9, 15, 26][this.nivel]; this.focinho(0.7); if (!calado) this.late('curto'); this.m.som.fx('sopro', 0.14, 1.8);
    const pts: [number, number, number][] = []; for (let k = 0; k + 1 < l.length && pts.length < this.pegadas.length; k++) { const [q, w] = [l[k], l[k + 1]], [dx, dz] = [px(w[0]) - px(q[0]), pz(w[1]) - pz(q[1])], g = atan2(-dx, -dz); for (const f of [0.5, 1]) { const n = pts.length % 2 ? 0.07 : -0.07; pts.push([px(q[0]) + dx * f + (dz / C) * n, pz(q[1]) + dz * f - (dx / C) * n, g]); } }
    this.pegadas.forEach((o, i) => { const q = pts[i]; o.visible = false; if (!q) return; const mt = o.material as THREE.MeshBasicMaterial; this.anima(3.4, (k) => { const s = k * 3.4, e = min(1, s * 5) * (1 - THREE.MathUtils.smoothstep(k, 0.72, 1)); if (k < 0.02) { o.position.set(q[0], 0.03, q[1]); o.rotation.y = q[2]; } o.visible = true; mt.opacity = 0.95 * e * this.semTapar(o.position); o.scale.setScalar(0.6 + 0.4 * min(1, s * 4) + 0.06 * sin(s * 6)); }, () => { o.visible = false; }, 0.25 + i * 0.13); });
  }
  /** A pegada some quando ficaria desenhada por cima do corpo de alguém. */
  private semTapar(q: THREE.Vector3): number { let v = 1; for (const a of [this.ela.p, this.dog.p, this.mum.g.position]) { const dx = abs(q.x - a.x), dz = a.z - q.z; v = min(v, max(THREE.MathUtils.smoothstep(dx, 0.3, 0.46), dz > 0 ? THREE.MathUtils.smoothstep(dz, 0.5, 0.72) : THREE.MathUtils.smoothstep(-dz, 0.24, 0.4))); } return v; }
  gesto(): Gesto | null {
    if (this.fase === 'puxa') { const a = this.mum.g.position; return { de: v3(a.x + 0.1, 0.35, a.z + 0.35), ate: v3(a.x + 0.1, 0.1, a.z + 1.5) }; }
    if (this.fase !== 'anda' || this.v > 0.1) return null; const a = this.alvo(), l = a && this.caminho(this.casaDe(this.x, this.z), a); if (!l || l.length < 2) return null; let n = 1; while (n < min(4, l.length - 1) && (l[n + 1][0] === l[0][0] || l[n + 1][1] === l[0][1]) && (l[n + 1][0] - l[n][0] === l[1][0] - l[0][0])) n++; return { de: v3(px(l[n][0]), 0.05, pz(l[n][1])) };
  }

  /* ---------- andando ---------- */
  private marcaTrilha(ja = false): void { const u = this.trilha[0]; if (ja || !u || hypot(u.x - this.x, u.y - this.z) > 0.07) { this.trilha.unshift(new THREE.Vector2(this.x, this.z)); if (this.trilha.length > 40) this.trilha.length = 40; } }
  private anda(dt: number): void {
    const V = [1.85, 2.15, 2.4][this.nivel], r = this.rota; let quer = 0;
    if (r.length && !this.ela.pulando && this.preso <= 0) { const q = r[0], dx = q.x - this.x, dz = q.y - this.z, d = hypot(dx, dz), resta = r.slice(1).reduce((a, b, i) => a + b.distanceTo(r[i]), d); quer = V * min(1, 0.25 + resta * 1.8) * (this.aperto ? 0.4 : 1); if (d < (r.length > 1 ? 0.15 : 0.03)) { r.shift(); } else { const p = min(d, this.v * dt); this.x += (dx / d) * p; this.z += (dz / d) * p; this.rumo = atan2(dx, dz); } }
    this.v += (quer - this.v) * (1 - exp(-dt * 9)); if (!r.length && this.v < 0.05) this.v = 0; this.marcaTrilha();
  }
  /** O ponto do caminho dela que fica a `d` metros para a frente. */
  private adiante(d: number): THREE.Vector2 | null { let a = new THREE.Vector2(this.x, this.z); for (const q of this.rota) { const n = a.distanceTo(q); if (n >= d) return a.clone().lerp(q, d / n); d -= n; a = q; } return null; }
  /** Ele vem atrás pela trilha; se ela vira para o lado dele, ele vai na frente; e num beco sem saída os dois se espremem, um para cada lado. Ninguém atravessa ninguém. */
  private cao(dt: number): void {
    const p = this.dog.p, t = this.trilha, hx = sin(this.rumo), hz = cos(this.rumo); let x = p.x, z = p.z; const rx = x - this.x, rz = z - this.z, longe = hypot(rx, rz), frente = rx * hx + rz * hz > 0.08, anda = this.v > 0.08; let d = 0, i = 0;
    while (i + 1 < t.length && d < 0.7) { d += t[i].distanceTo(t[i + 1]); i++; } let q: THREE.Vector2 | null = t[i] ?? t[0]; if (frente && longe < 1.1) q = anda ? this.adiante(0.78) : null; else if ((q.x - this.x) * hx + (q.y - this.z) * hz > 0.05) q = null;
    if (q) { const dx = q.x - x, dz = q.y - z, e = hypot(dx, dz), v = e > 0.05 ? min(3.4, e * 6.5) : 0, k = e > 0.001 ? min(e, v * dt) / e : 0, nx = x + dx * k, nz = z + dz * k, n = hypot(nx - this.x, nz - this.z); if (n > 0.6 || n >= longe) { x = nx; z = nz; } }
    let quer = 0; this.aperto = false; const ax = x - this.x, az = z - this.z, a = hypot(ax, az) || 0.01, lx = hz, lz = -hx, l = ax * lx + az * lz, f = 0.64 - 0.17 * min(1, abs(l) / (a * 0.9)); // de lado cabem mais perto do que em fila
    if (a < f + 0.04 && anda) { const s = l + this.lado * 0.01 >= 0 ? 1 : -1, k = min(1, dt * 13); quer = -s * 0.16; this.aperto = abs(l) < 0.24; x += lx * (s * 0.31 - l) * k; z += lz * (s * 0.31 - l) * k; if (a < f) { x += (ax / a) * (f - a) * k * 0.6; z += (az / a) * (f - a) * k * 0.6; } }
    this.lado += (quer - this.lado) * (1 - exp(-dt * (quer ? 12 : 5))); [x, z] = this.cabeNaCasa(x, z, 0.16); const mx = x - p.x, mz = z - p.z; if (hypot(mx, mz) > dt * 0.3) this.dog.angulo = atan2(mx, mz); else if (!anda && longe > 0.6) this.dog.angulo = atan2(this.x - x, this.z - z); p.x = x; p.z = z;
  }
  /** Não deixa entrar na parede. */
  private cabeNaCasa(x: number, z: number, r: number): [number, number] {
    const [i, j] = this.casaDe(x, z), m = C / 2 - r; if (!this.passa(i + 1, j)) x = min(x, px(i) + m); if (!this.passa(i - 1, j)) x = max(x, px(i) - m); if (!this.passa(i, j + 1)) z = max(z, pz(j) - m); if (!this.passa(i, j - 1)) z = min(z, pz(j) + m); return [x, z];
  }

  /* ---------- o que acontece no caminho ---------- */
  private olhaEmVolta(): void {
    const s = this.secoes[this.secao]; if (!s) { if (this.secao === this.secoes.length && this.casaDe(this.x, this.z)[1] >= this.salaDe + 1) this.chegou(); return; }
    for (const t of s.tochas) if (!t.acesa && hypot(px(t.c[0]) - this.x, pz(t.c[1]) - this.z) < C * 1.12) this.acende(t, s);
    if (s.acordou && !s.aberta) for (const l of s.lajotas) { const d = hypot(px(l.c[0]) - this.x, pz(l.c[1]) - this.z); if (d > 0.5) l.usada = false; else if (d < 0.2 && !l.usada) { l.usada = true; this.pisou(s, l); } }
    if (s.aberta && this.casaDe(this.x, this.z)[1] > s.casa[1]) { this.secao++; if (this.secoes[this.secao]) this.chamaMumia(this.secoes[this.secao]); }
  }
  private acende(t: Tocha, s: Secao): void {
    t.acesa = 0.01; this.rumo = atan2(px(t.c[0]) - this.x, pz(t.c[1]) - this.z); const som = this.m.som; som.fx('sopro2', 0.22, 1.5); som.fx('vupt', 0.14, 0.7); t.fogo.visible = true; this.cresce(t.fogo, 0, 0.5, 1); this.anima(0.5, (k) => { this.alcance = sin(k * PI) * 0.9; }, () => { this.alcance = 0; }); this.anima(0.9, (k) => { t.acesa = max(0.01, macio(k)); });
    this.acertou(v3(px(t.c[0]), 0.9, pz(t.c[1]))); if (this.feito % 3 === 1) this.late('feliz'); if (s.tochas.every((q) => q.acesa)) this.depois(0.9, () => this.acorda(s));
  }
  /** Tudo aceso: as lajotas sobem do chão e o quadro do segredo se ilumina. */
  private acorda(s: Secao): void {
    s.acordou = true; this.m.som.fx('carrilhao', 0.2, 0.9); this.m.som.fx('range1', 0.16, 0.7); s.lajotas.forEach((l, i) => this.anima(0.5, (k) => { l.g.position.y = -0.065 + 0.066 * macio(k); }, undefined, i * 0.14)); this.anima(1, (k) => { s.brilho = macio(k); }); if (!this.explicou || this.nivel === 0) { this.explicou = true; this.p.fala('pc_egito2'); } this.depois(0.6, () => this.fareja(true));
  }
  private pisou(s: Secao, l: Lajota): void {
    this.rota = []; const o = l.g; this.anima(0.35, (k) => { o.position.y = -sin(k * PI) * 0.05; }, () => { o.position.y = 0.001; });
    if (!l.certa) { this.m.som.fx('toc', 0.3, 0.7); this.errou(s.quadro); this.late('triste'); for (let i = 0; i < 8; i++) this.m.solta('migalha', v3(o.position.x + sorteio(-0.3, 0.3), 0.06, o.position.z + sorteio(-0.3, 0.3)), sorteio(0.02, 0.05), v3(sorteio(-0.4, 0.4), sorteio(0.3, 0.9), sorteio(-0.3, 0.3)), 0.7, 3); return; }
    // o desenho voa para o lugar que faltava, e a porta desce
    this.preso = 1.3; this.acertou(v3(o.position.x, 0.7, o.position.z), 15); const e = desenho(l.e); e.scale.setScalar(0.72); this.g.add(e); const de = v3(o.position.x, 0.15, o.position.z), ate = s.falta.clone().applyEuler(s.quadro.rotation).add(s.quadro.position); this.m.som.fx('estrelas', 0.18, 1.2);
    this.anima(0.75, (k) => { const q = macio(k); e.position.lerpVectors(de, ate, q); e.position.y += sin(q * PI) * 0.6; e.rotation.x = -PI / 2 + (PI / 2 - 0.62) * q; e.scale.setScalar(0.72 - 0.16 * q); }, () => { s.quadro.attach(e); this.m.som.fx('tique', 0.4, 1.2); this.m.som.sino(1047); this.abre(s); });
  }
  private abre(s: Secao): void {
    s.aberta = true; this.trancada(s); this.m.som.fx('range2', 0.24, 0.55); const o = s.porta; this.anima(1, (k) => { o.position.y = -(ALTO + 0.14) * macio(k); o.position.x = sin(k * 60) * 0.008 * (1 - k); }, () => { o.visible = false; }); this.anima(0.8, (k) => { s.quadro.position.y = ALTO + 0.36 + 0.5 * macio(k); s.quadro.scale.setScalar(1 - 0.999 * macio(k)); }, () => { s.quadro.visible = false; }, 1.1); this.late('chama');
    if (s === this.secoes[this.secoes.length - 1]) { this.chamaMumia(null); this.joia.visible = true; } this.depois(0.9, () => this.fareja(true));
  }

  /* ---------- a múmia ---------- */
  private chamaMumia(s: Secao | null): void {
    const m = this.m_, c: Casa = s ? um(s.livres.filter(([, j]) => j > s.de + 3)) : [MEIO, this.salaDe + 2]; Object.assign(m, { on: true, x: px(c[0]), z: pz(c[1]), rota: [], para: 1, susto: 1.5, rumo: 0 }); this.mum.g.visible = true; this.sombras[2].visible = true;
  }
  private mumiaAnda(dt: number): void {
    const m = this.m_, o = this.mum, t = this.t; if (!m.on) return; m.susto -= dt; const s = this.secoes[this.secao], solta = !!s && this.fase === 'anda' && !s.aberta; let v = 0;
    if (solta && m.para > 0) m.para -= dt; else if (solta) { if (!m.rota.length) { const c = this.caminho(this.casaDe(m.x, m.z), um(s.livres)); m.rota = c ? c.slice(1, 7) : []; m.para = sorteio(0.4, 1.4); } const c = m.rota[0]; if (c) { const dx = px(c[0]) - m.x, dz = pz(c[1]) - m.z, d = hypot(dx, dz); v = [0.55, 0.75, 0.95][this.nivel]; if (d < 0.05) m.rota.shift(); else { m.x += (dx / d) * min(d, v * dt); m.z += (dz / d) * min(d, v * dt); m.rumo = atan2(dx, dz); } } }
    m.passo += v * dt * 11; const g = o.g, k = v ? 1 : 0.25, perto = hypot(m.x - this.x, m.z - this.z); g.position.set(m.x, m.alto, m.z); const alvo = this.fase === 'anda' ? m.rumo : 0, da = atan2(sin(alvo - g.userData.a || 0), cos(alvo - (g.userData.a || 0))); g.userData.a = (g.userData.a || 0) + da * (1 - exp(-dt * 8)); g.rotation.y = g.userData.a + m.gira;
    o.corpo.rotation.z = sin(m.passo) * 0.11 * k + sin(t * 1.3) * 0.02; o.corpo.position.y = abs(sin(m.passo)) * 0.03 * k; o.corpo.scale.set(m.magra, 1, m.magra); o.pes.forEach((p, i) => { p.position.y = max(0, sin(m.passo + i * PI)) * 0.07 * k; p.position.z = cos(m.passo + i * PI) * 0.06 * k; }); o.bracos.forEach((b, i) => { b.rotation.x = 0.1 * sin(t * 2.2 + i) - 0.06; }); o.rabo.rotation.y = 0.35 * sin(t * 2.1);
    if (!this.viu && perto < this.raio * 0.95 && this.secao > 0) { this.viu = true; this.p.fala('pc_mumia'); this.ela.c.agir('olha'); this.late('duas'); }
    if (solta && m.susto <= 0 && perto < 0.52 && !this.ela.pulando) this.buu();
  }
  /** Esbarrou: os dois se assustam, e a múmia sai voando por cima das paredes até outro canto. */
  private buu(): void {
    const m = this.m_, s = this.secoes[this.secao], longe = s.livres.filter(([i, j]) => { const d = hypot(px(i) - this.x, pz(j) - this.z); return d > C * 2.4 && d < C * 5; }), c = um(longe.length ? longe : s.livres), de = new THREE.Vector2(m.x, m.z); m.susto = 3.2; m.rota = []; m.para = 2; m.rumo = atan2(px(c[0]) - m.x, pz(c[1]) - m.z); this.rota = []; this.d = null; this.v = 0; if (this.nivel) this.erros++;
    this.m.som.fx('boing', 0.28, 1.5); this.p.letreiro('Bu!', v3(m.x, 1.1, m.z), '#ffffff'); this.late('curto'); this.preso = 0.55; this.anima(0.4, (k) => { this.ela.chao = sin(k * PI) * 0.22; this.ela.p.y = this.ela.chao; }, () => { this.ela.chao = 0; });
    this.anima(1, (k) => { m.x = de.x + (px(c[0]) - de.x) * macio(k); m.z = de.y + (pz(c[1]) - de.y) * macio(k); m.alto = sin(k * PI) * 1.25; m.gira = macio(k) * PI * 4; }, () => { m.alto = m.gira = 0; this.m.som.fx('toc', 0.16, 0.8); }, 0.12);
  }

  /* ---------- a faixa ---------- */
  private chegou(): void {
    this.secao++; this.fase = 'puxa'; this.rota = []; this.d = null; this.preso = 1.5; const de = new THREE.Vector2(this.x, this.z), ate = new THREE.Vector2(-0.12, this.m_.z + 1.12); this.anima(0.7, (k) => { const q = macio(k); this.x = de.x + (ate.x - de.x) * q; this.z = de.y + (ate.y - de.y) * q; this.rumo = PI; this.v = k < 1 ? 0.9 : 0; }, () => { this.v = 0; this.fita.visible = true; this.m.som.fx('pano1', 0.3, 1); }); this.late('duas'); this.depois(0.7, () => this.p.fala('pc_egito3')); this.puxoes = [3, 4, 5][this.nivel];
  }
  private puxa(): void {
    if (this.preso > 0 || this.puxoes <= 0) return; this.puxoes--; this.parada = 0; this.preso = 0.85; const m = this.m_, som = this.m.som, ultima = !this.puxoes, de = m.magra, n = this.novelo.children.length; som.fx('pano2', 0.34, 1 + n * 0.07); som.fx('vupt3', 0.16, 1.1);
    this.anima(0.75, (k) => { m.gira = macio(k) * PI * 2 * (ultima ? 2 : 1); m.magra = de - 0.07 * macio(k); this.alcance = sin(min(1, k * 1.6) * PI) * 0.9; this.ela.c.raiz.rotation.x = -0.12 * sin(k * PI); }, () => { m.gira = 0; this.alcance = 0; this.ela.c.raiz.rotation.x = 0; if (ultima) this.revela(); });
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.1 + (n % 3) * 0.035, 0.035, 7, 22).rotateX(-PI / 2), this.fita.material); r.position.set(0.28 + (n % 2) * 0.06, 0.035 + n * 0.045, this.m_.z + 1.15); r.rotation.y = n; this.novelo.add(r); this.cresce(r, 0.3, 0.35);
    if (!ultima) { this.acertou(v3(m.x, 1.1, m.z)); if (n % 2) this.late('feliz'); }
  }
  private revela(): void {
    const m = this.m_, q = vilao, som = this.m.som; this.preso = 1e9; this.fita.visible = false; this.mum.g.visible = false; m.on = false; som.fx('pop2', 0.3, 0.8); som.fx('carrilhao', 0.2, 1.1); this.m.brilhos(8); for (let i = 0; i < 16; i++) this.m.solta('migalha', v3(m.x + sorteio(-0.2, 0.2), sorteio(0.2, 1), m.z + 0.1), sorteio(0.03, 0.07), v3(sorteio(-1, 1), sorteio(0.4, 1.6), sorteio(-0.4, 0.8)), 0.9, 2.6);
    const a = this.crisinhe; if (q && a) { q.raiz.visible = true; a.poe(m.x, m.z, 0); this.anima(0.6, (k) => { a.angulo = (1 - macio(k)) * 5; }); q.falar(2.4); this.depois(0.5, () => void q.faz('ri')); }
    this.depois(0.3, () => this.p.fala('crisinhe_faixa', 'povo')); this.depois(2.6, () => { this.late('feliz'); this.gira(); this.ela.c.agir('palmas'); });
    const g = this.joia; this.depois(3.5, () => { const de = g.position.clone(); som.fx('estrelas', 0.24, 1); this.anima(1.3, (k) => { g.position.lerpVectors(de, this.cabeca(), macio(k)); g.position.y += sin(k * PI) * 0.7; g.scale.setScalar(1 - 0.72 * k * k); }, () => { g.visible = false; this.faz('gira'); this.fase = 'fim'; this.acertou(this.cabeca(), 20); }); });
  }

  /* ---------- quadro a quadro ---------- */
  private poeTodos(dt: number): void {
    const t = this.t, e = this.ela, s = this.secoes[this.secao], L = this.veu.luz, o = this.lanterna; const X = this.x + cos(this.rumo) * this.lado, Z = this.z - sin(this.rumo) * this.lado; e.p.x = X; e.p.z = Z; e.angulo = this.rumo;
    const naSala = this.secao >= this.secoes.length, hall = (s && s.acordou && this.casaDe(this.x, this.z)[1] >= s.ate - 1 && s.quadro.visible) || (naSala && this.casaDe(this.x, this.z)[1] >= this.salaDe); const larga = THREE.MathUtils.clamp(this.larga_ + (hall ? dt / 0.9 : -dt / 0.9), 0, 1);
    const cx = THREE.MathUtils.clamp(this.x, -1.25, 1.25), k = dt >= 1 ? 1 : 1 - exp(-dt * 4.5); this.cam.x += (cx - this.cam.x) * k; this.cam.z += (this.z - (this.fase !== 'anda' ? 0.9 : 0) - this.cam.z) * k; this.larga_ = larga; this.m.enquadra(); this.veu.o.position.x = this.cam.x; this.veu.o.position.z = this.cam.z - 1;
    // a lanterna balança na mão dela
    const a = e.c.raiz.rotation.y, bal = sin(t * 6) * 0.02 * min(1, this.v); o.position.set(X + sin(a) * 0.19 - cos(a) * 0.19, 0.4 + e.p.y + abs(sin(t * 7)) * 0.015 * min(1, this.v), Z + cos(a) * 0.19 + sin(a) * 0.19); o.rotation.set(bal * 3, a, sin(t * 3.1) * 0.12); o.visible = this.fase === 'anda'; this.bracoE = this.fase === 'anda' ? 0.62 : this.bracoE * 0.9;
    this.raio = [2.35, 2, 1.75][this.nivel] * (1 + 0.025 * sin(t * 9) + 0.02 * sin(t * 5.3)); L.forEach((q) => q.set(0, 0, 0, 0)); L[0].set(this.x, this.z, this.raio * (this.fase === 'anda' ? 1 : 1.3), 1); let n = 1;
    for (const q of this.secoes) { q.g.visible = pz(q.de) > this.cam.z - 11 && pz(q.ate) < this.cam.z + 7; if (!q.g.visible) continue; for (const c of q.tochas) { if (c.acesa) { c.fogo.scale.set(1 + 0.06 * sin(t * 11 + c.c[0]), 1 + 0.12 * sin(t * 13 + c.c[1]), 1); } if (n < LUZES - 1) { const r = c.acesa ? 2.3 * c.acesa * (1 + 0.03 * sin(t * 8 + c.c[0] * 2)) : 0.62; L[n++].set(px(c.c[0]), pz(c.c[1]), r, c.acesa ? 1 : [0.55, 0.4, 0.28][this.nivel]); } } }
    if (this.joia.visible && !naSala && n < LUZES - 1) L[n++].set(this.joia.position.x, this.joia.position.z - 0.35, 0.95, 0.9);
    if (s?.brilho) L[LUZES - 1].set(0, pz(s.ate) - 0.2, 3.3 * s.brilho, 1); else if (this.joia.visible || naSala) L[LUZES - 1].set(0, pz(this.salaDe + 2.4), 4.2, 1); this.acesa += ((this.fase === 'fim' ? 1 : 0) - this.acesa) * (1 - exp(-min(dt, 0.1) * 2)); this.veu.forca.value = 0.95 - 0.8 * this.acesa;
    this.sala.visible = pz(this.salaDe) > this.cam.z - 11; if (this.joia.visible && this.fase !== 'fim' && this.m_.on) { this.joia.position.y = 0.86 + sin(t * 2) * 0.04; this.joia.rotation.y = sin(t * 1.1) * 0.4; }
    this.sombras[0].position.set(X, 0.014, Z); this.sombras[1].position.set(this.dog.p.x, 0.014, this.dog.p.z); const qm = this.crisinhe && vilao?.raiz.visible ? vilao.raiz.position : this.mum.g.position; this.sombras[2].position.set(qm.x, 0.014, qm.z);
    if (this.fita.visible) { const f = this.fita, m = this.m_, de = v3(m.x + 0.14, 0.3, m.z + 0.12), ate = v3(this.x + 0.16, 0.34, this.z - 0.2); f.position.copy(de); f.lookAt(ate); f.scale.z = de.distanceTo(ate); }
  }
  protected roda(dt: number): void {
    this.faroPode -= dt; this.refaz -= dt; if (this.d && this.refaz <= 0 && this.fase === 'anda' && this.preso <= 0) this.segue(); if (this.fase === 'anda') { this.anda(dt); this.faroEm -= dt; if (this.faroEm <= 0 && this.preso <= 0) this.fareja(); this.olhaEmVolta(); }
    this.cao(dt); this.mumiaAnda(dt); this.crisinhe?.passo(dt); this.poeTodos(dt);
  }
  passo(dt: number): number { const q = super.passo(dt); return max(q, min(1, this.v / this.ela.c.raiz.scale.x / 0.55)); }
  override acaba(): void { super.acaba(); this.ela.c.raiz.rotation.x = 0; (this.veu.o.material as THREE.Material).dispose(); this.crisinhe?.larga(); if (vilao) { vilao.raiz.removeFromParent(); vilao.raiz.visible = true; vilao.humor = 'normal'; vilao.careta = ''; } }
}
export const egito: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'piramide', ceu: () => new THREE.Color(0x171029), nevoa: [0x171029, 30, 60], prepara: async () => { vilao = await buscaGente('crisinhe'); }, cria: (p) => new Egito(p), antes, depois };
