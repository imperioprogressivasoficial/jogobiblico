/**
 * Ela sabe que tem alguém do outro lado da tela. De vez em quando chega perto do vidro e brinca com a criança: bate, embaça para
 * limpar com o dedo, pede "toca aqui", se esconde, manda beijo, conta segredo e piada, derruba um botão e chama para fazer junto.
 * Também repara quando a criança volta, sacode ou vira o celular, segura o dedo parado ou fica quietinha.
 * Tudo com falas prontas. Não usa câmera nem microfone, e nada sai do aparelho.
 */
import * as THREE from 'three';
import type { Capivara, Pose } from './capivara';
import type { Mexe } from './mexe';
import type { Som } from './som';
import { novidade, saco } from './variar';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const macio = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
type Cena = 'embaca' | 'toca' | 'esconde' | 'beijo' | 'segredo' | 'piada' | 'botao' | 'junto' | 'cabe';
const CENAS: Cena[] = ['embaca', 'toca', 'esconde', 'beijo', 'segredo', 'piada', 'botao', 'junto', 'cabe'];
/** O que ela chama para fazer junto, e o que ela mesma faz. */
const JUNTO = { qp_agua: 'bebe', qp_estica: 'espreguica', qp_respira: 'respira', qp_sorriso: 'palmas', qp_postura: 'olha', qp_pisca: 'olha', qp_danca: 'danca', qp_abraca: 'abraca' } as const;
/** Braço (sobe, frente, gira) e pata (sobe, dentro): na frente do vidro e na boca. Ela pequena e grande. */
const NO_VIDRO = [[0.43, 0.85, 1.59, 0.31, 0.23], [0.67, -0.06, 0.86, 0.91, 0.36]], NA_BOCA = [[0.54, 0.36, 1.91, 0.24, 0.18], [0.13, 0.68, 1.89, -0.44, 0.17]];
/** Segundos entre uma brincadeira e outra, e entre duas reações iguais. */
const DESCANSO = 50, DE_NOVO = 90;

export interface Mesa {
  capi: Capivara; som: Som; mexe(): Mexe; fala(id: string): Promise<number>; cam: THREE.PerspectiveCamera;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; enquadra(seg: number): void; largo(): number;
  /** Nada na frente, num cômodo em que ela está de pé. */ livre(): boolean;
  /** Menos coisas se mexendo na tela. */ calmo(): boolean;
  coracoes(n: number): void; brilhos(n: number): void; alegra(n: number): void; copo(): void;
}

export class Vidro {
  ativa = false;
  private vez = 0;
  private folga = 20;
  private vistos = new Map<string, number>();
  private relogio = 0;
  private tela: HTMLCanvasElement | null = null;
  private alvo: HTMLButtonElement | null = null;
  private lado: 1 | -1 = 1;
  private junta = 0;
  private bate = 0;
  private parado = 0;
  private preso: { x: number; y: number; t: number } | null = null;
  private saiu = 0;
  private fortes: number[] = [];

