import * as THREE from 'three';
import { CaixaRedonda as RoundedBoxGeometry } from './leve/caixa';
import { CAMA, sombreia } from './cenarios';
import { chao } from './ocupa';
import { embalo, suave, type Mexe, type Palco } from './mexe';
import { nasce, some } from './surge';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mat = (color: number, roughness = 0.6, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

/** Quanto ela inclina para deitar: a cabeça fica um pouco erguida no travesseiro. */
const DEITA = 1.27;

/** As rotinas com câmera de perto: deitar na cama e escovar os dentes. */
export class Rotina {
  /** Está escovando: arrastar o dedo passa a escova. */
  escovando = false;
  private limpeza = 0;
  private espera = 0;
  private escova = escova();
  private espumas: THREE.Mesh[] = [];
  private coberta = coberta();
  private deitada = false;
  /** Sentada na cama, sem a coberta (acordou no meio da noite). */
  private sentada = false;
  private acabou: (() => void) | null = null;

  constructor(private m: Mexe, private p: Palco, quarto: THREE.Group) {
    this.coberta.visible = false;
    quarto.add(this.coberta);
  }

  /** Trocou de cômodo no meio: tudo volta ao normal na hora. */
  larga(): void {
    this.escovando = this.erguendo = false;
    this.acabou = this.depois = null;
    this.deitada = this.sentada = false;
    this.escova.removeFromParent();
    this.espumas.forEach((e) => e.removeFromParent());
    this.espumas = [];
    this.coberta.visible = false;
    document.body.classList.remove('escovando');
    this.p.capi.raiz.rotation.order = 'XYZ';
    this.p.capi.joelhos = false;
    this.p.capi.orar(0);
    document.body.classList.remove('orando');
    this.p.capi.abrirBoca(0);
  }

  /* ---------- orar ---------- */
  /** Vai até o pé da cama e se ajoelha, com as patinhas apoiadas no colchão. */
  async ajoelha(): Promise<void> {
    if (this.m.ocupado) return;
    this.m.ocupado = true;
    const { capi, som } = this.p;
    const [r, s] = [capi.raiz, capi.tamanho];
    const [de, la] = [r.position.clone(), V(0.7 - 0.76 * s - (1 - s) * 0.3, 0, 0.25)]; // um palmo longe da cama: o focinho não entra no cobertor
    this.p.olha(V(2.0 + 0.5 * s, 1.1 + 0.75 * s, 3.4 + 2.9 * s), V(0.5, 0.25 + 0.62 * s, 0.1), 1.2);
    await this.m.faz(0.8, (k, t) => { r.position.lerpVectors(de, la, suave(k)); r.rotation.y = 1.2 * suave(k * 1.6); this.m.andando = Math.min(1, t * 6, (1 - k) * 6); });
    this.m.andando = 0;
    capi.joelhos = true;
    capi.orar(20);
    await this.m.faz(0.6, (k) => { r.position.y = -0.17 * s * embalo(k); });
    som.fx('mole1', 0.22, 0.8);
  }
  /** O que a criança pediu enquanto ela ainda se levantava. */
  depois: (() => void) | null = null;
  erguendo = false;
  /** Amém: levanta e volta para o meio do quarto. */
  async ergue(): Promise<void> {
    const { capi } = this.p;
    if (!capi.joelhos) return;
    this.erguendo = true;
    const r = capi.raiz;
    capi.orar(0);
    capi.joelhos = false;
    const de = r.position.clone();
    await this.m.faz(0.45, (k) => { r.position.y = de.y * (1 - suave(k)); });
    this.p.enquadra(1.0);
    await this.m.faz(0.75, (k, t) => { const q = suave(k); r.position.set(de.x * (1 - q), 0, de.z * (1 - q)); r.rotation.y = 1.2 * (1 - q); this.m.andando = Math.min(1, t * 6, (1 - k) * 6); });
    r.position.set(0, 0, 0);
    r.rotation.set(0, 0, 0);
    this.m.andando = 0;
    this.m.ocupado = false;
    this.erguendo = false;
    const d = this.depois;
    this.depois = null;
    d?.();
  }

  /* ---------- dormir ---------- */
  /** Vai andando até a cama, sobe com um pulinho, deita, e a coberta sobe até o peito. */
  async deita(aoDormir: () => void): Promise<void> {
    if (this.m.ocupado) return;
    this.m.ocupado = true;
    this.deitada = true;
    const { capi, som } = this.p;
    const r = capi.raiz;
    r.rotation.order = 'YXZ';
    this.p.olha(V(0.3, 5.0, 4.7), V(CAMA - 0.19, 0.95, -1.25), 1.4);
    capi.agir('boceja');
    await this.m.faz(0.9);
    // caminha até a beirada
    const [de, beira] = [r.position.clone(), V(CAMA - 0.95 - (chao.raio(capi) || 0.56), 0, 0.75)];
    await this.m.faz(0.95, (k, t) => { r.position.lerpVectors(de, beira, suave(k)); r.rotation.y = 1.15 * suave(k * 3); this.m.andando = Math.min(1, t * 6, (1 - k) * 6); });
    this.m.andando = 0;
    // sobe na cama
    const cama = V(CAMA + 0.01, 0.88, 0.0);
    som.pulo();
    // primeiro sobe, depois passa por cima da beirada
    await this.m.faz(0.85, (k) => { const q = suave((k - 0.18) / 0.82); r.position.lerpVectors(beira, cama, q); r.position.y = cama.y * suave(k * 1.9) + Math.sin(k * Math.PI) * 0.36; r.rotation.y = 1.15 * (1 - q); capi.assento.y = q > 0.6 ? 0.01 : 0; });
    som.fx('mole1', 0.35, 0.7);
    await this.m.faz(0.3, (k) => { r.position.y = cama.y - Math.sin(k * Math.PI) * 0.07; });
    await this.estica();
    this.m.ocupado = false;
    aoDormir();
  }
  /** Estava sentada na cama e volta a dormir. */
  async recosta(aoDormir: () => void): Promise<void> {
    if (!this.sentada) return;
    this.sentada = false;
    this.m.ocupado = true;
    this.p.olha(V(0.3, 5.0, 4.7), V(CAMA - 0.19, 0.95, -1.25), 1.4);
    await this.estica();
    this.m.ocupado = false;
    aoDormir();
  }
  private async estica(): Promise<void> {
    const { capi, som } = this.p, r = capi.raiz, s = capi.tamanho, cama = V(CAMA + 0.01, 0.88, r.position.z);
    // deita de costas, com a cabeça no travesseiro
    const [y1, z1] = [0.88 + 0.36 * s, -0.55 - (1 - s) * 0.95];
    await this.m.faz(1.0, (k) => { const q = suave(k); r.rotation.x = -DEITA * embalo(k); r.position.y = THREE.MathUtils.lerp(cama.y, y1, q); r.position.z = THREE.MathUtils.lerp(cama.z, z1, q); });
    capi.assento.y = 0;
    this.coberta.visible = true;
    this.cobre(0);
    som.fx('folha1', 0.3, 0.6);
    await this.m.faz(0.95, (k) => this.cobre(suave(k)));
  }
  private get altura(): number { return 0.4 + 0.86 * this.p.capi.tamanho; }
  private cobre(q: number): void {
    const s = this.p.capi.tamanho;
    const meia = 0.1 + 0.65 * s; // dos pés até o peito
    const pe = this.p.capi.raiz.position.z + 0.2 + 0.33 * s; // e as patinhas ficam por baixo do pano
    this.coberta.scale.set(0.84, Math.max(0.001, this.altura * (0.4 + 0.6 * q) * suave(q * 6)), 0.05 + meia * q); // começa rente ao colchão
    this.coberta.position.set(CAMA, 0.8, pe - this.coberta.scale.z);
  }
  /** Coberta respirando com ela. */
  respira(t: number): void {
    if (this.deitada && this.coberta.visible && !this.m.ocupado) this.coberta.scale.y = this.altura * (1 + Math.sin(t * 2.1) * 0.025);
  }
  get naCama(): boolean { return this.deitada; }
  /** Tira a coberta e senta na cama. Fica ocupada até alguém levantar ou recostar. */
  async senta(): Promise<void> {
    if (!this.deitada || this.sentada) return;
    this.m.ocupado = true;
    const { capi } = this.p, r = capi.raiz;
    await this.m.faz(0.6, (k) => this.cobre(1 - suave(k)));
    this.coberta.visible = false;
    const de = r.position.clone();
    capi.assento.y = 0.01;
    await this.m.faz(0.75, (k) => { const q = suave(k); r.rotation.x = -DEITA * (1 - embalo(k)); r.position.set(CAMA + 0.01, THREE.MathUtils.lerp(de.y, 0.88, q), THREE.MathUtils.lerp(de.z, 0.1, q)); });
    this.sentada = true;
  }
  /** Acorda, espreguiça sentada na cama e pula para o chão. */
  async levanta(): Promise<void> {
    if (!this.deitada || this.m.ocupado) return;
    this.m.ocupado = true;
    const { capi, som } = this.p;
    const r = capi.raiz;
    if (!this.sentada) {
      await this.senta();
      capi.agir('espreguica');
      await this.m.faz(1.5);
    }
    this.sentada = false;
    capi.assento.y = 0;
    this.p.enquadra(1.1);
    som.pulo();
    await this.m.faz(0.9, (k) => { const q = suave(k * 1.12); r.position.set((CAMA + 0.01) * (1 - q), 0.88 * (1 - suave((k - 0.55) / 0.45)) + Math.sin(k * Math.PI) * 0.46, 0.1 * (1 - q)); r.rotation.set(0, -0.8 * Math.sin(k * Math.PI), 0); });
    r.position.set(0, 0, 0);
    r.rotation.set(0, 0, 0);
    r.rotation.order = 'XYZ';
    capi.freia();
    this.deitada = false;
    this.m.ocupado = false;
  }

  /* ---------- escovar os dentes ---------- */
  async escovar(piso: number): Promise<void> {
    if (this.m.ocupado) return;
    this.m.ocupado = true;
    const { capi, som } = this.p;
    const r = capi.raiz;
    const s = capi.tamanho;
    const pia = V(1.9, 0.03, -0.92); // do lado de fora da tina
    const de = V(0, piso, 0);
    const alto = pia.y + 1.32 * s + (1 - s) * 0.25;
    // sai da tina e vai para a pia, e a câmera vai junto
    this.p.olha(V(1.7, alto + 0.42, 4.0), V(1.94, alto - 0.2, -0.95), 1.25);
    som.mergulho();
    for (let i = 0; i < 14; i++) this.p.solta('agua', V((Math.random() - 0.5) * 1.2, 1, 0.3), 0.03, V((Math.random() - 0.5) * 1.6, 1.4 + Math.random(), 0.3), 0.8, 4);
    await this.m.faz(1.25, (k) => { const q = this.porCima(de, pia, k); r.rotation.y = 0.9 * Math.sin(k * Math.PI) - 0.2 * q; });
    capi.freia(0.6);
    void this.p.fala('escovar');
    this.limpeza = 0;
    this.espera = 0;
    this.escova.visible = true;
    capi.raiz.parent!.add(nasce(this.escova));
    this.escova.position.copy(this.boca()).add(V(0.42, -0.3, 0.3));
    document.body.classList.add('escovando');
    this.conta();
    this.escovando = true;
    await new Promise<void>((ok) => { this.acabou = ok; });
    // enxágua, mostra os dentes brilhando e volta para a tina
    this.escovando = false;
    document.body.classList.remove('escovando');
    some(this.escova);
    som.agua();
    const b = this.boca();
    for (let i = 0; i < 16; i++) this.p.solta('agua', b.clone().add(V((Math.random() - 0.5) * 0.3, 0, 0.1)), 0.022, V((Math.random() - 0.5) * 0.9, 0.5 + Math.random() * 0.6, 0.6), 0.7, 4);
    await this.m.faz(0.7, (k) => this.espumas.forEach((e) => e.scale.setScalar((e.userData.r as number) * (1 - k))));
    this.espumas.forEach((e) => e.removeFromParent());
    this.espumas = [];
    capi.abrirBoca(0.75);
    som.brilho();
    som.sino(1760);
    for (let i = 0; i < 9; i++) this.p.solta('brilho', this.boca().add(V((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.15, 0.16)), 0.035 + Math.random() * 0.03, V((Math.random() - 0.5) * 0.5, 0.3, 0.2), 1);
    this.p.premia('escovou');
    void this.p.fala('dentes');
    await this.m.faz(1.9);
    capi.abrirBoca(0);
    this.p.enquadra(1);
    await this.m.faz(1.25, (k) => { const q = this.porCima(pia, de, k); r.rotation.y = -0.9 * Math.sin(k * Math.PI) - 0.2 * (1 - q); });
    som.mergulho();
    r.position.copy(de);
    r.rotation.set(0, 0, 0);
    this.m.ocupado = false;
  }
  /** Pula por cima da borda da tina: sobe antes de sair do lugar e só desce do outro lado. Devolve quanto já andou. */
  private porCima(a: THREE.Vector3, b: THREE.Vector3, k: number): number {
    const p = this.p.capi.raiz.position, q = suave((k - 0.1) / 0.74);
    p.lerpVectors(a, b, q);
    p.y += Math.min(suave(k / 0.32), suave((1 - k) / 0.4)) * (1.04 - Math.min(a.y, b.y) * 0.5);
    return q;
  }
  private boca(): THREE.Vector3 { return this.p.capi.pontoBoca(V()); }
  private conta(): void {
    const b = document.querySelector<HTMLElement>('#dentes i');
    if (b) b.style.width = `${Math.min(100, this.limpeza)}%`;
  }
  /** O dedo arrasta a escova; o vaivém em cima da boca faz espuma e limpa. */
  esfrega(raio: THREE.Ray, dt: number, apertado: boolean): void {
    if (!this.escovando) return;
    const { capi, som } = this.p;
    const b = this.boca();
    capi.abrirBoca(0.42);
    const alvo = V();
    if (apertado) raio.intersectPlane(new THREE.Plane(V(0, 0, 1), -(b.z + 0.13)), alvo);
    else alvo.copy(b).add(V(0.42, -0.3, 0.3));
    const antes = this.escova.position.clone();
    this.escova.position.lerp(alvo, 1 - Math.exp(-dt * 20));
    const andou = this.escova.position.distanceTo(antes);
    const perto = Math.hypot(this.escova.position.x - b.x, (this.escova.position.y - b.y) * 1.3) < 0.36 * capi.tamanho + 0.06;
    this.escova.rotation.z = -0.25 + THREE.MathUtils.clamp((this.escova.position.x - antes.x) * 3, -0.2, 0.2);
    this.espera -= dt;
    if (!apertado || !perto || andou < 0.004) return;
    this.limpeza += Math.min(andou, 0.09) * 21;
    if (this.espera <= 0) { this.espera = 0.17; som.escova(); }
    this.conta();
    if (this.espumas.length < 26 && Math.random() < 0.35) {
      const e = new THREE.Mesh(BOLA, ESPUMA);
      const cab = capi.topo.parent!;
      e.position.copy(cab.worldToLocal(b.clone().add(V((Math.random() - 0.5) * 0.36, (Math.random() - 0.6) * 0.17, 0.05 + Math.random() * 0.05))));
      e.userData.r = 0.026 + Math.random() * 0.032;
      e.scale.setScalar(e.userData.r as number);
      cab.add(nasce(e, 0.14));
      this.espumas.push(e);
      if (Math.random() < 0.35) { this.p.solta('bolha', b.clone().add(V((Math.random() - 0.5) * 0.3, 0.05, 0.2)), 0.045, V((Math.random() - 0.5) * 0.3, 0.4, 0.1), 1.5, -0.08); som.bolha(); }
    }
    if (this.limpeza >= 100) this.pronto();
  }
  /** Terminou, ou a criança tocou em pronto. */
  pronto(): void { const f = this.acabou; this.acabou = null; f?.(); }
}

const BOLA = new THREE.SphereGeometry(1, 16, 12);
const ESPUMA = mat(0xffffff, 0.35, { emissive: 0x9fb8c8, emissiveIntensity: 0.18 });
export function escova(): THREE.Group {
  const g = new THREE.Group();
  const cx = (l: number, a: number, p: number, m: THREE.Material, r: number, x: number, y: number, z = 0) => { const o = new THREE.Mesh(new RoundedBoxGeometry(l, a, p, 4, r), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const [azul, branco] = [mat(0x36a9e1, 0.35), mat(0xffffff, 0.5)];
  cx(0.62, 0.052, 0.05, azul, 0.024, 0.5, -0.005);
  cx(0.2, 0.066, 0.058, branco, 0.028, 0.62, -0.005);
  cx(0.2, 0.04, 0.06, azul, 0.018, 0.1, 0);
  for (let i = 0; i < 5; i++) cx(0.032, 0.1, 0.055, i % 2 ? mat(0xff8fb4, 0.8) : branco, 0.01, 0.03 + i * 0.036, 0, -0.06).rotation.x = Math.PI / 2;
  const pasta = new THREE.Mesh(BOLA, mat(0x9fe8d8, 0.3)); pasta.scale.set(0.075, 0.022, 0.026); pasta.position.set(0.1, 0, -0.115); g.add(pasta);
  g.rotation.set(0, 0, -0.25);
  g.scale.setScalar(0.8);
  return g;
}
/** Coberta fofa: um montinho arredondado que cobre até o peito. */
function coberta(): THREE.Mesh {
  const g = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    // mais quadrada que uma bola, com dobrinhas na barra
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62;
    const barra = Math.max(0, 1 - y * 4);
    p.setXYZ(i, e(x) * (1 + 0.025 * Math.sin(z * 17) * barra), Math.max(0, y) ** 0.75, e(z) * (1 + 0.02 * Math.sin(x * 19) * barra));
  }
  g.computeVertexNormals();
  const m = sombreia(mat(0xe0607a, 0.95), 'tecido');
  // as patinhas ficam por baixo do pano: a coberta ganha de tudo o que estiver a menos de um palmo na frente dela
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 perto = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + 0.34, 1.0); gl_Position.z = perto.z / perto.w * gl_Position.w;'); };
  m.customProgramCacheKey = () => 'coberta';
  const o = new THREE.Mesh(g, m);
  o.name = m.name = 'coberta'; // a cor da colcha escolhida na casinha chega aqui
  o.castShadow = o.receiveShadow = true;
  return o;
}
