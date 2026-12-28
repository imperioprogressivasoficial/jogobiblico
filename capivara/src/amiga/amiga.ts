/** A amiga: quando ela chama, a lista de "Faz comigo", a conversa do dia e o que o adulto vê. */
import './amiga.css';
import type { Banca } from '../barraca/barraca';
import { fase, nivel, type Estado } from '../dados';
import { paga } from '../dinheiro';
import { diaDe, faixaDe } from '../esperto';
import { I } from '../icones';
import type { Palco, Voz } from '../palco';
import { seguro } from '../texto';
import { saco } from '../variar';
import { CASOS, CHAMA, DESAFIOS, IDEIAS, POTE, POTE_VALE, SENTE, achaIdeia, casosDe, cobra, combina, contou, conversou, diaDeAula, fezJunto, hojeDela, jaDa, type Caso, type Ideia } from './dados';
import { Dia, elencoDo } from './dia';
import { Junto } from './junto';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & {
  /** Ela chama sozinha? (nos testes, só quando pedem) */ solto: boolean; emCasa(f: () => void): void; /** Bebeu água de verdade: mata a sede. */ bebeu(): void;
  /** O cartão da pergunta, com dois botões. */ pergunta(foto: string, fala: string, sim: string, nao: string, deu: (v: boolean | null) => void): void;
};
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const MOEDA = '<img src="./arte/moeda.webp" alt="">', fotoDe = (id: string): string => `./fotos/jt_${id}.webp`;
/** Quantas maneiras tem cada fala. */
const MODOS: Record<string, number> = { jt_oba: 6, jt_vai: 3, jt_pote: 2, am_oi: 3, am_escola: 3, am_dia: 3, am_feliz: 2, am_calma: 2, am_triste: 2, am_bravo: 2, am_medo: 2, am_legal: 2, am_porque: 2, am_faz: 2, am_tres: 2, am_cobra: 2, am_fez: 2, am_naofez: 2, am_fim: 3 };
const jeito = (id: string): string => { const n = MODOS[id]; return n ? saco(id, Array.from({ length: n }, (_, i) => `${id}${i + 1}`)) : id; };
const horas = (d = new Date()): number => d.getHours() + d.getMinutes() / 60;
const pote = (n: number): string => `<div class="jt-pote" role="img" aria-label="${n} de ${POTE} cuidados hoje">${Array.from({ length: POTE }, (_, i) => `<i class="${i < n ? 'cheio' : ''}">${CORACAO}</i>`).join('')}</div>`;
const CORACAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5.500 15.800 3 12.500 3 8.900A4.900 4.900 0 0 1 12 6.200a4.900 4.900 0 0 1 9 2.700c0 3.600-2.500 6.900-9 11.600z"/></svg>';

/** Os três cartões no alto da aba Conversar. */
export function cartoesAmiga(e: Estado): string {
  const n = e.amiga.dia === diaDe() ? Math.min(POTE, e.amiga.fez.length) : 0, ja = conversou(e);
  const c = (id: string, foto: string, nome: string, nota: string, cls = '') => `<button class="am-cartao ${cls}" data-amiga="${id}"><img src="${foto}" alt=""><span><strong>${nome}</strong><small>${nota}</small></span></button>`;
  return `<div class="am-cartoes">${c('junto', fotoDe('estica'), 'Faz comigo', n >= POTE ? 'Pote cheio hoje!' : `${n} de ${POTE} cuidados`)}${c('dia', ja ? SENTE.find((x) => x.id === e.amiga.dias[diaDe()].s)!.foto : './fotos/am_conversa.webp', 'Como foi o dia?', ja ? 'Já contei hoje!' : 'Me conta!', ja ? 'feito' : '')}${c('caso', './fotos/am_chama.webp', 'O que você faria?', 'História de amigo')}</div>`;
}

