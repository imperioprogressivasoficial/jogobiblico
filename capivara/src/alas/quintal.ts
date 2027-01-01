/** Quintal maior: à esquerda o cantinho da árvore (balanço de pneu, casa de passarinho e cata-ventos), à direita o jardim (fonte que dança, flores que abrem, colmeia e joaninhas). */
import * as THREE from 'three';
import { modelo } from '../cenarios';
import { V, aro, bola, caixa, em, fio, grupo, sorte, suave, tinta, tubo, type Kit } from './kit';

const PAU = 0xa8713d;

export function arvore(k: Kit): void {
  const { mexe, p, g, parado } = k, { som } = p, pau = tinta(PAU, 0.75, 'madeira');
  // a árvore grande com o balanço de pneu
  const tronco = tinta(0x8a5a34, 0.9, 'madeira');
  parado.add(em(tubo(0.24, 0.42, 3.3, tronco, 18), -1.15, 1.65, -2.9), em(tubo(0.11, 0.17, 2.3, tronco, 14), -0.1, 3.1, -2.75, 0, 0, -1.32), em(tubo(0.1, 0.16, 1.5, tronco, 14), -1.7, 3.5, -2.95, 0, 0, 0.8));
  const copa = grupo(...([[-1.2, 4.5, -3.1, 1.15, 0x58a83a], [-0.1, 4.35, -3.2, 0.95, 0x67b944], [-2.15, 4.2, -3.2, 0.85, 0x4e9c33], [-0.75, 5.25, -3.3, 0.95, 0x6fc24a], [0.85, 3.95, -3.15, 0.7, 0x58a83a]] as const).map(([x, y, z, r, c]) => em(bola(r, tinta(c, 0.95), 1, 0.82, 0.9, 20), x, y, z)));
  k.coisa(copa, () => { som.fx('folha1', 0.5); copa.children.forEach((b, i) => { const y = b.position.y; void mexe.faz(1.1, (q, t) => { b.position.y = y + Math.sin(t * 10 + i) * 0.05 * (1 - q); }); }); for (let i = 0; i < 3; i++) mexe.solta('migalha', k.onde(-1 + sorte(2), 4, -2.3), 2, 0.05, -0.1, 1.8, 0.5, 0.8); });
  const pneu = em(aro(0.36, 0.15, 0x3a3f46, 34), 0, -2.0, 0), bal = em(grupo(em(tubo(0.022, 0.022, 1.55, 0xe2c48c, 8), 0, -0.78, 0), pneu, em(aro(0.36, 0.05, 0x565d66, 34), 0, -2.0, 0.13)), 0.42, 3.2, -2.65);
  k.coisa(bal, (o) => mexe.sozinho(o, async () => { let n = 0; som.fx('vupt', 0.22, 0.8); await mexe.faz(4.4, (q, t) => { o.rotation.z = Math.sin(t * 2.6) * 0.5 * (1 - q) ** 1.3; o.rotation.x = Math.sin(t * 2.6 + 0.6) * 0.1 * (1 - q); const m = Math.floor((t * 2.6) / Math.PI); if (m > n && q < 0.7) { n = m; som.fx('swish', 0.16 * (1 - q), 0.8); } }); o.rotation.set(0, 0, 0); }));
  // casa de passarinho: ele sai, canta e volta
  const passaro = em(grupo(bola(0.11, 0x4aa6f0, 1.1, 1, 1), em(bola(0.08, 0x4aa6f0), 0.07, 0.11, 0), em(bola(0.07, 0xfff0cf, 1, 1, 0.8), 0.05, -0.02, 0.05), em(bola(0.03, 0xffa23c, 1.5, 0.6, 0.8), 0.16, 0.1, 0), em(bola(0.014, 0x22140c), 0.1, 0.14, 0.065), em(bola(0.07, 0x2f86cf, 1, 0.5, 0.35), -0.04, 0.02, 0.1)), 0, 0.02, -0.12);
  const casinha = em(grupo(em(caixa(0.5, 0.5, 0.42, 0xf6c35b, 0.03), 0, 0, 0), em(caixa(0.44, 0.05, 0.56, 0xe5483d, 0.02), -0.15, 0.34, 0, 0, 0, 0.72), em(caixa(0.44, 0.05, 0.56, 0xe5483d, 0.02), 0.15, 0.34, 0, 0, 0, -0.72), em(tubo(0.12, 0.12, 0.02, 0x3a2012, 26), 0, 0.03, 0.212, 0, Math.PI / 2), em(tubo(0.018, 0.018, 0.16, 0x8a5528, 8), 0, -0.15, 0.27, 0, Math.PI / 2), passaro), 1.75, 2.35, -2.3);
  parado.add(em(tubo(0.05, 0.07, 2.1, pau, 12), 1.75, 1.05, -2.35)); passaro.scale.setScalar(0.01);
  k.coisa(casinha, (o) => mexe.sozinho(o, async () => { await mexe.faz(0.5, (q) => { const s = suave(q); passaro.scale.setScalar(0.01 + s); passaro.position.set(0, 0.02 + s * -0.03, 0.05 + s * 0.28); }); for (let i = 0; i < 3; i++) { som.fx(`passaro${1 + (i % 3)}`, 0.35); mexe.solta('brilho', k.onde(1.75, 2.75, -1.9), 1, 0.035, 0.7); await mexe.faz(0.55, (q) => { passaro.position.y = -0.01 + Math.sin(q * Math.PI) * 0.09; passaro.rotation.y = Math.sin(q * 6.28) * 0.5; }); } await mexe.faz(0.45, (q) => { const s = 1 - suave(q); passaro.scale.setScalar(0.01 + s); passaro.position.z = 0.05 + s * 0.28; }); p.premia('passarinho'); }));
  // cata-ventos: giram devagar com o vento e disparam no toque
  ([[-2.0, 1.0, -1.35, 0xe5483d, 0xffd23f, 0], [-1.45, 0.78, -1.0, 0x46a6ee, 0xffffff, 4], [1.15, 0.9, -1.15, 0x9a6be0, 0xffb7cf, 7]] as const).forEach(([x, a, z, c1, c2, n]) => {
    const pa = grupo(...[0, 1, 2, 3].map((i) => { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.3, 0.02); f.lineTo(0.22, 0.24); f.lineTo(0, 0); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.015, bevelEnabled: false }), tinta(i % 2 ? c1 : c2, 0.7)); m.castShadow = true; return em(m, 0, 0, 0, 0, 0, (i * Math.PI) / 2); })), h = em(pa, 0, a, 0.06); h.add(em(bola(0.045, 0xffd23f), 0, 0, 0.02)); let v = 0.9;
    k.sempre((_, dt) => { v += (0.9 - v) * (1 - Math.exp(-dt * 0.7)); pa.rotation.z -= v * dt; });
    k.coisa(em(grupo(em(tubo(0.022, 0.022, a, 0xfff3dc, 10), 0, a / 2, 0), h), x, 0, z), (o) => { v = 22; som.fx('vupt2', 0.25, 1.1); k.nota(n, 0.3); void mexe.balanca(o, 0.06); });
  });
  // tronquinho com cogumelos que soltam pó brilhante
  const toco = em(grupo(em(tubo(0.3, 0.36, 0.36, tronco, 22), 0, 0.18, 0), em(tubo(0.27, 0.27, 0.02, 0xe6c189, 22), 0, 0.365, 0), ...([[-0.34, 0.16, 0.2, 0.9], [0.36, 0.12, 0.16, 0.7], [0.05, 0.37, 0, 1.1]] as const).map(([x, y, z, s]) => { const c = grupo(em(tubo(0.05, 0.065, 0.18, 0xfff3dc, 12), 0, 0.09, 0), em(bola(0.14, 0xe5483d, 1, 0.62, 1), 0, 0.19, 0), em(bola(0.03, 0xffffff, 1, 0.5, 1), 0.05, 0.27, 0.05), em(bola(0.025, 0xffffff, 1, 0.5, 1), -0.07, 0.255, 0.04)); c.scale.setScalar(s); return em(c, x, y > 0.3 ? y : 0, z); })), 0.5, 0, -1.55);
  k.coisa(toco, (o) => { som.fx('mole1', 0.4, 1.3); k.nota([0, 4, 7, 12][Math.floor(Math.random() * 4)], 0.3); mexe.solta('brilho', k.onde(0.5, 0.75, -1.4), 9, 0.04, 0.9, 1.3, 0, 1.1); void mexe.balanca(o, 0.05); });
  parado.add(em(modelo('n_fern', 0.5), -2.3, 0, -2.3), em(modelo('n_grass_a', 0.4), -0.45, 0, -2.1), em(modelo('n_flower_a', 0.3), 1.35, 0, -2.2), em(modelo('n_rock_a', 0.35), 2.3, 0, -1.9)); void g;
}

