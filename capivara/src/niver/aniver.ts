/** O aniversário: quando chega o dia, o convite, a festa e o cartão do fim. */
import './niver.css';
import type { Banca } from '../barraca/barraca';
import { achaRoupa } from '../catalogo';
import type { Estado } from '../dados';
import { figura } from '../descobertas/caderno';
import type { Ficha } from '../descobertas/lista';
import { paga } from '../dinheiro';
import type { Papo } from '../educa';
import { foto as fotoRoupa } from '../foto';
import { diaDe, faixaDe } from '../esperto';
import { saco } from '../variar';
import { chapeuDe, convidados, falta, festejou, ofertas, temaDe, vaiFazer } from './dados';
import { Festa, JOGOS_FESTA, type Jogo } from './festa';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & {
  /** Ela está em casa, sem nada acontecendo. */ calma(): boolean; /** O convite aparece sozinho? (nos testes, só quando pedem) */ solto: boolean;
  convite(c: Papo, sim: () => void): void; emCasa(f: () => void): void; veste(): void; /** Guarda a foto no álbum, com o que vai escrito embaixo, e devolve a figura para o cartão. */ foto(legenda: string): string;
};
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const MOEDA = '<img src="./arte/moeda.webp" alt="">', VALOR = 40, NO_LUGAR = 15;
/** Quantas maneiras tem cada fala: nunca a mesma duas vezes seguidas. */
const MODOS: Record<string, number> = { hoje: 3, vem: 2, tema: 2, balao: 2, pof: 2, fita: 2, lindo: 2, massa: 2, enfeita: 2, velas: 2, quase: 3, porta: 2, veio: 3, canta: 2, deus: 3, pede: 2, sopra: 2, viva: 2, fatias: 2, primeiro: 2, hum: 2, achou: 2, abre: 2, fim: 2 };
const jeito = (id: string): string => { const n = MODOS[id.slice(3)]; return n ? saco(id, Array.from({ length: n }, (_, i) => `${id}${i + 1}`)) : id; };
const anosDe = (n: number): string => `${n} ${n === 1 ? 'aninho' : 'anos'}`;

/** O convite no alto de "Ganhar moedas" e a contagem em "Como eu estou". */
export function conviteFesta(e: Estado): string {
  return falta(e) ? '' : `<button class="gr-convite nv-convite" data-niver><img src="./fotos/nv_bolo.webp" alt=""><span><small>${e.niver.tema ? 'A festa está esperando!' : 'É hoje!'}</small><strong>Meu aniversário</strong></span><em><img src="./arte/moeda.webp" alt="">${VALOR}</em></button>`;
}
export function contaFesta(e: Estado): string {
  const n = falta(e); if (n < 0) return ''; return n ? `<div class="gr-convite nv-convite espera"><img src="./fotos/nv_bolo.webp" alt=""><span><small>Meu aniversário</small><strong>${n === 1 ? 'É amanhã!' : `Faltam ${n} dias`}</strong></span></div>` : conviteFesta(e);
}

export function aniversario(m: Mesa) {
  const { e, som } = m;
  let agora: Festa | null = null, calma = 0, pede: Jogo | '' = '';
  $('#janela').addEventListener('click', (ev) => { if (!(ev.target as HTMLElement).closest('[data-niver]')) return; som.toque(); m.fechaJanela(); abre(); });

  function abre(): void { if (!agora && falta(e) === 0) m.emCasa(festa); }
  function festa(): void {
    if (agora || falta(e) !== 0) return;
    const s = e.niver, l = ofertas(e), anos = vaiFazer(e), jogo = pede || saco('nv_jogo', JOGOS_FESTA), quem = convidados(e, m.leve() ? 3 : 4); pede = ''; let ok = false, foto = '', desmonta = (): void => undefined; s.viu = diaDe(); m.salva();
    m.palquinho(['capi', ...quem], async (p) => {
      const f = agora = new Festa(p, {
        ofertas: l, coisas: l.map(({ l: [q] }) => `<i class="nv-fig" style="${figura({ id: q[0], n: 20 } as Ficha, q[1])}"></i>`), tema: s.tema, anos, parte: s.parte, bolo: s.bolo, des: s.des, idade: faixaDe(e), quem, jogo, retrato: m.fotos.nv_bolo ?? '', fala: jeito, repetido: (t) => s.foi.includes(t),
        guarda: (q) => { Object.assign(e.niver, q); m.salva(); }, chapeu: (t) => { const id = chapeuDe(t); if (!e.tem.includes(id)) e.tem.push(id); e.usa.cabeca = id; m.salva(); m.veste(); }, foto: () => { foto = m.foto(`${e.nome} faz ${anosDe(anos)}`); },
      });
      desmonta = () => f.fecha(); try { await f.faz(); ok = true; } finally { agora = null; }
    }, () => { if (ok) fim(anos, foto, desmonta); });
  }
  function fim(anos: number, foto: string, desmonta: () => void): void {
    const t = temaDe(e.niver.tema), { repetido } = festejou(e), q = paga(e, 'niver', VALOR, VALOR) + (repetido ? NO_LUGAR : 0); e.despensa.bolo = (e.despensa.bolo ?? 0) + 1;
    m.umaVez('niver'); m.alegra(40); m.premio(40, q, 'niver'); m.salva(); m.pinta(); som.brilho();
    const j = $('#janela'); j.className = 'on'; j.innerHTML = `<div class="cartao nv-cartao"><h2>${anosDe(anos)}!</h2>${foto ? `<img class="nv-foto" src="${foto}" alt="A foto da festa">` : ''}<p>${t.nome}. A foto está no álbum!</p><div class="nv-ganhos">${repetido ? '' : `<span><img data-chapeu alt=""><small>Chapéu</small></span>`}<span>${MOEDA}<small>${q}</small></span><span><img src="${m.fotos.nv_bolo ?? ''}" alt=""><small>Bolo</small></span></div><button class="acao verde" id="nv-ok"><span>Voltar para casa</span></button></div>`;
    const ch = j.querySelector<HTMLImageElement>('[data-chapeu]'); if (ch) fotoRoupa(ch, achaRoupa(chapeuDe(t.id))!);
    $('#nv-ok').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { desmonta(); m.sai(); }); };
  }
  /** Um dia antes ela conta as horas; no dia, ela convida. Uma vez por dia, e só quando está tudo calmo. */
  function passo(dt: number): void {
    if (!m.solto || agora) return; const n = falta(e); if ((n !== 0 && n !== 1) || e.niver.viu === diaDe() || !m.calma()) { calma = 0; return; }
    if ((calma += dt) < 5) return; calma = 0; e.niver.viu = diaDe(); m.salva(); if (n) { void m.fala(jeito('nv_vem'), 'capi'); return; } chama();
  }
  function chama(): void { m.convite({ fala: jeito('nv_hoje'), porque: `Vou fazer ${anosDe(vaiFazer(e))}!`, foto: m.fotos.nv_bolo ?? '', certo: 'Fazer a festa', outro: 'Mais tarde' }, abre); }
  return { abre, passo, chama, jogo: (j: Jogo) => { pede = j; }, get agora() { return agora; } };
}
