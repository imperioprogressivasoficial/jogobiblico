/** "Faz comigo": ela faz aqui dentro o que a criança faz do lado de fora. O anel conta o tempo, ela conta as vezes, ou espera a criança voltar. */
import * as THREE from 'three';
import { copo } from '../bebida';
import type { Briga } from '../brigas/lista';
import { faz as daBriga } from '../brigas/coisas';
import { Cena } from '../brigas/cena';
import type { Pose } from '../capivara';
import { Obra } from '../festas/obra';
import { coisa } from '../missoes/coisas';
import { balao } from '../niver/pecas';
import { sorte, v3, type Ator, type Palco, type Voz } from '../palco';
import type { Ideia } from './dados';

const { sin, cos, max, min, abs, PI, floor } = Math, dois = [1, -1] as const;
const macio = (k: number) => { const q = min(1, max(0, k)); return q * q * (3 - 2 * q); };
/** Sobe e desce uma vez, de 0 a 1 e de volta. */
const onda = (k: number) => macio(k < 0.5 ? k * 2 : 2 - k * 2);
/** O que cada ideia tem de seu: a preparação, a pose, o que acontece a cada quadro e a cada vez. */
interface Jeito {
  antes?(j: Junto): Promise<void> | void; pose?(w: Pose, t: number, j: Junto): void; quadro?(j: Junto, dt: number, t: number): void;
  /** Segundos de cada vez e o que acontece quando ela começa. */ dura?: number; vez?(j: Junto, i: number): void; fim?(j: Junto): void;
  /** Com um amigo do lado: a câmera abre. */ largo?: number; /** Altura para onde a câmera olha. */ alto?: number; inclina?: number;
}
const segura = (w: Pose, q = 1) => { w.cala(q); for (const s of dois) { w.braco(s, -0.45 * q, 0.8 * q, 1.02 * q); w.mao(s, 0, 0.8 * q); } };
/** Uma patinha de cada lado da coisa, do peito (0) até a boca (1). */
const naBoca = (w: Pose, k: number) => { w.cala(1); for (const s of dois) { w.braco(s, -0.21 + 0.48 * k, 0.66 - 0.28 * k, 1.52); w.mao(s, 0.1, 0.37); } };
/** Mãozinhas postas. */
export const postas = (w: Pose, q = 1) => { w.cala(q); for (const s of dois) { w.braco(s, 0.03 * q, 0.38 * q, 1.8 * q); w.mao(s, 0.1 * q, 0.37 * q); } };
const FOLHAS: [number, number][] = [[0.2, 0.75], [0.62, 0.95], [0.95, 0.6], [0.42, 1.2], [0.85, 1.15], [1.05, 0.95]];
const BRINQUEDOS: [string, number, number, number][] = [['bola', -0.85, 0.8, 0.46], ['urso', -0.35, 1.05, 0.52], ['carrinho', -0.8, 0.25, 0.5]];

