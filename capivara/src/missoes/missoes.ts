/**
 * As missões grandes: uma por nível. Um amigo pede ajuda, o mapa mostra as etapas (cada uma é um joguinho que faz parte da
 * história), pode tentar quantas vezes quiser, e no fim vem o prêmio, que é pago uma vez só.
 */
import type { Capivara } from '../capivara';
import { proximoVerso, type Estado } from '../dados';
import { I } from '../icones';
import type { Fora, Jogo, Nivel, Palco as Partida } from '../jogos/nucleo';
import { doDia, viu } from '../jornada';
import type { Palco, Voz } from '../palco';
import type { Som } from '../som';
import { ceuPintado } from '../sonhos/base';
import { SONHOS } from '../sonhos/lista';
import { agradece, pedido } from './cena';
import { PAGO, abertas, daVez, dureza, especial, experiencia, feitas, milhar, paga, precisa, pronta, rosto, total, vale } from './dados';
import { GRANDES, type Etapa, type Grande } from './lista';
import './missoes.css';

export interface MesaGrandes {
  e: Estado; som: Som; capi: Capivara; fotos: Record<string, string>; arte(n: string): string; fala(id: string): Promise<number>; premio(xp: number, moedas: number, motivo: string): void; salva(): void;
  jogos: { acha(id: string): Jogo | undefined; fora(x: Jogo, n: Nivel, fase: number, f: Fora): Partida; desmonta(): void };
  palquinho(bichos: Voz[], conta: (p: Palco) => Promise<void>, fim: () => void): void; sai(): void;
  /** Volta para o lugar onde ela estava. */ vai(): void; cortina(f: () => unknown): void; fechaJanela(): void; coracoes(n: number): void;
  /** Está em casa, sem nada acontecendo? */ livre(): boolean; /** Vai para casa (se já não estiver) e então começa. */ emCasa(f: () => void): void; /** Aparece sozinha (nos testes, só quando pedem). */ solto: boolean;
}
const sonho = (id: string) => SONHOS.find((x) => `so_${x.id}` === id);
const capa = ([id]: Etapa): string => (sonho(id) ? `./sonhos/${id.slice(3)}.webp` : `./jogos/${id}.webp`);
/** Onde fica cada etapa no mapa, em % da largura e da altura: sobe em zigue-zague até o prêmio. */
function lugares(n: number): [number, number][] { return Array.from({ length: n }, (_, i) => [n < 3 ? [26, 74][i % 2] : [17, 83][i % 2], 86 - i * (n < 3 ? 27 : 66 / (n - 0.2))]); }

