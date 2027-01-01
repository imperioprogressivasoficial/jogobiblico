/** A cidade: prédios, casa da capivara, veículos e o lado de dentro da igreja, da escola e do mercado. */
import * as THREE from 'three';
import { chaoLargo } from './leve/chao';
import { chao as ocupa } from './ocupa';
import { CaixaRedonda as RoundedBoxGeometry } from './leve/caixa';
import { atelieFora, varal } from './atelie-lugar';
import { lojaFora } from './loja-fora';
import { azulejo, desenho, janela, listras, modelo, sala, tacos, type Cenario } from './cenarios';
import { terreno, tomJanela, tomPorta } from './casinha/fora';
import { PAREDES, TELHADOS, type Casa } from './dados';
import { academiaMini } from './academia/pecas';
import { Obra, economia, solta3D } from './festas/obra';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { parquinhoMini } from './parque/pecas';
import { shoppingFora, verdeDoShopping } from './shopping/fachada';
import { junta, juntaMato } from './povo/junta';
import { cadeadao, carrosFora, cinemaFora, hospitalFora, verdeDaAvenida } from './avenida/fachadas';
import { aeroportoFora, fogueteFora, pistaFora, verdeDaViagem } from './viagem/fora';
import { maquinaFora } from './tempo/maquina';
import { QUIOSQUE, orla } from './praia/cidade';
import { carroNovo, ehDaLoja } from './carros/modelos';
import { casaInteira } from './lar/quintal';
import { vive } from './lar/fora';

const mat = (color: number | string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
const CREME = mat(0xfff6e6), MADEIRA = mat(0x9a5c2e), ESCURA = mat(0x6b3f22), VIDRO = mat(0x8fd4f2, 0.25), OURO = mat(0xf2b632, 0.4), PEDRA = mat(0xc9bfb2), PRETO = mat(0x2b2b33, 0.7);

function sombra<T extends THREE.Object3D>(o: T): T {
  o.traverse((m) => { if (m instanceof THREE.Mesh) m.castShadow = m.receiveShadow = true; });
  return o;
}
function caixa(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, r = 0.04): THREE.Mesh {
  const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m);
  b.position.set(x, y + h / 2, z);
  g.add(b);
  return b;
}
function tubo(g: THREE.Object3D, r1: number, r2: number, h: number, x: number, y: number, z: number, m: THREE.Material, lados = 28): THREE.Mesh {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, lados), m);
  b.position.set(x, y + h / 2, z);
  g.add(b);
  return b;
}
/** Telhado de duas águas, com a ponta virada para a frente. */
function telhado(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material): void {
  const f = new THREE.Shape();
  f.moveTo(-w / 2, 0); f.lineTo(w / 2, 0); f.lineTo(0, h); f.closePath();
  const t = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: d, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), m);
  t.position.set(x, y + 0.04, z - d / 2);
  g.add(t);
}
function arco(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath();
  return s;
}
function porta(g: THREE.Object3D, w: number, h: number, x: number, z: number, cor: THREE.Material, y = 0): void {
  const b = new THREE.Mesh(new THREE.ExtrudeGeometry(arco(w + 0.12, h + 0.06), { depth: 0.05, bevelEnabled: false }), CREME);
  b.position.set(x, y, z);
  const p = new THREE.Mesh(new THREE.ExtrudeGeometry(arco(w, h), { depth: 0.07, bevelEnabled: false }), cor);
  p.position.set(x, y, z + 0.01);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), OURO);
  m.position.set(x + w * 0.3, y + h * 0.45, z + 0.1);
  g.add(b, p, m);
}
/** Cor das molduras das janelas; muda só enquanto a casa dela é montada. */
let MOLDURA: THREE.Material = CREME;
/** De noite as luzes das casas se acendem (0 a 1). */
export function acendeCasas(k: number): void { VIDRO.emissiveIntensity = k * 1.15; LAMPADA.emissiveIntensity = 0.1 + k * 1.3; POCA.opacity = k * 0.62; POCA.visible = k > 0.01; }
const LAMPADA = mat(0xfff0c4, 0.4), POCA = new THREE.MeshBasicMaterial({ color: 0xffb552, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
LAMPADA.name = 'vidrocasa'; LAMPADA.emissive.set(0xffc65c); POCA.name = 'vidrocasa'; POCA.visible = false;
/** Postes nas esquinas e, de noite, as poças de luz: embaixo deles e na porta de cada prédio. */
function iluminacao(): THREE.Group {
  const g = new THREE.Group(), o = new Obra(), lamp: THREE.BufferGeometry[] = [], poca: [number, number, number][] = [];
  g.name = 'postes';
  for (const b of BAIRROS) for (const [dx, z] of [[0.62, -0.98], [-0.62, 1.02]]) {
    const x = b.x + dx, l = Math.sign(dx);
    ocupa.fixo('vila', x, z, 0.08);
    o.cor(0x3d5a50, 0.55).tubo(0.045, 0.075, 0.1, x, 0, z).tubo(0.02, 0.028, 1.12, x, 0.08, z).fio([[x, 1.18, z], [x - 0.02 * l, 1.29, z], [x - 0.13 * l, 1.32, z], [x - 0.18 * l, 1.27, z]], 0.017, 14).tubo(0.025, 0.085, 0.06, x - 0.18 * l, 1.2, z);
    lamp.push(new THREE.SphereGeometry(0.062, 14, 10).translate(x - 0.18 * l, 1.18, z)); poca.push([x - 0.2 * l, z + 0.1, 1.15]);
  }
  for (const [p, dz, r] of [['casa', 1.15, 1.2], ['mercado', 1.1, 1.35], ['igreja', 1.15, 1.1], ['escola', 1.1, 1.3], ['atelie', 1.05, 1.1], ['roupas', 1.05, 1.1], ['shopping', 1.7, 2.2]] as [Predio, number, number][]) poca.push([PREDIOS[p][0], PREDIOS[p][1] + dz, r]);
  const luz = new THREE.Mesh(mergeGeometries(lamp), LAMPADA), q = new THREE.Object3D();
  POCA.map = desenho(128, 128, 1, 1, (c) => { const d = c.createRadialGradient(64, 64, 2, 64, 64, 63); d.addColorStop(0, '#fff'); d.addColorStop(0.35, '#8a8a8a'); d.addColorStop(0.7, '#262626'); d.addColorStop(1, '#000'); c.fillStyle = d; c.fillRect(0, 0, 128, 128); });
  const chao = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), POCA, poca.length);
  poca.forEach(([x, z, r], i) => { q.position.set(x, 0.045, z); q.scale.set(r, 1, r * 0.8); q.updateMatrix(); chao.setMatrixAt(i, q.matrix); });
  chao.frustumCulled = false; chao.renderOrder = 1;
  g.add(o.fecha(), luz, chao);
  return g;
}
VIDRO.name = 'vidrocasa'; VIDRO.emissive.set(0xffae3d); VIDRO.emissiveIntensity = 0;
function vidro(g: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, flor = false): void {
  caixa(g, w + 0.1, h + 0.1, 0.06, x, y - 0.05, z, MOLDURA, 0.02);
  caixa(g, w, h, 0.05, x, y, z + 0.025, VIDRO, 0.015);
  caixa(g, 0.035, h, 0.05, x, y, z + 0.04, MOLDURA, 0.01);
  caixa(g, w, 0.035, 0.05, x, y + h / 2 - 0.018, z + 0.04, MOLDURA, 0.01);
  if (!flor) return;
  caixa(g, w + 0.12, 0.1, 0.14, x, y - 0.15, z + 0.08, MADEIRA, 0.03);
  [0xff5d8f, 0xffd23f, 0xff5d8f].forEach((c, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat(c)); f.position.set(x + (i - 1) * w * 0.36, y - 0.02, z + 0.1); g.add(f); });
}
function cruz(g: THREE.Object3D, h: number, x: number, y: number, z: number, m: THREE.Material): void {
  const e = h * 0.17;
  caixa(g, e, h, e, x, y, z, m, e * 0.25);
  caixa(g, h * 0.66, e, e, x, y + h * 0.56, z, m, e * 0.25);
}
export function placa(g: THREE.Object3D, t: string, w: number, h: number, x: number, y: number, z: number, fundo: string, letra = '#fff'): void {
  caixa(g, w + 0.06, h + 0.06, 0.07, x, y - 0.03, z, CREME, 0.03);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.8, map: desenho(512, Math.round((512 * h) / w), 1, 1, (c) => {
    const [W, H] = [c.canvas.width, c.canvas.height];
    c.fillStyle = fundo; c.fillRect(0, 0, W, H);
    c.fillStyle = letra; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `${Math.min(H * 0.8, (W * 1.65) / t.length)}px "Lilita One"`;
    c.fillText(t, W / 2, H * 0.54);
  }) }));
  p.position.set(x, y + h / 2, z + 0.042);
  g.add(p);
}

