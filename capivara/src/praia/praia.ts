/** A praia: chegar com os amigos, escolher a brincadeira, brincar, fazer festa e voltar para a areia. */
import * as THREE from 'three';
import { Caminho } from '../caminho';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import { AMIGOS } from '../dados';
import { I } from '../icones';
import { Bichos } from './bichos';
import { Castelo } from './castelo';
import { Conchinhas } from './conchas';
import type { Jogo, Mesa, NomeJogo, Regras, Vista } from './jogo';
import { mar } from './lugar';
import { CALMO, areiaEm } from './mar';
import { Ondas } from './ondas';
import { Protetor } from './protetor';
import { Salva } from './salva';
import { Surfe } from './surfe';
import './praia.css';

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const TAN = Math.tan((17 * Math.PI) / 180);
export const JOGOS: { id: NomeJogo; nome: string; cria: (m: Mesa, r: Regras) => Jogo }[] = [
  { id: 'castelo', nome: 'Castelo', cria: (m, r) => new Castelo(m, r) },
  { id: 'conchas', nome: 'Conchas', cria: (m, r) => new Conchinhas(m, r) },
  { id: 'ondas', nome: 'Ondas', cria: (m, r) => new Ondas(m, r) },
  { id: 'surfe', nome: 'Surfe', cria: (m, r) => new Surfe(m, r) },
  { id: 'protetor', nome: 'Protetor', cria: (m, r) => new Protetor(m, r) },
];
/** Não tem botão: só acha quem vê o Jonas pedindo socorro no mar. */
const ESCONDIDOS: typeof JOGOS = [{ id: 'salva', nome: 'Salvar o Jonas', cria: (m, r) => new Salva(m, r) }];
/** O jeito de cada amigo: maior ou menor que ela. */
const PORTE: Record<string, number> = { ovelha: 0.98, coelho: 0.95, leao: 1.05, jumento: 1.06 };
/** Onde cada um fica na areia [x, z, giro]; ela é a primeira. */
const CASA: [number, number, number][] = [[-0.62, 1.8, 0.14], [0.86, 1.72, -0.2], [1.86, 0.75, -0.32], [-1.98, 0.8, 0.3], [0.12, 0.2, 0]];

/** O livro das histórias do mar fica junto das brincadeiras. */
const LIVRO = './fe/jonas.webp';

export class Praia {
  readonly mar = mar;
  brincando: Jogo | null = null;
  /** Os bichos que aparecem, e o Jonas. */
  readonly bichos: Bichos;
  readonly jogos: Partial<Record<NomeJogo, Jogo>> = {};
  /** Já acabou: a festa está na tela, com "De novo" e "Sair". */
  fim = false;
  private n = 0;
  private chegando = 0;
  private antes = new Map<Capivara, { p: THREE.Vector3; r: number; s: number }>();
  private hora = -1;
  private vista = 0;
  private onda = 0;
  private dedo = false;
  /** Na brincadeira em que a câmera anda junto: de onde ela sai e para onde vai, sempre macio. */
  private cam0: { p: THREE.Vector3; a: THREE.Vector3 } | null = null;
  private cam1: { p: THREE.Vector3; a: THREE.Vector3 } | null = null;

  constructor(private m: Mesa) {
    const r: Regras = { conta: () => this.conta(), acaba: () => this.acaba(), botoes: () => m.bandeja(), corta: () => { this.cam0 = null; this.luz(this.brincando!.vista().alvo.clone().setY(0.8), 1.2); m.bandeja(); m.enquadra(0); } };
    for (const j of [...JOGOS, ...ESCONDIDOS]) m.cenario.grupo.add((this.jogos[j.id] = j.cria(m, r)).grupo);
    this.bichos = new Bichos(m, () => this.brinca('salva'));
    m.cenario.grupo.add(this.bichos.grupo);
    const naTela = (ev: PointerEvent) => this.brincando && !this.fim && (ev.target as HTMLElement).id === 'tela';
    addEventListener('pointerdown', (ev) => { if (naTela(ev)) { this.dedo = true; this.brincando!.toca({ x: ev.clientX, y: ev.clientY }); } });
    addEventListener('pointermove', (ev) => { if (this.dedo && naTela(ev)) this.brincando!.arrasta({ x: ev.clientX, y: ev.clientY }); });
    for (const t of ['pointerup', 'pointercancel'] as const) addEventListener(t, () => { this.dedo = false; });
  }
  /** Ela está chegando correndo. */
  get anda(): number { return this.chegando; }

