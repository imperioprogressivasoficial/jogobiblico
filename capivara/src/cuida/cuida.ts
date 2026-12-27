/** A casa que suja com o uso: a criança toca em cada coisinha para limpar ou guardar. Cheia, chega a visita: o ratinho na cozinha, as bactérias no banheiro. */
import * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import type { Lugar } from '../cenarios';
import { paga } from '../dinheiro';
import { nivel } from '../dados';
import { faixaDe } from '../esperto';
import { solta3D } from '../festas/obra';
import { I } from '../icones';
import { viu } from '../jornada';
import { nasce, some } from '../surge';
import { v3 } from '../palco';
import { COMODOS, NIVEL_CUIDA, cheio, limpa, mais, suja, type Comodo } from './dados';
import { LUGAR, esponja, germe, mexeRato, rato, type Canto, type Germe, type Rato } from './pecas';
import { JogoRato } from './rato';
import { JogoGermes } from './germes';
import './cuida.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & { grupo(l: Lugar): THREE.Object3D; /** Ninguém falando nem brincando: ela pode comentar. */ calma(): boolean };
interface Peca { k: number; o: THREE.Object3D; c: Canto; toques: number; tam: number; indo: boolean; caixa: THREE.Box3 }
const DO = [523, 587, 659, 698, 784, 880, 988, 1047], FALA: Record<Comodo, string> = { cozinha: 'cu_cozinha', banho: 'cu_banho', quarto: 'cu_quarto' }, macio = (k: number) => k * k * (3 - 2 * k);
const VISITA = { cozinha: { foto: 'cu_rato', texto: 'Ajudar o ratinho', fala: 'cu_visita' }, banho: { foto: 'cu_germe', texto: 'Lavar as bactérias', fala: 'cu_bichos' } } as const;

