/** A sorveteria: escolhe as bolas de fruta e a cobertura, e ela lambe até acabar (e suja o focinho). */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { azulejo, listras, sala } from '../cenarios';
import { engorda, type Estado } from '../dados';
import { Obra } from '../festas/obra';
import { vaso } from '../festas/pecas';
import { I } from '../icones';
import { viu } from '../jornada';
import { Passageiro } from '../parque/pose';
import type { Som } from '../som';
import { ALTURA, COBERTURAS, RAIO, SABORES, bolaSorvete, casquinha, cobertura, monta, sorvete } from './pecas';
import type { Sala } from './shopping';

export interface MesaSorvete {
  e: Estado; som: Som; capi: Capivara; fotos: Record<string, string>; grupo: THREE.Group;
  faz(d: number, f?: (k: number, t: number) => void): Promise<void>;
  ocupa(sim: boolean): void; bandeja(): void; fala(id: string): Promise<number>; aviso(t: string): void; pinta(): void; salva(): void;
  sobe(m: 'fome' | 'alegria', q: number): void; ganha(m: 'fome' | 'alegria', q: number): void;
  premio(xp: number, moedas?: number): void; umaVez(motivo: string): boolean; coracoes(n: number): void;
  solta(tipo: 'migalha' | 'brilho', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  corMigalha(c: number): void;
  /** Conversa antes, se ela está cheia, sujinha ou já comeu muito doce hoje. */
  aconselha(segue: () => void): boolean; doce(): void;
}
/** Cada bola custa isto; a cobertura é presente da casa. */
const PRECO = 4, LAMBIDAS = 3;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mola = (k: number) => 1 - Math.cos(k * 9) * Math.exp(-k * 5.5);
const curva = (k: number) => k * k * (3 - 2 * k);
const MINT = 0x58b39a, BRANCO = 0xfffaf0, OURO = 0xdcae45;
interface Bola { id: string; g: THREE.Group; tam: number; faltam: number }

function montaSala(): THREE.Group {
  const g = sala(listras('#e3f2e6', '#d3eadc'), azulejo('#fff6e6', '#dfd2b8', 9, 6), 0xfffaf0);
  const o = new Obra();
  o.em(0, 0, 0, () => {
    // balcão com as cubas de cada sabor
    o.cor(BRANCO, 0.4).cubo(4.9, 0.95, 0.8, 0, 0.05, -1.95, 0, 0, 0, 0.06).cor(MINT, 0.5).cubo(4.94, 0.09, 0.84, 0, 0.98, -1.95, 0, 0, 0, 0.03).cubo(4.94, 0.12, 0.84, 0, 0.02, -1.95, 0, 0, 0, 0.02);
    for (let i = 0; i < 13; i++) o.cor(i % 2 ? MINT : 0xf1f6ee, 0.5).cubo(0.3, 0.6, 0.03, -2.1 + i * 0.35, 0.24, -1.55, 0, 0, 0, 0.012);
    SABORES.forEach((s, i) => { const l = i < 3 ? -1 : 1, x = l * (0.86 + (i % 3) * 0.5); o.cor(0xcfd6d8, 0.3).cubo(0.44, 0.07, 0.52, x, 1.05, -1.92, 0.12, 0, 0, 0.02).cor(s.cor, 0.65).bola(0.2, x, 1.12, -1.95, 1, 0.55, 1.2).bola(0.12, x + 0.05, 1.22, -1.9, 1, 0.8, 1).bola(0.1, x - 0.07, 1.2, -2.02, 1, 0.8, 1).cor(s.grao, 0.5); for (let k = 0; k < 6; k++) o.bola(0.014, x + Math.sin(k * 2.4) * 0.12, 1.23, -1.95 + Math.cos(k * 2.4) * 0.14, 1, 1, 1, 0, 0, 0, 6); });
    // prateleira de casquinhas e caldas
    o.cor(0xb67c48, 0.7, 'madeira').cubo(4.4, 0.07, 0.34, 0, 2.02, -2.5, 0, 0, 0, 0.02).cor(OURO, 0.35); for (const x of [-1.9, -0.65, 0.65, 1.9]) o.barra([x, 1.8, -2.66], [x, 2.02, -2.4], 0.02);
    for (const [x, l] of [[-1.62, ['uva', 'limao']], [1.62, ['morango', 'manga']]] as [number, string[]][]) o.em(x, 2.0, -2.46, () => { o.cor(BRANCO, 0.5).torno([[0.17, 0.08], [0.15, 0.11], [0.06, 0.14], [0.05, 0.22], [0.12, 0.26]], 0, 0, 0, 22); o.em(0, 0.1, 0, () => sorvete(o, l, ['colorido']), 0.3, 0.8); });
    COBERTURAS.slice(0, 3).forEach((c, i) => { const x = -1.12 + i * 0.27; o.cor(c.cor, 0.2).tubo(0.09, 0.1, 0.28, x, 2.09, -2.48, 0, 0, 0, 20).cor(BRANCO, 0.4).tubo(0.025, 0.08, 0.12, x, 2.37, -2.48, 0, 0, 0, 18).tubo(0.012, 0.02, 0.08, x, 2.49, -2.48); });
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3 - i; k++) o.em(0.72 + i * 0.13 + k * 0.26, 2.56 + i * 0.13, -2.46, () => casquinha(o), 0, 0.98, PI);
    // luminárias redondas
    for (const x of [-1.5, 0, 1.5]) o.cor(OURO, 0.4).tubo(0.01, 0.01, 1.1, x, 3.5, -1.6).cor([0xf2a7b5, 0xfbf0c8, 0xbfe3d4][x + 1.5 | 0] ?? 0xbfe3d4, 0.6, 'liso', 0.45).bola(0.17, x, 3.42, -1.6);
    for (const l of [-1, 1]) o.em(2.3 * l, 0, -1.1, () => vaso(o, 0xf2a7b5, [0xf6c944, 0xfff3df, 0xe58aa0], 9, 1.05));
    // a mesinha onde a casquinha fica em pé
    o.em(MESA.x, 0, MESA.z, () => {
      o.cor(BRANCO, 0.45).torno([[0.24, 0], [0.22, 0.04], [0.05, 0.08], [0.045, 0.5], [0.12, 0.56]], 0, 0, 0, 28).tubo(0.36, 0.36, 0.05, 0, MESA.y - 0.05, 0, 0, 0, 0, 40).cor(MINT, 0.5).aro(0.36, 0.022, 0, MESA.y - 0.02, 0, PI / 2, 0, 0, PI * 2, 40);
      o.cor(OURO, 0.32).aro(0.105, 0.014, 0, MESA.y + 0.25, 0, PI / 2, 0, 0, PI * 2, 24).tubo(0.13, 0.15, 0.03, 0, MESA.y, 0, 0, 0, 0, 24); for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI; o.barra([Math.sin(a) * 0.12, MESA.y, Math.cos(a) * 0.12], [Math.sin(a) * 0.105, MESA.y + 0.25, Math.cos(a) * 0.105], 0.01); }
    });
  }, 0, 1, 0, 0, 0.32);
  g.add(o.fecha());
  return g;
}
const PI = Math.PI;
const MESA = { x: 0.96, y: 0.6, z: 0.42 };

