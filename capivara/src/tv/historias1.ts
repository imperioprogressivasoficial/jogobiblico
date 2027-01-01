/** As histórias da TV, de Gênesis a Samuel. Cada cena monta, anda sozinha e sai; as falas ficam em `falas.json` (povo, bento_tv_<id><cena>). */
import * as THREE from 'three';
import { cajado } from '../fe/pecas';
import * as C from '../povo/coisas';
import type { Pose } from '../movimento';
import { v3 } from '../palco';
import type { Episodio, Filme } from './filme';
import { LISTRADA, barba, cinto, faixinha, pano, reino, tiara, tunica, veu } from './figurino';
import * as P from './pecas';

const { faz } = P;
/* ---------- poses que se repetem ---------- */
export const junto = (p: Pose): void => { p.cala(1); for (const l of [1, -1] as const) { p.braco(l, -0.42, 0.75, 0.95); p.mao(l, 0.12, 0.5); } };
export const aberto = (p: Pose): void => { p.cala(1); for (const l of [1, -1] as const) { p.braco(l, 0.35, 0.5, 0.1); p.mao(l, 0.2, 0.05); } };
export const paraCima = (p: Pose): void => { p.cala(1); for (const l of [1, -1] as const) { p.braco(l, 1.75, 0.2); p.mao(l, 0.2, 0); } };
/** Aponta com a mão do lado `l`. */
export const aponta = (l: 1 | -1, sobe = 0.75) => (p: Pose): void => { p.cala(1); p.braco(l, sobe, 0.35, 0.1); p.mao(l, 0.1, 0); p.braco(-l as 1 | -1, -0.66, 0.1, 0.1); };
export const noPeito = (p: Pose): void => { p.cala(1); p.braco(1, -0.3, 0.78, 1.25); p.mao(1, 0.05, 0.6); p.braco(-1, -0.66, 0.1, 0.1); };
/** Uma coisa na frente da barriga de quem segura, que acompanha a respiração. */
export function segura(f: Filme, n: string, o: THREE.Object3D, y = 0.62, z = 0.42, giro = 0, tam = 1): THREE.Object3D {
  const c = f.c(n), r = c.raiz, g = r.rotation.y; f.pose(n, junto);
  f.poe(o, r.position.x + Math.sin(g) * z, r.position.y + y, r.position.z + Math.cos(g) * z, g + giro, tam); r.updateMatrixWorld(true); c.osso(8).attach(o); return o;
}
export const brota = (f: Filme, o: THREE.Object3D, tam: number, atraso = 0, seg = 0.5): void => { o.scale.setScalar(0.001); void f.leva(seg, (k) => o.scale.setScalar(Math.max(0.001, tam * (k + Math.sin(k * Math.PI) * 0.18))), atraso); };
export const corre = (g: THREE.Group, f: Filme, vel = 0.35): void => { const b = g.getObjectByName('brilho'); if (b) f.sempre((t) => { b.position.x = ((t * vel) % 1.02) - 0.5; }); };
export const cor = (f: Filme, n: number, x: number, y: number, z: number): void => f.p.coracoes({ c: { raiz: { scale: { y: 0.6 }, position: v3(x, y - 1, z) }, tamanho: 1 } } as never, n);

/* ---------- 1. o jardim ---------- */
const jardim: Episodio = {
  id: 'jardim', nome: 'O jardim do Éden', ref: 'Gênesis 2', verso: ['O Senhor Deus tomou o homem, e o colocou no jardim do Éden para cultivá-lo e guardá-lo.', 'Gênesis 2:15'],
  opcoes: [['gr_placa', 'Um nome'], ['gr_bolo', 'Um bolo'], ['gr_balao', 'Um balão']], pets: ['cachorrinho', 'gatinho', 'coelhinho', 'patinho'],
  elenco: { adao: { raca: 'panda', veste: [C.flor(0xffd45c, -0.3)] }, eva: { raca: 'raposa', veste: [C.flor(0xf7a8bd)] } },
  cenas: [
    (f) => {
      f.lugar('campo'); f.cam(0, 1.35, -1, 6.4, 4.2, 0, 0.12); f.cam(0, 1.25, -1, 5.4, 3.6, 6, 0.12);
      const r = f.poe(P.rio(1.0), 0, 0.02, 0.9, 0.06); corre(r, f);
      ([[-2.0, -1.2, 0xd8483f, 1.0], [1.9, -1.5, 0xf2a03d, 1.05], [-0.5, -2.8, 0xf6d04a, 1.15], [3.2, -3.2, 0, 1.2], [-3.4, -3.0, 0, 1.15]] as const).forEach(([x, z, c, t], i) => { const a = f.poe(P.arvore([0x6da544, 0x7cb342, 0x5f9a4a][i % 3], c), x, 0, z, i * 1.3); brota(f, a, t, 0.3 + i * 0.35, 0.8); f.depois(0.3 + i * 0.35, () => f.som.fx(`folha${1 + (i % 2)}`, 0.4)); });
      f.luz(0, 3.0, -4, 1.2); f.poe(faz(P.brisa));
    },
    (f) => {
      f.lugar('campo'); f.cam(0, 0.95, 0, 4.0, 2.7, 0); f.poe(P.arvore(0x6da544, 0xd8483f), -1.7, 0, -1.4); f.poe(P.arvore(0x7cb342), 1.9, 0, -2.2, 1);
      f.luz(0, 2.3, -0.6, 0.8); const c = f.quem('adao', 0, 0.2); const t = c.raiz.scale.x; c.raiz.scale.setScalar(0.001);
      void f.leva(0.9, (k) => c.raiz.scale.setScalar(Math.max(0.001, t * k)), 1.2).then(() => { f.p.brilhos(v3(0, 1.1, 0.5), 10); f.alegre('adao'); f.faz('espreguica', 'adao'); });
      f.depois(5, () => c.acenar());
    },
    async (f) => {
      f.lugar('campo'); f.cam(0, 0.8, 0.2, 4.4, 2.9, 0); f.poe(P.arvore(0x6da544, 0xf2a03d), 2.2, 0, -1.8, 1); f.quem('adao', -1.35, 0.1, 0.75); f.alegre('adao');
      const l = await Promise.all((['cachorrinho', 'gatinho', 'coelhinho', 'patinho'] as const).map((e, i) => f.pet(e, 0, 2.9 + i * 0.7, 0.35 + (i % 2) * 0.35, -1.57, [0.4, 0.38, 0.38, 0.36][i])));
      l.forEach((b, i) => f.depois(0.3 + i * 0.75, () => { void f.t.vaiAte(b, -0.45 + i * 0.68, 0, 0.35 + (i % 2) * 0.35, -0.55, 1.7).catch(() => 0); f.depois(1.5, () => { f.t.pia((['cachorrinho', 'gatinho', 'coelhinho', 'patinho'] as const)[i], 0.6); f.c('adao').falar(0.5); }); }));
    },
    (f) => {
      f.lugar('campo'); f.cam(0, 0.85, 0, 3.7, 2.6, 0); f.poe(P.arvore(0x7cb342, 0xd8483f), 0, 0, -1.7); f.dura = 7;
      const a = f.quem('adao', -0.62, 0, 0.2); a.humor = 'triste'; const l = f.luz(0.65, 1.1, 0, 0.6, 1.4);
      const e = f.quem('eva', 0.62, 0, -0.2), t = e.raiz.scale.x; e.raiz.scale.setScalar(0.001);
      void f.leva(0.8, (k) => e.raiz.scale.setScalar(Math.max(0.001, t * k)), 2.4).then(() => { l.visible = false; f.p.brilhos(v3(0.62, 1.1, 0.4), 12); f.a('adao').giro = 0.8; f.a('eva').giro = -0.8; f.alegre('adao', 'eva'); f.faz('comemora', 'adao'); cor(f, 5, 0, 1.3, 0.3); f.depois(2, () => f.faz('palmas', 'eva')); });
    },
    (f) => {
      f.lugar('campo'); f.cam(0, 1.0, 0, 4.6, 3.0, 0); f.poe(P.arvore(0x6da544, 0xf2a03d), -2.2, 0, -1.8); f.poe(P.arvore(0x5f9a4a, 0xd8483f), 2.3, 0, -2.2, 2); const r = f.poe(P.rio(0.8), 0, 0.02, 1.5); corre(r, f);
      const l = f.luz(-1.9, 1.35, -0.5, 0.75); f.quem('adao', -1.0, 0.2, 1.4); f.quem('eva', -0.1, 0.3, 1.4); f.alegre('adao', 'eva'); f.poe(faz(P.brisa));
      void f.anda('adao', 0.35, 0.2, -0.5, 0.42); void f.anda('eva', 1.2, 0.3, -0.7, 0.42); void f.leva(3.2, (k) => { l.position.x = -1.9 + k * 1.35; }); f.depois(3.8, () => { f.c('eva').acenar(); });
    },
  ],
};

