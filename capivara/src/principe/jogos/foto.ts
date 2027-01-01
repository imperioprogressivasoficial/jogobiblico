/** Foto do Príncipe: ele vai trocando de pose na frente do pano, e a criança aperta a máquina na hora da pose do cartão. As fotos boas ficam penduradas no varal. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { etiqueta, inteiro, macio, mistura, placa, sorteio, v3 } from '../../jogos/novos/base';
import type { Palco } from '../../jogos/nucleo';
import type { Gesto, Jeito } from '../lulu';
import { RodadaDele, jogoDele } from './base';

interface Posa { id: string; nome: string; j: Jeito; ang: number; g?: Gesto; cor: number }
/** As quatro primeiras são bem diferentes umas das outras; as últimas se parecem com alguma, e é preciso olhar direito. */
const POSES: Posa[] = [
  { id: 'senta', nome: 'Sentado', j: 'senta', ang: 0, cor: 0xffe3dd },
  { id: 'deita', nome: 'Deitado', j: 'deita', ang: -0.8, cor: 0xd9ebfa },
  { id: 'pata', nome: 'Patinha', j: 'senta', ang: -1.05, g: 'patinha', cor: 0xdff3da },
  { id: 'costas', nome: 'De costas', j: 'senta', ang: Math.PI, cor: 0xfff1cd },
  { id: 'uiva', nome: 'Uivando', j: 'senta', ang: -1.0, g: 'uiva', cor: 0xe6defa },
  { id: 'lado', nome: 'De lado', j: 'pe', ang: 1.45, cor: 0xfde4c8 },
  { id: 'cheira', nome: 'Cheirando', j: 'pe', ang: 1.45, g: 'cheira', cor: 0xd6f1ee },
  { id: 'reverencia', nome: 'Reverência', j: 'pe', ang: 1.05, g: 'reverencia', cor: 0xfbdcea },
  { id: 'inclina', nome: 'Torto', j: 'senta', ang: 0, g: 'inclina', cor: 0xe9f0cc }];
const MAX = 9, MX = 0.72, MZ = 2.15;

/** A máquina vista de trás, no tripé: visor, botão vermelho e uma alcinha. */
function maquina(): THREE.Group {
  const o = new Obra();
  for (const a of [0.5, 2.6, 4.7]) o.cor(0xa8703c, 0.8, 'madeira').barra([0, 0.5, 0], [Math.cos(a) * 0.26, 0.26, Math.sin(a) * 0.26], 0.028, 0.034);
  o.cor(0xfff3d8, 0.6).tubo(0.07, 0.09, 0.08, 0, 0.47, 0);
  o.cor(0x5b9bd8, 0.45).cubo(1.06, 0.7, 0.3, 0, 0.55, 0, 0, 0, 0, 0.1).cor(0xfff3d8, 0.55).cubo(1.08, 0.12, 0.31, 0, 1.06, 0, 0, 0, 0, 0.05).cubo(0.34, 0.14, 0.24, -0.22, 1.2, 0, 0, 0, 0, 0.05);
  o.cor(0x33506e, 0.35).cubo(0.74, 0.44, 0.03, -0.06, 0.6, 0.15, 0, 0, 0, 0.03).cor(0xbfe3f6, 0.2).cubo(0.66, 0.36, 0.02, -0.06, 0.64, 0.165, 0, 0, 0, 0.02);
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) o.cor(0xffffff, 0.4).cubo(0.1, 0.02, 0.01, -0.06 + x * 0.22, 0.81 + y * 0.12, 0.177, 0, 0, 0, 0.004).cubo(0.02, 0.08, 0.01, -0.06 + x * 0.26, 0.78 + y * 0.095, 0.177, 0, 0, 0, 0.004);
  o.cor(0xf4c440, 0.5).tubo(0.05, 0.05, 0.03, 0.43, 0.72, 0.15, Math.PI / 2).tubo(0.05, 0.05, 0.03, 0.43, 0.9, 0.15, Math.PI / 2);
  return o.fecha();
}
interface Ja { o: Posa; pronta: boolean; ate: number }

