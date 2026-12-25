/** A loja de brinquedos: estante cheia, palquinho que gira com o brinquedo escolhido, e a compra com moedas do jogo. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { azulejo, listras, sala } from '../cenarios';
import { nivel, type Estado } from '../dados';
import { LANCHE } from '../dinheiro';
import { Obra, estrela } from '../festas/obra';
import { I } from '../icones';
import type { Som } from '../som';
import { BRINQUEDOS, giroDe } from './brinquedos';
import { bambole, bloco, bola, casinha, cavalinho, foguete, monta, piano, piao, pipa, PILHA, trem, ursinho, xilofone } from './pecas';
import type { Sala } from './shopping';

export interface MesaLoja {
  e: Estado; som: Som; capi: Capivara; fotos: Record<string, string>; grupo: THREE.Group;
  faz(d: number, f?: (k: number, t: number) => void): Promise<void>;
  bandeja(): void; fala(id: string): Promise<number>; aviso(t: string): void; pinta(): void; salva(): void; coracoes(n: number): void; brilhos(n: number): void;
  /** Conversa antes de gastar tudo. */
  poupa(segue: () => void): boolean;
  /** Vai para casa e já brinca com ele. */
  leva(id: string): void;
}
const PI = Math.PI, POR = 4;
const PALCO = { x: 0.98, y: 0.52, z: 0.4 };
const [CREME, OURO, AZUL, CORAL, VERDE] = [0xfff6e4, 0xe8b13d, 0x5aa6c9, 0xe07a62, 0x7db56a];

function montaSala(): THREE.Group {
  const g = sala(listras('#fbe7bb', '#f8dda3'), azulejo('#fff4df', '#e9cf9f', 9, 6), CREME);
  const o = new Obra();
  o.em(0, 0, 0, () => {
    // estante: três andares, cinco casinhas em cada, com fundo colorido
    const L = 0.98, A = 0.92, z = -2.4;
    for (let a = 0; a < 3; a++) for (let c = 0; c < 5; c++) o.cor([0xf3b7a6, 0xa9d3e2, 0xf7d98d, 0xb9dbab, 0xd1bfe6][(a * 2 + c) % 5], 0.85).cubo(L, A, 0.03, (c - 2) * L, 0.12 + a * A, z - 0.2);
    o.cor(CREME, 0.6, 'madeira');
    for (let a = 0; a <= 3; a++) o.cubo(L * 5 + 0.1, 0.07, 0.5, 0, 0.08 + a * A, z, 0, 0, 0, 0.02);
    for (let c = 0; c <= 5; c++) o.cubo(0.07, A * 3, 0.48, (c - 2.5) * L, 0.12, z, 0, 0, 0, 0.02);
    const p = (c: number, a: number, f: () => void, e = 1, ry = 0) => o.em((c - 2) * L, 0.155 + a * A, z + 0.03, f, ry, e);
    p(0, 2, () => foguete(o), 0.92); p(1, 2, () => trem(o, 0), 1.5, 0.9); p(2, 2, () => ursinho(o), 1.05); p(3, 2, () => xilofone(o), 1.02, 0.2); p(4, 2, () => piao(o), 1.1);
    p(0, 1, () => bola(o, 0.3), 1); p(1, 1, () => casinha(o), 0.86, 0.1); p(3, 1, () => cavalinho(o), 0.92, -0.4); p(4, 1, () => PILHA.forEach(([x, y, q, r], i) => o.em(x, y, q, () => bloco(o, i), r)), 0.92);
    p(0, 0, () => piano(o), 0.98, 0.2); p(1, 0, () => o.em(0, 0.42, 0, () => bambole(o, 0.38))); p(3, 0, () => ursinho(o), 1.05, -0.2); p(4, 0, () => o.em(0, 0.46, 0, () => pipa(o), 0, 0.8, 0, 0.2));
    // tapete de estrela e balões
    o.cor(AZUL, 0.95, 'pano').tubo(1.62, 1.62, 0.02, 0, 0, 0.1, 0, 0, 0, 48).cor(0xf7e7bd, 0.95, 'pano').tubo(1.46, 1.46, 0.026, 0, 0, 0.1, 0, 0, 0, 48).cor(OURO, 0.95, 'pano').forma(estrela(), 0.03, 0, 0.02, 0.15, -PI / 2, 0, 0, 1.15, 0);
    for (const [x, y, c] of [[-2.05, 2.5, CORAL], [-1.72, 2.9, AZUL], [-2.3, 3.0, OURO], [2.05, 2.55, VERDE], [1.74, 2.92, OURO], [2.32, 3.02, CORAL]] as const) o.cor(c, 0.25).bola(0.24, x, y, -1.5, 1, 1.18, 1, 0, 0, 0, 22).cubo(0.05, 0.05, 0.05, x, y - 0.33, -1.5).cor(CREME, 0.8).fio([[x, y - 0.3, -1.5], [x + 0.05, y - 0.9, -1.48], [2.02 * Math.sign(x), 0.4, -1.45]], 0.006, 14);
    for (const l of [-1, 1]) o.em(2.02 * l, 0, -1.45, () => { o.cor(CORAL, 0.6).cubo(0.34, 0.3, 0.34, 0, 0, 0, 0, 0.3, 0, 0.03).cor(OURO, 0.5).cubo(0.36, 0.05, 0.36, 0, 0.13, 0, 0, 0.3, 0, 0.015); });
    // o palquinho
    o.em(PALCO.x, 0, PALCO.z, () => { o.cor(CORAL, 0.55).torno([[0.42, 0], [0.42, 0.06], [0.34, 0.1], [0.31, 0.36], [0.4, 0.42], [0.4, PALCO.y - 0.03]], 0, 0, 0, 36); for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; o.cor(0xfff0c4, 0.5, 'liso', 0.75).bola(0.03, Math.sin(a) * 0.4, 0.465, Math.cos(a) * 0.4, 1, 1, 1, 0, 0, 0, 8); } });
  }, 0, 1, 0, 0, 0.32);
  g.add(o.fecha());
  return g;
}

