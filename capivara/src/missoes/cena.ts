/** O começo e o fim de cada missão grande no palquinho: quem pede ajuda chega com o problema, e no fim todo mundo comemora em volta da coisa que deu certo. */
import * as THREE from 'three';
import { bandeirinhas } from '../brigas/coisas';
import { Cena } from '../brigas/cena';
import type { Briga } from '../brigas/lista';
import { solta3D } from '../festas/obra';
import { deCasa, sorte, v3, type Palco } from '../palco';
import { coisa } from './coisas';
import { especial } from './dados';
import type { Grande } from './lista';

const TAM = 0.61;
/** A coisa fica na frente, no meio dos dois, sem encostar em ninguém. */
const MEIO = v3(0, 0, 0.62);
async function arma(p: Palco, g: Grande, x: number): Promise<{ c: Cena; o: THREE.Object3D }> {
  p.cenario.veste(g.onde === 'praia' ? 'praia' : 'campo');
  await p.entra('capi', 2.9, 0.05, -1.2);
  await p.entra(g.quem, x, 0.05, 1.2, deCasa(g.quem) ? undefined : TAM);
  const c = new Cena(p, { a: g.quem, b: 'capi', jeito: 'conversa' } as unknown as Briga), o = coisa(g.coisa);
  if (g.onde === 'praca') c.poe(bandeirinhas(), 0, 0, 0);
  c.longe(0, 2.95);
  return { c, o };
}
/** No pedido a coisa ainda não está ali: aparece clarinha, como um pensamento. */
function pensada(o: THREE.Object3D): () => void {
  const novos: THREE.Material[] = [];
  o.traverse((x) => { const q = x as THREE.Mesh; if (!q.isMesh) { if ((x as THREE.Points).isPoints) x.visible = false; return; } const m = (q.material as THREE.Material).clone(); m.transparent = true; m.opacity = 0.5; q.material = m; q.castShadow = false; q.renderOrder = 5; novos.push(m); });
  return () => novos.forEach((m) => m.dispose());
}
/** Quem precisa de ajuda chega, conta o problema, e os dois saem correndo para resolver. */
export async function pedido(p: Palco, g: Grande): Promise<void> {
  const jeito = g.nivel % 4, q = g.quem, { c, o } = await arma(p, g, jeito === 1 ? -0.92 : -2.9), { som } = p.m, limpa = pensada(o);
  try {
    const a = p.a(q);
    c.poe(o, MEIO.x, 0, MEIO.z);
    a.c.careta = 'aflito';
    if (jeito === 0) { // procura de um lado e do outro
      o.visible = false;
      await p.anda(q, -0.5, 0.2, 0.3, 1.9);
      for (const w of [-0.9, 0.9]) { p.vira(q, w); som.fx('mato1', 0.2); await p.espera(0.55); }
      await Promise.all([p.anda(q, -0.92, 0.05, 0.9), p.anda('capi', 0.92, 0.05, -0.9, 1.7)]);
      o.visible = true; c.brota(o); som.fx('pop1', 0.3, 0.9);
    } else if (jeito === 1) { // já está ali, sem saber o que fazer
      p.vira(q, 0.35);
      await p.espera(0.5);
      await p.anda('capi', 0.92, 0.05, -0.9, 1.6);
    } else if (jeito === 2) { // passa correndo, volta e para
      o.visible = false;
      await p.anda('capi', 0.92, 0.05, -0.3, 1.6);
      await p.anda(q, 0.1, 1.05, 1.2, 2.5);
      som.fx('vupt2', 0.3);
      await p.anda(q, -0.92, 0.05, 0.9, 2.3);
      o.visible = true; c.brota(o); som.fx('pop1', 0.3, 0.9);
    } else await Promise.all([p.anda(q, -0.92, 0.05, 0.9, 1.9), p.anda('capi', 0.92, 0.05, -0.9, 1.5)]); // chegam juntos
    // o pensamento flutua enquanto a história é contada
    let t = 0; c.quadro = (dt) => { t += dt; o.position.y = 0.12 * Math.min(1, t) + Math.sin(t * 2.2) * 0.04; o.rotation.y = Math.sin(t * 1.4) * 0.16; if (Math.random() < dt * 1.6) p.brilhos(v3(sorte(0.5), 0.3 + Math.random() * 0.5, MEIO.z), 1); };
    p.vira(q, 0.42); p.vira('capi', -0.8);
    await p.diz(q, `mi${g.nivel}`);
    p.vira(q, 0.9); p.vira('capi', -0.35);
    a.c.careta = '';
    p.a('capi').c.agir('comemora');
    await p.diz('capi', 'mi_vamos');
    p.alegres(q, 'capi');
    som.fx('vupt1', 0.3);
    p.poeira(v3(0.92, 0, 0.1), 4);
    c.quadro = null; void c.some(o, 0.3).catch(() => 0);
    await Promise.all([p.anda('capi', 3.3, 0.3, 1.3, 2.7), p.anda(q, 3.1, -0.15, 1.3, 2.6)]);
  } finally { c.fecha(); solta3D(o); limpa(); p.cenario.veste('campo'); }
}
/** Deu certo: a coisa aparece inteira e brilhando, quem pediu agradece, e tem abraço, dança e papel picado. */
export async function agradece(p: Palco, g: Grande): Promise<void> {
  const q = g.quem, { c, o } = await arma(p, g, -2.9), { som } = p.m, n = g.nivel % 3, todos = [q, 'capi'] as const;
  try {
    p.alegres(...todos);
    await Promise.all([p.anda(q, -0.92, 0.05, 0.5, 2), p.anda('capi', 0.92, 0.05, -0.5, 2)]);
    c.poe(o, MEIO.x, 0, MEIO.z); c.brota(o, 0.5);
    som.brilho(); p.brilhos(v3(0, 0.5, MEIO.z), 14);
    let t = 0; c.quadro = (dt) => { t += dt; o.position.y = Math.abs(Math.sin(t * 2.4)) * 0.07; o.rotation.y = Math.sin(t * 1.3) * 0.35; if (Math.random() < dt * 2.2) p.brilhos(v3(sorte(0.7), 0.4 + Math.random() * 0.4, MEIO.z), 1); };
    p.faz('comemora', ...todos);
    await p.espera(0.9);
    p.vira(q, 0.42); p.vira('capi', -0.6);
    await p.diz(q, `mi${g.nivel}f`);
    // o abraço é atrás da coisa, para nada passar por dentro dela
    await Promise.all([p.anda(q, -0.41, -0.45, 1.15), p.anda('capi', 0.41, -0.45, -1.15)]);
    p.faz('abraca', ...todos); som.fx('esponja', 0.3, 0.9);
    for (let k = 0; k < 2; k++) { await p.espera(0.6); p.coracoes(p.a(q), 3); p.coracoes(p.a('capi'), 3); }
    await Promise.all([p.anda(q, -0.86, -0.1, 0.2), p.anda('capi', 0.86, -0.1, -0.2)]);
    p.confete(); som.festa();
    p.faz((['danca', 'gira', 'palmas'] as const)[n], q); p.faz('danca', 'capi');
    await p.espera(especial(g.nivel) ? 1.4 : 2);
    if (especial(g.nivel)) { p.confete(); p.brilhos(v3(0, 1.4, 0), 18); await p.espera(1.4); }
  } finally { c.fecha(); solta3D(o); p.cenario.veste('campo'); }
}
