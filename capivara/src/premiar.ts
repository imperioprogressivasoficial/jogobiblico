/** Os prêmios sempre à vista: a roleta e o presente do dia, um embaixo do outro, do lado contrário ao da mochila. */
import type { Estado } from './dados';
import { passe } from './compra';
import { RODA, bauEspera, lendasDevidas, podeGirar, temPresente } from './premios';

export interface Mesa { e: Estado; som: { toque(): void }; /** Menos movimento na tela. */ readonly calmo: boolean; /** Nada aberto nem acontecendo agora. */ livre(): boolean; roda(): void; presente(): void; bau(): void }

export function premiar(m: Mesa) {
  const d = document.createElement('div');
  d.id = 'premiar';
  d.innerHTML = `<button type="button" id="b-pr-roda" aria-label="Roleta de prêmios"><span>${RODA}</span><i></i></button><button type="button" id="b-pr-presente" aria-label="Presente do dia"><img src="./fotos/d_presente.webp" alt=""><i></i></button>`;
  document.querySelector('#ui')!.append(d);
  const [roda, presente] = [...d.children] as HTMLButtonElement[], foto = presente.querySelector('img')!;
  const toca = (b: HTMLButtonElement, f: () => void) => { b.onclick = () => { if (!m.livre()) return; m.som.toque(); f(); }; };
  toca(roda, () => m.roda());
  toca(presente, () => (bauEspera(m.e) ? m.bau() : m.presente()));
  /** Mostra o que dá para pegar agora: a bolinha vermelha, e o baú no lugar do presente quando tem baú de nível esperando. */
  function pinta(): void {
    const { e } = m, bau = bauEspera(e) > 0, qual = bau ? './fotos/d_bau.webp' : './fotos/d_presente.webp';
    d.hidden = !e.aprendeu;
    d.classList.toggle('calmo', m.calmo);
    roda.classList.toggle('tem', podeGirar(e));
    presente.classList.toggle('tem', bau || temPresente(e) || lendasDevidas(e, passe.dono()).length > 0);
    if (foto.getAttribute('src') !== qual) { foto.src = qual; presente.setAttribute('aria-label', bau ? 'Abrir o baú' : 'Presente do dia'); }
  }
  pinta();
  return { pinta };
}
