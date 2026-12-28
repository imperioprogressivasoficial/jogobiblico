/** Quem está no brinquedo: senta de verdade, segura na alça e reage ao embalo. Roda por cima da animação normal dela. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const suave = (a: number, b: number, x: number) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
/** Vai até o alvo com embalo, passa um tiquinho e assenta. */
export class Mola {
  v = 0;
  constructor(public x = 0, private w = 12, private z = 0.6) {}
  passo(alvo: number, dt: number): number {
    const n = Math.max(1, Math.ceil(dt * 120));
    for (let i = 0; i < n; i++) { this.v += ((alvo - this.x) * this.w * this.w - 2 * this.z * this.w * this.v) * (dt / n); this.x += this.v * (dt / n); }
    return this.x;
  }
}
/** Ossos: 0 corpo, 1 cabeça, 2/3 orelhas, 4/5 braços, 6/7 pés, 8 peito, 9/10 antebraços. */
const PALMA = V(0.249, -0.167, 0.132);
const [T, S, U, F, E, D, P, W] = Array.from({ length: 8 }, () => V());
const [Q, Q1, Q2] = Array.from({ length: 3 }, () => new THREE.Quaternion());
const [M, ESC, EU] = [new THREE.Matrix4(), V(), new THREE.Euler()];

export class Passageiro {
  /** Quanto está sentada (0 em pé, 1 sentada). */
  senta = 0;
  /** Inclinação do peito e da cabeça, e para onde o rosto vira. */
  peito = new Mola(0, 9, 0.62);
  cabeca = new Mola(0, 9, 0.5);
  lado = new Mola(0, 8, 0.6);
  vira = new Mola(0, 6, 0.85);
  /** Pernas: ângulo de cada uma. */
  perna = [new Mola(0, 11, 0.42), new Mola(0, 10.2, 0.42)];
  /** Braços para o alto, cada um por si. */
  ergue = [new Mola(0, 9.5, 0.55), new Mola(0, 8.6, 0.55)];
  /** Para onde vai cada mão no alto: negativo é para trás. De perfil, assim ela não cobre o rosto. */
  frente = [-0.26, -0.26];
  /** Quanto cada mão está presa no lugar de segurar, e onde ele fica no mundo. */
  segura = [0, 0];
  pega = [V(), V()];
  /** Os lugares de segurar são medidos no peito dela, e não no mundo (correndo, por exemplo). */
  noPeito = false;
  /** Para que lado o cotovelo dobra. */
  cotovelo = V(0.8, -0.62, -0.12);
  /** Alegria no rosto, de 0 a 1. */
  riso = new Mola(0, 10, 0.9);
  /** 0 em pé, 1 andando. */
  anda = 0;
  /** 0 no chão, 1 no brinquedo; no meio, o pulinho. */
  monta = 0;
  /** Quanto o pulo até o banco sobe além do caminho reto. */
  salto = 0;
  private de = { p: V(), q: new THREE.Quaternion() };
  private antesY = 0;
  private vy = 0;
  private t = Math.random() * 9;
  constructor(readonly c: Capivara) {}

  /** Tamanho dela no mundo, contando a idade. */
  get tam(): number { return this.c.raiz.scale.x * this.c.tamanho; }
  /** 1 na adulta; o braço do bebê é mais curtinho e a cabeça maior. */
  get braco(): number { return this.c.osso(4).scale.x; }
  get cabecao(): number { return this.c.osso(1).scale.x; }

  /** Guarda onde ela está pisando, para pular daqui até o banco (ou do banco até aqui). */
  marca(x = this.c.raiz.position.x, y = 0, z = this.c.raiz.position.z, ry = this.c.raiz.rotation.y): void { this.de.p.set(x, y, z); this.de.q.setFromEuler(EU.set(0, ry, 0)); }
  /** Prende a capibara no lugar dela; durante o pulinho fica entre o chão e o banco. */
  poe(m: THREE.Matrix4): void {
    const { position: p, quaternion: q } = this.c.raiz;
    if (this.monta <= 0) return;
    m.decompose(p, q, ESC);
    if (this.monta >= 1) return;
    const k = suave(0, 1, this.monta);
    p.lerpVectors(this.de.p, W.copy(p), k).y += Math.sin(k * Math.PI) * this.salto;
    q.slerpQuaternions(this.de.q, Q.copy(q), k);
  }
  /** Vira o rosto para a câmera, até onde o pescoço deixa; de costas, olha para a frente. */
  paraCamera(cam: THREE.Vector3, forca: number, dt: number): void {
    W.copy(cam).sub(this.c.raiz.position).applyQuaternion(Q.copy(this.c.raiz.quaternion).invert());
    const a = Math.atan2(W.x, W.z);
    this.vira.passo(Math.max(-0.95, Math.min(0.95, a)) * (1 - suave(1.7, 2.6, Math.abs(a))) * forca, dt);
  }

