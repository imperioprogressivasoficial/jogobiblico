/** O cenário da horta: gramado, cerca de madeira, canteiros, galinheiro e árvores no fundo, em poucas malhas. */
import * as THREE from 'three';
import { chaoLargo } from '../leve/chao';
import type { Cenario } from '../cenarios';
import { Obra } from '../festas/obra';
import { mata } from '../parque/pecas';
import { quintalzinho } from './pecas';

export function horta(): Cenario {
  const g = new THREE.Group();
  const grama = new THREE.Mesh(chaoLargo(40), new THREE.MeshStandardMaterial({ color: 0x57a52c, roughness: 1 }));
  grama.rotation.x = -Math.PI / 2; grama.receiveShadow = true;
  const o = new Obra(); quintalzinho(o);
  const longe: [string, number, number, number][] = [];
  for (let i = 0; i < 15; i++) { const a = -1.15 + (i / 14) * 2.3, r = 16 + (i % 3) * 2.4; longe.push([['tree_a_far', 'tree_b_far', 'pine_a_far', 'tree_c_far', 'pine_b_far'][i % 5], 0.7 + (i % 4) * 0.08, Math.sin(a) * r, -Math.cos(a) * r + 1]); }
  const perto: [string, number, number, number][] = [['tree_b', 0.62, -4.3, -7.4], ['tree_a', 0.64, 4.6, -7.8], ['tree_c', 0.56, 0.6, -9.2], ['bush_a', 0.6, -3.7, -5.6], ['bush_b', 0.5, 3.7, -5.6], ['bush_b', 0.62, -5.4, -4.2], ['bush_a', 0.6, 5.2, -3.8], ['bush_a', 0.5, -3.5, 0.4], ['bush_b', 0.5, 3.4, 0.9]];
  const flores: [string, number, number, number][] = [];
  let s = 11;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; flores.length < 40 && i < 260; i++) {
    const [x, z] = [(r() - 0.5) * 11, -5.8 + r() * 9.8];
    if ((Math.abs(x) < 2.2 && z > 0.4 && z < 3.3) || (Math.abs(x) < 0.9 && z < 0.6) || Math.hypot(x + 2.0, z + 2.6) < 1.7 || Math.hypot(x - 1.75, z + 3.5) < 1.3 || Math.hypot(x - 1.5, z + 0.2) < 0.4) continue;
    flores.push([['grass_a', 'clover', 'flower_a', 'grass_b', 'flower_b', 'grass_a'][i % 6], [0.2, 0.2, 0.17, 0.2, 0.17, 0.24][i % 6], x, z]);
  }
  g.add(grama, o.fecha(), mata(longe, false), mata(perto, true), mata(flores, false));
  return { grupo: g, ceu: 0x5bbcf2 };
}
