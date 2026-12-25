import type { Ajustes } from './ajustes';
import { ESCALA, GRANDES, MIUDOS, PACOTES, PAUSA, PISO, RODANDO, SONS, type Camada, type Nome } from './sons';

export type Canal = 'musica' | 'efeitos' | 'voz';
/** Trecho que se repete em cada música, em segundos (medido na gravação). */
const FAIXAS: Record<string, [number, number]> = {
  casa: [0.3031, 59.383], vila: [0.3004, 64.3], quintal: [0.3122, 51.74], mercado: [0.3, 60.3], escola: [0.3, 32.3],
  jogo: [0.2867, 45.62], igreja: [0.3, 56.9], quarto: [0.3, 76.3], banho: [0.3, 37.6551],
};
/** Tom de cada música, em semitons a partir do dó (medido na gravação): as notinhas dos efeitos combinam com ela. */
const TOM: Record<string, number> = { escola: -5, igreja: -5, quarto: -5, mercado: -3, quintal: -3, jogo: -1, banho: -2 };
/** Quanto cada parte abaixa enquanto alguém fala: música, som de fundo do lugar e efeitos. */
const FALA = { fundo: 0.3, ar: 0.35, leve: 0.7 };
/** Mais que isto de efeitos ao mesmo tempo vira barulho: o mais antigo sai para o novo entrar. */
const JUNTOS = 24;
/** Música em 100% ainda fica abaixo da voz. */
const TETO: Record<Canal, number> = { musica: 0.3, efeitos: 1, voz: 1 };

