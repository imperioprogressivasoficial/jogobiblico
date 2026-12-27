/** Sonhos de correr e pular de lado: ela corre sozinha, a criança toca para pular (segurar pula mais alto) e bate por baixo no bloco certo. Quem cai volta numa nuvem. */
import * as THREE from 'three';
import { coracao, economia, estrela, Obra, solta3D } from '../festas/obra';
import type { Palco } from '../jogos/nucleo';
import { etiqueta, inteiro, macio, mistura, mola, um } from '../jogos/novos/base';
import { sobeCeu, Sonho, sorteio, v3 } from './base';

type Lugar5 = 'blocos' | 'celeiro';
interface Pergunta { mostra: string; certa: string; outras: string[] }
interface Tema5 { chao(o: Obra, tipo: number): void; bloco(o: Obra): void; rola(o: Obra): void; fundo(o: Obra, i: number): void; fim(o: Obra): void; tinta: string; pergunta(s: Salta): Pergunta }

/* ---------- as perguntas ---------- */
/** Figura e palavra: falta a primeira letra (pequenos) ou uma do meio. */
const FIGURAS: [string, string][] = [['bola', 'BOLA'], ['pizza', 'PIZZA'], ['livro', 'LIVRO'], ['trem', 'TREM'], ['urso', 'URSO'], ['peixe', 'PEIXE'], ['coroa', 'COROA'], ['tambor', 'TAMBOR'], ['sorvete', 'SORVETE'], ['foguete', 'FOGUETE'], ['queijo', 'QUEIJO'], ['pipoca', 'PIPOCA'], ['gatinho', 'GATO'], ['robo', 'ROBÔ'], ['bolo', 'BOLO'], ['iglu', 'IGLU'], ['ninho', 'NINHO'], ['escudo', 'ESCUDO'], ['relogio', 'RELÓGIO'], ['maca', 'MAÇÃ'], ['vestido', 'VESTIDO'], ['arvore', 'ÁRVORE'], ['chave', 'CHAVE'], ['ponte', 'PONTE'], ['barquinho', 'BARCO'], ['cenoura', 'CENOURA']];
/** Aquelas letras que confundem todo mundo. */
const DUVIDAS: [string, string, string][] = [['CA_A', 'S', 'Z'], ['_ADREZ', 'X', 'CH'], ['CORA_ÃO', 'Ç', 'SS'], ['PA_OCA', 'Ç', 'SS'], ['CA_ORRO', 'CH', 'X'], ['_UVA', 'CH', 'X'], ['GIRA_OL', 'SS', 'Ç'], ['BELE_A', 'Z', 'S'], ['GARA_EM', 'G', 'J'], ['LARAN_A', 'J', 'G'], ['_ENTE', 'G', 'J'], ['PÁ_ARO', 'SS', 'Ç'], ['LI_ÃO', 'Ç', 'SS'], ['PRE_ENTE', 'S', 'Z'], ['_ÍCARA', 'X', 'CH'], ['CAI_A', 'X', 'CH'], ['BI_ICLETA', 'C', 'SS'], ['EN_ADA', 'X', 'CH'], ['BRU_A', 'X', 'CH'], ['TA_BOR', 'M', 'N'], ['PO_TE', 'N', 'M'], ['CRIAN_A', 'Ç', 'SS'], ['FEI_ÃO', 'J', 'G'], ['MÁ_ICA', 'G', 'J'], ['PI_A', 'ZZ', 'Z']];
const PARECE: Record<string, string> = { Á: 'A', Ã: 'A', Ó: 'O', Ô: 'O', Ç: 'C' };
const lacuna = (p: string, i: number) => p.split('').map((c, k) => (k === i ? '<i class="vez">?</i>' : c)).join('');
function letras(s: Salta): Pergunta {
  if (s.nivel === 2) { const [p, c, f] = s.novo(DUVIDAS); return { mostra: `<b class="so-palavra">${p.replace('_', '<i class="vez">?</i>')}</b>`, certa: c, outras: [f] }; }
  const [id, p] = s.novo(FIGURAS), i = s.nivel ? inteiro(1, p.length - 1) : 0, c = p[i], base = PARECE[c] ?? c;
  const fora = mistura('ABCDEFGIJLMNOPRSTUV'.split('').filter((q) => q !== c && q !== base && (s.nivel === 0 || 'AEIOU'.includes(q) === 'AEIOU'.includes(base))));
  return { mostra: `<img src="${s.m.fotos[`gr_${id}`] ?? ''}" alt=""><b class="so-palavra">${lacuna(p, i)}</b>`, certa: c, outras: fora.slice(0, 2) };
}
/** José: guardar nos anos bons para ter nos anos difíceis. */
function sacos(s: Salta): Pergunta {
  const n = s.nivel, k = s.feito; let r: number, t: string;
  if (n === 0) { r = k + 1; t = Array.from({ length: 7 }, (_, i) => `<i class="${i < k ? 'ja' : i === k ? 'vez' : ''}">${i < k ? i + 1 : i === k ? '?' : ''}</i>`).join(''); }
  else if (n === 1) { if (Math.random() < 0.6) { const a = inteiro(3, 9), b = inteiro(2, 9); r = a + b; t = `<b>Guardei ${a} e mais ${b}</b>`; } else { const a = inteiro(7, 15), b = inteiro(2, 6); r = a - b; t = `<b>Tinha ${a} e dei ${b}</b>`; } }
  else if (Math.random() < 0.55) { const a = inteiro(2, 9), b = inteiro(3, 9); r = a * b; t = `<b>${b} sacos por ${a} dias</b>`; } else { const a = inteiro(5, 18) * 5, b = inteiro(2, 9); r = a - b; t = `<b>Tinha ${a} e usei ${b}</b>`; }
  const f = new Set<number>(); while (f.size < 2) { const d = r + um(n === 2 ? [-10, -2, -1, 1, 2, 10] : [-2, -1, 1, 2]); if (d > 0 && d !== r) f.add(d); }
  return { mostra: t, certa: String(r), outras: [...f].map(String) };
}

