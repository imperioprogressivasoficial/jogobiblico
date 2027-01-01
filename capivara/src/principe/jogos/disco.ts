/** Pega o disco: ela joga o disco, e o toque na hora certa faz o Príncipe pular e pegar no ar. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { macio, sorteio, v3 } from '../../jogos/novos/base';
import type { Palco } from '../../jogos/nucleo';
import { AUGE, RodadaDele, jogoDele, marca } from './base';

const DELA = v3(-1.3, 0, 0.25), DX = 0.5, DZ = 0.35;
function disco(): THREE.Group {
  const o = new Obra();
  o.cor(0xe8615a, 0.4).torno([[0, 0.03], [0.19, 0.035], [0.235, 0.02], [0.25, -0.02], [0.235, -0.035], [0.215, -0.005], [0, 0.012]], 0, 0, 0, 30).cor(0xfff3d8, 0.5).aro(0.13, 0.014, 0, 0.034, 0, Math.PI / 2, 0, 0, Math.PI * 2, 30, 1, 1, 0.5);
  return o.fecha();
}
class Disco extends RodadaDele {
  private readonly peca = this.poe(disco(), 0, -9, 0);
  private readonly luz: THREE.Group;
  /** Tempo de voo até passar por cima dele, e quanto já voou (-1: na mão dela). */
  private passa = 1; private voo = -1; private alto = 1.2; private balanco = 0;
  private pulou = -1; private ocupado = false; /** Quantos discos seguidos passaram: o próximo vem mais devagar e com mais folga. */ private caiu = 0;
  private readonly janela: number;
  constructor(p: Palco) {
    super(p, [DELA.x, DELA.z, 1.25], [DX, DZ, -1.35], 0.66);
    const { nivel: n, fase: f } = p;
    this.total = [5, 7, 9][n] + Math.floor(f / 4);
    this.tolera = [1, 4];
    this.janela = [0.3, 0.2, 0.14][n] - f * 0.003;
    p.meta(0, this.total);
    this.luz = this.poe(marca(0xffc23d, 0.52), DX, 0, DZ);
    p.fala('j_pr_disco');
    this.nova(1.5);
  }
  vista() { return { alvo: v3(0.02, 1.45, 0), l: 3.85, a: 3.9, de: v3(0, 0.28, 1) }; }
  private nova(espera = 0.5): void {
    const { nivel: n, fase: f } = this.p;
    this.voo = -1; this.pulou = -1; this.ocupado = false; this.preso = espera;
    this.passa = Math.max(0.62, [1.35, 1.1, 0.95][n] - f * 0.02) * (n ? sorteio(0.82, 1.25) : 1) * (1 + Math.min(4, this.caiu) * 0.09);
    this.alto = sorteio(1.28, 1.42); this.balanco = n === 2 ? sorteio(0.08, 0.2) * (Math.random() < 0.5 ? -1 : 1) : 0;
    this.dog.angulo = -1.35; this.jeito = 'pe';
    this.peca.scale.setScalar(1); this.peca.rotation.set(0, 0, 0); this.peca.position.copy(this.mao()); this.cresce(this.peca, 0, 0.25);
    this.anima(0.3, (k) => { this.alcance = macio(k) * 0.9; });
    this.depois(espera, () => { this.voo = 0; this.ela.c.agir('forca'); this.m.som.fx('vupt', 0.3, 1.15); this.anima(0.25, (k) => { this.alcance = 0.9 * (1 - k); }); });
  }
  private mao(): THREE.Vector3 { return v3(DELA.x + 0.52, 0.78, DELA.z + 0.22); }
  /** O caminho do disco: sobe da mão dela, passa em cima dele e segue planando. */
  private lugar(t: number): THREE.Vector3 {
    const k = t / this.passa, de = this.mao(), x = de.x + (DX - de.x) * k;
    return v3(x, k < 1 ? de.y + (this.alto - de.y) * Math.sin((k * Math.PI) / 2) : this.alto - (k - 1) ** 2 * 1.1, de.z + (DZ - de.z) * Math.min(1, k) + Math.sin(k * Math.PI) * this.balanco);
  }
  protected toca = (tipo: string): void => {
    if (tipo !== 'desce' || this.ocupado || this.pulou >= 0 || this.voo < 0) return;
    this.pulou = this.voo; this.faz('pula'); this.m.som.fx('mole1', 0.28, 1.4);
    const pega = Math.abs(this.voo + AUGE - this.passa) < this.janela + Math.min(4, this.caiu) * 0.045;
    // no acerto ele vai ao encontro do disco: sobe o que faltar para a boca chegar nele
    const sobe = pega ? 0.42 : 0.24;
    this.anima(0.68, (k) => { this.dog.chao = Math.sin(Math.min(1, Math.max(0, (k - 0.2) / 0.8)) * Math.PI) * sobe; this.dog.p.y = this.dog.chao; }, () => { this.dog.chao = 0; /* pulou cedo demais? dá tempo de pular de novo */ if (!pega) this.pulou = -1; });
    if (pega) { this.ocupado = true; this.anima(AUGE, () => {}, () => this.pegou()); }
  };
  private pegou(): void {
    this.voo = -1; this.caiu = Math.max(0, this.caiu - 2);
    const de = this.peca.position.clone();
    this.anima(0.07, (k) => { this.peca.position.lerpVectors(de, this.boca(), k); }, () => { this.carrega = this.peca; });
    this.peca.rotation.z = 0.2;
    const ultima = this.feito + 1 >= this.total;
    this.acertou(v3(DX, 1.7, DZ), 10, !ultima); this.m.som.fx('mole2', 0.35, 1.3);
    this.depois(0.5, () => { this.dog.vai(DELA.x + 1.3, DELA.z + 0.3, 2.3, () => {
      this.carrega = null; this.leva(this.peca, this.mao(), 0.24, 0.12); this.late('feliz');
      if (ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.jeito = 'senta'; this.vence(0.15); return; }
      this.depois(0.3, () => this.dog.vai(DX, DZ, 2.4, () => this.nova(0.35)));
    }); });
  }
  private passou(): void {
    this.ocupado = true; this.voo = -1; this.caiu++;
    const de = this.peca.position.clone(), fim = v3(1.52, 0.05, DZ - 0.35);
    this.anima(0.45, (k) => { this.peca.position.lerpVectors(de, fim, k); this.peca.position.y = de.y + (0.05 - de.y) * k * k; }, () => this.m.som.fx('pano1', 0.3, 1.1));
    this.errou();
    // ele busca do mesmo jeito: errar também vira brincadeira
    this.depois(0.35, () => this.dog.vai(1.16, DZ - 0.2, 2.4, () => { this.viraPara(fim.x, fim.z); this.focinho(); this.depois(0.35, () => { this.carrega = this.peca; this.dog.vai(DELA.x + 1.3, DELA.z + 0.3, 2.6, () => { this.carrega = null; this.leva(this.peca, this.mao(), 0.24, 0.12); this.depois(0.25, () => this.dog.vai(DX, DZ, 2.4, () => this.nova(0.35))); }); }); }));
  }
  protected roda(dt: number): void {
    if (this.voo >= 0) {
      this.voo += dt; this.peca.position.copy(this.lugar(this.voo)); this.peca.rotation.y += dt * 16; this.peca.rotation.z = Math.sin(this.voo * 9) * 0.07;
      if (!this.ocupado && this.voo > this.passa + 0.34) this.passou();
    }
    // o círculo acende quando é a hora: é a dica do fácil, e vai sumindo nas outras dificuldades
    const falta = this.voo < 0 || this.pulou >= 0 ? 9 : Math.abs(this.voo + AUGE - this.passa), q = Math.max(0, 1 - falta / 0.42), forca = [1, 0.55, 0.2][this.nivel];
    this.luz.children.forEach((c, i) => { (c as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.opacity = (i ? 0.25 : 0.08) + q * forca * (i ? 0.75 : 0.5); });
    this.luz.scale.setScalar(1 + q * 0.14 * forca);
    const a = this.peca.position; this.lulu.olhar.set(THREE.MathUtils.clamp((a.x - this.dog.p.x) * -0.2, -0.3, 0.3), THREE.MathUtils.clamp((a.y - 0.7) * 0.7, -0.4, 0.6));
    this.p.olhar.set(0.5, THREE.MathUtils.clamp((a.y - 1) * 0.4, -0.2, 0.3));
  }
  gesto() { return this.voo >= 0 && this.pulou < 0 && !this.ocupado && Math.abs(this.voo + AUGE - this.passa) < 0.05 ? { de: v3(DX, 0.4, DZ) } : null; }
}
export const discoDele = jogoDele('disco', 'Pega o disco', 3, (p) => new Disco(p), 72);
