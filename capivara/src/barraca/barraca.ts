/** Minha barraca: escolher onde vender, abrir o palco e contar o que sobrou no fim. */
import './barraca.css';
import type { Voz } from '../palco';
import { bicho, type Mesa, type Palco } from '../palco';
import { textoDe } from '../brigas/lista';
import { I } from '../icones';
import { nivel } from '../dados';
import { anota } from '../dinheiro';
import { faixaDe } from '../esperto';
import { CRESCE, FILA, LUGAR, ONDES, TAMANHO, abertoEm, balcao, deHoje, tamanho, type Onde, type Produto } from './dados';
import { contas, naVitrine, tem } from '../negocio/dados';
import { Venda, type Resultado } from './venda';

export interface Banca extends Mesa {
  arte(n: string): string;
  /** Abre o palquinho com estes bichos (ajudas.ts). */ palquinho(bichos: Voz[], conta: (p: Palco) => Promise<void>, fim: () => void): void; sai(): void;
  umaVez(motivo: string): boolean; tabuleta(): string;
  /** Voltar ao negócio, ir preparar o que falta e o que vem depois da venda (negocio.ts). */ negocio(): void; falta(o: Onde): void; acabou(): void;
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
  /** Escolher onde vender. `presente`: hoje é para dar. */
  let presente = false;
  function abre(): void {
    const j = $('#janela'), t = tamanho(e);
    j.className = 'on';
    j.innerHTML = `<div class="cartao minha-barraca"><button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>Onde vamos vender?</h2><img class="tenda" src="${foto(`t${t}`)}" alt=""><strong>${TAMANHO[t]}</strong>${barra(e.barraca.n)}<div class="vd-lugares">${ONDES.map((o) => {
      const ok = abertoEm(e, o), l = naVitrine(e, o), q = l.reduce((a, p) => a + tem(e, p), 0);
      return `<button data-onde="${o}" class="${ok ? (q ? '' : 'ja') : 'preso'}"><img src="${ICONE[o]}" alt=""><b>${LUGAR[o].nome}</b><span>${!ok ? `Nível ${LUGAR[o].nivel}` : q ? `${q} prontos` : 'Vazio'}</span></button>`;
    }).join('')}</div><button class="vd-dar" aria-pressed="${presente}"><img src="${m.arte('m_coracao')}" alt="">Hoje é de presente</button></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.negocio(); };
    j.querySelector<HTMLElement>('.vd-dar')!.onclick = () => { presente = !presente; som.toque(); abre(); };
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
  function comeca(o: Onde, caso?: string, dar = presente): void {
    const na = naVitrine(e, o).slice(0, 5);
    if (!na.length) { som.nao(); void m.fala('ng_vazio', 'capi'); m.falta(o); return; }
    const t = tamanho(e), q = fila(o), idade = faixaDe(e), estreia = e.barraca.n === 0;
    let r: Resultado | null = null;
    presente = false;
    m.palquinho(['capi', ...q], async (p) => {
      venda = new Venda(p, {
        onde: o, dar, idade, t, nome: m.tabuleta(), fila: q, estreia, foto, arte: m.arte, moeda: './arte/moeda.webp', caso, tem: na, estoque: Object.fromEntries(na.map((x) => [x, tem(e, x)])),
        cresce: (n) => CRESCE.filter((x) => e.barraca.n + n >= x).length - 1 > t,
        // cada freguês atendido já vale: sair no meio não perde nada
        levou: (itens, moedas) => {
          for (const [x, n] of itens) { e.negocio.pronto[x] = Math.max(0, tem(e, x) - n); if (!e.negocio.pronto[x]) delete e.negocio.pronto[x]; }
          e.negocio.caixa += moedas; contas(e).entrou += moedas; e.barraca.lucro += moedas; m.salva();
        },
      });
      try { r = await venda.conta_(); } finally { venda = null; }
    }, () => { if (r) fim(o, t, dar, r); });
  }
  function fim(o: Onde, t: number, dar: boolean, r: Resultado): void {
    const b = e.barraca;
    b.n += r.atendidos; b.deu += r.deu;
    if (!deHoje(e).includes(o)) deHoje(e).push(o);
    m.umaVez(`venda_${o}`); if (!dar) anota(e, 'venda');
    // sai do caixa direto para ela, mesmo que feche o jogo neste cartão
    const q = Math.min(r.vendas, e.negocio.caixa); e.negocio.caixa -= q;
    m.premio(dar ? 5 : 10, q, 'venda');
    m.salva();
    som.festa();
    void m.fala(dar ? 'vd_deu' : 'vd_lucro', 'capi', true);
    const agora = tamanho(e), ref = dar || r.deu ? '2 Coríntios 9:7' : 'Colossenses 3:23', moeda = '<img src="./arte/moeda.webp" alt="">', sobra = naVitrine(e, o).reduce((a, p) => a + tem(e, p), 0);
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao figurou vd-fim"><h2>${dar ? 'Que coração bonito!' : r.zerou ? 'Vendemos tudo!' : 'Boa venda!'}</h2><img class="tenda" src="${foto(`t${agora}`)}" alt="">${agora > t ? `<strong class="novo">${TAMANHO[agora]}!</strong>` : ''}${dar ? `<p>Você deu para ${r.deu} amigos.</p>` : `<dl><dt>Fregueses</dt><dd>${r.atendidos}</dd><dt>Ainda na prateleira</dt><dd>${sobra}</dd><dt>Você ganhou</dt><dd class="lucro">${moeda}${r.vendas}</dd></dl>`}${barra(b.n)}<blockquote>${textoDe(ref)}</blockquote><cite>${ref}</cite><button class="acao verde" id="b-vendi"><span>Oba!</span></button></div>`;
    $('#b-vendi').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); setTimeout(() => { m.alegra(14); m.coracoes(6); m.salva(); m.acabou(); }, 500); }); };
  }
  return {
    abre, comeca, get venda() { return venda; },
    /** Adianta os bichos da fila enquanto o cartão está aberto. */
    adianta: (o: Onde) => { for (const v of GENTE[o].slice(0, 3)) void bicho(m, v).catch(() => 0); }, balcao,
  };
}
