/** As cenas do capítulo 7: o estalo que apaga o calor (e congela até a nave dele), e o cobertor dividido que acende a joia da paz. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import type { Cena } from './roteiros';
import { dobrado, flocos, manta, naveFria, treno, vale } from './islandia-pecas';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8;
function monta(p: Cena['p'], forca: number, mais: THREE.Object3D[] = []): { x: Roda; ceu: { f: number }; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -5, 14.5), v = vale(), f = flocos(60, [7, 5, 6], v3(0, 2, 0)), ceu = { f: forca }; if (mais.length) v.g.add(...mais); p.grupo.add(v.g, f.o); for (const g of [v.g, f.o]) g.traverse((o) => { o.raycast = () => {}; });
  let t = 0, vivo = true; const cai = (): void => { if (!vivo) return; const de = t; void x.c.anima(20, (k) => { t = de + k * 20; f.passa(t); v.passa(t, ceu.f); }).then(cai, () => {}); }; cai();
  return { x, ceu, fecha: () => { vivo = false; for (const g of [v.g, f.o]) { g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); } devolve(); x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;

export async function antes({ p, dog }: Cena): Promise<void> {
  const tr = treno(), co = dobrado(), nv = naveFria(); co.position.set(0, 0.22, 0.46); tr.add(co); tr.position.set(-2.1, 0, 0.6); tr.rotation.y = -0.5; tr.scale.setScalar(0.95); tr.visible = false; nv.position.set(2.1, 0, -1.9); nv.scale.setScalar(0.85); nv.visible = false;
  const { x, fecha } = monta(p, 0.45, [tr, nv]), som = p.m.som; som.toca('neve');
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.02, 1.25, 0.1, 0.66); await p.entra(LE, -0.4, -0.75, 0.15, GENTE); await p.entra(TOM, 0.42, -0.85, -0.1, GENTE); await p.entra(CRI, 3.1, -0.2, -Math.PI / 2, GENTE);
    const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); cri.poe('luva'); tom.poe('escudo'); dog.lulu.jeito = 'pe'; p.camera(0, 2.1, -1.5, 4.5, 6.3, 0, 0.03); await p.espera(0.6);
    som.fx('sopro2', 0.1, 0.8); await p.anda(CRI, 1.18, 0.1, -0.35, 1.7); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0.15); void p.diz(CRI, 'calor'); await p.espera(0.9); p.camera(0.45, 1.7, -1, 3.8, 5.2, 1, 0.03); await p.espera(1);
    void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); som.fx('vupt3', 0.2, 0.5); p.brilhos(v3(0.9, 1.6, 0.3), 10); p.camera(0, 2.1, -1.5, 4.5, 6.3, 0.8, 0.03); tom.faz('susto'); le.faz('susto'); dog.lulu.faz('sacode'); await p.espera(0.9);
    // o frio pega ele também: a nave dele aparece toda congelada
    nv.visible = true; await x.c.anima(0.45, (k) => nv.scale.setScalar(0.85 * (0.3 + 0.7 * k))); som.fx('tique', 0.24, 0.8); cri.careta = 'medo'; cri.faz('susto'); await p.espera(1); void p.anda(CRI, 3.2, -0.6, 1.5, 2.4); await p.espera(0.9); for (const a of [capi, pr]) a.olha = null;
    await p.diz('capi', 'pc_frio'); tr.visible = true; som.fx('swish', 0.2, 0.8); await x.c.anima(0.8, (k) => { tr.position.x = -4.2 + 2.1 * (1 - (1 - k) ** 3); }); le.faz('mostra'); p.camera(-0.4, 1.9, -1.3, 4.7, 6.2, 1, 0.03); await p.diz(LE, 'treno'); tom.faz('aponta', -1); await p.diz(TOM, 'cobertor'); dog.lulu.faz('pula'); await ladra(p, 'feliz', true, true); p.faz('comemora', 'capi'); await p.espera(0.8);
  } finally { pessoa(p, CRI).careta = ''; fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  const ma = manta(), { x, ceu, fecha } = monta(p, 0.7), som = p.m.som; som.toca('neve');
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.5, 0.68), pr = await p.entra(PR, 0, 1.25, 0.4, 0.66); await p.entra(LE, -0.4, -0.75, 0.35, GENTE); await p.entra(TOM, 0.38, -0.85, 0.3, GENTE); await p.entra(CRI, 1.14, -0.05, -0.5, GENTE);
    const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE), c = p.a(CRI).c.raiz; cri.poe('luva'); tom.poe('escudo'); cri.humor = 'feliz'; dog.lulu.jeito = 'pe'; ma.position.set(1.14, 0, -0.05); ma.rotation.y = -0.5; ma.scale.setScalar(1.56); p.grupo.add(ma); void c; p.camera(0, 2.1, -1.5, 4.5, 6.3, 0, 0.03); await p.espera(0.9);
    await p.diz(CRI, 'dividiram'); await p.diz('capi', 'pc_cobertor'); for (const q of [tom, le]) void q.faz('ri'); dog.lulu.faz('patinha'); await ladra(p, 'feliz', true, true); p.coracoes(pr, 4); await p.espera(0.6);
    p.camera(0.05, 1.2, -0.3, 3.4, 4.4, 1, 0.08); som.fx('estrelas', 0.18, 1.1); p.brilhos(v3(pr.c.raiz.position.x, 1, 1.1), 10); p.alegres('capi'); await p.diz('capi', 'pc_paz');
    // a aurora toma o céu inteiro, e todo mundo olha
    p.camera(0, 2.9, -2.4, 5.2, 8, 1.4, 0.02); som.fx('carrilhao', 0.16, 0.9); void x.c.anima(2, (k) => { ceu.f = 0.7 + 0.45 * k; }); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0, 0.6); await p.espera(2.6); for (const a of [capi, pr]) a.olha = null;
    p.camera(0, 2.1, -1.5, 4.5, 6.3, 1, 0.03); cri.faz('aponta', 1); await p.diz(CRI, 'baloes'); void x.c.anima(0.35, (k) => ma.scale.set(1.56 * (1 + k * 0.1), Math.max(0.01, 1.56 * (1 - k)), 1.56 * (1 + k * 0.1))).then(() => { ma.visible = false; }, () => {}); void p.anda(CRI, 3.2, -0.5, 1.5, 2.2); await p.espera(1); tom.faz('comemora'); await p.diz(TOM, 'novayork'); le.faz('pula'); dog.lulu.faz('gira'); await ladra(p, 'chama', true, true); await p.espera(0.8);
  } finally { ma.removeFromParent(); ma.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); fecha(); }
}
