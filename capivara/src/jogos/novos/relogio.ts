/** Que horas são?: a criança gira o ponteiro até a hora da placa. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, inteiro, placa, v3 } from './base';

const C = v3(0, 2.78, -0.7), R = 1.28;
/** A diferença entre dois lugares do mostrador pelo caminho mais curto, em minutos (de -30 a 30). */
const gira = (m: number): number => { const r = ((m % 60) + 60) % 60; return r > 30 ? r - 60 : r; };
class Relogio extends Rodada {
  private readonly horas: THREE.Group;
  private readonly minutos: THREE.Group;
  private readonly quadro = placa(1.7, 0.62, 0.02);
  private h = 12;
  private min = 0;
  private quer = { h: 3, m: 0 };
  private pega = false;
  private voltas = 0;
  /** Qual ponteiro o dedo pegou, por onde ele passou e a hora ainda sem arredondar. */
  private pequeno = false;
  private onde = 0;
  private solto = 0;
  private readonly salto: number;
  private ultimo = -1;
  constructor(p: Palco) {
    super(p, [-1.0, 0.2, 0.4], [[VIZINHOS[(p.fase + 1) % 4], 1.05, 0.15, -0.4, 0.72]], 0.82);
    const { nivel: n, fase: f } = p;
    this.total = [6, 7, 8][n] + Math.floor(f / 3);
    this.tolera = [2, 5];
    this.salto = n === 0 ? 60 : n === 1 ? (f < 6 ? 30 : 15) : f < 5 ? 15 : 5;
    p.meta(0, this.total);
    this.obra((o) => {
      o.cor(0xa8703c, 0.8, 'madeira').tubo(R + 0.16, R + 0.16, 0.16, 0, 0, -0.16, Math.PI / 2, 0, 0, 56).cor(0xe2574b, 0.45).aro(R + 0.08, 0.09, 0, 0, 0.0).cor(0xfffaf0, 0.7).tubo(R, R, 0.04, 0, 0, -0.03, Math.PI / 2, 0, 0, 56);
      for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.2832; const g = i % 5 === 0; o.cor(g ? 0x4a2a18 : 0xb59a7a, 0.7).bola(g ? 0.032 : 0.014, Math.sin(a) * (R - 0.1), Math.cos(a) * (R - 0.1), 0.012, 1, 1, 0.4); }
    }, C.x, C.y, C.z);
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * 6.2832; const e = etiqueta(String(i), 0.34, 0.27, i % 3 ? '#6b4a34' : '#c2382c'); this.poe(e, C.x + Math.sin(a) * (R - 0.32), C.y + Math.cos(a) * (R - 0.32), C.z + 0.02); }
    const pont = (c: number, l: number, w: number, z: number) => { const o = new Obra(); o.cor(c, 0.4).barra([0, -0.1, 0], [0, l * 0.82, 0], w).torno([[w * 2.4, 0], [0, w * 4]], 0, l * 0.8, 0, 16).cor(c, 0.4).bola(0.09, 0, 0, 0, 1, 1, 0.6); return this.poe(o.fecha(), C.x, C.y, C.z + z); };
    this.minutos = pont(0x3f86cc, 0.98, 0.034, 0.07);
    this.horas = pont(0xc2382c, 0.66, 0.05, 0.13);
    this.poe(this.quadro, 0, 0.02, 0.95);
    p.fala('j_relogio');
    this.pede();
    this.ponteiros();
  }
  vista() { return { alvo: v3(0, 2.32, -0.3), l: 3.4, a: 5.9, de: v3(0, 0.12, 1) }; }
  private pede(): void {
    let t = -1;
    do { const h = inteiro(1, 12); const m = this.salto === 60 ? 0 : inteiro(0, 60 / this.salto - 1) * this.salto; this.quer = { h, m }; t = (h % 12) * 60 + m; } while (t === this.ultimo || t === (this.h % 12) * 60 + this.min);
    this.ultimo = t;
    const { h, m } = this.quer;
    // fácil: "3 horas"; médio: 3:30; difícil às vezes "quinze para as 4"
    const tardio = this.nivel === 2 && (m === 45 || m === 50 || m === 55) && Math.random() < 0.6;
    const prox = (h % 12) + 1;
    this.quadro.userData.escreve(this.nivel === 0 ? (h === 1 ? '1 hora' : `${h} horas`) : tardio ? `${60 - m} para ${prox === 1 ? 'a' : 'as'} ${prox}` : this.nivel === 2 && m === 30 && Math.random() < 0.5 ? `${h} e meia` : `${h}:${String(m).padStart(2, '0')}`);
    this.pula(this.quadro, 0.1);
  }
  private ponteiros(): void { const t = (this.h % 12) + this.min / 60; this.horas.rotation.z = -(t / 12) * Math.PI * 2; this.minutos.rotation.z = -(this.min / 60) * Math.PI * 2; }
  private angulo(d: Dedo): number { const [x, y] = this.p.tela(C); return (Math.atan2(d.x - x, y - d.y) + Math.PI * 2) % (Math.PI * 2); }
  protected toca = (tipo: string, d: Dedo): void => {
    const [x, y] = this.p.tela(C), [bx] = this.p.tela(v3(R + 0.15, C.y, C.z));
    const longe = Math.hypot(d.x - x, d.y - y);
    if (tipo === 'desce') { this.pega = longe < (bx - x) * 1.12; if (!this.pega) return; }
    if (!this.pega) return;
    if (longe > 12 && tipo !== 'sobe') {
      const a = this.angulo(d), volta = Math.PI * 2, noMin = (a / volta) * 60;
      const antes = (this.h % 12) * 60 + this.min;
      let t: number;
      if (this.salto === 60) t = (Math.round((a / volta) * 12) % 12) * 60;
      else {
        if (tipo === 'desce') {
          // pega o ponteiro mais perto do dedo; se os dois estão juntos, perto do meio é o pequeno e longe é o grande
          const [dh, dm] = [Math.abs(gira(noMin - antes / 12)), Math.abs(gira(noMin - this.min))];
          this.pequeno = Math.abs(dh - dm) < 1.6 ? longe < (bx - x) * 0.5 : dh < dm;
          this.solto = antes + gira(noMin - this.min);
        } else this.solto += gira(noMin - this.onde);
        this.onde = noMin;
        t = this.pequeno ? ((Math.round((a / volta) * 12 - this.min / 60) + 12) % 12) * 60 + this.min : Math.round(this.solto / this.salto) * this.salto;
      }
      t = ((t % 720) + 720) % 720;
      if (t !== antes) { this.h = Math.floor(t / 60) || 12; this.min = t % 60; this.ponteiros(); this.m.som.fx('tique', 0.3, this.salto === 60 ? 1 : 1.3); }
      return;
    }
    if (tipo !== 'sobe') return;
    this.pega = false;
    if (this.h % 12 !== this.quer.h % 12 || this.min !== this.quer.m) { if (this.salto === 60 && ++this.voltas > 1) { this.voltas = 0; this.errou(); } return; }
    this.voltas = 0;
    this.preso = 9;
    this.alcance = 1;
    this.m.som.fx('carrilhao', 0.35, 1);
    this.acertou(v3(0, 4.3, -0.5), 12);
    this.pula(this.horas, 0.08, 0.4);
    if (!this.acabando) this.depois(1.1, () => { this.preso = 0; this.pede(); });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.35, 0.35); }
  private ponta(min: number, r = R * 0.72): THREE.Vector3 { const a = (min / 60) * Math.PI * 2; return v3(C.x + Math.sin(a) * r, C.y + Math.cos(a) * r, C.z + 0.1); }
  gesto() {
    const q = this.quer;
    if (this.salto === 60) return { de: this.ponta((this.h % 12) * 5), ate: this.ponta((q.h % 12) * 5) };
    // primeiro o ponteiro pequeno, na hora; depois o grande, um pedaço por vez
    if (this.h % 12 !== q.h % 12) return { de: this.ponta(((this.h % 12) + this.min / 60) * 5, R * 0.42), ate: this.ponta(((q.h % 12) + this.min / 60) * 5, R * 0.42) };
    return { de: this.ponta(this.min), ate: this.ponta(this.min + Math.max(-20, Math.min(20, q.m - this.min))) };
  }
}
export const relogio: Jogo = { id: 'relogio', tipo: 'numeros', abre: 7, nome: 'Que horas são?', foco: 45, icone: 'j_relogio', cria: (p) => new Relogio(p), objeto: () => { const o = new Obra(); o.cor(0xe2574b, 0.45).tubo(0.5, 0.5, 0.14, 0, 0.5, -0.1, Math.PI / 2, 0, 0, 44).cor(0xfffaf0, 0.7).tubo(0.42, 0.42, 0.03, 0, 0.5, 0.04, Math.PI / 2, 0, 0, 40); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; o.cor(0x4a2a18, 0.7).bola(i % 3 ? 0.018 : 0.032, Math.sin(a) * 0.35, 0.5 + Math.cos(a) * 0.35, 0.075, 1, 1, 0.4); } o.cor(0xc2382c, 0.4).barra([0, 0.5, 0.09], [0.17, 0.6, 0.09], 0.03).cor(0x3f86cc, 0.4).barra([0, 0.5, 0.1], [0, 0.8, 0.1], 0.022).cor(0x4a2a18, 0.4).bola(0.045, 0, 0.5, 0.1); return o.fecha(); } };
