/** As cenas do capítulo 8: um estalo que vira mil balões, a armadura do Leleco, e o Crisinhe descobrindo que balão não faz carinho. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import type { Cena } from './roteiros';
import { cobertura, falso, pomba } from './novayork-pecas';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8;
function monta(p: Cena['p'], i: number, quantos: number, mais: THREE.Object3D[] = [], anda?: (t: number) => void): { x: Roda; ba: { k: number }; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -5, 14), v = cobertura(i), ba = { k: quantos }; if (mais.length) v.g.add(...mais); p.grupo.add(v.g); v.g.traverse((o) => { o.raycast = () => {}; });
  let t = 0, vivo = true; const cai = (): void => { if (!vivo) return; const de = t; void x.c.anima(20, (k) => { t = de + k * 20; v.passa(t, ba.k); anda?.(t); }).then(cai, () => {}); }; cai();
  return { x, ba, fecha: () => { vivo = false; v.g.removeFromParent(); v.g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); devolve(); x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;

export async function antes({ p, dog }: Cena): Promise<void> {
  const fs = [falso(), falso()], po = [pomba(), pomba()]; fs.forEach((f, i) => { f.position.set(i ? 1.75 : -1.5, i ? 2.3 : 2.9, -1.9); f.scale.setScalar(0.001); }); po.forEach((q, i) => { q.g.position.set(i ? 0.95 : -0.55, i ? 3.5 : 2.5, -1.7); q.g.scale.setScalar(0.001); });
  const { x, ba, fecha } = monta(p, 0, 0, [...fs, ...po.map((q) => q.g)], (t) => { fs.forEach((f, i) => { f.rotation.set(0, Math.sin(t * 0.8 + i) * 0.5, Math.sin(t * 1.2 + i) * 0.1); }); po.forEach((q) => q.asas.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.2 + 0.6 * Math.max(0, Math.sin(t * 11))); })); }), som = p.m.som; som.toca('terraco');
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.02, 1.25, 0.1, 0.66); await p.entra(LE, -0.4, -0.75, 0.15, GENTE); await p.entra(TOM, 0.42, -0.85, -0.1, GENTE); await p.entra(CRI, 3.1, -0.2, -Math.PI / 2, GENTE);
    const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', false, true); dog.lulu.jeito = 'pe'; p.camera(0, 2.3, -1.5, 4.5, 6.5, 0, 0.03); await p.espera(0.6);
    som.fx('sopro2', 0.1, 0.9); await p.anda(CRI, 1.18, 0.1, -0.35, 1.7); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0.15); void p.diz(CRI, 'milbaloes'); await p.espera(0.9); p.camera(0.45, 1.7, -1, 3.8, 5.2, 1, 0.03); await p.espera(1);
    void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); p.brilhos(v3(0.9, 1.6, 0.3), 10); p.camera(0, 2.5, -1.5, 4.7, 7, 0.9, 0.02); let soou = 0; await x.c.anima(1.8, (k) => { ba.k = k; if (k * 7 > soou) { som.fx(`pop${1 + (soou % 3)}`, 0.2, 1 + soou * 0.08); soou++; } for (const q of [...fs, ...po.map((o) => o.g)]) q.scale.setScalar(Math.max(0.001, Math.min(1, k * 1.6 - 0.5))); }); void tom.faz('susto'); void le.faz('aponta', 0); dog.lulu.faz('inclina'); await p.espera(0.7); cri.faz('ri'); await p.espera(0.8); void p.anda(CRI, 3.2, -0.6, 1.5, 2.4); await p.espera(0.9);
    for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.1, 0.5); await p.diz('capi', 'pc_baloes'); for (const a of [capi, pr]) a.olha = null; p.camera(-0.3, 1.7, -1, 4, 5.4, 1, 0.03); som.fx('carrilhao', 0.16, 1.2); void le.poe('armadura'); await p.espera(1.1); await p.diz(LE, 'armadura'); void tom.faz('mostra'); await p.diz(TOM, 'escudo'); p.camera(0, 2.3, -1.5, 4.5, 6.5, 1, 0.03); dog.lulu.faz('pula'); await ladra(p, 'feliz', true, true); p.faz('comemora', 'capi'); await p.espera(0.8);
  } finally { fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  const so = falso(); so.position.set(1.72, 0.95, 0.15); so.rotation.y = -0.4; const { x, fecha } = monta(p, 2, 0.45, [so]), som = p.m.som; som.toca('terraco');
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.5, 0.68), pr = await p.entra(PR, 0, 1.15, 0.4, 0.66); await p.entra(LE, -0.4, -0.75, 0.35, GENTE); await p.entra(TOM, 0.38, -0.85, 0.3, GENTE); await p.entra(CRI, 1.14, -0.05, -0.3, GENTE);
    const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', true, true); le.extras.visorAberto = true; cri.humor = 'triste'; dog.lulu.jeito = 'pe'; p.camera(0, 2.2, -1.5, 4.5, 6.3, 0, 0.03); await p.espera(0.9);
    p.camera(0.18, 1.7, -0.9, 4.3, 5.6, 1, 0.03); await p.diz(CRI, 'sozinho'); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.4, 0.1); await p.diz('capi', 'pc_verdade');
    // ele chega pertinho e dá a pata de verdade
    for (const a of [capi, pr]) a.olha = null; await p.anda(PR, 0.58, 0.98, 1.25, 1.2); dog.lulu.faz('patinha'); await ladra(p, 'feliz', true, true); cri.humor = 'feliz'; void cri.faz('ri'); p.coracoes(pr, 6); som.fx('estrelas', 0.16, 1.1); void tom.faz('ri'); await p.espera(1.6);
    // o balão escapa da mão, e ele lembra que é o vilão
    som.fx('sopro2', 0.2, 1.3); void x.c.anima(2.6, (k) => { so.position.y = 0.95 + k * k * 5; so.position.x = 1.72 + Math.sin(k * 6) * 0.25; so.rotation.z = Math.sin(k * 9) * 0.2; }).then(() => { so.visible = false; }, () => {}); p.camera(0, 2.3, -1.5, 4.5, 6.4, 1, 0.03); await p.espera(0.8); void cri.faz('aponta', 1); await p.diz(CRI, 'caminhos'); void p.anda(CRI, 3.2, -0.5, 1.5, 2.2); await p.espera(1); le.voando = true; void le.faz('comemora'); await p.diz(LE, 'australia'); void tom.faz('pula'); dog.lulu.faz('gira'); await ladra(p, 'chama', true, true); await p.espera(0.8);
  } finally { const le = pessoa(p, LE); le.voando = false; le.extras.visorAberto = false; void le.poe('armadura', false, true); pessoa(p, CRI).humor = 'normal'; fecha(); }
}
