/** Capítulos 1 a 4: o susto, as pegadas, a luz e a toca. */
import * as THREE from 'three';
import { pomba } from '../fe/pecas';
import { coisa } from '../missoes/coisas';
import { sorte, v3, type Ator } from '../palco';
import { borboleta } from '../surpresas/pecas';
import { CORACAO, F, mistura, type Conto } from './conto';
import { caminho, faz, lua, moita, monstro, ocada, pegada, varal, type Pe } from './pecas';

const { sin, cos, PI, min, max } = Math;
const treme = (x: Conto, o: THREE.Object3D, q = 0.16, seg = 0.45): void => { void x.c.anima(seg, (k) => { o.rotation.z = sin(k * 18) * q * (1 - k); }).catch(() => 0); };
/** Medinho: treme de leve enquanto `f` diz quanto. */
const tremido = (x: Conto, a: Ator, f: () => number): (() => void) => { const r = a.c.raiz, X = r.position.x; let t = 0; return x.cada((dt) => { t += dt; if (!a.vai) r.position.x = X + sin(t * 34) * 0.012 * f(); }); };

/* ---------- 1. o susto ---------- */
export async function susto(x: Conto): Promise<void> {
  const { p, c, som } = x;
  x.ceu(0xf7c79a, 2.3, 0xffd9a8, 0.72); x.f.veste(false);
  const [capi, coelho] = await Promise.all([p.entra('capi', -0.8, -0.5, 0.35), p.entra('coelho', 0.82, -0.4, -0.35)]);
  c.poe(faz((o) => { o.cor(0xe98a8a, 0.95, 'pano').cubo(1.5, 0.014, 0.95, 0, 0, 0, 0, 0, 0, 0.005).cor(0xfdf1e2, 0.95, 'pano'); for (let i = 0; i < 5; i++) o.cubo(0.13, 0.017, 0.95, -0.6 + i * 0.3, 0, 0, 0, 0, 0, 0.005); }), 0, 0, 0.2);
  const cesta = c.poe(coisa('cesta'), 0, 0.01, 0.12, 0.62);
  // uma atrás, no meio dos dois, e duas na frente, nos cantos: o piquenique fica à mostra
  const moitas = ([[-1.26, 1.5, 0.86, 0.6], [0, -1.75, 1.15, 1.2], [1.26, 1.5, 0.86, 0.6]] as const).map(([X, z, l, a], i) => c.poe(moita(l, a, i + 1), X, 0, z));
  p.camera(0, 1.12, 0.2, 3.5, 4.7, 0, 0.3);
  await p.espera(0.5);
  p.faz('palmas', 'capi');
  await p.diz('coelho', 'rp_1a');
  som.fx('mato1', 0.5); moitas.forEach((m, i) => { if (i !== 1) treme(x, m, 0.08); });
  capi.c.olhar.set(0, -0.4); coelho.c.careta = 'aflito';
  await p.diz('capi', 'rp_1b');
  p.dica('Toque nas moitas!');
  // duas moitas têm outra coisa; a última é a dela
  const viu = [false, false, false]; let vez = 0, bole = 0;
  const mexe = x.cada((dt) => { if ((bole -= dt) < 0) { bole = 1.5; const l = moitas.filter((_, i) => !viu[i]), m = l[Math.floor(Math.random() * l.length)]; if (m) { treme(x, m, 0.1); som.fx('mato2', 0.25); } } });
  let qual = 0;
  while (vez < 3) {
    qual = await x.toque(() => moitas.map((m, i) => (viu[i] ? null : m.position.clone().add(v3(0, i === 1 ? 0.8 : 0.35, 0.2)))), 78);
    viu[qual] = true; vez++;
    if (vez === 3) break;
    const m = moitas[qual], de = m.position.clone().add(v3(0, 0.5, 0)); som.fx('mato1', 0.6); treme(x, m, 0.22); p.folhas(de, 7, 1.5);
    if (vez === 1) { const b = borboleta(); c.poe(b.g, de.x, de.y, de.z, 1.2); let t = 0; x.cada((dt) => { t += dt; b.bate(t); b.g.position.set(de.x + sin(t * 2) * 0.35, de.y + t * 0.6, de.z - t * 0.3); if (t > 4) b.g.visible = false; return t > 4; }); await p.diz('capi', 'rp_1c'); }
    else { const b = pomba(false, 0x7fb8e0, 0xfdf1e2); c.poe(b.g, de.x, de.y, de.z, 1.1); let t = 0; som.fx('passaro1', 0.4); x.cada((dt) => { t += dt; b.bate(t, 22); const l = de.x > 0 ? 1 : -1; b.g.rotation.y = l * 1.1; b.g.position.set(de.x + l * t * 0.5, de.y + t * 0.85, de.z - t * 0.4); if (t > 3.4) b.g.visible = false; return t > 3.4; }); await p.diz('capi', 'rp_1c2'); }
  }
  mexe(); p.dica('');
  // BU!
  const m = moitas[qual], fa = await p.entra(F, m.position.x * 0.86, m.position.z - 0.5, m.position.x * -0.3); fa.c.raiz.position.y = -1.3; fa.c.humor = 'feliz';
  som.fx('mato1', 0.7); treme(x, m, 0.3); await p.espera(0.45);
  p.folhas(m.position.clone().setY(0.7), 16, 2.6); som.fx('boing', 0.5, 0.9); som.fx('vupt2', 0.4);
  x.maos(fa, (w) => { w.cala(1); for (const s of [1, -1] as const) { w.braco(s, 1.7, 0.35, 0.2); w.mao(s, 0.5, 0.1); } });
  const pulo = x.salta(fa, -1.3, 0.62, 0.7); void p.diz(F, 'rp_1bu', false);
  for (const a of [capi, coelho]) { a.c.careta = 'aflito'; a.c.sente = 'medo'; a.c.pular(); }
  // os dois pulam para trás sem tirar o olho dela
  for (const [a, X, z] of [[capi, -0.98, -0.95], [coelho, 1.02, -0.9]] as const) { const r = a.c.raiz, de = r.position.clone(); a.giro = Math.atan2(m.position.x * 0.5 - X, 2.2); void c.anima(0.5, (k) => { r.position.x = de.x + (X - de.x) * k; r.position.z = de.z + (z - de.z) * k; }).catch(() => 0); }
  await pulo;
  let q = 1; const parou = [tremido(x, capi, () => q), tremido(x, coelho, () => q)];
  await p.espera(0.5); x.maos(fa); p.faz('comemora', F); fa.giro = Math.sign(-m.position.x) * 0.8;
  await p.espera(1.9);
  if (qual === 1) { await p.anda(F, 0.86, -1.95, 0.8, 2.6); await p.anda(F, 0.36, -1.0, -0.4, 2.6); }
  await p.anda(F, 0.1, -0.45, 0.12, 2.4); som.fx('pop1', 0.4);
  const larga = x.leva(fa, cesta, 0.55, 0.42, 0.8);
  await p.diz(F, 'rp_1t');
  // corre e deixa pegadas
  const pes: THREE.Object3D[] = []; for (let i = 0; i < 6; i++) { const o = c.poe(faz((w) => pegada(w, 'raposa', 0, 0, -PI / 2 - 0.29, 0.85)), 0.84 + i * 0.17, 0, -0.22 + i * 0.051 + (i % 2 ? 0.07 : -0.07)); o.visible = false; pes.push(o); }
  const some = x.cada(() => { for (const o of pes) if (fa.c.raiz.position.x > o.position.x + 0.05) o.visible = true; });
  som.fx('vupt1', 0.4); await p.anda(F, x.longe + 0.45, 0.6, 1.6, 3.2 * x.pressa); some(); larga(); cesta.visible = false; fa.c.raiz.visible = false;
  await p.diz('coelho', 'rp_1d');
  // respirar junto: a cena sobe um pouco e abre lugar para a bola de ar
  p.camera(0, 0.6, 0.2, 3.5, 4.7, 0.9, 0.3);
  await p.diz('capi', 'rp_1e');
  const h = x.html('rp-ar', '<i></i><b></b>'), bola = h.querySelector('i')!, txt = h.querySelector('b')!;
  const VEZES = 3, SOBE = 2.6, DESCE = 3; let k = 0, cheio = false, foram = 0, fala = 0;
  const ar = x.cada((dt) => {
    const dentro = p.dedo.baixo && !cheio;
    k = max(0, min(1, k + (dentro ? dt / SOBE : -dt / DESCE)));
    if (dentro && !fala) { fala = 1; som.fx('inspira', 0.35); }
    if (!cheio && k >= 1) { cheio = true; som.fx('expira', 0.4); som.sino(520 + foram * 90); p.brilhos(p.cabeca(capi), 5); if (!foram) void p.diz('capi', 'rp_1r1', false); }
    if (!p.dedo.baixo && !cheio) fala = 0;
    if (cheio && k <= 0.03) { cheio = false; fala = 0; foram++; q = 1 - foram / VEZES; if (foram < VEZES) void p.diz('capi', foram === 1 ? 'rp_1r2' : 'rp_1r3', false); if (foram === VEZES - 1) { coelho.c.careta = ''; coelho.c.sente = ''; } }
    bola.style.scale = `${0.42 + k * 0.58}`; h.style.setProperty('--k', `${k}`); capi.c.respiro = coelho.c.respiro = k;
    const t = cheio ? 'Solte devagar...' : 'Segure o dedo: puxe o ar'; if (txt.textContent !== t) txt.textContent = t;
  });
  x.gesto(() => (cheio || foram >= VEZES ? null : { de: v3(0, 0.1, 1.6), segura: SOBE + 0.3, ja: !p.dedo.baixo && k < 0.12 }));
  p.parado = 1;
  await p.ate(() => foram >= VEZES);
  ar(); x.solta(); parou.forEach((s) => s()); h.remove(); p.camera(0, 1.0, 0.2, 3.5, 4.7, 0.9, 0.3); capi.c.respiro = coelho.c.respiro = 0;
  for (const a of [capi, coelho]) { a.c.sente = ''; a.c.careta = ''; a.c.humor = 'feliz'; } p.coracoes(capi, 3);
  await p.diz('capi', 'rp_1f');
  p.vira('coelho', 0.5); await p.diz('coelho', 'rp_1g');
  pes.forEach((o) => p.brilhos(o.position.clone().setY(0.1), 1)); p.vira('capi', 0.9);
  await p.diz('capi', 'rp_1h');
}

