/** A oficina: o veículo gira com o dedo no estrado e a criança escolhe pintura, adesivo, rodas, enfeites e buzina. */
import * as THREE from 'three';
import './oficina.css';
import type { Capivara } from '../capivara';
import { VEICULOS, nivel, type Estado } from '../dados';
import { ehDaLoja } from '../carros/modelos';
import { LANCHE } from '../dinheiro';
import { Obra, cordao, estrela, reparte, solta3D } from '../festas/obra';
import { bandeirinha } from '../festas/pecas';
import { I } from '../icones';
import type { Som } from '../som';
import { figuraAdesivo, lata, veiculoDe } from './enfeita';
import { ABAS, PINTURAS, buzinaDe, chaveDe, eDela, lisa, temDeco, toca, type Aba, type Deco, type Item } from './itens';
import type { Veiculo } from '../vila';

export interface Bancada {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Scene; cam: THREE.PerspectiveCamera; sol: THREE.DirectionalLight; tela: HTMLCanvasElement; fotos: Record<string, string>; cidade: THREE.Object3D;
  fala(id: string): unknown; aviso(t: string): void; /** Conversa antes de gastar quase tudo: devolve se parou para conversar. */ poupa(segue: () => void): boolean; pinta(): void; salva(): void; enquadra(): void; faisca(p: THREE.Vector3): void;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; /** Tira a foto de um objeto e guarda em `fotos`. */ retrata(l: [string, THREE.Object3D, number][]): void;
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const pega = ({ left, right, top, bottom, far }: THREE.OrthographicCamera) => ({ left, right, top, bottom, far });
/** Para onde o veículo vira quando ela escolhe alguma coisa: assim ela vê o que mudou. */
const LADO: Record<string, number> = { cor: -0.7, cor2: -1.0, malas: -2.4, prancha: -0.5, aerofolio: -2.4, foguetes: -2.5, adesivo: -1.25, roda: -1.2, laco: -0.35, cilios: -0.3, flores: -0.5, asas: -2, antena: -0.95, bandeira: -1.15, pisca: -1.05 };
const ESTRADO = 0.12, PERTO = 1.17;
/** Os pequenos crescem um pouco no estrado, para dar para ver tudo. */
const TAM = (id: string) => ({ bicicleta: 1.2, moto: 1.14 } as Record<string, number>)[id] ?? 0.95;
/** Uma figura por aba. */
const FIGURA: Record<Aba, string> = { cor: 'of_lata', cor2: 'of_lata2', adesivo: '', roda: 'of_roda_dourada', enfeite: 'of_enfeite_laco', buzina: 'of_buzina_bibi' };

/** Os modelos da loja de carros, na ordem da vitrine, e o que cada um tem de especial. */
const LOJA = VEICULOS.filter((v) => ehDaLoja(v.id));
const FRASE: Record<string, string> = { joaninha: 'Tem olhinhos, anteninhas e bolinhas.', jipe: 'Forte e alto: anda até na areia.', picape: 'Leva as laranjas de todo mundo.', conversivel: 'Sem teto, com o ventinho no rosto.', futuro: 'Elétrico: anda quietinho e sem fumaça.' };
/** Bicicleta e moto não têm porta-malas; a segunda cor só existe nos carros da loja. */
const abasDe = (id: string) => ABAS.filter((a) => a.id !== 'cor2' || ehDaLoja(id));
const listaDe = (id: string, a: Aba) => ABAS.find((x) => x.id === a)!.lista.filter((i) => !i.carro || !['bicicleta', 'moto'].includes(id));

export class Oficina {
  aberta = false;
  /** Na loja: ela está escolhendo um carro novo, e não decorando. */
  private vende = false;
  /** A cor que ela quer ver no carro da vitrine. */
  private amostra = '';
  private falado = new Set<string>();
  private aba: Aba = 'cor';
  private id = '';
  private sala: THREE.Group | null = null;
  private prato = new THREE.Group();
  private carro: Veiculo | null = null;
  private giro = { a: -0.7, alvo: null as number | null, v: 0 };
  private dedo: { x: number; y: number; t: number; andou: number } | null = null;
  private pulo = 1;
  /** O que ela está provando e ainda não é dela. */
  private prova: { aba: Aba; item: Item } | null = null;
  private fim: (mexeu: boolean, id: string) => void = () => {};
  private mexeu = false;
  private antes: { fundo: THREE.Scene['background']; nevoa: THREE.Scene['fog']; sol: THREE.Vector3; mira: THREE.Vector3; sombra: object; pos: THREE.Vector3; rot: THREE.Euler; assento: THREE.Vector3 } | null = null;
  private retratos = new Map<string, string>();
  private raio = new THREE.Raycaster();

