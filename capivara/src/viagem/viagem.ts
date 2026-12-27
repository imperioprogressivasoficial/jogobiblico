/** As viagens: de avião para os seis lugares do passaporte e de foguete para a Lua. */
import * as THREE from 'three';
import { dentro } from '../cinema/sala';
import { coracao, estrela, Obra, tempo } from '../festas/obra';
import { nuvem } from '../fe/pecas';
import type { Teatro } from '../fe/teatro';
import { sorte, v3 } from '../palco';
import { aviao, foguete } from './fora';
import { DESTINOS, type Destino, type Vista } from './destinos';

const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const sala = <T>(t: Teatro, f: () => T): { r: T; tira(): void } => { const antes = new Set(t.p.grupo.children), r = f(), novos = t.p.grupo.children.filter((o) => !antes.has(o)); return { r, tira: () => novos.forEach((o) => { o.visible = false; }) }; };
/** Escurece, troca de cena e clareia. `cor`: branco é o clarão da foto e das nuvens. */
async function pisca(t: Teatro, no: () => void | Promise<void>, cor = '#fff', ida = 0.35, volta = 0.5): Promise<void> {
  const d = document.createElement('div'); d.className = 'cine-preto'; d.style.background = cor; t.p.tela.append(d);
  await t.leva(ida, (k) => { d.style.opacity = String(k); });
  await no();
  await t.leva(volta, (k) => { d.style.opacity = String(1 - k); });
  d.remove();
}

/* ---------- pilotar: o avião e o foguete pegam as estrelinhas do caminho ---------- */
interface Piloto { /** O que voa, já com ela dentro. */ nave: THREE.Object3D; /** Avião: vem da direita. Foguete: vem de cima. */ sobe: boolean; quantas: number; texto: string; vive?(dt: number): void }
async function pilota(t: Teatro, m: Piloto): Promise<void> {
  const { p, som } = t, { nave, sobe } = m;
  const L = 1.35, alvo = nave.position.clone(), casa = nave.position.clone(), giro = nave.rotation.clone();
  const estrelas = Array.from({ length: 4 }, () => { const s = t.poe(faz((o) => o.cor(0xffd45c, 0.4, 'liso', 0.35).forma(estrela(5, 0.52), 0.12, 0, 0, 0, 0, 0, 0, 0.24, 0.05, 4))); s.visible = false; return s; });
  let [pegou, vez, solto, t0, some] = [0, 0, 0.4, 0, 0];
  p.baixo('<div class="voo-conta"><i></i><b></b></div>', 'voando');
  const conta = () => { const b = p.tela.querySelector<HTMLElement>('.voo-conta'); if (!b) return; b.style.setProperty('--k', String(pegou / m.quantas)); b.querySelector('b')!.textContent = `${pegou}/${m.quantas}`; };
  conta();
  const proxima = () => estrelas.filter((s) => s.visible && (sobe ? s.position.y > nave.position.y - 0.2 : s.position.x > nave.position.x - 0.2)).sort((a, b) => (sobe ? a.position.y - b.position.y : a.position.x - b.position.x))[0];
  t.pede({ tipo: 'arrasta', de: () => nave.position.clone(), para: () => { const s = proxima(); return s ? (sobe ? v3(s.position.x, casa.y, 0) : v3(casa.x, s.position.y, 0)) : casa.clone(); } }, m.texto);
  const segue = () => { if (!p.dedo.baixo) return; const q = p.naFrente(0); if (sobe) alvo.x = THREE.MathUtils.clamp(q.x, -L, L); else alvo.y = THREE.MathUtils.clamp(q.y, casa.y - 1.5, casa.y + 1.5); };
  p.aoPegar = () => { segue(); p.mao(null); }; p.aoMover = segue;
  const para = t.cada((dt) => {
    t0 += dt; solto -= dt; some += dt; m.vive?.(dt);
    const antes = nave.position.clone();
    nave.position.lerp(alvo, 1 - Math.exp(-dt * 5.5));
    const v = nave.position.clone().sub(antes).divideScalar(Math.max(dt, 1e-3));
    if (sobe) { nave.rotation.z = THREE.MathUtils.lerp(nave.rotation.z, -v.x * 0.13, 1 - Math.exp(-dt * 6)); } else { nave.position.y += Math.sin(t0 * 2.1) * 0.0016; nave.rotation.x = THREE.MathUtils.lerp(nave.rotation.x, giro.x - v.y * 0.1, 1 - Math.exp(-dt * 6)); nave.rotation.z = Math.sin(t0 * 1.3) * 0.03; }
    if (solto <= 0) {
      const s = estrelas.find((e) => !e.visible);
      if (s) { vez++; const lugar = Math.sin(vez * 2.4) * 0.95; s.visible = true; s.scale.setScalar(1); s.position.set(sobe ? lugar * L * 0.95 : 2.9, sobe ? casa.y + 5.2 : casa.y + lugar * 1.25, 0); solto = 1.05; }
    }
    for (const s of estrelas) {
      if (!s.visible) continue;
      s.rotation.y += dt * 2.6;
      if (sobe) s.position.y -= dt * 2.5; else s.position.x -= dt * 1.75;
      if (s.position.distanceTo(nave.position.clone().add(v3(0, sobe ? THREE.MathUtils.clamp(s.position.y - nave.position.y, 0.5, 2) : 0.15, 0))) < 0.78) { s.visible = false; pegou++; some = 0; conta(); som.sino([523, 587, 659, 784, 880][pegou % 5]); p.brilhos(s.position.clone(), 7); }
      else if (sobe ? s.position.y < casa.y - 3 : s.position.x < -2.9) s.visible = false;
    }
  });
  // sem pressa: quem pega poucas chega do mesmo jeito
  await p.ate(() => pegou >= m.quantas || t0 > 44);
  para(); p.aoPegar = p.aoMover = null; t.pede(null); p.dica(''); p.baixo(''); void some;
  for (const s of estrelas) s.visible = false;
}

