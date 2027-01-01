/** O abraço de dois: encostados de lado, bochecha com bochecha, cada rosto para fora e os braços em volta um do outro. Serve para qualquer par, de qualquer tamanho. */
import * as THREE from 'three';

/** Quem sabe abraçar: a capibara, os amigos (`Capivara`), os moradores (`Bicho`) e os atores do palco. */
export interface Corpo { readonly raiz: THREE.Object3D; readonly olhar: THREE.Vector2; osso(i: number): THREE.Object3D }

const { sin, cos, min, max, PI } = Math;
const macio = (a: number, b: number, x: number) => { const q = min(1, max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = v3(0, 1, 0), Z = v3(0, 0, 1);
/** Ossos: corpo, cabeça, orelhas, braços, pés, antebraços e peito (os mesmos de `PIVOS`). */
const [CORPO, CABECA, ORELHA, BR, PE, AN, PEITO] = [0, 1, [2, 3], [4, 5], [6, 7], [9, 10], 8] as const;
const PALMA = [v3(0.249, -0.167, 0.132), v3(-0.249, -0.167, 0.132)];
/** Tronco como um ovo, a partir do osso do peito: por onde a mão passa. */
const TRONCO = { c: v3(0, 0.14, 0), r: v3(0.6, 0.58, 0.55) };
/** Quanto os pés e o peito viram para o outro (os pés menos, para não pisar no amigo), e para onde o rosto olha (0 = para a frente da foto). */
const VIRA = 0.5, PEITO_VIRA = 1.22, ROSTO = 0.12;
/** Tempos: chega, aperta e solta. */
const CHEGA = 0.85, SOLTA = 0.6;
/** O braço é curtinho: no abraço o ombro vem para a frente e o braço cresce até isto. */
const ESTICA = 1.6, OMBRO = v3(-0.06, -0.02, 0.12);
/** Folga na chegada, vezes o tamanho dos dois: param longe o bastante para o focinho de um não encostar no do outro. */
const ANTES = 0.56;

interface Lado { c: Corpo; /** -1 à esquerda da foto, 1 à direita. */ l: 1 | -1; e: number; de: THREE.Vector3; giro: number; an: [THREE.Vector3, THREE.Vector3]; br: [THREE.Vector3, THREE.Vector3]; alto: number }

/** Tamanho de verdade agora: o do palco vezes o da idade. */
const escala = (c: Corpo) => c.raiz.scale.x * c.osso(CORPO).scale.y;

/** Leva a palma da mão `i` (0 = lado +x) até `alvo`, com o cotovelo para os lados de `cotovelo` (os dois no mundo): o braço contorna a barriga e chega de lado, bem à vista. */
export function chegaDeLado(c: Corpo, i: 0 | 1, an0: THREE.Vector3, br0: THREE.Vector3, alvo: THREE.Vector3, cotovelo: THREE.Vector3, k: number, ombro = OMBRO): void {
  const peito = c.osso(PEITO), br = c.osso(BR[i]), an = c.osso(AN[i]), e = br.scale.x, S = br0.clone().add(v3(i ? -ombro.x : ombro.x, ombro.y, ombro.z));
  const T = peito.worldToLocal(alvo.clone()), E = peito.worldToLocal(cotovelo.clone()).sub(T).setLength(PALMA[i].length() * e * an.scale.x).add(T).sub(S);
  // longe demais: o ombro vem para a frente (debaixo do queixo), em vez de o braço e a manga esticarem
  const l1 = an0.length() * e, falta = max(0, E.length() - l1 * 1.5), anda = E.clone().setLength(falta); S.add(anda); E.sub(anda);
  const q = new THREE.Quaternion().setFromUnitVectors(an0.clone().normalize(), E.clone().normalize());
  an.position.lerp(an0.clone().multiplyScalar(max(1, E.length() / l1)), k); br.position.lerp(S, k);
  const mao = T.sub(S).sub(E).applyQuaternion(q.clone().invert()).normalize(), q2 = new THREE.Quaternion().setFromUnitVectors(PALMA[i].clone().normalize(), mao);
  br.quaternion.slerp(q, k); an.quaternion.slerp(q2, k);
}
/** Leva a palma da mão `i` (0 = lado +x) até `alvo`, no mundo, dobrando o cotovelo para `fora`. `an0` e `br0`: o lugar de sempre do antebraço e do ombro. `k`: quanto já foi (0 a 1). */
function levaPalma(c: Corpo, i: 0 | 1, an0: THREE.Vector3, br0: THREE.Vector3, alvo: THREE.Vector3, fora: THREE.Vector3, k: number): void {
  const peito = c.osso(PEITO), br = c.osso(BR[i]), an = c.osso(AN[i]), e = br.scale.x, ombro = OMBRO;
  const T = peito.worldToLocal(alvo.clone()), S = br0.clone().add(v3(i ? -ombro.x : ombro.x, ombro.y, ombro.z)), dir = T.clone().sub(S), longe = dir.length(); dir.normalize();
  let l1 = an0.length() * e; const l2 = PALMA[i].length() * e, cresce = min(ESTICA, max(1, (longe / 0.97 - l2) / l1)); l1 *= cresce;
  an.position.lerp(an0.clone().multiplyScalar(cresce), k); br.position.lerp(S, k);
  const D = min(longe, (l1 + l2) * 0.985), a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(max(0, l1 * l1 - a * a));
  const polo = fora.clone().transformDirection(new THREE.Matrix4().copy(peito.matrixWorld).invert()); polo.addScaledVector(dir, -polo.dot(dir)).normalize();
  const E = dir.clone().multiplyScalar(a).addScaledVector(polo, h), q = new THREE.Quaternion().setFromUnitVectors(an0.clone().normalize(), E.clone().normalize());
  const mao = dir.clone().multiplyScalar(D).sub(E).applyQuaternion(q.clone().invert()).normalize(), q2 = new THREE.Quaternion().setFromUnitVectors(PALMA[i].clone().normalize(), mao);
  br.quaternion.slerp(q, k); an.quaternion.slerp(q2, k);
}

/** Pontos da pele e da roupa (sem os braços) na pose de agora, no mundo. */
export function* pontos(c: Corpo): Generator<THREE.Vector3> {
  const p = v3(), n = v3(), si = new THREE.Vector4(), sw = new THREE.Vector4(); let pele = false;
  const lista: THREE.Mesh[] = [];
  c.raiz.traverseVisible((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry) lista.push(m); });
  for (const m of lista) {
    const g = m.geometry, pos = g.getAttribute('position') as THREE.BufferAttribute, sk = m as THREE.SkinnedMesh, pelo = g.getAttribute('aPelo'), nor = g.getAttribute('normal') as THREE.BufferAttribute;
    if (!pos) continue;
    // o corpo tem uma malha por camada de pelo: basta a primeira
    if (sk.isSkinnedMesh && pelo) { if (pele) continue; pele = true; }
    const salta = max(1, Math.round(pos.count / 2600));
    if (!sk.isSkinnedMesh) {
      let pai: THREE.Object3D | null = m, braco = false; while (pai && pai !== c.raiz) { if (pai === c.osso(4) || pai === c.osso(5)) braco = true; pai = pai.parent; }
      if (braco) continue;
      for (let i = 0; i < pos.count; i += salta) yield p.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      continue;
    }
    const idx = g.getAttribute('skinIndex') as THREE.BufferAttribute, pes = g.getAttribute('skinWeight') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += salta) {
      si.fromBufferAttribute(idx, i); sw.fromBufferAttribute(pes, i);
      let braco = 0; for (let k = 0; k < 4; k++) if ([4, 5, 9, 10].includes(si.getComponent(k))) braco += sw.getComponent(k);
      if (braco > 0.35) continue;
      p.fromBufferAttribute(pos, i);
      if (pelo) p.addScaledVector(n.fromBufferAttribute(nor, i), 0.045 * pelo.getX(i));
      sk.applyBoneTransform(i, p); yield p.applyMatrix4(sk.matrixWorld);
    }
  }
}

