/** A caixa de brinquedos do quarto: memória, quebra-cabeça e siga o som. Só telas, sem 3D: abre na hora em qualquer celular. */
import type { Estado } from '../dados';
import { maisUmaPartida, sobeCom } from '../dados';
import { faixaDe } from '../esperto';
import { I } from '../icones';
import { viu } from '../jornada';
import type { FichaJogo, Nivel } from '../jogos/nucleo';
import type { Som } from '../som';
import './brinquedos.css';

export interface Caixa {
  e: Estado; som: Som; fotos: Record<string, string>; comidas: readonly { id: string; nome: string }[]; arte(id: string): string;
  fala(id: string): unknown; aviso(t: string): void; premio(xp: number, moedas?: number): void; alegra(q: number): void; salva(): void; fechaJanela(): void;
}
type Id = 'memoria' | 'quebra' | 'som';
interface Brinquedo { id: Id; nome: string; joga(n: Nivel, acaba: (estrelas: number, pontos: string) => void): void }

const NIVEIS = [{ nome: 'Fácil', de: 'ovelha' }, { nome: 'Médio', de: 'coelho' }, { nome: 'Difícil', de: 'leao' }] as const;
const BICHOS = { capi: 'Capibara', ovelha: 'Ovelha', coelho: 'Coelho', leao: 'Leão', jumento: 'Jumento', tartaruga: 'Tartaruga' } as const;
/** As figuras do quebra-cabeça: [endereço, altura para cada 1 de largura, onde cortar (0 em cima, 1 embaixo)]. */
const CENAS: [string, number, number][] = [...['ovelhas', 'corrida', 'leao', 'jumento'].map((c): [string, number, number] => [`./amigos/h_${c}.webp`, 1, 0]), ['./jogos/corda.webp', 571 / 480, 0.7], ['./jogos/laranjas.webp', 571 / 480, 0.9], ['./jogos/amarelinha.webp', 571 / 480, 0.2], ['./jogos/varetas.webp', 571 / 480, 0.15]];
/** Partidas por dia que valem o prêmio inteiro (as do quintal contam junto). */
const CHEIAS = 7;
const mistura = <T>(l: readonly T[]): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [r[i], r[k]] = [r[k], r[i]]; } return r; };
const janela = () => document.querySelector<HTMLElement>('#janela')!;

