import type { Capivara } from '../capivara';
import type { Parte } from '../dados';
import type { Par } from '../jogos/nucleo';
import { CODIGO, NAO, cifra, type Entre, type Ficha } from '../../servidor/regras.mjs';
import { CERCAS, Passeia } from './anda';
import { Bola } from './bola';
import { Conexao } from './conexao';
import css from './dupla.css?inline';
import { CASA, FASES, FIM, JOGOS_DUPLA, JUNTAS, PONTOS, TORCE, TelaAcesa, conviteDe, igual, type Onde } from './jogos';
import type { Guardada } from './volta';
import type { Mundo } from './ligar';
import { NOMES, Ponte } from './ponte';

/* Tudo o que aparece escrito sai destas listas: do outro celular só chegam números. */
const APELIDOS = ['da Pipoca', 'do Sol', 'da Lua', 'da Flor', 'do Mel', 'da Nuvem', 'do Rio', 'da Estrela'];
const DESENHOS: [string, string][] = [['laranja', 'Laranja'], ['ovelha', 'Ovelha'], ['banana', 'Banana'], ['coelho', 'Coelho'], ['melancia', 'Melancia'], ['leao', 'Leão'], ['maca', 'Maçã'], ['jumento', 'Jumento'], ['cenoura', 'Cenoura'], ['picole', 'Picolé'], ['bolinho', 'Bolinho'], ['rosquinha', 'Rosquinha']];
const BICHOS = new Set(['ovelha', 'coelho', 'leao', 'jumento']);
const FRUTAS: [string, string, string][] = [['laranja', 'Laranja', 'uma laranja'], ['maca', 'Maçã', 'uma maçã'], ['banana', 'Banana', 'uma banana'], ['melancia', 'Melancia', 'uma melancia']];
/** As mesmas cores de batom do camarim. */
const BATONS = ['#d9476a', '#f07a9a', '#b5322f', '#8e4a9e', '#e88a4a', '#4a90c9'];
const [CORACAO, PULO] = [3, 2];
/** Gesto: nome, fundo da foto, quanto tempo de pose, altura e distância da foto. */
const GESTOS: [string, number, number, number, number][] = [
  ['Oi', 0xffe0a3, 0.55, 1.15, 4.9], ['Dança', 0xffc9d6, 1.15, 1.05, 5.2], ['Pulo', 0xc3e6f7, 0.36, 1.35, 6], ['Coração', 0xffd4d4, 0.45, 1.25, 4.3], ['Palmas', 0xd9ecb4, 0.95, 1.1, 4.8], ['Gira', 0xdccff5, 0.3, 1.05, 5.2],
];
const SEM_REDE = 'Sem internet agora. Vamos brincar aqui!';
/** Uma piscada da internet menor que isto ninguém percebe; depois, a amiga brinca sozinha até o outro celular voltar. */
const PISCADA = 2.4;
/** Cor do carrinho e da plaquinha da amiga. */
const COR_DELA = 0xa77bd6;
const NIVEIS: [string, string][] = [['Fácil', 'ovelha'], ['Médio', 'coelho'], ['Difícil', 'leao']];
const LONGE = 0.92;
/** Lugares da dupla: `l` 0 e 1. No parquinho cada criança vê a sua à esquerda, do lado em que ela sobe nos brinquedos. */
const LUGARES = ['quintal', 'parque'] as const;
const CALCADA = { x: 0.82, z: 1.7 };
const TAN = Math.tan((17 * Math.PI) / 180);

export class Dupla {
  /** As duas estão juntas, no quintal ou no parquinho. */
  juntas = false;
  bola: Bola | null = null;
  readonly con: Conexao;
  readonly ponte: Ponte;
  /** Onde as duas estão, em que brinquedo ou joguinho (-1 = nenhum), e onde deveriam estar. Quem chamou decide; o outro pede. */
  tem: Onde = { ...CASA };
  private quer: Onde = { ...CASA };
  /** Pedido que ainda não teve resposta de quem chamou: se o recado se perdeu, repete. */
  private pedido: { o: Onde; t: number; n: number } | null = null;
  /** Número da última partida: igual nos dois celulares. */
  private rodada = 0;
  private novaEm = 0;
  private placar = { eu: { p: 0, e: 0, fim: false }, dela: { p: 0, e: 0, fim: false }, t: 0, manda: 0, aberto: false };
  private par: Par | null = null;
  private recadoJogo = '';
  private rosto = '';
  /** O outro celular foi embora de vez, mas a partida daqui continua até o fim. */
  private sozinha = false;
  private vidinha = 3;
  private salvo = 0;
  private readonly acesa = new TelaAcesa();
  private mudando = false;
  private viajando = false;
  /** Quantas vezes já foram no brinquedo, igual nos dois celulares. */
  conta = 0;
  private pulso = 0;
  private hora = -1;
  minha: Passeia | null = null;
  amiga: Passeia | null = null;
  private estado: 'fora' | 'esperando' | 'chegando' | 'juntas' | 'tchau' = 'fora';
  private outra: Promise<Capivara> | null = null;
  private ficha: Ficha | null = null;
  private fila: Entre[] = [];
  private vez = 0;
  private hud: HTMLElement | null = null;
  private modo: 'gestos' | 'frutas' | 'bola' | 'brinquedo' = 'gestos';
  private painelAlto = 0;
  private fotos: string[] = [];
  private nomes: HTMLElement[] = [];
  private pelos = 0;
  private redeOk = true;
  private amigoAqui = true;
  private pausado = false;
  private falta = 0;
  private acena = 1;
  private saindo = 0;
  private arrasta = false;
  private andouEm = 0;
  private gestoEm = 0;
  private ultimo = { g: -1, t: 0, dela: -1, tDela: 0, festa: 0 };
  private voando: { o: ReturnType<Mundo['modelo']>; f: number; paraMim: boolean; t: number; de: ReturnType<Mundo['v3']> }[] = [];
  /** Fizeram a festa de uma brincadeira. O prêmio fica para o fim: subir de nível não pode interromper as duas. */
  private completou = false;
  /** Medidas das plaquinhas, para não perguntar à tela a cada quadro. */
  private mede = { x: 0, l: 1, meia: [0, 0] };
  private readonly apelido = Math.floor(Math.random() * APELIDOS.length);
  /** O que a bola e os brinquedos usam para falar com o outro celular. */
  private readonly fio: { readonly lado: number; readonly rtt: number; manda(m: Entre): void };

  constructor(private readonly m: Mundo, onde: string) {
    const s = document.createElement('style');
    s.textContent = css;
    document.head.append(s);
    this.con = new Conexao(onde, {
      sala: (c) => this.mostraCodigo(c),
      junto: () => void this.junta(),
      nao: (q) => this.negou(q),
      recado: (r) => { if (r.t === 'ficha') this.recebeFicha(r); else if (this.estado === 'juntas') this.recebe(r); else if (this.fila.length < 40) this.fila.push(r); },
      amigo: (aqui) => { this.amigoAqui = aqui; if (aqui) { this.pausado = false; this.acerta(true); } },
      rede: (ok) => { this.redeOk = ok; if (ok) { this.amigoAqui = true; this.acerta(false); } },
      fim: (q) => this.acabou(q),
    });
    const con = this.con;
    this.fio = { get lado() { return con.lado; }, get rtt() { return con.rtt; }, manda: (x) => this.diz(x) };
    this.ponte = new Ponte(this.fio, (seg) => m.faz(seg));
    document.addEventListener('visibilitychange', () => { if (this.juntas) { this.con.manda({ t: 'pausa', v: document.hidden ? 1 : 0 }); if (!document.hidden) this.acerta(false); } });
    m.tela.addEventListener('pointerdown', (ev) => this.dedo(ev, 'desce'));
    m.tela.addEventListener('pointermove', (ev) => this.dedo(ev, 'move'));
    for (const n of ['pointerup', 'pointercancel']) m.tela.addEventListener(n, (ev) => this.dedo(ev as PointerEvent, 'sobe'));
  }

  /* ---------- chamar e entrar ---------- */
  private get janela(): HTMLElement { return document.querySelector<HTMLElement>('#janela')!; }
  private cartao(classe: string, html: string, x: (() => void) | null): HTMLElement {
    const j = this.janela;
    j.className = `on dupla ${classe}`;
    j.innerHTML = `<div class="cartao">${x ? `<button class="redondo fechar" aria-label="Fechar">${this.m.fechar}</button>` : ''}${html}</div>`;
    if (x) j.querySelector<HTMLElement>('.fechar')!.onclick = () => { this.m.som.toque(); x(); };
    return j;
  }
  private fecha(): void { const j = this.janela; if (j.classList.contains('dupla')) { j.className = ''; j.innerHTML = ''; } }
  private desenho(i: number): string { const [id] = DESENHOS[i]; return `<img src="${BICHOS.has(id) ? `./amigos/${id}.webp` : this.m.fotos[id]}" alt="${DESENHOS[i][1]}" draggable="false">`; }