/* ---------- 2. as pegadas ---------- */
const ERRO: Record<Exclude<Pe, 'raposa'>, [string, string]> = { pato: ['rp_2p', 'gloc'], coelho: ['rp_2q', 'mole1'], urso: ['rp_2u', 'rom1'], passarinho: ['rp_2v', 'passaro1'] };
export async function pegadas(x: Conto): Promise<void> {
  const { p, c, som } = x, QTD = [4, 5, 6][x.n], ANG = [-0.56, 0, 0.56];
  x.f.veste(false); x.ceu(0xa9dcf2);
  await Promise.all([p.entra('capi', -0.62, -1.35, 0.15), p.entra('ovelha', 0.66, -1.3, -0.15)]);
  p.camera(0, 0.42, 0.3, 3.5, 4.6, 0, 0.42);
  const pista = x.html('rp-pista', '<img src="./raposa/pegada.webp" alt=""><span>A pegada dela</span>');
  const bifurca = (z: number): { g: THREE.Group; tipos: Pe[]; braco: THREE.Object3D[] } => {
    const outros = mistura(['pato', 'coelho', 'urso', 'passarinho'] as Pe[]).slice(0, 2), tipos = mistura(['raposa', ...outros] as Pe[]), g = new THREE.Group();
    const braco = tipos.map((t, i) => { const o = caminho(t, 3.7); o.rotation.y = PI + ANG[i]; g.add(o); return o; });
    c.poe(g, 0, 0, z); return { g, tipos, braco };
  };
  let agora = bifurca(-0.62);
  await p.espera(0.4);
  await p.diz('ovelha', 'rp_2b'); void p.diz('capi', 'rp_2a', false);
  for (let i = 0; i < QTD; i++) {
    p.dica(`Siga a raposa! ${i + 1} de ${QTD}`);
    const errou = [false, false, false];
    for (;;) {
      const alvo = (k: number): THREE.Vector3 => v3(sin(ANG[k]) * 1.75, 0, -0.62 + cos(ANG[k]) * 1.75);
      const q = await x.toque(() => agora.tipos.map((_, k) => (errou[k] ? null : alvo(k))), 84, () => agora.tipos.indexOf('raposa'));
      const tipo = agora.tipos[q];
      if (tipo === 'raposa') {
        som.sino(523 * 2 ** (i / 6)); p.brilhos(alvo(q).setY(0.15), 9); p.faz('comemora', 'ovelha');
        if (i < QTD - 1) void p.diz('capi', x.varia('certa', ['rp_2c1', 'rp_2c2', 'rp_2c3']), false);
        // o caminho escolhido fica reto, os outros somem, e a clareira vem vindo
        const velho = agora, giro = velho.braco[q].rotation.y, ultimo = i === QTD - 1;
        await c.anima(0.5, (k) => { velho.braco.forEach((o, j) => { if (j === q) o.rotation.y = giro + (PI - giro) * k; else o.scale.setScalar(max(0.001, 1 - k)); }); });
        if (ultimo) break;
        agora = bifurca(3.9); const novo = agora, atores = [p.a('capi'), p.a('ovelha')]; let foi = 0, passo = 0;
        atores.forEach((a) => { a.anda = 1; a.giro = 0; });
        await c.anima(2.2, (k) => { const d = (k * k * (3 - 2 * k)) * 4.52 - foi; foi += d; p.cenario.anda(-d); velho.g.position.z -= d; novo.g.position.z -= d; if ((passo += d) > 0.62) { passo = 0; som.fx('pmad1', 0.08, 1.2); } });
        atores.forEach((a) => { a.anda = 0; a.c.freia(0.6); }); c.tira(velho.g); novo.g.position.z = -0.62;
        break;
      }
      errou[q] = true; const [fala, barulho] = ERRO[tipo]; som.fx(barulho, 0.4); treme(x, agora.braco[q], 0.02);
      const o = agora.braco[q]; void c.anima(0.4, (k) => { o.scale.setScalar(max(0.001, 1 - k)); }).catch(() => 0);
      await p.diz('capi', fala);
    }
  }
  p.dica('');
  // a árvore oca
  const coisas: [string, number, number, number][] = [['bola', 0.62, 1.02, 0.5], ['urso', 1.5, 0.12, 0.55], ['tambor', 1.22, 0.74, 0.5], ['cesta', 0.12, 0.72, 0.5]];
  let fa!: Ator;
  await x.corte(async () => {
    pista.remove(); c.tira(agora.g); c.poe(ocada(), 0.5, 0, -1.75); coisas.forEach(([n, X, z, t]) => c.poe(coisa(n), X, 0, z, t, sorte(0.5)));
    await p.entra('capi', -x.longe, 0.25, 1.4); await p.entra('ovelha', -x.longe - 0.7, 0.65, 1.4); fa = await p.entra(F, 0.5, -1.55, 0); fa.c.raiz.visible = false; p.camera(0, 1.42, -0.2, 3.6, 4.7, 0, 0.2);
  });
  await Promise.all([p.anda('capi', -1.2, -0.45, 0.7, 1.9 * x.pressa), p.anda('ovelha', -0.55, 0.62, 0.7, 1.9 * x.pressa)]);
  await p.diz('ovelha', 'rp_2d');
  fa.c.raiz.visible = true; fa.c.careta = 'bravo'; som.fx('mato1', 0.4);
  await p.anda(F, 0.42, -0.42, -0.4, 1.7);
  await p.diz(F, 'rp_2e'); await p.diz('capi', 'rp_2f');
  p.vira(F, 0.5); fa.c.careta = ''; fa.c.humor = 'triste';
  await p.diz(F, 'rp_2g');
  som.fx('vupt1', 0.35); void p.anda(F, x.longe + 0.45, -0.5, 1.5, 2.8 * x.pressa).then(() => { fa.c.raiz.visible = false; }, () => 0);
  await p.espera(0.9); p.vira('capi', 0.35); p.a('capi').c.careta = 'aflito';
  await p.diz('capi', 'rp_2h'); p.a('capi').c.careta = ''; p.coracoes(p.a('capi'), 3);
}

