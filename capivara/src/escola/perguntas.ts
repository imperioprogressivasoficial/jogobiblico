/** As perguntas da escola, da mais fácil à mais difícil. Cada degrau tem um nome em `DEGRAUS` (esperto.ts). */
import { COMIDAS } from '../dados';
import type { Materia } from '../esperto';

export interface Pergunta { /** Para não repetir a mesma em seguida. */ chave: string; fala: string; titulo?: string; meio: string; opcoes: string[]; certo: string; /** Respostas em palavras: uma embaixo da outra. */ larga?: boolean; /** Aparece quando erra, para ela entender. */ ajuda?: string; /** O que acontece no desenho quando acerta (a letra entra no lugar). */ encaixa?: string; /** A pergunta na voz da professora (arquivos de public/voz/aula, um depois do outro). */ voz?: string[]; /** O que ela diz quando acerta: a palavra em inglês. */ sabe?: string[] }
export interface Ajudante { foto(id: string): string; nome: string }

const um = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
const de = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const rep = (h: string, n: number) => Array.from({ length: n }, () => h).join('');
/** Três números: o certo e dois vizinhos que enganam. */
const numeros = (certo: number, perto: number[] = []): string[] => {
  const outros = [...new Set([...perto, certo - 1, certo + 1, certo + 2, certo - 2])].filter((x) => x > 0 && x !== certo);
  return mistura([certo, ...mistura(outros.slice(0, 4)).slice(0, 2)]).map(String);
};
const tres = (certo: string, errados: readonly string[]) => mistura([certo, ...mistura(errados).slice(0, 2)]);
const bolinhas = (linhas: number, porLinha: number) => `<div class="grupos">${rep(`<p>${rep('<i></i>', porLinha)}</p>`, linhas)}</div>`;
/** De contar: só o que se conta um a um (prato, copo e maço de capim confundem). */
const fruta = () => um(COMIDAS.filter((c) => !['agua', 'suco', 'capim', 'sopa', 'prato', 'ovo', 'tapioca'].includes(c.id)));
const tamanho = (n: number) => (n > 6 ? 'g' : n > 3 ? 'm' : 'p');

