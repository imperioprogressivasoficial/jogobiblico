/**
 * O passe lendário comprado pelo adulto na Google Play.
 *
 * - Só o app de Android vende (android/…/Loja.java, a ponte `window.loja`). Sem a ponte, ou enquanto o produto não existe
 *   no Play Console, nada de compra aparece e o jogo continua inteiro.
 * - O preço vem escrito pela Google; aqui não há preço nenhum.
 * - Quem diz se o passe é da família é a Google. Guardamos só a última resposta, para funcionar sem internet.
 * - `?passe` no link mostra tudo com uma compra de mentira, que não cobra e só vale nesse link.
 */
interface Ponte { confere(): void; compra(): void }
type Aviso = 'preco' | 'dono' | 'livre' | 'pendente' | 'desistiu' | 'erro';
const busca = new URLSearchParams(location.search);
export const DE_MENTIRA = busca.has('passe') && !('loja' in window);
const CHAVE = DE_MENTIRA ? 'capivara.passe.teste' : 'capivara.passe';
const ponte = (): Ponte | undefined => (window as { loja?: Ponte }).loja;
const guardado = (): boolean => { try { return localStorage.getItem(CHAVE) === 'sim'; } catch { return false; } };
const guarda = (v: boolean): void => { try { if (v) localStorage.setItem(CHAVE, 'sim'); else localStorage.removeItem(CHAVE); } catch { /* navegação privada */ } };

let preco = DE_MENTIRA ? 'R$\u00a04,90' : '', dono = (DE_MENTIRA || !!ponte()) && guardado(), pendente = false;
const ouvem = new Set<(a: Aviso) => void>();
function chegou(a: Aviso, valor = ''): void {
  if (a === 'preco') preco = valor.replace(/\s/g, '\u00a0'); // "R$ 4,90" não quebra no meio
  if (a === 'dono') { dono = true; pendente = false; guarda(true); }
  if (a === 'livre') { dono = false; pendente = false; guarda(false); } // devolvido pela Google; o que já foi ganho fica
  if (a === 'pendente') pendente = true;
  for (const f of [...ouvem]) f(a);
}
Object.assign(window, { __passe: chegou });

ponte()?.confere();

export const passe = {
  dono: () => dono,
  pendente: () => pendente,
  preco: () => preco,
  /** Mostra a trilha lendária: já é da família, está para confirmar ou dá para comprar. */
  mostra: () => dono || pendente || !!preco,
  confere: () => ponte()?.confere(),
  compra(): void { if (DE_MENTIRA) setTimeout(chegou, 600, 'dono'); else ponte()?.compra(); },
  /** Avisa quando a Google responder. Devolve como parar de ouvir. */
  ouve(f: (a: Aviso) => void): () => void { ouvem.add(f); return () => ouvem.delete(f); },
};
