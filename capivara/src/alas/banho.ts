/** Banheiro maior: à esquerda a lavanderia (varal, máquina, cesto de meias e sabões de bolha), à direita o canto da água (aquário, chuveirão, patinhos e a girafa que mede a altura). */
import * as THREE from 'three';
import { desenho, modelo } from '../cenarios';
import { V, aro, bola, caixa, em, fio, grupo, sorte, suave, tinta, tubo, type Kit } from './kit';

const PAU = 0xc98f56;
/** Uma roupinha recortada, com um tiquinho de grossura. */
function roupa(pontos: [number, number][], cor: number): THREE.Mesh {
  const f = new THREE.Shape(); pontos.forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 2 }), tinta(cor, 0.95, 'tecido')); m.castShadow = true; return m;
}
const CAMISA: [number, number][] = [[-0.16, 0], [0.16, 0], [0.36, -0.14], [0.27, -0.3], [0.19, -0.24], [0.19, -0.68], [-0.19, -0.68], [-0.19, -0.24], [-0.27, -0.3], [-0.36, -0.14]];
const SHORT: [number, number][] = [[-0.22, 0], [0.22, 0], [0.27, -0.44], [0.05, -0.44], [0, -0.2], [-0.05, -0.44], [-0.27, -0.44]];
const MEIA: [number, number][] = [[-0.08, 0], [0.08, 0], [0.08, -0.26], [0.22, -0.32], [0.22, -0.43], [-0.08, -0.43]];
const TOALHA: [number, number][] = [[-0.24, 0], [0.24, 0], [0.24, -0.72], [-0.24, -0.72]];