/* ---------- 3. a luz e o monstro ---------- */
export async function luz(x: Conto): Promise<void> {
  const { p, c, som } = x;
  x.f.veste(false); x.ceu(0x2b3566, 0.95, 0x9fb4ff, 0.5);
  const capi = await p.entra('capi', -3.2, 0.5, 1.2); capi.c.raiz.visible = false;
  c.poe(lua(), 1.6, 5.4, -13);
  const TUDO: [() => THREE.Object3D, number, string, number][] = [[() => coisa('regador'), 0.75, 'rp_3o1', 0.55], [() => coisa('urso'), 0.72, 'rp_3o2', 0.62], [() => varal(), 0.86, 'rp_3o3', 0.72], [() => coisa('saco'), 0.8, 'rp_3o4', 0.5], [() => coisa('relogio'), 0.72, 'rp_3o5', 0.55]];
  const LUGAR: [number, number][] = [[-1.0, 1.15], [0.95, 0.75], [-0.72, -0.75], [0.62, -1.5], [-0.35, -3.0]], quantos = [4, 5, 5][x.n];
  const itens = mistura(TUDO).slice(0, quantos).map(([f, t, fala, alto], i) => { const o = c.poe(f(), LUGAR[i][0], 0, LUGAR[i][1], t, sorte(0.5)); return { o, fala, luz: 0, viu: false, olho: null as HTMLElement | null, p: v3(LUGAR[i][0], alto, LUGAR[i][1]) }; });
  p.camera(0, 0.75, -0.3, 3.3, 4.9, 0, 0.36);
  // a noite por cima de tudo, com um buraco de luz onde o dedo está
  const noite = x.html('rp-noite'), { medida } = p.m; let [lx, ly] = [medida.l / 2, medida.a * 0.62], raio = 0.2, alvoRaio = 1; p.dedo.x = lx; p.dedo.y = ly;
  const olhos = (v: THREE.Vector3, grande = false): HTMLElement => { const d = document.createElement('i'); d.className = `rp-olhos${grande ? ' grande' : ''}`; d.innerHTML = '<b></b><b></b>'; d.style.animationDelay = `${-Math.random() * 4}s`; noite.append(d); const q = p.naTela(v); d.style.translate = `calc(${q.x}px - 50%) calc(${q.y}px - 50%)`; return d; };
  await p.espera(0.05); for (const i of itens) i.olho = olhos(i.p);
  const R = (): number => min(medida.l, medida.a * 0.6) * 0.27;
  x.cada((dt) => { if (p.dedo.baixo || !p.parado) { const k = 1 - Math.exp(-dt * 14); lx += (p.dedo.x - lx) * k; ly += (p.dedo.y - 34 - ly) * k; } raio += (alvoRaio - raio) * (1 - Math.exp(-dt * 4)); noite.style.setProperty('--x', `${lx}px`); noite.style.setProperty('--y', `${ly}px`); noite.style.setProperty('--r', `${R() * raio}px`); });
  p.falaPe = true; x.aoFim(() => { p.falaPe = false; });
  await p.diz('capi', 'rp_3a', false);
  p.dica('Arraste a lanterna até os olhinhos');
  let falando = 0;
  x.cada((dt) => {
    falando -= dt;
    for (const i of itens) if (!i.viu) {
      const q = p.naTela(i.p), em = Math.hypot(q.x - lx, q.y - ly) < R() * 0.62; i.luz = em ? i.luz + dt : max(0, i.luz - dt * 2);
      if (em && falando <= 0 && i.luz > 0.55) { i.viu = true; falando = 1.1; i.olho!.classList.add('foi'); som.fx('pop1', 0.4, 1.2); som.sino(440 + itens.filter((w) => w.viu).length * 70); p.brilhos(i.p.clone(), 7); treme(x, i.o, 0.12); void p.diz('capi', i.fala, false); }
    }
    return itens.every((i) => i.viu);
  });
  const proximo = (l: { p: THREE.Vector3; viu: boolean }[]) => () => { const i = l.find((w) => !w.viu); return i ? { de: i.p, segura: 1 } : null; };
  x.gesto(proximo(itens)); p.parado = 0.5;
  await p.ate(() => itens.every((i) => i.viu)); await p.espera(1.9);
  // o monstro de papelão
  const M = monstro(), caixa = { p: v3(0, 0.75, 0.15), viu: false }; let bravo: HTMLElement;
  await x.corte(() => { itens.forEach((i) => c.tira(i.o)); c.poe(M.g, 0, 0, -0.35, 1.12); p.camera(0, 1.3, 0, 3.0, 4.2, 0, 0.17); lx = medida.l * 0.5; ly = medida.a * 0.88; });
  bravo = olhos(caixa.p, true); let bate = 0, ta = 0; const sacode = x.cada((dt) => { if ((bate -= dt) < 0) { bate = 1.1; ta = 0.5; som.fx('papel', 0.4, 0.7); } ta = max(0, ta - dt); M.g.rotation.z = sin(ta * 40) * 0.05 * ta * 2; });
  await p.diz('capi', 'rp_3b', false);
  x.gesto(() => ({ de: caixa.p, segura: 1.2 })); p.parado = 1.5; let ilum = 0;
  await p.ate(() => { const q = p.naTela(caixa.p); ilum = Math.hypot(q.x - lx, q.y - ly) < R() * 0.7 ? ilum + 1 / 60 : 0; return ilum > 0.35; });
  x.solta(); bravo.classList.add('foi'); alvoRaio = 2.1; som.fx('pop2', 0.4); p.dica(''); p.falaPe = false;
  const fa = await p.entra(F, 0, -0.35, 0, 0.56); fa.c.raiz.visible = false; fa.c.careta = 'aflito';
  await p.diz(F, 'rp_3c');
  capi.c.raiz.visible = true; capi.c.raiz.position.set(-3.0, 0, 0.35); const lant = c.poe(coisa('lanterna'), -3, 0.5, 0.4, 0.42); const larga = x.leva(capi, lant, 0.42, 0.5, 0.66);
  await p.anda('capi', -1.02, 0.35, 0.75, 2); lx = medida.l * 0.4; alvoRaio = 2.4;
  await p.diz('capi', 'rp_3d', false); p.dica('Toque nas fitas!');
  const presa = M.fitas.map(() => true), onde = (i: number): THREE.Vector3 => M.g.localToWorld(M.onde[i].clone());
  while (presa.some(Boolean)) {
    const i = await x.toque(() => M.fitas.map((_, k) => (presa[k] ? onde(k) : null)), 60); presa[i] = false; const f = M.fitas[i]; som.fx('papel', 0.7, 1.1 + i * 0.1); som.sino(520 + presa.filter((v) => !v).length * 80);
    void c.anima(0.5, (k) => { f.position.z = 0.47 + k * 0.7; f.position.y -= 0.016 * k; f.rotation.z += 0.12; f.scale.setScalar(max(0.01, 1 - k)); }).catch(() => 0); await p.espera(0.3);
  }
  p.dica(''); sacode(); fa.c.raiz.visible = true; tremido(x, fa, () => (medo ? 1 : 0)); let medo = true;
  som.fx('vupt2', 0.4); await c.anima(0.7, (k) => { M.g.position.y = k * 1.9; M.g.position.z = -0.35 - k * 1.6; M.g.rotation.x = -k * 0.9; M.g.scale.setScalar(max(0.01, 1.12 * (1 - k * 0.75))); }); M.g.visible = false;
  await p.diz(F, 'rp_3e'); await p.diz('capi', 'rp_3f');
  larga(); await Promise.all([c.leva(lant, v3(-0.3, 0.02, 0.62), 0.6, 0.25), p.anda(F, 0.12, 0.05, 0, 0.9)]);
  medo = false; fa.c.careta = ''; fa.c.humor = 'feliz'; p.brilhos(v3(-0.3, 0.4, 0.62), 10); alvoRaio = 2.9;
  const pega = x.leva(fa, lant, 0.42, 0.42, 0.7); p.vira(F, -0.7);
  await p.diz(F, 'rp_3g'); p.coracoes(fa, 3);
  await p.anda(F, 3.2, -0.2, 1.4, 1.1); pega(); lant.visible = fa.c.raiz.visible = false;
  capi.c.humor = 'feliz'; await p.anda('capi', -0.25, 0.3, 0.05, 1.3); await p.diz('capi', 'rp_3h');
}

