/** O começo de tudo, os dinossauros, o Egito de José e o muro de Neemias. */
import * as THREE from 'three';
import { estrelinhas, mar } from '../fe/pecas';
import { nuvem } from '../mundos/arca';
import { v3, type Ator, type Voz } from '../palco';
import { manso, type Bichao, type Manso } from '../passeios/bichos';
import { peixinho } from '../passeios/pecas';
import { mistura, type Roda } from '../raposa/conto';
import { moita, suave } from '../raposa/pecas';
import { arvore, passarinho, saco } from '../tv/pecas';
import { florzinha, golfinho } from '../vivo/pecas';
import { arrasta, bracosAbertos, brota, lembrete, limpa, noAlvo, paraCima, qualAlvo, semCampo, terra, type Peca } from './kit';
import { ALTO_LETRA, LARGO_PEDRA, LETRAS_EGITO, ameias, bandeirola, bloco, casinhas, coqueiroAntigo, dino, esfinge, faz, folhona, fossil, hieroUrl, muroCaido, palmeira, papiro, paredeEgito, pedraDoMuro, piramide, samambaia, vidrinho, vulcao, type Dino, type Tipo } from './pecas1';

const { sin, cos, PI, min, max, abs } = Math;
const { clamp, lerp } = THREE.MathUtils;
const mix = (a: number, b: number, k: number): number => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();