export class Abraco {
  private readonly dois: [Lado, Lado];
  private t = 0;
  private fim = Infinity;
  /** Distância de um centro ao outro quando se encostam. */
  readonly perto: number;
  /** Distância em que param para começar. */
  private readonly longe: number;
  private readonly meio: THREE.Vector3;
  acabou = false;
  /** `rumo`: para que lado fica a frente da foto (0 = +z). `seg`: quanto dura o aperto. */
  constructor(a: Corpo, b: Corpo, private readonly o: { meio?: THREE.Vector3; rumo?: number; seg?: number } = {}) {
    const rumo = o.rumo ?? 0, x = v3(cos(rumo), 0, -sin(rumo));
    if (a.raiz.position.dot(x) > b.raiz.position.dot(x)) [a, b] = [b, a];
    const lado = (c: Corpo, l: 1 | -1): Lado => ({ c, l, e: escala(c), de: c.raiz.position.clone(), giro: c.raiz.rotation.y, an: [c.osso(9).position.clone(), c.osso(10).position.clone()], br: [c.osso(4).position.clone(), c.osso(5).position.clone()], alto: 0 });
    this.dois = [lado(a, -1), lado(b, 1)];
    this.meio = o.meio?.clone() ?? a.raiz.position.clone().add(b.raiz.position).multiplyScalar(0.5);
    this.perto = this.mede(); this.longe = this.perto + ANTES * (this.dois[0].e + this.dois[1].e);
    this.seg(o.seg ?? 2);
  }
  /** Já chegaram perto: começa de onde cada um está. */
  comeca(): this { for (const s of this.dois) { s.de.copy(s.c.raiz.position); s.giro = s.c.raiz.rotation.y; } return this; }
  /** Quanto as perninhas andam agora: um passinho para chegar, outro para trás. */
  get passinho(): number { const s = this.t - this.fim; return this.t < CHEGA ? macio(0.1, 0.3, this.t) * (1 - macio(0.6, CHEGA, this.t)) * 0.7 : s > 0 ? (1 - macio(0.3, SOLTA, s)) * 0.4 : 0; }
  get apertado(): boolean { return this.t > CHEGA && this.t < this.fim; }
  /** Muda quanto tempo o aperto ainda dura. */
  seg(s: number): void { this.fim = max(this.t, CHEGA) + s; }
  /** Onde cada um fica parado antes de se abraçar (para andar até lá): x para os lados da foto. */
  lugar(c: Corpo): { x: number; z: number; giro: number } { const s = this.dois.find((q) => q.c === c)!, p = this.ponto(s, this.longe); return { x: p.x, z: p.z, giro: (this.o.rumo ?? 0) - s.l * 0.6 }; }
  private ponto(s: Lado, d: number): THREE.Vector3 {
    // o maior fica mais perto do meio, para a foto ficar no centro
    const [a, b] = this.dois, q = s === a ? b.e / (a.e + b.e) : a.e / (a.e + b.e), r = this.o.rumo ?? 0;
    return v3(cos(r), 0, -sin(r)).multiplyScalar(s.l * d * (0.5 + (0.5 - q) * -0.35)).add(this.meio);
  }

