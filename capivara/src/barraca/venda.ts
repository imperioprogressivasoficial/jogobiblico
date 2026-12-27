/** Uma venda do começo ao fim: a fila de fregueses, o pedido, a conta, o troco e, às vezes, a chance de dar de presente ou devolver uma carteira. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import { deCasa, v3, type Ator, type Palco, type Voz } from '../palco';
import { PRODUTOS, opcoes, pedido, type Onde, type Pedido, type Produto } from './dados';
import { BALCAO_Z, MEIO_X, POTE, SACO, bandeja, barraca, carteira, fundo, moeda, pote, produto, saco, tabuleta, vagas } from './pecas';

export type Agora = '' | 'separa' | 'conta' | 'monta' | 'escolhe' | 'carteira';
export interface Loja {
  onde: Onde; /** Já vendeu hoje: agora é para dar. */ dar: boolean; idade: 0 | 1 | 2; /** Tamanho da barraca. */ t: number; /** Com mais tantos fregueses ela cresce? */ cresce(n: number): boolean; nome: string; fila: Voz[]; estreia: boolean;
  /** O que está pronto e vai para o balcão. */ tem: Produto[]; estoque: Partial<Record<Produto, number>>; /** Um freguês foi atendido: levou estas coisas e deixou estas moedas. */ levou(itens: [Produto, number][], moedas: number): void; foto(p: Produto): string; arte(n: string): string; moeda: string; /** Só para os testes: 'sem', 'carteira' ou 'nada'. */ caso?: string;
}
export interface Resultado { vendas: number; atendidos: number; deu: number; erros: number; /** Acabou tudo do balcão. */ zerou: boolean }
const LADO = 1.04, SAIDA = 2.7, FILA_Z = 0.24;
const um = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];

