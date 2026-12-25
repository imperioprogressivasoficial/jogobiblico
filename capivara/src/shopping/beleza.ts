/** O salão de beleza: penteadeira com espelho de luzes. Ela senta na frente e o cantinho de maquiagem de sempre abre. */
import * as THREE from 'three';
import { azulejo, listras, sala } from '../cenarios';
import { Obra, coracao } from '../festas/obra';
import { vaso } from '../festas/pecas';
import { batom } from './pecas';
import type { Sala } from './shopping';

const { PI } = Math;
const OURO = 0xdcae45, BRANCO = 0xfffaf0, ROSA = 0xdf7f9b, MADEIRA = 0xb67c48;

function montaSala(): THREE.Group {
  const g = sala(listras('#f8dfe0', '#f5d3d7'), azulejo('#fff4e8', '#ecd2cc', 9, 6), 0xfffaf0);
  const o = new Obra();
  o.em(0, 0, 0, () => {
    // bancada comprida com gavetas
    o.cor(BRANCO, 0.45).cubo(4.6, 0.1, 0.62, 0, 0.92, -2.3, 0, 0, 0, 0.03).cor(0xf2c3cc, 0.6).cubo(4.4, 0.86, 0.5, 0, 0.06, -2.34, 0, 0, 0, 0.03);
    for (let i = 0; i < 6; i++) { const x = -1.83 + i * 0.73; for (const y of [0.14, 0.52]) { o.cor(0xf9dde0, 0.5).cubo(0.66, 0.33, 0.04, x, y, -2.08, 0, 0, 0, 0.02).cor(OURO, 0.3).bola(0.032, x, y + 0.17, -2.05); } }
    // espelho grande e redondo, com as lâmpadas em volta (fica atrás da cabeça dela)
    o.cor(OURO, 0.32).tubo(1.12, 1.12, 0.08, 0, 2.02, -2.64, PI / 2, 0, 0, 60).cor(BRANCO, 0.4).tubo(1.06, 1.06, 0.04, 0, 2.02, -2.56, PI / 2, 0, 0, 60).cor(0xd3ebf0, 0.05, 'liso', 0.14).tubo(0.88, 0.88, 0.02, 0, 2.02, -2.525, PI / 2, 0, 0, 60);
    o.cor(0xf2fbfd, 0.05, 'liso', 0.22).cubo(0.16, 1.2, 0.006, -0.3, 1.42, -2.5, 0, 0, -0.5, 0.002).cubo(0.07, 1.0, 0.006, -0.02, 1.5, -2.5, 0, 0, -0.5, 0.002);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI; o.cor(0xfff0c4, 0.6, 'liso', 0.95).bola(0.062, Math.sin(a) * 0.97, 2.02 + Math.cos(a) * 0.97, -2.52, 1, 1, 0.9, 0, 0, 0, 10); }
    // prateleiras dos lados com potinhos
    for (const l of [-1, 1]) for (const y of [1.55, 2.15]) {
      o.cor(BRANCO, 0.5).cubo(0.95, 0.05, 0.26, 1.78 * l, y, -2.56, 0, 0, 0, 0.015);
      for (let i = 0; i < 4; i++) { const x = 1.78 * l - 0.33 + i * 0.22, h = 0.14 + ((i * 7 + (y > 2 ? 3 : 0)) % 4) * 0.05; o.cor([ROSA, 0x8fc4bd, 0xe9b65b, 0xb39ad6][(i + (l > 0 ? 1 : 0) + (y > 2 ? 2 : 0)) % 4], 0.25).tubo(0.062, 0.07, h, x, y + 0.05, -2.55).cor(OURO, 0.32).tubo(0.032, 0.036, 0.06, x, y + 0.05 + h, -2.55); }
    }
    // em cima da bancada: batom, pincéis no copo, pote de pó e escova
    o.em(-1.3, 1.02, -2.25, () => batom(o), 0, 0.62); o.em(1.32, 1.02, -2.2, () => { o.cor(0x8fc4bd, 0.35).tubo(0.13, 0.11, 0.24, 0, 0, 0, 0, 0, 0, 24); for (let i = 0; i < 5; i++) o.em((i - 2) * 0.035, 0.1, 0, () => o.cor(MADEIRA, 0.5, 'madeira').tubo(0.012, 0.014, 0.26).cor(OURO, 0.3).tubo(0.02, 0.014, 0.05, 0, 0.26, 0).cor([0xf4c7cf, 0xe9b65b, 0xf4e4d0][i % 3], 1, 'palha').bola(0.034, 0, 0.35, 0, 1, 1.5, 1, 0, 0, 0, 9), i * 1.3, 1, 0, (2 - i) * 0.13); });
    o.cor(0xf0b0bf, 0.4).tubo(0.17, 0.17, 0.1, -0.92, 1.02, -2.2, 0, 0, 0, 28).cor(OURO, 0.3).tubo(0.175, 0.175, 0.035, -0.92, 1.12, -2.2, 0, 0, 0, 28).cor(BRANCO, 1, 'palha').bola(0.12, -0.92, 1.2, -2.2, 1, 0.6, 1);
    // tapete e pufes
    o.cor(ROSA, 0.95, 'pano').tubo(1.5, 1.5, 0.02, 0, 0, -0.1, 0, 0, 0, 48).cor(0xfdeef0, 0.95, 'pano').tubo(1.34, 1.34, 0.026, 0, 0, -0.1, 0, 0, 0, 48);
    for (const l of [-1, 1]) { o.cor(ROSA, 0.9, 'pano').torno([[0.36, 0.02], [0.42, 0.12], [0.42, 0.38], [0.36, 0.48], [0.001, 0.5]], 1.85 * l, 0, -1.2, 28).cor(OURO, 0.4).bola(0.04, 1.85 * l, 0.5, -1.2); }
    for (const l of [-1, 1]) o.em(2.35 * l, 0, -2.1, () => vaso(o, 0xfdf3e2, [0xe58aa0, 0xf7cdd6, 0xfff3df], 9, 1.15));
    // bandeirinha de corações lá em cima
    for (let i = 0; i < 9; i++) { const x = -2 + i * 0.5; o.cor([ROSA, 0xf3c659, 0x8fc4bd][i % 3], 0.8, 'pano', 0, 0, 0.3).forma(coracao(), 0.1, x, 3.5 - Math.cos((x / 2) * 1.3) * 0.22, -2.6, 0, 0, 0, 0.12, 0.02); }
  }, 0, 1, 0, 0, 0.32);
  g.add(o.fecha());
  return g;
}

export interface Penteadeira { aberto: boolean; abre(): void; fecha(): void }
export function beleza(grupo: THREE.Group, camarim: () => Penteadeira, ocupa: (sim: boolean) => void, sai: () => void): Sala & { pronta(): void } {
  let g: THREE.Group | null = null, aqui = false;
  return {
    vista: { alto: 3.95, largo: 2.6, olho: 1.6, alvo: 1.12 },
    abre() { g ??= montaSala(); if (!g.parent) grupo.add(g); g.visible = aqui = true; ocupa(true); camarim().abre(); },
    fecha() { aqui = false; if (g) g.visible = false; if (camarim().aberto) camarim().fecha(); },
    botoes(b) { b.innerHTML = ''; },
    presa: () => true,
    volta() { if (!camarim().aberto) return false; camarim().fecha(); return true; },
    /** Tocou em "Pronto": ela comemora um pouquinho e volta para o corredor. */
    pronta() { if (aqui) { aqui = false; setTimeout(sai, 1500); } },
  };
}
