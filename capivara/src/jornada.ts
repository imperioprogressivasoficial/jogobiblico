/** A jornada: missões de cada dia, estrelas que nunca se perdem e o mapa do que chega em cada nível. */
import { convite, selo } from './missoes/dados';
import './jornada.css';
import { querMexer } from './academia/energia';
import { BRINQUEDOS } from './shopping/brinquedos';
import { MISSAO, presenteNivel } from './dinheiro';
import { AMIGOS, FASES, NIVEL_MAX, VEICULOS, VERSICULOS, nivel, type Estado } from './dados';
import { CADA, TROFEUS_NIVEL, bauEspera, fotoTrofeu, ganhos } from './premios';

export interface Missao { id: string; nome: string; quantas: number; foto: string; conta: RegExp; desde?: number }
/** `conta`: os acontecimentos que valem. Com mais de uma, cada acontecimento diferente vale um. */
const MISSOES: Missao[] = [
  { id: 'comidas', nome: 'Me dar 3 comidas diferentes', quantas: 3, foto: 'fome', conta: /^come_/ },
  { id: 'agua', nome: 'Me dar água', quantas: 1, foto: 'agua', conta: /^bebeu$/ },
  { id: 'banho', nome: 'Me deixar limpinha', quantas: 1, foto: 'banho', conta: /^limpou$/ },
  { id: 'dentes', nome: 'Escovar meus dentes', quantas: 1, foto: 'escova', conta: /^escovou$/ },
  { id: 'orar', nome: 'Orar comigo', quantas: 1, foto: 'orar', conta: /^orou$/ },
  { id: 'dormir', nome: 'Me botar para dormir', quantas: 1, foto: 'sono', conta: /^dormiu$/ },
  { id: 'laranjas', nome: 'Brincar no quintal', quantas: 1, foto: 'quintal', conta: /^jogou/ },
  { id: 'brinquedos', nome: 'Brincar no quarto', quantas: 1, foto: 'quarto', conta: /^brinquedo_/ },
  { id: 'historia', nome: 'Ouvir uma história na igreja', quantas: 1, foto: 'conversar', conta: /^historia_/, desde: 2 },
  { id: 'cantar', nome: 'Cantar na igreja', quantas: 1, foto: 'cantar', conta: /^musica$/, desde: 2 },
  { id: 'aula', nome: 'Aprender na escola', quantas: 1, foto: 'luz', conta: /^(conta|letra|hora|troco)$/ },
  { id: 'parque', nome: 'Ir em 2 brinquedos do parque', quantas: 2, foto: 'q_gangorra', conta: /^parque_/, desde: 2 },
  { id: 'horta', nome: 'Colher na horta', quantas: 1, foto: 'h_cesta', conta: /^horta_colheu$/ },
  { id: 'treino', nome: 'Treinar na academia', quantas: 1, foto: 'a_esteira', conta: /^academia_/, desde: 2 },
  { id: 'praia', nome: 'Fazer 2 brincadeiras na praia', quantas: 2, foto: 'q_castelo', conta: /^praia_/, desde: 3 },
  { id: 'sorvete', nome: 'Tomar sorvete no shopping', quantas: 1, foto: 's_sorvete', conta: /^sorvete$/, desde: 4 },
  { id: 'ajudar', nome: 'Ajudar um amigo', quantas: 1, foto: 'abraco', conta: /^ajuda_/, desde: 3 },
  { id: 'passear', nome: 'Visitar 3 lugares da cidade', quantas: 3, foto: 'vila', conta: /^foi_(?!cozinha|banho|quarto|quintal|horta|vila)/ },
  { id: 'barraca', nome: 'Vender na minha barraca', quantas: 1, foto: 'b_t1', conta: /^venda_/, desde: 5 },
  { id: 'cinema', nome: 'Ver um filme no cinema', quantas: 1, foto: 'pr_cinema', conta: /^cinema$/, desde: 6 },
  { id: 'hospital', nome: 'Visitar os amigos no hospital', quantas: 1, foto: 'pr_hospital', conta: /^hospital$/, desde: 8 },
  { id: 'viagem', nome: 'Viajar de avião', quantas: 1, foto: 'pr_aeroporto', conta: /^viagem$/, desde: 15 },
  { id: 'lua', nome: 'Ir de foguete até a Lua', quantas: 1, foto: 'pr_foguete', conta: /^lua$/, desde: 25 },
  { id: 'doar', nome: 'Ajudar um lugar de todo mundo', quantas: 1, foto: 'pr_hospital', conta: /^doou_/, desde: 12 },
  { id: 'obra', nome: 'Trabalhar na obra da Rua Nova', quantas: 1, foto: 'cs_chale', conta: /^obra$/, desde: 14 },
  { id: 'arrumar', nome: 'Deixar um cômodo brilhando', quantas: 1, foto: 'm_estrela', conta: /^arrumou_/, desde: 2 },
  { id: 'bonita', nome: 'Me maquiar', quantas: 1, foto: 'm_batom', conta: /^maquiou$/, desde: 4 },
];
const dia = () => new Date().toLocaleDateString('pt-BR');
const hoje = (e: Estado) => (e.hoje.dia === dia() ? e.hoje : (e.hoje = { dia: dia(), feitos: [] }));
/** O caderninho do dia (começa vazio todo dia). */
export const doDia = hoje;
/** As três de hoje: mudam todo dia e são as mesmas o dia inteiro. */
export function deHoje(e: Estado): Missao[] {
  const h = hoje(e);
  if (!h.missoes) {
    const pode = MISSOES.filter((m) => nivel(e.xp) >= (m.desde ?? 1));
    let s = [...h.dia].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);
    h.missoes = querMexer(e) ? ['treino'] : []; // quando ela precisa se mexer, a academia é a primeira
    while (h.missoes.length < 3) { s = (s * 7919 + 13) % 100003; const m = pode[s % pode.length]; if (!h.missoes.includes(m.id)) h.missoes.push(m.id); }
  }
  return h.missoes.map((id) => MISSOES.find((m) => m.id === id)!).filter(Boolean);
}
const vistos = (e: Estado, m: Missao) => new Set([...(hoje(e).viu ?? []), ...hoje(e).feitos].filter((x) => m.conta.test(x))).size;
export const feita = (e: Estado, m: Missao) => vistos(e, m) >= m.quantas;
export const pegou = (e: Estado, m: Missao) => hoje(e).feitos.includes(`missao_${m.id}`);
/** Quem quer saber de cada coisa que acontece, mesmo repetida no dia (a casa que suja). */
export const aoVer: ((id: string) => void)[] = [];
/** Anota um acontecimento do dia que ainda não fica guardado em `feitos`. */
export function viu(e: Estado, id: string): void { for (const f of aoVer) f(id); const l = (hoje(e).viu ??= []); if (!l.includes(id)) l.push(id); }
export const prontas = (e: Estado) => deHoje(e).filter((m) => feita(e, m));
export const temPremio = (e: Estado) => prontas(e).some((m) => !pegou(e, m));

