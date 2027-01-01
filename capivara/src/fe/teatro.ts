/** O que as histórias da Bíblia têm além do palquinho: céu que muda, filhotes que andam e o gesto que a criança faz em cada hora. */
import * as THREE from 'three';
import { medeHalo, solta3D, tempo } from '../festas/obra';
import { Filhote, type PetComum } from '../filhote';
import { faz, jardim } from './pecas';
import { sorte, v3, type Dedo, type Palco, type Voz } from '../palco';

export interface Conto {
  id: string; nome: string; ref: string; /** Nível da jornada que abre. */ nivel: number;
  bichos: Voz[]; pets?: PetComum[];
  /** Versículo do fim. */
  licao: [string, string];
  /** Pergunta falada por um dos bichos. A primeira resposta é a certa (na tela elas vêm misturadas). */
  pergunta: { quem: Voz; fala: string; opcoes: [foto: string, texto: string][] };
  conta(t: Teatro): Promise<void>;
}
/** O que a criança tem de fazer agora (a mãozinha mostra, e o teste também usa). */
export interface Gesto { tipo: 'toca' | 'arrasta' | 'gira' | 'segura'; de: () => THREE.Vector3; para?: () => THREE.Vector3 }
export interface Bichinho { f: Filhote; vai: THREE.Vector3 | null; vel: number; giro: number; chegou: (() => void) | null }
export const macio = (k: number) => k * k * (3 - 2 * k);
export const PIO: Record<PetComum, [string, number, number]> = { cachorrinho: ['../../bichos/auau', 0.34, 1.25], gatinho: ['../../bichos/miau', 0.42, 1.2], coelhinho: ['pop2', 0.5, 1.5], patinho: ['../../bichos/piu', 0.4, 0.8], ursinho: ['leao', 0.35, 1.7], porquinho: ['ronca', 0.5, 1.7], macaquinho: ['cuic2', 0.5, 1.3] };

const guardados = new Map<string, Promise<Filhote>>();
/** Filhotes ficam prontos para a próxima vez (`n`: o primeiro ou o segundo do par). */
export function filhote(e: PetComum, n: number): Promise<Filhote> {
  const id = e + n;
  let p = guardados.get(id);
  if (!p) { p = new Filhote(e).carregar(true); p.catch(() => guardados.delete(id)); guardados.set(id, p); }
  return p;
}

export class Teatro {
  private lacos = new Set<(dt: number) => boolean | void>();
  private meiaLuz: THREE.HemisphereLight | undefined;
  private parado = 0;
  private mostra = false;
  private mudouCeu = 0;
  gesto: Gesto | null = null;
  private faz_ = { g: null as Gesto | null, t: 0 };
  readonly bichinhos: Bichinho[] = [];
  private pecas: THREE.Object3D[] = [];
  /** O que precisa voltar ao lugar, mesmo se a criança sair no meio. */
  readonly desfaz: (() => void)[] = [];
  /** O capim florido da frente. */
  readonly canteiro: THREE.Group;

