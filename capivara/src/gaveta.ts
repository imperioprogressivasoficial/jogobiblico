/** A gaveta dos botões: em todo lugar a fila de baixo fica guardada numa barrinha, para a criança ver a sala e tocar no chão. Um toque abre; usou ou tocou fora, guarda. */
import type { Lugar } from './cenarios';
import './gaveta.css';

export interface Mesa {
  onde(): Lugar;
  som: { toque(): void; fx(id: string, volume?: number, tom?: number): unknown };
  /** Dormindo, se arrumando ou na oração da noite: a fila é parte do passo a passo e fica à mostra. */
  livre(): boolean;
  /** 0 nada, 1 com a esponja ou a ducha na mão, 2 no meio do banho: a fila não se guarda. */
  presa(): number;
  /** Ela está ocupada: o toque num botão não faz nada agora. */
  ocupada(): boolean;
  /** Ela precisa de alguma coisa que está aqui dentro (comida, banho, cama). */
  quer(): boolean;
  /** Ninguém falando nem brincando: a barrinha pode chamar. */
  calma(): boolean;
  /** Abriu ou guardou. */
  mudou(aberta: boolean): void;
}
const PUXAO = 14, CHAMA = 7;
/** Quem nunca abriu a barrinha neste aparelho recebe o pulinho mesmo sem fome. */
const JA = 'capivara.gaveta';
const conhece = (): boolean => { try { return !!localStorage.getItem(JA); } catch { return true; } };
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
/** O nome curto na barrinha, e como quem ouve a tela sabe o que ela abre. */
const NOME: Partial<Record<Lugar, [string, string]>> = {
  cozinha: ['Comidas', 'as comidas'], banho: ['Banho', 'as coisas do banho'], quarto: ['Quarto', 'as coisas do quarto'], quintal: ['Quintal', 'as coisas do quintal'],
  horta: ['Horta', 'as coisas da horta'], parque: ['Brinquedos', 'os brinquedos do parque'], academia: ['Treinos', 'os treinos'], praia: ['Brincadeiras', 'as brincadeiras da praia'],
  shopping: ['Lojas', 'as lojas'], igreja: ['Igreja', 'as coisas da igreja'], escola: ['Aulas', 'as aulas'], mercado: ['Compras', 'as compras'], atelie: ['Roupas', 'as coisas do ateliê'], vila: ['Cidade', 'as coisas da cidade'],
};
/** Nestes a fila é o próprio passo a passo (consulta, sorvete, prateleira da loja, brinquedo andando, farda e mochila): fica sempre à mostra. */
const PASSO = '.embalo, .sorveteria, .prateleiras, .passo, [data-cuida], #b-sarou, #conta-pulo, #b-vamos-orar, #b-ja-vou, #b-farda, #b-mochila';
const BOTAO = '.item, .acao, .brinq';

/** Onde começam os botões de baixo, com a gaveta aberta ou fechada; 0 quando não há nenhum. */
export function topoDosBotoes(): number {
  // pela posição de verdade, e não pela do escorregão que ainda está acontecendo
  for (const s of ['#puxador', '#bandeja']) { const q = document.querySelector<HTMLElement>(s); if (q && q.offsetHeight > 20 && q.offsetParent) return q.offsetParent.getBoundingClientRect().top + q.offsetTop; }
  return 0;
}

/** A fila é de escolher à vontade, e não um passo que ela tem que fazer agora? */
const solta = (b: HTMLElement): boolean => !b.classList.contains('sementes') && !!b.querySelector(BOTAO) && !b.querySelector(PASSO);
/** Onde começam os botões com a gaveta guardada, mesmo que ela esteja aberta agora: a câmera não muda quando ela abre. */
export function topoGuardado(): number {
  if (!solta($('#bandeja'))) return topoDosBotoes();
  const nav = $('footer nav'), alto = innerHeight > 640 ? 50 : 46; // a altura da barrinha fechada, menos os 8 que ela entra no menu (gaveta.css)
  return nav.getBoundingClientRect().top - parseFloat(getComputedStyle(nav).marginTop) - alto + 8;
}

