/** A obra: pôr as pedras da base, soltar as paredes do guindaste, pregar o telhado e pintar. Uma etapa de cada vez, no capricho. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena, type Peca } from '../brigas/cena';
import { v3, type Palco } from '../palco';
import type { Etapa, Planta } from './dados';
import { CORES_CASA, CasaEmObra, FORMA, chaoLote, guindaste, martelo, monta, rolo } from './modelos';

export type PassoObra = '' | 'conta' | 'pedra' | 'parede' | 'prego' | 'cor' | 'pinta';
export interface PedidoObra { planta: Planta; etapa: Etapa; cor: number; /** Idade da criança: 0 (até 6), 1 ou 2. */ idade: 0 | 1 | 2; /** Terminou uma etapa: guarda na hora, com o capricho de 1 a 3. */ fez(etapa: number, capricho: number, cor: number): void }
const macio = (k: number) => k * k * (3 - 2 * k);
/** Tamanho da casa no palco e o lugar dela. */
const T = 1.5, ONDE = v3(0.3, 0, -0.9);
/** Quantas pedras cabem na base: colunas e fileiras. */
const GRADE: [number, number][] = [[2, 2], [3, 2], [4, 3]];

export class Construcao {
  agora: PassoObra = '';
  /** Quanto falta deste passo, de 0 a 1. */
  k = 0;
  /** A resposta da conta, para os testes. */
  certo = 0;
  /** Onde a parede está balançando: 0 é bem no meio. E o anel do prego: 1 é a hora certa. */
  mira = 9;
  /** Pontos de capricho desta etapa: um por acerto, meio pelo quase. */
  private pontos: number[] = [];
  readonly casa: CasaEmObra;
  private readonly c: Cena;
  private readonly chao: THREE.Group;
  private grua: THREE.Group | null = null;
  private corda: THREE.Mesh | null = null;
  private falou = -9;
  private topo: HTMLElement;
  constructor(readonly p: Palco, readonly q: PedidoObra) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    this.casa = new CasaEmObra(q.planta, q.cor);
    this.chao = chaoLote(true);
    p.tela.insertAdjacentHTML('beforeend', '<div class="nc-topo cs-topo"><ol>' + ['base', 'parede', 'telhado', 'tinta'].map((n, i) => `<li class="${i < q.etapa ? 'feito' : ''}" data-e="${i}" aria-label="${n}">${DESENHO[i]}</li>`).join('') + '</ol><span class="nc-barra"><i></i></span></div>');
    this.topo = p.tela.querySelector('.cs-topo')!;
  }
  /** As medidas, os números que o joguinho pede por idade. */
  private get f() { return FORMA[this.q.planta]; }
  private barra(k: number): void { this.k = Math.min(1, k); this.topo.querySelector<HTMLElement>('.nc-barra i')!.style.width = `${this.k * 100}%`; }
  private diz(id: string, seg = 3.4): void { if (this.p.t - this.falou > seg) { this.falou = this.p.t; void this.p.diz('capi', id, false); } }
  /** Ponto da casa (nas medidas dela) no mundo. */
  private no(x: number, y: number, z: number): THREE.Vector3 { return v3(x, y, z).multiplyScalar(T).add(ONDE); }
  private etapa(n: number): void { this.topo.querySelectorAll<HTMLElement>('li').forEach((li, i) => { li.className = i < n ? 'feito' : i === n ? 'agora' : ''; }); this.barra(0); this.pontos = []; }
  private capricho(): number { const n = this.pontos.length || 1; return 1 + Math.round((2 * this.pontos.reduce((a, b) => a + b, 0)) / n); }
  private longe(seg: number): void { const alto = Math.max(4.4, this.f.alto * T + 1.5); this.p.camera(0, alto / 2 - 0.35, -0.3, 4.3, alto, seg, 0.16); }

  /* ---------- 1. a base ---------- */
  private async base(): Promise<void> {
    const { p, c, q, f } = this, [col, fil] = GRADE[q.idade], total = col * fil;
    this.etapa(0);
    p.camera(0.1, 0.35, -0.1, 3.9, 4.3, 0.9, 0.72);
    this.diz('cs_base', 0);
    await p.espera(1);
    let erros = 0;
    if (q.idade) {
      const outras = [total, total + (q.idade === 2 ? col : 1), total - (q.idade === 2 ? fil : 1)].sort((a, b) => a - b);
      erros = await this.pergunta(`<em>${fil}</em> fileiras de <em>${col}</em> pedras. Quantas pedras?`, total, outras, 'cs_quantas', Array.from({ length: fil }, () => `<span class="cs-fila">${'<i></i>'.repeat(col)}</span>`).join(''));
    }
    const larg = (f.r ? f.r * 1.5 : f.w) * T, fundo = (f.r ? f.r * 1.5 : f.d) * T, cx = larg / col, cz = fundo / fil;
    const buracos = Array.from({ length: total }, (_, i) => ONDE.clone().add(v3(-larg / 2 + cx * ((i % col) + 0.5), 0.082, -fundo / 2 + cz * (Math.floor(i / col) + 0.5))));
    const marcas = buracos.map((b) => c.poe(monta((o) => { o.cor(0x8a5b36, 1, 'pedra').cubo(cx * 0.94, 0.02, cz * 0.92, 0, 0, 0, 0, 0, 0, 0.01).cor(0x6b4526, 1, 'pedra').cubo(cx * 0.84, 0.025, cz * 0.82, 0, 0, 0, 0, 0, 0, 0.01); }), b.x, b.y, b.z));
    // quem já sabe multiplicar põe uma fileira de cada vez
    const junto = q.idade === 2 ? col : 1, levas = total / junto, cheio: boolean[] = Array(levas).fill(false);
    const pedra = () => monta((o) => { for (let i = 0; i < junto; i++) o.cor(o.um([0xb9b0a3, 0xc4bbae, 0xada498]), 0.95, 'pedra').cubo(cx * 0.92, 0.2, cz * 0.88, (i - (junto - 1) / 2) * cx, 0, 0, 0, 0, 0, 0.05); });
    const nasce = v3(0.1, 0.02, 1.35), alvoDe = (i: number) => (junto === 1 ? buracos[i].clone() : v3(ONDE.x, 0.082, buracos[i * col].z));
    const pecas: Peca[] = []; let postas = 0;
    const nova = () => { if (pecas.length >= levas) return; const o = c.poe(pedra(), nasce.x, nasce.y, nasce.z, junto === 1 ? 1 : 0.92); c.brota(o, 0.25); pecas.push({ o, casa: nasce.clone(), em: -1 }); };
    nova(); this.agora = 'pedra'; this.falou = p.t; void p.diz('capi', 'cs_pedras', false);
    c.arrasta(pecas, (x, _i, onde) => {
      const livres = cheio.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0), l = livres.map(alvoDe);
      const n = livres[Math.max(0, c.perto(onde, l, 0.8))];
      cheio[n] = true; x.presa = true; x.em = n; postas++;
      void c.leva(x.o, alvoDe(n), 0.3, 0.35, 1).then(() => {
        p.m.som.fx('halter1', 0.35, 0.9 + postas * 0.04); p.poeira(alvoDe(n), 4); if (junto === 1) marcas[n].visible = false; else for (let i = 0; i < col; i++) marcas[n * col + i].visible = false;
        this.pontos.push(1); this.barra(postas / levas); if (!q.idade) void p.m.fala(`num${postas}`, 'capi', true); else c.nota(postas);
        nova();
      }).catch(() => 0);
    }, () => { const x = pecas.find((y) => !y.presa), i = cheio.indexOf(false); return x && i >= 0 ? [x, alvoDe(i)] : null; });
    await p.ate(() => this.k >= 1);
    c.largou(); this.agora = '';
    if (erros) this.pontos = [1, 1, Math.max(0, 1 - erros * 0.7)];
    await p.espera(0.4);
    const l = this.casa.laje; l.visible = true; const sobe = q.planta === 'arvore';
    p.m.som.fx(sobe ? 'vupt' : 'pano1', 0.3);
    for (const x of pecas) void c.some(x.o, 0.35).catch(() => 0);
    await c.anima(sobe ? 1.1 : 0.45, (k) => { const s = Math.max(0.02, macio(k)); l.scale.set(sobe ? 0.4 + 0.6 * s : 1, s, sobe ? 0.4 + 0.6 * s : 1); });
    p.brilhos(ONDE.clone().add(v3(0, 0.3, 0.6)), 10); p.faz('palmas', 'capi');
  }
  /** Uma conta com três respostas. Devolve quantas vezes errou. */
  private async pergunta(texto: string, certo: number, opcoes: number[], fala: string, desenho: string): Promise<number> {
    const { p } = this; let ok = false, erros = 0;
    this.certo = certo; this.agora = 'conta';
    const d = p.baixo(`<div class="vd-conta"><h3>${texto}</h3><div class="vd-meio"><div class="cs-filas">${desenho}</div></div><div class="vd-respostas">${opcoes.map((n) => `<button data-n="${n}">${n}</button>`).join('')}</div></div>`, 'com-conta');
    this.falou = p.t; void p.diz('capi', fala, false);
    d.querySelectorAll<HTMLButtonElement>('[data-n]').forEach((b) => { b.onclick = () => {
      if (ok || b.disabled) return;
      if (Number(b.dataset.n) === certo) { ok = true; b.classList.add('certo'); p.m.som.sino(784); return; }
      erros++; b.disabled = true; p.m.som.nao(); this.falou = -9; this.diz('cs_quase', 0);
      d.querySelector('.cs-filas')!.classList.add('conta');
    }; });
    await p.ate(() => ok);
    this.agora = ''; await p.espera(0.5); p.baixo('');
    return erros;
  }

  /* ---------- 2. as paredes ---------- */
  private async guincho(): Promise<void> {
    const { c, p } = this;
    if (this.grua) return;
    const g = c.poe(guindaste(), 1.95, 0, -1.9, Math.max(1.32, (this.f.alto * T + 0.9) / 3.62)); this.grua = g;
    const x = g.position.x; await c.anima(0.6, (k) => { g.position.x = x + 1.6 * (1 - macio(k)); }); p.m.som.fx('range1', 0.2);
    this.corda = c.poe(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: 0x6b5a48, roughness: 0.9 })), 0, 0, 0); this.corda.visible = false;
  }
  /** A corda vai do braço do guindaste até este ponto. */
  private puxa(ate: THREE.Vector3 | null): void {
    const r = this.corda; if (!r || !this.grua) return;
    r.visible = !!ate; if (!ate) return;
    const y = this.grua.position.y + 3.6 * this.grua.scale.y, de = v3(ate.x * 0.3 + ONDE.x * 0.7, y, ate.z), v = de.clone().sub(ate);
    r.position.copy(de); r.scale.y = v.length(); r.quaternion.setFromUnitVectors(v3(0, 1, 0), v.normalize());
  }
  private async paredes(): Promise<void> {
    const { p, c, q, casa, f } = this, n = casa.n;
    this.etapa(1); this.longe(0.9); casa.laje.visible = true; casa.acerta();
    await this.guincho();
    this.diz('cs_parede', 0);
    const amplo = 0.74, vel = [1.5, 2.05, 2.6][q.idade], bom = [0.3, 0.2, 0.14][q.idade], quase = [0.62, 0.42, 0.32][q.idade];
    const cima = Math.min(f.y1 + 0.55, (this.grua!.scale.y * 3.3) / T);
    for (let i = 0; i < n; i++) {
      const w = casa.fiadas[i], pousa = f.y0 + i * casa.passo; let solta = false, t = i % 2 ? Math.PI : 0;
      w.visible = true; w.position.set(0, cima, 0); c.brota(w, 0.25);
      this.agora = 'parede'; p.parado = 1.4;
      p.certo = () => ({ de: this.no(0, cima * 0.55, f.d / 2) });
      p.aoPegar = () => {
        if (solta || this.agora !== 'parede') return;
        if (Math.abs(this.mira) > quase) { c.quase(); this.pontos.push(0.2); void c.anima(0.22, (k) => { w.position.y = cima + Math.sin(k * Math.PI) * 0.12; }).catch(() => 0); this.diz('cs_quase'); return; }
        solta = true;
      };
      c.quadro = (dt) => { if (solta) return; t += dt * vel; w.position.x = Math.sin(t) * amplo; w.rotation.z = -Math.cos(t) * 0.05; this.mira = w.position.x; this.puxa(this.no(w.position.x, cima + casa.passo, 0)); };
      await p.ate(() => solta);
      this.agora = ''; p.aoPegar = null; p.certo = null; p.mao(null); this.puxa(null);
      const x0 = w.position.x, certo = Math.abs(x0) <= bom, r0 = w.rotation.z;
      p.m.som.fx('vupt2', 0.15);
      await c.anima(0.24, (k) => { w.position.y = cima + (pousa - cima) * k * k; w.rotation.z = r0 * (1 - k); });
      p.m.som.fx('halter1', 0.4, 0.85 + i * 0.06); p.poeira(this.no(x0, pousa, f.d / 2), 5);
      if (!certo) { p.m.som.fx('pano2', 0.2); await c.anima(0.3, (k) => { w.position.x = x0 * (1 - macio(k)); }); } else w.position.x = 0;
      this.pontos.push(certo ? 1 : 0.5); this.barra((i + 1) / n);
      if (certo) { p.brilhos(this.no(0, pousa + casa.passo / 2, f.d / 2 + 0.15), 7); c.nota(i); if (i === 1 || i === 3) this.diz('cs_meio'); }
    }
    c.quadro = null; this.mira = 9; p.faz('comemora', 'capi');
    await p.espera(0.6);
  }

  /* ---------- 3. o telhado ---------- */
  private async telhado(): Promise<void> {
    const { p, c, q, casa, f } = this;
    this.etapa(2); this.longe(0.9);
    casa.laje.visible = true; await this.guincho();
    casa.sobe = 1.5; casa.telhado(); casa.acerta(); this.diz('cs_telhado', 0);
    const bico = (f.alto - 0.1);
    await c.anima(1.7, (k) => { casa.sobe = 1.5 * (1 - macio(k)); casa.acerta(); this.puxa(this.no(0, bico + casa.sobe, 0)); });
    this.puxa(null); p.m.som.fx('halter2', 0.4); p.poeira(this.no(0, f.y1, f.d / 2), 7);
    const n = [3, 4, 5][q.idade], ciclo = [1.9, 1.5, 1.2][q.idade], larg = Math.min(f.w, 1.7) * 0.84, z = f.r ? f.r * 0.98 : f.d / 2;
    // no castelinho os pregos vão nas duas torres e no meio; nas outras casas, na beirada da frente
    const torres = [[-0.96, 0.32], [0.68, 0.32], [0, 0], [-0.68, 0.32], [0.96, 0.32]];
    const pregos = Array.from({ length: n }, (_, i) => { const nc = q.planta === 'castelo', x = nc ? torres[i][0] : -larg / 2 + (i * larg) / (n - 1), zz = nc ? (torres[i][1] ? 0.63 : 0.6) : f.r ? Math.sqrt(Math.max(0.05, f.r * f.r - x * x)) : z; const o = c.poe(monta((b) => { b.cor(0x8c979e, 0.35).tubo(0.02, 0.012, 0.2, 0, 0, -0.1, Math.PI / 2, 0, 0, 10).cor(0xf2b632, 0.35).tubo(0.066, 0.066, 0.03, 0, 0, 0.09, Math.PI / 2, 0, 0, 16); }), 0, 0, 0, 1.25); o.position.copy(this.no(x, nc && !x ? 1.2 : f.y1 - 0.07, zz)); o.position.z += 0.16; o.visible = false; return { o, fundo: 0, z: o.position.z }; });
    p.camera(ONDE.x, this.no(0, f.y1, 0).y + 0.1, ONDE.z + (z * T), q.planta === 'castelo' ? 4.5 : 3.4, 3.4, 0.8, 0.14); await p.espera(0.5);
    for (const x of pregos) { x.o.visible = true; c.brota(x.o, 0.2); p.m.som.fx('tique', 0.2); await p.espera(0.1); }
    const mt = c.poe(martelo(), 0, 0, 0, 1.25); mt.visible = false;
    p.tela.insertAdjacentHTML('beforeend', '<div class="cs-anel"><i></i></div>'); const anel = p.tela.querySelector<HTMLElement>('.cs-anel')!;
    let t = 0, i = 0, batendo = false; this.agora = 'prego'; p.parado = 1.2; p.falaPe = true; // o balão vai para o pé da tela: aqui ele taparia os pregos
    const abre = (k: number) => 2.7 - 2.1 * k; // o anel fecha de 2,7 até 0,6; em 1 ele encosta no prego
    p.certo = () => (i < n ? { de: pregos[i].o.position.clone() } : null);
    c.quadro = (dt) => { if (batendo || i >= n) { anel.style.opacity = '0'; return; } t += dt / ciclo; const s = abre(t % 1); this.mira = s; const q2 = p.naTela(pregos[i].o.position); anel.style.opacity = '1'; anel.style.translate = `${q2.x}px ${q2.y}px`; anel.style.setProperty('--s', String(s)); anel.classList.toggle('ja', Math.abs(s - 1) < folga); };
    const folga = [0.55, 0.36, 0.26][q.idade];
    p.aoPegar = () => {
      if (batendo || i >= n) return;
      batendo = true; const x = pregos[i], bem = Math.abs(this.mira - 1) < folga, alvo = x.o.position.clone(); mt.visible = true;
      void c.anima(0.16, (k) => { mt.position.copy(alvo).add(v3(0.44, -0.2, 0.3)); mt.rotation.set(0, 0, 1.15 - 0.75 * (1 - k)); }).then(async () => {
        p.m.som.fx(bem ? 'halter1' : 'toc', bem ? 0.45 : 0.35, 1.2 + i * 0.05); x.fundo += bem ? 1 : 0.5; this.pontos.push(bem ? 1 : 0.4);
        const z0 = x.o.position.z, z1 = x.z - 0.17 * Math.min(1, x.fundo); await c.anima(0.08, (k) => { x.o.position.z = z0 + (z1 - z0) * k; });
        if (bem) { p.brilhos(alvo, 6); c.nota(i); } else this.diz('cs_quase');
        if (x.fundo >= 1) { i++; this.barra(i / n); if (i === 2) this.diz('cs_meio'); }
        await p.espera(0.12); mt.visible = false; t = 0; batendo = false;
      }).catch(() => 0);
    };
    await p.ate(() => i >= n && !batendo);
    this.agora = ''; p.aoPegar = null; p.certo = null; p.mao(null); c.quadro = null; this.mira = 9; anel.remove();
    for (const x of pregos) x.o.visible = false; p.falaPe = false;
    this.longe(0.8); p.faz('comemora', 'capi');
    const g = this.grua; if (g) { const x = g.position.x; void c.anima(0.7, (k) => { g.position.x = x + 2 * macio(k); }).then(() => { g.visible = false; }).catch(() => 0); }
    await p.espera(0.7);
  }

  /* ---------- 4. a tinta ---------- */
  private async pinta(): Promise<void> {
    const { p, c, q, casa, f } = this;
    this.etapa(3); casa.telhado(); casa.sobe = 0; casa.pintou = 0; casa.acerta(); this.longe(0.9);
    let cor = -1; this.agora = 'cor';
    const d = p.baixo(`<div class="cs-cores">${CORES_CASA.map((x, i) => `<button data-cor="${i}" style="--c:${x.tom}" aria-label="${x.nome}"></button>`).join('')}</div>`, 'com-conta');
    this.diz('cs_cor', 0);
    d.querySelectorAll<HTMLElement>('[data-cor]').forEach((b) => { b.onclick = () => { if (cor >= 0) return; cor = Number(b.dataset.cor); p.m.som.fx('pincel', 0.4); b.classList.add('foi'); }; });
    await p.ate(() => cor >= 0); await p.espera(0.2); p.baixo('');
    casa.comTinta(cor);
    const r = c.poe(rolo(), 0, 0, 0, 1.5), z = ONDE.z + (f.r ?? f.d / 2) * T + 0.35, meio = this.no(0, f.alto * 0.45, 0); r.position.set(meio.x - f.w * T * 0.4, meio.y, z); c.brota(r, 0.25);
    this.agora = 'pinta'; this.falou = -9; this.diz('cs_pinta', 0); p.parado = 1.6;
    const precisa = [4.5, 6, 7][q.idade] * f.w * T; let feito = 0, som = 0;
    p.certo = () => ({ de: v3(meio.x - f.w * T * 0.4, meio.y, z), para: v3(meio.x + f.w * T * 0.4, meio.y, z) });
    const passa = () => { const a = p.naFrente(z); r.position.set(THREE.MathUtils.clamp(a.x, ONDE.x - f.w * T * 0.75, ONDE.x + f.w * T * 0.75), THREE.MathUtils.clamp(a.y, 0.4, f.alto * T), z); };
    p.aoPegar = passa;
    p.aoMover = (dd) => { if (!dd.baixo) return; passa(); const m = Math.min(0.5, Math.hypot(dd.dx, dd.dy) / c.px(z)); feito += m; som += m; if (som > 0.75) { som = 0; p.m.som.fx(Math.random() < 0.5 ? 'escova1' : 'escova2', 0.28, 0.7); p.m.solta('brilho', r.position.clone(), 0.04, v3((Math.random() - 0.5) * 0.6, -0.3, 0.2), 0.5); } };
    c.quadro = (dt) => { const alvo = Math.min(1, feito / precisa); casa.pintou += (alvo - casa.pintou) * Math.min(1, dt * 7); casa.acerta(); this.barra(alvo); };
    await p.ate(() => this.k >= 1);
    this.agora = ''; p.aoPegar = p.aoMover = null; p.certo = null; p.mao(null); await p.espera(0.35);
    c.quadro = null; casa.pintou = 1; casa.acerta(); this.pontos = [1]; await c.some(r, 0.25);
    this.q.cor = cor;
    const g = casa.g; await c.anima(0.4, (k) => g.scale.set(T * (1 + Math.sin(k * Math.PI) * 0.04), T * (1 - Math.sin(k * Math.PI) * 0.05), T)); g.scale.setScalar(T); casa.acerta();
    p.confete(); p.a('capi').c.humor = 'feliz'; p.faz('comemora', 'capi'); p.m.som.festa();
    await p.diz('capi', 'cs_pronta');
  }

  /** Faz as etapas que der para fazer agora: depois da base e das paredes, a massa pede para secar. */
  async faz(): Promise<void> {
    const { p, c, q, casa } = this;
    p.cenario.veste('campo');
    c.poe(this.chao, ONDE.x, 0.0, ONDE.z, T * 1.02); c.poe(casa.g, ONDE.x, 0.04, ONDE.z, T); casa.mostra(q.etapa);
    const k = (await p.entra('capi', -1.32, 0.95, 0.35, 0.52)).c; k.humor = 'feliz';
    this.longe(0);
    try {
      k.acenar(); await p.espera(0.5);
      let e = q.etapa;
      while (e < 4) {
        await [() => this.base(), () => this.paredes(), () => this.telhado(), () => this.pinta()][e]();
        const cap = this.capricho(); this.topo.querySelectorAll('li')[e].className = 'feito'; q.fez(e, cap, q.cor);
        if (e < 2) { this.longe(0.6); p.m.som.festa(); await p.diz('capi', 'cs_seca'); break; }
        e = (e + 1) as Etapa;
      }
      await p.espera(0.3);
    } finally { p.falaPe = false; p.tela.querySelectorAll('.cs-topo, .cs-anel').forEach((x) => x.remove()); c.fecha(); }
  }
}
/** Os quatro desenhinhos da obra: base, parede, telhado e tinta. */
const DESENHO = [
  '<svg viewBox="0 0 24 24"><path d="M3 17h18v4H3zM5 12h6v4H5zM13 12h6v4h-6z"/></svg>', '<svg viewBox="0 0 24 24"><path d="M3 5h8v4H3zM13 5h8v4h-8zM3 11h4v4H3zM9 11h7v4H9zM18 11h3v4h-3zM3 17h8v4H3zM13 17h8v4h-8z"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M12 3 1.5 13H5v8h14v-8h3.5z"/></svg>', '<svg viewBox="0 0 24 24"><path d="M4 3h14v6H4zM18 5h3v7h-8v3h1v7h-4v-7h1v-5h8V7h-1z"/></svg>',
];