  constructor(private m: Bancada) {
    const t = m.tela, dentro = (f: (ev: PointerEvent) => void) => (ev: PointerEvent) => { if (!this.aberta) return; ev.stopPropagation(); f(ev); };
    t.addEventListener('pointerdown', dentro((ev) => { m.som.destravar(); this.dedo = { x: ev.clientX, y: ev.clientY, t: performance.now(), andou: 0 }; this.giro.alvo = null; this.giro.v = 0; try { t.setPointerCapture(ev.pointerId); } catch { /* toque de teste */ } }));
    t.addEventListener('pointermove', dentro((ev) => {
      const d = this.dedo;
      if (!d) return;
      const dx = ev.clientX - d.x, agora = performance.now(), da = (dx / Math.max(260, t.clientWidth * 0.6)) * Math.PI;
      d.andou += Math.hypot(dx, ev.clientY - d.y);
      if (d.andou > 6) { this.giro.a += da; this.giro.v = THREE.MathUtils.clamp(da / Math.max(0.008, (agora - d.t) / 1000), -7, 7); }
      d.x = ev.clientX; d.y = ev.clientY; d.t = agora;
    }));
    const solta = dentro((ev) => { const d = this.dedo; this.dedo = null; if (!d) return; if (performance.now() - d.t > 90) this.giro.v = 0; if (d.andou <= 10 && ev.type === 'pointerup') this.toque(ev); });
    t.addEventListener('pointerup', solta);
    t.addEventListener('pointercancel', solta);
  }

  /* ---------- a decoração guardada ---------- */
  private get deco(): Deco { return this.m.e.oficina.usa[this.id] ?? lisa(); }
  /** O que aparece no estrado: o guardado mais o que ela está provando. */
  private get vista(): Deco {
    const d = this.deco, p = this.prova;
    if (this.vende && !this.dela) return { ...lisa(), cor: this.amostra };
    if (!p || p.aba === 'buzina') return d;
    return p.aba === 'enfeite' ? { ...d, enfeite: [...d.enfeite, p.item.id] } : { ...d, [p.aba]: p.item.id };
  }
  /** Refaz a foto do veículo decorado para a garagem e as passagens. Devolve os que mudaram. */
  fotografa(so?: string): string[] {
    const { e, retrata } = this.m, l = e.garagem.filter((id) => (!so || id === so) && (temDeco(e.oficina.usa[id]) || this.retratos.has(id)) && this.retratos.get(id) !== JSON.stringify(e.oficina.usa[id]));
    if (!l.length) return [];
    const feitos = l.map((id) => veiculoDe(e, id));
    // o brilho das luzinhas é feito para a tela inteira: na foto pequena ele viraria uma mancha
    for (const v of feitos) v.obj.traverse((o) => { if ((o as THREE.Points).isPoints) o.visible = false; });
    retrata(l.map((id, i) => [`v_${id}`, feitos[i].obj, -0.75]));
    feitos.forEach((v) => v.obj.userData.solta?.());
    for (const id of l) this.retratos.set(id, JSON.stringify(e.oficina.usa[id]));
    return l;
  }

