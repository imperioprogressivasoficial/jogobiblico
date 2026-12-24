/** As emoções dela: medo, raiva, tristeza, alegria e calma. Ela sente, a criança escolhe como ajudar, e o sentimento passa. */
import * as THREE from 'three';
import { I } from './icones';
import { suave, type Mexe, type Palco } from './mexe';

export type Emocao = 'alegria' | 'calma' | 'medo' | 'tristeza' | 'raiva';
type Ajuda = 'abraco' | 'luz' | 'orar' | 'respirar' | 'cantar' | 'conversar' | 'dividir' | 'dancar';
export const EMOCOES: { id: Emocao; nome: string; cor: number }[] = [
  { id: 'alegria', nome: 'Alegria', cor: 0xffd76b }, { id: 'calma', nome: 'Calma', cor: 0xa9dfc4 }, { id: 'medo', nome: 'Medo', cor: 0xbfb2ea },
  { id: 'tristeza', nome: 'Tristeza', cor: 0xa9cdf0 }, { id: 'raiva', nome: 'Raiva', cor: 0xf2a08d },
];
const AJUDAS: Record<Ajuda, string> = { abraco: 'Abraçar', luz: 'Acender a luz', orar: 'Orar', respirar: 'Respirar', cantar: 'Cantar', conversar: 'Conversar', dividir: 'Contar aos amigos', dancar: 'Dançar' };
const ESCOLHAS: Record<Emocao, Ajuda[]> = { medo: ['luz', 'abraco', 'orar'], raiva: ['respirar', 'abraco', 'orar'], tristeza: ['abraco', 'conversar', 'cantar'], alegria: ['dancar', 'dividir', 'orar'], calma: ['respirar'] };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sorte = (a: number) => (Math.random() - 0.5) * a;

interface Mundo {
  /** Fotos dos botões. */
  foto(id: string): string;
  /** Em casa, sem nada aberto e sem nada acontecendo. */
  livre(): boolean;
  quintal(): void;
  sentiu(e: Emocao): void;
}

export class Emocoes {
  /** O que ela está sentindo agora. */
  agora: Emocao | null = null;
  /** Quanto o cômodo escurece (o susto do trovão). */
  sombra = 0;
  private alvo = 0;
  private falta = 170 + Math.random() * 60;
  private ultima: Emocao | null = null;
  private ajudando = false;
  private vapor = 0;

  constructor(private m: Mexe, private p: Palco, private w: Mundo) {}

  passo(dt: number): void {
    this.sombra += (this.alvo - this.sombra) * (1 - Math.exp(-dt * 4));
    if (!this.agora) {
      if (this.w.livre()) this.falta -= dt;
      if (this.falta < 0 && this.w.livre()) void this.sente(this.sorteia());
      return;
    }
    // raiva solta vaporzinho pelas orelhas
    if (this.agora === 'raiva' && !this.ajudando && (this.vapor -= dt) < 0) {
      this.vapor = 0.42;
      const s = this.p.capi.tamanho;
      for (const l of [1, -1]) this.p.solta('espuma', this.p.capi.raiz.position.clone().add(V(0.42 * l, 1.95, 0.1).multiplyScalar(s)), 0.055 * s, V(0.7 * l, 0.75, 0), 0.7, -0.4);
    }
  }
  private sorteia(): Emocao {
    const l = (['medo', 'raiva', 'tristeza', 'alegria'] as Emocao[]).filter((x) => x !== this.ultima);
    return l[Math.floor(Math.random() * l.length)];
  }

  /** Trocou de cômodo ou abriu outra coisa: volta ao normal. */
  larga(): void {
    this.agora = null;
    this.ajudando = false;
    this.alvo = 0;
    this.p.capi.sente = '';
    document.querySelector('#sente')?.remove();
    document.body.classList.remove('sentindo');
    this.falta = 170 + Math.random() * 90;
  }

  async sente(qual: Emocao): Promise<void> {
    if (this.m.ocupado || this.agora) return;
    this.agora = this.ultima = qual;
    this.m.ocupado = true;
    const { capi, som } = this.p;
    document.body.classList.add('sentindo');
    if (qual === 'medo') {
      this.alvo = 0.8;
      som.fx('trovao', 0.4);
      await this.m.faz(0.5);
      capi.pular();
      capi.sente = 'medo';
    } else if (qual === 'raiva') { capi.sente = 'raiva'; som.fx('ronca', 0.4, 1.5); }
    else if (qual === 'tristeza') capi.sente = 'tristeza';
    else if (qual === 'alegria') { capi.agir('comemora'); som.festa(); this.brilha(10); }
    await this.m.faz(0.5);
    void this.p.fala(qual === 'calma' ? 'calma1' : `${qual}1`);
    if (qual === 'calma') { await this.respira(); await this.passou(); return; }
    await this.m.faz(1.3);
    this.pergunta(qual);
  }

