/**
 * Prêmios: um troféu e um baú a cada cinco níveis, o presente do dia (a trilha do passe, telas em passe.ts) e a roda.
 *
 * - Tudo aqui é de graça e se ganha brincando ou aprendendo; só as roupas lendárias são do passe pago, e nelas não há sorteio. Nunca vender baú, roda ou giro: a Lei 15.211/2025 (art. 20)
 *   proíbe prêmio surpresa pago em jogo de criança.
 * - Quem falta um dia não perde nada: o presente conta os dias em que ela veio, não os seguidos.
 * - A roda gira uma vez por dia, depois de uma aula. As oito fatias são do mesmo tamanho e têm a mesma chance; todas dão prêmio.
 * - O baú de nível espera quanto for preciso.
 */
import './premios.css';
import { ROUPAS, achaRoupa } from './catalogo';
import { COMIDAS, NIVEL_MAX, douradas, nivel, type Estado } from './dados';
import { fez } from './dinheiro';
import { foto as fotoRoupa } from './foto';
import { I } from './icones';
import { LENDAS } from './lendas';
import type { Som } from './som';

const calendario = new Intl.DateTimeFormat('pt-BR');
const dia = () => calendario.format(new Date());

/* ---------- troféus ---------- */
export const CADA = 5;
/** Cada troféu é uma qualidade que a criança já mostrou, com o porquê em poucas palavras. */
export const TROFEUS_NIVEL: [nome: string, porque: string][] = [
  ['Carinho', 'Você cuida de mim todo dia.'], ['Amizade', 'Com você ninguém brinca sozinho.'], ['Alegria', 'Seu sorriso alegra a casa toda.'], ['Gratidão', 'Você lembra de agradecer.'], ['Coragem', 'Deu medo, e você tentou mesmo assim.'],
  ['Paciência', 'Você sabe esperar a hora certa.'], ['Bondade', 'O bem que você planta cresce.'], ['Curiosidade', 'Você pergunta e descobre.'], ['Cuidado', 'Os pequenos ficam seguros com você.'], ['Generosidade', 'Você gosta de dividir.'],
  ['Honestidade', 'Você fala a verdade.'], ['Perdão', 'Depois da briga, você faz as pazes.'], ['Perseverança', 'Errou, tentou de novo e conseguiu.'], ['Esperança', 'Você acredita que amanhã vai ser bom.'], ['Humildade', 'Você aprende com todo mundo.'],
  ['Paz', 'Você acalma quem está bravo.'], ['Respeito', 'Você escuta e espera a sua vez.'], ['Sabedoria', 'Você pensa antes de escolher.'], ['Fé', 'Você confia em Deus.'], ['Amor', 'É a maior de todas. E você tem de sobra!'],
];
export const fotoTrofeu = (n: number) => `./fotos/t_${n}.webp`;
export const ganhos = (e: Estado): number => Math.min(TROFEUS_NIVEL.length, Math.floor(nivel(e.xp) / CADA));
/** O nível do baú que está esperando, ou 0. Abre do mais antigo para o mais novo. */
export const bauEspera = (e: Estado): number => (e.premios.baus < ganhos(e) ? (e.premios.baus + 1) * CADA : 0);
/** A cada dez níveis o presente do dia ou a roda ficam melhores para sempre. */
export const maisPresente = (n: number) => Math.floor((n + 10) / 20) * 2;
export const maisRoda = (n: number) => Math.floor(n / 20) * 2;
export const vantagem = (n: number): string => (n % 10 ? '' : n % 20 ? 'O presente do dia ficou maior!' : 'A roda agora dá mais moedas!');
/** Pouca moeda de propósito: a graça é a roupa. Medido com testes/robo.cjs, para o carro não chegar mais cedo. */
export const moedasBau = (n: number) => 10 + Math.round(n / 2);

/* ---------- os prêmios ---------- */
export interface Premio { moedas?: number; comida?: [id: string, q: number]; roupa?: string; /** Do passe lendário. */ lendas?: string[] }
/** Uma roupa que ela ainda não tem: das mais bonitas do nível no baú, das simples no dia a dia. */
export function roupaNova(e: Estado, rica: boolean, sorte = Math.random): string {
  const l = ROUPAS.filter((r) => !r.festa && r.nivel <= nivel(e.xp) && (r.para === 'todos' || r.para === e.sexo) && !e.tem.includes(r.id)).sort((a, b) => a.preco - b.preco);
  const q = rica ? l.slice(-6) : l.slice(0, 8);
  return q.length ? q[Math.floor(sorte() * q.length)].id : '';
}
const comRoupa = (e: Estado, rica: boolean, moedas: number, sorte?: () => number): Premio => { const roupa = roupaNova(e, rica, sorte); return roupa ? { moedas: moedas || undefined, roupa } : { moedas: moedas + (rica ? 40 : 10) }; };