/* ---------- 2. Babel ---------- */
/** Torre em anéis de tijolo; cada andar é uma peça, para crescer. */
function torre(f: Filme, n: number, x: number, z: number, tam = 1): THREE.Group[] {
  return Array.from({ length: n }, (_, i) => f.poe(faz((o) => { const r = 1.05 - i * 0.045, k = Math.round(r * 13); for (let q = 0; q < k; q++) { const a = (q / k) * Math.PI * 2 + (i % 2) * 0.22; if (i < 4 && Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) > 0) continue; o.em(Math.sin(a) * r, i * 0.21, Math.cos(a) * r, () => P.tijolo(o, q + i), a); } }), x, 0, z, 0, tam));
}
const babel: Episodio = {
  id: 'babel', nome: 'A torre que não acabou', ref: 'Gênesis 11', verso: ['Se o Senhor não edificar a casa, em vão trabalham os que a edificam.', 'Salmos 127:1'],
  opcoes: [['am_grita', 'Ninguém se entendia'], ['gr_tijolo', 'Acabou o tijolo'], ['gr_relogio', 'Era hora de dormir']],
  elenco: { a: { raca: 'raposa', roupa: tunica(0x4f8fb0), veste: [pano(0xe9d9b6, 0xb8553f)] }, b: { raca: 'jumento', roupa: tunica(0xb8653f), veste: [pano(0xd9c08a, 0x4a7fb5)] }, c: { raca: 'macaco', roupa: tunica(0x6f9a4a), veste: [faixinha(0xd8483f)] }, d: { raca: 'ovelha', roupa: tunica(0xc98aa8), veste: [veu(0xf5e2c0, 0xc98aa8)] } },
  cenas: [
    (f) => { f.lugar('rua'); f.cam(0, 0.85, 0, 4.4, 2.9, 0); f.quem('a', -1.35, 0, 0.7); f.quem('b', -0.45, -0.35, 0.25); f.quem('c', 0.5, -0.3, -0.3); f.quem('d', 1.4, 0.05, -0.7); f.alegre('a', 'b', 'c', 'd'); f.fala_('a', 1.4, 0.3); f.fala_('d', 1.4, 1.8); f.depois(1.2, () => f.c('b').acenar()); f.fala_('c', 1.2, 3.2); f.depois(3.4, () => f.faz('comemora', 'a', 'd')); },
    (f) => { f.lugar('deserto'); f.cam(0, 1.05, 0, 4.6, 3.1, 0); torre(f, 3, 0.95, -0.9); f.quem('a', -1.25, 0.2, 0.5); f.quem('c', -0.45, 0.45, 0.45); f.alegre('a', 'c'); f.pose('a', aponta(-1, 1.5)); f.olha('a', 0.4, 0.6); f.olha('c', 0.2, 0.7); f.fala_('a', 2, 0.4); f.depois(2.6, () => f.faz('palmas', 'c')); void f.leva(3, () => 0).then(() => f.cam(0.2, 1.45, 0, 5.0, 3.7, 2.6)); },
    (f) => {
      f.lugar('deserto'); f.cam(0, 1.0, 0, 4.8, 3.2, 0); f.cam(0.3, 1.35, 0, 5.6, 4.0, 4.5); const l = torre(f, 13, 0.7, -1.0); l.forEach((o, i) => { if (i < 3) return; brota(f, o, 1, 0.2 + (i - 3) * 0.42, 0.3); f.depois(0.3 + (i - 3) * 0.42, () => f.som.fx('toc', 0.35, 0.7 + i * 0.03)); });
      for (const [n, x, z, g] of [['a', -1.7, 0.4, 1.3], ['b', -0.75, 0.55, 1.3], ['d', 2.2, 0.35, -0.9]] as const) f.quem(n, x, z, g); const t = segura(f, 'b', faz((o) => P.tijolo(o, 1)), 0.6, 0.42); f.faz('forca', 'a'); f.depois(1.8, () => f.faz('forca', 'd')); f.sempre((s) => { t.visible = s % 1.7 < 1.3; });
    },
    (f) => {
      f.lugar('deserto'); f.cam(0, 0.85, 0.2, 3.7, 2.6, 0); torre(f, 9, 0, -2.2); f.quem('a', -0.8, 0.2, 0.85); f.quem('b', 0.8, 0.2, -0.85); f.dura = 7;
      f.pose('a', aponta(-1, 0.4)); f.fala_('a', 1.3, 0.8); f.depois(2.6, () => { const b = segura(f, 'b', faz(P.banana), 0.62, 0.42, 0, 1.3); brota(f, b, b.scale.x); f.som.fx('pop2', 0.5); f.alegre('b'); });
      f.depois(4, () => { f.pose('a', aberto); f.c('a').careta = 'aflito'; f.p.etiqueta('q1', '?', v3(-0.8, 1.75, 0.2)); f.som.fx('boing', 0.4, 0.9); }); f.depois(5, () => { f.c('b').careta = 'aflito'; f.p.etiqueta('q2', '?', v3(0.8, 1.75, 0.2)); }); f.sempre(() => 0);
    },
    (f) => { f.lugar('deserto'); f.cam(0, 1.2, 0, 5.4, 3.5, 0); torre(f, 9, 0, -1.6); const n = f.poe(faz((o) => { for (const [x, y, r] of [[0, 0, 0.5], [0.5, -0.08, 0.36], [-0.5, -0.06, 0.4]]) o.cor(0xffffff, 1, 'liso', 0.25).bola(r, x, y, 0, 1, 0.8, 0.7, 0, 0, 0, 18); }), 0.2, 2.5, -1.4); f.sempre((t) => { n.position.x = 0.2 + Math.sin(t * 0.5) * 0.3; }); f.quem('a', -0.7, 0.4, -1.4); f.quem('b', 0.7, 0.4, 1.4); f.quem('c', -0.3, 0.8, -0.5); f.quem('d', 0.35, 0.8, 0.5); void f.anda('a', -3.6, 0.2, -1.4, 0.42); void f.anda('b', 3.6, 0.2, 1.4, 0.42); f.depois(1.4, () => { void f.anda('c', -3.2, 1.0, -1.2, 0.42); void f.anda('d', 3.2, 1.0, 1.2, 0.42); }); },
  ],
};

