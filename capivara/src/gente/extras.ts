/** As peças que ligam e desligam: a armadura do Leleco (com viseira e foguetinhos), o escudo do Tom e a luva do estalo do Crisinhe. Cada uma só é baixada quando alguém pede. */
import * as THREE from 'three';
import { le, separa, veste, type Corpo, type Nome } from './corpo';
import { ESCUDO, FOGO, PU, macio, type Pose } from './pose';
import { tinta, type Corte } from './tinta';

export type Peca = 'armadura' | 'escudo' | 'luva';
/** De quem é cada peça. */
export const DONO: Record<Peca, Nome> = { armadura: 'leleco', escudo: 'tom', luva: 'crisinhe' };
/** Do Leleco, o que a armadura substitui. */
const ROUPA = ['bracoE', 'bracoD', 'tira', 'fivela', 'camisa', 'bainha', 'gola', 'pala', 'botoes', 'calca', 'cinto', 'fivelac', 'bolsas', 'amarelos', 'vermelhos', 'chavinha', 'trena', 'trenap', 'tenis', 'sola', 'cadarco'];
const { sin, cos, max, min, PI } = Math, ALTURA = 2.35, BAIXA = 0.93;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), m1 = new THREE.Matrix4(), UM = new THREE.Vector3(1, 1, 1);

