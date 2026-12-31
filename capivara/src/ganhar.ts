/** "Ganhar moedas": o que fazer para ganhar, quanto vale, o cofrinho com o que a criança quer comprar e o baú do dia. */
import { convite } from './missoes/dados';
import { conviteFesta } from './niver/aniver';
import { conviteRaposa } from './raposa/raposa';
import { convitePasseios } from './passeios/passeios';
import { conviteTempo } from './tempo/tempo';
import './ganhar.css';
import { foto as fotoRoupa } from './foto';
import { achaRoupa, daParte } from './catalogo';
import { passe } from './compra';
import { VEICULOS, fase, nivel, type Estado, type Parte } from './dados';
import { BAUS, GRUPOS, VALE, abreBau, bauPronto, familia, fez, gruposFeitos, quanto, type Grupo } from './dinheiro';
import { I } from './icones';
import { trancado } from './estrada';
import { aberta, programa } from './relogio';
import type { Lugar } from './cenarios';
import { PETS } from './mascote';
import { BRINQUEDOS } from './shopping/brinquedos';
import { atalhos } from './premios';
import type { Som } from './som';

/** Para onde o botão leva: o lugar, o que mostrar lá (`toca`), se já abre direto (`ja`) e o que tocar na tela que abriu (`depois`). */
export interface Rumo { lugar?: Lugar; toca?: string; ja?: boolean; depois?: string; /** Abre a lista dos filhotinhos. */ filhotes?: boolean; /** Um prédio da rua que não é um lugar (cinema, hospital): conta para o cadeado. */ predio?: string }
interface Atividade extends Rumo { id: string; nome: string; foto: string; /** Só rende uma vez por dia. */ uma?: boolean; /** Aparece quando… */ tem?(e: Estado): boolean; /** Ainda rende hoje (quando não segue a tabela das vezes). */ rende?(e: Estado): boolean }
const arte = (id: string) => `./arte/i/${id}.webp`;
const maior = (e: Estado) => e.idade > 0;
/** `id` é o motivo da tabela de dinheiro.ts. */
const LISTA: Record<Grupo, Atividade[]> = {
  cuidar: [
    { id: 'mamou', nome: 'Tomar mamadeira', foto: './fotos/d_mama.webp', lugar: 'cozinha', toca: '#b-mama', tem: (e) => fase(e.xp) === 0 },
    { id: 'limpou', nome: 'Tomar banho', foto: arte('banho'), lugar: 'banho', toca: '[data-ferramenta=esponja]' },
    { id: 'escovou', nome: 'Escovar os dentes', foto: arte('escova'), lugar: 'banho', toca: '#b-escovar', ja: true, uma: true },
    { id: 'pet', nome: 'Cuidar do filhotinho', foto: '', toca: '#b-pet', lugar: 'cozinha', ja: true, uma: true, tem: (e) => !!e.mascote.lista.length },
    { id: 'dormiu', nome: 'Dormir', foto: arte('sono'), lugar: 'quarto', toca: '#b-dormir' },
    { id: 'maquiou', nome: 'Fazer pintura', foto: arte('m_borboleta'), lugar: 'quarto', toca: '#b-maquia', ja: true, uma: true },
  ],
  escola: [
    // o caminho todo: arrumar, ir e estudar. Só aparece quando ainda dá para ir hoje (relogio.ts)
    { id: 'escola', nome: 'Ir para a escola', foto: './fotos/d_escola.webp', uma: true, tem: (e) => programa(e) === 'escola' && (aberta(e) || e.rel.foi) },
    { id: 'aula', nome: 'Aulas das matérias', foto: './aulas/1f4da.webp', lugar: 'escola', toca: '#b-aulas', ja: true },
    { id: 'conta', nome: 'Aula de números', foto: '123', lugar: 'escola', toca: '#b-conta', ja: true, uma: true },
    { id: 'letra', nome: 'Aula de letras', foto: 'ABC', lugar: 'escola', toca: '#b-letra', ja: true, uma: true },
    { id: 'hora', nome: 'Ver as horas', foto: 'hora', lugar: 'escola', toca: '#b-hora', ja: true, uma: true, tem: maior },
    { id: 'troco', nome: 'Contar moedas', foto: './arte/moeda.webp', lugar: 'escola', toca: '#b-troco', ja: true, uma: true, tem: maior },
    { id: 'venda', nome: 'Vender na barraca', foto: '*b_t1', lugar: 'vila', toca: '#b-vender', ja: true, tem: (e) => nivel(e.xp) >= 5, rende: () => true },
    { id: 'atelie', nome: 'Criar uma roupa', foto: '*p_tesoura', lugar: 'atelie', toca: '#b-criar', ja: true, uma: true },
  ],
  ajudar: [
    { id: 'amigo', nome: 'Ajudar um amigo', foto: arte('dividir'), lugar: 'quintal', toca: '#b-album', ja: true },
    { id: 'mercado', nome: 'Fazer as compras', foto: '*p_cesta', lugar: 'mercado', toca: '#b-compras', ja: true },
    { id: 'visitar', nome: 'Visitar um amigo', foto: '*cs_chale', lugar: 'quintal', toca: '#b-album', ja: true, depois: '#b-visitar', tem: (e) => nivel(e.xp) >= 7 },
    { id: 'povo', nome: 'Falar com o povo', foto: arte('conversar'), lugar: 'vila' },
    { id: 'hospital', nome: 'Visitar no hospital', foto: '*pr_hospital', lugar: 'vila', toca: '#placas [data-predio=hospital]', ja: true, uma: true, predio: 'hospital' },
    { id: 'dupla', nome: 'Brincar em dupla', foto: arte('abraco'), lugar: 'quintal', toca: '#b-dupla', ja: true, uma: true, tem: () => !__LOJA__ },
  ],
  brincar: [
    { id: 'jogo', nome: 'Joguinhos', foto: './jogos/jogar.webp', lugar: 'quintal', toca: '#b-jogar', ja: true },
    { id: 'jogo_kart', nome: 'Corrida dos Amigos', foto: './jogos/kart.webp', lugar: 'quintal', toca: '#b-jogar', ja: true, depois: '[data-jogo=kart]', tem: (e) => nivel(e.xp) >= 2 },
    { id: 'brinquedo', nome: 'Caixa de brinquedos', foto: './brinquedos/caixa.webp', lugar: 'quarto', toca: '#b-brinquedos', ja: true },
    { id: 'horta', nome: 'Cuidar da horta', foto: '*h_horta', lugar: 'horta' },
    { id: 'parque', nome: 'Parquinho', foto: '*q_gangorra', lugar: 'parque' },
    { id: 'praia', nome: 'Praia', foto: '*q_castelo', lugar: 'praia' },
    { id: 'piratas', nome: 'Missão dos piratas', foto: '*q_pi_mapa', lugar: 'praia', toca: '#b-piratas', ja: true, tem: (e) => nivel(e.xp) >= 5 && e.piratas.fase < 7 },
    { id: 'academia', nome: 'Academia', foto: '*a_bici', lugar: 'academia' },
    { id: 'cinema', nome: 'Ver um filme', foto: '*pr_cinema', lugar: 'vila', toca: '#placas [data-predio=cinema]', ja: true, uma: true, predio: 'cinema' },
    { id: 'sorvete', nome: 'Montar sorvete', foto: '*s_sorvete', lugar: 'shopping', toca: '[data-loja=sorvete]', ja: true, uma: true },
  ],
  fe: [
    { id: 'orou', nome: 'Orar', foto: arte('orar'), lugar: 'quarto', toca: '#b-orar', ja: true, uma: true },
    { id: 'historia', nome: 'Ouvir uma história', foto: './fe/biblia.webp', lugar: 'igreja', toca: '#b-historia', ja: true },
    { id: 'musica', nome: 'Cantar na igreja', foto: arte('cantar'), lugar: 'igreja', toca: '#b-canta', ja: true, uma: true },
    { id: 'gratidao', nome: 'Agradecer', foto: arte('m_brilho'), lugar: 'igreja', toca: '#b-grato', ja: true, uma: true },
  ],
};
/** O que aparece no selinho da moeda para o que não tem cartão. */
const OUTROS: Record<string, [string, string]> = {
  niver: ['Aniversário', './fotos/nv_bolo.webp'], raposa: ['A raposa', './raposa/bu.webp'], passeio: ['Passeio', './passeios/fazenda.webp'], tempo: ['Viagem no tempo', './fotos/pr_tempo.webp'], raposavem: ['Visita da Faísca', './raposa/amiga.webp'], junto: ['Faz comigo', './fotos/jt_estica.webp'], pote: ['Pote de cuidados', './fotos/gr_coracao.webp'], conversa: ['Como foi o dia', './fotos/am_conversa.webp'], caso: ['História de amigo', './fotos/am_chama.webp'], desafio: ['Desafio', './fotos/am_parabens.webp'],   medalha: ['Medalha', './fotos/md_nota_3.webp'], cozinhar: ['Cozinhando', './fotos/rc_panqueca.webp'], radio: ['Rádio', './fotos/gr_radio.webp'], tv: ['História na TV', './tv/tv.webp'], missao: ['Missão', arte('m_estrela')], grande: ['Missão cumprida', './fotos/gr_trofeu.webp'], imovel: ['Casa vendida', './fotos/cs_chale.webp'], passo: ['Arrumando', './fotos/d_relogio.webp'], faxina: ['Casa limpa', './fotos/cu_rato.webp'], noite: ['Rotina da noite', arte('sono')], sonho: ['Sonho', arte('sono')], maos: ['Mãos limpas', arte('m_limpa')], pronta: ['Toda arrumada', arte('m_brilho')], amigonovo: ['Amigo novo', arte('abraco')], emocao: ['Carinho', arte('alegria')], casa: ['Casinha', arte('vila')], leu: ['Leitura', './fe/biblia.webp'], conselho: ['Boa escolha', arte('m_estrela')],
  surpresa: ['Descoberta', arte('m_brilho')], vivo: ['Cenário vivo', arte('m_brilho')], colecao: ['Coleção', './surpresas/album.webp'], oracao: ['Oração', arte('orar')], versos: ['Versículo', './fe/biblia.webp'], colheita: ['Colheita', './fe/arvore.webp'], festa: ['Presente', './fotos/r_festa_natal.webp'], bau: ['Baú do dia', './fotos/d_bau2.webp'], presente: ['Presente do dia', './fotos/d_presente.webp'], roda: ['Roda do dia', './fotos/d_presente.webp'], bau_nivel: ['Baú do nível', './fotos/d_bau2.webp'],
};
const CURTO: Record<string, string> = { venda: 'Venda', escola: 'Escola', mamou: 'Mamadeira', limpou: 'Banho', escovou: 'Dentes', pet: 'Filhotinho', dormiu: 'Soninho', maquiou: 'Pintura', atelie: 'Costura', amigo: 'Ajuda', mercado: 'Compras', povo: 'Conversa', visitar: 'Visita', dupla: 'Dupla', jogo: 'Joguinho', brinquedo: 'Brinquedo', parque: 'Parquinho', sorvete: 'Sorvete', orou: 'Oração', historia: 'História', musica: 'Canto', gratidao: 'Gratidão', aula: 'Aula' };
const ABA: Record<Grupo, string> = { cuidar: arte('alegria'), escola: './fotos/d_escola.webp', ajudar: arte('abraco'), brincar: arte('quintal'), fe: arte('orar') };

