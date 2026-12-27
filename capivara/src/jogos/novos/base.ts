/** O que os joguinhos novos têm em comum: ela e os amigos no lugar, movimentos com embalo, acertos e erros, a mãozinha que ajuda, a festa do fim e as estrelas. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { Ator, escalaDela, puxa } from '../ator';
import type { Dedo, Mesa, Palco, Partida } from '../nucleo';

export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sorteio = (a: number, b: number) => a + Math.random() * (b - a);
export const inteiro = (a: number, b: number) => Math.floor(sorteio(a, b + 1));
export const um = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];
export const mistura = <T>(l: readonly T[]): T[] => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export type Quem = 'ovelha' | 'coelho' | 'leao' | 'jumento';
export const VIZINHOS: Quem[] = ['ovelha', 'coelho', 'leao', 'jumento'];
/** Curvas de movimento: `mola` passa um tantinho do ponto e volta. */
export const macio = (k: number) => k * k * (3 - 2 * k);
export const mola = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
export const quica = (k: number) => { const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + 0.75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + 0.9375 : n * (k -= 2.625 / d) * k + 0.984375; };
/** Um gesto certo agora: tocar em `de`, ou arrastar de `de` até `ate`. Serve para a mãozinha e para os testes. */
export interface Gesto { de: THREE.Vector3; ate?: THREE.Vector3 }
export const CORES6 = [0xe2574b, 0x4f8fd4, 0xf4c440, 0x62b356, 0x8d6bc9, 0xf0973c];
interface Acao { t: number; dur: number; f: (k: number) => void; fim?: () => void }

export abstract class Rodada implements Partida {
  readonly g: THREE.Group;
  readonly m: Mesa;
  readonly ela: Ator;
  readonly turma: Ator[] = [];
  readonly nivel: 0 | 1 | 2;
  /** Quantos acertos faltam para acabar, e quantos já foram. */
  total = 1;
  feito = 0;
  erros = 0;
  seguidos = 0;
  /** Erros que ainda valem três e duas estrelas. */
  tolera: [number, number] = [1, 4];
  /** Enquanto for maior que zero, o toque não conta. */
  preso = 0;
  t = 0;
  /** Braço esticado: 0 ao lado do corpo, 1 alcançando a mesa; `bracoE` é o outro. */
  alcance = 0;
  bracoE = 0;
  protected parada = 0;
  protected festa = -1;
  /** Segundos parada até a mãozinha ajudar. */
  protected ajudaEm: number;
  private acoes: Acao[] = [];
  private calada = 0;

  constructor(readonly p: Palco, ela: [number, number, number] = [0, -1.75, 0], amigos: [Quem, number, number, number, number?][] = [], tam = 0.92) {
    this.g = p.grupo;
    this.m = p.m;
    this.nivel = p.nivel;
    this.ajudaEm = [5, 10, 18][p.nivel];
    this.ela = new Ator(this.m.capi, escalaDela(this.m.capi, tam), true).poe(...ela);
    this.ela.pose = (q) => this.posa(q);
    for (const [quem, x, z, a, k] of amigos) {
      const c = this.m.turma.get(quem)!;
      c.raiz.visible = true;
      c.humor = 'feliz';
      this.turma.push(new Ator(c, k ?? 0.8).poe(x, z, a));
    }
  }
  /** Como ela fica durante o jogo (os joguinhos podem trocar). */
  protected posa(q: Parameters<NonNullable<Ator['pose']>>[0]): void {
    const [a, b] = [this.alcance, this.bracoE];
    if (a > 0.01) { q.braco(1, 1.05 * a, 1.0 * a, 0.1 * a); q.mao(1, 0.35 * a, 0.1 * a); }
    if (b > 0.01) { q.braco(-1, 1.05 * b, 1.0 * b, 0.1 * b); q.mao(-1, 0.35 * b, 0.1 * b); }
    q.gira('peito', 0.12 * Math.max(a, b), 0, 0);
  }
  abstract vista(): { alvo: THREE.Vector3; l: number; a: number; de: THREE.Vector3 };
  /** O gesto certo de agora (ou null, se é hora de esperar). */
  abstract gesto(): Gesto | null;
  /** Nos jogos de segurar o dedo o tempo todo, o jeito certo de guiar agora (só os testes usam). */
  piloto?(): void;
  /** O que o joguinho faz a cada instante. */
  protected roda(_dt: number): void {}
  protected toca?(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void;

  /* ---------- peças e movimentos ---------- */
  poe<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0): T { o.position.set(x, y, z); this.g.add(o); return o; }
  obra(f: (o: Obra) => void, x = 0, y = 0, z = 0): THREE.Group { const o = new Obra(); f(o); return this.poe(o.fecha(), x, y, z); }
  anima(dur: number, f: (k: number) => void, fim?: () => void, atraso = 0): void { this.acoes.push({ t: -atraso, dur, f, fim }); }
  depois(s: number, f: () => void): void { this.anima(0, () => {}, f, s); }
  /** Leva uma peça em arco até um ponto. */
  leva(o: THREE.Object3D, para: THREE.Vector3, dur = 0.4, arco = 0.3, fim?: () => void, atraso = 0): void {
    const de = o.position.clone();
    this.anima(dur, (k) => { if (!k) de.copy(o.position); o.position.lerpVectors(de, para, macio(k)); o.position.y += Math.sin(k * Math.PI) * arco; }, fim, atraso);
  }
  cresce(o: THREE.Object3D, atraso = 0, dur = 0.38, ate = 1): void { o.scale.setScalar(0.001); this.anima(dur, (k) => o.scale.setScalar(Math.max(0.001, mola(k) * ate)), undefined, atraso); }
  some(o: THREE.Object3D, atraso = 0, dur = 0.24, fim?: () => void): void { const s = o.scale.x; this.anima(dur, (k) => o.scale.setScalar(Math.max(0.001, s * (1 - k * k))), () => { o.removeFromParent(); fim?.(); }, atraso); }
  /** Um pulinho no lugar, de quem gostou. */
  pula(o: THREE.Object3D, alto = 0.14, dur = 0.42): void { const y = o.position.y; this.anima(dur, (k) => { o.position.y = y + Math.abs(Math.sin(k * Math.PI * 1.5)) * alto * (1 - k); }, () => { o.position.y = y; }); }
  /** Balança dizendo que não é ali. */
  treme(o: THREE.Object3D, dur = 0.42): void { const x = o.position.x; this.anima(dur, (k) => { o.position.x = x + Math.sin(k * 24) * 0.055 * (1 - k); }, () => { o.position.x = x; }); }