/* ---------- contas ---------- */
const OUTRAS = (certo: number, passo: number) => [certo + passo, certo - passo, certo + 1, certo - 1];
function conta(n: number, a: Ajudante): Pergunta {
  const f = fruta(), img = a.foto(f.id);
  const grande = (t: string) => `<div class="continha">${t}</div>`;
  if (n < 3) {
    const q = de(n === 2 ? 3 : 1, [4, 6, 9][n]);
    return { chave: `${f.id}${q}`, fala: 'conta', meio: `<div class="conta n${tamanho(q)}">${rep(img, q)}</div>`, opcoes: numeros(q).map((x) => (x === '0' ? String(q + 3) : x)), certo: String(q) };
  }
  if (n === 3 || n === 4) {
    const total = de(n === 3 ? 2 : 5, n === 3 ? 5 : 10), x = de(1, total - 1), y = total - x;
    return { chave: `${x}+${y}`, fala: 'esc_soma', meio: `<div class="juntar n${tamanho(Math.max(x, y) + 1)}"><span>${rep(img, x)}</span><b>+</b><span>${rep(img, y)}</span></div>${grande(`${x} + ${y}`)}`, opcoes: numeros(total), certo: String(total) };
  }
  if (n === 5) {
    const t = de(3, 10), s = de(1, t - 1);
    return { chave: `${t}-${s}`, fala: 'esc_tira', meio: `<div class="conta n${tamanho(t)}">${rep(img, t - s)}${rep(img.replace('<img', '<img class="foi"'), s)}</div>${grande(`${t} − ${s}`)}`, opcoes: numeros(t - s), certo: String(t - s) };
  }
  if (n === 6 || n === 7) {
    const max = n === 6 ? 20 : 99, soma = Math.random() < 0.5;
    const t = de(n === 6 ? 11 : 25, max), x = de(n === 6 ? 3 : 11, t - (n === 6 ? 3 : 11)), y = t - x;
    const r = soma ? t : y;
    return { chave: `${t}/${x}${soma}`, fala: 'esc_quanto', meio: grande(soma ? `${x} + ${y}` : `${t} − ${x}`), opcoes: numeros(r, n === 6 ? [] : [r + 10, r - 10]), certo: String(r), ajuda: n === 6 ? (soma ? `<div class="juntar"><span>${bolinhas(1, x)}</span><b>+</b><span>${bolinhas(1, y)}</span></div>` : undefined) : `<p class="dica">${soma ? `Junte primeiro as dezenas: ${Math.floor(x / 10) * 10} + ${Math.floor(y / 10) * 10}` : `Tire primeiro as dezenas: ${t} − ${Math.floor(x / 10) * 10}`}</p>` };
  }
  if (n < 11) {
    const x = um([[2, 5, 10], [3, 4, 6], [7, 8, 9]][n - 8]), y = de(2, 9), r = x * y;
    return { chave: `${x}x${y}`, fala: 'esc_quanto', meio: grande(`${y} × ${x}`), opcoes: numeros(r, OUTRAS(r, x)), certo: String(r), ajuda: bolinhas(y, x) };
  }
  if (n === 11) {
    const x = de(2, 9), y = de(2, 9);
    return { chave: `${x * y}:${x}`, fala: 'esc_quanto', meio: grande(`${x * y} ÷ ${x}`), opcoes: numeros(y), certo: String(y), ajuda: `<p class="dica">${x} vezes quanto dá ${x * y}?</p>${bolinhas(x, y)}` };
  }
  const x = de(2, 6), y = de(3, 9), z = de(1, Math.min(8, x * y - 2));
  const [texto, r] = um([
    [`${a.nome} tem ${x} caixas com ${y} balas em cada uma e ganhou mais ${z}. Quantas balas são ao todo?`, x * y + z],
    [`Na cesta tinha ${x * y + z} laranjas. ${a.nome} separou ${z} para a ovelha e repartiu o resto entre ${x} amigos. Quantas cada um ganhou?`, y],
    [`${a.nome} guarda ${y} moedinhas por dia. Depois de ${x} dias gastou ${z}. Quantas sobraram?`, x * y - z],
  ] as [string, number][]);
  return { chave: texto.replace(/\D/g, ''), fala: 'esc_quanto', meio: `<p class="problema">${texto}</p>`, opcoes: numeros(r, [r + x, r - z, r + z]), certo: String(r) };
}

