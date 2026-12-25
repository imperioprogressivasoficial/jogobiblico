/** Cantinho da beleza: a criança passa a maquiagem no rostinho dela com o próprio dedo. */
import * as THREE from 'three';
import { I } from './icones';
import type { Capivara } from './capivara';
import type { Som } from './som';

type Tipo = 'batom' | 'blush' | 'sombra' | 'brilho' | 'carimbo' | 'limpa';
interface Ferramenta { id: string; nome: string; tipo: Tipo; cores: string[] }
const FERRAMENTAS: Ferramenta[] = [
  { id: 'batom', nome: 'Batom', tipo: 'batom', cores: ['#d9476a', '#f07a9a', '#b5322f', '#8e4a9e', '#e88a4a', '#4a90c9'] },
  { id: 'blush', nome: 'Blush', tipo: 'blush', cores: ['#f2809a', '#f0906a', '#e06a86', '#c98ad8', '#f5b25a', '#7fc6b4'] },
  { id: 'sombra', nome: 'Sombra', tipo: 'sombra', cores: ['#a57bd6', '#6fa8e0', '#f08fb0', '#6bbf9a', '#e8b04a', '#8a5a44'] },
  { id: 'brilho', nome: 'Brilho', tipo: 'brilho', cores: ['#ffe07a', '#ffffff', '#ffb3d1', '#b7e4ff', '#c9f2c0', '#dcc4ff'] },
  { id: 'borboleta', nome: 'Borboleta', tipo: 'carimbo', cores: ['#8f6fd6', '#4fa3df', '#ee6f9b', '#f2a03d', '#55b88a', '#d9483b'] },
  { id: 'coracao', nome: 'Coração', tipo: 'carimbo', cores: ['#e8466a', '#f58fb0', '#a45fd0', '#f2a03d', '#4fa3df', '#ffffff'] },
  { id: 'estrela', nome: 'Estrela', tipo: 'carimbo', cores: ['#ffd23f', '#ffffff', '#4fa3df', '#ee6f9b', '#55b88a', '#a45fd0'] },
  { id: 'flor', nome: 'Flor', tipo: 'carimbo', cores: ['#ffffff', '#f58fb0', '#ffd23f', '#a45fd0', '#4fa3df', '#f2853d'] },
  { id: 'gatinho', nome: 'Gatinho', tipo: 'carimbo', cores: ['#4a2c1a', '#ffffff', '#8a5230', '#6f5fb0', '#d9476a', '#3b6fb0'] },
  { id: 'limpa', nome: 'Limpar', tipo: 'limpa', cores: [] },
];
export interface Maquiagem { folha: string; batom: string }
const L = 512;

interface Mundo {
  capi: Capivara;
  som: Som;
  cam: THREE.PerspectiveCamera;
  brilha(p: THREE.Vector3, n: number): void;
  fala(id: string): void;
  aproxima(): void;
  sai(): void;
  pronto(m: Maquiagem): void;
}

export class Camarim {
  aberto = false;
  private folha = document.createElement('canvas');
  private c = this.folha.getContext('2d', { willReadFrequently: true })!;
  private tex: THREE.CanvasTexture;
  private atual = FERRAMENTAS[1];
  private cor = FERRAMENTAS[1].cores[0];
  private batom = '';
  private ultimo: { u: number; v: number } | null = null;
  private passou = 0;
  private usou = false;

  constructor(private m: Mundo) {
    this.folha.width = this.folha.height = L;
    this.tex = new THREE.CanvasTexture(this.folha);
    this.tex.colorSpace = THREE.SRGBColorSpace;
  }
  /** Põe a maquiagem guardada (ou tira tudo). */
  carrega(q: Maquiagem | null): void {
    this.c.clearRect(0, 0, L, L);
    this.batom = q?.batom ?? '';
    this.poe();
    if (!q?.folha) return;
    const i = new Image();
    i.onload = () => { this.c.drawImage(i, 0, 0, L, L); this.poe(); };
    i.src = q.folha;
  }
  private poe(): void { this.tex.needsUpdate = true; this.m.capi.maquiar(this.tex, this.batom); }