  /* ---------- dedo ---------- */
  /** A peça mais perto do dedo, até `raio` pontos de distância. `alto` é a altura do meio dela. */
  perto<T>(d: Dedo, l: readonly T[], onde: (x: T) => THREE.Vector3, raio = 60): T | null {
    let [melhor, dm]: [T | null, number] = [null, raio * Math.max(1, Math.min(1.5, this.m.medida.l / 390))];
    for (const x of l) { const [a, b] = this.p.tela(onde(x)); const e = Math.hypot(a - d.x, b - d.y); if (e < dm) { dm = e; melhor = x; } }
    return melhor;
  }
  /** Onde o dedo encosta num plano (por padrão, deitado na altura `h`). */
  noPlano(d: Dedo, h: number, n = v3(0, 1, 0)): THREE.Vector3 | null { return d.raio.ray.intersectPlane(new THREE.Plane(n, -h), v3()); }
  /** Ponto do dedo na mesma distância em que a peça está da câmera: para arrastar sem ela fugir. */
  junto(d: Dedo, em: THREE.Vector3): THREE.Vector3 {
    const n = this.m.cam.getWorldDirection(v3());
    return d.raio.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, em), v3()) ?? em.clone();
  }
  dedo(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void {
    if (tipo === 'desce') this.parada = 0;
    if (this.festa >= 0) return;
    if (this.preso > 0 && tipo === 'desce') return;
    this.toca?.(tipo, d);
  }

  /* ---------- acertos ---------- */
  acertou(onde: THREE.Vector3, vale = 10, conta = true): void {
    this.seguidos++;
    this.parada = 0;
    this.p.ganha(vale + Math.min(10, (this.seguidos - 1) * 2), onde.clone(), '#ffe27a');
    this.m.som.sino([523, 587, 659, 698, 784, 880, 988, 1047][Math.min(7, this.seguidos - 1)]);
    for (let i = 0; i < 6; i++) this.m.solta('brilho', onde.clone(), sorteio(0.05, 0.09), v3(sorteio(-0.9, 0.9), sorteio(0.7, 1.7), sorteio(-0.3, 0.6)), sorteio(0.45, 0.8), 2.4);
    if (!conta) return;
    this.feito++;
    this.p.meta(this.feito, this.total);
    if (this.feito >= this.total) this.vence();
    else if (this.feito % 4 === 0) { this.ela.c.agir('comemora'); this.turma[this.feito % 2]?.c.agir('palmas'); }
  }
  errou(o?: THREE.Object3D): void {
    this.erros++;
    this.seguidos = 0;
    this.parada = this.ajudaEm * 0.6;
    this.m.som.fx('boing', 0.32, 1.25);
    this.m.capi.negar();
    if (o) this.treme(o);
    if (this.calada <= 0) { this.calada = 9; this.p.fala('quase'); }
  }
  /** Acabou: palmas, brilhos e, no fim da festa, as estrelas. */
  vence(espera = 0.35): void {
    if (this.festa >= 0) return;
    this.festa = 0;
    this.preso = 1e9;
    this.depois(espera, () => { this.m.som.festa(); this.m.brilhos(14); this.m.coracoes(6); this.ela.c.agir('comemora'); this.turma.forEach((a) => a.c.agir('comemora')); });
    this.depois(espera + 2.1, () => { const [a, b] = this.tolera; this.p.fim(this.erros <= a ? 3 : this.erros <= b ? 2 : 1); });
  }
  get acabando(): boolean { return this.festa >= 0; }

  passo(dt: number): number {
    this.t += dt;
    this.parada += dt;
    this.calada -= dt;
    if (this.preso > 0) this.preso -= dt;
    for (const a of this.acoes.slice()) {
      if (a.t < 0 && a.t + dt >= 0) { a.t = 0; a.f(0); } else a.t += dt;
      if (a.t < 0) continue;
      const k = a.dur ? Math.min(1, a.t / a.dur) : 1;
      if (k > 0) a.f(k);
      if (k >= 1) { this.acoes.splice(this.acoes.indexOf(a), 1); a.fim?.(); }
    }
    const anda = this.ela.passo(dt);
    for (const a of this.turma) a.passo(dt);
    if (this.festa >= 0) { this.festa += dt; this.alcance += -this.alcance * puxa(dt, 6); this.bracoE += -this.bracoE * puxa(dt, 6); }
    this.roda(dt);
    const g = this.festa < 0 && this.preso <= 0 && ((this.p.primeira && this.feito < 2 && this.parada > 1.1) || this.parada > this.ajudaEm) ? this.gesto() : null;
    if (g) this.p.mao(g.de, g.ate); else this.p.mao(null);
    return anda;
  }
  acaba(): void { this.ela.larga(); this.turma.forEach((a) => a.larga()); }
}

