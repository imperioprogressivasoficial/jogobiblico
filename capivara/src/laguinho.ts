import * as THREE from 'three';
import { modelo } from './cenarios';
import type { Palco } from './mexe';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** O laguinho do quintal: água com ondinhas, vitórias-régias, pedras e um peixinho que pula. */
export class Laguinho {
  readonly grupo = new THREE.Group();
  private u = { t: { value: 0 }, onda: { value: new THREE.Vector3(0, 0, 9) } };
  private peixe = peixe();
  private folhas: THREE.Object3D[] = [];
  private pulo = -1;
  private lado = 1;
  private espera = 6;
  static readonly L = 1.5;
  static readonly P = 0.56;

  constructor() {
    const { L, P } = Laguinho;
    this.grupo.position.set(0, 0, 1.78); // na frente da turma, onde o gramado aparece
    const borda = (k: number, a: number) => 1 + 0.07 * Math.sin(a * 3 + k) + 0.05 * Math.sin(a * 5 + 1.3);
    const forma = (e: number) => new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2; return new THREE.Vector2(Math.cos(a) * (L + e) * borda(0, a), Math.sin(a) * (P + e) * borda(0, a)); })));
    const terra = new THREE.Mesh(forma(0.13), new THREE.MeshStandardMaterial({ color: 0x8a6237, roughness: 1 }));
    const agua = new THREE.Mesh(forma(0), new THREE.MeshPhysicalMaterial({ color: 0x45bfe0, roughness: 0.12, clearcoat: 0.8, clearcoatRoughness: 0.1 }));
    (agua.material as THREE.MeshPhysicalMaterial).onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = position.xy;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vA; uniform float t; uniform vec3 onda;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float beira = length(vA / vec2(${L.toFixed(2)}, ${P.toFixed(2)}));
          diffuseColor.rgb = mix(diffuseColor.rgb * .55, diffuseColor.rgb * 1.18, smoothstep(.1, 1., beira));
          float m = sin(vA.x * 9. + t * 1.1 + sin(vA.y * 13. - t)) * sin(vA.y * 17. - t * .9 + sin(vA.x * 5.));
          diffuseColor.rgb += .07 * smoothstep(.45, .95, m);
          float d = length((vA - onda.xy) * vec2(1., 1.7)), raio = onda.z * .75;
          diffuseColor.rgb += .35 * smoothstep(.07, 0., abs(d - raio)) * smoothstep(1.6, .1, onda.z) + .22 * smoothstep(.05, 0., abs(d - raio * .55)) * smoothstep(1.4, .1, onda.z);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .95, 1.), .5 * smoothstep(.93, 1.02, beira + .02 * sin(t * 1.4 + vA.x * 6.)));`);
    };
    for (const [m, y] of [[terra, 0.012], [agua, 0.024]] as const) { m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; this.grupo.add(m); }
    const n = (i: number) => { const v = Math.sin(i * 91.7) * 4731.3; return v - Math.floor(v); };
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + n(i) * 0.12;
      this.grupo.add(modelo(['n_pebble', 'n_rock_b', 'n_pebble', 'n_rock_c'][i % 4], [0.17, 0.045, 0.2, 0.042][i % 4] * (0.8 + n(i + 40) * 0.5), Math.cos(a) * (L + 0.09) * borda(0, a), -0.01, -Math.sin(a) * (P + 0.09) * borda(0, a), n(i + 9) * 6));
    }
    [[-1.62, -0.3, 0.3], [-1.36, -0.44, 0.24], [1.5, -0.36, 0.3], [1.7, -0.16, 0.24], [-1.76, 0.05, 0.22]].forEach(([x, z, s], i) => this.grupo.add(modelo(i % 2 ? 'n_grass_a' : 'n_fern', s, x, 0, z, i)));
    const verde = new THREE.MeshStandardMaterial({ color: 0x4f9c3a, roughness: 0.65, side: THREE.DoubleSide });
    [[-1.05, 0.08, 0.19, true], [-0.72, -0.2, 0.13, false], [1.08, -0.1, 0.19, true], [0.8, 0.2, 0.13, false], [-0.4, 0.26, 0.1, false]].forEach(([x, z, r, flor], i) => {
      const g = new THREE.Group();
      const f = new THREE.Mesh(new THREE.CylinderGeometry(r as number, (r as number) * 0.92, 0.018, 34, 1, false, 0.25, Math.PI * 2 - 0.5), verde);
      f.castShadow = f.receiveShadow = true;
      g.add(f);
      if (flor) for (let k = 0; k < 13; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: k < 8 ? 0xffa9c6 : 0xffd0df, roughness: 0.6 })); const a = (k / (k < 8 ? 8 : 5)) * Math.PI * 2; const d = k < 8 ? 0.062 : 0.028; p.scale.set(0.5, 0.32, 1); p.position.set(Math.sin(a) * d, k < 8 ? 0.045 : 0.075, Math.cos(a) * d); p.rotation.set(k < 8 ? -0.55 : -1.05, a, 0, 'YXZ'); g.add(p); }
      g.position.set(x as number, 0.04, z as number);
      g.rotation.y = i * 1.7;
      this.folhas.push(g);
      this.grupo.add(g);
    });
    this.peixe.visible = false;
    this.grupo.add(this.peixe);
  }

  pula(p: Pick<Palco, 'som' | 'solta'>): void {
    if (this.pulo >= 0) return;
    this.lado = Math.random() < 0.5 ? 1 : -1;
    this.pulo = 0;
    this.respinga(p, this.lado * 1.15);
  }
  /** Ondinha de quem encosta a boca na água. */
  gole(p: Pick<Palco, 'som' | 'solta'>, z: number): void {
    this.u.onda.value.set(0, -z, 0.05);
    for (let i = 0; i < 4; i++) p.solta('agua', this.grupo.position.clone().add(V((Math.random() - 0.5) * 0.16, 0.05, z)), 0.012 + Math.random() * 0.012, V((Math.random() - 0.5) * 0.7, 0.7 + Math.random() * 0.4, 0.3), 0.5, 5);
  }
  private respinga(p: Pick<Palco, 'som' | 'solta'>, x: number): void {
    this.u.onda.value.set(x, 0, 0);
    p.som.agua();
    for (let i = 0; i < 14; i++) p.solta('agua', this.grupo.position.clone().add(V(x + (Math.random() - 0.5) * 0.2, 0.06, 0)), 0.018 + Math.random() * 0.022, V((Math.random() - 0.5) * 1.3, 1 + Math.random() * 1.2, (Math.random() - 0.5) * 0.7), 0.75, 4.2);
  }
  passo(dt: number, p: Pick<Palco, 'som' | 'solta'>, aqui: boolean): void {
    if (!aqui) return;
    this.u.t.value += dt;
    this.u.onda.value.z += dt;
    const t = this.u.t.value;
    this.folhas.forEach((f, i) => { f.position.y = 0.04 + Math.sin(t * 1.3 + i * 1.9) * 0.008; f.rotation.z = Math.sin(t * 1.1 + i) * 0.03; f.rotation.y += Math.sin(t * 0.3 + i) * dt * 0.05; });
    this.espera -= dt;
    if (this.espera <= 0) { this.espera = 9 + Math.random() * 9; this.pula(p); }
    if (this.pulo < 0) return;
    // arco comprido, de um lado ao outro, com o corpo seguindo a curva
    this.pulo += dt / 1.25;
    const [k, l] = [Math.min(1, this.pulo), this.lado];
    const x = l * (1.15 - 2.3 * k);
    this.peixe.visible = true;
    this.peixe.position.set(x, 4 * k * (1 - k) * 1.15 - 0.12, 0);
    // sai e volta para a água: cresce no primeiro pedacinho do pulo e encolhe no último
    this.peixe.scale.setScalar(Math.min(1, 0.02 + k * 5.5, 0.02 + (1 - k) * 5.5));
    this.peixe.rotation.z = Math.atan2(4 * (1 - 2 * k) * 1.15, 2.3) * -l;
    this.peixe.rotation.y = l > 0 ? Math.PI : 0;
    if (l > 0) this.peixe.rotation.z *= -1;
    (this.peixe.userData.cauda as THREE.Object3D).rotation.y = Math.sin(t * 22) * 0.5;
    if (Math.random() < 0.3) p.solta('agua', this.peixe.position.clone().add(this.grupo.position), 0.014, V(0, 0.1, 0), 0.5, 4);
    if (k >= 1) { this.pulo = -1; this.peixe.visible = false; this.respinga(p, x); }
  }
}

/** Peixinho dourado, olhando para +x. */
function peixe(): THREE.Group {
  const g = new THREE.Group();
  const m = (color: number, roughness = 0.35) => new THREE.MeshStandardMaterial({ color, roughness });
  const [ouro, claro] = [m(0xff8a2b), m(0xffc46b, 0.45)];
  const b = (r: number, mt: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, pai: THREE.Object3D = g) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), mt); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; pai.add(o); return o; };
  b(0.17, ouro, 0, 0, 0, 1.45, 0.95, 0.72);
  b(0.13, claro, 0.03, -0.055, 0, 1.4, 0.72, 0.8);
  b(0.1, claro, -0.02, 0.15, 0, 1.1, 0.7, 0.16).rotation.z = -0.35;
  for (const l of [1, -1]) {
    b(0.045, m(0xffffff, 0.2), 0.15, 0.045, 0.082 * l, 1, 1, 0.6);
    b(0.027, m(0x1b0f0c, 0.08), 0.165, 0.045, 0.104 * l, 1, 1, 0.6);
    const n = b(0.07, claro, -0.01, -0.05, 0.125 * l, 1.1, 0.55, 0.2); n.rotation.set(0.7 * l, 0.5 * l, -0.4);
  }
  const cauda = new THREE.Group();
  cauda.position.x = -0.21;
  for (const l of [1, -1]) b(0.1, claro, -0.075, 0.062 * l, 0, 1.15, 0.6, 0.18, cauda).rotation.z = -0.7 * l;
  g.add(cauda);
  g.userData.cauda = cauda;
  return g;
}
