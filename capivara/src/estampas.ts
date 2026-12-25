import * as THREE from 'three';

/* Panos das roupinhas: desenho do tecido (máscara de três cores), trama e brilho. */

/** Cores suaves, com o nome para o menino e a menina das palavras. */
export const CORES: Record<string, [number, string, string?]> = {
  rosa: [0xf08fae, 'rosa'], bebe: [0xf8c4d2, 'rosa-bebê'], pink: [0xe0568a, 'pink'], coral: [0xee7f6d, 'coral'], vermelho: [0xce443c, 'vermelho', 'vermelha'], vinho: [0x8c3145, 'vinho'],
  pessego: [0xf8bd94, 'pêssego'], amarelo: [0xf4c653, 'amarelo', 'amarela'], mostarda: [0xd39a30, 'mostarda'], creme: [0xf5e6c8, 'creme'], branco: [0xfbf6ec, 'branco', 'branca'],
  verde: [0x55a566, 'verde'], menta: [0xa3dabe, 'menta'], musgo: [0x84944b, 'musgo'], mar: [0x4db4a8, 'verde-água'], azul: [0x4684c8, 'azul'], ceu: [0x9ccbee, 'azul-céu'], marinho: [0x2c4470, 'marinho'],
  lilas: [0xb89ee0, 'lilás'], roxo: [0x7658b0, 'roxo', 'roxa'], marrom: [0x86563a, 'marrom'], caramelo: [0xc58a50, 'caramelo'], cinza: [0x98a2ad, 'cinza'], preto: [0x3a3540, 'preto', 'preta'], ouro: [0xe3b04a, 'dourado', 'dourada'], prata: [0xcfd6de, 'prateado', 'prateada'],
};
export const cor = (n: string | number): number => (typeof n === 'number' ? n : (CORES[n]?.[0] ?? 0xffffff));