/* ---------- o começo de tudo ---------- */
export async function criacao(x: Roda): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0x080a1c, 0.1, 0xb8c4ff, 0.14);
  const placa = x.html('tm-dia'), dia = (n: number): void => { placa.innerHTML = `<b>${n}º</b> dia`; placa.classList.remove('on'); void placa.offsetWidth; placa.classList.add('on'); som.sino(392 * 2 ** ([0, 2, 4, 5, 7, 9, 11][n - 1] / 12)); };
  const capi = await p.entra('capi', -0.98, 0.72, 0.4, 0.62), r = capi.c.raiz; r.position.y = 0.42; x.aoFim(() => { r.position.y = 0; });
  const apoio = c.poe(faz((o) => nuvem(o, 0, 0, 0, 1.15)), -0.98, 0.26, 0.66); let t = 0; x.cada((dt) => { t += dt; });
  p.camera(0, 1.75, -0.3, 3.75, 5.1, 0, 0.16); capi.c.sente = 'medo';
  // 1: a luz nasce debaixo do dedo
  const luz = c.poe(faz((o) => { o.halo(0, 0, 0, 0xffe2a0, 4.4, 0, 0.75).halo(0, 0, 0, 0xffffff, 1.9, 0, 0.95); }), 0, 2.3, -0.6, 0.05);
  await p.diz('capi', 'tm_cri_oi'); p.dica('Segure o dedo!'); let k = 0;
  const cresce = x.cada((dt) => { if (p.dedo.baixo) { k = min(1, k + dt / 1.5); const q = p.naFrente(-0.6); luz.position.lerp(v3(clamp(q.x, -1.3, 1.3), clamp(q.y, 1.4, 3.4), -0.6), min(1, dt * 7)); } else k = max(0, k - dt / 3); luz.scale.setScalar(0.05 + k * 1.05 + sin(t * 3) * 0.02); x.ceu(mix(0x080a1c, 0x5a4a6a, k), 0.1 + k * 0.9, 0xffe6b8, 0.14 + k * 0.3); });
  p.certo = () => (p.dedo.baixo || k >= 1 ? null : { de: v3(0, 2.3, -0.6), segura: 1.8 }); p.parado = 2.4;
  await p.ate(() => k >= 1); cresce(); x.solta(); p.dica(''); dia(1); som.fx('carrilhao', 0.4); p.brilhos(luz.position.clone(), 18); capi.c.sente = ''; capi.c.humor = 'feliz'; x.ceu(0xffeec6, 2.4, 0xfff1dc, 0.95, 0.9);
  const de = luz.position.clone(); void c.anima(1.6, (q) => { const s = suave(q); luz.position.lerpVectors(de, v3(0, 5.4, -6), s); luz.scale.setScalar(1.1 + s * 0.8); }).catch(() => 0); p.faz('palmas', 'capi'); await p.diz('capi', 'tm_cri_1');
  // 2: as nuvens sobem e aparece o mar
  dia(2); const m = mar(46); m.o.position.y = -1.6; m.ceu.value.set(0xd3ecf6); p.grupo.add(m.o); c.coisas.push(m.o); p.postas.push(m.o); const nuvens = c.poe(faz((o) => { nuvem(o, -1.15, 0.1, -1.4, 1.5); nuvem(o, 0.35, 0.35, -2.2, 1.9); nuvem(o, 1.35, -0.05, -1.2, 1.35); nuvem(o, -0.35, -0.25, -0.8, 1.2); nuvem(o, 2.6, 0.5, -3, 2); nuvem(o, -2.8, 0.55, -3, 2); }), 0, 0.75, 0);
  void c.anima(1.2, (q) => { m.o.position.y = -1.6 + suave(q) * 1.48; }).catch(() => 0); som.fx('onda1', 0.3); brota(x, nuvens, 1, 0.7); let sobe = 0, y0 = 0, k0 = 0; void p.diz('capi', 'tm_cri_2', false); p.dica('Puxe as nuvens para cima!');
  const nuv = x.cada((dt) => { nuvens.position.y += (0.75 + sobe * 2.55 - nuvens.position.y) * min(1, dt * 8); nuvens.position.x = sin(t * 0.4) * 0.12; x.ceu(mix(0xffeec6, 0x8fd3f4, sobe), 2.4 + sobe * 0.2, 0xfff1dc, 0.95); });
  p.aoPegar = (d) => { y0 = d.y; k0 = sobe; }; p.aoMover = (d) => { if (d.baixo) sobe = clamp(k0 + (y0 - d.y) / (p.m.medida.a * 0.32), 0, 1); }; p.certo = () => (sobe < 1 && !p.dedo.baixo ? { de: v3(0, 1.0 + sobe * 2, -0.6), para: v3(0, 3.7, -0.6) } : null); p.parado = 1.5;
  await p.ate(() => sobe >= 1 && !p.dedo.baixo); x.solta(); p.dica(''); p.brilhos(v3(0, 3.2, -0.5), 12); som.fx('sopro', 0.3, 1.3); await p.espera(0.8); nuv();
  // 3: a terra sobe do mar, e as plantas nascem no toque
  dia(3); const ilha = c.poe(faz((o) => { o.cor(0xeed39a, 1, 'pedra').tubo(2.42, 2.62, 0.3, 0, -0.32, 0, 0, 0, 0, 44).cor(0x86b957, 1, 'palha').tubo(2.18, 2.34, 0.16, 0, -0.16, 0, 0, 0, 0, 44); for (let i = 0; i < 22; i++) { const a = i * 2.4, d = 0.5 + (i % 5) * 0.36; o.cor(o.um([0x7aae4d, 0x93c463]), 1, 'palha').bola(0.16, cos(a) * d, 0, sin(a) * d, 1.6, 0.12, 1.2, 0, a, 0, 9); } }), 0, -1.1, -0.72); ilha.scale.z = 0.8;
  som.fx('onda2', 0.35); await c.anima(1.5, (q) => { const s = suave(q); ilha.position.y = -1.1 * (1 - s); r.position.y = 0.42 * (1 - s); apoio.position.y = 0.26 - s * 0.7; apoio.scale.setScalar(max(0.001, 1 - s)); }); apoio.visible = false; p.poeira(v3(0, 0, 0.6), 7);
  const ONDE = ([[0.42, -2.0], [-0.62, -1.75], [1.35, -1.35], [0.62, -0.72], [1.62, -0.35], [-1.62, -0.95], [-0.2, -0.95]] as const).slice(0, 5 + x.n), PLANTA = [(): THREE.Group => arvore(0x6da544, 0xe0483f), (): THREE.Group => arvore(0x7db552), (): THREE.Group => palmeira(1.9, 0.6), (): THREE.Group => florzinha(0xf58aa8, 0.5), (): THREE.Group => florzinha(0xffd45c, 0.46), (): THREE.Group => arvore(0x5c9a45, 0xf6a53a), (): THREE.Group => florzinha(0x9a7be0, 0.44)], TAM = [0.62, 0.5, 0.62, 1.15, 1.15, 0.52, 1.1];
  const montes = ONDE.map(([X, z]) => c.poe(faz((o) => { o.cor(0x8a5f3c, 1, 'pedra').bola(0.17, 0, 0.0, 0, 1.2, 0.5, 1, 0, 0, 0, 14).cor(0x7cbb4c, 0.8).bola(0.045, 0.02, 0.12, 0.02, 1, 1.5, 1, 0, 0, 0, 8); }), X, 0, z)), nasceu = new Set<number>(); montes.forEach((o, i) => brota(x, o, 1, 0.4, i * 0.08));
  x.cada(() => montes.forEach((o, i) => { if (!nasceu.has(i) && o.scale.x > 0.8) o.scale.setScalar(1 + sin(t * 4 + i) * 0.09); })); void p.diz('capi', 'tm_cri_3', false); p.dica('Toque na terra!');
  while (nasceu.size < ONDE.length) { const i = await x.toque(() => ONDE.map(([X, z], q) => (nasceu.has(q) ? null : v3(X, 0.1, z))), 60); nasceu.add(i); montes[i].visible = false; const [X, z] = ONDE[i], o = c.poe(PLANTA[i](), X, 0, z); brota(x, o, TAM[i], 0.6); c.nota(nasceu.size); som.fx('folha1', 0.4, 1.2); p.brilhos(v3(X, 0.3, z), 6); }
  p.dica(''); await p.espera(0.6);
  // 4: o sol de um lado, a lua do outro
  dia(4); luz.visible = false; const sol = c.poe(faz((o) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; o.cor(0xffb63a, 0.6, 'liso', 0.5).capsula(0.045, 0.13, cos(a) * 0.45, sin(a) * 0.45, 0, 0, 0, a - PI / 2); } o.cor(0xffd24a, 0.55, 'liso', 0.6).bola(0.34, 0, 0, 0, 1, 1, 0.5, 0, 0, 0, 30).halo(0, 0, 0, 0xffe08a, 1.7, 0.1, 0.45); }), 0.45, 1.05, 1.15), lua = c.poe(faz((o) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.36, 0.7, PI * 2 - 0.7, false); s.absarc(0.2, 0, 0.27, PI * 2 - 1.05, 1.05, true); o.cor(0xfff3c4, 0.7, 'liso', 0.55).forma(s, 0.1, 0, 0, 0, 0, 0, 0.35, 1, 0.04, 20).halo(0, 0, 0, 0xdfe6ff, 1.3, 0.2, 0.4); }), 1.35, 0.95, 1.15);
  const CASA = [v3(1.05, 3.6, 0.3), v3(-1.05, 3.6, 0.3)], anel = CASA.map((v, i) => { const o = c.poe(faz((q) => { for (let j = 0; j < 14; j++) { const a = (j / 14) * PI * 2; q.cor(i ? 0xdfe6ff : 0xffe08a, 0.6, 'liso', 0.6).bola(0.035, cos(a) * 0.5, sin(a) * 0.5, 0, 1, 1, 0.6, 0, 0, 0, 8); } }), v.x, v.y, v.z); brota(x, o, 1, 0.5); return o; }); x.cada((dt) => anel.forEach((o, i) => { o.rotation.z += dt * (i ? -0.5 : 0.5); }));
  const astros: Peca[] = [{ o: sol, casa: v3(0.45, 1.05, 1.15) }, { o: lua, casa: v3(1.35, 0.95, 1.15) }]; brota(x, sol); brota(x, lua, 1, 0.5, 0.15); void p.diz('capi', 'tm_cri_4', false); p.dica('Leve para o céu!'); let postos = 0; const avisa = lembrete(x);
  const largaAstro = arrasta(x, astros, { z: 0.6, lim: [-1.7, 1.7, 0.5, 4] }, (q, i, onde) => { const a = qualAlvo(x, onde, CASA, 0.75); if (a < 0) return; if (a !== i) { som.nao(); avisa('tm_cri_erra'); return; } q.presa = true; postos++; anel[i].visible = false; c.nota(postos * 3); void c.leva(q.o, CASA[i], 0.35, 0.1).then(() => p.brilhos(CASA[i], 10)).catch(() => 0); if (i) x.ceu(0x333c78, 1.0, 0xbcc8ff, 0.62, 0.9); else x.ceu(0x86cff4, 2.8, 0xfff0d0, 0.95, 0.9); }, () => { const i = astros.findIndex((q) => !q.presa); return i < 0 ? null : [astros[i], CASA[i]]; });
  await p.ate(() => postos === 2); largaAstro(); p.dica(''); const estrelas = c.poe(faz((o) => estrelinhas(o, 60, 4.5, 3, 8, -9)), 0, 0, 0); estrelas.visible = false; x.ceu(0x2f3872, 0.95, 0xbcc8ff, 0.6, 0.8); await p.espera(0.8); estrelas.visible = true; som.fx('estrelas', 0.4); p.faz('olha', 'capi'); await p.espera(1.8); estrelas.visible = false; x.ceu(0x86cff4, 2.7, 0xfff0d0, 0.95, 1.1); await p.espera(0.8);
  // 5: quem nada desce para o mar; quem voa sobe para o céu
  dia(5); void p.diz('capi', 'tm_cri_5', false); p.dica('Mar ou céu?'); const nada = [0xf58a3c, 0x5f8fe0, 0xe56a7c], fila = mistura([0, 1, 2, 3, 4, 5]).slice(0, 4 + x.n), giro: ((dt: number) => void)[] = [], nadadores: THREE.Object3D[] = []; if (fila.every((i) => i % 2 === fila[0] % 2)) fila[1] = (fila[1] + 1) % 6; x.cada((dt) => giro.forEach((f) => f(dt)));
  for (const [ordem, i] of fila.entries()) {
    const voa = i % 2 === 1, ave = voa ? passarinho(i >> 1) : null, o = voa ? ave!.g : i === 4 ? golfinho() : peixinho(nada[(i >> 1) % 3], 0xfff0d8), tam = voa ? 0.95 : i === 4 ? 0.9 : 1.9, casa = v3(0.5, 1.55, 1.0), bolha = c.poe(faz((q) => q.cor(0xdff5ff, 0.1, 'liso', 0.12).aro(0.52, 0.02, 0, 0, 0, 0, 0, 0, PI * 2, 40).halo(0, 0, 0, 0xcfeeff, 1.5, 0, 0.35)), casa.x, casa.y, casa.z); c.poe(o, casa.x, casa.y, casa.z, tam, voa ? 0.5 : PI / 2); brota(x, o, tam); brota(x, bolha, 1, 0.4); som.fx('bolha', 0.4);
    let foi = false, tt = 0; giro.push((dt) => { tt += dt; ave?.bate(tt, foi ? 9 : 6); if (!foi) bolha.position.copy(o.position); }); const pc: Peca = { o, casa };
    const larga = arrasta(x, [pc], { z: 1.0, lim: [-1.5, 1.6, -0.35, 3.7] }, () => { const y = o.position.y; if (abs(y - casa.y) < 0.5) return; if (y > casa.y !== voa) { som.nao(); avisa('tm_cri_erra'); return; } pc.presa = true; foi = true; }, () => [pc, v3(0.5, voa ? 3.4 : 0.0, 1.0)]); await p.ate(() => foi); larga(); bolha.visible = false; c.nota(ordem + 1); som.fx(voa ? 'passaro2' : 'agua2', 0.35);
    const a0 = ordem * 1.7, dono = o; if (!voa) nadadores.push(o); if (voa) giro.push((dt) => { const a = a0 + tt * 0.55; dono.position.lerp(v3(cos(a) * 1.35, 2.75 + sin(tt * 1.3) * 0.16 + (ordem % 2) * 0.35, -0.5 + sin(a) * 0.9), min(1, dt * 2.4)); dono.rotation.y = -a; }); else giro.push((dt) => { const X = sin(a0 + tt * 0.45) * 1.55, dir = cos(a0 + tt * 0.45) > 0; dono.position.lerp(v3(X, -0.08 + max(0, sin(tt * 1.6 + a0)) * 0.3, 1.75 + (ordem % 3) * 0.24), min(1, dt * 2.6)); dono.rotation.y += ((dir ? PI / 2 : -PI / 2) - dono.rotation.y) * min(1, dt * 4); dono.rotation.x = -cos(tt * 1.6 + a0) * 0.35; });
    await p.espera(0.35);
  }
  p.dica(''); await p.espera(0.4);
  // 6: os bichos saem das moitas
  dia(6); const M6 = ([[0.98, 0.02], [0.05, -0.35], [1.72, -0.85], [-0.42, 0.22], [-1.35, -0.42]] as const).slice(0, 3 + x.n), BICHOS = mistura(['elefante', 'girafa', 'vaca', 'ovelhinha', 'porco', 'cavalo'] as Manso[]), moitas = M6.map(([X, z], i) => { const o = c.poe(moita(0.62, 0.42, i + 3), X, 0, z); brota(x, o, 1, 0.45, i * 0.1); return o; }), soltos: Bichao[] = [], achou = new Set<number>(); x.cada((dt) => { soltos.forEach((b) => b.passo(dt)); moitas.forEach((o, i) => { if (!achou.has(i)) o.rotation.z = sin(t * 9 + i * 2) * 0.05 * (sin(t * 1.4 + i) > 0.4 ? 1 : 0); }); }); void p.diz('capi', 'tm_cri_6', false); p.dica('Toque nas moitas!');
  while (achou.size < M6.length) { const i = await x.toque(() => M6.map(([X, z], q) => (achou.has(q) ? null : v3(X, 0.25, z))), 60); achou.add(i); const [X, z] = M6[i]; som.fx('mato1', 0.4); p.folhas(v3(X, 0.4, z), 9, 1.6); void c.some(moitas[i], 0.25).catch(() => 0); const b = manso(BICHOS[i]); c.poe(b.g, X, 0, z, 1, X > 0.6 ? -0.5 : 0.4); brota(x, b.g, 0.52, 0.5); b.pula(); soltos.push(b); c.nota(achou.size + 2); }
  p.dica(''); await p.espera(0.8);
  nadadores.forEach((o) => { o.visible = false; }); p.camera(-0.7, 0.95, 0.5, 2.35, 3.1, 1.2, 0.14); capi.giro = 0.15; await p.espera(0.9); void p.diz('capi', 'tm_cri_voce', false); p.faz('abraca', 'capi'); await p.espera(1.4); p.coracoes(capi, 8); await p.ate(() => !p.tela.querySelector('.fala.on'));
  // 7: descanso
  dia(7); nadadores.forEach((o) => { o.visible = true; }); p.camera(0, 1.75, -0.3, 3.75, 5.1, 1.6, 0.16); x.ceu(0xf6c08e, 1.7, 0xffd0a0, 0.8, 2); som.fx('respira', 0.3); p.faz('espreguica', 'capi'); await p.diz('capi', 'tm_cri_7'); p.faz('boceja', 'capi'); const vidro = c.poe(vidrinho(), -0.28, 0, 1.05, 0.95); brota(x, vidro, 0.95); som.brilho(); p.brilhos(v3(-0.28, 0.4, 1.1), 10); await p.espera(1.9);
}