/* ---------- avião ---------- */
export async function voa(t: Teatro, id: string): Promise<void> {
  const d = DESTINOS.find((x) => x.id === id)!, { p, som } = t;
  dentro(t);
  void t.ceu(0x9fd8f2, 0.01, 2.5, 0xfff1dc, 0.8);
  const c = await p.entra('capi', 0, 0, 0, 0.62);
  const voo = sala(t, () => {
    const a = aviao(), nave = new THREE.Group(); nave.add(a.g); t.poe(nave, -0.15, 1.5, 0, 0.95);
    // o mar de nuvens embaixo e as que passam pertinho
    const fundo = faz((o) => { for (let i = 0; i < 54; i++) o.cor(o.um([0xffffff, 0xf4f9fc, 0xeaf4f9]), 1, 'liso', 0.16).bola(o.s(0.8, 1.5), -13.5 + (i % 18) * 1.6 + o.s(-0.4, 0.4), -2.2 + o.s(-0.4, 0.3), -2.4 - Math.floor(i / 18) * 2.6, 1.2, 0.72, 1, 0, 0, 0, 14); });
    fundo.traverse((o) => { o.receiveShadow = false; o.castShadow = false; });
    const dois = [t.poe(fundo), t.poe(fundo.clone())], perto = [0, 1, 2, 3, 4].map((i) => t.poe(nuvem(0xffffff), -3 + i * 2.1, [3.6, 0.1, 4.6, -0.4, 2.9][i], [-3.4, -2.2, -4.6, 1.2, -2.8][i], 0, [0.9, 0.6, 1.1, 0.5, 0.7][i]));
    return { a, nave, dois, perto };
  }).r;
  p.grupo.updateMatrixWorld();
  voo.a.g.add(c.c.raiz); c.c.raiz.position.set(0, -0.27, -0.16); c.c.humor = 'feliz';
  let vel = 1;
  t.cada((dt) => {
    if (!voo.nave.visible) return true;
    voo.a.helice.rotation.z += dt * 24;
    voo.dois.forEach((n, i) => { n.position.x = -((tempo.value * 0.9 * vel) % 28.8) + i * 28.8 - 4; });
    for (const n of voo.perto) { n.position.x -= dt * 1.5 * vel * (n.position.z > 0 ? 1.8 : 1); if (n.position.x < -5) n.position.x = 5.5; }
    return undefined;
  });
  t.desfaz.push(() => som.continuo('lambreta', false));
  som.continuo('lambreta', true, 0.07, 1.25, 0.6);
  p.camera(0, 1.6, 0, 3.7, 5.1, 0, 0.2);
  const fala = p.diz('capi', 'voo_oi', false);
  // entra em cena vindo de baixo
  await t.leva(1.5, (k) => { voo.nave.position.set(-2.8 + 2.65 * k, 0.1 + 1.4 * k, 0); });
  await fala; await p.espera(1.2);
  setTimeout(() => { if (voo.nave.visible && t.p.jogo) void p.diz('capi', 'voo_estrela', false).catch(() => 0); }, 5000);
  await pilota(t, { nave: voo.nave, sobe: false, quantas: 10, texto: 'Arraste o avião para pegar as estrelas' });
  await p.diz('capi', 'voo_chega', false); vel = 1.6;
  c.c.acenar();
  await t.leva(1.6, (k) => { voo.nave.position.x = -0.15 + 3.6 * k * k; voo.nave.position.y += (1.1 - voo.nave.position.y) * 0.03; });
  let vistas: Vista[] = [];
  await pisca(t, () => {
    som.continuo('lambreta', false);
    voo.nave.visible = false; for (const o of [...voo.dois, ...voo.perto]) o.visible = false;
    void t.ceu(d.ceu, 0.01, 2.4, 0xffefd4, 0.75);
    vistas = d.monta(t);
    p.grupo.add(c.c.raiz); c.c.raiz.position.set(0.1, 0, 0.55); c.c.raiz.rotation.set(0, 0, 0); c.c.raiz.scale.setScalar(0.62); c.giro = 0; c.tam = 0.62;
    p.camera(0, 1.85, -1.2, 4.3, 5.9, 0, 0.1);
  });
  await conhece(t, d, vistas);
}
/** Passeia pelo lugar: três coisas para tocar, em qualquer ordem, e a foto do passaporte. */
async function conhece(t: Teatro, d: Destino, vistas: Vista[]): Promise<void> {
  const { p, som } = t;
  const c = p.a('capi'); c.c.humor = 'feliz';
  som.faz('certo'); p.faz('comemora', 'capi');
  let vivo = true, s = 0;
  const pontos = vistas.map((v) => { const g = t.poe(faz((o) => o.cor(0xffffff, 0.4, 'liso', 0.5).aro(0.2, 0.035, 0, 0, 0).cor(0xffd45c, 0.4, 'liso', 0.6).bola(0.11, 0, 0, 0, 1, 1, 0.5))); g.position.copy(v.p); g.userData.alvo = 1; return g; });
  const perto = (q: THREE.Vector3) => p.m.cam.position.distanceTo(q) / 9;
  t.cada((dt) => { s += dt; pontos.forEach((g, i) => { g.scale.setScalar(perto(g.position) * (1 + Math.sin(s * 3.4 + i) * 0.12)); g.quaternion.copy(p.m.cam.quaternion); g.position.copy(vistas[i].p).lerp(p.m.cam.position, 0.06); }); vistas.forEach((v) => { if (v.mexe === 'nada') v.o.position.y = v.o.userData.y0 + Math.sin(s * 1.2) * 0.1; }); return !vivo; });
  vistas.forEach((v) => { v.o.userData.y0 = v.o.position.y; });
  await p.diz('capi', `vg_${d.id}`);
  const viu = new Set<number>();
  while (viu.size < vistas.length) {
    const faltam = vistas.map((_, i) => i).filter((i) => !viu.has(i));
    const i = faltam[await t.toca(() => faltam.map((k) => ({ p: pontos[k].position.clone(), r: Math.max(vistas[k].r * 0.8, 0.5) })), 0, viu.size ? undefined : 'Toque nos lugares que brilham')];
    p.dica(''); viu.add(i); pontos.forEach((g) => { g.visible = false; }); som.faz('certo');
    const v = vistas[i];
    p.camera(...v.cam, 1.2, 0.1);
    c.c.olhar.set(Math.sign(v.p.x) * 0.6, 0.2);
    if (v.mexe === 'pula') { const y = v.o.scale.x; void t.leva(0.7, (k) => { v.o.scale.set(y * (1 + Math.sin(k * Math.PI * 3) * 0.05 * (1 - k)), y * (1 + Math.sin(k * Math.PI * 3) * -0.09 * (1 - k)), y); }).catch(() => 0); }
    if (v.mexe === 'nada') { const y = v.o.userData.y0 as number, z = v.o.rotation.z; som.fx('agua1', 0.3); void t.leva(1.5, (k) => { v.o.userData.y0 = y + Math.sin(k * Math.PI) * 0.75; v.o.rotation.z = z + Math.sin(k * Math.PI * 2) * 0.35; }).then(() => som.fx('plof', 0.3)).catch(() => 0); }
    await p.espera(0.5);
    p.brilhos(v.p.clone().lerp(p.m.cam.position, 0.1), 8);
    p.falaPe = true;
    await p.diz('capi', `vg_${d.id}${i + 1}`);
    p.falaPe = false; pontos.forEach((g, k) => { g.visible = !viu.has(k); });
    c.c.olhar.set(0, 0);
    p.camera(0, 1.85, -1.2, 4.3, 5.9, 1.0, 0.1);
    await p.espera(0.8);
  }
  vivo = false;
  // a foto do passaporte
  p.faz('palmas', 'capi');
  p.camera(0.1, 1.45, 0, 3.2, 4.4, 0.9, 0.08);
  await p.espera(1.1);
  c.c.acenar();
  som.fx('tique', 0.5, 0.8);
  await pisca(t, () => { p.confete(); }, '#fff', 0.08, 0.5);
  som.festa();
  await p.diz('capi', 'passaporte');
}

