/** As cenas da casa: o dia da mudança e as três obras (flores, luzinhas e a coisa grande). */
import * as THREE from 'three';
import type { Peca } from '../brigas/cena';
import type { Casa } from '../dados';
import { coracao, estrela } from '../festas/obra';
import { flor, folha } from '../festas/pecas';
import { v3, type Ator } from '../palco';
import { mistura, type Roda } from '../raposa/conto';
import { faz, suave } from '../raposa/pecas';
import { martelo } from '../passeios/pecas2';
import { mora, moradia, type Lar } from './dados';
import { ATRAS, ESPECIAL, vive } from './fora';
import { beira, caixa, caminhao, CEU, COISAS_DE, comodoDe, NOME_COMODO, nave, objeto, paragem, peixinhos, quemLeva, submergivel, type Comodo, type Leva } from './pecas';
import { casaInteira } from './quintal';

const { sin, cos, PI, min, max } = Math;

/** Veste o palco com o lugar da casa: chão, fundo e céu. */
function veste(x: Roda, lar: Lar): THREE.Group {
  const { g } = x.p.cenario; g.visible = lar === 'cidade'; const [ceu, sol, tom, ar] = CEU[lar]; x.ceu(ceu, sol, tom, ar);
  const l = lar === 'cidade' ? new THREE.Group() : x.c.poe(paragem(lar), 0, 0, 0); if (lar === 'mar') { const f = peixinhos(); l.add(f); let t = 0; x.cada((dt) => { if (!f.parent?.parent) return true; t += dt; f.children.forEach((q, i) => { q.position.x = ((i * 1.7 + t * (0.35 + (i % 3) * 0.12) * -1 + 60) % 9) - 4.5; q.position.y = 3 + ((i * 0.83) % 1.7) + sin(t * 1.3 + i) * 0.08; }); }); } return l;
}
const fogao = (x: Roda): void => { x.aoFim(() => { x.p.cenario.g.visible = true; }); };
/** A casa em cena, com as pás girando e o balão boiando. */
function poeCasa(x: Roda, c: Casa, X: number, z: number, tam: number, giro = 0): THREE.Group { const h = x.c.poe(casaInteira(c), X, 0, z, tam, giro); let t = 0; x.cada((dt) => { t += dt; vive(h, t); }); return h; }

/* ---------- a mudança ---------- */
/** `volta`: a casa já era dela, então as caixas ficam para lá. */
export async function mudanca(x: Roda, de: Casa, para: Casa, volta: boolean): Promise<void> {
  const { p } = x, qual = quemLeva(mora(de), mora(para)), L = { caminhao, submarino: submergivel, nave }[qual](); fogao(x); p.falaPe = true;
  const capi = await p.entra('capi', -1.2, 0.2, 0.6, 0.62);
  if (volta) { veste(x, mora(de)); p.camera(0, 1.15, 0, 3.6, 4.4, 0, 0.2); } else await arrumaCaixas(x, capi, de);
  await carrega(x, capi, L, de, volta);
  await viaja(x, capi, L, mora(de), mora(para));
  await chega(x, capi, L, para, volta);
}