/* ---------- a casa dela ---------- */
export function casa(c: Casa): THREE.Group {
  const g = new THREE.Group();
  const tp = tomPorta(c), pt = tp && mat(tp, 0.75);
  MOLDURA = tomJanela(c) ? mat(tomJanela(c)!) : CREME;
  const p = mat(PAREDES.find((x) => x.id === c.parede)?.tom ?? PAREDES[0].tom);
  const t = mat(TELHADOS.find((x) => x.id === c.telhado)?.tom ?? TELHADOS[0].tom, 0.75);
  if (c.modelo === 'sobrado') {
    caixa(g, 1.7, 2.05, 1.4, 0, 0, 0, p);
    caixa(g, 1.8, 0.1, 1.5, 0, 1.02, 0, CREME, 0.03);
    telhado(g, 2.0, 0.75, 1.65, 0, 2.05, 0, t);
    porta(g, 0.42, 0.78, -0.38, 0.7, pt || t);
    vidro(g, 0.44, 0.44, 0.38, 0.38, 0.7, true);
    vidro(g, 0.4, 0.44, -0.4, 1.35, 0.7); vidro(g, 0.4, 0.44, 0.4, 1.35, 0.7);
    caixa(g, 1.4, 0.07, 0.34, 0, 1.12, 0.86, CREME, 0.02);
    caixa(g, 1.4, 0.05, 0.05, 0, 1.36, 1.0, CREME, 0.02);
    for (let i = 0; i < 8; i++) caixa(g, 0.04, 0.2, 0.04, -0.66 + i * 0.1886, 1.17, 1.0, CREME, 0.01);
  } else if (c.modelo === 'castelo') {
    caixa(g, 1.35, 1.3, 1.2, 0, 0, 0, p);
    for (let i = 0; i < 4; i++) caixa(g, 0.2, 0.18, 1.2, -0.45 + i * 0.3, 1.28, 0, p, 0.03);
    for (const l of [-1, 1]) {
      tubo(g, 0.36, 0.39, 1.85, 0.82 * l, 0, 0.28, p);
      tubo(g, 0.41, 0.41, 0.1, 0.82 * l, 1.8, 0.28, CREME);
      tubo(g, 0.001, 0.47, 0.78, 0.82 * l, 1.89, 0.28, t);
      tubo(g, 0.012, 0.012, 0.3, 0.82 * l, 2.63, 0.28, OURO, 8);
      caixa(g, 0.2, 0.12, 0.02, 0.82 * l + 0.11, 2.79, 0.28, t, 0.005);
      vidro(g, 0.17, 0.3, 0.82 * l, 1.12, 0.63);
    }
    porta(g, 0.52, 0.86, 0, 0.6, pt || MADEIRA);
    vidro(g, 0.3, 0.24, 0, 1.0, 0.6);
  } else if (c.modelo === 'cogumelo') {
    tubo(g, 0.74, 0.86, 1.15, 0, 0, 0, p, 40);
    const topo = new THREE.Mesh(new THREE.SphereGeometry(1.22, 44, 22, 0, 6.3, 0, Math.PI / 2), t);
    topo.scale.y = 0.86; topo.position.y = 1.08;
    const baixo = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 0.74, 0.13, 44), CREME);
    baixo.position.y = 1.03;
    g.add(topo, baixo);
    for (const [a, b, r] of [[0.25, 0.75, 0.2], [-0.75, 0.55, 0.15], [1.05, 0.45, 0.15], [-0.2, 1.25, 0.15], [-1.5, 0.75, 0.18], [2.2, 0.7, 0.18], [0.85, 1.05, 0.12]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), CREME);
      const n = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b));
      s.position.set(n.x * 1.21, 1.08 + n.y * 1.04, n.z * 1.21); s.scale.z = 0.25; s.lookAt(s.position.clone().add(n)); g.add(s);
    }
    porta(g, 0.44, 0.76, 0, 0.8, pt || MADEIRA);
    for (const l of [-1, 1]) { const o = new THREE.Group(); vidro(o, 0.26, 0.28, 0, 0.45, 0.8); o.rotation.y = 0.72 * l; g.add(o); }
  } else {
    caixa(g, 2.0, 1.15, 1.45, 0, 0, 0, p);
    telhado(g, 2.4, 0.95, 1.7, 0, 1.13, 0, t);
    caixa(g, 0.26, 0.8, 0.26, 0.62, 1.35, -0.25, PEDRA, 0.03);
    porta(g, 0.46, 0.8, 0, 0.73, pt || t);
    vidro(g, 0.38, 0.4, -0.62, 0.42, 0.73, true); vidro(g, 0.38, 0.4, 0.62, 0.42, 0.73, true);
    const o = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 24), VIDRO); o.rotation.x = Math.PI / 2; o.position.set(0, 1.5, 0.92); g.add(o);
  }
  caixa(g, 0.62, 0.07, 0.36, c.modelo === 'sobrado' ? -0.38 : 0, 0, 0.92, PEDRA, 0.03);
  MOLDURA = CREME;
  return junta(sombra(g));
}