/* ---------- os mundos ---------- */
const nuvem = (o: Obra, x: number, y: number, z: number, t: number, cor = 0xffffff, luz = 0.12) => { o.cor(cor, 1, 'pano', luz); for (const [a, b, c, r] of [[0, 0, 0, 0.42], [-0.46, -0.06, 0.02, 0.3], [0.47, -0.05, 0, 0.32], [-0.2, 0.2, -0.06, 0.3], [0.24, 0.17, -0.04, 0.27], [-0.8, -0.13, 0, 0.18], [0.82, -0.12, 0, 0.2]]) o.bola(r * t, x + a * t, y + b * t, z + c * t, 1.1, 0.72, 0.8, 0, 0, 0, 14); };
const palmeira = (o: Obra, x: number, y: number, z: number, t: number) => o.em(x, y, z, () => { o.cor(0xa9764a, 0.95, 'madeira').fio([[0, 0, 0], [0.12, 0.9, 0], [0.05, 1.9, 0]], 0.1, 14).cor(0x7f9f52, 0.9, 'palha'); for (let k = 0; k < 7; k++) { const a = k * 0.9; o.fio([[0.05, 1.9, 0], [0.05 + Math.cos(a) * 0.5, 2.08, Math.sin(a) * 0.4], [0.05 + Math.cos(a) * 0.95, 1.7, Math.sin(a) * 0.75]], 0.055, 10); } }, 0, t);
const TEMAS: Record<Lugar5, Tema5> = {
  blocos: {
    tinta: '#7a3d10', pergunta: letras,
    chao(o, tipo) {
      o.cor(0xc79468, 0.95, 'pedra').cubo(0.985, 5, 1.3, 0, -5.12, 0, 0, 0, 0, 0.05).cor(0xd9ab7e, 0.95, 'pedra');
      for (const [x, y, w] of [[-0.2, -0.75, 0.42], [0.26, -0.98, 0.34], [-0.24, -1.42, 0.34], [0.18, -1.62, 0.44], [-0.1, -2.2, 0.5], [0.24, -2.6, 0.32]]) o.cubo(w, 0.2, 0.06, x * (tipo % 2 ? -1 : 1), y, 0.64, 0, 0, 0, 0.05);
      o.cor(0x86bd5e, 0.95, 'palha').cubo(1.0, 0.24, 1.42, 0, -0.24, 0, 0, 0, 0, 0.09); for (const [x, r] of [[-0.36, 0.15], [-0.06, 0.19], [0.29, 0.16]]) o.bola(r, x * (tipo === 1 ? -1 : 1), -0.26, 0.62, 1, 0.95, 0.6, 0, 0, 0, 14);
      if (tipo === 2) { o.cor(0x5f9a44, 0.9).barra([0.2, 0, -0.45], [0.22, 0.24, -0.45], 0.016).cor(0xf4a9bd, 0.85, 'pano'); for (let k = 0; k < 5; k++) o.bola(0.055, 0.22 + Math.cos(k * 1.257) * 0.07, 0.28 + Math.sin(k * 1.257) * 0.07, -0.45, 1, 1, 0.5, 0, 0, 0, 8); o.cor(0xf6cf5a, 0.8).bola(0.04, 0.22, 0.28, -0.42, 1, 1, 0.6, 0, 0, 0, 8); }
    },
    bloco(o) { o.cor(0xf0b43c, 0.45, 'liso', 0.1).cubo(0.84, 0.84, 0.78, 0, -0.42, 0, 0, 0, 0, 0.12).cor(0xfff0c4, 0.6, 'liso', 0.12).cubo(0.64, 0.64, 0.06, 0, -0.32, 0.375, 0, 0, 0, 0.05).cor(0xc9822a, 0.5); for (const x of [-0.345, 0.345]) for (const y of [-0.345, 0.345]) o.bola(0.032, x, y, 0.385, 1, 1, 0.5, 0, 0, 0, 8); },
    rola(o) { o.cor(0xe9a08f, 0.6, 'pano').bola(0.32, 0, 0, 0, 1, 1, 1, 0, 0, 0, 22).cor(0xfff4e2, 0.6, 'pano').aro(0.3, 0.05, 0, 0, 0, 0, 0, 0, 6.283, 26).aro(0.3, 0.05, 0, 0, 0, 0, Math.PI / 2, 0, 6.283, 26); },
    fundo(o, i) {
      const c = [[0x9fcf8a, 0x8cc07a], [0xb3d79a, 0x9fcb88], [0x94c786, 0x82b874]][i];
      for (const [x, h, r] of [[-3.1, 2.1, 1.45], [0.4, 3.0, 1.75], [3.6, 1.7, 1.35]]) { o.cor(c[0], 1, 'palha').capsula(r, h + 4, x, h / 2 - 4.6, -5.5).cor(c[1], 1, 'palha'); for (let k = 0; k < 3; k++) o.bola(0.2, x - 0.5 + k * 0.5, h - 1.5 + (k % 2) * 0.4, -5.5 + r * 0.86, 0.7, 1.3, 0.4, 0, 0, 0, 12); }
      for (const [x, y, t] of [[-2.4, 3.6, 0.85], [2.5, 4.9, 1.1]]) nuvem(o, x + i * 0.4, y - i * 0.3, -5.9, t);
    },
    fim(o) {
      o.cor(0xe3b48c, 0.9, 'pedra').cubo(2.5, 1.7, 0.9, 0, 0, -1.25, 0, 0, 0, 0.06).cor(0xd49f74, 0.9, 'pedra'); for (const x of [-1.05, -0.35, 0.35, 1.05]) o.cubo(0.42, 0.34, 0.94, x, 1.68, -1.25, 0, 0, 0, 0.06);
      for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) { const x = -0.95 + k * 0.6 + (l % 2) * 0.16; if (Math.abs(x) > 0.55 || l === 3) o.cor([0xecc4a0, 0xd9a981][(l + k) % 2], 0.9, 'pedra').cubo(0.4, 0.24, 0.05, x, 0.14 + l * 0.42, -0.79, 0, 0, 0, 0.04); }
      for (const l of [-1, 1]) o.cor(0xe9bf98, 0.9, 'pedra').tubo(0.5, 0.54, 2.5, l * 1.6, 0, -1.25, 0, 0, 0, 24).cor(0x8f86c4, 0.7).tubo(0.01, 0.66, 0.95, l * 1.6, 2.48, -1.25, 0, 0, 0, 24).cor(0xf6cf5a, 0.4, 'liso', 0.2).bola(0.08, l * 1.6, 3.46, -1.25).cor(0x6b4a86, 0.6).bola(0.15, l * 1.6, 1.75, -0.76, 1, 1.4, 0.3, 0, 0, 0, 12);
      o.cor(0x8a5a34, 0.85, 'madeira').tubo(0.46, 0.46, 0.08, 0, 0.72, -0.79, Math.PI / 2, 0, 0, 26).cubo(0.92, 0.74, 0.08, 0, 0, -0.75, 0, 0, 0, 0.02).cor(0xf6cf5a, 0.4).bola(0.05, 0.28, 0.55, -0.68);
      o.cor(0xb98450, 0.8, 'madeira').tubo(0.035, 0.04, 1.6, 0, 1.9, -1.25).cor(0xe8604f, 0.8, 'pano').cubo(0.75, 0.46, 0.04, 0.4, 2.95, -1.25, 0, 0, 0, 0.02).cor(0xfff4e2, 0.7).forma(coracao(), 0.02, 0.4, 3.2, -1.22, 0, 0, 0, 0.13, 0.006).halo(0, 1.2, -0.9, 0xfff0c0, 4, 0, 0.25);
    },
  },
  celeiro: {
    tinta: '#5a3416', pergunta: sacos,
    chao(o, tipo) {
      o.cor(0xd9ab74, 0.95, 'pedra').cubo(0.985, 5, 1.3, 0, -5.12, 0, 0, 0, 0, 0.05).cor(0xc7965e, 0.95, 'pedra'); for (const [x, y] of [[-0.24, -0.8], [0.25, -1.2], [-0.2, -1.7], [0.2, -2.3]]) o.bola(0.1, x * (tipo % 2 ? -1 : 1), y, 0.63, 1.5, 0.8, 0.35, 0, 0, 0, 10);
      o.cor(0xecca8c, 1, 'pedra').cubo(1.0, 0.18, 1.42, 0, -0.18, 0, 0, 0, 0, 0.07);
      for (let k = 0; k < 7; k++) { const x = -0.42 + k * 0.14, h = 0.62 + ((k * 7 + tipo * 3) % 5) * 0.09, z = -0.5 - (k % 2) * 0.12, d = ((k + tipo) % 3 - 1) * 0.07; o.cor(0xd8ae4c, 0.9, 'palha').barra([x, 0, z], [x + d, h, z], 0.013, 0.01, 5).cor(0xf0c659, 0.85, 'palha').bola(0.045, x + d * 1.15, h + 0.09, z, 0.75, 2.2, 0.75, 0, 0, -d * 2, 8); }
    },
    bloco(o) { o.cor(0xe6cda2, 1, 'pano').torno([[0.001, -0.42], [0.3, -0.42], [0.42, -0.3], [0.43, -0.05], [0.36, 0.2], [0.2, 0.32], [0.16, 0.36], [0.24, 0.46], [0.2, 0.47], [0.001, 0.38]], 0, 0, 0, 26).cor(0xb5563f, 0.8).aro(0.18, 0.035, 0, 0.345, 0, Math.PI / 2).cor(0xfff6e2, 0.95, 'pano').cubo(0.5, 0.44, 0.03, 0, -0.32, 0.4, 0, 0, 0, 0.06); },
    rola(o) { o.cor(0xe0b85c, 1, 'palha').bola(0.32, 0, 0, 0, 1, 1, 1, 0, 0, 0, 20).cor(0xc79a42, 1, 'palha'); for (let k = 0; k < 4; k++) o.aro(0.31, 0.022, 0, 0, 0, k * 0.8, k * 1.1, 0, 6.283, 22); },
    fundo(o, i) {
      o.cor(0xe9c98f, 1, 'pedra'); for (const [x, h, w] of [[-2.4, 2.9, 2.3], [1.6, 2.1, 1.7], [3.9, 1.5, 1.25]]) o.geo(new THREE.ConeGeometry(w, h, 4, 1), new THREE.Matrix4().makeRotationY(Math.PI / 4 + 0.25).setPosition(x + i * 0.5, h / 2 - 0.75, -6.2), false);
      o.cor(0xd9b878, 1, 'pedra').bola(3.2, -1.2, -3.2, -4.9, 1.5, 0.85, 0.5, 0, 0, 0, 30).cor(0xe2c284, 1, 'pedra').bola(2.6, 3.2, -2.75, -4.6, 1.5, 0.85, 0.5, 0, 0, 0, 30);
      palmeira(o, -3.6 + i * 0.7, -0.6, -4.4, 1.0); palmeira(o, 2.9 - i * 0.6, -0.7, -4.2, 0.82);
      nuvem(o, 0.4 + i, 4.9 - i * 0.5, -6, 0.8, 0xfff7e6, 0.12);
    },
    fim(o) {
      for (const [x, r, h, z] of [[-1.35, 0.72, 1.35, -1.55], [1.35, 0.72, 1.35, -1.55], [0, 0.95, 1.75, -1.5]]) { o.cor(0xe7c79a, 0.95, 'pedra').tubo(r, r * 1.05, h, x, 0, z, 0, 0, 0, 28).bola(r, x, h, z, 1, 0.85, 1, 0, 0, 0, 26).cor(0xc99a62, 0.95, 'pedra').aro(r * 1.0, 0.05, x, h, z, Math.PI / 2, 0, 0, 6.283, 30).cor(0x8a5a34, 0.9, 'madeira').tubo(0.06, 0.08, 0.16, x, h + r * 0.82, z); }
      o.cor(0x7a4d2c, 0.9, 'madeira').cubo(0.72, 1.05, 0.1, 0, 0, -0.52, 0, 0, 0, 0.03).cor(0x9a6a3e, 0.9, 'madeira'); for (const x of [-0.2, 0.05, 0.28]) o.cubo(0.05, 1.0, 0.03, x, 0.02, -0.46, 0, 0, 0, 0.01);
      for (const [x, y, z, t] of [[-0.95, 0, -0.55, 0.85], [-1.45, 0, -0.5, 0.75], [1.0, 0, -0.55, 0.85], [1.5, 0, -0.5, 0.7]]) o.em(x, y + 0.42 * t, z, () => TEMAS.celeiro.bloco(o), 0, t);
      o.halo(0, 1.3, -1, 0xfff0c0, 4.5, 0, 0.25);
    },
  },
};