/* ---------- dinossauros ---------- */
const CORES: Record<Tipo, [number, number]> = { pescoco: [0x7fb58c, 0xdcefc6], chifre: [0xd98a6a, 0xf8dcc0], placa: [0x7f9fd0, 0xd8e6f8] };
export async function dinos(x: Roda): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0xc3e8e0, 2.5, 0xfff0d0, 0.88); const todos: Dino[] = []; x.cada((dt) => todos.forEach((d) => d.passo(dt)));
  const mato = (): void => { terra(x, 0x9cbd5e); c.poe(vulcao(), -3.4, 0, -14, 1.15); for (const [X, z, h, g] of [[-3.0, -5.2, 2.9, 0], [3.1, -5.6, 3.2, 2], [-4.6, -7.5, 3.4, 1], [4.6, -7.8, 3.3, 3], [1.2, -8.4, 3.0, 4]] as const) c.poe(coqueiroAntigo(h, g), X, 0, z); for (const [X, z, a] of [[-2.35, -3.4, 0.9], [2.4, -3.5, 1.0], [-1.95, 1.7, 0.55], [2.0, 1.9, 0.6], [0.1, -5.6, 1.1], [3.4, -2.2, 0.9], [-3.4, -1.8, 0.8]] as const) c.poe(samambaia(a), X, 0, z); };
  mato(); const novo = (tipo: Tipo, cor: number, claro: number, bebe = false): Dino => { const d = dino(tipo, cor, claro, bebe); todos.push(d); return d; };
  const capi = await p.entra('capi', -1.12, 0.75, 0.55, 0.6); p.camera(0, 1.5, -0.8, 4.2, 5.4, 0, 0.17); p.faz('olha', 'capi'); await p.espera(0.6);
  // o grandão chega: o chão treme um tiquinho
  const g = novo('pescoco', ...CORES.pescoco); c.poe(g.g, 4.6, 0, -2.3, 0.95, -PI / 2); g.anda = 1; let pisa = 0; const passos = x.cada((dt) => { if ((pisa -= dt) < 0) { pisa = 0.46; som.fx('pouso', 0.3, 0.6); p.poeira(g.g.position.clone().add(v3(-0.4, 0, 0.3)), 2); } });
  capi.c.sente = 'medo'; void p.diz('capi', 'tm_din_oi', false); await c.anima(3.0, (k) => { g.g.position.x = lerp(4.6, 0.85, k); }); passos(); g.anda = 0; g.alto(0.05); await c.anima(0.6, (k) => { g.g.rotation.y = -PI / 2 + 0.45 * suave(k); }); await p.espera(0.7); capi.c.sente = ''; capi.c.humor = 'feliz'; g.come(1.2); p.coracoes(capi, 4); await p.diz('capi', 'tm_din_fofo');
  // cada filhote com a mãe dele
  const tipos = mistura(['pescoco', 'chifre', 'placa'] as Tipo[]).slice(0, x.n ? 3 : 2), XM = x.n ? [-1.42, 0.08, 1.5] : [-0.85, 1.05], maes: Dino[] = [], filhos: { d: Dino; tipo: Tipo }[] = [], corDe = x.n > 1 ? mistura(tipos) : tipos;
  await x.corte(async () => { limpa(x); todos.length = 0; mato(); tipos.forEach((q, i) => { const d = novo(q, ...CORES[q]); c.poe(d.g, XM[i], 0, -2.15, q === 'pescoco' ? 0.62 : 0.72, (XM[i] > 0 ? -1 : 1) * 0.35); maes.push(d); }); mistura(tipos).forEach((q, i) => { const k = tipos.indexOf(q), d = novo(q, ...CORES[corDe[k]], true); c.poe(d.g, (x.n ? [-0.5, 0.36, 1.2] : [-0.15, 0.95])[i], 0, 1.2, 0.82, 0.1); filhos.push({ d, tipo: q }); }); capi.c.raiz.position.set(-1.38, 0, 1.45); capi.giro = capi.c.raiz.rotation.y = 0.7; p.camera(0, 0.95, -0.4, 3.95, 5.0, 0, 0.3); });
  void p.diz('capi', 'tm_din_maes', false); p.dica('Leve o filhote para a mamãe!'); const avisa = lembrete(x), pecas: Peca[] = filhos.map(({ d }) => ({ o: d.g, casa: d.g.position.clone() })), peito = (i: number): THREE.Vector3 => v3(XM[i], 0.55, -1.5); let juntos = 0;
  const larga = arrasta(x, pecas, { y: 0.02, lim: [-1.8, 1.8, -1.5, 2.1], meio: 0.3 }, (q, i, onde) => { const k = qualAlvo(x, onde, tipos.map((_, j) => peito(j)), 0.85); if (k < 0) return; if (tipos[k] !== filhos[i].tipo) { som.nao(); maes[k].g.rotation.y += 0.02; avisa('tm_din_erra'); return; } q.presa = true; juntos++; c.nota(juntos * 2); const d = filhos[i].d, m = maes[k], X = XM[k] + (XM[k] > 0.9 ? -0.42 : 0.42); void c.leva(d.g, v3(X, 0, -1.12), 0.4, 0.25, 0.74).then(() => { d.pula(); m.pula(); m.alto(0.12); som.fx('pop2', 0.35, 1.2); p.coracoes({ c: { raiz: d.g, tamanho: 1 } } as unknown as Ator, 5); }).catch(() => 0); if (juntos < tipos.length) void p.diz('capi', x.varia('tm_din_a', ['tm_din_achou1', 'tm_din_achou2']), false); }, () => { const i = pecas.findIndex((q) => !q.presa); return i < 0 ? null : [pecas[i], peito(tipos.indexOf(filhos[i].tipo))]; });
  await p.ate(() => juntos === tipos.length); larga(); p.dica(''); await p.espera(1.2); x.comemora('capi'); await p.espera(1.4);
  // o pescoço sobe enquanto o dedo segura; soltou na folha, comeu
  const folhas: { o: THREE.Object3D; k: number; v: THREE.Vector3; foi: boolean }[] = []; let fome!: Dino; const quais = [[0.2, 0.55, 0.9], [0.18, 0.45, 0.72, 0.95], [0.15, 0.36, 0.56, 0.76, 0.97]][x.n];
  await x.corte(async () => { limpa(x); todos.length = 0; mato(); fome = novo('pescoco', ...CORES.pescoco); c.poe(fome.g, -0.72, 0, -0.9, 0.92, PI / 2 - 0.12); fome.g.updateMatrixWorld(true); for (const k of quais) { fome.alto(k); for (let i = 0; i < 40; i++) fome.passo(1 / 30); fome.g.updateMatrixWorld(true); const v = fome.boca(v3()); v.x += 0.14; const o = c.poe(folhona(), v.x, v.y, v.z, 1.05); folhas.push({ o, k, v, foi: false }); } fome.alto(0); for (let i = 0; i < 30; i++) fome.passo(1 / 30); c.poe(faz((o) => { const alto = max(...folhas.map((f) => f.v.y)) + 0.4, X = max(...folhas.map((f) => f.v.x)) + 0.34; for (let i = 0; i < 14; i++) { const k = i / 14; o.cor(i % 2 ? 0x9a7048 : 0x8a6240, 0.95, 'madeira').tubo(0.12 - k * 0.04, 0.14 - k * 0.04, alto / 14 + 0.03, X, k * alto, -1.0, 0, 0, 0, 14); } for (const f of folhas) o.cor(0x8a6240, 0.95, 'madeira').barra([X, f.v.y - 0.12, -1.0], [f.v.x + 0.02, f.v.y - 0.16, f.v.z], 0.035, 0.022); for (let i = 0; i < 14; i++) { const a = i * 2.4; o.cor(o.um([0x5c9c3f, 0x6cae48]), 0.95, 'palha').bola(0.3, X + 0.12 + cos(a) * 0.4, alto + 0.12 + sin(i * 1.3) * 0.22, -1.05 + sin(a) * 0.35, 1.1, 0.8, 1, 0, 0, 0, 12); } }), 0, 0, 0); capi.c.raiz.position.set(-1.25, 0, 0.9); capi.giro = capi.c.raiz.rotation.y = 0.7; p.camera(0.15, 1.5, -0.6, 3.9, 4.7, 0, 0.1); });
  void p.diz('capi', 'tm_din_fome', false); p.dica('Segure e solte na folha!'); let k = 0, vai = 1, segura = false, comeu = 0, trava = 0; const VEL = [0.42, 0.5, 0.58][x.n], TOL = [0.13, 0.1, 0.085][x.n];
  const pesc = x.cada((dt) => { folhas.forEach((f, i) => { if (!f.foi) f.o.rotation.z = sin(p.t * 2 + i) * 0.1; }); trava = max(0, trava - dt); if (trava) return; if (p.dedo.baixo) { segura = true; k += dt * VEL * vai; if (k >= 1.04) vai = -1; if (k <= 0) vai = 1; k = clamp(k, 0, 1.04); fome.alto(k); } else if (segura) { segura = false; vai = 1; const f = folhas.filter((q) => !q.foi).sort((a, b) => abs(a.k - k) - abs(b.k - k))[0]; if (f && abs(f.k - k) < TOL) { f.foi = true; comeu++; fome.alto(f.k); trava = 1.5; fome.come(1.6); som.mastiga('folha'); c.nota(comeu * 2 - 1); p.folhas(f.v.clone(), 7, 1); void c.some(f.o, 0.35).catch(() => 0); p.faz('palmas', 'capi'); k = 0; void p.ate(() => trava < 0.3).then(() => fome.alto(0)).catch(() => 0); } else { if (k > 0.1) { som.fx('swish', 0.25, 0.8); avisa('tm_din_quase'); } k = 0; trava = 0.5; fome.alto(0); } } else k = 0; });
  p.certo = () => { const f = folhas.find((q) => !q.foi); return !f || trava || p.dedo.baixo ? null : { de: f.v.clone(), segura: f.k / VEL + 0.02 }; }; p.parado = 2.2;
  await p.ate(() => comeu === folhas.length); await p.espera(1.4); pesc(); x.solta(); p.dica(''); fome.alto(0.35);
  // a lembrança que ficou na pedra
  const f = c.poe(fossil(), -0.35, 0.0, 1.35, 0.9, 0.1); brota(x, f, 0.9); som.fx('pazu1', 0.4); p.brilhos(v3(-0.35, 0.5, 1.4), 12); p.camera(-0.4, 1.0, 0.4, 3.1, 3.9, 1.1, 0.16); capi.c.humor = 'feliz'; await p.diz('capi', 'tm_din_fim'); p.coracoes(capi, 5); await p.diz('capi', 'tm_din_licao');
}

