/** As histórias do mar: Jonas, a tempestade, a pesca e Moisés. O mar sobe, a clareira some e o barquinho balança de verdade. */
import * as THREE from 'three';
import type { Obra } from '../festas/obra';
import { sorte, v3, type Ator, type Voz } from '../palco';
import { boia, peixao } from '../praia/pecas';
import { barco, cajado, chuvinha, faz, lenco, mar, muroAgua, nuvem, vela } from './pecas';
import type { Conto, Teatro } from './teatro';

const CONVES = 0.53, SOL = 0x9fd9f2, CINZA = 0x9db0c2;
type Mar = ReturnType<typeof mar>;

/* ---------- peças ---------- */
const caixa = (i: number) => (o: Obra): void => {
  o.cor([0xb98850, 0xa9713f, 0xc79a5e][i % 3], 0.9, 'madeira').cubo(0.32, 0.26, 0.26, 0, 0.13, 0, 0, 0, 0, 0.02).cor(0x7d4f2b, 0.9, 'madeira');
  for (const y of [0.05, 0.21]) o.cubo(0.34, 0.035, 0.28, 0, y, 0, 0, 0, 0, 0.01);
};
const remo = (o: Obra): void => { o.cor(0x8a5a34, 0.9, 'madeira').barra([0, 0.5, 0], [0, -0.55, 0], 0.024, 0.022).cor(0xc49357, 0.9, 'madeira').cubo(0.15, 0.36, 0.03, 0, -0.68, 0, 0, 0, 0, 0.014); };
/** Água entrando por cima da borda do barco, escorrendo. */
const poca = (o: Obra): void => {
  o.cor(0x63bfe6, 0.12, 'liso', 0.18).bola(0.17, 0, 0.02, 0, 1.3, 0.62, 0.8, 0, 0, 0, 20);
  for (const [x, y, r] of [[-0.13, -0.1, 0.05], [0, -0.16, 0.06], [0.13, -0.09, 0.045]]) o.bola(r, x, y, 0.09, 0.85, 1.9, 0.7, 0, 0, 0, 12);
  o.cor(0xffffff, 0.2, 'liso', 0.3).bola(0.045, -0.08, 0.09, 0.08, 1.5, 0.6, 0.5, 0, 0, 0.3, 10).bola(0.03, 0.12, 0.13, 0, 1, 1, 1, 0, 0, 0, 8);
};
const peixinho = (i: number) => (o: Obra): void => {
  const c = [0xf08a5c, 0xf2c14e, 0x5fb0dc, 0xe8738f][i % 4], e = [0xd96b3e, 0xdc9f2e, 0x3f8fc0, 0xc9546f][i % 4];
  o.cor(c, 0.35).bola(0.15, 0, 0.12, 0, 1.35, 0.85, 0.62, 0, 0, 0, 22).cor(0xfff3dd, 0.45).bola(0.12, 0.02, 0.075, 0, 1.3, 0.62, 0.62, 0, 0, 0, 18);
  for (const l of [-1, 1]) { o.cor(e, 0.45).bola(0.07, -0.24, 0.12 + l * 0.055, 0, 1.25, 0.62, 0.3, 0, 0, -l * 0.7, 12).bola(0.045, 0, 0.1, l * 0.09, 1.3, 0.35, 0.9, 0, l * 0.5, 0, 10); o.cor(0xffffff, 0.25).bola(0.04, 0.12, 0.155, l * 0.062, 1, 1, 0.7, 0, 0, 0, 12).cor(0x20140f, 0.12).bola(0.024, 0.135, 0.158, l * 0.083, 1, 1, 0.6, 0, 0, 0, 10); }
  o.cor(e, 0.45).bola(0.06, -0.01, 0.245, 0, 1.4, 0.7, 0.25, 0, 0, 0.2, 12);
};
/** O travesseiro e a manta no fundo do barco, com uma luz mansinha: é ali que Jesus descansa. */
const descanso = (o: Obra): void => {
  o.cor(0xfff6e6, 0.95, 'pano').bola(0.2, 0.16, 0.1, 0, 1.15, 0.5, 0.95, 0, 0, 0.1, 20).cor(0xb5533f, 0.95, 'pano').bola(0.32, -0.2, 0.08, 0, 1.3, 0.42, 0.85, 0, 0, 0, 24).cor(0xf2cf74, 0.9, 'pano').aro(0.2, 0.018, -0.02, 0.1, 0, 0, Math.PI / 2, 0, Math.PI, 16);
  o.halo(-0.02, 0.32, 0.1, 0xff9f45, 1.5, 0, 0.6);
};
const luzinha = (o: Obra): void => {
  o.cor(0xffd45c, 0.4, 'liso', 0.7).bola(0.11, 0, 0, 0, 1.3, 0.9, 0.6, 0, 0, 0, 18).cor(0xf0a24a, 0.5, 'liso', 0.4).bola(0.06, -0.17, 0, 0, 0.8, 1.2, 0.3, 0, 0, 0, 12).cor(0x20140f, 0.2).bola(0.016, 0.08, 0.025, 0.06, 1, 1, 0.6, 0, 0, 0, 8);
  o.halo(0, 0, 0, 0xffe08a, 1.1, 0, 0.6);
};
/** A rede dobrada e a rede aberta na água. */
const redinha = (o: Obra): void => { for (let i = 0; i < 5; i++) o.cor(0xe9d7b4, 0.95, 'palha').aro(0.2 - i * 0.02, 0.02, 0, 0.03 + i * 0.04, 0, Math.PI / 2 + (i % 2) * 0.1, 0, 0, 6.283, 22); for (let i = 0; i < 6; i++) o.cor(0xd9705a, 0.6).bola(0.035, Math.cos(i * 1.05) * 0.22, 0.05, Math.sin(i * 1.05) * 0.22, 1, 1, 1, 0, 0, 0, 10); };
const rede = (o: Obra): void => {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; o.cor(0xf3e6c8, 0.95, 'palha').fio([[0, 0.02, 0], [Math.cos(a) * 0.36, 0.05, Math.sin(a) * 0.26], [Math.cos(a) * 0.72, 0, Math.sin(a) * 0.5]], 0.012, 10); }
  for (const r of [0.24, 0.48, 0.72]) o.cor(0xf3e6c8, 0.95, 'palha').aro(r, 0.012, 0, 0.03, 0, Math.PI / 2, 0, 0, 6.283, 30, 1, 0.7);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; o.cor(0xd9705a, 0.6).bola(0.05, Math.cos(a) * 0.72, 0.03, Math.sin(a) * 0.5, 1, 1, 1, 0, 0, 0, 10); }
};
/** Dentro do peixão: costelas redondas, tudo quentinho e nada de assustar. */
const barriga = (o: Obra): void => {
  o.cor(0xb8626a, 0.8).geo(new THREE.SphereGeometry(4.2, 40, 26).scale(-1, 0.86, 1), new THREE.Matrix4().makeTranslation(0, 1.2, -1.2));
  for (let i = 0; i < 5; i++) o.cor(0xe7a09a, 0.7).aro(3.55 - Math.abs(i - 2) * 0.22, 0.12, 0, 1.0, 0.2 - i * 0.95, 0, 0, 0, Math.PI, 40, 1, 0.9);
  o.cor(0xe39a8c, 0.6).bola(2.4, 0, -2.1, 0.2, 1.4, 1, 1.2, 0, 0, 0, 34);
};
const espuma = (o: Obra): void => { for (let i = 0; i < 46; i++) { const x = -7 + i * 0.31; o.cor(0xffffff, 0.8, 'liso', 0.15).bola(0.13 + o.s(0, 0.06), x, 0, Math.sin(x * 1.7) * 0.1 + o.s(-0.05, 0.05), 1.4, 0.22, 0.8, 0, 0, 0, 10); } };

