/** As casas dela no jogo: o painel "Minhas casas", comprar, mudar, melhorar, e a casinha que aparece no quintal. */
import type * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import { nivel, type Casa, type Estado, type NomeComodo } from '../dados';
import { I } from '../icones';
import type { Palco } from '../palco';
import { Roda } from '../raposa/conto';
import { compra, dela, grauDe, MORADIAS, melhora, melhoria, mora, moradia, muda, type Lar, type Moradia } from './dados';
import { DentroDoLar } from './dentro';
import { mudanca, obra } from './mudanca';
import { QuintalDoLar } from './quintal';
import './lar.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & {
  quintal: THREE.Group; comodo(c: NomeComodo): THREE.Group;
  /** Troca a casa da rua e os papéis e pisos dos cômodos. */ troca(): void;
  /** Muda o quintal por baixo da neve, do mar e do espaço, sem deixar tinta velha. */ porBaixo(f: () => void): void; festa(): boolean;
  /** "Poupar um pouco?": devolve true quando ela parou para conversar. */ poupa(segue: () => void): boolean; /** Fecha o editor da casa, se estava aberto. */ larga(): void; /** Para o quintal, ver a casa. */ pro(): void };
const MOEDA = '<img src="./arte/moeda.webp" alt="">';
export const fotoLar = (id: Lar, grau = 0): string => `./lar/${id}_${grau}.webp`;
const falta = (e: Estado, m: Moradia): number => (nivel(e.xp) < m.nivel && !dela(e, m.id) ? m.nivel : 0);
/** A casa que vem a seguir: a mais simples que ela ainda não tem. */
const proxima = (e: Estado): Moradia | undefined => MORADIAS.find((m) => !dela(e, m.id));
/** O convite no alto de "Por fora". */
export function conviteLar(e: Estado): string {
  const m = proxima(e), n = m && falta(e, m);
  return `<button class="la-convite" data-lares><img src="${fotoLar(m && !n ? m.id : mora(e.casa), m && !n ? 0 : e.casa.grau ?? 0)}" alt=""><span><strong>${m && !n ? 'Morar em outro lugar' : 'Minhas casas'}</strong><small>${m ? (n ? `${m.nome}: nível ${n}` : m.nome) : 'Você tem todas!'}</small></span></button>`;
}

