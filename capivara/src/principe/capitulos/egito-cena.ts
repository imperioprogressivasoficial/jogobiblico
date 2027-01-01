/** As cenas do capítulo 5: o estalo que apaga a pirâmide, e a risada de todo mundo do lado de fora. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import { deserto, lanterna } from './egito-pecas';
import type { Cena } from './roteiros';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8;
function monta(p: Cena['p']): { x: Roda; ponta: THREE.Object3D; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -5, 11), { g, ponta } = deserto(); p.grupo.add(g); g.traverse((o) => { o.raycast = () => {}; });
  return { x, ponta, fecha: () => { g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); devolve(); x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;

export async function antes({ p, dog }: Cena): Promise<void> {
  const { x, ponta, fecha } = monta(p), som = p.m.som, luz = lanterna();
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.02, 1.25, 0.1, 0.66); await p.entra(LE, -0.4, -0.75, 0.15, GENTE); await p.entra(TOM, 0.42, -0.85, -0.1, GENTE); await p.entra(CRI, 3.1, -0.2, -Math.PI / 2, GENTE);
    const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); cri.poe('luva'); tom.poe('escudo'); dog.lulu.jeito = 'pe'; p.camera(0, 2, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(1);
    som.fx('sopro2', 0.1, 0.8); await p.anda(CRI, 1.18, 0.1, -0.35, 1.7); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0.15); void p.diz(CRI, 'apaga'); await p.espera(0.9); p.camera(0.45, 1.7, -1, 3.8, 5.2, 1, 0.05); await p.espera(1);
    void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); som.fx('vupt3', 0.2, 0.6); p.brilhos(v3(0.9, 1.6, 0.3), 10); p.camera(0, 2.3, -1.9, 4.9, 6.9, 0.8, 0.05); const s = ponta.scale.x; await x.c.anima(0.7, (k) => ponta.scale.setScalar(Math.max(0.001, s * (1 - k * k)))); ponta.visible = false;
    tom.faz('susto'); le.faz('susto'); dog.lulu.faz('inclina'); await p.espera(0.9); cri.faz('comemora'); await p.espera(1.6); void p.anda(CRI, 3.2, -0.6, 1.5, 2.1); for (const a of [capi, pr]) a.olha = null; p.camera(0, 2, -1.5, 4.5, 6.3, 1, 0.05);
    await p.diz('capi', 'pc_escuro'); luz.scale.setScalar(0.001); luz.position.set(-0.72, 0.78, 0.35); p.grupo.add(luz); som.fx('carrilhao', 0.14, 1.3); void x.c.anima(0.4, (k) => luz.scale.setScalar(Math.max(0.001, 1.7 * k * (1 + Math.sin(k * Math.PI) * 0.3)))); le.faz('mostra'); await p.diz(LE, 'lanterna'); tom.faz('aponta', -1); await p.diz(TOM, 'mao');
    dog.lulu.faz('reverencia'); await ladra(p, 'feliz', true, true); p.faz('comemora', 'capi'); await p.espera(0.8);
  } finally { luz.removeFromParent(); fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  const { fecha } = monta(p), som = p.m.som;
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.5, 0.68), pr = await p.entra(PR, 0, 1.25, 0.4, 0.66); await p.entra(LE, -0.4, -0.75, 0.35, GENTE); await p.entra(TOM, 0.38, -0.85, 0.3, GENTE); await p.entra(CRI, 1.14, -0.05, -0.6, GENTE);
    const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE); cri.poe('luva'); tom.poe('escudo'); cri.humor = 'feliz'; dog.lulu.jeito = 'pe'; p.camera(0, 2, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(0.8);
    void cri.faz('ri'); await p.espera(0.9); await p.diz(CRI, 'ri'); for (const q of [tom, le]) void q.faz('ri'); capi.c.agir('comemora'); await ladra(p, 'feliz', true, true); p.coracoes(pr, 4); await p.espera(0.8);
    p.camera(0.05, 1.2, -0.3, 3.4, 4.4, 1, 0.08); som.fx('estrelas', 0.18, 1.1); p.brilhos(v3(pr.c.raiz.position.x, 1, 1.1), 10); p.alegres('capi'); await p.diz('capi', 'pc_alegria'); p.faz('palmas', 'capi');
    p.camera(0, 2, -1.5, 4.5, 6.3, 1, 0.05); cri.faz('aponta', 1); await p.diz(CRI, 'japao'); void p.anda(CRI, 3.2, -0.5, 1.5, 2.2); await p.espera(1); le.faz('comemora'); await p.diz(LE, 'japao'); dog.lulu.faz('gira'); await ladra(p, 'chama', true, true); await p.espera(0.8);
  } finally { fecha(); }
}
