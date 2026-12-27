/**
 * A saúde da capibara. Ela fica dodói quando falta cuidado: muito tempo na chuva sem guarda-chuva, no sol forte sem protetor, na neve
 * sem casaco, ou com sono, fome ou sede demais. Sempre avisa antes, no meio do caminho. Fica no máximo uma vez por dia dela.
 *
 * Sara no Doutor Zelo (de graça) ou com uma noite de sono. Guarda-chuva e casaco são dela; o protetor se compra e é caro, e quem não
 * tem moeda usa a sombrinha, que protege enquanto ela não está num brinquedo.
 */
import './saude.css';
import * as THREE from 'three';
import type { Capivara } from './capivara';
import type { Lugar } from './cenarios';
import type { Estado } from './dados';
import { pedido, type Agora } from './estacao';
import { solta3D } from './festas/obra';
import { MALES, type Mal } from './males';
import { guarda, protetor } from './medico/pecas';
import { MOEDA } from './moeda';
import type { Som } from './som';

/** O frasco: preço e quantas vezes dá para passar. */
export const PROTETOR = { preco: 80, vezes: 4 };
/** Segundos de brincadeira até ficar dodói. */
const AGUENTA: Record<Mal, number> = { chuva: 70, sol: 95, frio: 85, sono: 130, fome: 130, sede: 130 };
const POUCO = { sono: 9, fome: 7, sede: 7 };
const AVISO: Partial<Record<Mal, string>> = { chuva: 'cl_molhou', sol: 'cl_ardendo', frio: 'cl_frio' };
export interface MesaSaude {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Object3D; fotos: Record<string, string>;
  onde(): Lugar; /** Lugar aberto, sem telhado. */ fora(): boolean; tempo(): Agora | null;
  /** Dentro do jogo, com a criança brincando. */ valendo(): boolean; /** Nada na frente e ninguém falando. */ livre(): boolean; /** Num brinquedo ou jogo agora. */ brincando(): boolean;
  /** Dentro de um carro fechado. */ abrigada(): boolean; /** Está usando uma roupa dessas? */ veste_(r: RegExp): boolean;
  fala(id: string): unknown; veste(): void; salva(): void; pinta(): void; brilhos(n: number): void; coracoes(n: number): void;
  leva(l: Lugar): void; solta(cor: 'agua' | 'brilho', p: THREE.Vector3): void;
}
const v = new THREE.Vector3();
export class Saude {
  /** Quanto já sofreu de cada coisa (0 a 1). */
  readonly pega: Record<Mal, number> = { sono: 0, chuva: 0, sol: 0, frio: 0, fome: 0, sede: 0 };
  private avisou = new Set<string>();
  private guarda: THREE.Object3D | null = null;
  private aberta = false;
  private b = document.createElement('button');
  private tipo = '';
  private olha = 0;
  private lembra = 14;
  private lembrou = 0;
  private frasco: { o: THREE.Object3D; t: number } | null = null;
  private espirra = 6;
  constructor(private m: MesaSaude) {
    this.b.id = 'b-tempo';
    this.b.innerHTML = '<img alt="" draggable="false"><span></span>';
    this.b.onclick = () => this.toca();
    document.querySelector('#ui')!.append(this.b);
  }
  get mal(): Mal | '' { return this.m.e.saude.mal; }
  /** Já pode chover de verdade nela? Nos dois primeiros dias, não. */
  private get vale(): boolean { return this.m.valendo() && (this.m.e.rel.d >= 3 || !!pedido.tempo); }
  private get dia(): number { return this.m.e.rel.d; }
  get comProtetor(): boolean { return this.m.e.saude.passou === this.dia; }
  get comCasaco(): boolean { return this.m.e.saude.casaco === this.dia; }
  /** Guarda-chuva (ou sombrinha) aberto em cima dela. */
  get coberta(): boolean { return this.aberta; }

