/** A árvore do fruto do Espírito (Gálatas 5:22): cada jeito bonito de agir no jogo faz nascer um fruto. */
import * as THREE from 'three';
import type { Estado } from '../dados';
import { cesta, v3 } from '../palco';
import type { MesaFe } from './fe';
import { GALHOS, arvoreFruto, botao, faz, fruto } from './pecas';
import type { Teatro } from './teatro';

const HOJE = () => new Date().toLocaleDateString('pt-BR');
const sentidos = (e: Estado) => Object.values(e.sentiu).reduce((a, b) => a + (Number(b) || 0), 0);
interface Fruto { id: string; nome: string; /** O que a criança faz para ele nascer. */ como: string; cor: number; fez(e: Estado, feitos: string[], viu: string[]): boolean }
export const FRUTOS: Fruto[] = [
  { id: 'amor', nome: 'Amor', como: 'Faça carinho na capibara', cor: 0xe5534b, fez: (_, __, v) => v.includes('carinho') },
  { id: 'alegria', nome: 'Alegria', como: 'Cante na igreja', cor: 0xf7b32c, fez: (_, f) => f.includes('musica') },
  { id: 'paz', nome: 'Paz', como: 'Ore com ela', cor: 0x8fc7ea, fez: (e, _, v) => v.includes('orou') || e.orou === HOJE() },
  { id: 'paciencia', nome: 'Paciência', como: 'Faça uma lição ou uma roupinha', cor: 0xb18be0, fez: (_, f) => f.some((x) => x === 'conta' || x === 'letra' || x === 'atelie') },
  { id: 'gentileza', nome: 'Gentileza', como: 'Cuide de um filhotinho', cor: 0xf58db0, fez: (_, f) => f.some((x) => x.startsWith('pet_')) },
  { id: 'bondade', nome: 'Bondade', como: 'Ajude um amigo', cor: 0xf0823e, fez: (_, f) => f.some((x) => x.startsWith('ajuda_')) },
  { id: 'fe', nome: 'Fé', como: 'Ouça uma história da Bíblia', cor: 0xf4dc5a, fez: (_, f) => f.some((x) => x.startsWith('historia_')) },
  { id: 'mansidao', nome: 'Mansidão', como: 'Acalme um sentimento', cor: 0x62bfae, fez: (e) => sentidos(e) > e.fe.sentidos },
  { id: 'dominio', nome: 'Domínio próprio', como: 'Tome banho e durma na hora certa', cor: 0x6f8fe0, fez: (_, __, v) => v.includes('limpou') || v.includes('dormiu') },
];
/** Cada jeito dá um fruto por dia; o que já nasceu fica na árvore até a colheita. */
export function passaFrutos(m: MesaFe): void {
  const { e } = m, dia = HOJE(), f = e.fe;
  // guardado estragado não derruba a árvore
  for (const k of ['frutos', 'novos'] as const) if (f[k].some((x) => !FRUTOS.some((y) => y.id === x))) f[k] = f[k].filter((x) => FRUTOS.some((y) => y.id === x));
  marca(e);
  const [feitos, viu] = e.hoje.dia === dia ? [e.hoje.feitos, e.hoje.viu ?? []] : [[], []];
  for (const x of FRUTOS) {
    if (f.frutos.includes(x.id) || f.dias[x.id] === dia || !x.fez(e, feitos, viu)) continue;
    f.frutos.push(x.id); f.novos.push(x.id); f.dias[x.id] = dia;
    if (x.id === 'mansidao') f.sentidos = sentidos(e);
    m.salva();
    m.som.sino(1047);
    m.aviso(`Nasceu um fruto na árvore da igreja: ${x.nome}!`);
    marca(e);
    return; // um de cada vez
  }
}
/** A bolinha de novidade no botão da árvore. */
export const marca = (e: Estado): void => { document.querySelector('#b-arvore')?.classList.toggle('novo', e.fe.novos.length > 0); };

