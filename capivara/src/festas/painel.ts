/** Painel dos temas: a criança escolhe a festa e o clima e vê a mudança na hora. */
import { I } from '../icones';
import { MUNDOS } from '../mundos/lista';
import type { Som } from '../som';
import { CLIMAS, FESTAS, escolha, escolhe, festaDoDia, tema, type Escolha } from './temas';

const foto = (id: string) => `<img src="./arte/festa_${id}.webp" alt="" loading="lazy">`;
export function painelTemas(m: { prontas: string[]; som: Som; mudou(): void; fecha(): void }): void {
  const j = document.querySelector<HTMLElement>('#janela')!;
  const hoje = tema(festaDoDia());
  const cs = CLIMAS.filter((c) => c.id === 'normal' || m.prontas.includes(c.id));
  const climas = cs.length < 2 ? '' : `<h3>Clima</h3><div class="quadros tres">${cs.map((c) => `<button data-clima="${c.id}" class="${c.id}">${foto(c.id)}<b>${c.nome}</b></button>`).join('')}</div>`;
  const mundos = `<h3>Mundos</h3><div class="quadros">${MUNDOS.map((c) => `<button data-mundo="${c.id}" class="${c.id}">${foto(c.id)}<b>${c.nome}</b><small>${c.diz}</small></button>`).join('')}</div>`;
  j.className = 'on temas';
  j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Temas</h2>${climas}${mundos}<h3>Festa</h3><div class="quadros"><button data-festa="auto" class="${hoje?.id ?? 'normal'}">${foto(hoje?.id ?? 'normal')}<b>Seguir a data</b><small>${hoje ? `Hoje: ${hoje.nome}` : 'Hoje não tem festa'}</small></button><button data-festa="" class="normal">${foto('normal')}<b>Sem festa</b><small>Casa de sempre</small></button>${FESTAS.filter((f) => m.prontas.includes(f.id)).map((f) => `<button data-festa="${f.id}" class="${f.id}">${foto(f.id)}<b>${f.nome}</b><small>${f.quando}</small></button>`).join('')}</div><button class="acao verde" id="b-pronto"><span>Pronto</span></button></div>`;
  const marca = () => {
    j.querySelectorAll<HTMLElement>('[data-festa]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.festa === escolha.festa)));
    j.querySelectorAll<HTMLElement>('[data-clima]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.clima === escolha.clima)));
    j.querySelectorAll<HTMLElement>('[data-mundo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mundo === escolha.clima)));
  };
  const toca = (n: Partial<Escolha>) => () => { escolhe(n); m.som.brilho(); marca(); setTimeout(m.mudou, 30); };
  j.querySelectorAll<HTMLElement>('[data-festa]').forEach((b) => { b.onclick = toca({ festa: b.dataset.festa as Escolha['festa'] }); });
  j.querySelectorAll<HTMLElement>('[data-clima]').forEach((b) => { b.onclick = toca({ clima: b.dataset.clima as Escolha['clima'] }); });
  j.querySelectorAll<HTMLElement>('[data-mundo]').forEach((b) => { b.onclick = toca({ clima: b.dataset.mundo as Escolha['clima'] }); });
  j.querySelector<HTMLElement>('.fechar')!.onclick = j.querySelector<HTMLElement>('#b-pronto')!.onclick = () => { m.som.toque(); m.fecha(); };
  marca();
}
