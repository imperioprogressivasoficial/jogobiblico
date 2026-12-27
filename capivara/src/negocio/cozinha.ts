/** Preparar para vender: põe na vasilha, mexe, bate, corta ou assa, e a travessa sai cheia. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import { v3, type Palco } from '../palco';
import { PRODUTOS, opcoes, type Produto } from '../barraca/dados';
import { produto } from '../barraca/pecas';
import { LOTE, RECEITAS } from './dados';
import { COR, FRENTE, TAMPO, assadeira, bancada, colher, faca, forminha, forno, ingrediente, liquidificador, panela, rodela, sala, tabua, tampa, tigela, travessa, type Vasilha } from './pecas';

export type Passo = '' | 'poe' | 'mexe' | 'bate' | 'corta' | 'assa' | 'conta';
export interface Preparo { p: Produto; /** O que vai na vasilha. */ usa: string[]; /** Quantos já havia na prateleira. */ antes: number; idade: 0 | 1 | 2; estreia: boolean; foto(p: Produto): string }
const macio = (k: number) => k * k * (3 - 2 * k), LADOS = [-0.94, 0.94];

export class Cozinha {
  agora: Passo = '';
  /** Quanto falta deste passo, de 0 a 1. */
  k = 0;
  /** A resposta da conta, para os testes. */
  certo = 0;
  /** Onde está o ponteiro do forno e a parte boa. */
  ponteiro = 0;
  readonly bom: [number, number];
  private readonly c: Cena;
  private v!: Vasilha;
  private itens: { o: THREE.Object3D; id: string; dentro: boolean }[] = [];
  private forno: ReturnType<typeof forno> | null = null;
  private segura = false;
  private treme = 0;
  private giro = 0;
  private falou = -9;
  private topo: HTMLElement;
  constructor(readonly p: Palco, readonly q: Preparo) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    this.bom = [[0.5, 0.88], [0.58, 0.86], [0.64, 0.84]][q.idade] as [number, number];
    p.tela.insertAdjacentHTML('beforeend', `<div class="nc-topo"><img src="${q.foto(q.p)}" alt=""><span class="nc-barra"><i></i></span></div>`);
    this.topo = p.tela.querySelector('.nc-topo')!;
  }
  /** Em que ponto da volta está a colher, e quanto a faca desceu. */
  private ang = 0.6;
  private desce = 0;
  /** As patinhas ficam na bancada: uma segura a vasilha, a outra trabalha. */
  private maos(on: boolean): void {
    const k = this.p.a('capi').c;
    k.jeito = !on ? null : (q) => {
      const mexe = this.agora === 'mexe', x = mexe ? Math.cos(this.ang) : 0, z = mexe ? Math.sin(this.ang) : 0, treme = Math.sin(this.p.t * 50) * 0.05 * this.treme;
      q.cala(1);
      q.braco(1, -0.4 + treme, 1.2, 0.2); q.mao(1, -0.2, 0.6);
      q.braco(-1, -0.38 - x * 0.16, 1.22 + z * 0.14 - this.desce * 0.35 + treme, 0.2); q.mao(-1, -0.2 - this.desce * 0.3, 0.6);
      q.gira('cabeca', this.agora ? 0.12 + z * 0.03 + this.desce * 0.06 : 0.04, x * 0.05, x * 0.04);
    };
  }
  private get jeito() { return RECEITAS[this.q.p].jeito; }
  private barra(k: number): void { this.k = Math.min(1, k); this.topo.querySelector<HTMLElement>('i')!.style.width = `${this.k * 100}%`; }
  private diz(id: string, seg = 3.4): void { if (this.p.t - this.falou > seg) { this.falou = this.p.t; void this.p.diz('capi', id, false); } }
  /** Meio da vasilha, no mundo. */
  private boca(y = 0): THREE.Vector3 { return this.v.g.position.clone().add(v3(this.v.boca.x, this.v.boca.y * this.v.g.scale.y + y, this.v.boca.z)); }

  private monta(): void {
    const { c, p, q } = this;
    c.poe(sala(), 0, 0, 0); c.poe(bancada(), 0, 0, 0);
    this.v = { forno: tigela, liqui: liquidificador, panela, tabua }[this.jeito]();
    c.poe(this.v.g, this.jeito === 'liqui' ? -0.36 : this.jeito === 'forno' ? -0.16 : 0, TAMPO, FRENTE + (this.jeito === 'tabua' ? 0.06 : 0.02), this.jeito === 'liqui' ? 0.92 : 1);
    if (this.jeito === 'forno') { this.forno = forno(); c.poe(this.forno.g, 0.86, TAMPO, FRENTE - 0.06); }
    q.usa.forEach((id, i) => { const x = this.jeito === 'forno' ? [-1.14, -0.74][i] : this.jeito === 'liqui' ? [-1.05, 0.62][i] : LADOS[i]; this.itens.push({ o: c.poe(ingrediente(id, 0.42), x, TAMPO, FRENTE + (this.jeito === 'forno' && i ? 0.2 : 0.06)), id, dentro: false }); });
    c.quadro = (dt) => this.quadro(dt);
    p.certo = () => {
      if (this.agora === 'poe') { const i = this.itens.find((x) => !x.dentro); return i ? { de: i.o.position.clone().add(v3(0, 0.14, 0)), para: this.boca() } : null; }
      if (this.agora === 'mexe') return { de: this.boca().add(v3(-0.2, 0, 0.1)), para: this.boca().add(v3(0.2, 0, 0.1)) };
      return this.agora === 'corta' ? { de: this.boca(0.12) } : null;
    };
  }
  private quadro(dt: number): void {
    const { v } = this;
    this.pa?.();
    if (this.agora === 'bate') {
      if (this.segura) { this.barra(this.k + dt / 2.6); this.giro += dt * 26; if (this.p.t - this.zumbe > 0.62) { this.zumbe = this.p.t; this.p.m.som.fx('motor', 0.16, 1.7); } this.pinta(this.k); }
      this.treme = this.segura ? 1 : Math.max(0, this.treme - dt * 5);
      v.g.position.x = -0.36 + Math.sin(this.p.t * 61) * 0.006 * this.treme; v.g.rotation.z = Math.sin(this.p.t * 47) * 0.012 * this.treme;
      v.massa.rotation.y = this.giro;
      if (this.k >= 1) { this.agora = ''; this.segura = false; }
    }
    if (this.agora === 'assa') { const seg = [3.4, 2.7, 2.1][this.q.idade], f = (this.p.t / seg) % 2; this.ponteiro = f < 1 ? f : 2 - f; const m = this.p.tela.querySelector<HTMLElement>('.nc-ponto'); if (m) m.style.left = `${this.ponteiro * 100}%`; }
  }
  private zumbe = 0;
  /** Arruma a colher na patinha, a cada quadro. */
  private pa: (() => void) | null = null;
  /** A massa muda de cor conforme mistura: do primeiro ingrediente para a mistura dos dois. */
  private pinta(k: number): void {
    const l = this.q.usa.map((id) => new THREE.Color((COR[id] ?? COR.laranja)[1])), alvo = l.reduce((a, b) => a.lerp(b, 0.5), l[0].clone());
    (this.v.massa.material as THREE.MeshStandardMaterial).color.copy(l[l.length - 1]).lerp(alvo, macio(k));
  }

  /* ---------- pôr na vasilha ---------- */
  private async poe(): Promise<void> {
    const { p, c } = this;
    this.agora = 'poe'; p.parado = 2.4;
    let levando = -1;
    const perto = (d: { x: number; y: number }) => this.itens.map((x, i) => { const t = p.naTela(x.o.position.clone().add(v3(0, 0.14, 0))); return [x.dentro ? 1e9 : Math.hypot(t.x - d.x, t.y - d.y), i]; }).sort((a, b) => a[0] - b[0])[0];
    p.aoPegar = (d) => { const [r, i] = perto(d); if (r < Math.max(52, c.px(FRENTE) * 0.3)) { levando = i; p.m.som.faz('pega'); } };
    p.aoMover = () => { if (levando >= 0) { const a = p.naFrente(FRENTE + 0.2); this.itens[levando].o.position.set(THREE.MathUtils.clamp(a.x, -1.3, 1.3), Math.max(TAMPO, a.y - 0.14), FRENTE + 0.2); } };
    // soltou em qualquer lugar: cai na vasilha. Um toque só também vale.
    p.aoSoltar = () => { if (levando < 0) return; const x = this.itens[levando], n = this.itens.filter((y) => y.dentro).length; levando = -1; x.dentro = true; void this.cai(x, n); };
    await p.ate(() => this.itens.every((x) => x.dentro));
    p.aoPegar = p.aoMover = p.aoSoltar = null; this.agora = ''; p.mao(null);
    await p.espera(0.75);
  }
  private async cai(x: { o: THREE.Object3D; id: string }, n: number): Promise<void> {
    const { c, p, v } = this, som = p.m.som;
    if (this.jeito === 'tabua') { await c.leva(x.o, v.g.position.clone().add(v3(n ? 0.24 : -0.24, 0.056, 0.02)), 0.45, 0.4); som.fx('pmad1', 0.4); return; }
    await c.leva(x.o, this.boca(0.12), 0.42, 0.45, 0.8);
    await c.leva(x.o, this.boca(-0.12), 0.2, 0, 0.55);
    c.tira(x.o); som.fx(this.jeito === 'forno' ? 'mole1' : 'plof', 0.5, 0.95 + n * 0.12); p.brilhos(this.boca(), 5);
    v.massa.visible = true; v.massa.position.y = v.fundo; this.pinta(0);
    const de = n ? 0.5 : 0.05, ate = n ? 1 : 0.5; await c.anima(0.3, (k) => v.massa.scale.set(0.86 + 0.14 * (de + (ate - de) * k), de + (ate - de) * macio(k), 0.86 + 0.14 * (de + (ate - de) * k)));
  }

  /* ---------- os jeitos ---------- */
  private async mexe(fala: string): Promise<void> {
    const { p, c, v } = this, precisa = [7, 10, 13][this.q.idade];
    const pa = c.poe(colher(), 0, 0, 0); let feito = 0, bolha = 0; const mao = v3(), cima = v3(0, 1, 0), k = p.a('capi').c;
    // o cabo da colher aponta para a patinha que mexe
    const poe = () => { const b = this.boca(-0.12); pa.position.set(b.x + Math.cos(this.ang) * v.raio * 0.5, b.y, b.z + Math.sin(this.ang) * v.raio * 0.45); k.pontoMao(-1, mao); pa.quaternion.setFromUnitVectors(cima, mao.sub(pa.position).normalize()); };
    this.pa = poe; poe(); c.brota(pa); this.barra(0); this.agora = 'mexe'; p.parado = 2; this.diz(fala, 0);
    const anda = (d: { x: number; y: number; dx: number; dy: number }) => {
      const m = p.naTela(this.boca()), r = Math.max(60, c.px(FRENTE) * 0.62), raio = c.px(FRENTE) * v.raio;
      if (Math.hypot(d.x - m.x, d.y - m.y) > r * 1.7) return;
      const n = Math.min(0.5, Math.hypot(d.dx, d.dy) / raio / 3); if (n < 0.004) return;
      const alvo = Math.atan2((d.y - m.y) * 1.8, d.x - m.x); this.ang += Math.atan2(Math.sin(alvo - this.ang), Math.cos(alvo - this.ang)) * 0.6;
      feito += n; v.massa.rotation.y = -this.ang; this.barra(feito / precisa); this.pinta(this.k);
      if (feito - bolha > 0.9) { bolha = feito; p.m.som.fx(Math.random() < 0.5 ? 'mole1' : 'mole2', 0.22, 0.8 + this.k * 0.5); if (this.jeito === 'panela') p.m.solta('brilho', this.boca(0.1), 0.05, v3((Math.random() - 0.5) * 0.3, 0.6, 0), 0.7); }
    };
    p.aoMover = (d) => { if (d.baixo) anda(d); };
    await p.ate(() => this.k >= 1);
    p.aoMover = null; this.agora = ''; this.pa = null; p.mao(null); p.m.som.brilho();
    await c.some(pa, 0.2);
  }
  private async bate(): Promise<void> {
    const { p, c, v } = this, t = c.poe(tampa(), 0.9, 1.6, FRENTE + 0.1);
    await c.leva(t, v.g.position.clone().add(v3(0, 0.655 * v.g.scale.y, 0)), 0.4, 0.2, 0.92); v.g.attach(t); p.m.som.fx('toc', 0.4);
    this.barra(0); this.agora = 'bate'; this.diz('ng_bate', 0);
    const b = p.baixo('<button class="acao verde nc-segura"><span>Segure para bater</span></button>', 'com-conta').querySelector<HTMLElement>('.nc-segura')!;
    b.onpointerdown = (ev) => { ev.preventDefault(); this.segura = true; b.classList.add('foi'); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { this.segura = false; b.classList.remove('foi'); }; b.oncontextmenu = (ev) => ev.preventDefault();
    await p.ate(() => this.k >= 1);
    p.baixo(''); p.m.som.brilho(); v.g.rotation.z = 0;
  }
  private async corta(): Promise<void> {
    const { p, c, v } = this, f = c.poe(faca(), 0.72, TAMPO + 0.5, FRENTE + 0.24, 1.05), total = 6; let n = 0, ocupada = false;
    this.barra(0); this.agora = 'corta'; p.parado = 2.2; this.diz('ng_corta', 0);
    const pousa = (i: number) => v.g.position.clone().add(v3((i < 3 ? -0.24 : 0.24) - 0.12, 0.42, 0.12)); void c.leva(f, pousa(0), 0.35, 0.1);
    p.aoPegar = () => {
      if (ocupada || n >= total) return;
      ocupada = true; const i = n++, x = this.itens[i < 3 ? 0 : 1], k = i % 3, y0 = f.position.y;
      void c.anima(0.15, (q) => { f.position.y = y0 - 0.3 * macio(q); this.desce = macio(q); }).then(async () => {
        p.m.som.fx(['croc1', 'croc2', 'croc3'][k], 0.35); p.m.som.fx('pmad2', 0.3); p.m.solta('migalha', f.position.clone(), 0.03, v3((Math.random() - 0.5) * 0.8, 0.9, 0.2), 0.5, 3);
        const s = x.o.scale.x, w = 1 - 0.3; if (k < 2) { x.o.scale.set(s * w, x.o.scale.y * 0.94, x.o.scale.z); x.o.position.x -= 0.02; } else x.o.visible = false;
        for (let r = 0; r < 2; r++) { const o = c.poe(rodela(x.id), (i < 3 ? -0.36 : 0.12) + ((k * 2 + r) % 3) * 0.12, TAMPO + 0.055 + Math.floor((k * 2 + r) / 3) * 0.02, FRENTE + 0.2 - Math.floor((k * 2 + r) / 3) * 0.13, 1, r * 0.8); c.brota(o, 0.22); this.fatias.push(o); }
        this.barra(n / total); void c.anima(0.2, (q) => { this.desce = 1 - q; }).catch(() => 0); await c.leva(f, pousa(Math.min(total - 1, n)), 0.2, 0.04); ocupada = false;
      }).catch(() => 0);
    };
    await p.ate(() => this.k >= 1 && !ocupada);
    p.aoPegar = null; this.agora = ''; p.mao(null); p.m.som.brilho();
    void c.leva(f, v3(1.2, TAMPO + 0.03, FRENTE - 0.1), 0.35, 0.2).catch(() => 0); await p.espera(0.45);
  }
  private fatias: THREE.Object3D[] = [];
  private async assa(): Promise<void> {
    const { p, c } = this, fr = this.forno!, cor = (this.v.massa.material as THREE.MeshStandardMaterial).color.getHex();
    const f = c.poe(assadeira(), -0.16, TAMPO + 0.42, FRENTE + 0.34); for (const [x, z] of [[-0.12, -0.045], [0, -0.045], [0.12, -0.045], [-0.06, 0.05], [0.06, 0.05]]) { const m = forminha(cor); m.position.set(x, 0.02, z); m.scale.setScalar(0.92); f.add(m); }
    c.brota(f, 0.3); void c.anima(0.4, (k) => this.v.massa.scale.setScalar(Math.max(0.01, 1 - k))).catch(() => 0); await p.espera(0.55);
    await c.leva(f, fr.g.position.clone().add(v3(fr.dentro.x, fr.dentro.y, 0.42)), 0.5, 0.25); await c.leva(f, fr.g.position.clone().add(fr.dentro), 0.25, 0, 0.98); p.m.som.fx('porta', 0.4);
    this.barra(0); this.agora = 'assa'; this.diz('ng_forno', 0); p.camera(0.42, 0.98, 0.4, 2.3, 3.6, 0.8, 0.15);
    let ok = false;
    const d = p.baixo(`<div class="nc-forno"><span class="nc-regua"><i style="left:${this.bom[0] * 100}%;width:${(this.bom[1] - this.bom[0]) * 100}%"></i><b class="nc-ponto"></b></span><button class="acao verde"><span>Tirar do forno!</span></button></div>`, 'com-conta'), b = d.querySelector('button')!;
    b.onclick = () => { if (ok) return; if (this.ponteiro >= this.bom[0] && this.ponteiro <= this.bom[1]) { ok = true; b.classList.add('foi'); p.m.som.sino(784); return; } p.m.som.nao(); d.querySelector('.nc-regua')!.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 240); this.falou = -9; this.diz('ng_cedo', 0); };
    const t0 = p.t;
    await p.ate(() => { const k = Math.min(1, (p.t - t0) / 1.6); fr.luz.emissiveIntensity = 0.5 * k + 0.08 * Math.sin(p.t * 5); f.children.forEach((m, i) => { if (i) m.scale.y = 0.92 + 0.4 * k; }); return ok; });
    this.agora = ''; p.baixo(''); fr.luz.emissiveIntensity = 0; this.barra(1); p.m.som.fx('sineta', 0.3);
    await c.leva(f, fr.g.position.clone().add(v3(fr.dentro.x, fr.dentro.y + 0.05, 0.55)), 0.35, 0.06); this.cam(0.7); await c.some(f, 0.2);
  }
  private async estoura(): Promise<void> {
    const { p } = this;
    for (let i = 0; i < 16; i++) { const o = new THREE.Mesh(BOLA, MILHO); o.scale.setScalar(0.028 + Math.random() * 0.012); p.voa(o, this.boca(0.04), v3((Math.random() - 0.5) * 1.5, 2.2 + Math.random() * 1.2, (Math.random() - 0.3) * 0.7), 1.1, 5.5, 5); p.m.som.fx(['pop1', 'pop2', 'pop3'][i % 3], 0.32, 0.9 + Math.random() * 0.5); await p.espera(0.1); }
  }

  /* ---------- pronto ---------- */
  private cam(seg: number): void { this.p.camera(0, 1.16, 0.4, 2.86, 4.3, seg, 0.17); }
  private async serve(): Promise<void> {
    const { p, c, q, v } = this, boca = this.boca(0.05);
    p.poeira(this.boca(0), 8); this.maos(false);
    for (const o of this.fatias) void c.some(o, 0.25).catch(() => 0);
    await c.some(v.g, 0.28); if (this.forno) void c.some(this.forno.g, 0.25).catch(() => 0);
    const t = c.poe(travessa(), 0, TAMPO, FRENTE + 0.06); c.brota(t, 0.3); await p.espera(0.3);
    const molde = produto(q.p);
    for (let i = 0; i < LOTE; i++) {
      const o = c.poe(molde.clone(), boca.x, boca.y, boca.z, 0.3), alvo = v3(-0.51 + (i % 4) * 0.34, TAMPO + 0.032, FRENTE + (i < 4 ? -0.07 : 0.19));
      void c.leva(o, alvo, 0.42, 0.5, 1.22).then(() => { p.m.som.fx('pop1', 0.4, 0.9 + i * 0.05); if (i % 2) p.brilhos(alvo.clone().add(v3(0, 0.15, 0)), 4); }).catch(() => 0);
      if (!p.m.som.conversando()) void p.m.fala(`num${i + 1}`, 'capi', true);
      await p.espera(q.idade ? 0.2 : 0.46);
    }
    await p.espera(0.5);
    p.confete(); p.a('capi').c.humor = 'feliz'; p.faz('comemora', 'capi'); p.m.som.festa();
    await p.diz('capi', 'ng_pronto');
  }
  /** Para quem já faz conta: quantos ficaram, quanto valem ou como repartir. */
  private async conta(): Promise<void> {
    const { p, q } = this, f = PRODUTOS[q.p], preco = f.preco;
    if (!q.idade) return;
    const tipo = q.idade === 2 && preco > 1 ? 'vale' : q.antes ? 'soma' : 'reparte';
    this.certo = tipo === 'vale' ? LOTE * preco : tipo === 'soma' ? q.antes + LOTE : LOTE / 2;
    this.agora = 'conta';
    const d = p.baixo(`<div class="vd-conta"><h3>${tipo === 'vale' ? `${LOTE} ${f.varios} a <em>${preco}</em> moedas cada. Quanto dá?` : tipo === 'soma' ? `Tinha <em>${q.antes}</em> e fizemos <em>${LOTE}</em>. Quantos temos?` : `${LOTE} em <em>2</em> bandejas iguais. Quantos em cada?`}</h3><div class="vd-meio"><p class="vd-dica"></p></div><div class="vd-respostas">${opcoes(this.certo, tipo === 'vale' ? [LOTE + preco] : [LOTE]).map((n) => `<button data-n="${n}">${n}</button>`).join('')}</div></div>`, 'com-conta');
    void p.diz('capi', 'ng_quantos', false); let ok = false;
    d.querySelectorAll<HTMLButtonElement>('[data-n]').forEach((b) => { b.onclick = () => {
      if (ok || b.disabled) return;
      if (Number(b.dataset.n) === this.certo) { ok = true; b.classList.add('certo'); p.m.som.sino(784); return; }
      b.disabled = true; p.m.som.nao(); d.querySelector('.vd-dica')!.innerHTML = tipo === 'vale' ? `${Array(LOTE).fill(preco).join(' + ')}` : tipo === 'soma' ? `${q.antes} + ${LOTE} = <b>?</b>` : `<b>?</b> + <b>?</b> = ${LOTE}`; this.falou = -9; this.diz('vd_quase', 0);
    }; });
    await p.ate(() => ok);
    this.agora = ''; await p.espera(0.5); p.baixo('');
  }

  async faz(): Promise<void> {
    const { p, c, q } = this;
    p.cenario.veste('campo');
    const k = (await p.entra('capi', 0, 0.02, 0, 0.88)).c; k.raiz.position.y = 0.2;
    this.cam(0);
    this.monta();
    try {
      p.a('capi').c.humor = 'feliz'; p.a('capi').c.acenar();
      await p.espera(0.5); this.maos(true);
      this.falou = p.t; void p.diz('capi', q.estreia ? 'ng_cozinha' : 'ng_poe', false);
      await this.poe();
      if (this.jeito === 'liqui') await this.bate();
      else if (this.jeito === 'tabua') await this.corta();
      else { await this.mexe('ng_mexe'); if (q.p === 'pipoca') await this.estoura(); if (this.jeito === 'forno') await this.assa(); }
      await this.serve();
      await this.conta();
      await p.espera(0.4);
    } finally { k.jeito = null; p.tela.querySelectorAll('.nc-topo').forEach((x) => x.remove()); c.fecha(); }
  }
}
const BOLA = new THREE.IcosahedronGeometry(1, 1), MILHO = new THREE.MeshStandardMaterial({ color: 0xfff5da, roughness: 0.8 });
