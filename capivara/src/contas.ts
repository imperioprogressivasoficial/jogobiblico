/** As contas das crianças: guardar uma cópia, trazer de outro celular, mudar o nome, excluir e desfazer. Só o adulto chega aqui. */
import { CORES, apagaDeVez, apagarPerfil, devolve, diasNoLixo, espiar, larga, lixeira, nivel, perfis, renomeia } from './dados';
import { abre, guarda as guardaCopia, traz, type Trazido } from './cofre';
import { retratoDe } from './entrada';
import { I } from './icones';
import type { Som } from './som';
import { nomeLimpo, seguro } from './texto';
import * as nuvem from './conta/nuvem';
import { fichaDaFamilia, telaConta } from './conta/tela';

/** Guardar e trazer arquivo só aparece onde o aparelho sabe fazer isso. */
export const GUARDA = 'aparelho' in window || (location.protocol.startsWith('http') && !location.hostname.startsWith('appassets.'));

export const carinha = (id: string, jogador: string): string => {
  const s = espiar(id);
  return `<i class="carinha" style="background:${CORES.find((c) => c.id === s.cor)?.tom ?? '#c08350'}">${s.foto ? `<img src="${retratoDe(s.foto)}" alt="">` : seguro(jogador.slice(0, 1).toUpperCase())}</i>`;
};
/** "Salvo agora", "Salvo hoje às 14:32" ou "Salvo em 12/12". */
export function salvoEm(q: number): string {
  const d = new Date(q), min = (Date.now() - q) / 6e4;
  if (min < 2) return 'Salvo agora';
  const h = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return d.toDateString() === new Date().toDateString() ? `Salvo hoje às ${h}` : `Salvo em ${d.getDate()}/${d.getMonth() + 1}, ${h}`;
}