/* ---------- o mar da história ---------- */
interface Agua { mar: Mar; onda(ate: number, seg?: number): void; ceu(cor: number, seg?: number): void }
function agua(t: Teatro, onda: number, y = 0, z = 0): Agua {
  const m = mar();
  m.onda.value = onda;
  t.poe(m.o, 0, y, z);
  return {
    mar: m,
    onda: (ate, seg = 2) => { const de = m.onda.value; void t.leva(seg, (k) => { m.onda.value = THREE.MathUtils.lerp(de, ate, k); }).catch(() => 0); },
    ceu: (cor, seg = 2) => { const [a, b] = [m.ceu.value.clone(), new THREE.Color(cor)]; void t.leva(seg, (k) => { m.ceu.value.lerpColors(a, b, k); }).catch(() => 0); },
  };
}
interface Barca { g: THREE.Group; pano: THREE.Group; a: Agua; /** Quanto o peso afunda. */ peso: { v: number }; sobe(voz: Voz, x: number, z: number, giro: number, tam: number): Promise<Ator> }
/** Alto-mar: só água, céu e o barquinho com quem viaja nele. */
function navega(t: Teatro, onda = 0.06): Barca {
  const { p } = t;
  t.canteiro.visible = false;
  p.cenario.g.position.y = -9;
  const a = agua(t, onda), g = t.poe(new THREE.Group()), pano = faz(vela), peso = { v: 0 };
  g.add(faz(barco), pano);
  t.cada(() => { const y = (x: number) => a.mar.altura(x, 0); g.position.y = -0.2 + y(0) * 1.2 - peso.v; g.rotation.z = (y(0.9) - y(-0.9)) * 0.42; g.rotation.x = Math.sin(p.t * 0.8) * 0.03; });
  return { g, pano, a, peso, sobe: async (voz, x, z, giro, tam) => { const q = await p.entra(voz, 0, 0, giro, tam); g.add(q.c.raiz); q.c.raiz.position.set(x, CONVES, z); return q; } };
}
/** Nuvens que passam no fundo: dão a impressão de que o barco anda. */
function passam(t: Teatro, vel: { v: number }, cores = [0xffffff, 0xf4f7fb, 0xffffff]): THREE.Group[] {
  const l = cores.map((c, i) => t.poe(nuvem(c), -3 + i * 3, 3.0 + (i % 2) * 0.45, -4.5, 0, 0.75));
  t.cada((dt) => { for (const n of l) { n.position.x -= dt * vel.v; if (n.position.x < -4.6) n.position.x += 9.2; } });
  return l;
}
const pingos = (t: Teatro, q: THREE.Vector3, n = 12, f = 1): void => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; t.p.m.solta('agua', q.clone().add(v3(Math.cos(a) * 0.2, 0.05, Math.sin(a) * 0.15)), 0.03 + Math.random() * 0.03, v3(Math.cos(a) * 0.9 * f, (1.4 + Math.random() * 1.4) * f, Math.sin(a) * 0.6 * f), 0.8, 5); } };
/** Põe um lenço em quem faz o papel, e tira no fim. */
function papel(t: Teatro, a: Ator, cor: number, fita: number): void { const o = new THREE.Group(); o.add(faz(lenco(cor, fita))); a.c.topo.add(o); t.desfaz.push(() => o.removeFromParent()); }
/** A Filó conta a história nadando do lado, com a boia dela. */
async function nada(t: Teatro, m: Mar, x: number, z: number, giro: number): Promise<{ a: Ator; anel: THREE.Group }> {
  const a = await t.p.entra('tartaruga', x, z, giro, 0.42), anel = t.poe(faz((o) => boia(o)), x, 0, z, 0, 0.42);
  t.cada(() => { if (!anel.visible) return; const y = m.altura(x, z); a.c.raiz.position.set(x, y - 0.42, z); anel.position.set(x, y + 0.02, z); anel.rotation.z = Math.sin(t.p.t * 1.1) * 0.06; });
  return { a, anel };
}
const chuva = (t: Teatro) => { const c = chuvinha(); c.forca.value = 0; t.p.grupo.add(c.o); t.desfaz.push(() => { c.o.removeFromParent(); c.o.geometry.dispose(); }); return { vai: (ate: number, seg = 1.5) => { const de = c.forca.value; void t.leva(seg, (k) => { c.forca.value = THREE.MathUtils.lerp(de, ate, k); }).catch(() => 0); } }; };
const mundo = (o: THREE.Object3D, alto = 0): THREE.Vector3 => o.getWorldPosition(v3()).add(v3(0, alto, 0));

