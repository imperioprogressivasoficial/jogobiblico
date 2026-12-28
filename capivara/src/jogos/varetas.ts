/** Pega-varetas: um monte de varetas de madeira que se apoiam de verdade umas nas outras. Tira a que está solta; a presa faz o monte balançar. */
import * as THREE from 'three';
import { sombreia } from '../cenarios';
import { Ator, escalaDela, puxa, suave } from './ator';
import type { Dedo, Jogo, Palco, Partida } from './nucleo';
import { mat } from './terreiro';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
/** Cor, pontos e nome de cada tipo de vareta. */
export const CORES = [
  { cor: 0xf5bf2e, pontos: 1, tinta: '#ffd23f' }, { cor: 0x4fa64a, pontos: 2, tinta: '#8be07f' }, { cor: 0x3b86cf, pontos: 3, tinta: '#7cc4ff' }, { cor: 0xd8483f, pontos: 5, tinta: '#ff8d80' }, { cor: 0x3a302c, pontos: 10, tinta: '#ffffff' },
];
const QUANTAS = [[7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13], [13, 13, 14, 14, 15, 15, 16, 16, 17, 17, 18, 19], [18, 18, 19, 20, 20, 21, 22, 22, 23, 24, 25, 26]];
/** Vezes que a pilha pode balançar e ainda valer três e duas estrelas. */
const CAPRICHO = [[1, 4], [0, 3], [0, 2]];
const L = 2.0;
const R = 0.036;
const MESA = 0.5;
type Quem = 'ovelha' | 'coelho' | 'leao' | 'jumento';
const VIZINHO: Quem[] = ['ovelha', 'coelho', 'leao', 'jumento', 'coelho', 'leao'];

export interface Vareta {
  o: THREE.Group; tipo: number; x: number; z: number; ang: number; fora: boolean;
  /** Altura do meio e inclinação em repouso; e as de agora, com a mola. */
  h: number; m: number; ha: number; ma: number; vh: number; vm: number;
  /** Quem a segura (índices) e quanto foi erguida. */
  apoio: number[]; ergue: number; giro: number; vg: number; pega: number;
}

/** Vareta torneada, de pontas finas na cor da madeira. */
function forma(cor: number): THREE.BufferGeometry {
  const p = [[0, -L / 2], [0.008, -L / 2 + 0.004], [R * 0.72, -L / 2 + 0.13], [R, -L / 2 + 0.24], [R, -L / 2 + 0.3], [R, 0], [R, L / 2 - 0.3], [R, L / 2 - 0.24], [R * 0.72, L / 2 - 0.13], [0.008, L / 2 - 0.004], [0, L / 2]];
  const g = new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const pos = g.getAttribute('position');
  const cores = new Float32Array(pos.count * 3);
  const [a, b] = [new THREE.Color(cor), new THREE.Color(0xe7bd84)];
  for (let i = 0; i < pos.count; i++) (Math.abs(pos.getY(i)) > L / 2 - 0.27 ? b : a).toArray(cores, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  g.rotateZ(-Math.PI / 2);
  return g;
}
const formas: THREE.BufferGeometry[] = [];
function vareta(tipo: number): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.Mesh((formas[tipo] ??= forma(CORES[tipo].cor)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, emissive: 0xffffff, emissiveIntensity: 0 }));
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return g;
}
function copo(cor: number): THREE.Group {
  const g = new THREE.Group();
  const p = [[0, 0], [0.15, 0], [0.165, 0.02], [0.2, 0.4], [0.205, 0.42], [0.19, 0.42], [0.16, 0.05], [0, 0.04]];
  const m = new THREE.Mesh(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 32), sombreia(mat(0xc58a4c, 0.8), 'madeira'));
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.194, 0.187, 0.075, 32, 1, true), mat(cor, 0.6));
  faixa.position.y = 0.25;
  m.castShadow = faixa.castShadow = m.receiveShadow = true;
  g.add(m, faixa);
  return g;
}
function mesa(): THREE.Group {
  const g = new THREE.Group();
  const p = [[0, 0], [1.42, 0], [1.5, 0.035], [1.52, 0.075], [1.5, 0.115], [1.45, 0.13], [0, 0.13]];
  // o veio da madeira corre deitado no tampo
  const tampo = new THREE.Mesh(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 64).rotateX(Math.PI / 2).translate(0, 4, 0), sombreia(mat(0xeabb80, 0.7), 'madeira'));
  tampo.rotation.x = -Math.PI / 2;
  tampo.position.set(0, MESA - 0.13, 4);
  g.add(tampo);
  for (const a of [0.8, 2.35, 3.9, 5.5]) {
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, MESA - 0.1, 18), sombreia(mat(0xb57d43, 0.8), 'madeira'));
    pe.position.set(Math.cos(a) * 1.12, (MESA - 0.1) / 2, Math.sin(a) * 1.12);
    g.add(pe);
  }
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
}

