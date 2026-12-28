/** Farol, circo, castelo e arca. */
import * as THREE from 'three';
import type { Parte } from '../dados';
import { arca as arcaFora, mar, pomba } from '../fe/pecas';
import { tempo } from '../festas/obra';
import { ARCO } from '../mundos/arca';
import { v3 } from '../palco';
import type { Pose } from '../capivara';
import { mistura, type Roda } from '../raposa/conto';
import { suave } from '../raposa/pecas';
import { nasceBicho } from '../soltos/especies';
import type { Peca } from '../brigas/cena';
import { manso } from './bichos';
import { clarao, estrelaDourada, faz } from './pecas';
import { arma, barquinho, bolota, cavalete, escudoAzul, espadaDeLuz, facho, furo, ilhota, martelo, muralha, pingos, plateia, porao, prato, prego, remendo, rochedo, tenda, vareta, type Arma } from './pecas2';

const { sin, cos, PI, min, max, abs, hypot, atan2 } = Math;
const { clamp, lerp } = THREE.MathUtils;
export interface Extra { /** Veste por cima do que ela usa; sem nada, volta a roupa dela. */ traje(usa?: Partial<Record<Parte, string>>): void }
/** Some com o campo: o lugar tem o próprio chão. */
const semCampo = (x: Roda): void => { const { g } = x.p.cenario; g.visible = false; x.aoFim(() => { g.visible = true; }); };