  /* ---------- amigos ---------- */
  private get turma(): Capivara[] { const l = this.m.amigos.filter((a) => AMIGOS.some((x) => x.id === a.especie)); return l.length ? l : [this.m.turma.get('ovelha')!].filter(Boolean); }
  private arruma(): void {
    const { capi, cena } = this.m;
    const porte = 0.35 + 0.53 * capi.tamanho;
    const [x, z, r] = CASA[0];
    if (!this.chegando) { capi.raiz.position.set(x, 0, z); capi.raiz.rotation.set(0, r, 0); }
    capi.raiz.scale.setScalar(1);
    this.turma.forEach((a, i) => {
      if (!this.antes.has(a)) this.antes.set(a, { p: a.raiz.position.clone(), r: a.raiz.rotation.y, s: a.raiz.scale.x });
      const [ax, az, ar] = CASA[i + 1];
      a.raiz.position.set(ax, areiaEm(ax, az), az);
      a.raiz.rotation.set(0, ar, 0);
      a.raiz.scale.setScalar(porte * (PORTE[a.especie] ?? 1));
      a.raiz.visible = true;
      a.humor = 'feliz';
      if (!a.raiz.parent) cena.add(a.raiz);
    });
  }

  /* ---------- chegar e sair do lugar ---------- */
  chega(l: Lugar): void {
    this.solta();
    if (l !== 'praia') {
      this.m.sol.target.position.set(0, 0.8, 0);
      this.m.sol.target.updateMatrixWorld();
      for (const [a, q] of this.antes) { a.raiz.position.copy(q.p); a.raiz.rotation.set(0, q.r, 0); a.raiz.scale.setScalar(q.s); if (!this.m.amigos.includes(a)) a.raiz.visible = false; }
      this.antes.clear();
      this.bichos.sai();
      return;
    }
    this.bichos.chega();
    this.arruma();
    this.luz(new THREE.Vector3(0, 0.8, 0.4), 1.35);
    // ela entra correndo pela areia
    const r = this.m.capi.raiz;
    const [x, z, giro] = CASA[0];
    this.chegando = 1;
    r.position.set(x - 2.3, 0, z + 0.5);
    r.rotation.y = 1.4;
    const c = new Caminho(r.position, [new THREE.Vector3(x, 0, z)], 2.6);
    void this.m.faz(c.dura, (k, t) => {
      const [rumo, vel] = c.em(t, r.position);
      r.rotation.y = rumo + (giro - rumo) * THREE.MathUtils.smoothstep(k, 0.72, 1);
      this.chegando = Math.max(0.0001, Math.min(1, vel / 0.5));
    }).then(() => { this.chegando = 0; this.m.capi.freia(0.6); });
    this.turma[0]?.acenar();
  }
  private solta(): void {
    this.brincando?.larga();
    this.brincando = null;
    this.fim = false;
    this.dedo = false;
    this.chegando = 0;
    this.n = 0;
    this.cam0 = null;
    mar.manda = null;
    mar.vaivem = { ...CALMO };
    document.body.classList.remove('no-mar');
  }
  /** O sol acompanha a brincadeira: a sombra fica nítida e não some. */
  private luz(p: THREE.Vector3, k: number): void {
    const { sol } = this.m;
    sol.target.position.copy(p);
    sol.target.updateMatrixWorld();
    sol.position.set(p.x - 2.6 * k, p.y + 4.4 * k, p.z + 4.6 * k);
    Object.assign(sol.shadow.camera, { left: -3.6 * k, right: 3.6 * k, top: 3.9 * k, bottom: -3.4 * k, far: 16 * k });
    sol.shadow.camera.updateProjectionMatrix();
  }

