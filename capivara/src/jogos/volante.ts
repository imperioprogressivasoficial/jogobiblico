/** Como a criança dirige: arrastando o dedo (de qualquer lugar da tela), apertando duas setas ou inclinando o celular. Serve para todo jogo de carro. */
import { mudaOpcao, opcoes, treme } from '../opcoes';
import type { Dedo, Palco } from './nucleo';

export type Modo = 'dedo' | 'setas' | 'inclina';
export const MODOS: readonly Modo[] = ['dedo', 'setas', 'inclina'];
/** Nos testes automáticos ninguém responde: só pergunta com `&volante` no endereço. */
const Q = new URLSearchParams(location.search), PERGUNTA = !Q.has('teste') || Q.has('volante');
const limita = (x: number, a: number) => Math.min(a, Math.max(-a, x));

/* ---------- o celular inclinado ---------- */
type Sensor = { requestPermission?(): Promise<string> };
const sensor = (): Sensor | undefined => (window as unknown as { DeviceOrientationEvent?: Sensor }).DeviceOrientationEvent;
/** O aparelho deixou usar o sensor nesta visita? No iPhone é preciso pedir a cada vez, num toque. */
let deixou = false;
let lado = 0, quando = 0, ouvindo = false;
/** O quanto o celular está tombado para a direita na mão da criança (-1 a 1), com ele em pé, deitado na mesa ou de lado. */
const ouve = (ev: Event): void => {
  const { beta, gamma } = ev as DeviceOrientationEvent;
  if (beta === null || gamma === null) return;
  const b = (beta * Math.PI) / 180, g = (gamma * Math.PI) / 180, a = ((screen.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0) * Math.PI) / 180;
  lado = Math.cos(b) * Math.sin(g) * Math.cos(a) + Math.sin(b) * Math.sin(a); quando = performance.now();
};
const liga = () => { if (!ouvindo) { ouvindo = true; addEventListener('deviceorientation', ouve); } };
/** Só celular e tablet inclinam. */
export const temInclina = (): boolean => !!sensor() && matchMedia('(pointer: coarse)').matches;
/** Pede para usar o sensor; precisa ser chamado dentro de um toque. Diz se ele respondeu de verdade. */
export async function pedeInclina(): Promise<boolean> {
  const s = sensor(); if (!s) return false;
  try { if (s.requestPermission && !deixou && (await s.requestPermission()) !== 'granted') return false; } catch { return false; }
  deixou = true; liga();
  for (let i = 0; i < 15 && performance.now() - quando > 400; i++) await new Promise((r) => setTimeout(r, 80));
  return performance.now() - quando < 500;
}

