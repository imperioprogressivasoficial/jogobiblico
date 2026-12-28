/**
 * A geladeira aberta: três prateleiras com a comida de verdade. A criança toca numa comida, a capibara estica os braços,
 * pega com as duas mãos, mostra e leva à boca. Quem é baixinha dá um pulinho para alcançar a prateleira de cima.
 */
import * as THREE from 'three';
import type { Capivara, Pose } from './capivara';
import { Obra, solta3D } from './festas/obra';
import type { Mexe } from './mexe';
import type { Som } from './som';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const macio = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
export interface Prato { id: string; nome: string; /** Quantas já são dela; 0 = precisa comprar. */ tem: number; preco: number; /** Falta moeda. */ caro: boolean; obj: THREE.Object3D }
export interface MesaGeladeira {
  capi: Capivara; som: Som; cam: THREE.PerspectiveCamera; mexe(): Mexe; sala(): THREE.Object3D; moeda: string; fechar: string;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; enquadra(seg: number): void; largo(): number;
  fala(id: string): void; brilho(p: THREE.Vector3, n: number): void;
  /** O que tem lá dentro agora, do que ela já tem para o que ainda custa moeda; no máximo nove. */
  pratos(): Promise<Prato[]>;
  /** Tocou numa comida que ela não pode pagar. */ semMoeda(p: Prato): void;
  /** Está na mão dela: agora é com quem cuida de comer. */ pegou(id: string, obj: THREE.Object3D): void;
}
/** O vão da geladeira e a altura de cada prateleira (mexe.ts monta a porta). */
const X = -1.95, Z = -1.3, ANDAR = [1.62, 1.04, 0.46], VAGA = [-0.42, 0, 0.42];
/** Braço (sobe, frente, gira) e pata (sobe, dentro): esticada para pegar, e com a comida no peito. Pequena, jovem e adulta. */
const PEGA = [[0.4, 1.7, 0.4, 0, 0.2], [0.4, 1.7, 0.4, 0, 0.2], [0.4, 1.7, 0.4, 0, 0.2]], PEITO = [[-0.34, 0.79, 1.42, 0.32, 0.74], [0.51, 0.1, 1.67, 0.33, 0.29], [0.48, 0.28, 1.81, 0.18, 0.34]];

