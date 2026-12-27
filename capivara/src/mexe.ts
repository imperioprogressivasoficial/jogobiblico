import { saco } from './variar';
import * as THREE from 'three';
import { CaixaRedonda as RoundedBoxGeometry } from './leve/caixa';
import type { Capivara } from './capivara';
import { modelo, sombreia, type Lugar } from './cenarios';
import { Laguinho } from './laguinho';
import type { Som } from './som';

type Gota = 'espuma' | 'bolha' | 'agua' | 'coracao' | 'migalha' | 'brilho';
/** O que o fundo precisa do jogo. */
export interface Palco {
  capi: Capivara;
  som: Som;
  cena: THREE.Scene;
  menino(): boolean;
  fala(id: string): unknown;
  aviso(t: string): void;
  solta(tipo: Gota, p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  alegra(q: number): void;
  /** Uma vez por dia; devolve se valeu. */
  ganhaComida(id: string, motivo: string): boolean;
  premia(motivo: string): void;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void;
  enquadra(seg: number): void;
  dorme(): void;
  /** Bebeu no laguinho. Devolve falso se estiver sem sede. */
  temSede(): boolean;
  bebeu(): void;
  escova(): void;
}
interface Coisa { o: THREE.Object3D; acao: () => unknown; caixa: THREE.Box3; tocada: boolean }
interface Passo { t: number; dur: number; f: (k: number, t: number) => void; fim: () => void }

/** Aparelho pedindo menos movimento: ela roda devagar. */
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sorte = (a: number) => (Math.random() - 0.5) * a;
export const suave = (x: number) => { const k = THREE.MathUtils.clamp(x, 0, 1); return k * k * (3 - 2 * k); };
/** Passa um pouquinho do ponto e volta, como mola. */
export const mola = (x: number) => { const k = THREE.MathUtils.clamp(x, 0, 1); return 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };
/** Sai devagar do lugar, passa um tiquinho do ponto e assenta: para o corpo e para o que tem peso. */
export const embalo = (x: number) => { const k = THREE.MathUtils.clamp(x, 0, 1); return suave(k) + Math.sin(k * Math.PI) * k * k * 0.2; };
const mat = (color: number, roughness = 0.6, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const caixinha = (l: number, a: number, p: number, m: THREE.Material, r = 0.03) => { const o = new THREE.Mesh(new RoundedBoxGeometry(l, a, p, 3, r), m); o.castShadow = o.receiveShadow = true; return o; };

/** O fundo vivo: tudo o que está no cômodo responde ao toque. */
export class Mexe {
  /** Está numa cena de perto (escovando, na geladeira): o resto do jogo espera. */
  ocupado = false;
  /** 0..1: ela está andando agora. */
  andando = 0;
  readonly lago = new Laguinho();
  private coisas = new Map<Lugar, Coisa[]>();
  private passos: Passo[] = [];
  /** Quando acabou a última fase: a seguinte começa dali, sem o corpo parar um quadro entre as duas. */
  private tempo = 0;
  private acabou = -1;
  /** O quadro em que ela acabou já passou: o que começa agora veio de um toque, e começa do zero. */
  private virou = false;
  private vez = 0;
  /** O que foi solto no cômodo no meio de uma brincadeira: some se ela trocar de lugar. */
  private soltos: THREE.Object3D[] = [];
  private lugar: Lugar = 'cozinha';
  private dica = 5;
  private raio = new THREE.Raycaster();
  private porta = new THREE.Group();
  private recheio = new THREE.Group();
  private pao = caixinha(0.17, 0.2, 0.05, mat(0xd99a55, 0.9), 0.03);
  private passaro = passaro();
  private livro = livro();
  private luz = new THREE.PointLight(0xffd08a, 0, 7, 1.6);
  private acesa = false;
  /** Dormindo: o abajur fica de luzinha. */
  noite = false;
  /** Cochilinho no chão, depois da tontura. */
  cochila = false;
  /** Tonta de tanto rodar: os olhinhos dão voltas. */
  zonza = false;
  /** Rodando com o empurrão do dedo. */
  girando = false;
  private pir = { a: 0, v: 0, g: 0, n: 0, fim: -9, dedo: null as number | null };
  private fogo: THREE.Mesh[] = [];

  constructor(private c: Record<Lugar, { grupo: THREE.Group }>, private p: Palco) {
    const { som } = p;
    // geladeira com porta e prateleiras de verdade
    const branca = mat(0xdfe6ea, 0.45);
    const folha = caixinha(1.5, 2.02, 0.1, branca, 0.05);
    folha.position.set(0.75, 1.12, 0.05);
    const puxador = caixinha(0.07, 0.62, 0.08, mat(0x9fabb4, 0.3, { metalness: 0.5 }), 0.03);
    puxador.position.set(1.34, 1.55, 0.14);
    this.porta.add(folha, puxador);
    this.porta.name = branca.name = 'geladeira';
    this.porta.position.set(-2.7, 0, -1.5);
    const dentro = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.94), new THREE.MeshBasicMaterial({ color: 0xf4fbff }));
    dentro.position.set(-1.95, 1.12, -1.49);
    this.recheio.add(dentro);
    [0.42, 1.0, 1.58].forEach((y, i) => {
      const prat = caixinha(1.4, 0.04, 0.24, mat(0xbfe0ee, 0.2), 0.015);
      prat.position.set(-1.95, y, -1.42);
      this.recheio.add(prat);
      [['c_melancia', 'c_cenoura', 'c_maca'], ['c_laranja', 'c_banana', 'c_laranja'], ['c_alface', 'c_maca', 'c_bolinho']][i].forEach((n, k) => this.recheio.add(modelo(n, 0.32, -2.36 + k * 0.42, y + 0.02, -1.38, k)));
    });
    this.recheio.visible = false;
    c.cozinha.grupo.add(this.porta, this.recheio, this.pao, this.passaro);
    this.pao.position.set(-0.95, 1.55, -1.9);
    this.pao.rotation.y = 0.2;
    this.passaro.visible = false;
    for (const [x, z] of [[1.68, -1.62], [2.28, -1.62], [1.68, -2.2], [2.28, -2.2]]) {
      const f = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 24), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.85 }));
      f.rotation.x = Math.PI / 2;
      f.position.set(x, 1.47, z);
      f.visible = false;
      this.fogo.push(f);
      c.cozinha.grupo.add(f);
    }
    this.luz.position.set(0.1, 1.45, -1.95);
    this.livro.visible = false;
    c.quarto.grupo.add(this.luz, this.livro);
    c.quintal.grupo.add(this.lago.grupo);

    this.junta('cozinha', 'kitchenfridge', () => this.geladeira(), [this.porta]);
    this.junta('cozinha', 'kitchenstove', () => this.fogao());
    this.junta('cozinha', 'kitchensink', (o) => this.torneira(o, 1.55));
    this.junta('cozinha', 'toaster', (o) => this.torradeira(o));
    this.junta('cozinha', 'kitchencabinetupperdouble', (o) => { this.balanca(o, 0.02); som.fx('cesta', 0.5, 1.3); });
    this.junta('cozinha', 'c_laranja', (o) => this.quica(o));
    this.junta('cozinha', 'c_maca', (o) => this.quica(o));
    this.junta('banho', 'washer', (o) => this.lavadora(o));
    this.junta('banho', 'bathroommirror', () => this.espelho());
    this.junta('banho', 'bathroomsink', () => p.escova());
    this.junta('quarto', 'lamproundtable', () => this.abajur());
    this.junta('quarto', 'bear', (o) => this.urso(o));
    this.junta('quarto', 'books', () => this.leitura());
    this.junta('quarto', 'bookcaseopen', (o) => { this.balanca(o, 0.015); som.toque(); });
    this.junta('quarto', 'bedsingle', () => p.dorme());
    for (const l of ['cozinha', 'banho', 'quarto'] as Lugar[]) {
      for (const n of ['plantsmall1', 'plantsmall2', 'plantsmall3', 'pottedplant']) this.junta(l, n, (o) => this.planta(o));
      const v = c[l].grupo.getObjectByName('vidro');
      if (v) this.poe(l, v, () => (l === 'quarto' ? this.estrelaCadente(v) : this.visita(v, l)));
    }
    for (const o of c.quintal.grupo.children) {
      const n = o.children[0]?.name ?? '';
      if (/tree|twisted|pine/.test(n) && o.position.z > -12) this.poe('quintal', o, () => this.arvore(o));
      else if (/bush/.test(n) && o.position.z > -6) this.poe('quintal', o, () => this.arbusto(o));
    }
    this.poe('quintal', this.lago.grupo, () => (p.temSede() ? this.bebe() : this.pesca()));
  }

  /* ---------- toque ---------- */
  private junta(l: Lugar, nome: string, acao: (o: THREE.Object3D) => unknown, mais: THREE.Object3D[] = []): void {
    for (const o of this.c[l].grupo.children) if (o.children[0]?.name === nome) { this.poe(l, o, () => acao(o)); for (const m of mais) this.poe(l, m, () => acao(o)); }
  }
  private poe(l: Lugar, o: THREE.Object3D, acao: () => unknown): void {
    if (!this.coisas.has(l)) this.coisas.set(l, []);
    o.updateWorldMatrix(true, true);
    this.coisas.get(l)!.push({ o, acao, caixa: new THREE.Box3().setFromObject(o).expandByScalar(0.07), tocada: false });
    o.userData.casa = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() };
  }
  /** A criança tocou no fundo: acha a coisa mais perto do dedo. */
  toca(raio: THREE.Ray): boolean {
    if (this.ocupado) return true;
    const p = V();
    const m = (this.coisas.get(this.lugar) ?? [])
      .map((c) => ({ c, d: raio.intersectBox(c.caixa, p) ? p.distanceTo(raio.origin) + c.caixa.getSize(V()).length() * 0.12 : Infinity }))
      .filter((x) => x.d < Infinity).sort((a, b) => a.d - b.d);
    if (!m.length) return false;
    // árvore tem muito vazio em volta: confere se pegou mesmo nela
    this.raio.ray.copy(raio);
    const certo = m.find((x) => this.raio.intersectObject(x.c.o, true).length) ?? m[0];
    if (certo.c.o.userData.mexendo) return true;
    certo.c.tocada = true;
    this.p.alegra(1);
    certo.c.acao();
    return true;
  }
  /** Mudou de cômodo: para tudo e põe cada coisa no lugar. */
  chega(l: Lugar): void {
    this.vez++;
    this.lugar = l;
    this.ocupado = this.cochila = this.zonza = false;
    if (this.girando || this.pir.a) this.p.capi.raiz.rotation.set(0, 0, 0);
    this.girando = false;
    Object.assign(this.pir, { a: 0, v: 0, g: 0, n: 0, dedo: null });
    this.andando = 0;
    this.dica = 6;
    const ps = this.passos;
    this.passos = [];
    ps.forEach((s) => s.fim());
    this.soltos.forEach((o) => o.removeFromParent());
    this.soltos = [];
    document.body.classList.remove('bebendo');
    for (const cs of this.coisas.values()) for (const { o } of cs) { const c = o.userData.casa; o.position.copy(c.p); o.rotation.copy(c.r); o.scale.copy(c.s); o.userData.mexendo = false; }
    this.recheio.visible = this.passaro.visible = this.livro.visible = false;
    this.fogo.forEach((f) => { f.visible = false; });
  }
  passo(dt: number): void {
    this.tempo += dt;
    if (this.virou) { this.virou = false; this.acabou = -1; }
    for (const s of this.passos.slice()) {
      if (s.t + dt >= s.dur) { this.acabou = this.tempo - (s.t + dt - s.dur); queueMicrotask(() => { this.virou = true; }); }
      s.t = Math.min(s.dur, s.t + dt);
      s.f(s.t / s.dur, s.t);
      if (s.t >= s.dur) { const i = this.passos.indexOf(s); if (i >= 0) { this.passos.splice(i, 1); s.fim(); } }
    }
    this.luz.intensity += ((this.acesa ? 5.5 : this.noite ? 3.2 : 0) - this.luz.intensity) * (1 - Math.exp(-dt * 9));
    if (this.girando || this.pir.a || this.pir.dedo !== null) this.roda(dt);
    this.lago.passo(dt, this.p, this.lugar === 'quintal');
    // de vez em quando uma coisa que ainda não foi tocada pisca, para a criança descobrir
    this.dica -= dt;
    if (this.dica <= 0 && !this.ocupado) {
      this.dica = 5 + Math.random() * 3;
      const l = (this.coisas.get(this.lugar) ?? []).filter((c) => !c.tocada && c.caixa.min.z > -5);
      const c = l[Math.floor(Math.random() * l.length)];
      if (c) for (let i = 0; i < 4; i++) this.p.solta('brilho', V(THREE.MathUtils.lerp(c.caixa.min.x, c.caixa.max.x, Math.random()), THREE.MathUtils.lerp(c.caixa.min.y, c.caixa.max.y, 0.4 + Math.random() * 0.6), c.caixa.max.z + 0.05), 0.035 + Math.random() * 0.025, V(sorte(0.2), 0.35, 0.1), 0.9);
    }
  }
  /** Faz algo por um tempo, de 0 a 1. Se trocar de cômodo, a sequência que esperava não continua. */
  faz(dur: number, f: (k: number, t: number) => void = () => 0): Promise<void> {
    const vez = this.vez;
    const sobra = this.acabou < 0 || this.tempo - this.acabou > 0.16 ? 0 : this.tempo - this.acabou;
    return new Promise((ok) => this.passos.push({ t: Math.min(sobra, dur * 0.5), dur, f, fim: () => { if (vez === this.vez) ok(); } }));
  }
  private async sozinho(o: THREE.Object3D, f: () => Promise<unknown>): Promise<void> {
    if (o.userData.mexendo) return;
    o.userData.mexendo = true;
    await f();
    o.userData.mexendo = false;
  }
  private solta(tipo: Gota, p: THREE.Vector3, n: number, tam = 0.04, sobe = 0.8, vida = 0.9, peso = 0, abre = 0.5): void {
    for (let i = 0; i < n; i++) this.p.solta(tipo, p.clone().add(V(sorte(0.2), sorte(0.1), sorte(0.1))), tam * (0.7 + Math.random() * 0.6), V(sorte(abre), sobe * (0.7 + Math.random() * 0.6), sorte(abre * 0.6)), vida, peso);
  }

  /* ---------- jeitos de mexer ---------- */
  /** Inclina para um lado e para o outro, cada vez menos. */
  balanca(o: THREE.Object3D, quanto = 0.05, dur = 1.1): Promise<void> {
    const c = o.userData.casa;
    return this.sozinho(o, () => this.faz(dur, (k, t) => {
      const q = Math.sin(t * 9) * quanto * (1 - k) ** 2;
      o.rotation.z = c.r.z + q;
      const s = Math.sin(t * 9 + 1.2) * quanto * 0.35 * (1 - k) ** 2;
      o.scale.set(c.s.x * (1 - s), c.s.y * (1 + s), c.s.z * (1 - s));
      if (k >= 1) { o.rotation.copy(c.r); o.scale.copy(c.s); }
    }));
  }
  /** Agacha, pula e quica ao cair. */
  quica(o: THREE.Object3D, alto = 0.5): Promise<void> {
    const c = o.userData.casa;
    this.p.som.pulo();
    return this.sozinho(o, () => this.faz(1.15, (k) => {
      const [q, h] = k < 0.14 ? [0, 0] : k < 0.66 ? [(k - 0.14) / 0.52, alto] : k < 0.88 ? [(k - 0.66) / 0.22, alto * 0.2] : [(k - 0.88) / 0.12, alto * 0.04];
      o.position.y = c.p.y + 4 * q * (1 - q) * h;
      const am = k < 0.14 ? Math.sin((k / 0.14) * Math.PI) * 0.2 : 0.16 * Math.exp(-(((k - 0.68) / 0.04) ** 2));
      o.scale.set(c.s.x * (1 + am * 0.6), c.s.y * (1 - am), c.s.z * (1 + am * 0.6));
      o.rotation.y = c.r.y + suave((k - 0.14) / 0.6) * Math.PI * 2;
      if (k >= 1) { o.position.copy(c.p); o.scale.copy(c.s); o.rotation.copy(c.r); }
    }));
  }
  private planta(o: THREE.Object3D): void {
    this.p.som.fx('folha1', 0.45, 0.9 + Math.random() * 0.3);
    void this.balanca(o, 0.11, 1.3);
  }

  /* ---------- cozinha ---------- */
  private async geladeira(): Promise<void> {
    const { som, p } = { som: this.p.som, p: this.p };
    this.ocupado = true;
    p.olha(V(-1.0, 1.85, 3.0), V(-1.9, 1.3, -1.5), 0.75);
    await this.faz(0.55);
    this.recheio.visible = true;
    som.fx('sopro', 0.35, 0.8);
    await this.faz(0.8, (k) => { this.porta.rotation.y = -embalo(k) * 1.95; });
    this.solta('brilho', V(-1.95, 1.2, -1.2), 8, 0.05);
    som.brilho();
    p.capi.agir('palmas');
    const ganhou = p.ganhaComida('maca', 'geladeira');
    void p.fala(ganhou ? 'geladeira' : 'cozinha');
    if (ganhou) {
      const f = modelo('c_maca', 0.32, -1.52, 0.44, -1.38);
      this.c.cozinha.grupo.add(f); this.soltos.push(f);
      const de = f.position.clone();
      await this.faz(0.9, (k) => { const q = suave(k); f.position.set(de.x + q * 0.35, de.y + q * 0.5 + Math.sin(k * Math.PI) * 0.7, de.z + q * 2.2); f.rotation.y = k * 6; f.scale.setScalar(0.32 * (1 + Math.sin(k * Math.PI) * 0.3) * (k > 0.85 ? (1 - k) / 0.15 : 1)); }).finally(() => 0);
      f.removeFromParent();
      som.fx('cesta', 0.6);
      p.aviso('Maçã guardada para comer!');
    }
    await this.faz(1.7);
    await this.faz(0.55, (k) => { this.porta.rotation.y = -(1 - suave(k)) * 1.95; });
    som.toque();
    this.recheio.visible = false;
    this.ocupado = false;
    p.enquadra(0.7);
  }
  private fogao(): void {
    if (this.fogo[0].visible) return;
    this.p.som.fx('sopro', 0.4, 1.5);
    void this.p.fala('fogao');
    this.fogo.forEach((f) => { f.visible = true; });
    void this.faz(3, (k, t) => {
      this.fogo.forEach((f, i) => f.scale.setScalar(Math.min(1, t * 5, (1 - k) * 8) * (1 + Math.sin(t * 13 + i * 2) * 0.05)));
      if (Math.random() < 0.09) this.solta('espuma', V(1.98 + sorte(0.6), 1.6, -1.9), 1, 0.05, 0.55, 1.3, -0.1, 0.15);
      if (k >= 1) this.fogo.forEach((f) => { f.visible = false; });
    });
  }
  private torneira(o: THREE.Object3D, alto: number): void {
    const { som } = this.p;
    void this.sozinho(o, () => {
      som.agua();
      let prox = 0;
      return this.faz(1.8, (_, t) => {
        if (t < prox) return;
        prox = t + 0.05;
        const b = V(o.position.x + 0.03, alto, o.position.z + 0.12);
        this.solta('agua', b, 1, 0.03, -0.2, 0.35, 3, 0.1);
        if (Math.random() < 0.35) { this.solta('bolha', b.clone().add(V(0, 0.05, 0.2)), 1, 0.06, 0.55, 1.6, -0.1, 0.5); if (Math.random() < 0.4) som.bolha(); }
      });
    });
  }
  private torradeira(o: THREE.Object3D): void {
    const { som } = this.p;
    void this.balanca(o, 0.06, 0.9);
    som.toing();
    const y = 1.55;
    void this.faz(1.35, (k) => {
      this.pao.position.y = y + 4 * k * (1 - k) * 0.95;
      this.pao.rotation.z = suave(k * 1.02) * Math.PI * 2;
      if (k >= 1) { this.pao.rotation.z = 0; som.toque(); }
    });
    this.solta('migalha', V(-0.95, 1.85, -1.85), 6, 0.018, 1.2, 0.8, 4);
  }
  /** Um passarinho pousa na janela, canta e vai embora. */
  private visita(v: THREE.Object3D, l: Lugar): void {
    const b = this.passaro;
    if (b.visible) return;
    this.c[l].grupo.add(b);
    b.visible = true;
    const pouso = V(v.position.x + 0.2, v.position.y - 0.56, -2.42);
    const asas = b.userData.asas as THREE.Object3D[];
    const voa = (t: number, q: number) => asas.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (q * (0.5 + Math.sin(t * 34) * 0.9) - (1 - q) * 1.15); });
    void (async () => {
      this.p.som.vento(0.5);
      b.rotation.y = -1.1;
      await this.faz(1.1, (k, t) => { const q = 1 - (1 - k) ** 2; b.position.set(pouso.x + (1 - q) * 2.6, pouso.y + (1 - q) * 0.9 + Math.sin(k * Math.PI) * 0.25, pouso.z + (1 - q) * 0.7); voa(t, 1 - suave((k - 0.8) / 0.2)); b.rotation.y = -1.1 + suave((k - 0.6) / 0.4) * 1.25; });
      for (let i = 0; i < 2; i++) { this.p.som.passarinho(); await this.faz(0.85, (k, t) => { b.position.y = pouso.y + Math.abs(Math.sin(t * 7.4)) * 0.05 * (1 - k); b.rotation.z = Math.sin(t * 8) * 0.13 * (1 - k); }); }
      if (!this.p.capi.ocupada) void this.p.fala('passarinho');
      await this.faz(0.7);
      await this.faz(0.9, (k, t) => { const q = k * k; b.position.set(pouso.x - q * 3, pouso.y + q * 1.4, pouso.z + q * 0.4); b.rotation.y = 0.15 - suave(k * 3) * 1.4; voa(t, 1); });
      b.visible = false;
    })();
  }

  /* ---------- banheiro ---------- */
  private lavadora(o: THREE.Object3D): void {
    const { som } = this.p;
    const c = o.userData.casa;
    void this.sozinho(o, () => {
      som.fx('bolhas', 0.5);
      let prox = 0;
      return this.faz(3, (k, t) => {
        // balança de lado, macio, como máquina cheia
        const q = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * suave((1 - k) * 3);
        o.rotation.z = c.r.z + Math.sin(t * 7) * 0.022 * q;
        o.position.y = c.p.y + Math.abs(Math.sin(t * 7)) * 0.03 * q;
        if (t > prox) { prox = t + 0.13; this.solta('bolha', V(-2 + sorte(0.7), 1.6, -1.35), 1, 0.08, 0.7, 2.2, -0.12, 0.5); }
        if (k >= 1) { o.rotation.copy(c.r); o.position.copy(c.p); }
      });
    });
  }
  private espelho(): void {
    this.p.som.brilho();
    this.solta('brilho', V(2, 2.9, -2.2), 9, 0.05, 0.4, 1);
    this.p.capi.agir('gira');
    void this.p.fala('espelho');
  }

  /* ---------- quarto ---------- */
  private abajur(): void {
    this.acesa = !this.acesa;
    this.p.som.toque();
    if (this.acesa) { this.solta('brilho', V(0.1, 1.5, -1.8), 5, 0.04, 0.4); void this.p.fala('luz'); }
  }
  private urso(o: THREE.Object3D): void {
    this.p.som.cuic();
    void this.quica(o, 0.7);
    this.solta('coracao', V(-1.6, 2.4, -1.7), 4, 0.07, 0.8, 1.3);
    if (!this.p.capi.ocupada) void this.p.fala('ursinho');
  }
  /** O livro voa até perto, abre e ela conta uma frase boa. */
  private leitura(): void {
    const l = this.livro;
    if (l.visible) return;
    l.visible = true;
    const [a, b] = l.userData.capas as THREE.Object3D[];
    const de = V(-1.75, 1.1, -2.0);
    const ate = V(-0.98, 1.75, 0.55);
    this.p.som.fx('folha2', 0.4, 0.8);
    void (async () => {
      const vai = (q: number, abre: number) => { l.position.lerpVectors(de, ate, q); l.position.y += Math.sin(q * Math.PI) * 0.3; l.scale.setScalar(0.45 + q * 0.55); l.rotation.set(-0.15 * q, 0.35 * q, 0); a.rotation.y = -1.5 * (1 - abre) + 0.22 * abre; b.rotation.y = 1.5 * (1 - abre) - 0.22 * abre; };
      await this.faz(0.8, (k) => vai(suave(k), suave((k - 0.55) / 0.45)));
      this.p.som.brilho();
      this.solta('brilho', ate, 9, 0.04, 0.6, 1.1);
      this.p.premia('leu');
      void this.p.fala(saco('livro', ['livro1', 'livro2', 'livro3']));
      await this.faz(3.6, (_, t) => { l.position.y = ate.y + Math.sin(t * 2) * 0.03; });
      await this.faz(0.7, (k) => vai(1 - suave(k), 1 - suave(k * 2)));
      l.visible = false;
    })();
  }
  private estrelaCadente(v: THREE.Object3D): void {
    this.p.som.fx('estrelas', 0.45);
    void this.faz(0.9, (k) => { for (let i = 0; i < 2; i++) this.p.solta('brilho', V(v.position.x + 0.62 - k * 1.2, v.position.y + 0.5 - k * 0.75, -2.55), 0.035, V(sorte(0.1), 0.05, 0.05), 0.5); });
    if (!this.p.capi.ocupada) void this.p.fala('estrela');
  }

  /* ---------- quintal ---------- */
  private arvore(o: THREE.Object3D): void {
    const { som } = this.p;
    som.mato();
    void this.balanca(o, 0.07, 1.6);
    const topo = o.position.clone().setY(2.6);
    // a laranja cai, quica na grama e rola para perto
    const f = modelo('c_laranja', 0.3, topo.x * 0.8, topo.y, Math.max(-3.2, o.position.z + 1.4));
    this.c.quintal.grupo.add(f); this.soltos.push(f);
    const de = f.position.clone();
    const ate = V(Math.sign(de.x || 1) * 0.95, 0, 0.75);
    void (async () => {
      await this.faz(0.45);
      let bateu = 0;
      await this.faz(1.7, (k) => {
        const [q, h] = k < 0.4 ? [k / 0.4, 0] : k < 0.72 ? [(k - 0.4) / 0.32, 0.55] : [(k - 0.72) / 0.28, 0.14];
        const y = k < 0.4 ? de.y * (1 - q * q) : 4 * q * (1 - q) * h;
        const anda = suave((k - 0.38) / 0.62);
        f.position.set(THREE.MathUtils.lerp(de.x, ate.x, anda), y, THREE.MathUtils.lerp(de.z, ate.z, anda));
        f.rotation.set(anda * 9, 0, -Math.sign(de.x || 1) * anda * 3);
        const n = k > 0.72 ? 2 : k > 0.4 ? 1 : 0;
        if (n > bateu) { bateu = n; som.fx('mato2', 0.4 / n, 1.2); }
      });
      const ganhou = this.p.ganhaComida('laranja', 'arvore');
      this.p.alegra(2);
      if (ganhou) { this.p.aviso('Laranja guardada para comer!'); void this.p.fala('arvore'); }
      await this.faz(0.8);
      som.toing();
      await this.faz(0.35, (k) => { f.position.y = Math.sin(k * Math.PI) * 0.4; f.scale.setScalar(0.3 * (1 - k * k)); });
      f.removeFromParent();
    })();
  }
  /** Do arbusto saem borboletas. */
  private arbusto(o: THREE.Object3D): void {
    this.p.som.mato();
    void this.balanca(o, 0.12, 1.2);
    for (let i = 0; i < 3; i++) {
      const b = borboleta([0xffb13d, 0xff7fa6, 0x74b9ff][i]);
      this.c.quintal.grupo.add(b); this.soltos.push(b);
      const [f, asas] = [Math.random() * 6, b.userData.asas as THREE.Object3D[]];
      const de = o.position.clone().setY(0.6);
      const lado = -Math.sign(de.x || 1);
      void this.faz(3.6 + i * 0.4, (k, t) => {
        b.position.set(de.x + lado * k * (1.6 + i * 0.7) + Math.sin(t * 2.3 + f) * 0.25, de.y + k * (1.9 + i * 0.35) + Math.sin(t * 5 + f) * 0.12, de.z + k * 1.6);
        b.rotation.set(-0.5, lado * 0.8 + Math.sin(t * 2 + f) * 0.5, 0);
        asas.forEach((a, n) => { a.rotation.y = (n ? -1 : 1) * (0.25 + Math.abs(Math.sin(t * 15 + f)) * 1.05); });
        b.scale.setScalar(Math.min(1, k * 8, (1 - k) * 8));
        if (k >= 1) b.removeFromParent();
      });
    }
    if (!this.p.capi.ocupada) void this.p.fala('borboleta');
  }
  /** Vai até a beira do laguinho, debruça e bebe aos goles, como capivara de verdade. */
  async bebe(): Promise<void> {
    if (this.ocupado) return;
    if (!this.p.temSede()) { void this.p.fala('semsede'); this.lago.pula(this.p); return; }
    this.ocupado = true;
    document.body.classList.add('bebendo');
    const { capi, som } = this.p;
    const [r, s] = [capi.raiz, capi.tamanho];
    const deita = 1.29;
    const z = 1.6 - 1.42 * s;
    this.p.olha(V(0.75, 0.55 + 0.35 * s, 4.6 + 0.9 * s), V(0.04, 0.3 + 0.2 * s, 1.3), 0.9);
    await this.faz(0.75, (k, t) => { r.position.z = z * suave(k); this.andando = Math.min(1, t * 6, (1 - k) * 6); });
    this.andando = 0;
    capi.agir('bebe');
    await this.faz(0.7, (k) => { r.rotation.x = deita * suave(k); r.position.y = 0.05 * s * suave(k); });
    let prox = 0.05;
    await this.faz(2.7, (_, t) => {
      if (t < prox) return;
      prox += 0.62;
      const b = capi.pontoBoca(V());
      this.lago.gole(this.p, b.z - this.lago.grupo.position.z);
      som.fx('engole', 0.55, 1.15 + Math.random() * 0.15);
      som.fx(`agua${1 + Math.floor(Math.random() * 3)}`, 0.16, 1.5);
    });
    await this.faz(0.6, (k) => { r.rotation.x = deita * (1 - suave(k)); r.position.y = 0.05 * s * (1 - suave(k)); });
    r.rotation.x = r.position.y = 0;
    // balança a cabeça, respinga e agradece
    const b = capi.pontoBoca(V());
    for (let i = 0; i < 8; i++) this.p.solta('agua', b.clone(), 0.014 + Math.random() * 0.012, V(sorte(1.8), 0.6 + Math.random() * 0.5, 0.4), 0.6, 5);
    this.p.bebeu();
    document.body.classList.remove('bebendo');
    this.p.enquadra(0.9);
    await this.faz(0.7, (k, t) => { r.position.z = z * (1 - suave(k)); this.andando = Math.min(1, t * 6, (1 - k) * 6); });
    this.andando = 0;
    r.position.z = 0;
    this.ocupado = false;
    this.lago.pula(this.p);
  }
  private pesca(): void {
    this.lago.pula(this.p);
    this.p.capi.agir('palmas');
    if (!this.p.capi.ocupada) void this.p.fala('peixinho');
  }

  /* ---------- ela ---------- */
  /** O dedo leva ela para o lado (em radianos); nulo solta. */
  leva(a: number | null): void { this.pir.dedo = this.ocupado ? null : a; }
  /** Um empurrão: roda tantas voltas (s = 1 para a direita). Somou três, fica tonta. */
  rodopia(n: number, s: number): void {
    if (this.ocupado && !this.girando) return;
    const p = this.pir, V2 = Math.PI * 2;
    if (!this.girando) { if (this.tempo - p.fim > 4) p.n = 0; if (!p.n) { this.p.som.cala(); void this.p.fala('rodopio'); } this.p.capi.agir('comemora'); }
    this.girando = this.ocupado = true;
    p.dedo = null;
    p.n += n;
    // soma às voltas que faltam, sem passar de quatro, e sempre para de frente
    const [de, ate] = [Math.round(p.g / V2) + s * n, Math.trunc(p.a / V2) + s * 4];
    p.g = (Math.sign(p.g - p.a) === -s ? Math.round(p.a / V2) + s * n : s > 0 ? Math.min(de, ate) : Math.max(de, ate)) * V2;
    this.p.som.fx('sopro', 0.3, 1.1 + n * 0.15);
  }
  private roda(dt: number): void {
    const p = this.pir, r = this.p.capi.raiz;
    if (this.ocupado && !this.girando) { p.a = p.v = p.g = 0; p.dedo = null; return; }
    if (p.dedo !== null) { p.a += (p.dedo - p.a) * (1 - Math.exp(-dt * 16)); p.v = 0; r.rotation.y = p.a; return; }
    const volta = Math.floor(p.a / Math.PI), partes = Math.ceil(dt / 0.017), h = dt / partes; // em pedacinhos: roda igual num celular que engasga
    for (let i = 0; i < partes; i++) {
      const falta = p.g - p.a;
      p.v += (Math.sign(falta) * Math.min(CALMO ? 5 : 13, Math.abs(falta) * 3.2) - p.v) * (1 - Math.exp(-h * 14));
      p.a += p.v * h;
    }
    r.rotation.y = p.a;
    if (!this.girando) { if (Math.abs(p.a) < 0.004) p.a = p.v = r.rotation.y = 0; return; }
    // embalada: balança como pião
    const q = Math.min(1, Math.abs(p.v) / 9);
    r.rotation.x = Math.sin(this.tempo * 5.2) * 0.05 * q;
    if (Math.floor(p.a / Math.PI) !== volta && q > 0.5) this.p.som.fx('sopro', 0.1 * q, 1.5);
    const tonta = p.n >= 3, resto = p.a - p.g;
    if (Math.abs(p.g - p.a) > (tonta ? 0.3 : 0.01)) return;
    r.rotation.set(0, tonta ? resto : 0, 0);
    this.girando = this.ocupado = false;
    p.a = p.v = p.g = 0;
    p.fim = this.tempo;
    this.p.alegra(2);
    if (tonta) { p.n = 0; void this.tonteia(true, resto); }
  }
  /** Muitos toques no rosto: fica tonta com estrelinhas, cai macio, dorme um pouquinho e levanta. De tanto rodar, só cambaleia e ri. */
  async tonteia(rodou = false, y1 = 0): Promise<void> {
    if (this.ocupado) return;
    this.ocupado = true;
    const { capi, som } = this.p;
    const r = capi.raiz;
    const [y0, g] = [r.position.y, new THREE.Group()];
    const estrelas = Array.from({ length: 5 }, () => { const e = estrela(); e.scale.setScalar(0.001); g.add(e); return e; });
    r.add(g); this.soltos.push(g);
    const roda = (t: number, q: number) => {
      const p = capi.topo.getWorldPosition(V());
      r.worldToLocal(p);
      g.position.copy(p).add(V(0, 0.2, 0));
      estrelas.forEach((e, i) => { const a = t * 3.4 + (i * Math.PI * 2) / 5; e.position.set(Math.cos(a) * 0.52, Math.sin(a * 2) * 0.05, Math.sin(a) * 0.4); e.rotation.y = t * 3; e.scale.setScalar(0.085 * q); });
    };
    som.fx('estrelas', 0.5);
    som.sino(1320);
    som.cala(); // corta o "devagar, assim dói", senão o "tô tontinha" se perde na fila
    void this.p.fala('tonta');
    let T = 0;
    if (rodou) {
      this.zonza = true;
      await this.faz(3, (k, t) => {
        const q = suave(Math.min(1, t / 0.3)) * (1 - suave(Math.max(0, (k - 0.45) / 0.55)));
        r.rotation.set(Math.sin(t * 2.7) * 0.06 * q, y1 * Math.exp(-3.2 * t) + Math.sin(t * 2.6) * 0.45 * q, Math.sin(t * 3.9) * 0.19 * q);
        r.position.x = Math.sin(t * 1.95) * 0.2 * q;
        roda(t, mola(Math.min(1, t / 0.35)) * (1 - suave(Math.max(0, (k - 0.78) / 0.2))));
      });
      r.remove(g);
      r.rotation.set(0, 0, 0);
      r.position.set(0, y0, 0);
      this.zonza = this.ocupado = false;
      capi.negar();
      void this.p.fala('rodou');
      return;
    }
    await this.faz(1.7, (k, t) => { T = t; const q = Math.sin(k * Math.PI); r.rotation.z = Math.sin(t * 4.4) * 0.17 * q; r.rotation.y = Math.sin(t * 3.1) * 0.4 * q; r.position.x = Math.sin(t * 4.4) * 0.12 * q; roda(t, mola(t / 0.35)); });
    // cai de ladinho, macio, com um quique e uma poeirinha
    const s = capi.tamanho;
    const TOMBO = 1.38;
    const cai = (q: number) => { r.rotation.z = TOMBO * q; r.position.set(0.98 * s * q, y0 + 0.47 * s * q, 0.1 * q); };
    let caiu = false;
    await this.faz(0.8, (k, t) => { r.rotation.y = 0; cai(k < 0.6 ? (k / 0.6) ** 2 : 1 - Math.sin(((k - 0.6) / 0.4) * Math.PI) * 0.1); roda(T + t, 1); if (k > 0.6 && !caiu) { caiu = true; som.toing(); som.fx('mole1', 0.4, 0.7); this.solta('espuma', V(0, y0 + 0.12, 0.55), 9, 0.07, 0.45, 0.7, 0, 2.2); } });
    T += 0.8;
    // dorme um pouquinho, com as estrelinhas sumindo
    this.cochila = true;
    await this.faz(3.0, (k, t) => { cai(1); r.rotation.z += Math.sin(t * 2.3) * 0.012; roda(T + t, 1 - suave(k * 2.5)); });
    r.remove(g);
    // acorda rápido: abre os olhos e levanta num pulo
    this.cochila = false;
    som.sino(1568);
    await this.faz(0.42, (k) => { r.rotation.z = TOMBO + Math.sin(suave(k) * Math.PI * 2) * 0.05; });
    som.pulo();
    await this.faz(0.5, (k) => { const q = 1 - suave(k); cai(q); r.position.y += Math.sin(k * Math.PI) * 0.6; });
    r.rotation.set(0, 0, 0);
    r.position.set(0, y0, 0);
    this.solta('coracao', V(0, 1.7, 0.7), 4, 0.08, 0.8, 1.3);
    capi.agir('comemora');
    void this.p.fala('acordei');
    this.ocupado = false;
  }
}