/** A trilha do Passe da Capivara: trinta casinhas, uma por dia de visita. A fileira grátis repete esta semana. */
const SEMANA: Premio[] = [{ moedas: 2 }, { comida: ['maca', 2] }, { moedas: 3 }, { comida: ['melancia', 1] }, { moedas: 5 }, { comida: ['bolinho', 1] }, { moedas: 8, roupa: '?' }];
export const CASINHAS = 30;
const naCasa = (k: number): Premio => (k === CASINHAS - 1 ? SEMANA[6] : SEMANA[k % SEMANA.length]);
export const temPresente = (e: Estado) => e.premios.dia !== dia();
export const passoDoDia = (e: Estado) => e.premios.dias % CASINHAS;
export const doPresente = (e: Estado, k: number): Premio => { const p = naCasa(k); return p.moedas ? { ...p, moedas: p.moedas + maisPresente(nivel(e.xp)) } : p; };
/** A casinha (de 1 a 30) em que cada roupa lendária chega: a primeira na hora, depois uma a cada três dias. */
export const casaDaLenda = (i: number) => i * 3 + 1;
/** As lendárias que já são dela e ela ainda não pegou. Quem compra depois recebe as que ficaram para trás. */
export const lendasDevidas = (e: Estado, dono: boolean, dias = e.premios.dias): string[] => (dono ? LENDAS.filter((l, i) => casaDaLenda(i) <= dias && !e.tem.includes(l.roupa)).map((l) => l.roupa) : []);
export function pegaPresente(e: Estado, sorte?: () => number, dono = false): Premio | null {
  if (!temPresente(e)) { const lendas = lendasDevidas(e, dono); return lendas.length ? { lendas } : null; }
  const p = doPresente(e, passoDoDia(e));
  e.premios.dias++;
  e.premios.dia = dia();
  const r: Premio = p.roupa ? comRoupa(e, false, p.moedas ?? 0, sorte) : { ...p }, lendas = lendasDevidas(e, dono);
  if (lendas.length) r.lendas = lendas;
  return r;
}

const FATIAS: Premio[] = [{ moedas: 2 }, { comida: ['maca', 2] }, { moedas: 3 }, { comida: ['banana', 2] }, { moedas: 5 }, { comida: ['picole', 1] }, { moedas: 8 }, { roupa: '?' }];
const daRoda = (e: Estado): Premio[] => FATIAS.map((p) => (p.moedas ? { moedas: p.moedas + maisRoda(nivel(e.xp)) } : p));
export const girou = (e: Estado) => e.premios.roda === dia();
/** Aprendeu, girou: vale qualquer aula, também a do horário da escola. */
export const podeGirar = (e: Estado) => !girou(e) && (fez(e, 'aula') || fez(e, 'escola'));
export function gira(e: Estado, sorte = Math.random): { i: number; p: Premio } | null {
  if (!podeGirar(e)) return null;
  const i = Math.floor(sorte() * FATIAS.length), p = daRoda(e)[i];
  e.premios.roda = dia();
  return { i, p: p.roupa ? comRoupa(e, false, 0, sorte) : p };
}
export function abreBauNivel(e: Estado, sorte?: () => number): { n: number; p: Premio } | null {
  const n = bauEspera(e);
  if (!n) return null;
  e.premios.baus++;
  return { n, p: comRoupa(e, true, moedasBau(n), sorte) };
}

