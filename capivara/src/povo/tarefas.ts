/** A tarefa que o morador pede entre uma parte da história e a outra: é um joguinho que combina com o que ele contou, e quem ensina é ele mesmo. */
import type { Estado } from '../dados';
import { faixaDe } from '../esperto';
import type { Fora, Jogo, Nivel, Palco as Partida } from '../jogos/nucleo';
import { viu } from '../jornada';
import type { Som } from '../som';
import { GENTE, rosto } from './gente';
import { fezTarefa, tarefa } from './memoria';

/** As duas de cada um: o joguinho e o que a criança vai fazer. A primeira vem depois do capítulo 1; a segunda, do 2. */
export const TAREFAS: Record<string, [jogo: string, nome: string][]> = {
  rubi: [['sequencia', 'Arrumar os enfeites'], ['tinta', 'Achar a cor certa']], nuvem: [['espelho', 'Copiar o desenho'], ['liga', 'Arrumar as linhas']], nino: [['correio', 'Entregar as cartas'], ['escondido', 'Procurar na bagunça']],
  bambu: [['reparte', 'Dividir o lanche'], ['pizza', 'Montar a pizza']], calma: [['jardim', 'Regar as flores'], ['varetas', 'Pegar as varetas']], lili: [['abc', 'Achar a letra'], ['palavra', 'Montar as palavras']], bento: [['vagalume', 'Juntar luz'], ['labirinto', 'Mostrar o caminho']],
  tonico: [['toupeiras', 'Cuidar das toupeiras'], ['muro', 'Levantar o muro']], leoncio: [['corda', 'Pular corda'], ['basquete', 'Treinar basquete']], bia: [['baloes', 'Estourar balões'], ['bolo', 'Enfeitar o bolo']], teo: [['amarelinha', 'Pular amarelinha'], ['argola', 'Jogar argola']],
  tuca: [['pesca', 'Ajudar na pescaria'], ['ordem', 'Arrumar a fila']], duda: [['sapo', 'Atravessar o lago'], ['bolhas', 'Juntar as bolhas']], luli: [['sorvete', 'Montar o sorvete'], ['balanca', 'Pesar tudo igual']],
  zeca: [['copos', 'Achar a bolinha'], ['latas', 'Derrubar as latas']], flora: [['banda', 'Tocar a música'], ['separa', 'Arrumar os cestos']], rui: [['kart', 'Correr com o Rui'], ['canos', 'Ligar os canos']],
  iris: [['nave', 'Voar nas estrelas'], ['relogio', 'Marcar a hora']], cosmo: [['estrelas', 'Ligar as estrelas'], ['caixotes', 'Arrumar as caixas']], vera: [['trem', 'Encher o trenzinho'], ['mm', 'Escrever o cartão']],
};
/** O que ela explicaria no lugar dele: quando ele já ensinou, estas não se repetem. As outras falas do joguinho (a cor da vez, "agora as casas") continuam. */
const DELA = new Set(['j_solta', 'j_amarelinha']);
/** Dirigir pede também o jeito de virar o carro: ali ela completa o que ele disse. */
const SOMA = new Set(['kart']);
/** O que se ganha por ajudar, uma vez por tarefa. */
const XP = 5, MOEDAS = 5;