const NOMES = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], doDia = (d: string): Date => new Date(`${d}T12:00:00`), curta = (d: string): string => d.split('-').reverse().slice(0, 2).join('/');
/** O que puxa conversa, pelo último dia difícil. Nada de rótulo: é só um jeito de começar. */
const PUXA: Record<string, string> = { triste: 'O que te ajudaria a ficar melhor?', bravo: 'O que aconteceu antes de você ficar com raiva?', medo: 'O que deixaria isso menos assustador?', briga: 'O que você queria ter dito para o seu amigo?', so: 'Com quem você gostaria de brincar amanhã?', errei: 'Quer que eu te conte uma coisa que eu errei hoje?', saudade: 'De quem você está com saudade? Vamos ligar?' };
/** Para o adulto: a carinha de cada dia, um jeito de puxar conversa e o recado, quando a criança pediu. */
export function comoFoi(e: Estado, nome: string): string {
  const a = e.amiga, l = Array.from({ length: 7 }, (_, i) => diaDe(new Date(Date.now() - (6 - i) * 864e5))), tem = l.filter((d) => a.dias[d]?.s), juntos = l.reduce((s, d) => s + (a.dias[d]?.n ?? 0), 0), quem = seguro(nome);
  const recado = a.recado && Date.now() - doDia(a.recado).getTime() < 15 * 864e5 ? `<div class="am-recado"><strong>Um recado de ${quem} (${curta(a.recado)})</strong><p>Na conversa sobre o dia, ${quem} tocou em “Me machucaram” e pediu para você saber. Escute com calma, sem pressa e sem bronca, e fale com a escola se for preciso. O Disque 100 é de graça e atende todos os dias, 24 horas.</p></div>` : '';
  if (!tem.length && !juntos && !recado) return '';
  const ruim = [...tem].reverse().find((d) => !SENTE.find((x) => x.id === a.dias[d].s)!.bom), puxa = ruim ? PUXA[a.dias[ruim].o] ?? PUXA[a.dias[ruim].s] : '';
  return `${recado}${tem.length ? `<h3>Como ${quem} contou que foi o dia</h3><div class="am-semana">${l.map((d) => { const s = SENTE.find((x) => x.id === a.dias[d]?.s); return `<div>${s ? `<img src="${s.foto}" alt="${s.nome}">` : '<i></i>'}<span>${NOMES[doDia(d).getDay()]}</span></div>`; }).join('')}</div>` : ''}
    ${puxa ? `<div class="conversa-hoje"><span>${curta(ruim!)} foi um dia mais difícil. Uma pergunta para começar:</span><strong>${puxa}</strong></div>` : ''}
    ${juntos ? `<p class="menor">Nesta semana, fora da tela: ${juntos} ${juntos > 1 ? 'cuidados' : 'cuidado'} junto com a capibara (água, alongar, abraçar, ajudar em casa).${a.foi ? ` Desafios de amizade cumpridos: ${a.foi}.` : ''}</p>` : ''}`;
}

