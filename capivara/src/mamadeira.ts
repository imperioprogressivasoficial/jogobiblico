/**
 * A mamadeira: a comida de quem ainda é bebê. A criança prepara (toca no leite, toca na tampa, balança) e segura na boquinha;
 * ela mama com as bochechas mexendo, o leite vai baixando, sai uma bolhinha e no fim um arrotinho.
 * Dá para sair a qualquer hora, e quem não consegue arrastar prepara e dá o leite só tocando.
 */
import './mamadeira.css';
import * as THREE from 'three';
import type { Capivara } from './capivara';
import { coracao, Obra, solta3D } from './festas/obra';
import { I } from './icones';
import type { Som } from './som';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const macio = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const CORAL = 0xff6f61, BICO = 0xffc98f, LEITE = 0xfffaf0, AZUL = 0x4aa8e0;

/* ---------- os objetos ---------- */
const vidro = new THREE.MeshStandardMaterial({ color: 0xe3f5ff, roughness: 0.06, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
const branco = new THREE.MeshStandardMaterial({ color: LEITE, roughness: 0.35, emissive: 0xfff3dc, emissiveIntensity: 0.3 });
const torno = (p: number[][], n = 32) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
/** Do fundo até a boca do vidro, e até a pontinha do bico. */
const VIDRO = 0.41, PONTA = 0.6;
const CHEIO = 0.33;

/** Só o vidro, com as medidas e o coração. O leite fica em `userData.leite` (escala y = quanto tem). */
function garrafa(): THREE.Group {
  const o = new Obra();
  o.cor(CORAL, 0.5);
  for (let i = 0; i < 4; i++) o.cubo(i % 2 ? 0.035 : 0.055, 0.008, 0.012, 0.052, 0.09 + i * 0.062, 0.106 - (i === 1 || i === 2 ? 0.006 : 0), 0, 0.45, 0, 0.003);
  o.forma(coracao(), 0.012, -0.028, 0.2, 0.108, 0, -0.2, 0, 0.052, 0.006);
  o.cor(0xcfe9f7, 0.3).torno([[0, 0], [0.1, 0], [0.114, 0.012], [0.112, 0.03], [0, 0.03]]);
  const g = o.fecha();
  const leite = new THREE.Mesh(torno([[0.001, 0], [0.098, 0], [0.104, 0.02], [0.102, 0.5], [0.1, 0.98], [0.001, 1]]), branco);
  leite.position.y = 0.03;
  leite.scale.y = 0.001;
  leite.visible = false;
  const v = new THREE.Mesh(torno([[0.001, 0.004], [0.102, 0.004], [0.118, 0.02], [0.12, 0.12], [0.109, 0.2], [0.12, 0.28], [0.117, 0.33], [0.088, 0.375], [0.082, VIDRO]], 36), vidro);
  v.renderOrder = 2;
  g.add(leite, v);
  g.userData.leite = leite;
  return g;
}
/** O anel de rosca com o bico. A base encosta na boca do vidro. */
function tampa(): THREE.Group {
  const o = new Obra();
  o.cor(CORAL, 0.45).torno([[0, 0], [0.097, 0], [0.104, 0.012], [0.102, 0.062], [0.088, 0.076], [0, 0.078]], 0, 0, 0, 34);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; o.capsula(0.006, 0.036, Math.cos(a) * 0.102, 0.035, Math.sin(a) * 0.102); }
  o.cor(BICO, 0.32).torno([[0, 0.07], [0.078, 0.07], [0.072, 0.088], [0.05, 0.108], [0.034, 0.135], [0.031, 0.158], [0.036, 0.176], [0.03, 0.198], [0.014, 0.21], [0, 0.212]], 0, 0, 0, 28);
  return o.fecha();
}
/** A mamadeira pronta (para a figura da cozinha). Com `laco`, a que fica guardada de lembrança. */
export function mamadeira(laco = false): THREE.Group {
  const g = garrafa(), t = tampa(), l = g.userData.leite as THREE.Mesh;
  l.visible = true;
  l.scale.y = laco ? 0.001 : CHEIO;
  l.visible = !laco;
  t.position.y = VIDRO - 0.03;
  g.add(t);
  if (laco) {
    const o = new Obra(), ROSA = 0xff5f86;
    o.cor(ROSA, 0.6, 'pano').aro(0.108, 0.014, 0, 0.3, 0, Math.PI / 2, 0, 0, Math.PI * 2, 30, 1, 1, 1.7);
    o.em(0.0, 0.3, 0.125, (q) => {
      for (const l of [1, -1]) { q.bola(0.052, l * 0.055, 0, 0, 1.1, 0.8, 0.5, 0, 0, l * 0.3); q.capsula(0.014, 0.075, l * 0.032, -0.07, 0, 0, 0, l * 0.32, 1, 1, 0.5); }
      q.bola(0.027, 0, 0, 0.018);
    });
    g.add(o.fecha());
  }
  return g;
}
/** Caixinha de leite. */
function caixinha(): THREE.Group {
  const o = new Obra(), L = 0.2, A = 0.27;
  o.cor(0xfffdf7, 0.6).cubo(L, A, L, 0, 0, 0, 0, 0, 0, 0.018);
  o.cor(AZUL, 0.55).cubo(L + 0.008, 0.085, L + 0.008, 0, 0, 0, 0, 0, 0, 0.018).cubo(L + 0.008, 0.02, L + 0.008, 0, A - 0.03, 0, 0, 0, 0, 0.008);
  const telha = new THREE.Shape();
  telha.moveTo(-L / 2, 0); telha.lineTo(L / 2, 0); telha.lineTo(0.012, 0.1); telha.lineTo(-0.012, 0.1); telha.closePath();
  o.cor(0xf4f1e8, 0.62).forma(telha, L - 0.02, 0, A - 0.005, 0, 0, Math.PI / 2, 0, 1, 0.006, 4);
  o.cor(AZUL, 0.55).cubo(L, 0.045, 0.02, 0, A + 0.088, 0, 0, 0, 0, 0.006);
  // a gotinha de leite na frente
  const gota = new THREE.Shape();
  gota.moveTo(0, 0.07); gota.bezierCurveTo(0.012, 0.035, 0.046, 0.012, 0.046, -0.018); gota.absarc(0, -0.018, 0.046, 0, -Math.PI, true); gota.bezierCurveTo(-0.046, 0.012, -0.012, 0.035, 0, 0.07);
  o.cor(AZUL, 0.5).forma(gota, 0.01, 0, 0.165, L / 2 + 0.002, 0, 0, 0, 1.05, 0.004);
  o.cor(0xffffff, 0.4).bola(0.011, -0.016, 0.142, L / 2 + 0.012, 1, 1.5, 0.4);
  return o.fecha();
}
/** Bandejinha de madeira com um guardanapo. */
function bandejinha(): THREE.Group {
  const o = new Obra();
  o.cor(0xd08b4c, 0.62, 'madeira').torno([[0, 0], [0.55, 0], [0.6, 0.02], [0.615, 0.075], [0.59, 0.085], [0.57, 0.045], [0, 0.04]], 0, 0, 0, 44);
  o.cor(0x8fd6c8, 0.9, 'pano').cubo(0.56, 0.012, 0.56, 0, 0.036, 0, 0, 0.78, 0, 0.004);
  o.cor(0xfff6df, 0.9, 'pano').cubo(0.44, 0.012, 0.44, 0, 0.04, 0, 0, 0.78, 0, 0.004);
  return o.fecha();
}

/** As frutinhas que o bebê já come, amassadas. */
export const PAPINHAS = ['banana', 'maca', 'laranja'];
const PAPA: Record<string, [massa: number, pote: number]> = { banana: [0xffe08f, 0x6fc7e8], maca: [0xf7dca0, 0xff7d6e], laranja: [0xffa838, 0x7ccf6a] };
/** Potinho com a frutinha amassada e a colher (`userData.massa` e `userData.colher`). */
export function papinha(id: string): THREE.Group {
  const [cor, pote] = PAPA[id] ?? PAPA.banana, o = new Obra(), m = new Obra(), c = new Obra();
  o.cor(pote, 0.4).torno([[0, 0], [0.1, 0], [0.105, 0.015], [0.17, 0.06], [0.2, 0.13], [0.205, 0.15], [0.19, 0.152], [0.155, 0.07], [0, 0.04]], 0, 0, 0, 34);
  o.cor(0xffffff, 0.45).aro(0.197, 0.01, 0, 0.15, 0, Math.PI / 2);
  m.cor(cor, 0.55).torno([[0, 0.05], [0.13, 0.02], [0.176, 0.08], [0.15, 0.115], [0.08, 0.14], [0, 0.146]], 0, 0, 0, 26);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.035 + (i % 4) * 0.028; m.varia(0.05).bola(0.038, Math.cos(a) * r, 0.122 - r * 0.16, Math.sin(a) * r, 1.2, 0.6, 1); }
  // um pedacinho da fruta em cima diz de que é
  if (id === 'banana') for (const [x, z, r] of [[-0.05, 0.05, 0.25], [0.035, 0.075, -0.2]]) m.em(x, 0.142, z, (q) => { q.cor(0xfff3c4, 0.5).tubo(0.05, 0.05, 0.02, 0, 0, 0, 0, 0, 0, 20); q.cor(0xf6c945, 0.5).aro(0.05, 0.007, 0, 0.01, 0, Math.PI / 2); q.cor(0xb98a3e, 0.6); for (let i = 0; i < 3; i++) q.bola(0.006, Math.cos(i * 2.1) * 0.016, 0.021, Math.sin(i * 2.1) * 0.016, 1, 0.4, 1); }, 0, 1, 0.5, r);
  else if (id === 'maca') m.em(-0.015, 0.15, 0.06, (q) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.075, 0, Math.PI, false); s.closePath(); q.cor(0xfff4d2, 0.5).forma(s, 0.026, 0, 0, 0, 0, 0, 0, 1, 0.004, 14); q.cor(0xe23c39, 0.4).aro(0.077, 0.011, 0, 0, 0, 0, 0, 0, Math.PI, 22, 1, 1, 1.7); q.cor(0x5c3413, 0.5).bola(0.009, 0, 0.024, 0.018, 0.7, 1.3, 0.5); }, 0.2, 1, -0.35);
  else m.em(-0.01, 0.15, 0.06, (q) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.074, 0, Math.PI, false); s.closePath(); q.cor(0xffb84a, 0.4).forma(s, 0.026, 0, 0, 0, 0, 0, 0, 1, 0.004, 14); q.cor(0xf57c12, 0.45).aro(0.076, 0.011, 0, 0, 0, 0, 0, 0, Math.PI, 22, 1, 1, 1.7); q.cor(0xfff0c8, 0.5); for (let i = 1; i < 5; i++) q.cubo(0.004, 0.066, 0.004, Math.cos(i * 0.628) * 0.034, Math.sin(i * 0.628) * 0.034 - 0.033, 0.018, 0, 0, i * 0.628 - 1.571, 0.001); }, 0.2, 1, -0.35);
  c.cor(CORAL, 0.45).capsula(0.0125, 0.16, 0, 0.13, 0).bola(0.036, 0, 0, 0, 0.8, 1.15, 0.36);
  c.cor(cor, 0.55).bola(0.026, 0, 0.002, 0.012, 0.85, 1.1, 0.6);
  const g = o.fecha(), massa = m.fecha(), colher = c.fecha();
  colher.position.set(0.12, 0.17, 0.02);
  colher.rotation.z = -0.62;
  g.add(massa, colher);
  g.userData = { massa, colher };
  return g;
}
/** Papinha na boca: a colher vai e volta três vezes. Tem o mesmo jeito dos goles (bebida.ts). */
export class Colheradas {
  private t = 0;
  private de: THREE.Vector3;
  private colher: THREE.Object3D;
  private casa: THREE.Vector3;
  constructor(readonly o: THREE.Object3D) { this.de = o.position.clone(); this.colher = o.userData.colher; this.casa = this.colher.position.clone(); }
  passo(dt: number, boca: THREE.Vector3): boolean {
    const t = (this.t += dt), { o, colher } = this;
    o.position.lerpVectors(this.de, boca.clone().add(v3(0.06, -0.36, 0.24)), macio(t / 0.35));
    o.rotation.set(0.32, 0, 0);
    // na volta, a colher traz mais um pouquinho
    const v = Math.max(0, t - 0.3) / 0.6, k = v < 3 ? Math.sin((v % 1) * Math.PI) ** 0.8 : 0;
    const alvo = o.worldToLocal(boca.clone().add(v3(0.03, -0.01, 0.06)));
    colher.position.lerpVectors(this.casa, alvo, k);
    colher.rotation.z = -0.62 - 0.7 * k;
    (o.userData.massa as THREE.Object3D).scale.set(1, Math.max(0.05, 1 - Math.min(3, v) * 0.31), 1);
    if (t < 2.4) return false;
    solta3D(o);
    return true;
  }
}

