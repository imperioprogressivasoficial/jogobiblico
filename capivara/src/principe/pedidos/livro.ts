/** As telas dos pedidos: a página de cada lugar (carimbo, três pedidos, lembrança) e o passaporte com a prateleira. */
import type { Estado } from '../../dados';
import { quanto, paga } from '../../dinheiro';
import { I } from '../../icones';
import type { Fora, Jogo, Mesa, Nivel, Palco } from '../../jogos/nucleo';
import { saco } from '../../variar';
import { CAPITULOS, type Capitulo } from '../capitulos/lista';
import type { Lugar, PedidoId } from '../dados';
import { prepara } from '../jogos/base';
import { completo, doLugar, figura, LUGARES_LISTA, ONDE, PEDIDOS, type PedidoDele } from './lista';
import { ceuDe, LUGARES_PEDIDO } from './lugares';
import { Pedido, type Modo } from './pedido';
import './pedidos.css';

const MODO: Record<string, Modo> = { f: 'fareja', j: 'junta', g: 'guia' };
const MOEDA = '<img src="./arte/moeda.webp" alt="">';
export interface Livro {
  e: Estado; som: { toque(): void; brilho(): void; cala(): void; fimDeJogo(v: boolean): void; festa(): void };
  jogos: { fora(x: Jogo, n: Nivel, fase: number, f: Fora): Palco }; mesaJogo(): Mesa;
  arte(n: string): string; aviso(t: string): void; fechaJanela(): void; premio(xp: number, moedas: number, motivo: string): void; alegra(n: number): void; salva(): void; pinta(): void; coracoes(n: number): void; cortina(f: () => void): void; fala(id: string, quem: 'capi'): unknown;
  feita(c: Capitulo): boolean; dureza(): Nivel; /** Marca que um pedido está correndo ('' = acabou). */ marca(q: string): void; ocupado(): boolean;
  /** Sai do joguinho e volta para a casa. */ volta(): void; /** A lista das missões. */ painel(): void; /** Jogar o capítulo de novo. */ historia(c: Capitulo): void; erro(): void;
}
export function livro(x: Livro) {
  const { e, som } = x, j = document.querySelector<HTMLElement>('#janela')!, cap = (q: Lugar) => CAPITULOS.find((c) => c.id === q)!;
  const feitos = () => e.principe.pedidos, aberto = (q: Lugar) => x.feita(cap(q)), tudo = (q: Lugar) => completo(q, feitos());
  /** O carimbo: o retrato de quem mora lá dentro do anel, com o nome embaixo. Sem ganhar, só o lugar vazio. */
  const selo = (q: Lugar, classe = '') => `<span class="pd-selo ${tudo(q) ? 'tem' : ''} ${classe}">${tudo(q) ? figura(q, 'mae') : ''}<b>${ONDE[q].curto}</b></span>`;
  const liga = (q: string, f: (b: HTMLElement) => void) => j.querySelectorAll<HTMLElement>(q).forEach((b) => { b.onclick = () => { som.toque(); f(b); }; });
  const topo = (volta: () => void) => { liga('.fechar', () => x.fechaJanela()); liga('.pd-volta', volta); };
  const botoes = `<button class="redondo pd-volta" aria-label="Voltar">${I.volta}</button><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>`;

  function lugar(q: Lugar): void {
    const c = cap(q), l = doLugar(q), n = l.filter((p) => feitos().includes(p.id)).length; j.className = 'on';
    j.innerHTML = `<div class="cartao pr-cartao pr-lista pd-lugar">${botoes}<h2>${ONDE[q].curto}</h2>
      <div class="pd-capa"><img src="./principe/${q}.webp" alt="">${selo(q)}</div>
      ${l.map((p, k) => { const f = feitos().includes(p.id), preso = !f && k > 0 && !feitos().includes(l[k - 1].id); return `<button class="pr-missao${f ? ' feita' : preso ? ' presa' : ''}" data-pedido="${p.id}"${preso ? ' aria-disabled="true"' : ''}>${figura(q, p.letra)}<span><small>${p.como}</small><strong>${p.nome}</strong></span><em>${f ? '✓' : preso ? I.cadeado : `${MOEDA}${p.premio}`}</em></button>`; }).join('')}
      ${n === 3 ? '' : '<strong>Faça os três e ganhe o carimbo e:</strong>'}<div class="pd-premios">${premio(q, 'lembranca', n === 3)}${premio(q, 'chapeu', n === 3)}</div>
      <button class="texto" id="pd-historia">Jogar a história de novo</button></div>`;
    topo(() => x.painel());
    liga('[data-pedido]', (b) => { const p = l.find((y) => y.id === b.dataset.pedido)!; if (b.classList.contains('presa')) { x.aviso('Primeiro faça o pedido de cima!'); return; } x.fechaJanela(); joga(p); });
    liga('.pd-veste', () => { veste(usando() === q ? '' : q); lugar(q); });
    liga('#pd-historia', () => { x.fechaJanela(); x.historia(c); });
  }
  const usando = () => e.principe.chapeu;
  /** Um prêmio do lugar: a lembrança ou o chapéu, com o botão de vestir. */
  const premio = (q: Lugar, k: 'lembranca' | 'chapeu', tem: boolean) => `<div class="pd-lembra${tem ? ' tem' : ''}">${figura(q, k)}<strong>${ONDE[q][k]}</strong>${tem && k === 'chapeu' ? `<button class="acao ${usando() === q ? '' : 'verde'} pd-veste"><span>${usando() === q ? 'Tirar' : 'Vestir'}</span></button>` : ''}</div>`;
  /** Troca o que ele usa na cabeça ('' = a coroa). */
  function veste(q: '' | Lugar): void { e.principe.chapeu = q; x.salva(); som.brilho(); if (q) void x.fala(saco('pd_chapeu', ['pd_chapeu1', 'pd_chapeu2', 'pd_chapeu3']), 'capi'); }
  function passaporte(): void {
    const n = LUGARES_LISTA.filter(tudo).length; j.className = 'on';
    j.innerHTML = `<div class="cartao pr-cartao pr-lista pd-passa">${botoes}<h2>Passaporte</h2><strong>${n === 11 ? 'O Príncipe ajudou o mundo inteiro!' : `${n} de 11 carimbos`}</strong>
      <div class="pd-selos">${LUGARES_LISTA.map((q, i) => `<button data-lugar="${q}" class="${aberto(q) ? '' : 'preso'}" style="--g:${[-7, 5, -3, 8, -5, 3][i % 6]}deg" aria-label="${ONDE[q].curto}">${selo(q)}</button>`).join('')}</div>
      <strong>Prateleira de lembranças</strong><div class="pd-prateleira">${LUGARES_LISTA.map((q) => `<span class="${tudo(q) ? 'tem' : ''}">${figura(q, 'lembranca')}</span>`).join('')}</div>
      <strong>Chapéus do Príncipe</strong><div class="pd-chapeus"><button data-chapeu="" class="${usando() ? '' : 'usa'}" aria-label="Coroa"><img src="./principe/coroa.webp" alt=""></button>${LUGARES_LISTA.map((q) => `<button data-chapeu="${q}" class="${usando() === q ? 'usa' : tudo(q) ? '' : 'preso'}" aria-label="${ONDE[q].chapeu}">${figura(q, 'chapeu')}</button>`).join('')}</div></div>`;
    topo(() => x.painel());
    liga('[data-chapeu]', (b) => { const q = b.dataset.chapeu as '' | Lugar; if (q && !tudo(q)) { x.aviso(`Ganhe o carimbo: ${ONDE[q].curto}!`); return; } veste(q); j.querySelectorAll('[data-chapeu]').forEach((o) => o.classList.toggle('usa', o === b)); });
    liga('[data-lugar]', (b) => { const q = b.dataset.lugar as Lugar; if (aberto(q)) lugar(q); else x.aviso('Este lugar abre quando a história dele terminar!'); });
  }
  function joga(p: PedidoDele, n: Nivel = x.dureza()): void {
    if (x.ocupado()) return; x.marca(`pedido_${p.id}`); const L = LUGARES_PEDIDO[p.onde], foto = `./principe/${p.onde}.webp`;
    const g: Jogo = { id: `pedido_${p.id}`, nome: p.nome, abre: 1, foco: 50, icone: foto, cria: (q) => new Pedido(q, p.onde, MODO[p.letra]) };
    x.cortina(() => { som.cala(); void prepara(x.mesaJogo()).then(() => x.jogos.fora(g, n, 0, { ceu: ceuDe(p.onde), nevoa: L.nevoa, musica: L.musica, primeira: !feitos().includes(p.id), foto, fim: (s) => venceu(p, s), sai: () => x.cortina(() => { x.volta(); lugar(p.onde); }) })).catch(() => x.erro()); });
  }
  function venceu(p: PedidoDele, estrelas: number): void {
    const nova = !feitos().includes(p.id), antes = tudo(p.onde); let q = 0; if (nova) { feitos().push(p.id); q = p.premio; } else q = quanto(e, `jogo_pedido_${p.id}`, 8) ? paga(e, `jogo_pedido_${p.id}`, 8) : 0;
    x.premio(nova ? 25 : 5, q, 'principe'); x.alegra(nova ? 14 : 6); x.salva(); x.pinta(); som.fimDeJogo(true); const ganhou = !antes && tudo(p.onde);
    j.className = 'on brincar'; j.innerHTML = `<div class="cartao pr-cartao pd-fim"><h2>${nova ? 'Pedido atendido!' : 'Conseguiu de novo!'}</h2><div class="pd-obrigado">${figura(p.onde, 'mae', 'grande')}${figura(p.onde, p.letra, 'grande')}</div><div class="ganhou">${[0, 1, 2].map((k) => `<img src="${x.arte('m_estrela')}" class="${k < estrelas ? '' : 'falta'}" alt="">`).join('')}</div>${q ? `<div class="pr-ganho">${MOEDA}<b>+${q}</b></div>` : ''}<button class="acao verde" id="pr-ok"><span>Oba!</span></button></div>`;
    void x.fala(saco('pd_fim', ['pd_fim1', 'pd_fim2', 'pd_fim3', 'pd_fim4']), 'capi');
    const sai = () => x.cortina(() => { x.volta(); lugar(p.onde); setTimeout(() => x.coracoes(6), 400); });
    liga('#pr-ok', () => { if (ganhou) carimba(p.onde, sai); else sai(); });
  }
  /** Os três prontos: o carimbo bate na página e a lembrança aparece. */
  function carimba(q: Lugar, segue: () => void): void {
    j.innerHTML = `<div class="cartao pr-cartao pd-fim"><h2>${LUGARES_LISTA.every(tudo) ? 'Passaporte completo!' : 'Ganhou o carimbo!'}</h2><div class="pd-pagina">${selo(q, 'bate')}</div><div class="pd-premios"><div class="pd-lembra tem novo">${figura(q, 'lembranca')}<strong>${ONDE[q].lembranca}</strong></div><div class="pd-lembra tem novo">${figura(q, 'chapeu')}<strong>${ONDE[q].chapeu}</strong></div></div><button class="acao verde" id="pr-ok"><span>Guardar</span></button></div>`;
    setTimeout(() => { som.brilho(); som.festa(); }, 380); void x.fala('pd_selo', 'capi'); liga('#pr-ok', segue);
  }
  /** O botão do passaporte em cima da lista das missões, e o que aparece na linha de um capítulo pronto. */
  const botao = () => `<button class="pd-passaporte" id="pd-passaporte">${figura(LUGARES_LISTA.find(tudo) ?? 'glasgow', 'mae')}<b>Passaporte</b><small>${LUGARES_LISTA.filter(tudo).length} de 11</small></button>`;
  const linha = (c: Capitulo): string => { if (c.id === 'conserto') return ''; const n = doLugar(c.id).filter((p) => feitos().includes(p.id)).length; return n === 3 ? 'Tudo pronto aqui!' : n ? `Pedidos: ${n} de 3` : 'Tem 3 pedidos novos!'; };
  return { lugar, passaporte, botao, linha, /** Direto num pedido (os testes usam). */ pedido(id: PedidoId, n?: Nivel): void { const p = PEDIDOS.find((y) => y.id === id); if (p) joga(p, n); } };
}
