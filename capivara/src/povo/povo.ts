/** O povo da cidade: quem mora em cada bairro, a rotina de cada um, a conversa e as ajudinhas. Só o bairro à vista fica ligado. */
import * as THREE from 'three';
import './povo.css';
import type { Capivara } from '../capivara';
import { Obra, solta3D } from '../festas/obra';
import type { Ato, Pose } from '../movimento';
import type { Som } from '../som';
import { nasce, some } from '../surge';
import { temVoz } from '../variar';
import { BAIRROS, CENTRO } from '../vila';
import { chao } from '../ocupa';
import { Bicho, buscaPovo, pelagemDaRua } from './bicho';
import type { Estado } from '../dados';
import { DA_HISTORIA, PERDIDAS, POSE, canteiroIgreja, pedido } from './coisas';
import { Conto, poeLembranca } from './conto';
import { LEMBRANCAS, lembranca, recado } from './lembrancas';
import { ABRE, CAPITULOS, ajudou, amizade, capitulo, escolhe, laco, tarefa, terminouHa } from './memoria';
import { GENTE, hora, type Faz, type Hora, type Morador, type Turno } from './gente';

export interface MesaPovo {
  som: Som; capi: Capivara; cidade: THREE.Object3D; cam: THREE.PerspectiveCamera;
  /** Pode mostrar o povo agora? (na rua, sem arrumar a casa) */ ligado(): boolean;
  rua(): { longe: number; bairro: number; andando: boolean; editando: boolean } | null;
  fala(id: string): Promise<number>; premio(xp: number, moedas: number): void; alegra(q: number): void; umaVez(m: string): boolean; jaFez(m: string): boolean;
  e: Estado; /** O que o morador percebe nela e no tempo. */ agora(): { chuva: boolean; noite: boolean; roupa: string }; falaCapi(id: string): Promise<number>; olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; enquadra(seg: number): void;
  /** A cena é só dos dois: nada mais mexe nela. */ ocupa(sim: boolean): void; /** Desce do carro para conversar. */ apeia(sim: boolean): void; salva(): void; /** Uma amizade mudou: atualiza o botão dos amigos. */ mudou(): void; conto(xp: number, moedas: number, motivo: string): void;
  /** Abre a tarefa que este morador pediu. */ tarefa(id: string): void;
  /** Coração, brilho e afins a partir de um ponto. */ solta(tipo: 'coracao' | 'brilho', p: THREE.Vector3): void;
}
const POSES: Partial<Record<Faz, keyof typeof POSE>> = { varre: 'cabo', rastela: 'cabo', rega: 'regador', segura: 'abraca', le: 'abraca' };
/** O que se perde no terceiro capítulo de cada um: a peça, quantas são e quantas vezes fogem do dedo. */
const PERDEU: Record<string, [string, number, number?]> = { rubi: ['botao', 6], nuvem: ['flor', 5], nino: ['carta', 6, 1], bambu: ['laranja', 6], calma: ['muda', 4], lili: ['livro', 5], bento: ['carta', 5], tonico: ['muda', 5], leoncio: ['bola', 4, 1], bia: ['flor', 6], teo: ['bola', 1, 3], tuca: ['concha', 6], duda: ['concha', 5], luli: ['concha', 5], zeca: ['milho', 7], flora: ['flor', 6], rui: ['porca', 6], iris: ['estrela', 6], cosmo: ['estrela', 7], vera: ['carta', 6, 1] };
/** O que ela e o morador fazem juntos. */
const JUNTOS: Ato[] = ['danca', 'palmas', 'gira', 'comemora'];
/** O lugar livre mais perto de onde ele quer ir. */
const LIVRE = { x: 0, z: 0 };
const DESCE = new THREE.Vector3(1.35, 2.2, 1.2);
/** Pontos livres do chão onde uma coisa pode cair [x, z]. */
const CHAO: [number, number][] = [[-1.05, 3.62], [1.05, 3.62], [-0.33, 1.15], [0.3, 0.35], [-0.3, -0.45], [-2.1, 2.45], [2.1, 2.45], [-1.25, 2.3], [1.3, 2.35], [0.3, -1.5], [-0.32, -2.4], [-2.0, 3.65], [2.0, 3.65]];

