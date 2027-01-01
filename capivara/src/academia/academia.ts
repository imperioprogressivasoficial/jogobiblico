/** A academia da praça: correr, pedalar e levantar o pesinho. Ninguém perde; quem toca no ritmo vai mais rápido. */
import * as THREE from 'three';
import { Caminho, embaloDe, Virada } from '../caminho';
import { Goles, copo } from '../bebida';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import type { Estado } from '../dados';
import { topoGuardado } from '../gaveta';
import { I } from '../icones';
import type { Mundo } from '../parque/base';
import type { Som } from '../som';
import { nasce } from '../surge';
import './academia.css';
import { energia, treina } from './energia';
import type { Praca } from './lugar';
import { TRECHO } from './pecas';
import { Cordinha } from './cordinha';
import { Bicicleta, Esteira, Pesinho, type NomeTreino, type Treino } from './treino';

export interface Mesa {
  e: Estado; cena: THREE.Scene; cam: THREE.PerspectiveCamera; sol: THREE.DirectionalLight; cenario: Praca; som: Som; capi: Capivara; fotos: Record<string, string>;
  faz: Mundo['faz'];
  ocupa(sim: boolean): void;
  onde(): Lugar;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void;
  enquadra(seg?: number): void;
  passa(f: () => unknown): void;
  bandeja(): void;
  pinta(): void;
  fala(id: string): Promise<number>;
  premio(xp: number, moedas?: number): void;
  umaVez(motivo: string): boolean;
  alegra(q: number): void;
  bebeu(): void;
  coracoes(n: number): void;
  brilhos(n: number): void;
  salva(): void;
}
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const TAN = Math.tan((17 * Math.PI) / 180);
const TREINOS: Record<NomeTreino, { nome: string; toque: string }> = { esteira: { nome: 'Correr', toque: 'Corre!' }, bici: { nome: 'Pedalar', toque: 'Pedala!' }, peso: { nome: 'Pesinho', toque: 'Levanta!' }, corda: { nome: 'Corda', toque: 'Pula!' } };
/** Onde cada aparelho mora [x, z, giro]; a bicicleta sai para passear. */
const ONDE: Record<NomeTreino, [number, number, number]> = { esteira: [-1.52, -0.5, 0.62], bici: [1.85, -0.6, -0.4], peso: [0, 1.1, 0], corda: [0, 1.0, 0] };
const CASA: [number, number, number] = [0, 1.75, 0];
const FESTA = 10;

export class Academia {
  agora: Treino | null = null;
  private treino: Record<NomeTreino, Treino>;
  private n = 0;
  private saindo = false;
  private chegando = 0;
  private hora = -1;
  private parada = 0;
  private tam = 1;
  private gole: Goles | null = null;
  /** O que é da academia; o resto (enfeite de festa, presentes) mora no galpão e não vai para a ciclovia. */
  private meus: Set<THREE.Object3D>;

  constructor(private m: Mesa) {
    const mundo: Mundo = { som: m.som, cam: m.cam, faz: m.faz, conta: () => this.conta() };
    this.treino = { esteira: new Esteira(mundo), bici: new Bicicleta(mundo), peso: new Pesinho(mundo), corda: new Cordinha(mundo) };
    for (const t of Object.values(this.treino)) m.cenario.grupo.add(t.grupo);
    this.meus = new Set(m.cenario.grupo.children);
    this.guarda();
    addEventListener('pointerdown', (ev) => { if (this.agora && (ev.target as HTMLElement).id === 'tela') this.toca(); });
  }
  get anda(): number { return this.agora?.p?.anda ?? this.chegando; }
  private guarda(): void {
    for (const id of Object.keys(ONDE) as NomeTreino[]) { const [x, z, r] = ONDE[id]; const g = this.treino[id].grupo; g.position.set(x, 0.05, z); g.rotation.y = r; g.visible = true; this.treino[id].mede(this.m.capi.tamanho); }
  }
  private casa(): void { const r = this.m.capi.raiz; r.position.set(CASA[0], 0.05, CASA[1]); r.rotation.set(0, CASA[2], 0); r.scale.setScalar(1); }

