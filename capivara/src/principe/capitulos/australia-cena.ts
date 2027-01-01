/** As cenas do capítulo 9: as pegadinhas que somem num estalo, a carona na bolsa, e o Crisinhe descobrindo que quem apaga o caminho também se perde. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import type { Cena } from './roteiros';
import { bolsaCheia, deserto, florMordida } from './australia-pecas';
import { buscaCanguru, Canguru } from './canguru';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8, macio = (k: number): number => k * k * (3 - 2 * k);
function monta(p: Cena['p'], pegadas: boolean, mae: Canguru, anda?: (t: number, dt: number) => void): { x: Roda; d: ReturnType<typeof deserto>; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -5, 14), d = deserto(pegadas); d.g.add(mae.raiz); p.grupo.add(d.g); d.g.traverse((o) => { o.raycast = () => {}; });
  let t = 0, vivo = true; const cai = (): void => { if (!vivo) return; const de = t; void x.c.anima(20, (k) => { const q = de + k * 20, dt = Math.min(0.05, Math.max(0, q - t)); t = q; mae.passo(dt); anda?.(t, dt); }).then(cai, () => {}); }; cai();
  return { x, d, fecha: () => { vivo = false; d.g.removeFromParent(); d.solta(); mae.solta(); d.g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m as THREE.SkinnedMesh).isSkinnedMesh) m.geometry.dispose(); }); devolve(); x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;
/** Um pulinho da mamãe até um lugar. */
const pula = (x: Roda, m: Canguru, para: THREE.Vector3, som: () => void): Promise<void> => { const de = m.raiz.position.clone(); m.agacha = 1; return x.c.anima(0.2, () => {}).then(() => { m.agacha = 0; return x.c.anima(0.42, (k) => { m.ar = k >= 1 ? -1 : k; m.raiz.position.lerpVectors(de, para, k).setY(4 * k * (1 - k) * 0.5); }); }).then(som); };