const JEITOS: Record<string, Jeito> = {
  agua: {
    antes: (j) => { const c = j.poe('copo', copo('agua')); c.scale.setScalar(0.92); },
    pose: (w, t) => { const k = gole(t); naBoca(w, k); w.gira('cabeca', -0.14 * k, 0, 0); },
    quadro: (j, _dt, t) => {
      const k = gole(t), o = j.tem.copo, liq = o.userData.liquido as THREE.Mesh, bebeu = min(1, (floor(t / 3.4) + macio(((t % 3.4) - 0.9) / 1.4)) / 4);
      j.naMao(o, -0.16 - 0.02 * k, 0.09 + 0.1 * k); o.rotation.set(-0.05 - k * 0.72, 0, 0); liq.scale.y = max(0.03, 1 - bebeu); liq.visible = bebeu < 0.99;
      if (j.cada('gole', 3.4, 1.25)) j.som.fx('gloc', 0.4, 1 + sorte(0.1)); if (j.cada('ah', 3.4, 2.6) && t > 6) j.p.brilhos(j.cabeca(), 2);
    },
  },
  estica: { quadro: (j) => { if (j.cada('a', 3.05, 0.05)) { j.p.faz('espreguica', 'capi'); j.som.fx('swish', 0.16, 0.8); } }, alto: 0.98, largo: 2.6 },
  pula: { dura: 1.15, vez: (j) => { j.capi.c.pular(); j.som.fx('mole1', 0.3, 1.3); }, alto: 0.95, largo: 2.5 },
  umpe: {
    pose: (w, t) => { const k = macio(t / 0.7), b = sin(t * 1.9) * 0.06 + sin(t * 3.7) * 0.03; w.cala(k); w.move('passoEy', 0.3 * k); w.move('passoEz', 0.32 * k); w.gira('peE', 0.2 * k, 0, 0); w.gira('corpo', -0.05 * k, 0, (0.12 + b * 0.8) * k); w.move('qx', -0.12 * k); for (const l of dois) { w.braco(l, (1.15 + l * b * 4) * k, 0.12 * k); w.mao(l, 0.35 * k, 0); } w.gira('cabeca', 0, 0, -b * 1.6 * k); }, largo: 2.7,
  },
  pontas: { dura: 1.9, pose: (w, t) => { const k = onda((t % 1.9) / 1.9); w.cala(1); w.gira('peito', 0.62 * k - 0.05, 0, 0); w.gira('corpo', 0.2 * k, 0, 0); w.gira('cabeca', -0.16 * k, 0, 0); w.move('qy', -0.07 * k); for (const l of dois) { w.braco(l, 2.3 * (1 - k) - 0.25 * k, 0.75 * k, 0.12 * k); w.mao(l, 0.25 * (1 - k), 0.1); } }, vez: (j) => { j.som.fx('swish', 0.14, 0.9); }, largo: 2.6, alto: 0.95 },
  roda: { dura: 1.25, pose: (w, t) => { const a = (t / 1.25) * PI * 2; w.cala(1); for (const l of dois) { w.braco(l, 0.85 + 1.15 * sin(a - PI / 2), 0.55 * cos(a - PI / 2), 0.1, true); w.mao(l, 0.2, 0); } w.move('qy', abs(sin(a / 2)) * 0.03); }, vez: (j) => { j.som.fx('vupt2', 0.13, 0.85); }, largo: 2.6, alto: 0.95 },
  danca: { quadro: (j, _dt, t) => { if (j.cada('a', 4.62, 0.02)) j.p.faz('danca', 'capi'); if (j.cada('b', 0.766, 0.38)) j.som.fx(floor(t / 0.766) % 2 ? 'maraca' : 'palma2', 0.13); if (j.cada('c', 1.6, 0.6)) j.p.coracoes(j.capi, 1); }, largo: 2.5 },
  marcha: { quadro: (j) => { j.capi.anda = 1; if (j.cada('a', 0.5, 0.1)) j.som.fx('pmad1', 0.12, 1.1); }, pose: (w, t) => { w.move('estica', 0.02 * sin(t * 12)); }, fim: (j) => { j.capi.anda = 0; } },
  estatua: { quadro: (j, _dt, t) => { if (t < 1.4 && j.cada('a', 99, 0.02)) j.p.faz('danca', 'capi'); if (j.cada('b', 99, 1.5)) { j.som.fx('caixinha', 0.25); j.p.brilhos(j.cabeca(), 8); } j.capi.olha = t > 1.5 ? j.frente : null; }, pose: (w, t) => { const k = macio((t - 1.1) / 0.35); if (k <= 0) return; w.cala(k); w.braco(1, 2.2 * k, 0.25 * k); w.mao(1, 0.4 * k, 0.1); w.braco(-1, 0.55 * k, 0.75 * k, 0.6 * k); w.mao(-1, 0.6 * k, 0.4 * k); w.gira('cabeca', 0, 0, 0.2 * k); w.move('passoDy', 0.13 * k); w.gira('peD', 0.35 * k, 0, 0); }, largo: 2.6 },
  palmas: {
    dura: 0.95, vez: (j) => { j.som.fx(`palma${1 + floor(Math.random() * 3)}`, 0.34, 1 + sorte(0.08)); j.p.brilhos(j.maos(), 2); },
    pose: (w, t) => { const b = abs(sin((t / 0.95) * PI)); w.cala(1); for (const l of dois) { w.braco(l, 0.03 + 0.2 * b, 0.4 + 0.15 * b, 1.8 - 1.15 * b, true); w.mao(l, 0.1, 0.37 + 0.35 * b, true); } w.gira('cabeca', 0.08 - b * 0.1, 0, sin((t / 0.95) * PI) * 0.1); w.move('qy', b * 0.03); },
  },
  respira: {
    dura: 6.6, vez: (j) => { j.som.fx('inspira', 0.4); },
    quadro: (j, _dt, t) => { const k = ar(t); j.capi.c.respiro = k; const o = j.tem.bola; o.scale.setScalar(0.12 + k * 0.17 + sin(t * 3) * 0.004); if (j.cada('b', 6.6, 3.3)) j.som.fx('expira', 0.4); j.p.dica(t % 6.6 < 3.1 ? 'Puxa o ar...' : 'Solta devagar...'); },
    pose: (w, t) => { const k = ar(t); w.cala(1); for (const l of dois) { w.braco(l, 0.2 + 0.35 * k, 0.5 - 0.3 * k, 0.5 * (1 - k)); w.mao(l, 0.3 * k, 0.1); } w.gira('cabeca', -0.12 * k + 0.05, 0, 0); },
    antes: (j) => { const o = j.poe('bola', new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({ color: 0x8fd0f5, roughness: 0.12, transparent: true, opacity: 0.6, emissive: 0x5fb4e8, emissiveIntensity: 0.25 }))); o.position.set(0.98, 1.3, 0.1); o.scale.setScalar(0.12); }, largo: 2.9,
    fim: (j) => { j.capi.c.respiro = 0; j.p.dica(''); },
  },
  olhos: {
    antes: (j) => { [0xf26d5b, 0x4f9fdc].forEach((c, i) => { const o = j.poe(`b${i}`, balao(c)); o.scale.setScalar(2.4); }); },
    quadro: (j, _dt, t) => { [0, 1].forEach((i) => j.tem[`b${i}`].position.set(-3.6 + i * 2.6 + t * 0.32, 2.3 + i * 0.9 + sin(t * 0.8 + i * 2) * 0.12 + t * 0.03, -9 - i * 2)); j.capi.giro = -0.5 + t * 0.07; },
    pose: (w, t) => { const k = macio(t / 0.6); w.cala(k); w.braco(1, 1.23 * k, 0.05 * k, 1.36 * k); w.mao(1, 0.4 * k, 0); w.braco(-1, 0.15 * k, -0.1 * k, 0.2 * k); w.gira('cabeca', -0.12 * k, sin(t * 0.55) * 0.12, 0); }, alto: 1.15, largo: 2.7,
  },
  silencio: {
    antes: (j) => { j.calei = true; j.som.pausaMusica(true); }, fim: (j) => { j.calei = false; j.som.pausaMusica(false); },
    quadro: (j, _dt, t) => { if (j.cada('p', 4.2, 1.6)) j.som.fx(['passaro1', 'folha1', 'passaro3'][floor(t / 4.2) % 3], 0.3); },
    pose: (w, t) => { const k = macio(t / 0.6); w.cala(k); w.braco(1, 1.23 * k, 0.75 * k, 0.92 * k); w.mao(1, -0.3 * k, 0.55 * k); w.braco(-1, 0.12 * k, 0.1 * k, 0.2 * k); w.gira('cabeca', 0.02, -0.16 * k + sin(t * 0.7) * 0.05, -0.22 * k); w.gira('peito', 0, 0, -0.06 * k); },
  },
  ora: { pose: (w, t) => { const k = macio(t / 0.5); w.cala(k); for (const l of dois) { w.braco(l, -0.21 * k, 0.12 * k, 1.8 * k); w.mao(l, 0.5 * k, 0.37 * k); } w.gira('cabeca', 0.08 * k, 0, 0); }, quadro: (j) => { const c = j.capi.c; c.joelhos = true; c.orar(0.6); if (j.cada('l', 1.1, 0.7)) j.p.m.solta('brilho', j.cabeca().add(v3(sorte(1.2), sorte(0.5), sorte(0.4))), 0.05, v3(0, 0.3, 0), 1.6); }, fim: (j) => { j.capi.c.joelhos = false; }, alto: 0.7 },
  careta: {
    dura: 2, vez: (j, i) => { const c = j.capi.c; j.normal(); if (i % 4 === 0) c.bochecha = 1; else if (i % 4 === 1) { c.careta = 'bravo'; c.abrirBoca(0.7); } else if (i % 4 === 2) c.sente = 'medo'; else c.rindo = 1; j.som.fx(['boing', 'cuic2', 'bolha', 'cuic1'][i % 4], 0.3, 1 + sorte(0.2)); },
    pose: (w, t) => { const i = floor(t / 2) % 4, b = sin(t * 6); w.cala(1); if (i === 0) for (const l of dois) { w.braco(l, 0.62, 0.95, 0.95); w.mao(l, 0.5, 0.6); } else if (i === 1) for (const l of dois) { w.braco(l, 1.75, 0.15, 0.2); w.mao(l, 0.5 + b * 0.35, 0.4); } else if (i === 2) return; else for (const l of dois) { w.braco(l, 0.2, 0.7, 0.75); w.mao(l, 0.2, 0.5); } w.gira('cabeca', 0, 0, b * 0.1 + (i === 1 ? 0.12 : 0)); }, fim: (j) => j.normal(), alto: 1.0, largo: 2.0,
  },
  ceu: { quadro: (j, _dt, t) => { j.capi.olha = j.acima; if (j.cada('p', 5, 1)) j.som.fx(`passaro${1 + (floor(t / 5) % 3)}`, 0.28); }, pose: (w, t) => { const k = macio(t / 0.7); w.cala(k); w.gira('cabeca', -0.2 * k, sin(t * 0.6) * 0.2 * k, 0); w.gira('peito', -0.08 * k, 0, 0); w.braco(1, 2.05 * k, 0.55 * k); w.mao(1, 0.3 * k, 0); w.braco(-1, 0.4 * k, -0.2 * k); }, alto: 1.42, largo: 2.9, inclina: -0.03 },
  abraco: { antes: async (j) => { await j.chega(0.64, 0); void j.p.abraca('capi', j.q.amigo, { x: 0, z: 0, seg: 99, coracoes: 0 }).catch(() => 0); await j.p.ate(() => j.p.abracados); }, quadro: (j) => { if (j.cada('a', 4.6, 2.4)) j.som.fx('esponja', 0.16, 0.8); if (j.cada('b', 1.5, 0.6)) j.p.coracoes(j.amigo, 2); }, fim: (j) => j.p.solta(), largo: 2.7 },
  obrigado: {
    antes: async (j) => { const f = j.poe('flor', coisa('flores')); f.scale.multiplyScalar(0.62); j.capi.c.jeito = (w) => segura(w); j.solta = () => { if (!j.deu) j.naMao(f, -0.16, 0.16); else { const a = j.amigo.c.raiz; f.position.set(a.position.x + sin(a.rotation.y) * 0.45, 0.33, a.position.z + cos(a.rotation.y) * 0.45); } }; await j.chega(0.86, 0.05); await j.p.anda('capi', -0.32, 0.05, 1.3, 1.1); j.p.vira(j.q.amigo, -1.3); await j.p.espera(0.4); j.deu = true; j.capi.c.jeito = null; j.amigo.c.jeito = (w) => segura(w); j.som.brilho(); j.p.coracoes(j.amigo, 5); j.p.alegres(j.q.amigo); await j.p.espera(0.3); j.capi.giro = 0.7; j.amigo.giro = -0.5; },
    quadro: (j) => { if (j.cada('a', 4, 1)) j.capi.c.falar(1.6); if (j.cada('b', 4, 2.9)) j.p.coracoes(j.amigo, 2); }, largo: 3.2,
  },
  elogio: { antes: async (j) => { await j.chega(0.8, 0); j.capi.giro = 0.8; j.amigo.giro = -0.8; await j.p.anda('capi', -0.6, 0, 0.8, 1.2); }, quadro: (j) => { if (j.cada('a', 4.4, 0.2)) j.capi.c.falar(1.9); if (j.cada('b', 4.4, 2.2)) { j.p.alegres(j.q.amigo); j.p.faz('comemora', j.q.amigo); j.p.coracoes(j.amigo, 5); j.som.fx('caixinha', 0.2); } }, largo: 3.2 },
  novidade: { antes: async (j) => { await j.chega(0.8, 0); await j.p.anda('capi', -0.6, 0, 0.85, 1.2); j.amigo.giro = -0.85; }, quadro: (j) => { if (j.cada('a', 5.2, 0.1)) j.capi.c.falar(2.4); if (j.cada('b', 5.2, 2.7)) j.amigo.c.falar(1.7); if (j.cada('c', 5.2, 4.5)) j.p.faz('palmas', 'capi', j.q.amigo); }, largo: 3.2 },
  desenho: {
    antes: (j) => { const f = tela(), o = j.poe('folha', cavalete(f.t)); o.position.set(0.6, 0, 0.2); o.rotation.y = -0.22; j.risca = f.risca; j.capi.c.raiz.position.x = -0.42; j.capi.giro = 0.5; j.capi.c.raiz.rotation.y = 0.5; },
    quadro: (j, _dt, t) => { j.risca!(min(1, t / 20)); if (j.cada('g', 0.85, 0.2) && t < 20) j.som.fx('pincel', 0.14, 1 + sorte(0.2)); if (t > 20.4 && j.cada('v', 3, 0.1)) j.p.faz('comemora', 'capi'); },
    pose: (w, t) => { if (t > 20.2) return; w.cala(1); w.braco(1, 0.75 + sin(t * 4.1) * 0.22, 0.85, 0.05 + sin(t * 2.7) * 0.2); w.mao(1, 0.2 + sin(t * 4.1 + 0.6) * 0.2, 0.2); w.braco(-1, 0.1, 0.35, 0.5); w.mao(-1, 0.4, 0.4); w.gira('cabeca', 0.02, 0.22, sin(t * 2) * 0.05); }, largo: 3, alto: 0.85,
  },
  maos: {
    antes: (j) => { const o = j.poe('bacia', bacia()); o.position.set(0, 0, 0.72); }, largo: 2.4,
    pose: (w, t) => { const e = sin(t * 7.5) * 0.12; w.cala(1); for (const l of dois) { w.braco(l, -0.4 + l * e * 0.7, 0.82 + l * e, 1.02); w.mao(l, l * e * 1.4, 0.85); } w.gira('cabeca', 0.16, 0, sin(t * 3.7) * 0.05); w.gira('peito', 0.06, 0, 0); },
    quadro: (j) => { if (j.cada('b', 0.2, 0.05)) { const o = new THREE.Mesh(BOLHA, ESPUMA); o.scale.setScalar(0.018 + Math.random() * 0.034); const l = Math.random() < 0.5 ? 1 : -1; j.p.voa(o, j.maos().add(v3(l * (0.12 + Math.random() * 0.12), 0.02 + sorte(0.06), 0.08)), v3(l * (0.25 + Math.random() * 0.35), 0.2 + Math.random() * 0.45, 0.1), 1.3, 0, 0); } if (j.cada('s', 1.5, 0.3)) j.som.fx('esponja', 0.22, 1.2); if (j.cada('a', 3.2, 2)) j.som.fx('bolhas', 0.16); },
  },
  brinquedo: {
    antes: (j) => { const b = j.poe('cesta', coisa('cesta')); b.position.set(0.85, 0, 0.35); b.scale.multiplyScalar(1.15); BRINQUEDOS.forEach(([n, x, z, t], i) => { const o = j.poe(`b${i}`, coisa(n)); o.position.set(x, 0, z); o.scale.multiplyScalar(t); }); void guarda(j).catch(() => 0); }, largo: 3.7, alto: 0.7, inclina: 0.24,
  },
  ajuda: {
    antes: (j) => { const v = j.poe('vassoura', vassoura()); v.position.set(0.5, 0, 0.5); FOLHAS.forEach(([x, z], i) => { const o = j.poe(`f${i}`, daBriga('folha', i)); o.position.set(x, 0.01, z); o.rotation.y = i * 1.7; }); j.capi.c.raiz.position.x = -0.15; j.capi.giro = 0.45; j.capi.c.raiz.rotation.y = 0.45; }, largo: 3, alto: 0.72, inclina: 0.24,
    pose: (w, t) => { const e = sin(t * 3.4); w.cala(1); for (const s of dois) { w.braco(s, -0.45, 0.94 + s * 0.1 + e * 0.05, 1.4); w.mao(s, 0.1, 0.63); } w.gira('peito', 0.06, e * 0.2, 0); w.gira('cabeca', 0.1, e * -0.1, 0); },
    quadro: (j, _dt, t) => {
      const e = sin(t * 3.4), v = j.tem.vassoura, m = j.maos(), g = j.capi.c.raiz.rotation.y, a = 0.13 - e * 0.16; v.rotation.set(-0.2, g, a, 'YXZ'); const q = new THREE.Vector3(0, 0.78, 0).applyEuler(v.rotation); v.position.set(m.x + sin(g) * 0.03 - q.x, max(0.012, m.y - q.y), m.z + cos(g) * 0.03 - q.z); if (j.cada('s', 1.848, 0.2)) j.som.fx(`folha${1 + (floor(t) % 2)}`, 0.26);
      FOLHAS.forEach((_, i) => { const o = j.tem[`f${i}`], k = macio((t - 1.6 - i * 2.4) / 0.9); if (k <= 0 || !o.visible) return; o.position.x = FOLHAS[i][0] + k * 1.5; o.position.y = 0.01 + sin(k * PI) * 0.35; o.rotation.z = k * 5; if (k >= 1) o.visible = false; });
    },
  },
  fruta: {
    antes: (j) => { const o = j.poe('fruta', daBriga('maca')); j.tam = o.scale.x; }, pose: (w, t) => { const k = morde(t); naBoca(w, k); w.gira('cabeca', 0.05 * k, 0, 0); },
    quadro: (j, _dt, t) => { const o = j.tem.fruta, k = morde(t), n = floor(t / 2.8 + 0.5); j.naMao(o, -0.1, 0.1 + 0.04 * k); o.scale.setScalar(j.tam * max(0, 1 - n * 0.17)); o.visible = n < 6; if (j.cada('m', 2.8, 1.35) && n < 6) { j.som.mastiga('croc'); j.p.poeira(j.maos().add(v3(0, 0.1, 0.1)), 3, MIGALHA); } },
  },
  planta: {
    antes: (j) => { const m = j.poe('muda', coisa('muda')); m.position.set(0.62, 0, 0.35); j.tam = m.scale.x * 0.8; m.scale.setScalar(j.tam); const r = j.poe('regador', coisa('regador')); r.scale.multiplyScalar(0.66); j.capi.c.raiz.position.x = -0.45; j.capi.giro = 0.75; j.capi.c.raiz.rotation.y = 0.75; }, largo: 2.9, alto: 0.8, inclina: 0.18,
    pose: (w, t) => { const k = rega(t); w.cala(1); for (const s of dois) { w.braco(s, -0.3 + 0.28 * k, 0.85 + 0.15 * k, 0.98); w.mao(s, 0.1 * k, 0.75); } w.gira('peito', 0.1 * k, 0, 0); },
    quadro: (j, _dt, t) => { const r = j.tem.regador, k = rega(t), g = j.capi.c.raiz.rotation.y; j.naMao(r, -0.2, 0.16); r.rotation.set(0, g - PI / 2, -0.62 * k); if (k > 0.75 && j.cada('p', 0.13, 0.02)) { const b = new THREE.Vector3(0.42, 0.38, 0).applyEuler(r.rotation).multiplyScalar(0.66).add(r.position); j.p.m.solta('agua', b.add(v3(sorte(0.06), 0, sorte(0.06))), 0.035, v3(sin(g) * 0.5, -0.2, cos(g) * 0.5), 0.75, 3); } if (j.cada('c', 4, 1.2)) j.som.fx('agua2', 0.2); j.tem.muda.scale.setScalar(j.tam * (1 + min(0.5, t * 0.032) + sin(t * 2.4) * 0.01)); if (j.cada('v', 4, 3.2)) j.p.brilhos(j.tem.muda.position.clone().setY(0.7), 4); },
  },
};
const gole = (t: number) => { const u = t % 3.4; return macio((u - 0.35) / 0.55) * (1 - macio((u - 2.35) / 0.55)); };
const morde = (t: number) => { const u = t % 2.8; return macio((u - 0.5) / 0.5) * (1 - macio((u - 1.7) / 0.5)); };
const rega = (t: number) => { const u = t % 4; return macio((u - 0.4) / 0.6) * (1 - macio((u - 2.9) / 0.6)); };
/** Três segundos puxando o ar, um tiquinho parado, e três soltando. */
const ar = (t: number) => { const u = t % 6.6; return u < 3 ? macio(u / 3) : u < 3.4 ? 1 : 1 - macio((u - 3.4) / 3); };
const BOLHA = new THREE.SphereGeometry(1, 14, 10), ESPUMA = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, transparent: true, opacity: 0.85 }), MIGALHA = new THREE.MeshStandardMaterial({ color: 0xffe9b8, roughness: 0.9 });
const monta = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const bacia = (): THREE.Group => monta((o) => { o.cor(0xb98450, 0.8, 'madeira').tubo(0.2, 0.24, 0.3, 0, 0, 0, 0, 0, 0, 26).cor(0x8a5a35, 0.8, 'madeira').aro(0.21, 0.018, 0, 0.29, 0, PI / 2, 0, 0, PI * 2, 30).cor(0x6fb7e6, 0.35).torno([[0.001, 0.3], [0.2, 0.31], [0.33, 0.44], [0.34, 0.47], [0.31, 0.46], [0.2, 0.36], [0.001, 0.35]], 0, 0, 0, 34).cor(0xd4f1ff, 0.1).tubo(0.28, 0.28, 0.012, 0, 0.415, 0, 0, 0, 0, 30); o.cor(0xffffff, 0.3); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.05 + 0.2 * Math.sqrt(i / 16); o.bola(0.035 + (i % 3) * 0.014, cos(a) * r, 0.435, sin(a) * r, 1, 0.8, 1, 0, 0, 0, 10); } });
const vassoura = (): THREE.Group => monta((o) => { o.cor(0xd98a4e, 0.6, 'madeira').barra([0, 0.24, 0], [0, 1.15, 0], 0.022).cor(0xe2574c, 0.6).tubo(0.05, 0.09, 0.09, 0, 0.2, 0, 0, 0, 0, 16); o.cor(0xeccb7a, 0.95, 'palha'); for (let i = 0; i < 13; i++) { const x = (i - 6) * 0.022; o.barra([x * 0.7, 0.22, (i % 3 - 1) * 0.02], [x * 1.7, 0, (i % 3 - 1) * 0.045], 0.017); } });
/** O cavalete com a folha de papel. */
function cavalete(t: THREE.Texture): THREE.Group {
  const g = monta((o) => { o.cor(0xb98450, 0.7, 'madeira'); for (const l of dois) o.barra([l * 0.34, 0, 0.12], [l * 0.12, 1.5, -0.12], 0.024); o.barra([0, 0, -0.42], [0, 1.4, -0.12], 0.024).barra([-0.44, 0.5, 0.06], [0.44, 0.5, 0.06], 0.026).cor(0xe9d3ab, 0.8, 'madeira').cubo(0.88, 0.92, 0.03, 0, 0.52, 0.02, -0.11); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.8), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); f.position.set(0, 0.985, 0.024); f.rotation.x = -0.11; f.receiveShadow = true; g.add(f); return g;
}
/** Um desenho de giz de cera que aparece risco por risco: ela, a criança, o sol e um coração. */
function tela(): { t: THREE.CanvasTexture; risca(k: number): void } {
  const w = 512, a = document.createElement('canvas'); a.width = a.height = w; const c = a.getContext('2d')!; c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, w); c.lineCap = c.lineJoin = 'round';
  type R = [string, number, [number, number][]]; const arco = (x: number, y: number, rx: number, ry: number, de = 0, ate = 6.4): [number, number][] => Array.from({ length: 26 }, (_, i) => { const g = de + ((ate - de) * i) / 25; return [x + cos(g) * rx + sin(i * 5.1) * 1.6, y + sin(g) * ry + cos(i * 3.7) * 1.6]; });
  const R: R[] = [['#f6b32c', 13, arco(420, 90, 42, 42)], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): R => ['#f6b32c', 11, [[420 + cos(i * 0.785) * 58, 90 + sin(i * 0.785) * 58], [420 + cos(i * 0.785) * 82, 90 + sin(i * 0.785) * 82]]]), ['#5fae4a', 15, Array.from({ length: 30 }, (_, i) => [20 + i * 16.4, 440 + sin(i * 1.3) * 7])],
    ['#9a5f34', 14, arco(170, 330, 78, 98)], ['#9a5f34', 14, arco(170, 200, 66, 56)], ['#9a5f34', 13, arco(120, 146, 16, 16)], ['#9a5f34', 13, arco(220, 146, 16, 16)], ['#4a2512', 15, [[148, 190], [149, 194]]], ['#4a2512', 15, [[192, 190], [193, 194]]], ['#4a2512', 10, arco(170, 214, 24, 16, 0.3, 2.85)],
    ['#e8564f', 14, [[345, 296], [312, 398], [388, 398], [355, 296]]], ['#e2a273', 14, arco(350, 240, 42, 46)], ['#4a2512', 14, arco(350, 226, 46, 40, 3.3, 6.1)], ['#4a2512', 11, [[336, 238], [337, 241]]], ['#4a2512', 11, [[364, 238], [365, 241]]], ['#c8443f', 8, arco(350, 254, 16, 11, 0.3, 2.85)], ['#e2a273', 13, [[336, 400], [334, 436]]], ['#e2a273', 13, [[366, 400], [368, 436]]], ['#e2a273', 13, [[330, 320], [286, 330], [246, 318]]], ['#e2a273', 13, [[368, 320], [412, 292]]],
    ['#ef6a94', 13, [[262, 118], [236, 88], [212, 104], [222, 134], [262, 168], [302, 134], [312, 104], [288, 88], [262, 118]]]];
  const total = R.reduce((s, r) => s + r[2].length, 0), t = new THREE.CanvasTexture(a); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; let feito = 0;
  return { t, risca: (k) => { const ate = floor(total * k); if (ate <= feito) return; let n = 0; for (const [cor, esp, l] of R) { for (let i = 1; i < l.length; i++) if (n + i > feito && n + i <= ate) { c.strokeStyle = cor; c.lineWidth = esp; c.beginPath(); c.moveTo(...l[i - 1]); c.lineTo(...l[i]); c.stroke(); } n += l.length; } feito = ate; t.needsUpdate = true; } };
}
/** Leva os brinquedos para a cesta, um de cada vez. */
async function guarda(j: Junto): Promise<void> {
  const { p, c, tem } = j; await p.ate(() => j.agora === 'vai');
  for (let i = 0; i < 3; i++) {
    const o = tem[`b${i}`], [, x, z] = BRINQUEDOS[i]; await p.anda('capi', x + 0.02, z - 0.42, 0.1, 1.5); j.capi.c.jeito = (w) => { const k = onda(min(1, (p.t - t0) / 0.9)); w.cala(1); w.gira('peito', 0.4 * k, 0, 0); for (const s of dois) { w.braco(s, -0.45, 0.8 + 0.1 * k, 1.02); w.mao(s, 0, 0.8); } }; const t0 = p.t; await p.espera(0.45);
    let leva = true; j.som.fx('pop1', 0.3, 1.2); const de = o.position.clone(), t1 = p.t; j.solta = () => { if (!leva) return; const k = macio((p.t - t1) / 0.4), m = j.maos(); o.position.lerpVectors(de, m.add(v3(sin(j.capi.c.raiz.rotation.y) * 0.12, -0.2, cos(j.capi.c.raiz.rotation.y) * 0.12)), k); };
    await p.espera(0.5); await p.anda('capi', 0.3, 0.25, 1.3, 1.5); leva = false; void c.leva(o, v3(0.85 + (i - 1) * 0.1, 0.24, 0.35), 0.45, 0.4).catch(() => 0); await p.espera(0.45); j.som.fx('cesta', 0.35); c.nota(i * 2); p.brilhos(v3(0.85, 0.6, 0.35), 4); j.capi.c.jeito = null;
  }
  await p.anda('capi', 0, 0.05, 0, 1.4); p.faz('comemora', 'capi');
}

