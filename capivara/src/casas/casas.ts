/** Rua Nova: os quatro terrenos onde ela constrói, vende e aluga. E o cartão dos lugares da cidade que podem ser dela. */
import './casas.css';
import * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import { nivel } from '../dados';
import { anota } from '../dinheiro';
import { faixaDe } from '../esperto';
import { solta3D, type Obra } from '../festas/obra';
import { FOLHA, flor } from '../festas/pecas';
import { I } from '../icones';
import FALAS from '../falas.json';
import { v3, type Palco } from '../palco';
import { DE_TODOS, LISTA_CASAS, LISTA_DE_TODOS, LISTA_LOTES, LISTA_LUGARES, LOTES, LUGARES, MORADORES, NIVEL_CASAS, PLANTAS_CASA, ajuda, aluga, aluguel, casaEm, chamaCasas, comeca, compraLote, compraLugar, consertaLugar, desocupa, dona, estrelas, falta, fezEtapa, ofertas, porDia, rende, secando, temLote, vende, type Compra, type Lote, type Morador, type Oferta, type Planta } from './dados';
import { CasaEmObra, baloes, chaoLote, monta, plaquinha, pronta } from './modelos';
import { Construcao } from './obra';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & { calma(): boolean; /** Comprou um lugar: a placa dele na cidade ganha um coração. */ marca(): void };
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const MOEDA = '<img src="./arte/moeda.webp" alt="">', macio = (k: number) => k * k * (3 - 2 * k);
const LUGAR: Record<Lote, THREE.Vector3> = { pracinha: v3(-1.18, 0, 0.35), riacho: v3(1.18, 0, 0.35), morro: v3(-1.18, 0.36, -3.55), mirante: v3(1.18, 0.36, -3.55) };
const T = 0.7;
const retrato = (q: Morador) => `./amigos/viz_${q}.webp`;
const relogio = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** O que enfeita a rua: o caminho, os postes, o riacho, o morro e o mirante. */
function cenarioRua(o: Obra): void {
  for (let i = 0; i < 14; i++) o.cor(o.um([0xe3d2b0, 0xdac7a2, 0xead9b9]), 0.95, 'pedra').varia(0.04).cubo(0.62 + o.s(-0.05, 0.05), 0.05, 0.42, o.s(-0.03, 0.03), 0, 2.5 - i * 0.5, 0, o.s(-0.06, 0.06), 0, 0.02);
  for (const x of [-1.18, 1.18]) o.cor(0x8cc25c, 1).bola(1, x, 0.0, -3.55, 1.46, 0.375, 1.36, 0, 0, 0, 30);
  // a pracinha: canteiro redondo com flores e um banco
  for (let i = 0; i < 10; i++) flor(o, -2.35 + Math.cos(i * 0.63) * 0.3, 0.13, 0.95 + Math.sin(i * 0.63) * 0.24, 0.07, [0xf06f8f, 0xf4cf66, 0xffffff][i % 3], 0xf2b632, 5);
  o.cor(0xcfc5b6, 0.95, 'pedra').aro(0.4, 0.06, -2.35, 0.05, 0.95, Math.PI / 2, 0, 0, Math.PI * 2, 26, 1, 0.82, 1).cor(FOLHA[1], 0.95).bola(0.3, -2.35, 0, 0.95, 1, 0.32, 0.8);
  // o riacho corre do lado direito
  for (let i = 0; i < 9; i++) { const z = 1.7 - i * 0.42, x = 2.42 + Math.sin(i * 0.8) * 0.12; o.cor(0x63bfe8, 0.2).bola(0.34, x, 0.015, z, 0.9, 0.05, 1, 0, 0, 0, 20); if (i % 2) o.cor(0xb9b0a3, 0.95, 'pedra').bola(0.1, x - 0.36, 0.03, z + 0.1, 1.2, 0.7, 1, 0, 0, 0, 10); }
  // o mirante: a luneta para ver longe
  o.cor(0xb98450, 0.85, 'madeira'); for (const a of [0, 2.1, 4.2]) o.barra([2.5, 0.62, -2.75], [2.5 + Math.cos(a) * 0.16, 0.0, -2.75 + Math.sin(a) * 0.16], 0.016, 0.02, 7);
  o.cor(0x4a7fb5, 0.5).barra([2.38, 0.6, -2.62], [2.7, 0.76, -2.86], 0.04, 0.06, 12).cor(0xf2b632, 0.35).barra([2.66, 0.74, -2.83], [2.72, 0.77, -2.875], 0.07, 0.07, 12);
  for (const [x, z] of [[-0.45, 1.75], [0.45, -1.6]]) o.cor(0x3d5a50, 0.55).tubo(0.04, 0.06, 0.07, x, 0, z).tubo(0.016, 0.022, 0.86, x, 0.06, z).cor(0xfff0c4, 0.4, 'liso', 0.5).bola(0.075, x, 0.98, z, 1, 1.1, 1).cor(0x3d5a50, 0.55).tubo(0.02, 0.085, 0.05, x, 1.04, z);
}