/* ---------- Egito ---------- */
const PALAVRAS = [['DIA', 'PAZ', 'PAI', 'VOZ', 'ASA'], ['VIDA', 'CASA', 'JOSE', 'DOCE', 'ROSA'], ['SABER', 'PODER', 'PRATO', 'CEDRO', 'BRISA']];
export const palavrasEgito = (n: number): string[] => PALAVRAS[n];
export async function egito(x: Roda): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0xaee0ee, 2.7, 0xffe9c4, 0.92);
  const deserto = (): void => { terra(x, 0xe9cc92); c.poe(piramide(3.4), -3.2, 0, -15); c.poe(piramide(2.5, 11), 3.0, 0, -17); c.poe(piramide(1.6, 9), 0.4, 0, -20); };
  deserto(); c.poe(esfinge(), 1.15, 0, -3.6, 1.1, -0.4); c.poe(palmeira(2.4, 0.7), -2.0, 0, -4.2); c.poe(palmeira(2.0, -0.8), 2.9, 0, -6);
  const capi = await p.entra('capi', -1.9, 0.4, 1.2, 0.62); p.camera(0, 1.4, -1.6, 4.4, 5.6, 0, 0.13); void p.anda('capi', -0.55, 0.3, 0.35).catch(() => 0); await p.espera(1.3); p.faz('olha', 'capi'); await p.diz('capi', 'tm_egi_oi');
  const porta = paredeEgito(); x.aoFim(porta.solta);
  await x.corte(async () => { limpa(x); deserto(); c.poe(palmeira(2.6, 0.7), -2.9, 0, -3.2); c.poe(palmeira(2.3, -0.7), 2.9, 0, -3.4); c.poe(porta.g, 0, 0, -1.7); c.poe(faz((o) => { o.cor(0xd9b777, 1, 'pedra').cubo(3.7, 0.16, 0.62, 0, 0, 1.25, 0, 0, 0, 0.05).cor(0xcaa565, 1, 'pedra').cubo(3.5, 0.05, 0.5, 0, 0.14, 1.25, 0, 0, 0, 0.02); }), 0, 0, 0); capi.c.raiz.position.set(-1.28, 0, 0.32); capi.giro = capi.c.raiz.rotation.y = 0.5; p.camera(0, 1.36, -0.3, 3.8, 4.9, 0, 0.13); });
  const lista = mistura(PALAVRAS[x.n]).slice(0, 2), chave = x.html('tm-chave'), palavra = x.html('tm-palavra'), avisa = lembrete(x); let cont = 0;
  for (const [vez, w] of lista.entries()) {
    const l = [...w], outras = mistura(LETRAS_EGITO.filter((q) => !l.includes(q))).slice(0, [0, 2, 2][x.n]), tem = mistura([...l, ...outras]), passo = min(0.54, 2.85 / tem.length), T = min(0.9, passo * 1.85); porta.escreve(w, x.n > 1 ? 'letra' : 'desenho');
    if (x.n > 1) { chave.innerHTML = [...new Set(tem)].sort().map((q) => `<span><img src="${hieroUrl(q)}" alt=""><b>${q}</b></span>`).join(''); chave.classList.add('on'); }
    const pecas: Peca[] = tem.map((q, i) => { const o = bloco(q, i), v = v3((i - (tem.length - 1) / 2) * passo, 0.44, 1.25); c.poe(o, v.x, v.y, v.z, T); brota(x, o, T, 0.4, i * 0.07); x.aoFim(() => (o.userData.solta as () => void)()); return { o, casa: v }; }), cheia = l.map(() => false), vaga = (i: number): THREE.Vector3 => porta.vagas[i].clone().add(porta.g.position); let postas = 0;
    if (!vez) { await p.diz('capi', 'tm_egi_escrita', x.n > 1); if (x.n > 1) void p.diz('capi', 'tm_egi_chave', false); } else void p.diz('capi', 'tm_egi_mais', false); p.dica(x.n > 1 ? 'Ache o desenho de cada letra!' : 'Leve o desenho igual!');
    const larga = arrasta(x, pecas, { z: 0.55, lim: [-1.85, 1.85, 0.3, 3.1] }, (q, i, onde) => { const k = qualAlvo(x, onde, l.map((_, j) => (cheia[j] ? null : vaga(j))), 0.62); if (k < 0) return; const certo = l[k] === tem[i] ? k : -1; if (certo < 0) { som.nao(); avisa('tm_egi_erra'); return; } q.presa = true; cheia[k] = true; postas++; cont++; c.nota(postas); som.fx('toc', 0.3, 0.8); void c.leva(q.o, vaga(k).add(v3(0, 0, 0.06)), 0.28, 0.1, 1.0).then(() => { porta.acende(k); p.brilhos(vaga(k).add(v3(0, 0.1, 0.2)), 6); }).catch(() => 0); }, () => { const k = cheia.findIndex((q) => !q); if (k < 0) return null; const i = pecas.findIndex((q, j) => !q.presa && tem[j] === l[k]); return i < 0 ? null : [pecas[i], vaga(k)]; });
    await p.ate(() => postas === l.length); larga(); p.dica(''); chave.classList.remove('on'); await p.espera(0.5); palavra.textContent = w === 'JOSE' ? 'JOSÉ' : w; palavra.classList.add('on'); som.brilho(); p.faz('palmas', 'capi'); await p.espera(1.6); palavra.classList.remove('on'); for (const q of pecas) void c.some(q.o, 0.3).catch(() => 0); await p.espera(0.4);
  }
  // a porta sobe e aparece o trigo guardado
  porta.solta(); som.fx('prua1', 0.4, 0.7); p.poeira(v3(0, 0.1, -1.2), 8); await c.anima(1.5, (k) => { porta.porta.position.y = suave(k) * 1.5; }); const brilho = c.poe(faz((o) => o.halo(0, 0, 0, 0xffd98a, 2.4, 0, 0.7)), 0, 0.8, -1.35); brota(x, brilho, 1, 0.6); som.brilho(); capi.c.humor = 'feliz'; await p.diz('capi', 'tm_egi_abre');
  void p.anda('capi', -0.62, -0.35, 0.5).catch(() => 0); const sacos = [[0.42, -0.55], [1.0, -0.35], [0.72, 0.12]].map(([X, z], i) => { const o = c.poe(saco([0xd9b277, 0xe2bf88, 0xcfa468][i]), X, 0, z, 0.85, i); brota(x, o, 0.85, 0.5, i * 0.2); return o; }); void sacos; p.camera(0.1, 1.1, -0.7, 3.3, 4.2, 1.4, 0.14); await p.diz('capi', 'tm_egi_jose');
  const rolo = c.poe(papiro('P'), 0.12, 0.19, 1.2, 0.72); brota(x, rolo, 0.8); p.brilhos(v3(0.12, 0.6, 1.25), 9); x.comemora('capi'); p.coracoes(capi, 5); await p.diz('capi', 'tm_egi_fim'); void cont; void ALTO_LETRA; void noAlvo;
}

