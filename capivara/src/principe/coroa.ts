/** A coroa do Príncipe. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Lulu } from './lulu';

/** As vinte e tantas pecinhas viram uma por tinta: a mesma coroa, com bem menos desenhos por quadro. Só o ouro e o veludo fazem sombra (o resto fica dentro do contorno deles). */
function umaSo(c: THREE.Group): void {
  const l = new Map<string, { m: THREE.MeshPhysicalMaterial; g: THREE.BufferGeometry[] }>(); c.updateMatrixWorld(true);
  for (const o of c.children.slice() as THREE.Mesh[]) {
    const m = o.material as THREE.MeshPhysicalMaterial, id = `${m.color.getHex()}|${m.metalness}|${m.roughness}`, g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    o.updateMatrix(); g.applyMatrix4(o.matrix); o.geometry.dispose(); o.removeFromParent(); const q = l.get(id); if (q) q.g.push(g); else l.set(id, { m, g: [g] });
  }
  for (const { m, g } of l.values()) { const o = new THREE.Mesh(mergeVertices(mergeGeometries(g)), m); o.castShadow = m.metalness > 0.5 || m.sheen > 0; c.add(o); g.forEach((x) => x.dispose()); }
}
/** Põe a coroa entre as orelhas dele. */
export function coroaDe(k: Lulu): THREE.Group { const c = coroa(); c.scale.setScalar(0.68); k.topo.add(c); return c; }
/** As joias acendem uma a uma, conforme a história anda: cinco de volta, a coroa inteira brilha. */
const tintas = new Set<THREE.MeshPhysicalMaterial>(); let acesas = 0;
export function acendeJoias(n: number): void { if (n === acesas) return; acesas = n; for (const m of tintas) m.emissiveIntensity = 0.18 + n * 0.14; }
export function coroa(): THREE.Group {
  const ouro = new THREE.MeshPhysicalMaterial({ color: 0xf6bd3f, metalness: 0.72, roughness: 0.27, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 1.5 }), veludo = new THREE.MeshPhysicalMaterial({ color: 0x7a2fb0, roughness: 0.8, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xd9a2ff) }), perola = new THREE.MeshPhysicalMaterial({ color: 0xfff6ea, roughness: 0.22, clearcoat: 1 });
  const coroa = new THREE.Group(), R = 0.118, põe = (g: THREE.BufferGeometry, m: THREE.Material, p: THREE.Object3D = coroa) => { const o = new THREE.Mesh(g, m); o.castShadow = true; p.add(o); return o; };
  // a coroa: faixa que abre para cima e termina em cinco pontas redondas
  const pts = 120, alt = 10, v: number[] = [], ind: number[] = [];
  for (const lado of [1, 0]) for (let j = 0; j <= alt; j++) for (let i = 0; i <= pts; i++) { const a = (i / pts) * Math.PI * 2, onda = Math.pow(0.5 + 0.5 * Math.cos(a * 5), 1.25), topo = 0.058 + 0.098 * onda, y = (j / alt) * topo, r = (R - (lado ? 0 : 0.007)) * (1 + 0.17 * (y / 0.156) ** 1.3); v.push(Math.sin(a) * r, y, Math.cos(a) * r); }
  const n = pts + 1, tot = n * (alt + 1); for (const l of [0, 1]) for (let j = 0; j < alt; j++) for (let i = 0; i < pts; i++) { const q = l * tot + j * n + i; ind.push(...(l ? [q, q + n, q + 1, q + 1, q + n, q + n + 1] : [q, q + 1, q + n, q + 1, q + n + 1, q + n])); }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); f.setIndex(ind); f.computeVertexNormals(); põe(f, ouro);
  // cordão de cima acompanhando as pontas e o friso da base
  const curva = new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => { const a = (i / 80) * Math.PI * 2, y = 0.058 + 0.098 * Math.pow(0.5 + 0.5 * Math.cos(a * 5), 1.25), r = (R - 0.003) * (1 + 0.17 * (y / 0.156) ** 1.3); return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r); }), true); põe(new THREE.TubeGeometry(curva, 160, 0.0052, 8, true), ouro);
  for (const y of [0.004, 0.040]) { const t = põe(new THREE.TorusGeometry(R + 0.002 + y * 0.12, 0.0078, 10, 64), ouro); t.rotation.x = Math.PI / 2; t.position.y = y; }
  const joias = [0xe8364f, 0x3a86ff, 0x2fbf71, 0xe8364f, 0x3a86ff].map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, clearcoat: 1, emissive: c, emissiveIntensity: 0.18 + acesas * 0.14, envMapIntensity: 1.6 })); for (const m of joias) tintas.add(m);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, r = R * 1.17; const b = põe(new THREE.SphereGeometry(0.0165, 18, 14), perola); b.position.set(Math.sin(a) * r, 0.166, Math.cos(a) * r);
    const g = põe(new THREE.IcosahedronGeometry(0.0185, 1), joias[i]); g.scale.set(1, 1.25, 0.55); g.position.set(Math.sin(a) * (R + 0.012), 0.083, Math.cos(a) * (R + 0.012)); g.rotation.y = a;
    const m = a + Math.PI / 5, h = põe(new THREE.SphereGeometry(0.0085, 12, 10), perola); h.position.set(Math.sin(m) * (R + 0.007), 0.022, Math.cos(m) * (R + 0.007));
  }
  const pano = põe(new THREE.SphereGeometry(R * 0.93, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), veludo); pano.scale.y = 0.80; pano.position.y = 0.018; { const p = pano.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), q = 1 + 0.03 * Math.cos(a * 10) * (1 - p.getY(i) / R); p.setXYZ(i, p.getX(i) * q, p.getY(i), p.getZ(i) * q); } pano.geometry.computeVertexNormals(); }
  const botao = põe(new THREE.SphereGeometry(0.016, 16, 12), ouro); botao.position.y = 0.112;
  umaSo(coroa); coroa.rotation.set(-0.10, 0, 0.03);

  return coroa;
}
