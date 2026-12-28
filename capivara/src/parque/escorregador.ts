/** O escorregador: sobe a escadinha, senta lá em cima, desce, pousa no tapete e volta para a fila. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { Obra } from '../festas/obra';
import { Base, curva, type Mundo, type Vista } from './base';
import { CALHA, DEGRAUS, escorregador } from './pecas';
import { suave } from './pose';

const [T, U, P] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
/** Etapas da volta: espera na fila, sobe, senta, desce, pousa, volta andando. A última é de quem está indo embora. */
const [FILA, SOBE, SENTA, DESCE, POUSA, VOLTA, SAIU] = [0, 1, 2, 3, 4, 5, 6];
interface Vez { e: number; k: number; v: number; pede: number; espera: number; de: THREE.Vector3; ry: number }

/** Quanto a calha tem de grossura: ela escorrega por cima, sem afundar. */
const SOLTA = 0.03;
/** Onde a segunda espera a vez: do lado da escada, sem encostar em quem sobe. */
const ESPERA: [number, number] = [-1.2, -3.1];
export class Escorregador extends Base {
  readonly id = 'escorregador' as const;
  private calha = new THREE.CatmullRomCurve3(CALHA.map(([z, y]) => new THREE.Vector3(0, y, z)));
  private longo = this.calha.getLength();
  private vez: Vez[] = [];

  constructor(m: Mundo) {
    super(m, 'escorregador');
    const o = new Obra();
    escorregador(o);
    this.grupo.add(o.fecha());
  }
  protected chao(i: 0 | 1): [number, number, number] { return i ? [...ESPERA, 0] : [0, this.pe0(0), 0]; }
  /** Onde pisa antes do primeiro degrau: a bebê, cabeçuda, um pouco mais longe. */
  private pe0(i: number): number { const c = this.gente[i]?.c; return DEGRAUS.z0 - 0.55 - (c?.especie === 'capi' ? 0.6 * (1 - c.tamanho) : 0); }
  estado(): number[] { return this.vez.length ? this.vez.flatMap((v) => [v.e + Math.min(0.999, v.k), v.v]) : [0, 0, 0, 0]; }
  espelha(s: number[]): number[] { return [s[2], s[3], s[0], s[1]]; }
  poe(s: number[]): void {
    // a volta é uma fila de etapas: só adianta quem ficou para trás, nunca volta
    this.vez.forEach((v, i) => {
      const [e, k] = [Math.floor(s[i * 2]), s[i * 2] % 1];
      const falta = (e - v.e + 6) % 6;
      if (falta === 1 && this.ativo) v.pede = Math.max(v.pede, 1);
      if (!falta && k > v.k) v.k += (k - v.k) * 0.25;
    });
  }
  vista(): Vista { return { alvo: this.grupo.localToWorld(new THREE.Vector3(-0.1, 1.9, 0.3)), vira: 0.52, inclina: 0.15, largo: 4.9 * this.tam, alto: 5.1 * this.tam }; }
  hora(): number { const v = this.vez[0]; return this.ativo && v ? (v.e === SENTA && !v.pede ? 1 : v.e === FILA || v.e === SOBE ? 0.35 : 0) : 0; }

