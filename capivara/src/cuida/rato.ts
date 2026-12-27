/** O jogo do ratinho: cada resto vai para a sua lixeira e, depois, o caminho dos queijos leva o ratinho para a toca. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import { bancada, sala, FRENTE, TAMPO } from '../negocio/pecas';
import { v3, type Palco } from '../palco';
import { COISAS, SEPARA, sorteiaCoisas, type Lixo } from './dados';
import { trilha, type Trilha } from './trilhas';
import { coisa, lixeira, mexeRato, queijo, rato, toca, type Rato } from './pecas';

const macio = (k: number) => k * k * (3 - 2 * k), DO = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319];
export class JogoRato {
  agora: '' | 'separa' | 'leva' = '';
  /** Erros nas duas partes: viram estrelas. */ erros = 0;
  readonly fila: string[];
  readonly conta: Trilha;
  feitos = 0;
  /** Os queijos na tela, com o número de cada um (os testes tocam por aqui). */
  queijos: { o: THREE.Object3D; n: string; p: THREE.Vector3; foi: boolean }[] = [];
  lixos: { q: Lixo; o: THREE.Object3D; boca: THREE.Vector3 }[] = [];
  item: THREE.Object3D | null = null;
  private readonly c: Cena;
  private readonly r: Rato = rato();
  private anda = 0; private acena = 0; private pula = 0;
  /** Erros seguidos no mesmo passo: no segundo, o queijo certo se mexe. */ private seguidos = 0;
  private pega = false; private presa = true; private falou = -9;
  private topo: HTMLElement;
  constructor(readonly p: Palco, readonly idade: 0 | 1 | 2, foto: string) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    this.fila = sorteiaCoisas(idade); this.conta = trilha(idade);
    p.tela.insertAdjacentHTML('afterbegin', `<div class="nc-topo"><img src="${foto}" alt=""><span class="nc-barra"><i></i></span></div>`);
    this.topo = p.tela.querySelector('.nc-topo')!;
  }
  private barra(k: number): void { this.topo.querySelector<HTMLElement>('i')!.style.width = `${Math.min(1, k) * 100}%`; }
  private diz(id: string, seg = 4): void { if (this.p.t - this.falou > seg) { this.falou = this.p.t; void this.p.diz('capi', id, false); } }

  private monta(): void {
    const { c, p } = this, n = SEPARA[this.idade].lixeiras.length, passo = n > 3 ? 0.5 : 0.66, tam = n > 3 ? 1.0 : 1.3;
    c.poe(sala(), 0, 0, 0); c.poe(bancada(), 0, 0, 0);
    SEPARA[this.idade].lixeiras.forEach((q, i) => { const x = (i - (n - 1) / 2) * passo, o = c.poe(lixeira(q), x, 0.05, 1.62, tam); this.lixos.push({ q, o, boca: v3(x, 0.05 + 0.46 * tam, 1.62) }); });
    c.poe(this.r.g, 0.98, TAMPO, FRENTE - 0.04, 0.62, -0.3);
    c.quadro = (dt) => { this.pula = Math.max(0, this.pula - dt * 1.6); mexeRato(this.r, p.t, Math.max(this.anda, this.pula > 0 ? 1 : 0), this.acena); this.balanca(dt); };
    p.certo = () => {
      if (this.presa) return null;
      if (this.agora === 'separa' && this.item) return { de: this.item.position.clone().add(v3(0, 0.12, 0)), para: this.lixos.find((l) => l.q === COISAS[this.fila[this.feitos]])!.boca };
      const q = this.agora === 'leva' ? this.queijos.find((x) => !x.foi && x.n === this.conta.certos[this.feitos]) : null;
      return q ? { de: q.p.clone().add(v3(0, 0.12, 0)) } : null;
    };
  }
  /** A lixeira de baixo do dedo abre um sorriso: cresce um tiquinho. */
  private balanca(dt: number): void {
    const alvo = this.pega ? this.perto() : null, n = this.lixos.length > 3 ? 1.0 : 1.3;
    for (const l of this.lixos) { const t = l === alvo ? n * 1.1 : n; l.o.scale.setScalar(l.o.scale.x + (t - l.o.scale.x) * Math.min(1, dt * 14)); }
    if (this.pega && this.item) { const d = this.p.naFrente(1.42); this.item.position.lerp(v3(THREE.MathUtils.clamp(d.x, -1.5, 1.5), THREE.MathUtils.clamp(d.y - 0.08, 0.3, 2.4), 1.42), 1 - Math.exp(-dt * 26)); this.item.rotation.z = Math.sin(this.p.t * 9) * 0.1; }
  }
  /** A lixeira debaixo do dedo (só quando ele está na altura delas). */
  private perto(): JogoRato['lixos'][number] | null {
    const { dedo } = this.p, q = this.lixos.map((l) => { const a = this.p.naTela(l.boca), b = this.p.naTela(l.boca.clone().setY(0)); return { l, dx: Math.abs(dedo.x - a.x), alto: a.y - 90, baixo: b.y + 40 }; }).sort((a, b) => a.dx - b.dx)[0];
    return q && q.dx < 62 && dedo.y > q.alto && dedo.y < q.baixo ? q.l : null;
  }

  async faz(): Promise<number> {
    const { p, c } = this;
    p.cenario.g.visible = false;
    try {
      this.monta();
      await p.entra('capi', -0.3, 0.05, 0);
      { const n = this.lixos.length; p.camera(0, n < 3 ? 1.0 : 0.94, 0.8, n < 3 ? 2.42 : n < 4 ? 2.6 : 2.86, 3.3, 0, 0.16); }
      this.acena = 1;
      await p.diz('capi', 'cu_rato');
      this.acena = 0;
      this.agora = 'separa'; this.falou = p.t; void p.diz('capi', 'cu_separa', false);
      p.aoPegar = (d) => {
        if (this.presa) return;
        if (this.agora === 'separa' && this.item) {
          const a = p.naTela(this.item.position.clone().add(v3(0, 0.12, 0)));
          if (Math.hypot(d.x - a.x, d.y - a.y) < 74) { this.pega = true; this.p.m.som.toque(); return; }
          const l = this.perto(); if (l) void this.joga(l); // tocar na lixeira também vale
        } else if (this.agora === 'leva') this.toca(d.x, d.y);
      };
      p.aoSoltar = () => { if (!this.pega) return; this.pega = false; const l = this.perto(); if (l) void this.joga(l); else if (this.item) void c.leva(this.item, this.mesa, 0.3, 0.1).catch(() => 0); };
      while (this.feitos < this.fila.length) { await this.proximo(); const n = this.feitos; await p.ate(() => this.feitos > n && !this.presa); }
      await this.casa();
      return this.erros;
    } finally { this.presa = true; }
  }
  private readonly mesa = v3(0.18, TAMPO, FRENTE + 0.12);
  private async proximo(): Promise<void> {
    this.presa = true;
    const o = coisa[this.fila[this.feitos]]();
    this.item = this.c.poe(o, this.mesa.x, TAMPO + 1.7, this.mesa.z, 1.18, 0.3);
    this.p.m.som.fx('vupt2', 0.2, 1.3);
    await this.c.anima(0.42, (k) => { o.position.y = TAMPO + 1.7 * (1 - k * k); });
    this.p.m.som.fx('pouso', 0.3, 1.2); this.p.poeira?.(this.mesa.clone(), 3);
    await this.c.anima(0.16, (k) => o.scale.set(1.18 * (1 + Math.sin(k * Math.PI) * 0.14), 1.18 * (1 - Math.sin(k * Math.PI) * 0.16), 1.18));
    o.scale.setScalar(1.18); this.presa = false;
  }
  /** Soltou na lixeira `l`: a certa engole, a errada devolve. */
  async joga(l: JogoRato['lixos'][number]): Promise<void> {
    const { c, p, item } = this; if (!item || this.presa) return;
    this.presa = true;
    if (COISAS[this.fila[this.feitos]] !== l.q) {
      this.erros++; c.som.nao(); p.a('capi').c.negar();
      const x = l.o.position.x; void c.anima(0.4, (k) => { l.o.position.x = x + Math.sin(k * 25) * 0.035 * (1 - k); }).catch(() => 0);
      await c.leva(item, this.mesa, 0.42, 0.25); item.rotation.z = 0; this.presa = false; this.diz('cu_quase', 3); return;
    }
    await c.leva(item, l.boca.clone().add(v3(0, 0.1, 0)), 0.24, 0.12);
    const s = item.scale.x; await c.anima(0.2, (k) => { item.position.y = l.boca.y + 0.1 - k * 0.42; item.scale.setScalar(s * (1 - k * 0.55)); }); c.tira(item); this.item = null;
    c.som.sino(DO[this.feitos % 10]); c.som.fx('plof', 0.25, 1.1);
    void c.anima(0.36, (k) => l.o.scale.set(1.3 * (1 + Math.sin(k * 9) * 0.05 * (1 - k)), l.o.scale.x * (1 - Math.sin(k * 9) * 0.08 * (1 - k)), 1.3)).catch(() => 0);
    for (let i = 0; i < 5; i++) p.m.solta('brilho', l.boca.clone().add(v3((Math.random() - 0.5) * 0.3, 0.05, 0.1)), 0.045, v3((Math.random() - 0.5) * 0.8, 0.9, 0.2), 0.8);
    this.pula = 0.8; this.feitos++; this.barra(this.feitos / this.fila.length / 2);
    if (this.feitos % 3 === 0) p.faz('palmas', 'capi');
    await p.espera(0.12); this.presa = false;
  }

  /* ---------- o caminho dos queijos ---------- */
  private async casa(): Promise<void> {
    const { c, p } = this;
    this.presa = true; this.agora = ''; this.item = null;
    // some a bancada: agora é no chão, visto um pouco de cima
    for (const l of this.lixos) void c.some(l.o, 0.3).catch(() => 0);
    const b = c.coisas[1]; await c.anima(0.45, (k) => { b.position.y = -macio(k) * 1.2; }); c.tira(b);
    this.r.g.position.set(-0.8, 0.05, 3.0); this.r.g.scale.setScalar(0.62); this.r.g.rotation.y = 0.4;
    const t = c.poe(toca(), 0.86, 0.05, -0.86, 1.15); c.brota(t);
    void p.anda('capi', -0.72, -0.55, 0.25).catch(() => 0);
    p.camera(0, 0.3, 1.02, 2.86, 3.8, 0.9, 0.62);
    // casas do chão, de baixo para cima; cada número cai numa delas
    const xs = [-0.86, 0, 0.86], zs = [2.5, 1.78, 1.06, 0.34], casas = zs.flatMap((z, l) => xs.map((x) => v3(x + (l % 2 ? 0.1 : -0.06), 0.05, z))).filter((q) => !(q.x < -0.5 && q.z > 2.2));
    const { certos, outros } = this.conta, nums = [...certos, ...outros];
    for (let i = casas.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [casas[i], casas[j]] = [casas[j], casas[i]]; }
    const meus = casas.slice(0, nums.length).sort((a, z) => z.z - a.z);
    // os mais novos sobem na ordem; os maiores precisam procurar
    if (this.idade) for (let i = meus.length - 1; i > 0; i--) { const j = Math.max(0, i - Math.floor(Math.random() * 3)); [meus[i], meus[j]] = [meus[j], meus[i]]; }
    await p.espera(0.5);
    for (const [i, n] of nums.entries()) { const o = c.poe(queijo(), meus[i].x, 0.05, meus[i].z, this.conta.tamanho ? 0.42 + +n * 0.2 : 1.05, 0.2 - (i % 3) * 0.2); c.brota(o, 0.3); c.som.fx('pop1', 0.18, 0.9 + i * 0.06); this.queijos.push({ o, n, p: meus[i], foi: false }); await p.espera(0.09); }
    if (!this.conta.tamanho) this.placas();
    p.dica(this.conta.dica);
    this.feitos = 0; this.agora = 'leva'; this.presa = false; this.falou = p.t;
    void p.diz('capi', this.conta.fala, false);
    await p.ate(() => this.feitos >= certos.length && !this.presa);
    this.agora = ''; p.dica('');
    await this.salta(t.position.clone().add(v3(0, 0, 0.34)), 0.8);
    this.r.g.rotation.y = 0; this.acena = 1; p.falaBaixo = false; p.faz('comemora', 'capi'); c.som.festa(); p.confete?.(); p.coracoes(p.a('capi'), 5); this.barra(1);
    await p.diz('capi', 'cu_rato_fim');
    this.acena = 0; const s = this.r.g.scale.x; await c.anima(0.6, (k) => { this.r.g.position.z = t.position.z + 0.34 * (1 - k); this.r.g.scale.setScalar(s * (1 - k * 0.45)); }); this.r.g.visible = false; c.som.fx('porta', 0.25, 1.5);
    await p.espera(0.6);
  }
  private placas(): void { const q0 = this.c.quadro; this.c.quadro = (dt) => { q0?.(dt); for (const [i, q] of this.queijos.entries()) this.p.etiqueta(`cu${i}`, q.foi ? '' : q.n, q.p.clone().add(v3(0, 0.34, 0))); }; }
  private toca(x: number, y: number): void {
    const { p, c } = this;
    const q = this.queijos.filter((k) => !k.foi).map((k) => { const a = p.naTela(k.p.clone().add(v3(0, 0.18, 0))); return { k, d: Math.hypot(a.x - x, a.y - y) }; }).sort((a, b) => a.d - b.d)[0];
    if (!q || q.d > 58) return;
    if (q.k.n !== this.conta.certos[this.feitos]) {
      this.erros++; c.som.nao(); this.diz('cu_ordem', 3); if (++this.seguidos > 1) { const s = this.queijos.find((x) => !x.foi && x.n === this.conta.certos[this.feitos]); if (s) { const t = s.o.scale.x; void c.anima(0.9, (k) => s.o.scale.setScalar(t * (1 + Math.sin(k * Math.PI * 3) ** 2 * 0.22))).catch(() => 0); } }
      const o = q.k.o, r = o.rotation.y; void c.anima(0.4, (k) => { o.rotation.y = r + Math.sin(k * 22) * 0.3 * (1 - k); }).catch(() => 0); return;
    }
    this.presa = true; this.seguidos = 0;
    void (async () => {
      await this.salta(q.k.p.clone().add(v3(-0.05, 0, 0.16)), 0.5);
      c.som.fx('croc2', 0.35, 1.5); c.som.sino(DO[this.feitos]); q.k.foi = true;
      await c.some(q.k.o, 0.2);
      for (let i = 0; i < 4; i++) p.m.solta('migalha', q.k.p.clone().add(v3(0, 0.2, 0.1)), 0.02, v3((Math.random() - 0.5) * 1.2, 1.1, 0.3), 0.6, 4);
      this.feitos++; this.barra(0.5 + this.feitos / this.conta.certos.length / 2); this.presa = false;
    })().catch(() => 0);
  }
  /** Vai aos pulinhos até lá, olhando para onde vai. */
  private async salta(para: THREE.Vector3, seg: number): Promise<void> {
    const g = this.r.g, de = g.position.clone(), giro = Math.atan2(para.x - de.x, para.z - de.z), n = Math.max(1, Math.round(de.distanceTo(para) / 0.55)), r0 = g.rotation.y;
    this.anda = 1; this.c.som.fx('cuic2', 0.12, 1.6);
    await this.c.anima(seg, (k) => { g.position.lerpVectors(de, para, macio(k)); g.position.y = 0.05 + Math.abs(Math.sin(k * Math.PI * n)) * 0.16; g.rotation.y = r0 + Math.atan2(Math.sin(giro - r0), Math.cos(giro - r0)) * Math.min(1, k * 4); });
    this.anda = 0;
  }
}
