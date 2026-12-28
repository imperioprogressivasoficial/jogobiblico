/** As ajudinhas na casa dos amigos: nove jeitos de ajudar, um por visita. Ninguém perde: errar só pede para olhar de novo. */
import * as THREE from 'three';
import type { Cena } from '../brigas/cena';
import { Obra, coracao, estrela } from '../festas/obra';
import { coisa } from '../jogos/novos/objetos';
import { v3, type Gesto, type Palco, type Voz } from '../palco';
import { CANTO, FUNDO, LUGAR, argola, clareia, escurece, janela, type Sala } from './casa';
import type { Ajudinha, Casa } from './dados';

export interface Lar { p: Palco; c: Cena; casa: Casa; sala: Sala; voz: Voz; idade: 0 | 1 | 2; /** Enche a barrinha do alto (0 a 1). */ barra(k: number): void; /** A instrução escrita. */ conta(t: string): void; diz(id: string): void; errou(): void }
/** O que os testes olham: o ponteiro do ninar e a parte boa. */
export interface Agora { ponteiro: number; bom: [number, number]; volta: number }
const { sin, cos, abs, min, max, PI, random, hypot } = Math, X = CANTO, PAREDE = FUNDO + 0.05;
const CORES = [0xe0685a, 0xf4cf62, 0x6fae52, 0x4f86b8, 0xb79ad8, 0xf0a9bd, 0xf0964a, 0x8fcbb8];
const PAU = 0xa9743f, CREME = 0xfff4e4;
const mexe = <T>(l: T[]): T[] => { const q = [...l]; for (let i = q.length; i-- > 1;) { const j = Math.floor(random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
const obra = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const DO = 523.25, tom = (s: number): number => DO * 2 ** (s / 12), ESCALA = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];

/** Qual destas coisas está debaixo do dedo. */
function tocada(p: Palco, l: { o: THREE.Object3D; dy?: number; fora?: boolean }[], folga: number): number {
  let q = -1, m = folga; l.forEach((x, i) => { if (x.fora) return; const s = p.naTela(x.o.position.clone().add(v3(0, x.dy ?? 0, 0))), d = hypot(s.x - p.dedo.x, s.y - p.dedo.y); if (d < m) { m = d; q = i; } }); return q;
}
/** O canto livre da sala, com os dois embaixo olhando para a parede. */
async function noCanto(l: Lar, y = 1.78, alto = 4.1, largo = 2.85): Promise<void> {
  const { p, voz } = l; p.camera(X, y, 0, largo, alto, 1.3, 0.12);
  const a = p.a('capi'), b = p.a(voz); a.c.raiz.position.x = X - 2.6; b.c.raiz.position.x = X + 2.6; a.c.raiz.position.z = b.c.raiz.position.z = 1.1;
  await Promise.all([p.anda('capi', X - 0.66, 1.1, 0.35, 2.6), p.anda(voz, X + 0.66, 1.1, -0.35, 2.6)]);
}

/* ---------- quadros tortos ---------- */
async function quadros(l: Lar): Promise<void> {
  const { p, c, idade } = l, onde: [number, number][] = [[[-0.72, 3.0], [0.72, 3.0], [0, 2.1]], [[-0.7, 3.1], [0.7, 3.1], [-0.7, 2.15], [0.7, 2.15]], [[-0.94, 3.12], [0, 3.12], [0.94, 3.12], [-0.48, 2.12], [0.48, 2.12]]][idade] as [number, number][], tol = [0.13, 0.085, 0.055][idade];
  const temas = mexe(['flor', 'coracao', 'sol', 'barco', 'casinha', 'peixinho', 'borboleta', 'arvore', 'passarinho'].filter((x) => x !== 'arvore'));
  const q = onde.map(([x, y], i) => {
    const o = obra((k) => { k.cor([0xdff1fa, 0xfdebd0, 0xe9f4d9, 0xfbe0e6, 0xe9e2f6][i % 5], 0.85).cubo(0.56, 0.44, 0.03, 0, -0.56, 0.02, 0, 0, 0, 0.01).cor([PAU, 0xe9b83e, 0x6f9c62][i % 3], 0.6, 'madeira'); for (const s of [-1, 1]) k.cubo(0.07, 0.58, 0.07, s * 0.3, -0.63, 0.03, 0, 0, 0, 0.02).cubo(0.67, 0.07, 0.07, 0, -0.34 + s * 0.255 - 0.035, 0.03, 0, 0, 0, 0.02); k.cor(CREME, 0.8).barra([0, 0, 0.02], [-0.2, -0.08, 0.02], 0.006).barra([0, 0, 0.02], [0.2, -0.08, 0.02], 0.006).cor(0xc9d1d6, 0.3).bola(0.022, 0, 0, 0.04); }), t = coisa(temas[i], 0.34); t.scale.z *= 0.35; t.position.set(0, -0.51, 0.06); o.add(t);
    c.poe(o, X + x, y, PAREDE); o.rotation.z = (i % 2 ? 1 : -1) * (0.24 + random() * 0.3); return { o, dy: -0.34, fora: false };
  });
  l.diz('vt_j_quadros'); l.conta('Arraste até ficar retinho'); let pega = -1;
  p.aoPegar = () => { pega = tocada(p, q, 78); if (pega >= 0) p.m.som.fx('pmad1', 0.2, 1.2); };
  p.aoMover = (d) => { if (pega >= 0) q[pega].o.rotation.z = THREE.MathUtils.clamp(q[pega].o.rotation.z + d.dx * 0.0085, -0.9, 0.9); };
  p.aoSoltar = () => {
    if (pega < 0) return; const x = q[pega]; pega = -1;
    if (abs(x.o.rotation.z) > tol) { p.m.som.fx('tique', 0.25); return; }
    x.fora = true; const de = x.o.rotation.z; void c.anima(0.25, (k) => { x.o.rotation.z = de * (1 - k); }).catch(() => 0); p.brilhos(x.o.position.clone().add(v3(0, -0.34, 0.2)), 8); p.m.som.fx('toc', 0.4); const n = q.filter((y) => y.fora).length; c.nota(n * 2); l.barra(n / q.length);
  };
  p.certo = (): Gesto | null => { const x = q.find((y) => !y.fora); if (!x) return null; const de = x.o.position.clone().add(v3(0, -0.36, 0.1)); return { de, para: de.clone().add(v3(-x.o.rotation.z / 0.0085 / c.px(PAREDE), 0, 0)) }; };
  await p.ate(() => q.every((x) => x.fora));
}

/* ---------- livros em ordem ---------- */
function numero(n: number): THREE.CanvasTexture { const k = document.createElement('canvas'); k.width = k.height = 96; const g = k.getContext('2d')!; g.fillStyle = '#fff4e4'; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill(); g.fillStyle = '#4a2512'; g.font = `${n > 99 ? 42 : 56}px "Lilita One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 48, 52); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; }
async function livros(l: Lar): Promise<void> {
  const { p, c, idade } = l, n = [4, 5, 6][idade], passo = 2.3 / n, base = 1.86;
  c.poe(obra((o) => { o.cor(PAU, 0.6, 'madeira').cubo(2.62, 0.08, 0.36, 0, -0.08, 0, 0, 0, 0, 0.02); for (const s of [-1, 1]) o.cubo(0.07, 0.9, 0.34, s * 1.28, -0.08, 0, 0, 0, 0, 0.02).cubo(0.07, 0.26, 0.24, s * 0.95, -0.32, -0.04, 0, 0, 0, 0.02); }), X, base, PAREDE + 0.18);
  const pesos = idade === 2 ? (() => { const s = new Set<number>(); while (s.size < n) s.add(3 + Math.floor(random() * 96)); return [...s].sort((a, b) => a - b); })() : null;
  const cor = mexe(CORES), lar = (i: number): number => X + (i - (n - 1) / 2) * passo;
  const q = Array.from({ length: n }, (_, i) => {
    const h = pesos ? 0.78 + random() * 0.3 : 0.5 + (i * 0.72) / (n - 1), w = min(0.3, passo * 0.8), o = obra((k) => k.cor(cor[i], 0.75).cubo(w, h, 0.26, 0, 0, 0, 0, 0, 0, 0.025).cor(clareia(cor[i], 0.6), 0.7).cubo(w * 1.01, 0.03, 0.265, 0, h * 0.12, 0, 0, 0, 0, 0.006).cubo(w * 1.01, 0.03, 0.265, 0, h * 0.86, 0, 0, 0, 0, 0.006));
    if (pesos) { const m = new THREE.Mesh(new THREE.CircleGeometry(w * 0.44, 26), new THREE.MeshStandardMaterial({ map: numero(pesos[i]), transparent: true, roughness: 0.9 })); m.position.set(0, h * 0.5, 0.134); o.add(m); }
    c.poe(o, X, base, PAREDE + 0.2); return { o, i, h, dy: h / 2 };
  });
  let ordem = mexe(q); while (ordem.every((x, i) => x.i === i) || ordem.filter((x, i) => x.i === i).length > n - 3) ordem = mexe(q);
  ordem.forEach((x, i) => { x.o.position.x = lar(i); }); let pega = -1, fim = false;
  l.diz(pesos ? 'vt_j_numeros' : 'vt_j_livros'); l.conta(pesos ? 'Do menor número ao maior' : 'Do menor ao maior');
  const certos = (): number => ordem.filter((x, i) => x.i === i).length;
  c.quadro = (dt) => { ordem.forEach((x, i) => { const meu = x === q[pega], k = 1 - Math.exp(-dt * (meu ? 26 : 12)), x1 = meu ? THREE.MathUtils.clamp(p.naFrente(PAREDE + 0.2).x, lar(0) - 0.1, lar(n - 1) + 0.1) : lar(i); x.o.position.x += (x1 - x.o.position.x) * k; x.o.position.y += ((meu ? base + 0.16 : base) - x.o.position.y) * k; x.o.position.z += ((meu ? PAREDE + 0.46 : PAREDE + 0.2) - x.o.position.z) * k; }); };
  p.aoPegar = () => { if (fim) return; pega = tocada(p, q, 70); if (pega >= 0) p.m.som.fx('papel', 0.25); };
  p.aoMover = () => { if (pega < 0) return; const x = q[pega], de = ordem.indexOf(x), para = THREE.MathUtils.clamp(Math.round((p.naFrente(PAREDE + 0.2).x - X) / passo + (n - 1) / 2), 0, n - 1); if (para !== de) { ordem.splice(de, 1); ordem.splice(para, 0, x); p.m.som.fx('toc', 0.2, 1.1); } };
  p.aoSoltar = () => { if (pega < 0) return; pega = -1; p.m.som.fx('pmad2', 0.35); l.barra(certos() / n); if (certos() === n) fim = true; };
  p.certo = (): Gesto | null => { const i = ordem.findIndex((x, k) => x.i !== k); if (i < 0) return null; const x = q[i], y = v3(0, x.h / 2, 0); return { de: x.o.position.clone().add(y), para: v3(lar(i), base, PAREDE + 0.2).add(y) }; };
  l.barra(certos() / n); await p.ate(() => fim); for (const [i, x] of ordem.entries()) { void c.anima(0.3, (k) => { x.o.position.y = base + sin(k * PI) * 0.12; }).catch(() => 0); c.nota(i); await p.espera(0.09); }
}

/* ---------- bandeirinhas em sequência ---------- */
async function padrao(l: Lar): Promise<void> {
  const { p, c, idade } = l, SEQ = [['AB', 'AAB'], ['ABC', 'AABB', 'ABB'], ['ABBC', 'AABC', 'ABCB']][idade], s = SEQ[Math.floor(random() * SEQ.length)], n = [6, 7, 8][idade], cor = mexe(CORES).slice(0, 3), feitio = mexe([0, 1, 2]), vazias = [[4, 5], [4, 5, 6], [3, 6, 7]][idade];
  const peca = (t: number): THREE.Group => obra((o) => { const f = feitio[t]; o.cor(cor[t], 0.85, 'pano'); if (f === 0) o.forma(new THREE.Shape([[-0.13, 0], [0.13, 0], [0, -0.32]].map(([a, b]) => new THREE.Vector2(a, b))), 0.016, 0, 0, 0, 0, 0, 0, 1, 0.006); else if (f === 1) o.forma(coracao(), 0.016, 0, -0.17, 0, 0, 0, 0, 0.13, 0.006); else o.forma(estrela(), 0.016, 0, -0.17, 0, 0, 0, 0, 0.155, 0.006); o.cor(PAU, 0.6).cubo(0.03, 0.08, 0.04, 0, -0.045, 0.01, 0, 0, 0, 0.008); });
  const onde = (i: number): THREE.Vector3 => { const u = (i - (n - 1) / 2) / ((n - 1) / 2); return v3(X + u * 1.2, 2.86 + u * u * 0.24, PAREDE + 0.06); };
  c.poe(obra((o) => o.cor(CREME, 0.8).fio(Array.from({ length: 9 }, (_, i) => { const u = (i - 4) / 4; return [u * 1.36, 2.86 + u * u * 0.3, 0.05] as [number, number, number]; }), 0.012).cor(0xe9b83e, 0.4).bola(0.04, -1.36, 3.16, 0.04).bola(0.04, 1.36, 3.16, 0.04)), X, 0, PAREDE);
  const tipo = (i: number): number => 'ABC'.indexOf(s[i % s.length]), usados = [...new Set([...s].map((x) => 'ABC'.indexOf(x)))]; if (idade === 0 && usados.length < 3) usados.push(2);
  for (let i = 0; i < n; i++) if (!vazias.includes(i)) { const o = c.poe(peca(tipo(i)), 0, 0, 0); o.position.copy(onde(i)); }
  const buracos = vazias.map((i) => { const a = argola(0xffffff); a.scale.setScalar(0.14); a.position.copy(onde(i)).add(v3(0, -0.17, 0.02)); p.grupo.add(a); c.coisas.push(a); return a; });
  c.poe(obra((o) => o.cor(PAU, 0.6, 'madeira').cubo(0.62 * usados.length + 0.2, 0.09, 0.09, 0, 0, 0, 0, 0, 0, 0.03)), X, 2.12, PAREDE + 0.05);
  const op = mexe(usados).map((t, i) => { const o = c.poe(peca(t), X + (i - (usados.length - 1) / 2) * 0.66, 2.1, PAREDE + 0.12, 1.25); return { o, t, dy: -0.2 }; });
  let vez = 0, ocupada = false; l.diz('vt_j_padrao'); l.conta('Qual vem agora?');
  c.quadro = () => buracos.forEach((a, i) => { a.visible = i >= vez; a.scale.setScalar(0.14 * (i === vez ? 1.1 + 0.18 * sin(p.t * 5) : 0.85)); (a.material as THREE.MeshBasicMaterial).opacity = i === vez ? 0.95 : 0.4; });
  p.aoPegar = () => {
    if (ocupada || vez >= vazias.length) return; const i = tocada(p, op, 70); if (i < 0) return; const x = op[i], o = c.poe(peca(x.t), 0, 0, 0, 1.25); o.position.copy(x.o.position); ocupada = true; p.m.som.fx('pop1', 0.3); const alvo = onde(vazias[vez]);
    void c.leva(o, alvo, 0.4, 0.15, 1).then(async () => {
      if (x.t === tipo(vazias[vez])) { vez++; p.brilhos(alvo.clone().add(v3(0, -0.15, 0.1)), 7); c.nota(vez * 2); l.barra(vez / vazias.length); }
      else { l.errou(); void c.anima(0.35, (k) => { o.rotation.z = sin(k * 18) * 0.25 * (1 - k); }).catch(() => 0); await p.espera(0.35); await c.leva(o, x.o.position, 0.3, 0.1, 1.25); c.tira(o); }
      ocupada = false;
    }).catch(() => 0);
  };
  p.certo = (): Gesto | null => { const x = op.find((y) => y.t === tipo(vazias[min(vez, vazias.length - 1)])); return x && vez < vazias.length ? { de: x.o.position.clone().add(v3(0, -0.2, 0.05)), ja: !ocupada } : null; };
  await p.ate(() => vez >= vazias.length && !ocupada);
}

/* ---------- achados: frio, morno, quente ---------- */
const PERDIDOS = ['oculos', 'chave', 'lapis', 'colher', 'sino', 'relogio', 'livro', 'peixinho'];
async function achados(l: Lar): Promise<void> {
  const { p, c, idade, sala, voz } = l; p.camera(0, 1.5, 0, 2.95, 4.2, 1.2, 0.25); await Promise.all([p.anda('capi', -0.5, 1.3, 0.3, 2), p.anda(voz, 0.5, 1.3, -0.3, 2)]);
  const todos: { o: THREE.Object3D; em: THREE.Vector3 }[] = [{ o: sala.comoda, em: v3(LUGAR.a.x, 0.42, -0.8) }, { o: sala.coisas.b, em: LUGAR.b.clone().add(v3(0, 0.6, 0.2)) }, { o: sala.janela, em: v3(0.86, 2.4, FUNDO + 0.2) }, { o: sala.coisas.c, em: LUGAR.c.clone().add(v3(0, 0, 0.1)) }, { o: sala.coisas.a, em: LUGAR.a.clone().add(v3(0, 0.3, 0.1)) }, { o: sala.tapete, em: v3(0, 0.04, 1.62) }], q = todos.slice(0, [4, 5, 6][idade]);
  const alvos = q.map((x) => { const o = argola(); o.scale.setScalar(0.17); o.position.copy(x.em); p.grupo.add(o); c.coisas.push(o); return { o, foi: false }; });
  let certo = Math.floor(random() * q.length), n = 0, achou = false, ocupada = false; l.diz('vt_j_achados'); l.conta('Onde será que está?');
  c.quadro = () => alvos.forEach((a, i) => { a.o.quaternion.copy(p.m.cam.quaternion); a.o.visible = !a.foi && !achou; a.o.scale.setScalar(0.16 + 0.02 * sin(p.t * 4 + i)); });
  const procura = (i: number): void => {
    if (ocupada || achou) return; if (!n && i === certo) certo = (certo + 1 + Math.floor(random() * (q.length - 1))) % q.length; // sempre há pelo menos uma pista
    n++; ocupada = true; const x = q[i], r = x.o.rotation.z, y = x.o.position.y; p.m.som.fx('pmad1', 0.3);
    void c.anima(0.5, (k) => { x.o.rotation.z = r + sin(k * 22) * 0.06 * (1 - k); x.o.position.y = y + sin(k * PI) * 0.03; }).then(async () => {
      x.o.rotation.z = r; x.o.position.y = y;
      if (i === certo) {
        achou = true; const o = c.poe(coisa(PERDIDOS[Math.floor(random() * PERDIDOS.length)], 0.36), x.em.x, x.em.y - 0.1, x.em.z + 0.1, 0.3); l.barra(1); l.conta('Achou!'); p.m.som.brilho(); p.brilhos(x.em, 12);
        await c.leva(o, v3(0, 2.0, 0.9), 0.7, 0.3, 1.25); await c.anima(0.9, (k) => { o.rotation.y = k * PI * 2; }); await c.leva(o, p.a(voz).c.raiz.position.clone().add(v3(0, 0.7, 0.45)), 0.5, 0.2, 0.7); void c.some(o, 0.3).catch(() => 0); ocupada = false; return;
      }
      alvos[i].foi = true; const d = x.em.distanceTo(q[certo].em), g = d < 1.35 ? 2 : d < 2.15 ? 1 : 0; l.conta(['Frio, frio…', 'Está morno!', 'Quente! Bem perto!'][g]); c.nota(g * 3); l.barra([0.15, 0.4, 0.75][g]); l.diz(['vt_frio', 'vt_morno', 'vt_quente'][g]); if (n > 4) l.errou(); ocupada = false;
    }).catch(() => 0);
  };
  p.aoPegar = () => { const i = tocada(p, alvos.map((a) => ({ o: a.o, fora: a.foi })), 64); if (i >= 0) procura(i); };
  p.certo = (): Gesto | null => (achou ? null : { de: (n ? q[certo] : q.find((_, i) => i !== certo)!).em.clone(), ja: !ocupada });
  await p.ate(() => achou && !ocupada);
}

/* ---------- luzinhas de memória ---------- */
async function luzinhas(l: Lar): Promise<void> {
  const { p, c, idade } = l, n = [4, 5, 5][idade], rodadas = [[2, 3], [3, 4], [3, 4, 5]][idade], NOTA = [0, 4, 7, 9, 12];
  const onde = (i: number): THREE.Vector3 => { const u = (i - (n - 1) / 2) / ((n - 1) / 2); return v3(X + u * 1.08, 2.42 + u * u * 0.3, PAREDE + 0.16); };
  c.poe(obra((o) => o.cor(0x4a6b52, 0.8).fio(Array.from({ length: 9 }, (_, i) => { const u = (i - 4) / 4; return [u * 1.36, 2.68 + u * u * 0.44, 0.1] as [number, number, number]; }), 0.016)), X, 0, PAREDE);
  const q = Array.from({ length: n }, (_, i) => { const cor = CORES[[0, 1, 2, 3, 4][i]], g = obra((o) => o.cor(0x4a5560, 0.5).tubo(0.062, 0.07, 0.1, 0, 0.15, 0)), m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.25, emissive: cor, emissiveIntensity: 0.06 }), b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 26, 20), m), h = new THREE.Mesh(new THREE.CircleGeometry(0.42, 30), new THREE.MeshBasicMaterial({ color: clareia(cor, 0.4), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); b.scale.y = 1.18; b.castShadow = true; h.position.z = -0.1; g.add(b, h); c.poe(g, 0, 0, 0); g.position.copy(onde(i)); return { o: g, m, h: h.material as THREE.MeshBasicMaterial, luz: 0 }; });
  c.quadro = (dt) => q.forEach((x) => { x.luz = max(0, x.luz - dt * 2.4); const k = min(1, x.luz); x.m.emissiveIntensity = 0.06 + k * 1.1; x.h.opacity = k * 0.4; x.o.scale.setScalar(1 + k * 0.1); });
  const acende = (i: number): void => { q[i].luz = 1.35; p.m.som.sino(tom(NOTA[i])); };
  l.diz('vt_j_luzinhas'); const total = rodadas.reduce((a, b) => a + b, 0); let feito = 0, seq: number[] = [], vez = 0, mostrando = true, errou = false;
  p.aoPegar = () => { if (mostrando || vez >= seq.length) return; const i = tocada(p, q, 62); if (i < 0) return; acende(i); if (i === seq[vez]) { vez++; l.barra((feito + vez) / total); } else { errou = true; vez = seq.length; } };
  p.certo = (): Gesto | null => (vez < seq.length ? { de: q[seq[vez]].o.position.clone(), ja: !mostrando } : null);
  for (const t of rodadas) {
    seq = []; while (seq.length < t) { const i = Math.floor(random() * n); if (i !== seq[seq.length - 1]) seq.push(i); }
    do {
      errou = false; mostrando = true; vez = 0; l.barra(feito / total); l.conta('Olhe com atenção…'); await p.espera(0.9);
      for (const i of seq) { acende(i); await p.espera([0.85, 0.7, 0.58][idade]); }
      l.conta('Agora é a sua vez!'); mostrando = false; await p.ate(() => vez >= seq.length); if (errou) { l.errou(); await p.espera(0.9); }
    } while (errou);
    feito += t; mostrando = true; p.m.som.fx('estrelas', 0.3); await p.espera(0.6);
  }
  for (let i = 0; i < n * 2; i++) { acende(i % n); await p.espera(0.09); }
}

/* ---------- enrolar o novelo ---------- */
async function novelo(l: Lar, agora: Agora): Promise<void> {
  const { p, c, idade, voz } = l, voltas = [6, 9, 12][idade], cor = CORES[Math.floor(random() * CORES.length)], esc = escurece(cor, 0.88), O = v3(X, 1.02, 1.25);
  p.camera(X, 1.15, 0.6, 2.45, 3.7, 1.2, 0.2); const a = p.a('capi'), b = p.a(voz); a.c.raiz.position.set(X - 2.6, a.c.raiz.position.y, 0.55); b.c.raiz.position.set(X + 2.6, b.c.raiz.position.y, 0.55); await Promise.all([p.anda('capi', X - 0.72, 0.55, 0.5, 2.6), p.anda(voz, X + 0.72, 0.55, -0.5, 2.6)]);
  c.poe(obra((o) => { o.cor(PAU, 0.6, 'madeira').tubo(0.3, 0.28, 0.07, 0, 0.55, 0, 0, 0, 0, 34); for (let i = 0; i < 3; i++) o.barra([cos(i * 2.09 + 0.5) * 0.16, 0.56, sin(i * 2.09 + 0.5) * 0.16], [cos(i * 2.09 + 0.5) * 0.26, 0.02, sin(i * 2.09 + 0.5) * 0.24], 0.032); }), X, 0, 1.25);
  const bola = obra((o) => { o.cor(cor, 0.95, 'pano').bola(1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 34).cor(esc, 0.95); for (let i = 0; i < 9; i++) o.aro(0.985, 0.045, 0, 0, 0, i * 0.7, i * 0.55, 0.4, 2 * PI, 50); }), monte = obra((o) => { o.cor(cor, 0.95, 'pano'); for (let i = 0; i < 12; i++) o.aro(0.16 + (i % 4) * 0.035, 0.02, cos(i * 2.4) * 0.12, 0.03 + i * 0.018, sin(i * 2.4) * 0.1, PI / 2 + sin(i * 1.7) * 0.35, sin(i * 2.3) * 0.35, 0, 2 * PI, 30); });
  c.poe(bola, O.x, O.y, O.z, 0.1); c.poe(monte, X + 0.62, 0.02, 1.35, 1.15);
  const fio = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.95 })); p.grupo.add(fio); c.coisas.push(fio);
  let k = 0, ang: number | null = null, giro = 0; l.diz('vt_j_novelo'); l.conta('Faça voltinhas com o dedo');
  const raio = (): number => 0.1 + 0.24 * Math.cbrt(k);
  c.quadro = () => { const r = raio(); bola.scale.setScalar(r); bola.position.y = 0.62 + r; bola.rotation.set(giro * 0.35, giro * 0.2, -giro); monte.scale.setScalar(max(0.05, 1.15 * (1 - k * 0.95))); const de = monte.position.clone().add(v3(-0.08, 0.2 * (1 - k), 0.02)), ate = bola.position.clone().add(v3(cos(giro) * r * 0.5, r * 0.9, r * 0.35)); fio.geometry.dispose(); fio.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([de, de.clone().lerp(ate, 0.5).add(v3(0.12, 0.26 + 0.05 * sin(p.t * 8), 0.1)), ate]), 16, 0.012, 6); fio.visible = k < 0.99; };
  const angulo = (): number => { const s = p.naTela(bola.position); return Math.atan2(p.dedo.y - s.y, p.dedo.x - s.x); };
  p.aoPegar = () => { ang = angulo(); }; p.aoSoltar = () => { ang = null; };
  p.aoMover = () => { if (ang === null) return; const n = angulo(), d = Math.atan2(sin(n - ang), cos(n - ang)); ang = n; if (abs(d) > 1.2) return; const antes = Math.floor(k * voltas * 2); giro += d; k = min(1, k + abs(d) / (2 * PI * voltas)); agora.volta = k; if (Math.floor(k * voltas * 2) !== antes) { p.m.som.fx('pano1', 0.16, 0.9 + k * 0.4); l.barra(k); } };
  p.certo = (): Gesto => ({ de: bola.position.clone().add(v3(-0.42, 0, 0)), para: bola.position.clone().add(v3(0.42, 0.1, 0)) });
  await p.ate(() => k >= 1); fio.visible = false; monte.visible = false; await c.anima(0.5, (t) => { bola.position.y = 0.96 + sin(t * PI) * 0.35; });
}

/* ---------- ninar no ritmo ---------- */
const NINA = [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0];
async function ninar(l: Lar, agora: Agora): Promise<void> {
  const { p, c, idade, voz } = l, n = [6, 8, 10][idade], per = [2.8, 2.35, 1.95][idade], larg = [0.4, 0.3, 0.22][idade];
  p.camera(X, 1.12, 0.5, 2.6, 3.8, 1.2, 0.24); const a = p.a('capi'), b = p.a(voz); a.c.raiz.position.set(X - 2.6, a.c.raiz.position.y, 0.35); b.c.raiz.position.set(X + 2.6, b.c.raiz.position.y, 0.35); await Promise.all([p.anda('capi', X - 0.78, 0.35, 0.45, 2.6), p.anda(voz, X + 0.78, 0.35, -0.45, 2.6)]);
  const pano = l.casa.cores[1], berco = obra((o) => {
    o.cor(0xd9a565, 0.6, 'madeira').cubo(0.94, 0.05, 0.52, 0, 0.24, 0, 0, 0, 0, 0.015); for (const s of [-1, 1]) { o.cubo(0.05, 0.42 + (s < 0 ? 0.16 : 0), 0.56, s * 0.48, 0.2, 0, 0, 0, 0, 0.02).cubo(0.94, 0.05, 0.04, 0, 0.5, s * 0.27, 0, 0, 0, 0.015); for (let i = 0; i < 7; i++) o.barra([-0.4 + i * 0.133, 0.26, s * 0.27], [-0.4 + i * 0.133, 0.52, s * 0.27], 0.012); o.fio([[s * 0.42, 0.13, -0.4], [s * 0.42, 0.04, -0.2], [s * 0.42, 0.015, 0], [s * 0.42, 0.04, 0.2], [s * 0.42, 0.13, 0.4]], 0.03).barra([s * 0.42, 0.03, -0.14], [s * 0.46, 0.24, -0.14], 0.022).barra([s * 0.42, 0.03, 0.14], [s * 0.46, 0.24, 0.14], 0.022); }
    o.cor(CREME, 0.95, 'pano').cubo(0.86, 0.1, 0.46, 0, 0.28, 0, 0, 0, 0, 0.045).cubo(0.24, 0.11, 0.38, -0.3, 0.36, 0, 0, 0, 0.16, 0.05).cor(0xb98253, 0.95, 'pano').bola(0.135, -0.24, 0.52, 0).bola(0.05, -0.31, 0.6, 0.1).bola(0.05, -0.31, 0.6, -0.1).cor(0xf0d2ab, 0.9).bola(0.06, -0.13, 0.5, 0, 0.8, 0.75, 1).cor(0x3a2a20, 0.4).bola(0.02, -0.08, 0.52, 0).cor(pano, 0.95, 'pano').bola(0.3, 0.1, 0.38, 0, 1.15, 0.55, 0.78).cor(clareia(pano, 0.5), 0.95, 'pano').cubo(0.1, 0.05, 0.48, -0.15, 0.45, 0, 0, 0, 0, 0.022);
  });
  const g = new THREE.Group(); berco.rotation.y = -0.25; g.add(berco); c.poe(g, X, 0.02, 1.15);
  const olhos = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.3 })); o.position.set(-0.125, 0.555, s * 0.05); berco.add(o); return o; });
  let f = 0, forca = 0.03, bons = 0, susto = 0; agora.bom = [0.5 - larg / 2, 0.5 + larg / 2]; l.diz('vt_j_ninar'); l.conta('Aperte quando a bolinha passar no meio');
  const d = p.baixo(`<div class="vt-ritmo"><span class="vt-trilho"><i style="left:${agora.bom[0] * 100}%;width:${larg * 100}%"></i><b></b></span><button class="acao verde"><span>Balançar</span></button></div>`, 'com-conta'), pt = d.querySelector<HTMLElement>('b')!, bt = d.querySelector('button')!;
  let ultima = -9; bt.onclick = () => {
    if (bons >= n || p.t - ultima < 0.35) return; ultima = p.t; bt.animate([{ scale: 0.95 }, { scale: 1 }], 160);
    if (agora.ponteiro > agora.bom[0] && agora.ponteiro < agora.bom[1]) { p.m.som.sino(tom(NINA[bons % NINA.length] - 12)); bons++; forca = min(0.16, forca + 0.05); l.barra(bons / n); if (bons % 2 === 0) { const o = coisa(['estrela', 'lua', 'coracao'][(bons / 2) % 3], 0.14); p.voa(o, g.position.clone().add(v3(-0.2, 0.75, 0.1)), v3((random() - 0.5) * 0.3, 0.55, 0), 1.6, 0, 0.5); } }
    else { susto = 1; l.errou(); }
  };
  c.quadro = (dt) => { f += dt; agora.ponteiro = 0.5 + 0.5 * sin((f / per) * 2 * PI); pt.style.left = `${agora.ponteiro * 100}%`; susto = max(0, susto - dt * 1.2); forca = max(0.03, forca - dt * 0.018); g.rotation.z = 0; g.rotation.x = sin((f / per) * 2 * PI) * forca; g.position.y = 0.02 + abs(sin(g.rotation.x)) * 0.06 + sin(susto * 20) * 0.02 * susto; const sono = bons / n; for (const o of olhos) o.scale.y = susto > 0.2 ? 1 : max(0.12, 1 - sono * 1.05 + (sin(f * 2.2) > 0.95 ? -0.5 : 0)); };
  p.certo = null; await p.ate(() => bons >= n); p.baixo(''); l.conta('Shhh… dormiu!'); for (const o of olhos) o.scale.y = 0.1; await p.espera(0.8);
}

/* ---------- janela embaçada ---------- */
async function vidraca(l: Lar): Promise<void> {
  const { p, c, idade, casa } = l, E = 1.72, Y = 2.58, N = 14, falta = [0.8, 0.88, 0.93][idade];
  c.poe(janela(casa.vista, casa.cores[3]), X, Y, PAREDE, E);
  const k = document.createElement('canvas'); k.width = k.height = 256; const g = k.getContext('2d')!, nev = g.createRadialGradient(128, 110, 20, 128, 128, 190); nev.addColorStop(0, 'rgba(238,246,250,.9)'); nev.addColorStop(1, 'rgba(206,226,238,.97)'); g.fillStyle = nev; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(random() * 256, random() * 256, 1 + random() * 4, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; const tx = new THREE.CanvasTexture(k); tx.colorSpace = THREE.SRGBColorSpace; const vd = new THREE.Mesh(new THREE.PlaneGeometry(0.92 * E, 0.94 * E), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.6, depthWrite: false })); vd.position.set(X, Y, PAREDE + 0.09 * E); p.grupo.add(vd); c.coisas.push(vd);
  const pano = c.poe(obra((o) => o.cor(casa.cores[1], 0.95, 'pano').cubo(0.34, 0.26, 0.09, 0, -0.13, 0, 0, 0, 0.1, 0.04).cubo(0.3, 0.2, 0.07, 0.02, -0.09, 0.05, 0, 0, -0.12, 0.03)), X + 0.5, 1.5, PAREDE + 0.5), limpo = new Set<number>(); let baixo = false, ux = 0, uy = 0, fim = false; l.diz('vt_j_janela'); l.conta('Esfregue o vidro todo');
  const lugar = (): [number, number] => { const q = p.naFrente(vd.position.z); return [(q.x - X) / (0.92 * E) + 0.5, 0.5 - (q.y - Y) / (0.94 * E)]; };
  const passa = (): void => {
    const [u, w] = lugar(), R = [34, 30, 26][idade]; g.lineWidth = R * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(ux * 256, uy * 256); g.lineTo(u * 256 + 0.1, w * 256); g.stroke(); const m = max(1, Math.ceil(hypot(u - ux, w - uy) * 24));
    for (let s = 0; s <= m; s++) { const a = ux + ((u - ux) * s) / m, b = uy + ((w - uy) * s) / m, r = R / 256; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (hypot((i + 0.5) / N - a, (j + 0.5) / N - b) < r * 1.02) limpo.add(i * N + j); } [ux, uy] = [u, w]; tx.needsUpdate = true; l.barra(min(1, limpo.size / (N * N) / falta)); if (limpo.size / (N * N) >= falta) fim = true;
  };
  let som = 0; p.aoPegar = () => { if (fim) return; baixo = true; [ux, uy] = lugar(); passa(); }; p.aoMover = () => { if (!baixo || fim) return; passa(); if (p.t - som > 0.28) { som = p.t; p.m.som.fx('pano2', 0.16, 1.1 + random() * 0.3); } }; p.aoSoltar = () => { baixo = false; };
  c.quadro = (dt) => { const q = baixo && !fim ? p.naFrente(PAREDE + 0.3) : v3(X + 0.62, 1.52, 0); pano.position.lerp(v3(q.x, q.y, PAREDE + (baixo ? 0.3 : 0.5)), 1 - Math.exp(-dt * 22)); pano.rotation.z = baixo ? sin(p.t * 14) * 0.18 : 0; };
  p.certo = (): Gesto | null => { if (fim) return null; const v = (i: number): THREE.Vector3 => v3(X + ((Math.floor(i / N) + 0.5) / N - 0.5) * 0.92 * E, Y - (((i % N) + 0.5) / N - 0.5) * 0.94 * E, vd.position.z); let q = 0; while (limpo.has(q)) q++; const i = Math.floor(q / N), j = q % N; let j2 = j; while (j2 + 1 < N && !limpo.has(i * N + j2 + 1)) j2++; return { de: v(i * N + j), para: v(i * N + max(j2, min(N - 1, j + 1))) }; };
  await p.ate(() => fim); const m = vd.material as THREE.MeshStandardMaterial; await c.anima(0.5, (t) => { m.opacity = 1 - t; }); p.m.som.brilho(); p.brilhos(v3(X, Y, PAREDE + 0.4), 16);
}

/* ---------- pares de meias ---------- */
async function pares(l: Lar): Promise<void> {
  const { p, c, idade } = l, n = [3, 4, 5][idade], cor = mexe(CORES), H = 0.4;
  const meia = (i: number): THREE.Group => { const a = idade === 2 ? cor[Math.floor(i / 2)] : cor[i], b = idade === 2 && i % 2 ? CREME : cor[(i + 3) % 8], jeito = idade === 2 ? (i % 2 ? 1 : 2) : i % 3; return obra((o) => { o.cor(a, 0.95, 'pano').cubo(0.17, 0.34, 0.1, 0, -0.38, 0, 0, 0, 0, 0.045).cubo(0.3, 0.15, 0.1, 0.07, -0.46, 0, 0, 0, 0, 0.06).cor(b, 0.95, 'pano').cubo(0.185, 0.08, 0.115, 0, -0.1, 0, 0, 0, 0, 0.03).bola(0.062, 0.2, -0.385, 0, 1, 1, 0.85); if (jeito === 0) for (let k = 0; k < 2; k++) o.cubo(0.178, 0.035, 0.108, 0, -0.2 - k * 0.08, 0, 0, 0, 0, 0.01); else if (jeito === 1) for (const [x, y] of [[-0.04, -0.17], [0.045, -0.23], [-0.03, -0.3], [0.09, -0.36]]) o.bola(0.024, x, y, 0.05, 1, 1, 0.4); else o.forma(coracao(), 0.008, 0, -0.23, 0.052, 0, 0, 0, 0.055, 0.003); o.cor(PAU, 0.6).cubo(0.03, 0.09, 0.05, 0, -0.045, 0, 0, 0, 0, 0.01); }); };
  for (const y of [3.18, 2.44]) c.poe(obra((o) => o.cor(CREME, 0.8).fio([[-1.4, 0.05, 0], [0, 0, 0], [1.4, 0.05, 0]], 0.012)), X, y, PAREDE + 0.12);
  c.poe(obra((o) => { o.cor(0xd9a565, 0.9, 'palha').torno([[0.001, 0], [0.24, 0], [0.32, 0.3], [0.29, 0.3], [0.22, 0.05], [0.001, 0.05]], 0, 0, 0, 34).aro(0.31, 0.025, 0, 0.3, 0, PI / 2).aro(0.28, 0.018, 0, 0.14, 0, PI / 2); }), X, 0.02, 0.62);
  const lista = mexe(Array.from({ length: n * 2 }, (_, i) => Math.floor(i / 2))), q = lista.map((t, i) => ({ o: c.poe(meia(t), X + ((i % n) - (n - 1) / 2) * (2.5 / n), i < n ? 3.18 : 2.44, PAREDE + 0.14), t, dy: -0.24, fora: false }));
  let um = -1, feitos = 0, ocupada = false; l.diz('vt_j_pares'); l.conta('Ache as meias iguais'); c.quadro = () => q.forEach((x, i) => { if (!x.fora) x.o.scale.setScalar(i === um ? 1.18 + 0.05 * sin(p.t * 7) : 1); });
  p.aoPegar = () => {
    if (ocupada) return; const i = tocada(p, q, 58); if (i < 0) return; if (um < 0) { um = i; p.m.som.fx('pop1', 0.3); return; } if (i === um) { um = -1; return; }
    const a = q[um], b = q[i]; um = -1; ocupada = true;
    if (a.t === b.t) { a.fora = b.fora = true; feitos++; c.nota(feitos * 2); l.barra(feitos / n); p.brilhos(b.o.position.clone().add(v3(0, -0.2, 0.2)), 8); const m = v3(X, 1.65, 0.5); void Promise.all([c.leva(a.o, m.clone().add(v3(-0.12, H, 0)), 0.45, 0.1), c.leva(b.o, m.clone().add(v3(0.12, H, 0)), 0.45, 0.1)]).then(async () => { await Promise.all([a, b].map((x) => c.leva(x.o, v3(X, 0.42, 0.62), 0.4, 0.05, 0.6))); c.tira(a.o); c.tira(b.o); p.m.som.fx('pano1', 0.3); ocupada = false; }).catch(() => 0); }
    else { l.errou(); void c.anima(0.4, (k) => { a.o.rotation.z = b.o.rotation.z = sin(k * 18) * 0.2 * (1 - k); }).then(() => { a.o.rotation.z = b.o.rotation.z = 0; ocupada = false; }).catch(() => 0); }
  };
  p.certo = (): Gesto | null => { const x = um >= 0 ? q.find((y, i) => i !== um && !y.fora && y.t === q[um].t) : q.find((y) => !y.fora); return x ? { de: x.o.position.clone().add(v3(0, -0.24, 0.05)), ja: !ocupada } : null; };
  await p.ate(() => feitos >= n && !ocupada);
}

const NA_PAREDE: Ajudinha[] = ['quadros', 'livros', 'padrao', 'luzinhas', 'janela', 'pares'];
/** Faz uma ajudinha do começo ao fim. */
export async function ajuda(qual: Ajudinha, l: Lar, agora: Agora): Promise<void> {
  const { p, c } = l; p.falaPe = true;
  try {
    if (NA_PAREDE.includes(qual)) await noCanto(l); p.parado = 2;
    await { quadros, livros, padrao, achados, luzinhas, janela: vidraca, pares, novelo: (x: Lar) => novelo(x, agora), ninar: (x: Lar) => ninar(x, agora) }[qual](l);
    l.barra(1);
  } finally { c.largou(); p.falaPe = false; }
}
void ESCALA;
