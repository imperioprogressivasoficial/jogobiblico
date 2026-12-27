/**
 * Lavar as mãos antes de comer. Ela vai até a pia da cozinha (pequena, sobe no banquinho; jovem e adulta, não precisa), a criança esfrega
 * com o dedo (ou só toca), a água leva a espuma, ela volta e a comida continua sozinha. A mão suja quando ela brinca lá fora ou mexe com os bichos.
 */
import * as THREE from 'three';
import type { Capivara, Pose } from './capivara';
import { Obra, solta3D } from './festas/obra';
import type { Mexe } from './mexe';
import type { Som } from './som';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const macio = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
/** Quanto o dedo anda até ficar limpo; e quantos segundos até ela terminar sozinha, se ninguém esfregar. */
const ESFREGA = 2.6, SOZINHA = 14;
/** Braço (sobe, frente, gira) e pata (sobe, dentro) que põem as duas patas debaixo da água: pequena, jovem e adulta. */
export const POSES = [[-0.34, 0.79, 1.42, 0.32, 0.74], [0.51, 0.1, 1.67, 0.33, 0.29], [0.48, 0.28, 1.81, 0.18, 0.34]];
export interface Pia {
  capi: Capivara; som: Som; cena: THREE.Object3D; cam: THREE.PerspectiveCamera; /** A cozinha. */ sala(): THREE.Object3D; /** Ainda é bebê: precisa do banquinho. */ pequena(): boolean; /** O sol passa para o lado da parede, para o rosto dela não ficar na sombra. */ sol(atras: boolean): void; mexe(): Mexe; fala(id: string): Promise<number>;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; enquadra(seg: number): void; largo(): number;
  solta(tipo: 'agua' | 'bolha' | 'brilho', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  /** Lavou: conta para a missão, o diário e as moedas. */ lavou(maos: boolean): void;
}
/** Onde fica a pia da cozinha (cenarios.ts): o meio dela, a altura do tampo e a beirada da frente. */
const PIA = { x: 0.62, y: 1.42, z: -1.21 };
/** Bico comprido, que traz a água até as patas. O fio de água fica em `userData.jorro`. */
export function torneirao(): THREE.Group {
  const o = new Obra();
  o.cor(0xc3ccd3, 0.22).tubo(0.07, 0.085, 0.07, 0, 0.03, 0, 0, 0, 0, 16).fio([[0, 0.04, 0], [0, 0.42, 0], [0, 0.6, 0.12], [0, 0.63, 0.34], [0, 0.54, 0.5], [0, 0.46, 0.53]], 0.042, 26).tubo(0.05, 0.05, 0.05, 0, 0.45, 0.53, 0, 0, 0, 14);
  o.cor(0xf2817a, 0.4).bola(0.058, 0.13, 0.12, 0, 1, 1, 1, 0, 0, 0, 14);
  o.cor(0x7cc7e8, 0.4).bola(0.058, -0.13, 0.12, 0, 1, 1, 1, 0, 0, 0, 14);
  o.cor(0xc3ccd3, 0.22).tubo(0.025, 0.025, 0.24, 0, 0.12, 0, 0, 0, Math.PI / 2, 10);
  o.cor(0xf6a9c0, 0.5).cubo(0.2, 0.07, 0.13, -0.44, 0.045, 0.06, 0, 0.4, 0, 0.03);
  const g = o.fecha(), jorro = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.62, 10), new THREE.MeshStandardMaterial({ color: 0xd5f2ff, roughness: 0.05, transparent: true, opacity: 0.75 }));
  jorro.position.set(0, 0.12, 0.53);
  jorro.visible = false;
  g.add(jorro);
  g.userData.jorro = jorro;
  return g;
}
/** Onde a fruta fica, a partir do encontro das patas: mais perto de quem olha, encostada na água. */
const NA_AGUA = V(-0.05, -0.17, -0.3);
/** Banquinho de madeira com um degrau, para quem ainda é pequena. `alto` é a altura do assento. */
export function banquinho(alto: number): THREE.Group {
  const o = new Obra(), m = alto / 2, l = 0.98;
  o.cor(0xd9a062, 0.75, 'madeira');
  for (const x of [-1, 1]) o.cubo(0.09, alto - 0.05, 0.62, x * (l / 2 - 0.1), 0, -0.02, 0, 0, 0, 0.03).cubo(0.09, m - 0.04, 0.36, x * (l / 2 - 0.1), 0, 0.44, 0, 0, 0, 0.03);
  o.cor(0xf2817a, 0.6).cubo(l, 0.09, 0.72, 0, alto - 0.09, -0.02, 0, 0, 0, 0.04);
  o.cor(0xffd166, 0.6).cubo(l, 0.08, 0.38, 0, m - 0.08, 0.46, 0, 0, 0, 0.035);
  const g = o.fecha();
  g.traverse((x) => { if (x instanceof THREE.Mesh) x.castShadow = x.receiveShadow = true; });
  return g;
}
const BOLA = new THREE.SphereGeometry(1, 12, 9);
const ESPUMA = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, emissive: 0x9fb8c8, emissiveIntensity: 0.18 });

