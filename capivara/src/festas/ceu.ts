/** Céu do quintal e da cidade: cor que vai mudando até o horizonte e, à noite, as estrelas. */
import * as THREE from 'three';
import { tempo } from './obra';

export interface Luz { topo: number; base: number; estrelas: number; sol: number; forca: number; ar: number; arForca: number }
export class Ceu {
  readonly malha: THREE.Mesh;
  private u = { uT: tempo, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, e: { value: 0 } };
  constructor() {
    this.malha = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      // 'xyww': sempre no fundo de tudo, sem ser cortado quando a câmera se afasta (tela alta, jogo em dupla)
      vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.)).xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 a, b; uniform float e, uT;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() { vec3 n = normalize(d); vec3 c = mix(b, a, smoothstep(-.02, .42, n.y));
          if (e > 0. && n.y > 0.) { vec2 q = vec2(atan(n.x, -n.z), n.y) * 26.; vec2 i = floor(q), f = fract(q) - .5; float r = h(i);
            vec2 o = (vec2(h(i + 3.7), h(i + 9.1)) - .5) * .7; float s = step(.62, r) * smoothstep(.055 + .075 * fract(r * 57.), .0, length(f - o));
            c += e * s * (.55 + .45 * sin(uT * (1. + r * 2.) + r * 60.)) * vec3(1., .95, .8) * smoothstep(.02, .16, n.y); }
          gl_FragColor = vec4(c, 1.); \n#include <colorspace_fragment>\n }`,
    }));
    this.malha.renderOrder = -10;
    this.malha.frustumCulled = false;
    this.malha.visible = false;
    this.malha.raycast = () => {};
  }
  pinta(l: Luz | null): void {
    this.malha.visible = !!l;
    if (!l) return;
    this.u.a.value.set(l.topo);
    this.u.b.value.set(l.base);
    this.u.e.value = l.estrelas;
  }
}
