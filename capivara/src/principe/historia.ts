/** O Príncipe: a chegada dele em casa e as missões, todas no exterior. A primeira é em Glasgow, atrás da coroa que o vento levou. */
import type { Banca } from '../barraca/barraca';
import type { Estado } from '../dados';
import { quanto, paga } from '../dinheiro';
import type { Jogo, Fora, Mesa as MesaJogo, Nivel, Palco as PalcoJogo } from '../jogos/nucleo';
import { nivel as nivelDe } from '../dados';
import { I } from '../icones';
import { contrata, dispensa, type Palco } from '../palco';
import { saco } from '../variar';
import { buscaPrincipe, comoBicho, poeCoroa, type LuluAtor } from './ator';
import { LE, chegaNaNave, visitaDoLeleco } from './chegada';
import { buscaGente, comoBicho as comoGente, type Nome } from '../gente/ator';
import { CAPITULOS, JOIAS, PROXIMA, type Capitulo } from './capitulos/lista';
import { ROTEIROS } from './capitulos/roteiros';
import { moda } from './chapeu';
import { acendeJoias } from './coroa';
import { ficha, type Missao, type PedidoId } from './dados';
import { prepara } from './jogos/base';
import { Glasgow } from './glasgow';
import { PR, ladra, late } from './late';
import { buscaLeleco } from './leleco';
import type { Lulu } from './lulu';
import { livro } from './pedidos/livro';
import { voo } from './voo';
import './principe.css';

/** Ele chega quando a criança alcança este nível. */
const NIVEL = 3;
/** O prêmio de recuperar a coroa, uma vez só. */
export const PREMIO = 500;
type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & {
  /** Ela está em casa, sem nada acontecendo. */ calma(): boolean; solto: boolean; emCasa(f: () => void): void; /** Refaz a turminha que anda com ela. */ refaz(): void; /** Balão na tela de casa com o latido, sem voz de gente. */ late(t: string, seg: number): void;
  jogos: { fora(x: Jogo, n: Nivel, fase: number, f: Fora): PalcoJogo; desmonta(): void };
  /** O que os joguinhos emprestam, para buscar as peças antes. */ mesaJogo(): MesaJogo;
};
const MOEDA = '<img src="./arte/moeda.webp" alt="">';