/* ---------- os outros prédios ---------- */
export function igrejaFora(): THREE.Group {
  const g = new THREE.Group();
  const branco = mat(0xfdf3e3), azul = mat(0x4a6fc4, 0.75);
  caixa(g, 1.7, 1.35, 1.9, 0, 0, -0.35, branco);
  telhado(g, 2.0, 0.95, 2.05, 0, 1.33, -0.35, azul);
  caixa(g, 0.82, 2.35, 0.72, 0, 0, 0.62, branco);
  caixa(g, 0.94, 0.1, 0.84, 0, 2.3, 0.62, OURO, 0.03);
  const cone = tubo(g, 0.001, 0.68, 0.95, 0, 2.39, 0.62, azul, 4); cone.rotation.y = Math.PI / 4;
  cruz(g, 0.55, 0, 3.26, 0.62, OURO);
  porta(g, 0.5, 0.92, 0, 0.98, MADEIRA);
  const r = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshStandardMaterial({ map: vitral(128), roughness: 0.4 })); r.position.set(0, 1.32, 0.99); g.add(r);
  const sino = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.26], [0.06, 0.25], [0.1, 0.14], [0.17, 0.02], [0.17, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 24), OURO);
  caixa(g, 0.44, 0.48, 0.03, 0, 1.7, 0.97, ESCURA, 0.02); sino.position.set(0, 1.78, 1.02); g.add(sino);
  for (const l of [-1, 1]) { const v = new THREE.Mesh(new THREE.ShapeGeometry(arco(0.26, 0.6)), new THREE.MeshStandardMaterial({ color: 0x67b7e8, roughness: 0.3 })); v.position.set(0.63 * l, 0.42, 0.61); g.add(v); }
  return junta(sombra(g));
}
export function escolaFora(): THREE.Group {
  const g = new THREE.Group();
  const p = mat(0xf08a4b), t = mat(0x2f8f86, 0.75), az = mat(0x2f6fc0);
  caixa(g, 2.35, 1.35, 1.3, 0, 0, 0, p);
  caixa(g, 2.5, 0.16, 1.45, 0, 1.32, 0, t, 0.05);
  caixa(g, 0.95, 1.85, 0.3, 0, 0, 0.62, CREME);
  telhado(g, 1.2, 0.5, 0.45, 0, 1.83, 0.62, t);
  porta(g, 0.5, 0.76, 0, 0.77, az);
  placa(g, 'ESCOLA', 0.84, 0.25, 0, 0.96, 0.77, '#2f6fc0');
  const rel = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 32), CREME); rel.rotation.x = Math.PI / 2; rel.position.set(0, 1.56, 0.79); g.add(rel);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 10, 32), az); aro.position.set(0, 1.56, 0.81); g.add(aro);
  caixa(g, 0.028, 0.14, 0.02, 0, 1.56, 0.82, PRETO, 0.005); caixa(g, 0.1, 0.028, 0.02, 0.045, 1.545, 0.82, PRETO, 0.005);
  for (const x of [-0.93, -0.62, 0.62, 0.93]) vidro(g, 0.22, 0.42, x, 0.5, 0.65);
  return junta(sombra(g));
}
export function mercadoFora(): THREE.Group {
  const g = new THREE.Group();
  caixa(g, 2.2, 1.5, 1.4, 0, 0, 0, mat(0x57b36a));
  caixa(g, 2.32, 0.14, 1.52, 0, 1.46, 0, CREME, 0.04);
  caixa(g, 1.95, 0.8, 0.05, 0, 0.08, 0.7, VIDRO, 0.03);
  for (const x of [-0.98, -0.32, 0.32, 0.98]) caixa(g, 0.07, 0.86, 0.08, x, 0.05, 0.71, CREME, 0.02);
  const lona = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.07, 0.62, 3, 0.03), new THREE.MeshStandardMaterial({ map: desenho(256, 8, 4, 1, (c) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, 256, 8); c.fillStyle = '#e5453c'; c.fillRect(0, 0, 128, 8); }), roughness: 0.9 }));
  lona.position.set(0, 0.98, 0.92); lona.rotation.x = 0.42; g.add(lona);
  placa(g, 'MERCADO', 1.5, 0.32, 0, 1.13, 0.71, '#e5453c');
  g.add(modelo('displayfruit', 0.5, -0.78, 0, 1.12), modelo('shoppingcart', 0.55, 0.85, 0, 1.15, 0.5));
  for (const [x, z] of [[-0.62, 1.45], [-0.45, 1.3]]) g.add(modelo('c_laranja', 0.16, x, 0, z));
  return junta(sombra(g));
}

