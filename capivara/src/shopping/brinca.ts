/** Os brinquedos em casa: ficam à mostra no quarto e no quintal, e com um toque ela brinca. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import type { Estado } from '../dados';
import { I } from '../icones';
import { viu } from '../jornada';
import { Passageiro } from '../parque/pose';
import type { Som } from '../som';
import { BRINQUEDOS, estica, linha, naTela, retratosBrinquedos, type Brinquedo, type Palco } from './brinquedos';
import { bambole, monta, trem } from './pecas';

export interface MesaBrinca {
  e: Estado; som: Som; capi: Capivara; cam: THREE.PerspectiveCamera; fotos: Record<string, string>; cena: THREE.Scene;
  grupo(l: Lugar): THREE.Group;
  faz(d: number, f?: (k: number, t: number) => void): Promise<void>;
  /** Pode brincar agora (acordada, sem nada no meio). */
  livre(): boolean;
  /** Tem festa montada: o chão fica para os presentes. */
  festa(): boolean;
  ocupa(sim: boolean): void; onde(): Lugar; vai(l: Lugar): void;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void; enquadra(seg?: number): void;
  /** A caixa de joguinhos do quarto (memória, quebra-cabeça, siga o som). */
  joguinhos(): void;
  /** Com muito sono, ela propõe dormir antes de brincar. */
  descansada(joga: () => void): void;
  retrata(l: [string, THREE.Object3D, number][]): void;
  bandeja(): void; fala(id: string): Promise<number>; pinta(): void; salva(): void;
  ganha(m: 'alegria', q: number): void; premio(xp: number, moedas?: number): void; umaVez(motivo: string): boolean; coracoes(n: number): void;
  solta: Palco['solta'];
}
type Casa = 'quarto' | 'quintal';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAN = Math.tan((17 * Math.PI) / 180);
/** Onde cada um fica à mostra: [x, y, z, giro, tamanho]. Janela, cama e chão; no chão só o último usado, e só sem festa. */
const JANELA = 2.455;
const LUGAR: Record<string, { em: 'janela' | 'cama' | 'chao' | 'dir' | 'ceu'; p: [number, number, number, number, number] }> = {
  blocos: { em: 'janela', p: [-0.32, JANELA, -2.6, 0, 0.46] }, piao: { em: 'janela', p: [0.1, JANELA, -2.58, 0, 0.62] }, trem: { em: 'janela', p: [0.56, JANELA, -2.6, 1.25, 0.95] }, xilofone: { em: 'janela', p: [1.02, JANELA, -2.6, 0, 0.5] },
  urso: { em: 'cama', p: [1.24, 1, -0.28, -0.35, 0.95] },
  cavalo: { em: 'chao', p: [-1.2, 0, -0.62, 0.5, 1.1] }, casa: { em: 'chao', p: [-1.2, 0, -0.62, 0.45, 1.05] }, piano: { em: 'chao', p: [-1.2, 0, -0.62, 0.5, 1.1] },
  bola: { em: 'chao', p: [-1.22, 0, 1.5, 0, 0.9] }, foguete: { em: 'dir', p: [1.24, 0, 1.4, 0, 0.92] }, bambole: { em: 'dir', p: [1.18, 0, 1.4, 0, 0.85] }, pipa: { em: 'ceu', p: [0, 0, 0, 0, 0.8] },
};

export class Brinquedoteca {
  /** Com o que ela está brincando agora. */
  com: Brinquedo | null = null;
  /** A bandeja mostra os brinquedos. */
  aberta = false;
  private p: Passageiro | null = null;
  private palco: Palco | null = null;
  private mostra: { id: string; g: THREE.Group; caixa: THREE.Box3; o?: THREE.Group }[] = [];
  private fio: THREE.Group | null = null;
  private quer = '';
  private t = 0;
  constructor(private m: MesaBrinca) {}

  /** Chegou num cômodo: guarda a brincadeira que ficou no meio e arruma os brinquedos. */
  chega(l: Lugar): void {
    this.larga();
    this.aberta = false;
    if (BRINQUEDOS.find((b) => b.id === this.quer)?.onde !== l) this.quer = '';
    const f = retratosBrinquedos(this.daqui(l).filter((b) => !this.m.fotos[`br_${b.id}`]));
    if (f.length) this.m.retrata(f);
    this.arruma(l);
  }
  /** Da loja para casa: assim que chegar, brinca com este. */
  leva(id: string): void { const b = BRINQUEDOS.find((x) => x.id === id)!; this.quer = id; this.m.vai(b.onde); }
  private larga(): void {
    if (!this.com) return;
    this.com = null;
    this.p?.livra(); this.p = null;
    const { capi, cena } = this.m;
    if (this.palco) { this.palco.depois = null; cena.remove(this.palco.g); this.palco.g.traverse((x) => (x as THREE.Mesh).geometry?.dispose()); this.palco = null; }
    capi.raiz.position.set(0, 0, 0); capi.raiz.rotation.set(0, 0, 0);
    document.body.classList.remove('brincando');
  }