/** Apoia cada vareta, de baixo para cima, sobre a mesa e as que estão debaixo dela: é a corda mais baixa que passa por cima de tudo que cruza. */
export function assenta(vs: Vareta[]): void {
  vs.forEach((v, i) => {
    if (v.fora) return;
    const pts: [number, number, number][] = [[-L / 2, 0, -1], [L / 2, 0, -1]];
    const [dx, dz] = [Math.cos(v.ang), -Math.sin(v.ang)];
    for (let j = 0; j < i; j++) {
      const w = vs[j];
      if (w.fora) continue;
      const [ex, ez] = [Math.cos(w.ang), -Math.sin(w.ang)];
      const det = ex * dz - dx * ez;
      if (Math.abs(det) < 0.02) continue;
      const [bx, bz] = [w.x - v.x, w.z - v.z];
      const s = (ex * bz - ez * bx) / det;
      const t = (dx * bz - dz * bx) / det;
      if (Math.abs(s) < L / 2 - 0.02 && Math.abs(t) < L / 2 - 0.02) pts.push([s, w.h + w.ergue + w.m * t + R * 2, j]);
    }
    // o casco de cima no meio da vareta: os dois apoios, um de cada lado
    let melhor = -1;
    let par: [number, number, number][] = [];
    for (const a of pts) for (const b of pts) {
      if (a[0] >= 0 || b[0] < 0) continue;
      const h = a[1] + ((b[1] - a[1]) * -a[0]) / (b[0] - a[0]);
      if (h > melhor) { melhor = h; par = [a, b]; }
    }
    v.h = melhor;
    v.m = (par[1][1] - par[0][1]) / (par[1][0] - par[0][0]);
    v.apoio = par.map((q) => q[2]).filter((q) => q >= 0);
  });
}

export const varetas: Jogo = {
  id: 'varetas', tipo: 'pensar', abre: 7, nome: 'Pega-varetas', foco: 12, icone: 'j_varetas', cria: (p) => new Monte(p),
  objeto: () => { const g = new THREE.Group(); [3, 0, 2, 1].forEach((t, i) => { const v = vareta(t); v.children[0].scale.set(1, 3, 3); v.rotation.z = 0.25 + i * 0.72; v.position.z = i * 0.16; g.add(v); }); return g; },
};

export class Monte implements Partida {
  readonly vs: Vareta[] = [];
  estado: 'segura' | 'cai' | 'escolhe' | 'mexe' | 'amigo' | 'festa' = 'segura';
  tiradas = 0;
  mexidas = 0;
  private readonly ela: Ator;
  private readonly amigo: Ator;
  private readonly outro: Ator | null = null;
  private readonly copos: { o: THREE.Group; n: number }[];
  private voando: { v: Vareta; t: number; de: THREE.Vector3; q: THREE.Quaternion; para: THREE.Vector3; qp: THREE.Quaternion; dela: boolean }[] = [];
  private sobre: Vareta | null = null;
  private presa: Vareta | null = null;
  private t = 0;
  private parada = 0;
  private dica = 0;
  private alcanca = 0;
  private vez = 0;
  private festa = 0;
  /** Onde ela segura o feixe. */
  private readonly punho = v3(0.1, 1.1, -1);

