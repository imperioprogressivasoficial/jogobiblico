import { abafa, opcoes } from './opcoes';
import type { Ajustes } from './ajustes';
import { AFINADOS, COM_RADIO, ESCALA, GRANDES, GRAVACOES, IMPORTANTE, IRMAS, LUGARES, MIUDOS, MUSICAS, NA_HORA, OUTRAS, PACOTES, PAUSA, RODANDO, SOLTA, SOLTOS, SONS, type Camada, type Nome } from './sons';

export type Canal = 'musica' | 'efeitos' | 'voz';
/** Trecho que se repete em cada música, em segundos. Os dois pontos ficam uns 0,12 s depois da emenda, onde o fim e o começo são iguais: o MP3 atrasa uns 35 ms ao abrir, e antes disso o pulo estalava. */
const FAIXAS: Record<string, [number, number]> = {
  casa: [0.42308, 59.5], casa2: [0.40297, 69.94], vila: [0.42036, 64.42], vila2: [0.50162, 51.055], quintal: [0.43215, 51.86], quintal2: [0.39163, 50.42],
  mercado: [0.42, 60.42], mercado2: [0.39179, 51.82], escola: [0.42, 32.42], jogo: [0.52167, 45.855], jogo2: [0.34587, 40.07], jogo3: [0.41429, 34.7],
  igreja: [0.45, 57.05], igreja2: [0.39819, 56.42], quarto: [0.42, 76.42], quarto2: [0.42, 58.02], quarto3: [0.41943, 66.5], banho: [0.42, 37.7751], banho2: [0.42, 48.42],
  praia: [0.4201, 64.42], praia2: [0.42, 67.62], academia: [0.4084, 46.86], academia2: [0.42005, 64.42],
  r_sol: [0.42, 58.42], r_estrelas: [0.41116, 48.42], r_cidade: [0.42943, 56.9], r_foco: [0.42385, 65.34], r_feliz: [0.42, 47.2314], r_aventura: [0.41982, 48.42], r_festa: [0.42, 48.42],
  r_danca: [0.42336, 51.14], r_esperanca: [0.4683, 75.82], r_india: [0.57, 48.57], r_eua: [0.42, 24.42], r_noruega: [0.43426, 51.54], r_marujo: [0.39054, 48.26], r_egito: [0.42, 38.82], r_fogueira: [0.40179, 54.42],
};
/** Tom de cada música, em semitons a partir do dó (medido na gravação): as notinhas dos efeitos combinam com ela. */
const TOM: Record<string, number> = { escola: -5, igreja: -5, quarto: -5, mercado: -3, quintal: -3, jogo: -1, banho: -2, casa2: 2, vila2: -5, quintal2: -3, jogo2: -3, jogo3: 2, quarto2: 2, quarto3: -7, mercado2: -3, praia2: -5, academia2: -5, igreja2: -3, r_sol: -2, r_estrelas: -7, r_foco: -5, r_feliz: 4, r_aventura: -2, r_festa: -5, r_danca: 2, r_esperanca: -7, r_india: -5, r_eua: 4, r_noruega: -5, r_marujo: -5, r_egito: -4, r_fogueira: 2 };
/** Quanto cada parte abaixa enquanto alguém fala: música, som de fundo do lugar e efeitos. */
const FALA = { fundo: 0.3, ar: 0.35, leve: 0.7 };
/** Nos testes a ordem das músicas é sempre a mesma. */
const SEMPRE_IGUAL = new URLSearchParams(location.search).has('teste');
/** Celular simples: menos sons juntos e menos coisa guardada na memória. */
const SIMPLES = (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3;
/** Mais que isto de efeitos ao mesmo tempo vira barulho: o mais antigo sai para o novo entrar. */
const JUNTOS = SIMPLES ? 16 : 24;
/** Quantas músicas e quantas falas ficam prontas na memória (a música pesa uns 20 MB). */
const GUARDA = { musicas: SIMPLES ? 1 : 2, vozes: SIMPLES ? 10 : 24 };
/** Música em 100% ainda fica abaixo da voz. */
const TETO: Record<Canal, number> = { musica: 0.3, efeitos: 1, voz: 1 };
/** Força média de uma fala: as que foram gravadas mais baixo ou mais alto chegam aqui. */
const FORCA = 0.167;
/** Tamanho de cada pedacinho da voz que mexe a boca, em segundos. */
const PEDACO = 0.025;

/** Uma fala pronta: o som, o ajuste de volume dela e o desenho da voz (0 a 1), que abre e fecha a boca. */
interface Voz { b: AudioBuffer; ganho: number; onda: Float32Array }
interface Espera { id: string; tom: number; peso: number; ate: number; comeca(): void; fim(d: number): void }

function mede(b: AudioBuffer): Voz {
  const x = b.getChannelData(0), n = Math.round(b.sampleRate * PEDACO), onda = new Float32Array(Math.ceil(x.length / n));
  let pico = 0.01, forte = 0, soma = 0, quantos = 0;
  for (let i = 0; i < onda.length; i++) {
    let q = 0, k = 0;
    for (let j = i * n; j < Math.min(x.length, i * n + n); j += 4, k++) { q += x[j] * x[j]; pico = Math.max(pico, Math.abs(x[j])); }
    forte = Math.max(forte, (onda[i] = Math.sqrt(q / k)));
  }
  // o nível é o da fala mesmo, sem contar as pausas
  for (const v of onda) if (v > forte * 0.1) { soma += v * v; quantos++; }
  const nivel = Math.sqrt(soma / (quantos || 1)) || FORCA;
  for (let i = 0; i < onda.length; i++) onda[i] = Math.min(1, onda[i] / (nivel * 1.6));
  return { b, ganho: Math.min(Math.max(0.5, Math.min(1.8, FORCA / nivel)), 1.3 / pico), onda };
}

/** Efeitos gravados (a tabela está em sons.ts), som de fundo, vozes e a música de cada lugar. */
export class Som {
  private ctx: AudioContext | null = null;
  private canais!: Record<Canal, GainNode>;
  /** O último botão antes do alto-falante: sobe devagar quando o app volta para a tela. */
  private saida!: GainNode;
  /** Abaixa a música enquanto alguém fala. */
  private fundo!: GainNode;
  /** Som de fundo do lugar e os outros efeitos: os dois abaixam na hora da fala. */
  private ar!: GainNode;
  private leve!: GainNode;
  /** Onde ela está, e a música de lá. */
  private onde = '';
  private faixa = '';
  private tocando: { faixa: string; fonte: AudioBufferSourceNode; ganho: GainNode; desde: number; de: number } | null = null;
  private pedido = 0;
  /** Qual música de cada lista é a da vez (cada lugar tem várias), e quando passar para a próxima. */
  private vezDe = new Map<string, number>();
  private lista = '';
  private vira = 0;
  /** Hora em que a música começou, para o filme de abertura seguir o compasso. */
  private desde = -1;
  /** Quanto a música fica mais forte que o normal (na abertura). */
  private realce = 1;
  private calada = false;
  private parado = false;
  private gravados = new Map<string, AudioBuffer | Promise<AudioBuffer>>();

  constructor(readonly ajustes: Ajustes) {}

  /* ---------- ligar, desligar e volumes ---------- */
  /** iPhone: sem isto, a chavinha do silencioso cala o jogo inteiro. Com o som todo desligado, devolve a vez para a música de outro app. */
  private sessao(): void {
    const s = (navigator as { audioSession?: { type: string } }).audioSession, a = this.ajustes;
    const tipo = a.musica.ligado || a.efeitos.ligado || a.voz.ligado ? 'playback' : 'auto';
    try { if (s && s.type !== tipo) s.type = tipo; } catch { /* aparelho antigo */ }
  }
  private liga(): void {
    this.sessao();
    this.pulso = null;
    const c = (this.ctx = new AudioContext({ latencyHint: SIMPLES ? 'balanced' : 'interactive' }));
    const novo = (para: AudioNode, v = 1) => { const g = c.createGain(); g.gain.value = v; g.connect(para); return g; };
    this.rampas = new WeakMap();
    // no fim da linha: a trava segura os picos, e o teto dobra macio o que ainda passar (nunca acima de -1,5 dB)
    this.saida = novo(c.destination);
    const teto = c.createWaveShaper();
    const y = new Float32Array(4097);
    for (let i = 0; i < y.length; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); y[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.14 * Math.tanh((a - 0.7) / 0.14)); }
    teto.curve = y;
    teto.connect(this.saida);
    const trava = c.createDynamicsCompressor();
    Object.entries({ threshold: -9, knee: 6, ratio: 14, attack: 0.002, release: 0.22 }).forEach(([k, v]) => { (trava[k as 'ratio'] as AudioParam).value = v; });
    // a trava aumenta tudo uns 4 dB por conta própria: aqui volta quase ao normal (o teto lê até o dobro, por isso a metade)
    trava.connect(novo(teto, 0.5 * 0.76));
    this.canais = { musica: novo(trava, 0), efeitos: novo(trava, 0), voz: novo(trava, 0) };
    this.fundo = novo(this.canais.musica);
    this.ar = novo(this.canais.efeitos);
    this.leve = novo(this.canais.efeitos);
    c.onstatechange = () => {
      if (c !== this.ctx) return;
      if (c.state === 'running') { this.surdo = 0; this.religa(); return; }
      // ligação, alarme ou assistente de voz: acabou, o jogo tenta voltar sozinho; se o aparelho não deixar, o próximo toque resolve
      if (c.state === 'suspended' && !this.parado && !document.hidden) void c.resume().catch(() => 0);
    };
    this.volumes();
    setTimeout(() => { this.pacote(''); this.pacote(this.onde); }, 1200);
  }

  /** Hora do último toque na tela: a fala que vem dele não espera a vez. */
  private tocou = -1e4;
  /** Hora do último toque que acordou o som: o aparelho leva um instante para obedecer. */
  private acordou = -1e4;
  /** Desde quando o som não obedece, e se o relógio dele travou (iPhone, depois de uma ligação). */
  private surdo = 0;
  private morto = false;
  /** O relógio do som no último toque: se ele não andou até o toque seguinte, o som travou mesmo dizendo que está ligado. */
  private saiu = 0;
  private pulso: { t: number; c: number } | null = null;
  /** Um toque na tela: o celular só deixa ter som depois dele. */
  destravar(): void {
    const agora = (this.tocou = performance.now());
    this.parado = false;
    if (this.ctx?.state === 'running') {
      if (this.pulso?.c === this.ctx.currentTime) { if (agora - this.pulso.t > 1000) this.morto = true; } else this.pulso = { t: agora, c: this.ctx.currentTime };
    }
    if (this.ctx && (this.morto || this.ctx.state === 'closed' || (this.surdo && agora - this.surdo > 2500))) this.refaz();
    if (!this.ctx) this.liga();
    const c = this.ctx!;
    if (c.state !== 'running') {
      this.acordou = agora;
      this.surdo ||= agora;
      this.leva(this.saida, 1, 0.1);
      void c.resume().catch(() => 0);
    }
    void this.troca();
  }
  /** Toque, soltar o dedo ou tecla: no iPhone é ao soltar que ele deixa ligar o som. */
  acorda(): void { if (this.ctx) this.destravar(); }
  /** Joga fora o som travado; o próximo monta tudo de novo e retoma a música e os sons contínuos. */
  private refaz(): void {
    const c = this.ctx, m = this.tocando;
    // a música continua de onde estava
    if (c && m) { const [de, ate] = [m.fonte.loopStart, m.fonte.loopEnd]; this.marca.set(m.faixa, de + ((c.currentTime - m.desde + m.de - de) % (ate - de))); }
    this.ctx = null;
    this.morto = false;
    this.surdo = 0;
    this.tocando = this.falando = this.dizendo = null;
    this.desiste();
    this.lacos.clear();
    this.vivos.clear();
    void c?.close().catch(() => 0);
  }
  private confere(vezes = 2): void {
    const c = this.ctx;
    const t = c?.currentTime;
    setTimeout(() => {
      if (!c || c !== this.ctx || this.parado || c.state !== 'running' || c.currentTime !== t) return;
      if (vezes > 1) this.confere(vezes - 1); else this.morto = true;
    }, 800);
  }

  /** App fora da tela: para tudo. Na volta, o som sobe devagarinho. */
  pausa(sim: boolean): void {
    this.parado = sim;
    this.pulso = null;
    // iPhone: depois de um tempo em outro app o som pode voltar mudo sem avisar. O primeiro toque monta tudo de novo
    if (sim) this.saiu = performance.now(); else if ('audioSession' in navigator && this.ctx && performance.now() - this.saiu > 3000) this.morto = true;
    const c = this.ctx;
    if (!c) return;
    if (sim) {
      this.cala();
      for (const s of this.vivos.keys()) s.stop();
      this.leva(this.saida, 0, 0);
      void c.suspend().catch(() => 0);
    } else {
      this.leva(this.saida, 1, 0.5);
      void c.resume().then(() => { this.religa(); this.confere(); }).catch(() => 0);
    }
  }

  private rampas = new WeakMap<GainNode, [t0: number, t1: number, de: number, ate: number]>();
  /** Leva um volume até `v` em `seg` segundos, de onde ele estiver agora, sem degrau. */
  private leva(g: GainNode, v: number, seg: number, espera = 0): void {
    const t = this.ctx!.currentTime;
    const [t0, t1, de, ate] = this.rampas.get(g) ?? [0, 0, g.gain.value, g.gain.value];
    const agora = t >= t1 ? ate : t <= t0 ? de : de + ((ate - de) * (t - t0)) / (t1 - t0);
    const [vai, chega] = [t + espera, t + espera + seg];
    const p = g.gain;
    p.cancelScheduledValues(t);
    p.setValueAtTime(seg ? agora : v, t);
    if (espera) p.setValueAtTime(agora, vai);
    if (seg) p.linearRampToValueAtTime(v, chega);
    this.rampas.set(g, [vai, chega, seg ? agora : v, v]);
  }

  private volumes(): void {
    for (const c of ['musica', 'efeitos', 'voz'] as const) {
      const a = this.ajustes[c];
      // direto no valor: um canal em silêncio congela as mudanças graduais. Desligado, espera o que tocava sumir
      if (a.ligado) this.canais[c].gain.value = (a.volume / 100) ** 1.5 * TETO[c] * abafa();
      else setTimeout(() => { if (!this.ajustes[c].ligado) this.canais[c].gain.value = 0; }, c === 'musica' ? 700 : 150);
    }
  }
  /** Aplica os volumes das configurações. */
  regula(): void {
    if (!this.ctx) return;
    this.sessao();
    if (!this.ajustes.voz.ligado) this.cala();
    if (!this.ajustes.efeitos.ligado) {
      for (const n of [...this.lacos.keys()]) this.solta(n, 0.1);
      for (const g of this.vivos.values()) this.leva(g, 0, 0.08);
    }
    this.volumes();
    void this.troca();
    this.religa();
  }

  /* ---------- lugares e música ---------- */
  /** Chegou a um lugar: troca a música, o som de fundo e o chão, e nada do lugar antigo fica tocando. */
  lugar(l: string): void {
    const [musica, fundo] = LUGARES[l] ?? LUGARES.vila;
    if (this.ctx && opcoes.baixinho) this.volumes(); // passou das oito da noite?
    this.onde = l;
    this.faixa = this.daVez(musica);
    this.noFilme = this.calada = false;
    void this.troca();
    // a chuva é do céu, não do lugar: quem cuida dela é festas.ts
    for (const n of [...this.quer.keys()]) if (n !== 'chuva' && !n.startsWith('amb_')) this.continuo(n, false, 0, 1, 0.3);
    this.ambiente(fundo);
    this.religa();
    if (this.ctx) this.pacote(l);
    // o que ela dizia era do lugar antigo: dá a vez para a fala nova
    if (this.dizendo) this.dizendo.peso = 0;
    if (this.espera && this.espera.peso < 3) this.desiste();
    this.agenda();
  }
  /** Música e som de um lugar, ou de um joguinho dentro dele. */
  toca(faixa: string): void { this.lugar(faixa === 'casa' ? 'cozinha' : faixa); }

  /** A música da vez nesta lista. Se já toca uma dela, continua a mesma; se a da vez já tocou bastante, passa. */
  private daVez(pedida: string): string {
    this.pedida = pedida;
    const lista = this.lista = this.estacao && COM_RADIO.has(pedida) ? `radio_${this.estacao}` : pedida;
    const l = MUSICAS[lista] ?? [lista];
    if (l.includes(this.tocando?.faixa ?? '')) return this.tocando!.faixa;
    // cada dia começa por uma música diferente
    let n = this.vezDe.get(lista) ?? (SEMPRE_IGUAL ? 0 : Math.floor(Date.now() / 864e5) % l.length);
    if ((this.ouviu.get(l[n]) ?? 0) > 45) { this.ouviu.delete(l[n]); n = (n + 1) % l.length; }
    this.vezDe.set(lista, n);
    return l[n];
  }
  private pedida = '';
  private estacao = '';
  /** Liga uma estação do rádio ('' desliga: cada lugar volta a ter a sua música). */
  sintoniza(id: string): void {
    const nova = MUSICAS[`radio_${id}`] ? id : '';
    if (nova === this.estacao) return;
    this.estacao = nova;
    if (this.noFilme || !this.pedida) return;
    const f = this.daVez(this.pedida);
    if (f === this.faixa) return;
    this.faixa = f; void this.troca();
  }
  /** Toca já esta música da estação ligada. */
  escolhe(faixa: string): void {
    const l = MUSICAS[this.lista] ?? [], n = l.indexOf(faixa);
    if (n < 0 || this.noFilme || faixa === this.faixa) return;
    this.vezDe.set(this.lista, n); this.ouviu.delete(this.faixa); this.marca.delete(faixa);
    this.faixa = faixa; void this.troca();
  }
  /** O rádio está tocando agora, aqui neste lugar? */
  get noRadio(): boolean { return !!this.estacao && this.lista === `radio_${this.estacao}` && !this.noFilme && !this.calada; }
  get faixaDeAgora(): string { return this.faixa; }
  /** Avisa quando a música passa sozinha para a próxima. */
  aoVirar: ((faixa: string) => void) | null = null;
  /** Quantos segundos de cada música já tocaram desde que chegou a vez dela. */
  private ouviu = new Map<string, number>();
  /** Passa para a próxima música deste lugar. Falso se ele só tem uma. */
  outra(): boolean {
    const l = MUSICAS[this.lista] ?? [];
    if (l.length < 2 || this.noFilme) return false;
    const n = (l.indexOf(this.faixa) + 1) % l.length;
    this.vezDe.set(this.lista, n);
    this.ouviu.delete(this.faixa);
    this.marca.delete(l[n]);
    this.faixa = l[n];
    void this.troca();
    return true;
  }
  /** Quem fica muito tempo no mesmo lugar ouve a próxima no fim do trecho, depois de uns dois minutos. */
  private esperaVirar(): void {
    clearTimeout(this.vira);
    const m = this.tocando;
    if (!m) return;
    const [de, ate] = [m.fonte.loopStart, m.fonte.loopEnd];
    const volta = ate - de;
    let fim = ate - m.de - 1.1;
    while (fim < 100) fim += volta;
    const olha = (): void => {
      if (m !== this.tocando) return;
      const falta = fim - (this.ctx!.currentTime - m.desde);
      // com o app fora da tela o relógio do som para, e a conta continua certa
      if (falta > 0.05) { this.vira = window.setTimeout(olha, Math.min(falta * 1000, 20000)); return; }
      if (this.outra()) this.aoVirar?.(this.faixa); else { fim += volta; this.vira = window.setTimeout(olha, 1000); }
    };
    olha();
  }

  private musicas = new Map<string, Promise<AudioBuffer>>();
  private musica(n: string): Promise<AudioBuffer> {
    const c = this.ctx!;
    const p = this.musicas.get(n) ?? this.arquivo(`./som/${n}.mp3`).then((b) => c.decodeAudioData(b));
    p.catch(() => this.musicas.delete(n));
    this.guarda(this.musicas, n, p, GUARDA.musicas);
    return p;
  }
  /** Guarda na memória só os últimos usados. */
  private guarda<T>(m: Map<string, T>, n: string, v: T, max: number): void { m.delete(n); m.set(n, v); if (m.size > max) m.delete(m.keys().next().value!); }
  /** Onde cada música parou, para continuar dali na próxima visita. */
  private marca = new Map<string, number>();

  /** Troca de música com uma passagem suave; a mesma música segue sem recomeçar. */
  private async troca(doZero = false): Promise<void> {
    const c = this.ctx;
    if (!c) return;
    const quer = this.ajustes.musica.ligado && !this.calada ? this.faixa : '';
    const vez = ++this.pedido;
    if ((this.tocando?.faixa ?? '') === quer && !doZero) return;
    let b: AudioBuffer | null = null;
    // a música antiga continua até a nova estar pronta
    if (quer) {
      try { b = await this.musica(quer); } catch { return; }
      if (vez !== this.pedido || c !== this.ctx) return;
    }
    const velha = this.tocando;
    this.tocando = null;
    if (velha) {
      const [de, ate] = [velha.fonte.loopStart, velha.fonte.loopEnd];
      this.marca.set(velha.faixa, de + ((c.currentTime - velha.desde + velha.de - de) % (ate - de)));
      this.ouviu.set(velha.faixa, (this.ouviu.get(velha.faixa) ?? 0) + c.currentTime - velha.desde);
      this.leva(velha.ganho, 0, doZero ? 0.25 : b ? 1.1 : 0.6);
      velha.fonte.stop(c.currentTime + 1.2);
    }
    if (!b) return;
    const fonte = c.createBufferSource();
    const ganho = c.createGain();
    fonte.buffer = b;
    fonte.loop = true;
    [fonte.loopStart, fonte.loopEnd] = FAIXAS[quer] ?? [0, b.duration];
    const de = (doZero ? 0 : this.marca.get(quer)) || fonte.loopStart;
    ganho.gain.value = 0;
    this.leva(ganho, 1, doZero ? 0.7 : 1.3);
    fonte.connect(ganho).connect(this.fundo);
    fonte.onended = () => ganho.disconnect();
    fonte.start(0, de);
    this.desde = c.currentTime;
    this.tocando = { faixa: quer, fonte, ganho, desde: this.desde, de };
    this.esperaVirar();
  }

  /** O aparelho já deixa tocar som sem ninguém ter encostado na tela? (no app sim, no navegador não) */
  async livre(): Promise<boolean> {
    this.noFilme = true;
    this.destravar();
    this.tocou = -1e4;
    await Promise.race([this.ctx!.resume(), new Promise((r) => setTimeout(r, 250))]);
    // ainda ninguém tocou na tela: não é defeito
    this.surdo = 0;
    return this.ctx!.state === 'running';
  }
  /** Começa uma música do comecinho e espera ela tocar (falso se a música estiver desligada). */
  async abre(faixa: string): Promise<boolean> {
    this.desde = -1;
    this.noFilme = true;
    this.ambiente('');
    this.pacote('filme');
    this.faixa = faixa;
    await Promise.race([this.troca(true), new Promise((r) => setTimeout(r, 2500))]);
    return this.relogio() >= 0;
  }
  /** Em que segundo desta música estamos, já com o atraso do alto-falante (-1 se ela não está tocando): os jogos de ritmo seguem por aqui. */
  compasso(faixa: string): number {
    const c = this.ctx, m = this.tocando; if (!c || !m || m.faixa !== faixa || c.state !== 'running') return -1;
    const [a, b] = [m.fonte.loopStart, m.fonte.loopEnd], s = c.currentTime - (c.outputLatency || 0) - m.desde + m.de; return s < b ? Math.max(0, s) : a + ((s - a) % (b - a));
  }
  destaque(k: number): void {
    this.realce = k;
    if (this.ctx) this.leva(this.fundo, (this.falando ? FALA.fundo : 1) * k, k > 1 ? 0.15 : 1.4);
  }
  /** Segundos desde o começo da música, já com o atraso do alto-falante (-1 sem música). */
  relogio(): number {
    const c = this.ctx;
    return c && this.tocando && this.desde >= 0 ? Math.max(0, c.currentTime - this.desde - (c.outputLatency || 0)) : -1;
  }
  /** Silencia só a música (na hora dos sininhos). */
  pausaMusica(sim: boolean): void { this.calada = sim; void this.troca(); }

  private cedo = new Map<string, Promise<ArrayBuffer>>();
  /** Começa a baixar antes de a criança tocar na tela (só depois do toque o celular deixa ter som). */
  adianta(...urls: string[]): void { for (const u of urls) { const p = this.baixa(u); p.catch(() => this.cedo.delete(u)); this.cedo.set(u, p); } }
  private async baixa(u: string): Promise<ArrayBuffer> {
    if (__MUDAS__.some((id) => u === `./voz/${id}.mp3`)) throw new Error('sem voz gravada');
    const r = await fetch(u.startsWith('./voz/') ? `${u}?${__VOZES__}` : u);
    if (!r.ok) throw new Error(String(r.status));
    return r.arrayBuffer();
  }
  private arquivo(u: string): Promise<ArrayBuffer> {
    const p = this.cedo.get(u);
    this.cedo.delete(u);
    return p ?? this.baixa(u);
  }

  /* ---------- efeitos ---------- */
  private pode(): AudioContext | null {
    const c = this.ctx;
    return c && !this.parado && this.ajustes.efeitos.ligado && (c.state === 'running' || performance.now() - this.acordou < 500) ? c : null;
  }

  private async grava(n: string): Promise<AudioBuffer> {
    const tem = this.gravados.get(n);
    if (tem) return tem;
    // faltou agora há pouco (sem internet, ou não existe): não fica pedindo a cada quadro
    if (performance.now() < (this.falhou.get(n) ?? 0)) throw new Error(n);
    const c = this.ctx!;
    const p = this.baixa(`./som/fx/${n}.mp3`).then((b) => c.decodeAudioData(b));
    this.gravados.set(n, p);
    try {
      const b = await p;
      if (this.gravados.get(n) === p) this.gravados.set(n, b);
      return b;
    } catch (erro) { this.gravados.delete(n); this.falhou.set(n, performance.now() + 6000); throw erro; }
  }
  private falhou = new Map<string, number>();
  /** Busca os efeitos gravados antes da hora, uns poucos de cada vez. */
  async aquece(...n: string[]): Promise<void> { for (let i = 0; this.ctx && i < n.length; i += 5) await Promise.allSettled(n.slice(i, i + 5).map((x) => this.grava(x))); }
  private pacote(lugar: string): void { if (PACOTES[lugar]) void this.aquece(...PACOTES[lugar].split(' ')); }
  private vivos = new Map<AudioBufferSourceNode, GainNode>();
  private ultimo = new Map<string, number>();
  /** O que soou, para os testes (ligado por eles). */
  ouvido: string[] | null = null;
  /** Toca um efeito gravado pelo nome, com uma diferencinha a cada vez para não enjoar. */
  fx(n: string, vol = 1, tom = 1, atraso = 0): void {
    // não existe essa gravação, mas existe um som com esse nome: vale ele
    if (n in SONS && !GRAVACOES.has(n)) { this.faz(n as Nome, vol); return; }
    const c = this.pode();
    if (!c) return;
    const hora = c.currentTime + atraso;
    const solto = !AFINADOS.includes(n);
    // o mesmo som duas vezes no mesmo instante só faria um estalo mais forte
    if (solto && Math.abs(hora - (this.ultimo.get(`.${n}`) ?? -9)) < 0.03) return;
    this.ultimo.set(`.${n}`, hora);
    this.soa(IRMAS[n] ? this.sorteia(IRMAS[n]) : n, vol, solto ? tom * (0.975 + Math.random() * 0.05) : tom, atraso);
  }
  /** Se a gravação demorar a chegar, fica para a próxima. */
  private soa(n: string, vol: number, tom: number, atraso: number): void {
    const c = this.pode();
    if (!c) return;
    const hora = c.currentTime + atraso;
    const toca = (b: AudioBuffer) => {
      if (c.currentTime > hora + 0.3 || c !== this.pode()) return;
      for (const [velho, som] of this.vivos) {
        if (this.vivos.size < JUNTOS) break;
        this.leva(som, 0, 0.05);
        velho.stop(c.currentTime + 0.06);
        this.vivos.delete(velho);
      }
      const s = c.createBufferSource();
      const g = c.createGain();
      s.buffer = b;
      s.playbackRate.value = tom;
      g.gain.value = vol;
      s.connect(g).connect(this.leve);
      s.onended = () => { this.vivos.delete(s); g.disconnect(); };
      this.vivos.set(s, g);
      this.ouvido?.push(`${n}.mp3`);
      s.start(Math.max(hora, c.currentTime));
    };
    // o que já está na memória sai na mesma hora, mesmo se o aparelho engasgar logo depois
    const b = this.gravados.get(n);
    if (b instanceof AudioBuffer) toca(b); else void this.grava(n).then(toca).catch(() => 0);
  }
  /** Quantos sons do jogo já saíram: os botões usam para não tocar duas vezes. */
  saidos = 0;
  private festejo = 0;
  /** Toca um som da tabela. `nota` sobe ou desce as notinhas, em semitons. */
  faz(nome: Nome, vol = 1, nota = 0): void {
    const c = this.pode();
    if (!c) return;
    const t = c.currentTime;
    if (t - (this.ultimo.get(nome) ?? -99) < (PAUSA[nome] ?? 0.06) || (t < this.festejo && MIUDOS.includes(nome))) return;
    this.ultimo.set(nome, t);
    this.saidos++;
    if (GRANDES.includes(nome)) this.festejo = t + 0.9;
    this.ouvido?.push(nome);
    const outras = OUTRAS[nome] ?? [];
    const jeito = outras.length ? this.gira(nome, outras.length + 1) : 0;
    for (const [grav, v, tom = 1, atraso = 0, entre = 0.08] of (jeito ? outras[jeito - 1] : SONS[nome]) as Camada[]) {
      if (typeof tom === 'number') this.soa(this.sorteia(grav), vol * v, tom * (0.96 + Math.random() * 0.08), atraso);
      else tom.forEach((s, i) => this.soa(grav, vol * v, 2 ** ((s + nota + (TOM[this.faixa] ?? 0)) / 12), atraso + i * entre));
    }
  }
  private vezes = new Map<string, number>();
  /** Um número de 0 a n-1, nunca o mesmo duas vezes seguidas. */
  private gira(chave: string, n: number): number {
    const i = ((this.vezes.get(chave) ?? 0) + 1 + Math.floor(Math.random() * (n - 1))) % n;
    this.vezes.set(chave, i);
    return i;
  }
  /** Uma das gravações, nunca a mesma duas vezes seguidas. */
  private sorteia(grav: string): string { const l = grav.split(' '); return l[this.gira(grav, l.length)]; }

  /* ---------- sons contínuos ---------- */
  private lacos = new Map<string, { s: AudioBufferSourceNode; g: GainNode }>();
  /** Os que deviam estar tocando agora: voltam sozinhos quando o som volta (chave dos ajustes, ligação, troca de app). */
  private quer = new Map<string, [vol: number, tom: number, sobe: number]>();
  /** Som contínuo (chuveirinho, motor, som de fundo): liga e desliga com suavidade. */
  continuo(n: string, liga: boolean, vol = 0.7, tom = 1, sobe = 0.15): void {
    if (!liga) { this.quer.delete(n); this.solta(n, sobe); return; }
    const ja = this.quer.has(n);
    this.quer.set(n, [vol, tom, sobe]);
    if (ja && (this.lacos.has(n) || !this.pode())) {
      // já está tocando: só acompanha a velocidade (esteira, bicicleta)
      const v = this.lacos.get(n)?.s.playbackRate;
      if (v && Math.abs(v.value - tom) > 0.03) v.value = tom;
      return;
    }
    this.religa();
  }
  private solta(n: string, seg: number): void {
    const l = this.lacos.get(n);
    this.lacos.delete(n);
    if (!l?.s.buffer || !this.ctx) return;
    this.leva(l.g, 0, seg * 1.4);
    l.s.stop(this.ctx.currentTime + seg * 1.4 + 0.05);
  }
  private religa(): void {
    const c = this.pode();
    if (!c) return;
    for (const [n, [vol, tom, sobe]] of this.quer) {
      if (this.lacos.has(n) || (this.noFilme && n.startsWith('amb_'))) continue;
      const s = c.createBufferSource();
      const g = c.createGain();
      this.lacos.set(n, { s, g });
      void this.grava(n).then((b) => {
        if (this.lacos.get(n)?.s !== s) return;
        s.buffer = b;
        s.loop = true;
        // a gravação tem um número inteiro de segundos, mais uma sobra igual nas pontas
        [s.loopStart, s.loopEnd] = [0.1, 0.1 + Math.floor(b.duration - 0.3)];
        s.playbackRate.value = tom;
        g.gain.value = 0;
        this.leva(g, vol, sobe);
        s.connect(g).connect(n.startsWith('amb_') ? this.ar : this.leve);
        s.onended = () => g.disconnect();
        this.ouvido?.push(`${n}.mp3`);
        // o som de fundo entra num ponto qualquer: a mesma onda não recebe ela todo dia
        s.start(0, n.startsWith('amb_') ? 0.1 + Math.random() * (s.loopEnd - 0.1) : 0.1);
      }).catch(() => { if (this.lacos.get(n)?.s === s) this.lacos.delete(n); });
    }
  }

  /** No filme de abertura não há som de fundo, e os gestos dela seguem o roteiro. */
  private noFilme = false;
  private atras = '';
  /** Som de fundo do lugar, bem baixinho: um some enquanto o outro aparece. */
  private ambiente(fundo: string): void {
    const novo = fundo && `amb_${fundo}`;
    if (novo === this.atras) return;
    if (this.atras) { this.continuo(this.atras, false, 0, 1, 1); this.gravados.delete(this.atras); } // é grande: sai da memória
    this.atras = novo;
    if (novo) this.continuo(novo, true, 0.7, 1, 1.6);
  }
  private solto = 0;
  /** A gaivota da praia: passa de vez em quando, mas não em cima de uma fala. */
  private agenda(): void {
    clearTimeout(this.solto);
    const s = SOLTOS[this.onde];
    if (!s) return;
    this.solto = window.setTimeout(() => {
      if (!this.dizendo) this.faz(s[0], 0.5 + Math.random() * 0.5);
      this.agenda();
    }, (s[1] + Math.random() * (s[2] - s[1])) * 1000);
  }

  /* ---------- voz ---------- */
  private vozes = new Map<string, Promise<Voz>>();
  /** A voz que está saindo agora. */
  private falando: { s: AudioBufferSourceNode; g: GainNode; desde: number; tom: number; onda: Float32Array } | null = null;
  /** A fala da vez, desde que foi pedida. `ate` é a hora em que ela já devia ter acabado. */
  private dizendo: { id: string; peso: number; desde: number; ate: number } | null = null;
  /** A próxima da fila: uma só, para ela não ficar tagarelando coisa velha. */
  private espera: Espera | null = null;
  private vez = 0;

  private busca(id: string): Promise<Voz> {
    const c = this.ctx!;
    const p = this.vozes.get(id) ?? this.arquivo(`./voz/${id}.mp3`).then((b) => c.decodeAudioData(b)).then(mede);
    p.catch(() => this.vozes.delete(id));
    this.guarda(this.vozes, id, p, GUARDA.vozes);
    return p;
  }
  /** Deixa as falas prontas na memória, para saírem na hora certa. */
  prepara(...ids: string[]): Promise<unknown> { return this.ctx ? Promise.allSettled(ids.map((i) => this.busca(i))) : Promise.resolve(); }

  /** Abre espaço para a voz: música, som de fundo e efeitos abaixam juntos, e voltam devagar um instante depois. */
  private abaixa(sim: boolean): void {
    if (!this.ctx) return;
    for (const [g, v] of [[this.fundo, (sim ? FALA.fundo : 1) * this.realce], [this.ar, sim ? FALA.ar : 1], [this.leve, sim ? FALA.leve : 1]] as const) this.leva(g, v, sim ? 0.14 : 0.6, sim ? 0 : 0.35);
  }
  /** Quem está falando para sem estalo, sumindo num instante. */
  private corta(): void {
    const f = this.falando;
    this.falando = null;
    if (!f || !this.ctx) return;
    this.leva(f.g, 0, 0.07);
    f.s.stop(this.ctx.currentTime + 0.08);
  }
  private desiste(): void { const e = this.espera; this.espera = null; e?.fim(0); }
  /** Esvazia a fila, sem cortar quem está falando: o que ia ser dito já não vale (a pergunta de uma aula que acabou). */
  esquece(): void { this.desiste(); }
  /** Silêncio: para a fala e esvazia a fila. */
  cala(): void {
    this.vez++;
    this.dizendo = null;
    this.desiste();
    this.corta();
    this.abaixa(false);
  }

  /** Há alguém falando (ou para falar)? */
  conversando(): boolean { return !!this.dizendo && performance.now() < this.dizendo.ate; }
  /** Quanto a boca de quem fala abre agora, de 0 a 1, seguindo a voz (-1: não há voz gravada, é só o balão). */
  boca(): number {
    if (!this.dizendo) return -1;
    const [f, c] = [this.falando, this.ctx];
    if (!f || !c) return 0; // ainda vai começar
    const i = ((c.currentTime - f.desde - (c.outputLatency || 0)) * f.tom) / PEDACO;
    const [a, b] = [f.onda[Math.floor(i)] ?? 0, f.onda[Math.floor(i) + 1] ?? 0];
    return a + (b - a) * (i - Math.floor(i));
  }

  /**
   * Uma fala do jogo, na vez dela. A que vem de um toque ou é mais importante entra na hora (a outra some suave); a que aparece
   * sozinha, ou quando só falta o finzinho da outra, espera ela acabar, e se passar do ponto desiste. `comeca` mostra o balão, na hora em que ela começa.
   * Devolve a duração em segundos (0: só o balão, ou desistiu).
   */
  fala(id: string, tom: number, comeca: () => void): Promise<number> {
    const peso = IMPORTANTE.test(id) ? 3 : SOLTA.test(id) ? 1 : 2;
    const agora = performance.now();
    const d = this.conversando() ? this.dizendo : null;
    const resta = d ? (d.ate - agora) / 1000 - 1 : 0;
    // a mesma frase, pedida de novo enquanto ela ainda diz: continua
    if (d?.id === id && this.falando && d.peso) return Promise.resolve(Math.max(0.3, resta));
    if (!d || !d.peso || NA_HORA.test(id) || (peso > d.peso && resta > 0.9) || (agora - this.tocou < 450 && (peso > 1 || d.peso < 3))) {
      if (this.espera && this.espera.peso < Math.max(peso, 2)) this.desiste();
      comeca();
      return this.diz(id, tom, peso);
    }
    if (this.espera && this.espera.peso > peso) return Promise.resolve(0);
    this.desiste();
    return new Promise((fim) => { this.espera = { id, tom, peso, ate: agora + (peso > 2 ? 9000 : 3500), comeca, fim }; });
  }
  private proxima(): void {
    const e = this.espera;
    this.espera = null;
    if (!e) return;
    if (performance.now() > e.ate) { e.fim(0); return; }
    e.comeca();
    void this.diz(e.id, e.tom, e.peso).then(e.fim);
  }

  /** Fala já uma frase gravada, no lugar de quem estiver falando. Devolve a duração em segundos (0 se estiver mudo ou sem gravação). `tom` acima de 1 deixa a voz mais fininha (bebê). */
  async diz(id: string, tom = 1, peso = 3): Promise<number> {
    const vez = ++this.vez;
    this.corta();
    this.dizendo = null;
    const c = this.ctx;
    // o toque que acorda o som leva um instante
    if (c && c.state !== 'running' && performance.now() - this.acordou < 600) await Promise.race([c.resume().catch(() => 0), new Promise((r) => setTimeout(r, 350))]);
    if (vez !== this.vez) return 0;
    if (!this.ajustes.voz.ligado || !c || c !== this.ctx || c.state !== 'running') { this.abaixa(false); return 0; }
    const eu = (this.dizendo = { id, peso, desde: performance.now(), ate: performance.now() + 5000 });
    try {
      const v = await this.busca(id);
      if (this.dizendo !== eu || c !== this.ctx) return 0;
      const s = c.createBufferSource();
      const g = c.createGain();
      s.buffer = v.b;
      s.playbackRate.value = tom;
      g.gain.value = v.ganho;
      s.connect(g).connect(this.canais.voz);
      const dura = v.b.duration / tom;
      s.onended = () => {
        g.disconnect();
        if (this.falando?.s !== s) return;
        this.falando = this.dizendo = null;
        this.abaixa(false);
        this.proxima();
      };
      this.falando = { s, g, desde: c.currentTime + 0.05, tom, onda: v.onda };
      eu.ate = performance.now() + dura * 1000 + 1000;
      this.abaixa(true);
      s.start(c.currentTime + 0.05);
      return dura;
    } catch {
      // sem gravação: fica só o balão, e a fila anda
      if (this.dizendo === eu) { this.dizendo = null; this.abaixa(false); this.proxima(); }
      return 0;
    }
  }

  /* ---------- botões e avisos ---------- */
  /** O jeito do botão que está sendo apertado (quem descobre é toques.ts). */
  botao: Nome = 'toque';
  /** Qual degrau da escada de notas o botão toca (a idade maior soa mais aguda); -1 é sorteado. */
  degrau = -1;
  toque(): void { this.faz(this.botao, 1, this.degrau >= 0 ? ESCALA[this.degrau] : this.botao === 'toque' ? ESCALA[this.gira('toque', 6)] : 0); }
  nao(): void { this.faz('nao'); }
  /** O aviso não fala por cima do "não". */
  aviso(): void { if (this.ctx && this.ctx.currentTime - (this.ultimo.get('nao') ?? -9) > 0.4) this.faz('aviso'); }
  moeda(): void { this.faz('moeda'); }
  festa(): void { this.faz('festa'); }
  nivel(cresceu = false): void { this.faz(cresceu ? 'cresce' : 'nivel'); }
  brilho(): void { this.faz('brilho'); }
  /** As estrelinhas do fim da aula, uma por uma, cada vez mais agudas. */
  estrelinhas(n: number): void { for (let i = 0; i < n; i++) setTimeout(() => this.faz('estrelinha', 1, [0, 4, 7][i]), 350 + i * 300); }
  /** Sininho na nota pedida (igreja e filme). */
  sino(f: number): void {
    this.saidos++;
    this.fx('caixinha', 0.5, f / 1046.5);
    if (f < 1000) this.fx('kal', 0.4, f / 523.25); else this.fx('gloc', 0.22, f / 2093);
  }

  /** O despertador chamando para a escola: dois trinados mansos. */
  despertador(): void { for (let i = 0; i < 10; i++) this.fx('gloc', 0.26, i % 2 ? 1.12 : 1, i * 0.075 + (i > 4 ? 0.42 : 0)); this.fx('kal', 0.32, 1.5, 0.02); }

  /* ---------- ela e os amigos ---------- */
  /** O guinchinho curto da capivara. */
  cuic(): void { this.faz('cuic'); }
  /** Barriguinha roncando de fome. */
  ronco(): void { this.faz('ronco'); }
  /** Uma medida ficou baixa: barriguinha, mosca, desânimo ou bocejo. */
  falta(m: string): void { this.faz(({ fome: 'ronco', sede: 'seca', banho: 'mosca', alegria: 'desanima', sono: 'sonolenta' } as Record<string, Nome>)[m]); }
  /** Arrotinho de quem comeu demais. */
  arroto(): void { this.fx('arroto', 0.8); }
  pulo(): void { this.faz('pulo'); }
  /** Voz de cada bicho, sempre mansinha. */
  amigo(especie: string, vol = 1): void { this.faz((especie in SONS ? especie : 'oi') as Nome, vol); }
  /** Gestos e passos, na hora em que o corpo faz (vem de movimento.ts). Os amigos soam mais longe. */
  gesto(g: string, quem: string): void {
    const n = g === 'passo' ? `passo_${LUGARES[this.onde]?.[2] ?? 'madeira'}` : g;
    if (!this.noFilme && n in SONS) this.faz(n as Nome, quem === 'capi' ? 1 : 0.4);
  }
  dorme(sim: boolean): void { this.faz(sim ? 'dorme' : 'acorda'); this.continuo('respira', sim, 0.5, 1, sim ? 3 : 0.3); }
  passarinho(): void { this.faz('passarinho'); }
  /** Algo caindo de leve na cabeça. */
  toing(): void { this.faz('toing'); }

  /* ---------- comer ---------- */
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

  /* ---------- banho e natureza ---------- */
  agua(): void { this.fx(Math.random() < 0.5 ? 'agua1' : 'agua3', 0.45, 0.95 + Math.random() * 0.2); }
  mato(): void { this.fx('mato1', 0.7, 0.95 + Math.random() * 0.15); }
  bolha(): void { this.fx('bolha', 0.22, 1.2 + Math.random() * 0.8); }
  mergulho(): void { this.fx('agua2', 0.9); }
  /** Escova de dentes: vai e vem. */
  escova(): void { this.faz('escova', 0.8 + Math.random() * 0.2); }
  esfrega(): void { this.fx('esponja', 0.7, 0.95 + Math.random() * 0.15); }
  vento(dur: number): void { this.fx('sopro', 0.9, 0.9); this.fx('mato1', 0.35, 1.1 / Math.max(0.8, dur)); }

  /* ---------- rua ---------- */
  /** Qual veículo ela está usando ('' é a pé). Quem sabe é passeio.ts. */
  veiculo: () => string = () => '';
  /** Partida do veículo que ela usa (no filme é sempre o de corrida). Sem veículo, `bici` diz qual soa. */
  motor(bici?: boolean): void { this.faz(`parte_${(!this.noFilme && this.veiculo()) || (bici === undefined ? 'pe' : bici ? 'bicicleta' : 'corrida')}` as Nome); }
  /** Liga e desliga o som dela andando com o veículo. */
  roda(sim: boolean, v = this.veiculo()): void { for (const k in RODANDO) { const [n, vol, tom] = RODANDO[k]; if (k === v || !sim) this.continuo(n, sim, vol, tom, 0.6); } }
  /** Chegou: o veículo para e a porta abre. */
  chega(predio: string): void {
    this.roda(false);
    if (this.veiculo()) this.faz(`para_${this.veiculo()}` as Nome);
    // lugar novo sem som próprio abre como a porta de casa, em vez de parar o jogo
    this.faz((`porta_${predio}` in SONS ? `porta_${predio}` : 'porta_casa') as Nome);
  }

  /* ---------- joguinho de pegar ---------- */
  private seguidas = 0;
  /** Contagem antes de começar: 3, 2, 1 e 0 (o "já!"). Também zera as seguidas. */
  contagem(n: number): void { this.seguidas = 0; if (n > 0) this.faz('conta', 1, 7 - n * 2); else this.faz('ja'); }
  /** Uma fruta começou a cair (quase não se ouve). */
  cai(): void { this.faz('cai'); }
  /** Pegou uma: a cada fruta seguida a nota sobe um degrau. Devolve quantas seguidas. */
  pegou(): number { this.faz('pegou', 1, ESCALA[Math.min(this.seguidas, ESCALA.length - 1)]); return ++this.seguidas; }
  /** Fruta grande, vale mais. */
  bonus(): void { this.seguidas++; this.faz('bonus'); }
  /** Bateu no cacto. */
  ai(): void { this.seguidas = 0; this.faz('espinho'); }
  /** Uma fruta caiu no chão. */
  escapou(): void { this.seguidas = 0; this.faz('escapou'); }
  /** O jogo ficou mais rápido. */
  acelera(): void { this.faz('acelera'); }
  fimDeJogo(recorde: boolean): void { this.faz(recorde ? 'recorde' : 'fimjogo'); }
}