/* ---------- as telas ---------- */
export interface MesaPremios {
  e: Estado; som: Som; fotos: Record<string, string>; calmo: boolean;
  fala(id: string): void; fecha(): void; salva(): void;
  /** Entrega de verdade: moedas, comida e roupa. */
  entrega(p: Premio, motivo: 'presente' | 'roda' | 'bau_nivel'): void;
  festa(): void;
  /** Leva para a aula que libera a roda. */
  aula(): void;
}
export const janela = () => document.querySelector<HTMLElement>('#janela')!;
const comida = (id: string) => COMIDAS.find((c) => c.id === id)!;
const veste = (j: HTMLElement) => j.querySelectorAll<HTMLImageElement>('[data-peca]').forEach((i) => fotoRoupa(i, achaRoupa(i.dataset.peca!)!));
/** O desenho pequeno de um prêmio, com a quantidade. */
export function figura(m: MesaPremios, p: Premio): string {
  if (p.roupa) return p.roupa === '?' ? `<img src="${m.fotos.d_bau ?? ''}" alt="Surpresa">` : `<img data-peca="${p.roupa}" alt="">`;
  if (p.comida) return `<img src="${m.fotos[p.comida[0]] ?? ''}" alt="${comida(p.comida[0]).nome}">${p.comida[1] > 1 ? `<b>${p.comida[1]}</b>` : ''}`;
  return `<img src="./arte/moeda.webp" alt="Moedas"><b>${p.moedas}</b>`;
}
export function abreCartao(classe: string, titulo: string, html: string, m: MesaPremios, fecha = true): HTMLElement {
  const j = janela();
  j.className = 'on';
  j.innerHTML = `<div class="cartao premio ${classe}">${fecha ? `<button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>` : ''}<h2>${titulo}</h2>${html}</div>`;
  if (fecha) j.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.som.toque(); m.fecha(); };
  veste(j);
  return j;
}
/** Mostra o que ela ganhou, grande, e só então segue. */
export function mostra(m: MesaPremios, p: Premio, titulo: string, extra: string, segue: () => void): void {
  const l: string[] = (p.lendas ?? []).map((id) => `<div class="lenda"><img data-peca="${id}" alt=""><strong>${achaRoupa(id)?.nome ?? ''}</strong></div>`);
  if (p.roupa) l.push(`<div><img data-peca="${p.roupa}" alt=""><strong>${achaRoupa(p.roupa)?.nome ?? ''}</strong></div>`);
  if (p.comida) l.push(`<div><img src="${m.fotos[p.comida[0]] ?? ''}" alt=""><strong>${p.comida[1] > 1 ? `${p.comida[1]} ${comida(p.comida[0]).nome.toLowerCase()}s` : comida(p.comida[0]).nome}</strong></div>`);
  if (p.moedas) l.push(`<div><img src="./arte/moeda.webp" alt=""><strong>${p.moedas} moedas</strong></div>`);
  const j = abreCartao('ganhou', titulo, `<div class="achados ${l.length > 3 ? 'muitos' : ''}">${l.join('')}</div>${extra}${p.roupa || p.lendas ? '<p>Está no guarda-roupa!</p>' : p.comida ? '<p>Está na cozinha!</p>' : ''}<button class="acao verde" id="b-pego"><span>Oba!</span></button>`, m, false);
  j.querySelector<HTMLElement>('#b-pego')!.onclick = () => { m.som.toque(); segue(); };
  m.festa();
}