/* ---------- Jonas ---------- */
export const jonas: Conto = {
  id: 'jonas', nome: 'Jonas e o peixão', ref: 'Jonas 1 a 3', nivel: 1, bichos: ['leao', 'tartaruga'],
  licao: ['Então Jonas orou ao Senhor, seu Deus, do ventre do peixe.', 'Jonas 2:1'],
  pergunta: { quem: 'tartaruga', fala: 'fe_jnq', opcoes: [['./surpresas/peixao.webp', 'No peixão'], ['./fe/arca.webp', 'Na arca'], ['./arte/i/quarto.webp', 'Na cama']] },
  async conta(t) {
    const { p, som } = t, b = navega(t), anda = { v: 0.15 };
    p.camera(0, 1.12, 0, 3.75, 4.7, 0, 0.17);
    const nuvens = passam(t, anda);
    b.pano.scale.y = 0.12; b.pano.position.y = 2.33 * 0.88;
    const J = await b.sobe('leao', -0.62, 0.22, 0.35, 0.42);
    papel(t, J, 0xe9d9b6, 0x4a7fb5);
    const F = await nada(t, b.a.mar, 0.95, 2.7, -0.35);
    const cx = [0.5, 0.88, 1.24].map((x, i) => { const o = faz(caixa(i)); b.g.add(o); o.position.set(x, CONVES + (i === 2 ? 0.05 : 0), 0.3); return o; });
    await p.espera(0.5);
    await p.diz('tartaruga', 'fe_jn1');
    void p.diz('leao', 'fe_jn1', false).catch(() => 0);

    /* sobe a vela */
    let v = 0.12;
    await t.esfrega({ tipo: 'arrasta', de: () => mundo(b.g, 1.2), para: () => mundo(b.g, 2.3) }, (k) => { v = Math.min(1, v + k * 1.5); b.pano.scale.y = v; b.pano.position.y = 2.33 * (1 - v); return v >= 1; }, 'Suba a vela com o dedo!');
    p.dica(''); som.fx('pano1', 0.6); som.vento(0.5);
    anda.v = 1.1;
    p.faz('comemora', 'leao');
    await p.espera(1.6);

    /* a ventania */
    const pingo = chuva(t);
    void t.ceu(CINZA, 2, 1.7, 0xe8eef5, 0.72); b.a.ceu(CINZA); b.a.onda(0.2, 2.2); pingo.vai(0.8, 2);
    anda.v = 2.6; b.peso.v = 0.1; som.vento(1);
    J.c.careta = F.a.c.careta = 'aflito';
    const sopra = t.cada((dt) => { if (Math.random() < dt * 0.3) som.vento(0.6); });
    await p.espera(1);
    await p.diz('tartaruga', 'fe_jn2');
    const resta = [...cx];
    while (resta.length) {
      const i = await t.toca(() => resta.map((o) => ({ p: mundo(o, 0.14), r: 0.3 })), 0, 'Jogue as caixas no mar!');
      const o = resta.splice(i, 1)[0], x = o.position.x;
      som.toing();
      void t.leva(0.6, (k) => { o.position.set(x + k * 0.5, CONVES + Math.sin(k * Math.PI) * 0.8 - k * 0.8, 0.3 + k * 0.95); o.rotation.set(k * 3, k * 2, 0); }).then(() => { o.visible = false; som.mergulho(); pingos(t, mundo(o, 0.3), 10); b.peso.v -= 0.034; }).catch(() => 0);
      await p.espera(0.45);
    }
    p.dica('');
    await p.espera(0.6);

    /* ele conta a verdade e pula */
    await p.diz('leao', 'fe_jn2');
    await t.toca(() => [{ p: mundo(J.c.raiz, 0.45), r: 0.5 }], 0, 'Toque no Jonas para ele pular');
    p.dica('');
    sopra();
    p.grupo.attach(J.c.raiz);
    J.c.careta = ''; J.c.pular(); som.pulo();
    const de = J.c.raiz.position.clone();
    await t.leva(0.75, (k) => { J.c.raiz.position.set(de.x - 0.45 * k, de.y + Math.sin(k * Math.PI) * 0.8 - k * (de.y + 0.42), de.z + 0.95 * k); });
    som.mergulho(); pingos(t, v3(J.c.raiz.position.x, 0.1, 1.2), 18, 1.2);
    const jx = J.c.raiz.position.x, jz = J.c.raiz.position.z;
    let nadando = true;
    t.cada(() => { if (!nadando) return true; J.c.raiz.position.set(jx, b.a.mar.altura(jx, jz) - 0.42, jz); });
    b.a.onda(0.045, 1.8); pingo.vai(0, 1.2); void t.ceu(SOL, 2); b.a.ceu(SOL); anda.v = 0.3;
    F.a.c.careta = ''; J.c.humor = 'feliz';
    await p.espera(1.6);

    /* o peixão */
    await p.diz('tartaruga', 'fe_jn3');
    const P = t.poe(faz(peixao), -3.6, -1.5, 0.4, 0.15, 0.62);
    let [px, py] = [-3.6, -1.5];
    t.cada(() => { if (!P.visible) return true; P.position.set(px, py + Math.sin(p.t * 1.6) * 0.05, 0.4); P.rotation.z = Math.sin(p.t * 1.6 + 1) * 0.05; });
    const alvo = [[-3.1, -0.75], [-2.55, -0.25], [-1.95, 0.02]];
    for (let i = 0; i < 3; i++) {
      await t.toca(() => [{ p: v3(-0.35, 0.05, 1.5), r: 0.75 }], 0, 'Bata na água para chamar!');
      som.fx(`agua${1 + i}`, 0.5, 1.1); pingos(t, v3(-0.35, 0.05, 1.5), 9, 0.9);
      const [x0, y0] = [px, py];
      void t.leva(0.8, (k) => { px = THREE.MathUtils.lerp(x0, alvo[i][0], k); py = THREE.MathUtils.lerp(y0, alvo[i][1], k); }).catch(() => 0);
      await p.espera(0.5);
    }
    p.dica('');
    await p.espera(0.7);
    som.fx('leao', 0.3, 0.7);
    nadando = false;
    const s = J.c.raiz.scale.x, r0 = J.c.raiz.position.clone();
    await t.leva(0.7, (k) => { J.c.raiz.position.lerpVectors(r0, v3(-1.25, 0.05, 0.55), k).y += Math.sin(k * Math.PI) * 0.35; J.c.raiz.scale.setScalar(Math.max(0.001, s * (1 - k * 0.98))); });
    J.c.raiz.visible = false;
    som.fx('pop1', 0.8, 0.6); pingos(t, v3(-1.2, 0.05, 0.7), 12);
    void t.leva(1.6, (k) => { py = 0.02 - k * 2; px = -1.95 - k * 0.6; }).catch(() => 0);
    await p.espera(1.3);

    /* lá dentro */
    F.anel.visible = false;
    for (const o of [b.g, b.a.mar.o, P, ...nuvens]) o.visible = false;
    p.camera(0, 1.05, 0, 3.0, 4.0, 0, 0.1);
    const dentro = t.poe(faz(barriga)), volta = p.m.sol.intensity;
    void t.ceu(0x6e3540, 0.05, 0.9, 0xffc9a0, 0.45);
    J.c.raiz.visible = true; J.c.raiz.scale.setScalar(0.5); J.c.raiz.position.set(-0.35, 0.3, 0.2); J.giro = 0.2; J.c.humor = 'normal'; J.c.careta = 'aflito';
    F.a.c.raiz.position.set(0.72, 0.3, 0.2); F.a.giro = -0.35;
    const luzes = [[-0.95, 1.55], [0.1, 2.05], [1.05, 1.6]].map(([x, y], i) => { const o = t.poe(faz(luzinha), x, y, 0.1, 0, 0.55); t.cada(() => { o.position.y = y + Math.sin(p.t * 1.4 + i * 2) * 0.07; o.position.x = x + Math.sin(p.t * 0.7 + i) * 0.08; }); return o; });
    const acesas = luzes.map(() => false);
    await p.espera(0.5);
    await p.diz('tartaruga', 'fe_jn4');
    for (let n = 0; n < 3; n++) {
      const i = await t.toca(() => luzes.map((o, k) => ({ p: o.position, r: acesas[k] ? 0 : 0.4 })), acesas.indexOf(false), 'Acenda os peixinhos de luz!');
      acesas[i] = true;
      som.sino([523, 659, 784][n]); p.brilhos(luzes[i].position, 8);
      void t.leva(0.5, (k) => luzes[i].scale.setScalar(0.55 + k * 0.6)).catch(() => 0);
      void t.ceu([0x8a4650, 0xa85a5c, 0xc87870][n], 0.7, 1.3 + n * 0.5, 0xffe0b8, 0.55 + n * 0.12);
      p.etiqueta('dia', `${n + 1}`, v3(0, 2.75, 0));
      await p.espera(0.6);
    }
    p.dica('');
    J.c.careta = ''; J.c.joelhos = true;
    await p.espera(0.8);
    p.etiqueta('dia', '');
    void p.diz('leao', 'fe_jn3', false).catch(() => 0);
    let q = 0;
    await t.segura(() => mundo(J.c.raiz, 0.6), 2.6, (k) => { if (k - q > 0.12) { q = k; p.m.solta('coracao', p.cabeca(J, 0.3), 0.06, v3(sorte(0.4), 0.9, 0.1), 1.3); som.sino(523 + k * 520); } }, 'Segure o dedo e ore com o Jonas');
    p.dica('');
    J.c.joelhos = false; J.c.humor = 'feliz';
    await p.espera(1);

    /* a praia */
    dentro.visible = false; luzes.forEach((o) => { o.visible = false; });
    p.cenario.g.position.y = 0; p.cenario.veste('praia');
    t.desfaz.push(() => p.cenario.veste('campo'));
    void t.ceu(SOL, 0.05, Math.max(2.4, volta));
    b.a.mar.o.visible = true; b.a.mar.o.position.set(0, 0.05, -24.1); b.a.mar.ceu.value.set(SOL); b.a.mar.onda.value = 0.03;
    const beira = t.poe(faz(espuma), 0, 0.06, -1.1);
    t.cada(() => { beira.position.z = -1.1 + Math.sin(p.t * 0.9) * 0.07; });
    p.camera(0, 1.05, -0.4, 3.6, 4.5, 0, 0.2);
    J.c.raiz.visible = false;
    P.visible = true; P.scale.setScalar(0.78); P.rotation.set(0, -0.35, 0);
    let ri = 0;
    t.cada(() => { P.position.set(-0.45, 0.5 + Math.sin(p.t * 1.3) * 0.04, -1.95); P.rotation.set(0, -0.35, Math.sin(p.t * 22) * 0.05 * ri); });
    F.a.c.raiz.scale.setScalar(0.45); F.a.c.raiz.position.set(1.15, 0, 0.35); F.a.giro = -0.5;
    await p.espera(0.4);
    await p.diz('tartaruga', 'fe_jn5');
    let c = 0;
    await t.esfrega({ tipo: 'arrasta', de: () => v3(-1.1, 0.75, -1.2), para: () => v3(0.25, 0.75, -1.2) }, (k) => { c += k; ri = Math.min(1, c / 2); if (Math.random() < 0.12) som.cuic(); return c > 2.2; }, 'Faça cócegas no peixão!');
    p.dica('');
    ri = 1; som.fx('boing', 0.6, 0.7);
    await p.espera(0.5);
    som.fx('sopro', 0.9, 0.8); som.pulo(); pingos(t, v3(0.35, 0.6, -1.3), 16, 1.2);
    J.c.raiz.visible = true;
    const g0 = v3(0.4, 0.6, -1.5);
    await t.leva(0.9, (k) => { J.c.raiz.position.lerpVectors(g0, v3(-0.35, 0, 0.6), k).y += Math.sin(k * Math.PI) * 1.25; J.c.raiz.scale.setScalar(0.12 + 0.42 * Math.min(1, k * 1.6)); });
    ri = 0; som.faz('pouso'); p.poeira(J.c.raiz.position, 7);
    J.giro = 0.15; J.c.humor = 'feliz';
    p.faz('comemora', 'leao');
    await p.espera(0.6);
    await p.diz('leao', 'fe_jn4');
    await p.entra('capi', -2.5, 0.35, 0.6, 0.6);
    void p.anda('capi', -1.2, 0.35, 0.3, 1.7).catch(() => 0);
    await p.diz('tartaruga', 'fe_jn6');
    p.alegres('leao', 'tartaruga', 'capi');
    p.faz('comemora', 'leao', 'capi', 'tartaruga');
    som.festa(); p.confete();
    await p.espera(2.4);
  },
};

