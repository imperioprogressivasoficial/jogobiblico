/** Leleco, Tom e Crisinhe em cena: o palquinho (palco.ts) fala com eles como fala com os bichos. A passada sai do caminho andado de verdade, então o pé não escorrega. */
import * as THREE from 'three';
import type { Ato, Capivara } from '../capivara';
import { corpo, type Corpo, type Nome } from './corpo';
import { Extras, DONO, type Peca } from './extras';
import { ESTALO, LANCA, RECEITA, naCintura, type Gesto, type Quem } from './gestos';
import { ABRE, ALTO, BRA, CAB, COISA, CORA, FOGO, LARGO, Mola, OLHO, OMBRO, PE, PISCA, QUA, RISO, RODA, ROSTO, SOB, SOLTO, SORRI, TORTO, TOTAL, TRISTE, TRO, alcanca, aplica, braco, guarda, macio, mao, mistura, onda, pe, volta, type Lado, type Pose } from './pose';

export { ESTALO, LANCA, RECEITA };
export type { Gesto, Nome, Peca };
const { sin, cos, min, max, abs, exp, hypot, PI } = Math;
/** Cada ato dos bichos, do jeito que gente faz. */
const COMO: Record<Ato, Gesto> = { danca: 'danca', gira: 'gira', palmas: 'palmas', espreguica: 'espreguica', boceja: 'boceja', coca: 'coca', olha: 'olha', comemora: 'comemora', bebe: 'joinha', abraca: 'abraca', forca: 'forca', ruge: 'ruge' };
/** O que cada um faz sozinho quando fica parado um tempo. */
const MANIA: Record<Nome, Gesto[]> = { leleco: ['mostra', 'pensa', 'olha', 'coca'], tom: ['bolinha', 'cintura', 'olha', 'bolinha'], crisinhe: ['esfrega', 'cintura', 'olha', 'pensa'] };
/** A mão livre: a outra segura a chave do Leleco ou a bolinha do Tom. */
const LIVRE: Record<Nome, Lado> = { leleco: 0, tom: 1, crisinhe: 0 };
/** Pressa de cada parte para chegar na pose (0 = na hora). Os braços vêm atrás do corpo, os dedos são ligeiros. */
const TAXA = new Float32Array(TOTAL);
TAXA.fill(14, TRO, CAB); TAXA.fill(11, CAB, ALTO); TAXA.fill(14, OMBRO, OMBRO + 1); for (const b of BRA) { TAXA.fill(17, b, b + 9); TAXA.fill(24, b + 9, b + 11); TAXA.fill(38, b + 11, b + 14); } TAXA.fill(20, ROSTO, OLHO); TAXA.fill(13, OLHO, COISA); TAXA[FOGO] = 9; TAXA.fill(40, PISCA, PISCA + 2);
/** Gestos de braço erguido: o escudo do Tom espera nas costas. */
const GUARDA = new Set<Gesto>(['acena', 'aponta', 'comemora', 'pula', 'susto', 'danca', 'gira', 'palmas', 'espreguica', 'boceja', 'coca', 'abraca', 'forca', 'ruge', 'nega', 'pensa', 'esfrega', 'mostra', 'estala']);
const P = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Vector3(), G = new THREE.Quaternion(), GI = new THREE.Quaternion();

interface Fazendo { nome: Gesto; t: number; /** Já pediram para parar. */ sai: number; quem: Quem; pronto?: () => void }

export class Pessoa {
  readonly raiz = new THREE.Group(); readonly topo = new THREE.Group(); readonly olhar = new THREE.Vector2(); readonly assento = new THREE.Vector3();
  readonly tamanho = 1; readonly nome: Nome; readonly especie = 'gente';
  humor = 'normal'; careta = ''; sente = ''; jeito: unknown = null; molhado = 0; respiro = 0; peso = 0; rindo = 0; ocupada = false; joelhos = false; fechaOlhos = false; quieta = false;
  /** Mãos no comando da nave (sentado). */ dirige = false;
  /** Com a armadura, fica no ar; andando depressa, deita para a frente e voa. */ voando = false;
  /** A armadura, o escudo e a luva. */ readonly extras: Extras;
  /** Faz as manias dele quando fica parado. */ solto = true;
  /** A voz de agora (0 a 1), ou -1 quando ninguém mede. */ static voz: () => number = () => -1;
  /** A cada quadro, com a pose pronta: a cena pode mexer no que quiser. */ pose: ((p: Pose) => void) | null = null;
  private readonly casa: Record<string, THREE.Vector3>; private readonly p: Pose = new Float32Array(TOTAL); private readonly alvo: Pose = new Float32Array(TOTAL); private readonly rasc: Pose = new Float32Array(TOTAL);
  private readonly gestos: Fazendo[] = []; private readonly quer = { triste: 0, feliz: 0, dorme: 0, bravo: 0, aflito: 0, medo: 0, fala: 0, senta: 0, reza: 0, joelho: 0, carinho: 0, recusa: 0, anda: 0, corre: 0, come: 0, voa: 0 };
  private readonly inclina = new Mola(); private readonly tomba = new Mola(); private readonly pano: Mola[][] = []; private readonly balanca: Mola[] = [];
  private t = Math.random() * 20; private antes = new THREE.Vector3(); private giroAntes = 0; private visto = false; private vel = 0; private velAntes = 0; private fase = 0; private roda = 0; private altoAntes = 0;
  private falando = 0; private silaba = 0; private bocaAlvo = 0; private bocaLargo = 1; private boca = 0; private batida = 0; private braco_ = 0; private pisca = 2; private sacada = 0; private readonly vista = new THREE.Vector2(); private abrindo = 0; private orando = 0; private carinho = 0; private recusa = 0; private mastiga = 0; private espera = 5 + Math.random() * 5; private mania = Math.floor(Math.random() * 4); private sentar = 0; private ja = true; private seca = false;

