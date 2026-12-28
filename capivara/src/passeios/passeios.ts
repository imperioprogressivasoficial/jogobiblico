/** Os passeios da ilha no jogo: a lista em "Ganhar moedas", os nomes no mapa grande, a ida, a brincadeira e o prêmio. */
import type { Banca } from '../barraca/barraca';
import { nivel, type Estado } from '../dados';
import { fez, paga, quanto } from '../dinheiro';
import { I } from '../icones';
import type { Palco, Voz } from '../palco';
import { Roda } from '../raposa/conto';
import { arca, castelo, circo, farol, type Extra } from './aventura';
import { PASSEIOS, passeioDe, presoAte, type Passeio } from './dados';
import { acampamento, cachoeira, fazenda, labirinto } from './natureza';
import './passeios.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & Extra;
/** Quem vai junto em cada passeio, e o que acontece lá. */
const CENAS: Record<string, [bichos: Voz[], faz: (x: Roda, m: Extra) => Promise<void>]> = {
  fazenda: [[], fazenda], cachoeira: [[], cachoeira], acampamento: [['bento'], acampamento], labirinto: [['coelho'], labirinto],
  farol: [[], farol], circo: [[], circo], castelo: [[], castelo], arca: [[], arca],
};
const MOEDA = '<img src="./arte/moeda.webp" alt="">', VALOR = 12, NOVO = 30;
const capa = (p: Passeio): string => `./passeios/${p.id}.webp`;
export const motivoPasseio = (id: string): string => `passeio_${id}`;
const quantoVale = (e: Estado, p: Passeio): number => quanto(e, motivoPasseio(p.id), VALOR) + (e.passeios[p.id] ? 0 : NOVO);
/** O passeio que mais combina com agora: um novo que já abriu; se não tem, o que ela visitou menos e ainda não foi hoje. */
const sugere = (e: Estado): Passeio | undefined => PASSEIOS.filter((p) => !presoAte(p, nivel(e.xp), e.passeios) && !fez(e, motivoPasseio(p.id))).sort((a, b) => (e.passeios[a.id] ?? 0) - (e.passeios[b.id] ?? 0))[0];

/** O cartão no alto de "Ganhar moedas". */
export function convitePasseios(e: Estado): string {
  const abertos = PASSEIOS.filter((p) => !presoAte(p, nivel(e.xp), e.passeios)); if (!abertos.length) return '';
  const p = sugere(e) ?? abertos[0], q = quantoVale(e, p), nova = !e.passeios[p.id];
  return `<button class="gr-convite ps-convite" data-passeios><img src="${capa(p)}" alt=""><span><small>${nova ? 'Lugar novo na ilha' : 'Passeios da ilha'}</small><strong>${p.nome}</strong></span>${q > 1 ? `<em>${MOEDA}${q}</em>` : ''}</button>`;
}

export function passeiosDaIlha(m: Mesa) {
  const { e, som } = m, j = document.querySelector<HTMLElement>('#janela')!; let agora: Passeio | null = null, roda: Roda | null = null;
  j.addEventListener('click', (ev) => { if (!(ev.target as HTMLElement).closest('[data-passeios]')) return; som.toque(); painel(); });
  const preso = (p: Passeio): number => presoAte(p, nivel(e.xp), e.passeios);
  const fecha = (): void => { const b = j.querySelector<HTMLElement>('.fechar'); if (b) b.onclick = () => { som.toque(); m.fechaJanela(); }; };

  function painel(): void {
    j.className = 'on';
    j.innerHTML = `<div class="cartao ps-painel"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Passeios da ilha</h2><div class="ps-lugares">${PASSEIOS.map((p) => { const n = preso(p), q = n ? 0 : quantoVale(e, p); return `<button data-lugar="${p.id}" class="${n ? 'preso' : ''}"><img src="${capa(p)}" alt="" loading="lazy"><strong>${p.nome}</strong><small>${n ? `${I.cadeado}Nível ${n}` : e.passeios[p.id] ? p.oque : 'Lugar novo!'}</small>${q > 1 ? `<em>${MOEDA}${q}</em>` : ''}</button>`; }).join('')}</div></div>`;
    fecha(); j.querySelectorAll<HTMLElement>('[data-lugar]').forEach((b) => { b.onclick = () => { som.toque(); ficha(b.dataset.lugar!); }; });
  }
  /** O cartão de um lugar: o que tem lá, ou em que nível abre. */
  function ficha(id: string): void {
    const p = passeioDe(id); if (!p) return; const n = preso(p), q = n ? 0 : quantoVale(e, p); j.className = 'on';
    j.innerHTML = `<div class="cartao ps-ficha"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${p.nome}</h2><img class="ps-capa${n ? ' preso' : ''}" src="${capa(p)}" alt=""><p>${p.oque}</p>${n ? `<div class="ps-trava">${I.cadeado}<b>Abre no nível ${n}</b></div>` : `${q > 1 ? `<div class="rp-ganho">${MOEDA}<b>+${q}</b></div>` : ''}<button class="acao verde" id="ps-vai"><span>Vamos!</span></button>`}</div>`;
    fecha(); const b = j.querySelector<HTMLElement>('#ps-vai'); if (b) b.onclick = () => { som.toque(); m.fechaJanela(); comeca(id); };
    if (n) som.nao();
  }
  function comeca(id: string): void { const p = passeioDe(id); if (!p || agora || preso(p)) return;
    const [bichos, faz] = CENAS[id]; agora = p; let ok = false;
    m.palquinho(['capi', ...bichos], async (q: Palco) => { const x = roda = new Roda(q); try { await faz(x, m); ok = true; } finally { x.fecha(); roda = null; if (!ok) agora = null; } }, () => { if (ok) fim(p); });
  }
  function fim(p: Passeio): void {
    const nova = !e.passeios[p.id], q = paga(e, motivoPasseio(p.id), VALOR) + (nova ? NOVO : 0); e.passeios[p.id] = (e.passeios[p.id] ?? 0) + 1;
    m.umaVez('passeou'); m.alegra(nova ? 25 : 15); m.premio(nova ? 20 : 8, q, 'passeio'); m.salva(); m.pinta(); som.brilho();
    const foram = PASSEIOS.filter((x) => e.passeios[x.id]).length; j.className = 'on';
    j.innerHTML = `<div class="cartao rp-fim ps-fim"><h2>${p.nome}</h2><img class="rp-foto" src="${capa(p)}" alt=""><strong>${p.licao}</strong><blockquote>${p.verso[0]}</blockquote><cite>${p.verso[1]}</cite>${q ? `<div class="rp-ganho">${MOEDA}<b>+${q}</b></div>` : ''}${nova ? `<p>Lugares: ${foram} de ${PASSEIOS.length}</p>` : ''}<button class="acao verde" id="rp-ok"><span>Oba!</span></button></div>`;
    document.querySelector<HTMLElement>('#rp-ok')!.onclick = () => { som.toque(); m.fechaJanela(); agora = null; m.cortina(() => m.sai()); };
  }
  return { painel, ficha, comeca, preso, get agora() { return agora; }, get roda() { return roda; } };
}
