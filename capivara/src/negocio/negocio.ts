/** Meu negócio: a horta, a cozinha e a barraca numa corrente só, quem trabalha em cada uma e as contas do dia. */
import './negocio.css';
import type { Lugar } from '../cenarios';
import type { Banca } from '../barraca/barraca';
import { LUGAR, PRODUTOS, VENDE, type Onde, type Produto } from '../barraca/dados';
import { PLANTAS } from '../horta/dados';
import { COMIDAS, nivel } from '../dados';
import { faixaDe } from '../esperto';
import { I } from '../icones';
import { LISTA_LUGARES, NIVEL_CASAS } from '../casas/dados';
import { Cozinha } from './cozinha';
import { CONSERTO, DIA, JEITOS, LISTA_POSTOS, LOTE, NOME_AJUDANTE, POSTOS, RECEITAS, chamaNegocio, cheia, contas, contrata, conserta, dispensa, equipe, ingredientes, jeitoDe, naVitrine, podeContratar, prepara, recolhe, sabe, tem, total, trabalha, type Ajudante, type Posto, type Relato } from './dados';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & { leva(l: Lugar): void; /** Abre a escolha de onde vender. */ vende(): void; /** As plantas mudaram: a horta que está na tela se arruma. */ mexeu(): void; /** Está calmo e ela está em casa ou na cidade. */ calma(): boolean; /** Rua Nova e os lugares da cidade (casas/casas.ts). */ casas(): { abre(): void; lugares(): void; tique(): void; chama(): boolean } | null };
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const MOEDA = '<img src="./arte/moeda.webp" alt="">';
const FOTO: Record<Posto, string> = { horta: 'h_horta', cozinha: 'b_bolinho', venda: 'b_t1' };
const NOME_COISA = Object.fromEntries(COMIDAS.map((c) => [c.id, c.nome.toLowerCase()]));
export const rosto = (q: Ajudante): string => `./amigos/g_${q}.webp`;