/* ---------- 3. Abraão ---------- */
const abraao: Episodio = {
  id: 'abraao', nome: 'As estrelas de Abraão', ref: 'Gênesis 15 e 21', verso: ['Olhe agora para o céu e conte as estrelas, se é que você pode contá-las. Assim será a sua descendência.', 'Gênesis 15:5'],
  opcoes: [['gr_estrela', 'As estrelas'], ['gr_balao', 'Os balões'], ['gr_aviao', 'Os aviões']],
  elenco: { abraao: { raca: 'leao', roupa: tunica(0x8a6a4a, 0xf0d9a4), veste: [pano(0xf0e2c4, 0x8a4a3a), barba()] }, sara: { raca: 'ovelha', roupa: tunica(0x9a7fb8), veste: [veu(0xe8d6f0, 0x7a5a9c)] } },
  cenas: [
    (f) => { f.lugar('deserto'); f.cam(0, 0.95, 0, 4.4, 2.9, 0); f.poe(P.tenda(), 1.0, 0, -1.6, -0.2, 1.15); f.quem('abraao', -0.85, 0.2, 0.4); f.quem('sara', 0.25, 0.25, -0.3); const c = f.poe(faz(cajado), -1.42, 0, 0.45, 0, 0.72); c.rotation.z = 0.05; f.depois(1.6, () => { f.c('sara').humor = 'triste'; }); f.depois(2.2, () => { f.c('abraao').humor = 'triste'; f.a('abraao').giro = 0.9; f.faz('olha', 'abraao'); }); },
    (f) => { f.lugar('deserto', true); f.cam(0, 1.3, 0, 4.4, 3.2, 0); f.cam(0.2, 1.75, 0, 5, 4, 5); f.poe(P.tenda(), 1.9, 0, -1.8, -0.4, 1.1); f.poe(faz(P.lampada), 1.25, 0, -0.5, 0, 1.2); f.quem('abraao', -0.7, 0.3, 0.6); f.olha('abraao', 0.5, 0.8); f.luz(0.9, 3.0, -2.5, 0.9, 2.2); f.depois(3, () => { f.pose('abraao', aponta(1, 1.4)); }); },
    (f) => {
      f.lugar('deserto', true); f.cam(0, 1.7, 0, 5, 3.9, 0); f.quem('abraao', -1.35, 0.4, 0.7); f.olha('abraao', 0.6, 0.8); f.pose('abraao', aponta(1, 1.5)); f.fala_('abraao', 3, 0.3); f.dura = 7;
      for (let i = 0; i < 26; i++) { const o = f.poe(faz((q) => q.cor(0xffe48a, 0.5, 'liso', 1.1).forma(estrela5, 0.05, 0, 0, 0, 0, 0, 0, 1, 0.02).halo(0, 0, 0.1, 0xffe9a8, 0.9, 0.1 + (i % 9) * 0.1, 0.55)), -0.75 + meio(i + 1, 2) * 3.3, 1.75 + meio(i + 1, 3) * 1.85, -1.5, 0, 1); brota(f, o, 0.55 + (i % 3) * 0.2, i < 3 ? 0.4 + i * 0.75 : 2.6 + (i - 3) * 0.13, 0.35); f.depois(i < 3 ? 0.4 + i * 0.75 : 2.6 + (i - 3) * 0.13, () => f.som.sino?.(i % 5)); }
      f.depois(5.2, () => { f.pose('abraao', C.POSE.mostra); f.faz('coca', 'abraao'); });
    },
    (f) => { f.lugar('deserto', true); f.cam(0, 1.0, 0, 3.5, 2.5, 0); f.quem('abraao', 0, 0.2, 0.15); f.luz(0.95, 1.7, -0.7, 0.75); f.depois(1.8, () => { f.pose('abraao', noPeito); f.alegre('abraao'); cor(f, 4, 0, 1.2, 0.5); }); f.depois(4, () => f.c('abraao').orar(6)); },
    (f) => { f.lugar('deserto'); f.cam(0, 0.95, 0, 3.8, 2.7, 0); f.poe(P.tenda(0x4f8fa8), 0.1, 0, -1.9, 0, 1.25); f.quem('sara', 0.45, 0.2, -0.25); f.quem('abraao', -0.6, 0.15, 0.5); f.alegre('sara', 'abraao'); const b = segura(f, 'sara', P.bebe(0xbfe0f0), 0.5, 0.38, 0, 1); f.sempre((t) => { b.rotation.z = Math.sin(t * 1.4) * 0.09; }); f.faz('palmas', 'abraao'); f.fala_('sara', 2, 0.8); cor(f, 6, 0.3, 1.4, 0.3); f.depois(2.6, () => { f.faz('danca', 'abraao'); cor(f, 5, 0, 1.5, 0.3); }); },
  ],
};
/** Espalha sem amontoar (Halton). */
function meio(i: number, b: number): number { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
const estrela5 = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.075 : 0.17; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })();

/* ---------- 4. José ---------- */
const jose: Episodio = {
  id: 'jose', nome: 'A roupa colorida de José', ref: 'Gênesis 37 a 45', verso: ['Perdoem uns aos outros. Assim como Cristo perdoou vocês, façam vocês também.', 'Colossenses 3:13'],
  opcoes: [['am_abraca', 'Perdoou'], ['am_grita', 'Brigou'], ['am_sai', 'Foi embora']],
  elenco: { jose: { raca: 'coelho', roupa: LISTRADA, tam: 0.56 }, pai: { raca: 'tartaruga', roupa: tunica(0x9c6b4a), veste: [barba()] }, i1: { raca: 'raposa', roupa: tunica(0x6b7f4a), veste: [pano(0xd9c08a, 0x5a6a3a)] }, i2: { raca: 'jumento', roupa: tunica(0x5a6f8a), veste: [faixinha(0xb8553f)] }, rei: { raca: 'leao', roupa: tunica(0xf5f0e2, 0xe8c36a), veste: [reino()] } },
  cenas: [
    (f) => { f.lugar('casa'); f.cam(0, 0.85, 0, 3.8, 2.6, 0); f.quem('pai', -0.9, 0, 0.7); f.quem('jose', 0.35, 0.2, -0.3); f.alegre('pai', 'jose'); f.p.brilhos(v3(0.35, 0.8, 0.6), 10); f.depois(0.8, () => f.faz('gira', 'jose')); f.faz('palmas', 'pai'); f.depois(2.6, () => f.faz('danca', 'jose')); },
    (f) => { f.lugar('deserto'); f.cam(0, 0.9, 0, 4.6, 3, 0); f.dura = 7; f.quem('i1', -1.55, 0.05, 0.9); f.quem('i2', -0.7, -0.3, 0.8); f.c('i1').careta = f.c('i2').careta = 'bravo'; f.quem('jose', 0.6, 0.35, -0.7); f.depois(0.6, () => f.pose('i1', aponta(1, 0.5))); f.depois(1.8, () => { f.c('jose').humor = 'triste'; void f.anda('jose', 3.5, 0.5, 1.4, 0.55); }); },
    (f) => { f.lugar('rua'); f.cam(0, 0.95, 0, 4.4, 2.9, 0); f.luz(-1.35, 1.5, -0.6, 0.65); f.quem('jose', -0.3, 0.2, 0.3); f.alegre('jose'); f.poe(P.saco(0xd9b277), 1.35, 0, -0.2, 0, 1.1); f.poe(P.saco(0xcaa066), 1.85, 0, 0.1, 0, 0.95); const s = segura(f, 'jose', P.saco(0xe0bd84), 0.34, 0.42, 0, 0.62); void f.anda('jose', 0.65, 0.35, 0.3, 0.5).then(() => { f.som.fx('mole1', 0.5); s.visible = false; f.pose('jose', () => 0); f.poe(P.saco(0xe0bd84), 1.1, 0, 0.55, 0, 0.8); f.faz('comemora', 'jose'); }); },
    (f) => { f.lugar('palacio'); f.cam(0, 1.0, 0, 4.4, 2.9, 0); f.poe(faz(P.trono), -1.0, 0, -0.9, 0.3); const r = f.quem('rei', -0.98, -0.72, 0.35); r.raiz.position.y = 0.36; r.senta(1); f.alegre('rei'); f.quem('jose', 0.35, 0.3, -0.7); f.alegre('jose'); f.pose('jose', aponta(-1, 0.3)); ([[1.35, -0.4, 1], [1.95, -0.55, 1.1], [1.65, 0.1, 0.9], [1.62, -0.45, 0.85]] as const).forEach(([x, z, t], i) => { const s = f.poe(P.saco([0xd9b277, 0xcaa066, 0xe0bd84][i % 3]), x, i === 3 ? 0.62 : 0, z); brota(f, s, t, 0.6 + i * 0.6); f.depois(0.6 + i * 0.6, () => f.som.fx('mole2', 0.4)); }); f.depois(3.4, () => f.faz('palmas', 'rei')); },
    (f) => { f.lugar('palacio'); f.cam(0, 0.85, 0, 4.2, 2.8, 0); f.dura = 8; f.quem('i1', 0.65, 0.15, -0.9); f.quem('i2', 1.45, -0.1, -0.8); f.c('i1').humor = f.c('i2').humor = 'triste'; f.quem('jose', -1.3, 0.2, 0.9); f.depois(1.6, () => void f.anda('jose', -0.35, 0.2, 1.1, 0.7).then(() => { f.alegre('jose', 'i1', 'i2'); void f.abraca('jose', 'i1', { x: 0.2, z: 0.18, seg: 3 }); f.depois(1, () => cor(f, 7, 0.2, 1.3, 0.3)); f.depois(3, () => { cor(f, 5, 0.9, 1.4, 0.3); f.faz('comemora', 'i2'); }); })); },
  ],
};

