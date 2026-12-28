/**
 * Ajudar os bichos: de vez em quando um amigo chega andando com um problema, e a capibara resolve.
 * Para pôr uma história nova: crie `src/historias/<nome>.ts` com uma `Historia` e acrescente na lista `LONGAS`.
 * As brigas curtas ficam em `src/brigas/lista.ts`, uma por linha.
 */
import * as THREE from 'three';
import { brigar } from './brigas/briga'; // junto do programa: um pedaço à parte carregaria o jogo inteiro outra vez
import { BRIGAS, textoDe, type Briga } from './brigas/lista';
import type { Capivara } from './capivara';
import { nivel } from './dados';
import { paga } from './dinheiro';
import { corrida } from './historias/corrida';
import { jumento } from './historias/jumento';
import { leao } from './historias/leao';
import { ovelhas } from './historias/ovelhas';
import { I } from './icones';
import { $, Palco, Saiu, bicho, ondeFala, v3, type Mesa, type Voz } from './palco';

export interface Historia {
  id: string; nome: string;
  /** Quem chega pedindo ajuda. A frase é a fala `pede_<id>` dele. */
  quem: Voz;
  /** Quem mais precisa estar carregado antes de abrir a cortina. */
  bichos: Voz[];
  /** Versículo do fim e a frase dela que explica. */
  licao: [string, string]; fala: string;
  conta(p: Palco): Promise<void>;
  /** Só nas brigas curtas. */
  briga?: Briga;
}
const LONGAS: Historia[] = [ovelhas, corrida, leao, jumento];
const CURTAS = BRIGAS.map((b): Historia => ({
  id: b.id, nome: b.nome, quem: b.a, bichos: ['capi', b.a, b.b], fala: `bg_${b.id}`, briga: b,
  get licao(): [string, string] { return [textoDe(b.verso), b.verso]; },
  conta: (p) => brigar(p, b),
}));
/** Quinze amigos em cada capítulo, com uma história comprida no meio; o primeiro capítulo tem duas. */
export const HISTORIAS_AJUDA: Historia[] = LONGAS.reduce((l, h, i) => { l.splice([0, 6, 21, 36][i], 0, h); return l; }, [...CURTAS]);
/** Os capítulos abrem ao longo dos níveis. O último fica com o que sobrar da lista. */
export const CAPITULOS = [{ nome: 'Primeiros amigos', nivel: 1 }, { nome: 'Amigos do bairro', nivel: 8 }, { nome: 'Amigos da cidade', nivel: 20 }, { nome: 'Amigos para sempre', nivel: 35 }];
export const POR_CAPITULO = 15;
const capituloDe = (h: Historia): number => Math.min(CAPITULOS.length - 1, Math.floor(HISTORIAS_AJUDA.indexOf(h) / POR_CAPITULO));
export const doCapitulo = (c: number): Historia[] => HISTORIAS_AJUDA.filter((h) => capituloDe(h) === c);
/** Moedas de quem ajuda todos os amigos do capítulo. */
const premioCapitulo = (c: number): number => 50 + c * 50;

const CEU = 0x9fd9f2;
/** Segundos de jogo entre uma visita e outra. */
const DESCANSO = 200;