  constructor(readonly c: Corpo, nome: Nome) {
    this.nome = nome; this.casa = guarda(c.ossos); this.raiz.add(c.malha); this.raiz.name = nome;
    this.extras = new Extras(c, this.raiz); c.ossos.cabeca.add(this.topo); this.topo.position.set(0, nome === 'tom' ? 0.96 : 0.88, 0);
    if (c.ossos.capaM0) for (let i = 0; i < 9; i++) { this.pano.push([new Mola(), new Mola()]); }
    this.assenta();
  }
  get agindo(): boolean { return this.gestos.some((g) => !g.sai); }
  /** O gesto de agora. */
  get fazendo(): { nome: Gesto; t: number } | null { return this.gestos.find((g) => !g.sai) ?? null; }
  /** Começa um gesto; o que estava fazendo sai aos poucos. Termina quando o gesto acaba. `rumo`: -1 a 1, para que lado aponta (1 = esquerda dele). */
  faz(nome: Gesto, rumo = 0): Promise<void> {
    if (this.quieta) return Promise.resolve();
    this.para(); this.espera = 7 + Math.random() * 6;
    return new Promise((pronto) => { this.gestos.push({ nome, t: 0, sai: 0, pronto, quem: { livre: LIVRE[this.nome], rumo, nome: this.nome } }); });
  }
  /** Larga o gesto com calma. */
  para(): void { for (const g of this.gestos) if (!g.sai) { g.sai = 1e-4; g.pronto?.(); g.pronto = undefined; } }

  /* ---------- o que o palquinho pede ---------- */
  agir(a: Ato): void { if (!this.agindo) void this.faz(COMO[a]); }
  falar(seg: number): void { this.falando = seg; }
  acenar(): void { void this.faz('acena'); }
  pular(): void { void this.faz('pula'); }
  negar(): void { this.recusa = 0.9; }
  acariciar(): void { this.carinho = 0.9; }
  abrirBoca(q: number): void { this.abrindo = q; }
  comer(): void { this.mastiga = 2.2; }
  orar(seg: number): void { this.orando = seg; }
  senta(q: number): void { this.sentar = q; }
  freia(q = 1.3): void { this.inclina.v += 0.35 * q; }
  ajusta(): void { this.visto = false; this.ja = true; }
  assenta(): void { this.ja = true; for (let i = 0; i < 24; i++) this.atualizar(0.05); }
  pelagem(): void { /* gente não tem pelo */ }
  /** Mostra ou guarda a chave do Leleco ou a bolinha do Tom. */
  segura(sim: boolean): void { const o = this.c.ossos[this.nome === 'tom' ? 'coisaE' : 'coisaD']; o.scale.setScalar(sim ? 1 : 1e-4); }
  /** Liga ou desliga a peça dele: a armadura do Leleco, o escudo do Tom ou a luva do Crisinhe. Com `ja`, sem a troca animada. */
  poe(peca: Peca, sim = true, ja = false): Promise<void> { return DONO[peca] === this.nome ? this.extras.poe(peca, sim, ja) : Promise.resolve(); }
  /** Lança o escudo até um ponto do mundo (ou reto, sem ponto) e pega de volta. */
  lanca(ponto?: THREE.Vector3): Promise<void> { this.extras.temAlvo = !!ponto; if (ponto) this.extras.alvo.copy(ponto); return this.faz('lanca'); }
  /** Os ossos na ordem dos bichos: corpo, cabeça, orelhas, braços, pés, peito e antebraços. */
  osso(i: number): THREE.Object3D { const o = this.c.ossos; return [o.quadril, o.cabeca, o.sobraE, o.sobraD, o.bracoE, o.bracoD, o.peE, o.peD, o.peito, o.anteE, o.anteD][i]; }
  pontoMao(lado: 1 | -1, out: THREE.Vector3): THREE.Vector3 { const o = this.c.ossos['dedos' + (lado > 0 ? 'E' : 'D')]; o.updateWorldMatrix(true, false); return o.getWorldPosition(out); }
  pontoBoca(out: THREE.Vector3): THREE.Vector3 { const o = this.c.ossos.cabeca; o.updateWorldMatrix(true, false); return o.localToWorld(out.set(0, this.c.rosto.by - 1.14, 0.42)); }
  dispose(): void { this.extras.dispose(); this.c.malha.geometry.dispose(); (this.c.malha.material as THREE.Material).dispose(); this.c.uni.uTatu.value?.dispose(); this.c.malha.skeleton.dispose(); }