  constructor(readonly p: Palco) {
    const { m, nivel, fase } = p;
    p.grupo.add(mesa());
    const n = QUANTAS[nivel][fase];
    const tipos = Array.from({ length: n }, (_, i) => (i === 0 ? 4 : i % 7 === 1 || i % 11 === 5 ? 3 : i % 4 === 2 ? 2 : i % 3 === 0 ? 1 : 0)).sort(() => Math.random() - 0.5);
    tipos.forEach((tipo) => {
      const o = vareta(tipo);
      p.grupo.add(o);
      this.vs.push({ o, tipo, x: 0, z: 0, ang: 0, fora: false, h: 0, m: 0, ha: 0, ma: 0, vh: 0, vm: 0, apoio: [], ergue: 0, giro: 0, vg: 0, pega: 0 });
    });
    this.espalha([3, 3, 2][nivel], [0.42, 0.36, 0.34][nivel]);
    this.vs.forEach((v) => { v.ha = v.h; v.ma = v.m; });
    this.ela = new Ator(m.capi, escalaDela(m.capi, 0.92), true).poe(-0.42, -2.02, 0.1);
    const c = m.turma.get(VIZINHO[fase % 6])!;
    c.raiz.visible = true; c.humor = 'feliz';
    this.amigo = new Ator(c, 0.8).poe(1.18, -1.96, -0.25);
    if (nivel === 0 || fase > 2) { const q = m.turma.get(VIZINHO[(fase + 1) % 4])!; if (q !== c) { q.raiz.visible = true; q.humor = 'feliz'; this.outro = new Ator(q, 0.6).poe(-1.42, -1.35, 0.5); } }
    this.ela.pose = (q) => {
      const a = this.alcanca;
      // um braço segura o feixe (ou alcança a vareta); o outro acompanha
      if (a > 0.01) { q.braco(1, 1.05 * a, 1.0 * a, 0.1 * a); q.mao(1, 0.35 * a, 0.1 * a); q.braco(-1, 0.3 * a, 0.7 * a, 0.35 * a); q.mao(-1, 0.3 * a, 0.35 * a); }
      q.gira('peito', 0.14 * a + 0.05, 0, 0);
    };
    this.amigo.pose = (q) => { const a = this.vez; q.braco(-1, 0.4 * a, 1.2 * a, 0.3 * a); q.mao(-1, 0.3 * a, 0.2 * a); q.gira('peito', 0.16 * a, 0.2 * a, 0); };
    this.copos = [[-1.13, -0.62, 0xe86a92], [1.13, -0.62, 0x4a9ad0]].map(([x, z, cor]) => { const o = copo(cor); o.position.set(x, MESA, z); p.grupo.add(o); return { o, n: 0 }; });
    if (nivel === 0) this.copos[1].o.visible = false;
    p.meta(0, n);
    p.fala('j_varetas');
    this.feixe(0);
  }
  /** Joga as varetas de vários jeitos e fica com um que já comece com pelo menos `soltas` livres. */
  private espalha(soltas: number, raio: number): void {
    let melhor: { q: [number, number, number][]; n: number } | null = null;
    const poe = (q: [number, number, number][]) => { this.vs.forEach((v, i) => { [v.x, v.z, v.ang] = q[i]; }); assenta(this.vs); };
    for (let k = 0; k < 60 && (melhor?.n ?? 0) < soltas; k++) {
      const giro = Math.random() * Math.PI;
      // ângulos bem espalhados, para as pontas aparecerem
      const q = this.vs.map((_, i): [number, number, number] => { const [r, a] = [Math.sqrt(Math.random()) * raio, Math.random() * 6.28]; return [Math.cos(a) * r, 0.26 + Math.sin(a) * r, (((giro + i * 2.39996 + acaso(-0.3, 0.3)) % Math.PI) + Math.PI) % Math.PI]; });
      poe(q);
      const n = this.livres.length;
      if (!melhor || n > melhor.n) melhor = { q, n };
    }
    poe(melhor!.q);
  }
  vista() { return { alvo: v3(0, 0.62, -0.5), l: 3.2, a: 3.9, de: v3(0, 1.02, 1) }; }
  /** Uma vareta está solta quando nenhuma outra se apoia nela. */
  solta(v: Vareta): boolean { const i = this.vs.indexOf(v); return !v.fora && !this.vs.some((w) => !w.fora && w.apoio.includes(i)); }
  get livres(): Vareta[] { return this.vs.filter((v) => this.solta(v)); }