export function casaCuidada(m: Mesa) {
  const { e, som, capi } = m;
  let lugar: Lugar = 'cozinha', pecas: Peca[] = [], levas: { t: number; seg: number; f: (k: number) => void; ok: () => void }[] = [], t = 0, n = 0, espera = 0;
  let hospede: { r?: Rato; g?: Germe[]; o: THREE.Object3D; k: number } | null = null, jogo: JogoRato | JogoGermes | null = null;
  const pano = esponja(); pano.visible = false;
  const botao = document.createElement('button'); botao.id = 'b-cuida'; botao.hidden = true; document.querySelector('#ui')!.append(botao);
  document.querySelector('#ui')!.insertAdjacentHTML('beforeend', `<button class="redondo" id="b-limpar" hidden aria-label="Limpar e arrumar"><img alt=""><i></i></button><div id="limpa" hidden><img alt=""><span class="nc-barra"><i></i></span><button class="redondo sai-limpa" aria-label="Voltar">${I.fechar}</button></div>`);
  const chama = document.querySelector<HTMLButtonElement>('#b-limpar')!, topo = document.querySelector<HTMLElement>('#limpa')!;
  let limpando = false, total = 1, pisca = 0;
  chama.onclick = () => { if (m.livre()) { som.toque(); entra(); } };
  topo.querySelector<HTMLElement>('button')!.onclick = () => { som.toque(); sai(); };
  const leva = (seg: number, f: (k: number) => void): Promise<void> => new Promise((ok) => levas.push({ t: 0, seg, f, ok }));
  const eh = (l: Lugar): l is Comodo => (COMODOS as string[]).includes(l);
  const abre = () => nivel(e.xp) >= NIVEL_CUIDA;

  function poe(c: Comodo, k: number, novo: boolean): void {
    const q = LUGAR[c][k], o = q.faz(), g = new THREE.Group(); g.add(o); g.position.set(q.x, q.y, q.z); g.rotation.set(q.rx ?? 0, q.giro ?? 0, 0); g.scale.setScalar(q.tam ?? 1);
    m.grupo(c).add(g); g.updateWorldMatrix(true, true);
    pecas.push({ k, o: g, c: q, toques: 0, tam: q.tam ?? 1, indo: false, caixa: new THREE.Box3().setFromObject(g).expandByScalar(0.07) });
    if (novo) nasce(g, 0.3);
  }
  /** O botão da esponja: aparece quando tem alguma coisa para limpar ou guardar aqui. */
  function marca(): void {
    chama.hidden = !pecas.length || !eh(lugar) || limpando; const i = chama.querySelector('i')!; i.textContent = String(pecas.length); chama.classList.toggle('muito', pecas.length >= 3);
    const f = m.fotos.cu_limpo; if (f) for (const q of [chama, topo]) { const x = q.querySelector('img')!; if (!x.src) x.src = f; }
  }
  /** Hora de arrumar: os botões saem da frente e a câmera sobe um pouco para mostrar o cômodo todo. */
  function entra(): void {
    if (limpando || !pecas.length || !eh(lugar)) return;
    limpando = true; total = pecas.length; n = 0; espera = 0; document.body.classList.add('limpando'); topo.hidden = false; barra(); marca(); m.ocupa(true); m.volta(0.8); void m.fala(FALA[lugar], 'capi');
  }
  function sai(): void { if (!limpando) return; limpando = false; document.body.classList.remove('limpando'); topo.hidden = true; m.ocupa(false); m.volta(0.8); marca(); }
  const barra = () => { topo.querySelector<HTMLElement>('i')!.style.width = `${(1 - pecas.length / total) * 100}%`; };
  function enquadra(seg = 0): void {
    const a = m.medida.l / m.medida.a, d = Math.max(4.7, 2.95 / a) / 2 / Math.tan(THREE.MathUtils.degToRad(m.cam.fov / 2)), i = 0.3, olha = v3(0, 0.92, 0.3);
    m.olhaDe(v3(0, olha.y + Math.sin(i) * d, olha.z + Math.cos(i) * d), olha, seg); m.cam.updateProjectionMatrix();
  }
  function limpaTudo(): void { if (limpando) { limpando = false; document.body.classList.remove('limpando'); topo.hidden = true; m.ocupa(false); } for (const p of pecas) solta3D(p.o); pecas = []; for (const l of levas.splice(0)) l.ok(); pano.removeFromParent(); pano.visible = false; if (hospede) { solta3D(hospede.o); hospede = null; } botao.hidden = true; }

  /** Mudou de cômodo: mostra o que ficou por limpar. */
  function chega(l: Lugar): void {
    limpaTudo(); lugar = l; n = 0; espera = 2.2; marca();
    if (!eh(l) || !abre()) return;
    for (const k of e.cuida.sujo[l]) poe(l, k, false);
    recebe(); marca();
  }
  /** Aconteceu alguma coisa (comeu, tomou banho, brincou...): suja um pouquinho. */
  function fez(id: string): void {
    const q = suja(id); if (!q || !abre()) return;
    const [c, quanto] = q, novos = mais(e.cuida, c, quanto);
    if (!novos.length) return;
    if (lugar === c) { for (const k of novos) poe(c, k, true); espera = Math.max(espera, 3); recebe(); marca(); }
  }

  /* ---------- a visita ---------- */
  function recebe(): void {
    if (hospede || !eh(lugar) || lugar === 'quarto' || !cheio(e.cuida, lugar)) return;
    const g = new THREE.Group(), v = VISITA[lugar];
    if (lugar === 'cozinha') { const r = rato(); r.g.scale.setScalar(0.72); g.add(r.g); g.position.set(-0.84, 0.02, 1.0); g.rotation.y = 0.5; hospede = { r, o: g, k: 0 }; }
    else {
      const l = [0, 1, 2, 3].map((i) => { const x = germe(i === 3, i); x.g.position.set([-0.98, 1.0, 0.5, -0.5][i], [1.18, 1.2, 1.12, 1.1][i], [0.62, 0.55, 1.05, 1.08][i]); x.g.scale.setScalar(0.72); g.add(x.g); return x; });
      hospede = { g: l, o: g, k: 0 };
    }
    m.grupo(lugar).add(g); nasce(g, 0.4);
    botao.innerHTML = `<img src="${m.fotos[v.foto] ?? ''}" alt=""><span>${v.texto}</span>`; botao.setAttribute('aria-label', v.texto);
    botao.onclick = () => { if (m.livre()) comeca(); };
  }
  function comeca(): void {
    const qual = lugar === 'cozinha' ? 'rato' : 'germes'; if (jogo) return;
    sai();
    let erros = -1; som.toque();
    m.palquinho(['capi'], async (p) => {
      const foto = m.fotos[qual === 'rato' ? 'cu_rato' : 'cu_germe'] ?? '';
      jogo = qual === 'rato' ? new JogoRato(p, faixaDe(e), foto) : new JogoGermes(p, faixaDe(e), foto);
      try { erros = await jogo.faz(); } finally { jogo = null; }
    }, () => { if (erros >= 0) venceu(qual, erros); });
  }
  function venceu(qual: 'rato' | 'germes', erros: number): void {
    const c: Comodo = qual === 'rato' ? 'cozinha' : 'banho', estrelas = erros <= 1 ? 3 : erros <= 4 ? 2 : 1;
    e.cuida.sujo[c] = []; e.cuida[qual]++; e.cuida.brilhou++; viu(e, `arrumou_${c}`); viu(e, `cuida_${qual}`);
    const moedas = paga(e, `faxina_${qual}`, 6 + estrelas * 2);
    m.premio(4 + estrelas * 2, moedas, `faxina_${qual}`); m.alegra(8); m.salva(); som.brilho();
    const j = document.querySelector<HTMLElement>('#janela')!, foto = m.fotos[qual === 'rato' ? 'cu_rato' : 'cu_germe'] ?? '';
    j.className = 'on brincar cu-fim';
    j.innerHTML = `<div class="cartao"><h2>${qual === 'rato' ? 'Cozinha limpinha!' : 'Tudo limpinho!'}</h2><img class="cu-foto" src="${foto}" alt=""><div class="cu-estrelas">${[1, 2, 3].map((i) => `<img src="${m.arte('m_estrela')}" class="${i <= estrelas ? '' : 'falta'}" alt="">`).join('')}</div>${moedas ? `<p class="cu-ganhou">+${moedas}${I.moeda}</p>` : ''}<p>${qual === 'rato' ? 'Comida guardada e chão limpo: o ratinho fica na toca dele.' : 'Água, sabão e 20 segundos: as bactérias vão embora.'}</p><button class="acao verde" id="cu-ok">${I.certo}<span>Pronto</span></button></div>`;
    j.querySelector<HTMLElement>('#cu-ok')!.onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); }); };
  }

  /* ---------- o toque ---------- */
  const aqui = v3();
  /** Tocou numa coisinha suja? `nela`: o dedo está em cima dela, então só vale o que está na frente. */
  function toca(raio: THREE.Ray, nela: boolean): boolean {
    if (!eh(lugar)) return false;
    if (limpando) nela = false;
    if (hospede && !limpando && !botao.hidden && (!nela || lugar === 'cozinha') && raio.intersectBox(new THREE.Box3().setFromObject(hospede.o), aqui)) { comeca(); return true; }
    const q = pecas.filter((p) => !p.indo && (!nela || p.c.z > 0.9)).map((p) => ({ p, d: raio.intersectBox(p.caixa, aqui) ? aqui.distanceTo(raio.origin) : Infinity })).filter((x) => x.d < Infinity).sort((a, b) => a.d - b.d)[0]?.p;
    if (!q) return limpando;
    if (!limpando) { som.toque(); entra(); } // tocou na sujeira: já abre a hora de arrumar e limpa a que tocou
    if (q.c.jeito === 'esfrega') void esfrega(q); else void guarda(q);
    return true;
  }
  /** Três esfregadas e a mancha some. */
  async function esfrega(q: Peca): Promise<void> {
    q.indo = true; q.toques++;
    const alvo = q.o.position, parede = !!q.c.rx, s0 = q.o.scale.x, s1 = q.toques >= 3 ? 0.01 : q.tam * (1 - q.toques * 0.27);
    m.grupo(lugar).add(pano); pano.visible = true; pano.rotation.set(parede ? Math.PI / 2 : 0, 0.3, 0); som.fx('esponja', 0.32, 0.95 + q.toques * 0.12);
    await leva(0.42, (k) => {
      const v = Math.sin(k * Math.PI * 4) * 0.2; pano.scale.setScalar(Math.min(1, k * 7, (1 - k) * 7) * 0.95 + 0.001);
      pano.position.set(alvo.x + v, alvo.y + (parede ? Math.cos(k * 9) * 0.06 : 0.05), alvo.z + (parede ? 0.08 : Math.cos(k * 9) * 0.06)); q.o.scale.setScalar(s0 + (s1 - s0) * macio(k));
      if (Math.random() < 0.3) m.solta('agua', alvo.clone().add(v3(v, 0.08, 0.06)), 0.022, v3((Math.random() - 0.5) * 0.9, 0.8, 0.3), 0.5, 3);
    });
    pano.visible = false; q.indo = false;
    if (q.toques >= 3) limpou(q); else brilha(alvo, 2);
  }
  /** Voa num arco para o lugar dela. */
  async function guarda(q: Peca): Promise<void> {
    q.indo = true;
    const de = q.o.position.clone(), para = v3(...q.c.para!), g0 = q.o.rotation.y; som.fx('vupt', 0.22, 1.25);
    await leva(0.62, (k) => { const s = macio(k); q.o.position.lerpVectors(de, para, s); q.o.position.y += Math.sin(k * Math.PI) * 0.9; q.o.rotation.y = g0 + s * Math.PI * 2; q.o.scale.setScalar(q.tam * (1 - Math.max(0, k - 0.6) * 1.6)); });
    som.fx('pouso', 0.25, 1.15); limpou(q);
  }
  const brilha = (p: THREE.Vector3, q = 6) => { for (let i = 0; i < q; i++) m.solta('brilho', p.clone().add(v3((Math.random() - 0.5) * 0.4, 0.1 + Math.random() * 0.2, 0.1)), 0.045, v3((Math.random() - 0.5) * 0.7, 0.7, 0.2), 0.8); };
  function limpou(q: Peca): void {
    if (!eh(lugar)) return;
    const c = lugar; brilha(q.o.position); som.sino(DO[Math.min(7, n++)]);
    pecas = pecas.filter((x) => x !== q); solta3D(q.o);
    const tudo = limpa(e.cuida, c, q.k); m.alegra(1); marca(); barra();
    if (hospede) { const h = hospede; hospede = null; botao.hidden = true; some(h.o, 0.3, () => solta3D(h.o)); } // limpou sozinha: a visita vai embora contente
    if (tudo) {
      e.cuida.brilhou++; viu(e, `arrumou_${c}`); n = 0; sai();
      som.brilho(); capi.agir('comemora'); m.coracoes(5); void m.fala('cu_brilhou', 'capi');
      m.premio(3, paga(e, `faxina_${c}`), `faxina_${c}`);
    }
    m.salva();
  }

  function passo(dt: number): void {
    t += dt;
    for (const l of levas.slice()) { l.t = Math.min(l.seg, l.t + dt); l.f(l.t / l.seg); if (l.t >= l.seg) { levas.splice(levas.indexOf(l), 1); l.ok(); } }
    if (!eh(lugar)) return;
    if (limpando && (pisca -= dt) <= 0) { pisca = 0.9; const p = pecas.filter((x) => !x.indo); if (p.length) { const q = p[Math.floor(Math.random() * p.length)]; brilha(q.o.position, 3); } }
    if (hospede) {
      hospede.k += dt;
      if (hospede.r) mexeRato(hospede.r, t, 0, Math.max(0, Math.sin(t * 0.8)));
      hospede.g?.forEach((g, i) => { g.g.position.y += Math.sin(t * 3 + i * 1.7) * dt * 0.22; g.pontas.rotation.z += dt * 0.7; g.corpo.rotation.z = Math.sin(t * 2.2 + i) * 0.13; });
      botao.hidden = limpando || !m.livre();
    }
    // ela comenta uma vez por visita ao cômodo, quando está tudo quieto
    if (espera > 0 && m.calma() && (espera -= dt) <= 0 && pecas.length) {
      const primeira = !e.cuida.brilhou;
      if (limpando) return;
      if (hospede && lugar !== 'quarto') void m.fala(VISITA[lugar].fala, 'capi'); else if (primeira || pecas.length >= 3) void m.fala(FALA[lugar], 'capi');
    }
  }
  return { chega, fez, toca, passo, comeca, entra, sai, enquadra, get ativa() { return limpando; }, get jogo() { return jogo; }, get pecas() { return pecas; }, get visita() { return !!hospede; } };
}