  /* ---------- chegar e sair do lugar ---------- */
  chega(l: Lugar): void {
    this.solta();
    if (l !== 'academia') return;
    this.cenaDoPasseio(false);
    this.guarda();
    this.luz(new THREE.Vector3(0, 0.8, 0.3), 1.3);
    const r = this.m.capi.raiz;
    const [x, z] = CASA;
    this.chegando = 1;
    this.casa();
    r.position.set(x + 2.3, 0.05, z + 0.6);
    const c = new Caminho(r.position, [new THREE.Vector3(x, 0.05, z)], 2.6);
    void this.m.faz(c.dura, (k, t) => {
      const [rumo, vel] = c.em(t, r.position);
      r.rotation.y = rumo * (1 - THREE.MathUtils.smoothstep(k, 0.72, 1));
      this.chegando = Math.max(0.0001, Math.min(1, vel / 0.5));
    }).then(() => { this.chegando = 0; this.m.capi.freia(0.6); });
  }
  private solta(): void {
    this.agora?.larga();
    this.agora = null;
    this.saindo = false;
    this.chegando = this.n = 0;
    this.gole?.o.removeFromParent();
    this.gole = null;
    this.m.som.continuo('corrente', false); this.m.som.continuo('esteira', false);
    document.body.classList.remove('no-treino');
  }
  private cenaDoPasseio(sim: boolean): void { const { galpao, passeio } = this.m.cenario; galpao.visible = !sim; passeio.visible = sim; for (const x of this.m.cenario.grupo.children) if (!this.meus.has(x)) x.visible = !sim; }
  private luz(p: THREE.Vector3, k: number): void {
    const { sol } = this.m;
    sol.target.position.copy(p);
    sol.target.updateMatrixWorld();
    sol.position.set(p.x - 2.6 * k, p.y + 4.6 * k, p.z + 5 * k);
    Object.assign(sol.shadow.camera, { left: -3.6 * k, right: 3.6 * k, top: 3.9 * k, bottom: -3.4 * k, far: 16 * k });
    sol.shadow.camera.updateProjectionMatrix();
  }
  /** O vão livre da tela, entre as estrelinhas (ou a energia) e os botões. */
  private vao(): [number, number] {
    const alto = (x: HTMLElement | null) => { let y = 0; for (let e = x; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop; return y; };
    const cima = document.querySelector<HTMLElement>('.estrelinhas') ?? document.querySelector<HTMLElement>('.energia');
    const baixo = document.querySelector<HTMLElement>('#b-impulso');
    const de = cima ? alto(cima) + cima.offsetHeight : 150;
    // em tela alta sobra lugar para o balão de fala em cima da cabeça
    return [de + 6 + THREE.MathUtils.clamp(innerHeight - 610, 0, 50), (baixo ? alto(baixo) : topoGuardado() || innerHeight * 0.7) - 12];
  }
  enquadra(seg = 0): void {
    const { cam, capi } = this.m;
    const v = this.agora?.vista() ?? { alvo: new THREE.Vector3(-0.22 * capi.tamanho, 0.5 + 0.56 * capi.tamanho, 0.4), vira: 0, inclina: 0.13, largo: 5.1, alto: 1.5 + 1.3 * capi.tamanho };
    const [de, ate] = this.vao();
    // quanto cada pixel vale, para caber na largura e na altura do vão
    const px = Math.max(v.largo / (innerWidth - 10), v.alto / (ate - de));
    const d = (px * innerHeight) / 2 / TAN;
    const folga = ate - de - v.alto / px;
    const alvo = v.alvo.clone();
    alvo.y += (ate - folga * (this.agora ? 0.35 : 0.12) - v.alto / px / 2 - innerHeight / 2) * px;
    this.m.olha(new THREE.Vector3(alvo.x + Math.sin(v.vira) * Math.cos(v.inclina) * d, alvo.y + Math.sin(v.inclina) * d, alvo.z + Math.cos(v.vira) * Math.cos(v.inclina) * d), alvo, seg);
    cam.updateProjectionMatrix();
  }

  /* ---------- botões ---------- */
  botoes(l: Lugar): boolean {
    if (l !== 'academia') return false;
    const b = $('#bandeja');
    const { fotos } = this.m;
    const barra = `<div class="energia" role="img" aria-label="Energia"><img src="${fotos.a_energia}" alt=""><span>Energia</span><i><u></u></i></div>`;
    if (this.agora) {
      const { id } = this.agora;
      b.innerHTML = `${barra}<div class="estrelinhas" aria-live="polite"><b>${this.n}</b>${`<img src="${fotos.p_estrela}" alt="">`.repeat(FESTA)}</div><div class="embalo"><button class="lado" id="b-desce"><i>${I.volta}</i><span>Sair</span></button><button id="b-impulso"><img src="${fotos[`a_${id}`]}" alt="" draggable="false"><span>${TREINOS[id].toque}</span></button>${id === 'bici' ? `<button class="lado" id="b-sino"><img src="${fotos.a_sino}" alt=""><span>Plim!</span></button>` : '<div class="lado"></div>'}</div>`;
      const g = $('#b-impulso');
      g.onpointerdown = (ev) => { ev.preventDefault(); this.toca(); };
      g.onclick = (ev) => { if (!ev.detail) this.toca(); };
      $('#b-desce').onclick = () => void this.para();
      if (id === 'bici') $('#b-sino').onclick = () => (this.agora as Bicicleta).sino?.();
      this.hora = -1;
    } else {
      b.innerHTML = `${barra}${(Object.keys(TREINOS) as NomeTreino[]).map((id) => `<button class="brinq" data-treino="${id}"><img src="${fotos[`a_${id}`]}" alt="" draggable="false"><span>${TREINOS[id].nome}</span></button>`).join('')}<button class="brinq" id="b-agua"><img src="${fotos.agua}" alt="" draggable="false"><span>Água</span></button>`;
      b.querySelectorAll<HTMLElement>('[data-treino]').forEach((x) => { x.onclick = () => this.comeca(x.dataset.treino as NomeTreino); });
      $('#b-agua').onclick = () => this.bebe();
    }
    this.pinta();
    return true;
  }
  private pinta(): void {
    const q = energia(this.m.e);
    const x = document.querySelector<HTMLElement>('.energia');
    if (x) { x.querySelector('u')!.style.width = `${q}%`; x.classList.toggle('cheia', q > 90); x.setAttribute('aria-label', `Energia: ${q} de 100`); }
    document.querySelector('#b-agua')?.classList.toggle('quer', this.m.e.sede < 45);
    const c = document.querySelector<HTMLElement>('.estrelinhas');
    if (!c || !this.agora) return;
    const cheias = this.n && this.n % FESTA === 0 ? FESTA : this.n % FESTA;
    c.querySelector('b')!.textContent = String(this.n);
    c.classList.toggle('festa', cheias === FESTA);
    c.querySelectorAll('img').forEach((s, i) => s.classList.toggle('tem', i < cheias));
  }

  /* ---------- treinar ---------- */
  comeca(id: NomeTreino): void {
    if (this.agora || this.gole || this.chegando || this.m.onde() !== 'academia') return;
    const t = this.treino[id];
    const { capi } = this.m;
    const vai = () => {
      if (this.m.onde() !== 'academia') return;
      this.solta();
      this.agora = t;
      this.parada = 0;
      t.mede(capi.tamanho, capi.peso);
      this.m.ocupa(true);
      document.body.classList.add('no-treino');
      if (id === 'bici') {
        // a bicicleta sai para a ciclovia
        this.cenaDoPasseio(true);
        for (const x of Object.values(this.treino)) x.grupo.visible = x === t;
        t.grupo.position.set(0, 0.03, 0);
        t.grupo.rotation.y = 0;
        t.grupo.localToWorld(capi.raiz.position.set(-1.9, 0, -0.9));
        capi.raiz.rotation.set(0, 0.9, 0);
      } else for (const x of ['peso', 'corda'] as const) this.treino[x].grupo.visible = x === id || (x === 'corda' ? id !== 'peso' : id !== 'corda');
      this.m.bandeja();
      this.luz(t.vista().alvo.clone().setY(0.8), 1.15);
      this.m.enquadra(id === 'bici' ? 0 : 1);
      void t.entra(capi).then(() => { if (this.agora === t) void this.m.fala(`academia_${id}`); });
    };
    if (id === 'bici') this.m.passa(vai); else vai();
  }
  private toca(): void {
    const t = this.agora;
    if (!t || this.saindo) return;
    const x = document.querySelector<HTMLElement>('#b-impulso');
    if (x) { x.classList.remove('foi'); void x.offsetWidth; x.classList.add('foi'); }
    this.parada = 0;
    t.impulso();
  }
  private conta(): void {
    const t = this.agora;
    if (!t) return;
    const { e, capi, som } = this.m;
    this.n++;
    treina(e);
    capi.peso = e.peso;
    this.m.alegra(1);
    const k = this.n % FESTA;
    const conta = t.id === 'peso' || t.id === 'corda';
    if (conta) void this.m.fala(`num${k || FESTA}`);
    if (k) som.fx('bolha', 0.2, 1 + k * 0.06);
    else {
      treina(e, 2);
      this.m.alegra(6);
      som.festa();
      this.m.brilhos(14);
      this.m.coracoes(6);
      // moedas só no primeiro treino do dia de cada aparelho
      if (this.m.umaVez(`academia_${t.id}`)) this.m.premio(6, 5); else this.m.premio(2);
      if (!conta) void this.m.fala(this.n % 20 ? 'academia_dez' : 'academia_corpo');
      this.m.salva();
    }
    this.m.pinta();
    this.pinta();
  }
  /** Diminui, desce e volta para o meio do galpão. */
  async para(): Promise<void> {
    const t = this.agora;
    if (!t || this.saindo) return;
    this.saindo = true;
    for (let i = 0; i < 90 && !t.ativo && this.agora === t; i++) await this.m.faz(0.08);
    if (this.agora !== t) return;
    await t.sai();
    if (this.agora !== t) return;
    const fim = () => {
      if (this.agora !== t) return;
      const n = this.n;
      this.solta();
      this.m.ocupa(false);
      if (t.id === 'bici') { this.cenaDoPasseio(false); this.casa(); }
      this.guarda();
      this.luz(new THREE.Vector3(0, 0.8, 0.3), 1.3);
      this.m.bandeja();
      this.m.enquadra(t.id === 'bici' ? 0 : 0.9);
      if (n > 2) void this.m.fala(this.m.e.sede < 62 ? 'academia_agua' : 'academia_fim');
      if (n > 2) document.querySelector('#b-agua')?.classList.add('quer');
      this.m.salva();
    };
    if (t.id === 'bici') this.m.passa(fim); else { await this.volta(); fim(); }
  }
  private volta(): Promise<void> {
    const r = this.m.capi.raiz;
    const [x, z, giro] = CASA, pts = [...this.agora!.desvio().reverse(), new THREE.Vector3(x, 0.05, z)];
    const c = new Caminho(r.position.clone().setY(0.05), pts, 2.4, embaloDe(r.rotation.y, r.position, pts[0])), gira = new Virada();
    let antes = 0;
    return this.m.faz(c.dura + 0.3, (k, t) => {
      const [rumo, vel] = c.em(t, r.position);
      r.rotation.set(0, k < 1 ? gira.passo(r.rotation.y, t < c.dura - 0.14 ? rumo : giro, t - antes, 15) : giro, 0);
      antes = t;
      this.chegando = Math.max(0.0001, Math.min(1, vel / 0.5));
    }).then(() => { this.chegando = 0; });
  }
  /** Um copo de água do filtro de barro. */
  private bebe(): void {
    const { capi, cena, som, e } = this.m;
    if (this.agora || this.gole || this.chegando) return;
    if (e.sede > 94) { som.nao(); capi.negar(); void this.m.fala('semsede'); return; }
    const c = copo('agua');
    const s = capi.tamanho;
    c.position.copy(capi.raiz.position).add(new THREE.Vector3(1.2, 0.6, 0.75).multiplyScalar(s));
    cena.add(nasce(c));
    capi.comer();
    som.faz('garrafa');
    this.m.ocupa(true);
    this.gole = new Goles(c, (ultimo) => {
      som.fx('engole', 0.5, 1.12 + Math.random() * 0.18);
      if (!ultimo) return;
      this.m.bebeu();
      this.pinta();
      setTimeout(() => { if (this.m.onde() === 'academia') { void this.m.fala(Math.random() < 0.5 ? 'agua1' : 'agua2'); this.m.coracoes(3); } }, 420);
    });
  }
  /** Botão voltar do aparelho. */
  sair(): boolean { if (!this.agora) return false; void this.para(); return true; }

  /* ---------- cada quadro (depois da pose normal dela) ---------- */
  passo(dt: number): void {
    if (this.m.onde() !== 'academia') return;
    // cresceu de fase aqui dentro: aparelhos e câmera acompanham
    if (Math.abs(this.m.capi.tamanho - this.tam) > 0.02) { this.tam = this.m.capi.tamanho; if (!this.agora) this.guarda(); this.m.enquadra(0.6); }
    if (this.gole?.passo(dt, this.m.capi.pontoBoca(new THREE.Vector3()))) { this.gole = null; this.m.ocupa(false); }
    const t = this.agora;
    if (!t) return;
    t.passo(dt);
    if (t instanceof Bicicleta) this.m.cenario.trechos.forEach((x, i) => { x.position.z = (1 - i) * TRECHO - (t.andou % TRECHO); });
    const h = Math.round(t.hora() * 10) / 10;
    if (h !== this.hora) { this.hora = h; document.querySelector<HTMLElement>('#b-impulso')?.style.setProperty('--h', String(h)); }
    // se a criança se distrai, ela chama de novo
    if (t.ativo && !this.saindo && (this.parada += dt) > 12) { this.parada = -8; void this.m.fala(`academia_${t.id}`); }
  }
}
