/** O Caderno de descobertas: uma página por capítulo, com as figuras do que já foi achado e a sombra do que falta. */
import { I } from '../icones';
import { $ } from '../palco';
import type { Lugar } from '../cenarios';
import type { MesaD } from './esconde';
import { busca, CAPS, TOTAL, type Ficha } from './lista';
import { abertos, achadas, tem, total } from './plano';
import { achadas as achadasVivas, LUGARES_VIVOS, quantas, somaVivo, TODAS } from '../vivo/dados';

const ONDE: Record<Lugar, string> = { cozinha: 'na cozinha', banho: 'no banheiro', quarto: 'no quarto', quintal: 'no quintal', vila: 'na cidade', igreja: 'na igreja', escola: 'na escola', mercado: 'no mercado', parque: 'no parque', academia: 'na academia', atelie: 'no ateliê', praia: 'na praia', shopping: 'no shopping', medico: 'no médico', horta: 'na horta' };
/** O desenho e o nome de cada lugar, na página do cenário vivo. */
const LUGAR: Record<Lugar, [string, string]> = { cozinha: ['arte/i/cozinha', 'Cozinha'], banho: ['arte/i/banho', 'Banheiro'], quarto: ['arte/i/quarto', 'Quarto'], quintal: ['arte/i/quintal', 'Quintal'], vila: ['arte/i/vila', 'Cidade'], igreja: ['fotos/pr_igreja', 'Igreja'], escola: ['fotos/pr_escola', 'Escola'], mercado: ['fotos/pr_mercado', 'Mercado'], parque: ['fotos/pr_parque', 'Parque'], academia: ['fotos/pr_academia', 'Academia'], atelie: ['fotos/pr_atelie', 'Ateliê'], praia: ['fotos/q_castelo', 'Praia'], shopping: ['fotos/pr_shopping', 'Shopping'], medico: ['fotos/z_maleta', 'Médico'], horta: ['fotos/h_horta', 'Horta'] };
const junta = (l: string[]): string => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`);
/** A figura de um item: um pedacinho da folha da coleção (cinco por linha). */
export const figura = (f: Ficha, i: number): string => { const li = Math.ceil(f.n / 5); return `background-image:url(./descobertas/${f.id}.webp);background-size:500% ${li * 100}%;background-position:${(i % 5) * 25}% ${li > 1 ? (Math.floor(i / 5) / (li - 1)) * 100 : 0}%`; };

export function abreCaderno(m: MesaD, aba?: string): void {
  const { e, som } = m, d = e.caderno, j = $('#janela'), q = total(d), abre = abertos(d, q), [a, de] = m.especiais();
  let pag = aba ?? abre[abre.length - 1].id;
  if (!aba) { const nova = d.hoje.length ? undefined : 'especial'; pag = CAPS.find((c) => c.l.some((f) => achadas(d, f.id)) && abre.includes(c))?.id ?? nova ?? abre[0].id; }
  j.className = 'on inicio';
  j.innerHTML = `<div class="cartao ds-caderno"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Caderno de descobertas</h2><p class="ds-hoje"></p><div class="ds-abas">${[...CAPS.map((c) => ({ id: c.id, nome: c.nome, cor: c.cor, foto: c.l[0], ok: abre.includes(c) })), { id: 'vivo', nome: 'Cenário', cor: '#d8f0c8', foto: null, ok: true }, { id: 'especial', nome: 'Especiais', cor: '#ffd9ec', foto: null, ok: true }].map((c) => `<button data-p="${c.id}" class="${c.ok ? '' : 'presa'}" style="--cor:${c.cor}" aria-label="${c.nome}"><i ${c.foto ? `style="${figura(c.foto, 0)}"` : ''}>${c.foto ? '' : `<img src="./${c.id === 'vivo' ? 'arte/i/m_brilho' : 'surpresas/album'}.webp" alt="">`}</i><span>${c.nome}</span></button>`).join('')}</div><div class="ds-pagina"></div></div>`;
  j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); som.cala(); m.fechaJanela(); };
  const hoje = j.querySelector<HTMLElement>('.ds-hoje')!, corpo = j.querySelector<HTMLElement>('.ds-pagina')!, lugares = [...new Set(d.hoje.map((h) => ONDE[h.l]))];
  hoje.innerHTML = `<b>${q + a} de ${TOTAL + de}</b><span>${lugares.length ? `${d.hoje.length > 1 ? `Faltam ${d.hoje.length}` : 'Falta 1'} hoje! Procure ${junta(lugares.slice(0, 2))}.` : 'Achou todas de hoje! Amanhã tem mais.'}</span>`;
  function pagina(id: string): void {
    pag = id; j.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => b.classList.toggle('agora', b.dataset.p === id));
    j.querySelector<HTMLElement>('.agora')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    corpo.scrollTop = 0; corpo.classList.remove('muda'); void corpo.offsetWidth; corpo.classList.add('muda');
    if (id === 'especial') { corpo.replaceChildren(m.album()); return; }
    if (id === 'vivo') {
      const v = somaVivo(e.vivo);
      corpo.innerHTML = `<p class="ds-dica">${v < TODAS ? `<b>${v} de ${TODAS}</b>Toque nas coisas de cada lugar e veja o que acontece!` : '<b>Você achou tudo!</b>O cenário inteiro já brincou com você.'}</p><div class="ds-lugares">${LUGARES_VIVOS.map((l) => { const n = achadasVivas(e.vivo, l), t = quantas(l), ok = m.aberto(l); return `<div class="${n >= t ? 'cheio' : ''} ${ok ? '' : 'preso'}"><img src="./${LUGAR[l][0]}.webp" alt=""><b>${LUGAR[l][1]}</b><span>${ok ? `${n} de ${t}` : 'Ainda fechado'}</span><i style="--q:${n / t}"></i></div>`; }).join('')}</div>`; return;
    }
    const c = CAPS.find((x) => x.id === id)!; corpo.style.setProperty('--cor', c.cor);
    if (!abre.includes(c)) { corpo.innerHTML = `<div class="ds-fechado"><i style="${figura(c.l[0], 0)}"></i><h3>${c.nome}</h3><p>Abre quando você tiver <b>${c.abre}</b> descobertas.<br>${c.abre - q === 1 ? 'Falta só uma!' : `Faltam ${c.abre - q}!`}</p></div>`; return; }
    corpo.innerHTML = `<p class="ds-dica" aria-live="polite">Toque numa figura para ver o segredo dela</p>${c.l.map((f) => { const n = achadas(d, f.id); return `<section class="ds-colecao ${n >= f.n ? 'cheia' : ''}"><h3>${f.nome}<b>${n}/${f.n}</b></h3><div class="ds-grade">${Array.from({ length: f.n }, (_, i) => `<button data-c="${f.id}" data-i="${i}" class="${tem(d, f.id, i) ? 'achou' : ''}" aria-label="${tem(d, f.id, i) ? `${f.nome}, número ${i + 1}` : 'Descoberta que falta'}"><i style="${figura(f, i)}"></i></button>`).join('')}</div></section>`; }).join('')}`;
    const dica = corpo.querySelector<HTMLElement>('.ds-dica')!;
    corpo.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => { b.onclick = async () => {
      const f = c.l.find((x) => x.id === b.dataset.c)!, i = Number(b.dataset.i), ok = tem(d, f.id, i);
      corpo.querySelector('.ds-grade .agora')?.classList.remove('agora'); b.classList.add('agora'); if (ok) som.brilho(); else som.cuic();
      const it = ok ? await busca(f.id).then((x) => x.l[i], () => null) : null; if (!b.isConnected || pag !== id) return;
      dica.innerHTML = ok ? (it ? `<b>${it[0]}</b>${it[1]}` : 'Essa já é sua!') : `Falta ${f.uma}. Costuma aparecer ${junta(c.onde.filter((l) => m.aberto(l)).map((l) => ONDE[l]).slice(0, 3))}.`; dica.classList.toggle('sabe', ok); dica.classList.remove('muda'); void dica.offsetWidth; dica.classList.add('muda');
    }; });
  }
  j.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => { b.onclick = () => { som.toque(); pagina(b.dataset.p!); }; });
  pagina(pag);
}
