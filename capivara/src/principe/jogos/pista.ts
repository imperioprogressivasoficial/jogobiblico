/** Pista de obstáculos: ele dá voltas correndo. Tocar pula a barra; segurar o dedo faz ele passar abaixado pelo túnel. Se ninguém toca, ele freia na frente e espera: nunca atravessa nada. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { inteiro, sorteio, v3 } from '../../jogos/novos/base';
import type { Palco } from '../../jogos/nucleo';
import { RodadaDele, canteiro, jogoDele } from './base';

/** Raio e meio da roda por onde ele corre, e o comprimento da volta. */
const R = 1.42, CZ = -0.62, VOLTA = Math.PI * 2 * R;
/** Onde ele para antes da barra e do túnel, e onde cai depois do pulo. */
const FREIA = 0.52, BOCA = 0.66, CAI = 0.62, MEIO = 0.3;
type Tipo = 'pula' | 'tunel';
interface Obstaculo { tipo: Tipo; em: number; g: THREE.Group; errou: boolean; passou: boolean; fora: boolean }

/** Cada peça olha para +z, que é para onde ele corre. */
function barra(q: number): THREE.Group {
  const o = new Obra();
  if (q === 2) { // tronco deitado em dois calços
    o.cor(0x9a6a3c, 0.95, 'madeira').tubo(0.085, 0.085, 0.94, -0.47, 0.115, 0, 0, 0, -Math.PI / 2, 14).cor(0xe6c08a, 0.9).tubo(0.066, 0.066, 0.95, -0.475, 0.115, 0, 0, 0, -Math.PI / 2, 14).cor(0x6fae4e, 1).bola(0.05, -0.2, 0.2, 0.02, 1.6, 0.5, 1).bola(0.04, 0.24, 0.2, -0.01, 1.5, 0.5, 1);
    o.cor(0x84592f, 0.95, 'madeira'); for (const x of [-0.34, 0.34]) o.cubo(0.1, 0.07, 0.26, x, 0, 0);
    return o.fecha();
  }
  const [a, b] = q ? [0x5b9bd8, 0xfff3d8] : [0xe8746a, 0xfff3d8];
  for (const x of [-0.47, 0.47]) o.cor(a, 0.6).cubo(0.08, 0.44, 0.08, x, 0, 0, 0, 0, 0, 0.03).cor(0xf4c440, 0.5).bola(0.055, x, 0.47, 0).cor(b, 0.7).cubo(0.13, 0.05, 0.3, x, 0, 0, 0, 0, 0, 0.02);
  for (let i = 0; i < 6; i++) o.cor(i % 2 ? b : a, 0.55).tubo(0.032, 0.032, 0.15, -0.45 + i * 0.15, 0.2, 0, 0, 0, -Math.PI / 2, 12);
  return o.fecha();
}
function tunel(q: number): THREE.Group {
  const o = new Obra(), cores = q ? [0x6dbb62, 0xfff3d8] : [0x8d6bc9, 0xf4c440];
  const arco = (fora: number): THREE.Shape => { const s = new THREE.Shape(), d = 0.35; s.moveTo(-fora, 0); s.lineTo(-fora, 0.33); s.absarc(0, 0.33, fora, Math.PI, 0, true); s.lineTo(fora, 0); s.lineTo(d, 0); s.lineTo(d, 0.33); s.absarc(0, 0.33, d, 0, Math.PI, false); s.lineTo(-d, 0); s.closePath(); return s; };
  for (let i = 0; i < 4; i++) o.cor(cores[i % 2], 0.85, 'pano').forma(arco(0.4), 0.14, 0, 0, -0.225 + i * 0.15, 0, 0, 0, 1, 0.008, 9);
  o.cor(cores[0], 0.7, 'pano'); for (const z of [-0.3, 0.3]) o.forma(arco(0.44), 0.05, 0, 0, z, 0, 0, 0, 1, 0.012, 9);
  return o.fecha();
}
const lugar = (s: number): [number, number, number] => { const a = s / R; return [R * Math.sin(a), CZ + R * Math.cos(a), a + Math.PI / 2]; };

