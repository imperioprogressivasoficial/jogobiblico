import type { Ajustes } from './ajustes';

export type Canal = 'musica' | 'efeitos' | 'voz';
/** Trecho que se repete em cada música, em segundos (medido na gravação). */
const FAIXAS: Record<string, [number, number]> = {
  casa: [0.3031, 59.383], vila: [0.3004, 64.3], quintal: [0.3122, 51.74], mercado: [0.3, 60.3], escola: [0.3, 32.3],
  jogo: [0.2867, 45.62], igreja: [0.3, 56.9], quarto: [0.3, 76.3], banho: [0.3, 37.6551],
};
/** Música em 100% ainda fica abaixo da voz. */
const TETO: Record<Canal, number> = { musica: 0.3, efeitos: 1, voz: 1 };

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
  private gravados = new Map<string, Promise<AudioBuffer>>();

  constructor(readonly ajustes: Ajustes) {}

  destravar(): void {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      const novo = (para: AudioNode) => { const g = c.createGain(); g.connect(para); return g; };
      // trava de segurança: mesmo com tudo tocando junto, o som não estoura
      const trava = c.createDynamicsCompressor();
      Object.entries({ threshold: -8, knee: 6, ratio: 12, attack: 0.003, release: 0.2 }).forEach(([k, v]) => { (trava[k as 'ratio'] as AudioParam).value = v; });
      trava.connect(c.destination);
      this.canais = { musica: novo(trava), efeitos: novo(trava), voz: novo(trava) };
      this.fundo = novo(this.canais.musica);
      this.regula();
      setTimeout(() => this.aquece('croc1', 'croc2', 'croc3', 'folha1', 'folha2', 'mole1', 'mole2', 'suco', 'chupa', 'lambe', 'engole', 'ronca', 'arroto', 'cesta', 'agua1', 'agua2', 'agua3', 'chuveiro', 'esponja', 'bolhas', 'mato1', 'mato2', 'sopro', 'estrelas', 'carro', 'desce'), 1200);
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
      try { b = await c.decodeAudioData(await this.arquivo(`./som/${quer}.mp3`)); } catch { return; }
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
  private cedo = new Map<string, Promise<ArrayBuffer>>();
  /** Começa a baixar antes de a criança tocar na tela (só depois do toque o celular deixa ter som). */
  adianta(...urls: string[]): void { for (const u of urls) { const p = fetch(u).then((r) => r.arrayBuffer()); p.catch(() => this.cedo.delete(u)); this.cedo.set(u, p); } }
  private arquivo(u: string): Promise<ArrayBuffer> {
    const p = this.cedo.get(u);
    this.cedo.delete(u);
    return p ?? fetch(u).then((r) => r.arrayBuffer());
  }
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

  private grava(n: string): Promise<AudioBuffer> {
    let p = this.gravados.get(n);
    if (!p) {
      const c = this.ctx!;
      p = fetch(`./som/fx/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b));
      p.catch(() => this.gravados.delete(n));
      this.gravados.set(n, p);
    }
    return p;
  }
  /** Busca os efeitos gravados antes da hora. */
  aquece(...n: string[]): void { if (this.ctx) for (const x of n) void this.grava(x).catch(() => 0); }
  /** Toca um efeito gravado. Se ele demorar a chegar, fica para a próxima. */
  fx(n: string, vol = 1, tom = 1, atraso = 0): void {
    const c = this.pode();
    if (!c) return;
    const hora = c.currentTime + atraso;
    void this.grava(n).then((b) => {
      if (c.currentTime > hora + 0.3 || !this.pode()) return;
      const s = c.createBufferSource();
      const g = c.createGain();
      s.buffer = b;
      s.playbackRate.value = tom;
      g.gain.value = vol;
      s.connect(g).connect(this.canais.efeitos);
      s.start(Math.max(hora, c.currentTime));
    }).catch(() => 0);
  }

  private lacos = new Map<string, { s: AudioBufferSourceNode; g: GainNode }>();
  /** Som contínuo (o chuveirinho): liga e desliga com suavidade. */
  continuo(n: string, liga: boolean, vol = 0.7): void {
    const c = this.pode();
    const l = this.lacos.get(n);
    if (!liga || !c) {
      if (l?.s.buffer && this.ctx) { l.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08); l.s.stop(this.ctx.currentTime + 0.5); }
      this.lacos.delete(n);
      return;
    }
    if (l) return;
    const s = c.createBufferSource();
    const g = c.createGain();
    this.lacos.set(n, { s, g });
    void this.grava(n).then((b) => {
      if (this.lacos.get(n)?.s !== s) return;
      s.buffer = b;
      s.loop = true;
      [s.loopStart, s.loopEnd] = [0.25, b.duration - 0.35];
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.15);
      s.connect(g).connect(this.canais.efeitos);
      s.start(0, 0.25);
    }).catch(() => this.lacos.delete(n));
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
      p = this.arquivo(`./voz/${id}.mp3`).then((b) => c.decodeAudioData(b));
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
    this.fx('carro', 0.7, 1, 0.25);
  }
  toque(): void { this.nota(620, 860, 0.08, 0.07); }
  /** O assobio curtinho da capivara. */
  cuic(): void { this.nota(980, 1650, 0.11, 0.08); this.nota(1500, 1050, 0.13, 0.06, 'sine', 0.1); }
  /** Barriguinha roncando de fome. */
  ronco(): void { this.fx('ronca', 0.9); }
  /** Arrotinho de quem comeu demais. */
  arroto(): void { this.fx('arroto', 0.8); }
  brilho(): void { [1568, 2093, 2637].forEach((f, i) => this.nota(f, f, 0.22, 0.04, 'sine', i * 0.07)); }
  /** Uma dentada, com o som da comida: crocante, folha, suculenta, macia ou gelada. */
  morde(tipo: string, n: number): void {
    const v = 0.96 + Math.random() * 0.1;
    if (tipo === 'croc') this.fx(`croc${(n % 3) + 1}`, 0.95, v);
    else if (tipo === 'folha') this.fx(n % 2 ? 'folha2' : 'folha1', 0.9, v);
    else if (tipo === 'suco') { this.fx('suco', 0.8, v * 1.1); this.fx(n % 2 ? 'mole2' : 'folha2', 0.55, v); }
    else if (tipo === 'gelo') { this.fx(n % 2 ? 'chupa' : 'lambe', 0.8, v); if (n === 1) this.fx('croc3', 0.4, 1.25, 0.05); }
    else this.fx(n % 2 ? 'mole2' : 'mole1', 0.9, v);
  }
  /** Mastigadinhas de boca fechada, entre uma dentada e outra. */
  mastiga(tipo: string, atraso = 0): void { this.fx(tipo === 'croc' || tipo === 'folha' ? 'folha2' : 'mole2', 0.38, 0.9 + Math.random() * 0.2, atraso); }
  engole(): void { this.fx('engole', 0.8, 1.1); }
  bolha(): void { this.nota(380 + Math.random() * 300, 900 + Math.random() * 400, 0.09, 0.05); }
  agua(): void { this.fx(Math.random() < 0.5 ? 'agua1' : 'agua3', 0.45, 0.95 + Math.random() * 0.2); }
  mergulho(): void { this.fx('agua2', 0.9); }
  esfrega(): void { this.fx('esponja', 0.7, 0.95 + Math.random() * 0.15); }
  mato(): void { this.fx('mato1', 0.7, 0.95 + Math.random() * 0.15); }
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
