/** Céu do quintal e da cidade: cor que vai mudando até o horizonte e, à noite, as estrelas. */
import * as THREE from 'three';
import { tempo } from './obra';

export interface Luz { topo: number; base: number; estrelas: number; sol: number; forca: number; ar: number; arForca: number }
export class Ceu {
  readonly malha: THREE.Mesh;
  private u = { uT: tempo, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, e: { value: 0 }, uD: { value: new THREE.Vector3(0, 1, 0) }, uA: { value: new THREE.Vector2(0, 0) } };
  constructor() {
    this.malha = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      // 'xyww': sempre no fundo de tudo, sem ser cortado quando a câmera se afasta (tela alta, jogo em dupla)
      vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.)).xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 a, b, uD; uniform float e, uT; uniform vec2 uA;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() { vec3 n = normalize(d); vec3 c = mix(b, a, smoothstep(-.02, .42, n.y));
          if (e > 0. && n.y > 0.) { vec2 q = vec2(atan(n.x, -n.z), n.y) * 26.; vec2 i = floor(q), f = fract(q) - .5; float r = h(i);
            vec2 o = (vec2(h(i + 3.7), h(i + 9.1)) - .5) * .7; float s = step(.62, r) * smoothstep(.055 + .075 * fract(r * 57.), .0, length(f - o));
            c += e * s * (.55 + .45 * sin(uT * (1. + r * 2.) + r * 60.)) * vec3(1., .95, .8) * smoothstep(.02, .16, n.y); }
          // sol (uA.x = 0) ou lua (1): o disco e um clarão macio em volta. A lua tem umas manchinhas
          if (uA.y > 0.) { float k = distance(n, uD), r = mix(.062, .05, uA.x); vec3 cor = mix(vec3(1., .86, .5), vec3(1., .97, .86), uA.x);
            c += cor * exp(-k * k / (r * r * mix(10., 7., uA.x))) * mix(.42, .3, uA.x) * uA.y;
            vec2 q = (n.xy - uD.xy) / r; float m = uA.x * .1 * (smoothstep(.34, .2, length(q - vec2(-.3, .25))) + smoothstep(.24, .12, length(q - vec2(.34, -.1))) + smoothstep(.2, .1, length(q - vec2(-.05, -.45))));
            c = mix(c, cor * (1. - m), smoothstep(r * 1.03, r * .97, k) * uA.y * smoothstep(-.03, .0, n.y)); }
          gl_FragColor = vec4(c, 1.); \n#include <colorspace_fragment>\n }`,
    }));
    this.malha.renderOrder = -10;
    this.malha.frustumCulled = false;
    this.malha.visible = false;
    this.malha.raycast = () => {};
  }
  /** O céu de verdade, que muda com a hora. `dir` aponta para o sol ou a lua. */
  dia(topo: THREE.Color, base: THREE.Color, estrelas: number, dir: THREE.Vector3, lua: number, vale: number): void {
    this.malha.visible = true;
    this.u.a.value.copy(topo); this.u.b.value.copy(base); this.u.e.value = estrelas; this.u.uD.value.copy(dir); this.u.uA.value.set(lua, vale);
  }
  pinta(l: Luz | null): void {
    this.malha.visible = !!l;
    this.u.uA.value.y = 0;
    if (!l) return;
    this.u.a.value.set(l.topo);
    this.u.b.value.set(l.base);
    this.u.e.value = l.estrelas;
  }
}
