/** O espelho embaçado: a criança escreve com o dedo no vapor, e ela aparece do outro lado fazendo graça. */
import * as THREE from 'three';
import { v3 } from '../palco';
import { saco } from '../variar';
import { Visita } from './base';
import { ESPELHO, parede, reflexo } from './miudos';
import { traco, type Traco } from './tracos';

const DESENHOS = ['coracao', 'estrela', 'casa', 'sol', 'lua', 'peixe', 'flor', 'barco', 'cruz', 'maca', 'nuvem', 'pao'] as const;
const NOME: Record<string, string> = { coracao: 'coração', estrela: 'estrela', casa: 'casa', sol: 'sol', lua: 'lua', peixe: 'peixe', flor: 'flor', barco: 'barco', cruz: 'cruz', maca: 'maçã', nuvem: 'nuvem', pao: 'pão' };
const PALAVRAS = ['SOL', 'PAZ', 'MEL', 'LUA', 'FLOR', 'AMOR', 'CASA', 'VIDA', 'PATO', 'BOLA', 'LUZ', 'GATO', 'JESUS', 'AMIGO'];
/** Pergunta e respostas possíveis: a primeira é a certa. */
const PERGUNTAS: [string, string, string, string][] = [['6 × 7', '42', '48', '36'], ['8 × 8', '64', '56', '72'], ['9 × 6', '54', '45', '63'], ['7 × 8', '56', '54', '48'], ['81 ÷ 9', '9', '8', '7'], ['56 ÷ 7', '8', '6', '9'], ['100 − 37', '63', '73', '67'], ['25 + 48', '73', '63', '78'], ['Sol em inglês', 'SUN', 'SON', 'MOON'], ['Amor em inglês', 'LOVE', 'LIVE', 'LOST'], ['Casa em inglês', 'HOME', 'HOLE', 'HORSE'], ['Metade de 90', '45', '40', '55'], ['O dobro de 36', '72', '62', '76'], ['Peixe em inglês', 'FISH', 'DISH', 'FAST'], ['3 × 15', '45', '35', '50']];
interface Alvo { t: string; pontos: { x: number; y: number; foi: boolean }[]; certo: boolean }
const L = 480, A = Math.round((L * ESPELHO.a) / ESPELHO.l), VAPOR = '#dfeef0';
export class JogoEspelho extends Visita {
  alvos: Alvo[] = []; rodada = 0; rodadas = 3; texto = '';
  private tela = document.createElement('canvas'); private x = this.tela.getContext('2d')!; private pano!: THREE.CanvasTexture; private placa!: THREE.Mesh;
  private antes: { x: number; y: number } | null = null; private mudou = false; private alfa = 1; private palavra = '';
  protected async joga(): Promise<void> {
    const { p, c, idade } = this;
    this.tela.width = L; this.tela.height = A;
    c.poe(parede(), 0, 0, 0).traverse((o) => { o.castShadow = false; }); // a parede não escurece o lado de dentro
    // do outro lado do espelho: o mesmo banheiro, mais claro
    c.poe(reflexo(), 0, 0, -2.2);
    this.pano = new THREE.CanvasTexture(this.tela); this.pano.colorSpace = THREE.SRGBColorSpace; this.pano.generateMipmaps = false; this.pano.minFilter = THREE.LinearFilter;
    this.placa = new THREE.Mesh(new THREE.PlaneGeometry(ESPELHO.l, ESPELHO.a), new THREE.MeshBasicMaterial({ map: this.pano, transparent: true, depthWrite: false })); this.placa.renderOrder = 4; c.poe(this.placa, 0, ESPELHO.y, 0.01);
    await p.entra('capi', 0, -0.7, 0); const a = p.a('capi'); a.livre = true; const alto = a.c.tamanho; a.c.raiz.position.set(0, ESPELHO.y - 0.12 - 1.52 * alto, -0.7);
    p.camera(0, ESPELHO.y - 0.06, 0, 2.02, 3.1, 0, 0); p.teto = () => p.naTela(v3(0, ESPELHO.y + ESPELHO.a / 2, 0)).y + 6;
    c.quadro = (dt) => this.quadro(dt);
    if (idade === 1) { this.palavra = saco('cu_palavra', PALAVRAS); this.rodadas = this.palavra.length; }
    p.certo = () => this.gesto();
    p.aoPegar = (d) => { this.antes = null; this.passa(d.x, d.y); }; p.aoMover = (d) => this.passa(d.x, d.y); p.aoSoltar = () => { this.antes = null; };
    this.embaca(); this.pinta();
    await p.diz('capi', 'cu_e_oi');
    for (this.rodada = 0; this.rodada < this.rodadas; this.rodada++) { await this.escreve(); this.barra((this.rodada + 1) / this.rodadas); }
    await this.acaba('cu_e_fim');
  }

