/** A conta da família: criar, entrar, trocar a senha, sair e excluir. Só o adulto chega aqui, e jogar sem conta continua valendo. */
import { seguro } from '../texto';
import { I } from '../icones';
import type { Som } from '../som';
import * as nuvem from './nuvem';
import { Falha } from './nuvem';
import './conta.css';

export interface MesaConta { som: Som; volta(): void; /** "Salvo hoje às 14:32" */ salvoEm(q: number): string; /** Abre a política de privacidade e volta para cá. */ politica(volta: () => void): void }
const ERROS: Record<string, string> = {
  rede: 'Sem internet agora. Confira a conexão e tente de novo.', email: 'Confira o e-mail. Parece que falta alguma coisa.', senhacurta: 'A senha precisa de pelo menos 8 letras ou números.', senhafacil: 'Essa senha é fácil de adivinhar. Escolha outra.',
  codigo: 'O código não confere. Olhe de novo no e-mail.', venceu: 'Este código já venceu. Peça outro.', errada: 'O e-mail ou a senha não confere.', espere: 'Foram muitas tentativas. Espere 10 minutos e tente de novo.', muitascartas: 'Já mandamos vários códigos para este e-mail. Tente daqui a uma hora.',
  correio: 'O e-mail não saiu agora. Tente daqui a pouco.', aceite: 'Marque as duas caixinhas para continuar.', entre: 'Por segurança, entre de novo com a senha.', muitos: 'A conta já tem o máximo de jogadores.',
};
export const erroEmPalavras = (e: unknown): string => ERROS[e instanceof Falha ? e.qual : ''] ?? 'Não deu certo agora. Tente daqui a pouco.';
/** O que a pessoa já escreveu não se perde ao ir e voltar. */
let email = '';

