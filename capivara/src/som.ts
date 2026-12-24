import type { Ajustes } from './ajustes';

export type Canal = 'musica' | 'efeitos' | 'voz';
/** Trecho que se repete em cada música, em segundos (medido na gravação). */
const FAIXAS: Record<string, [number, number]> = {
  casa: [0.3031, 59.383], vila: [0.3004, 64.3], quintal: [0.3122, 51.74], mercado: [0.3, 60.3], escola: [0.3, 32.3],
  jogo: [0.2867, 45.62], igreja: [0.3, 56.9], quarto: [0.3, 76.3], banho: [0.3, 37.6551],
};
/** Música em 100% ainda fica abaixo da voz. */
const TETO: Record<Canal, number> = { musica: 0.3, efeitos: 1.25, voz: 1 };

/** Efeitos feitos na hora, vozes gravadas e a música de cada lugar. */
export class Som {
  private ctx: AudioContext | null = null;
  private canais!: Record<Canal, GainNode>;
  /** Abaixa a música enquanto alguém fala. */
  private fundo!: GainNode;
  private faixa = '';
  private tocando: { faixa: string; fonte: AudioBufferSourceNode; ganho: GainNode } | null = null;
  private pedido = 0;
  /** Hora em que a música começou, para o filme de abertura seguir o compasso. */
  private desde = -1;
  /** Quanto a música fica mais forte que o normal (na abertura). */
  private realce = 1;
  private calada = false;
  private parado = false;
  private vozes = new Map<string, Promise<AudioBuffer>>();
  private falando: AudioBufferSourceNode | null = null;

  constructor(readonly ajustes: Ajustes) {}