async function arrumaCaixas(x: Roda, capi: Ator, de: Casa): Promise<void> {
  const { p, c, som } = x; const chao = veste(x, mora(de)), casa = poeCasa(x, de, 0.1, -4.1, 1.3);
  const cds = mistura(['quarto', 'cozinha', 'banho'] as Comodo[]).slice(0, x.n ? 2 : 1), n = [3, 4, 6][x.n], X = cds.length > 1 ? [-0.1, 1.05] : [0.45];
  const cx = cds.map((k, i) => { const b = caixa(0.86, 0.5, 0.62, k); c.poe(b.g, X[i], 0, -0.1); if (x.n) p.etiqueta(`cx${i}`, NOME_COMODO[k], v3(X[i], 0.02, 0.42)); return b; }), bocas = cds.map((_, i) => v3(X[i], 0.5, -0.1));
  capi.c.raiz.position.set(-1.28, 0, -0.35); capi.giro = capi.c.raiz.rotation.y = 0.75; p.camera(0, 1.02, 0.35, 3.5, 4.4, 0, 0.36); x.cada(() => { cds.forEach((k, i) => { if (x.n && cx[i].g.parent) p.etiqueta(`cx${i}`, NOME_COMODO[k], v3(X[i], 0.02, 0.42)); }); });
  const vai = mistura(cds.flatMap((k) => mistura(COISAS_DE(k)).slice(0, n / cds.length))), por = min(3, vai.length), casas = vai.map((_, i) => v3((i % por - (por - 1) / 2) * 0.92, 0.02, 1.1 + Math.floor(i / por) * 0.72));
  const pecas: Peca[] = vai.map((k, i) => { const o = c.poe(objeto(k), casas[i].x, 0.02, casas[i].z, 1.32, 0.15 * (i % 2 ? 1 : -1)); c.brota(o); return { o, casa: casas[i], em: -1 }; });
  p.faz('palmas', 'capi'); await p.diz('capi', 'la_oi'); p.dica(x.n ? 'Cada coisa na sua caixa!' : 'Guarde tudo na caixa!'); if (x.n) void p.diz('capi', 'la_sep', false);
  let foram = 0; c.arrasta(pecas, (q, i, onde) => {
    const k = c.perto(onde, bocas, 0.66); if (k < 0) return; if (cds[k] !== comodoDe(vai[i])) { c.quase(); return; }
    q.presa = true; c.nota(foram); void c.leva(q.o, bocas[k].clone().add(v3(0, 0.25, 0)), 0.24, 0.3, 1.1).then(() => c.leva(q.o, bocas[k].clone().add(v3(((foram * 0.37) % 0.4) - 0.2, -0.3, 0)), 0.22, 0, 0.9)).then(() => { som.fx('pouso', 0.3, 1.2); foram++; }).catch(() => 0);
  }, () => { const i = pecas.findIndex((q) => !q.presa); return i < 0 ? null : [pecas[i], bocas[cds.indexOf(comodoDe(vai[i]))]]; });
  await p.ate(() => foram === vai.length); c.largou(); await p.espera(0.3); pecas.forEach((q) => { q.o.visible = false; });
  som.fx('papel', 0.5); await c.anima(0.7, (k) => cx.forEach((b) => b.fecha(suave(k) * 0.999))); cx.forEach((b) => b.fecha(1)); som.fx('costura', 0.25, 1.4); cx.forEach((_, i) => p.brilhos(bocas[i].clone().setZ(0.2), 5)); x.comemora('capi'); await p.espera(1.1);
  await x.corte(() => { cds.forEach((_, i) => p.etiqueta(`cx${i}`, '')); cx.forEach((b) => c.tira(b.g)); c.tira(casa); c.tira(chao); });
}

/** As caixas vão da maior para a menor. */
async function carrega(x: Roda, capi: Ator, L: Leva, de: Casa, volta: boolean): Promise<void> {
  const { p, c, som } = x, chao = veste(x, mora(de)), casa = poeCasa(x, de, -1.0, -4.4, 1.3), g = c.poe(L.g, 0.1, 0, -0.75, 1.06); let t = 0; const bole = x.cada((dt) => { t += dt; L.anda(t, 0); });
  capi.c.raiz.position.set(-1.5, 0, 0.75); capi.giro = capi.c.raiz.rotation.y = 0.9; p.camera(0.02, 1.02, 0.1, 3.7, 4.3, 0, 0.3);
  if (!volta) {
    const n = [2, 3, 4][x.n], T = ([[0.62, 0.42], [0.5, 0.34], [0.38, 0.26], [0.27, 0.19]] as const).slice(0, n), ordem = mistura(T.map((_, i) => i)), solto = L.onde[0].distanceTo(L.onde[1]) < 0.01;
    const casas = ordem.map((_, i) => v3((i - (n - 1) / 2) * (n > 3 ? 0.72 : 0.86) + 0.28, 0, 1.45)), pecas: Peca[] = ordem.map((k, i) => { const b = caixa(T[k][0], T[k][1], T[k][0] * 0.78); b.fecha(1); c.brota(c.poe(b.g, casas[i].x, 0, casas[i].z)); return { o: b.g, casa: casas[i], em: k }; });
    const meta = (k: number): THREE.Vector3 => g.localToWorld(L.onde[k].clone()); let vez = 0, posta = 0;
    await p.diz('capi', 'la_caminhao'); p.dica('Da maior para a menor!');
    c.arrasta(pecas, (q, _i, onde) => {
      if (c.perto(onde, [meta(vez).add(v3(0, 0.15, 0)), g.position.clone().add(v3(0, 0.6, 0.3))], 0.95) < 0) return; if (q.em !== vez) { c.quase(); return; }
      q.presa = true; const k = vez++; c.nota(k * 2); void c.leva(q.o, meta(k), 0.4, 0.45, solto ? 0.55 : 1).then(async () => { som.fx('pouso', 0.45, 0.8 + k * 0.15); q.o.rotation.set(0, 0, 0); if (solto) { await c.some(q.o, 0.2); som.fx('pop1', 0.35); p.brilhos(meta(k), 4); } else g.attach(q.o); posta++; }).catch(() => 0);
    }, () => { const i = pecas.findIndex((q) => !q.presa && q.em === vez); return i < 0 ? null : [pecas[i], meta(vez)]; });
    await p.ate(() => posta === n); c.largou(); x.comemora('capi');
  } else p.faz('comemora', 'capi');
  void p.diz('capi', 'la_vamos', false); await p.espera(1.3); bole();
  await x.corte(() => { c.tira(casa); c.tira(chao); });
}