export class Sorveteria implements Sala {
  vista = { alto: 4.3, largo: 3.3, olho: 1.5, alvo: 0.98 };
  bolas: Bola[] = [];
  cobre: string[] = [];
  comendo = false;
  private g: THREE.Group | null = null;
  private cone = new THREE.Group();
  private casca = monta(casquinha);
  private cima = new THREE.Group();
  private p: Passageiro | null = null;
  private passoAgora: 'sabor' | 'cobre' = 'sabor';
  private lambendo = false;
  private sujeira: THREE.Mesh[] = [];
  private limpa = 0;
  private repouso = V();
  private ida = 0;
  private mordidas = 0;
  /** Quantas bolas ela já comeu desta casquinha, de quantas. */
  private comidas = 0;
  private total = 0;
  constructor(private m: MesaSorvete) { this.cone.add(this.casca); }

  abre(): void {
    if (!this.g) { this.g = montaSala(); this.m.grupo.add(this.g); this.g.add(this.cone); }
    this.g.visible = true;
    this.zera();
    this.m.bandeja();
    void this.m.fala('sorvete1');
  }
  fecha(): void { this.zera(); this.lava(); if (this.g) this.g.visible = false; }
  private zera(): void {
    for (const b of this.bolas) this.solta3(b.g);
    this.bolas = []; this.cobre = [];
    this.cima.clear();
    this.comendo = this.lambendo = false;
    this.passoAgora = 'sabor';
    this.mordidas = this.comidas = 0;
    if (this.p) { this.p.livra(); this.p = null; }
    this.m.capi.abrirBoca(0);
    this.casca.scale.setScalar(1);
    this.cone.visible = true;
    this.cone.position.set(MESA.x, MESA.y + 0.04, MESA.z);
    this.cone.rotation.set(0, 0, 0);
    this.cone.scale.setScalar(1);
  }
  private solta3(o: THREE.Object3D): void { o.removeFromParent(); o.traverse((x) => (x as THREE.Mesh).geometry?.dispose()); }