/* ---------- 5. o bebê no cestinho ---------- */
const margem = (f: Filme, frente = false): THREE.Group => { f.lugar('campo'); const r = f.poe(P.rio(1.9, 0x4fa8c8), 0, 0.02, 0.35); corre(r, f); for (const [x, z, t] of [[-2.2, -0.75, 1], [-1.75, -0.95, 1.15], [1.9, -0.8, 1.1], [2.35, -0.6, 0.95], ...(frente ? [] : [[-2.4, 1.35, 0.8], [2.5, 1.4, 0.75]])] as const) f.poe(P.moita(0x7fa845, 0.95, 10), x, 0, z, x, t); return r; };
const cesto: Episodio = {
  id: 'cesto', nome: 'O bebê no cestinho', ref: 'Êxodo 2', verso: ['O Senhor guardará a sua saída e a sua entrada, desde agora e para todo o sempre.', 'Salmos 121:8'],
  opcoes: [['gr_cesta', 'Num cestinho'], ['gr_arvore', 'Numa árvore'], ['gr_trem', 'Num trem']],
  elenco: { mae: { raca: 'ovelha', roupa: tunica(0x4f8fa8), veste: [veu(0xf0e2c4, 0x4f8fa8)] }, miria: { raca: 'coelho', roupa: tunica(0xe8a24e), veste: [C.flor(0xf7a8bd)], tam: 0.46, cabeca: 1.08 }, princesa: { raca: 'raposa', roupa: tunica(0xf5f0e2, 0xe8c36a), veste: [tiara()] } },
  cenas: [
    (f) => { f.lugar('casa', true); f.cam(0, 0.85, 0, 3.5, 2.5, 0); f.poe(faz(P.lampada), -1.2, 0.0, 0.2, 0, 1.3); f.quem('mae', 0.1, 0.1, -0.1); f.c('mae').careta = 'aflito'; const b = segura(f, 'mae', P.bebe(), 0.5, 0.38); f.sempre((t) => { b.rotation.z = Math.sin(t * 1.3) * 0.1; }); f.quem('miria', 1.05, 0.25, -0.7); f.depois(3.6, () => { f.alegre('mae'); f.som.brilho(); f.p.brilhos(v3(0.1, 1.5, 0.4), 6); f.faz('comemora', 'miria'); }); },
    (f) => { margem(f); f.cam(0, 0.8, 0.1, 4.2, 2.9, 0); f.quem('mae', -0.75, -0.95, 0.35); f.quem('miria', -1.65, -0.5, 0.6); const c = f.poe(faz(P.cestinho), -0.45, 0.35, -0.55, 0, 0.75), b = P.bebe(); c.add(b); b.position.set(-0.05, 0.22, 0); b.scale.setScalar(0.95); f.pose('mae', junto); void f.leva(1.6, (k) => { c.position.set(-0.45 + k * 0.5, 0.35 - k * 0.3, -0.55 + k * 0.75); }, 1).then(() => { f.som.fx('agua1', 0.4); f.pose('mae', noPeito); f.sempre((t) => { c.position.x = 0.05 + t * 0.14; c.position.y = 0.05 + Math.sin(t * 2) * 0.02; c.rotation.z = Math.sin(t * 1.7) * 0.05; }); f.depois(1, () => f.c('mae').acenar()); }); },
    (f) => { margem(f, true); f.cam(0, 0.7, 0.2, 3.8, 2.6, 0); const m = f.quem('miria', -1.25, -0.75, 0.5); for (const [x, z] of [[-1.62, -0.35], [-1.25, -0.28], [-0.88, -0.35]]) f.poe(P.moita(0x7fa845, 0.5, 9), x, 0, z, x * 3, 1); f.sempre((t) => { m.raiz.position.y = Math.max(0, Math.sin(t * 1.1)) * 0.0; m.raiz.position.x = -1.25 + Math.sin(t * 0.9) * 0.12; }); f.pose('miria', (p) => { p.cala(1); p.braco(1, 1.23, 0.05, 1.36); p.mao(1, 0.4, 0); }); const c = f.poe(faz(P.cestinho), 0.3, 0.05, 0.3, 0, 0.75), b = P.bebe(); c.add(b); b.position.set(-0.05, 0.22, 0); f.sempre((t) => { c.position.x = 0.3 + t * 0.12; c.position.y = 0.05 + Math.sin(t * 2) * 0.02; c.rotation.z = Math.sin(t * 1.7) * 0.05; }); },
    (f) => { margem(f, true); f.cam(0, 0.85, 0.1, 3.6, 2.6, 0); f.dura = 6.5; f.quem('princesa', 0.3, -0.85, -0.1); const c = f.poe(faz(P.cestinho), -0.9, 0.05, 0.2, 0, 0.75), b = P.bebe(); c.add(b); b.position.set(-0.05, 0.22, 0); void f.leva(1.4, (k) => { c.position.x = -0.9 + k * 1.15; c.position.z = 0.2 - k * 0.25; }).then(() => { f.som.fx('cuic2', 0.3, 1.5); f.a('princesa').olha = new THREE.Vector2(0, -0.5); f.depois(0.9, () => { b.removeFromParent(); const n = segura(f, 'princesa', P.bebe(), 0.5, 0.38, 0, 0.9); brota(f, n, n.scale.x, 0, 0.3); f.alegre('princesa'); f.a('princesa').olha = null; cor(f, 7, 0.3, 1.4, -0.4); f.sempre((t) => { n.rotation.z = Math.sin(t * 1.4) * 0.1; }); }); }); },
    (f) => { f.lugar('campo'); f.cam(0, 0.85, 0, 4.0, 2.7, 0); f.poe(P.arvore(0x6da544, 0xf2a03d), -2, 0, -1.6); f.quem('princesa', -0.95, 0, 0.7); f.quem('mae', 0.35, 0.05, -0.35); f.quem('miria', 1.35, 0.3, -0.6); f.alegre('princesa', 'mae', 'miria'); const b = segura(f, 'mae', P.bebe(), 0.5, 0.38); f.sempre((t) => { b.rotation.z = Math.sin(t * 1.4) * 0.1; }); f.luz(0.3, 2.2, -1.4, 0.7); f.depois(0.8, () => f.faz('comemora', 'miria')); f.fala_('princesa', 1.8, 0.4); f.depois(2.2, () => { f.faz('palmas', 'princesa'); cor(f, 7, 0.35, 1.4, 0.3); }); f.depois(3.6, () => f.c('miria').pular()); },
  ],
};