export interface Banca {
  e: Estado; som: Som; fotos: Record<string, string>; relogio: string;
  fala(id: string): void; aviso(t: string): void; fecha(): void; salva(): void; leva(r: Rumo): void; ganha(moedas: number): void; loja(parte: Parte): void; /** Chama para se arrumar e ir. */ escola(): void;
  /** O presente do dia ou a roda. */ premio(q: 'presente' | 'roda'): void;
}

/** O que dá para querer: carros, brinquedos do shopping, filhotinhos e roupas. `meta` guarda "v:bicicleta", "b:bola", "p:ursinho" ou "r:camiseta_c0". */
interface Sonho { chave: string; nome: string; preco: number; nivel: number; foto: string; onde: Rumo; parte?: Parte }
function sonho(m: Pick<Banca, 'fotos'>, chave: string): Sonho | null {
  const [t, id] = [chave[0], chave.slice(2)];
  if (t === 'v') { const v = VEICULOS.find((x) => x.id === id); return v ? { chave, ...v, foto: m.fotos[`v_${id}`] ?? '', onde: { lugar: 'vila', toca: '#b-garagem', ja: true } } : null; }
  if (t === 'b') { const b = BRINQUEDOS.find((x) => x.id === id); return b ? { chave, nome: b.nome, preco: b.preco, nivel: b.nivel, foto: m.fotos[`br_${id}`] ?? '', onde: { lugar: 'shopping', toca: '[data-loja=brinquedo]', ja: true } } : null; }
  if (t === 'p') { const p = PETS.find((x) => x.tipo === id); return p ? { chave, nome: p.nome, preco: p.preco, nivel: 1, foto: `./bichos/${id}.webp`, onde: { lugar: 'cozinha', filhotes: true } } : null; }
  if (t === 'r') { const r = achaRoupa(id); return r?.preco ? { chave, nome: r.nome, preco: r.preco, nivel: r.nivel, foto: `peca:${id}`, onde: {}, parte: r.parte } : null; }
  return null;
}
const dela = (e: Estado, chave: string) => (chave[0] === 'v' ? e.garagem : chave[0] === 'b' ? e.brinquedos : chave[0] === 'p' ? e.mascote.lista.map((x): string => x.tipo) : e.tem).includes(chave.slice(2));
/** O que ela está juntando moeda para comprar (nada, se já comprou ou se ainda não escolheu). */
export const meta = (m: Pick<Banca, 'e' | 'fotos'>): Sonho | null => (m.e.meta && !dela(m.e, m.e.meta) ? sonho(m, m.e.meta) : null);
function sonhos(m: Banca): Sonho[] {
  const { e } = m, eu = nivel(e.xp), l: string[] = [];
  l.push(...VEICULOS.filter((v) => !e.garagem.includes(v.id)).slice(0, 3).map((v) => `v:${v.id}`));
  l.push(...BRINQUEDOS.filter((b) => !e.brinquedos.includes(b.id) && b.nivel <= eu + 1).slice(0, 3).map((b) => `b:${b.id}`));
  l.push(...PETS.filter((p) => !dela(e, `p:${p.tipo}`)).map((p) => `p:${p.tipo}`));
  // uma roupa de cada parte: a mais bonita que ela já pode vestir e ainda não tem
  for (const p of ['corpo', 'cabeca', 'costas'] as Parte[]) { const r = daParte(p).filter((x) => x.preco > 0 && (x.para === 'todos' || x.para === e.sexo) && x.nivel <= eu && !e.tem.includes(x.id) && !x.festa && x.forma !== 'criada').sort((a, b) => b.preco - a.preco)[0]; if (r) l.push(`r:${r.id}`); }
  return l.map((x) => sonho(m, x)).filter((x): x is Sonho => !!x);
}
const imagem = (f: string) => (f.startsWith('peca:') ? `<img data-peca="${f.slice(5)}" alt="">` : `<img src="${f}" alt="">`);
const veste = (j: HTMLElement) => j.querySelectorAll<HTMLImageElement>('[data-peca]').forEach((i) => fotoRoupa(i, achaRoupa(i.dataset.peca!)!));

