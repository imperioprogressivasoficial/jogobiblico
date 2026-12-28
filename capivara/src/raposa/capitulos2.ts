/** Capítulos 5 a 7: devolver, a vontade de aprontar e o susto do bem. */
import * as THREE from 'three';
import { bandeirinhas } from '../brigas/coisas';
import { coisa } from '../missoes/coisas';
import { v3, type Ator, type Voz } from '../palco';
import { CORACAO, F, mistura, type Conto } from './conto';
import { baloes, mesinha, moita, suave } from './pecas';

const { sin, max, min, PI } = Math;

/* ---------- 5. devolver ---------- */
export async function devolver(x: Conto): Promise<void> {
  const { p, c, som } = x;
  x.f.veste(false); x.ceu(0xa9dcf2);
  const capi = await p.entra('capi', -1.22, -0.6, 0.5), fa = await p.entra(F, -x.longe, 0.2, 1.2); fa.c.careta = 'aflito';
  const DONOS = mistura([['coelho', 'bola'], ['ovelha', 'urso'], ['leao', 'tambor']] as [Voz, string][]).sort((a, b) => +(a[0] === 'leao') - +(b[0] === 'leao'));
  const coisas = mistura([...DONOS.map((d) => d[1]), 'cesta']).map((n, i) => { const casa = v3(-1.08 + i * 0.72, 0, 1.12 + (i % 2) * 0.4); return { n, casa, em: -1, presa: false, o: c.poe(coisa(n), -x.longe + i * 0.3, 0, 0.9, n === 'cesta' ? 0.46 : 0.5) }; });
  p.camera(0, 1.1, 0, 3.6, 4.9, 0, 0.4);
  coisas.forEach((q, i) => { void p.espera(0.5 + i * 0.25).then(() => { som.fx('pouso', 0.25, 1.1 + i * 0.08); return c.leva(q.o, q.casa, 0.5, 0.7); }).catch(() => 0); });
  await p.anda(F, -0.34, -0.62, 0.15, 1.6 * x.pressa);
  await p.diz('capi', 'rp_5a', false);
  const ESPERA: [number, number][] = [[1.42, -2.2], [0.42, -2.3], [0, 0]];
  for (const [i, [dono, nome]] of DONOS.entries()) {
    const d = await p.entra(dono, x.longe, 0.05, -1.2); d.c.careta = 'aflito'; await p.anda(dono, 0.98, -0.12, -0.35, 1.7 * x.pressa);
    await p.diz(dono, 'rp_5p', false); p.dica('Arraste para o dono');
    let deu = false; const peito = (): THREE.Vector3 => d.c.raiz.position.clone().add(v3(0, 0.5, 0.35)), certa = coisas.find((q) => q.n === nome)!;
    c.arrasta(coisas, (q, _i, onde) => {
      if (c.perto(onde, [peito()], 0.85) < 0) return;
      if (q !== certa) { som.nao(); void p.diz('capi', 'rp_5x', false); d.c.careta = 'aflito'; return; }
      q.presa = true; deu = true; c.nota(i * 2 + 2); void c.leva(q.o, v3(0.52, 0, 0.42), 0.35, 0.25, 0.5).catch(() => 0);
    }, () => (certa.presa ? null : [certa, peito()]));
    await p.ate(() => deu); c.largou(); d.c.careta = ''; som.fx('pop1', 0.35); p.brilhos(peito(), 8);
    if (dono === 'leao') { await p.diz(dono, 'rp_5k'); continue; }
    d.c.humor = 'feliz'; p.faz('comemora', dono); p.coracoes(d, 3); await p.diz(dono, 'rp_5k');
    const [X, z] = ESPERA[i]; void p.anda(dono, X, z, -0.35, 1.7).catch(() => 0); void c.leva(certa.o, v3(X - 0.1, 0, z + 0.62), 0.9, 0.3, 0.42).catch(() => 0);
  }
  // a frase da desculpa: ela fala as três, e a criança escolhe
  p.dica(''); const leao = p.a('leao'); fa.c.careta = 'aflito'; p.vira(F, 0.7);
  await p.diz('capi', 'rp_5b');
  const FRASES = mistura([{ fala: 'rp_5s', foto: './fotos/am_desculpa.webp', texto: 'Eu peguei. Foi errado.' }, { fala: 'rp_5m1', foto: './fotos/am_responde.webp', texto: 'A culpa é de vocês!' }, { fala: 'rp_5m2', foto: './fotos/am_apressa.webp', texto: 'Tá bom, tá bom...' }]);
  for (;;) {
    let foi = false; const q = p.escolhe(FRASES).then((i) => { foi = true; p.fechaBalao(); return i; }), botao = [...p.tela.querySelectorAll<HTMLElement>('.escolhas button')]; q.catch(() => 0);
    for (let i = 0; i < FRASES.length && !foi; i++) { botao[i]?.classList.add('acena'); await p.diz(F, FRASES[i].fala); botao[i]?.classList.remove('acena'); }
    const i = await q; if (FRASES[i].fala === 'rp_5s') break;
    som.nao(); leao.c.careta = 'bravo'; FRASES.splice(i, 1); await p.diz('capi', 'rp_5y'); leao.c.careta = '';
  }
  som.brilho(); fa.c.humor = 'triste'; fa.c.careta = ''; await p.diz(F, 'rp_5s');
  const ove = p.a('ovelha'), O = ove.c.raiz.position.clone(); await p.anda('ovelha', 0.34, -1.02, -1.0, 1.8); p.vira(F, 2.1); await p.diz('ovelha', 'rp_5z'); p.faz('abraca', F, 'ovelha'); p.coracoes(ove, 4); p.coracoes(fa, 3); await p.espera(2.2);
  void p.anda('ovelha', O.x, O.z, -0.35, 1.7).catch(() => 0); p.vira(F, 0.9);
  // o Judá precisa de um tempinho
  leao.c.humor = 'triste'; await p.diz('leao', 'rp_5w'); await p.anda('leao', 1.02, 0.5, 2.3, 1);
  await p.diz(F, 'rp_5e'); await p.diz('capi', 'rp_5d', false); p.dica('Um tempinho...');
  const meta = p.baixo(CORACAO.repeat(3), 'rp-calma'); for (let i = 0; i < 3; i++) { await p.espera(1.5); meta.children[i]?.classList.add('on'); som.sino(494 + i * 74); }
  p.baixo(''); p.dica(''); leao.c.humor = 'feliz'; await p.anda('leao', 0.72, 0.05, -1.1, 1.3); p.vira(F, 1.15);
  await p.diz('leao', 'rp_5v'); fa.c.humor = 'feliz'; await p.anda(F, 0.0, -0.05, 1.2, 1.2);
  p.faz('abraca', F, 'leao'); p.coracoes(leao, 5); p.coracoes(fa, 5); som.festa(); await p.espera(2.6);
  capi.c.humor = 'feliz'; p.vira('leao', -0.35); await p.anda(F, -0.22, -0.3, 0.3, 1.2); await p.diz('capi', 'rp_5f');
}