/** A estrada passa e ela vai na boleia. Tocar na tela buzina. */
async function viaja(x: Roda, capi: Ator, L: Leva, de: Lar, para: Lar): Promise<void> {
  const { p, c, som } = x, qual = quemLeva(de, para), r = capi.c.raiz, meio: Lar = qual === 'nave' ? 'lua' : qual === 'submarino' ? 'mar' : de, chao = veste(x, meio), alto = qual === 'caminhao' ? 0 : 0.5, g = L.g, b = v3();
  p.camera(0, 1.25, 0, 3.7, 4.2, 0, 0.16); g.position.set(-0.1, alto, 0); g.scale.setScalar(1); capi.livre = true; r.scale.setScalar(L.tam);
  const pista = qual === 'caminhao' ? c.poe(faz((o) => { o.cor(0x8f7f78, 1).cubo(40, 0.012, 1.7, 0, 0, 0).cor(0xe8d9bd, 1).cubo(40, 0.014, 0.12, 0, 0, 0.86).cubo(40, 0.014, 0.12, 0, 0, -0.86); }), 0, 0, 0) : null;
  const passa: { o: THREE.Object3D; k: number }[] = []; for (let i = 0; i < 9; i++) { const o = c.poe(beira(qual !== 'caminhao' ? meio : i < 4 ? de : para, i), i * 1.7 - 2.6, 0, i % 2 ? -2.6 : -3.4, 1, i); passa.push({ o, k: 1 }); } const linhas = pista ? Array.from({ length: 9 }, (_, i) => c.poe(faz((o) => o.cor(0xfff3d6, 1).cubo(0.5, 0.004, 0.07, 0, 0.013, 0)), i * 1.2 - 4.8, 0, 0)) : [];
  let t = 0, v = 0, foi = 0; const vel = qual === 'caminhao' ? 2.7 : 2.2, anda = x.cada((dt) => {
    t += dt; v += (vel - v) * min(1, dt * 1.6); const d = v * dt; L.anda(t, d); g.position.y = alto + (qual === 'caminhao' ? Math.abs(sin(t * 9)) * 0.018 : sin(t * 1.6) * 0.1);
    passa.forEach((q) => { q.o.position.x -= d; }); linhas.forEach((o) => { o.position.x -= d; if (o.position.x < -5) o.position.x += 10.8; });
    g.updateMatrixWorld(); r.position.copy(g.localToWorld(b.copy(L.banco))); r.rotation.y = 0.95; capi.giro = 0.95; foi += d; capi.c.raiz.rotation.z = g.rotation.z;
  });
  x.maos(capi, qual === 'caminhao' ? (w) => { w.cala(1); for (const s of [1, -1] as const) { w.braco(s, -0.3, 0.9, 0.8); w.mao(s, 0, 0.6); } } : null); capi.c.humor = 'feliz';
  som.fx(qual === 'caminhao' ? 'carro' : qual === 'submarino' ? 'bolhas' : 'turbo', 0.35); p.dica(qual === 'caminhao' ? 'Toque para buzinar!' : 'Toque para acelerar!'); let ultimo = -9;
  p.aoPegar = () => { if (t - ultimo < 0.45) return; ultimo = t; if (qual === 'caminhao') som.fx('buzina', 0.4); else { v = min(5, v + 1.8); som.fx(qual === 'nave' ? 'vupt' : 'bolha', 0.4); } for (const q of passa) if (Math.abs(q.o.position.x) < 2.4) void c.anima(0.45, (k) => { q.o.scale.y = 1 + sin(k * PI) * 0.16; }).catch(() => 0); p.brilhos(g.position.clone().add(v3(1.2, 1.1, 0.2)), 3); };
  await p.ate(() => foi > 13.5 || t > 7); x.solta(); p.dica('');
  await x.corte(() => { anda(); x.maos(capi); r.rotation.z = 0; capi.livre = false; r.scale.setScalar(0.62); passa.forEach((q) => c.tira(q.o)); linhas.forEach((o) => c.tira(o)); if (pista) c.tira(pista); c.tira(chao); g.rotation.z = 0; });
}