/* ---------- veículos (de frente para +z) ---------- */
export interface Veiculo { obj: THREE.Object3D; assento: number; atras: number; rodas: THREE.Object3D[]; raioRoda: number }
export function veiculo(id: string): Veiculo {
  if (ehDaLoja(id)) return carroNovo(id);
  const g = new THREE.Group();
  const rodas: THREE.Object3D[] = [];
  const roda = (z: number, r: number, larg: number, aro: THREE.Material) => {
    const o = new THREE.Group(); o.position.set(0, r, z);
    const p = new THREE.Mesh(new THREE.TorusGeometry(r - larg / 2, larg / 2, 12, 32), PRETO); p.rotation.y = Math.PI / 2; o.add(p);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, (r - larg / 2) * 2, 6), aro); b.rotation.x = (i * Math.PI) / 4; o.add(b); }
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, larg * 1.3, 14), aro); c.rotation.z = Math.PI / 2; o.add(c);
    g.add(o); rodas.push(o);
  };
  const cano = (a: [number, number, number], b: [number, number, number], r: number, m: THREE.Material) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, A.distanceTo(B), 6, 12), m);
    c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); g.add(c);
  };
  if (id === 'bicicleta') {
    const q = mat(0x2bb3c0, 0.4), aro = mat(0xe9eef2, 0.4);
    roda(0.42, 0.24, 0.05, aro); roda(-0.42, 0.24, 0.05, aro);
    cano([0, 0.24, -0.42], [0, 0.24, -0.04], 0.022, q); cano([0, 0.24, -0.04], [0, 0.5, 0.3], 0.026, q); cano([0, 0.24, -0.04], [0, 0.52, -0.16], 0.026, q);
    cano([0, 0.5, -0.15], [0, 0.52, 0.29], 0.026, q); cano([0, 0.24, -0.42], [0, 0.48, -0.15], 0.018, q); cano([0, 0.24, 0.42], [0, 0.66, 0.26], 0.026, q);
    cano([-0.2, 0.7, 0.2], [0.2, 0.7, 0.2], 0.022, PRETO); caixa(g, 0.2, 0.07, 0.25, 0, 0.52, -0.17, MADEIRA, 0.03);
    caixa(g, 0.28, 0.18, 0.2, 0, 0.55, 0.4, mat(0xe0a050), 0.04);
    return { obj: sombra(g), assento: 0.44, atras: -0.16, rodas, raioRoda: 0.24 };
  }
  if (id === 'moto') {
    const q = mat(0xf0503c, 0.35), aro = mat(0xdfe5ea, 0.35);
    roda(0.47, 0.22, 0.12, aro); roda(-0.47, 0.22, 0.12, aro);
    caixa(g, 0.3, 0.1, 0.62, 0, 0.17, -0.02, aro, 0.04); caixa(g, 0.34, 0.3, 0.52, 0, 0.27, -0.38, q, 0.12); caixa(g, 0.26, 0.09, 0.46, 0, 0.55, -0.34, ESCURA, 0.04);
    const f = caixa(g, 0.36, 0.52, 0.12, 0, 0.24, 0.34, q, 0.06); f.rotation.x = -0.25;
    caixa(g, 0.17, 0.09, 0.34, 0, 0.4, 0.47, q, 0.04); cano([0, 0.22, 0.47], [0, 0.8, 0.28], 0.03, aro);
    cano([-0.24, 0.82, 0.24], [0.24, 0.82, 0.24], 0.026, PRETO);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), mat(0xfff3b0, 0.2)); l.position.set(0, 0.72, 0.38); g.add(l);
    return { obj: sombra(g), assento: 0.46, atras: -0.3, rodas, raioRoda: 0.22 };
  }
  const [n, tam, assento, atras] = ({ carro: ['hatchbacksports', 1.75, 0.38, -0.12], van: ['van', 1.85, 0.52, 0.1], carrao: ['sedansports', 1.95, 0.42, -0.08], corrida: ['race', 2.1, 0.3, -0.12] } as Record<string, [string, number, number, number]>)[id] ?? ['sedan', 1.75, 0.4, -0.1];
  g.add(modelo(n, tam));
  return { obj: sombra(g), assento, atras, rodas, raioRoda: 0.2 };
}

