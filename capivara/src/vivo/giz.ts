/** Os desenhos de giz da lousa. Cada um cabe num quadrado de lado 1, com o centro no zero. */
type C = CanvasRenderingContext2D;
export const GIZ = ['#fff7e6', '#ffd86b', '#ff9db5', '#8fd6ff', '#a8e08a'];
const linha = (c: C, p: [number, number][], fecha = false): void => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (fecha) c.closePath(); c.stroke(); };
const roda = (c: C, x: number, y: number, r: number, a = 0, b = 6.3): void => { c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const pontas = (n: number, r: number, d: number): [number, number][] => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * d : r; return [Math.cos(a) * q, Math.sin(a) * q]; });

/** palavra → desenho. A letra que falta é sempre a primeira. */
export const PALAVRAS: Record<string, (c: C) => void> = {
  BOLA: (c) => { roda(c, 0, 0, 0.42); c.beginPath(); c.ellipse(0, 0, 0.16, 0.42, 0, 0, 6.3); c.stroke(); linha(c, [[-0.42, 0], [0.42, 0]]); },
  SOL: (c) => { roda(c, 0, 0, 0.22); for (let i = 0; i < 8; i++) { const a = i * 0.785; linha(c, [[Math.cos(a) * 0.3, Math.sin(a) * 0.3], [Math.cos(a) * 0.46, Math.sin(a) * 0.46]]); } },
  CASA: (c) => { linha(c, [[-0.34, 0.42], [-0.34, -0.06], [0.34, -0.06], [0.34, 0.42]], true); linha(c, [[-0.46, -0.04], [0, -0.44], [0.46, -0.04]]); linha(c, [[-0.09, 0.42], [-0.09, 0.14], [0.09, 0.14], [0.09, 0.42]]); },
  FLOR: (c) => { for (let i = 0; i < 6; i++) roda(c, Math.cos(i * 1.047) * 0.17, -0.18 + Math.sin(i * 1.047) * 0.17, 0.1); roda(c, 0, -0.18, 0.08); linha(c, [[0, 0.1], [0, 0.46]]); c.beginPath(); c.ellipse(0.12, 0.3, 0.13, 0.05, -0.5, 0, 6.3); c.stroke(); },
  PEIXE: (c) => { c.beginPath(); c.ellipse(-0.08, 0, 0.32, 0.2, 0, 0, 6.3); c.stroke(); linha(c, [[0.22, 0], [0.46, -0.18], [0.46, 0.18]], true); roda(c, -0.24, -0.05, 0.025); },
  LUA: (c) => { roda(c, 0, 0, 0.42, 0.7, 5.58); c.beginPath(); c.arc(0.2, 0, 0.29, 1.1, 5.18); c.stroke(); },
  ÁRVORE: (c) => { roda(c, 0, -0.14, 0.3); linha(c, [[-0.07, 0.15], [-0.09, 0.46]]); linha(c, [[0.07, 0.15], [0.09, 0.46]]); },
  NUVEM: (c) => { c.beginPath(); c.arc(-0.24, 0.08, 0.17, 1.57, 4.4); c.arc(-0.04, -0.1, 0.22, 3.6, 5.9); c.arc(0.25, 0.06, 0.19, 4.9, 7.85); c.closePath(); c.stroke(); },
  ESTRELA: (c) => linha(c, pontas(5, 0.46, 0.45), true),
  GATO: (c) => { roda(c, 0, 0.06, 0.32); linha(c, [[-0.29, -0.1], [-0.3, -0.42], [-0.1, -0.25]]); linha(c, [[0.29, -0.1], [0.3, -0.42], [0.1, -0.25]]); for (const l of [-1, 1]) { roda(c, 0.12 * l, 0, 0.025); linha(c, [[0.1 * l, 0.13], [0.42 * l, 0.08]]); linha(c, [[0.1 * l, 0.17], [0.42 * l, 0.2]]); } linha(c, [[-0.04, 0.11], [0.04, 0.11], [0, 0.16]], true); },
};
export const FORMAS = ['circulo', 'quadrado', 'triangulo', 'estrela', 'coracao'] as const;
export type Forma = (typeof FORMAS)[number];
export const NOME_FORMA: Record<Forma, string> = { circulo: 'Círculo', quadrado: 'Quadrado', triangulo: 'Triângulo', estrela: 'Estrela', coracao: 'Coração' };
const CORACAO = 'M0 .42C-.55 .05-.48-.38-.2-.38C-.06-.38 0-.26 0-.2C0-.26 .06-.38 .2-.38C.48-.38 .55 .05 0 .42Z';
export function desenhaForma(c: C, f: Forma): void {
  if (f === 'circulo') roda(c, 0, 0, 0.4); else if (f === 'quadrado') linha(c, [[-0.37, -0.37], [0.37, -0.37], [0.37, 0.37], [-0.37, 0.37]], true);
  else if (f === 'triangulo') linha(c, [[0, -0.42], [0.45, 0.36], [-0.45, 0.36]], true); else if (f === 'estrela') linha(c, pontas(5, 0.46, 0.45), true); else c.stroke(new Path2D(CORACAO));
}
/** A mesma forma, cheia, para os botões da resposta. */
export const svgForma = (f: Forma): string => {
  const d = { circulo: '<circle r=".4"/>', quadrado: '<rect x="-.37" y="-.37" width=".74" height=".74" rx=".05"/>', triangulo: '<path d="M0-.42 .45 .36-.45 .36Z"/>', estrela: `<path d="M${pontas(5, 0.46, 0.45).map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join('L')}Z"/>`, coracao: `<path d="${CORACAO}"/>` }[f];
  return `<svg viewBox="-.56 -.56 1.12 1.12" width="46" height="46" style="--f:${{ circulo: '#5aa9e0', quadrado: '#ffc93c', triangulo: '#6fb84a', estrela: '#ff9f43', coracao: '#f0506e' }[f]}" aria-hidden="true">${d}</svg>`;
};
/** Prepara o giz: cor, grossura e o quadrado de lado `t` com centro em (x, y). */
export function giz(c: C, cor: string, x: number, y: number, t: number, f: () => void): void { c.save(); c.translate(x, y); c.scale(t, t); c.strokeStyle = cor; c.lineWidth = 0.055; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 0.94; f(); c.restore(); }
export function escreve(c: C, t: string, x: number, y: number, tam: number, cor: string): void { c.save(); c.font = `400 ${tam}px 'Lilita One', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cor; c.globalAlpha = 0.94; c.fillText(t, x, y); c.restore(); }
