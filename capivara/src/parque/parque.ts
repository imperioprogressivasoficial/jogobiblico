/** O parquinho: escolher o amigo e o brinquedo, subir, brincar, contar e descer. */
import * as THREE from 'three';
import { Caminho, embaloDe, Virada } from '../caminho';
import { mola } from '../mexe';
import type { Capivara } from '../capivara';
import type { Cenario, Lugar } from '../cenarios';
import { AMIGOS } from '../dados';
import { I } from '../icones';
import type { Som } from '../som';
import type { Base, Mundo } from './base';
import { Balanco } from './balanco';
import type { NomeBrinquedo, Parque as Contrato } from './contrato';
import { Escorregador } from './escorregador';
import { Gangorra } from './gangorra';
import './parque.css';
import { Roda } from './roda';

export interface Mesa {
  cena: THREE.Scene; cam: THREE.PerspectiveCamera; sol: THREE.DirectionalLight; cenario: Cenario; som: Som; capi: Capivara;
  /** Os amigos que já chegaram, e todos os que existem (a ovelha vem mesmo antes da hora). */
  amigos: Capivara[]; turma: Map<string, Capivara>;
  fotos: Record<string, string>;
  faz: Mundo['faz'];
  ocupa(sim: boolean): void;
  onde(): Lugar;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void;
  enquadra(seg?: number): void;
  passa(f: () => unknown): void;
  bandeja(): void;
  fala(id: string, quem?: string): Promise<number>;
  premio(xp: number, moedas?: number): void;
  umaVez(motivo: string): boolean;
  alegra(q: number): void;
  coracoes(n: number): void;
  brilhos(n: number): void;
  salva(): void;
}
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const TAN = Math.tan((17 * Math.PI) / 180);
export const BRINQUEDOS: Record<NomeBrinquedo, { nome: string; toque: string; festa: number }> = {
  gangorra: { nome: 'Gangorra', toque: 'Impulso!', festa: 10 },
  balanco: { nome: 'Balanço', toque: 'Empurra!', festa: 10 },
  escorregador: { nome: 'Escorrega', toque: 'Desce!', festa: 5 },
  roda: { nome: 'Gira-gira', toque: 'Gira!', festa: 10 },
};
/** O jeito de cada amigo no parquinho: maior ou menor que ela. */
const PORTE: Record<string, number> = { ovelha: 0.98, coelho: 0.95, leao: 1.05, jumento: 1.06 };
/** Onde cada um espera, na calçadinha. */
const CASA: [number, number, number][] = [[-0.72, 1.75, 0.16], [0.82, 1.7, -0.2], [1.86, 0.8, -0.34], [-1.95, 0.7, 0.3], [0.06, 0.25, 0]];

export class Parque implements Contrato {
  brincando: Base | null = null;
  private brinq: Record<NomeBrinquedo, Base>;
  private fora: Capivara | null = null;
  private quem = '';
  private n = 0;
  private descendo = false;
  /** Quanto as perninhas dela mexem agora. */
  private chegando = 0;
  /** O mesmo para o amigo, na volta da gangorra. */
  private voltando = 0;
  private antes = new Map<Capivara, { p: THREE.Vector3; r: number; s: number }>();
  private dica = 0;
  private hora = -1;
  /** Jogo em dupla: quem conta as balançadas é src/dupla. */
  contou: (() => void) | null = null;

  constructor(private m: Mesa) {
    const mundo: Mundo = { som: m.som, cam: m.cam, faz: m.faz, conta: () => this.conta() };
    this.brinq = { gangorra: new Gangorra(mundo), balanco: new Balanco(mundo), escorregador: new Escorregador(mundo), roda: new Roda(mundo) };
    for (const b of Object.values(this.brinq)) m.cenario.grupo.add(b.grupo);
    addEventListener('pointerdown', (ev) => { if (this.brincando && !this.fora && (ev.target as HTMLElement).id === 'tela') this.toca(); });
  }
  brinquedo(id: NomeBrinquedo): Base { return this.brinq[id]; }
  convidado(c: Capivara | null): void { this.fora = c; for (const b of Object.values(this.brinq)) b.dupla = !!c; }
  /** Ela está andando até o brinquedo. */
  get anda(): number { return this.brincando?.gente[0]?.anda ?? this.chegando; }