  /* ---------- o que escrever ---------- */
  private prepara(): void {
    const { idade, rodada } = this;
    if (idade === 0) {
      const q = rodada === 0 ? saco('cu_desenho', DESENHOS) : rodada === 1 ? saco('cu_letra', [...'ABCDEFGHIJLMNOPRSTUVXZ']) : saco('cu_numero', [...'123456789']);
      this.texto = rodada === 0 ? `Desenhe: ${NOME[q]}` : rodada === 1 ? `A letra ${q}` : `O número ${q}`; this.alvos = [this.alvo([q], L / 2, A / 2, rodada === 0 ? 300 : 370, true)];
    } else if (idade === 1) {
      const w = this.palavra; this.texto = `${w}: letra ${w[rodada]}`; this.alvos = [this.alvo([w[rodada]], L / 2, A / 2, 380, true)];
    } else {
      const l = PERGUNTAS[+saco('cu_pergunta', PERGUNTAS.map((_, i) => `${i}`))], ordem = [1, 2, 3].sort(() => Math.random() - 0.5); this.texto = `${l[0]}?`;
      this.alvos = ordem.map((k, i) => this.alvo([...l[k]], L / 2, A * (0.2 + i * 0.3), l[k].length > 3 ? 104 : 128, k === 1));
    }
  }
  /** Várias letras lado a lado, com o meio em (cx, cy). */
  private alvo(l: string[], cx: number, cy: number, alto: number, certo: boolean): Alvo {
    const t: Traco[] = l.map((q) => traco(q)), vao = 0.24, larg = t.reduce((n, q) => n + q.largo, 0) + vao * (t.length - 1); let x = cx - (larg * alto) / 2; const pontos: Alvo['pontos'] = [];
    for (const q of t) { for (const [a, b] of q.pontos) pontos.push({ x: x + a * alto, y: cy + (b - 0.5) * alto, foi: false }); x += (q.largo + vao) * alto; }
    return { t: l.join(''), pontos, certo };
  }
  private embaca(): void {
    const { x } = this; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, L, A); const g = x.createRadialGradient(L / 2, A * 0.45, 40, L / 2, A / 2, A * 0.72); g.addColorStop(0, '#e9f4f5'); g.addColorStop(1, '#cfe3e6'); x.fillStyle = g; x.globalAlpha = 0.95; x.fillRect(0, 0, L, A); x.globalAlpha = 1;
    for (let i = 0; i < 70; i++) { const r = 2 + Math.random() * 6; x.fillStyle = i % 2 ? '#ffffff88' : '#a9c8cd55'; x.beginPath(); x.ellipse(Math.random() * L, Math.random() * A, r, r * 1.25, 0, 0, 7); x.fill(); }
  }
  /** Os pontinhos que mostram o caminho. */
  private pinta(): void {
    const { x } = this; x.lineCap = 'round'; x.fillStyle = '#5f9fae'; const grosso = this.idade === 2 ? 4.5 : 9;
    for (const a of this.alvos) a.pontos.forEach((q, i) => { if (i % (this.idade === 2 ? 1 : 2)) return; x.beginPath(); x.arc(q.x, q.y, grosso, 0, 7); x.fill(); });
    this.mudou = true;
  }
  private gesto() {
    if (this.agora !== 'escreve') return null; const a = this.alvos.find((q) => q.certo)!, i = a.pontos.findIndex((q) => !q.foi); if (i < 0) return null; const w = (q: { x: number; y: number }) => v3((q.x / L - 0.5) * ESPELHO.l, ESPELHO.y + (0.5 - q.y / A) * ESPELHO.a, 0.02);
    return { de: w(a.pontos[i]), para: w(a.pontos[Math.min(a.pontos.length - 1, i + 9)]) };
  }
  private async escreve(): Promise<void> {
    const { p, c, idade } = this; this.prepara(); this.embaca(); this.pinta(); p.dica(this.texto);
    if (this.rodada) { c.som.fx('sopro', 0.25, 0.9); await c.anima(0.5, (k) => { this.alfa = k; }); } this.alfa = 1;
    this.agora = 'escreve'; if (!this.rodada) this.diz(['cu_e_dedo', 'cu_e_palavra', 'cu_e_pergunta'][idade], 0);
    let certo: Alvo | undefined;
    await p.ate(() => {
      const f = (a: Alvo) => a.pontos.filter((q) => q.foi).length / a.pontos.length, ruim = this.alvos.find((a) => !a.certo && f(a) > 0.45);
      if (ruim) { this.erros++; c.som.nao(); p.a('capi').c.negar(); this.diz('cu_e_quase', 3); for (const a of this.alvos) for (const q of a.pontos) q.foi = false; this.embaca(); this.pinta(); this.antes = null; return false; }
      certo = this.alvos.find((a) => a.certo && f(a) > 0.93); return !!certo;
    });
    this.agora = ''; c.som.brilho(); p.dica('');
    // o vapor some de vez e ela aparece fazendo graça
    await c.anima(0.55, (k) => { const { x } = this; x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(L / 2, A / 2, k * A * 0.75, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; this.mudou = true; });
    p.faz(saco('cu_graca', ['palmas', 'danca', 'comemora', 'coca', 'olha'] as const), 'capi'); p.coracoes(p.a('capi'), 3); await p.espera(1.5);
  }
  /** O dedo limpa o vapor por onde passa. */
  private passa(px: number, py: number): void {
    if (this.agora !== 'escreve') return; const { p, x } = this, f = p.naFrente(0), d = { x: (f.x / ESPELHO.l + 0.5) * L, y: (0.5 - (f.y - ESPELHO.y) / ESPELHO.a) * A }, a = this.antes ?? d, r = this.idade === 2 ? 15 : 25, perto = this.idade === 2 ? 24 : this.idade ? 40 : 48; void px; void py;
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = r * 2; x.lineCap = 'round'; x.strokeStyle = VAPOR; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(d.x + 0.01, d.y); x.stroke(); x.globalCompositeOperation = 'source-over'; this.mudou = true;
    const n = Math.max(1, Math.ceil(Math.hypot(d.x - a.x, d.y - a.y) / 14)); let novos = 0;
    for (let k = 0; k <= n; k++) { const qx = a.x + ((d.x - a.x) * k) / n, qy = a.y + ((d.y - a.y) * k) / n; for (const t of this.alvos) for (const q of t.pontos) if (!q.foi && Math.hypot(q.x - qx, q.y - qy) < perto) { q.foi = true; novos++; } }
    if (novos && this.p.t - this.rangeu > 0.35) { this.rangeu = this.p.t; this.c.som.fx('esponja', 0.12, 1.5 + Math.random() * 0.3); }
    this.antes = d;
  }
  private rangeu = -9;
  private quadro(dt: number): void { void dt; const m = this.placa.material as THREE.MeshBasicMaterial; m.opacity = this.alfa; if (this.mudou) { this.mudou = false; this.pano.needsUpdate = true; } }
}
