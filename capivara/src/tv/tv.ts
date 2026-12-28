/** A TV do quarto: o aparelho no móvel, a escolha da história, a sala onde ela assiste com a criança e a pergunta do fim. */
import * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import { paga } from '../dinheiro';
import FALAS from '../falas.json';
import { filhote } from '../fe/teatro';
import { I } from '../icones';
import { viu } from '../jornada';
import { bicho, v3, type Voz } from '../palco';
import { saco } from '../variar';
import { POR_DIA } from './dados';
import { EPISODIOS, episodio } from './episodios';
import { Filme, elenco, type Episodio } from './filme';
import { corvo, faz } from './pecas';
import './tv.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & {
  grupo(l: Lugar): THREE.Object3D; /** Ninguém falando nem brincando. */ calma(): boolean; solto: boolean; radio(): void; /** Quem assiste junto. */ amigo(): string; /** Foto de costas, recortada. */ deCostas(c: Capivara): string;
  /** Desenha só este pedaço da tela (`null`: tudo de novo). */ recorta(r: { x: number; y: number; l: number; a: number } | null): void;
  pergunta(foto: string, fala: string, sim: string, nao: string, deu: (v: boolean | null) => void): void;
};
/** Prêmio de quem viu as vinte. */
const TODAS = 300;
const povo = FALAS.povo as Record<string, string>;
const capa = (id: string): string => `./tv/${id}.webp`;
const hojeE = (): string => new Date().toLocaleDateString('pt-BR');
const MOEDA = '<img src="./arte/moeda.webp" alt="">';

/** O aparelho: madeira, tela arredondada, dois botões e antena. */
function aparelho(movel = true): { g: THREE.Group; tela: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> } {
  const g = faz((o) => {
    if (movel) { // o móvel baixinho
      o.cor(0xb97d49, 0.75, 'madeira').cubo(0.98, 0.07, 0.42, 0, 0.4, 0, 0, 0, 0, 0.02).cubo(0.9, 0.05, 0.38, 0, 0.12, 0, 0, 0, 0, 0.015).cubo(0.05, 0.4, 0.38, -0.44, 0.02, 0).cubo(0.05, 0.4, 0.38, 0.44, 0.02, 0);
      for (const [x, c, h] of [[-0.28, 0xd9604f, 0.2], [-0.2, 0x6fa8d8, 0.17], [-0.12, 0xe8b84e, 0.21], [-0.04, 0x7cb36a, 0.18]] as const) o.cor(c, 0.7).cubo(0.06, h, 0.22, x, 0.17, 0.02, 0, 0, 0, 0.01);
      o.cor(0xf0e2c4, 0.8, 'pano').tubo(0.1, 0.09, 0.12, 0.24, 0.17, 0.02);
    }
    // a TV
    o.cor(0xc98a50, 0.55, 'madeira').cubo(0.86, 0.66, 0.3, 0, 0.53, 0, 0, 0, 0, 0.09).cor(0xfff0d6, 0.5).cubo(0.8, 0.6, 0.06, 0, 0.56, 0.135, 0, 0, 0, 0.055).cor(0x3a2b33, 0.35).cubo(0.6, 0.47, 0.05, -0.07, 0.625, 0.15, 0, 0, 0, 0.05);
    o.cor(0xd9604f, 0.45).tubo(0.045, 0.045, 0.04, 0.315, 0.99, 0.17, Math.PI / 2).cor(0x5fa88f, 0.45).tubo(0.035, 0.035, 0.04, 0.315, 0.86, 0.17, Math.PI / 2);
    for (let i = 0; i < 4; i++) o.cor(0xb99b70, 0.8).cubo(0.09, 0.014, 0.012, 0.315, 0.66 + i * 0.035, 0.168);
    o.cor(0x8a5a34, 0.7, 'madeira').tubo(0.03, 0.045, 0.06, -0.3, 0.47, 0.05).tubo(0.03, 0.045, 0.06, 0.3, 0.47, 0.05);
    o.cor(0x6b6470, 0.4).barra([0, 1.18, 0], [-0.17, 1.46, 0], 0.011).barra([0, 1.18, 0], [0.17, 1.46, 0], 0.011).cor(0xd9604f, 0.4).bola(0.028, -0.17, 1.47, 0).bola(0.028, 0.17, 1.47, 0).cor(0x8a5a34, 0.6).bola(0.05, 0, 1.18, 0, 1.3, 0.6, 1);
  });
  const f = new THREE.Shape(), l = 0.27, a = 0.205, r = 0.05;
  f.moveTo(-l + r, -a).lineTo(l - r, -a).quadraticCurveTo(l, -a, l, -a + r).lineTo(l, a - r).quadraticCurveTo(l, a, l - r, a).lineTo(-l + r, a).quadraticCurveTo(-l, a, -l, a - r).lineTo(-l, -a + r).quadraticCurveTo(-l, -a, -l + r, -a);
  const geo = new THREE.ShapeGeometry(f, 6), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + l) / (2 * l), (p.getY(i) + a) / (2 * a));
  const tela = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x4a5a78 })); tela.position.set(-0.07, 0.86, 0.178); g.add(tela); g.name = 'tv';
  return { g, tela };
}

