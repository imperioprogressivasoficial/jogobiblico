/** Pedacinhos da palavra: a criança fala a palavra e toca nele uma vez para cada sílaba; ele late junto. Depois os cartões viram e mostram os pedacinhos. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { escrito, etiqueta, macio, mistura, mola, placa, v3 } from '../../jogos/novos/base';
import { coisa } from '../../jogos/novos/objetos';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { late } from '../late';
import { RodadaDele, jogoDele } from './base';

/** figura=PE-DA-ÇOS, com os mesmos nomes dos outros joguinhos de letras. */
const LISTA = 'sol=SOL flor=FLOR bola=BO-LA casinha=CA-SA dado=DA-DO lua=LU-A sino=SI-NO urso=UR-SO balde=BAL-DE barco=BAR-CO livro=LI-VRO peixinho=PEI-XE chave=CHA-VE tambor=TAM-BOR vela=VE-LA maca=MA-ÇÃ uva=U-VA pera=PE-RA milho=MI-LHO nuvem=NU-VEM gota=GO-TA folha=FO-LHA concha=CON-CHA chapeu=CHA-PÉU colher=CO-LHER piao=PI-ÃO queijo=QUEI-JO bolo=BO-LO coroa=CO-RO-A foguete=FO-GUE-TE aviao=A-VI-ÃO estrela=ES-TRE-LA violao=VI-O-LÃO xicara=XÍ-CA-RA oculos=Ó-CU-LOS banana=BA-NA-NA laranja=LA-RAN-JA cenoura=CE-NOU-RA sapato=SA-PA-TO panela=PA-NE-LA escova=ES-CO-VA lampada=LÂM-PA-DA caracol=CA-RA-COL presente=PRE-SEN-TE morango=MO-RAN-GO rosquinha=ROS-QUI-NHA passarinho=PÁS-SA-RO coracao=CO-RA-ÇÃO joaninha=JO-A-NI-NHA borboleta=BOR-BO-LE-TA abacate=A-BA-CA-TE cogumelo=CO-GU-ME-LO sabonete=SA-BO-NE-TE';
interface Palavra { id: string; s: string[] }
const PALAVRAS: Palavra[] = LISTA.split(' ').map((q) => { const [id, t] = q.split('='); return { id, s: t.split('-') }; });
const MAX = 5, CZ = 1.62, CORES = [0xe8746a, 0xf4b93a, 0x6dbb62, 0x5b9bd8, 0x8d6bc9];
interface Cartao { g: THREE.Group; letra: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; x: number; on: boolean }

