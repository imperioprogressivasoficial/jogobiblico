/** O shopping: ela passeia pelo salão, para na frente de cada loja e entra pela porta. */
import * as THREE from 'three';
import { embala } from '../caminho';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import type { Estado } from '../dados';
import type { Som } from '../som';
import { BRINQUEDOS, retratosBrinquedos } from './brinquedos';
import { beleza, type Penteadeira } from './beleza';
import { FONTE, PARADAS, PASSO, PRACA, xDe, type IdParada, type Salao } from './lugar';
import { LojaBrinquedos } from './loja';
import { retratosSorvete } from './pecas';
import { Sorveteria, type MesaSorvete } from './sorvete';
import './shopping.css';

export interface Mesa extends Omit<MesaSorvete, 'grupo'> {
  e: Estado; cena: THREE.Scene; cam: THREE.PerspectiveCamera; cenario: Salao; som: Som; capi: Capivara; fotos: Record<string, string>;
  /** Espera `d` segundos chamando `f` de 0 a 1. Mudar de lugar cancela. */
  faz(d: number, f?: (k: number, t: number) => void): Promise<void>;
  ocupa(sim: boolean): void;
  onde(): Lugar;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void;
  enquadra(seg?: number): void;
  passa(f: () => unknown): void;
  bandeja(): void;
  fala(id: string): Promise<number>;
  coracoes(n: number): void;
  brilhos(n: number): void;
  /** O cantinho de maquiagem que já existe. */
  camarim(): Penteadeira;
  solta(tipo: 'agua' | 'migalha' | 'brilho', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  roupas(): void;
  /** Tira as fotos dos botões das lojas. */
  retrata(l: [string, THREE.Object3D, number][]): void;
  leva(brinquedo: string): void;
  poupa(segue: () => void): boolean;
}
/** Uma loja com sala própria. */
export interface Sala {
  /** Monta (só na primeira vez) e mostra. */
  abre(): void;
  fecha(): void;
  botoes(b: HTMLElement): void;
  /** Alto e largo do que tem que caber na tela, e para onde olhar. */
  vista: { alto: number; largo: number; olho: number; alvo: number; sobe?: number };
  passo?(dt: number): void;
  /** Botão voltar: devolve true se resolveu aqui dentro. */
  volta?(): boolean;
  /** Agora não dá para sair pela placa (comendo, no espelho). */
  presa?(): boolean;
  /** Toque na sala. */
  toca?(raio: THREE.Raycaster): void;
}
export type IdLoja = Exclude<IdParada, 'praca'>;
export const LOJAS = PARADAS.filter((p): p is { id: IdLoja; nome: string } => p.id !== 'praca');

const TAN = Math.tan((17 * Math.PI) / 180);
const meia = (k: number, a = 0, b = 1) => THREE.MathUtils.smoothstep(k, a, b);
const RUMO = (l: string) => `<button class="rumo ${l}"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M17 3H94a3 3 0 0 1 3 3v28a3 3 0 0 1-3 3H17L3 20Z"/></svg><span></span></button>`;

export class Shopping {
  /** A loja em que ela entrou (com sala própria). */
  dentro: IdLoja | null = null;
  /** Em que parada ela está, ou para onde vai. */
  onde = PRACA;
  private x = 0;
  private rumo: number | null = null;
  private entra: IdLoja | null = null;
  private passada = 0;
  private vel = 0;
  /** Corpos por segundo: quem anda é o salão, então o passo não sai da posição dela. */
  ritmo = 0;
  private naPorta = false;
  private placas = document.createElement('div');
  private salas: Partial<Record<IdLoja, Sala>> = {};
  private salao: ReturnType<typeof beleza>;

  constructor(private m: Mesa) {
    this.placas.id = 'corredor';
    this.placas.innerHTML = RUMO('esq') + RUMO('dir');
    document.querySelector('#ui')!.append(this.placas);
    this.placas.querySelectorAll<HTMLElement>('.rumo').forEach((b, i) => { b.onclick = () => { this.m.som.toque(); if (this.dentro) this.sai(); else this.vira(i ? 1 : -1); }; });
    const { grupo } = m.cenario;
    this.salas.beleza = this.salao = beleza(grupo, m.camarim, m.ocupa, () => this.sai());
    this.salas.sorvete = new Sorveteria({ ...m, ocupa: (sim) => { m.ocupa(sim); this.pinta(); }, grupo });
    this.salas.brinquedo = new LojaBrinquedos({ ...m, grupo });
  }
  /** Ela terminou de se maquiar (aqui ou no quarto). */
  maquiou(): void { this.salao.pronta(); }
  /** A loja aberta agora, para os testes. */
  get sala(): Sala | undefined { return this.dentro ? this.salas[this.dentro] : undefined; }
  /** Quanto as perninhas dela mexem. */
  get anda(): number { return this.passada; }
  private get aqui(): boolean { return this.m.onde() === 'shopping'; }

