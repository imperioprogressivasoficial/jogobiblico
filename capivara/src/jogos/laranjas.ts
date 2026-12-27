/** Laranjas na cesta: elas balançam no galho, caem, a capibara apanha e põe na cesta, que vai enchendo de verdade. */
import * as THREE from 'three';
import { modelo } from '../cenarios';
import { some } from '../surge';
import { Ator, escalaDela, foraDe, puxa, suave } from './ator';
import type { Jogo, Palco, Partida } from './nucleo';
import { cesta, copa, lugares, tronco } from './pecas';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
type Tipo = 'laranja' | 'ouro' | 'melancia' | 'cacto';
interface Cai { o: THREE.Object3D; tipo: Tipo; t: number; estado: 'balanca' | 'cai' | 'mao' | 'chao' | 'boca'; v: THREE.Vector3; tam: number; lado: 1 | -1; galho: number; giro: number; vaga: number; de: THREE.Vector3; subiu: boolean }
interface Solta { o: THREE.Object3D; t: number; de: THREE.Vector3; v: THREE.Vector3; volta: boolean }
type Amigo = 'ovelha' | 'coelho' | 'jumento' | 'leao';

/** Frutas que cada fase pede. */
const METAS = [[8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20], [12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 24, 26], [15, 16, 17, 18, 20, 21, 22, 24, 26, 28, 30, 32]];
/** Quanto pode cair no chão (parte da meta) para três e para duas estrelas. */
const CAPRICHO = [[0.15, 0.5], [0.1, 0.4], [0.07, 0.3]];
const VISITAS: Amigo[][] = [['ovelha'], ['coelho'], ['jumento'], ['leao'], ['ovelha', 'jumento'], ['coelho', 'leao']];
const PONTOS: Record<Tipo, number> = { laranja: 1, ouro: 5, melancia: 3, cacto: 0 };
const TAM: Record<Tipo, number> = { laranja: 0.33, ouro: 0.37, melancia: 0.5, cacto: 0.6 };
const FRUTA = 0.245;
/** Os amigos ficam um passo atrás dela. */
const Z_AMIGO = -0.92;

let palha: THREE.Group | null = null;
const ramos: THREE.Group[] = [];
let arvore: THREE.Group | null = null;
function laranjeira(): THREE.Group {
  if (arvore) return arvore;
  arvore = new THREE.Group();
  arvore.add(
    tronco([v3(-0.15, -0.1, -1.7), v3(0.05, 1.2, -1.75), v3(-0.12, 2.6, -1.6), v3(0.1, 4.2, -1.2)], 0.34, 0.2),
    tronco([v3(-0.06, 2.5, -1.62), v3(-0.9, 3.4, -1.2), v3(-1.7, 4.3, -0.7)], 0.17, 0.08), tronco([v3(-0.02, 2.7, -1.6), v3(0.9, 3.5, -1.2), v3(1.8, 4.4, -0.7)], 0.17, 0.08),
    copa([[-2.5, 4.55, -0.7, 0.95], [-1.45, 4.75, -0.35, 0.95], [-0.45, 4.6, -0.5, 0.92], [0.6, 4.75, -0.35, 0.96], [1.6, 4.6, -0.5, 0.94], [2.6, 4.7, -0.7, 0.98], [-1.0, 5.45, -0.9, 1.1], [0.9, 5.5, -0.9, 1.1], [-2.6, 5.5, -1, 1.1], [2.7, 5.6, -1, 1.1], [-3.6, 4.9, -1, 1.05], [3.7, 5, -1, 1.05]], 190),
  );
  return arvore;
}

export const laranjas: Jogo = { id: 'laranjas', tipo: 'agilidade', nome: 'Laranjas na cesta', abre: 1, foco: 58, icone: 'laranja', cria: (p) => new Colheita(p) };

export class Colheita implements Partida {
  itens: Cai[] = [];
  private soltas: Solta[] = [];
  /** Quanto o quadril vira a mais do que o peito quando ela corre de lado. */
  private quadril = 0;
  naCesta = 0;
  perdidas = 0;
  private quantos = 0;
  readonly total: number;
  x = 0;
  private prox = 1.6;
  private vagas: { x: number; y: number; z: number; o: THREE.Object3D | null; t: number; ramo: THREE.Object3D }[] = [];
  private largura = 1.4;
  private readonly cesta = new THREE.Group();
  private readonly monte = new THREE.Group();
  private readonly lugar = lugares(0.47, FRUTA);
  private mola = { x: 0, v: 0 };
  private braco = [0, 0];
  private susto = 0;
  private ergue = 0;
  private salto = -1;
  private visita: Visita | null = null;
  private fila: Amigo[];
  private andou = 0;
  private vel = 0;
  private ultimoX = 0;
  private festa = -1;
  private torcida: Ator[] = [];
  private ensinou = false;
  /** Uma visita em andamento muda o que cai e onde. */
  chuva = 0;

