/** Nada aparece nem some de uma vez: a coisa entra crescendo e vai embora encolhendo. */
import * as THREE from 'three';

interface Vez { s: THREE.Vector3; t: number; dura: number; fim?: () => void }
const vezes = new Map<THREE.Object3D, Vez>();
const poe = (o: THREE.Object3D, s: THREE.Vector3, q: number) => o.scale.copy(s).multiplyScalar(Math.max(0.001, q));

/** Entra em cena crescendo, com um tiquinho de quique. */
export function nasce<T extends THREE.Object3D>(o: T, dura = 0.22): T {
  const s = vezes.get(o)?.s ?? o.scale.clone();
  vezes.set(o, { s, t: 0, dura });
  poe(o, s, 0);
  return o;
}
/** Encolhe e só então sai de cena (com o tamanho de antes, se ela for usada de novo). */
export function some(o: THREE.Object3D, dura = 0.16, fim: () => void = () => o.removeFromParent()): void {
  if (!o.parent) { fim(); return; }
  vezes.set(o, { s: vezes.get(o)?.s ?? o.scale.clone(), t: 0, dura, fim });
}
/** Estava saindo e mudou de ideia: fica, do tamanho dela. */
export function fica(o: THREE.Object3D): void { const v = vezes.get(o); if (v) { o.scale.copy(v.s); vezes.delete(o); } }
export function passaSurge(dt: number): void {
  for (const [o, v] of vezes) {
    v.t += dt;
    const k = Math.min(1, v.t / v.dura);
    if (v.fim) poe(o, v.s, 1 - k * k * (3 - 2 * k)); else poe(o, v.s, k * k * (3 - 2 * k) + Math.sin(k * Math.PI) * k * 0.2);
    if (k < 1) continue;
    vezes.delete(o);
    if (v.fim) { v.fim(); o.scale.copy(v.s); }
  }
}