export function lavanderia(k: Kit): void {
  const { mexe, p, g, parado } = k, { som } = p;
  // varal
  parado.add(em(tubo(0.05, 0.06, 3.3, tinta(PAU, 0.6, 'madeira'), 16), -2.15, 1.65, -2.2), em(tubo(0.05, 0.06, 3.3, tinta(PAU, 0.6, 'madeira'), 16), 2.15, 1.65, -2.2), fio([V(-2.15, 3.2, -2.2), V(-1, 3.07, -2.2), V(0, 3.03, -2.2), V(1, 3.07, -2.2), V(2.15, 3.2, -2.2)], 0.014, 0xf4f4f4));
  ([[CAMISA, 0xff8f3f, -1.5, 3.1], [SHORT, 0x4a90d8, -0.72, 3.05], [MEIA, 0xf06a9a, -0.15, 3.02], [MEIA, 0xf06a9a, 0.25, 3.02], [TOALHA, 0x53c07c, 0.85, 3.05], [CAMISA, 0x9b6be0, 1.58, 3.1]] as const).forEach(([f, cor, x, y], i) => {
    const o = em(grupo(roupa(f as [number, number][], cor), em(caixa(0.05, 0.14, 0.07, 0xffd978, 0.015), -0.1, 0.03, 0.02), em(caixa(0.05, 0.14, 0.07, 0xffd978, 0.015), 0.1, 0.03, 0.02)), x, y, -2.19);
    k.coisa(o, () => { som.fx('pano1', 0.4, 0.9 + i * 0.06); k.nota([0, 4, 7, 9, 12, 16][i], 0.25); void mexe.balanca(o, 0.3, 1.8); mexe.solta('agua', k.onde(x, y - 0.6, -2.1), 2, 0.025, -0.2, 0.5, 4, 0.3); });
  });
  // máquina de lavar
  k.coisa(modelo('washer', 1.25, -1.45, 0, -1.95), (o) => mexe.sozinho(o, async () => {
    som.agua(); let prox = 0; await mexe.faz(2.6, (q, t) => { const f = Math.sin(q * Math.PI); o.position.x = -1.45 + Math.sin(t * 48) * 0.014 * f; o.rotation.z = Math.sin(t * 41) * 0.012 * f; if (t > prox) { prox = t + 0.13; mexe.solta('bolha', k.onde(-1.45 + sorte(0.8), 1.35, -1.6), 1, 0.07, 0.8, 1.5, -0.12, 0.5); if (Math.random() < 0.3) som.bolha(); } }); o.position.x = -1.45; o.rotation.z = 0; som.fx('sineta', 0.3, 1.5);
  }));
  // cesto de meias: cada toque faz um par pular e se juntar
  const cesto = em(grupo(em(tubo(0.42, 0.34, 0.66, 0xe2b877, 28), 0, 0.33, 0), em(aro(0.42, 0.045, 0xc79555), 0, 0.66, 0, 0, Math.PI / 2), em(bola(0.36, 0xfff1f4, 1, 0.42, 1), 0, 0.68, 0), em(bola(0.18, 0x8fd0ff, 1, 0.6, 1), 0.16, 0.8, 0.08), em(bola(0.17, 0xffd25e, 1, 0.6, 1), -0.15, 0.79, -0.04)), 0.35, 0, -1.35);
  const PARES = [0xf06a9a, 0x46a6ee, 0x6cc04a, 0xff9f2e, 0x9a6be0]; let par = 0;
  k.coisa(cesto, (o) => mexe.sozinho(o, async () => {
    const cor = PARES[par++ % PARES.length], l = [-1, 1].map((s) => { const m = roupa(MEIA, cor); m.scale.x = s; g.add(m); return m; }); som.pulo();
    await mexe.faz(1.5, (q) => l.forEach((m, i) => { const s = i ? 1 : -1, a = Math.sin(Math.min(1, q * 1.5) * Math.PI), j = suave((q - 0.35) / 0.3); m.position.set(0.35 + s * (0.62 * a * (1 - j) + 0.1), 0.9 + Math.sin(q * Math.PI) * 1.35, -1.25); m.rotation.z = s * (1 - j) * q * 6; }));
    k.nota(7, 0.35); mexe.solta('coracao', k.onde(0.35, 1.3, -1.1), 2, 0.06, 0.7); l.forEach((m) => { m.removeFromParent(); m.geometry.dispose(); }); void mexe.balanca(o, 0.06);
  }));
  // sabões na prateleira: cada cor solta as suas bolhas
  parado.add(em(caixa(1.5, 0.08, 0.36, tinta(PAU, 0.6, 'madeira')), 1.3, 1.55, -2.45));
  [0xff7fa8, 0x46c3c9, 0xffc93f, 0x9a6be0].forEach((cor, i) => {
    const x = 0.76 + i * 0.36, o = em(grupo(em(tubo(0.11, 0.13, 0.34, cor, 22), 0, 0.17, 0), em(tubo(0.045, 0.09, 0.08, cor, 18), 0, 0.38, 0), em(tubo(0.035, 0.035, 0.07, 0xffffff, 14), 0, 0.45, 0), em(caixa(0.14, 0.04, 0.05, 0xffffff, 0.015), 0.03, 0.49, 0), em(caixa(0.15, 0.13, 0.02, 0xffffff, 0.02), 0, 0.17, 0.12)), x, 1.59, -2.42);
    k.coisa(o, () => { som.bolha(); k.nota([0, 2, 4, 7][i], 0.22); void mexe.balanca(o, 0.14, 0.9); mexe.solta('bolha', k.onde(x, 2.15, -2.2), 6, 0.09, 0.9, 1.9, -0.14, 0.9); });
  });
  parado.add(modelo('sidetable', 1.25, 1.35, 0, -1.9), modelo('ruground', 2.6, 0.2, 0.012, -0.9));
  const ferro = em(grupo(em(caixa(0.5, 0.34, 0.5, 0xfff6ea), 0, 0.17, 0), em(caixa(0.5, 0.07, 0.5, 0x8fd0ff), 0, 0.37, 0), em(caixa(0.46, 0.07, 0.46, 0xffb7cf), 0, 0.44, 0)), 1.35, 0.9, -1.9);
  k.coisa(ferro, (o) => { som.fx('pano1', 0.35, 1.2); void mexe.quica(o, 0.3); });
}