  constructor(readonly p: Palco) {
    const { m, nivel, fase } = p;
    this.total = METAS[nivel][fase];
    this.fila = [...VISITAS[fase % 6]];
    if ((nivel || fase > 5) && this.fila.length < 2) this.fila.push((['jumento', 'ovelha', 'coelho', 'leao'] as Amigo[]).find((a) => a !== this.fila[0])!);
    this.quantos = this.fila.length;
    p.meta(0, this.total);
    p.grupo.add(laranjeira());
    const c = m.capi;
    c.raiz.scale.setScalar(escalaDela(c, 1));
    c.raiz.position.set(0, 0, 0);
    c.raiz.rotation.set(0, 0, 0);
    this.cesta.add((palha ??= cesta()), this.monte);
    this.cesta.position.set(0, 0.42, 0.83);
    this.cesta.rotation.x = 0.16;
    c.peito.add(this.cesta);
    c.jeito = (q) => {
      q.cala(1);
      // o quadril e os pés viram para o lado da corrida; o peito, a cabeça e a cesta continuam de frente
      q.gira('corpo', 0, this.quadril, 0, true); q.gira('peito', 0, -this.quadril, 0, true);
      const salto = this.salto >= 0 && this.salto < 0.12;
      if (salto) { q.move('qy', -0.15); q.move('estica', -0.08); }
      const alto = this.ergue;
      for (const l of [1, -1] as const) {
        const b = this.braco[l > 0 ? 0 : 1];
        // segura a cesta por baixo da borda; a mão livre sobe para apanhar
        q.braco(l, THREE.MathUtils.lerp(THREE.MathUtils.lerp(-0.3, 1.05, b), 1.5, alto), THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.32, 0.75, b), 0.5, alto), THREE.MathUtils.lerp(THREE.MathUtils.lerp(1.0, 0.1, b), 0.5, alto));
        q.mao(l, 0.1 + 0.35 * b, 0.35 - 0.25 * b);
      }
      q.gira('cabeca', -0.12 * Math.max(...this.braco) - 0.1 * alto + 0.12 * this.susto, 0, (this.braco[0] - this.braco[1]) * 0.12);
      q.gira('peito', -0.05 * Math.max(...this.braco), 0, 0);
    };
    const n = 9;
    this.vagas = Array.from({ length: n }, (_, i) => { const ramo = (ramos[i] ??= copa([[0, 0.3, -0.02, 0.17]], 15, undefined, 0.32)); p.grupo.add(ramo); return { x: ((i / (n - 1)) * 2 - 1), y: 3.74 + Math.sin(i * 2.4) * 0.13, z: 0.42, o: null, t: acaso(0, 0.6), ramo }; });
    if (p.primeira) p.fala('j_laranjas'); else p.fala(m.e.peso > 0.35 ? 'pesada' : 'jogo');
  }
  /** Quanto a partida já esquentou (0 a 1): cada laranja apanhada acelera um pouco. */
  get ritmo(): number { return Math.min(1, this.naCesta / this.total); }
  vista() {
    const { l, a } = this.p.m.medida;
    const alto = 5.25;
    this.largura = THREE.MathUtils.clamp((alto * l) / a / 2 - 0.5, 0.85, 2.3);
    return { alvo: v3(0, 2.02, 0), l: 2.7, a: alto, de: v3(0, 0.055, 1) };
  }
  dedo(_: string, d: { apertado: boolean; raio: THREE.Raycaster }): void {
    if (!d.apertado) return;
    const q = d.raio.ray.intersectPlane(new THREE.Plane(v3(0, 0, 1), -0.8), v3());
    if (q) this.x = THREE.MathUtils.clamp(q.x * 1.08, -this.largura, this.largura);
    if (this.p.t > 0.6) this.ensinou = true;
  }

  private forma(tipo: Tipo): THREE.Object3D {
    const o = modelo(`c_${tipo === 'ouro' ? 'laranja' : tipo}`, TAM[tipo]);
    // gira pelo meio da fruta, não pela base
    o.children[0].position.y = -0.47;
    if (tipo === 'ouro') o.traverse((k) => { if (k instanceof THREE.Mesh) { const m = (k.material = (k.material as THREE.MeshStandardMaterial).clone()); m.map = null; m.color.set(0xffc02a); m.roughness = 0.3; m.metalness = 0.45; m.emissive.set(0xffa000); m.emissiveIntensity = 0.3; } });
    return o;
  }
  /** Escolhe um galho perto o bastante para dar tempo de chegar. */
  private nasce(tipo: Tipo, perto?: number): void {
    const alcance = [1.5, 2.1, 3][this.p.nivel];
    const livres = this.vagas.map((g, i) => ({ g, i })).filter(({ g }) => g.o && g.t >= 1 && Math.abs(g.x * this.largura - this.ultimoX) <= alcance && Math.abs(g.x) * this.largura <= this.largura);
    if (!livres.length) return;
    const e = perto === undefined ? livres[Math.floor(Math.random() * livres.length)] : livres.sort((a, b) => Math.abs(a.g.x * this.largura - perto) - Math.abs(b.g.x * this.largura - perto))[0];
    let o = e.g.o!;
    const lugar = o.position.clone();
    if (tipo !== 'laranja') { some(o, 0.18); o = this.forma(tipo); o.position.copy(lugar); this.p.grupo.add(o); }
    e.g.o = null; e.g.t = -0.9;
    this.ultimoX = lugar.x;
    this.itens.push({ o, tipo, t: 0, estado: 'balanca', v: v3(), tam: TAM[tipo], lado: 1, galho: e.i, giro: acaso(-2, 2), vaga: -1, de: lugar, subiu: false });
  }
  private folhas(q: THREE.Vector3, n: number): void {
    for (let i = 0; i < n; i++) this.p.m.solta('migalha', q.clone().add(v3(acaso(-0.2, 0.2), acaso(-0.05, 0.1), 0.1)), 0.02, v3(acaso(-0.7, 0.7), acaso(-0.2, 0.5), 0.2), 0.8, 2.5);
  }
  private apanhou(it: Cai): void {
    const { m } = this.p;
    if (it.tipo === 'cacto') return this.espeta(it);
    it.estado = 'mao';
    it.t = 0;
    it.de.copy(it.o.position);
    it.vaga = Math.min(this.naCesta, this.lugar.length - 1);
    this.naCesta++;
    const mundo = it.o.position.clone();
    this.p.ganha(PONTOS[it.tipo], mundo, it.tipo === 'ouro' ? '#ffd23f' : it.tipo === 'melancia' ? '#ff8fa0' : '#ffb35c');
    this.p.meta(this.naCesta, this.total);
    if (it.tipo === 'laranja') m.som.pegou(); else m.som.bonus();
    if (it.tipo === 'ouro') for (let i = 0; i < 8; i++) m.solta('brilho', mundo.clone(), 0.06, v3(acaso(-1.4, 1.4), acaso(0.4, 1.8), 0.4), 0.8, 2);
  }
  /** O cacto cai na cesta: ela dá um pulinho e as laranjas saltam. No fácil todas voltam para dentro. */
  private espeta(it: Cai): void {
    const { m, nivel } = this.p;
    some(it.o, 0.14);
    this.itens.splice(this.itens.indexOf(it), 1);
    m.som.ai();
    this.p.fala('ai');
    this.susto = 1;
    this.salto = 0;
    this.mola.v -= 3;
    this.perdidas += 1;
    const fora = Math.min([0, 1, 2][nivel], Math.max(0, this.naCesta - 1));
    this.monte.children.slice().forEach((o, i, l) => {
      const foge = i >= l.length - fora;
      const de = o.position.clone();
      if (foge) { o.getWorldPosition(de); this.monte.remove(o); o.scale.setScalar(FRUTA * m.capi.raiz.scale.x * m.capi.tamanho); o.position.copy(de); this.p.grupo.add(o); this.naCesta--; }
      this.soltas.push({ o, t: -i * 0.012, de, v: foge ? v3(acaso(-1.8, 1.8), acaso(3.4, 4.2), acaso(0.6, 1.4)) : v3(0, acaso(2.2, 3.4), 0), volta: !foge });
    });
    this.p.meta(this.naCesta, this.total);
  }

  passo(dt: number): number {
    const { p } = this;
    const { m, nivel, fase } = p;
    const { capi, som } = m;
    const tam = capi.raiz.scale.x * capi.tamanho;

    // laranjas crescendo nos galhos
    for (const g of this.vagas) {
      if (g.t < 1) {
        g.t = Math.min(1, g.t + dt * 1.6);
        if (g.t > 0 && !g.o) { g.o = this.forma('laranja'); g.o.rotation.set(acaso(-0.2, 0.2), acaso(0, 6), acaso(-0.2, 0.2)); p.grupo.add(g.o); }
        if (g.o) g.o.scale.setScalar(TAM.laranja * Math.max(0.01, suave(0, 0.8, g.t) * (1 + 0.15 * Math.sin(g.t * Math.PI))));
      }
      g.ramo.position.set(g.x * this.largura, g.y + Math.sin(p.t * 1.3 + g.x * 5) * 0.015, g.z);
      g.ramo.rotation.z = Math.sin(p.t * 1.1 + g.x * 4) * 0.03;
      if (g.o) { g.o.position.set(g.x * this.largura, g.y + Math.sin(p.t * 1.3 + g.x * 5) * 0.015, g.z); g.o.visible = true; }
    }

    // ela corre até o dedo
    const antes = capi.raiz.position.x;
    const alvo = this.festa >= 0 ? 0 : this.x;
    // arranca com embalo e freia antes de chegar, em vez de sair voando no mesmo quadro
    const longe = alvo - antes, quer = Math.sign(longe) * Math.min(9.5, Math.abs(longe) * (11 - Math.abs(m.e.peso) * 4), Math.sqrt(120 * Math.abs(longe)));
    this.vel += THREE.MathUtils.clamp(quer - this.vel, -80 * dt, 80 * dt);
    capi.raiz.position.x += this.vel * dt;
    capi.raiz.rotation.y += (THREE.MathUtils.clamp(this.vel * 0.15, -0.7, 0.7) - capi.raiz.rotation.y) * puxa(dt, 10);
    this.quadril += (THREE.MathUtils.clamp(this.vel * 0.5, -1.25, 1.25) - THREE.MathUtils.clamp(this.vel * 0.15, -0.7, 0.7) - this.quadril) * puxa(dt, 9);
    if (this.salto >= 0) {
      this.salto += dt;
      const q = THREE.MathUtils.clamp((this.salto - 0.12) / 0.42, 0, 1);
      capi.raiz.position.y = 4 * q * (1 - q) * 0.42;
      if (q >= 1) { this.salto = -1; capi.freia(2.4); }
    }
    this.susto = Math.max(0, this.susto - dt * 1.4);

    // a cesta tem peso: afunda quando a fruta entra e balança quando ela corre
    const k = this.mola;
    k.v += (-k.x * 210 - k.v * 13) * dt;
    k.x += k.v * dt;
    this.cesta.position.y = 0.4 + k.x * 0.09 + this.ergue * 0.62;
    this.cesta.position.z = 0.83 + this.ergue * 0.06;
    this.cesta.rotation.z += (THREE.MathUtils.clamp(-this.vel * 0.035, -0.12, 0.12) - this.cesta.rotation.z) * puxa(dt, 8);

    if (this.festa < 0) this.solta(dt, nivel, fase);
    this.cai(dt, tam);
    this.pula(dt);
    this.visitas(dt);
    if (this.festa < 0 && this.naCesta >= this.total && !this.itens.some((i) => i.estado === 'mao')) this.encheu();
    if (this.festa >= 0) this.comemora(dt);
    if (p.primeira && !this.ensinou && this.festa < 0 && p.t > 0.7) {
      const q = capi.raiz.position.clone().setY(0.35).setZ(0.9);
      p.mao(q, q.clone().setX(q.x > 0.2 ? -this.largura : this.largura));
    } else p.mao(null);

    const perto = this.itens.filter((i) => i.estado === 'cai' && i.tipo !== 'cacto').sort((a, b) => a.o.position.y - b.o.position.y)[0];
    p.olhar.set(perto ? THREE.MathUtils.clamp((perto.o.position.x - capi.raiz.position.x) * 0.8, -1, 1) : 0, perto ? 0.8 : 0.3);
    capi.abrirBoca(this.festa >= 0 || (perto && perto.o.position.y < 2.6 && Math.abs(perto.o.position.x - capi.raiz.position.x) < 0.8) ? 0.6 : 0);
    if (Math.abs(this.vel) > 2 && (this.andou += dt * Math.abs(this.vel)) > 1.5) { this.andou = 0; som.fx('folha1', 0.18, 1.3); }
    return this.festa >= 0 && Math.abs(this.vel) < 0.3 ? 0 : Math.min(1, Math.abs(this.vel) * 0.45);
  }

  private solta(dt: number, nivel: number, fase: number): void {
    this.prox -= dt;
    if (this.prox > 0) return;
    const r = this.ritmo;
    const ativos = this.itens.filter((i) => i.estado === 'cai' || i.estado === 'balanca').length;
    if (this.chuva > 0) { this.chuva--; this.prox = 0.42; this.nasce('laranja'); return; }
    if (ativos >= [2, 3, 5][nivel]) { this.prox = 0.15; return; }
    const s = Math.random();
    const cactos = nivel === 0 ? (fase < 3 ? 0 : 0.07 + fase * 0.003) : nivel === 1 ? 0.1 + fase * 0.008 : 0.17 + fase * 0.01;
    const podeCacto = !this.itens.some((i) => i.tipo === 'cacto') && this.p.t > 5;
    this.nasce(podeCacto && s < cactos ? 'cacto' : s > 0.95 ? 'ouro' : s > 0.88 ? 'melancia' : 'laranja', this.visita?.quer());
    this.prox = THREE.MathUtils.lerp([1.75, 1.2, 0.92][nivel], [1.1, 0.68, 0.46][nivel], r) - fase * 0.012;
  }

  private cai(dt: number, tam: number): void {
    const { p } = this;
    const { capi, som } = p.m;
    const vmax = THREE.MathUtils.lerp([1.35, 1.95, 2.5][p.nivel], [2.0, 3.1, 4.1][p.nivel], this.ritmo) + p.fase * 0.03;
    const aviso = [0.75, 0.55, 0.4][p.nivel];
    const raio = [0.72, 0.62, 0.55][p.nivel];
    const cx = capi.raiz.position.x;
    const quer = [0, 0];
    for (let i = this.itens.length - 1; i >= 0; i--) {
      const it = this.itens[i];
      const o = it.o;
      it.t += dt;
      if (it.estado === 'balanca') {
        // antes de cair ela balança no galho, para dar tempo de ver
        const u = it.t / aviso;
        o.scale.setScalar(it.tam * (it.tipo === 'laranja' ? 1 : suave(0, 0.5, u)));
        o.position.set(it.de.x + Math.sin(it.t * 24) * 0.035 * suave(0, 0.4, u), it.de.y - 0.1 * suave(0.6, 1, u), it.de.z);
        o.rotation.z = Math.sin(it.t * 24 + 0.6) * 0.22 * suave(0, 0.4, u);
        if (u >= 1) { it.estado = 'cai'; it.t = 0; this.folhas(o.position, 3); som.cai(); }
      } else if (it.estado === 'cai') {
        it.v.y = Math.max(-vmax * (it.tipo === 'melancia' ? 0.85 : 1), it.v.y - 6.5 * dt);
        if (it.v.x && it.v.y < -0.6) it.v.x -= it.v.x * puxa(dt, 5);
        o.position.addScaledVector(it.v, dt);
        o.position.z += ((this.visita?.debaixo(it) ? Z_AMIGO + 0.15 : 0.95 * tam) - o.position.z) * puxa(dt, 8);
        foraDe(capi, o.position, 0.42 * it.tam, 0, 1); // cai pela frente do focinho
        if (it.tipo !== 'cacto') o.rotation.z += dt * it.giro; else o.rotation.z = Math.sin(it.t * 5) * 0.12;
        if (it.tipo === 'ouro' && Math.random() < dt * 14) p.m.solta('brilho', o.position.clone().add(v3(acaso(-0.15, 0.15), 0.1, 0)), 0.035, v3(0, 0.2, 0), 0.6);
        if (this.visita?.pega(it)) continue;
        const dx = o.position.x - cx;
        const y = o.position.y;
        const alcance = raio + 0.25;
        if (it.tipo !== 'cacto' && it.v.y < 0 && Math.abs(dx) < alcance && y < 1.55 * tam + 0.9 && y > 0.8 * tam) quer[dx >= 0 ? 0 : 1] = 1;
        it.lado = dx >= 0 ? 1 : -1;
        if (it.v.y < 0 && y < 1.5 * tam && y > 0.75 * tam && Math.abs(dx) < (it.tipo === 'cacto' ? 0.42 : raio)) this.apanhou(it);
        else if (y < 0.14) {
          it.estado = 'chao'; it.t = 0;
          if (it.tipo !== 'cacto') { this.perdidas++; som.escapou(); }
          it.v.set(acaso(-0.7, 0.7), 2.1, acaso(0.5, 1.1));
          o.position.y = 0.14;
        }
      } else if (it.estado === 'mao') {
        // encosta na mão e faz um arco até o lugar dela no monte
        const fim = this.lugar[it.vaga].clone();
        this.monte.localToWorld(fim);
        const mao = capi.pontoMao(it.lado, v3());
        const a = Math.min(1, it.t / 0.09);
        const b = suave(0.09, 0.36, it.t);
        quer[it.lado > 0 ? 0 : 1] = b < 0.4 ? 1 : 0;
        const meio = it.de.clone().lerp(mao.add(v3(0, 0.12, 0.1)), a * 0.7);
        o.position.lerpVectors(meio, fim, b);
        o.position.y += Math.sin(b * Math.PI) * 0.22;
        if (b < 0.85) foraDe(capi, o.position, 0.42 * it.tam, 0, 1);
        o.scale.setScalar(THREE.MathUtils.lerp(it.tam, FRUTA * tam * (it.tipo === 'melancia' ? 1.25 : 1), b));
        if (it.t >= 0.36) this.guarda(it, i);
      } else if (it.estado === 'chao') {
        it.v.y -= 9 * dt;
        o.position.addScaledVector(it.v, dt);
        o.rotation.x += dt * 5;
        if (o.position.y < 0.14) { o.position.y = 0.14; it.v.y = it.v.y < -0.8 ? -it.v.y * 0.45 : 0; }
        o.scale.setScalar(it.tam * (1 - suave(1.1, 1.5, it.t)));
        if (it.t > 1.5) { p.grupo.remove(o); this.itens.splice(i, 1); }
      }
    }
    for (const l of [0, 1]) this.braco[l] += (quer[l] - this.braco[l]) * puxa(dt, quer[l] ? 16 : 11);
  }
  private guarda(it: Cai, i: number): void {
    const { som } = this.p.m;
    this.itens.splice(i, 1);
    this.p.grupo.remove(it.o);
    this.monte.add(it.o);
    it.o.position.copy(this.lugar[it.vaga]);
    it.o.scale.setScalar(FRUTA * (it.tipo === 'melancia' ? 1.25 : 1));
    it.o.rotation.set(acaso(-0.5, 0.5), acaso(0, 6), acaso(-0.5, 0.5));
    this.mola.v -= 1.5;
    som.fx('cesta', 0.3, acaso(0.95, 1.15));
    // as vizinhas dão um pulinho com a batida
    for (const o of this.monte.children) if (o !== it.o && o.position.distanceTo(it.o.position) < 0.3 && !this.soltas.some((s) => s.o === o)) this.soltas.push({ o, t: 0, de: o.position.clone(), v: v3(0, acaso(0.35, 0.7), 0), volta: true });
  }
  /** Frutas que saltaram da cesta: voltam para o lugar ou rolam para fora. */
  private pula(dt: number): void {
    for (let i = this.soltas.length - 1; i >= 0; i--) {
      const s = this.soltas[i];
      s.t += dt;
      if (s.t < 0) continue;
      const y = s.v.y * s.t - 4.9 * s.t * s.t;
      if (s.volta) { s.o.position.set(s.de.x, s.de.y + Math.max(0, y), s.de.z); s.o.rotation.x += dt * s.v.y; if (y <= 0 && s.t > 0.02) { s.o.position.copy(s.de); this.soltas.splice(i, 1); } continue; }
      s.o.position.set(s.de.x + s.v.x * s.t, Math.max(0.12, s.de.y + y), s.de.z + s.v.z * s.t);
      s.o.rotation.z -= dt * 6;
      if (s.t > 1.3) { some(s.o, 0.2); this.soltas.splice(i, 1); }
    }
  }
  private visitas(dt: number): void {
    if (this.visita) { this.visita.passo(dt); if (this.visita.foi) { this.visita.sai(); this.visita = null; } return; }
    if (!this.fila.length || this.festa >= 0) return;
    const parte = METAS[this.p.nivel][this.p.fase];
    const hora = this.fila.length === this.quantos ? 0.22 : 0.62;
    if (this.naCesta < parte * hora && this.p.t < (hora < 0.5 ? 16 : 34)) return;
    this.visita = new Visita(this, this.fila.shift()!);
  }
  get larguraAgora(): number { return this.largura; }
  tremor(): void { this.mola.v -= 1.2; }
  chora(q: THREE.Vector3): void { this.folhas(q, 6); }
  fazOuro(): void { this.nasce('ouro'); this.nasce('ouro'); }

  private encheu(): void {
    const { m } = this.p;
    this.festa = 0;
    m.som.festa();
    this.p.fala('j_encheu');
    // os amigos correm para ver a cesta cheia
    const ja = this.visita?.festeja();
    this.visita = null;
    if (ja) this.torcida.push(ja);
    (['ovelha', 'coelho'] as const).forEach((id, i) => {
      const c = m.turma.get(id);
      const l = i ? 1 : -1;
      if (!c || c === ja?.c || (ja && ja.p.x * l > 0)) return;
      c.raiz.visible = true;
      c.humor = 'feliz';
      const a = new Ator(c, 0.74).poe(l * (this.largura + 1.6), Z_AMIGO, -l * 1.2);
      a.vai(l * Math.min(1.2, this.largura), Z_AMIGO, 2.8, () => { a.angulo = -l * 0.35; c.agir('comemora'); });
      this.torcida.push(a);
    });
  }
  private comemora(dt: number): void {
    const antes = this.festa;
    this.festa += dt;
    this.ergue += ((this.festa > 0.35 && this.festa < 5 ? 1 : 0) - this.ergue) * puxa(dt, 7);
    for (const a of this.torcida) a.passo(dt);
    for (const t of [0.5, 1.15, 1.8]) if (antes < t && this.festa >= t) { this.salto = 0; if (t < 1) { this.p.m.brilhos(12); this.p.m.coracoes(5); } }
    if (antes < 2.5 && this.festa >= 2.5) { const q = this.perdidas / this.total; const [a, b] = CAPRICHO[this.p.nivel]; this.p.fim(q <= a ? 3 : q <= b ? 2 : 1); }
  }
  acaba(): void {
    this.cesta.removeFromParent();
    this.visita?.sai();
    this.torcida.forEach((a) => a.larga());
    arvore?.removeFromParent();
  }
}