/* ---------- foguete e Lua ---------- */
/** Bolha de vidro com gola: vai presa na cabeça dela. */
function capacete(): THREE.Group {
  const g = faz((o) => { o.cor(0xf4f1ea, 0.5).aro(0.6, 0.1, 0, -0.98, 0.1, Math.PI / 2 - 0.12, 0, 0, Math.PI * 2, 34).cor(0xe0604c, 0.5).aro(0.6, 0.045, 0, -0.9, 0.1, Math.PI / 2 - 0.12, 0, 0, Math.PI * 2, 34).cor(0xe0ac3f, 0.4).tubo(0.02, 0.02, 0.24, 0.52, 0.12, 0, 0, 0, -0.5, 10).bola(0.06, 0.64, 0.35, 0); });
  const vidro = new THREE.Mesh(new THREE.SphereGeometry(0.92, 32, 22), new THREE.MeshStandardMaterial({ color: 0xdff2fb, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false })); vidro.position.set(0, -0.35, 0.12); vidro.renderOrder = 5;
  const brilho = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.03, 8, 20, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })); brilho.position.set(0, -0.35, 0.3); brilho.rotation.z = 1.75; brilho.renderOrder = 6;
  g.name = 'capacete'; g.add(vidro, brilho);
  return g;
}
const ceuEstrelado = (n: number, x: number, y0: number, y1: number, z: number): THREE.Group => faz((o) => { for (let i = 0; i < n; i++) o.cor(o.um([0xffffff, 0xfff1c9, 0xcfe0ff]), 0.5, 'liso', 1).bola(o.s(0.025, 0.07), o.s(-x, x), o.s(y0, y1), z + o.s(-1.5, 1.5), 1, 1, 1, 0, 0, 0, 6); });
const terra = (): THREE.Group => faz((o) => {
  o.cor(0x4f9fd0, 0.6, 'liso', 0.22).bola(1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 40);
  for (const [a, b, r, e] of [[-0.35, 0.25, 0.34, 1.5], [-0.15, -0.35, 0.26, 1.6], [0.55, 0.35, 0.3, 1.2], [0.6, -0.2, 0.22, 1.3], [-0.85, 0.5, 0.2, 1], [1.7, 0.1, 0.36, 1.4], [2.2, 0.55, 0.26, 1], [2.75, -0.2, 0.32, 1.3], [3.5, 0.35, 0.34, 1.1], [4.1, -0.3, 0.24, 1.6], [4.6, 0.3, 0.3, 1.2]]) { const x = Math.sin(a) * Math.cos(b), y = Math.sin(b), z = Math.cos(a) * Math.cos(b); o.cor(0x79b862, 0.8, 'liso', 0.2).bola(r, x * 0.86, y * 0.86, z * 0.86, 1, e, 0.6, 0, a, 0, 16); }
  for (const [a, b, r] of [[0.1, 0.55, 0.3], [-0.6, -0.1, 0.24], [0.35, -0.55, 0.3], [0.9, 0.1, 0.2], [1.9, -0.4, 0.28], [2.6, 0.35, 0.26], [3.3, -0.15, 0.3], [4.2, 0.5, 0.26], [4.9, -0.2, 0.24]]) o.cor(0xffffff, 0.9, 'liso', 0.3).bola(r, Math.sin(a) * Math.cos(b) * 0.93, Math.sin(b) * 0.93, Math.cos(a) * Math.cos(b) * 0.93, 1.5, 0.35, 0.4, 0, a, 0, 12);
});
const FUMO = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), PUFE = new THREE.SphereGeometry(1, 12, 9);
export async function lua(t: Teatro): Promise<void> {
  const { p, som } = t;
  void t.ceu(0x9fd8f2, 0.01, 2.5, 0xfff1dc, 0.8);
  const cap = capacete();
  const c = await p.entra('capi', -2.6, 0.9, Math.PI / 2, 0.62);
  c.c.topo.add(cap); t.desfaz.push(() => cap.removeFromParent());
  const f = foguete(false), bico = new THREE.Mesh(new THREE.SphereGeometry(0.66, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), new THREE.MeshStandardMaterial({ color: 0xdff2fb, roughness: 0.05, transparent: true, opacity: 0.24, depthWrite: false })); bico.position.y = 2.42; bico.renderOrder = 4; f.g.add(bico);
  const nave = t.poe(new THREE.Group(), 0.35, 0.16, -1.6, 0, 1); nave.add(f.g);
  const base = t.poe(faz((o) => { o.cor(0xb9c2c8, 0.8, 'pedra').tubo(1.35, 1.46, 0.16, 0, 0, 0, 0, 0, 0, 40).cor(0xe0ac3f, 0.6).aro(1.22, 0.035, 0, 0.17, 0, Math.PI / 2, 0, 0, Math.PI * 2, 44); }), 0.35, 0, -1.6);
  // o painel com o botão grande
  const painel = t.poe(faz((o) => { o.cor(0xf4f1ea, 0.6).cubo(0.62, 0.5, 0.3, 0, 0, 0, 0, 0, 0, 0.06).cor(0x5b6872, 0.5).cubo(0.64, 0.06, 0.36, 0, 0.48, 0.02, 0.2, 0, 0, 0.02).cor(0xe0ac3f, 0.4).tubo(0.2, 0.22, 0.05, 0, 0.53, 0.05, 0.2, 0, 0, 26); [0xe0604c, 0xe0ac3f, 0x7dad5c].forEach((k, i) => o.cor(k, 0.4, 'liso', 0.4).bola(0.035, -0.18 + i * 0.18, 0.3, 0.15)); }), -1.05, 0, 0.75, 0.25), botao = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.1, 26), new THREE.MeshStandardMaterial({ color: 0xdf4a3c, roughness: 0.35 })); botao.position.set(0, 0.6, 0.06); botao.rotation.x = 0.2; painel.add(botao);
  painel.visible = false;
  p.camera(0, 1.72, -0.7, 3.7, 5.0, 0, 0.1);
  await p.anda('capi', -0.75, 0.7, 0.35, 1.7);
  c.c.humor = 'feliz';
  await p.diz('capi', 'lua_oi');
  // entra na cabine num pulo
  som.fx('vupt2', 0.35);
  await t.pula(c.c.raiz, v3(0.35, 2.09, -1.56), 1.4, 0.9, 0.44);
  p.grupo.updateMatrixWorld();
  f.g.add(c.c.raiz); c.c.raiz.position.set(0, 1.93, 0.04); c.giro = 0; c.tam = 0.44; cap.visible = false;
  painel.visible = true; void t.brota(painel, 1.15, 0.4).catch(() => 0);
  painel.position.x = -0.85;
  await p.diz('capi', 'lua_cinto');
  const aperta = () => painel.position.clone().add(v3(0, 0.68, 0.12));
  await t.toca(() => [{ p: aperta(), r: 0.5 }], 0, 'Aperte o botão vermelho');
  p.dica(''); botao.position.y = 0.565; som.fx('toc', 0.5, 0.7);
  const conta = p.diz('capi', 'lua_conta');
  som.continuo('turbo', true, 0.16, 0.7, 2.5); t.desfaz.push(() => som.continuo('turbo', false));
  f.fogo.visible = true;
  let treme = 0.3, fuma = 1;
  const parado = nave.position.clone();
  t.cada((dt) => {
    if (!nave.visible) return true;
    f.fogo.scale.set(1 + sorte(0.16), 0.9 + treme * 0.6 + sorte(0.3), 1 + sorte(0.16)); f.g.position.x = sorte(0.02) * treme;
    if (fuma && Math.random() < dt * 26) { const n = new THREE.Mesh(PUFE, FUMO), a = Math.random() * 6.28; n.scale.setScalar(0.16 + Math.random() * 0.2); p.voa(n, v3(parado.x + Math.cos(a) * 0.4, 0.3, parado.z + Math.sin(a) * 0.4), v3(Math.cos(a) * 1.7, 0.25 + Math.random() * 0.4, Math.sin(a) * 1.3), 1.5, -0.3); }
    return undefined;
  });
  await conta;
  treme = 1; som.fx('vupt3', 0.4, 0.6);
  p.camera(0.2, 3.1, -1.2, 4.2, 6.2, 1.6, 0.02);
  void t.ceu(0x2c3a72, 3.4, 1.9, 0xfff0dc, 0.6);
  await t.leva(3.2, (k) => { nave.position.y = parado.y + k * k * 9; if (k > 0.35) fuma = 0; });
  // no espaço
  const azul = '#141b3f';
  let espaco!: ReturnType<typeof sala<{ e: THREE.Group; longe: THREE.Group[] }>>;
  await pisca(t, () => {
    dentro(t); base.visible = painel.visible = false; treme = 0.25;
    void t.ceu(0x18204a, 0.01, 2.2, 0xfff4e0, 0.62);
    espaco = sala(t, () => { const e = t.poe(terra(), 0.7, -1.6, -7, 0.3, 2.6), longe = [0, 1].map((i) => t.poe(ceuEstrelado(80, 9, 0, 20, -13), 0, i * 20 - 6, 0)); return { e, longe }; });
    nave.position.set(0, 0.2, 0); nave.scale.setScalar(0.8);
    p.camera(0, 1.95, 0, 3.6, 5.6, 0, 0.02);
  }, azul, 0.3, 0.6);
  som.continuo('turbo', true, 0.07, 0.9, 0.5);
  void p.diz('capi', 'lua_alto', false).catch(() => 0);
  await pilota(t, { nave, sobe: true, quantas: 8, texto: 'Arraste o foguete para pegar as estrelas', vive: (dt) => { espaco.r.longe.forEach((g) => { g.position.y -= dt * 1.3; if (g.position.y < -26) g.position.y += 40; }); const e = espaco.r.e; e.rotation.y += dt * 0.12; const k = Math.exp(-dt * 0.05); e.scale.multiplyScalar(k); e.position.y -= dt * 0.04; } });
  await t.leva(1.3, (k) => { nave.position.y = 0.2 + k * k * 6; });
  // na Lua
  const pedras: THREE.Group[] = [];
  let mastro!: THREE.Group, pano!: THREE.Group, monte!: THREE.Group;
  /** A Lua é redonda: a altura do chão em cada ponto. */
  const solo = (x: number, z: number) => Math.sqrt(26 * 26 - (x / 1.2) ** 2 - (z + 4) ** 2) - 26;
  await pisca(t, () => {
    espaco.tira(); f.fogo.visible = false; som.continuo('turbo', false);
    void t.ceu(0x151b3c, 0.01, 2.5, 0xfff6e6, 0.5);
    t.poe(ceuEstrelado(110, 11, 1.6, 15, -15));
    const g = t.poe(terra(), 1.7, 5.3, -12, 0.4, 1.35); t.cada((dt) => { g.rotation.y += dt * 0.1; });
    t.poe(faz((o) => {
      o.cor(0xcfcbd6, 1, 'pedra').bola(26, 0, -26, -4, 1.2, 1, 1, 0, 0, 0, 60);
      for (const [x, z, r] of [[-2.2, -1.8, 0.62], [2.5, -3.4, 0.9], [-0.6, -5.4, 0.8], [1.7, 0.9, 0.34], [-3.3, -4.6, 0.7], [-1.9, 1.3, 0.28]]) { const y = solo(x, z); o.cor(0xb9b4c4, 1, 'pedra').tubo(r, r, 0.03, x, y, z, 0, 0, 0, 30).cor(0xdedae4, 1, 'pedra').aro(r, r * 0.13, x, y + 0.03, z, Math.PI / 2, 0, 0, Math.PI * 2, 34, 1, 1, 0.55); }
      for (const [x, z, r] of [[-5, -9, 1.9], [4.6, -10, 2.4], [0, -13, 2.2]]) o.cor(0xb7b2c2, 1, 'pedra').bola(r, x, -0.7, z, 1.5, 0.8, 1, 0, 0, 0, 22);
    }));
    nave.position.set(1.55, -0.1, -3.2); nave.rotation.set(0, -0.3, 0); nave.scale.setScalar(0.85);
    p.grupo.add(c.c.raiz); c.c.raiz.position.set(-0.1, solo(-0.1, 0.3) - 0.02, 0.3); c.c.raiz.rotation.set(0, 0, 0); c.c.raiz.scale.setScalar(0.66); c.tam = 0.66; c.giro = 0; cap.visible = true;
    for (const [i, [x, z]] of [[-1.35, 0.55], [1.2, 0.2], [-0.95, -1.7], [0.75, -1.5]].entries()) pedras.push(t.poe(faz((o) => o.cor([0x9fc4e0, 0xe0c08f, 0xc3a7d8, 0x9fd0b4][i], 0.35, 'liso', 0.16).geo(new THREE.IcosahedronGeometry(0.17, 0), new THREE.Matrix4().makeTranslation(0, 0.14, 0)).geo(new THREE.IcosahedronGeometry(0.1, 0), new THREE.Matrix4().makeTranslation(0.16, 0.08, 0.07))), x, solo(x, z) - 0.04, z, i));
    monte = t.poe(faz((o) => o.cor(0xdedae4, 1, 'pedra').bola(0.34, 0, 0, 0, 1, 0.42, 1, 0, 0, 0, 20).cor(0x8f8a9c, 1).bola(0.07, 0, 0.14, 0, 1, 0.3, 1)), -0.95, solo(-0.95, -0.5) - 0.02, -0.5); monte.visible = false;
    mastro = t.poe(faz((o) => o.cor(0xe9edf0, 0.35).tubo(0.022, 0.026, 1.35, 0, 0, 0, 0, 0, 0, 12).cor(0xe0ac3f, 0.35).bola(0.05, 0, 1.38, 0)), 1.0, solo(1, 0.75) - 0.03, 0.75); pano = faz((o) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.2, 0.07, 0.38, 0); s.quadraticCurveTo(0.56, -0.07, 0.74, 0); s.lineTo(0.74, 0.46); s.quadraticCurveTo(0.56, 0.39, 0.38, 0.46); s.quadraticCurveTo(0.2, 0.53, 0, 0.46); s.closePath(); o.cor(0xe0604c, 0.9, 'pano', 0.12).forma(s, 0.02, 0, 0, 0, 0, 0, 0, 1, 0.006).cor(0xfff4dc, 0.9, 'pano', 0.15).forma(coracao(), 0.02, 0.37, 0.22, 0.032, 0, 0, 0, 0.2, 0.006).forma(coracao(), 0.02, 0.37, 0.22, -0.012, 0, Math.PI, 0, 0.2, 0.006); }); pano.position.set(0.02, 0.86, 0); mastro.add(pano); mastro.visible = false;
    p.camera(0, 1.6, -0.9, 3.9, 5.5, 0, 0.12);
  }, azul, 0.3, 0.6);
  som.fx('pouso', 0.35, 0.7);
  p.faz('comemora', 'capi');
  await p.diz('capi', 'lua_pisa');
  void p.diz('capi', 'lua_pula', false).catch(() => 0);
  const livres = [...pedras];
  while (livres.length) {
    const i = await t.toca(() => livres.map((g) => ({ p: g.position.clone().add(v3(0, 0.15, 0)), r: 0.55 })), 0, 'Toque nas pedrinhas da Lua'), g = livres.splice(i, 1)[0];
    // pulo de Lua: bem alto e bem devagar
    const r = c.c.raiz, de = r.position.clone(), ate = v3(g.position.x, solo(g.position.x, g.position.z + 0.12) - 0.02, g.position.z + 0.12), chao = g.position.y;
    c.giro = Math.atan2(ate.x - de.x, ate.z - de.z + 0.6) * 0.7; som.fx('boing', 0.22, 0.6);
    await t.leva(1.35, (k) => { const u = k; r.position.lerpVectors(de, ate, u).y += Math.sin(u * Math.PI) * 1.25; });
    c.giro = 0; r.position.copy(ate); p.poeira(r.position.clone(), 6, FUMO); som.fx('mole1', 0.25);
    som.faz('certo'); p.brilhos(g.position.clone().add(v3(0, 0.3, 0)), 8);
    if (livres.length === 3) void p.diz('capi', 'lua_pedra', false).catch(() => 0);
    await t.leva(0.35, (k) => { g.position.y = chao + k * 0.8; g.scale.setScalar(Math.max(0.001, 1 - k)); }); g.visible = false;
  }
  p.dica('');
  const de = c.c.raiz.position.clone(); await t.leva(1.1, (k) => { c.c.raiz.position.lerpVectors(de, v3(0.05, solo(0.05, -0.1) - 0.02, -0.1), k).y += Math.sin(k * Math.PI) * 0.9; });
  monte.visible = mastro.visible = true; void t.brota(monte, 1, 0.4).catch(() => 0); await t.brota(mastro, 1, 0.4);
  t.cada(() => { pano.rotation.y = Math.sin(tempo.value * 2) * 0.12; });
  void p.diz('capi', 'lua_bandeira', false).catch(() => 0);
  await t.arrasta(() => [mastro], () => monte.position.clone().add(v3(0, 0.6, 0)), 0.65, 0.4, 'Leve a bandeira até o montinho', 0.95);
  p.dica(''); som.fx('pmad1', 0.35);
  await t.pula(mastro, monte.position.clone().add(v3(0, 0.08, 0)), 0.35, 0.45, 1.25);
  som.festa(); p.confete(); p.faz('comemora', 'capi');
  await p.espera(1.4);
  p.camera(0.2, 2.3, -2, 4.3, 6.2, 1.6, 0.05);
  c.c.olhar.set(0.4, 0.8);
  p.falaPe = true;
  await p.diz('capi', 'lua_ceu');
  await p.diz('capi', 'lua_volta');
}
