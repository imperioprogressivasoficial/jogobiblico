/** O caderno de receitas da casa: escolher, separar os ingredientes, cozinhar passo a passo e comer com um amigo. */
import './receitas.css';
import type { Banca } from '../barraca/barraca';
import { COMIDAS } from '../dados';
import { paga } from '../dinheiro';
import { faixaDe } from '../esperto';
import { I } from '../icones';
import type { Voz } from '../palco';
import { rosto as vizinho } from '../povo/gente';
import { laco } from '../povo/memoria';
import { nivel } from '../dados';
import { saco } from '../variar';
import { FA, RECEITAS, VISITAS, abertas, capricho, convida, cozinheira, doDiaDeHoje, falta, nomeDe, separa, type Receita } from './dados';
import { Fogao } from './fogao';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & { /** Comida de verdade: tira a fome. */ alimenta(q: number): void; calma(): boolean; /** A bandeja da cozinha se arruma. */ mexeu(): void };
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const MOEDA = '<img src="./arte/moeda.webp" alt="">', VARIAS: Record<string, number> = { rc_abre: 3, rc_vamos: 3, rc_pronto: 3, rc_graca: 3 };
/** Estas têm várias maneiras de dizer: nunca a mesma duas vezes seguidas. */
const jeito = (id: string): string => (VARIAS[id] ? saco(id, Array.from({ length: VARIAS[id] }, (_, i) => `${id}${i + 1}`)) : id);
const NOME = Object.fromEntries(COMIDAS.map((c) => [c.id, c.nome]));
const rosto = (id: string): string => (VISITAS.findIndex((v) => v[0] === id) < 4 ? `./amigos/${id}.webp` : vizinho(id));

