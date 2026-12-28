/** Os três treinos: esteira, bicicleta e pesinho. Cada um move o corpo todo, por cima da animação normal dela. */
import * as THREE from 'three';
import { Caminho, embaloDe, Virada } from '../caminho';
import type { Capivara } from '../capivara';
import { Obra } from '../festas/obra';
import { curva, type Mundo, type Vista } from '../parque/base';
import { Mola, Passageiro, suave } from '../parque/pose';
import { BICI, ESTEIRA, biciPedal, biciPedivela, biciQuadro, biciRoda, esteiraLona, esteiraPe, pesinho } from './pecas';

export type NomeTreino = 'esteira' | 'bici' | 'peso' | 'corda';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const VOLTA = Math.PI * 2;
const [A, B, C] = [V(), V(), V()];
const E = new THREE.Euler();
const peca = (f: (o: Obra) => void) => { const o = new Obra(); f(o); return o.fecha(); };

export abstract class Treino {
  abstract readonly id: NomeTreino;
  readonly grupo = new THREE.Group();
  p: Passageiro | null = null;
  ativo = false;
  /** Embalo de agora, de 0 (bem devagar) a 1. */
  v = 0;
  protected quer = 0;
  protected t = 0;
  protected feito = 0;
  constructor(protected m: Mundo) {}
  abstract vista(): Vista;
  /** De 0 a 1: agora é a hora boa de tocar. */
  abstract hora(): number;
  protected abstract mexe(dt: number, p: Passageiro): void;
  /** Onde pisa antes de subir [x, z, giro]. */
  protected abstract chao(): [number, number, number];
  protected abstract lugar(): THREE.Matrix4 | null;
  /** Por onde passa entre o meio do galpão e o aparelho, para não atravessar os outros. */
  desvio(): THREE.Vector3[] { return []; }

  impulso(): void {
    if (!this.ativo) return;
    // fora do ritmo também vale, só que um pouquinho menos
    const q = this.hora();
    this.quer = Math.min(1, this.quer + 0.09 + 0.1 * q);
    this.toca(q);
  }
  protected toca(q: number): void { this.m.som.fx('bolha', 0.16 + 0.08 * q, 0.9 + 0.35 * this.quer); }
  protected gordo = 0;
  mede(tam: number, gordo = 0): void { this.gordo = Math.max(0, gordo); this.grupo.scale.setScalar(tam); this.grupo.updateMatrixWorld(true); }
  get tam(): number { return this.grupo.scale.x; }

  async entra(c: Capivara): Promise<void> {
    const p = (this.p = new Passageiro(c));
    this.ativo = false;
    this.v = this.quer = this.feito = 0;
    this.mede(p.tam, p.c.peso);
    await this.anda(p, ...this.chao());
    await this.sobe(p);
    this.ativo = this.p === p;
  }
  async sai(): Promise<void> {
    const p = this.p;
    if (!p) return;
    this.ativo = false;
    this.quer = 0;
    await this.m.faz(0.15);
    for (let i = 0; i < 30 && this.v > 0.12 && this.p === p; i++) await this.m.faz(0.06);
    await this.desce(p);
    if (this.p === p) this.larga();
  }
  larga(): void { this.p?.livra(); this.p = null; this.ativo = false; this.v = this.quer = 0; }