/* ---------- 6. o maná ---------- */
const flocos = (n: number, l = 5, p = 2.4): THREE.Group => faz((o) => { for (let i = 0; i < n; i++) o.cor(0xfffaf0, 0.8, 'liso', 0.08).bola(o.s(0.035, 0.06), o.s(-l / 2, l / 2), 0.03, o.s(-p / 2, p / 2), 1.2, 0.7, 1, 0, 0, 0, 7); });
const cestaMana = (o: Parameters<typeof P.cestinho>[0]): void => { for (let k = 0; k < 4; k++) o.cor(k % 2 ? 0xc49357 : 0xb07f45, 0.95, 'palha').aro(0.19 + k * 0.015, 0.028, 0, 0.03 + k * 0.045, 0, Math.PI / 2); for (let i = 0; i < 16; i++) o.cor(0xfffaf0, 0.8, 'liso', 0.08).bola(0.055, Math.cos(i * 2.4) * (0.03 + i * 0.01), 0.2 + (i % 3) * 0.02, Math.sin(i * 2.4) * (0.03 + i * 0.01), 1, 0.8, 1, 0, 0, 0, 8); };
const mana: Episodio = {
  id: 'mana', nome: 'O pão que caiu do céu', ref: 'Êxodo 16', verso: ['O Senhor é o meu pastor; nada me faltará.', 'Salmos 23:1'],
  opcoes: [['gr_pao', 'Pãozinho'], ['gr_pipoca', 'Pipoca'], ['gr_sorvete', 'Sorvete']],
  elenco: { moises: { raca: 'leao', roupa: tunica(0xb8553f), veste: [pano(0xf0e2c4, 0xb8553f), barba()] }, a: { raca: 'raposa', roupa: tunica(0x4f8fb0), veste: [veu(0xf5e2c0, 0x4f8fb0)] }, b: { raca: 'jumento', roupa: tunica(0x6f9a4a), veste: [pano(0xd9c08a, 0x6f9a4a)] }, c: { raca: 'coelho', roupa: tunica(0xe8a24e), tam: 0.44, cabeca: 1.08 } },
  cenas: [
    (f) => { f.lugar('deserto'); f.cam(0, 0.95, 0, 4.8, 3.1, 0); f.quem('moises', 0.6, 0, 1.35); f.quem('a', -0.4, 0.1, 1.35); f.quem('c', -1.15, 0.35, 1.35); f.quem('b', -2.0, 0.05, 1.35); void f.anda('moises', 1.6, 0, 1.0, 0.17); void f.anda('a', 0.6, 0.1, 1.0, 0.17); void f.anda('c', -0.15, 0.35, 0.8, 0.17); void f.anda('b', -1.0, 0.05, 0.8, 0.17); f.c('c').humor = 'triste'; f.c('a').careta = f.c('b').careta = 'aflito'; },
    (f) => { f.lugar('deserto'); f.cam(0, 1.05, 0, 4.2, 2.9, 0); f.quem('a', -1.35, 0.1, 0.5); f.quem('b', -0.45, -0.1, 0.3); f.quem('c', 0.35, 0.45, 0.1); f.quem('moises', 1.45, 0, -0.6); f.c('a').careta = f.c('b').careta = 'bravo'; f.c('c').humor = 'triste'; f.fala_('b', 1.4, 0.2); f.fala_('a', 1.2, 1.2); f.pose('b', aberto); f.depois(1.6, () => f.luz(0.4, 2.5, -1.6, 0.9)); f.depois(2.6, () => { f.c('moises').orar(4); }); },
    (f) => { f.lugar('deserto'); f.cam(0, 0.75, 0.2, 4.2, 2.8, 0); f.poe(P.tenda(), -1.5, 0, -1.9, 0.2, 1.05); f.poe(P.tenda(0x4f8fa8), 1.5, 0, -2.1, -0.2, 1.05); const l = [0, 1, 2].map((i) => { const g = f.poe(flocos(46), 0, 0, 0.4, i * 1.1); brota(f, g, 1, 0.1 + i * 0.35, 0.5); return g; }); void l; f.quem('c', -0.55, 0.1, 0.4); f.quem('a', 0.6, -0.1, -0.3); f.depois(0.8, () => { f.c('c').pular(); f.som.brilho(); f.a('a').olha = new THREE.Vector2(0, -0.5); f.pose('a', aberto); f.p.etiqueta('q1', '?', v3(0.6, 1.62, -0.1)); }); f.fala_('a', 1.1, 2.2); },
    (f) => { f.lugar('deserto'); f.cam(0, 0.8, 0.1, 4.2, 2.8, 0); f.poe(flocos(90), 0, 0, 0.3); f.quem('b', -1.35, 0, 0.5); f.quem('a', -0.3, 0.1, 0.1); f.quem('c', 0.65, 0.35, -0.2); f.quem('moises', 1.5, -0.05, -0.5); for (const n of ['b', 'a']) { segura(f, n, faz(cestaMana), 0.4, 0.44, 0, 0.95); f.alegre(n); } f.alegre('c', 'moises'); f.sempre((t, dt) => { if (Math.random() < dt * 1.2) f.c(Math.sin(t) > 0 ? 'c' : 'moises').comer(); }); f.som.mastiga("pao" as never); f.depois(2.4, () => { f.faz('comemora', 'c'); cor(f, 5, 0.65, 1.1, 0.4); }); },
    (f) => { f.lugar('deserto'); f.cam(0, 1.1, 0, 4.8, 3.2, 0); f.poe(flocos(90, 6, 3), 0, 0, 0.2); const l = [0, 1].map((i) => { const g = f.poe(faz((o) => { for (let k = 0; k < 46; k++) o.cor(0xfffaf0, 0.8, 'liso', 0.2).bola(o.s(0.03, 0.055), o.s(-3, 3), o.s(0, 3.2), o.s(-1.6, 0.9), 1, 1, 1, 0, 0, 0, 6); }), 0, i * 3.2, 0); return g; }); f.sempre((_, dt) => l.forEach((g) => { g.position.y -= dt * 0.55; if (g.position.y < -3.2) g.position.y += 6.4; })); f.luz(0, 3.2, -2.5, 1.1); for (const [n, x, z] of [['b', -1.6, 0], ['a', -0.6, 0.2], ['c', 0.35, 0.5], ['moises', 1.35, 0]] as const) { f.quem(n, x, z, -x * 0.2); f.alegre(n); } f.faz('danca', 'a', 'c'); f.faz('palmas', 'b'); f.depois(1, () => f.pose('moises', paraCima)); },
  ],
};

