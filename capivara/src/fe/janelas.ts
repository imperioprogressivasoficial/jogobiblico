/** As janelinhas da fé: gratidão do dia, orações de cada hora e o joguinho de completar o versículo. */
import { I } from '../icones';
import FALAS from '../falas.json';
import { $ } from '../palco';
import type { MesaFe } from './fe';

const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const GRATO: [string, string][] = [['abraco', 'Família'], ['vila', 'Casa'], ['dividir', 'Amigos'], ['fome', 'Comida'], ['agua', 'Água'], ['m_gatinho', 'Bichinhos'], ['quintal', 'Natureza'], ['quarto', 'Caminha'], ['cantar', 'Música'], ['m_estrela', 'Estrelas'], ['m_flor', 'Flores'], ['m_coracao', 'Jesus me ama']];
/** Uma oração para cada hora, com um versículo que combina (Almeida, 1911). `hora`: quando ela aparece como a de agora. */
export const ORACOES: { id: string; nome: string; foto: string; fala: string; verso: [string, string]; hora?: [number, number][] }[] = [
  { id: 'acordar', nome: 'Acordei', foto: './fe/sol.webp', fala: 'fe_or1', verso: ['Este é o dia que fez o Senhor.', 'Salmos 118:24'], hora: [[5, 11]] },
  { id: 'comer', nome: 'Vou comer', foto: './arte/i/cozinha.webp', fala: 'fe_or2', verso: ['Louvai ao Senhor, porque ele é bom.', 'Salmos 136:1'], hora: [[11, 14], [17, 19]] },
  { id: 'dormir', nome: 'Vou dormir', foto: './arte/i/sono.webp', fala: 'oracaozinha', verso: ['Em paz também me deitarei e dormirei.', 'Salmos 4:8'], hora: [[19, 24], [0, 5]] },
  { id: 'medo', nome: 'Estou com medo', foto: './arte/i/abraco.webp', fala: 'fe_or3', verso: ['Em qualquer tempo que eu temer, me confiarei de ti.', 'Salmos 56:3'] },
  { id: 'triste', nome: 'Estou triste', foto: './arte/i/conversar.webp', fala: 'fe_or4', verso: ['Eis que eu estou convosco todos os dias.', 'Mateus 28:20'] },
];
/** Versículo com uma palavra faltando: a primeira opção é a certa. */
export const VERSOS: [antes: string, depois: string, ref: string, opcoes: [string, string, string]][] = [
  ['O Senhor é o meu', '; nada me faltará.', 'Salmos 23:1', ['pastor', 'chapéu', 'sapato']],
  ['Vós sois a', 'do mundo.', 'Mateus 5:14', ['luz', 'meia', 'bola']],
  ['Em todo o tempo ama o', '.', 'Provérbios 17:17', ['amigo', 'relógio', 'picolé']],
  ['Servi ao Senhor com', '.', 'Salmos 100:2', ['alegria', 'preguiça', 'sono']],
  ['Louvai ao Senhor, porque ele é', '.', 'Salmos 136:1', ['bom', 'azul', 'redondo']],
  ['O Senhor é a minha', ', e o meu cântico.', 'Êxodo 15:2', ['força', 'janela', 'panela']],
  ['Glória a Deus nas alturas,', 'na terra.', 'Lucas 2:14', ['paz', 'lama', 'sopa']],
  ['Nós o amamos a ele porque ele nos amou', '.', '1 João 4:19', ['primeiro', 'ontem', 'devagar']],
  ['Que vos', 'uns aos outros, assim como eu vos amei.', 'João 15:12', ['ameis', 'molheis', 'canseis']],
  ['Entraram de', 'em dois a Noé na arca.', 'Gênesis 7:9', ['dois', 'cem', 'mil']],
  ['O meu', 'tenho posto na nuvem.', 'Gênesis 9:13', ['arco', 'gorro', 'garfo']],
  ['Zaqueu,', 'depressa.', 'Lucas 19:5', ['desce', 'dorme', 'nada']],
  ['Em tudo dai', '.', '1 Tessalonicenses 5:18', ['graças', 'pulos', 'pipocas']],
];