export class Vizinho {
  b: Bicho; turno: Turno; readonly lar = new THREE.Vector3();
  private pose: ((p: Pose) => void) | null;
  private t = Math.random() * 20; private prox = 1 + Math.random() * 3; private tchau = 0; private quer = 0;
  private no = 0; private espera = 0; private anda = 0; private vez = 0;
  /** Segundos que ainda fica virado para a criança. */ atento = 0;
  conversa = 0;
  /** Direção fixa na conversa de perto. */ encara: number | null = null;
  /** Veio até a calçada e acena: tem uma coisa para contar. */ chamando = false;
  private alvo: { x: number; z: number; v: number } | null = null;
  private sentar = 0;
  /** Segundos até voltar para o lugar, depois de dar passagem. */ private licenca = 0;
  /** Quanto chão ocupa. */ readonly raio: number;
  /** Quanto o exercício manda nos braços (0 a 1): entra e sai aos poucos quando ele acena ou faz outra coisa. */ private forte = 1;
  constructor(readonly m: Morador, h: Hora) {
    this.turno = m[h]; this.raio = 0.64 * m.tam;
    const usa = this.turno.faz in POSES || this.turno.faz === 'mostra' || this.turno.faz === 'passeia' || m.sempre;
    this.b = new Bicho(m.raca, m.cor, m.roupa, [...m.veste, ...(usa ? m.mao ?? [] : [])], m.tinge);
    const nome = !usa || !m.mao ? null : m.mao[0].pose!;
    this.pose = nome;
    this.b.cabeca = m.cabeca ?? 1;
    this.b.raiz.scale.setScalar(m.tam);
    const [x, z, ry] = this.turno.onde;
    this.lar.set(BAIRROS[m.bairro].x + x, 0, z);
    this.b.raiz.position.copy(this.lar); this.b.raiz.rotation.y = ry;
    if (this.turno.faz === 'senta') this.b.senta = 1;
    if (this.turno.faz === 'ora') this.b.reza = true;
    this.b.jeito = (p) => this.gesto(p);
    for (let i = 0; i < 12; i++) this.b.atualizar(0.05);
  }
  /** O corpo de quem trabalha: segura a coisa e mexe com ela. */
  private gesto(p: Pose): void {
    const { faz } = this.turno, t = this.t, livre = 1 - this.quer;
    if (this.pose) {
      this.pose(p);
      if (this.quer > 0.01 && this.pose !== POSE.abraca) {
        // acena com a mão que está livre
        const q = this.quer, d = this.pose === POSE.bengala ? 1 : -1; p.braco(d as 1 | -1, 1.9 * q, this.pose === POSE.cabo ? -0.38 * q : 0, this.pose === POSE.cabo ? -0.9 * q : 0, true); p.mao(d as 1 | -1, (0.3 + Math.sin(t * 11.5) * 0.5) * q, 0, true); p.gira('cabeca', 0, 0, 0.1 * q * d);
      }
    }
    if (faz === 'varre' || faz === 'rastela') { const s = Math.sin(t * 2.6); p.gira('peito', 0.1 * livre, s * 0.3 * livre, 0, true); p.gira('cabeca', 0.12 * livre, -s * 0.18 * livre, 0, true); p.move('qx', s * 0.03 * livre, true); }
    if (faz === 'rega') { const w = THREE.MathUtils.smoothstep(Math.sin(t * 0.9), -0.2, 0.35) * livre; p.gira('peito', 0.16 * w, 0, 0); p.gira('cabeca', 0.14 * w, Math.sin(t * 0.7) * 0.1, 0); this.b.solta = w > 0.6 ? 1 : 0; }
    if (faz === 'le') p.gira('cabeca', 0.22 * livre, Math.sin(t * 0.8) * 0.12 * livre, 0);
    if (faz === 'mostra' && this.pose) p.gira('peito', 0, Math.sin(t * 1.3) * 0.08, Math.sin(t * 1.7) * 0.04);
    if (faz === 'treina') { const s = Math.abs(Math.sin(t * 3.2)) * this.forte; for (const l of [1, -1] as const) { p.braco(l, 1.7 * s, 0.1, 0, true); p.mao(l, 0.2 * s, 0, true); } p.move('qy', s * 0.06 - 0.03 * this.forte, true); }
  }
  /** Vai andando até o ponto; `indo` diz se ainda não chegou. */
  vai(x: number, z: number, v: number): void { this.alvo = { x, z, v }; this.atento = 0; }
  get indo(): boolean { return !!this.alvo; }
  /** Vem até a calçada da frente, onde a criança vê ele inteiro. */
  chama(x: number, z: number): void { this.chamando = true; this.b.senta = 0; this.b.reza = false; this.prox = 0.4; this.vai(x, z, 1.25); }
  /** Volta para o canto dele. Quem passeia vai logo até a outra ponta do passeio: se parasse para olhar, ficaria plantado do lado dela. */
  volta(senta = 0): void {
    this.chamando = false; this.atento = 0; const rota = this.turno.faz === 'passeia' ? this.turno.rota! : null; this.sentar = rota ? 0 : senta;
    if (rota) { this.no = rota.reduce((a, q, i) => (q[1] < rota[a][1] ? i : a), 0); this.espera = 0; }
    this.vai(rota ? BAIRROS[this.m.bairro].x + rota[this.no][0] : this.lar.x, rota ? rota[this.no][1] : this.lar.z, 1.1);
  }
  /** Vira para a criança, acena e fala. */
  atende(seg: number): void {
    this.atento = seg + 0.4; this.tchau = Math.min(seg, 1.9); this.b.falar(seg - 0.3);
    if (!this.pose) this.b.acenar(); else if (this.pose === POSE.abraca) this.b.pular();
    this.b.reza = false;
  }
  /** Mãos livres para dançar e bater palmas. */
  get livre(): boolean { return !this.pose && this.turno.faz !== 'senta'; }
  olhaPara(x: number, z: number): number { const p = this.b.raiz.position; return Math.atan2(x - p.x, z - p.z); }
  passo(dt: number, capi: THREE.Vector3, par: Vizinho | undefined): void {
    const { b, turno } = this, r = b.raiz; this.t += dt;
    this.atento = Math.max(0, this.atento - dt); this.tchau = Math.max(0, this.tchau - dt);
    this.quer += (+(this.tchau > 0) - this.quer) * (1 - Math.exp(-dt * 9));
    this.forte += (+(!b.agindo && this.quer < 0.5) - this.forte) * (1 - Math.exp(-dt * 7));
    let ry = turno.onde[2], mexe = 0;
    const [x0, z0] = [r.position.x, r.position.z];
    if (this.alvo) {
      const { v } = this.alvo, { x, z } = chao.livre(this, this.alvo.x, this.alvo.z, this.raio, LIVRE), d = Math.hypot(x - r.position.x, z - r.position.z);
      if (d < 0.02) { this.alvo = null; if (this.sentar) { b.senta = this.sentar; this.sentar = 0; } }
      else { ry = chao.rumo(this, r.position, x, z, this.raio); mexe = 1; const falta = Math.abs(Math.atan2(Math.sin(ry - r.rotation.y), Math.cos(ry - r.rotation.y))), q = Math.min(d, v * dt * Math.min(1, this.anda * 1.4 + 0.15) * Math.min(1, d * 3 + 0.25)); if (falta < 1.1) { r.position.x += Math.sin(ry) * q; r.position.z += Math.cos(ry) * q; } }
    } else if (this.encara !== null) ry = this.encara;
    else if (this.atento > 0) ry = this.olhaPara(capi.x * 0.5 + r.position.x * 0.5, 9);
    else if (this.chamando) {
      ry = this.olhaPara(capi.x * 0.4 + r.position.x * 0.6, 9); b.reza = false;
      if ((this.prox -= dt) <= 0) { this.prox = 2.6 + Math.random() * 1.6; this.tchau = 1.7; if (!this.pose) b.acenar(); else if (Math.random() < 0.5) b.pular(); }
    } else {
      if (turno.faz === 'ora') b.reza = true;
      if (turno.faz === 'passeia') {
        const [a, b0] = turno.rota![this.no], { x, z } = chao.livre(this, BAIRROS[this.m.bairro].x + a, b0, this.raio, LIVRE), d = Math.hypot(x - r.position.x, z - r.position.z);
        const perto = Math.hypot(capi.x - r.position.x, capi.z - r.position.z) < 0.8;
        if (perto) { ry = this.olhaPara(capi.x, capi.z); this.espera = Math.max(this.espera, 0.6); }
        if (this.espera > 0) { this.espera -= dt; if (!perto) ry = this.no ? 0.4 : -0.1; if (this.espera <= 0) this.vez++; }
        else if (d < 0.05) { this.no = (this.no + 1) % turno.rota!.length; this.espera = 2.2 + Math.random() * 2.5; if (!this.pose) b.agir('olha'); else this.tchau = 1.7; }
        else { ry = chao.rumo(this, r.position, x, z, this.raio); const v = Math.min(d, 0.42 * dt * Math.min(1, this.anda * 1.4 + 0.15)); mexe = 1; const falta = Math.abs(Math.atan2(Math.sin(ry - r.rotation.y), Math.cos(ry - r.rotation.y))); if (falta < 0.9) { r.position.x += Math.sin(ry) * v; r.position.z += Math.cos(ry) * v; } }
      } else if (turno.faz === 'conversa' && par) {
        ry = this.olhaPara(par.b.raiz.position.x, par.b.raiz.position.z + 1.1);
        this.conversa -= dt;
        // um fala, o outro escuta e balança a cabeça
        if (this.conversa <= 0 && par.conversa <= 0 && par.atento <= 0) { const s = 1.6 + Math.random() * 1.8; this.conversa = s; par.conversa = s + 0.3; b.falar(s); if (Math.random() < 0.3) par.b.agir('olha'); }
      } else if ((this.prox -= dt) <= 0) {
        this.prox = 4 + Math.random() * 6;
        const o: Partial<Record<Faz, Ato[]>> = { treina: ['forca', 'palmas', 'comemora', 'gira'], brinca: ['danca', 'gira', 'comemora', 'palmas'], acena: ['olha', 'coca', 'espreguica'], senta: ['palmas', 'olha'] };
        const l = o[turno.faz];
        if (turno.faz === 'acena' && Math.random() < 0.6) b.acenar();
        else if (turno.faz === 'brinca' && Math.random() < 0.4) b.pular();
        else if (l) b.agir(l[Math.floor(Math.random() * l.length)]); else if (this.pose && this.pose !== POSE.abraca && turno.faz !== 'rega') this.tchau = 1.7;
      }
    }
    // alguém vem passando: dá licença, e depois volta para o lugar (no meio da conversa ele não sai de perto dela)
    if (this.encara !== null) this.licenca = 0;
    else if (!b.senta && chao.sai(this, r.position, this.raio, dt, 0.9)) { mexe = 1; this.licenca = 1.5; }
    else if (this.licenca > 0 && !this.alvo && (this.licenca -= dt) <= 0 && turno.faz !== 'passeia' && !this.chamando) this.alvo = { x: this.lar.x, z: this.lar.z, v: 0.6 };
    chao.aqui(this, r.position.x, r.position.z, this.raio);
    this.anda += (mexe - this.anda) * (1 - Math.exp(-dt * 7));
    const g = Math.atan2(Math.sin(ry - r.rotation.y), Math.cos(ry - r.rotation.y)); r.rotation.y += g * (1 - Math.exp(-dt * 5));
    b.olhar.set(this.encara !== null ? 0 : this.atento > 0 ? 0 : Math.sin(this.t * 0.37) * 0.5, this.atento > 0 ? 0.55 : 0.05);
    b.atualizar(dt, Math.max(this.anda, Math.min(1, Math.abs(g) * 1.2) * THREE.MathUtils.smoothstep(Math.abs(g), 0.15, 0.4)), dt > 0 ? Math.hypot(r.position.x - x0, r.position.z - z0) / dt / this.m.tam : 0);
  }
}