  /* ---------- à mostra ---------- */
  private daqui(l: Lugar): Brinquedo[] { const { brinquedos } = this.m.e; return BRINQUEDOS.filter((b) => b.onde === l && brinquedos.includes(b.id)); }
  arruma(l: Lugar): void {
    for (const x of this.mostra) { x.g.removeFromParent(); x.g.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); }
    this.mostra = []; this.fio?.removeFromParent(); this.fio = null;
    if (l !== 'quarto' && l !== 'quintal') return;
    const { e } = this.m, casa = this.m.grupo(l), festa = this.m.festa(), ultimo = new Map<string, string>();
    for (const id of e.brinquedos) if (LUGAR[id]) ultimo.set(BRINQUEDOS.find((b) => b.id === id)!.onde + LUGAR[id].em, id);
    for (const b of this.daqui(l)) {
      const { em, p: [x, y, z, ry, s] } = LUGAR[b.id];
      const chao = em === 'chao' || em === 'dir';
      if (chao && (festa || ultimo.get(l + em) !== b.id)) continue;
      const g = b.id === 'bambole' ? monta((o) => o.em(0, 0.03, 0, () => bambole(o), 0, 1, Math.PI / 2)) : b.id === 'trem' ? monta((o) => { trem(o, 0); o.em(0, 0, -0.42, () => trem(o, 1)); }) : monta(b.faz);
      g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s);
      if (b.id === 'xilofone') g.rotation.x = 0.12;
      if (em === 'cama') { const r = new THREE.Raycaster(V(x, 4, z), V(0, -1, 0)); casa.updateWorldMatrix(true, true); const cama = casa.children.find((c) => c.children[0]?.name === 'bedsingle'); g.position.y = (cama && r.intersectObject(cama, true)[0]?.point.y) || 0.9; }
      casa.add(g);
      if (em === 'ceu') { this.fio = linha(); casa.add(this.fio); }
      this.mostra.push({ id: b.id, g, caixa: new THREE.Box3() });
    }
    this.mede();
  }
  private mede(): void { for (const x of this.mostra) { x.g.updateWorldMatrix(true, true); x.caixa.setFromObject(x.g).expandByScalar(0.08); } }
  /** Tocou num brinquedo que está à mostra. */
  toca(raio: THREE.Raycaster): boolean {
    if (!this.mostra.length || this.com || !this.m.livre()) return false;
    const p = V(), x = this.mostra.filter((q) => q.g.visible && raio.ray.intersectBox(q.caixa, p)).sort((a, b) => a.caixa.distanceToPoint(raio.ray.origin) - b.caixa.distanceToPoint(raio.ray.origin))[0];
    if (!x) return false;
    this.m.som.toque();
    this.pede(x.id);
    return true;
  }

  /* ---------- botões ---------- */
  /** O botão que entra junto com os outros do cômodo (só quando ela já tem brinquedo dali). */
  botao(l: Lugar): string { const b = this.daqui(l); if (!b.length) return ''; const u = this.m.e.brinquedos.filter((id) => b.some((x) => x.id === id)).at(-1); return `<button class="item grande" id="b-brincar"><img src="${this.m.fotos[`br_${u}`]}" alt="" draggable="false"><span>Brincar</span></button>`; }
  /** O "Brincar" do quarto: mostra os brinquedos dela em fila; sem nenhum, quem chama abre a caixa de joguinhos. */
  abre(l: Lugar): boolean { if (!this.daqui(l).length) return false; this.aberta = true; this.m.bandeja(); return true; }
  liga(): void {
    const b = document.querySelector<HTMLElement>('#b-brincar');
    if (b) b.onclick = () => { this.m.som.toque(); const q = this.daqui(this.m.onde()); if (q.length === 1) this.pede(q[0].id); else { this.aberta = true; this.m.bandeja(); } };
  }
  botoes(l: Lugar): boolean {
    if (!this.aberta || (l !== 'quarto' && l !== 'quintal')) return false;
    const b = document.querySelector<HTMLElement>('#bandeja')!, { fotos, som } = this.m;
    b.innerHTML = `<div class="brinquedos"><button class="redondo" id="b-guarda" aria-label="Voltar">${I.volta}</button>${l === 'quarto' ? '<button class="brinq" id="b-joguinhos" aria-label="Joguinhos"><img src="./brinquedos/caixa.webp" alt="" draggable="false"></button>' : ''}${this.daqui(l).map((x) => `<button class="brinq" data-br="${x.id}" aria-label="${x.nome}"><img src="${fotos[`br_${x.id}`]}" alt="" draggable="false"></button>`).join('')}</div>`;
    b.querySelector<HTMLElement>('#b-guarda')!.onclick = () => { som.toque(); this.aberta = false; this.m.bandeja(); };
    const j = b.querySelector<HTMLElement>('#b-joguinhos');
    if (j) j.onclick = () => { som.toque(); this.m.joguinhos(); };
    b.querySelectorAll<HTMLElement>('[data-br]').forEach((x) => { x.onclick = () => { som.toque(); this.pede(x.dataset.br!); }; });
    return true;
  }
  /** Botão voltar do aparelho: para a brincadeira, ou fecha os brinquedos. */
  sair(): boolean {
    if (this.com) { const l = this.m.onde(); this.m.vai(l); return true; }
    if (!this.aberta) return false;
    this.aberta = false;
    this.m.bandeja();
    return true;
  }

  /* ---------- brincar ---------- */
  private pede(id: string): void { this.m.descansada(() => void this.brinca(id)); }
  async brinca(id: string): Promise<void> {
    const { m } = this, b = BRINQUEDOS.find((x) => x.id === id);
    if (!b || this.com || !m.livre() || m.onde() !== b.onde) return;
    const { capi, e, cam } = m;
    this.com = b;
    m.ocupa(true);
    document.body.classList.add('brincando');
    const p = (this.p = new Passageiro(capi)), g = new THREE.Group(), s = p.tam;
    m.cena.add(g);
    const meu = this.mostra.find((x) => x.id === id);
    if (meu) { meu.g.visible = false; if (id === 'pipa' && this.fio) this.fio.visible = false; }
    const palco: Palco = (this.palco = {
      g, p, capi, som: m.som, cam, s, k: 0.42 + 0.55 * s, chao: this.piso(b.onde, 0.95 * s), faz: m.faz, solta: m.solta, coracoes: m.coracoes, depois: null,
      foco: (alto, largo, y) => { const cabe = Math.max(alto * s, (largo * s) / cam.aspect), d = cabe / 2 / TAN, meio = y * s - (cabe - alto * s) * 0.05; m.olha(V(0, meio + 0.42 * s, d + 0.35 * s), V(0, meio, 0.15 * s), 0.6); },
    });
    // o último usado passa para o fim da lista: é ele que fica no chão
    e.brinquedos = [...e.brinquedos.filter((x) => x !== id), id];
    await b.brinca(palco);
    if (this.palco !== palco) return;
    this.larga();
    m.ocupa(false);
    if (b.onde === 'quarto') viu(e, `brinquedo_${id}`); else viu(e, 'jogou');
    m.ganha('alegria', 8);
    if (m.umaVez('brinquedo')) m.premio(5, 3); else m.premio(1);
    capi.agir('comemora'); m.som.cuic();
    if (Math.random() < 0.5) void m.fala('brinquedo3');
    this.arruma(m.onde());
    m.pinta(); m.salva(); m.bandeja();
    m.enquadra(0.7);
  }
  /** O chão na frente dela: o tapete do quarto é um pouco mais alto. */
  private piso(l: Lugar, z: number): number {
    const r = new THREE.Raycaster(V(0, 0.3, z), V(0, -1, 0), 0, 0.4), g = this.m.grupo(l);
    g.updateWorldMatrix(true, true);
    return Math.max(0, r.intersectObject(g, true)[0]?.point.y ?? 0);
  }
  /** Depois de `atualizar`. */
  passo(dt: number): void {
    this.t += dt;
    if (this.quer && this.m.livre() && !this.com) { const id = this.quer; if (this.m.onde() === BRINQUEDOS.find((x) => x.id === id)!.onde) { this.quer = ''; void this.brinca(id); } }
    if (this.p) { this.p.aplica(dt); this.palco?.depois?.(dt); }
    // a pipa fica no alto do quintal, balançando no vento
    const k = this.mostra.find((x) => x.id === 'pipa');
    if (k?.g.visible && this.fio) {
      const alvo = naTela(this.m.cam, 0.62, 0.52, -2.4);
      k.g.position.set(alvo.x + Math.sin(this.t * 0.9) * 0.16, alvo.y - 0.75 + Math.sin(this.t * 1.7) * 0.07, -2.4); k.g.rotation.z = Math.sin(this.t * 0.9 + 0.7) * 0.14;
      k.caixa.setFromObject(k.g);
      estica(this.fio, V(2.3, 0.4, -2.5), k.g.localToWorld(V(0, 0.95, 0)));
    }
  }
}
export type { Casa };