export function telaGanhar(m: Banca, aba?: Grupo): void {
  const { e } = m, feitos = gruposFeitos(e);
  const grupo = aba ?? GRUPOS.find((g) => !feitos.includes(g.id))?.id ?? 'cuidar';
  const j = document.querySelector<HTMLElement>('#janela')!;
  const figura = (a: Atividade): string => {
    if (a.id === 'pet') return `<img src="./bichos/${e.mascote.lista[e.mascote.com]?.tipo ?? 'gatinho'}.webp" alt="">`;
    if (/^(123|ABC)$/.test(a.foto)) return `<b class="lousa">${a.foto}</b>`;
    return a.foto === 'hora' ? m.relogio : `<img src="${a.foto[0] === '*' ? m.fotos[a.foto.slice(1)] ?? '' : a.foto}" alt="">`;
  };
  const alvo = meta(m), falta = alvo ? alvo.preco - e.moedas : 0, espera = alvo && nivel(e.xp) < alvo.nivel;
  const cofre = alvo
    ? `<button class="cofre" id="b-meta" aria-label="Trocar o que eu quero comprar">${imagem(alvo.foto)}<span><strong>${alvo.nome}</strong><i><u style="width:${Math.max(4, Math.min(100, (e.moedas / alvo.preco) * 100))}%"></u></i><em>${falta > 0 ? `Faltam ${I.moeda}<b>${falta}</b>` : espera ? `No nível ${alvo.nivel} já pode!` : 'Já dá para comprar!'}</em></span></button>${falta <= 0 && !espera ? '<button class="acao verde" id="b-comprar"><span>Comprar</span></button>' : ''}`
    : `<button class="cofre vazio" id="b-meta"><img src="${m.fotos.d_cofre ?? ''}" alt=""><span><strong>O que você quer comprar?</strong><em>Toque e escolha</em></span></button>`;
  const lista = LISTA[grupo].filter((a) => !a.tem || a.tem(e)).map((a) => { const ja = a.rende ? !a.rende(e) : fez(e, a.id), q = a.rende ? (ja ? 0 : VALE[a.id][1]) : a.uma && ja ? 0 : quanto(e, a.id); return { a, ja, q, falta: trancado(e, a.predio ?? a.lugar ?? '') }; });
  lista.sort((x, y) => Number(!!x.falta) - Number(!!y.falta) || x.falta - y.falta || Number(x.ja) - Number(y.ja));
  const n = feitos.length, pronto = bauPronto(e), abertos = BAUS.filter((_, i) => e.hoje.feitos.includes(`bau_${i}`)).length, vem = BAUS[pronto >= 0 ? pronto : abertos];
  j.className = 'on';
  j.innerHTML = `<div class="cartao ganhar"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Ganhar moedas</h2>
    <div class="topo">${cofre}</div>${conviteFesta(e)}${conviteRaposa(e)}${convite(e)}${conviteTempo(e) || convitePasseios(e)}
    <div class="abas desenho" role="tablist">${GRUPOS.map((g) => `<button role="tab" data-aba="${g.id}" aria-label="${g.nome}" aria-selected="${g.id === grupo}"${feitos.includes(g.id) ? ' class="feita"' : ''}><img src="${ABA[g.id]}" alt=""><small>${g.nome}</small></button>`).join('')}</div>
    <div class="fazer">${lista.map(({ a, ja, q, falta: n }) => n ? `<button data-faz="${a.id}" class="preso">${figura(a)}<strong>${a.nome}</strong><b class="nv">${I.cadeado}Nível ${n}</b></button>` : `<button data-faz="${a.id}" class="${ja ? 'ja' : ''}">${figura(a)}<strong>${a.nome}</strong>${ja ? `<b class="feito" aria-label="Feito">${I.certo}</b>` : ''}${q ? `<em>${I.moeda}${q}</em>` : ''}<span class="vai">Ir</span></button>`).join('')}</div>
    ${atalhos(e, m.fotos, passe.dono())}
    ${vem ? `<div class="bau${pronto >= 0 ? ' pronto' : ''}"><img src="${m.fotos.d_bau ?? ''}" alt=""><span><strong>Baú do dia</strong><i>${Array.from({ length: vem[0] }, (_, i) => `<u class="${i < n ? 'tem' : ''}"></u>`).join('')}</i></span>${pronto >= 0 ? '<button class="acao verde" id="b-bau"><span>Abrir</span></button>' : `<em>${I.moeda}${vem[1]}</em>`}</div>` : `<div class="bau"><img src="${m.fotos.d_bau2 ?? ''}" alt=""><span><strong>Você fez de tudo hoje!</strong></span></div>`}</div>`;
  veste(j);
  const clica = (q: string, f: (b: HTMLElement) => void) => j.querySelectorAll<HTMLElement>(q).forEach((b) => { b.onclick = () => { m.som.toque(); f(b); }; });
  clica('.fechar', m.fecha);
  clica('[data-aba]', (b) => { const g = b.dataset.aba as Grupo; telaGanhar(m, g); m.fala(`g_${g}`); });
  clica('[data-faz]', (b) => { const a = LISTA[grupo].find((x) => x.id === b.dataset.faz)!; m.fecha(); if (a.id === 'escola') { if (!e.rel.foi) m.escola(); else m.leva({ lugar: 'escola' }); } else m.leva(a); });
  clica('[data-premio]', (b) => m.premio(b.dataset.premio as 'presente' | 'roda'));
  clica('#b-meta', () => escolhe(m, grupo));
  clica('#b-comprar', () => { m.fecha(); if (alvo!.parte) m.loja(alvo!.parte); else m.leva(alvo!.onde); });
  clica('#b-bau', () => {
    const q = abreBau(e);
    if (!q) return;
    m.som.festa();
    const i = j.querySelector<HTMLImageElement>('.bau img')!;
    i.src = m.fotos.d_bau2 ?? '';
    j.querySelector('#b-bau')!.remove();
    void i.animate([{ transform: 'none' }, { transform: 'translateY(-12px) scale(1.24) rotate(-4deg)', offset: 0.35 }, { transform: 'translateY(0) scale(1.08) rotate(2deg)', offset: 0.7 }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' });
    m.ganha(q);
    setTimeout(() => { if (j.querySelector('.ganhar')) telaGanhar(m, grupo); }, 1500);
  });
}

/** A vitrine do cofrinho: escolher o que juntar. */
function escolhe(m: Banca, volta: Grupo): void {
  const { e } = m, j = document.querySelector<HTMLElement>('#janela')!;
  j.innerHTML = `<div class="cartao ganhar"><button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>Quero comprar</h2><div class="grade sonhos">${sonhos(m).map((s) => `<button data-sonho="${s.chave}" class="${s.chave === e.meta ? 'usa' : ''}">${imagem(s.foto)}<strong>${s.nome}</strong><span>${I.moeda}${s.preco}</span></button>`).join('')}</div></div>`;
  veste(j);
  j.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.som.toque(); telaGanhar(m, volta); };
  j.querySelectorAll<HTMLElement>('[data-sonho]').forEach((b) => { b.onclick = () => { e.meta = b.dataset.sonho!; m.som.brilho(); m.salva(); telaGanhar(m, volta); m.fala('g_meta'); }; });
}

let some = 0;
/** O selinho embaixo do contador: de onde veio a moeda. */
export function porque(motivo: string, moedas: number): void {
  const f = familia(motivo), a = Object.values(LISTA).flat().find((x) => x.id === motivo || x.id === f);
  const [nome, img] = OUTROS[f] ?? [CURTO[f] ?? a?.nome ?? '', a?.foto ?? ''];
  const caixa = document.querySelector<HTMLElement>('.moedas');
  if (!nome || !caixa?.offsetParent) return;
  document.querySelector('#porque')?.remove();
  const s = document.createElement('div');
  s.id = 'porque';
  s.innerHTML = `${/^[.]/.test(img) ? `<img src="${img}" alt="">` : img[0] === '*' ? `<img src="./fotos/${img.slice(1)}.webp" alt="">` : ''}<span>${nome}</span><b>+${moedas}</b>`;
  const r = caixa.getBoundingClientRect();
  s.style.cssText = `top:${r.bottom + 7}px;right:${Math.max(8, innerWidth - r.right - 60)}px`;
  document.body.append(s);
  clearTimeout(some);
  some = window.setTimeout(() => { s.classList.add('some'); setTimeout(() => s.remove(), 350); }, 2600);
}