export class LojaBrinquedos implements Sala {
  vista = { alto: 4.3, largo: 3.3, olho: 1.5, alvo: 0.98 };
  escolhido = 0;
  private pagina = 0;
  private g: THREE.Group | null = null;
  private roda = new THREE.Group();
  private disco = monta((o) => o.cor(CREME, 0.4).tubo(0.38, 0.38, 0.035, 0, 0, 0, 0, 0, 0, 40).cor(OURO, 0.4).aro(0.34, 0.012, 0, 0.036, 0, PI / 2, 0, 0, PI * 2, 40));
  private peca: THREE.Group | null = null;
  constructor(private m: MesaLoja) { this.roda.position.set(PALCO.x, PALCO.y - 0.03, PALCO.z); this.roda.add(this.disco); }

  abre(): void {
    if (!this.g) { this.g = montaSala(); this.g.add(this.roda); this.m.grupo.add(this.g); }
    this.g.visible = true;
    // começa no primeiro que ela ainda não tem e já pode ter
    const { e } = this.m, i = BRINQUEDOS.findIndex((b) => !e.brinquedos.includes(b.id));
    this.pagina = Math.floor(Math.max(0, i) / POR);
    this.mostra(Math.max(0, i));
    void this.m.fala('brinquedo1');
  }
  fecha(): void { if (this.g) this.g.visible = false; this.tira(); }
  private tira(): void { this.peca?.removeFromParent(); this.peca?.traverse((x) => (x as THREE.Mesh).geometry?.dispose()); this.peca = null; }
  /** Põe o brinquedo no palquinho, do tamanho certo para caber nele. */
  private mostra(i: number): void {
    this.escolhido = i;
    this.tira();
    const b = BRINQUEDOS[i], p = (this.peca = monta(b.faz)), t = new THREE.Box3().setFromObject(p).getSize(new THREE.Vector3());
    const e = Math.min(0.84 / t.y, 0.84 / Math.hypot(t.x, t.z), 1.22);
    p.position.y = 0.035;
    this.roda.rotation.y = giroDe(b.id);
    this.roda.add(p);
    this.m.som.fx('pop2', 0.4, 0.9 + (i % 4) * 0.1);
    void this.m.faz(0.45, (k) => { const q = 1 - Math.cos(k * 8) * Math.exp(-k * 5.5); p.scale.set(e * (2 - q) * Math.min(1, k * 4), e * q, e * (2 - q) * Math.min(1, k * 4)); });
    this.m.bandeja();
  }
  passo(dt: number): void { this.roda.rotation.y += dt * 0.55; }