/** A rua montada no palquinho. */
class Rua {
  readonly g = new THREE.Group();
  private readonly lotes = new Map<Lote, THREE.Group>();
  private readonly casas = new Map<Lote, CasaEmObra | null>();
  private t = 0;
  constructor(readonly p: Palco, readonly m: Mesa, readonly toca: (l: Lote) => void) { this.g.add(monta(cenarioRua)); p.grupo.add(this.g); }
  refaz(l: Lote): void {
    const { e } = this.m, velho = this.lotes.get(l); if (velho) solta3D(velho);
    const g = new THREE.Group(), c = casaEm(e, l); g.position.copy(LUGAR[l]); g.scale.setScalar(T); this.g.add(g); this.lotes.set(l, g); this.casas.set(l, null);
    const chao = chaoLote(temLote(e, l)); g.add(chao);
    if (!c) { const q = plaquinha(); q.position.set(0, 0.03, 0.55); q.scale.setScalar(1.5); g.add(q); }
    else if (c.etapa >= 4) g.add(Object.assign(pronta(c.planta, c.cor), { name: 'casa' }));
    else { const o = new CasaEmObra(c.planta, c.cor); o.mostra(c.etapa); o.g.position.y = 0.04; g.add(o.g); this.casas.set(l, o); o.acerta(); if (!c.etapa) { const q = plaquinha(); q.position.set(0, 0.03, 0.55); q.scale.setScalar(1.3); g.add(q); } }
  }
  casa(l: Lote): THREE.Object3D | undefined { return this.lotes.get(l)?.getObjectByName('casa'); }
  mostra(sim: boolean): void { this.g.visible = sim; this.p.tela.classList.toggle('sem-placas', !sim); this.p.tela.querySelectorAll<HTMLElement>('.cs-placa, .cs-saldo').forEach((x) => { x.style.display = sim ? '' : 'none'; }); }
  pinta(): void {
    const { e } = this.m, nv = nivel(e.xp), { tela } = this.p;
    let s = tela.querySelector<HTMLElement>('.cs-saldo'); if (!s) { tela.insertAdjacentHTML('beforeend', '<div class="cs-saldo"></div>'); s = tela.querySelector<HTMLElement>('.cs-saldo')!; }
    s.innerHTML = `<span>${MOEDA}${e.moedas}</span>${e.negocio.caixa ? `<span><img src="${this.m.fotos.b_t1 ?? ''}" alt="No caixa">${e.negocio.caixa}</span>` : ''}`;
    for (const l of LISTA_LOTES) {
      let b = tela.querySelector<HTMLButtonElement>(`[data-lote="${l}"]`);
      if (!b) { b = document.createElement('button'); b.dataset.lote = l; b.onclick = () => this.toca(l); tela.insertBefore(b, tela.querySelector('.fala')); }
      const c = casaEm(e, l), molha = c ? secando(c) : 0; let html = '', classe = '';
      if (nv < LOTES[l].nivel && !temLote(e, l)) { html = `${I.cadeado}Nível ${LOTES[l].nivel}`; classe = 'preso'; }
      else if (!temLote(e, l)) { html = `${MOEDA}${LOTES[l].preco}`; classe = falta(e, LOTES[l].preco) ? '' : 'verde'; }
      else if (!c) { html = 'Construir'; classe = 'verde'; }
      else if (c.mora) html = `<img src="${retrato(c.mora)}" alt="${MORADORES[c.mora]}">${MOEDA}${aluguel(l, c)}`;
      else if (c.etapa === 4) { html = 'Ofertas!'; classe = 'ouro'; }
      else if (molha) html = `Secando ${relogio(molha)}`; else { html = 'Continuar'; classe = 'verde'; }
      if (b.innerHTML !== html) b.innerHTML = html;
      b.className = `cs-placa ${classe} ${c?.mora ? 'mora' : ''}`; b.setAttribute('aria-label', LOTES[l].nome);
    }
    this.segue();
  }
  /** As placas ficam presas no pé de cada terreno. */
  segue(): void { for (const l of LISTA_LOTES) { const b = this.p.tela.querySelector<HTMLElement>(`[data-lote="${l}"]`); if (!b) continue; const q = this.p.naTela(LUGAR[l].clone().add(v3(0, 0.02, 1.02))); b.style.translate = `calc(${q.x}px - 50%) calc(${q.y}px - 50%)`; } }
  passo(dt: number): void { this.segue(); if ((this.t += dt) > 0.5) { this.t = 0; this.pinta(); } }
}

