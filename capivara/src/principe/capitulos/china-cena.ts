/** As cenas do capítulo 10: a festa que some num estalo de pressa, o Mestre Panda que nunca corre, e o Crisinhe esperando a lanterna dele acender. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { ceuPintado } from '../../sonhos/base';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import type { Cena } from './roteiros';
import { Dragao, encosta, lanterna, lua, montanhas, muralha, torre, varal, type Lanterna } from './china-pecas';
import { buscaPanda, Panda } from './panda';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8, macio = (k: number): number => k * k * (3 - 2 * k);
/** A névoa de casa é azul; aqui as montanhas ficam com a cor do fim de tarde. */
const semNevoa = (g: THREE.Object3D): void => { const feitos = new Map<THREE.Material, THREE.Material>(); g.traverse((o) => { const m = o as THREE.Mesh, a = m.material as THREE.Material | undefined; if (!m.isMesh || !a || !(a as THREE.MeshStandardMaterial).fog) return; let b = feitos.get(a); if (!b) { b = a.clone(); b.onBeforeCompile = a.onBeforeCompile; b.customProgramCacheKey = a.customProgramCacheKey; (b as THREE.MeshStandardMaterial).fog = false; feitos.set(a, b); } m.material = b; }); };
interface Festa { g: THREE.Group; panda: Panda; luzes: Lanterna[]; acende(s: boolean, atraso: number): void; drag: Dragao }
/** O alto da muralha, com a torre, a lua e os varais de lanternas. */
function festa(acesa: boolean): Festa {
  const g = new THREE.Group(), m = muralha(() => 0, -14, 14, 9), t = torre(), vs = [varal([-3.4, 2.5, -1.1], [-0.5, 2.15, -1.1], 5, 0.5), varal([-0.5, 2.15, -1.1], [3.4, 2.6, -1.1], 6, 0.5)], ls: Lanterna[] = [], lg = montanhas(-30, 30), lu = lua(), panda = new Panda(), drag = new Dragao(18);
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(120, 44), new THREE.MeshBasicMaterial({ map: ceuPintado(['#ffe3cf', '#fbd3cb', '#e7bfd2', '#bfa9d6', '#8f93cf', '#6c7cc0', '#5a69b0']), fog: false })); ceu.position.set(0, 13, -44); m.position.y = 0.02; semNevoa(lg); g.add(encosta()); t.g.position.set(-2.1, 0, -2.1); lu.position.set(5.5, 11.5, -42); g.add(ceu, m, t.g, lg, lu, panda.raiz, drag.g, ...vs.map((v) => v.g));
  for (const [x, y, z, k] of [[1.5, 3.3, -1.6, 0.9], [-0.55, 3.75, -1.9, 0.75], [2.55, 4.1, -2.2, 0.8]] as const) { const l = lanterna(k); l.g.position.set(x, y, z); g.add(l.g); ls.push(l); } drag.g.visible = false; const todas = (s: boolean): void => { t.acende(s); vs.forEach((v) => v.acende(s)); ls.forEach((l) => l.acende(s)); }; todas(acesa);
  return { g, panda, luzes: ls, drag, acende: (s) => todas(s) };
}
function monta(p: Cena['p'], acesa: boolean, anda?: (t: number, dt: number, f: Festa) => void): { x: Roda; f: Festa; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -5, 60), morros = p.cenario.g.children.filter((o) => o.visible && o.position.y < 0 && o.position.z < -30), f = festa(acesa); for (const o of morros) o.visible = false; p.grupo.add(f.g); f.g.traverse((o) => { o.raycast = () => {}; }); f.panda.raiz.scale.setScalar(0.72);
  let t = 0, vivo = true; const cai = (): void => { if (!vivo) return; const de = t; void x.c.anima(20, (k) => { const q = de + k * 20, dt = Math.min(0.05, Math.max(0, q - t)); t = q; f.panda.passo(dt); f.luzes.forEach((l, i) => { l.g.rotation.z = Math.sin(t * 1.2 + i * 2) * 0.06; }); anda?.(t, dt, f); }).then(cai, () => {}); }; cai();
  return { x, f, fecha: () => { vivo = false; f.g.removeFromParent(); f.panda.solta(); f.g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m as THREE.SkinnedMesh).isSkinnedMesh && !(m as unknown as THREE.InstancedMesh).isInstancedMesh && m.name !== 'obra') m.geometry.dispose(); }); devolve(); for (const o of morros) o.visible = true; x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;
/** A pipa entra por um lado e fica passeando no céu. */
const passeia = (x: number, y: number) => (t: number, dt: number, f: Festa): void => { if (!f.drag.g.visible) return; f.drag.vai(x + Math.sin(t * 0.7) * 1.25, y + Math.sin(t * 1.4) * 0.3, dt, 3.2, 3); f.drag.passo(dt); };

