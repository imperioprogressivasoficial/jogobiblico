/** Cuidar da pele no sol: espalhar o protetor com o dedo e depois tomar água de coco. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { TINTA as T } from '../parque/pecas';
import { Mola, Passageiro } from '../parque/pose';
import { Jogo, type Mesa, type Regras, type Vista } from './jogo';
import { coco, faz, protetor } from './pecas';

/** Onde vai cada pinguinho, no corpo parado [x, y, só dos braços]: nariz, bochechas, braços e barriga. */
export const PINGOS: [number, number, boolean][] = [[0, 1.4, false], [-0.4, 1.24, false], [0.4, 1.24, false], [-0.66, 0.78, true], [0.66, 0.78, true], [0, 0.66, false]];
const GOLES = 4, ALTO = 0.45;
interface Pingo { m: THREE.Mesh; q: number; onde: THREE.Vector3 }
const Z = new THREE.Vector3(0, 0, 1);
const creme = new THREE.MeshStandardMaterial({ color: 0xfdf9f0, roughness: 0.45, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

const forma = (() => { const g = new THREE.SphereGeometry(0.1, 18, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), k = 1 + 0.16 * Math.sin(a * 3 + 0.6) + 0.1 * Math.sin(a * 5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, Math.max(-0.01, p.getZ(i)) * 0.55); } g.computeVertexNormals(); return g; })();
/** Prende cada pinguinho de creme no osso certo, em cima do pelo. */
export function pinga(capi: Capivara, onde: [number, number, boolean][]): THREE.Mesh[] {
  const g = capi.pele, [P, N, I, W] = ['position', 'normal', 'skinIndex', 'skinWeight'].map((k) => g.getAttribute(k));
  const melhor = onde.map(() => ({ i: 0, d: 9, osso: 0 }));
  for (let i = 0; i < P.count; i++) {
    if (N.getZ(i) < 0.35 || P.getZ(i) < 0) continue;
    let k = 0;
    for (let q = 1; q < 4; q++) if (W.getComponent(i, q) > W.getComponent(i, k)) k = q;
    const osso = I.getComponent(i, k), braco = osso === 4 || osso === 5 || osso > 8;
    onde.forEach(([x, y, b], j) => { if (b !== braco) return; const d = Math.hypot(P.getX(i) - x, P.getY(i) - y); if (d < melhor[j].d) melhor[j] = { i, d, osso }; });
  }
  return melhor.map(({ i, osso }) => {
    const m = new THREE.Mesh(forma, creme.clone()), piv = capi.pivo(osso);
    const n = new THREE.Vector3().fromBufferAttribute(N, i);
    m.position.fromBufferAttribute(P, i).addScaledVector(n, 0.05).sub(new THREE.Vector3(piv[0], piv[1], piv[2]));
    m.quaternion.setFromUnitVectors(Z, n);
    m.receiveShadow = true;
    m.renderOrder = 2;
    capi.osso(osso).add(m);
    return m;
  });
}

export class Protetor extends Jogo {
  readonly id = 'protetor' as const;
  toque = 'Passa!';
  readonly total = PINGOS.length + GOLES;
  private pingos: Pingo[] = [];
  private frasco = faz((o) => protetor(o, 0, 0, 0, 1.5));
  private coco = faz((o) => coco(o));
  private cresce = 1;
  private canudo = faz((o) => { for (let i = 0; i < 6; i++) o.cor(i % 2 ? T.creme : T.coral, 0.5).tubo(0.02, 0.02, 1 / 6 + 0.004, 0, i / 6, 0, 0, 0, 0, 10); });
  private quem: Passageiro | null = null;
  private fase: 'creme' | 'troca' | 'coco' | 'fim' = 'creme';
  private goles = 0;
  private gole = 0;
  private segura = 0;
  private espera = 0;
  private ultimo = { x: 0, y: 0 };
  private bebe = new Mola(0, 9, 0.7);

  constructor(m: Mesa, r: Regras) { super(m, r); this.grupo.add(this.frasco, this.coco, this.canudo); }

  comeca(): void {
    const { capi } = this.m, s = capi.tamanho;
    this.limpa();
    this.vez++;
    Object.assign(this, { fase: 'creme', goles: 0, gole: 0, segura: 0, espera: 0, toque: 'Passa!', foto: '' });
    capi.raiz.position.set(0, 0, 0.7);
    capi.raiz.rotation.set(0, 0, 0);
    const lado = (0.98 + 0.17 * Math.max(0, capi.peso)) * s;
    const z = 0.95 + 0.4 * Math.max(0, capi.peso); // na frente da mão dela
    this.frasco.position.set(-lado, 0, z); this.frasco.rotation.y = 0.25; this.frasco.scale.setScalar(s);
    this.coco.position.set(lado, 0, z); this.coco.rotation.set(0, 0, 0); this.coco.scale.setScalar(s);
    this.frasco.visible = true;
    this.canudo.visible = false;
    this.poe();
  }
  private poe(): void {
    this.pingos = pinga(this.m.capi, PINGOS).map((m) => ({ m, q: 0, onde: new THREE.Vector3() }));
    // vai aparecendo um de cada vez: ploc, ploc, ploc
    this.pingos.forEach((p, i) => { p.m.scale.setScalar(0.001); void this.anima(0.3 + i * 0.13).then((ok) => { if (!ok) return; this.m.som.fx('mole2', 0.35, 1.2 + i * 0.07); void this.anima(0.25, (k) => { p.m.scale.setScalar(k + Math.sin(k * Math.PI) * 0.35); }).then((v) => { if (v) p.q = 1; }); }); });
  }
  private limpa(): void { for (const p of this.pingos) { p.m.removeFromParent(); (p.m.material as THREE.Material).dispose(); } this.pingos = []; }

  toca(q?: { x: number; y: number }): void {
    this.espera = 0;
    if (this.fase === 'coco') { this.goleia(); return; }
    if (this.fase !== 'creme') return;
    if (q) { this.ultimo = q; const p = this.perto(q, 74); if (p) this.passa(p, 0.36); return; }
    const p = this.pingos.find((x) => x.q > 0);
    if (p) this.passa(p, 0.51);
  }
  arrasta(q: { x: number; y: number }): void {
    if (this.fase !== 'creme') return;
    const d = Math.hypot(q.x - this.ultimo.x, q.y - this.ultimo.y);
    this.ultimo = q;
    const p = this.perto(q, 58);
    if (p && d > 0) { this.espera = 0; this.passa(p, Math.min(0.2, d / 190)); }
  }
  private perto(q: { x: number; y: number }, raio: number): Pingo | undefined {
    return this.pingos.filter((p) => p.q > 0).map((p) => { const t = this.naTela(p.m.getWorldPosition(p.onde)); return { p, d: Math.hypot(t.x - q.x, t.y - q.y) }; }).filter((x) => x.d < raio).sort((a, b) => a.d - b.d)[0]?.p;
  }
  /** Espalha um pouco: o pinguinho abre, fica fininho e some na pele. */
  private passa(p: Pingo, quanto: number): void {
    const { som, capi } = this.m;
    p.q = Math.max(0, p.q - quanto);
    if (Math.random() < 0.5) som.fx('esponja', 0.22, 1.15);
    capi.acariciar();
    const k = 1 - p.q;
    p.m.scale.set(1 + k * 0.95, 1 + k * 0.7, 1 - k * 0.55);
    (p.m.material as THREE.Material).opacity = 1 - k * 0.72;
    if (p.q > 0) return;
    const onde = p.m.getWorldPosition(new THREE.Vector3());
    void this.anima(0.25, (z) => { (p.m.material as THREE.Material).opacity = 0.28 * (1 - z); });
    for (let i = 0; i < 3; i++) this.m.solta('brilho', onde.clone().add(new THREE.Vector3((i - 1) * 0.1, 0, 0.1)), 0.05, new THREE.Vector3((i - 1) * 0.5, 0.7, 0.2), 0.8);
    som.faz('certo');
    this.r.conta();
    if (this.pingos.every((x) => x.q <= 0)) void this.troca();
  }
  /** Pele protegida: guarda o frasco e pega o coco. */
  private async troca(): Promise<void> {
    const { capi, som } = this.m;
    this.fase = 'troca';
    capi.agir('gira');
    void this.m.fala('praia_protegida');
    if (!(await this.anima(1.9))) return;
    this.limpa();
    this.quem = new Passageiro(capi);
    const de = this.coco.position.clone();
    som.fx('vupt', 0.35, 1.2);
    if (!(await this.anima(0.6, (k) => {
      const q = k * k * (3 - 2 * k);
      this.coco.position.lerpVectors(de, this.colo(), q); this.coco.position.y += Math.sin(k * Math.PI) * 0.14; this.coco.position.z += Math.sin(k * Math.PI) * 0.35 * capi.tamanho; // por fora do focinho
      this.segura = THREE.MathUtils.smoothstep(k, 0.35, 1);
    }))) return;
    this.segura = 1;
    this.canudo.visible = true; this.canudo.scale.setScalar(0.001); this.cresce = 0;
    som.fx('pop2', 0.6, 1.1);
    this.fase = 'coco';
    this.espera = 1;
    this.toque = 'Bebe!';
    this.foto = 'q_p_coco';
    this.r.botoes();
    void this.m.fala('praia_coco');
  }
  /** Onde o coco fica: no colo dela, embaixo do queixo. */
  private colo(): THREE.Vector3 { const { capi } = this.m, s = capi.tamanho; return capi.raiz.position.clone().add(new THREE.Vector3(0, (0.4 + this.bebe.x * 0.05) * s, (0.86 + 0.14 * Math.max(0, capi.peso)) * s + (1 - s) * 0.12)); }
  private goleia(): void {
    if (this.gole > 0 || this.goles >= GOLES) return;
    this.gole = 1;
    const n = ++this.goles, { som } = this.m;
    void this.anima(0.3).then((ok) => { if (ok) som.fx('suco', 0.3, 1.1); });
    void this.anima(0.62).then(async (ok) => {
      if (!ok) return;
      som.engole();
      this.m.sede(10);
      this.r.conta();
      if (n < GOLES) return;
      this.fase = 'fim';
      if (await this.anima(0.8)) this.r.acaba();
    });
  }
  vista(): Vista { const s = this.m.capi.tamanho; return { alvo: new THREE.Vector3(0, 1.0 * s, 0.8), vira: 0, inclina: 0.1, largo: 2.45 * s, alto: 2.16 * s }; }
  hora(): number { return this.fase === 'troca' || this.fase === 'fim' || this.gole > 0 || this.espera < 1.8 ? 0 : 0.5 - 0.5 * Math.cos((this.espera - 1.8) * 4); }
  passo(dt: number, t: number): void {
    this.espera += dt;
    if (this.gole > 0) this.gole = Math.max(0, this.gole - dt / 0.85);
    const { quem: q, coco: c } = this, { capi } = this.m, s = capi.tamanho;
    // quem ficou para trás chama com um balancinho
    if (this.fase === 'creme' && this.espera > 3) for (const p of this.pingos) if (p.q === 1) p.m.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(t * 5)));
    if (!q) return;
    const bebendo = this.gole > 0 ? Math.sin(Math.min(1, (1 - this.gole) * 1.3) * Math.PI) : 0;
    this.bebe.passo(bebendo, dt);
    if (this.fase !== 'troca') c.position.copy(this.colo());
    c.rotation.set(0.1 + this.bebe.x * 0.06, 0, Math.sin(t * 1.4) * 0.02);
    c.updateMatrixWorld(true);
    // as duas mãozinhas abraçam o coco
    for (const i of [0, 1] as const) { q.pega[i].set((i ? -1 : 1) * 0.235, 0.24, 0.05); c.localToWorld(q.pega[i]); q.segura[i] = this.segura; }
    q.cabeca.passo(0.05 + this.bebe.x * 0.1, dt);
    q.riso.passo(this.fase === 'fim' ? 0.6 : 0, dt);
    capi.abrirBoca(this.fase === 'coco' ? 0.12 + this.bebe.x * 0.12 : 0);
    q.aplica(dt);
    if (!this.canudo.visible) return;
    // o canudo vai do furo do coco até a boquinha
    const a = c.localToWorld(new THREE.Vector3(0.02, ALTO - 0.05, 0.02)), b = capi.pontoBoca(new THREE.Vector3()).add(new THREE.Vector3(0, -0.005, 0.035 * s)), d = b.clone().sub(a);
    this.canudo.position.copy(a);
    this.cresce = Math.min(1, this.cresce + dt / 0.22);
    const g = 0.02 + 0.98 * THREE.MathUtils.smoothstep(this.cresce, 0, 1);
    this.canudo.scale.set(s * g, d.length() * g, s * g);
    this.canudo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  }
  larga(): void {
    super.larga();
    this.limpa();
    this.quem?.livra();
    this.quem = null;
    this.m.capi.abrirBoca(0);
  }
}
