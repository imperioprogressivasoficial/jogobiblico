import * as THREE from 'three';

/** O palquinho onde a criança monta a capivara: fundo colorido que troca numa onda a cada escolha. */
export class Estudio {
  readonly grupo = new THREE.Group();
  private u = { a: { value: new THREE.Color(0xffc56b) }, b: { value: new THREE.Color(0xffc56b) }, k: { value: 1 }, t: { value: 0 } };

  constructor() {
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({
      uniforms: this.u, depthWrite: false,
      vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 a, b; uniform float k, t; varying vec2 p;
        void main() {
          float d = length(p), ang = atan(p.y, p.x);
          vec3 c = mix(b, a, smoothstep(k * 15. - .5, k * 15., d + .35 * sin(ang * 9.)) * step(k, .999));
          float raio = smoothstep(.0, .06, sin(ang * 9. + t * .25)) * smoothstep(.4, 4., d);
          c *= 1. + .07 * raio + .16 * exp(-d * d * .09) - .16 * smoothstep(3., 9., d);
          vec2 g = fract(p * .62 + vec2(0., t * .05)) - .5; float bola = smoothstep(.13, .11, length(g));
          c *= 1. + .05 * bola * smoothstep(1.5, 4., d);
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }));
    fundo.position.set(0, 1, -4);
    fundo.renderOrder = -2;
    const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.65 });
    const disco = (r: number, h: number, y: number, cor: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.02, h, 72), mat(cor)); m.position.y = y; m.receiveShadow = true; this.grupo.add(m); };
    disco(1.16, 0.16, -0.08, 0xfff6e6);
    disco(1.19, 0.05, -0.11, 0xf2a03d);
    disco(1.5, 0.18, -0.25, 0xffe3b0);
    disco(1.53, 0.05, -0.29, 0xf2a03d);
    this.grupo.add(fundo);
    this.grupo.visible = false;
  }

  cor(c: string): void { this.u.a.value.copy(this.u.b.value); this.u.b.value.set(c); this.u.k.value = 0; }
  passo(dt: number): void { this.u.t.value += dt; this.u.k.value = Math.min(1, this.u.k.value + dt * 1.5); }
}
