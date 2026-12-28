/**
 * O cenário vivo: o que está em volta responde ao toque, em todo lugar. Cada coisa tem mais de uma cena, sorteada sem repetir.
 * A primeira vez de cada cena conta como descoberta do lugar; quem descobre tudo de um lugar ganha um prêmio.
 * Onde tocar está em `dados.ts`; o que acontece, em `cenas.ts`; os bichinhos e as coisas, em `pecas.ts`.
 */
import * as THREE from 'three';
import type { Lugar } from '../cenarios';
import { paga } from '../dinheiro';
import FALAS from '../falas.json';
import { festanca } from '../forca';
import { solta3D } from '../festas/obra';
import { mola } from '../mexe';
import { chao } from '../ocupa';
import { $, sorte, v3, type Mesa } from '../palco';
import { saco } from '../variar';
import { cenas } from './cenas';
import { LUGARES_VIVOS, PONTOS, quantas, type Ponto } from './dados';
import type { Aqui, Faixa, Kit } from './kit';
import './vivo.css';

export interface MesaV extends Mesa { grupo(l: Lugar): THREE.Object3D; surpresa(p: THREE.Vector3, foto: string, texto: string): void; /** Está dando para falar com ela agora. */ calma(): boolean }
const NOME: Partial<Record<Lugar, string>> = { cozinha: 'na cozinha', banho: 'no banheiro', quarto: 'no quarto', quintal: 'no quintal', vila: 'na cidade', igreja: 'na igreja', escola: 'na escola', mercado: 'no mercado', parque: 'no parque', academia: 'na academia', atelie: 'no ateliê', praia: 'na praia', shopping: 'no shopping', medico: 'no médico', horta: 'na horta' };
const CASA = new Set<string>(['cozinha', 'banho', 'quarto']);
/** Tudo achado num lugar; e tudo, em todos os lugares. */
const CHEIO = [20, 60] as const, TUDO = [150, 1000] as const;