export function jardim(k: Kit): void {
  const { mexe, p, g, parado } = k, { som } = p, pedra = tinta(0xc9c3ba, 0.85), pau = tinta(PAU, 0.75, 'madeira');
  // fonte: a água corre sempre; no toque, dança
  const agua = new THREE.MeshStandardMaterial({ color: 0x58c6ea, transparent: true, opacity: 0.72, roughness: 0.1 });
  parado.add(em(aro(0.86, 0.13, pedra, 40), 0, 0.28, 0, 0, Math.PI / 2), em(tubo(0.95, 1.0, 0.28, pedra, 40), 0, 0.14, 0), em(tubo(0.13, 0.2, 1.0, pedra, 20), 0, 0.72, 0), em(tubo(0.46, 0.16, 0.16, pedra, 30), 0, 1.2, 0), em(aro(0.45, 0.05, pedra, 32), 0, 1.28, 0, 0, Math.PI / 2), em(tubo(0.06, 0.09, 0.28, pedra, 16), 0, 1.4, 0), em(bola(0.1, pedra), 0, 1.58, 0));
  parado.children.slice(-7).forEach((o) => { o.position.x += -0.95; o.position.z += -2.35; });
  const lamina = em(tubo(0.85, 0.85, 0.02, agua, 40), -0.95, 0.3, -2.35), alta = em(tubo(0.42, 0.42, 0.02, agua, 30), -0.95, 1.29, -2.35), jatos = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2, q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.02, 0, 0), V(0.24, 0.5, 0), V(0.4, -0.3, 0)), 12, 0.022, 6), agua); q.castShadow = false; return em(q, -0.95, 1.62, -2.35, a); });
  lamina.castShadow = alta.castShadow = false; let danca = 0; const fonte = grupo(lamina, alta, ...jatos); const base = em(tubo(1, 1, 1.9, new THREE.MeshBasicMaterial({ visible: false }), 12), -0.95, 0.95, -2.35); base.castShadow = base.receiveShadow = false; fonte.add(base);
  k.sempre((t, dt) => { danca = Math.max(0, danca - dt); const f = Math.min(1, danca); jatos.forEach((j, i) => { const s = 1 + Math.sin(t * 6 + i) * 0.03 + f * (0.55 + 0.5 * Math.sin(t * 7 + i * 1.05)); j.scale.set(1 + f * 0.25, s, 1 + f * 0.25); }); lamina.scale.setScalar(1 + Math.sin(t * 3) * 0.006); });
  k.coisa(fonte, () => { if (danca > 0.5) return; danca = 3.4; som.fx('agua1', 0.35); [0, 4, 7, 12, 7, 4].forEach((n, i) => som.fx('gloc', 0.2, 2 ** (n / 12), i * 0.42)); for (let i = 0; i < 4; i++) mexe.solta('agua', k.onde(-0.95 + sorte(0.8), 1.7, -2.1), 3, 0.035, 1.6, 0.9, 4, 1); });
  // canteiro: cada flor fecha e abre de novo com uma nota
  parado.add(em(caixa(2.3, 0.2, 0.5, pau, 0.05), 0.83, 0.1, -1.2), em(caixa(2.16, 0.05, 0.38, 0x6b4427, 0.02), 0.83, 0.2, -1.2));
  [0xe5483d, 0xff9f2e, 0xffd23f, 0xff8fb4, 0x9a6be0].forEach((cor, i) => {
    const x = -0.05 + i * 0.44, a = 0.5 + (i % 2) * 0.13, pets = Array.from({ length: 7 }, (_, j) => { const h = em(new THREE.Group(), 0, 0, 0, 0, 0, 0); h.rotation.y = (j / 7) * Math.PI * 2; const b = em(bola(0.085, cor, 1.5, 0.35, 0.85, 12), 0.13, 0, 0); h.add(b); return h; }), flor = em(grupo(em(bola(0.075, 0xffc928, 1, 0.6, 1), 0, 0.02, 0), ...pets), 0, a, 0, 0, 0.75), o = em(grupo(em(tubo(0.02, 0.026, a, 0x4f9c34, 8), 0, a / 2, 0), em(bola(0.07, 0x5cb03e, 1.6, 0.3, 0.7), 0.09, a * 0.42, 0, 0, 0, 0.5), flor), x, 0.2, -1.2);
    const abre = (s: number) => pets.forEach((h) => { h.rotation.z = (1 - s) * 1.15; }); abre(1);
    k.coisa(o, (q) => { k.nota([0, 2, 4, 7, 9][i], 0.45); void mexe.sozinho(q, async () => { await mexe.faz(0.35, (w) => abre(1 - suave(w))); mexe.solta('brilho', k.onde(x, a + 0.4, -1), 3, 0.035, 0.7); await mexe.faz(0.7, (w) => { const s = suave(w); abre(s + Math.sin(w * Math.PI) * 0.16); flor.scale.setScalar(1 + Math.sin(w * Math.PI) * 0.2); }); flor.scale.setScalar(1); }); });
  });
  // colmeia: as abelhas dão uma volta; uma vez por dia tem mel
  const col = em(grupo(...[0.34, 0.4, 0.36, 0.26].map((r, i) => em(bola(r, tinta(i % 2 ? 0xf2b53c : 0xe8a42e, 0.85), 1, 0.42, 1), 0, 0.14 + i * 0.2, 0)), em(tubo(0.1, 0.1, 0.03, 0x3a2012, 22), 0, 0.3, 0.375, 0, Math.PI / 2)), 1.45, 1.0, -2.5);
  parado.add(em(tubo(0.05, 0.06, 1.0, pau, 12), 1.15, 0.5, -2.55), em(tubo(0.05, 0.06, 1.0, pau, 12), 1.75, 0.5, -2.55), em(caixa(0.95, 0.07, 0.7, pau, 0.03), 1.45, 0.98, -2.5));
  const abelhas = Array.from({ length: 4 }, () => { const as = [-1, 1].map((s) => em(bola(0.045, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 0.7, 0.2, 1.3, 8), -0.01, 0.055, s * 0.05)), o = grupo(bola(0.055, 0xffd23f, 1.35, 1, 1, 12), em(aro(0.053, 0.013, 0x3a2012, 16), 0, 0, 0, Math.PI / 2), em(aro(0.045, 0.012, 0x3a2012, 16), -0.04, 0, 0, Math.PI / 2), em(bola(0.012, 0x22140c, 1, 1, 1, 8), 0.06, 0.015, 0.025), ...as); o.userData.as = as; o.traverse((q) => { q.castShadow = false; }); g.add(o); return o; }); let solta = 0;
  k.sempre((t, dt) => { solta = Math.max(0, solta - dt); const f = suave(Math.min(1, solta * 0.8)); abelhas.forEach((o, i) => { const a = t * (1.1 + i * 0.22) + i * 1.6, r = 0.5 + f * (0.55 + i * 0.12); o.position.set(1.45 + Math.cos(a) * r, 1.55 + i * 0.1 + Math.sin(t * 2.3 + i) * 0.12 + f * 0.25, -2.2 + Math.sin(a) * r * 0.45); o.rotation.y = -a - Math.PI / 2; (o.userData.as as THREE.Object3D[]).forEach((x, j) => { x.rotation.x = Math.sin(t * 60) * 0.5 * (j ? 1 : -1); }); }); });
  k.coisa(col, (o) => { solta = 4; som.fx('maraca', 0.16, 1.7); void mexe.balanca(o, 0.05); if (p.ganhaComida('mel', 'colmeia')) { som.brilho(); p.aviso('As abelhas deram um pote de mel!'); } });
  // regador: rega o canteiro
  const reg = em(grupo(em(tubo(0.2, 0.23, 0.32, 0x3fb3a8, 26), 0, 0.16, 0), em(tubo(0.03, 0.045, 0.42, 0x3fb3a8, 12), 0.33, 0.24, 0, 0, 0, -0.95), em(tubo(0.085, 0.04, 0.06, 0xffd23f, 18), 0.52, 0.37, 0, 0, 0, -0.95), em(aro(0.15, 0.022, 0x3fb3a8, 24, Math.PI * 1.1), -0.16, 0.27, 0, 0, 0, 1.3)), -2.15, 0, -1.1);
  k.coisa(reg, (o) => mexe.sozinho(o, async () => { const c = V(-2.15, 0, -1.1); let prox = 0; await mexe.faz(0.8, (q) => { const s = suave(q); o.position.set(c.x + 1.55 * s, 1.0 * s, c.z); o.rotation.z = -0.55 * s; }); som.fx('chuveiro', 0.3, 1.3); await mexe.faz(2.2, (q, t) => { o.position.x = c.x + 1.55 + q * 1.9; if (t > prox) { prox = t + 0.05; mexe.solta('agua', k.onde(o.position.x + 0.6, 1.02, c.z), 2, 0.024, -0.5, 0.6, 5, 0.3); } }); await mexe.faz(0.9, (q) => { const s = 1 - suave(q); o.position.set(c.x + 3.45 * s, Math.max(0, 1.0 * s), c.z + Math.sin(q * Math.PI) * 0.5); o.rotation.z = -0.55 * s; }); som.brilho(); p.premia('regador'); }));
  parado.add(em(modelo('n_bush_a', 0.45), 2.35, 0, -2.9), em(modelo('n_flower_b', 0.3), 0.35, 0, -1.9), em(modelo('n_rock_b', 0.3), -2.2, 0, -2.4), fio([V(0.2, 0.02, -1.75), V(0.9, 0.02, -1.62), V(1.6, 0.02, -1.8)], 0.02, 0x8fc46a));
}