/* desenhos pequenos, em volta de (0, 0), do tamanho de 20 */
const elipse = (x: number, y: number, a: number, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const roda = (n: number, f: (a: number, i: number) => string) => Array.from({ length: n }, (_, i) => f((i / n) * 2 * Math.PI, i)).join('');
const pontas = (n: number, r: number, d: number) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n; const q = i % 2 ? r * d : r; return `${(Math.sin(a) * q).toFixed(2)} ${(-Math.cos(a) * q).toFixed(2)}`; }).join('L')}Z`;
/** Cada desenho: o que vai na segunda cor e o que vai na terceira. */
export const DESENHOS: Record<string, [string, string]> = {
  coracao: ['M0 9C-6 4.500-10 1-9.800-3.500C-9.500-9.500-2-10 0-4.500C2-10 9.500-9.500 9.800-3.500C10 1 6 4.500 0 9Z', ''],
  estrela: [pontas(5, 10, 0.5), ''],
  flor: [roda(6, (a) => elipse(+(Math.sin(a) * 5.7).toFixed(2), +(-Math.cos(a) * 5.7).toFixed(2), 3.7)), elipse(0, 0, 3.3)],
  cruz: ['M-2.400-10H2.400V-5.200H7V-.6H2.400V10H-2.400V-.6H-7V-5.200H-2.400Z', ''],
  pata: [`M0 9.500C-4.500 9.500-7 7-6 3.500C-5 .5-2.500-1 0-1S5 .5 6 3.500S4.500 9.500 0 9.500Z${elipse(-7.4, -1.4, 2.1, 2.9)}${elipse(-2.8, -5.8, 2.2, 3.1)}${elipse(2.8, -5.8, 2.2, 3.1)}${elipse(7.4, -1.4, 2.1, 2.9)}`, ''],
  peixe: ['M-10 0C-6-6.500 2-6 5-1L10-5C8.500-1 8.500 1 10 5L5 1C2 6-6 6.500-10 0Z', elipse(-5.4, -1.3, 1.1)],
  folha: ['M0-10C7.500-5 6.500 4.500 0 10C-6.500 4.500-7.500-5 0-10Z', 'M-.5-6H.5V8H-.5Z'],
  lua: ['M3-9.500A9.700 9.700 0 1 0 9.500 3A8 8 0 0 1 3-9.500Z', pontas(5, 3, 0.45).replace('M', 'M')],
  nuvem: [`${elipse(-5, 1.5, 4.6)}${elipse(0.5, -1.6, 5.8)}${elipse(6, 2, 4.1)}M-5.500 1H6.500V6.100H-5Z`, ''],
  borboleta: ['M0-3C-3-9-9.500-9.500-9.700-4.500C-9.800-1-6 .8-1 .8L-1 0ZM0-3C3-9 9.500-9.500 9.700-4.500C9.800-1 6 .8 1 .8ZM0 0C-5 0-8 3.500-6.500 6.500C-5 9-1 6.500 0 1.500ZM0 0C5 0 8 3.500 6.500 6.500C5 9 1 6.500 0 1.500Z', 'M-1-5H1V6H-1Z'],
  nota: ['M-3.500 7.500A3.300 2.700 0 1 1-3.500 2.900V-7.500L7.500-10V5A3.300 2.700 0 1 1 5.300 2.400V-5L-1.300-3.500V5.500A3 3 0 0 1-3.500 7.500Z', ''],
  coroa: ['M-9 6.500L-9.500-5L-4.500-.5L0-8L4.500-.5L9.500-5L9 6.500Z', `${elipse(0, 2.6, 1.5)}${elipse(-5.4, 3, 1.1)}${elipse(5.4, 3, 1.1)}`],
  foguete: ['M0-10C4.500-6.500 5 0 3.800 5H-3.800C-5 0-4.500-6.500 0-10ZM-4 0L-7.500 5V8.500L-3.800 5ZM4 0L7.500 5V8.500L3.800 5Z', `${elipse(0, -2.6, 1.9)}M-2.400 5.800H2.400L0 10Z`],
  pomba: ['M-10-1.500C-7-4.500-4-4-2.500-1.500C-1-6 3-9.500 8.500-9.500C8-5 6-2 3.500 0C6 1 8 3 10 5.500C4 6.500-4 6.500-6 1.500C-7.500 1-9 0-10-1.500Z', 'M-10-1.500L-8-2.800L-7.800-.4Z'],
  morango: ['M0 10C-5 7-8.500 1-7.500-3C-6.500-6 6.500-6 7.500-3C8.500 1 5 7 0 10Z', 'M0-3.500L-6-3.800L-3.500-6.500L-5-9.500L0-7.300L5-9.500L3.500-6.500L6-3.800Z'],
  cereja: [`${elipse(-4.6, 5, 4.2)}${elipse(4.6, 4, 4.2)}`, 'M-5 2C-4-3-1-7 4-9.500C4.500-5 5-2 5 0L4 0C4-3 3.500-5 3-7C-1-5-3-2-4 2Z'],
  sol: [pontas(10, 10, 0.68), elipse(0, 0, 4.6)],
  gota: ['M0-10C4-4 7-.5 7 3.200A7 7 0 0 1-7 3.200C-7-.5-4-4 0-10Z', 'M-4 3.500C-4 6-2 7.300 0 7.300V6C-1.500 6-2.700 5-2.700 3.500Z'],
  barco: ['M-10 3H10L6.500 9H-6.500Z', 'M-1-10V1.500H-8.500ZM.6-7.500L7 1.500H.6Z'],
  raio: ['M2-10L-7 1.500H-1L-3 10L7-2.500H1Z', ''],
  arco: ['M-10 7A10 10 0 0 1 10 7H7.200A7.200 7.200 0 0 0-7.200 7Z', 'M-6.600 7A6.600 6.600 0 0 1 6.600 7H3.800A3.800 3.800 0 0 0-3.800 7Z'],
  sete: ['M-6-9H6.500V-5.500L.5 9H-4.200L1.400-5H-6Z', ''],
  capi: [`${elipse(-6.4, -7, 2.6)}${elipse(6.4, -7, 2.6)}M-7.800-4C-7.800-9 7.800-9 7.800-4C8 0 9 2 9 4.500C9 10-9 10-9 4.500C-9 2-8 0-7.800-4Z`, `${elipse(-4.3, -2.6, 1.5)}${elipse(4.3, -2.6, 1.5)}${elipse(-1.9, 2.4, 1.1, 0.8)}${elipse(1.9, 2.4, 1.1, 0.8)}M-3.300 5.200C-1.800 7 1.800 7 3.300 5.200L2.500 4.700C1.300 5.900-1.300 5.900-2.500 4.700Z`],
};
type Pinta = (c: CanvasRenderingContext2D, S: number) => void;
const [B, C] = ['#f0f', '#0ff']; // segunda e terceira cor
const icone = (c: CanvasRenderingContext2D, id: string, x: number, y: number, tam: number, giro = 0, troca = false) => {
  const d = DESENHOS[id]; c.save(); c.translate(x, y); c.rotate(giro); c.scale(tam / 20, tam / 20);
  c.fillStyle = troca ? C : B; c.fill(new Path2D(d[0])); if (d[1]) { c.fillStyle = troca ? B : C; c.fill(new Path2D(d[1])); } c.restore();
};
/** Espalha desenhos em duas fileiras desencontradas, sem emenda. */
const espalha = (id: string, tam = 92, cheio = true): Pinta => (c, S) => {
  for (const [x, y, g, t] of [[0.25, 0.25, -0.2, 0], [0.75, 0.75, 0.24, cheio ? 1 : 0]]) icone(c, id, x * S, y * S, tam, g, !!t);
  c.fillStyle = C; for (const [x, y] of [[0.75, 0.22], [0.25, 0.78]]) { c.beginPath(); c.arc(x * S, y * S, 9, 0, 7); c.fill(); }
};
const faixa = (c: CanvasRenderingContext2D, k: string, y: number, h: number, S: number, de = false) => { c.fillStyle = k; if (de) c.fillRect(y * S, 0, h * S, S); else c.fillRect(0, y * S, S, h * S); };
/** O jeito de cada tecido estampado. */
export const PANOS: Record<string, { nome: string; p: Pinta; rep?: number }> = {
  liso: { nome: '', p: () => {} },
  listras: { nome: 'de listras', p: (c, S) => { faixa(c, B, 0.25, 0.5, S); } },
  listrinhas: { nome: 'de listrinhas', p: (c, S) => { for (let i = 0; i < 4; i++) faixa(c, i % 2 ? C : B, i / 4 + 0.08, 0.09, S); } },
  risca: { nome: 'de risquinhos', p: (c, S) => { faixa(c, B, 0.12, 0.26, S, true); faixa(c, C, 0.7, 0.06, S, true); } },
  bolinhas: { nome: 'de bolinhas', p: (c, S) => { c.fillStyle = B; for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]]) { c.beginPath(); c.arc(x * S, y * S, S * 0.135, 0, 7); c.fill(); } } },
  confete: { nome: 'de confete', rep: 1.2, p: (c, S) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 3 ? B : C; const [x, y] = [((i * 0.618) % 1) * S, ((i * 0.383 + 0.07) % 1) * S]; for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { c.beginPath(); c.arc(x + a, y + b, 8 + (i % 4) * 3.5, 0, 7); c.fill(); } } } },
  xadrez: { nome: 'xadrez', p: (c, S) => { c.globalAlpha = 0.5; faixa(c, B, 0, 0.25, S); faixa(c, B, 0.5, 0.25, S); faixa(c, B, 0, 0.25, S, true); faixa(c, B, 0.5, 0.25, S, true); c.globalAlpha = 1; } },
  escoces: { nome: 'xadrez', rep: 1.5, p: (c, S) => { c.globalAlpha = 0.62; for (const d of [false, true]) { faixa(c, B, 0.1, 0.34, S, d); } c.globalAlpha = 0.9; for (const d of [false, true]) { faixa(c, C, 0.68, 0.045, S, d); faixa(c, C, 0.255, 0.03, S, d); } c.globalAlpha = 1; } },
  zigue: { nome: 'de zigue-zague', p: (c, S) => { for (const [y, k] of [[0.25, B], [0.75, C]] as const) { c.strokeStyle = k; c.lineWidth = S * 0.13; c.lineJoin = 'round'; c.beginPath(); for (let i = -1; i <= 5; i++) c.lineTo((i / 4) * S, y * S + (i % 2 ? -1 : 1) * S * 0.09); c.stroke(); } } },
  losango: { nome: 'de losangos', rep: 1.3, p: (c, S) => { c.fillStyle = B; c.beginPath(); c.moveTo(S / 2, 0); c.lineTo(S, S / 2); c.lineTo(S / 2, S); c.lineTo(0, S / 2); c.fill(); c.strokeStyle = C; c.lineWidth = 5; c.setLineDash([16, 10]); for (const [a, b] of [[0, 1], [1, 0]]) { c.beginPath(); c.moveTo(0, a * S); c.lineTo(S, b * S); c.stroke(); } } },
  ondas: { nome: 'de ondinhas', p: (c, S) => { for (const [y, k] of [[0.25, B], [0.75, C]] as const) { c.strokeStyle = k; c.lineWidth = S * 0.12; c.beginPath(); for (let i = -2; i <= 34; i++) c.lineTo((i / 32) * S, y * S + Math.sin((i / 16) * 2 * Math.PI) * S * 0.07); c.stroke(); } } },
  escamas: { nome: 'de escamas', p: (c, S) => { c.strokeStyle = B; c.lineWidth = 11; for (let j = 0; j < 5; j++) for (let i = -1; i < 3; i++) { c.beginPath(); c.arc((i + (j % 2 ? 0.5 : 0) + 0.25) * S * 0.5, j * S * 0.25, S * 0.25, 0, Math.PI); c.stroke(); } } },
  camuflado: { nome: 'camuflado', rep: 2, p: (c, S) => { for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? B : C; const [x, y] = [((i * 0.618) % 1) * S, ((i * 0.445) % 1) * S]; for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { c.beginPath(); for (let k = 0; k <= 20; k++) { const g = (k / 20) * 2 * Math.PI; const r = S * (0.11 + 0.035 * Math.sin(g * 3 + i) + 0.02 * Math.sin(g * 5 + i * 2)); c.lineTo(x + a + Math.cos(g) * r * 1.35, y + b + Math.sin(g) * r * 0.8); } c.fill(); } } } },
  noruega: { nome: 'de inverno', rep: 1.4, p: (c, S) => { const q = S / 16; const m = ['................', 'B...B...B...B...', '.B.B.B.B.B.B.B.B', '..B...B...B...B.', '................', '...C.......C....', '..CCC.....CCC...', '.CCCCC...CCCCC..', '..CCC.....CCC...', '...C.......C....', '................', 'B.B.B.B.B.B.B.B.', '.B.B.B.B.B.B.B.B', '................', '................', 'CCCCCCCCCCCCCCCC']; m.forEach((l, j) => [...l].forEach((k, i) => { if (k === '.') return; c.fillStyle = k === 'B' ? B : C; c.fillRect(i * q, j * q, q + 0.5, q + 0.5); })); } },
  coracoes: { nome: 'de corações', p: espalha('coracao', 84) }, estrelas: { nome: 'de estrelas', p: espalha('estrela', 92) }, flores: { nome: 'de flores', rep: 1.2, p: espalha('flor', 104) }, cruzes: { nome: 'de cruzinhas', p: espalha('cruz', 78, false) },
  patinhas: { nome: 'de patinhas', rep: 1.1, p: espalha('pata', 96, false) }, peixes: { nome: 'de peixinhos', rep: 1.2, p: espalha('peixe', 100) }, folhas: { nome: 'de folhas', p: espalha('folha', 98) }, luas: { nome: 'de luas', rep: 1.1, p: espalha('lua', 84) },
  nuvens: { nome: 'de nuvens', rep: 1.3, p: espalha('nuvem', 104, false) }, borboletas: { nome: 'de borboletas', rep: 1.3, p: espalha('borboleta', 106) }, notas: { nome: 'de notas musicais', rep: 1.2, p: espalha('nota', 90) }, morangos: { nome: 'de morangos', rep: 1.2, p: espalha('morango', 96, false) },
  cerejas: { nome: 'de cerejas', rep: 1.2, p: espalha('cereja', 100, false) }, foguetes: { nome: 'de foguetes', rep: 1.3, p: espalha('foguete', 104) }, coroas: { nome: 'de coroas', rep: 1.2, p: espalha('coroa', 92, false) }, sois: { nome: 'de sóis', rep: 1.2, p: espalha('sol', 100) }, gotas: { nome: 'de gotinhas', p: espalha('gota', 74) }, barcos: { nome: 'de barquinhos', rep: 1.3, p: espalha('barco', 104) }, raios: { nome: 'de raios', p: espalha('raio', 92) }, pombas: { nome: 'de pombinhas', rep: 1.3, p: espalha('pomba', 104, false) },
};

/** Trama de perto: cinza que vira relevo. */
const TRAMAS: Record<string, { p: Pinta; rep: number; alto: number; rug: number; met?: number; veludo: number }> = {
  algodao: { rep: 7, alto: 0.5, rug: 0.88, veludo: 0.3, p: (c, S) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = (i + j) % 2 ? 235 : 190; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect((i * S) / 16, (j * S) / 16, S / 16 + 1, S / 16 + 1); } } },
  trico: { rep: 3.2, alto: 2.4, rug: 0.95, veludo: 0.5, p: (c, S) => { c.fillStyle = '#5a5a5a'; c.fillRect(0, 0, S, S); const w = S / 4; for (let i = 0; i < 4; i++) for (let j = -1; j < 5; j++) for (const l of [-1, 1]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.55); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#ddd'); g.addColorStop(1, '#777'); c.save(); c.translate((i + 0.5 + l * 0.23) * w, (j + 0.5) * w); c.rotate(l * 0.5); c.scale(0.42, 1.05); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w * 0.55, 0, 7); c.fill(); c.restore(); } } },
  jeans: { rep: 5, alto: 0.9, rug: 0.9, veludo: 0.12, p: (c, S) => { c.fillStyle = '#c8c8c8'; c.fillRect(0, 0, S, S); c.strokeStyle = '#8f8f8f'; c.lineWidth = S / 26; for (let i = -16; i < 32; i++) { c.beginPath(); c.moveTo((i * S) / 16, 0); c.lineTo(((i + 8) * S) / 16, S); c.stroke(); } } },
  veludo: { rep: 4, alto: 0.4, rug: 0.96, veludo: 1, p: (c, S) => { c.fillStyle = '#ccc'; c.fillRect(0, 0, S, S); for (let i = 0; i < 700; i++) { const v = 150 + ((i * 37) % 100); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(((i * 0.618) % 1) * S, ((i * 0.7548) % 1) * S, 7, 7); } } },
  cetim: { rep: 2, alto: 0.05, rug: 0.32, veludo: 0.25, p: (c, S) => { c.fillStyle = '#ddd'; c.fillRect(0, 0, S, S); } },
  couro: { rep: 3, alto: 0.7, rug: 0.5, veludo: 0.1, p: (c, S) => { c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, S, S); c.strokeStyle = '#9c9c9c'; c.lineWidth = 4; for (let i = 0; i < 70; i++) { const [x, y] = [((i * 0.618) % 1) * S, ((i * 0.7548) % 1) * S]; c.beginPath(); c.arc(x, y, 14 + (i % 3) * 5, i, i + 2.4); c.stroke(); } } },
  borracha: { rep: 1, alto: 0, rug: 0.24, veludo: 0.05, p: (c, S) => { c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); } },
  palha: { rep: 4, alto: 2, rug: 0.92, veludo: 0.15, p: (c, S) => { const q = S / 6; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const d = (i + j) % 2; const g = d ? c.createLinearGradient(i * q, 0, (i + 1) * q, 0) : c.createLinearGradient(0, j * q, 0, (j + 1) * q); g.addColorStop(0, '#666'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#666'); c.fillStyle = g; c.fillRect(i * q, j * q, q, q); } } },
};
export type Tecido = keyof typeof TRAMAS;

const guardados = new Map<string, THREE.CanvasTexture>();
function quadro(chave: string, S: number, fundo: string, p: Pinta): THREE.CanvasTexture {
  let t = guardados.get(chave);
  if (!t) {
    const c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d')!; x.fillStyle = fundo; x.fillRect(0, 0, S, S); p(x, S);
    t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    guardados.set(chave, t);
  }
  return t;
}
const copia = (t: THREE.Texture, r: number) => { const c = t.clone(); c.repeat.set(r, r); return c; };
/** Máscara do pano estampado (vermelho: segunda cor; verde: terceira). */
export const mascara = (id: string) => quadro(`p_${id}`, 256, '#00f', (PANOS[id] ?? PANOS.liso).p);
const trama = (t: Tecido) => quadro(`t_${t}`, 128, '#808080', TRAMAS[t].p);
/** Desenho grande para a frente da blusa. */
export const mascaraGrande = (id: string) => { const t = quadro(`g_${id}`, 256, '#00f', (c, S) => icone(c, id, S / 2, S / 2, S * 0.92)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };

/** Engorda igual ao corpo (mesma conta de capivara.ts); aBase é o ponto da pele que a peça acompanha. */
export const PESO: { u: { value: number } } = { u: { value: 0 } };
const SEGUE = /* glsl */ `
  attribute vec3 aBase; uniform float uPeso;
  vec3 segue(vec3 p){ float g = uPeso * (uPeso > 0.0 ? 0.36 : 0.24); float meio = exp(-pow((p.y - 0.58) / 0.34, 2.0)) * (1.0 - 0.85 * smoothstep(0.86, 1.1, p.y));
    vec2 r = normalize(p.xz + vec2(0.0, 1e-4)) * 0.036 * max(uPeso, 0.0) * meio; return vec3(p.x * g * meio + r.x, 0.0, p.z * g * meio + g * 0.24 * meio * smoothstep(0.05, 0.4, p.z) + r.y); }`;
/** Faz o material acompanhar a barriga quando a peça está presa no tronco. */
export function acompanha<M extends THREE.Material>(m: M, chave: string, mais?: (s: THREE.WebGLProgramParametersWithUniforms) => void): M {
  const peso = PESO.u;
  m.onBeforeCompile = (s) => {
    s.uniforms.uPeso = peso;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n#ifdef USE_SKINNING\n${SEGUE}\n#endif`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_SKINNING\ntransformed += segue(aBase);\n#endif');
    mais?.(s);
  };
  m.customProgramCacheKey = () => `peca-${chave}`;
  return m;
}
export interface Pano { a: string | number; b?: string | number; c?: string | number; est?: string; tec?: Tecido; rep?: number; lado?: THREE.Side }
/** Pano pintado com até três cores, com trama e aquele brilhinho macio na beirada. */
export function pano(o: Pano): THREE.MeshStandardMaterial {
  const t = TRAMAS[o.tec ?? 'algodao'];
  const m = new THREE.MeshStandardMaterial({ map: copia(mascara(o.est ?? 'liso'), (o.rep ?? 1) / (PANOS[o.est ?? 'liso']?.rep ?? 1)), bumpMap: copia(trama(o.tec ?? 'algodao'), t.rep * (o.rep ?? 1)), bumpScale: t.alto, roughness: t.rug, metalness: t.met ?? 0, side: o.lado ?? THREE.FrontSide });
  const cores = [o.a, o.b ?? 'branco', o.c ?? o.b ?? 'branco'].map((x) => new THREE.Color(cor(x)));
  return acompanha(m, 'pano', (s) => tinge(s, cores, t.veludo));
}
export function tinge(s: THREE.WebGLProgramParametersWithUniforms, cores: THREE.Color[], veludo: number): void {
  Object.assign(s.uniforms, { uA: { value: cores[0] }, uB: { value: cores[1] }, uC: { value: cores[2] }, uVeludo: { value: veludo } });
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uA, uB, uC; uniform float uVeludo;')
    .replace('#include <map_fragment>', 'vec4 msk = texture2D(map, vMapUv); diffuseColor.rgb = mix(mix(uA, uB, msk.r), uC, msk.g) * mix(.82, 1.06, texture2D(bumpMap, vBumpMapUv).r);')
    .replace('#include <opaque_fragment>', 'float aro = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.5);\noutgoingLight += diffuseColor.rgb * aro * uVeludo * .55;\n#include <opaque_fragment>');
}
/** Material simples: plástico, metal, vidro, pérola. */
export function massa(c: string | number, o: { rug?: number; met?: number; op?: number; brilho?: number } = {}): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: cor(c), roughness: o.rug ?? 0.45, metalness: o.met ?? 0, transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, envMapIntensity: o.met ? 2.6 : (o.brilho ?? 1.4) });
  return acompanha(m, `liso-${(o.op ?? 1) < 1}`);
}
export const metal = (c: string | number = 'ouro', rug = 0.24) => massa(c, { met: 1, rug });