/** Um dos textos do site (privacidade, créditos), para ler dentro do jogo. */
export async function leitura(qual: string): Promise<string> { try { return new DOMParser().parseFromString(await (await fetch(`./${qual}.html`)).text(), 'text/html').querySelector('main')?.innerHTML ?? ''; } catch { return '<p>Não consegui abrir agora.</p>'; } }
/** Entrar na conta da família direto da primeira tela, antes de existir jogador. */
export const jaTenhoConta = (som: Som, volta: () => void): void => telaConta({ som, salvoEm, volta, politica: () => { /* só ao criar */ } }, 'entrar');
export interface Contas { som: Som; /** Guarda o jogo de quem está jogando. */ salva(): void; /** Excluiu (ou trocou o nome de) alguém. */ apagou?(id: string): void; mudouNome?(id: string): void; volta(): void }
export function telaContas(m: Contas): void {
  const { som } = m, j = document.querySelector<HTMLElement>('#janela')!;
  const cartao = (html: string, volta: () => void) => {
    j.className = 'on ajustes contas';
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Voltar">${I.volta}</button>${html}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); volta(); };
  };
  const clica = (q: string, f: (b: HTMLElement) => void) => j.querySelectorAll<HTMLElement>(q).forEach((b) => { b.onclick = () => { som.toque(); f(b); }; });

  function lista(): void {
    m.salva();
    const l = perfis(), x = lixeira(), dentro = !!nuvem.conta()?.chave;
    cartao(`<h2>Contas</h2>${nuvem.SERVIDOR ? `${fichaDaFamilia(salvoEm)}<h3>Jogadores</h3>` : '<p class="menor">O jogo se salva sozinho neste aparelho. Guarde uma cópia para usar em outro celular.</p>'}
      <ul class="fichas">${l.map((p) => { const s = espiar(p.id); return `<li>${carinha(p.id, p.jogador)}<div><strong>${seguro(p.jogador)}</strong><span>${s.nome ? `${seguro(s.nome)}, nível ${nivel(s.xp)}` : 'Ainda vai começar'}</span><em>${dentro && nuvem.eDaqui(p.id) ? 'Só neste aparelho' : salvoEm(s.quando)}</em></div><p>${dentro && nuvem.eDaqui(p.id) ? `<button data-junta="${p.id}">Pôr na conta</button>` : GUARDA ? `<button data-guarda="${p.id}">${nuvem.SERVIDOR ? 'Copiar' : 'Guardar'}</button>` : ''}<button data-nome="${p.id}">Mudar nome</button><button class="tira" data-apaga="${p.id}">Excluir</button></p></li>`; }).join('') || '<li class="vazia"><span>Nenhuma conta neste aparelho.</span></li>'}</ul>
      ${GUARDA ? `<div class="lado-a-lado"><button class="acao verde" id="b-copia" ${l.length ? '' : 'disabled'}><span>${nuvem.SERVIDOR ? 'Baixar cópia' : 'Guardar todas'}</span></button><button class="acao azul" id="b-trazer"><span>${nuvem.SERVIDOR ? 'Abrir cópia' : 'Trazer conta'}</span></button></div>` : ''}
      ${x.length ? `<h3>Excluídas</h3><ul class="fichas lixo">${x.map((p) => `<li><div><strong>${seguro(p.jogador)}</strong><span>${diasNoLixo(p) > 1 ? `Some em ${diasNoLixo(p)} dias` : 'Some amanhã'}</span></div><p><button data-devolve="${p.id}">Trazer de volta</button><button class="tira" data-fim="${p.id}">Apagar de vez</button></p></li>`).join('')}</ul>` : ''}`, m.volta);
    clica('[data-guarda]', (b) => { void guardaCopia(b.dataset.guarda).then((ok) => { if (ok) som.faz('confirma'); }); });
    clica('#b-copia', () => { void guardaCopia().then((ok) => { if (ok) som.faz('confirma'); }); });
    clica('#b-trazer', escolhe);
    clica('#b-familia', () => familia()); clica('[data-junta]', (b) => { nuvem.junta(b.dataset.junta!); som.faz('confirma'); lista(); });
    clica('[data-nome]', (b) => nome(b.dataset.nome!));
    clica('[data-apaga]', (b) => exclui(b.dataset.apaga!));
    clica('[data-devolve]', (b) => { devolve(b.dataset.devolve!); nuvem.voltou(b.dataset.devolve!); som.brilho(); lista(); });
    clica('[data-fim]', (b) => fim(b.dataset.fim!));
  }
  function familia(): void { const entrou = nuvem.conta(); telaConta({ som, salvoEm, politica: (volta) => void politica(volta), volta: lista }, entrou && !entrou.chave ? 'entrar' : ''); }
  async function politica(volta: () => void): Promise<void> { cartao(`<div class="leitura">${await leitura('privacidade')}</div>`, volta); }
  function escolhe(): void {
    const f = Object.assign(document.createElement('input'), { type: 'file', accept: '.txt,text/plain' });
    f.onchange = () => { if (f.files?.[0]) void abre(f.files[0]).then(traga); };
    f.hidden = true;
    j.append(f); // solto, o iPhone às vezes esquece dele
    f.click();
  }
  function traga(l: Trazido[]): void {
    if (!l.length) { cartao('<h2>Não deu certo</h2><p>Este arquivo não é uma conta do Capibara, ou estragou no caminho.</p>', lista); som.nao(); return; }
    const troca = l.filter((p) => p.troca);
    cartao(`<h2>${l.length > 1 ? 'Trazer estas contas?' : 'Trazer esta conta?'}</h2><ul class="jogadores">${l.map((p) => `<li><span>${seguro(p.jogador)}</span></li>`).join('')}</ul>${troca.length ? `<p>${troca.map((p) => seguro(p.jogador)).join(' e ')} já ${troca.length > 1 ? 'estão' : 'está'} neste aparelho. O jogo daqui será trocado pelo da cópia.</p>` : ''}<button class="acao verde" id="b-sim"><span>Trazer</span></button><button class="texto" id="b-fica">Agora não</button>`, lista);
    clica('#b-fica', lista);
    clica('#b-sim', () => { larga(); traz(l); location.reload(); });
  }
  function nome(id: string): void {
    const p = perfis().find((x) => x.id === id);
    if (!p) return lista();
    cartao(`<h2>Mudar o nome</h2><form><input maxlength="14" autocomplete="off" aria-label="Nome do jogador" value="${seguro(p.jogador)}"><button class="acao verde" type="submit"><span>Guardar</span></button></form>`, lista);
    j.querySelector('form')!.onsubmit = (ev) => {
      ev.preventDefault();
      const n = nomeLimpo(j.querySelector('input')!.value, 14);
      if (!n) { som.nao(); return; }
      renomeia(id, n);
      m.mudouNome?.(id);
      som.brilho();
      lista();
    };
  }
  function exclui(id: string): void {
    const p = perfis().find((x) => x.id === id);
    if (!p) return lista();
    cartao(`<h2>Excluir ${seguro(p.jogador)}?</h2><p>A capivara, as moedas e tudo o que foi conquistado saem do jogo${nuvem.conta()?.chave && !nuvem.eDaqui(id) ? ' e da conta da família, em todos os celulares' : ''}. Se mudar de ideia, dá para trazer de volta por 30 dias.</p><button class="acao perigo" id="b-apaga"><span>Excluir</span></button><button class="texto" id="b-fica">Não excluir</button>`, lista);
    clica('#b-fica', lista);
    clica('#b-apaga', () => { apagarPerfil(id); nuvem.emSilencio(); m.apagou?.(id); lista(); });
  }
  function fim(id: string): void {
    const p = lixeira().find((x) => x.id === id);
    if (!p) return lista();
    cartao(`<h2>Apagar de vez?</h2><p>A conta de ${seguro(p.jogador)} some deste aparelho para sempre.</p><button class="acao perigo" id="b-apaga"><span>Apagar de vez</span></button><button class="texto" id="b-fica">Agora não</button>`, lista);
    clica('#b-fica', lista);
    clica('#b-apaga', () => { apagaDeVez(id); lista(); });
  }
  lista();
}
