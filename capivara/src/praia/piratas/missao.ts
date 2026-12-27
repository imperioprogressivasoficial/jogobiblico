/** A missão dos piratas: um navio lá longe, um mapa com sete paradas e 2.000 moedas no fim. Um pedaço do mapa por dia, e pode tentar quantas vezes quiser. */
import * as THREE from 'three';
import { I } from '../../icones';
import { mar } from '../lugar';
import type { Jogo, Mesa, NomeJogo } from '../jogo';
import type { Etapa } from './etapa';
import { faz } from '../pecas';
import { moedona, navio } from './nau';
import './piratas.css';

export const PREMIO = 2000, CRESCIDA = 5;
export interface Parada { id: Extract<NomeJogo, `pi_${string}`>; nivel: number; nome: string; foto: string; x: number; y: number }
/** As paradas do mapa: onde ficam no pergaminho, em % da largura e da altura. */
export const PARADAS: Parada[] = [
  { id: 'pi_coco', nivel: 1, nome: 'Canhão de coco', foto: 'q_pi_coco', x: 20, y: 87 },
  { id: 'pi_papagaio', nivel: 1, nome: 'Papagaio músico', foto: 'q_pi_papagaio', x: 62, y: 81 },
  { id: 'pi_cava', nivel: 1, nome: 'Cavar tesouro', foto: 'q_pi_cava', x: 81, y: 62 },
  { id: 'pi_rema', nivel: 1, nome: 'Mar de pedras', foto: 'q_pi_rema', x: 42, y: 57 },
  { id: 'pi_coco', nivel: 2, nome: 'Barris dançantes', foto: 'q_pi_barris', x: 17, y: 38 },
  { id: 'pi_rema', nivel: 2, nome: 'Noite de chuva', foto: 'q_pi_noite', x: 53, y: 32 },
  { id: 'pi_bau', nivel: 1, nome: 'O baú', foto: 'q_pi_bau', x: 80, y: 14 },
];
const hoje = () => new Date().toLocaleDateString('pt-BR');
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;

export class Missao {
  readonly grupo = new THREE.Group();
  private nau = new THREE.Group();
  private ouro = faz((o) => moedona(o));
  private desde = 0;
  private avisou = false;
  /** A parada em que ela está jogando agora. */
  agora = -1;
  /** Ganhou agora o pedaço novo do mapa? */
  private novo = false;