export function missoesGrandes(m: MesaGrandes) {
  const { e, som } = m;
  const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
  $('#lado').insertAdjacentHTML('beforeend', '<button class="redondo" id="b-grande" hidden aria-label="Missão do nível"><img alt=""><i>!</i></button>');
  const botao = $('#b-grande');
  botao.onclick = () => { if (!m.livre()) return; som.toque(); botao.classList.remove('nova'); abre(); };
  // o convite aparece em várias telas; todas levam para o mapa
  $('#janela').addEventListener('click', (ev) => { const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-grande]'); if (!b) return; som.toque(); m.fechaJanela(); abre(GRANDES[Number(b.dataset.grande) - 1]); });
  /** Em qual etapa ela está jogando. */
  let agora: { g: Grande; i: number } | null = null, rodando: Partida | null = null, espera = 6, mostrada = -1;

  function marca(): void {
    const g = daVez(e), n = g?.nivel ?? 0, chave = n * 10 + (g && pronta(e, g) ? 1 : 0);
    if (chave === mostrada) return;
    mostrada = chave; botao.hidden = !g; if (!g) return;
    botao.querySelector('img')!.src = rosto(g.quem);
    botao.classList.toggle('pronta', pronta(e, g));
    botao.querySelector('i')!.innerHTML = pronta(e, g) ? I.moeda : '!';
  }

  /* ---------- o mapa ---------- */
  function abre(g: Grande | null = daVez(e) ?? abertas(e).pop() ?? null, nova = -1): void {
    if (!g) return;
    const j = $('#janela'), l = abertas(e), k = l.indexOf(g), f = paga(e, g) ? total(g) : feitas(e, g), fim = paga(e, g), pega = pronta(e, g), pts = lugares(total(g)), topo: [number, number] = [50, 9];
    const linha = (q: [number, number][]) => q.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [ax, ay] = q[i - 1], c = (ay + y) / 2; return `C${ax} ${c} ${x} ${c} ${x} ${y}`; }).join('');
    viu(e, `gr_${g.nivel}`);
    j.className = 'on gr';
    j.innerHTML = `<div class="cartao gr-mapa${especial(g.nivel) ? ' especial' : ''}"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>
      <div class="gr-topo"><img src="${rosto(g.quem)}" alt=""><span><small>Missão do nível ${g.nivel}</small><h2>${g.nome}</h2></span></div>
      <div class="gr-papel ${g.onde} n${total(g)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${linha([...pts, topo])}"/>${f ? `<path class="foi" d="${linha([...pts, topo].slice(0, f + 1))}"/>` : ''}</svg>
        ${g.etapas.map((x, i) => { const s = i < f ? 'feita' : i === f ? 'vez' : 'fechada'; return `<button data-etapa="${i}" class="${s}${i === nova ? ' nova' : ''}${pts[i][0] > 50 ? ' dir' : ''}" style="left:${pts[i][0]}%;top:${pts[i][1]}%" aria-label="${x[1]}"${s === 'fechada' ? ' aria-disabled="true"' : ''}><img src="${capa(x)}" alt=""><b>${s === 'feita' ? '✓' : i + 1}</b><em>${x[1]}</em></button>`; }).join('')}
        <div class="gr-coisa${fim ? ' foi' : pega ? ' pega' : ''}" style="left:${topo[0]}%;top:${topo[1]}%"><img src="${m.fotos[`gr_${g.coisa}`] ?? ''}" alt=""><strong>${fim ? '✓' : `${I.moeda}${milhar(vale(g.nivel))}`}</strong></div></div>
      <div class="gr-pe"><button class="gr-seta" data-vai="-1" aria-label="Missão anterior"${k > 0 ? '' : ' disabled'}></button><button class="acao verde" id="b-etapa"><span>${fim ? 'De novo' : pega ? 'Pegar prêmio' : f ? 'Continuar' : 'Começar'}</span></button><button class="gr-seta" data-vai="1" aria-label="Próxima missão"${k < l.length - 1 ? '' : ' disabled'}></button></div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); marca(); };
    j.querySelectorAll<HTMLButtonElement>('[data-vai]').forEach((b) => { b.onclick = () => { som.toque(); abre(l[k + Number(b.dataset.vai)]); }; });
    $('#b-etapa').onclick = () => { som.toque(); if (fim) joga(g, Math.floor(Math.random() * total(g))); else if (pega) termina(g); else if (f) joga(g, f); else comeca(g); };
    j.querySelectorAll<HTMLElement>('[data-etapa]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.etapa); if (i > f) { som.nao(); return; } som.toque(); if (i === f && !f) comeca(g); else joga(g, i); }; });
  }

  /* ---------- a história e as etapas ---------- */
  function comeca(g: Grande): void {
    if (!(g.nivel in e.grandes)) { e.grandes[g.nivel] = 0; m.salva(); }
    m.emCasa(() => m.palquinho(['capi', g.quem], (p) => pedido(p, g), () => m.cortina(() => { m.sai(); monta(g, 0); })));
  }
  const joga = (g: Grande, i: number): void => { const vai = () => m.cortina(() => { m.fechaJanela(); monta(g, i); }); if (agora) vai(); else m.emCasa(vai); };
  function monta(g: Grande, i: number): Partida {
    const [id, nome] = g.etapas[i], s = sonho(id), [n, fase] = dureza(e, g, i);
    const x: Jogo = s ? { id, nome, abre: 1, foco: 50, icone: 'm_estrela', cria: s.cria } : { ...m.jogos.acha(id)!, nome };
    agora = { g, i };
    return rodando = m.jogos.fora(x, n, fase, {
      ...(s ? { ceu: ceuPintado(s.ceu, s.estrelas, s.parte), nevoa: s.nevoa } : {}), musica: s?.musica ?? 'jogo', primeira: s ? !e.sonhos[s.id] : !e.jogos[id]?.viu, foto: m.fotos[`gr_${g.coisa}`] ?? m.arte('m_estrela'),
      fim: (q) => acabou(g, i, q), sai: () => m.cortina(() => { volta(); abre(g); }),
    });
  }
  function volta(): void { agora = null; m.jogos.desmonta(); m.fechaJanela(); m.vai(); }
  function acabou(g: Grande, i: number, estrelas: number): void {
    const meta = precisa(e, g), passou = estrelas >= meta, nova = passou && !paga(e, g) && i === feitas(e, g), fim = nova && i + 1 >= total(g);
    if (nova) { e.grandes[g.nivel] = i + 1; viu(e, `etapa_${g.nivel}_${i}`); }
    m.salva(); marca();
    const j = $('#janela'), falta = total(g) - i - 1;
    j.className = 'on brincar gr';
    j.innerHTML = `<div class="cartao fim gr-fim"><h2>${passou ? (fim ? 'Última etapa feita!' : 'Etapa feita!') : 'Quase!'}</h2><div class="ganhou">${[0, 1, 2].map((k) => `<img src="${m.arte('m_estrela')}" class="${k < estrelas ? '' : 'falta'}" alt="">`).join('')}</div>
      <div class="gr-passos">${g.etapas.map((_, k) => `<i class="${paga(e, g) || k < feitas(e, g) ? 'feito' : ''}${nova && k === i ? ' novo' : ''}"></i>`).join('')}<img src="${m.fotos[`gr_${g.coisa}`] ?? ''}" alt=""></div>
      <p>${passou ? (fim ? 'Vamos buscar o prêmio!' : nova ? (falta > 1 ? `Faltam ${falta} etapas.` : 'Falta uma etapa.') : 'Você joga cada vez melhor!') : `Para passar, junte ${meta} estrelas.`}</p>
      <button class="acao verde" id="b-segue"><span>${passou ? 'Continuar' : 'Tentar de novo'}</span></button>${passou ? '' : '<button class="texto" id="b-depois">Agora não</button>'}</div>`;
    for (let k = 0; k < estrelas; k++) setTimeout(() => { if (agora) som.sino([659, 784, 1047][k]); }, 380 + k * 330);
    if (passou) som.fimDeJogo(true);
    void m.fala(passou ? 'mi_ok' : 'mi_quase');
    const sai = () => { som.toque(); m.cortina(() => { volta(); abre(g, nova ? i : -1); }); };
    $('#b-segue').onclick = () => { if (!passou) { som.toque(); joga(g, i); } else if (fim) { som.toque(); m.cortina(() => { volta(); termina(g); }); } else sai(); };
    const d = document.querySelector<HTMLElement>('#b-depois'); if (d) d.onclick = sai;
  }

  /* ---------- o prêmio ---------- */
  function termina(g: Grande): void { m.emCasa(() => m.palquinho(['capi', g.quem], (p) => agradece(p, g), () => entrega(g))); }
  function entrega(g: Grande): void {
    if (paga(e, g)) { m.cortina(() => m.sai()); return; }
    const moedas = vale(g.nivel), [t, ref] = proximoVerso(e), j = $('#janela');
    e.grandes[g.nivel] = PAGO; viu(e, `grande_${g.nivel}`); m.premio(experiencia(g.nivel), moedas, `grande_${g.nivel}`); m.salva(); // já é dela, mesmo que feche o jogo neste cartão
    som.festa(); void m.fala('mi_fim');
    j.className = 'on gr';
    j.innerHTML = `<div class="cartao fim gr-fim gr-premio"><h2>Missão cumprida!</h2><div class="gr-dupla"><img src="${rosto(g.quem)}" alt=""><img src="${m.fotos[`gr_${g.coisa}`] ?? ''}" alt=""></div><strong class="gr-moedas">${I.moeda}${milhar(moedas)}</strong>
      <blockquote>${t}</blockquote><cite>${ref}</cite><button class="acao verde" id="b-oba"><span>Oba!</span></button></div>`;
    $('#b-oba').onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); marca(); setTimeout(() => m.coracoes(8), 500); }); };
  }

  return {
    abre: (n?: number) => abre(n ? GRANDES[n - 1] : undefined), marca,
    get partida() { return rodando; },
    get agora() { return agora && { nivel: agora.g.nivel, etapa: agora.i, jogo: agora.g.etapas[agora.i][0] }; },
    /** Em casa e sem nada acontecendo: ela conta que tem missão nova, uma vez para cada missão. */
    passo(dt: number): void {
      if ((espera -= dt) > 0) return;
      espera = 1; marca();
      const g = daVez(e);
      if (!g || !m.solto || !m.livre() || som.conversando() || g.nivel in e.grandes || doDia(e).viu?.includes(`gr_${g.nivel}`)) return;
      viu(e, `gr_${g.nivel}`); espera = 8; botao.classList.remove('chama'); void botao.offsetWidth; botao.classList.add('chama'); void m.fala('mi_nova'); botao.classList.add('nova'); setTimeout(() => botao.classList.remove('nova'), 25000);
    },
    /** Só para testes e fotos. */
    lista: () => GRANDES, desde: (id: string) => sonho(id)?.abre ?? m.jogos.acha(id)?.abre, comeca: (n: number) => comeca(GRANDES[n - 1]), termina: (n: number) => termina(GRANDES[n - 1]), direto: (n: number, i: number) => { if (agora) volta(); return monta(GRANDES[n - 1], i); }, volta, vale, dureza: (n: number, i: number) => dureza(e, GRANDES[n - 1], i),
  };
}