  /* ---------- abrir e fechar ---------- */
  /** Abre a loja de carros: os cinco modelos giram no estrado, e ela compra com as moedinhas que juntou. */
  loja(fim: (mexeu: boolean, id: string) => void): void { this.abre((LOJA.find((v) => !this.m.e.garagem.includes(v.id)) ?? LOJA[0]).id, fim, true); }
  private get dela(): boolean { return this.m.e.garagem.includes(this.id); }
  abre(id: string, fim: (mexeu: boolean, id: string) => void, vende = false): void {
    const { cena, capi, sol, cidade } = this.m, r = capi.raiz;
    this.fim = fim; this.id = id; this.aba = 'cor'; this.mexeu = false; this.prova = null; this.vende = vende; this.amostra = ''; this.falado.clear();
    this.antes = { fundo: cena.background, nevoa: cena.fog, sol: sol.position.clone(), mira: sol.target.position.clone(), sombra: pega(sol.shadow.camera), pos: r.position.clone(), rot: r.rotation.clone(), assento: capi.assento.clone() };
    this.aberta = true;
    document.body.classList.add('naoficina', 'comecando');
    cidade.visible = false;
    cena.fog = null;
    cena.background = new THREE.Color(0xf3dfbd);
    sol.position.set(-1.9, 4.4, 3.4); sol.target.position.set(0, 0.3, 0);
    Object.assign(sol.shadow.camera, { left: -2.3, right: 2.3, top: 2.3, bottom: -1.9, far: 10 }); sol.shadow.camera.updateProjectionMatrix();
    this.sala = this.monta();
    cena.add(this.sala);
    r.position.set(-0.93, 0, -0.9); r.rotation.set(0, 0.42, 0); capi.assento.set(0, 0, 0);
    this.giro = { a: -2.2, alvo: LADO.cor, v: 0 };
    this.troca();
    this.painel();
    this.enquadra();
    this.m.som.faz('toque');
    void this.m.fala(vende ? 'lc_abre' : 'of_abre');
  }
  /** Fecha tudo na hora (mudou de lugar no meio). */
  fecha(): void {
    if (!this.aberta) return;
    const { cena, capi, sol, cidade } = this.m, a = this.antes!;
    this.aberta = false; this.prova = null; this.dedo = null;
    document.body.classList.remove('naoficina', 'comecando');
    this.carro?.obj.userData.solta?.(); this.carro = null;
    if (this.sala) { cena.remove(this.sala); solta3D(this.sala); this.sala = null; }
    this.prato = new THREE.Group();
    [cena.background, cena.fog] = [a.fundo, a.nevoa];
    sol.position.copy(a.sol); sol.target.position.copy(a.mira);
    Object.assign(sol.shadow.camera, a.sombra); sol.shadow.camera.updateProjectionMatrix();
    capi.raiz.position.copy(a.pos); capi.raiz.rotation.copy(a.rot); capi.assento.copy(a.assento);
    cidade.visible = true;
    const j = document.querySelector('#janela.oficina');
    if (j) { j.className = ''; j.innerHTML = ''; }
  }
  private pronto(): void {
    const mexeu = this.mexeu;
    this.m.som.toque();
    this.fecha();
    if (mexeu) this.fotografa(this.id);
    this.fim(mexeu && this.dela, this.id);
  }

