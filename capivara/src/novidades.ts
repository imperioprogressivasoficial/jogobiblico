/** Aviso de modo novo: um cartão com a figura, o nome e o botão que leva até lá. Até a criança ver, fica um botão "Novo" embaixo da mochila. */
import type { Estado } from './dados';
import type { I as Icones } from './icones';
import { NOVAS, type Novidade } from './novas';
import { RODA } from './premios';
import './novidades.css';

export interface Mesa { e: Estado; som: { toque(): void; brilho(): void }; icones: typeof Icones; nivel(): number; fala(id: string): void; salva(): void; fecha(): void; /** Nada aberto nem acontecendo agora. */ livre(): boolean; /** Leva até o modo. */ vai(id: string): void }
const figura = (n: Novidade) => (n.foto === 'roleta' ? `<i class="nv-roda">${RODA}</i>` : `<img src="${n.foto}" alt="">`);

export function novidades(m: Mesa) {
  const b = document.createElement('button');
  b.id = 'b-novidade'; b.type = 'button'; b.hidden = true; b.setAttribute('aria-label', 'Tem novidade no jogo');
  document.querySelector('#ui')!.append(b);
  // nos testes o lugar do aviso fica livre, a não ser que eles peçam `&novas`
  const calado = /[?&]teste/.test(location.search) && !/[?&]novas/.test(location.search);
  const faltam = (): Novidade[] => (m.e.aprendeu && !calado ? NOVAS.filter((n) => !m.e.novas.includes(n.id) && m.nivel() >= (n.nivel ?? 0) && (!n.principe || m.e.principe.veio)) : []);
  let avisou = false, qual = '';
  function pinta(): void {
    const n = faltam().at(-1), id = n?.id ?? '';
    if (id === qual && b.hidden === !n) return;
    qual = id; b.hidden = !n;
    if (n) b.innerHTML = `${figura(n)}<em>Novo</em>`;
  }
  /** Mostra uma por vez, da mais nova para a mais antiga. */
  function abre(): void {
    const l = faltam().reverse(), j = document.querySelector<HTMLElement>('#janela')!;
    if (!l.length) return;
    avisou = true; m.som.brilho(); m.fala('novidade');
    let k = 0;
    const mostra = () => {
      const n = l[k], ultima = k === l.length - 1;
      if (!m.e.novas.includes(n.id)) { m.e.novas.push(n.id); m.salva(); pinta(); }
      j.className = 'on novidade';
      j.innerHTML = `<div class="cartao nv-cartao"><button class="redondo fechar" aria-label="Fechar">${m.icones.fechar}</button><h2>Chegou novidade!</h2><div class="nv-foto">${figura(n)}<em>Novo</em></div><strong>${n.nome}</strong><p>${n.texto}</p><button class="acao verde" id="b-ver-nova"><span>Ver agora</span></button>${l.length > 1 ? `<div class="nv-pontos" aria-hidden="true">${l.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>` : ''}${ultima ? '' : '<button class="texto" id="b-outra-nova">Ver a outra novidade</button>'}</div>`;
      j.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.som.toque(); m.fecha(); };
      j.querySelector<HTMLElement>('#b-ver-nova')!.onclick = () => { m.som.toque(); m.fecha(); m.vai(n.id); };
      const o = j.querySelector<HTMLElement>('#b-outra-nova'); if (o) o.onclick = () => { m.som.toque(); k++; mostra(); };
    };
    mostra();
  }
  b.onclick = () => { if (m.livre()) { m.som.toque(); abre(); } };
  pinta();
  return { pinta, abre, /** Tem novidade que ainda não foi contada nesta entrada? */ get espera() { return !avisou && faltam().length > 0; } };
}
