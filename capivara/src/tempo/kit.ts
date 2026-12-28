/** Ferramentas das épocas: arrastar numa parede ou numa mesa, letreiros e chão próprio. */
import * as THREE from 'three';
import type { Pose } from '../capivara';
import { v3 } from '../palco';
import type { Roda } from '../raposa/conto';

const { min, max, exp, hypot } = Math;
/** Some com o campo: o lugar tem o próprio chão. */
export const semCampo = (x: Roda): void => { const { g } = x.p.cenario; g.visible = false; x.aoFim(() => { g.visible = true; }); };
export const bracosAbertos = (w: Pose): void => { w.cala(1); for (const l of [1, -1] as const) { w.braco(l, 0.4, 0.5, 0.1); w.mao(l, 0.2, 0.05); } };
export const paraCima = (w: Pose): void => { w.cala(1); for (const l of [1, -1] as const) { w.braco(l, 1.7, 0.25); w.mao(l, 0.2, 0); } };
/** Solta tudo que está em cena, para o próximo cenário entrar limpo. */
export function limpa(x: Roda): void { x.solta(); for (const o of x.c.coisas.splice(0)) o.removeFromParent(); }

export interface Peca { o: THREE.Object3D; /** Para onde volta quando cai no lugar errado. */ casa: THREE.Vector3; presa?: boolean; giro?: number }
/** Um plano para arrastar: de frente (`z`) ou deitado (`y`). `lim`: até onde vai [x0, x1, y0 ou z0, y1 ou z1]. */
export interface Plano { z?: number; y?: number; lim: [number, number, number, number]; /** Onde o dedo pega a peça, a partir do pé dela. */ meio?: number }
/** Deixa a criança levar as peças. `cai` recebe o ponto da tela onde soltou. Devolve quem desliga tudo. */
export function arrasta(x: Roda, pecas: Peca[], pl: Plano, cai: (q: Peca, i: number, onde: { x: number; y: number }) => void, alvo: () => [Peca, THREE.Vector3] | null): () => void {
  const { p } = x, m = pl.meio ?? 0, [a, b, c, d] = pl.lim, centro = (q: Peca): THREE.Vector3 => q.o.getWorldPosition(v3()).add(v3(0, m, 0)); let pega = -1;
  const para = x.cada((dt) => pecas.forEach((q, i) => {
    if (q.presa) return; const k = 1 - exp(-dt * (i === pega ? 24 : 10));
    if (i === pega) { const v = pl.z !== undefined ? p.naFrente(pl.z) : p.noChao(pl.y!); if (pl.z !== undefined) q.o.position.lerp(v3(THREE.MathUtils.clamp(v.x, a, b), THREE.MathUtils.clamp(v.y - m, c, d), pl.z), k); else q.o.position.lerp(v3(THREE.MathUtils.clamp(v.x, a, b), pl.y!, THREE.MathUtils.clamp(v.z, c, d)), k); q.o.rotation.z = Math.sin(p.t * 9) * 0.05; }
    else { q.o.position.lerp(q.casa, k); q.o.rotation.z += ((q.giro ?? 0) - q.o.rotation.z) * k; }
  }));
  p.aoPegar = (e) => {
    const l = pecas.map((q, k) => { const s = p.naTela(centro(q)); return [q.presa || !q.o.visible ? 1e9 : hypot(s.x - e.x, s.y - e.y), k]; }).sort((u, v) => u[0] - v[0])[0];
    if (!l || l[0] > max(50, x.c.px() * 0.34)) return; pega = l[1]; p.mao(null); x.som.fx('pop1', 0.3, 1.3);
  };
  p.aoSoltar = () => { if (pega < 0) return; const i = pega; pega = -1; cai(pecas[i], i, p.naTela(centro(pecas[i]))); };
  p.certo = () => { const g = pega < 0 ? alvo() : null; return g && { de: centro(g[0]), para: g[1] }; }; p.parado = 2.2;
  return () => { para(); x.solta(); };
}
/** Está perto deste ponto, na tela? */
export function noAlvo(x: Roda, onde: { x: number; y: number }, v: THREE.Vector3, folga = 0.6): boolean { const q = x.p.naTela(v); return hypot(q.x - onde.x, q.y - onde.y) < max(44, x.c.px() * folga); }
/** Qual dos pontos está mais perto, se algum estiver. */
export function qualAlvo(x: Roda, onde: { x: number; y: number }, l: (THREE.Vector3 | null)[], folga = 0.6): number { const s = l.map((v, i) => { if (!v) return [1e9, i]; const q = x.p.naTela(v); return [hypot(q.x - onde.x, q.y - onde.y), i]; }).sort((a, b) => a[0] - b[0])[0]; return s && s[0] < max(44, x.c.px() * folga) ? s[1] : -1; }
/** O ponto do mundo que cai em cima de um botão da tela (para a mãozinha e para o teste). */
export function noBotao(x: Roda, b: HTMLElement): THREE.Vector3 { const r = b.getBoundingClientRect(), t = x.p.tela.getBoundingClientRect(), { l, a } = x.p.m.medida; return v3(((r.left + r.width / 2 - t.left) / l) * 2 - 1, 1 - ((r.top + r.height / 2 - t.top) / a) * 2, 0.9).unproject(x.p.m.cam); }
/** Uma fala que não repete toda hora. */
export function lembrete(x: Roda, quando = 4.5): (id: string) => void { let ja = -99; return (id) => { if (x.p.t - ja < quando) return; ja = x.p.t; void x.p.diz('capi', id, false); }; }
/** Chega crescendo, com um pulinho. */
export function brota(x: Roda, o: THREE.Object3D, tam = o.scale.x, seg = 0.5, atraso = 0): void { o.scale.setScalar(0.001); let t = -atraso; x.cada((dt) => { t += dt; if (t < 0) return; const k = min(1, t / seg); o.scale.setScalar(max(0.001, tam * k * (1 + Math.sin(k * Math.PI) * 0.22))); return k >= 1; }); }
/** O chão da época, no lugar do campo. */
export function terra(x: Roda, cor: number): THREE.Mesh { const m = new THREE.Mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: cor, roughness: 1 })); m.receiveShadow = true; x.p.grupo.add(m); x.c.coisas.push(m); x.p.postas.push(m); return m; }
