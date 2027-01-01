/** As cenas do capítulo 6: o estalo que cala a música, e o Crisinhe que tropeça na capa e é chamado para dançar junto. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import type { Cena } from './roteiros';
import { petalas, praca } from './toquio-pecas';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8;
function monta(p: Cena['p']): { x: Roda; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -5, 11), g = praca(), f = petalas(40, [7, 5, 6], v3(0, 2, -1)); p.grupo.add(g, f.o); g.traverse((o) => { o.raycast = () => {}; }); let t = 0, vivo = true; const cai = (): void => { if (!vivo) return; const de = t; void x.c.anima(20, (k) => f.passa((t = de + k * 20))).then(cai, () => {}); }; cai();
  return { x, fecha: () => { vivo = false; f.o.removeFromParent(); f.o.geometry.dispose(); g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); devolve(); x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;

export async function antes({ p, dog }: Cena): Promise<void> {
  const { fecha } = monta(p), som = p.m.som; som.toca('festival'); som.destaque(1);
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.02, 1.25, 0.1, 0.66); await p.entra(LE, -0.4, -0.75, 0.15, GENTE); await p.entra(TOM, 0.42, -0.85, -0.1, GENTE); await p.entra(CRI, 3.1, -0.2, -Math.PI / 2, GENTE);
    const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); cri.poe('luva'); tom.poe('escudo'); dog.lulu.jeito = 'pe'; p.camera(0, 2, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(0.5);
    // a festa já começou quando a cena abre
    capi.c.agir('danca'); le.faz('comemora'); tom.faz('pula'); dog.lulu.faz('gira'); await p.espera(1.9); som.fx('sopro2', 0.1, 0.8); await p.anda(CRI, 1.18, 0.1, -0.35, 1.7); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0.15); void p.diz(CRI, 'cala'); await p.espera(0.9); p.camera(0.45, 1.7, -1, 3.8, 5.2, 1, 0.05); await p.espera(1);
    void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); som.fx('vupt3', 0.2, 0.5); som.destaque(0.0001); p.brilhos(v3(0.9, 1.6, 0.3), 10); p.camera(0, 2, -1.5, 4.5, 6.3, 0.8, 0.05); tom.faz('susto'); le.faz('susto'); dog.lulu.faz('inclina'); await p.espera(1.2); cri.faz('comemora'); await p.espera(1.5);
    void p.anda(CRI, 3.2, -0.6, 1.5, 2.1); for (const a of [capi, pr]) a.olha = null; await p.diz('capi', 'pc_som'); tom.faz('mostra'); await p.diz(TOM, 'tambor'); som.fx('taiko1', 0.5, 1); som.fx('taiko2', 0.5, 1, 0.4); som.fx('taiko3', 0.5, 1, 0.8); dog.lulu.faz('pula'); await ladra(p, 'feliz', true, true); p.faz('comemora', 'capi'); await p.espera(0.8);
  } finally { som.destaque(1); fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  const { x, fecha } = monta(p), som = p.m.som; som.toca('festival');
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.4, 0.68), pr = await p.entra(PR, -0.25, 1.2, 0.5, 0.66); await p.entra(LE, -0.45, -0.75, 0.3, GENTE); await p.entra(TOM, 0.3, -0.95, 0.3, GENTE); await p.entra(CRI, 1.05, 0, -0.3, GENTE);
    const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE), c = p.a(CRI).c.raiz; cri.poe('luva'); tom.poe('escudo'); cri.humor = 'feliz'; dog.lulu.jeito = 'pe'; p.camera(0, 2, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(0.7);
    // ele roda, pisa na capa e cai sentado
    const a0 = c.rotation.y, y0 = c.position.y; som.fx('vupt2', 0.24, 1); await x.c.anima(0.9, (k) => { c.rotation.y = a0 + k * k * Math.PI * 4; c.position.y = y0 + Math.sin(k * Math.PI) * 0.22; }); c.rotation.y = a0; som.fx('boing', 0.3, 0.9); void x.c.anima(0.5, (k) => { c.rotation.x = -0.34 * Math.sin(Math.min(1, k * 1.2) * Math.PI); c.position.y = y0; }).then(() => { c.rotation.x = 0; }, () => {}); cri.careta = 'medo'; cri.faz('susto'); p.brilhos(v3(1.05, 0.3, 0.2), 8); await p.diz(CRI, 'tropeca'); cri.careta = ''; cri.humor = 'triste';
    for (const q of [capi, pr]) q.olha = new THREE.Vector2(0.5, 0.1); await p.anda(PR, 0.5, 0.95, 0.9, 1.3); dog.lulu.faz('patinha'); await ladra(p, 'chama', true, true); await p.diz('capi', 'pc_juntos'); cri.humor = 'feliz'; await p.diz(CRI, 'danca'); for (const q of [capi, pr]) q.olha = null;
    // todo mundo dança junto
    p.coracoes(pr, 4); p.camera(0, 1.9, -1.3, 4.3, 5.9, 1, 0.1); capi.c.agir('danca'); for (const [q, g] of [[cri, 'pula'], [tom, 'comemora'], [le, 'pula']] as const) void q.faz(g); dog.lulu.faz('gira'); for (let i = 0; i < 4; i++) som.fx(`taiko${(i % 3) + 1}`, 0.4, 1, i * 0.4); await p.espera(1.7); for (const [q, g] of [[cri, 'comemora'], [tom, 'pula'], [le, 'comemora']] as const) void q.faz(g); dog.lulu.faz('pula'); p.brilhos(v3(0, 1.8, 0.4), 14); await p.espera(2);
    cri.faz('aponta', 1); await p.diz(CRI, 'frio'); void p.anda(CRI, 3.2, -0.5, 1.5, 2.2); await p.espera(0.9); le.faz('susto'); await p.diz(LE, 'islandia'); await ladra(p, 'duas', true, true); await p.espera(0.7);
  } finally { fecha(); }
}