  /** O que está pedindo cuidado agora. */
  private perigo(): 'chuva' | 'sol' | 'frio' | '' {
    const { m } = this, a = m.tempo();
    if (!a || !m.fora() || m.abrigada() || !this.vale) return '';
    if (a.tempo === 'chuva') return 'chuva';
    if (a.tempo === 'sol' && a.h < 17.4) return 'sol';
    return a.tempo === 'neve' ? 'frio' : '';
  }
  private protegida(p: 'chuva' | 'sol' | 'frio'): boolean {
    return p === 'chuva' ? this.aberta || this.m.veste_(/^chuva/) : p === 'sol' ? this.comProtetor || (this.aberta && !this.m.brincando()) : this.comCasaco || this.m.veste_(/^(gorro|cachecol|sueter|jaqueta|colete)/);
  }
  passo(dt: number): void {
    const { m, pega } = this, p = this.perigo(), { e } = m;
    // o tempo ruim só conta enquanto ela está lá fora sem se proteger; em casa vai passando
    for (const k of ['chuva', 'sol', 'frio'] as const) {
      pega[k] = p === k && !this.protegida(k) && !this.mal ? Math.min(1, pega[k] + dt / AGUENTA[k]) : Math.max(0, pega[k] - dt / 25);
      if (pega[k] > 0.5 && !this.avisou.has(k) && m.livre()) { this.avisou.add(k); m.fala(AVISO[k]!); m.capi.negar(); }
      if (pega[k] < 0.1) this.avisou.delete(k);
    }
    const acordada = this.vale && !this.mal && m.livre();
    for (const k of ['sono', 'fome', 'sede'] as const) if (acordada && e[k] < POUCO[k]) pega[k] = Math.min(1, pega[k] + dt / AGUENTA[k]); else if (e[k] >= POUCO[k]) pega[k] = Math.max(0, pega[k] - dt / 20);
    if (!this.mal && e.saude.dia !== this.dia && m.livre()) { const k = MALES.find((x) => pega[x] >= 1); if (k) this.adoece(k); }
    this.corpo(dt, p);
    if ((this.olha -= dt) <= 0) { this.olha = 0.3; if (this.aberta && (!p || p === 'frio')) this.abre(false); this.botao(p); this.conversa(p); }
  }
  /** O que aparece nela: molhada, vermelha de sol, tremendo, espirrando. */
  private corpo(dt: number, p: string): void {
    const { m, pega, mal } = this, { capi } = m, k = 1 - Math.exp(-dt * 3), vai = (alvo: number, de: number) => de + (alvo - de) * k;
    capi.arde = vai(mal === 'sol' ? 1 : THREE.MathUtils.smoothstep(pega.sol, 0.3, 1) * 0.75, capi.arde);
    capi.febre = vai(mal && mal !== 'sol' ? 1 : pega.frio > 0.4 ? 0.6 : 0, capi.febre);
    if (pega.chuva > 0.02 && m.fora()) capi.molhado = Math.max(capi.molhado, pega.chuva);
    if (mal && !m.brincando() && capi.careta === '') capi.careta = 'aflito'; else if (!mal && this.era && capi.careta === 'aflito') capi.careta = '';
    this.era = mal;
    if (p === 'frio' && !this.protegida('frio') && !m.brincando()) capi.balanca(0.12);
    if (p === 'chuva' && !this.protegida('chuva') && Math.random() < dt * 5) { capi.topo.getWorldPosition(v); v.x += (Math.random() - 0.5) * 0.8 * capi.raiz.scale.x; m.solta('agua', v.clone()); }
    if (mal && (this.espirra -= dt) <= 0 && m.livre()) {
      this.espirra = 8 + Math.random() * 6;
      if (mal === 'chuva' || mal === 'frio') { capi.balanca(0.5); capi.pular(); m.som.fx('sopro', 0.5, 1.5); capi.pontoBoca(v); for (let i = 0; i < 5; i++) m.solta('agua', v.clone()); }
      else if (mal === 'sono') capi.agir('boceja'); else if (mal === 'fome') { capi.balanca(); m.som.fx('ronca', 0.4); } else capi.agir('coca');
    }
    const g = this.guarda;
    if (g) { const alvo = this.aberta ? 1 : 0, s = g.userData.s = THREE.MathUtils.clamp((g.userData.s ?? 0) + (alvo - (g.userData.s ?? 0)) * (1 - Math.exp(-dt * 9)), 0, 1); g.scale.set(s, 0.3 + 0.7 * s, s).multiplyScalar(g.userData.t); g.visible = s > 0.03 && !m.brincando(); g.rotation.z = -0.16 + Math.sin(performance.now() / 900) * 0.03; }
    const f = this.frasco;
    if (f) {
      f.t += dt;
      const t = f.t, s = capi.raiz.scale.x * capi.tamanho, a = t * 5;
      f.o.position.copy(capi.raiz.position).add(v.set(Math.sin(a) * 0.75 * s, (1.75 - 0.5 * t) * s, (0.85 + Math.cos(a) * 0.12) * s));
      f.o.rotation.z = 2.5 + Math.sin(a * 2) * 0.2; f.o.scale.setScalar(0.62 * s * Math.min(1, t * 6, (2.1 - t) * 6));
      if (Math.random() < dt * 14) m.solta('brilho', f.o.position.clone());
      if (t > 2) { solta3D(f.o); this.frasco = null; }
    }
  }
  private era: Mal | '' = '';
  /** O botão da vez: médico, guarda-chuva, protetor ou casaco. */
  private botao(p: '' | 'chuva' | 'sol' | 'frio'): void {
    const { m } = this, t = !m.valendo() || m.brincando() || m.onde() === 'medico' ? '' : this.mal ? 'medico' : p && !this.protegida(p) ? p : '';
    if (t === this.tipo) return;
    this.tipo = t;
    this.b.classList.toggle('on', !!t);
    if (!t) return;
    const [foto, nome] = { medico: ['z_maleta', 'Médico'], chuva: ['w_guarda', 'Abrir'], sol: ['w_protetor', 'Protetor'], frio: ['w_casaco', 'Casaco'] }[t as 'medico'];
    this.b.querySelector('img')!.src = m.fotos[foto] ?? '';
    this.b.querySelector('span')!.textContent = nome;
    this.b.setAttribute('aria-label', { medico: 'Ir ao médico', chuva: 'Abrir o guarda-chuva', sol: 'Passar protetor solar', frio: 'Vestir o casaco' }[t as 'medico']);
  }
  /** Ela comenta o tempo quando chega lá fora, e lembra do médico de vez em quando. */
  private conversa(p: string): void {
    const { m } = this, a = m.tempo();
    if (!m.livre() || !this.vale) return;
    if (this.mal) { if ((this.lembra -= 0.3) <= 0 && this.lembrou < 3 && m.onde() !== 'medico') { this.lembra = 45; this.lembrou++; m.fala('do_vamos'); } return; }
    if (!m.fora() || !a) return;
    const diz = (k: string, fala: string) => { if (this.dito.has(k)) return false; this.dito.add(k); m.fala(fala); return true; };
    const parte = `${this.dia}${a.h < 12 ? 'm' : a.h < 18 ? 't' : 'n'}`;
    if (a.tempo === 'neve' && diz(`neve${this.dia}`, 'cl_neve')) return;
    if (p && !this.protegida(p as 'sol') && diz(p + parte, { chuva: 'cl_chuva', sol: 'cl_sol', frio: 'cl_frio' }[p]!)) return;
    if (a.arco) diz(`arco${this.dia}`, 'cl_arco');
  }
  private dito = new Set<string>();

