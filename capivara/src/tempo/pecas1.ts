/** Peças das épocas antigas: dinossauros, Egito e o muro. */
import * as THREE from 'three';
import { estrela, Obra } from '../festas/obra';
import { quadro } from '../vivo/pecas';

const { PI, sin, cos, abs, max, min } = Math;
export const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const parte = (pai: THREE.Object3D, f: (o: Obra) => void, x = 0, y = 0, z = 0): THREE.Group => { const g = faz(f); g.position.set(x, y, z); pai.add(g); return g; };

/* ---------- dinossauros ---------- */
export type Tipo = 'pescoco' | 'chifre' | 'placa';
export interface Dino { g: THREE.Group; tipo: Tipo; /** Onde fica o focinho agora. */ boca(v: THREE.Vector3): THREE.Vector3; /** Pescoço: 0 lá embaixo, 1 lá no alto. */ alto(k: number): void; /** Mastiga. */ come(seg?: number): void; pula(): void; anda: number; passo(dt: number): void }
const olhos = (o: Obra, x: number, y: number, z: number, r: number): void => { for (const l of [-1, 1]) o.cor(0xffffff, 0.3).bola(r, x * l, y, z, 0.75, 1, 0.75, 0, 0.5 * l, 0, 18).cor(0x2a1c1a, 0.15).bola(r * 0.66, (x + r * 0.28) * l, y, z + r * 0.38, 0.75, 1, 0.75, 0, 0.5 * l, 0, 16).cor(0xffffff, 0.1, 'liso', 0.5).bola(r * 0.2, (x + r * 0.3) * l, y + r * 0.3, z + r * 0.92, 1, 1, 0.6, 0, 0, 0, 8); };
const sorriso = (o: Obra, y: number, z: number, w: number): void => { o.cor(0x5a2f2c, 0.8).fio([[-w, y + w * 0.4, z - w * 0.35], [-w * 0.5, y, z], [w * 0.5, y, z], [w, y + w * 0.4, z - w * 0.35]], w * 0.075, 14); };
/** Um dinossauro fofo de pé no chão, virado para a frente (+z). Filhote: cabeça grande e corpo curtinho. */
export function dino(tipo: Tipo, cor: number, claro: number, bebe = false): Dino {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo); const escura = new THREE.Color(cor).multiplyScalar(0.8).getHex(), perna = bebe ? 0.3 : 0.52, Y = perna + (bebe ? 0.24 : 0.4), L = bebe ? 0.42 : 0.68, F = bebe ? 1.0 : tipo === 'pescoco' ? 1.35 : 1.25;
  parte(corpo, (o) => {
    o.cor(cor, 0.85).bola(L, 0, Y, 0, 0.86, tipo === 'placa' ? 0.92 : 0.8, F, 0, 0, 0, 30).cor(claro, 0.9).bola(L * 0.86, 0, Y - L * 0.16, L * 0.12, 0.84, 0.76, F * 0.97, 0, 0, 0, 26);
    for (let i = 0; i < 7; i++) { const a = i * 1.7; o.cor(escura, 0.9).bola(L * (0.1 + (i % 3) * 0.03), sin(a) * L * 0.6, Y + L * 0.5 + cos(a) * 0.03, -L * 0.8 + i * L * 0.24, 1, 0.5, 1, 0, 0, -sin(a) * 0.8, 10); }
    if (tipo === 'placa') for (let i = 0; i < 6; i++) { const k = i / 5, z = L * (0.95 - k * 1.95), h = L * (0.34 + sin(k * PI) * 0.42), y = Y + L * 0.86 * Math.sqrt(max(0, 1 - (z / (L * F)) ** 2)); const s = new THREE.Shape(); s.moveTo(0, h); s.quadraticCurveTo(h * 0.62, h * 0.42, h * 0.3, -h * 0.12); s.lineTo(-h * 0.3, -h * 0.12); s.quadraticCurveTo(-h * 0.62, h * 0.42, 0, h); o.cor(i % 2 ? 0xf2a15a : 0xf6bd62, 0.7).forma(s, 0.05, i % 2 ? 0.05 : -0.05, y - 0.02, z, 0, PI / 2 - 0.25, 0, 1, 0.02, 8); }
  });
  const patas = ([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const).map(([l, f]) => parte(corpo, (o) => { const r = bebe ? 0.13 : 0.19; o.cor(cor, 0.88).tubo(r, r * 1.05, perna + 0.12, 0, -perna, 0, 0, 0, 0, 18).bola(r * 1.18, 0, -perna + r * 0.42, 0.03, 1, 0.55, 1.1, 0, 0, 0, 16); for (const q of [-1, 0, 1]) o.cor(claro, 0.7).bola(r * 0.27, q * r * 0.55, -perna + r * 0.3, r * 1.06, 1, 0.9, 0.7, 0, 0, 0, 8); }, l * L * 0.52, perna, f * L * F * 0.56));
  const rabo = parte(corpo, (o) => { const n = 9, C = bebe ? 0.42 : tipo === 'pescoco' ? 1.35 : 0.95; for (let i = 0; i < n; i++) { const k = i / (n - 1); o.cor(cor, 0.85).bola(L * (0.44 - k * 0.36), 0, -k * L * 0.42 + k * k * L * 0.34, -k * C, 1, 1, 1.5, 0, 0, 0, 16); } if (tipo === 'placa' && !bebe) for (const l of [-1, 1]) o.cor(0xfff0d8, 0.6).tubo(0.004, 0.045, 0.26, 0.05 * l, -0.02, -C * 0.9, 0, 0, -0.9 * l, 10).tubo(0.004, 0.04, 0.22, 0.05 * l, -0.02, -C, 0, 0, -0.9 * l, 10); }, 0, Y + L * 0.02, -L * F * 0.72);
  // a cabeça: na ponta do pescoço comprido, ou logo na frente do corpo
  const cabeca = new THREE.Group(), elos: THREE.Group[] = [], H = bebe ? 0.3 : tipo === 'pescoco' ? 0.3 : tipo === 'chifre' ? 0.46 : 0.3;
  if (tipo === 'pescoco') { const n = bebe ? 3 : 7, E = bebe ? 0.15 : 0.27, r0 = bebe ? 0.19 : 0.27, r1 = bebe ? 0.15 : 0.15; let pai: THREE.Object3D = corpo; for (let i = 0; i < n; i++) { const e = new THREE.Group(), k = i / n; e.position.set(0, i ? E : Y + L * 0.22, i ? 0 : L * F * 0.68); pai.add(e); parte(e, (o) => { const r = r0 + (r1 - r0) * k; o.cor(cor, 0.85).capsula(r, E * 1.05, 0, E * 0.5, 0).cor(claro, 0.9).capsula(r * 0.8, E * 1.05, 0, E * 0.5, r * 0.28); }); elos.push(e); pai = e; } cabeca.position.y = E; pai.add(cabeca); }
  else { cabeca.position.set(0, Y + (tipo === 'chifre' ? 0.12 : -0.02) * (bebe ? 0.8 : 1), L * F * (tipo === 'chifre' ? 0.98 : 1.05)); corpo.add(cabeca); parte(corpo, (o) => o.cor(cor, 0.85).bola(L * 0.5, 0, Y, L * F * 0.8, 0.8, 0.8, 0.9, 0, 0, 0, 18)); }
  parte(cabeca, (o) => {
    o.cor(cor, 0.82).bola(H, 0, 0, 0, 0.95, 0.88, 1.05, 0, 0, 0, 26).bola(H * 0.72, 0, -H * 0.18, H * 0.72, 0.95, 0.74, 0.95, 0, 0, 0, 24).cor(claro, 0.9).bola(H * 0.62, 0, -H * 0.34, H * 0.72, 0.92, 0.6, 0.95, 0, 0, 0, 20);
    for (const l of [-1, 1]) { o.cor(escura, 0.7).bola(H * 0.07, l * H * 0.26, H * 0.12, H * 1.3, 1, 0.8, 0.6, 0, 0, 0, 8).cor(0xf59a94, 0.9).bola(H * 0.17, l * H * 0.66, -H * 0.18, H * 0.78, 0.5, 0.8, 1, 0, 0, 0, 10); }
    olhos(o, H * 0.56, H * 0.34, H * 0.62, H * (bebe ? 0.33 : 0.29)); sorriso(o, -H * 0.36, H * 1.36, H * 0.4);
    if (tipo === 'chifre') {
      const s = new THREE.Shape(), R = H * 1.5; for (let i = 0; i <= 44; i++) { const a = -0.55 + (i / 44) * (PI + 1.1), k = R * (1 + abs(sin(i * 0.5)) * 0.07); if (i) s.lineTo(cos(a) * k, sin(a) * k); else s.moveTo(cos(a) * k, sin(a) * k); } s.closePath();
      o.cor(0xf2b45c, 0.8).forma(s, 0.09, 0, H * 0.1, -H * 0.42, -0.25, 0, 0, 1, 0.03, 8).cor(cor, 0.85).forma(s, 0.07, 0, H * 0.12, -H * 0.3, -0.25, 0, 0, 0.82, 0.03, 8);
      for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.61; o.cor(claro, 0.9).bola(H * 0.17, cos(a) * R * 0.62, H * 0.14 + sin(a) * R * 0.62, -H * 0.12 - sin(a) * 0.05, 1, 1, 0.3, 0, 0, 0, 12); }
      if (!bebe) for (const l of [-1, 1]) o.cor(0xfff3dc, 0.5).tubo(0.004, H * 0.13, H * 0.92, l * H * 0.42, H * 0.66, H * 0.5, 0.62, 0, -l * 0.16, 14); o.cor(0xfff3dc, 0.5).tubo(0.004, H * 0.12, H * (bebe ? 0.24 : 0.4), 0, H * 0.18, H * 1.18, 0.4, 0, 0, 12);
    }
  });
  g.traverse((o) => { o.castShadow = true; });
  let t = Math.random() * 9, mast = 0, salto = 9, k0 = 0.62, k1 = 0.62, passada = 0;
  const d: Dino = {
    g, tipo, anda: 0, boca: (v) => cabeca.getWorldPosition(v).add(new THREE.Vector3(0, -H * 0.2, H * 1.3).applyQuaternion(cabeca.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(g.scale.x)),
    alto: (k) => { k1 = min(1, max(0, k)); }, come: (s = 1.6) => { mast = s; }, pula: () => { salto = 0; },
    passo(dt) {
      t += dt; mast = max(0, mast - dt); salto += dt; k0 += (k1 - k0) * min(1, dt * 7); passada += dt * 7 * d.anda;
      patas.forEach((p, i) => { p.rotation.x = sin(passada + (i === 0 || i === 3 ? 0 : PI)) * 0.42 * d.anda; }); rabo.rotation.y = sin(t * 1.5) * 0.28; rabo.rotation.x = sin(t * 0.9) * 0.05; corpo.scale.y = 1 + sin(t * 2) * 0.012;
      const s = min(1, salto / 0.8); corpo.position.y = abs(sin(s * PI * 2)) * (bebe ? 0.2 : 0.12) * (1 - s) + abs(sin(passada)) * 0.03 * d.anda;
      if (elos.length) { const total = bebe ? 0.55 : 1.75 - k0 * 1.6; elos.forEach((e, i) => { e.rotation.x = (i ? 0.5 : 1.6) * (total / (elos.length + 0.6)) + sin(t * 1.1 + i * 0.5) * 0.012; }); let soma = 0; for (const e of elos) soma += e.rotation.x; cabeca.rotation.x = -soma + 0.08 + sin(t * 11) * 0.09 * min(1, mast * 3); cabeca.rotation.y = sin(t * 0.7) * 0.16; }
      else { cabeca.rotation.x = sin(t * 0.9) * 0.05 + sin(t * 11) * 0.09 * min(1, mast * 3); cabeca.rotation.y = sin(t * 0.7) * 0.2; }
    },
  };
  d.passo(0.001); return d;
}
/** Vulcão mansinho ao longe, com fumaça que balança. */
export const vulcao = (): THREE.Group => faz((o) => {
  o.cor(0x8f7a6c, 1, 'pedra').torno([[4.2, 0], [3.0, 1.0], [1.9, 2.3], [1.15, 3.5], [0.9, 3.72]], 0, 0, 0, 30).cor(0x7a665a, 1, 'pedra').torno([[0.9, 3.7], [0.72, 3.6], [0.4, 3.4], [0.001, 3.35]], 0, 0, 0, 24).cor(0xf08a4a, 0.6, 'liso', 0.55).torno([[0.68, 3.58], [0.4, 3.5], [0.001, 3.48]], 0, 0, 0, 22);
  for (const [x, a, l] of [[0.3, 0.32, 1.3], [-0.42, -0.3, 0.9]] as const) o.cor(0xf08a4a, 0.6, 'liso', 0.5).capsula(0.09, l, x * 1.9, 3.1 - l * 0.35, 1.05 + l * 0.2, -0.52, 0, a);
  for (let i = 0; i < 6; i++) o.cor(0xeee4dc, 1, 'liso', 0.12, i * 0.2, 0.6).bola(0.42 + i * 0.12, sin(i * 1.7) * 0.32 + i * 0.12, 4.0 + i * 0.52, 0, 1.15, 0.85, 0.8, 0, 0, 0, 16);
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; o.cor(o.um([0x6f9a4a, 0x7daa52]), 1, 'palha').bola(0.6 + (i % 3) * 0.2, cos(a) * 3.9, 0.1, sin(a) * 3.9, 1.3, 0.6, 1, 0, 0, 0, 14); }
});
/** Planta grandona de folhas que caem para os lados. */
export const samambaia = (alto = 1, cor = 0x5c9c3f, n = 9): THREE.Group => faz((o) => { for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + (i % 2) * 0.3, c = cos(a), s = sin(a), r = alto * (0.7 + (i % 3) * 0.12); o.cor(cor, 0.9, 'liso', 0, 0, 0.5).varia(0.12); for (let k = 0; k < 7; k++) { const q = k / 6, y = alto * (0.12 + sin(q * PI * 0.72) * 0.72), d = r * q; o.bola(0.13 * alto * (1.15 - q * 0.75), c * d, y, s * d, 1.5, 0.22, 0.95, 0, -a, -0.9 + q * 1.7, 10); } } });
/** Árvore de tronco liso com um tufo no alto; o tufo é o que o pescoçudo come. */
export const coqueiroAntigo = (h: number, giro = 0): THREE.Group => faz((o) => { const n = Math.ceil(h / 0.24); for (let i = 0; i < n; i++) { const k = i / n; o.cor(i % 2 ? 0x9a7048 : 0x8a6240, 0.95, 'madeira').tubo(0.115 - k * 0.03, 0.13 - k * 0.03, 0.26, sin(k * 1.4 + giro) * 0.12 * k, i * 0.24, 0, 0, 0, 0, 14); } const X = sin(1.4 + giro) * 0.12; for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2, c = cos(a), s = sin(a); o.cor(o.um([0x5c9c3f, 0x6cae48, 0x4e8a38]), 0.9, 'liso', 0, 0, 0.7); for (let k = 0; k < 5; k++) { const q = k / 4; o.bola(0.13 * (1.1 - q * 0.6), X + c * (0.1 + q * 0.62), h + 0.1 + sin(q * 2.5) * 0.24 - q * 0.22, s * (0.1 + q * 0.62), 1.55, 0.25, 0.8, 0, -a, 0.6 - q * 1.6, 10); } } });
export const folhona = (): THREE.Group => faz((o) => { const s = new THREE.Shape(); s.moveTo(0, -0.2); s.quadraticCurveTo(0.24, -0.02, 0, 0.3); s.quadraticCurveTo(-0.24, -0.02, 0, -0.2); for (const a of [-0.7, 0, 0.7]) o.cor(0x79c04c, 0.7, 'liso', 0.08).forma(s, 0.02, sin(-a) * 0.12, 0, abs(a) * 0.03, 0, 0, a, 1, 0.015, 10); o.cor(0x5a8f36, 0.8).bola(0.05, 0, -0.17, 0.02); });
/** Lembrança: a concha antiga marcada na pedra. */
export const fossil = (): THREE.Group => faz((o) => {
  // a pedra achatada com os ossinhos de um pescoçudo dentro
  o.cor(0xb99c72, 1, 'pedra').bola(0.46, 0, 0.42, 0, 1.12, 0.95, 0.26, 0, 0, 0, 34).cor(0xa88a60, 1, 'pedra').bola(0.4, 0, 0.42, 0.035, 1.1, 0.9, 0.24, 0, 0, 0, 32); const O = 0xf7edd6, Z = 0.14, Y = 0.42;
  o.cor(O, 0.8).fio([[-0.36, Y - 0.13, Z - 0.03], [-0.24, Y - 0.03, Z], [-0.05, Y + 0.04, Z + 0.005], [0.1, Y + 0.02, Z + 0.005], [0.19, Y + 0.12, Z], [0.21, Y + 0.24, Z - 0.03]], 0.017, 34); for (let i = 0; i < 9; i++) { const k = i / 8; o.bola(0.025, -0.28 + k * 0.36, Y - 0.055 + sin(k * 2.6) * 0.1, Z + 0.008, 1, 1, 0.7, 0, 0, 0, 9); }
  for (let i = 0; i < 4; i++) { const x = -0.12 + i * 0.062; o.fio([[x, Y + 0.03, Z + 0.01], [x + 0.025, Y - 0.05, Z + 0.02], [x - 0.005, Y - 0.12, Z + 0.005]], 0.011, 10); } for (const x of [-0.16, 0.11]) o.barra([x, Y - 0.01, Z], [x + 0.015, Y - 0.24, Z - 0.02], 0.02, 0.016, 8).bola(0.028, x + 0.02, Y - 0.25, Z - 0.02, 1.4, 0.7, 0.7, 0, 0, 0, 9);
  o.bola(0.06, 0.24, Y + 0.255, Z - 0.03, 1.35, 0.85, 0.6, 0, 0, -0.25, 16).cor(0xa88a60, 1).bola(0.017, 0.245, Y + 0.27, Z + 0.008, 1, 1, 0.6, 0, 0, 0, 8);
});

