/** Os prédios da Avenida que abrem um cartão na calçada: o cinema (escolhe o filme) e o hospital (visita os amigos ou fala com o doutor). */
import './avenida.css';
import { fez } from '../dinheiro';
import { nivel, type Estado } from '../dados';
import { CONTOS } from '../fe/fe';
import { sorteia, type Caso } from '../hospital/visita';
import { I } from '../icones';
import type { Som } from '../som';

export interface MesaPortas {
  e: Estado; som: Som; fotos: Record<string, string>; arte(id: string): string;
  fala(id: string): void; aviso(t: string): void; fecha(): void; salva(): void; pinta(): void; coracoes(n: number): void; alegra(q: number): void;
  /** Paga como as outras atividades do dia e devolve as moedas. */ ganhou(motivo: string, xp: number): number;
  filme(id: string, fim: () => void): void; visita(casos: Caso[], fim: () => void): void; doutor(): void;
}
/** O ingresso: a primeira sessão do dia é de graça. */
export const INGRESSO = 10;
/** O que ela responde para cada coisa que a criança sentiu (`cine_<id>`). */
const SENTIU: [id: string, nome: string, foto: string][] = [['alegre', 'Alegria', 'alegria'], ['medo', 'Medinho', 'abraco'], ['amor', 'Amor', 'm_coracao'], ['sono', 'Soninho', 'sono']];

export function portas(m: MesaPortas) {
  const { e, som } = m;
  let antes: string[] = [];
  function cartao(classe: string, html: string, fechar = true): HTMLElement {
    const j = document.querySelector<HTMLElement>('#janela')!;
    j.className = 'on';
    j.innerHTML = `<div class="cartao avenida ${classe}">${fechar ? `<button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>` : ''}${html}</div>`;
    const x = j.querySelector<HTMLElement>('.fechar');
    if (x) x.onclick = () => { som.toque(); som.cala(); m.fecha(); };
    return j;
  }
  const clica = (j: HTMLElement, q: string, f: (b: HTMLElement) => void) => j.querySelectorAll<HTMLElement>(q).forEach((b) => { b.onclick = () => f(b); });
  const preco = () => (fez(e, 'cinema') ? INGRESSO : 0);

  function cinema(): void {
    const n = nivel(e.xp), custa = preco();
    const l = [...CONTOS].map((c) => ({ c, preso: c.nivel > n && !e.fe.ouviu.includes(c.id) })).sort((a, b) => Number(a.preso) - Number(b.preso) || a.c.nivel - b.c.nivel);
    const j = cartao('cinema', `<h2>Cinema</h2><div class="cartaz">${l.map(({ c, preso }) => `<button data-filme="${c.id}" class="${preso ? 'preso' : ''}"><img src="./fe/${c.id}.webp" alt=""><strong>${c.nome}</strong>${preso ? `<span>${I.cadeado}Nível ${c.nivel}</span>` : ''}</button>`).join('')}</div>
      <div class="ingresso"><span>Ingresso</span><b>${custa ? `${I.moeda}${custa}` : 'Hoje é grátis!'}</b></div>`);
    m.fala('cine_oi');
    clica(j, '[data-filme]', (b) => {
      const c = CONTOS.find((x) => x.id === b.dataset.filme)!;
      if (b.classList.contains('preso')) { som.nao(); m.aviso(`Este filme abre no nível ${c.nivel}!`); return; }
      if (e.moedas < custa) { som.nao(); m.fala('cine_moedas'); m.aviso(`Faltam ${custa - e.moedas} moedas para o ingresso`); return; }
      if (custa) { e.moedas -= custa; som.moeda(); m.pinta(); m.salva(); } else som.toque();
      m.fecha();
      m.filme(c.id, () => sentiu(c.id, c.licao));
    });
  }
  /** Depois do filme: dizer o que sentiu. Não tem resposta errada. */
  function sentiu(id: string, licao: [string, string]): void {
    const j = cartao('sentiu', `<h2>O que você sentiu?</h2><img class="capa" src="./fe/${id}.webp" alt=""><div class="sente">${SENTIU.map(([q, nome, foto]) => `<button data-q="${q}"><img src="${m.arte(foto)}" alt=""><strong>${nome}</strong></button>`).join('')}</div>`, false);
    m.fala('cine_sentiu');
    clica(j, '[data-q]', (b) => {
      if (j.querySelector('.sente.foi')) return;
      j.querySelector('.sente')!.classList.add('foi'); b.classList.add('eu');
      som.faz('certo'); m.fala(`cine_${b.dataset.q}`);
      setTimeout(() => {
        if (!b.isConnected) return;
        b.closest('.cartao')!.insertAdjacentHTML('beforeend', `<blockquote>${licao[0]}</blockquote><cite>${licao[1]}</cite><button class="acao verde" id="b-oba"><span>Amém!</span></button>`);
        document.querySelector<HTMLElement>('#b-oba')!.onclick = () => { som.faz('amem'); m.fecha(); m.alegra(20); m.coracoes(6); m.ganhou('cinema', 5); m.salva(); };
      }, 900);
    });
  }

  function hospital(): void {
    const j = cartao('hospital', `<h2>Hospital</h2><div class="duas"><button data-vai="visita"><img src="./cinema/visita.webp" alt=""><strong>Visitar os amigos</strong></button><button data-vai="doutor"><img src="${m.fotos.z_maleta ?? ''}" alt=""><strong>Falar com o doutor</strong></button></div>`);
    if (e.saude.mal) j.querySelector('[data-vai=doutor]')!.classList.add('quer');
    m.fala('hp_escolhe');
    clica(j, '[data-vai]', (b) => {
      som.toque(); m.fecha();
      if (b.dataset.vai === 'doutor') { m.doutor(); return; }
      const casos = sorteia(antes);
      antes = casos.map((c) => c.id);
      m.visita(casos, obrigado);
    });
  }
  function obrigado(): void {
    const q = m.ganhou('hospital', 10);
    som.festa(); m.coracoes(10); m.alegra(15); m.salva();
    const j = cartao('sentiu', `<h2>Visita feita!</h2><img class="capa" src="./cinema/visita.webp" alt="">${q ? `<p class="ganho">${I.moeda}<b>${q}</b></p>` : ''}<blockquote>Estive doente, e vocês me visitaram.</blockquote><cite>Mateus 25:36</cite><button class="acao verde" id="b-oba"><span>Amém!</span></button>`, false);
    clica(j, '#b-oba', () => { som.faz('amem'); m.fecha(); });
  }
  return { cinema, hospital };
}
