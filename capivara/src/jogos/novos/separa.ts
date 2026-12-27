/** Cada coisa no seu cesto: a criança leva o que aparece para o cesto do grupo certo. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mesinha, mistura, um, v3 } from './base';
import { DOCES, FRUTAS, HORTA, coisa, usaveis } from './objetos';

/** Os grupos: a figura que fica no cesto e tudo que cabe nele. */
const GRUPOS: Record<string, { cara: string; tem: string[]; cor: number }> = {
  fruta: { cara: 'maca', tem: FRUTAS, cor: 0xe0604f }, horta: { cara: 'cenoura', tem: HORTA, cor: 0x67ad4c }, doce: { cara: 'bolinho', tem: DOCES, cor: 0xee8fb4 },
  brinquedo: { cara: 'urso', tem: ['bola', 'carrinho', 'urso', 'piao', 'dado', 'cata'], cor: 0x5a94d6 }, roupa: { cara: 'chapeu', tem: ['chapeu', 'sapato', 'oculos', 'coroa'], cor: 0x9b72cf },
  bicho: { cara: 'borboleta', tem: ['borboleta', 'joaninha', 'passarinho', 'caracol', 'peixinho'], cor: 0xf0ad3a }, ceu: { cara: 'sol', tem: ['sol', 'lua', 'estrela', 'nuvem'], cor: 0x6cc0e6 },
  cozinha: { cara: 'panela', tem: ['panela', 'xicara', 'colher'], cor: 0xd9843f }, musica: { cara: 'tambor', tem: ['tambor', 'violao', 'harpa', 'sino'], cor: 0x4fae9a }, viagem: { cara: 'barco', tem: ['barco', 'aviao', 'foguete', 'arca'], cor: 0x8a9ba8 },
};
const PARES: string[][][] = [
  [['fruta', 'brinquedo'], ['bicho', 'roupa'], ['ceu', 'fruta'], ['brinquedo', 'doce'], ['bicho', 'fruta'], ['roupa', 'brinquedo'], ['musica', 'fruta'], ['ceu', 'bicho'], ['fruta', 'brinquedo', 'bicho'], ['ceu', 'roupa', 'fruta'], ['musica', 'bicho', 'doce'], ['viagem', 'fruta', 'roupa']],
  [['fruta', 'horta', 'doce'], ['cozinha', 'roupa', 'brinquedo'], ['musica', 'viagem', 'bicho'], ['fruta', 'doce', 'cozinha'], ['ceu', 'bicho', 'viagem'], ['horta', 'fruta', 'brinquedo'], ['musica', 'cozinha', 'roupa'], ['viagem', 'brinquedo', 'ceu'], ['fruta', 'horta', 'cozinha'], ['bicho', 'ceu', 'doce'], ['musica', 'brinquedo', 'viagem'], ['roupa', 'horta', 'fruta']],
  [['fruta', 'horta', 'doce', 'cozinha'], ['musica', 'viagem', 'brinquedo', 'roupa'], ['bicho', 'ceu', 'fruta', 'horta'], ['cozinha', 'musica', 'doce', 'viagem'], ['brinquedo', 'viagem', 'ceu', 'bicho'], ['fruta', 'doce', 'horta', 'roupa'], ['musica', 'cozinha', 'brinquedo', 'ceu'], ['viagem', 'bicho', 'roupa', 'fruta'], ['horta', 'fruta', 'doce', 'cozinha'], ['ceu', 'viagem', 'bicho', 'musica'], ['brinquedo', 'musica', 'roupa', 'cozinha'], ['fruta', 'horta', 'doce', 'bicho']],
];
function cesto(cor: number, r: number): THREE.Group {
  const o = new Obra();
  o.cor(0xcf9f5f, 1, 'palha').torno([[0, 0], [0.74, 0], [0.92, 0.72], [1, 0.76], [0.98, 0.84], [0.86, 0.82], [0.7, 0.08], [0, 0.08]], 0, 0, 0, 30);
  o.cor(cor, 0.85, 'pano').torno([[0.86, 0.5], [0.95, 0.74], [1.05, 0.78], [1.04, 0.88], [0.92, 0.88], [0.84, 0.7]], 0, 0, 0, 30);
  o.cor(0xfff3d8, 0.9).tubo(0.5, 0.5, 0.06, 0, 0.36, 0.84, 1.32, 0, 0, 30);
  o.cor(cor, 0.7).aro(0.5, 0.055, 0, 0.375, 0.9, -0.25);
  const g = o.fecha();
  g.scale.setScalar(r);
  return g;
}

