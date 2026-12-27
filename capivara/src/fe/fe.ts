/**
 * Mais sobre Deus: a prateleira de histórias da igreja, com cena de verdade e pergunta no fim, a gratidão do dia,
 * as orações de cada hora, a árvore do fruto do Espírito e o joguinho dos versículos.
 * Para pôr uma história nova: crie `src/fe/<nome>.ts` com um `Conto` e acrescente em `CONTOS`.
 */
import { HISTORIAS, nivel } from '../dados';
import FALAS from '../falas.json';
import { I } from '../icones';
import { $, Palco, Saiu, bicho, type Mesa } from '../palco';
import './fe.css';
import { arvore, passaFrutos } from './arvore';
import { belem } from './belem';
import { davi } from './davi';
import { VERSOS, janelas } from './janelas';
import { DO_MAR } from './mar';
import { noe } from './noe';
import { paes } from './paes';
import { Teatro, filhote, type Conto } from './teatro';
import { convidados, entrada, saida } from '../cinema/sala';
import { visita, type Caso } from '../hospital/visita';
import { lua as contaLua, voa } from '../viagem/viagem';

export const CONTOS: Conto[] = [noe, paes, davi, belem, ...DO_MAR];
const CEU = 0x9fd9f2;
const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Perguntas das quatro histórias que já existiam (a primeira é a certa). */
const PERGUNTAS: Record<string, [texto: string, opcoes: [string, string][]]> = {
  ovelha: ['Quem o pastor foi procurar?', [['./amigos/ovelha.webp', 'A ovelhinha'], ['./amigos/leao.webp', 'O leão'], ['./amigos/tartaruga.webp', 'A tartaruga']]],
  coelho: ['Quem fez os bichinhos?', [['./arte/i/m_coracao.webp', 'Deus'], ['./amigos/capi.webp', 'A capibara'], ['./amigos/coelho.webp', 'O coelho']]],
  leao: ['Com quem Daniel falava todo dia?', [['./arte/i/orar.webp', 'Com Deus'], ['./amigos/leao.webp', 'Com o leão'], ['./bichos/patinho.webp', 'Com o patinho']]],
  jumento: ['Em que bichinho Jesus foi montado?', [['./amigos/jumento.webp', 'Jumentinho'], ['./amigos/coelho.webp', 'Coelhinho'], ['./amigos/tartaruga.webp', 'Tartaruga']]],
};

export interface MesaFe extends Mesa { ganhou(o: string, xp: number, moedas: number): number; /** A história antiga, em páginas. */ conta(i: number): void }

