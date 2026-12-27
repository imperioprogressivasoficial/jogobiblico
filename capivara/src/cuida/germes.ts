/** O mundo das bactérias: ela fica pequenininha dentro de uma bolha de sabão, prende as sujas, poupa as do bem e no fim esfrega as mãos. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import { POSES } from '../maos';
import { v3, type Palco } from '../palco';
import { ESFREGA, ONDAS } from './dados';
import { bolha, fundoGermes, germe, type Germe } from './pecas';

const DO = [523, 587, 659, 698, 784, 880, 988, 1047], CANTIGA = [784, 659, 659, 587, 659, 784, 784, 880, 880, 1047, 880, 880, 784, 784];
interface Vivo { g: Germe; x: number; vy: number; fase: number; presa: THREE.Object3D | null; sobe: number; pisca: number }
const PELE = -0.04, MAO = { y: PELE + 0.36, z: 0.31 };
const BASE = 0.12, TAM = 0.4, TETO = 4.05, CHAO = 1.15;
export class JogoGermes {
  agora: '' | 'nada' | 'esfrega' = '';
  onda = 0; /** Prendeu a do bem ou deixou uma suja passar. */ erros = 0;
  vivos: Vivo[] = [];
  /** 0 a 1: quanto já esfregou. */ k = 0;
  private readonly c: Cena;
  private tiros: THREE.Object3D[] = [];
  private x = 0; private alvo = 0; private solta = 0; private falou = -9; private nota = 0; private mexeu = 0; private antes = 0;
  private topo: HTMLElement;
  /** Na hora de lavar as mãos ela desce da bolha e pisa no chão. */
  private maosJa = false; private pisa = 0;
  private casca = bolha(0.86);
  /** A espuma que cresce entre as patinhas. */
  private espuma: { o: THREE.Object3D; tam: number }[] = [];
  constructor(readonly p: Palco, readonly idade: 0 | 1 | 2, foto: string) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    p.tela.insertAdjacentHTML('afterbegin', `<div class="nc-topo"><img src="${foto}" alt=""><span class="nc-barra"><i></i></span></div>`);
    this.topo = p.tela.querySelector('.nc-topo')!;
  }
  private barra(k: number): void { this.topo.querySelector<HTMLElement>('i')!.style.width = `${Math.min(1, k) * 100}%`; }
  private diz(id: string, seg = 5): void { if (this.p.t - this.falou > seg) { this.falou = this.p.t; void this.p.diz('capi', id, false); } }
  private get ondas() { return ONDAS[this.idade]; }

  async faz(): Promise<number> {
    const { p, c } = this;
    p.cenario.g.visible = false;
    try {
      c.poe(fundoGermes(), 0, 0, 0);
      await p.entra('capi', 0, 0, 0, TAM); p.a('capi').livre = true;
      c.poe(this.casca, 0, 0.6, 0);
      p.camera(0, 2.02, 0, 3.0, 4.5, 0, 0.06);
      c.quadro = (dt) => this.quadro(dt);
      p.teto = () => p.naTela(v3(0, 1.5, 0)).y;
      await p.diz('capi', 'cu_germes');
      p.aoPegar = p.aoMover = () => { if (this.agora === 'nada') this.alvo = THREE.MathUtils.clamp(p.naFrente(0).x, -1.12, 1.12); };
      p.certo = () => {
        if (this.agora === 'esfrega') return { de: v3(-0.2, MAO.y, MAO.z), para: v3(0.2, MAO.y, MAO.z) };
        const v = this.agora === 'nada' ? this.vivos.filter((q) => !q.g.bom && !q.presa).sort((a, b) => a.g.g.position.y - b.g.g.position.y)[0] : null;
        return v ? { de: v3(this.x, 0.6, 0), para: v3(v.g.g.position.x, 0.6, 0) } : null;
      };
      for (this.onda = 0; this.onda < this.ondas.length; this.onda++) {
        this.nasce(); this.agora = 'nada';
        this.falou = -9; this.diz(this.onda ? 'cu_onda' : 'cu_sabao');
        await p.ate(() => !this.vivos.some((v) => !v.g.bom));
        this.agora = ''; c.som.brilho(); p.faz('comemora', 'capi');
        this.barra((this.onda + 1) / (this.ondas.length + 1));
        // as do bem vão embora contentes
        for (const v of this.vivos.splice(0)) void c.leva(v.g.g, v3(v.g.g.position.x * 1.4, TETO + 1.6, 0), 0.9, 0.2).then(() => c.tira(v.g.g)).catch(() => 0);
        await p.espera(1.1);
      }
      await this.maos();
      return this.erros;
    } finally { const a = p.atores.get('capi'); if (a) { a.livre = false; a.c.jeito = null; } }
  }
  private nasce(): void {
    const o = this.ondas[this.onda], n = o.sujas + o.boas, tipos = Array.from({ length: n }, (_, i) => i < o.boas);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tipos[i], tipos[j]] = [tipos[j], tipos[i]]; }
    tipos.forEach((bom, i) => {
      const g = germe(bom, i), x = ((i % 4) - 1.5) * 0.68 + (Math.random() - 0.5) * 0.2, y = TETO + 0.2 + Math.floor(i / 2) * 0.78;
      this.c.poe(g.g, x, y, 0, 1.08); this.vivos.push({ g, x, vy: o.desce * (0.85 + Math.random() * 0.3), fase: Math.random() * 6, presa: null, sobe: 0, pisca: 0 });
    });
  }
  private quadro(dt: number): void {
    const { p, c } = this, a = p.a('capi').c;
    // ela boia dentro da bolha, atrás do dedo
    const antes = this.x; this.x += (this.alvo - this.x) * Math.min(1, dt * 8);
    this.pisa = Math.min(1, this.pisa + (this.maosJa ? dt * 1.6 : 0)); const macio = this.pisa * this.pisa * (3 - 2 * this.pisa), y = (BASE + Math.sin(p.t * 1.8) * 0.035) * (1 - macio) + PELE * macio;
    a.raiz.position.set(this.x, y, 0); a.raiz.rotation.z += (-(this.x - antes) / Math.max(dt, 0.001) * 0.1 - a.raiz.rotation.z) * Math.min(1, dt * 8);
    this.casca.position.set(this.x, y + 0.44, 0.02); this.casca.scale.setScalar(0.64 * (1 + Math.sin(p.t * 2.3) * 0.015));
    if (this.agora === 'nada') {
      this.solta -= dt;
      if (this.solta <= 0) { this.solta = [0.42, 0.4, 0.38][this.idade]; const b = c.poe(bolha(0.085), this.x, y + 1.06, 0.05); this.tiros.push(b); c.som.fx('pop2', 0.07, 1.5 + Math.random() * 0.3); }
    }
    for (const b of this.tiros.slice()) {
      b.position.y += dt * 3.1; b.position.x += Math.sin(p.t * 7 + b.position.y * 3) * dt * 0.05;
      const v = this.vivos.find((q) => !q.presa && !(q.g.bom && q.pisca > 0) && Math.hypot(q.g.g.position.x - b.position.x, q.g.g.position.y - b.position.y) < 0.32);
      if (v) { this.pega(v); this.tiraTiro(b); } else if (b.position.y > TETO + 0.9) this.tiraTiro(b);
    }
    for (const v of this.vivos.slice()) {
      const o = v.g.g; v.fase += dt; v.pisca = Math.max(0, v.pisca - dt);
      v.g.pontas.rotation.z += dt * (v.g.bom ? 0.5 : 0.9); v.g.corpo.rotation.z = Math.sin(v.fase * 2.4) * 0.14; v.g.corpo.scale.y = 1 + Math.sin(v.fase * 5) * 0.035;
      if (v.presa) {
        v.sobe += dt; o.position.y += dt * (0.5 + v.sobe * 0.9); v.g.corpo.rotation.z += dt * 0; v.presa.position.copy(o.position);
        if (v.sobe > 0.75) { this.estoura(o.position); c.tira(v.presa); c.tira(o); this.vivos.splice(this.vivos.indexOf(v), 1); }
        continue;
      }
      o.position.y -= dt * v.vy * (o.position.y > TETO ? 3.2 : 1); o.position.x = THREE.MathUtils.clamp(v.x + Math.sin(v.fase * 1.1) * 0.22, -1.24, 1.24);
      if (o.position.y < CHAO) { // chegou embaixo: dá uma risadinha e volta lá para cima
        if (!v.g.bom) { this.erros++; c.som.fx('boing', 0.16, 1.4); }
        const y0 = o.position.y; v.x = -v.x * 0.8 || 0.4; v.vy = Math.max(0.16, v.vy * 0.92); v.pisca = 0.9; void c.anima(0.75, (k) => { o.position.y = y0 + (TETO - 0.4 - y0) * (1 - (1 - k) ** 2); }).catch(() => 0);
      }
    }
    if (this.agora === 'esfrega') this.lava(dt);
  }
  private tiraTiro(b: THREE.Object3D): void { this.c.tira(b); this.tiros.splice(this.tiros.indexOf(b), 1); }
  private pega(v: Vivo): void {
    const { c, p } = this;
    if (v.g.bom) { this.erros++; v.pisca = 1.4; c.som.nao(); this.diz('cu_bom', 4); const o = v.g.corpo; void c.anima(0.4, (k) => o.scale.setScalar(1 + Math.sin(k * 14) * 0.12 * (1 - k))).catch(() => 0); return; }
    v.presa = c.poe(bolha(0.36), v.g.g.position.x, v.g.g.position.y, 0.02); c.som.sino(DO[this.nota++ % 8]); c.som.fx('bolha', 0.3, 0.9 + Math.random() * 0.3); v.x = v.g.g.position.x;
    if (this.nota % 5 === 0) p.faz('palmas', 'capi');
  }
  private estoura(q: THREE.Vector3): void { this.c.som.fx('pop3', 0.25, 1.2); for (let i = 0; i < 7; i++) { const v = v3((Math.random() - 0.5) * 1.8, (Math.random() - 0.2) * 1.4, 0.3); if (i % 2) this.p.m.solta('brilho', q.clone(), 0.05, v, 0.8); else this.p.voa(bolha(0.05), q.clone(), v, 0.8, -0.1, 0); } }

  /* ---------- lavar as mãos ---------- */
  private async maos(): Promise<void> {
    const { p, c } = this, a = p.a('capi').c;
    for (const b of this.tiros.slice()) this.tiraTiro(b);
    this.alvo = 0; this.maosJa = true; p.camera(0, 0.42, 0, 1.12, 1.75, 0.9, 0.05);
    void c.some(this.casca, 0.3).catch(() => 0); c.som.fx('pop3', 0.3);
    await p.espera(0.7);
    // as duas patinhas na frente, uma esfregando a outra
    const t = a.tamanho, P = POSES[t < 0.78 ? 0 : t < 0.93 ? 1 : 2];
    a.jeito = (q) => { const s = Math.sin(this.mexeu * 9); q.cala(1); for (const l of [1, -1] as const) { q.braco(l, P[0], P[1] + 0.14 * s * l, P[2]); q.mao(l, P[3] + 0.12 * s * l, P[4]); } q.gira('cabeca', 0.08, 0, s * 0.04); };
    for (let i = 0; i < 22; i++) { const u = i * 2.4, r = 0.012 + 0.075 * Math.sqrt(i / 22), o = c.poe(bolha(1), Math.cos(u) * r * 1.35, MAO.y + Math.sin(u) * r * 0.8, MAO.z + 0.03 + (i % 3) * 0.012, 0.001); this.espuma.push({ o, tam: 0.02 + ((i * 7) % 5) * 0.005 }); }
    this.falou = p.t; this.agora = 'esfrega'; this.antes = p.dedo.x;
    void p.diz('capi', 'cu_esfrega', false);
    await p.ate(() => this.k >= 1);
    this.agora = ''; a.jeito = null; for (const q of this.espuma) void c.some(q.o, 0.25).catch(() => 0);
    this.barra(1); c.som.fx('agua2', 0.3); for (let i = 0; i < 16; i++) p.m.solta('agua', v3((Math.random() - 0.5) * 0.26, 0.86, MAO.z), 0.018, v3(0, -0.4, 0), 0.6, 2);
    await p.espera(0.5); p.faz('comemora', 'capi'); c.som.festa(); p.confete?.(); p.coracoes(p.a('capi'), 5);
    await p.diz('capi', 'cu_germes_fim'); await p.espera(0.4);
  }
  private lava(dt: number): void {
    const { p, c } = this, d = p.dedo, anda = d.baixo ? Math.abs(d.x - this.antes) : 0; this.antes = d.x;
    const vai = Math.min(1, anda / Math.max(dt, 0.001) / 260); this.mexeu += dt * vai * 1.7;
    const k0 = this.k; this.k = Math.min(1, this.k + (dt * vai) / ESFREGA[this.idade]);
    // a espuma cresce bolinha por bolinha enquanto esfrega
    this.espuma.forEach((q, i) => { const k = THREE.MathUtils.clamp(this.k * 1.25 * this.espuma.length - i, 0, 1); q.o.scale.setScalar(Math.max(0.001, q.tam * k * (1 + Math.sin(p.t * 5 + i) * 0.08))); });
    // a cantiga anda com a esfregada: parou de esfregar, parou a música
    if (Math.floor(this.k * 28) !== Math.floor(k0 * 28)) { c.som.sino(CANTIGA[Math.floor(this.k * 28) % 14]); }
    if (vai > 0.3 && Math.random() < dt * 14) p.voa(bolha(0.012 + Math.random() * 0.02), v3((Math.random() - 0.5) * 0.2, MAO.y + Math.random() * 0.06, MAO.z + 0.05), v3((Math.random() - 0.5) * 0.3, 0.3, 0.05), 1.4, -0.06, 0);
    this.barra((this.ondas.length + this.k) / (this.ondas.length + 1));
  }
}