  destravar(): void {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      const novo = (para: AudioNode) => { const g = c.createGain(); g.connect(para); return g; };
      this.canais = { musica: novo(c.destination), efeitos: novo(c.destination), voz: novo(c.destination) };
      this.fundo = novo(this.canais.musica);
      this.regula();
    }
    if (this.ctx.state !== 'running') void this.ctx.resume();
    void this.troca();
  }

  /** Aplica os volumes das configurações. */
  regula(): void {
    if (!this.ctx) return;
    for (const c of ['musica', 'efeitos', 'voz'] as const) {
      const a = this.ajustes[c];
      // direto no valor: um canal em silêncio congela as mudanças graduais
      this.canais[c].gain.value = a.ligado ? (a.volume / 100) ** 1.5 * TETO[c] : 0;
    }
    if (!this.ajustes.voz.ligado) this.cala();
    void this.troca();
  }

  toca(faixa: string): void { this.faixa = faixa; void this.troca(); }

  /** Troca de música com uma passagem suave; a mesma música segue sem recomeçar. */
  private async troca(): Promise<void> {
    const c = this.ctx;
    if (!c) return;
    const quer = this.ajustes.musica.ligado && !this.calada ? this.faixa : '';
    const vez = ++this.pedido;
    if ((this.tocando?.faixa ?? '') === quer) return;
    let b: AudioBuffer | null = null;
    if (quer) {
      try { b = await c.decodeAudioData(await (await fetch(`./som/${quer}.mp3`)).arrayBuffer()); } catch { return; }
      if (vez !== this.pedido) return;
    }
    const velha = this.tocando;
    this.tocando = null;
    if (velha) {
      velha.ganho.gain.setTargetAtTime(0, c.currentTime, 0.18);
      velha.fonte.stop(c.currentTime + 1);
    }
    if (!b) return;
    const fonte = c.createBufferSource();
    const ganho = c.createGain();
    fonte.buffer = b;
    fonte.loop = true;
    [fonte.loopStart, fonte.loopEnd] = FAIXAS[quer] ?? [0, b.duration];
    ganho.gain.setValueAtTime(0, c.currentTime);
    ganho.gain.linearRampToValueAtTime(1, c.currentTime + 0.7);
    fonte.connect(ganho).connect(this.fundo);
    fonte.start(0, fonte.loopStart);
    this.desde = c.currentTime;
    this.tocando = { faixa: quer, fonte, ganho };
  }

  /** O aparelho já deixa tocar som sem ninguém ter encostado na tela? (no app sim, no navegador não) */
  async livre(): Promise<boolean> {
    this.destravar();
    await Promise.race([this.ctx!.resume(), new Promise((r) => setTimeout(r, 250))]);
    return this.ctx!.state === 'running';
  }
  /** Começa uma música e espera ela tocar (falso se a música estiver desligada). */
  async abre(faixa: string): Promise<boolean> {
    this.desde = -1;
    // se ela já tocava, volta para o começo
    this.tocando?.fonte.stop();
    this.tocando = null;
    this.faixa = faixa;
    await Promise.race([this.troca(), new Promise((r) => setTimeout(r, 2500))]);
    return this.relogio() >= 0;
  }
  destaque(k: number): void {
    this.realce = k;
    if (this.ctx) this.fundo.gain.setTargetAtTime(this.falando ? 0.3 * k : k, this.ctx.currentTime, k > 1 ? 0.05 : 0.5);
  }
  /** Segundos desde o começo da música, já com o atraso do alto-falante (-1 sem música). */
  relogio(): number {
    const c = this.ctx;
    return c && this.tocando && this.desde >= 0 ? Math.max(0, c.currentTime - this.desde - (c.outputLatency || 0)) : -1;
  }
  /** Deixa as falas prontas na memória, para saírem na hora certa. */
  prepara(...ids: string[]): Promise<unknown> { return this.ctx ? Promise.allSettled(ids.map((i) => this.busca(i))) : Promise.resolve(); }

  /** App fora da tela: para tudo. */
  pausa(sim: boolean): void {
    this.parado = sim;
    if (!this.ctx) return;
    if (sim) { this.cala(); void this.ctx.suspend(); } else void this.ctx.resume();
  }

  private pode(): AudioContext | null { return this.ctx && !this.parado && this.ajustes.efeitos.ligado ? this.ctx : null; }

  private nota(de: number, ate: number, dur: number, vol = 0.12, tipo: OscillatorType = 'sine', atraso = 0): void {
    const c = this.pode();
    if (!c) return;
    const t = c.currentTime + atraso;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(de, t);
    o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.canais.efeitos);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private chiado(dur: number, freq: number, vol: number, atraso = 0): void {
    const c = this.pode();
    if (!c) return;
    const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource();
    s.buffer = b;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = c.createGain();
    g.gain.value = vol;
    s.connect(f).connect(g).connect(this.canais.efeitos);
    s.start(c.currentTime + atraso);
  }

  private busca(id: string): Promise<AudioBuffer> {
    let p = this.vozes.get(id);
    if (!p) {
      const c = this.ctx!;
      p = fetch(`./voz/${id}.mp3`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b));
      p.catch(() => this.vozes.delete(id));
      this.vozes.set(id, p);
    }
    return p;
  }

  cala(): void {
    const f = this.falando;
    this.falando = null;
    try { f?.stop(); } catch { /* já tinha acabado */ }
    if (this.ctx) this.fundo.gain.setTargetAtTime(this.realce, this.ctx.currentTime, 0.25);
  }

  /** Fala uma frase gravada. Devolve a duração em segundos (0 se estiver mudo). */
  private vez = 0;
  /** `tom` acima de 1 deixa a voz mais fininha (bebê). */
  async diz(id: string, tom = 1): Promise<number> {
    const vez = ++this.vez;
    this.cala();
    if (!this.ajustes.voz.ligado || !this.ctx || this.ctx.state !== 'running') return 0;
    try {
      const b = await this.busca(id);
      if (vez !== this.vez || !this.ajustes.voz.ligado) return 0;
      const s = this.ctx.createBufferSource();
      s.buffer = b;
      s.playbackRate.value = tom;
      s.connect(this.canais.voz);
      s.onended = () => { if (this.falando === s) this.cala(); };
      this.falando = s;
      this.fundo.gain.setTargetAtTime(0.3 * this.realce, this.ctx.currentTime, 0.08);
      s.start();
      return b.duration / tom;
    } catch {
      return 0;
    }
  }

  /** Silencia só a música (na hora dos sininhos). */
  pausaMusica(sim: boolean): void { this.calada = sim; void this.troca(); }
  sino(f: number): void { this.nota(f, f, 1.1, 0.16); this.nota(f * 2.01, f * 2.01, 0.6, 0.05); this.nota(f * 3.02, f * 3.02, 0.25, 0.025); }
  /** Partida do carrinho, ou a campainha da bicicleta. */
  motor(bici: boolean): void {
    if (bici) { [0, 0.16].forEach((a) => this.nota(2100, 2050, 0.3, 0.06, 'sine', a)); return; }
    [0, 0.13].forEach((a) => this.nota(440, 430, 0.1, 0.08, 'triangle', a));
    this.nota(150, 330, 0.7, 0.05, 'triangle', 0.3);
  }
  toque(): void { this.nota(620, 860, 0.08, 0.07); }
  /** O assobio curtinho da capivara. */
  cuic(): void { this.nota(980, 1650, 0.11, 0.08); this.nota(1500, 1050, 0.13, 0.06, 'sine', 0.1); }
  /** Barriguinha roncando de fome. */
  ronco(): void { [0, 0.22, 0.5].forEach((a, i) => this.nota(150 + i * 25, 95, 0.26, 0.14, 'triangle', a)); }
  /** Arrotinho de quem comeu demais. */
  arroto(): void { this.nota(190, 120, 0.3, 0.14, 'sawtooth'); this.nota(130, 90, 0.16, 0.08, 'triangle', 0.24); }
  brilho(): void { [1568, 2093, 2637].forEach((f, i) => this.nota(f, f, 0.22, 0.04, 'sine', i * 0.07)); }
  mastiga(): void { for (let i = 0; i < 4; i++) this.chiado(0.07, 1900, 0.35, i * 0.28); }
  bolha(): void { this.nota(380 + Math.random() * 300, 900 + Math.random() * 400, 0.09, 0.05); }
  agua(): void { this.chiado(0.35, 2600, 0.12); }
  moeda(): void { this.nota(990, 990, 0.07, 0.07, 'triangle'); this.nota(1320, 1320, 0.16, 0.07, 'triangle', 0.07); }
  nao(): void { this.nota(320, 210, 0.2, 0.08, 'triangle'); }
  pulo(): void { this.nota(330, 720, 0.18, 0.07); }
  festa(): void { [523, 659, 784, 1047].forEach((f, i) => this.nota(f, f, 0.2, 0.08, 'triangle', i * 0.1)); }
  passarinho(): void { [[2500, 3300, 0], [3100, 2600, 0.13], [2700, 3500, 0.24]].forEach(([a, b, d]) => this.nota(a, b, 0.1, 0.022, 'sine', d)); }
  /** Laranja batendo na cabeça. */
  toing(): void { this.nota(880, 300, 0.16, 0.12, 'triangle'); this.nota(420, 700, 0.3, 0.06, 'sine', 0.1); }
  vento(dur: number): void { this.chiado(dur, 1500, 0.1); this.chiado(dur * 0.6, 2600, 0.06, dur * 0.15); }
  ai(): void { this.nota(520, 180, 0.28, 0.1, 'triangle'); }
}
