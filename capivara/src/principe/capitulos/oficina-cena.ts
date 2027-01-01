/** As cenas do capítulo 11: onde o Príncipe nasceu, a estrela que o Crisinhe achou que não existia, e o robô que ficou sozinho no castelo. */
import * as THREE from 'three';
import type { Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { ceuPintado } from '../../sonhos/base';
import { PR, ladra } from '../late';
import type { Cena } from './roteiros';
import { CORES_CEU, espaco, estrelaAmiga, estrelaTriste, pote, salao } from './oficina-pecas';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8, macio = (k: number): number => k * k * (3 - 2 * k);
function monta(p: Cena['p'], anda?: (t: number) => void): { x: Roda; f: ReturnType<typeof salao>; g: THREE.Group; fecha(): void } {
  const x = new Roda(p), casa = p.cenario.g.children.filter((o) => o.visible), f = salao(), e = espaco(), g = new THREE.Group(), ceu = new THREE.Mesh(new THREE.PlaneGeometry(140, 62), new THREE.MeshBasicMaterial({ map: ceuPintado([...CORES_CEU]), fog: false, toneMapped: false })); ceu.position.set(0, 4, -47); e.g.position.y = 3; e.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && 'fog' in m && m.fog) { const b = m.clone(); b.onBeforeCompile = m.onBeforeCompile; b.customProgramCacheKey = m.customProgramCacheKey; b.fog = false; (o as THREE.Mesh).material = b; } }); g.add(ceu, e.g, f.g); for (const o of casa) o.visible = false; p.grupo.add(g); g.traverse((o) => { o.raycast = () => {}; });
  let t = 0, vivo = true; const cai = (): void => { if (!vivo) return; const de = t; void x.c.anima(20, (k) => { const q = de + k * 20, dt = Math.min(0.05, Math.max(0, q - t)); t = q; e.passo(t); f.rodas.forEach((r, i) => { r.rotation.z += dt * (i % 2 ? -0.7 : 0.55); }); (f.portal.material as THREE.ShaderMaterial).uniforms.t.value = t; anda?.(t); }).then(cai, () => {}); }; cai();
  return { x, f, g, fecha: () => { vivo = false; g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.name !== 'obra') m.geometry.dispose(); }); for (const o of casa) o.visible = true; x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;