interface Coluna { i: number; h: number | null; o: THREE.Object3D | null }
interface Bloco { g: THREE.Group; x: number; certa: boolean; foi: boolean; bate: number; fase: number }
interface Grupo { x0: number; q: Pergunta | null; l: Bloco[]; feita: boolean }
/** Onde ela fica na tela, a altura da cabeça e o fundo dos blocos. */
const AQUI = -0.98, ALTA = 1.17, FUNDO = 1.98;

export class Salta extends Sonho {
  perninhas = 0;
  private readonly t5: Tema5;
  private readonly v: number;
  private readonly moldes: { c: THREE.Group[]; b: THREE.Group; e: THREE.Group; r: THREE.Group };
  private readonly cols = new Map<number, Coluna>();
  private readonly fundos: THREE.Group[] = [];
  private grupos: Grupo[] = [];
  private estrelas: { o: THREE.Object3D; x: number; y: number }[] = [];
  private bolas: { o: THREE.Object3D; x: number; y: number; vy: number; foi: boolean }[] = [];
  private bolaEm: number[] = [];
  private readonly nuvem: THREE.Group;
  private res: { t: number; x: number; y: number; X: number; Y: number } | null = null;
  private px = 0.5; private y = 0; private vy = 0; private vel = 0; private noChao = true; private ar = 0; private quer = 0; private segura = false;
  private topada = 9; private tropeco = 0; private livre = 0; private anda = 0; private preso2 = 0; private pegou = 0;
  private prox = -6; private vez = 0; private fimX = 1e9; private final = 0;
  private readonly usadas: number[] = [];
  constructor(p: Palco, readonly tema: Lugar5) {
    super(p, 0.56);
    const t = (this.t5 = TEMAS[tema]), n = p.nivel;
    this.v = [1.75, 2.1, 2.4][n] + p.fase * 0.05; this.total = tema === 'celeiro' ? 7 : [6, 7, 8][n]; this.tolera = [2, 6]; p.meta(0, this.total);
    const faz = (f: (o: Obra) => void) => { const o = new Obra(); if (economia.leve) o.poupa = 0.6; f(o); return o.fecha(); };
    this.moldes = { c: [0, 1, 2].map((k) => faz((o) => t.chao(o, k))), b: faz(t.bloco), e: faz((o) => o.cor(0xffd23f, 0.35, 'liso', 0.5).forma(estrela(), 0.09, 0, 0, -0.04, 0, 0, 0, 0.17, 0.03)), r: faz(t.rola) };
    for (let i = 0; i < 3; i++) { const g = faz((o) => t.fundo(o, i)); g.traverse((q) => { q.castShadow = q.receiveShadow = false; }); this.g.add(g); this.fundos.push(g); }
    this.nuvem = faz((o) => nuvem(o, 0, -0.2, 0, 1.0, 0xffffff, 0.16)); this.nuvem.visible = false; this.g.add(this.nuvem);
    for (let i = 0; i < 10; i++) this.col(0);
    this.ela.pose = (q) => this.corpo(q);
    this.m.sol.position.set(-2.4, 7, 5.5); this.m.sol.target.position.set(0.4, 0.4, 0); this.m.sol.target.updateMatrixWorld();
    this.enche(); this.poe2();
    p.fala(`so_${tema}`);
  }
  vista() { return { alvo: v3(0.12, 1.02, 0), l: 4.3, a: 7.2, de: v3(0.1, 0.13, 1) }; }
  /** Sorteia sem repetir nada desta partida. */
  novo<T>(l: readonly T[]): T { const livres = l.map((_, i) => i).filter((i) => !this.usadas.includes(i)); if (!livres.length) this.usadas.length = 0; const i = um(livres.length ? livres : l.map((_, k) => k)); this.usadas.push(i); return l[i]; }