/* ---------- pecinhas ---------- */
export function estrela(): THREE.Mesh {
  const f = new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.sin((i * Math.PI) / 5), Math.cos((i * Math.PI) / 5)).multiplyScalar(i % 2 ? 0.48 : 1)));
  const g = new THREE.ExtrudeGeometry(f, { depth: 0.22, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
  g.center();
  return new THREE.Mesh(g, mat(0xffd23f, 0.35, { emissive: 0xffb400, emissiveIntensity: 0.4 }));
}
function passaro(): THREE.Group {
  const g = new THREE.Group();
  const [azul, claro, escuro, bico] = [mat(0x3f9be0, 0.85), mat(0xffe9c9, 0.9), mat(0x2a6fae, 0.85), mat(0xff9a2e, 0.5)];
  const b = (m: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o; };
  b(azul, 0.13, 0, 0.13, 0, 0.95, 0.95, 1.12);
  b(claro, 0.105, 0, 0.105, 0.05, 0.92, 0.95, 1);
  b(azul, 0.098, 0, 0.27, 0.05);
  for (const l of [1, -1]) { b(mat(0x1b0f0c, 0.1), 0.018, 0.045 * l, 0.29, 0.128); b(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.006, 0.05 * l, 0.297, 0.144); }
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.07, 14), bico);
  c.rotation.x = Math.PI / 2; c.position.set(0, 0.262, 0.165); g.add(c);
  const cauda = b(escuro, 0.09, 0, 0.13, -0.19, 0.5, 0.2, 1.2); cauda.rotation.x = 0.35;
  g.userData.asas = [1, -1].map((l) => { const j = new THREE.Group(); j.position.set(0.1 * l, 0.17, -0.01); const a = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), escuro); a.scale.set(1.15, 0.2, 0.75); a.position.x = 0.1 * l; j.add(a); g.add(j); return j; });
  g.traverse((o) => { o.castShadow = true; });
  g.scale.setScalar(1.35);
  return g;
}
export function borboleta(cor: number): THREE.Group {
  const g = new THREE.Group();
  const m = mat(cor, 0.7, { side: THREE.DoubleSide, emissive: cor, emissiveIntensity: 0.12 });
  const f = new THREE.Shape();
  f.moveTo(0, 0); f.bezierCurveTo(0.03, 0.16, 0.19, 0.19, 0.18, 0.07); f.bezierCurveTo(0.17, 0.01, 0.09, 0, 0.05, -0.005); f.bezierCurveTo(0.12, -0.03, 0.13, -0.12, 0.07, -0.13); f.bezierCurveTo(0.03, -0.13, 0.005, -0.06, 0, 0);
  const geo = new THREE.ShapeGeometry(f, 10);
  g.userData.asas = [1, -1].map((l) => { const j = new THREE.Group(); const a = new THREE.Mesh(geo, m); a.scale.x = l; j.add(a); g.add(j); return j; });
  const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.12, 4, 10), mat(0x3a2418)); g.add(c);
  return g;
}
function livro(): THREE.Group {
  const g = new THREE.Group();
  const [capa, folha] = [mat(0xb5383f, 0.7), sombreia(mat(0xfff6e2, 0.95), 'tecido')];
  g.userData.capas = [1, -1].map((l) => {
    const j = new THREE.Group();
    const c = caixinha(0.36, 0.5, 0.025, capa, 0.012); c.position.set(0.18 * l, 0, 0);
    const p = caixinha(0.33, 0.45, 0.05, folha, 0.012); p.position.set(0.167 * l, 0, 0.035);
    j.add(c, p);
    for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(i % 3 === 2 ? 0.15 : 0.24, 0.014), new THREE.MeshBasicMaterial({ color: 0xc9ad86 })); r.position.set(0.17 * l - (i % 3 === 2 ? 0.045 : 0), 0.14 - i * 0.055, 0.0615); j.add(r); }
    g.add(j);
    return j;
  });
  return g;
}