  /* ---------- a cada quadro ---------- */
  atualizar(dt: number, anda = 0, ritmo = 0): void {
    dt = min(dt, 0.1); const t = (this.t += dt), k = (x: number) => (this.ja ? 1 : 1 - exp(-dt * x)), q = this.quer, a = this.alvo, r = this.c.rosto;
    /* quanto andou de verdade, no rumo do corpo */
    this.raiz.getWorldPosition(P); this.raiz.getWorldScale(E); this.raiz.getWorldQuaternion(G); const giro = Math.atan2(2 * (G.w * G.y + G.x * G.z), 1 - 2 * (G.y * G.y + G.x * G.x)), esc = max(0.01, E.y);
    if (!this.visto) { this.antes.copy(P); this.giroAntes = giro; this.visto = true; }
    V.copy(P).sub(this.antes); this.antes.copy(P); let w = Math.atan2(sin(giro - this.giroAntes), cos(giro - this.giroAntes)) / max(dt, 1e-3); this.giroAntes = giro; if (abs(w) > 14) w = 0;
    let d = hypot(V.x, V.z) / esc, v = d / max(dt, 1e-3); if (v > 9) d = v = 0;
    let fx = 0, fz = 1; if (v > 0.02) { V.applyQuaternion(GI.copy(G).invert()); const n = hypot(V.x, V.z) || 1; fx = V.x / n; fz = V.z / n; }
    if (v < 0.05 && anda > 0.05) { v = (ritmo || 1.6) * min(1, anda); d = v * dt; } // corre sem sair do lugar: a pista é que anda
    this.vel += (v - this.vel) * k(12); const vel = this.vel, sentado = max(this.sentar, +(this.assento.y > 0));
    const vai = (n: keyof typeof q, alvo: number, f: number) => { q[n] += (alvo - q[n]) * k(f); return q[n]; };
    const conta = (x: number) => max(0, x - dt); this.falando = conta(this.falando); this.orando = conta(this.orando); this.carinho = conta(this.carinho); this.recusa = conta(this.recusa); this.mastiga = conta(this.mastiga);
    vai('triste', +(this.humor === 'triste' || this.sente === 'tristeza'), 3.5); vai('feliz', +(this.humor === 'feliz'), 4); vai('dorme', +(this.humor === 'dormindo'), 3); vai('bravo', +(this.careta === 'bravo' || this.sente === 'raiva'), 8); vai('aflito', +(this.careta === 'aflito'), 7); vai('medo', +(this.sente === 'medo'), 9);
    vai('fala', +(this.falando > 0.12), 8); vai('senta', sentado, 8); vai('reza', +(this.orando > 0.2), 4.5); vai('joelho', +this.joelhos, 6); vai('carinho', +(this.carinho > 0), 8); vai('recusa', +(this.recusa > 0.1), 10); vai('come', +(this.mastiga > 0.2), 9); vai('voa', +this.voando, 3.2);
    const passo = vai('anda', sentado || this.voando ? 0 : max(macio(0.04, 0.35, vel), 0.75 * macio(0.9, 2.6, abs(w))), 11), corre = vai('corre', macio(1.7, 2.9, vel), 7);

    this.base(a, t); if (passo > 0.002) this.passada(a, passo, corre, vel, d, fx, fz, w, dt); this.humores(a, t); if (q.fala > 0.005 || this.boca > 0.01) this.conversa(a, t, dt); if (q.senta > 0.002) this.cadeira(a, t); if (q.voa > 0.002) this.voo(a, t, vel);
    /* olhos e cabeça seguem o olhar; de vez em quando o olho dá uma voltinha */
    if ((this.sacada -= dt) < 0) { this.sacada = 0.9 + Math.random() * 2.4; this.vista.set((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.4).multiplyScalar(Math.random() < 0.5 ? 0 : 1); }
    const acorda = 1 - q.dorme; a[CAB + 1] += this.olhar.x * 0.42 * acorda; a[TRO + 1] += this.olhar.x * 0.10 * acorda; a[CAB] -= this.olhar.y * 0.24 * acorda; a[OLHO] += this.olhar.x * 0.75 + this.vista.x; a[OLHO + 1] += this.olhar.y * 0.6 + this.vista.y;

    /* gestos, um por cima do outro, cada um entrando e saindo macio */
    a[RODA] = 0; let roda = 0;
    for (let i = this.gestos.length - 1; i >= 0; i--) if (this.gestos[i].sai > 0.45 || this.gestos[i].t > RECEITA[this.gestos[i].nome].dura) { const g = this.gestos.splice(i, 1)[0]; g.pronto?.(); }
    for (const g of this.gestos) {
      const R = RECEITA[g.nome]; g.t += dt; if (g.sai) g.sai += dt;
      const peso = macio(0, R.entra ?? 0.25, g.t) * (1 - macio(R.dura - (R.sai ?? 0.3), R.dura, g.t)) * (1 - macio(0, 0.45, g.sai)) * (R.parado ? 1 - q.anda : 1);
      this.rasc.set(a); R.faz(this.rasc, g.t, g.quem); roda += g.sai ? 0 : this.rasc[RODA]; this.rasc[RODA] = 0;
      if (q.senta > 0.5) { this.rasc.set(a.subarray(PE[0], ROSTO), PE[0]); this.rasc[ALTO] = a[ALTO]; this.rasc.set(a.subarray(QUA, TRO), QUA); } // sentado, só da cintura para cima
      mistura(a, this.rasc, peso);
    }
    this.roda = roda ? roda : this.roda ? this.roda + (Math.round(this.roda / (2 * PI)) * 2 * PI - this.roda) * k(14) : 0; if (!roda && abs(this.roda - Math.round(this.roda / (2 * PI)) * 2 * PI) < 0.002) this.roda = 0;
    if (!this.agindo && this.solto && !this.quieta && passo < 0.05 && q.fala < 0.05 && !this.orando && !this.joelhos && !q.triste && this.humor !== 'dormindo' && !this.careta && !this.sente && !this.ja) { if ((this.espera -= dt) < 0) { const l = MANIA[this.nome]; void this.faz(l[this.mania++ % l.length], Math.random() < 0.5 ? -0.5 : 0.5); } } else if (!this.agindo) this.espera = max(this.espera, 3.5);

    /* piscadas */
    if ((this.pisca -= dt) < -0.14) this.pisca = Math.random() < 0.18 ? 0.14 : 1.8 + Math.random() * 3.2; const pis = this.pisca < 0 && !this.ja ? 1 : 0, fecha = max(pis, +this.fechaOlhos); a[PISCA] = max(a[PISCA], fecha); a[PISCA + 1] = max(a[PISCA + 1], fecha);
    this.pose?.(a);

    /* o tronco tem peso: joga para trás na saída e para a frente na freada; na curva, tomba para dentro */
    const ac = THREE.MathUtils.clamp((vel - this.velAntes) / max(dt, 1e-3), -12, 12); this.velAntes = vel; const inc = this.inclina.passo(THREE.MathUtils.clamp(-ac * 0.012, -0.10, 0.12), dt, 11, 0.5), tom = this.tomba.passo(THREE.MathUtils.clamp(w * vel * 0.02, -0.14, 0.14), dt, 9, 0.6);
    a[TRO] += inc; a[CAB] -= inc * 0.5; a[TRO + 2] -= tom;
    const p = this.p; for (let i = 0; i < TOTAL; i++) { const f = TAXA[i]; p[i] += (a[i] - p[i]) * (f && !this.ja ? 1 - exp(-dt * f) : 1); }
    aplica(this.c.ossos, this.casa, p); this.c.malha.rotation.y = this.roda; this.coisas(p); this.extras.atualiza(dt, t, p, this.c.ossos, q.senta > 0.15 || this.ocupada || GUARDA.has(this.fazendo?.nome ?? 'olha')); { const g = this.fazendo; this.extras.risco(g?.nome === 'estala' ? (g.t - ESTALO) / 0.42 : 0, this.c.ossos.polD); } if (this.pano.length) this.capa(dt, vel * fz, vel * fx, w, p, t); this.cara(p); this.ja = false; void r;
  }

  /** Parado: respira, troca o peso de perna e deixa os braços caírem soltos. */
  private base(a: Pose, t: number): void {
    const q = this.quer, r = this.c.rosto, calmo = (1 - q.anda) * (1 - q.senta), resp = sin(t * 1.9), lado = sin(t * 0.47) * 0.6 + sin(t * 0.29 + 1) * 0.4, cr = this.nome === 'crisinhe';
    a.fill(0); a[QUA] = 0.016 * lado * calmo; a[QUA + 1] = -0.014 - 0.0035 * resp * calmo; a[QUA + 5] = -0.030 * lado * calmo; a[TRO + 2] = 0.035 * lado * calmo; a[TRO] = 0.015 - 0.022 * resp; a[TRO + 1] = 0.02 * sin(t * 0.37); a[OMBRO] = 0.006 * resp; a[CAB] = 0.012 * sin(t * 1.9 - 0.7); a[CAB + 2] = -0.02 * lado + 0.02 * sin(t * 0.61);
    for (const l of [0, 1] as const) { const s = 0.018 * sin(t * 1.9 - 0.5 + l); braco(a, l, [0.60 + s, -0.80, 0.02], [0.36 + s, -0.90, 0.24 + 0.02 * sin(t * 0.8 + l * 2)], [-1, 0, 0.25]); mao(a, l, 0.38 + 0.05 * sin(t * 0.9 + l), 0.26, 0.18, 0.06); pe(a, l, l ? 0.006 : -0.004, 0, 0, 0.006, 0.10); }
    a[ABRE] = r.abre; a[SORRI] = r.sorri; a[LARGO] = 1; a[TORTO] = r.torto; if (cr) { a[SOB] = 0.022; a[SOB + 1] = -0.10; a[SOB + 2] = -0.008; a[SOB + 3] = 0.12; if (q.senta < 0.5) a[CAB + 2] += 0.03; } else for (const i of [0, 2]) { a[SOB + i] = 0.005; a[SOB + i + 1] = this.nome === 'tom' ? -0.17 : -0.08; }
  }
  /** A passada: no chão o pé anda para trás na mesma medida em que o corpo vai para a frente; no ar ele volta. Devagar é passeio, depressa vira corridinha. */
  private passada(a: Pose, peso: number, corre: number, vel: number, d: number, fx: number, fz: number, w: number, dt: number): void {
    const R = this.rasc, chao = 0.62 - 0.22 * corre, A = THREE.MathUtils.clamp(0.075 + 0.060 * vel, 0.02, 0.185), seco = macio(0.04, 0.35, vel), vira = (1 - seco) * min(1, abs(w) * 0.5);
    this.fase = volta(this.fase + (d * chao) / (2 * max(A, 0.06)) + vira * dt * 1.9); const f = this.fase, M = chao / 2;
    R.set(a); const quica = cos(4 * PI * (f - M)); R[QUA] = 0.016 * cos(2 * PI * (f - M)) * (1 - 0.4 * corre); R[QUA + 1] = -0.030 - 0.016 * corre + quica * (0.010 * (1 - corre) - 0.026 * corre) * (0.35 + 0.65 * seco); R[QUA + 3] = 0.05 * seco + 0.07 * corre; R[QUA + 4] = -0.13 * cos(2 * PI * f) * seco * fz; R[QUA + 5] = 0.05 * cos(2 * PI * (f - M)) * (1 - 0.5 * corre);
    for (const l of [0, 1] as const) {
      const u = volta(f + l * 0.5), no = u < chao, x = no ? u / chao : (u - chao) / (1 - chao), s = (no ? 1 - 2 * x : -1 + 2 * (x - onda(x) / (2 * PI) * 0.75)) * A * seco, alto = no ? 0 : sin(PI * min(1, x * 1.04)) ** 1.3 * (0.050 + 0.055 * corre) * (0.55 + 0.45 * seco);
      const ponta = (no ? 0.46 * macio(0.62, 1, x) - 0.24 * (1 - macio(0, 0.20, x)) : 0.46 * (1 - macio(0, 0.55, x)) - 0.24 * macio(0.55, 1, x)) * seco; pe(R, l, s * fz - 0.012 * seco, alto, ponta, -0.016 * seco + s * fx * (l ? -1 : 1) * 0.8, 0.06 * (1 - corre));
      const b = cos(2 * PI * (f + l * 0.5 + 0.5) - 0.35) * seco, dobra = 0.25 + 0.75 * corre; // o braço vai com a perna do outro lado
      braco(R, l, [0.60 - 0.05 * corre, -0.80, 0.02 + b * (0.34 + 0.22 * corre) - 0.10 * corre], [0.36 - 0.14 * corre, -0.90 + 0.75 * dobra * corre, 0.24 + b * 0.36 + 0.62 * corre], [-1, 0, 0.2]); mao(R, l, 0.45 + 0.7 * corre, 0.35 + 0.8 * corre, 0.25, 0.05);
    }
    R[TRO] = 0.03 + 0.07 * corre + 0.012 * quica; R[TRO + 1] = 0.17 * cos(2 * PI * f) * seco * fz; R[TRO + 2] = -0.040 * cos(2 * PI * (f - M)); R[CAB] = -0.05 * seco - 0.05 * corre - 0.018 * cos(4 * PI * (f - M) - 0.6); R[CAB + 1] = -0.05 * cos(2 * PI * f) * seco; R[CAB + 2] = 0.022 * cos(2 * PI * (f - M) - 0.5); mistura(a, R, peso);
  }
  private humores(a: Pose, t: number): void {
    const q = this.quer, misto = (k: number, f: (p: Pose) => void) => { if (k > 0.003) { this.rasc.set(a); f(this.rasc); mistura(a, this.rasc, k); } };
    misto(q.feliz, (p) => { p[SORRI] = 1; p[ABRE] = max(p[ABRE], 0.34 + 0.06 * sin(t * 2.3)); p[RISO] = 0.35 + 0.15 * sin(t * 1.1); p[SOB] += 0.012; p[SOB + 2] += 0.012; p[CORA] = 0.5; p[CAB] -= 0.03; p[TRO] -= 0.02; });
    misto(q.triste, (p) => { p[TRO] += 0.14; p[CAB] += 0.20; p[OMBRO] -= 0.018; p[ABRE] = 0; p[SORRI] = -0.85; p[LARGO] = 0.72; p[TORTO] = 0; p[TRISTE] = 1; p[PISCA] = p[PISCA + 1] = 0.16; p[OLHO + 1] -= 0.5; for (const i of [0, 2]) { p[SOB + i] = 0.014; p[SOB + i + 1] = -0.36; } for (const l of [0, 1] as const) braco(p, l, [0.52, -0.85, 0.10], [0.20, -0.94, 0.30]); });
    misto(q.bravo, (p) => { p[ABRE] = 0; p[SORRI] = -0.45; p[LARGO] = 0.8; p[PISCA] = p[PISCA + 1] = 0.18; p[CAB] += 0.07; p[RISO] = 0; for (const i of [0, 2]) { p[SOB + i] = -0.020; p[SOB + i + 1] = 0.34; } if (q.fala < 0.3 && q.anda < 0.3) for (const l of [0, 1] as const) { naCintura(p, l, this.nome); } });
    misto(q.aflito, (p) => { p[ABRE] = 0.14; p[SORRI] = -0.35; p[LARGO] = 0.66; p[TORTO] = 0; p[RISO] = 0; p[OMBRO] += 0.014; p[CAB + 2] += 0.05 * sin(t * 1.7); for (const i of [0, 2]) { p[SOB + i] = 0.022; p[SOB + i + 1] = -0.30; } });
    misto(q.medo, (p) => { p[ABRE] = 0.22; p[SORRI] = -0.55; p[LARGO] = 0.7; p[TORTO] = 0; p[RISO] = 0; p[OMBRO] += 0.026; p[TRO] += 0.06; p[QUA + 1] -= 0.02; p[PISCA] = p[PISCA + 1] = -0.14; for (const i of [0, 2]) { p[SOB + i] = 0.030; p[SOB + i + 1] = -0.26; } for (const l of [0, 1] as const) { alcanca(p, l, 0.13, 0.84, 0.29, [1, -0.7, 0], [-0.8, 0, -0.6]); mao(p, l, 0.9, 0.9, 0.4); } });
    misto(q.dorme, (p) => { p[PISCA] = p[PISCA + 1] = 1; p[ABRE] = 0.08 + 0.05 * sin(t * 1.3); p[LARGO] = 0.6; p[SORRI] = 0.35; p[CAB] += 0.24 + 0.03 * sin(t * 1.3); p[CAB + 2] += 0.16; p[TRO] += 0.09; });
    misto(q.joelho, (p) => { p[QUA + 1] = -0.288; p[QUA + 2] = 0.05; for (const l of [0, 1] as const) { p[PE[l]] = 0.01; p[PE[l] + 1] = -0.022; p[PE[l] + 2] = -0.25; p[PE[l] + 3] = 2.75; } });
    if (q.joelho > 0.003) for (const l of [0, 1] as const) a[PE[l] + 1] += 0.62 * q.joelho * (1 - q.joelho); // o pé sobe um pouco enquanto vira, para a ponta não raspar no chão
    misto(q.reza, (p) => { p[CAB] += 0.11; p[TRO] += 0.05; p[PISCA] = p[PISCA + 1] = 1; p[ABRE] = 0; p[SORRI] = 0.45; for (const l of [0, 1] as const) { alcanca(p, l, 0.062, 0.680, 0.330, [1, -0.7, -0.1]); const o = BRA[l]; p[o + 3] = -0.02; p[o + 4] = 0.52; p[o + 5] = 0.85; p.set([-1, 0, 0], o + 6); mao(p, l, 0, 0, 0); } });
    misto(q.carinho, (p) => { p[PISCA] = p[PISCA + 1] = 1; p[RISO] = 1; p[ABRE] = max(p[ABRE], 0.25); p[SORRI] = 1; p[CAB + 2] += 0.10; p[CORA] = 0.8; });
    if (q.recusa > 0.003) { a[CAB + 1] += 0.26 * sin(t * 13) * q.recusa; a[SOB + 1] += 0.15 * q.recusa; a[SOB + 3] += 0.15 * q.recusa; }
    if (this.abrindo) a[ABRE] = max(a[ABRE], this.abrindo); if (this.rindo) { a[ABRE] = max(a[ABRE], this.rindo * (0.6 + 0.2 * sin(t * 24))); a[RISO] = max(a[RISO], this.rindo); a[CAB] -= 0.1 * this.rindo; }
    if (q.come > 0.003) { a[ABRE] = a[ABRE] * (1 - q.come) + q.come * (0.03 + 0.16 * max(0, sin(t * 12))); a[LARGO] = 0.85; }
  }
  /** Falando: sílabas de tamanhos diferentes, sobrancelhas e mãos que acompanham a conversa. */
  private conversa(a: Pose, t: number, dt: number): void {
    const q = this.quer, voz = Pessoa.voz();
    if ((this.silaba -= dt) < 0) { const pausa = Math.random() < 0.13; this.silaba = pausa ? 0.16 + Math.random() * 0.16 : 0.085 + Math.random() * 0.085; this.bocaAlvo = pausa ? 0.04 : this.bocaAlvo > 0.34 ? 0.10 + Math.random() * 0.16 : 0.42 + Math.random() * 0.38; this.bocaLargo = Math.random() < 0.35 ? 0.62 + Math.random() * 0.12 : 0.88 + Math.random() * 0.14; }
    const alvo = this.falando > 0.12 ? (voz < 0 ? this.bocaAlvo : max(0.05, voz * 0.85)) : 0; this.boca += (alvo - this.boca) * (1 - exp(-dt * 26));
    a[ABRE] = a[ABRE] * (1 - q.fala) + this.boca * q.fala; a[LARGO] += (this.bocaLargo * a[LARGO] - a[LARGO]) * q.fala; a[SORRI] *= 1 - 0.35 * q.fala; a[SOB] += 0.010 * sin(t * 2.7) * q.fala; a[SOB + 2] += 0.010 * sin(t * 2.7 + 0.5) * q.fala; a[CAB] += 0.035 * sin(t * 4.1) * sin(t * 1.3) * q.fala; a[CAB + 1] += 0.045 * sin(t * 1.7) * q.fala; a[CAB + 2] += 0.035 * sin(t * 2.2 + 1) * q.fala;
    if ((this.batida -= dt) < 0) { this.batida = 0.9 + Math.random() * 1.1; this.braco_ = Math.floor(Math.random() * 4); }
    if (!this.balanca.length) this.balanca.push(new Mola(), new Mola());
    for (const l of [0, 1] as const) {
      const livre = l === LIVRE[this.nome] || this.nome === 'crisinhe', m = this.balanca[l].passo(q.fala * (this.braco_ === 3 ? +livre : this.braco_ === (livre ? 0 : 1) || (livre && this.braco_ === 2) ? 1 : 0), dt, 7.5, 0.72); if (m < 0.01) continue;
      const R = this.rasc, s = 0.06 * sin(t * 5.2 + l); R.set(a); braco(R, l, [0.66, -0.70 + s, 0.34], [0.46, 0.06 + s * 1.6, 0.86], [-0.55, 0.75, 0.35]); mao(R, l, 0.28, 0.14, 0.05, -0.05 - s); if (q.senta > 0.5 && this.dirige) continue; const o = BRA[l]; for (let i = o; i < o + 14; i++) a[i] += (R[i] - a[i]) * min(1, m) * (0.8 - 0.55 * q.anda);
    }
  }
  /** Sentado: a altura do banco vem de `assento.y` (ou a de um banquinho). O pé só fica no ar quando o banco é alto. */
  private cadeira(a: Pose, t: number): void {
    const R = this.rasc, y = this.assento.y || 0.30, no = macio(0.22, 0.30, y); R.set(a); R[QUA] = 0; R[QUA + 1] = y - 0.455 - 0.003 * sin(t * 1.9); R[QUA + 2] = this.assento.z; R[QUA + 3] = -0.04; R[QUA + 5] = 0; R[TRO] += 0.05; R[TRO + 2] = 0;
    for (const l of [0, 1] as const) {
      const b = 0.05 * sin(t * 1.5 + l * 2.4) * no; pe(R, l, 0, 0, 0, 0.0, 0.12); const P0 = PE[l]; R[P0 + 1] = max(0, y - 0.232); R[P0 + 2] = this.assento.z + 0.245 + max(0, 0.232 - y) * 0.6 + b; R[P0 + 3] = 0.12 * no - b * 1.5;
      if (this.dirige) { alcanca(R, l, 0.150 + 0.01 * sin(t * 0.9 + l), 0.755 + (l ? 1 : -1) * 0.016 * sin(t * 1.1), 0.335, [1, -0.6, -0.1], [-0.35, -1, 0]); mao(R, l, 1.0, 1.0, 0.7); }
      else { alcanca(R, l, 0.215, 0.735, 0.235, [1, -0.3, -0.35], [-0.1, -1, 0]); mao(R, l, 0.30, 0.25, 0.1, 0.35); }
    }
    mistura(a, R, this.quer.senta);
  }
  /** No ar: as pernas soltas para trás, as mãos equilibrando; com velocidade, deita e estica um braço para a frente. */
  private voo(a: Pose, t: number, vel: number): void {
    const R = this.rasc, r = macio(0.6, 2.6, vel), calmo = 1 - r; R.set(a); R[ALTO] = 0.34 + 0.035 * sin(t * 2.2); R[SOLTO] = 1; R[FOGO] = 0.62 + 0.25 * r + 0.08 * sin(t * 9); R[QUA] = 0.02 * sin(t * 1.3) * calmo; R[QUA + 1] = 0; R[QUA + 3] = 0.06 + 0.86 * r; R[QUA + 5] = 0.07 * sin(t * 1.3) * calmo; R[TRO] = -0.04 - 0.16 * r; R[CAB] = -0.06 - 0.50 * r;
    for (const l of [0, 1] as const) {
      const b = 0.04 * sin(t * 2.2 + l * 1.7); pe(R, l, (l ? -0.07 : 0.0) * calmo + b - 0.02 * r, 0.03 + (l ? 0.05 : 0) * calmo, 0.55 + 0.35 * r, 0.01 * calmo - 0.03 * r, 0.05);
      const f = l ? 0 : r; braco(R, l, [0.80 - 0.18 * f - 0.30 * (r - f), -0.48 + 0.80 * f - 0.30 * (r - f) + b, 0.06 + 0.66 * f], [0.58 - 0.32 * f - 0.35 * (r - f), -0.55 + 1.00 * f - 0.35 * (r - f) + b, 0.26 + 0.60 * f], [-0.2 - 0.6 * (r - f), -1, 0.1]); mao(R, l, l ? 1.2 : 0.20 + 1.3 * f, 0.15 + 1.2 * f, 0.1 + 0.5 * f, -0.30 * calmo);
    }
    mistura(a, R, this.quer.voa);
  }
  /** A bolinha sobe reta e a chave gira na mão. */
  private coisas(p: Pose): void {
    const o = this.c.ossos, b = o.coisaE, c = o.coisaD; b.position.copy(this.casa.coisaE); c.rotation.z = p[COISA + 1];
    if (p[COISA] > 0.001) { o.maoE.updateWorldMatrix(true, false); this.raiz.getWorldScale(E); b.position.add(V.set(0, p[COISA] * E.y, 0).applyMatrix3(M3.setFromMatrix4(M4.copy(o.maoE.matrixWorld).invert()))); b.rotation.x = p[COISA] * 7; } else b.rotation.x = 0;
  }
  /** A capa: três tiras de três ossos com mola. Voa para trás quando ele anda, abre na curva e assenta com balanço. */
  private capa(dt: number, vf: number, vl: number, w: number, p: Pose, t: number): void {
    const queda = THREE.MathUtils.clamp((p[ALTO] - this.altoAntes) / max(dt, 1e-3), -2.5, 2.5); this.altoAntes = p[ALTO]; const puxa = THREE.MathUtils.clamp(vf * 0.21, -0.04, 0.72), costas = p[QUA + 3] + p[TRO], sobe = max(0, -queda) * 0.16, solto = min(1, vf * 0.5), senta = this.quer.senta + this.quer.joelho * 0.5;
    for (let i = 0; i < 9; i++) {
      const l = Math.floor(i / 3) - 1, j = i % 3, o = this.c.ossos[`capa${'DME'[l + 1]}${j}`], [x, z] = this.pano[i], onde_ = sin(t * (1.5 + solto * 5.5) - j * 1.15 + l * 0.8);
      const ax = j === 0 ? max(-0.02, 0.03 + puxa * 0.72 + sobe - costas * 0.85) + 0.16 * senta : puxa * [0, 0.42, 0.30][j] + sobe * 0.6 + [0, 0.10, 0.16][j] * senta; const az = j === 0 ? THREE.MathUtils.clamp(-vl * 0.10 + w * 0.045, -0.30, 0.30) + l * (0.015 + 0.05 * sobe) : THREE.MathUtils.clamp(w * 0.03, -0.18, 0.18);
      const min0 = j === 0 ? -0.03 : -0.10; o.rotation.set(max(min0, x.passo(ax + onde_ * (0.012 + 0.055 * solto) * (0.4 + j * 0.5), dt, 9.5 - j * 1.7, 0.42)), 0, z.passo(az + 0.010 * sin(t * 0.9 + j), dt, 8.5 - j * 1.5, 0.45));
      if (this.ja) { x.x = ax; x.v = 0; z.x = az; z.v = 0; }
    }
  }
  private cara(p: Pose): void {
    const u = this.c.uni; u.uBoca.value.set(max(0, p[ABRE]) * macio(0.03, 0.12, p[ABRE]), p[SORRI], p[LARGO], p[TORTO]); u.uOlho.value.set(p[PISCA], p[PISCA + 1], min(1, p[RISO]), p[TRISTE]); u.uOlhar.value.set(THREE.MathUtils.clamp(p[OLHO], -1, 1), THREE.MathUtils.clamp(p[OLHO + 1], -1, 1)); u.uCora.value = p[CORA];
    const m = min(1, this.molhado); if (m > 0 !== this.seca) { this.seca = m > 0; (this.c.malha.material as THREE.MeshStandardMaterial).envMapIntensity = 1.15 + m * 0.8; }
  }
}
const M3 = new THREE.Matrix3(), M4 = new THREE.Matrix4();

const prontos = new Map<Nome, Promise<Pessoa>>();
/** Traz Leleco, Tom ou Crisinhe (um de cada para todas as histórias). */
export function buscaGente(nome: Nome): Promise<Pessoa> {
  let p = prontos.get(nome); if (!p) { p = corpo(nome).then((c) => new Pessoa(c, nome)); p.catch(() => prontos.delete(nome)); prontos.set(nome, p); } return p;
}
/** Para o palquinho: `contrata('leleco', comoBicho(await buscaGente('leleco')))`. */
export const comoBicho = (a: Pessoa): Capivara => a as unknown as Capivara;