export function rua(m: Mesa) {
  const { e, som } = m;
  let obra: Construcao | null = null, cena: Rua | null = null, p: Palco | null = null;
  let pedido: { l: Lote; tipo: 'obra' | 'voa' | 'muda'; quem?: Morador } | null = null, aberto: Lote | '' = '';
  const guarda = () => { m.pinta(); m.salva(); };
  const diz = (id: string) => { if (p) void p.diz('capi', id, false); else void m.fala(id, 'capi', true); };
  const deu = (id: string) => { if (m.umaVez(id)) return true; return false; };

  /* ---------- a rua ---------- */
  function abre(): void {
    if (nivel(e.xp) < NIVEL_CASAS) { som.nao(); m.aviso(`Abre no nível ${NIVEL_CASAS}`); return; }
    m.palquinho(['capi'], async (q) => { p = q; try { await passeia(q); } finally { p = null; cena = null; obra = null; aberto = ''; pedido = null; } }, () => {});
  }
  async function pisca(q: Palco, no: () => void): Promise<void> {
    const d = document.createElement('div'); d.className = 'cs-pisca'; d.style.opacity = '0'; q.tela.append(d);
    const vai = async (seg: number, f: (k: number) => number) => { const t = q.t; await q.ate(() => { const k = Math.min(1, (q.t - t) / seg); d.style.opacity = String(f(k)); return k >= 1; }); };
    await vai(0.25, (k) => k); no(); await q.espera(0.12); await vai(0.35, (k) => 1 - k); d.remove();
  }
  const longe = (q: Palco, seg: number) => q.camera(0, -0.1, -0.85, 5.0, 6.4, seg, 0.56);
  const poeEla = async (q: Palco) => { const k = (await q.entra('capi', 0, 2.05, 0, 0.44)).c; k.humor = 'feliz'; k.raiz.position.y = 0.05; };
  async function passeia(q: Palco): Promise<void> {
    q.cenario.veste('campo'); q.falaPe = false;
    await poeEla(q); longe(q, 0);
    const r = (cena = new Rua(q, m, toca)); LISTA_LOTES.forEach((l) => r.refaz(l)); r.pinta();
    const olha = () => { q.jogo = (dt) => r.passo(dt); q.aoPegar = null; };
    olha(); q.a('capi').c.acenar();
    await q.espera(0.6);
    if (deu('cs_abre')) diz('cs_abre');
    for (;;) {
      await q.ate(() => !!pedido);
      const x = pedido!, c = casaEm(e, x.l); pedido = null; fecha();
      if (x.tipo === 'obra' && c) {
        const estreia = !e.casas.vendeu && !e.casas.lucro;
        await pisca(q, () => { r.mostra(false); });
        obra = new Construcao(q, { planta: c.planta, etapa: c.etapa, cor: c.cor, idade: faixaDe(e), fez: (_n, capricho, cor) => { c.cor = cor; fezEtapa(e, x.l, capricho); m.umaVez('obra'); m.premio(estreia ? 8 : 6); if (c.etapa === 4) m.umaVez('casa_pronta'); guarda(); } });
        await obra.faz(); obra = null;
        await pisca(q, () => { r.refaz(x.l); r.mostra(true); longe(q, 0); void poeEla(q); r.pinta(); }); olha();
        if (c.etapa === 4) { await q.espera(0.3); toca(x.l); }
      } else if (x.tipo === 'voa') { await voa(q, r, x.l, x.quem!); olha(); }
      else if (x.tipo === 'muda') { q.confete(); q.coracoes(q.a('capi'), 5); q.faz('palmas', 'capi'); r.pinta(); recado(x.quem!); }
    }
  }
  /** Vendeu: os balões levam a casa para a família nova, e o terreno fica livre. */
  async function voa(q: Palco, r: Rua, l: Lote, quem: Morador): Promise<void> {
    const o = r.casa(l); q.confete(); som.festa(); som.cala(); void q.diz('capi', 'cs_voa', false);
    const leva = async (seg: number, f: (k: number) => void) => { const t = q.t; await q.ate(() => { const k = Math.min(1, (q.t - t) / seg); f(k); return k >= 1; }); };
    if (o) {
      const b = baloes(), cx = new THREE.Box3().setFromObject(o); b.position.set(0, (cx.max.y - o.getWorldPosition(v3()).y) / T - 0.25, 0); o.add(b); som.fx('sopro', 0.3);
      await leva(0.7, (k) => b.scale.setScalar(Math.max(0.01, macio(k) * (1 + Math.sin(k * Math.PI) * 0.12))));
      q.poeira(LUGAR[l].clone().add(v3(0, 0.1, 0.5)), 8); som.fx('vupt', 0.25); q.camera(0, 1.0, -1.1, 5.0, 7.2, 1.6, 0.42);
      await leva(3.1, (k) => { const s = k * k; o.position.set(Math.sin(k * 5) * 0.16 * k + s * 1.4, s * 9.5, -s * 2.4); o.rotation.z = Math.sin(k * 7) * 0.06; o.rotation.y = k * 0.4; });
    }
    r.refaz(l); r.pinta(); longe(q, 0.9); q.faz('comemora', 'capi');
    if (deu('cs_vendeu')) await q.diz('capi', 'cs_vendeu'); else recado(quem);
  }

  /** O morador agradece: o retrato e a fala dele, no pé da tela. */
  function recado(quem: Morador): void {
    const q = p; if (!q || aberto) return;
    const id = `${quem}_casa`, d = q.baixo(`<button class="cs-diz"><img src="${retrato(quem)}" alt=""><span><b>${MORADORES[quem]}</b>${(FALAS.povo as Record<string, string>)[id]}</span></button>`, 'com-cartao').firstElementChild as HTMLElement;
    som.cala(); void m.fala(id, 'povo', true); const sai = () => d.remove(); d.onclick = sai; setTimeout(sai, 6500);
  }

  /* ---------- os cartões de cada terreno ---------- */
  function fecha(): void { aberto = ''; if (!p) return; p.baixo(''); longe(p, 0.5); }
  function cartao(l: Lote, html: string): HTMLElement {
    aberto = l; const q = p!, y = LUGAR[l];
    q.camera(y.x * 0.12, -1.75, y.z * 0.62 - 0.1, 4.6, 6.9, 0.6, 0.5); // a rua sobe para o cartão não tampar o terreno
    const d = q.baixo(`<div class="cs-cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>${html}</div>`, 'com-cartao');
    d.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); fecha(); };
    return d;
  }
  const naoDa = (n: number) => { som.nao(); m.aviso(`Faltam ${n} moedas`); diz('cs_falta'); };
  const ouro = (n: number) => `<i class="ng-estrelas" aria-label="${n} de 3 estrelas">${[0, 1, 2].map((i) => `<img class="${i < n ? '' : 'apagada'}" src="${m.fotos.p_estrela ?? ''}" alt="">`).join('')}</i>`;
  function toca(l: Lote): void {
    if (!p || obra || pedido || !cena?.g.visible) return;
    const c = casaEm(e, l), L = LOTES[l];
    if (nivel(e.xp) < L.nivel && !temLote(e, l)) { som.nao(); m.aviso(`${L.nome}: nível ${L.nivel}`); return; }
    som.toque();
    if (!temLote(e, l)) {
      const f = falta(e, L.preco), d = cartao(l, `<h3>${L.nome}</h3><p>${L.perto}</p><button class="acao ${f ? 'nao' : 'verde'}" data-compra><span>${f ? `Faltam ${MOEDA}${f}` : `Comprar ${MOEDA}${L.preco}`}</span></button>`);
      d.querySelector<HTMLElement>('[data-compra]')!.onclick = () => { if (!compraLote(e, l)) { naoDa(falta(e, L.preco)); return; } som.festa(); guarda(); cena!.refaz(l); cena!.pinta(); p!.brilhos(LUGAR[l].clone().add(v3(0, 0.3, 0.4)), 12); p!.faz('comemora', 'capi'); diz('cs_terreno'); planta(l); };
      return;
    }
    if (!c) { planta(l); return; }
    if (c.mora) { alugada(l); return; }
    if (c.etapa === 4) { vendas(l); return; }
    const falta1 = secando(c);
    if (falta1) { const total = PLANTAS_CASA[c.planta].seca * 6e4 * (e.casas.vendeu ? 1 : 0.35); cartao(l, `<h3>A massa está secando</h3><p>Dá tempo de brincar e voltar.</p><div class="cs-espera"><i style="width:${Math.round(100 * (1 - falta1 / total))}%"></i></div>`); diz('cs_seca'); return; }
    pedido = { l, tipo: 'obra' };
  }
  function planta(l: Lote): void {
    const nv = nivel(e.xp), d = cartao(l, `<h3>Qual casa fazer?</h3><div class="cs-plantas">${LISTA_CASAS.map((x) => { const q = PLANTAS_CASA[x], preso = nv < q.nivel, f = falta(e, q.material); return `<button data-planta="${x}" class="${preso || f ? 'nao' : ''}"><img src="${m.fotos[`cs_${x}`] ?? ''}" alt=""><b>${q.nome}</b><span class="preco ${!preso && f ? 'falta' : ''}">${preso ? `${I.cadeado}Nível ${q.nivel}` : `${MOEDA}${q.material}`}</span></button>`; }).join('')}</div>`);
    d.querySelectorAll<HTMLElement>('[data-planta]').forEach((b) => { b.onclick = () => {
      const x = b.dataset.planta as Planta, q = PLANTAS_CASA[x];
      if (nv < q.nivel) { som.nao(); m.aviso(`${q.nome}: nível ${q.nivel}`); return; }
      if (!comeca(e, l, x)) { naoDa(falta(e, q.material)); return; }
      som.fx('registra', 0.35); guarda(); pedido = { l, tipo: 'obra' };
    }; });
  }
  function vendas(l: Lote, usa = -1, pensou = false): void {
    const c = casaEm(e, l)!, novas = c.dia !== new Date().toLocaleDateString('pt-BR'), of = ofertas(e, l), o: Oferta | undefined = of[usa], sobra = o ? o.paga - c.gastou : 0, dia = aluguel(l, c);
    if (novas) guarda();
    const d = cartao(l, `<h3>Quem vai morar?</h3>${ouro(estrelas(c))}<div class="cs-ofertas">${of.map((x, i) => `<button data-of="${i}" class="${i === usa ? 'usa' : ''}"><img src="${retrato(x.quem)}" alt=""><b>${MORADORES[x.quem]}</b><span>${MOEDA}${x.paga}</span></button>`).join('')}</div>
      ${o ? `<div class="ng-contas"><span class="gasto">Gastou<b>${c.gastou}</b></span><span>Vende<b>${o.paga}</b></span><span class="${sobra >= 0 ? 'sobrou' : 'faltou'}">${sobra >= 0 ? 'Sobra' : 'Falta'}<b>${Math.abs(sobra)}</b></span></div><div class="cs-dois"><button class="acao ouro" data-vende><span>Vender<small>recebe ${o.paga} agora</small></span></button><button class="acao azul" data-aluga><span>Alugar<small>${dia} todo dia</small></span></button></div>` : ''}`);
    d.querySelectorAll<HTMLElement>('[data-of]').forEach((b) => { b.onclick = () => { som.cuic(); vendas(l, Number(b.dataset.of)); }; });
    if (o) {
      d.querySelector<HTMLElement>('[data-vende]')!.onclick = () => {
        // oferta abaixo do que ela gastou: ela avisa uma vez; se a criança quiser mesmo assim, vende
        if (sobra < 0 && !pensou) { som.nao(); diz('cs_menos'); vendas(l, usa, true); $('.cs-cartao .ng-contas').animate([{ translate: '-7px' }, { translate: '7px' }, { translate: '0' }], 260); return; }
        const s = vende(e, l, o); e.moedas -= o.paga; m.umaVez('casa_vendeu'); anota(e, 'venda'); m.premio(s > 0 ? 12 : 8, o.paga, 'imovel'); guarda(); pedido = { l, tipo: 'voa', quem: o.quem };
      };
      d.querySelector<HTMLElement>('[data-aluga]')!.onclick = () => { if (!aluga(e, l, o.quem)) return; m.premio(8); guarda(); pedido = { l, tipo: 'muda', quem: o.quem }; if (deu('cs_aluga')) setTimeout(() => diz('cs_aluga'), 3200); };
    } else if (novas) diz('cs_vende');
  }
  function alugada(l: Lote): void {
    const c = casaEm(e, l)!, q = c.mora as Morador;
    const d = cartao(l, `<h3>${PLANTAS_CASA[c.planta].nome}</h3><div class="cs-mora"><img src="${retrato(q)}" alt=""><div><b>${MORADORES[q]} mora aqui</b><em>${MOEDA}${aluguel(l, c)} por dia</em></div></div><button class="acao" data-tchau><span>Terminar o aluguel</span></button>`);
    void m.fala(`${q}_casa`, 'povo', true);
    d.querySelector<HTMLElement>('[data-tchau]')!.onclick = () => { som.toque(); desocupa(e, l); guarda(); cena!.pinta(); vendas(l); };
  }

  /* ---------- os lugares da cidade ---------- */
  function lugares(): void {
    const nv = nivel(e.xp), j = $('#janela'), n = LISTA_LUGARES.filter((l) => dona(e, l)).length; j.className = 'on';
    const linha = (l: Compra) => {
      const q = LUGARES[l], d = e.casas.lugares[l], f = falta(e, q.preco), preso = nv < q.nivel && !d, img = `<img src="${m.fotos[`pr_${l}`] ?? ''}" alt="">`;
      if (d?.quebrou) return `<section class="parou" data-l="${l}">${img}<div><strong>${q.nome}</strong><small>${q.conserto[0]}</small></div><button class="acao ouro" data-conserta="${l}"><span>${MOEDA}${q.conserto[1]}</span></button></section>`;
      if (d) return `<section class="dela" data-l="${l}">${img}<div><strong>${q.nome}</strong><small>${MOEDA}${q.rende} por dia</small></div><span class="selo">${I.certo ?? ''}${e.sexo === 'menino' ? 'Meu' : 'Meu'}</span></section>`;
      return `<section class="${preso ? 'preso' : ''}" data-l="${l}">${img}<div><strong>${q.nome}</strong><small>${MOEDA}${q.rende} por dia</small></div>${preso ? `<span class="selo" style="color:#7d6b5b">${I.cadeado}${q.nivel}</span>` : `<button class="acao ${f ? 'nao' : 'verde'}" data-compra="${l}"><span>${MOEDA}${q.preco}</span></button>`}</section>`;
    };
    j.innerHTML = `<div class="cartao negocio lugares"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Lugares</h2><div class="saldo">${I.moeda}<b>${e.moedas + e.negocio.caixa}</b></div><div class="cs-lista">${LISTA_LUGARES.map(linha).join('')}</div>
      <h4>De todo mundo</h4><div class="cs-lista">${LISTA_DE_TODOS.map((l) => `<section data-l="${l}"><img src="${m.fotos[`pr_${l}`] ?? ''}" alt=""><div><strong>${DE_TODOS[l].nome}</strong><small>${DE_TODOS[l].pede}</small></div><button class="acao azul" data-ajuda="${l}"><span>Dar ${MOEDA}${DE_TODOS[l].vale}</span></button></section>`).join('')}</div><blockquote>“Deus ama quem dá com alegria.”</blockquote><cite>2 Coríntios 9:7</cite></div>`;
    const rola = () => { const y = $('.negocio.lugares').scrollTop, z = j.scrollTop; lugares(); $('.negocio.lugares').scrollTop = y; j.scrollTop = z; };
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-compra]').forEach((b) => { b.onclick = () => {
      const l = b.dataset.compra as Compra, q = LUGARES[l];
      if (!compraLugar(e, l)) { som.nao(); m.aviso(`Faltam ${falta(e, q.preco)} moedas`); void m.fala('cs_falta', 'capi'); return; }
      som.festa(); m.premio(20); guarda(); m.marca(); void m.fala('cs_lugar', 'capi', true); m.umaVez('comprou_lugar'); if (!$('#janela .novonivel')) { rola(); document.querySelector(`[data-l="${l}"]`)?.animate([{ scale: 1.06 }, { scale: 1 }], 320); }
    }; });
    j.querySelectorAll<HTMLElement>('[data-conserta]').forEach((b) => { b.onclick = () => { const l = b.dataset.conserta as Compra; if (!consertaLugar(e, l)) { som.nao(); m.aviso(`Faltam ${falta(e, LUGARES[l].conserto[1])} moedas`); return; } som.fx('halter1', 0.4); som.brilho(); guarda(); rola(); }; });
    j.querySelectorAll<HTMLElement>('[data-ajuda]').forEach((b) => { b.onclick = () => { const l = b.dataset.ajuda as (typeof LISTA_DE_TODOS)[number]; if (!ajuda(e, l)) { som.nao(); m.aviso(`Faltam ${falta(e, DE_TODOS[l].vale)} moedas`); return; } som.sino(784); som.brilho(); if (m.umaVez(`doou_${l}`)) m.premio(5); guarda(); void m.fala(e.casas.ajudou % 2 ? 'cs_ajudou' : 'cs_todos', 'capi', true); if (!$('#janela .novonivel')) rola(); }; });
    if (LISTA_LUGARES.some((l) => e.casas.lugares[l]?.quebrou)) void m.fala('cs_conserta', 'capi'); else if (!n && m.umaVez('cs_lugares')) void m.fala('cs_todos', 'capi');
  }
  /* ---------- o tempo ---------- */
  const secou = new Set<Lote>();
  function tique(): void {
    if (obra) return;
    const r = rende(e);
    if (r.quebrou) m.aviso(`${LUGARES[r.quebrou].conserto[0]}! Veja em Lugares`);
    if (r.moedas) guarda();
    for (const l of LISTA_LOTES) { const c = casaEm(e, l), molha = c ? secando(c) : 0; if (molha) secou.add(l); else if (secou.delete(l) && c && c.etapa < 4) { m.aviso('A massa secou!'); if (m.calma()) void m.fala('cs_secou', 'capi'); } }
  }
  return { abre, lugares, tique, chama: () => nivel(e.xp) >= NIVEL_CASAS && chamaCasas(e), porDia: () => porDia(e), toca, get obra() { return obra; }, get cena() { return cena; }, get aberto() { return aberto; }, get palco() { return p; } };
}