  /** O tronco e a cabeça de cada um no abraço. `k` 0 a 1. */
  private corpo(s: Lado, k: number, outro: Lado): void {
    const { c, l } = s, rumo = this.o.rumo ?? 0, dif = outro.e / s.e; // menor que 1: o outro é mais baixo
    const cai = min(0.3, max(0, 1 - dif) * 0.42), [corpo, peito, cab] = [c.osso(CORPO), c.osso(PEITO), c.osso(CABECA)];
    const Q = new THREE.Quaternion(), alvo = new THREE.Quaternion(), base = new THREE.Quaternion().setFromAxisAngle(Y, rumo);
    // o corpo inclina para o outro; quem é maior se abaixa um pouco
    const mundo = c.raiz.quaternion.clone();
    alvo.copy(mundo).invert().multiply(base).multiply(Q.setFromAxisAngle(Z, l * cai * 0.35)).multiply(base.clone().invert()).multiply(mundo);
    corpo.quaternion.slerp(alvo, k); mundo.multiply(corpo.quaternion);
    alvo.copy(mundo).invert().multiply(base).multiply(Q.setFromAxisAngle(Z, l * (0.02 + cai * 0.6))).multiply(Q.setFromAxisAngle(Y, -l * PEITO_VIRA));
    peito.quaternion.slerp(alvo, k); mundo.multiply(peito.quaternion);
    // o rosto olha para fora, com a bochecha encostada
    alvo.copy(mundo).invert().multiply(base).multiply(Q.setFromAxisAngle(Z, l * (0.15 + cai * 0.5))).multiply(Q.setFromAxisAngle(Y, -l * ROSTO)).multiply(Q.setFromAxisAngle(v3(1, 0, 0), dif > 1.12 ? -0.1 : 0.06));
    cab.quaternion.slerp(alvo, k);
    // a orelha e o pé do lado do amigo se recolhem, para não bater nele
    const dentro = l < 0 ? 0 : 1; c.osso(ORELHA[dentro]).rotation.z += (dentro ? -1 : 1) * 0.3 * k; c.osso(PE[dentro]).position.x += (dentro ? 1 : -1) * 0.1 * k;
  }