export interface MesaTarefa {
  e: Estado; som: Som; arte(n: string): string; fala(id: string, quem?: string): Promise<number>; conto(xp: number, moedas: number, motivo: string): void; alegra(q: number): void; salva(): void; mudou(): void; fechaJanela(): void; jogou(id: string, estrelas: number): void;
  jogos: { acha(id: string): Jogo | undefined; fora(x: Jogo, n: Nivel, fase: number, f: Fora): Partida; desmonta(): void };
  /** Fecha a cortina, faz a troca e abre; espera a vez se outra cortina estiver se mexendo. */ cortina(f: () => unknown): void;
  /** Sai da rua para o lugar dos joguinhos. */ entra(): void; /** Volta para a rua, no mesmo bairro. */ volta(bairro: number): void; /** Ele chega e já continua a história. */ continua(id: string): void;
}
export function tarefasDosMoradores(m: MesaTarefa) {
  const { e, som } = m, $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
  let agora: { id: string; c: number; jogo: string } | null = null, partida: Partida | null = null, disse = false, explica: Promise<number> | null = null;
  const morador = (id: string) => GENTE.find((g) => g.id === id)!;
  /** Ele explica, com o rosto no balão. O rosto no alto da tela repete quando a criança toca. */
  function ensina(): Promise<number> { if (!agora) return Promise.resolve(0); $('#fala').dataset.nome = morador(agora.id).nome; return m.fala(`${agora.id}_e${agora.c}`, 'povo'); }
  function comeca(id: string): void { const c = tarefa(e, id); if (c && !agora) m.cortina(() => { m.entra(); som.cala(); monta(id, c); }); }
  function monta(id: string, c: number): void {
    const [jogo, nome] = TAREFAS[id][c - 1], x = m.jogos.acha(jogo)!, f = e.jogos[jogo], n = (f?.n ?? (faixaDe(e) === 2 ? 1 : 0)) as Nivel, fase = Math.min(4, f?.e[n]?.filter((q) => q > 0).length ?? 0);
    agora = { id, c, jogo };
    document.body.classList.add('com-mestre'); $('#fala').style.setProperty('--mestre', `url("${new URL(rosto(id), location.href).href}")`);
    disse = false; explica = null;
    partida = m.jogos.fora({ ...x, nome }, n, fase, {
      musica: 'jogo', primeira: true, foto: rosto(id), fim: acabou, sai: () => m.cortina(() => sai()),
      fala: (q, quem) => {
        if (!quem && !disse && q.startsWith('j_')) { disse = true; const d = explica = ensina(); void d.then(() => { if (explica === d) explica = null; }); return SOMA.has(jogo) ? d.then(() => (agora ? m.fala(q) : 0)) : d; }
        if (!quem && DELA.has(q)) return Promise.resolve(0);
        // o joguinho já quer dizer a cor ou o número: isso vem depois da explicação dele, nunca por cima
        return explica ? explica.then(() => (agora ? m.fala(q, quem) : 0)) : m.fala(q, quem);
      },
    });
    $('#meta img').onclick = () => { if (!agora || som.conversando()) return; som.toque(); void ensina(); };
  }
  /** Volta para a rua. Se não terminou, o pedido continua lá, esperando. */
  function sai(): void {
    const a = agora; if (!a) return;
    agora = partida = null; som.cala(); $('#meta img').onclick = null; document.body.classList.remove('com-mestre');
    m.jogos.desmonta(); m.fechaJanela(); m.volta(morador(a.id).bairro);
  }
  function acabou(estrelas: number): void {
    const { id, c, jogo } = agora!, g = morador(id), j = $('#janela');
    fezTarefa(e, id); viu(e, 'jogou'); m.jogou(jogo, estrelas); m.conto(XP, MOEDAS, `conto_${id}t${c}`); m.alegra(12); m.salva(); m.mudou();
    j.className = 'on brincar';
    j.innerHTML = `<div class="cartao fim tarefa-fim"><h2>Que ajuda boa!</h2><div class="ganhou">${[0, 1, 2].map((k) => `<img src="${m.arte('m_estrela')}" class="${k < estrelas ? '' : 'falta'}" alt="">`).join('')}</div>
      <div class="quem"><img src="${rosto(id)}" alt=""><p>${g.nome} vai contar o resto!</p></div><button class="acao verde" id="b-resto"><span>Ouvir o resto da história</span></button></div>`;
    for (let k = 0; k < estrelas; k++) setTimeout(() => { if (agora) som.sino([659, 784, 1047][k]); }, 380 + k * 330);
    som.fimDeJogo(true); void m.fala('mi_ok');
    $('#b-resto').onclick = () => { som.toque(); m.cortina(() => { sai(); m.continua(id); }); };
  }
  return { comeca, get agora() { return agora; }, get partida() { return partida; }, /** Só para testes: ele já ensinou? */ get ensinou() { return disse; } };
}