async function chega(x: Roda, capi: Ator, L: Leva, para: Casa, volta: boolean): Promise<void> {
  const { p, c, som } = x, lar = mora(para), r = capi.c.raiz; veste(x, lar); L.g.position.set(-2.35, 0, -2.2); L.g.rotation.y = 0.5; L.g.scale.setScalar(0.95);
  const casa = poeCasa(x, para, 0.25, -2.1, 1.5); r.position.set(-1.12, 0, 0.95); capi.giro = r.rotation.y = 0.6; p.camera(0.05, 1.72, -0.9, 3.8, 5.1, 0, 0.13); som.brilho();
  await p.espera(0.4); await p.diz('capi', volta ? 'la_volta' : `la_${lar}`); await p.anda('capi', -0.62, 0.35, 0.35, 1.3);
  // a porta fica no meio da frente da casa
  const porta = v3(0.25, 0.62, -0.9); p.dica('Toque na porta!'); if (!volta) void p.diz('capi', 'la_porta', false); await x.toque(() => [porta], 78); p.dica('');
  som.fx('porta', 0.5); void c.anima(0.5, (k) => { casa.scale.y = 1.5 * (1 + sin(k * PI * 2) * 0.03); }).catch(() => 0); p.brilhos(porta.clone().add(v3(0, 0.3, 0.3)), 12); p.confete(); som.festa();
  if (volta) { x.comemora('capi'); p.coracoes(capi, 6); await p.espera(2.2); return; }
  // a vizinha chega com um pão
  const o = await p.entra('ovelha', x.longe, 0.55, -PI / 2, 0.46), pao = c.poe(faz((q) => { q.cor(0xb98a50, 0.95, 'palha').torno([[0.12, 0], [0.19, 0.1], [0.2, 0.12]], 0, 0, 0, 20).cor(0xfff6ea, 1, 'pano').bola(0.18, 0, 0.09, 0, 1, 0.3, 1, 0, 0, 0, 18).cor(0xd99a4e, 0.9, 'pano').bola(0.13, 0, 0.17, 0, 1.15, 0.8, 0.9, 0, 0, 0, 18).cor(0xf2cf94, 0.9); for (const X of [-0.06, 0.03]) q.barra([X, 0.265, -0.04], [X + 0.03, 0.265, 0.05], 0.012, 0.012, 6); }), 0, 0, 0), solta = x.leva(o, pao, 1);
  await p.anda('ovelha', 0.95, 0.55, -0.5, 1.7 * x.pressa); p.vira('ovelha', -0.6); p.vira('capi', 0.7); p.faz('palmas', 'capi'); await p.diz('ovelha', 'la_bem'); await p.espera(0.4); solta(); void c.leva(pao, v3(0.18, 0.0, 0.75), 0.5, 0.3).catch(() => 0); await p.espera(0.6);
  p.vira('capi', 0); p.vira('ovelha', 0); capi.c.orar(3); await p.diz('capi', 'la_obrigada'); await p.espera(3); x.comemora('capi', 'ovelha'); p.coracoes(capi, 8); await p.espera(1.5);
}

