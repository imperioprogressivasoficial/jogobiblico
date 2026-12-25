/** Peças feitas à mão para os joguinhos: a laranjeira e a cesta de palha. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sombreia } from '../cenarios';
import { economia } from '../festas/obra';
import { mat } from './terreiro';

const acaso = (a: number, b: number) => a + Math.random() * (b - a);
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Folhas de verdade, uma por uma, em volta de bolas de galho. */
export function copa(bolas: [number, number, number, number][], porBola: number, tons = [0x3f8a2c, 0x56a335, 0x74bb43, 0x2f7526], folha = 0.3, simples = false, miolo = 0x2c6a22): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1, 0.5, (simples ? 3 : 5) - (economia.leve ? (simples ? 1 : 2) : 0), 2);
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5;
    const larg = Math.sin(Math.min(1, u * 1.02) ** 0.72 * Math.PI) * 0.92 + 0.03;
    const y = p.getY(i) * larg;
    p.setXYZ(i, u, y, -Math.abs(y) * -0.35 - u * u * 0.22);
  }
  geo.computeVertexNormals();
  const total = bolas.length * porBola;
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.62, side: THREE.DoubleSide }), total);
  const o = new THREE.Object3D();
  const cor = new THREE.Color();
  let k = 0;
  for (const [x, y, z, r] of bolas) {
    const dentro = new THREE.Mesh(new THREE.SphereGeometry(r * (simples ? 0.74 : 0.86), 18, 14), mat(miolo, 1));
    dentro.position.set(x, y, z);
    dentro.castShadow = economia.leve;
    g.add(dentro);
    for (let i = 0; i < porBola; i++, k++) {
      // espalha por igual na bola
      const h = 1 - (2 * (i + 0.5)) / porBola;
      const a = i * 2.39996 + x * 3;
      const n = v3(Math.cos(a) * Math.sqrt(1 - h * h), h, Math.sin(a) * Math.sqrt(1 - h * h));
      o.position.set(x, y, z).addScaledVector(n, r * acaso(0.78, 0.98));
      o.up.set(acaso(-1, 1), 1, acaso(-1, 1)).normalize();
      o.lookAt(o.position.clone().add(n.clone().add(v3(acaso(-0.45, 0.45), acaso(-0.1, 0.6), acaso(-0.45, 0.45)))));
      o.rotateZ(-Math.PI / 2 + acaso(-0.9, 0.9));
      o.scale.setScalar(folha * acaso(0.75, 1.25));
      o.updateMatrix();
      m.setMatrixAt(k, o.matrix);
      m.setColorAt(k, cor.set(tons[Math.floor(Math.random() * tons.length)]).offsetHSL(0, 0, acaso(-0.03, 0.03) + n.y * 0.03));
    }
  }
  // no aparelho simples a sombra vem do miolo da copa, que tem quase o mesmo contorno e pesa cem vezes menos
  m.castShadow = !economia.leve; m.receiveShadow = true;
  g.add(m);
  return g;
}

