/** Surfe: antes do mar, protetor e colete (ou boia). Aí ela rema deitada, a onda vem, a criança toca para ela ficar em pé e arrasta o dedo para os lados. Se cair, é só água e risada: volta para a prancha sem perder nada. */
import * as THREE from 'three';
import { Mola, Passageiro, suave } from '../parque/pose';
import { BOIAS, COLETE } from './colete';
import { Jogo, type Escolha, type Mesa, type Regras, type Vista } from './jogo';
import { mar } from './lugar';
import { argola, concha, faz, pranchaLisa } from './pecas';
import { PINGOS, pinga } from './protetor';

/** Onde a prancha fica, e quanto a crista vem atrás dela. */
const ONDE = -8.5, ATRAS = 1.7, LONGE = 3.7;
/** Para onde a prancha aponta e para onde ela fica de frente. */
const RUMO = 0.42, FRENTE = -0.62;
interface Jeito {
  /** Altura da onda, coisas para pegar, velocidade e de quanto em quanto tempo vem uma. */
  alto: number; total: number; vel: number; cada: number;
  /** Equilíbrio: quanto ela se ajeita sozinha, o balanço da onda, o peso de andar para o lado e quanto tomba depressa. */
  volta: number; rajada: number; puxa: number; tomba: number;
  /** Quanto o que vem vindo procura por ela, e até onde ela alcança. */
  ima: number; raio: number; longe: number;
}
const JEITOS: Record<string, Jeito> = {
  pequena: { alto: 0.72, total: 6, vel: 1.6, cada: 1.9, volta: 1.7, rajada: 0.3, puxa: 0.25, tomba: 0, ima: 1.5, raio: 0.72, longe: 0.65 },
  media: { alto: 1.25, total: 8, vel: 2, cada: 1.6, volta: 0.85, rajada: 1.15, puxa: 0.36, tomba: 0.6, ima: 0.5, raio: 0.55, longe: 1 },
  grande: { alto: 1.85, total: 10, vel: 2.4, cada: 1.3, volta: 0.6, rajada: 1.45, puxa: 0.42, tomba: 1, ima: 0.15, raio: 0.48, longe: 1 },
};
type Fase = 'areia' | 'escolhe' | 'rema' | 'surfa' | 'cai' | 'fim';
/** e: 0 guardada, 1 vindo, 2 pega, 3 afundando. */
interface Coisa { o: THREE.Object3D; argola: boolean; e: 0 | 1 | 2 | 3; x: number; z: number; t: number; de: THREE.Vector3 }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const [P, Q] = [V(), V()];
const [QB, QC, QD] = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
const EU = new THREE.Euler();
const preso = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const mix = THREE.MathUtils.lerp;