/* ---------- Jesus acalma a tempestade ---------- */
export const tempestade: Conto = {
  id: 'tempestade', nome: 'Jesus acalma o mar', ref: 'Marcos 4', nivel: 2, bichos: ['coelho', 'ovelha', 'jumento'],
  licao: ['Quem é este, que até o vento e o mar lhe obedecem?', 'Marcos 4:41'],
  pergunta: { quem: 'coelho', fala: 'fe_teq', opcoes: [['./arte/i/m_coracao.webp', 'Paz!'], ['./arte/i/dancar.webp', 'Dance!'], ['./arte/i/cantar.webp', 'Cante!']] },
  async conta(t) {
    const { p, som } = t, b = navega(t), anda = { v: 0.12 };
    p.camera(0, 1.12, 0, 3.75, 4.7, 0, 0.17);
    const ceuzinho = passam(t, anda);
    const C = await b.sobe('coelho', -0.76, 0.3, 0.4, 0.38), O = await b.sobe('ovelha', -0.07, 0.28, 0.1, 0.38);
    const T = await b.sobe('jumento', -1.2, 0.0, 0.6, 0.38);
    const cama = faz(descanso); b.g.add(cama); cama.position.set(1.04, CONVES + 0.06, 0.22); cama.visible = false;
    const remos = [-0.45, 0.45].map((x) => { const o = faz(remo); b.g.add(o); o.position.set(x, 0.62, 0.72); o.rotation.x = -0.5; return o; });
    await p.espera(0.5);
    await p.diz('coelho', 'fe_te1');

    /* rema */
    let [n, feito] = [0, 0];
    await t.esfrega({ tipo: 'arrasta', de: () => v3(-0.9, 0.35, 0.9), para: () => v3(0.9, 0.35, 0.9) }, (k) => {
      n += k; for (const o of remos) o.rotation.z = Math.sin(n * 5) * 0.75;
      if (n > feito * 0.6 + 0.5) { feito++; som.fx(`agua${1 + (feito % 3)}`, 0.4, 1.1); pingos(t, v3(0.4, 0.05, 1.1), 5, 0.7); anda.v = Math.min(1.3, anda.v + 0.25); }
      return n > 3.2;
    }, 'Reme de um lado para o outro!');
    p.dica(''); som.brilho();
    await p.espera(0.7);

    /* ele dorme, e o vento chega */
    void t.brota(cama, 1).catch(() => 0);
    await p.diz('coelho', 'fe_te2');
    const pingo = chuva(t);
    void t.ceu(0x8194a8, 2, 1.45, 0xdfe8f5, 0.66); b.a.ceu(0x8194a8); b.a.onda(0.24, 2); pingo.vai(1, 1.6); anda.v = 3;
    ceuzinho.forEach((o) => o.traverse((x) => { if (x instanceof THREE.Mesh) x.castShadow = false; }));
    som.vento(1);
    for (const a of [C, O, T]) a.c.careta = 'aflito';
    const sopra = t.cada((dt) => { if (Math.random() < dt * 0.35) som.vento(0.7); });
    b.peso.v = 0.12;
    const pocas = [-1.02, -0.36, 0.34, 0.98].map((x) => { const o = faz(poca); b.g.add(o); o.position.set(x, 0.66 + Math.abs(x) ** 3 * 0.06, 0.74 - Math.abs(x) ** 3 * 0.16); return o; });
    await p.diz('coelho', 'fe_te3');
    while (pocas.length) {
      const i = await t.toca(() => pocas.map((o) => ({ p: mundo(o), r: 0.36 })), 0, 'Tire a água do barco!');
      const o = pocas.splice(i, 1)[0];
      som.fx(`agua${1 + (pocas.length % 3)}`, 0.5, 1.2); pingos(t, mundo(o, 0.1), 10, 1.1); o.visible = false; b.peso.v -= 0.028;
      await p.espera(0.35);
    }
    p.dica('');

    /* chama Jesus */
    void p.diz('ovelha', 'fe_te1', false).catch(() => 0);
    await t.toca(() => [{ p: mundo(cama, 0.2), r: 0.5 }], 0, 'Chame Jesus!');
    p.dica('');
    som.sino(784); p.brilhos(mundo(cama, 0.3), 12);
    void t.leva(1.2, (k) => cama.scale.setScalar(1 + k * 0.18)).catch(() => 0);
    await p.espera(0.8);
    sopra();
    await p.diz('coelho', 'fe_te4');

    /* silêncio: o dedo quietinho acalma as ondas */
    let q = 0;
    const alto = b.a.mar.onda.value, claro = new THREE.Color(SOL), escuro = b.a.mar.ceu.value.clone();
    void t.ceu(SOL, 4.2); pingo.vai(0, 2.6);
    await t.segura(() => v3(0, 0.3, 1.3), 3.2, (k) => { b.a.mar.onda.value = THREE.MathUtils.lerp(alto, 0.025, k); b.a.mar.ceu.value.lerpColors(escuro, claro, k); anda.v = 3 - 2.8 * k; if (k - q > 0.2) { q = k; som.sino([784, 659, 587, 523][Math.min(3, Math.floor(k * 4))]); } }, 'Dedo parado e bem quietinho... Paz!');
    p.dica('');
    p.alegres('coelho', 'ovelha', 'jumento');
    p.camera(0, 1.3, 0, 4.0, 5.1, 1.4, 0.15);
    await p.espera(1);
    await p.diz('coelho', 'fe_te5');
    p.faz('comemora', 'coelho', 'ovelha', 'jumento');
    for (const a of [C, O, T]) p.coracoes(a, 3);
    som.festa(); p.confete();
    await p.espera(2.4);
  },
};