  /* ---------- chegar e sair ---------- */
  chega(l: Lugar): void {
    this.larga();
    if (l !== 'shopping') { this.pinta(); return; }
    this.m.cenario.enche();
    this.m.cenario.salao.visible = true;
    // ela vem andando da porta da rua até a fonte
    this.poe(xDe(PRACA) - 2.6);
    this.vai(PRACA);
  }
  private larga(): void {
    if (this.dentro) this.salas[this.dentro]?.fecha();
    this.dentro = this.entra = this.rumo = null;
    this.passada = this.vel = this.ritmo = 0;
    this.naPorta = false;
    this.onde = PRACA;
    document.body.classList.remove('em-sala');
  }
  private poe(x: number): void { this.x = x; this.m.cenario.salao.position.x = -x; }

  /* ---------- andar pelo salão ---------- */
  vira(d: number): void { if (!this.dentro && !this.naPorta) this.vai(this.onde + d); }
  private vai(i: number): void {
    if (i < 0 || i >= PARADAS.length) return;
    this.onde = i;
    // mudou de ideia no meio do caminho: freia e volta, sem inverter de uma vez
    if (this.rumo !== null && Math.sign(this.rumo - this.x) !== Math.sign(xDe(i) - this.x)) this.vel = -this.vel;
    this.rumo = xDe(i);
    this.entra = null;
    this.pinta();
  }
  /** Toque na vitrine ou no botão: ela anda até a porta e entra. */
  visita(id: IdLoja): void {
    if (this.dentro || this.naPorta || !this.aqui) return;
    this.vai(PARADAS.findIndex((p) => p.id === id));
    this.entra = id;
    this.pinta();
  }
  /** Devolve se o toque era de alguma loja. */
  toca(raio: THREE.Raycaster): boolean {
    if (this.dentro) { this.salas[this.dentro]?.toca?.(raio); return true; }
    this.m.cenario.salao.updateWorldMatrix(true, true);
    const p = raio.intersectObjects(this.m.cenario.portas, false)[0]?.object.userData.loja as IdLoja | 'fonte' | undefined;
    if (p === 'fonte') this.espirra(); else if (p) { this.m.som.toque(); this.visita(p); }
    return !!p;
  }
  /** Tocar na fonte espirra água, e ela acha graça. */
  private espirra(): void {
    this.m.som.fx('agua2', 0.35, 1.25);
    const o = new THREE.Vector3(FONTE.x - this.x, 1.25, FONTE.z);
    for (let i = 0; i < 22; i++) { const a = Math.random() * 6.28; this.m.solta('agua', o.clone(), 0.03 + Math.random() * 0.03, new THREE.Vector3(Math.sin(a) * 1.1, 1.5 + Math.random() * 1.3, Math.cos(a) * 0.9), 1.1, 3.2); }
    if (this.rumo === null && !this.naPorta) { this.m.capi.pular(); this.m.som.cuic(); }
  }

  /** A porta da loja: ela entra de costas para a gente, e a loja abre. */
  private async porta(id: IdLoja): Promise<void> {
    const { capi, faz, som } = this.m, r = capi.raiz;
    this.naPorta = true;
    this.m.ocupa(true);
    this.pinta();
    const de = r.rotation.y;
    void faz(0.35).then(() => som.fx('loja', 0.55));
    await faz(0.95, (k) => { r.rotation.y = de + (Math.PI - de) * meia(k, 0, 0.35); r.position.z = -1.75 * meia(k, 0.12, 1); this.passada = Math.min(1, k * 6, (1 - k) * 5); });
    this.passada = 0;
    if (id === 'roupas') {
      this.m.passa(() => {
        if (!this.aqui) return;
        r.position.set(0, 0, 0); r.rotation.set(0, 0, 0);
        this.naPorta = false;
        this.entra = null;
        this.m.ocupa(false);
        this.pinta();
        this.m.roupas();
      });
      return;
    }
    const s = this.salas[id];
    if (!s) { await this.volta(); return; }
    this.m.passa(() => {
      if (!this.aqui) return;
      this.dentro = id;
      this.naPorta = false;
      this.m.cenario.salao.visible = false;
      r.position.set(0, 0, 0); r.rotation.set(0, 0, 0);
      document.body.classList.add('em-sala');
      this.m.ocupa(false);
      // as fotos dos botões só na primeira vez que ela entra na loja
      if (id === 'sorvete' && !this.m.fotos.s_coco) this.m.retrata(retratosSorvete());
      if (id === 'brinquedo') { const l = retratosBrinquedos(BRINQUEDOS.filter((b) => !this.m.fotos[`br_${b.id}`])); if (l.length) this.m.retrata(l); }
      s.abre();
      this.entra = null;
      this.pinta();
      this.m.bandeja();
      this.m.enquadra();
    });
  }
  /** Da porta de volta para o meio do corredor, virando para a gente. */
  private async volta(): Promise<void> {
    const r = this.m.capi.raiz, z = r.position.z;
    await this.m.faz(0.8, (k) => { r.position.z = z * (1 - meia(k, 0.15, 1)); r.rotation.y = Math.PI * (1 - meia(k, 0, 0.4)); this.passada = Math.min(1, k * 6, (1 - k) * 5); });
    this.passada = 0;
    r.rotation.y = 0;
    this.naPorta = false;
    this.m.ocupa(false);
    this.pinta();
  }
  /** Sai da sala da loja para o corredor. */
  sai(): void {
    const id = this.dentro;
    if (!id) return;
    this.m.passa(() => {
      if (this.dentro !== id || !this.aqui) return;
      this.salas[id]!.fecha();
      this.dentro = null;
      document.body.classList.remove('em-sala');
      this.m.cenario.salao.visible = true;
      this.m.capi.raiz.position.set(0, 0, 0);
      this.m.capi.raiz.rotation.set(0, 0, 0);
      this.m.ocupa(false);
      this.pinta();
      this.m.bandeja();
      this.m.enquadra();
    });
  }
  /** Botão voltar do aparelho: primeiro sai da loja, depois do shopping. */
  sair(): boolean {
    if (!this.aqui || !this.dentro) return false;
    if (!this.salas[this.dentro]?.volta?.()) this.sai();
    return true;
  }