/* ---------- farol ---------- */
const PASSAGEIRO = ['gato', 'caramelo', 'sapo', 'pato', 'esquilo'] as const;
export async function farol(x: Roda): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0x232a5e, 0.75, 0xb4c4ff, 0.62);
  const m = mar(46); m.ceu.value.set(0x232a5e); m.cor.value.set(0x20497f); const clara = (m.o.material as THREE.ShaderMaterial).uniforms.clara.value as THREE.Color; clara.set(0x3f74a8); p.grupo.add(m.o); c.coisas.push(m.o); p.postas.push(m.o);
  c.poe(ilhota(), 0, 0, -3.75);
  const capi = await p.entra('capi', 0.32, -3.35, 0, 0.58); capi.c.raiz.position.y = 0.23; x.aoFim(() => { capi.c.raiz.position.y = 0; });
  p.camera(0, 1.35, -1.0, 4.25, 7, 0, 0.62);
  // as pedras formam portões: em cada fileira sobra um lugar para passar
  const fileiras = [[0.55], [1.05, -0.2], [1.35, 0.35, -0.7]][x.n], vaos = fileiras.map((_, i) => (i % 2 ? 3 - Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2))), RX = [-1.6, -0.8, 0, 0.8, 1.6], pedras: { v: THREE.Vector3; r: number }[] = [];
  fileiras.forEach((z, i) => RX.forEach((X, k) => { if (k === vaos[i]) return; const v = v3(X + sin(k * 5 + i) * 0.05, 0, z + cos(k * 3 + i) * 0.07), r = 0.27; c.poe(rochedo(r, k + i * 5), v.x, 0, v.z); pedras.push({ v, r }); }));
  const VAO = fileiras.map((z, i) => v3(RX[vaos[i]], 0, z));
  // o facho sai da lâmpada e segue o dedo
  const LAMPADA = v3(-0.95, 2.45, -3.95), luz = v3(0, 0.1, 1.7), alvo = luz.clone(), f = facho(), mancha = clarao(0.78, '#ffdf8e', 0.85), dir = v3(); f.renderOrder = 6; mancha.renderOrder = 5; p.grupo.add(f, mancha); c.coisas.push(f, mancha); f.position.copy(LAMPADA); mancha.position.y = 0.11;
  let aceso = 1; x.cada((dt) => { if (p.dedo.baixo) { const q = p.noChao(0.05); alvo.set(clamp(q.x, -2, 2), 0.1, clamp(q.z, -2.3, 2.4)); } luz.lerp(alvo, min(1, dt * 9)); dir.copy(luz).sub(LAMPADA); const l = dir.length(); f.quaternion.setFromUnitVectors(v3(0, -1, 0), dir.normalize()); f.scale.set(1.15, l, 1.15); (f.material as THREE.ShaderMaterial).uniforms.forca.value = aceso; mancha.position.x = luz.x; mancha.position.z = luz.z; (mancha.material as THREE.MeshBasicMaterial).opacity = 0.85 * aceso; });
  p.faz('olha', 'capi'); await p.diz('capi', 'ps_far_oi'); p.dica('Arraste a luz!');
  const quantos = [3, 3, 4][x.n], CAIS = [v3(0.7, 0, -2.0), v3(1.82, 0, -2.05), v3(0.05, 0, -2.25), v3(-0.62, 0, -2.2)], cores = mistura([[0xe0564a, 0xffd45c], [0x3f8fc4, 0xff9a6a], [0x5aa65a, 0xf6c3d6], [0x8a63b8, 0x9fdcf0]]), quem = mistura([...PASSAGEIRO]); let falou = -9;
  for (let i = 0; i < quantos; i++) {
    const [cor, vela] = cores[i], b = c.poe(barquinho(cor, vela), [-0.9, 0.95, 0.1, -0.5][i], 0, 3.6, 0.3), g = nasceBicho(quem[i]); g.g.scale.multiplyScalar(2.7); g.g.position.set(-0.75, 0.62, 0); g.g.rotation.y = 0.6; b.add(g.g);
    const v = v3(), pos = b.position; let rumo = PI / 2, bateu = 0, chegou = false, solto = false, t = i; const lado = VAO.flatMap((q) => [v3(q.x, 0, q.z + 0.42), v3(q.x, 0, q.z - 0.42)]).concat(v3(1.25, 0, -1.15)); let k = 0;
    som.fx('buzina', 0.12, 1.3); b.rotation.y = rumo;
    x.cada((dt) => {
      t += dt; if (g.cabeca) g.cabeca.rotation.y = sin(t * 1.1) * 0.4; if (g.rabo) g.rabo.rotation.z = sin(t * 7) * 0.4;
      pos.y = -0.06 + m.altura(pos.x, pos.z) * 0.8; b.rotation.z = sin(t * 1.7) * 0.05; b.rotation.x = cos(t * 1.3) * 0.05; if (!solto || chegou) return;
      const dx = luz.x - pos.x, dz = luz.z - pos.z, d = hypot(dx, dz), ve = d < 1.55 && d > 0.12 ? min([0.85, 0.95, 1.05][x.n], d * 1.7) : 0; v.x += ((dx / (d || 1)) * ve - v.x) * min(1, dt * 2.6); v.z += ((dz / (d || 1)) * ve - v.z) * min(1, dt * 2.6); pos.x += v.x * dt; pos.z += v.z * dt; bateu = max(0, bateu - dt);
      for (const q of pedras) { const px = pos.x - q.v.x, pz = pos.z - q.v.z, D = hypot(px, pz), R = q.r + 0.26; if (D < R) { pos.x = q.v.x + (px / D) * R; pos.z = q.v.z + (pz / D) * R; const bat = -(v.x * px + v.z * pz) / D; if (bat > 0.12) { v.x += (px / D) * bat * 1.5; v.z += (pz / D) * bat * 1.5; if (!bateu) { bateu = 1.2; som.fx('toc', 0.4, 0.7); som.fx('agua2', 0.2); p.poeira(pos.clone().setY(0.1), 4); if (p.t - falou > 8) { falou = p.t; void p.diz('capi', 'ps_far_pedra', false); } } } } }
      pos.x = clamp(pos.x, -1.95, 1.95); pos.z = clamp(pos.z, -1.75, 2.2); const sp = hypot(v.x, v.z); if (sp > 0.08) { let a = atan2(-v.z, v.x) - rumo; a = atan2(sin(a), cos(a)); rumo += a * min(1, dt * 3.4); b.rotation.y = rumo; }
      if (k < lado.length - 1 && (hypot(pos.x - lado[k].x, pos.z - lado[k].z) < 0.36 || pos.z < lado[k].z - 0.1)) k++;
      if (pos.z < -0.95 && hypot(pos.x - 1.25, pos.z + 1.15) < 0.62) chegou = true;
    });
    // a mãozinha puxa a luz pelo caminho livre, um pouco na frente do barco
    p.certo = () => { if (!solto || chegou) return null; const w = lado[k], dx = w.x - pos.x, dz = w.z - pos.z, d = hypot(dx, dz) || 1, q = min(d + 0.12, 1.0); return { de: luz.clone(), para: v3(pos.x + (dx / d) * q, 0.05, pos.z + (dz / d) * q) }; }; p.parado = 2.2;
    await c.anima(1.5, (q) => { pos.z = 3.6 - suave(q) * 1.55; }); solto = true; await p.ate(() => chegou); p.certo = null; p.mao(null);
    const de = pos.clone(), r0 = rumo; c.nota(i * 2 + 1); som.fx('sineta', 0.3); await c.anima(1.1, (q) => { const s = suave(q); pos.x = lerp(de.x, CAIS[i].x, s); pos.z = lerp(de.z, CAIS[i].z, s); b.rotation.y = lerp(r0, PI / 2, s); }); p.brilhos(pos.clone().setY(0.7), 7); p.coracoes(capi, 2); p.faz('palmas', 'capi');
    if (i < quantos - 1) await p.diz('capi', x.varia('ps_far_u', ['ps_far_um', 'ps_far_dois', 'ps_far_tres']), false);
  }
  // o dia nasce
  p.dica(''); x.ceu(0xffd9b0, 2.3, 0xffe3c0, 0.8, 2.6); const [a0, a1, a2] = [m.ceu.value.clone(), m.cor.value.clone(), clara.clone()], [b0, b1, b2] = [new THREE.Color(0xffd9b0), new THREE.Color(0x3f93bd), new THREE.Color(0x8fd0de)];
  await c.anima(2.6, (q) => { m.ceu.value.lerpColors(a0, b0, q); m.cor.value.lerpColors(a1, b1, q); clara.lerpColors(a2, b2, q); aceso = 1 - q; }); som.fx('gaivota1', 0.2); x.comemora('capi'); p.coracoes(capi, 6); await p.diz('capi', 'ps_far_fim');
}

