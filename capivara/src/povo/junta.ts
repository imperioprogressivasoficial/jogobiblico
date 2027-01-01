/** Junta tudo que está parado num grupo em poucas malhas: a cidade fica igual, com uma fração dos desenhos por quadro. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { economia } from '../leve/economia';
import { grandesPrimeiro, semMiudos } from '../leve/fatias';

/** Tinta única das peças sem desenho: a cor e a aspereza vão em cada ponto. */
const tinta = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
tinta.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aAsp; varying float vAsp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAsp = aAsp;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAsp;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vAsp;');
};
tinta.customProgramCacheKey = () => 'povo-junta';
const branco = new THREE.Color(1, 1, 1);

/** Dá para virar só cor e aspereza? */
const simples = (m: THREE.Material): m is THREE.MeshStandardMaterial => m.type === 'MeshStandardMaterial' && !(m as THREE.MeshStandardMaterial).map && !(m as THREE.MeshStandardMaterial).normalMap && !(m as THREE.MeshStandardMaterial).roughnessMap && !m.transparent && !m.alphaTest && m.side === THREE.FrontSide
  && (m as THREE.MeshStandardMaterial).metalness === 0 && !(m as THREE.MeshStandardMaterial).flatShading && (m as THREE.MeshStandardMaterial).emissive.getHex() === 0 && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile;
function arruma(g0: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry {
  const g = g0.index ? g0.clone() : g0.clone().setIndex(Array.from({ length: g0.attributes.position.count }, (_, i) => i));
  g.morphAttributes = {}; g.clearGroups();
  // o modelo baixado vem com números apertados: abre antes de mudar de lugar
  for (const k of Object.keys(g.attributes)) { const q = g.attributes[k]; if ((q as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute || ((k === 'position' || k === 'normal') && !(q.array instanceof Float32Array))) { const f = new Float32Array(q.count * q.itemSize); for (let i = 0; i < q.count; i++) for (let j = 0; j < q.itemSize; j++) f[i * q.itemSize + j] = q.getComponent(i, j); g.setAttribute(k, new THREE.BufferAttribute(f, q.itemSize)); } }
  if (!g.attributes.normal) g.computeVertexNormals();
  g.applyMatrix4(m);
  if (m.determinant() < 0) { const i = g.index!; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } }
  return g;
}

/** Troca as malhas soltas de `raiz` por malhas juntas. `fica` diz o que não pode entrar (o que mexe ou some sozinho). */
export function junta<T extends THREE.Object3D>(raiz: T, fica: (o: THREE.Object3D) => boolean = () => false): T {
  raiz.updateMatrixWorld(true);
  const volta = raiz.matrixWorld.clone().invert(), grupos = new Map<string, { m: THREE.Material; l: THREE.BufferGeometry[]; faz: boolean; pega: boolean }>(), sai: THREE.Mesh[] = [];
  const olha = (o: THREE.Object3D): void => {
    if (o !== raiz && (fica(o) || !o.visible)) return;
    const x = o as THREE.Mesh & { isInstancedMesh?: boolean; isSkinnedMesh?: boolean };
    if (x.isMesh && !x.isInstancedMesh && !x.isSkinnedMesh && !Array.isArray(x.material) && !x.renderOrder && !x.children.length) {
      const mt = x.material as THREE.Material, cor = simples(mt), g = arruma(x.geometry, volta.clone().multiply(x.matrixWorld)), n = g.attributes.position.count;
      if (cor) {
        const c = new Float32Array(n * 3), a = new Float32Array(n).fill(mt.roughness), v = mt.vertexColors ? g.attributes.color : null, t = mt.color ?? branco;
        for (let i = 0; i < n; i++) { c[i * 3] = t.r * (v ? v.getX(i) : 1); c[i * 3 + 1] = t.g * (v ? v.getY(i) : 1); c[i * 3 + 2] = t.b * (v ? v.getZ(i) : 1); }
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aAsp', new THREE.BufferAttribute(a, 1));
      }
      const id = `${cor ? 'cor' : mt.uuid + Object.keys(g.attributes).sort().map((k) => k + g.attributes[k].itemSize + +g.attributes[k].normalized + (g.attributes[k].array.constructor as { name: string }).name).join()}|${+x.castShadow}${+x.receiveShadow}`;
      let q = grupos.get(id);
      if (!q) grupos.set(id, (q = { m: cor ? tinta : mt, l: [], faz: x.castShadow, pega: x.receiveShadow }));
      q.l.push(g); sai.push(x);
    }
    for (const f of o.children) olha(f);
  };
  olha(raiz);
  for (const x of sai) x.removeFromParent();
  for (const { m, l, faz, pega } of grupos.values()) {
    const grandes = economia.leve && faz ? grandesPrimeiro(l, 0.2) : 0;
    const x = new THREE.Mesh(l.length > 1 ? mergeGeometries(l) : l[0], m);
    if (grandes) semMiudos(x, grandes);
    if (l.length > 1) l.forEach((g) => g.dispose());
    x.castShadow = faz; x.receiveShadow = pega; x.name = 'junta';
    raiz.add(x);
  }
  // grupos que ficaram vazios saem
  const vazios: THREE.Object3D[] = [];
  raiz.traverse((o) => { if (o !== raiz && !o.children.length && o.type === 'Group') vazios.push(o); });
  for (let o of vazios) while (o !== raiz && o.parent && !o.children.length) { const p = o.parent; o.removeFromParent(); o = p; }
  return raiz;
}
/** O mato solto (árvores, moitas e flores) vira uma peça por bairro, para sumir junto com ele quando sai da tela. */
export function juntaMato(g: THREE.Object3D, soltos: THREE.Object3D[], centros: number[]): void {
  const caixas = centros.map(() => new THREE.Group());
  for (const o of soltos) caixas[centros.reduce((a, x, i) => (Math.abs(x - o.position.x) < Math.abs(centros[a] - o.position.x) ? i : a), 0)].add(o);
  for (const c of caixas) if (c.children.length) { c.name = 'mato'; g.add(junta(c)); }
}