  botoes(el: HTMLElement): void {
    const { e, fotos, som } = this.m, nv = nivel(e.xp), b = BRINQUEDOS[this.escolhido], tem = e.brinquedos.includes(b.id), preso = !tem && b.nivel > nv, paginas = Math.ceil(BRINQUEDOS.length / POR);
    const seta = (d: number) => `<button class="redondo" data-pag="${d}" aria-label="${d < 0 ? 'Brinquedos de antes' : 'Mais brinquedos'}"${this.pagina + d < 0 || this.pagina + d >= paginas ? ' disabled' : ''}>${I.volta}</button>`;
    el.innerHTML = `<div class="prateleiras"><div class="opta">${seta(-1)}${BRINQUEDOS.slice(this.pagina * POR, (this.pagina + 1) * POR).map((x) => {
      const t = e.brinquedos.includes(x.id), p = !t && x.nivel > nv;
      return `<button class="brinq ${x.id === b.id ? 'usa' : ''} ${p ? 'preso' : ''}" data-br="${x.id}" aria-label="${x.nome}"><img src="${fotos[`br_${x.id}`]}" alt="" draggable="false"><span>${t ? 'Seu' : p ? `Nível ${x.nivel}` : `${I.moeda}${x.preco}`}</span></button>`;
    }).join('')}${seta(1)}</div><div class="opta"><strong>${b.nome}</strong><button class="acao ${tem ? 'azul' : 'verde'} ${preso ? 'preso' : ''}" id="b-leva"><span>${tem ? 'Brincar' : preso ? `Nível ${b.nivel}` : `Comprar ${I.moeda}${b.preco}`}</span></button></div></div>`;
    el.querySelectorAll<HTMLElement>('[data-pag]').forEach((x) => { x.onclick = () => { som.toque(); this.pagina += +x.dataset.pag!; this.mostra(this.pagina * POR + (+x.dataset.pag! < 0 ? POR - 1 : 0)); }; });
    el.querySelectorAll<HTMLElement>('[data-br]').forEach((x) => { x.onclick = () => this.mostra(BRINQUEDOS.findIndex((q) => q.id === x.dataset.br)); });
    el.querySelector<HTMLElement>('#b-leva')!.onclick = () => (tem ? (som.toque(), this.m.leva(b.id)) : this.compra());
  }
  private compra(certeza = false): void {
    const { e, som, capi } = this.m, b = BRINQUEDOS[this.escolhido];
    const nega = (t: string) => { som.nao(); capi.negar(); this.m.aviso(t); };
    if (b.nivel > nivel(e.xp)) { nega(`Libera no nível ${b.nivel}. Cuide de mim e brinque comigo!`); return; }
    const falta = b.preco - e.moedas;
    if (falta > 0) { nega(`Falta${falta > 1 ? 'm' : ''} ${falta} moeda${falta > 1 ? 's' : ''}. Brinque e cuide de mim para ganhar!`); return; }
    if (!certeza && falta > -LANCHE && this.m.poupa(() => { if (this.g?.visible) this.compra(true); })) return;
    e.moedas -= b.preco;
    e.brinquedos.push(b.id);
    som.faz('compra');
    capi.agir('comemora');
    this.m.brilhos(16); this.m.coracoes(4);
    void this.m.fala('brinquedo2');
    const p = this.peca;
    if (p) { const s = p.scale.x; void this.m.faz(0.9, (k) => { p.position.y = 0.035 + Math.sin(k * PI) * 0.45; p.rotation.y = k * PI * 2; p.scale.setScalar(s * (1 + 0.15 * Math.sin(k * PI))); }); }
    this.m.pinta(); this.m.salva(); this.m.bandeja();
  }
}