export function tvDoQuarto(m: Mesa) {
  const { e, som } = m, j = document.querySelector<HTMLElement>('#janela')!;
  let tv: ReturnType<typeof aparelho> | null = null, lugar: Lugar = 'cozinha', dorme = false, passando: Filme | null = null, naTela = '', convite = 45, t = 0, pulo = 0;
  const conta = () => { if (e.tv.dia !== hojeE()) { e.tv.dia = hojeE(); e.tv.hoje = 0; } return e.tv; };
  const restam = () => Math.max(0, POR_DIA - conta().hoje);
  /** A próxima que ela ainda não viu; depois de todas, a que faz mais tempo. */
  const proxima = (): Episodio => EPISODIOS.find((x) => !e.tv.viu.includes(x.id)) ?? episodio(e.tv.viu[0]) ?? EPISODIOS[0];

  /* ---------- a escolha ---------- */
  /** O botão do quarto: TV ou rádio. */
  function sala(): void {
    j.className = 'on';
    j.innerHTML = `<div class="cartao tv-escolhe"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>TV e rádio</h2><div><button data-sala="tv"><img src="./tv/tv.webp" alt=""><strong>Ver histórias</strong></button><button data-sala="radio"><img src="${m.fotos.gr_radio ?? './fotos/gr_radio.webp'}" alt=""><strong>Ouvir música</strong></button></div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelector<HTMLElement>('[data-sala=tv]')!.onclick = () => { som.toque(); abre(); };
    j.querySelector<HTMLElement>('[data-sala=radio]')!.onclick = () => { som.toque(); m.radio(); };
  }
  function abre(): void {
    const r = restam(), p = proxima(), viram = e.tv.viu, n = EPISODIOS.filter((x) => viram.includes(x.id)).length; j.className = 'on';
    j.innerHTML = `<div class="cartao tv-painel"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Histórias<br>do Vô Bento</h2>
      ${r ? `<button class="tv-agora" data-ep="${p.id}"><img src="${capa(p.id)}" alt=""><i>${PLAY}</i><strong>${p.nome}</strong></button>` : `<div class="tv-agora descansa"><img src="./tv/tv.webp" alt=""><strong>A TV foi descansar. Amanhã tem mais!</strong></div>`}
      <div class="tv-hoje" role="img" aria-label="${POR_DIA - r} de ${POR_DIA} histórias hoje"><span>Hoje</span>${Array.from({ length: POR_DIA }, (_, i) => `<b class="${i < POR_DIA - r ? 'foi' : ''}">${i < POR_DIA - r ? I.certo : ''}</b>`).join('')}</div>
      <h3>${n} de ${EPISODIOS.length} histórias</h3>
      <div class="tv-capas">${EPISODIOS.map((x) => { const v = viram.includes(x.id); return `<button data-ep="${x.id}" class="${v ? '' : 'falta'}" aria-label="${v ? x.nome : 'História surpresa'}">${v ? `<img src="${capa(x.id)}" alt="" loading="lazy"><strong>${x.nome}</strong>` : '<em>?</em>'}</button>`; }).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-ep]').forEach((b) => { b.onclick = () => {
      if (b.classList.contains('falta')) { som.nao(); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); return; }
      if (!restam()) { som.nao(); void m.fala(saco('tv_basta', ['tv_basta1', 'tv_basta2']), 'capi'); return; }
      som.toque(); assiste(b.dataset.ep!);
    }; });
    void m.fala(r ? 'tv_oi' : saco('tv_basta', ['tv_basta1', 'tv_basta2']), 'capi'); m.volta(0.4);
  }

  /* ---------- a sala com a TV ligada ---------- */
  function assiste(id: string): void {
    const ep = episodio(id); if (!ep || passando || !restam()) return;
    let viuTudo = false; const amigo = m.amigo();
    m.palquinho([], async (p) => {
      som.sintoniza(''); som.toca(ep.musica ?? 'quintal');
      p.tela.insertAdjacentHTML('afterbegin', `<div class="tv-sala"><div class="tv-buraco"></div><i class="tv-antena"></i><div class="tv-movel"><i></i><i></i></div><div class="tv-piso"></div><div class="tv-vidro"><div class="tv-pisca on"></div><div class="tv-titulo on"><img src="${capa(ep.id)}" alt=""><strong>${ep.nome}</strong></div></div><div class="tv-legenda"><img src="./amigos/viz_bento.webp" alt=""><p></p></div><div class="tv-plateia">${amigo ? '<img data-quem="' + amigo + '" alt="">' : ''}<img data-quem="capi" alt=""></div></div>`);
      for (const x of p.tela.querySelectorAll<HTMLImageElement>('.tv-plateia img')) { try { x.src = m.deCostas(await bicho(m, x.dataset.quem as Voz)); } catch { x.src = `./cinema/${x.dataset.quem}.webp`; } }
      const $p = <T extends HTMLElement>(q: string) => p.tela.querySelector<T>(q)!, vidro = $p('.tv-buraco'), pisca = $p('.tv-pisca'), titulo = $p('.tv-titulo'), leg = $p('.tv-legenda');
      const buraco = () => { const b = vidro.getBoundingClientRect(), q = p.tela.getBoundingClientRect(); return { x: b.left - q.left, y: b.top - q.top, l: b.width, a: b.height }; };
      const legenda = (x: string) => { leg.querySelector('p')!.textContent = x; leg.classList.toggle('on', !!x); };
      p.tela.querySelectorAll<HTMLElement>('.tv-plateia img').forEach((x) => { x.onclick = () => { som.cuic(); x.classList.remove('pula'); void x.offsetWidth; x.classList.add('pula'); }; });
      m.recorta(buraco());
      const mede = () => { m.recorta(buraco()); passando?.refaz(); }; addEventListener('resize', mede);
      let solta: (() => void) | null = null;
      const diz = async (q: string) => { const x = povo[q]; let ate = p.t + 1.2 + x.length * 0.062; const desde = p.t; legenda(x); void m.fala(q, 'povo', true).then((d) => { if (d > 0) ate = desde + d + 0.35; }, () => 0); await p.ate(() => p.t >= ate); };
      try {
        const f = (passando = new Filme(p, ep, buraco, legenda)); f.cam(0, 1, 0, 4, 3);
        som.fx('tique', 0.5, 1.1);
        const [s] = await Promise.all([elenco(ep), ...(ep.pets ?? []).flatMap((x, i, l) => [filhote(x, l.slice(0, i).filter((y) => y === x).length)])]); solta = s; await p.espera(0.02); // saiu enquanto carregava: para aqui
        await f.prepara();
        await diz(saco('bento_tv_abre', ['bento_tv_abre1', 'bento_tv_abre2', 'bento_tv_abre3']));
        const corte = async (troca: () => void) => { pisca.classList.add('on'); await p.espera(0.26); titulo.classList.remove('on'); troca(); await p.espera(0.16); pisca.classList.remove('on'); };
        await f.passa(corte);
        pisca.classList.add('on'); await p.espera(0.3); titulo.innerHTML = `<img src="${capa(ep.id)}" alt=""><strong>Fim</strong>`; titulo.classList.add('on'); pisca.classList.remove('on'); som.brilho();
        p.tela.querySelectorAll('.tv-plateia img').forEach((x) => x.classList.add('pula'));
        await diz(saco('bento_tv_fim', ['bento_tv_fim1', 'bento_tv_fim2', 'bento_tv_fim3']));
        viuTudo = true;
      } finally {
        removeEventListener('resize', mede); m.recorta(null); passando?.fecha(); passando = null; solta?.();
      }
    }, () => { if (viuTudo) pergunta(ep); else volta(); });
  }
  const volta = (): void => { m.fechaJanela(); m.cortina(() => m.sai()); };

  /* ---------- a pergunta e o prêmio ---------- */
  const mistura = <T>(l: T[]): T[] => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const foto = (x: string): string => (x === 'tv_corvo' ? './tv/corvo.webp' : x === 'i_orar' ? './arte/i/orar.webp' : m.fotos[x] ?? `./fotos/${x}.webp`);
  function pergunta(ep: Episodio): void {
    const q = `bento_tv_q_${ep.id}`; let feito = false; j.className = 'on';
    j.innerHTML = `<div class="cartao fe-pergunta tv-pergunta"><img class="fe-quem" src="./amigos/viz_bento.webp" alt=""><p>${povo[q]}</p><div class="fe-opcoes">${mistura(ep.opcoes.map((o, i) => ({ o, i }))).map(({ o, i }) => `<button data-r="${i}"><img src="${foto(o[0])}" alt=""><span>${o[1]}</span></button>`).join('')}</div></div>`;
    void m.fala(q, 'povo', true);
    j.querySelectorAll<HTMLElement>('[data-r]').forEach((b) => { b.onclick = () => {
      if (feito) return;
      if (b.dataset.r !== '0') { b.classList.add('fora'); som.faz('errado'); void m.fala('quase', 'capi', true); if (j.querySelectorAll('.fora').length > 1) j.querySelector('[data-r="0"]')!.classList.add('ajuda'); return; }
      feito = true; b.classList.add('boa'); som.faz('certo'); void m.fala('certo1', 'capi', true); setTimeout(() => { if (b.isConnected) premio(ep); }, 1100);
    }; });
  }
  function premio(ep: Episodio): void {
    const nova = !e.tv.viu.includes(ep.id), d = conta(); d.hoje = Math.min(POR_DIA, d.hoje + 1);
    // a que ela viu agora vai para o fim da fila: quando acabarem as novas, volta a mais antiga
    e.tv.viu = [...e.tv.viu.filter((x) => x !== ep.id), ep.id];
    const todas = !e.tv.todas && EPISODIOS.every((x) => e.tv.viu.includes(x.id)); if (todas) e.tv.todas = true;
    const q = paga(e, nova ? 'tvnova' : 'tv') + (todas ? TODAS : 0); viu(e, 'tv'); m.umaVez('tv'); m.alegra(15); m.premio(nova ? 9 : 3, q, 'tv'); m.salva(); m.pinta(); som.festa();
    j.className = 'on';
    j.innerHTML = `<div class="cartao figurou fe-fim tv-fim"><h2>${todas ? 'Você viu todas!' : nova ? 'História nova!' : 'Que história linda!'}</h2><img class="fe-capa" src="${capa(ep.id)}" alt=""><strong>${ep.nome}</strong><blockquote>${ep.verso[0]}</blockquote><cite>${ep.verso[1]}</cite><small>História: ${ep.ref}</small>${q ? `<div class="am-ganhos">${MOEDA}<b>${q}</b></div>` : ''}<div class="am-botoes"><button class="acao verde" id="tv-amem"><span>Amém!</span></button>${restam() ? '<button class="acao azul" id="tv-mais"><span>Mais uma</span></button>' : ''}</div></div>`;
    void m.fala(restam() ? saco('tv_bom', ['tv_bom1', 'tv_bom2', 'tv_bom3', 'tv_bom4']) : saco('tv_basta', ['tv_basta1', 'tv_basta2']), 'capi', true);
    pinta(); j.querySelector<HTMLElement>('#tv-amem')!.onclick = () => { som.faz('amem'); volta(); setTimeout(() => m.coracoes(6), 1200); };
    const mais = j.querySelector<HTMLElement>('#tv-mais'); if (mais) mais.onclick = () => { som.toque(); m.fechaJanela(); m.cortina(() => { m.sai(); setTimeout(abre, 60); }); };
  }

  /* ---------- o aparelho no quarto ---------- */
  /** Na tela fica a capa da próxima história. */
  function pinta(): void {
    if (!tv) return; const id = restam() ? proxima().id : ''; if (id === naTela) return; naTela = id; const mat = tv.tela.material;
    if (!id) { mat.map = null; mat.color.set(0x4a5a78); mat.needsUpdate = true; return; }
    new THREE.TextureLoader().load(capa(id), (x) => { if (naTela !== id) { x.dispose(); return; } x.colorSpace = THREE.SRGBColorSpace; mat.map?.dispose(); mat.map = x; mat.color.set(0xffffff); mat.needsUpdate = true; }, undefined, () => { naTela = ''; });
  }
  function poe(): void { const g = m.grupo('quarto'); if (tv && tv.g.parent === g) { pinta(); return; } tv ??= aparelho(); tv.g.position.set(-0.68, 0, -2.3); g.add(tv.g); pinta(); }
  const caixa = new THREE.Box3();
  return {
    sala, abre, assiste, pergunta: (id: string) => pergunta(episodio(id)!), premio: (id: string) => premio(episodio(id)!), EPISODIOS, /** Para as figurinhas. */ figuras: { tv: () => aparelho(false), corvo: () => corvo() },
    get passando() { return passando; },
    chega(l: Lugar): void { lugar = l; if (l === 'quarto') poe(); },
    dormiu(sim: boolean): void { dorme = sim; },
    toca(r: THREE.Ray): boolean {
      if (lugar !== 'quarto' || !tv || !m.livre() || !r.intersectBox(caixa.setFromObject(tv.g).expandByScalar(0.05), v3())) return false;
      som.toque(); pulo = 1; abre(); return true;
    },
    passo(dt: number): void {
      if (lugar !== 'quarto' || !tv) return; t += dt;
      if (pulo > 0) { pulo = Math.max(0, pulo - dt * 2.4); tv.g.scale.set(1 + Math.sin(pulo * 9) * 0.03 * pulo, 1 - Math.sin(pulo * 9) * 0.05 * pulo, 1); }
      // uma vez por dia, se a criança ainda não ligou a TV, ela convida
      if (!m.solto || dorme || !m.calma() || e.tv.chamou === hojeE() || conta().hoje) return;
      if ((convite -= dt) > 0) return; convite = 60; e.tv.chamou = hojeE(); m.salva();
      m.pergunta('./tv/tv.webp', 'tv_quer', 'Vamos!', 'Agora não', (v) => { if (v) abre(); });
    },
  };
}
const PLAY = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5.2v13.6c0 .9 1 1.4 1.7.9l9.6-6.8c.6-.4.6-1.4 0-1.8L9.7 4.3C9 3.8 8 4.3 8 5.2Z" fill="currentColor"/></svg>';
export type Tv = ReturnType<typeof tvDoQuarto>;