export class Geladeira {
  ativa = false;
  private vez = 0;
  private ui = document.createElement('div');
  private pratos: Prato[] = [];
  private casa: THREE.Vector3[] = [];
  private dentro: THREE.Group | null = null;
  private estica = 0;
  private peito = 0;
  private escolhe: ((p: Prato | null) => void) | null = null;
  constructor(private readonly m: MesaGeladeira) {
    this.ui.id = 'geladeira';
    document.querySelector('#ui')!.append(this.ui);
  }
  private pose(p: Pose): void {
    const [a, b] = [this.estica, this.peito], w = Math.max(a, b);
    if (w < 0.01) return;
    p.cala(w);
    const s = this.m.capi.tamanho, i = s < 0.78 ? 0 : s < 0.93 ? 1 : 2, q = PEGA[i].map((v, k) => (v * a + PEITO[i][k] * b) / Math.max(1, a + b));
    for (const l of [1, -1] as const) { p.braco(l, q[0], q[1], q[2]); p.mao(l, q[3], q[4]); }
    p.gira('cabeca', -0.16 * a - 0.05 * b, 0, 0);
  }
  /** O ponto entre as duas palmas. */
  private maos(): THREE.Vector3 { return this.m.capi.pontoMao(1, V()).add(this.m.capi.pontoMao(-1, V())).multiplyScalar(0.5); }
  /** Onde a comida fica na mão: na frente do focinho quando ela estica os braços, e abaixo do queixo quando traz ao peito. */
  private pega(): THREE.Vector3 {
    const { raiz: r, tamanho: s } = this.m.capi, f = (0.46 - 0.28 * this.peito) * s;
    r.updateMatrixWorld(true);
    const p = this.maos().add(V(Math.sin(r.rotation.y) * f, -0.15 * s * this.peito, Math.cos(r.rotation.y) * f)), b = this.m.capi.pontoBoca(V());
    // nunca dentro do focinho: um palmo da boca
    const longe = Math.sqrt(Math.max(0, 0.28 ** 2 - (p.y - b.y) ** 2)) - (p.x - b.x) * Math.sin(r.rotation.y) - (p.z - b.z) * Math.cos(r.rotation.y);
    return longe > 0 ? p.add(V(Math.sin(r.rotation.y) * longe, 0, Math.cos(r.rotation.y) * longe)) : p;
  }
  private luz(): THREE.Group {
    const o = new Obra();
    o.cor(0xeaf5fa, 0.5).cubo(0.05, 1.96, 0.24, -0.71, 0.16, -0.1, 0, 0, 0, 0.02).cubo(0.05, 1.96, 0.24, 0.71, 0.16, -0.1, 0, 0, 0, 0.02).cubo(1.46, 0.05, 0.24, 0, 2.08, -0.1, 0, 0, 0, 0.02).cubo(1.46, 0.05, 0.24, 0, 0.13, -0.1, 0, 0, 0, 0.02);
    o.cor(0xfff3cf, 0.5, 'liso', 0.75).cubo(0.5, 0.035, 0.1, 0, 2.045, -0.06, 0, 0, 0, 0.015);
    const g = o.fecha();
    g.position.set(X, 0, Z);
    return g;
  }
  /** `porta` gira de 0 (fechada) a 1; `cheia` mostra as prateleiras. */
  async abre(porta: (k: number) => void, cheia: (sim: boolean) => void): Promise<void> {
    const { m } = this, { capi, som } = m, mexe = m.mexe(), r = capi.raiz;
    if (this.ativa || mexe.ocupado) return;
    const vez = ++this.vez, saiu = () => vez !== this.vez;
    this.ativa = mexe.ocupado = true;
    this.estica = this.peito = 0;
    document.body.classList.add('na-geladeira');
    const s = capi.tamanho, largo = Math.min(1, m.largo() / 0.55), casa = r.position.clone(), giro = r.rotation.y, lado = V(X + 1.16 + 0.22 * s, 0, -0.42), rumo = Math.atan2(lado.x - casa.x, lado.z - casa.z);
    const longe = [V(X + 0.4, 1.5, 0.4 + 5.0 / largo), V(X + 0.4, 1.2, Z)] as const;
    m.olha(longe[0], longe[1], 0.8);
    const pratos = m.pratos();
    await mexe.faz(0.6, (k, t) => { r.position.lerpVectors(casa, lado, macio(k)); r.rotation.y = giro + (rumo - giro) * macio(k * 2.2) + (-1.75 - rumo) * macio(k * 2.2 - 1.2); mexe.andando = Math.min(1, t * 6, (1 - k) * 6); });
    if (saiu()) return;
    mexe.andando = 0;
    capi.jeito = (p) => this.pose(p);
    this.pratos = await pratos;
    if (saiu()) return;
    const g = (this.dentro = new THREE.Group());
    g.add(this.luz());
    this.casa = this.pratos.map((p, i) => { const q = V(X + VAGA[i % 3], ANDAR[Math.floor(i / 3) + (this.pratos.length < 7 ? 1 : 0)], Z); p.obj.position.copy(q); p.obj.scale.multiplyScalar(0.76); g.add(p.obj); return q; });
    m.sala().add(g);
    cheia(true);
    som.fx('sopro', 0.35, 0.8);
    await mexe.faz(0.7, (k) => { porta(macio(k) + Math.sin(k * Math.PI) * k * k * 0.1); });
    if (saiu()) return;
    som.brilho();
    m.fala('cozinha');
    let pego: Prato | null = null;
    for (;;) {
      pego = await new Promise<Prato | null>((f) => { this.escolhe = f; this.botoes(); });
      if (saiu()) return;
      if (!pego || !pego.caro) break;
      // falta moeda: ela conta e a criança escolhe outra
      som.nao(); capi.negar(); m.semMoeda(pego);
      const o = pego.obj, x = o.position.x;
      await mexe.faz(0.45, (k) => { o.position.x = x + Math.sin(k * 20) * 0.03 * (1 - k); });
      if (saiu()) return;
    }
    this.ui.classList.remove('on');
    if (pego) {
      const o = pego.obj, alvo = o.position.clone(), de = r.position.clone(), g0 = r.rotation.y, tam = o.scale.x, alto = 0.13;
      som.toque();
      // de lado para a criança ver: estica os braços até a prateleira
      const perto = V(Math.max(alvo.x + 0.9 * s, X + 0.2), 0, -0.6);
      await mexe.faz(0.32, (k) => { r.rotation.y = g0 + (-1.86 - g0) * macio(k); r.position.lerpVectors(de, perto, macio(k)); this.estica = macio(k); mexe.andando = Math.sin(k * Math.PI) * 0.7; });
      if (saiu()) return;
      mexe.andando = 0;
      // o corpo vai até as palmas encostarem na comida; se for alto demais, é um pulinho. A comida vem um tiquinho para a frente
      const p0 = r.position.clone(), borda = alvo.clone().add(V(0, alto, 0.2)), falta = borda.clone().sub(this.pega()), pula = Math.max(0, falta.y), chega = p0.clone().add(V(falta.x, pula, THREE.MathUtils.clamp(falta.z, -0.12, 0.45)));
      if (pula > 0.12) som.pulo();
      await mexe.faz(0.26 + pula * 0.16, (k) => { r.position.set(p0.x + (chega.x - p0.x) * macio(k), chega.y * Math.sin(k * Math.PI / 2), p0.z + (chega.z - p0.z) * macio(k)); o.position.z = alvo.z + 0.2 * macio(k * 2 - 1); });
      if (saiu()) return;
      som.faz('pega'); m.brilho(alvo.clone().add(V(0, alto, 0.1)), 6);
      const prende = () => { o.position.copy(this.pega()); o.position.y -= alto; };
      g.remove(o); m.sala().add(o);
      const p1 = r.position.clone(), g1 = r.rotation.y, frente = V(X + 0.62, 0, 0.35);
      m.olha(V(frente.x - 0.1, 1.35 * s + 0.35, 1.6 + 4.3 / largo), V(frente.x - 0.1, 1.05 * s, -0.2), 0.75);
      await mexe.faz(0.6, (k) => {
        const q = macio(k); r.position.set(p1.x + (frente.x - p1.x) * q, p1.y * Math.max(0, 1 - (k * 2.1) ** 2), p1.z + (frente.z - p1.z) * q);
        r.rotation.y = g1 + (0 - g1) * macio(k * 1.25 - 0.2); this.peito = macio(k * 2.2); this.estica = 1 - this.peito; o.scale.setScalar(tam * (1 + q * 0.32)); prende();
      });
      if (saiu()) return;
      capi.freia(0.8);
      await mexe.faz(0.45, () => prende());
      if (saiu()) return;
    }
    som.fx('sopro', 0.22, 1.1);
    const p2 = r.position.clone(), g2 = r.rotation.y, o = pego?.obj;
    m.enquadra(0.7);
    const volta = mexe.faz(0.6, (k, t) => {
      porta(1 - macio(k)); r.position.lerpVectors(p2, casa, macio(k)); r.rotation.y = g2 + (giro - g2) * macio(k); mexe.andando = Math.min(1, t * 6, (1 - k) * 6) * 0.8;
      if (o) { o.position.copy(this.pega()); o.position.y -= 0.13; }
    });
    await volta;
    if (saiu()) return;
    som.toque();
    cheia(false);
    const id = pego?.id;
    if (o) this.pratos = this.pratos.filter((p) => p.obj !== o);
    this.fecha();
    mexe.ocupado = false;
    if (id && o) m.pegou(id, o);
  }
  /** Um botão invisível em cima de cada comida, com a plaquinha do que é dela ou do preço. */
  private botoes(): void {
    const { m } = this, q = (p: THREE.Vector3) => { const v = p.clone().project(m.cam); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; };
    m.cam.updateMatrixWorld();
    const lado = Math.min(86, q(V(X + 0.42, 1, Z))[0] - q(V(X, 1, Z))[0] - 4), caixa = this.ui.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0 };
    this.ui.innerHTML = `<b>Toque numa comida</b><button class="redondo fechar" aria-label="Fechar a geladeira">${m.fechar}</button>${this.pratos.map((p, i) => { const [x, y] = q(this.casa[i].clone().add(V(0, 0.16, 0.05))); return `<button class="vaga${p.caro ? ' caro' : ''}" data-i="${i}" data-g="${p.id}" aria-label="${p.nome}" style="left:${x - caixa.left}px;top:${y - caixa.top}px;width:${lado}px;height:${lado * 1.15}px"><span class="${p.tem ? 'tem' : ''}">${p.tem ? `Tem ${p.tem}` : p.preco ? `${m.moeda}${p.preco}` : 'Grátis'}</span></button>`; }).join('')}`;
    this.ui.classList.add('on');
    const manda = (p: Prato | null) => { const f = this.escolhe; this.escolhe = null; f?.(p); };
    this.ui.querySelectorAll<HTMLElement>('.vaga').forEach((b) => { b.onclick = () => manda(this.pratos[+b.dataset.i!]); });
    this.ui.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.som.toque(); manda(null); };
  }
  /** O botão de voltar do Android fecha a porta. */
  volta(): boolean { if (!this.ativa) return false; this.ui.querySelector<HTMLElement>('.fechar')?.click(); return true; }
  private fecha(): void {
    this.ativa = false;
    this.escolhe = null;
    this.m.capi.jeito = null;
    this.ui.classList.remove('on');
    this.ui.innerHTML = '';
    for (const p of this.pratos) { p.obj.removeFromParent(); }
    this.pratos = [];
    if (this.dentro) { this.dentro.removeFromParent(); this.dentro.children.forEach((x) => { if (x === this.dentro!.children[0]) solta3D(x as THREE.Group); }); this.dentro = null; }
    document.body.classList.remove('na-geladeira');
  }
  /** Foi para outro lugar no meio. */
  larga(): void {
    if (!this.ativa) return;
    this.vez++;
    this.fecha();
    this.m.capi.raiz.position.set(0, 0, 0);
    this.m.capi.raiz.rotation.set(0, 0, 0);
    this.m.mexe().andando = 0;
  }
}