  protected async anda(p: Passageiro, x: number, z: number, giro: number): Promise<void> {
    const r = p.c.raiz;
    const de = r.position.clone().setY(this.grupo.position.y);
    const ate = this.grupo.localToWorld(V(x, 0, z));
    const pts = [...this.desvio(), ate];
    const c = new Caminho(de, pts, 2.4 * (0.45 + 0.55 * p.tam), embaloDe(r.rotation.y, de, pts[0]));
    const gira = new Virada();
    let antes = 0;
    if (c.longo > 0.05) await this.m.faz(c.dura, (_, t) => {
      const [lado, vel] = c.em(t, r.position);
      r.rotation.y = gira.passo(r.rotation.y, lado, t - antes, 17);
      antes = t;
      p.anda = Math.min(1, vel / 0.5);
    });
    const g = r.rotation.y;
    const falta = curva(giro + this.grupo.rotation.y - g);
    if (Math.abs(falta) > 0.06) await this.m.faz(0.16 + Math.abs(falta) * 0.1, (k) => { r.rotation.y = g + falta * k * k * (3 - 2 * k); p.anda = 0.6 * (1 - k); });
    p.anda = 0;
  }
  protected async sobe(p: Passageiro): Promise<void> {
    p.marca(undefined, this.grupo.position.y);
    p.c.pular();
    this.m.som.pulo();
    await this.m.faz(0.57, (_, t) => { p.monta = Math.max(0.0001, Math.min(1, (t - 0.12) / 0.45)); this.senta(p, Math.min(1, Math.max(0, (t - 0.24) / 0.3))); });
    p.monta = 1;
    await this.m.faz(0.35, (k) => { p.segura = [k * k * (3 - 2 * k), k * k * (3 - 2 * k)]; });
    p.segura = [1, 1];
  }
  protected async desce(p: Passageiro): Promise<void> {
    const [x, z, ry] = this.chao();
    const q = this.grupo.localToWorld(V(x, 0, z));
    await this.m.faz(0.25, (k) => { p.segura = [1 - k, 1 - k]; });
    p.marca(q.x, q.y, q.z, ry + this.grupo.rotation.y);
    p.c.pular();
    this.m.som.pulo();
    await this.m.faz(0.57, (_, t) => { p.monta = Math.max(0.0001, 1 - Math.min(1, Math.max(0, (t - 0.12) / 0.45))); this.senta(p, 1 - Math.min(1, Math.max(0, (t - 0.1) / 0.3))); });
    p.monta = 0;
    p.c.raiz.position.copy(q);
    p.c.raiz.rotation.set(0, ry + this.grupo.rotation.y, 0);
  }
  protected senta(_p: Passageiro, _q: number): void { /* só na bicicleta */ }

  /** Depois de `atualizar`. */
  passo(dt: number): void {
    this.t += dt;
    const p = this.p;
    // o embalo cai devagarinho até um passeio leve; tocar no ritmo mantém
    this.quer = Math.max(this.ativo ? 0.16 : 0, this.quer - dt * 0.085);
    this.v += (this.quer - this.v) * (1 - Math.exp(-dt * 2.6));
    if (this.ativo && this.ritmo) {
      this.feito += dt * mix(0.16, 0.62, this.v);
      if (this.feito >= 1) { this.feito -= 1; this.m.conta(); }
    }
    if (!p) return;
    if (Math.abs(this.tam - p.tam) > 0.001) this.mede(p.tam, p.c.peso); // cresceu de fase no meio do treino
    const l = this.lugar();
    if (l) p.poe(l);
    this.mexe(dt, p);
  }
  /** Conta pelo tempo em movimento (o pesinho conta cada subida). */
  protected ritmo = true;
}