  async senta(a: Capivara, b: Capivara): Promise<void> {
    this.vez = [];
    await super.senta(a, b);
    this.caminhos = [0, 1].map((i) => new THREE.CatmullRomCurve3(this.rota(i), false, 'catmullrom', 0.35));
    this.vez = [0, 1].map((i) => ({ e: FILA, k: i ? 0 : 1, v: 0, pede: 0, espera: i ? 0.6 : 0, de: new THREE.Vector3(), ry: 0 }));
  }
  protected async sobe(): Promise<void> { /* começa em pé, na fila */ }
  protected async desce(i: 0 | 1): Promise<void> {
    const g = this.gente[i];
    const r = g.c.raiz;
    // quem está no alto ou na calha termina de descer com um pulinho
    g.marca(...this.pe(i));
    const de = r.position.clone();
    const [rx, rz, senta, segura] = [r.rotation.x, r.rotation.z, g.senta, g.segura[0]];
    const para = this.grupo.worldToLocal(de.clone());
    // da escada, pula para trás: do lado tem o corrimão
    if (this.vez[i]?.e === SOBE) para.set(0, 0, this.pe0(i) - 0.15); else para.set(i ? 1.45 : -1.45, 0, Math.min(2.6, para.z));
    this.grupo.localToWorld(para);
    if (this.vez[i]) this.vez[i].e = SAIU;
    if (r.position.y > 0.05) {
      g.c.pular();
      await this.m.faz(0.6, (k) => { r.position.lerpVectors(de, para, suave(0, 1, k)); r.position.y = de.y * (1 - k * k) + Math.sin(k * Math.PI) * 0.35; g.senta = senta * (1 - suave(0, 0.8, k)); g.segura = [segura * (1 - suave(0, 0.3, k)), segura * (1 - suave(0, 0.3, k))]; r.rotation.x = rx * (1 - k); r.rotation.z = rz * (1 - k); });
    }
    g.senta = 0; g.monta = 0; g.anda = 0;
    r.position.y = 0;
    r.rotation.set(0, r.rotation.y, 0);
  }
  /** Quem já está lá em cima escorrega, e quem está na calha termina de descer. */
  protected async sossega(): Promise<void> {
    for (let n = 0; n < 75 && this.vez.some((v) => v.e === SENTA || v.e === DESCE || v.e === POUSA); n++) {
      this.vez.forEach((v, i) => { if (v.e === SENTA && v.espera > 0.65) { this.troca(i, DESCE); v.v = 0.9; } }); // acaba de sentar antes de ir
      await this.m.faz(0.05);
    }
  }
  larga(): void { super.larga(); this.vez = []; }

  impulso(i: 0 | 1): void {
    if (!this.ativo) return;
    const v = this.vez[i];
    this.m.som.fx('sopro', 0.24, 1.3);
    v.pede = Math.min(2, v.pede + 1);
    if (v.e === DESCE) v.v += 0.5;
    // se ela ainda está voltando, o toque anima o amigo
    if (!this.dupla && i === 0 && (v.e === VOLTA || v.e === FILA) && this.vez[1].e === SENTA) this.vez[1].pede = 1;
  }

  passo(dt: number): void {
    this.t += dt;
    if (this.vez.length) this.vez.forEach((_, i) => this.anda1(i as 0 | 1, dt));
    else this.gente.forEach((g) => { g.peito.passo(0, dt); g.cabeca.passo(0, dt); g.riso.passo(0, dt); });
    this.poses(dt);
  }
  /** Ponto da volta andando, por fora do brinquedo (por trás dele). */
  private rota(i: number): THREE.Vector3[] {
    const l = -1 - i * 0.14; // as duas voltam pelo lado de lá, sem passar na frente da câmera
    return [[0, 3.05], [0.7 * l, 3.1], [1.6 * l, 2.55], [1.75 * l, 0.2], [1.6 * l, -2.3], [0.75 * l, -3.2], [0, this.pe0(i)]].map(([x, z]) => new THREE.Vector3(x, 0, z));
  }
  private caminhos: THREE.CatmullRomCurve3[] = [];
  private livre(i: number): boolean { const o = this.vez[1 - i]; return !(o.e === SOBE || o.e === SENTA || (o.e === DESCE && o.k < 0.35)); }
  private troca(i: number, e: number): void { const v = this.vez[i]; v.e = e; v.k = 0; v.espera = 0; }

