import * as THREE from 'three';

/**
 * Efeito dos poderes do Davi: chamas que nascem nos pés e ficam para trás, faíscas, luz no chão,
 * onda ao ativar e riscos de velocidade. Fica sempre baixo e atrás, para nunca esconder o Davi.
 */
const FLAMES = 150;
const LINES = 24;
const MAX_DEBRIS = 8;

const FLAME_VS = /* glsl */ `
attribute vec3 iPos;
attribute vec4 iData; // idade (0..1), tamanho, semente, tipo (0 chama, 1 faísca)
varying vec2 vUv;
varying vec4 vData;
void main() {
  vUv = uv * 2.0 - 1.0;
  vData = iData;
  vec4 mv = viewMatrix * vec4(iPos, 1.0);
  float s = iData.y * (iData.w > 0.5 ? 1.0 - iData.x : 0.55 + 0.6 * sin(min(1.0, iData.x * 1.4 + 0.15) * 3.1416));
  mv.xy += position.xy * vec2(s, s * (iData.w > 0.5 ? 1.0 : 1.55));
  gl_Position = projectionMatrix * mv;
}`;

const FLAME_FS = /* glsl */ `
uniform float uTime;
uniform float uK;
uniform vec3 uHot;
uniform vec3 uMid;
uniform vec3 uCool;
varying vec2 vUv;
varying vec4 vData;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 p = vUv;
  if (vData.w > 0.5) {
    float a = smoothstep(1.0, 0.1, length(p)) * (1.0 - vData.x) * uK;
    gl_FragColor = vec4(uHot * a * 1.4, a * 0.2);
    return;
  }
  // língua de fogo: larga embaixo, fina em cima, comida pelo ruído que sobe
  float y = p.y * 0.5 + 0.5;
  p.x += (noise(vec2(vData.z * 17.0, p.y * 1.6 - uTime * 5.0)) - 0.5) * y * 0.9;
  float width = mix(0.85, 0.12, y) * smoothstep(0.0, 0.22, y);
  float body = 1.0 - abs(p.x) / max(0.02, width);
  float n = noise(vec2(p.x * 2.6 + vData.z * 31.0, p.y * 2.2 - uTime * 6.5));
  float v = body * 0.9 + (n - 0.5) * 1.1 - y * 0.45 - vData.x * 0.85 + 0.2;
  float a = smoothstep(0.05, 0.3, v);
  if (a < 0.01) discard;
  vec3 c = mix(uCool, uMid, smoothstep(0.1, 0.45, v));
  c = mix(c, uHot, smoothstep(0.5, 0.95, v));
  a *= uK * (1.0 - vData.x * vData.x);
  gl_FragColor = vec4(c * a, a * 0.9);
}`;

const GROUND_FS = /* glsl */ `
uniform vec3 uColor;
uniform float uK;
varying vec2 vP;
void main() {
  float a = smoothstep(1.0, 0.0, length(vP));
  gl_FragColor = vec4(uColor * a * a * uK, a * a * uK * 0.35);
}`;

const RING_FS = /* glsl */ `
uniform vec3 uColor;
uniform float uT;
varying vec2 vP;
void main() {
  float r = length(vP);
  float edge = mix(0.15, 0.95, uT);
  float a = smoothstep(edge - 0.16 * (1.0 - uT) - 0.03, edge, r) * smoothstep(edge + 0.04, edge, r) * (1.0 - uT);
  gl_FragColor = vec4(uColor * a * 1.2, a * 0.7);
}`;

