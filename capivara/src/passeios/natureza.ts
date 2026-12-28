/** Fazenda, cachoeira, acampamento e labirinto. */
import * as THREE from 'three';
import { Obra, economia } from '../festas/obra';
import { estrelinhas } from '../fe/pecas';
import { mistura, segura, type Roda } from '../raposa/conto';
import { lua, moita, suave } from '../raposa/pecas';
import { cesta } from '../jogos/pecas';
import { nasceBicho } from '../soltos/especies';
import type { Peca } from '../brigas/cena';
import { sorte, v3 } from '../palco';
import { manso, type Bichao } from './bichos';
import { LIXEIRAS, LIXOS, baldeLeite, barraca, cascas, celeiro, cercaViva, cercado, chama, chaoDeAreia, clarao, cocho, espeto, estrelaDourada, faz, feno, lago, lenha, lixeira, lixo, ninho, ovo, paredao, peixinho, pintinho, queda, racao, rodaDePedra, toco, vitoriaRegia, type Lixo, type Racao } from './pecas';

const { sin, cos, PI, min, max, abs, hypot } = Math;
const { clamp, lerp } = THREE.MathUtils;

/* ---------- fazenda ---------- */
const COME: Record<'vaca' | 'porco' | 'cavalo' | 'galinha' | 'pato', [Racao, number]> = { vaca: ['capim', 0x6fb23f], porco: ['abobora', 0xf08a2c], cavalo: ['cenoura', 0xf5703a], galinha: ['milho', 0xf6d04a], pato: ['folha', 0x9ccc5e] };
export async function fazenda(x: Roda): Promise<void> {
  const { p, c, som } = x; x.ceu(0x9fdcf5, 2.6, 0xfff1dc, 0.8);
  c.poe(celeiro(), 0.1, 0, -4.4, 0.98);
  for (const l of [-1, 1]) c.poe(cercado(3), 2.35 * l, 0, -2.5, 1, 0.12 * -l);
  c.poe(faz((o) => { feno(o, -1.62, 0, -3.5, 0.5); feno(o, 1.95, 0, -3.7, -0.4); feno(o, 1.78, 0.6, -3.72, 0.1, 0.92); }), 0, 0, 0);
  p.falaPe = true; const capi = await p.entra('capi', -1.24, 1.02, 0.8, 0.62);
  // três bichos por visita, nunca os mesmos na mesma ordem
  const quem = mistura(Object.keys(COME) as (keyof typeof COME)[]).slice(0, x.n ? 3 : 2), lugar = quem.length === 3 ? [-0.52, 0.44, 1.36] : [-0.2, 1.0];
  const bichos = quem.map((q, i) => { const b = manso(q); c.poe(b.g, lugar[i], 0, -0.75, 1, -lugar[i] * 0.12); x.cada((dt) => b.passo(dt)); return b; }), cochos = quem.map((q, i) => c.poe(cocho(COME[q][1]), lugar[i], 0, -0.02, 0.92));
  p.camera(0, 1.12, 0.1, 3.75, 4.5, 0, 0.33);
  p.faz('palmas', 'capi'); await p.diz('capi', 'ps_faz_oi');
  // cada comida no bicho certo
  const ordem = mistura(quem.map((_, i) => i)), pecas: Peca[] = ordem.map((d, i) => { const casa = v3((i - (quem.length - 1) / 2) * 0.82 + 0.46, 0.02, 1.4); return { o: c.poe(racao(COME[quem[d]][0]), casa.x, casa.y, casa.z, 0.95), casa, em: -1 }; }); pecas.forEach((q) => c.brota(q.o));
  let certos = 0; const bocas = lugar.map((X) => v3(X, 0.35, -0.2));
  p.dica('Dê a comida de cada um!');
  c.arrasta(pecas, (q, i, onde) => {
    const k = c.perto(onde, bocas, 0.62); if (k < 0) return;
    if (k !== ordem[i]) { c.quase(); bichos[k].c.cabeca!.rotation.y = 0.4; return; }
    q.presa = true; certos++; void c.leva(q.o, v3(lugar[k], 0.12, -0.02), 0.3, 0.3, 0.78).then(() => { som.fx('pouso', 0.35); bichos[k].come(4); void comeu(x, bichos[k], q.o).catch(() => 0); }).catch(() => 0); c.nota(certos * 2); void p.diz('capi', `ps_${quem[k]}`, false);
  }, () => { const i = pecas.findIndex((q) => !q.presa); return i < 0 ? null : [pecas[i], bocas[ordem[i]]]; });
  await p.ate(() => certos === quem.length); c.largou(); await p.espera(2.6);
  bichos.forEach((b) => { b.pula(); p.brilhos(b.g.position.clone().add(v3(0, b.alto, 0.2)), 5); });
  // ovos ou leite: um de cada vez, para a visita não ser sempre igual
  const tem = quem.includes('vaca') ? x.varia('ps_fazenda', ['ovos', 'leite']) : 'ovos';
  if (tem === 'leite') await leite(x, bichos[quem.indexOf('vaca')], [...bichos.filter((b) => b.id !== 'vaca').map((b) => b.g), ...cochos]); else await ovos(x, [...bichos.map((b) => b.g), ...cochos]);
  capi.c.humor = 'feliz'; x.comemora('capi'); p.coracoes(capi, 6); await p.diz('capi', 'ps_faz_fim');
}
async function comeu(x: Roda, b: Bichao, o: THREE.Object3D): Promise<void> { for (let i = 0; i < 4; i++) { await x.p.espera(0.55); x.som.fx(b.id === 'galinha' || b.id === 'pato' ? 'tique' : 'mole1', 0.22, 0.9 + i * 0.06); o.scale.multiplyScalar(0.78); } await x.c.some(o, 0.2); }
/** Os ninhos na palha: achar, contar, e de um deles nasce um pintinho. */
async function ovos(x: Roda, saem: THREE.Object3D[]): Promise<void> {
  const { p, c, som } = x, capi = p.a('capi');
  await x.corte(async () => { saem.forEach((o) => { o.visible = false; }); capi.c.raiz.position.set(-1.05, 0, -0.55); capi.giro = capi.c.raiz.rotation.y = 0.5; p.camera(0, 1.0, 0.35, 3.4, 4.0, 0, 0.36); });
  const n = [4, 6, 8][x.n], onde = mistura([[-0.35, 0.95, 0], [0.62, 0.35, 0], [1.28, 1.05, 0], [0.42, 1.45, 0], [-1.2, 1.2, 0], [1.25, -0.35, 0], [0.12, -0.5, 0], [-0.4, 0.25, 0]]).slice(0, n) as [number, number, number][];
  c.poe(faz((o) => { feno(o, 0.72, 0, -1.25, 0.25, 0.9); feno(o, -0.35, 0, -1.7, -0.3, 0.9); }), 0, 0, 0);
  const ninhos = onde.map(([X, z], i) => { c.poe(ninho(), X, 0, z, 1.15, i); return c.poe(ovo([0xfbeedb, 0xf0cfae, 0xfff8ee][i % 3]), X, 0.045, z, 1.15, i); }), ga = manso('galinha'); c.poe(ga.g, 0.72, 0.52, -1.22, 1, -0.3); x.cada((dt) => ga.passo(dt));
  const palha = onde.map(([X, z], i) => (i % 2 ? c.poe(moita(0.42, 0.34, i + 3), X, 0, z + 0.2) : null));
  const cs = c.poe(cesta(0.3, 0.26), -0.98, 0.25, 0.35, 0.95);
  await p.diz('capi', 'ps_ovos'); p.dica(`Ache os ${n} ovos!`);
  const foi = ninhos.map(() => false); let t = 0; const bole = x.cada((dt) => { t += dt; ninhos.forEach((o, i) => { if (!foi[i]) o.rotation.z = sin(t * 9 + i * 2) * 0.12 * +(sin(t * 0.9 + i * 1.7) > 0.72); }); palha.forEach((m, i) => { if (m && !foi[i]) m.rotation.z = sin(t * 12 + i) * 0.03 * +(sin(t * 0.8 + i) > 0.8); }); });
  for (let k = 1; k <= n; k++) {
    const i = await x.toque(() => ninhos.map((o, q) => (foi[q] ? null : o.position.clone().add(v3(0, 0.1, 0)))), 54); foi[i] = true; const m = palha[i], o = ninhos[i];
    if (m) { som.fx('mato2', 0.4); p.folhas(m.position.clone().setY(0.3), 6, 1.2); void c.some(m, 0.2).catch(() => 0); }
    c.nota(k - 1); p.etiqueta('conta', String(k), o.position.clone().add(v3(0, 0.55, 0))); o.rotation.z = 0;
    if (k < n) { const a = k * 2.4; await c.leva(o, cs.position.clone().add(v3(cos(a) * 0.12, -0.13 + k * 0.014, sin(a) * 0.12)), 0.42, 0.6, 0.85); som.fx('pop2', 0.25, 1.1); continue; }
    // o último mexe sozinho
    bole(); p.dica(''); p.etiqueta('conta', ''); await c.anima(1.6, (q) => { o.rotation.z = sin(q * 40) * 0.2 * q; }); som.fx('tique', 0.5, 0.8); await p.espera(0.2); som.fx('croc1', 0.35, 1.4);
    const [b, ci] = cascas(), pi = pintinho(), q = o.position; o.visible = false; c.poe(b, q.x, q.y, q.z, 1.2); c.poe(ci, q.x, q.y + 0.09, q.z, 1.2); c.poe(pi, q.x, q.y - 0.02, q.z, 0.8); p.brilhos(q.clone().add(v3(0, 0.25, 0)), 10); void c.leva(ci, v3(q.x + 0.3, 0.03, q.z + 0.12), 0.5, 0.35).then(() => { ci.rotation.z = PI; ci.position.y = 0.11; }).catch(() => 0);
    let s = 0; x.cada((dt) => { s += dt; pi.position.y = q.y + abs(sin(s * 7)) * 0.05 * min(1, s) + min(0.03, s * 0.05); pi.rotation.y = sin(s * 1.6) * 0.5; }); som.fx('passaro2', 0.3, 1.5); p.a('capi').c.sente = ''; p.faz('palmas', 'capi'); await p.diz('capi', 'ps_ovos_fim');
  }
}
/** Tirar o leite: um lado, depois o outro. */
async function leite(x: Roda, vaca: Bichao, saem: THREE.Object3D[]): Promise<void> {
  const { p, c, som } = x, capi = p.a('capi'), { g: bg, leite: l } = baldeLeite();
  await x.corte(async () => { saem.forEach((o) => { o.visible = false; }); vaca.g.position.set(0.44, 0, -0.35); vaca.g.rotation.y = -PI / 2 + 0.12; vaca.g.scale.setScalar(1.35); c.poe(bg, 0.58, 0, 0.12, 0.92); c.poe(toco(0.2, 0.24), -0.84, 0, 0.5); capi.c.raiz.position.set(-0.9, 0, 0.35); capi.giro = capi.c.raiz.rotation.y = 0.95; p.camera(0.12, 0.9, 0.1, 3.05, 3.8, 0, 0.2); });
  await p.diz('capi', 'ps_leite'); const n = [8, 12, 16][x.n], b = p.baixo('<button class="ps-aperta" data-l="0" aria-label="Esquerda"><i></i></button><button class="ps-aperta" data-l="1" aria-label="Direita"><i></i></button>', 'ps-ordenha'), bt = [...b.querySelectorAll<HTMLElement>('button')];
  let vez = 0, q = 0; const marca = (): void => bt.forEach((k, i) => k.classList.toggle('vez', i === vez)); marca(); p.dica('Um lado, depois o outro!');
  bt.forEach((k, i) => { k.onpointerdown = (ev) => { ev.stopPropagation(); k.classList.add('foi'); setTimeout(() => k.classList.remove('foi'), 130); if (i !== vez) { som.fx('toc', 0.2, 0.8); return; } vez = 1 - vez; q++; marca(); som.fx(i ? 'agua2' : 'agua1', 0.3, 1.25 + q * 0.02); jato(x, vaca.g.position.clone().add(v3(0.14 + i * 0.09, 0.42, 0.24)), bg.position); capi.c.agir('palmas'); }; });
  p.certo = () => (q < n ? { de: naTelaDe(x, bt[vez]) } : null);
  l.visible = true; let v = 0; const sobe = x.cada((dt) => { v += (q / n - v) * min(1, dt * 5); l.position.y = 0.04 + v * 0.21; l.scale.setScalar(0.14 + v * 0.055); if (q % 4 === 0 && q && sorte(1) > 0.499) vaca.c.cabeca!.rotation.y = 0.5; });
  await p.ate(() => q >= n); p.certo = null; p.mao(null); p.dica(''); p.baixo(''); await p.espera(0.6); sobe(); vaca.pula(); p.brilhos(bg.position.clone().add(v3(0, 0.5, 0.1)), 9); await p.diz('capi', 'ps_leite_fim');
}
/** O ponto do mundo que cai em cima de um botão da tela (para a mãozinha e o teste). */
function naTelaDe(x: Roda, b: HTMLElement): THREE.Vector3 { const r = b.getBoundingClientRect(), t = x.p.tela.getBoundingClientRect(), { l, a } = x.p.m.medida; return v3(((r.left + r.width / 2 - t.left) / l) * 2 - 1, 1 - ((r.top + r.height / 2 - t.top) / a) * 2, 0.9).unproject(x.p.m.cam); }
const BRANCO = new THREE.MeshStandardMaterial({ color: 0xfffdf6, roughness: 0.4 }), GOTA = new THREE.SphereGeometry(1, 8, 6);
function jato(x: Roda, de: THREE.Vector3, para: THREE.Vector3): void { for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(GOTA, BRANCO); o.scale.setScalar(0.018); o.position.copy(de).y -= i * 0.05; x.p.grupo.add(o); x.p.voa(o, o.position, v3((para.x - de.x) * 2.4, -0.7, (para.z - de.z) * 2.4), 0.36, 3, 0); } }