  /* ---------- amigos ---------- */
  private get turma(): Capivara[] { const l = this.m.amigos.filter((a) => AMIGOS.some((x) => x.id === a.especie)); return l.length ? l : [this.m.turma.get('ovelha')!].filter(Boolean); }
  private get amigo(): Capivara { const t = this.turma; return this.fora ?? t.find((a) => a.especie === this.quem) ?? t[0]; }
  private arruma(): void {
    const { capi, cena } = this.m;
    const porte = 0.35 + 0.53 * capi.tamanho;
    const [x, z, r] = CASA[0];
    if (!this.chegando) { capi.raiz.position.set(x, 0, z); capi.raiz.rotation.set(0, r, 0); }
    capi.raiz.scale.setScalar(1);
    const outros = this.turma.filter((a) => a !== this.amigo);
    [this.amigo, ...outros].forEach((a, i) => {
      if (!this.antes.has(a)) this.antes.set(a, { p: a.raiz.position.clone(), r: a.raiz.rotation.y, s: a.raiz.scale.x });
      const [cx, az, ar] = CASA[i + 1], ax = cx + Math.sign(cx - x) * 0.2 * Math.max(0, capi.peso); // gordinha, eles abrem a roda
      a.raiz.position.set(ax, 0, az);
      a.raiz.rotation.set(0, ar, 0);
      a.raiz.scale.setScalar(porte * (PORTE[a.especie] ?? 1));
      a.raiz.visible = true;
      a.humor = 'feliz';
      if (!a.raiz.parent) cena.add(a.raiz);
    });
  }

  /* ---------- chegar e sair do lugar ---------- */
  chega(l: Lugar): void {
    this.solta();
    if (l !== 'parque') {
      this.m.sol.target.position.set(0, 0.8, 0);
      this.m.sol.target.updateMatrixWorld();
      if (this.antes.size) {
        for (const [a, q] of this.antes) { a.raiz.position.copy(q.p); a.raiz.rotation.set(0, q.r, 0); a.raiz.scale.setScalar(q.s); if (!this.m.amigos.includes(a)) a.raiz.visible = false; }
        this.antes.clear();
      }
      return;
    }
    for (const b of Object.values(this.brinq)) b.mede(this.m.capi.tamanho);
    this.luz(new THREE.Vector3(0, 0.8, 0.4), 1.35);
    if (this.fora) return; // em dupla, src/dupla cuida das duas
    this.arruma();
    // ela entra correndo pela calçadinha
    const r = this.m.capi.raiz;
    const [x, z, giro] = CASA[0];
    this.chegando = 1;
    r.position.set(x - 2.3, 0, z + 0.5);
    r.rotation.y = 1.4;
    const c = new Caminho(r.position, [new THREE.Vector3(x, 0, z)], 2.6);
    void this.m.faz(c.dura, (k, t) => {
      const [rumo, vel] = c.em(t, r.position);
      r.rotation.y = rumo + (giro - rumo) * THREE.MathUtils.smoothstep(k, 0.72, 1);
      this.chegando = Math.max(0.0001, Math.min(1, vel / 0.5));
    }).then(() => { this.chegando = 0; this.m.capi.freia(0.6); });
    this.amigo.acenar();
  }
  private solta(): void {
    this.brincando?.larga();
    this.brincando = null;
    this.descendo = false;
    this.chegando = 0;
    this.n = 0;
    document.body.classList.remove('no-brinquedo');
  }
  /** O sol acompanha a brincadeira: a sombra fica nítida e não some. */
  luz(p: THREE.Vector3, k: number): void {
    const { sol } = this.m;
    sol.target.position.copy(p);
    sol.target.updateMatrixWorld();
    sol.position.set(p.x - 2.6 * k, p.y + 4.4 * k, p.z + 4.6 * k);
    Object.assign(sol.shadow.camera, { left: -3.6 * k, right: 3.6 * k, top: 3.9 * k, bottom: -3.4 * k, far: 16 * k });
    sol.shadow.camera.updateProjectionMatrix();
  }