/* ---------- 7. Jericó ---------- */
function muralha(f: Filme, z = -1.5): THREE.Group[] {
  return Array.from({ length: 7 }, (_, i) => f.poe(faz((o) => { for (let y = 0; y < 8; y++) for (let k = 0; k < 3; k++) { const x = -0.33 + k * 0.33 + (y % 2) * 0.06; o.cor(o.um([0xd9b988, 0xcfac78, 0xe3c798]), 1, 'pedra').varia(0.05).cubo(0.36, 0.3, 0.5, x, y * 0.29, 0, 0, 0, 0, 0.03); } if (i % 2 === 0) { o.cor(0xcfac78, 1, 'pedra').cubo(1.16, 2.9, 0.72, 0, 0, 0, 0, 0, 0, 0.03).cubo(1.3, 0.16, 0.86, 0, 2.9, 0); for (const q of [-0.5, 0, 0.5]) o.cubo(0.24, 0.24, 0.86, q, 3.05, 0, 0, 0, 0, 0.03); o.cor(0x5b3a22, 1).cubo(0.24, 0.44, 0.06, 0, 2.0, 0.35, 0, 0, 0, 0.02); } else for (const q of [-0.36, 0.02, 0.4]) o.cor(0xcfac78, 1, 'pedra').cubo(0.24, 0.22, 0.5, q, 2.32, 0, 0, 0, 0, 0.03); }), -3.3 + i * 1.1, 0, z));
}
const sopra = (p: Pose): void => { p.cala(1); p.braco(1, 0.25, 0.75, 1.0); p.mao(1, 0.35, 0.3); p.braco(-1, 0.05, 0.7, 1.0); p.mao(-1, 0.3, 0.35); };
const jerico: Episodio = {
  id: 'jerico', nome: 'As muralhas de Jericó', ref: 'Josué 6', verso: ['Seja forte e corajoso. Não tenha medo, pois o Senhor, seu Deus, está com você por onde quer que você andar.', 'Josué 1:9'],
  opcoes: [['gr_castelo', 'Andaram em volta'], ['gr_bola', 'Jogaram bola'], ['gr_trem', 'Andaram de trem']],
  elenco: { josue: { raca: 'leao', roupa: tunica(0xb8433f, 0xe8c36a), veste: [faixinha(0xe8c36a), cinto(0x7a4a2a)] }, a: { raca: 'raposa', roupa: tunica(0x4f8fb0), veste: [pano(0xe9d9b6, 0x4f8fb0)] }, b: { raca: 'macaco', roupa: tunica(0x6f9a4a), veste: [pano(0xf0e2c4, 0x6f9a4a)] }, c: { raca: 'jumento', roupa: tunica(0x8a6fb0), veste: [pano(0xe9d9b6, 0x8a6fb0)] } },
  cenas: [
    (f) => { f.lugar('deserto'); f.cam(0, 1.1, 0, 4.4, 3, 0); f.cam(0, 1.75, -0.5, 6.2, 4.2, 5.5); muralha(f); f.quem('josue', -0.5, 0.75, 2.7); f.quem('a', 0.5, 0.85, -2.7); f.olha('josue', 0, 0.8); f.olha('a', 0, 0.8); f.depois(3, () => f.faz('coca', 'josue')); },
    (f) => { f.lugar('deserto'); f.cam(0, 1.05, 0, 3.8, 2.7, 0); muralha(f, -2.6); f.quem('josue', -0.3, 0.2, 0.55); f.luz(1.25, 1.85, -0.8, 0.8); f.depois(1.4, () => { f.pose('josue', (p) => { p.cala(1); p.braco(1, 1.23, 0.75, 0.92); p.mao(1, -0.3, 0.55); p.braco(-1, -0.66, 0.1, 0.1); }); }); f.depois(4, () => { f.pose('josue', noPeito); f.alegre('josue'); }); },
    (f) => { f.lugar('deserto'); f.cam(0, 1.2, 0, 5.4, 3.4, 0); muralha(f, -1.9); f.dura = 7; const l = ['josue', 'a', 'b', 'c']; l.forEach((n, i) => { f.quem(n, -1.6 - i * 0.95, 0.55, 1.57); void f.anda(n, 3.4 - i * 0.95 + 3, 0.55, 1.57, 0.62); }); for (let i = 0; i < 3; i++) f.depois(0.6 + i * 1.7, () => { f.p.etiqueta('q1', String(i + 1), v3(0, 2.6, 0.2)); f.som.fx('toc', 0.4, 0.9 + i * 0.1); }); f.sempre((_, dt) => { if (Math.random() < dt * 3) f.p.poeira(v3(f.c('b').raiz.position.x, 0, 0.6), 1); }); },
    (f) => { void f.som.aquece('trombeta'); f.p.etiqueta('q1', '7', v3(0, 2.55, 0)); f.lugar('deserto'); f.cam(0, 1.15, 0, 4.6, 3.1, 0); muralha(f, -2.0); f.dura = 6.5; for (const [n, x, g] of [['a', -1.45, 0.3], ['b', -0.5, 0.15], ['c', 0.5, -0.15], ['josue', 1.5, -0.35]] as const) { f.quem(n, x, 0.3, g); if (n !== 'josue') { f.depois(1.2, () => { const c = f.c(n), o = f.poe(faz(P.trombeta), x + Math.sin(g) * 0.36, 0.72, 0.3 + Math.cos(g) * 0.36, g + 0.75, 1.0); c.raiz.updateMatrixWorld(true); c.osso(1).attach(o); f.pose(n, sopra); }); } } for (const [s, q] of [[1.8, 0.8], [2.4, 1], [3, 1.2]]) f.depois(s, () => f.som.fx('trombeta', 0.5, q)); f.depois(4, () => { f.pose('josue', paraCima); f.c('josue').falar(2); for (const n of ['a', 'b', 'c']) f.c(n).pular(); f.som.fx('leao', 0.3, 1.1); }); },
    (f) => { f.lugar('deserto'); f.cam(0, 1.35, 0, 5.4, 3.6, 0); const l = muralha(f, -1.6); f.dura = 6; for (const [n, x] of [['a', -1.6], ['b', -0.55], ['c', 0.55], ['josue', 1.65]] as const) f.quem(n, x, 0.8, x < 0 ? 0.3 : -0.3); l.forEach((o, i) => { const s = 0.4 + Math.abs(i - 3) * 0.3; void f.leva(0.9, (k) => { o.rotation.x = -k * 1.42; o.rotation.z = (i % 2 ? 1 : -1) * k * 0.08; o.position.y = -k * 0.15; }, s).then(() => { f.som.fx('trovao', 0.22, 1.5); f.p.poeira(o.position.clone().setZ(-1), 8); f.p.poeira(o.position.clone().setZ(-1.6), 6); }); }); f.depois(2.4, () => { for (const n of ['a', 'b', 'c', 'josue']) { f.alegre(n); f.a(n).giro = 0; } f.faz('comemora', 'a', 'c'); f.faz('danca', 'b'); f.pose('josue', paraCima); f.p.confete(); f.som.festa(); }); },
  ],
};