  dedo(tipo: string, d: Dedo): void {
    if (this.estado !== 'escolhe') { this.sobre = null; return; }
    if (tipo !== 'sobe') { if (d.apertado) { const a = this.sobre; this.sobre = this.perto(d.x, d.y); if (this.sobre && this.sobre !== a) this.p.m.som.fx('mole1', 0.12, 1.7); } return; }
    const v = this.sobre;
    this.sobre = null;
    if (v) this.escolhe(v);
  }
  /** A vareta mais perto do dedo; no empate, a que está por cima. */
  private perto(x: number, y: number): Vareta | null {
    let melhor: Vareta | null = null;
    let dm = [70, 46, 40][this.p.nivel];
    for (const v of this.vs) {
      if (v.fora) continue;
      const [a, b] = [-1, 1].map((l) => this.p.tela(v3((l * L) / 2, 0, 0).applyMatrix4(v.o.matrixWorld)));
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const t = THREE.MathUtils.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const alto = v.h + v.m * (t - 0.5) * L;
      const e = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) - alto * 22 - (this.p.nivel === 0 && this.solta(v) ? 12 : 0);
      if (e < dm) { dm = e; melhor = v; }
    }
    return melhor;
  }
  /** Tenta tirar: se está solta, sai; se está presa, o monte balança. */
  escolhe(v: Vareta): void {
    this.parada = this.dica = 0;
    const { p } = this;
    if (this.solta(v)) {
      this.tira(v, true);
      const c = CORES[v.tipo];
      p.ganha(c.pontos, v.o.position.clone(), c.tinta);
      p.m.som.sino([523, 587, 659, 784, 1047][v.tipo]);
      if (v.tipo === 4) { p.fala('j_preta'); p.m.brilhos(8); this.dica = 4; } else if (this.tiradas === 3) p.fala('j_cuidado');
      return;
    }
    this.mexidas++;
    this.presa = v;
    this.estado = 'mexe';
    this.t = 0;
    p.m.som.fx('mole2', 0.4, 1.4); p.m.som.cuic();
    p.fala(['j_presa', 'j_presa2'][this.mexidas % 2]);
    this.outro?.c.agir('comemora');
  }
  private tira(v: Vareta, dela: boolean): void {
    v.fora = true;
    this.tiradas++;
    const c = this.copos[dela ? 0 : 1];
    const [a, i] = [c.n * 2.4, Math.min(1, c.n / 14)];
    c.n++;
    const para = c.o.position.clone().add(v3(Math.cos(a) * 0.09, 0.5, Math.sin(a) * 0.09));
    const dir = v3(Math.cos(a) * (0.22 + i * 0.12), 1, Math.sin(a) * (0.22 + i * 0.12)).normalize();
    this.voando.push({ v, t: 0, de: v.o.position.clone(), q: v.o.quaternion.clone(), para, qp: new THREE.Quaternion().setFromUnitVectors(v3(1, 0, 0), dir), dela });
    assenta(this.vs);
    this.p.meta(this.tiradas, this.vs.length);
  }

  passo(dt: number): number {
    const { p, ela, amigo } = this;
    const { m, nivel } = p;
    const { som } = m;
    const antes = this.t;
    this.t += dt;
    const passou = (q: number) => antes < q && this.t >= q;
    const anda = ela.passo(dt);
    amigo.passo(dt);
    this.outro?.passo(dt);

    if (this.estado === 'segura') {
      this.alcanca += (1 - this.alcanca) * puxa(dt, 7);
      ela.c.raiz.updateMatrixWorld(true);
      ela.c.pontoMao(1, this.punho);
      this.feixe(0);
      if (this.t > 1.5) { this.estado = 'cai'; this.t = 0; som.fx('sopro', 0.25, 1.4); }
    } else if (this.estado === 'cai') {
      this.alcanca += -this.alcanca * puxa(dt, 5);
      this.feixe(this.t);
      for (const q of [0.42, 0.52, 0.6, 0.7]) if (passou(q)) som.fx(q < 0.6 ? 'mole2' : 'mole1', 0.4, acaso(1.3, 1.7));
      if (this.t > 0.95) { this.estado = 'escolhe'; this.parada = 0; if (p.primeira) p.fala('j_solta'); }
    } else this.move(dt);

    if (this.estado === 'escolhe') {
      this.parada += dt;
      if (this.tiradas >= this.vs.length && !this.voando.length) { this.estado = 'festa'; som.festa(); p.fala('j_var_fim'); }
    }
    if (this.estado === 'mexe') {
      const v = this.presa!;
      v.ergue = 0.13 * suave(0, 0.22, this.t) * (1 - suave(0.45, 0.62, this.t)) * (1 + 0.25 * Math.sin(this.t * 30));
      if (passou(0.1)) this.vs.forEach((w) => { if (!w.fora && w !== v) w.vg += acaso(-1, 1) * (this.apoiada(w, v) ? 1.5 : 0.25); });
      if (passou(0.55)) som.fx('mole1', 0.4, 1.3);
      assenta(this.vs);
      if (this.t > 1) { v.ergue = 0; assenta(this.vs); this.presa = null; this.t = 0; this.estado = nivel ? 'amigo' : 'escolhe'; if (nivel) p.fala('j_vez', VIZINHO[p.fase % 6]); else this.dica = 3; }
    } else if (this.estado === 'amigo') {
      // quem mexe passa a vez: o amigo tira uma
      this.vez += ((this.t > 0.3 && this.t < 1.5 ? 1 : 0) - this.vez) * puxa(dt, 8);
      if (passou(0.95)) { const l = this.livres.sort((a, b) => CORES[a.tipo].pontos - CORES[b.tipo].pontos); this.tira(l[0], false); som.sino(440); }
      if (this.t > 1.9) { this.vez = 0; this.t = 0; this.estado = 'escolhe'; this.parada = 0; amigo.c.agir('palmas'); }
    } else this.vez += -this.vez * puxa(dt, 8);

    for (let i = this.voando.length - 1; i >= 0; i--) {
      const f = this.voando[i];
      f.t += dt;
      const { o } = f.v;
      // sobe devagarinho, sem encostar em ninguém, e vai para o copo
      const a = suave(0, 0.3, f.t);
      const b = suave(0.24, 0.8, f.t);
      o.position.copy(f.de).add(v3(0, 0.55 * a, 0)).lerp(f.para.clone().add(v3(0, 0.75 * (1 - suave(0.72, 0.95, f.t)), 0)), b);
      o.quaternion.slerpQuaternions(f.q, f.qp, b);
      o.scale.setScalar(1 - 0.52 * b);
      if (f.dela) this.alcanca = Math.max(this.alcanca, Math.sin(Math.min(1, f.t / 0.9) * Math.PI) * 0.8);
      if (f.t >= 0.95) { this.voando.splice(i, 1); o.position.copy(f.para); som.fx('mole1', 0.4, 1.6); }
    }
    if (this.estado !== 'segura' && this.estado !== 'cai' && !this.voando.length) this.alcanca += -this.alcanca * puxa(dt, 6);
    this.acende(dt);
    if (this.estado === 'festa') this.comemora(dt);
    // o sorriso acompanha a vareta que o dedo está escolhendo
    const alvo = this.sobre ?? this.presa;
    p.olhar.set(alvo ? THREE.MathUtils.clamp((alvo.x + 0.4) * 0.8, -0.8, 0.8) : 0.15, this.estado === 'festa' ? 0.3 : -0.35);
    amigo.c.olhar.set(-0.3, this.estado === 'festa' ? 0.2 : -0.45);
    m.capi.abrirBoca(this.estado === 'mexe' && this.t < 0.8 ? 0.7 : 0);
    if (p.primeira && !this.tiradas && this.estado === 'escolhe' && this.livres.length) { const v = this.livres[this.livres.length - 1]; p.mao(v.o.position.clone().add(v3(0, 0, 0.05))); } else p.mao(null);
    return anda;
  }
  /** `w` está em cima de `v`, direto ou por outras? */
  private apoiada(w: Vareta, v: Vareta): boolean { return w.apoio.some((i) => this.vs[i] === v || (this.vs[i] !== w && this.apoiada(this.vs[i], v))); }
  private poe(v: Vareta, h: number, m: number, giro: number): void {
    v.o.position.set(v.x, MESA + R + h, v.z);
    v.o.rotation.set(0, v.ang + giro, Math.atan(m), 'YZX');
  }
  /** Assenta com mola curta: sobe, desce e para. */
  private move(dt: number): void {
    const n = Math.max(1, Math.ceil(dt / 0.012));
    const d = dt / n;
    for (const v of this.vs) {
      if (v.fora) continue;
      const h = v.h + v.ergue;
      for (let i = 0; i < n; i++) {
        v.vh += ((h - v.ha) * 520 - v.vh * 34) * d; v.ha += v.vh * d;
        v.vm += ((v.m - v.ma) * 520 - v.vm * 34) * d; v.ma += v.vm * d;
        v.vg += (-v.giro * 260 - v.vg * 14) * d; v.giro += v.vg * d;
      }
      this.poe(v, v.ha, v.ma, v.giro);
    }
  }
  /** O feixe em pé nas patas dela, que se abre e cai. */
  private feixe(t: number): void {
    const n = this.vs.length;
    this.vs.forEach((v, i) => {
      const a = i * 2.39996;
      const r = 0.036 * Math.sqrt(i) * 0.9;
      const de = v3(this.punho.x + 0.03 + Math.cos(a) * r, MESA + L / 2 + 0.05, this.punho.z + 0.18 + Math.sin(a) * r);
      this.poe(v, v.h, v.m, 0);
      const [p, q] = [v.o.position.clone(), v.o.quaternion.clone()];
      const lado = Math.cos(v.ang) * Math.cos(a) - Math.sin(v.ang) * Math.sin(a) >= 0 ? 1 : -1;
      const em = new THREE.Quaternion().setFromUnitVectors(v3(1, 0, 0), v3(Math.cos(a) * r * 0.8, lado, Math.sin(a) * r * 0.8).normalize());
      const u = THREE.MathUtils.clamp((t - (i / n) * 0.22) / 0.5, 0, 1);
      const k = u * u * (1.6 - 0.6 * u);
      const quica = u >= 1 ? 0 : Math.sin(Math.min(1, u) * Math.PI) * 0.1;
      v.o.position.lerpVectors(de, p, k).add(v3(0, quica, 0));
      v.o.quaternion.slerpQuaternions(em, q, k);
      v.ha = v.h; v.ma = v.m; v.vh = v.vm = 0;
    });
  }
  private acende(dt: number): void {
    const { nivel } = this.p;
    this.dica = Math.max(0, this.dica - dt);
    const espera = [4, 10, 1e9][nivel];
    const mostra = this.estado === 'escolhe' && (this.dica > 0 || this.parada > espera);
    const pulsa = 0.13 + 0.12 * Math.sin(this.p.t * 6);
    for (const v of this.vs) {
      const k = (v.o.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
      const alvo = v.fora ? 0 : v === this.sobre ? 0.42 : v === this.presa ? 0.2 : mostra && this.solta(v) ? pulsa : 0;
      k.emissiveIntensity += (alvo - k.emissiveIntensity) * puxa(dt, 14);
      v.pega += ((v === this.sobre ? 1 : 0) - v.pega) * puxa(dt, 16);
      v.o.children[0].scale.set(1, 1 + v.pega * 0.45, 1 + v.pega * 0.45);
    }
  }
  private comemora(dt: number): void {
    const antes = this.festa;
    this.festa += dt;
    const passou = (q: number) => antes < q && this.festa >= q;
    if (passou(0.15)) { this.p.m.brilhos(12); this.p.m.coracoes(6); this.p.m.capi.agir('comemora'); this.amigo.c.agir('comemora'); this.outro?.c.agir('comemora'); }
    if (passou(2.3)) { const [a, b] = CAPRICHO[this.p.nivel]; this.p.fim(this.mexidas <= a ? 3 : this.mexidas <= b ? 2 : 1); }
  }
  acaba(): void { this.ela.larga(); this.amigo.larga(); this.outro?.larga(); }
}