const COR = ['#ffd25e', '#f58f6c', '#8ccf7e', '#79bfe6'];
const ponto = (r: number, a: number) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
export const RODA = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="98" fill="#c9702f" stroke="#4a2512" stroke-width="4"/><circle r="90" fill="#8a4a20"/>${FATIAS.map((_, i) => { const a = ((i - 0.5) * Math.PI) / 4, b = ((i + 0.5) * Math.PI) / 4; return `<path d="M0 0L${ponto(86, a)}A86 86 0 0 1 ${ponto(86, b)}Z" fill="${COR[i % 4]}" stroke="#4a2512" stroke-width="3" stroke-linejoin="round"/>`; }).join('')}${Array.from({ length: 16 }, (_, i) => `<circle cx="${(Math.sin((i * Math.PI) / 8 + 0.2) * 92.5).toFixed(1)}" cy="${(-Math.cos((i * Math.PI) / 8 + 0.2) * 92.5).toFixed(1)}" r="3.3" fill="#fff0bd"/>`).join('')}<circle r="86" fill="none" stroke="#4a2512" stroke-opacity=".16" stroke-width="9"/></svg>`;
/** A roda de prêmios. */
export function telaRoda(m: MesaPremios): void {
  const { e } = m, pode = podeGirar(e), l = daRoda(e);
  const j = abreCartao('sorte', 'Roleta do dia', `<div class="roda"><div class="disco">${RODA}${l.map((p, i) => `<span style="--a:${i * 45}deg">${figura(m, p)}</span>`).join('')}</div><svg class="agulha" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 45L5 17A16 16 0 1 1 35 17Z" fill="#e5483d" stroke="#4a2512" stroke-width="4" stroke-linejoin="round"/><circle cx="20" cy="15" r="5" fill="#fff3d6"/></svg><button class="meio" id="b-gira" aria-label="Girar"${pode ? '' : ' disabled'}>★</button></div>
    ${pode ? '<button class="acao verde" id="b-gira2"><span>Girar!</span></button>' : girou(e) ? '<p>Você já girou hoje. Amanhã tem mais!</p>' : '<p>Faça uma aula e a roleta gira!</p><button class="acao verde" id="b-vai-aula"><span>Ir para a aula</span></button>'}`, m);
  const aula = j.querySelector<HTMLElement>('#b-vai-aula');
  if (aula) aula.onclick = () => { m.som.toque(); m.fecha(); m.aula(); };
  if (!pode) return;
  const roda = () => {
    const r = gira(e);
    if (!r) return;
    m.entrega(r.p, 'roda'); // já é dela, mesmo que feche o jogo no meio da volta
    m.salva();
    j.querySelectorAll<HTMLElement>('#b-gira, #b-gira2, .fechar').forEach((b) => { b.setAttribute('disabled', ''); b.style.pointerEvents = 'none'; });
    j.querySelector<HTMLElement>('#b-gira2')!.style.visibility = 'hidden';
    const disco = j.querySelector<HTMLElement>('.disco')!, seta = j.querySelector<SVGElement>('.agulha')!;
    const fim = 360 * (m.calmo ? 1 : 5) - r.i * 45 + (Math.random() - 0.5) * 26, dura = m.calmo ? 900 : 4300, t0 = performance.now();
    let casa = 0, tique = 0;
    const anda = (agora: number) => {
      if (!disco.isConnected) return;
      const t = Math.min(1, (agora - t0) / dura), g = fim * (1 - (1 - t) ** 3.2);
      disco.style.transform = `rotate(${g}deg)`;
      const c = Math.floor((g + 22.5) / 45);
      if (c !== casa) { casa = c; if (agora - tique > 70) { tique = agora; m.som.fx('gloc', 0.16, 1.15); if (!m.calmo) seta.animate([{ transform: 'rotate(-13deg)' }, { transform: 'none' }], { duration: 130 }); } }
      if (t < 1) { requestAnimationFrame(anda); return; }
      m.som.brilho();
      j.querySelectorAll('.disco span')[r.i].classList.add('deu');
      setTimeout(() => { if (disco.isConnected) { m.fala('p_ganhou'); mostra(m, r.p, 'Oba!', '', m.fecha); } }, 750);
    };
    requestAnimationFrame(anda);
  };
  j.querySelectorAll<HTMLElement>('#b-gira, #b-gira2').forEach((b) => { b.onclick = roda; });
}

/** Subiu para um nível de troféu: o baú fechado, a criança toca e ele abre. */
export function telaBau(m: MesaPremios, volta: () => void = m.fecha): void {
  const n = bauEspera(m.e);
  if (!n) { volta(); return; }
  const [nome, porque] = TROFEUS_NIVEL[n / CADA - 1];
  const j = abreCartao('bauzao', `Nível ${n}!`, `<img class="taca" src="${fotoTrofeu(n)}" alt=""><strong class="qual">Troféu ${nome}</strong><p>${porque}</p><button class="arca" id="b-arca" aria-label="Abrir o baú"><img src="${m.fotos.d_bau ?? ''}" alt=""><span>Toque para abrir</span></button>`, m, false);
  m.fala('p_bau');
  j.querySelector<HTMLElement>('#b-arca')!.onclick = (ev) => {
    const r = abreBauNivel(m.e);
    if (!r) return;
    m.entrega(r.p, 'bau_nivel');
    m.salva();
    const b = ev.currentTarget as HTMLElement, i = b.querySelector('img')!;
    b.style.pointerEvents = 'none';
    b.querySelector('span')!.style.visibility = 'hidden';
    m.som.faz('cuic');
    const treme = m.calmo ? null : i.animate([0, -5, 5, -6, 6, -3, 0].map((g) => ({ transform: `rotate(${g}deg) scale(${1 + Math.abs(g) / 60})` })), { duration: 620, easing: 'ease-in-out' });
    setTimeout(() => {
      treme?.cancel();
      if (!i.isConnected) return;
      i.src = m.fotos.d_bau2 ?? '';
      m.som.festa();
      if (!m.calmo) i.animate([{ transform: 'scale(.92)' }, { transform: 'translateY(-10px) scale(1.18)', offset: 0.4 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
      const v = vantagem(n);
      setTimeout(() => { if (i.isConnected) { m.fala(n === NIVEL_MAX ? 'p_cem' : 'p_ganhou'); mostra(m, r.p, 'No baú tinha…', v ? `<p class="vantagem">${v}</p>` : '', () => (bauEspera(m.e) ? telaBau(m, volta) : volta())); } }, 800);
    }, m.calmo ? 60 : 640);
  };
}

/** A estante: os vinte troféus, os ganhos de verdade e os que faltam na sombra. */
export function telaEstante(m: MesaPremios, volta: () => void, medalhas?: () => void): void {
  const { e } = m, tem = ganhos(e), espera = bauEspera(e), d = douradas(e.xp);
  const j = abreCartao('estante', 'Meus troféus', `<div class="prateleiras">${TROFEUS_NIVEL.map(([nome], i) => { const n = (i + 1) * CADA, meu = i < tem, bau = n === espera; return `<button data-taca="${n}" class="${bau ? 'espera' : meu ? 'meu' : 'falta'}" aria-label="${meu ? nome : `Nível ${n}`}"><img src="${bau ? m.fotos.d_bau ?? '' : fotoTrofeu(n)}" alt="" loading="lazy"><small>${bau ? 'Abrir' : meu ? nome : `Nível ${n}`}</small></button>`; }).join('')}</div><p>${d ? `Nível ${NIVEL_MAX} e ${d} ${d > 1 ? 'estrelas douradas' : 'estrela dourada'}!` : tem === TROFEUS_NIVEL.length ? 'Você ganhou todos os troféus!' : `Troféus: ${tem} de ${TROFEUS_NIVEL.length}. O próximo é no nível ${(tem + 1) * CADA}.`}</p>${medalhas ? '<button class="acao" id="b-medalhas"><span>Minhas medalhas</span></button>' : ''}`, m);
  j.querySelector<HTMLElement>('#b-medalhas')?.addEventListener('click', () => { m.som.toque(); medalhas!(); });
  const f = j.querySelector<HTMLElement>('.fechar')!;
  f.innerHTML = I.volta;
  f.setAttribute('aria-label', 'Voltar');
  f.onclick = () => { m.som.toque(); volta(); };
  j.querySelectorAll<HTMLElement>('[data-taca]').forEach((b) => {
    const n = Number(b.dataset.taca);
    b.onclick = () => {
      if (n === espera) { m.som.toque(); telaBau(m, () => telaEstante(m, volta, medalhas)); return; }
      if (n / CADA > tem) { m.som.nao(); return; }
      m.som.brilho();
      m.fala('p_trofeu');
      const [nome, porque] = TROFEUS_NIVEL[n / CADA - 1];
      const v = abreCartao('bauzao', nome, `<img class="taca grande" src="${fotoTrofeu(n)}" alt=""><p>${porque}</p><p class="menor">Ganhei no nível ${n}.</p>`, m);
      const x = v.querySelector<HTMLElement>('.fechar')!;
      x.innerHTML = I.volta;
      x.onclick = () => { m.som.toque(); telaEstante(m, volta, medalhas); };
    };
  });
}
/** Os dois botões da tela "Ganhar moedas". */
export function atalhos(e: Estado, fotos: Record<string, string>, dono = false): string {
  const p = temPresente(e) || !!lendasDevidas(e, dono).length, r = podeGirar(e);
  return `<div class="atalhos"><button data-premio="presente" class="${p ? 'tem' : ''}"><img src="${fotos.d_presente ?? ''}" alt=""><span><strong>Passe</strong><em>${p ? 'Pegar!' : 'Amanhã'}</em></span></button><button data-premio="roda" class="${r ? 'tem' : ''}"><i class="rodinha">${RODA}</i><span><strong>Roleta</strong><em>${r ? 'Girar!' : girou(e) ? 'Amanhã' : 'Faça uma aula'}</em></span></button></div>`;
}