/* ---------- a pesca ---------- */
export const pesca: Conto = {
  id: 'pesca', nome: 'A pesca maravilhosa', ref: 'Lucas 5', nivel: 3, bichos: ['jumento', 'coelho'],
  licao: ['Porque o senhor está dizendo, lançarei a rede.', 'Lucas 5:5'],
  pergunta: { quem: 'jumento', fala: 'fe_peq', opcoes: [['./fe/pesca.webp', 'Peixes'], ['./arte/i/m_flor.webp', 'Flores'], ['./arte/i/m_estrela.webp', 'Estrelas']] },
  async conta(t) {
    const { p, som } = t, b = navega(t, 0.045), NOITE = 0x3a4d7a;
    p.camera(0, 1.12, 0, 3.75, 4.7, 0, 0.17);
    void t.ceu(NOITE, 0.05, 1.0, 0xbfd0ff, 0.62); b.a.mar.ceu.value.set(NOITE);
    const lua = t.poe(faz((o) => { o.cor(0xfff4cf, 0.7, 'liso', 0.8).bola(0.42, 0, 0, 0, 1, 1, 0.6, 0, 0, 0, 24).halo(0, 0, 0, 0xffeeb8, 2.4, 0, 0.45); }), 1.35, 3.35, -4);
    b.pano.scale.y = 0.14; b.pano.position.y = 2.33 * 0.86;
    const P = await b.sobe('jumento', -0.3, 0.25, 0.1, 0.42), C = await b.sobe('coelho', -1.05, 0.2, 0.5, 0.36);
    papel(t, P, 0xd9b26a, 0x8a4a2f);
    const dobrada = faz(redinha); b.g.add(dobrada); dobrada.position.set(0.55, CONVES + 0.03, 0.32);
    const aberta = t.poe(faz(rede), 0, 0, 1.2, 0, 0.9); aberta.visible = false;
    await p.espera(0.5);
    await p.diz('jumento', 'fe_pe1');
    /** Joga a rede de um lado e espera um pouco. */
    const joga = async (x: number, texto: string): Promise<void> => {
      await t.esfrega({ tipo: 'arrasta', de: () => mundo(dobrada, 0.1), para: () => v3(x, 0.1, 1.2) }, (_k, d) => d.raio.distanceToPoint(v3(x, 0.05, 1.2)) < 0.55, texto);
      p.dica('');
      dobrada.visible = false; aberta.visible = true;
      som.fx('vupt', 0.5, 0.9); P.c.agir('comemora');
      const de = mundo(b.g, 1.1); de.x += 0.25; de.z += 0.75; // pela frente do focinho
      await t.leva(0.65, (k) => { aberta.position.lerpVectors(de, v3(x, 0.05, 1.2), k).y += Math.sin(k * Math.PI) * 0.75; aberta.position.z += Math.sin(k * Math.PI) * 0.35; aberta.scale.setScalar(0.25 + k * 0.7); aberta.rotation.y = k * 2; });
      som.mergulho(); pingos(t, v3(x, 0.05, 1.2), 14);
    };
    const recolhe = async (): Promise<void> => { const de = aberta.position.clone(); await t.leva(0.6, (k) => { aberta.position.lerpVectors(de, mundo(b.g, 0.9), k).y += Math.sin(k * Math.PI) * 0.4; aberta.position.z += Math.sin(k * Math.PI) * 0.4 + k * 0.75; aberta.position.x += k * 0.4; aberta.scale.setScalar(0.95 - 0.7 * k); }); aberta.visible = false; dobrada.visible = true; };
    for (let i = 0; i < 2; i++) {
      await joga(-0.75, i ? 'Jogue a rede mais uma vez!' : 'Leve a rede até a água!');
      await p.espera(1.1);
      await recolhe();
      P.c.careta = C.c.careta = 'aflito'; som.nao();
      await p.diz('jumento', i ? 'fe_pe3' : 'fe_pe2');
      P.c.careta = C.c.careta = '';
      if (!i) { const y = lua.position.y; void t.leva(1.4, (k) => { lua.position.x = 1.35 - k * 2.4; lua.position.y = y + Math.sin(k * Math.PI) * 0.4; }).catch(() => 0); }
    }

    /* amanhece e chega o recado */
    void t.leva(2, (k) => { lua.position.y = 3.35 + k * 3; }).catch(() => 0);
    void t.ceu(0xffd9b0, 2.2, 2.3, 0xffe2c0, 0.75); b.a.ceu(0xffd9b0, 2.2);
    som.fx('passaro1', 0.4);
    await p.espera(1.4);
    p.brilhos(v3(0.4, 1.8, 0.6), 10); som.sino(784);
    await p.diz('jumento', 'fe_pe4');
    await joga(0.85, 'Jogue a rede do outro lado!');
    let puxa = 0;
    const cardume = Array.from({ length: 9 }, (_, i) => { const o = t.poe(faz(peixinho(i)), 0.85, -0.2, 1.2, i, 0.95); const a = i * 0.7; t.cada((dt) => { if (o.userData.foi) return true; const r = 0.25 + (i % 3) * 0.14; o.position.set(aberta.position.x + Math.cos(a + p.t * 2) * r, 0.03 + Math.abs(Math.sin(p.t * 5 + i)) * 0.16 * (0.4 + puxa), aberta.position.z + Math.sin(a + p.t * 2) * r * 0.6); o.rotation.set(0, -(a + p.t * 2) - 1.57, Math.sin(p.t * 9 + i) * 0.25); if (Math.random() < dt * 0.4) pingos(t, o.position, 2, 0.5); }); return o; });
    som.fx('agua2', 0.6);
    void t.ceu(SOL, 2); b.a.ceu(SOL);
    await p.espera(0.6);
    void p.diz('jumento', 'fe_pe5', false).catch(() => 0);
    P.c.careta = 'bravo';
    await t.esfrega({ tipo: 'arrasta', de: () => v3(0.85, 0.15, 1.3), para: () => v3(0.35, 1.0, 0.8) }, (k) => { puxa = Math.min(1, puxa + k * 0.42); aberta.position.set(0.85 - puxa * 0.25, 0.05 + puxa * 0.12, 1.2 - puxa * 0.22); b.g.rotation.z -= 0.004; if (Math.random() < 0.1) som.fx('range1', 0.3, 1.1); return puxa >= 1; }, 'Puxe a rede com força!');
    p.dica('');
    P.c.careta = '';
    let c = 0;
    const vivos = [...cardume];
    const noBarco = [[0.2, 0.4, 0.06], [0.52, 0.42, 0.08], [0.84, 0.38, 0.1], [1.14, 0.24, 0.16], [0.36, 0.3, 0.24], [0.68, 0.3, 0.26], [0.98, 0.24, 0.3], [0.54, 0.24, 0.42], [0.82, 0.2, 0.44]];
    while (vivos.length) {
      const i = await t.toca(() => vivos.map((o) => ({ p: o.position, r: 0.34 })), 0, 'Ponha os peixes no barco!');
      const o = vivos.splice(i, 1)[0];
      o.userData.foi = true;
      som.sino([523, 587, 659, 698, 784, 880, 988, 1047, 1175][c]);
      const [x, z, y] = noBarco[c++];
      b.g.attach(o);
      const de = o.position.clone();
      void t.leva(0.5, (k) => { o.position.lerpVectors(de, v3(x, CONVES + y, z), k).y += Math.sin(k * Math.PI) * 0.7; o.rotation.set(0, k * 6.28 + (c % 2 ? 0.25 : 2.9) * k, 0); }).then(() => som.fx('plof', 0.3, 1.4)).catch(() => 0);
      b.peso.v += 0.012;
      p.etiqueta('n', String(c), mundo(b.g, 2.1));
      await p.espera(0.28);
    }
    p.dica('');
    aberta.visible = false;
    await p.espera(0.7);
    p.etiqueta('n', '');
    p.alegres('jumento', 'coelho');
    p.faz('comemora', 'jumento', 'coelho');
    await p.diz('jumento', 'fe_pe6');
    som.festa(); p.confete();
    await p.espera(2.4);
  },
};