/** Um vidrinho com um pouquinho da primeira luz. */
export const vidrinho = (): THREE.Group => faz((o) => { o.cor(0xffe08a, 0.4, 'liso', 0.6).torno([[0.001, 0.02], [0.19, 0.02], [0.23, 0.08], [0.23, 0.34], [0.17, 0.42], [0.13, 0.45], [0.001, 0.45]], 0, 0, 0, 30).cor(0xe9f7ff, 0.08, 'liso', 0.1); for (const y of [0.05, 0.4]) o.aro(y < 0.2 ? 0.215 : 0.185, 0.022, 0, y, 0, PI / 2, 0, 0, PI * 2, 34); o.cor(0xc08a52, 0.95, 'madeira').tubo(0.125, 0.115, 0.13, 0, 0.45, 0, 0, 0, 0, 22).cor(0xe0604c, 0.9, 'pano').aro(0.145, 0.018, 0, 0.45, 0, PI / 2, 0, 0, PI * 2, 26); o.cor(0xffb52e, 0.45, 'liso', 0.7).forma(estrela(5, 0.52), 0.3, 0, 0.24, 0.2, 0, 0, 0, 0.13, 0.1, 6); for (let i = 0; i < 6; i++) { const a = i * 1.05; o.cor(0xffffff, 0.4, 'liso', 1).bola(0.013 + (i % 2) * 0.008, cos(a) * 0.165, 0.235 + sin(a) * 0.155, 0.175, 1, 1, 0.6, 0, 0, 0, 8); } o.halo(0, 0.25, 0.1, 0xffe08a, 1.3, 0, 0.55); });

