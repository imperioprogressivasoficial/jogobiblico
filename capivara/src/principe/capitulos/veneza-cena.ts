/** As cenas do capítulo 4: o estalo que troca as placas de Veneza, e todo mundo rindo junto na sorveteria. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import type { Cena } from './roteiros';
import { emblema, placa, praca } from './veneza-pecas';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8;
/** A praça na beira do canal. Devolve as placas, para o estalo trocar. */
function monta(p: Cena['p']): { x: Roda; placas: { g: THREE.Group; setas: [THREE.Group, THREE.Group] }[]; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -4.5, 5.5), g = praca(), placas = [placa('pao', 'sino'), placa('peixe', 'flor')]; placas[0].g.position.set(-1.02, 0, -1.7); placas[1].g.position.set(1.1, 0, -1.8); for (const q of placas) { q.g.scale.setScalar(1.62); g.add(q.g); } p.grupo.add(g); g.traverse((o) => { o.raycast = () => {}; });
  return { x, placas, fecha: () => { g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); devolve(); x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;

export async function antes({ p, dog }: Cena): Promise<void> {
  const { x, placas, fecha } = monta(p), som = p.m.som;
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.02, 1.25, 0.1, 0.66); await p.entra(LE, -0.4, -0.75, 0.15, GENTE); await p.entra(TOM, 0.42, -0.85, -0.1, GENTE); await p.entra(CRI, 3.1, -0.2, -Math.PI / 2, GENTE);
    const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); cri.poe('luva'); tom.poe('escudo'); dog.lulu.jeito = 'pe'; p.camera(0, 2, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(0.9);
    som.fx('sopro2', 0.1, 0.8); await p.anda(CRI, 1.18, 0.1, -0.35, 1.7); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0.15); void p.diz(CRI, 'placas'); await p.espera(0.9); p.camera(0.4, 1.7, -1, 3.8, 5.2, 1, 0.05); await p.espera(1);
    void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); som.fx('vupt3', 0.2, 0.7); p.brilhos(v3(0.9, 1.6, 0.3), 10); p.camera(0, 2, -1.5, 4.5, 6.3, 0.9, 0.05);
    // as setas rodopiam e param apontando para o lado errado
    await x.c.anima(1.5, (k) => { const q = 1 - (1 - k) ** 3; placas.forEach((c, i) => c.setas.forEach((s, j) => { s.rotation.y = q * Math.PI * (i + j ? 7 : 9); })); }); som.fx('tique', 0.4, 0.9); tom.faz('susto'); le.faz('susto'); dog.lulu.faz('inclina'); await p.espera(0.7); cri.faz('comemora'); await p.espera(1.5);
    for (const a of [capi, pr]) a.olha = null; void p.anda(CRI, 3.2, -0.6, 1.5, 2.1); await p.diz('capi', 'pc_perdidos'); le.faz('mostra'); await p.diz(LE, 'gondola'); dog.lulu.faz('reverencia'); await ladra(p, 'feliz', true, true); p.faz('comemora', 'capi'); await p.espera(0.8);
  } finally { fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  const { x, fecha } = monta(p), som = p.m.som, potes: THREE.Object3D[] = [];
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.5, 0.68), pr = await p.entra(PR, 0, 1.25, 0.4, 0.66); await p.entra(LE, -0.4, -0.75, 0.35, GENTE); await p.entra(TOM, 0.38, -0.85, 0.3, GENTE); await p.entra(CRI, 1.14, -0.05, -0.6, GENTE);
    const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE); cri.poe('luva'); tom.poe('escudo'); cri.humor = 'triste'; dog.lulu.jeito = 'pe'; p.camera(0, 2, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(0.8); await p.diz(CRI, 'riram'); tom.faz('nega'); cri.humor = 'feliz';
    // um sorvetão para dividir, no meio de todo mundo
    const s = emblema('sorvete'); s.scale.setScalar(0.001); s.position.set(0.74, 0.6, 0.75); p.grupo.add(s); potes.push(s); som.fx('carrilhao', 0.16, 1.2); await x.c.anima(0.5, (k) => s.scale.setScalar(Math.max(0.001, k * (1 + Math.sin(k * Math.PI) * 0.3) * 0.8))); p.brilhos(v3(0.74, 0.6, 0.75), 10);
    await p.diz('capi', 'pc_rir'); p.alegres('capi'); for (const q of [cri, tom, le]) q.faz('comemora'); capi.c.agir('comemora'); await ladra(p, 'feliz', true, true); p.coracoes(pr, 4); await p.espera(0.9);
    cri.faz('pensa'); await p.diz(CRI, 'mapa'); void p.anda(CRI, 3.2, -0.5, 1.5, 2.2); await p.espera(1); le.faz('mostra'); await p.diz(LE, 'egito'); await ladra(p, 'chama', true, true); await p.espera(0.6);
  } finally { for (const s of potes) s.removeFromParent(); fecha(); }
}
