/** Capítulo 6, Tóquio: o festival de dança. O Crisinhe apagou a música, e o time traz ela de volta nos tambores: cada lanterna chega num tambor bem na batida da música. Depois ele desafia todo mundo para um duelo, e no fim a bola de festa se abre. */
import * as THREE from 'three';
import { buscaGente, comoBicho, type Pessoa } from '../../gente/ator';
import type { Gesto as Jeito } from '../../gente/gestos';
import { Ator } from '../../jogos/ator';
import { inteiro, macio, sorteio, um, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { ceuPintado } from '../../sonhos/base';
import { RodadaDele } from '../jogos/base';
import type { Gesto as Truque } from '../lulu';
import type { Roteiro } from './roteiros';
import { antes, depois } from './toquio-cena';
import { aro, bola, CORES, lampiao, palcoFesta, petalas, tambor, TRILHA, trilhas } from './toquio-pecas';

const { PI, sin, abs, min, max, exp, floor, round } = Math;
/** A música do festival: a batida dela, em segundos, e quando cai a primeira (medido na gravação). */
const MUSICA = 'r_festa', T = 0.4, FASE = 0.19;
const ROXO = 0x9a6be0, ONDE = [-TRILHA.x, 0, TRILHA.x];
interface Nota { b: number; l: number; dele: boolean; o: THREE.Group; feita: boolean; some: number }
/** Os passos do duelo, por nível: em que batida e em que tambor. */
const PASSOS: [number, number][][][] = [
  [[[0, 0], [4, 2]], [[0, 2], [4, 0]], [[0, 1], [4, 1]], [[0, 0], [4, 1]], [[0, 2], [4, 1]]],
  [[[0, 0], [2, 1], [4, 2]], [[0, 2], [2, 2], [4, 0]], [[0, 1], [2, 0], [4, 1]], [[0, 0], [2, 2], [4, 0]], [[0, 2], [2, 1], [4, 1]]],
  [[[0, 0], [2, 1], [3, 1], [4, 2], [6, 0]], [[0, 2], [1, 2], [2, 0], [4, 1], [6, 1]], [[0, 1], [2, 2], [3, 0], [4, 2], [6, 1]], [[0, 0], [1, 1], [2, 2], [4, 1], [5, 0], [6, 2]]],
];
let gente: Partial<Record<'leleco' | 'tom' | 'crisinhe', Pessoa>> = {};

export class Toquio extends RodadaDele {
  private readonly cenario = palcoFesta(); private readonly tambores = CORES.map((_, i) => tambor(i)); private readonly aros = CORES.map((_, i) => aro(i)); private readonly notas: Nota[] = []; private readonly folhas = petalas(46, [6, 5, 5], v3(0, 1.4, -2.4));
  private readonly varal: THREE.InstancedMesh; /** As luzinhas da frente do palco. */ private readonly vagas: THREE.Vector3[] = []; private acesas = 0; private readonly tom: Ator | null; private readonly leo: Ator | null; private readonly cri: Ator | null; private readonly ball = bola();
  /** A batida de agora, contada desde o começo do jogo. */
  batida = 0; private vaiAte = 0; private criadas = 0; private readonly aquece: number; private readonly janela: number; private readonly vem: number; private duelos = 0; private seguidas = 0; private ultimo = 1;
  /** aquecer; duelo; bola; fim. */
  fase: 'aquece' | 'duelo' | 'bola' | 'fim' = 'aquece'; private toques = 0; private pede = 0; private volume = 0.3; private brilho = [0, 0, 0]; private afunda = [0, 0, 0];

  constructor(p: Palco) {
    super(p, [0, -2.42, 0], [-1.06, -2.3, 0.12], 0.5, [], 0.6);
    const n = p.nivel; this.aquece = [8, 14, 20][n]; this.duelos = [3, 4, 4][n]; this.janela = [0.8, 0.6, 0.46][n]; this.vem = [7, 6, 5][n]; this.pede = [12, 20, 30][n]; this.ajudaEm = [3, 7, 14][n]; this.tolera = [[8, 20], [6, 15], [5, 13]][n] as [number, number];
    this.g.add(this.cenario, this.folhas.o, trilhas()); this.tambores.forEach((t, i) => { t.g.position.set(ONDE[i], TRILHA.y, TRILHA.perto + 0.2); t.g.rotation.x = -0.86; this.g.add(t.g); const a = this.aros[i]; a.position.copy(t.g.position); a.rotation.copy(t.g.rotation); this.g.add(a); });
    const poe = (q: Pessoa | undefined, x: number, y: number, z: number, a: number, k: number): Ator | null => { if (!q) return null; q.humor = 'feliz'; q.careta = ''; q.raiz.visible = true; this.g.add(q.raiz); const at = new Ator(comoBicho(q), k); at.chao = y; return at.poe(x, z, a); };
    this.tom = poe(gente.tom, 1.06, 0, -2.3, -0.12, 0.56); gente.tom?.poe('escudo', true); this.leo = poe(gente.leleco, -1.04, 0.5, -3.78, 0.15, 0.56); this.cri = poe(gente.crisinhe, 1.04, 0.5, -3.78, -0.15, 0.56); gente.crisinhe?.poe('luva', true);
    // a frente do palco: uma luzinha apagada para cada acerto
    const conta = this.aquece + this.passos().reduce((a, q) => a + q.length, 0); this.total = conta + 3; const g = new THREE.SphereGeometry(0.062, 14, 10).scale(1, 1, 0.7); this.varal = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false }), conta); this.varal.frustumCulled = false; const m = new THREE.Matrix4(), fila = Math.ceil(conta / 2);
    for (let i = 0; i < conta; i++) { const r = i < fila ? 0 : 1, k = ((r ? i - fila : i) + 0.5) / (r ? conta - fila : fila), v = v3(-1.72 + k * 3.44, -0.1 - r * 0.19, -1.5); this.vagas.push(v); m.makeTranslation(v.x, v.y, v.z); this.varal.setMatrixAt(i, m); this.varal.setColorAt(i, new THREE.Color(0x7a2530)); } this.g.add(this.varal);
    this.ball.g.position.set(0, 4.9, -1.9); this.ball.g.visible = false; this.g.add(this.ball.g); p.meta(0, this.total); this.m.som.destaque(this.volume); this.vaiAte = this.vem + 3; p.fala('pc_toquio1');
  }
  private combinados: [number, number][][] | null = null;
  /** Os passos sorteados para este duelo, sem repetir. */
  private passos(): [number, number][][] { return (this.combinados ??= [...PASSOS[this.nivel]].sort(() => Math.random() - 0.5).slice(0, this.duelos)); }
  vista() { return this.m.medida.l > this.m.medida.a ? { alvo: v3(0, 0.52, -1), l: 3.72, a: 5.8, de: v3(0, 0.4, 1) } : { alvo: v3(0, 0.34, -1.42), l: 3.72, a: 5.5, de: v3(0, 0.66, 1) }; }

  /* ---------- as lanternas ---------- */
  private nota(b: number, l: number, dele = false): void { const o = lampiao(dele ? ROXO : CORES[l]); o.visible = false; this.g.add(o); this.notas.push({ b, l, dele, o, feita: false, some: 0 }); }
  /** Escreve as próximas lanternas, sempre um pouco antes de elas aparecerem. */
  private compoe(): void {
    const longe = this.batida + this.vem + 1;
    if (this.fase === 'aquece') while (this.vaiAte < longe && this.criadas < this.aquece) {
      const n = this.nivel, c = this.criadas; let l = c < 2 ? 1 : c < 3 ? 0 : c < 4 ? 2 : inteiro(0, 2); if (l === this.ultimo && Math.random() < 0.6) l = (l + 1 + inteiro(0, 1)) % 3; this.nota(this.vaiAte, l); this.ultimo = l; this.criadas++; this.vaiAte += n === 0 ? 4 : n === 1 ? (c < 4 ? 4 : um([2, 2, 4])) : c < 4 ? 2 : um([2, 2, 1, 2]);
    } else if (this.fase === 'duelo') while (this.vaiAte < longe && this.criadas < this.duelos) { const q = this.passos()[this.criadas++], b = this.vaiAte; for (const [d, l] of q) this.nota(b + d, l, true); for (const [d, l] of q) this.nota(b + 8 + d, l); this.vaiAte += 20; }
  }
  private lugar(u: number): number { return TRILHA.longe + (TRILHA.perto + 0.12 - TRILHA.longe) * u; }
  private anda(dt: number): void {
    const b = this.batida; for (const n of this.notas.slice()) {
      const u = 1 - (n.b - b) / this.vem, o = n.o; if (n.feita) continue; if (u < 0) { o.visible = false; continue; } o.visible = true; const sobe = min(1, u * 7);
      o.position.set(ONDE[n.l], TRILHA.y + 0.2 + abs(sin((b - n.b) * PI * 0.5)) * 0.07 + (1 - macio(sobe)) * 0.5, this.lugar(min(u, 1.06))); o.scale.setScalar(max(0.001, macio(sobe)) * (1 - 0.8 * n.some)); o.rotation.y = (b - n.b) * 0.5;
      if (n.dele) { if (b >= n.b) this.passoDele(n); } else if (b > n.b + this.janela) { if (!n.some) this.perdeu(n); n.some = min(1, n.some + dt * 3); o.position.y -= n.some * 0.5; if (n.some >= 1) this.tira(n); }
    }
  }
  private tira(n: Nota): void { const i = this.notas.indexOf(n); if (i >= 0) this.notas.splice(i, 1); n.o.removeFromParent(); n.o.traverse((m) => { const q = m as THREE.Mesh; if (q.isMesh) q.geometry.dispose(); }); }
  /** Passou sem bater: a lanterna se apaga e volta mais tarde, sem bronca. */
  private perdeu(n: Nota): void { this.seguidas = 0; this.seguidos = 0; if (this.nivel) this.erros++; this.parada = this.ajudaEm; if (this.fase === 'aquece') { this.criadas--; } else this.devendo.push(n.l); }
  private devendo: number[] = [];

  /* ---------- as batidas ---------- */
  protected toca = (tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void => {
    if (tipo !== 'desce') return; let l = this.perto(d, [0, 1, 2], (i) => v3(ONDE[i], TRILHA.y, TRILHA.perto + 0.2), 92); if (l === null) { if (d.y < this.m.medida.a * 0.5) return; const x = (d.x / this.m.medida.l) * 2 - 1, k = this.tambores.map((t) => t.g.position.clone().project(this.m.cam).x); l = [0, 1, 2].sort((a, b) => abs(k[a] - x) - abs(k[b] - x))[0]; } this.bate(l);
  };
  private som(l: number, forte = 1): void { this.m.som.fx(`taiko${l + 1}`, 0.5 * forte, 1); }
  private bate(l: number): void {
    this.afunda[l] = 1; if (this.fase === 'bola') { this.som(l); this.racha(l); return; } if (this.fase === 'fim') { this.som(l, 0.6); return; }
    const perto = this.notas.filter((n) => !n.dele && !n.feita && abs(n.b - this.batida) < this.janela * (this.seguidas < 0 ? 1.4 : 1)).sort((a, b) => a.b - b.b), n = perto.find((q) => q.l === l);
    if (!n) { this.som(l, 0.55); if (perto.length && this.nivel) { this.erros++; this.treme(this.tambores[l].g, 0.3); } else this.m.som.fx('taiko4', 0.16, 1); return; }
    const certo = abs(n.b - this.batida) < this.janela * 0.42; n.feita = true; this.som(l); this.brilho[l] = 1; this.seguidas++; this.parada = 0; const em = this.tambores[l].g.position.clone().add(v3(0, 0.35, 0.1)); if (certo) this.p.letreiro('Na batida!', em.clone().add(v3(0, 0.25, 0)), '#fff3d8');
    this.acertou(em, certo ? 6 : 3); this.acende(n, l); this.dancam(l); if (this.fase === 'aquece') this.volume = min(1, 0.3 + (0.7 * this.feito) / this.aquece);
  }
  /** A lanterna voa até o varal e fica acesa lá. */
  private acende(n: Nota, l: number): void {
    const i = this.acesas++, v = this.vagas[i] ?? this.vagas[0], de = n.o.position.clone(), s = n.o.scale.x; for (let k = 0; k < 7; k++) this.m.solta('brilho', de.clone(), sorteio(0.05, 0.1), v3(sorteio(-1, 1), sorteio(0.6, 1.8), sorteio(-0.2, 0.6)), 0.7, 2.2);
    this.anima(0.75, (k) => { const q = macio(k); n.o.position.lerpVectors(de, v, q); n.o.position.y += sin(k * PI) * 0.7; n.o.scale.setScalar(s * (1 - 0.66 * q)); }, () => { this.varal.setColorAt(i, new THREE.Color(CORES[l]).lerp(new THREE.Color(0xffffff), 0.35)); this.varal.instanceColor!.needsUpdate = true; this.tira(n); });
  }
  /** Cada tambor tem o seu dançarino, e a cada batida sai um passo diferente. */
  private dancam(l: number): void {
    if (l === 0) { const g = um<Truque | 'volta'>(['pula', 'patinha', 'inclina', 'reverencia', 'volta', 'sacode', 'pula']); if (g === 'volta') this.gira(0.9); else this.faz(g); if (this.seguidas % 5 === 0) this.late('feliz'); }
    else if (l === 1) { if (!this.ela.pulando) this.ela.salta(0.16, 0.34, 0.03); this.ela.c.agir(um(['palmas', 'gira', 'comemora', 'danca'])); }
    else if (this.tom) { void gente.tom!.faz(um<Jeito>(['pula', 'comemora', 'acena', 'mostra', 'ri'])); if (!this.tom.pulando) this.tom.salta(0.14, 0.34, 0.03); }
    if (this.seguidas % 4 === 0) void gente.leleco?.faz(um<Jeito>(['comemora', 'pula', 'acena']));
  }
  private passoDele(n: Nota): void { n.feita = true; this.som(n.l, 0.7); this.m.som.fx('taiko4', 0.2, 1.1); this.afunda[n.l] = 0.8; this.brilho[n.l] = -1; void gente.crisinhe?.faz(um<Jeito>(['comemora', 'pula', 'mostra', 'acena', 'estala'])); if (this.cri && !this.cri.pulando) this.cri.salta(0.15, 0.34, 0.03); const o = n.o, s = o.scale.x; this.anima(0.3, (k) => { o.scale.setScalar(s * (1 + 0.5 * k) * (1 - k * k)); }, () => this.tira(n)); }

  /* ---------- a história do jogo ---------- */
  private muda(): void {
    const vivas = this.notas.some((n) => !n.feita), b = this.batida; if (this.fase === 'aquece' && this.criadas >= this.aquece && !vivas) {
      if (this.feito < this.aquece) return; this.fase = 'duelo'; this.criadas = 0; this.vaiAte = Math.ceil((b + this.vem + 9) / 4) * 4; this.p.fala('crisinhe_duelo', 'povo'); gente.crisinhe?.falar(2.6); this.desce(); this.fala2 = this.vaiAte + 3.5;
    } else if (this.fase === 'duelo' && this.criadas >= this.duelos && !vivas && b > this.vaiAte - 20) {
      if (this.devendo.length) { let q = Math.ceil((b + this.vem + 0.5) / 2) * 2; for (const l of this.devendo.splice(0)) { this.nota(q, l); q += this.nivel ? 2 : 4; } return; } // as que faltaram voltam no fim
      this.fase = 'bola'; const g = this.ball.g; g.visible = true; this.m.som.fx('carrilhao', 0.18, 1); this.anima(1.1, (k) => { g.position.y = 4.9 - 2.66 * macio(k) + sin(min(1, k) * PI * 3) * 0.06 * (1 - k); }); this.preso = 0.9; this.p.fala('pc_toquio3');
    }
  }
  private fala2 = 1e9;
  /** O Crisinhe pula do degrau para a frente do palco. */
  private desce(): void { const c = this.cri; if (!c) return; const de = c.p.clone(), ate = v3(0.56, 0, -2.12); this.m.som.fx('boing', 0.18, 1.3); this.anima(0.75, (k) => { const q = macio(k); c.p.lerpVectors(de, ate, q); c.p.y += sin(k * PI) * 0.7; c.chao = c.p.y; c.angulo = q * PI * 2; }, () => { c.chao = 0; c.angulo = -0.1; }); const abre = (a: Ator | null, x: number, z: number, g: number): void => a?.vai(x, z, 1.5, () => { a.angulo = g; }); abre(this.tom, 1.46, -2.35, -0.16); abre(this.ela, -0.36, -2.42, 0); abre(this.dog, -1.34, -2.3, 0.14); }
  private racha(l: number): void {
    if (this.toques >= this.pede) return; this.toques++; this.parada = 0; this.brilho[l] = 0.7; const g = this.ball.g, k = this.toques / this.pede; this.anima(0.22, (q) => { g.rotation.z = sin(q * PI * 2) * 0.16; }, () => { g.rotation.z = 0; }); for (let i = 0; i < 3; i++) this.m.solta('brilho', v3(sorteio(-0.35, 0.35), g.position.y - 0.4 + sorteio(-0.3, 0.3), g.position.z + 0.5), sorteio(0.04, 0.08), v3(sorteio(-0.8, 0.8), sorteio(0, 1), 0.3), 0.6, 2); this.dancam(l);
    const etapa = floor(k * 3 + 1e-6); if (etapa > this.partes && etapa < 3) { this.partes = etapa; this.acertou(v3(0, g.position.y, g.position.z + 0.5), 8); } if (this.toques >= this.pede) this.abre();
  }
  private partes = 0;
  private abre(): void {
    this.fase = 'fim'; this.preso = 1e9; const { lados, fita, g } = this.ball, som = this.m.som; som.fx('pop3', 0.34, 0.8); som.fx('estrelas', 0.26, 1); som.fx('palma1', 0.3, 1); fita.visible = true; fita.scale.set(0.72, 0.01, 0.72); this.anima(0.7, (k) => { const a = macio(k) * 1.15; lados[0].rotation.z = -a; lados[1].rotation.z = a; fita.scale.y = max(0.01, macio(k) * 0.72); });
    for (let i = 0; i < 70; i++) this.depois(i * 0.018, () => this.m.solta(i % 3 ? 'brilho' : 'migalha', v3(sorteio(-0.5, 0.5), g.position.y - 0.45, g.position.z + sorteio(0, 0.5)), sorteio(0.05, 0.11), v3(sorteio(-1.6, 1.6), sorteio(-0.2, 1.4), sorteio(-0.2, 1)), sorteio(1.2, 2), 1.5));
    this.late('feliz'); this.gira(); for (const q of Object.values(gente)) void q?.faz('comemora'); this.depois(0.9, () => this.acertou(v3(0, g.position.y, g.position.z + 0.6), 20));
  }
  gesto(): Gesto | null { if (this.fase === 'bola') return { de: v3(ONDE[floor(this.t * 1.2) % 3], TRILHA.y + 0.05, TRILHA.perto + 0.3) }; const n = this.notas.find((q) => !q.dele && !q.feita && !q.some && q.b - this.batida < 1.3); return n ? { de: v3(ONDE[n.l], TRILHA.y + 0.05, TRILHA.perto + 0.3) } : null; }
  /** Para os testes: bate na hora certa. */
  piloto(): void { if (this.preso > 0) return; if (this.fase === 'bola') { if (floor(this.t * 8) !== floor((this.t - 1 / 60) * 8)) this.bate(inteiro(0, 2)); return; } const n = this.notas.find((q) => !q.dele && !q.feita && this.batida >= q.b - 0.02 && this.batida < q.b + this.janela); if (n) this.bate(n.l); }

  /* ---------- quadro a quadro ---------- */
  /** O relógio do jogo anda sozinho, e a música puxa ele de leve até as batidas caírem juntas. */
  private relogio(dt: number): void { this.batida += dt / T; const s = this.m.som.compasso(MUSICA); if (s < 0) return; const e = (s - FASE) / T - this.batida, d = e - round(e); this.batida += d * min(1, dt * (abs(d) > 0.2 ? 1.2 : 4)); }
  protected roda(dt: number): void {
    this.relogio(dt); this.folhas.passa(this.t); this.m.som.destaque(this.volume); if (this.fase === 'aquece' || this.fase === 'duelo') { this.compoe(); this.anda(dt); this.muda(); } if (this.batida > this.fala2) { this.fala2 = 1e9; this.p.fala('pc_toquio2'); }
    for (let i = 0; i < 3; i++) { // a pele afunda na batida, e o aro fecha em volta quando a lanterna chega
      const t = this.tambores[i]; this.afunda[i] *= exp(-dt * 11); this.brilho[i] *= exp(-dt * 5); t.g.scale.set(1 + 0.05 * this.afunda[i], 1 + 0.05 * this.afunda[i], 1 - 0.3 * this.afunda[i]); t.pele.material.opacity = 0.7 * abs(this.brilho[i]); t.pele.material.color.setHex(this.brilho[i] < 0 ? ROXO : 0xffffff);
      const n = this.notas.find((q) => q.l === i && !q.feita && !q.some && q.b - this.batida < 2.4), a = this.aros[i], f = n ? max(0, n.b - this.batida) / 2.4 : 1; a.visible = !!n; a.scale.setScalar(1 + f * 0.75); a.material.opacity = n ? (1 - f) * (n.dele ? 0.5 : 0.95) : 0; a.material.color.setHex(n?.dele ? ROXO : 0xfff0c8);
    }
    // todo mundo balança junto, no compasso
    const q = this.batida * PI * 0.5, vai = this.fase === 'fim' ? 1.5 : 0.7 + 0.5 * this.volume, pulo = abs(sin(q)) * 0.035 * vai, lado = sin(q) * 0.05 * vai; for (const [a, k] of [[this.ela, 1], [this.dog, -0.6], [this.tom, -1], [this.leo, 1], [this.cri, -1]] as [Ator | null, number][]) if (a) { a.c.raiz.rotation.z = lado * k; if (!a.pulando && !a.andando) a.p.y = a.chao + pulo; }
    for (const a of [this.tom, this.leo, this.cri]) a?.passo(dt); this.p.olhar.set(0, -0.3);
  }
  override acaba(): void { super.acaba(); this.m.som.destaque(1); this.ela.c.raiz.rotation.z = 0; this.dog.c.raiz.rotation.z = 0; for (const a of [this.tom, this.leo, this.cri]) if (a) { a.larga(); a.c.raiz.rotation.z = 0; } for (const q of Object.values(gente)) if (q) { q.raiz.removeFromParent(); q.humor = 'normal'; } }
}
export const toquio: Roteiro = { elenco: ['leleco', 'tom', 'crisinhe'], musica: 'festival', ceu: () => ceuPintado(['#4a4a9a', '#7d68b8', '#c58bc4', '#f4b3b8', '#ffd9b8', '#ffe6c8', '#ffe6c8']), nevoa: [0xe9b7c6, 12, 34], prepara: async () => { const [leleco, tom, crisinhe] = await Promise.all([buscaGente('leleco'), buscaGente('tom'), buscaGente('crisinhe')]); gente = { leleco: leleco ?? undefined, tom: tom ?? undefined, crisinhe: crisinhe ?? undefined }; }, cria: (p) => new Toquio(p), antes, depois };
