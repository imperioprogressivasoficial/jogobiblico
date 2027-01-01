/** As cenas do capítulo 3: o estalo que tira a cor de Paris, e a conversa no pé da torre depois que ela volta. */
import * as THREE from 'three';
import { ESTALO, type Pessoa } from '../../gente/ator';
import { v3, type Voz } from '../../palco';
import { Roda } from '../../raposa/conto';
import { PR, ladra } from '../late';
import { limpaPouso } from '../nave';
import { parisAoLonge, torreAoLonge } from './paris-cidade';
import type { Cena } from './roteiros';
import { SemCor } from './tinta';

const LE = 'leleco' as Voz, TOM = 'tom' as Voz, CRI = 'crisinhe' as Voz, GENTE = 0.8, PI_2 = Math.PI / 2;
/** Monta a praça com a torre ao fundo. Devolve a tinta de tudo e o jeito de desmontar. */
function praca(p: Cena['p']): { x: Roda; tinta: SemCor; fecha(): void } {
  const x = new Roda(p), devolve = limpaPouso(p, 0, -4.5, 5.5), g = new THREE.Group(), t = torreAoLonge(6.6); t.position.set(0.1, 0, -5.4); g.add(parisAoLonge(true), t); p.grupo.add(g); g.traverse((o) => { o.raycast = () => {}; });
  return { x, tinta: new SemCor(g, 1.02), fecha: () => { g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); devolve(); x.fecha(); } };
}
const pessoa = (p: Cena['p'], v: Voz): Pessoa => p.a(v).c as unknown as Pessoa;

export async function antes({ p, dog }: Cena): Promise<void> {
  const { x, tinta, fecha } = praca(p), som = p.m.som; tinta.poe(1);
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.35, 0.68), pr = await p.entra(PR, 0.02, 1.25, 0.1, 0.66); await p.entra(LE, -0.4, -0.75, 0.15, GENTE); await p.entra(TOM, 0.42, -0.85, -0.1, GENTE); await p.entra(CRI, 3.1, -0.2, -PI_2, GENTE);
    const cri = pessoa(p, CRI), le = pessoa(p, LE), tom = pessoa(p, TOM); cri.poe('luva'); tom.poe('escudo'); dog.lulu.jeito = 'pe'; p.camera(0, 2.15, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(0.9);
    tom.faz('acena'); await p.diz(TOM, 'chegou');
    // ele entra de capa, estala os dedos, e a cor vai embora
    som.fx('sopro2', 0.1, 0.8); void p.diz(CRI, 'rara'); await p.anda(CRI, 1.18, 0.1, -0.35, 1.7); for (const a of [capi, pr]) a.olha = new THREE.Vector2(0.5, 0.15); await p.espera(1.1); p.camera(0.55, 1.5, -0.8, 3.3, 4.6, 1, 0.05); await p.espera(1.2);
    void cri.faz('estala'); await p.espera(ESTALO); som.fx('estalo', 0.5, 1); som.fx('vupt3', 0.2, 0.6); p.brilhos(v3(0.9, 1.6, 0.3), 10); p.camera(0, 2.15, -1.5, 4.5, 6.3, 1.1, 0.05); void x.c.anima(1.3, (k) => tinta.poe(1 - k * k * (3 - 2 * k)));
    tom.faz('susto'); le.faz('susto'); p.faz('olha', 'capi'); dog.lulu.faz('inclina'); await p.espera(1.5); for (const a of [capi, pr]) a.olha = null; await p.diz('capi', 'pc_cinza');
    cri.faz('comemora'); await p.diz(CRI, 'sobe'); void p.anda(CRI, 3.2, -0.6, 1.5, 2.1); await p.espera(0.7); p.vira('capi', 0.2);
    le.poe('armadura'); som.fx('carrilhao', 0.16, 1.3); p.brilhos(v3(-0.5, 1.5, -0.4), 8); le.faz('mostra'); await p.diz(LE, 'plano'); tom.faz('aponta', -1); await p.diz(TOM, 'vai'); dog.lulu.faz('reverencia'); await ladra(p, 'feliz', true, true); p.faz('comemora', 'capi'); await p.espera(0.8);
  } finally { fecha(); }
}
export async function depois({ p, dog }: Cena): Promise<void> {
  const { tinta, fecha } = praca(p), som = p.m.som; tinta.poe(1);
  try {
    const capi = await p.entra('capi', -1.2, 0.1, 0.5, 0.68), pr = await p.entra(PR, 0, 1.25, 0.55, 0.66); await p.entra(LE, -0.4, -0.75, 0.35, GENTE); await p.entra(TOM, 0.38, -0.85, 0.3, GENTE); await p.entra(CRI, 1.14, -0.05, -0.6, GENTE);
    const cri = pessoa(p, CRI), tom = pessoa(p, TOM), le = pessoa(p, LE); cri.poe('luva'); tom.poe('escudo'); le.poe('armadura'); cri.humor = 'triste'; dog.lulu.jeito = 'pe'; p.camera(0, 2.15, -1.5, 4.5, 6.3, 0, 0.05); await p.espera(0.8);
    await p.diz(CRI, 'obrigado'); tom.faz('aponta', -1); await p.diz(TOM, 'medo'); cri.humor = 'normal'; void p.anda(PR, 0.5, 1, 0.9, 1.6); await p.espera(0.6); await ladra(p, 'duas', true, true); p.coracoes(pr, 4);
    p.camera(0.1, 1.1, -0.2, 3.3, 4.2, 1, 0.08); p.alegres('capi'); som.fx('estrelas', 0.18, 1.1); p.brilhos(v3(pr.c.raiz.position.x, 1, 0.5), 10); await p.diz('capi', 'pc_amor'); p.faz('palmas', 'capi');
    p.camera(0, 2.15, -1.5, 4.5, 6.3, 1, 0.05); cri.faz('pensa'); await p.diz(CRI, 'presente'); void p.anda(CRI, 3.2, -0.5, 1.5, 2.2); await p.espera(1.1); tom.faz('nega');
    le.faz('mostra'); som.fx('tique', 0.4, 1.6); await p.diz(LE, 'veneza'); capi.c.agir('comemora'); tom.faz('comemora'); await ladra(p, 'chama', true, true); await p.espera(0.6);
  } finally { fecha(); }
}
