// O chão grande e redondo dos lugares.
import * as THREE from 'three';

/** Chão redondo em anéis, miúdos no meio. Um leque de triângulos com a ponta embaixo dos pés dela riscava a sombra na emenda. */
export function chaoLargo(raio: number): THREE.BufferGeometry {
  const g = new THREE.RingGeometry(0.0001, raio, 48, 9), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)), k = (r / raio) ** 2; p.setXY(i, p.getX(i) * k, p.getY(i) * k); uv.setXY(i, 0.5 + p.getX(i) / raio / 2, 0.5 + p.getY(i) / raio / 2); }
  return g;
}