export function tronco(pts: THREE.Vector3[], r: number, fim: number): THREE.Mesh {
  const c = new THREE.CatmullRomCurve3(pts);
  const g = new THREE.TubeGeometry(c, 30, 1, 14);
  const p = g.getAttribute('position');
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    const q = c.getPointAt(u);
    const raio = r + (fim - r) * u ** 0.6 + r * 0.7 * Math.max(0, 1 - u * 9) ** 2;
    for (let j = 0; j <= 14; j++) {
      const k = i * 15 + j;
      const o = v3(p.getX(k), p.getY(k), p.getZ(k)).sub(q).multiplyScalar(raio * (1 + Math.sin(j * 2.7 + i * 0.4) * 0.05));
      p.setXYZ(k, q.x + o.x, q.y + o.y, q.z + o.z);
    }
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, sombreia(mat(0x9a6a40, 0.95), 'madeira'));
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Cesta de palha trançada: aros ondulados que passam por fora e por dentro das varas. Origem no centro da boca. */
export function cesta(raio = 0.47, alto = 0.4): THREE.Group {
  const g = new THREE.Group();
  const aros = 8;
  const partes: THREE.BufferGeometry[] = [];
  const cor = new THREE.Color();
  const pinta = (b: THREE.BufferGeometry, c: number, k = 0) => {
    cor.set(c).offsetHSL(0, 0, k);
    const n = b.getAttribute('position').count;
    b.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [cor.r, cor.g, cor.b][i % 3]), 3));
    partes.push(b);
  };
  const aro = (r: number, y: number, tubo: number, onda: number, vezes: number, fase: number, c: number, k = 0) => {
    const pts = Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * Math.PI * 2; const q = r + Math.sin(a * vezes + fase) * onda; return v3(Math.cos(a) * q, y + Math.cos(a * vezes + fase) * onda * 0.3, Math.sin(a) * q); });
    pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), economia.leve ? 96 : 192, tubo, economia.leve ? 4 : 7, true), c, k);
  };
  const raioEm = (u: number) => raio * (0.74 + 0.26 * Math.sin(u * 1.57));
  for (let i = 0; i < aros; i++) { const u = (i + 0.5) / aros; aro(raioEm(u), -alto + u * alto, alto / aros / 1.72, 0.016, 12, i % 2 ? Math.PI : 0, i % 2 ? 0xd9a35a : 0xc98d45, (i / aros) * 0.03); }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.35, 0.7, 1].map((u) => v3(Math.cos(a) * raioEm(u), -alto + u * alto, Math.sin(a) * raioEm(u)))), 10, 0.014, 6), 0xb57a38);
  }
  aro(raio * 1.01, 0.01, 0.034, 0.018, 16, 0, 0xe2b069); aro(raio * 1.01, 0.01, 0.034, 0.018, 16, Math.PI, 0xcc9048);
  pinta(new THREE.CylinderGeometry(raioEm(0.05), raioEm(0) * 0.96, 0.05, 40).translate(0, -alto + 0.02, 0), 0xa86f33);
  const m = new THREE.Mesh(mergeGeometries(partes.map((b) => { b.deleteAttribute('uv'); return b; })), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }));
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return g;
}
/** Lugares das frutas na cesta: camadas que vão formando um montinho acima da borda. */
export function lugares(raio: number, fruta: number): THREE.Vector3[] {
  const l: THREE.Vector3[] = [];
  const r = fruta / 2;
  [[0, [0.98]], [1, [0.62, 0]], [2, [0.32]], [3, [0]]].forEach(([c, aneis]) => (aneis as number[]).forEach((q) => {
    const R = (raio - r * 0.7) * q * (c ? 0.94 : 0.86);
    const n = R < 0.02 ? 1 : Math.max(3, Math.floor((Math.PI * 2 * R) / (fruta * 0.98)));
    if (!c) for (let i = 0; i < 4; i++) l.push(v3(Math.cos(i * 1.57 + 0.6) * R * 0.42, r * 0.1, Math.sin(i * 1.57 + 0.6) * R * 0.42));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (c as number) * 0.5; l.push(v3(Math.cos(a) * R, r * 0.1 + (c as number) * r * 1.42, Math.sin(a) * R)); }
  }));
  return l;
}

/** Árvores e arbustos do fundo, do mesmo jeito da laranjeira, só que mais leves. */
const TONS = [[0x5f9a3f, 0x74ad4b, 0x8bbf5a, 0x528c38], [0x6fa84a, 0x86b957, 0x9cc968, 0x5f9a40], [0x4f8f4a, 0x63a257, 0x7ab568, 0x458343]];
export function arvore(s: number, q = 0): THREE.Group {
  const g = new THREE.Group();
  const b: [number, number, number, number][] = [[0, 4.1, 0, 1.35], [-1.15, 3.4, 0.25, 1.05], [1.2, 3.5, 0.15, 1.1], [0.1, 3.15, 0.75, 1.05], [-0.5, 4.8, 0, 0.95], [0.6, 4.75, 0.1, 0.9]];
  g.add(tronco([v3(0, -0.1), v3(0.08, 1.1), v3(-0.05, 2.2), v3(0.02, 3.4)], 0.27, 0.16), copa(b.map(([x, y, z, r], i) => [x * (i % 2 ? 1 : 0.9 + q * 0.12), y, z, r]), 150, TONS[q % 3], 0.66, true, 0x47802f));
  g.scale.setScalar(s);
  return g;
}
export function arbusto(s: number, q = 0): THREE.Group {
  const g = copa([[0, 0.42, 0, 0.62], [-0.62, 0.3, 0.08, 0.46], [0.62, 0.3, 0.05, 0.48]], 120, TONS[q % 3], 0.32, true, 0x47802f);
  g.scale.setScalar(s);
  return g;
}