  /* ---------- a câmera ---------- */
  enquadra(seg = 0): void {
    const { cam } = this.m;
    const b = this.brincando;
    const v = b?.vista() ?? { alvo: new THREE.Vector3(0, 1.2 + 0.75 * this.m.capi.tamanho, 0.4), vira: 0, inclina: 0.17, largo: this.turma.length > 2 ? 5 : 4.3, alto: 7.2 };
    // sobra lugar em cima (barrinhas) e embaixo (botões)
    const cabe = Math.max(v.alto * 1.42, (v.largo / cam.aspect) * 1.04);
    const d = cabe / 2 / TAN;
    const alvo = v.alvo.clone();
    alvo.y -= cabe * (b ? 0.045 : 0.105); // tudo um pouco acima do meio: os botões ficam embaixo
    this.m.olha(new THREE.Vector3(alvo.x + Math.sin(v.vira) * Math.cos(v.inclina) * d, alvo.y + Math.sin(v.inclina) * d, alvo.z + Math.cos(v.vira) * Math.cos(v.inclina) * d), alvo, seg);
    cam.updateProjectionMatrix();
  }

  /* ---------- botões ---------- */
  botoes(l: Lugar): boolean {
    if (l !== 'parque') return false;
    const b = $('#bandeja');
    const { fotos, som } = this.m;
    if (this.brincando) {
      const { toque, festa } = BRINQUEDOS[this.brincando.id];
      const troca = this.brincando instanceof Balanco;
      b.innerHTML = `<div class="estrelinhas" aria-live="polite"><b>${this.n}</b>${`<img src="${fotos.p_estrela}" alt="">`.repeat(festa)}</div><div class="embalo"><button class="lado" id="b-desce"><i>${I.volta}</i><span>Sair</span></button><button id="b-impulso"><img src="${fotos[`q_${this.brincando.id}`]}" alt="" draggable="false"><span>${toque}</span></button>${troca ? `<button class="lado" id="b-troca"><img src="${this.retrato()}" alt=""><span>Trocar</span></button>` : '<div class="lado"></div>'}</div>`;
      const g = $('#b-impulso');
      g.onpointerdown = (ev) => { ev.preventDefault(); this.toca(); };
      g.onclick = (ev) => { if (!ev.detail) this.toca(); };
      $('#b-desce').onclick = () => { som.toque(); void this.desce(); };
      if (troca) $('#b-troca').onclick = () => { som.toque(); void this.troca(); };
      this.hora = -1;
      this.pinta();
      return true;
    }
    const t = this.turma;
    b.innerHTML = `${t.length > 1 ? `<div class="turma" role="group" aria-label="Quem vai brincar">${t.map((a) => `<button data-amigo="${a.especie}" class="${a === this.amigo ? 'usa' : ''}" aria-label="${AMIGOS.find((x) => x.id === a.especie)!.nome}" aria-pressed="${a === this.amigo}"><img src="./amigos/${a.especie}.webp" alt=""></button>`).join('')}</div>` : ''}${(Object.keys(BRINQUEDOS) as NomeBrinquedo[]).map((id) => `<button class="brinq" data-brinquedo="${id}"><img src="${fotos[`q_${id}`]}" alt="" draggable="false"><span>${BRINQUEDOS[id].nome}</span></button>`).join('')}`;
    b.querySelectorAll<HTMLElement>('.brinq').forEach((x) => { x.onclick = () => { som.toque(); this.brinca(x.dataset.brinquedo as NomeBrinquedo); }; });
    b.querySelectorAll<HTMLElement>('[data-amigo]').forEach((x) => { x.onclick = () => this.escolhe(x.dataset.amigo!); });
    return true;
  }
  /** No botão de trocar aparece quem vai sentar agora. */
  private retrato(): string { const b = this.brincando as Balanco; return b.quem ? './arte/capi.webp' : `./amigos/${this.fora ? 'capi' : this.amigo.especie}.webp`.replace('./amigos/capi', './arte/capi'); }
  private escolhe(id: string): void {
    if (this.brincando || this.chegando) return;
    this.m.som.toque();
    if (this.amigo.especie !== id) { this.quem = id; this.arruma(); this.m.bandeja(); }
    this.amigo.pular();
    this.m.som.pulo();
    void this.m.fala('parque', id);
  }