const FLAT_VS = /* glsl */ `
varying vec2 vP;
void main() {
  vP = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

interface Debris {
  mesh: THREE.Mesh;
  v: THREE.Vector3;
  spin: THREE.Vector3;
  life: number;
}

/** Transparência que serve para fogo: soma luz, mas também cobre o fundo claro (senão fica branco). */
const BLEND = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
} as const;

export class FireEffect {
  readonly root = new THREE.Group();
  private k = 0;
  private time = 0;
  private emitAcc = 0;
  private next = 0;
  private alive = 0;
  private pos = new Float32Array(FLAMES * 3);
  private data = new Float32Array(FLAMES * 4).fill(1);
  private vel = new Float32Array(FLAMES * 3);
  private life = new Float32Array(FLAMES);
  private geo: THREE.InstancedBufferGeometry;
  private flameMat: THREE.ShaderMaterial;
  private ground: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private ring: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private lines: THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
  private lineData = Array.from({ length: LINES }, () => ({ x: 0, y: 0, z: 0, len: 1 }));
  private debris: Debris[] = [];
  private dummy = new THREE.Object3D();
  private warm = 3;

  constructor(scene: THREE.Scene) {
    const quad = new THREE.PlaneGeometry(1, 1);
    this.geo = new THREE.InstancedBufferGeometry();
    this.geo.index = quad.index;
    this.geo.setAttribute('position', quad.getAttribute('position'));
    this.geo.setAttribute('uv', quad.getAttribute('uv'));
    this.geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('iData', new THREE.InstancedBufferAttribute(this.data, 4).setUsage(THREE.DynamicDrawUsage));
    this.flameMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uHot: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uCool: { value: new THREE.Color() } },
      vertexShader: FLAME_VS,
      fragmentShader: FLAME_FS,
      ...BLEND,
    });
    const flames = new THREE.Mesh(this.geo, this.flameMat);
    flames.frustumCulled = false;
    flames.renderOrder = 3;

    const flat = (fs: string, uniforms: Record<string, THREE.IUniform>, size: number, y: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ vertexShader: FLAT_VS, fragmentShader: fs, uniforms, ...BLEND }));
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      m.renderOrder = 2;
      return m;
    };
    this.ground = flat(GROUND_FS, { uColor: { value: new THREE.Color() }, uK: { value: 0 } }, 3.4, 0.05);
    this.ground.scale.y = 1.5;
    this.ring = flat(RING_FS, { uColor: { value: new THREE.Color() }, uT: { value: 1 } }, 7, 0.07);

    this.lines = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, fog: false }), LINES);
    this.lines.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.lines.frustumCulled = false;
    this.lineData.forEach((l) => this.placeLine(l, -Math.random() * 60));

    this.root.add(this.ground, this.ring, flames, this.lines);
    scene.add(this.root);
    this.setColor(0xff8a1e);
  }

  /** Cor do poder: o fogo usa laranja; a harpa, dourado. */
  setColor(color: number): void {
    const c = new THREE.Color(color);
    const u = this.flameMat.uniforms;
    u.uHot.value.copy(c).lerp(new THREE.Color(1, 0.72, 0.12), 0.8);
    u.uMid.value.copy(c).multiply(new THREE.Color(1.1, 0.62, 0.3));
    u.uCool.value.copy(c).multiply(new THREE.Color(0.75, 0.12, 0.05));
    this.ground.material.uniforms.uColor.value.copy(c);
    this.ring.material.uniforms.uColor.value.copy(c);
    this.lines.material.color.copy(c).lerp(new THREE.Color(1, 1, 1), 0.6);
  }

  /** Ativou o poder: onda no chão e labaredas para os lados. */
  pulse(x: number, y: number): void {
    this.ring.material.uniforms.uT.value = 0;
    this.ring.position.x = x;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const s = 2.6 + Math.random() * 1.6;
      this.emit(x + Math.cos(a) * 0.4, y + 0.2, Math.sin(a) * 0.4, Math.cos(a) * s, 0.8 + Math.random(), Math.sin(a) * s, i % 3 === 0);
    }
  }

  private emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, spark: boolean): void {
    const i = this.next;
    this.next = (i + 1) % FLAMES;
    this.pos.set([x, y, z], i * 3);
    this.vel.set([vx, vy, vz], i * 3);
    this.life[i] = spark ? 0.45 + Math.random() * 0.4 : 0.3 + Math.random() * 0.22;
    this.data.set([0, spark ? 0.09 + Math.random() * 0.08 : 0.34 + Math.random() * 0.3, Math.random(), spark ? 1 : 0], i * 4);
  }

  /** Obstáculo atingido: a cópia dele voa para o lado, com faíscas. */
  fling(source: THREE.Mesh, x: number, z: number, heroX: number): void {
    const d: Debris = (this.debris.length >= MAX_DEBRIS && this.debris.shift()) || { mesh: new THREE.Mesh(), v: new THREE.Vector3(), spin: new THREE.Vector3(), life: 0 };
    d.mesh.geometry = source.geometry;
    d.mesh.material = source.material;
    d.mesh.position.set(x, 0.05, z);
    d.mesh.rotation.copy(source.rotation);
    const dir = Math.abs(x - heroX) < 0.4 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(x - heroX);
    d.v.set(dir * (3.5 + Math.random() * 3.5), 7 + Math.random() * 4, -(9 + Math.random() * 6));
    d.spin.set((Math.random() * 2 - 1) * 9, 0, dir * (5 + Math.random() * 6));
    d.life = 1.15;
    this.root.add(d.mesh);
    this.debris.push(d);
    for (let i = 0; i < 12; i++) this.emit(x + (Math.random() - 0.5) * 1.2, 0.3 + Math.random() * 1.4, z, (Math.random() - 0.5) * 6, 1 + Math.random() * 4, -Math.random() * 4, i % 3 > 0);
  }

  private placeLine(l: { x: number; y: number; z: number; len: number }, z: number): void {
    l.x = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 3.5);
    l.y = 0.3 + Math.random() * 2.2;
    l.z = z;
    l.len = 1.6 + Math.random() * 2.6;
  }

  /** target: intensidade desejada; dd: metros andados no quadro; x, y: posição do Davi. */
  update(dt: number, dd: number, target: number, x: number, y: number, sliding: boolean, speed: number): void {
    this.time += dt;
    this.k += (target - this.k) * Math.min(1, dt * (target > this.k ? 12 : 6));
    if (this.k < 0.004 && target === 0) this.k = 0;
    const k = this.k;

    // chamas nos dois pés e em volta da cintura para baixo
    if (k > 0.05) {
      this.emitAcc += dt * 230 * k;
      for (; this.emitAcc >= 1; this.emitAcc--) {
        const r = Math.random();
        const side = Math.random() < 0.5 ? -1 : 1;
        if (r < 0.6) this.emit(x + side * (0.1 + Math.random() * 0.2), y + 0.1, 0.1 + Math.random() * 0.25, side * 0.5, 0.2 + Math.random() * 0.4, 0.6, false);
        else if (r < 0.84) this.emit(x + side * (0.36 + Math.random() * 0.14), y + (sliding ? 0.15 : 0.2 + Math.random() * 0.5), -0.15, side * 0.9, 0.8 + Math.random() * 0.8, 0.4, false);
        else this.emit(x + (Math.random() - 0.5) * 0.8, y + 0.2 + Math.random() * 0.9, 0.2, (Math.random() - 0.5) * 1.6, 1.2 + Math.random() * 2, 0.8, true);
      }
    }
    this.alive = 0;
    const trail = dd * 0.34;
    for (let i = 0; i < FLAMES; i++) {
      const age = this.data[i * 4];
      if (age >= 1) continue;
      this.data[i * 4] = Math.min(1, age + dt / this.life[i]);
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt + trail;
      if (this.data[i * 4] >= 1) this.data[i * 4 + 1] = 0;
      else this.alive++;
    }
    this.geo.getAttribute('iPos').needsUpdate = true;
    this.geo.getAttribute('iData').needsUpdate = true;
    this.flameMat.uniforms.uTime.value = this.time;
    this.flameMat.uniforms.uK.value = Math.max(k, this.alive > 0 ? 0.55 : 0);

    this.ground.position.set(x, 0.05, 0.4);
    this.ground.material.uniforms.uK.value = k * (0.5 + Math.sin(this.time * 17) * 0.06) * Math.max(0.3, 1 - y * 0.35);
    const ringT = this.ring.material.uniforms.uT;
    ringT.value = Math.min(1, ringT.value + dt / 0.5);

    this.lines.material.opacity = 0.32 * k;
    if (k > 0.02) {
      this.lineData.forEach((l, i) => {
        l.z += (speed * 1.5 + 12) * dt;
        if (l.z > 3) this.placeLine(l, -50 - Math.random() * 15);
        this.dummy.position.set(l.x, l.y, l.z);
        this.dummy.scale.set(0.025, 0.025, l.len);
        this.dummy.updateMatrix();
        this.lines.setMatrixAt(i, this.dummy.matrix);
      });
      this.lines.instanceMatrix.needsUpdate = true;
    }

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      if (d.life <= 0) {
        d.mesh.removeFromParent();
        this.debris.splice(i, 1);
        continue;
      }
      d.v.y -= 22 * dt;
      d.mesh.position.addScaledVector(d.v, dt);
      d.mesh.position.z += dd;
      d.mesh.rotation.x += d.spin.x * dt;
      d.mesh.rotation.z += d.spin.z * dt;
    }

    // nos primeiros quadros desenha tudo invisível, para o celular não engasgar na primeira ativação
    if (this.warm > 0) this.warm--;
    const on = this.warm > 0;
    this.ground.visible = on || k > 0;
    this.lines.visible = on || k > 0.02;
    this.ring.visible = on || ringT.value < 1;
    this.root.visible = on || k > 0 || this.alive > 0 || this.debris.length > 0 || ringT.value < 1;
  }

  get intensity(): number {
    return this.k;
  }

  reset(): void {
    this.k = 0;
    this.emitAcc = 0;
    this.ring.material.uniforms.uT.value = 1;
    for (let i = 0; i < FLAMES; i++) this.data[i * 4] = 1;
    for (let i = 0; i < FLAMES; i++) this.data[i * 4 + 1] = 0;
    for (const d of this.debris) d.mesh.removeFromParent();
    this.debris.length = 0;
    this.warm = 3;
  }
}
