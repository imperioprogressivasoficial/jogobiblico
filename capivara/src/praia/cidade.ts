/** O bairro da Praia na cidade: a rua termina no calçadão, depois vem a areia e o mar até o horizonte. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { TINTA as T, calcada } from '../parque/pecas';
import { Mar } from './mar';
import { coqueiro, guardaSol, placaSol, praiaMini, quiosque, toalha } from './pecas';

/** Onde fica o quiosque de coco, contado do meio do bairro [x, z, altura]: tocar nele também leva à praia. */
export const QUIOSQUE: [number, number, number] = [1.95, 0.15, 2.1];
/** Tamanho do mar da cidade perto do da praia. */
const K = 0.52, BEIRA = -6.9;

/** Monta tudo e devolve quem faz o mar andar. */
export function orla(g: THREE.Group, x: number, entrada: [number, number]): (t: number) => void {
  const mar = new Mar(0.72);
  const m = mar.grupo; m.name = 'mar-perto';
  // a terra continua do lado esquerdo: a costa vai abrindo para longe
  mar.u.uLado.value.set((-5.0 + 0.6) / K, 0.075, 0);
  mar.u.uFundo.value = 1.15;
  mar.u.uNivel.value = -0.075; // a areia aqui é reta: a água fica por cima dela
  mar.vaivem = { base: 0, sobe: 1.1, volta: 6.4 };
  m.scale.setScalar(K);
  m.position.set(x, 0.03, BEIRA);
  const praia = new THREE.Shape([[-5.6, 3.95], [17, 3.95], [17, -34], [-8.2, -34], [-7.6, -20], [-6.4, -9], [-5.9, 0.5]].map(([a, b]) => new THREE.Vector2(a / K, -b / K)));
  const areia = new THREE.Mesh(new THREE.ShapeGeometry(praia).rotateX(-Math.PI / 2), mar.materialAreia());
  areia.position.y = -0.02;
  areia.receiveShadow = true;
  m.add(areia);
  // calçadão de pedra portuguesa, com meio-fio
  const pedra = calcada().material as THREE.MeshStandardMaterial;
  const faixa = new THREE.PlaneGeometry(19.6, 0.92).rotateX(-Math.PI / 2);
  const [p, uv] = [faixa.attributes.position, faixa.attributes.uv];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / 0.95, p.getX(i) / 0.95);
  const cal = new THREE.Mesh(faixa, pedra);
  cal.position.set(x + 4.2, 0.06, -3.32);
  cal.receiveShadow = true;
  g.add(m, cal);
  const o = new Obra();
  o.em(x, 0, 0, () => {
    for (const z of [-2.85, -3.79]) o.cor(0xe7dcc6, 0.95, 'pedra').cubo(19.7, 0.09, 0.07, 4.2, 0, z, 0, 0, 0, 0.015);
    // banquinhos e coqueiros no calçadão, sem tapar o mar
    for (const [a, b, h, r] of [[-3.5, -3.95, 2.5, 0.2], [3.4, -4.0, 2.7, 2.9], [5.9, -3.95, 2.4, 0.4], [-3.75, 1.15, 2.3, 0.5], [3.85, 1.2, 2.2, 2.7], [-4.9, -5.2, 2.6, 0.3]]) coqueiro(o, a, b, h, r, 0.2);
    for (const a of [-1.55, 1.55]) { o.cor(0xb67c48, 0.8, 'madeira').cubo(0.8, 0.05, 0.26, a, 0.25, -3.2, 0, 0, 0, 0.015).cor(0xd9d2c4, 0.9, 'pedra').cubo(0.09, 0.25, 0.22, a - 0.28, 0, -3.2, 0, 0, 0, 0.015).cubo(0.09, 0.25, 0.22, a + 0.28, 0, -3.2, 0, 0, 0, 0.015); }
    for (const [a, b, c1, c2, r] of [[-2.5, -5.35, T.turquesa, T.creme, 0.6], [1.75, -5.6, T.mostarda, T.creme, 0.2], [4.6, -5.3, T.coral, T.creme, 1.1]]) { guardaSol(o, a, b, 0.42, 0.12, c1, c2, 0.02, r); toalha(o, a + 0.35, b + 0.42, r, 0.4, c1, c2, 0.03); }
    quiosque(o, QUIOSQUE[0], QUIOSQUE[1], 0.62, -0.14);
    o.cor(0xe2c591, 1, 'pedra').tubo(1.2, 1.27, 0.03, QUIOSQUE[0], 0, QUIOSQUE[1] + 0.1, 0, 0, 0, 36);
    placaSol(o, -0.95, -1.02, 0.5, 0.2);
  });
  const mini = praiaMini();
  mini.position.set(entrada[0], 0, entrada[1]);
  g.add(o.fecha(), mini);
  let antes = 0;
  return (t) => { const dt = Math.min(0.1, Math.max(0, t - antes)); antes = t; mar.passo(dt); };
}
