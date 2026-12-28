/** O quintal dos joguinhos: céu, morros, árvores, cerca e a casinha dela ao fundo. É montado uma vez e serve para todos. */
import * as THREE from 'three';
import { chaoLargo } from '../leve/chao';
import { descarrega } from '../leve/aos-poucos';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { modelo } from '../cenarios';
import type { Casa } from '../dados';
import { casa } from '../vila';
import { arbusto, arvore } from './pecas';

export const mat = (color: THREE.ColorRepresentation, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
export const CEU = 0xcfeefb;
const semente = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };

const RUIDO = `
float acaso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y); }`;
/** Chão com manchas e fiapos na cor, sem parecer um plástico liso. */
export function chao(cor: number, jeito: 'grama' | 'terra'): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 1 });
  m.customProgramCacheKey = () => `terreiro-${jeito}`;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <project_vertex>', '#include <project_vertex>\nvP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;${RUIDO}`).replace('#include <color_fragment>', jeito === 'grama' ? `#include <color_fragment>
      float g = ruido(vP.xz * .9) * .6 + ruido(vP.xz * 2.7 + 9.) * .4;
      float fio = ruido(vP.xz * vec2(46., 15.) + ruido(vP.xz * 3.) * 5.);
      float perto = 1. - smoothstep(6., 20., length(vP.xz));
      diffuseColor.rgb *= mix(vec3(.84, .9, .78), vec3(1.16, 1.1, .92), g) * (1. + (fio - .5) * .34 * perto);` : `#include <color_fragment>
      float g = ruido(vP.xz * 1.3) * .55 + ruido(vP.xz * 5.) * .45;
      float grao = ruido(vP.xz * 60.) - .5;
      diffuseColor.rgb *= (.9 + .2 * g) * (1. + grao * .12);`);
  };
  return m;
}

function nuvem(): THREE.Mesh {
  const g = mergeGeometries([[0, 0, 0, 1], [1.05, -0.12, 0.1, 0.78], [-1.1, -0.15, 0.05, 0.72], [0.5, 0.45, -0.1, 0.72], [-0.45, 0.38, 0, 0.66], [1.85, -0.3, 0, 0.45], [-1.85, -0.32, 0, 0.42]].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 20, 14).translate(x, y, z)));
  g.scale(1, 0.62, 0.8);
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xbfdff2, emissiveIntensity: 0.55, fog: false }));
}

export interface Terreiro { grupo: THREE.Group; passo(t: number): void; casa(c: Casa): void }
let feito: Terreiro | null = null;
export function terreiro(): Terreiro {
  if (feito) return feito;
  const g = new THREE.Group();
  const grama = new THREE.Mesh(chaoLargo(46), chao(0x7cad50, 'grama'));
  grama.rotation.x = -Math.PI / 2;
  grama.receiveShadow = true;
  g.add(grama);

  // céu que clareia perto do chão
  const geo = new THREE.SphereGeometry(52, 32, 20);
  const pos = geo.getAttribute('position');
  const cores = new Float32Array(pos.count * 3);
  const [alto, baixo, c] = [new THREE.Color(0x58b8ee), new THREE.Color(CEU), new THREE.Color()];
  for (let i = 0; i < pos.count; i++) { c.lerpColors(baixo, alto, THREE.MathUtils.smoothstep(pos.getY(i) / 52, 0.02, 0.5)); c.toArray(cores, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })));

  for (const [x, z, r, a, cor] of [[-13, -31, 15, 4.6, 0x8cc65c], [9, -34, 17, 5.6, 0x7fbd55], [24, -28, 12, 3.6, 0x93cb63], [-28, -27, 12, 3.4, 0x7fbd55]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), mat(cor, 1));
    m.scale.set(r, a, r * 0.6);
    m.position.set(x, -0.4, z);
    g.add(m);
  }
  const nuvens = [[-7, 13, -30, 1.7], [8, 16.5, -34, 2.1], [-15, 19, -36, 2.4], [16, 11, -31, 1.4], [1, 22, -36, 1.8]].map(([x, y, z, s]) => { const n = nuvem(); n.position.set(x, y, z); n.scale.setScalar(s); g.add(n); return n; });

  // cerca de ripas brancas
  const ripa = new THREE.Shape();
  ripa.moveTo(-0.13, 0); ripa.lineTo(0.13, 0); ripa.lineTo(0.13, 0.82); ripa.quadraticCurveTo(0.12, 0.93, 0, 1.02); ripa.quadraticCurveTo(-0.12, 0.93, -0.13, 0.82); ripa.closePath();
  const gr = new THREE.ExtrudeGeometry(ripa, { depth: 0.05, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 6 });
  const branca = mat(0xfff7e8, 0.8);
  const n = 44;
  const ripas = new THREE.InstancedMesh(gr, branca, n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) ripas.setMatrixAt(i, m4.makeRotationZ((semente(i) - 0.5) * 0.05).setPosition((i - (n - 1) / 2) * 0.4, -0.02 + semente(i + 60) * 0.05, -7.4));
  ripas.castShadow = ripas.receiveShadow = true;
  g.add(ripas);
  for (const y of [0.3, 0.66]) { const t = new THREE.Mesh(new THREE.BoxGeometry(n * 0.4, 0.1, 0.05), branca); t.position.set(0, y, -7.45); g.add(t); }

  const lar = new THREE.Group();
  lar.position.set(3.9, 0, -11.5);
  lar.rotation.y = -0.3;
  lar.scale.setScalar(2.5);
  g.add(lar);
  const poe = (nome: string, s: number, x: number, z: number, i: number) => g.add(modelo(`n_${nome}`, s, x, 0, z, semente(i) * 6.28));
  ([['a', 1.05, -3.9, -9.4], ['a', 1.15, -7.4, -11], ['a', 1.2, -1.2, -15.5], ['a', 1.1, 8.8, -12.4], ['a', 1.6, 1.4, -21], ['a', 1.5, -10.5, -17], ['a', 1.7, 7.5, -22], ['a', 1.6, 14, -18], ['a', 1.6, -5, -22],
    ['b', 0.72, -3.1, -6.7], ['b', 0.66, 3.4, -6.8], ['b', 0.85, 5.8, -6.5], ['b', 0.9, -5.6, -6.5]] as [string, number, number, number][]).forEach(([k, s, x, z], i) => { const o = (k === 'a' ? arvore : arbusto)(s, i); o.position.set(x, 0, z); o.rotation.y = semente(i) * 6.28; o.traverse((q) => { q.castShadow = false; }); g.add(o); });
  poe('rock_a', 0.22, 2.5, -5.4, 13); poe('rock_b', 0.17, -2.2, -5.7, 14);
  for (let i = 0; i < 64; i++) {
    const z = -6.6 + semente(i + 120) * 9.6;
    const x = (semente(i + 50) - 0.5) * 13;
    if (Math.abs(x) < 3 && z > -4.4) continue;
    poe(['clover', 'flower_a', 'clover', 'flower_b', 'grass_b'][i % 5], [0.24, 0.17, 0.27, 0.16, 0.15][i % 5], x, z, i + 200);
  }
  let era = '';
  feito = {
    grupo: g,
    passo: (t) => nuvens.forEach((q, i) => { q.position.x += Math.cos(t * 0.05 + i) * 0.002; }),
    casa: (k) => { if (era === (era = JSON.stringify(k))) return; descarrega(lar); lar.clear(); lar.add(casa(k)); },
  };
  return feito;
}

/** Um chão riscado ou batido, de borda macia, por cima da grama. */
export function clareira(rx: number, rz: number, cor: number, x = 0, z = 0): THREE.Mesh {
  const f = new THREE.Shape(Array.from({ length: 56 }, (_, i) => { const a = (i / 56) * Math.PI * 2; const k = 1 + Math.sin(a * 5 + 1) * 0.02 + Math.sin(a * 9) * 0.015; return new THREE.Vector2(Math.cos(a) * rx * k, Math.sin(a) * rz * k); }));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(f, 1), chao(cor, 'terra'));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.012, z);
  m.receiveShadow = true;
  return m;
}
