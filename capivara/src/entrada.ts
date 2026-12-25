/** Quem está jogando: figurinha, nome e idade. Nada disto sai do aparelho. */
import type { Estado } from './dados';
import { FIGURAS, IDADES, mudaIdade } from './esperto';
import { I } from './icones';
import type { Som } from './som';
import './entrada.css';

const janela = () => document.querySelector<HTMLElement>('#janela')!;
const seguro = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const NOMES: Record<string, string> = { capi: 'Capibara', ovelha: 'Ovelha', coelho: 'Coelho', leao: 'Leão', jumento: 'Jumento', tartaruga: 'Tartaruga' };
export const retratoDe = (id: string) => `./amigos/${id}.webp`;
/** Só letras, números e poucos sinais; sem espaços sobrando. */
export const nomeLimpo = (s: string, max: number) => s.normalize('NFC').replace(/[^\p{L}\p{N}\p{M} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max).trim();

export const figurinhas = (escolhida: string) => `<div class="retratos" role="radiogroup" aria-label="Sua figurinha">${FIGURAS.map((f) => `<button type="button" role="radio" data-figura="${f}" aria-label="${NOMES[f]}" aria-checked="${f === escolhida}"><img src="${retratoDe(f)}" alt="" draggable="false"></button>`).join('')}</div>`;
export function ligaFigurinhas(j: HTMLElement, som: Som, escolheu: (id: string) => void): void {
  j.querySelectorAll<HTMLElement>('[data-figura]').forEach((b) => {
    b.onclick = () => {
      j.querySelectorAll('[data-figura]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      if (b.dataset.figura === 'capi') som.cuic(); else som.amigo(b.dataset.figura!);
      escolheu(b.dataset.figura!);
    };
  });
}
const botoesIdade = (agora: number) => `<div class="anos" role="radiogroup" aria-label="Idade">${IDADES.map((n, i) => `<button type="button" role="radio" data-idade="${i}" class="a${i}" aria-checked="${i === agora}"><b>${n}</b><span>anos</span></button>`).join('')}</div>`;

/** Pergunta a idade uma vez só: é ela que acerta o tamanho das contas, das palavras e dos joguinhos. */
export function perguntaIdade(som: Som, e: Estado, segue: () => void, volta?: () => void): void {
  const j = janela();
  j.className = 'on inicio';
  j.innerHTML = `<div class="cartao">${volta ? `<button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>` : ''}<h2>Quantos anos você tem?</h2>${botoesIdade(-1)}</div>`;
  if (volta) j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); volta(); };
  j.querySelectorAll<HTMLElement>('[data-idade]').forEach((b) => { b.onclick = () => { som.toque(); mudaIdade(e, Number(b.dataset.idade)); segue(); }; });
}

/** Nos ajustes: trocar o nome, a figurinha e a idade de quem está jogando. */
export function telaJogador(som: Som, e: Estado, nome: string, pronto: (nome: string) => void, volta: () => void): void {
  const j = janela();
  let foto = e.foto, idade = e.idade;
  j.className = 'on ajustes';
  j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>Meu jogador</h2><form>${figurinhas(foto)}<input maxlength="14" autocomplete="off" aria-label="Seu nome" value="${seguro(nome)}"><h3>Idade</h3>${botoesIdade(idade)}<button class="acao verde" type="submit"><span>Guardar</span></button></form></div>`;
  j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); volta(); };
  ligaFigurinhas(j, som, (f) => { foto = f; });
  j.querySelectorAll<HTMLElement>('[data-idade]').forEach((b) => { b.onclick = () => { som.toque(); idade = Number(b.dataset.idade); j.querySelectorAll('[data-idade]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); }; });
  j.querySelector('form')!.onsubmit = (ev) => {
    ev.preventDefault();
    e.foto = foto;
    if (idade >= 0) mudaIdade(e, idade);
    som.brilho();
    pronto(nomeLimpo(j.querySelector('input')!.value, 14) || nome);
  };
}
