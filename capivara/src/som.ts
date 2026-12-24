/** Efeitos feitos na hora e a música de fundo. */
export class Som {
  ligado = true;
  private ctx: AudioContext | null = null;
  private musica = new Audio();
  private faixa = '';
  private vozes = new Map<string, Promise<AudioBuffer>>();
  private falando: AudioBufferSourceNode | null = null;

  constructor() {
    this.musica.loop = true;
    this.musica.volume = 0.28;
  }

  destravar(): void {
    this.ctx ??= new AudioContext();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.toca(this.faixa);
  }

  toca(faixa: string): void {
    if (faixa && faixa !== this.faixa) {
      this.faixa = faixa;
      this.musica.src = `./som/${faixa}.mp3`;
    }
    if (this.ligado && this.ctx && this.faixa) void this.musica.play().catch(() => undefined);
    else this.musica.pause();
  }

  liga(v: boolean): void {
    this.ligado = v;
    if (!v) this.cala();
    this.toca(this.faixa);
  }

  pausa(sim: boolean): void {
    if (sim) { this.musica.pause(); this.cala(); }
    else this.toca(this.faixa);
  }

  private nota(de: number, ate: number, dur: number, vol = 0.12, tipo: OscillatorType = 'sine', atraso = 0): void {
    if (!this.ligado || !this.ctx) return;
    const t = this.ctx.currentTime + atraso;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(de, t);
    o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private chiado(dur: number, freq: number, vol: number, atraso = 0): void {
    if (!this.ligado || !this.ctx) return;
    const c = this.ctx;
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
    s.connect(f).connect(g).connect(c.destination);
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
    this.musica.volume = 0.28;
  }

  /** Fala uma frase gravada. Devolve a duração em segundos (0 se estiver mudo). */
  private vez = 0;
  async diz(id: string): Promise<number> {
    const vez = ++this.vez;
    this.cala();
    if (!this.ligado || !this.ctx || this.ctx.state !== 'running') return 0;
    try {
      const b = await this.busca(id);
      if (vez !== this.vez || !this.ligado) return 0;
      const s = this.ctx.createBufferSource();
      s.buffer = b;
      s.connect(this.ctx.destination);
      s.onended = () => { if (this.falando === s) this.cala(); };
      this.falando = s;
      this.musica.volume = 0.08;
      s.start();
      return b.duration;
    } catch {
      return 0;
    }
  }

  pausaMusica(sim: boolean): void { if (sim) this.musica.pause(); else this.toca(this.faixa); }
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
  mastiga(): void { for (let i = 0; i < 4; i++) this.chiado(0.07, 1900, 0.35, i * 0.28); }
  bolha(): void { this.nota(380 + Math.random() * 300, 900 + Math.random() * 400, 0.09, 0.05); }
  agua(): void { this.chiado(0.35, 2600, 0.12); }
  moeda(): void { this.nota(990, 990, 0.07, 0.07, 'triangle'); this.nota(1320, 1320, 0.16, 0.07, 'triangle', 0.07); }
  nao(): void { this.nota(320, 210, 0.2, 0.08, 'triangle'); }
  pulo(): void { this.nota(330, 720, 0.18, 0.07); }
  festa(): void { [523, 659, 784, 1047].forEach((f, i) => this.nota(f, f, 0.2, 0.08, 'triangle', i * 0.1)); }
  ai(): void { this.nota(520, 180, 0.28, 0.1, 'triangle'); }
}