export function telaConta(m: MesaConta, direto: '' | 'entrar' = ''): void {
  const { som } = m, j = document.querySelector<HTMLElement>('#janela')!, $ = <T extends HTMLElement = HTMLElement>(q: string) => j.querySelector<T>(q)!;
  const cartao = (html: string, volta: () => void) => {
    j.className = 'on ajustes contas familia'; j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Voltar">${I.volta}</button>${html}</div>`;
    $('.fechar').onclick = () => { som.toque(); volta(); };
  };
  const clica = (q: string, f: () => void) => { const b = $(q); if (b) b.onclick = () => { som.toque(); f(); }; };
  const campoEmail = () => `<label for="c-email">E-mail</label><input id="c-email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="120" value="${seguro(email)}">`;
  const campoSenha = (nova: boolean, nome = 'Senha') => `<label for="c-senha">${nome}</label><div class="olho"><input id="c-senha" type="password" autocomplete="${nova ? 'new' : 'current'}-password" autocapitalize="none" spellcheck="false" maxlength="200"><button type="button" id="b-olho" aria-pressed="false">Mostrar</button></div>${nova ? '<em class="dica">Pelo menos 8 letras ou números.</em>' : ''}`;
  const ERRO = '<p class="erro" role="alert"></p>', vai = (nome: string, cor = 'verde') => `<button class="acao ${cor}" type="submit"><span>${nome}</span></button>`;
  const reclama = (t: string, campo = '') => { const p = $('.erro'); if (!p) return; p.textContent = t; som.nao(); if (campo) $(campo)?.focus({ preventScroll: true }); p.scrollIntoView({ block: 'nearest' }); };
  /** Enquanto o pedido vai e volta, o botão espera: dois toques não mandam duas vezes. */
  function formulario(indo: string, manda: () => Promise<void>, campo = ''): void {
    const f = $<HTMLFormElement>('form'), b = $('form [type=submit]') as HTMLButtonElement, nome = b.innerHTML, olho = $('#b-olho');
    if (olho) olho.onclick = () => { const c = $<HTMLInputElement>('#c-senha'), ve = c.type === 'password'; c.type = ve ? 'text' : 'password'; olho.textContent = ve ? 'Esconder' : 'Mostrar'; olho.setAttribute('aria-pressed', String(ve)); som.toque(); };
    f.noValidate = true;
    f.onsubmit = async (ev) => {
      ev.preventDefault(); if (b.disabled) return; som.toque(); $('.erro').textContent = ''; b.disabled = true; b.setAttribute('aria-busy', 'true'); const t = setTimeout(() => { b.innerHTML = `<span>${indo}</span>`; }, 150);
      try { await manda(); } catch (e) { if (f.isConnected) reclama(erroEmPalavras(e), campo); } finally { clearTimeout(t); b.disabled = false; b.removeAttribute('aria-busy'); b.innerHTML = nome; }
    };
  }
  const valor = (q: string) => $<HTMLInputElement>(q).value, pegaEmail = (): string => { email = valor('#c-email').trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Falha('email'); return email; };
  const codigo = (): string => { const c = valor('#c-codigo').replace(/\D/g, ''); if (c.length !== 6) throw new Falha('codigo'); return c; }, senhaNova = (): string => { const s = valor('#c-senha'); if (s.length < 8) throw new Falha('senhacurta'); return s; };

  function comeco(): void {
    const c = nuvem.conta(); if (c?.chave) { aConta(); return; } if (c) email = c.email;
    cartao(`<h2>Conta da família</h2><p>O jogo fica guardado também na internet. Trocou de celular? É só entrar, e está tudo lá.</p><button class="acao verde" id="b-criar"><span>Criar conta</span></button><button class="acao azul" id="b-entrar"><span>Já tenho conta</span></button><p class="menor">É grátis, e só um adulto pode criar. Quem preferir continua jogando sem conta.</p>`, m.volta);
    clica('#b-criar', criar); clica('#b-entrar', () => entrar());
  }
  function criar(marcou = false): void {
    cartao(`<h2>Criar conta</h2><form>${campoEmail()}<label class="marca"><input type="checkbox" id="c-adulto" ${marcou ? 'checked' : ''}><span>Tenho mais de 18 anos e sou responsável pelas crianças que jogam aqui.</span></label><label class="marca"><input type="checkbox" id="c-aceite" ${marcou ? 'checked' : ''}><span>Autorizo guardar o nome, a faixa de idade e o jogo delas em um servidor nos Estados Unidos.</span></label><button class="texto" type="button" id="b-politica">Ler a política de privacidade</button>${ERRO}${vai('Receber o código')}</form>`, comeco);
    clica('#b-politica', () => { const x = $<HTMLInputElement>('#c-adulto').checked && $<HTMLInputElement>('#c-aceite').checked; email = valor('#c-email').trim(); m.politica(() => criar(x)); });
    formulario('Enviando…', async () => { pegaEmail(); if (!$<HTMLInputElement>('#c-adulto').checked || !$<HTMLInputElement>('#c-aceite').checked) throw new Falha('aceite'); await pedeEsegue(false); });
  }
  /** Pede o código e mostra onde digitar. Se acabou de pedir, o de antes ainda vale. */
  async function pedeEsegue(trocar: boolean): Promise<void> { let falta = 60; try { await nuvem.pedeCodigo(email, trocar); } catch (e) { if (!(e instanceof Falha) || e.qual !== 'acabou') throw e; falta = Number(e.mais.espera) || 60; } digita(trocar, falta); }
  function digita(trocar: boolean, falta: number): void {
    cartao(`<h2>${trocar ? 'Nova senha' : 'Falta pouco'}</h2><p>Mandamos um código para <b>${seguro(email)}</b>. Se não chegar, olhe também no spam.</p><form><label for="c-codigo">Código do e-mail</label><input id="c-codigo" class="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="7"><input class="oculto" type="email" autocomplete="username" value="${seguro(email)}" tabindex="-1" aria-hidden="true">${campoSenha(true, trocar ? 'Senha nova' : 'Crie uma senha')}${ERRO}${vai(trocar ? 'Trocar a senha' : 'Criar conta')}<button class="texto" type="button" id="b-outro" disabled></button></form>`, trocar ? () => entrar() : () => criar(true));
    const b = $<HTMLButtonElement>('#b-outro'), ate = Date.now() + falta * 1000, conta = () => { if (!b.isConnected) { clearInterval(t); return; } const s = Math.ceil((ate - Date.now()) / 1000); b.disabled = s > 0; b.textContent = s > 0 ? `Outro código em ${s} s` : 'Mandar outro código'; if (s <= 0) clearInterval(t); }, t = window.setInterval(conta, 500); conta();
    b.onclick = () => { som.toque(); b.disabled = true; pedeEsegue(trocar).catch((e) => { b.disabled = false; reclama(erroEmPalavras(e)); }); };
    formulario(trocar ? 'Trocando…' : 'Criando…', async () => { const c = codigo(), s = senhaNova(); await (trocar ? nuvem.troca(email, c, s) : nuvem.cria(email, c, s)); som.brilho(); await guardaTudo(trocar ? 'Senha trocada' : 'Conta criada', !trocar); });
  }
  function entrar(volta = direto === 'entrar' ? m.volta : comeco): void {
    cartao(`<h2>Entrar</h2><form>${campoEmail()}${campoSenha(false)}${ERRO}${vai('Entrar')}<button class="texto" type="button" id="b-esqueci">Esqueci a senha</button></form>`, volta);
    clica('#b-esqueci', () => { email = valor('#c-email').trim(); esqueci(() => entrar(volta)); });
    formulario('Entrando…', async () => { pegaEmail(); const s = valor('#c-senha'); if (!s) throw new Falha('errada'); await nuvem.entra(email, s); som.brilho(); await guardaTudo('Bem-vindo de volta', false); });
  }
  function esqueci(volta: () => void): void {
    cartao(`<h2>Esqueci a senha</h2><p>Mandamos um código para o e-mail da conta, e você escolhe outra senha.</p><form>${campoEmail()}${ERRO}${vai('Receber o código')}</form>`, volta);
    formulario('Enviando…', async () => { pegaEmail(); await pedeEsegue(true); });
  }
  /** Entrou: junta os jogos daqui com os da conta. Num celular que já tinha outros jogos, pergunta antes. */
  async function guardaTudo(titulo: string, nova: boolean): Promise<void> {
    let meus: { id: string; jogador: string }[] = []; if (!nova) try { meus = (await nuvem.soDaqui()).filter((p) => !nuvem.eDaqui(p.id)); } catch { /* sem internet: pergunta na próxima */ }
    if (!meus.length) { await chega(titulo); return; }
    const um = meus.length === 1; cartao(`<h2>${um ? 'Juntar este jogo?' : 'Juntar estes jogos?'}</h2><ul class="jogadores">${meus.map((p) => `<li><span>${seguro(p.jogador)}</span></li>`).join('')}</ul><p>${um ? 'Este jogo está' : 'Estes jogos estão'} só neste aparelho. Quer guardar também na conta da família?</p><button class="acao verde" id="b-sim"><span>Juntar</span></button><button class="texto" id="b-fica">Deixar só neste aparelho</button>`, () => { nuvem.deixaFora(meus.map((p) => p.id)); void chega(titulo); });
    clica('#b-sim', () => void chega(titulo)); clica('#b-fica', () => { nuvem.deixaFora(meus.map((p) => p.id)); void chega(titulo); });
  }
  async function chega(titulo: string): Promise<void> {
    cartao(`<h2>${titulo}</h2><p role="status">Guardando os jogos…</p>`, m.volta); const aqui = $('.cartao'); let erro = '';
    try { await nuvem.sincroniza(); } catch (e) { erro = erroEmPalavras(e); } if (!aqui.isConnected) return;
    cartao(erro ? `<h2>${titulo}</h2><p>Os jogos ainda não foram guardados. ${erro}</p><button class="acao azul" id="b-denovo"><span>Tentar de novo</span></button>` : `<h2>${titulo}</h2><p>Os jogos da família estão guardados. Em outro celular, toque em <b>Já tenho conta</b> e entre com este e-mail.</p><button class="acao verde" id="b-pronto"><span>Pronto</span></button>`, m.volta);
    if (!erro) som.faz('confirma'); clica('#b-pronto', m.volta); clica('#b-denovo', () => void chega(titulo));
  }
  function aConta(aviso = ''): void {
    const c = nuvem.conta(); if (!c) { comeco(); return; }
    cartao(`<h2>Conta da família</h2><div class="ficha"><div><strong class="email">${seguro(c.email)}</strong><em>${c.salvo ? m.salvoEm(c.salvo) : 'Ainda não guardou'}</em></div></div>${aviso ? `<p class="erro" role="alert">${aviso}</p>` : ''}<p class="menor">Os jogos vão para a conta sozinhos, quando há internet.</p><button class="acao verde" id="b-ja"><span>Guardar agora</span></button><div class="lado-a-lado"><button class="acao azul" id="b-troca"><span>Trocar senha</span></button><button class="acao azul" id="b-sai"><span>Sair</span></button></div><button class="texto" id="b-exclui">Excluir a conta</button>`, m.volta);
    clica('#b-ja', () => { const b = $<HTMLButtonElement>('#b-ja'); b.disabled = true; b.innerHTML = '<span>Guardando…</span>'; nuvem.sincroniza().then(() => { if (b.isConnected) { som.faz('confirma'); aConta(); } }, (e) => { if (!b.isConnected) return; som.nao(); if (nuvem.conta()?.chave) aConta(erroEmPalavras(e)); else { email = c.email; entrar(m.volta); reclama(ERROS.entre); } }); });
    clica('#b-troca', () => { email = c.email; cartao(`<h2>Trocar senha</h2><p>Mandamos um código para <b>${seguro(email)}</b>, e você escolhe a senha nova. Os outros celulares saem da conta.</p><form>${ERRO}${vai('Receber o código')}</form>`, aConta); formulario('Enviando…', () => pedeEsegue(true)); });
    clica('#b-sai', () => { cartao('<h2>Sair da conta?</h2><p>Os jogos continuam neste aparelho e também na conta. Aqui, eles param de ir para a internet.</p><button class="acao azul" id="b-sim"><span>Sair</span></button><button class="texto" id="b-fica">Ficar na conta</button>', aConta); clica('#b-fica', aConta); clica('#b-sim', () => { void nuvem.sincroniza().catch(() => 0).then(() => nuvem.sai()).then(comeco); const b = $<HTMLButtonElement>('#b-sim'); b.disabled = true; b.innerHTML = '<span>Saindo…</span>'; }); });
    clica('#b-exclui', excluir);
  }
  function excluir(): void {
    cartao(`<h2>Excluir a conta?</h2><p>O e-mail e os jogos guardados na internet são apagados na hora, e somem das cópias de segurança em até 7 dias. Os jogos deste aparelho continuam aqui.</p><form><input class="oculto" type="email" autocomplete="username" value="${seguro(nuvem.conta()?.email ?? '')}" tabindex="-1" aria-hidden="true">${campoSenha(false)}${ERRO}${vai('Excluir a conta', 'perigo')}<button class="texto" type="button" id="b-fica">Não excluir</button></form>`, aConta);
    clica('#b-fica', aConta); formulario('Excluindo…', async () => { const s = valor('#c-senha'); if (!s) throw new Falha('errada'); await nuvem.exclui(s); email = ''; cartao('<h2>Conta excluída</h2><p>O e-mail e os jogos saíram da internet. Os deste aparelho continuam aqui.</p><button class="acao verde" id="b-pronto"><span>Pronto</span></button>', m.volta); clica('#b-pronto', m.volta); });
  }
  if (direto === 'entrar') entrar(); else comeco();
}
/** O cartão da família no alto da tela Contas. */
export function fichaDaFamilia(salvoEm: (q: number) => string): string {
  const c = nuvem.conta(); if (!c) return '<div class="ficha familia"><div><strong>Conta da família</strong><span>Abra o jogo em outro celular</span></div><p><button id="b-familia">Criar ou entrar</button></p></div>';
  return `<div class="ficha familia"><div><strong class="email">${seguro(c.email)}</strong>${c.chave ? `<em>${c.salvo ? salvoEm(c.salvo) : 'Ainda não guardou'}</em>` : '<span>Entre de novo para guardar</span>'}</div><p><button id="b-familia">${c.chave ? 'Ver conta' : 'Entrar'}</button></p></div>`;
}
