/** Os passarinhos do comedouro: todos do Brasil, cada um com as suas cores, o seu bico e um fato curtinho e verdadeiro. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';

type Bico = 'curto' | 'fino' | 'tucano' | 'gancho' | 'papo';
export interface Ave { id: string; nome: string; fato: string; /** Pedaços do canto: [qual som, tom, atraso]. */ canto: [1 | 2 | 3, number, number][]; noite?: boolean; flor?: boolean;
  corpo: number; barriga: number; asa: number; cabeca: number; bico: Bico; corBico: number; tam: number; cauda: number; topete?: number; faixa?: number; olhao?: boolean; rosto?: number }
export const AVES: Ave[] = [
  { id: 'bemtevi', nome: 'Bem-te-vi', fato: 'Ele canta o próprio nome!', canto: [[1, 1.0, 0], [2, 1.15, 0.45]], corpo: 0x8a6a44, barriga: 0xffd23f, asa: 0x7a5a38, cabeca: 0x2f2a28, faixa: 0xfffaf0, bico: 'curto', corBico: 0x2f2a28, tam: 1, cauda: 0.17 },
  { id: 'sabia', nome: 'Sabiá-laranjeira', fato: 'É a ave símbolo do Brasil.', canto: [[2, 0.85, 0], [3, 0.95, 0.4], [2, 1.05, 0.8]], corpo: 0x8c7a68, barriga: 0xe8873a, asa: 0x7a6a5a, cabeca: 0x8c7a68, bico: 'curto', corBico: 0xe2b04a, tam: 1.05, cauda: 0.19 },
  { id: 'canario', nome: 'Canário-da-terra', fato: 'O macho é todo amarelinho.', canto: [[3, 1.35, 0], [3, 1.5, 0.22], [3, 1.4, 0.44], [1, 1.45, 0.7]], corpo: 0xf5c733, barriga: 0xffdf5e, asa: 0xc9a23a, cabeca: 0xf7a531, bico: 'curto', corBico: 0xe8b98a, tam: 0.82, cauda: 0.15 },
  { id: 'beijaflor', nome: 'Beija-flor', fato: 'Ele consegue voar para trás!', canto: [[3, 1.9, 0], [3, 2.05, 0.14], [3, 1.95, 0.28]], flor: true, corpo: 0x2fa36b, barriga: 0xbfe8d2, asa: 0x5b7f9a, cabeca: 0x2b7fc0, bico: 'fino', corBico: 0x3a2c28, tam: 0.66, cauda: 0.16 },
  { id: 'joao', nome: 'João-de-barro', fato: 'Ele constrói a casa com barro.', canto: [[1, 0.9, 0], [1, 1.0, 0.18], [1, 1.1, 0.36], [1, 1.0, 0.54]], corpo: 0xb5703c, barriga: 0xe8c9a0, asa: 0x9a5c30, cabeca: 0xb5703c, bico: 'curto', corBico: 0x6b5142, tam: 0.98, cauda: 0.17 },
  { id: 'cardeal', nome: 'Cardeal', fato: 'O topete dele é vermelhinho.', canto: [[2, 1.15, 0], [1, 1.25, 0.35], [2, 1.2, 0.65]], corpo: 0x8f9aa5, barriga: 0xfffaf0, asa: 0x76818c, cabeca: 0xd8362c, topete: 0xd8362c, bico: 'curto', corBico: 0xe6dccb, tam: 0.94, cauda: 0.18 },
  { id: 'periquito', nome: 'Periquito', fato: 'Vive sempre junto dos amigos.', canto: [[3, 1.2, 0], [2, 1.5, 0.2], [3, 1.3, 0.38]], corpo: 0x5fbf3c, barriga: 0xa9dd5a, asa: 0x3f9a45, cabeca: 0x7ccf46, bico: 'gancho', corBico: 0xf0c9a0, tam: 0.88, cauda: 0.25 },
  { id: 'tucano', nome: 'Tucano-toco', fato: 'O bicão dele é bem leve.', canto: [[1, 0.55, 0], [1, 0.52, 0.5]], corpo: 0x2a2730, barriga: 0xfffaf0, asa: 0x24212a, cabeca: 0x2a2730, rosto: 0xf59a2e, bico: 'tucano', corBico: 0xf58a1f, tam: 1.3, cauda: 0.2 },
  { id: 'arara', nome: 'Arara-azul', fato: 'É a maior de todas as araras.', canto: [[2, 0.5, 0], [2, 0.56, 0.35]], corpo: 0x2456b8, barriga: 0x2f68cc, asa: 0x1d479e, cabeca: 0x2f68cc, rosto: 0xffd23f, bico: 'gancho', corBico: 0x2b2830, tam: 1.42, cauda: 0.46 },
  { id: 'coruja', nome: 'Corujinha', fato: 'Ela enxerga bem no escuro.', canto: [[1, 0.42, 0], [1, 0.38, 0.6]], noite: true, corpo: 0xa87c52, barriga: 0xf1dfc0, asa: 0x8c643f, cabeca: 0xa87c52, rosto: 0xf5e9d2, bico: 'papo', corBico: 0xe2a63c, tam: 1.12, cauda: 0.1, olhao: true },
];
export const ave = (id: string): Ave | undefined => AVES.find((a) => a.id === id);

