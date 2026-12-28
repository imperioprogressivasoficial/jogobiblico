/**
 * A estrada da vida: em que nível cada lugar da cidade abre e o que chega em cada idade.
 * Casa, igreja, escola, mercado e parquinho estão sempre abertos. Quem já jogava antes das travas não perde nada (`livres`).
 */
import { MORADIAS } from './lar/dados';
import { PASSEIOS } from './passeios/dados';
import { EPOCAS as VIAGENS_TEMPO } from './tempo/dados';
import { LISTA_CASAS, LISTA_LOTES, LISTA_LUGARES, LOTES, LUGARES, PLANTAS_CASA } from './casas/dados';
import './estrada.css';
import { querMexer } from './academia/energia';
import { CAPITULOS } from './ajudas';
import { AMIGOS, FASES, VEICULOS, comeco, nivel, type Estado } from './dados';
import { RECEITAS } from './receitas/dados';
import { I } from './icones';
import { JEITOS, LISTA_POSTOS, NOME_AJUDANTE, POSTOS } from './negocio/dados';
import { CADA, TROFEUS_NIVEL, fotoTrofeu } from './premios';
import type { Predio } from './vila';

/** O nível em que cada lugar abre. Quem não está aqui nunca fecha. */
export const ABRE: Partial<Record<Predio, number>> = { atelie: 2, roupas: 2, academia: 2, praia: 3, shopping: 4, cinema: 6, hospital: 8, carros: 10, tempo: 13, aeroporto: 15, foguete: 25 };
/** O nome do lugar numa frase ("O cinema abriu!"). */
export const LUGAR_ABERTO: Partial<Record<Predio, [nome: string, frase: string, oque: string]>> = {
  atelie: ['Ateliê', 'O ateliê', 'Criar as minhas roupas'], roupas: ['Loja de Roupas', 'A loja de roupas', 'Provar roupas novas'], academia: ['Academia', 'A academia', 'Correr, pedalar e pular corda'],
  praia: ['Praia', 'A praia', 'Fazer castelo e surfar'], shopping: ['Shopping', 'O shopping', 'Sorvete, brinquedos e lojas'], cinema: ['Cinema', 'O cinema', 'Ver filme com pipoca'],
  hospital: ['Hospital', 'O hospital', 'Visitar os amigos doentinhos'], carros: ['Loja de Carros', 'A loja de carros', 'Escolher um carro só meu'],
  aeroporto: ['Aeroporto', 'O aeroporto', 'Viajar de avião pelo mundo'], foguete: ['Estação de Foguete', 'A estação de foguete', 'Ir de foguete até a Lua'],
  tempo: ['Máquina do Tempo', 'A máquina do tempo', 'Viajar para outras épocas'],
};
/** As épocas da vida, do nível 1 ao 100. As três primeiras são as idades em que o corpo dela muda (FASES). */
export const EPOCAS: { nivel: number; menina: string; menino: string }[] = [
  ...FASES, { nivel: 20, menina: 'Trabalhadora', menino: 'Trabalhador' }, { nivel: 35, menina: 'Viajante', menino: 'Viajante' }, { nivel: 50, menina: 'Construtora', menino: 'Construtor' }, { nivel: 70, menina: 'Professora', menino: 'Professor' }, { nivel: 90, menina: 'Luz do mundo', menino: 'Luz do mundo' },
];
export const epocaDe = (n: number): number => EPOCAS.reduce((a, x, i) => (n >= x.nivel ? i : a), 0);
interface Marco { nivel: number; nome: string; foto: string; p?: Predio }
/** Tudo o que chega ao longo da vida, na ordem dos níveis. */
export function marcos({ e, fotos, jogos }: Pick<MesaEstrada, 'e' | 'fotos' | 'jogos'>): Marco[] {
  const l: Marco[] = [
    { nivel: 1, nome: 'Escola', foto: fotos.pr_escola ?? '' }, { nivel: 1, nome: 'Parquinho', foto: fotos.pr_parque ?? '' }, { nivel: 1, nome: 'Igreja', foto: fotos.pr_igreja ?? '' },
    ...(Object.keys(ABRE) as Predio[]).map((p) => ({ nivel: ABRE[p]!, nome: LUGAR_ABERTO[p]![0], foto: foto(fotos, p), p })),
    ...AMIGOS.filter((a) => a.nivel > 1).map((a) => ({ nivel: a.nivel, nome: a.nome, foto: `./amigos/${a.id}.webp` })),
    ...VEICULOS.map((v) => ({ nivel: v.nivel, nome: v.nome, foto: fotos[`v_${v.id}`] ?? '' })),
    { nivel: 5, nome: 'Minha barraca', foto: fotos.b_t1 ?? '' }, { nivel: 5, nome: 'Piratas', foto: fotos.q_pi_mapa ?? '' }, { nivel: 7, nome: 'Visitar os amigos', foto: './amigos/ovelha.webp' }, { nivel: 7, nome: 'Vender no parque', foto: fotos.b_pipoca ?? '' }, { nivel: 9, nome: 'Vender na praia', foto: fotos.b_coco ?? '' },
    ...LISTA_POSTOS.flatMap((p) => POSTOS[p].gente.map((q, i) => ({ nivel: POSTOS[p].nivel + JEITOS[i].depois, nome: NOME_AJUDANTE[q], foto: `./amigos/g_${q}.webp` }))),
    ...LISTA_LOTES.map((x) => ({ nivel: LOTES[x].nivel, nome: LOTES[x].nome, foto: fotos.cs_chale ?? '' })), ...LISTA_CASAS.slice(1).map((x) => ({ nivel: PLANTAS_CASA[x].nivel, nome: PLANTAS_CASA[x].nome, foto: fotos[`cs_${x}`] ?? '' })),
    ...LISTA_LUGARES.map((x) => ({ nivel: LUGARES[x].nivel, nome: `Comprar: ${LUGARES[x].nome}`, foto: fotos[`pr_${x}`] ?? '' })),
    ...PASSEIOS.map((p) => ({ nivel: p.nivel, nome: `Passeio: ${p.nome}`, foto: `./passeios/${p.id}.webp` })),
    ...VIAGENS_TEMPO.map((p) => ({ nivel: p.nivel, nome: `Viagem no tempo: ${p.nome}`, foto: `./tempo/${p.id}.webp` })),
    ...MORADIAS.slice(1).map((m) => ({ nivel: m.nivel, nome: m.nome, foto: `./lar/${m.id}_0.webp` })),
    ...CAPITULOS.slice(1).map((c) => ({ nivel: c.nivel, nome: c.nome, foto: './arte/i/abraco.webp' })),
    ...RECEITAS.map((r) => ({ nivel: r.nivel, nome: `Receita: ${r.nome}`, foto: fotos[`rc_${r.id}`] ?? '' })),
    ...TROFEUS_NIVEL.map(([nome], i) => ({ nivel: (i + 1) * CADA, nome: `Troféu ${nome}`, foto: fotoTrofeu((i + 1) * CADA) })),
  ];
  for (let n = 2; n <= 12; n++) { const q = jogos?.(n) ?? []; if (q.length) l.push({ nivel: n, nome: q.length > 1 ? `${q.length} joguinhos` : q[0].nome, foto: q[0].foto }); }
  return l.sort((a, b) => a.nivel - b.nivel);
}