  /** Mede a distância certa: vê onde a pele, o pelo, a roupa e o chapéu de um encostam no outro. */
  private mede(): number {
    const [a, b] = this.dois, rumo = this.o.rumo ?? 0, volta = new THREE.Matrix4().makeRotationY(-rumo), passo = 0.05 * (a.e + b.e), grades: Map<number, number>[] = [];
    for (const s of this.dois) {
      const { raiz } = s.c, ossos = [CORPO, PEITO, CABECA, ...ORELHA, ...PE].map((i) => s.c.osso(i)), antes = ossos.map((o) => [o.quaternion.clone(), o.position.clone()] as const), p0 = raiz.position.clone(), q0 = raiz.quaternion.clone();
      raiz.position.set(0, 0, 0); raiz.quaternion.setFromAxisAngle(Y, rumo - s.l * VIRA);
      this.corpo(s, 1, s === a ? b : a); raiz.updateMatrixWorld(true);
      const g = new Map<number, number>(), semPai = raiz.parent ? new THREE.Matrix4().copy(raiz.parent.matrixWorld).invert() : null;
      for (const p of pontos(s.c)) {
        if (semPai) p.applyMatrix4(semPai); p.applyMatrix4(volta);
        const cel = Math.round(p.y / passo) * 1000 + Math.round(p.z / passo), v = p.x * -s.l; if (v > (g.get(cel) ?? -9)) g.set(cel, v);
      }
      grades.push(g); ossos.forEach((o, i) => { o.quaternion.copy(antes[i][0]); o.position.copy(antes[i][1]); }); raiz.position.copy(p0); raiz.quaternion.copy(q0); raiz.updateMatrixWorld(true);
    }
    let d = 0.3 * (a.e + b.e); for (const [cel, v] of grades[0]) { const w = grades[1].get(cel); if (w !== undefined) d = max(d, v + w); }
    return d - 0.024 * (a.e + b.e); // o pelo e as bochechas amassam um tiquinho
  }

  private braco(s: Lado, i: 0 | 1, alvo: THREE.Vector3, fora: THREE.Vector3, k: number): void { levaPalma(s.c, i, s.an[i], s.br[i], alvo, fora, k); }

  /** Ponto na superfície do tronco de alguém: `az` em volta (0 = para a frente da foto, + para a direita) e `y` de 0 (barriga) a 1 (ombro). */
  private casca(s: Lado, az: number, y: number, folga: number): THREE.Vector3 {
    const peito = s.c.osso(PEITO), q = peito.getWorldQuaternion(new THREE.Quaternion()).invert(), az2 = az + (this.o.rumo ?? 0);
    const d = v3(sin(az2), 0, cos(az2)).applyQuaternion(q), alt = -0.12 + y * 0.52, peso = max(0, (s.c as { peso?: number }).peso ?? 0), r = TRONCO.r.clone(); r.x += peso * 0.18; r.z += peso * 0.18;
    d.y = 0; d.normalize(); const anel = Math.sqrt(max(0.05, 1 - (alt / r.y) ** 2)), raio = 1 / Math.hypot(d.x / (r.x * anel), d.z / (r.z * anel));
    return peito.localToWorld(d.multiplyScalar(raio + folga).add(TRONCO.c).setY(TRONCO.c.y + alt));
  }

