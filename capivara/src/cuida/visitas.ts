/** Quem aparece quando um cômodo enche de sujeira: como é a visita, o jogo dela e o que ela ensina. */
import * as THREE from 'three';
import type { Palco } from '../palco';
import type { Comodo, Visitante } from './dados';
import type { Idade } from './base';
import { germe, mexeRato, rato } from './pecas';
import { espelhinho, formiga, poeirinha } from './miudos';
import { JogoRato } from './rato';
import { JogoGermes } from './germes';
import { JogoFormigas } from './formigas';
import { JogoPoeira } from './poeira';
import { JogoEspelho } from './espelho';

export type Jogo = JogoRato | JogoGermes | JogoFormigas | JogoPoeira | JogoEspelho;
interface Ficha { em: Comodo; foto: string; texto: string; fala: string; titulo: string; licao: string; /** Põe a visita no cômodo e devolve o balanço dela. */ chega(g: THREE.Group): (t: number, dt: number) => void; jogo(p: Palco, idade: Idade, foto: string): Jogo }
const poe = (g: THREE.Group, o: THREE.Object3D, x: number, y: number, z: number, tam: number, giro = 0) => { o.position.set(x, y, z); o.scale.setScalar(tam); o.rotation.y = giro; g.add(o); return o; };
export const VISITAS: Record<Visitante, Ficha> = {
  rato: {
    em: 'cozinha', foto: 'cu_rato', texto: 'Ajudar o ratinho', fala: 'cu_visita', titulo: 'Cozinha limpinha!', licao: 'Comida guardada e chão limpo: o ratinho fica na toca dele.',
    chega: (g) => { const r = rato(); poe(g, r.g, -0.84, 0.02, 1.0, 0.72, 0.5); return (t) => mexeRato(r, t, 0, Math.max(0, Math.sin(t * 0.8))); }, jogo: (p, i, f) => new JogoRato(p, i, f),
  },
  formigas: {
    em: 'cozinha', foto: 'cu_formiga', texto: 'Ajudar as formigas', fala: 'cu_f_chega', titulo: 'Todas no formigueiro!', licao: 'Provérbios 6 fala da formiga: ela trabalha sem ninguém mandar.',
    chega: (g) => {
      const l = [0, 1, 2, 3, 4].map((i) => ({ o: poe(g, formiga(i), 0, 0.03, 0, 0.9), i }));
      return (t) => l.forEach(({ o, i }) => { const a = t * 0.45 - i * 0.5; o.position.set(-0.84 + Math.sin(a) * 0.26, 0.03 + Math.abs(Math.sin(t * 9 + i)) * 0.012, 0.78 + Math.cos(a) * 0.3); o.rotation.y = a + Math.PI / 2; });
    }, jogo: (p, i, f) => new JogoFormigas(p, i, f),
  },
  germes: {
    em: 'banho', foto: 'cu_germe', texto: 'Lavar as bactérias', fala: 'cu_bichos', titulo: 'Tudo limpinho!', licao: 'Água, sabão e 20 segundos: as bactérias vão embora.',
    chega: (g) => {
      const l = [0, 1, 2, 3].map((i) => { const x = germe(i === 3, i); poe(g, x.g, [-0.98, 1.0, 0.5, -0.5][i], [1.18, 1.2, 1.12, 1.1][i], [0.62, 0.55, 1.05, 1.08][i], 0.72); return { x, y: x.g.position.y }; });
      return (t, dt) => l.forEach(({ x, y }, i) => { x.g.position.y = y + Math.sin(t * 3 + i * 1.7) * 0.06; x.pontas.rotation.z += dt * 0.7; x.corpo.rotation.z = Math.sin(t * 2.2 + i) * 0.13; });
    }, jogo: (p, i, f) => new JogoGermes(p, i, f),
  },
  espelho: {
    em: 'banho', foto: 'cu_espelho', texto: 'Escrever no espelho', fala: 'cu_e_chega', titulo: 'Espelho brilhando!', licao: 'Quem escreve um pouquinho todo dia escreve cada vez melhor.',
    chega: (g) => { const o = poe(g, espelhinho(), -0.92, 1.0, 0.72, 0.62, 0.32); return (t) => { o.position.y = 1.0 + Math.sin(t * 1.8) * 0.03; o.rotation.z = Math.sin(t * 1.3) * 0.05; }; }, jogo: (p, i, f) => new JogoEspelho(p, i, f),
  },
  poeira: {
    em: 'quarto', foto: 'cu_poeira', texto: 'Achar os pares', fala: 'cu_p_chega', titulo: 'Quarto arrumado!', licao: 'Cada coisa no seu lugar: assim fica fácil de achar.',
    chega: (g) => {
      const l = [[-0.92, 0.3, 0.5, 1.15], [-0.74, 1.0, 0.2, 0.8], [0.98, 0.42, -0.5, 1.0]].map(([x, z, r, s], i) => { const f = poeirinha(i); poe(g, f.g, x, 0.03, z, s, r); return f; });
      return (t) => l.forEach((f, i) => { const s = Math.sin(t * 3.1 + i * 1.8); f.corpo.scale.set(1 - s * 0.03, 1 + s * 0.045, 1 - s * 0.03); f.corpo.position.y = Math.max(0, Math.sin(t * 1.4 + i * 2.2) - 0.8) * 0.9; });
    }, jogo: (p, i, f) => new JogoPoeira(p, i, f),
  },
};
/** As fotos dos botões que nascem destes modelos. */
export const FOTOS_VISITAS = ['cu_formiga', 'cu_poeira', 'cu_espelho'];
export const retratosVisitas = (so?: string[]): [string, THREE.Object3D, number, number][] => FOTOS_VISITAS.filter((x) => !so || so.includes(x)).map((x) => [x, x === 'cu_formiga' ? formiga(0) : x === 'cu_poeira' ? poeirinha(0).g : espelhinho(), x === 'cu_formiga' ? 0.55 : 0.2, x === 'cu_formiga' ? 0.25 : 0.06]);