/** Um amigo que aparece no meio da colheita e ajuda ou apronta. */
class Visita {
  foi = false;
  private t = 0;
  private readonly a: Ator;
  private readonly lado: 1 | -1;
  private readonly x: number;
  private chegou = false;
  private fez = 0;
  constructor(private readonly j: Colheita, private readonly id: Amigo) {
    const c = j.p.m.turma.get(id)!;
    this.lado = j.p.m.capi.raiz.position.x > 0 ? -1 : 1;
    this.x = this.lado * Math.min(j.larguraAgora, 1.25);
    c.raiz.visible = true;
    c.humor = 'feliz';
    this.a = new Ator(c, id === 'leao' || id === 'jumento' ? 0.86 : 0.8).poe(this.lado * (j.larguraAgora + 1.8), Z_AMIGO, -this.lado * 1.3);
    this.a.pose = (q) => {
      if (id === 'leao' && this.chegou) {
        const puxaAr = suave(0.5, 1.5, this.t) * (1 - suave(1.62, 1.7, this.t));
        const solta = suave(1.6, 1.7, this.t) * (1 - suave(1.9, 2.4, this.t));
        q.gira('cabeca', -0.42 * puxaAr + 0.5 * solta, 0, 0); q.gira('peito', -0.16 * puxaAr + 0.24 * solta, 0, 0);
        for (const l of [1, -1] as const) { q.braco(l, 0.5 * puxaAr, 0.3 * puxaAr - 0.5 * solta); }
      }
      if (id === 'ovelha' && this.chegou && !this.a.andando) for (const l of [1, -1] as const) { q.braco(l, 1.5, 0.1); q.mao(l, 0.3, 0); }
    };
    const olha = () => { this.a.angulo = -this.lado * 0.3; this.chegou = true; this.t = 0; };
    if (id === 'coelho') this.pulinhos();
    else this.a.vai(this.x, Z_AMIGO, 2.4, olha);
    j.p.fala(`j_vem`, id);
  }
  /** O coelho vem pulando e, no meio, dá um pulão que sacode o galho. */
  private pulinhos(): void {
    const { a } = this;
    const x = a.p.x - this.lado * 0.95;
    if (Math.abs(x) > 0.9 || x * this.lado > 0.9) { a.angulo = -this.lado * 1.1; this.j.p.m.som.pulo(); a.salta(0.45, 0.36, 0.08, v3(x, 0, Z_AMIGO), () => this.pulinhos()); return; }
    a.angulo = 0;
    this.chegou = true;
    this.t = 0;
  }
  /** Onde o amigo quer que caia a próxima. */
  quer(): number | undefined { return this.chegou && (this.id === 'ovelha' || this.id === 'jumento') && Math.random() < 0.6 ? this.x : undefined; }
  /** A fruta está caindo em cima do amigo, e não dela? */
  debaixo(it: Cai): boolean { return this.chegou && (this.id === 'ovelha' || (this.id === 'jumento' && this.fez < 2)) && it.tipo !== 'cacto' && Math.abs(it.o.position.x - this.a.p.x) < 0.42 && Math.abs(this.j.p.m.capi.raiz.position.x - this.a.p.x) > 0.5; }
  /** A fruta encostou no amigo? */
  pega(it: Cai): boolean {
    if (it.v.y > 0 || !this.debaixo(it)) return false;
    const alto = 1.75 * this.a.c.raiz.scale.y;
    const { som } = this.j.p.m;
    if (this.id === 'ovelha' && it.o.position.y < alto && it.o.position.y > alto - 0.5) {
      // lã fofinha: a laranja quica e vai parar perto da capibara
      const alvo = this.j.p.m.capi.raiz.position.x;
      it.v.set(THREE.MathUtils.clamp((alvo - it.o.position.x) / 1.15, -1.7, 1.7), 3.6, 0);
      this.a.c.freia(3); som.toing();
      if (!this.fez++) this.j.p.fala('j_quica', 'ovelha');
      return true;
    }
    if (this.id === 'jumento' && this.fez < 2 && it.o.position.y < 1.35 * this.a.c.raiz.scale.y && it.o.position.y > 0.7) {
      this.fez++;
      it.estado = 'boca';
      some(it.o, 0.1);
      this.j.itens.splice(this.j.itens.indexOf(it), 1);
      this.a.c.comer(); this.a.c.abrirBoca(0);
      som.morde('suco', this.fez); som.mastiga('suco', 0.4);
      this.j.p.fala(this.fez === 1 ? 'j_nham' : 'j_nham2', 'jumento');
      return true;
    }
    return false;
  }
  passo(dt: number): void {
    const { a, j } = this;
    const { som } = j.p.m;
    const antes = this.t;
    this.t += dt;
    a.passo(dt);
    const passou = (q: number) => antes < q && this.t >= q;
    const embora = () => { this.chegou = false; a.vai(this.lado * (j.larguraAgora + 1.7), a.p.z, 2.2, () => { this.foi = true; }); };
    if (!this.chegou) return;
    if (this.id === 'jumento') {
      const perto = j.itens.some((i) => i.estado === 'cai' && Math.abs(i.o.position.x - a.p.x) < 0.6 && i.o.position.y < 3);
      a.c.abrirBoca(perto && this.fez < 2 ? 1 : 0);
      a.c.olhar.set(0, perto ? 0.9 : 0.2);
      if (this.fez >= 2 ? this.t > 1 && !a.c.ocupada : this.t > 9) { som.arroto(); embora(); }
    }
    if (this.id === 'ovelha') { a.c.olhar.set(0, 0.8); if (this.t > 8.5) embora(); }
    if (this.id === 'coelho') {
      if (passou(0.35)) { som.pulo(); a.salta(2.0, 0.85, 0.26, undefined, () => { j.tremor(); }); }
      if (passou(1.0)) { som.fx('mato1', 0.6); j.chora(v3(a.p.x, 3.6, 0.3)); j.chora(v3(a.p.x + 0.7, 3.7, 0.3)); j.chora(v3(a.p.x - 0.7, 3.7, 0.3)); j.chuva = 5; j.p.fala('j_chuva', 'coelho'); }
      if (this.t > 3.2) embora();
    }
    if (this.id === 'leao') {
      a.c.abrirBoca(this.t > 0.6 && this.t < 1.9 ? 1 : 0);
      if (passou(0.4)) j.p.fala('j_atchim', 'leao');
      if (passou(1.63)) {
        // o espirro joga tudo para cima outra vez
        som.fx('sopro', 0.9, 0.8); a.c.freia(-2);
        for (const i of j.itens) if (i.estado === 'cai') i.v.y = acaso(2.6, 3.4);
        for (let i = 0; i < 14; i++) j.p.m.solta('espuma', v3(a.p.x - this.lado * 0.3, 1.0, 0.3), acaso(0.015, 0.035), v3(-this.lado * acaso(1, 3), acaso(0.4, 2.2), acaso(0.2, 1)), 0.7, 3);
        j.fazOuro();
      }
      if (passou(2.6)) j.p.fala('j_desculpa', 'leao');
      if (this.t > 4) embora();
    }
  }
  /** A cesta encheu no meio da visita: larga o que fazia e comemora junto, em vez de sumir. */
  festeja(): Ator {
    const { a } = this;
    a.pose = null; a.c.abrirBoca(0); a.c.olhar.set(0, 0.2);
    const pula = () => { a.angulo = -this.lado * 0.35; a.c.agir('comemora'); };
    if (Math.abs(a.p.x - this.x) < 0.1) pula(); else a.vai(this.x, Z_AMIGO, 2.4, pula);
    return a;
  }
  sai(): void { this.a.larga(); this.a.c.abrirBoca(0); this.a.c.raiz.visible = false; }
}