/* ---------- 4. a toca ---------- */
export async function toca(x: Conto): Promise<void> {
  const { p, c, som } = x;
  x.f.veste(false); x.ceu(0xf5cfa6, 2.3, 0xffdcae, 0.72);
  const capi = await p.entra('capi', 0, -0.8, 0);
  const cesta = c.poe(faz((o) => { o.cor(0xc89255, 0.95, 'palha').torno([[0.001, 0], [0.34, 0], [0.42, 0.26], [0.45, 0.3], [0.4, 0.3], [0.32, 0.05], [0.001, 0.05]], 0, 0, 0, 30).cor(0xb07a40, 0.95, 'palha').aro(0.43, 0.035, 0, 0.3, 0, PI / 2).cor(0xf28aa8, 0.9, 'pano').aro(0.4, 0.03, 0, 0.17, 0, PI / 2); }), 0, 0, 0.3);
  const TUDO: [string, string, number][] = mistura([['panela', 'rp_4s1', 0.52], ['cobertor', 'rp_4s2', 0.5], ['lanterna', 'rp_4s3', 0.5], ['tijolo', '', 0.5], ['sorvete', '', 0.5], ['apito', '', 0.5]]);
  const EM = [[-1.26, 0.42], [1.26, 0.42], [-1.06, 1.22], [1.06, 1.22], [-0.38, 1.6], [0.38, 1.6]];
  const pecas = TUDO.map(([n, , t], i) => { const casa = v3(EM[i][0], 0, EM[i][1]), o = c.poe(coisa(n), casa.x, 0, casa.z, t); return { o, casa, em: -1, presa: false }; });
  p.camera(0, 1.0, 0.45, 3.4, 4.5, 0, 0.34);
  await p.espera(0.4); void p.diz('capi', 'rp_4a', false); p.dica('O que ajuda a Faísca?');
  let tem = 0; const boca = v3(0, 0.3, 0.3), DENTRO = [v3(-0.14, 0.12, 0.3), v3(0.15, 0.14, 0.26), v3(0.02, 0.16, 0.42)];
  c.arrasta(pecas, (q, i, onde) => {
    if (c.perto(onde, [boca], 0.62) < 0) return;
    const [n, fala] = TUDO[i];
    if (!fala) { som.nao(); void p.diz('capi', 'rp_4n', false); capi.c.agir('coca'); return; }
    q.presa = true; const alvo = DENTRO[tem++]; c.nota(tem + 1); som.fx('cesta', 0.5); void c.leva(q.o, alvo, 0.35, 0.3, n === 'cobertor' ? 0.34 : 0.36).catch(() => 0); p.brilhos(boca, 6); void p.diz('capi', fala, false);
  }, () => { const i = pecas.findIndex((q, k) => TUDO[k][1] && !q.presa); return i < 0 ? null : [pecas[i], boca]; });
  await p.ate(() => tem === 3); c.largou(); await p.espera(1.7);
  // a árvore oca, no fim da tarde
  const dela = pecas.filter((_, i) => TUDO[i][1]), nome = TUDO.filter((t) => t[1]).map((t) => t[0]), pega = (n: string) => dela[nome.indexOf(n)].o, T = v3(0.62, 0, -1.5);
  let fa!: Ator;
  await x.corte(async () => {
    pecas.forEach((q) => { if (!dela.includes(q)) c.tira(q.o); }); x.ceu(0xe9a98f, 1.9, 0xffc79a, 0.66);
    c.poe(ocada(), T.x, 0, T.z - 0.25); await p.entra('capi', -0.98, 0.25, 0.85); fa = await p.entra(F, T.x, T.z, -0.3); fa.c.careta = 'aflito';
    const d = v3(-0.16, 0, 0.62); cesta.position.copy(d); [['panela', -0.14, 0.12, 0], ['cobertor', 0.15, 0.14, -0.05], ['lanterna', 0.02, 0.16, 0.12]].forEach(([n, X, y, z]) => pega(n as string).position.set(d.x + (X as number), y as number, d.z + (z as number)));
    p.camera(0, 1.25, -0.1, 3.4, 4.5, 0, 0.22);
  });
  await p.diz('capi', 'rp_4b'); p.dica('Quietinho... não toque');
  const PASSOS = [v3(0.6, 0, -0.98), v3(0.64, 0, -0.55), v3(0.56, 0, -0.14), v3(0.44, 0, 0.12)], VEZ = [1.9, 2.2, 2.5][x.n], meta = p.baixo(PASSOS.map(() => CORACAO).join(''), 'rp-calma');
  let em = -1, calma = 0, falou = 0, chamou = false; const pinta = (): void => { [...meta.children].forEach((o, i) => o.classList.toggle('on', i <= em)); };
  const susta = (): void => { if (em >= PASSOS.length - 1) return; calma = -0.8; som.fx('vupt1', 0.25, 1.2); fa.c.careta = 'aflito'; if (em >= 0) { em--; pinta(); const v = em < 0 ? T : PASSOS[em]; void p.anda(F, v.x, v.z, -0.5, 1.9).catch(() => 0); } if (p.t - falou > 3) { falou = p.t; void p.diz('capi', 'rp_4v', false); } };
  p.aoPegar = susta;
  const vem = x.cada((dt) => { if (p.dedo.baixo) return; if ((calma += dt) < VEZ) return; calma = 0; em++; pinta(); som.sino(440 + em * 80); fa.c.careta = ''; const v = PASSOS[em]; void p.anda(F, v.x, v.z, -0.75, 0.8).catch(() => 0); if (em === 1 && !chamou) { chamou = true; void p.diz('capi', 'rp_4c', false); } return em >= PASSOS.length - 1; });
  await p.ate(() => em >= PASSOS.length - 1 && !fa.vai); vem(); p.aoPegar = null; p.dica(''); await p.espera(0.4); p.baixo('');
  // sopa, cobertor e conversa
  const sopa = pega('panela'), cob = pega('cobertor'), lam = pega('lanterna'); fa.c.humor = 'feliz'; await p.diz(F, 'rp_4q');
  await c.leva(sopa, v3(0.7, 0, 0.92), 0.5, 0.4, 0.46); void c.leva(lam, v3(1.24, 0, 0.42), 0.6, 0.5, 0.42).catch(() => 0); x.senta(fa, 1);
  for (let i = 0; i < 3; i++) { fa.c.comer(); som.fx(i % 2 ? 'gloc' : 'engole', 0.25, 1.2); p.brilhos(v3(0.7, 0.4, 0.92), 2); await p.espera(0.8); }
  fa.c.humor = 'triste'; await p.diz(F, 'rp_4d');
  await c.leva(cob, fa.c.raiz.position.clone().setY(1.0), 0.5, 0.4, 0.3); cob.visible = false; som.fx('pano1', 0.5); x.f.capa.visible = false; x.f.manta.visible = true; x.maos(fa, (w) => { w.cala(1); for (const s of [1, -1] as const) { w.braco(s, 0.03, 0.38, 1.8); w.mao(s, 0.1, 0.37); } });
  await c.anima(0.4, (k) => x.f.manta.scale.set(1, max(0.05, k), 1)); p.brilhos(fa.c.raiz.position.clone().setY(0.7), 8);
  await p.diz('capi', 'rp_4e'); fa.c.humor = 'normal'; await p.diz(F, 'rp_4f');
  capi.c.humor = fa.c.humor = 'feliz'; await p.diz('capi', 'rp_4g'); p.coracoes(capi, 3); p.coracoes(fa, 4); x.maos(fa); fa.c.acenar(); await p.espera(1);
}
