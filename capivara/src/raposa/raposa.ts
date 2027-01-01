/** A raposa do susto no jogo: o rabinho atrás da moita do quintal, o convite, os sete capítulos e as visitas dela depois que vira amiga. */
import * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import type { Lugar } from '../cenarios';
import { nivel, type Estado } from '../dados';
import { paga } from '../dinheiro';
import type { Papo } from '../educa';
import { diaDe } from '../esperto';
import { I } from '../icones';
import { contrata, v3, type Palco, type Voz } from '../palco';
import { saco } from '../variar';
import { luz, pegadas, susto, toca } from './capitulos1';
import { devolver, festa, vontade } from './capitulos2';
import { Conto, F } from './conto';
import { CAPITULOS, COMECA, amigaDela, daVez, type Capitulo } from './dados';
import { TAM_FAISCA, buscaFaisca, faz, moita, pegada, rabinho, type Faisca, type Pe } from './pecas';
import './raposa.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & {
  grupo(l: Lugar): THREE.Object3D; /** Ela está em casa, sem nada acontecendo. */ calma(): boolean; solto: boolean;
  convite(c: Papo, sim: () => void): void; emCasa(f: () => void): void;
};
const CONTA: Record<string, [bichos: Voz[], conta: (x: Conto) => Promise<void>]> = {
  susto: [['coelho'], susto], pegadas: [['ovelha'], pegadas], luz: [[], luz], toca: [[], toca],
  devolver: [['coelho', 'ovelha', 'leao'], devolver], vontade: [['jumento'], vontade], festa: [['coelho', 'ovelha', 'leao'], festa],
};
const MOEDA = '<img src="./arte/moeda.webp" alt="">', PRESENTE = 5, VISITAS = 6;
const capa = (c: Capitulo): string => `./raposa/${c.id}.webp`;
const vez = (e: Estado): Capitulo | null => daVez(e.raposa, nivel(e.xp));

/** O convite no alto de "Ganhar moedas". */
export function conviteRaposa(e: Estado): string {
  const c = vez(e); return c ? `<button class="gr-convite rp-convite" data-raposa><img src="./raposa/bu.webp" alt=""><span><small>A raposa do susto</small><strong>${c.nome}</strong></span><em>${MOEDA}${c.moedas}</em></button>` : '';
}