export function gaveta(m: Mesa) {
  const pe = $('footer'), bandeja = $('#bandeja'), b = document.createElement('button');
  b.id = 'puxador'; b.type = 'button'; b.setAttribute('aria-controls', 'bandeja'); b.innerHTML = '<span class="gv-fotos"></span><b>Comidas</b><i></i>';
  pe.prepend(b);
  let usa = false, aberta = false, some = 0, espera = CHAMA, de = 0, puxou = false, arrastando = false, sabe = conhece(), presa = 0, ocupada = false, vez = 0, comeco = true;

  const pinta = (): void => {
    pe.classList.toggle('gaveta', usa); pe.classList.toggle('fechada', usa && !aberta);
    b.setAttribute('aria-expanded', String(aberta)); b.setAttribute('aria-label', `${aberta ? 'Guardar' : 'Abrir'} ${NOME[m.onde()]?.[1] ?? 'os botões'}`);
  };
  /** A barrinha escorrega do lugar antigo até o novo. */
  const escorrega = (y: number): void => { const d = y - b.getBoundingClientRect().top; if (Math.abs(d) > 2) b.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.25,1.2,.45,1)' }); };
  function abre(): void {
    if (!usa || aberta) return;
    clearTimeout(some); pe.classList.remove('guardando'); b.classList.remove('chama');
    const y = b.getBoundingClientRect().top; aberta = true; pinta(); escorrega(y);
    if (comeco || bandeja.querySelector('#b-cesta')) bandeja.scrollLeft = 0; // escondida, a fila não rola: quem chega agora vê do começo
    comeco = false; m.som.fx('vupt', 0.12, 1.3); m.mudou(true);
    if (!sabe) { sabe = true; try { localStorage.setItem(JA, '1'); } catch { /* sem guardar: chama de novo outro dia */ } }
  }
  function fecha(): void {
    if (!usa || !aberta || presa) return;
    aberta = false; espera = CHAMA; pe.classList.add('guardando'); b.setAttribute('aria-expanded', 'false');
    clearTimeout(some);
    some = window.setTimeout(() => { const y = b.getBoundingClientRect().top; pe.classList.remove('guardando'); pinta(); escorrega(y); m.mudou(false); }, 170);
  }
  /** As fotos da barrinha são as primeiras da fila: a criança vê o que tem lá dentro. */
  function arruma(): void {
    const l = m.onde(), antes = usa;
    usa = l === 'cozinha' || (l !== 'medico' && m.livre() && solta(bandeja));
    if (usa && !antes) { aberta = false; b.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,1.2,.4,1)' }); m.mudou(false); } // quem aponta para ela (a mãozinha da aula) mede de novo depois que ela chega
    if (!usa) { clearTimeout(some); aberta = false; pe.classList.remove('guardando'); }
    const fotos = [...bandeja.querySelectorAll<HTMLElement>(l === 'cozinha' ? '.item[data-comida] > img, :is(#b-cesta, #b-mama) > img' : ':is(.item, .acao, .brinq) > img, .acao[data-foto]')].map((x) => x.dataset.foto ?? x.getAttribute('src')!);
    const novo = [...new Set(fotos)].slice(0, 3).map((f) => `<img src="${f}" alt="" draggable="false">`).join(''), q = b.querySelector('.gv-fotos')!;
    if (q.innerHTML !== novo) q.innerHTML = novo;
    b.querySelector('b')!.textContent = NOME[l]?.[0] ?? '';
    if (!pe.classList.contains('guardando')) pinta();
  }
  /** Pisca de leve, com um pulinho: é aqui. Cada vez demora mais para chamar de novo. */
  function chama(): void { espera = CHAMA * Math.min(1 + vez++, 4); if (!usa || aberta) return; b.classList.remove('chama'); void b.offsetWidth; b.classList.add('chama'); }

  b.addEventListener('animationend', () => b.classList.remove('chama'));
  b.addEventListener('pointerdown', (ev) => { de = ev.clientY; arrastando = true; puxou = false; });
  b.addEventListener('pointermove', (ev) => { const d = ev.clientY - de; if (arrastando && !puxou && (aberta ? d > PUXAO : d < -PUXAO)) { puxou = true; if (aberta) fecha(); else abre(); } });
  for (const q of ['pointerup', 'pointercancel']) b.addEventListener(q, () => { arrastando = false; });
  b.addEventListener('click', () => { if (puxou) { puxou = false; return; } m.som.toque(); if (aberta) fecha(); else abre(); });
  // tocou fora: guarda
  addEventListener('pointerdown', (ev) => { if (aberta && !(ev.target as HTMLElement).closest?.('footer')) fecha(); }, true);
  // usou o que queria: guarda. A cozinha decide sozinha (sem moeda, as comidas ficam para ela escolher outra), e o banho guarda quando acaba
  bandeja.addEventListener('click', () => { ocupada = m.ocupada(); }, true);
  bandeja.addEventListener('click', (ev) => {
    const x = (ev.target as HTMLElement).closest(BOTAO);
    if (!x || !aberta || ocupada || m.onde() === 'cozinha' || x.matches('[data-ferramenta], .depois')) return;
    if (bandeja.querySelector('.brinquedos') && !x.closest('.brinquedos')) return; // abriu a caixa de brinquedos: agora escolhe um
    fecha();
  });

  return {
    arruma, abre, fecha, chama,
    /** Mudou de cômodo: a gaveta começa guardada. */
    chega(): void { usa = aberta = false; comeco = true; presa = vez = 0; pe.classList.remove('presa'); espera = 1.6; clearTimeout(some); pe.classList.remove('guardando'); },
    /** Este botão está guardado? Então quem mostra o caminho aponta para a barrinha. */
    guarda: (x: Element | null): boolean => usa && !aberta && !!x && bandeja.contains(x) && !x.getClientRects().length,
    passo(dt: number): void {
      const agora = m.presa();
      if (agora !== presa) {
        const fez = presa === 2 && !agora; // acabou o banho
        if (agora && usa && !aberta) abre();
        presa = agora === 1 && presa === 2 ? 2 : agora;
        pe.classList.toggle('presa', presa > 0);
        if (fez) window.setTimeout(() => { if (!presa) fecha(); }, 900);
      }
      if (usa && !aberta && (!sabe || m.quer()) && m.calma() && (espera -= dt) <= 0) chama();
    },
    get aberta() { return aberta; }, get usa() { return usa; },
  };
}
