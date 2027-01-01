/** Capítulo 2, o conserto da nave do Leleco: girar os parafusos com o dedo, sintonizar o rádio (a onda dela igual à pontilhada) e encher o tanque de luz de estrela até o número pedido. */
import * as THREE from 'three';
import { economia, Obra } from '../../festas/obra';
import { etiqueta, inteiro, macio, v3, type Gesto } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele } from '../jogos/base';
import { Nave } from '../nave';
import { antes, depois } from './conserto-cena';
import type { Roteiro } from './roteiros';

const { PI, sin, abs, min, max, hypot, atan2 } = Math, { clamp } = THREE.MathUtils;
/** O meio do painel e o tamanho dele. */
const MEIO = v3(0, 2.66, -0.9), LARGO = 3.02, ALTO = 2.86, FRENTE = 0.09;
/** Onde fica cada parafuso, conforme quantos são. */
const ONDE: Record<number, [number, number][]> = { 3: [[0, 0.62], [-0.72, -0.5], [0.72, -0.5]], 4: [[-0.7, 0.62], [0.7, 0.62], [-0.7, -0.62], [0.7, -0.62]], 5: [[-0.84, 0.7], [0.84, 0.7], [0, 0], [-0.84, -0.7], [0.84, -0.7]] };
interface Parafuso { g: THREE.Group; cabeca: THREE.Object3D; luz: THREE.Mesh; volta: number; pronto: boolean; x: number; y: number }
interface Botao { g: THREE.Group; k: number; x: number; y: number; quer: number }

/** O parafuso dourado de seis lados, com a marca que mostra que ele girou. */
function parafuso(): THREE.Group {
  const o = new Obra();
  o.cor(0xe7a92f, 0.28).tubo(0.3, 0.33, 0.14, 0, 0, 0, PI / 2, 0, 0, 6).cor(0xf6c64c, 0.25).tubo(0.235, 0.27, 0.05, 0, 0, 0.14, PI / 2, 0, 0, 6);
  o.cor(0x6b3a14, 0.7).cubo(0.34, 0.07, 0.02, 0, -0.035, 0.19, 0, 0, 0, 0.01).cubo(0.07, 0.34, 0.02, 0, -0.17, 0.19, 0, 0, 0, 0.01).cor(0xe2574b, 0.4).bola(0.035, 0, 0.12, 0.2, 1, 1, 0.5);
  return o.fecha();
}
const anel = (r: number, cor: number, op = 1): THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial> => new THREE.Mesh(new THREE.RingGeometry(r, r + 0.065, 48, 1, PI / 2, -PI * 2), new THREE.MeshBasicMaterial({ color: cor, transparent: op < 1, opacity: op, toneMapped: false, side: THREE.DoubleSide }));

export class Conserto extends RodadaDele {
  /** 0 parafusos, 1 rádio, 2 tanque. */
  etapa = 0;
  private readonly painel = new THREE.Group(); private folha = new THREE.Group(); private readonly nave = new Nave();
  private readonly paras: Parafuso[] = []; private volta = 1.3; private pega: Parafuso | null = null; private giro = 0; private andou = 0; private clique = 0;
  private readonly botoes: Botao[] = []; private arrasta: Botao | null = null; private tela: CanvasRenderingContext2D | null = null; private visor: THREE.CanvasTexture | null = null; private certo = 0; private ondas = 0; private quantas = 2;
  private agua: THREE.Mesh | null = null; private cheio = 0; private quer = 5; private enche = false; private placa: ReturnType<typeof etiqueta> | null = null; private valvula: THREE.Group | null = null; private esvazia = false; private ultimo = 0; private goles = 0;
  private fumaca = 0;