  constructor(private m: Mesa, private vai: (id: NomeJogo) => void) {
    this.nau.add(faz((o) => navio(o)));
    this.ouro.position.set(0.2, 6.9, 0);
    this.nau.add(this.ouro);
    this.nau.scale.setScalar(0.8);
    this.grupo.add(this.nau);
    this.grupo.name = 'piratas';
  }
  private get e() { return this.m.piratas(); }
  get pode(): boolean { return this.m.nivel() >= CRESCIDA; }
  /** O pedaço de hoje já foi: o próximo é amanhã. */
  get espera(): boolean { return this.e.fase < PARADAS.length && this.e.dia === hoje(); }
  /** Tem parada nova esperando por ela. */
  get chama(): boolean { return this.pode && !this.espera && this.e.fase < PARADAS.length; }
  chega(): void { this.desde = 0; this.avisou = false; }
  onde(): THREE.Vector3 { return this.nau.position.clone().setY(2.4); }
  /** O toque era no navio? */
  toca(raio: THREE.Ray): boolean {
    if (!this.grupo.visible || raio.distanceToPoint(this.onde()) > 3.2) return false;
    this.m.som.toque();
    this.abre();
    return true;
  }
  abre(): void {
    if (!this.pode) { void this.m.fala('pi_cedo'); return; }
    this.mapa();
    void this.m.fala(this.e.fase >= PARADAS.length ? 'pi_amigos' : this.espera ? 'pi_amanha' : this.e.fase ? 'pi_mapa' : 'pi_comeca');
  }
  private mapa(): void {
    const { fotos, som } = this.m, { fase } = this.e, j = $('#janela'), espera = this.espera, fim = fase >= PARADAS.length;
    const linha = (l: Parada[]) => l.map((p, i) => { if (!i) return `M${p.x} ${p.y}`; const a = l[i - 1], m = (a.y + p.y) / 2; return `C${a.x} ${m} ${p.x} ${m} ${p.x} ${p.y}`; }).join('');
    j.className = 'on';
    j.innerHTML = `<div class="cartao pi-mapa"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Missão dos piratas</h2>
      <div class="pi-papel"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${linha(PARADAS)}"/>${fase ? `<path class="foi" d="${linha(PARADAS.slice(0, Math.min(fase + (espera ? 0 : 1), PARADAS.length)))}"/>` : ''}</svg>
        ${PARADAS.map((p, i) => { const s = i < fase ? 'feita' : i === fase ? (espera ? 'dorme' : 'vez') : 'fechada'; return `<button data-parada="${i}" class="${s}" style="left:${p.x}%;top:${p.y}%" aria-label="${p.nome}"${s === 'fechada' || s === 'dorme' ? ' aria-disabled="true"' : ''}><img src="${fotos[p.foto]}" alt=""><b>${s === 'feita' ? I.certo : i + 1}</b></button>`; }).join('')}
        <strong class="pi-premio${fim ? ' foi' : ''}">${I.moeda}2.000</strong></div>
      <button class="acao verde" id="b-parada"${espera ? ' disabled' : ''}><span>${espera ? 'Volte amanhã' : fim ? 'Brincar de novo' : PARADAS[fase].nome}</span></button></div>`;
    const fecha = () => { j.className = ''; j.innerHTML = ''; };
    const joga = (i: number) => { som.toque(); fecha(); this.agora = i; this.vai(PARADAS[i].id); };
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); fecha(); };
    j.querySelector<HTMLElement>('#b-parada')!.onclick = () => joga(fim ? Math.floor(Math.random() * PARADAS.length) : fase);
    j.querySelectorAll<HTMLElement>('[data-parada]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.parada); if (i < fase || (i === fase && !espera)) joga(i); else { som.nao(); if (espera) void this.m.fala('pi_amanha'); } }; });
  }
  /** Antes de cada começo: o jogo fica sabendo se é a primeira volta ou a difícil. */
  prepara(j: Jogo): void { this.novo = false; (j as Etapa).nivel = PARADAS[this.agora]?.nivel ?? 1; }
  /** Ganhou a parada. Devolve quantas moedas ela vale. */
  venceu(): { moedas: number; fala: string } {
    const { e } = this;
    if (this.agora !== e.fase || this.espera) return { moedas: 0, fala: 'pi_dinovo' };
    this.novo = true;
    e.fase++; e.dia = hoje();
    if (e.fase < PARADAS.length) return { moedas: 10, fala: 'pi_pedaco' };
    const paga = !e.pago; e.pago = true;
    return { moedas: paga ? PREMIO : 0, fala: 'pi_fim' };
  }
  /** Depois da última parada: o cartão com o prêmio e o que a história ensinou. */
  festa(): void {
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao fim pi-fim"><h2>Missão cumprida!</h2><img src="${this.m.fotos.q_pi_bau}" alt=""><strong class="pi-premio">${I.moeda}2.000</strong>
      <blockquote>“Aquele que furtava, não furte mais; antes, trabalhe, produzindo com as suas mãos o que é bom.”</blockquote><cite>Efésios 4:28</cite>
      <button class="acao verde" id="b-pi-ok"><span>Oba!</span></button></div>`;
    j.querySelector<HTMLElement>('#b-pi-ok')!.onclick = () => { this.m.som.toque(); j.className = ''; j.innerHTML = ''; };
  }
  get ultima(): boolean { return this.novo && this.e.fase >= PARADAS.length; }
  get ganhouAgora(): boolean { return this.novo; }

  passo(dt: number, t: number, livre: boolean): void {
    if (this.grupo.visible !== livre) this.grupo.visible = livre;
    if (!livre) return;
    const x = 2.6 + Math.sin(t * 0.07) * 0.8, z = -34;
    this.nau.position.set(x, mar.nivel(x, z) - 0.12 + Math.sin(t * 0.8) * 0.08, z);
    this.nau.rotation.set(Math.sin(t * 0.9) * 0.025, -0.35, Math.sin(t * 0.7) * 0.04);
    this.ouro.visible = this.chama;
    this.ouro.position.y = 6.8 + Math.abs(Math.sin(t * 2.2)) * 0.45; this.ouro.rotation.y = t * 1.6;
    this.desde += dt;
    if (!this.avisou && this.desde > 9 && this.ouro.visible) { this.avisou = true; if (this.m.umaVez('pi_navio')) void this.m.fala(this.e.fase ? 'pi_volta' : 'pi_navio'); }
  }
}