export class Povo {
  private grupo = new THREE.Group();
  private vindo = new Map<string, Vizinho>();
  private pronto = false;
  private quantos = 5;
  private vista = -1;
  private h: Hora = hora();
  private quadro = 0;
  private vezes: Record<string, number> = {};
  private falando = 0;
  /** Quem veio para a frente contar uma história. */ private chamou: Vizinho | null = null;
  private baloes = new Map<string, THREE.Group>();
  private ligado = new WeakMap<THREE.Object3D, boolean>();
  private busca: { v: Vizinho; itens: { o: THREE.Group; p: THREE.Vector3; t: number; /** Quantas vezes ainda foge do dedo. */ foge?: number; para?: THREE.Vector3 }[]; falta: number; /** Faz parte da história dele. */ conto?: boolean } | null = null;
  /** O que as histórias já deixaram na rua. */
  private lembrancas = new Map<string, THREE.Group>();
  private avisou = false;
  readonly conto: Conto;
  constructor(private m: MesaPovo) {
    this.grupo.name = 'povo';
    m.cidade.add(this.grupo);
    const o = new Obra(); o.em(BAIRROS[CENTRO].x - 0.98, 0, -2.68, () => canteiroIgreja(o), 0.25, 1.1); this.grupo.add(o.fecha());
    this.conto = new Conto(m, { diz: (v, q) => this.diz(v, q), cabeca: (v, p) => this.cabeca(v, p), procura: (v) => this.procura(v), guarda: (id) => this.guarda(id), segue: (v) => { if (this.pertinho(v)) this.ouve(v, 'segue'); }, abre: (v) => { for (const q of this.vindo.values()) { const p = q.b.raiz.position; if (q !== v && (q.chamando || (!q.indo && Math.abs(p.z - 3.3) < 1 && Math.abs(p.x - BAIRROS[v.m.bairro].x) < 2))) q.volta(+(q.turno.faz === 'senta')); } }, adia: (v) => { this.adiou.add(v.m.id); this.espiada = 1.2; } });
    void buscaPovo().then(() => { this.pronto = true; }).catch(() => { /* sem sinal: a cidade fica como era */ });
  }
  /** Menos gente e menos pelo no celular simples. */
  forca(f: 0 | 1 | 2): void { this.quantos = [3, 4, 5][f]; pelagemDaRua([2, 3, 4][f]); this.arruma(); }
  /** O jogo está esperando a criança achar alguma coisa? */
  get ajudando(): boolean { return !!this.busca; }
  /** Os dois estão conversando de perto? */
  get proseando(): boolean { return this.conto.ativa; }
  get gente(): { id: string; raiz: THREE.Object3D; visivel: boolean }[] { return [...this.vindo.values()].map((v) => ({ id: v.m.id, raiz: v.b.raiz, visivel: v.b.raiz.visible })); }

