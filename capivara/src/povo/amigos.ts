/** Meus amigos: quem ela conhece na cidade, o tamanho de cada amizade e o que cada um lembra. */
import type { Estado } from '../dados';
import { nivel } from '../dados';
import { BAIRROS } from '../vila';
import { coracoes } from './conto';
import { GENTE, rosto } from './gente';
import { LEMBRANCAS } from './lembrancas';
import { ABRE, CAPITULOS, DA_HISTORIA, NOME_AMIZADE, amizade, caminho, capitulo, tarefa } from './memoria';

const GUARDA = { abraco: 'Lembra do abraço que você deu.', ora: 'Lembra da oração de vocês.', forca: 'Lembra da força que você deu.' };
export interface MesaAmigos { e: Estado; toque(): void; fecha(): void; /** Leva até o bairro dele. */ leva(bairro: number): void; fechar: string; /** A porta das casas dos amigos (visitas.ts). */ visitas?: { botao(): string; liga(j: HTMLElement): void } | null }
/** Alguém está esperando para contar uma coisa? */
export const temNovidade = (e: Estado): boolean => DA_HISTORIA.some((id) => capitulo(e, id) > 0 || tarefa(e, id) > 0);
export function abreAmigos(m: MesaAmigos): void {
  const { e } = m, j = document.querySelector<HTMLElement>('#janela')!, nv = nivel(e.xp);
  const l = DA_HISTORIA.map((id) => ({ id, g: GENTE.find((q) => q.id === id)!, l: e.lacos[id], c: capitulo(e, id), t: tarefa(e, id), preso: nv < ABRE[id] && !e.lacos[id]?.n }));
  // quem está esperando vem na frente, depois as maiores amizades
  l.sort((a, b) => +!!(b.c || b.t) - +!!(a.c || a.t) || +!!b.t - +!!a.t || +a.preso - +b.preso || (b.l?.a ?? 0) - (a.l?.a ?? 0) || ABRE[a.id] - ABRE[b.id]);
  const feitas = l.filter((q) => q.l?.c === CAPITULOS).length;
  j.className = 'on';
  j.innerHTML = `<div class="cartao vizinhos"><button class="redondo fechar" aria-label="Fechar">${m.fechar}</button><h2>Meus amigos</h2><p>${feitas ? `${feitas} de ${l.length} histórias completas` : 'Cada amigo tem uma história para contar'}</p>${m.visitas?.botao() ?? ''}<ul>${l.map(({ id, g, l: q, c, t, preso }) => {
    const h = amizade(q), n = q?.c ?? 0;
    const diz = preso ? `Conta a história no nível ${ABRE[id]}` : t ? 'Precisa da sua ajuda para contar o resto' : c ? (n ? 'Quer contar o resto da história!' : 'Quer contar uma coisa para você!') : n === CAPITULOS ? `${LEMBRANCAS[id].nome} está na rua` : `Mora em ${BAIRROS[g.bairro].nome}`;
    return `<li class="${preso ? 'preso' : ''}${c || t ? ' quer' : ''}"><button data-b="${g.bairro}" aria-label="Visitar ${g.nome}"><img src="${rosto(id)}" alt="" loading="lazy" draggable="false"><span><strong>${g.nome}</strong>${coracoes(h)}<small>${h ? NOME_AMIZADE[h] : preso ? '' : NOME_AMIZADE[0]}</small><em>${diz}</em>${q?.g ? `<em class="guarda">${GUARDA[q.g]}</em>` : ''}</span><i class="barra"><u style="width:${Math.round(caminho(q) * 100)}%"></u></i></button></li>`;
  }).join('')}</ul></div>`;
  j.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.toque(); m.fecha(); }; m.visitas?.liga(j);
  j.querySelectorAll<HTMLElement>('[data-b]').forEach((b) => { b.onclick = () => { m.toque(); m.fecha(); m.leva(+b.dataset.b!); }; });
}