/* ---------- 8. Rute ---------- */
const rute: Episodio = {
  id: 'rute', nome: 'Rute, a amiga fiel', ref: 'Rute 1 a 4', verso: ['Aonde quer que você for, eu irei. O seu povo será o meu povo, e o seu Deus o meu Deus.', 'Rute 1:16'],
  opcoes: [['am_abraca', 'Ficou junto'], ['am_sai', 'Foi embora'], ['am_grita', 'Brigou']],
  elenco: { noemi: { raca: 'tartaruga', roupa: tunica(0x7a6a9c), veste: [veu(0xe6dcf0, 0x7a6a9c)] }, rute: { raca: 'ovelha', roupa: tunica(0xd97a6a), veste: [veu(0xfbe6c8, 0xd97a6a)] }, boaz: { raca: 'leao', roupa: tunica(0x4f8f7a), veste: [pano(0xf0e2c4, 0x4f8f7a)] } },
  cenas: [
    (f) => { f.lugar('rua'); f.cam(0, 0.85, 0, 3.9, 2.7, 0); f.quem('noemi', -0.5, 0.2, 0.3); f.c('noemi').humor = 'triste'; f.poe(P.saco(0xa98a6a), -1.35, 0, 0.35, 0, 0.7); f.quem('rute', 0.75, 0.1, -0.7); f.c('rute').careta = 'aflito'; f.depois(2.2, () => f.pose('noemi', aponta(-1, 0.2))); f.depois(3, () => { f.a('noemi').giro = -0.7; }); },
    (f) => { f.lugar('rua'); f.cam(0, 0.85, 0, 3.5, 2.5, 0); f.dura = 7; f.quem('noemi', -0.75, 0.15, 0.9); f.c('noemi').humor = 'triste'; f.quem('rute', 1.2, 0.15, 0.7); f.depois(1.6, () => { void f.anda('rute', -0.02, 0.15, -1.1, 0.8).then(() => { f.pose('rute', aberto); f.c('rute').falar(2); f.depois(1.6, () => { void f.abraca('rute', 'noemi', { x: -0.38, z: 0.15, seg: 3 }); f.depois(1, () => { f.alegre('rute', 'noemi'); cor(f, 6, -0.35, 1.3, 0.3); }); }); }); }); },
    (f) => { f.lugar('deserto'); f.cam(0, 1.0, 0, 5, 3.2, 0); f.quem('noemi', -1.6, 0.2, 1.4); f.quem('rute', -0.75, 0.35, 1.4); const s = segura(f, 'rute', P.saco(0xa98a6a), 0.4, 0.42, 0, 0.5); void s; f.alegre('rute'); void f.anda('noemi', 0.9, 0.2, 0.9, 0.4); void f.anda('rute', 1.8, 0.35, 0.3, 0.4); f.poe(P.arvore(0x8fa05a), 2.6, 0, -2.4, 0, 0.9); },
    (f) => { f.lugar('campo'); f.cam(0, 0.85, 0, 4.4, 2.9, 0); for (let i = 0; i < 26; i++) { const x = -2.7 + (i % 9) * 0.68 + (Math.floor(i / 9) % 2) * 0.3, z = -0.7 - Math.floor(i / 9) * 0.6; f.poe(P.moita(0xe2b84f, 0.85, 9), x, 0, z, i, 1); } f.quem('rute', -1.4, 0.35, 1.2); f.quem('boaz', 1.75, 0.15, -0.8); f.alegre('boaz'); f.poe(faz(P.feixe), 0.95, 0.3, 0.75, 0, 0.95); const s = segura(f, 'rute', faz(P.feixe), 0.5, 0.42, 0, 0.9); s.rotation.z = 0.7; void f.anda('rute', 0.15, 0.4, 0.4, 0.45).then(() => { f.alegre('rute'); f.som.fx('folha1', 0.5); }); f.depois(3, () => f.c('boaz').acenar()); },
    (f) => { f.lugar('campo'); f.cam(0, 0.95, 0, 4.2, 2.9, 0); f.poe(faz((o) => { o.cor(0x8a5a34, 0.9, 'madeira').barra([-1.15, 0, 0], [-1.15, 1.9, 0], 0.05).barra([1.15, 0, 0], [1.15, 1.9, 0], 0.05); for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI, x = -Math.cos(a) * 1.15, y = 1.85 + Math.sin(a) * 0.35; o.cor(0x6da544, 0.9).bola(0.14, x, y, 0, 1.2, 0.8, 0.8, 0, 0, 0, 10).cor([0xffffff, 0xf7a8bd, 0xffd45c][i % 3], 0.8).bola(0.085, x, y + 0.02, 0.1, 1, 1, 0.7, 0, 0, 0, 10); } }), 0, 0, -0.5); f.quem('rute', 0.42, 0.05, -0.4); f.quem('boaz', -0.42, 0.05, 0.4); f.quem('noemi', 1.6, 0.35, -0.5); f.alegre('rute', 'boaz', 'noemi'); f.depois(0.6, () => { cor(f, 8, 0, 1.5, 0.3); f.som.festa(); }); f.depois(1.6, () => f.faz('palmas', 'noemi')); f.depois(3, () => { f.p.confete(); f.faz('comemora', 'rute', 'boaz'); }); },
  ],
};

/* ---------- 9. Samuel ---------- */
const quartinho = (f: Filme): void => { f.poe(P.cama(0x7fa7c9), 1.25, 0, -0.95, 0, 0.92); f.poe(faz(P.lampada), 0.1, 0, -1.4, 0, 1.3); f.poe(P.cama(0xb8553f), -1.65, 0, -1.0, 0, 1.0); };
const samuel: Episodio = {
  id: 'samuel', nome: 'Samuel escuta Deus', ref: '1 Samuel 3', verso: ['Fala, porque o teu servo ouve.', '1 Samuel 3:10'],
  opcoes: [['gr_coracao', 'Deus'], ['gr_radio', 'O rádio'], ['gr_ninho', 'Um passarinho']], musica: 'igreja',
  elenco: { samuel: { raca: 'coelho', roupa: tunica(0xf5f0e2, 0x4b8fd0), tam: 0.46, cabeca: 1.08 }, eli: { raca: 'leao', roupa: tunica(0x5a7fa8, 0xe8c36a), veste: [pano(0xf5f0e2, 0x5a7fa8), barba()] } },
  cenas: [
    (f) => { f.lugar('casa'); f.cam(0, 0.85, 0, 4.0, 2.7, 0); f.quem('eli', -1.05, -0.1, 0.5); f.quem('samuel', 0.55, 0.3, -0.4); f.alegre('eli', 'samuel'); f.poe(faz(P.lampada), 1.35, 0, 0.1, 0, 1.2); f.depois(0.8, () => f.c('samuel').acenar()); f.fala_('eli', 1.6, 1.8); f.depois(3, () => f.faz('comemora', 'samuel')); },
    (f) => { f.lugar('casa', true); f.cam(0, 0.95, -0.3, 4.6, 3.0, 0); f.dura = 7; quartinho(f); const e = f.quem('eli', -1.6, -0.35, 0.3); e.humor = 'dormindo'; const s = f.quem('samuel', 1.25, -0.55, -0.1); s.raiz.position.y = 0.3; s.senta(1); s.humor = 'dormindo'; f.luz(1.9, 2.2, -1.9, 0.6); f.depois(1.6, () => { s.humor = 'normal'; f.pose('samuel', (p) => { p.cala(1); p.braco(1, 1.23, 0.75, 0.92); p.mao(1, -0.3, 0.55); }); }); f.depois(3, () => { s.senta(0); s.raiz.position.y = 0; s.raiz.position.z = 0.25; f.pose('samuel', () => 0); void f.anda('samuel', -0.75, 0.2, -1.1, 1.3).then(() => { e.humor = 'normal'; f.a('eli').giro = 0.9; f.c('samuel').falar(1); }); }); },
    (f) => { f.lugar('casa', true); f.cam(0, 0.95, -0.3, 4.6, 3.0, 0); f.dura = 7; quartinho(f); f.quem('eli', -1.6, -0.3, 0.9); f.quem('samuel', -0.7, 0.2, -1.0); f.pose('eli', aponta(-1, 0.3)); f.fala_('eli', 2, 0.2); f.sempre((t) => { f.a('eli').olha = new THREE.Vector2(t < 1.8 ? Math.sin(t * 6) * 0.5 : 0.3, 0.05); }); f.depois(1.8, () => void f.anda('samuel', 0.9, 0.25, -1.1, 1.2).then(() => { void f.anda('samuel', -0.7, 0.2, -1.0, 1.4).then(() => void f.anda('samuel', 0.9, 0.25, 0, 1.4)); })); for (let i = 0; i < 3; i++) f.depois(2.2 + i * 1.3, () => { f.p.etiqueta('q1', String(i + 1), v3(0.1, 2.0, 0)); f.som.fx('toc', 0.35, 1 + i * 0.12); }); },
    (f) => { f.lugar('casa', true); f.cam(0, 0.85, 0, 3.4, 2.4, 0); f.poe(faz(P.lampada), 0.1, 0, -1.3, 0, 1.4); f.quem('eli', -0.65, 0, 0.75); f.quem('samuel', 0.6, 0.2, -0.85); f.depois(0.5, () => { f.som.brilho(); f.alegre('eli'); f.p.brilhos(v3(-0.65, 1.55, 0.3), 6); f.pose('eli', aponta(1, 1.5)); }); f.fala_('eli', 2.2, 1.2); f.olha('samuel', -0.3, 0.6); f.depois(3.2, () => f.alegre('samuel')); },
    (f) => { f.lugar('casa', true); f.cam(0.2, 0.9, 0, 3.2, 2.4, 0); const s = f.quem('samuel', 0, 0.2, 0.25); s.senta(0.75); f.luz(1.0, 1.9, -1.4, 1.0, 2.4); f.poe(faz(P.brisa), 0, 0, -0.6, 0, 0.7); f.alegre('samuel'); f.depois(0.6, () => s.orar(12)); f.fala_('samuel', 2, 2); f.depois(4, () => cor(f, 5, 0, 1.0, 0.4)); },
  ],
};