/* ---------- Egito ---------- */
const AREIA = [0xe9cb8f, 0xe2c081, 0xefd49c];
export const piramide = (r: number, camadas = 13): THREE.Group => faz((o) => { const h = (r * 1.25) / camadas; for (let i = 0; i < camadas; i++) { const w = r * 2 * (1 - i / camadas); o.cor(AREIA[i % 3], 1, 'pedra').cubo(w, h * 1.02, w, 0, i * h, 0, 0, 0, 0, 0.02); } o.cor(0xf3c95a, 0.45, 'liso', 0.12).tubo(0.001, r * 0.11, h * 1.7, 0, camadas * h, 0, 0, PI / 4, 0, 4); });
/** A esfinge que tem cara de capivara. */
export const esfinge = (): THREE.Group => faz((o) => {
  const P = 0xe6c688, S = 0xcfa869; o.cor(P, 1, 'pedra').cubo(1.15, 0.7, 2.1, 0, 0, -0.75, 0, 0, 0, 0.2); for (const l of [-1, 1]) o.cor(P, 1, 'pedra').cubo(0.36, 0.3, 1.25, 0.4 * l, 0, 0.75, 0, 0, 0, 0.1).cor(S, 1, 'pedra').cubo(0.05, 0.06, 0.05, 0.32 * l, 0.12, 1.36).cubo(0.05, 0.06, 0.05, 0.48 * l, 0.12, 1.36);
  o.cor(P, 1, 'pedra').bola(0.5, 0, 0.95, 0.12, 1, 1.05, 0.9, 0, 0, 0, 24); const s = new THREE.Shape(); s.moveTo(-0.34, 0.55); s.quadraticCurveTo(0, 0.74, 0.34, 0.55); s.lineTo(0.72, -0.55); s.lineTo(-0.72, -0.55); s.closePath();
  o.cor(S, 1, 'pedra').forma(s, 0.34, 0, 1.16, 0.04, 0, 0, 0, 1, 0.05); for (let i = 0; i < 5; i++) o.cor(0xb98f52, 1, 'pedra').cubo(0.9 + i * 0.1, 0.035, 0.02, 0, 1.08 - i * 0.12, 0.27, 0, 0, 0, 0.005);
  o.cor(P, 1, 'pedra').bola(0.4, 0, 1.32, 0.26, 0.98, 1, 0.85, 0, 0, 0, 26).bola(0.27, 0, 1.2, 0.55, 1, 0.85, 0.85, 0, 0, 0, 22); for (const l of [-1, 1]) o.cor(0x7d5c34, 0.9).bola(0.045, 0.19 * l, 1.44, 0.56, 1.1, 0.9, 0.5, 0, 0, 0, 12).bola(0.03, 0.08 * l, 1.3, 0.77, 1, 0.8, 0.5, 0, 0, 0, 8).cor(P, 1, 'pedra').bola(0.09, 0.31 * l, 1.66, 0.2, 1, 1, 0.6, 0, 0, 0, 12); o.cor(0x7d5c34, 0.9).fio([[-0.1, 1.12, 0.74], [0, 1.08, 0.77], [0.1, 1.12, 0.74]], 0.014, 10);
});
export const palmeira = (h = 1.9, giro = 0): THREE.Group => faz((o) => { const n = 9, X = (k: number): number => sin(giro) * 0.42 * k * k; for (let i = 0; i < n; i++) { const k = i / n; o.cor(i % 2 ? 0xa9804f : 0x966f42, 0.95, 'madeira').tubo(0.1 - k * 0.03, 0.125 - k * 0.03, h / n + 0.03, X(k), (i * h) / n, 0, 0, 0, -sin(giro) * 0.3 * k, 12); } for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2, c = cos(a), s = sin(a); o.cor(o.um([0x5f9d46, 0x6fae50]), 0.9, 'liso', 0, 0, 0.7); for (let k = 0; k < 6; k++) { const q = k / 5; o.bola(0.12 * (1.1 - q * 0.65), X(1) + c * (0.06 + q * 0.75), h + sin(q * 2.4) * 0.22 - q * q * 0.34, s * (0.06 + q * 0.75), 1.6, 0.22, 0.7, 0, -a, 0.7 - q * 1.9, 9); } } for (let i = 0; i < 4; i++) o.cor(0xb5642e, 0.6).bola(0.07, X(1) + cos(i * 1.6) * 0.12, h - 0.1, sin(i * 1.6) * 0.12, 1, 1.15, 1, 0, 0, 0, 10); });
/** Os desenhos que viram letra (o alfabeto que os museus ensinam, com o pássaro no A). */
const TRACOS: Record<string, (c: CanvasRenderingContext2D) => void> = {
  A: (c) => { const p = new Path2D('M14 70C26 68 34 66 40 60C26 54 24 34 40 26C44 14 62 14 64 27L76 32L64 37C66 52 78 66 92 82C74 82 58 78 50 70L50 84M58 74L58 84M44 84L64 84'); c.fill(new Path2D('M16 70C26 68 34 66 40 60C26 54 24 34 40 26C44 14 62 14 64 27L76 32L64 37C66 52 78 66 92 82C74 82 58 78 50 70Z')); c.stroke(p); c.fillStyle = '#fbe6b4'; c.beginPath(); c.arc(54, 25, 3.4, 0, 7); c.fill(); },
  B: (c) => { c.fill(new Path2D('M38 14L60 14L58 60C66 68 82 70 88 78L88 84L36 84Z')); },
  C: (c) => { c.fill(new Path2D('M14 48L86 48C84 74 66 84 50 84C34 84 16 74 14 48Z')); c.lineWidth = 7; c.stroke(new Path2D('M30 48C28 18 72 18 70 48')); },
  D: (c) => { c.fill(new Path2D('M12 44C20 36 34 36 44 40L82 38C90 38 90 47 82 47L88 48C95 49 94 57 87 57L84 57C91 59 89 67 82 66L78 66C83 69 80 75 74 74L40 72C28 72 18 68 12 62Z')); c.lineWidth = 6; c.stroke(new Path2D('M34 42C38 30 48 26 56 26')); },
  E: (c) => { for (const x of [0, 30]) { c.fill(new Path2D(`M${30 + x} 84L${30 + x} 40C${18 + x} 30 ${22 + x} 14 ${36 + x} 12C${46 + x} 22 ${44 + x} 34 ${36 + x} 40L${36 + x} 84Z`)); } },
  I: (c) => { c.fill(new Path2D('M44 86L44 44C28 32 34 14 52 10C66 22 64 38 53 44L53 86Z')); },
  J: (c) => { c.lineWidth = 11; c.stroke(new Path2D('M20 84L64 84C84 82 78 64 62 62C44 60 42 44 46 30')); c.fill(new Path2D('M34 34C30 18 42 8 54 12C66 16 64 34 56 42C50 46 38 44 34 34Z')); },
  O: (c) => { c.lineWidth = 9; c.beginPath(); c.arc(50, 38, 24, 0, 7); c.stroke(); c.stroke(new Path2D('M42 60C36 74 30 82 20 86M58 60C64 74 70 82 80 86')); },
  P: (c) => { c.fillRect(22, 24, 56, 56); c.fillStyle = '#e9cb8f'; for (let i = 0; i < 3; i++) c.fillRect(30, 33 + i * 15, 40, 5); },
  R: (c) => { c.fill(new Path2D('M8 50C26 24 74 24 92 50C74 76 26 76 8 50Z')); c.fillStyle = '#e9cb8f'; c.fill(new Path2D('M20 50C36 40 64 40 80 50C64 60 36 60 20 50Z')); },
  S: (c) => { c.lineWidth = 12; c.stroke(new Path2D('M36 86L36 32C36 14 62 14 62 32L62 58')); },
  T: (c) => { c.fill(new Path2D('M14 70C14 26 86 26 86 70Z')); c.fillStyle = '#e9cb8f'; for (const x of [34, 50, 66]) c.fillRect(x - 2, 46, 4, 14); },
  V: (c) => { c.lineWidth = 10; c.stroke(new Path2D('M10 70C24 50 34 82 50 66C64 52 68 40 80 40')); c.fill(new Path2D('M72 46C70 32 88 28 92 40C92 50 78 54 72 46Z')); c.lineWidth = 5; c.stroke(new Path2D('M78 34L74 22M86 32L88 20')); },
  Z: (c) => { c.fillRect(8, 45, 84, 11); c.fillRect(36, 36, 9, 29); c.fillRect(55, 36, 9, 29); },
};
export const LETRAS_EGITO = Object.keys(TRACOS);
/** Pinta um desenho num quadradinho. */
export function hiero(c: CanvasRenderingContext2D, letra: string, w: number, tinta = '#5a3a24', forca = 1): void { c.save(); c.globalAlpha = forca; c.scale(w / 100, w / 100); c.fillStyle = c.strokeStyle = tinta; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; TRACOS[letra](c); c.restore(); }
export const hieroUrl = (letra: string): string => { const cv = document.createElement('canvas'); cv.width = cv.height = 96; hiero(cv.getContext('2d')!, letra, 96); return cv.toDataURL(); };
/** Bloco de pedra com o desenho na frente. O centro fica no zero. */
export function bloco(letra: string, i = 0): THREE.Group { const g = faz((o) => o.cor(AREIA[i % 3], 1, 'pedra').cubo(0.5, 0.5, 0.22, 0, -0.25, 0, 0, 0, 0, 0.05)); const q = quadro(0.4, 0.4, (c, w) => hiero(c, letra, w)); q.refaz(1); q.g.position.z = 0.116; g.add(q.g); g.userData.solta = q.g.userData.solta; return g; }
export interface Porta { g: THREE.Group; vagas: THREE.Vector3[]; porta: THREE.Group; /** Mostra o desenho (ou a letra) que falta em cada lugar; `letra` acende quando acerta. */ escreve(palavra: string, modo: 'desenho' | 'letra'): void; acende(i: number): void; solta(): void }
export const PASSO_LETRA = 0.62, ALTO_LETRA = 2.12;
/** A parede do celeiro de José, com os lugares da palavra em cima da porta. */
export function paredeEgito(): Porta {
  const g = faz((o) => {
    for (let y = 0; y < 7; y++) for (let i = 0; i < 8; i++) { const x = -2.45 + i * 0.7 + (y % 2) * 0.35 - 0.17, Y = y * 0.42; if (abs(x) < 0.86 && Y < 1.5) continue; o.cor(o.um(AREIA), 1, 'pedra').varia(0.04).cubo(0.69, 0.41, 0.5, x, Y, 0, 0, 0, 0, 0.03); }
    for (const l of [-1, 1]) o.cor(0xd9b777, 1, 'pedra').cubo(0.24, 1.62, 0.62, 0.68 * l, 0, 0.02, 0, 0, 0, 0.04).cor(0x3f8f9a, 0.8).cubo(0.13, 1.2, 0.02, 0.68 * l, 0.2, 0.34).cor(0xd8603f, 0.8).cubo(0.13, 0.08, 0.024, 0.68 * l, 0.5, 0.34).cubo(0.13, 0.08, 0.024, 0.68 * l, 0.95, 0.34); o.cor(0xd9b777, 1, 'pedra').cubo(1.7, 0.2, 0.64, 0, 1.56, 0.02, 0, 0, 0, 0.04);
    o.cor(0xd9b777, 1, 'pedra').cubo(6.1, 0.24, 0.72, 0, 2.92, 0, 0, 0, 0, 0.05); for (let i = 0; i < 15; i++) o.cor([0x3f8f9a, 0xd8603f, 0xf0c04e][i % 3], 0.8).cubo(0.24, 0.13, 0.03, -2.66 + i * 0.38, 2.98, 0.36, 0, 0, 0, 0.01);
    // dentro: escuro quentinho com montes de trigo
    o.cor(0x7a5230, 1).cubo(1.3, 1.6, 0.04, 0, 0, -0.9).cubo(0.05, 1.6, 0.9, -0.62, 0, -0.45).cubo(0.05, 1.6, 0.9, 0.62, 0, -0.45);
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = Math.sqrt(i / 70) * 0.5; o.cor(o.um([0xe9b949, 0xf2cb62, 0xd9a53a]), 0.9, 'palha', 0.16).bola(0.075, cos(a) * r, 0.06 + (0.62 - r) * 0.95, -0.45 + sin(a) * r * 0.55, 1, 0.8, 1, 0, a, 0, 8); }
  });
  const porta = faz((o) => { o.cor(0xb98a52, 0.95, 'madeira').cubo(1.12, 1.54, 0.1, 0, 0, 0, 0, 0, 0, 0.03); for (const y of [0.25, 1.15]) o.cor(0xd8a43c, 0.4).cubo(1.12, 0.09, 0.12, 0, y, 0, 0, 0, 0, 0.01); o.cor(0xd8a43c, 0.35).aro(0.12, 0.025, 0, 0.74, 0.08); o.cor(0xf3c95a, 0.4, 'liso', 0.1).bola(0.17, 0, 0.74, 0.03, 1, 1, 0.35, 0, 0, 0, 20); }); porta.position.z = 0.16; g.add(porta);
  const vagas: THREE.Vector3[] = [], vaos: { q: ReturnType<typeof quadro>; letra: string; modo: string; k: number }[] = [];
  const pinta = (v: typeof vaos[number]): void => { v.q.refaz(1); };
  const larga = (): void => { for (const v of vaos.splice(0)) { v.q.g.removeFromParent(); (v.q.g.userData.solta as () => void)(); } vagas.length = 0; };
  return {
    g, porta, vagas, solta: larga,
    escreve(palavra, modo) { larga(); const l = [...palavra], n = l.length; l.forEach((letra, i) => { const X = (i - (n - 1) / 2) * PASSO_LETRA, v = { q: null as never as ReturnType<typeof quadro>, letra, modo, k: 0 }; v.q = quadro(0.58, 0.84, (c, w, h) => { c.fillStyle = v.k ? '#ffe6a0' : '#a97f4d'; c.beginPath(); c.roundRect(w * 0.03, h - w * 0.97, w * 0.94, w * 0.94, w * 0.12); c.fill(); if (!v.k && v.modo === 'desenho') { c.save(); c.translate(w * 0.13, h - w * 0.87); hiero(c, v.letra, w * 0.74, '#7a5630', 0.55); c.restore(); } if (v.k || v.modo === 'letra') { c.fillStyle = v.k ? '#8a3f1c' : '#fff3d0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 ${w * (v.k ? 0.46 : 0.62)}px 'Lilita One', sans-serif`; c.fillText(v.letra, w / 2, v.k ? h * 0.15 : h - w * 0.48); } }, 170); v.q.g.position.set(X, ALTO_LETRA + 0.13, 0.27); g.add(v.q.g); vaos.push(v); pinta(v); vagas.push(new THREE.Vector3(X, ALTO_LETRA, 0.36)); }); },
    acende(i) { vaos[i].k = 1; pinta(vaos[i]); },
  };
}
export const papiro = (letra = ''): THREE.Group => { const g = faz((o) => { o.cor(0xf0dcae, 0.95, 'palha').cubo(0.62, 0.62, 0.02, 0, 0.1, 0, 0, 0, 0, 0.006); for (const y of [0.1, 0.72]) o.cor(0xd9b777, 0.9, 'palha').tubo(0.055, 0.055, 0.72, -0.36, y, 0, 0, 0, -PI / 2, 14).cor(0xb5642e, 0.6).bola(0.065, -0.37, y, 0).bola(0.065, 0.37, y, 0); }); if (letra) { const q = quadro(0.46, 0.46, (c, w) => hiero(c, letra, w)); q.refaz(1); q.g.position.set(0, 0.41, 0.016); g.add(q.g); } return g; };

/* ---------- o muro ---------- */
const PEDRAS = [0xd9c49c, 0xcfb88c, 0xe2cfa8, 0xc6ae84];
export const pedraDoMuro = (i: number, w = 0.84): THREE.Group => faz((o) => o.cor(PEDRAS[i % 4], 1, 'pedra').cubo(w, 0.4, 0.42, 0, 0, 0, 0, 0, 0, 0.07).cor(0xb39a70, 1, 'pedra').bola(0.05, -w * 0.25, 0.28, 0.21, 1.6, 0.6, 0.25, 0, 0, 0, 8).bola(0.04, w * 0.22, 0.14, 0.21, 1.4, 0.7, 0.25, 0, 0, 0, 8));
export const LARGO_PEDRA = 0.84;
/** O pedaço caído, com as duas torres. As pedras que faltam entram depois. */
export const muroCaido = (): THREE.Group => faz((o) => {
  for (let i = 0; i < 4; i++) o.cor(PEDRAS[(i + 1) % 4], 1, 'pedra').cubo(LARGO_PEDRA - 0.02, 0.4, 0.44, (i - 1.5) * LARGO_PEDRA, 0, 0, 0, 0, 0, 0.06);
  for (const l of [-1, 1]) { for (let y = 0; y < 6; y++) o.cor(PEDRAS[(y + (l > 0 ? 1 : 0)) % 4], 1, 'pedra').cubo(0.98, 0.4, 0.86, 2.2 * l, y * 0.4, 0, 0, 0, 0, 0.05); o.cor(0xc6ae84, 1, 'pedra').cubo(1.1, 0.12, 0.98, 2.2 * l, 2.4, 0, 0, 0, 0, 0.03); for (const x of [-0.4, 0, 0.4]) o.cor(PEDRAS[2], 1, 'pedra').cubo(0.24, 0.24, 0.26, 2.2 * l + x, 2.52, 0.34, 0, 0, 0, 0.04); o.cor(0x4a3526, 1).cubo(0.22, 0.42, 0.04, 2.2 * l, 1.5, 0.42, 0, 0, 0, 0.02); }
  for (let i = 0; i < 9; i++) o.cor(PEDRAS[i % 4], 1, 'pedra').bola(0.1 + (i % 3) * 0.05, -1.5 + i * 0.38, 0.06, 0.42 + (i % 2) * 0.2, 1.2, 0.8, 1, 0, i, 0, 9);
});
export const ameias = (): THREE.Group => faz((o) => { o.cor(0xc6ae84, 1, 'pedra').cubo(3.42, 0.1, 0.52, 0, 0, 0, 0, 0, 0, 0.03); for (let i = 0; i < 7; i++) o.cor(PEDRAS[i % 4], 1, 'pedra').cubo(0.28, 0.24, 0.3, -1.5 + i * 0.5, 0.1, 0.06, 0, 0, 0, 0.04); });
export const bandeirola = (cor: number): THREE.Group => faz((o) => { o.cor(0x8a5a34, 0.9, 'madeira').tubo(0.02, 0.026, 0.95, 0, 0, 0, 0, 0, 0, 10).cor(0xe0ac3f, 0.4).bola(0.045, 0, 0.97, 0); const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.2, 0.06, 0.46, -0.13); s.quadraticCurveTo(0.2, -0.2, 0, -0.27); s.closePath(); o.cor(cor, 0.9, 'pano', 0.05, 0, 1.2).forma(s, 0.015, 0.02, 0.9, 0, 0, 0, 0, 1, 0.006); });
export const casinhas = (): THREE.Group => faz((o) => { for (let i = 0; i < 9; i++) { const w = 0.9 + (i % 3) * 0.25, h = 0.8 + ((i * 5) % 4) * 0.28, x = -4.4 + i * 1.08, z = (i % 2) * -0.7; o.cor(PEDRAS[i % 4], 1, 'pedra').cubo(w, h, 0.9, x, 0, z, 0, 0, 0, 0.03).cubo(w + 0.1, 0.1, 1.0, x, h, z, 0, 0, 0, 0.02).cor(0x5b3a22, 1).cubo(0.2, 0.26, 0.04, x - w * 0.16, h * 0.52, z + 0.45, 0, 0, 0, 0.03); if (i % 3 === 1) o.cor(0xf3ead6, 1, 'pedra').geo(new THREE.SphereGeometry(w * 0.34, 18, 10, 0, PI * 2, 0, PI / 2), new THREE.Matrix4().makeTranslation(x, h + 0.08, z)); } });