/* ---------- peças que vários joguinhos usam ---------- */
/** Mesa redonda de madeira, com o tampo na altura `h`. */
export function mesinha(o: Obra, h = 0.5, rx = 1.5, rz = rx, cor = 0xeabb80): void {
  o.cor(cor, 0.7, 'madeira').geo(new THREE.LatheGeometry([[0, 0], [1.42, 0], [1.5, 0.035], [1.52, 0.075], [1.5, 0.115], [1.45, 0.13], [0, 0.13]].map(([a, b]) => new THREE.Vector2(a / 1.52, b)), 56), new THREE.Matrix4().makeScale(rx, 1, rz).setPosition(0, h - 0.13, 0));
  o.cor(0xb57d43, 0.8, 'madeira');
  for (const a of [0.8, 2.35, 3.9, 5.5]) o.tubo(0.1, 0.075, h - 0.1, Math.cos(a) * rx * 0.74, 0, Math.sin(a) * rz * 0.74);
}
/** Mesa comprida, de tábuas. */
export function mesona(o: Obra, w: number, d: number, h = 0.5, cor = 0xeabb80): void {
  o.cor(cor, 0.7, 'madeira').cubo(w, 0.12, d, 0, h - 0.12, 0, 0, 0, 0, 0.05);
  o.cor(0xb57d43, 0.8, 'madeira');
  for (const x of [-1, 1]) for (const z of [-1, 1]) o.cubo(0.13, h - 0.1, 0.13, x * (w / 2 - 0.16), 0, z * (d / 2 - 0.14), 0, 0, 0, 0.03);
}
const letras = new Map<string, THREE.CanvasTexture>();
/** Um texto desenhado com a letra gordinha do jogo. */
export function escrito(t: string, cor = '#4a2a18', fundo = '', w = 256, h = 256, tam = 0): THREE.CanvasTexture {
  const chave = [t, cor, fundo, w, h, tam].join('|');
  const pronto = letras.get(chave);
  if (pronto) return pronto;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  if (fundo) { x.fillStyle = fundo; x.fillRect(0, 0, w, h); }
  let k = tam || h * 0.74;
  x.font = `400 ${k}px 'Lilita One', sans-serif`;
  const l = x.measureText(t).width;
  if (l > w * 0.88) { k *= (w * 0.88) / l; x.font = `400 ${k}px 'Lilita One', sans-serif`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(t, w / 2, h / 2 + k * 0.04);
  const q = new THREE.CanvasTexture(c);
  q.colorSpace = THREE.SRGBColorSpace;
  q.anisotropy = 4;
  if (letras.size > 160) { const a = letras.keys().next().value!; letras.get(a)!.dispose(); letras.delete(a); }
  letras.set(chave, q);
  return q;
}
/** Plaquinha só com o texto (fundo transparente), para colar numa peça. */
export function etiqueta(t: string, w: number, h: number, cor = '#4a2a18'): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: escrito(t, cor, '', Math.round((256 * w) / h), 256), transparent: true, depthWrite: false, toneMapped: false }));
  m.userData.muda = (q: string) => { m.material.map = escrito(q, cor, '', Math.round((256 * w) / h), 256); };
  return m;
}
/** Placa de madeira com pé, para mostrar o que pedir. Devolve o grupo; `escreve` troca o texto. */
export function placa(w: number, h: number, pe = 0.5): THREE.Group & { userData: { escreve(t: string): void; meio: THREE.Vector3 } } {
  const o = new Obra();
  o.cor(0xa8703c, 0.8, 'madeira').cubo(0.1, pe + 0.1, 0.08, -w * 0.3, 0, -0.05).cubo(0.1, pe + 0.1, 0.08, w * 0.3, 0, -0.05).cubo(w, h, 0.1, 0, pe, 0, 0, 0, 0, 0.05);
  o.cor(0xfff3d8, 0.9).cubo(w - 0.14, h - 0.14, 0.03, 0, pe + 0.07, 0.05, 0, 0, 0, 0.012);
  const g = o.fecha();
  const e = etiqueta(' ', w - 0.18, h - 0.18);
  e.position.set(0, pe + h / 2, 0.07);
  g.add(e);
  g.userData.escreve = e.userData.muda;
  g.userData.meio = v3(0, pe + h / 2, 0.08);
  return g as never;
}

