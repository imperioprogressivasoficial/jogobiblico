/** O cinema por dentro: o saguão da pipoca e a sala com a tela grande, as cortinas e as poltronas. */
import * as THREE from 'three';
import { pipoca, rolo } from '../avenida/fachadas';
import { desenho } from '../cenarios';
import type { Teatro } from '../fe/teatro';
import { Obra, solta3D } from '../festas/obra';
import { bicho, sorte, v3, type Voz } from '../palco';

const VINHO = 0xa8434a, ESCURO = 0x5c2a38, OURO = 0xe0ac3f, CREME = 0xfbf1dd, CORAL = 0xd9654f;
/** Quem pode ir ao cinema com ela: os quatro que já vieram com o jogo. */
const TURMA: Voz[] = ['coelho', 'ovelha', 'leao', 'jumento'];

/** Carrinho de pipoca com a caixa de vidro cheia. O zero é o chão, no meio. */
function carrinho(o: Obra): void {
  o.cor(CORAL, 0.6).cubo(1.0, 0.62, 0.62, 0, 0.2, 0, 0, 0, 0, 0.05).cor(OURO, 0.4).cubo(1.06, 0.06, 0.68, 0, 0.8, 0, 0, 0, 0, 0.02).cubo(1.06, 0.05, 0.68, 0, 0.2, 0, 0, 0, 0, 0.02).cor(CREME, 0.7).cubo(0.74, 0.34, 0.02, 0, 0.36, 0.315, 0, 0, 0, 0.01);
  for (const x of [-0.46, 0.46]) for (const z of [-0.28, 0.28]) o.cor(OURO, 0.35).tubo(0.022, 0.022, 0.86, x, 0.84, z, 0, 0, 0, 10);
  o.cor(0xffe2a8, 0.9, 'liso', 0.42).cubo(0.9, 0.8, 0.02, 0, 0.86, -0.27, 0, 0, 0, 0.005);
  for (let i = 0; i < 95; i++) { const a = i * 2.4, q = Math.sqrt(i / 95); o.cor(o.um([0xfff3cf, 0xffe9a8, 0xfffaea, 0xffdf8c]), 0.9).bola(0.055, Math.cos(a) * q * 0.41, 0.89 + (1 - q) * 0.24 + o.s(0, 0.05), Math.sin(a) * q * 0.23, 1, 0.8, 1, 0, 0, 0, 7); }
  o.cor(0x8d98a2, 0.35).tubo(0.13, 0.1, 0.12, 0, 1.42, 0, 0, 0, 0, 20).tubo(0.012, 0.012, 0.16, 0, 1.54, 0, 0, 0, 0, 8);
  // toldinho listrado e a lâmpada
  for (let i = 0; i < 8; i++) o.cor(i % 2 ? 0xfff6e6 : CORAL, 0.9, 'pano').cubo(0.145, 0.05, 0.86, -0.508 + i * 0.145, 1.72, 0, 0, 0, 0, 0.02).bola(0.073, -0.508 + i * 0.145, 1.72, 0.43, 1, 0.8, 0.16, 0, 0, 0, 10);
  o.cor(OURO, 0.4).cubo(1.2, 0.06, 0.9, 0, 1.77, 0, 0, 0, 0, 0.02).cor(0xfff0b8, 0.4, 'liso', 0.8).bola(0.05, 0, 1.62, 0.2);
  // a rodona de um lado e o puxador do outro
  for (const z of [-0.36, 0.36]) { o.cor(0x7a3038, 0.6).aro(0.27, 0.03, -0.2, 0.28, z, 0, 0, 0, Math.PI * 2, 28); for (let i = 0; i < 4; i++) o.barra([-0.2 - Math.cos(i * 0.785) * 0.26, 0.28 - Math.sin(i * 0.785) * 0.26, z], [-0.2 + Math.cos(i * 0.785) * 0.26, 0.28 + Math.sin(i * 0.785) * 0.26, z], 0.014); o.cor(OURO, 0.4).bola(0.05, -0.2, 0.28, z); }
}
export function saguao(t: Teatro): THREE.Group {
  const o = new Obra(), g = new THREE.Group();
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(16, 11), new THREE.MeshStandardMaterial({ roughness: 0.95, map: desenho(256, 256, 7, 5, (c) => { c.fillStyle = '#a8434a'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#93383f'; c.beginPath(); c.moveTo(128, 0); c.lineTo(256, 128); c.lineTo(128, 256); c.lineTo(0, 128); c.fill(); c.fillStyle = '#e0ac3f'; c.beginPath(); c.arc(128, 128, 17, 0, 7); c.fill(); }) }));
  chao.rotation.x = -Math.PI / 2; chao.position.z = -1; chao.receiveShadow = true;
  o.cor(0xf3d9b0, 0.95).cubo(16, 6, 0.1, 0, 0, -2.4, 0, 0, 0, 0.01).cor(VINHO, 0.8).cubo(16, 1.05, 0.06, 0, 0, -2.33, 0, 0, 0, 0.01).cor(OURO, 0.45).cubo(16, 0.07, 0.1, 0, 1.05, -2.32, 0, 0, 0, 0.02).cubo(16, 0.09, 0.12, 0, 4.35, -2.32, 0, 0, 0, 0.02);
  // cartazes acesos e o rolo de filme na parede
  for (const [x, c] of [[-1.75, 0x5fa8c8], [-0.55, 0xf0b45c], [1.85, 0x8fcbb8]] as const) { o.cor(OURO, 0.4).cubo(0.86, 1.2, 0.06, x, 1.72, -2.3, 0, 0, 0, 0.02).cor(c, 0.85, 'liso', 0.12).cubo(0.74, 1.08, 0.04, x, 1.78, -2.27, 0, 0, 0, 0.01); for (let i = 0; i < 5; i++) o.cor(0xfff0b8, 0.4, 'liso', 0.7).bola(0.03, x - 0.32 + i * 0.16, 3.0, -2.26); }
  o.cor(0x9a5c2e, 0.8).bola(0.24, -1.75, 2.1, -2.24, 1, 0.5, 0.1).cubo(0.26, 0.17, 0.02, -1.75, 2.16, -2.24).cor(0xfff3df, 0.8).bola(0.07, -1.55, 2.6, -2.24, 1.4, 0.8, 0.2);
  o.cor(0xc9823a, 0.8).bola(0.21, -0.55, 2.1, -2.24, 1, 0.9, 0.1).cor(0xffe2a6, 0.8).bola(0.13, -0.55, 2.06, -2.225, 1, 0.8, 0.1).cor(0xf4bd55, 0.8).bola(0.1, -0.55, 2.52, -2.24, 1, 1, 0.1);
  o.cor(0x5f8fb8, 0.8).bola(0.26, 1.85, 2.1, -2.24, 1.1, 0.6, 0.1).cor(0xfff3df, 0.8).bola(0.05, 1.68, 2.16, -2.22, 1, 1, 0.3).cor(0xfff3df, 0.8).bola(0.05, 1.86, 2.52, -2.24, 0.6, 1.8, 0.3);
  o.em(0.72, 3.55, -2.2, () => rolo(o, 0.42), 0.1);
  o.em(0.78, 0, -0.75, () => carrinho(o), -0.16, 1.12);
  g.add(chao, o.fecha());
  return t.poe(g);
}
/** Quatro enchimentos do balde: vazio, um pouco, meio e cheião. */
export const baldes = (): THREE.Group[] => [0, 0.34, 0.68, 1].map((k) => { const o = new Obra(); pipoca(o, 0.2, k); return o.fecha(); });

function poltrona(o: Obra, x: number, z: number): void {
  o.em(x, 0, z, () => { o.cor(VINHO, 0.95, 'pano').cubo(0.86, 1.14, 0.2, 0, 0.12, 0.34, -0.1, 0, 0, 0.1).cubo(0.8, 0.22, 0.7, 0, 0.3, 0, 0, 0, 0, 0.09).cor(0x8f363e, 0.95, 'pano').cubo(0.62, 0.84, 0.05, 0, 0.26, 0.45, -0.1, 0, 0, 0.04).cor(ESCURO, 0.6).cubo(0.13, 0.62, 0.74, 0.47, 0, 0.04, 0, 0, 0, 0.05).cubo(0.13, 0.62, 0.74, -0.47, 0, 0.04, 0, 0, 0, 0.05).cor(OURO, 0.4).cubo(0.15, 0.035, 0.6, 0.47, 0.61, 0, 0, 0, 0, 0.015).cubo(0.15, 0.035, 0.6, -0.47, 0.61, 0, 0, 0, 0, 0.015); });
}
export interface Sala { grupo: THREE.Group; /** 0 fechada, 1 aberta. */ cortina(k: number): void; tela(k: number): void; numero(n: number | ''): void }
export function salaEscura(t: Teatro): Sala {
  const o = new Obra(), g = new THREE.Group();
  o.cor(0x4a2634, 1).cubo(12, 0.05, 12, 0, -0.05, -1, 0, 0, 0, 0.01).cor(0x6b3343, 0.98).cubo(12, 7, 0.1, 0, 0, -4.6, 0, 0, 0, 0.01).cor(0x7d3d4d, 0.98).cubo(0.1, 7, 12, -3.5, 0, -1, 0, 0, 0, 0.01).cubo(0.1, 7, 12, 3.5, 0, -1, 0, 0, 0, 0.01);
  o.cor(OURO, 0.45).cubo(3.7, 0.1, 0.14, 0, 1.16, -4.42, 0, 0, 0, 0.03).cubo(3.7, 0.1, 0.14, 0, 3.46, -4.42, 0, 0, 0, 0.03).cor(ESCURO, 0.9).cubo(4.6, 0.95, 0.7, 0, 0, -4.2, 0, 0, 0, 0.05).cor(OURO, 0.4).cubo(4.6, 0.05, 0.72, 0, 0.95, -4.2, 0, 0, 0, 0.02);
  // sanefa de cima com ondas e as luzinhas do palco
  for (let i = 0; i < 9; i++) o.cor(i % 2 ? 0xc2525a : VINHO, 0.95, 'pano').bola(0.29, -2.08 + i * 0.52, 3.68, -4.2, 1, 0.95, 0.4, 0, 0, 0, 14);
  for (let i = 0; i < 9; i++) o.cor(0xffdf9a, 0.4, 'liso', 0.8).bola(0.045, -2 + i * 0.5, 1.02, -3.82);
  for (const l of [-1, 1]) for (const z of [-2.6, 0]) { o.cor(OURO, 0.4).cubo(0.06, 0.34, 0.2, 3.42 * l, 2.5, z, 0, 0, 0, 0.02).cor(0xffc873, 0.5, 'liso', 0.7).bola(0.13, 3.32 * l, 2.76, z, 0.6, 1, 1); }
  for (const [n, z] of [[2, -1.7], [3, 0.55]] as const) for (let i = 0; i < n; i++) poltrona(o, (i - (n - 1) / 2) * 1.16, z);
  const fundo = new THREE.MeshBasicMaterial({ color: 0x2b2430 }), quadro = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.2), fundo); quadro.position.set(0, 2.36, -4.5);
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 240;
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  // duas cortinas de gomos, que encolhem para os lados
  const panos = [-1, 1].map((l) => { const p = new Obra(); for (let i = 0; i < 7; i++) p.cor(i % 2 ? 0xc2525a : VINHO, 0.95, 'pano').tubo(0.15, 0.16, 2.6, -l * (0.13 + i * 0.255), 0, 0, 0, 0, 0, 12); const m = p.fecha(); m.position.set(1.84 * l, 1.05, -4.3); return m; });
  g.add(o.fecha(), quadro, ...panos);
  t.poe(g);
  return {
    grupo: g,
    cortina: (k) => panos.forEach((p) => { p.scale.x = 1 - k * 0.82; }),
    tela: (k) => { fundo.color.setHex(0x2b2430).lerp(new THREE.Color(0xfff4dc), k); },
    numero: (n) => {
      const c = cv.getContext('2d')!;
      c.fillStyle = '#fff1d6'; c.fillRect(0, 0, 384, 240); c.strokeStyle = '#7a4a2c'; c.lineWidth = 5; c.beginPath(); c.arc(192, 120, 92, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(0, 120); c.lineTo(384, 120); c.moveTo(192, 0); c.lineTo(192, 240); c.stroke();
      c.fillStyle = '#d9654f'; c.font = '150px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 192, 128);
      tx.needsUpdate = true; fundo.map = n === '' ? null : tx; fundo.color.setHex(0xffffff); fundo.needsUpdate = true;
    },
  };
}

/** Escurece e clareia a tela inteira, para trocar de sala sem a criança ver. */
async function pisca(t: Teatro, no: () => void | Promise<void>): Promise<void> {
  const d = document.createElement('div'); d.className = 'cine-preto'; t.p.tela.append(d);
  await t.leva(0.35, (k) => { d.style.opacity = String(k); });
  await no();
  await t.leva(0.45, (k) => { d.style.opacity = String(1 - k); });
  d.remove();
}
const senta = async (t: Teatro, v: Voz, x: number, z: number) => { const a = await t.p.entra(v, x, z, Math.PI); a.c.raiz.position.y = 0.34; return a; };
/** Esconde a clareira das histórias: aqui é tudo por dentro. */
export function dentro(t: Teatro): void { const c = t.p.cenario.g; c.visible = t.canteiro.visible = false; t.desfaz.push(() => { c.visible = true; }); }

/** Antes do filme: pipoca no saguão, a turma senta, a cortina abre e a tela conta 3, 2, 1. */
export async function entrada(t: Teatro, amigos: Voz[], fala: (id: string) => Promise<void>): Promise<void> {
  const { p, som } = t;
  dentro(t);
  void t.ceu(0x6b3343, 0.01, 2.1, 0xffe6c4, 0.85);
  const lobby = saguao(t), vazio = baldes().map((b) => { b.visible = false; return t.poe(b, 0.42, 1.0, 0.0); }), mostra = (i: number) => vazio.forEach((b, k) => { b.visible = k === i; });
  mostra(0);
  p.camera(0, 1.28, -0.4, 3.1, 3.9, 0, 0.1);
  await p.entra('capi', -0.82, 0.18, 0.42);
  p.a('capi').c.humor = 'feliz';
  void fala('cine_pipoca').catch(() => 0);
  let e = 0, estala = 0;
  await t.segura(() => v3(0.5, 1.1, 0.1), 2.6, (k) => {
    const n = Math.min(3, Math.floor(k * 3.4));
    if (n !== e) { e = n; mostra(n); som.fx('pop2', 0.4, 0.9 + n * 0.15); }
    if (p.dedo.baixo && (estala += 1) % 5 === 0) { som.fx(`pop${1 + (estala % 3)}`, 0.22, 1.2 + Math.random() * 0.5); const m = new THREE.Mesh(GRAO, MILHO); p.voa(m, v3(0.75 + sorte(0.3), 1.75, -0.35), v3(sorte(0.9), 1.2 + Math.random(), 0.7), 0.7, 5); }
  }, 'Segure o dedo na pipoca');
  mostra(3);
  p.brilhos(v3(0.42, 1.5, 0.2), 10); som.faz('certo');
  p.faz('comemora', 'capi'); p.coracoes(p.a('capi'), 4);
  p.dica('');
  await p.espera(0.9);
  let s!: Sala;
  await pisca(t, async () => {
    lobby.visible = false; mostra(-1); vazio.forEach((b) => solta3D(b));
    s = salaEscura(t); s.cortina(0); s.tela(0);
    await senta(t, 'capi', 0, 0.55);
    for (const [i, v] of amigos.entries()) await senta(t, v, i ? 1.16 : -1.16, 0.55);
    p.camera(0, 1.95, -2.2, 3.5, 4.9, 0, 0.13);
  });
  await fala('cine_xiu');
  void t.ceu(0x2b1a24, 1.2, 0.7, 0xffc9a0, 0.34);
  som.fx('pano2', 0.35, 0.7);
  await t.leva(1.5, (k) => s.cortina(k));
  for (const n of [3, 2, 1]) { s.numero(n); som.sino(n > 1 ? 523 : 784); await p.espera(0.75); }
  s.numero(''); s.tela(1);
  p.camera(0, 2.36, -4.5, 2.6, 2.0, 0.9, 0);
  await p.espera(0.8);
}
/** Depois do filme: a luz acende e a turma toda bate palmas. */
export async function saida(t: Teatro, amigos: Voz[], fala: (id: string) => Promise<void>): Promise<void> {
  const { p, som } = t;
  dentro(t);
  void t.ceu(0x6b3343, 0.01, 1.7, 0xffe0bc, 0.75);
  const s = salaEscura(t); s.cortina(1); s.tela(1);
  await p.entra('capi', 0, -2.6, 0); p.a('capi').c.raiz.position.y = 0;
  for (const [i, v] of amigos.entries()) await p.entra(v, i ? 1.1 : -1.1, -2.75, i ? -0.2 : 0.2);
  p.camera(0, 1.5, -2.7, 3.3, 4.1, 0, 0.1);
  void t.leva(1.6, (k) => s.cortina(1 - k)).catch(() => 0);
  p.alegres('capi', ...amigos); p.faz('palmas', 'capi', ...amigos); som.fx('palma1', 0.4); p.confete();
  await fala('cine_fim');
}
export const convidados = (): Voz[] => [...TURMA].sort(() => Math.random() - 0.5).slice(0, 2);
export const traz = (t: Parameters<typeof bicho>[0], l: Voz[]) => Promise.all(l.map((v) => bicho(t, v)));
const GRAO = new THREE.SphereGeometry(0.045, 8, 6), MILHO = new THREE.MeshStandardMaterial({ color: 0xffefc0, roughness: 0.9 });
