import { Obra } from '../festas/obra';
/** Ela na cozinha, passo a passo: corta, quebra, mede, põe, mexe, bate, abre a massa, tempera, vira, cozinha, assa e enfeita. No fim, um amigo vem comer junto. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import { v3, type Palco, type Voz } from '../palco';
import { COR, FRENTE, TAMPO, bancada, colher, faca, forno, ingrediente, liquidificador, panela, rodela, sala, tabua, tampa, tigela, type Vasilha } from '../negocio/pecas';
import { DIZ, MEDE, type Passo, type Receita, type Vaso } from './dados';
import { COR_NOVA, PRATOS, casca, enfeite, espatula, frigideira, gema, inteiro, ovo, pedacos, prato, rolo, saco, saleiro, tampaPanela } from './pecas';

export interface Pedido { r: Receita; idade: 0 | 1 | 2; /** Quem vem comer. */ quem: Voz; ama: boolean; estreia: boolean; foto: string; /** Uma fala que ainda não foi dita hoje. */ fala(id: string): string }
const { cos, sin, hypot, min, max, PI, random } = Math, macio = (k: number) => k * k * (3 - 2 * k);
const CIMA = v3(0, 1, 0), cores = (id: string): [number, number] => COR_NOVA[id] ?? COR[id] ?? COR.laranja;
const FAZ: Record<Vaso | 'tabua', () => Vasilha> = { tigela, panela, liqui: liquidificador, tabua, frigideira };
const TAM: Record<Vaso | 'tabua', number> = { tigela: 1, panela: 1, liqui: 0.92, tabua: 1, frigideira: 1 };