/* ---------- esteira ---------- */
interface Pe { z: number; y: number; r: number }
/** Um pé ao longo da passada: pisa e vai para trás junto com a lona, solta pela ponta, sobe e volta para a frente. */
function passada(f: number, apoio: number, a: number, alto: number, o: Pe): Pe {
  const p = f - Math.floor(f);
  if (p < apoio) {
    const u = p / apoio;
    o.z = a - 2 * a * u;
    o.r = -0.16 * (1 - suave(0, 0.22, u)) + 0.3 * suave(0.62, 1, u);
    o.y = 0;
  } else {
    const u = (p - apoio) / (1 - apoio);
    const m = (-2 * a * (1 - apoio)) / apoio;
    const [u2, u3] = [u * u, u * u * u];
    o.z = (2 * u3 - 3 * u2 + 1) * -a + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * a + (u3 - u2) * m;
    o.r = 0.3 * (1 - suave(0.25, 0.8, u)) + 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 2 - 0.16 * suave(0.6, 1, u);
    o.y = alto * Math.sin(Math.PI * u ** 0.85);
  }
  // girando no tornozelo, a ponta (ou o calcanhar) não pode furar a lona
  o.y += o.r > 0 ? Math.sin(o.r) * 0.26 : -Math.sin(o.r) * 0.12;
  return o;
}
export class Esteira extends Treino {
  readonly id = 'esteira' as const;
  private lona = new THREE.Group();
  private vai = 0;
  private f = 0;
  private pes: Pe[] = [{ z: 0, y: 0, r: 0 }, { z: 0, y: 0, r: 0 }];
  private orelha = new Mola(0, 15, 0.3);
  private yAntes = 0;
  private pisou = 0;
  private aqui = new THREE.Object3D();
  constructor(m: Mundo) {
    super(m);
    this.lona.add(peca(esteiraLona));
    this.aqui.position.set(0, ESTEIRA.alto + 0.004, -0.16);
    this.grupo.add(peca(esteiraPe), this.lona, this.aqui);
  }
  protected chao(): [number, number, number] { return [1.42, 0.12, -Math.PI / 2]; }
  desvio(): THREE.Vector3[] { const g = 0.24 * this.gordo; return ([[0.41, 2.13 + g], [1.27 + g, 2.04 + g], [1.95 + g, 1.1]] as const).map(([x, z]) => this.grupo.localToWorld(V(x, 0, z))); }
  protected lugar(): THREE.Matrix4 { return this.aqui.matrixWorld; }
  vista(): Vista { return { alvo: this.grupo.localToWorld(V(0.05, 1.19, 0.05)), vira: this.grupo.rotation.y - 0.6, inclina: 0.1, largo: 3.5 * this.tam, alto: 3.05 * this.tam }; }
  /** Uma batida a cada duas passadas: calmo para a mãozinha da criança. */
  hora(): number { if (!this.ativo) return 0; const b = (this.f / 2) % 1; const d = Math.min(b, 1 - b) / mix(1.0, 1.85, this.v) * 2; return 1 - suave(0.1, 0.42, d); }
  protected mexe(dt: number, p: Passageiro): void {
    const { v } = this;
    // enquanto sobe e desce, a passada fica quieta
    const w = suave(0.6, 1, p.monta) * p.segura[0];
    const anda = suave(0.02, 0.16, v);
    const apoio = mix(0.62, 0.4, v);
    const a = mix(0.11, 0.215, v) * anda;
    const f = mix(1.0, 1.85, v) * anda;
    const antes = this.f;
    this.f += f * dt * w;
    this.vai = (this.vai + ((2 * a * f) / apoio) * dt * w) % ESTEIRA.passo;
    this.lona.position.z = -this.vai;
    // passinho fofo em cada pisada
    this.m.som.continuo('esteira', anda > 0.3 && this.ativo, 0.42, 0.85 + 0.3 * v, 0.4);
    if (Math.floor(this.f * 2) !== Math.floor(antes * 2) && this.ativo) { this.pisou++; this.m.som.fx(`pmad${1 + (this.pisou % 3)}`, 0.3 + 0.25 * v, 0.78 + (this.pisou % 2) * 0.05); }

    const c = p.c;
    const o = (i: number) => c.osso(i);
    const s = c.tamanho;
    const fase = this.f - apoio / 2;
    // o corpo desce quando o pé pisa e voa entre um pé e outro
    const alto = mix(0.075, 0.15, v) * anda + mix(0.018, 0.105, v) * anda * (0.5 - 0.5 * Math.cos(2 * VOLTA * fase));
    const amassa = -mix(0.01, 0.042, v) * anda * Math.cos(2 * VOLTA * (fase - 0.03));
    const [co, se] = [Math.cos(VOLTA * this.f), Math.sin(VOLTA * this.f)];
    const g = w * anda;
    const [ex, ey] = [1 - amassa * w * 0.55, 1 + amassa * w];
    const corpo = o(0);
    const rola = se * mix(0.02, 0.045, v) * g;
    const vira = -co * mix(0.07, 0.13, v) * g;
    corpo.scale.set(corpo.scale.x * ex, corpo.scale.y * ey, corpo.scale.z * ex);
    corpo.position.y += alto * w * s;
    corpo.rotation.y += vira; corpo.rotation.z += rola;
    for (const i of [0, 1] as const) {
      const q = passada(this.f + i * 0.5, apoio, a, mix(0.08, 0.25, v) * anda, this.pes[i]);
      const [px, py, pz] = c.pivo(6 + i);
      // o pé segue a lona mesmo com o corpo subindo, virando e esticando
      A.set(px * 1.04, py + q.y - alto, pz + 0.09 + q.z).applyEuler(E.set(0, -vira, -rola)); A.x /= ex; A.y /= ey; A.z /= ex;
      const pe = o(6 + i);
      pe.position.lerp(A, w);
      pe.rotation.x += (q.r - pe.rotation.x) * w; pe.rotation.y += (-vira - pe.rotation.y) * w; pe.rotation.z += (-rola - pe.rotation.z) * w;
      // o braço vai ao contrário da perna, com o cotovelo dobrado
      const b = 0.5 + 0.5 * (i ? co : -co) * mix(0.45, 1, v) * anda;
      const l = i ? -1 : 1;
      const gordo = Math.max(0, c.peso);
      A.set((0.68 + 0.08 * gordo) * l, 0.34, -0.1); B.set((0.72 + 0.1 * gordo) * l, 0.26, 0.42 + 0.06 * gordo); C.set((0.49 + 0.06 * gordo) * l, 0.62, 0.56 + 0.08 * gordo);
      p.pega[i].set(0, 0, 0).addScaledVector(A, (1 - b) * (1 - b)).addScaledVector(B, 2 * b * (1 - b)).addScaledVector(C, b * b);
    }
    p.noPeito = true;
    p.cotovelo.set(0.62, -0.6, -0.5);
    p.peito.passo(g * mix(0.05, 0.17, v), dt);
    p.cabeca.passo(-g * mix(0.03, 0.12, v), dt);
    p.riso.passo(v > 0.55 ? 0.62 : 0.1, dt);
    p.aplica(dt);
    o(8).rotation.y += co * mix(0.1, 0.22, v) * g; o(8).rotation.z += -se * 0.05 * g;
    o(1).rotation.y -= co * mix(0.05, 0.1, v) * g; o(1).rotation.x += g * mix(0.01, 0.045, v) * Math.cos(2 * VOLTA * (fase - 0.1));
    // orelhas soltas, um tiquinho atrasadas
    const vy = dt > 0 ? (alto - this.yAntes) / dt : 0;
    this.yAntes = alto;
    const q = this.orelha.passo(Math.max(-0.5, Math.min(0.5, vy * 0.3)), dt) * w;
    o(2).rotation.z += q; o(3).rotation.z -= q; o(2).rotation.x -= v * 0.16 * w; o(3).rotation.x -= v * 0.16 * w;
  }
}