/* ---------- letras ---------- */
/** Palavras com figura, já separadas em sílabas. */
const PALAVRAS: [string, string][] = [
  ['alface', 'al-fa-ce'], ['laranja', 'la-ran-ja'], ['cenoura', 'ce-nou-ra'], ['maca', 'ma-çã'], ['banana', 'ba-na-na'], ['melancia', 'me-lan-ci-a'], ['picole', 'pi-co-lé'], ['rosquinha', 'ros-qui-nha'], ['bolinho', 'bo-li-nho'],
  ['uva', 'u-va'], ['bolo', 'bo-lo'], ['sopa', 'so-pa'], ['milho', 'mi-lho'], ['queijo', 'quei-jo'], ['pipoca', 'pi-po-ca'], ['morango', 'mo-ran-go'], ['tapioca', 'ta-pi-o-ca'], ['abacate', 'a-ba-ca-te'],
  ['@ovelha', 'o-ve-lha'], ['@coelho', 'co-e-lho'], ['@leao', 'le-ão'], ['@jumento', 'ju-men-to'], ['@tartaruga', 'tar-ta-ru-ga'], ['@capi', 'ca-pi-va-ra'],
];
const PARECIDAS: Record<string, string> = { A: 'EO', B: 'PD', C: 'GQ', L: 'IT', M: 'NW', P: 'BR', R: 'PB', S: 'ZC', J: 'GI', T: 'FL', O: 'QC', D: 'BP', U: 'OV', Q: 'OG' };
const SILABAS = ['ba', 'ca', 'la', 'ma', 'pa', 'ra', 'ta', 'co', 'bo', 'lo', 'mo', 'le', 'me', 'pi', 'ju', 'tu', 'ran', 'lan', 'men', 'tar', 'ros', 'al', 'ce', 'ja', 've', 'fa', 'na', 'ru', 'lé', 'çã'];
const CERTINHAS: [string, string, string][][] = [
  [['caixa', 'caicha', 'cacha'], ['xícara', 'chícara', 'sícara'], ['peixe', 'peiche', 'pexe'], ['chave', 'xave', 'chavi'], ['abacaxi', 'abacachi', 'abacassi'], ['chinelo', 'xinelo', 'chinélo'], ['lixo', 'licho', 'lisso'], ['mochila', 'moxila', 'muchila'], ['chuva', 'xuva', 'chuiva'], ['enxada', 'enchada', 'inxada'], ['cachorro', 'caxorro', 'cachoro'], ['bexiga', 'bechiga', 'bixiga']],
  [['pássaro', 'pásaro', 'páçaro'], ['girafa', 'jirafa', 'guirafa'], ['coração', 'corassão', 'corasão'], ['tesoura', 'tezoura', 'tessoura'], ['gelo', 'jelo', 'guelo'], ['açúcar', 'assúcar', 'asúcar'], ['cozinha', 'cosinha', 'cozina'], ['professor', 'profesor', 'profeçor'], ['tigela', 'tijela', 'tiguela'], ['jeito', 'geito', 'jeto'], ['azul', 'asul', 'azuu'], ['bicicleta', 'bissicleta', 'biscicleta'], ['exercício', 'ezercício', 'exersício'], ['dançar', 'dansar', 'danssar']],
];
const PLURAL: [string, string, string, string][] = [['pão', 'pães', 'pãos', 'pões'], ['leão', 'leões', 'leãos', 'leães'], ['balão', 'balões', 'balãos', 'balães'], ['mão', 'mãos', 'mões', 'mãoes'], ['flor', 'flores', 'flors', 'florses'], ['animal', 'animais', 'animals', 'animales'], ['papel', 'papéis', 'papels', 'papeles'], ['jardim', 'jardins', 'jardims', 'jardines'], ['luz', 'luzes', 'luzs', 'luces'], ['coração', 'corações', 'coraçãos', 'coraçães'], ['anel', 'anéis', 'anels', 'aneles'], ['irmão', 'irmãos', 'irmões', 'irmães'], ['nuvem', 'nuvens', 'nuvems', 'nuveis']];
const CONTRARIO: [string, string, string, string][] = [['alegre', 'triste', 'contente', 'animado'], ['grande', 'pequeno', 'enorme', 'alto'], ['claro', 'escuro', 'brilhante', 'limpo'], ['cedo', 'tarde', 'agora', 'rápido'], ['cheio', 'vazio', 'pesado', 'lotado'], ['forte', 'fraco', 'firme', 'valente'], ['perto', 'longe', 'junto', 'dentro'], ['generoso', 'egoísta', 'bondoso', 'calmo'], ['corajoso', 'medroso', 'valente', 'forte'], ['verdade', 'mentira', 'certeza', 'história'], ['dormir', 'acordar', 'deitar', 'sonhar'], ['subir', 'descer', 'pular', 'escalar'], ['quente', 'frio', 'morno', 'fervendo'], ['paz', 'briga', 'calma', 'amizade']];
const ACENTO: [string, string, string][] = [['água', 'agua', 'aguá'], ['café', 'cafe', 'cáfe'], ['árvore', 'arvore', 'arvóre'], ['música', 'musica', 'musíca'], ['lâmpada', 'lampada', 'lampáda'], ['você', 'voce', 'vôce'], ['relógio', 'relogio', 'relôgio'], ['médico', 'medico', 'medíco'], ['ônibus', 'onibus', 'onibús'], ['fácil', 'facil', 'facíl'], ['pêssego', 'pessego', 'pességo'], ['bênção', 'benção', 'bençao']];
function letra(n: number, a: Ajudante): Pergunta {
  const [id, silabas] = um(PALAVRAS), partes = silabas.split('-'), palavra = partes.join('');
  const img = id[0] === '@' ? `<img src="./amigos/${id.slice(1)}.webp" alt="">` : a.foto(id);
  const Maiuscula = palavra[0].toUpperCase() + palavra.slice(1);
  if (n < 2) {
    const certo = semAcento(palavra)[0].toUpperCase();
    const outras = n ? [...(PARECIDAS[certo] ?? 'EI'), um([...'ABCLMPRT'].filter((x) => x !== certo && !PARECIDAS[certo]?.includes(x)))] : [...'ABCLMPRSTVDEFG'].filter((x) => x !== certo && !PARECIDAS[certo]?.includes(x));
    return { chave: id, fala: 'letra', meio: `<div class="letra">${img}<b><u>?</u>${palavra.slice(1)}</b></div>`, opcoes: tres(certo, outras), certo, encaixa: Maiuscula[0] };
  }
  if (n < 4) {
    const k = n === 2 ? 0 : de(1, partes.length - 1), certo = partes[k];
    const outras = SILABAS.filter((s) => s !== certo && s.length === certo.length);
    return { chave: id + k, fala: 'esc_silaba', meio: `<div class="letra">${img}<b>${partes.map((s, i) => (i === k ? '<u>?</u>' : s)).join('')}</b></div>`, opcoes: tres(certo, outras.length > 1 ? outras : SILABAS.filter((s) => s !== certo)), certo, encaixa: certo };
  }
  if (n === 4) {
    const outras = PALAVRAS.filter(([x]) => x !== id).map(([, s]) => s.replace(/-/g, ''));
    const iguais = outras.filter((s) => semAcento(s)[0] === semAcento(palavra)[0]);
    return { chave: id, fala: 'esc_palavra', meio: `<div class="letra">${img}</div>`, opcoes: mistura([palavra, ...(iguais.length ? [um(iguais)] : []), ...mistura(outras.filter((s) => !iguais.includes(s)))].slice(0, 3)), certo: palavra, larga: true };
  }
  if (n === 5) return { chave: id, fala: 'esc_silabas', titulo: 'Quantas sílabas?', meio: `<div class="letra">${img}<b>${palavra}</b></div>`, opcoes: numeros(partes.length, [2, 3, 4]).map((x) => (x === '0' ? '5' : x)), certo: String(partes.length), ajuda: `<div class="letra"><b>${partes.join(' · ')}</b></div>` };
  const lista = (l: readonly (readonly string[])[]) => um(l);
  if (n < 8 || n >= 10) {
    const [certo, ...errados] = lista(n >= 10 ? ACENTO : CERTINHAS[n - 6]);
    return { chave: certo, fala: 'esc_palavra', titulo: 'Qual está escrita certo?', meio: '', opcoes: tres(certo, errados), certo, larga: true };
  }
  const [de1, certo, ...errados] = lista(n === 8 ? PLURAL : CONTRARIO);
  return { chave: de1, fala: 'esc_palavra', titulo: n === 8 ? 'Um só, ou muitos?' : 'Qual é o contrário?', meio: `<div class="letra"><b>${n === 8 ? `um ${de1}, muitos…`.replace(/^um (flor|luz|mão|nuvem)/, 'uma $1').replace(/(uma .*), muitos/, '$1, muitas') : de1}</b></div>`, opcoes: tres(certo, errados), certo, larga: true };
}