export function cozinhaDeCasa(m: Mesa) {
  const { e, som } = m;
  let fogao: Fogao | null = null;
  const foto = (id: string) => m.fotos[id] ?? '';
  const estrelas = (n: number) => `<i class="rc-estrelas" aria-label="${n} de 3 estrelas">${[0, 1, 2].map((i) => `<img class="${i < n ? '' : 'apagada'}" src="${foto('p_estrela')}" alt="">`).join('')}</i>`;
  const cartao = (html: string, classe = '') => { const j = $('#janela'); j.className = 'on'; j.innerHTML = `<div class="cartao rc-cartao ${classe}">${html}</div>`; return j; };

  function abre(quieto = false): void {
    if (!cozinheira(e)) { som.nao(); m.aviso('Cozinhar é para quem já é adulto: nível 10'); return; }
    const nv = nivel(e.xp), hoje = doDiaDeHoje(e), s = e.receitas, feitas = Object.keys(s.e).length;
    const j = cartao(`<button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Caderno de receitas</h2><p class="rc-conta">${feitas} de ${RECEITAS.length} pratos</p>
      <div class="rc-lista">${RECEITAS.map((r) => { const ok = nv >= r.nivel, n = s.e[r.id] ?? 0; return `<button data-r="${r.id}" class="${ok ? '' : 'preso'}" aria-label="${ok ? r.nome : `${r.nome}, nível ${r.nivel}`}"><img src="${foto(`rc_${r.id}`)}" alt="" draggable="false"><b>${r.nome}</b>${ok ? (n ? estrelas(n) : '<em>Nova!</em>') : `<small>${I.cadeado}Nível ${r.nivel}</small>`}${r.id === hoje ? `<u>${MOEDA}2x</u>` : ''}</button>`; }).join('')}</div>`, 'rc-caderno');
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-r]').forEach((b) => { b.onclick = () => { const r = RECEITAS.find((x) => x.id === b.dataset.r)!; if (nv < r.nivel) { som.nao(); m.aviso(`${r.nome} abre no nível ${r.nivel}`); return; } som.toque(); ficha(r); }; });
    if (!quieto) void m.fala(jeito('rc_abre'), 'capi', true);
  }
  function ficha(r: Receita): void {
    const { l, custa } = falta(e, r), n = e.receitas.e[r.id] ?? 0, fa = e.receitas.fas.includes(r.id), resta = [...l], caro = custa > e.moedas, ganho = capricho(3) * (r.id === doDiaDeHoje(e) ? 2 : 1);
    const j = cartao(`<button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>${r.nome}</h2><img class="rc-prato" src="${foto(`rc_${r.id}`)}" alt=""><div class="rc-linha">${estrelas(n)}<span class="rc-vale">até ${MOEDA}<b>${ganho}</b></span></div>
      <div class="rc-usa">${r.usa.map((id) => { const i = resta.indexOf(id), sem = i >= 0; if (sem) resta.splice(i, 1); return `<span class="${sem ? 'falta' : ''}"><img src="${foto(id)}" alt=""><small>${NOME[id]}</small>${sem ? '' : '<i>✓</i>'}</span>`; }).join('')}</div>
      <p class="rc-fa">${fa ? `<img src="${rosto(FA[r.id])}" alt="">Prato preferido: ${nomeDe(FA[r.id])}` : 'De quem é o prato preferido? Descubra!'}</p>
      <button class="acao verde" id="rc-faz"><span>${l.length ? `Comprar ${MOEDA}${custa} e cozinhar` : 'Cozinhar!'}</span></button>`, 'rc-ficha');
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); abre(true); };
    $('#rc-faz').onclick = () => { if (caro) { som.nao(); m.aviso(`Faltam ${custa - e.moedas} moedas`); void m.fala('moedas', 'capi'); return; } cozinha(r); };
  }

  function cozinha(r: Receita): void {
    if (fogao) return;
    // o mesmo prato toda hora enjoa, igual à comida da bandeja
    const chave = `rc_${r.id}`, vezes = e.repete.id === chave ? e.repete.n + 1 : 1;
    if (vezes > 3 && abertas(e).length > 1) { som.nao(); m.aviso('De novo? Vamos fazer outro prato!'); void m.fala('enjoei', 'capi'); return; }
    const { l, custa } = falta(e, r), daDespensa = r.usa.slice(); for (const id of l) daDespensa.splice(daDespensa.indexOf(id), 1);
    if (!separa(e, r)) return;
    if (custa) som.faz('paga');
    const antes = e.receitas.quem.slice(), quem = convida(e, r), ama = FA[r.id] === quem, estreia = !e.receitas.n;
    let ok = false, n = 1; m.pinta();
    m.palquinho(['capi', quem as Voz], async (p) => {
      fogao = new Fogao(p, { r, idade: faixaDe(e), quem: quem as Voz, ama, estreia, foto: foto(`rc_${r.id}`), fala: jeito });
      try { await fogao.faz(); ok = true; n = fogao.estrelas; } finally {
        fogao = null;
        // saiu no meio: tudo volta para a despensa, e a visita fica para depois
        if (!ok) { const d = e.despensa as Record<string, number>; for (const id of r.usa) d[id] = (d[id] ?? 0) + 1; e.receitas.quem = antes; m.salva(); m.pinta(); m.mexeu(); }
      }
    }, () => { e.repete = { id: chave, n: vezes }; fim(r, n, quem, ama); });
  }
  function fim(r: Receita, n: number, quem: string, ama: boolean): void {
    const s = e.receitas, tinha = s.e[r.id] ?? 0, dobro = r.id === doDiaDeHoje(e) ? 2 : 1, novoFa = ama && !s.fas.includes(r.id);
    s.e[r.id] = Math.max(tinha, n); s.n++; if (novoFa) s.fas.push(r.id);
    const base = paga(e, 'cozinhar', capricho(n) * dobro), extra = (tinha ? 0 : 10) + (n === 3 && tinha < 3 ? 10 : 0) + (novoFa ? 15 : 0);
    m.umaVez('cozinhou'); m.alimenta(46); m.alegra(14); if (VISITAS.findIndex((v) => v[0] === quem) > 3) laco(e, quem).a += ama ? 3 : 1;
    m.premio(10 + n * 3, base + extra, 'cozinhar'); m.salva(); m.pinta(); m.mexeu(); som.brilho();
    cartao(`<h2>${r.nome}!</h2><div class="rc-dupla"><img src="${foto(`rc_${r.id}`)}" alt=""><img src="${rosto(quem)}" alt=""></div>${estrelas(n)}<p>${novoFa ? `Você descobriu: é o prato preferido de <b>${nomeDe(quem)}</b>!` : `<b>${nomeDe(quem)}</b> adorou comer com você!`}</p><strong class="rc-moedas">${MOEDA}${base + extra}</strong>
      <div class="rc-botoes"><button class="acao" id="rc-ok"><span>Pronto</span></button><button class="acao verde" id="rc-mais"><span>Outro prato</span></button></div>`, 'rc-fim');
    const sai = (f?: () => void) => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); if (f) setTimeout(f, 450); }); };
    $('#rc-ok').onclick = () => sai(); $('#rc-mais').onclick = () => sai(() => abre(true));
  }

  return {
    abre, ficha: (id: string) => ficha(RECEITAS.find((r) => r.id === id)!), cozinha: (id: string) => cozinha(RECEITAS.find((r) => r.id === id)!),
    get fogao() { return fogao; },
    /** O botão da bandeja; a bolinha avisa que há receita que ela ainda não fez. */
    botao: (): string => { if (!cozinheira(e)) return ''; const nova = abertas(e).some((r) => !e.receitas.e[r.id]); return `<button class="item${nova ? ' rc-nova' : ''}" id="b-receitas" aria-label="Cozinhar"><img src="${foto('rc_caderno')}" alt="" draggable="false"><span class="tem">Cozinhar</span></button>`; },
    /** Tocou no fogão: adulta abre o caderno. */
    fogaoDaCasa: (): boolean => { if (!cozinheira(e) || !m.calma()) return false; som.toque(); abre(); return true; },
  };
}
