/** Só para adultos: senha de quatro números, descanso e o resumo do que a criança aprendeu. Tudo fica no aparelho. */
import { boasEscolhas } from './educa';
import { comoFoi } from './amiga/amiga';
import type { Estado } from './dados';
import { DISCIPLINAS, TOTAL } from './escola/aulas';
import { TAMANHO } from './escola/trilha';
import { DEGRAUS, IDADES, NOME_MATERIA, type Materia } from './esperto';
import { HABITOS, semana, soma, type Dia } from './diario';
import { EMOCOES } from './emocoes';
import { seguro } from './texto';
import { I } from './icones';
import type { Som } from './som';
import './pais.css';

const CHAVE = 'capivara.pais';
interface Guardada { sal: string; h: string }
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer), (x) => x.toString(16).padStart(2, '0')).join('');
/** Embaralha a senha: o número puro nunca fica escrito no aparelho. */
async function embaralha(senha: string, sal: string): Promise<string> {
  if (!crypto.subtle) return `s${[...`${sal}${senha}`].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7).toString(16)}`;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 60000 }, k, 256));
}
function guardada(): Guardada | null {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Guardada | null;
    return s && typeof s.sal === 'string' && typeof s.h === 'string' ? s : null;
  } catch { return null; }
}
export const temSenha = () => !!guardada();
async function guardaSenha(senha: string): Promise<void> {
  const sal = hex(crypto.getRandomValues(new Uint8Array(12)));
  try { localStorage.setItem(CHAVE, JSON.stringify({ sal, h: await embaralha(senha, sal) })); } catch { /* navegação privada */ }
}
export function tiraSenha(): void { try { localStorage.removeItem(CHAVE); } catch { /* navegação privada */ } }

/** Errou cinco vezes: espera meio minuto (e quem recarrega o jogo continua esperando). */
const TRAVA = 'capivara.trava';
const trava = (): { n: number; ate: number } => { try { const t = JSON.parse(localStorage.getItem(TRAVA) ?? 'null'); if (t && Number.isFinite(t.n) && Number.isFinite(t.ate)) return { n: t.n, ate: Math.min(t.ate, Date.now() + 30000) }; } catch { /* começa do zero */ } return { n: 0, ate: 0 }; };
const marca = (errou: boolean): void => { try { if (!errou) { localStorage.removeItem(TRAVA); return; } const n = trava().n + 1; localStorage.setItem(TRAVA, JSON.stringify(n >= 5 ? { n: 0, ate: Date.now() + 30000 } : { n, ate: 0 })); } catch { /* navegação privada */ } };
const espera = () => Math.ceil((trava().ate - Date.now()) / 1000);