export function larDela(m: Mesa) {
  const { e, som } = m, j = document.querySelector<HTMLElement>('#janela')!, quintal = new QuintalDoLar(m.quintal), dentro = new DentroDoLar(m.comodo);
  let agora = '', roda: Roda | null = null;
  j.addEventListener('click', (ev) => { if (!(ev.target as HTMLElement).closest('[data-lares]')) return; som.toque(); m.larga(); painel(); });
  const fecha = (volta?: () => void): void => { const b = j.querySelector<HTMLElement>('.fechar'); if (b) b.onclick = () => { som.toque(); if (volta) volta(); else m.fechaJanela(); }; };
  /** Põe a casa de agora no quintal, na janela e na rua. */
  function arruma(): void { m.porBaixo(() => quintal.monta(e.casa)); dentro.monta(e.casa, m.festa()); }

  function painel(): void {
    j.className = 'on'; const ja = mora(e.casa);
    j.innerHTML = `<div class="cartao la-painel"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Minhas casas</h2><div class="la-casas">${MORADIAS.map((q) => { const n = falta(e, q), tem = dela(e, q.id); return `<button data-casa="${q.id}" class="${n ? 'preso' : ''}${q.id === ja ? ' mora' : ''}"><img src="${fotoLar(q.id, grauDe(e, q.id))}" alt="" loading="lazy"><strong>${q.nome}</strong><small>${q.id === ja ? 'Moro aqui' : tem ? 'É minha' : n ? `${I.cadeado}Nível ${n}` : `${MOEDA}${q.preco}`}</small></button>`; }).join('')}</div></div>`;
    fecha(); j.querySelectorAll<HTMLElement>('[data-casa]').forEach((b) => { b.onclick = () => { som.toque(); ficha(b.dataset.casa as Lar); }; });
  }
  /** Uma casa: a foto dela como está, as três melhorias e o que dá para fazer agora. */
  function ficha(id: Lar): void {
    const q = moradia(id), tem = dela(e, id), aqui = mora(e.casa) === id, g = grauDe(e, id), n = falta(e, q), nv = nivel(e.xp); j.className = 'on';
    const prox = g < 3 ? melhoria(q, (g + 1) as 1 | 2 | 3) : null, pronto = prox && nv >= prox.nivel;
    const acao = n ? `<div class="la-trava">${I.cadeado}<b>Abre no nível ${n}</b></div>` : !tem ? `<button class="acao verde" id="la-compra"><span>Comprar</span><em>${MOEDA}${q.preco}</em></button>` : !aqui ? '<button class="acao verde" id="la-mora"><span>Morar aqui</span></button>'
      : !prox ? '<div class="la-trava ok"><b>Casa completa!</b></div>' : pronto ? `<button class="acao verde" id="la-faz"><span>${prox.nome}</span><em>${MOEDA}${prox.preco}</em></button>` : `<div class="la-trava">${I.cadeado}<b>${prox.nome}: nível ${prox.nivel}</b></div>`;
    j.innerHTML = `<div class="cartao la-ficha"><button class="redondo fechar" aria-label="Voltar">${I.fechar}</button><h2>${q.nome}</h2><img class="la-foto${n ? ' preso' : ''}" src="${fotoLar(id, g)}" alt=""><p>${q.oque}</p><ul class="la-graus">${([1, 2, 3] as const).map((k) => { const w = melhoria(q, k); return `<li class="${g >= k ? 'feita' : ''}"><img src="${w.foto}" alt=""><span>${w.nome}</span>${g >= k ? `<i>${I.certo}</i>` : ''}</li>`; }).join('')}</ul><blockquote>${q.verso[0]} <cite>${q.verso[1]}</cite></blockquote>${acao}</div>`;
    fecha(painel); if (n) som.nao();
    const liga = (b: string, f: () => void): void => { const x = j.querySelector<HTMLElement>(b); if (x) x.onclick = () => { som.toque(); f(); }; };
    liga('#la-compra', () => gasta(q.preco, () => { if (compra(e, id)) { som.fx('caixinha', 0.4); m.salva(); m.pinta(); vai(id, false); } }));
    liga('#la-mora', () => vai(id, true));
    liga('#la-faz', () => gasta(prox!.preco, () => faz((g + 1) as 1 | 2 | 3)));
  }
  /** Só gasta quem tem; quem vai ficar quase sem nada conversa antes. */
  function gasta(preco: number, f: () => void): void {
    if (e.moedas < preco) { som.nao(); m.aviso(`Faltam ${preco - e.moedas} moedas`); void m.fala('la_poupa', 'capi'); return; }
    if (e.moedas - preco < Math.max(30, e.moedas * 0.12) && m.poupa(f)) return; f();
  }
  /** Já mudou no jogo guardado: se a criança sair no meio, a casa nova é dela do mesmo jeito. */
  function vai(id: Lar, volta: boolean): void {
    if (agora) return; agora = 'mudanca'; const de: Casa = structuredClone(e.casa); muda(e, id); const para = structuredClone(e.casa); m.salva(); m.fechaJanela(); let ok = false;
    m.palquinho(['capi', ...(volta ? [] : ['ovelha' as const])], async (p: Palco) => { const x = roda = new Roda(p); try { await mudanca(x, de, para, volta); ok = true; } finally { x.fecha(); roda = null; m.troca(); arruma(); if (!ok) agora = ''; } }, () => {
      if (!ok) return; if (volta) { m.alegra(10); m.salva(); m.pinta(); agora = ''; m.cortina(() => { m.sai(); m.pro(); }); } else fim(moradia(id).nome, fotoLar(id, para.grau ?? 0), moradia(id).verso, 40, 'casa_nova');
    });
  }
  function faz(n: 1 | 2 | 3): void {
    if (agora) return; const antes: Casa = structuredClone(e.casa); if (!melhora(e)) return; agora = 'obra'; som.fx('caixinha', 0.4); m.salva(); m.pinta(); m.fechaJanela(); let ok = false; const q = moradia(e.casa.lar);
    m.palquinho(['capi'], async (p: Palco) => { const x = roda = new Roda(p); try { await obra(x, antes, n); ok = true; } finally { x.fecha(); roda = null; m.troca(); arruma(); if (!ok) agora = ''; } }, () => { if (ok) fim(melhoria(q, n).nome, fotoLar(q.id, n), VERSOS[n - 1], 20, 'casa_melhor'); });
  }
  function fim(nome: string, foto: string, verso: readonly string[], xp: number, marca: string): void {
    m.umaVez(marca); m.alegra(25); m.premio(xp, 0, 'casa'); m.salva(); m.pinta(); som.brilho(); j.className = 'on';
    j.innerHTML = `<div class="cartao rp-fim la-fim"><h2>${nome}</h2><img class="rp-foto" src="${foto}" alt=""><blockquote>${verso[0]}</blockquote><cite>${verso[1]}</cite>${marca === 'casa_melhor' ? '<p>Casa cuidada, descanso melhor!</p>' : ''}<button class="acao verde" id="rp-ok"><span>Oba!</span></button></div>`;
    document.querySelector<HTMLElement>('#rp-ok')!.onclick = () => { som.toque(); m.fechaJanela(); agora = ''; m.cortina(() => { m.sai(); m.pro(); }); };
  }
  return { painel, ficha, arruma, quintal, vai, faz, passo: (dt: number) => quintal.passo(dt), toca: (r: THREE.Ray): boolean => { if (!quintal.toca(r)) return false; som.toque(); ficha(mora(e.casa)); return true; }, get agora() { return agora; }, get roda() { return roda; } };
}
const VERSOS = [['Com sabedoria se edifica a casa.', 'Provérbios 24:3'], ['Deixem a luz de vocês brilhar.', 'Mateus 5:16'], ['Ela não caiu, pois estava firmada sobre a rocha.', 'Mateus 7:25']] as const;