/* ---------- cachoeira ---------- */
export async function cachoeira(x: Roda): Promise<void> {
  const { p, c, som } = x; x.ceu(0x9fdcf5, 2.5, 0xfff1dc, 0.82);
  c.poe(paredao(), 0, 0, -3.15); const ag = queda(1.25, 3.75); c.poe(ag, 0, 1.86, -2.62);
  const la = lago(2.15, 0.78); la.o.scale.set(1, 1, 0.78); la.o.position.set(0, 0.03, -0.95); p.grupo.add(la.o); c.coisas.push(la.o); p.postas.push(la.o);
  c.poe(faz((o) => { for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2 + sin(i * 7) * 0.05; if (sin(a) > 0.35 && abs(cos(a)) < 0.62) continue; o.cor(o.um([0x9a9690, 0x8d8a86, 0xada79e]), 0.98, 'pedra').bola(0.17 + (i % 4) * 0.035, cos(a) * 2.24, 0.03, -0.95 + sin(a) * 1.76, 1.25, 0.75, 1, 0, a, 0, 11); } for (let i = 0; i < 12; i++) o.cor(0xffffff, 0.9, 'liso', 0.12).bola(0.15 + (i % 3) * 0.05, -0.6 + i * 0.11, 0.06, -2.35 + (i % 2) * 0.1, 1.2, 0.55, 0.8, 0, 0, 0, 10); }), 0, 0, 0);
  // espuma que sobe do pé da queda
  let nevoa = 0; x.cada((dt) => { if ((nevoa -= dt) < 0) { nevoa = 0.16; const o = new THREE.Mesh(GOTA, NEVOA); o.scale.setScalar(0.05 + Math.random() * 0.06); o.position.set(sorte(1.2), 0.12, -2.3); p.grupo.add(o); p.voa(o, o.position, v3(sorte(0.5), 0.5 + Math.random() * 0.4, 0.25), 0.9, 0.5, 0); } });
  const folhas = ([[-1.45, -1.75, 0.26, 1], [1.5, -1.6, 0.3, 0], [1.72, -0.75, 0.2, 1], [-1.75, -0.85, 0.22, 0]] as const).map(([X, z, r, f]) => c.poe(vitoriaRegia(r, !!f), X, 0.035, z)); let t = 0;
  const peixes = [0xf58a3c, 0xf2c23e, 0xe56a7c, 0x5f8fe0].map((k, i) => { const o = c.poe(peixinho(k, 0xfff0d8), 0, 0.02, 0, 0.95); o.userData.i = i; return o; }); let ritmo = 0.35, alto = 0;
  const patos = [0, 1].map((i) => { const b = nasceBicho('pato'); c.poe(b.g, 0, 0.05, 0, i ? 0.8 : 1.1); for (const q of b.patas) q.visible = false; return b; });
  x.cada((dt) => { t += dt; folhas.forEach((f, i) => { f.position.y = 0.035 + sin(t * 1.4 + i) * 0.008; f.rotation.y = sin(t * 0.3 + i) * 0.2; }); peixes.forEach((o, i) => { const a = t * ritmo * (i % 2 ? 1 : -1) + i * 1.6, r = 0.95 + (i % 3) * 0.28, pulo = max(0, sin(t * 2.2 + i * 1.9)) * alto; o.position.set(cos(a) * r, 0.005 + pulo * 0.75, -0.95 + sin(a) * r * 0.62); o.rotation.set(-cos(t * 2.2 + i * 1.9) * pulo * 1.1, i % 2 ? -a : -a + PI, 0); }); patos.forEach((b, i) => { const a = t * 0.3 - i * 0.7; b.g.position.set(1.22 + cos(a) * 0.52, 0.045 + sin(t * 2 + i) * 0.008, -1.55 + sin(a) * 0.32); b.g.rotation.y = -a; if (b.cabeca) b.cabeca.rotation.y = sin(t + i) * 0.4; }); });
  p.falaPe = true; const capi = await p.entra('capi', -1.24, 0.98, 0.6, 0.6); capi.c.humor = 'triste';
  p.camera(0, 1.05, -0.35, 3.85, 4.9, 0, 0.34); await p.diz('capi', 'ps_cac_oi');
  // as lixeiras: uma só para os pequenos, uma para cada cor para os maiores
  const cores = x.n > 0, bocas = cores ? [-0.52, 0.3, 1.12] : [0.35], caixas = bocas.map((X, i) => c.poe(lixeira(cores ? LIXEIRAS[i][1] : 0x4fae6b, cores ? (i as 0 | 1 | 2) : 3), X, 0, 1.12, 0.94)); caixas.forEach((o) => c.brota(o));
  const lista = mistura(Object.keys(LIXOS) as Lixo[]).sort((a, b) => 0 * (LIXOS[a] - LIXOS[b])).slice(0, [5, 6, 7][x.n]), boia = lista.map((l, i) => { const a = (i / lista.length) * PI * 1.5 + 2.4; return { l, o: c.poe(lixo(l), cos(a) * 1.05, 0.03, -1.0 + sin(a) * 0.72, 1.12, i), f: i * 1.3 }; }), base = boia.map((b) => b.o.position.clone());
  let tirou = 0; const pecas: Peca[] = boia.map((b, i) => ({ o: b.o, casa: base[i].clone(), em: -1 }));
  x.cada((dt) => { boia.forEach((b, i) => { if (pecas[i].presa) return; pecas[i].casa.set(base[i].x + sin(t * 0.4 + b.f) * 0.16, 0.03 + sin(t * 1.7 + b.f) * 0.016, base[i].z + cos(t * 0.33 + b.f) * 0.1); if (c.pega !== i) b.o.rotation.y += dt * 0.12; }); la.limpo.value += (tirou / lista.length - la.limpo.value) * min(1, dt * 1.4); });
  p.dica(cores ? 'Cada lixo na sua cor!' : 'Tire o lixo do lago!'); await p.diz('capi', cores ? 'ps_cac_cores' : 'ps_cac_pede', false);
  const alvo = (i: number): number => (cores ? LIXOS[lista[i]] : 0); let avisou = -9;
  c.arrasta(pecas, (q, i, onde) => {
    const k = c.perto(onde, bocas.map((X) => v3(X, 0.42, 1.12)), 0.5); if (k < 0) { som.fx('plof', 0.2, 1.3); return; }
    if (k !== alvo(i)) { som.nao(); if (p.t - avisou > 5) { avisou = p.t; void p.diz('capi', 'ps_cac_erra', false); } return; }
    q.presa = true; tirou++; c.nota(tirou); void c.leva(q.o, v3(bocas[k], 0.5, 1.12), 0.26, 0.35, 0.8).then(() => { som.fx('cesta', 0.4); void c.leva(q.o, v3(bocas[k], 0.2, 1.12), 0.18, 0, 0.5).then(() => { q.o.visible = false; }).catch(() => 0); p.brilhos(v3(bocas[k], 0.6, 1.2), 5); }).catch(() => 0); if (tirou === 3) capi.c.humor = 'normal';
  }, () => { const i = pecas.findIndex((q) => !q.presa); return i < 0 ? null : [pecas[i], v3(bocas[alvo(i)], 0.42, 1.12)]; });
  await p.ate(() => tirou === lista.length); c.largou(); await p.espera(0.9); caixas.forEach((o) => void c.some(o, 0.3).catch(() => 0));
  ritmo = 0.6; void c.anima(1.2, (k) => { alto = k; }).catch(() => 0); som.brilho(); capi.c.humor = 'feliz'; p.brilhos(v3(0, 0.5, -0.6), 14); x.comemora('capi'); await p.diz('capi', 'ps_cac_fim');
  // banho de cachoeira: dentro do lago a água cobre os pés
  const r = capi.c.raiz; x.cada((dt) => { const d = hypot(r.position.x / 2.15, (r.position.z + 0.95) / 1.68), y = -0.2 * clamp((0.99 - d) * 6, 0, 1); r.position.y += (y - r.position.y) * min(1, dt * 9); }); x.aoFim(() => { r.position.y = 0; });
  p.camera(0, 1.35, -1.6, 3.2, 4.3, 1.6, 0.16); void p.anda('capi', -0.98, -1.75, 0.6, 1.5).catch(() => 0); await p.espera(1.7); som.fx('chuveiro', 0.3); capi.c.sente = 'medo'; capi.c.molhado = 0.5; void p.diz('capi', 'ps_cac_banho', false);
  let g = 0; const respinga = x.cada((dt) => { if ((g -= dt) < 0) { g = 0.07; const o = new THREE.Mesh(GOTA, AGUA); o.scale.setScalar(0.022 + Math.random() * 0.02); o.position.set(-0.75 + sorte(0.5), 1.15, -1.8 + sorte(0.3)); p.grupo.add(o); p.voa(o, o.position, v3(sorte(1.6), 0.7 + Math.random(), 0.4 + Math.random() * 0.5), 0.8, 5, 0); } });
  await p.espera(1.3); capi.c.sente = ''; p.faz('danca', 'capi'); await p.espera(3.6); respinga(); capi.c.molhado = 0; p.coracoes(capi, 5); await p.diz('capi', 'ps_cac_licao');
}
const NEVOA = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.6 }), AGUA = new THREE.MeshStandardMaterial({ color: 0xbfe8fb, transparent: true, opacity: 0.85, roughness: 0.1 });