export function canto(k: Kit): void {
  const { mexe, p, g, parado } = k, { som, capi } = p;
  // aquário: os peixes nadam sempre; tocou, cai comidinha e eles sobem
  const agua = new THREE.MeshStandardMaterial({ color: 0x4fc3e8, transparent: true, opacity: 0.24, roughness: 0.08, depthWrite: false }), tampo = tinta(PAU, 0.6, 'madeira');
  parado.add(em(caixa(1.75, 0.86, 0.8, tampo, 0.06), -1.2, 0.43, -1.95), em(caixa(1.6, 0.1, 0.72, 0xf2d79a, 0.04), -1.2, 0.94, -1.95), em(caixa(1.68, 0.07, 0.78, 0xf4f4f4, 0.03), -1.2, 2.03, -1.95));
  for (const [x, c, s] of [[-1.75, 0x39a85a, 1], [-1.62, 0x57c070, 0.7], [-0.68, 0xe86a92, 0.8]] as const) parado.add(em(tubo(0.01, 0.06, 0.7 * s, c, 8), x, 0.98 + 0.35 * s, -2.1, 0, 0, 0.1), em(tubo(0.01, 0.05, 0.5 * s, c, 8), x + 0.09, 0.98 + 0.25 * s, -2.05, 0, 0, -0.25));
  parado.add(em(bola(0.16, 0x9aa3ab, 1.2, 0.7, 1), -1.05, 1.02, -2.0));
  const tanque = em(caixa(1.6, 1.04, 0.72, agua, 0.04), -1.2, 1.5, -1.95); tanque.castShadow = false; tanque.renderOrder = 2;
  const peixe = (cor: number, t: number) => { const rabo = em(bola(0.07, cor, 1, 1.3, 0.25), -0.15, 0, 0), o = grupo(bola(0.12, cor, 1.25, 0.85, 0.55), rabo, em(bola(0.05, cor, 1.2, 1.3, 0.2), -0.01, 0.11, 0), em(bola(0.022, 0xffffff), 0.1, 0.03, 0.055), em(bola(0.013, 0x22140c), 0.113, 0.03, 0.07), em(bola(0.022, 0xffffff), 0.1, 0.03, -0.055), em(bola(0.013, 0x22140c), 0.113, 0.03, -0.07)); o.scale.setScalar(t); o.userData.rabo = rabo; g.add(o); return o; };
  const peixes = [peixe(0xff7a1b, 1.35), peixe(0xffd21f, 1.1), peixe(0x5a6bea, 1.2), peixe(0xff5a92, 0.95)]; let fome = 0;
  k.sempre((t, dt) => {
    fome = Math.max(0, fome - dt); const f = Math.min(1, fome * 1.4);
    peixes.forEach((o, i) => { const v = 0.55 + i * 0.13, a = t * v + i * 1.7, x = -1.2 + Math.cos(a) * 0.54, y = 1.32 + i * 0.13 + Math.sin(t * 0.9 + i) * 0.05, z = -1.95 + Math.sin(a) * 0.2, xf = -1.2 + (i - 1.5) * 0.2, yf = 1.84 + Math.sin(t * 9 + i) * 0.02; o.position.set(x + (xf - x) * f, y + (yf - y) * f, z + (-1.95 - z) * f); o.rotation.y = -a - Math.PI / 2; o.rotation.z = f * 0.5; (o.userData.rabo as THREE.Object3D).rotation.y = Math.sin(t * (9 + f * 9) + i) * 0.5; });
  });
  k.coisa(tanque, (o) => mexe.sozinho(o, async () => { fome = 2.8; som.fx('agua2', 0.35, 1.4); mexe.solta('migalha', k.onde(-1.2, 2.25, -1.7), 9, 0.025, -0.3, 0.8, 1.2, 1.1); await mexe.faz(1.3); mexe.solta('bolha', k.onde(-1.2, 2.05, -1.6), 5, 0.05, 0.7, 1.2, -0.1, 0.9); som.bolha(); p.premia('peixinhos'); }));
  // chuveirão
  const cano = em(grupo(em(tubo(0.045, 0.045, 1.15, 0xd5dde3, 16), 0, 2.72, 0), em(tubo(0.045, 0.045, 0.6, 0xd5dde3, 16), 0, 3.28, 0.28, 0, Math.PI / 2), em(tubo(0.09, 0.3, 0.14, 0xe9eef2, 30), 0, 3.2, 0.6), em(aro(0.1, 0.03, 0xe5483d, 24), 0, 2.16, 0.07), em(bola(0.05, 0xfff3dc), 0, 2.16, 0.08)), 0.5, 0, -2.58);
  parado.add(em(tubo(0.62, 0.66, 0.1, 0xdfeef2, 40), 0.5, 0.05, -1.95), em(tubo(0.52, 0.52, 0.02, 0x9fc9d4, 40), 0.5, 0.105, -1.95));
  const arcos = [0xff5b57, 0xffa23c, 0xffdf4d, 0x6cc96a, 0x4aa6f0, 0x9a6be0].map((c, i) => { const a = em(new THREE.Mesh(new THREE.TorusGeometry(0.95 - i * 0.075, 0.038, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })), 0.5, 1.15, -2.5); a.visible = false; g.add(a); return a; });
  k.coisa(cano, (o) => mexe.sozinho(o, async () => {
    som.fx('chuveiro', 0.5); let prox = 0;
    await mexe.faz(3.2, (q, t) => { const f = suave(q * 4) * suave((1 - q) * 4); if (q < 0.8 && t > prox) { prox = t + 0.045; mexe.solta('agua', k.onde(0.5 + sorte(0.5), 3.1, -1.95 + sorte(0.3)), 2, 0.03, -1.4, 0.75, 6, 0.25); } arcos.forEach((a) => { a.visible = f > 0.01; (a.material as THREE.MeshBasicMaterial).opacity = f * 0.75; }); });
    arcos.forEach((a) => { a.visible = false; }); k.nota(12, 0.3);
  }));
  // patinhos: a mãe e dois filhotes, cada um com a sua voz
  parado.add(em(caixa(1.35, 0.08, 0.4, tampo), 1.75, 1.3, -2.42));
  ([[1.36, 0.3, 0.82], [1.8, 0.22, 1.1], [2.12, 0.17, 1.35]] as const).forEach(([x, r, tom]) => {
    const o = em(grupo(em(bola(r * 0.72, 0xffd23f, 1.25, 0.85, 0.95), 0, r * 0.6, 0), em(bola(r * 0.46, 0xffd23f), r * 0.42, r * 1.35, 0), em(bola(r * 0.2, 0xff8a2b, 1.3, 0.5, 1), r * 0.9, r * 1.28, 0), em(bola(r * 0.075, 0x22140c), r * 0.68, r * 1.5, r * 0.3), em(bola(r * 0.075, 0x22140c), r * 0.68, r * 1.5, -r * 0.3), em(bola(r * 0.3, 0xffc21f, 1.2, 0.7, 0.4), -r * 0.1, r * 0.66, r * 0.62)), x, 1.34, -2.38, -0.7);
    k.coisa(o, () => { som.fx('cuic1', 0.4, tom); mexe.solta('bolha', k.onde(x, 1.34 + r * 2, -2.2), 2, 0.05, 0.6, 1.2, -0.1, 0.4); void mexe.quica(o, r * 1.3); });
  });
  // a girafa que mede a altura
  const regua = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.5), new THREE.MeshStandardMaterial({ roughness: 0.85, map: desenho(160, 640, 1, 1, (c) => {
    c.fillStyle = '#ffcf5a'; c.fillRect(0, 0, 160, 640); c.fillStyle = '#e39a34'; for (const [x, y, r] of [[30, 560, 22], [96, 500, 17], [24, 420, 19], [90, 340, 23], [36, 260, 16], [100, 190, 18], [30, 130, 20]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0.4, 0, 7); c.fill(); }
    c.fillStyle = '#4a2512'; c.font = "400 30px 'Lilita One', sans-serif"; c.textAlign = 'right'; for (let i = 0; i <= 15; i++) { const y = 632 - i * 41; c.fillRect(160 - (i % 5 ? 20 : 36), y, 36, 4); if (i && !(i % 5)) c.fillText(String(i * 10), 118, y + 12); }
  }) })); regua.receiveShadow = true;
  const seta = em(grupo(em(caixa(0.36, 0.09, 0.05, 0xe5483d, 0.03), 0, 0, 0), em(bola(0.08, 0xe5483d, 1, 1, 0.5), -0.2, 0, 0)), 0.42, -1.1, 0.06), girafa = em(grupo(regua, em(bola(0.3, 0xffcf5a, 1, 0.9, 0.35), 0, 1.38, 0.02), em(bola(0.17, 0xfff0cf, 1.15, 0.75, 0.5), 0, 1.27, 0.1), em(bola(0.03, 0x22140c), -0.11, 1.44, 0.12), em(bola(0.03, 0x22140c), 0.11, 1.44, 0.12), em(tubo(0.025, 0.03, 0.17, 0xe39a34, 10), -0.1, 1.7, 0), em(tubo(0.025, 0.03, 0.17, 0xe39a34, 10), 0.1, 1.7, 0), em(bola(0.045, 0x8a5528), -0.1, 1.79, 0), em(bola(0.045, 0x8a5528), 0.1, 1.79, 0), seta), 1.72, 1.66 + 0.9, -2.62);
  girafa.scale.setScalar(0.72);
  k.coisa(girafa, (o) => mexe.sozinho(o, async () => { const cm = Math.round(capi.tamanho * 100), y0 = seta.position.y, y = -1.22 + (Math.min(148, cm) / 10) * 0.16; som.fx('vupt', 0.3); await mexe.faz(0.9, (q) => { seta.position.y = y0 + (y - y0) * suave(q); }); k.nota(9); p.aviso(`Minha altura é ${cm} centímetros!`); await mexe.faz(0.6); }));
  parado.add(modelo('ruground', 2.4, -0.4, 0.012, -0.6));
  k.coisa(modelo('plantsmall2', 0.62, 2.0, 0, -1.8), (o) => { som.fx('folha1', 0.45, 1.2); void mexe.balanca(o, 0.14, 1.2); });
}