/** Presentes por juntar estrelas (uma por missão). Ninguém perde estrela por faltar um dia. */
export const TROFEUS = [5, 15, 30, 60, 100, 150, 220, 300, 400, 500];
const CAPITULOS = ['Primeiros passos', 'Nossa rua', 'Coração que ajuda', 'Grandes passeios', 'Mãos que constroem', 'Luz do mundo', 'Sementes do bem', 'Olhos curiosos', 'Amigos de verdade', 'Mesa para todos', 'Coração sincero', 'Depois da chuva', 'Subindo a montanha', 'Esperança firme', 'Campo de trigo', 'Vento de paz', 'Todos têm lugar', 'Casa da sabedoria', 'Passos de fé', 'Amor sem fim'];
/** Um versículo no fim de cada capítulo do mapa. */
const LUZ = [6, 0, 5, 4, 3, 1, 18, 7, 13, 11, 9, 17, 8, 15, 12, 16, 10, 14, 2, 21].map((i) => VERSICULOS[i]);

export interface MesaJornada { e: Estado; foto(id: string): string; fotos: Record<string, string>; retratoFase(i: number): string; roupas(n: number): { nome: string; foto?: string }[]; /** Joguinhos que abrem neste nível. */ jogos?(n: number): { nome: string; foto: string }[]; moeda: string; /** Põe a foto das roupas do mapa conforme elas aparecem na tela. */ veste(j: HTMLElement): void }
export function telaMissoes({ e, foto, fotos, moeda }: MesaJornada): string {
  const l = deHoje(e), n = e.estrelas, alvo = TROFEUS.find((t) => t > n), de = [0, ...TROFEUS].filter((t) => t <= n).pop()!;
  return `<div class="jornada">${convite(e)}<div class="missoes">${l.map((m) => { const v = Math.min(m.quantas, vistos(e, m)), ok = feita(e, m), ja = pegou(e, m);
    return `<div class="${ja ? 'ja' : ok ? 'ok' : ''}"><img src="${fotos[m.foto] ?? foto(m.foto)}" alt=""><span><strong>${m.nome}</strong>${m.quantas > 1 ? `<i><u style="width:${(v / m.quantas) * 100}%"></u></i>` : ''}</span>${ja ? '<b class="feito" aria-label="Feita">✓</b>' : ok ? `<button class="acao verde" data-pega="${m.id}"><span>Pegar</span></button>` : `<em>${moeda}${MISSAO}</em>`}</div>`; }).join('')}</div>
    <div class="estrelas"><b>★ ${n}</b><i><u style="width:${alvo ? Math.max(4, ((n - de) / (alvo - de)) * 100) : 100}%"></u></i><b>${alvo ? `★ ${alvo}` : ''}</b></div>
    <p>${l.every((m) => pegou(e, m)) ? 'Tudo feito! Amanhã tem missão nova.' : alvo ? `Cada missão vale uma estrela. Com ${alvo} estrelas tem presente!` : 'Você pegou todos os presentes de estrela!'}</p></div>`;
}
const ALTO = 86;
const lado = (n: number) => 48 + Math.round(17 * Math.sin(n * 1.05));
export function telaMapa({ e, fotos, retratoFase, roupas, jogos }: MesaJornada): string {
  const eu = nivel(e.xp), fim = NIVEL_MAX, meus = ganhos(e), espera = bauEspera(e);
  let y = 0, risco = '', html = '';
  for (let n = 1; n <= fim; n++) {
    if ((n - 1) % 5 === 0 && CAPITULOS[(n - 1) / 5]) { const c = (n - 1) / 5; html += `<h3 style="top:${y}px">${CAPITULOS[c]}</h3>`; y += 40; }
    const chega: [string, string][] = [];
    if (n % CADA === 0) chega.push([fotoTrofeu(n), TROFEUS_NIVEL[n / CADA - 1][0]]);
    const f = FASES.findIndex((x) => x.nivel === n);
    if (f > 0) chega.push([retratoFase(f), FASES[f][e.sexo]]);
    for (const a of AMIGOS) if (a.nivel === n) chega.push([`./amigos/${a.id}.webp`, a.nome]);
    // com muitos joguinhos no mesmo nível, um quadrinho só: assim o carro e o brinquedo novo também aparecem
    const novos = jogos?.(n) ?? [];
    if (novos.length > 1) chega.push([novos[0].foto, `${novos.length} joguinhos`]); else for (const q of novos) chega.push([q.foto, q.nome]);
    for (const b of BRINQUEDOS) if (b.nivel === n) chega.push([fotos[`br_${b.id}`] ?? fotos.s_brinquedo ?? '', b.nome]);
    for (const v of VEICULOS) if (v.nivel === n) chega.push([fotos[`v_${v.id}`] ?? '', v.nome]);
    const r = roupas(n);
    if (r.length && (chega.length || r.length > 2 || (r.length > 1 && r.some((x) => x.nome.length > 23)))) chega.push([r.find((x) => x.foto)?.foto ?? '', r.length > 1 ? `${r.length} roupas` : r[0].nome]);
    else for (const x of r) chega.push([x.foto ?? '', x.nome]);
    const x = lado(n), m = y + ALTO / 2 - 6;
    risco += `${n === 1 ? 'M' : 'L'}${x} ${m}`;
    html += `<div class="passo ${n < eu ? 'foi' : n === eu ? 'aqui' : 'vem'}" style="top:${y}px;--x:${x}px"><b>${n}</b>${selo(e, n)}<span>${chega.slice(0, 3).map(([i, t]) => `<i>${i.startsWith('peca:') ? `<img data-peca="${i.slice(5)}" alt="">` : i ? `<img src="${i}" alt="" loading="lazy">` : ''}<small>${t}</small></i>`).join('') || `<i class="so"><small>${n === 1 ? 'Começo da jornada' : `+ ${presenteNivel(n)} moedas`}</small></i>`}</span></div>`;
    y += ALTO;
    if (n % 5 === 0 && LUZ[n / 5 - 1]) { const [t, ref] = LUZ[n / 5 - 1]; html += `<blockquote class="${n < eu ? '' : 'vem'}" style="top:${y}px">${n < eu ? `${t} <cite>${ref}</cite>` : 'Um versículo espera aqui'}</blockquote>`; y += 72; }
  }
  return `<div class="jornada"><button class="estantinha${espera ? ' espera' : ''}" id="b-estante"><img src="${espera ? fotos.d_bau ?? '' : fotoTrofeu(Math.max(1, meus) * CADA)}" alt=""><strong>${espera ? 'Tem baú para abrir!' : 'Meus troféus'}</strong><em>${meus} de ${TROFEUS_NIVEL.length}</em></button><div class="mapa"><div style="height:${y}px"><svg style="width:100px;height:${y}px" viewBox="0 0 100 ${y}" aria-hidden="true"><path d="${risco}"/></svg>${html}</div></div></div>`;
}