export async function arvore(t: Teatro, m: MesaFe): Promise<void> {
  const { p, som } = t, { e } = m;
  t.poe(faz(arvoreFruto), 0, 0, -0.9, 0, 1.12);
  const lugar = (i: number) => { const [x, y, z] = GALHOS[i]; return v3(x * 1.12, y * 1.12, z * 1.12 - 0.9); };
  p.camera(0, 1.55, -0.3, 3.3, 5.1, 0, 0.06);
  const C = await p.entra('capi', -1.0, 0.35, 0.4, 0.62);
  const peca = new Map<string, THREE.Group>();
  FRUTOS.forEach((f, i) => {
    const tem = e.fe.frutos.includes(f.id) && !e.fe.novos.includes(f.id);
    const o = t.poe(tem ? fruto(f.cor) : botao(), ...lugar(i).toArray(), 0, tem ? 1 : 1.15);
    peca.set(f.id, o);
    t.cada(() => { o.rotation.z = Math.sin(p.t * 1.1 + i * 1.7) * 0.07; });
  });
  const mostra = (i: number) => { const f = FRUTOS[i]; p.etiqueta('f', f.nome, lugar(i).add(v3(0, 0.42, 0.1))); };
  await p.espera(0.6);
  // os que nasceram desde a última visita
  if (e.fe.novos.length) {
    void p.diz('capi', 'fe_fruto', false).catch(() => 0);
    for (const id of [...e.fe.novos]) {
      const i = FRUTOS.findIndex((f) => f.id === id);
      const velho = peca.get(id)!;
      const o = t.poe(fruto(FRUTOS[i].cor), ...lugar(i).toArray(), 0, 1);
      peca.set(id, o);
      velho.removeFromParent();
      p.brilhos(lugar(i), 8); som.sino([523, 587, 659, 698, 784, 880, 988, 1047, 1175][i]);
      mostra(i);
      C.c.agir('palmas');
      await t.brota(o, 1, 0.6);
      e.fe.novos = e.fe.novos.filter((x) => x !== id);
      await p.espera(1.1);
    }
    marca(e); m.salva();
  }
  p.etiqueta('f', '');
  if (e.fe.frutos.length >= FRUTOS.length) { await colhe(); return; }
  /* passeia pela árvore: cada fruto diz o nome, cada florzinha diz como nasce */
  for (;;) {
    const i = await t.toca(() => FRUTOS.map((_, k) => ({ p: lugar(k), r: 0.26 })), Math.max(0, FRUTOS.findIndex((f) => !e.fe.frutos.includes(f.id))), 'O fruto do Espírito · Gálatas 5:22');
    const f = FRUTOS[i], tem = e.fe.frutos.includes(f.id), o = peca.get(f.id)!;
    som.sino([523, 587, 659, 698, 784, 880, 988, 1047, 1175][i]);
    mostra(i);
    const s = o.scale.x;
    await t.leva(0.35, (k) => o.scale.setScalar(s * (1 + Math.sin(k * Math.PI) * 0.35)));
    if (tem) { p.brilhos(lugar(i), 5); C.c.agir('palmas'); }
    p.dica(tem ? `${f.nome}: já nasceu!` : f.como);
    await p.espera(1.4);
  }

  /** Os nove juntos: a criança colhe tudo num cesto. */
  async function colhe(): Promise<void> {
    const c = t.poe(cesta(0.42), 0.55, 0, 0.75);
    const falta = FRUTOS.map((f) => f.id);
    p.faz('comemora', 'capi');
    for (let n = 0; n < FRUTOS.length; n++) {
      const i = await t.toca(() => falta.map((id) => ({ p: lugar(FRUTOS.findIndex((f) => f.id === id)), r: 0.3 })), 0, 'Colha os nove frutos!');
      const id = falta.splice(i, 1)[0], k = FRUTOS.findIndex((f) => f.id === id), a = n * 2.4;
      som.sino([523, 587, 659, 698, 784, 880, 988, 1047, 1175][n]);
      mostra(k);
      await t.pula(peca.get(id)!, c.position.clone().add(v3(Math.cos(a) * 0.17, 0.24 + Math.floor(n / 4) * 0.12, Math.sin(a) * 0.17)), 0.5, 0.45, 0.85);
      som.fx('pano1', 0.3, 1.2);
    }
    p.dica(''); p.etiqueta('f', '');
    e.fe.frutos = []; e.fe.cestas++;
    m.salva();
    p.confete(); som.festa(); p.faz('danca', 'capi');
    await p.espera(2.6);
    m.ganhou('colheita', 6, 5);
  }
}