/** Efeitos gravados (a tabela está em sons.ts), som de fundo, vozes e a música de cada lugar. */
export class Som {
  private ctx: AudioContext | null = null;
  private canais!: Record<Canal, GainNode>;
  /** Abaixa a música enquanto alguém fala. */
  private fundo!: GainNode;
  /** Som de fundo do lugar e os outros efeitos: os dois abaixam na hora da fala. */
  private ar!: GainNode;
  private leve!: GainNode;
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
  private gravados = new Map<string, AudioBuffer | Promise<AudioBuffer>>();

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
      this.ar = novo(this.canais.efeitos);
      this.leve = novo(this.canais.efeitos);
      this.regula();
      setTimeout(() => { this.pacote(''); this.pacote(this.faixa); }, 1200);
    }
    if (this.ctx.state !== 'running') { this.acordou = performance.now(); void this.ctx.resume().then(() => this.ambiente()); }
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
    this.ambiente();
  }

  toca(faixa: string): void {
    this.faixa = faixa;
    this.noFilme = false;
    void this.troca();
    if (this.ctx) this.pacote(faixa);
    this.ambiente(faixa === 'casa' ? 'cozinha' : faixa === 'jogo' ? 'quintal' : faixa);
  }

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
    this.noFilme = true;
    this.destravar();
    await Promise.race([this.ctx!.resume(), new Promise((r) => setTimeout(r, 250))]);
    return this.ctx!.state === 'running';
  }
  /** Começa uma música e espera ela tocar (falso se a música estiver desligada). */
  async abre(faixa: string): Promise<boolean> {
    this.desde = -1;
    this.noFilme = true;
    this.ambiente('');
    this.pacote('filme');
    // se ela já tocava, volta para o começo
    this.tocando?.fonte.stop();
    this.tocando = null;
    this.faixa = faixa;
    await Promise.race([this.troca(), new Promise((r) => setTimeout(r, 2500))]);
    return this.relogio() >= 0;
  }
  destaque(k: number): void {
    this.realce = k;
    if (this.ctx) this.fundo.gain.setTargetAtTime(this.falando ? FALA.fundo * k : k, this.ctx.currentTime, k > 1 ? 0.05 : 0.5);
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

  /** Hora do último toque que acordou o som: o aparelho leva um instante para obedecer. */
  private acordou = -1e4;
  private pode(): AudioContext | null {
    const c = this.ctx;
    return c && !this.parado && this.ajustes.efeitos.ligado && (c.state === 'running' || performance.now() - this.acordou < 500) ? c : null;
  }

  private async grava(n: string): Promise<AudioBuffer> {
    const tem = this.gravados.get(n);
    if (tem) return tem;
    const c = this.ctx!;
    const p = fetch(`./som/fx/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b));
    this.gravados.set(n, p);
    try {
      const b = await p;
      if (this.gravados.get(n) === p) this.gravados.set(n, b);
      return b;
    } catch (erro) { this.gravados.delete(n); throw erro; }
  }
  /** Busca os efeitos gravados antes da hora, uns poucos de cada vez. */
  async aquece(...n: string[]): Promise<void> { for (let i = 0; this.ctx && i < n.length; i += 6) await Promise.allSettled(n.slice(i, i + 6).map((x) => this.grava(x))); }
  private pacote(lugar: string): void { if (PACOTES[lugar]) void this.aquece(...PACOTES[lugar].split(' ')); }
  private vivos = new Map<AudioBufferSourceNode, GainNode>();
  private ultimo = new Map<string, number>();
  /** O que soou, para os testes (ligado por eles). */
  ouvido: string[] | null = null;
  /** Toca um efeito gravado. Se ele demorar a chegar, fica para a próxima. */
  fx(n: string, vol = 1, tom = 1, atraso = 0): void {
    const c = this.pode();
    if (!c) return;
    const hora = c.currentTime + atraso;
    const toca = (b: AudioBuffer) => {
      if (c.currentTime > hora + 0.3 || !this.pode()) return;
      for (const [velho, som] of this.vivos) {
        if (this.vivos.size < JUNTOS) break;
        som.gain.setTargetAtTime(0, c.currentTime, 0.015);
        velho.stop(c.currentTime + 0.08);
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
    for (const [grav, v, tom = 1, atraso = 0, entre = 0.08] of SONS[nome] as Camada[]) {
      if (typeof tom === 'number') this.fx(this.sorteia(grav), vol * v, tom * (0.96 + Math.random() * 0.08), atraso);
      else tom.forEach((s, i) => this.fx(grav, vol * v, 2 ** ((s + nota + (TOM[this.faixa] ?? 0)) / 12), atraso + i * entre));
    }
  }
  private vezes = new Map<string, number>();
  /** Uma das gravações, nunca a mesma duas vezes seguidas. */
  private sorteia(grav: string): string {
    const l = grav.split(' ');
    const i = ((this.vezes.get(grav) ?? 0) + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length;
    this.vezes.set(grav, i);
    return l[i];
  }

  private lacos = new Map<string, { s: AudioBufferSourceNode; g: GainNode }>();
  /** Som contínuo (chuveirinho, motor, som de fundo): liga e desliga com suavidade. */
  continuo(n: string, liga: boolean, vol = 0.7, tom = 1, sobe = 0.15): void {
    const c = this.pode();
    const l = this.lacos.get(n);
    if (!liga || !c) {
      if (l?.s.buffer && this.ctx) { l.g.gain.setTargetAtTime(0, this.ctx.currentTime, sobe / 2); l.s.stop(this.ctx.currentTime + sobe * 3); }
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
      // a gravação tem um número inteiro de segundos, mais uma sobra igual nas pontas
      [s.loopStart, s.loopEnd] = [0.1, 0.1 + Math.floor(b.duration - 0.3)];
      s.playbackRate.value = tom;
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(vol, c.currentTime + sobe);
      s.connect(g).connect(n.startsWith('amb_') ? this.ar : this.leve);
      this.ouvido?.push(`${n}.mp3`);
      s.start(0, 0.1);
    }).catch(() => this.lacos.delete(n));
  }

  private lugar = '';
  /** No filme de abertura não há som de fundo, e os gestos dela seguem o roteiro. */
  private noFilme = false;
  /** Som de fundo do lugar, bem baixinho: um some enquanto o outro aparece. */
  private ambiente(lugar = this.lugar): void {
    const n = `amb_${this.lugar}`;
    if (this.lugar && (lugar !== this.lugar || !this.pode())) {
      this.continuo(n, false, 0, 1, 1.2);
      this.gravados.delete(n); // é grande: sai da memória
    }
    this.lugar = lugar;
    if (lugar && !this.noFilme) this.continuo(`amb_${lugar}`, true, 0.7, 1, 1.6);
  }

  /** Abre espaço para a voz: música, som de fundo e efeitos abaixam juntos. */
  private abaixa(sim: boolean): void {
    if (!this.ctx) return;
    const [t, k] = [this.ctx.currentTime, sim ? 0.08 : 0.25];
    this.fundo.gain.setTargetAtTime((sim ? FALA.fundo : 1) * this.realce, t, k);
    this.ar.gain.setTargetAtTime(sim ? FALA.ar : 1, t, k);
    this.leve.gain.setTargetAtTime(sim ? FALA.leve : 1, t, k);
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
    this.abaixa(false);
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
      this.abaixa(true);
      s.start();
      return b.duration / tom;
    } catch {
      return 0;
    }
  }

  /** Silencia só a música (na hora dos sininhos). */
  pausaMusica(sim: boolean): void { this.calada = sim; void this.troca(); }

  /* ---------- botões e avisos ---------- */
  /** O jeito do botão que está sendo apertado (quem descobre é toques.ts). */
  botao: Nome = 'toque';
  toque(): void { this.faz(this.botao, 1, this.botao === 'toque' ? ESCALA[Math.floor(Math.random() * 6)] : 0); }
  nao(): void { this.faz('nao'); }
  /** O aviso não fala por cima do "não". */
  aviso(): void { if (this.ctx && this.ctx.currentTime - (this.ultimo.get('nao') ?? -9) > 0.4) this.faz('aviso'); }
  moeda(): void { this.faz('moeda'); }
  festa(): void { this.faz('festa'); }
  nivel(cresceu = false): void { this.faz(cresceu ? 'cresce' : 'nivel'); }
  brilho(): void { this.faz('brilho'); }
  /** Sininho na nota pedida (igreja e filme). */
  sino(f: number): void {
    this.saidos++;
    this.fx('caixinha', 0.5, f / 1046.5);
    if (f < 1000) this.fx('kal', 0.4, f / 523.25); else this.fx('gloc', 0.22, f / 2093);
  }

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
    const n = g === 'passo' ? `passo_${PISO[this.faixa] ?? 'madeira'}` : g;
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