  /* ---------- o caminho ---------- */
  private col(h: number | null): number {
    const i = this.prox++; let o: THREE.Object3D | null = null;
    if (h !== null) { o = this.moldes.c[((i % 3) + 3) % 3].clone(); o.position.set(i + 0.5, h, 0); this.mundo.add(o); }
    this.cols.set(i, { i, h, o }); return i;
  }
  private alto(x: number): number | null { const c = this.cols.get(Math.floor(x)); return c ? c.h : 0; }
  private estrelinha(x: number, y: number): void { const o = this.moldes.e.clone(); o.position.set(x, y, 0.05); this.mundo.add(o); this.estrelas.push({ o, x, y }); }
  /** Mais um pedaço de caminho: um obstáculo, depois uma pergunta, e assim até a chegada. */
  private pedaco(): void {
    const n = this.nivel, f = this.p.fase, reto = (k: number) => { for (let i = 0; i < k; i++) this.col(0); };
    if (this.feito >= this.total) { if (this.fimX < 1e8) { reto(3); return; } reto(4); const o = new Obra(); if (economia.leve) o.poupa = 0.6; this.t5.fim(o); const g = o.fecha(); this.fimX = this.prox + 0.5; g.position.set(this.fimX + 0.5, 0, 0); this.mundo.add(g); reto(12); return; }
    if (this.vez++ % 2) { reto(2); const x0 = this.prox; reto(n === 0 ? 5 : 6); this.grupos.push({ x0, q: null, l: [], feita: false }); reto(1); return; }
    const jeitos = ['degrau', 'degrau', f > 0 || n ? 'buraco' : 'degrau', 'monte', ...(n || f > 4 ? ['ilha'] : []), ...(n && f > 1 ? ['bola', 'bola'] : []), ...(n && f > 3 ? ['largo'] : [])], q = um(jeitos), x = this.prox;
    if (q === 'degrau') { this.col(0.55); this.col(0.55); this.estrelinha(x + 0.5, 1.45); this.estrelinha(x + 1.5, 1.45); reto(1); }
    else if (q === 'monte') { this.col(0.55); this.col(1.1); this.col(1.1); this.col(0.55); for (let i = 1; i < 3; i++) this.estrelinha(x + i + 0.5, 1.95); reto(1); }
    else if (q === 'buraco') { this.col(null); for (let i = 0; i < 3; i++) this.estrelinha(x - 0.1 + i * 0.6, 1.35 + (i === 1 ? 0.35 : 0)); reto(2); }
    else if (q === 'largo') { this.col(null); this.col(null); for (let i = 0; i < 3; i++) this.estrelinha(x + 0.3 + i * 0.7, 1.5 + (i === 1 ? 0.35 : 0)); reto(2); }
    else if (q === 'ilha') { this.col(null); this.col(0.3); this.col(0.3); this.estrelinha(x + 2, 1.15); this.col(null); reto(2); }
    else { reto(6); this.bolaEm.push(x + 5.5); for (let i = 0; i < 3; i++) this.estrelinha(x + 1.4 + i * 0.6, 0.55); }
  }
  private enche(): void { while (this.prox < this.px + 9.5) this.pedaco(); }
  /** As respostas só aparecem perto dela: assim a pergunta é sempre a de agora. */
  private poe2(): void {
    for (const g of this.grupos) if (!g.q && this.feito < this.total && g.x0 - this.px < 5.6) {
      const q = (g.q = this.t5.pergunta(this)), l = mistura([q.certa, ...q.outras.slice(0, this.nivel === 0 ? 1 : 2)]), passo = l.length > 2 ? 1.75 : 2.0;
      l.forEach((t, i) => {
        const b = new THREE.Group(); b.add(this.moldes.b.clone()); const n = etiqueta(t, t.length > 1 && !/^\d/.test(t) ? 0.6 : 0.56, 0.5, this.t5.tinta); n.position.set(0, this.tema === 'celeiro' ? -0.1 : 0, 0.45); b.add(n);
        const x = g.x0 + 1.0 + i * passo; b.position.set(x, FUNDO + 0.42, 0); this.mundo.add(b); this.cresce(b, i * 0.08); g.l.push({ g: b, x, certa: t === q.certa, foi: false, bate: 9, fase: i * 1.3 });
      });
    }
    const g = this.grupos.find((q) => q.q && !q.feita); this.pede(g && !this.final ? g.q!.mostra : '');
  }

