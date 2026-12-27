import * as THREE from 'three';
import { some } from './surge';

/** Cor de dentro de cada comida, a que aparece na mordida. */
const POLPA: Record<string, number> = { alface: 0xcfe88a, laranja: 0xffa62b, cenoura: 0xffb25a, maca: 0xfff0c4, banana: 0xfff1bd, melancia: 0xff5a5f, picole: 0xffb3c8, rosquinha: 0xeec07c, bolinho: 0xf0c887, capim: 0x8cc84f, pao: 0xfff0cf, ovo: 0xffc93f, milho: 0xffd75e, pera: 0xfff6d2, uva: 0xc79be8, kiwi: 0x9bd348, morango: 0xffa3a0, abacate: 0xe6ea8c, queijo: 0xffd45e, sopa: 0xffb03a, tapioca: 0xfffaf0, prato: 0xfff6e2, pipoca: 0xfff3cf, bolo: 0x7a3e20 };
export const polpa = (id: string): number => POLPA[id] ?? 0xffe0a0;

/** Quando cada dentada acontece e quando a comida acaba, em segundos. */
export const DENTADAS = [0.14, 0.62, 1.1];
export const ACABA = 1.56;

/** Comida que perde pedaços: cada dentada arranca um tanto e mostra a polpa. */
export class Mordida {
  t = 0;
  dadas = 0;
  private cortes = Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, 0, 0));
  private volta = { value: new THREE.Matrix4() };
  private feitos: THREE.Material[] = [];
  private plano: THREE.Vector4[] = [];

  constructor(readonly o: THREE.Object3D, readonly id: string) {
    o.updateWorldMatrix(true, true);
    const inv = new THREE.Matrix4().copy(o.matrixWorld).invert();
    const cx = new THREE.Box3();
    o.traverse((m) => {
      if (!(m instanceof THREE.Mesh)) return;
      m.castShadow = false;
      m.geometry.computeBoundingBox();
      cx.union(m.geometry.boundingBox!.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)));
      const troca = (a: THREE.Material) => {
        const n = a.clone() as THREE.MeshStandardMaterial;
        n.side = THREE.DoubleSide;
        n.customProgramCacheKey = () => 'mordida';
        n.onBeforeCompile = (s) => {
          Object.assign(s.uniforms, { cortes: { value: this.cortes }, volta: this.volta, polpa: { value: new THREE.Color(polpa(id)) } });
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 volta; varying vec3 vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (volta * modelMatrix * vec4(transformed, 1.)).xyz;');
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 cortes[3]; uniform vec3 polpa; varying vec3 vM;')
            .replace('#include <map_fragment>', `#include <map_fragment>
              float beira = 9.;
              for (int i = 0; i < 3; i++) {
                vec3 d = vM - cortes[i].xyz; d.z *= .55;
                float raio = cortes[i].w * (1. + .07 * abs(sin(atan(d.y, d.x) * 6.)));
                if (raio > 0.) beira = min(beira, length(d) - raio);
              }
              if (beira < 0.) discard;
              float grao = fract(sin(dot(floor(vM * 90.), vec3(12.9, 78.2, 37.7))) * 43758.5);
              vec3 dentro = polpa * (.9 + .14 * grao);
              diffuseColor.rgb = gl_FrontFacing ? mix(dentro, diffuseColor.rgb, smoothstep(.0, .035, beira)) : dentro;`);
        };
        this.feitos.push(n);
        return n;
      };
      m.material = Array.isArray(m.material) ? m.material.map(troca) : troca(m.material);
    });
    const t = cx.getSize(new THREE.Vector3());
    const c = cx.getCenter(new THREE.Vector3());
    const p = (x: number, y: number, r: number) => new THREE.Vector4(c.x + x * t.x, cx.min.y + y * t.y, c.z + t.z * 0.2, r);
    if (t.y > t.x * 1.45) { const r = Math.max(t.x * 0.62, t.y * 0.17); this.plano = [p(0.12, 0.96, r), p(-0.1, 0.74, r), p(0.08, 0.5, r)]; }
    else if (t.x > t.y * 1.45) { const r = Math.max(t.y * 0.66, t.x * 0.19); this.plano = [p(0.44, 0.62, r), p(0.14, 0.7, r), p(-0.16, 0.62, r)]; }
    else { const s = Math.max(t.x, t.y); this.plano = [p(0.32, 0.92, s * 0.33), p(-0.24, 0.98, s * 0.35), p(0.04, 0.62, s * 0.42)]; }
  }

  /** Arranca o próximo pedaço. */
  arranca(): void { this.cortes[this.dadas].copy(this.plano[this.dadas]); this.dadas++; }
  segue(): void { this.o.updateWorldMatrix(true, false); this.volta.value.copy(this.o.matrixWorld).invert(); }
  /** O último pedacinho entra na boca. */
  solta(): void { some(this.o, 0.17, () => { this.o.removeFromParent(); for (const m of this.feitos) m.dispose(); }); }
}