/* ---------- circo ---------- */
export async function circo(x: Roda): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0x4a2436, 2.2, 0xffe6c0, 0.72); c.poe(tenda(), 0, 0, -1.0); const gente = [0, 1, 2].map((i) => c.poe(plateia(i), 0, 0, -1.0));
  let t = 0, festa = 0; x.cada((dt) => { t += dt; festa = max(0, festa - dt); gente.forEach((g, i) => { g.position.y = abs(sin(t * (festa ? 7 : 2.2) + i * 1.1)) * (festa ? 0.13 : 0.025); }); });
  const N = [3, 4, 5][x.n], capi = await p.entra('capi', 0, 0.55, 0, 0.62); p.camera(0, 1.78, -0.2, [3.5, 3.9, 3.9][x.n], 4.9, 0, 0.13);
  capi.c.acenar(); festa = 2; som.fx('palma1', 0.25); await p.diz('capi', 'ps_cir_oi');
  const X = Array.from({ length: N }, (_, i) => (i - (N - 1) / 2) * (N > 4 ? 0.74 : 0.9)), COR = [[0xe0564a, 0xffe08a], [0x3f8fc4, 0xfff6e4], [0xf2b23a, 0xe0564a], [0x5aa65a, 0xffe08a], [0x8a63b8, 0xf6c3d6]], ordem = mistura(X.map((_, i) => i));
  const pr = X.map((v, i) => { const alto = 2.02 + (i % 2) * 0.3, z = -0.62; return { v: v3(v, alto, z), vara: c.poe(vareta(alto, COR[i][0]), v, 0, z), o: c.poe(prato(COR[i][0], COR[i][1]), v, alto, z, 1.12), s: 0, on: false, cai: false }; }); pr.forEach((q) => { q.vara.visible = q.o.visible = false; });
  const DURA = [8.5, 7, 5.8][x.n], META = [13, 16, 19][x.n]; let palmas = 0, falou = -9, ganhou = false; const barra = x.html('ps-palmas', '<img src="./arte/i/m_estrela.webp" alt=""><i><u></u></i>'), u = barra.querySelector('u')!;
  const entra = async (i: number): Promise<void> => { const q = pr[i]; c.brota(q.vara); c.brota(q.o); q.vara.visible = q.o.visible = true; q.s = 1; q.on = true; som.fx('pop2', 0.3, 0.9 + i * 0.08); await p.espera(0.4); };
  x.cada((dt) => {
    const vivos = pr.filter((q) => q.on);
    pr.forEach((q, i) => { if (!q.on || q.cai) return; if (!ganhou) q.s -= dt / DURA; const w = (1 - max(0, q.s)) ** 2 * 0.62, a = t * (5 + q.s * 5) + i; q.o.rotation.set(sin(a) * w, q.o.rotation.y + dt * (2.5 + q.s * 13), cos(a) * w, 'YXZ'); q.o.rotation.order = 'XZY'; q.o.position.set(q.v.x + cos(a) * w * 0.1, q.v.y + 0.01, q.v.z + sin(a) * w * 0.1); q.vara.rotation.z = -cos(a) * w * 0.05; if (q.s <= 0) void cai(q).catch(() => 0); });
    if (vivos.length === N && !ganhou && vivos.every((q) => !q.cai)) { palmas += dt / META; u.style.width = `${min(100, palmas * 100)}%`; if (palmas >= 1) ganhou = true; }
  });
  const cai = async (q: (typeof pr)[number]): Promise<void> => {
    q.cai = true; const chao = v3(q.v.x * 0.9, 0.06, 0.15); void c.leva(q.o, chao, 0.62, 0.12).then(() => { som.fx('pop1', 0.35, 0.7); return c.leva(q.o, chao.clone().add(v3(0.12, 0, 0.1)), 0.3, 0.25); }).catch(() => 0); capi.c.sente = 'medo';
    if (p.t - falou > 6) { falou = p.t; void p.diz('capi', 'ps_cir_caiu', false); } await p.espera(1.5); capi.c.sente = ''; som.fx('vupt', 0.2, 1.2); await c.leva(q.o, q.v, 0.45, 0.5); q.s = 0.8; q.cai = false;
  };
  p.aoPegar = (d) => { const [l, i] = pr.map((q, k) => { if (!q.on || q.cai) return [1e9, k]; const a = p.naTela(q.v); return [hypot((a.x - d.x) * 1.1, max(0, abs(a.y - d.y) - 90) + abs(a.y - d.y) * 0.2), k]; }).sort((a, b) => a[0] - b[0])[0]; if (l > 62) return; const q = pr[i], novo = min(1, q.s + 0.6); if (q.s < 0.85) p.brilhos(q.v.clone().add(v3(0, 0.12, 0.1)), 3); q.s = novo; som.fx('vupt2', 0.16, 0.9 + i * 0.1); capi.olha = null; capi.giro = clamp(q.v.x * 0.4, -0.5, 0.5); };
  p.certo = () => { if (ganhou) return null; const q = pr.filter((k) => k.on && !k.cai).sort((a, b) => a.s - b.s)[0]; return q && q.s < 0.62 ? { de: q.v } : null; }; p.parado = 1.4;
  capi.c.jeito = (w: Pose) => { for (const s of [1, -1] as const) { w.braco(s, 1.1 + sin(t * 3 + s) * 0.12, 0.35, 0.2); w.mao(s, 0.5, 0.1); } };
  p.dica('Toque nos pratos para girar!');
  for (let k = 0; k < N; k++) { await entra(ordem[k]); if (k === N - 1) { barra.classList.add('on'); break; } if (k === 1) void p.diz('capi', 'ps_cir_mais', false); const ate = p.t + [4.2, 3.4, 2.8][x.n]; await p.ate(() => p.t > ate); }
  await p.ate(() => ganhou); x.solta(); p.dica(''); capi.c.jeito = null; capi.c.sente = ''; pr.forEach((q) => { q.s = 1; }); festa = 9; som.festa(); som.fx('palma2', 0.3); som.fx('palma3', 0.25, 1, 0.25); p.confete(); x.comemora('capi'); await p.espera(1.9); barra.remove(); p.faz('gira', 'capi'); p.coracoes(capi, 6); await p.diz('capi', 'ps_cir_fim');
}