export function amiga(m: Mesa) {
  const { e, som } = m;
  let agora: Junto | Dia | null = null, vitrine: string[] = [];
  $('#janela').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-amiga]'); if (!b) return; som.toque(); const q = b.dataset.amiga!;
    if (q === 'junto') { lista(); void m.fala('jt_lista', 'capi'); } else if (q === 'outras') lista(true); else if (q.startsWith('i-')) { m.fechaJanela(); m.emCasa(() => faz(q.slice(2))); } else if (q === 'dia') { if (conversou(e)) { b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega'); void m.fala('jt_vai3', 'capi'); return; } m.fechaJanela(); m.emCasa(() => dia()); } else if (q === 'caso') { m.fechaJanela(); m.emCasa(() => dia(true)); }
  });

  /** Seis ideias de cada vez, das que ainda não fizeram hoje. */
  function escolhe(): string[] {
    const a = hojeDela(e), h = horas(), l = IDEIAS.filter((x) => combina(x, h)).map((x) => x.id), novas = l.filter((x) => !a.fez.includes(x) && !vitrine.includes(x)), resto = l.filter((x) => !novas.includes(x));
    const mistura = (x: string[]) => x.map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map((v) => v[1]); return [...mistura(novas), ...mistura(resto)].slice(0, 6);
  }
  function lista(outras = false): void {
    const a = hojeDela(e); if (outras || !vitrine.length) vitrine = escolhe(); const j = $('#janela'); j.className = 'on';
    j.innerHTML = `<div class="cartao jt-lista"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Faz comigo!</h2>${pote(a.fez.length)}<div class="jt-ideias">${vitrine.map((id) => { const x = achaIdeia(id)!; return `<button data-amiga="i-${id}" class="${a.fez.includes(id) ? 'feito' : ''}"><img src="${fotoDe(id)}" alt=""><strong>${x.nome}</strong></button>`; }).join('')}</div><button class="acao azul" data-amiga="outras"><span>Outras ideias</span></button></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
  }

  function faz(id: string, dito = false): void {
    const x = achaIdeia(id); if (agora || !x) return; const quem = amigoDe(x); let ok = false; vitrine = vitrine.filter((v) => v !== id);
    m.palquinho(['capi', ...(quem ? [quem] : [])], async (p: Palco) => { const c = agora = new Junto(p, x, { fala: jeito, amigo: quem || 'ovelha', dito }); try { await c.faz(); ok = true; } finally { c.limpa(); agora = null; } }, () => { if (ok) fimJunto(x); else volta(); });
  }
  const amigoDe = (x: Ideia): Voz | '' => (['abraco', 'obrigado', 'elogio', 'novidade'].includes(x.id) ? saco('jt_amigo', (['ovelha', 'coelho', 'leao', 'jumento'] as Voz[]).filter((_, i) => nivel(e.xp) >= [1, 3, 5, 8][i])) : '');
  const volta = (): void => { m.fechaJanela(); m.cortina(() => m.sai()); };
  function fimJunto(x: Ideia): void {
    const cheio = fezJunto(e, x.id), a = e.amiga, q = paga(e, 'junto') + (cheio ? POTE_VALE : 0); m.umaVez('junto'); if (x.id === 'agua') m.bebeu(); m.alegra(8); m.premio(cheio ? 12 : 4, q, cheio ? 'pote' : 'junto'); m.salva(); m.pinta(); som.brilho();
    cartao(`<h2>${cheio ? 'Pote cheio!' : 'Fizemos juntos!'}</h2><img class="am-foto" src="${fotoDe(x.id)}" alt="">${pote(a.fez.length)}<p>${cheio ? 'Cinco cuidados hoje. Amanhã tem outro pote!' : a.fez.length < POTE ? `Mais ${POTE - a.fez.length} e o pote fica cheio.` : 'Você cuida muito bem de nós dois!'}</p>${q ? `<div class="am-ganhos">${MOEDA}<b>${q}</b></div>` : ''}`, 'Mais uma', () => { m.fechaJanela(); m.cortina(() => { m.sai(); setTimeout(() => lista(true), 60); }); });
    if (cheio) void m.fala(jeito('jt_pote'), 'capi');
  }
  function cartao(dentro: string, mais = '', f?: () => void): void {
    const j = $('#janela'); j.className = 'on'; j.innerHTML = `<div class="cartao am-fim">${dentro}<div class="am-botoes"><button class="acao verde" id="am-ok"><span>Voltar</span></button>${mais ? `<button class="acao azul" id="am-mais"><span>${mais}</span></button>` : ''}</div></div>`;
    $('#am-ok').onclick = () => { som.toque(); volta(); }; if (f) $('#am-mais').onclick = () => { som.toque(); f(); };
  }

  /** A conversa do dia; `soCaso`: só uma situação com os amigos. */
  function dia(soCaso = false, pede = ''): void {
    if (agora || (!soCaso && conversou(e))) return; const a = hojeDela(e), idade = faixaDe(e), id = pede || saco('am_caso', casosDe(idade).map((x) => x.id)), caso: Caso = CASOS.find((x) => x.id === id)!, f = fase(e.xp); a.viu = true; let ok = false, moedas = 0, fez = false, serio = false;
    const novo = (): string => { const l = DESAFIOS.filter((x) => x.idade <= idade).map((x) => x.id); return saco('am_desafio', l); };
    m.palquinho(['capi', ...elencoDo(caso)], async (p: Palco) => {
      const c = agora = new Dia(p, {
        fase: f, opcoes: f === 0 && idade === 0 ? 2 : 3, escola: diaDeAula(), caso, cobra: cobra(e), desafio: a.des && !cobra(e) ? '' : 'novo', fala: jeito, sorteia: novo,
        sentiu: (s, o) => { contou(e, s, o); m.salva(); }, recado: () => { a.recado = diaDe(); m.salva(); }, parou: () => { serio = true; },
        cumpriu: (sim) => { if (sim) { a.des = a.desDia = ''; a.foi++; fez = true; moedas += paga(e, 'desafio'); } else a.desDia = diaDe(); m.salva(); }, aceitou: (d) => { a.des = d; a.desDia = diaDe(); m.salva(); }, resolveu: (bem) => { if (bem) a.bem++; m.salva(); },
      });
      try { await (soCaso ? c.so() : c.faz()); ok = true; } finally { c.limpa(); agora = null; }
    }, () => {
      if (!ok) { volta(); return; }
      const motivo = soCaso ? 'caso' : 'conversa', q = moedas + (serio ? 0 : paga(e, motivo)); m.umaVez(motivo); m.alegra(20); if (q) m.premio(soCaso ? 8 : 18, q, motivo); m.salva(); m.pinta(); if (serio) { volta(); return; } som.brilho(); const s = SENTE.find((x) => x.id === e.amiga.dias[diaDe()]?.s), d = DESAFIOS.find((x) => x.id === a.des);
      cartao(`<h2>${soCaso ? 'Que bom amigo!' : 'Obrigad' + (e.sexo === 'menino' ? 'o' : 'a') + ' por contar!'}</h2><img class="am-foto" src="${soCaso ? `./fotos/am_${caso.op[0][0]}.webp` : s!.foto}" alt="">${fez ? '<p>Desafio cumprido!</p>' : ''}${!soCaso && d ? `<div class="am-desafio"><img src="${d.foto}" alt=""><span><small>Desafio de amanhã</small><strong>${d.nome}</strong></span></div>` : ''}${q ? `<div class="am-ganhos">${MOEDA}<b>${q}</b></div>` : ''}`, soCaso ? 'Mais uma' : '', soCaso ? () => { m.fechaJanela(); m.cortina(() => { m.sai(); setTimeout(() => m.emCasa(() => dia(true)), 700); }); } : undefined);
    });
  }

  /** Hora de ela chamar? Primeiro a conversa do dia, uma vez; depois uma coisa para fazer junto. Devolve se chamou. */
  function chama(): boolean {
    if (!m.solto || agora) return false; const a = hojeDela(e);
    if (jaDa() && !a.viu && !conversou(e)) { a.viu = true; m.salva(); m.pergunta('./fotos/am_conversa.webp', jeito('am_oi'), 'Vamos!', 'Agora não', (v) => { if (v) m.emCasa(() => dia()); }); return true; }
    if (a.chamou >= CHAMA) return false; const h = horas(), l = IDEIAS.filter((x) => combina(x, h) && !a.fez.includes(x.id)).map((x) => `jt_${x.id}`); if (!l.length) return false;
    a.chamou++; m.salva(); convida(saco('jt_ideia', IDEIAS.map((x) => `jt_${x.id}`), (x) => l.includes(x)).slice(3)); return true;
  }
  function convida(id: string): void { m.pergunta(fotoDe(id), `jt_${id}`, 'Vamos!', 'Agora não', (v) => { if (v) m.emCasa(() => faz(id, true)); }); }
  return { faz, dia, lista, chama, convida, get agora() { return agora; } };
}