/* ---------- a escolha ---------- */
const FIGURA: Record<Modo, string> = {
  dedo: '<svg viewBox="0 0 120 90" aria-hidden="true"><path class="via" d="M14 74h92"/><path class="seta" d="M26 74 14 74m0 0 8-8m-8 8 8 8M106 74l-8-8m8 8-8 8"/><g class="anda"><path class="mao" d="M52 62V22c0-9 13-9 13 0v20l17 4c7 2 9 6 8 13l-3 13H55L41 58c-4-7 5-11 11 4Z"/></g></svg>',
  setas: '<svg viewBox="0 0 120 90" aria-hidden="true"><g class="aperta"><circle class="bola" cx="32" cy="46" r="26"/><path class="ponta" d="M40 32 24 46l16 14Z"/></g><g class="aperta dois"><circle class="bola" cx="88" cy="46" r="26"/><path class="ponta" d="M80 32l16 14-16 14Z"/></g></svg>',
  inclina: '<svg viewBox="0 0 120 90" aria-hidden="true"><path class="seta" d="M18 34c4-12 12-18 22-20m-22 20-3-11m3 11 10-5M102 34c-4-12-12-18-22-20m22 20 3-11m-3 11-10-5"/><g class="tomba"><rect class="fone" x="42" y="16" width="36" height="62" rx="8"/><rect class="vidro" x="47" y="23" width="26" height="46" rx="3"/></g></svg>',
};
export const NOMES: Record<Modo, string> = { dedo: 'Dedo', setas: 'Setas', inclina: 'Inclinar' };
/** A telinha com os três jeitos. Devolve como fechá-la sem escolher. */
export function escolheVolante(p: Palco, pronto: (m: Modo) => void): () => void {
  const o = document.createElement('div'); o.id = 'volantes';
  o.innerHTML = `<div><h2>Como você quer dirigir?</h2>${MODOS.filter((m) => m !== 'inclina' || temInclina()).map((m) => `<button data-v="${m}" aria-pressed="${opcoes.volante === m}">${FIGURA[m]}<b>${NOMES[m]}</b></button>`).join('')}<p role="status"></p></div>`;
  const fecha = () => o.remove();
  o.querySelectorAll<HTMLElement>('[data-v]').forEach((b) => { b.onclick = async () => {
    const m = b.dataset.v as Modo; p.m.som.toque();
    if (m === 'inclina') {
      o.classList.add('espera'); const deu = await pedeInclina(); if (!o.isConnected) return;
      o.classList.remove('espera');
      if (!deu) { o.querySelector('p')!.textContent = 'Este aparelho não sente a inclinação. Escolha outro jeito!'; b.hidden = true; return; }
    }
    mudaOpcao('volante', m); fecha(); pronto(m);
  }; });
  document.querySelector('#ui')!.append(o);
  return fecha;
}

