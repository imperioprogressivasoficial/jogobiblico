/**
 * Ajudar os bichos: de vez em quando um amigo chega andando com um problema, e a capibara resolve.
 * Para pôr uma história nova: crie `src/historias/<nome>.ts` com uma `Historia` e acrescente na lista `HISTORIAS_AJUDA`.
 */
import * as THREE from 'three';
import type { Capivara } from './capivara';
import { paga } from './dinheiro';
import { corrida } from './historias/corrida';
import { jumento } from './historias/jumento';
import { leao } from './historias/leao';
import { ovelhas } from './historias/ovelhas';
import { I } from './icones';
import { $, Palco, Saiu, bicho, v3, type Mesa, type Voz } from './palco';

export interface Historia {
  id: string; nome: string;
  /** Quem chega pedindo ajuda. A frase é a fala `pede_<id>` dele. */
  quem: Voz;
  /** Quem mais precisa estar carregado antes de abrir a cortina. */
  bichos: Voz[];
  /** Versículo do fim e a frase dela que explica. */
  licao: [string, string]; fala: string;
  conta(p: Palco): Promise<void>;
}
export const HISTORIAS_AJUDA: Historia[] = [ovelhas, corrida, leao, jumento];

const CEU = 0x9fd9f2;
/** Segundos de jogo entre uma visita e outra. */
const DESCANSO = 200;