/* ---------- bicicleta ---------- */
export class Bicicleta extends Treino {
  readonly id = 'bici' as const;
  /** Quanto já andou: o caminho corre por baixo. */
  andou = 0;
  private g = 0;
  private corpo = new THREE.Group();
  private rodas: THREE.Object3D[];
  private pedivela: THREE.Object3D;
  private pedais: THREE.Object3D[];
  private aqui = new THREE.Object3D();
  private sininho = 0;
  constructor(m: Mundo) {
    super(m);
    const roda = peca(biciRoda);
    this.rodas = [BICI.tras, BICI.frente].map((z) => { const r = roda.clone(); r.position.set(0, BICI.roda, z); return r; });
    this.pedivela = peca(biciPedivela);
    this.pedivela.position.set(0, ...BICI.eixo);
    const pedal = peca(biciPedal);
    this.pedais = [pedal, pedal.clone()];
    this.corpo.add(peca(biciQuadro), ...this.rodas, this.pedivela, ...this.pedais, this.aqui);
    this.grupo.add(this.corpo);
    this.gira(0);
  }
  protected chao(): [number, number, number] { return [-1.35, -0.3, Math.PI / 2]; }
  protected lugar(): THREE.Matrix4 { this.corpo.updateMatrixWorld(true); return this.aqui.matrixWorld; }
  protected senta(p: Passageiro, q: number): void { p.senta = q; }
  vista(): Vista { return { alvo: this.grupo.localToWorld(V(0, 1.47, 0.1)), vira: this.grupo.rotation.y + 0.86, inclina: 0.09, largo: 3.7 * this.tam, alto: 3.25 * this.tam }; }
  hora(): number { if (!this.ativo) return 0; const b = (this.g / VOLTA + 0.02) % 1; const d = Math.min(b, 1 - b) / mix(0.55, 1.25, this.v); return 1 - suave(0.1, 0.42, d); }
  /** Plim, plim. */
  sino(): void { if (this.sininho > 0) return; this.sininho = 0.5; this.m.som.fx('sineta', 0.6); }
  private gira(a: number): void {
    this.g = a;
    this.pedivela.rotation.x = a;
    this.pedais.forEach((x, i) => { const l = i ? -1 : 1; x.position.set(BICI.pe * l, BICI.eixo[0] + Math.cos(a) * BICI.biela * l, BICI.eixo[1] + Math.sin(a) * BICI.biela * l); });
  }
  protected mexe(dt: number, p: Passageiro): void {
    const { v } = this;
    const c = p.c;
    this.aqui.position.set(0, BICI.banco[0] - 0.05, BICI.banco[1] - (0.25 + 0.35 * (1 - p.braco) + 0.25 * Math.max(0, p.c.peso)) * Math.sin(Math.PI * p.monta)); // no pulo ela passa por trás do guidão
    this.sininho = Math.max(0, this.sininho - dt);
    const pronta = p.monta >= 1 ? p.segura[0] : 0;
    const w = p.senta;
    const giro = VOLTA * mix(0.55, 1.25, v) * suave(0.02, 0.16, v) * pronta;
    this.gira(this.g + giro * dt);
    this.m.som.continuo('corrente', giro > 1.2 && this.ativo, 0.45, 0.88 + 0.24 * v, 0.5);
    // roda mais que o pé, como numa bicicleta de verdade
    const anda = giro * 0.66 * dt;
    this.andou += anda * this.tam;
    for (const r of this.rodas) r.rotation.x += anda / BICI.roda;
    // o corpo acompanha a pedalada, de um lado para o outro
    const [se, co] = [Math.sin(this.g), Math.cos(this.g)];
    const g = pronta * suave(0.02, 0.2, v);
    this.corpo.rotation.z = se * 0.014 * g;
    this.corpo.position.y = Math.abs(Math.sin(this.t * 5.3)) * 0.006 * v;
    p.peito.passo(w * mix(0.03, 0.12, v), dt);
    p.cabeca.passo(-w * mix(0.02, 0.09, v), dt);
    p.lado.passo(-se * 0.05 * g, dt);
    p.perna[0].passo(0, dt); p.perna[1].passo(0, dt);
    p.riso.passo(v > 0.5 ? 0.68 : 0.12, dt);
    p.paraCamera(this.m.cam.position, w * 0.42, dt);
    p.noPeito = false;
    p.cotovelo.set(0.9, -0.45, -0.3);
    const [px, py, pz] = BICI.punho;
    this.corpo.updateMatrixWorld(true);
    // a mão pousa em cima do punho; no bebê o braço é menor e a mão chega um pouco menos longe
    for (const i of [0, 1]) this.corpo.localToWorld(p.pega[i].set(px * (i ? -1 : 1), py + 0.05, pz + 0.02 - (1 - p.braco) * 0.1));
    const corpo = c.osso(0);
    corpo.rotation.z = se * 0.045 * g;
    corpo.position.y += Math.abs(se) * 0.012 * g;
    p.aplica(dt);
    corpo.rotation.z = se * 0.045 * g;
    // pés nos pedais: a sola encosta e o tornozelo acompanha a volta
    for (const i of [0, 1] as const) {
      const l = i ? -1 : 1;
      const pe = c.osso(6 + i);
      const r = mix(-0.32, -0.12 + 0.3 * co * -l - 0.12 * se * l, pronta);
      A.copy(this.pedais[i].position).sub(this.aqui.position); // a bicicleta tem o tamanho dela
      A.y += 0.03;
      B.set(0, -0.25, 0.1).applyEuler(E.set(r, 0, 0));
      A.sub(B);
      const k = corpo.scale.x / c.tamanho;
      const ky = corpo.scale.y / c.tamanho;
      A.y -= corpo.position.y / c.tamanho;
      A.applyEuler(E.set(0, 0, -corpo.rotation.z)); A.x /= k; A.y /= ky; A.z /= k;
      const q = suave(0.3, 1, w);
      pe.position.lerp(A, q);
      pe.rotation.x += (r - pe.rotation.x) * q; pe.rotation.y += (0.05 * l - pe.rotation.y) * q;
    }
  }
}

