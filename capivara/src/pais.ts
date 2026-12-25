/** Só para adultos: senha de quatro números, descanso e o resumo do que a criança aprendeu. Tudo fica no aparelho. */
import { boasEscolhas } from './educa';
import type { Estado } from './dados';
import { DISCIPLINAS, TOTAL } from './escola/aulas';
import { TAMANHO } from './escola/trilha';
import { DEGRAUS, IDADES, NOME_MATERIA, diaDe, type Materia } from './esperto';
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
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
/** As aulas de cada matéria: quantas fez e quantas com três estrelas. */
function aulasFeitas(e: Estado): string {
  const l = DISCIPLINAS.map((d) => ({ ...d, n: Object.entries(e.aulas).filter(([k]) => k.startsWith(`${d.id}.`)).map(([, x]) => x) })).filter((d) => d.n.length);
  return `<h3>Aulas da escola: ${Math.min(TOTAL, Object.keys(e.aulas).length)} de ${TOTAL}</h3>${l.length ? `<ul class="saberes">${l.map((d) => { const f = Math.min(TAMANHO[d.id], d.n.length); return `<li><strong>${d.nome}</strong><span>${f} de ${TAMANHO[d.id]} aulas</span><u><i style="width:${Math.round((f / TAMANHO[d.id]) * 100)}%"></i></u><em>${d.n.filter((x) => x === 3).length} com três estrelas</em></li>`; }).join('')}</ul>` : ''}`;
}
/** Tempo dos últimos sete dias e o que ela está aprendendo em cada matéria. */
export function resumo(e: Estado): string {
  const dias = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { nome: i === 6 ? 'hoje' : DIAS[d.getDay()], s: e.uso[diaDe(d)] ?? 0 }; });
  const maior = Math.max(600, ...dias.map((d) => d.s)), total = dias.reduce((a, d) => a + d.s, 0);
  const materias = (Object.keys(NOME_MATERIA) as Materia[]).filter((m) => e.escola[m]?.total);
  return `<h3>Tempo de jogo na semana: ${tempo(total)}</h3><div class="semana">${dias.map((d) => `<div><b>${d.s ? tempo(d.s) : ''}</b><i style="height:${Math.round((d.s / maior) * 64)}px"></i><span>${d.nome}</span></div>`).join('')}</div>
    ${aulasFeitas(e)}<h3>Contas, letras, horas e moedas</h3>${materias.length ? `<ul class="saberes">${materias.map((m) => { const s = e.escola[m]!, d = DEGRAUS[m]; return `<li><strong>${NOME_MATERIA[m]}</strong><span>${d[s.n]}</span><u><i style="width:${Math.round(((s.n + 1) / d.length) * 100)}%"></i></u><em>${s.certas} de ${s.total} de primeira</em></li>`; }).join('')}</ul>` : '<p class="menor">Ainda não foi à escola. Ela fica em Passear, no Centro.</p>'}
    ${boasEscolhas(e)}
    <p class="menor">${e.idade >= 0 ? `Idade: ${IDADES[e.idade].toLowerCase()} anos. ` : ''}A dificuldade sobe e desce sozinha com os acertos.</p>`;
}