export class Extras {
  /** Viseira erguida mesmo com a armadura (para conversar). */ visorAberto = false;
  /** O escudo guardado nas costas, por cima da mochila. Os gestos de braço erguido e o banco da nave já guardam sozinhos. */ costas = false; private atras = 0;
  /** Até onde o escudo vai: um ponto do mundo, ou nada para ir reto. */ readonly alvo = new THREE.Vector3(); temAlvo = false;
  private readonly tem = new Set<Peca>(); private readonly vindo = new Map<Peca, Promise<void>>();
  private ferro: THREE.SkinnedMesh | null = null; private roupa: THREE.SkinnedMesh | null = null; private vidro: THREE.SkinnedMesh | null = null; private chama: THREE.Mesh[] = []; private fogo: THREE.ShaderMaterial | null = null; private inteiro: THREE.BufferGeometry; private semRoupa: THREE.BufferGeometry | null = null;
  private readonly corteFerro: Corte = { value: new THREE.Vector3(-1, 1, 0) }; private readonly corteRoupa: Corte = { value: new THREE.Vector3(9, -1, 0) };
  private troca = 0; private visor = 0; private escudo: THREE.Mesh | null = null; private luva: THREE.SkinnedMesh | null = null; private semMao: THREE.BufferGeometry | null = null; private saida = new THREE.Vector3(); private foi = false; private cresce = 0; private giro = 0; private risquinho: THREE.Mesh | null = null; private rola = 0;
  constructor(private readonly c: Corpo, private readonly raiz: THREE.Object3D) { this.inteiro = c.malha.geometry; }
  usa(p: Peca): boolean { return this.tem.has(p); }
  /** A armadura já cobriu o corpo todo. */
  get pronta(): boolean { return this.troca > 0.99; }
  /** Liga ou desliga. Com `ja`, sem a troca animada. */
  async poe(p: Peca, sim = true, ja = false): Promise<void> {
    if (sim) { this.tem.add(p); let b = this.vindo.get(p); if (!b) { b = this.traz(p); b.catch(() => { this.vindo.delete(p); this.tem.delete(p); }); this.vindo.set(p, b); } await b; } else this.tem.delete(p);
    if (ja) { const k = +this.tem.has(p); if (p === 'armadura') { this.troca = k; this.visor = k && !this.visorAberto ? 1 : 0; } else this.cresce = k; }
  }
  private async traz(p: Peca): Promise<void> {
    const { g } = await le(p), c = this.c, m = c.malha;
    if (p === 'armadura') {
      const faixas = ROUPA.map((n) => c.pecas[n]).filter(Boolean), [resto, roupa] = separa(this.inteiro, (i) => !faixas.some(([a, b]) => i >= a && i < b)), [va, vb] = c.pecas.vidro, [vidro, sobra] = separa(resto, (i) => i >= va && i < vb);
      const mv = tinta(c.uni); mv.transparent = true; mv.depthWrite = false; this.vidro = veste(vidro, mv, m); this.vidro.castShadow = false; this.vidro.visible = false; this.vidro.renderOrder = 3; // o vidro da viseira deixa ver os olhos
      this.semRoupa = sobra; this.roupa = veste(roupa, tinta(c.uni, this.corteRoupa), m); this.ferro = veste(g, tinta(c.uni, this.corteFerro), m); this.roupa.visible = this.ferro.visible = false;
      this.fogo = chama(); const f = lingua(); for (const s of ['E', 'D']) { const x = new THREE.Mesh(f.clone().scale(s === 'E' ? 1 : -1, 1, 1), this.fogo); x.position.set(s === 'E' ? -0.138 : 0.138, -0.125, 0.012); x.visible = false; x.frustumCulled = false; x.raycast = () => {}; x.renderOrder = 5; c.ossos['pe' + s].add(x); this.chama.push(x); }
    } else if (p === 'escudo') {
      for (const k of ['skinIndex', 'skinWeight']) g.deleteAttribute(k); const x = new THREE.Mesh(g, tinta(c.uni)); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; x.raycast = () => {}; x.visible = false; c.ossos.maoD.add(x); this.escudo = x;
    } else {
      this.luva = veste(g, tinta(c.uni), m); this.luva.visible = false; const so = new Set(['maoD', 'dedosD', 'indD', 'polD'].map((n) => m.skeleton.bones.indexOf(c.ossos[n]))), [a, b] = c.pecas.bracoD, I = this.inteiro.attributes.skinIndex, W = this.inteiro.attributes.skinWeight;
      const mao = (i: number) => { let w = 0; for (let k = 0; k < 4; k++) if (so.has(I.getComponent(i, k))) w += W.getComponent(i, k); return w > 0.9; }; this.semMao = separa(this.inteiro, (i, j, k) => !(i >= a && i < b && mao(i) && mao(j) && mao(k)))[0];
    }
  }
  atualiza(dt: number, t: number, p: Pose, ossos: Record<string, THREE.Bone>, guarda = false): void {
    const m = this.c.malha, arma = this.tem.has('armadura') && !!this.ferro;
    if (this.ferro && this.roupa && this.semRoupa) {
      if (!arma && this.visor > 0.02) { /* primeiro sobe a viseira */ } else this.troca = THREE.MathUtils.clamp(this.troca + (arma ? dt : -dt) / 1.15, 0, 1);
      const k = this.troca, y = k * ALTURA - 0.06, luz = k > 0 && k < 1 ? 1 : 0; this.corteFerro.value.set(y, 1, luz); this.corteRoupa.value.set(y, -1, luz); this.ferro.visible = k > 0; this.roupa.visible = k > 0 && k < 1; const quer = k > 0 ? this.semRoupa : this.inteiro; if (m.geometry !== quer) m.geometry = quer;
      const baixa = arma && k > 0.98 && !this.visorAberto ? 1 : 0; this.visor = THREE.MathUtils.clamp(this.visor + Math.sign(baixa - this.visor) * min(dt / 0.42, Math.abs(baixa - this.visor)), 0, 1); const o = ossos.oculos, w = macio(0, 1, this.visor), arco = sin(PI * w);
      o.rotation.x = w * BAIXA; o.position.copy(OC).add(v1.set(0, 0.03 * arco, 0.075 * arco - 0.018 * w)); if (this.vidro) { this.vidro.visible = k > 0; (this.vidro.material as THREE.Material).opacity = 1 - 0.62 * macio(0.5, 1, this.visor); }
      const f = k > 0.9 ? max(0, p[FOGO]) : 0; for (const x of this.chama) { x.visible = f > 0.02; x.scale.set(1, max(0.01, f), 1); } if (this.fogo) { this.fogo.uniforms.uT.value = t; this.fogo.uniforms.uF.value = f; }
    }
    if (this.escudo) { this.atras = THREE.MathUtils.clamp(this.atras + (guarda || this.costas ? dt : -dt) / 0.30, 0, 1); this.voaEscudo(dt, p, ossos); }
    if (this.luva && this.semMao) { const sim = this.tem.has('luva'); this.luva.visible = sim; m.geometry = sim ? this.semMao : this.inteiro; }
  }
  /** O risquinho de desenho animado que pula dos dedos na hora do estalo. */
  risco(k: number, mao: THREE.Object3D): void {
    let x = this.risquinho; if (k <= 0 || k >= 1) { if (x) x.visible = false; return; } if (!x) { x = this.risquinho = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), risquinho()); x.frustumCulled = false; x.raycast = () => {}; x.renderOrder = 6; this.raiz.add(x); }
    x.visible = true; (x.material as THREE.ShaderMaterial).uniforms.uK.value = k; mao.updateWorldMatrix(true, false); this.raiz.updateWorldMatrix(true, false); mao.getWorldPosition(x.position); this.raiz.worldToLocal(x.position);
  }
  /** O escudo mora do lado de fora do antebraço direito. Lançado, sai girando deitado, faz a curva e volta para a mão. */
  private voaEscudo(dt: number, p: Pose, ossos: Record<string, THREE.Bone>): void {
    const x = this.escudo!, u = p[ESCUDO]; this.cresce = THREE.MathUtils.clamp(this.cresce + (this.tem.has('escudo') ? dt : -dt) / 0.3, 0, 1); const s = macio(0, 1, this.cresce); x.visible = s > 0.01; if (!x.visible) return;
    /* a patinha fica sempre em pé: o escudo roda no braço */
    const pai = ossos.maoD; pai.updateWorldMatrix(true, false); q1.setFromRotationMatrix(m1.extractRotation(pai.matrixWorld)).invert(); v1.set(0, 1, 0).applyQuaternion(q1).addScaledVector(FORA, -v1.dot(FORA)); if (v1.length() > 0.3) { const g = Math.atan2(-v1.dot(v2.copy(ALTO).cross(FORA)), v1.dot(ALTO)), d = g - this.rola; this.rola += Math.atan2(sin(d), cos(d)) * (1 - Math.exp(-dt * 9)); }
    const VIRA = VIRA0.clone().multiply(q1.setFromAxisAngle(Z, this.rola)); x.position.copy(CASA); x.quaternion.copy(VIRA); x.scale.setScalar(max(0.01, s * (1 + 0.12 * sin(PI * s)))); if (u <= 0) {
      this.foi = false; this.giro = 0; if (this.atras <= 0) return; /* dá a volta por fora do corpo até as costas */
      const k = macio(0, 1, this.atras), pe = ossos.peito; pe.updateWorldMatrix(true, false); const inv = new THREE.Matrix4().copy(pai.matrixWorld).invert(), w = x.position.clone().applyMatrix4(pai.matrixWorld), c = COSTAS.clone().applyMatrix4(pe.matrixWorld), fora = new THREE.Vector3(-0.44 * sin(PI * k), 0, -0.52 * sin(PI * k) * k).applyQuaternion(pe.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(pai.getWorldScale(v3).y);
      w.lerp(c, k).add(fora); const q = pai.getWorldQuaternion(new THREE.Quaternion()).multiply(x.quaternion).slerp(pe.getWorldQuaternion(new THREE.Quaternion()).multiply(PARATRAS), k); m1.compose(w, q, v2.setScalar(v3.y * x.scale.x)).premultiply(inv).decompose(x.position, x.quaternion, x.scale); return;
    }
    this.raiz.getWorldScale(v3); const E = v3.y; v1.copy(CASA).applyMatrix4(pai.matrixWorld); if (!this.foi) { this.saida.copy(v1); this.foi = true; }
    this.raiz.getWorldQuaternion(q2); const longe = this.temAlvo ? v2.copy(this.alvo) : v2.set(0, 0.95, 1.9).multiplyScalar(E).applyQuaternion(q2).add(this.raiz.getWorldPosition(new THREE.Vector3())); const ida = u < 0.5, k = ida ? 1 - (1 - u * 2) ** 1.7 : (u * 2 - 1) ** 1.45, de = ida ? this.saida : longe, ate = ida ? longe : v1, lado = sin(PI * k) * 0.34 * E * (ida ? -1 : 1);
    const w = new THREE.Vector3().lerpVectors(de, ate, k); w.add(new THREE.Vector3(lado, sin(PI * k) * 0.10 * E, 0).applyQuaternion(q2)); this.giro += dt * 17; const solto = macio(0, 0.10, u) * (1 - macio(0.90, 1, u));
    const naMao = pai.getWorldQuaternion(new THREE.Quaternion()).multiply(VIRA), noAr = q2.clone().multiply(new THREE.Quaternion().setFromEuler(e1.set(-PI / 2 + 0.55, 0.20 * cos(u * 2 * PI), 0))).multiply(q1.setFromAxisAngle(Z, this.giro)); naMao.slerp(noAr, solto);
    m1.compose(w, naMao, UM.clone().multiplyScalar(E * x.scale.x)).premultiply(new THREE.Matrix4().copy(pai.matrixWorld).invert()).decompose(x.position, x.quaternion, x.scale);
  }
  /** Onde o escudo está agora, no mundo (para a cena acertar alguma coisa). */
  ondeEscudo(out: THREE.Vector3): THREE.Vector3 { const x = this.escudo; if (!x) return out.set(0, -99, 0); x.updateWorldMatrix(true, false); return x.getWorldPosition(out); }
  dispose(): void { for (const x of [this.ferro, this.roupa, this.vidro, this.escudo, this.luva, this.risquinho, ...this.chama]) if (x) { x.geometry.dispose(); (x.material as THREE.Material).dispose(); x.removeFromParent(); } }
}
const COSTAS = new THREE.Vector3(0, -0.03, -0.495), PARATRAS = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.06, PI, 0, 'XYZ'));
const Z = new THREE.Vector3(0, 0, 1), OC = new THREE.Vector3(0, 0.36, -0.01);
/* o lado de fora do braço direito: a frente do escudo olha para as costas da mão */
const CO = new THREE.Vector3(-0.362, 0.768, -0.015), BR = new THREE.Vector3(-PU.x, PU.y, PU.z).sub(CO).normalize(), AX = new THREE.Vector3(0, 0, 1).addScaledVector(BR, -BR.z).normalize(), FORA = new THREE.Vector3().crossVectors(BR, AX).normalize(); if (FORA.x > 0) FORA.negate();
const CASA = BR.clone().multiplyScalar(-0.050).addScaledVector(FORA, 0.115), ALTO = BR.clone().negate(), VIRA0 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(ALTO.clone().cross(FORA), ALTO, FORA));