/* ---------- o volante ---------- */
export class Volante {
  /** O jogo fica parado enquanto a criança escolhe. */
  parado = false;
  /** Já dirigiu sozinha um pouquinho? Então a mãozinha não precisa mais ensinar. */
  mexeu = false;
  private modo: Modo;
  private readonly setas: HTMLButtonElement[] = [];
  private readonly troca = document.createElement('button');
  private aperta = 0;
  private forca = 0;
  private zero: number | null = null;
  private macio = 0;
  private de: { x: number; a: number; t: number; andou: boolean } | null = null;
  private fecha: (() => void) | null = null;
  /** `beira` é até onde o carro vai; `passo`, a distância de uma faixa à outra. `trava` é o jogo que não pode parar (em dupla). */
  constructor(private readonly p: Palco, private readonly beira: number, private readonly faixa: number, private readonly trava = false) {
    this.modo = opcoes.volante || 'dedo';
    if (this.modo === 'inclina' && (!temInclina() || (sensor()?.requestPermission && !deixou && trava))) this.modo = 'dedo';
    for (const l of [-1, 1]) {
      const b = document.createElement('button'); b.className = `vseta fora ${l < 0 ? 'esq' : 'dir'}`; b.setAttribute('aria-label', l < 0 ? 'Esquerda' : 'Direita');
      b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M62 18 28 50l34 32Z"/></svg>';
      b.onpointerdown = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } this.aperta = l; this.forca = 0; this.mexeu = true; b.classList.add('on'); treme(8); };
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove('on'); if (this.aperta === l) this.aperta = 0; };
      b.oncontextmenu = (e) => e.preventDefault();
      this.setas.push(b);
    }
    this.troca.id = 'vtroca'; this.troca.className = 'fora'; this.troca.setAttribute('aria-label', 'Mudar o jeito de dirigir');
    this.troca.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="36"/><path d="M16 46h68M50 54v32"/><circle class="meio" cx="50" cy="50" r="10"/></svg>';
    this.troca.onclick = () => { p.m.som.toque(); this.escolhe(); };
    document.querySelector('#ui')!.append(...this.setas, this.troca);
    // da primeira vez ela pergunta; no iPhone, inclinar pede licença a cada visita
    if (!trava && PERGUNTA && (!opcoes.volante || (this.modo === 'inclina' && !!sensor()?.requestPermission && !deixou))) this.escolhe();
    else if (this.modo === 'inclina') liga();
    this.arruma();
  }
  private escolhe(): void {
    if (this.trava || this.fecha) return;
    this.parado = true; this.aperta = 0; this.de = null; this.p.mao(null);
    this.fecha = escolheVolante(this.p, (m) => { this.modo = m; this.fecha = null; this.parado = false; this.zero = null; this.macio = 0; this.arruma(); this.depois?.(); this.depois = null; });
  }
  private pronto = false;
  /** A mãozinha de arrastar só serve para quem dirige com o dedo e ainda não dirigiu. */
  get mao(): boolean { return this.modo === 'dedo' && !this.mexeu && !this.parado; }
  /** Ela explica o jeito escolhido, assim que houver um. */
  ensina(arrastar: string): void {
    if (this.parado) { this.depois = () => this.ensina(arrastar); return; }
    this.p.fala(this.modo === 'dedo' ? arrastar : this.modo === 'setas' ? 'j_vol_setas' : 'j_vol_inclina');
  }
  private depois: (() => void) | null = null;
  /** Mostra (ou guarda) os botões: só enquanto dá para dirigir. */
  mostra(sim: boolean): void { if (sim === this.pronto) return; this.pronto = sim; if (!sim) { this.aperta = 0; this.de = null; } this.arruma(); }
  private arruma(): void {
    for (const b of this.setas) { b.classList.toggle('fora', !this.pronto || this.modo !== 'setas'); b.classList.remove('on'); }
    this.troca.classList.toggle('fora', !this.pronto || this.trava);
    document.body.classList.toggle('com-setas', this.modo === 'setas');
  }
  /** Um dedo na tela: arrastar leva o carro junto, de onde ele estiver; um toque rápido num lado muda de faixa. */
  dedo(tipo: string, d: Dedo, alvo: number, x: number): number {
    if (this.modo === 'setas' && this.aperta) return alvo;
    const L = this.p.m.medida.l;
    if (tipo === 'desce') { this.de = { x: d.x, a: x, t: performance.now(), andou: false }; return alvo; }
    const q = this.de; if (!q) return alvo;
    if (tipo === 'sobe') {
      this.de = null;
      if (!q.andou && performance.now() - q.t < 280) { const l = d.x < L * 0.42 ? -1 : d.x > L * 0.58 ? 1 : 0; if (l) { this.mexeu = true; return limita(alvo + l * this.faixa, this.beira); } }
      return alvo;
    }
    const dx = d.x - q.x; if (!q.andou && Math.abs(dx) < 6) return alvo;
    q.andou = this.mexeu = true;
    // pouco mais de um terço da tela leva de uma beirada à outra; quem passa da beirada volta na mesma hora
    const vai = q.a + (dx / Math.min(L, 520)) * this.beira * 5.2, ate = limita(vai, this.beira);
    if (vai !== ate) q.x = d.x - ((ate - q.a) / (this.beira * 5.2)) * Math.min(L, 520);
    return ate;
  }
  /** Para onde o carro deve ir agora: setas e inclinação mandam a cada instante; o dedo já deixou o alvo pronto. */
  passo(dt: number, alvo: number, x: number): number {
    if (this.aperta) { this.forca = Math.min(1, this.forca + dt * 2.4); return limita(x + this.aperta * (0.2 + this.forca * 0.66), this.beira); }
    if (this.modo !== 'inclina' || performance.now() - quando > 1200) return alvo;
    // o jeito que ela segura vira o meio; passou de uns 20 graus, o carro já está na beirada
    if (this.zero === null) this.zero = limita(lado, 0.22); else this.zero += (limita(lado, 0.22) - this.zero) * Math.min(1, dt * 0.05);
    const q = lado - this.zero, s = Math.abs(q) < 0.035 ? 0 : (Math.abs(q) - 0.035) / 0.3;
    this.macio += (Math.sign(q) * Math.min(1, s) - this.macio) * Math.min(1, dt * 12);
    if (Math.abs(this.macio) > 0.3) this.mexeu = true;
    return limita(this.macio * this.beira * 1.05, this.beira);
  }
  acaba(): void { this.fecha?.(); for (const b of this.setas) b.remove(); this.troca.remove(); document.body.classList.remove('com-setas'); }
}
