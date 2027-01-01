/**
 * Lavar as mãos antes de comer. Ela vai até a pia da cozinha (pequena, sobe no banquinho; jovem e adulta, não precisa), a criança esfrega
 * com o dedo (ou só toca), a água leva a espuma, ela volta e a comida continua sozinha. A mão suja quando ela brinca lá fora ou mexe com os bichos.
 */
import * as THREE from 'three';
import type { Capivara, Pose } from './capivara';
import { chegaDeLado, pontos } from './abraco';
import { economia, Obra, solta3D } from './festas/obra';
import type { Mexe } from './mexe';
import { Agua, BICO, CUBA, fundo, sabonete, TABUA, TAMPO, tampo, torneira } from './pia';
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
  /** Lavou: conta para a missão, o diário e as moedas. */ lavou(maos: boolean): void; /** Tira a luva para molhar a mão, e põe de volta depois. */ semLuva(sim: boolean): void;
}
/** Onde fica a pia da cozinha (cenarios.ts): o meio dela, a altura do tampo e a beirada da frente. */
const PIA = { x: 0.62, y: 1.42, z: -1.21 };
/** O bico fica um pouquinho para o lado, longe da tábua. */
const BICO_X = -0.07;
/** Antebraços, ombros e pés. */
const OSSOS = [9, 10, 4, 5, 6, 7];
const TERRA = new THREE.SphereGeometry(1, 8, 6), BARRO = new THREE.MeshStandardMaterial({ color: 0x7a5233, roughness: 0.9 });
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
/** Altura do queixo dela em cima da pia: as mãos ficam embaixo dele, na frente de quem olha. */
const QUEIXO = 1.8;
/** Altura das mãos (ou da comida) embaixo da torneira. */
const LAVA = 1.44;
const OMBRO = V(-0.05, -0.05, 0.12);