  /** Quem está na rua: no celular simples vêm menos, e quem tem história para contar não fica de fora. */
  private escala: Morador[][] = [];
  private doBairro(k: number): Morador[] { return (this.escala[k] ??= (() => { const l = GENTE.filter((g) => g.bairro === k), quer = (g: Morador) => (g.id === this.vem?.id ? 4 : tarefa(this.m.e, g.id) ? 3 : capitulo(this.m.e, g.id) ? (this.m.e.lacos[g.id]?.c ? 2 : 1) : 0); return l.map((g, i) => [g, i] as const).sort((a, b) => quer(b[0]) - quer(a[0]) || a[1] - b[1]).slice(0, this.quantos).map(([g]) => g); })()); }
  private arruma(): void {
    const h = hora(); this.escala = [];
    if (h !== this.h) { this.h = h; this.conto.larga(); for (const v of this.vindo.values()) v.b.dispose(); this.vindo.clear(); this.chamou = null; this.larga(); }
    const sim = new Set(BAIRROS.flatMap((_, k) => this.doBairro(k).map((g) => g.id)));
    for (const [id, v] of this.vindo) if (!sim.has(id)) { v.b.dispose(); this.vindo.delete(id); }
  }
  /** Chegou num lugar (ou num bairro): quem estava conversando se despede. */
  chega(): void { this.vista = -1; this.adiou.clear(); this.vem = null; this.conto.larga(); this.arruma(); this.lembra(); if (this.busca && !this.m.ligado()) this.larga(); }
  /** As lembranças das histórias que já terminaram. */
  private lembra(): void {
    const { lacos } = this.m.e;
    for (const [id, g] of this.lembrancas) if (lacos[id]?.c !== CAPITULOS) { solta3D(g); this.lembrancas.delete(id); }
    for (const id of Object.keys(LEMBRANCAS)) if (lacos[id]?.c === CAPITULOS && !this.lembrancas.has(id)) this.guarda(id);
  }
  private guarda(id: string): THREE.Group {
    const l = this.m.e.lacos[id], g = lembranca(id, terminouHa(l)), b = GENTE.find((q) => q.id === id)!.bairro;
    poeLembranca(g, id, b); g.userData.bairro = b; this.grupo.add(g); this.lembrancas.set(id, g);
    return g;
  }
  /** Quem ela acabou de ajudar e já vai continuar a história; `t` é quanto ainda se espera por ele. */
  private vem: { id: string; t: number } | null = null;
  /** Quem ouviu um "depois" nesta visita: espera com o balão, sem ir atrás dela. */
  private adiou = new Set<string>();
  /** Ela voltou da tarefa: assim que ele aparece na rua, conta a parte seguinte. */
  continua(id: string): void { this.vem = { id, t: 12 }; this.avisou = true; this.arruma(); }
  private pertinho(v: Vizinho): boolean { const rua = this.m.rua(); return this.m.ligado() && !!rua && !rua.andando && !rua.editando && !this.busca && !this.conto.ativa && this.vindo.get(v.m.id) === v && v.m.bairro === rua.bairro && v.b.raiz.visible; }
  /** Ele fala o que falta: repete o pedido da tarefa ou conta o próximo capítulo. */
  private ouve(v: Vizinho, como: 'volta' | 'segue' | '' = ''): void { const { e } = this.m, t = tarefa(e, v.m.id), c = capitulo(e, v.m.id); if (t) void this.conto.comeca(v, t, 'pede'); else if (c) void this.conto.comeca(v, c, como); }
  private larga(): void { this.busca?.itens.forEach((i) => solta3D(i.o)); this.busca = null; }