export interface Porta { som: Som; titulo: string; texto?: string; segue(): void; /** Sem volta quando é a hora de descansar. */ volta?(): void }
const janela = () => document.querySelector<HTMLElement>('#janela')!;
function cartao(p: Porta, html: string, volta = p.volta): HTMLElement {
  const j = janela();
  j.className = 'on ajustes';
  j.innerHTML = `<div class="cartao">${volta ? `<button class="redondo fechar" aria-label="Voltar">${I.volta}</button>` : ''}<h2>${p.titulo}</h2>${html}</div>`;
  if (volta) j.querySelector<HTMLElement>('.fechar')!.onclick = () => { p.som.toque(); volta(); };
  return j;
}
/** Quatro números num teclado próprio: o teclado do celular cobria o cartão. */
function teclado(p: Porta, texto: string, pronto: (v: string) => void, extra = '', volta = p.volta): HTMLElement {
  const j = cartao(p, `<p>${texto}</p><div class="senha" aria-live="polite"><i></i><i></i><i></i><i></i></div><div class="teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button type="button" data-t="${n}">${n}</button>`).join('')}<button type="button" data-t="x" aria-label="Apagar">${I.volta}</button></div>${extra}`, volta);
  let v = '';
  const pinta = () => j.querySelectorAll('.senha i').forEach((x, i) => { x.textContent = j.dataset.mostra === 'sim' ? v[i] ?? '' : ''; x.classList.toggle('cheia', i < v.length); });
  j.dataset.mostra = 'nao';
  j.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => {
    b.onclick = () => {
      if (v.length === 4) return;
      p.som.toque();
      v = b.dataset.t === 'x' ? v.slice(0, -1) : v + b.dataset.t;
      pinta();
      if (v.length === 4) setTimeout(() => pronto(v), 160);
    };
  });
  return j;
}
const adulto = (ano: string) => { const i = new Date().getFullYear() - Number(ano); return i >= 18 && i <= 100; };

/** Pergunta por um adulto. Com senha criada, pede a senha; sem ela, o ano em que nasceu. Conta de tabuada não serve: quem tem 9 anos já sabe. */
export function porta(p: Porta): void {
  const falta = espera();
  if (falta > 0) {
    cartao(p, `<p>Muitas tentativas. Espere <b id="falta">${falta}</b> segundos.</p>`);
    const t = setInterval(() => { const o = document.querySelector('#falta'); if (!o) { clearInterval(t); return; } if (espera() > 0) o.textContent = String(espera()); else { clearInterval(t); porta(p); } }, 500);
    return;
  }
  const g = guardada(), intro = p.texto ? `${p.texto}<br>` : '';
  const errou = () => { p.som.nao(); marca(true); porta(p); };
  if (!g) {
    teclado(p, `${intro}Chame um adulto. Em que ano você nasceu?`, (v) => { if (adulto(v)) { marca(false); p.som.faz('confirma'); p.segue(); } else errou(); }).dataset.mostra = 'sim';
    return;
  }
  const j = teclado(p, `${intro}Digite a senha dos pais.`, async (v) => { if ((await embaralha(v, g.sal)) === g.h) { marca(false); p.som.faz('confirma'); p.segue(); } else errou(); }, '<button class="texto" id="b-esqueci" type="button">Esqueci a senha</button>');
  j.querySelector<HTMLElement>('#b-esqueci')!.onclick = () => { p.som.toque(); esqueci(p); };
}
/** Esqueceu: ano de nascimento e uma conta grande, e a senha é apagada para criar outra. */
function esqueci(p: Porta): void {
  const [a, b] = [13 + Math.floor(Math.random() * 6), 112 + Math.floor(Math.random() * 80)];
  const volta = () => porta(p), errou = () => { p.som.nao(); marca(true); porta(p); };
  teclado(p, 'Em que ano você nasceu?', (ano) => {
    if (!adulto(ano)) { errou(); return; }
    teclado(p, `Quanto é ${a} × ${b}?`, (r) => { if (Number(r) === a * b) { marca(false); tiraSenha(); p.som.faz('confirma'); p.segue(); } else errou(); }, '', volta).dataset.mostra = 'sim';
  }, '', volta).dataset.mostra = 'sim';
}
/** Criar ou trocar a senha: digita duas vezes. */
export function criaSenha(som: Som, pronto: (criou: boolean) => void): void {
  const p: Porta = { som, titulo: 'Senha dos pais', segue: () => pronto(true), volta: () => pronto(false) };
  const primeira = (aviso = '') => teclado(p, aviso || 'Escolha 4 números que a criança não saiba.', (v) => {
    teclado(p, 'Digite de novo para confirmar.', async (w) => { if (v !== w) { som.nao(); primeira('Ficou diferente. Escolha os 4 números de novo.'); return; } await guardaSenha(v); som.brilho(); pronto(true); });
  });
  primeira();
}

/* ---------- resumo ---------- */
const tempo = (s: number) => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
/** As aulas de cada matéria: quantas fez e quantas com três estrelas. */
function aulasFeitas(e: Estado): string {
  const l = DISCIPLINAS.map((d) => ({ ...d, n: Object.entries(e.aulas).filter(([k]) => k.startsWith(`${d.id}.`)).map(([, x]) => x) })).filter((d) => d.n.length);
  return `<h3>Aulas da escola: ${Math.min(TOTAL, Object.keys(e.aulas).length)} de ${TOTAL}</h3>${l.length ? `<ul class="saberes">${l.map((d) => { const f = Math.min(TAMANHO[d.id], d.n.length); return `<li><strong>${d.nome}</strong><span>${f} de ${TAMANHO[d.id]} aulas</span><u><i style="width:${Math.round((f / TAMANHO[d.id]) * 100)}%"></i></u><em>${d.n.filter((x) => x === 3).length} com três estrelas</em></li>`; }).join('')}</ul>` : ''}`;
}
/** Compara com a semana de antes, com palavras: "2 a mais". */
const compara = (a: number, b: number, diz: (n: number) => string): string => (!b ? '' : a === b ? 'igual' : `${diz(Math.abs(a - b))} a ${a > b ? 'mais' : 'menos'}`);
const ladrilho = (nome: string, v: string, nota: string) => `<div><strong>${v}</strong><span>${nome}</span>${nota ? `<em>${nota}</em>` : ''}</div>`;
/** O que fazer em casa com cada matéria do dia a dia. */
const EM_CASA: Record<Materia, string> = {
  conta: 'Conte as frutas e os degraus com ela.', letra: 'Leia uma placa ou um rótulo juntos.', hora: 'Pergunte as horas no relógio de casa.', troco: 'Deixe ela contar as moedas na padaria.',
};
/** Uma pergunta por dia para puxar conversa. Abertas: não dá para responder só "sim" ou "não". */
const CONVERSAS = ['Qual foi a melhor parte do seu dia?', 'Quem você ajudou hoje?', 'Pelo que você quer agradecer hoje?', 'O que foi difícil hoje? Como você resolveu?', 'Com quem você brincou? Do que brincaram?', 'O que te fez rir hoje?', 'Se a sua capivara falasse com a gente, o que ela contaria?', 'O que você quer aprender amanhã?', 'Teve alguma coisa que te deixou triste? Quer me contar?', 'Qual lugar do jogo você mais gosta? Por quê?'];
const melhor = (e: Estado) => (Object.keys(NOME_MATERIA) as Materia[]).map((m) => ({ m, s: e.escola[m] })).filter((x) => (x.s?.total ?? 0) >= 6).map((x) => ({ m: x.m, q: x.s!.certas / x.s!.total })).sort((a, b) => b.q - a.q);

/** O painel de uma criança: a semana em números, os hábitos, o que vai bem, o que treinar junto e tudo o que já fez na escola. */
export function painel(e: Estado, nome: string): string {
  const s = semana(e), a = semana(e, 1), t = (l: Dia[]) => l.reduce((x, d) => x + d.uso, 0), jogou = (l: Dia[]) => l.filter((d) => d.uso >= 60).length;
  const maior = Math.max(600, ...s.map((d) => d.uso)), todas = soma(s, 'todas'), certas = soma(s, 'certas'), antes = soma(a, 'todas');
  const q = todas >= 5 ? Math.round((certas / todas) * 100) : -1, qa = antes >= 5 ? Math.round((soma(a, 'certas') / antes) * 100) : 0;
  const m = melhor(e), bem = m.filter((x) => x.q >= 0.75).slice(0, 2), treina = m.filter((x) => x.q < 0.6).slice(-2).reverse();
  const materias = (Object.keys(NOME_MATERIA) as Materia[]).filter((x) => e.escola[x]?.total);
  const sentidos = EMOCOES.filter((x) => e.sentiu[x.id]).sort((x, y) => e.sentiu[y.id] - e.sentiu[x.id]);
  const dica = CONVERSAS[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % CONVERSAS.length];
  return `<p class="menor">${e.idade >= 0 ? `${IDADES[e.idade]} anos. ` : ''}Os últimos 7 dias${t(a) ? ', comparados com os 7 de antes' : ''}.</p>
    <div class="ladrilhos">${ladrilho('de jogo', tempo(t(s)), compara(Math.round(t(s) / 60), Math.round(t(a) / 60), (n) => tempo(n * 60)))}${ladrilho('dias no jogo', `${jogou(s)} de 7`, compara(jogou(s), jogou(a), String))}${ladrilho('aulas feitas', String(soma(s, 'aulas')), compara(soma(s, 'aulas'), soma(a, 'aulas'), String))}${ladrilho('certas de primeira', q < 0 ? 'poucas respostas' : `${q}%`, q < 0 || !qa ? '' : compara(q, qa, (n) => `${n} ponto${n > 1 ? 's' : ''}`))}</div>
    <h3>Tempo de jogo por dia</h3><div class="semana">${s.map((d) => `<div${d.hoje ? ' class="hoje"' : ''}><b>${d.uso >= 30 ? tempo(d.uso) : ''}</b><i style="height:${Math.round((d.uso / maior) * 64)}px"></i><span>${d.nome}</span></div>`).join('')}</div>
    <h3>Cuidados no jogo</h3><table class="habitos"><thead><tr><td></td>${s.map((d) => `<th scope="col">${d.nome}</th>`).join('')}</tr></thead><tbody>${HABITOS.map(([k, n]) => `<tr><th scope="row">${n}</th>${s.map((d) => `<td>${d.notas[k] ? `<i role="img" aria-label="sim">${I.certo}</i>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>
    ${bem.length ? `<h3>Vai muito bem em</h3><ul class="saberes">${bem.map((x) => `<li><strong>${NOME_MATERIA[x.m]}</strong><span>${Math.round(x.q * 100)}% de primeira</span></li>`).join('')}</ul>` : ''}
    ${treina.length ? `<h3>Vale treinar junto</h3><ul class="saberes">${treina.map((x) => `<li><strong>${NOME_MATERIA[x.m]}</strong><span>${Math.round(x.q * 100)}% de primeira</span><em>${EM_CASA[x.m]}</em></li>`).join('')}</ul>` : ''}
    ${comoFoi(e, nome)}
    <div class="conversa-hoje"><span>Para conversar hoje com ${seguro(nome)}</span><strong>${dica}</strong></div>
    ${sentidos.length ? `<h3>Sentimentos que ela trabalhou</h3><ul class="saberes">${sentidos.map((x) => `<li><strong>${x.nome}</strong><span>${e.sentiu[x.id]} ${e.sentiu[x.id] > 1 ? 'vezes' : 'vez'}</span></li>`).join('')}</ul>` : ''}
    ${aulasFeitas(e)}<h3>Contas, letras, horas e moedas</h3>${materias.length ? `<ul class="saberes">${materias.map((x) => { const y = e.escola[x]!, d = DEGRAUS[x]; return `<li><strong>${NOME_MATERIA[x]}</strong><span>${d[y.n]}</span><u><i style="width:${Math.round(((y.n + 1) / d.length) * 100)}%"></i></u><em>${y.certas} de ${y.total} de primeira</em></li>`; }).join('')}</ul>` : '<p class="menor">Ainda não foi à escola. Ela fica em Passear, no Centro.</p>'}
    ${boasEscolhas(e)}
    <p class="menor">A dificuldade sobe e desce sozinha com os acertos.</p>`;
}