export function meuNegocio(m: Mesa) {
  const { e, som } = m;
  let fogao: Cozinha | null = null;
  /** O que a equipe fez desde que ela abriu o jogo e ainda não viu. */
  let fora: Relato | null = null;
  const foto = (id: string) => m.fotos[id] ?? '';
  const mini = (id: string, n: number) => `<span class="ng-item${n ? '' : ' falta'}"><img src="${foto(id)}" alt="">${n}</span>`;
  const estrelas = (n: number) => `<i class="ng-estrelas" aria-label="${n} de 3 estrelas">${[0, 1, 2].map((i) => `<img class="${i < n ? '' : 'apagada'}" src="${foto('p_estrela')}" alt="">`).join('')}</i>`;
  const cartao = (html: string, classe = '') => { const j = $('#janela'); j.className = 'on'; j.innerHTML = `<div class="cartao negocio ${classe}">${html}</div>`; return j; };
  const mostra = () => { m.pinta(); m.salva(); };

  /* ---------- a corrente ---------- */
  function abre(): void {
    const nv = nivel(e.xp), n = e.negocio, c = contas(e), saiu = c.salario + c.compra, aberto = nv >= LUGAR.escola.nivel;
    const daHorta = [...PLANTAS.filter((p) => p.id !== 'girassol' && (nv >= p.nivel || e.despensa[p.id])).map((p) => p.id as string), 'ovo'].map((c): [string, number] => [c, e.despensa[c] ?? 0]).filter((x) => x[0] !== 'ovo' || x[1]).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([c, q]) => mini(c, q)).join('');
    const prontos = (Object.keys(PRODUTOS) as Produto[]).filter((p) => tem(e, p)).sort((a, b) => tem(e, b) - tem(e, a));
    const naPrateleira = prontos.length ? prontos.slice(0, prontos.length > 4 ? 3 : 4).map((p) => mini(`b_${p}`, tem(e, p))).join('') + (prontos.length > 4 ? `<span class="ng-item">+${prontos.length - 3}</span>` : '') : '<em>Prateleira vazia</em>';
    const elo = (p: Posto, texto: string, botao: string, cor: string) => {
      const v = n.equipe[p], pode = podeContratar(e, p), quebrou = n.quebrou === p, parou = v.quem && !v.resta && !quebrou;
      const gente = v.quem ? `<button class="ng-gente ${quebrou || parou ? 'chama' : ''}" data-equipe="${p}" aria-label="${NOME_AJUDANTE[v.quem]}"><img src="${rosto(v.quem)}" alt=""></button>` : `<button class="ng-gente vazio ${pode ? '' : 'preso'}" data-equipe="${p}" aria-label="Contratar">${pode ? '<b>+</b>' : `${I.cadeado}<small>${POSTOS[p].nivel}</small>`}</button>`;
      return `<section data-posto="${p}"><img class="ng-foto" src="${foto(FOTO[p])}" alt=""><div><strong>${POSTOS[p].nome}</strong><span class="ng-tem">${texto}</span></div><button class="acao ${cor}" data-vai="${p}"><span>${botao}</span></button>${gente}</section>`;
    };
    const porta = (id: string, nome: string, img: string) => `<button data-porta="${id}" class="${nv < NIVEL_CASAS ? 'preso' : m.casas()?.chama() && (id === 'lugares') === LISTA_LUGARES.some((l) => e.casas.lugares[l]?.quebrou) ? 'chama' : ''}"><img src="${foto(img)}" alt=""><span>${nome}${nv < NIVEL_CASAS ? `<small>${I.cadeado}Nível ${NIVEL_CASAS}</small>` : ''}</span></button>`;
    const j = cartao(`<button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Meu negócio</h2>
      <button class="ng-caixa ${n.caixa ? 'cheio' : ''}" ${n.caixa ? '' : 'disabled'}>${MOEDA}<b>${n.caixa}</b><span>${n.caixa ? 'Pegar!' : 'no caixa'}</span></button>
      <div class="ng-elos">${elo('horta', daHorta, 'Colher', 'verde')}${elo('cozinha', aberto ? naPrateleira : 'Abre no nível 5', 'Fazer', 'ouro')}${elo('venda', aberto ? `<em>${total(e)} prontos</em>` : 'Abre no nível 5', 'Vender', 'azul')}</div>
      <div class="ng-contas"><span>Entrou<b>${c.entrou}</b></span><span class="sai">Saiu<b>${saiu}</b></span><span class="${c.entrou >= saiu ? 'sobrou' : 'faltou'}">${c.entrou >= saiu ? 'Sobrou' : 'Faltou'}<b>${Math.abs(c.entrou - saiu)}</b></span></div>
      <div class="cs-portas">${porta('rua', 'Rua Nova', 'cs_chale')}${porta('lugares', 'Lugares', 'pr_cinema')}</div>`);
    j.querySelectorAll<HTMLElement>('[data-porta]').forEach((b) => { b.onclick = () => { if (nv < NIVEL_CASAS) { som.nao(); m.aviso(`Abre no nível ${NIVEL_CASAS}`); return; } som.toque(); if (b.dataset.porta === 'rua') { m.fechaJanela(); m.casas()?.abre(); } else m.casas()?.lugares(); }; });
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelector<HTMLElement>('.ng-caixa')!.onclick = pega;
    j.querySelectorAll<HTMLElement>('[data-vai]').forEach((b) => { b.onclick = () => {
      const p = b.dataset.vai as Posto;
      if (p === 'horta') { som.toque(); m.fechaJanela(); m.leva('horta'); return; }
      if (!aberto) { som.nao(); m.aviso('Abre no nível 5'); void m.fala('vd_cedo', 'capi'); return; }
      som.toque(); if (p === 'cozinha') receitas(); else if (total(e)) m.vende(); else { void m.fala('ng_vazio', 'capi'); receitas(); }
    }; });
    j.querySelectorAll<HTMLElement>('[data-equipe]').forEach((b) => { b.onclick = () => {
      const p = b.dataset.equipe as Posto;
      if (!podeContratar(e, p)) { som.nao(); m.aviso(`Ajudante na ${POSTOS[p].nome.toLowerCase()} a partir do nível ${POSTOS[p].nivel}`); return; }
      som.toque(); time(p);
    }; });
    if (aberto && m.umaVez('ng_abriu')) void m.fala('ng_abre', 'capi', true);
  }
  function pega(): void {
    const q = recolhe(e);
    if (!q) return;
    e.moedas -= q; m.premio(2, q, 'venda'); // o prêmio põe de volta, com a chuva de moedas
    void m.fala('ng_caixa', 'capi', true); mostra(); abre();
  }

  /* ---------- o que preparar ---------- */
  function receitas(de?: Onde): void {
    const l = [...new Set(sabe(e))].filter((p) => !de || VENDE[de].includes(p));
    const j = cartao(`<button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>O que vamos fazer?</h2><div class="ng-receitas">${l.map((p) => {
      const r = RECEITAS[p], usa = ingredientes(e, p), caro = !!r.compra && e.moedas + e.negocio.caixa < r.compra, ok = (!!usa || !!r.compra) && !caro && !cheia(e, p);
      const precisa = r.compra ? `<span class="ng-preco ${caro ? 'falta' : ''}">${MOEDA}${r.compra}</span>` : (usa ?? r.precisa.map((v) => v[0])).map((c, i) => `<img class="${usa || r.precisa[i].some((x) => e.despensa[x]) ? '' : 'falta'}" src="${foto(c)}" alt="${NOME_COISA[c] ?? c}">`).join('');
      return `<button data-receita="${p}" class="${ok ? '' : 'nao'}"><img src="${foto(`b_${p}`)}" alt=""><b>${PRODUTOS[p].nome}</b><span class="ng-usa">${precisa}</span>${tem(e, p) ? `<i class="ng-conta">${tem(e, p)}</i>` : ''}</button>`;
    }).join('')}</div><button class="acao verde" id="ng-horta"><span>Ir para a horta</span></button>`, 'escolher');
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); abre(); };
    $('#ng-horta').onclick = () => { som.toque(); m.fechaJanela(); m.leva('horta'); };
    j.querySelectorAll<HTMLElement>('[data-receita]').forEach((b) => { b.onclick = () => cozinha(b.dataset.receita as Produto); });
  }
  function cozinha(p: Produto): void {
    const r = RECEITAS[p], antes = tem(e, p);
    if (cheia(e, p)) { som.nao(); m.aviso('A prateleira está cheia. Hora de vender!'); return; }
    const usa = prepara(e, p);
    if (!usa) {
      som.nao();
      if (r.compra) { m.aviso(`Faltam ${r.compra - e.moedas - e.negocio.caixa} moedas`); void m.fala('ng_sem', 'capi'); return; }
      const falta = r.precisa.find((v) => !v.some((c) => e.despensa[c])) ?? r.precisa[1];
      m.aviso(`Falta ${NOME_COISA[falta[0]] ?? falta[0]}`); void m.fala('ng_falta', 'capi'); return;
    }
    // os ingredientes já viraram comida pronta: sair no meio não perde nada
    const estreia = !e.negocio.fez; e.negocio.fez++; m.umaVez('cozinhou'); mostra();
    let ok = false;
    m.palquinho(['capi'], async (q) => {
      fogao = new Cozinha(q, { p, usa, antes, idade: faixaDe(e), estreia, foto: (x) => foto(`b_${x}`) });
      try { await fogao.faz(); ok = true; } finally { fogao = null; }
    }, () => { if (ok) pronto(p); });
  }
  function pronto(p: Produto): void {
    m.premio(6); m.salva(); som.brilho();
    const mais = !!ingredientes(e, p) && !cheia(e, p) && (RECEITAS[p].compra ?? 0) <= e.moedas + e.negocio.caixa;
    cartao(`<h2>${LOTE} ${PRODUTOS[p].varios} prontos!</h2><img class="ng-prato" src="${foto(`b_${p}`)}" alt=""><p>Na prateleira: <b>${tem(e, p)}</b></p><div class="ng-botoes"><button class="acao ouro" id="ng-mais" ${mais ? '' : 'hidden'}><span>Fazer mais</span></button><button class="acao verde" id="ng-vender"><span>Vender</span></button></div><button class="acao" id="ng-ok"><span>Agora não</span></button>`, 'feito');
    $('#ng-mais').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); setTimeout(() => cozinha(p), 420); }); };
    $('#ng-vender').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); setTimeout(() => m.vende(), 450); }); };
    $('#ng-ok').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); }); };
  }

  /* ---------- a equipe ---------- */
  function time(p: Posto): void {
    const v = e.negocio.equipe[p], quebrou = e.negocio.quebrou === p, c = CONSERTO[p];
    const j = cartao(`<button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>${v.quem ? `Na ${POSTOS[p].nome.toLowerCase()}` : 'Quem vai ajudar?'}</h2><div class="saldo">${I.moeda}<b>${e.moedas}</b></div>
      ${quebrou ? `<div class="ng-quebrou"><p>${c.nome}!</p><button class="acao ouro" id="ng-conserta"><span>Consertar ${MOEDA}${c.preco}</span></button></div>` : ''}
      <div class="ng-time">${POSTOS[p].gente.map((q, i) => {
        const g = JEITOS[i], ok = podeContratar(e, p, i), dele = v.quem === q;
        return `<button data-quem="${q}" class="${dele ? 'usa' : ''} ${ok ? '' : 'preso'}"><img src="${rosto(q)}" alt=""><div><b>${NOME_AJUDANTE[q]}</b>${estrelas(i + 1)}<small>${dele ? (quebrou ? 'Esperando o conserto' : v.resta ? 'Trabalhando' : 'Esperando o salário') : g.nome}</small></div><span class="ng-paga">${ok ? `${MOEDA}${g.paga}<small>por dia</small>` : `${I.cadeado}<small>Nível ${POSTOS[p].nivel + g.depois}</small>`}</span>${dele ? `<i class="ng-dia"><u style="width:${(v.resta / DIA) * 100}%"></u></i>` : ''}</button>`;
      }).join('')}</div>${v.quem ? '<button class="acao" id="ng-tchau"><span>Agradecer e despedir</span></button>' : '<blockquote>“O trabalhador é digno do seu salário.”</blockquote><cite>1 Timóteo 5:18</cite>'}`, 'equipe');
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); abre(); };
    const conserto = j.querySelector<HTMLElement>('#ng-conserta'), tchau = j.querySelector<HTMLElement>('#ng-tchau');
    if (conserto) conserto.onclick = () => { if (!conserta(e)) { som.nao(); void m.fala('ng_sem', 'capi'); m.aviso(`Faltam ${c.preco - e.moedas - e.negocio.caixa} moedas`); return; } som.fx('halter1', 0.4); som.brilho(); void m.fala('ng_consertou', 'capi', true); mostra(); time(p); };
    if (tchau) tchau.onclick = () => { som.toque(); void m.fala('ng_tchau', 'capi', true); dispensa(e, p); mostra(); time(p); };
    j.querySelectorAll<HTMLElement>('[data-quem]').forEach((b) => { b.onclick = () => {
      const q = b.dataset.quem as Ajudante, g = JEITOS[jeitoDe(p, q)];
      if (v.quem === q && v.resta) { som.cuic(); void m.fala(`${q}_ng`, 'povo', true); return; }
      if (!podeContratar(e, p, jeitoDe(p, q))) { som.nao(); m.aviso(`${NOME_AJUDANTE[q]} vem no nível ${POSTOS[p].nivel + g.depois}`); return; }
      if (!contrata(e, p, q)) { som.nao(); m.aviso(`Faltam ${g.paga - e.moedas - e.negocio.caixa} moedas`); void m.fala('ng_sem', 'capi', true); return; }
      som.festa(); void m.fala(`${q}_ng`, 'povo', true); mostra(); time(p);
      $(`[data-quem=${q}]`).animate([{ scale: 1.06 }, { scale: 1 }], 260);
    }; });
    if (!v.quem && m.umaVez('ng_time')) void m.fala('ng_contrata', 'capi', true);
    else if (quebrou && m.umaVez('ng_quebrou')) void m.fala('ng_quebrou', 'capi', true);
  }

  /* ---------- o tempo ---------- */
  /** De tempos em tempos: a equipe adianta o serviço. */
  function tique(): void {
    if (fogao || document.body.classList.contains('ajudando')) return;
    m.casas()?.tique();
    const r = trabalha(e);
    document.querySelector('#b-vender')?.classList.toggle('ng-avisa', chamaNegocio(e) || !!m.casas()?.chama());
    if (r.turnos) {
      if (r.colheu || r.fez || e.negocio.equipe.horta.quem) m.mexeu();
      if (r.quebrou) m.aviso(`${CONSERTO[r.quebrou].nome}! Veja no seu negócio`);
      if (r.turnos > 2 && r.vendeu) fora = r;
      mostra();
    }
    if (fora && m.calma()) { const r2 = fora; fora = null; voltou(r2); }
  }
  /** Enquanto ela estava longe: o que a equipe fez. */
  function voltou(r: Relato): void {
    const q = LISTA_POSTOS.map((p) => e.negocio.equipe[p].quem).filter(Boolean) as Ajudante[], n = e.negocio.caixa;
    cartao(`<h2>A equipe trabalhou!</h2><div class="ng-rostos">${q.map((x) => `<img src="${rosto(x)}" alt="${NOME_AJUDANTE[x]}">`).join('')}</div><ul class="ng-fora">${r.colheu ? `<li><img src="${foto('h_cesta')}" alt="">Colheu ${r.colheu}</li>` : ''}${r.fez ? `<li><img src="${foto('b_bolinho')}" alt="">Preparou ${r.fez}</li>` : ''}<li><img src="${foto('b_t1')}" alt="">Vendeu ${r.vendeu}</li></ul><button class="acao verde" id="ng-pega"><span>${n ? `Pegar ${MOEDA}${n}` : 'Oba!'}</span></button>`, 'feito');
    som.festa(); void m.fala('ng_fora', 'capi', true);
    $('#ng-pega').onclick = () => { const v = recolhe(e); if (v) { e.moedas -= v; m.premio(2, v, 'venda'); } mostra(); m.fechaJanela(); };
  }
  return { abre, receitas, cozinha, time, tique, voltou, falta: (o: Onde) => receitas(o), get fogao() { return fogao; }, conta: () => ({ equipe: equipe(e), prontos: naVitrine(e, 'escola') }) };
}
