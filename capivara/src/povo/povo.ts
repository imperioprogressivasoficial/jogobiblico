/** O povo da cidade: quem mora em cada bairro, a rotina de cada um, a conversa e as ajudinhas. Só o bairro à vista fica ligado. */
import * as THREE from 'three';
import './povo.css';
import type { Capivara } from '../capivara';
import { Obra, solta3D } from '../festas/obra';
import type { Ato, Pose } from '../movimento';
import type { Som } from '../som';
import { nasce, some } from '../surge';
import { BAIRROS, CENTRO } from '../vila';
import { Bicho, buscaPovo, pelagemDaRua } from './bicho';
import { PERDIDAS, POSE, canteiroIgreja, pedido } from './coisas';
import { GENTE, hora, type Faz, type Hora, type Morador, type Turno } from './gente';

export interface MesaPovo {
  som: Som; capi: Capivara; cidade: THREE.Object3D; cam: THREE.PerspectiveCamera;
  /** Pode mostrar o povo agora? (na rua, sem arrumar a casa) */ ligado(): boolean;
  rua(): { longe: number; bairro: number; andando: boolean; editando: boolean } | null;
  fala(id: string): Promise<number>; premio(xp: number, moedas: number): void; alegra(q: number): void; umaVez(m: string): boolean; jaFez(m: string): boolean;
  /** Coração, brilho e afins a partir de um ponto. */ solta(tipo: 'coracao' | 'brilho', p: THREE.Vector3): void;
}
const POSES: Partial<Record<Faz, keyof typeof POSE>> = { varre: 'cabo', rastela: 'cabo', rega: 'regador', segura: 'abraca', le: 'abraca' };
/** O que ela e o morador fazem juntos. */
const JUNTOS: Ato[] = ['danca', 'palmas', 'gira', 'comemora'];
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
  /** Quanto o exercício manda nos braços (0 a 1): entra e sai aos poucos quando ele acena ou faz outra coisa. */ private forte = 1;
  constructor(readonly m: Morador, h: Hora) {
    this.turno = m[h];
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
    if (this.atento > 0) ry = this.olhaPara(capi.x * 0.5 + r.position.x * 0.5, 9);
    else {
      if (turno.faz === 'ora') b.reza = true;
      if (turno.faz === 'passeia') {
        const [x, z] = turno.rota![this.no], cx = BAIRROS[this.m.bairro].x + x, dx = cx - r.position.x, dz = z - r.position.z, d = Math.hypot(dx, dz);
        const perto = Math.hypot(capi.x - r.position.x, capi.z - r.position.z) < 0.8;
        if (perto) { ry = this.olhaPara(capi.x, capi.z); this.espera = Math.max(this.espera, 0.6); }
        if (this.espera > 0) { this.espera -= dt; if (!perto) ry = this.no ? 0.4 : -0.1; if (this.espera <= 0) this.vez++; }
        else if (d < 0.05) { this.no = (this.no + 1) % turno.rota!.length; this.espera = 2.2 + Math.random() * 2.5; if (!this.pose) b.agir('olha'); else this.tchau = 1.7; }
        else { ry = Math.atan2(dx, dz); const v = 0.42 * dt * Math.min(1, this.anda * 1.4 + 0.15); mexe = 1; const falta = Math.abs(Math.atan2(Math.sin(ry - r.rotation.y), Math.cos(ry - r.rotation.y))); if (falta < 0.9) { r.position.x += (dx / d) * Math.min(d, v); r.position.z += (dz / d) * Math.min(d, v); } }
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
    this.anda += (mexe - this.anda) * (1 - Math.exp(-dt * 7));
    const g = Math.atan2(Math.sin(ry - r.rotation.y), Math.cos(ry - r.rotation.y)); r.rotation.y += g * (1 - Math.exp(-dt * 5));
    b.olhar.set(this.atento > 0 ? 0 : Math.sin(this.t * 0.37) * 0.5, this.atento > 0 ? 0.55 : 0.05);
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
  private baloes = new Map<string, THREE.Group>();
  private ligado = new WeakMap<THREE.Object3D, boolean>();
  private busca: { v: Vizinho; itens: { o: THREE.Group; p: THREE.Vector3; t: number }[]; falta: number } | null = null;
  constructor(private m: MesaPovo) {
    this.grupo.name = 'povo';
    m.cidade.add(this.grupo);
    const o = new Obra(); o.em(BAIRROS[CENTRO].x - 0.98, 0, -2.68, () => canteiroIgreja(o), 0.25, 1.1); this.grupo.add(o.fecha());
    void buscaPovo().then(() => { this.pronto = true; }).catch(() => { /* sem sinal: a cidade fica como era */ });
  }
  /** Menos gente e menos pelo no celular simples. */
  forca(f: 0 | 1 | 2): void { this.quantos = [3, 4, 5][f]; pelagemDaRua([2, 3, 4][f]); this.arruma(); }
  /** O jogo está esperando a criança achar alguma coisa? */
  get ajudando(): boolean { return !!this.busca; }
  get gente(): { id: string; raiz: THREE.Object3D; visivel: boolean }[] { return [...this.vindo.values()].map((v) => ({ id: v.m.id, raiz: v.b.raiz, visivel: v.b.raiz.visible })); }

  private doBairro(k: number): Morador[] { return GENTE.filter((g) => g.bairro === k).slice(0, this.quantos); }
  private arruma(): void {
    const h = hora();
    if (h !== this.h) { this.h = h; for (const v of this.vindo.values()) v.b.dispose(); this.vindo.clear(); this.larga(); }
    const sim = new Set(BAIRROS.flatMap((_, k) => this.doBairro(k).map((g) => g.id)));
    for (const [id, v] of this.vindo) if (!sim.has(id)) { v.b.dispose(); this.vindo.delete(id); }
  }
  /** Chegou num lugar (ou num bairro): quem estava conversando se despede. */
  chega(): void { this.vista = -1; this.arruma(); if (this.busca && !this.m.ligado()) this.larga(); }
  private larga(): void { this.busca?.itens.forEach((i) => solta3D(i.o)); this.busca = null; }

  passo(dt: number): void {
    const rua = this.m.rua(), sim = this.pronto && this.m.ligado() && !!rua && !rua.editando;
    this.grupo.visible = sim;
    if (!sim || !rua) return;
    this.quadro += dt * 60; this.falando -= dt;
    // meia largura da rua que cabe na tela, com folga
    const meia = 3.1 + Math.max(0, this.m.cam.aspect - 0.56) * 7, capi = this.m.capi.raiz.position, eu = V.set(capi.x + rua.longe, 0, capi.z);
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
        v.b.raiz.visible = vis;
        if (vis) v.passo(dt, eu, v.turno.com ? this.vindo.get(v.turno.com) : undefined);
      }
    }
    if (rua.bairro !== this.vista && !rua.andando) {
      this.vista = rua.bairro;
      if (this.busca && this.busca.v.m.bairro !== this.vista) this.larga();
      // alguém dá oi para quem chegou
      const l = [...this.vindo.values()].filter((v) => v.m.bairro === this.vista); if (l.length) l[Math.floor(Math.random() * l.length)].atende(1.6);
    }
    this.pedidos(rua.andando);
    this.junta(dt);
  }
  /** O balãozinho de quem está precisando de ajuda hoje. */
  private pedidos(andando: boolean): void {
    for (const v of this.vindo.values()) {
      if (!v.m.ajuda) continue;
      let b = this.baloes.get(v.m.id);
      const quer = !this.busca && !andando && v.b.raiz.visible && v.m.bairro === this.vista && !this.m.jaFez(`povo_${v.m.id}`);
      if (quer && !b) { const o = new Obra(); pedido(o, v.m.ajuda.peca); b = o.fecha(); b.children[0].castShadow = false; b.scale.setScalar(0.62); this.grupo.add(b); this.baloes.set(v.m.id, b); }
      if (!b) continue;
      if (quer !== (this.ligado.get(b) ?? false)) { this.ligado.set(b, quer); if (quer) { b.visible = true; nasce(b); } else some(b, 0.16, () => { b!.visible = false; }); }
      if (b.visible) { const alto = v.m.raca === 'raposa' || v.m.raca === 'jumento' ? 2.3 : 2.1; b.position.copy(v.b.raiz.position).add(D.set(0.08, alto * v.m.tam + Math.sin(this.quadro * 0.06) * 0.025, 0.05)); b.rotation.x = -0.4; }
    }
  }
  private junta(dt: number): void {
    if (!this.busca) return;
    const { v, itens } = this.busca;
    for (let i = itens.length - 1; i >= 0; i--) {
      const it = itens[i];
      if (it.t < 0) { it.o.position.y = 0.03 + Math.abs(Math.sin(this.quadro * 0.05 + i)) * 0.07; it.o.rotation.y = Math.sin(this.quadro * 0.03 + i) * 0.5; continue; }
      it.t += dt / 0.6; const q = Math.min(1, it.t), a = v.b.raiz.position;
      it.o.position.set(it.p.x + (a.x - it.p.x) * q, 0.1 + Math.sin(q * Math.PI) * 0.9 + q * 0.45, it.p.z + (a.z + 0.2 - it.p.z) * q); it.o.scale.setScalar(1.35 * (1 - q * 0.5));
      if (q >= 1) { solta3D(it.o); itens.splice(i, 1); }
    }
    if (!itens.length && !this.busca.falta) {
      this.busca = null;
      const novo = this.m.umaVez(`povo_${v.m.id}`);
      this.diz(v, 'f'); v.b.pular(); this.m.som.festa(); this.m.alegra(8); this.m.premio(novo ? 6 : 2, novo ? 5 : 0);
      for (let i = 0; i < 5; i++) this.m.solta('coracao', this.cabeca(v, new THREE.Vector3()).add(D.set((Math.random() - 0.5) * 0.5, 0.05, 0.1)));
    }
  }
  private cabeca(v: Vizinho, out: THREE.Vector3): THREE.Vector3 { return out.copy(v.b.raiz.position).setX(v.b.raiz.position.x + this.m.cidade.position.x).setY(1.75 * v.m.tam); }
  private diz(v: Vizinho, qual: string): void {
    document.querySelector<HTMLElement>('#fala')!.dataset.nome = v.m.nome;
    v.atende(2.6); this.falando = 1.2;
    void this.m.fala(`${v.m.id}_${qual}`).then((d) => { if (d > 0) { v.atento = d + 0.3; v.b.falar(d - 0.2); } });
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
    if (!itens.length) { this.diz(v, 'a'); return; }
    this.busca = { v, itens, falta: itens.length };
    this.diz(v, 'p'); this.m.som.toing();
  }
  /** O dedo tocou em alguém ou em alguma coisa perdida? */
  toca(raio: THREE.Ray): boolean {
    const rua = this.m.rua();
    if (!this.grupo.visible || !rua || rua.andando) return false;
    const x0 = this.m.cidade.position.x;
    if (this.busca) {
      const it = this.busca.itens.filter((i) => i.t < 0).map((i) => ({ i, d: raio.distanceToPoint(V.copy(i.o.position).setX(i.o.position.x + x0).setY(0.15)) })).filter((q) => q.d < 0.4).sort((a, b) => a.d - b.d)[0]?.i;
      if (it) { it.t = 0; it.p.copy(it.o.position); this.busca.falta--; this.m.som.pegou(); this.m.solta('brilho', V.copy(it.p).setX(it.p.x + x0).clone()); return true; }
    }
    const v = [...this.vindo.values()].filter((q) => { const r = q.b.raiz; return r.visible && q.m.bairro === rua.bairro && raio.intersectsBox(CX.setFromCenterAndSize(V.set(r.position.x + x0, 1.1 * q.m.tam, r.position.z), D.copy(DESCE).multiplyScalar(q.m.tam))); }).sort((a, b) => b.b.raiz.position.z - a.b.raiz.position.z)[0];
    const pedido = v ? null : [...this.baloes].find(([id, b]) => b.visible && raio.intersectsBox(CX.setFromCenterAndSize(V.copy(b.position).setX(b.position.x + x0).setY(b.position.y + 0.19), D.set(0.5, 0.45, 0.3))) && this.vindo.has(id))?.[0];
    const quem = v ?? (pedido ? this.vindo.get(pedido) : undefined);
    if (!quem) return false;
    if (this.falando > 0) return true;
    const { id, ajuda, raca } = quem.m, n = (this.vezes[id] = (this.vezes[id] ?? -1) + 1);
    this.m.som.amigo(raca === 'coelho' || raca === 'ovelha' || raca === 'leao' || raca === 'jumento' ? raca : 'oi', 0.6); this.m.alegra(2);
    if (!n) this.m.solta('coracao', this.cabeca(quem, new THREE.Vector3()));
    // na terceira vez os dois brincam juntos; quem está de mão cheia dá pulinhos
    const junto = !this.busca && n % 3 === 2 && !this.m.capi.ocupada, ato = JUNTOS[(n + id.length) % JUNTOS.length];
    if (junto) { this.m.capi.agir(ato); if (quem.livre) setTimeout(() => quem.b.agir(ato), 250); else quem.b.pular(); this.m.alegra(4); } else this.m.capi.acenar();
    if (this.busca?.v === quem) this.diz(quem, 'p');
    else if (ajuda && !this.busca && !this.m.jaFez(`povo_${id}`)) this.pede(quem);
    else this.diz(quem, n % 3 === 0 && this.h === 'noite' ? 'n' : ['oi', 'a', 'b'][n % 3]);
    return true;
  }
}
const [V, D] = [new THREE.Vector3(), new THREE.Vector3()], CX = new THREE.Box3();