  /* ---------- a câmera ---------- */
  enquadra(seg = 0): void {
    const { cam } = this.m;
    const b = this.brincando;
    if (b) { this.encaixa(b.vista(), seg); return; }
    const v = { alvo: new THREE.Vector3(0, 1.25 + 0.75 * this.m.capi.tamanho, 0.4), vira: 0, inclina: 0.19, largo: this.turma.length > 2 ? 5 : 4.3, alto: 7.2 };
    // sobra lugar em cima (barrinhas) e embaixo (botões)
    const cabe = Math.max(v.alto * 1.42, (v.largo / cam.aspect) * 1.04);
    const d = cabe / 2 / TAN;
    const alvo = v.alvo.clone();
    // com as duas filas de botões, a turma sobe um pouco: ninguém fica com o pé escondido
    this.vista = this.fila();
    alvo.y -= cabe * (0.105 + Math.max(0, 0.65 - this.vista));
    this.m.olha(new THREE.Vector3(alvo.x + Math.sin(v.vira) * Math.cos(v.inclina) * d, alvo.y + Math.sin(v.inclina) * d, alvo.z + Math.cos(v.vira) * Math.cos(v.inclina) * d), alvo, seg);
    cam.updateProjectionMatrix();
  }

  /** Em que altura da tela começam os botões das brincadeiras, de 0 a 1. */
  private fila(): number { const b = document.querySelector('#bandeja.praia:has(.brinq)'); return b ? b.getBoundingClientRect().top / innerHeight : 0.59; }

  /** Na brincadeira, tudo cabe entre as estrelinhas e os botões: nada tapa o rosto dela nem o que ela faz. */
  private encaixa(v: Vista, seg: number): void {
    const h = $('#tela').clientHeight || innerHeight;
    // na escolha e na festa quem está em cima é o balão da fala, que é mais baixo que as estrelinhas
    const balao = this.fim || !document.querySelector('.praia .estrelinhas') ? document.querySelector<HTMLElement>('#fala')!.offsetTop + 26 : 0;
    const topo = Math.max(balao, document.querySelector('.praia .estrelinhas')?.getBoundingClientRect().bottom ?? 104) + 20;
    const base = Math.max(topo + 120, (document.querySelector('.praia .embalo')?.getBoundingClientRect().top ?? h * 0.7) - 8);
    const cabe = Math.max((v.alto * h) / (base - topo), (v.largo / this.m.cam.aspect) * 1.02);
    const d = cabe / 2 / TAN, desce = ((h / 2 - (topo + base) / 2) / h) * cabe;
    // desce pelo eixo da câmera, para o meio do quadro cair no meio do espaço livre
    const a = v.alvo.clone().add(new THREE.Vector3(Math.sin(v.vira) * Math.sin(v.inclina), -Math.cos(v.inclina), Math.cos(v.vira) * Math.sin(v.inclina)).multiplyScalar(desce));
    const p = new THREE.Vector3(a.x + Math.sin(v.vira) * Math.cos(v.inclina) * d, a.y + Math.sin(v.inclina) * d, a.z + Math.cos(v.vira) * Math.cos(v.inclina) * d);
    this.cam1 = { p, a };
    if (!this.cam0) { this.cam0 = { p: p.clone(), a: a.clone() }; this.m.olha(p, a, seg); }
    else if (!this.brincando?.camera()) this.m.olha(p, a, seg);
    this.m.cam.updateProjectionMatrix();
  }

