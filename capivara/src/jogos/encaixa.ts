/** Presentes do Noel: os presentes caem no baú do trenó e a criança encaixa (arrasta, toca para girar, puxa para soltar). Fileira cheia ganha fita e voa para o saco do Papai Noel. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bracoNoel, noel } from '../festas/noel';
import { presente } from '../festas/natal';
import { estrela, Obra, solta3D } from '../festas/obra';
import { Ator, escalaDela, puxa, suave } from './ator';
import type { Dedo, Jogo, Palco, Partida } from './nucleo';
import { terreiro } from './terreiro';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type Cel = [number, number];
/** Os presentes: do menorzinho aos sete de quatro caixas. */
const F: Cel[][] = [
  [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]],
];
const CORES = [0xe7a93c, 0xd9707f, 0x4a86c8, 0x3f9a62, 0xc9474a, 0x46a3ab, 0x8b69bd, 0xdf8648, 0x3f9a62, 0xc9474a, 0x4a86c8].map((c) => new THREE.Color(c));
const NIVEL = [
  { w: 6, h: 8, quais: [0, 1, 1, 2, 3, 3, 4], ajuda: 0.85, cai: [1.15, 0.8], pousa: 0.8, metas: [2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8] },
  { w: 7, h: 11, quais: [1, 2, 3, 4, 4, 5, 6, 7, 8], ajuda: 0.5, cai: [0.78, 0.5], pousa: 0.6, metas: [4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 12] },
  { w: 8, h: 12, quais: [4, 5, 6, 7, 8, 9, 10], ajuda: 0.15, cai: [0.55, 0.24], pousa: 0.5, metas: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18] },
] as const;
/** Largura do baú (o tamanho da caixinha sai daqui) e altura do chão do baú. */
const LARGO = 2.28;
const FUNDO = 0.42;
const TETO = 160;
/** Os dois ficam atrás do baú, espiando por cima dele. */
const FUNDOS = -0.86;

const gira = (l: Cel[]): Cel[] => { const m = Math.max(...l.map(([x]) => x)); return l.map(([x, y]) => [y, m - x]); };
const lado = (l: Cel[]) => Math.max(...l.map(([x]) => x)) + 1;
/** Uma caixinha: lugar na grade, lugar que aparece, embalo da queda, amassadinho e voo para o saco. */
interface Caixa { cor: number; x: number; y: number; px: number; py: number; v: number; amassa: number; voo: number; de: THREE.Vector3 }

export const encaixa: Jogo = { id: 'encaixa', tipo: 'pensar', abre: 1, natal: true, nome: 'Presentes do Noel', foco: 30, icone: 'j_encaixa', cria: (p) => new Encaixe(p), objeto: () => { const o = new Obra(); presente(o, 0, 0, 0, 1, 0.8, 1, 0.5, 0xc9474a, 0xf6d27a); return o.fecha(); } };

/** Geometrias das caixinhas, iguais para todas as partidas. */
let formas: { caixa: THREE.BufferGeometry; fita: THREE.BufferGeometry } | null = null;
function moldes() {
  if (formas) return formas;
  const fita: THREE.BufferGeometry[] = [new RoundedBoxGeometry(0.17, 0.965, 0.965, 1, 0.03), new RoundedBoxGeometry(0.965, 0.17, 0.965, 1, 0.03), new THREE.SphereGeometry(0.105, 8, 6).scale(1, 1, 0.7).translate(0, 0, 0.48)];
  for (const l of [1, -1]) fita.push(new THREE.SphereGeometry(0.13, 8, 6).scale(1.25, 0.72, 0.5).rotateZ(0.5 * l).translate(0.16 * l, 0.075, 0.47));
  return (formas = { caixa: new RoundedBoxGeometry(0.94, 0.94, 0.94, 2, 0.12), fita: mergeGeometries(fita.map((g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; })) });
}

export class Encaixe implements Partida {
  estado: 'entra' | 'cai' | 'fita' | 'cheio' | 'festa' = 'entra';
  linhas = 0;
  cheios = 0;
  readonly regra: (typeof NIVEL)[number];
  readonly grade: (Caixa | null)[][];
  /** O presente que está caindo: formato, coluna e linha do canto de baixo. */
  peca = { f: 0, cel: [] as Cel[], x: 0, y: 0, px: 0, py: 0 };
  prox = 0;
  readonly meta: number;
  private readonly s: number;
  private readonly topo: number;
  private readonly caixas: THREE.InstancedMesh;
  private readonly fitas: THREE.InstancedMesh;
  private readonly sombra: THREE.InstancedMesh;
  private readonly faixa: THREE.InstancedMesh;
  private readonly tudo = new THREE.Group();
  private readonly feitas: THREE.Object3D[] = [];
  private readonly bracos: THREE.Object3D[];
  private readonly papai = new THREE.Group();
  private readonly bolsa = new THREE.Group();
  private readonly ela: Ator;
  private readonly neve: THREE.Points;
  private readonly ceu: THREE.CanvasTexture;
  private readonly antes: { fundo: THREE.Scene['background']; nevoa: THREE.Scene['fog'] };
  private readonly botoes = document.createElement('div');
  private readonly voando: Caixa[] = [];
  private cheias: number[] = [];
  private t = 0;
  private acum = 0;
  private parada = 0;
  private solta = false;
  private seguidas = 0;
  private contente = 0;
  private sobe = 0;
  private falou = -9;
  private pegou: { x: number; y: number; col: number; t: number; mexeu: boolean; soltou: boolean } | null = null;
  private repete = 0;
  private ensina = 0;
  private readonly m4 = new THREE.Matrix4();