export class Maos {
  /** Chegou agora ou brincou: lava antes da próxima comida. */
  sujas = true;
  ativa = false;
  private g: THREE.Group | null = null;
  private banco: THREE.Group | null = null;
  /** A cuba cheia: assim a barriga dela não aparece lá dentro. */
  private agua: THREE.Mesh | null = null;
  private fruta: THREE.Object3D | null = null;
  private sumidos: THREE.Object3D[] = [];
  private vez = 0;
  private corte: number | null = null;
  private near = 0.1;
  private limpeza = 0;
  private junta = 0;
  private antes: THREE.Vector3 | null = null;
  private quieta = 0;
  private espera = 0;
  private t = 0;
  private espumas: THREE.Mesh[] = [];
  private ui = document.createElement('div');
  private acabou: (() => void) | null = null;
  constructor(private readonly m: Pia) {
    this.ui.id = 'maos';
    this.ui.innerHTML = '<b>Esfregue as mãos</b><span><i></i></span>';
    document.querySelector('#ui')!.append(this.ui);
    this.near = m.cam.near;
  }
  private get s(): number { return this.m.capi.tamanho; }
  /** Quanto ela precisa subir para as patas chegarem à água. */
  private get sobe(): number { return 1.97 - 1.27 * this.s; }
  /** O chão da frente da pia, onde ela fica de pé. */
  private get frente(): number { return PIA.z + 0.2 + (this.s - 0.7) * 0.67; }
  /** Onde as patas se encontram, debaixo da torneira. */
  /** Entre as patas, já em cima da água. */
  private meio(): THREE.Vector3 { return V(PIA.x, PIA.y + 0.15, PIA.z - 0.42); }
  /** Some com o que fica entre a câmera e a pia, visto do lado da parede. */
  private abre(): void {
    this.m.sol(true);
    this.m.sala().traverse((x) => { if (x.visible && (x.name === 'kitchencabinetupperdouble' || /^kitchensink_[56]$/.test(x.name))) { x.visible = false; this.sumidos.push(x); } });
  }
  private pose(p: Pose): void {
    const w = this.junta, v = this.limpeza < 1 && this.quieta < 0.35 ? Math.sin(this.t * 13) : 0;
    if (w < 0.01) return;
    p.cala(w);
    const s = this.s, q = POSES[s < 0.78 ? 0 : s < 0.93 ? 1 : 2];
    for (const l of [1, -1] as const) { p.braco(l, q[0] * w, (q[1] + 0.13 * v * l) * w, q[2] * w); p.mao(l, (q[3] + 0.12 * v * l) * w, q[4] * w); }
    p.gira('cabeca', -0.12 * w, 0, 0.04 * v);
  }
  /** `fruta`: o que ela vai comer também passa pela água (só isso, se a mão já estiver limpa). */
  async lava(depois: () => void, fruta: THREE.Object3D | null = null, verdura = false): Promise<void> {
    const { m } = this, { capi, som } = m, mexe = m.mexe(), r = capi.raiz;
    if (this.ativa || mexe.ocupado) return;
    const vez = ++this.vez, saiu = () => vez !== this.vez;
    this.ativa = mexe.ocupado = true;
    this.limpeza = this.quieta = this.t = this.junta = 0;
    this.antes = null;
    document.body.classList.add('lavando');
    this.barra();
    const s = this.s, largo = Math.min(1, m.largo() / 0.55), pequena = m.pequena(), alto = this.sobe, chao = V(PIA.x, 0, this.frente), longe = V(PIA.x, 0, PIA.z + (pequena ? 1.4 : 0.6));
    const casa = r.position.clone(), giro = r.rotation.y;
    const fases = [...(this.sujas || !fruta ? ['maos'] : []), ...(fruta ? ['fruta'] : [])];
    this.rotulo(fases[0] === 'maos' ? 'Esfregue as mãos' : verdura ? 'Lave a verdura' : 'Lave a fruta');
    void m.fala(fases[0] === 'maos' ? 'maos1' : verdura ? 'verdura1' : 'fruta1');
    // vai até a pia
    const lado = [V(-2.5, 2.3, 1.6 + 3.2 / largo), V(0.4, 1.15, -0.7)] as const;
    m.olha(lado[0], lado[1], 0.8);
    if (pequena) {
      const b = (this.banco = banquinho(alto));
      b.position.set(chao.x, 0, PIA.z + 0.42);
      b.scale.setScalar(0.001);
      m.sala().add(b);
      som.toque();
      void mexe.faz(0.4, (k) => b.scale.setScalar(Math.max(0.001, macio(k) + Math.sin(k * Math.PI) * 0.12)));
    }
    const rumo = Math.atan2(longe.x - casa.x, longe.z - casa.z);
    await mexe.faz(0.85, (k, t) => { r.position.lerpVectors(casa, longe, macio(k)); r.rotation.y = giro + (rumo - giro) * macio(k * 2.4) + (Math.PI - rumo) * macio(k * 2.4 - 1.4); mexe.andando = Math.min(1, t * 6, (1 - k) * 6); });
    if (saiu()) return;
    mexe.andando = 0;
    if (pequena) for (const [de, ate] of [[longe, V(PIA.x, alto / 2, PIA.z + 0.88)], [V(PIA.x, alto / 2, PIA.z + 0.88), V(PIA.x, alto, PIA.z + 0.42)]] as const) {
      som.pulo();
      await mexe.faz(0.34, (k) => { r.position.lerpVectors(de, ate, macio(k)); r.position.y += Math.sin(k * Math.PI) * 0.2; });
      if (saiu()) return;
    }
    // a câmera passa para o outro lado da pia, de frente para ela
    this.abre();
    const g = (this.g = torneirao());
    // de ladinho, para não tapar o rosto
    g.position.set(PIA.x - 0.335, PIA.y, PIA.z - 0.715);
    g.rotation.y = 0.9;
    g.scale.setScalar(0.8);
    this.agua = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.92).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x58b9e4, roughness: 0.25 }));
    this.agua.position.set(PIA.x, PIA.y - 0.09, PIA.z - 0.66);
    m.sala().add(this.agua);
    m.sala().add(g);
    r.position.set(chao.x, alto, chao.z);
    r.rotation.set(-0.3 + (s - 0.7) * 0.17, Math.PI, 0);
    m.olha(V(PIA.x, 3.15, PIA.z - 1.1 - 3.8 / largo), V(PIA.x, 1.75 + 0.1 * s, PIA.z + 0.1), 0);
    this.perto(PIA.z - 1.36);
    capi.jeito = (p) => this.pose(p);
    await mexe.faz(0.45, (k) => { this.junta = macio(k); });
    if (saiu()) return;
    som.agua();
    (g.userData.jorro as THREE.Mesh).visible = true;
    this.junta = 1;
    for (const q of fases) {
    if (q === 'fruta') {
      const f = (this.fruta = fruta!);
      if (fases.length > 1) void m.fala(verdura ? 'verdura1' : 'fruta1');
      this.rotulo(verdura ? 'Lave a verdura' : 'Lave a fruta');
      f.position.copy(this.meio()).add(NA_AGUA);
      m.sala().add(f);
      const t = f.scale.x;
      await mexe.faz(0.35, (k) => f.scale.setScalar(t * Math.max(0.01, macio(k))));
      if (saiu()) return;
    }
    this.limpeza = 0;
    this.antes = null;
    this.barra();
    this.quieta = 1;
    await new Promise<void>((f) => { this.acabou = f; });
    if (saiu()) return;
    // a água leva a espuma
    som.agua();
    void m.fala(q === 'fruta' ? 'fruta3' : 'maos3');
    for (let i = 0; i < 14; i++) m.solta('agua', this.meio().add(V((Math.random() - 0.5) * 0.3, 0.05, -0.05)), 0.02, V((Math.random() - 0.5) * 1.1, 0.5 + Math.random() * 0.6, -0.5), 0.7, 4);
    await mexe.faz(0.5, (k) => this.espumas.forEach((e) => e.scale.setScalar((e.userData.r as number) * (1 - k))));
    if (saiu()) return;
    this.espumas.forEach((e) => e.removeFromParent());
    this.espumas = [];
    som.brilho();
    for (let i = 0; i < 10; i++) m.solta('brilho', this.meio().add(V((Math.random() - 0.5) * 0.4, Math.random() * 0.2, -0.1)), 0.03 + Math.random() * 0.03, V((Math.random() - 0.5) * 0.5, 0.5, -0.2), 1);
    if (q === 'maos') this.sujas = false;
    if (fases.length > 1 && q === 'maos') { await mexe.faz(0.7); if (saiu()) return; }
    }
    (g.userData.jorro as THREE.Mesh).visible = false;
    await mexe.faz(0.6, (k) => { this.junta = 1 - macio(k * 1.4 - 0.4); });
    if (saiu()) return;
    // desce e volta para o tapete
    this.fecha();
    r.rotation.set(0, Math.PI, 0);
    if (pequena) r.position.z = PIA.z + 0.42; else r.position.copy(longe);
    m.olha(lado[0], lado[1], 0);
    if (pequena) {
      const de = r.position.clone();
      som.pulo();
      await mexe.faz(0.4, (k) => { r.position.lerpVectors(de, longe, macio(k)); r.position.y += Math.sin(k * Math.PI) * 0.22; });
      if (saiu()) return;
    }
    m.enquadra(0.8);
    const b = this.banco;
    await mexe.faz(0.75, (k, t) => { r.position.lerpVectors(longe, casa, macio(k)); r.rotation.y = Math.PI * (1 - macio(k * 1.5)) + giro * macio(k * 1.5); b?.scale.setScalar(Math.max(0.001, 1 - macio(k * 1.6))); mexe.andando = Math.min(1, t * 6, (1 - k) * 6); });
    if (saiu()) return;
    this.larga();
    mexe.ocupado = false;
    m.lavou(fases.includes('maos'));
    depois();
  }
  /** Só desenha dali para a frente: a parede, a janela e os enfeites dela ficam atrás do corte. */
  private perto(z: number | null): void {
    const { cam } = this.m;
    this.corte = z;
    if (z === null) { cam.near = this.near; cam.updateProjectionMatrix(); }
  }
  /** Volta a cozinha ao normal. */
  private fecha(): void {
    this.perto(null);
    this.m.sol(false);
    this.m.capi.jeito = null;
    if (this.g) { this.g.removeFromParent(); solta3D(this.g); this.g = null; }
    if (this.agua) { this.agua.removeFromParent(); solta3D(this.agua); this.agua = null; }
    this.espumas.forEach((e) => e.removeFromParent());
    this.espumas = [];
    this.fruta?.removeFromParent();
    this.fruta = null;
    this.sumidos.forEach((x) => { x.visible = true; });
    this.sumidos = [];
  }
  /** Terminou, ou foi para outro lugar no meio. */
  larga(): void {
    if (!this.ativa) return;
    this.vez++;
    this.ativa = false;
    this.acabou = null;
    this.fecha();
    if (this.banco) { this.banco.removeFromParent(); solta3D(this.banco); this.banco = null; }
    this.m.capi.raiz.position.set(0, 0, 0);
    this.m.capi.raiz.rotation.set(0, 0, 0);
    this.m.mexe().andando = 0;
    document.body.classList.remove('lavando');
  }
  private rotulo(t: string): void { this.ui.querySelector('b')!.textContent = t; }
  private barra(): void { this.ui.querySelector<HTMLElement>('i')!.style.width = `${Math.round(Math.min(1, this.limpeza) * 100)}%`; }
  passo(dt: number, raio: THREE.Ray, apertado: boolean): void {
    if (!this.ativa) return;
    this.t += dt;
    if (this.corte !== null) {
      const { cam } = this.m, d = cam.getWorldDirection(V());
      cam.near = Math.max(this.near, V(PIA.x, PIA.y + 0.02, this.corte).sub(cam.position).dot(d));
      cam.updateProjectionMatrix();
    }
    if (!this.acabou) return;
    this.quieta += dt;
    this.espera -= dt;
    const m = this.meio(), p = apertado ? raio.intersectPlane(new THREE.Plane(V(0, 0, 1), -m.z), V()) : null;
    let andou = 0;
    if (p && this.antes) andou = Math.min(0.12, p.distanceTo(this.antes));
    else if (p) andou = 0.1; // só um toque também conta
    this.antes = p;
    if (this.fruta && andou > 0.003) { this.fruta.rotation.y += andou * 5; this.fruta.rotation.x = Math.sin(this.t * 9) * 0.2; }
    if (andou > 0.003) { this.quieta = 0; this.mais(andou); }
    // ninguém esfregou: ela vai fazendo sozinha, devagar
    else if (this.quieta > 5) this.mais((ESFREGA / (SOZINHA - 5)) * dt);
  }
  private mais(q: number): void {
    const m = this.meio();
    this.limpeza += q / ESFREGA;
    this.barra();
    if (this.espera <= 0) { this.espera = 0.16; this.m.som.bolha(); }
    if (this.espumas.length < 22 && Math.random() < 0.5) {
      const e = new THREE.Mesh(BOLA, ESPUMA);
      e.userData.r = (0.03 + Math.random() * 0.04) * (0.5 + 0.5 * this.s);
      e.scale.setScalar(e.userData.r as number);
      e.position.copy(m).add(V((Math.random() - 0.5) * 0.34 * this.s, (Math.random() - 0.35) * 0.16, -0.02 - Math.random() * 0.1));
      if (this.fruta) { const g = Math.random() * 6.3; e.position.copy(this.fruta.position).add(V(Math.cos(g) * 0.15, (Math.random() - 0.3) * 0.18, -Math.abs(Math.sin(g)) * 0.12)); }
      this.m.cena.add(e);
      this.espumas.push(e);
    }
    if (Math.random() < 0.25) this.m.solta('bolha', m.clone().add(V((Math.random() - 0.5) * 0.4, 0.1, -0.1)), 0.03 + Math.random() * 0.04, V((Math.random() - 0.5) * 0.3, 0.45, -0.1), 1.6, -0.08);
    if (this.limpeza >= 1) { const f = this.acabou; this.acabou = null; f?.(); }
  }
}
