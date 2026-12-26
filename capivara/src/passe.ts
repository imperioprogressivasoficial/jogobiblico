/**
 * Passe da Capivara: a trilha de trinta casinhas. A fileira de cima é grátis para todo mundo, uma casinha por dia de visita.
 * A de baixo são as dez roupas lendárias, de quem tem o passe comprado por um adulto (compra.ts).
 *
 * Regras que não mudam (Lei 15.211/2025, art. 18 e 20, e as políticas de família da Google):
 * - Nada de sorteio no que é pago: as dez roupas aparecem todas antes, com nome e figura.
 * - Nada de pressa: sem prazo, sem contagem, e quem falta um dia não perde nada.
 * - A capibara nunca pede para comprar. O preço só aparece para o adulto, depois da porta dos pais.
 * - O passe não dá moedas: dinheiro de verdade não vira vantagem no jogo.
 */
import { DE_MENTIRA, passe } from './compra';
import { achaRoupa } from './catalogo';
import { I } from './icones';
import { LENDAS } from './lendas';
import { porta } from './pais';
import { CASINHAS, abreCartao, casaDaLenda, doPresente, figura, lendasDevidas, mostra, passoDoDia, pegaPresente, temPresente, type MesaPremios } from './premios';

const comVolta = (j: HTMLElement, m: MesaPremios, volta: () => void): void => {
  const x = j.querySelector<HTMLElement>('.fechar')!;
  x.innerHTML = I.volta;
  x.setAttribute('aria-label', 'Voltar');
  x.onclick = () => { m.som.toque(); volta(); };
};

/** A trilha. Abre já na casinha de hoje. */
export function telaPasse(m: MesaPremios): void {
  const { e } = m, tem = temPresente(e), i = tem ? passoDoDia(e) : (e.premios.dias - 1 + CASINHAS) % CASINHAS, pago = passe.mostra(), dono = passe.dono(), deve = lendasDevidas(e, dono);
  const casa = (k: number) => { const ja = k < i || (k === i && !tem); return `<div class="${ja ? 'ja' : k === i ? 'hoje' : ''}"><small>${k === i ? 'Hoje' : k + 1}</small><i>${figura(m, doPresente(e, k))}</i>${ja ? `<u aria-label="Já peguei">${I.certo}</u>` : ''}</div>`; };
  const lenda = (n: number) => { const l = LENDAS[n], meu = e.tem.includes(l.roupa), chegou = deve.includes(l.roupa); return `<button class="lenda ${meu ? 'ja' : chegou ? 'chegou' : ''}" data-lenda="${n}" aria-label="${l.nome}"><img data-peca="${l.roupa}" alt=""><span><small>Lendária</small><strong>${l.nome}</strong></span><u>${meu ? I.certo : dono ? (chegou ? '!' : casaDaLenda(n)) : I.cadeado}</u></button>`; };
  const j = abreCartao('passe', 'Passe da Capivara', `<div class="degraus">${LENDAS.map((_, n) => `<section>${[0, 1, 2].map((d) => casa(n * 3 + d)).join('')}${pago ? lenda(n) : ''}</section>`).join('')}</div>
    ${tem || deve.length ? '<button class="acao verde" id="b-pega"><span>Pegar</span></button>' : '<p>Amanhã tem outro!</p>'}${pago && !dono ? '<button class="texto" id="b-adulto">Passe lendário: só para adultos</button>' : tem ? '<p class="menor">Faltou um dia? O presente espera por você.</p>' : ''}`, m);
  const t = j.querySelector<HTMLElement>('.degraus')!, alvo = t.children[Math.floor(i / 3)] as HTMLElement;
  t.scrollTop = alvo.offsetTop - t.offsetTop - Math.max(0, (t.clientHeight - alvo.offsetHeight) / 2);
  j.querySelectorAll<HTMLElement>('[data-lenda]').forEach((b) => { b.onclick = () => { m.som.toque(); telaLenda(m, Number(b.dataset.lenda)); }; });
  const adulto = j.querySelector<HTMLElement>('#b-adulto');
  if (adulto) adulto.onclick = () => { m.som.toque(); chamaAdulto(m, () => telaPasse(m)); };
  const b = j.querySelector<HTMLElement>('#b-pega');
  if (!b) return;
  const pega = () => { const p = pegaPresente(e, undefined, dono); if (!p) return; m.entrega(p, 'presente'); m.salva(); m.fala(p.lendas ? 'p_lenda' : 'p_ganhou'); mostra(m, p, 'Oba!', '', m.fecha); };
  b.onclick = pega;
  const hoje = j.querySelector<HTMLElement>('.hoje');
  if (hoje) hoje.onclick = pega;
}

