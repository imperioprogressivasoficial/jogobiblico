/** O balanço: uma senta, a outra empurra por trás. Dá para trocar quando quiser. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { Base, noTempo, type Mundo, type Vista } from './base';
import { BALANCO, balancoCadeira, balancoPe } from './pecas';
import { suave } from './pose';

const [W, GASTA, MAXIMO] = [2.15, 0.045, 0.62];
/** Quem empurra fica um passinho para o lado, para o rostinho aparecer. */
const LADO = -0.24;
const M = new THREE.Matrix4();

export class Balanco extends Base {
  readonly id = 'balanco' as const;
  /** Quem está sentada: 0 ou 1. */
  quem: 0 | 1 = 0;
  /** Quem senta primeiro. Em dupla, os dois celulares precisam combinar. */
  primeiro: 0 | 1 = 0;
  private a = 0;
  private v = 0;
  private cadeira = new THREE.Group();
  private lugar = new THREE.Object3D();
  private guarda = 0;
  private jaFoi = [false, false];
  private forca = 0;
  /** Empurrão que aparece nas mãos e no corpo de quem empurra. */
  private empurra = 0;
  private bomba = 0;
  private trocando = false;
  private vira1 = 1;
  /** Onde quem empurra está pisando, atrás do balanço. */
  private atras = -1.9;

  constructor(m: Mundo) {
    super(m, 'balanco');
    const [pe, ca] = [new Obra(), new Obra()];
    balancoPe(pe); balancoCadeira(ca);
    this.cadeira.add(ca.fecha(), this.lugar);
    this.cadeira.position.y = BALANCO.alto;
    this.grupo.add(pe.fecha(), this.cadeira);
  }
  private get outra(): 0 | 1 { return this.quem ? 0 : 1; }
  protected chao(i: 0 | 1): [number, number, number] { return i === this.quem ? [0, 1.45, 0] : [LADO, this.atras, 0]; }
  protected ajusta(): void { this.lugar.position.set(0, -BALANCO.corda - 0.03 * this.relativo(this.quem), -0.02); }
  estado(): number[] { return [this.quem, this.a, this.v]; }
  /** Como o outro celular vê: lá, quem senta é a outra. */
  espelha(s: number[]): number[] { return [1 - s[0], s[1], s[2]]; }
  poe(s: number[]): void {
    super.poe(s);
    this.erro[0] = 0;
    if (this.ativo && !this.trocando && Math.round(s[0]) !== this.quem) void this.troca();
  }
  vista(): Vista { return { alvo: this.grupo.localToWorld(new THREE.Vector3(0, 1.62, -0.42)), vira: -0.74, inclina: 0.1, largo: 4.5 * this.tam, alto: 4.1 * this.tam }; }

  private tempo(): { q: number; passou: boolean } {
    const A = Math.hypot(this.a, this.v / W);
    return A < 0.05 ? { q: 1, passou: true } : noTempo(this.a / A, this.v / (A * W));
  }
  hora(): number { return this.ativo && !this.jaFoi[0] && !this.guarda ? this.tempo().q : 0; }
  impulso(i: 0 | 1): void {
    if (!this.ativo) return;
    this.m.som.faz('balanca');
    const { q, passou } = this.tempo();
    const vale = this.jaFoi[i] ? 0.05 : Math.max(0.1, q);
    if (q > 0.5) this.jaFoi[i] = true;
    if (i === this.quem) this.bomba = 1;
    if (passou || q < 0.05) this.joga(vale); else this.guarda = Math.min(1.5, this.guarda + vale);
  }
  private joga(vale: number): void {
    const A = Math.hypot(this.a, this.v / W);
    // perto do alto cada empurrão rende menos: nunca passa do ponto
    this.forca += vale * 0.34 * (1 - suave(MAXIMO * 0.62, MAXIMO, A));
    this.empurra = Math.max(this.empurra, 0.45 + 0.55 * vale);
    if (vale > 0.5) this.m.som.pulo();
  }