  menu(): void {
    // já vai buscando a outra capibara enquanto a criança escolhe
    this.outra ??= this.m.nova().catch((e) => { this.outra = null; throw e; });
    this.outra.catch(() => 0);
    const j = this.cartao('', `<h2>Jogar em dupla</h2><div class="duas"><button id="d-chama"><img src="${this.m.arte('abraco')}" alt="">Chamar amigo</button><button id="d-entra"><img src="${this.m.arte('vila')}" alt="">Entrar</button></div>
      <p class="pais">Para os pais: aqui não há conversa. O jogo não envia nome, foto nem voz, só os gestos e a roupinha da capibara.</p>`, () => this.fecha());
    j.querySelector<HTMLElement>('#d-chama')!.onclick = () => { this.m.som.toque(); this.chama(); };
    j.querySelector<HTMLElement>('#d-entra')!.onclick = () => { this.m.som.toque(); this.entra(); };
  }
  private chama(): void {
    this.estado = 'esperando';
    this.acena = 0.9;
    this.acesa.liga(true);
    const j = this.cartao('inicio', `<h2>Chame seu amigo!</h2><p class="menor">Ele toca em <b>Entrar</b> e aperta estes desenhos:</p><div class="codigo">${'<b></b>'.repeat(CODIGO)}</div>
      <button class="acao verde" id="d-convite" hidden><span>Mandar convite</span></button>
      <p class="menor">Esperando<span class="espera"><i></i><i></i><i></i></span></p><button class="texto" id="b-chega">Cancelar</button>`, null);
    // com este nome o botão voltar do Android também cancela
    j.querySelector<HTMLElement>('#b-chega')!.onclick = () => { this.m.som.toque(); this.desiste(); };
    this.m.enquadra(0.8);
    this.m.fala('dupla_espera');
    this.con.comeca({ t: 'chama' });
  }
  private mostraCodigo(c: number[]): void {
    this.janela.querySelectorAll('.codigo b').forEach((b, i) => { setTimeout(() => { b.innerHTML = this.desenho(c[i]); this.m.som.bolha(); }, i * 160); });
    const b = this.janela.querySelector<HTMLElement>('#d-convite');
    if (!b || !(navigator.share || navigator.clipboard)) return;
    b.hidden = false;
    b.onclick = () => { this.m.som.toque(); void this.convida(c); };
    this.m.enquadra(0.8);
  }
  /** Manda o link pela folha de compartilhar do aparelho: o amigo toca e já entra, sem apertar os desenhos. */
  private async convida(c: number[]): Promise<void> {
    const url = `${location.origin}${location.pathname}?amigo=${conviteDe(c)}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Capibara', text: 'Vem brincar comigo no Capibara!', url });
      else { await navigator.clipboard.writeText(url); this.m.aviso('Convite copiado!'); }
    } catch { /* fechou sem mandar */ }
  }
  /** Chegou pelo link do amigo. */
  convidada(c: number[]): void {
    const j = this.cartao('', `<h2>Seu amigo chamou!</h2><div class="codigo">${c.map((d) => `<b>${this.desenho(d)}</b>`).join('')}</div><button class="acao verde" id="d-ok"><span>Brincar juntos</span></button>`, () => this.larga());
    this.outra ??= this.m.nova().catch((e) => { this.outra = null; throw e; });
    this.outra.catch(() => 0);
    j.querySelector<HTMLElement>('#d-ok')!.onclick = async () => {
      this.m.som.toque();
      j.querySelector('.cartao')!.classList.add('indo');
      if (!(await this.noQuintal())) return;
      this.estado = 'chegando';
      this.con.comeca({ t: 'entra', c });
    };
  }
  /** A página recarregou no meio da brincadeira: volta para a mesma sala. */
  volta_(g: Guardada): void {
    const j = this.cartao('', '<h2>Voltar a brincar?</h2><p>Seu amigo está esperando você!</p><button class="acao verde" id="d-ok"><span>Voltar</span></button>', () => this.larga());
    this.outra ??= this.m.nova().catch((e) => { this.outra = null; throw e; });
    this.outra.catch(() => 0);
    j.querySelector<HTMLElement>('#d-ok')!.onclick = async () => {
      this.m.som.toque();
      j.querySelector('.cartao')!.classList.add('indo');
      if (!(await this.noQuintal())) return;
      this.estado = 'chegando';
      this.con.retoma(g.k, g.lado);
    };
  }
  private larga(): void { this.vez++; this.con.tchau(); this.estado = 'fora'; this.fecha(); }
  private async noQuintal(): Promise<boolean> { const vez = ++this.vez; await this.m.casa(); return vez === this.vez; }
  private desiste(): void {
    this.vez++;
    this.con.tchau();
    this.estado = 'fora';
    this.acesa.liga(false);
    this.fecha();
    this.m.enquadra(0.8);
  }
  private entra(aviso = ''): void {
    const posto: number[] = [];
    const j = this.cartao('', `<h2>Entrar</h2><p class="menor">${aviso || 'Aperte os desenhos do seu amigo'}</p><div class="codigo">${'<b></b>'.repeat(CODIGO)}</div><div class="teclas">${DESENHOS.map(([, n], i) => `<button data-d="${i}" aria-label="${n}">${this.desenho(i)}</button>`).join('')}</div><button class="texto" id="d-apaga">Apagar</button>`,
      () => { this.con.tchau(); this.vez++; this.estado = 'fora'; this.fecha(); });
    const casas = [...j.querySelectorAll<HTMLElement>('.codigo b')];
    const pinta = () => casas.forEach((b, i) => {
      if (posto[i] === undefined) b.innerHTML = ''; else if (!b.firstChild) b.innerHTML = this.desenho(posto[i]);
      b.classList.toggle('agora', i === posto.length);
    });
    pinta();
    j.querySelectorAll<HTMLElement>('[data-d]').forEach((b) => { b.onclick = () => {
      if (posto.length >= CODIGO) return;
      posto.push(Number(b.dataset.d));
      this.m.som.bolha();
      pinta();
      if (posto.length < CODIGO) return;
      j.querySelector('.teclas')!.classList.add('indo');
      this.estado = 'chegando';
      this.con.comeca({ t: 'entra', c: posto });
    }; });
    j.querySelector<HTMLElement>('#d-apaga')!.onclick = () => { if (posto.length >= CODIGO) return; this.m.som.toque(); posto.pop(); pinta(); };
  }
  private negou(q: number): void {
    const { m } = this;
    m.som.nao();
    this.acesa.liga(false);
    if (this.estado === 'esperando') {
      this.estado = 'fora';
      m.enquadra(0.8);
      if (q === NAO.venceu) { this.recado('Ninguém chegou', 'Quer chamar de novo?', 'Chamar', () => this.chama()); return; }
      this.recado('Está cheio agora', 'Tente de novo daqui a pouquinho.', 'Está bem');
      return;
    }
    this.estado = 'fora';
    if (q === NAO.venceu) { this.recado('Seu amigo já saiu', 'Quer chamar de novo?', 'Chamar', () => this.chama()); return; }
    if (q === NAO.codigo) { this.entra('Não achei. Olhe de novo os desenhos!'); this.janela.querySelector('.codigo')?.classList.add('errou'); return; }
    this.recado('Vamos com calma', 'Espere um pouquinho e tente de novo.', 'Está bem');
  }
  private recado(titulo: string, texto: string, botao: string, faz: () => void = () => 0): void {
    const j = this.cartao('', `<h2>${titulo}</h2><p>${texto}</p><button class="acao verde" id="d-ok"><span>${botao}</span></button>`, () => this.fecha());
    j.querySelector<HTMLElement>('#d-ok')!.onclick = () => { this.m.som.toque(); this.fecha(); faz(); };
  }

  /* ---------- as duas juntas ---------- */
  private minhaFicha(): Ficha {
    const { e } = this.m;
    return { t: 'ficha', cor: cifra(e.cor), sexo: e.sexo === 'menino' ? 1 : 0, idade: this.m.idade(), roupa: Object.values(e.usa).filter(Boolean).map((id) => cifra(this.daLoja(id))).slice(0, 8), batom: BATONS.indexOf(e.maquiagem.batom) + 1, peso: Math.round(Math.max(-1, Math.min(1, e.peso)) * 10), a: this.apelido };
  }
  /** A roupa que a criança criou no ateliê não viaja: o amigo vê a da loja mais parecida. */
  private daLoja(id: string): string {
    const r = this.m.acha(id);
    if (r?.forma !== 'criada') return id;
    const tipo = (r.extra as { tipo?: string } | undefined)?.tipo;
    const nota = (x: typeof r) => +(x.forma === tipo) * 8 + +(x.a === r.a) * 4 + +(x.est === r.est) * 2 + +(x.b === r.b);
    return this.m.roupas().filter((x) => x.parte === r.parte && x.forma !== 'objeto').reduce((m, x) => (nota(x) > nota(m) ? x : m)).id;
  }
  private recebeFicha(f: Ficha): void {
    const nova = JSON.stringify(f) !== JSON.stringify(this.ficha);
    this.ficha = f;
    if (nova && this.amiga) void this.arruma(this.amiga.c);
  }
  /** Veste a capibara do outro celular com o que existe neste jogo; o que não existir aqui fica sem. */
  private async arruma(c: Capivara): Promise<void> {
    const f = this.ficha;
    const { m } = this;
    c.menina = f?.sexo !== 1;
    c.idade = f?.idade ?? 2;
    c.peso = (f?.peso ?? 0) / 10;
    c.ajusta();
    const usa: Partial<Record<Parte, string>> = {};
    for (const h of f?.roupa ?? []) { const r = m.roupas().find((x) => cifra(x.id) === h); if (r) usa[r.parte] = r.id; }
    m.veste(c, usa);
    c.maquiar(null, BATONS[(f?.batom ?? 0) - 1] ?? '');
    c.pelagem((this.pelos = m.pelos()));
    if (this.hud) { this.nomes[1].textContent = this.nome(); this.mede.meia[0] = 0; }
    await c.pintar(m.cores().find((x) => cifra(x) === f?.cor) ?? '').catch(() => 0);
    if (this.hud && this.tem.j < 0 && this.amiga?.c === c) { this.rosto = m.rosto(c, 0xe6d8f7); this.hud.querySelector<HTMLImageElement>('.rival img')!.src = this.rosto; }
  }
  private nome(): string { return `${this.ficha?.sexo === 1 ? 'Amigo' : 'Amiga'} ${APELIDOS[this.ficha?.a ?? 0]}`; }
  private async junta(): Promise<void> {
    const vez = ++this.vez;
    const { m } = this;
    this.estado = 'chegando';
    this.completou = false;
    this.redeOk = this.amigoAqui = true;
    this.pausado = false;
    this.fila = [];
    this.sozinha = false;
    this.acesa.liga(true);
    this.m.memoria.guarda(this.con.chave, this.con.lado);
    this.con.manda(this.minhaFicha());
    m.som.festa();
    this.janela.querySelector('.cartao')?.classList.add('parado');
    const ficha = async () => { for (let i = 0; i < 40 && !this.ficha; i++) await new Promise((r) => setTimeout(r, 100)); };
    try {
      const [c] = await Promise.all([this.outra ?? (this.outra = m.nova()), ficha()]);
      if (vez !== this.vez) return;
      m.cortina(async () => { if (vez === this.vez) await this.monta(c); }, 'quintal');
    } catch { this.outra = null; if (vez === this.vez) { this.con.tchau(); this.acabou('rede'); } }
  }
  private async monta(c: Capivara): Promise<void> {
    const { m } = this;
    await this.arruma(c);
    this.fecha();
    this.estado = 'juntas';
    this.juntas = true;
    document.body.classList.add('em-dupla');
    m.ocupa(true);
    this.retratos();
    const eu = this.con.lado ? 1 : -1;
    this.tem = { ...CASA };
    this.quer = { ...CASA };
    this.pedido = null;
    this.rodada = 0;
    this.mudando = false;
    this.conta = 0;
    this.pulso = 3; // quem voltou de uma página recarregada ouve primeiro onde o amigo está
    this.minha = new Passeia(m.capi);
    this.amiga = new Passeia(c);
    this.minha.poe(eu * LONGE, 0.2, -eu * 0.3);
    this.amiga.poe(-eu * LONGE, 0.2, eu * 0.3);
    c.humor = 'feliz';
    c.raiz.visible = true;
    c.raiz.scale.setScalar(1);
    m.cena.add(c.raiz);
    this.rosto = m.rosto(c, 0xe6d8f7);
    this.falta = this.saindo = 0;
    this.bola = new Bola(m, m.capi, c, this.fio, () => this.pintaBola(), (n) => this.contou(n));
    this.monta2d();
    m.enquadra();
    for (const r of this.fila.splice(0)) this.recebe(r);
    setTimeout(() => { if (this.estado !== 'juntas') return; m.capi.acenar(); c.acenar(); m.som.cuic(); m.fala('dupla_oi'); }, 700);
  }
  /** Fotos dela mesma em cada gesto, com a cor e a roupa que está usando, para os botões. */
  private retratos(): void {
    const { capi } = this.m;
    capi.humor = 'feliz';
    this.fotos = GESTOS.map(([, tom, t, alto, longe], i) => {
      capi.orar(0);
      for (let k = 0; k < 30; k++) capi.atualizar(0.07);
      if (i === CORACAO) capi.acariciar(); else this.pose(capi, i);
      for (let k = 0; k < Math.round(t / 0.03); k++) capi.atualizar(0.03);
      const s = 0.55 + 0.45 * capi.tamanho;
      return this.m.retrato(tom, alto * s, longe * s);
    });
    capi.orar(0);
    for (let k = 0; k < 30; k++) capi.atualizar(0.07);
  }
  private monta2d(): void {
    const { m } = this;
    const h = (this.hud = document.createElement('div'));
    h.id = 'dupla';
    h.innerHTML = `<div class="placar"><img src="${m.fotos.laranja}" alt=""><b>0</b></div><b class="placa eu">Eu</b><b class="placa dela"></b><b class="rede"></b><button class="passeio"></button><button class="passeio jogar"><img src="./jogos/jogar.webp" alt="" draggable="false"><span>Jogos</span></button><div class="rival"><img src="${this.rosto}" alt=""><b>0</b></div><button class="redondo sai" aria-label="Parar de jogar em dupla">${m.fechar}</button><div class="painel"></div>`;
    this.nomes = [...h.querySelectorAll<HTMLElement>('.placa')];
    this.nomes[1].textContent = this.nome();
    h.querySelector<HTMLElement>('.sai')!.onclick = () => { m.som.toque(); this.pergunta(); };
    h.querySelector<HTMLElement>('.passeio')!.onclick = () => { m.som.toque(); this.leva(this.tem.l ? 0 : 1); };
    h.querySelector<HTMLElement>('.jogar')!.onclick = () => { m.som.toque(); this.escolhe(); };
    document.querySelector('#ui')!.append(h);
    this.painelAlto = 0;
    this.placaPasseio();
    this.painel('gestos');
  }
  /** O botão de ir juntas ao parquinho, ou de voltar para o quintal. */
  private placaPasseio(): void {
    const b = this.hud?.querySelector<HTMLElement>('.passeio');
    if (b) b.innerHTML = this.tem.l ? `<img src="${this.m.arte('quintal')}" alt="" draggable="false"><span>Quintal</span>` : `<img src="${this.m.fotos.q_gangorra}" alt="" draggable="false"><span>Parquinho</span>`;
  }
  private painel(modo: Dupla['modo']): void {
    const { m, hud } = this;
    if (!hud) return;
    this.modo = modo;
    hud.classList.toggle('jogo', modo === 'bola');
    hud.classList.toggle('montadas', modo === 'brinquedo');
    const p = hud.querySelector<HTMLElement>('.painel')!;
    if (modo === 'gestos') {
      const botao = ([n]: (typeof GESTOS)[number], i: number) => `<button class="item" data-g="${i}"><img src="${this.fotos[i]}" alt="" draggable="false">${i === CORACAO ? `<i><img src="${m.arte('m_coracao')}" alt=""></i>` : ''}<span>${n}</span></button>`;
      const brinquedos = () => NOMES.map((id, i) => `<button class="item fruta parque" data-b="${i}"><img src="${m.fotos[`q_${id}`]}" alt="" draggable="false"><span>${m.brinquedos[id].nome}</span></button>`).join('');
      p.innerHTML = this.tem.l ? brinquedos() + GESTOS.map(botao).slice(0, 4).join('') : GESTOS.map(botao).join('')
        + `<button class="item fruta jogo" id="d-fruta"><img src="${m.fotos.maca}" alt="" draggable="false"><span>Presente</span></button><button class="item fruta jogo" id="d-bola"><img src="${m.fotos.laranja}" alt="" draggable="false"><span>Laranja</span></button>`;
      p.querySelectorAll<HTMLElement>('[data-g]').forEach((b) => { b.onclick = () => this.gesto(Number(b.dataset.g), b); });
      p.querySelectorAll<HTMLElement>('[data-b]').forEach((b) => { b.onclick = () => { m.som.toque(); this.leva(1, Number(b.dataset.b)); }; });
      if (!this.tem.l) {
        p.querySelector<HTMLElement>('#d-fruta')!.onclick = () => { m.som.toque(); this.painel('frutas'); };
        p.querySelector<HTMLElement>('#d-bola')!.onclick = () => { m.som.toque(); this.bola?.comeca(); };
      }
      this.painelAlto = p.offsetHeight;
      hud.parentElement!.style.setProperty('--painel', `${this.painelAlto}px`);
      document.body.style.setProperty('--painel', `${this.painelAlto}px`);
    } else if (modo === 'frutas') {
      p.innerHTML = FRUTAS.map(([id, n], i) => `<button class="item fruta" data-f="${i}"><img src="${m.fotos[id]}" alt="" draggable="false"><span>${n}</span></button>`).join('') + '<button class="texto" id="d-volta">Voltar</button>';
      p.querySelectorAll<HTMLElement>('[data-f]').forEach((b) => { b.onclick = () => { this.painel('gestos'); const f = Number(b.dataset.f); this.diz({ t: 'fruta', f }); this.joga(f, false); m.capi.pular(); m.som.pulo(); }; });
      p.querySelector<HTMLElement>('#d-volta')!.onclick = () => { m.som.toque(); this.painel('gestos'); };
    } else if (modo === 'brinquedo') {
      const id = NOMES[this.tem.b];
      const { toque, festa } = m.brinquedos[id];
      // o mesmo desenho dos botões do parquinho sozinho
      p.innerHTML = `<div class="estrelinhas" aria-live="polite"><b>0</b>${`<img src="${m.fotos.p_estrela}" alt="">`.repeat(festa)}</div><div class="embalo"><button class="lado" id="d-desce"><i>${m.volta}</i><span>Sair</span></button><button id="b-impulso"><img src="${m.fotos[`q_${id}`]}" alt="" draggable="false"><span>${toque}</span></button>${id === 'balanco' ? '<button class="lado" id="d-troca"><img src="./arte/capi.webp" alt=""><span>Trocar</span></button>' : '<div class="lado"></div>'}</div>`;
      const g = p.querySelector<HTMLElement>('#b-impulso')!;
      g.onpointerdown = (ev) => { ev.preventDefault(); this.empurra(); };
      g.onclick = (ev) => { if (!ev.detail) this.empurra(); };
      p.querySelector<HTMLElement>('#d-desce')!.onclick = () => { m.som.toque(); this.leva(1); };
      p.querySelector<HTMLElement>('#d-troca')?.addEventListener('click', () => { m.som.toque(); this.ponte.troca(); });
      this.hora = -1;
      this.pintaConta();
    } else {
      p.innerHTML = `<button class="acao bola"><img src="${m.fotos.laranja}" alt=""><span></span></button><button class="texto" id="d-para">Parar</button>`;
      p.querySelector<HTMLElement>('.bola')!.onpointerdown = () => this.bola?.toca();
      p.querySelector<HTMLElement>('#d-para')!.onclick = () => { m.som.toque(); this.bola?.para_(); };
    }
  }
  private pintaBola(): void {
    const { bola: b, hud } = this;
    if (!b || !hud) return;
    if (!b.viva) { if (this.modo === 'bola') { this.painel('gestos'); this.voltaLugar(); } return; }
    if (this.modo !== 'bola') { this.painel('bola'); this.voltaLugar(); }
    const x = hud.querySelector<HTMLElement>('.bola')!;
    x.classList.toggle('vai', b.fase === 'minha' || b.podePegar);
    x.querySelector('span')!.textContent = b.fase === 'minha' ? 'Joga!' : b.fase === 'vindo' ? 'Pega!' : 'Espera';
    const c = hud.querySelector<HTMLElement>('.placar b')!;
    if (c.textContent !== String(b.n)) { c.textContent = String(b.n); c.classList.remove('subiu'); void c.offsetWidth; c.classList.add('subiu'); }
  }
  /** Para brincar de laranja, cada uma vai para o seu lado. */
  private voltaLugar(): void {
    const eu = this.con.lado ? 1 : -1;
    this.minha?.vai(eu * 1.02, 0.25);
    this.amiga?.vai(-eu * 1.02, 0.25);
  }
  private contou(n: number): void {
    const { m } = this;
    m.alegra(1);
    if (!n || n % 5) return;
    m.som.festa();
    for (const c of [m.capi, this.amiga?.c]) { if (!c) continue; c.orar(0); c.agir('comemora'); this.brilha(c, 8); }
    this.completou = true;
  }
  private brilha(c: Capivara, n: number): void {
    const { m } = this;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; m.solta('brilho', c.raiz.position.clone().add(m.v3(Math.cos(a) * 0.6, 0.5 + Math.random() * 1.2, 0.5)), 0.045 + Math.random() * 0.045, m.v3(Math.cos(a), 0.8 + Math.random(), 0.2), 1.1, 1.2); }
  }

  /* ---------- gestos e presentes ---------- */
  private pose(c: Capivara, g: number): void {
    c.orar(0); // larga o gesto de antes
    if (g === 0) c.acenar();
    else if (g === PULO) c.pular();
    else if (g !== CORACAO) c.agir((['', 'danca', '', '', 'palmas', 'gira'] as const)[g] as 'danca');
  }
  private faz(g: number, minha: boolean): void {
    const { m } = this;
    const [de, para] = minha ? [m.capi, this.amiga!.c] : [this.amiga!.c, m.capi];
    this.pose(de, g);
    const q = minha ? 1 : 0.7;
    if (g === 0) m.som.cuic();
    else if (g === 1) [523, 659, 784].forEach((f, i) => setTimeout(() => m.som.sino(f), i * 170));
    else if (g === PULO) m.som.pulo();
    else if (g === 4) for (let i = 0; i < 4; i++) m.som.fx('mole1', 0.5 * q, 1.5, 0.3 + i * 0.27);
    else if (g === 5) m.som.fx('sopro', 0.6 * q, 1.25);
    else {
      m.som.brilho();
      de.acariciar();
      const [a, b] = [de.raiz.position, para.raiz.position];
      for (let i = 0; i < 7; i++) m.solta('coracao', m.v3(a.x + (Math.random() - 0.5) * 0.5, 1.35 * de.tamanho + (Math.random() - 0.5) * 0.4, a.z + 0.55), 0.07, m.v3((b.x - a.x) * (0.55 + Math.random() * 0.3), 0.35 + Math.random() * 0.5, (b.z - a.z) * 0.5), 1.3 + Math.random() * 0.3);
      setTimeout(() => { if (this.juntas) para.acariciar(); }, 1000);
    }
    const [u, agora] = [this.ultimo, performance.now()];
    if (minha) { u.g = g; u.t = agora; } else { u.dela = g; u.tDela = agora; }
    // fizeram a mesma coisa quase juntas: festinha
    if (u.g === u.dela && Math.abs(u.t - u.tDela) < 2500 && agora - u.festa > 6000) {
      u.festa = agora;
      setTimeout(() => { if (!this.juntas) return; m.som.festa(); this.brilha(m.capi, 7); this.brilha(this.amiga!.c, 7); }, 500);
    }
  }
  private gesto(g: number, b?: HTMLElement): void {
    const agora = performance.now();
    if (agora - this.gestoEm < 320 || !this.juntas || !this.amiga) return;
    this.gestoEm = agora;
    if (b) { b.classList.remove('foi'); void b.offsetWidth; b.classList.add('foi'); }
    this.diz({ t: 'gesto', g });
    this.faz(g, true);
    this.m.alegra(1);
    // sozinha, a amiga responde fazendo igual
    if (this.dorme) setTimeout(() => { if (this.dorme && this.estado === 'juntas' && this.tem.b < 0 && this.tem.j < 0) this.faz(g, false); }, 900);
  }
  /** A fruta voa de uma para a outra. */
  private joga(f: number, paraMim: boolean): void {
    if (this.voando.length > 5) return;
    const { m } = this;
    const de = (paraMim ? this.amiga!.c : m.capi).pontoBoca(m.v3());
    const o = m.modelo(`c_${FRUTAS[f][0]}`, 0.6);
    o.position.copy(de);
    m.cena.add(o);
    this.voando.push({ o, f, paraMim, t: 0, de: de.add(m.v3(0, -0.2, 0.35)) });
  }
  private voa(dt: number): void {
    const { m } = this;
    for (let i = this.voando.length - 1; i >= 0; i--) {
      const v = this.voando[i];
      const c = v.paraMim ? m.capi : this.amiga!.c;
      v.t += dt / 1.35;
      const u = Math.min(1, v.t);
      const boca = c.pontoBoca(m.v3());
      boca.z += 0.16;
      v.o.position.lerpVectors(v.de, boca, u);
      v.o.position.y += 4 * u * (1 - u) * 0.95;
      v.o.position.z += Math.sin(u * Math.PI) * 0.35; // passa na frente dos focinhos
      if (u > 0.85) v.o.scale.setScalar(0.6 - (u - 0.85) * 1.8);
      v.o.rotation.y += dt * 4;
      if (!this.bola?.viva) c.abrirBoca(u > 0.45 && u < 1 ? 1 : 0);
      if (u < 1) continue;
      m.cena.remove(v.o);
      this.voando.splice(i, 1);
      c.abrirBoca(0);
      c.comer();
      m.som.morde('mole', 0);
      m.som.mastiga('mole', 0.25);
      for (let k = 0; k < 4; k++) m.solta('coracao', c.raiz.position.clone().add(m.v3((Math.random() - 0.5) * 0.9, 1.6 * c.tamanho, 0.6)), 0.07, m.v3((Math.random() - 0.5) * 0.4, 0.8, 0), 1.2);
      if (!v.paraMim) continue;
      m.guarda(FRUTAS[v.f][0]);
      m.alegra(2);
      m.aviso(`Você ganhou ${FRUTAS[v.f][2]}!`);
      m.fala('dupla_fruta');
    }
  }

  /* ---------- recados do outro celular ---------- */
  private recebe(r: Entre): void {
    const a = this.amiga;
    if (!a) return;
    if (r.t === 'anda') a.vai(this.tem.l ? -r.x : r.x, r.z);
    else if (r.t === 'brinca') this.chegouOnde({ ...CASA, l: r.l, b: r.b });
    else if (r.t === 'jogo') this.chegouOnde({ l: 0, b: -1, j: r.j, n: r.n, f: r.f, v: r.v });
    else if (r.t === 'dado') { if (this.tem.j >= 0 && r.v === this.tem.v) this.dado(r.q, r.s); }
    else if (r.t === 'conta') { if (this.con.lado && r.n !== this.conta) this.contouBrinquedo(r.n); }
    else if (r.t === 'pausa') { const antes = this.dorme; this.pausado = r.v === 1; if (!this.pausado && antes) this.acerta(true); }
    else if (this.tem.j >= 0) return; // no joguinho não tem gesto nem presente
    else if (this.ponte.brinquedo) this.ponte.recebe(r); // no brinquedo não tem gesto nem presente
    else if (r.t === 'gesto') this.faz(r.g, false);
    else if (r.t === 'fruta') { a.c.pular(); this.m.som.pulo(); this.joga(r.f, true); }
    else if (r.t === 'bola' && !this.tem.l) this.bola?.recebe(r.q, r.n);
  }
  /** Manda um recado, se o outro celular está ouvindo. */
  private diz(m: Entre): void { if (!this.dorme) this.con.manda(m); }
  private lugar(): void { if (this.minha) this.con.manda({ t: 'anda', ...this.minha.alvo }); }
  /** Acertam a brincadeira depois de uma falha. `fiquei`: quem voltou foi o amigo, e vale onde eu estou; se quem voltou fui eu, espero ele contar. */
  private acerta(fiquei: boolean): void {
    if (!this.con.junto) return;
    this.con.manda(this.minhaFicha());
    if (this.estado !== 'juntas') return;
    if (this.tem.b < 0 && this.tem.j < 0 && !this.mudando) this.lugar();
    if (!fiquei) { this.pulso = Math.max(this.pulso, 1.6); if (this.bola?.viva) this.bola.refaz(); return; }
    this.con.manda(this.recadoDe(this.quer));
    if (this.con.lado === 0 && this.quer.b >= 0) this.con.manda({ t: 'conta', n: this.conta });
    this.bola?.refaz();
    if (this.tem.j >= 0) { const { eu } = this.placar; this.con.manda({ t: 'dado', q: eu.fim ? FIM : PONTOS, v: this.tem.v, s: eu.fim ? [eu.p, eu.e] : [eu.p] }); }
  }
  private recadoDe(o: Onde): Entre { return o.j >= 0 ? { t: 'jogo', j: o.j, n: o.n, f: o.f, v: o.v } : { t: 'brinca', l: o.l, b: o.b }; }
  /** Conta ao outro celular onde estou; quem chamou conta também onde as duas estão. */
  private situa(): void {
    if (this.tem.b < 0 && this.tem.j < 0 && !this.mudando) this.lugar();
    if (this.con.lado === 0) { this.con.manda(this.recadoDe(this.quer)); if (this.quer.b >= 0) this.con.manda({ t: 'conta', n: this.conta }); }
  }

  /* ---------- passear juntas: quintal, parquinho e brinquedos ---------- */
  /** Esta criança quer ir para um lugar ou brinquedo. Sem sinal do amigo, vai sozinha; quando ele voltar, vale onde ela está. */
  leva(l: number, b = -1): void { this.quero({ ...CASA, l: b < 0 ? l : 1, b }); }
  private quero(o: Onde): void {
    if (this.estado !== 'juntas') return;
    if (this.con.lado && !this.dorme) { this.pedido = { o, t: 0, n: 0 }; this.con.manda(this.recadoDe(o)); } else this.decide(o);
  }
  /** Chegou do outro celular um lugar: de quem entrou é um pedido, de quem chamou é a decisão. */
  private chegouOnde(o: Onde): void {
    if (o.j >= JOGOS_DUPLA.length) return;
    if (this.con.lado) {
      const { pedido } = this;
      if (pedido && (o.j === pedido.o.j && (o.j >= 0 || (o.l === pedido.o.l && o.b === pedido.o.b)))) this.pedido = null;
      // pedi e a resposta ainda é a de antes: espera a certa chegar
      this.vaiPara(o);
      return;
    }
    if (o.j >= 0 && !o.v && this.quer.j === o.j && performance.now() - this.novaEm < 4000) { this.con.manda(this.recadoDe(this.quer)); return; } // o mesmo pedido, repetido
    this.decide(o);
  }
  private decide(o: Onde): void {
    if (o.j >= 0 && !o.v) { o = { ...o, v: (Math.max(this.rodada, this.quer.v) % 9999) + 1 }; this.novaEm = performance.now(); }
    this.pedido = null;
    this.vaiPara(o);
    if (!this.con.lado) this.con.manda(this.recadoDe(this.quer));
  }
  private vaiPara(o: Onde): void {
    if (igual(o, this.quer)) return;
    if (o.j >= 0) this.rodada = Math.max(this.rodada, o.v);
    this.quer = o.j >= 0 ? o : { ...CASA, l: o.b < 0 ? o.l : 1, b: o.b };
    void this.muda();
  }
  /** Vai de onde estão até onde deveriam estar, uma coisa de cada vez, mesmo que mudem de ideia no caminho. */
  private async muda(): Promise<void> {
    if (this.mudando) return;
    this.mudando = true;
    const vez = this.vez;
    while (!igual(this.tem, this.quer)) {
      const [de, q] = [this.tem, { ...this.quer }];
      const { l, b } = q;
      this.bola?.para_(false);
      this.fecha();
      if (de.j < 0 && q.j < 0 && de.b >= 0 && l && b < 0) await this.ponte.sai(); // desce com calma
      if (vez !== this.vez) return;
      // a gangorra fica ali na frente da calçadinha: vão a pé
      if (de.j < 0 && q.j < 0 && de.l && l && Math.max(de.b, b) === 0 && Math.min(de.b, b) < 0) this.chega(l, b, false);
      else await new Promise<void>((pronto) => { this.m.cortina(() => {
        if (vez === this.vez) { this.saiJogo(); if (q.j >= 0) this.entraJogo(q); else this.chega(l, b, true); }
        pronto();
      }, q.j >= 0 ? 'jogo' : LUGARES[l]); });
      if (vez !== this.vez) return;
    }
    this.mudando = false;
    if (this.tem.b < 0 && this.tem.j < 0) this.lugar();
  }
  /** `salta`: atrás da passagem, já aparecem no lugar. */
  private chega(l: number, b: number, salta: boolean): void {
    const { m, minha, amiga } = this;
    const parque = m.parque();
    if (!minha || !amiga || !parque) return;
    this.ponte.larga();
    const outro = l !== this.tem.l;
    this.tem = { ...CASA, l, b };
    if (outro) {
      parque.convidado(l ? amiga.c : null);
      parque.contou = l ? () => { if (!this.con.lado || this.dorme) this.contouBrinquedo(this.conta + 1); } : null;
      this.viajando = true;
      m.vai(LUGARES[l]);
      this.viajando = false;
      m.ocupa(true);
      amiga.c.raiz.visible = true;
      this.placaPasseio();
    }
    minha.cerca = amiga.cerca = CERCAS[l];
    const eu = l || !this.con.lado ? -1 : 1;
    const [x, z, vira] = l ? [CALCADA.x, CALCADA.z, 0.2] : [LONGE, 0.2, 0.3];
    if (salta) { minha.poe(eu * x, z, -eu * vira); amiga.poe(-eu * x, z, eu * vira); } else { minha.fica(); amiga.fica(); if (b < 0) { minha.vai(eu * x, z); amiga.vai(-eu * x, z); } }
    this.conta = 0;
    if (b >= 0) {
      const q = parque.brinquedo(NOMES[b]);
      if (salta) parque.perto(q);
      void this.ponte.senta(q, m.capi, amiga.c).then(() => { if (this.ponte.brinquedo === q) m.fala(b === 1 && this.con.lado ? 'parque_empurra' : `parque_${q.id}`); });
      parque.luz(q.vista().alvo.clone().setY(0.8), 1.2);
      this.painel('brinquedo');
    } else {
      if (l) parque.luz(m.v3(0, 0.8, 0.4), 1.35);
      this.painel('gestos');
    }
    m.enquadra(salta ? 0 : 1);
  }
  private empurra(): void {
    const x = this.hud?.querySelector<HTMLElement>('#b-impulso');
    if (x) { x.classList.remove('foi'); void x.offsetWidth; x.classList.add('foi'); }
    this.ponte.impulso();
  }
  private contouBrinquedo(n: number): void {
    const { m } = this;
    if (this.tem.b < 0) return;
    this.conta = n;
    if (!this.con.lado) this.con.manda({ t: 'conta', n });
    this.pintaConta();
    if (!n) return;
    const { festa } = m.brinquedos[NOMES[this.tem.b]];
    m.alegra(1);
    if (n % festa) { m.som.fx('bolha', 0.2, 1 + (n % festa) * 0.06); return; }
    m.som.festa();
    for (const c of [m.capi, this.amiga!.c]) this.brilha(c, 8);
    if (n === festa) m.fala(festa === 10 ? 'parque_dez' : 'parque_cinco');
    this.completou = true;
  }
  private pintaConta(): void {
    const c = this.hud?.querySelector<HTMLElement>('.estrelinhas');
    if (!c) return;
    const { festa } = this.m.brinquedos[NOMES[this.tem.b]];
    const cheias = this.conta && this.conta % festa === 0 ? festa : this.conta % festa;
    c.querySelector('b')!.textContent = String(this.conta);
    c.classList.toggle('festa', cheias === festa);
    c.querySelectorAll('img').forEach((x, i) => x.classList.toggle('tem', i < cheias));
  }

  /* ---------- joguinhos em dupla ---------- */
  /** A janela de escolher o joguinho, e depois a dificuldade. */
  private escolhe(): void {
    const { m } = this;
    const l = m.jogos.todos().filter((x) => JOGOS_DUPLA.includes(x.id)).sort((a, b) => JOGOS_DUPLA.indexOf(a.id) - JOGOS_DUPLA.indexOf(b.id));
    const j = this.cartao('brincar', `<h2>Jogar juntos</h2><div class="jogos">${l.map((x) => `<button data-jogo="${x.id}" ${x.aberto ? '' : 'class="preso"'}><img src="${x.foto}" alt=""><strong>${x.nome}</strong>${x.aberto ? '' : `<span><img src="${m.arte('nivel')}" alt="">Nível ${x.abre}</span>`}</button>`).join('')}</div>`, () => { this.fecha(); if (this.placar.aberto) this.mostraPlacar(); });
    j.querySelectorAll<HTMLElement>('[data-jogo]').forEach((b) => { b.onclick = () => {
      const x = l.find((q) => q.id === b.dataset.jogo)!;
      if (!x.aberto) { m.som.nao(); m.aviso(`Abre no nível ${x.abre}!`); return; }
      m.som.toque();
      this.nivel(x);
    }; });
  }
  private nivel(x: { id: string; nome: string; foto: string }): void {
    const { m } = this;
    const j = this.cartao('brincar', `<h2>${x.nome}</h2><div class="capa"><img src="${x.foto}" alt=""></div><div class="niveis juntas">${NIVEIS.map(([n, bicho], i) => `<button data-n="${i}" class="n${i} ativo"><img src="./amigos/${bicho}.webp" alt=""><strong>${n}</strong></button>`).join('')}</div>`, () => this.escolhe());
    j.querySelectorAll<HTMLElement>('[data-n]').forEach((b) => { b.onclick = () => { m.som.toque(); this.joguinho(x.id, Number(b.dataset.n), Math.floor(Math.random() * FASES)); }; });
  }
  /** Chama as duas para um joguinho. */
  joguinho(id: string, n: number, f: number): void {
    const j = JOGOS_DUPLA.indexOf(id);
    if (j < 0) return;
    this.fecha();
    this.quero({ l: 0, b: -1, j, n, f, v: 0 });
  }
  private entraJogo(q: Onde): void {
    const { m, amiga } = this;
    if (!amiga) return;
    if (this.tem.l || this.tem.b >= 0) this.chega(0, -1, true);
    const id = JOGOS_DUPLA[q.j];
    this.painel('gestos');
    amiga.c.raiz.visible = false;
    const { con } = this;
    this.par = {
      manda: con.lado === 0, amiga: amiga.c, foto: this.rosto, cor: COR_DELA, aqui: () => !this.dorme, atraso: () => Math.min(0.6, con.rtt / 2000),
      diz: (a, ...s) => this.diz({ t: 'dado', q: a, v: q.v, s }), ouve: null, aviso: (x) => { if (this.recadoJogo !== x) { this.recadoJogo = x; this.faixa(); } },
      fim: (e, p) => this.acabei(e, p), sai: () => { if (this.sozinha) this.vaiEmbora(); else this.leva(0); },
    };
    this.placar = { eu: { p: 0, e: 0, fim: false }, dela: { p: 0, e: 0, fim: false }, t: 0, manda: 0, aberto: false };
    this.recadoJogo = '';
    this.tem = { ...q, l: 0, b: -1 };
    this.hud?.classList.add('em-jogo');
    this.hud?.classList.toggle('corre', id === JUNTAS);
    if (!m.jogos.entra(id, q.n, q.f, this.par)) { this.saiJogo(); this.quer = { ...CASA }; return; }
    this.pintaRival();
    this.faixa();
  }
  /** Desmonta o joguinho e devolve as duas ao quintal (atrás da passagem). */
  private saiJogo(): void {
    if (this.tem.j < 0) return;
    const { m, amiga, minha } = this;
    this.tem = { ...CASA };
    this.par = null;
    this.placar.aberto = false;
    this.recadoJogo = '';
    this.hud?.classList.remove('em-jogo', 'corre');
    this.fecha();
    m.jogos.sai();
    m.ocupa(true);
    const eu = this.con.lado ? 1 : -1;
    if (minha) { minha.cerca = CERCAS[0]; minha.poe(eu * LONGE, 0.2, -eu * 0.3); }
    if (amiga) {
      const { c } = amiga;
      c.jeito = null;
      c.assento.set(0, 0, 0);
      c.abrirBoca(0);
      c.raiz.scale.setScalar(1);
      c.raiz.visible = true;
      c.humor = 'feliz';
      c.pelagem((this.pelos = m.pelos()));
      amiga.cerca = CERCAS[0];
      amiga.poe(-eu * LONGE, 0.2, eu * 0.3);
    }
    this.faixa();
    m.enquadra();
  }
  /** Pontos e fim da partida, contados pelo outro celular. */
  private dado(q: number, s: number[]): void {
    const { dela, aberto } = this.placar;
    if (q >= 10) { this.par?.ouve?.(q, s); return; }
    if (q === TORCE) { this.torcida(); return; }
    const antes = dela.p;
    dela.p = Math.max(0, Math.round(s[0] ?? 0));
    if (q === FIM) { dela.fim = true; dela.e = Math.max(1, Math.min(3, Math.round(s[1] ?? 1))); }
    if (dela.p !== antes) this.pintaRival();
    if (aberto) this.mostraPlacar();
  }
  private pintaRival(): void {
    const b = this.hud?.querySelector<HTMLElement>('.rival b');
    if (!b) return;
    b.textContent = String(this.placar.dela.p);
    b.classList.remove('subiu'); void b.offsetWidth; b.classList.add('subiu');
  }
  /** O amigo, que já terminou, mandou um coração. */
  private torcida(): void {
    const r = this.hud?.querySelector<HTMLElement>('.rival');
    if (!r) return;
    this.m.som.brilho();
    for (let i = 0; i < 4; i++) { const c = new Image(); c.src = this.m.arte('m_coracao'); c.className = 'torce'; c.style.setProperty('--i', String(i)); r.append(c); setTimeout(() => c.remove(), 1700); }
  }
  /** Terminei a minha partida. */
  private acabei(e: number, p: number): void {
    const { eu } = this.placar;
    Object.assign(eu, { p, e, fim: true });
    this.placar.t = 0;
    this.diz({ t: 'dado', q: FIM, v: this.tem.v, s: [p, e] });
    this.mostraPlacar();
    this.m.fala('fim');
  }
  private mostraPlacar(): void {
    const { m, placar } = this, { eu, dela } = placar;
    if (this.tem.j < 0) return;
    const novo = !placar.aberto;
    placar.aberto = true;
    const espera = !dela.fim && !this.dorme && placar.t < 50;
    const linha = (q: typeof eu, foto: string, nome: string) => `<div class="linha"><img src="${foto}" alt=""><strong>${nome}</strong><span>${q.fim ? Array.from({ length: 3 }, (_, i) => `<img src="${m.arte('m_estrela')}" class="${i < q.e ? '' : 'falta'}" alt="">`).join('') : ''}</span><b>${q.p}</b></div>`;
    const linhas = [linha(eu, this.fotos[0], 'Eu')];
    if (!this.sozinha || dela.fim) linhas.push(linha(dela, this.rosto, this.nome()));
    const titulo = espera || linhas.length < 2 || !dela.fim ? 'Muito bem!' : eu.p === dela.p ? 'Vocês empataram!' : `Juntos: ${eu.p + dela.p} pontos!`;
    const j = this.cartao(`brincar resultado${novo ? '' : ' parado'}`, `<h2>${titulo}</h2>${linhas.join('')}${espera
      ? '<p class="menor">Seu amigo ainda está jogando</p><button class="acao" id="d-torce"><span>Torcer</span></button>'
      : this.sozinha ? '<button class="acao verde" id="d-casa"><span>Continuar</span></button>'
        : `<button class="acao verde" id="d-denovo"><span>De novo</span></button><div class="passos"><button class="acao" id="d-outro"><span>Outro jogo</span></button><button class="acao" id="d-casa"><span>Quintal</span></button></div>`}`, null);
    const liga = (id: string, f: () => void) => { const b = j.querySelector<HTMLElement>(id); if (b) b.onclick = () => { m.som.toque(); f(); }; };
    liga('#d-torce', () => { this.diz({ t: 'dado', q: TORCE, v: this.tem.v, s: [] }); m.coracao(); });
    liga('#d-denovo', () => this.joguinho(JOGOS_DUPLA[this.tem.j], this.tem.n, (this.tem.f + 1) % FASES));
    liga('#d-outro', () => this.escolhe());
    liga('#d-casa', () => { this.fecha(); if (this.sozinha) this.vaiEmbora(); else this.leva(0); });
  }
  /** O amigo foi embora de vez no meio da partida: acabou a daqui, volta ao quintal normal. */
  private vaiEmbora(): void { const vez = ++this.vez; this.m.cortina(() => { if (vez === this.vez) this.desmonta(true); }, 'quintal'); }
  /** O aviso no alto: a rede, o amigo longe ou um recado do joguinho. */
  private faixa(): void {
    const x = this.hud?.querySelector<HTMLElement>('.rede');
    if (!x) return;
    const t = this.sozinha ? '' : this.dorme ? (this.redeOk ? 'Seu amigo já volta. Continue!' : 'Internet voltando. Continue!') : this.recadoJogo;
    if (x.textContent !== t) x.textContent = t;
    x.classList.toggle('on', !!t);
  }
  private passoJogo(dt: number): void {
    const { placar: p, m } = this;
    p.t += dt;
    if (!p.eu.fim) {
      const agora = m.jogos.pontos();
      if ((p.manda -= dt) <= 0 && agora !== p.eu.p) { p.manda = 0.5; p.eu.p = agora; this.diz({ t: 'dado', q: PONTOS, v: this.tem.v, s: [agora] }); }
    } else if (p.aberto && !p.dela.fim && this.janela.querySelector('#d-torce') && (this.dorme || p.t > 50)) this.mostraPlacar();
  }

  /* ---------- fim ---------- */
  private pergunta(): void {
    const j = this.cartao('', '<h2>Quer parar?</h2><button class="acao verde" id="d-fica"><span>Continuar</span></button><button class="texto" id="d-vai">Parar de jogar em dupla</button>', () => this.fecha());
    j.querySelector<HTMLElement>('#d-fica')!.onclick = () => { this.m.som.toque(); this.fecha(); };
    j.querySelector<HTMLElement>('#d-vai')!.onclick = () => {
      this.m.som.toque();
      this.fecha();
      this.con.tchau();
      void this.despede('');
    };
  }
  private acabou(q: 'saiu' | 'rede'): void {
    const texto = q === 'saiu' ? 'Seu amigo saiu' : SEM_REDE;
    this.m.memoria.esquece();
    this.acesa.liga(false);
    // no meio de um joguinho a partida daqui continua até o fim
    if (this.estado === 'juntas' && this.tem.j >= 0) {
      this.sozinha = true;
      this.m.aviso(texto);
      this.faixa();
      if (this.placar.aberto) this.mostraPlacar();
      return;
    }
    if (this.estado === 'juntas') { void this.despede(texto); return; }
    const antes = this.estado;
    this.vez++;
    this.estado = 'fora';
    this.ficha = null;
    this.m.enquadra(0.8);
    if (antes !== 'fora') { if (q === 'saiu') this.recado('Seu amigo saiu', 'Quer chamar de novo?', 'Chamar', () => this.chama()); else this.recado('Sem internet agora', 'Vamos brincar aqui!', 'Vamos!'); }
  }
  /** A amiga acena, vai embora andando, e o quintal volta ao normal. */
  private async despede(texto: string): Promise<void> {
    const { m, amiga } = this;
    if (this.estado === 'tchau' || !amiga) return;
    this.estado = 'tchau';
    this.m.memoria.esquece();
    this.acesa.liga(false);
    this.mudando = false;
    const vez = ++this.vez;
    this.bola?.para_(false);
    this.fecha();
    for (const q of ['.painel', '.sai', '.passeio', '.jogar', '.rede']) this.hud?.querySelector(q)?.remove();
    this.hud?.classList.remove('longe', 'montadas');
    if (texto) m.aviso(texto);
    if (this.ponte.brinquedo) {
      await this.ponte.sai();
      if (vez !== this.vez) return;
      this.tem.b = -1;
      this.minha?.fica();
      amiga.fica();
      m.enquadra(1);
    }
    this.saindo = 0.001;
    amiga.c.humor = 'feliz';
    amiga.c.orar(0);
    amiga.c.acenar();
    m.capi.acenar();
    m.som.cuic();
    m.fala('dupla_tchau');
    setTimeout(() => { if (vez === this.vez) m.cortina(() => { if (vez !== this.vez) return; this.desmonta(true); if (texto) m.aviso(texto); }, LUGARES[this.tem.l]); }, 3300);
  }
  /** Tira tudo na hora (trocou de lugar, botão voltar, hora do descanso). */
  sai(para: string): void {
    if (this.estado === 'fora' || this.viajando) return;
    this.con.tchau();
    if (this.juntas) this.desmonta(!para); else this.desiste();
  }
  /** Botão voltar do aparelho. */
  volta(): void {
    if (this.estado !== 'juntas') this.sai('');
    else if (this.tem.j >= 0) this.par?.sai();
    else if (this.tem.b >= 0) this.leva(1);
    else if (this.tem.l) this.leva(0);
    else this.pergunta();
  }
  /** `fica`: a criança continua neste lugar, que volta ao jogo normal. */
  private desmonta(fica: boolean): void {
    const { m } = this;
    this.vez++;
    this.m.memoria.esquece();
    this.acesa.liga(false);
    this.saiJogo();
    this.sozinha = false;
    this.pedido = null;
    this.bola?.para_(false);
    this.ponte.larga();
    this.mudando = false;
    const parque = this.tem.l ? m.parque() : null;
    if (parque) { parque.convidado(null); parque.contou = null; }
    for (const v of this.voando.splice(0)) m.cena.remove(v.o);
    if (this.amiga) m.cena.remove(this.amiga.c.raiz);
    this.hud?.remove();
    this.hud = this.bola = this.minha = this.amiga = this.ficha = null;
    this.estado = 'fora';
    this.juntas = false;
    this.fecha();
    document.body.classList.remove('em-dupla');
    m.capi.orar(0);
    m.capi.abrirBoca(0);
    m.ocupa(false);
    this.tem = { ...CASA };
    if (parque && fica) m.vai('parque');
    if (this.completou) m.premia();
    this.completou = false;
  }

  /* ---------- dedo ---------- */
  private dedo(ev: PointerEvent, q: 'desce' | 'move' | 'sobe'): void {
    if (!this.juntas || this.tem.j >= 0) return;
    ev.stopPropagation(); // o quintal normal não recebe este toque
    if (q === 'sobe') { this.arrasta = false; return; }
    if (q === 'desce') this.m.som.destravar();
    if (this.estado !== 'juntas' || !this.minha || !this.amiga) return;
    if (this.ponte.brinquedo) { if (q === 'desce') this.empurra(); return; }
    if (this.bola?.viva) { if (q === 'desce') this.bola.toca(); return; }
    if (q === 'desce') {
      if (this.encosta(this.amiga.c, ev)) { this.gesto(CORACAO); return; }
      if (this.encosta(this.m.capi, ev)) { this.gesto(PULO); return; }
      this.arrasta = true;
    } else if (!this.arrasta || performance.now() - this.andouEm < 130) return;
    const p = this.m.chao(ev);
    if (!p) return;
    this.andouEm = performance.now();
    const antes = `${this.minha.alvo.x},${this.minha.alvo.z}`;
    this.minha.vai(p.x, p.z, this.amiga);
    if (`${this.minha.alvo.x},${this.minha.alvo.z}` === antes) return;
    this.lugar();
    if (q === 'desce') {
      this.m.som.fx('mato1', 0.3, 1.1);
      for (let i = 0; i < 3; i++) this.m.solta('brilho', this.m.v3(this.minha.alvo.x, 0.06, this.minha.alvo.z), 0.03, this.m.v3((Math.random() - 0.5) * 0.9, 0.7, 0.2), 0.6, 1.4);
    }
  }
  private encosta(c: Capivara, ev: PointerEvent): boolean {
    const { x, z } = c.raiz.position;
    const alto = 1.85 * (0.24 + 0.76 * c.tamanho);
    const [a, b] = [this.m.naTela(this.m.v3(x, 0, z)), this.m.naTela(this.m.v3(x, alto, z))];
    const r = Math.abs(a[1] - b[1]);
    return ev.clientY > b[1] && ev.clientY < a[1] - r * 0.06 && Math.abs(ev.clientX - a[0]) < r * 0.33;
  }

  /* ---------- cada quadro ---------- */
  /** O outro celular está longe (sem sinal ou com a tela apagada). */
  get dorme(): boolean { return this.sozinha || this.falta > PISCADA; }
  passo(dt: number): void {
    const { m, minha, amiga } = this;
    if (this.estado === 'esperando') {
      this.acena -= dt;
      if (this.acena <= 0) { this.acena = 3.4; m.capi.acenar(); if (Math.random() < 0.4) m.capi.pular(); }
      return;
    }
    if (!this.juntas || !minha || !amiga) return;
    const c = amiga.c;
    const aqui = this.redeOk && this.amigoAqui && !this.pausado;
    const antes = this.dorme;
    this.falta = aqui || this.saindo ? 0 : this.falta + dt;
    if (this.dorme !== antes || (this.dorme && this.hud?.dataset.r !== String(this.redeOk))) this.cochila();
    if ((this.salvo -= dt) <= 0) { this.salvo = 5; if (this.con.chave && !this.sozinha && this.estado === 'juntas') this.m.memoria.guarda(this.con.chave, this.con.lado); }
    if (this.pedido && (this.pedido.t += dt) > 1.3) {
      // o pedido não teve resposta: repete; se o amigo está longe, vai sozinha
      const { o, n } = this.pedido;
      if (this.dorme || n > 4) this.decide(o); else { this.pedido = { o, t: 0, n: n + 1 }; this.con.manda(this.recadoDe(o)); }
    }
    if (!this.con.lado && (this.pulso -= dt) <= 0) { this.pulso = 2; if (this.estado === 'juntas') this.situa(); }
    this.ponte.so = this.dorme;
    if (this.bola) this.bola.so = this.dorme;
    if (this.tem.j >= 0) { this.passoJogo(dt); return; }
    if (this.pelos !== m.pelos()) c.pelagem((this.pelos = m.pelos()));
    m.capi.humor = 'feliz';
    const lado = Math.sign(c.raiz.position.x - m.capi.raiz.position.x) || 1;
    if (this.saindo) {
      this.saindo += dt;
      if (this.saindo > 1.5) amiga.vai(lado * 3.6, 0.5, undefined, false);
    }
    if (this.dorme && !this.saindo) this.passeiaSo(dt, amiga);
    if (this.ponte.brinquedo) m.anda(this.ponte.brinquedo.gente[0]?.anda ?? 0); else {
      const bola = this.bola?.viva ? 0.62 : 0.3;
      Passeia.desvia(minha, amiga, dt);
      m.anda(minha.passo(dt, lado * bola));
      const q = amiga.passo(dt, -lado * bola);
      c.olhar.set(-lado * 0.45 + Math.sin(performance.now() / 2100) * 0.2, 0.08);
      m.capi.olhar.set(lado * 0.45 + Math.sin(performance.now() / 2500) * 0.2, 0.08);
      if (this.bola?.viva) this.bola.passo(dt);
      c.atualizar(dt, q);
    }
    this.voa(dt);
    this.placas();
  }
  /** Depois da pose normal da minha: o amigo e o brinquedo. */
  depois(dt: number): void {
    const { ponte, amiga } = this;
    const b = ponte.brinquedo;
    if (!b || !amiga) return;
    amiga.c.olhar.set(Math.sin(performance.now() / 1900) * 0.3, 0.05);
    amiga.c.atualizar(dt, b.gente[1]?.anda ?? 0);
    ponte.passo(dt);
    // o botão acende na hora boa de tocar
    const h = Math.round(b.hora() * 10) / 10;
    if (h !== this.hora) { this.hora = h; this.hud?.querySelector<HTMLElement>('#b-impulso')?.style.setProperty('--h', String(h)); }
  }
  /** O amigo sumiu ou voltou: a amiga dele continua brincando aqui, e a faixa conta o que houve. */
  private cochila(): void {
    const { hud, amiga } = this;
    if (!hud || !amiga) return;
    hud.dataset.r = String(this.redeOk);
    hud.classList.toggle('longe', this.dorme);
    this.faixa();
    if (!this.dorme && !this.sozinha && this.tem.j < 0) { amiga.c.acenar(); this.m.som.cuic(); }
  }
  /** Enquanto o outro celular está longe: ela passeia pertinho, acena e dança. */
  private passeiaSo(dt: number, a: Passeia): void {
    if (this.ponte.brinquedo || this.mudando || this.bola?.viva || (this.vidinha -= dt) > 0) return;
    this.vidinha = 3.5 + Math.random() * 4;
    if (Math.random() < 0.55) { const { cerca } = a; a.vai((Math.random() * 2 - 1) * cerca.x, cerca.tras + Math.random() * (cerca.frente - cerca.tras), this.minha ?? undefined); }
    else if (!a.c.ocupada) this.faz([0, 1, PULO, 5][Math.floor(Math.random() * 4)], false);
  }
  private placas(): void {
    const { hud, m } = this;
    if (!hud) return;
    if (!this.mede.meia[0]) this.medeTela();
    const { x: esq, l, meia: meias } = this.mede;
    [m.capi, this.amiga!.c].forEach((c, i) => {
      const { x, z } = c.raiz.position;
      const [px, py] = m.naTela(m.v3(x, -0.12, z + 0.45));
      const cx = this.saindo ? px - esq : Math.min(l - meias[i], Math.max(meias[i], px - esq));
      this.nomes[i].style.transform = `translate(${cx.toFixed(1)}px, ${py.toFixed(1)}px) translateX(-50%)`;
    });
  }
  private medeTela(): void {
    const r = this.hud!.getBoundingClientRect();
    this.mede = { x: r.left, l: r.width, meia: this.nomes.map((d) => d.offsetWidth / 2 + 4) };
  }
  /** A câmera enquadra as duas no espaço livre em cima do painel (ou ela sozinha, esperando). */
  enquadra(seg = 0): boolean {
    if (this.estado !== 'esperando' && !this.juntas) return false;
    this.mede.meia[0] = 0;
    if (this.tem.l) return this.olhaParque(seg);
    const { l, a } = this.m.medida;
    const uma = !this.juntas;
    const baixo = uma ? (this.janela.querySelector<HTMLElement>('.cartao')?.offsetHeight ?? 260) + 40 : (this.painelAlto || 210) + 26;
    const livre = Math.max(150, a - baixo - (uma ? 128 : 70));
    const alto = Math.max((((uma ? 2.35 : 2.9) * a) / livre), (uma ? 2.4 : 3.72) / (l / a));
    const d = alto / 2 / TAN;
    // o pé delas fica logo acima do painel
    const meio = alto * (0.5 - baixo / a) - (uma ? 0.1 : 0.34);
    this.m.olha(this.m.v3(0, meio + 0.75, d + 0.2), this.m.v3(0, meio, 0), seg);
    return true;
  }
  /** A mesma conta do parquinho sozinho: o brinquedo inteiro, com lugar em cima e embaixo. */
  private olhaParque(seg: number): boolean {
    const { m } = this;
    const { l, a } = m.medida;
    const b = this.ponte.brinquedo;
    const v = b?.vista() ?? { alvo: m.v3(0, 1.2 + 0.75 * m.capi.tamanho, 0.4), vira: 0, inclina: 0.17, largo: 4.3, alto: 7.2 };
    const cabe = Math.max(v.alto * 1.42, (v.largo / (l / a)) * 1.04);
    const d = cabe / 2 / TAN;
    const alvo = v.alvo.clone();
    alvo.y -= cabe * (b ? 0.045 : 0.02 + (this.painelAlto || 210) / a / 2.6);
    m.olha(m.v3(alvo.x + Math.sin(v.vira) * Math.cos(v.inclina) * d, alvo.y + Math.sin(v.inclina) * d, alvo.z + Math.cos(v.vira) * Math.cos(v.inclina) * d), alvo, seg);
    return true;
  }
}