  constructor(readonly p: Palco) {
    const { m, nivel, fase } = p;
    const R = (this.regra = NIVEL[nivel]);
    this.grade = Array.from({ length: R.h }, () => Array<Caixa | null>(R.w).fill(null));
    this.meta = R.metas[fase];
    const s = (this.s = LARGO / R.w);
    this.topo = FUNDO + R.h * s;
    p.meta(0, this.meta);
    this.ensina = p.primeira ? 3 : 0;

    // de noite, com neve: o quintal de dia sai de cena
    this.antes = { fundo: m.cena.background, nevoa: m.cena.fog };
    terreiro().grupo.visible = false;
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const x = c.getContext('2d')!;
    const g = x.createLinearGradient(0, 0, 0, 256);
    ([[0, '#25305f'], [0.45, '#4a5a99'], [0.75, '#8d92c6'], [1, '#c3bfe0']] as const).forEach(([k, q]) => g.addColorStop(k, q));
    x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    this.ceu = new THREE.CanvasTexture(c); this.ceu.colorSpace = THREE.SRGBColorSpace;
    m.cena.background = this.ceu; m.cena.fog = null;
    m.sol.position.set(2.6, 6.5, 6.5); m.sol.target.position.set(0, 2.1, 0);
    Object.assign(m.sol.shadow.camera, { left: -2.6, right: 2.6, top: 3.6, bottom: -3.4, far: 18 }); m.sol.shadow.camera.updateProjectionMatrix();
    this.guarda(this.paisagem(), p.grupo); this.guarda(this.bau(), this.tudo);

    const { caixa, fita } = moldes();
    const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number) => { const i = new THREE.InstancedMesh(geo, mat, n); i.frustumCulled = false; i.count = 0; this.tudo.add(i); return i; };
    this.caixas = inst(caixa, new THREE.MeshStandardMaterial({ roughness: 0.5 }), TETO);
    this.caixas.castShadow = this.caixas.receiveShadow = true;
    for (let i = 0; i < TETO; i++) this.caixas.setColorAt(i, CORES[0]);
    this.fitas = inst(fita, new THREE.MeshStandardMaterial({ color: 0xfbe7b4, roughness: 0.4 }), TETO);
    this.fitas.instanceMatrix = this.caixas.instanceMatrix;
    this.sombra = inst(caixa, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false }), 4);
    this.faixa = inst(new RoundedBoxGeometry(1, 1, 1, 2, 0.08), new THREE.MeshStandardMaterial({ color: 0xffd667, roughness: 0.3, emissive: 0x7a5210, emissiveIntensity: 0.5 }), 4);

    // os dois espiam por cima do baú: ele entrega os presentes e ela torce
    const corpo = new Obra(); noel(corpo, true); this.guarda(corpo.fecha(), this.papai);
    this.bracos = [-1, 1].map((l) => { const o = new Obra(); bracoNoel(o); const b = new THREE.Group(); b.position.set(0.3 * l, 0.44, 0.06); this.guarda(o.fecha(), b); this.papai.add(b); return b; });
    this.papai.position.set(-0.56, this.topo - 0.3, FUNDOS); this.papai.scale.setScalar(1.06);
    this.tudo.add(this.papai);
    this.ela = new Ator(m.capi, escalaDela(m.capi, 0.66), true);
    this.ela.chao = this.topo - 0.42; this.ela.poe(0.68, FUNDOS + 0.05, -0.12);
    this.guarda(this.saco(), this.bolsa); this.bolsa.position.set(0.1, this.topo - 0.26, FUNDOS - 0.1); this.tudo.add(this.bolsa);
    m.capi.humor = 'feliz';
    p.grupo.add(this.tudo);

    const flocos = new Float32Array(270).map((_, i) => [Math.random() * 7 - 3.5, Math.random() * 7 - 0.5, Math.random() * 5 - 3.4][i % 3]);
    const ponto = document.createElement('canvas'); ponto.width = ponto.height = 32;
    const pt = ponto.getContext('2d')!; const rg = pt.createRadialGradient(16, 16, 2, 16, 16, 15); rg.addColorStop(0, '#fff'); rg.addColorStop(0.5, '#fffc'); rg.addColorStop(1, '#fff0'); pt.fillStyle = rg; pt.fillRect(0, 0, 32, 32);
    this.neve = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(flocos, 3)), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(ponto), size: 0.09, transparent: true, depthWrite: false, opacity: 0.9 }));
    this.neve.frustumCulled = false; p.grupo.add(this.neve);

    this.botoes.id = 'encaixa';
    const seta = (d: string) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`;
    this.botoes.innerHTML = `<button data-b="esq" aria-label="Esquerda">${seta('M29 9 14 24l15 15')}</button><button data-b="gira" aria-label="Girar">${seta('M37 25a13 13 0 1 1-4-10M35 6v10H25')}</button><button data-b="cai" aria-label="Soltar">${seta('M24 8v26M12 24l12 12 12-12')}</button><button data-b="dir" aria-label="Direita">${seta('m19 9 15 15-15 15')}</button>`;
    this.botoes.querySelectorAll<HTMLElement>('button').forEach((b) => {
      b.onpointerdown = (e) => { e.preventDefault(); this.manda(b.dataset.b!); if (b.dataset.b === 'esq' || b.dataset.b === 'dir') { clearInterval(this.repete); let n = 0; this.repete = window.setInterval(() => { if (++n > 2) this.manda(b.dataset.b!); }, 105); } };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => clearInterval(this.repete);
    });
    document.querySelector('#ui')!.append(this.botoes); document.body.classList.add('com-encaixa');
    addEventListener('keydown', this.tecla);

    this.prox = this.sorteia(); this.chega();
    this.fala('noel', p.primeira ? 'n_ajuda' : 'ho');
  }
  private guarda(o: THREE.Object3D, pai: THREE.Object3D): void { this.feitas.push(o); pai.add(o); }

  /* ---------- cenário ---------- */
  private paisagem(): THREE.Group {
    const o = new Obra();
    o.cor(0xfff3cf, 0.8, 'liso', 0.9).bola(0.62, 2.1, 5.9, -8, 1, 1, 0.4, 0, 0, 0, 24).halo(2.1, 5.9, -7.9, 0xffe9b0, 4.2, 0, 0.42);
    for (let i = 0; i < 34; i++) o.halo(o.s(-4.6, 4.6), o.s(2.2, 7.6), -7.6, 0xffffff, o.s(0.1, 0.24), o.s(0.05, 0.95), 0.9);
    for (const [x, y, z, r, c] of [[-3.2, -1.5, -7, 3.1, 0xc9d2ee], [3.0, -1.9, -6.4, 3.4, 0xd5dcf3], [0.2, -2.7, -4.6, 3.6, 0xe6ebf8]] as const) o.cor(c, 1, 'pedra').bola(r, x, y, z, 1.35, 0.72, 0.6, 0, 0, 0, 30);
    o.cor(0xf3f5fc, 1, 'pedra').bola(4.2, 0, -1.02, -0.4, 1, 0.24, 0.7, 0, 0, 0, 40);
    // pinheiros com neve nos galhos
    for (const [x, y, z, h] of [[-2.5, 0.2, -4.2, 1.9], [2.55, 0.1, -4.0, 1.6], [-1.75, 0.0, -2.6, 1.15], [1.95, -0.05, -2.2, 1.25], [3.4, 0.35, -5.4, 2.1], [-3.7, 0.4, -5.6, 2.2]]) o.em(x, y, z, () => {
      o.cor(0x6b4329, 0.9, 'madeira').tubo(0.08, 0.1, 0.4, 0, 0, 0, 0, 0, 0, 8);
      for (let k = 0; k < 4; k++) { const r = 0.62 - k * 0.14, a = 0.28 + k * 0.3; o.cor([0x2f6b52, 0x37795c, 0x3f8565, 0x4a9170][k], 0.95, 'pano').tubo(0.02, r, 0.5, 0, a, 0, 0, 0, 0, 14).cor(0xf4f7ff, 1, 'pedra').tubo(0.015, r * 0.62, 0.3, 0, a + 0.215, 0, 0, 0, 0, 14); }
    }, 0, h / 1.6);
    const g = o.fecha(); g.traverse((q) => { q.castShadow = false; }); return g;
  }
  /** O baú vermelho do trenó, com friso dourado, luzinhas e esquis. */
  private bau(): THREE.Group {
    const o = new Obra(); const { s, topo } = this; const { w } = this.regra; const m = LARGO / 2; const alt = topo - FUNDO; const z = -s / 2 - 0.05;
    for (let i = 0; i < w; i++) o.cor(i % 2 ? 0x46558f : 0x3c4a82, 0.95, 'pano').cubo(s, alt + 0.02, 0.05, (i - (w - 1) / 2) * s, FUNDO - 0.01, z, 0, 0, 0, 0.004);
    const f = s + 0.16;
    for (const l of [1, -1]) {
      o.cor(0xb5303a, 0.45).cubo(0.17, alt + 0.16, f, (m + 0.085) * l, FUNDO - 0.08, 0, 0, 0, 0, 0.05).cor(0xf1c04d, 0.3, 'liso', 0.12).cubo(0.055, alt + 0.1, 0.03, (m + 0.085) * l, FUNDO, f / 2, 0, 0, 0, 0.014);
      o.cor(0xf6f8ff, 1, 'pedra').bola(0.13, (m + 0.085) * l, topo + 0.09, 0, 1.1, 0.6, 1.5).cor(0xf1c04d, 0.25, 'liso', 0.15).bola(0.075, (m + 0.085) * l, topo + 0.19, 0.04);
      for (let i = 0; i < 9; i++) { const c = [0xffd35a, 0x74d58c, 0x7fc0ff, 0xff8f86][i % 4]; o.cor(c, 0.25, 'liso', 0.9, 0.08 + i * 0.1).bola(0.036, (m + 0.085) * l, FUNDO + 0.16 + (alt - 0.2) * (i / 8), f / 2 + 0.035, 1, 1.25, 1, 0, 0, 0, 10).halo((m + 0.085) * l, FUNDO + 0.16 + (alt - 0.2) * (i / 8), f / 2 + 0.07, c, 0.2, 0.08 + i * 0.1, 0.5); }
      // esqui
      o.cor(0xf1c04d, 0.28, 'liso', 0.14).fio([[-m - 0.12, 0.02, 0.2 * l], [-0.6, -0.04, 0.2 * l], [0.6, -0.04, 0.2 * l], [m + 0.1, 0.0, 0.2 * l], [m + 0.36, 0.16, 0.2 * l], [m + 0.32, 0.36, 0.2 * l], [m + 0.2, 0.32, 0.2 * l]], 0.034, 40);
      for (const x of [-0.7, 0.7]) o.barra([x, -0.03, 0.2 * l], [x, 0.16, 0.2 * l], 0.03);
    }
    o.cor(0xb5303a, 0.45).cubo(LARGO + 0.36, 0.32, f + 0.04, 0, 0.12, 0, 0, 0, 0, 0.09).cor(0xf1c04d, 0.3, 'liso', 0.12).cubo(LARGO + 0.26, 0.04, 0.03, 0, 0.17, f / 2 + 0.02, 0, 0, 0, 0.014).cubo(LARGO + 0.26, 0.04, 0.03, 0, 0.35, f / 2 + 0.02, 0, 0, 0, 0.014);
    for (const x of [-0.75, 0, 0.75]) o.cor(0xf7cf68, 0.3, 'liso', 0.2).forma(estrela(5, 0.5), 0.03, x, 0.28, f / 2 + 0.03, 0, 0, 0, x ? 0.075 : 0.1, 0.01);
    // beirada do fundo, com neve em cima
    o.cor(0xf1c04d, 0.3, 'liso', 0.12).cubo(LARGO + 0.1, 0.07, 0.08, 0, topo - 0.03, z, 0, 0, 0, 0.025);
    for (let i = 0; i < 9; i++) o.cor(0xf6f8ff, 1, 'pedra').bola(0.12 + (i % 3) * 0.012, (i / 8 - 0.5) * (LARGO - 0.1), topo + 0.055, z, 1.45, 0.42, 0.62, 0, 0, 0, 14);
    return o.fecha();
  }
  /** O saco de presentes, aberto, com alguns para fora. */
  private saco(): THREE.Group {
    const o = new Obra();
    o.cor(0xa9744a, 0.95, 'pano').torno([[0.001, 0], [0.26, 0.0], [0.36, 0.14], [0.36, 0.34], [0.27, 0.52], [0.22, 0.6], [0.29, 0.71], [0.27, 0.72], [0.18, 0.62], [0.001, 0.58]], 0, 0, 0, 26);
    o.cor(0xf1c04d, 0.5).aro(0.232, 0.026, 0, 0.595, 0, Math.PI / 2);
    presente(o, -0.08, 0.6, 0.05, 0.17, 0.15, 0.17, 0.4, 0x3f9a62, 0xf6e3bd); presente(o, 0.09, 0.62, -0.02, 0.15, 0.17, 0.15, -0.3, 0x4a86c8, 0xf6e3bd);
    return o.fecha();
  }

  vista() {
    const { l: L, a: A } = this.p.m.medida; const [cima, baixo] = [A < 600 ? 96 : 126, 112];
    const [y0, y1] = [-0.1, this.topo + 1.04]; const l = LARGO + 0.52;
    const a = Math.max(((y1 - y0) * A) / Math.max(200, A - cima - baixo), (l * A) / L);
    return { alvo: v3(0, (y0 + y1) / 2 - ((baixo - cima) / 2 / A) * a, 0), l, a, de: v3(0, 0.05, 1) };
  }

  /* ---------- regras ---------- */
  private livre(cel: Cel[], x: number, y: number): boolean { return cel.every(([a, b]) => { const [i, j] = [x + a, y + b]; return i >= 0 && i < this.regra.w && j >= 0 && (j >= this.regra.h || !this.grade[j][i]); }); }
  /** O melhor lugar para um formato: poucos buracos, monte baixo e, se der, fileira cheia. */
  melhor(f: number): { custo: number; x: number; giros: number } {
    let r = { custo: 1e9, x: 0, giros: 0 }; let cel = F[f];
    for (let g = 0; g < 4; g++, cel = gira(cel)) for (let x = 0; x + lado(cel) <= this.regra.w; x++) {
      let y: number = this.regra.h; if (!this.livre(cel, x, y)) continue;
      while (this.livre(cel, x, y - 1)) y--;
      let custo = 0;
      const tem = (i: number, j: number) => j < this.regra.h && (!!this.grade[j][i] || cel.some(([a, b]) => x + a === i && y + b === j));
      for (const [a, b] of cel) { custo += (y + b) * 1.1; for (let j = y + b - 1; j >= 0 && !tem(x + a, j); j--) custo += 7; }
      for (let j = y; j < y + 4 && j < this.regra.h; j++) { let n = 0; for (let i = 0; i < this.regra.w; i++) if (tem(i, j)) n++; if (n === this.regra.w) custo -= 9; else custo -= n * 0.35; }
      if (custo < r.custo - 1e-6) r = { custo, x, giros: g };
    }
    return r;
  }
  /** Sorteia o próximo; no fácil, quase sempre um que tem lugar bom. */
  private sorteia(): number {
    const { quais, ajuda } = this.regra; const um = () => quais[Math.floor(Math.random() * quais.length)];
    if (Math.random() > ajuda) return um();
    return [um(), um(), um()].map((f) => [f, this.melhor(f).custo / F[f].length] as const).sort((a, b) => a[1] - b[1])[0][0];
  }
  private chega(): void {
    const f = this.prox; const cel = F[f]; const { w, h } = this.regra;
    const y = h - Math.max(...cel.map(([, b]) => b)) - 1; const x = Math.floor((w - lado(cel)) / 2);
    if (!this.livre(cel, x, y)) { this.transborda(); return; }
    this.peca = { f, cel, x, y, px: x, py: y };
    this.prox = this.sorteia(); this.estado = 'entra'; this.t = 0; this.acum = this.parada = 0; this.solta = this.agiu = false;
    this.p.m.som.faz('pega', 0.5);
  }
  manda(o: string): void {
    if (this.estado !== 'cai' || this.p.acabou) return;
    if (o === 'esq') this.anda(-1); else if (o === 'dir') this.anda(1); else if (o === 'gira') this.vira(); else this.larga();
  }
  private anda(d: 1 | -1): boolean {
    const q = this.peca; if (this.solta || !this.livre(q.cel, q.x + d, q.y)) return false;
    q.x += d; this.agiu = true; this.parada = Math.min(this.parada, 0.15); this.p.m.som.fx('tique', 0.45, 1.1); return true;
  }
  private vira(): void {
    const q = this.peca; if (this.solta) return;
    const cel = gira(q.cel); const meio = Math.round((lado(q.cel) - lado(cel)) / 2);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [1, 1], [-1, 1]]) if (this.livre(cel, q.x + meio + dx, q.y + dy)) {
      q.cel = cel; q.x += meio + dx; q.y += dy; q.px = q.x; this.parada = Math.min(this.parada, 0.1); this.p.m.som.fx('swish', 0.4, 1.25); this.torce = 1; this.agiu = true; return;
    }
    this.p.m.som.fx('toc', 0.3, 0.8);
  }
  private torce = 0;
  /** A criança já mexeu neste presente? */
  private agiu = false;
  private cheia = 0.72;
  private larga(): void { if (!this.solta) { this.solta = true; this.acum = 0; this.p.m.som.fx('sopro', 0.3, 1.5); } }
  private tecla = (e: KeyboardEvent): void => { const o = ({ ArrowLeft: 'esq', ArrowRight: 'dir', ArrowUp: 'gira', ArrowDown: 'cai', ' ': 'cai' } as Record<string, string>)[e.key]; if (o) { e.preventDefault(); this.manda(o); } };

  dedo(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void {
    if (tipo === 'desce') { this.pegou = { x: d.x, y: d.y, col: this.peca.x, t: this.p.t, mexeu: false, soltou: false }; return; }
    const g = this.pegou; if (!g || this.estado !== 'cai') { if (tipo === 'sobe') this.pegou = null; return; }
    const [dx, dy] = [d.x - g.x, d.y - g.y];
    if (tipo === 'anda') {
      if (Math.hypot(dx, dy) > 12) g.mexeu = true;
      if (!g.soltou && dy > 64 && dy > Math.abs(dx) * 1.5) { g.soltou = true; this.larga(); return; }
      if (g.soltou || Math.abs(dx) < 10) return;
      const passo = Math.abs(this.p.tela(v3(this.s))[0] - this.p.tela(v3())[0]);
      const quer = g.col + Math.round(dx / passo);
      while (this.peca.x !== quer) if (!this.anda(quer > this.peca.x ? 1 : -1)) break;
    } else { if (!g.mexeu && this.p.t - g.t < 0.5) this.vira(); this.pegou = null; }
  }

  private lugar(x: number, y: number, z = 0): THREE.Vector3 { return v3((x - (this.regra.w - 1) / 2) * this.s, FUNDO + (y + 0.5) * this.s, z); }
  /** O presente encostou: vira parte do monte. */
  private pousa(): void {
    const { peca: q, p } = this;
    for (const [a, b] of q.cel) { const [x, y] = [q.x + a, q.y + b]; if (y < this.regra.h) this.grade[y][x] = { cor: q.f, x, y, px: x, py: y, v: 0, amassa: this.solta ? 1 : 0.6, voo: -1, de: v3() }; }
    p.m.som.fx('pouso', this.solta ? 0.6 : 0.42, 1.1); p.m.som.fx('kal', 0.16, 1 + q.f * 0.05);
    if (this.solta) for (const [a, b] of q.cel) p.m.solta('brilho', this.lugar(q.x + a, q.y + b - 0.5, this.s * 0.6), 0.05, v3((Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 0.4, 0.2), 0.5, 2);
    if (this.ensina) this.ensina--;
    p.mao(null); this.solta = false; this.pegou = null;
    this.cheias = this.grade.flatMap((l, y) => (l.every(Boolean) ? [y] : []));
    if (!this.cheias.length) { this.seguidas = 0; this.chega(); return; }
    this.estado = 'fita'; this.t = 0; this.seguidas++;
    p.m.som.faz('magia', 0.8);
  }
  /** A fita deu a volta: as caixas da fileira voam para o saco e o resto desce macio. */
  private recolhe(): void {
    const { p } = this; const n = this.cheias.length;
    this.cheias.forEach((y, k) => this.grade[y].forEach((c, i) => { if (c) this.voa(c, i * 0.035 + k * 0.08); }));
    const fica = this.grade.filter((_, y) => !this.cheias.includes(y));
    while (fica.length < this.regra.h) fica.push(Array<Caixa | null>(this.regra.w).fill(null));
    fica.forEach((l, y) => { this.grade[y] = l; l.forEach((c) => { if (c) c.y = y; }); });
    this.linhas += n; p.meta(this.linhas, this.meta);
    p.ganha(n * 10 + (n - 1) * 10 + Math.min(this.seguidas - 1, 5) * 5, this.lugar((this.regra.w - 1) / 2, this.cheias[n - 1] + 1, 0.3));
    this.contente = 1.6; if (!this.ela.pulando) this.ela.salta(0.2, 0.42);
    for (let i = 0; i < Math.min(n, 4); i++) p.m.som.sino([523, 659, 784, 1047][i]);
    if (n > 1) { p.m.som.festa(); p.m.brilhos(10); }
    if (this.linhas >= this.meta) { this.festa(); return; }
    if (n > 1 || this.linhas === n || this.t - this.falou > 14) this.fala('noel', n > 1 ? 'n_uau' : 'n_linha');
    this.chega();
  }
  private voa(c: Caixa, espera: number): void { c.de.copy(this.lugar(c.px, c.py)); c.voo = -0.001 - espera; c.v = 1; this.voando.push(c); }
  /** Encheu até a boca: sem castigo, ele guarda as de cima no saco e o jogo segue. */
  private transborda(): void {
    this.cheios++; this.estado = 'cheio'; this.t = 0; this.seguidas = 0;
    const fica = Math.floor(this.regra.h * 0.3);
    for (let y = fica; y < this.regra.h; y++) this.grade[y].forEach((c, x) => { if (c) { this.voa(c, (this.regra.h - y) * 0.05 + x * 0.02); this.grade[y][x] = null; } });
    this.p.m.som.faz('some'); this.contente = 1.4; this.fala('noel', 'n_calma');
  }
  private festa(): void {
    this.estado = 'festa'; this.t = 0; this.contente = 9; this.botoes.classList.add('fora');
    this.p.m.som.festa(); this.fala('noel', 'n_cheio');
  }
  private fala(quem: string, id: string): void { this.falou = this.p.t; this.p.fala(id, quem); }

  /* ---------- quadro a quadro ---------- */
  passo(dt: number): number {
    const { p, peca: q, regra: R } = this;
    this.t += dt;
    if (this.estado === 'entra' && this.t > 0.34) { this.estado = 'cai'; this.acum = 0; }
    else if (this.estado === 'cai') {
      const rapido = this.linhas / this.meta; const ritmo = this.solta ? 0.028 : R.cai[0] + (R.cai[1] - R.cai[0]) * Math.min(1, (p.fase / 11) * 0.7 + rapido * 0.3);
      // na primeira vez o presente espera a criança entender
      this.acum += this.ensina > 1 && !this.solta && !this.agiu && this.t < 9 && q.y < R.h * 0.7 ? 0 : dt;
      while (this.estado === 'cai' && this.livre(q.cel, q.x, q.y - 1) && this.acum >= ritmo) { this.acum -= ritmo; q.y--; this.parada = 0; }
      if (!this.livre(q.cel, q.x, q.y - 1)) { this.acum = Math.min(this.acum, ritmo * 0.4); this.parada += dt; if (this.solta || this.parada > R.pousa) { q.px = q.x; q.py = q.y; this.pousa(); } }
      else if (!this.solta) q.py = q.y - suave(0.45, 1, this.acum / ritmo);
      if (this.solta && this.estado === 'cai') q.py += (q.y - q.py) * puxa(dt, 40);
      if (this.ensina && this.estado === 'cai' && !this.solta) this.mostra();
    } else if (this.estado === 'fita' && this.t > 0.42) this.recolhe();
    else if (this.estado === 'cheio' && this.t > 1.5) this.chega();
    else if (this.estado === 'festa') this.despede(dt);
    q.px += (q.x - q.px) * puxa(dt, 22); this.torce *= 1 - puxa(dt, 14);
    this.anima(dt);
    return this.ela.passo(dt);
  }
  /** A mãozinha: primeiro arrastar, depois tocar para girar, depois puxar para baixo. */
  private mostra(): void {
    const { peca: q, p } = this; const b = this.melhor(q.f);
    const c = this.lugar(q.px + (lado(q.cel) - 1) / 2, q.py, 0.3);
    if (this.pegou?.mexeu) { p.mao(null); return; }
    if (this.ensina === 2 && F[q.f].length > 1 && this.t > 0.5) p.mao(c);
    else if (Math.abs(b.x - q.x) > 0 && this.ensina === 3) p.mao(c, this.lugar(b.x + (lado(q.cel) - 1) / 2, q.py, 0.3));
    else p.mao(c, this.lugar(q.px + (lado(q.cel) - 1) / 2, Math.max(0, q.py - R3), 0.3));
  }
  private despede(dt: number): void {
    const { t, p } = this;
    // agacha, ganha embalo e vai embora voando com os presentes
    const u = Math.max(0, t - 1.15);
    this.sobe = t < 1.15 ? -0.09 * Math.sin(suave(0.55, 1.15, t) * Math.PI) : 1.1 * u * u + 0.5 * u;
    this.tudo.position.set(0.32 * u * u, this.sobe, 0); this.tudo.rotation.z = -0.05 * suave(0, 0.8, u);
    this.ela.chao = this.topo - 0.42 + this.sobe; this.ela.p.y = this.ela.chao; this.ela.p.x = 0.58 + 0.32 * u * u + 0.05 * this.sobe;
    if (Math.random() < dt * 26) p.m.solta('brilho', v3((Math.random() - 0.5) * 2.2 + this.tudo.position.x, this.sobe - 0.1, 0.3), 0.07, v3((Math.random() - 0.5) * 0.5, -0.6, 0), 0.9, 0.6);
    if (t > 3) p.fim(3 - this.cheios);
  }
  private anima(dt: number): void {
    const { s, m4, caixas, sombra } = this; const T = this.p.t; let n = 0;
    const pinta = (cor: number, x: number, y: number, z: number, tx: number, ty = tx, r = 0) => {
      if (n >= TETO) return;
      m4.makeRotationZ(r).scale(v3(tx, ty, tx)).setPosition(x, y, z); caixas.setMatrixAt(n, m4); caixas.setColorAt(n++, CORES[cor]);
    };
    for (const l of this.grade) for (const c of l) if (c) {
      if (c.py > c.y) { c.v += 22 * dt; c.py -= c.v * dt; if (c.py <= c.y) { c.py = c.y; if (c.v > 2) c.amassa = 0.8; c.v = 0; } }
      c.amassa = Math.max(0, c.amassa - dt * 3.4);
      const k = Math.sin(c.amassa * Math.PI) * 0.13 * c.amassa; const w = this.lugar(c.px, c.py);
      pinta(c.cor, w.x, w.y - k * s * 0.4, 0, s * (1 + k * 0.5), s * (1 - k));
    }
    // o que cai e, na mão dele, o que vem depois
    const q = this.peca; const mao = this.papai.position.clone().add(v3(-0.6, 1.06 + Math.sin(T * 2.2) * 0.02, 0.4));
    if (this.estado === 'cai' || this.estado === 'entra') {
      const e = this.estado === 'entra' ? suave(0, 1, this.t / 0.34) : 1; const g = this.torce * 1.2;
      const c = this.lugar(q.px + (lado(q.cel) - 1) / 2, q.py + Math.max(...q.cel.map(([, b]) => b)) / 2);
      for (const [a, b] of q.cel) {
        const w = this.lugar(q.px + a, q.py + b).sub(c).applyAxisAngle(v3(0, 0, 1), g); const tam = 0.42 + 0.58 * e;
        const o = mao.clone().lerp(c, e).addScaledVector(w, tam); o.y += Math.sin(e * Math.PI) * 0.16; o.z += (1 - e) * 0.2;
        pinta(q.f, o.x, o.y, o.z, s * tam, s * tam, g);
      }
    }
    if (this.estado !== 'festa') { const cel = F[this.prox]; const nasce = this.estado === 'entra' ? suave(0.4, 1, this.t / 0.34) : 1; const [cx, cy] = [(lado(cel) - 1) / 2, Math.max(...cel.map(([, b]) => b)) / 2]; const k = s * 0.42 * nasce; if (k > 0.001) for (const [a, b] of cel) pinta(this.prox, mao.x + (a - cx) * k, mao.y + (b - cy) * k, mao.z, k); }
    // as que voam para o saco, em arco
    for (let i = this.voando.length - 1; i >= 0; i--) {
      const c = this.voando[i];
      if (c.voo < 0) { c.voo += dt; if (c.voo >= 0) c.voo = 0; pinta(c.cor, c.de.x, c.de.y, 0.02, s); continue; }
      c.voo += dt / 0.62; const u = Math.min(1, c.voo); const e = u * u * (3 - 2 * u);
      const a = this.bolsa.position.clone().setY(this.topo + 0.3 * this.cheia); const o = c.de.clone().lerp(a, e); o.z += Math.sin(u * Math.PI) * 0.85; o.y += Math.sin(u * Math.PI) * 0.35;
      pinta(c.cor, o.x, o.y, o.z, s * (1 + 0.15 * Math.sin(u * Math.PI)) * (1 - 0.55 * e), undefined, u * 5 * (i % 2 ? 1 : -1));
      if (u >= 1) this.voando.splice(i, 1);
    }
    caixas.count = this.fitas.count = n; caixas.instanceMatrix.needsUpdate = true; if (caixas.instanceColor) caixas.instanceColor.needsUpdate = true;
    // onde vai parar
    let k = 0;
    if (this.estado === 'cai' && !this.solta) { let y = q.y; while (this.livre(q.cel, q.x, y - 1)) y--; if (y < q.y) for (const [a, b] of q.cel) { m4.makeScale(s, s, s * 0.5).setPosition(this.lugar(q.x + a, y + b)); sombra.setMatrixAt(k++, m4); } }
    sombra.count = k; sombra.instanceMatrix.needsUpdate = true; (sombra.material as THREE.MeshBasicMaterial).opacity = 0.27 + 0.08 * Math.sin(T * 4);
    // fita dourada dando a volta na fileira
    this.faixa.count = this.estado === 'fita' ? this.cheias.length : 0;
    if (this.faixa.count) { const u = suave(0, 0.8, this.t / 0.42); this.cheias.forEach((y, i) => { const w = LARGO * u; m4.makeScale(Math.max(0.01, w), s * 0.26, s * 1.05).setPosition(-LARGO / 2 + w / 2, this.lugar(0, y).y, 0); this.faixa.setMatrixAt(i, m4); }); this.faixa.instanceMatrix.needsUpdate = true; }
    this.gente(dt); this.cai(dt);
  }
  private gente(dt: number): void {
    const T = this.p.t; this.contente = Math.max(0, this.contente - dt);
    // o saco engorda a cada fileira
    this.cheia += (0.72 + 0.5 * Math.min(1, this.linhas / this.meta) - this.cheia) * puxa(dt, 5); const b = 1 + 0.06 * Math.sin(T * 9) * suave(0, 0.35, this.contente); this.bolsa.scale.set(this.cheia * b, this.cheia / b, this.cheia * b); const f = suave(0, 0.35, this.contente); const joga = this.estado === 'entra' ? Math.sin((this.t / 0.34) * Math.PI) : 0;
    this.papai.position.y = this.topo - 0.3 + Math.sin(T * 1.7) * 0.012 + Math.abs(Math.sin(T * 7)) * 0.05 * f;
    this.papai.rotation.set(0.03 + joga * 0.08, 0.12 + Math.sin(T * 0.8) * 0.07, Math.sin(T * 1.7) * 0.02 + Math.sin(T * 7) * 0.05 * f);
    const [e, d] = this.bracos;
    e.rotation.set(0.35 + joga * 0.7, 0, 0.72 - joga * 0.5 + Math.sin(T * 2.2) * 0.03);
    d.rotation.set(1.15 * (1 - f) + 0.1, 0, -(1.55 * (1 - f) + 0.5 * f) + Math.sin(T * 9) * 0.3 * f);
  }
  private cai(dt: number): void {
    const a = this.neve.geometry.attributes.position as THREE.BufferAttribute; const T = this.p.t;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (0.32 + (i % 7) * 0.05); if (y < -0.5) y += 7; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(T * 0.9 + i) * dt * 0.12); }
    a.needsUpdate = true;
  }
  acaba(): void {
    clearInterval(this.repete); removeEventListener('keydown', this.tecla); this.botoes.remove(); document.body.classList.remove('com-encaixa'); this.ela.larga();
    const { cena } = this.p.m; terreiro().grupo.visible = true; cena.background = this.antes.fundo; cena.fog = this.antes.nevoa;
    this.feitas.forEach(solta3D); this.ceu.dispose();
    for (const i of [this.caixas, this.fitas, this.sombra, this.faixa]) { i.dispose(); (i.material as THREE.Material).dispose(); }
    this.faixa.geometry.dispose(); this.neve.geometry.dispose(); const n = this.neve.material as THREE.PointsMaterial; n.map?.dispose(); n.dispose();
  }
}
const R3 = 3;
