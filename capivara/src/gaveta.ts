/** A gaveta dos botões: na cozinha as comidas ficam guardadas numa barrinha, e nos outros cômodos ela só aparece quando tem sujeira no chão para a criança ver e tocar. */
import type { Lugar } from './cenarios';
import './gaveta.css';

export interface Mesa {
  onde(): Lugar;
  som: { toque(): void; fx(id: string, volume?: number, tom?: number): unknown };
  /** Quantas sujeirinhas tem no chão daqui. */
  sujeira(): number;
  /** Dormindo, na aula ou se arrumando: nos outros cômodos os botões ficam à mostra. */
  livre(): boolean;
  /** Ela está com fome ou com sede. */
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
const NOME: Partial<Record<Lugar, string>> = { cozinha: 'as comidas', banho: 'o banho', quarto: 'os botões do quarto' };

/** Onde começam os botões de baixo, com a gaveta aberta ou fechada; 0 quando não há nenhum. */
export function topoDosBotoes(): number {
  for (const s of ['#puxador', '#bandeja']) { const q = document.querySelector(s)?.getBoundingClientRect(); if (q && q.height > 20) return q.top; }
  return 0;
}

export function gaveta(m: Mesa) {
  const pe = $('footer'), bandeja = $('#bandeja'), b = document.createElement('button');
  b.id = 'puxador'; b.type = 'button'; b.setAttribute('aria-controls', 'bandeja'); b.innerHTML = '<span class="gv-fotos"></span><b>Comidas</b><i></i>';
  pe.prepend(b);
  let usa = false, aberta = false, some = 0, espera = CHAMA, de = 0, puxou = false, arrastando = false, sabe = conhece();

  const pinta = (): void => {
    pe.classList.toggle('gaveta', usa); pe.classList.toggle('fechada', usa && !aberta);
    b.setAttribute('aria-expanded', String(aberta)); b.setAttribute('aria-label', `${aberta ? 'Guardar' : 'Abrir'} ${NOME[m.onde()] ?? 'os botões'}`);
  };
  /** A barrinha escorrega do lugar antigo até o novo. */
  const escorrega = (y: number): void => { const d = y - b.getBoundingClientRect().top; if (Math.abs(d) > 2) b.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.25,1.2,.45,1)' }); };
  function abre(): void {
    if (!usa || aberta) return;
    clearTimeout(some); pe.classList.remove('guardando'); b.classList.remove('chama');
    const y = b.getBoundingClientRect().top; aberta = true; pinta(); escorrega(y); m.som.fx('vupt', 0.12, 1.3); m.mudou(true);
    if (!sabe && m.onde() === 'cozinha') { sabe = true; try { localStorage.setItem(JA, '1'); } catch { /* sem guardar: chama de novo outro dia */ } }
  }
  function fecha(): void {
    if (!usa || !aberta) return;
    aberta = false; espera = CHAMA; pe.classList.add('guardando'); b.setAttribute('aria-expanded', 'false');
    clearTimeout(some);
    some = window.setTimeout(() => { const y = b.getBoundingClientRect().top; pe.classList.remove('guardando'); pinta(); escorrega(y); m.mudou(false); }, 170);
  }
  /** As fotos da barrinha são as primeiras da fila: a criança vê o que tem lá dentro. */
  function arruma(): void {
    const l = m.onde(), antes = usa;
    usa = l === 'cozinha' || ((l === 'banho' || l === 'quarto') && m.livre() && m.sujeira() > 0);
    if (usa && !antes) aberta = false;
    if (!usa) { clearTimeout(some); aberta = false; pe.classList.remove('guardando'); }
    b.classList.toggle('comidas', l === 'cozinha');
    const fotos = [...bandeja.querySelectorAll<HTMLImageElement>(l === 'cozinha' ? '.item[data-comida] > img, :is(#b-cesta, #b-mama) > img' : '.item > img')].slice(0, 3).map((x) => x.getAttribute('src')!);
    const novo = fotos.map((f) => `<img src="${f}" alt="" draggable="false">`).join(''), q = b.querySelector('.gv-fotos')!;
    if (q.innerHTML !== novo) q.innerHTML = novo;
    if (!pe.classList.contains('guardando')) pinta();
  }
  /** Um pulinho: é aqui que fica a comida. */
  function chama(): void { espera = CHAMA; if (!usa || aberta) return; b.classList.remove('chama'); void b.offsetWidth; b.classList.add('chama'); }

  b.addEventListener('animationend', () => b.classList.remove('chama'));
  b.addEventListener('pointerdown', (ev) => { de = ev.clientY; arrastando = true; puxou = false; });
  b.addEventListener('pointermove', (ev) => { const d = ev.clientY - de; if (arrastando && !puxou && (aberta ? d > PUXAO : d < -PUXAO)) { puxou = true; if (aberta) fecha(); else abre(); } });
  for (const q of ['pointerup', 'pointercancel']) b.addEventListener(q, () => { arrastando = false; });
  b.addEventListener('click', () => { if (puxou) { puxou = false; return; } m.som.toque(); if (aberta) fecha(); else abre(); });
  // tocou fora das comidas: guarda
  addEventListener('pointerdown', (ev) => { if (aberta && m.onde() === 'cozinha' && !(ev.target as HTMLElement).closest?.('footer')) fecha(); }, true);

  return {
    arruma, abre, fecha, chama,
    /** Mudou de cômodo: a gaveta começa guardada. */
    chega(): void { usa = aberta = false; espera = 1.6; clearTimeout(some); pe.classList.remove('guardando'); },
    /** Este botão está guardado? Então quem mostra o caminho aponta para a barrinha. */
    guarda: (x: Element | null): boolean => usa && !aberta && !!x && bandeja.contains(x),
    passo(dt: number): void { if (usa && !aberta && m.onde() === 'cozinha' && (!sabe || m.quer()) && m.calma() && (espera -= dt) <= 0) chama(); },
    get aberta() { return aberta; }, get usa() { return usa; },
  };
}