  private pergunta(qual: Emocao): void {
    const d = document.createElement('div');
    d.id = 'sente';
    const icone = (a: Ajuda) => (a === 'orar' ? I.orar : a === 'cantar' ? I.nota : a === 'conversar' ? I.voz : `<img src="${this.w.foto(a)}" alt="">`);
    d.innerHTML = `<p>${qual === 'alegria' ? 'O que vamos fazer?' : 'O que ajuda agora?'}</p>${ESCOLHAS[qual].map((a) => `<button data-ajuda="${a}"><i>${icone(a)}</i><span>${AJUDAS[a]}</span></button>`).join('')}`;
    document.querySelector('#ui')!.append(d);
    d.querySelectorAll<HTMLElement>('button').forEach((b) => { b.onclick = () => { if (this.ajudando) return; this.ajudando = true; this.p.som.toque(); b.classList.add('foi'); d.classList.add('sai'); setTimeout(() => d.remove(), 320); void this.ajuda(b.dataset.ajuda as Ajuda); }; });
  }

  private async ajuda(a: Ajuda): Promise<void> {
    const { capi, som } = this.p;
    const s = capi.tamanho;
    if (a === 'luz') {
      som.sino(1175);
      this.alvo = 0;
      this.brilha(12);
      await this.m.faz(0.9);
    } else if (a === 'abraco') {
      // chega pertinho e ela se aninha no carinho
      this.p.olha(V(0, 1.45 * s, 2.5 + 1.5 * s), V(0, 1.2 * s, 0), 0.8);
      capi.sente = '';
      let c = 0;
      await this.m.faz(2.8, (_k, t) => { capi.acariciar(); if (t > c) { c += 0.32; this.p.solta('coracao', capi.raiz.position.clone().add(V(sorte(1.3), 1.5, 0.75).multiplyScalar(s)), 0.08, V(sorte(0.3), 0.85, 0), 1.3); } });
      som.cuic();
      this.p.enquadra(0.9);
    } else if (a === 'orar') {
      capi.sente = '';
      capi.orar(3.6);
      this.alvo = 0;
      void this.p.fala('oracaozinha');
      await this.m.faz(3.8);
    } else if (a === 'respirar') await this.respira();
    else if (a === 'cantar' || a === 'dancar') {
      capi.sente = '';
      capi.agir('danca');
      let c = 0;
      const notas = [659, 784, 880, 784, 988, 880, 784, 1047];
      await this.m.faz(4.2, (_k, t) => { if (t > c) { som.sino(notas[Math.round(c / 0.5) % 8]); c += 0.5; this.brilha(2); } });
    } else if (a === 'conversar') {
      void this.p.fala('conversa');
      await this.m.faz(3.6);
    } else if (a === 'dividir') {
      this.larga();
      this.m.ocupado = false;
      this.w.sentiu('alegria');
      this.p.premia('emocao_alegria');
      this.w.quintal();
      return;
    }
    await this.passou();
  }

  /** Respirar junto: a bola cresce puxando o ar e encolhe soltando, três vezes. */
  private async respira(): Promise<void> {
    const { capi, som } = this.p;
    capi.sente = '';
    const d = document.createElement('div');
    d.id = 'respira';
    d.innerHTML = '<div><b></b><span></span></div><p>1 2 3</p>';
    document.querySelector('#ui')!.append(d);
    const [bola, texto, conta] = [d.querySelector('b')!, d.querySelector('span')!, d.querySelector('p')!];
    conta.innerHTML = '<i></i><i></i><i></i>';
    d.onpointerdown = () => { som.fx('bolha', 0.3); this.brilha(3); };
    for (let v = 0; v < 3; v++) {
      texto.textContent = 'Puxa o ar';
      if (!v) void this.p.fala('respira1');
      som.fx('sopro', 0.16, 0.8);
      await this.m.faz(2.6, (k) => { const q = suave(k); bola.style.scale = String(0.45 + 0.55 * q); capi.respiro = q; });
      texto.textContent = 'Solta o ar';
      if (!v) void this.p.fala('respira2');
      som.fx('sopro', 0.2, 0.6);
      await this.m.faz(2.9, (k) => { const q = 1 - suave(k); bola.style.scale = String(0.45 + 0.55 * q); capi.respiro = q; });
      conta.children[v].className = 'foi';
      som.sino([784, 988, 1175][v]);
    }
    capi.respiro = 0;
    d.remove();
  }

  private async passou(): Promise<void> {
    const qual = this.agora!;
    const { capi, som } = this.p;
    capi.sente = '';
    this.alvo = 0;
    som.festa();
    this.brilha(8);
    capi.agir('comemora');
    void this.p.fala(`${qual}2`);
    this.p.alegra(12);
    this.w.sentiu(qual);
    this.p.premia(`emocao_${qual}`);
    await this.m.faz(1.6);
    this.larga();
    this.m.ocupado = false;
  }
  private brilha(n: number): void {
    const s = this.p.capi.tamanho;
    for (let i = 0; i < n; i++) this.p.solta('brilho', this.p.capi.raiz.position.clone().add(V(sorte(2), 0.6 + Math.random() * 1.6, 0.6).multiplyScalar(s)), 0.05 + Math.random() * 0.04, V(sorte(0.6), 0.7 + Math.random() * 0.5, 0), 1);
  }
}