  /* ---------- botões ---------- */
  botoes(l: Lugar): boolean {
    if (l !== 'praia') return false;
    const b = $('#bandeja');
    const { fotos, som } = this.m;
    const j = this.brincando;
    if (j) {
      const estrelas = `<div class="estrelinhas" aria-live="polite"><b>${this.n}</b>${`<img src="${fotos.p_estrela}" alt="">`.repeat(j.total)}</div>`;
      const sai = `<button class="lado" id="b-desce"><i>${I.volta}</i><span>Sair</span></button>`;
      const meio = this.fim ? `<button id="b-denovo"><img src="${fotos[`q_${j.id}`]}" alt="" draggable="false"><span>De novo</span></button>`
        : j.escolhas.length ? j.escolhas.map((x) => `<button class="lado" data-escolha="${x.id}"><img src="${x.foto}" alt="" draggable="false"><span>${x.nome}</span></button>`).join('')
          : j.toque ? `<button id="b-impulso"><img src="${fotos[j.foto || `q_${j.id}`]}" alt="" draggable="false"><span>${j.toque}</span></button>` : '';
      b.innerHTML = j.escolhas.length > 3 && !this.fim ? `<button class="pr-sai" id="b-desce" aria-label="Sair">${I.volta}</button><div class="embalo muitos">${meio}</div>` : `${estrelas}<div class="embalo${j.escolhas.length && !this.fim ? ' varios' : meio ? '' : ' so'}">${sai}${meio}${this.fim ? `<button class="lado" id="b-foto"><img src="${fotos.q_camera}" alt="" draggable="false"><span>Foto</span></button>` : meio && !j.escolhas.length ? '<i class="lado vago"></i>' : ''}</div>`;
      $('#b-desce').onclick = () => { som.toque(); this.sair(); };
      const g = document.querySelector<HTMLElement>('#b-impulso');
      if (g) {
        g.onpointerdown = (ev) => { ev.preventDefault(); this.aperta(g); };
        g.onclick = (ev) => { if (!ev.detail) this.aperta(g); };
      }
      const d = document.querySelector<HTMLElement>('#b-denovo');
      if (d) d.onclick = () => { som.toque(); this.comeca(j); };
      const x3 = document.querySelector<HTMLElement>('#b-foto');
      if (x3) x3.onclick = () => { som.toque(); this.m.tiraFoto(); };
      b.querySelectorAll<HTMLElement>('[data-escolha]').forEach((x) => { x.onclick = () => j.escolhe(x.dataset.escolha!); });
      this.hora = -1;
      this.pinta();
      return true;
    }
    b.innerHTML = [...JOGOS.map((x) => [x.id, fotos[`q_${x.id}`], x.nome]), ['historia', LIVRO, 'Histórias']].map(([id, f, n]) => `<button class="brinq" data-jogo="${id}"><img src="${f}" alt="" draggable="false"><span>${n}</span></button>`).join('');
    b.querySelectorAll<HTMLElement>('[data-jogo]').forEach((x) => { x.onclick = () => { som.toque(); if (x.dataset.jogo === 'historia') this.m.historias(); else this.brinca(x.dataset.jogo as NomeJogo); }; });
    if (this.vista && Math.abs(this.fila() - this.vista) > 0.012) this.m.enquadra(0);
    return true;
  }
  private aperta(g: HTMLElement): void {
    if (!this.brincando || this.fim) return;
    g.classList.remove('foi'); void g.offsetWidth; g.classList.add('foi');
    this.brincando.toca();
  }