  /** Depois que os dois corpos se mexeram neste quadro. */
  passo(dt: number): void {
    if (this.acabou) return;
    this.t += dt; const { t } = this, rumo = this.o.rumo ?? 0, sai = t - this.fim;
    const vira = macio(0, 0.42, t) * (1 - macio(0.2, SOLTA, sai)), junta = macio(0.22, CHEGA, t) * (1 - 0.6 * macio(0, 0.46, sai)), abre = macio(0, 0.4, t) * (1 - macio(0.28, SOLTA, sai)), fecha = macio(0.5, CHEGA + 0.08, t) * (1 - macio(0, 0.32, sai));
    // o balancinho leva os dois juntos, como uma peça só
    const bal = sin((t - CHEGA) * 2.3) * 0.035 * macio(CHEGA, CHEGA + 0.6, t) * (1 - macio(-0.35, 0, sai)), aperta = 0.012 * max(0, sin((t - CHEGA) * 4.6)) * fecha;
    const rola = new THREE.Quaternion().setFromAxisAngle(v3(sin(rumo), 0, cos(rumo)), bal), [a, b] = this.dois;
    for (const s of this.dois) {
      const { raiz } = s.c, alvo = this.ponto(s, this.perto + (this.longe - this.perto) * (1 - junta)), giro = rumo - s.l * VIRA;
      if (vira < 1 && t < CHEGA) alvo.lerpVectors(s.de, alvo, macio(0, 0.42, t));
      raiz.position.set(alvo.x, s.de.y, alvo.z).sub(this.meio).applyQuaternion(rola).add(this.meio);
      const de = t < CHEGA ? s.giro : rumo - s.l * 0.3, g = de + Math.atan2(sin(giro - de), cos(giro - de)) * vira; // no fim cada um já sai virado para a frente
      raiz.quaternion.setFromAxisAngle(Y, g).premultiply(rola);
      s.c.olhar.multiplyScalar(1 - vira);
      if (t < CHEGA) this.olhos(s.c, t > 0.4);
      this.corpo(s, vira, s === a ? b : a);
      raiz.updateMatrixWorld(true);
    }
    // quem é maior abraça por cima dos ombros; o outro, pela cintura
    const alto = a.e >= b.e ? a : b;
    for (const s of this.dois) {
      const outro = s === a ? b : a, cima = s === alto, x = -s.l; // x: para que lado fica o outro
      for (const i of [0, 1] as const) {
        s.c.osso(AN[i]).position.copy(s.an[i]); s.c.osso(BR[i]).position.copy(s.br[i]);
        // de que lado da foto fica este braço: o da frente ou o das costas
        const frente = (i === 0 ? 1 : -1) * x < 0, z = frente ? 1 : -1, R = rumo;
        const mundo = (px: number, py: number, pz: number) => v3(px * cos(R) + pz * sin(R), py, -px * sin(R) + pz * cos(R));
        const ombro = s.c.osso(PEITO).localToWorld(s.br[i].clone().add(v3(i ? -OMBRO.x : OMBRO.x, OMBRO.y, OMBRO.z))), aberto = ombro.clone().add(mundo(x * 0.4 * s.e, (cima ? -0.06 : -0.16) * s.e, z * 0.42 * s.e));
        // vai o mais longe que o braço alcança em volta do outro
        const alcance = (s.an[i].length() * ESTICA * 0.98 + PALMA[i].length()) * s.c.osso(BR[i]).scale.x * s.e; let alvo = aberto;
        const y = cima ? min(1, 0.2 + 0.72 * outro.e / s.e) : max(0.1, 0.42 * outro.e / s.e);
        for (let q = 0.2; q < 1.5; q += 0.1) { alvo = this.casca(outro, frente ? -x * q : PI + x * q, cima ? 0.86 : y, 0.075 - aperta); if (alvo.distanceTo(ombro) <= alcance) break; }
        const fora = mundo(-x * 0.25, cima ? 0.15 : -0.55, z).normalize();
        if (abre > 0) this.braco(s, i, aberto, fora, abre * (1 - fecha));
        if (fecha > 0) this.braco(s, i, alvo, fora, fecha);
      }
      s.c.raiz.updateMatrixWorld(true);
    }
    if (sai >= SOLTA) this.larga();
  }
  private olhos(c: Corpo, sim: boolean): void { const o = c as { fechaOlhos?: boolean; dorme?: boolean }; if ('fechaOlhos' in o) o.fechaOlhos = sim; else if ('dorme' in o) o.dorme = sim; }
  /** Volta tudo ao lugar (também se a criança sair no meio). */
  larga(): void {
    if (this.acabou) return; this.acabou = true;
    for (const s of this.dois) {
      this.olhos(s.c, false); const g = new THREE.Euler().setFromQuaternion(s.c.raiz.quaternion, 'YXZ'); s.c.raiz.rotation.set(0, g.y, 0); s.c.raiz.position.y = s.de.y;
      for (const i of [0, 1] as const) { s.c.osso(AN[i]).position.copy(s.an[i]); s.c.osso(BR[i]).position.copy(s.br[i]); }
    }
  }
}