/* ---------- a rua ---------- */
/** `roupas` é a loja de comprar roupa: não tem sala, a porta abre direto o provador. */
export type Predio = 'casa' | 'igreja' | 'escola' | 'mercado' | 'parque' | 'academia' | 'atelie' | 'roupas' | 'praia' | 'shopping' | 'cinema' | 'hospital' | 'carros' | 'aeroporto' | 'foguete' | 'tempo';
/** Os bairros, da esquerda para a direita, e onde fica o meio de cada um. */
const PARQUE = 9, SHOPPING = -9, AVENIDA = -18, VIAGEM = -27;
export const PRAIA = 18;
export const BAIRROS = [{ nome: 'Viagens', x: VIAGEM }, { nome: 'Avenida', x: AVENIDA }, { nome: 'Shopping', x: SHOPPING }, { nome: 'Centro', x: 0 }, { nome: 'Parque', x: PARQUE }, { nome: 'Praia', x: PRAIA }];
export const CENTRO = BAIRROS.findIndex((b) => b.x === 0);
export const bairroDe = (p: Predio): number => BAIRROS.reduce((a, b, i) => (Math.abs(b.x - PREDIOS[p][0]) < Math.abs(BAIRROS[a].x - PREDIOS[p][0]) ? i : a), 0);
/** Onde fica cada prédio [x, z, altura da plaquinha]. */
export const PREDIOS: Record<Predio, [number, number, number]> = { casa: [-1.72, 0.2, 2.3], mercado: [1.72, 0.2, 2.0], igreja: [-1.72, -4.3, 3.1], escola: [1.72, -4.3, 2.55], parque: [PARQUE - 1.95, 0.25, 2.2], academia: [PARQUE + 1.85, 0.25, 2.95], atelie: [SHOPPING - 1.85, 0.25, 2.75], roupas: [SHOPPING + 1.85, 0.25, 3.2], praia: [PRAIA - 1.95, 0.25, 2.2], shopping: [SHOPPING, -4.6, 2.95], cinema: [AVENIDA - 1.85, 0.25, 3.5], carros: [AVENIDA + 1.85, 0.25, 2.55], hospital: [AVENIDA, -4.6, 2.95], aeroporto: [VIAGEM, -4.7, 2.75], foguete: [VIAGEM + 1.85, 0.1, 3.05], tempo: [VIAGEM - 1.9, 0.2, 2.95] };

/** As figuras dos lugares para os cartões ("pr_cinema"). A praia usa a do castelinho. */
export const FOTOS_PREDIO = ['academia', 'atelie', 'roupas', 'shopping', 'cinema', 'hospital', 'carros', 'parque', 'escola', 'igreja', 'aeroporto', 'foguete', 'tempo', 'mercado'].map((p) => `pr_${p}`);
export const retratosPredios = (so?: string[]): [string, THREE.Object3D, number, number][] => ([['academia', academiaMini, 0.35], ['atelie', atelieFora, 0.35], ['roupas', lojaFora, -0.35], ['shopping', shoppingFora, -0.3], ['cinema', cinemaFora, 0.35], ['hospital', hospitalFora, -0.3], ['carros', carrosFora, -0.4], ['parque', parquinhoMini, 0.4], ['escola', escolaFora, -0.35], ['igreja', igrejaFora, 0.35], ['aeroporto', aeroportoFora, 0.3], ['foguete', fogueteFora, -0.35], ['tempo', maquinaFora, 0.3], ['mercado', mercadoFora, -0.35]] as [string, () => THREE.Group, number][]).filter(([p]) => !so || so.includes(`pr_${p}`)).map(([p, f, ry]) => [`pr_${p}`, f(), ry, 0.16]);

/** O dedo tocou no quiosque de coco da Praia? (`longe` é quanto a cidade andou) */
export const naBarraca = (raio: THREE.Ray, longe: number): boolean => { const [x, z, y] = QUIOSQUE, a = PRAIA + x - longe; return raio.intersectsBox(new THREE.Box3(new THREE.Vector3(a - 1.2, 0, z - 1), new THREE.Vector3(a + 1.2, y, z + 1))); };

/** O bairro do Parque: lagoa com pedras no fundo, bosque em volta e um cantinho de piquenique. */
function lagoa(g: THREE.Group, x: number): void {
  const areia = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), mat(0xe9cf9a, 1)), agua = new THREE.Mesh(new THREE.CircleGeometry(1.32, 40), mat(0x4db4e8, 0.25));
  for (const [o, y] of [[areia, 0.02], [agua, 0.035]] as const) { o.rotation.x = -Math.PI / 2; o.scale.y = 0.78; o.position.set(x - 2.15, y, -4.4); o.receiveShadow = true; g.add(o); }
  const pano = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.15), new THREE.MeshStandardMaterial({ roughness: 1, map: desenho(192, 192, 1, 1, (c) => { for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) { c.fillStyle = (i + k) % 2 ? '#fff4e2' : '#e2574c'; c.fillRect(i * 32, k * 32, 32, 32); } }) }));
  pano.rotation.set(-Math.PI / 2, 0, 0.22); pano.position.set(x + 2.0, 0.025, -4.2); pano.receiveShadow = true; g.add(pano);
  ([['tree_a', 0.44, -3.9, -6.2], ['pine_a', 0.5, -2.2, -7.4], ['tree_c', 0.44, 2.7, -6.4], ['tree_b', 0.46, 4.3, -7.6], ['pine_a', 0.52, 1.5, -8.6], ['tree_d', 0.46, -5.0, -8.8], ['tree_b', 0.36, 3.9, -3.6], ['bush_a', 0.32, -0.95, -3.5], ['bush_b', 0.32, -3.6, -3.5], ['bush_a', 0.3, 0.95, -5.2], ['tree_c', 0.34, -3.95, 1.0], ['bush_b', 0.3, -3.2, 4.4], ['bush_a', 0.32, 2.9, 4.6], ['tree_a', 0.34, 4.0, 1.2]] as [string, number, number, number][]).forEach(([n, s, dx, z], i) => planta(g, n, s, x + dx, z, i * 1.7));
  for (let i = 0; i < 14; i++) { const a = Math.sin(i * 51.3) * 991.7, b = Math.sin(i * 23.9) * 713.1; const dx = ((a - Math.floor(a)) - 0.5) * 7; g.add(modelo(`n_${['flower_b', 'clover', 'flower_a'][i % 3]}`, 0.13, x + (Math.abs(dx) < 0.7 ? dx + 1.2 : dx), 0, 3.6 + (b - Math.floor(b)) * 2.4)); }
}