export function brinquedos(m: Caixa) {
  const { e, som } = m;
  const ficha = (id: Id): FichaJogo => (e.jogos[id] ??= { e: [[], [], []], r: [0, 0, 0], n: faixaDe(e), viu: false });
  const estrelas = (n: number) => Array.from({ length: 3 }, (_, i) => `<img src="${m.arte('m_estrela')}" class="${i < n ? '' : 'falta'}" alt="">`).join('');
  /** Cada partida tem um número: o que estava marcado para depois não mexe na partida seguinte. */
  let vez = 0;

  function cartao(titulo: string, html: string, volta: () => void, classe = '', inicio = false): HTMLElement {
    const j = janela();
    vez++;
    j.className = `on brincar caixa ${classe}`;
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="${inicio ? 'Fechar' : 'Voltar'}">${inicio ? I.fechar : I.volta}</button><h2>${titulo}</h2>${html}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); volta(); };
    return j;
  }

  /* ---------- memória ---------- */
  const memoria: Brinquedo = {
    id: 'memoria', nome: 'Memória',
    joga(n, acaba) {
      const [colunas, pares] = [[3, 3], [3, 6], [4, 10]][n];
      const figuras = [...Object.entries(BICHOS).map(([id, nome]) => ({ id, nome, foto: `./amigos/${id}.webp`, bicho: true })), ...(n ? mistura(m.comidas.filter((c) => m.fotos[c.id])).slice(0, 8).map((c) => ({ id: c.id, nome: c.nome, foto: m.fotos[c.id], bicho: false })) : [])];
      const cartas = mistura(mistura(figuras).slice(0, pares).flatMap((f) => [f, f]));
      const j = cartao('Memória', `<div class="tabuleiro c${colunas}">${cartas.map((f, i) => `<button class="carta" data-c="${i}" aria-label="Carta ${i + 1}, virada"><span class="verso"><img src="${m.arte('m_estrela')}" alt=""></span><span class="frente ${f.bicho ? 'bicho' : ''}"><img src="${f.foto}" alt="" draggable="false"></span></button>`).join('')}</div>`, () => fases(memoria), 'memoria');
      const eu = vez;
      void m.fala('j_memoria');
      let aberta = -1, presa = false, achou = 0, tentou = 0;
      const b = [...j.querySelectorAll<HTMLButtonElement>('.carta')];
      const vira = (i: number, sim: boolean) => { b[i].classList.toggle('virada', sim); b[i].setAttribute('aria-label', sim ? cartas[i].nome : `Carta ${i + 1}, virada`); };
      b.forEach((x, i) => {
        x.onclick = () => {
          if (presa || x.classList.contains('virada')) return;
          som.faz('pagina');
          vira(i, true);
          if (aberta < 0) { aberta = i; return; }
          const a = aberta; aberta = -1; tentou++;
          if (cartas[a].id === cartas[i].id) {
            achou++;
            setTimeout(() => { if (eu !== vez) return; som.faz('certo'); for (const k of [a, i]) b[k].classList.add('par'); }, 330);
            if (achou === pares) setTimeout(() => { if (eu === vez) acaba(tentou <= Math.ceil(pares * 1.8) + 1 ? 3 : tentou <= Math.ceil(pares * 2.8) + 1 ? 2 : 1, `${tentou} tentativas`); }, 1150);
            return;
          }
          presa = true;
          // tempo para olhar as duas antes de desvirar; no fácil, um pouco mais
          setTimeout(() => { if (eu !== vez) return; som.faz('pagina'); vira(a, false); vira(i, false); presa = false; }, n ? 900 : 1250);
        };
      });
    },
  };

  /* ---------- quebra-cabeça ---------- */
  let ultimaCena = '';
  const quebra: Brinquedo = {
    id: 'quebra', nome: 'Quebra-cabeça',
    joga(n, acaba) {
      const l = [2, 3, 4][n], q = l * l;
      const [cena, alto, corte] = mistura(CENAS.filter((c) => c[0] !== ultimaCena))[0];
      ultimaCena = cena;
      // onde[k] = peça que está na casa k; embaralha até quase nada ficar no lugar
      let onde: number[];
      do onde = mistura(Array.from({ length: q }, (_, i) => i)); while (onde.filter((p, k) => p === k).length > (n ? 1 : 0));
      let minimo = q; // trocas que faltam se a criança não errar nenhuma
      for (const v = new Set<number>(), i = { k: 0 }; i.k < q; i.k++) { if (v.has(i.k)) continue; minimo--; for (let k = i.k; !v.has(k); k = onde[k]) v.add(k); }
      const j = cartao('Quebra-cabeça', `<div class="tabuleiro quebra c${l}" style="--l:${l}">${onde.map((_, k) => `<button class="peca" data-k="${k}"><i></i></button>`).join('')}</div><button class="texto espia" id="b-espia">Ver a figura</button>`, () => fases(quebra), 'monta');
      const eu = vez;
      void m.fala('j_quebra');
      const mesa = j.querySelector<HTMLElement>('.tabuleiro')!;
      const casas = [...j.querySelectorAll<HTMLButtonElement>('.peca')];
      let marcada = -1, trocas = 0, pronto = false;
      const pinta = () => casas.forEach((c, k) => {
        const p = onde[k], f = c.firstElementChild as HTMLElement;
        f.style.backgroundImage = `url("${cena}")`;
        f.style.backgroundPosition = `${((p % l) / (l - 1)) * 100}% ${((Math.floor(p / l) + (alto - 1) * l * corte) / (l * alto - 1)) * 100}%`;
        f.style.backgroundSize = `${l * 100}% ${l * alto * 100}%`;
        c.classList.toggle('certa', p === k);
        c.classList.toggle('marcada', k === marcada);
        c.setAttribute('aria-label', `Peça ${p + 1}${p === k ? ', no lugar' : ''}`);
      });
      const troca = (a: number, b: number) => {
        marcada = -1;
        if (a === b || onde[a] === a || onde[b] === b) { pinta(); return; }
        [onde[a], onde[b]] = [onde[b], onde[a]];
        trocas++;
        const boa = onde[a] === a || onde[b] === b;
        som.faz(boa ? 'conta' : 'devolve');
        pinta();
        for (const k of [a, b]) if (onde[k] === k) { casas[k].classList.remove('pula'); void casas[k].offsetWidth; casas[k].classList.add('pula'); }
        if (onde.every((p, k) => p === k)) {
          pronto = true;
          mesa.classList.add('pronta');
          som.faz('certo');
          setTimeout(() => { if (eu === vez) acaba(trocas <= minimo + 1 ? 3 : trocas <= minimo * 2 + 1 ? 2 : 1, `${trocas} trocas`); }, 1500);
        }
      };
      // arrasta uma peça para cima da outra, ou toca numa e depois na outra
      let leva: { k: number; x: number; y: number; id: number; andou: boolean } | null = null;
      const larga = () => { if (leva) { casas[leva.k].style.translate = ''; casas[leva.k].classList.remove('levada'); } leva = null; };
      casas.forEach((c, k) => {
        c.onpointerdown = (ev) => { if (pronto || leva || onde[k] === k) return; leva = { k, x: ev.clientX, y: ev.clientY, id: ev.pointerId, andou: false }; c.setPointerCapture(ev.pointerId); };
        c.onpointermove = (ev) => {
          if (!leva || ev.pointerId !== leva.id) return;
          const [x, y] = [ev.clientX - leva.x, ev.clientY - leva.y];
          if (!leva.andou && Math.hypot(x, y) < 9) return;
          if (!leva.andou) { leva.andou = true; marcada = -1; pinta(); c.classList.add('levada'); som.faz('pega'); }
          c.style.translate = `${x}px ${y}px`;
        };
        c.onpointerup = (ev) => {
          if (!leva || ev.pointerId !== leva.id) return;
          const { andou } = leva;
          larga();
          if (!andou) return;
          const alvo = casas.findIndex((o) => { const r = o.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; });
          c.dataset.arrastou = '1';
          setTimeout(() => { delete c.dataset.arrastou; }, 60);
          if (alvo >= 0) troca(k, alvo); else pinta();
        };
        c.onpointercancel = larga;
        c.onclick = () => {
          if (pronto || c.dataset.arrastou || onde[k] === k) return;
          if (marcada < 0) { marcada = k; som.faz('pega'); pinta(); } else troca(marcada, k);
        };
      });
      j.querySelector<HTMLElement>('#b-espia')!.onclick = () => {
        if (pronto || mesa.classList.contains('espiando')) return;
        som.toque();
        mesa.style.setProperty('--cena', `url("${cena}") 0 ${corte * 100}% / 100% auto`);
        mesa.classList.add('espiando');
        setTimeout(() => mesa.classList.remove('espiando'), 1600);
      };
      pinta();
    },
  };

  /* ---------- siga o som ---------- */
  const TONS = [523, 659, 784, 1047];
  const siga: Brinquedo = {
    id: 'som', nome: 'Siga o som',
    joga(n, acaba) {
      const META = [5, 7, 10][n], passo = [720, 580, 440][n];
      const j = cartao('Siga o som', `<p class="menor" id="siga" role="status">Escute...</p><div class="tabuleiro roda">${(['capi', 'coelho', 'leao', 'ovelha'] as const).map((b, i) => `<button class="nota t${i}" data-n="${i}" aria-label="${BICHOS[b]}"><img src="./amigos/${b}.webp" alt="" draggable="false"></button>`).join('')}</div><div class="bolinhas">${'<i></i>'.repeat(META)}</div>`, () => fases(siga), 'siga');
      const eu = vez;
      void m.fala('j_som');
      const b = [...j.querySelectorAll<HTMLButtonElement>('.nota')], diz = j.querySelector<HTMLElement>('#siga')!, bolas = [...j.querySelectorAll<HTMLElement>('.bolinhas i')];
      const fila: number[] = [];
      let aqui = 0, minha = false, errou = 0;
      const acende = (i: number) => { som.sino(TONS[i]); b[i].classList.remove('toca'); void b[i].offsetWidth; b[i].classList.add('toca'); };
      const mostra = (espera: number) => {
        minha = false; aqui = 0;
        diz.textContent = 'Escute...';
        j.classList.remove('minha');
        fila.forEach((t, k) => setTimeout(() => { if (eu === vez) acende(t); }, espera + k * passo));
        setTimeout(() => { if (eu !== vez) return; minha = true; diz.textContent = 'Agora é você!'; j.classList.add('minha'); }, espera + fila.length * passo);
      };
      const cresce = (espera: number) => { let t: number; do t = Math.floor(Math.random() * 4); while (fila.length > 1 && t === fila.at(-1) && t === fila.at(-2)); fila.push(t); mostra(espera); };
      b.forEach((x, i) => {
        x.onclick = () => {
          if (!minha) return;
          acende(i);
          if (i !== fila[aqui]) {
            errou++;
            minha = false;
            x.classList.add('errou');
            setTimeout(() => x.classList.remove('errou'), 600);
            setTimeout(() => { if (eu === vez) { som.faz('errado'); void m.fala('quase'); } }, 260);
            // três erros acabam a partida; até lá, ela ouve de novo
            if (errou >= 3) { const f = fila.length - 1; setTimeout(() => { if (eu === vez) acaba(f >= META * 0.6 ? 2 : 1, `${f} notas`); }, 1300); return; }
            mostra(1500);
            return;
          }
          if (++aqui < fila.length) return;
          minha = false;
          bolas[fila.length - 1]?.classList.add('foi');
          if (fila.length === META) { setTimeout(() => { if (eu === vez) acaba(errou ? 2 : 3, `${META} notas`); }, 900); return; }
          diz.textContent = 'Isso!';
          cresce(950);
        };
      });
      cresce(1300);
    },
  };

  const lista: Brinquedo[] = [memoria, quebra, siga];

  /** Tela da caixa. */
  function abre(): void {
    const j = cartao('Brinquedos', `<div class="jogos">${lista.map((x) => { const t = ficha(x.id).e.flat().reduce((a, b) => a + (b || 0), 0); return `<button data-brinca="${x.id}"><img src="./brinquedos/${x.id}.webp" alt=""><strong>${x.nome}</strong>${t ? `<span><img src="${m.arte('m_estrela')}" alt="">${t}</span>` : ''}</button>`; }).join('')}</div>`, m.fechaJanela, '', true);
    j.querySelectorAll<HTMLElement>('[data-brinca]').forEach((b) => { b.onclick = () => { som.toque(); fases(lista.find((x) => x.id === b.dataset.brinca)!); }; });
  }
  /** Dificuldade. */
  function fases(x: Brinquedo): void {
    const f = ficha(x.id);
    const j = cartao(x.nome, `<div class="capa"><img src="./brinquedos/${x.id}.webp" alt=""></div><div class="niveis">${NIVEIS.map((n, i) => `<button data-n="${i}" class="n${i} ${i === f.n ? 'ativo' : ''}" aria-pressed="${i === f.n}"><img src="./amigos/${n.de}.webp" alt=""><strong>${n.nome}</strong><span class="tres">${estrelas(f.e[i]?.[0] ?? 0)}</span></button>`).join('')}</div><button class="acao verde" id="b-ja"><img src="${m.arte('dividir')}" alt=""><span>Jogar</span></button>`, abre);
    j.querySelectorAll<HTMLElement>('[data-n]').forEach((b) => { b.onclick = () => { f.n = Number(b.dataset.n) as Nivel; som.sino([523, 659, 784][f.n]); j.querySelectorAll('[data-n]').forEach((o) => { o.classList.toggle('ativo', o === b); o.setAttribute('aria-pressed', String(o === b)); }); m.salva(); }; });
    j.querySelector<HTMLElement>('#b-ja')!.onclick = () => comeca(x);
  }
  function comeca(x: Brinquedo): void {
    if (e.sono < 8) { m.fechaJanela(); som.nao(); void m.fala('cansada'); return; }
    som.toque();
    const n = ficha(x.id).n;
    x.joga(n, (quantas, pontos) => acabou(x, n, quantas, pontos));
  }
  function acabou(x: Brinquedo, n: Nivel, quantas: number, pontos: string): void {
    const f = ficha(x.id);
    const antes = f.e[n][0] ?? 0;
    f.e[n][0] = Math.max(antes, quantas);
    f.viu = true;
    f.s = quantas === 3 ? Math.max(0, f.s ?? 0) + 1 : quantas <= 1 ? Math.min(0, f.s ?? 0) - 1 : 0;
    const outra: Nivel | null = f.s >= 2 && n < 2 ? ((n + 1) as Nivel) : f.s <= -2 && n > 0 ? ((n - 1) as Nivel) : null;
    viu(e, `brinquedo_${x.id}`); // conta para a missão do dia
    m.alegra(12);
    e.sono = Math.max(0, e.sono - 3);
    const moedas = maisUmaPartida(e) > CHEIAS ? 1 : 1 + quantas + n + Math.max(0, quantas - antes);
    const xp = 1 + quantas + n, subiu = sobeCom(e, xp);
    const j = cartao(quantas === 3 ? 'Perfeito!' : 'Muito bem!', `<div class="ganhou">${estrelas(quantas)}</div><div class="placa"><div>${I.moeda}<b>+${moedas}</b></div></div><p class="recorde">${pontos}</p>${subiu ? '<button class="acao verde" id="b-chega"><span>Continuar</span></button>' : `<div class="passos"><button class="acao azul" id="b-chega"><span>Chega</span></button><button class="acao verde" id="b-denovo"><span>De novo</span></button></div>${outra !== null ? `<button class="texto" id="b-outra">${outra > n ? 'Está fácil? Vá para o' : 'Está difícil? Tente o'} ${NIVEIS[outra].nome.toLowerCase()}</button>` : ''}`}`, abre);
    j.querySelector('.cartao')!.classList.add('fim');
    const eu = vez;
    for (let i = 0; i < quantas; i++) setTimeout(() => { if (eu === vez) som.sino([659, 784, 1047][i]); }, 380 + i * 330);
    // o prêmio cai logo, mesmo que a criança feche o jogo nesta tela; se subiu de nível, a festa vem depois do Continuar
    m.premio(xp, moedas);
    m.salva();
    if (subiu) { for (const q of ['#b-chega', '.fechar']) j.querySelector<HTMLElement>(q)!.onclick = () => { som.toque(); m.fechaJanela(); }; return; }
    void m.fala('fim');
    j.querySelector<HTMLElement>('#b-chega')!.onclick = () => { som.toque(); abre(); };
    j.querySelector<HTMLElement>('#b-denovo')!.onclick = () => comeca(x);
    if (outra !== null) j.querySelector<HTMLElement>('#b-outra')!.onclick = () => { som.toque(); f.n = outra; f.s = 0; m.salva(); fases(x); };
  }
  return { abre, fases: (id: Id) => fases(lista.find((x) => x.id === id)!) };
}
