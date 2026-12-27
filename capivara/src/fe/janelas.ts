/** As janelinhas da fé: gratidão do dia, orações de cada hora e o joguinho de completar o versículo. */
import { versiculo } from '../dados';
import { saco, varia } from '../variar';
import { I } from '../icones';
import FALAS from '../falas.json';
import { $ } from '../palco';
import type { MesaFe } from './fe';

const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const GRATO: [string, string][] = [['abraco', 'Família'], ['vila', 'Casa'], ['dividir', 'Amigos'], ['fome', 'Comida'], ['agua', 'Água'], ['m_gatinho', 'Bichinhos'], ['quintal', 'Natureza'], ['quarto', 'Caminha'], ['cantar', 'Música'], ['m_estrela', 'Estrelas'], ['m_flor', 'Flores'], ['m_coracao', 'Jesus me ama']];
/** Uma oração para cada hora, com um versículo que combina. `hora`: quando ela aparece como a de agora. */
export const ORACOES: { id: string; nome: string; foto: string; fala: string; /** Os versículos que combinam: sai um diferente a cada vez. */ versos: string; hora?: [number, number][] }[] = [
  { id: 'acordar', nome: 'Acordei', foto: './fe/sol.webp', fala: 'fe_or1', versos: 'Salmos 118:24|Lamentações 3:23|Salmos 5:3|Salmos 143:8|Salmos 113:3|Salmos 100:2|Salmos 145:2|Salmos 3:5', hora: [[5, 11]] },
  { id: 'comer', nome: 'Vou comer', foto: './arte/i/cozinha.webp', fala: 'fe_or2', versos: 'Salmos 136:1|Mateus 6:11|Salmos 145:16|1 Coríntios 10:31|João 6:35|Efésios 5:20|1 Crônicas 16:34|Salmos 34:8', hora: [[11, 14], [17, 19]] },
  { id: 'dormir', nome: 'Vou dormir', foto: './arte/i/sono.webp', fala: 'oracaozinha', versos: 'Salmos 4:8|Provérbios 3:24|Salmos 121:3|Salmos 91:1|Êxodo 33:14|Salmos 63:7|João 14:27|Salmos 116:7', hora: [[19, 24], [0, 5]] },
  { id: 'medo', nome: 'Estou com medo', foto: './arte/i/abraco.webp', fala: 'fe_or3', versos: 'Salmos 56:3|Isaías 41:10|Josué 1:9|Salmos 27:1|Deuteronômio 31:8|Mateus 14:27|Salmos 34:4|Salmos 46:1|Salmos 23:4' },
  { id: 'triste', nome: 'Estou triste', foto: './arte/i/conversar.webp', fala: 'fe_or4', versos: 'Mateus 28:20|Salmos 34:18|Apocalipse 21:4|Isaías 66:13|1 Pedro 5:7|Mateus 11:28|Filipenses 4:13|Mateus 5:4' },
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
  ['O Senhor é a minha', 'e a minha salvação.', 'Salmos 27:1', ['luz', 'bota', 'cama']],
  ['Guarda-me como a menina dos teus', '.', 'Salmos 17:8', ['olhos', 'bolsos', 'sapatos']],
  ['Eu sou o pão da', '.', 'João 6:35', ['vida', 'padaria', 'festa']],
  ['Eu sou a luz do', '.', 'João 8:12', ['mundo', 'abajur', 'fogão']],
  ['Eu sou o bom', '.', 'João 10:11', ['pastor', 'pirata', 'palhaço']],
  ['O amor é paciente e é', '.', '1 Coríntios 13:4', ['bondoso', 'gelado', 'quadrado']],
  ['Deus ama quem dá com', '.', '2 Coríntios 9:7', ['alegria', 'preguiça', 'soluço']],
  ['Não tenham', '.', 'Mateus 14:27', ['medo', 'meia', 'nariz']],
  ['Peçam, e lhes será', '.', 'Mateus 7:7', ['dado', 'molhado', 'pintado']],
  ['A tua palavra é lâmpada para os meus', ', e luz para o meu caminho.', 'Salmos 119:105', ['pés', 'dentes', 'bolos']],
  ['Ele conta o número das', '.', 'Salmos 147:4', ['estrelas', 'pipocas', 'meias']],
  ['Observem as', 'do céu.', 'Mateus 6:26', ['aves', 'panelas', 'cadeiras']],
  ['Cria em mim um', 'puro, ó Deus.', 'Salmos 51:10', ['coração', 'pudim', 'chinelo']],
  ['Filhos, obedeçam a seus', 'no Senhor.', 'Efésios 6:1', ['pais', 'bonés', 'patos']],
  ['Cantem ao Senhor um', 'novo!', 'Salmos 96:1', ['cântico', 'tênis', 'carro']],
  ['No princípio, Deus criou os céus e a', '.', 'Gênesis 1:1', ['terra', 'bicicleta', 'pizza']],
  ['Quando eu tiver medo, colocarei a minha', 'em ti.', 'Salmos 56:3', ['confiança', 'mochila', 'colher']],
  ['Palavras agradáveis são como um favo de', '.', 'Provérbios 16:24', ['mel', 'areia', 'sal']],
  ['O fruto do Espírito é', ', alegria, paz.', 'Gálatas 5:22', ['amor', 'grito', 'sono']],
  ['Vejam como é bom e como é agradável que os', 'vivam juntos em união!', 'Salmos 133:1', ['irmãos', 'pratos', 'sapatos']],
  ['A alegria do Senhor é a', 'de vocês.', 'Neemias 8:10', ['força', 'meia', 'tampa']],
  ['Alegrem-se', '.', '1 Tessalonicenses 5:16', ['sempre', 'nunca', 'amanhã']],
  ['Orem sem', '.', '1 Tessalonicenses 5:17', ['cessar', 'gritar', 'nadar']],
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
    const f = varia(o.fala), t = (e.sexo === 'menino' && (FALAS.capim as Record<string, string>)[f]) || (FALAS.capi as Record<string, string>)[f];
    const [v, ref] = versiculo(saco(`v_${o.id}`, o.versos.split('|')));
    const j = cartao(`<h2>${o.nome}</h2><p class="fe-reza">${t}</p><blockquote>${v}</blockquote><cite>${ref}</cite><button class="acao ouro" id="b-amem"><span>Amém</span></button>`, 'fe-janela versiculo');
    capi.orar(6);
    void m.fala(f, 'capi', true);
    j.querySelector<HTMLElement>('#b-amem')!.onclick = () => { som.faz('amem'); m.fechaJanela(); capi.orar(0); m.coracoes(5); m.ganhou('oracao', 4, 3); };
  }

  /* ---------- completar o versículo ---------- */
  function versos(n = 0, fila = [0, 1, 2].map(() => VERSOS[+saco('completa', VERSOS.map((_, i) => `${i}`))])): void {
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