/** Uma lendária de perto: a figura grande e de que história da Bíblia ela vem. */
function telaLenda(m: MesaPremios, n: number): void {
  const l = LENDAS[n], meu = m.e.tem.includes(l.roupa), dono = passe.dono();
  const j = abreCartao('bauzao lendaria', l.nome, `<img class="taca grande" data-peca="${l.roupa}" alt=""><p>${l.frase}</p><p class="menor">${l.ref}</p>
    ${meu ? '<p class="vantagem">Está no guarda-roupa!</p>' : dono ? `<p class="vantagem">Chega na casinha ${casaDaLenda(n)}.</p>` : '<p class="vantagem">Faz parte do passe lendário. Quem decide é um adulto.</p>'}`, m);
  comVolta(j, m, () => telaPasse(m));
}

/** Passa pela porta dos pais antes de falar de dinheiro. */
function chamaAdulto(m: Pick<MesaPremios, 'som' | 'fotos' | 'e' | 'salva'>, volta: () => void): void {
  porta({ som: m.som, titulo: 'Para adultos', segue: () => telaAdulto(m, volta), volta });
}
/** O que o adulto vê: o que vem, quanto custa e que não é assinatura. */
export function telaAdulto(m: Pick<MesaPremios, 'som' | 'fotos' | 'e' | 'salva'>, volta: () => void): void {
  const mesa = { ...m, fecha: volta } as MesaPremios, dono = passe.dono(), espera = passe.pendente();
  const j = abreCartao('adulto', 'Passe lendário', `<div class="dez">${LENDAS.map((l) => `<img data-peca="${l.roupa}" alt="${achaRoupa(l.roupa)!.nome}">`).join('')}</div>
    <ul><li>São estas 10 roupas, uma a cada 3 dias de visita. Não há sorteio.</li><li>Paga uma vez só. Não é assinatura e não tem prazo.</li><li>Vale para todas as crianças deste aparelho.</li><li>Sem ele, o jogo continua inteiro e grátis.</li></ul>
    ${dono ? '<p class="vantagem">O passe já é da família.</p>' : espera ? '<p class="vantagem">Pagamento em análise. Quando a Google confirmar, o passe abre sozinho.</p>' : `<button class="acao verde" id="b-compra-passe"><span>Comprar por ${passe.preco()}</span></button>`}
    <p class="menor" id="diz-passe" role="status">${DE_MENTIRA && !dono ? 'Compra de teste: não cobra nada.' : ''}</p>${dono || espera ? '' : '<button class="texto" id="b-ja-comprei">Já comprei antes</button>'}`, mesa);
  comVolta(j, mesa, () => { para(); volta(); });
  const diz = (t: string) => { const o = j.querySelector('#diz-passe'); if (o) o.textContent = t; };
  let procura = false;
  const para = passe.ouve((a) => {
    if (!j.querySelector('.adulto')) { para(); return; }
    const b = j.querySelector<HTMLButtonElement>('#b-compra-passe');
    if (b) b.disabled = false;
    if (a === 'dono' || a === 'pendente') { para(); if (a === 'dono') m.som.festa(); telaAdulto(m, volta); return; }
    if (a === 'preco') return;
    if (a === 'erro') diz('Não consegui falar com a Google agora. Tente mais tarde.');
    if (a === 'livre' && procura) diz('Não achei compra nesta conta da Google.');
    procura = false;
  });
  const compra = j.querySelector<HTMLButtonElement>('#b-compra-passe'), antes = j.querySelector<HTMLElement>('#b-ja-comprei');
  if (compra) compra.onclick = () => { m.som.toque(); compra.disabled = true; diz(''); passe.compra(); };
  if (antes) antes.onclick = () => { m.som.toque(); procura = true; diz('Procurando…'); passe.confere(); };
}
