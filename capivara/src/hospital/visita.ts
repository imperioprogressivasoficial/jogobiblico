/**
 * Visita no hospital: três amigos dodóis, cada um precisando de uma coisa. A criança leva do carrinho até a cama.
 * "Estive doente, e vocês me visitaram." (Mateus 25:36)
 */
import * as THREE from 'three';
import { azulejo, janela, listras, modelo } from '../cenarios';
import { dentro } from '../cinema/sala';
import type { Teatro } from '../fe/teatro';
import { Obra, coracao, estrela } from '../festas/obra';
import { v3, type Voz } from '../palco';

type Peca = 'sopa' | 'curativo' | 'escova' | 'agua' | 'urso' | 'livro' | 'cha' | 'pano' | 'flor' | 'maca';
export interface Caso { id: string; voz: Voz; item: Peca; fim: 'comer' | 'bebe' | 'ruge' | 'palmas' | 'comemora' | 'abraca' | 'danca' }
/** O que cada um tem (a fala é `hp_<id>`) e do que ele precisa. */
export const CASOS: Caso[] = [
  { id: 'gripe', voz: 'ovelha', item: 'sopa', fim: 'comer' }, { id: 'saudade', voz: 'ovelha', item: 'urso', fim: 'abraca' }, { id: 'triste', voz: 'ovelha', item: 'flor', fim: 'palmas' },
  { id: 'joelho', voz: 'coelho', item: 'curativo', fim: 'comemora' }, { id: 'sono', voz: 'coelho', item: 'livro', fim: 'palmas' },
  { id: 'dente', voz: 'leao', item: 'escova', fim: 'comemora' }, { id: 'garganta', voz: 'leao', item: 'cha', fim: 'ruge' }, { id: 'fome', voz: 'leao', item: 'maca', fim: 'comer' },
  { id: 'sede', voz: 'jumento', item: 'agua', fim: 'bebe' }, { id: 'febre', voz: 'jumento', item: 'pano', fim: 'palmas' },
];
const VOZES: Voz[] = ['ovelha', 'coelho', 'leao', 'jumento'];
const BRANCO = 0xfffaf2, MENTA = 0x8fcbb8, CORAL = 0xd9654f, PRATA = 0xc9d2d8, MADEIRA = 0xb67c48;