/** Árvore ou moita no chão da cidade: quem anda na calçada desvia dela. */
function planta(g: THREE.Group, n: string, s: number, x: number, z: number, giro: number): void { g.add(modelo(`n_${economia.leve && /^(tree_[abc]|pine_[ab])$/.test(n) ? n + '_far' : n}`, s, x, 0, z, giro)); ocupa.fixo('vila', x, z, n.startsWith('bush') ? s * 0.8 : 0.16); }

/** O bairro do Shopping: o ateliê (fazer roupa) de um lado, a loja (comprar roupa) do outro, um varal na frente e jardim. O fundo (z < -3) é do prédio do shopping. */
function compras(g: THREE.Group, x: number): THREE.Group {
  const at = atelieFora(); at.position.set(PREDIOS.atelie[0], 0, PREDIOS.atelie[1]); at.rotation.y = 0.16; at.scale.setScalar(0.94); g.add(at);
  const lo = lojaFora(); lo.position.set(PREDIOS.roupas[0], 0, PREDIOS.roupas[1]); lo.rotation.y = -0.16; lo.scale.setScalar(0.94); g.add(lo);
  const v = varal(); v.position.set(x - 2.1, 0, 4.3); v.rotation.y = 0.12; v.scale.setScalar(0.82); g.add(v);
  ([['tree_a', 0.36, -3.95, -0.9], ['tree_c', 0.36, 3.75, -0.85], ['bush_a', 0.3, 0.85, -0.75], ['bush_b', 0.3, 3.55, 0.35], ['bush_a', 0.3, -3.5, 1.15], ['bush_b', 0.32, -3.4, 3.8], ['bush_a', 0.32, 2.7, 4.7]] as [string, number, number, number][]).forEach(([n, s, dx, z], i) => planta(g, n, s, x + dx, z, i * 1.9));
  for (let i = 0; i < (economia.leve ? 9 : 16); i++) { const a = Math.sin(i * 63.1) * 877.3, b = Math.sin(i * 29.7) * 619.9; const dx = ((a - Math.floor(a)) - 0.5) * 7; g.add(modelo(`n_${['flower_a', 'flower_b', 'clover'][i % 3]}`, 0.13, x + (Math.abs(dx) < 0.7 ? dx + 1.2 : dx), 0, 3.6 + (b - Math.floor(b)) * 2.4)); }
  return at;
}

