/** O cenário da pracinha: gramado, calçadinha, plantas e enfeites, em poucas malhas. */
import * as THREE from 'three';
import { chaoLargo } from '../leve/chao';
import type { Cenario } from '../cenarios';
import { Obra } from '../festas/obra';
import { calcada, mata, pracinha } from './pecas';

export function parque(): Cenario {
  const g = new THREE.Group();
  const grama = new THREE.Mesh(chaoLargo(42), new THREE.MeshStandardMaterial({ color: 0x57a52c, roughness: 1 }));
  grama.rotation.x = -Math.PI / 2;
  grama.receiveShadow = true;
  const o = new Obra();
  pracinha(o);
  const longe: [string, number, number, number][] = [];
  // fileira de árvores no fundo e dos lados, para a pracinha ficar aconchegante
  for (let i = 0; i < 19; i++) { const a = -1.32 + (i / 18) * 2.64; const r = 20 + (i % 3) * 2.6; longe.push([['tree_a_far', 'tree_b_far', 'pine_a_far', 'tree_c_far', 'pine_b_far'][i % 5], 0.72 + (i % 4) * 0.09, Math.sin(a) * r, -Math.cos(a) * r + 2]); }
  const perto: [string, number, number, number][] = [
    ['tree_a', 0.62, -8.8, -7.2], ['tree_c', 0.62, 9.2, -6.4],
    ['bush_a', 0.75, -6.4, -9.4], ['bush_b', 0.7, 6.6, -9.4], ['bush_a', 0.62, -5.6, -9.8], ['bush_b', 0.62, 4.8, -9.75], ['bush_a', 0.7, 6.2, -1.2], ['bush_b', 0.66, -7.4, -0.8], ['bush_b', 0.6, 5.6, 1.6],
    ['rock_a', 0.3, 5.9, -5.6], ['rock_b', 0.28, -6.6, -4.6],
  ];
  const flores: [string, number, number, number][] = [];
  let s = 5;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pisos: [number, number, number][] = [[0, -1.7, 2.7], [-2.15, -6.4, 2.85], [2.3, -6.3, 3.1], [-4.4, 1.1, 2.7], [0, 1.9, 2.5], [-0.1, -4.2, 0.8], [4.75, -5, 0.85], [-5.6, -3.6, 0.85]];
  for (let i = 0; flores.length < 46 && i < 300; i++) {
    const [x, z] = [(r() - 0.5) * 14, -9.6 + r() * 14];
    if (pisos.some(([a, b, c]) => Math.hypot(x - a, z - b) < c) || (Math.abs(x) < 1.4 && z > 0)) continue;
    flores.push([['grass_a', 'clover', 'flower_a', 'grass_b', 'flower_b', 'grass_a'][i % 6], [0.2, 0.2, 0.17, 0.2, 0.17, 0.24][i % 6], x, z]);
  }
  g.add(grama, calcada(), o.fecha(), mata(longe, false), mata(perto, true), mata(flores, false));
  return { grupo: g, ceu: 0x5bbcf2 };
}