/* ---------- o muro ---------- */
export const TURMA_MURO: Voz[] = ['ovelha', 'leao', 'coelho'];
export async function muro(x: Roda): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0xb4dff2, 2.6, 0xffecca, 0.9); terra(x, 0xdcc48e);
  c.poe(casinhas(), 0, 0, -4.6); c.poe(muroCaido(), 0, 0, -1.35); for (const [X, z, h] of [[-3.3, -2.4, 2.1], [3.4, -2.6, 2.3]] as const) c.poe(palmeira(h, X), X, 0, z);
  const fila: Voz[] = ['capi', ...TURMA_MURO], X = [-1.3, -0.44, 0.44, 1.3], Z = 1.5, atores: Ator[] = [];
  for (const [i, v] of fila.entries()) atores.push(await p.entra(v, X[i], Z, 0.5, [0.5, 0.48, 0.5, 0.46][i]));
  c.poe(faz((o) => { for (let i = 0; i < 6; i++) o.em(-0.1 + (i % 2) * 0.34, Math.floor(i / 2) * 0.24, (i % 3) * 0.1, (q) => q.cor([0xd9c49c, 0xcfb88c, 0xe2cfa8][i % 3], 1, 'pedra').cubo(0.42, 0.24, 0.3, 0, 0, 0, 0, 0, 0, 0.05), i * 0.3); }), -1.75, 0, 2.3);
  p.camera(0, 0.95, -0.1, 3.95, 4.7, 0, 0.3); atores.forEach((a) => { a.c.humor = 'triste'; }); await p.diz('capi', 'tm_nee_oi'); atores.forEach((a) => { a.c.humor = 'normal'; }); await p.diz('capi', 'tm_nee_pede', false); p.dica('Toque em quem está com a pedra!');
  // oito lugares em duas fileiras; os pequenos já acham uma parte pronta
  const vagas = Array.from({ length: 8 }, (_, i) => v3(((i % 4) - 1.5) * LARGO_PEDRA, 0.4 + Math.floor(i / 4) * 0.4, -1.35)), prontas = [[1, 2, 4, 7], [1, 6], []][x.n], faltam = vagas.map((_, i) => i).filter((i) => !prontas.includes(i)); for (const i of prontas) c.poe(pedraDoMuro(i), vagas[i].x, vagas[i].y, vagas[i].z);
  // quem está em cima de um vazio espera a de baixo
  faltam.sort((a, b) => a - b); const avisa = lembrete(x, 6), PRAZO = [12, 3.6, 2.6][x.n], mao = (a: Ator): THREE.Vector3 => { const r = a.c.raiz, s = r.scale.x * (a.c.tamanho || 1); return v3(r.position.x + sin(r.rotation.y) * 0.62 * s, 0.5 * s, r.position.z + cos(r.rotation.y) * 0.62 * s); }, meio = (a: Ator): THREE.Vector3 => a.c.raiz.position.clone().add(v3(0, 0.75 * a.c.raiz.scale.y, 0.2)); let nota = 0;
  for (const [vez, lugar] of faltam.entries()) {
    const o = c.poe(pedraDoMuro(lugar), -1.7, 0.5, 2.3, 0.5); await c.leva(o, mao(atores[0]), 0.35, 0.4, 0.62); const rapido = vez >= faltam.length / 2 ? 0.78 : 1;
    if (vez && vez === Math.floor(faltam.length / 2)) void p.diz('capi', 'tm_nee_rapido', false); if (vez === faltam.length - 1) void p.diz('capi', 'tm_nee_quase', false);
    for (let k = 0; k < fila.length; k++) {
      const a = atores[k]; a.giro = 0.75; som.fx('pmad1', 0.25, 0.9 + k * 0.08);
      for (;;) {
        const solta = x.leva(a, o, 0.62), ate = p.t + PRAZO * rapido; let foi = false; p.aoPegar = (d) => { const s = p.naTela(meio(a)); if (Math.hypot(s.x - d.x, s.y - d.y) < 66) foi = true; else if (atores.some((q) => { const w = p.naTela(meio(q)); return Math.hypot(w.x - d.x, w.y - d.y) < 44; })) som.fx('toc', 0.2, 0.7); }; p.certo = () => ({ de: meio(a) }); p.parado = vez ? 1.2 : 1.7;
        await p.ate(() => foi || p.t > ate); x.solta(); solta(); if (foi) break;
        const d0 = o.position.clone(); await c.anima(0.32, (q) => { o.position.y = lerp(d0.y, 0.02, q * q); }); som.fx('pouso', 0.4, 0.8); p.poeira(o.position.clone(), 6); avisa('tm_nee_caiu'); a.c.agir('coca'); await p.espera(1.1); await c.leva(o, mao(a), 0.3, 0.1);
      }
      c.nota([0, 1, 2, 4][k] + (nota % 2)); a.giro = 0.35; a.c.agir('palmas'); if (k < 3) await c.leva(o, mao(atores[k + 1]), 0.34, 0.42, 0.62); else { nota++; await c.leva(o, vagas[lugar], 0.55, 0.7, 1); som.fx('pouso', 0.35, 1.1); p.poeira(vagas[lugar].clone().add(v3(0, 0, 0.3)), 5); }
    }
  }
  p.dica(''); const topo = c.poe(ameias(), 0, 1.2, -1.35); brota(x, topo, 1, 0.6); som.fx('buzina', 0.12, 1.4); [[-1.78, 0xe0604c], [1.62, 0x3f8fc4], [0, 0xf0b93e]].forEach(([q, cor], i) => { const b = c.poe(bandeirola(cor), q, i === 2 ? 1.3 : 2.3, -1.35); brota(x, b, 1, 0.5, 0.3 + i * 0.15); }); p.confete(); atores.forEach((a) => { a.giro = 0; a.c.jeito = null; }); x.comemora(...fila); await p.espera(1.2); await p.diz('capi', 'tm_nee_fim'); atores.forEach((a) => p.coracoes(a, 2)); await p.diz('capi', 'tm_nee_licao');
}
export { bracosAbertos, paraCima };