  /* ---------- montar ---------- */
  private alturaDe(i: number): number { return ALTURA + 0.09 + i * RAIO * 1.42; }
  private poeBola(id: string): void {
    if (this.bolas.length >= 3 || this.comendo) return;
    const s = SABORES.find((x) => x.id === id)!, i = this.bolas.length, tam = 1 - i * 0.06;
    const g = monta((o) => bolaSorvete(o, s.cor, s.grao, RAIO, i + 1));
    const b: Bola = { id, g, tam, faltam: LAMBIDAS };
    this.bolas.push(b);
    this.cone.add(g);
    // vem voando do balcão e assenta amassando um pouquinho
    const de = this.cone.worldToLocal(V((SABORES.indexOf(s) < 3 ? -1 : 1) * (0.86 + (SABORES.indexOf(s) % 3) * 0.5), 1.3, -1.9)), ate = V(0, this.alturaDe(i), 0);
    g.scale.setScalar(0.4); g.position.copy(de);
    this.m.som.fx('vupt', 0.3, 1.2);
    void this.m.faz(0.42, (k) => { g.position.lerpVectors(de, ate, curva(k)); g.position.y += Math.sin(k * PI) * 0.9; g.scale.setScalar(tam * (0.4 + 0.6 * k)); })
      .then(() => { this.m.som.fx('mole1', 0.6, 0.9 + i * 0.12); return this.m.faz(0.5, (k) => { const q = mola(k); g.scale.set(tam * (1.22 - 0.22 * q), tam * (0.62 + 0.38 * q), tam * (1.22 - 0.22 * q)); }); });
    this.arruma();
    if (this.bolas.length === 3) this.passoAgora = 'cobre';
    this.m.bandeja();
  }
  /** A cobertura fica sempre na bola de cima. */
  private arruma(): void {
    const b = this.bolas.at(-1);
    this.cima.removeFromParent();
    if (b) b.g.add(this.cima);
    this.cima.visible = this.cobre.length > 0;
  }
  private poeCobre(id: string): void {
    if (this.comendo || !this.bolas.length) return;
    const c = COBERTURAS.find((x) => x.id === id)!;
    // uma calda e um granulado de cada vez; tocar de novo tira
    const tinha = this.cobre.includes(id);
    for (const x of this.cobre.filter((q) => COBERTURAS.find((y) => y.id === q)!.tipo === c.tipo)) { this.cobre.splice(this.cobre.indexOf(x), 1); const o = this.cima.getObjectByName(x); if (o) this.solta3(o); }
    if (!tinha) {
      this.cobre.push(id);
      const g = monta((o) => cobertura(o, id, RAIO)); g.name = id; this.cima.add(g);
      this.arruma();
      const { som } = this.m;
      if (c.tipo === 'calda') { som.fx('mole2', 0.5, 0.8); void this.m.faz(0.6, (k) => { const q = Math.max(0.05, curva(k)); g.scale.set(0.9 + 0.1 * q, q, 0.9 + 0.1 * q); g.position.y = (1 - q) * RAIO * 0.9; }); }
      else if (c.tipo === 'topo') { som.fx('pop2', 0.5, 1.2, 0.22); void this.m.faz(0.45, (k) => { g.position.y = (1 - mola(k)) * 0.7; }); }
      else {
        som.fx('maraca', 0.45, 1.2);
        const p = this.cima.getWorldPosition(V());
        for (let i = 0; i < 16; i++) { this.m.solta('brilho', p.clone().add(V((Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.3, (Math.random() - 0.5) * 0.2)), 0.018, V(0, -0.6, 0), 0.5, 2); }
        g.scale.setScalar(0.01); void this.m.faz(0.35).then(() => this.m.faz(0.25, (k) => g.scale.setScalar(Math.max(0.01, curva(k)))));
      }
    } else { this.m.som.fx('pop1', 0.4); this.arruma(); }
    this.m.bandeja();
  }
  private tira(): void {
    if (this.comendo) return;
    this.m.som.fx('pop1', 0.4, 0.9);
    const b = this.bolas.pop();
    this.cima.removeFromParent();
    if (b) this.solta3(b.g);
    if (!this.bolas.length) { this.cobre = []; this.cima.clear(); this.passoAgora = 'sabor'; }
    this.arruma();
    this.m.bandeja();
  }

  /* ---------- botões ---------- */
  botoes(b: HTMLElement): void {
    const { fotos, som } = this.m, n = this.bolas.length;
    if (this.comendo) {
      b.innerHTML = `<div class="embalo"><button id="b-lambe"><img src="${fotos.s_sorvete}" alt="" draggable="false"><span>Lambe!</span></button></div>`;
      const l = b.querySelector<HTMLElement>('#b-lambe')!;
      l.onpointerdown = (ev) => { ev.preventDefault(); this.lambe(); };
      l.onclick = (ev) => { if (!ev.detail) this.lambe(); };
      return;
    }
    const sabor = this.passoAgora === 'sabor';
    b.innerHTML = `<div class="sorveteria"><div class="opta">${(sabor ? SABORES : COBERTURAS).map((s) => `<button data-${sabor ? 'sabor' : 'cobre'}="${s.id}" class="${this.cobre.includes(s.id) ? 'usa' : ''}" aria-label="${s.nome}"${sabor && n >= 3 ? ' disabled' : ''}><img src="${fotos[`s_${s.id}`]}" alt="" draggable="false"></button>`).join('')}</div>
      <div class="opta"><button class="redondo" id="b-tira" aria-label="Tirar a última bola"${n ? '' : ' disabled'}>${I.volta}</button><button class="acao azul" id="b-troca"${n ? '' : ' disabled'}><span>${sabor ? 'Cobertura' : 'Sabores'}</span></button><button class="acao verde" id="b-come"${n ? '' : ' disabled'}><span>Comer ${I.moeda}${n * PRECO}</span></button></div></div>`;
    b.querySelectorAll<HTMLElement>('[data-sabor]').forEach((x) => { x.onclick = () => this.poeBola(x.dataset.sabor!); });
    b.querySelectorAll<HTMLElement>('[data-cobre]').forEach((x) => { x.onclick = () => this.poeCobre(x.dataset.cobre!); });
    b.querySelector<HTMLElement>('#b-tira')!.onclick = () => this.tira();
    b.querySelector<HTMLElement>('#b-troca')!.onclick = () => { som.toque(); this.passoAgora = sabor ? 'cobre' : 'sabor'; this.m.bandeja(); };
    b.querySelector<HTMLElement>('#b-come')!.onclick = () => this.come();
  }
  presa(): boolean { return this.comendo; }
  toca(): void { if (this.comendo) this.lambe(); }
  /** Voltar no meio do sorvete: ela larga a casquinha e fica na sorveteria. */
  volta(): boolean { if (!this.comendo) return false; this.acaba(false); return true; }

  /* ---------- comer ---------- */
  private come(certeza = false): void {
    const { e, som, capi } = this.m, n = this.bolas.length;
    if (!n || this.comendo || !this.g?.visible) return;
    const nega = (f: string) => { som.nao(); capi.negar(); void this.m.fala(f); };
    if (e.fome > 90 && e.peso >= 0.98) { nega('cheia'); return; }
    const vezes = e.repete.id === 'sorvete' ? e.repete.n + 1 : 1;
    if (vezes > 3) { nega('enjoei'); capi.balanca(0.8); return; }
    const falta = n * PRECO - e.moedas;
    if (falta > 0) { nega('moedas'); this.m.aviso(`Faltam ${falta} moeda${falta > 1 ? 's' : ''}. Pegue laranjas no quintal!`); return; }
    if (!certeza && this.m.aconselha(() => this.come(true))) return;
    this.m.doce();
    e.repete = { id: 'sorvete', n: vezes };
    e.moedas -= n * PRECO;
    som.faz('paga');
    this.comendo = true;
    this.total = n;
    this.lava();
    this.m.ocupa(true);
    this.m.pinta();
    this.m.bandeja();
    if (vezes === 3) void this.m.fala('denovo');
    // a casquinha pula da mesa para as mãos dela
    const p = (this.p = new Passageiro(capi));
    p.noPeito = false;
    const de = this.cone.position.clone(), tam = this.tam;
    this.ida = 0;
    this.repouso.copy(de);
    void this.m.faz(0.6, (k) => {
      const q = curva(k);
      this.ida = q;
      this.repouso.lerpVectors(de, this.mao(), q); this.repouso.y += Math.sin(k * PI) * 0.35;
      this.cone.position.copy(this.repouso);
      this.cone.scale.setScalar(1 + (tam - 1) * q);
      this.cone.rotation.set(0, 0, -0.14 * q);
      p.segura = [Math.max(0, (k - 0.5) * 2), Math.max(0, (k - 0.5) * 2)];
    }).then(() => { p.segura = [1, 1]; this.ida = 1; this.lambendo = false; });
  }
  /** Onde a pontinha da casquinha fica: a bola de cima logo abaixo da boca, meio de lado para o rosto aparecer. */
  private mao(perto = 0): THREE.Vector3 {
    const { capi } = this.m, s = capi.tamanho, t = this.tam;
    const alto = this.bolas.length ? this.alturaDe(this.bolas.length - 1) : ALTURA * 0.75;
    const b = capi.pontoBoca(V());
    return V((0.13 * (1 - perto)) * s + b.x * perto, Math.max(0.06, b.y - alto * t - (0.3 - 0.21 * perto) * s), 0.76 * s * (1 - perto) + (b.z + 0.13 * s) * perto);
  }
  /** A casquinha cabe entre a barriga e a boca dela, com três bolas. */
  private get tam(): number { return 0.22 + 0.48 * this.m.capi.tamanho; }
  private lambe(): void {
    const b = this.bolas.at(-1);
    if (!this.comendo || this.lambendo || this.ida < 1) return;
    const { som, capi, faz } = this.m;
    this.lambendo = true;
    const p = this.p!;
    void faz(0.52, (k) => {
      const q = Math.sin(k * PI);
      this.cone.position.lerpVectors(this.mao(0), this.mao(1), q);
      capi.abrirBoca(k > 0.12 && k < 0.72 ? 1 : 0);
      p.cabeca.x = 0.24 * q; p.lado.x = 0.05 * Math.sin(k * 9);
    }).then(() => { this.lambendo = false; if (!this.bolas.length && this.mordidas >= 2) this.acaba(true); });
    void faz(0.2).then(() => {
      if (!this.comendo) return;
      const cor = b ? SABORES.find((x) => x.id === b.id)!.cor : 0xd9a05a, onde = capi.pontoBoca(V());
      this.m.corMigalha(cor);
      for (let i = 0; i < 5; i++) this.m.solta('migalha', onde.clone().add(V((Math.random() - 0.5) * 0.12, -0.05, 0.12)), 0.012 + Math.random() * 0.016, V((Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.4, 0.4), 0.7, 3.5);
      if (b) {
        b.faltam--;
        som.fx(b.faltam ? 'lambe' : 'chupa', 0.6, 0.94 + Math.random() * 0.16);
        const de = b.g.scale.x, ate = b.faltam ? b.tam * [0, 0.55, 0.8][b.faltam] : 0.001;
        void faz(0.22, (k) => b.g.scale.set(de + (ate - de) * k, (de + (ate - de) * k) * (b.faltam ? 0.92 : 1), de + (ate - de) * k));
        if (!b.faltam) { this.bolas.pop(); this.suja(cor); this.alimenta(); setTimeout(() => { som.engole(); }, 260); void faz(0.24).then(() => { this.cima.removeFromParent(); this.cobre = []; this.cima.clear(); this.solta3(b.g); }); if (this.bolas.length) this.desce(); }
        else if (b.faltam === 1) this.suja(cor);
      } else {
        this.mordidas++;
        som.fx(['croc1', 'croc3'][this.mordidas - 1] ?? 'croc2', 0.6);
        const de = this.casca.scale.x, ate = this.mordidas >= 2 ? 0.001 : 0.62;
        void faz(0.12, (k) => this.casca.scale.setScalar(de + (ate - de) * k));
      }
    });
  }
  /** Cada bola mata um pouquinho da fome e dá alegria; enjoada de sorvete, a graça é menor. */
  private alimenta(): void {
    const { e } = this.m;
    viu(e, 'come_sorvete');
    if (!this.comidas++) engorda(e, { fome: 5 * this.total, alegria: 9 * this.total });
    this.m.sobe('fome', 5); this.m.ganha('fome', 5); this.m.ganha('alegria', e.repete.n > 2 ? 4 : 9);
    e.banho = Math.max(0, e.banho - 1);
    this.m.pinta();
  }
  /** Quando uma bola acaba, a casquinha sobe até a boca de novo, sem pulo. */
  private desce(): void { const de = this.cone.position.clone(); void this.m.faz(0.3, (k) => { if (!this.lambendo) this.cone.position.lerpVectors(de, this.mao(), curva(k)); }); }

  /** Acabou: focinho sujo, risada e o prêmio. */
  private acaba(tudo: boolean): void {
    const { capi, som } = this.m;
    this.zera();
    this.m.ocupa(false);
    if (tudo) {
      if (this.m.umaVez('sorvete')) this.m.premio(6, 4); else this.m.premio(2);
      capi.agir('comemora');
      som.cuic();
      this.m.coracoes(6);
      void this.m.fala('sorvete2');
      this.limpa = 7;
    } else this.limpa = 2;
    this.m.pinta();
    this.m.bandeja();
    this.m.salva();
  }

  /* ---------- focinho sujo ---------- */
  private suja(cor: number): void {
    const { capi } = this.m, s = capi.tamanho, b = capi.pontoBoca(V()), cabeca = capi.osso(1);
    const [dx, dy] = [[0.19, 0.07], [-0.22, 0.02], [0.03, 0.21], [-0.13, -0.11], [0.27, -0.05], [-0.3, 0.13]][this.sujeira.length % 6];
    if (this.sujeira.length >= 6) return;
    const q = capi.noRosto(new THREE.Ray(V(b.x + dx * s, b.y + dy * s, b.z + 2), V(0, 0, -1)));
    const p = q ? q.p.clone() : b.clone().add(V(dx * s, dy * s, 0.04));
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 9), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.45 }));
    cabeca.updateWorldMatrix(true, false);
    o.position.copy(cabeca.worldToLocal(p));
    const t = [1.15, 0.9, 0.8, 1, 0.75, 0.85][this.sujeira.length]; o.scale.set(1.2 * t, 0.9 * t, 0.5 * t);
    cabeca.add(o);
    this.sujeira.push(o);
  }
  private lava(): void { for (const o of this.sujeira) { o.removeFromParent(); o.geometry.dispose(); (o.material as THREE.Material).dispose(); } this.sujeira = []; this.limpa = 0; }

  passo(dt: number): void {
    if (this.limpa > 0) {
      this.limpa -= dt;
      if (this.limpa < 0.6) this.sujeira.forEach((o) => o.scale.multiplyScalar(Math.exp(-dt * 6)));
      if (this.limpa <= 0) { this.lava(); this.m.som.fx('lambe', 0.35, 1.1); }
    }
    const p = this.p;
    if (!this.comendo) { this.cone.rotation.y += dt * 0.5; return; }
    if (!p) return;
    if (!this.lambendo && this.ida >= 1) { this.cone.position.lerp(this.mao(), 1 - Math.exp(-dt * 8)); p.cabeca.x *= Math.exp(-dt * 6); p.lado.x *= Math.exp(-dt * 6); }
    // as duas mãos seguram a casquinha
    this.cone.updateMatrixWorld();
    const q = this.cone.scale.x;
    for (const i of [0, 1] as const) p.pega[i].copy(this.cone.position).add(V((i ? -1 : 1) * 0.13 * q, 0.33 * q, 0));
    p.riso.passo(0.55, dt);
    p.aplica(dt);
  }
}