class Separa extends Rodada {
  private readonly cestos: { id: string; o: THREE.Group; x: number; n: number }[] = [];
  private agora: { id: string; grupo: string; o: THREE.Group } | null = null;
  private readonly casa = v3(0, 0.66, -0.35);
  private pega = false;
  private saco: { id: string; grupo: string }[] = [];
  private readonly r: number;
  constructor(p: Palco) {
    super(p, [-0.1, -1.6, 0], [[VIZINHOS[(p.fase + 3) % 4], 1.35, -1.75, -0.4, 0.74]], 0.98);
    const { nivel: n, fase: f } = p;
    this.total = [8, 12, 16][n] + f;
    p.meta(0, this.total);
    this.obra((o) => mesinha(o, 0.6, 0.78, 0.6), 0, 0, -0.35);
    const ids = mistura(PARES[n][f]);
    const passo = 3.2 / ids.length;
    this.r = Math.min(0.56, passo * 0.46);
    ids.forEach((id, i) => {
      const x = (i - (ids.length - 1) / 2) * passo;
      const o = this.poe(cesto(GRUPOS[id].cor, this.r), x, 0, 1.0);
      const c = coisa(GRUPOS[id].cara, 0.66);
      c.position.set(0, 0.1, 0.98); c.rotation.x = -0.25; c.scale.z = 0.6;
      o.add(c);
      this.cestos.push({ id, o, x, n: 0 });
    });
    p.fala('j_separa');
    this.preso = 0.5;
    this.nova(0.5);
  }
  vista() { return { alvo: v3(0, 0.62, -0.1), l: 3.5, a: 4.4, de: v3(0, 0.72, 1) }; }
  private nova(espera = 0): void {
    if (!this.saco.length) this.saco = mistura(this.cestos.flatMap((c) => mistura(usaveis(GRUPOS[c.id].tem)).slice(0, 4).map((id) => ({ id, grupo: c.id }))));
    const q = this.saco.pop()!;
    const o = this.poe(coisa(q.id, 0.72), this.casa.x, this.casa.y - 0.06, this.casa.z);
    this.cresce(o, espera, 0.36);
    this.agora = { ...q, o };
    if (!espera) this.m.som.fx(um(['pop1', 'pop2']), 0.22, 1.1);
  }
  private boca(x: number): THREE.Vector3 { return v3(x, this.r * 0.95, 1.0); }
  protected toca = (tipo: string, d: Dedo): void => {
    const a = this.agora;
    if (!a) return;
    if (tipo === 'desce') { const [x, y] = this.p.tela(v3(0, 0.95, -0.35)); this.pega = Math.hypot(x - d.x, y - d.y) < 110; if (this.pega) this.m.som.fx('mole1', 0.2, 1.6); }
    if (!this.pega) {
      // tocar direto no cesto também vale
      if (tipo === 'desce') { const c = this.perto(d, this.cestos, (q) => v3(q.x, this.r * 0.6, 1.1), 62); if (c) this.solta(c); }
      return;
    }
    if (tipo !== 'sobe') { const c = this.junto(d, v3(0, 1.05, 0.2)); a.o.position.set(c.x, c.y - 0.3, c.z); return; }
    this.pega = false;
    const c = this.perto(d, this.cestos, (q) => v3(q.x, this.r * 0.6, 1.1), 84);
    if (c) this.solta(c); else this.leva(a.o, this.casa.clone().setY(0.6), 0.3, 0.1);
  };
  private solta(c: { id: string; o: THREE.Group; x: number; n: number }): void {
    const a = this.agora!;
    if (c.id !== a.grupo) { this.errou(c.o); this.preso = 0.4; this.leva(a.o, this.casa.clone().setY(0.6), 0.36, 0.3); return; }
    this.agora = null;
    this.preso = 0.42;
    this.leva(a.o, this.boca(c.x), 0.3, 0.42, () => {
      this.m.som.fx('cesta', 0.45, 1.1);
      const i = c.n++;
      this.pula(c.o, 0.09, 0.36);
      // as primeiras ficam aparecendo na boca do cesto
      if (i < 5) { c.o.attach(a.o); a.o.position.set(Math.cos(i * 2.4) * 0.38, 0.52 + i * 0.03, Math.sin(i * 2.4) * 0.34); a.o.rotation.set(0.35 * Math.sin(i * 2), i, 0.35); a.o.scale.setScalar(0.95); } else this.some(a.o, 0, 0.12);
    });
    this.anima(0.3, (k) => { a.o.scale.setScalar(1 - 0.34 * k); a.o.rotation.y = k * 1.2; });
    this.acertou(this.boca(c.x).add(v3(0, 0.35, 0)));
    if (!this.acabando) this.depois(0.3, () => this.nova());
  }
  protected roda(): void { if (this.agora && !this.pega) this.agora.o.rotation.y = Math.sin(this.t * 1.6) * 0.3; this.p.olhar.set(this.pega && this.agora ? THREE.MathUtils.clamp(this.agora.o.position.x * 0.5, -0.7, 0.7) : 0, -0.45); }
  gesto() { const a = this.agora; const c = a && this.cestos.find((q) => q.id === a.grupo); return a && c ? { de: v3(0, 0.95, -0.35), ate: this.boca(c.x) } : null; }
}
export const separa: Jogo = { id: 'separa', tipo: 'pensar', abre: 1, nome: 'Cada coisa no seu cesto', foco: 40, icone: 'j_separa', cria: (p) => new Separa(p), objeto: () => { const g = new THREE.Group(); g.add(cesto(0x5a94d6, 0.56)); const a = coisa('maca', 0.5), b = coisa('bola', 0.46); a.position.set(-0.2, 0.36, 0.06); b.position.set(0.22, 0.36, 0); g.add(a, b); return g; } };