  async senta(...p: Parameters<Base['senta']>): Promise<void> { this.a = this.v = this.guarda = this.forca = 0; this.quem = this.primeiro; this.atras = -1.75; this.mostra(); await super.senta(...p); }
  protected async sobe(i: 0 | 1): Promise<void> {
    if (i === this.quem) return super.sobe(i);
    // quem empurra se ajeita atrás
    await this.m.faz(0.5);
  }
  protected async desce(i: 0 | 1): Promise<void> {
    if (i === this.quem) return super.desce(i);
    await this.m.faz(0.3, (k) => this.segurar(i, Math.min(this.gente[i].segura[0], 1 - k)));
    this.segurar(i, 0);
  }
  protected async sossega(): Promise<void> {
    // vai parando macio, sem tranco
    await this.m.faz(0.9);
  }
  /** Troca quem empurra. */
  async troca(): Promise<void> {
    if (!this.ativo || this.trocando) return;
    this.trocando = true;
    this.ativo = false;
    await this.sossega();
    const [s, e] = [this.quem, this.outra];
    await this.desce(s);
    const x = 2.6;
    this.quem = e;
    this.atras = -1.75;
    // cada uma dá a volta por um lado
    await Promise.all([
      this.anda(s, LADO, this.atras, 0, [[x, 1.1], [x, this.atras]]),
      this.anda(e, 0, 1.45, 0, [[-x, this.atras], [-x, 1.45]]),
    ]);
    if (this.gente.length) {
      this.ajusta();
      await this.sobe(e);
      this.ativo = true;
    }
    this.trocando = false;
  }

  passo(dt: number): void {
    this.t += dt;
    if (dt > 0) this.fisica(dt);
    this.a += this.puxa(1, dt);
    this.v += this.puxa(2, dt);
    this.mostra();
    if (this.gente.length) { this.sentada(dt); this.empurrando(dt); }
    this.poses(dt);
  }
  private fisica(dt: number): void {
    const n = Math.max(1, Math.ceil(dt * 120));
    const h = dt / n;
    for (let k = 0; k < n; k++) {
      let a = -Math.sin(this.a) * W * W - 2 * (this.ativo ? GASTA : 0.55) * W * this.v;
      const f = Math.min(this.forca, h * 1.9);
      this.forca -= f;
      a += (f / h) * W * 0.9;
      const antes = this.v;
      this.v += a * h;
      this.a += this.v * h;
      if (this.ativo && antes < 0 && this.v >= 0) this.la();
      if (this.ativo && antes > 0 && this.v <= 0) { this.jaFoi = [false, false]; if (this.a > 0.2) this.m.conta(); this.vira1 = Math.random() < 0.6 ? 1 : 0; }
    }
  }
  /** Chegou lá atrás: hora do empurrão. */
  private la(): void {
    if (this.guarda) { this.joga(this.guarda); this.guarda = 0; return; }
    // quando a criança senta, o amigo dá um empurrãozinho sozinho
    if (!this.dupla) this.joga(Math.hypot(this.a, this.v / W) < 0.24 ? 0.7 : 0.18);
  }

