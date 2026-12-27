/**
 * Saiu versão nova do jogo no site: a aba que ficou aberta troca sozinha, num momento calmo e com o jogo já guardado.
 * No aplicativo o arquivo é sempre o mesmo do pacote, então aqui nunca acontece nada.
 */
const NOME = /assets\/(index-[\w-]+\.js)/;
/** O arquivo principal desta aba: na página pronta ele aparece dentro do próprio script de entrada (vite.config.ts). */
const daqui = [...document.scripts].map((x) => NOME.exec(x.src || x.textContent || '')?.[1]).find(Boolean) ?? '';
let nova = '', vendo = false, ultima = 0;
/** Só uma recarga por versão: se o endereço insistir na antiga, o jogo segue como está. */
const jaTentou = (): boolean => { try { return sessionStorage.getItem('capivara.nova') === nova; } catch { return true; } };
async function confere(): Promise<void> {
  if (!daqui || vendo || nova || document.hidden || Date.now() - ultima < 60e3) return;
  vendo = true;
  ultima = Date.now();
  try {
    const r = await fetch(location.pathname, { cache: 'no-store' }), tem = r.ok ? NOME.exec(await r.text())?.[1] : '';
    if (tem && tem !== daqui) nova = tem;
  } catch { /* sem internet: confere depois */ }
  vendo = false;
}
/** `calma`: ninguém está no meio de nada. `guarda`: salva antes de recarregar. */
export function atualiza(calma: () => boolean, guarda: () => void): void {
  const troca = () => { if (!nova || jaTentou() || !calma()) return; try { sessionStorage.setItem('capivara.nova', nova); } catch { return; } guarda(); location.reload(); };
  const olha = () => { void confere().then(troca); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) olha(); });
  addEventListener('pageshow', (ev) => { if (ev.persisted) olha(); });
  setInterval(olha, 6 * 60e3);
  setInterval(troca, 4e3);
  // um pedaço do jogo que só a versão antiga conhecia já não está no site
  addEventListener('vite:preloadError', () => { ultima = 0; olha(); });
}