export class Fogao {
  agora: Passo['f'] | 'come' | '' = '';
  /** Em que passo está, e quanto falta dele (de 0 a 1). */
  passo = -1; k = 0;
  /** Cada descuido tira um pouco do capricho. */
  erros = 0;
  /** O ponteiro do forno, da frigideira ou da fervura, e a parte boa. */
  ponteiro = 0; bom: [number, number] = [0, 1];
  /** Quantas vezes já fez o gesto de agora. */
  n = 0;
  readonly c: Cena;
  v: Vasilha | null = null;
  private vaso: Vaso | 'tabua' | '' = '';
  private cor = new THREE.Color(0xf6ead2);
  private cheio = 0;
  private boia = new THREE.Group();
  private boiam = 0;
  private prato: ReturnType<typeof prato> | null = null;
  private itens: { o: THREE.Object3D; id: string; dentro: boolean }[] = [];
  private fatias: THREE.Object3D[] = [];
  private ang = 0.6; private desce = 0; private treme = 0; private segura = false; private rola = 0;
  private aCada: ((dt: number) => void) | null = null;
  private falou = -9; private zumbe = 0;
  private topo: HTMLElement;
  constructor(readonly p: Palco, readonly q: Pedido) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    p.tela.insertAdjacentHTML('beforeend', `<div class="nc-topo rc-topo"><img src="${q.foto}" alt=""><span class="rc-passos">${q.r.passos.map(() => '<i></i>').join('')}</span></div><div class="rc-diz"></div>`);
    this.topo = p.tela.querySelector('.rc-topo')!;
  }

  /* ---------- o corpo dela ---------- */
  /** As patinhas na bancada: uma segura, a outra trabalha. */
  private maos(on: boolean): void {
    const k = this.p.a('capi').c;
    k.jeito = !on ? null : (q) => {
      const mexe = this.agora === 'mexe', x = mexe ? cos(this.ang) : 0, z = mexe ? sin(this.ang) : 0, treme = sin(this.p.t * 50) * 0.05 * this.treme, r = this.rola;
      q.cala(1);
      q.braco(1, -0.4 + treme - r * 0.25, 1.2, 0.2); q.mao(1, -0.2, 0.6);
      q.braco(-1, -0.38 - x * 0.16 - r * 0.25, 1.22 + z * 0.14 - this.desce * 0.35 + treme, 0.2); q.mao(-1, -0.2 - this.desce * 0.3, 0.6);
      q.gira('cabeca', this.agora ? 0.12 + z * 0.03 + this.desce * 0.06 : 0.04, x * 0.05, x * 0.04);
    };
  }
  private diz(id: string, seg = 3.4): void { if (this.p.t - this.falou > seg) { this.falou = this.p.t; void this.p.diz('capi', this.q.fala(id), false); } }
  /** A instrução escrita fica logo abaixo da barrinha; o balão da fala passa por cima dela. */
  private conta(t: string): void { const o = this.p.tela.querySelector<HTMLElement>('.rc-diz'); if (o && o.textContent !== t) { o.textContent = t; o.classList.toggle('on', !!t); } }
  private barra(k: number): void { this.k = min(1, k); const i = this.topo.querySelectorAll<HTMLElement>('i')[this.passo]; if (i) i.style.setProperty('--k', `${this.k * 100}%`); }
  private errou(fala = 'rc_cru'): void { this.erros++; this.p.m.som.nao(); this.falou = -9; this.diz(fala, 0); }

  /* ---------- a câmera ---------- */
  private cam(seg = 0.8): void { this.p.camera(0, 1.2, 0.4, 2.62, 3.9, seg, 0.3); }
  /** De cima, para abrir a massa e enfeitar. */
  private deCima(seg = 0.9): void { this.p.camera(0.04, 0.84, 0.74, 1.72, 2.75, seg, 0.92); }

  /* ---------- a vasilha ---------- */
  private boca(y = 0): THREE.Vector3 { const { v } = this; return v ? v.g.position.clone().add(v3(v.boca.x, v.boca.y * v.g.scale.y + y, v.boca.z)) : v3(0, TAMPO + 0.2, FRENTE); }
  private x0(): number { return this.vaso === 'frigideira' ? 0.02 : 0; }
  /** Traz a vasilha deste passo; a de antes sai, e o que estava nela passa para a nova. */
  private async usa(vaso: Vaso | 'tabua', leva = true): Promise<void> {
    if (this.vaso === vaso) return;
    const { c, p } = this, velha = this.v;
    if (velha) void c.leva(velha.g, velha.g.position.clone().add(v3(-2.3, 0, 0)), 0.45, 0.08).then(() => c.tira(velha.g)).catch(() => 0);
    const nova = FAZ[vaso](); this.v = nova; this.vaso = vaso;
    c.poe(nova.g, 2.3, TAMPO, FRENTE + (vaso === 'tabua' ? 0.06 : 0.02), TAM[vaso]);
    if (velha && !leva) { this.cheio = 0; this.boia = new THREE.Group(); this.boiam = 0; }
    if (vaso !== 'tabua') { nova.g.add(this.boia); this.nivel(this.cheio); }
    p.m.som.fx('toc', 0.25, 0.9); await c.leva(nova.g, v3(this.x0(), TAMPO, nova.g.position.z), 0.5, 0.06); p.m.som.fx('toc', 0.4);
  }
  /** Até onde a comida sobe e de que cor ela está. */
  private nivel(k: number): void {
    const { v } = this; if (!v || this.vaso === 'tabua' || this.vaso === 'frigideira') return;
    v.massa.visible = k > 0.01; v.massa.position.y = v.fundo; v.massa.scale.set(0.86 + 0.14 * k, max(0.02, k), 0.86 + 0.14 * k);
    (v.massa.material as THREE.MeshStandardMaterial).color.copy(this.cor);
    v.massa.geometry.computeBoundingBox(); this.boia.position.y = v.fundo + v.massa.geometry.boundingBox!.max.y * k; this.boia.scale.setScalar(v.raio / 0.3 * (0.8 + 0.2 * k));
  }
  private junta(cor: number, quanto = 0.3): void {
    const de = this.cheio, novo = new THREE.Color(cor), velha = this.cor.clone(); this.cheio = min(1, de + quanto);
    if (de < 0.02) this.cor.copy(novo);
    const alvo = de < 0.02 ? novo : velha.clone().lerp(novo, 0.42), ate = this.cheio;
    void this.c.anima(0.3, (k) => { this.cor.lerpColors(de < 0.02 ? novo : velha, alvo, k); this.nivel(de + (ate - de) * macio(k)); }).catch(() => 0);
  }
  /** Pedacinhos por cima: a fruta e o legume continuam aparecendo. */
  private solta(id: string, n = 9): void { if (this.boiam > 5) return; const o = pedacos(id, cores(id)[1], n, 0.24, this.boiam++); o.position.y = this.boiam * 0.007; this.boia.add(o); this.c.brota(o, 0.22); }

  /* ---------- cortar ---------- */
  private async corta(l: [string, string]): Promise<void> {
    const { p, c } = this;
    // o que já estava na panela espera do lado; o corte é na tábua
    const guarda = { v: this.v, vaso: this.vaso }; if (guarda.v) { void c.leva(guarda.v.g, v3(-2.4, TAMPO, FRENTE), 0.4, 0.05).catch(() => 0); this.v = null; this.vaso = ''; }
    const tb = tabua(); c.poe(tb.g, 0, TAMPO, FRENTE + 0.06); c.brota(tb.g, 0.25);
    const it = l.map((id, i) => ({ id, o: c.poe(ingrediente(id, 0.4), (i ? 1 : -1) * 1.7, TAMPO, FRENTE + 0.06) }));
    await Promise.all(it.map((x, i) => c.leva(x.o, tb.g.position.clone().add(v3(i ? 0.24 : -0.24, 0.056, 0.02)), 0.5, 0.35))); p.m.som.fx('pmad1', 0.4);
    const f = c.poe(faca(), 0.85, TAMPO + 0.5, FRENTE + 0.24, 1.05), total = 6; this.n = 0; let ocupada = false;
    const pousa = (i: number) => tb.g.position.clone().add(v3((i < 3 ? -0.24 : 0.24) - 0.12, 0.42, 0.12)); void c.leva(f, pousa(0), 0.35, 0.1).catch(() => 0);
    this.comeca('corta', 'rc_corta'); p.certo = () => ({ de: tb.g.position.clone().add(v3(this.n < 3 ? -0.24 : 0.24, 0.16, 0)), ja: !ocupada });
    p.aoPegar = () => {
      if (ocupada || this.n >= total) return;
      ocupada = true; const i = this.n++, x = it[i < 3 ? 0 : 1], k = i % 3, y0 = f.position.y;
      void c.anima(0.15, (q) => { f.position.y = y0 - 0.3 * macio(q); this.desce = macio(q); }).then(async () => {
        p.m.som.fx(['croc1', 'croc2', 'croc3'][k], 0.35); p.m.som.fx('pmad2', 0.3); p.m.solta('migalha', f.position.clone(), 0.03, v3((random() - 0.5) * 0.8, 0.9, 0.2), 0.5, 3);
        if (k < 2) { x.o.scale.set(x.o.scale.x * 0.7, x.o.scale.y * 0.94, x.o.scale.z); x.o.position.x -= 0.02; } else x.o.visible = false;
        for (let r = 0; r < 2; r++) { const j = k * 2 + r, o = c.poe(rodela(x.id), (i < 3 ? -0.36 : 0.12) + (j % 3) * 0.12, TAMPO + 0.055 + Math.floor(j / 3) * 0.02, FRENTE + 0.2 - Math.floor(j / 3) * 0.13, 1, r * 0.8); c.brota(o, 0.22); this.fatias.push(o); }
        this.barra(this.n / total); void c.anima(0.2, (q) => { this.desce = 1 - q; }).catch(() => 0); await c.leva(f, pousa(min(total - 1, this.n)), 0.2, 0.04); ocupada = false;
      }).catch(() => 0);
    };
    await p.ate(() => this.k >= 1 && !ocupada);
    this.acaba(); void c.leva(f, v3(2.2, TAMPO + 0.3, FRENTE - 0.1), 0.4, 0.2).then(() => c.tira(f)).catch(() => 0); await p.espera(0.3);
    // para onde vão as rodelas: a vasilha do próximo passo, ou o prato
    const prox = this.q.r.passos[this.passo + 1], para: Vaso | '' = prox && 'em' in prox ? prox.em : prox?.f === 'cozinha' ? 'panela' : '';
    void c.leva(tb.g, tb.g.position.clone().add(v3(-0.92, 0, -0.1)), 0.4).catch(() => 0); for (const o of this.fatias) void c.leva(o, o.position.clone().add(v3(-0.92, 0, -0.1)), 0.4, 0).catch(() => 0);
    if (para && guarda.vaso === para && guarda.v) { this.v = guarda.v; this.vaso = para; await c.leva(guarda.v.g, v3(0, TAMPO, FRENTE + 0.02), 0.45, 0.1); } else { if (guarda.v) c.tira(guarda.v.g); if (para) await this.usa(para); else { this.cheio = 0; await p.espera(0.4); } }
    for (const [i, o] of this.fatias.entries()) {
      const id = l[i < 6 ? 0 : 1];
      void c.leva(o, para ? this.boca(0) : v3(1.9, TAMPO + 0.6, FRENTE), 0.36, 0.4, 0.8).then(() => { c.tira(o); if (!para) return; p.m.som.fx('plof', 0.3, 0.9 + i * 0.04); if (i % 3 === 2) { this.junta(cores(id)[1], 0.17); this.solta(id, 7); } }).catch(() => 0);
      await p.espera(0.07);
    }
    this.fatias = []; await p.espera(0.45); await c.leva(tb.g, v3(-2.6, TAMPO, FRENTE), 0.35, 0.05); c.tira(tb.g);
  }

  /* ---------- quebrar os ovos ---------- */
  private async quebra(n: number): Promise<void> {
    const { p, c } = this; await this.usa('tigela');
    const l = Array.from({ length: n }, (_, i) => { const o = c.poe(ovo(), -1.05 + i * 0.2, TAMPO, FRENTE + 0.2, 1.25); c.brota(o, 0.3); return o; });
    this.n = 0; let vez = 0, ocupada = true;
    const alto = () => this.boca().add(v3(-0.34, 0.12, 0.08)), traz = async () => { ocupada = true; await c.leva(l[this.n], alto(), 0.35, 0.25); ocupada = false; };
    this.comeca('quebra', 'rc_quebra'); void traz().catch(() => 0);
    p.certo = () => (this.n < n ? { de: l[this.n].position.clone().add(v3(0, 0.12, 0)), ja: !ocupada } : null);
    p.aoPegar = () => {
      if (ocupada || this.n >= n) return; ocupada = true; const o = l[this.n];
      void (async () => {
        if (!vez++) { // a primeira batidinha racha na beirada
          const y = o.position.y; await c.anima(0.16, (k) => { o.position.y = y - sin(k * PI) * 0.1; o.rotation.z = -0.35 * sin(k * PI); }); p.m.som.fx('croc2', 0.3, 1.5); p.m.solta('migalha', o.position.clone(), 0.02, v3(-0.3, 0.6, 0.2), 0.4, 3); this.barra((this.n + 0.5) / n); ocupada = false; return;
        }
        vez = 0; await c.leva(o, this.boca(0.24), 0.22, 0.08); c.tira(o); p.m.som.fx('croc1', 0.35, 1.3);
        const a = c.poe(casca(1), 0, 0, 0, 1.25), b = c.poe(casca(-1), 0, 0, 0, 1.25), g = c.poe(gema(), 0, 0, 0, 1.1), m = this.boca(0.3);
        for (const x of [a, b, g]) x.position.copy(m);
        void c.leva(g, this.boca(-0.13), 0.3, 0.02).then(() => { p.m.som.fx('mole2', 0.4, 0.9); this.junta(0xf9c545, 0.2); c.tira(g); const h = gema(); h.userData.some = true; h.position.set(cos(this.n * 2.1) * 0.1, 0.0, sin(this.n * 2.1) * 0.09); this.boia.add(h); c.brota(h, 0.2); }).catch(() => 0);
        await c.anima(0.42, (k) => { a.position.x = m.x + 0.24 * macio(k); b.position.x = m.x - 0.24 * macio(k); a.rotation.z = -0.7 * k; b.rotation.z = 0.7 * k; });
        void Promise.all([c.leva(a, v3(1.9, TAMPO + 0.3, FRENTE), 0.4, 0.4), c.leva(b, v3(-1.9, TAMPO + 0.3, FRENTE), 0.4, 0.4)]).then(() => { c.tira(a); c.tira(b); }).catch(() => 0);
        this.n++; this.barra(this.n / n); this.fala123(this.n); if (this.n < n) await traz();
      })().catch(() => 0);
    };
    await p.ate(() => this.k >= 1); this.acaba(); await p.espera(0.45);
  }
  private fala123(n: number): void { if (n <= 10) void this.p.m.fala(`num${n}`, 'capi', true); }

  /* ---------- medir ---------- */
  private async mede(id: string, n: number, em: Vaso): Promise<void> {
    const { p, c, q } = this; await this.usa(em); const x0 = this.x0(), lado = em === 'frigideira' ? 0.42 : 0.5;
    if (this.v) void c.leva(this.v.g, v3(x0 + lado, TAMPO, this.v.g.position.z), 0.4, 0).catch(() => 0);
    const [, cor] = MEDE[id], H = 0.36, R = 0.17, cp = v3(-0.4, TAMPO, FRENTE + 0.14), total = n + (q.idade === 2 ? 1 : 0);
    const xic = new THREE.Group(), vidro = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [R * 0.86, 0], [R * 0.9, 0.02], [R * 1.06, H], [R * 1.1, H + 0.012]].map(([a, b]) => new THREE.Vector2(a, b)), 36), new THREE.MeshStandardMaterial({ color: 0xdff4fb, roughness: 0.08, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }));
    const dentro = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.99, R * 0.84, H, 32).translate(0, H / 2, 0), new THREE.MeshStandardMaterial({ color: cor, roughness: id === 'leite' ? 0.35 : 0.95 })); dentro.position.y = 0.012; dentro.scale.y = 0.001;
    const linha = new THREE.Mesh(new THREE.TorusGeometry(R * 1.07, 0.012, 10, 40), new THREE.MeshStandardMaterial({ color: 0xe8453c, roughness: 0.5 })); linha.rotation.x = PI / 2;
    const alca = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 10, 24, PI), new THREE.MeshStandardMaterial({ color: 0xbfe3ef, roughness: 0.15 })); alca.position.set(-R * 0.98, H * 0.52, 0); alca.rotation.z = PI / 2;
    vidro.renderOrder = 2; xic.add(dentro, vidro, linha, alca); c.poe(xic, cp.x, cp.y, cp.z); c.brota(xic, 0.3);
    const s = c.poe(saco(id, cor), -0.98, TAMPO, FRENTE - 0.02, 1.05); c.brota(s, 0.3); const pega = s.position.clone(), alto = cp.clone().add(v3(-0.34, 0.62, -0.06)), fio = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8 });
    let cheia = 0, ocupada = false, vira = 0; this.n = 0; const meia = () => q.idade === 2 && this.n === n;
    const alvo = () => { const m = meia() ? 0.46 : 0.8; this.bom = q.idade ? [m - 0.09 + q.idade * 0.012, m + 0.1 - q.idade * 0.018] : [m - 0.1, 1]; linha.position.y = 0.012 + H * m; }; alvo();
    this.comeca('mede', 'rc_mede');
    const b = p.baixo('<button class="acao verde nc-segura"><span>Segure para encher</span></button>', 'com-conta').querySelector<HTMLElement>('.nc-segura')!;
    const larga = () => {
      if (!this.segura) return; this.segura = false; b.classList.remove('foi'); if (ocupada) return;
      if (cheia < this.bom[0]) { if (cheia > 0.05) this.conta('Falta um pouquinho!'); return; }
      ocupada = true;
      void (async () => {
        if (cheia > this.bom[1]) { // passou da linha: volta para o saco e mede de novo
          this.errou('rc_passou'); await c.anima(0.5, (k) => { xic.position.x = cp.x + sin(k * 26) * 0.02 * (1 - k); }); const de = cheia; await c.anima(0.45, (k) => { cheia = de * (1 - k); }); ocupada = false; this.conta('Pare na linha vermelha'); return;
        }
        p.m.som.sino(660); await c.leva(xic, this.boca(0.3).add(v3(-0.22, 0, 0.02)), 0.4, 0.25); const de = cheia;
        await c.anima(0.35, (k) => { xic.rotation.z = -1.9 * macio(k); cheia = de * (1 - k); }); p.m.som.fx(id === 'leite' ? 'agua2' : 'plof', 0.4, 1.1); this.junta(cor, 0.75 / total); this.n++; this.barra(this.n / total); if (this.n <= n) this.fala123(this.n);
        await c.anima(0.2, (k) => { xic.rotation.z = -1.9 * (1 - k); }); cheia = 0; if (this.n < total) { alvo(); await c.leva(xic, cp, 0.35, 0.2); if (meia()) { this.conta('Agora só meia xícara!'); this.falou = -9; this.diz('rc_meia', 0); } else this.conta(`Faltam ${total - this.n}`.replace('Faltam 1', 'Falta 1')); } ocupada = false;
      })().catch(() => 0);
    };
    b.onpointerdown = (ev) => { ev.preventDefault(); if (ocupada) return; this.segura = true; b.classList.add('foi'); }; b.onpointerup = b.onpointercancel = b.onpointerleave = larga; b.oncontextmenu = (ev) => ev.preventDefault();
    this.aCada = (dt) => {
      vira += ((this.segura && !ocupada ? 1 : 0) - vira) * min(1, dt * 11); s.position.lerpVectors(pega, alto, macio(vira)); s.rotation.z = -1.75 * macio(vira);
      if (this.segura && !ocupada && vira > 0.8) {
        cheia = min(1, cheia + dt / [1.9, 1.7, 1.45][q.idade]); if (q.idade === 0) cheia = min(cheia, 0.8); // para os pequenos, a linha segura
        if (p.t - this.zumbe > 0.09) { this.zumbe = p.t; for (let i = 0; i < 2; i++) { const g = new THREE.Mesh(BOLA, fio); g.scale.setScalar(0.016 + random() * 0.012); p.voa(g, cp.clone().add(v3((random() - 0.5) * 0.06, 0.56, (random() - 0.5) * 0.05)), v3(0, -0.7, 0), 0.26, 4, 2); } if (random() < 0.3) p.m.som.fx(id === 'leite' ? 'agua1' : 'folha1', 0.16, 1.3); }
        if (cheia >= 1 && q.idade) larga();
      }
      dentro.scale.y = max(0.001, cheia); this.ponteiro = cheia;
    };
    await p.ate(() => this.k >= 1 && !ocupada); this.acaba(); this.segura = false;
    void c.some(s, 0.25).catch(() => 0); await c.some(xic, 0.25); if (this.v) await c.leva(this.v.g, v3(x0, TAMPO, this.v.g.position.z), 0.35, 0);
  }

  /* ---------- pôr ---------- */
  private async poe(l: string[], em: Vaso): Promise<void> {
    const { p, c } = this; await this.usa(em); this.itens = l.map((id, i) => { const o = c.poe(inteiro(id) ?? ingrediente(id, 0.4), i ? 0.96 : -0.96, TAMPO, FRENTE + 0.08); c.brota(o, 0.3); return { o, id, dentro: false }; });
    this.n = 0; let levando = -1; this.comeca('poe', 'rc_poe');
    p.certo = () => { const i = this.itens.find((x) => !x.dentro); return i ? { de: i.o.position.clone().add(v3(0, 0.14, 0)), para: this.boca() } : null; };
    p.aoPegar = (d) => { const [r, i] = this.itens.map((x, j) => { const t = p.naTela(x.o.position.clone().add(v3(0, 0.14, 0))); return [x.dentro ? 1e9 : hypot(t.x - d.x, t.y - d.y), j]; }).sort((a, b) => a[0] - b[0])[0]; if (r < max(52, c.px(FRENTE) * 0.3)) { levando = i; p.m.som.faz('pega'); } };
    p.aoMover = () => { if (levando >= 0) { const a = p.naFrente(FRENTE + 0.2); this.itens[levando].o.position.set(THREE.MathUtils.clamp(a.x, -1.3, 1.3), max(TAMPO, a.y - 0.14), FRENTE + 0.2); } };
    // soltou em qualquer lugar: cai na vasilha. Um toque só também vale.
    p.aoSoltar = () => {
      if (levando < 0) return; const x = this.itens[levando], n = this.n++; levando = -1; x.dentro = true;
      void (async () => { await c.leva(x.o, this.boca(0.12), 0.42, 0.45, 0.8); await c.leva(x.o, this.boca(-0.12), 0.2, 0, 0.5); c.tira(x.o); p.m.som.fx('plof', 0.5, 0.95 + n * 0.12); p.brilhos(this.boca(), 5); this.junta(cores(x.id)[1], 0.3); this.solta(x.id, 12); this.barra((n + 1) / l.length); })().catch(() => 0);
    };
    await p.ate(() => this.k >= 1); this.acaba(); await p.espera(0.4);
  }

  /* ---------- mexer e bater ---------- */
  private async mexe(em: Vaso): Promise<void> {
    await this.usa(em); const { p, c } = this, v = this.v!, precisa = [6, 8.5, 11][this.q.idade], pa = c.poe(colher(), 0, 0, 0), mao = v3(), k = p.a('capi').c; let feito = 0, bolha = 0;
    const liso = this.cor.clone().lerp(new THREE.Color(0xffffff), 0.12), de = this.cor.clone(), gemas = this.boia.children.slice();
    this.aCada = () => { const b = this.boca(-0.12); pa.position.set(b.x + cos(this.ang) * v.raio * 0.5, b.y, b.z + sin(this.ang) * v.raio * 0.45); k.pontoMao(-1, mao); pa.quaternion.setFromUnitVectors(CIMA, mao.sub(pa.position).normalize()); };
    this.aCada(0); c.brota(pa); this.comeca('mexe', 'rc_mexe');
    p.certo = () => ({ de: this.boca().add(v3(-0.2, 0, 0.1)), para: this.boca().add(v3(0.2, 0, 0.1)) });
    p.aoMover = (d) => {
      if (!d.baixo) return; const m = p.naTela(this.boca()), r = max(60, c.px(FRENTE) * 0.62), raio = c.px(FRENTE) * v.raio;
      if (hypot(d.x - m.x, d.y - m.y) > r * 1.7) return; const n = min(0.5, hypot(d.dx, d.dy) / raio / 3); if (n < 0.004) return;
      const alvo = Math.atan2((d.y - m.y) * 1.8, d.x - m.x); this.ang += Math.atan2(sin(alvo - this.ang), cos(alvo - this.ang)) * 0.6;
      feito += n; this.boia.rotation.y = -this.ang * 0.9; v.massa.rotation.y = -this.ang; this.barra(feito / precisa); this.cor.lerpColors(de, liso, this.k); this.nivel(this.cheio);
      // a gema e o ovo somem na massa; pedaço de fruta e legume fica
      for (const g of gemas) if (g.userData.some) g.scale.setScalar(max(0.01, 1 - this.k * 1.4));
      if (feito - bolha > 0.9) { bolha = feito; p.m.som.fx(random() < 0.5 ? 'mole1' : 'mole2', 0.22, 0.8 + this.k * 0.5); }
    };
    await p.ate(() => this.k >= 1); this.acaba(); await c.some(pa, 0.2);
  }
  private async bate(): Promise<void> {
    await this.usa('liqui'); const { p, c } = this, v = this.v!, t = c.poe(tampa(), 0.9, 1.6, FRENTE + 0.1), de = this.cor.clone(), alvo = new THREE.Color(PRATOS[this.q.r.id].cor); let giro = 0;
    await c.leva(t, v.g.position.clone().add(v3(0, 0.655 * v.g.scale.y, 0)), 0.4, 0.2, 0.92); v.g.attach(t); p.m.som.fx('toc', 0.4); this.comeca('bate', 'ng_bate');
    const b = p.baixo('<button class="acao verde nc-segura"><span>Segure para bater</span></button>', 'com-conta').querySelector<HTMLElement>('.nc-segura')!;
    b.onpointerdown = (ev) => { ev.preventDefault(); this.segura = true; b.classList.add('foi'); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { this.segura = false; b.classList.remove('foi'); }; b.oncontextmenu = (ev) => ev.preventDefault();
    this.aCada = (dt) => {
      if (this.segura) { this.barra(this.k + dt / 2.6); giro += dt * 26; if (p.t - this.zumbe > 0.62) { this.zumbe = p.t; p.m.som.fx('motor', 0.16, 1.7); } this.cor.lerpColors(de, alvo, macio(this.k)); this.nivel(this.cheio); this.boia.scale.multiplyScalar(max(0.01, 1 - this.k * 1.3)); }
      this.treme = this.segura ? 1 : max(0, this.treme - dt * 5); v.g.position.x = sin(p.t * 61) * 0.006 * this.treme; v.g.rotation.z = sin(p.t * 47) * 0.012 * this.treme; v.massa.rotation.y = this.boia.rotation.y = giro;
    };
    await p.ate(() => this.k >= 1); this.acaba(); this.segura = false; this.treme = 0; v.g.rotation.z = 0; await p.espera(0.3);
  }

  /* ---------- abrir a massa ---------- */
  private async abre(): Promise<void> {
    await this.usa('tabua'); const { p, c } = this, v = this.v!; v.g.scale.setScalar(1.15); const topo = TAMPO + 0.064, z0 = v.g.position.z;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshStandardMaterial({ color: 0xf6e6c4, roughness: 0.9 })); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); c.poe(g, 0, topo, z0); c.brota(g, 0.3);
    const forma = (k: number) => { const r = 0.15 + 0.21 * k, h = 0.12 - 0.1 * k; m.scale.set(r * 1.05, h, r * (1 - 0.35 * (1 - k))); m.position.y = h * 0.82; }; forma(0);
    const r = c.poe(rolo(), 0, topo + 0.24, z0 + 0.1), precisa = [2.6, 3.8, 5][this.q.idade]; let feito = 0, z = 0.1, som = 0; this.deCima(); this.comeca('abre', 'rc_massa');
    p.certo = () => ({ de: v3(0, topo + 0.1, z0 + 0.22), para: v3(0, topo + 0.1, z0 - 0.2) });
    p.aoMover = (d) => { if (!d.baixo) return; const w = d.dy / max(1, p.naTela(v3(0, topo, z0 + 0.5)).y - p.naTela(v3(0, topo, z0 - 0.5)).y), nz = THREE.MathUtils.clamp(z + w, -0.24, 0.27), a = Math.abs(nz - z); z = nz; feito += a; som += a; this.barra(feito / precisa); if (som > 0.4) { som = 0; p.m.som.fx('mole1', 0.2, 0.7 + this.k * 0.3); } };
    this.aCada = () => { forma(macio(this.k)); r.position.set(0, topo + 0.012 + 0.09 * (1 - macio(this.k)) + 0.012, z0 + z); r.children[0]?.rotation.set(0, 0, 0); r.rotation.x = z / 0.075; this.rola = -z * 2; };
    await p.ate(() => this.k >= 1); this.acaba(); this.rola = 0; await c.leva(r, v3(1.6, topo + 0.3, z0), 0.35, 0.1); c.tira(r);
    if (this.q.r.id !== 'pizza') { this.cam(0.7); await c.some(g, 0.25); await p.espera(0.3); return; } // a massa vai para a forma
    await this.empratar(true); c.tira(g);
  }

  /* ---------- temperar ---------- */
  private async sal(em: Vaso): Promise<void> {
    await this.usa(em); const { p, c, q } = this, s = c.poe(saleiro(), 0.95, TAMPO, FRENTE + 0.1, 1.15), casa = this.boca(0.42).add(v3(0.2, 0, 0.04)); c.brota(s, 0.25); await c.leva(s, casa, 0.45, 0.2); this.n = 0; let ocupada = false, fim = false;
    this.comeca('sal', 'rc_sal'); const gr = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const botao = () => { if (!q.idade || p.tela.querySelector('.rc-chega')) return; p.baixo('<button class="acao ouro rc-chega"><span>Já chega!</span></button>', 'com-conta').querySelector('button')!.onclick = () => { if (fim || ocupada) return; if (this.n < 3) { p.m.som.nao(); this.conta(this.n ? `Só ${this.n}. São 3 pitadas!` : 'Toque no saleiro'); return; } fim = true; p.m.som.sino(784); }; };
    p.certo = () => (this.n < 3 ? { de: s.position.clone().add(v3(0, 0.12, 0)), ja: !ocupada } : null);
    p.aoPegar = () => {
      if (ocupada || fim) return; ocupada = true;
      void (async () => {
        await c.anima(0.32, (k) => { s.rotation.z = 2.2 * sin(min(1, k * 1.6) * PI / 2) - (k > 0.62 ? (k - 0.62) / 0.38 * 2.2 : 0); s.position.y = casa.y + sin(k * PI * 4) * 0.03; if (k > 0.3 && k < 0.7) for (let i = 0; i < 2; i++) { const g = new THREE.Mesh(BOLA, gr); g.scale.setScalar(0.011); p.voa(g, s.position.clone().add(v3(-0.18 + (random() - 0.5) * 0.12, 0, (random() - 0.5) * 0.1)), v3(0, -0.3, 0), 0.4, 3, 3); } });
        s.rotation.z = 0; s.position.y = casa.y; this.n++; p.m.som.fx('folha1', 0.3, 1.7); this.conta(`${this.n} ${this.n > 1 ? 'pitadas' : 'pitada'}`); this.barra(min(3, this.n) / 3 * (q.idade ? 0.9 : 1));
        if (this.n > 3) { const k = p.a('capi').c; k.negar(); this.errou('rc_salgou'); this.conta('Salgou! Um pouco de água…'); await p.espera(0.7); p.m.som.fx('agua2', 0.4); p.brilhos(this.boca(), 6); await p.espera(0.6); fim = true; } else { this.fala123(this.n); if (!q.idade && this.n === 3) fim = true; }
        botao(); ocupada = false;
      })().catch(() => 0);
    };
    botao(); await p.ate(() => fim && !ocupada); this.barra(1); this.acaba(); await c.leva(s, v3(1.9, TAMPO + 0.2, FRENTE), 0.35, 0.15); c.tira(s);
  }

  /* ---------- virar no ponto ---------- */
  /** A régua do ponto: tem que tocar quando o ponteiro está na parte boa. Devolve se acertou. */
  private regua(texto: string, seg: number, bom: [number, number], vai: boolean): Promise<'bom' | 'cedo' | 'tarde'> {
    const { p } = this; this.bom = bom; this.ponteiro = 0; let r: 'bom' | 'cedo' | 'tarde' | '' = ''; const t0 = p.t;
    const d = p.baixo(`<div class="nc-forno"><span class="nc-regua ${vai ? 'vai' : ''}"><i style="left:${bom[0] * 100}%;width:${(bom[1] - bom[0]) * 100}%"></i><b class="nc-ponto"></b></span><button class="acao verde"><span>${texto}</span></button></div>`, 'com-conta'), b = d.querySelector('button')!, m = d.querySelector<HTMLElement>('.nc-ponto')!;
    b.onclick = () => { if (!r) r = this.ponteiro >= bom[0] && this.ponteiro <= bom[1] ? 'bom' : this.ponteiro < bom[0] ? 'cedo' : 'tarde'; };
    const velho = this.aCada; this.aCada = (dt) => { velho?.(dt); if (r) return; const f = (p.t - t0) / seg; this.ponteiro = vai ? min(1, f) : f % 2 < 1 ? f % 2 : 2 - (f % 2); m.style.left = `${this.ponteiro * 100}%`; if (vai && f >= 1) r = 'tarde'; };
    return p.ate(() => !!r).then(() => { this.aCada = velho; if (r === 'bom') { b.classList.add('foi'); p.m.som.sino(784); } else d.querySelector('.nc-regua')!.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 240); return r as 'bom'; });
  }
  private async vira(n: number): Promise<void> {
    const base = this.cheio > 0.02 ? this.cor.clone() : new THREE.Color(0xfdf6e8), da = this.vaso === 'tigela' ? this.v : null;
    if (da) { await this.c.leva(da.g, da.g.position.clone().add(v3(0, 0.1, 0)), 0.2); }
    await this.usa('frigideira', false); const { p, c, q } = this, v = this.v!, goma = q.r.id === 'tapioca', m = v.massa, mat = m.material as THREE.MeshStandardMaterial;
    const dourado = new THREE.Color(goma ? 0xf5e3bd : 0xdf9a44), preto = new THREE.Color(0x5a3a22), es = c.poe(espatula(), 0.98, TAMPO + 0.02, FRENTE + 0.16, 0.9, -0.5); c.brota(es, 0.25);
    const feitas: THREE.Object3D[] = []; this.n = 0; this.comeca('vira', 'rc_vira');
    const poeMassa = async () => { m.visible = true; m.rotation.set(0, 0, 0); m.position.set(0, 0.14, 0); mat.color.copy(base); p.m.som.fx('mole2', 0.35, 1.2); await c.anima(0.4, (k) => m.scale.set(0.2 + 0.8 * macio(k), 1.6 - 0.6 * k, 0.2 + 0.8 * macio(k))); };
    let feitos = 0; const lados = q.idade ? 2 : 1, total = n * lados, chia = () => { if (random() < 0.05) { p.m.solta('brilho', v.g.position.clone().add(v3((random() - 0.5) * 0.4, 0.22, (random() - 0.5) * 0.3)), 0.03, v3(0, 0.5, 0), 0.6); p.m.som.fx('folha2', 0.05, 2); } };
    for (let i = 0; i < n; i++) {
      await poeMassa();
      for (let l = 0; l < lados; l++) {
        const de = l ? dourado.clone().lerp(base, 0.55) : base.clone(), seg = ([3.6, 3, 2.5][q.idade]) * (l ? 0.82 : 1) * (n > 1 ? 1 - i * 0.08 : 1), w = [0.32, 0.24, 0.19][q.idade], a = 0.5 + random() * 0.14;
        this.aCada = () => { const k = this.ponteiro; mat.color.lerpColors(de, dourado, min(1, k / a)); if (k > a + w) mat.color.lerp(preto, min(1, (k - a - w) / (1 - a - w)) * 0.8); chia(); };
        this.conta(l ? 'Agora o outro lado' : n > 1 ? `${i + 1} de ${n}` : 'Vire no ponto');
        let r = await this.regua('Virar!', seg, [a, a + w], true);
        while (r === 'cedo') { this.errou('rc_cru'); r = await this.regua('Virar!', seg * 0.8, [a - 0.12, a + w], true); }
        if (r === 'tarde') { this.errou('rc_queimou'); for (let f = 0; f < 5; f++) p.poeira(this.boca(0.1), 2); await c.anima(0.4, (k) => { mat.color.lerp(preto, k * 0.3); m.scale.setScalar(1 - 0.1 * k); }); await c.anima(0.3, (k) => { m.position.y = 0.14 + k * 0.9; m.position.x = k * 1.6; m.rotation.z = -k * 4; }); await poeMassa(); l = -1; continue; }
        // pula, gira no ar e cai do outro lado
        p.m.som.fx('sopro', 0.3, 1.3); const lado = new THREE.Color().lerpColors(base, dourado, 0.45); this.desce = 1;
        await c.anima(0.55, (k) => { m.position.y = 0.14 + sin(k * PI) * 0.62; m.rotation.x = -k * PI * 3; if (k > 0.5 && !l) mat.color.copy(lado); v.g.rotation.z = sin(k * PI) * 0.05; }); this.desce = 0; m.rotation.x = 0; v.g.rotation.z = 0; p.m.som.fx('plof', 0.45, 0.9); p.brilhos(this.boca(), 6); this.barra(++feitos / total);
      }
      this.n++; mat.color.copy(dourado);
      if (n > 1) { const o = new THREE.Mesh(m.geometry, mat.clone()); o.castShadow = o.receiveShadow = true; c.poe(o, v.g.position.x, TAMPO + 0.2, v.g.position.z); m.visible = false; feitas.push(o); await c.leva(o, v3(-0.86, TAMPO + 0.01 + i * 0.045, FRENTE + 0.08), 0.4, 0.4, 0.92); p.m.som.fx('pop1', 0.4, 1 + i * 0.1); this.fala123(i + 1); }
    }
    this.acaba(); void c.some(es, 0.2).catch(() => 0); await p.espera(0.35);
    const po = this.empratar(false); for (const o of feitas) void c.some(o, 0.25).catch(() => 0); await po;
  }

  /* ---------- cozinhar sem derramar ---------- */
  private async cozinha(): Promise<void> {
    await this.usa('panela'); const { p, c, q } = this, v = this.v!, tp = c.poe(tampaPanela(), 1, TAMPO + 0.7, FRENTE), esp = new THREE.Group(), branco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), vapor = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < 26; i++) { const o = new THREE.Mesh(BOLA, branco), a = i * 2.4, r = 0.27 * Math.sqrt((i + 0.4) / 26); o.position.set(cos(a) * r, 0, sin(a) * r); o.scale.setScalar(0.05 + (i % 4) * 0.012); esp.add(o); } v.g.add(esp);
    await c.leva(tp, v3(0.8, TAMPO, FRENTE + 0.08), 0.4, 0.2); p.m.som.fx('toc', 0.4, 1.2);
    let fogo = 0.25, derrama = 0; const seg = [5.5, 7.5, 9][q.idade], sobe = [0.24, 0.3, 0.37][q.idade]; this.bom = [0.3, 0.86]; this.comeca('cozinha', 'rc_fogo');
    const d = p.baixo('<div class="nc-forno"><span class="nc-regua ferve"><i style="left:30%;width:56%"></i><b class="nc-ponto"></b></span><button class="acao azul"><span>Baixar o fogo</span></button></div>', 'com-conta'), m = d.querySelector<HTMLElement>('.nc-ponto')!, b = d.querySelector('button')!;
    b.onclick = () => { fogo = max(0.08, fogo - 0.42); p.m.som.fx('sopro', 0.3, 0.9); b.animate([{ scale: 0.95 }, { scale: 1 }], 160); };
    this.aCada = (dt) => {
      if (derrama > 0) derrama -= dt; else if (this.k < 1) fogo += dt * sobe * (0.8 + 0.35 * sin(p.t * 1.3)); this.ponteiro = min(1, fogo); m.style.left = `${this.ponteiro * 100}%`;
      if (fogo > this.bom[0] && fogo < this.bom[1] + 0.02) this.barra(this.k + dt / seg); this.conta(fogo < this.bom[0] ? 'Esperando ferver…' : fogo > 0.78 ? 'Vai derramar!' : 'Cozinhando…');
      esp.position.y = 0.2 + 0.2 * this.ponteiro; esp.children.forEach((o, i) => { const s = (0.05 + (i % 4) * 0.012) * (0.25 + 0.75 * this.ponteiro) * (1 + 0.16 * sin(p.t * 9 + i)); o.scale.setScalar(s); o.position.y = sin(p.t * 7 + i * 1.7) * 0.012; });
      if (p.t - this.zumbe > 0.5 - 0.3 * this.ponteiro) { this.zumbe = p.t; p.m.som.fx('bolha', 0.12 + 0.1 * this.ponteiro, 0.8 + random() * 0.4); const fuma = new THREE.Mesh(BOLA, vapor); fuma.scale.setScalar(0.035 + random() * 0.03); p.voa(fuma, this.boca(0.06).add(v3((random() - 0.5) * 0.4, 0, 0.1)), v3((random() - 0.5) * 0.15, 0.5, 0), 0.9, 0, 0); }
      if (fogo >= 1) { fogo = 0.32; derrama = 0.8; this.errou('rc_derramou'); for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(BOLA, branco); o.scale.setScalar(0.03 + random() * 0.03); p.voa(o, this.boca(0.02).add(v3((random() - 0.5) * 0.5, 0, 0.2)), v3((random() - 0.5) * 0.9, 0.7, 0.6), 0.8, 4, 2); } }
    };
    await p.ate(() => this.k >= 1); this.acaba(); void c.some(esp, 0.3).catch(() => 0); await c.leva(tp, v3(1.9, TAMPO + 0.5, FRENTE), 0.4, 0.3); c.tira(tp);
  }

  /* ---------- assar ---------- */
  private async assa(): Promise<void> {
    const { p, c, q } = this; if (!this.prato) await this.empratar(true); else this.cam(0.7);
    const pr = this.prato!, fr = forno(); c.poe(fr.g, 2.4, TAMPO, FRENTE - 0.1, 1.42); void c.leva(pr.g, v3(-0.5, TAMPO, FRENTE + 0.1), 0.5).catch(() => 0); void p.anda('capi', -0.5, 0.02, 0.15, 1.3).catch(() => 0); await c.leva(fr.g, v3(0.74, TAMPO, FRENTE - 0.1), 0.55, 0); p.m.som.fx('toc', 0.5, 0.7);
    const dentro = fr.g.position.clone().add(v3(fr.dentro.x * 1.42, fr.dentro.y * 1.42, fr.dentro.z * 1.42 - 0.03)), porta = dentro.clone().add(v3(0, 0, 0.42)); await c.leva(pr.g, porta, 0.55, 0.3, 0.6); await c.leva(pr.g, dentro, 0.25, 0, 0.56); p.m.som.fx('porta', 0.4);
    p.camera(0.12, 1.14, 0.4, 2.5, 3.7, 0.8, 0.2); this.comeca('assa', 'ng_forno'); const t0 = p.t; this.aCada = () => { const k = min(1, (p.t - t0) / 1.6); fr.luz.emissiveIntensity = 0.5 * k + 0.08 * sin(p.t * 5); };
    const bom = ([[0.5, 0.88], [0.58, 0.84], [0.64, 0.83]] as [number, number][])[q.idade]; let r = await this.regua('Tirar do forno!', [3.4, 2.6, 2][q.idade], bom, false); while (r !== 'bom') { this.errou(r === 'cedo' ? 'rc_cru' : 'ng_cedo'); r = await this.regua('Tirar do forno!', [3.4, 2.6, 2][q.idade], bom, false); }
    this.barra(1); this.acaba(); fr.luz.emissiveIntensity = 0; p.m.som.fx('sineta', 0.3); await this.troca(); await c.leva(pr.g, porta, 0.3, 0.02, 0.6); this.cam(0.7); await c.leva(pr.g, v3(-0.42, TAMPO, FRENTE + 0.12), 0.5, 0.25, 1);
    await c.leva(fr.g, v3(2.6, TAMPO, FRENTE - 0.1), 0.45, 0); c.tira(fr.g); void p.anda('capi', 0, 0.02, 0, 1.3).catch(() => 0); await c.leva(pr.g, v3(0, TAMPO, FRENTE + 0.06), 0.35, 0.05);
  }
  /** O cru vira assado, no mesmo lugar. O queijo da pizza derreteu; os outros enfeites ficam. */
  private async troca(): Promise<void> {
    const pr = this.prato!, novo = prato(this.q.r.id); for (const x of [pr.louca, ...pr.comida.children.filter((o) => !o.userData.enfeite || o.userData.enfeite === 'queijo')]) x.removeFromParent();
    const extra = pr.comida.children.slice(); pr.g.add(novo.louca); pr.louca = novo.louca; pr.comida.add(...novo.comida.children.slice()); for (const o of extra) o.position.y = PRATOS[this.q.r.id].alto(hypot(o.position.x, o.position.z));
  }
  /** Sai a vasilha, entra o prato. */
  private async empratar(cru: boolean): Promise<void> {
    if (this.prato) return; const { c, p } = this, v = this.v; this.prato = prato(this.q.r.id, cru); const z = FRENTE + 0.06;
    if (v) { p.poeira(this.boca(0), 6); void c.some(v.g, 0.25).catch(() => 0); this.v = null; this.vaso = ''; } c.poe(this.prato.g, 0, TAMPO, z); c.brota(this.prato.g, 0.35); p.m.som.fx('toc', 0.4); await p.espera(0.4);
  }

  /* ---------- enfeitar ---------- */
  private async cobre(id: string, n: number): Promise<void> {
    await this.empratar(false); const { p, c } = this, pr = this.prato!, info = PRATOS[this.q.r.id], centro = pr.g.position; this.deCima();
    const casa = v3(0.64, TAMPO, FRENTE + 0.22), pote = c.poe(potinho(), casa.x, casa.y, casa.z), l = Array.from({ length: n }, (_, i) => { const o = enfeite(id); o.userData.enfeite = id; const a = i * 2.4, r = 0.055 * Math.sqrt(i); c.poe(o, casa.x + cos(a) * r, casa.y + 0.075 + (i % 2) * 0.012, casa.z + sin(a) * r, 0.85, i); return o; }); c.brota(pote, 0.3); l.forEach((o) => c.brota(o, 0.35));
    this.n = 0; let indo: THREE.Object3D | null = null; this.comeca('cobre', 'rc_enfeita');
    const y = (r: number) => TAMPO + info.alto(r), onde = (): THREE.Vector3 => { const h = p.noChao(y(0.1)), dx = h.x - centro.x, dz = h.z - centro.z, r = hypot(dx, dz), k = r > info.raio ? info.raio / r : 1; return v3(centro.x + dx * k, y(min(r, info.raio)), centro.z + dz * k); };
    p.certo = () => { const a = this.n * 2.4, r = info.raio * 0.7; return this.n < n ? { de: v3(centro.x + cos(a) * r, y(r), centro.z + sin(a) * r) } : null; };
    p.aoPegar = () => { if (indo || this.n >= n) return; indo = l[this.n]; p.m.som.fx('pop1', 0.25, 1.4); };
    this.aCada = () => { if (indo && p.dedo.baixo) { const h = p.noChao(y(0.1) + 0.16); indo.position.lerp(v3(THREE.MathUtils.clamp(h.x, -0.7, 0.7), y(0.1) + 0.16, THREE.MathUtils.clamp(h.z, 0.3, 1.5)), 0.5); } };
    // solta onde quiser: fora do prato, cai na beirinha
    p.aoSoltar = () => { if (!indo) return; const o = indo, i = this.n++, a = onde(); indo = null; void c.leva(o, a, 0.2, 0.1, 1).then(() => { pr.comida.attach(o); p.m.som.fx('mole1', 0.2, 1.4); c.nota(i); p.brilhos(a, 3); this.barra((i + 1) / n); }).catch(() => 0); };
    await p.ate(() => this.k >= 1); this.acaba(); void c.some(pote, 0.2).catch(() => 0); await p.espera(0.55);
  }

  /* ---------- a vez de cada passo ---------- */
  private comeca(f: Passo['f'], fala: string): void { this.agora = f; this.k = 0; this.barra(0); this.p.parado = 2.2; this.falou = -9; this.diz(fala, 0); }
  private acaba(): void { const { p } = this; this.agora = ''; this.aCada = null; p.aoPegar = p.aoMover = p.aoSoltar = p.certo = null; p.mao(null); p.baixo(''); p.m.som.brilho(); this.topo.querySelectorAll('i')[this.passo]?.classList.add('feito'); this.conta(''); }
  private fazPasso(s: Passo): Promise<void> {
    switch (s.f) {
      case 'corta': return this.corta(s.l); case 'quebra': return this.quebra(s.n); case 'mede': return this.mede(s.id, s.n, s.em); case 'poe': return this.poe(s.l, s.em); case 'mexe': return this.mexe(s.em); case 'bate': return this.bate();
      case 'abre': return this.abre(); case 'sal': return this.sal(s.em); case 'vira': return this.vira(s.n); case 'cozinha': return this.cozinha(); case 'assa': return this.assa(); case 'cobre': return this.cobre(s.id, s.n);
    }
  }
  get estrelas(): number { return this.erros < 1 ? 3 : this.erros < 3 ? 2 : 1; }

  /* ---------- comer junto ---------- */
  private async come(): Promise<void> {
    const { p, c, q } = this, pr = this.prato!, info = PRATOS[q.r.id]; this.maos(false); this.cam(0.9); await c.leva(pr.g, v3(0, TAMPO, FRENTE + 0.06), 0.3, 0);
    p.confete(); p.a('capi').c.humor = 'feliz'; p.faz('comemora', 'capi'); p.m.som.festa(); await p.diz('capi', q.fala('rc_pronto'));
    p.camera(0, 1.2, 0.4, 2.9, 4.0, 0.9, 0.24); void p.anda('capi', -0.74, 0.02, 0.2, 1.4).catch(() => 0);
    const a = await p.entra(q.quem, 2.7, 0.02, -PI / 2, 0.8); a.c.raiz.position.y = 0.2; await p.anda(q.quem, 0.78, 0.02, -0.16, 1.6); a.c.acenar(); a.c.humor = 'feliz';
    if (q.ama) { p.coracoes(a, 6); await p.diz('capi', 'rc_ama'); }
    this.agora = 'come'; for (const x of ['capi', q.quem] as Voz[]) p.a(x).c.orar(3.4); await p.diz('capi', q.fala('rc_graca'));
    const cor = new THREE.MeshStandardMaterial({ color: info.cor, roughness: 0.6 }), boca = v3();
    for (let i = 0; i < 4; i++) {
      for (const x of ['capi', q.quem] as Voz[]) {
        const k = p.a(x).c, g = c.poe(garfada(cor), pr.g.position.x + (x === 'capi' ? -0.1 : 0.1), TAMPO + 0.16, pr.g.position.z); k.pontoBoca(boca); k.abrirBoca(1);
        void c.leva(g, boca.clone().add(v3(0, -0.03, 0.08)), 0.42, 0.12).then(async () => { k.abrirBoca(0); k.comer(); p.m.som.mastiga('mole', 0.2); p.m.solta('migalha', boca.clone(), 0.02, v3((random() - 0.5) * 0.5, 0.4, 0.3), 0.4, 3); await c.some(g, 0.12); }).catch(() => 0);
        const de = info.baixa ? pr.comida.scale.y : pr.comida.scale.x, ate = max(0.001, 1 - (i * 2 + (x === 'capi' ? 1 : 2)) / 8); void c.anima(0.3, (t) => { const s = de + (ate - de) * t; pr.comida.scale.set(info.baixa ? 1 : s, s, info.baixa ? 1 : s); pr.comida.visible = s > 0.02; }).catch(() => 0); await p.espera(0.55);
      }
      await p.espera(0.25);
    }
    p.m.som.engole(); p.coracoes(a, 5); p.coracoes(p.a('capi'), 4); await p.diz(q.quem, 'vo'); p.faz('comemora', 'capi', q.quem); await p.espera(1.1); this.agora = '';
  }

  async faz(): Promise<void> {
    const { p, c, q } = this; p.cenario.veste('campo'); const k = (await p.entra('capi', 0, 0.02, 0, 0.88)).c; k.raiz.position.y = 0.2; this.cam(0);
    c.poe(sala(), 0, 0, 0); c.poe(bancada(), 0, 0, 0); c.quadro = (dt) => this.aCada?.(dt); const chapeu = p.m.e.usa.cabeca ? null : cuca(); if (chapeu) k.topo.add(chapeu);
    try {
      k.humor = 'feliz'; k.acenar(); await p.espera(0.4); this.maos(true); this.falou = p.t; await p.diz('capi', q.estreia ? 'rc_adulto' : q.fala('rc_vamos'));
      for (const [i, s] of q.r.passos.entries()) { this.passo = i; this.conta(DIZ(s)); this.cam(0.7); await this.fazPasso(s); await p.espera(0.15); }
      this.passo = q.r.passos.length; await this.empratar(false); await this.come(); await p.espera(0.2);
    } finally { k.jeito = null; chapeu?.removeFromParent(); p.tela.querySelectorAll('.rc-topo, .rc-diz').forEach((x) => x.remove()); c.fecha(); }
  }
}
const BOLA = new THREE.IcosahedronGeometry(1, 1);
/** Garfinho com um pedaço da comida. */
function garfada(cor: THREE.Material): THREE.Group { const g = new THREE.Group(), prata = new THREE.MeshStandardMaterial({ color: 0xc9d1d6, roughness: 0.3 }), b = new THREE.Mesh(BOLA, cor), h = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.2, 4, 10), prata); b.scale.set(0.045, 0.034, 0.045); h.position.set(0, -0.09, 0.07); h.rotation.x = -0.65; g.add(b, h); return g; }
function potinho(): THREE.Group { const o = new Obra(); o.cor(0x9fd2dc, 0.3).torno([[0.001, 0], [0.09, 0], [0.16, 0.085], [0.15, 0.088], [0.085, 0.03], [0.001, 0.03]], 0, 0, 0, 34); return o.fecha(); }
/** O chapéu de cozinheira. */
function cuca(): THREE.Group { const o = new Obra(); o.cor(0xfffdf8, 0.9, 'pano').tubo(0.3, 0.28, 0.16, 0, -0.1, 0, -0.06, 0, 0, 34).bola(0.2, 0, 0.17, 0, 1.1, 0.9, 1.1); for (let i = 0; i < 7; i++) o.bola(0.16, cos(i * 0.9) * 0.22, 0.13, sin(i * 0.9) * 0.22, 1, 0.92, 1); return o.fecha(); }