/* ---------- castelo ---------- */
const ARMAS: Arma[] = ['cinto', 'couraca', 'botas', 'escudo', 'elmo', 'espada'], DICA: Record<Arma, string> = { cinto: 'Ache o cinto!', couraca: 'Ache a couraça!', botas: 'Ache os sapatos!', escudo: 'Ache o escudo!', elmo: 'Ache o capacete!', espada: 'Ache a espada!' };
export async function castelo(x: Roda, m: Extra): Promise<void> {
  const { p, c, som } = x; x.ceu(0xa6dcf5, 2.6, 0xfff1dc, 0.8); c.poe(muralha(), 0, 0, -2.6); const capi = await p.entra('capi', 0, -0.35, 0, 0.86), b = capi.c; p.camera(0, 1.5, 0.1, 3.75, 4.6, 0, 0.2); x.aoFim(() => m.traje());
  const mesa = c.poe(cavalete(), 0, 0, 1.2, 1.12); await p.diz('capi', 'ps_cas_oi');
  const ordem = mistura(ARMAS), lugar = ARMAS.map((_, i) => v3((i - 2.5) * 0.56, 0.43, 1.2)), pecas: Peca[] = ordem.map((a, i) => ({ o: c.poe(arma(a), lugar[i].x, 0.43, 1.2, a === 'espada' ? 0.95 : 1.05), casa: lugar[i], em: -1 })); pecas.forEach((q) => c.brota(q.o));
  // o que ela já vestiu
  const usa: Partial<Record<Parte, string>> = {}, tem = new Set<Arma>(), cinto = faz((o) => o.cor(0x8a5330, 0.85, 'pano').aro(0.53, 0.036, 0, 0.56, 0.02, PI / 2, 0, 0, PI * 2, 44, 1, 1, 1.7).cor(0xf2c14a, 0.3).cubo(0.15, 0.15, 0.05, 0, 0.485, 0.555, 0, 0, 0, 0.025).cor(0x8a5330, 0.85).cubo(0.075, 0.075, 0.055, 0, 0.522, 0.557, 0, 0, 0, 0.012)), esc = c.poe(faz((o) => escudoAzul(o, 0.34, 0)), 0, 0, 0), esp = c.poe(faz((o) => espadaDeLuz(o, 0.8)), 0, 0, 0), mao = v3();
  cinto.traverse((o) => { o.raycast = () => {}; }); b.osso(0).add(cinto); cinto.visible = esc.visible = esp.visible = false; x.aoFim(() => { cinto.removeFromParent(); cinto.traverse((o) => { const q = o as THREE.Mesh; if (q.isMesh) q.geometry.dispose(); }); });
  esc.traverse((o) => { o.castShadow = false; }); let solto = false; x.cada(() => { const s = capi.tam; if (!solto) { b.pontoMao(-1, mao); esc.position.set(mao.x - 0.05 * s, mao.y + 0.03, mao.z + 0.15 * s); esc.rotation.set(0, -0.35, 0); } b.pontoMao(1, mao); esp.position.set(mao.x, mao.y - 0.08, mao.z + 0.05); esp.rotation.set(0.25, 0, -0.18); });
  b.jeito = (w: Pose) => { if (tem.has('escudo') && !solto) { w.braco(-1, -0.2, 0.75, 0.7); w.mao(-1, 0, 0.35); } if (tem.has('espada')) { w.braco(1, -0.1, 0.62, 0.5); w.mao(1, 0, 0.25); } };
  const veste = (a: Arma): void => { tem.add(a); if (a === 'cinto') cinto.visible = !tem.has('couraca'); else if (a === 'escudo') esc.visible = true; else if (a === 'espada') esp.visible = true; else { if (a === 'couraca') { usa.corpo = 'lenda_couraca'; cinto.visible = false; } if (a === 'botas') usa.pes = 'lenda_sandalias'; if (a === 'elmo') usa.cabeca = 'lenda_capacete'; m.traje(usa); } };
  const pede = x.n ? mistura(ARMAS) : null, CORPO = v3(0, 0.4, -0.35); let vez = 0, certos = 0; const quer = (): Arma | null => (pede ? pede[vez] ?? null : null), chama = (): void => { const q = quer(); if (q) { p.dica(DICA[q]); void p.diz('capi', `ps_quer_${q}`, false); } }; if (pede) chama(); else p.dica('Leve cada peça para ela!');
  c.arrasta(pecas, (q, i, onde) => {
    if (c.perto(onde, [CORPO], 0.95) < 0) return; const a = ordem[i], k = quer(); if (k && k !== a) { c.quase(); return; }
    q.presa = true; certos++; vez++; c.nota(certos); const meta = v3(0, { cinto: 0.5, couraca: 0.65, botas: 0.1, escudo: 0.55, elmo: 1.55, espada: 0.55 }[a], 0.15); void c.leva(q.o, meta, 0.3, 0.2, 1).then(() => { q.o.visible = false; veste(a); som.fx('chave', 0.3, 0.9 + certos * 0.05); p.brilhos(meta.clone().setZ(0.4), 9); void p.diz('capi', `ps_arm_${a}`, false); }).catch(() => 0);
    if (pede && vez < 6) { const v = vez; void p.espera(3.4).then(() => { if (vez === v) chama(); }).catch(() => 0); }
  }, () => { const k = quer(), i = pecas.findIndex((q, j) => !q.presa && (!k || ordem[j] === k)); return i < 0 ? null : [pecas[i], CORPO]; });
  await p.ate(() => certos === 6); c.largou(); p.dica(''); await p.espera(3.0); p.faz('gira', 'capi'); som.brilho(); await p.espera(1.4); await c.some(mesa, 0.35);
  // o escudo contra as bolotas do medo
  p.camera(0, 1.72, -0.1, 3.6, 4.3, 1.0, 0.1); await p.diz('capi', 'ps_cas_medo'); solto = true; esp.visible = false; p.dica('Leve o escudo até a bolota!');
  const C = v3(0, 1.0, 0.2), R = 0.98, RAIO = 2.75, LARGA = [0.82, 0.66, 0.52][x.n], TOTAL = [7, 10, 13][x.n], VEL = [0.95, 1.15, 1.4][x.n], onde = (a: number, r: number, z = 0): THREE.Vector3 => v3(C.x + cos(a) * r, C.y + sin(a) * r, C.z + z);
  let ang = PI / 2, meta = PI / 2, feitas = 0, prox = 0.6, falou = -9, n = 0, ultima = 0; const vivas: { o: THREE.Object3D; a: number; r: number; i: number; foi: boolean }[] = [];
  const mira = (): void => { const q = p.naTela(C), d = p.dedo; meta = clamp(atan2(q.y - d.y, d.x - q.x), -PI, PI); if (meta < -PI / 2) meta = PI; meta = clamp(meta, 0, PI); }; p.aoPegar = p.aoMover = mira;
  b.jeito = (w: Pose) => { const l = cos(ang), k = sin(ang); for (const s of [1, -1] as const) { const q = clamp(0.55 + l * s * 0.75, 0, 1); w.braco(s, -0.3 + k * 1.95 * q, 0.75 - k * 0.3, 0.35 + (1 - q) * 0.4); w.mao(s, 0.2, 0.1); } };
  x.cada((dt) => {
    if (!solto) return; ang += (meta - ang) * min(1, dt * 12); const q = onde(ang, R, 0.34); esc.position.copy(q); esc.scale.setScalar(1.12); esc.rotation.set(-sin(ang) * 0.35, cos(ang) * 0.6, 0); if (feitas >= TOTAL) return;
    prox -= dt; if (prox < 0 && vivas.filter((k) => !k.foi).length < 1 + +(x.n > 1)) { prox = [1.5, 1.15, 0.85][x.n]; let a = 0; do a = 0.12 + Math.random() * (PI - 0.24); while (abs(a - ultima) < 0.5); ultima = a; vivas.push({ o: c.poe(bolota(n), 0, 9, 0, 1.15), a, r: RAIO, i: n++, foi: false }); som.fx('range1', 0.08, 1.6); }
    for (const v of vivas) { if (v.foi) continue; v.r -= VEL * dt; const w = onde(v.a, v.r, 0.3); v.o.position.copy(w); v.o.position.y += sin(t2(v.i)) * 0.03; v.o.rotation.set(0, -cos(v.a) * 0.5, sin(t2(v.i) * 0.8) * 0.16);
      if (v.r < R + 0.24 && v.r > R - 0.12 && abs(atan2(sin(ang - v.a), cos(ang - v.a))) < LARGA) { v.foi = true; feitas++; c.nota(feitas); som.fx('boing', 0.28, 1.1); void vira(v.o, v.a).catch(() => 0); }
      else if (v.r < 0.42) { v.foi = true; som.fx('mole2', 0.3); b.sente = 'medo'; void c.some(v.o, 0.25).catch(() => 0); void p.espera(1).then(() => { b.sente = ''; }).catch(() => 0); if (p.t - falou > 6) { falou = p.t; void p.diz('capi', 'ps_cas_ui', false); } } }
  });
  const t2 = (i: number): number => p.t * 5 + i;
  /** Bateu no escudo: o medo vira estrela. */
  const vira = async (o: THREE.Object3D, a: number): Promise<void> => { const q = o.position.clone(), e = c.poe(estrelaDourada(0.15), q.x, q.y, q.z, 0.3); p.brilhos(q, 7); void c.some(o, 0.16); await c.anima(0.75, (k) => { e.position.set(q.x + cos(a) * k * 0.7, q.y + sin(a) * k * 0.9 - k * k * 0.2, q.z); e.rotation.z = k * 5; e.scale.setScalar(k < 0.3 ? 0.3 + k * 3 : 1.2 * (1 - (k - 0.3) / 0.75)); }); e.visible = false; };
  p.certo = () => { const v = vivas.filter((k) => !k.foi).sort((a, k) => a.r - k.r)[0]; return v && feitas < TOTAL && v.r < 2.3 ? { de: onde(ang, R, 0.34), para: onde(v.a, R, 0.34) } : null; }; p.parado = 1.6;
  await p.ate(() => feitas >= TOTAL); x.solta(); p.dica(''); await p.espera(0.6); som.festa(); p.confete(); b.jeito = (w: Pose) => { w.braco(1, 1.75, 0.3, 0.2); w.mao(1, 0.3, 0.1); w.braco(-1, -0.1, 0.6, 0.4); }; solto = false; esp.visible = true; esc.scale.setScalar(1); b.humor = 'feliz'; p.brilhos(v3(0.5, 1.9, 0.3), 14); p.coracoes(capi, 6); await p.diz('capi', 'ps_cas_fim');
}