export class Surfe extends Jogo {
  readonly id = 'surfe' as const;
  toque = '';
  total = 6;
  private prancha = new THREE.Group();
  private coisas: Coisa[];
  private quem: Passageiro | null = null;
  private jeito = JEITOS.pequena;
  private fase: Fase = 'areia';
  private traje = COLETE;
  private denovo = false;
  private creme: THREE.Mesh[] = [];
  /** Segundos nesta fase. */
  private t = 0;
  private n = 0;
  /** A onda que vem: onde está a crista, a altura e quanto ela enrola. */
  private onda = { z: -24, alto: 0, bico: 0 };
  private espera = 0;
  private remada = 0;
  /** Compasso das mãos que se equilibram: vai somando, senão a rapidez que muda faz a mão tremer. */
  private ginga = 0;
  private braca = 0;
  /** De lado: onde o dedo pediu, onde ela está e o quanto pende (1 = cai). */
  private alvo = 0;
  private x = new Mola(0, 5.2, 0.95);
  private pende = 0;
  private mostra = new Mola(0, 9, 0.6);
  private vento = { q: 0, t: 0, prox: 3 };
  /** 0 deitada na prancha, 1 em pé. */
  private pe = new Mola(0, 6.5, 0.72);
  private bate = new Mola(0, 8, 0.4);
  private quedas = 0;
  private riso = 0;
  private falta = 0;
  private vieram = 0;
  private lado = 1;
  private onX = 0;
  private toquinho: { x: number; t: number } | null = null;
  private dica = '';
  private leva = V();
  private setas = (ev: KeyboardEvent) => { if (this.fase === 'surfa' && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); this.anda(ev.key === 'ArrowLeft' ? -1 : 1); } };

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    // a mesma prancha da areia, deitada: bico para a frente e listras para cima
    this.prancha.add(faz((o) => o.em(0, 0, -1.08, () => pranchaLisa(o), Math.PI, 1, Math.PI / 2)));
    const estrela = [0xe2896a, 0xe6b04a, 0xd9785f].map((c) => faz((o) => o.em(0, -0.3, 0, () => concha(o, 'estrela', c), 0, 1.9, 1.15)));
    const aro = faz((o) => argola(o));
    this.coisas = [...estrela.map((o) => ({ o, argola: false })), ...[aro, aro.clone()].map((o) => ({ o, argola: true }))].map((c) => ({ ...c, e: 0 as const, x: 0, z: 0, t: 0, de: V() }));
    this.grupo.add(this.prancha, ...this.coisas.map((c) => c.o));
  }
  private get s(): number { return this.m.capi.tamanho; }
  /** Até onde ela vai para cada lado. */
  private get beira(): number { return (0.7 + 0.4 * this.s) * this.jeito.longe; }
  private get altura(): number { return this.jeito.alto * (0.4 + 0.6 * this.s); }

  comeca(denovo = false): void {
    this.vez++;
    this.denovo = denovo;
    Object.assign(this, { fase: 'areia', t: 0, n: 0, espera: 0, remada: 0, alvo: 0, pende: 0, quedas: 0, riso: 0, falta: 0.6, vieram: 0, toquinho: null, dica: '', toque: '', total: 6, jeito: JEITOS.pequena, onda: { z: -24, alto: 0, bico: 0 }, vento: { q: 0, t: 0, prox: 3 } });
    for (const q of [this.x, this.mostra, this.pe, this.bate]) q.x = q.v = 0;
    this.leva.set(0, 0, 0);
    this.prancha.scale.set(1.3 * this.s, 1.2 * this.s, 1.24 * this.s);
    for (const c of this.coisas) this.guarda(c);
    addEventListener('keydown', this.setas);
    if (denovo) this.entra(); else this.naAreia();
  }
  abre(): void { void this.m.fala(this.denovo ? 'praia_surfe2' : 'praia_surfe'); }

  /* ---------- se cuidar antes do mar ---------- */
  private naAreia(): void {
    const { capi, fotos } = this.m, { s } = this;
    capi.raiz.position.set(0.22 * s, 0, 0.7);
    capi.raiz.rotation.set(0, -0.06, 0);
    // a prancha espera em pé, espetada na areia
    this.prancha.position.set(-0.95 * s, 1.2 * s, 0.15);
    this.prancha.quaternion.setFromEuler(EU.set(-Math.PI / 2 - 0.08, Math.PI + 0.25, 0.09, 'YXZ'));
    this.escolhas = [{ id: 'protetor', nome: 'Protetor', foto: fotos.q_p_frasco }];
  }
  private passaCreme(): void {
    const { som, capi } = this.m;
    this.escolhas = [];
    this.r.botoes();
    this.creme = pinga(capi, PINGOS.slice(0, 3));
    this.creme.forEach((c, i) => { c.scale.setScalar(0.001); void this.anima(0.05 + i * 0.22).then((ok) => { if (!ok) return; som.fx('mole2', 0.35, 1.2 + i * 0.07); void this.anima(0.25, (k) => c.scale.setScalar(k + Math.sin(k * Math.PI) * 0.35)); }); });
    void this.anima(0.95).then(async (ok) => {
      if (!ok) return;
      // espalha devagar até sumir no pelo
      capi.acariciar();
      som.fx('esponja', 0.22, 1.1);
      if (!await this.anima(0.9, (k) => { for (const c of this.creme) { c.scale.set(1 + k * 0.9, 1 + k * 0.7, 1 - k * 0.6); (c.material as THREE.Material).opacity = 1 - k * k; } })) return;
      this.semCreme();
      const { fotos } = this.m;
      this.escolhas = [{ id: 'colete', nome: 'Colete', foto: fotos.q_p_colete }, { id: 'boias', nome: 'Boias', foto: fotos.q_p_boias }];
      this.r.botoes();
      void this.m.fala('praia_colete');
    });
  }
  private semCreme(): void { for (const c of this.creme) { c.removeFromParent(); (c.material as THREE.Material).dispose(); } this.creme = []; }
  private poeTraje(id: string): void {
    const { m } = this, v = this.vez;
    this.traje = id === 'boias' ? BOIAS : COLETE;
    m.traje(this.traje);
    m.som.toing();
    m.capi.agir('comemora');
    this.escolhas = [];
    this.r.botoes();
    void this.anima(1.25).then((ok) => { if (ok) m.passa(() => { if (v !== this.vez) return; this.entra(); this.r.corta(); void m.fala('praia_escolhe'); }); });
  }
  /** Já no mar, deitada na prancha, escolhendo a onda. */
  private entra(): void {
    const { capi, fotos, cenario } = this.m;
    this.fase = 'escolhe';
    this.t = 0;
    this.escolhas = ([['pequena', 'Pequena'], ['media', 'Média'], ['grande', 'Grande']] as const).map(([id, nome]): Escolha => ({ id, nome, foto: fotos[`q_p_${id}`] }));
    this.quem = new Passageiro(capi);
    this.quem.senta = 1;
    this.quem.noPeito = true;
    this.m.traje(this.traje);
    for (const g of cenario.grupo.userData.mata as THREE.Object3D[]) g.visible = false;
    mar.surfa(true, -5.4, -13);
    mar.manda = [];
    mar.vaivem = { base: -1.4, sobe: 0.35, volta: 6 };
    this.passo(0, 0);
  }
  private guarda(c: Coisa): void { c.e = 0; c.o.visible = false; }

  /* ---------- o que a criança faz ---------- */
  escolhe(id: string): void {
    if (this.fase === 'areia') { if (!this.escolhas.length) return; this.m.som.toque(); if (id === 'protetor') this.passaCreme(); else this.poeTraje(id); return; }
    if (this.fase === 'escolhe' && JEITOS[id]) {
      this.m.som.toque();
      this.jeito = JEITOS[id];
      this.total = this.jeito.total;
      this.escolhas = [];
      this.muda('rema', 'Rema!');
      void this.m.fala('praia_rema');
    } else if (this.fase === 'surfa') this.anda(id === 'esq' ? -1 : 1);
  }
  /** Troca de fase e os botões dela; a câmera se ajeita devagar. */
  private muda(f: Fase, toque = '', setas = false): void {
    this.fase = f;
    this.t = 0;
    this.toque = toque;
    this.dica = '';
    const { q_p_seta: foto } = this.m.fotos;
    this.escolhas = setas ? [{ id: 'esq', nome: 'Esquerda', foto }, { id: 'dir', nome: 'Direita', foto }] : [];
    this.r.botoes();
    this.m.enquadra();
  }
  private anda(l: number): void { this.pende += l * 0.16; this.alvo = preso(preso(this.alvo, -this.beira, this.beira) + l * 0.62 * this.beira, -this.beira, this.beira); this.m.som.fx('agua3', 0.12, 1.3); }
  toca(p?: { x: number; y: number }): void {
    if (this.fase === 'rema') { if (this.chegou) this.levanta(); else this.rema(); return; }
    if (this.fase === 'surfa' && p) { this.onX = p.x; this.toquinho = { x: p.x, t: 0.17 }; }
  }
  arrasta(p: { x: number; y: number }): void {
    if (this.fase !== 'surfa') return;
    const dx = p.x - this.onX;
    if (this.toquinho) { if (Math.abs(dx) < 6) return; this.toquinho = null; }
    this.onX = p.x;
    // o dedo leva a prancha; muito além da beira, ela perde o equilíbrio
    this.alvo = preso(this.alvo + (dx * 4.4) / Math.min(560, innerWidth), -this.beira - 0.5, this.beira + 0.5);
  }
  private rema(): void {
    this.remada = 1;
    this.m.som.fx(Math.random() < 0.5 ? 'agua1' : 'agua3', 0.26, 1.1 + Math.random() * 0.15);
    for (const i of [-1, 1]) this.espirra(V(this.x.x + i * 0.55 * this.s, mar.nivel(0, ONDE) + 0.05, ONDE + 0.5 * this.s), 3, 0.5);
  }
  /** A onda está logo atrás dela: é a hora de levantar. */
  private get chegou(): boolean { return this.onda.z > ONDE - ATRAS - 2.5 && this.onda.z < ONDE - 0.5; }
  private levanta(): void {
    this.m.som.pulo();
    this.m.som.fx('agua2', 0.28, 1.25);
    this.riso = 1.4;
    this.falta = 0.9;
    this.vento = { q: 0, t: 0, prox: 3.2 };
    this.pende = 0;
    this.alvo = this.x.x;
    this.muda('surfa', '', true);
    void this.m.fala('praia_lados');
  }
  private cai(): void {
    this.quedas++;
    this.lado = Math.sign(this.pende) || 1;
    this.toquinho = null;
    this.riso = 3;
    this.muda('cai');
    for (const c of this.coisas) this.afunda(c); // a onda leva o que vinha vindo
    this.m.som.fx('sopro', 0.2, 1.2);
    void this.anima(0.5).then((ok) => {
      if (!ok) return;
      this.m.som.fx('agua2', 0.5, 1.05);
      this.m.som.faz('cocega');
      this.m.capi.molhado = 1;
      P.set(this.x.x + this.lado * 1.05 * this.s, 0.05, ONDE + 0.35);
      this.espirra(P.clone(), 22, 1.05);
      if (this.quedas === 1 || this.quedas === 4) void this.m.fala('praia_caiu');
    });
  }

  /* ---------- o que vem na onda ---------- */
  private solta(): void {
    const aro = this.vieram % 3 === 2;
    const c = this.coisas.find((q) => !q.e && q.argola === aro);
    if (!c) { this.falta = 0.3; return; }
    const b = this.beira, facil = this.jeito.ima > 1;
    // na onda pequena vem perto dela; nas outras, alterna os lados
    this.lado = -this.lado;
    c.x = facil ? preso(this.x.x + (Math.random() * 1.3 - 0.65), -b, b) : this.lado * b * (Math.random() < 0.25 ? 0.1 : 0.45 + Math.random() * 0.55);
    c.z = ONDE + LONGE;
    c.e = 1;
    c.t = Math.random() * 6;
    c.o.visible = true;
    this.vieram++;
    this.falta = this.jeito.cada * (0.85 + Math.random() * 0.3);
  }
  private pega(c: Coisa): void {
    const { som } = this.m;
    c.e = 2;
    c.t = 0;
    c.de.copy(c.o.position);
    this.n++;
    this.r.conta();
    this.riso = Math.max(this.riso, 0.9);
    if (c.argola) { som.bonus(); this.bate.v += 2.4; } else som.pegou();
    P.copy(c.o.position).setY(c.o.position.y + (c.argola ? 1 : 0.4) * this.s);
    for (let i = 0; i < (c.argola ? 7 : 4); i++) { const a = Math.random() * 6.28; this.m.solta('brilho', P.clone(), 0.05 + Math.random() * 0.04, V(Math.cos(a) * 0.9, 0.5 + Math.random() * 0.8, Math.sin(a) * 0.5), 0.8); }
    this.numero(this.naTela(P.set(this.x.x, mar.nivel(0, ONDE) + 2.35 * this.s, ONDE)), this.n);
    if (this.n === Math.ceil(this.total / 2)) void this.m.fala('praia_surfando');
    if (this.n >= this.total) { this.muda('fim'); this.riso = 9; void this.anima(1.7).then((ok) => { if (ok) this.r.acaba(); }); }
  }
  /** Some para dentro da água, com um respingo. */
  private afunda(c: Coisa): void { if (c.e !== 1) return; c.e = 3; c.t = 0; if (c.z < ONDE + 4) this.espirra(P.set(c.x, 0.05, c.z).clone(), 6, 0.6); }
  private move(c: Coisa, dt: number, t: number): void {
    if (!c.e) return;
    const { s } = this, o = c.o;
    c.t += dt;
    if (c.e === 2) {
      const k = Math.min(1, c.t / (c.argola ? 0.55 : 0.7));
      if (c.argola) { o.scale.setScalar(1.46 * s * (1 + 0.22 * Math.sin(k * Math.PI)) * (1 - suave(0.55, 1, k))); o.rotation.z += dt * 7; o.position.y += dt * 0.5; o.position.z -= dt * 3.4; /* fica para trás antes de sumir */ } else {
        // a estrelinha sobe rodando pela frente dela até o alto da cabeça
        Q.set(this.x.x, mar.nivel(0, ONDE) + 2.7 * s, ONDE);
        o.position.lerpVectors(c.de, Q, suave(0, 0.75, k)).y += Math.sin(k * Math.PI) * 0.5 * s;
        o.position.z = THREE.MathUtils.lerp(Math.max(c.de.z, ONDE + s + 0.52), ONDE, suave(0.6, 1, k));
        o.rotation.y += dt * 13;
        o.scale.setScalar(s * (1 + 0.35 * Math.sin(k * Math.PI)) * (1 - suave(0.7, 1, k)));
      }
      if (k >= 1) this.guarda(c);
      return;
    }
    if (c.e === 3) { const k = Math.min(1, c.t / 0.32); o.position.y -= dt * 2.2 * s; o.scale.multiplyScalar(Math.max(0.01, 1 - dt * 9)); if (k >= 1) this.guarda(c); return; }
    const antes = c.z, perto = c.z - ONDE;
    c.z -= this.jeito.vel * dt * (this.fase === 'fim' ? 1.4 : 1);
    if (this.fase === 'surfa' && perto > 0 && perto < 2.6) c.x += preso(this.x.x - c.x, -1, 1) * this.jeito.ima * dt * 1.2;
    // a argola que ela vai atravessar chega bem no meio
    if (c.argola && this.fase === 'surfa' && perto > 0 && perto < 1.7 && Math.abs(c.x - this.x.x) < this.jeito.raio * (0.55 + 0.45 * s) * 1.2) c.x += (this.x.x - c.x) * (1 - Math.exp(-dt * 9));
    mar.naOnda(c.x, c.z, o.position);
    // brota da água lá na frente e some por trás da crista
    const nasce = suave(ONDE + LONGE, ONDE + LONGE - 0.7, c.z) * suave(ONDE - ATRAS - 1.3, ONDE - ATRAS - 0.3, c.z);
    if (c.argola) { o.scale.setScalar(1.46 * s * nasce); o.position.y += (0.95 - 1.5 * (1 - nasce)) * s; o.rotation.set(Math.sin(t * 1.4 + c.t) * 0.04, RUMO * 0.4, Math.sin(t * 1.1) * 0.05); } else {
      o.scale.setScalar(s * nasce);
      o.position.y += (0.42 - 0.7 * (1 - nasce)) * s + Math.sin(t * 2.6 + c.x * 3) * 0.05;
      o.rotation.set(-0.12, FRENTE + Math.sin(t * 1.9 + c.x) * 0.55, Math.sin(t * 2.3 + c.x * 2) * 0.12);
    }
    const bate = ONDE + (c.argola ? 0.1 : 0.9 * s + 0.42);
    if (this.fase === 'surfa' && antes > bate && c.z <= bate && Math.abs(c.x - this.x.x) < this.jeito.raio * (0.55 + 0.45 * s) * (c.argola ? 1.2 : 1)) { this.pega(c); return; }
    // a argola que ela perdeu por pouco some na água: não passa por dentro dela
    if (this.fase === 'surfa' && c.argola && antes > bate + 0.35 && c.z <= bate + 0.35 && Math.abs(c.x - this.x.x) > this.jeito.raio * (0.55 + 0.45 * s) * 1.2 && Math.abs(c.x - this.x.x) < 2.3 * s) { this.afunda(c); return; }
    // o que ela não pegou é levado pela água da prancha e passa ao lado
    const fim = this.fase !== 'surfa';
    if (fim || (this.fase === 'surfa' && c.z <= bate)) {
      const longe = (c.argola ? 2.2 : fim ? 2.1 : 1.4) * s, k = Math.sqrt(Math.max(0, 1 - (perto / longe) ** 2)) * (c.argola ? 1.75 : 0.98) * s, dx = c.x - this.x.x;
      if (Math.abs(dx) < k) c.x = this.x.x + (dx < 0 ? -1 : 1) * Math.max(Math.abs(dx), Math.min(k, Math.abs(dx) + dt * (fim ? 6 : 4)));
    }
    if (nasce <= 0 && c.z < ONDE) this.guarda(c);
  }

  /* ---------- câmera e botões ---------- */
  vista(): Vista { const { s } = this; return this.fase === 'areia' ? { alvo: V(-0.12 * s, 1.18 * s, 0.7), vira: 0, inclina: 0.17, largo: 1.3 + 1.7 * s, alto: 2.4 * s + 0.35 } : { alvo: V(0.42, 1.06 * s + 0.12, ONDE + 0.1), vira: FRENTE, inclina: 0.2, largo: 2.2 + 1.35 * s, alto: 2.75 * s + 0.5 }; }
  camera(): THREE.Vector3 | null { return this.fase === 'areia' ? null : this.leva; }
  hora(): number { return this.fase === 'rema' && this.chegou ? Math.min(1, this.espera * 2 + 0.6) : 0; }
  /** A setinha certa pisca: para se endireitar ou para pegar o que vem vindo. */
  private pisca(): void {
    let d = '';
    if (this.fase === 'areia') d = this.escolhas[0]?.id ?? ''; else if (this.fase === 'surfa') {
      const c = this.coisas.filter((q) => q.e === 1 && q.z > ONDE).sort((a, b) => a.z - b.z)[0], falta = c ? c.x - this.alvo : 0;
      if (Math.abs(this.pende) > 0.5) d = this.pende > 0 ? 'esq' : 'dir'; else if (Math.abs(falta) > 0.4) d = falta < 0 ? 'esq' : 'dir';
    }
    if (d === this.dica) return;
    this.dica = d;
    document.querySelectorAll<HTMLElement>('.praia [data-escolha]').forEach((b) => b.classList.toggle('pr-vai', b.dataset.escolha === d));
  }

  /* ---------- cada quadro ---------- */
  passo(dt: number, t: number): void {
    const q = this.quem;
    if (!q) { this.pisca(); return; }
    this.t += dt;
    const { fase, jeito, s } = this;
    this.aOnda(dt);
    // a água corre por baixo da prancha
    const corre = fase === 'escolhe' ? 0.25 : fase === 'rema' ? 0.7 + this.remada * 0.5 : fase === 'cai' ? 0.5 : jeito.vel;
    mar.u.uAnda.value.y += corre * dt;
    mar.u.uAnda.value.x += corre * 0.35 * dt;
    if (fase === 'surfa') this.equilibra(dt); else { this.pende *= Math.exp(-dt * 2.5); if (fase !== 'cai') this.alvo *= Math.exp(-dt * 0.8); }
    this.x.passo(preso(this.alvo, -this.beira, this.beira), dt);
    this.leva.x += (this.x.x * 0.62 + (fase === 'cai' && this.t < 2.4 ? this.lado * 0.8 * s : 0) - this.leva.x) * (1 - Math.exp(-dt * 2.6));
    this.leva.y += ((fase === 'surfa' || fase === 'fim' ? 0 : fase === 'cai' ? -0.35 * s : -0.12 * s) - this.leva.y) * (1 - Math.exp(-dt * 2));
    if (fase === 'surfa' && (this.falta -= dt) <= 0) this.solta();
    for (const c of this.coisas) this.move(c, dt, t);
    this.pisca();
    this.riso = Math.max(0, this.riso - dt);
    this.remada = Math.max(0, this.remada - dt * 1.1);
    this.corpo(q, dt, t);
    if (this.m.capi.molhado && fase !== 'cai') this.m.capi.molhado = Math.max(0.35, this.m.capi.molhado - dt * 0.3);
    // o rastro de gotinhas da rabeta
    if (fase === 'surfa' && dt && Math.random() < dt * (3 + jeito.vel * 2)) this.m.solta('agua', V(this.x.x - 0.42 * s + (Math.random() - 0.5) * 0.3, this.prancha.position.y + 0.08, ONDE - 0.95 * s), 0.018 + Math.random() * 0.022, V(-0.5 + Math.random() * 0.5, 0.9 + Math.random() * 0.9, -0.8), 0.7, 6);
  }
  private aOnda(dt: number): void {
    const { onda: o, fase } = this, pronta = ONDE - ATRAS, macio = (v: number) => 1 - Math.exp(-dt * v);
    if (fase === 'rema') {
      if (o.z < pronta || this.espera > (this.jeito.ima > 1 ? 3.4 : 2)) {
        // vem lá do fundo; remando, chega mais depressa
        o.z += dt * (2.7 + this.remada * 1.5) * (o.z < pronta ? preso((pronta - o.z) * 0.9 + 0.12, 0.12, 1) : 0.8);
        if (o.z < pronta && pronta - o.z < 0.12) o.z = pronta;
      } else this.espera += dt;
      if (this.chegou && o.z < pronta) this.espera += dt * 0.001;
      const botao = this.chegou ? 'Em pé!' : 'Rema!';
      if (botao !== this.toque) { this.toque = botao; this.r.botoes(); if (botao === 'Em pé!') { this.m.som.faz('ondinha'); void this.m.fala('praia_empe'); } }
      o.alto = this.altura * suave(-24, pronta - 0.5, o.z) * (1 - suave(-6.4, -4, o.z));
      o.bico += ((o.z >= pronta - 0.6 && o.z <= pronta ? 0.75 : 0) - o.bico) * macio(3);
      // passou por baixo dela sem ninguém tocar: vem outra
      if (o.z > -4) { Object.assign(o, { z: -21, alto: 0, bico: 0 }); this.espera = 0; }
    } else if (fase !== 'escolhe') {
      const alto = this.altura * (fase === 'cai' ? 0.4 : fase === 'fim' ? 0.62 : 0.94 + 0.06 * Math.sin(this.t * 1.1));
      o.z += (pronta - (fase === 'cai' ? 0.9 : 0) - o.z) * macio(2.2);
      o.alto += (alto - o.alto) * macio(1.8);
      o.bico += ((fase === 'cai' ? 0 : 1) - o.bico) * macio(2.4);
    }
    mar.onda({ ...o, bico: o.bico * Math.min(1, 1.15 / Math.max(0.1, o.alto)), espuma: suave(0.1, 0.5, o.alto) });
  }
  /** Pender: a onda balança, andar para o lado puxa, e ela se ajeita um pouco sozinha. */
  private equilibra(dt: number): void {
    const { jeito: j, vento: v } = this;
    if (this.toquinho && (this.toquinho.t -= dt) <= 0) { const p = this.naTela(P.set(this.x.x, 1, ONDE)); if (Math.abs(this.toquinho.x - p.x) > 26) this.anda(Math.sign(this.toquinho.x - p.x)); this.toquinho = null; }
    if (v.t > 0) v.t -= dt; else if ((v.prox -= dt) <= 0) { v.q = (Math.random() < 0.5 ? -1 : 1) * j.rajada * (0.8 + Math.random() * 0.3) * 0.82 ** this.quedas; v.t = 1.3; v.prox = 2.3 + Math.random() * 1.4; }
    const passa = this.alvo - preso(this.alvo, -this.beira, this.beira);
    const tomba = Math.abs(this.pende) > 0.45 ? j.tomba * this.pende : 0;
    this.pende += (-j.volta * this.pende + tomba + (v.t > 0 ? v.q * Math.sin((v.t / 1.3) * Math.PI) * 1.3 : 0) + j.puxa * this.x.v + passa * 2.6) * dt;
    this.alvo -= passa * (1 - Math.exp(-dt * 1.2));
    if (Math.abs(this.pende) > 1) this.cai();
  }
  /** A prancha na água e ela em cima: deitada, em pé, caindo ou boiando. */
  private corpo(q: Passageiro, dt: number, t: number): void {
    const { fase, s, prancha: b, onda } = this, { capi } = this.m, caiu = fase === 'cai';
    const pe = this.pe.passo(fase === 'surfa' || fase === 'fim' || (caiu && this.t > 0.02) ? 1 : 0, dt);
    const pende = this.mostra.passo(caiu ? 0 : this.pende, dt), vx = preso(this.x.v, -2.2, 2.2);
    const agua = mar.nivel(this.x.x, ONDE) + this.bate.passo(0, dt) * 0.08;
    // a prancha segue a água: bico para baixo na descida da onda, e vira para onde vai
    const cx = mar.nivel(this.x.x, ONDE + 0.7 * s) - mar.nivel(this.x.x, ONDE - 0.7 * s);
    b.position.set(this.x.x, agua + 0.05 + 0.05 * pe * onda.bico, ONDE);
    b.quaternion.setFromEuler(EU.set(-Math.atan2(cx, 1.4 * s) * 0.8 + 0.07 * pe * onda.bico + Math.sin(t * 1.5) * 0.02, RUMO + vx * 0.16, -pende * 0.34 - vx * 0.05, 'YXZ'));
    const em = preso(pe, 0, 1), pulo = Math.sin(em * Math.PI) * 0.26 * s;
    // deitada: a barriga na prancha e a cabeça levantada; em pé: de lado, como quem surfa
    QC.setFromEuler(EU.set(1.68 * (1 - pe), (FRENTE - RUMO) * pe, 0, 'YXZ'));
    QD.setFromEuler(EU.set(0, 0, -pende * 0.42));
    const r = capi.raiz;
    P.set(0, mix(0.06 + 0.45 * s, 0.055 * s, pe) + pulo, mix(-0.98 * s, -0.12 * s, pe)).applyQuaternion(b.quaternion).add(b.position);
    r.quaternion.copy(b.quaternion).multiply(QD).multiply(QC);
    let boia = 0;
    if (caiu) {
      // escorrega de lado para a água, boia rindo de colete, e pula de volta
      const k = suave(0, 0.55, this.t), sai = suave(2.35, 2.95, this.t), l = this.lado;
      boia = suave(0.4, 0.75, this.t) * (1 - sai);
      const [px, pz] = [this.x.x + l * 1.08 * s, ONDE + 0.42 * s];
      Q.set(px, mar.nivel(px, pz) - 0.66 * s + Math.sin(t * 2.4) * 0.03, pz);
      const arco = Math.sin(k * Math.PI) * 0.22 * s * (this.t < 0.6 ? 1 : 0) + Math.sin(sai * Math.PI) * 0.75 * s;
      const w = k * (1 - sai);
      const seco = P.y; P.lerp(Q, w).y = mix(seco, Q.y, w * k * k) + arco; // primeiro sai de cima da prancha, depois desce: o pé não fura a prancha
      QB.setFromEuler(EU.set(Math.sin(t * 1.9) * 0.05, FRENTE, Math.sin(t * 1.5) * 0.06 - l * Math.sin(k * Math.PI) * 0.95 * (this.t < 0.6 ? 1 : 0), 'YXZ'));
      r.quaternion.slerp(QB, w);
      if (this.t > 2.3 && this.t - dt <= 2.3) { this.m.som.pulo(); this.espirra(V(px, 0.05, pz), 9, 0.8); }
      if (this.t > 3.1) { this.pende = 0; this.alvo = this.x.x; this.falta = 0.8; this.vento = { q: 0, t: 0, prox: 3.4 }; this.riso = 1; this.muda('surfa', '', true); }
    }
    r.position.copy(P);
    // braços: remando, abertos para se equilibrar, ou para o alto na água
    this.ginga += dt * (2.1 + Math.abs(pende) * 7);
    this.braca += dt * (fase === 'escolhe' ? 1.6 : 3.4 + this.remada * 5.5);
    const festa = fase === 'fim' && this.t > 0.25;
    for (const i of [0, 1] as const) {
      const l = i ? -1 : 1, a = this.braca + i * Math.PI, o = capi.osso(4 + i).position, bal = pende * l;
      P.set(o.x + l * 0.16, o.y + 0.36 * Math.cos(a), o.z + 0.2 + 0.3 * Math.sin(a));
      Q.set(o.x + l * 0.56, o.y + 0.02 + bal * 0.42 + Math.sin(this.ginga + i * 2) * (0.03 + 0.1 * Math.abs(pende)), o.z + 0.12);
      q.pega[i].lerpVectors(P, Q, em);
      q.segura[i] += ((festa ? 0 : 1) - q.segura[i]) * (1 - Math.exp(-dt * 8));
      q.ergue[i].passo(caiu ? boia * (0.75 + 0.25 * Math.sin(t * 5 + i * 3)) : fase === 'surfa' && this.riso > 0.3 ? 0.25 : 0, dt);
      q.perna[i].passo(em > 0.5 ? (i ? 0.12 : -0.12) * (1 - boia) : Math.sin(a * 1.5) * 0.28, dt);
    }
    q.cotovelo.set(0.8, mix(-0.62, -0.5, em), mix(-0.5, -0.12, em));
    q.peito.passo(mix(-0.14, 0.1 + 0.05 * Math.abs(pende), em) * (1 - boia), dt);
    q.cabeca.passo(mix(-1.05, -0.06, em), dt);
    q.lado.passo(pende * 0.2 * em, dt);
    q.vira.passo(mix(-0.55, 0.32, em) * (1 - boia), dt);
    q.riso.passo(caiu || this.riso > 0 ? 1 : fase === 'surfa' ? 0.45 : 0.2, dt);
    q.aplica(dt);
  }
  larga(): void {
    super.larga();
    removeEventListener('keydown', this.setas);
    this.semCreme();
    this.m.traje();
    if (!this.quem) return;
    this.quem.livra();
    this.quem = null;
    this.m.capi.molhado = 0;
    for (const g of this.m.cenario.grupo.userData.mata as THREE.Object3D[]) g.visible = true;
    mar.surfa(false);
    mar.manda = null;
  }
}