export function vivo(m: MesaV) {
  const { e, som, capi, cam } = m;
  m.fotos.vv_ok = './surpresas/album.webp';
  let lugar = '' as Lugar | '', pontos: Ponto[] = [], relogio = 0, quieto = 0, dica = 7, falou = -9, cheias = 0;
  let levas: { t: number; seg: number; f: (k: number, t: number) => void; ok: () => void }[] = [], pecas: THREE.Object3D[] = [], corpos: { o: THREE.Object3D; r: number }[] = [];
  let quentes: { o: THREE.Object3D; f: () => void }[] = [];
  let vez = 0;
  const ocupados = new Set<string>(), faixas = new Map<string, Faixa | null>(), caixa = new THREE.Box3(), aqui = v3(), raio = new THREE.Raycaster();
  const grupo = (): THREE.Object3D => m.grupo(lugar as Lugar);
  const painel = document.createElement('div'); painel.className = 'vv-p'; painel.setAttribute('role', 'group');
  const selo = document.createElement('p'); selo.className = 'vv-selo'; selo.setAttribute('aria-live', 'polite');
  const cartao = document.createElement('p'); cartao.className = 'vv-verso';
  $('#ui').append(painel, selo, cartao);

  /* ---------- ajudantes das cenas ---------- */
  const leva: Kit['leva'] = (seg, f = () => 0) => new Promise((ok) => levas.push({ t: 0, seg, f, ok }));
  const poe: Kit['poe'] = (o, p, tam = 1, giro = 0) => { o.position.copy(p); o.scale.setScalar(tam); o.rotation.set(0, giro, 0); grupo().add(o); pecas.push(o); return o; };
  const tira = (o: THREE.Object3D): void => { pecas = pecas.filter((x) => x !== o); corpos = corpos.filter((x) => x.o !== o); quentes = quentes.filter((x) => x.o !== o); if (o.userData.emprestado) o.removeFromParent(); else solta3D(o); };
  const nasce: Kit['nasce'] = (o, tam, seg = 0.34) => leva(seg, (k) => { o.scale.setScalar(Math.max(0.001, tam * mola(k))); });
  const murcha: Kit['murcha'] = async (o, seg = 0.24) => { const s = o.scale.clone(); await leva(seg, (k) => { o.scale.copy(s).multiplyScalar(Math.max(0.001, 1 - k * k)); }); tira(o); };
  const pula: Kit['pula'] = (o, para, alto, seg, gira = 0) => { const a = o.position.clone(), z = o.rotation.z; return leva(seg, (k) => { o.position.lerpVectors(a, para, k).y += Math.sin(k * Math.PI) * alto; if (gira) o.rotation.z = z + gira * k; }); };
  const vira = (a: number, b: number): number => { const d = (b - a) % 6.28319; return d > Math.PI ? d - 6.28319 : d < -Math.PI ? d + 6.28319 : d; };
  const anda: Kit['anda'] = (o, para, vel, passo) => { const a = o.position.clone(), d = Math.hypot(para.x - a.x, para.z - a.z), r = d > 0.02 ? Math.atan2(para.x - a.x, para.z - a.z) : o.rotation.y, g = o.rotation.y, dg = vira(g, r), y = a.y; return leva(Math.max(0.05, d / vel), (k, t) => { o.position.x = a.x + (para.x - a.x) * k; o.position.z = a.z + (para.z - a.z) * k; o.position.y = y; o.rotation.y = g + dg * Math.min(1, t * 5); passo?.(t, k); }); };
  const voa: Kit['voa'] = (o, pts, seg, passo) => {
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), t0 = v3();
    return leva(seg, (k, t) => { const q = k < 1 ? k * k * (3 - 2 * k) * 0.35 + k * 0.65 : 1; c.getPointAt(q, o.position); c.getTangentAt(Math.min(0.999, q), t0); const r = Math.atan2(t0.x, t0.z); o.rotation.y += vira(o.rotation.y, r) * 0.22; o.rotation.x = -Math.asin(THREE.MathUtils.clamp(t0.y, -1, 1)) * 0.6; o.rotation.z = 0; passo?.(t, k); });
  };
  const local = (p: THREE.Vector3): THREE.Vector3 => grupo().worldToLocal(p);
  const doDedo = (nx: number, ny: number): THREE.Ray => { raio.setFromCamera(new THREE.Vector2(nx * 2 - 1, 1 - ny * 2), cam); return raio.ray; };
  const larguraEm = (p: THREE.Vector3): number => { const f = cam.getWorldDirection(v3()), d = p.clone().sub(cam.getWorldPosition(v3())).dot(f); return 2 * d * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect; };
  /** Com o celular deitado, o tamanho das coisas segue a altura da tela, e não a largura. */
  const deitado = (): number => Math.min(1, 0.75 / cam.aspect);
  const plano = (nx: number, ny: number, z: number): { p: THREE.Vector3; u: number } => { const r = doDedo(nx, ny), p = r.origin.clone().addScaledVector(r.direction, (z - r.origin.z) / r.direction.z), u = larguraEm(p) * deitado(); return { p: local(p), u }; };
  const topoTela = (): number => (1 - capi.topo.getWorldPosition(v3()).project(cam).y) / 2;
  const topoBotoes = (): number => { const b = $('#bandeja').getBoundingClientRect(); return b.height > 20 ? b.top : m.medida.a * 0.74; };
  /** A pergunta cabe logo acima dos botões? Se ali fosse tampar a cena, ela vai para o alto. */
  const noAlto: Kit['noAlto'] = () => lugar !== 'horta' && (topoBotoes() - 118 < cabeca() * m.medida.a + 45 || topoTela() < 0.3 || CASA.has(lugar));
  /** A altura da tela onde começa a cabeça dela. De longe, o que voa desce um pouco, para não ficar atrás do balão da fala. */
  const cabeca = (): number => THREE.MathUtils.clamp(topoTela(), 0.2, 0.5);
  const ar: Kit['ar'] = (nx, ny) => plano(nx, ny > 0.1 && ny < 0.45 ? ny + THREE.MathUtils.clamp(cabeca() - 0.3, 0, 0.08) : ny, lugar === 'vila' || lugar === 'shopping' ? capi.raiz.position.z - 0.4 : -1.5);
  const perto: Kit['perto'] = (nx, ny) => plano(nx, ny, capi.raiz.position.z + 0.8);
  const volta: Kit['volta'] = (i, n) => {
    const alto = noAlto(), a = n < 2 ? 0 : (i / (n - 1) - 0.5) * 2.7, meio = THREE.MathUtils.clamp((capi.topo.getWorldPosition(v3()).project(cam).x + 1) / 2, 0.36, 0.64);
    const y = CASA.has(lugar) ? 0.52 : lugar === 'vila' ? 0.44 : alto ? Math.max(cabeca() - 0.045, 272 / m.medida.a) : Math.max(0.24, cabeca() - 0.045);
    return plano(meio + Math.sin(a) * 0.29, y + (1 - Math.cos(a)) * 0.13, capi.raiz.position.z + (alto ? 0.8 : 0.3)).p;
  };
  /** Até onde dá para andar na frente dela, sem bater no que já está ali. */
  const faixa: Kit['faixa'] = () => {
    if (lugar === 'vila') return null;
    const chave = `${lugar}|${m.medida.l}x${m.medida.a}|${Math.round($('#bandeja').getBoundingClientRect().top / 8)}`, ja = faixas.get(chave); if (ja !== undefined) return ja;
    const b = $('#bandeja').getBoundingClientRect(), topo = b.height > 20 ? b.top : m.medida.a * 0.74, dela = capi.raiz.position.z + 0.66; let f: Faixa | null = null;
    const r = doDedo(0.5, (topo - 14) / m.medida.a).clone(), z0 = r.direction.y < -0.02 ? r.at(-r.origin.y / r.direction.y, v3()).z : -99, naTela = ((1 - v3(0, 0, dela).project(cam).y) / 2) * m.medida.a;
    // onde o chão da frente fica atrás dos botões, vale passar rente a ela
    if (z0 > dela || naTela < topo + 26) {
      const g = grupo(), longe = Math.min(dela + 2.4, Math.max(z0, dela)), alvos = g.children.filter((x) => !pecas.includes(x) && !x.name.startsWith('solto_')); g.updateWorldMatrix(true, true);
      for (const z of [longe, (longe + dela) / 2, dela]) {
        const u = larguraEm(v3(0, 0, z)), ate = (d: number): [number, boolean] => { let q = 99; for (const y of [0.09, 0.3]) { raio.set(v3(0, y, z), v3(d, 0, 0)); raio.near = 0; raio.far = u * 0.5 + 0.6; const h = raio.intersectObjects(alvos, true)[0]; if (h) q = Math.min(q, h.distance); } raio.far = Infinity; return q > u * 0.5 + 0.55 ? [u * 0.5 + 0.45, true] : [Math.min(u * 0.5 - 0.1, q - 0.3), false]; };
        const [e0, f0] = ate(-1), [d0, f1] = ate(1), n = { z, a: -e0, b: d0, fora: [f0, f1] as [boolean, boolean], u: u * deitado() };
        if (e0 + d0 > u * 0.45 && (!f || e0 + d0 > f.b - f.a + 0.3)) f = n; if (f && f.b - f.a > u * 0.8) break;
      }
    }
    if (f) faixas.set(chave, f); return f;
  };
  const altura: Kit['altura'] = (x, z, teto = 6) => { const g = grupo(), p = g.localToWorld(v3(x, teto, z)); g.updateWorldMatrix(true, true); raio.set(p, v3(0, -1, 0)); raio.near = 0; raio.far = teto + 0.1; const h = raio.intersectObjects(g.children.filter((o) => !pecas.includes(o)), true)[0]; raio.far = Infinity; return h ? teto - h.distance : 0; };
  /** Tem alguma coisa em pé nesse pedaço de chão? */
  const temCoisa = (q: THREE.Vector3, r: number): boolean => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([x, z]) => altura(q.x + x, q.z + z, 2.5) > 0.09);
  const canto: Kit['canto'] = (a, r = 0.24) => {
    const g = grupo().position, f = faixa(), w = (f?.u ?? 0) * (lugar === 'quintal' ? 0.15 : 0.24), naTela = ((1 - v3(a.q.x + g.x, 0, a.q.z + g.z).project(cam).y) / 2) * m.medida.a;
    // tocou no chão, à vista: nasce bem ali, ou no pedacinho livre mais perto
    if (a.solo && (lugar === 'vila' || naTela < topoBotoes() + 14)) {
      const dela = v3(capi.raiz.position.x - g.x, 0, capi.raiz.position.z - g.z);
      for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.35], [0, -0.35], [0.8, 0.1], [-0.8, 0.1]]) { const q = v3(a.q.x + dx, 0, a.q.z + dz); if (chao.aperto(null, q.x, q.z, r) < 0.01 && !temCoisa(q, r) && q.distanceTo(dela) > 0.7) return q; }
    }
    return f ? v3(THREE.MathUtils.clamp(a.solo ? THREE.MathUtils.clamp(a.q.x, -w, w) : a.lado * w, f.a + 0.25, f.b - 0.25), 0, f.z) : null;
  };
  const acha: Kit['acha'] = (b) => {
    const g = grupo(), folga = b.clone().expandByScalar(0.14); let melhor: THREE.Object3D | null = null, maior = 0; g.updateWorldMatrix(true, true); const mi = g.matrixWorld.clone().invert();
    for (const o of g.children) { if (!o.visible || pecas.includes(o) || o.name === 'gente' || o.name.startsWith('solto_')) continue; caixa.setFromObject(o).applyMatrix4(mi); if (caixa.isEmpty() || !folga.containsBox(caixa)) continue; const t = caixa.getSize(aqui), v = t.x * t.y * t.z; if (v > maior) { maior = v; melhor = o; } }
    return melhor;
  };
  const onde: Kit['onde'] = (o, alto = 0) => o.getWorldPosition(v3()).add(v3(0, alto, 0));
  const mundo = (p: THREE.Vector3): THREE.Vector3 => (lugar === 'vila' ? grupo().localToWorld(p.clone()) : p.clone());
  const brilha: Kit['brilha'] = (p, n = 8, abre = 1.2) => { for (let i = 0; i < festanca(n); i++) m.solta('brilho', mundo(p).add(v3(sorte(0.26), sorte(0.26), 0.08)), 0.035 + Math.random() * 0.035, v3(sorte(abre), 0.4 + Math.random() * 0.7 * abre, 0.25), 1, 1.2); };
  const ama: Kit['ama'] = (p, n = 2) => { for (let i = 0; i < n; i++) m.solta('coracao', mundo(p).add(v3(sorte(0.2), 0, 0.08)), 0.045, v3(sorte(0.5), 0.65 + Math.random() * 0.3, 0.2), 1.2); };
  const respinga: Kit['respinga'] = (p, n = 8, forca = 1) => { for (let i = 0; i < festanca(n); i++) { const a = Math.random() * 6.28; m.solta('agua', mundo(p), 0.03 + Math.random() * 0.03, v3(Math.sin(a) * 0.7 * forca, (0.7 + Math.random() * 0.9) * forca, Math.cos(a) * 0.4 * forca), 0.9, 3.2); } };
  /** Quem já está de saída ou no meio de outra coisa não fala nem dança. */
  const livre = (): boolean => m.calma() && !capi.ocupada;
  const diz: Kit['diz'] = (id) => { if (!livre() || relogio - falou < 3) return; falou = relogio; void m.fala(id, 'capi'); };
  const kit: Kit = {
    m, som, capi, lugar: () => lugar as Lugar, grupo, perto, volta, noAlto, idade: () => e.idade, leva, poe, tira, nasce, murcha, pula, anda, voa, faixa, ar, altura, canto, acha, brilha, ama, respinga, diz, onde,
    empresta: (o) => { o.userData.emprestado = true; return o; }, ocupa: (o, r) => { corpos.push({ o, r }); },
    quente: (o, f) => { quentes = [...quentes.filter((x) => x.o !== o), { o, f }]; }, frio: (o) => { quentes = quentes.filter((x) => x.o !== o); },
    numero: (n) => { if (n > 0 && n < 11 && m.calma()) { falou = relogio; void m.fala(`num${n}`, 'capi', true); } },
    notas: (l, cada = 0.16) => { l.forEach((f, i) => void leva(i * cada + 0.01).then(() => som.sino(f))); },
    ganhou: () => { m.premio(2, paga(e, 'vivo'), 'vivo'); m.alegra(2); m.salva(); },
    guarda, so: (p) => { const v = vez; return new Promise((ok, nao) => { p.then((x) => { if (v === vez) ok(x); }, (x) => { if (v === vez) nao(x); }); }); },
    ela: (f) => { if (!livre()) return; if (f === 'pula') capi.pular(); else if (f === 'acena') capi.acenar(); else if (m.leve() && f === 'gira') capi.pular(); else capi.agir(f); },
    pergunta, verso: (t, o, seg) => { cartao.innerHTML = `${t}<small>${o}</small>`; cartao.classList.add('on'); $('#fala').classList.remove('on'); void leva(seg).then(() => cartao.classList.remove('on')); },
  };
  /** A pergunta relâmpago: três respostas grandes. Errou, conta junto; cansou, some sem cobrar. */
  async function pergunta(id: string, ops: { t: string; nome: string }[], certa: number, ajuda: () => Promise<void>, alto = false): Promise<void> {
    if (painel.classList.contains('on') || !m.calma()) { await leva(2); return; }
    let toque = -1; const pede = (FALAS.capi as Record<string, string>)[id] ?? '';
    painel.innerHTML = `<p>${pede}</p>${ops.map((o, i) => `<button data-i="${i}" aria-label="${o.nome}">${o.t}</button>`).join('')}`;
    const pe = topoBotoes(); alto ||= noAlto();
    painel.classList.toggle('alto', alto); painel.style.bottom = alto ? '' : `${Math.max(120, m.medida.a - pe + 8)}px`; painel.classList.add('on'); $('#fala').classList.remove('on');
    painel.querySelectorAll('button').forEach((x) => { x.onclick = () => { toque = Number(x.dataset.i); }; });
    falou = relogio; void m.fala(id, 'capi', true);
    let errou = 0, t = 0;
    while (toque !== certa && t < (errou ? 9 : 15) && m.calma()) {
      if (toque >= 0) { errou++; const x = painel.querySelector<HTMLElement>(`[data-i="${toque}"]`)!; x.classList.add('nao'); som.fx('mole1', 0.35, 0.9); toque = -1; if (errou === 1) { void m.fala('vd_quase', 'capi', true); await leva(1.3); await ajuda(); painel.querySelector(`[data-i="${certa}"]`)?.classList.add('dica'); t = 0; } }
      t += 0.1; await leva(0.1);
    }
    if (toque === certa) {
      painel.querySelector(`[data-i="${certa}"]`)!.classList.add('sim'); som.brilho(); if (!errou) { kit.ganhou(); m.coracoes(3); } falou = relogio; void m.fala('certo1', 'capi', true); if (livre()) capi.agir('comemora'); await leva(1.1);
    }
    painel.classList.remove('on');
  }

  const faz = cenas(kit);

  /* ---------- descobertas ---------- */
  const tem = (f: string): boolean => !!e.vivo[lugar]?.includes(f);
  function achou(f: string, p: THREE.Vector3): void {
    if (!lugar || tem(f)) return;
    const l = (e.vivo[lugar] ??= []); l.push(f); const n = l.length, de = quantas(lugar);
    m.premio(2, 2); som.brilho(); selo.innerHTML = `<img src="./surpresas/album.webp" alt=""><b>${n}</b> de ${de}`; selo.classList.remove('on'); void selo.offsetWidth; selo.classList.add('on');
    if (n === de) void (async () => { await leva(1.6); for (let i = 0; i < 40 && cheias; i++) await leva(0.5); })().then(() => { m.premio(...CHEIO, 'vivo'); som.festa(); m.surpresa(mundo(p).setY(1.9), 'vv_ok', `Descobriu tudo ${NOME[lugar as Lugar]}!`); m.coracoes(6); falou = -9; diz('vv_tudo'); if (LUGARES_VIVOS.every((x) => (e.vivo[x]?.length ?? 0) >= quantas(x))) m.premio(...TUDO, 'vivo'); m.salva(); });
    m.salva();
  }
  /** O dedo acertou o quê? Primeiro as coisas, da mais perto para a mais longe; depois a parede e o chão. */
  function acerta(r0: THREE.Ray): Aqui | null {
    const r = r0.clone().applyMatrix4(grupo().matrixWorld.clone().invert()); let melhor: Aqui | null = null, perto = 1e9; const v = v3();
    const lado = v.copy(r0.origin).addScaledVector(r0.direction, 5).project(cam).x < 0 ? -1 : 1;
    for (const p of pontos) if (typeof p.c !== 'string') for (const c of p.c) { caixa.min.set(c[0], c[1], c[2]); caixa.max.set(c[3], c[4], c[5]); if (!r.intersectBox(caixa, v)) continue; const d = v.distanceTo(r.origin) + (p.fundo ? 1000 : 0); if (d < perto) { perto = d; melhor = { p, q: v.clone(), b: p.fundo && p.id !== 'cerca' ? null : caixa.clone(), solo: p.id === 'chao' || p.id === 'tapete', lado }; } }
    if (melhor && perto < 1000) return melhor;
    const t = r.direction.y < -0.02 ? -r.origin.y / r.direction.y : 1e9, chaoP = pontos.find((p) => p.c === 'chao'), ceu = pontos.find((p) => p.c === 'ceu');
    if (melhor && perto - 1000 < t + 0.05) return melhor;
    if (chaoP && (lugar === 'vila' ? r.at(Math.min(t, 99), v).z > -1 : t < 15)) return { p: chaoP, q: r.at(t, v3()), b: null, solo: true, lado };
    return melhor ?? (ceu ? { p: ceu, q: r.at(6, v3()), b: null, solo: false, lado } : null);
  }
  /** Já tem festa demais: a coisa só dá uma piscadinha. */
  const pisca = (a: Aqui): void => { som.fx('pop1', 0.25, 1.2); brilha(a.q, 3, 0.6); };
  function comeca(a: Aqui, nome?: string): void {
    const f0 = nome ?? (() => { const novas = a.p.f.filter((x) => !tem(x)); return saco(`vv_${lugar}_${a.p.id}`, novas.length ? novas : a.p.f); })();
    if (ocupados.has(a.p.id) && !(f0 === 'musica' && !nome)) { pisca(a); return; }
    if (cheias >= 2) { pisca(a); return; }
    const id = a.p.id; ocupados.add(id); cheias++; dica = 9;
    brilha(a.q, 4, 0.8); if (a.b && !a.p.fundo) { const o = acha(a.b); if (o && !(o as THREE.Mesh).isMesh && !['desliza', 'carrinho', 'dancaUrso'].includes(f0)) balanca(o); }
    void leva(0.5).then(() => achou(f0, a.q));
    void faz[f0](a).catch(() => 0).then(() => { ocupados.delete(id); cheias = Math.max(0, cheias - 1); });
  }
  /** A coisa tocada dá uma balançadinha e volta para o lugar certinho. */
  const balanca = (o: THREE.Object3D): void => { if (o.userData.vvb) return; o.userData.vvb = true; const z = o.rotation.z, s = o.scale.clone(); const volta = (): void => { o.rotation.z = z; o.scale.copy(s); o.userData.vvb = false; }; desfaz.add(volta); void leva(0.6, (k, t) => { const q = 1 - k; o.rotation.z = z + Math.sin(t * 22) * 0.03 * q; o.scale.set(s.x * (1 + Math.sin(t * 18) * 0.02 * q), s.y * (1 - Math.sin(t * 18) * 0.025 * q), s.z); }).then(() => { volta(); desfaz.delete(volta); }); };
  const desfaz = new Set<() => void>();
  function guarda(o: THREE.Object3D): () => void { const p = o.position.clone(), r = o.rotation.clone(), s = o.scale.clone(), volta = (): void => { o.position.copy(p); o.rotation.copy(r); o.scale.copy(s); desfaz.delete(volta); }; desfaz.add(volta); return volta; }
  function limpa(): void { vez++; for (const f of desfaz) f(); desfaz.clear(); levas = []; for (const o of pecas.slice()) tira(o); quentes = []; corpos = []; ocupados.clear(); cheias = 0; painel.classList.remove('on'); cartao.classList.remove('on'); }
  addEventListener('pointerdown', () => { quieto = 0; });

  return {
    /** Tem alguma cena acontecendo. */ ocupado: (): boolean => cheias > 0,
    /** Chegou num lugar: ouve os toques de lá. */
    chega(l: Lugar): void { limpa(); lugar = l; pontos = PONTOS[l] ?? []; quieto = 0; dica = 8; },
    /** Tocou: primeiro no que está em cena, depois no cenário. Devolve se aconteceu alguma coisa. */
    toca(r: THREE.Ray, so = false): boolean {
      if (!lugar || !m.livre()) return false;
      const q = quentes.find((x) => x.o.visible && caixa.setFromObject(x.o).expandByScalar(0.1) && r.intersectBox(caixa, aqui)); if (q) { q.f(); return true; }
      if (so || !m.calma()) return false;
      const a = acerta(r); if (!a) return false;
      comeca(a); return true;
    },
    /** Coisa que ainda tem o que descobrir vem antes das outras graças do lugar. */
    quer(r: THREE.Ray, fundo = ''): boolean {
      if (!lugar || !m.livre() || !m.calma()) return false;
      const a = acerta(r); if (!a || (a.p.id !== fundo && (a.p.fundo || typeof a.p.c === 'string')) || a.p.f.every(tem)) return false;
      comeca(a); return true;
    },
    passo(dt: number): void {
      if (!lugar) return; relogio += dt; quieto = m.calma() ? quieto + dt : 0;
      for (const l of levas.slice()) { l.t = Math.min(l.seg, l.t + dt); l.f(l.t / l.seg, l.t); if (l.t >= l.seg) { levas = levas.filter((x) => x !== l); l.ok(); } }
      for (const { o, r } of corpos) chao.aqui(o, o.position.x, o.position.z, r);
      // abriu uma janela ou começou uma história: a pergunta sai da frente
      if (painel.classList.contains('on') && !m.livre()) painel.classList.remove('on');
      if (cheias || quieto < 4 || (dica -= dt) > 0) return;
      dica = 7 + Math.random() * 5; const falta = pontos.filter((p) => typeof p.c !== 'string' && !p.fundo && p.f.some((f) => !tem(f))); if (!falta.length) return;
      const c = falta[Math.floor(Math.random() * falta.length)].c as number[][], b = c[Math.floor(Math.random() * c.length)]; brilha(v3(THREE.MathUtils.clamp((b[0] + b[3]) / 2, -2, 2), (b[1] + b[4]) / 2 + 0.2, b[5] + 0.1), 4, 0.5);
    },
    limpa,
    /** Para os testes: faz uma cena agora, como se tocasse em (x, y) da tela. */
    faz: (nome: string, id: string, x = 0.5, y = 0.5): boolean => { const p = pontos.find((q) => q.id === id); if (!p) return false; const r = doDedo(x, y).clone(), a = acerta(r); comeca(a && a.p === p ? a : { p, q: typeof p.c === 'string' ? (p.c === 'chao' ? r.at(Math.min(30, Math.abs(r.origin.y / r.direction.y)), v3()).setY(0) : r.at(6, v3())) : v3((p.c[0][0] + p.c[0][3]) / 2, (p.c[0][1] + p.c[0][4]) / 2, p.c[0][5]), b: typeof p.c === 'string' || (p.fundo && p.id !== 'cerca') ? null : new THREE.Box3(v3(...(p.c[0].slice(0, 3) as [number, number, number])), v3(...(p.c[0].slice(3) as [number, number, number]))), solo: p.id === 'chao' || p.id === 'tapete', lado: x < 0.5 ? -1 : 1 }, nome); return true; },
    /** Onde está, agora, a coisa do cenário deste ponto. */ coisa: (id: string): string => { const c = pontos.find((q) => q.id === id)?.c; if (!c || typeof c === 'string') return ''; const o = acha(new THREE.Box3(v3(...(c[0].slice(0, 3) as [number, number, number])), v3(...(c[0].slice(3) as [number, number, number])))); return o ? [...o.position.toArray(), o.rotation.x, o.rotation.y, o.rotation.z, ...o.scale.toArray()].map((x) => (x as number).toFixed(3)).join() : ''; },
    estado: () => ({ cheias, pecas: pecas.length, levas: levas.length, quentes: quentes.map((q) => q.o), ocupados: [...ocupados], faixa: faixa(), pontos, cenas: Object.keys(faz) }),
    acerta: (x: number, y: number) => { const a = acerta(doDedo(x, y).clone()); return a && { id: a.p.id, q: a.q.toArray(), canto: canto(a)?.toArray(), aperto: chao.aperto(null, a.q.x, a.q.z, 0.24), alto: altura(a.q.x, a.q.z, 2.5) }; },
  };
}
