/** As cenas do cenário vivo. Cada uma começa com um toque, conta a sua gracinha e vai embora sozinha. */
import * as THREE from 'three';
import { mexeRato, rato as novoRato, bolha } from '../cuida/pecas';
import { filhote } from '../fe/teatro';
import { faz, pomba } from '../fe/pecas';
import { arcoIris } from '../mundinho';
import { pinguim as fazPinguim } from '../mundos/neve';
import { balao as fazBalao } from '../festas/pecas';
import { sorte, v3 } from '../palco';
import { CALHA } from '../parque/pecas';
import { pintinho } from '../passeios/pecas';
import { bola as fazBola, coco as fazCoco } from '../praia/pecas';
import { pipa as fazPipa, piao as fazPiao } from '../shopping/pecas';
import { borboleta, novelo as fazNovelo, ovelhinha as fazOvelhinha } from '../surpresas/pecas';
import { estrela } from '../festas/obra';
import { saco } from '../variar';
import { desenhaForma, escreve, FORMAS, GIZ, giz, NOME_FORMA, PALAVRAS, svgForma } from './giz';
import type { Aqui, Kit } from './kit';
import * as P from './pecas';

const { sin, cos, PI, abs, floor, max, min } = Math;
const N = [523, 587, 659, 698, 784, 880, 988, 1047], CORES = [0xe8604c, 0xffb52e, 0x6fb84a, 0x5aa9e0, 0xa77bd6, 0xf07ba0];
const um = <T>(l: readonly T[]): T => l[floor(Math.random() * l.length)];
const de = (a: number, b: number): number => a + floor(Math.random() * (b - a + 1));
const mistura = <T>(l: readonly T[]): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = de(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
/** Músicas de domínio público, nota por nota. */
const MUSICAS = [
  [784, 659, 659, 587, 659, 784, 784, 880, 880, 1047, 880, 880, 784, 784],
  [523, 523, 784, 784, 880, 880, 784, 698, 698, 659, 659, 587, 587, 523],
  [523, 587, 659, 523, 523, 587, 659, 523, 659, 698, 784, 659, 698, 784],
  [659, 659, 698, 784, 784, 698, 659, 587, 523, 523, 587, 659, 659, 587, 587],
  [784, 880, 784, 698, 659, 698, 784, 587, 659, 698, 659, 698, 784],
];
export const VERSOS: [string, string][] = [
  ['Alegrem-se sempre.', '1 Tessalonicenses 5:16'], ['No princípio, Deus criou os céus e a terra.', 'Gênesis 1:1'], ['Este é o dia que o Senhor fez. Vamos nos alegrar!', 'Salmo 118:24'],
  ['A tua palavra é luz para o meu caminho.', 'Salmo 119:105'], ['Tudo o que tem fôlego louve o Senhor!', 'Salmo 150:6'], ['Quando eu tiver medo, confiarei em ti.', 'Salmo 56:3'],
  ['O amigo ama em todos os momentos.', 'Provérbios 17:17'], ['Deem graças ao Senhor, porque ele é bom.', 'Salmo 136:1'], ['O Senhor é o meu pastor; nada me faltará.', 'Salmo 23:1'], ['Sirvam ao Senhor com alegria.', 'Salmo 100:2'],
];

export function cenas(k: Kit) {
  const { som, leva, poe, tira } = k;
  const quantos = (): number => de(...([[2, 4], [3, 6], [5, 9]] as [number, number][])[k.idade()]);
  const espera = (s: number): Promise<void> => leva(s);
  /** Um pulinho no lugar. */
  const pulinho = (o: THREE.Object3D, alto = 0.14, seg = 0.42): Promise<void> => { const y = (o.userData.y0 ??= o.position.y) as number; return leva(seg, (q) => { o.position.y = y + sin(q * PI) * alto; }); };
  /** Uma fileira na frente dela; dentro de casa, no ar. */
  function fila(n: number, larg = 0.7): { p: THREE.Vector3[]; u: number; ar: boolean } {
    const f = k.faixa(); if (k.lugar() === 'shopping') larg = min(larg, 0.44); // as placas ficam dos lados
    if (f) { const a = max(f.a + 0.1, -f.u * larg / 2), b = min(f.b - 0.1, f.u * larg / 2); return { u: f.u, ar: false, p: Array.from({ length: n }, (_, i) => v3(n < 2 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1), 0, f.z)) }; }
    const c = k.perto(0.5, 0.62); return { u: c.u, ar: true, p: Array.from({ length: n }, (_, i) => c.p.clone().setX(c.p.x + (n < 2 ? 0 : (i / (n - 1) - 0.5) * c.u * min(larg, 0.62)))) };
  }
  /** Quantos são? Três respostas; quem erra conta junto, sem perder nada. */
  async function quantosSao(fala: string, l: THREE.Object3D[], alto = false): Promise<void> {
    const n = l.length, ops = new Set([n]); while (ops.size < 3) { const x = n + de(-2, 2); if (x > 0 && x < 11) ops.add(x); }
    const o = [...ops].sort((a, b) => a - b);
    await k.pergunta(fala, o.map((x) => ({ t: String(x), nome: String(x) })), o.indexOf(n), async () => { for (let i = 0; i < n; i++) { k.numero(i + 1); k.brilha(k.onde(l[i], 0.1), 3, 0.5); await pulinho(l[i], 0.12, 0.72); } }, alto);
  }
  /** Coisas que viram teclas: cada toque uma nota. Tocou em todas, festa. */
  async function teclado(l: THREE.Object3D[], larg: number, hz: number[], fala: string, bate?: (i: number) => void, largura = 0.7): Promise<void> {
    const f = fila(l.length, largura), t = (f.u * larg);
    l.forEach((o, i) => { const s = t / (o.userData.larg as number); poe(o, f.p[i], 0.001); void espera(i * 0.09 + 0.01).then(() => { som.fx('pop1', 0.3, 0.9 + i * 0.08); return k.nasce(o, s); }); });
    const falta = new Set(l); let quieto = 0;
    l.forEach((o, i) => k.quente(o, () => { quieto = 0; falta.delete(o); if (bate) bate(i); else som.sino(hz[i % hz.length]); k.brilha(k.onde(o, 0.15), 3, 0.6); void pulinho(o, 0.16 * f.u / 3, 0.36); }));
    await espera(0.7); k.diz(fala);
    while (falta.size && quieto < 9) { quieto += 0.2; await espera(0.2); }
    if (!falta.size) { await espera(0.35); k.notas([784, 988, 1175]); k.ganhou(); k.ela('comemora'); l.forEach((o) => k.ama(k.onde(o, 0.2), 1)); await Promise.all(l.map((o, i) => espera(i * 0.05).then(() => pulinho(o, 0.24 * f.u / 3, 0.5)))); }
    l.forEach(k.frio); await espera(0.3); await Promise.all(l.map((o, i) => espera(i * 0.06).then(() => k.murcha(o))));
  }
  /** Atravessa a frente da tela. `meio`: para no centro, olha para a criança e faz a sua graça. */
  async function atravessa(o: THREE.Object3D, tam: number, r: number, vel: number, lado: number, passo?: (t: number) => void, meio?: () => Promise<void>, onde = 0): Promise<void> {
    const f = k.faixa(); if (!f) return;
    const e = lado < 0, ini = e ? f.a : f.b, fim = e ? f.b : f.a, livre = f.fora[e ? 0 : 1], sai = f.fora[e ? 1 : 0];
    poe(o, v3(ini, 0, f.z), livre ? tam : 0.001, (PI / 2) * (e ? 1 : -1)); k.ocupa(o, r);
    if (!livre) await k.nasce(o, tam);
    if (meio) {
      await k.anda(o, v3((f.a + f.b) / 2 * 0.3 + onde, 0, f.z), vel, passo);
      const g = o.rotation.y; await leva(0.25, (q) => { o.rotation.y = g * (1 - q); }); await meio();
    }
    await k.anda(o, v3(fim, 0, f.z), vel, passo);
    if (sai) tira(o); else await k.murcha(o);
  }
  /** Um atrás do outro até a fileira; a pergunta; e lá vão eles. */
  async function procissao(l: THREE.Object3D[], larg: number, passo: (o: THREE.Object3D, t: number) => void, fala: string, depois?: string): Promise<void> {
    const f = k.faixa(); if (!f) return;
    const lugar = fila(l.length, 0.72), s = min(f.u * larg, (f.u * 0.72) / l.length) / (l[0].userData.larg as number), livre = f.fora[0];
    const slots = [...lugar.p].reverse();
    await Promise.all(l.map(async (o, i) => { await espera(i * 0.34 + 0.01); poe(o, v3(f.a, 0, f.z), livre ? s : 0.001, PI / 2); k.ocupa(o, 0.12); if (!livre) void k.nasce(o, s, 0.2); await k.anda(o, slots[i], 1.05, (t) => passo(o, t + i)); const g = o.rotation.y; await leva(0.2, (q) => { o.rotation.y = g * (1 - q * 0.55); }); }));
    await quantosSao(fala, [...l].reverse(), true);
    if (depois) k.diz(depois);
    await Promise.all(l.map(async (o, i) => { await espera(i * 0.14 + 0.01); await k.anda(o, v3(f.b, 0, f.z), 1.3, (t) => passo(o, t + i)); if (f.fora[1]) tira(o); else await k.murcha(o, 0.18); }));
  }
  /** Aparecem em volta da cabeça dela, um de cada vez, saindo de `sai`; a pergunta; e voam embora. */
  async function noAr(l: { g: THREE.Object3D; bate(t: number): void }[], larg: number, sai: THREE.Vector3, fala: string, giro: (o: THREE.Object3D) => void, cada?: (i: number) => void, depois?: string): Promise<void> {
    const c = k.ar(0.5, 0.29), alvo = l.map((_, i) => k.volta(i, l.length)), u = medida(alvo[floor(l.length / 2)]), s = min(u * larg, (u * 0.8) / l.length) / (l[0].g.userData.larg as number); let vivo = true;
    void (async () => { while (vivo) await leva(1, (_, t) => { for (let i = 0; i < l.length; i++) l[i].bate(t + i * 0.37); }); })();
    await Promise.all(l.map(async ({ g }, i) => { await espera(i * 0.22 + 0.01); poe(g, sai, s); cada?.(i); await k.voa(g, [sai, v3((sai.x + alvo[i].x) / 2 + sorte(0.6), max(sai.y, alvo[i].y) + 0.1, (sai.z + alvo[i].z) / 2 + 0.2), alvo[i]], 1.1); const r0 = g.rotation.clone(); giro(g); const r1 = g.rotation.clone(); await leva(0.25, (q) => { g.rotation.set(r0.x + (r1.x - r0.x) * q, r0.y + (r1.y - r0.y) * q, 0); }); }));
    await quantosSao(fala, l.map((x) => x.g));
    if (depois) k.diz(depois);
    await Promise.all(l.map(async ({ g }, i) => { await espera(i * 0.12 + 0.01); const d = i % 2 ? 1 : -1; await k.voa(g, [g.position.clone(), g.position.clone().add(v3(d * c.u * 0.2, c.u * 0.08, 0.1)), k.ar(d > 0 ? 1.25 : -0.25, 0.1).p], 1.1); tira(g); }));
    vivo = false;
  }
  /** Chuvinha de coisas leves, balançando até o chão. */
  async function chuva(novo: (i: number) => THREE.Object3D, n: number, larg: number, seg = 3.4, gira = 2): Promise<void> {
    const f = k.faixa(), z1 = f ? f.z : k.capi.raiz.position.z + 0.95;
    await Promise.all(Array.from({ length: n }, async (_, i) => {
      await espera(i * (1.9 / n) + 0.01);
      const nx = 0.06 + ((i * 0.381966) % 1) * 0.88, c = k.ar(nx, -0.06), frente = i % 2 === 0, z = frente ? z1 + sorte(0.3) : c.p.z, chao = f || !frente ? 0.03 : -1.2, o = novo(i), x = frente ? (nx - 0.5) * (f?.u ?? c.u * 0.7) : c.p.x, y0 = frente ? c.p.y + 0.4 : c.p.y;
      poe(o, v3(x, y0, z), ((f?.u ?? c.u) * larg) / (o.userData.larg as number), i);
      await leva(seg * (0.85 + (i % 4) * 0.1), (q, t) => { o.position.set(x + sin(t * 1.7 + i) * 0.16, y0 + (chao - y0) * q, z); o.rotation.set(sin(t * gira + i) * 0.7 * (1 - q), i + t * 0.8, cos(t * gira * 0.8 + i) * 0.6 * (1 - q)); });
      await espera(0.8); await k.murcha(o);
    }));
  }
  const larg = <T extends THREE.Object3D>(o: T, l: number): T => { o.userData.larg = l; return o; };
  /** Terra que se abre e se fecha. */
  const terra = async (p: THREE.Vector3, tam: number): Promise<THREE.Object3D> => { const b = poe(P.buraco(), p, 0.001); som.fx('mato1', 0.4, 0.8); await k.nasce(b, tam, 0.25); return b; };
  const zz = () => k.capi.raiz.position.z;
  /** Meia tela, para o tamanho do que nasce no ponto tocado. */
  const medida = (p: THREE.Vector3): number => { const c = k.m.cam, d = p.distanceTo(c.getWorldPosition(v3())); return 2 * d * Math.tan((c.fov * PI) / 360) * min(c.aspect, 0.75); };
  const musica = { l: MUSICAS[0], i: 0 };

  const C: Record<string, (a: Aqui) => Promise<void>> = {
    /* ---------- céu e ar ---------- */
    async pombas(a) {
      const s = a.b ? a.b.getCenter(v3()).setZ(a.b.max.z + 0.25) : a.q, c = k.ar(0.5, 0.3);
      k.diz('vv_pomba'); som.fx('pano1', 0.3, 1.3);
      await Promise.all([-1, 1].map(async (l, i) => { await espera(i * 0.25 + 0.01); const p = pomba(i === 0), o = poe(p.g, s, (c.u * 0.2) / 0.62); await k.voa(o, [s, k.ar(0.5 + l * 0.3, 0.3).p, k.ar(0.5 + l * 0.05, 0.23).p, k.ar(0.5 - l * 0.33, 0.29).p, k.ar(0.5 - l * 0.28, 0.4).p, k.ar(0.5 - l * 0.05, 0.27).p, k.ar(0.5 + l * 0.8, 0.12).p], 4.6, (t) => { p.bate(t, 1); if (floor(t * 3) !== floor((t - 0.034) * 3)) k.brilha(k.onde(o), 1, 0.3); }); tira(o); }));
    },
    async luz(a) {
      const p = a.b ? a.b.getCenter(v3()).setZ(a.b.max.z + 0.12) : a.q, o = poe(faz((x) => { x.halo(0, 0, 0, 0xffe7a0, 1.7, 0, 0.9); for (let i = 0; i < 12; i++) { const r = i * 0.5236; x.cor(0xffdf7e, 0.5, 'liso', 0.8).em(cos(r) * 1.02, sin(r) * 1.02, 0, (w) => w.bola(0.05, 0, 0, 0, i % 2 ? 1.6 : 2.6, 0.55, 0.3, 0, 0, r, 10)); } }), p, 0.001);
      k.notas([523, 659, 784, 1047], 0.2); k.diz('vv_luz'); await k.nasce(o, 1, 0.6);
      for (let i = 0; i < 5; i++) void espera(0.2 + i * 0.35).then(() => k.ama(p.clone().add(v3(sorte(1.2), sorte(0.6), 0.2)), 2));
      await leva(3, (_, t) => { o.rotation.z = t * 0.25; o.scale.setScalar(1 + sin(t * 3) * 0.05); }); await k.murcha(o, 0.5);
    },
    async borboletas(a) {
      const n = min(6, quantos()), l = Array.from({ length: n }, (_, i) => { const b = borboleta(CORES[i % 6], CORES[(i + 2) % 6]); larg(b.g, 0.5); return b; });
      som.fx('pano2', 0.25, 1.5); await noAr(l, 0.17, a.b ? v3(a.q.x, a.b.max.y + 0.05, a.b.max.z + 0.1) : a.q, 'vv_q_borboleta', (o) => o.rotation.set(0.95, 0, 0), (i) => som.sino(N[i]), 'vv_borboleta');
    },
    async passarinhos(a) {
      const n = min(5, quantos()), l = Array.from({ length: n }, (_, i) => { const b = P.passaro([0x5aa9e0, 0xf0a24a, 0xe8604c, 0x7cb950, 0xa77bd6][i]); larg(b.g, 0.46); return { g: b.g, bate: (t: number) => b.bate(t, 22) }; });
      som.passarinho(); await noAr(l, 0.16, a.b ? v3(a.q.x, a.b.max.y - 0.1, a.b.max.z + 0.2) : a.q, 'vv_q_passaro', (o) => o.rotation.set(0.1, 0, 0), (i) => som.fx(`passaro${(i % 3) + 1}`, 0.3, 1 + i * 0.05), 'vv_passaro');
    },
    async joaninha(a) {
      const n = quantos(), j = P.joaninha(n), o = j.g, c = k.perto(k.lugar() === 'vila' ? 0.5 : a.lado < 0 ? 0.27 : 0.73, k.noAlto() ? 0.47 : 0.34), s = (c.u * 0.27) / 0.41;
      const de0 = a.solo ? a.q.clone().setY(0.05) : a.b ? v3(a.q.x, a.b.max.y + 0.05, a.b.max.z + 0.1) : a.q;
      poe(o, de0, 0.001); void k.nasce(o, s); som.fx('mosca', 0.16, 1.3);
      const abre = (x: number, t = 0): void => j.asas.forEach((q, i) => { q.rotation.set(0, (i ? 1 : -1) * x * 0.75, (i ? 1 : -1) * x * (0.5 + sin(t * 50) * 0.25)); });
      await k.voa(o, [de0, de0.clone().lerp(c.p, 0.5).add(v3(0, 0.2, 0.2)), c.p], 1.5, (t) => abre(1, t));
      const g = o.rotation.clone(); await leva(0.35, (q, t) => { o.rotation.set(g.x + (1.22 - g.x) * q, g.y * (1 - q) + PI * q, 0); abre(1 - q, t); });
      const ops = new Set([n]); while (ops.size < 3) { const x = n + de(-2, 2); if (x > 0 && x < 11) ops.add(x); } const l = [...ops].sort((x, y) => x - y);
      await k.pergunta('vv_q_joaninha', l.map((x) => ({ t: String(x), nome: String(x) })), l.indexOf(n), async () => { for (let i = 0; i < n; i++) { k.numero(i + 1); await leva(0.72, (q) => { o.scale.setScalar(s * (1 + sin(q * PI) * 0.12)); }); } });
      k.diz('vv_joaninha'); som.fx('mosca', 0.16, 1.4);
      await k.voa(o, [c.p, k.perto(0.5, 0.2).p, k.perto(a.lado < 0 ? 1.3 : -0.3, 0.05).p], 1.5, (t) => abre(1, t)); tira(o);
    },
    async estrelas() {
      const n = [3, 4, 5][k.idade()] + 1, l = Array.from({ length: n }, () => P.estrelinha(0xffd76a)), falta = new Set(l); let quieto = 0;
      l.forEach((o, i) => { const q0 = k.volta(i, n), s = (medida(q0) * 0.14) / 0.31; poe(o, q0, 0.001); void espera(i * 0.12 + 0.01).then(() => { som.fx('estrelas', 0.12, 1 + i * 0.05); return k.nasce(o, s * 0.72); }); const f = (): void => { if (!falta.has(o)) return; quieto = 0; falta.delete(o); som.sino(N[i]); k.brilha(k.onde(o), 7, 0.9); void leva(0.5, (q) => { o.scale.setScalar(s * (0.72 + 0.28 * q + sin(q * PI) * 0.25)); o.rotation.y = q * PI * 2; }); }; k.quente(o, f); });
      await espera(0.8); k.diz('vv_estrelas');
      while (falta.size && quieto < 8) { quieto += 0.2; await espera(0.2); }
      if (!falta.size) { await espera(0.5); k.notas([784, 988, 1175, 1568]); k.ganhou(); k.diz('vv_estrelas2'); k.ela('comemora'); }
      l.forEach(k.frio); await leva(1.1, (_, t) => l.forEach((o, i) => { o.rotation.z = sin(t * 5 + i) * 0.2; })); await Promise.all(l.map((o) => k.murcha(o)));
    },
    async balao() {
      const n = 4, l = Array.from({ length: n }, (_, i) => faz((o) => fazBalao(o, 0, 0.5, 0, 0.2, CORES[(i * 2 + de(0, 1)) % 6], [0, -0.35, 0])));
      let furou = 0; k.diz('vv_balao');
      await Promise.all(l.map(async (o, i) => {
        await espera(i * 0.45 + 0.01); const c = k.perto(0.16 + i * 0.227, 0.6), y1 = k.perto(0.5, -0.12).p.y, s = (c.u * 0.17) / 0.4; let fim = false;
        poe(o, c.p, 0.001); void k.nasce(o, s);
        k.quente(o, () => { if (fim) return; fim = true; furou++; k.frio(o); som.fx(`pop${de(1, 3)}`, 0.6, 1.1); const p = k.onde(o, 0.5 * s); k.brilha(p, 10, 2); k.ama(p, 2); tira(o); if (furou === n) { k.ganhou(); som.festa(); k.ela('comemora'); } });
        await leva(6.4, (q, t) => { o.position.set(c.p.x + sin(t * 1.1 + i) * 0.07, c.p.y + (y1 - c.p.y) * q, c.p.z); o.rotation.z = sin(t * 1.4 + i) * 0.08; }); if (!fim) { k.frio(o); tira(o); }
      }));
    },
    async aviao(a) {
      const o = P.aviao(um([0xffffff, 0xffe7a8, 0xbfe3f5])), l = a.lado < 0 ? 0 : 1, p = (x: number, y: number): THREE.Vector3 => k.perto(l ? 1 - x : x, y).p, c = k.perto(0.5, 0.3);
      k.diz('vv_aviao'); som.fx('papel', 0.4); som.fx('vupt2', 0.2, 1.2, 0.2);
      poe(o, p(-0.2, 0.36), (c.u * 0.27) / 0.64);
      await k.voa(o, [p(-0.2, 0.36), p(0.22, 0.35), p(0.6, 0.39), p(0.82, 0.33), p(0.66, 0.23), p(0.42, 0.26), p(0.4, 0.36), p(0.72, 0.4), p(1.25, 0.3)], 4.8); tira(o);
    },
    async pipa(a) {
      const o = new THREE.Group(), corpo = faz(fazPipa), c = k.ar(0.5, 0.25), s = (c.u * 0.24) / 0.54, rabo = Array.from({ length: 5 }, (_, i) => faz((x) => { x.cor(CORES[i], 0.8, 'pano'); for (const l of [-1, 1]) x.bola(0.045, 0.04 * l, 0, 0, 1.2, 0.6, 0.3, 0, 0, 0.4 * l, 8); }));
      o.add(corpo, ...rabo); const l = a.lado < 0 ? 0.3 : 0.7; k.diz('vv_pipa'); som.fx('sopro', 0.3);
      poe(o, k.ar(l, 1).p, s); const ini = k.ar(l, 0.6).p;
      await leva(6.6, (q, t) => {
        const sobe = min(1, q * 5), foge = max(0, (q - 0.84) / 0.16), p = k.ar(l + sin(t * 1.3) * 0.16, 0.235 + sin(t * 2.6) * 0.035 - foge * 0.4).p; o.position.lerpVectors(ini, p, sobe * sobe * (3 - 2 * sobe)); o.scale.setScalar(s * min(1, q * 9 + 0.02));
        corpo.rotation.z = sin(t * 1.3 + 0.9) * 0.4; rabo.forEach((r, i) => { r.position.set(sin(t * 4 - i * 0.7) * 0.05 * (i + 1) - corpo.rotation.z * -0.42, -0.48 - i * 0.11, 0); r.rotation.z = sin(t * 5 - i) * 0.5; });
      }); tira(o);
    },
    async nuvemForma(a) {
      const f = um(['coelho', 'coracao', 'peixe', 'patinho'] as const), l = a.lado < 0 ? 0.36 : 0.64, c = k.ar(l, 0.25), s = (c.u * 0.44) / 2.3, n = poe(P.nuvem('nuvem'), k.ar(a.lado < 0 ? -0.3 : 1.3, 0.25).p, s), i0 = n.position.clone();
      som.fx('sopro2', 0.3, 0.8); await leva(1.7, (q) => { const w = q * q * (3 - 2 * q); n.position.lerpVectors(i0, c.p, w); }); await leva(0.3, (q) => { n.scale.set(s * (1 + q * 0.2), s * (1 - q * 0.75), s); });
      const g = poe(P.nuvem(f), c.p, 0.001); tira(n); som.fx('pop2', 0.4, 0.8); k.brilha(c.p, 8, 1.3); await k.nasce(g, s * 0.95, 0.5); k.diz(`vv_n_${f}`);
      await leva(3.2, (_, t) => { g.position.y = c.p.y + sin(t * 1.6) * 0.04; g.rotation.z = sin(t * 1.1) * 0.05; }); const x0 = g.position.x; await leva(1.6, (q) => { g.position.x = x0 + (a.lado < 0 ? -1 : 1) * q * q * c.u * 0.85; }); tira(g);
    },
    async arcoiris(a) {
      const l = a.lado < 0 ? 0.3 : 0.7, c = k.ar(l, 0.2), s = (c.u * 0.4) / 2.3, n = poe(P.nuvem('nuvem', 0xc9d6e6), c.p, 0.001); await k.nasce(n, s, 0.5); som.fx('chuva', 0.22);
      await leva(2, (_, t) => { n.rotation.z = sin(t * 3) * 0.03; if (Math.random() < 0.5) k.m.solta('agua', k.onde(n).add(v3(sorte(c.u * 0.32), -0.25 * s, 0.1)), 0.03, v3(0, -1.2, 0), 0.7, 3.5); });
      const r = poe(arcoIris(0.25), k.ar(0.5, 0.335).p.add(v3(0, 0, -0.25)), c.u * 0.4); k.empresta(r); k.notas([523, 587, 659, 698, 784, 880, 988], 0.12); k.diz('vv_arcoiris');
      const x0 = n.position.x; void leva(1.6, (q) => { n.position.x = x0 + (a.lado < 0 ? -1 : 1) * q * q * c.u * 0.7; }).then(() => tira(n));
      await leva(1.3, (q) => { r.material.uniforms.ate.value = q * 1.02; }); k.ela('comemora'); await espera(2.6); await leva(0.7, (q) => { r.scale.setScalar(c.u * 0.4 * (1 + q * 0.12)); r.material.uniforms.ate.value = 1.02 - q; }); tira(r); r.geometry.dispose(); r.material.dispose();
    },
    async balaoQuente(a) {
      const o = P.balaoQuente(mistura(CORES).slice(0, 3)), l = a.lado < 0 ? 0.24 : 0.76, c = k.ar(l, 0.5), s = (c.u * 0.32) / 1.2; let sobe = 0; k.diz('vv_balaoq'); som.fx('sopro', 0.35, 0.7);
      poe(o, c.p, 0.001); void k.nasce(o, s, 0.5); k.quente(o, () => { sobe += 0.05; som.fx('sopro', 0.4, 0.8); k.ama(k.onde(o, 1.5 * s), 2); });
      const y1 = k.ar(l, -0.32).p.y; await leva(7, (q, t) => { o.position.set(c.p.x + sin(t * 0.8) * 0.12, c.p.y + (y1 - c.p.y) * min(1, q + sobe * q), c.p.z); o.rotation.set(0, t * 0.3, sin(t * 1.1) * 0.05); }); k.frio(o); tira(o);
    },
    async sino(a) {
      const c = k.ar(a.lado < 0 ? 0.27 : 0.73, 0.33), o = P.sino(), s = (c.u * 0.27) / 0.58, topo = c.p.y + 0.12 * c.u; let forca = 0, t0 = 0;
      const blem = (): void => { forca = 0.5; som.fx('sineta', 0.4, 0.5); som.sino(392); k.brilha(k.onde(o, -0.35 * s), 3, 0.8); };
      poe(o, v3(c.p.x, topo + 1.4, c.p.z), s); await leva(0.7, (q) => { o.position.y = topo + 1.4 * (1 - q) ** 2; }); k.quente(o, blem); k.diz('vv_sino');
      for (let i = 0; i < 3; i++) { blem(); await leva(1.05, (_, t) => { forca *= 0.985; o.rotation.z = sin((t0 + t) * 5.6) * forca; }); t0 += 1.05; }
      let q0 = 0; while (q0 < 3.4) { q0 += 0.5; await leva(0.5, (_, t) => { forca *= 0.985; o.rotation.z = sin((t0 + t) * 5.6) * forca; if (forca > 0.45) q0 = min(q0, 1.5); }); t0 += 0.5; }
      k.frio(o); await leva(0.6, (q) => { o.position.y = topo + 1.8 * q * q; }); tira(o);
    },
    async cuco(a) {
      const n = min(5, quantos()), c = k.perto(a.lado < 0 ? 0.36 : 0.64, 0.5), s = (c.u * 0.3) / 0.72, o = poe(P.casinhaDoCuco(), c.p, 0.001), b = P.passaro(0xffd23c), porta = 0.29;
      await k.nasce(o, s); b.g.scale.setScalar(0.32); b.g.position.set(0, porta - 0.06, -0.06); b.g.visible = false; o.add(b.g);
      for (let i = 0; i < n; i++) { b.g.visible = true; som.fx('passaro2', 0.4, 0.75); som.sino(i % 2 ? 659 : 784); await leva(0.62, (q) => { const x = sin(min(1, q * 1.15) * PI); b.g.position.z = -0.06 + x * 0.26; b.g.rotation.x = sin(q * PI) * 0.35; }); b.g.visible = false; await espera(0.22); }
      const ops = new Set([n]); while (ops.size < 3) { const x = n + de(-2, 2); if (x > 0) ops.add(x); } const li = [...ops].sort((x, y) => x - y);
      await k.pergunta('vv_q_cuco', li.map((x) => ({ t: String(x), nome: String(x) })), li.indexOf(n), async () => { for (let i = 0; i < n; i++) { b.g.visible = true; k.numero(i + 1); await leva(0.72, (q) => { b.g.position.z = -0.06 + sin(q * PI) * 0.26; }); b.g.visible = false; await espera(0.1); } });
      await k.murcha(o);
    },
    async coracao() {
      const c = k.ar(0.5, 0.26), s = (c.u * 0.3) / 0.39, o = poe(P.coracaozao(), c.p, 0.001); await k.nasce(o, s); k.diz('vv_coracao');
      for (let i = 0; i < 5; i++) { som.fx('mole1', 0.5, 0.55); som.fx('mole1', 0.35, 0.45, 0.2); if (i % 2) k.ama(k.onde(o), 1); await leva(0.85, (q) => { const b = q < 0.25 ? sin(q * 4 * PI) : q < 0.5 ? sin((q - 0.25) * 4 * PI) * 0.6 : 0; o.scale.setScalar(s * (1 + b * 0.16)); }); }
      await k.murcha(o);
    },
    async folhas() { k.diz('vv_folhas'); som.fx('folha1', 0.5); som.fx('folha2', 0.4, 1, 0.5); await chuva((i) => larg(faz((o) => { o.cor([0x7cb950, 0xa8c84a, 0xe0b23c, 0xd98a3c][i % 4], 0.8).bola(0.1, 0, 0, 0, 0.7, 0.14, 1.3, 0, 0, 0, 12).cor(0x6b7a34, 0.8).barra([0, 0.004, -0.13], [0, 0.012, 0.11], 0.006, 0.003, 5); }), 0.26), 12, 0.12); },
    async petalas() { k.diz('vv_petalas'); som.fx('estrelas', 0.2); await chuva((i) => larg(faz((o) => { o.cor([0xf7a8c0, 0xffd1dc, 0xffe7a8, 0xffffff][i % 4], 0.7).bola(0.08, 0, 0, 0, 0.85, 0.16, 1.15, 0.15, 0, 0, 12); }), 0.18), 14, 0.09, 3.8, 2.4); },
    async bolhas() {
      const n = 6; let furou = 0; k.diz('vv_bolhas'); som.fx('bolhas', 0.4);
      await Promise.all(Array.from({ length: n }, async (_, i) => {
        await espera(i * 0.32 + 0.01); const nx = [0.2, 0.74, 0.42, 0.86, 0.12, 0.6][i], c = k.perto(nx, 0.58), y1 = k.perto(nx, 0.02).p.y, o = bolha(0.075 * c.u * (0.8 + (i % 3) * 0.2)); let fim = false;
        poe(o, c.p, 0.001); void k.nasce(o, 1); k.quente(o, () => { if (fim) return; fim = true; furou++; k.frio(o); som.fx('bolha', 0.6, 0.9 + furou * 0.09); k.respinga(k.onde(o), 7, 0.9); tira(o); if (furou === n) { k.ganhou(); k.diz('vv_bolhas2'); k.ela('comemora'); } });
        await leva(6.2 + (i % 3) * 0.6, (q, t) => { o.position.set(c.p.x + sin(t * 1.3 + i * 2) * 0.09, c.p.y + (y1 - c.p.y) * q, c.p.z); }); if (!fim) { k.frio(o); tira(o); }
      }));
    },
    async patinho() {
      const n = 3; let solta = 0; k.diz('vv_patinho');
      await Promise.all(Array.from({ length: n }, async (_, i) => {
        await espera(i * 0.5 + 0.01); const nx = [0.22, 0.78, 0.5][i], c = k.perto(nx, 0.58), y1 = k.perto(nx, 0.06).p.y, g = new THREE.Group(), p = P.patinho(), b = bolha(0.3); p.position.y = -0.19; g.add(p, b); const s = (c.u * 0.24) / 0.6; let fim = false;
        poe(g, c.p, 0.001); som.cuic(); void k.nasce(g, s);
        k.quente(g, () => { if (fim) return; fim = true; k.frio(g); som.fx('bolha', 0.6); som.cuic(); k.respinga(k.onde(g), 8, 1); b.visible = false; solta++; if (solta === n) k.ganhou(); const y = g.position.y; void leva(0.9, (q) => { g.position.y = y + sin(min(1, q * 2) * PI / 2) * 0.12 - q * q * 3.2; g.rotation.z = q * 3; }).then(() => tira(g)); });
        await leva(6.6, (q, t) => { if (fim) return; g.position.set(c.p.x + sin(t + i) * 0.08, c.p.y + (y1 - c.p.y) * q, c.p.z); g.rotation.set(0, sin(t * 0.9 + i) * 0.7, sin(t * 1.5) * 0.12); }); if (!fim) { k.frio(g); tira(g); }
      }));
    },
    async abelha(a) {
      const b = P.abelha(), o = b.g, p = k.canto(a), u = p ? medida(p) : k.ar(0.5, 0.3).u, s = (u * 0.13) / 0.3; let fl: THREE.Object3D | null = null;
      if (p) { fl = poe(P.florzinha(um([0xf07ba0, 0xffffff, 0xa77bd6]), 0.4), p, 0.001); som.fx('pop1', 0.3); await k.nasce(fl, (u * 0.14) / 0.25); }
      const alvo = p ? p.clone().add(v3(0, ((u * 0.14) / 0.25) * 0.56, 0.12)) : k.ar(0.5, 0.3).p, l = a.lado < 0 ? 1.2 : -0.2;
      k.diz('vv_abelha'); som.fx('mosca', 0.22, 0.9); poe(o, k.ar(l, 0.2).p, s);
      await k.voa(o, [k.ar(l, 0.2).p, k.ar(0.5, 0.19).p, k.ar(1 - l * 0.8, 0.27).p, k.ar(0.5, 0.31).p.setZ(alvo.z + 0.2), alvo], 3.2, (t) => b.bate(t)); await leva(1, (_, t) => { b.bate(t * 0.2); o.position.y = alvo.y + abs(sin(t * 6)) * 0.02; }); k.brilha(alvo, 6, 0.6); som.sino(1047); k.ama(alvo, 1);
      som.fx('mosca', 0.2, 1); await k.voa(o, [alvo, k.ar(0.5, 0.25).p, k.ar(1 - l, 0.12).p], 1.6, (t) => b.bate(t)); tira(o); if (fl) { await espera(0.6); await k.murcha(fl); }
    },
    /* ---------- na frente dela ---------- */
    async rato(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a);
      const r = novoRato(); k.quente(r.g, () => { som.cuic(); k.ama(k.onde(r.g, 0.5), 2); });
      await atravessa(r.g, f.u * 0.17, 0.2, 0.95, -a.lado, (t) => mexeRato(r, t, 1), async () => { k.diz('vv_rato'); som.cuic(); k.ela('acena'); await leva(2, (_, t) => mexeRato(r, t, 0, 1)); }); k.frio(r.g);
    },
    async pinguim(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a);
      const o = faz(fazPinguim); som.fx('pare2', 0.3, 1.3);
      await atravessa(o, (f.u * 0.21) / 0.78, 0.22, 0.6, -a.lado, (t) => { o.rotation.z = sin(t * 9) * 0.13; o.position.y = abs(sin(t * 9)) * 0.03; if (Math.random() < 0.08) k.brilha(k.onde(o, 0.9), 1, 0.4); }, async () => { k.diz('vv_pinguim'); await leva(0.9, (_, t) => { o.rotation.z = sin(t * 38) * 0.05; }); await leva(1.3, (_, t) => { o.rotation.z = sin(t * 5) * 0.12; o.position.y = abs(sin(t * 5)) * 0.06; }); });
    },
    async ovelhinha(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a);
      const o = fazOvelhinha(); k.quente(o, () => { som.fx('ovelha', 0.4, 1.35); k.ama(k.onde(o, 0.5), 2); });
      await atravessa(o, (f.u * 0.25) / 0.8, 0.24, 0.85, -a.lado, (t) => { o.position.y = abs(sin(t * 7)) * 0.07; o.rotation.z = sin(t * 7) * 0.05; }, async () => { som.fx('ovelha', 0.4, 1.35); k.diz('vv_ovelha'); k.ama(k.onde(o, 0.5), 3); await leva(1.9, (_, t) => { o.rotation.z = sin(t * 4) * 0.07; }); }); k.frio(o);
    },
    async formigas(a) {
      if (!k.faixa()) return C.estrelas(a);
      const l = Array.from({ length: quantos() }, (_, i) => larg(P.formiga(i % 3 === 1 ? 'migalha' : 'folha'), 0.36)); som.fx('tique', 0.3, 1.6);
      await procissao(l, 0.13, (o, t) => { o.position.y = abs(sin(t * 15)) * 0.018; o.rotation.z = sin(t * 15) * 0.05; }, 'vv_q_formiga', 'vv_formiga');
    },
    async pintinhos(a) {
      if (!k.faixa()) return C.estrelas(a);
      const l = Array.from({ length: min(6, quantos()) }, () => larg(pintinho(), 0.26)); som.fx('../../bichos/piu', 0.4);
      await procissao(l, 0.13, (o, t) => { o.position.y = abs(sin(t * 12)) * 0.05; o.rotation.z = sin(t * 12) * 0.12; }, 'vv_q_pintinho', 'vv_pintinho');
    },
    async formigaForte(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a);
      const o = P.formiga('peso'); await atravessa(o, (f.u * 0.24) / 0.43, 0.2, 0.7, -a.lado, (t) => { o.position.y = abs(sin(t * 13)) * 0.02; }, async () => { k.diz('vv_forte'); for (let i = 0; i < 3; i++) { som.fx(`halter${(i % 2) + 1}`, 0.3, 1.3); await leva(0.7, (q) => { o.scale.y = o.scale.x * (1 - sin(q * PI) * 0.3); }); } k.brilha(k.onde(o, 0.4), 6, 0.8); k.ela('comemora'); });
    },
    async sapo(a) {
      const p = k.canto(a); if (!p) return C.estrelas(a);
      const u = medida(p), s = (u * 0.19) / 0.49, o = poe(P.sapo(), p, 0.001), f = k.faixa(); k.ocupa(o, 0.2); som.fx('mole1', 0.4, 0.8); await k.nasce(o, s); k.diz('vv_sapo');
      k.quente(o, () => { som.fx('boing', 0.35, 1.2); k.ama(k.onde(o, 0.4), 1); });
      const passo = a.lado * -0.17 * u;
      for (let i = 0; i < 3; i++) { await leva(0.22, (q) => { o.scale.set(s * (1 + sin(q * PI) * 0.14), s * (1 - sin(q * PI) * 0.22), s); }); som.fx('boing', 0.25, 0.9 + i * 0.12); if (i === 1) k.ela('pula'); const x = THREE.MathUtils.clamp(o.position.x + passo, f ? max(f.a, -f.u / 2) + 0.3 : -9, f ? min(f.b, f.u / 2) - 0.3 : 9); o.rotation.y = sin(i) * 0.3 - a.lado * 0.5; await k.pula(o, v3(x, 0, o.position.z), 0.42 * u / 3, 0.55); som.fx('mole2', 0.3, 1.2); await espera(0.25); }
      await leva(0.9, (_, t) => { o.scale.y = s * (1 + sin(t * 14) * 0.04); o.rotation.y *= 0.9; }); k.frio(o); await k.murcha(o);
    },
    async toupeira(a) {
      const p = k.canto(a, 0.3); if (!p) return C.estrelas(a);
      const f = k.faixa(), u = medida(p), s = (u * 0.24) / 0.63, pts = [p, ...(f ? [v3(max(f.a, -f.u / 2) + 0.45, 0, f.z), v3(min(f.b, f.u / 2) - 0.45, 0, f.z)].filter((x) => x.distanceTo(p) > 0.75).slice(0, 2) : [])]; let achou = 0; k.diz('vv_toupeira');
      for (const x of pts) {
        const b = await terra(x, s), g = new THREE.Group(), o = P.toupeira(); g.add(o); poe(g, x, s); o.position.y = -0.75;
        let tocou = false; k.quente(g, () => { if (tocou) return; tocou = true; achou++; som.cuic(); k.ama(k.onde(g, 0.6 * s), 3); });
        som.fx('pop1', 0.4); await leva(0.3, (q) => { o.position.y = -0.75 + 0.75 * (1 - (1 - q) ** 3); }); await leva(1.7, (_, t) => { o.rotation.y = sin(t * 3.4) * 0.6; o.position.y = tocou ? abs(sin(t * 12)) * 0.05 : 0; }); await leva(0.25, (q) => { o.position.y = -0.75 * q; }); k.frio(g); tira(g); void k.murcha(b);
      }
      if (achou === pts.length && achou > 1) { k.ganhou(); k.ela('palmas'); }
    },
    async minhoca(a) {
      const p = k.canto(a); if (!p) return C.estrelas(a);
      const s = (medida(p) * 0.17) / 0.3, b = await terra(p, s * 0.55), o = P.minhoca(), g = new THREE.Group(); g.add(o); poe(g, p, 0.001); k.diz('vv_minhoca'); som.fx('mole2', 0.4, 1.3); k.quente(g, () => { som.cuic(); k.ama(k.onde(g, 0.4), 2); });
      await leva(0.4, (q) => { g.scale.set(s, s * (0.05 + 0.95 * q), s); }); await leva(2.8, (_, t) => { g.rotation.z = sin(t * 4) * 0.16; g.scale.y = s * (1 + sin(t * 8) * 0.05); }); await leva(0.3, (q) => { g.scale.y = s * (1 - q * 0.97); }); k.frio(g); tira(g); await k.murcha(b);
    },
    async cogumelo(a) {
      const p = k.canto(a); if (!p) return C.estrelas(a);
      const s = (medida(p) * 0.19) / 0.41, l = [0, 1].map((i) => poe(P.cogumelo(i ? 0xf0a24a : 0xe5453c), p.clone().add(v3(i * -a.lado * 0.36 * s, 0, i * -0.12)), 0.001)); som.fx('pop1', 0.4, 0.8); await k.nasce(l[0], s); som.fx('pop2', 0.4, 1.1); await k.nasce(l[1], s * 0.62); k.diz('vv_cogumelo');
      const nao = async (o: THREE.Object3D): Promise<void> => { som.fx('mole1', 0.3, 1.2); await leva(0.7, (q, t) => { o.rotation.y = sin(t * 18) * 0.5 * (1 - q); }); }; l.forEach((o) => k.quente(o, () => void nao(o)));
      await espera(0.8); await nao(l[0]); await espera(2.4); l.forEach(k.frio); await Promise.all(l.map((o) => k.murcha(o)));
    },
    async flores(a) {
      const p = k.canto(a); if (!p) return C.estrelas(a);
      const u = medida(p), n = 3, l = Array.from({ length: n }, (_, i) => poe(P.florzinha(CORES[(i * 2 + de(0, 1)) % 6], 0.32 + i * 0.05), p.clone().add(v3((i - 1) * u * 0.085, 0, i === 1 ? 0 : -0.08)), 0.001)); k.diz('vv_flores');
      for (let i = 0; i < n; i++) { som.sino(N[i * 2]); await k.nasce(l[i], (u * 0.13) / 0.25, 0.3); k.quente(l[i], () => { som.sino(N[i * 2]); k.ama(k.onde(l[i], 0.3), 1); }); }
      await leva(2.8, (_, t) => l.forEach((o, i) => { o.rotation.z = sin(t * 2.6 + i) * 0.12; })); l.forEach(k.frio); await Promise.all(l.map((o) => k.murcha(o)));
    },
    async piao(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a);
      const o = faz(fazPiao), g = new THREE.Group(); g.add(o); const s = (f.u * 0.2) / 0.46; poe(g, v3(0, 1.1, f.z), s); k.ocupa(g, 0.2); k.diz('vv_piao'); som.fx('vupt', 0.3); let mais = 0; k.quente(g, () => { mais = min(3, mais + 1); som.fx('vupt', 0.3, 1.2); k.brilha(k.onde(g, 0.3), 4, 0.8); });
      await leva(0.4, (q) => { g.position.y = 1.1 * (1 - q * q); }); som.fx('toc', 0.4); let t = 0, falta = 4.2; const w = min(f.u * 0.28, f.b - 0.2, -f.a - 0.2);
      while (falta > 0) { falta -= 0.5; if (mais) { mais--; falta = min(4.2, falta + 1.4); } const v = min(1, falta / 1.6); await leva(0.5, (_, q) => { const x = t + q; o.rotation.y = x * 22; g.position.x = sin(x * 1.5) * w; g.rotation.z = sin(x * 7) * 0.07 + (1 - v) * sin(x * 5) * 0.3; }); t += 0.5; }
      k.frio(g); const z0 = g.rotation.z; await leva(0.35, (q) => { g.rotation.z = z0 + (1.25 - z0) * q * q; g.position.y = q * 0.12 * s; }); som.fx('toc', 0.4, 0.8); await espera(0.7); await k.murcha(g);
    },
    async passos() {
      const f = fila(5, 0.8), l = Array.from({ length: 5 }, (_, i) => larg(faz((o) => o.cor(CORES[i], 0.45, 'liso', 0.12).forma(estrela(), 0.05, 0, 0.17, 0, f.ar ? 0 : -0.5, 0, 0, 0.19, 0.03)), 0.36));
      await teclado(l, 0.145, [523, 587, 659, 784, 880], 'vv_passos', undefined, 0.76);
    },
    async carreteis() { await teclado(CORES.slice(0, 5).map((c) => larg(P.carretel(c), 0.17)), 0.12, [523, 587, 659, 784, 880], 'vv_carretel', undefined, 0.76); },
    async panelas() { await teclado([0xe5453c, 0xffb52e, 0x5aa9e0].map((c) => larg(P.panela(c), 0.49)), 0.25, [], 'vv_panelas', (i) => { som.fx(['pmad1', 'range1', 'toc'][i], 0.6, [0.7, 1.4, 1.1][i]); if (i === 1) som.fx('gloc', 0.3, 0.8); }); },
    async leites() {
      const f = fila(3, 0.56), l = [0, 1, 2].map(() => P.leite()), s = (f.u * 0.15) / 0.24; k.diz('vv_leite');
      await Promise.all(l.map((o, i) => { poe(o, f.p[i], 0.001); return espera(i * 0.13 + 0.01).then(() => { som.fx('pop2', 0.35, 1 + i * 0.1); return k.nasce(o, s); }); }));
      [523, 659, 784, 659, 523, 659, 784, 1047].forEach((h, i) => void espera(i * 0.36 + 0.01).then(() => som.sino(h))); await leva(2.95, (_, t) => l.forEach((o, i) => { o.position.y = f.p[i].y + abs(sin(t * 8.7)) * 0.09; o.rotation.set(0, sin(t * 4.35 + i * 0.5) * 0.5, sin(t * 8.7) * 0.08); }));
      await leva(0.5, (q) => l.forEach((o) => { o.rotation.x = sin(q * PI) * 0.4; })); await Promise.all(l.map((o, i) => espera(i * 0.08).then(() => k.murcha(o))));
    },
    async picoles() {
      const f = fila(3, 0.56), l = [0xf07ba0, 0x8fd16a, 0x5ac0e0].map((c) => P.picole(c)), s = (f.u * 0.12) / 0.2; k.diz('vv_picole'); l.forEach((o, i) => { poe(o, f.p[i], 0.001); void espera(i * 0.13 + 0.01).then(() => { som.fx('pop1', 0.35, 1.2 + i * 0.1); return k.nasce(o, s); }); });
      l.forEach((o) => k.quente(o, () => { som.fx('lambe', 0.5); k.ama(k.onde(o, 0.3), 2); void pulinho(o); })); await espera(0.8); await leva(3.2, (_, t) => l.forEach((o, i) => { o.rotation.z = sin(t * 5 + i * 1.6) * 0.16; o.rotation.y = sin(t * 2.4 + i) * 0.5; })); l.forEach(k.frio); await Promise.all(l.map((o) => k.murcha(o)));
    },
    async pipocas(a) {
      const f = k.faixa(), c = a.b ? v3(a.q.x, a.b.max.y - 0.1, a.b.max.z + 0.15) : a.q, n = 14, u = f?.u ?? k.ar(0.5, 0.3).u; k.diz('vv_pipoca');
      await Promise.all(Array.from({ length: n }, async (_, i) => {
        await espera(i * 0.11 + 0.01); const o = poe(P.pipoca(i), c, 0.001), s = (u * 0.075) / 0.16, x = (((i * 0.618) % 1) - 0.5) * u * 0.8, z = f ? f.z - 0.05 - (i % 3) * 0.16 : c.z; void k.nasce(o, s, 0.12); som.fx(`pop${(i % 3) + 1}`, 0.35, 1.1 + (i % 5) * 0.12);
        // sai por cima e cai na frente, sem passar por dentro dela
        await k.pula(o, v3(x, 0, max(z, zz() + 0.75)), 1.5 + (i % 3) * 0.2, 1.05, i % 2 ? 5 : -5); await k.pula(o, v3(x + sorte(0.2), 0, o.position.z), 0.22, 0.35, 2); await espera(1.4); await k.murcha(o);
      }));
    },
    async moedas(a) {
      const n = quantos(), f = fila(min(n, 5), 0.6), dupla = n > 5, s = (f.u * 0.11) / 0.24, l: THREE.Object3D[] = []; som.fx('registra', 0.5);
      const c = a.b ? v3(a.b.min.x + 0.1, a.b.max.y, a.b.max.z + 0.1) : a.q;
      await Promise.all(Array.from({ length: n }, async (_, i) => { await espera(0.3 + i * 0.16); const o = faz((x) => { x.cor(0xffc93a, 0.25).tubo(0.12, 0.12, 0.034, 0, 0, -0.017, PI / 2, 0, 0, 32).cor(0xf2a81e, 0.3).tubo(0.094, 0.094, 0.006, 0, 0, 0.017, PI / 2, 0, 0, 32).cor(0xffdc6a, 0.25).aro(0.107, 0.013, 0, 0, 0.018).forma(estrela(), 0.018, 0, 0, 0.026, 0, 0, 0, 0.07, 0.006); }); l[i] = o; const col = i % 5, q = f.p[min(col, f.p.length - 1)].clone().add(v3(0, 0.125 * s + (dupla && i < 5 ? 0.27 * s : 0), dupla && i < 5 ? -0.06 : 0)); if (dupla && i >= 5) q.x = f.p[col].x; poe(o, c, s); som.fx('moedas', 0.2, 1.2 + i * 0.05); await k.pula(o, q, 0.5, 0.6, 6.283); o.rotation.set(0, 0, 0); }));
      await quantosSao('vv_q_moeda', l, true); k.diz('vv_moeda'); await Promise.all(l.map((o, i) => espera(i * 0.06).then(() => k.murcha(o))));
    },
    async botoes() {
      const cor = de(0, 3), nome = ['vermelho', 'amarelo', 'verde', 'azul'][cor], n = [de(1, 3), de(2, 4), de(3, 5)][k.idade()], outros = [2, 3, 4][k.idade()], f = k.faixa(); if (!f) return C.estrelas({} as Aqui);
      const cores = mistura([...Array.from({ length: n }, () => cor), ...Array.from({ length: outros }, () => (cor + de(1, 3)) % 4)]), t = cores.length, cols = Math.ceil(t / 2), certos: THREE.Object3D[] = [], todos: THREE.Object3D[] = [], s = (f.u * 0.125) / 0.24; som.fx('caixinha', 0.4);
      await Promise.all(cores.map(async (c, i) => { await espera(i * 0.13 + 0.01); const o = P.botao(CORES[c === 0 ? 0 : c === 1 ? 1 : c === 2 ? 2 : 3]), g = new THREE.Group(); o.rotation.x = 1.05; g.add(o); todos.push(g); if (c === cor) certos.push(g); const x = ((i % cols) - (cols - 1) / 2) * f.u * min(0.17, 0.8 / cols), z = f.z - 0.06, y = i < cols ? 0.32 * s : 0.1 * s; poe(g, v3(x, 2.4, z - (i < cols ? 0.08 : 0)), s); await leva(0.5, (q) => { g.position.y = 2.4 + (y - 2.4) * q * q; o.rotation.z = (1 - q) * 6; }); som.fx('toc', 0.25, 1.3 + (i % 4) * 0.1); await leva(0.25, (q) => { g.position.y = y + sin(q * PI) * 0.08; }); }));
      certos.sort((x, y) => x.position.x - y.position.x); await quantosSao(`vv_q_bt_${nome}`, certos, true); await Promise.all(todos.map((o, i) => espera(i * 0.05).then(() => k.murcha(o))));
    },
    async fita(a) {
      const f = k.faixa(), x = P.fita(), o = x.g; if (!f) return C.estrelas(a); const s = (f.u * 0.62) / 1.4, livre = f.fora[0]; poe(o, v3(livre ? f.a - 0.3 : 0, 0, f.z), livre ? s : 0.001); if (!livre) void k.nasce(o, s); k.diz('vv_fita'); som.fx('esteira', 0.12, 1.5);
      const x0 = o.position.x; await leva(1.7, (q, t) => { x.mexe(t); o.position.x = x0 * (1 - q); }); k.notas([523, 659, 784, 659, 523], 0.22); await leva(2.4, (_, t) => { x.mexe(1.7 + t); o.rotation.y = sin(t * 2.2) * 0.35; }); await leva(1.7, (q, t) => { x.mexe(4.1 + t); if (f.fora[1]) o.position.x = q * q * (f.b + 0.5); }); await k.murcha(o, 0.15);
    },
    async casca(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a);
      const l = -a.lado, u = f.u, xc = THREE.MathUtils.clamp(a.lado * u * 0.24, f.a + 0.2, f.b - 0.2), xl = THREE.MathUtils.clamp(l * u * 0.3, f.a + 0.25, f.b - 0.25), c = P.casca(), li = P.lixeira(); poe(li.g, v3(xl, 0, f.z - 0.05), 0.001); k.ocupa(li.g, 0.2);
      poe(c, v3(xc, 2.2, f.z), (u * 0.17) / 0.47); await leva(0.5, (q) => { c.position.y = 2.2 * (1 - q * q); c.rotation.y = q * 5; }); som.fx('mole1', 0.4, 1.2); await k.nasce(li.g, (u * 0.2) / 0.37); k.diz('vv_casca');
      let foi = false; k.quente(c, () => { foi = true; }); let t = 0; while (!foi && t < 9) { t += 0.5; await leva(0.5, (q) => { c.rotation.z = sin(q * PI * 2) * 0.08; }); } k.frio(c);
      void leva(0.3, (q) => { li.tampa.rotation.x = -1.5 * q; }); som.fx('vupt2', 0.3, 1.1); await k.pula(c, v3(xl, ((u * 0.2) / 0.37) * 0.36, f.z - 0.05), 0.75, 0.75, 6); tira(c); await leva(0.2, (q) => { li.tampa.rotation.x = -1.5 * (1 - q); }); som.fx('toc', 0.5, 0.9); k.brilha(k.onde(li.g, 0.4), 8, 1); if (foi) { k.ganhou(); k.diz('vv_casca2'); k.ela('comemora'); }
      await leva(0.9, (_, x) => { li.g.rotation.z = sin(x * 12) * 0.08 * (1 - x); }); await espera(0.5); await k.murcha(li.g);
    },
    async novelo(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a);
      const o = fazNovelo(), g = new THREE.Group(), e = -a.lado, s = (f.u * 0.13) / 0.44; const gato = await k.so(filhote('gatinho', 7)), ini = e < 0 ? f.a : f.b, fim = e < 0 ? f.b : f.a, dir = Math.sign(fim - ini); g.add(o); o.position.y = -0.2; const r = 0.2 * s;
      poe(g, v3(ini, r, f.z), s); k.ocupa(g, r); k.empresta(gato.raiz); gato.pose = 'pe'; poe(gato.raiz, v3(ini - dir * 0.2, 0, f.z), f.u * 0.2, (dir * PI) / 2); k.ocupa(gato.raiz, 0.2); k.diz('vv_novelo'); som.fx('../../bichos/miau', 0.35);
      let antes = 0; await leva(4.6, (_, t) => { const dt = t - antes; antes = t; const L = fim - ini, x = min(1, t / 4.2), pausa = sin(x * PI * 4) * 0.02, q = x + pausa; g.position.x = ini + L * min(1, q * 1.12); g.rotation.z = -(g.position.x - ini) / r; const xg = ini + L * min(1, max(0, (x - 0.13) * 1.15)); gato.raiz.position.x = xg; gato.atualizar(dt, 1.1); }); tira(g); tira(gato.raiz);
    },
    async bola() {
      const f = k.faixa(); if (!f) return; const o = faz((x) => fazBola(x, 0, 0, 0, 0.27)), g = new THREE.Group(), r = (f.u * 0.12), s = r / 0.27; g.add(o); poe(g, v3(0, 2.6, f.z), s); k.ocupa(g, r); let y = 2.6, vy = 0, vx = 0.2, n = 0, quica = 0, t = 0; k.diz('vv_bola');
      k.quente(g, () => { n++; vy = 3.6; vx = sorte(1.2); quica = 0; som.fx('plof', 0.4, 1.2); if (n <= 10) k.numero(n); if (n === 5 || n === 10) { k.ganhou(); k.ela('comemora'); } });
      while (t < 5 && quica < 7) { t += 0.25; const q0 = n; await leva(0.25, () => { const dt = 1 / 30; vy -= 6.5 * dt; y += vy * dt; const x = THREE.MathUtils.clamp(g.position.x + vx * dt, max(f.a, -f.u / 2) + r, min(f.b, f.u / 2) - r); if (x !== g.position.x + vx * dt) vx = -vx; if (y < r) { y = r; vy = abs(vy) * 0.72; quica++; som.fx('plof', min(0.4, vy * 0.12), 1); } g.position.set(x, y, f.z); o.rotation.z -= vx * dt / r; o.rotation.x += dt * 1.4; }); if (n !== q0) t = 0; }
      k.frio(g); await k.murcha(g);
    },
    async ostra(a) {
      const p = k.canto(a); if (!p) return; const o = P.ostra(), s = (medida(p) * 0.24) / 0.58; poe(o.g, p, 0.001); o.abre(0); som.fx('mato2', 0.4, 0.8); await k.nasce(o.g, s); let foi = false; k.quente(o.g, () => { foi = true; }); k.diz('vv_ostra'); let t = 0; while (!foi && t < 5) { t += 0.6; await leva(0.6, (q) => { o.abre(sin(q * PI) * 0.12); }); }
      som.fx('estrelas', 0.3); await leva(0.6, (q) => o.abre(q)); k.brilha(k.onde(o.g, 0.2 * s), 12, 1.1); k.notas([784, 988, 1175]); k.ganhou(); k.diz('vv_ostra2'); await espera(2.4); k.frio(o.g); await leva(0.3, (q) => o.abre(1 - q)); await k.murcha(o.g);
    },
    async caranguejo(a) {
      const f = k.faixa(); if (!f) return; const c = P.caranguejo(), s = (f.u * 0.24) / 0.71, l = -a.lado, ini = l < 0 ? f.a : f.b, fim = l < 0 ? f.b : f.a, p = a.solo ? k.canto(a) : null; k.ocupa(c.g, 0.25); som.fx('tique', 0.3, 1.4);
      if (p) { poe(c.g, p, 0.001); await k.nasce(c.g, s); } else { const fora = f.fora[l < 0 ? 0 : 1]; poe(c.g, v3(ini, 0, f.z), fora ? s : 0.001); if (!fora) await k.nasce(c.g, s); }
      k.quente(c.g, () => { som.cuic(); k.ama(k.onde(c.g, 0.4), 2); }); k.diz('vv_caranguejo'); const y = c.g.position.y, z0 = c.g.position.z, x0 = c.g.position.x, t1 = abs(fim - x0) / 0.75; if (!k.capi.ocupada) void espera(1.8).then(() => k.ela('danca'));
      await leva(t1, (q, t) => { c.anda(t); c.g.position.set(x0 + (fim - x0) * q, y + abs(sin(t * 8)) * 0.02, z0 + (f.z - z0) * min(1, q * 3)); }); k.frio(c.g); if (f.fora[l < 0 ? 1 : 0]) tira(c.g); else await k.murcha(c.g);
    },
    async caranguejoBalde(a) { som.fx('toc', 0.5, 1.2); k.brilha(a.q, 4, 0.8); await espera(0.2); await C.caranguejo({ ...a, solo: false }); },
    async estrelaDoMar(a) {
      const p = k.canto(a); if (!p) return; const s = (medida(p) * 0.2) / 0.31, o = P.estrelinha(0xf2965e), g = new THREE.Group(); g.add(o); o.position.y = 0.13; o.rotation.x = -0.25; poe(g, p, 0.001); som.fx('mato2', 0.4, 0.9); await k.nasce(g, s); k.diz('vv_estrelamar'); k.quente(g, () => { som.sino(um(N)); k.ama(k.onde(g, 0.3), 1); void pulinho(g); });
      await leva(3.6, (_, t) => { o.rotation.z = sin(t * 4.4) * 0.3; o.position.y = 0.13 + abs(sin(t * 4.4)) * 0.03; }); k.frio(g); await k.murcha(g);
    },
    async tenisAnda(a) {
      const f = k.faixa(); if (!f) return; const l = [0, 1].map(() => P.tenis(0x5aa9e0)), g = new THREE.Group(); l.forEach((o, i) => { o.position.x = (i ? 1 : -1) * 0.11; g.add(o); });
      await atravessa(g, (f.u * 0.24) / 0.39, 0.22, 0.75, -a.lado, (t) => { l.forEach((o, i) => { const q = sin(t * 8 + i * PI); o.position.set((i ? 1 : -1) * 0.11, max(0, q) * 0.09, cos(t * 8 + i * PI) * -0.1); o.rotation.x = -max(0, q) * 0.35; }); if (floor(t * 2.55) !== floor((t - 0.034) * 2.55)) som.fx(`pmad${(floor(t * 2.55) % 3) + 1}`, 0.3, 1.3); }, async () => { k.diz('vv_tenis'); await leva(1.8, (_, t) => l.forEach((o, i) => { o.position.set((i ? 1 : -1) * 0.11, abs(sin(t * 7 + i * 1.57)) * 0.08, 0); o.rotation.x = 0; })); });
    },
    /* ---------- em coisas do cenário ---------- */
    async biblia(a) {
      const c = k.perto(0.5, 0.56), l = P.livro(0x7a4f30, 'cruz'), s = (c.u * 0.42) / 0.72, s0 = a.b ? v3(a.q.x, a.b.max.y + 0.15, a.b.max.z + 0.1) : a.q; poe(l.g, s0, 0.001); void k.nasce(l.g, s); som.fx('papel', 0.4); await k.voa(l.g, [s0, v3(s0.x * 0.9, max(1.75, s0.y), (s0.z + c.p.z) / 2), v3(s0.x * 0.45, c.p.y + 0.5, c.p.z + 0.1), c.p], 1.5); l.g.rotation.set(-0.12, 0, 0);
      som.fx('pare1', 0.3); await leva(0.6, (q) => l.abre(q * q * (3 - 2 * q))); k.brilha(c.p, 10, 1.2); k.notas([659, 784, 1047], 0.14); k.diz('vv_biblia'); const v = VERSOS[Number(saco('vv_verso', VERSOS.map((_, x) => String(x))))]; k.verso(v[0], v[1], 6);
      await leva(6, (_, t) => { l.g.position.y = c.p.y + sin(t * 2) * 0.02; }); await leva(0.4, (q) => l.abre(1 - q)); await k.murcha(l.g);
    },
    async musica(a) {
      if (musica.i === 0) musica.l = um(MUSICAS);
      const c = k.ar(0.5, 0.28), n = musica.i === 0 ? 3 : 2; if (musica.i === 0) k.diz('vv_musica');
      for (let j = 0; j < n && musica.i < musica.l.length; j++) {
        const h = musica.l[musica.i++], i = N.indexOf(h), o = P.nota(CORES[(i < 0 ? musica.i : i) % 6], musica.i % 4 === 0), s = (c.u * 0.13) / 0.34, p0 = a.q.clone(), p1 = k.ar(0.18 + 0.64 * ((musica.i * 0.27) % 1), 0.24).p; som.sino(h); poe(o, p0, 0.001); void k.nasce(o, s, 0.2);
        void k.voa(o, [p0, p0.clone().lerp(p1, 0.5).add(v3(sorte(0.4), 0.2, 0.2)), p1, p1.clone().add(v3(sorte(0.3), 0.8, 0))], 2, (t) => { o.rotation.set(0, 0, sin(t * 5) * 0.25); }).then(() => k.murcha(o, 0.2)); await espera(0.32);
      }
      if (musica.i >= musica.l.length) { musica.i = 0; await espera(0.3); k.notas([784, 988, 1175, 1568], 0.1); k.ganhou(); k.diz('vv_musica2'); k.ela('danca'); for (let i = 0; i < 5; i++) { k.ama(k.ar(0.2 + i * 0.15, 0.3).p, 1); k.brilha(k.ar(0.2 + i * 0.15, 0.26).p, 4, 1); } }
    },
    async lousa() {
      const id = k.idade(), q = P.quadro(2.62, 1.24, (c, w, h) => { c.fillStyle = '#1f5b44'; c.fillRect(0, 0, w, h); desenha(c, w, h); }); let desenha: (c: CanvasRenderingContext2D, w: number, h: number) => void = () => 0;
      const tipo = id === 0 ? um(['forma', 'letra'] as const) : id === 1 ? um(['letra', 'letra', 'conta'] as const) : um(['conta', 'conta', 'letra'] as const); let fala = '', ops: { t: string; nome: string }[] = [], certa = 0;
      if (tipo === 'forma') { const f = um(FORMAS), l = mistura([f, ...mistura(FORMAS.filter((x) => x !== f)).slice(0, 2)]); desenha = (c, w, h) => giz(c, um(GIZ.slice(0, 1)), w * 0.4, h / 2, h * 0.86, () => desenhaForma(c, f)); fala = 'vv_q_forma'; ops = l.map((x) => ({ t: svgForma(x), nome: NOME_FORMA[x] })); certa = l.indexOf(f); }
      else if (tipo === 'letra') { const p = um(Object.keys(PALAVRAS)), l0 = p[0], l = mistura([l0, ...mistura([...'BSCFPLÁNEGMTRAO'].filter((x) => x !== l0 && !(l0 === 'Á' && x === 'A'))).slice(0, 2)]), cor = um(GIZ.slice(1)); desenha = (c, w, h) => { giz(c, cor, h * 0.36, h * 0.5, h * 0.6, () => PALAVRAS[p](c)); const x0 = w * 0.32, L = w * 0.7 - x0, e = min(L / p.length, h * 0.36); [...p].forEach((ch, i) => escreve(c, i ? ch : '_', x0 + e * (i + 0.5), h * 0.52, e * 1.25, i ? GIZ[0] : GIZ[1])); }; fala = 'vv_q_letra'; ops = l.map((x) => ({ t: x, nome: `Letra ${x}` })); certa = l.indexOf(l0); }
      else { const soma = Math.random() < 0.6, x = id === 1 ? de(1, 5) : de(4, 12), y = id === 1 ? de(1, soma ? 4 : x) : de(2, soma ? 8 : x - 1), r = soma ? x + y : x - y, s = new Set([r]); while (s.size < 3) { const z = r + de(-3, 3); if (z >= 0) s.add(z); } const l = [...s].sort((i, j) => i - j); desenha = (c, w, h) => escreve(c, `${x} ${soma ? '+' : '−'} ${y} = ?`, w * 0.37, h * 0.53, h * 0.42, GIZ[0]); fala = 'vv_q_conta'; ops = l.map((z) => ({ t: String(z), nome: String(z) })); certa = l.indexOf(r); }
      q.refaz(0); poe(q.g, v3(0, 2.5, -2.535)); som.fx('giz', 0.5); void espera(0.7).then(() => som.fx('giz', 0.45, 1.1)); let ult = 0; await leva(1.5, (x) => { if (x - ult > 0.07 || x >= 1) { ult = x; q.refaz(x); } });
      await k.pergunta(fala, ops, certa, async () => { await espera(0.4); }, false); await espera(0.8); som.fx('pano1', 0.4); await leva(0.4, (x) => { (q.g.material as THREE.MeshBasicMaterial).opacity = 1 - x; }); (q.g.userData.solta as () => void)(); tira(q.g);
    },
    async traca(a) {
      const c = k.perto(a.lado < 0 ? 0.29 : 0.71, 0.35), l = P.livro(um([0x4684c8, 0xe8604c, 0x6fb84a])), s = (c.u * 0.32) / 0.72, s0 = a.b ? v3(a.q.x, a.b.max.y + 0.2, a.b.max.z + 0.1) : a.q, t = P.minhoca(true); poe(l.g, s0, 0.001); void k.nasce(l.g, s); som.fx('papel', 0.4); await k.voa(l.g, [s0, s0.clone().lerp(c.p, 0.5).add(v3(0, 0.2, 0.15)), c.p], 1); l.g.rotation.set(0, 0, 0); som.fx('pare1', 0.3); await leva(0.5, (q) => l.abre(q));
      const g = new THREE.Group(); g.add(t); g.position.set(0, 0.24, 0.03); g.scale.setScalar(0.001); l.g.add(g); som.fx('pop1', 0.4, 1.3); await leva(0.3, (q) => g.scale.set(0.8, 0.8 * q + 0.001, 0.8)); k.diz('vv_traca'); k.quente(l.g, () => { som.cuic(); k.ama(k.onde(l.g, 0.5), 2); });
      await leva(3, (_, x) => { g.rotation.z = sin(x * 3) * 0.14; g.rotation.y = sin(x * 1.7) * 0.4; }); k.frio(l.g); await leva(0.25, (q) => { g.scale.y = 0.8 * (1 - q) + 0.001; }); g.visible = false; await leva(0.3, (q) => l.abre(1 - q)); await k.murcha(l.g);
    },
    async maca(a) {
      const f = k.faixa(), s0 = a.b ? v3(a.q.x, a.b.max.y + 0.05, a.b.max.z + 0.1) : a.q; if (!f) return C.estrelas(a);
      const o = P.maca(), g = new THREE.Group(), s = (f.u * 0.19) / 0.4, x = THREE.MathUtils.clamp(a.lado * f.u * 0.26, f.a + 0.2, f.b - 0.2), m = P.minhoca(); g.add(o); poe(g, s0, 0.001); void k.nasce(g, s, 0.2); som.fx('pop2', 0.4); await k.pula(g, v3(x, 0, f.z), 0.9, 0.85, 6.283); g.rotation.set(0, 0, 0); som.fx('toc', 0.4, 0.8); k.ocupa(g, 0.18);
      const h = new THREE.Group(); h.add(m); h.position.set(0, 0.19, 0.17); h.rotation.x = 0.75; h.scale.setScalar(0.001); g.add(h); await espera(0.25); som.fx('pop1', 0.4, 1.4); await leva(0.3, (q) => h.scale.set(0.62, 0.62 * q + 0.001, 0.62)); k.diz('vv_maca'); k.quente(g, () => { som.cuic(); k.ama(k.onde(g, 0.4), 2); });
      await leva(2.8, (_, t) => { h.rotation.z = sin(t * 4) * 0.22; }); k.frio(g); await leva(0.2, (q) => { h.scale.y = 0.62 * (1 - q) + 0.001; }); h.visible = false; await k.murcha(g);
    },
    async globo(a) {
      const o = k.acha(new THREE.Box3(v3(1.1, 0.8, -2.3), v3(1.95, 1.7, -1.4))); k.diz('vv_globo'); som.fx('vupt', 0.2, 0.9);
      if (o) { const volta = k.guarda(o), y = o.rotation.y, c = k.onde(o, 0.35); void espera(0.4).then(() => k.brilha(c, 8, 1)); await leva(2.6, (q) => { o.rotation.y = y + (1 - (1 - q) ** 3) * PI * 6; }); volta(); } else k.brilha(a.q, 8, 1);
    },
    async dancaUrso(a) {
      const o = a.b && k.acha(a.b); k.diz('vv_urso'); k.notas([523, 659, 784, 659, 523, 784, 1047], 0.3); k.ela('danca');
      if (o) { const volta = k.guarda(o), y = o.position.y, r = o.rotation.y; k.ama(k.onde(o, 0.6), 2); await leva(2.8, (q, t) => { o.position.y = y + abs(sin(t * 7)) * 0.13 * (1 - q * q); o.rotation.y = r + sin(t * 3.5) * 0.7 * (1 - q * q); o.rotation.z = sin(t * 7) * 0.1 * (1 - q * q); }); volta(); }
    },
    async carrinho(a) {
      const o = a.b && k.acha(a.b), g = await k.so(filhote('gatinho', 8)); if (!o) return C.balao(a);
      const volta = k.guarda(o), c = new THREE.Box3().setFromObject(o).getCenter(v3()), z0 = o.position.z, alto = k.altura(c.x, c.z, 1.2); k.empresta(g.raiz); g.pose = 'pe'; poe(g.raiz, v3(c.x, alto, c.z), 0.001, 0.2); som.fx('pop2', 0.4); let antes = 0; const vivo = (t: number): void => { g.atualizar(max(0, t - antes)); antes = t; };
      await leva(0.35, (q, t) => { vivo(t); g.raiz.scale.setScalar(0.001 + 0.5 * q); g.raiz.position.y = alto + sin(q * PI) * 0.25; }); som.fx('../../bichos/miau', 0.4); k.diz('vv_carrinho'); som.fx('carrinho', 0.4); antes = 0; k.quente(g.raiz, () => { som.fx('../../bichos/ronrom', 0.4); g.agir('pula'); k.ama(k.onde(g.raiz, 0.5), 2); });
      await leva(3.4, (q, t) => { vivo(t); const d = sin(q * PI) ** 1.4; o.position.z = z0 + d * 0.55; g.raiz.position.set(c.x, alto, c.z + d * 0.55); }); volta(); antes = 0; await leva(0.9, (_, t) => vivo(t)); k.frio(g.raiz); som.fx('pop1', 0.4); await leva(0.25, (q) => g.raiz.scale.setScalar(0.5 * (1 - q) + 0.001)); tira(g.raiz);
    },
    async espelho(a) {
      const c = a.b!.getCenter(v3()).setZ(a.b!.max.z + 0.05), l = Array.from({ length: 8 }, (_, i) => P.coracaozao(i % 2 ? 0xf0506e : 0xf7a8c0)); k.diz('vv_espelho'); k.ela('gira'); k.notas([1047, 1319, 1568], 0.12);
      await Promise.all(l.map(async (o, i) => { const r = PI * (0.08 + (0.84 * i) / 7), p = v3(c.x + cos(r) * 0.82, 1.75 + sin(r) * 1.05, c.z + 0.12); await espera(i * 0.09 + 0.01); poe(o, p, 0.001); k.brilha(p, 2, 0.5); await k.nasce(o, 0.62, 0.25); await leva(2.2, (_, t) => { o.position.y = p.y + sin(t * 3 + i) * 0.03; o.rotation.z = sin(t * 2.4 + i) * 0.16; }); await k.murcha(o); }));
    },
    async desliza(a) {
      const o = a.b && k.acha(a.b); if (!o) return C.borboletas(a); const n = 3; k.diz('vv_desliza');
      const curva = new THREE.CatmullRomCurve3(CALHA.map(([z, y]) => new THREE.Vector3(0, y, z))), g = k.grupo(); o.updateWorldMatrix(true, false);
      await Promise.all(Array.from({ length: n }, async (_, i) => { await espera(i * 0.75 + 0.01); const p = pintinho(), pos = (q: number): THREE.Vector3 => g.worldToLocal(o.localToWorld(curva.getPointAt(q))); poe(p, pos(0), 0.001, o.rotation.y); void k.nasce(p, 1.9, 0.2); som.fx('../../bichos/piu', 0.35, 1 + i * 0.1); som.fx('desce', 0.18, 1.3, 0.2); await leva(1.5, (q) => { const w = q * q; p.position.copy(pos(w)).y += 0.05; }); const fim = p.position.clone(); await k.pula(p, fim.clone().setY(0).add(v3(0, 0, 0.45)), 0.35, 0.45); k.ama(k.onde(p, 0.3), 1); for (let j = 0; j < 3; j++) await k.pula(p, p.position.clone().add(v3((i - 1) * 0.22, 0, 0.16)), 0.16, 0.3); await espera(0.4); await k.murcha(p); }));
    },
    async ratoCorre(a) {
      const f = k.faixa(); if (!f) return C.estrelas(a); const g = new THREE.Group(), r = novoRato(), roda = faz((o) => { o.cor(0x8d96a0, 0.35).aro(0.62, 0.035, 0, 0.64, 0.16, 0, 0, 0, PI * 2, 40).aro(0.62, 0.035, 0, 0.64, -0.16, 0, 0, 0, PI * 2, 40); for (let i = 0; i < 18; i++) { const q = (i / 18) * PI * 2; o.cor(CORES[i % 6], 0.5).barra([cos(q) * 0.62, 0.64 + sin(q) * 0.62, -0.16], [cos(q) * 0.62, 0.64 + sin(q) * 0.62, 0.16], 0.022, 0.022, 8); } }), pe = faz((o) => { o.cor(0xe5453c, 0.45); for (const x of [-0.4, 0.4]) o.barra([0, 0.64, -0.24], [x, 0.03, -0.24], 0.032, 0.032, 10).barra([x, 0.03, -0.26], [x, 0.03, 0.2], 0.03, 0.03, 10); o.barra([0, 0.64, -0.28], [0, 0.64, -0.13], 0.055, 0.055, 14); }), eixo = new THREE.Group();
      roda.position.y = -0.64; eixo.position.y = 0.64; eixo.add(roda); r.g.scale.setScalar(0.62); r.g.position.y = 0.05; r.g.rotation.y = PI / 2; g.add(eixo, pe, r.g); const s = (f.u * 0.34) / 1.3; poe(g, v3(THREE.MathUtils.clamp(a.lado * f.u * 0.26, f.a + 0.4, f.b - 0.4), 0, f.z - 0.12), 0.001, -a.lado * 0.35); k.ocupa(g, 0.35); await k.nasce(g, s); k.diz('vv_esteira'); som.fx('esteira', 0.25, 1.2);
      let v = 1, x = 0; k.quente(g, () => { v = min(2.2, v + 0.4); som.cuic(); k.ama(k.onde(g, 1.2 * s), 1); }); await leva(4.6, (_, t) => { x += v / 30; v = max(1, v - 0.01); mexeRato(r, x, 1); eixo.rotation.z = -x * 3.4; if (Math.random() < 0.05) k.respinga(k.onde(g, 1 * s), 1, 0.5); void t; }); k.frio(g); mexeRato(r, 0, 0, 1); await espera(0.5); await k.murcha(g);
    },
    async sineta(a) { k.diz('vv_sineta'); for (let i = 0; i < 2; i++) { som.fx('sineta', 0.45, 1.5); som.fx('sineta', 0.4, 1.5, 0.16); k.brilha(v3(a.q.x, a.b ? a.b.max.y : a.q.y, (a.b?.max.z ?? a.q.z) - 0.4), 6, 1); await espera(0.7); } k.ela('acena'); await espera(1); },
    async sol(a) {
      const p = v3(0, 1.75, -1.95), o = poe(faz((x) => { x.halo(0, 0, -0.02, 0xffdf7e, 1.5, 0, 0.8); for (let i = 0; i < 12; i++) { const r = i * 0.5236; x.cor(0xffc93c, 0.5, 'liso', 0.5).em(cos(r) * 0.72, sin(r) * 0.72, 0, (w) => w.bola(0.06, 0, 0, 0, i % 2 ? 1.5 : 2.2, 0.7, 0.4, 0, 0, r, 10)); } }), p, 0.001); void a; k.diz('vv_sol'); k.notas([523, 659, 784, 1047], 0.16); await k.nasce(o, 1, 0.5); await leva(2.8, (_, t) => { o.rotation.z = t * 0.5; o.scale.setScalar(1 + sin(t * 3) * 0.06); }); await k.murcha(o, 0.4);
    },
    async golfinho(a) {
      const o = P.golfinho(), l = -a.lado, z = -8, u = medida(v3(0, 0, z)), s = (u * 0.34) / 2.46; k.diz('vv_golfinho'); poe(o, v3(l * u * 0.62, -1.6 * s, z), s); let x = l * u * 0.5;
      for (let i = 0; i < 3; i++) { const x0 = x, x1 = x - l * u * 0.34; k.respinga(v3(x0, 0.1, z), 10, 2); som.fx('agua2', 0.35, 1 + i * 0.05); await leva(1.15, (q) => { const y = sin(q * PI); o.position.set(x0 + (x1 - x0) * q, -1.2 * s + y * 4.1 * s, z); o.rotation.set(0, l < 0 ? 0 : PI, cos(q * PI) * 0.85); o.visible = o.position.y > -1.1 * s; }); k.respinga(v3(x1, 0.1, z), 12, 2.2); som.fx('agua1', 0.3); x = x1; await espera(0.18); } tira(o); k.ela('palmas');
    },
    async peixes(a) {
      const z = -5.6, u = medida(v3(0, 0, z)), n = 5; k.diz('vv_peixes');
      await Promise.all(Array.from({ length: n }, async (_, i) => { await espera(i * 0.28 + 0.01); const o = faz((x) => { x.cor(CORES[i], 0.4).bola(0.2, 0, 0, 0, 1.35, 0.85, 0.5, 0, 0, 0, 18).bola(0.1, -0.3, 0.05, 0, 1, 0.9, 0.3, 0, 0, 0.6, 12).bola(0.1, -0.3, -0.05, 0, 1, 0.9, 0.3, 0, 0, -0.6, 12).cor(0xffffff, 0.3).bola(0.05, 0.15, 0.04, 0.085, 1, 1, 0.5, 0, 0, 0, 10).cor(0x2a1a14, 0.2).bola(0.026, 0.16, 0.04, 0.108, 1, 1, 0.5, 0, 0, 0, 8); }), x = (i - 2) * u * 0.18 + sorte(0.2), s = (u * 0.13) / 0.6; poe(o, v3(x, -0.3, z), s); som.fx('agua3', 0.25, 1.2 + i * 0.08); k.respinga(v3(x, 0.05, z), 5, 1.2); await leva(0.95, (q) => { o.position.set(x + q * 0.5, -0.3 + sin(q * PI) * 1.05, z); o.rotation.z = cos(q * PI) * 1; }); k.respinga(v3(x + 0.5, 0.05, z), 5, 1.2); tira(o); })); void a;
    },
    async sombra(a) {
      const f = fila(1), o = faz((x) => fazCoco(x)), p = f.p[0].clone().setX(THREE.MathUtils.clamp(a.lado * f.u * 0.24, -f.u * 0.3, f.u * 0.3)); const s = (f.u * 0.2) / 0.42; poe(o, p, 0.001); som.fx('toc', 0.4, 0.7); await k.nasce(o, s); k.diz('vv_sombra'); let foi = false; k.quente(o, () => { foi = true; }); let t = 0; while (!foi && t < 3) { t += 0.5; await leva(0.5, (q) => { o.rotation.z = sin(q * PI * 2) * 0.07; }); } som.fx('suco', 0.4); k.respinga(k.onde(o, 0.4), 5, 0.7); k.ama(k.onde(o, 0.4), 2); await espera(1.4); k.frio(o); await k.murcha(o);
    },
    async regua(a) {
      const x = a.b!.getCenter(v3()).x, o = P.estrelinha(0xffcf3a), z = a.b!.max.z + 0.16, y1 = 3.1, y0 = 0.9; poe(o, v3(x, y0, z), 0.001); await k.nasce(o, 1.1); k.diz('vv_regua'); for (let i = 0; i < 6; i++) { som.sino(N[i]); const a0 = o.position.y, b0 = y0 + ((y1 - y0) * (i + 1)) / 6; k.brilha(k.onde(o), 3, 0.5); await leva(0.42, (q) => { o.position.y = a0 + (b0 - a0) * q + sin(q * PI) * 0.06; o.rotation.y = q * PI * 2; }); } k.notas([1047, 1319, 1568]); k.ela('comemora'); await espera(1); await k.murcha(o);
    },
    async formas() {
      const nomes = mistura(['circulo', 'quadrado', 'triangulo'] as const), certa = um(nomes), f = fila(3, 0.56), l = nomes.map((x) => P.forma(x)), s = (f.u * 0.19) / 0.44; l.forEach((o, i) => { poe(o, f.p[i].clone().add(v3(0, 0.2 * s, 0)), 0.001); void espera(i * 0.13 + 0.01).then(() => { som.fx('pop2', 0.35, 1 + i * 0.1); return k.nasce(o, s); }); });
      let achou = false; await espera(0.6); k.diz(`vv_f_${certa}`); l.forEach((o, i) => k.quente(o, () => { if (achou) return; if (nomes[i] === certa) { achou = true; som.festa(); k.ama(k.onde(o, 0.2), 4); k.ganhou(); k.diz('certo1'); void leva(0.7, (q) => { o.position.y = f.p[i].y + 0.2 * s + sin(q * PI) * 0.3; o.rotation.y = q * PI * 2; }); } else { som.fx('mole1', 0.35, 0.9); void leva(0.5, (q, t) => { o.rotation.z = sin(t * 24) * 0.14 * (1 - q); }); } }));
      let t = 0; while (!achou && t < 12) { t += 0.3; const w = nomes.indexOf(certa); await leva(0.3, () => { if (t > 6) l[w].scale.setScalar(s * (1 + sin(t * 9) * 0.05)); }); } await espera(1.1); l.forEach(k.frio); await Promise.all(l.map((o) => k.murcha(o)));
    },
    async coragem(a) {
      const s0 = a.b ? v3(a.q.x, a.b.max.y - 0.2, a.b.max.z + 0.1) : a.q, alvo = k.onde(k.capi.raiz, 0).add(v3(0, 1.15, 0.75)); k.diz('vv_coragem');
      for (let i = 0; i < 3; i++) { const o = i % 2 ? P.pirulito(CORES[5]) : P.estrelinha(); poe(o, s0, 0.001); void k.nasce(o, 0.9, 0.2); som.sino(N[i * 2]); await k.pula(o, alvo, 0.6, 0.8, 6.283); som.brilho(); k.ama(alvo, 2); await k.murcha(o, 0.15); } k.ela('comemora');
    },
    async remedio() {
      const f = fila(1), o = faz((x) => { x.cor(0xc97a3a, 0.25).tubo(0.13, 0.13, 0.3, 0, 0, 0, 0, 0, 0, 28).tubo(0.07, 0.12, 0.05, 0, 0.3, 0, 0, 0, 0, 24).cor(0xffffff, 0.6).tubo(0.085, 0.085, 0.08, 0, 0.35, 0, 0, 0, 0, 24).cor(0xfff8e8, 0.8).tubo(0.133, 0.133, 0.17, 0, 0.06, 0, 0, 0, 0, 28).cor(0xe5453c, 0.5).cubo(0.025, 0.075, 0.012, 0.075, 0.105, 0.112, 0, 0.6).cubo(0.075, 0.025, 0.012, 0.075, 0.13, 0.112, 0, 0.6); for (const l of [-1, 1]) x.cor(0x2a1a14, 0.2).bola(0.02, 0.042 * l - 0.02, 0.17, 0.132, 1, 1.15, 0.5, 0, 0, 0, 10); x.cor(0x2a1a14, 0.5).fio([[-0.05, 0.12, 0.13], [-0.02, 0.11, 0.136], [0.01, 0.12, 0.134]], 0.006, 8); }), s = (f.u * 0.19) / 0.27; poe(o, f.p[0], 0.001); som.fx('pop1', 0.4, 0.8); await k.nasce(o, s); k.diz('vv_remedio');
      for (let i = 0; i < 2; i++) { som.fx('mole1', 0.35, 1.1); await leva(0.9, (q, t) => { o.rotation.y = sin(t * 14) * 0.5 * (1 - q); }); await espera(0.7); } await leva(0.5, (q) => { o.rotation.x = sin(q * PI) * 0.3; }); await k.murcha(o);
    },
    async ursoDodoi(a) {
      const u = a.b && k.acha(a.b), c = a.b!.getCenter(v3()), p = v3(c.x + 0.02, (u ? new THREE.Box3().setFromObject(u).max.y : 1.3) - 0.13, a.b!.max.z - 0.02), o = faz((x) => { for (const r of [0.7, -0.7]) x.cor(0xf6c9a2, 0.8, 'pano').em(0, 0, r * 0.01, (w) => w.cubo(0.24, 0.07, 0.012, 0, -0.035, 0, 0, 0, 0, 0.03), 0, 1, 0, r); x.cor(0xf0506e, 0.6).bola(0.022, 0, 0, 0.018, 1, 1, 0.5, 0, 0, 0, 10); }); poe(o, p, 0.001); som.fx('papel', 0.4); await k.nasce(o, 1, 0.3); k.diz('vv_curativo'); k.ama(p, 4); k.ela('abraca'); await espera(2.6); await k.murcha(o);
    },
  };
  return C;
}
export type Cenas = ReturnType<typeof cenas>;