  /* ---------- brincar ---------- */
  brinca(id: NomeBrinquedo): void {
    if (this.brincando || this.fora || this.m.onde() !== 'parque' || !this.amigo) return;
    const b = this.brinq[id];
    const longe = id !== 'gangorra';
    const comeca = () => {
      if (this.m.onde() !== 'parque') return;
      this.solta();
      this.arruma();
      this.brincando = b;
      this.m.ocupa(true);
      document.body.classList.add('no-brinquedo');
      for (const a of this.turma) if (a !== this.amigo) { if (longe) a.raiz.visible = false; else this.some(a, false); }
      b.mede(this.m.capi.tamanho);
      if (longe) this.perto(b);
      this.m.bandeja();
      const v = b.vista();
      this.luz(v.alvo.clone().setY(0.8), 1.2);
      this.m.enquadra(longe ? 0 : 1);
      void b.senta(this.m.capi, this.amigo).then(() => { if (this.brincando === b) void this.m.fala(`parque_${id}`); });
    };
    if (longe) this.m.passa(comeca); else comeca();
  }
  /** Os brinquedos do fundo: a passagem de folhas já deixa as duas ali do lado. */
  perto(b: Base): void {
    const l = { gangorra: [], balanco: [[-0.7, 2.7, Math.PI], [1.9, -2.4, -1.4]], escorregador: [[1.25, -3.05, -1.4], [-1.6, -2.75, 1.2]], roda: [[-2.9, 1.5, 1.8], [2.9, 1.5, -1.8]] }[b.id];
    [this.m.capi, this.amigo].forEach((c, i) => { const [x, z, r] = l[i]; b.grupo.localToWorld(c.raiz.position.set(x, 0, z)).setY(0); c.raiz.rotation.set(0, r + b.grupo.rotation.y, 0); });
  }
  /** Sem cortina, quem não brinca sai de cena encolhendo e volta crescendo. */
  private some(a: Capivara, volta: boolean): void {
    const s = a.raiz.scale.x;
    if (volta) a.raiz.scale.setScalar(0.001);
    void this.m.faz(volta ? 0.45 : 0.25, (k) => { const q = volta ? mola(k) : 1 - k * k; a.raiz.scale.setScalar(s * Math.max(0.001, q)); if (k >= 1 && !volta) { a.raiz.visible = false; a.raiz.scale.setScalar(s); } });
  }
  private toca(): void {
    const b = this.brincando;
    if (!b || this.descendo) return;
    const x = document.querySelector<HTMLElement>('#b-impulso');
    if (x) { x.classList.remove('foi'); void x.offsetWidth; x.classList.add('foi'); }
    b.impulso(0);
  }
  private async troca(): Promise<void> {
    const b = this.brincando;
    if (!(b instanceof Balanco) || !b.ativo) return;
    const p = b.troca();
    this.m.bandeja();
    await p;
    if (this.brincando === b) void this.m.fala(b.quem ? 'parque_empurra' : 'parque_balanco');
  }
  /** Desce do brinquedo e volta para a calçadinha. */
  async desce(): Promise<void> {
    const b = this.brincando;
    if (!b || this.descendo) return;
    this.descendo = true;
    // se ainda está subindo, espera sentar: descer no meio do pulo ficaria estranho
    for (let i = 0; i < 90 && !b.ativo && this.brincando === b; i++) await this.m.faz(0.08);
    if (this.brincando !== b) return;
    await b.sai();
    if (this.brincando !== b) return;
    const fim = () => {
      if (this.brincando !== b) return;
      const n = this.n;
      this.solta();
      this.m.ocupa(false);
      this.arruma();
      if (b.id === 'gangorra') for (const a of this.turma) if (a !== this.amigo) this.some(a, true);
      this.luz(new THREE.Vector3(0, 0.8, 0.4), 1.35);
      this.m.bandeja();
      this.m.enquadra(b.id === 'gangorra' ? 0.9 : 0);
      if (n > 2) void this.m.fala('parque_fim');
      this.m.salva();
    };
    if (b.id === 'gangorra') { await this.volta(); fim(); } else this.m.passa(fim);
  }
  /** Volta andando da gangorra até a calçadinha. */
  private volta(): Promise<unknown> {
    const l = [this.m.capi, this.amigo].map(({ raiz: r }, i) => {
      const [casa, de] = [CASA[i], r.position.clone().setY(0)], ate = new THREE.Vector3(casa[0], 0, casa[1]);
      return { r, casa, gira: new Virada(), vai: new Caminho(de, [ate], 2.5, embaloDe(r.rotation.y, de, ate)) };
    });
    let antes = 0;
    return this.m.faz(Math.max(...l.map((x) => x.vai.dura)) + 0.35, (k, t) => {
      l.forEach(({ r, casa, gira, vai }, i) => {
        const [rumo, vel] = vai.em(t, r.position);
        r.rotation.set(0, k < 1 ? gira.passo(r.rotation.y, t < vai.dura - 0.12 ? rumo : casa[2], t - antes, 15) : casa[2], 0);
        if (i) this.voltando = Math.min(1, vel / 0.5); else this.chegando = Math.max(0.0001, Math.min(1, vel / 0.5));
      });
      antes = t;
      if (k >= 1) this.chegando = this.voltando = 0;
    });
  }
  /** Botão voltar do aparelho. */
  sair(): boolean { if (!this.brincando) return false; void this.desce(); return true; }