export function ajudas(m: Mesa) {
  const { e, som, cena } = m;
  let palco: Palco | null = null;
  let abrindo = false;
  let visita: { h: Historia; c: Capivara; t: number; vel: number; anda: boolean; fase: 'vem' | 'espera' | 'vai'; para: { x: number; z: number }; antes: { p: THREE.Vector3; e: number; g: THREE.Euler; pai: THREE.Object3D | null } } | null = null;
  let descanso = 24;
  const ui = $('#ui');
  ui.insertAdjacentHTML('beforeend', `<div id="palco"></div><button id="chama" aria-label="Ajudar"><img alt=""><span></span></button><div id="lado"><button class="redondo" id="b-album" aria-label="Amigos ajudados"><img src="${m.arte('dividir')}" alt=""></button></div>`);
  $('#b-album').onclick = () => { som.toque(); album(); };
  const chama = $('#chama');
  chama.onclick = () => { if (visita) comeca(visita.h); };

  /* ---------- a história ---------- */
  const comeca = (h: Historia): void => abre(h.bichos, h.conta, () => fim(h));
  /** Fecha a cortina, traz os bichos, monta o palquinho e conta. */
  function abre(bichos: Voz[], conta: (p: Palco) => Promise<void>, depois: () => void): void {
    if (palco || abrindo) return;
    abrindo = true;
    som.cuic();
    m.cortina(async () => {
      try {
        await Promise.all(bichos.map((b) => bicho(m, b)));
      } catch { abrindo = false; m.aviso('A internet falhou. Tente de novo!'); return; }
      embora(true);
      m.fechaJanela();
      document.body.classList.add('ajudando');
      m.esconde(CEU);
      som.toca('quintal');
      const p = (palco = new Palco(m));
      abrindo = false;
      $('#palco .sai').onclick = () => { som.toque(); som.cala(); m.cortina(sai); };
      p.enquadra();
      conta(p).then(depois, (err) => { if (!(err instanceof Saiu)) { console.error(err); sai(); } });
      await Promise.resolve();
      p.passo(0.001);
    }, 150);
  }
  function sai(): void {
    if (!palco) return;
    palco.fecha();
    palco = null;
    document.body.classList.remove('ajudando');
    descanso = DESCANSO;
    m.vai();
  }
  function fim(h: Historia): void {
    const nova = !e.ajudou.includes(h.id);
    if (nova) e.ajudou.push(h.id);
    const cap = capituloDe(h), completou = nova && quantos(cap) === doCapitulo(cap).length;
    const dia = new Date().toLocaleDateString('pt-BR');
    if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
    const denovo = !nova && !e.hoje.feitos.includes(`ajuda_${h.id}`);
    if (!e.hoje.feitos.includes(`ajuda_${h.id}`)) e.hoje.feitos.push(`ajuda_${h.id}`);
    const moedas = (nova ? paga(e, h.briga ? 'briga' : 'amigonovo') : denovo ? paga(e, `ajuda_${h.id}`) : 0) + (completou ? premioCapitulo(cap) : 0);
    viu(h);
    m.premio(nova ? (h.briga ? 9 : 14) : 3, moedas, 'amigo'); // já é dela, mesmo que feche o jogo neste cartão
    m.salva();
    som.festa();
    void m.fala(h.fala, 'capi', true);
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao figurou"><h2>${nova ? 'Figurinha nova!' : 'Muito bem!'}</h2>${figurinha(h, 'grande')}<strong>${h.nome}</strong><blockquote>${h.licao[0]}</blockquote><cite>${h.licao[1]}</cite>${completou ? `<strong class="cap-fim">${CAPITULOS[cap].nome}: você ajudou os ${doCapitulo(cap).length}!</strong>` : nova ? `<small class="cap-conta">${quantos(cap)} de ${doCapitulo(cap).length} amigos ajudados</small>` : ''}${moedas ? `<div class="saldo">${I.moeda}<b>+${moedas}</b></div>` : ''}<button class="acao verde" id="b-oba"><span>Oba!</span></button></div>`;
    $('#b-oba').onclick = () => {
      som.toque();
      m.fechaJanela();
      m.cortina(() => { sai(); setTimeout(() => { m.alegra(20); m.coracoes(8); m.salva(); }, 500); });
    };
  }

  const abriu = (c: number): boolean => nivel(e.xp) >= CAPITULOS[c].nivel;
  const livres = (): Historia[] => HISTORIAS_AJUDA.filter((h) => abriu(capituloDe(h)) || e.ajudou.includes(h.id));
  const quantos = (c: number): number => doCapitulo(c).filter((h) => e.ajudou.includes(h.id)).length;

  /* ---------- as figurinhas ---------- */
  const figurinha = (h: Historia, classe = '') => `<i class="figurinha ${classe}"><img src="./amigos/h_${h.id}.webp" loading="lazy" decoding="async" alt=""></i>`;
  function album(c = Math.max(0, CAPITULOS.findIndex((_, i) => abriu(i) && quantos(i) < doCapitulo(i).length))): void {
    const j = $('#janela'), l = doCapitulo(c), n = quantos(c), aberto = abriu(c), falta = livres().some((h) => !e.ajudou.includes(h.id));
    j.className = 'on';
    j.innerHTML = `<div class="cartao album"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Amigos ajudados</h2>
      ${m.visitas?.()?.botao() ?? ''}<div class="capitulos" role="tablist">${CAPITULOS.map((x, i) => `<button role="tab" data-c="${i}" aria-selected="${i === c}" class="${abriu(i) ? '' : 'preso'}" aria-label="${x.nome}"><b>${abriu(i) ? i + 1 : I.cadeado}</b><small>${abriu(i) ? `${quantos(i)}/${doCapitulo(i).length}` : `Nível ${x.nivel}`}</small></button>`).join('')}</div>
      <strong class="cap-nome">${CAPITULOS[c].nome}</strong><div class="cap-barra"><i style="width:${Math.round((n / l.length) * 100)}%"></i><span>${n} de ${l.length} amigos</span></div>
      <p>${n >= l.length ? 'Você ajudou todos! Que coração bonito!' : aberto ? `Ajude os ${l.length} e ganhe ${I.moeda}<b>${premioCapitulo(c)}</b>` : `Estes amigos chegam no nível ${CAPITULOS[c].nivel}.`}</p>
      ${aberto ? `<button class="acao verde" id="b-agora"><span>${falta ? 'Ajudar um amigo agora' : 'Ajudar de novo'}</span></button>` : ''}<div class="folha">${[...l].sort((a, b) => +e.ajudou.includes(b.id) - +e.ajudou.includes(a.id)).map((h) => {
      const tem = e.ajudou.includes(h.id), pode = tem || aberto;
      return `<button data-h="${h.id}" class="${tem ? 'tem' : 'falta'}${pode ? '' : ' presa'}"${pode ? '' : ' disabled'}>${figurinha(h)}<strong>${pode ? h.nome : 'Surpresa'}</strong><span>${tem ? 'Ver de novo' : pode ? 'Ajudar' : `Nível ${CAPITULOS[c].nivel}`}</span></button>`;
    }).join('')}</div></div>`;
    m.visitas?.()?.liga(j); const agora = j.querySelector<HTMLElement>('#b-agora');
    if (agora) agora.onclick = () => comeca(proxima(falta && n < l.length ? l : undefined));
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => { b.onclick = () => { som.toque(); album(+b.dataset.c!); }; });
    j.querySelectorAll<HTMLElement>('[data-h]').forEach((b) => { b.onclick = () => comeca(HISTORIAS_AJUDA.find((h) => h.id === b.dataset.h)!); });
  }

  /* ---------- a visita ---------- */
  /** Onde o visitante espera em cada cômodo: para o lado, longe dos braços dela, da beirada da cama e do que estiver no chão. */
  const PARA = { cozinha: { x: 1, z: 0.72 }, quarto: { x: 0.98, z: 1.06 } };
  /** Guarda o que apareceu por último, para não repetir. */
  const viu = (h: Historia): void => { e.vistas = [...e.vistas.filter((x) => x !== h.id), h.id].slice(-40); };
  /** Quem vem agora: primeiro as que faltam, trocando de bichos e de joguinho; uma história comprida a cada três ou quatro. */
  function proxima(de = livres()): Historia {
    const faltam = de.filter((h) => !e.ajudou.includes(h.id));
    const lista = faltam.length ? faltam : livres();
    const achou = (id: string) => lista.find((h) => h.id === id);
    if (!e.vistas.length && !e.ajudou.length) return LONGAS[0];
    if (e.vistas.length <= 1 && achou('choco') && e.vistas[0] !== 'choco') return achou('choco')!;
    const antes = e.vistas.slice(-3).map((id) => HISTORIAS_AJUDA.find((h) => h.id === id)!).filter(Boolean);
    const nota = (h: Historia): number => {
      let n = Math.random();
      const i = e.vistas.lastIndexOf(h.id);
      if (i >= 0) n += 6 + (i / e.vistas.length) * 6; // viu há pouco: só no fim da fila
      antes.forEach((a, k) => { const perto = k - antes.length + 4; n += a.bichos.filter((b) => b !== 'capi' && h.bichos.includes(b)).length * perto; if (a.briga && h.briga && a.briga.jeito === h.briga.jeito) n += 2 * perto; });
      if (!h.briga) n += antes.some((a) => !a.briga) ? 9 : -2;
      return n;
    };
    return lista.map((h) => [nota(h), h] as const).sort((a, b) => a[0] - b[0])[0][1];
  }
  /** Só entra em cômodo onde os amigos não estão, para não ter dois do mesmo. */
  const cabe = () => m.livre() && (m.onde() === 'cozinha' || m.onde() === 'quarto');
  async function chega(h = proxima()): Promise<void> {
    if (visita || abrindo) return;
    const c = await bicho(m, h.quem);
    if (visita || palco || !cabe()) return;
    const r = c.raiz, para = m.onde() === 'quarto' ? PARA.quarto : PARA.cozinha;
    visita = { h, c, t: 0, vel: 0, anda: true, fase: 'vem', para, antes: { p: r.position.clone(), e: r.scale.x, g: r.rotation.clone(), pai: r.parent } };
    viu(h);
    cena.add(r);
    r.visible = true;
    r.position.set(2.7, 0.03, para.z); // em cima do tapete
    r.rotation.set(0, -1.4, 0);
    r.scale.setScalar(0.5);
    c.humor = 'normal';
    c.careta = 'aflito';
    c.ajusta();
    toctoc();
  }
  const toctoc = () => { for (const a of [0, 0.17, 0.5]) som.fx('cesta', 0.7, 0.72, a); };
  /** Tira o visitante. `ja`: sem a caminhada de volta. */
  function embora(ja = false): void {
    chama.className = '';
    if (!visita) return;
    if (!ja) { if (visita.fase !== 'vai') { visita.fase = 'vai'; visita.vel = 0; visita.c.acenar(); } return; }
    const { c, antes } = visita;
    visita = null;
    c.raiz.removeFromParent();
    antes.pai?.add(c.raiz);
    c.raiz.position.copy(antes.p);
    c.raiz.scale.setScalar(antes.e);
    c.raiz.rotation.copy(antes.g);
    c.careta = '';
    c.humor = 'feliz';
  }
  /** Até onde os braços e os pés dela chegam para o lado da visita. */
  let braco = 0, segura = 0;
  const MAO = v3();
  function espaco(z: number, dt: number): number {
    let chega = 0;
    const { capi } = m, conta = (p: THREE.Vector3) => { if (Math.abs(p.z - z) < 0.62) chega = Math.max(chega, p.x + 0.12); };
    conta(capi.pontoMao(1, MAO)); conta(capi.pontoMao(-1, MAO));
    for (const i of [6, 7]) conta(capi.osso(i).localToWorld(MAO.set(0, 0, 0.25)));
    // espera um pouco antes de voltar: ela pode abrir de novo
    if (chega > braco - 0.05) { braco = Math.max(braco, chega); segura = 1.4; } else if ((segura -= dt) <= 0) braco = chega;
    return Math.min(1.9, braco + 0.46);
  }
  function visitando(dt: number): void {
    if (!visita) {
      if (cabe()) descanso -= dt;
      if (descanso <= 0) { descanso = e.ajudou.length < HISTORIAS_AJUDA.length ? DESCANSO : DESCANSO * 2; void chega().catch(() => 0); }
      return;
    }
    const { c, h } = visita;
    const r = c.raiz;
    visita.t += dt;
    // ela abriu os braços ou caiu: a visita dá licença e depois volta
    const x = visita.fase === 'vai' ? 2.9 : Math.max(visita.para.x + 0.12 * Math.max(0, m.capi.peso), espaco(visita.para.z, dt));
    const falta = x - r.position.x, licenca = visita.fase === 'espera';
    // sai com embalo e freia antes de chegar
    visita.vel = Math.min(1.25, visita.vel + 4 * dt, Math.sqrt(0.02 + 4 * Math.abs(falta)));
    // parado, só sai do lugar se faltar espaço de verdade; e vira antes de andar
    const andando = Math.abs(falta) > (licenca && !visita.anda ? (falta > 0 ? 0.1 : 0.25) : 0.02);
    visita.anda = andando;
    if (andando) r.position.x += Math.sign(falta) * Math.min(Math.abs(falta), visita.vel * dt * THREE.MathUtils.clamp(Math.sin(r.rotation.y) * Math.sign(falta) * 1.1, 0, 1)); else visita.vel = 0;
    const giro = andando ? Math.sign(falta) * 1.35 : -0.22;
    r.rotation.y += (giro - r.rotation.y) * (1 - Math.exp(-dt * 8));
    c.olhar.set(andando ? 0 : Math.sin(visita.t * 0.9) * 0.35, 0.1);
    c.atualizar(dt, andando ? Math.min(1, visita.vel / 0.35) : 0);
    if (visita.fase === 'vem' && !andando) {
      visita.fase = 'espera';
      visita.t = 0;
      chama.querySelector('img')!.src = `./amigos/h_${h.id}.webp`;
      chama.querySelector('span')!.textContent = 'Preciso de ajuda!';
      chama.className = 'on';
      c.freia(1);
      som.cuic();
      c.falar(1.6);
      const [quem, chave] = ondeFala(h.quem, h.briga ? 'bg_pede' : `pede_${h.id}`);
      void m.fala(chave, quem, true);
    } else if (visita.fase === 'espera') {
      const q = c.topo.getWorldPosition(v3()).add(v3(0, 0.1, 0)).project(m.cam);
      const [l, a] = [m.medida.l, m.medida.a];
      const w = chama.offsetWidth / 2 + 8;
      const px = ((q.x + 1) / 2) * l;
      const cx = THREE.MathUtils.clamp(px, w, l - w);
      const borda = ui.getBoundingClientRect().left;
      chama.style.translate = `calc(${cx - borda}px - 50%) calc(${((1 - q.y) / 2) * a}px - 100%)`;
      chama.style.setProperty('--bico', `${THREE.MathUtils.clamp(px - cx, 24 - w, w - 24)}px`);
      if (Math.floor(visita.t / 5) !== Math.floor((visita.t - dt) / 5)) { c.acenar(); if (visita.t < 26) toctoc(); }
      chama.classList.toggle('some', !m.livre());
      if (visita.t > 50) embora();
    } else if (visita.fase === 'vai' && !andando) { embora(true); r.visible = false; } // já saiu: só volta a aparecer onde os amigos ficam
  }

  return {
    get ativa() { return !!palco; },
    /** Tem visita esperando do lado dela. */
    get visita() { return !!visita && visita.fase !== 'vai'; },
    get palco() { return palco; },
    passo(dt: number): void { palco?.passo(dt); },
    /** Outras cenas que usam o palquinho (a barraca). */ cena: abre, sai,
    visitando, comeca: (id: string) => comeca(HISTORIAS_AJUDA.find((h) => h.id === id)!), chega: (id?: string) => chega(HISTORIAS_AJUDA.find((h) => h.id === id)), album,
    /** Trocou de cômodo: o visitante não atravessa a parede. */
    mudou(): void { if (visita) { embora(true); descanso = Math.min(descanso, 20); } },
    /** Só para os testes e para fazer as figurinhas. */
    brigas: () => HISTORIAS_AJUDA.filter((h) => h.briga).map((h) => h.id),
    quem: (id: string) => { const b = HISTORIAS_AJUDA.find((h) => h.id === id)!.briga!; return [b.a, b.b]; },
    proxima: () => { const h = proxima(); return { id: h.id, quem: h.bichos.filter((b) => b !== 'capi'), jeito: h.briga?.jeito ?? '' }; },
    figura: () => palco && m.quadrado(420),
    enquadra(): void { palco?.enquadra(); },
    volta(): void { m.cortina(sai); },
    toca(raio: THREE.Ray): boolean {
      if (!visita || visita.fase === 'vai') return false;
      const s = visita.c.raiz.scale.y;
      if (!raio.intersectsBox(new THREE.Box3().setFromCenterAndSize(visita.c.raiz.position.clone().setY(s), v3(1.4, 2.4, 1.2).multiplyScalar(s)))) return false;
      comeca(visita.h);
      return true;
    },
  };
}