export function vila(c: Casa): Cenario & { trocaCasa(c: Casa): void; soCasa(sim: boolean): void; /** Põe ou tira o cadeado da porta. */ tranca(p: Predio, sim: boolean): void } {
  const g = new THREE.Group();
  const [x0, x1] = [Math.min(...BAIRROS.map((b) => b.x)) - 14, Math.max(...BAIRROS.map((b) => b.x)) + 14], meio = (x0 + x1) / 2;
  const chao = new THREE.Mesh(chaoLargo(46 + meio), mat(0x62b033, 1)); chao.rotation.x = -Math.PI / 2; chao.position.x = meio; chao.receiveShadow = true; chao.name = 'chao'; g.add(chao);
  const asfalto = new THREE.Group(); asfalto.name = 'asfalto'; const rua = (w: number, d: number, x: number, z: number, cor: number, y: number) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(cor, 1)); r.rotation.x = -Math.PI / 2; r.position.set(x, y, z); r.receiveShadow = true; asfalto.add(r); };
  // na Praia a rua acaba no calçadão
  for (const b of BAIRROS) { const [d, z] = b.x === PRAIA ? [14.8, 4.6] : [40, -8]; rua(1.2, d, b.x, z, 0xf0dcb4, 0.008); rua(0.96, d, b.x, z, 0x6f7480, 0.014); }
  for (const z of [2.5, -2.0]) { rua(x1 - x0, 1.56, meio, z, 0xf0dcb4, 0.009); rua(x1 - x0, 1.3, meio, z, 0x6f7480, 0.015); }
  g.add(junta(asfalto));
  // as faixas da rua vão todas num desenho só, para o celular não pesar
  const riscos: [number, number][] = [];
  for (let x = x0 + 0.6; x < x1; x += 1.2) if (BAIRROS.every((b) => Math.abs(x - b.x) > 0.75)) for (const z of [2.5, -2.0]) riscos.push([x, z]);
  const faixas = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 0.06).rotateX(-Math.PI / 2), mat(0xfff3c8, 1), riscos.length);
  riscos.forEach(([x, z], k) => faixas.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, 0.02, z)));
  faixas.receiveShadow = true; faixas.frustumCulled = false; g.add(faixas);
  const outros: THREE.Group[] = [];
  for (const [p, o] of [['igreja', igrejaFora()], ['escola', escolaFora()], ['mercado', mercadoFora()]] as [Predio, THREE.Group][]) { const [x, z] = PREDIOS[p]; o.position.set(x, 0, z); o.rotation.y = -x * 0.09; g.add(o); outros.push(o); }
  const pq = parquinhoMini(); pq.position.set(PREDIOS.parque[0], 0, PREDIOS.parque[1]); pq.scale.setScalar(1.28); g.add(pq); outros.push(pq);
  const ac = academiaMini(); ac.position.set(PREDIOS.academia[0], 0, PREDIOS.academia[1]); ac.rotation.y = -0.12; ac.scale.setScalar(1.2); g.add(ac); outros.push(ac);
  const sh = shoppingFora(); sh.position.set(PREDIOS.shopping[0], 0, PREDIOS.shopping[1]); g.add(sh); outros.push(sh);
  const novos: [Predio, THREE.Group, number, number][] = [['cinema', cinemaFora(), 0.14, 0.96], ['carros', carrosFora(), -0.14, 0.96], ['hospital', hospitalFora(), 0, 1], ['aeroporto', aeroportoFora(), 0, 0.98], ['foguete', fogueteFora(), -0.12, 0.72], ['tempo', maquinaFora(), 0.14, 0.8]];
  const pista = pistaFora(); pista.position.set(VIAGEM - 3.7, 0, -4.6); pista.scale.setScalar(0.8); g.add(pista); outros.push(pista);
  for (const [p, o, giro, tam] of novos) { o.position.set(PREDIOS[p][0], 0, PREDIOS[p][1]); o.rotation.y = giro; o.scale.setScalar(tam); g.add(o); outros.push(o); }
  verdeDaAvenida.forEach(([n, s, dx, z], i) => planta(g, n, s, AVENIDA + dx, z, i * 1.7));
  verdeDaViagem.forEach(([n, s, dx, z], i) => planta(g, n, s, VIAGEM + dx, z, i * 1.7));
  // o cadeadão balança na porta do que ainda não abriu
  const cadeados = new Map<Predio, THREE.Group>();
  const tranca = (p: Predio, sim: boolean) => {
    let c = cadeados.get(p);
    if (!c) { if (!sim) return; c = cadeadao(); const [x, z] = PREDIOS[p], fundo = z < -3; c.position.set(x, 0.86, z + (fundo ? 1.95 : 1.5)); c.name = 'cadeado'; cadeados.set(p, c); g.add(c); outros.push(c); }
    c.visible = sim;
  };
  verdeDoShopping.forEach(([n, s, dx, z], i) => planta(g, n, s, SHOPPING + dx, z, i * 1.7));
  let minha: THREE.Group | null = null, chaoDela: THREE.Group | null = null;
  const trocaCasa = (nova: Casa) => {
    if (minha) { g.remove(minha); minha.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
    minha = casaInteira(nova);
    minha.position.set(PREDIOS.casa[0], 0, PREDIOS.casa[1]);
    minha.rotation.y = 0.15;
    g.add(minha);
    if (chaoDela) { g.remove(chaoDela); solta3D(chaoDela); }
    g.add((chaoDela = terreno(nova)));
  };
  trocaCasa(c);
  ([['tree_a', 0.36, -3.9, -1], ['tree_b', 0.36, 3.9, -0.8], ['pine_a', 0.42, -3.7, -5.6], ['tree_c', 0.38, 3.9, -5.4], ['tree_a', 0.4, -0.1, -9.4], ['tree_d', 0.4, -2.6, -8.4], ['tree_b', 0.42, 2.5, -8.6], ['pine_a', 0.46, -4.8, -9.5], ['tree_c', 0.42, 5, -9.5], ['bush_a', 0.3, -0.75, -3.6], ['bush_b', 0.3, 0.72, 0.6], ['bush_a', 0.28, -2.95, 1.2], ['bush_b', 0.3, 3.0, 1.1], ['bush_a', 0.34, -3.3, 5.0], ['bush_b', 0.36, 2.1, 4.3]] as [string, number, number, number][]).forEach(([n, s, x, z], i) => planta(g, n, s, x, z, i * 1.7));
  for (let i = 0; i < (economia.leve ? 14 : 26); i++) { const a = Math.sin(i * 91.7) * 4371.3, b = Math.sin(i * 37.1) * 9173.7; const x = ((a - Math.floor(a)) - 0.5) * 7, z = 3.6 + (b - Math.floor(b)) * 2.6; g.add(modelo(`n_${['flower_a', 'clover', 'flower_b'][i % 3]}`, 0.13, Math.abs(x) < 0.7 ? x + 1.2 : x, 0, z)); }
  lagoa(g, PARQUE); outros.push(junta(compras(g, SHOPPING)));
  juntaMato(g, g.children.filter((o) => o.type === 'Group' && o !== asfalto && o !== minha && o !== chaoDela && !outros.includes(o as THREE.Group)), BAIRROS.flatMap((b) => [b.x - 2.6, b.x + 2.6]));
  g.add(iluminacao());
  // o que mais tem gente andando perto: o parquinho, a academia e o canteiro da igreja
  ocupa.fixo('vila', PREDIOS.parque[0], PREDIOS.parque[1], 1.3); ocupa.fixo('vila', PREDIOS.academia[0], PREDIOS.academia[1], 0.05, 2, 1.6, -0.12); ocupa.fixo('vila', BAIRROS[CENTRO].x - 0.98, -2.68, 0.02, 0.74, 0.26, 0.25);
  const mar = orla(g, PRAIA, [PREDIOS.praia[0], PREDIOS.praia[1]]);
  const anima = (t: number) => { mar?.(t); if (minha) vive(minha, t); let i = 0; for (const c of cadeados.values()) { i++; if (c.visible) { c.rotation.z = Math.sin(t * 1.7 + i) * 0.09; c.rotation.y = Math.sin(t * 0.9 + i * 2) * 0.28; } } };
  return { grupo: g, ceu: 0x7fcdf6, anima, trocaCasa, tranca, soCasa: (sim) => outros.forEach((o) => { o.visible = !sim; }) };
}