  constructor(private readonly m: Mesa) {
    // qualquer botão tem a vez: ela para a brincadeira e deixa passar
    addEventListener('pointerdown', (ev) => {
      this.parado = 0;
      const q = ev.target as HTMLElement;
      if (this.ativa && q !== this.alvo && q !== this.tela && q.closest('button')) this.larga();
      this.preso = q.id === 'tela' ? { x: ev.clientX, y: ev.clientY, t: 0 } : null;
    }, true);
    addEventListener('pointermove', (ev) => { if (this.preso && Math.hypot(ev.clientX - this.preso.x, ev.clientY - this.preso.y) > 14) this.preso = null; }, true);
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { this.preso = null; }, true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.saiu = Date.now(); return; }
      if (this.saiu && Date.now() - this.saiu > 20000) setTimeout(() => this.repara('voltou'), 900);
      this.saiu = 0;
    });
    addEventListener('orientationchange', () => setTimeout(() => this.repara('vira'), 500));
    addEventListener('sensor-livre', () => this.sente(true));
    this.sente();
  }
  /** Sensor de movimento, só onde o aparelho não precisa pedir licença (no iPhone, quem pede é a mamadeira). */
  sente(licenca = false): void {
    const D = (window as unknown as { DeviceMotionEvent?: { requestPermission?(): Promise<string> } }).DeviceMotionEvent;
    const liga = () => { removeEventListener('devicemotion', this.treme); addEventListener('devicemotion', this.treme); };
    if (!D) return;
    if (!D.requestPermission || licenca) liga();
    // o Chrome novo também tem o pedido, mas responde na hora, sem perguntar; no iPhone apareceria uma janela do nada
    else if (/Android/.test(navigator.userAgent)) D.requestPermission().then((r) => { if (r === 'granted') liga(); }, () => { /* sem sensor */ });
  }
  private treme = (ev: DeviceMotionEvent): void => {
    const a = ev.acceleration;
    if (!a || a.x === null || Math.hypot(a.x, a.y ?? 0, a.z ?? 0) < 17) return;
    const t = performance.now();
    this.fortes = [...this.fortes.filter((x) => t - x < 900), t];
    if (this.fortes.length > 5) { this.fortes = []; this.repara('sacode'); }
  };
  /** Uma coisa que a criança fez do lado de fora. Cada uma tem o seu descanso, para não virar ladainha. */
  repara(q: 'voltou' | 'vira' | 'sacode' | 'dedo' | 'quieto'): boolean {
    if (this.ativa || !this.m.livre() || this.relogio - (this.vistos.get(q) ?? -999) < DE_NOVO) return false;
    this.vistos.set(q, this.relogio);
    this.folga = Math.max(this.folga, 15);
    const { capi, som } = this.m;
    if (q === 'sacode' || q === 'vira') { capi.balanca(); som.toing(); } else if (q === 'voltou') { capi.agir('comemora'); this.m.coracoes(3); } else if (q === 'dedo') { som.cuic(); capi.agir('coca'); } else capi.agir('olha');
    void this.m.fala(`qp_${q}`);
    return true;
  }
  /** A hora da conversa à toa: devolve true se ela resolveu brincar com quem está do outro lado. */
  quer(): boolean {
    if (this.ativa || this.folga > 0 || !this.m.livre()) return false;
    if (Math.random() > (this.m.calmo() ? 0.3 : 0.6)) return false;
    const q = novidade(this.m.calmo() ? CENAS.filter((c) => c !== 'botao') : CENAS, false); if (!q) return false;
    void this.brinca(q);
    return true;
  }
  passo(dt: number): void {
    this.relogio += dt;
    this.folga -= dt;
    this.bate += dt;
    this.parado += dt;
    if (this.preso && !this.ativa && (this.preso.t += dt) > 1.3) { this.preso = null; this.repara('dedo'); }
    if (this.parado > 45) { this.parado = 0; this.repara('quieto'); }
    if (this.alvo && !this.alvo.hidden) this.poeAlvo();
  }
  async brinca(q: Cena = saco('vidro', this.m.calmo() ? CENAS.filter((c) => c !== 'botao') : CENAS)): Promise<void> {
    const { m } = this, { capi, som } = m, mexe = m.mexe();
    if (this.ativa || mexe.ocupado) return;
    const vez = ++this.vez, saiu = () => vez !== this.vez;
    this.ativa = mexe.ocupado = true;
    this.folga = DESCANSO;
    this.junta = this.bate = 0;
    document.body.classList.add('no-vidro');
    capi.jeito = (p) => this.pose(p, q);
    if (q !== 'botao' && q !== 'junto') {
      await this.perto();
      if (saiu()) return;
      // bate no vidro: três toquinhos
      if (q !== 'esconde') {
        void m.fala(saco('vidro_oi', ['qp_toc', 'qp_oi']));
        this.bate = 0;
        this.batendo = true;
        await mexe.faz(1.5, (k, t) => { this.junta = macio(k * 5) * (1 - macio(k * 6 - 5)); const n = Math.floor(t / 0.3); if (n !== this.toques && n > 0 && n < 5) { this.toques = n; som.toque(); } });
        this.batendo = false;
        this.toques = 0;
        if (saiu()) return;
      }
    }
    await this[q](saiu);
    if (saiu()) return;
    this.larga();
  }
  private batendo = false;
  private toques = 0;
  private get s(): number { return this.m.capi.tamanho; }
  /** Ela dá uns passos até o vidro e a câmera chega junto. */
  private async perto(): Promise<void> {
    const { m } = this, s = this.s, largo = Math.min(1, m.largo() / 0.5), r = m.capi.raiz, z = r.position.z;
    m.olha(V(0, 0.2 + 1.3 * s, 0.7 + 5 / largo), V(0, 1.22 * s, 0.7), 0.75);
    await m.mexe().faz(0.75, (k, t) => { r.position.z = z + (0.7 - z) * macio(k); m.mexe().andando = Math.min(1, t * 6, (1 - k) * 6); });
    m.mexe().andando = 0;
  }
  private pose(p: Pose, q: Cena): void {
    const w = this.junta;
    if (w < 0.01) return;
    p.cala(w);
    const braco = (l: 1 | -1, q: number[][], mexe = 0) => { const b = q[this.s < 0.8 ? 0 : 1]; p.braco(l, b[0] * w, (b[1] + mexe) * w, b[2] * w); p.mao(l, b[3] * w, b[4] * w); };
    if (this.batendo) { const v = Math.max(0, Math.sin(this.bate * Math.PI * 2 / 0.3)); braco(1, NO_VIDRO, 0.3 * v); return; }
    if (q === 'toca') { braco(this.lado, NO_VIDRO, 0.06 * Math.sin(this.bate * 5)); p.gira('cabeca', 0, 0, 0.1 * this.lado * w); }
    else if (q === 'beijo') { braco(1, NA_BOCA); }
    else if (q === 'segredo') { braco(1, NA_BOCA); p.gira('cabeca', 0.08 * w, 0.14 * w, 0.08 * w); }
  }
  /** Espera a criança (`feito`), sem prender: depois de um tempo ela segue sozinha. */
  private async espera(seg: number, feito: () => boolean): Promise<boolean> {
    let ok = false;
    for (let t = 0; t < seg && !ok; t += 0.2) { await this.m.mexe().faz(0.2); ok = feito(); }
    return ok;
  }

  // ------------------------------------------------------------- as brincadeiras
  private async embaca(saiu: () => boolean): Promise<void> {
    const { m } = this;
    m.capi.agir('boceja');
    await m.mexe().faz(0.9);
    if (saiu()) return;
    const c = (this.tela = document.createElement('canvas')), q = 0.25, L = Math.ceil(innerWidth * q), A = Math.ceil(innerHeight * q), g = c.getContext('2d')!;
    c.id = 'vidro';
    c.width = L;
    c.height = A;
    const cx = L / 2, cy = A * 0.45, raio = L * 0.62;
    const n = g.createRadialGradient(cx, cy, raio * 0.15, cx, cy, raio);
    n.addColorStop(0, 'rgba(240,248,255,.94)');
    n.addColorStop(0.72, 'rgba(236,246,255,.86)');
    n.addColorStop(1, 'rgba(236,246,255,0)');
    g.fillStyle = n;
    g.fillRect(0, 0, L, A);
    document.querySelector('#tela')!.after(c);
    m.som.fx('sopro', 0.7, 0.8);
    void m.fala('qp_vidro');
    // conta quanto do embaçado já saiu numa grade de casinhas
    const casas = new Set<number>(), N = 9, total: number[] = [];
    for (let i = 0; i < N * N; i++) { const x = (i % N + 0.5) / N * 2 - 1, y = (Math.floor(i / N) + 0.5) / N * 2 - 1; if (Math.hypot(x, y) < 0.8) total.push(i); }
    let antes: [number, number] | null = null;
    const limpa = (ev: PointerEvent) => {
      const x = ev.clientX * q, y = ev.clientY * q, r = L * 0.1;
      g.globalCompositeOperation = 'destination-out';
      g.lineWidth = r * 2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(...(antes ?? [x, y - 0.1]));
      g.lineTo(x, y);
      g.stroke();
      const [ax, ay] = antes ?? [x, y];
      for (let k = 0; k <= 6; k++) for (const i of total) {
        const px = cx + ((i % N + 0.5) / N * 2 - 1) * raio, py = cy + ((Math.floor(i / N) + 0.5) / N * 2 - 1) * raio;
        if (Math.hypot(px - (ax + ((x - ax) * k) / 6), py - (ay + ((y - ay) * k) / 6)) < r * 1.15) casas.add(i);
      }
      if (!antes || Math.hypot(x - ax, y - ay) > 6) m.som.escova();
      antes = [x, y];
      this.parado = 0;
    };
    c.addEventListener('pointerdown', (ev) => { antes = null; limpa(ev); });
    c.addEventListener('pointermove', (ev) => { if (ev.buttons || ev.pointerType === 'touch') limpa(ev); });
    const ok = await this.espera(14, () => casas.size > total.length * 0.55);
    if (saiu()) return;
    c.classList.add('sai');
    if (ok) { void m.fala('qp_vidro2'); m.som.brilho(); m.brilhos(10); m.alegra(3); }
    await m.mexe().faz(ok ? 1.6 : 0.6);
  }
  private async toca(saiu: () => boolean): Promise<void> {
    const { m } = this;
    this.lado = Math.random() < 0.5 ? 1 : -1;
    void m.fala('qp_mao');
    await m.mexe().faz(0.35, (k) => { this.junta = macio(k); });
    if (saiu()) return;
    let tocou = false;
    this.poe('toca-aqui', 'Toca aqui', () => { tocou = true; });
    this.poeAlvo();
    await this.espera(11, () => tocou);
    if (saiu()) return;
    this.alvo?.remove();
    this.alvo = null;
    if (tocou) { m.som.toque(); m.som.festa(); m.brilhos(14); m.alegra(3); void m.fala('qp_mao2'); m.capi.agir('comemora'); }
    await m.mexe().faz(0.35, (k) => { this.junta = 1 - macio(k); });
    if (tocou && !saiu()) await m.mexe().faz(1.2);
  }
  private async esconde(saiu: () => boolean): Promise<void> {
    const { m } = this, r = m.capi.raiz, mexe = m.mexe(), l = (this.lado = Math.random() < 0.5 ? 1 : -1);
    void m.fala('qp_cade');
    // sai de lado e deixa só a cabeça espiando na beirada
    const fora = l * (0.62 + 0.42 * this.s) * Math.max(1, m.largo() / 0.5);
    await mexe.faz(0.8, (k, t) => { r.position.x = 2.4 * l * macio(k); r.rotation.y = 1.2 * l * macio(k * 3) * (1 - macio(k * 3 - 2)); mexe.andando = Math.min(1, t * 6, (1 - k) * 6); });
    mexe.andando = 0;
    await mexe.faz(0.7);
    if (saiu()) return;
    let achou = false;
    this.poe('achou', 'Achei!', () => { achou = true; });
    this.alvo!.style.cssText = `${l > 0 ? 'right' : 'left'}:0;top:22%;width:46%;height:46%`;
    await mexe.faz(0.45, (k) => { r.position.x = 2.4 * l + (fora - 2.4 * l) * macio(k); r.rotation.z = 0.2 * l * macio(k); });
    if (saiu()) return;
    await this.espera(7, () => achou);
    if (saiu()) return;
    this.alvo?.remove();
    this.alvo = null;
    void m.fala('qp_achou');
    m.som.pulo();
    if (achou) { m.coracoes(4); m.alegra(3); }
    await mexe.faz(0.45, (k) => { r.position.x = fora * (1 - macio(k)); r.rotation.z = 0.2 * l * (1 - macio(k)); r.position.y = Math.sin(k * Math.PI) * 0.25; });
    if (saiu()) return;
    m.capi.agir('comemora');
    await mexe.faz(1.2);
  }
  private async beijo(saiu: () => boolean): Promise<void> {
    const { m } = this;
    void m.fala('qp_beijo');
    await m.mexe().faz(0.7, (k) => { this.junta = macio(k * 2); });
    if (saiu()) return;
    m.som.cuic();
    m.coracoes(8);
    await m.mexe().faz(1.1, (k) => { this.junta = 1 - macio(k * 1.6); });
  }
  private async segredo(saiu: () => boolean): Promise<void> {
    const { m } = this;
    void m.fala('qp_segredo');
    await m.mexe().faz(0.5, (k) => { this.junta = macio(k); });
    if (saiu()) return;
    await m.mexe().faz(4.2);
    if (saiu()) return;
    m.coracoes(6);
    await m.mexe().faz(0.5, (k) => { this.junta = 1 - macio(k); });
  }
  private async piada(saiu: () => boolean): Promise<void> {
    void this.m.fala(saco('piada', ['qp_piada1', 'qp_piada2', 'qp_piada3']));
    await this.m.mexe().faz(4.4);
    if (saiu()) return;
    this.m.capi.agir('palmas');
    await this.m.mexe().faz(1.4);
  }
  private async cabe(saiu: () => boolean): Promise<void> {
    const { m } = this, r = m.capi.raiz;
    void m.fala('qp_caibo');
    for (let i = 0; i < 3; i++) {
      await m.mexe().faz(0.7, (k) => { r.position.z = 0.7 + Math.sin(k * Math.PI) * 0.55; r.rotation.z = Math.sin(k * Math.PI * 2) * 0.07; });
      if (saiu()) return;
      m.som.toque();
    }
    m.alegra(2);
    await m.mexe().faz(0.8);
  }
  private async botao(saiu: () => boolean): Promise<void> {
    const { m } = this, l = [...document.querySelectorAll<HTMLElement>('nav button')].filter((b) => b.offsetWidth && !b.classList.contains('on')), b = l[Math.floor(Math.random() * l.length)];
    if (!b) return;
    m.capi.agir('danca');
    await m.mexe().faz(0.9);
    if (saiu()) return;
    this.caido = b;
    b.classList.add('caiu');
    m.som.cai();
    void m.fala('qp_botao');
    m.capi.agir('olha');
    await m.mexe().faz(2.6);
    if (saiu()) return;
    b.classList.add('volta');
    m.som.pulo();
    await m.mexe().faz(0.6);
    b.classList.remove('caiu', 'volta');
    this.caido = null;
    if (!saiu()) m.capi.agir('comemora');
  }
  private caido: HTMLElement | null = null;
  /** Um botão grande só desta brincadeira. */
  private poe(id: string, nome: string, f: () => void): void {
    const b = (this.alvo = document.createElement('button'));
    b.id = id;
    b.type = 'button';
    b.setAttribute('aria-label', nome);
    b.onclick = f;
    document.querySelector('#ui')!.append(b);
  }
  /** Chama para fazer junto. O botão é a criança dizendo que também fez. */
  private async junto(saiu: () => boolean): Promise<void> {
    const { m } = this, id = saco('junto', Object.keys(JUNTO) as (keyof typeof JUNTO)[]), ato = JUNTO[id];
    void m.fala(id);
    if (ato === 'bebe') m.copo(); else if (ato !== 'respira') m.capi.agir(ato);
    await m.mexe().faz(1.2);
    if (saiu()) return;
    let fez = false;
    this.poe('fiz-junto', 'Eu também fiz', () => { fez = true; });
    this.alvo!.innerHTML = '<span>Eu também!</span>';
    const r = m.capi.raiz;
    if (ato === 'respira') for (let i = 0; i < 3 && !fez; i++) { await m.mexe().faz(3, (k) => { r.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.06); }); if (saiu()) return; }
    await this.espera(10, () => fez);
    if (saiu()) return;
    this.alvo?.remove();
    this.alvo = null;
    if (fez) { m.som.brilho(); m.coracoes(6); m.alegra(4); m.capi.agir('comemora'); void m.fala(saco('junto_ok', ['qp_mao2', 'qp_ajuda'])); await m.mexe().faz(1.4); }
  }
  private poeAlvo(): void {
    if (this.alvo?.id !== 'toca-aqui') return;
    const p = this.m.capi.pontoMao(this.lado, V()).project(this.m.cam);
    this.alvo.style.left = `${((p.x + 1) / 2) * innerWidth}px`;
    this.alvo.style.top = `${((1 - p.y) / 2) * innerHeight}px`;
  }
  /** Acabou, ou a criança quis outra coisa. */
  larga(): void {
    if (!this.ativa) return;
    this.vez++;
    this.ativa = this.batendo = false;
    this.junta = 0;
    const { m } = this, r = m.capi.raiz;
    m.capi.jeito = null;
    this.alvo?.remove();
    this.alvo = null;
    const c = this.tela;
    this.tela = null;
    if (c) { c.classList.add('sai'); setTimeout(() => c.remove(), 450); }
    this.caido?.classList.remove('caiu', 'volta');
    this.caido = null;
    r.rotation.set(0, 0, 0);
    r.position.set(0, 0, 0);
    r.scale.setScalar(1);
    m.mexe().andando = 0;
    m.mexe().ocupado = false;
    document.body.classList.remove('no-vidro');
    m.enquadra(0.6);
  }
}