  /** Depois de `atualizar`: troca a pose dos ossos pela do brinquedo. */
  aplica(dt: number): void {
    const { c, senta: w } = this;
    this.t += dt;
    const o = (i: number) => c.osso(i);
    const [corpo, cab, peito] = [o(0), o(1), o(8)];
    corpo.position.x *= 1 - w;
    corpo.rotation.x *= 1 - w; corpo.rotation.y *= 1 - w; corpo.rotation.z *= 1 - w;
    peito.rotation.x += this.peito.x;
    peito.rotation.y += (this.vira.x * 0.2 - peito.rotation.y) * w;
    peito.rotation.z += this.lado.x;
    cab.rotation.x += this.cabeca.x;
    cab.rotation.y += (this.vira.x * 0.8 - cab.rotation.y) * w;
    cab.rotation.z += -this.lado.x * 0.7;
    for (const i of [0, 1] as const) {
      const [pe, piv] = [o(6 + i), c.pivo(6 + i)];
      const l = i ? -1 : 1;
      pe.position.x += (piv[0] - pe.position.x) * w; pe.position.y += (piv[1] - pe.position.y) * w; pe.position.z += (piv[2] - pe.position.z) * w;
      pe.rotation.x += (this.perna[i].x - pe.rotation.x) * w;
      pe.rotation.y += (0.16 * l - pe.rotation.y) * w;
    }
    // orelhas ficam para trás quando sobe e desce
    if (dt > 0) {
      const vy = (c.raiz.position.y - this.antesY) / dt;
      if (Math.abs(vy) < 12) this.vy += (vy - this.vy) * (1 - Math.exp(-dt * 14));
      const q = Math.max(-0.42, Math.min(0.42, this.vy * 0.24)) * w;
      o(2).rotation.z += q; o(3).rotation.z -= q;
    }
    this.antesY = c.raiz.position.y;
    c.rindo = Math.max(0, Math.min(1, this.riso.x));
    if (this.segura[0] > 0.001 || this.segura[1] > 0.001 || this.ergue[0].x > 0.001 || this.ergue[1].x > 0.001) {
      peito.updateWorldMatrix(true, false);
      M.copy(peito.matrixWorld).invert();
      this.mao(0, M); this.mao(1, M);
    }
  }

  /** Leva a palma até o ponto, dobrando o cotovelo para baixo e para fora. */
  private mao(i: 0 | 1, inv: THREE.Matrix4): void {
    const { c } = this;
    const l = i ? -1 : 1;
    const [br, an] = [c.osso(4 + i), c.osso(9 + i)];
    const k = br.scale.x;
    const e = Math.max(0, Math.min(1.08, this.ergue[i].x));
    const w = Math.max(this.segura[i], Math.min(1, e * 1.6));
    if (w <= 0.001) return;
    S.copy(br.position);
    U.copy(an.position).multiplyScalar(k);
    F.copy(PALMA).multiplyScalar(k); F.x *= l;
    const [l1, l2] = [U.length(), F.length()];
    const alcance = l1 + l2;
    // mão no alto, por fora da cabeça (a do bebê é maior, então abre mais)
    const acena = Math.sin(this.t * 9 + i * 1.4) * 0.09 * e;
    P.set((0.56 + acena + (this.cabecao - 1) * 0.7) * l, 0.84 - (this.cabecao - 1) * 0.25, this.frente[i] + acena * 0.5).normalize().multiplyScalar(alcance * 0.96).add(S);
    if (this.segura[i] > 0.001) { T.copy(this.pega[i]); if (!this.noPeito) T.applyMatrix4(inv); } else T.copy(S).add(W.set(0.2 * l, -0.4, 0.15));
    if (e > 0) {
      // sobe por fora, numa curva, para a mão não passar pelo rosto
      const q = Math.min(1, e);
      W.set(0.74 * l, 0.02, 0.12).multiplyScalar(k).add(S);
      T.multiplyScalar((1 - q) * (1 - q)).addScaledVector(W, 2 * q * (1 - q)).addScaledVector(P, q * q);
    }
    D.copy(T).sub(S);
    const d = Math.min(alcance * 0.992, Math.max(Math.abs(l1 - l2) + 0.05, D.length()));
    D.normalize();
    const ca = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
    P.set(this.cotovelo.x * l, this.cotovelo.y + e * 0.35, this.cotovelo.z);
    P.addScaledVector(D, -P.dot(D)).normalize();
    E.copy(D).multiplyScalar(l1 * ca).addScaledVector(P, l1 * Math.sqrt(1 - ca * ca));
    Q1.setFromUnitVectors(U.normalize(), W.copy(E).normalize());
    W.copy(D).multiplyScalar(d).sub(E).normalize().applyQuaternion(Q.copy(Q1).invert());
    Q2.setFromUnitVectors(F.normalize(), W);
    if (w >= 0.999) { br.quaternion.copy(Q1); an.quaternion.copy(Q2); } else { br.quaternion.slerp(Q1, w); an.quaternion.slerp(Q2, w); }
  }
  /** Onde está a palma da mão, no mundo. */
  palma(i: 0 | 1, p: THREE.Vector3): THREE.Vector3 { p.copy(PALMA); if (i) p.x *= -1; const an = this.c.osso(9 + i); an.updateWorldMatrix(true, false); return p.applyMatrix4(an.matrixWorld); }
  /** Distância entre a palma e o lugar de segurar (para conferir). */
  folga(i: 0 | 1): number { return this.palma(i, V()).distanceTo(this.pega[i]); }
  /** Solta tudo e volta ao jeito normal. */
  livra(): void { this.c.rindo = 0; this.c.raiz.rotation.set(0, this.c.raiz.rotation.y, 0); }
}