/** Cubo de madeira pintada com uma letra (ou número) na frente. O pé fica em y = 0. */
export function cubinho(t: string, cor: number, tam = 0.48, tinta = cor === CORES6[2] ? '#6b3a14' : '#ffffff'): THREE.Group {
  const o = new Obra();
  o.cor(cor, 0.5).cubo(tam, tam, tam, 0, 0, 0, 0, 0, 0, tam * 0.14);
  const g = o.fecha();
  const e = etiqueta(t, tam * 0.84, tam * 0.84, tinta);
  e.position.set(0, tam / 2, tam / 2 + 0.006);
  g.add(e);
  return g;
}

/* ---------- quadro grande na parede: para os joguinhos de quadradinhos ---------- */
/** Meio, tamanho e distância do quadro; ela e o amigo ficam embaixo, na frente dele. */
export const QUADRO = { y: 2.93, z: -1.3, l: 3.28, a: 2.98 };
export const vistaQuadro = () => ({ alvo: v3(0, 2.62, -0.6), l: 3.6, a: 5.3, de: v3(0, 0.1, 1) });
export const NO_QUADRO: [number, number, number] = [-1.0, -0.1, 0.35];
export const amigoNoQuadro = (f: number): [Quem, number, number, number, number][] => [[VIZINHOS[f % 4], 1.05, -0.15, -0.35, 0.72]];
/** Põe a moldura e o fundo pintado. */
export function quadro(r: Rodada, moldura: number, pinta: (x: CanvasRenderingContext2D, l: number, a: number) => void): void {
  r.obra((o) => { o.cor(moldura, 0.8, 'madeira').cubo(QUADRO.l + 0.22, QUADRO.a + 0.22, 0.12, 0, QUADRO.y - QUADRO.a / 2 - 0.11, QUADRO.z - 0.16, 0, 0, 0, 0.09); });
  const c = document.createElement('canvas'); c.width = 256; c.height = 232;
  pinta(c.getContext('2d')!, 256, 232);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  r.poe(new THREE.Mesh(new THREE.PlaneGeometry(QUADRO.l, QUADRO.a), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), 0, QUADRO.y, QUADRO.z - 0.09);
}
/** Fundo em degradê com bolinhas claras. */
export const degrade = (...cores: string[]) => (x: CanvasRenderingContext2D, l: number, a: number): void => {
  const g = x.createLinearGradient(0, 0, 0, a);
  cores.forEach((c, i) => g.addColorStop(i / Math.max(1, cores.length - 1), c));
  x.fillStyle = g; x.fillRect(0, 0, l, a);
};
/** Material simples e colorido, um por cor, para peças que mudam de forma durante o jogo. */
const lisos = new Map<number, THREE.MeshStandardMaterial>();
export const liso = (cor: number): THREE.MeshStandardMaterial => { let m = lisos.get(cor); if (!m) { m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.45 }); lisos.set(cor, m); } return m; };
