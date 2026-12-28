/**
 * A máquina de fotos: ela faz pose, "3, 2, 1, xis!", a foto ganha moldura e fica no álbum deste aparelho.
 * Nada sai daqui sozinho: para mandar para alguém, um adulto precisa abrir a porta.
 */
import type { Capivara } from './capivara';
import type { Lugar } from './cenarios';
import { noBanco } from './cofre';
import type { Estado } from './dados';
import type { Obra } from './festas/obra';
import { I } from './icones';
import { porta } from './pais';
import type { Som } from './som';
import { saco } from './variar';
import './xis.css';

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const L = 1080, A = 1350, CABEM = 30;
export interface Mesa {
  e: Estado; som: Som; capi: Capivara; amigos: Capivara[]; perfil(): string; perfis(): string[]; onde(): Lugar;
  /** Pode tirar agora? */
  livre(): boolean;
  /** Desenha o que a câmera do jogo está vendo, neste tamanho. */
  tira(l: number, a: number, /** De ponta a ponta da tela, sem chegar mais perto. */ tudo?: boolean): HTMLCanvasElement;
  fala(id: string): void; aviso(t: string): void; fechaJanela(): void; umaVez(q: string): boolean; premio(q: number): void;
}
/** Onde ela está, para escrever na foto. */
const ONDE: Partial<Record<Lugar, string>> = { cozinha: 'na cozinha', banho: 'no banho', quarto: 'no quarto', quintal: 'no quintal', horta: 'na horta', vila: 'na cidade', medico: 'no consultório', igreja: 'na igreja', escola: 'na escola', mercado: 'no mercado', parque: 'no parquinho', academia: 'na academia', praia: 'na praia', shopping: 'no shopping' };
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/** Molduras: fundo, letra e o desenho dos cantos. */
const MOLDURAS = [
  { id: 'creme', cor: '#fff3d6', letra: '#4a2c1a', borda: '#4a2c1a', enfeite: 'coracao', tom: '#f0668a' },
  { id: 'roxo', cor: '#8a5bd1', letra: '#fff3d6', borda: '#4a2c1a', enfeite: 'estrela', tom: '#ffd45c' },
  { id: 'mar', cor: '#63c2d8', letra: '#ffffff', borda: '#1f4c63', enfeite: 'onda', tom: '#ffffff' },
  { id: 'flor', cor: '#a9d873', letra: '#33491a', borda: '#33491a', enfeite: 'flor', tom: '#ffffff' },
] as const;
type Moldura = (typeof MOLDURAS)[number];
interface Guardada { id: string; quando: number; foto: Blob }
const POSES = ['acena', 'comemora', 'palmas', 'danca'] as const;

