import * as THREE from 'three';
import { ROAD_HALF_WIDTH } from '../config';

/**
 * Fase do Moisés (Êxodo 14): o mar se abre em duas paredes de água, uma de cada lado
 * da pista ("as águas foram para eles como um muro", Êx 14:22). As ondas descem pela
 * parede conforme o herói corre.
 */
const VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vW;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform float uOffset;
uniform float uTime;
varying vec2 vUv;
varying vec3 vW;
void main() {
  float z = vW.z - uOffset;
  float h = vUv.y;
  // faixas de corrente que descem e ondulam
  float w1 = sin(z * 0.35 + h * 6.0 + uTime * 1.6);
  float w2 = sin(z * 0.9 - h * 11.0 + uTime * 2.3);
  float foam = smoothstep(0.85, 1.0, w1 * 0.6 + w2 * 0.4);
  vec3 deep = vec3(0.05, 0.27, 0.42);
  vec3 shallow = vec3(0.22, 0.62, 0.72);
  vec3 col = mix(deep, shallow, smoothstep(0.0, 1.0, h) * 0.8 + w1 * 0.08);
  col = mix(col, vec3(0.86, 0.95, 0.97), foam * 0.55);
  // espuma no topo e brilho perto do chão
  col = mix(col, vec3(0.92, 0.98, 1.0), smoothstep(0.93, 1.0, h));
  float a = 1.0;
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class SeaWalls {
  readonly group = new THREE.Group();
  private mat: THREE.ShaderMaterial;
  private time = 0;

  constructor(scene: THREE.Scene) {
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uOffset: { value: 0 }, uTime: { value: 0 } },
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
    });
    const geo = new THREE.PlaneGeometry(260, 16, 1, 1);
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(geo, this.mat);
      m.rotation.y = side * Math.PI / 2;
      m.position.set(side * (ROAD_HALF_WIDTH + 2.2), 8, -110);
      this.group.add(m);
    }
    this.group.visible = false;
    scene.add(this.group);
  }

  setVisible(on: boolean): void {
    this.group.visible = on;
  }

  update(distance: number): void {
    if (!this.group.visible) return;
    this.time += 1 / 60;
    this.mat.uniforms.uOffset.value = -distance;
    this.mat.uniforms.uTime.value = this.time;
  }
}