export async function antes({ p, dog }: Cena): Promise<void> {
  await buscaPanda(); const { x, f, fecha } = monta(p, true, passeia(0.1, 3.35)), som = p.m.som, panda = f.panda; panda.raiz.position.set(1.02, 0.02, -0.2); panda.raiz.rotation.y = -0.3; som.toca('muralha');
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.1, 1.0, 0.1, 0.62); await p.entra(LE, -0.44, -0.55, 0.2, GENTE); await p.entra(TOM, 0.32, -0.6, 0.1, GENTE); await p.entra(CRI, 3.3, 0.2, -Math.PI / 2, GENTE); const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', true, true); le.extras.visorAberto = true; dog.lulu.jeito = 'pe'; p.camera(0, 2.7, -1.5, 4.5, 6.9, 0, 0.03); await p.espera(0.6);
    p.faz('olha', 'capi'); await p.diz('capi', 'pc_lanternas'); void panda.faz('acena'); p.camera(0.3, 1.7, -0.7, 4.2, 5.2, 1, 0.02); void tom.faz('aponta', 0); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0); await p.diz(TOM, 'panda'); void panda.faz('ri'); await p.espera(0.9);
    // a pressa dele apaga tudo
    p.camera(0.42, 2.5, -1.5, 5, 6.9, 0.9, 0.03); som.fx('sopro2', 0.1, 0.9); await p.anda(CRI, 1.98, 0.55, -0.6, 2); panda.olha.set(0.7, 0.1); await p.diz(CRI, 'pressa'); void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); som.fx('sopro', 0.26, 0.8); f.acende(false, 0); p.brilhos(v3(1.9, 1.6, 0.7), 8); void tom.faz('susto'); void le.faz('susto'); await p.espera(1); cri.faz('ri'); void p.anda(CRI, 3.6, -0.1, 1.5, 2.4); panda.olha.set(0, 0); await p.espera(0.7); void panda.faz('respira'); await p.espera(0.9);
    // a pipa-dragão
    for (const a of [capi, pr]) a.olha = new THREE.Vector2(0, 0.6); f.drag.poe(-4.4, 3.2, -0.9); f.drag.g.visible = true; som.fx('sopro2', 0.14, 1.2); p.camera(-0.05, 2.5, -1.2, 4.6, 6.6, 1, 0.03); void le.faz('aponta', 0); await p.diz(LE, 'pipa'); p.faz('comemora', 'capi'); dog.lulu.faz('pula'); await ladra(p, 'feliz', true, true); await p.espera(0.7);
  } finally { pessoa(p, LE).extras.visorAberto = false; fecha(); } void x;
}
export async function depois({ p, dog }: Cena): Promise<void> {
  await buscaPanda(); const dele = lanterna(0.8), { x, f, fecha } = monta(p, true, passeia(0.3, 3.6)), som = p.m.som, panda = f.panda; panda.raiz.position.set(1.12, 0.02, -0.2); panda.raiz.rotation.y = -0.35; f.drag.poe(-3, 3.4, -0.9); f.drag.g.visible = true; dele.g.visible = false; f.g.add(dele.g); som.toca('muralha');
  try {
    const capi = await p.entra('capi', -0.08, 0.35, 0.2, 0.64), pr = await p.entra(PR, 0.62, 1.2, -0.1, 0.6); await p.entra(LE, -0.7, -0.6, 0.25, GENTE); await p.entra(TOM, 0.42, -0.65, 0.1, GENTE); await p.entra(CRI, -1.28, 0.25, 0.45, GENTE); const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', true, true); le.extras.visorAberto = true; cri.humor = 'triste'; dog.lulu.jeito = 'senta'; p.camera(0, 2.6, -1.5, 4.5, 6.8, 0, 0.03); await p.espera(0.9);
    p.camera(-0.15, 1.75, -0.8, 4.3, 5.4, 1, 0.03); for (const a of [capi, pr]) a.olha = new THREE.Vector2(-0.5, 0.1); panda.olha.set(-0.6, 0); await p.diz(CRI, 'devagar'); for (const a of [capi, pr]) a.olha = null; await p.diz('capi', 'pc_paciencia');
    // o panda dá uma lanterna para ele, e ela acende devagarinho
    const de = v3(0.95, 0.85, 0.35), ate = v3(-0.92, 0.72, 0.72); dele.g.visible = true; void panda.faz('acena'); som.fx('sopro2', 0.1, 1.3); await x.c.anima(1.1, (k) => { dele.g.position.lerpVectors(de, ate, macio(k)); dele.g.position.y += Math.sin(k * Math.PI) * 0.6; dele.g.scale.setScalar(0.5 + 0.25 * macio(k)); }); void cri.faz('mostra'); void panda.faz('respira'); await x.c.anima(1.6, (k) => { dele.g.scale.setScalar(0.75 + Math.sin(k * Math.PI * 3) * 0.03); }); dele.acende(true); som.fx('carrilhao', 0.2, 1.1); p.brilhos(v3(-0.92, 0.9, 0.9), 8); cri.humor = 'feliz'; await p.diz(CRI, 'espera'); void tom.faz('ri'); void panda.faz('ri'); p.coracoes(p.a(CRI), 4);
    void x.c.anima(3.4, (k) => { dele.g.position.set(-0.92 + Math.sin(k * 5) * 0.12, 0.72 + k * 5, 0.72 - k * 0.9); }).then(() => { dele.g.visible = false; }, () => {}); p.camera(0, 2.6, -1.5, 4.5, 6.8, 1.4, 0.03); for (const a of [capi, pr]) a.olha = new THREE.Vector2(-0.2, 0.7); panda.olha.set(-0.3, 0.6); await p.espera(1.6); void p.anda(CRI, -3.4, 0.1, -1.5, 2); await p.espera(0.8); for (const a of [capi, pr]) a.olha = null; panda.olha.set(0, 0);
    le.voando = true; void le.faz('comemora'); await p.diz(LE, 'oficina'); void tom.faz('pula'); dog.lulu.jeito = 'pe'; dog.lulu.faz('gira'); void panda.faz('palmas'); await ladra(p, 'chama', true, true); await p.espera(0.8);
  } finally { const le = pessoa(p, LE); le.voando = false; le.extras.visorAberto = false; void le.poe('armadura', false, true); pessoa(p, CRI).humor = 'normal'; fecha(); }
}
