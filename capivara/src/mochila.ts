/** A tela limpa: os botões dos lados moram numa mochila só, com nome e figura grande, e de aviso aparece um por vez, o mais importante. */
import type { I as Icones } from './icones';
import './mochila.css';

export interface Mesa { som: { toque(): void }; icones: typeof Icones; fecha(): void; /** Nenhuma janela aberta. */ livre(): boolean }
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);
/** O que mora na mochila, na ordem da tela: o botão de verdade, o nome e, se ele não tem figura própria, qual usar. */
const DENTRO: [id: string, nome: string, foto?: string][] = [
  ['b-grande', 'Missão'], ['b-loja', 'Loja'], ['b-album', 'Ajudar amigos'], ['b-amigos', 'Meus amigos'], ['b-pet', 'Bichinhos'], ['b-xis', 'Tirar foto'], ['b-surpresas', 'Descobertas'], ['b-relogio', 'Meu dia'], ['b-limpar', 'Arrumar'],
];
/** Um aviso por vez, do mais para o menos importante. */
const AVISOS: [id: string, quer: (b: HTMLElement) => boolean][] = [
  ['b-relogio', (b) => b.classList.contains('soa')],
  ['b-novidade', (b) => !b.hidden],
  ['b-cuida', (b) => !b.hidden],
  ['b-tempo', (b) => b.classList.contains('on')],
  ['b-grande', (b) => !b.hidden && (b.classList.contains('pronta') || b.classList.contains('nova'))],
  ['b-limpar', (b) => !b.hidden], // este também aparece junto do recado do cômodo (b-cuida), que mora embaixo
];
/** Dá para usar este botão aqui e agora? Cada um já sabe em que lugares aparece (CSS dele). */
const serve = (b: HTMLElement | null): b is HTMLElement => !!b && !b.hidden && getComputedStyle(b).display !== 'none' && (!b.parentElement || b.parentElement.id !== 'lado' || getComputedStyle(b.parentElement).display !== 'none');

export function mochila(m: Mesa) {
  const ui = $('#ui')!, b = document.createElement('button');
  b.id = 'b-bolsa'; b.type = 'button'; b.setAttribute('aria-label', 'Abrir a mochila'); b.innerHTML = '<img src="./arte/i/mochila.webp" alt=""><i></i>';
  ui.append(b);
  let aviso = '';

  /** Escolhe o aviso da vez e acende a bolinha da mochila. */
  function arruma(): void {
    acha();
    const novo = AVISOS.find(([id, quer]) => { const x = $(`#${id}`); return x && quer(x) && serve(x); })?.[0] ?? '';
    if (novo !== aviso) { aviso = novo; document.body.dataset.aviso = novo; }
    const tem = [['b-pet', 'novo'], ['b-amigos', 'novo'], ['b-grande', 'pronta']].some(([id, c]) => id !== aviso && $(`#${id}`)?.classList.contains(c) && serve($(`#${id}`)));
    b.classList.toggle('nova', tem);
    const algo = DENTRO.some(([id]) => serve($(`#${id}`)));
    if (b.hidden === algo) b.hidden = !algo;
  }
  const vigia = new MutationObserver(arruma), vigiados = new Set<string>(), TODOS = new Set([...DENTRO.map(([x]) => x), ...AVISOS.map(([x]) => x)]);
  /** Alguns botões nascem depois da mochila: cada um começa a ser vigiado assim que aparece. */
  function acha(): void { for (const id of TODOS) { const x = vigiados.has(id) ? null : $(`#${id}`); if (x) { vigiados.add(id); vigia.observe(x, { attributes: true, attributeFilter: ['class', 'hidden'] }); } } }
  vigia.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-lugar'] });
  for (const s of ['#ui', '#lado']) { const x = $(s); if (x) vigia.observe(x, { childList: true }); }
  const j = $('#janela')!; vigia.observe(j, { attributes: true, attributeFilter: ['class'] });

  function abre(): void {
    if (!m.livre()) return;
    m.som.toque();
    const l = DENTRO.map(([id, nome]) => ({ id, nome, x: $(`#${id}`) })).filter((q) => serve(q.x));
    j.className = 'on mochila';
    j.innerHTML = `<div class="cartao mc-cartao"><button class="redondo fechar" aria-label="Fechar">${m.icones.fechar}</button><h2>Mochila</h2><div class="mc-grade">${l.map(({ id, nome, x }) => {
      const img = x!.querySelector('img'), sinal = x!.matches('.novo, .pronta, .nova, .soa'), hora = id === 'b-relogio' ? x!.querySelector('b')?.textContent : '';
      return `<button data-mochila="${id}"><span class="mc-foto"><img src="${img?.getAttribute('src') ?? ''}" alt="">${sinal ? '<i></i>' : ''}</span><span>${hora ? `${nome}, ${hora}` : nome}</span></button>`;
    }).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.som.toque(); m.fecha(); };
    j.querySelectorAll<HTMLElement>('[data-mochila]').forEach((q) => { q.onclick = () => { m.fecha(); $(`#${q.dataset.mochila}`)?.click(); }; });
  }
  b.onclick = abre;
  arruma();
  return { abre, arruma, get aviso() { return aviso; } };
}