export function ajudas(m: Mesa) {
  const { e, som, cena } = m;
  let palco: Palco | null = null;
  let abrindo = false;
  let visita: { h: Historia; c: Capivara; t: number; vel: number; fase: 'vem' | 'espera' | 'vai'; antes: { p: THREE.Vector3; e: number; g: THREE.Euler; pai: THREE.Object3D | null } } | null = null;
  let descanso = 24;
  const ui = $('#ui');
  ui.insertAdjacentHTML('beforeend', `<div id="palco"></div><button id="chama" aria-label="Ajudar"><img alt=""><span></span></button><div id="lado"><button class="redondo" id="b-album" aria-label="Amigos ajudados"><img src="${m.arte('dividir')}" alt=""></button></div>`);
  $('#b-album').onclick = () => { som.toque(); album(); };
  const chama = $('#chama');
  chama.onclick = () => { if (visita) comeca(visita.h); };

  /* ---------- a história ---------- */
  function comeca(h: Historia): void {
    if (palco || abrindo) return;
    abrindo = true;
    som.cuic();
    m.cortina(async () => {
      try {
        await Promise.all(h.bichos.map((b) => bicho(m, b)));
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
      h.conta(p).then(() => fim(h), (err) => { if (!(err instanceof Saiu)) { console.error(err); sai(); } });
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
    const dia = new Date().toLocaleDateString('pt-BR');
    if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
    const denovo = !nova && !e.hoje.feitos.includes(`ajuda_${h.id}`);
    if (!e.hoje.feitos.includes(`ajuda_${h.id}`)) e.hoje.feitos.push(`ajuda_${h.id}`);
    const moedas = nova ? paga(e, 'amigonovo') : denovo ? paga(e, `ajuda_${h.id}`) : 0;
    m.premio(nova ? 14 : 3, moedas, 'amigo'); // já é dela, mesmo que feche o jogo neste cartão
    m.salva();
    som.festa();
    void m.fala(h.fala, 'capi', true);
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao figurou"><h2>${nova ? 'Figurinha nova!' : 'Muito bem!'}</h2>${figurinha(h, 'grande')}<strong>${h.nome}</strong><blockquote>${h.licao[0]}</blockquote><cite>${h.licao[1]}</cite>${moedas ? `<div class="saldo">${I.moeda}<b>+${moedas}</b></div>` : ''}<button class="acao verde" id="b-oba"><span>Oba!</span></button></div>`;
    $('#b-oba').onclick = () => {
      som.toque();
      m.fechaJanela();
      m.cortina(() => { sai(); setTimeout(() => { m.alegra(20); m.coracoes(8); m.salva(); }, 500); });
    };
  }

  /* ---------- as figurinhas ---------- */
  const figurinha = (h: Historia, classe = '') => `<i class="figurinha ${classe}"><img src="./amigos/h_${h.id}.webp" alt=""></i>`;
  function album(): void {
    const j = $('#janela');
    j.className = 'on';
    const n = HISTORIAS_AJUDA.filter((h) => e.ajudou.includes(h.id)).length;
    j.innerHTML = `<div class="cartao album"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Amigos ajudados</h2><p>${n ? `Você já ajudou ${n} de ${HISTORIAS_AJUDA.length}!` : 'Cada amigo ajudado vira uma figurinha.'}</p><div class="folha">${HISTORIAS_AJUDA.map((h) => {
      const tem = e.ajudou.includes(h.id);
      return `<button data-h="${h.id}" class="${tem ? 'tem' : 'falta'}">${figurinha(h)}<strong>${h.nome}</strong><span>${tem ? 'Ver de novo' : 'Ajudar'}</span></button>`;
    }).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-h]').forEach((b) => { b.onclick = () => comeca(HISTORIAS_AJUDA.find((h) => h.id === b.dataset.h)!); });
  }

  /* ---------- a visita ---------- */
  /** Quem vem agora: primeiro as que faltam; depois repete, uma de cada vez. */
  const proxima = () => HISTORIAS_AJUDA.find((h) => !e.ajudou.includes(h.id)) ?? HISTORIAS_AJUDA[e.ajudou.length ? Math.floor(Math.random() * HISTORIAS_AJUDA.length) : 0];
  /** Só entra em cômodo onde os amigos não estão, para não ter dois do mesmo. */
  const cabe = () => m.livre() && (m.onde() === 'cozinha' || m.onde() === 'quarto');
  async function chega(h = proxima()): Promise<void> {
    if (visita || abrindo) return;
    const c = await bicho(m, h.quem);
    if (visita || palco || !cabe()) return;
    const r = c.raiz;
    visita = { h, c, t: 0, vel: 0, fase: 'vem', antes: { p: r.position.clone(), e: r.scale.x, g: r.rotation.clone(), pai: r.parent } };
    cena.add(r);
    r.visible = true;
    r.position.set(2.7, 0, 0.55);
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
  function visitando(dt: number): void {
    if (!visita) {
      if (cabe()) descanso -= dt;
      if (descanso <= 0) { descanso = e.ajudou.length < HISTORIAS_AJUDA.length ? DESCANSO : DESCANSO * 2; void chega().catch(() => 0); }
      return;
    }
    const { c, h } = visita;
    const r = c.raiz;
    visita.t += dt;
    const x = visita.fase === 'vai' ? 2.9 : 0.84;
    const falta = x - r.position.x;
    // sai com embalo e freia antes de chegar
    visita.vel = Math.min(1.25, visita.vel + 4 * dt, Math.sqrt(0.02 + 4 * Math.abs(falta)));
    r.position.x += Math.sign(falta) * Math.min(Math.abs(falta), visita.vel * dt);
    const andando = Math.abs(falta) > 0.02;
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
      void m.fala(`pede_${h.id}`, h.quem, true);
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
    } else if (visita.fase === 'vai' && !andando) embora(true);
  }

  return {
    get ativa() { return !!palco; },
    get palco() { return palco; },
    passo(dt: number): void { palco?.passo(dt); },
    visitando, comeca: (id: string) => comeca(HISTORIAS_AJUDA.find((h) => h.id === id)!), chega: (id?: string) => chega(HISTORIAS_AJUDA.find((h) => h.id === id)), album,
    /** Trocou de cômodo: o visitante não atravessa a parede. */
    mudou(): void { if (visita) { embora(true); descanso = Math.min(descanso, 20); } },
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