  abre(): void {
    this.aberto = true;
    this.usou = false;
    document.body.classList.add('maquiando');
    this.m.capi.quieta = true;
    this.m.aproxima();
    this.m.fala('maquia1');
    const d = document.createElement('div');
    d.id = 'camarim';
    d.innerHTML = `<div class="tons"></div><div class="potes">${FERRAMENTAS.map((f) => `<button data-pote="${f.id}"><img src="./arte/i/m_${f.id}.webp" alt=""><span>${f.nome}</span></button>`).join('')}</div><button class="acao verde" id="b-linda"><span>Pronto</span></button>`;
    document.querySelector('#ui')!.append(d);
    d.querySelectorAll<HTMLElement>('[data-pote]').forEach((b) => { b.onclick = () => { this.m.som.toque(); this.escolhe(FERRAMENTAS.find((f) => f.id === b.dataset.pote)!); }; });
    d.querySelector<HTMLElement>('#b-linda')!.onclick = () => this.fecha();
    this.escolhe(this.atual);
  }
  private escolhe(f: Ferramenta): void {
    this.atual = f;
    if (!f.cores.includes(this.cor)) this.cor = f.cores[0] ?? '';
    document.querySelectorAll<HTMLElement>('[data-pote]').forEach((b) => b.classList.toggle('ativo', b.dataset.pote === f.id));
    const t = document.querySelector<HTMLElement>('#camarim .tons')!;
    t.innerHTML = f.tipo === 'limpa' ? `<button class="acao azul" id="b-tira"><span>Tirar tudo</span></button>` : f.cores.map((x) => `<button data-tom="${x}" class="${x === this.cor ? 'ativo' : ''}" style="--tom:${x}" aria-label="Cor"></button>`).join('');
    t.querySelectorAll<HTMLElement>('[data-tom]').forEach((b) => { b.onclick = () => { this.cor = b.dataset.tom!; this.m.som.toque(); this.escolhe(f); }; });
    const tira = t.querySelector<HTMLElement>('#b-tira');
    if (tira) tira.onclick = () => { this.m.som.fx('bolhas', 0.4); this.carrega(null); };
  }
  fecha(): void {
    if (!this.aberto) return;
    this.aberto = false;
    this.m.capi.quieta = false;
    this.ultimo = null;
    document.querySelector('#camarim')?.remove();
    document.body.classList.remove('maquiando');
    this.m.pronto({ folha: this.vazia() ? '' : this.folha.toDataURL('image/webp', 0.8), batom: this.batom });
    if (this.usou) { this.m.capi.agir('comemora'); this.m.som.festa(); this.m.fala('maquia2'); }
    this.m.sai();
  }
  private vazia(): boolean {
    const d = this.c.getImageData(0, 0, L, L).data;
    for (let i = 3; i < d.length; i += 16) if (d[i]) return false;
    return true;
  }

  /** O dedo encostou ou passou no rosto. */
  dedo(raio: THREE.Ray, comecou: boolean): void {
    const q = this.m.capi.noRosto(raio);
    if (!q) { this.ultimo = null; return; }
    const [x, y] = [q.u * L, (1 - q.v) * L];
    const f = this.atual;
    this.usou = true;
    if (f.tipo === 'batom') {
      // só pega quando passa perto da boca
      if (Math.abs(q.u - 0.5) > 0.2 || q.v > 0.42) { if (comecou) this.m.som.nao(); return; }
      if (this.batom !== this.cor) { this.batom = this.cor; this.m.som.fx('lambe', 0.3, 1.2); this.m.brilha(q.p, 5); this.poe(); }
      return;
    }
    if (f.tipo === 'carimbo') {
      if (!comecou) return;
      this.carimba(f.id, x, y);
      this.m.som.fx('mole2', 0.3, 1.4);
      this.m.brilha(q.p, 6);
      this.poe();
      return;
    }
    const de = this.ultimo && !comecou ? this.ultimo : { u: q.u, v: q.v };
    const passos = Math.max(1, Math.ceil(Math.hypot(q.u - de.u, q.v - de.v) * L / 7));
    for (let i = 1; i <= passos; i++) this.pincel(f.tipo, (de.u + (q.u - de.u) * i / passos) * L, (1 - de.v - (q.v - de.v) * i / passos) * L);
    this.ultimo = { u: q.u, v: q.v };
    if (performance.now() - this.passou > 160) { this.passou = performance.now(); this.m.som.fx(f.tipo === 'limpa' ? 'esponja' : 'folha2', 0.14, 1.5 + Math.random() * 0.3); if (f.tipo === 'brilho') this.m.brilha(q.p, 2); }
    this.poe();
  }
  solta(): void { this.ultimo = null; }