export interface Pede { /** Uma maneira de dizer que ainda não foi usada. */ fala(id: string): string; amigo: Voz; /** O convite já falou o que é: não repete. */ dito: boolean }
export class Junto {
  /** O que a tela está pedindo: contando o tempo, contando as vezes ou esperando a criança voltar. */
  agora: '' | 'tempo' | 'vezes' | 'vai' = ''; feito = 0; t = 0; deu = false; calei = false; tam = 1; readonly c: Cena; readonly tem: Record<string, THREE.Object3D> = {};
  solta: ((dt: number) => void) | null = null; risca: ((k: number) => void) | null = null; readonly frente = new THREE.Vector2(0, 0.05); readonly acima = new THREE.Vector2(0.1, 0.9);
  private batidas: Record<string, number> = {}; private j: Jeito; 
  constructor(readonly p: Palco, readonly x: Ideia, readonly q: Pede) { this.c = new Cena(p, { jeito: 'vez' } as Briga); this.j = JEITOS[x.id]; }
  get capi(): Ator { return this.p.a('capi'); } get amigo(): Ator { return this.p.a(this.q.amigo); } get som() { return this.p.m.som; }
  cabeca(): THREE.Vector3 { return this.p.cabeca(this.capi, 0); }
  maos(): THREE.Vector3 { return this.capi.c.pontoMao(1, v3()).add(this.capi.c.pontoMao(-1, v3())).multiplyScalar(0.5); }
  poe(nome: string, o: THREE.Object3D): THREE.Object3D { this.tem[nome] = o; return this.c.poe(o, o.position.x, o.position.y, o.position.z, o.scale.x, o.rotation.y); }
  /** Prende a coisa entre as duas patinhas, um tanto para cima e para a frente. */
  naMao(o: THREE.Object3D, y: number, z: number): void { const r = this.capi.c.raiz.rotation.y, m = this.maos(); o.position.set(m.x + sin(r) * z, m.y + y, m.z + cos(r) * z); }
  /** Verdade uma vez a cada `s` segundos, a partir de `de`. */
  cada(id: string, s: number, de = 0): boolean { const n = floor((this.t - de) / s); if (this.t < de || (this.batidas[id] ?? -1) >= n) return false; this.batidas[id] = n; return true; }
  normal(): void { const c = this.capi.c; c.bochecha = c.rindo = c.respiro = 0; c.careta = ''; c.sente = ''; c.abrirBoca(0); }
  async chega(x: number, z: number): Promise<void> { const { p, q } = this; await p.entra(q.amigo, 2.6, 0.5, -1.4); p.alegres(q.amigo); await p.anda(q.amigo, x, z, -0.9, 1.7); }
  /** O anel que enche, com o número ou a figura no meio. */
  private anel(k: number, meio: string): void { const r = this.p.tela.querySelector<HTMLElement>('.jt-anel'); if (!r) return; r.style.setProperty('--k', String(min(1, k))); const b = r.querySelector('b')!; if (b.textContent !== meio) { b.textContent = meio; if (meio) b.animate([{ scale: 1.35 }, { scale: 1 }], 220); } }
  private poeAnel(mais = ''): void { this.p.baixo(`<div class="jt-baixo${mais ? ' dois' : ''}"><span class="jt-anel"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="anda" cx="50" cy="50" r="42" pathLength="100"/></svg><b></b></span>${mais}</div>`, 'com-conta'); }