export function principeDaCasa(m: Mesa) {
  const { e, som } = m, j = document.querySelector<HTMLElement>('#janela')!;
  let calma = 0, agora = '', partida: Glasgow | null = null, disse = -99;
  const erro = () => { agora = ''; m.aviso('A internet falhou. Tente de novo!'); };
  const pelo = () => m.pelo();

  /* ---------- a chegada ---------- */
  function chega(): void {
    if (agora) return; agora = 'chega';
    m.emCasa(() => { void (async () => {
      const [a, l] = await Promise.all([buscaPrincipe(pelo(), false), buscaLeleco()]); contrata(PR, comoBicho(a)); contrata(LE, l); let ok = false;
      m.palquinho(['capi', PR, LE], async (p) => { try { await chegaNaNave(p, a); await chegada(p, a); ok = true; } finally { dispensa(PR); dispensa(LE); if (!ok) { agora = ''; calma = -45; } } }, () => { if (ok) morar(); });
    })().catch(erro); });
  }
  async function chegada(p: Palco, a: LuluAtor): Promise<void> {
    // o balão dos dois sai sempre acima da cabeça dela: não tampa o rosto de ninguém
    p.teto = () => p.naTela(p.cabeca(p.a('capi'))).y - 14;
    const pr = p.a(PR); await p.espera(0.3); p.alegres('capi'); await p.diz('capi', 'pr_oi'); await ladra(p, 'feliz');
    // ele só late: quem entende e conta para a criança é a capibara
    pr.c.careta = 'triste' as never; await ladra(p, 'triste'); await p.diz('capi', 'pr_perdeu');
    await ladra(p, 'triste'); await p.diz('capi', 'pr_vento');
    p.faz('abraca', 'capi'); await p.diz('capi', 'pr_vamos');
    pr.c.careta = ''; a.lulu.jeito = 'pe'; a.lulu.faz('gira'); await ladra(p, 'feliz', true, true);
    await ladra(p, 'curto'); await p.diz('capi', 'pr_morar'); p.faz('comemora', 'capi');
    await p.diz('capi', 'pr_casa'); p.coracoes(p.a('capi'), 6); p.coracoes(pr, 6); a.lulu.faz('pula'); som.festa(); await p.espera(1.6);
  }
  /** Quem já tem o Príncipe também conhece a nave: o Leleco vem uma vez só. */
  function visita(): void {
    if (agora) return; agora = 'visita';
    m.emCasa(() => { void (async () => {
      const [a, l] = await Promise.all([buscaPrincipe(pelo(), e.principe.coroa), buscaLeleco()]); contrata(PR, comoBicho(a)); contrata(LE, l); let ok = false;
      m.palquinho(['capi', PR, LE], async (p) => { try { await visitaDoLeleco(p, a, () => { if (!e.principe.nave) { e.principe.nave = true; m.alegra(10); m.salva(); } }); ok = true; } finally { dispensa(PR); dispensa(LE); agora = ''; calma = -45; } }, () => { if (ok) m.cortina(() => m.sai()); });
    })().catch(erro); });
  }
  function morar(): void {
    const s = e.principe; s.nave = true; if (!s.veio || !e.mascote.lista.some((x) => x.tipo === 'principe')) { s.veio = true; e.mascote.lista.push(ficha()); if (e.mascote.com < 0) e.mascote.com = 0; m.premio(20, 0, 'principe'); m.alegra(20); m.salva(); m.pinta(); }
    m.refaz(); som.brilho(); j.className = 'on';
    j.innerHTML = `<div class="cartao pr-cartao"><h2>O Príncipe chegou!</h2><img class="pr-foto" src="./bichos/principe.webp" alt=""><strong>Agora ele mora com você e vai junto em todo lugar.</strong><button class="acao verde" id="pr-vai"><span>Buscar a coroa</span></button><button class="texto" id="pr-fica">Depois</button></div>`;
    document.querySelector<HTMLElement>('#pr-vai')!.onclick = () => { som.toque(); m.fechaJanela(); agora = ''; m.cortina(() => { m.sai(); setTimeout(() => glasgow(), 900); }); };
    document.querySelector<HTMLElement>('#pr-fica')!.onclick = () => { som.toque(); m.fechaJanela(); agora = ''; m.cortina(() => m.sai()); };
  }

  /* ---------- as missões ---------- */
  const feita = (c: Capitulo) => (c.id === 'glasgow' ? e.principe.coroa : e.principe.feitas.includes(c.id));
  /** Falta o capítulo de antes (`anterior`), falta nível (o número) ou já pode (vazio). */
  const tranca = (c: Capitulo): string => { const k = CAPITULOS.indexOf(c); return feita(c) ? '' : k && !feita(CAPITULOS[k - 1]) ? 'anterior' : nivelDe(e.xp) < c.nivel ? String(c.nivel) : ''; };
  function painel(): void {
    j.className = 'on';
    j.innerHTML = `<div class="cartao pr-cartao pr-lista"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Missões do Príncipe</h2>${e.principe.coroa ? pedidos.botao() : ''}
      <div class="pr-joias" aria-label="Joias da coroa">${JOIAS.map((q, k) => `<i style="--c:${q.cor}" class="${CAPITULOS.some((c) => c.joia === k && feita(c)) ? 'acesa' : ''}"></i>`).join('')}</div>
      ${CAPITULOS.map((c, k) => { const t = tranca(c), f = feita(c); return `<button class="pr-missao${f ? ' feita' : t ? ' presa' : ''}" data-missao="${c.id}"${t ? ' aria-disabled="true"' : ''}><img src="./principe/${c.id}.webp" alt=""><span><small>${k + 1}. ${c.onde}</small><strong>${f ? pedidos.linha(c) || c.denovo : c.nome}</strong></span><em>${f ? '✓' : t === 'anterior' ? I.cadeado : t ? `<b class="pr-nivel">Nível ${t}</b>` : `${MOEDA}${c.premio}`}</em></button>`; }).join('')}<p class="pr-proxima">${PROXIMA}</p></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    const pass = j.querySelector<HTMLElement>('#pd-passaporte'); if (pass) pass.onclick = () => { som.toque(); pedidos.passaporte(); };
    j.querySelectorAll<HTMLElement>('[data-missao]').forEach((b) => { b.onclick = () => { som.toque(); const c = CAPITULOS.find((x) => x.id === b.dataset.missao)!, t = tranca(c); if (t) { m.aviso(t === 'anterior' ? 'Primeiro termine a missão de cima!' : `Abre no nível ${t}!`); return; } if (feita(c) && c.id !== 'conserto') { pedidos.lugar(c.id); return; } m.fechaJanela(); historia(c); }; });
  }
  const historia = (c: Capitulo): void => { if (c.id === 'glasgow') glasgow(); else missao(c); };
  /* ---------- os pedidos curtos de cada lugar ---------- */
  const pedidos = livro({ ...m, feita, dureza: () => dureza(), marca: (q) => { agora = q; }, ocupado: () => !!agora || !e.principe.veio, volta: () => volta(), painel: () => painel(), historia, erro });
  /* ---------- os capítulos depois da coroa ---------- */
  /** A cena de antes, o jogo, o prêmio e a cena de depois. */
  function missao(c: Capitulo): void {
    const r = ROTEIROS[c.id]; if (agora || !r || !e.principe.veio) return; agora = c.id;
    // quem já viu a história vai direto jogar de novo
    cena(feita(c) ? undefined : r.antes, r.elenco, !feita(c), () => jogaCap(c));
  }
  /** Monta o palquinho com ela e o Príncipe; quem mais entra, a própria cena chama. */
  function cena(f: ((x: { p: Palco; dog: LuluAtor; primeira: boolean }) => Promise<void>) | undefined, elenco: Nome[] = [], primeira: boolean, segue: () => void): void {
    moda.historia = true; if (!f) { m.cortina(segue); return; }
    m.emCasa(() => { void (async () => {
      if (elenco.includes('crisinhe')) void som.aquece('estalo'); // o estalo tem hora certa: não dá para esperar a internet
      const [a, ...l] = await Promise.all([buscaPrincipe(pelo(), e.principe.coroa), ...elenco.map((n) => buscaGente(n))]); contrata(PR, comoBicho(a)); a.lulu.jeito = 'pe'; let ok = false;
      l.forEach((q, i) => { for (const o of ['armadura', 'escudo', 'luva'] as const) q.poe(o, false); q.voando = false; contrata(elenco[i], comoGente(q)); });
      m.palquinho(['capi', PR], async (p) => { try { await f({ p, dog: a, primeira }); ok = true; } finally { dispensa(PR); for (const n of elenco) dispensa(n); if (!ok) agora = ''; } }, () => { if (ok) m.cortina(() => { m.sai(); segue(); }); });
    })().catch(erro); });
  }
  function jogaCap(c: Capitulo, n: Nivel = dureza()): void {
    const r = ROTEIROS[c.id]!; agora = c.id; moda.historia = true;
    const x: Jogo = { id: `cap_${c.id}`, nome: c.nome, abre: 1, foco: 50, icone: `./principe/${c.id}.webp`, cria: r.cria };
    som.cala(); void prepara(m.mesaJogo()).then(() => r.prepara?.(m.mesaJogo())).then(() => m.jogos.fora(x, n, 0, { ceu: r.ceu?.(), nevoa: r.nevoa, musica: r.musica, primeira: !feita(c), foto: `./principe/${c.id}.webp`, fim: (q) => venceu(c, q), sai: () => m.cortina(() => { volta(); painel(); }) })).catch(erro);
  }
  function venceu(c: Capitulo, estrelas: number): void {
    const s = e.principe, nova = !feita(c), r = ROTEIROS[c.id]!; let q = 0;
    if (nova) { s.feitas.push(c.id); q = c.premio; } else q = quanto(e, `jogo_${c.id}`, 12) ? paga(e, `jogo_${c.id}`, 12) : 0;
    m.premio(nova ? 60 : 6, q, 'principe'); m.alegra(nova ? 30 : 10); if (nova) m.umaVez(`principe_${c.id}`); m.salva(); m.pinta(); som.fimDeJogo(true); som.brilho();
    const jo = nova && c.joia !== undefined ? JOIAS[c.joia] : null; j.className = 'on brincar';
    j.innerHTML = `<div class="cartao pr-cartao"><h2>${nova ? 'Missão cumprida!' : 'Conseguiu de novo!'}</h2><img class="pr-foto" src="./principe/${c.id}.webp" alt=""><div class="ganhou">${[0, 1, 2].map((k) => `<img src="${m.arte('m_estrela')}" class="${k < estrelas ? '' : 'falta'}" alt="">`).join('')}</div>${jo ? `<strong class="pr-joia" style="--c:${jo.cor}"><i></i>Acendeu a joia: ${jo.nome}!</strong>` : ''}${nova ? `<blockquote>“${c.licao}”</blockquote><cite>${c.ref}</cite>` : ''}${q ? `<div class="pr-ganho">${MOEDA}<b>+${q}</b></div>` : ''}<button class="acao verde" id="pr-ok"><span>Oba!</span></button></div>`;
    document.querySelector<HTMLElement>('#pr-ok')!.onclick = () => { som.toque(); m.cortina(() => { volta(); const fim = () => setTimeout(() => m.coracoes(8), 500); if (nova && r.depois) { agora = c.id; cena(r.depois, r.elenco, true, () => { agora = ''; m.vai(); m.refaz(); fim(); }); } else fim(); }); };
  }
  /** O voo e a corrida. */
  function glasgow(direto = false): void {
    if (agora || !e.principe.veio) return; agora = 'glasgow';
    if (direto) { m.cortina(() => corre(), 0); return; }
    m.emCasa(() => { void (async () => {
      const a = await buscaPrincipe(pelo(), e.principe.coroa); contrata(PR, comoBicho(a)); a.lulu.jeito = 'senta'; let ok = false;
      m.palquinho(['capi', PR], async (p) => { try { await voo(p, som, e.principe.coroa); ok = true; } finally { dispensa(PR); if (!ok) agora = ''; } }, () => { if (ok) m.cortina(() => { m.sai(); corre(); }); });
    })().catch(erro); });
  }
  /** Quem dirige melhor pega uma corrida um pouco mais longa; cada vez que a coroa escapa, o vento cansa. */
  const dureza = (x: Estado = e): Nivel => (nivelDe(x.xp) >= 20 ? 2 : nivelDe(x.xp) >= 8 ? 1 : 0);
  function corre(): void {
    void buscaPrincipe(pelo(), false).then((a) => {
      poeCoroa(a, false); a.lulu.jeito = 'senta';
      const x: Jogo = { id: 'glasgow', nome: 'A coroa do Príncipe', abre: 1, foco: 50, icone: 'v_corrida', cria: (p) => (partida = new Glasgow(p, a, e.principe.tentou)) };
      m.jogos.fora(x, dureza(), 0, { musica: 'jogo', primeira: !e.principe.feitas.length && !e.principe.tentou, foto: './principe/coroa.webp', fim: (q) => acabou(q), sai: () => m.cortina(() => { volta(); painel(); }) });
    }).catch(erro);
  }
  function volta(): void { moda.historia = false; agora = ''; partida = null; m.jogos.desmonta(); m.fechaJanela(); m.vai(); m.refaz(); }
  function acabou(estrelas: number): void {
    const s = e.principe, pegou = !!partida?.pegou, nova = pegou && !s.coroa; let q = 0;
    if (nova) { s.coroa = true; s.tentou = 0; if (!s.feitas.includes('glasgow')) s.feitas.push('glasgow'); q = PREMIO; } else if (pegou) { q = quanto(e, 'jogo_glasgow', 12) ? paga(e, 'jogo_glasgow', 12) : 0; s.tentou = 0; } else s.tentou = Math.min(9, s.tentou + 1);
    if (pegou) { m.premio(nova ? 60 : 6, q, 'principe'); m.alegra(nova ? 30 : 10); if (nova) m.umaVez('principe'); } m.salva(); m.pinta();
    j.className = 'on brincar';
    j.innerHTML = pegou
      ? `<div class="cartao pr-cartao"><h2>${nova ? 'A coroa voltou!' : 'Pegou de novo!'}</h2><img class="pr-foto" src="./principe/rei.webp" alt=""><div class="ganhou">${[0, 1, 2].map((k) => `<img src="${m.arte('m_estrela')}" class="${k < estrelas ? '' : 'falta'}" alt="">`).join('')}</div>${nova ? '<strong>Ser príncipe de verdade é ajudar os outros.</strong><blockquote>“Quem quiser tornar-se grande entre vocês deverá ser o seu servo.”</blockquote><cite>Marcos 10:43</cite>' : ''}${q ? `<div class="pr-ganho">${MOEDA}<b>+${q}</b></div>` : ''}<button class="acao verde" id="pr-ok"><span>Oba!</span></button></div>`
      : `<div class="cartao pr-cartao"><h2>Quase!</h2><img class="pr-foto baixa" src="./principe/coroa.webp" alt=""><strong>O vento levou a coroa mais para longe. Agora ele já está mais fraco!</strong><button class="acao verde" id="pr-ok"><span>Tentar de novo</span></button><button class="texto" id="pr-nao">Agora não</button></div>`;
    if (pegou) { som.fimDeJogo(true); som.brilho(); }
    document.querySelector<HTMLElement>('#pr-ok')!.onclick = () => { som.toque(); if (pegou) m.cortina(() => { volta(); setTimeout(() => m.coracoes(8), 500); }); else m.cortina(() => { m.fechaJanela(); m.jogos.desmonta(); agora = 'glasgow'; corre(); }); };
    const nao = document.querySelector<HTMLElement>('#pr-nao'); if (nao) nao.onclick = () => { som.toque(); m.cortina(() => volta()); };
  }

  return {
    painel, chega, glasgow, corre: () => { agora = 'glasgow'; corre(); },
    /** Direto no jogo de um capítulo (os testes usam). */
    capitulo(id: Missao, n?: Nivel): void { const c = CAPITULOS.find((x) => x.id === id); if (c) jogaCap(c, n); }, missao(id: Missao): void { const c = CAPITULOS.find((x) => x.id === id); if (c) missao(c); },
    visita, pedido(id: PedidoId, n?: Nivel): void { pedidos.pedido(id, n); }, lugar: pedidos.lugar, passaporte: pedidos.passaporte, /** Larga o joguinho de agora (os testes usam). */ sai: () => volta(),
    /** No dia a dia ele late de um jeito diferente a cada vez, sem interromper ninguém. De vez em quando a capibara conta o que ele quis dizer. */
    late(l: Lulu, triste: boolean): boolean {
      const t = performance.now() / 1000; if (som.conversando() || t - disse < 28) return false; disse = t;
      const conta = !triste && Math.random() < 0.45 ? saco('pr_casa', ['pr_passeia', 'pr_gosta', 'pr_brinca', ...(e.principe.coroa ? ['pr_brilha'] : [])]) : '';
      const { t: diz, seg } = late(som, l, triste ? 'triste' : conta === 'pr_brinca' ? 'brinca' : conta === 'pr_gosta' ? 'duas' : saco('pr_humor', ['feliz', 'curto', 'brinca', 'chama']), 0.8); m.late(diz, seg);
      if (conta) setTimeout(() => { if (!som.conversando() && m.calma()) void m.fala(conta, 'capi'); }, (seg + 0.5) * 1000);
      return true;
    },
    get partida() { return partida; }, get agora() { return agora; },
    passo(dt: number): void {
      const s = e.principe; moda.chapeu = s.chapeu; if (!agora) moda.historia = false; if (s.coroa) { let n = 0; for (const c of CAPITULOS) if (c.joia !== undefined && feita(c)) n++; acendeJoias(n); }
      if (agora || !m.solto || (s.veio ? s.nave : nivelDe(e.xp) < NIVEL)) return;
      // as folgas somam: ela conversa tanto que nove segundos seguidos quase nunca aconteciam
      if (!m.calma()) return;
      if ((calma += dt) > 3) { calma = 0; if (s.veio) visita(); else chega(); }
    },
  };
}