  private pincel(tipo: Tipo, x: number, y: number): void {
    const { c } = this;
    c.save();
    if (tipo === 'limpa') {
      c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.arc(x, y, 30, 0, 7); c.fill();
    } else if (tipo === 'brilho') {
      c.fillStyle = this.cor;
      for (let i = 0; i < 3; i++) {
        const [a, d, r] = [Math.random() * 6.3, Math.random() ** 0.6 * 26, 1.4 + Math.random() * 3];
        const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d];
        c.beginPath(); c.moveTo(px, py - r * 1.7); c.quadraticCurveTo(px, py, px + r * 1.7, py); c.quadraticCurveTo(px, py, px, py + r * 1.7); c.quadraticCurveTo(px, py, px - r * 1.7, py); c.quadraticCurveTo(px, py, px, py - r * 1.7); c.fill();
      }
    } else {
      const r = tipo === 'blush' ? 40 : 24;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      const forte = tipo === 'blush' ? 0.13 : 0.2;
      g.addColorStop(0, this.cor + Math.round(forte * 255).toString(16).padStart(2, '0'));
      g.addColorStop(1, this.cor + '00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    c.restore();
  }
  private carimba(id: string, x: number, y: number): void {
    const { c } = this;
    const escuro = `#${new THREE.Color(this.cor).multiplyScalar(0.55).getHexString()}`;
    c.save();
    c.translate(x, y);
    c.fillStyle = this.cor;
    c.strokeStyle = escuro;
    c.lineWidth = 3;
    c.lineJoin = c.lineCap = 'round';
    if (id === 'coracao') {
      c.beginPath(); c.moveTo(0, 24); c.bezierCurveTo(-42, -4, -26, -34, 0, -14); c.bezierCurveTo(26, -34, 42, -4, 0, 24); c.fill();
      c.fillStyle = '#ffffff88'; c.beginPath(); c.ellipse(-13, -10, 6, 4, -0.7, 0, 7); c.fill();
    } else if (id === 'estrela') {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const [a, r] = [(i * Math.PI) / 5 - Math.PI / 2, i % 2 ? 13 : 29]; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.lineWidth = 7; c.strokeStyle = this.cor; c.stroke(); c.fill();
      c.fillStyle = '#ffffff77'; c.beginPath(); c.ellipse(-7, -9, 6, 4, -0.7, 0, 7); c.fill();
    } else if (id === 'flor') {
      for (let i = 0; i < 6; i++) { c.save(); c.rotate((i * Math.PI) / 3); c.beginPath(); c.ellipse(0, -17, 10, 14, 0, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = this.cor === '#ffd23f' ? '#f2853d' : '#ffd23f'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill();
    } else if (id === 'borboleta') {
      for (const l of [1, -1]) {
        c.save(); c.scale(l, 1);
        c.beginPath(); c.moveTo(3, -2); c.bezierCurveTo(10, -46, 54, -46, 46, -12); c.bezierCurveTo(42, 2, 20, 4, 3, 2); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(3, 2); c.bezierCurveTo(30, 0, 42, 18, 30, 32); c.bezierCurveTo(18, 42, 6, 22, 3, 8); c.fill(); c.stroke();
        c.fillStyle = '#ffffffaa'; c.beginPath(); c.ellipse(32, -20, 8, 6, -0.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(24, 20, 5, 5, 0, 0, 7); c.fill();
        c.fillStyle = this.cor; c.beginPath(); c.moveTo(1, -16); c.quadraticCurveTo(6, -30, 13, -32); c.stroke();
        c.restore();
      }
      c.fillStyle = escuro; c.beginPath(); c.ellipse(0, 2, 4.5, 19, 0, 0, 7); c.fill();
    } else {
      // bigodes de gatinho, sempre certinhos nas duas bochechas
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.strokeStyle = this.cor; c.lineWidth = 6;
      for (const l of [1, -1]) for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(L / 2 + l * 112, 336 + i * 15); c.quadraticCurveTo(L / 2 + l * 148, 330 + i * 22, L / 2 + l * 186, 332 + i * 30); c.stroke(); }
    }
    c.restore();
  }
}
/** O botão que abre o camarim. */
export const botaoMaquia = (foto: string): string => `<button class="item grande" id="b-maquia">${foto ? `<img src="${foto}" alt="">` : I.vida}<span>Maquiar</span></button>`;