export function janelas(m: MesaFe) {
  const { e, som, capi } = m;
  function cartao(html: string, classe = ''): HTMLElement {
    const j = $('#janela');
    j.className = 'on inicio';
    j.innerHTML = `<div class="cartao ${classe}"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>${html}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); som.cala(); m.fechaJanela(); };
    return j.firstElementChild as HTMLElement;
  }

  /* ---------- gratidão ---------- */
  function gratidao(): void {
    const j = cartao(`<h2>Obrigado, Deus!</h2><p class="fe-pede">Pelo que você quer agradecer hoje?</p><div class="fe-gratos">${GRATO.map(([f, n], i) => `<button data-g="${i}" aria-pressed="false"><img src="./arte/i/${f}.webp" alt=""><span>${n}</span></button>`).join('')}</div><button class="acao verde" id="b-gratos" disabled><span>Agradecer</span></button>`, 'fe-janela');
    const escolhidos: number[] = [];
    const vai = j.querySelector<HTMLButtonElement>('#b-gratos')!;
    j.querySelectorAll<HTMLElement>('[data-g]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.g), k = escolhidos.indexOf(i);
        if (k >= 0) escolhidos.splice(k, 1);
        else {
          // cabem três: o primeiro escolhido dá lugar ao novo
          if (escolhidos.length === 3) j.querySelector(`[data-g="${escolhidos.shift()}"]`)!.setAttribute('aria-pressed', 'false');
          escolhidos.push(i);
          som.sino([659, 784, 1047][escolhidos.length - 1]);
        }
        if (k >= 0) som.toque();
        b.setAttribute('aria-pressed', String(k < 0));
        vai.disabled = !escolhidos.length;
      };
    });
    vai.onclick = () => { if (escolhidos.length) { som.cuic(); m.fechaJanela(); void agradece(escolhidos.map((i) => GRATO[i])); } };
  }
  /** Ela fecha os olhinhos e as figuras sobem devagar, uma por uma. */
  async function agradece(l: [string, string][]): Promise<void> {
    document.body.classList.add('orando');
    const d = document.createElement('div');
    d.className = 'fe-sobe';
    d.innerHTML = l.map(([f, n], i) => `<figure style="--i:${i};--x:${(i - (l.length - 1) / 2) * 104}px"><img src="./arte/i/${f}.webp" alt="${n}"></figure>`).join('');
    $('#ui').append(d);
    l.forEach((_, i) => setTimeout(() => som.sino([523, 659, 784][i]), 350 + i * 420));
    capi.orar(5.2);
    const dura = await m.fala('fe_grato', 'capi');
    setTimeout(() => {
      d.remove();
      document.body.classList.remove('orando');
      if (m.onde() !== 'igreja') return;
      e.fe.gratos += l.length;
      capi.agir('abraca'); m.coracoes(7); som.brilho();
      m.ganhou('gratidao', 4, 3);
    }, Math.max(4200, dura * 1000 + 600));
  }

  /* ---------- orações ---------- */
  function oracoes(): void {
    const h = new Date().getHours();
    const agora = (o: (typeof ORACOES)[number]) => !!o.hora?.some(([a, b]) => h >= a && h < b);
    const j = cartao(`<h2>Falar com Deus</h2><div class="fe-horas">${[...ORACOES].sort((a, b) => Number(agora(b)) - Number(agora(a))).map((o) => `<button data-o="${o.id}" class="${agora(o) ? 'agora' : ''}"><img src="${o.foto}" alt=""><span>${o.nome}</span></button>`).join('')}</div>`, 'fe-janela');
    j.querySelectorAll<HTMLElement>('[data-o]').forEach((b) => { b.onclick = () => { som.toque(); reza(ORACOES.find((o) => o.id === b.dataset.o)!); }; });
  }
  function reza(o: (typeof ORACOES)[number]): void {
    const t = (e.sexo === 'menino' && (FALAS.capim as Record<string, string>)[o.fala]) || (FALAS.capi as Record<string, string>)[o.fala];
    const j = cartao(`<h2>${o.nome}</h2><p class="fe-reza">${t}</p><blockquote>${o.verso[0]}</blockquote><cite>${o.verso[1]}</cite><button class="acao ouro" id="b-amem"><span>Amém</span></button>`, 'fe-janela versiculo');
    capi.orar(6);
    void m.fala(o.fala, 'capi', true);
    j.querySelector<HTMLElement>('#b-amem')!.onclick = () => { som.faz('amem'); m.fechaJanela(); capi.orar(0); m.coracoes(5); m.ganhou('oracao', 4, 3); };
  }

  /* ---------- completar o versículo ---------- */
  function versos(n = 0, fila = mistura(VERSOS).slice(0, 3)): void {
    const [antes, depois, ref, opcoes] = fila[n];
    const cola = /^[;,.]/.test(depois) ? '' : ' ';
    const j = cartao(`<div class="bolinhas">${fila.map((_, k) => `<i class="${k < n ? 'foi' : ''}"></i>`).join('')}</div><blockquote>${antes} <u>${'&nbsp;'.repeat(9)}</u>${cola}${depois}</blockquote><cite>${ref}</cite><div class="fe-palavras">${mistura(opcoes).map((o) => `<button data-p="${o}">${o}</button>`).join('')}</div>`, 'fe-janela fe-verso');
    let feito = false;
    j.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => {
      b.onclick = () => {
        if (feito) return;
        if (b.dataset.p !== opcoes[0]) { b.classList.add('fora'); som.faz('errado'); capi.agir('coca'); void m.fala('quase', 'capi', true); return; }
        feito = true;
        b.classList.add('boa');
        const u = j.querySelector('u')!; u.textContent = opcoes[0]; u.className = 'foi';
        som.faz('certo'); capi.agir('palmas'); void m.fala('certo1', 'capi', true);
        setTimeout(() => {
          if (!b.isConnected) return;
          if (n < 2) { versos(n + 1, fila); return; }
          m.fechaJanela(); som.festa(); m.coracoes(7); capi.agir('comemora');
          m.ganhou('versos', 6, 5);
        }, 1900);
      };
    });
  }
  return { gratidao, oracoes, versos: () => versos() };
}