class Pista extends RodadaDele {
  private readonly moldes: Record<Tipo, THREE.Group[]> = { pula: [barra(0), barra(1), barra(2)], tunel: [tunel(0), tunel(1)] };
  private readonly fila: Obstaculo[] = [];
  private readonly vel: number; private readonly vao: number;
  /** Quanto ele já correu, e a velocidade de agora. */
  private s = 0; private v = 0; private segura = false; private abaixa = 0; private pede = 0;
  private pulo: { t: number; de: number; ate: number; dur: number; alto: number } | null = null;
  private iguais = 0; private ultimo: Tipo = 'pula'; private visto = -1;
  constructor(p: Palco) {
    const { nivel: n, fase: f } = p;
    super(p, [-1.2, -2.95, 0.4], [0, CZ + R, Math.PI / 2], 0.5, [], 0.86);
    this.total = [7, 10, 13][n] + Math.floor(f / 3);
    this.tolera = [[1, 3], [1, 4], [2, 5]][n] as [number, number];
    this.vel = [1.45, 1.8, 2.15][n] + f * 0.025; this.vao = VOLTA / [3, 4, 5][n];
    p.meta(0, this.total);
    // a pista de areia com as duas beiradas, e um canteiro no meio
    this.obra((o) => {
      const roda = (a: number, b: number, y: number) => o.geo(new THREE.RingGeometry(a, b, 64), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, CZ));
      o.cor(0xd8b684, 1); roda(R - 0.5, R + 0.5, 0.012); o.cor(0xfff3d8, 0.95); roda(R - 0.54, R - 0.49, 0.016); roda(R + 0.49, R + 0.54, 0.016);
    });
    this.poe(canteiro(0.5), 0, 0, CZ);
    const pistas = [this.vao * 0.75];
    for (let i = 1; i < Math.round(VOLTA / this.vao); i++) pistas.push(pistas[i - 1] + this.vao);
    pistas.forEach((em, i) => this.nasce(em, i * 0.08));
    p.fala('j_pr_pista');
    this.preso = 1.1;
  }
  vista() { return { alvo: v3(0, 0.35, -1.25), l: 4.05, a: 4.6, de: v3(0, 0.95, 1) }; }
  private nasce(em: number, atraso = 0): void {
    let tipo: Tipo = Math.random() < [0.36, 0.42, 0.45][this.nivel] ? 'tunel' : 'pula';
    if (!this.fila.length) tipo = 'pula'; else if (tipo === this.ultimo && ++this.iguais > 1) tipo = tipo === 'pula' ? 'tunel' : 'pula';
    if (tipo !== this.ultimo) this.iguais = 0;
    this.ultimo = tipo;
    const l = this.moldes[tipo], g = this.poe(l[inteiro(0, l.length - 1)].clone()), lado = this.nivel === 2 ? sorteio(-0.16, 0.16) : 0, [x, z, a] = lugar(em + lado);
    g.position.set(x, 0.012, z); g.rotation.y = a; this.cresce(g, atraso, 0.4);
    this.fila.push({ tipo, em: em + lado, g, errou: false, passou: false, fora: false });
  }
  private get proximo(): Obstaculo { return this.fila.find((o) => !o.passou)!; }
  protected toca = (tipo: string): void => {
    if (tipo === 'sobe') { this.segura = false; return; }
    if (tipo !== 'desce') return;
    this.segura = true; this.pede = 0.3;
  };
  /** O toque vale pelo que vem na frente dele. */
  private tenta(): void {
    const o = this.proximo, d = o.em - this.s;
    if (o.tipo === 'tunel') { this.pede = 0; if (d < 1.7) this.abaixa = Math.max(this.abaixa, 0.5); return; }
    if (this.pulo) return;
    this.pede = 0; this.faz('pula'); this.m.som.fx('mole1', 0.26, 1.35);
    const longe = d > [1.55, 1.4, 1.25][this.nivel];
    // cedo demais: um pulinho antes da barra, e ainda dá tempo de pular de novo
    this.pulo = longe ? { t: -0.1, de: NaN, ate: Math.min(this.s + 0.75, o.em - FREIA), dur: 0.4, alto: 0.12 } : { t: -0.12, de: NaN, ate: o.em + CAI, dur: 0.56, alto: 0.28 };
  }
  private voa(dt: number): void {
    const j = this.pulo!; j.t += dt;
    if (j.t < 0) { this.s = Math.min(this.s + this.v * dt, Math.max(this.s, this.proximo.em - FREIA)); return; }
    if (Number.isNaN(j.de)) { j.de = this.s; j.dur = THREE.MathUtils.clamp((j.ate - j.de) / Math.max(this.v, 1.9), 0.3, 0.62); }
    const k = Math.min(1, j.t / j.dur);
    this.s = j.de + (j.ate - j.de) * k; this.dog.chao = Math.sin(k * Math.PI) * j.alto;
    this.v = Math.max(0.2, (j.ate - j.de) / j.dur);
    if (k >= 1) { this.pulo = null; this.dog.chao = 0; this.m.som.fx('mole2', 0.2, 1.1); }
  }
  protected roda(dt: number): void {
    this.pede -= dt; this.abaixa -= dt;
    const o = this.proximo, fim = this.acabando || !o;
    if (this.preso <= 0 && !fim && this.pede > 0) this.tenta();
    const d = o ? o.em - this.s : 9, noTunel = !!o && o.tipo === 'tunel' && Math.abs(d) < BOCA - 0.02, baixo = noTunel || (!!o && o.tipo === 'tunel' && d < 1.7 && (this.segura || this.abaixa > 0));
    this.lulu.baixa = baixo && !fim ? 1 : 0;
    if (this.pulo) this.voa(dt);
    else if (this.preso <= 0) {
      let quer = this.vel * (baixo ? 0.8 : 1);
      if (fim) quer = 0;
      else if (!baixo) { const ate = d - (o.tipo === 'pula' ? FREIA : BOCA); quer = ate < 0.004 ? 0 : Math.min(quer, 0.12 + ate * 6); if (ate < 0.02 && !o.errou && this.v < 0.2) { o.errou = true; this.errou(o.g); this.late('chama'); } }
      this.v += (quer - this.v) * (1 - Math.exp(-dt * (quer < this.v ? 22 : 6)));
      this.s += this.v * dt; if (!fim && !baixo) this.s = Math.min(this.s, o.em - (o.tipo === 'pula' ? FREIA : BOCA));
    }
    const [x, z, a] = lugar(this.s), y = this.dog.chao, q = this.dog;
    q.p.set(x, y, z); q.angulo = a; q.c.raiz.rotation.y = a;
    if (o && !o.passou && this.s > o.em + (o.tipo === 'pula' ? 0.5 : BOCA)) this.passou(o);
    // depois que ele se afasta, a peça troca de lugar e vira outra
    const velho = this.fila[0];
    if (velho.passou && !velho.fora && this.s > velho.em + 1.15) { velho.fora = true; this.some(velho.g, 0, 0.3); }
    if (velho.fora && this.s > velho.em + 1.75) { this.fila.shift(); if (!fim) this.nasce(this.fila[this.fila.length - 1].em + this.vao); }
    // ela acompanha com a cabeça
    this.p.olhar.set(THREE.MathUtils.clamp(0.25 + x * 0.3, -0.35, 0.75), -0.28);
    if (!fim && this.visto !== this.feito && this.feito && this.feito % 3 === 0) { this.visto = this.feito; this.late('feliz'); }
  }
  private passou(o: Obstaculo): void {
    o.passou = true; const ultima = this.feito + 1 >= this.total;
    this.acertou(v3(this.dog.p.x, 1, this.dog.p.z), o.errou ? 5 : 10, !ultima);
    if (ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.late('feliz'); this.vence(0.5); this.depois(0.6, () => { this.jeito = 'senta'; }); }
  }
  /** Para os testes: toca antes da barra e segura no túnel. */
  piloto(): void { const o = this.proximo; if (!o || this.preso > 0) return; const d = o.em - this.s; this.segura = o.tipo === 'tunel' && d < 1.4; if (o.tipo === 'pula' && !this.pulo && d < 1.1) this.pede = 0.05; }
  gesto() { const o = this.proximo; return o && !this.pulo && o.em - this.s < 1.3 && o.em - this.s > MEIO ? { de: v3(this.dog.p.x, 0.3, this.dog.p.z) } : null; }
}
export const pistaDele = jogoDele('pista', 'Pista de obstáculos', 7, (p) => new Pista(p), 60);