/* ---------- por dentro ---------- */
function vitral(n: number): THREE.Texture {
  return desenho(n, n, 1, 1, (c) => {
    const k = ['#f5b83d', '#e5533f', '#3f86d8', '#46a95c', '#8a5cc9', '#f28bb0'];
    c.fillStyle = '#fff3c4'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 12; i++) { c.fillStyle = k[i % 6]; c.beginPath(); c.moveTo(n / 2, n / 2); c.arc(n / 2, n / 2, n, (i * Math.PI) / 6, ((i + 1) * Math.PI) / 6); c.fill(); c.strokeStyle = '#4b3a55'; c.lineWidth = n / 42; c.stroke(); }
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(n / 2, n / 2, n * 0.2, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#c98a1c'; c.fillRect(n * 0.475, n * 0.36, n * 0.05, n * 0.28); c.fillRect(n * 0.4, n * 0.43, n * 0.2, n * 0.05);
  });
}
export function igreja(): Cenario {
  const g = sala(listras('#f7e3bd', '#f2d9ab'), tacos('#a96a38', '#9c5f30'), 0x9a5c2e);
  const tapete = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 6), mat(0xc23b4a, 1)); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, 0.012, 0.6); tapete.receiveShadow = true; g.add(tapete);
  for (const l of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(arco(1.16, 2.16), { depth: 0.08, bevelEnabled: false }), MADEIRA); m.position.set(1.42 * l, 1.5, -2.68); g.add(m);
    const s = new THREE.ShapeGeometry(arco(1, 2)); const uv = s.attributes.uv; const ps = s.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 2 + 0.5, ps.getY(i) / 2);
    const v = new THREE.Mesh(s, new THREE.MeshBasicMaterial({ map: vitral(256) })); v.position.set(1.42 * l, 1.58, -2.59); g.add(v);
  }
  cruz(g, 1.7, 0, 1.95, -2.55, MADEIRA);
  caixa(g, 1.5, 0.12, 0.9, 0, 0, -1.95, MADEIRA); caixa(g, 1.15, 0.85, 0.5, 0, 0.12, -1.95, CREME, 0.05); caixa(g, 0.3, 0.86, 0.52, 0, 0.12, -1.95, mat(0x8a5cc9), 0.03);
  for (const l of [-1, 1]) {
    const f = caixa(g, 0.24, 0.035, 0.3, 0.12 * l, 1.02, -1.9, mat(0xfffdf5), 0.01); f.rotation.z = 0.14 * l;
    tubo(g, 0.045, 0.045, 0.3, 0.45 * l, 0.97, -1.95, CREME); const c = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffb52e })); c.scale.y = 1.6; c.position.set(0.45 * l, 1.33, -1.95); g.add(c);
    for (const z of [-1.65, 0.05]) { const b = new THREE.Group(); caixa(b, 1.5, 0.12, 0.45, 0, 0.42, 0, MADEIRA); caixa(b, 1.5, 0.95, 0.1, 0, 0, 0.25, MADEIRA); caixa(b, 0.1, 0.62, 0.5, -0.72, 0, 0, ESCURA); caixa(b, 0.1, 0.62, 0.5, 0.72, 0, 0, ESCURA); b.position.set(2.72 * l, 0, z); g.add(b); }
    g.add(modelo('pottedplant', 1.1, 1.0 * l, 0, -2.2));
  }
  return { grupo: sombra(g), ceu: 0xf7e3bd };
}
export function escola(): Cenario {
  const g = sala(listras('#8ed0ea', '#82c8e4'), tacos('#c98a4b', '#bf8143'), 0xffffff);
  caixa(g, 2.7, 1.5, 0.08, 0, 1.75, -2.66, MADEIRA, 0.04);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.3), new THREE.MeshStandardMaterial({ roughness: 1, map: desenho(768, 400, 1, 1, (c) => {
    c.fillStyle = '#22634a'; c.fillRect(0, 0, 768, 400); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(60, 220, 420, 90);
    c.textAlign = 'center'; c.font = '150px "Lilita One"'; [['A', '#fff6d8', 150], ['B', '#ffd45c', 384], ['C', '#ffb0c8', 618]].forEach(([t, k, x]) => { c.fillStyle = k as string; c.fillText(t as string, x as number, 175); });
    c.font = '118px "Lilita One"'; [['1', '#a9e6ff', 150], ['2', '#c7f5a8', 384], ['3', '#fff6d8', 618]].forEach(([t, k, x]) => { c.fillStyle = k as string; c.fillText(t as string, x as number, 340); });
  }) }));
  q.position.set(0, 2.5, -2.61); g.add(q);
  caixa(g, 2.5, 0.06, 0.14, 0, 1.72, -2.58, MADEIRA, 0.02);
  g.add(modelo('bookcaseclosedwide', 1.9, -2.15, 0, -2.3), modelo('books', 0.42, -2.3, 0.72, -2.15), modelo('books', 0.42, -1.85, 1.3, -2.15), modelo('bear', 0.6, -1.9, 1.9, -2.2, 0.3), modelo('ruground', 3.7, 0, 0.01, 0.3), modelo('desk', 1.7, 1.75, 0, -1.9), modelo('books', 0.36, 2.15, 0.9, -1.9));
  const globo = new THREE.Group(); tubo(globo, 0.15, 0.17, 0.05, 0, 0, 0, OURO); tubo(globo, 0.02, 0.02, 0.12, 0, 0.04, 0, OURO);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 22), new THREE.MeshStandardMaterial({ roughness: 0.5, map: desenho(256, 128, 1, 1, (c) => { c.fillStyle = '#3f9be0'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#57b84f'; for (const [x, y, a, b] of [[60, 42, 26, 18], [80, 84, 14, 24], [140, 50, 18, 26], [190, 40, 34, 18], [212, 88, 15, 11]]) { c.beginPath(); c.ellipse(x, y, a, b, 0.3, 0, 7); c.fill(); } }) })); bola.position.y = 0.36; globo.add(bola);
  globo.position.set(1.5, 0.9, -1.85); g.add(globo);
  janela(g, 2.3, 3.0, 1.2, 1.2, 0x4db4f5);
  return { grupo: sombra(g), ceu: 0x8ed0ea, anima: (t) => { bola.rotation.y = t * 0.6; } };
}
export function mercado(): Cenario {
  const g = sala(listras('#8fd08a', '#84c87f'), azulejo('#f3ead8', '#d8c8aa', 12, 8), 0xffffff);
  placa(g, 'MERCADO', 2.3, 0.5, 0, 2.95, -2.62, '#e5453c');
  g.add(modelo('freezersstanding', 1.9, 0, 0, -2.25), modelo('shelfboxes', 1.7, -1.75, 0, -1.6, 0.35), modelo('shelfbags', 1.7, 1.75, 0, -1.6, -0.35), modelo('displayfruit', 1.0, -1.35, 0, -0.35), modelo('cashregister', 1.15, 2.0, 0.0, -0.1, -0.5), modelo('displaybread', 1.0, -2.6, 0, -0.5, 0.5), modelo('shoppingcart', 1.15, 1.14, 0, 0.52, -0.6));
  return { grupo: sombra(g), ceu: 0x8fd08a };
}