  /* ---------- a sala ---------- */
  private monta(): THREE.Group {
    const g = new THREE.Group(), o = new Obra(), loja = this.vende;
    // chão, parede com barrado de madeira e rodapé
    o.cor(0xd9b586, 0.9, 'madeira').tubo(6.4, 6.4, 0.1, 0, -0.1, 0, 0, 0, 0, 40);
    o.cor(0xf6e6c8, 0.95).cubo(14, 4.2, 0.12, 0, 0, -1.96, 0, 0, 0, 0.01).cor(0xa9cfc2, 0.85).cubo(14, 0.92, 0.08, 0, 0, -1.87, 0, 0, 0, 0.01).cor(0xfff4e0, 0.8).cubo(14, 0.07, 0.12, 0, 0.92, -1.86, 0, 0, 0, 0.02).cubo(14, 0.12, 0.12, 0, 0, -1.84, 0, 0, 0, 0.02);
    o.cor(0x95bfb1, 0.85); for (let x = -6; x <= 6; x += 0.4) o.cubo(0.02, 0.8, 0.02, x, 0.12, -1.825, 0, 0, 0, 0.005);
    if (loja) this.salao(o); else {
    // prateleira com as latas de tinta
    o.cor(0xb9824e, 0.8, 'madeira').cubo(1.5, 0.055, 0.3, 0.98, 1.42, -1.75, 0, 0, 0, 0.02); for (const x of [0.42, 1.54]) o.cubo(0.05, 0.16, 0.22, x, 1.27, -1.79, 0, 0, 0, 0.015);
    PINTURAS.slice(0, 5).forEach((p, i) => { const x = 0.4 + i * 0.29; lata(o, x, 1.475, -1.74, p.tom!, 0.105); });
    // escadinha de pneus e uma caixa de ferramentas
    for (let i = 0; i < 3; i++) o.cor(0x3b3a42, 0.85).aro(0.23, 0.09, 1.72 + (i === 2 ? -0.03 : 0), 0.09 + i * 0.17, -1.35, Math.PI / 2, 0, 0, Math.PI * 2, 26);
    o.cor(0xf1b832, 0.5).forma(estrela(5, 0.5), 0.03, 1.7, 0.53, -1.35, -Math.PI / 2, 0, 0.3, 0.13, 0.01);
    o.cor(0xe0705c, 0.6).cubo(0.52, 0.24, 0.26, -1.86, 0, -1.4, 0, 0.25, 0, 0.04).cor(0xfff4e0, 0.6).cubo(0.14, 0.07, 0.02, -1.83, 0.09, -1.265, 0, 0.25, 0, 0.01).cor(0x5a5f6e, 0.5).fio([[-2.02, 0.23, -1.36], [-2.0, 0.36, -1.37], [-1.72, 0.36, -1.44], [-1.7, 0.23, -1.44]], 0.016);
    // quadro com as ferramentas penduradas
    o.cor(0xc99a63, 0.9, 'madeira').cubo(1.15, 0.72, 0.05, -1.12, 1.26, -1.87, 0, 0, 0, 0.03);
    o.cor(0x8d98a8, 0.35).barra([-1.45, 1.42, -1.81], [-1.45, 1.74, -1.81], 0.026).aro(0.06, 0.026, -1.45, 1.8, -1.81, 0, 0, -0.9, 4.6).aro(0.045, 0.022, -1.45, 1.38, -1.81);
    o.cor(0xe0705c, 0.6).barra([-1.12, 1.4, -1.81], [-1.12, 1.62, -1.81], 0.032).cor(0x8d98a8, 0.35).barra([-1.12, 1.6, -1.81], [-1.12, 1.83, -1.81], 0.014);
    o.cor(0xb9824e, 0.7, 'madeira').barra([-0.8, 1.4, -1.81], [-0.8, 1.66, -1.81], 0.026).cor(0xcfd6dc, 0.4).cubo(0.12, 0.05, 0.03, -0.8, 1.66, -1.81, 0, 0, 0, 0.008).cor(0x4b9fe0, 0.9, 'palha').cubo(0.115, 0.12, 0.035, -0.8, 1.7, -1.81, 0, 0, 0, 0.012);
    }
    // bandeirinhas no alto
    const cores = [0xe88070, 0xf2c55c, 0x7fb98a, 0x7fb2dc, 0xe79ab8], linha = cordao([[-2.9, 2.55, -1.7], [0, 2.5, -1.7], [2.9, 2.55, -1.7]], 0.2);
    o.cor(0xfff4e0, 0.9).fio(linha, 0.01); reparte(linha, 17, ([x, y, z], i) => o.em(x, y, z, () => bandeirinha(o, cores[i % 5], 0.17, false)));
    g.add(o.fecha());
    // o estrado que gira
    const e = new Obra();
    e.cor(0xc4915a, 0.75, 'madeira').tubo(1.07, 1.11, ESTRADO - 0.02, 0, 0, 0, 0, 0, 0, 52).cor(0xfff0d6, 0.8).tubo(1.02, 1.02, 0.02, 0, ESTRADO - 0.02, 0, 0, 0, 0, 52);
    e.cor(0xf0b24a, 0.7); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; e.bola(0.026, Math.cos(a) * 0.95, ESTRADO, Math.sin(a) * 0.95, 1, 0.4, 1, 0, 0, 0, 8); }
    this.prato = e.fecha();
    g.add(this.prato);
    return g;
  }
  /** A loja: letreiro, janelão com a rua lá fora, plantas e carrinhos de brinquedo na prateleira. */
  private salao(o: Obra): void {
    o.em(0, -0.62, 0, () => {
    o.cor(0xfff4e0, 0.7).cubo(2.5, 0.52, 0.07, 0, 1.92, -1.86, 0, 0, 0, 0.05).cor(0x4b86d6, 0.6).cubo(2.36, 0.4, 0.05, 0, 1.98, -1.83, 0, 0, 0, 0.04);
    for (let i = 0; i < 14; i++) o.cor(0xffe9a8, 0.3, 'liso', 0.6, (i % 7) / 7 + 0.05).bola(0.026, -1.17 + i * 0.18, 1.94, -1.8, 1, 1, 0.6, 0, 0, 0, 10).bola(0.026, -1.17 + i * 0.18, 2.42, -1.8, 1, 1, 0.6, 0, 0, 0, 10);
    // uma roda e uma estrela no letreiro: quem não lê também entende
    o.cor(0x2d2b31, 0.8).aro(0.105, 0.04, -0.86, 2.18, -1.79).cor(0xf4efe6, 0.4).tubo(0.07, 0.07, 0.02, -0.86, 2.18, -1.8, Math.PI / 2, 0, 0, 20).cor(0xf2b632, 0.4).forma(estrela(5, 0.5), 0.03, 0.86, 2.18, -1.79, 0, 0, 0, 0.12, 0.01);
    o.em(0, 2.09, -1.79, () => { o.cor(0xe25a48, 0.45).cubo(0.56, 0.1, 0.04, 0, 0, 0, 0, 0, 0, 0.03).forma((() => { const s = new THREE.Shape(); s.moveTo(-0.17, 0); s.lineTo(-0.1, 0.11); s.lineTo(0.09, 0.11); s.lineTo(0.18, 0); s.closePath(); return s; })(), 0.04, 0, 0.09, 0).cor(0x2d2b31, 0.8).tubo(0.052, 0.052, 0.05, -0.16, 0, -0.01, Math.PI / 2, 0, 0, 18).tubo(0.052, 0.052, 0.05, 0.16, 0, -0.01, Math.PI / 2, 0, 0, 18); });
    });
    for (const x of [-1.62, 1.62]) { o.cor(0xfff4e0, 0.7).cubo(0.9, 0.86, 0.06, x, 1.0, -1.88, 0, 0, 0, 0.04).cor(0xbfe3f2, 0.3).cubo(0.76, 0.72, 0.04, x, 1.07, -1.85, 0, 0, 0, 0.02).cor(0x86b96f, 0.9).bola(0.3, x - 0.16, 1.1, -1.84, 1, 0.5, 0.04).bola(0.24, x + 0.2, 1.09, -1.84, 1, 0.5, 0.04).cor(0xfff4e0, 0.7).cubo(0.035, 0.74, 0.03, x, 1.06, -1.83, 0, 0, 0, 0.01).cubo(0.78, 0.035, 0.03, x, 1.4, -1.83, 0, 0, 0, 0.01); }
    // vasos de planta dos dois lados
    for (const x of [-1.78, 1.74]) { o.cor(0xc98457, 0.8).tubo(0.15, 0.11, 0.24, x, 0, -1.4, 0, 0, 0, 20).cor(0x6aa256, 0.8); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = 0.1 + (i % 3) * 0.05; o.varia(0.1).bola(0.11, x + Math.sin(a) * k, 0.38 + (i % 4) * 0.075, -1.4 + Math.cos(a) * k, 0.55, 1.5, 0.4, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5, 10); } }
  }
  /** Põe no estrado o veículo com o que ela escolheu agora. */
  private troca(): void {
    const velho = this.carro;
    this.carro = veiculoDe(this.m.e, this.id, this.vista);
    this.carro.obj.scale.setScalar(TAM(this.id));
    this.carro.obj.position.y = ESTRADO;
    this.prato.add(this.carro.obj);
    if (velho) { this.prato.remove(velho.obj); velho.obj.userData.solta?.(); }
  }
  private pula(): void { this.pulo = 0; }

  /* ---------- quadro a quadro ---------- */
  passo(dt: number): void {
    const g = this.giro;
    if (g.alvo !== null) {
      const d = Math.atan2(Math.sin(g.alvo - g.a), Math.cos(g.alvo - g.a));
      g.a += d * (1 - Math.exp(-dt * 4.2));
      if (Math.abs(d) < 0.01) g.alvo = null;
    } else if (!this.dedo) { g.a += g.v * dt; g.v *= Math.exp(-dt * 3.2); }
    this.prato.rotation.y = g.a;
    if (this.pulo < 1 && this.carro) {
      this.pulo = Math.min(1, this.pulo + dt / 0.5);
      const k = this.pulo, s = Math.sin(k * Math.PI), b = Math.sin(k * Math.PI * 2.4) * (1 - k) * 0.05;
      this.carro.obj.position.y = ESTRADO + s * 0.07;
      const t = TAM(this.id);
      this.carro.obj.scale.set(t * (1 - b * 0.6), t * (1 + b), t * (1 - b * 0.6));
    }
    const o = this.m.capi.olhar;
    o.set(THREE.MathUtils.lerp(o.x, 0.35, 0.1), THREE.MathUtils.lerp(o.y, -0.12, 0.1));
  }
  enquadra(): void {
    const { cam, tela } = this.m, w = tela.clientWidth, h = tela.clientHeight;
    const c = document.querySelector<HTMLElement>('#janela.oficina .cartao')?.getBoundingClientRect(), lado = !!c && c.left > w * 0.3;
    const alto = lado || !c ? h : c.top, largo = lado ? c!.left : w, meia = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    // cabe o estrado inteiro com ela atrás, na parte da tela que o painel não cobre
    const d = Math.max((PERTO * 2 * h) / largo, (2.3 * h) / Math.max(120, alto - 24)) / 2 / meia, porPx = (2 * d * meia) / h, inclina = 0.3;
    const cima = V(0, Math.cos(inclina), -Math.sin(inclina)), alvo = V(-0.06, 0.56, -0.12).addScaledVector(cima, -((h - alto) / 2) * porPx);
    alvo.x += ((w - largo) / 2) * porPx;
    this.m.olha(alvo.clone().add(V(0, Math.sin(inclina) * d, Math.cos(inclina) * d)), alvo, 0);
    cam.updateProjectionMatrix();
  }
  private toque(ev: PointerEvent): void {
    const { cam, tela, som, capi } = this.m, r = tela.getBoundingClientRect();
    this.raio.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2), cam);
    if (this.carro && this.raio.intersectObject(this.carro.obj, true).length) { toca(som, this.buzina()); this.pula(); return; }
    if (this.raio.ray.intersectsBox(new THREE.Box3(V(-1.3, 0, -1.2), V(-0.65, 1.05, -0.5)))) { som.cuic(); capi.agir('palmas'); }
  }
  private buzina(): Item { return this.prova?.aba === 'buzina' ? this.prova.item : buzinaDe(this.m.e.oficina, this.id); }

  /* ---------- escolher ---------- */
  private guarda(d: Deco): void { this.m.e.oficina.usa[this.id] = d; this.mexeu = true; this.m.salva(); }
  private usa(a: Aba, i: Item): void {
    const d = this.deco;
    this.guarda(a === 'enfeite' ? { ...d, enfeite: [...d.enfeite.filter((x) => x !== i.id), i.id] } : { ...d, [a]: i.id });
  }
  private brilha(): void { for (let i = 0; i < 9; i++) this.m.faisca(V((Math.random() - 0.5) * 1.6, 0.35 + Math.random() * 0.6, (Math.random() - 0.5) * 1.2)); }
  private escolhe(a: Aba, i: Item): void {
    const { e, som, capi } = this.m, d = this.deco, usando = a === 'enfeite' ? d.enfeite.includes(i.id) : d[a] === i.id;
    const provando = this.prova?.item === i;
    this.prova = null;
    // tocar de novo no que já está tira
    if (usando) { som.faz('devolve'); this.guarda(a === 'enfeite' ? { ...d, enfeite: d.enfeite.filter((x) => x !== i.id) } : { ...d, [a]: '' }); }
    else if (provando) som.toque();
    else {
      if (eDela(e.oficina, a, i)) this.usa(a, i); else this.prova = { aba: a, item: i };
      if (a === 'buzina') toca(som, i); else { som.faz('toque'); const v = LADO[i.id] ?? LADO[a]; if (v !== undefined) { this.giro.alvo = v; this.giro.v = 0; } }
      if (!this.prova && a !== 'buzina') this.brilha();
      if (Math.random() < 0.3) capi.agir('palmas');
    }
    this.pula();
    if (a !== 'buzina') this.troca();
    this.painel();
  }
  private tira(): void {
    const d = this.deco, a = this.aba;
    this.prova = null;
    this.m.som.faz('devolve');
    this.guarda(a === 'enfeite' ? { ...d, enfeite: [] } : { ...d, [a]: '' });
    this.pula();
    if (a !== 'buzina') this.troca();
    this.painel();
  }
  private compra(certeza = false): void {
    const p = this.prova, { e, som } = this.m;
    if (!p) return;
    if (e.moedas < p.item.preco) { som.nao(); this.m.aviso(`Faltam ${p.item.preco - e.moedas} moedas. Toque na moeda e veja como ganhar!`); return; }
    if (!certeza && e.moedas - p.item.preco < LANCHE && this.m.poupa(() => this.compra(true))) return;
    e.moedas -= p.item.preco;
    e.oficina.tem.push(chaveDe(p.aba, p.item.id));
    this.prova = null;
    this.usa(p.aba, p.item);
    som.faz('compra');
    this.brilha();
    this.m.capi.agir('palmas');
    this.m.pinta();
    this.pula();
    this.painel();
  }

  /* ---------- a loja de carros ---------- */
  private vitrine(j: HTMLElement, novo: boolean): void {
    const { e, som } = this.m, v = LOJA.find((x) => x.id === this.id)!, meu = this.dela, cedo = nivel(e.xp) < v.nivel, falta = v.preco - e.moedas, gratis = PINTURAS.filter((p) => !p.preco);
    j.className = 'on oficina loja';
    j.innerHTML = `<div class="cartao ${novo ? '' : 'parado'}"><div class="topo"><h2>${v.nome}</h2><div class="bolso">${I.moeda}<b>${e.moedas}</b></div></div><p class="frase">${FRASE[v.id]}</p>
      ${meu ? '' : `<div class="amostras"><button data-cor="" aria-label="Cor de fábrica" class="${this.amostra ? '' : 'ativo'}"><i class="fabrica"></i></button>${gratis.map((p) => `<button data-cor="${p.id}" aria-label="${p.nome}" class="${this.amostra === p.id ? 'ativo' : ''}"><i class="tinta" style="--c:${p.tom}"></i></button>`).join('')}</div>`}
      ${meu ? '<button class="acao verde" id="b-meu"><span>Deixar do meu jeito</span></button>' : cedo ? `<button class="acao preso" id="b-comprar"><span>Abre no nível ${v.nivel}</span></button>` : `<button class="acao ouro ${falta > 0 ? 'caro' : ''}" id="b-comprar"><span>Comprar por</span>${I.moeda}<span>${v.preco}</span></button>`}
      <button class="sair" id="b-pronto">${meu ? 'Usar assim mesmo' : 'Voltar para a cidade'}</button></div>
      <button class="redondo vira esq" aria-label="Carro anterior">${I.volta}</button><button class="redondo vira dir" aria-label="Próximo carro">${I.volta}</button>`;
    j.style.setProperty('--folha', `${j.querySelector<HTMLElement>('.cartao')!.offsetHeight}px`);
    j.querySelector<HTMLElement>('#b-pronto')!.onclick = () => this.pronto();
    j.querySelector<HTMLElement>('#b-comprar')?.addEventListener('click', () => this.leva());
    j.querySelector<HTMLElement>('#b-meu')?.addEventListener('click', () => { som.toque(); this.vende = false; this.aba = 'cor'; void this.m.fala('lc_decora'); this.painel(); this.enquadra(); });
    j.querySelectorAll<HTMLElement>('[data-cor]').forEach((b) => { b.onclick = () => { som.faz('toque'); this.amostra = b.dataset.cor!; this.pula(); this.troca(); this.painel(); }; });
    j.querySelectorAll<HTMLElement>('.vira').forEach((b) => { b.onclick = () => {
      som.toque();
      this.id = LOJA[(LOJA.indexOf(v) + (b.classList.contains('dir') ? 1 : -1) + LOJA.length) % LOJA.length].id;
      this.amostra = ''; this.giro.a = -2.4; this.giro.alvo = LADO.cor; this.giro.v = 0; this.pula(); this.troca(); this.painel();
      if (!this.falado.has(this.id)) { this.falado.add(this.id); void this.m.fala(`lc_${this.id}`); }
    }; });
  }
  private leva(certeza = false): void {
    const { e, som, capi } = this.m, v = LOJA.find((x) => x.id === this.id)!;
    if (this.dela) return;
    if (nivel(e.xp) < v.nivel) { som.nao(); void this.m.fala('lc_cedo'); return; }
    if (e.moedas < v.preco) { som.nao(); this.m.aviso(`Faltam ${v.preco - e.moedas} moedas. Toque na moeda e veja como ganhar!`); void this.m.fala('lc_falta'); return; }
    if (!certeza && e.moedas - v.preco < LANCHE && this.m.poupa(() => this.leva(true))) return;
    e.moedas -= v.preco;
    e.garagem.push(v.id);
    e.veiculo = v.id;
    // a cor que ela escolheu na vitrine já vem no carro
    this.guarda({ ...lisa(), cor: this.amostra });
    som.faz('compra'); som.festa();
    for (let i = 0; i < 3; i++) this.brilha();
    capi.agir('comemora');
    void this.m.fala('lc_comprou');
    this.m.pinta(); this.pula(); this.troca(); this.painel(); this.enquadra();
  }

  /* ---------- o painel ---------- */
  private figura(a: Aba, i: Item): string {
    if (a === 'cor' || a === 'cor2') return `<i class="tinta ${i.id === 'arcoiris' ? 'arco' : ''}" style="--c:${i.tom ?? '#fff'}"></i>`;
    if (a === 'adesivo') return `<img src="${desenho(i.id)}" alt="">`;
    const f = i.id === 'piu' ? './bichos/patinho.webp' : i.id === 'miau' ? './bichos/gatinho.webp' : this.m.fotos[`of_${a}_${i.id}`];
    return `<img class="${f.startsWith('./bichos') ? '' : 'peca'}" src="${f}" alt="">`;
  }
  private painel(): void {
    const { e, som } = this.m, j = document.querySelector<HTMLElement>('#janela')!, novo = !j.classList.contains('oficina'), d = this.deco, a = this.aba, p = this.prova;
    if (this.vende) { this.vitrine(j, novo); return; }
    const rolou = novo ? 0 : (j.querySelector('.itens') as HTMLElement | null)?.dataset.aba === a ? j.querySelector('.itens')!.scrollLeft : 0;
    const lista = listaDe(this.id, a), usando = (i: Item) => (p ? p.item === i : false) || (a === 'enfeite' ? d.enfeite.includes(i.id) : d[a] === i.id && p?.aba !== a);
    const outros = e.garagem.filter((x) => VEICULOS.some((v) => v.id === x)), nada = a === 'enfeite' ? !d.enfeite.length && !p : !d[a] && !p;
    j.className = 'on oficina';
    j.innerHTML = `<div class="cartao ${novo ? '' : 'parado'}"><div class="topo"><h2>${VEICULOS.find((v) => v.id === this.id)!.nome}</h2><div class="bolso">${I.moeda}<b>${e.moedas}</b></div></div>
      <div class="abas ${ehDaLoja(this.id) ? 'seis' : ''}">${abasDe(this.id).map((x) => `<button data-aba="${x.id}" aria-pressed="${x.id === a}">${x.id === 'adesivo' ? `<img src="${desenho('estrela')}" alt="">` : `<img class="peca" src="${this.m.fotos[FIGURA[x.id]]}" alt="">`}<span>${x.nome}</span></button>`).join('')}</div>
      <div class="itens" data-aba="${a}"><button data-item="" class="${nada ? 'ativo' : ''}"><i class="sem"></i><span>Tirar</span></button>${lista.map((i) => { const meu = eDela(e.oficina, a, i); return `<button data-item="${i.id}" class="${usando(i) ? 'ativo' : ''}">${this.figura(a, i)}<span>${i.nome}</span>${meu ? '' : `<em>${I.moeda}${i.preco}</em>`}</button>`; }).join('')}</div>
      ${p ? `<button class="acao ouro ${e.moedas < p.item.preco ? 'caro' : ''}" id="b-levar"><span>Levar por</span>${I.moeda}<span>${p.item.preco}</span></button>` : '<button class="acao verde" id="b-pronto"><span>Pronto!</span></button>'}</div>
      ${outros.length > 1 ? `<button class="redondo vira esq" aria-label="Outro veículo">${I.volta}</button><button class="redondo vira dir" aria-label="Outro veículo">${I.volta}</button>` : ''}`;
    const q = j.querySelector<HTMLElement>('.itens')!;
    j.style.setProperty('--folha', `${j.querySelector<HTMLElement>('.cartao')!.offsetHeight}px`);
    q.scrollLeft = rolou;
    if (rolou === 0) { const at = q.querySelector<HTMLElement>('.ativo'); if (at && at.offsetLeft + at.offsetWidth > q.clientWidth) q.scrollLeft = at.offsetLeft - q.clientWidth / 2; }
    j.querySelectorAll<HTMLElement>('[data-aba]').forEach((b) => { if (b.tagName === 'BUTTON') b.onclick = () => { som.toque(); const tinha = !!this.prova && this.prova.aba !== 'buzina'; this.prova = null; this.aba = b.dataset.aba as Aba; if (tinha) this.troca(); this.painel(); }; });
    j.querySelectorAll<HTMLElement>('[data-item]').forEach((b) => { b.onclick = () => { const i = lista.find((x) => x.id === b.dataset.item); if (i) this.escolhe(a, i); else this.tira(); }; });
    j.querySelector<HTMLElement>('#b-levar')?.addEventListener('click', () => this.compra());
    j.querySelector<HTMLElement>('#b-pronto')?.addEventListener('click', () => this.pronto());
    j.querySelectorAll<HTMLElement>('.vira').forEach((b) => { b.onclick = () => { som.toque(); this.prova = null; const k = outros.indexOf(this.id) + (b.classList.contains('dir') ? 1 : -1); if (this.mexeu) this.fotografa(this.id); this.id = outros[(k + outros.length) % outros.length]; if (this.aba === 'cor2' && !ehDaLoja(this.id)) this.aba = 'cor'; this.giro.alvo = LADO.cor; this.troca(); this.pula(); this.painel(); }; });
  }
}
const desenhos = new Map<string, string>();
const desenho = (id: string): string => { let u = desenhos.get(id); if (!u) desenhos.set(id, (u = figuraAdesivo(id).toDataURL())); return u; };
