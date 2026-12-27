/** Copo de água e copo de suco: a capibara segura com as duas patinhas e bebe aos goles. */
import * as THREE from 'three';
import { some } from './surge';

export const ehBebida = (id: string): boolean => id === 'agua' || id === 'suco';
const COR: Record<string, number> = { agua: 0x6fcdf2, suco: 0xff8412 };
const ALTO = 0.4;
const vidro = new THREE.MeshStandardMaterial({ color: 0xe6f7ff, roughness: 0.08, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
const beira = new THREE.MeshStandardMaterial({ color: 0xf4fcff, roughness: 0.15, emissive: 0xbfe6f5, emissiveIntensity: 0.25 });
const canudo = new THREE.MeshStandardMaterial({ color: 0xf0506a, roughness: 0.5 });
const parede = new THREE.LatheGeometry([[0.001, 0], [0.115, 0], [0.125, 0.02], [0.155, ALTO]].map(([x, y]) => new THREE.Vector2(x, y)), 30);
const fundo = new THREE.CylinderGeometry(0.117, 0.113, 0.03, 28).translate(0, 0.016, 0);
const aro = new THREE.TorusGeometry(0.155, 0.009, 8, 36).rotateX(Math.PI / 2).translate(0, ALTO, 0);
const cheio = new THREE.CylinderGeometry(0.143, 0.115, 0.31, 30).translate(0, 0.155, 0);

/** O copo cheio. O líquido fica em `userData.liquido` e desce quando ela bebe. */
export function copo(id: string): THREE.Group {
  const g = new THREE.Group();
  const l = new THREE.Mesh(cheio, new THREE.MeshStandardMaterial({ color: COR[id] ?? COR.agua, roughness: 0.12, emissive: COR[id] ?? COR.agua, emissiveIntensity: id === 'suco' ? 0.42 : 0.18 }));
  l.position.y = 0.032;
  g.add(l, new THREE.Mesh(fundo, beira), new THREE.Mesh(aro, beira));
  if (id === 'suco') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 10), canudo);
    c.position.set(0.05, 0.32, 0.02);
    c.rotation.z = -0.24;
    g.add(c);
  }
  const v = new THREE.Mesh(parede, vidro);
  v.renderOrder = 2;
  g.add(v);
  g.userData.liquido = l;
  return g;
}

const GOLES = [0.62, 1.04, 1.46, 1.88];
const DURA = 2.35;
const s = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
/** Um copo sendo bebido. */
export class Goles {
  private t = 0;
  private dados = 0;
  private de: THREE.Vector3;
  constructor(readonly o: THREE.Object3D, private gole: (ultimo: boolean) => void) { this.de = o.position.clone(); }
  /** Devolve `true` quando acabou. */
  passo(dt: number, boca: THREE.Vector3): boolean {
    this.t += dt;
    const { o, t } = this;
    const chega = s(t / 0.5);
    const vira = s((t - 0.3) / 1.5) * (1 - s((t - DURA + 0.3) / 0.3));
    // a beira do copo encosta na boquinha e o copo vai virando em volta dela
    const a = -0.28 - vira * 0.85;
    const alvo = boca.clone().add(new THREE.Vector3(0, 0.015, 0.05)).sub(new THREE.Vector3(0, ALTO, -0.15).applyAxisAngle(new THREE.Vector3(1, 0, 0), a));
    o.position.lerpVectors(this.de, alvo, chega);
    o.position.z += Math.sin(Math.sqrt(chega) * Math.PI) * 0.42; // passa pela frente do focinho
    o.rotation.set(a * chega, 0, Math.sin(t * 7) * 0.015);
    if (this.dados < GOLES.length && t >= GOLES[this.dados]) { this.dados++; this.gole(this.dados === GOLES.length); }
    const liq = o.userData.liquido as THREE.Mesh;
    const resta = 1 - s((t - 0.5) / 1.55);
    const fim = Math.min(1, resta / 0.14); // o último golinho fecha no meio do fundo
    liq.scale.set((0.82 + resta * 0.18) * fim, Math.max(0.02, resta), (0.82 + resta * 0.18) * fim);
    liq.visible = resta > 0.03;
    if (t < DURA) return false;
    some(o, 0.2, () => { o.removeFromParent(); (liq.material as THREE.Material).dispose(); });
    return true;
  }
}
