/** Casas dos amigos: quem convida, o que ela já descobriu em cada casa e a visita de hoje. */
import './visitas.css';
import type { Banca } from '../barraca/barraca';
import { paga } from '../dinheiro';
import { faixaDe } from '../esperto';
import { I } from '../icones';
import type { Voz } from '../palco';
import { rosto as vizinho } from '../povo/conto';
import { laco } from '../povo/memoria';
import { saco } from '../variar';
import { AJUDINHAS, CASAS, QUAIS, VISITA, abertas, casaDe, convite, crescida, doQuintal, foiHoje, motivo, visitaDe, visitou, type Ajudinha, type Casa } from './dados';
import { Visita } from './visita';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'>;
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const MOEDA = '<img src="./arte/moeda.webp" alt="">';
/** Estas têm duas maneiras de dizer: nunca a mesma duas vezes seguidas. */
const DUAS = new Set(['vt_abre', 'vt_toc', 'vt_lic', 'vt_olha', 'vt_denovo', 'vt_cha', 'vt_hortela', 'vt_divide', 'vt_bebe', 'vt_ouviu', 'vt_volta', 'vt_quase']);
const jeito = (id: string): string => (DUAS.has(id) ? saco(id, [`${id}1`, `${id}2`]) : id);
const rosto = (id: string): string => (doQuintal(id) ? `./amigos/${id}.webp` : vizinho(id));