export interface Voador { g: THREE.Group; bate(t: number, rapidez: number): void; cabeca: THREE.Group }
export function passaro(a: Ave): Voador {
  const g = new THREE.Group(), o = new Obra();
  o.cor(a.corpo, 0.9, 'pano').varia(0.02).bola(0.15, 0, 0.16, -0.01, 0.86, 1, 1.12, 0.34, 0, 0, 20).cor(a.barriga, 0.9, 'pano').bola(0.137, 0, 0.145, 0.034, 0.84, 0.98, 1.02, 0.28, 0, 0, 20);
  o.em(0, 0.13, -0.13, () => { for (const x of [-0.035, 0, 0.035]) o.cor(x ? a.asa : a.corpo, 0.9, 'pano').bola(a.cauda / 2, x, 0, -a.cauda * 0.42, 0.034 / a.cauda * 2.3, 0.1, 1, 0, x * 3, 0, 9); }, 0, 1, a.cauda > 0.3 ? -0.62 : -0.28);
  for (const l of [-1, 1]) { o.cor(a.bico === 'tucano' ? 0x4a7fc0 : 0xb98a5c, 0.7).barra([0.045 * l, 0.045, 0.02], [0.05 * l, 0, 0.03], 0.01); for (const q of [-0.5, 0, 0.5]) o.barra([0.05 * l, 0.004, 0.03], [0.05 * l + Math.sin(q) * 0.045, 0.004, 0.03 + Math.cos(q) * 0.045], 0.007, 0.005, 5); }
  g.add(o.fecha());
  const cabeca = new THREE.Group(), c = new Obra(); cabeca.position.set(0, 0.285, 0.075);
  const R = a.olhao ? 0.125 : 0.103;
  c.cor(a.cabeca, 0.9, 'pano').bola(R, 0, 0.03, 0, 1, 0.98, 1, 0, 0, 0, 20);
  if (a.faixa !== undefined) c.cor(a.faixa, 0.9, 'pano').aro(R * 0.97, 0.017, 0, 0.062, 0, Math.PI / 2 - 0.22, 0, 0, 6.283, 26).cor(a.faixa, 0.9, 'pano').bola(0.075, 0, -0.022, 0.035, 1, 0.7, 1);
  if (a.rosto !== undefined && !a.olhao) for (const l of [-1, 1]) c.cor(a.rosto, 0.8).bola(a.bico === 'tucano' ? 0.045 : 0.034, 0.068 * l, 0.045, 0.058, 0.6, 1, 0.8);
  if (a.rosto !== undefined && a.bico === 'tucano') c.cor(0xfffaf0, 0.9, 'pano').bola(0.082, 0, -0.022, 0.045, 0.95, 0.9, 0.7);
  if (a.olhao) for (const l of [-1, 1]) c.cor(a.rosto!, 0.9, 'pano').bola(0.062, 0.05 * l, 0.045, 0.082, 1, 1, 0.5).cor(0xffb52e, 0.3).bola(0.036, 0.05 * l, 0.047, 0.107, 1, 1, 0.45).cor(0x1a1210, 0.15).bola(0.024, 0.049 * l, 0.047, 0.121, 1, 1, 0.45).cor(0xffffff, 0.2, 'liso', 0.7).bola(0.008, 0.043 * l, 0.056, 0.132).cor(a.asa, 0.9, 'pano').em(0.062 * l, 0.13, 0, () => c.bola(0.036, 0, 0, 0, 0.6, 1.4, 0.6), 0, 1, 0, -0.42 * l);
  else for (const l of [-1, 1]) c.cor(0x1a1210, 0.12).bola(0.0205, 0.072 * l, 0.05, 0.068, 0.7, 1, 0.9, 0, 0, 0, 12).cor(0xffffff, 0.2, 'liso', 0.7).bola(0.0065, 0.079 * l, 0.058, 0.08);
  if (a.topete !== undefined) for (const [y, z, r] of [[0.13, 0.03, -0.3], [0.142, -0.012, -0.75], [0.125, -0.052, -1.15]]) c.cor(a.topete, 0.9, 'pano').em(0, y, z, () => c.bola(0.028, 0, 0.02, 0, 0.6, 1.9, 0.7), 0, 1, r);
  c.cor(a.corBico, 0.45);
  if (a.bico === 'curto') c.tubo(0.001, 0.026, 0.07, 0, 0.026, 0.09, Math.PI / 2, 0, 0, 10);
  else if (a.bico === 'fino') c.barra([0, 0.028, 0.09], [0, 0.012, 0.27], 0.011, 0.005, 7);
  else if (a.bico === 'papo') c.em(0, 0.02, 0.118, () => c.tubo(0.001, 0.02, 0.045, 0, 0, 0, 2.5, 0, 0, 9));
  else if (a.bico === 'gancho') c.em(0, 0.03, 0.092, () => c.bola(0.042, 0, 0, 0, 0.72, 1, 1, 0, 0, 0, 12).tubo(0.001, 0.027, 0.062, 0, -0.012, 0.022, 2.75, 0, 0, 10));
  else c.em(0, 0.024, 0.08, () => { c.bola(0.13, 0, 0.004, 0.11, 0.25, 0.36, 1, 0.1, 0, 0, 16).cor(0x2a2028, 0.4).bola(0.034, 0, -0.012, 0.225, 0.72, 0.9, 0.8).cor(0x2a2028, 0.5).aro(0.04, 0.012, 0, 0.002, 0.012, 0, 0, 0, 6.283, 16, 0.75, 1.05, 1); });
  cabeca.add(c.fecha()); g.add(cabeca);
  const asas = [-1, 1].map((l) => { const w = new Obra(), x = new THREE.Group(); w.cor(a.asa, 0.9, 'pano').bola(0.13, 0.02 * l, -0.05, -0.06, 0.2, 0.62, 1.12, 0.5, 0, 0, 14).cor(a.corpo, 0.9, 'pano').bola(0.08, 0.03 * l, -0.02, 0, 0.24, 0.72, 0.95, 0.4, 0, 0, 12); x.position.set(0.115 * l, 0.22, 0.01); x.add(w.fecha()); g.add(x); return x; });
  g.scale.setScalar(a.tam);
  return { g, cabeca, bate: (t, r) => { const q = r ? 0.9 + Math.sin(t * r) * 0.95 : 0; asas[0].rotation.z = -q; asas[1].rotation.z = q; } };
}
