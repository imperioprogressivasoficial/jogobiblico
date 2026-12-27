/** Minha barraca: escolher onde vender, abrir o palco e contar o que sobrou no fim. */
import './barraca.css';
import type { Voz } from '../palco';
import { bicho, type Mesa, type Palco } from '../palco';
import { textoDe } from '../brigas/lista';
import { I } from '../icones';
import { nivel } from '../dados';
import { anota } from '../dinheiro';
import { faixaDe } from '../esperto';
import { CRESCE, FILA, LUGAR, ONDES, PRODUTOS, TAMANHO, abertoEm, balcao, deHoje, tamanho, type Onde, type Produto } from './dados';
import { Venda, type Resultado } from './venda';

interface Banca extends Mesa {
  arte(n: string): string;
  /** Abre o palquinho com estes bichos (ajudas.ts). */ palquinho(bichos: Voz[], conta: (p: Palco) => Promise<void>, fim: () => void): void; sai(): void;
  umaVez(motivo: string): boolean; tabuleta(): string;
}
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const GENTE: Record<Onde, Voz[]> = {
  escola: ['lili', 'bia', 'teo', 'luli', 'coelho', 'ovelha', 'leao', 'nino', 'leoncio', 'jumento'],
  parque: ['bambu', 'calma', 'tonico', 'leoncio', 'bento', 'bia', 'teo', 'nuvem', 'coelho', 'ovelha', 'jumento'],
  praia: ['tuca', 'duda', 'luli', 'rubi', 'nuvem', 'bento', 'calma', 'nino', 'tartaruga', 'leao'],
};
const ICONE: Record<Onde, string> = { escola: './fotos/d_escola.webp', parque: './fotos/q_gangorra.webp', praia: './fotos/q_castelo.webp' };
const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

export function minhaBarraca(m: Banca) {
  const { e, som } = m;
  let venda: Venda | null = null;
  let ultimos: Voz[] = [];
  const foto = (p: Produto | string) => m.fotos[`b_${p}`] ?? '';
  const barra = (n: number) => {
    const t = CRESCE.filter((x) => n >= x).length - 1, de = CRESCE[t], ate = CRESCE[t + 1];
    return ate === undefined ? '<div class="vd-barra cheia"><i style="width:100%"></i><span>Do maior tamanho!</span></div>' : `<div class="vd-barra"><i style="width:${Math.round(((n - de) / (ate - de)) * 100)}%"></i><span>${ate - n === 1 ? 'Falta 1 freguês' : `Faltam ${ate - n} fregueses`} para crescer</span></div>`;
  };
  function abre(): void {
    const j = $('#janela'), t = tamanho(e), feitos = deHoje(e);
    j.className = 'on';
    j.innerHTML = `<div class="cartao minha-barraca"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Minha barraca</h2><img class="tenda" src="${foto(`t${t}`)}" alt=""><strong>${TAMANHO[t]}</strong>${barra(e.barraca.n)}<div class="vd-lugares">${ONDES.map((o) => {
      const ok = abertoEm(e, o), ja = feitos.includes(o);
      return `<button data-onde="${o}" class="${ok ? (ja ? 'ja' : '') : 'preso'}"><img src="${ICONE[o]}" alt=""><b>${LUGAR[o].nome}</b><span>${!ok ? `Nível ${LUGAR[o].nivel}` : ja ? 'Dar' : 'Vender'}</span></button>`;
    }).join('')}</div>${feitos.length ? '<p>Onde já vendeu hoje, dá para repartir com quem precisa.</p>' : ''}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-onde]').forEach((b) => { b.onclick = () => {
      const o = b.dataset.onde as Onde;
      if (!abertoEm(e, o)) { som.nao(); m.aviso(`${LUGAR[o].nome} abre no nível ${LUGAR[o].nivel}`); if (nivel(e.xp) < LUGAR.escola.nivel) void m.fala('vd_cedo', 'capi'); return; }
      comeca(o);
    }; });
  }
  /** Fregueses diferentes dos da última venda. */
  function fila(o: Onde): Voz[] {
    const l = mistura(GENTE[o].filter((v) => !ultimos.includes(v)));
    for (const v of GENTE[o]) if (l.length < FILA && !l.includes(v)) l.push(v);
    return (ultimos = l.slice(0, FILA));
  }
  function comeca(o: Onde, caso?: string): void {
    const t = tamanho(e), dar = deHoje(e).includes(o), q = fila(o), idade = faixaDe(e), estreia = e.barraca.n === 0;
    let r: Resultado | null = null;
    m.palquinho(['capi', ...q], async (p) => {
      const cresceria = CRESCE.filter((x) => e.barraca.n + q.length >= x).length - 1;
      venda = new Venda(p, {
        onde: o, dar, idade, t, depois: cresceria, nome: m.tabuleta(), fila: q, estreia, foto, arte: m.arte, moeda: './arte/moeda.webp', caso,
        horta: (x) => { const c = PRODUTOS[x].horta?.find((h) => (e.despensa[h] ?? 0) > 0); if (!c) return false; e.despensa[c]--; return true; },
      });
      try { r = await venda.conta_(); } finally { venda = null; }
    }, () => { if (r) fim(o, t, dar, r); });
  }
  function fim(o: Onde, t: number, dar: boolean, r: Resultado): void {
    const b = e.barraca;
    b.n += r.atendidos; b.deu += r.deu; b.lucro += r.lucro;
    if (!deHoje(e).includes(o)) deHoje(e).push(o);
    m.umaVez(`venda_${o}`); if (!dar) anota(e, 'venda');
    // já é dela, mesmo que feche o jogo neste cartão
    m.premio(dar ? 5 : 10, r.lucro, 'venda');
    m.salva();
    som.festa();
    if (!dar) void m.fala('vd_lucro', 'capi', true); else void m.fala('vd_deu', 'capi', true);
    const agora = tamanho(e), ref = dar || r.deu ? '2 Coríntios 9:7' : 'Colossenses 3:23', moeda = '<img src="./arte/moeda.webp" alt="">';
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao figurou vd-fim"><h2>${dar ? 'Que coração bonito!' : 'Vendemos tudo!'}</h2><img class="tenda" src="${foto(`t${agora}`)}" alt="">${agora > t ? `<strong class="novo">${TAMANHO[agora]}!</strong>` : ''}${dar ? `<p>Você deu para ${r.deu} amigos.</p>` : `<dl><dt>Vendas</dt><dd>${moeda}${r.vendas}</dd><dt>Ingredientes${r.daHorta ? '<small>da horta: grátis</small>' : ''}</dt><dd class="sai">${moeda}− ${r.custo}</dd><dt>Sobrou para você</dt><dd class="lucro">${moeda}${r.lucro}</dd></dl>`}${barra(b.n)}<blockquote>${textoDe(ref)}</blockquote><cite>${ref}</cite><button class="acao verde" id="b-vendi"><span>Oba!</span></button></div>`;
    $('#b-vendi').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); setTimeout(() => { m.alegra(14); m.coracoes(6); m.salva(); }, 500); }); };
  }
  return {
    abre, comeca, get venda() { return venda; },
    /** Adianta os bichos da fila enquanto o cartão está aberto. */
    adianta: (o: Onde) => { for (const v of GENTE[o].slice(0, 3)) void bicho(m, v).catch(() => 0); }, balcao,
  };
}