export function casasDosAmigos(m: Mesa) {
  const { e, som } = m;
  let agora: Visita | null = null, pede: { ajudinha?: Ajudinha; cha?: 'hortela' | 'divide' } = {};
  const foto = (id: string) => m.fotos[id] ?? '';
  const cartao = (html: string, classe = '') => { const j = $('#janela'); j.className = 'on'; j.innerHTML = `<div class="cartao vt-cartao ${classe}">${html}</div>`; return j; };
  const tudo = (): number => CASAS.reduce((n, c) => n + visitaDe(e, c.id).o.length, 0);

  function abre(quieto = false): void {
    if (!crescida(e)) { som.nao(); m.aviso(`Visitar os amigos é para quem já cresceu: nível ${VISITA}`); return; }
    const hoje = convite(e)?.id, ordem = (c: Casa): number => (motivo(e, c.id) ? 3 : foiHoje(e, c.id) ? 2 : c.id === hoje ? 0 : 1), l = CASAS.map((c, i) => [c, i] as const).sort((a, b) => ordem(a[0]) - ordem(b[0]) || a[1] - b[1]).map((x) => x[0]);
    const j = cartao(`<button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Casas dos amigos</h2><p class="vt-conta">${tudo()} de ${CASAS.length * 3} descobertas</p>
      <div class="vt-casas">${l.map((c) => { const q = motivo(e, c.id), v = visitaDe(e, c.id), foi = foiHoje(e, c.id);
        return `<button data-casa="${c.id}" class="${q ? 'preso' : foi ? 'foi' : ''}${c.id === hoje && !foi ? ' chama' : ''}" aria-label="${q ? `${c.nome}, ${q}` : `Casa de ${c.nome}`}"><img src="${rosto(c.id)}" alt="" loading="lazy" draggable="false"><b${/\S{10}/.test(c.nome) ? ' class="longo"' : ''}>${c.nome}</b>${q ? `<small>${I.cadeado}${q}</small>` : foi ? '<small>Volte amanhã</small>' : `<i>${QUAIS.map((k) => `<u class="${v.o.includes(k) ? 'tem' : ''}"></u>`).join('')}</i>`}${c.id === hoje && !foi ? `<em>${MOEDA}2x</em>` : ''}</button>`; }).join('')}</div>`, 'vt-lista');
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-casa]').forEach((b) => { b.onclick = () => { const c = casaDe(b.dataset.casa!), q = motivo(e, c.id); if (q) { som.nao(); m.aviso(/^N/.test(q) ? `A casa de ${c.nome} abre no ${q.toLowerCase()}` : `Converse mais com ${c.nome} na cidade!`); return; } som.toque(); ficha(c); }; });
    if (!quieto) void m.fala(jeito('vt_abre'), 'capi', true);
  }
  const achados = (c: Casa, o: string): string => `<div class="vt-achados">${QUAIS.map((k, i) => { const tem = o.includes(k); return `<span class="${tem ? '' : 'falta'}">${tem ? `<img src="${foto(`vt_${c.id}_${k}`)}" alt="">` : '<b>?</b>'}<small>${tem ? c.coisas[i][0] : 'Descubra!'}</small></span>`; }).join('')}</div>`;
  function ficha(c: Casa): void {
    const v = visitaDe(e, c.id), foi = foiHoje(e, c.id), hoje = convite(e)?.id === c.id;
    const j = cartao(`<button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>${c.nome}</h2><img class="vt-rosto" src="${rosto(c.id)}" alt="">${achados(c, v.o)}
      <p>${foi ? 'Você já foi hoje. Amanhã tem mais!' : hoje ? 'Convidou você para o chá de hoje!' : v.n ? `Você já foi ${v.n === 1 ? 'uma vez' : `${v.n} vezes`}` : 'Você ainda não conhece esta casa'}</p><button class="acao ${foi ? '' : 'verde'}" id="vt-vai"><span>${foi ? 'Outra casa' : 'Visitar!'}</span></button>`, 'vt-ficha');
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); abre(true); };
    $('#vt-vai').onclick = () => { if (foi) { som.toque(); abre(true); } else visita(c); };
  }
  function visita(c: Casa): void {
    if (agora || motivo(e, c.id) || !crescida(e)) return;
    const v = visitaDe(e, c.id), dobro = convite(e)?.id === c.id && !foiHoje(e, c.id), qual = pede; pede = {}; let ok = false, achou = '', erros = 0, casa: Visita | null = null;
    m.palquinho(['capi', c.id as Voz], async (p) => {
      agora = casa = new Visita(p, { casa: c, voz: c.id as Voz, idade: faixaDe(e), nova: v.o.length < 3, retrato: rosto(c.id), ajudinha: qual.ajudinha ?? saco('vt_ajuda', AJUDINHAS), cha: qual.cha ?? saco('vt_jeito', ['hortela', 'divide'] as const), fala: jeito });
      try { await agora.faz(); ok = true; } finally { achou = agora.achou; erros = agora.erros; agora = null; if (!ok && achou) { const s = e.visitas.c[c.id] ??= { n: 0, o: '' }; s.o = QUAIS.filter((k) => s.o.includes(k) || achou.includes(k)).join(''); m.salva(); } }
    }, () => fim(c, achou, erros, dobro, () => casa?.fecha()));
  }
  function fim(c: Casa, achou: string, erros: number, dobro: boolean, desmonta: () => void): void {
    const antes = visitaDe(e, c.id).o.length, { primeira, completou } = visitou(e, c.id, achou), base = paga(e, 'visitar', (erros < 3 ? 14 : 11) * (dobro ? 2 : 1)), extra = (primeira ? 12 : 0) + (completou ? 10 : 0), depois = visitaDe(e, c.id).o;
    if (!doQuintal(c.id)) laco(e, c.id).a += 3;
    m.umaVez('visitou'); m.alegra(18); m.premio(primeira ? 18 : 12, base + extra, 'visitar'); m.salva(); m.pinta(); som.brilho();
    cartao(`<h2>Que visita boa!</h2><img class="vt-rosto" src="${rosto(c.id)}" alt="">${achados(c, depois)}<p>${depois.length > antes && completou ? `Você conheceu a casa toda de <b>${c.nome}</b>!` : `<b>${c.nome}</b> adorou a sua companhia!`}</p><strong class="vt-moedas">${MOEDA}${base + extra}</strong><button class="acao verde" id="vt-ok"><span>Voltar para casa</span></button>`, 'vt-fim');
    $('#vt-ok').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { desmonta(); m.sai(); }); };
  }
  return {
    abre, ficha: (id: string) => ficha(casaDe(id)), visita: (id: string, q: typeof pede = {}) => { pede = q; visita(casaDe(id)); },
    get agora() { return agora; },
    /** Tem convite que ela ainda não atendeu hoje? */
    chama: (): boolean => { const c = convite(e); return !!c && !foiHoje(e, c.id); },
    /** O botão que vai dentro dos painéis de amigos. */
    botao: (): string => { const ok = crescida(e), c = ok ? convite(e) : null; return `<button class="vt-porta${ok ? '' : ' preso'}" id="b-visitar"><img src="${c ? rosto(c.id) : foto('cs_chale')}" alt=""><span><strong>Visitar a casa dos amigos</strong><small>${!ok ? `${I.cadeado}Nível ${VISITA}` : c && !foiHoje(e, c.id) ? `${c.nome} convidou para o chá!` : `${abertas(e).length} casas abertas`}</small></span></button>`; },
    /** Liga o botão depois que o painel foi desenhado. */
    liga: (j: HTMLElement): void => { const b = j.querySelector<HTMLElement>('#b-visitar'); if (b) b.onclick = () => { if (crescida(e)) som.toque(); abre(); }; },
  };
}