/** O nível que falta alcançar para entrar (0: está aberto). */
export function trancado(e: Estado, p: string): number {
  const n = ABRE[p as Predio];
  if (!n || nivel(e.xp) >= n || e.livres.includes(p)) return 0;
  // a academia abre quando ela precisa se mexer, e o hospital quando ela está dodói
  if ((p === 'academia' && querMexer(e)) || (p === 'hospital' && e.saude.mal)) return 0;
  return n;
}
/** Os lugares que abrem quando ela chega no nível `n`. */
export const abrem = (e: Estado, n: number): Predio[] => (Object.keys(ABRE) as Predio[]).filter((p) => ABRE[p] === n && !e.livres.includes(p));

export interface MesaEstrada { e: Estado; fotos: Record<string, string>; retratoFase(i: number): string; /** Joguinhos que abrem neste nível. */ jogos?(n: number): { nome: string; foto: string }[] }
const foto = (fotos: Record<string, string>, p: string) => fotos[p === 'praia' ? 'q_castelo' : `pr_${p}`] ?? '';
/** Quanto da caminhada até o nível `n` já foi andado, de 0 a 1. */
const andou = (e: Estado, n: number): number => Math.min(1, e.xp / comeco(n));

/** O cartão do lugar que ainda não abriu: o que tem lá dentro, quanto falta e como chegar. */
export function cartaoTranca(e: Estado, fotos: Record<string, string>, p: Predio): string {
  const n = trancado(e, p), falta = n - nivel(e.xp), [nome, , oque] = LUGAR_ABERTO[p]!;
  return `<div class="cartao tranca"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${nome}</h2><div class="vitrine"><img src="${foto(fotos, p)}" alt=""><b>${I.cadeado}</b></div>
    <p>${oque}</p><div class="falta"><i><u style="width:${Math.max(5, andou(e, n) * 100)}%"></u></i><strong>Abre no nível ${n}</strong><span>${falta > 1 ? `Faltam ${falta} níveis` : 'Falta só 1 nível!'}</span></div>
    <button class="acao verde" id="b-missoes"><span>Ver as missões</span></button></div>`;
}
/** As épocas da vida: escolhida uma, mostra tudo o que chega nela. */
export function telaEstrada(m: MesaEstrada, qual: number): string {
  const { e, retratoFase } = m, eu = nivel(e.xp), agora = epocaDe(eu), [de, ate] = [EPOCAS[qual].nivel, EPOCAS[qual + 1]?.nivel ?? 999];
  const l = marcos(m).filter((x) => x.nivel >= de && x.nivel < ate);
  return `<div class="estrada"><div class="epocas">${EPOCAS.map((f, i) => `<button data-era="${i}" class="${i === agora ? 'agora' : i > agora ? 'falta' : ''}" aria-pressed="${i === qual}"><img src="${i < 3 ? retratoFase(i) : fotoTrofeu(f.nivel)}" alt=""><strong>${f[e.sexo]}</strong><span>${i > agora ? `Nível ${f.nivel}` : i === agora ? 'Agora' : 'Já fui'}</span></button>`).join('')}</div>
    <div class="abre">${l.map((x) => { const ok = eu >= x.nivel || (!!x.p && !trancado(e, x.p)); return `<div class="${ok ? 'ok' : ''}"><img src="${x.foto}" alt=""><strong>${x.nome}</strong><span>${ok ? (x.p ? 'Aberto' : 'Já chegou') : `${I.cadeado}Nível ${x.nivel}`}</span></div>`; }).join('')}</div></div>`;
}