/* ---------- pesinho ---------- */
/** Sobe e desce com os dois pesinhos, um toque por vez. */
export class Pesinho extends Treino {
  readonly id = 'peso' as const;
  protected ritmo = false;
  private halter: THREE.Object3D[];
  /** Tempo da subida de agora; -1 parada. */
  private r = -1;
  private contou = false;
  private corpo = new Mola(0, 13, 0.55);
  private guarda = false;
  private pegou = 0;
  constructor(m: Mundo) {
    super(m);
    const h = peca((o) => pesinho(o));
    this.halter = [h, h.clone()];
    this.grupo.add(...this.halter);
    this.solta();
  }
  /** No chão eles ficam ao lado dela, fora do pezinho. */
  private ladoDela = 0.9;
  mede(tam: number, gordo = 0): void { super.mede(tam, gordo); this.ladoDela = 0.9 + 0.34 * Math.max(0, gordo); if (this.halter && !this.pegou) this.solta(); }
  private solta(): void { this.halter.forEach((h, i) => { h.position.set(this.ladoDela * (i ? -1 : 1), 0.17, 0.34); h.rotation.set(0, i ? -1.45 : 1.45, 0); }); }
  protected chao(): [number, number, number] { return [0, 0, 0]; }
  protected lugar(): null { return null; }
  vista(): Vista { return { alvo: this.grupo.localToWorld(V(0, 1.24, 0)), vira: this.grupo.rotation.y + 0.16, inclina: 0.08, largo: 3.2 * this.tam, alto: 2.9 * this.tam }; }
  hora(): number { return this.ativo && this.r < 0 && !this.guarda ? 1 : 0; }
  impulso(): void {
    if (!this.ativo) return;
    this.toca(1);
    if (this.r < 0) this.levanta(); else if (this.r > 0.62) this.guarda = true; // tocou antes da hora: já emenda na próxima
  }
  private levanta(): void { this.r = 0; this.contou = false; this.guarda = false; this.m.som.faz('levanta'); }
  protected async sobe(p: Passageiro): Promise<void> {
    // abaixa, pega os dois e levanta
    p.monta = 1;
    this.m.som.faz('halter');
    await this.m.faz(0.95, (k) => { const q = suave(0, 0.4, k); p.segura = [q, q]; this.pegou = k; });
    this.pegou = 1;
    p.segura = [1, 1];
  }
  protected async desce(p: Passageiro): Promise<void> {
    await this.m.faz(0.8, (k) => { this.pegou = 1 - k; const q = 1 - suave(0.6, 1, k); p.segura = [q, q]; });
    this.pegou = 0;
    p.monta = 0;
  }
  larga(): void { super.larga(); this.r = -1; this.pegou = 0; this.guarda = false; this.solta(); }
  protected mexe(dt: number, p: Passageiro): void {
    const c = p.c;
    const DURA = 1.35;
    if (this.r >= 0) {
      this.r += dt;
      if (this.r > 0.66 && !this.contou) { this.contou = true; this.m.som.fx('halter2', 0.3, 1.2); this.m.conta(); }
      if (this.r >= DURA) { this.r = -1; if (this.guarda && this.ativo) this.levanta(); }
    }
    const r = this.r;
    // dobra, empurra para cima, segura um instante e desce macio
    const sobe = r >= 0 && r > 0.26 && r < 0.92;
    const dobra = r >= 0 ? (r < 0.26 ? -0.1 : r < 0.92 ? 0.06 : r < 1.1 ? -0.045 : 0) : 0;
    const pega = Math.sin(Math.PI * Math.min(1, this.pegou)); // abaixada para pegar do chão
    const e = this.corpo.passo(dobra - 0.17 * pega, dt);
    const corpo = c.osso(0);
    const s = c.tamanho;
    corpo.scale.set(corpo.scale.x * (1 - e * 0.55), corpo.scale.y * (1 + e), corpo.scale.z * (1 - e * 0.55));
    for (const m of [0, 1]) p.ergue[m].passo(sobe ? 1 : 0, dt);
    p.frente = [0.12, 0.12];
    p.noPeito = true;
    p.cotovelo.set(0.75, -0.7, -0.2);
    const gordo = Math.max(0, c.peso);
    const chega = suave(0.42, 0.95, this.pegou);
    for (const i of [0, 1]) p.pega[i].set(mix(0.72 + 0.32 * gordo, 0.6 + 0.14 * gordo, chega) * (i ? -1 : 1), mix(0.02, 0.5, chega), mix(0.42, 0.46 + 0.08 * gordo, chega));
    p.peito.passo(0.3 * pega + (r >= 0 && r < 0.26 ? 0.1 : sobe ? -0.07 : 0), dt);
    p.cabeca.passo(-0.16 * pega + (sobe ? -0.1 : 0), dt);
    p.riso.passo(sobe ? 0.8 : 0.08, dt);
    p.aplica(dt);
    // na ponta do pé lá em cima
    const ponta = Math.max(0, e) * 1.1;
    corpo.position.y += ponta * s;
    for (const i of [0, 1] as const) { const pe = c.osso(6 + i); pe.position.y -= ponta; pe.rotation.x += ponta * 2.2; }
    // os pesinhos vão nas mãos
    if (this.pegou > 0.42) for (const i of [0, 1] as const) {
      const l = i ? -1 : 1;
      const q = suave(0.42, 0.56, this.pegou);
      const h = this.halter[i];
      this.grupo.worldToLocal(p.palma(i, A));
      A.x += (0.05 * Math.min(1, p.ergue[i].x) + 0.25 * (1 - p.braco) + 0.05 * gordo + 0.18 * (1 - p.tam)) * l; // braço curtinho: o peso não encosta na bochecha
      A.z += 0.02;
      B.set(this.ladoDela * l, 0.17, 0.34);
      h.position.lerpVectors(B, A, q);
      h.position.x += 0.24 * gordo * Math.sin(Math.PI * q) * l; // por fora da barriga
      h.rotation.set(0, mix(1.45, 0.12 + 1.6 * (1 - p.braco), q) * l, Math.sin(this.t * 1.7 + i) * 0.03 + 0.1 * l * Math.min(1, Math.max(0, p.ergue[i].x)));
    } else this.solta();
  }
}
