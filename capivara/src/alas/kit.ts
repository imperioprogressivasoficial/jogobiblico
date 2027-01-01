/** Peças simples para montar as alas: caixa redonda, cilindro, bola, e o jeito de cada coisa responder ao toque. */
import * as THREE from 'three';
import { sombreia, type Lugar } from '../cenarios';
import { CaixaRedonda } from '../leve/caixa';
import { suave, type Mexe, type Palco } from '../mexe';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sorte = (a: number) => (Math.random() - 0.5) * a;
export { suave };
const tintas = new Map<string, THREE.MeshStandardMaterial>();
/** Uma tinta por cor: as peças paradas da mesma cor viram um desenho só. */
export function tinta(cor: number, aspero = 0.65, tipo: 'liso' | 'madeira' | 'tecido' | '' = ''): THREE.MeshStandardMaterial {
  const k = `${cor}|${aspero}|${tipo}`; let m = tintas.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: cor, roughness: aspero }); if (tipo) sombreia(m, tipo); tintas.set(k, m); }
  return m;
}
const som = <T extends THREE.Object3D>(o: T): T => { o.traverse((q) => { q.castShadow = q.receiveShadow = true; }); return o; };
type M = THREE.Material | number;
const de = (m: M) => (typeof m === 'number' ? tinta(m) : m);
export const em = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0): T => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const caixa = (l: number, a: number, p: number, m: M, r = 0.04) => som(new THREE.Mesh(new CaixaRedonda(l, a, p, 3, Math.min(r, l / 2.01, a / 2.01, p / 2.01)), de(m)));
export const tubo = (cima: number, baixo: number, a: number, m: M, n = 28, aberto = false) => som(new THREE.Mesh(new THREE.CylinderGeometry(cima, baixo, a, n, 1, aberto), de(m)));
export const bola = (r: number, m: M, x = 1, y = 1, z = 1, n = 22) => { const b = som(new THREE.Mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), de(m))); b.scale.set(x, y, z); return b; };
export const aro = (r: number, g: number, m: M, n = 36, arco = Math.PI * 2) => som(new THREE.Mesh(new THREE.TorusGeometry(r, g, 10, n, arco), de(m)));
export const grupo = (...l: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...l); return g; };
/** Um tubinho que passa pelos pontos (corda, arame, mangueira). */
export const fio = (l: THREE.Vector3[], g: number, m: M, n = 24) => som(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), n, g, 8), de(m)));

/** O que uma ala recebe para se montar. */
export interface Kit {
  mexe: Mexe; p: Palco; lugar: Lugar;
  /** Onde tudo desta ala mora (já no lugar certo do cômodo). */ g: THREE.Group;
  /** O que não se mexe: no fim vira uma peça só por cor. */ parado: THREE.Group;
  /** Põe uma coisa que responde ao toque. */ coisa<T extends THREE.Object3D>(o: T, acao: (o: T) => unknown): T;
  /** Faz algo a cada quadro enquanto a ala está à vista. */ sempre(f: (t: number, dt: number) => void): void;
  /** Uma notinha de calimba, em semitons. */ nota(semi: number, vol?: number): void;
  /** O ponto no mundo de algo desta ala. */ onde(x: number, y: number, z: number): THREE.Vector3;
}