/* ---------- arca ---------- */
export async function arca(x: Roda): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0x6f86a2, 1.7, 0xffe2b8, 0.62); const Z = -1.35, dentro: THREE.Object3D[] = [c.poe(porao(), 0, 0, Z)];
  // a janela: chuva lá fora
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), new THREE.ShaderMaterial({ uniforms: { uT: tempo, chuva: { value: 1 } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uT, chuva; varying vec2 vU; float h(float n) { return fract(sin(n * 91.7) * 43758.5); }
    void main() { vec3 c = mix(mix(vec3(.62, .85, .97), vec3(.36, .66, .92), vU.y), mix(vec3(.45, .55, .66), vec3(.27, .35, .47), vU.y), chuva); float x = vU.x * 17. + vU.y * 1.6, i = floor(x), y = fract(vU.y * 1.6 + uT * (1.5 + h(i)) + h(i + 3.)); c += smoothstep(.16, 0., abs(fract(x) - .5)) * smoothstep(.0, .35, y) * step(y, .38) * .5 * chuva; gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` })); vidro.position.set(0, 2.98, Z - 0.12); p.grupo.add(vidro); c.coisas.push(vidro); dentro.push(vidro);
  const capi = await p.entra('capi', -0.98, 0.62, 0.3, 0.6), bichos = (['ovelhinha', 'elefante', 'girafa'] as const).map((q, i) => { const b = manso(q); c.poe(b.g, [-0.22, 0.52, 1.32][i], 0, [0.78, 0.0, 0.2][i], [0.74, 0.8, 0.68][i], [0.2, -0.1, -0.45][i]); x.cada((dt) => b.passo(dt)); dentro.push(b.g); return b; });
  p.camera(0, 1.92, -0.3, 3.75, 4.6, 0, 0.12); som.fx('trovao', 0.12, 1.2); capi.c.sente = 'medo'; await p.diz('capi', 'ps_arc_oi'); capi.c.sente = '';
  const LUGARES = mistura([[-1.55, 1.75], [-0.62, 1.62], [0.4, 1.5], [1.5, 1.62], [-1.5, 2.45], [1.52, 2.4], [-1.55, 3.15], [1.5, 3.2], [-0.6, 2.1], [0.75, 2.05]] as [number, number][]), TOTAL = [5, 7, 9][x.n], JUNTO = [2, 3, 3][x.n];
  interface Goteira { v: THREE.Vector3; f: THREE.Object3D; q: THREE.Mesh; m: THREE.Object3D | null; n: number; seca: number }
  const l: Goteira[] = []; let feitas = 0, prox = 0, nivel = -0.03, somT = 0; const agua = new THREE.Mesh(new THREE.PlaneGeometry(14, 7).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0x5fb0d6, transparent: true, opacity: 0.62, roughness: 0.1 })); agua.position.set(0, nivel, 2.3); p.grupo.add(agua); c.coisas.push(agua); dentro.push(agua);
  const nasce = (): void => { const [X, Y] = LUGARES[l.length % LUGARES.length], v = v3(X, Y, Z + 0.02), q = pingos(Y); q.position.set(X, Y - 0.03, Z + 0.09); p.grupo.add(q); c.coisas.push(q); dentro.push(q); const f = c.poe(furo(), X, Y, Z + 0.01); dentro.push(f); c.brota(f); som.fx('agua3', 0.25, 1.1); l.push({ v, f, q, m: null, n: 0, seca: 1 }); };
  x.cada((dt) => {
    const abertas = l.filter((g) => g.n < 3).length; if (l.length < TOTAL && abertas < JUNTO && (prox -= dt) < 0) { prox = [2.4, 1.9, 1.5][x.n]; nasce(); }
    for (const g of l) { const u = (g.q.material as THREE.ShaderMaterial).uniforms; u.uT.value = tempo.value; g.seca += ((g.n >= 3 ? 0 : g.n ? 0.55 : 1) - g.seca) * min(1, dt * 7); u.forca.value = g.seca; }
    nivel += feitas >= TOTAL ? -dt * 0.07 : nivel < 0.13 ? abertas * dt * 0.0045 : 0; nivel = max(-0.03, nivel); agua.position.y = nivel + sin(p.t * 2) * 0.004; if (abertas && (somT -= dt) < 0) { somT = 0.7 + Math.random() * 0.6; som.fx(`agua${1 + Math.floor(Math.random() * 3)}`, 0.09, 1.5); }
  });
  const mt = c.poe(martelo(), 0, 0, 0, 0.95); mt.visible = false; dentro.push(mt); p.dica('Toque na goteira!'); void p.diz('capi', 'ps_arc_prega', false); let bate = 0;
  x.cada((dt) => { if (bate <= 0) return; bate -= dt; mt.rotation.z = -1.15 + abs(sin((bate / 0.26) * PI)) * 0.75; if (bate <= 0) mt.visible = false; });
  p.aoPegar = (d) => {
    const [q, i] = l.map((g, k) => { if (g.n >= 3) return [1e9, k]; const a = p.naTela(g.v); return [hypot(a.x - d.x, a.y - d.y), k]; }).sort((a, b) => a[0] - b[0])[0] ?? [1e9, 0]; if (q > 60) return; const g = l[i]; g.n++;
    if (!g.m) { g.m = c.poe(remendo(i), g.v.x, g.v.y, Z + 0.02, 1.05); dentro.push(g.m); c.brota(g.m); som.fx('pmad1', 0.35); return; }
    const lado = g.n === 2 ? -1 : 1, k = prego(), a = (g.m.children[0]?.rotation.z ?? 0); k.position.set(0.2 * lado, 0.0 + a, 0.06); g.m.add(k); mt.visible = true; bate = 0.26; mt.position.set(g.v.x + 0.21 * lado + 0.3, g.v.y - 0.12, Z + 0.2); som.fx('toc', 0.45, 0.9 + g.n * 0.12); capi.c.agir('palmas');
    if (g.n === 3) { feitas++; c.nota(feitas); p.brilhos(g.v.clone().setZ(Z + 0.25), 6); if (feitas === Math.ceil(TOTAL / 2)) void p.diz('capi', 'ps_arc_mais', false); bichos[feitas % 3].pula(); }
  };
  p.certo = () => { const g = l.find((k) => k.n < 3); return g ? { de: g.v } : null; }; p.parado = 1.2; await p.ate(() => feitas >= TOTAL); x.solta(); p.dica('');
  const u = (vidro.material as THREE.ShaderMaterial).uniforms.chuva; void c.anima(1.8, (k) => { u.value = 1 - k; }).catch(() => 0); x.ceu(0x9fd6f2, 2.4, 0xfff0d4, 0.78, 1.8); await p.espera(1.0); p.faz('olha', 'capi'); await p.diz('capi', 'ps_arc_parou');
  // lá fora: o mar calmo, a pombinha e o arco-íris que a criança pinta
  const m = mar(46), arcos = new THREE.Group(); let pb!: ReturnType<typeof pomba>; const a = capi, A = v3(0, -0.12, -1.9), conves = 0.86 * 0.96 - 0.12;
  await x.corte(async () => {
    dentro.forEach((o) => { o.visible = false; }); m.ceu.value.set(0xbfe6f7); x.ceu(0xbfe6f7, 2.6, 0xfff1dc, 0.85); p.grupo.add(m.o); c.coisas.push(m.o); p.postas.push(m.o); c.poe(faz(arcaFora), A.x, A.y, A.z, 0.96);
    a.tam = 0.42; a.c.raiz.scale.setScalar(0.42); a.c.raiz.position.set(-0.28, conves, A.z + 0.5); a.giro = a.c.raiz.rotation.y = 0.15; x.aoFim(() => { a.c.raiz.position.y = 0; });
    (['ovelhinha', 'girafa'] as const).forEach((q, i) => { const b = manso(q); c.poe(b.g, [-0.9, 0.62][i], conves, A.z + 0.42, [0.42, 0.44][i], i ? -0.2 : 0.3); x.cada((dt) => b.passo(dt)); });
    pb = pomba(true); c.poe(pb.g, 3.2, 3.6, -1.0, 0.72, -1.3); p.camera(0, 1.62, -1.6, 3.9, 5.0, 0, 0.1); p.falaPe = true;
    ARCO.forEach((cor, i) => { const r = 1.72 - i * 0.115, curva = new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, k) => { const w = PI - (k / 32) * PI; return v3(cos(w) * r, sin(w) * r, 0); })), g = new THREE.TubeGeometry(curva, 96, 0.062, 8), o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.9, emissive: cor, emissiveIntensity: 0.18 })); g.setDrawRange(0, 0); arcos.add(o); }); arcos.position.set(0, 0.1, -4.2); arcos.scale.set(1.24, 1.72, 1); p.grupo.add(arcos); c.coisas.push(arcos);
  });
  let voo = 0, pousou = false; x.cada((dt) => { voo += dt; const k = min(1, voo / 3.4), s = suave(k); pb.g.position.set(lerp(3.2, 0.12, s), lerp(3.6, conves + 1.02, s) + sin(voo * 2.2) * 0.12 * (1 - k * 0.7), lerp(-1.0, A.z + 0.62, s)); pb.g.rotation.y = lerp(-1.3, -0.35, s); pb.bate(voo, pousou ? 3.2 : 11); pousou = k >= 1; });
  await p.ate(() => pousou); a.c.humor = 'feliz'; p.coracoes(a, 4); await p.diz('capi', 'ps_arc_pomba');
  // pintar: o dedo passa pelo arco, da esquerda para a direita
  let q = 0; const M = v3(0, 0.1, -4.2), RR = 1.72 * 1.24, RY = 1.72 * 1.72, ponto = (k: number): THREE.Vector3 => v3(cos(PI - k * PI) * RR, M.y + sin(PI - k * PI) * RY, M.z), pinta = (): void => { const o = p.naTela(M), d = p.dedo, w = atan2((o.y - d.y) / RY, (d.x - o.x) / RR), k = w < -PI / 2 ? 0 : clamp(1 - w / PI, 0, 1); if (hypot(d.x - o.x, d.y - o.y) < 40) return; if (k > q && k < q + 0.34) { if (Math.floor(k * 14) > Math.floor(q * 14)) { som.sino(420 + k * 520); p.brilhos(ponto(k), 2); } q = k; } };
  void p.diz('capi', 'ps_arc_pinta', false); p.dica('Pinte o arco-íris com o dedo!'); p.aoPegar = p.aoMover = pinta; let visto = 0; x.cada((dt) => { visto += (q - visto) * min(1, dt * 14); arcos.children.forEach((o, i) => { const g = (o as THREE.Mesh).geometry as THREE.TubeGeometry; g.setDrawRange(0, Math.floor(clamp(visto * 1.03 - i * 0.008, 0, 1) * 96) * 48); }); });
  p.certo = () => (q > 0.95 ? null : { de: ponto(max(0.02, q)), para: ponto(min(1, q + 0.2)) }); p.parado = 1.2; await p.ate(() => q > 0.95); q = 1; x.solta(); p.dica(''); som.festa(); p.confete(); x.comemora('capi'); p.coracoes(a, 6); await p.espera(0.7); await p.diz('capi', 'ps_arc_fim'); p.falaPe = false;
}