class Silabas extends RodadaDele {
  private readonly quadro: THREE.Group; private readonly letra: ReturnType<typeof etiqueta>;
  private readonly cartoes: Cartao[] = [];
  private sacola: Palavra[] = []; private agora!: Palavra; private figura: THREE.Object3D | null = null;
  private toques = 0; private calado = 0; private ouve = false; private errei = false; private trava = 0;
  /** Errou duas vezes a mesma palavra: o jogo espera mais e confere na hora certa, e ela não empaca. */
  private vezes = 0;
  constructor(p: Palco) {
    const { nivel: n, fase: f } = p;
    super(p, [-1.18, -0.55, 0.5], [0.42, 0.28, -0.1], 0.66, [], 0.84);
    this.total = [4, 5, 6][n] + Math.floor(f / 5);
    this.tolera = [1, 3]; this.jeito = 'senta';
    p.meta(0, this.total);
    this.quadro = this.poe(placa(2.15, 1.34, 1.02), 0.42, 0, -1.25);
    this.letra = etiqueta(' ', 1.9, 0.42); this.letra.position.set(0, 1.3, 0.085); this.quadro.add(this.letra);
    for (let i = 0; i < MAX; i++) {
      const o = new Obra(); o.cor(CORES[i], 0.6).cubo(0.68, 0.5, 0.08, 0, 0, 0, 0, 0, 0, 0.035).cor(0xfff3d8, 0.85).cubo(0.6, 0.42, 0.02, 0, 0.04, 0.036, 0, 0, 0, 0.008);
      const g = this.poe(o.fecha(), 0, 0, CZ), letra = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.38), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
      letra.position.set(0, 0.25, 0.05); letra.visible = false; g.add(letra); g.visible = false; g.rotation.x = -0.22; this.cartoes.push({ g, letra, x: 0, on: false });
    }
    p.fala('j_pr_silabas');
    this.nova(1.2);
  }
  vista() { return { alvo: v3(0, 1.42, -0.1), l: 3.55, a: 3.9, de: v3(0, 0.3, 1) }; }
  private nova(espera = 0.5): void {
    const { nivel: n, fase: f } = this.p;
    if (!this.sacola.length) { const [de, ate] = [[1, f > 5 ? 3 : 2], [2, 3], [1, 4]][n]; this.sacola = mistura(PALAVRAS.filter((q) => q.s.length >= de && q.s.length <= ate)); }
    // não pede duas vezes seguidas a mesma quantidade, para não virar chute
    const i = this.agora ? this.sacola.findIndex((q) => q.s.length !== this.agora.s.length) : 0;
    this.agora = this.sacola.splice(Math.max(0, i), 1)[0]; this.errei = false; this.vezes = 0;
    if (this.figura) this.some(this.figura);
    const o = (this.figura = this.poe(coisa(this.agora.id, 0.66), 0.42, 1.62, -1.02)); this.cresce(o, 0.15);
    this.escreve(); this.ouvindo(espera);
  }
  /** No fácil a palavra já vem com tracinhos nas primeiras fases; no difícil só a figura. */
  private escreve(): void { const { nivel: n, fase: f } = this.p, s = this.agora.s; this.letra.userData.muda(n === 2 && !this.errei ? ' ' : s.join((n === 0 && f < 3) || this.errei ? ' - ' : '')); }
  private ouvindo(espera: number): void { this.toques = 0; this.calado = 0; this.preso = espera; this.depois(espera, () => { this.ouve = true; }); }
  private arruma(n: number): void { this.cartoes.forEach((c, i) => { c.x = (i - (n - 1) / 2) * 0.72; }); }
  private poeCartao(i: number, t = ''): void {
    const c = this.cartoes[i]; c.on = true; c.letra.visible = !!t; if (t) c.letra.material.map = escrito(t, '#4a2a18', '', 390, 256), c.letra.material.needsUpdate = true;
    c.g.visible = true; c.g.position.x = c.x; c.g.rotation.y = 0; this.anima(0.32, (k) => c.g.scale.setScalar(Math.max(0.001, mola(k))));
  }
  private limpa(atraso = 0): void { for (const c of this.cartoes) if (c.on) { c.on = false; this.anima(0.25, (k) => c.g.scale.setScalar(Math.max(0.001, 1 - k)), () => { c.g.visible = false; }, atraso); } }
  private late1(): void { const { t } = late(this.m.som, this.lulu, 'um', 0.9, true); this.p.letreiro(t, this.cabeca(), '#fff3d8'); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce' || !this.ouve || this.trava > 0) return;
    const e = this.dog.p; if (!this.perto(d, [e], (q) => q.clone().setY(0.5), 96)) return;
    this.trava = 0.13; this.late1();
    if (this.toques < MAX) { this.toques++; this.arruma(this.toques); this.poeCartao(this.toques - 1); this.m.som.sino([523, 587, 659, 698, 784][this.toques - 1]); }
    this.calado = this.vezes > 1 && this.toques === this.agora.s.length ? 9 : 0; this.parada = 0;
  };
  /** Ela parou de tocar: confere e vira os cartões. */
  private confere(): void {
    this.ouve = false; this.preso = 99; const s = this.agora.s, certo = this.toques === s.length, ultima = this.feito + 1 >= this.total;
    if (certo) {
      s.forEach((t, i) => this.depois(0.1 + i * 0.34, () => this.vira(i, t)));
      this.depois(0.3 + s.length * 0.34, () => { this.letra.userData.muda(s.join('')); this.acertou(v3(0.42, 1.5, 0.3), this.errei ? 6 : 10 + s.length, !ultima); this.faz('pula'); this.late('feliz', false); });
      this.depois(1.75 + s.length * 0.34, () => { if (ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.vence(0.1); return; } this.limpa(); this.nova(); });
      return;
    }
    // errou: os cartões saem, ele late os pedacinhos certos, e a criança tenta a mesma palavra de novo
    for (let i = 0; i < this.toques; i++) this.treme(this.cartoes[i].g);
    this.errou(); this.errei = true; this.vezes++; this.faz('inclina'); this.limpa(0.45);
    this.depois(1.0, () => { this.escreve(); this.arruma(s.length); });
    s.forEach((t, i) => this.depois(1.15 + i * 0.55, () => { this.poeCartao(i, t); this.late1(); }));
    this.depois(1.95 + s.length * 0.55, () => { this.limpa(); this.ouvindo(0.45); });
  }
  private vira(i: number, t: string): void {
    const c = this.cartoes[i]; this.m.som.fx('papel', 0.25, 1.1 + i * 0.12);
    this.anima(0.32, (k) => { c.g.rotation.y = k < 0.5 ? macio(k * 2) * 1.5 : -1.5 * (1 - macio(k * 2 - 1)); if (k >= 0.5 && !c.letra.visible) { c.letra.material.map = escrito(t, '#4a2a18', '', 390, 256); c.letra.material.needsUpdate = true; c.letra.visible = true; } });
  }
  protected roda(dt: number): void {
    this.trava -= dt;
    for (const c of this.cartoes) if (c.on && !c.letra.visible) c.g.position.x += (c.x - c.g.position.x) * (1 - Math.exp(-dt * 14));
    if (this.ouve && this.toques && (this.calado += dt) > [1.5, 1.25, 1.05][this.nivel] * (this.vezes > 1 ? 3 : 1)) this.confere();
    if (this.figura) this.figura.rotation.y = Math.sin(this.t * 1.3) * 0.28;
    this.p.olhar.set(0.4, 0); this.lulu.olhar.set(0, 0.02);
  }
  gesto() { return this.ouve && this.toques < this.agora.s.length ? { de: v3(this.dog.p.x, 0.5, this.dog.p.z) } : null; }
}
export const silabasDele = jogoDele('silabas', 'Pedacinhos da palavra', 11, (p) => new Silabas(p), 60);