/* ---------- 10. Salomão ---------- */
const salomao: Episodio = {
  id: 'salomao', nome: 'O rei que pediu sabedoria', ref: '1 Reis 3', verso: ['Pois o Senhor dá a sabedoria. Da sua boca procedem o conhecimento e o entendimento.', 'Provérbios 2:6'],
  opcoes: [['gr_livro', 'Sabedoria'], ['gr_cofre', 'Muito ouro'], ['gr_castelo', 'Um castelo']],
  elenco: { rei: { raca: 'macaco', roupa: tunica(0x7a4fa0, 0xe8c36a), veste: [reino()], tam: 0.54 }, a: { raca: 'ovelha', roupa: tunica(0x4f8fb0), veste: [veu(0xf5e2c0, 0x4f8fb0)] }, b: { raca: 'jumento', roupa: tunica(0xb8653f), veste: [pano(0xd9c08a, 0xb8653f)] } },
  cenas: [
    (f) => { f.lugar('palacio'); f.cam(0, 1.05, -0.3, 4.2, 2.9, 0); f.poe(faz(P.trono), 0, 0, -0.9, 0, 1.15); const r = f.quem('rei', 0, -0.68, 0); r.raiz.position.y = 0.42; r.senta(1); r.careta = 'aflito'; f.quem('a', -1.55, 0.35, 0.9); f.quem('b', 1.6, 0.35, -0.9); f.depois(1.2, () => { f.c('a').falar(1); }); f.depois(2, () => f.c('b').falar(1)); f.sempre((t) => { f.a('rei').olha = new THREE.Vector2(Math.sin(t * 2) * 0.7, 0); }); },
    (f) => { f.lugar('palacio', true); f.cam(0, 0.95, -0.2, 4.0, 2.8, 0); f.poe(P.cama(0x7a4fa0), -0.6, 0, -0.5, 0, 1.15); const r = f.quem('rei', -0.6, -0.1, 0.15); r.raiz.position.y = 0.34; r.senta(1); r.humor = 'dormindo'; f.luz(1.15, 1.9, -1.3, 0.95, 2.4); f.poe(faz(P.brisa), 0, 0, -0.8, 0, 0.8); f.depois(3, () => { r.humor = 'normal'; f.a('rei').giro = 0.6; f.olha('rei', 0.5, 0.5); }); },
    (f) => { f.lugar('palacio', true); f.cam(0, 1.05, 0, 4.4, 3.0, 0); f.quem('rei', 0, 0.35, 0); f.luz(0, 2.5, -1.8, 0.8); const nuv = (x: number): THREE.Group => f.poe(faz((o) => { for (const [a, b, r] of [[0, 0, 0.42], [0.42, -0.05, 0.3], [-0.42, -0.04, 0.32]]) o.cor(0xffffff, 1, 'liso', 0.3).bola(r, a, b, 0, 1, 0.6, 0.7, 0, 0, 0, 18); }), x, 1.0, -0.3); const a = nuv(-1.4), b = nuv(1.45), o = f.poe(faz(P.bauOuro), -1.4, 1.18, -0.25, 0.2, 0.8), c = f.poe(faz((q) => { for (const [x, h] of [[-0.3, 0.6], [0.3, 0.6], [0, 0.85]]) q.cor(0xf5ead3, 0.8, 'pedra').cubo(0.26, h, 0.26, x, 0, 0).cor(0x5fa8c8, 0.6).tubo(0.005, 0.2, 0.28, x, h, 0, 0, 0, 0, 14); q.cor(0xe6d6b8, 0.8, 'pedra').cubo(0.7, 0.4, 0.22, 0, 0, 0.02).cor(0x8a5a34, 0.9, 'madeira').cubo(0.18, 0.26, 0.04, 0, 0, 0.14); }), 1.45, 1.18, -0.25); [a, o].forEach((x) => brota(f, x, x.scale.x, 0.6)); [b, c].forEach((x) => brota(f, x, x.scale.x, 1.8)); f.sempre((t) => { a.position.y = 1.0 + Math.sin(t * 1.4) * 0.05; o.position.y = a.position.y + 0.18; b.position.y = 1.0 + Math.sin(t * 1.4 + 1) * 0.05; c.position.y = b.position.y + 0.18; f.a('rei').olha = new THREE.Vector2(t < 1.6 ? -0.8 : t < 3.2 ? 0.8 : Math.sin(t * 5) * 0.4, 0.3); }); },
    (f) => { f.lugar('palacio', true); f.cam(0, 0.95, 0, 3.4, 2.5, 0); f.quem('rei', -0.25, 0.2, 0.3); f.luz(1.1, 1.7, -0.8, 0.85); f.pose('rei', noPeito); f.fala_('rei', 2.4, 0.4); f.olha('rei', 0.4, 0.4); f.depois(2.6, () => { f.alegre('rei'); cor(f, 6, -0.2, 1.2, 0.5); f.pose('rei', aberto); }); },
    (f) => { f.lugar('palacio'); f.cam(0, 1.05, -0.2, 4.4, 3.0, 0); f.poe(faz(P.trono), 0, 0, -0.9, 0, 1.15); const r = f.quem('rei', 0, -0.68, 0); r.raiz.position.y = 0.42; r.senta(1); f.alegre('rei'); f.quem('a', -1.15, 0.3, 0.7); f.quem('b', 1.2, 0.3, -0.7); f.alegre('a', 'b'); const l = segura(f, 'rei', faz((o) => { for (const s of [1, -1]) o.cor(0x4b8fd0, 0.7, 'pano').cubo(0.25, 0.03, 0.32, 0.125 * s, 0, 0, 0, 0, 0.3 * s, 0.01).cor(0xfffaf0, 0.9).cubo(0.22, 0.03, 0.28, 0.115 * s, 0.03, 0, 0, 0, 0.3 * s, 0.01); }), 0.5, 0.42, 0, 0.95); l.rotation.x = 0.7; f.p.brilhos(v3(0, 1.7, 0), 8); f.faz('palmas', 'a', 'b'); f.depois(2.2, () => { for (const x of [-2.0, 2.05]) { const b = f.poe(faz(P.bauOuro), x, 0, -0.5, x < 0 ? 0.3 : -0.3, 1); brota(f, b, 1); } f.som.brilho(); }); f.depois(3.4, () => { f.p.confete(); f.faz('comemora', 'a', 'b'); }); },
  ],
};

export const PRIMEIRAS: Episodio[] = [jardim, babel, abraao, jose, cesto, mana, jerico, rute, samuel, salomao];