export class Venda {
  agora: Agora = '';
  ped: Pedido | null = null;
  /** Quanto falta de cada produto do pedido. */
  falta = new Map<Produto, number>();
  /** Resposta certa da conta aberta, ou o que ainda falta de troco. */
  certo = 0;
  readonly r: Resultado = { vendas: 0, atendidos: 0, deu: 0, erros: 0, zerou: false };
  private readonly c: Cena;
  private readonly tem: Produto[];
  /** Quanto ainda há de cada um no balcão. */
  readonly resta: Partial<Record<Produto, number>>;
  private readonly onde: THREE.Vector3[];
  private bandejas: THREE.Object3D[] = [];
  private treme: number[] = [];
  private pacote!: THREE.Object3D;
  private tenda!: THREE.Object3D;
  private placa: THREE.Object3D | null = null;
  private moedas: THREE.Object3D[] = [];
  private balao: HTMLElement;
  private precos: HTMLElement[] = [];
  private topo: HTMLElement;
  private freg: Ator | null = null;
  private falou = -9;
  /** Onde começa o balão do pedido, na tela. */
  private alto = 0;
  constructor(readonly p: Palco, readonly l: Loja) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    this.tem = l.tem; this.resta = { ...l.estoque };
    this.onde = vagas(this.tem.length);
    p.tela.insertAdjacentHTML('beforeend', `<div class="vd-topo"><span class="vd-caixa"><img src="${l.moeda}" alt=""><b>0</b></span><span class="vd-fila">${l.fila.map(() => '<i></i>').join('')}</span></div><div class="vd-pedido"></div>`);
    this.topo = p.tela.querySelector('.vd-topo')!;
    this.topo.classList.toggle('dar', l.dar);
    this.balao = p.tela.querySelector('.vd-pedido')!;
  }

  /* ---------- o balcão ---------- */
  private arma(t: number): void {
    const { c, l } = this;
    this.tenda = c.poe(barraca(t, l.onde), 0, 0, 0);
    this.placa = t ? c.poe(tabuleta(l.nome, t), MEIO_X, 2.42, BALCAO_Z + 0.16) : c.poe(tabuleta(l.nome, 0), MEIO_X, 0.26, BALCAO_Z + 0.29, 0.96);
    this.placa.rotation.x = t ? -0.06 : 0;
  }
  private monta(): void {
    const { c, l, p } = this;
    c.poe(fundo(l.onde), 0, 0, 0);
    this.arma(l.t);
    this.tem.forEach((x, i) => { this.bandejas.push(c.poe(bandeja(x, this.tem.length > 3 || l.t > 1), this.onde[i].x, this.onde[i].y, this.onde[i].z)); this.treme.push(0); });
    c.poe(pote(), POTE.x, POTE.y, POTE.z, 1.15);
    this.pacote = c.poe(saco(), SACO.x, SACO.y, SACO.z);
    if (!l.dar) this.precos = this.tem.map((x) => { const b = document.createElement('b'); b.className = 'vd-preco'; b.innerHTML = `<img src="${l.moeda}" alt="">${PRODUTOS[x].preco}`; p.tela.append(b); return b; });
    c.quadro = (dt) => this.quadro(dt);
    p.teto = () => (this.balao.classList.contains('on') ? this.alto - 16 : Infinity);
    p.aoPegar = (d) => this.toca(d.x, d.y);
    p.certo = () => {
      if (this.agora === 'separa') { const i = this.tem.findIndex((x) => (this.falta.get(x) ?? 0) > 0); return i < 0 ? null : { de: this.onde[i].clone().add(v3(0, 0.12, 0.05)) }; }
      return this.agora === 'carteira' && this.perdida ? { de: this.perdida.position.clone().add(v3(0, 0.08, 0)) } : null;
    };
  }
  private quadro(dt: number): void {
    const { p } = this;
    this.precos.forEach((b, i) => { const q = p.naTela(this.onde[i].clone().add(v3(0, -0.035, 0.17))); b.style.translate = `calc(${q.x.toFixed(1)}px - 50%) calc(${q.y.toFixed(1)}px - 50%)`; });
    this.bandejas.forEach((o, i) => { this.treme[i] = Math.max(0, this.treme[i] - dt * 2.6); o.position.x = this.onde[i].x + Math.sin(this.treme[i] * 26) * 0.022 * this.treme[i]; });
    if (this.freg && this.balao.classList.contains('on')) {
      const q = p.naTela(p.cabeca(this.freg, 0.12)), w = this.balao.offsetWidth / 2 + 8, x = THREE.MathUtils.clamp(q.x, w, p.m.medida.l - w), y = Math.max(this.balao.offsetHeight + 140, q.y);
      this.alto = y - this.balao.offsetHeight;
      this.balao.style.translate = `calc(${x.toFixed(1)}px - 50%) calc(${y.toFixed(1)}px - 100%)`; this.balao.style.setProperty('--bico', `${THREE.MathUtils.clamp(q.x - x, 26 - w, w - 26).toFixed(1)}px`);
    }
  }
  private toca(x: number, y: number): void {
    const { p } = this;
    if (this.agora === 'carteira' && this.perdida) { const q = p.naTela(this.perdida.position.clone().add(v3(0, 0.08, 0))); if (Math.hypot(q.x - x, q.y - y) < 70) this.agora = ''; return; }
    if (this.agora !== 'separa') return;
    const l = this.onde.map((o, i) => { const q = p.naTela(o.clone().add(v3(0, 0.1, 0.03))); return [Math.hypot(q.x - x, (q.y - y) * 0.8), i]; }).sort((a, b) => a[0] - b[0])[0];
    if (l[0] < Math.max(46, this.c.px(BALCAO_Z) * 0.24)) this.pega(this.tem[l[1]]);
  }
  /** Pôs um produto no saquinho. */
  pega(x: Produto): void {
    const { p, c, l } = this, i = this.tem.indexOf(x), f = this.falta.get(x) ?? 0;
    if (this.agora !== 'separa' || i < 0) return;
    if (!f) { this.r.erros++; this.treme[i] = 1; p.m.som.nao(); this.fala('vd_outro'); return; }
    this.falta.set(x, f - 1); this.resta[x] = Math.max(0, (this.resta[x] ?? 0) - 1);
    if (!this.resta[x]) { this.bandejas[i].visible = false; this.precos[i]?.classList.add('acabou'); }
    const n = this.ped!.itens.reduce((a, [, q]) => a + q, 0) - [...this.falta.values()].reduce((a, q) => a + q, 0), o = c.poe(produto(x), this.onde[i].x, this.onde[i].y + 0.05, this.onde[i].z + 0.05, 0.9);
    p.m.som.fx('pop1', 0.45, 0.9 + n * 0.06);
    if (!p.m.som.conversando()) void p.m.fala(`num${Math.min(10, n)}`, 'capi', true);
    void c.leva(o, SACO.clone().add(v3((n % 3 - 1) * 0.05, 0.1, 0)), 0.42, 0.42, 0.72).then(() => { c.tira(o); this.pacote.scale.set(1.12, 0.9, 1.12); void c.anima(0.2, (k) => this.pacote.scale.set(1.12 - 0.12 * k, 0.9 + 0.1 * k, 1.12 - 0.12 * k)).catch(() => 0); p.m.som.fx('folha1', 0.35); }).catch(() => 0);
    this.balaoDoPedido();
    if (![...this.falta.values()].some((q) => q > 0)) this.agora = '';
    void l;
  }
  private fala(id: string): void { if (this.p.t - this.falou > 3.2) { this.falou = this.p.t; void this.p.diz('capi', id, false); } }
  private balaoDoPedido(): void {
    const { l } = this;
    this.balao.innerHTML = this.ped!.itens.map(([x, n]) => { const f = this.falta.get(x)!; return `<span class="${f ? '' : 'foi'}"><img src="${l.foto(x)}" alt="${n} ${n > 1 ? PRODUTOS[x].varios : PRODUTOS[x].nome}"><b>${f || '✓'}</b></span>`; }).join('');
    this.balao.classList.add('on');
  }

  /* ---------- dinheiro ---------- */
  private pinta(): void { const b = this.topo.querySelector('b')!; b.textContent = String(this.r.vendas); b.animate([{ scale: 1.5 }, { scale: 1 }], 220); }
  /** As moedas do freguês voam para o pote, uma a uma. */
  private async recebe(n: number, alto: boolean): Promise<void> {
    const { p, c } = this, de = this.freg!.c.raiz.position.clone().add(v3(-0.25, 0.85, 0.3));
    for (let i = 0; i < n; i++) {
      const o = c.poe(moeda(), de.x, de.y, de.z, 1), k = this.moedas.length, a = k * 2.4, para = POTE.clone().add(v3(Math.cos(a) * 0.055, 0.03 + Math.min(0.2, Math.floor(k / 4) * 0.022), Math.sin(a) * 0.055));
      this.moedas.push(o); if (this.moedas.length > 34) c.tira(this.moedas[this.moedas.length - 35]);
      void c.leva(o, para, 0.5, 0.75).then(() => { p.m.som.moeda(); this.r.vendas++; this.pinta(); }).catch(() => 0);
      if (alto && !p.m.som.conversando()) void p.m.fala(`num${Math.min(10, i + 1)}`, 'capi', true);
      await p.espera(alto ? 0.55 : 0.13);
    }
    await p.espera(0.5);
  }
  private conta(titulo: string, meio: string, botoes: string): HTMLElement { return this.p.baixo(`<div class="vd-conta"><h3>${titulo}</h3>${meio}<div class="vd-respostas">${botoes}</div></div>`, 'com-conta'); }
  private mo(n: number): string { return Array.from({ length: n }, () => `<img src="${this.l.moeda}" alt="">`).join(''); }
  /** A lista do que ele leva, com o preço de cada um. `ve`: mostra as moedas para contar. */
  private lista(ve: boolean): string {
    return `<ul>${this.ped!.itens.map(([x, n]) => `<li><img src="${this.l.foto(x)}" alt=""><b>${n}×</b>${ve ? `<span class="vd-moedas">${this.mo(n * PRODUTOS[x].preco)}</span>` : `<span class="vd-valor"><img src="${this.l.moeda}" alt="">${PRODUTOS[x].preco}</span>`}</li>`).join('')}</ul>`;
  }
  /** Pergunta com três respostas. Errou: o botão descansa e aparecem as moedas para contar junto. */
  private async pergunta(fala: string, titulo: string, meio: () => string, dica: () => string, certo: number, enganos: number[]): Promise<void> {
    const { p } = this;
    this.certo = certo; this.agora = 'conta'; this.olha(true);
    const d = this.conta(titulo, `<div class="vd-meio">${meio()}</div>`, opcoes(certo, enganos).map((n) => `<button data-n="${n}">${n}</button>`).join(''));
    void p.diz('capi', fala, false);
    let ok = false;
    d.querySelectorAll<HTMLButtonElement>('[data-n]').forEach((b) => { b.onclick = () => {
      if (ok || b.disabled) return;
      if (Number(b.dataset.n) === certo) { ok = true; b.classList.add('certo'); p.m.som.sino(784); return; }
      this.r.erros++; b.disabled = true; p.m.som.nao(); d.querySelector('.vd-meio')!.innerHTML = dica(); this.falou = -9; this.fala('vd_quase');
    }; });
    await p.ate(() => ok);
    this.agora = '';
    await p.espera(0.55);
    p.baixo('');
  }
  /** O troco montado moeda por moeda. */
  private async monta_(troco: number): Promise<void> {
    const { p, l } = this;
    this.certo = troco; this.agora = 'monta'; this.olha(true);
    let deu = 0;
    const d = this.conta(`Devolva <em>${this.ped!.pagou} − ${this.ped!.total}</em>`, '<div class="vd-meio vd-mao"><span class="vd-soma">0</span></div>', [1, 2, 5].map((n) => `<button data-m="${n}"><img src="${l.moeda}" alt="">${n}</button>`).join(''));
    void p.diz('capi', 'vd_troco', false);
    const mao = d.querySelector<HTMLElement>('.vd-mao')!;
    const pinta = () => { mao.querySelector('.vd-soma')!.textContent = String(deu); this.certo = troco - deu; };
    d.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => { b.onclick = () => {
      if (this.agora !== 'monta') return;
      const n = Number(b.dataset.m);
      if (deu + n > troco) { this.r.erros++; p.m.som.nao(); mao.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 240); this.falou = -9; this.fala('vd_quase'); if (!mao.querySelector('.vd-dica')) mao.insertAdjacentHTML('beforeend', `<span class="vd-dica">${this.ped!.pagou} − ${this.ped!.total} = ${troco}</span>`); return; }
      deu += n; p.m.som.moeda(); mao.insertAdjacentHTML('beforeend', `<i class="vd-m"><img src="${l.moeda}" alt="">${n}</i>`); pinta();
      if (deu === troco) { this.agora = ''; mao.classList.add('certo'); p.m.som.sino(784); }
    }; });
    await p.ate(() => this.agora !== 'monta');
    await p.espera(0.6);
    p.baixo('');
  }
  private async devolve(n: number): Promise<void> {
    const { c, p } = this, para = this.freg!.c.raiz.position.clone().add(v3(-0.2, 0.85, 0.3));
    for (let i = 0; i < Math.min(5, n); i++) { const o = c.poe(moeda(), POTE.x, POTE.y + 0.25, POTE.z, 0.95); void c.leva(o, para, 0.55, 0.7).then(() => { c.tira(o); p.m.som.moeda(); }).catch(() => 0); await p.espera(0.12); }
    await p.espera(0.5);
  }

  /** Vendendo, a barraca fica perto do dedo; na hora da conta, ela sobe e o cartão fica embaixo. */
  private olha(conta: boolean, seg = 0.7): void { this.p.camera(-0.02, conta ? 0.82 : 1.62, 0.4, 3.02, 4.6, seg, 0.16); }

  /* ---------- a fila ---------- */
  private perdida: THREE.Object3D | null = null;
  private async atende(v: Voz, i: number, caso: string): Promise<void> {
    const { p, c, l } = this, tam = deCasa(v) ? undefined : ['bia', 'teo', 'luli'].includes(v) ? 0.58 : 0.68;
    const a = (this.freg = await p.entra(v, SAIDA, FILA_Z, -1.5, tam));
    if (l.dar) a.c.humor = 'triste';
    this.pacote.scale.setScalar(1); this.pacote.position.copy(SACO); this.pacote.visible = true;
    if (i) c.brota(this.pacote, 0.3);
    await p.anda(v, LADO, FILA_Z, -0.55, 1.9);
    p.a('capi').c.acenar();
    this.ped = pedido(this.tem, l.idade, l.t, i, this.resta);
    const tinha = this.r.vendas;
    this.falta = new Map(this.ped.itens);
    await p.diz(v, 'vq', false);
    await p.espera(0.9);
    this.balaoDoPedido();
    p.m.som.fx('pop2', 0.4);
    this.agora = 'separa';
    p.parado = i ? 0 : 2.6;
    if (l.estreia && !i) this.fala('vd_pede');
    await p.ate(() => this.agora === '');
    p.mao(null);
    await p.espera(0.55);
    this.balao.classList.remove('on');
    const { ped } = this;
    if (l.dar) { this.r.deu++; }
    else if (caso === 'sem') await this.semMoeda(v);
    else {
      const troco = ped.pagou - ped.total;
      if (ped.conta === 'exato') await this.recebe(ped.total, true);
      else {
        await this.pergunta('vd_quanto', 'Quanto deu tudo?', () => this.lista(l.idade === 0), () => this.lista(true), ped.total, [ped.itens.reduce((x, [, n]) => x + n, 0)]);
        if (ped.conta === 'troco') await this.pergunta('vd_troco', 'Quanto volta de troco?', () => this.pagou(false), () => this.pagou(true), troco, [ped.total]);
        else if (ped.conta === 'monta') await this.monta_(troco);
        this.olha(false);
        await this.recebe(ped.total, false);
        if (troco > 0) await this.devolve(troco);
      }
    }
    // leva o saquinho
    await c.leva(this.pacote, a.c.raiz.position.clone().add(v3(-0.18, 0.62, 0.42)), 0.45, 0.35, 0.95);
    a.c.humor = 'feliz'; a.c.agir('comemora'); p.coracoes(a, 4); p.a('capi').c.humor = 'feliz';
    p.m.som.brilho();
    await p.diz(v, 'vo', false);
    await p.espera(1.5);
    this.pacote.visible = false;
    this.r.atendidos++; l.levou(ped.itens, this.r.vendas - tinha);
    this.topo.querySelectorAll('.vd-fila i')[i]?.classList.add('foi');
    const foi = p.anda(v, SAIDA, FILA_Z, 1.4, 1.9);
    if (caso === 'carteira' && !l.dar) await this.devolveCarteira(v, foi); else await foi;
    a.c.raiz.visible = false;
    this.ped = null;
  }
  private pagou(dica: boolean): string {
    const { pagou, total } = this.ped!;
    return dica ? `<p class="vd-dica">${total} + <b>?</b> = ${pagou}</p><span class="vd-moedas troca">${Array.from({ length: pagou }, (_, i) => `<img class="${i < total ? 'gasta' : ''}" src="${this.l.moeda}" alt="">`).join('')}</span>` : `<p class="vd-dica">Pagou com <b class="vd-nota">${pagou}</b> e gastou <b>${total}</b>.</p>`;
  }
  /** Faltou a moeda: dar de presente ou confiar. Os dois jeitos são bons. */
  private async semMoeda(v: Voz): Promise<void> {
    const { p, l } = this, a = p.a(v);
    a.c.humor = 'triste'; a.c.careta = 'aflito';
    await p.diz('capi', 'vd_sem', false);
    await p.espera(0.8);
    this.agora = 'escolhe'; this.olha(true);
    const q = await p.escolhe([{ foto: l.arte('m_coracao'), texto: 'Dar de presente' }, { foto: l.arte('abraco'), texto: 'Paga outro dia' }]);
    this.agora = '';
    a.c.careta = ''; this.olha(false);
    if (q === 0) { this.r.deu++; p.coracoes(p.a('capi'), 6); await p.diz('capi', 'vd_deu'); }
  }
  /** A carteira caiu no chão: chama de volta e entrega. */
  private async devolveCarteira(v: Voz, foi: Promise<void>): Promise<void> {
    const { p, c } = this, o = (this.perdida = c.poe(carteira(), LADO - 0.1, 0, 1.15, 1.25, 0.4));
    c.brota(o); p.m.som.fx('mole1', 0.4);
    await foi;
    await p.diz('capi', 'vd_carteira', false);
    this.agora = 'carteira'; p.parado = 2;
    await p.ate(() => this.agora === '');
    p.mao(null); p.m.som.cuic();
    await p.anda(v, LADO, FILA_Z, -0.4, 2.3);
    await c.leva(o, p.a(v).c.raiz.position.clone().add(v3(-0.15, 0.6, 0.4)), 0.5, 0.5, 1);
    c.tira(o); this.perdida = null;
    p.alegres(v); p.coracoes(p.a(v), 6); p.faz('comemora', v);
    await p.diz('capi', 'vd_devolve');
    await p.anda(v, SAIDA, FILA_Z, 1.4, 1.9);
  }

  async conta_(): Promise<Resultado> {
    const { p, c, l, r } = this;
    p.cenario.veste(l.onde === 'praia' ? 'praia' : 'campo');
    (await p.entra('capi', MEIO_X, 0.02, 0.14, 0.88)).c.raiz.position.y = 0.2; // em cima de um banquinho
    this.olha(false, 0);
    this.monta();
    try {
      p.confete(); p.a('capi').c.humor = 'feliz'; p.faz('comemora', 'capi');
      await p.diz('capi', l.dar ? 'vd_doar' : 'vd_abre');
      const qual = 1 + Math.floor(Math.random() * (l.fila.length - 1)), caso = l.caso ?? (Math.random() < 0.7 ? um(['sem', 'carteira']) : 'nada');
      for (let i = 0; i < l.fila.length && !r.zerou; i++) { await this.atende(l.fila[i], i, i === qual ? caso : ''); r.zerou = !this.tem.some((x) => (this.resta[x] ?? 0) > 0); }
      this.freg = null;
      if (l.cresce(r.atendidos)) await this.cresce();
      else { p.confete(); p.faz('comemora', 'capi'); await p.espera(1.1); }
      return r;
    } finally { p.tela.querySelectorAll('.vd-topo, .vd-pedido, .vd-preco').forEach((x) => x.remove()); c.fecha(); }
  }
  /** A barraca vira outra, maior, na frente da criança. */
  private async cresce(): Promise<void> {
    const { p, c, l } = this, velha = [this.tenda, this.placa!];
    p.faz('palmas', 'capi');
    for (let i = 0; i < 3; i++) { p.poeira(v3(MEIO_X + (i - 1) * 0.6, 0.3, 1.0), 9); p.m.som.fx('mole2', 0.4, 0.8 + i * 0.12); await c.anima(0.22, (k) => velha.forEach((o) => { o.scale.y = 1 - 0.1 * Math.sin(k * Math.PI); })); }
    velha.forEach((o) => c.tira(o));
    this.arma(l.t + 1);
    for (const o of [this.tenda, this.placa!]) c.brota(o, 0.5);
    p.poeira(v3(MEIO_X, 0.4, 1.1), 16); p.brilhos(v3(MEIO_X, 1.6, 1.2), 20); p.confete(); p.m.som.festa();
    p.faz('comemora', 'capi');
    await p.diz('capi', 'vd_cresce');
    await p.espera(0.6);
  }
}