  private conta(): void {
    const b = this.brincando;
    if (this.fora) { this.contou?.(); return; }
    if (!b) return;
    this.n++;
    const { festa } = BRINQUEDOS[b.id];
    this.m.alegra(1.5);
    if (this.n % festa) this.m.som.fx('bolha', 0.2, 1 + (this.n % festa) * 0.06);
    else {
      this.m.alegra(6);
      this.m.som.festa();
      this.m.brilhos(14);
      this.m.coracoes(6);
      // moedas só na primeira festa do dia de cada brinquedo
      if (this.m.umaVez(`parque_${b.id}`)) this.m.premio(8, 5); else this.m.premio(2);
      if (this.n === festa || this.n % (festa * 3) === 0) void this.m.fala(festa === 10 ? 'parque_dez' : 'parque_cinco');
      this.m.salva();
    }
    this.pinta();
  }
  private pinta(): void {
    const c = document.querySelector<HTMLElement>('.estrelinhas');
    if (!c || !this.brincando) return;
    const { festa } = BRINQUEDOS[this.brincando.id];
    const cheias = this.n && this.n % festa === 0 ? festa : this.n % festa;
    c.querySelector('b')!.textContent = String(this.n);
    c.classList.toggle('festa', cheias === festa);
    c.querySelectorAll('img').forEach((x, i) => x.classList.toggle('tem', i < cheias));
  }

  /* ---------- cada quadro (depois da pose normal dela) ---------- */
  passo(dt: number): void {
    if (this.m.onde() !== 'parque') return;
    const b = this.brincando;
    const t = performance.now() / 1000;
    if (!b) {
      if (!this.fora) (this.brinq.balanco as Balanco).brisa(t);
      return;
    }
    const a = this.amigo;
    a.olhar.set(Math.sin(t / 1.9) * 0.3, 0.05);
    a.atualizar(dt, b.gente.length ? b.gente[1].anda : this.voltando);
    b.passo(dt);
    // o botão acende na hora boa de tocar
    const h = Math.round(b.hora() * 10) / 10;
    if (h !== this.hora) { this.hora = h; document.querySelector<HTMLElement>('#b-impulso')?.style.setProperty('--h', String(h)); }
    // corações entre as duas de vez em quando
    this.dica += dt;
    if (this.dica > 5 && b.ativo) { this.dica = 0; this.m.coracoes(1); }
  }
}