/* ---------- relógio ---------- */
export function relogio(h: number, min: number, lado = 150): string {
  const giro = (g: number, r: number, l: number, cor: string) => `<line x1="50" y1="50" x2="${(50 + r * Math.sin((g * Math.PI) / 180)).toFixed(1)}" y2="${(50 - r * Math.cos((g * Math.PI) / 180)).toFixed(1)}" stroke="${cor}" stroke-width="${l}" stroke-linecap="round"/>`;
  return `<svg class="relogio" viewBox="0 0 100 100" width="${lado}" height="${lado}" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#4a2412" stroke-width="3.4"/><circle cx="50" cy="50" r="42.5" fill="none" stroke="#ffb52e" stroke-width="3.6"/>${Array.from({ length: 12 }, (_, i) => { const g = ((i + 1) * Math.PI) / 6; return `<text x="${(50 + 32 * Math.sin(g)).toFixed(1)}" y="${(50 - 32 * Math.cos(g) + 3.8).toFixed(1)}" text-anchor="middle" font-size="11" font-family="Lilita One" fill="#4a2412">${i + 1}</text>`; }).join('')}${giro((h % 12) * 30 + min / 2, 17, 5.4, '#4a2412')}${giro(min * 6, 27, 3.6, '#e5633a')}<circle cx="50" cy="50" r="3.8" fill="#4a2412"/></svg>`;
}
const dizHora = (h: number, min: number, n: number) => (n === 0 ? `${h} hora${h > 1 ? 's' : ''}` : n === 1 ? (min ? `${h} e meia` : `${h} hora${h > 1 ? 's' : ''}`) : `${h}:${String(min).padStart(2, '0')}`);
function hora(n: number): Pergunta {
  const h = de(1, 12), min = n === 0 ? 0 : n === 1 ? um([0, 30]) : n === 2 ? um([0, 15, 30, 45]) : de(1, 11) * 5;
  const anda = (q: number) => ((h - 1 + q + 12) % 12) + 1;
  if (n < 4) {
    const outros = [[anda(1), min], [anda(-1), min], ...(n ? [[h, n === 1 ? 30 - min : (min + (n === 2 ? 15 : 10)) % 60]] : [[anda(3), min]])] as [number, number][];
    // trocar os ponteiros é o engano mais comum: entra como opção
    if (n > 1 && min % 5 === 0) outros.unshift([min / 5 || 12, (h % 12) * 5]);
    const certo = dizHora(h, min, n);
    return { chave: `${h}${min}`, fala: 'esc_hora', meio: relogio(h, min), opcoes: tres(certo, [...new Set(outros.map(([a, b]) => dizHora(a, b, n)))].filter((x) => x !== certo).slice(0, 3)), certo, larga: n < 2, ajuda: n < 2 ? '<p class="dica">O ponteiro pequeno mostra a hora.</p>' : '<p class="dica">O pequeno mostra a hora. O grande mostra os minutos, de 5 em 5.</p>' };
  }
  const q = de(2, 5), certo = dizHora(anda(q), min, 4);
  return { chave: `${h}${min}+${q}`, fala: 'esc_hora', titulo: `E daqui a ${q} horas?`, meio: relogio(h, min), opcoes: tres(certo, [dizHora(anda(q + 1), min, 4), dizHora(anda(q - 1), min, 4), dizHora(h, (min + q * 5) % 60, 4)].filter((x) => x !== certo)), certo, ajuda: `<p class="dica">Agora são ${dizHora(h, min, 4)}. Conte mais ${q} horas.</p>` };
}