export function raposaDoSusto(m: Mesa) {
  const { e, som } = m, j = document.querySelector<HTMLElement>('#janela')!;
  let agora: Capitulo | null = null, conto: Conto | null = null, calma = 0, lugar: Lugar = 'cozinha', t = 0;
  let canto: { g: THREE.Group; m: THREE.Group; rabo: THREE.Group; onde: Lugar } | null = null, fora: { f: Faisca; t: number; volta: number } | null = null;
  j.addEventListener('click', (ev) => { if (!(ev.target as HTMLElement).closest('[data-raposa]')) return; som.toque(); painel(); });

  /* ---------- os capítulos ---------- */
  function painel(): void {
    const s = e.raposa, c = vez(e), acabou = amigaDela(s); j.className = 'on';
    j.innerHTML = `<div class="cartao rp-painel"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>A raposa do susto</h2>
      ${c ? `<button class="rp-agora" data-cap="${s.cap}"><img src="${capa(c)}" alt=""><strong>${c.nome}</strong><em>${MOEDA}${c.moedas}</em></button>` : `<div class="rp-agora parada"><img src="./raposa/${acabou ? 'amiga' : 'bu'}.webp" alt=""><strong>${acabou ? 'A Faísca é nossa amiga!' : `Começa no nível ${COMECA}`}</strong></div>`}
      <div class="rp-capas">${CAPITULOS.map((x, i) => (i < s.cap ? `<button data-cap="${i}"><img src="${capa(x)}" alt="" loading="lazy"><strong>${x.nome}</strong></button>` : `<button class="falta" disabled aria-label="Ainda não abriu"><b>${i + 1}</b></button>`)).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-cap]').forEach((b) => { b.onclick = () => { som.toque(); m.fechaJanela(); comeca(+b.dataset.cap!); }; });
  }
  function comeca(i: number): void {
    const c = CAPITULOS[i]; if (agora || !c || i > e.raposa.cap || (i === e.raposa.cap && !vez(e))) return;
    m.emCasa(() => { void conta(c, i).catch(() => { agora = null; m.aviso('A internet falhou. Tente de novo!'); }); });
  }
  async function conta(c: Capitulo, i: number): Promise<void> {
    agora = c; const f = await buscaFaisca(); recolhe(); f.c.raiz.visible = true; contrata(F, f.c);
    const [bichos, faz] = CONTA[c.id]; let ok = false; e.raposa.viu = diaDe(); m.salva();
    m.palquinho(['capi', ...bichos, F], async (p: Palco) => { const x = conto = new Conto(p, f); try { await faz(x); ok = true; } finally { x.fecha(); conto = null; if (!ok) agora = null; } }, () => { if (ok) fim(c, i); });
  }
  function fim(c: Capitulo, i: number): void {
    const s = e.raposa, nova = i === s.cap; let q = 0;
    if (nova) { s.cap++; q = paga(e, 'raposa', c.moedas, c.moedas); if (amigaDela(s)) { s.veio = diaDe(); m.umaVez('raposa'); } }
    const segue = nova && !amigaDela(s);
    m.alegra(nova ? 25 : 8); m.premio(nova ? 14 + i * 3 : 2, q, 'raposa'); m.salva(); m.pinta(); som.brilho();
    j.className = 'on';
    j.innerHTML = `<div class="cartao rp-fim"><h2>${i === CAPITULOS.length - 1 ? 'Faísca, nossa amiga!' : c.nome}</h2><img class="rp-foto" src="${i === CAPITULOS.length - 1 ? './raposa/amiga.webp' : capa(c)}" alt=""><strong>${c.licao}</strong><blockquote>${c.verso[0]}</blockquote><cite>${c.verso[1]}</cite>
      ${q ? `<div class="rp-ganho">${MOEDA}<b>+${q}</b></div>` : ''}<div class="rp-pe"><button class="acao verde" id="rp-ok"><span>${segue ? 'Continuar a história' : nova ? 'Oba!' : 'Fechar'}</span></button>${segue ? '<button class="texto" id="rp-depois">Depois</button>' : ''}</div></div>`;
    const volta = () => { som.toque(); m.fechaJanela(); agora = null; m.cortina(() => m.sai()); };
    document.querySelector<HTMLElement>('#rp-ok')!.onclick = () => { volta(); if (segue) quandoCalma(() => comeca(s.cap)); };
    const d = document.querySelector<HTMLElement>('#rp-depois'); if (d) d.onclick = volta;
  }

  /** Espera a cortina abrir e ela parar, para o próximo capítulo não atropelar a volta para casa. */
  function quandoCalma(f: () => void, n = 80): void { if (m.calma()) f(); else if (n) setTimeout(() => quandoCalma(f, n - 1), 120); }

  /* ---------- no quintal ---------- */
  /** Tem rabinho na moita: capítulo novo, ou a visita do dia depois que ela vira amiga. */
  const temHoje = (): 'capitulo' | 'visita' | '' => (vez(e) ? 'capitulo' : amigaDela(e.raposa) && e.raposa.veio !== diaDe() ? 'visita' : '');
  const ONDE = v3(0.97, 0, -1.7);
  function canteiro(): void {
    if (canto || lugar !== 'quintal' || !temHoje()) return;
    const g = new THREE.Group(), mo = moita(0.62, 0.42, 9), rabo = rabinho(); rabo.position.set(-0.02, 0.32, -0.08); rabo.scale.setScalar(1.35); g.add(mo, rabo); g.position.copy(ONDE); g.scale.setScalar(0.9); m.grupo('quintal').add(g); canto = { g, m: mo, rabo, onde: 'quintal' };
  }
  function recolhe(): void {
    if (fora) { const { f } = fora; fora = null; f.c.raiz.removeFromParent(); f.c.raiz.visible = true; }
    if (canto) { const { g } = canto; canto = null; g.removeFromParent(); g.traverse((o) => { const q = o as THREE.Mesh; if (q.isMesh) q.geometry.dispose(); }); }
  }
  /** Depois de amiga, ela pula da moita, brinca de assustar e deixa um presentinho. */
  async function visita(): Promise<void> {
    if (fora || !canto) return; const f = await buscaFaisca(); if (!canto || fora || lugar !== 'quintal') return;
    f.veste(true); const r = f.c.raiz; canto.g.add(r); r.position.set(-0.05, -0.9, 0.32); r.rotation.set(0, -0.35, 0); r.scale.setScalar(TAM_FAISCA * 0.92); r.visible = true; f.c.humor = 'feliz'; f.c.careta = ''; fora = { f, t: 0, volta: 0 }; canto.rabo.visible = false;
    e.raposa.veio = diaDe(); e.raposa.n++; som.fx('mato1', 0.5); som.fx('boing', 0.35, 1.1);
    const d = await m.fala(`faisca_${saco('rp_v', Array.from({ length: VISITAS }, (_, i) => `rp_v${i + 1}`))}`, 'povo'); f.c.falar(Math.max(1, d)); m.alegra(6); m.premio(2, paga(e, 'raposavem', PRESENTE, 2), 'raposavem'); m.salva(); m.pinta();
  }
  function toque(): void { const q = temHoje(); if (q === 'capitulo') { som.fx('mato1', 0.5); comeca(e.raposa.cap); } else if (q === 'visita') void visita().catch(() => 0); }

  function passo(dt: number): void {
    t += dt;
    if (canto) {
      const q = Math.sin(t * 0.7) > 0.2 ? 1 : 0.25; canto.rabo.rotation.z = -0.35 + Math.sin(t * 5) * 0.28 * q; canto.rabo.position.y = 0.32 + Math.sin(t * 1.3) * 0.05; canto.m.rotation.z = Math.sin(t * 13) * 0.02 * +(Math.sin(t * 0.9) > 0.86);
      if (fora) { const w = fora; w.t += dt; const k = Math.min(1, w.t / 0.55), sai = Math.max(0, w.t - 7.5) / 0.5; w.f.c.raiz.position.y = sai ? -0.9 * Math.min(1, sai) : k < 0.6 ? -0.9 + 1.2 * Math.sin((k / 0.6) * Math.PI * 0.5) : 0.3 * (1 - (k - 0.6) / 0.4); if (w.t > 1 && w.t - dt <= 1) w.f.c.acenar(); if (w.t > 4.6 && w.t - dt <= 4.6) w.f.c.agir('comemora'); w.f.c.atualizar(dt); if (sai >= 1) recolhe(); }
    } else if (lugar === 'quintal' && !agora && t % 1 < dt) canteiro();
    if (!m.solto || agora || e.raposa.viu === diaDe() || !vez(e) || !m.calma()) { calma = 0; return; }
    if ((calma += dt) < 14) return; calma = 0; chama();
  }
  function chama(): void {
    const c = vez(e); if (!c) return; e.raposa.viu = diaDe(); m.salva();
    m.convite({ fala: e.raposa.cap ? saco('rp_vem', ['rp_vem1', 'rp_vem2', 'rp_vem3']) : 'rp_vem0', porque: e.raposa.cap ? c.nome : 'Um passeio no campo', foto: e.raposa.cap ? './raposa/bu.webp' : './fotos/gr_cesta.webp', certo: e.raposa.cap ? 'Vamos ver!' : 'Vamos!', outro: 'Mais tarde' }, () => comeca(e.raposa.cap));
  }
  return {
    passo, painel, comeca, chama, temHoje, get agora() { return agora; }, get conto() { return conto; }, get canto() { return canto; }, get fora() { return fora; }, busca: buscaFaisca, desenha: (t: Pe) => faz((o) => pegada(o, t, 0, 0, 0, 1)),
    chega(l: Lugar): void { lugar = l; recolhe(); canteiro(); },
    toca(r: THREE.Ray): boolean { if (!canto || lugar !== 'quintal') return false; if (!r.intersectsBox(new THREE.Box3().setFromCenterAndSize(canto.g.position.clone().add(v3(0, 0.34, 0)), v3(0.85, 0.95, 0.6)))) return false; if (!fora) toque(); return true; },
  };
}