/** Uma língua de fogo para cada bocal do pé esquerdo (as medidas são as do corpo parado). */
function lingua(): THREE.BufferGeometry {
  const pos: number[] = [], alt: number[] = [], ind: number[] = [], N = 10, A = [[0, 0.030], [0.16, 0.040], [0.42, 0.034], [0.75, 0.018], [1, 0.001]];
  for (const [x, z] of [[0.252, -0.040], [0.142, -0.155]]) { const b = pos.length / 3; for (const [h, r] of A) for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI; pos.push(x + cos(a) * r, 0.045 - h * 0.34, z + sin(a) * r); alt.push(h); } for (let j = 0; j < A.length - 1; j++) for (let i = 0; i < N; i++) { const p = b + j * N + i, q = b + j * N + ((i + 1) % N); ind.push(p, q, p + N, q, q + N, p + N); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aAlto', new THREE.Float32BufferAttribute(alt, 1)); g.setIndex(ind); return g;
}
const chama = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uF: { value: 0 } },
  vertexShader: 'attribute float aAlto; varying float vA; uniform float uT; void main() { vA = aAlto; vec3 p = position; float b = aAlto * .010; p.x += b * sin(uT * 31. + aAlto * 9. + position.z * 40.); p.z += b * cos(uT * 27. + aAlto * 7.); p.y -= aAlto * .05 * sin(uT * 23. + position.x * 50.); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
  fragmentShader: 'varying float vA; uniform float uF; void main() { vec3 c = mix(vec3(1., .97, .80), vec3(1., .74, .22), smoothstep(.0, .35, vA)); c = mix(c, vec3(.25, .82, .80), smoothstep(.40, .85, vA)); gl_FragColor = vec4(c, (1. - smoothstep(.45, 1., vA)) * min(1., uF * 1.6) * .80); }' });
/** Sete tracinhos dourados e lilases abrindo em roda, sempre de frente para a câmera. */
const risquinho = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 } },
  vertexShader: 'varying vec2 vU; void main() { vU = (uv - .5) * 2.; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); float e = length(modelMatrix[1].xyz); c.xy += position.xy * .95 * e; c.z += .16 * e; gl_Position = projectionMatrix * c; }',
  fragmentShader: 'varying vec2 vU; uniform float uK; void main() { float r = length(vU), a = atan(vU.y, vU.x) / 6.2831853 * 7. + .25, n = floor(a), s = (fract(a) - .5) / 7. * 6.2831853 * r, f = 1. - pow(1. - uK, 3.), lon = mod(n, 2.) < .5 ? .30 : .20, de = .26 + .46 * f, ate = de + lon * (1. - f * .75); float m = clamp(r, de, ate), d = length(vec2(s, r - m)) - .045 * (1. - f * .7); float v = smoothstep(.012, -.012, d); if (v < .01) discard; gl_FragColor = vec4(mod(n, 2.) < .5 ? vec3(1., .80, .30) : vec3(.74, .50, 1.), v * (1. - smoothstep(.75, 1., uK))); }' });