/* ---------- dinheiro ---------- */
const moeda = (v: number) => `<span class="valor v${v}"><img src="./arte/moeda.webp" alt=""><b>${v}</b></span>`;
function troco(n: number, a: Ajudante): Pergunta {
  if (n < 3) {
    const vals = n === 0 ? Array.from({ length: de(2, 7) }, () => 1) : Array.from({ length: de(2, n === 1 ? 3 : 4) }, () => um(n === 1 ? [1, 2, 5] : [2, 5, 10]));
    const t = vals.reduce((x, y) => x + y, 0);
    return { chave: vals.join(), fala: 'esc_troco', meio: `<div class="moedinhas">${vals.sort((x, y) => y - x).map(moeda).join('')}</div>`, opcoes: numeros(t, n === 2 ? [t + 5, t - 5] : []), certo: String(t), ajuda: n ? `<p class="dica">${vals.join(' + ')}</p>` : undefined };
  }
  const dois = n === 4, [f, g] = mistura(COMIDAS.filter((c) => c.id !== 'agua')), pago = dois ? um([20, 50]) : um([10, 20]);
  const p = de(3, dois ? pago / 2 - 1 : pago - 2), q = dois ? de(2, pago / 2 - 1) : 0, r = pago - p - q;
  const item = (c: { id: string }, v: number) => `<div class="comprado">${a.foto(c.id)}${moeda(v)}</div>`;
  return { chave: `${pago}${p}${q}`, fala: 'esc_troco', titulo: 'Quanto volta de troco?', meio: `<div class="moedinhas">${item(f, p)}${dois ? item(g, q) : ''}</div><p class="dica">Você pagou com ${pago}.</p>`, opcoes: numeros(r, [r + 1, r - 1, r + 10]), certo: String(r), ajuda: `<p class="dica">${pago} − ${p}${dois ? ` − ${q}` : ''}</p>` };
}

export function pergunta(m: Materia, n: number, a: Ajudante, ultima: string): Pergunta {
  for (let i = 0; ; i++) {
    const q = m === 'conta' ? conta(n, a) : m === 'letra' ? letra(n, a) : m === 'hora' ? hora(n) : troco(n, a);
    if (q.chave !== ultima || i > 8) return q;
  }
}