  constructor(readonly p: Palco) {
    this.meiaLuz = p.m.cena.children.find((o) => (o as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight | undefined;
    // ela só aparece quando a história chama
    p.m.capi.raiz.visible = false;
    this.canteiro = this.poe(faz(jardim), 0, 0, 1.9);
    p.jogo = (dt) => {
      tempo.value = (tempo.value + dt) % 3600;
      medeHalo(p.m.medida.a * Math.min(2, devicePixelRatio));
      for (const f of this.lacos) if (f(dt) === true) this.lacos.delete(f);
      for (const b of this.bichinhos) this.passeia(b, dt);
      if (p.soVe) this.sozinha(dt); else this.guia(dt);
    };
  }
  get som() { return this.p.m.som; }
  poe<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, giro = 0, tam = 1): T { o.position.set(x, y, z); o.rotation.y = giro; o.scale.setScalar(tam); this.p.grupo.add(o); this.pecas.push(o); return o; }

  /* ---------- tempo ---------- */
  /** Roda a cada quadro até devolver `true`. O que volta serve para parar antes. */
  cada(f: (dt: number) => boolean | void): () => void { this.lacos.add(f); return () => { this.lacos.delete(f); }; }
  /** Leva de 0 a 1 em `seg`, macio. */
  leva(seg: number, f: (k: number) => void): Promise<void> {
    let t = 0;
    this.cada((dt) => { t += dt; f(macio(Math.min(1, t / seg))); return t >= seg; });
    return this.p.ate(() => t >= seg);
  }
  /** Uma coisa pula de onde está até lá, em arco. */
  pula(o: THREE.Object3D, ate: THREE.Vector3, alto = 0.5, seg = 0.5, tam = o.scale.x): Promise<void> {
    const [de, s] = [o.position.clone(), o.scale.x];
    return this.leva(seg, (k) => { o.position.lerpVectors(de, ate, k).y += Math.sin(k * Math.PI) * alto; o.scale.setScalar(Math.max(0.001, THREE.MathUtils.lerp(s, tam, k))); });
  }
  /** Aparece crescendo, com um molejo. */
  brota(o: THREE.Object3D, tam = o.scale.x, seg = 0.45): Promise<void> { o.visible = true; return this.leva(seg, (k) => o.scale.setScalar(Math.max(0.001, tam * (k + Math.sin(k * Math.PI) * 0.22)))); }
  /** O céu muda de cor aos poucos, com a luz junto. */
  ceu(cor: number, seg = 2, sol = 2.5, tom = 0xfff1dc, ar = 0.75): Promise<void> {
    const { cena, sol: S } = this.p.m;
    const vez = ++this.mudouCeu;
    const [fundo, nevoa, L] = [cena.background as THREE.Color, cena.fog as THREE.Fog, this.meiaLuz];
    const [a, b, c, d] = [fundo.clone(), new THREE.Color(cor), S.color.clone(), new THREE.Color(tom)];
    const [i0, h0, e0, e1] = [S.intensity, L?.intensity ?? 0, cena.environmentIntensity, 0.3 * (0.35 + ar * 0.87)];
    return this.leva(seg, (k) => {
      if (vez !== this.mudouCeu) return;
      fundo.lerpColors(a, b, k); nevoa?.color.copy(fundo); S.color.lerpColors(c, d, k);
      S.intensity = THREE.MathUtils.lerp(i0, sol, k); cena.environmentIntensity = THREE.MathUtils.lerp(e0, e1, k);
      if (L) L.intensity = THREE.MathUtils.lerp(h0, ar, k);
    });
  }

  /* ---------- filhotes ---------- */
  async bichinho(e: PetComum, n: number, x: number, z: number, giro = 0, tam = 0.46): Promise<Bichinho> {
    const f = await filhote(e, n);
    this.p.grupo.add(f.raiz);
    f.raiz.visible = true; f.pose = 'pe'; f.humor = 'normal'; f.olhar.set(0, 0);
    f.raiz.position.set(x, 0, z); f.raiz.rotation.set(0, giro, 0); f.raiz.scale.setScalar(tam);
    const b: Bichinho = { f, vai: null, vel: 1.2, giro, chegou: null };
    this.bichinhos.push(b);
    return b;
  }
  vaiAte(b: Bichinho, x: number, y: number, z: number, giro = 0, vel = 1.3): Promise<void> {
    b.vai = v3(x, y, z); b.vel = vel; b.giro = giro;
    let feito = false;
    b.chegou = () => { feito = true; };
    return this.p.ate(() => feito);
  }
  private passeia(b: Bichinho, dt: number): void {
    const r = b.f.raiz;
    if (!r.visible) return;
    let [alvo, vel] = [b.giro, 0];
    if (b.vai) {
      const d = b.vai.clone().sub(r.position), falta = d.length();
      if (falta < b.vel * dt + 0.01) { r.position.copy(b.vai); b.vai = null; const f = b.chegou; b.chegou = null; f?.(); }
      else { r.position.addScaledVector(d, (b.vel * dt) / falta); alvo = Math.atan2(d.x, d.z); vel = b.vel / r.scale.x; }
    }
    r.rotation.y += Math.atan2(Math.sin(alvo - r.rotation.y), Math.cos(alvo - r.rotation.y)) * (1 - Math.exp(-dt * 9));
    b.f.atualizar(dt, vel);
  }
  pia(e: PetComum, vol = 1): void { const [s, v, t] = PIO[e]; this.som.fx(s, v * vol, t + sorte(0.08)); }

  /* ---------- o gesto da criança ---------- */
  pede(g: Gesto | null, texto?: string): void { this.gesto = g; this.parado = 1.9; this.some(); if (texto !== undefined && !this.p.soVe) this.p.dica(texto); }
  private some(): void { if (this.mostra) this.p.mao(null); this.mostra = false; }
  private guia(dt: number): void {
    if (!this.gesto || this.p.dedo.baixo) return;
    this.parado += dt;
    if (this.parado > 2.6 && !this.mostra) {
      this.mostra = true;
      const { tipo, de, para } = this.gesto;
      this.p.mao(de(), para?.());
      if (tipo === 'gira') document.querySelector('#palco .maozinha')!.className = 'maozinha fe-gira';
    } else if (this.parado > 7) { this.parado = 2.7; if (this.gesto.para || this.gesto.tipo === 'toca') { this.mostra = false; } }
  }
  /** Sessão de cinema: um dedo de mentira faz cada gesto, com calma, e a história anda. */
  private sozinha(dt: number): void {
    const g = this.gesto, f = this.faz_, d = this.p.dedo;
    if (g !== f.g) { if (d.baixo) this.p.mexe(d.x, d.y, 2); f.g = g; f.t = 0; return; }
    if (!g) return;
    f.t += dt;
    const t = f.t - 0.45;
    if (t < 0) return;
    if (!d.baixo) { if (t > 6) { f.t = 0; return; } if (t < dt * 1.5) { const a = this.p.naTela(g.de()); this.p.mexe(a.x, a.y, 0); } return; }
    if (g.tipo === 'toca') { if (t > 0.12) this.p.mexe(d.x, d.y, 2); }
    else if (g.tipo === 'segura') { if (t > 6) this.p.mexe(d.x, d.y, 2); }
    else if (g.tipo === 'gira') { const a = this.p.naTela(g.de()); this.p.mexe(a.x + Math.cos(t * 11) * 60, a.y + Math.sin(t * 11) * 60, 1); if (t > 5) this.p.mexe(d.x, d.y, 2); }
    else { const z = this.p.naTela(g.para!()), k = Math.min(1, dt * 5 + 0.02); this.p.mexe(d.x + (z.x - d.x) * k, d.y + (z.y - d.y) * k, 1); if (t > 1.6 && d.baixo) this.p.mexe(d.x, d.y, 2); }
  }
  private mexeu(): void { this.parado = 0; this.some(); }
  private solta(): void { this.p.aoPegar = this.p.aoMover = this.p.aoSoltar = null; this.gesto = null; this.some(); }
  /** Qual dos pontos está debaixo do dedo. */
  sob(pts: { p: THREE.Vector3; r: number }[]): number {
    let [melhor, i0] = [9, -1];
    pts.forEach(({ p, r }, i) => { const d = this.p.dedo.raio.distanceToPoint(p); if (d < r && d / r < melhor) { melhor = d / r; i0 = i; } });
    return i0;
  }
  /** Espera um toque numa das coisas e diz qual foi. `mostra`: para onde a mãozinha aponta. */
  async toca(alvos: () => { p: THREE.Vector3; r: number }[], mostra = 0, texto?: string): Promise<number> {
    let qual = -1;
    this.pede({ tipo: 'toca', de: () => alvos()[mostra]?.p ?? v3() }, texto);
    this.p.aoPegar = () => { this.mexeu(); const i = this.sob(alvos()); if (i >= 0) qual = i; else this.som.toque(); };
    await this.p.ate(() => qual >= 0);
    this.solta();
    return qual;
  }
  /**
   * Arrasta uma das coisas até o alvo (tocar nela sem arrastar também serve: ela vai sozinha).
   * Devolve qual foi. As coisas andam num plano de frente, em `z`.
   */
  async arrasta(itens: () => THREE.Object3D[], ate: () => THREE.Vector3, perto: number, z: number, texto?: string, raio = 0.34): Promise<number> {
    let [pego, qual, andou] = [-1, -1, 0];
    const casa: THREE.Vector3[] = [];
    this.pede({ tipo: 'arrasta', de: () => itens()[0]?.getWorldPosition(v3()) ?? v3(), para: ate }, texto);
    this.p.aoPegar = () => {
      this.mexeu(); andou = 0;
      pego = this.sob(itens().map((o) => ({ p: o.getWorldPosition(v3()), r: raio })));
      if (pego >= 0) { casa[pego] = itens()[pego].position.clone(); this.som.cuic(); }
    };
    this.p.aoMover = (d: Dedo) => {
      if (pego < 0 || !d.baixo) return;
      andou += Math.abs(d.dx) + Math.abs(d.dy);
      const o = itens()[pego], q = this.p.naFrente(z);
      o.position.lerp(q, 0.75);
      if (this.p.dedo.raio.distanceToPoint(ate()) < perto) qual = pego;
    };
    this.p.aoSoltar = () => {
      if (pego < 0 || qual >= 0) return;
      if (andou < 14) qual = pego; // só tocou
      else { const [o, c] = [itens()[pego], casa[pego]]; if (c) void this.pula(o, c, 0.1, 0.25).catch(() => 0); }
      pego = -1;
    };
    await this.p.ate(() => qual >= 0);
    this.solta();
    return qual;
  }
  /** A criança passa o dedo; `f` recebe quanto andou (1 = a largura da tela) e diz quando chega. */
  async esfrega(g: Gesto, f: (quanto: number, d: Dedo) => boolean, texto?: string): Promise<void> {
    let fim = false;
    this.pede(g, texto);
    this.p.aoPegar = () => { this.mexeu(); this.som.toque(); };
    this.p.aoMover = (d) => { if (d.baixo && !fim) fim = f(Math.hypot(d.dx, d.dy) / this.p.m.medida.l, d); };
    await this.p.ate(() => fim);
    this.solta();
  }
  /** Dedo parado na tela por `seg`; `f` recebe de 0 a 1. */
  async segura(ponto: () => THREE.Vector3, seg: number, f: (k: number) => void, texto?: string): Promise<void> {
    let k = 0;
    this.pede({ tipo: 'segura', de: ponto }, texto);
    this.p.aoPegar = () => { this.mexeu(); this.som.toque(); };
    const para = this.cada((dt) => { k = Math.min(1, Math.max(0, k + (this.p.dedo.baixo ? dt / seg : -dt * 0.12))); f(k); });
    await this.p.ate(() => k >= 1);
    para();
    this.solta();
  }
  /** Desmonta: as peças feitas para esta história saem também da memória do desenho. */
  fecha(): void { for (const f of this.desfaz) f(); this.p.m.capi.raiz.visible = true; for (const o of this.pecas) solta3D(o); for (const b of this.bichinhos) b.f.raiz.removeFromParent(); this.lacos.clear(); this.p.cenario.g.position.y = 0; }
}