/** As coisas do carrinho, com uns 30 cm. O zero é a base. */
const FAZ: Record<Peca, (o: Obra) => void> = {
  sopa: (o) => { o.cor(0xf4f1e8, 0.4).torno([[0.001, 0], [0.09, 0], [0.1, 0.015], [0.17, 0.12], [0.18, 0.14], [0.16, 0.135], [0.1, 0.05], [0.001, 0.04]], 0, 0, 0, 26).cor(0xf0a24a, 0.4).tubo(0.152, 0.13, 0.03, 0, 0.09, 0, 0, 0, 0, 24); for (const [x, z, c] of [[0.05, 0.05, 0xe5793a], [-0.06, 0.02, 0x7cba52], [0.01, -0.07, 0xe5793a], [-0.03, 0.08, 0xfff0c4]] as const) o.cor(c, 0.7).bola(0.027, x, 0.122, z, 1, 0.6, 1, 0, 0, 0, 8); o.cor(0xffffff, 1, 'liso', 0.4); for (const x of [-0.05, 0.05]) o.fio([[x, 0.17, 0], [x + 0.03, 0.22, 0], [x - 0.01, 0.27, 0], [x + 0.02, 0.32, 0]], 0.009, 10); },
  curativo: (o) => { o.em(0, 0.16, 0, () => { o.cor(0xf0b98a, 0.85, 'pano').cubo(0.36, 0.13, 0.03, 0, -0.065, 0, 0, 0, 0, 0.06).cor(0xffe8d2, 0.9, 'pano').cubo(0.13, 0.115, 0.035, 0, -0.058, 0, 0, 0, 0, 0.015).cor(0xd9976a, 0.8); for (const l of [-1, 1]) for (const [x, y] of [[0.1, 0.03], [0.1, -0.03], [0.14, 0]]) o.bola(0.008, x * l, y, 0.018); o.cor(CORAL, 0.5).forma(coracao(), 0.008, 0, 0.004, 0.022, 0, 0, 0, 0.035, 0.004); }, 0, 1, 0, 0.45); },
  escova: (o) => { o.em(0, 0.02, 0, () => { o.cor(0x4fa6c9, 0.4).capsula(0.024, 0.28, 0, 0.16, 0).cor(0xffffff, 0.5).cubo(0.05, 0.1, 0.03, 0, 0.27, 0.012, 0, 0, 0, 0.012); for (let i = 0; i < 4; i++) o.cor(i % 2 ? 0xffffff : 0x8fdcf0, 0.8).cubo(0.044, 0.018, 0.05, 0, 0.278 + i * 0.023, 0.045, 0, 0, 0, 0.004); o.cor(0xbdf0dc, 0.4).bola(0.03, 0, 0.335, 0.075, 0.9, 1.5, 0.6); }, 0.3, 1, 0, -0.25).cor(CORAL, 0.5).capsula(0.036, 0.1, 0.14, 0.05, 0.03, 0, 0, Math.PI / 2 - 0.1).cor(0xffffff, 0.5).tubo(0.022, 0.022, 0.035, 0.05, 0.05, 0.03, 0, 0, Math.PI / 2, 12); },
  agua: (o) => { o.cor(0xd4f0f7, 0.08).torno([[0.001, 0], [0.075, 0], [0.095, 0.24], [0.088, 0.24], [0.07, 0.02], [0.001, 0.02]], 0, 0, 0, 24).cor(0x6cc4ea, 0.12, 'liso', 0.12).tubo(0.085, 0.07, 0.17, 0, 0.018, 0, 0, 0, 0, 22).cor(0xf6c944, 0.6).aro(0.05, 0.014, 0.09, 0.24, 0, 0, 0.4, 0, Math.PI * 2, 16).cor(CORAL, 0.6).capsula(0.01, 0.24, -0.02, 0.22, 0, 0, 0, 0.25); },
  urso: (o) => { o.cor(0xb57a45, 1, 'pano').bola(0.12, 0, 0.12, 0, 1, 1, 0.85).bola(0.1, 0, 0.28, 0.01, 1, 0.95, 0.9); for (const l of [-1, 1]) o.bola(0.036, 0.08 * l, 0.36, 0).bola(0.05, 0.12 * l, 0.17, 0.04).bola(0.055, 0.09 * l, 0.04, 0.09); o.cor(0xe9cda3, 1, 'pano').bola(0.045, 0, 0.26, 0.085, 1.1, 0.85, 0.7).bola(0.07, 0, 0.12, 0.06, 1, 1, 0.65).cor(0x3a2a20, 0.4).bola(0.016, 0, 0.275, 0.12).bola(0.013, 0.038, 0.31, 0.09).bola(0.013, -0.038, 0.31, 0.09).cor(CORAL, 0.8, 'pano').bola(0.03, 0.03, 0.205, 0.08, 1.2, 0.8, 0.6).bola(0.03, -0.03, 0.205, 0.08, 1.2, 0.8, 0.6); },
  livro: (o) => { o.em(0, 0.04, 0, () => { o.cor(0x5f7fb0, 0.7).cubo(0.24, 0.32, 0.03, 0, 0, 0.03, 0, 0, 0, 0.012).cubo(0.24, 0.32, 0.03, 0, 0, -0.03, 0, 0, 0, 0.012).cor(0xfff8e6, 0.9).cubo(0.22, 0.3, 0.05, 0.006, 0.01, 0, 0, 0, 0, 0.004).cor(0xf6c944, 0.45).forma(estrela(5, 0.5), 0.01, 0, 0.19, 0.048, 0, 0, 0, 0.06, 0.005).cubo(0.15, 0.02, 0.01, 0, 0.07, 0.046); }, -0.3, 1, -0.12); },
  cha: (o) => { o.cor(0xf3a6b8, 0.4).torno([[0.001, 0], [0.07, 0], [0.1, 0.05], [0.11, 0.17], [0.1, 0.17], [0.09, 0.06], [0.001, 0.03]], 0, 0, 0, 24).aro(0.045, 0.014, 0.125, 0.1, 0, 0, 0, 0, Math.PI * 2, 16).cor(0xd99a3a, 0.3).tubo(0.098, 0.09, 0.02, 0, 0.125, 0, 0, 0, 0, 22).cor(0xf6c944, 0.6).bola(0.04, 0.03, 0.15, 0.03, 1, 0.3, 1).cor(0xffffff, 1, 'liso', 0.4).fio([[0, 0.19, 0], [0.03, 0.24, 0], [-0.01, 0.29, 0], [0.02, 0.34, 0]], 0.009, 10); },
  pano: (o) => { o.cor(0x7ab6c9, 0.5).torno([[0.001, 0], [0.12, 0], [0.17, 0.11], [0.18, 0.12], [0.16, 0.115], [0.11, 0.02], [0.001, 0.02]], 0, 0, 0, 26).cor(0x9fdcf0, 0.1, 'liso', 0.1).tubo(0.145, 0.13, 0.02, 0, 0.07, 0, 0, 0, 0, 24).cor(0xffffff, 1, 'pano').cubo(0.26, 0.035, 0.16, 0.02, 0.125, 0, 0, 0.3, 0.06, 0.015).cubo(0.24, 0.03, 0.14, 0.02, 0.155, 0.005, 0, 0.35, 0.03, 0.012).cor(0x8fcbb8, 1, 'pano').cubo(0.03, 0.038, 0.16, 0.1, 0.156, -0.02, 0, 0.35, 0.03, 0.008); },
  flor: (o) => { o.cor(0x8fb8d8, 0.35).torno([[0.001, 0], [0.06, 0], [0.085, 0.06], [0.05, 0.14], [0.06, 0.17], [0.05, 0.17], [0.001, 0.1]], 0, 0, 0, 22); ([[-0.07, 0.3, 0xe58aa0], [0.07, 0.31, 0xf6c944], [0, 0.36, 0xfff3df]] as const).forEach(([x, y, c]) => { o.cor(0x5f9e48, 0.9).barra([0, 0.15, 0], [x, y, 0], 0.009).cor(c, 0.85); for (let i = 0; i < 6; i++) { const a = i * 1.047; o.bola(0.03, x + Math.cos(a) * 0.04, y + Math.sin(a) * 0.04, 0.01, 1, 1, 0.5, 0, 0, 0, 8); } o.cor(0xe2952b, 0.8).bola(0.024, x, y, 0.025, 1, 1, 0.6); }); },
  maca: (o) => { o.cor(0xd94f45, 0.35).bola(0.125, 0, 0.125, 0, 1, 0.94, 1, 0, 0, 0, 22).cor(0xffd9c4, 0.2).bola(0.025, -0.05, 0.18, 0.09, 1, 1.4, 0.4).cor(0x6b3f22, 0.8).barra([0, 0.22, 0], [0.015, 0.29, 0], 0.01).cor(0x6cae46, 0.7).bola(0.05, 0.055, 0.27, 0, 1.2, 0.35, 0.6, 0, 0, 0.5); },
};