  /* ---------- tela ---------- */
  private pinta(): void {
    // dentro da loja sobra uma placa só, a de voltar para o salão
    const on = this.aqui && !this.naPorta && !this.entra && !(this.dentro && this.salas[this.dentro]?.presa?.());
    this.placas.className = on ? 'on' : '';
    this.placas.querySelectorAll<HTMLElement>('.rumo').forEach((b, i) => {
      const p = this.dentro ? (i ? undefined : { nome: 'Shopping' }) : PARADAS[this.onde + (i ? 1 : -1)];
      b.hidden = !p;
      if (p) { b.querySelector('span')!.textContent = p.nome; b.setAttribute('aria-label', `Ir para: ${p.nome}`); }
    });
    document.querySelectorAll<HTMLElement>('#bandeja.shopping [data-loja]').forEach((b) => b.classList.toggle('usa', b.dataset.loja === PARADAS[this.onde].id));
  }
  botoes(l: Lugar): boolean {
    if (l !== 'shopping') return false;
    const b = document.querySelector<HTMLElement>('#bandeja')!;
    if (this.dentro) { b.innerHTML = ''; this.salas[this.dentro]!.botoes(b); return true; }
    b.innerHTML = LOJAS.map((p) => `<button class="brinq" data-loja="${p.id}"><img src="${this.m.fotos[`s_${p.id}`]}" alt="" draggable="false"><span>${p.nome}</span></button>`).join('');
    b.querySelectorAll<HTMLElement>('[data-loja]').forEach((x) => { x.onclick = () => { this.m.som.toque(); this.visita(x.dataset.loja as IdLoja); }; });
    this.pinta();
    return true;
  }
  enquadra(seg = 0): void {
    const { cam } = this.m;
    const v = (this.dentro && this.salas[this.dentro]?.vista) || { alto: 5.3, largo: 3.95, olho: 1.95, alvo: 1.5 };
    const cabe = Math.max(v.alto, v.largo / cam.aspect), d = cabe / 2 / TAN;
    // em tela comprida sobra chão: olha um pouco mais para baixo, senão os botões cobrem os pés
    const y = v.alvo - (cabe - v.alto) * (v.sobe ?? 0.06);
    this.m.olha(new THREE.Vector3(0, y + (v.olho - v.alvo), d + 0.4), new THREE.Vector3(0, y, 0), seg);
    cam.updateProjectionMatrix();
  }

  /* ---------- cada quadro ---------- */
  passo(dt: number): void {
    if (!this.aqui) return;
    if (this.dentro) { this.salas[this.dentro]?.passo?.(dt); return; }
    const { capi } = this.m, r = capi.raiz;
    if (this.rumo !== null) {
      const falta = this.rumo - this.x, d = Math.abs(falta), l = Math.sign(falta);
      r.rotation.y += (l * 1.42 - r.rotation.y) * (1 - Math.exp(-dt * 11));
      this.vel = embala(this.vel, 3.4 + capi.tamanho, d, dt, this.vel < 0 ? 16 : 7);
      const p = Math.min(d, this.vel * dt);
      this.poe(this.x + l * p);
      this.passada = Math.min(1, Math.abs(this.vel) / 0.5);
      this.ritmo = Math.abs(this.vel) / r.scale.x / capi.tamanho;
      if (p >= 0 && d - p < 0.012) {
        this.poe(this.rumo);
        this.rumo = null;
        this.passada = this.vel = this.ritmo = 0;
        capi.freia(0.6);
        if (this.entra) { const id = this.entra; void this.porta(id); }
      }
    } else if (!this.naPorta && Math.abs(r.rotation.y) > 0.002) r.rotation.y *= Math.exp(-dt * 9);
  }
  /** Distância entre as lojas (para os testes). */
  static passo = PASSO;
}
