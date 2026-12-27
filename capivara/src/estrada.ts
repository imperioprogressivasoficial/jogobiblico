/**
 * A estrada da vida: em que nível cada lugar da cidade abre e o que chega em cada idade.
 * Casa, igreja, escola, mercado e parquinho estão sempre abertos. Quem já jogava antes das travas não perde nada (`livres`).
 */
import './estrada.css';
import { querMexer } from './academia/energia';
import { FASES, comeco, nivel, type Estado } from './dados';
import { I } from './icones';
import type { Predio } from './vila';

/** O nível em que cada lugar abre. Quem não está aqui nunca fecha. */
export const ABRE: Partial<Record<Predio, number>> = { atelie: 2, roupas: 2, academia: 2, praia: 3, shopping: 4, cinema: 5, hospital: 6, carros: 10 };
/** O nome do lugar numa frase ("O cinema abriu!"). */
export const LUGAR_ABERTO: Partial<Record<Predio, [nome: string, frase: string, oque: string]>> = {
  atelie: ['Ateliê', 'O ateliê', 'Criar as minhas roupas'], roupas: ['Loja de Roupas', 'A loja de roupas', 'Provar roupas novas'], academia: ['Academia', 'A academia', 'Correr, pedalar e pular corda'],
  praia: ['Praia', 'A praia', 'Fazer castelo e surfar'], shopping: ['Shopping', 'O shopping', 'Sorvete, brinquedos e lojas'], cinema: ['Cinema', 'O cinema', 'Ver filme com pipoca'],
  hospital: ['Hospital', 'O hospital', 'Visitar os amigos doentinhos'], carros: ['Loja de Carros', 'A loja de carros', 'Escolher um carro só meu'],
};
/** Outras novidades grandes que não são um prédio. */
const MAIS: { nivel: number; nome: string; foto: string }[] = [
  { nivel: 5, nome: 'Minha barraquinha', foto: 'b_t1' }, { nivel: 5, nome: 'Missão dos piratas', foto: 'q_pi_mapa' }, { nivel: 7, nome: 'Vender no parque', foto: 'b_pipoca' }, { nivel: 9, nome: 'Vender na praia', foto: 'b_coco' },
];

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

export interface MesaEstrada { e: Estado; fotos: Record<string, string>; retratoFase(i: number): string; nomeFase(i: number): string }
const foto = (fotos: Record<string, string>, p: string) => fotos[`pr_${p}`] ?? '';
/** Quanto da caminhada até o nível `n` já foi andado, de 0 a 1. */
const andou = (e: Estado, n: number): number => Math.min(1, e.xp / comeco(n));

/** O cartão do lugar que ainda não abriu: o que tem lá dentro, quanto falta e como chegar. */
export function cartaoTranca(e: Estado, fotos: Record<string, string>, p: Predio): string {
  const n = trancado(e, p), falta = n - nivel(e.xp), [nome, , oque] = LUGAR_ABERTO[p]!;
  return `<div class="cartao tranca"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${nome}</h2><div class="vitrine"><img src="${foto(fotos, p)}" alt=""><b>${I.cadeado}</b></div>
    <p>${oque}</p><div class="falta"><i><u style="width:${Math.max(5, andou(e, n) * 100)}%"></u></i><strong>Abre no nível ${n}</strong><span>${falta > 1 ? `Faltam ${falta} níveis` : 'Falta só 1 nível!'}</span></div>
    <button class="acao verde" id="b-missoes"><span>Ver as missões</span></button></div>`;
}
/** As três idades: escolhida uma, mostra tudo o que chega nela. */
export function telaEstrada({ e, fotos, retratoFase, nomeFase }: MesaEstrada, qual: number): string {
  const eu = nivel(e.xp), agora = eu >= FASES[2].nivel ? 2 : eu >= FASES[1].nivel ? 1 : 0, [de, ate] = [FASES[qual].nivel, FASES[qual + 1]?.nivel ?? 999];
  const l = [
    ...(qual ? [] : [{ nivel: 1, nome: 'Parquinho', foto: fotos.pr_parque ?? '', p: '' }, { nivel: 1, nome: 'Escola', foto: fotos.pr_escola ?? '', p: '' }]),
    ...(Object.keys(ABRE) as Predio[]).map((p) => ({ nivel: ABRE[p]!, nome: LUGAR_ABERTO[p]![0], foto: foto(fotos, p), p: p as string })),
    ...MAIS.map((m) => ({ ...m, foto: fotos[m.foto] ?? '', p: '' })),
  ].filter((x) => x.nivel >= de && x.nivel < ate).sort((a, b) => a.nivel - b.nivel);
  return `<div class="estrada"><div class="idades">${FASES.map((f, i) => `<button data-era="${i}" class="${i === agora ? 'agora' : i > agora ? 'falta' : ''}" aria-pressed="${i === qual}"><img src="${retratoFase(i)}" alt=""><strong>${nomeFase(i)}</strong><span>${i > agora ? `Nível ${f.nivel}` : i === agora ? 'Agora' : 'Já fui'}</span></button>`).join('')}</div>
    <div class="abre">${l.map((x) => { const ok = eu >= x.nivel || (!!x.p && !trancado(e, x.p)); return `<div class="${ok ? 'ok' : ''}"><img src="${x.foto}" alt=""><strong>${x.nome}</strong><span>${ok ? 'Aberto' : `${I.cadeado}Nível ${x.nivel}`}</span></div>`; }).join('')}</div></div>`;
}