/* ---------- a brincadeira ---------- */
type Etapa = 'leite' | 'tampa' | 'balanca' | 'segura' | 'acabou';
const DIZ: Record<Exclude<Etapa, 'acabou'>, [fala: string, texto: string]> = {
  leite: ['mm_leite', 'Toque no leite'], tampa: ['mm_tampa', 'Toque na tampa'], balanca: ['mm_balanca', 'Balance'], segura: ['mm_segura', 'Segure na boquinha'],
};
/** Quanto o dedo anda até ficar pronto, quantas mamadas esvaziam, e o tempo de cada uma. */
const SACODE = 3, MAMADAS = 9, MAMADA = 0.62;
export interface Cozinha {
  capi: Capivara; cena: THREE.Object3D; som: Som; cam: THREE.PerspectiveCamera; ocupa(sim: boolean): void;
  fala(id: string): unknown; raio(ev: PointerEvent): THREE.Ray; naTela(p: THREE.Vector3): [number, number];
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; enquadra(seg: number): void; brilhos(n: number): void;
  solta(tipo: 'agua', p: THREE.Vector3, r: number, v: THREE.Vector3, vida: number, cai: number): void;
  /** Mamou tudo. */ mamou(): void;
}

export class Mamadeira {
  ativa = false;
  etapa: Etapa = 'leite';
  /** 0 a 1: quanto falta sacudir já foi, e quanto leite tem. */
  sacudiu = 0;
  leite = 0;
  private g = new THREE.Group();
  private vidro!: THREE.Group;
  private tampa!: THREE.Group;
  private caixa!: THREE.Group;
  private jorro!: THREE.Mesh;
  private bolhas: THREE.Mesh[] = [];
  private bolhona!: THREE.Mesh;
  private levas: { t: number; seg: number; f: (k: number) => void; fim: () => void }[] = [];
  private animando = false;
  private dedo: THREE.Vector3 | null = null;
  private quieta = 0;
  private t = 0;
  private mamando = 0;
  private naBoca = 0;
  private lado = 0;
  private sozinha = 0;
  /** Segundos que a garrafa ainda balança por causa do celular sacudido. */
  private sacode = 0;
  private sensor = false;
  /** O aparelho sente o movimento (chegou medida de verdade). */
  private sente = false;
  private peso = [0, 0, 0];
  private falou = new Set<string>();
  private ui = document.createElement('div');