  /* ---------- pular ---------- */
  protected toca = (tipo: string): void => { if (tipo === 'desce') { this.quer = 0.17; this.segura = true; } else if (tipo === 'sobe') this.segura = false; };
  private corpo(q: Parameters<NonNullable<Sonho['ela']['pose']>>[0]): void {
    if (this.final > 1.2) return;
    const b = Math.max(0, 1 - this.topada / 0.22), r = this.tropeco > 0 ? Math.sin(this.tropeco * 26) * 0.2 : 0;
    q.move('estica', -0.1 * b);
    if (this.res) { for (const l of [1, -1] as const) q.braco(l, 1.5 + Math.sin(this.t * 14 + l) * 0.3, 0.3); q.gira('peE', 0.5, 0, 0); q.gira('peD', 0.35, 0, 0); return; }
    if (!this.noChao) { q.cala(1); const s = THREE.MathUtils.clamp(this.vy / 6, -1, 1); q.braco(1, s > 0 ? 2.5 : 1.3, 0.25); q.braco(-1, s > 0 ? 0.5 : 1.3, 0.3); q.gira('peE', 0.55 * s + 0.2, 0, 0); q.gira('peD', -0.45 * s, 0, 0); q.gira('corpo', -0.08 * s, 0, 0); }
    q.gira('cabeca', -0.08, r, 0);
  }
  private bate(g: Grupo, b: Bloco): void {
    this.vy = -0.6; this.topada = 0; b.bate = 0; const p = v3(b.x - this.px + AQUI, FUNDO + 0.4, 0.5);
    if (b.certa) {
      g.feita = true; b.foi = true; this.m.som.fx('pop1', 0.3, 1.1); const alto = p.clone().add(v3(0, 0.5, 0));
      // o último não encerra: ainda falta correr até a chegada
      if (this.feito + 1 >= this.total) { this.feito++; this.seguidos++; this.p.meta(this.feito, this.total); this.p.ganha(20, alto, '#ffe27a'); this.m.som.sino(1047); } else this.acertou(alto);
      this.faisca(p, 10, 1.1);
      for (let i = 0; i < 5; i++) { const o = this.moldes.e.clone(); o.position.set(b.x, FUNDO + 0.9, 0.1); this.mundo.add(o); const a = sorteio(-0.8, 0.8); this.anima(0.6, (k) => { o.position.set(b.x + a * k, FUNDO + 0.9 + Math.sin(k * 2.4) * 0.8, 0.1); o.scale.setScalar(Math.max(0.001, 1 - k * k)); }, () => o.removeFromParent()); }
      this.depois(0.5, () => { this.some(b.g); for (const q of g.l) if (!q.foi) { q.foi = true; this.some(q.g); } this.poe2(); });
    } else { b.foi = true; this.errou(); this.depois(0.4, () => this.some(b.g)); }
  }
  private cai(): void {
    this.erros++; this.seguidos = 0; this.m.som.fx('sopro', 0.35, 1.2);
    let i = Math.floor(this.px) + 1; while (!(this.cols.get(i)?.h !== null && this.cols.get(i) && this.cols.get(i + 1)?.h !== null)) { i++; if (i > this.px + 9) break; }
    this.res = { t: 0, x: this.px, y: this.y, X: i + 0.45, Y: (this.cols.get(i)?.h ?? 0) + 0.55 }; this.vy = 0;
  }
  protected roda(dt: number): void {
    const { m } = this; this.topada += dt; this.tropeco -= dt; this.livre -= dt; this.quer -= dt;
    const n = this.nivel;
    if (this.res) {
      const r = this.res; r.t += dt / 1.25; const k = macio(Math.min(1, r.t)); this.px = r.x + (r.X - r.x) * k; this.y = r.y + (r.Y - r.y) * k + Math.sin(k * Math.PI) * 0.7; this.vel = 0;
      this.nuvem.visible = true; this.nuvem.position.set(AQUI, this.y - 0.02, 0); this.nuvem.scale.setScalar(mola(Math.min(1, r.t * 4)));
      if (r.t >= 1) { this.res = null; this.noChao = false; this.livre = 1.2; const y = this.y; this.anima(0.35, (q) => { this.nuvem.position.set(AQUI - q * 0.6, y - 0.1, -0.4); this.nuvem.scale.setScalar(Math.max(0.001, 1 - q)); }, () => { this.nuvem.visible = false; }); }
    } else if (!this.final) {
      this.ar += dt; if (this.noChao) this.ar = 0;
      if (this.quer > 0 && (this.noChao || (this.ar < 0.1 && this.vy <= 0)) && !this.acabando) { this.vy = 6.35; this.noChao = false; this.ar = 0.11; this.quer = 0; m.som.fx('vupt1', 0.2, 1.25); for (let i = 0; i < 4; i++) m.solta('espuma', v3(AQUI - 0.1, this.y + 0.05, 0.3), sorteio(0.05, 0.09), v3(sorteio(-1, 0), sorteio(0.2, 0.7), 0.2), 0.35, 1); }
      // anda: parede e, para os pequenos, beirada seguram ela no lugar
      const x = this.px, frente = this.alto(x + 0.34), parede = frente !== null && frente > this.y + 0.1, beira = n === 0 && this.noChao && frente === null && this.alto(x + 0.1) !== null;
      const alvo = parede || beira ? 0 : this.v * (this.tropeco > 0 ? 0.45 : 1); this.preso2 = parede || beira ? this.preso2 + dt : 0;
      if (this.preso2 > 0.7) this.parada = Math.max(this.parada, this.ajudaEm + 0.1);
      this.vel += (alvo - this.vel) * (1 - Math.exp(-dt * (alvo ? 9 : 40))); if (!this.noChao && !parede) this.vel = Math.max(this.vel, this.v * 0.92);
      this.px += this.vel * dt; if (parede) this.px = Math.min(this.px, Math.ceil(x + 0.34 - 1) - 0.345);
      // sobe e desce
      const chao = Math.max(this.alto(this.px - 0.17) ?? -99, this.alto(this.px + 0.17) ?? -99);
      if (this.noChao) { if (chao < this.y - 0.03) { this.noChao = false; this.ar = 0; this.vy = 0; } else this.y = chao; }
      if (!this.noChao) {
        this.vy -= (this.vy > 0 && this.segura && this.ar < 0.42 ? 9.5 : 17) * dt; const y0 = this.y; this.y += this.vy * dt;
        if (this.vy > 0 || this.topada > 0.3) for (const g of this.grupos) if (g.q && !g.feita) { const perto = g.l.filter((b) => !b.foi && Math.abs(b.x - this.px) < 0.7).sort((a, b) => Math.abs(a.x - this.px) - Math.abs(b.x - this.px))[0]; if (perto && this.y + ALTA >= FUNDO && this.vy > 0) { this.y = FUNDO - ALTA; this.bate(g, perto); } }
        if (this.vy <= 0 && y0 >= chao - 0.12 && this.y <= chao) { this.y = chao; this.noChao = true; this.vy = 0; this.topada = 0.1; m.som.fx('mole1', 0.12, 1.2); }
        if (this.y < -2.1) this.cai();
      }
      // tentou andar para dentro de um degrau no ar: espera em cima da beirada
      for (const e of this.estrelas.slice()) if (Math.abs(e.x - this.px) < 0.5 && Math.abs(e.y - (this.y + 0.55)) < 0.68) { this.estrelas.splice(this.estrelas.indexOf(e), 1); this.p.ganha(2, v3(e.x - this.px + AQUI, e.y + 0.3, 0.2), '#ffe27a'); m.som.sino(784 + (this.pegou++ % 5) * 88); this.some(e.o, 0, 0.14); }
      for (const g of this.grupos) if (g.q && !g.feita && this.px > g.l[g.l.length - 1].x + 0.8) { g.feita = true; for (const b of g.l) if (!b.foi) { b.foi = true; this.some(b.g); } this.poe2(); }
      if (this.px >= this.fimX) { this.final = 0.001; this.pede(''); this.y = chao; this.noChao = true; this.vence(0.55); this.p.fala(`so_${this.tema}_f`); this.faisca(v3(0.2, 1.4, 0.3), 14, 1.3); }
    } else { this.final += dt; this.vel *= Math.exp(-dt * 6); }
    // na chegada ela vira para a gente
    const vira = this.final ? 0.1 : 1.0; this.ela.angulo += (vira - this.ela.angulo) * (1 - Math.exp(-dt * 6));
    this.ela.p.x = AQUI + Math.min(1, this.final / 0.8) * 0.5; this.ela.chao = this.ela.p.y = this.y; this.ela.p.z = 0.05;
    this.anda = this.noChao && !this.final && !this.res ? THREE.MathUtils.clamp(this.vel / this.v, this.preso2 > 0 ? 0.35 : 0, 1) : 0; this.perninhas = this.anda > 0.05 ? 1.4 + this.anda * 1.7 : 0;
    this.p.olhar.set(0.35, 0.2);
    this.mundo.position.x = AQUI + Math.min(1, this.final / 0.8) * 0.0 - this.px;
    // o fundo anda mais devagar
    const F = 9.6; this.fundos.forEach((g, i) => { let x = i * F - this.px * 0.3; x = ((((x + F) % (F * 3)) + F * 3) % (F * 3)) - F; g.position.x = x; });
    sobeCeu(m.cena.background as THREE.Texture, 0.15 + (this.feito / this.total) * 0.5);
    // bolas que vêm rolando: dá para pular por cima
    this.bolaEm = this.bolaEm.filter((x) => { if (x - this.px > 4.2) return true; const o = this.moldes.r.clone(); this.mundo.add(o); this.bolas.push({ o, x, y: 0.32, vy: 0, foi: false }); return false; });
    for (const b of this.bolas.slice()) {
      if (!b.foi) { b.x -= 1.15 * dt; b.o.rotation.z += (1.15 * dt) / 0.32; const h = this.alto(b.x); if (h === null || h > 0.1 || b.x < this.px - 4) { this.bolas.splice(this.bolas.indexOf(b), 1); this.some(b.o); continue; }
        if (Math.abs(b.x - this.px) < 0.5 && this.y < 0.5 && !this.res) { b.foi = true; b.vy = 5; if (this.livre <= 0) { this.livre = 1.3; this.tropeco = 0.7; this.erros++; this.seguidos = 0; m.som.fx('boing', 0.3, 0.9); this.faisca(v3(AQUI + 0.4, 0.5, 0.4), 6); } } }
      else { b.vy -= 14 * dt; b.y += b.vy * dt; b.x += 2.6 * dt; b.o.rotation.z -= dt * 9; if (b.y < -3) { this.bolas.splice(this.bolas.indexOf(b), 1); b.o.removeFromParent(); continue; } }
      b.o.position.set(b.x, b.y, b.foi ? 0.7 : 0.05);
    }
    for (const g of this.grupos) for (const b of g.l) { b.bate += dt; if (b.g.parent) b.g.position.y = FUNDO + 0.42 + Math.sin(this.t * 2 + b.fase) * 0.025 + (b.bate < 0.3 ? Math.sin((b.bate / 0.3) * Math.PI) * 0.24 : 0); }
    for (const e of this.estrelas) e.o.rotation.y = Math.sin(this.t * 2.2 + e.x) * 0.7;
    this.enche(); this.poe2();
    for (const [i, c] of this.cols) if (i < this.px - 5.5) { c.o?.removeFromParent(); this.cols.delete(i); }
    this.grupos = this.grupos.filter((g) => g.x0 > this.px - 14); for (const e of this.estrelas.slice()) if (e.x < this.px - 5) { e.o.removeFromParent(); this.estrelas.splice(this.estrelas.indexOf(e), 1); }
  }
  passo(dt: number): number { super.passo(dt); return this.anda; }
  /** Os testes: pula na hora certa. */
  piloto(): void {
    if (this.res) return; if (!this.noChao) { this.segura = this.ar < 0.42 && this.falta2(); return; }
    this.segura = false; const x = this.px, y = this.y, pula = () => { this.toca('desce'); };
    const g = this.grupos.find((q) => q.q && !q.feita), certo = g?.l.find((b) => b.certa && !b.foi), errado = g?.l.some((b) => !b.certa && !b.foi && b.x > x - 0.6 && b.x - x < 0.95);
    if (certo && certo.x - x > 0.12 && certo.x - x < 0.42) { pula(); return; }
    if (errado) return;
    const frente = this.alto(x + 0.34 + this.v * 0.14); if (frente !== null && frente > y + 0.1) { pula(); return; }
    if (this.alto(x + 0.36) === null) { pula(); return; }
    if (this.bolas.some((b) => !b.foi && b.x - x > 0 && b.x - x < 0.95)) pula();
  }
  private falta2(): boolean { return this.alto(this.px + 0.9) === null || (this.alto(this.px + 0.6) ?? 0) > this.y; }
  /** A mãozinha só aparece na hora de pular: embaixo do bloco certo, na frente do degrau, do buraco ou da bola. */
  gesto() {
    if (!this.noChao || this.res) return null;
    const x = this.px, f = this.alto(x + 0.75), b = this.grupos.some((g) => g.q && !g.feita && g.l.some((q) => q.certa && !q.foi && q.x - x > -0.15 && q.x - x < 0.7));
    return b || f === null || f > this.y + 0.1 || this.bolas.some((q) => !q.foi && q.x > x && q.x - x < 1.3) ? { de: v3(AQUI + 0.1, this.y + 0.5, 0.4) } : null;
  }
  acaba(): void { const { c, b, e, r } = this.moldes; [...c, b, e, r].forEach(solta3D); this.ela.c.raiz.rotation.set(0, 0, 0); super.acaba(); }
}