  async faz(): Promise<void> {
    const { p, x, q, c } = this, j = this.j;
    const a = await p.entra('capi', 0, 0, 0); a.c.humor = 'feliz'; p.cenario.veste('campo'); p.camera(0, j.alto ?? 0.84, 0, j.largo ?? 2.35, 3.9, 0.01, j.inclina ?? 0.13);
    let vale = false; const t0 = { t: 0 }; c.quadro = (dt) => { this.solta?.(dt); if (!vale) return; t0.t += dt; this.t = t0.t; j.quadro?.(this, dt, this.t); };
    await p.espera(0.35); if (!q.dito) { void p.diz('capi', `jt_${x.id}`, false); await p.espera(0.9); } await j.antes?.(this); await p.espera(q.dito ? 0.4 : j.antes ? 0.7 : 1.6);
    if (j.pose) a.c.jeito = (w) => { if (vale) j.pose!(w, this.t, this); }; vale = true; this.agora = x.jeito;
    if (x.jeito === 'tempo') { this.poeAnel(); await p.ate(() => { const r = x.n - this.t; this.anel(this.t / x.n, String(max(1, Math.ceil(r)))); return r <= 0; }); }
    else if (x.jeito === 'vezes') {
      this.poeAnel(); const d = j.dura!; this.anel(0, '');
      await p.ate(() => { const n = floor(this.t / d); if (n < x.n && this.feito <= n) { this.feito = n + 1; j.vez?.(this, n); this.anel((n + 1) / x.n, String(n + 1)); if (d > 1.1) void p.m.fala(`num${n + 1}`, 'capi', true); } return this.t >= x.n * d; });
    } else {
      this.poeAnel('<button class="acao verde" id="jt-ja" disabled><span>Já fiz!</span></button>'); let ja = false; const b = p.tela.querySelector<HTMLButtonElement>('#jt-ja')!; b.onclick = () => { if (this.t > 5) { ja = true; this.som.toque(); } };
      let falou = false; await p.ate(() => { if (!falou && this.t > 2.4) { falou = true; void p.diz('capi', q.fala('jt_vai'), false); } if (b.disabled && this.t > 5) { b.disabled = false; b.classList.add('acena'); } this.anel(this.t / x.n, ''); return ja; });
    }
    this.agora = ''; vale = false; p.baixo(''); p.dica(''); j.fim?.(this); this.normal(); if (x.id !== 'abraco') a.c.jeito = null; a.olha = null; a.c.humor = 'feliz'; if (x.jeito !== 'vai' || !this.q || !p.atores.has(q.amigo)) a.giro = 0;
    for (const n of ['copo', 'fruta', 'regador', 'vassoura', 'bola']) if (this.tem[n]) void c.some(this.tem[n], 0.25).catch(() => 0);
    await p.espera(0.35); this.som.festa(); p.confete(); p.faz('comemora', 'capi'); p.coracoes(a, 6); if (p.atores.has(q.amigo)) p.faz('comemora', q.amigo); await p.diz('capi', q.fala('jt_oba'), true); await p.espera(0.3);
  }
  /** Devolve todo mundo ao normal, mesmo quando a criança sai no meio. */
  limpa(): void { if (this.calei) this.som.pausaMusica(false); for (const a of this.p.atores.values()) { Object.assign(a.c, { sente: '', careta: '', bochecha: 0, rindo: 0, respiro: 0, joelhos: false, jeito: null }); a.c.abrirBoca(0); } }
}