  constructor(private readonly m: Cozinha) {
    this.ui.id = 'mama';
    this.ui.innerHTML = `<b></b><span><i></i></span>`;
    const sai = document.createElement('button');
    sai.className = 'redondo';
    sai.id = 'b-mama-sai';
    sai.setAttribute('aria-label', 'Fechar');
    sai.innerHTML = I.fechar;
    sai.onclick = () => { m.som.toque(); this.fecha(); };
    document.querySelector('#ui')!.append(this.ui, sai);
    // enquanto ela prepara, o dedo é só da mamadeira
    for (const [nome, f] of [['pointerdown', (e: PointerEvent) => this.aperta(e)], ['pointermove', (e: PointerEvent) => this.move(e)], ['pointerup', () => this.solta()], ['pointercancel', () => this.solta()]] as const)
      addEventListener(nome, (ev) => { if (!this.ativa) return; if ((ev.target as HTMLElement).id === 'tela') ev.stopPropagation(); f(ev); }, true);
  }

  /** Onde fica a bandejinha: na frente dos pés dela. */
  private readonly mesa = v3(0, 0.1, 1.24);
  private get repouso(): THREE.Vector3 { return this.mesa.clone().add(v3(0, 0.05, 0)); }
  abre(): void {
    if (this.ativa) return;
    const { m, g } = this;
    this.ativa = true;
    m.ocupa(true);
    document.body.classList.add('mamando');
    g.clear();
    this.vidro = garrafa(); this.tampa = tampa(); this.caixa = caixinha();
    this.jorro = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 1, 12).translate(0, -0.5, 0), branco);
    this.jorro.visible = false;
    this.bolhas = Array.from({ length: 4 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), vidro); b.visible = false; this.vidro.add(b); return b; });
    this.bolhona = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.55, emissive: 0xd8f0ff, emissiveIntensity: 0.25 }));
    this.bolhona.visible = false;
    const b = bandejinha();
    b.position.copy(this.mesa);
    this.vidro.position.copy(this.repouso);
    this.caixa.position.copy(this.mesa).add(v3(-0.37, 0.05, 0.02));
    this.caixa.rotation.y = 0.35;
    this.tampa.position.copy(this.mesa).add(v3(0.36, 0.05, 0.06));
    g.add(b, this.vidro, this.tampa, this.caixa, this.jorro, this.bolhona);
    g.traverse((o) => { if (o instanceof THREE.Mesh && o.material !== vidro && o.material !== branco) o.castShadow = true; });
    m.cena.add(g);
    this.levas = [];
    this.leite = this.sacudiu = this.mamando = this.naBoca = this.sozinha = this.sacode = this.t = 0;
    this.dedo = null;
    this.animando = false;
    this.m.capi.jeito = (p) => {
      const w = this.naBoca;
      if (w < 0.01) return;
      p.cala(w);
      for (const l of [1, -1] as const) { p.braco(l, -0.05 * w, 1.0 * w, 0.95 * w); p.mao(l, 0.06 * w, 0.26 * w); }
      p.gira('cabeca', -0.1 * w, 0, 0.05 * w * Math.sin(this.t * 2.1));
    };
    // a bandeja chega de baixo
    g.position.y = -0.9;
    void this.leva(0.55, (k) => { g.position.y = -0.9 * (1 - macio(k)); });
    this.foca(0.8);
    this.passa('leite');
  }
  fecha(): void {
    if (!this.ativa) return;
    this.ativa = false;
    const { m } = this;
    this.levas = [];
    solta3D(this.g);
    this.g.clear();
    m.capi.jeito = null;
    m.capi.bochecha = 0;
    m.capi.abrirBoca(0);
    m.ocupa(false);
    document.body.classList.remove('mamando');
    this.mao('');
    m.enquadra(0.8);
  }
  /** A câmera chega perto: o rosto dela em cima e a bandejinha embaixo. */
  foca(seg = 0): void {
    const { cam } = this.m, d = Math.max(2.25, 1.46 / cam.aspect) / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    this.m.olha(v3(0, 1.3, d + 1), v3(0, 0.74, 0.7), seg);
  }

  private leva(seg: number, f: (k: number) => void): Promise<void> { return new Promise((fim) => { this.levas.push({ t: 0, seg, f, fim }); }); }
  private passa(q: Exclude<Etapa, 'acabou'>): void {
    this.etapa = q;
    this.quieta = 0;
    this.ui.className = `m-${q}`;
    this.ui.querySelector('b')!.textContent = DIZ[q][1];
    this.barra(0);
    // a voz explica na primeira vez da visita; depois a mãozinha e o texto bastam
    if (q === 'balanca' && this.sente) this.convida();
    else if (!this.falou.has(q)) { this.falou.add(q); void this.m.fala(DIZ[q][0]); }
    this.mao('');
    setTimeout(() => { if (this.ativa && this.etapa === q && !this.dedo) this.aponta(); }, 700);
  }
  private barra(q: number): void { this.ui.querySelector<HTMLElement>('i')!.style.width = `${Math.round(q * 100)}%`; }
  /** A mãozinha que mostra o gesto. */
  private mao(classe: string, p?: THREE.Vector3, ate?: THREE.Vector3): void {
    const h = document.querySelector<HTMLElement>('#mao')!;
    if (!p) { if (classe === '' && h.dataset.mama) { h.className = ''; delete h.dataset.mama; } return; }
    const [x, y] = this.m.naTela(p.clone());
    h.style.left = `${x}px`; h.style.top = `${y}px`;
    if (ate) { const [a, b] = this.m.naTela(ate.clone()); h.style.setProperty('--dx', `${a - x}px`); h.style.setProperty('--dy', `${b - y}px`); }
    h.dataset.mama = '1';
    h.className = classe;
  }
  private aponta(): void {
    if (this.animando) return;
    if (this.etapa === 'leite') this.mao('toca', this.caixa.position.clone().add(v3(0, 0.12, 0.1)));
    else if (this.etapa === 'tampa') this.mao('toca', this.tampa.position.clone().add(v3(0, 0.04, 0)));
    else if (this.etapa === 'balanca') this.mao('esfrega', this.repouso.add(v3(0, 0.2, 0)));
    else if (this.etapa === 'segura') this.mao('arrasta', this.vidro.position.clone().add(v3(0, 0.2, 0)), this.boca());
  }
  private boca(): THREE.Vector3 { return this.m.capi.pontoBoca(v3()); }

  /* ---------- o dedo ---------- */
  private onde(ev: PointerEvent): THREE.Vector3 { return this.m.raio(ev).intersectPlane(new THREE.Plane(v3(0, 0, 1), -this.mesa.z), v3()) ?? this.repouso; }
  private aperta(ev: PointerEvent): void {
    if ((ev.target as HTMLElement).id !== 'tela' || this.animando) return;
    this.quieta = 0;
    this.mao('');
    const p = this.onde(ev), perto = (o: THREE.Object3D) => Math.hypot(p.x - o.position.x, p.y - o.position.y - 0.12) < 0.34;
    if (this.etapa === 'leite') { if (perto(this.caixa) || perto(this.vidro)) void this.poeLeite(); else this.pulinho(this.caixa); return; }
    if (this.etapa === 'tampa') { if (perto(this.tampa) || perto(this.vidro)) void this.poeTampa(); else this.pulinho(this.tampa); return; }
    this.dedo = p;
    // quem só toca também consegue: cada toque balança um pouco, ou dá uma mamadinha
    this.sozinha = this.etapa === 'balanca' ? 0.45 : 1.3;
  }
  private move(ev: PointerEvent): void {
    if (!this.dedo) return;
    const p = this.onde(ev), dx = p.x - this.dedo.x;
    this.dedo = p;
    this.quieta = 0;
    if (this.etapa !== 'balanca' || Math.abs(dx) < 0.002) return;
    this.sozinha = 0;
    this.chacoalha(Math.abs(dx));
    if (Math.sign(dx) !== this.lado && Math.abs(dx) > 0.01) { this.lado = Math.sign(dx); this.m.som.faz('garrafa', 1.6); }
  }
  private solta(): void { this.dedo = null; if (this.etapa === 'tampa') this.ligaSensor(); }
  /** Sacudir o celular também mistura o leite. No iPhone a permissão só pode ser pedida dentro de um toque; sem ela, o dedo resolve. */
  private ligaSensor(): void {
    const D = window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
    if (this.sensor || !D) return;
    this.sensor = true;
    const ouve = () => addEventListener('devicemotion', this.treme);
    if (!D.requestPermission) ouve();
    else D.requestPermission().then((r) => { if (r === 'granted') { ouve(); dispatchEvent(new Event('sensor-livre')); } }, () => { this.sensor = false; });
  }
  private treme = (ev: DeviceMotionEvent): void => {
    if (!this.ativa) return;
    const a = ev.acceleration, g = ev.accelerationIncludingGravity;
    let f = 0;
    if (a && a.x !== null) f = Math.hypot(a.x, a.y ?? 0, a.z ?? 0);
    else if (g && g.x !== null) { const v = [g.x, g.y ?? 0, g.z ?? 0]; f = Math.hypot(...v.map((x, i) => x - this.peso[i])); this.peso = this.peso.map((p, i) => p + (v[i] - p) * 0.12); } else return;
    if (!this.sente) { this.sente = true; if (this.etapa === 'balanca') this.convida(); return; }
    if (f < 6.5 || this.etapa !== 'balanca' || this.animando) return;
    if (this.sacode <= 0) this.m.som.faz('garrafa', 1.6);
    this.sacode = 0.28;
    this.quieta = 0;
    this.mao('');
  };
  /** Quem tem sensor é convidado a sacudir. */
  private convida(): void { this.ui.querySelector('b')!.textContent = 'Sacuda o celular'; if (!this.falou.has('sacode')) { this.falou.add('sacode'); void this.m.fala('leite_sacode'); } }
  private pulinho(o: THREE.Object3D): void {
    const y = this.mesa.y + 0.05;
    void this.leva(0.35, (k) => { o.position.y = y + Math.sin(k * Math.PI) * 0.09; }).then(() => this.aponta());
  }

  /* ---------- os passos ---------- */
  private async poeLeite(): Promise<void> {
    this.animando = true;
    const { caixa, m } = this, de = caixa.position.clone(), alto = this.repouso.add(v3(-0.17, 0.5, 0.0));
    m.som.faz('pega');
    await this.leva(0.45, (k) => { const q = macio(k); caixa.position.lerpVectors(de, alto, q); caixa.rotation.z = -1.95 * macio(k * 1.4 - 0.4); });
    let som = 0;
    this.jorro.visible = true;
    await this.leva(1.5, (k) => {
      if (k * 4 > som) { som++; m.som.faz('garrafa', 2); }
      const bico = caixa.localToWorld(v3(0, 0.36, 0)).sub(this.g.position), topo = this.repouso.y + 0.03 + CHEIO * this.leite;
      this.jorro.position.set(this.repouso.x, bico.y, bico.z);
      this.jorro.scale.set(1, Math.max(0.02, (bico.y - topo) * Math.min(1, k * 7)), 1);
      this.leite = macio(Math.max(0, k - 0.1) / 0.85);
    });
    this.jorro.visible = false;
    m.som.sino(880);
    await this.leva(0.45, (k) => { const q = macio(k); caixa.position.lerpVectors(alto, de.clone().add(v3(-0.03, 0, -0.12)), q); caixa.rotation.z = -1.95 * (1 - q); });
    this.animando = false;
    this.passa('tampa');
  }
  private async poeTampa(): Promise<void> {
    this.animando = true;
    const { tampa: t, m } = this, de = t.position.clone(), fim = this.repouso.add(v3(0, VIDRO - 0.03, 0));
    m.som.faz('pega');
    await this.leva(0.5, (k) => { t.position.lerpVectors(de, fim.clone().add(v3(0, 0.09, 0)), macio(k)); t.position.y += Math.sin(k * Math.PI) * 0.2; });
    await this.leva(0.55, (k) => { t.position.y = fim.y + 0.09 * (1 - macio(k)); t.rotation.y = -macio(k) * 7; });
    m.som.faz('afivela', 0.7);
    this.vidro.attach(t);
    this.animando = false;
    this.passa('balanca');
  }
  private chacoalha(q: number): void {
    this.sacudiu = Math.min(1, this.sacudiu + q / SACODE);
    this.barra(this.sacudiu);
    if (this.sacudiu < 1) return;
    this.dedo = null;
    this.sozinha = 0;
    this.m.som.brilho();
    this.m.brilhos(8);
    this.passa('segura');
  }
  private async termina(): Promise<void> {
    const { m, vidro: v } = this;
    this.etapa = 'acabou';
    this.dedo = null;
    this.animando = true;
    this.ui.className = '';
    this.mao('');
    const p = v.position.clone(), q = v.quaternion.clone(), r = new THREE.Quaternion();
    await this.leva(0.5, (k) => { v.position.lerpVectors(p, this.repouso, macio(k)); v.quaternion.slerpQuaternions(q, r, macio(k)); });
    // a bolhinha de leite
    const b = this.bolhona;
    b.visible = true;
    await this.leva(0.95, (k) => { const x = macio(k), n = this.boca(); b.scale.setScalar(0.02 + 0.1 * x + Math.sin(k * 24) * 0.003); b.position.copy(n).add(v3(0.05, 0.02 + 0.03 * x, 0.06 + 0.09 * x)); });
    b.visible = false;
    m.som.bolha();
    for (let i = 0; i < 6; i++) m.solta('agua', b.position.clone(), 0.014, v3((Math.random() - 0.5) * 1.3, Math.random() * 1.1, 0.4), 0.45, 4);
    await this.leva(0.45, () => {});
    m.som.arroto();
    m.capi.balanca(1.1);
    m.capi.abrirBoca(0.8);
    await this.leva(0.42, () => {});
    m.capi.abrirBoca(0);
    await this.leva(0.5, () => {});
    m.mamou();
    await this.leva(1.5, () => {});
    this.fecha();
  }

  passo(dt: number): void {
    if (!this.ativa) return;
    this.t += dt;
    for (const l of this.levas.slice()) { l.t += dt; const k = Math.min(1, l.t / l.seg); l.f(k); if (k === 1) { this.levas.splice(this.levas.indexOf(l), 1); l.fim(); } }
    if (!this.ativa) return;
    const { m, vidro: v } = this, k = (q: number) => 1 - Math.exp(-dt * q);
    const l = v.userData.leite as THREE.Mesh;
    l.visible = this.leite > 0.01;
    l.scale.y = Math.max(0.001, CHEIO * this.leite);
    if (!this.animando && (this.etapa === 'balanca' || this.etapa === 'segura')) this.segue(dt, k);
    this.naBoca += ((this.mamando > 0 ? 1 : 0) - this.naBoca) * k(7);
    if ((this.quieta += dt) > 6 && !this.dedo && !this.animando) { this.quieta = -4; this.aponta(); void m.fala(this.etapa === 'balanca' && this.sente ? 'leite_sacode' : DIZ[this.etapa as 'leite']?.[0] ?? 'mm_segura'); }
  }
  private segue(dt: number, k: (q: number) => number): void {
    const { m, vidro: v } = this;
    if (this.sozinha > 0) this.sozinha -= dt;
    if (this.sacode > 0) this.sacode -= dt;
    const boca = this.boca(), casa = this.repouso.add(v3(0, 0.12, 0));
    if (this.etapa === 'balanca') {
      const antes = v.position.x;
      const so = this.sozinha > 0 ? Math.sin(this.sozinha * 28) * 0.16 : this.sacode > 0 ? Math.sin(this.t * 27) * 0.17 : 0;
      if (so) this.chacoalha(dt * 1.9);
      if (this.etapa !== 'balanca') return;
      const alvo = this.dedo ? v3(THREE.MathUtils.clamp(this.dedo.x, -0.4, 0.4) + so, THREE.MathUtils.clamp(this.dedo.y - 0.2, this.repouso.y + 0.08, this.repouso.y + 0.42), casa.z) : casa.add(v3(so, 0, 0));
      v.position.lerp(alvo, k(16));
      const vel = (v.position.x - antes) / Math.max(dt, 0.001);
      v.rotation.z += (THREE.MathUtils.clamp(-vel * 0.16, -0.55, 0.55) - v.rotation.z) * k(10);
      (v.userData.leite as THREE.Object3D).rotation.z = v.rotation.z * -0.12;
      this.borbulha(dt, Math.abs(vel) > 0.4 ? 1.6 : 0);
      return;
    }
    // na boquinha: o dedo perto do rosto já encaixa
    const mira = this.dedo ? this.m.cam.position.clone().sub(boca).normalize().multiplyScalar((this.mesa.z - boca.z) / Math.max(0.2, this.m.cam.position.clone().sub(boca).normalize().z)).add(boca) : null;
    const encaixa = this.sozinha > 0 || (!!mira && !!this.dedo && Math.hypot(this.dedo.x - mira.x, this.dedo.y - mira.y) < 0.5);
    const q = new THREE.Quaternion(), p = v3();
    if (encaixa) {
      // vai levantando conforme esvazia
      const u = v3(-0.42, 0.4 - 0.42 * (1 - this.leite), -0.82).normalize();
      q.setFromUnitVectors(v3(0, 1, 0), u);
      p.copy(boca).add(v3(0, 0, 0.02)).addScaledVector(u, -PONTA + 0.035);
    } else if (this.dedo) { p.set(THREE.MathUtils.clamp(this.dedo.x, -0.45, 0.45), this.dedo.y - 0.3, this.mesa.z - 0.1); q.setFromEuler(new THREE.Euler(-0.3, 0, 0)); } else p.copy(casa).add(v3(0, Math.sin(this.t * 2.6) * 0.015, 0));
    v.position.lerp(p, k(encaixa ? 9 : 14));
    v.quaternion.slerp(q, k(9));
    m.capi.abrirBoca(encaixa ? 0.3 : this.dedo ? 0.55 : 0);
    const chegou = encaixa && v.position.distanceTo(p) < 0.05;
    if (!chegou) { this.mamando = 0; m.capi.bochecha *= 1 - k(10); return; }
    // mamando
    const antes = Math.floor(this.mamando / MAMADA);
    this.mamando += dt;
    this.quieta = 0;
    const fase = (this.mamando % MAMADA) / MAMADA;
    m.capi.bochecha = Math.sin(fase * Math.PI) ** 1.5 - 0.35 * Math.sin(fase * Math.PI * 2);
    this.leite = Math.max(0, this.leite - (dt / (MAMADAS * MAMADA)) * (0.6 + 0.8 * Math.sin(fase * Math.PI)));
    this.barra(1 - this.leite);
    this.borbulha(dt, 1);
    if (Math.floor(this.mamando / MAMADA) !== antes) m.som.fx('engole', 0.5, 1.18 + Math.random() * 0.2);
    if (this.leite <= 0.015) { this.leite = 0; this.mamando = 0; m.capi.bochecha = 0; m.capi.abrirBoca(0); void this.termina(); }
  }
  /** Bolhinhas subindo no leite. */
  private borbulha(dt: number, forca: number): void {
    this.bolhas.forEach((b, i) => {
      if (!b.visible) { if (!forca || this.leite < 0.2 || Math.random() > dt * 2.5 * forca) return; b.visible = true; b.position.set((Math.random() - 0.5) * 0.12, 0.06, 0.09); b.scale.setScalar(0.7 + (i % 3) * 0.35); }
      b.position.y += dt * 0.34;
      if (b.position.y > 0.03 + CHEIO * this.leite) b.visible = false;
    });
  }
}
