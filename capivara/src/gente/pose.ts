/** A pose da gente da história: uma lista de números que se mistura à vontade, e quem a leva para os ossos. */
import * as THREE from 'three';

/** Onde cada coisa fica na lista. `COISA`: altura da bolinha e giro da chave; `ESCUDO`: 0 no braço, de 0 a 1 é a viagem dele; `FOGO`: força dos foguetinhos. Os braços usam x para fora do corpo, então o esquerdo e o direito têm os mesmos números. */
export const QUA = 0, TRO = 6, CAB = 9, ALTO = 12, OMBRO = 13, SOLTO = 14, RODA = 15, PE = [44, 49], ROSTO = 54, OLHO = 67, COISA = 69, ESCUDO = 71, FOGO = 72, TOTAL = 73;
export const BRA = [16, 30];
/** No braço: para onde vão o braço, o antebraço e a palma; depois punho (para a palma), punho de lado, três dedos, indicador e polegar. */
export const U = 0, F = 3, N = 6, PUNHO = 9, LADO = 10, DEDOS = 11, IND = 12, POL = 13;
/** No rosto. `SOB`: altura e giro da sobrancelha esquerda e da direita. */
export const ABRE = ROSTO, SORRI = ROSTO + 1, LARGO = ROSTO + 2, TORTO = ROSTO + 3, PISCA = ROSTO + 4, RISO = ROSTO + 6, TRISTE = ROSTO + 7, SOB = ROSTO + 8, CORA = ROSTO + 12;
export type Pose = Float32Array;
/** Esquerdo é 0 e direito é 1. */
export type Lado = 0 | 1;
const { sin, cos, min, max, sqrt, PI } = Math;
export const macio = (a: number, b: number, x: number): number => { const q = min(1, max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
/** Sobe de 0 a 1 em `entra`, fica, e desce no fim. */
export const janela = (t: number, a: number, b: number, entra = 0.25, sai = entra): number => macio(a, a + entra, t) * (1 - macio(b - sai, b, t));

/** As medidas do corpo, as mesmas de ferramentas/gente.py (lado esquerdo). */
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const OM = v(0.215, 0.945, -0.005), CO = v(0.362, 0.768, -0.015), PU = v(0.464, 0.586, 0.03);
const QU = v(0.112, 0.56, 0), JO = v(0.128, 0.335, 0.012), TO = v(0.138, 0.125, -0.012);
const L1 = CO.distanceTo(OM), L2 = PU.distanceTo(CO), P1 = JO.distanceTo(QU), P2 = TO.distanceTo(JO);
const BR = PU.clone().sub(CO).normalize(), AXO = v(0, 0, 1).addScaledVector(BR, -BR.z).normalize(), COSTA = AXO.clone().cross(BR);
const espelha = (a: THREE.Vector3, eixo = false) => (eixo ? v(a.x, -a.y, -a.z) : v(-a.x, a.y, a.z));
const par = (a: THREE.Vector3, eixo = false): [THREE.Vector3, THREE.Vector3] => [a, espelha(a, eixo)];
const R1 = par(CO.clone().sub(OM).normalize()), R2 = par(BR), PALMA = par(COSTA.clone().negate());
const FECHA = par(AXO.clone().negate(), true), TOMBA = par(COSTA.clone(), true), OPOE = par(AXO.clone().multiplyScalar(-0.6).addScaledVector(BR, 0.8).normalize(), true);
const C1 = par(JO.clone().sub(QU).normalize()), C2 = par(TO.clone().sub(JO).normalize()), ANCA = par(QU), TORNO = par(TO);

const a = v(), b = v(), c = v(), d = v(), q = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qq = new THREE.Quaternion(), qi = new THREE.Quaternion(), eu = new THREE.Euler();
export function braco(p: Pose, l: Lado, u: readonly number[], f: readonly number[], n?: readonly number[]): void { const o = BRA[l]; p.set(u, o + U); p.set(f, o + F); if (n) p.set(n, o + N); }
export function mao(p: Pose, l: Lado, dedos: number, ind = dedos, pol = 0.2, punho = 0, lado = 0): void { p.set([punho, lado, dedos, ind, pol], BRA[l] + PUNHO); }
/** Leva o punho até um ponto (nas medidas do corpo parado, x para fora), com o cotovelo para o lado de `cot`. */
export function alcanca(p: Pose, l: Lado, x: number, y: number, z: number, cot: readonly [number, number, number] = [1, -0.7, -0.35], n?: readonly number[]): void {
  a.set(x, y, z).sub(OM); let D = a.length(); a.normalize(); D = min(D, (L1 + L2) * 0.995);
  const k = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = sqrt(max(0, L1 * L1 - k * k)); b.set(...cot); b.addScaledVector(a, -b.dot(a)).normalize();
  c.copy(a).multiplyScalar(k).addScaledVector(b, h); d.copy(a).multiplyScalar(D).sub(c).normalize(); c.normalize();
  braco(p, l, [c.x, c.y, c.z], [d.x, d.y, d.z], n);
}
/** O pé: para a frente, para cima e a ponta para baixo (+) ou para cima (-), rodando na ponta ou no calcanhar, sem entrar no chão. */
export function pe(p: Pose, l: Lado, dz: number, sobe: number, ponta = 0, dx = 0, abre = 0): void {
  const s = sin(ponta), k = cos(ponta), piv = ponta > 0 ? -0.19 : 0.12;
  p[PE[l]] = dx; p[PE[l] + 1] = sobe + 0.125 * k - piv * s - 0.125; p[PE[l] + 2] = dz + 0.125 * s + piv * k - piv; p[PE[l] + 3] = ponta; p[PE[l] + 4] = abre;
}
export const mistura = (p: Pose, outra: Pose, k: number): void => { if (k > 0) for (let i = 0; i < TOTAL; i++) p[i] += (outra[i] - p[i]) * k; };

export type Ossos = Record<string, THREE.Object3D>;
/** Onde cada osso mora parado. */
export const guarda = (o: Ossos): Record<string, THREE.Vector3> => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, x.position.clone()]));
const S = ['E', 'D'];
export function aplica(o: Ossos, casa: Record<string, THREE.Vector3>, p: Pose): void {
  const roda = (n: string, x: number, y: number, z: number, ordem: THREE.EulerOrder = 'YXZ') => o[n].quaternion.setFromEuler(eu.set(x, y, z, ordem));
  const Q = o.quadril; Q.position.copy(casa.quadril); Q.position.x += p[QUA]; Q.position.y += p[QUA + 1] + p[ALTO]; Q.position.z += p[QUA + 2]; roda('quadril', p[QUA + 3], p[QUA + 4], p[QUA + 5]);
  roda('coluna', p[TRO] * 0.45, p[TRO + 1] * 0.45, p[TRO + 2] * 0.45); roda('peito', p[TRO] * 0.55, p[TRO + 1] * 0.55, p[TRO + 2] * 0.55);
  roda('pescoco', p[CAB] * 0.3, p[CAB + 1] * 0.3, p[CAB + 2] * 0.3); roda('cabeca', p[CAB] * 0.7, p[CAB + 1] * 0.7, p[CAB + 2] * 0.7); o.pescoco.position.copy(casa.pescoco); o.pescoco.position.y -= p[OMBRO] * 0.35;
  for (const i of [0, 1] as const) {
    const s = S[i], e = i ? -1 : 1, B = BRA[i], br = o['braco' + s], an = o['ante' + s], m = o['mao' + s];
    br.position.copy(casa['braco' + s]); br.position.y += p[OMBRO];
    a.set(p[B] * e, p[B + 1], p[B + 2]).normalize(); q1.setFromUnitVectors(R1[i], a); br.quaternion.copy(q1);
    b.set(p[B + F] * e, p[B + F + 1], p[B + F + 2]).normalize(); c.copy(b).applyQuaternion(qi.copy(q1).invert()); q2.setFromUnitVectors(R2[i], c);
    // a palma vira em volta do antebraço, metade nele e metade no punho
    qq.copy(q1).multiply(q2); d.copy(PALMA[i]).applyQuaternion(qq); c.set(p[B + N] * e, p[B + N + 1], p[B + N + 2]); c.addScaledVector(b, -c.dot(b)); const forte = macio(0.05, 0.35, c.length());
    let g = 0; if (forte) { c.normalize(); g = Math.atan2(a.copy(d).cross(c).dot(b), d.dot(c)) * forte; }
    an.quaternion.copy(q2).multiply(q.setFromAxisAngle(R2[i], g * 0.45));
    m.quaternion.setFromAxisAngle(R2[i], g * 0.55).multiply(q.setFromAxisAngle(FECHA[i], p[B + PUNHO])).multiply(q.setFromAxisAngle(TOMBA[i], p[B + LADO]));
    o['dedos' + s].quaternion.setFromAxisAngle(FECHA[i], p[B + DEDOS]); o['ind' + s].quaternion.setFromAxisAngle(FECHA[i], p[B + IND]); o['pol' + s].quaternion.setFromAxisAngle(OPOE[i], p[B + POL]);
    // perna: o pé manda, o joelho dobra para a frente. Solto (voando ou pendurado), o pé segue o quadril
    const P = PE[i], co = o['coxa' + s], ca = o['canela' + s], pp = o['pe' + s], solto = p[SOLTO];
    a.copy(TORNO[i]); a.x += p[P] * e; a.y += p[P + 1]; a.z += p[P + 2]; b.copy(a).sub(casa.quadril); a.y += p[ALTO]; a.sub(Q.position).applyQuaternion(qi.copy(Q.quaternion).invert()).lerp(b, solto);
    a.sub(d.copy(ANCA[i]).sub(casa.quadril)); let D = a.length(); a.normalize(); D = min(D, (P1 + P2) * 0.9985);
    const k = (P1 * P1 - P2 * P2 + D * D) / (2 * D), h = sqrt(max(0, P1 * P1 - k * k)); b.set(e * 0.1, 0.25, 1); b.addScaledVector(a, -a.dot(b)).normalize();
    c.copy(a).multiplyScalar(k).addScaledVector(b, h); d.copy(a).multiplyScalar(D).sub(c).normalize(); c.normalize(); q1.setFromUnitVectors(C1[i], c); co.quaternion.copy(q1);
    d.applyQuaternion(q.copy(q1).invert()); q2.setFromUnitVectors(C2[i], d); ca.quaternion.copy(q2);
    q.setFromEuler(eu.set(p[P + 3], p[P + 4] * e, 0, 'YXZ')); qq.copy(qi).slerp(q2.identity(), solto).multiply(q); pp.quaternion.copy(ca.quaternion).invert().multiply(q1.invert()).multiply(qq);
  }
  for (const i of [0, 1] as const) { const n = 'sobra' + S[i], x = o[n]; if (!x) continue; x.position.copy(casa[n]); x.position.y += p[SOB + i * 2]; x.position.z -= max(0, p[SOB + i * 2]) * 0.3; x.rotation.z = p[SOB + i * 2 + 1] * (i ? -1 : 1); }
}
export const volta = (x: number): number => x - Math.floor(x);
export const onda = (x: number): number => sin(x * 2 * PI);
/** Uma mola: corre até o alvo com peso, passa um tiquinho e assenta. */
export class Mola {
  x = 0; v = 0;
  passo(alvo: number, dt: number, f: number, amortece = 0.6): number { const n = max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((alvo - this.x) * f * f - 2 * amortece * f * this.v) * h; this.x += this.v * h; } return this.x; }
}