export async function antes({ p, dog }: Cena): Promise<void> {
  await buscaCanguru();   const mae = new Canguru(); mae.raiz.scale.setScalar(0.72); mae.raiz.position.set(2.9, 0, -0.35); mae.raiz.rotation.y = -0.9; const { x, d, fecha } = monta(p, true, mae), som = p.m.som; som.toca('outback');
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.02, 1.05, 0.2, 0.66); await p.entra(LE, -0.4, -0.75, 0.2, GENTE); await p.entra(TOM, 0.36, -0.95, 0.15, GENTE); await p.entra(CRI, 3.3, -0.2, -Math.PI / 2, GENTE); const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', true, true); le.extras.visorAberto = true; dog.lulu.jeito = 'pe'; p.camera(0, 2.2, -1.5, 4.5, 6.3, 0, 0.03); await p.espera(0.5);
    // ela chega pulando, procurando de um lado e do outro
    const caiu = (): void => som.fx('pouso', 0.2, 1.1); await pula(x, mae, v3(1.95, 0, -0.15), caiu); await pula(x, mae, v3(1.12, 0, 0.05), caiu); mae.raiz.rotation.y = -0.35; for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0.15); mae.olha.set(-0.9, -0.1); await p.espera(0.7); mae.olha.set(0.8, 0); await p.espera(0.7); mae.olha.set(-0.4, 0.1); await p.diz('capi', 'pc_filhote'); p.camera(0.1, 1.55, -0.4, 4.3, 5, 1, 0.02); void tom.faz('aponta', 0); dog.lulu.faz('cheira'); await p.diz(TOM, 'rastro'); mae.feliz = 1; await p.espera(0.7);
    // o estalo apaga tudo
    p.camera(0.34, 2.1, -1.5, 4.9, 6.3, 0.9, 0.03); som.fx('sopro2', 0.1, 0.9); await p.anda(CRI, 1.86, 0.5, -0.6, 2); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.55, 0.1); mae.olha.set(0.7, 0); await p.diz(CRI, 'apaga'); void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); som.fx('sopro', 0.26, 0.8); p.brilhos(v3(1.8, 1.6, 0.7), 8); await x.c.anima(1.1, (k) => d.apaga(macio(k))); void tom.faz('susto'); mae.olha.set(-0.2, -0.3); cri.faz('ri'); await p.espera(0.9); void p.anda(CRI, 3.5, -0.4, 1.5, 2.4); await p.espera(0.8);
    // a carona
    for (const a of [capi, pr]) a.olha = null; p.camera(-0.1, 1.7, -1, 4.3, 5.4, 1, 0.03); void le.faz('aponta', 0); await p.diz(LE, 'bolsa'); mae.olha.set(-0.6, -0.1); mae.feliz = 1.2; p.faz('comemora', 'capi'); dog.lulu.faz('pula'); await ladra(p, 'feliz', true, true); await p.espera(0.8);
  } finally { pessoa(p, LE).extras.visorAberto = false; fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  await buscaCanguru();   const mae = new Canguru(), filho = new Canguru(true), bolsa = bolsaCheia(0.8), flor = florMordida(); mae.raiz.scale.setScalar(0.78); mae.raiz.position.set(1.08, 0, -0.3); mae.raiz.rotation.y = -0.15; mae.abraca = 1; mae.bolsa.add(filho.raiz, bolsa); filho.raiz.position.set(0, -0.2, 0.02); filho.raiz.scale.setScalar(0.3); flor.visible = false; const { x, d, fecha } = monta(p, false, mae, (_, dt) => filho.passo(dt)), som = p.m.som; d.g.add(flor); som.toca('outback');
  try {
    const capi = await p.entra('capi', -0.1, 0.4, 0.3, 0.64), pr = await p.entra(PR, 0.62, 1.3, 0, 0.62); await p.entra(LE, -0.68, -0.8, 0.25, GENTE); await p.entra(TOM, 0.4, -1.1, 0.1, GENTE); await p.entra(CRI, -1.25, 0.25, 0.5, GENTE); const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', true, true); le.extras.visorAberto = true; cri.humor = 'triste'; dog.lulu.jeito = 'senta'; p.camera(0, 2.1, -1.5, 4.5, 6.2, 0, 0.03); await p.espera(0.9);
    p.camera(-0.15, 1.6, -0.9, 4.3, 5.3, 1, 0.03); for (const a of [capi, pr]) a.olha = new THREE.Vector2(-0.5, 0.1); mae.olha.set(-0.6, 0); await p.diz(CRI, 'conserta'); for (const a of [capi, pr]) a.olha = null; await p.diz('capi', 'pc_bondade');
    // o filhote dá uma flor para ele
    const de = v3(0.9, 0.75, 0.15), ate = v3(-0.94, 0.5, 0.66); flor.visible = true; filho.feliz = 1.2; som.fx('carrilhao', 0.18, 1.2); await x.c.anima(0.9, (k) => { flor.position.lerpVectors(de, ate, macio(k)); flor.position.y += Math.sin(k * Math.PI) * 0.7; flor.rotation.z = Math.sin(k * 8) * 0.2; }); cri.humor = 'feliz'; void cri.faz('mostra'); p.coracoes(p.a(CRI), 5); mae.feliz = 1.4; await p.espera(0.8); await p.diz(CRI, 'flor'); void tom.faz('ri'); som.fx('sopro2', 0.14, 1); void x.c.anima(0.3, (k) => flor.scale.setScalar(Math.max(0.01, 1 - k))).then(() => { flor.visible = false; }, () => {}); void p.anda(CRI, -3.4, -0.3, -1.5, 2.2); await p.espera(1);
    p.camera(0, 2.1, -1.5, 4.5, 6.2, 1, 0.03); le.voando = true; void le.faz('comemora'); await p.diz(LE, 'china'); void tom.faz('pula'); dog.lulu.jeito = 'pe'; dog.lulu.faz('gira'); await ladra(p, 'chama', true, true); await p.espera(0.8);
  } finally { const le = pessoa(p, LE); le.voando = false; le.extras.visorAberto = false; void le.poe('armadura', false, true); pessoa(p, CRI).humor = 'normal'; filho.solta(); fecha(); }
}