export async function antes({ p, dog }: Cena): Promise<void> {
  const fa = pote(), { x, g, fecha } = monta(p), som = p.m.som; fa.visible = false; g.add(fa); som.toca('oficina');
  try {
    const capi = await p.entra('capi', -1.18, 0.35, 0.35, 0.66), pr = await p.entra(PR, 0.16, 1.1, 0, 0.62); await p.entra(LE, -0.3, -0.45, 0.1, GENTE); await p.entra(TOM, 0.58, -0.5, -0.05, GENTE); await p.entra(CRI, 1.42, 0.1, -0.45, GENTE); const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', true, true); le.extras.visorAberto = true; cri.humor = 'triste'; dog.lulu.jeito = 'pe'; p.camera(0, 2.5, -1.2, 4.7, 7.4, 0, 0.03); await p.espera(0.6);
    p.faz('olha', 'capi'); await p.diz('capi', 'pc_oficina');
    // o pote com a faísca de carinho
    p.camera(-0.1, 1.75, -0.6, 4.3, 5.4, 1, 0.02); void le.faz('mostra'); fa.visible = true; som.fx('estrelas', 0.16, 1.2); const de = v3(-1.3, 1.5, -0.9), ate = v3(-0.44, 0.72, 1.35); void x.c.anima(1.3, (k) => { fa.position.lerpVectors(de, ate, macio(k)); fa.position.y += Math.sin(k * Math.PI) * 0.45; fa.scale.setScalar(1.7); }).catch(() => {}); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.1, 0.4); await p.diz(LE, 'nasceu'); p.coracoes(p.a(PR), 5); await ladra(p, 'feliz', true, true); void x.c.anima(0.5, (k) => { fa.scale.setScalar(1.7 * (1 - k) + 0.001); }).then(() => { fa.visible = false; }, () => {});
    // a lente está apagada, e ele acha que ninguém pensou nele
    for (const a of [capi, pr]) a.olha = new THREE.Vector2(0, 0.6); p.camera(0, 2.6, -1.4, 4.7, 7.4, 1, 0.03); void tom.faz('aponta', 0); await p.diz(TOM, 'portal'); p.camera(0.6, 1.5, -0.4, 3.9, 4.6, 1, 0.02); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.6, 0.1); void cri.faz('pensa'); await p.diz(CRI, 'estrela'); await p.espera(0.5); dog.lulu.faz('inclina'); await ladra(p, 'triste', true, true); p.camera(0, 2.5, -1.2, 4.7, 7.2, 1, 0.02); for (const a of [capi, pr]) a.olha = null; p.faz('comemora', 'capi'); void le.faz('comemora'); dog.lulu.faz('pula'); await p.espera(1.1);
  } finally { pessoa(p, LE).extras.visorAberto = false; pessoa(p, CRI).humor = 'normal'; fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  const so = estrelaTriste(), sua = estrelaAmiga(0xc79cff, 0.42); let k0 = 0; const { x, f, g, fecha } = monta(p, (t) => { sua.rotation.set(0, Math.sin(t * 1.3) * 0.35, Math.sin(t * 1.9) * 0.1); (f.portal.material as THREE.ShaderMaterial).uniforms.k.value = k0; }), som = p.m.som; so.removeFromParent(); sua.position.set(0, 3.25, -1.7); g.add(sua); som.toca('oficina');
  try {
    const capi = await p.entra('capi', 0.16, 0.45, 0.05, 0.64), pr = await p.entra(PR, 0.96, 1.05, -0.25, 0.6); await p.entra(LE, -0.56, -0.5, -0.2, GENTE); await p.entra(TOM, 0.9, -0.55, -0.1, GENTE); await p.entra(CRI, -1.46, 0.15, 0.4, GENTE); const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE); void cri.poe('luva'); void tom.poe('escudo'); void le.poe('armadura', true, true); le.extras.visorAberto = true; cri.humor = 'triste'; dog.lulu.jeito = 'senta'; p.camera(0, 2.5, -1.2, 4.7, 7.4, 0, 0.03); await p.espera(0.8);
    p.camera(-0.35, 1.6, -0.5, 4.1, 5, 1, 0.02); for (const a of [capi, pr]) a.olha = new THREE.Vector2(-0.6, 0.1); await p.diz(CRI, 'confessa'); void le.faz('mostra'); await p.diz(LE, 'sempre'); p.camera(-0.1, 2.5, -1.2, 4.6, 7.2, 1, 0.03); cri.humor = 'feliz'; void cri.faz('susto'); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0, 0.7); void x.c.anima(1, (k) => { sua.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.4); }).catch(() => {}); som.fx('carrilhao', 0.2, 1.1); p.brilhos(v3(0, 3.25, -1.3), 10); await p.espera(1.2);
    p.camera(-0.15, 1.7, -0.6, 4.3, 5.3, 1, 0.02); for (const a of [capi, pr]) a.olha = new THREE.Vector2(-0.5, 0.1); await p.diz('capi', 'pc_amado'); p.coracoes(p.a(CRI), 5); void tom.faz('ri'); await ladra(p, 'feliz', true, true); cri.humor = 'normal'; cri.careta = 'medo'; await p.diz(CRI, 'robo'); cri.careta = '';
    // o portal do castelo se abre
    som.fx('sopro', 0.22, 0.8); f.portal.visible = true; p.camera(0, 2.6, -1.3, 4.7, 7.5, 1, 0.04); void x.c.anima(1.3, (k) => { k0 = macio(k); sua.scale.setScalar(Math.max(0.001, 1 - k)); }).catch(() => {}); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0, 0.6); void tom.faz('susto'); await p.espera(1); dog.lulu.jeito = 'pe'; le.voando = true; void le.faz('comemora'); p.faz('comemora', 'capi'); dog.lulu.faz('pula'); await ladra(p, 'chama', true, true); await p.espera(0.9);
  } finally { const le = pessoa(p, LE), c = pessoa(p, CRI); le.voando = false; le.extras.visorAberto = false; void le.poe('armadura', false, true); c.humor = 'normal'; c.careta = ''; fecha(); }
}