/* ---------- 6. a vontade de aprontar ---------- */
interface Ideia { boa: boolean; texto: string; foto: string; fala: string }
const RUINS: Ideia[] = [{ boa: false, texto: 'Pegar escondido', foto: './fotos/am_pega.webp', fala: 'rp_6r1' }, { boa: false, texto: 'Dar um susto', foto: './raposa/bu.webp', fala: 'rp_6r2' }, { boa: false, texto: 'Derrubar tudo', foto: './fotos/am_espalha.webp', fala: 'rp_6r3' }];
const BOAS: Ideia[] = [{ boa: true, texto: 'Pedir', foto: './fotos/am_conversa.webp', fala: 'rp_6b1' }, { boa: true, texto: 'Ajudar', foto: './fotos/am_ajuda.webp', fala: 'rp_6b2' }, { boa: true, texto: 'Esperar', foto: './fotos/am_espera.webp', fala: 'rp_6b3' }];
export async function vontade(x: Conto): Promise<void> {
  const { p, c, som } = x, PRECISA = [5, 6, 7][x.n], SOBE = [6.4, 5.4, 4.6][x.n], ENTRE = [2.3, 1.8, 1.45][x.n];
  x.f.veste(false); x.f.mascara.visible = false; x.ceu(0xb7e0f0);
  const [capi, fa, jum] = await Promise.all([p.entra('capi', -1.12, -0.35, 0.55), p.entra(F, -0.12, 0.05, 0.4), p.entra('jumento', 1.2, -1.15, -0.4)]);
  c.poe(mesinha(), 0.98, 0, 0.05, 1, 0); const bolo = c.poe(coisa('bolo'), 0.98, 0.57, 0.05, 0.56);
  p.camera(0, 1.5, 0, 3.3, 4.4, 0, 0.12); fa.c.humor = 'feliz';
  await p.diz('jumento', 'rp_6j'); void p.anda('jumento', x.longe + 0.5, -1.5, 1.4, 1.6 * x.pressa).catch(() => 0);
  p.vira(F, 1.0); await p.diz(F, 'rp_6q');
  // as ideias sobem da cabeça dela
  const bolhas: { i: Ideia; d: HTMLElement; t: number; x: number; p: THREE.Vector3; fim: '' | 'estoura' | 'sobe' | 'volta' }[] = [];
  const meta = x.html('rp-meta', Array.from({ length: PRECISA }, () => '<i></i>').join(''));
  let ditas: string[] = [], boas = 0, nasce = 0.2, lado = 0, seguidas = 0, falou = -9, perto = 0, acabou = false;
  const pinta = (): void => { [...meta.children].forEach((o, i) => o.classList.toggle('on', i < boas)); };
  const cria = (): void => {
    const boa = seguidas >= 2 || (Math.random() < 0.45 && seguidas > -2), l = (boa ? BOAS : RUINS).filter((q) => !ditas.includes(q.fala)), i = l[Math.floor(Math.random() * l.length)]; ditas = [i.fala, ...ditas].slice(0, 3); seguidas = boa ? min(0, seguidas) - 1 : max(0, seguidas) + 1;
    const d = document.createElement('div'); d.className = `rp-ideia ${boa ? 'boa' : 'ruim'}`; d.innerHTML = `<img src="${i.foto}" alt=""><span>${i.texto}</span>`; p.tela.prepend(d); lado = (lado + 1) % 3;
    bolhas.push({ i, d, t: 0, x: [-0.78, 0.62, -0.05][lado], p: v3(), fim: '' }); som.fx('bolha', 0.25, boa ? 1.25 : 0.85); if (p.t - falou > 3.2) { falou = p.t; void p.diz(F, i.fala, false); }
  };
  const laco = x.cada((dt) => {
    if (!acabou && (nasce -= dt) < 0 && bolhas.filter((b) => !b.fim).length < 3) { nasce = ENTRE; cria(); }
    const cab = p.cabeca(fa, 0.1);
    for (let k = bolhas.length - 1; k >= 0; k--) {
      const b = bolhas[k]; b.t += dt; const u = b.t / SOBE;
      b.p.set(cab.x + (b.x - cab.x) * suave(u * 2.2) + sin(b.t * 1.7 + k) * 0.06, cab.y + 0.12 + u * 1.75, 0.3); const q = p.naTela(b.p);
      b.d.style.translate = `calc(${min(p.m.medida.l - 52, max(52, q.x))}px - 50%) calc(${q.y}px - 50%)`; b.d.style.setProperty('--e', `${min(1, b.t / 0.3)}`);
      if (u >= 1 && !b.fim) {
        if (b.i.boa) { b.fim = 'sobe'; boas = min(PRECISA, boas + 1); pinta(); som.sino(494 * 2 ** (boas / 8)); p.brilhos(b.p.clone(), 6); fa.c.humor = 'feliz'; if (perto) { perto--; void p.anda(F, -0.12 + perto * 0.13, 0.05 + perto * 0.02, 0.6, 1).catch(() => 0); } }
        else { b.fim = 'volta'; som.nao(); if (perto < 2) { perto++; void p.anda(F, -0.12 + perto * 0.13, 0.05 + perto * 0.02, 1.0, 1).catch(() => 0); } }
        b.d.classList.add(b.fim); setTimeout(() => b.d.remove(), 420); bolhas.splice(k, 1);
      }
    }
  });
  p.aoPegar = (d) => {
    const b = bolhas.filter((q) => !q.fim).map((q) => { const s = p.naTela(q.p); return [Math.hypot(s.x - d.x, s.y - d.y), q] as const; }).sort((a, z) => a[0] - z[0])[0]; if (!b || b[0] > 62) return;
    const q = b[1]; if (q.i.boa) { som.toque(); q.d.classList.remove('toc'); void q.d.offsetWidth; q.d.classList.add('toc'); if (p.t - falou > 1.5) { falou = p.t; void p.diz('capi', 'rp_6g', false); } return; }
    q.fim = 'estoura'; q.d.classList.add('estoura'); som.fx('ploc', 0.55, 0.9 + Math.random() * 0.3); p.brilhos(q.p.clone(), 6); bolhas.splice(bolhas.indexOf(q), 1); setTimeout(() => q.d.remove(), 380);
  };
  x.gesto(() => { const b = bolhas.find((q) => !q.i.boa && !q.fim && q.t > 0.5); return b ? { de: b.p.clone() } : null; }); p.parado = 1;
  p.falaPe = true; x.aoFim(() => { p.falaPe = false; }); falou = p.t; void p.diz('capi', 'rp_6a', false); p.dica('Estoure só as roxas!');
  await p.ate(() => boas >= PRECISA);
  acabou = true; p.falaPe = false; x.solta(); laco(); bolhas.forEach((b) => { b.d.classList.add('estoura'); setTimeout(() => b.d.remove(), 380); }); p.dica(''); meta.classList.add('foi'); som.festa(); x.comemora(F);
  await p.diz(F, 'rp_6t'); await p.diz('capi', 'rp_6v'); meta.remove();
  // ela pede
  await p.anda('jumento', 1.16, -1.0, -0.5, 1.6 * x.pressa); p.vira(F, 1.5); fa.c.humor = 'normal'; await p.diz(F, 'rp_6p');
  jum.c.humor = 'feliz'; await p.diz('jumento', 'rp_6s'); p.coracoes(jum, 4); fa.c.humor = 'feliz'; fa.c.pular(); p.vira('capi', 0.7);
  for (let i = 0; i < 2; i++) { const t = c.poe(coisa('bolo'), 0.98, 0.62, 0.05, 0.2); void c.leva(t, i ? v3(-0.72, 0.62, 0.2) : v3(0.14, 0.5, 0.42), 0.6, 0.4, 0.22).then(() => { t.visible = false; som.mastiga('mole'); }, () => 0); await p.espera(0.35); }
  bolo.scale.setScalar(0.5); await p.espera(0.5); fa.c.comer(); capi.c.comer(); await p.espera(1); p.coracoes(fa, 4); p.vira(F, 0.3);
  await p.diz('capi', 'rp_6f');
}