export function fe(m: MesaFe) {
  const { e, som } = m;
  let palco: Palco | null = null;
  let teatro: Teatro | null = null;
  let abrindo = false;
  const lado = document.createElement('div');
  lado.id = 'fe-lado';
  lado.innerHTML = ([['arvore', './fe/arvore.webp', 'Árvore do fruto'], ['grato', './arte/i/m_brilho.webp', 'Gratidão do dia'], ['oracoes', './arte/i/orar.webp', 'Orações'], ['versos', './fe/biblia.webp', 'Complete o versículo']] as const)
    .map(([id, f, n]) => `<button class="redondo" id="b-${id}" aria-label="${n}"><img src="${f}" alt=""></button>`).join('');
  $('#ui').append(lado);
  const jan = janelas(m);
  const abre: Record<string, () => void> = { arvore: () => cena((t) => arvore(t, m)), grato: jan.gratidao, oracoes: jan.oracoes, versos: () => jan.versos() };
  for (const id in abre) $(`#b-${id}`).onclick = () => { if (!m.livre()) return; som.toque(); abre[id](); };

  /* ---------- o palco ---------- */
  function cena(conta: (t: Teatro) => Promise<void>, antes: () => Promise<unknown> = async () => 0, fim: () => void = sai, faixa: 'quintal' | 'igreja' = 'quintal'): void {
    if (palco || abrindo) return;
    abrindo = true;
    m.cortina(async () => {
      try { await antes(); } catch { abrindo = false; m.aviso('A internet falhou. Tente de novo!'); return; }
      m.fechaJanela();
      document.body.classList.add('ajudando');
      m.esconde(CEU);
      som.toca(faixa);
      const p = (palco = new Palco(m));
      const t = (teatro = new Teatro(p));
      abrindo = false;
      $('#palco .sai').onclick = () => { som.toque(); som.cala(); m.cortina(sai); };
      p.enquadra();
      conta(t).then(fim, (err) => { if (!(err instanceof Saiu)) { console.error(err); sai(); } });
      await Promise.resolve();
      p.passo(0.001);
    }, 150);
  }
  function sai(): void {
    if (!palco) return;
    palco.fecha();
    teatro?.fecha();
    palco = teatro = null;
    document.body.classList.remove('ajudando');
    m.vai();
  }
  function comeca(c: Conto): void {
    som.cuic();
    cena((t) => c.conta(t), () => Promise.all([...c.bichos.map((b) => bicho(m, b)), ...(c.pets ?? []).flatMap((x) => [filhote(x, 0), filhote(x, 1)])]), () => pergunta(c), c.id === 'belem' ? 'igreja' : 'quintal');
  }

  /* ---------- no cinema ---------- */
  /** Joga fora o palco e monta outro no lugar, com a tela preta: do saguão para o filme e do filme para a sala. */
  function troca(soVe: boolean): Teatro {
    palco!.fecha(); teatro!.fecha();
    const p = (palco = new Palco(m));
    p.soVe = soVe;
    teatro = new Teatro(p);
    $('#palco .sai').onclick = () => { som.toque(); som.cala(); m.cortina(sai); };
    p.enquadra();
    return teatro;
  }
  const dorme = (ms: number) => new Promise((r) => setTimeout(r, ms));
  /** Pipoca, a história inteira passando sozinha na tela grande, e palmas. `fim`: ela viu até o fim e já saiu da sala. */
  function cinema(id: string, fim: () => void): void {
    const c = CONTOS.find((x) => x.id === id)!, amigos = convidados(), fala = (x: string) => palco!.diz('capi', x);
    const preto = document.createElement('div');
    preto.className = 'cine-preto cine-corte';
    const escuro = async (sim: boolean) => { if (sim) { document.body.append(preto); await dorme(30); } preto.classList.toggle('on', sim); await dorme(420); if (!sim) preto.remove(); if (!palco) { preto.remove(); throw new Saiu(); } };
    cena(async (t) => {
      try {
        await entrada(t, amigos, fala);
        await escuro(true);
        const f = troca(true);
        som.toca(c.id === 'belem' ? 'igreja' : 'quintal');
        // a plateia de costas, embaixo da tela: elas estão vendo o filme com a criança
        f.p.tela.insertAdjacentHTML('afterbegin', `<div class="cine-quadro">${[amigos[0], 'capi', amigos[1]].map((v) => `<img src="./cinema/${v}.webp" alt="">`).join('')}</div>`);
        const filme = c.conta(f);
        void escuro(false).catch(() => 0);
        await filme;
        await escuro(true);
        const s = troca(false);
        const palmas = saida(s, amigos, fala);
        void escuro(false).catch(() => 0);
        await palmas;
      } finally { preto.remove(); }
    }, () => Promise.all([...amigos.map((v) => bicho(m, v)), ...c.bichos.map((b) => bicho(m, b)), ...(c.pets ?? []).flatMap((x) => [filhote(x, 0), filhote(x, 1)])]), () => {
      if (!e.fe.ouviu.includes(c.id)) e.fe.ouviu.push(c.id);
      m.cortina(() => { sai(); fim(); });
    });
  }
  /** Visita aos amigos no hospital. */
  function hospital(casos: Caso[], fim: () => void): void {
    cena((t) => visita(t, casos, e.idade > 1 ? 4 : e.idade === 1 ? 3 : 2), () => Promise.all(casos.map((c) => bicho(m, c.voz))), () => m.cortina(() => { sai(); fim(); }));
  }

  /** De avião até um dos lugares do passaporte (o jumentinho mora em Jerusalém). */
  function viagem(id: string, fim: () => void): void {
    cena((t) => voa(t, id), async () => { if (id === 'jerusalem') await bicho(m, 'jumento'); }, () => m.cortina(() => { sai(); fim(); }));
  }
  /** De foguete até a Lua. */
  function lua(fim: () => void): void { cena((t) => contaLua(t), undefined, () => m.cortina(() => { sai(); fim(); })); }

  /* ---------- a pergunta: errar não castiga, a opção sai e a capibara ajuda ---------- */
  const opcoes = (l: [string, string][]) => `<div class="fe-opcoes">${mistura(l.map((o, i) => ({ o, i }))).map(({ o, i }) => `<button data-r="${i}"><img src="${o[0].startsWith('.') ? o[0] : m.fotos[o[0]]}" alt=""><span>${o[1]}</span></button>`).join('')}</div>`;
  function responde(j: HTMLElement, certo: () => void): void {
    let feito = false;
    j.querySelectorAll<HTMLElement>('[data-r]').forEach((b) => {
      b.onclick = () => {
        if (feito) return;
        if (b.dataset.r !== '0') {
          b.classList.add('fora');
          som.faz('errado'); m.capi.agir('coca'); void m.fala('quase', 'capi', true);
          if (j.querySelectorAll('.fora').length > 1) j.querySelector('[data-r="0"]')!.classList.add('ajuda');
          return;
        }
        feito = true;
        b.classList.add('boa');
        som.faz('certo'); m.capi.agir('palmas'); void m.fala('certo1', 'capi', true);
        setTimeout(() => { if (b.isConnected) certo(); }, 1100);
      };
    });
  }
  function pergunta(c: Conto): void {
    const q = c.pergunta;
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao fe-pergunta"><img class="fe-quem" src="./amigos/${q.quem === 'ovelha2' ? 'ovelha' : q.quem}.webp" alt=""><p>${(FALAS as Record<string, Record<string, string>>)[q.quem][q.fala]}</p>${opcoes(q.opcoes)}</div>`;
    void m.fala(q.fala, q.quem, true);
    responde(j, () => premio(c));
  }
  function premio(c: Conto): void {
    const nova = !e.fe.ouviu.includes(c.id);
    if (nova) e.fe.ouviu.push(c.id);
    m.salva();
    som.festa();
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao figurou fe-fim"><h2>${nova ? 'História nova!' : 'Que história linda!'}</h2><img class="fe-capa" src="./fe/${c.id}.webp" alt=""><strong>${c.nome}</strong><blockquote>${c.licao[0]}</blockquote><cite>${c.licao[1]}</cite><small>História: ${c.ref}</small><button class="acao verde" id="b-oba"><span>Amém!</span></button></div>`;
    $('#b-oba').onclick = () => { som.faz('amem'); m.fechaJanela(); m.cortina(() => { sai(); setTimeout(() => { m.coracoes(8); m.ganhou(`historia_${c.id}`, 6, 5); }, 500); }); };
  }

  /* ---------- a prateleira ---------- */
  /** `mar`: na praia, só as histórias que acontecem no mar. */
  function prateleira(mar = false): void {
    void m.fala('historia', 'capi');
    const n = nivel(e.xp);
    const l = [...HISTORIAS.map((h) => ({ id: h.quem as string, nome: h.nome as string, foto: `./amigos/${h.quem}.webp`, nivel: 1, velha: true })), ...CONTOS.map((c) => ({ id: c.id, nome: c.nome, foto: `./fe/${c.id}.webp`, nivel: c.nivel, velha: false }))].filter((h) => !mar || DO_MAR.some((c) => c.id === h.id));
    const j = $('#janela');
    j.className = 'on inicio';
    // as abertas primeiro, as que a jornada ainda vai abrir no fim
    const livro = (h: (typeof l)[number], i: number) => { const fechada = h.nivel > n && !e.fe.ouviu.includes(h.id); return `<button data-h="${i}" class="${h.velha ? 'velha' : ''} ${fechada ? 'fechada' : ''} ${e.fe.ouviu.includes(h.id) ? 'lida' : ''}"><img src="${h.foto}" alt=""><strong>${h.nome}</strong>${fechada ? `<span class="nv">${I.cadeado}Nível ${h.nivel}</span>` : ''}</button>`; };
    j.innerHTML = `<div class="cartao fe-estante"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${mar ? 'Histórias do mar' : 'Histórias da Bíblia'}</h2><div class="fe-livros${mar ? ' duas' : ''}">${l.map((h, i) => [h, i] as const).sort((a, b) => Number(a[0].velha) - Number(b[0].velha) || a[0].nivel - b[0].nivel).map(([h, i]) => livro(h, i)).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); som.cala(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-h]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.h), h = l[i];
        if (b.classList.contains('fechada')) { som.nao(); m.aviso(`Esta abre no nível ${h.nivel} da jornada!`); return; }
        som.toque();
        if (h.velha) m.conta(i); else comeca(CONTOS.find((c) => c.id === h.id)!);
      };
    });
  }
  /** Fim de uma história das antigas: a pergunta vem junto do cartão, para quem quiser responder. */
  function depois(quem: string): void {
    if (!e.fe.ouviu.includes(quem)) { e.fe.ouviu.push(quem); m.salva(); }
    const [t, o] = PERGUNTAS[quem];
    const j = $('#janela .cartao');
    if (!j?.querySelector('#b-denovo')) return;
    const d = document.createElement('div');
    d.className = 'fe-junto';
    d.innerHTML = `<b>${t}</b>${opcoes(o)}`;
    j.querySelector('#b-denovo')!.before(d);
    responde(d, () => { d.innerHTML = '<b>Você ouviu direitinho!</b>'; m.coracoes(4); });
  }

  let espera = 0;
  return {
    get ativa() { return !!palco; },
    get palco() { return palco; },
    get teatro() { return teatro; },
    passo(dt: number): void { palco?.passo(dt); },
    /** Com o jogo solto: vê se nasceu fruto novo na árvore. */
    vigia(dt: number): void { if ((espera += dt) < 1.2) return; espera = 0; if (m.livre()) passaFrutos(m); },
    enquadra(): void { palco?.enquadra(); },
    volta(): void { m.cortina(sai); },
    comeca: (id: string) => comeca(CONTOS.find((c) => c.id === id)!),
    cinema, hospital, viagem, lua, prateleira, depois, abre: (id: string) => abre[id](), certas: VERSOS.map((v) => v[3][0]),
  };
}