  constructor(p: Palco) {
    super(p, [-1.0, -0.02, 0.42], [0.98, 0.3, -0.5], 0.62, [], 0.8);
    const n = p.nivel; this.tolera = [2, 5]; this.lulu.jeito = 'senta';
    const pf = [3, 4, 5][n]; this.quantas = [2, 2, 3][n]; this.total = pf + this.quantas + [2, 2, 3][n]; p.meta(0, this.total);
    // a nave pousada logo atrás, meio tortinha: dela sai o painel
    this.nave.pouso = 1; this.nave.flutua = 0; const c = this.nave.g; c.position.set(0.1, 0, -3.3); c.rotation.set(0, 0.2, -0.05); c.scale.setScalar(1.28); this.g.add(c);
    if (economia.leve) c.traverse((o) => { o.castShadow = false; });
    this.painel.position.copy(MEIO); this.g.add(this.painel);
    const o = new Obra();
    o.cor(0xf2bf4a, 0.35).cubo(LARGO + 0.16, ALTO + 0.16, 0.14, 0, -ALTO / 2 - 0.08, -0.05, 0, 0, 0, 0.3).cor(0xfff1d9, 0.6).cubo(LARGO, ALTO, 0.16, 0, -ALTO / 2, -0.03, 0, 0, 0, 0.26);
    for (const s of [-1, 1]) o.cor(0xa795d6, 0.5).cubo(0.16, MEIO.y - ALTO / 2 + 0.1, 0.16, s * 1.05, -MEIO.y, -0.08, 0, 0, 0, 0.06).cor(0x8d7bc4, 0.5).cubo(0.4, 0.09, 0.42, s * 1.05, -MEIO.y, -0.05, 0, 0, 0, 0.04);
    for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const) o.cor(0xe7a92f, 0.3).bola(0.055, x * (LARGO / 2 - 0.17), y * (ALTO / 2 - 0.17), 0.06, 1, 1, 0.55);
    // a mangueira que liga o painel na nave
    for (let i = 0; i < 9; i++) { const a = (q: number): [number, number, number] => { const k = q / 9; return [1.25 - 0.25 * k, 0.1 - 1.5 * sin(k * PI) * 0.5 - 0.6 * k, -0.1 - 1.7 * k]; }; o.cor(i % 2 ? 0x39b3a6 : 0x2b9489, 0.6).barra(a(i), a(i + 1), 0.07, 0.07, 10); }
    this.painel.add(o.fecha(), this.folha);
    this.monta();
  }
  vista() { return { alvo: v3(0, 2.1, -0.4), l: 3.65, a: 4.75, de: v3(0, 0.12, 1) }; }

  /* ---------- as três tarefas ---------- */
  private monta(): void {
    const f = this.folha; f.position.z = FRENTE; f.scale.setScalar(0.001); this.preso = 0.5;
    this.anima(0.45, (k) => f.scale.setScalar(max(0.001, macio(k)))); this.m.som.fx('range1', 0.16, 1.3);
    if (this.etapa === 0) this.parafusos(); else if (this.etapa === 1) this.radio(); else this.tanque();
    this.p.fala(`pc_conserto${this.etapa + 1}`);
  }
  private proxima(): void {
    this.preso = 1.5; this.late('feliz'); this.ela.c.agir('palmas'); this.nave.sacode(0.4);
    const velha = this.folha; this.anima(0.3, (k) => velha.scale.setScalar(max(0.001, 1 - k * k)), () => { velha.removeFromParent(); this.solta(velha); this.folha = new THREE.Group(); this.painel.add(this.folha); this.etapa++; this.monta(); }, 0.75);
  }
  private solta(g: THREE.Object3D): void { g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry.type !== 'PlaneGeometry') m.geometry.dispose(); }); }

  private parafusos(): void {
    const n = this.nivel, l = ONDE[[3, 4, 5][n]], molde = parafuso(); this.volta = [1, 1.5, 2][n] + this.p.fase * 0.04;
    for (const [x, y] of l) {
      const g = new THREE.Group(), fundo = new Obra(); fundo.cor(0x39b3a6, 0.5).tubo(0.52, 0.52, 0.05, 0, 0, -0.01, PI / 2, 0, 0, 32).cor(0x1f7c74, 0.7).tubo(0.36, 0.36, 0.02, 0, 0, 0.045, PI / 2, 0, 0, 28);
      const cabeca = molde.clone(), trilho = anel(0.41, 0xffffff, 0.35), luz = anel(0.41, 0xffd75a); trilho.position.z = 0.055; luz.position.z = 0.062; luz.geometry.setDrawRange(0, 0);
      cabeca.position.z = 0.26; cabeca.rotation.z = -0.6 - Math.random(); g.add(fundo.fecha(), trilho, luz, cabeca); g.position.set(x, y, 0); this.folha.add(g);
      this.paras.push({ g, cabeca, luz, volta: 0, pronto: false, x, y });
    }
  }
  /** Gira o parafuso um tanto (em voltas): entra na parede, acende a roda de luz e faz clique. */
  private aperta(q: Parafuso, v: number): void {
    if (q.pronto || v <= 0) return;
    q.volta = min(this.volta, q.volta + v); const k = q.volta / this.volta;
    q.cabeca.rotation.z -= v * PI * 2; q.cabeca.position.z = 0.26 - 0.2 * k; q.luz.geometry.setDrawRange(0, Math.round(48 * k) * 6); this.parada = 0;
    if ((this.clique += v) > 0.12) { this.clique = 0; this.m.som.fx('tique', 0.3, 0.9 + k * 0.7); }
    if (k >= 1) { q.pronto = true; this.pega = null; this.anima(0.3, (w) => q.g.scale.setScalar(1 + sin(w * PI) * 0.12)); this.acertou(this.noMundo(q.x, q.y, 0.3)); this.m.som.fx('toc', 0.4, 1.2); if (this.paras.every((x) => x.pronto)) this.proxima(); }
  }

  private radio(): void {
    const o = new Obra();
    o.cor(0x2b2f52, 0.5).cubo(2.66, 1.42, 0.08, 0, -0.16, 0, 0, 0, 0, 0.14).cor(0x39b3a6, 0.5).cubo(2.5, 0.16, 0.05, 0, -0.66, 0, 0, 0, 0, 0.07);
    if (this.nivel) o.cubo(2.5, 0.16, 0.05, 0, -1.14, 0, 0, 0, 0, 0.07);
    const c = document.createElement('canvas'); c.width = 448; c.height = 232; this.tela = c.getContext('2d')!; this.visor = new THREE.CanvasTexture(c); this.visor.colorSpace = THREE.SRGBColorSpace;
    const v = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 1.28), new THREE.MeshBasicMaterial({ map: this.visor, toneMapped: false })); v.position.set(0, 0.55, 0.055); this.folha.add(o.fecha(), v);
    (this.nivel ? [-0.58, -1.06] : [-0.7]).forEach((y, i) => {
      const b = new Obra(); b.cor(i ? 0xf0973c : 0xe2574b, 0.35).tubo(0.23, 0.25, 0.12, 0, 0, 0, PI / 2, 0, 0, 28).cor(0xffffff, 0.5);
      // o desenho do botão: onda alta em um, onda larga no outro
      if (i) b.barra([-0.11, 0, 0.15], [0.11, 0, 0.15], 0.024).barra([0.11, 0, 0.15], [0.05, 0.055, 0.15], 0.022).barra([0.11, 0, 0.15], [0.05, -0.055, 0.15], 0.022).barra([-0.11, 0, 0.15], [-0.05, 0.055, 0.15], 0.022).barra([-0.11, 0, 0.15], [-0.05, -0.055, 0.15], 0.022);
      else b.barra([0, -0.11, 0.15], [0, 0.11, 0.15], 0.024).barra([0, 0.11, 0.15], [0.055, 0.05, 0.15], 0.022).barra([0, 0.11, 0.15], [-0.055, 0.05, 0.15], 0.022).barra([0, -0.11, 0.15], [0.055, -0.05, 0.15], 0.022).barra([0, -0.11, 0.15], [-0.055, -0.05, 0.15], 0.022);
      const g = b.fecha(); g.position.z = 0.05; this.folha.add(g); this.botoes.push({ g, k: 0.5, x: 0, y, quer: 0.5 });
    });
    this.sintonia();
  }
  /** Uma onda nova para imitar, sempre longe de onde o botão está. */
  private sintonia(): void {
    for (const b of this.botoes) { let q = b.k; for (let i = 0; i < 30 && abs(q - b.k) < 0.28; i++) q = 0.08 + Math.random() * 0.84; b.quer = q; }
    this.certo = 0; this.pinta();
  }
  private folga(): number { return [0.085, 0.07, 0.05][this.nivel]; }
  private pinta(): void {
    const x = this.tela; if (!x) return; const L = 448, A = 232, onda = (a: number, l: number): void => { x.beginPath(); for (let i = 0; i <= L; i += 4) { const y = A / 2 - sin((i / L) * PI * 2 * (1.2 + (1 - l) * 3.4) + this.t * 0) * (14 + a * 82); if (i) x.lineTo(i, y); else x.moveTo(i, y); } x.stroke(); };
    const [a, l] = [this.botoes[0], this.botoes[1]], perto = this.botoes.every((b) => abs(b.k - b.quer) < this.folga());
    x.fillStyle = perto ? '#15573f' : '#1b2250'; x.fillRect(0, 0, L, A); x.strokeStyle = 'rgba(255,255,255,.09)'; x.lineWidth = 2; for (let i = 32; i < L; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, A); x.stroke(); } for (let i = 36; i < A; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(L, i); x.stroke(); }
    x.lineCap = 'round'; x.lineJoin = 'round'; x.setLineDash([2, 17]); x.lineWidth = 10; x.strokeStyle = '#ffd75a'; onda(a.quer, l?.quer ?? 0.5); x.setLineDash([]); x.lineWidth = 9; x.strokeStyle = perto ? '#8dffc0' : '#4fe0d0'; onda(a.k, l?.k ?? 0.5);
    this.visor!.needsUpdate = true; for (const b of this.botoes) b.g.position.set((b.x = (b.k - 0.5) * 2.2), b.y, 0.05);
  }

  private tanque(): void {
    const o = new Obra();
    o.cor(0xa795d6, 0.5).tubo(0.5, 0.56, 0.16, -0.6, -1.16, 0.14, 0, 0, 0, 30).tubo(0.5, 0.46, 0.14, -0.6, 1.03, 0.14, 0, 0, 0, 30);
    for (let i = 0; i <= 10; i++) o.cor(i % 5 ? 0x8a6a4e : 0x4a2a18, 0.8).cubo(i % 5 ? 0.13 : 0.22, 0.028, 0.02, -0.01 + (i % 5 ? 0.065 : 0.11), -1 + i * 0.2 - 0.014, 0.06);
    this.folha.add(o.fecha());
    const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.06, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.28, roughness: 0.12, depthWrite: false })); vidro.position.set(-0.6, 0, 0.14); vidro.renderOrder = 4;
    this.agua = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 1, 28), new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xffa11f, emissiveIntensity: 0.55, roughness: 0.3 })); this.folha.add(this.agua, vidro);
    for (const q of [0, 5, 10]) { const e = etiqueta(String(q), 0.34, 0.26); e.position.set(0.39, -1 + q * 0.2, 0.07); this.folha.add(e); }
    const c = new Obra(); c.cor(0x39b3a6, 0.5).cubo(0.86, 0.72, 0.08, 0.99, 0.42, 0, 0, 0, 0, 0.12).cor(0xffffff, 0.7).cubo(0.74, 0.6, 0.04, 0.99, 0.48, 0.06, 0, 0, 0, 0.08); this.folha.add(c.fecha());
    this.placa = etiqueta(' ', 0.72, 0.5); this.placa.position.set(0.99, 0.78, 0.13); this.folha.add(this.placa);
    const v = new Obra(); v.cor(0x8d7bc4, 0.5).tubo(0.4, 0.43, 0.1, 0, 0, 0, PI / 2, 0, 0, 32).cor(0xf4c440, 0.35).forma(estrela(), 0.1, 0, 0, 0.1, 0, 0, 0, 0.3, 0.03); this.valvula = v.fecha(); this.valvula.position.set(0.98, -0.52, 0.02); this.folha.add(this.valvula);
    this.cheio = 0; this.pede();
  }
  private pede(): void {
    const n = this.nivel; for (let i = 0; i < 20; i++) { this.quer = inteiro(3, 9); if (this.quer !== this.ultimo) break; } this.ultimo = this.quer;
    const q = this.quer, a = n === 2 ? inteiro(1, 9 - min(8, q - 1)) + 0 : inteiro(1, q - 1);
    this.placa!.userData.muda(n === 0 ? String(q) : n === 1 ? `${a} + ${q - a}` : `${q + a} − ${a}`); this.m.som.fx('papel', 0.2, 1.2); this.esvazia = false; this.nivela();
  }
  private nivela(): void { const h = max(0.012, this.cheio * 0.2); this.agua!.scale.y = h; this.agua!.position.set(-0.6, -1 + h / 2, 0.14); }
  /** Largou o botão (ou passou do ponto): confere. */
  private confere(): void {
    const d = this.cheio - this.quer, folga = [0.62, 0.5, 0.42][this.nivel];
    if (abs(d) <= folga) {
      this.cheio = this.quer; this.nivela(); this.goles++; this.preso = 1.25; this.acertou(this.noMundo(-0.6, -1 + this.cheio * 0.2, 0.5)); this.nave.sacode(0.35); this.m.som.fx('motor', 0.16, 1.2);
      if (this.feito >= this.total) { this.late('feliz'); return; }
      this.depois(0.6, () => { this.esvazia = true; }); this.depois(1.15, () => this.pede());
    } else if (d > folga) { this.enche = false; this.preso = 0.8; this.errou(this.valvula!); this.esvazia = true; }
  }

  /* ---------- dedo ---------- */
  private noMundo(x: number, y: number, z = 0): THREE.Vector3 { return v3(MEIO.x + x, MEIO.y + y, MEIO.z + FRENTE + z); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (this.etapa === 0) {
      if (tipo === 'desce') { this.pega = this.perto(d, this.paras.filter((q) => !q.pronto), (q) => this.noMundo(q.x, q.y, 0.15), 92); this.andou = 0; if (this.pega) this.giro = this.angulo(d); return; }
      const q = this.pega; if (!q) return;
      if (tipo === 'anda') { let a = this.angulo(d) - this.giro; a = atan2(sin(a), Math.cos(a)); this.giro += a; this.andou += abs(a); if (abs(a) < 1.6) this.aperta(q, abs(a) / (PI * 2)); return; }
      // só tocou, sem rodar o dedo: também vale, aos pouquinhos
      if (this.andou < 0.25) { let foi = 0; const passo = 0.25; this.anima(0.22, (k) => { const v = macio(k) * passo - foi; foi += v; this.aperta(q, v); }); } this.pega = null;
    } else if (this.etapa === 1) {
      if (tipo === 'desce') { const [a] = this.p.tela(this.noMundo(-1.1, 0)), [b] = this.p.tela(this.noMundo(1.1, 0)); this.arrasta = this.perto(d, this.botoes, (q) => { const e = this.noMundo(q.x, q.y); const [, y] = this.p.tela(e); return abs(y - d.y) < 44 && d.x > a - 30 && d.x < b + 30 ? this.noMundo(clamp(((d.x - a) / (b - a)) * 2.2 - 1.1, -1.1, 1.1), q.y) : e; }, 70); }
      if (this.arrasta && tipo !== 'sobe') { const [a] = this.p.tela(this.noMundo(-1.1, 0)), [b] = this.p.tela(this.noMundo(1.1, 0)); const q = clamp((d.x - a) / (b - a), 0, 1); if (abs(q - this.arrasta.k) > 0.03 && (this.clique += abs(q - this.arrasta.k)) > 0.06) { this.clique = 0; this.m.som.fx('tique', 0.14, 0.8 + q); } this.arrasta.k = q; this.parada = 0; this.pinta(); }
      if (tipo === 'sobe') this.arrasta = null;
    } else {
      if (tipo === 'desce' && this.perto(d, [1], () => this.noMundo(0.98, -0.52, 0.1), 84)) { this.enche = true; this.esvazia = false; }
      if (tipo === 'sobe' && this.enche) { this.enche = false; this.confere(); }
    }
  };
  /** O ângulo do dedo em volta do parafuso, na tela. */
  private angulo(d: Dedo): number { const [x, y] = this.p.tela(this.noMundo(this.pega!.x, this.pega!.y, 0.15)); return hypot(d.x - x, d.y - y) < 6 ? this.giro : atan2(d.y - y, d.x - x); }
  gesto(): Gesto | null {
    if (this.etapa === 0) { const q = this.paras.find((x) => !x.pronto); return q ? { de: this.noMundo(q.x + 0.34, q.y - 0.13, 0.2), ate: this.noMundo(q.x - 0.34, q.y - 0.13, 0.2) } : null; }
    if (this.etapa === 1) { const b = this.botoes.find((q) => abs(q.k - q.quer) >= this.folga() * 0.8); return b ? { de: this.noMundo(b.x, b.y, 0.1), ate: this.noMundo((b.quer - 0.5) * 2.2, b.y, 0.1) } : null; }
    return { de: this.noMundo(0.98, -0.52, 0.15) };
  }
  protected roda(dt: number): void {
    this.nave.passo(dt);
    if (this.etapa === 1 && this.botoes.length) {
      const ok = this.botoes.every((b) => abs(b.k - b.quer) < this.folga());
      if (ok && this.preso <= 0 && (this.certo += dt) > (this.arrasta ? 0.55 : 0.2)) {
        this.certo = 0; this.arrasta = null; for (const b of this.botoes) b.k = b.quer; this.pinta(); this.ondas++; this.preso = 1; this.acertou(this.noMundo(0, 0.55, 0.3));
        if (this.ondas >= this.quantas) { this.p.fala('pc_radio'); this.proxima(); } else this.depois(0.8, () => this.sintonia());
      } else if (!ok) this.certo = 0;
    }
    if (this.etapa === 2 && this.agua) {
      if (this.enche) { this.cheio = min(10, this.cheio + dt * [2.1, 2.7, 3.4][this.nivel]); this.parada = 0; if ((this.clique += dt) > 0.13) { this.clique = 0; this.m.som.fx('gloc', 0.16, 0.8 + this.cheio * 0.09); } this.nivela(); if (this.cheio > this.quer + [0.62, 0.5, 0.42][this.nivel]) this.confere(); }
      else if (this.esvazia && this.cheio > 0) { this.cheio = max(0, this.cheio - dt * 14); this.nivela(); }
      this.valvula!.scale.setScalar(this.enche ? 0.9 : 1 + sin(this.t * 3) * 0.025);
    }
    // enquanto não fica pronta, a nave solta uma fumacinha
    if (!this.acabando && !economia.leve && (this.fumaca -= dt) < 0) { this.fumaca = 0.5; this.m.solta('espuma', v3(-1.3 + Math.random() * 0.2, 3.5, -3.2), 0.14, v3(0.05, 0.6, 0), 1.3, -0.1); }
  }
  override acaba(): void { super.acaba(); this.nave.dispose(); this.visor?.dispose(); }
  /** Só nos testes: quem segura o dedo no tanque solta na hora certa. */
  solta_(): boolean { return this.etapa === 2 && this.enche && this.cheio >= this.quer; }
}
function estrela(): THREE.Shape { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.48 : 1, a = PI / 2 + (i * PI) / 5; if (i) s.lineTo(Math.cos(a) * r, sin(a) * r); else s.moveTo(Math.cos(a) * r, sin(a) * r); } s.closePath(); return s; }
export const conserto: Roteiro = { elenco: ['leleco'], musica: 'jogo', cria: (p) => new Conserto(p), antes, depois };