/* ---------- 7. o susto do bem ---------- */
export async function festa(x: Conto): Promise<void> {
  const { p, c, som } = x;
  x.f.veste(false); x.ceu(0xa9dcf2);
  const capi = await p.entra('capi', -1.05, 0.55, 0.6);
  const MOITAS: [number, number, number, number][] = [[-1.0, -1.05, 0.86, 0.72], [-0.12, -1.75, 1.0, 1.0], [1.0, -1.25, 1.3, 1.42]];
  const moitas = MOITAS.map(([X, z, l, a], i) => c.poe(moita(l, a, i + 4), X, 0, z));
  const QUEM: [Voz, number, number][] = [['leao', 2, 0.72], ['ovelha', 1, 0.5], ['coelho', 0, 0.36]];
  p.camera(0, 1.22, -0.35, 3.6, 4.7, 0, 0.3);
  await p.espera(0.3); await p.diz('capi', 'rp_7a', false); p.dica('Qual moita esconde?');
  const atores: Ator[] = [];
  for (const [voz, casa, tam] of QUEM) {
    const a = await p.entra(voz, x.longe, 0.9, -1.2, tam); atores[casa] = a; await p.anda(voz, 0.3, 0.72, 0, 2.1 * x.pressa); a.c.acenar(); a.c.humor = 'feliz';
    for (;;) {
      const q = await x.toque(() => moitas.map((m, i) => (atores.some((b, k) => b && k === i && b !== a) ? null : m.position.clone().add(v3(0, MOITAS[i][3] * 0.5, 0.2)))), 74, () => casa);
      const [X, z, l] = MOITAS[q], lado = X > 0.5 ? -1 : 1; som.fx('mato1', 0.4);
      await p.anda(voz, X + lado * (l * 0.5 + 0.22), z + 0.1, 0, 2.6); await p.anda(voz, X, z - 0.52, 0, 1.9);
      if (q === casa) { som.sino(523 + 90 * (2 - casa)); p.folhas(v3(X, 0.6, z), 7, 1.4); a.c.raiz.position.y = voz === 'coelho' ? -0.12 : -0.08; await p.diz(voz, 'rp_7k'); a.c.raiz.visible = false; break; }
      som.nao(); await p.diz('capi', 'rp_7x'); await p.anda(voz, X + lado * (l * 0.5 + 0.22), z + 0.1, 0, 2.4); await p.anda(voz, 0.3, 0.72, 0, 2.4);
    }
  }
  p.dica(''); await p.anda('capi', -x.longe, 0.4, -1.2, 2.2 * x.pressa); capi.c.raiz.visible = false;
  // ela vem andando; a hora certa é no meio
  p.falaPe = true; x.aoFim(() => { p.falaPe = false; }); await p.diz('capi', 'rp_7b'); p.falaPe = false;
  const fa = await p.entra(F, x.longe - 0.85, 0.35, -1.4); let surpresa = false, chegou = false, avisou = -9;
  void p.anda(F, 0, 0.35, 0, 0.72 * x.pressa).then(() => { chegou = true; void p.diz(F, 'rp_7q', false); p.dica('Agora! Toque!'); }, () => 0);
  p.aoPegar = () => { if (fa.c.raiz.position.x > 0.55) { som.fx('tique', 0.4); if (p.t - avisou > 2.5) { avisou = p.t; p.dica('Ainda não... espere o meio'); } return; } surpresa = true; };
  x.gesto(() => (chegou ? { de: v3(0, 0.6, 0.35) } : null)); await p.ate(() => surpresa); x.solta(); p.dica(''); p.fechaBalao();
  // SURPRESA!
  fa.vai = null; fa.giro = 0; som.festa(); som.fx('apito', 0.25); p.confete(); c.poe(bandeirinhas(), 0, 0, 0.1); [[-1.5, 0], [1.52, 2]].forEach(([X, s]) => { const b = c.poe(baloes(0, s), X, 0, -0.55); c.brota(b); });
  const SAI: [number, number][] = [[-0.68, -1.15], [0.68, -1.2], [1.22, -0.25]];
  atores.forEach((a, i) => { a.c.raiz.visible = true; const m = MOITAS[i]; p.folhas(v3(m[0], m[3] * 0.8, m[1]), 14, 2.4); moitas[i].visible = false; void x.salta(a, -0.2, 0.7, 0.7).then(() => p.anda(a.voz, SAI[i][0], SAI[i][1], -SAI[i][0] * 0.35, 1.8), () => 0).catch(() => 0); });
  void p.diz('coelho', 'rp_7p', false); fa.c.careta = 'aflito'; fa.c.pular(); for (const v of ['ovelha', 'leao'] as Voz[]) void p.m.fala('rp_7p', v, true); await p.espera(0.5); x.senta(fa, 1); som.fx('plof', 0.4);
  capi.c.raiz.visible = true; capi.c.raiz.position.set(-x.longe, 0, 0.75); const presente = c.poe(coisa('presente'), -x.longe, 0.4, 0.8, 0.52), larga = x.leva(capi, presente, 0.5, 0.45, 0.66); await p.anda('capi', -1.16, 0.5, 0.8, 2.2 * x.pressa);
  await p.diz(F, 'rp_7s'); p.confete(); await p.diz('capi', 'rp_7e'); fa.c.careta = ''; fa.c.humor = 'feliz'; x.senta(fa, 0);
  larga(); await c.leva(presente, v3(-0.02, 0, 1.08), 0.5, 0.3, 0.62); void p.diz('capi', 'rp_7f', false); p.dica('Toque no presente!');
  for (let i = 0; i < 3; i++) { await x.toque(() => [presente.position.clone().add(v3(0, 0.25, 0))], 80); som.fx(['papel', 'pano1', 'pop2'][i], 0.6, 1 + i * 0.12); void c.anima(0.35, (k) => { const s = 0.62 * (1 + sin(k * PI) * 0.16); presente.scale.set(s, s * (1 - sin(k * PI) * 0.1), s); presente.rotation.z = sin(k * 15) * 0.1 * (1 - k); }).catch(() => 0); p.brilhos(presente.position.clone().setY(0.4), 5); }
  p.dica(''); som.brilho(); p.confete(); await c.some(presente, 0.35); x.f.lenco.visible = x.f.flor.visible = true; x.f.capa.visible = false; som.fx('pano2', 0.5); p.brilhos(fa.c.raiz.position.clone().setY(0.9), 14); p.faz('gira', F); await p.espera(1.3);
  // a máscara vai embora
  await p.diz(F, 'rp_7m', false); p.dica('Tire a máscara!'); p.camera(0, 0.82, 0.2, 2.3, 3.2, 0.9, 0.12);
  await x.toque(() => [p.cabeca(fa, -0.35)], 96); p.dica('');
  const m = x.f.mascara, voa = m.clone(true), w = m.getWorldPosition(v3()), e = m.getWorldScale(v3()); m.visible = false; const g = c.poe(new THREE.Group(), w.x, w.y, w.z, e.x); g.add(voa); voa.position.set(0, 0, 0); voa.visible = true;
  som.fx('vupt3', 0.45); som.fx('estrelas', 0.3); p.brilhos(w.clone().add(v3(0, 0.3, 0.4)), 16); await c.anima(1.1, (k) => { g.position.set(w.x + k * 1.3, w.y + 1.7 * k - k * k * 0.3, w.z + 0.3 * k); g.rotation.set(-k * 2, k * 3, k * 1.6); g.scale.setScalar(e.x * max(0.01, 1 - k * 0.7)); }); g.visible = false;
  p.camera(0, 1.2, -0.35, 3.7, 4.8, 0.9, 0.3); await p.diz(F, 'rp_7t');
  // vira amiga: todo mundo dança
  x.comemora('capi', 'coelho', 'ovelha', 'leao', F); p.confete(); atores.forEach((a) => p.coracoes(a, 3)); await p.espera(1.6); await p.diz('capi', 'rp_7g');
  p.faz('danca', 'capi', 'coelho', 'ovelha', 'leao', F); som.festa(); for (let i = 0; i < 3; i++) { p.confete(); p.coracoes(fa, 2); await p.espera(1.3); }
}