function enfeite(c: CanvasRenderingContext2D, q: Moldura, x: number, y: number, t: number, gira: number): void {
  c.save(); c.translate(x, y); c.rotate(gira); c.fillStyle = q.tom; c.strokeStyle = q.borda; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath();
  if (q.enfeite === 'coracao') { c.moveTo(0, t * 0.8); c.bezierCurveTo(-t * 1.5, -t * 0.2, -t * 0.7, -t * 1.2, 0, -t * 0.4); c.bezierCurveTo(t * 0.7, -t * 1.2, t * 1.5, -t * 0.2, 0, t * 0.8); }
  else if (q.enfeite === 'estrela') { for (let i = 0; i < 10; i++) { const r = i % 2 ? t * 0.48 : t, a = (i / 10) * Math.PI * 2 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }
  else if (q.enfeite === 'onda') { c.arc(-t * 0.7, 0, t * 0.5, Math.PI, 0); c.arc(t * 0.3, 0, t * 0.5, Math.PI, 0); c.lineTo(t * 0.8, t * 0.45); c.lineTo(-t * 1.2, t * 0.45); c.closePath(); }
  else { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; c.moveTo(Math.cos(a) * t * 0.5 + t * 0.42, Math.sin(a) * t * 0.5); c.arc(Math.cos(a) * t * 0.5, Math.sin(a) * t * 0.5, t * 0.42, 0, Math.PI * 2); } }
  c.stroke(); c.fill();
  if (q.enfeite === 'flor') { c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(0, 0, t * 0.34, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
function redondo(c: CanvasRenderingContext2D, x: number, y: number, l: number, a: number, r: number): void { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + l, y, x + l, y + a, r); c.arcTo(x + l, y + a, x, y + a, r); c.arcTo(x, y + a, x, y, r); c.arcTo(x, y, x + l, y, r); c.closePath(); }

/** Maquininha de brinquedo, para o botão. */
export function maquininha(o: Obra): void {
  o.cor(0x63c2d8, 0.45).cubo(1.5, 0.95, 0.5, 0, 0, 0, 0, 0, 0, 0.16).cor(0xfff3d6, 0.5).cubo(1.54, 0.3, 0.52, 0, 0.32, 0, 0, 0, 0, 0.06);
  o.cor(0xf0668a, 0.45).cubo(0.34, 0.2, 0.3, -0.48, 0.9, 0, 0, 0, 0, 0.07).cor(0xffd45c, 0.35).cubo(0.42, 0.24, 0.32, 0.3, 0.88, 0, 0, 0, 0, 0.06).cor(0xffffff, 0.2).cubo(0.3, 0.13, 0.05, 0.3, 0.935, 0.16, 0, 0, 0, 0.02);
  o.cor(0x4a2c1a, 0.5).tubo(0.4, 0.42, 0.2, 0, 0.47, 0.2, Math.PI / 2, 0, 0, 30).cor(0xfff3d6, 0.4).aro(0.34, 0.055, 0, 0.47, 0.41).cor(0x3a5a9a, 0.12).bola(0.31, 0, 0.47, 0.36, 1, 1, 0.5, 0, 0, 0, 26).cor(0xffffff, 0.15).bola(0.08, -0.11, 0.59, 0.5, 1, 0.8, 0.4, 0, 0, 0.5, 12);
}

export function xis(m: Mesa) {
  const { e, som } = m;
  let tirando = false, crua: HTMLCanvasElement | null = null, moldura = 0, pronta: Blob | null = null, atual = '', legenda = '';
  $('#ui').insertAdjacentHTML('beforeend', '<button class="redondo" id="b-xis" aria-label="Tirar foto"><img src="./fotos/q_camera.webp" alt=""></button><div id="xis-conta" aria-live="assertive"></div>');
  $('#b-xis').onclick = () => { som.toque(); void tira(); };
  const chave = (id = '') => `foto.${m.perfil()}.${id}`;
  const lista = async (): Promise<string[]> => { try { return ((await noBanco('readonly', (s) => s.getAllKeys())) as string[]).filter((k) => typeof k === 'string' && k.startsWith(chave())).sort().reverse(); } catch { return []; } };
  const pega = async (k: string): Promise<Guardada | null> => { try { return ((await noBanco('readonly', (s) => s.get(k))) as Guardada | undefined) ?? null; } catch { return null; } };
  const apaga = async (k: string): Promise<void> => { try { await noBanco('readwrite', (s) => s.delete(k)); } catch { /* já foi */ } };
  /** Conta excluída de vez: as fotos dela também vão embora. */
  async function limpa(): Promise<void> {
    try { const vale = m.perfis(); for (const k of (await noBanco('readonly', (s) => s.getAllKeys())) as string[]) if (typeof k === 'string' && k.startsWith('foto.') && !vale.includes(k.split('.')[1])) await apaga(k); } catch { /* sem álbum */ }
  }
  setTimeout(() => void limpa(), 9000);

  /** Foto dentro da moldura, com o nome, o lugar e o dia. */
  function revela(): HTMLCanvasElement {
    const q = MOLDURAS[moldura], t = document.createElement('canvas'); t.width = L; t.height = A;
    const c = t.getContext('2d')!, M = 46, alto = A - 236;
    c.fillStyle = q.cor; c.fillRect(0, 0, L, A);
    c.save(); redondo(c, M, M, L - M * 2, alto, 46); c.clip(); c.drawImage(crua!, M, M, L - M * 2, alto); c.restore();
    redondo(c, M, M, L - M * 2, alto, 46); c.lineWidth = 9; c.strokeStyle = q.borda; c.stroke();
    for (const [x, y, tam, g] of [[M + 14, M + 18, 44, -0.4], [L - M - 12, M + 22, 36, 0.35], [L - M - 24, M + alto - 14, 46, 0.2], [M + 16, M + alto - 10, 34, -0.2]]) enfeite(c, q, x, y, tam, g);
    c.fillStyle = q.letra; c.textAlign = 'center'; c.textBaseline = 'middle';
    const d = new Date(), nome = legenda || `${e.nome} ${ONDE[m.onde()] ?? ''}`.trim();
    let f = 74; do { c.font = `400 ${f}px 'Lilita One'`; f -= 4; } while (c.measureText(nome).width > L - 130 && f > 34);
    c.fillText(nome, L / 2, A - 122);
    c.font = "400 36px 'Lilita One'"; c.globalAlpha = 0.8; c.fillText(`${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`, L / 2, A - 58);
    return t;
  }
  const blob = (t: HTMLCanvasElement) => new Promise<Blob | null>((r) => t.toBlob(r, 'image/jpeg', 0.9));
  async function guarda(): Promise<void> {
    const b = pronta = await blob(revela());
    if (!b) return;
    atual ||= chave(String(Date.now()));
    try {
      await noBanco('readwrite', (s) => s.put({ id: atual, quando: Date.now(), foto: b } satisfies Guardada, atual));
      for (const k of (await lista()).slice(CABEM)) await apaga(k);
    } catch { /* navegação privada: vale só agora */ }
  }

  /** `ja`: a festa de uma brincadeira pediu a foto, mesmo com ela ocupada. */
  async function tira(ja = false): Promise<void> {
    if (tirando) return;
    tirando = true; legenda = '';
    // ela ainda está entrando ou terminando um gesto: a foto sai assim que der, sem precisar tocar de novo
    for (let i = 0; !ja && !m.livre(); i++) { if (i > 40) { tirando = false; return; } await new Promise((r) => setTimeout(r, 120)); }
    document.body.classList.add('no-xis');
    const conta = $('#xis-conta'), todos = [m.capi, ...m.amigos], humor = todos.map((c) => c.humor);
    try {
      m.fala('foto_xis');
      for (const c of todos) { c.humor = 'feliz'; c.olhar.set(0, 0); }
      const pose = saco('pose', POSES);
      for (const n of [3, 2, 1]) {
        conta.innerHTML = `<b>${n}</b>`;
        som.bolha();
        if (n === 1) for (const c of todos) { if (pose === 'acena') c.acenar(); else c.agir(pose); }
        await new Promise((r) => setTimeout(r, n === 1 ? 720 : 640));
      }
      conta.innerHTML = '<i></i>';
      som.faz('foto');
      crua = m.tira(L - 92, A - 236);
      atual = ''; moldura = saco('moldura', ['0', '1', '2', '3']).charCodeAt(0) - 48;
      await guarda();
      if (m.umaVez('foto')) m.premio(1);
      mostra();
    } finally {
      todos.forEach((c, i) => { c.humor = humor[i]; });
      tirando = false;
      document.body.classList.remove('no-xis');
      setTimeout(() => { conta.innerHTML = ''; }, 450);
    }
  }
  function cartao(html: string): HTMLElement { const j = $('#janela'); j.className = 'on xis'; j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>${html}</div>`; j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); }; return j; }
  /** A foto que acabou de sair, com as molduras. */
  function mostra(): void {
    const j = cartao(`<div class="revelada"></div><div class="molduras" role="group" aria-label="Moldura">${MOLDURAS.map((q, i) => `<button data-q="${i}" aria-label="Moldura ${i + 1}" style="background:${q.cor}"></button>`).join('')}</div>
      <div class="dupla-de-botoes"><button class="acao" id="x-album"><span>Álbum</span></button><button class="acao verde" id="x-manda"><span>Mandar</span></button></div>`);
    const pinta = () => { j.querySelector('.revelada')!.replaceChildren(revela()); j.querySelectorAll<HTMLElement>('[data-q]').forEach((b) => b.classList.toggle('esta', Number(b.dataset.q) === moldura)); };
    j.querySelectorAll<HTMLElement>('[data-q]').forEach((b) => { b.onclick = () => { som.toque(); moldura = Number(b.dataset.q); pinta(); void guarda(); }; });
    j.querySelector<HTMLElement>('#x-album')!.onclick = () => { som.toque(); void album(); };
    j.querySelector<HTMLElement>('#x-manda')!.onclick = () => { som.toque(); if (pronta) manda(pronta, mostra); };
    pinta();
  }
  async function album(): Promise<void> {
    const l = (await Promise.all((await lista()).map(pega))).filter((x): x is Guardada => !!x?.foto);
    const j = cartao(`<h2>Minhas fotos</h2>${l.length ? `<div class="fotos">${l.map((_, i) => `<button data-f="${i}" aria-label="Foto ${i + 1}"><img alt=""></button>`).join('')}</div>` : '<p>Ainda não tem foto aqui.</p>'}<button class="acao verde" id="x-tira"><span>Tirar foto</span></button>`);
    j.querySelectorAll<HTMLElement>('[data-f]').forEach((b) => { const x = l[Number(b.dataset.f)], img = b.querySelector('img')!, u = URL.createObjectURL(x.foto); img.onload = () => URL.revokeObjectURL(u); img.src = u; b.onclick = () => { som.toque(); uma(x); }; });
    j.querySelector<HTMLElement>('#x-tira')!.onclick = () => { m.fechaJanela(); void tira(); };
  }
  function uma(x: Guardada): void {
    const u = URL.createObjectURL(x.foto), j = cartao(`<div class="revelada"><img src="${u}" alt="Foto"></div><div class="dupla-de-botoes"><button class="acao vermelho" id="x-apaga"><span>Apagar</span></button><button class="acao verde" id="x-manda"><span>Mandar</span></button></div><button class="texto" id="x-volta">Voltar ao álbum</button>`);
    j.querySelector<HTMLElement>('#x-volta')!.onclick = () => { som.toque(); void album(); };
    j.querySelector<HTMLElement>('#x-manda')!.onclick = () => { som.toque(); manda(x.foto, () => uma(x)); };
    const b = j.querySelector<HTMLElement>('#x-apaga')!;
    b.onclick = () => { som.toque(); if (!b.classList.contains('certeza')) { b.classList.add('certeza'); b.querySelector('span')!.textContent = 'Apagar mesmo?'; return; } som.faz('apaga'); void apaga(x.id).then(album); };
  }
  /** Mandar para alguém é com um adulto: ele abre a porta e escolhe para onde vai (ou guarda no celular). */
  function manda(b: Blob, volta: () => void): void {
    porta({ som, titulo: 'Mandar a foto', texto: 'Quem manda é um adulto.', volta, segue: () => {
      const j = cartao(`<div class="revelada"><img alt="Foto"></div><button class="acao verde" id="x-vai"><span>Mandar ou guardar</span></button>`), u = URL.createObjectURL(b);
      j.querySelector('img')!.src = u;
      j.querySelector<HTMLElement>('#x-vai')!.onclick = async () => {
        som.toque();
        if (await entrega(b)) { m.aviso('Prontinho!'); volta(); }
      };
    } });
  }
  async function entrega(b: Blob): Promise<boolean> {
    const nome = `capibara-${new Date().toISOString().slice(0, 10)}.jpg`, f = new File([b], nome, { type: 'image/jpeg' });
    const app = (window as { aparelho?: { foto?(nome: string, dados: string): void } }).aparelho; // dentro dos aplicativos das lojas
    if (app) {
      if (!app.foto) { m.aviso('Atualize o jogo para mandar fotos.'); return false; }
      const d = await new Promise<string>((r) => { const l = new FileReader(); l.onload = () => r(String(l.result).split(',')[1]); l.readAsDataURL(b); });
      app.foto(nome, d); return true;
    }
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (x) { if ((x as Error).name === 'AbortError') return false; } }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: nome });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return true;
  }
  /** A festa de aniversário já fez a pose: fotografa, guarda no álbum e devolve a figura para o cartão do fim. */
  function festa(escrito: string): string { legenda = escrito; crua = m.tira(L - 92, A - 236, true); atual = ''; moldura = saco('moldura', ['0', '1', '2', '3']).charCodeAt(0) - 48; void guarda(); return revela().toDataURL('image/jpeg', 0.85); }
  return { tira, festa, album, lista, get tirando() { return tirando; } };
}
