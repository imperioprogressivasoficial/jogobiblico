import { Capivara } from './capivara';
import { Movimento } from './movimento';
import type { Som } from './som';
import type { Nome } from './sons';

/** O som de cada tipo de botão: vale o primeiro que combinar. O resto é o toque comum. */
const BOTOES: [string, Nome][] = [
  // na senha dos pais todo número soa igual, para ninguém descobrir de ouvido
  ['[data-t=x]', 'apaga'], ['[data-t]', 'tecla'], ['[data-idade]', 'numero'],
  ['.chave', 'chave'], ['[data-aba]', 'aba'], ['[data-cor], [data-parede], [data-telhado], [data-porta], [data-janela], [data-tinta]', 'pincel'], ['[data-modelo], [data-cerca], [data-piso], [data-quadro], [data-canto]', 'obra'],
  ['[data-h], #b-segue', 'pagina'], ['.fechar, .texto', 'fecha'], ['.acao', 'confirma'],
];

/** Liga os sons do que acontece na tela, sem cada botão precisar lembrar: toques, janelas, letras, medidas, dormir, orar e os gestos dela. */
export function sonoriza(som: Som): void {
  // o clique que já tem som próprio (moeda, sininho, comida) não ganha outro por cima
  let antes = 0;
  let soou = false;
  addEventListener('pointerdown', () => { const n = som.saidos; soou = false; setTimeout(() => { soou = som.saidos > n; }); }, true);
  addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest?.('button');
    som.botao = (b && BOTOES.find(([q]) => b.matches(q))?.[1]) || 'toque';
    som.degrau = Number(b?.dataset.idade ?? -1);
    antes = som.saidos;
  }, true);
  addEventListener('click', (ev) => {
    if ((ev.target as HTMLElement).closest?.('button') && som.saidos === antes && !soou) som.toque();
    som.botao = 'toque';
    som.degrau = -1;
    soou = false;
  });
  addEventListener('input', (ev) => som.faz((ev.target as HTMLInputElement).type === 'range' ? 'desliza' : (ev as InputEvent).inputType?.startsWith('delete') ? 'apaga' : 'tecla'));

  /** Avisa quando uma classe entra ou sai de um pedaço da tela. */
  const vigia = (el: Element, classe: string, muda: (sim: boolean) => void) => {
    let era = el.classList.contains(classe);
    new MutationObserver(() => { const e = el.classList.contains(classe); if (e !== era) { era = e; muda(e); } }).observe(el, { attributeFilter: ['class'] });
  };
  const janela = document.querySelector('#janela')!;
  // um tiquinho depois do toque, para os dois não se misturarem (na tela de título não)
  vigia(janela, 'on', (sim) => setTimeout(() => { if (!janela.classList.contains('titulo')) som.faz(sim ? 'abre' : 'some'); }, 50));
  vigia(document.body, 'dormindo', (sim) => som.dorme(sim));
  vigia(document.body, 'orando', (sim) => { if (sim) som.faz('reza'); });
  for (const m of ['fome', 'sede', 'banho', 'alegria', 'sono']) vigia(document.querySelector(`#m-${m}`)!, 'baixa', (sim) => { if (sim) som.falta(m); });
  Movimento.soa = (gesto, quem) => som.gesto(gesto, quem);
  Capivara.voz = () => som.boca();
  // o iPhone só liga o som (e religa depois de uma ligação) quando o dedo solta a tela
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => som.acorda(), { capture: true, passive: true });
}