/* ---------- acampamento ---------- */
type Ceu = { id: string; estrelas: [number, number][]; liga: [number, number][] };
const DESENHOS: Ceu[] = [
  { id: 'cruzeiro', estrelas: [[0, 1], [-0.62, 0.28], [0.6, 0.42], [0.08, -0.95]], liga: [[0, 3], [1, 2]] },
  { id: 'marias', estrelas: [[-0.6, -0.36], [0, 0], [0.62, 0.32]], liga: [[0, 1], [1, 2]] },
  { id: 'escorpiao', estrelas: [[-0.75, 0.95], [-0.3, 0.6], [-0.05, 0.1], [0.02, -0.4], [0.3, -0.85], [0.75, -0.8], [0.85, -0.35]], liga: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { id: 'cao', estrelas: [[-0.35, 0.8], [0.15, 0.35], [0.28, -0.3], [-0.1, -0.85], [0.7, -0.8]], liga: [[0, 1], [1, 2], [2, 3], [2, 4]] },
];
export async function acampamento(x: Roda): Promise<void> {
  const { p, c, som } = x; x.ceu(0x3b3f78, 0.85, 0xaebcff, 0.5);
  c.poe(lua(), -3.6, 11.2, -13, 0.72); const ceu = faz((o) => estrelinhas(o, 140, 7.5, 2.6, 14, -14)); c.poe(ceu, 0, 0, 0, 4);
  c.poe(barraca(0xf2994a, 0xfde2b0), -1.35, 0, -1.9, 1.05, 0.4); c.poe(barraca(0x4f9bc9, 0xd7ecf6), 1.55, 0, -2.4, 0.92, -0.45);
  const F = v3(0, 0, 0.05); c.poe(rodaDePedra(), F.x, 0, F.z, 1.05); const troncos = ([[-0.42, -1.05], [0.34, -1.12]] as const).map(([X, z]) => c.poe(toco(0.25, 0.28), X, 0, z));
  const [capi] = await Promise.all([p.entra('capi', -1.18, 0.62, 0.7, 0.68), p.entra('bento', 1.22, -0.25, -0.5, 0.72)]); void troncos;
  p.camera(0, 1.5, 0.15, 3.6, 4.7, 0, 0.24); await p.diz('capi', 'ps_aca_oi');
  // a lenha, e quem acende é gente grande
  const casas = [v3(-0.62, 0.0, 1.35), v3(0.05, 0.0, 1.5), v3(0.72, 0.0, 1.32)], pecas: Peca[] = casas.map((casa, i) => ({ o: c.poe(lenha(), casa.x, casa.y, casa.z, 1, [0.4, -0.2, 0.9][i]), casa, em: -1 })); let posta = 0;
  p.dica('Leve a lenha para a roda!');
  c.arrasta(pecas, (q, _, onde) => { if (c.perto(onde, [F.clone().setY(0.15)], 0.85) < 0) return; q.presa = true; const k = posta++; void c.leva(q.o, F.clone().add(v3(0, 0.02 + k * 0.05, 0)), 0.28, 0.3, 0.95).then(() => { q.o.rotation.set(0, k * 1.05, 0); som.fx('pmad1', 0.45, 0.9 + k * 0.1); }).catch(() => 0); c.nota(k * 2); }, () => { const q = pecas.find((k) => !k.presa); return q ? [q, F.clone().setY(0.15)] : null; });
  await p.ate(() => posta === 3); c.largou(); await p.espera(0.4); await p.diz('bento', 'ps_fogo'); await p.anda('bento', 0.72, -0.42, -0.95, 1.3); som.fx('tique', 0.4); p.brilhos(F.clone().setY(0.3), 5); await p.espera(0.4);
  const fogo = c.poe(chama(), F.x, 0.12, F.z, 0.02), luzinha = clarao(1.9, '#ff9a3c', 0); luzinha.position.set(F.x, 0.018, F.z); p.grupo.add(luzinha); c.coisas.push(luzinha); const brilho = luzinha.material as THREE.MeshBasicMaterial; som.fx('sopro', 0.35, 0.8); await c.anima(0.9, (k) => { fogo.scale.setScalar(0.02 + suave(k) * 0.98); }); let t = 0; x.cada((dt) => { t += dt; if (fogo.scale.x > 0.9) fogo.scale.set(1 + sin(t * 7) * 0.03, 1 + sin(t * 9) * 0.07, 1 + cos(t * 6) * 0.03); brilho.opacity += (0.42 + sin(t * 8) * 0.05 - brilho.opacity) * min(1, dt * 3); }); x.ceu(0x33356b, 0.9, 0xffc9a0, 0.5, 1.2); void p.anda('bento', 1.22, -0.25, -0.6, 1.2).catch(() => 0);
  await assa(x, F); capi.c.humor = 'feliz';
  // as estrelas
  await p.diz('capi', 'ps_aca_ceu'); p.camera(0, 5.6, -6, 5.2, 6.4, 2.2, -0.2); await p.espera(2.2);
  const quantas = [1, 2, 2][x.n], l = mistura(DESENHOS).filter((d) => x.n || d.estrelas.length < 6).slice(0, quantas); for (const d of l) await liga(x, d);
  p.camera(0, 1.5, 0.15, 3.6, 4.7, 2.0, 0.24); await p.espera(1.8); capi.c.sente = ''; p.coracoes(capi, 6); await p.diz('capi', 'ps_aca_fim');
}
/** Segurar o dedo leva o doce ao fogo: solta quando ficar dourado. */
async function assa(x: Roda, F: THREE.Vector3): Promise<void> {
  const { p, c, som } = x, capi = p.a('capi'); void p.anda('capi', -1.02, 0.42, 1.25, 1.2).catch(() => 0); await p.espera(0.6);
  const { g, doce, tudo } = espeto(); c.poe(g, 0, 0, 0, 0.92); capi.c.jeito = segura; let k = 0, baixo = 0, solto = 0; const cor = new THREE.Color(), A = new THREE.Color(0xfffaf2), B = new THREE.Color(0xe2a14a), C = new THREE.Color(0x3d2a22), mao = v3();
  const barra = x.html('ps-assa', '<i></i><u></u>'), marca = barra.querySelector('u')!; const vivo = x.cada((dt) => { baixo += ((p.dedo.baixo && solto === 0 ? 1 : 0) - baixo) * min(1, dt * 7); capi.c.pontoMao(1, mao); g.position.copy(mao); const alvo = F.clone().add(v3(0.06, lerp(1.02, 0.52, baixo), 0.06)); g.lookAt(alvo); if (baixo > 0.7 && solto === 0) k = min(1.25, k + dt / [4.2, 3.4, 2.8][x.n]); cor.lerpColors(A, B, clamp(k / 0.72, 0, 1)); if (k > 0.9) cor.lerp(C, clamp((k - 0.9) / 0.25, 0, 1)); doce.color.copy(cor); tudo.scale.setScalar(1 + min(k, 1) * 0.22); marca.style.left = `${min(100, k * 80)}%`; barra.classList.toggle('bom', k >= 0.6 && k <= 0.92); });
  p.dica('Segure o dedo para assar!'); await p.diz('capi', 'ps_aca_assa', false); let bons = 0; const quer = x.n > 1 ? 2 : 1;
  p.certo = () => (solto ? null : { de: F.clone().setY(0.6), segura: max(0.2, (0.76 - k) * [4.2, 3.4, 2.8][x.n] + 0.28) });
  while (bons < quer) {
    await p.ate(() => p.dedo.baixo); p.parado = 0; await p.ate(() => !p.dedo.baixo || k > 1.12);
    if (k < 0.3) { continue; }
    if (k < 0.6) { void p.diz('capi', 'ps_aca_cru', false); continue; }
    solto = 1; if (k > 0.92) { som.fx('sopro2', 0.4); p.poeira(tudo.getWorldPosition(v3()), 5); await p.diz('capi', 'ps_aca_queimou'); await p.ate(() => !p.dedo.baixo); } else { bons++; som.fx('kal', 0.45, 1.2); p.brilhos(tudo.getWorldPosition(v3()), 8); await p.espera(0.5); tudo.visible = false; capi.c.comer(); som.mastiga('mole'); await p.diz('capi', 'ps_aca_bom'); }
    k = 0; tudo.visible = true; solto = 0;
  }
  p.certo = null; p.mao(null); p.dica(''); vivo(); barra.remove(); g.visible = false; capi.c.jeito = null;
}
/** Tocar nas estrelas uma por uma; o risco de luz vai atrás do dedo. */
async function liga(x: Roda, d: Ceu): Promise<void> {
  const { p, c } = x, T = d.estrelas.length === 3 ? 1.5 : 1.35, P = d.estrelas.map(([X, y]) => v3(X * T, 5.9 + y * T, -6)), es = P.map((q) => { const o = c.poe(estrelaDourada(0.17), q.x, q.y, q.z); c.brota(o); return o; }), feitas = new Set<number>(); let t = 0;
  const fim = x.cada((dt) => { t += dt; es.forEach((o, i) => { o.rotation.z = sin(t * 1.4 + i) * 0.16; if (!feitas.has(i)) o.scale.setScalar(o.scale.x + (0.92 + sin(t * 3 + i) * 0.14 - o.scale.x) * min(1, dt * 8)); }); });
  p.dica('Toque nas estrelas!'); const riscos: THREE.Object3D[] = [];
  while (feitas.size < P.length) {
    const i = await x.toque(() => P.map((q, k) => (feitas.has(k) ? null : q)), 58); feitas.add(i); c.nota(feitas.size); p.brilhos(P[i], 7); es[i].scale.setScalar(1.45);
    for (const [a, b] of d.liga) if ((a === i && feitas.has(b)) || (b === i && feitas.has(a))) { const o = c.poe(faz((q) => q.cor(0xfff0b8, 0.5, 'liso', 0.9).barra([0, 0, 0], [0, 1, 0], 0.022, 0.022, 6)), P[a].x, P[a].y, P[a].z), v = P[b].clone().sub(P[a]); o.quaternion.setFromUnitVectors(v3(0, 1, 0), v.clone().normalize()); o.scale.set(1, 0.01, 1); riscos.push(o); void c.anima(0.35, (k) => { o.scale.y = max(0.01, v.length() * suave(k)); }).catch(() => 0); }
  }
  p.dica(''); x.som.brilho(); await p.espera(0.5); p.falaPe = true; await p.diz('capi', `ps_est_${d.id}`); p.falaPe = false; fim(); await Promise.all([...es, ...riscos].map((o) => c.some(o, 0.4)));
}

/* ---------- labirinto ---------- */
/** Um labirinto novo a cada visita: `a[y][x]` diz para que lados cada casa abre (1 cima, 2 direita, 4 baixo, 8 esquerda). */
const LADOS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
export function cavaLabirinto(w: number, h: number, r = Math.random): number[][] {
  const a = Array.from({ length: h }, () => new Array<number>(w).fill(0)), pilha: [number, number][] = [[w >> 1, h - 1]], visto = new Set([`${w >> 1},${h - 1}`]);
  while (pilha.length) { const [x, y] = pilha[pilha.length - 1], l = [0, 1, 2, 3].filter((k) => { const X = x + LADOS[k][0], Y = y + LADOS[k][1]; return X >= 0 && Y >= 0 && X < w && Y < h && !visto.has(`${X},${Y}`); }); if (!l.length) { pilha.pop(); continue; } const k = l[Math.floor(r() * l.length)], X = x + LADOS[k][0], Y = y + LADOS[k][1]; a[y][x] |= 1 << k; a[Y][X] |= 1 << ((k + 2) % 4); visto.add(`${X},${Y}`); pilha.push([X, Y]); }
  return a;
}
/** Distância de cada casa até `de`, e por onde se volta. */
export function trilhas(a: number[][], [sx, sy]: [number, number]): { d: number[][]; volta: number[][] } {
  const d = a.map((l) => l.map(() => -1)), volta = a.map((l) => l.map(() => -1)), f: [number, number][] = [[sx, sy]]; d[sy][sx] = 0;
  for (let i = 0; i < f.length; i++) { const [x, y] = f[i]; for (let k = 0; k < 4; k++) if (a[y][x] & (1 << k)) { const X = x + LADOS[k][0], Y = y + LADOS[k][1]; if (d[Y][X] < 0) { d[Y][X] = d[y][x] + 1; volta[Y][X] = (k + 2) % 4; f.push([X, Y]); } } } return { d, volta };
}
export async function labirinto(x: Roda): Promise<void> {
  const { p, c, som } = x; x.ceu(0xa8e0f5, 2.7, 0xfff1dc, 0.85);
  const [w, h] = [[4, 5], [5, 6], [6, 8]][x.n], L = min(3.5 / w, 4.4 / h), a = cavaLabirinto(w, h), X = (i: number): number => (i - (w - 1) / 2) * L, Z = (j: number): number => (j - (h - 1) / 2) * L - 0.2, P = (i: number, j: number): THREE.Vector3 => v3(X(i), 0, Z(j)), inicio: [number, number] = [w >> 1, h - 1], de = trilhas(a, inicio);
  // o amigo fica no lugar mais longe; as estrelas, em becos espalhados
  const casas = a.flatMap((l, j) => l.map((_, i) => ({ i, j, d: de.d[j][i], beco: [1, 2, 4, 8].includes(l[i]) }))).filter((q) => q.d > 0).sort((q, r) => r.d - q.d), alvo = casas[0], es: { i: number; j: number; o: THREE.Object3D; foi: boolean }[] = [];
  for (const q of [...casas.slice(1).filter((k) => k.beco), ...casas.slice(1)]) { if (es.length === 3) break; if (es.some((k) => abs(k.i - q.i) + abs(k.j - q.j) < 3) || abs(q.i - alvo.i) + abs(q.j - alvo.j) < 2 || q.d < 2) continue; const v = P(q.i, q.j), o = c.poe(estrelaDourada(L * 0.24), v.x, 0.24, v.z); o.rotation.x = -0.7; es.push({ ...q, o, foi: false }); }
  c.poe(chaoDeAreia(w * L + 0.5, h * L + 0.5), 0, 0.012, -0.2);
  const o = new Obra(), G = L * 0.3; if (economia.leve) o.poupa *= 0.8; let n = 0; for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const topo = j < h || i < w; if (!topo) continue; if (i < w && (j === 0 || j === h || !(a[j][i] & 1)) && !(j === h && i === inicio[0])) cercaViva(o, X(i), Z(j) - L / 2, L + G * 0.9, G, n++, L * 0.62); if (j < h && (i === 0 || i === w || !(a[j][i] & 8))) cercaViva(o, X(i) - L / 2, Z(j), G, L + G * 0.9, n++, L * 0.62); }
  c.poe(o.fecha(), 0, 0, 0);
  const tam = L * 0.56, capi = await p.entra('capi', X(inicio[0]), Z(h - 1) + L * 0.9, PI, tam), amigo = await p.entra('coelho', X(alvo.i), Z(alvo.j), 0, tam * 0.86); p.falaPe = true; p.camera(0, 0, 0, w * L + 0.75, h * L + 1.9, 0, 0.98);
  await p.diz('capi', 'ps_lab_oi'); p.dica('Arraste e ache o caminho!');
  const lugar: [number, number] = [...inicio], r = capi.c.raiz; let indo: THREE.Vector3 | null = P(...inicio), dir = 0, achou = false, beco = -9, pegou = 0, t = 0, passou = 0;
  capi.livre = false; const VEL = L * [2.6, 3.0, 3.3][x.n], perto = (k: number, j: number): boolean => lugar[0] === k && lugar[1] === j;
  const anda = x.cada((dt) => {
    t += dt; es.forEach((e, i) => { if (!e.foi) { e.o.rotation.z = sin(t * 2 + i) * 0.25; e.o.position.y = 0.24 + sin(t * 2.4 + i) * 0.03; } }); if (achou) return;
    if (!indo && p.dedo.baixo) {
      const q = p.noChao(0.2), dx = q.x - r.position.x, dz = q.z - r.position.z, m = hypot(dx, dz); if (m > L * 0.42) {
        const abre = a[lugar[1]][lugar[0]], k = [0, 1, 2, 3].map((i) => [(LADOS[i][0] * dx + LADOS[i][1] * dz) / m, i]).filter(([v, i]) => v > 0.32 && abre & (1 << i)).sort((u, v) => v[0] - u[0])[0];
        if (k) { dir = k[1]; lugar[0] += LADOS[dir][0]; lugar[1] += LADOS[dir][1]; indo = P(...lugar); }
      }
    }
    if (indo) { const dx = indo.x - r.position.x, dz = indo.z - r.position.z, m = hypot(dx, dz), s = min(m, VEL * dt); if (m > 0.001) { r.position.x += (dx / m) * s; r.position.z += (dz / m) * s; capi.giro = Math.atan2(dx, dz); } if (m - s < 0.004) { indo = null; if ((passou = 1 - passou)) som.fx('pgra1', 0.14, 1.2); chegou(); } }
    capi.anda = indo || (p.dedo.baixo && t % 1 < 0) ? 1 : max(0, capi.anda - dt * 7); capi.ritmo = indo ? 1.35 : 0;
  });
  const chegou = (): void => {
    const e = es.find((k) => !k.foi && perto(k.i, k.j)); if (e) { e.foi = true; pegou++; c.nota(pegou * 2); p.brilhos(e.o.position.clone(), 8); void c.leva(e.o, e.o.position.clone().add(v3(0, 0.6, 0)), 0.4, 0.1, 0.2).then(() => { e.o.visible = false; }).catch(() => 0); void p.diz('capi', x.varia('ps_lab_e', ['ps_lab_e1', 'ps_lab_e2', 'ps_lab_e3']), false); return; }
    if (perto(alvo.i, alvo.j)) { achou = true; return; }
    if ([1, 2, 4, 8].includes(a[lugar[1]][lugar[0]]) && !perto(...inicio) && t - beco > 14) { beco = t; void p.diz('capi', 'ps_lab_volta', false); }
  };
  // a mãozinha mostra a próxima esquina; o teste também anda por ela
  p.certo = () => { if (achou) return null; const q = es.find((e) => !e.foi) ?? alvo, { volta } = trilhas(a, [q.i, q.j]); let [i, j] = lugar; const primeiro = volta[j][i]; if (primeiro < 0) return null; let k = 0; while (volta[j][i] === primeiro && k++ < 4) { i += LADOS[primeiro][0]; j += LADOS[primeiro][1]; } return { de: r.position.clone().setY(0.2), para: P(i, j).setY(0.2) }; }; p.parado = 2;
  await p.ate(() => achou); anda(); p.certo = null; p.mao(null); p.dica(''); capi.anda = 0; capi.ritmo = 0;
  som.fx('boing', 0.4, 1.2); amigo.c.pular(); const de2 = P(alvo.i, alvo.j); capi.giro = Math.atan2(amigo.c.raiz.position.x - r.position.x + 0.001, 1); void c.anima(0.4, (k) => { r.position.x = de2.x - L * 0.17 * k; amigo.c.raiz.position.x = de2.x + L * 0.2 * k; }).catch(() => 0);
  p.camera(clamp(de2.x, -0.6, 0.6), 0.3, de2.z, 2.1, 2.6, 1.2, 0.8); x.comemora('capi', 'coelho'); await p.espera(1.7);
  // os dois na porta do labirinto, de frente para a criança
  await x.corte(async () => { const z = Z(h - 1) + L * 0.5 + 0.75; [capi, amigo].forEach((q, i) => { q.tam = i ? 0.52 : 0.6; q.c.raiz.scale.setScalar(q.tam); q.c.raiz.position.set(i ? 0.55 : -0.5, 0, z); q.giro = q.c.raiz.rotation.y = i ? -0.35 : 0.3; }); p.falaPe = false; p.camera(0, 0.95, z - 0.5, 2.9, 3.4, 0, 0.36); });
  await p.diz('coelho', 'ps_lab_achou'); x.salta(amigo); p.confete(); p.coracoes(capi, 5); await p.diz('capi', 'ps_lab_fim');
}