class Foto extends RodadaDele {
  private readonly cartao: THREE.Group; private readonly mostra: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; private readonly nome: ReturnType<typeof etiqueta>;
  private readonly cam: THREE.Group; private readonly botao: THREE.Group;
  private readonly mira: THREE.Group; private readonly clarao: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly imagens = new Map<string, THREE.Texture>();
  private readonly sobra: { dispose(): void }[] = [];
  private readonly usa: Posa[]; private alvo!: Posa; private ja: Ja | null = null; private faltam = 0; private lugar = 0; private vistas = 0; private certas = 0; private clique = 0; private errei = false;
  private readonly papel = new THREE.PlaneGeometry(0.34, 0.42); private readonly retrato = new THREE.PlaneGeometry(0.29, 0.29); private readonly branco = new THREE.MeshBasicMaterial({ color: 0xfffdf6, toneMapped: false, side: THREE.DoubleSide });
  constructor(p: Palco) {
    const { nivel: n, fase: f } = p;
    super(p, [-1.28, -0.95, 0.5], [0.42, -0.5, 0], 0.84, [], 0.84);
    this.total = Math.min(MAX, [4, 5, 6][n] + Math.floor(f / 5));
    this.tolera = [[1, 3], [1, 4], [2, 5]][n] as [number, number];
    this.usa = POSES.slice(0, [f < 4 ? 4 : 6, f < 4 ? 7 : 8, 9][n]);
    this.sobra.push(this.papel, this.retrato, this.branco);
    p.meta(0, this.total);
    // o pano do estúdio, o tapete redondo e o varal das fotos
    this.obra((o) => {
      o.cor(0xa8703c, 0.8, 'madeira'); for (const x of [-1.72, 1.72]) o.tubo(0.045, 0.055, 2.95, x, 0, -1.42).bola(0.08, x, 2.98, -1.42);
      o.tubo(0.03, 0.03, 3.44, -1.72, 2.12, -1.42, 0, 0, -Math.PI / 2);
      for (let i = 0; i < 9; i++) o.cor(i % 2 ? 0xf6d7c0 : 0xfbe9d6, 0.95, 'pano').cubo(0.37, 2.02, 0.05, -1.48 + i * 0.37, 0.1, -1.42, 0, 0, 0, 0.02);
      o.cor(0x8d6bc9, 0.95, 'pano').tubo(1.28, 1.28, 0.02, 0.3, 0, -0.42, 0, 0, 0, 52).cor(0xf4c440, 0.9, 'pano').aro(1.2, 0.02, 0.3, 0.022, -0.42, Math.PI / 2, 0, 0, Math.PI * 2, 52, 1, 1, 0.5);
      o.cor(0xfff3d8, 0.9).fio([[-1.72, 2.9, -1.42], [-0.85, 2.82, -1.42], [0, 2.79, -1.42], [0.85, 2.82, -1.42], [1.72, 2.9, -1.42]], 0.012);
    });
    this.cartao = this.poe(placa(1.04, 1.3, 0.14), -0.66, 0, 1.95); this.cartao.rotation.x = -0.12;
    this.mostra = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), new THREE.MeshBasicMaterial({ toneMapped: false })); this.mostra.position.set(0, 0.91, 0.088); this.cartao.add(this.mostra);
    this.nome = etiqueta(' ', 0.88, 0.24); this.nome.position.set(0, 0.34, 0.088); this.cartao.add(this.nome);
    this.cam = this.poe(maquina(), MX, -0.26, MZ);
    const b = new Obra(); b.cor(0xe2574b, 0.35).tubo(0.13, 0.14, 0.1, 0, 0, 0, 0, 0, 0, 26).cor(0xf7a89f, 0.3).bola(0.05, -0.04, 0.1, 0.03, 1.3, 0.3, 0.8); this.botao = b.fecha(); this.botao.position.set(0.3, 1.18, 0); this.cam.add(this.botao);
    // os quatro cantinhos do visor em volta dele
    const q = new Obra(); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.cor(0xffffff, 0.5).cubo(0.24, 0.045, 0.02, x * 0.66, y * 0.68 - 0.022, 0, 0, 0, 0, 0.01).cubo(0.045, 0.24, 0.02, x * 0.76, y * 0.59 - 0.12, 0, 0, 0, 0, 0.01);
    this.mira = this.poe(q.fecha(), 0.42, 0.84, 0.3); this.mira.traverse((m) => { m.castShadow = false; });
    this.clarao = this.poe(new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })), 0, 1, 1.9); this.clarao.renderOrder = 90; this.clarao.visible = false;
    for (const x of this.usa) this.imagem(x.id);
    p.fala('j_pr_foto');
    this.pede(); this.preso = 1.2; this.depois(1.2, () => this.proxima());
  }
  vista() { return { alvo: v3(0, 1.48, 0), l: 3.72, a: 5.2, de: v3(0, 0.48, 1) }; }
  private imagem(id: string): THREE.Texture {
    let t = this.imagens.get(id); if (t) return t;
    t = new THREE.TextureLoader().load(`./principe/t_${id}.webp`); t.colorSpace = THREE.SRGBColorSpace; this.imagens.set(id, t); return t;
  }
  /** Troca o cartão: ele vira e mostra a pose pedida. */
  private pede(): void {
    const l = this.usa.filter((q) => q !== this.alvo && q !== this.ja?.o); this.alvo = l[inteiro(0, l.length - 1)]; this.errei = false;
    this.faltam = inteiro(1, [2, 3, 3][this.nivel]);
    const troca = () => { this.mostra.material.map = this.imagem(this.alvo.id); this.mostra.material.needsUpdate = true; this.nome.userData.muda(this.alvo.nome); };
    if (!this.certas) { troca(); return; }
    let foi = false; this.anima(0.5, (k) => { if (k >= 0.5 && !foi) { foi = true; troca(); } this.cartao.rotation.y = k < 0.5 ? macio(k * 2) * 1.5 : -1.5 * (1 - macio(k * 2 - 1)); }, () => { this.cartao.rotation.y = 0; });
  }
  /** A próxima pose da fila. A do cartão sempre aparece depois de algumas, nunca logo duas vezes iguais. */
  private proxima(): void {
    if (this.acabando) return;
    const antes = this.ja?.o; let o = this.alvo;
    if (this.faltam > 0 || antes === o) { const l = mistura(this.usa.filter((q) => q !== antes && q !== this.alvo)); o = l[0]; this.faltam--; } else this.faltam = inteiro(1, 2);
    this.ja = { o, pronta: false, ate: 0 }; this.vistas++;
    // anda um pouquinho para outro lugar do tapete
    const muda = this.nivel === 2 ? this.vistas % 2 === 0 : this.vistas % 3 === 0, faz = () => this.mostraPose(o);
    if (muda) { this.lugar = this.lugar === 0 ? (Math.random() < 0.5 ? -1 : 1) : 0; this.lulu.jeito = 'pe'; this.depois(0.3, () => this.dog.vai(0.42 + this.lugar * [0.22, 0.27, 0.3][this.nivel], -0.5 + sorteio(-0.08, 0.08), 1.25, faz)); } else faz();
  }
  private mostraPose(o: Posa): void {
    const ja = this.ja!, fica = Math.max(0.9, [2.1, 1.5, 1.05][this.nivel] - this.p.fase * 0.02);
    this.jeito = o.j; this.dog.angulo = o.ang; if (o.g) this.faz(o.g);
    this.lulu.boca = o.id === 'senta' ? 'aberta' : 'fechada';
    this.depois(o.j === 'deita' ? 0.55 : 0.42, () => { ja.pronta = true; });
    // se ela tirou a foto, espera o retrato sair antes de mudar
    const sai = () => { if (this.clique > 0) { this.depois(0.15, sai); return; } ja.pronta = false; ja.ate = this.t + 0.22; this.lulu.larga(); this.depois(0.36, () => this.proxima()); };
    this.depois(0.45 + fica, sai);
  }
  protected toca = (tipo: string): void => {
    if (tipo !== 'desce' || this.clique > 0) return;
    this.anima(0.2, (k) => { this.botao.position.y = 1.18 - Math.sin(k * Math.PI) * 0.06; }, () => { this.botao.position.y = 1.18; });
    const ja = this.ja; if (!ja || (!ja.pronta && this.t > ja.ate)) { this.m.som.fx('toc', 0.2, 1.1); return; }
    this.tira(ja.o);
  };
  private tira(o: Posa): void {
    const certa = o === this.alvo, ultima = certa && this.certas + 1 >= this.total;
    this.clique = certa ? 1.5 : 1.0; this.preso = this.clique; this.parada = 0;
    this.m.som.faz('foto');
    this.clarao.visible = true; this.anima(0.34, (k) => { this.clarao.material.opacity = 0.5 * (1 - k); }, () => { this.clarao.visible = false; });
    // o retrato sai da máquina, aparece grande e vai para o varal
    const g = this.poe(new THREE.Group(), MX, 1.05, MZ), im = new THREE.Mesh(this.retrato, new THREE.MeshBasicMaterial({ map: this.imagem(o.id), toneMapped: false })); this.sobra.push(im.material); im.position.set(0, 0.035, 0.004); g.add(new THREE.Mesh(this.papel, this.branco), im);
    const meio = v3(0.05, 1.5, 1.3); this.leva(g, meio, 0.4, 0.15); this.anima(0.4, (k) => g.scale.setScalar(0.3 + macio(k) * 2.1));
    if (!certa) {
      this.errou(this.cartao); this.errei = true; this.faz('inclina');
      this.anima(0.5, (k) => { g.rotation.z = Math.sin(k * 14) * 0.12 * (1 - k); }, undefined, 0.42); this.anima(0.28, (k) => g.scale.setScalar(Math.max(0.001, 2.4 * (1 - k * k))), () => g.removeFromParent(), 0.85); return;
    }
    const i = this.certas++, x = (i - (this.total - 1) / 2) * 0.37, y = 2.79 + 0.037 * x * x;
    this.depois(0.42, () => { this.acertou(v3(0.3, 1.55, 0), this.errei ? 6 : 10 + this.nivel * 2, !ultima); this.late('feliz'); this.pede(); });
    this.leva(g, v3(x, y - 0.17, -1.38), 0.6, 0.35, () => { this.m.som.fx('mole2', 0.25, 1.3); this.anima(0.8, (k) => { g.rotation.z = Math.sin(k * 11) * 0.16 * (1 - k); }); }, 0.95);
    this.anima(0.6, (k) => g.scale.setScalar(2.4 - macio(k) * 1.45), undefined, 0.95);
    if (ultima) this.depois(1.6, () => { this.feito = this.total; this.p.meta(this.total, this.total); this.lulu.larga(); this.jeito = 'pe'; this.dog.angulo = 0; this.lulu.boca = 'auto'; this.faz('pula'); this.m.capi.agir('palmas'); this.vence(0.4); });
  }
  protected roda(dt: number): void {
    this.clique -= dt;
    const e = this.dog.p, k = 1 - Math.exp(-dt * 5), ja = this.ja;
    this.cam.rotation.y += (Math.atan2(MX - e.x, MZ - e.z) * 0.55 - this.cam.rotation.y) * k;
    this.mira.position.x += (e.x - this.mira.position.x) * k;
    // no fácil o visor aperta quando é a hora
    const hora = !!ja?.pronta && ja.o === this.alvo && this.nivel === 0 && this.clique <= 0, s = this.mira.scale.x + ((hora ? 0.9 + Math.sin(this.t * 7) * 0.03 : 1.05) - this.mira.scale.x) * (1 - Math.exp(-dt * 9)); this.mira.scale.setScalar(s);
    this.botao.scale.setScalar(hora ? 1.12 + Math.sin(this.t * 7) * 0.08 : 1);
    this.p.olhar.set(0.45, -0.1); this.lulu.olhar.set(0, 0);
  }
  acaba(): void { super.acaba(); for (const t of this.imagens.values()) t.dispose(); for (const x of this.sobra) x.dispose(); }
  gesto() { return this.clique <= 0 && this.ja?.pronta && this.ja.o === this.alvo ? { de: v3(MX, 0.6, MZ) } : null; }
}
export const fotoDele = jogoDele('foto', 'Foto do Príncipe', 13, (p) => new Foto(p), 62);