const CAMAS = [-2.7, 0, 2.7];
function cama(o: Obra, x: number, cor: number): void {
  o.em(x, 0, -1.2, () => {
    o.cor(PRATA, 0.35); for (const a of [-0.58, 0.58]) for (const z of [-0.95, 0.95]) o.tubo(0.035, 0.035, 0.4, a, 0.05, z, 0, 0, 0, 12).bola(0.055, a, 0.055, z);
    o.cubo(1.24, 0.07, 2.0, 0, 0.38, 0).cor(MENTA, 0.6).cubo(1.32, 1.24, 0.09, 0, 0.3, -1.0, 0, 0, 0, 0.09).cubo(1.32, 0.56, 0.08, 0, 0.26, 1.02, 0, 0, 0, 0.07).cor(CORAL, 0.5).forma(coracao(), 0.03, 0, 0.58, 1.065, 0, 0, 0, 0.085, 0.01);
    o.cor(BRANCO, 0.95, 'pano').cubo(1.2, 0.2, 1.92, 0, 0.44, 0, 0, 0, 0, 0.08).cubo(0.94, 0.5, 0.2, 0, 0.62, -0.84, -0.22, 0, 0, 0.1);
    // a coberta sobe no colo de quem está sentado
    o.cor(cor, 0.98, 'pano').cubo(1.26, 0.24, 1.28, 0, 0.56, 0.32, 0, 0, 0, 0.11).bola(0.52, 0, 0.62, 0.02, 1.12, 0.52, 0.95, 0, 0, 0, 22).cor(BRANCO, 0.95, 'pano').cubo(1.27, 0.06, 0.2, 0, 0.78, -0.26, 0.1, 0, 0, 0.03);
    for (let i = 0; i < 7; i++) o.cor(BRANCO, 0.95, 'pano').bola(0.034, -0.48 + (i % 4) * 0.32, 0.805, 0.35 + Math.floor(i / 4) * 0.32, 1, 0.25, 1, 0, 0, 0, 9);
    // mesinha com abajur aceso
    o.cor(0xf6ead2, 0.7).cubo(0.46, 0.62, 0.42, 0.98, 0, -0.78, 0, 0, 0, 0.04).cor(MADEIRA, 0.5).bola(0.025, 0.98, 0.44, -0.55).cor(0xffe2a8, 0.8, 'liso', 0.4).tubo(0.09, 0.15, 0.2, 0.98, 0.84, -0.78, 0, 0, 0, 20).cor(MADEIRA, 0.6).tubo(0.02, 0.05, 0.24, 0.98, 0.62, -0.78, 0, 0, 0, 12);
  });
}
function enfermaria(t: Teatro): THREE.Group {
  const g = new THREE.Group(), o = new Obra();
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), new THREE.MeshStandardMaterial({ map: listras('#e6f3ee', '#d9ece5'), roughness: 1 })), chao = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshStandardMaterial({ map: azulejo('#f7f0e2', '#e6d8c0', 22, 12), roughness: 0.7 }));
  parede.position.set(0, 6, -2.5); chao.rotation.x = -Math.PI / 2; chao.position.z = 1; chao.receiveShadow = parede.receiveShadow = true;
  o.cor(MENTA, 0.9).cubo(26, 0.95, 0.05, 0, 0, -2.46, 0, 0, 0, 0.01).cor(BRANCO, 0.6).cubo(26, 0.08, 0.09, 0, 0.95, -2.45, 0, 0, 0, 0.02);
  CAMAS.forEach((x, i) => cama(o, x, [0xf0b9a0, 0x9cc7e0, 0xf3d58c][i]));
  // entre as camas, cortinas de correr; na parede, um coração
  for (const x of [-1.35, 1.35]) { o.cor(PRATA, 0.35).tubo(0.022, 0.022, 2.7, x, 0, -2.3, 0, 0, 0, 10).barra([x, 2.7, -2.3], [x, 2.7, -0.7], 0.02); for (let i = 0; i < 6; i++) o.cor(i % 2 ? 0xc9e6dc : 0xb7dccf, 0.95, 'pano').tubo(0.07, 0.075, 1.95, x, 0.7, -2.2 + i * 0.11, 0, 0, 0, 10); }
  for (const x of CAMAS) o.cor(CORAL, 0.6).forma(coracao(), 0.05, x, 2.95, -2.44, 0, 0, 0, 0.2, 0.02);
  g.add(parede, chao, o.fecha());
  for (const x of [-4.4, 4.4]) janela(g, x, 2.6, 1.2, 1.3, 0x4db4f5);
  g.add(modelo('pottedplant', 1.1, -4.4, 0, -1.9), modelo('pottedplant', 1.1, 4.4, 0, -1.9));
  return t.poe(g);
}
function carrinho(o: Obra): void {
  o.cor(PRATA, 0.35); for (const x of [-0.72, 0.72]) for (const z of [-0.2, 0.2]) o.tubo(0.022, 0.022, 0.6, x, 0.08, z, 0, 0, 0, 10).bola(0.05, x, 0.05, z);
  o.cor(BRANCO, 0.6).cubo(1.6, 0.05, 0.52, 0, 0.66, 0, 0, 0, 0, 0.02).cubo(1.5, 0.04, 0.46, 0, 0.24, 0, 0, 0, 0, 0.02).cor(CORAL, 0.6).cubo(1.62, 0.035, 0.54, 0, 0.64, 0, 0, 0, 0, 0.015).cor(MENTA, 0.95, 'pano').cubo(0.4, 0.14, 0.32, -0.4, 0.28, 0, 0, 0, 0, 0.04).cubo(0.34, 0.12, 0.3, 0.38, 0.28, 0, 0, 0, 0, 0.04);
}
const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Três bichos diferentes, um caso de cada, sem repetir o que ela viu na última visita. */
export function sorteia(antes: readonly string[]): Caso[] {
  return mistura(VOZES).slice(0, 3).map((v) => { const l = mistura(CASOS.filter((c) => c.voz === v)); return l.find((c) => !antes.includes(c.id)) ?? l[0]; });
}
export async function visita(t: Teatro, casos: Caso[], opcoes: number): Promise<void> {
  const { p, som } = t, usa: Partial<Record<Peca, THREE.Group>> = {};
  dentro(t);
  void t.ceu(0xe6f3ee, 0.01, 2.35, 0xfff0dc, 0.85);
  enfermaria(t);
  const peca = (q: Peca) => { let g = usa[q]; if (!g) { const o = new Obra(); FAZ[q](o); g = usa[q] = t.poe(o.fecha()); g.visible = false; } return g; };
  const mesa = t.poe((() => { const o = new Obra(); carrinho(o); return o.fecha(); })(), CAMAS[0], 0, 1.05);
  const doentes = [];
  for (const [i, c] of casos.entries()) {
    const a = await p.entra(c.voz, CAMAS[i], -1.72, 0);
    a.c.raiz.position.y = 0.4; a.c.humor = 'triste'; a.c.careta = 'aflito'; doentes.push(a);
  }
  await p.entra('capi', CAMAS[0] - 2.5, 1.0, Math.PI / 2, 0.62);
  p.camera(CAMAS[0], 1.24, -0.2, 3.15, 4.15, 0, 0.24);
  void p.anda('capi', CAMAS[0] - 1.02, 0.25, 0.75, 1.6).catch(() => 0);
  await p.diz('capi', 'hp_oi');
  for (const [i, c] of casos.entries()) {
    const x = CAMAS[i], a = doentes[i];
    if (i) {
      p.camera(x, 1.24, -0.2, 3.15, 4.15, 1.3, 0.24);
      void p.anda('capi', x - 1.02, 0.25, 0.75, 2.3).catch(() => 0);
      som.fx('carrinho', 0.25, 1.2);
      const de = mesa.position.x;
      await t.leva(1.3, (k) => { mesa.position.x = de + (x - de) * k; });
    }
    const outros = mistura((Object.keys(FAZ) as Peca[]).filter((q) => q !== c.item)).slice(0, opcoes - 1);
    const lista = mistura([c.item, ...outros]), postos = lista.map((_, k) => v3(x + (k - (lista.length - 1) / 2) * (1.44 / lista.length), 0.71, 1.05));
    const vivos = lista.map((q, k) => { const g = peca(q); g.visible = true; g.position.copy(postos[k]); g.rotation.set(0, 0, 0); void t.brota(g, 1.12, 0.35).catch(() => 0); return g; });
    a.c.agir('boceja');
    await p.diz(c.voz, `hp_${c.id}`);
    const alvo = () => v3(x, 1.05, -0.95);
    const certo = usa[c.item]!;
    let erros = 0;
    for (;;) {
      // a mãozinha só mostra o certo depois de dois enganos
      const l = erros > 1 ? [certo, ...vivos.filter((g) => g !== certo)] : vivos;
      const q = l[await t.arrasta(() => l, alvo, 0.5, 0.9, erros ? undefined : `Leve para ${['ele', 'ela'][Number(c.voz === 'ovelha')]} o que ajuda`, 0.27)];
      if (q === certo) break;
      erros++;
      som.faz('errado'); a.c.negar(); void p.diz('capi', 'quase', false).catch(() => 0);
      const k = vivos.indexOf(q);
      await t.pula(q, postos[k], 0.25, 0.35, 1.12);
    }
    p.dica('');
    som.faz('certo');
    await t.pula(certo, v3(x, 0.98, -0.75), 0.5, 0.5, 1.3);
    a.c.careta = ''; a.c.humor = 'feliz';
    p.brilhos(v3(x, 1.3, -0.7), 12); p.coracoes(a, 6);
    if (c.fim === 'comer') { a.c.abrirBoca(1); await p.espera(0.3); a.c.abrirBoca(0); a.c.comer(); som.fx('gloc', 0.3); } else a.c.agir(c.fim);
    if (c.item === 'pano') void t.pula(certo, p.cabeca(a, -0.35).add(v3(0, 0, 0.3)), 0.2, 0.5, 0.9).catch(() => 0);
    p.faz('palmas', 'capi');
    vivos.forEach((g) => { if (g !== certo) void t.leva(0.3, (k) => g.scale.setScalar(Math.max(0.001, 1.12 * (1 - k)))).then(() => { g.visible = false; }).catch(() => 0); });
    await p.espera(0.6);
    await p.diz(c.voz, 'hp_obrigado');
    void t.leva(0.35, (k) => certo.scale.setScalar(Math.max(0.001, 1.2 * (1 - k)))).then(() => { certo.visible = false; }).catch(() => 0);
    await p.espera(0.4);
  }
  p.confete(); som.festa();
  for (const [i, a] of doentes.entries()) { a.c.agir(i % 2 ? 'palmas' : 'comemora'); }
  p.alegres('capi', ...casos.map((c) => c.voz)); p.faz('comemora', 'capi');
  await p.diz('capi', 'hp_fim');
  await p.espera(0.3);
}