  private anda1(i: 0 | 1, dt: number): void {
    const [g, v] = [this.gente[i], this.vez[i]];
    if (!g) return;
    const { raiz: r } = g.c;
    const k = this.tam;
    const [me, m0] = [this.relativo(i), this.grupo.rotation.y];
    let [peito, cabeca, perna, riso, sobe] = [0, 0, -1.0, 0.15, 0];
    let [anda, senta] = [0, 0];
    const poe = (x: number, y: number, z: number) => this.grupo.localToWorld(r.position.set(x, y, z));
    // a mão corre de um lugar de segurar para o outro, sem trocar num pulo
    const pega = (m: number, x: number, y: number, z: number) => { this.grupo.localToWorld(P.set(x, y, z)); g.pega[m].lerp(P, g.segura[m] < 0.05 ? 1 : 1 - Math.exp(-dt * 16)); };
    const segura = (q: number) => { const a = 1 - Math.exp(-dt * 9); g.segura = [g.segura[0] + (q - g.segura[0]) * a, g.segura[1] + (q - g.segura[1]) * a]; };
    if (v.e === SAIU) { for (const x of [g.peito, g.cabeca, g.riso, g.vira]) x.passo(0, dt); for (const x of g.ergue) x.passo(0, dt); return; }
    if (v.e === FILA) {
      segura(0);
      if (v.k < 1) {
        // a segunda chega mais perto da escada quando a primeira sobe
        const vai = this.livre(i), [ax, az] = vai ? [0, this.pe0(i)] : ESPERA;
        const p = this.grupo.worldToLocal(T.copy(r.position));
        const [dx, dz] = [ax - p.x, az - p.z];
        const d = Math.hypot(dx, dz);
        const passo = Math.min(d, 1.7 * dt);
        if (d > 0.02) { poe(p.x + (dx / d) * passo, 0, p.z + (dz / d) * passo); anda = Math.min(1, d * 5); }
        else if (vai) v.k = 1;
        r.rotation.y += curva(m0 - r.rotation.y) * (1 - Math.exp(-dt * 9));
      } else if (this.livre(i)) { this.troca(i, SOBE); }
    } else if (v.e === SOBE) {
      // degrau por degrau, segurando no corrimão
      const { n, z0, z1, alto } = DEGRAUS, de = this.pe0(i);
      v.k += dt / (2.1 - (v.pede ? 0.7 : 0));
      const q = Math.min(1, v.k) * (n + 1);
      const [d, f] = [Math.floor(q), q % 1];
      const s = d + suave(0.1, 0.85, f);
      const kk = s / (n + 1);
      const h = Math.sin(f * Math.PI) * 0.05;
      // sobe mais depressa do que avança: a barriga e o pezinho da frente passam por cima dos degraus
      const y = alto * Math.min(1, kk * 1.46);
      poe(Math.sin(q * Math.PI) * 0.035, y + h, de + (z1 + 0.35 - de) * kk);
      r.rotation.set(0, m0, Math.sin(q * Math.PI) * 0.045);
      anda = 0.85;
      peito = 0.13;
      // as mãos correm pelo corrimão, um palmo à frente do corpo
      const zm = Math.min(-0.5, de + (z1 + 0.35 - de) * kk + 0.42);
      const ym = zm > z1 ? 2.2 : zm < z0 + 0.1 ? 0.8 + (zm - z0) * 1.4 : 0.95 + ((zm - z0 - 0.1) / (z1 - z0 - 0.2)) * 1.35;
      for (const m of [0, 1]) pega(m, (m ? -1 : 1) * 0.69, Math.min(ym, y + 1.15 * me), zm);
      segura(0.96);
      if (v.k >= 1) { this.troca(i, SENTA); v.pede = 0; }
    } else if (v.e === SENTA) {
      v.espera += dt;
      const e = suave(0.1, 0.55, v.espera);
      senta = e;
      const y = CALHA[1][1] + SOLTA;
      T.copy(U.set(0, y, -0.3)); this.grupo.localToWorld(T);
      if (v.espera < 0.6) { r.position.x += (T.x - r.position.x) * e; r.position.z += (T.z - r.position.z) * e; r.position.y += (T.y - r.position.y) * e; r.rotation.set(0, m0, r.rotation.z * (1 - e)); }
      else { r.position.copy(T); r.rotation.set(0, m0, 0); }
      for (const m of [0, 1]) pega(m, (m ? -1 : 1) * 0.64, 1.6 + 0.42 * me, 0.02);
      segura(1);
      perna = -1.15 + Math.sin(this.t * 6 + i) * 0.1;
      riso = 0.4;
      peito = 0.04 + Math.sin(this.t * 2) * 0.02;
      if (this.ativo && v.espera > 0.7 && (v.pede || (i === 1 && !this.dupla && v.espera > 1.5) || v.espera > 7)) { this.troca(i, DESCE); v.v = 0.9; v.pede = 0; this.m.som.vento(1.1); }
    } else if (v.e === DESCE) {
      senta = 1;
      const x0 = 0.25 / this.longo;
      const u = Math.min(1, x0 + v.k * (1 - x0));
      const t = this.calha.getTangentAt(u, T);
      const cai = Math.atan2(-t.y, t.z);
      v.v += (Math.sin(cai) * 6.4 - 0.5 * v.v) * dt;
      v.v = Math.max(1.1, v.v);
      v.k += ((v.v * dt) / this.longo) * (1 / (1 - x0));
      const q = this.calha.getPointAt(u, U);
      const off = SOLTA;
      poe(0, q.y + Math.cos(cai) * off, q.z + Math.sin(cai) * off);
      // o corpo acompanha a calha, mas ela se segura para não deitar
      r.rotation.set(0, m0, 0, 'YXZ');
      r.rotation.x += cai * 0.8;
      perna = -1.2 - 0.12 * Math.sin(this.t * 9);
      peito = -0.12 - cai * 0.12;
      cabeca = -0.05;
      riso = 1;
      sobe = v.k > 0.16 && v.k < 0.86 ? 1 : 0;
      segura(0);
      if (v.k >= 1) { this.troca(i, POUSA); v.de.copy(r.position); v.ry = m0; g.c.pular(); this.m.som.pulo(); }
    } else if (v.e === POUSA) {
      v.k = Math.min(1, v.k + dt / 0.5);
      const q = v.k;
      r.rotation.order = 'XYZ';
      const fim = this.grupo.localToWorld(T.set(0, 0.13, 3.05));
      r.position.lerpVectors(v.de, fim, q * (1.6 - 0.6 * q));
      r.position.y += Math.sin(q * Math.PI) * 0.26 * k;
      r.rotation.set(0, m0, 0);
      senta = 1 - suave(0.1, 0.75, q);
      riso = 1;
      sobe = q > 0.3 ? 1 : 0;
      segura(0);
      if (q >= 1) {
        v.espera += dt;
        if (!v.v) { /* já comemorou */ } else { v.v = 0; g.c.freia(0.8); this.m.som.fx('mole1', 0.3, 0.8); if (i === 0 || this.dupla) this.m.conta(); }
        sobe = v.espera < 0.45 ? 1 : 0;
        if (v.espera > 0.65) { this.troca(i, VOLTA); v.pede = 0; }
      }
    } else {
      const c = this.caminhos[i];
      const L = c.getLength();
      const ritmo = Math.min(1, v.k * 14 + 0.15) * Math.min(1, (1 - v.k) * 9 + 0.2);
      v.espera += dt;
      v.k += (2.5 * ritmo * dt) / L;
      const q = c.getPointAt(Math.min(1, v.k), T);
      const y = 0.13 * (1 - suave(0.8, 1.3, Math.abs(q.x))) * (q.z > 1.5 ? 1 : 0); // desce do tapete só depois da beirada
      poe(q.x, y, q.z);
      const t = c.getTangentAt(Math.min(1, v.k), U);
      const alvo = v.k > 0.94 ? m0 : Math.atan2(t.x, t.z) + m0;
      r.rotation.set(0, r.rotation.y + curva(alvo - r.rotation.y) * (1 - Math.exp(-dt * Math.min(16, v.espera * 80))), 0); // começa a virar macio
      anda = ritmo;
      segura(0);
      if (v.k >= 1) this.troca(i, FILA);
      // a de trás para antes, se a outra ainda está na escada
      else if (v.k > 0.8 && !this.livre(i)) this.troca(i, FILA);
    }
    g.anda = anda;
    g.senta = senta;
    g.peito.passo(peito, dt);
    g.cabeca.passo(cabeca, dt);
    g.perna[0].passo(perna, dt);
    g.perna[1].passo(perna - 0.04, dt);
    g.riso.passo(riso, dt);
    for (const m of [0, 1]) g.ergue[m].passo(sobe, dt);
    if (senta > 0.2) g.paraCamera(this.m.cam.position, senta * 0.8, dt); else g.vira.passo(0, dt);
  }
  private pe(i: number): [number, number, number, number] { const p = this.gente[i].c.raiz; return [p.position.x, 0, p.position.z, p.rotation.y]; }
}
