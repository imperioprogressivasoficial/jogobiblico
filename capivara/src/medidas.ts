/** Contas de medida que pesavam no quadro em que um bicho aparecia pela primeira vez. */
import * as THREE from 'three';

/** Onde a pele fica mais para a frente em cada (x, y): o mesmo que um raio vindo de fora, sem o preço dele. */
export function frenteDe(g: THREE.BufferGeometry, nada = 0.5): (x: number, y: number) => number {
  const p = g.attributes.position.array, ix = g.index!.array;
  return (x, y) => {
    let z = -Infinity;
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3];
      const ax = p[a] - x, bx = p[b] - x, cx = p[c] - x;
      if ((ax > 0 && bx > 0 && cx > 0) || (ax < 0 && bx < 0 && cx < 0)) continue;
      const ay = p[a + 1] - y, by = p[b + 1] - y, cy = p[c + 1] - y;
      if ((ay > 0 && by > 0 && cy > 0) || (ay < 0 && by < 0 && cy < 0)) continue;
      const u = bx * cy - cx * by, v = cx * ay - ax * cy, w = ax * by - bx * ay, area = u + v + w;
      if (!area || u * area < 0 || v * area < 0 || w * area < 0) continue;
      z = Math.max(z, (u * p[a + 2] + v * p[b + 2] + w * p[c + 2]) / area);
    }
    return z === -Infinity ? nada : z;
  };
}

/** A bola que envolve o bicho, tirada da malha parada. Sem ela o three passa ponto por ponto pelos ossos, em cada camada, no primeiro desenho. */
export function envolve(m: THREE.SkinnedMesh): void {
  const g = m.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  m.boundingSphere = g.boundingSphere!.clone();
  m.boundingSphere.radius *= 1.6; // cabe em qualquer pose
}