/* ---------- Moisés ---------- */
export const moises: Conto = {
  id: 'moises', nome: 'Moisés e o mar', ref: 'Êxodo 14 e 15', nivel: 4, bichos: ['tartaruga', 'ovelha', 'coelho', 'jumento', 'ovelha2'], pets: ['patinho', 'cachorrinho'],
  licao: ['Os filhos de Israel entraram pelo meio do mar em terra seca.', 'Êxodo 14:22'],
  pergunta: { quem: 'tartaruga', fala: 'fe_moq', opcoes: [['./fe/moises.webp', 'O mar'], ['./arte/i/quarto.webp', 'O quarto'], ['./arte/i/loja.webp', 'A loja']] },
  async conta(t) {
    const { p, som } = t;
    t.canteiro.visible = false;
    p.cenario.veste('praia');
    t.desfaz.push(() => p.cenario.veste('campo'));
    const a = agua(t, 0.05, 0.06, -23.9);
    const beira = t.poe(faz(espuma), 0, 0.08, -0.95);
    p.camera(0, 1.25, 0, 3.7, 4.9, 0, 0.22);
    const F = await p.entra('tartaruga', 0, 0.45, 0, 0.55);
    papel(t, F, 0xf3ead6, 0xb5533f);
    const vara = new THREE.Group(); vara.add(faz(cajado)); vara.scale.setScalar(0.62); t.poe(vara, 0.42, 0, 0.62, 0, 0.62);
    await p.entra('ovelha', -0.95, 0.15, 0.4); await p.entra('coelho', 0.98, 0.1, -0.4); await p.entra('jumento', 1.5, -0.35, -0.5, 0.56); await p.entra('ovelha2', -1.5, -0.35, 0.5);
    await p.espera(0.5);
    await p.diz('tartaruga', 'fe_mo1');
    for (const v of ['ovelha', 'coelho', 'jumento', 'ovelha2'] as Voz[]) p.a(v).c.careta = 'aflito';
    await p.diz('ovelha', 'fe_mo1');
    await p.diz('tartaruga', 'fe_mo2');
    for (const v of ['ovelha', 'coelho', 'jumento', 'ovelha2'] as Voz[]) p.a(v).c.careta = '';

    /* levanta o cajado */
    let h = 0;
    await t.esfrega({ tipo: 'arrasta', de: () => v3(0.42, 0.55, 0.7), para: () => v3(0.42, 1.5, 0.7) }, (k) => { h = Math.min(1, h + k * 1.3); vara.position.y = h * 0.62; return h >= 1; }, 'Levante o cajado!');
    p.dica(''); som.sino(784); p.brilhos(v3(0.5, 1.75, 0.6), 12);
    F.c.agir('comemora');
    void t.ceu(0xbcd3e2, 1.5, 2.1); a.ceu(0xbcd3e2);
    som.vento(1);
    // todo mundo abre espaço para ver
    void p.anda('ovelha', -1.15, 0.6, 2.6).catch(() => 0); void p.anda('coelho', 1.2, 0.6, -2.6).catch(() => 0);
    void p.anda('ovelha2', -1.64, 0, 2.4).catch(() => 0); void p.anda('jumento', 1.7, 0, -2.4).catch(() => 0);
    await p.anda('tartaruga', -0.45, 0.95, 2.9);
    void t.leva(0.4, (k) => { vara.position.x = 0.42 - k * 0.5; vara.position.z = 0.62 + k * 0.45; }).catch(() => 0);
    await p.diz('tartaruga', 'fe_mo3');

    /* o vento abre o mar: as paredes nascem no meio e vão para os lados */
    const muros = [-1, 1].map((l) => { const o = t.poe(faz((x) => muroAgua(x, -l, 2.7)), l * 0.3, -2.3, -2.7); return o; });
    const seco = t.poe(faz((o) => { o.cor(0xe6c98f, 1, 'pedra'); for (let i = 0; i < 13; i++) o.bola(1.05, 0, -0.03, 0.4 - i * 0.62, 1.1, 0.13, 0.6, 0, 0, 0, 18); }), 0, 0, -1.4, 0, 0.001);
    const margem = t.poe(faz((o) => { o.cor(0xe6c98f, 1, 'pedra').bola(2.5, 0, 0, 0, 1.15, 0.085, 0.62, 0, 0, 0, 40); }), -0.32, -0.02, -5.0);
    margem.receiveShadow = true;
    /** O caminho seco e a margem são montinhos: cada um pisa em cima, e não por dentro da areia. */
    const areia = (x: number, z: number): number => {
      const m = 1 - ((x + 0.32) / 2.87) ** 2 - ((z + 5) / 1.55) ** 2, u = (-1 - z) / 0.62, s = 1 - (x / 1.15) ** 2 - (u - Math.min(12, Math.max(0, Math.round(u)))) ** 2;
      return Math.max(0, m > 0 ? 0.21 * Math.sqrt(m) - 0.02 : 0, s > 0 ? 0.13 * Math.sqrt(s) - 0.03 + seco.position.y : 0);
    };
    p.camera(0, 1.35, -0.4, 4.3, 5.6, 1.2, 0.33);
    let abre = 0, sopros = 0;
    await t.esfrega({ tipo: 'arrasta', de: () => v3(0, 0.6, -0.6), para: () => v3(1.4, 0.6, -0.6) }, (k) => {
      abre = Math.min(1, abre + k * 0.36);
      const s = abre * abre * (3 - 2 * abre);
      muros.forEach((o, i) => o.position.set((i ? 1 : -1) * (0.3 + s * 1.38), -2.3 + Math.min(1, s * 1.5) * 2.3, -2.7));
      seco.scale.set(Math.max(0.001, s), Math.max(0.001, Math.min(1, s * 1.6)), 1);
      beira.visible = s < 0.15;
      if (abre > sopros / 4) { sopros++; som.vento(0.8); som.fx(`agua${1 + (sopros % 3)}`, 0.4, 0.8); pingos(t, v3(sorte(1), 0.4, -1.2), 10, 1.2); }
      return abre >= 1;
    }, 'Abra o mar com o dedo!');
    p.dica(''); som.festa(); p.confete();
    await p.espera(0.8);
    await p.diz('tartaruga', 'fe_mo4');

    /* cada um passa */
    const pets = [await t.bichinho('patinho', 0, 0.32, 1.25, 0.1, 0.42), await t.bichinho('cachorrinho', 0, 0.82, 1.15, -0.3, 0.42)];
    const fila: Voz[] = ['ovelha', 'coelho', 'ovelha2', 'jumento'], la: Partial<Record<Voz, [number, number]>> = { ovelha: [-1.05, -4.55], coelho: [0.42, -4.55], ovelha2: [-1.62, -5.05], jumento: [0.98, -5.05] };
    t.cada((dt) => { for (const v of [...fila, 'tartaruga'] as Voz[]) { const r = p.a(v).c.raiz.position; r.y += (areia(r.x, r.z) - r.y) * (1 - Math.exp(-dt * 14)); } });
    const naFila = [...fila];
    let n = 0;
    while (naFila.length) {
      const i = await t.toca(() => naFila.map((v) => ({ p: mundo(p.a(v).c.raiz, 0.55), r: 0.5 })), 0, 'Toque em cada amigo para passar!');
      const v = naFila.splice(i, 1)[0], k = n++;
      som.sino([523, 587, 659, 784][k]);
      p.a(v).c.humor = 'feliz';
      void p.anda(v, 0, 0, Math.PI, 2.2).then(() => p.anda(v, 0, -4, Math.PI, 2.6)).then(() => (la[v]![1] < -5 ? p.anda(v, -0.34, -4.35, 0, 2.6).then(() => p.anda(v, -0.34, -5.2, 0, 2.6)) : undefined)).then(() => p.anda(v, ...la[v]!, 0, 2.4)).catch(() => 0); // os do fundo passam entre os da frente

      await p.espera(0.9);
    }
    p.dica('');
    // os filhotes vão por último, atrás do amigo
    const daqui = [[0.32, -3.74], [0.76, -4.1]];
    for (const [i, b] of pets.entries()) { const [px, pz] = daqui[i]; void t.vaiAte(b, 0, 0.09, -0.8, Math.PI, 1.8).then(() => t.vaiAte(b, 0, 0.11, -3.6, Math.PI, 2)).then(() => t.vaiAte(b, px, areia(px, pz), pz, 0, 1.8)).catch(() => 0); await p.espera(0.6); }
    void t.leva(1, (k) => { vara.position.y = 0.62 - k * 0.55; }).catch(() => 0);
    await p.anda('tartaruga', 0, 0.0, Math.PI, 1.8);
    vara.visible = false;
    await p.anda('tartaruga', -0.28, -3.95, Math.PI, 2.6);
    await p.anda('tartaruga', -0.32, -4.0, 0, 2.6);
    void t.ceu(SOL, 1.5); a.ceu(SOL);
    p.camera(-0.32, 1.1, -4.4, 3.5, 4.4, 1.6, 0.2);
    // o mar se fecha atrás deles
    som.fx('agua2', 0.6, 0.7);
    await t.leva(1.7, (k) => { for (const o of muros) o.position.y = -2.4 * k; seco.position.y = -0.4 * k; });
    muros.forEach((o) => { o.visible = false; }); seco.visible = false; pingos(t, v3(-1, 0.1, -2.6), 8); pingos(t, v3(0.6, 0.1, -2.6), 8);
    await p.diz('tartaruga', 'fe_mo5');

    /* o canto do outro lado */
    const notas = [523, 659, 784, 1047], sinos = [-1.05, -0.35, 0.35, 1.05].map((x, i) => t.poe(faz((o) => { o.cor([0xf0668a, 0xffd45c, 0x63c2d8, 0x9fd36a][i], 0.5).tubo(0.17, 0.17, 0.07, 0, 0, 0, Math.PI / 2, 0, 0, 26).cor(0xfff8ea, 0.7).tubo(0.145, 0.145, 0.075, 0, 0, 0.002, Math.PI / 2, 0, 0, 26); for (let q = 0; q < 6; q++) o.cor(0xe0b45a, 0.35).bola(0.03, Math.cos(q * 1.047) * 0.17, Math.sin(q * 1.047) * 0.17, 0.035, 1, 1, 0.5, 0, 0, 0, 10); }), x - 0.32, 0.42, -3.1));
    for (const o of sinos) { o.scale.setScalar(0.001); void t.brota(o, 1.15).catch(() => 0); }
    for (let i = 0; i < 6; i++) {
      const q = await t.toca(() => sinos.map((o) => ({ p: o.position, r: 0.32 })), i % 4, 'Toque os pandeiros!');
      som.sino(notas[q]); som.fx('maraca', 0.4, 1.1);
      void t.leva(0.3, (k) => { sinos[q].rotation.z = Math.sin(k * 12) * 0.35 * (1 - k); }).catch(() => 0);
      p.m.solta('coracao', sinos[q].position.clone().add(v3(0, 0.3, 0)), 0.06, v3(sorte(0.4), 0.9, 0), 1.2);
      if (i === 2) p.faz('danca', 'ovelha', 'coelho', 'jumento', 'ovelha2');
      await p.espera(0.22);
    }
    p.dica('');
    p.alegres('tartaruga', 'ovelha', 'coelho', 'jumento', 'ovelha2');
    p.faz('comemora', 'tartaruga', 'ovelha', 'coelho', 'jumento', 'ovelha2');
    som.festa(); p.confete();
    await p.espera(2.6);
  },
};
export const DO_MAR: Conto[] = [jonas, tempestade, pesca, moises];