export class Maos {
  /** Chegou agora ou brincou: lava antes da próxima comida. */
  sujas = true;
  ativa = false;
  /** O que só existe enquanto ela lava: a pia de perto e a parede do outro lado. */
  private g: THREE.Group | null = null;
  private banco: THREE.Group | null = null;
  private agua: Agua | null = null;
  /** A comida, com o meio no lugar do meio dela: espera na tábua e depois vai para as mãos. */
  private prato: { g: THREE.Group; x: number; y: number; z: number; /** Comida comprida de pé (cenoura, milho): deita, para as mãos segurarem pelas pontas sem tapar. */ deita: boolean } | null = null;
  private sujeiras: THREE.Mesh[] = [];
  /** 0: a comida está na tábua; 1: nas mãos. */
  private pegou = 0;
  private sumidos: THREE.Object3D[] = [];
  private vez = 0;
  private corte: number | null = null;
  private near = 0.1;
  private limpeza = 0;
  private junta = 0;
  private enxagua = 0;
  /** Quanto as mãos estão esfregando, e em que ponto do vaivém. */
  private ritmo = 0;
  private vaivem = 0;
  private antes: THREE.Vector3 | null = null;
  private quieta = 0;
  private espera = 0;
  private t = 0;
  /** Lugar e tamanho dos ossos antes de lavar: antebraços, ombros e pés. */
  private repouso: { p: THREE.Vector3; e: number }[] | null = null;
  private ui = document.createElement('div');
  private acabou: (() => void) | null = null;
  constructor(private readonly m: Pia) {
    this.ui.id = 'maos';
    this.ui.innerHTML = '<b>Esfregue as mãos</b><span><i></i></span>';
    document.querySelector('#ui')!.append(this.ui);
    this.near = m.cam.near;
  }
  private get s(): number { return this.m.capi.tamanho; }
  /** Altura do banquinho. */
  private get sobe(): number { return 1.97 - 1.27 * this.s; }
  /** Onde ela fica de pé quando a câmera passa para o outro lado: o queixo na mesma altura em qualquer idade, a barriga encostada na beirada. */
  private get lugar(): THREE.Vector3 { const { capi } = this.m, s = this.s, c = capi.osso(1).scale.y; return V(PIA.x + BICO_X, QUEIXO - s * (1 - 0.23 * c), PIA.z - 0.2 + s * 0.6 * (1 + Math.max(0, capi.peso) * 0.12)); }
  /** Onde a água cai: as mãos se encontram ali. */
  private meio(): THREE.Vector3 { return V(PIA.x + BICO_X, LAVA, PIA.z + CUBA.z + 0.03); }
  /** Some com o que fica entre a câmera e a pia, visto do lado da parede; e a pia de perto entra no lugar da de longe. */
  private abre(): void {
    this.m.sol(true);
    let parede: THREE.Material | null = null;
    this.m.sala().traverse((x) => {
      const h = ((x as THREE.Mesh).geometry as THREE.PlaneGeometry | undefined)?.parameters?.height; if (h === 16) parede = (x as THREE.Mesh).material as THREE.Material;
      if (x.visible && (x.name === 'kitchencabinetupperdouble' || x.name === 'kitchenfridge' || /^kitchensink_[3456]$/.test(x.name))) { x.visible = false; this.sumidos.push(x); }
    });
    // as frutas de enfeite saem de perto da tábua, para a criança ver qual é a que vai comer
    for (const x of this.m.sala().children) { if (!x.visible) continue; const c = new THREE.Box3().setFromObject(x), q = c.getCenter(V()); if (c.min.y > 1.38 && c.max.y < 1.76 && q.x > PIA.x + 0.4 && q.x < PIA.x + 1 && q.z < -1.3) { x.visible = false; this.sumidos.push(x); } }
    // a janela e os enfeites da parede fariam sombra no rosto dela
    for (const x of this.m.sala().children) { if (!x.visible) continue; const c = new THREE.Box3().setFromObject(x); if (c.max.z < -2.2 && c.min.y > 1.5) { x.visible = false; this.sumidos.push(x); } }
    const g = (this.g = new THREE.Group()), t = torneira(), b = sabonete(), f = fundo(parede), a = (this.agua = new Agua(V(PIA.x + BICO_X, TAMPO + BICO.y, PIA.z + CUBA.z + 0.03), V(PIA.x + CUBA.x, 0, PIA.z + CUBA.z), economia.leve));
    const mesa = tampo(); mesa.position.set(PIA.x, 0, PIA.z);
    t.position.set(PIA.x + BICO_X - BICO.z, TAMPO, PIA.z + CUBA.z + 0.03); t.rotation.y = Math.PI / 2;
    b.position.set(PIA.x + BICO_X - BICO.z + 0.02, TAMPO, PIA.z - 0.2);
    f.position.z = 3.1;
    g.add(mesa, t, b, f, a.g);
    this.m.sala().add(g);
  }
  private pose(p: Pose): void {
    const w = this.junta, v = Math.sin(this.vaivem) * Math.min(1, this.ritmo);
    if (w < 0.01) return;
    p.cala(w);
    p.gira('cabeca', 0.07 * w, 0, 0.035 * v);
  }
  /** Depois que ela se mexeu neste quadro: leva as duas mãos até a água (ou até a comida). */
  depois(dt: number): void {
    const { capi, cam } = this.m, a = this.agua;
    if (!this.ativa || !a) return;
    const k = this.junta, s = this.s, m = this.meio(), v = this.vaivem, q = this.ritmo, en = this.enxagua, pr = this.prato, pega = this.pegou;
    this.repouso ??= OSSOS.map((i) => ({ p: capi.osso(i).position.clone(), e: capi.osso(i).scale.x }));
    // de pé atrás da pia, o pezinho não aparece: some para não furar a cuba
    capi.osso(6).scale.setScalar(0.02); capi.osso(7).scale.setScalar(0.02);
    for (const i of [0, 1]) capi.osso(9 + i).scale.setScalar(this.repouso[i].e * (1 + 0.2 * k));
    const [an0, an1, br0, br1] = this.repouso.map((x) => x.p); OSSOS.forEach((i, j) => capi.osso(i).position.copy(this.repouso![j].p));
    capi.raiz.updateMatrixWorld(true);
    // com a comida, uma mão de cada lado; sem ela, uma palma esfrega a outra
    const larga = pr ? pr.x / 2 + 0.028 + 0.03 * s : 0;
    if (k > 0.001) for (const i of [0, 1] as const) {
      const l = i ? -1 : 1, f = v + (i ? Math.PI : 0), so = V(l * (0.062 + 0.04 * s + en * 0.06), Math.sin(f) * 0.022 * q + en * (Math.sin(this.t * 2.6 + i) * 0.014 - 0.01), Math.cos(f) * 0.062 * q - 0.01 * l * (1 - en)), co = V(l * larga, Math.sin(f) * 0.012 * q - 0.02, Math.cos(f) * 0.03 * q + 0.05);
      const onde = m.clone().add(so.lerp(co, pega));
      chegaDeLado(capi, i, i ? an1 : an0, i ? br1 : br0, onde, onde.clone().add(V(l * 0.85, 0.52, 0.42 - 0.1 * pega)), k, OMBRO);
    }
    capi.raiz.updateMatrixWorld(true);
    capi.pontoMao(1, a.palmas[0]); capi.pontoMao(-1, a.palmas[1]); a.mao = 0.155 * s;
    if (pr) {
      const de = V(PIA.x + CUBA.x + CUBA.l - TABUA, TAMPO + 0.056 + pr.y / 2, PIA.z + CUBA.z - 0.1), c = macio(pega); pr.g.position.lerpVectors(de, m.clone().add(V(0, 0.01, -0.05)), c); pr.g.position.y += Math.sin(c * Math.PI) * 0.16;
      pr.g.rotation.set(v * 0.42 * pega, pr.deita ? 1.25 * (1 - c) : 0, 0);
      this.sujeiras.forEach((x, i) => x.scale.setScalar(Math.max(0.001, x.userData.r * (1 - macio((this.limpeza * pega - i / (this.sujeiras.length + 1)) * 5)))));
    }
    const nas = pr ? macio(pega * 1.5 - 0.5) : 0, meio = a.palmas[0].clone().add(a.palmas[1]).multiplyScalar(0.5);
    a.bate = k > 0.85 ? V(m.x, meio.y + (0.085 * s) * (1 - nas) + (pr ? pr.y * 0.44 * nas : 0), m.z) : null; a.largo = 0.13 * s * (1 - nas) + (pr ? Math.min(0.15, Math.max(0.07, pr.x * 0.42)) * nas : 0);
    a.passo(dt, cam.quaternion);
  }
  /** Põe a comida num grupo com o meio dela no zero, do tamanho das mãos. */
  private arruma(o: THREE.Object3D): void {
    const g = new THREE.Group(); o.position.set(0, 0, 0); o.updateMatrixWorld(true); let c = new THREE.Box3().setFromObject(o);
    const q = c.getSize(V()), deita = q.y > 1.25 * Math.max(q.x, q.z) && q.y > 1.7 * Math.min(q.x, q.z);
    if (deita) { const d = new THREE.Group(); d.add(o); d.rotation.z = -1.4; o = d; o.updateMatrixWorld(true); c = new THREE.Box3().setFromObject(o); }
    const t = c.getSize(V()), l = [t.x, t.y, t.z].sort((a, b) => b - a), k = (l[1] < l[0] * 0.5 ? 0.4 : 0.31) / Math.max(l[0], 0.01), meio = c.getCenter(V());
    o.position.sub(meio); g.add(o); g.scale.setScalar(k); this.m.sala().add(g);
    this.prato = { g, x: t.x * k, y: t.y * k, z: t.z * k, deita };
  }
  /** Terrinha grudada na fruta, que sai com a água. */
  private suja(): void {
    const { g } = this.prato!, raio = new THREE.Raycaster(), b = this.m.sala(); g.updateMatrixWorld(true);
    const c = g.getWorldPosition(V());
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, y = -0.55 + (i / 8) * 1.2, d = V(Math.cos(a), y, Math.sin(a) - 0.35).normalize(); raio.set(c.clone().addScaledVector(d, 1), d.clone().negate());
      const h = raio.intersectObject(g, true)[0]; if (!h) continue;
      const x = new THREE.Mesh(TERRA, BARRO); x.userData.r = (0.013 + (i % 3) * 0.004) / g.scale.x; x.scale.setScalar(x.userData.r); x.position.copy(g.worldToLocal(h.point.clone())); g.add(x); this.sujeiras.push(x);
    }
    b.updateMatrixWorld();
  }
  /** `comida`: o que ela vai comer, que espera do lado da pia; `lavaComida`: também passa pela água (só isso, se a mão já estiver limpa). */
  async lava(depois: () => void, comida: THREE.Object3D | null = null, lavaComida = false, verdura = false, /** O que ela diz quando o motivo não é comida. */ motivo = 'maos1'): Promise<void> {
    const { m } = this, { capi, som } = m, mexe = m.mexe(), r = capi.raiz;
    if (this.ativa || mexe.ocupado) return;
    const vez = ++this.vez, saiu = () => vez !== this.vez;
    this.ativa = mexe.ocupado = true;
    this.limpeza = this.quieta = this.t = this.junta = this.enxagua = this.pegou = this.ritmo = this.vaivem = 0;
    this.antes = null;
    document.body.classList.add('lavando');
    this.barra();
    const s = this.s, largo = Math.min(1, m.largo() / 0.55), pequena = m.pequena(), alto = this.sobe, longe = V(PIA.x, 0, PIA.z + (pequena ? 1.4 : 0.6));
    const casa = r.position.clone(), giro = r.rotation.y;
    const fases = [...(this.sujas || !lavaComida ? ['maos'] : []), ...(comida && lavaComida ? ['fruta'] : [])];
    this.rotulo(fases[0] === 'maos' ? 'Esfregue as mãos' : verdura ? 'Lave a verdura' : 'Lave a fruta');
    void m.fala(fases[0] === 'maos' ? motivo : verdura ? 'verdura1' : 'fruta1');
    // vai até a pia
    const lado = [V(-2.5, 2.3, 1.6 + 3.2 / largo), V(0.4, 1.15, -0.7)] as const;
    m.olha(lado[0], lado[1], 0.8);
    if (pequena) {
      const b = (this.banco = banquinho(alto));
      b.position.set(PIA.x, 0, PIA.z + 0.42);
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
    m.semLuva(true);
    this.abre();
    if (comida) this.arruma(comida);
    r.position.copy(this.lugar);
    r.rotation.set(-0.1, Math.PI, 0);
    // saia rodada ou barriga grande: ela fica um passo mais para trás, sem entrar na cuba
    r.updateMatrixWorld(true); let ate = 0; const beira = PIA.z + CUBA.z + CUBA.f + 0.03;
    for (const p of pontos(capi)) if (p.y > CUBA.agua - 0.1 && p.y < TAMPO + 0.02 && Math.abs(p.x - PIA.x) < 0.6) ate = Math.max(ate, beira + Math.max(0, capi.peso) * 0.2 * s - p.z);
    r.position.z += Math.min(0.8, ate);
    const deitado = m.largo() > 1, d = deitado ? 3.5 : 4.05 / largo, alvo = V(PIA.x, deitado ? 1.93 : 1.98, PIA.z - 0.2), olho = (q: number) => alvo.clone().add(V(0, Math.sin(0.3), -Math.cos(0.3)).multiplyScalar(d * q));
    m.olha(olho(1.14), alvo, 0); m.olha(olho(1), alvo, 1.6);
    this.perto(PIA.z - 1.36);
    capi.jeito = (p) => this.pose(p);
    const agua = this.agua!;
    await mexe.faz(0.45, (k) => { this.junta = macio(k); });
    if (saiu()) return;
    som.agua();
    this.junta = 1;
    await mexe.faz(0.3, (k) => { agua.aberta = macio(k); });
    if (saiu()) return;
    for (const q of fases) {
      this.enxagua = 0;
      if (q === 'fruta') {
        if (fases.length > 1) void m.fala(verdura ? 'verdura1' : 'fruta1');
        this.rotulo(verdura ? 'Lave a verdura' : 'Lave a fruta');
        this.limpeza = 0;
        this.suja();
        som.toque();
        await mexe.faz(0.55, (k) => { this.pegou = k; });
        if (saiu()) return;
        this.pegou = 1;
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
      agua.enxagua();
      await mexe.faz(q === 'maos' ? 1.25 : 0.7, (k) => { if (q === 'maos') this.enxagua = macio(k * 3); });
      if (saiu()) return;
      som.brilho();
      agua.brilha(this.meio(), 0.2);
      if (q === 'maos') this.sujas = false;
      if (fases.length > 1 && q === 'maos') { await mexe.faz(0.6); if (saiu()) return; }
    }
    await mexe.faz(0.45, (k) => { agua.aberta = 1 - macio(k); });
    if (saiu()) return;
    await mexe.faz(0.45);
    if (saiu()) return;
    // desce e volta para o tapete
    this.fecha();
    r.rotation.set(0, Math.PI, 0);
    if (pequena) r.position.set(PIA.x, alto, PIA.z + 0.42); else r.position.copy(longe);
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
    const { capi } = this.m;
    this.perto(null);
    this.m.sol(false);
    capi.jeito = null;
    this.junta = 0;
    if (this.repouso) { OSSOS.forEach((i, k) => { capi.osso(i).position.copy(this.repouso![k].p); capi.osso(i).scale.setScalar(this.repouso![k].e); }); this.repouso = null; }
    this.agua?.larga(); this.agua = null;
    if (this.g) { solta3D(this.g); this.g = null; }
    if (this.prato) { this.sujeiras.forEach((x) => x.removeFromParent()); this.sujeiras = []; this.prato.g.removeFromParent(); this.prato = null; }
    if (this.sumidos.length) this.m.semLuva(false);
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
    const esfrega = !!this.acabou, quer = !esfrega ? 0 : this.quieta < 0.35 ? 1 : this.quieta > 5 ? 0.7 : 0.35;
    this.ritmo += (quer - this.ritmo) * Math.min(1, dt * 6);
    this.vaivem += dt * (3 + 8 * this.ritmo) * (esfrega || this.ritmo > 0.05 ? 1 : 0);
    if (!esfrega) return;
    this.quieta += dt;
    this.espera -= dt;
    const m = this.meio(), p = apertado ? raio.intersectPlane(new THREE.Plane(V(0, 0, 1), -m.z), V()) : null;
    let andou = 0;
    if (p && this.antes) andou = Math.min(0.12, p.distanceTo(this.antes));
    else if (p) andou = 0.1; // só um toque também conta
    this.antes = p;
    if (andou > 0.003) { this.quieta = 0; this.mais(andou); }
    // ninguém esfregou: ela vai fazendo sozinha, devagar
    else if (this.quieta > 5) this.mais((ESFREGA / (SOZINHA - 5)) * dt);
  }
  private mais(q: number): void {
    const a = this.agua;
    this.limpeza += q / ESFREGA;
    this.barra();
    if (this.espera <= 0) { this.espera = 0.16; this.m.som.bolha(); if (a && this.pegou < 1) a.bolha(this.meio().add(V((Math.random() < 0.5 ? -1 : 1) * 0.17, 0.05, -0.05))); }
    // fruta não leva sabão: só água
    if (a && this.pegou < 1) a.quanta = Math.min(1, this.limpeza * 1.5);
    if (this.limpeza >= 1) { const f = this.acabou; this.acabou = null; f?.(); }
  }
}