/* ---------- as obras ---------- */
/** Colocar a melhoria `n` (1 a 3). `casa` ainda está sem ela. */
export async function obra(x: Roda, casa: Casa, n: 1 | 2 | 3): Promise<void> {
  const { p } = x, lar = mora(casa); fogao(x); p.falaPe = true; veste(x, lar);
  const capi = await p.entra('capi', -1.3, 0.1, 0.7, 0.6);
  await [flores, luzes, grande][n - 1](x, capi, casa, lar);
}
const CORES = [0xf06f8f, 0xffd45c, 0x8a7ae0, 0xffffff], SEQ = [[[0, 1, 0, 1, 0, 1], 3], [[0, 1, 2, 0, 1, 2], 3], [[0, 0, 1, 2, 0, 0, 1, 2], 4]] as const;
const muda = (cor: number, terra = true): THREE.Group => faz((o) => { if (terra) o.cor(0xc9794a, 0.85, 'pedra').torno([[0.09, 0], [0.13, 0.15], [0.15, 0.15], [0.15, 0.19], [0.001, 0.18]], 0, 0, 0, 20); const y = terra ? 0.18 : 0; o.cor(0x5a9a4c, 0.85).barra([0, y, 0], [0, y + 0.24, 0.02], 0.016, 0.012, 7); folha(o, 0, y + 0.04, 0.02, 0.13, 0.9); folha(o, 0, y + 0.08, 0.02, 0.12, -0.9); flor(o, 0, y + 0.27, 0.05, 0.085, cor, cor === 0xffd45c ? 0xa8642c : 0xf6cf57, 6, -0.35); });
/** Completar a sequência de cores no canteiro. */
async function flores(x: Roda, capi: Ator, casa: Casa, lar: Lar): Promise<void> {
  const { p, c, som } = x; poeCasa(x, casa, 0.1, -3.4, 1.42); capi.c.raiz.position.set(-1.35, 0, -0.75); capi.giro = capi.c.raiz.rotation.y = 0.6;
  const [seq, dadas] = SEQ[x.n], cores = mistura(CORES), W = 3.0, passo = W / seq.length, X = (i: number): number => (i - (seq.length - 1) / 2) * passo;
  c.poe(faz((o) => { o.cor(lar === 'lua' ? 0xd8dbe6 : 0xb0713f, 0.88, 'madeira').cubo(W + 0.14, 0.24, 0.46, 0, 0, 0, 0, 0, 0, 0.04).cor(0x6a4426, 1, 'pedra').cubo(W + 0.02, 0.02, 0.35, 0, 0.232, 0, 0, 0, 0, 0.004); for (let i = dadas; i < seq.length; i++) o.cor(0x4a2e18, 1).bola(0.08, X(i), 0.25, 0, 1, 0.2, 1, 0, 0, 0, 14); }), 0, 0, 0.42);
  p.camera(0, 1.0, 0.45, 3.55, 4.3, 0, 0.36); const T = 1.75; for (let i = 0; i < dadas; i++) c.poe(muda(cores[seq[i]], false), X(i), 0.25, 0.42, T);
  const quais = [...new Set(seq as readonly number[])], casas = quais.map((_, i) => v3((i - (quais.length - 1) / 2) * 0.95, 0, 1.55)), pecas: Peca[] = quais.map((k, i) => { const o = c.poe(muda(cores[k]), casas[i].x, 0, 1.55, 1.45); c.brota(o); return { o, casa: casas[i], em: k }; });
  p.faz('palmas', 'capi'); await p.diz('capi', 'la_flor'); p.dica('Qual vem agora?'); let vez = dadas as number; const alvo = (): THREE.Vector3 => v3(X(vez), 0.35, 0.42), seta = c.poe(faz((o) => { const s = new THREE.Shape(); s.moveTo(0, -1); s.lineTo(0.8, 0.1); s.lineTo(0.32, 0.1); s.lineTo(0.32, 1); s.lineTo(-0.32, 1); s.lineTo(-0.32, 0.1); s.lineTo(-0.8, 0.1); o.cor(0xffd45c, 0.4, 'liso', 0.3).forma(s, 0.3, 0, 0, 0, 0, 0, 0, 0.14, 0.03, 3); }), 0, 0, 0); let t = 0; const bole = x.cada((dt) => { t += dt; seta.position.set(X(min(vez, seq.length - 1)), 0.78 + sin(t * 5) * 0.06, 0.42); });
  c.arrasta(pecas, (q, i, onde) => {
    if (vez >= seq.length || c.perto(onde, [alvo()], 0.8) < 0) return; if (q.em !== seq[vez]) { c.quase(); return; }
    const o = c.poe(muda(cores[q.em], false), X(vez), 0.25, 0.42, T); c.brota(o); som.fx('mato1', 0.35); c.nota(vez); p.brilhos(alvo().add(v3(0, 0.3, 0)), 5); vez++; q.o.position.copy(casas[i]); q.o.scale.setScalar(1.45); c.brota(q.o);
  }, () => (vez < seq.length ? [pecas[quais.indexOf(seq[vez])], alvo()] : null));
  await p.ate(() => vez === seq.length); c.largou(); bole(); seta.visible = false; await p.espera(0.5); pecas.forEach((q) => void c.some(q.o, 0.25).catch(() => 0)); som.brilho(); x.comemora('capi'); await p.espera(0.9);
  await pronta(x, capi, casa, 1, 'la_flor_fim');
}
/** Acender as luzinhas na ordem dos números (os maiores contam de dois em dois ou de cinco em cinco). */
async function luzes(x: Roda, capi: Ator, casa: Casa, lar: Lar): Promise<void> {
  const { p, c, som } = x; poeCasa(x, casa, 0, -2.9, 1.5); capi.c.raiz.position.set(-0.95, 0, 0.75); capi.giro = capi.c.raiz.rotation.y = 0.5; p.camera(0, 1.5, 0, 3.5, 4.7, 0, 0.12); if (lar !== 'lua') x.ceu(lar === 'mar' ? 0x2a6f92 : 0x54508f, 1.1, 0xffe2c4, 0.72);
  const n = [5, 7, 8][x.n], salto = x.n > 1 ? [2, 5, 10][Math.floor(Math.random() * 3)] : 1, cores = [0xffd45c, 0xff8a7a, 0x8fd4f2, 0xa6e08a, 0xe0a4f0];
  // dois fios em zigue-zague na frente da casa, com os números misturados
  const onde = Array.from({ length: n }, (_, i) => { const f = i % 2, m = Math.ceil(n / 2), q = Math.floor(i / 2), k = f ? n - m : m; return v3((q - (k - 1) / 2) * (2.8 / m), (f ? 1.62 : 2.5) - 0.28 * cos(((q - (k - 1) / 2) / max(1, k - 1)) * PI) + 0.1, 0.25); }), num = mistura(onde.map((_, i) => i));
  c.poe(faz((o) => { for (const f of [0, 1]) { const y = f ? 1.62 : 2.5, pts: [number, number, number][] = []; for (let i = 0; i <= 12; i++) { const q = i / 12 - 0.5; pts.push([q * 3.5, y + 0.38 - 0.28 * cos(q * PI * 0.9), 0.22]); } o.cor(0x4a3f3a, 0.8).fio(pts, 0.018, 30); } for (const l of [-1, 1]) o.cor(0x8a5a36, 0.9, 'madeira').tubo(0.05, 0.065, 2.95, 1.75 * l, 0, 0.2, 0, 0, 0, 12); }), 0, 0, 0);
  const luz = onde.map((v, i) => { const m = new THREE.MeshStandardMaterial({ color: 0xb9b3c4, roughness: 0.3 }), g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 16), m), h = faz((o) => o.halo(0, 0, 0.12, cores[i % 5], 1.0, i, 0.75)); b.scale.y = 1.15; h.visible = false; g.add(b, h, faz((o) => o.cor(0x4a3f3a, 0.6).tubo(0.07, 0.08, 0.12, 0, 0.2, 0, 0, 0, 0, 12))); c.poe(g, v.x, v.y, v.z); return { g, m, h, on: false }; });
  x.cada(() => { luz.forEach((l, i) => { if (!l.on && l.g.parent) p.etiqueta(`lz${i}`, String((num[i] + 1) * salto), onde[i].clone().add(v3(0, 0, 0.2))); }); });
  p.faz('olha', 'capi'); await p.diz('capi', 'la_luz'); p.dica(salto > 1 ? `Conte de ${salto} em ${salto}!` : 'Do 1 em diante!');
  for (let vez = 0; vez < n;) {
    const i = await x.toque(() => onde.map((v, k) => (luz[k].on ? null : v)), 46, () => num.indexOf(vez)); if (num[i] !== vez) { c.quase(); void c.anima(0.3, (k) => { luz[i].g.rotation.z = sin(k * PI * 4) * 0.25 * (1 - k); }).catch(() => 0); continue; }
    const l = luz[i]; l.on = true; l.m.color.set(cores[i % 5]); l.m.emissive.set(cores[i % 5]); l.m.emissiveIntensity = 0.7; l.h.visible = true; c.nota(vez); p.brilhos(onde[i], 4); p.etiqueta(`lz${i}`, ''); void c.anima(0.3, (k) => l.g.scale.setScalar(1 + sin(k * PI) * 0.35)).catch(() => 0); vez++;
  }
  p.dica(''); som.brilho(); x.comemora('capi'); let t = 0; x.cada((dt) => { t += dt; luz.forEach((l, i) => { l.m.emissiveIntensity = 0.55 + 0.4 * sin(t * 6 + i * 1.3); }); }); await p.espera(1.6);
  await pronta(x, capi, casa, 2, 'la_luz_fim', lar);
}
type Fig = 'bola' | 'quadrado' | 'triangulo' | 'estrela' | 'coracao' | 'retangulo' | 'hexagono';
const FORMAS: Record<Fig, [() => THREE.Shape, number, number]> = {
  bola: [() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.92, 0, PI * 2); return s; }, 0x5aa9dc, 1], quadrado: [() => reto(0.85, 0.85), 0xf0705a, 1], retangulo: [() => reto(1.15, 0.6), 0x8a7ae0, 1],
  triangulo: [() => { const s = new THREE.Shape(); s.moveTo(-1, -0.8); s.lineTo(1, -0.8); s.lineTo(0, 0.95); return s; }, 0x6cc04a, 1], estrela: [() => estrela(5, 0.5), 0xffd45c, 1.15], coracao: [() => coracao(), 0xf08ab0, 1], hexagono: [() => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; if (i) s.lineTo(cos(a), sin(a)); else s.moveTo(1, 0); } return s; }, 0x3fb8a4, 1],
};
const reto = (w: number, h: number): THREE.Shape => { const s = new THREE.Shape(); s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(-w, h); return s; };
/** Encaixar as formas na planta da obra e bater o martelo. */
async function grande(x: Roda, capi: Ator, casa: Casa, lar: Lar): Promise<void> {
  const { p, c, som } = x; poeCasa(x, casa, 0.45, -3.6, 1.35); capi.c.raiz.position.set(-1.35, 0, -0.9); capi.giro = capi.c.raiz.rotation.y = 0.6; p.camera(0, 1.0, 0.4, 3.5, 4.4, 0, 0.42);
  const n = [3, 4, 6][x.n], figs = mistura(Object.keys(FORMAS).slice(0, x.n ? 7 : 5) as Fig[]).slice(0, n), por = n > 4 ? 3 : n > 3 ? 2 : 3, linhas = Math.ceil(n / por), R = linhas > 1 ? 0.25 : 0.33, Z0 = linhas > 1 ? -0.28 : 0;
  // a planta azul no chão, com os buracos
  const W = por * R * 2.75 + 0.2, D = linhas * R * 2.6 + 0.22, furos = figs.map((_, i) => v3((i % por - (por - 1) / 2) * R * 2.75, 0.05, Z0 + (Math.floor(i / por) - (linhas - 1) / 2) * R * 2.6));
  c.poe(faz((o) => { o.cor(0x2f62a8, 0.9).cubo(W, 0.05, D, 0, 0, Z0, 0, 0, 0, 0.02).cor(0x7fb0e8, 0.9); for (const s of [-1, 1]) o.cubo(W - 0.08, 0.004, 0.012, 0, 0.05, Z0 + (D / 2 - 0.05) * s).cubo(0.012, 0.004, D - 0.08, (W / 2 - 0.05) * s, 0.05, Z0); figs.forEach((f, i) => { const [s, , t] = FORMAS[f]; o.cor(0xffffff, 0.9).forma(s(), 0.02, furos[i].x, 0.052, furos[i].z, -PI / 2, 0, 0, R * t * 1.12, 0, 10).cor(0x1f4678, 1).forma(s(), 0.02, furos[i].x, 0.056, furos[i].z, -PI / 2, 0, 0, R * t * 0.98, 0, 10); }); }), 0, 0, 0);
  const ordem = mistura(figs.map((_, i) => i)), pf = min(3, n), casas = ordem.map((_, i) => v3((i % pf - (min(pf, n - Math.floor(i / pf) * pf) - 1) / 2) * 0.88, 0.02, 1.2 + Math.floor(i / pf) * 0.66)), pecas: Peca[] = ordem.map((k, i) => { const [s, cor, t] = FORMAS[figs[k]], o = c.poe(faz((q) => q.cor(cor, 0.5).forma(s(), 0.3, 0, 0.05, 0, -PI / 2, 0, 0, R * t * 0.94, 0.06, 10)), casas[i].x, 0.02, casas[i].z); c.brota(o); return { o, casa: casas[i], em: k }; });
  await p.diz('capi', 'la_obra'); p.dica('Encaixe as formas!'); let certos = 0;
  c.arrasta(pecas, (q, _i, onde) => { const k = c.perto(onde, furos, linhas > 1 ? 0.36 : 0.5); if (k < 0) return; if (k !== q.em) { c.quase(); return; } q.presa = true; void c.leva(q.o, furos[k].clone().add(v3(0, 0.01, 0)), 0.2, 0.15).then(() => { q.o.rotation.z = 0; som.fx('toc', 0.5); c.nota(certos++); p.brilhos(furos[k].clone().add(v3(0, 0.2, 0)), 4); }).catch(() => 0); }, () => { const q = pecas.find((w) => !w.presa); return q ? [q, furos[q.em]] : null; });
  await p.ate(() => certos === n); c.largou(); x.comemora('capi'); await p.espera(1.0);
  // a obra: tapume, marteladas, e a coisa grande aparece
  const at = ATRAS[lar][3], lugar = v3(0, 0, -2.0), tapume = faz((o) => { for (let i = 0; i < 8; i++) o.cor(o.um([0xe0b27a, 0xd6a468]), 0.92, 'madeira').cubo(0.3, 1.5 + (i % 2) * 0.06, 0.06, (i - 3.5) * 0.31, 0, 0, 0, 0, 0, 0.012); o.cor(0xb98a50, 0.92, 'madeira').cubo(2.5, 0.12, 0.05, 0, 0.35, 0.05).cubo(2.5, 0.12, 0.05, 0, 1.1, 0.05); }), prego = [v3(-0.62, 1.16, -1.35), v3(0.62, 1.16, -1.35), v3(0, 0.41, -1.35)];
  let bicho!: THREE.Group; await x.corte(() => { c.coisas.forEach((o) => { if (pecas.some((q) => q.o === o)) o.visible = false; }); c.coisas.filter((o) => o !== tapume).forEach((o) => { o.visible = false; }); veste(x, lar); bicho = c.poe(ESPECIAL[lar](), lugar.x, 0, lugar.z, at * 1.45); bicho.visible = false; c.poe(tapume, 0, 0, -1.42); capi.c.raiz.position.set(-1.25, 0, 0.1); capi.giro = capi.c.raiz.rotation.y = 0.75; p.camera(0, 1.55, -0.6, 3.5, 4.9, 0, 0.13); });
  const m = c.poe(martelo(), 0.7, 1.5, -0.8, 1.7), cab = prego.map((v) => c.poe(faz((o) => o.cor(0x8d96a0, 0.35).bola(0.07, 0, 0, 0, 1, 1, 0.6, 0, 0, 0, 16).barra([0, 0, 0], [0, 0, -0.12], 0.02, 0.02, 8)), v.x, v.y, v.z + 0.14)), fim = prego.map(() => 0), bate = [1, 2, 2][x.n]; void p.diz('capi', 'la_bate', false); p.dica('Bata nos pregos!');
  while (fim.some((q) => q < bate)) { const i = await x.toque(() => cab.map((o, k) => (fim[k] < bate ? o.position.clone() : null)), 62); fim[i]++; const v = cab[i].position; await c.anima(0.2, (k) => { m.position.set(v.x + 0.32, v.y - 0.3 + (1 - k) * 0.1, v.z + 0.25); m.rotation.set(-0.5, -0.5, 0.9 - 1.0 * k); }); v.z -= 0.13 / bate; som.fx('toc', 0.7, 0.8 + i * 0.1); p.brilhos(v.clone().add(v3(0, 0, 0.12)), 3); capi.c.pular(); }
  p.dica(''); som.fx('carrilhao', 0.4); m.visible = false; bicho.visible = true; c.brota(bicho, 0.7); void c.anima(0.6, (k) => { tapume.position.y = -2.2 * k * k; cab.forEach((o, i) => { o.position.y = prego[i].y - 2.2 * k * k; }); }).catch(() => 0); for (const X of [-0.7, 0, 0.7]) p.poeira(v3(X, 0.1, -1.2)); let t = 0; x.cada((dt) => { t += dt; vive(bicho, t); }); await p.espera(0.7); p.confete(); som.festa(); x.comemora('capi'); await p.espera(1.4);
  await pronta(x, capi, casa, 3, 'la_obra_fim');
}
/** A casa inteira, já com a melhoria nova. */
async function pronta(x: Roda, capi: Ator, casa: Casa, n: 1 | 2 | 3, fala: string, noite?: Lar): Promise<void> {
  const { p, c, som } = x, lar = mora(casa);
  await x.corte(() => { c.coisas.forEach((o) => { o.visible = false; }); p.tela.querySelectorAll('.etiqueta').forEach((o) => o.remove()); veste(x, lar); if (noite && noite !== 'lua') x.ceu(noite === 'mar' ? 0x2a6f92 : 0x54508f, 1.1, 0xffe2c4, 0.72); poeCasa(x, { ...casa, grau: n }, 0.28, -2.1, 1.42); capi.c.raiz.position.set(-1.12, 0, 0.85); capi.giro = capi.c.raiz.rotation.y = 0.35; p.camera(0.05, 1.72, -0.9, 3.9, 5.1, 0, 0.13); });
  som.brilho(); p.confete(); capi.c.humor = 'feliz'; await p.diz('capi', fala); p.coracoes(capi, 6); x.comemora('capi'); await p.espera(2.2);
}
export const nomeDaCasa = (c: Casa): string => moradia(c.lar).nome;