  private toca(): void {
    const { m } = this;
    if (!m.livre() && !m.capi.ocupada) return;
    m.som.toque();
    if (this.tipo === 'medico') m.leva('medico');
    else if (this.tipo === 'chuva') this.abre(true);
    else if (this.tipo === 'frio') { m.e.saude.casaco = this.dia; m.som.faz('veste'); m.veste(); m.capi.agir('gira'); m.brilhos(8); m.salva(); }
    else if (this.tipo === 'sol') this.creme();
    this.olha = 0;
  }
  private abre(sim: boolean): void {
    const { m } = this;
    if (sim && !this.guarda) { const g = guarda(); g.userData.t = 0.92; g.position.set(-0.66, 0.98, 0.42); this.guarda = g; m.capi.raiz.add(g); }
    if (sim && this.guarda) { const s = m.capi.tamanho; this.guarda.position.set(-0.72 * s, 0.98 * s, 0.4 * s); this.guarda.userData.t = 0.6 + 0.36 * s; }
    if (this.aberta === sim) return;
    this.aberta = sim;
    m.som.fx(sim ? 'pano1' : 'pano2', 0.5, 1.2);
    m.capi.jeito = sim ? (q) => { if (!m.brincando()) { q.braco(-1, 0.1, 0.55, 0.3); q.mao(-1, 0.75, 0.3); } } : null;
    if (sim) m.capi.acariciar();
  }
  /** Passar o protetor. Se o frasco acabou, o cartão mostra o preço e a sombrinha de graça. */
  private creme(): void {
    const { m } = this, s = m.e.saude;
    if (s.creme > 0) { s.creme--; this.passa(); return; }
    const d = document.createElement('div'), pode = m.e.moedas >= PROTETOR.preco;
    d.id = 'cartao-tempo';
    d.setAttribute('role', 'dialog');
    d.innerHTML = `<div class="bilhete"><img src="${m.fotos.w_protetor ?? ''}" alt=""><h2>Protetor solar</h2><p>Dá para passar ${PROTETOR.vezes} vezes.</p><button class="acao ${pode ? 'verde' : 'apagado'}" data-c="compra"><span>Comprar ${MOEDA} ${PROTETOR.preco}</span></button>${pode ? '' : `<small>Faltam ${PROTETOR.preco - m.e.moedas} moedas.</small>`}<button class="acao" data-c="sombra"><span>Usar a sombrinha</span></button></div>`;
    const fecha = () => { d.remove(); document.body.classList.remove('conversando'); this.cartao = false; };
    d.onclick = (ev) => { if (ev.target === d) fecha(); };
    d.querySelector<HTMLElement>('[data-c=compra]')!.onclick = () => { if (m.e.moedas < PROTETOR.preco) { m.som.nao(); return; } m.e.moedas -= PROTETOR.preco; s.creme = PROTETOR.vezes - 1; m.som.faz('compra'); fecha(); this.passa(); m.pinta(); };
    d.querySelector<HTMLElement>('[data-c=sombra]')!.onclick = () => { fecha(); this.abre(true); };
    this.cartao = true;
    document.body.append(d); document.body.classList.add('conversando');
  }
  /** O cartão do protetor está na tela. */
  cartao = false;
  private passa(): void {
    const { m } = this;
    this.passou();
    if (this.frasco) solta3D(this.frasco.o);
    const o = protetor(); m.cena.add(o); o.scale.setScalar(0.01); this.frasco = { o, t: 0 };
    m.som.fx('mole1', 0.5, 1.2); m.fala('cl_protetor'); m.coracoes(3); m.salva();
  }
  /** Está com protetor até o dia virar (o jogo do protetor na praia também vale). */
  passou(): void { this.m.e.saude.passou = this.dia; this.pega.sol = 0; }

  adoece(k: Mal): void {
    const { e, som, capi } = this.m;
    Object.assign(e.saude, { mal: k, dia: this.dia });
    for (const x of MALES) this.pega[x] = 0;
    this.lembra = 9; this.lembrou = 0; this.espirra = 7;
    som.faz('triste'); capi.balanca(0.6);
    this.m.fala(`do_${k}`); this.m.salva();
  }
  /** Ficou boa: no médico, ou dormindo de verdade. */
  sara(noMedico = false): boolean {
    const { e } = this.m;
    if (!e.saude.mal) return false;
    e.saude.mal = '';
    if (noMedico) e.saude.curas++;
    for (const x of MALES) this.pega[x] = 0;
    this.m.salva();
    return true;
  }
  /** Mudou de lugar. */
  chega(): void { this.olha = 0; if (this.cartao) { document.querySelector('#cartao-tempo')?.remove(); document.body.classList.remove('conversando'); this.cartao = false; } }
}
