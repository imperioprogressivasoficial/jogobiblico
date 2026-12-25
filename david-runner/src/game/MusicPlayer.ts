import { SONGS, type SongDef, type SongName } from '../data/music';

interface Voice {
  name: SongName;
  src: AudioBufferSourceNode;
  gain: GainNode;
  /** Relógio do áudio e posição (s) da música quando começou. */
  at: number;
  from: number;
}

/** Abaixo da taxa do aparelho: ocupa menos memória e o ouvido não percebe no celular. */
const RATE = 32000;
/** Total de música (s) que pode ficar aberta na memória. */
const MAX_OPEN = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 2 ? 120 : 170;

/** Toca as músicas gravadas: uma por vez, com troca suave e repetição sem emenda. */
export class MusicPlayer {
  private ctx: AudioContext | null = null;
  private out: AudioNode | null = null;
  private wanted: SongName | null = null;
  private wantedFrom: number | undefined;
  private voice: Voice | null = null;
  private files = new Map<SongName, Promise<ArrayBuffer>>();
  private open = new Map<SongName, Promise<AudioBuffer>>();
  private paused: { name: SongName; pos: number } | null = null;

  get current(): SongName | null {
    return this.wanted;
  }

  /** Liga na saída de som (só existe depois do primeiro toque em alguns navegadores). */
  attach(ctx: AudioContext, out: AudioNode): void {
    this.ctx = ctx;
    this.out = out;
    if (this.wanted) void this.start(this.wanted, this.wantedFrom, 0.05);
  }

  /** Troca de música. `resume` volta de onde ela parou (ex.: continuar depois de cair). */
  play(name: SongName, resume = false): void {
    if (this.wanted === name) return;
    const from = resume && this.paused?.name === name ? this.paused.pos : undefined;
    this.wanted = name;
    this.wantedFrom = from;
    if (this.ctx) void this.start(name, from, resume ? 0.25 : 0.7);
    else this.preload(name);
  }

  stop(fade = 0.6): void {
    this.wanted = null;
    this.fadeOut(fade);
  }

  /** Deixa a música pronta para entrar na hora certa, sem atraso. */
  preload(...names: SongName[]): void {
    for (const n of names) this.load(n).catch(() => {});
  }

  /** Baixa só o arquivo, para a música tocar mesmo se a internet cair depois. */
  fetchFile(name: SongName): Promise<ArrayBuffer> {
    let p = this.files.get(name);
    if (!p) {
      p = fetch(SONGS[name].url).then((r) => {
        if (!r.ok) throw new Error(`música ${name}: ${r.status}`);
        return r.arrayBuffer();
      });
      p.catch(() => this.files.delete(name)); // sem internet: tenta de novo na próxima vez
      this.files.set(name, p);
    }
    return p;
  }

  /** Com calma, guarda a trilha inteira no aparelho (uma por vez), para jogar sem internet. */
  async fetchAll(): Promise<void> {
    if ((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    for (const n of Object.keys(SONGS) as SongName[]) await this.fetchFile(n).catch(() => {});
  }

  private load(name: SongName): Promise<AudioBuffer> {
    let p = this.open.get(name);
    if (p) this.open.delete(name); // volta para o fim da fila (usada agora)
    else {
      p = this.fetchFile(name).then((data) => decode(data.slice(0)));
      p.catch(() => this.open.delete(name));
    }
    this.open.set(name, p);
    this.trim();
    return p;
  }

  /** Fecha as músicas usadas há mais tempo quando passam do limite de memória. */
  private trim(): void {
    let total = 0;
    for (const n of [...this.open.keys()].reverse()) {
      const def: SongDef = SONGS[n];
      total += def.loop?.[1] ?? 32;
      if (total > MAX_OPEN && n !== this.wanted) this.open.delete(n);
    }
  }

  private async start(name: SongName, from: number | undefined, fade: number): Promise<void> {
    let buffer: AudioBuffer;
    try {
      buffer = await this.load(name);
    } catch {
      if (this.wanted === name) this.wanted = null;
      return;
    }
    const { ctx, out } = this;
    // enquanto abria, o jogo pediu outra música
    if (!ctx || !out || this.wanted !== name || this.voice?.name === name) return;
    const def: SongDef = SONGS[name];
    // a anterior nem chegou a ser ouvida (som ainda travado): sai sem deixar rastro
    this.fadeOut(this.voice && ctx.currentTime - this.voice.at < 0.3 ? 0 : fade);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    if (def.loop) {
      src.loop = true;
      [src.loopStart, src.loopEnd] = def.loop;
    }
    const gain = ctx.createGain();
    const t = ctx.currentTime + 0.02;
    const pos = from ?? def.start;
    // do começo, a música entra com o ataque inteiro; no meio dela, sobe suave
    gain.gain.setValueAtTime(from === undefined ? 1 : 0.0001, t);
    if (from !== undefined) gain.gain.linearRampToValueAtTime(1, t + fade);
    src.connect(gain).connect(out);
    src.start(t, pos);
    const voice: Voice = { name, src, gain, at: t, from: pos };
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
      if (this.voice === voice) this.voice = null;
    };
    this.voice = voice;
  }

  private fadeOut(fade: number): void {
    const v = this.voice;
    const ctx = this.ctx;
    this.voice = null;
    if (!v || !ctx) return;
    const t = ctx.currentTime;
    const [a, b] = (SONGS[v.name] as SongDef).loop ?? [0, Infinity];
    let pos = v.from + Math.max(0, t - v.at);
    if (pos > b) pos = a + ((pos - a) % (b - a));
    this.paused = { name: v.name, pos };
    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setValueAtTime(v.gain.gain.value, t);
    v.gain.gain.linearRampToValueAtTime(0, t + fade);
    v.src.stop(t + fade + 0.02);
  }
}

function decode(data: ArrayBuffer): Promise<AudioBuffer> {
  const w = window as unknown as { OfflineAudioContext?: typeof OfflineAudioContext; webkitOfflineAudioContext: typeof OfflineAudioContext };
  const ctx = new (w.OfflineAudioContext ?? w.webkitOfflineAudioContext)(2, 1, RATE);
  // forma com callbacks: funciona também nos iPhones antigos
  return new Promise((ok, fail) => void ctx.decodeAudioData(data, ok, fail)?.catch?.(fail));
}