  passo(dt: number): void {
    const rua = this.m.rua(), sim = this.pronto && this.m.ligado() && !!rua && !rua.editando;
    this.grupo.visible = sim;
    if (!sim || !rua) return;
    this.passou = dt; this.quadro += dt * 60; this.falando -= dt; this.conto.passo(dt);
    for (const g of this.lembrancas.values()) { g.visible = Math.abs(g.position.x - rua.longe) < 5.6; if (g.visible) chao.aqui(g, g.position.x, g.position.z, 0.2); }
    // meia largura da rua que cabe na tela, com folga
    const meia = 3.1 + Math.max(0, this.m.cam.aspect - 0.56) * 7, capi = this.m.capi.raiz.position, eu = V.set(capi.x + rua.longe, 0, capi.z);
    const coisa = this.conto.mostrando;
    let livre = true;
    for (let k = 0; k < BAIRROS.length; k++) {
      const perto = Math.abs(BAIRROS[k].x - rua.longe) < meia + 3.2;
      for (const g of this.doBairro(k)) {
        let v = this.vindo.get(g.id);
        if (!v && perto && livre) { livre = false; v = new Vizinho(g, this.h); this.vindo.set(g.id, v); this.grupo.add(v.b.raiz); }
        if (!v) continue;
        // só sai de cena quem já passou inteiro da beirada da tela
        const a = v.b.raiz.position, fundo = Math.hypot(this.m.cam.position.y - 0.8, this.m.cam.position.z - a.z);
        const vis = perto && Math.abs(a.x - rua.longe - this.m.cam.position.x) < Math.max(meia + 0.4, fundo * Math.tan((this.m.cam.fov * Math.PI) / 360) * this.m.cam.aspect + 1.05);
        // quando a câmera mostra a lembrança de perto, ninguém fica no meio do caminho
        const c = this.m.cam.position, na = coisa && a.z > coisa.z + 0.05 && a.z < c.z ? (a.z - coisa.z) / (c.z - coisa.z) : -1;
        v.b.raiz.visible = vis && !(na > 0 && Math.abs(a.x - rua.longe - (coisa!.x + (c.x - coisa!.x) * na)) < 0.58);
        if (vis) v.passo(dt, eu, v.turno.com ? this.vindo.get(v.turno.com) : undefined);
      }
    }
    if (rua.bairro !== this.vista && !rua.andando) {
      this.vista = rua.bairro;
      if (this.busca && this.busca.v.m.bairro !== this.vista) this.larga();
      // alguém dá oi para quem chegou
      const l = [...this.vindo.values()].filter((v) => v.m.bairro === this.vista), quer = this.chama();
      // quem tem história para contar, ou o amigo mais antigo, é quem dá oi primeiro
      if (l.length) (l.find((v) => v === quer) ?? l.sort((a, b) => amizade(this.m.e.lacos[b.m.id]) - amizade(this.m.e.lacos[a.m.id]) + Math.random() - 0.5)[0]).atende(1.6);
      if (quer && !this.avisou) { this.avisou = true; void this.m.falaCapi('viz_novo'); }
    }
    if (this.vem) { const v = this.vindo.get(this.vem.id); this.vem.t -= dt; if (v && this.pertinho(v)) { this.vem = null; this.ouve(v, 'volta'); } else if (this.vem.t <= 0) this.vem = null; }
    this.pedidos(rua.andando);
    this.junta(dt);
  }
  /** Quem do bairro quer contar a história agora: um de cada vez, começando por quem espera uma ajuda e depois por quem abre primeiro. */
  private chama(): Vizinho | null {
    if (!this.m.e.aprendeu) return null;
    const { e } = this.m, falta = (v: Vizinho) => +!!tarefa(e, v.m.id);
    return [...this.vindo.values()].filter((v) => v.m.bairro === this.vista && (falta(v) ? !this.adiou.has(v.m.id) : capitulo(e, v.m.id))).sort((a, b) => falta(b) - falta(a) || ABRE[a.m.id] - ABRE[b.m.id])[0] ?? null;
  }
  private olhada = 0; private espiada = 0; private passou = 0;
  /** Dá para ver e tocar em quem está neste ponto, ou tem um botão por cima? */
  private semBotao(x: number, z: number, tam: number): boolean {
    return [0.45, 0.95, 1.4].every((y) => { const q = D.set(x, y * tam, z).project(this.m.cam); return document.elementFromPoint(((q.x + 1) / 2) * innerWidth, ((1 - q.y) / 2) * innerHeight)?.id === 'tela'; });
  }
  /** Onde quem chama fica: na calçada de sempre, ou no primeiro canto sem botão por cima (celular deitado). */
  private aVista(lado: number, tam: number, quem?: Vizinho): [number, number] | undefined {
    const vago = (x: number, z: number): boolean => !quem || [...this.vindo.values()].every((v) => v === quem || Math.hypot(v.b.raiz.position.x - BAIRROS[quem.m.bairro].x - x, v.b.raiz.position.z - z) > 0.75);
    return ([[0.6, 1.7], [-0.6, 1.7], [1.7, 2.45], [-1.7, 2.45], [2.3, 2.45], [-2.3, 2.45], [3, 2.45], [-3, 2.45], [1.7, 3.6], [-1.7, 3.6]] as [number, number][]).map(([x, z]): [number, number] => [x * lado, z]).find(([x, z]) => vago(x, z) && this.semBotao(x, z, tam));
  }
  /** O balãozinho de quem quer contar uma coisa ou está precisando de ajuda hoje. */
  private pedidos(andando: boolean): void {
    const calmo = !this.busca && !this.vem && !andando && !this.conto.ativa, conta = calmo ? this.chama() : null;
    if (this.conto.ativa) this.chamou = null;
    else if (calmo && conta !== this.chamou && this.vista >= 0) {
      const v = this.chamou; if (v && this.vindo.get(v.m.id) === v && v.chamando) v.volta(+(v.turno.faz === 'senta'));
      this.chamou = conta;
      // quem tem história sai de trás das placas e vem para perto
      if (conta) { const k = BAIRROS[conta.m.bairro].x, l = conta.lar.x < k ? -1 : 1, [x, z] = this.aVista(l, conta.m.tam) ?? [0.6 * l, 1.7]; conta.chama(k + x, z); this.olhada = 1; }
    }
    // os botões mudaram de lugar (ou o celular virou): ele sai de trás deles
    if (calmo && conta && !conta.indo && !document.querySelector('#cortina') && (this.olhada -= this.passou) <= 0) {
      this.olhada = 1.5; const k = BAIRROS[conta.m.bairro].x, r = conta.b.raiz.position;
      if (!this.semBotao(r.x - k, r.z, conta.m.tam)) { const onde = this.aVista(r.x < k ? -1 : 1, conta.m.tam); if (onde) conta.chama(k + onde[0], onde[1]); }
    }
    // quem ficou para depois volta para o canto dele; se lá tem um botão por cima, espera onde dá para ver e tocar
    if (calmo && !document.querySelector('#cortina') && (this.espiada -= this.passou) <= 0) {
      this.espiada = 1.5;
      for (const v of this.vindo.values()) {
        if (v === conta || (v.indo && v.chamando) || v.m.bairro !== this.vista || !this.adiou.has(v.m.id) || !tarefa(this.m.e, v.m.id)) continue;
        const k = BAIRROS[v.m.bairro].x, r = v.indo ? v.lar : v.b.raiz.position; if (this.semBotao(r.x - k, r.z, v.m.tam)) continue;
        const onde = this.aVista(r.x < k ? -1 : 1, v.m.tam, v); if (onde) v.chama(k + onde[0], onde[1]);
      }
    }
    for (const v of this.vindo.values()) {
      const { id, ajuda } = v.m, t = tarefa(this.m.e, id), c = t || (v === conta ? capitulo(this.m.e, id) : 0);
      const quer = calmo && v.b.raiz.visible && !v.indo && v.m.bairro === this.vista ? (c ? `${t ? 't' : 'c'}${c}` : ajuda && !this.m.jaFez(`povo_${id}`) ? 'p' : '') : '';
      let b = this.baloes.get(id);
      if (quer && b?.userData.tipo !== quer) {
        if (b) solta3D(b);
        const o = new Obra(); if (c) recado(o, t ? 3 : c); else pedido(o, ajuda!.peca);
        b = o.fecha(); b.userData.tipo = quer; b.children[0].castShadow = false; b.scale.setScalar(c ? 0.8 : 0.62); this.grupo.add(b); this.baloes.set(id, b);
      }
      if (!b) continue;
      if (!!quer !== (this.ligado.get(b) ?? false)) { const q = b; this.ligado.set(b, !!quer); if (quer) { b.visible = true; nasce(b); } else some(b, 0.16, () => { q.visible = false; }); }
      if (b.visible) { const alto = v.m.raca === 'raposa' || v.m.raca === 'jumento' ? 2.55 : 2.35, sobe = c ? 0.045 : 0.025; b.position.copy(v.b.raiz.position).add(D.set(0.08, alto * v.m.tam + Math.sin(this.quadro * 0.06) * sobe, 0.05)); b.rotation.x = -0.4; }
    }
  }
  private junta(dt: number): void {
    if (!this.busca) return;
    const { v, itens } = this.busca;
    for (let i = itens.length - 1; i >= 0; i--) {
      const it = itens[i];
      if (it.para) {
        // escapou do dedo: rola até o outro canto
        const d = V.copy(it.para).sub(it.o.position).setY(0), q = d.length();
        if (q < 0.03) it.para = undefined; else { it.o.position.addScaledVector(d, Math.min(1, (dt * 2.4) / q)); it.o.position.y = 0.03; it.o.rotation.z -= dt * 9 * Math.sign(d.x || 1); continue; }
      }
      if (it.t < 0) { it.o.position.y = 0.03 + Math.abs(Math.sin(this.quadro * 0.05 + i)) * 0.07; it.o.rotation.y = Math.sin(this.quadro * 0.03 + i) * 0.5; continue; }
      it.t += dt / 0.6; const q = Math.min(1, it.t), a = v.b.raiz.position;
      it.o.position.set(it.p.x + (a.x - it.p.x) * q, 0.1 + Math.sin(q * Math.PI) * 0.9 + q * 0.45, it.p.z + (a.z + 0.2 - it.p.z) * q); it.o.scale.setScalar(1.35 * (1 - q * 0.5));
      if (q >= 1) { solta3D(it.o); itens.splice(i, 1); }
    }
    if (!itens.length && !this.busca.falta) {
      const { conto } = this.busca;
      this.busca = null;
      if (conto) {
        const fala = this.diz(v, 'h3f'); v.b.pular(); this.m.som.festa(); this.m.capi.agir('comemora');
        for (let i = 0; i < 6; i++) this.m.solta('coracao', this.cabeca(v, new THREE.Vector3()).add(D.set((Math.random() - 0.5) * 0.5, 0.05, 0.1)));
        this.conto.termina(v, 3, fala); return;
      }
      ajudou(this.m.e, v.m.id); this.m.mudou();
      const novo = this.m.umaVez(`povo_${v.m.id}`);
      this.diz(v, 'f'); v.b.pular(); this.m.som.festa(); this.m.alegra(8); this.m.premio(novo ? 6 : 2, novo ? 5 : 0);
      for (let i = 0; i < 5; i++) this.m.solta('coracao', this.cabeca(v, new THREE.Vector3()).add(D.set((Math.random() - 0.5) * 0.5, 0.05, 0.1)));
    }
  }
  private cabeca(v: Vizinho, out: THREE.Vector3): THREE.Vector3 { return out.copy(v.b.raiz.position).setX(v.b.raiz.position.x + this.m.cidade.position.x).setY(1.75 * v.m.tam); }
  private diz(v: Vizinho, qual: string): Promise<number> {
    document.querySelector<HTMLElement>('#fala')!.dataset.nome = v.m.nome;
    const perto = v.encara !== null;
    if (perto) v.b.falar(2.6); else v.atende(2.6);
    this.falando = 1.2;
    return this.m.fala(`${v.m.id}_${qual}`).then((d) => { if (d > 0) { v.atento = d + 0.3; v.b.falar(d - 0.2); } return d; });
  }
  /** Procura no chão pontos à vista, sem botão por cima. */
  private espalha(n: number): [number, number][] {
    const rua = this.m.rua()!, l = CHAO.map((p) => [Math.random(), p] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]), bons: [number, number][] = [];
    for (const [x, z] of l) {
      const q = D.set(x, 0.12, z).project(this.m.cam), [px, py] = [((q.x + 1) / 2) * innerWidth, ((1 - q.y) / 2) * innerHeight];
      const e = [[0, 0], [20, 0], [-20, 0], [0, 18], [0, -18]].map(([a, b]) => document.elementFromPoint(px + a, py + b));
      if (px < 26 || px > innerWidth - 26 || e.some((k) => !k || k.closest('button, header, footer, nav'))) continue;
      if ([...this.vindo.values()].some((v) => Math.hypot(v.b.raiz.position.x - rua.longe - x, v.b.raiz.position.z - z) < 0.42) || Math.hypot(this.m.capi.raiz.position.x - x, this.m.capi.raiz.position.z - z) < 0.55) continue;
      bons.push([x, z]); if (bons.length === n) break;
    }
    return bons;
  }
  private pede(v: Vizinho): void {
    const { peca, quantas } = v.m.ajuda!, rua = this.m.rua()!;
    const itens = this.espalha(quantas).map(([x, z], i) => {
      const o = new Obra(); PERDIDAS[peca](o, i); o.halo(0, 0.12, 0, 0xfff0b8, 0.75, 0, 0.35); const g = o.fecha(), p = new THREE.Vector3(x + rua.longe, 0.03, z); g.position.copy(p); g.scale.setScalar(1.35); this.grupo.add(g); return { o: g, p, t: -1 };
    });
    if (!itens.length) { void this.diz(v, 'a'); return; }
    this.busca = { v, itens, falta: itens.length };
    void this.diz(v, 'p'); this.m.som.toing();
  }
  /** O que se perdeu na história: mais coisas que no pedido de todo dia, e às vezes fogem do dedo. */
  private procura(v: Vizinho): boolean {
    const [peca, quantas, foge] = PERDEU[v.m.id], rua = this.m.rua(); if (!rua) return false;
    const faz = DA_HISTORIA[peca] ?? PERDIDAS[peca];
    const itens = this.espalha(quantas).map(([x, z], i) => {
      const o = new Obra(); faz(o, i); o.halo(0, 0.12, 0, 0xfff0b8, 0.75, 0, 0.35); const g = o.fecha(), p = new THREE.Vector3(x + rua.longe, 0.03, z); g.position.copy(p); g.scale.setScalar(1.35); this.grupo.add(g); nasce(g); return { o: g, p, t: -1, foge };
    });
    if (!itens.length) return false;
    this.busca = { v, itens, falta: itens.length, conto: true }; this.m.som.toing();
    return true;
  }
  /** Quem veio contar uma história, ou espera uma ajuda (o "!" no balão), passa na frente de tudo: do gatinho no pé dele e da loja atrás. */
  tocaQuemChama(raio: THREE.Ray): boolean {
    const rua = this.m.rua(); if (this.busca || !this.grupo.visible || !rua || rua.andando) return false;
    const q = [...this.vindo.values()].filter((v) => v.b.raiz.visible && v.m.bairro === rua.bairro && (v === this.chamou || !!tarefa(this.m.e, v.m.id)) && this.noDedo(raio, v)).sort((a, b) => +(b === this.chamou) - +(a === this.chamou))[0];
    if (!q) return false;
    if (this.falando > 0) return true;
    this.m.som.amigo(['coelho', 'ovelha', 'leao', 'jumento'].includes(q.m.raca) ? q.m.raca as 'coelho' : 'oi', 0.6); this.m.alegra(2);
    this.ouve(q); return true;
  }
  /** O dedo está nele, ou no balão dele? */
  private noDedo(raio: THREE.Ray, q: Vizinho): boolean {
    const r = q.b.raiz.position, b = this.baloes.get(q.m.id), x = r.x + this.m.cidade.position.x;
    return raio.intersectsBox(CX.setFromCenterAndSize(V.set(x, 0.95 * q.m.tam, r.z), D.set(0.95, 1.9, 0.9).multiplyScalar(q.m.tam))) || (!!b?.visible && raio.intersectsBox(CX.setFromCenterAndSize(V.set(x, b.position.y + 0.19, b.position.z), D.set(0.6, 0.55, 0.3))));
  }
  /** O dedo tocou em alguém ou em alguma coisa perdida? */
  toca(raio: THREE.Ray): boolean {
    const rua = this.m.rua();
    if (!this.grupo.visible || !rua || rua.andando) return false;
    const x0 = this.m.cidade.position.x;
    if (this.busca) {
      const it = this.busca.itens.filter((i) => i.t < 0).map((i) => ({ i, d: raio.distanceToPoint(V.copy(i.o.position).setX(i.o.position.x + x0).setY(0.15)) })).filter((q) => q.d < 0.4).sort((a, b) => a.d - b.d)[0]?.i;
      if (it?.para) return true;
      if (it?.foge) {
        const p = this.espalha(3).find(([x, z]) => Math.hypot(x + rua.longe - it.o.position.x, z - it.o.position.z) > 0.9);
        it.foge--; if (p) { it.para = new THREE.Vector3(p[0] + rua.longe, 0.03, p[1]); this.m.som.fx('boing', 0.5); return true; }
      }
      if (it) { it.t = 0; it.p.copy(it.o.position); this.busca.falta--; this.m.som.pegou(); this.m.solta('brilho', V.copy(it.p).setX(it.p.x + x0).clone()); return true; }
    }
    // dois juntos: vale o que está mais perto do dedo, e quem quer contar uma história leva vantagem
    const mira = (q: Vizinho): number => raio.distanceToPoint(V.set(q.b.raiz.position.x + x0, 0.95 * q.m.tam, q.b.raiz.position.z)) - (q.chamando ? 0.3 : 0);
    const v = [...this.vindo.values()].filter((q) => { const r = q.b.raiz; return r.visible && q.m.bairro === rua.bairro && raio.intersectsBox(CX.setFromCenterAndSize(V.set(r.position.x + x0, 1.1 * q.m.tam, r.position.z), D.copy(DESCE).multiplyScalar(q.m.tam))); }).sort((a, b) => mira(a) - mira(b))[0];
    // a lembrança do morador, quando o dedo está mais nela do que nele
    const lemb = [...this.lembrancas].filter(([, g]) => g.visible && Math.abs(g.position.x - rua.longe) < 3.4 && raio.intersectsBox(CX.setFromObject(g))).map(([id, g]) => { CX.setFromObject(g).getCenter(V); return { id, g, d: raio.distanceToPoint(V) }; }).sort((a, b) => a.d - b.d)[0];
    const nela = !!lemb && (!v || lemb.d < mira(v));
    const pedido = v || nela ? null : [...this.baloes].find(([id, b]) => b.visible && raio.intersectsBox(CX.setFromCenterAndSize(V.copy(b.position).setX(b.position.x + x0).setY(b.position.y + 0.19), D.set(0.5, 0.45, 0.3))) && this.vindo.has(id))?.[0];
    const quem = nela ? undefined : v ?? (pedido ? this.vindo.get(pedido) : undefined);
    if (!quem) {
      if (!nela) return false;
      if (this.falando > 0) return true;
      // a lembrança conta de novo o que aconteceu
      const { id, g } = lemb!, m = GENTE.find((q) => q.id === id)!;
      document.querySelector<HTMLElement>('#fala')!.dataset.nome = m.nome; this.falando = 2; void this.m.fala(`${id}_h4b`); this.m.som.fx('estrelas', 0.4);
      for (let i = 0; i < 4; i++) this.m.solta('brilho', V.copy(g.position).setX(g.position.x + x0).add(D.set((Math.random() - 0.5) * 0.5, 0.2 + Math.random() * 0.5, 0.2)).clone());
      return true;
    }
    if (this.falando > 0) return true;
    if (quem.indo && !quem.chamando) return true;
    const { id, ajuda, raca } = quem.m, n = (this.vezes[id] = (this.vezes[id] ?? -1) + 1), { e } = this.m;
    this.m.som.amigo(raca === 'coelho' || raca === 'ovelha' || raca === 'leao' || raca === 'jumento' ? raca : 'oi', 0.6); this.m.alegra(2);
    if (!this.busca && (quem === this.chama() || tarefa(e, id))) { this.ouve(quem); return true; }
    if (!n) this.m.solta('coracao', this.cabeca(quem, new THREE.Vector3()));
    // na terceira vez os dois brincam juntos; quem está de mão cheia dá pulinhos
    const junto = !this.busca && n % 3 === 2 && !this.m.capi.ocupada, ato = JUNTOS[(n + id.length) % JUNTOS.length];
    if (junto) { this.m.capi.agir(ato); if (quem.livre) setTimeout(() => quem.b.agir(ato), 250); else quem.b.pular(); this.m.alegra(4); } else this.m.capi.acenar();
    if (this.busca?.v === quem) void this.diz(quem, this.busca.conto ? 'h3p' : 'p');
    else if (ajuda && !this.busca && !this.m.jaFez(`povo_${id}`)) { laco(e, id).n++; this.pede(quem); }
    else { void this.diz(quem, escolhe(e, id, this.m.agora(), Math.random, (k) => temVoz('povo', `${id}_${k}`))); this.m.salva(); this.m.mudou(); }
    return true;
  }
}
const [V, D] = [new THREE.Vector3(), new THREE.Vector3()], CX = new THREE.Box3();