  private sentada(dt: number): void {
    const p = this.gente[this.quem];
    const w = p.senta;
    const u = this.a / MAXIMO;
    const vai = this.v / (MAXIMO * W);
    this.bomba = Math.max(0, this.bomba - dt * 1.6);
    // na ida estica as pernas e deita um pouquinho; na volta dobra e se inclina
    p.peito.passo(w * (-0.2 * vai + 0.05), dt);
    p.cabeca.passo(w * (0.12 * vai - 0.1 * u), dt);
    p.lado.passo(w * Math.sin(this.t * 1.1) * 0.02, dt);
    const perna = -0.85 - 0.55 * vai - 0.2 * this.bomba * Math.sign(vai || 1);
    p.perna[0].passo(perna, dt);
    p.perna[1].passo(perna + 0.05 * Math.sin(this.t * 2.3), dt);
    p.riso.passo(w * (Math.abs(u) > 0.45 ? 0.95 : 0.15), dt);
    // solta uma mãozinha lá na frente, no alto
    for (const m of [0, 1]) p.ergue[m].passo(this.ativo && u > 0.62 && m === this.vira1 ? 0.9 : 0, dt);
    p.paraCamera(this.m.cam.position, w * 0.85, dt);
    const k = this.relativo(this.quem);
    const x = Math.min(BALANCO.lado, 0.9);
    for (const m of [0, 1]) this.cadeira.localToWorld(p.pega[m].set(x * (m ? -1 : 1), -BALANCO.corda + (0.98 - (1 - p.braco) * 0.3) * k, 0.03));
  }
  private empurrando(dt: number): void {
    const p = this.gente[this.outra];
    const s = this.gente[this.quem];
    if (this.trocando) { p.peito.passo(0, dt); p.cabeca.passo(0, dt); this.segurar(this.outra, Math.max(0, p.segura[0] - dt * 4)); return; }
    const k = this.relativo(this.outra);
    const ks = this.relativo(this.quem);
    // fica à distância certa: as costas de quem senta chegam nas mãos dela
    const A = Math.min(MAXIMO, Math.hypot(this.a, this.v / W));
    const costas = (a: number) => -BALANCO.corda * Math.sin(a) - 0.52 * ks;
    if (this.ativo && s.monta >= 1) {
      const quer = costas(A * 0.96) - 0.98 * k - (p.c.especie === 'capi' ? 0.55 * (1 - p.c.tamanho) : 0);
      const d = quer - this.atras;
      if (Math.abs(d) > 0.02) { const v = Math.max(-0.7, Math.min(0.7, d * 2.4)); this.atras += v * dt; p.anda = Math.min(1, Math.abs(v) * 1.5); } else p.anda = 0;
      this.grupo.localToWorld(p.c.raiz.position.set(LADO, 0, this.atras)).setY(0);
      p.c.raiz.rotation.set(0, this.grupo.rotation.y, 0);
    }
    this.empurra = Math.max(0, this.empurra - dt * 2.1);
    // mãos na frente do corpo; quando as costas chegam perto, encostam e acompanham o empurrão
    const zc = costas(this.a);
    const maos = Math.min(zc + 0.03, this.atras + 1.06 * k);
    const perto = suave(1.7, 1.02, (zc - this.atras) / k);
    const alto = BALANCO.alto - BALANCO.corda * Math.cos(this.a) + 0.62 * ks;
    const pronta = this.atras + 0.72 * k;
    const z = pronta + (Math.max(maos, this.atras + 0.6 * k) - pronta) * perto;
    const y = 0.8 * k + (Math.min(alto, 1.2 * k) - 0.8 * k) * perto;
    for (const m of [0, 1]) this.grupo.localToWorld(p.pega[m].set(LADO * (1 - perto * 0.6) + (m ? -1 : 1) * (0.42 - 0.12 * perto) * k, y, z));
    const quer = this.ativo ? 1 : 0;
    this.segurar(this.outra, Math.max(0, Math.min(1, p.segura[0] + (quer - p.segura[0]) * (1 - Math.exp(-dt * 7)))));
    const f = Math.sin(Math.min(1, this.empurra) * Math.PI);
    p.peito.passo(0.05 + 0.13 * perto + 0.16 * f, dt);
    p.cabeca.passo(-0.1 * perto - 0.08 * f, dt);
    p.riso.passo(this.a > 0.25 ? 0.8 : 0.1, dt);
    for (const m of [0, 1]) p.ergue[m].passo(this.ativo && this.a > 0.42 && this.v > -0.6 ? 0.85 : 0, dt);
    p.vira.passo(0, dt);
  }
  /** Vazio, ele mexe de leve com o vento. */
  brisa(t: number): void { this.a = Math.sin(t * 1.5) * 0.045; this.v = 0; this.cadeira.rotation.x = -this.a; }
  private mostra(): void {
    this.cadeira.rotation.x = -this.a;
    this.grupo.updateMatrixWorld(true);
    const p = this.gente[this.quem];
    if (p) p.poe(M.copy(this.lugar.matrixWorld));
  }
}