  /* ---------- brincar ---------- */
  brinca(id: NomeJogo): void {
    const j = this.jogos[id];
    if (!j || this.brincando || this.m.onde() !== 'praia') return;
    this.m.passa(() => { if (this.m.onde() === 'praia' && !this.brincando) this.comeca(j); });
  }
  private comeca(j: Jogo): void {
    const denovo = this.brincando === j;
    this.solta();
    this.arruma();
    this.brincando = j;
    this.m.ocupa(true);
    document.body.classList.add('no-mar');
    for (const a of this.turma) a.raiz.visible = false;
    j.grupo.visible = true;
    j.comeca(denovo);
    this.luz(j.vista().alvo.clone().setY(0.8), 1.2);
    this.m.bandeja();
    this.m.enquadra(0);
    j.abre();
  }
  /** Sai da brincadeira (botão, placa ou o voltar do aparelho) e volta para a areia. */
  sair(): boolean {
    const j = this.brincando;
    if (!j) return false;
    const [fim, n] = [this.fim, this.n];
    this.m.passa(() => {
      if (this.brincando !== j) return;
      this.solta();
      this.m.ocupa(false);
      this.arruma();
      this.luz(new THREE.Vector3(0, 0.8, 0.4), 1.35);
      this.m.bandeja();
      this.m.enquadra(0);
      if (!fim && n > 2) void this.m.fala('praia_volta');
      this.m.salva();
    });
    return true;
  }
  private conta(): number {
    if (!this.brincando || this.fim) return this.n;
    this.n++;
    this.m.alegra(1.5);
    this.pinta();
    return this.n;
  }
  /** Terminou: festa, prêmio (inteiro só na primeira vez do dia) e o convite para brincar de novo. */
  private acaba(): void {
    const j = this.brincando;
    if (!j || this.fim) return;
    this.fim = true;
    this.n = Math.max(this.n, j.total);
    this.m.alegra(6);
    this.m.som.festa();
    this.m.brilhos(14);
    this.m.coracoes(6);
    this.m.capi.agir('comemora');
    const ouro = j.tesouro();
    if (this.m.umaVez(`praia_${j.id}`)) { if (ouro) this.m.tesouro(ouro); else this.m.premio(6, 5); } else this.m.premio(2);
    if (j.id === 'salva') this.bichos.chega(this.bichos.aqui.map((a) => a.id), false); // o Jonas já saiu do mar
    void this.m.fala(j.festeja());
    this.m.salva();
    this.m.bandeja();
    this.m.enquadra(0.7);
  }
  private pinta(): void {
    const c = document.querySelector<HTMLElement>('.praia .estrelinhas');
    if (!c || !this.brincando) return;
    const { total } = this.brincando;
    c.querySelector('b')!.textContent = String(this.n);
    c.classList.toggle('festa', this.n >= total);
    c.querySelectorAll('img').forEach((x, i) => x.classList.toggle('tem', i < this.n));
  }

  /* ---------- cada quadro (depois da pose normal dela) ---------- */
  passo(dt: number): void {
    if (this.m.onde() !== 'praia') return;
    const { cenario, som } = this.m;
    const t = performance.now() / 1000;
    const antes = mar.fase;
    mar.passo(dt);
    // cada onda que quebra na areia faz o seu chiadinho
    if (!mar.manda && mar.fase < antes && t - this.onda > 2) { this.onda = t; som.faz('onda', 0.7 + Math.random() * 0.3); }
    // quando a festa ou a chuva troca o céu, o da praia dá licença
    const ceu = cenario.grupo.getObjectByName('ceu');
    if (ceu) ceu.visible = this.m.dia();
    const b = cenario.grupo.userData.barco as THREE.Object3D;
    b.position.set(-4.6 + Math.sin(t * 0.05) * 1.6, -0.1 + Math.sin(t * 0.9) * 0.06, -42);
    b.rotation.set(Math.sin(t * 0.7) * 0.03, 0.25, Math.sin(t * 0.8 + 1) * 0.04);
    const j = this.brincando;
    this.bichos.passo(dt, t, !j);
    (cenario.grupo.userData.soltos as THREE.Object3D).visible = !j;
    const festa = cenario.grupo.getObjectByName('festa');
    if (festa) festa.visible = !j; // o varal ficaria na frente dela lá no mar
    if (!j) return;
    j.passo(dt, t);
    const anda = j.camera(), { cam0: c0, cam1: c1 } = this;
    if (anda && c0 && c1) { const k = 1 - Math.exp(-dt * 3); c0.p.lerp(c1.p, k); c0.a.lerp(c1.a, k); this.m.olha(c0.p.clone().add(anda), c0.a.clone().add(anda)); }
    const h = this.fim ? 0 : Math.round(j.hora() * 10) / 10;
    if (h !== this.hora) { this.hora = h; document.querySelector<HTMLElement>('#b-impulso')?.style.setProperty('--h', String(h)); }
  }
}
