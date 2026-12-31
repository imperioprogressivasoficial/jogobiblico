import * as THREE from 'three';

/** Animações curtas, por cima do jeito normal dela. */
export type Ato = 'danca' | 'gira' | 'palmas' | 'espreguica' | 'boceja' | 'coca' | 'olha' | 'comemora' | 'bebe' | 'abraca' | 'forca' | 'ruge';
export const DURA: Record<Ato, number> = { danca: 4.5, gira: 1.25, palmas: 2.0, espreguica: 2.9, boceja: 2.5, coca: 2.0, olha: 3.2, comemora: 1.9, bebe: 4.4, abraca: 3.4, forca: 1.5, ruge: 1.7 };
/** Salto: agacha, sobe, cai. */
export const SALTO = { agacha: 0.13, ar: 0.44 };

/** O que ela está fazendo agora (0 a 1), para montar a pose. */
export interface Fazendo {
  olharX: number; olharY: number; andando: number; triste: number; dorme: number; feliz: number; reza: number; joelho: number; medo: number; raiva: number; carinho: number; aceno: number; recusa: number;
  fala: number; mastiga: number; pede: number; sentada: number; ato: { nome: Ato; t: number } | null; salto: number; tam: number;
}

/** Quem dirige o corpo num joguinho: soma giros nas juntas depois da pose normal. Com `ja`, entra direto, sem a mola. */
export interface Pose {
  gira(j: Junta, x: number, y: number, z: number, ja?: boolean): void;
  braco(lado: 1 | -1, sobe: number, frente: number, gira?: number, ja?: boolean): void;
  mao(lado: 1 | -1, sobe: number, dentro: number, ja?: boolean): void;
  move(c: Extra, q: number, ja?: boolean): void;
  /** Cala o balanço normal dos braços (0 a 1). */
  cala(q: number): void;
}

const suave = (a: number, b: number, x: number) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const entre = (a: number, b: number, x: number) => Math.min(b, Math.max(a, x));
/** A marcha de cada velocidade (em corpos por segundo): cadência, parte da passada com o pé no chão e tamanho do passo. O pé recua no chão tanto quanto o corpo avança, por isso não patina. */
export function marcha(v: number): { cadencia: number; apoio: number; passo: number } {
  const cadencia = entre(7.5, 18, 6.5 + 3.4 * v) + entre(0, 2, v - 4);
  const apoio = entre(0.2, 0.6, 0.62 - 0.07 * v);
  return { cadencia, apoio, passo: Math.min(0.27, (apoio * Math.PI * v) / cadencia) };
}
/** Onde está o pé nesta parte da passada (0 a 1): para a frente (-1 a 1) e para cima (0 a 1). No chão recua por igual; no ar volta em arco, já com a velocidade do chão ao pisar. */
export function pisada(q: number, apoio: number): [number, number] {
  const ar = 1 - apoio;
  const u = (((q - 0.25 + ar / 2) % 1) + 1) % 1;
  if (u >= ar) return [1 - (2 * (u - ar)) / apoio, 0];
  const h = u / ar;
  const m = Math.max(-2.4, (-2 * ar) / apoio);
  return [2 * h * h * (3 - 2 * h) - 1 + m * h * (2 * h - 1) * (h - 1), Math.sin(h * Math.PI)];
}
/** Os canais: três giros por junta, mais o quadril, a altura e o amassar e esticar. */
const JUNTAS = ['corpo', 'peito', 'cabeca', 'orE', 'orD', 'brE', 'brD', 'anE', 'anD', 'peE', 'peD'] as const;
type Junta = (typeof JUNTAS)[number];
const EXTRA = ['qx', 'qy', 'estica', 'passoEy', 'passoEz', 'passoDy', 'passoDz'] as const;
type Extra = (typeof EXTRA)[number];
/** Mola de cada parte: rapidez e quanto ela balança depois de parar (menor balança mais). */
const MOLAS: Record<Junta, [number, number]> = {
  corpo: [16, 0.8], peito: [13, 0.52], cabeca: [14, 0.5], orE: [19, 0.2], orD: [17, 0.2], brE: [13, 0.5], brD: [12, 0.5], anE: [12, 0.36], anD: [11, 0.36], peE: [24, 0.8], peD: [24, 0.8],
};
const MOLA_EXTRA: Record<Extra, [number, number]> = { qx: [13, 0.6], qy: [16, 0.5], estica: [19, 0.27], passoEy: [28, 0.85], passoEz: [28, 0.85], passoDy: [28, 0.85], passoDz: [28, 0.85] };
/** Os braços foram esculpidos abertos; este giro deixa caídos ao lado do corpo. */
const SOLTO = -0.72;
const N = JUNTAS.length * 3 + EXTRA.length;
const onde = Object.fromEntries(JUNTAS.map((j, i) => [j, i * 3])) as Record<Junta, number>;
const canal = Object.fromEntries(EXTRA.map((j, i) => [j, JUNTAS.length * 3 + i])) as Record<Extra, number>;

/** Cabeça e tronco como ovos (centro e raios, a partir do osso de cada um): a mão escorrega por fora deles. */
const CABECA = { c: new THREE.Vector3(0, 0.26, 0.08), r: new THREE.Vector3(0.63, 0.49, 0.65) };
const TRONCO = { c: new THREE.Vector3(0, 0.14, 0), r: new THREE.Vector3(0.62, 0.6, 0.56) };
const PALMA = new THREE.Vector3(0.249, -0.167, 0.132);
const [M, DE, PARA] = [0, 1, 2].map(() => new THREE.Vector3());
const [GIRO, VOLTA] = [new THREE.Quaternion(), new THREE.Quaternion()];
/** Se o ponto está dentro do ovo, leva até a casca. */
function fora(p: THREE.Vector3, ovo: typeof CABECA): boolean {
  p.sub(ovo.c).divide(ovo.r);
  const d = p.length();
  if (d < 1) p.multiplyScalar(1 / Math.max(d, 0.05));
  p.multiply(ovo.r).add(ovo.c);
  return d < 1;
}

const LIMITES: Record<number, [number, number]> = { [onde.brE + 2]: [1, -0.84], [onde.brD + 2]: [-1, -0.84], [onde.anE + 2]: [1, -0.1], [onde.anD + 2]: [-1, -0.1] };

/**
 * Move o esqueleto. Cada quadro monta a pose que ela quer (`alvo`), e cada junta vai até lá como mola:
 * ganha embalo, passa um pouco do ponto e assenta. O que é ritmado (passo, dança, palma) entra direto, por cima.
 */
export class Movimento {
  private alvo = new Float32Array(N);
  private x = new Float32Array(N);
  private v = new Float32Array(N);
  private rapido = new Float32Array(N);
  private doGesto = new Float32Array(N);
  private alvoGesto = new Float32Array(N);
  /** Quem manda nos braços (0 a 1): o aceno e o pulo passam na frente da dança; a dança passa na frente da conversa. */
  private cede = 0;
  private ocupa = 0;
  private antesAto: Fazendo['ato'] = null;
  private subia = 0;
  private t = Math.random() * 20;
  /** Compasso do respiro: vai somando, para ficar mais lento no sono sem dar um pulo. */
  private folego = this.t * 2.1;
  private fase = 0;
  /** Velocidade de verdade, sem o tremido de um quadro para o outro. */
  private vel = 0;
  private antesZ = 0;
  private antesX = 0;
  private antesY = 0;
  private saltava = false;
  private giro = 0;
  /** Avisa quem faz o som, no instante em que o corpo faz: pé no chão, palma, pulo, queda, gesto novo. */
  static soa: ((gesto: string, quem: string) => void) | null = null;
  quem = 'capi';
  private batia = 0;
  private acenava = false;
  /** Paradinha de verdade: nem respira nem troca o peso (na maquiagem, para o dedo da criança acertar o rosto). */
  quieta = false;
  /** Altura do pulo neste quadro. */
  altura = 0;
  /** Quanto a barriga enche de ar. */
  ar = 0;
  /** Pose extra dos joguinhos. */
  jeito: ((p: Pose) => void) | null = null;
  private readonly mexe: Pose = {
    gira: (j, x, y, z, ja) => this.gira(ja ? this.rapido : this.alvo, j, x, y, z),
    braco: (l, sobe, frente, gira = 0, ja = false) => this.braco(ja ? this.rapido : this.alvo, l, sobe, frente, gira),
    mao: (l, sobe, dentro, ja) => this.mao(ja ? this.rapido : this.alvo, l, sobe, dentro),
    move: (c, q, ja) => { (ja ? this.rapido : this.alvo)[canal[c]] += q; },
    cala: (q) => { for (let i = onde.brE; i < onde.peE; i++) { this.alvo[i] *= 1 - q; this.rapido[i] *= 1 - q; } },
  };

  private gira(m: Float32Array, j: Junta, x: number, y: number, z: number): void { const i = onde[j]; m[i] += x; m[i + 1] += y; m[i + 2] += z; }
  /** Braço e antebraço de um lado (1 = esquerdo dela), espelhando sozinho. */
  private braco(m: Float32Array, lado: 1 | -1, sobe: number, frente: number, gira = 0): void { this.gira(m, lado > 0 ? 'brE' : 'brD', -frente, -gira * lado, sobe * lado); }
  private mao(m: Float32Array, lado: 1 | -1, sobe: number, dentro: number): void { this.gira(m, lado > 0 ? 'anE' : 'anD', 0, -dentro * lado, sobe * lado); }
  /** Um tranco: caiu no chão, freou, levou susto. */
  tranco(q: number): void { this.v[canal.estica] -= q; }

  /** Vai direto para a pose, sem embalo (para fotos). */
  ja(f: Fazendo): void { this.pose(f, 0); this.x.set(this.alvo); this.v.fill(0); }

  passo(f: Fazendo, dt: number, velocidade: number): void {
    // no instante zero todos os balanços da pose estão no meio: as molas levam até lá devagar e ela para
    this.t = this.quieta ? 0 : this.t + dt * (f.dorme > 0.5 ? 0.6 : 1);
    const meia = Math.floor(this.fase / Math.PI);
    this.vel += (velocidade - this.vel) * (f.andando > 0.1 ? 1 - Math.exp(-dt * 22) : 1);
    if (f.andando > 0.02) this.fase += dt * marcha(this.vel).cadencia;
    if (f.andando > 0.3 && Math.floor(this.fase / Math.PI) !== meia) this.soa('passo');
    if (f.aceno > 0.3 !== this.acenava) { this.acenava = !this.acenava; if (this.acenava) this.soa('acena'); }
    this.pose(f, dt);
    const n = Math.max(1, Math.ceil(dt * 120));
    const h = dt / n;
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < N; i++) {
        const [w, z] = i < JUNTAS.length * 3 ? MOLAS[JUNTAS[Math.floor(i / 3)]] : MOLA_EXTRA[EXTRA[i - JUNTAS.length * 3]];
        this.v[i] += ((this.alvo[i] - this.x[i]) * w * w - 2 * z * w * this.v[i]) * h;
        this.x[i] += this.v[i] * h;
        // braço caindo bate no corpo e volta, não atravessa a barriga
        const lim = LIMITES[i];
        if (lim && this.x[i] * lim[0] < lim[1]) { this.x[i] = lim[1] * lim[0]; if (this.v[i] * lim[0] < 0) this.v[i] *= -0.25; }
      }
    }
  }

  private soa(gesto: string): void { Movimento.soa?.(gesto, this.quem); }
  /** Cada vez que o vaivém passa pelo meio: batida da dança, palma. */
  private bate(vai: number, gesto: string): void { const n = Math.floor(vai / Math.PI); if (n !== this.batia) this.soa(gesto); this.batia = n; }

  private pose(f: Fazendo, dt: number): void {
    const a = this.alvo.fill(0);
    const r = this.rapido.fill(0);
    const t = this.t;
    const acorda = 1 - f.dorme;
    const E = canal;
    const k = dt > 0 ? 1 - Math.exp(-dt * 12) : 1;
    this.cede += (Math.max(+(f.salto >= 0), f.aceno, f.reza) - this.cede) * k;
    this.ocupa += (+!!f.ato - this.ocupa) * k;

    /* parada: respira, troca o peso de um pé para o outro, olha em volta */
    const resp = Math.sin((this.folego = this.quieta ? 0 : this.folego + dt * (f.dorme > 0.5 ? 1.38 : 2.1)));
    const resp2 = Math.sin(t * 2.1 - 0.7);
    this.ar += (resp * (0.045 + 0.05 * f.dorme) - this.ar) * (dt > 0 ? 1 - Math.exp(-dt * 20) : 1);
    const peso = Math.tanh(2.2 * Math.sin(t * 0.62)) * acorda * (1 - f.andando) * (1 - f.sentada);
    a[E.qx] += peso * 0.035;
    this.gira(a, 'peito', -resp * 0.018, f.olharX * 0.14 * acorda, peso * 0.045);
    this.gira(a, 'cabeca', -f.olharY * 0.22 * acorda + resp2 * 0.018, f.olharX * 0.36 * acorda, -peso * 0.07 + Math.sin(t * 0.43) * 0.03);
    for (const l of [1, -1] as const) {
      this.braco(a, l, SOLTO + resp2 * 0.035 + peso * l * 0.04, 0.05 + Math.sin(t * 0.9 + l) * 0.04);
      this.mao(a, l, 0.06 + resp2 * 0.04, 0.22);
    }
    const tremor = Math.max(0, Math.sin(t * 0.9)) ** 24 * Math.sin(t * 34) * 0.22 * acorda;
    r[onde.orE + 2] += tremor;
    r[onde.orD + 2] -= Math.max(0, Math.sin(t * 0.7 + 2)) ** 24 * Math.sin(t * 31) * 0.22 * acorda;

    /* jeito */
    const murcha = Math.max(f.triste, f.dorme);
    this.gira(a, 'orE', 0, 0, -0.38 * murcha); this.gira(a, 'orD', 0, 0, 0.38 * murcha);
    this.gira(a, 'peito', 0.12 * f.triste + 0.09 * f.dorme + resp * 0.03 * f.dorme, 0, Math.sin(t * 1.1) * 0.03 * f.triste);
    this.gira(a, 'cabeca', 0.1 * f.triste + 0.24 * f.dorme + resp2 * 0.03 * f.dorme, 0, 0.17 * f.dorme);
    a[E.qy] -= 0.03 * f.triste + 0.02 * f.dorme;
    const pula = Math.abs(Math.sin(t * 3)) * f.feliz * acorda * (1 - f.andando) * (1 - f.sentada);
    r[E.qy] += pula * 0.025 - f.feliz * 0.012;
    for (const l of [1, -1] as const) this.braco(a, l, 0.12 * f.feliz * (0.5 + 0.5 * Math.sin(t * 3)), 0);

    /* andar: o pé pisa, o quadril passa por cima dele, os braços vão ao contrário */
    if (f.andando > 0.02) {
      const w = f.andando;
      const s = Math.sin(this.fase);
      const c = Math.cos(this.fase);
      const { apoio, passo } = marcha(this.vel);
      const [ez, ey] = pisada(this.fase / (Math.PI * 2), apoio);
      const [dz, dy] = pisada(this.fase / (Math.PI * 2) + 0.5, apoio);
      const pe = suave(0, 0.3, w); // o tamanho do passo já sai da velocidade: aqui só entra e sai
      // pisa com o calcanhar e sai com a ponta; o giro do quadril e o do pé já contam no passo
      r[E.passoEy] += pe * (ey * 0.13 + Math.max(0, -ez) * 0.024); r[E.passoEz] += pe * ez * (passo - 0.024) + w * c * 0.03;
      r[E.passoDy] += pe * (dy * 0.13 + Math.max(0, -dz) * 0.024); r[E.passoDz] += pe * dz * (passo - 0.024) - w * c * 0.03;
      this.gira(r, 'peE', w * (0.35 * ey - 0.12 * ez), 0, 0); this.gira(r, 'peD', w * (0.35 * dy - 0.12 * dz), 0, 0);
      r[E.qx] -= w * s * 0.05;
      r[E.qy] += w * (Math.abs(s) * 0.06 - 0.025);
      r[E.estica] += w * (Math.abs(s) - 0.6) * 0.045;
      this.gira(r, 'corpo', 0, w * c * 0.1, w * s * 0.03);
      this.gira(r, 'peito', 0, w * -c * 0.2, w * s * 0.1);
      this.gira(a, 'peito', 0.1 * w, 0, 0);
      this.gira(r, 'cabeca', w * Math.abs(c) * 0.05, w * c * 0.1, w * -s * 0.11);
      this.braco(r, 1, w * 0.08 * Math.abs(c), w * c * 0.62); this.braco(r, -1, w * 0.08 * Math.abs(c), w * -c * 0.62);
      for (const l of [1, -1] as const) { this.braco(a, l, 0.12 * w, 0.1 * w); this.mao(a, l, 0.1 * w, 0.45 * w + 0.25 * w * c * l); }
    }

    /* sentada no carro: pernas para a frente e mãos no volante */
    if (f.sentada > 0.01) {
      const w = f.sentada;
      this.gira(a, 'peE', -0.85 * w, 0, 0); this.gira(a, 'peD', -0.85 * w, 0, 0);
      for (const l of [1, -1] as const) { this.braco(a, l, -0.05 * w, 0.6 * w, 0.6 * w); this.mao(a, l, -0.1 * w, 0.4 * w); }
      r[E.estica] += Math.sin(t * 17) * 0.008 * w;
    }

    /* conversa: balança a cabeça e fala com as mãos */
    if (f.fala > 0.01) {
      const w = f.fala * (1 - f.reza) * (1 - f.sentada);
      let g1 = suave(0.1, 0.9, Math.sin(t * 2.7)) * w;
      let g2 = suave(0.1, 0.9, Math.sin(t * 2.7 + 2.6)) * w;
      const cab = 1 - 0.7 * this.ocupa; // no meio de um gesto a cabeça fala mais quieta, senão encosta nas mãos
      this.gira(a, 'cabeca', Math.sin(t * 6.1) * 0.055 * f.fala * cab, Math.sin(t * 1.9) * 0.08 * w * cab, Math.sin(t * 2.7 + 0.5) * 0.09 * w * cab);
      this.gira(a, 'peito', 0.03 * f.fala, (g1 - g2) * 0.1, (g2 - g1) * 0.05);
      g1 *= 1 - Math.max(this.ocupa, f.aceno); g2 *= 1 - Math.max(this.ocupa, f.aceno);
      this.braco(a, 1, 0.5 * g1, 0.55 * g1, 0.15 * g1); this.mao(a, 1, 0.55 * g1, 0.3 * g1);
      this.braco(a, -1, 0.5 * g2, 0.55 * g2, 0.15 * g2); this.mao(a, -1, 0.55 * g2, 0.3 * g2);
    }

    /* comida chegando: se estica até ela; depois mastiga com as mãozinhas na boca */
    this.gira(a, 'peito', 0.13 * f.pede, 0, 0); this.gira(a, 'cabeca', -0.2 * f.pede, 0, 0);
    r[E.qy] += f.pede * Math.abs(Math.sin(t * 9)) * 0.03;
    const boca = f.mastiga;
    for (const l of [1, -1] as const) {
      this.braco(a, l, 0.3 * f.pede - 0.05 * boca, 0.7 * f.pede + 1.06 * boca, 0.1 * f.pede + 1.05 * boca);
      this.mao(a, l, 0.3 * f.pede + 0.06 * boca, 0.2 * f.pede + 0.3 * boca);
    }
    this.gira(r, 'cabeca', boca * Math.sin(t * 11) * 0.05, 0, boca * Math.sin(t * 5.5) * 0.06);
    this.gira(a, 'peito', 0.05 * boca, 0, Math.sin(t * 5.5) * 0.04 * boca);

    /* oração: mãozinhas juntas, cabeça baixa */
    if (f.reza > 0.01) {
      const w = f.reza;
      for (const l of [1, -1] as const) { this.braco(a, l, 0.4 * w, 0.42 * w, 1.6 * w); this.mao(a, l, 0.2 * w, 0.32 * w); }
      this.gira(a, 'cabeca', 0.27 * w, 0, 0); this.gira(a, 'peito', 0.07 * w + Math.sin(t * 1.3) * 0.02 * w, 0, 0);
    }

    /* de joelhos: os pés dobram para trás e o corpo inclina para a cama */
    if (f.joelho > 0.01) {
      const w = f.joelho;
      this.gira(a, 'peE', 1.25 * w, 0, 0); this.gira(a, 'peD', 1.25 * w, 0, 0);
      a[E.passoEy] += 0.15 * w; a[E.passoDy] += 0.15 * w; a[E.passoEz] -= 0.3 * w; a[E.passoDz] -= 0.3 * w;
      this.gira(a, 'corpo', 0.07 * w, 0, 0);
    }

    /* medo: encolhe, leva as mãos à boca, treme e olha para os lados */
    if (f.medo > 0.01) {
      const w = f.medo;
      a[E.qy] -= 0.1 * w;
      this.gira(a, 'cabeca', 0.1 * w, Math.sin(t * 1.7) * 0.32 * w, 0); this.gira(a, 'peito', 0.1 * w, 0, 0);
      for (const l of [1, -1] as const) { this.braco(a, l, -0.05 * w, 1.0 * w, 0.95 * w); this.mao(a, l, 0.1 * w, 0.32 * w); }
      this.gira(r, 'peito', 0, 0, Math.sin(t * 38) * 0.018 * w); this.gira(r, 'cabeca', 0, Math.sin(t * 43) * 0.02 * w, 0);
    }
    /* raiva: bate o pé, braços duros para baixo e cabeça baixa */
    if (f.raiva > 0.01) {
      const w = f.raiva;
      const s = Math.sin(t * 9);
      r[E.passoEy] += Math.max(0, s) * 0.13 * w; r[E.passoDy] += Math.max(0, -s) * 0.13 * w;
      this.gira(r, 'corpo', 0, 0, s * 0.035 * w);
      this.gira(a, 'peito', 0.12 * w, 0, 0); this.gira(a, 'cabeca', 0.12 * w, 0, 0); this.gira(r, 'cabeca', 0, Math.sin(t * 4.5) * 0.1 * w, 0);
      for (const l of [1, -1] as const) { this.braco(a, l, 0.42 * w, -0.25 * w); this.mao(a, l, -0.35 * w, 0.1 * w); }
    }

    /* carinho: encosta na mão e o pezinho bate sozinho */
    if (f.carinho > 0.01) {
      const w = f.carinho;
      this.gira(a, 'peito', 0, 0, Math.sin(t * 3.4) * 0.09 * w); this.gira(a, 'cabeca', -0.08 * w, 0, (0.13 + Math.sin(t * 3.4 + 0.6) * 0.1) * w);
      for (const l of [1, -1] as const) { this.braco(a, l, 0.25 * w, 0.35 * w, 0.3 * w); this.mao(a, l, 0.5 * w, 0.5 * w); }
      r[E.passoEy] += Math.abs(Math.sin(t * 20)) * 0.05 * w;
    }

    if (f.aceno > 0.01) {
      const w = f.aceno;
      const vai = Math.sin(t * 11.5);
      this.braco(a, 1, 1.95 * w, 0.12 * w); this.mao(a, 1, 0.3 * w, 0);
      this.gira(r, 'anE', 0, 0, vai * 0.55 * w); this.gira(r, 'brE', 0, 0, Math.sin(t * 11.5 + 0.7) * 0.12 * w);
      this.gira(a, 'peito', 0, 0, 0.1 * w); this.gira(a, 'cabeca', 0, 0, -0.14 * w);
      r[E.qy] += Math.abs(vai) * 0.018 * w;
      a[E.qx] -= 0.03 * w;
    }
    if (f.recusa > 0.01) {
      const n = Math.sin(t * 15) * f.recusa;
      this.gira(r, 'cabeca', 0, n * 0.42, n * 0.05); this.gira(r, 'peito', 0, -n * 0.12, 0);
      for (const l of [1, -1] as const) this.braco(a, l, 0.35 * f.recusa, 0.3 * f.recusa);
      a[E.qy] -= 0.03 * f.recusa;
    }

    /* pulo: agacha, estica no ar, amassa ao cair */
    const altAntes = this.altura;
    this.altura = 0;
    if (f.salto >= 0) {
      const { agacha, ar } = SALTO;
      if (f.salto < agacha) {
        a[E.qy] -= 0.15; a[E.estica] -= 0.1; this.gira(a, 'peito', 0.16, 0, 0);
        for (const l of [1, -1] as const) this.braco(a, l, -0.05, -0.6);
      } else {
        const q = Math.min(1, (f.salto - agacha) / ar);
        this.altura = 4 * q * (1 - q) * 0.55;
        a[E.estica] += 0.1 * (1 - 1.5 * q);
        for (const l of [1, -1] as const) { this.braco(a, l, 1.75, 0.15); this.mao(a, l, 0.35, 0); }
        const pe = 1 - suave(0.35, 0.6, q); // a ponta do pé aponta para baixo ao subir e se ajeita antes de pisar
        this.gira(a, 'peE', 0.5 * pe, 0, 0.1 * pe); this.gira(a, 'peD', 0.4 * pe, 0, -0.1 * pe);
        this.gira(a, 'cabeca', -0.12, 0, 0);
        if (!this.saltava && dt > 0) this.soa('pulo');
        this.saltava = true;
      }
    } else if (this.saltava) { this.saltava = false; this.tranco(3.6); this.v[canal.qy] -= 1.5; this.soa('pouso'); }

    // um gesto cortado no meio: o corpo segue de onde estava e assenta, sem pular de uma pose para a outra
    if (f.ato !== this.antesAto) {
      const g = this.doGesto;
      const y = onde.corpo + 1;
      g[y] -= Math.round(g[y] / (Math.PI * 2)) * Math.PI * 2;
      for (let i = 0; i < N; i++) this.x[i] += g[i];
      this.antesAto = f.ato;
      this.giro = 0;
      this.batia = 0;
      if (f.ato && dt > 0) this.soa(f.ato.nome);
    }
    this.doGesto.fill(0);
    this.alvoGesto.fill(0);
    if (f.ato) this.gesto(f.ato.nome, f.ato.t, this.alvoGesto, this.doGesto);
    for (let i = 0; i < N; i++) {
      if (i >= onde.brE && i < onde.peE) { this.doGesto[i] *= 1 - this.cede; this.alvoGesto[i] *= 1 - this.cede; }
      r[i] += this.doGesto[i];
      a[i] += this.alvoGesto[i];
    }
    // e quem estava no ar cai com peso
    if (dt > 0) {
      const cai = altAntes + (this.subia - 26 * dt) * dt;
      if (this.altura < cai) this.altura = Math.max(0, cai);
      this.subia = (this.altura - altAntes) / dt;
    }

    this.jeito?.(this.mexe);

    // dois gestos ao mesmo tempo (pular coçando, falar batendo palma) não podem somar além do que o braço alcança
    for (const [i, s] of [[onde.brE, 1], [onde.brD, -1]] as const) {
      const sobe = Math.min(2.05, a[i + 2] * s);
      const alto = suave(0.55, 1.1, sobe);
      a[i + 2] = sobe * s;
      a[i] = Math.max(a[i], -1.15 + 0.85 * alto);
      a[i + 1] = s * Math.max(a[i + 1] * s, -1.6 * (1 - alto));
    }
    for (const [i, s] of [[onde.anE, 1], [onde.anD, -1]] as const) {
      a[i + 2] = Math.min(1.05, a[i + 2] * s) * s;
      a[i + 1] = s * Math.max(a[i + 1] * s, -1.05);
    }

    /* as orelhas ficam para trás quando a cabeça mexe */
    const z = this.x[onde.peito + 2] + this.x[onde.cabeca + 2] + r[onde.peito + 2] + r[onde.cabeca + 2];
    const fr = this.x[onde.peito] + this.x[onde.cabeca] + r[onde.peito] + r[onde.cabeca];
    const y = this.altura + this.x[canal.qy] + r[canal.qy];
    if (dt > 0) {
      const lim = (q: number) => Math.max(-0.55, Math.min(0.55, q));
      const [vz, vx, vy] = [(z - this.antesZ) / dt, (fr - this.antesX) / dt, (y - this.antesY) / dt];
      this.gira(a, 'orE', lim(-vx * 0.14), 0, lim(-vz * 0.17) + lim(vy * 0.13));
      this.gira(a, 'orD', lim(-vx * 0.14), 0, lim(-vz * 0.17) - lim(vy * 0.13));
    }
    [this.antesZ, this.antesX, this.antesY] = [z, fr, y];
  }

  private gesto(nome: Ato, t: number, a: Float32Array, r: Float32Array): void {
    const d = DURA[nome];
    const u = t / d;
    const f = suave(0, 0.28, t) * suave(0, 0.35, d - t);
    const E = canal;
    const dois = [1, -1] as const;
    if (nome === 'bebe') {
      // debruçada na água: mãos no chão, solas firmes e a cabeça descendo a cada gole
      const gole = Math.sin(t * 7.2);
      this.gira(a, 'peE', -0.85 * f, 0, 0); this.gira(a, 'peD', -0.85 * f, 0, 0);
      this.gira(a, 'peito', -0.16 * f, 0, 0);
      this.gira(a, 'cabeca', -0.6 * f, 0, 0);
      this.gira(r, 'cabeca', f * gole * 0.05, 0, 0);
      for (const l of dois) { this.braco(a, l, 0.16 * f, 1.25 * f, 0.05 * f); this.mao(a, l, -0.1 * f, 0.1 * f); }
      return;
    }
    if (nome === 'danca') {
      const w = 8.2;
      if (f > 0.5) this.bate(t * w, 'batida');
      const b = Math.sin(t * w);
      const at = Math.sin(t * w - 0.8); // o que vem atrás do quadril
      const roda = suave(0.46, 0.54, u);
      r[E.qx] += f * b * 0.1;
      r[E.qy] += f * (Math.abs(Math.cos(t * w)) * 0.075 - 0.06);
      r[E.estica] += f * (Math.abs(Math.cos(t * w)) - 0.5) * 0.07;
      this.gira(r, 'corpo', 0, f * Math.sin(t * w * 0.5) * 0.28, 0);
      this.gira(r, 'peito', 0, f * Math.sin(t * w * 0.5 + 0.5) * 0.2, f * -at * 0.2);
      this.gira(r, 'cabeca', f * Math.abs(b) * 0.07, 0, f * at * 0.24);
      r[E.passoEy] += f * Math.max(0, -b) * 0.12; r[E.passoDy] += f * Math.max(0, b) * 0.12;
      for (const l of dois) {
        const s = Math.sin(t * w * 0.5 + (l > 0 ? 0 : Math.PI));
        // primeiro um braço de cada vez para o alto, depois os dois rodando na frente
        this.braco(r, l, f * (1 - roda) * (1.15 + s * 0.95), f * (1 - roda) * 0.2);
        this.mao(r, l, f * (1 - roda) * (0.45 + 0.45 * Math.sin(t * w - 0.6)), 0);
        const g = t * w * 1.3 + (l > 0 ? 0 : Math.PI);
        this.braco(r, l, f * roda * (0.55 + 0.2 * Math.sin(g)), f * roda * (0.75 + 0.28 * Math.cos(g)), f * roda * 0.45);
        this.mao(r, l, f * roda * (0.3 + 0.25 * Math.sin(g)), f * roda * 0.75);
      }
    } else if (nome === 'gira') {
      const antes = suave(0, 0.2, t) * (1 - suave(0.2, 0.36, t));
      const q = suave(0.2, 0.92, t);
      const passa = Math.sin(suave(0.86, 1.2, t) * Math.PI) * 0.16;
      r[onde.corpo + 1] += -0.4 * antes + q * Math.PI * 2 + passa;
      a[E.qy] -= 0.13 * antes;
      const voa = Math.max(0, Math.min(1, (t - 0.24) / 0.56));
      this.altura = Math.max(this.altura, 4 * voa * (1 - voa) * 0.3);
      a[E.estica] += 0.09 * Math.sin(voa * Math.PI);
      if (t >= 0.8 && this.giro < 0.8) { this.tranco(1.8); this.soa('pouso'); }
      this.giro = t;
      const abre = Math.sin(Math.min(1, t / 1.05) * Math.PI);
      for (const l of dois) { this.braco(a, l, abre * 1.35, -antes * 0.4); this.mao(a, l, abre * 0.35, -abre * 0.2); }
      this.gira(a, 'cabeca', -0.1 * abre, 0, 0.12 * abre);
    } else if (nome === 'palmas') {
      const bate = Math.abs(Math.sin(t * 9.5));
      if (f > 0.5) this.bate(t * 9.5, 'palma');
      for (const l of dois) {
        // `bate` = 0 é a palma: as mãos se encontram na frente do peito
        this.braco(a, l, 0.4 * f, 0.42 * f, 1.6 * f); this.mao(a, l, 0.2 * f, 0.32 * f);
        this.braco(r, l, -0.05 * f * bate, 0.12 * f * bate, -1.0 * f * bate); this.mao(r, l, 0, 0.45 * f * bate);
      }
      r[E.qy] += f * (bate * 0.045 - 0.03);
      this.gira(r, 'cabeca', f * (0.08 - bate * 0.1), 0, f * Math.sin(t * 4.75) * 0.13);
      this.gira(r, 'peito', 0, 0, f * Math.sin(t * 4.75) * -0.07);
    } else if (nome === 'comemora') {
      const p = (t * 1.95) % 1;
      if (t < 1.8) this.bate(t * 1.95 * Math.PI, 'pouso');
      const no = p > 0.22 && t < 1.55 ? (p - 0.22) / 0.78 : 0;
      this.altura = Math.max(this.altura, 4 * no * (1 - no) * 0.26);
      r[E.qy] -= f * (p < 0.22 ? Math.sin((p / 0.22) * Math.PI) * 0.12 : 0);
      r[E.estica] += f * (p < 0.22 ? -Math.sin((p / 0.22) * Math.PI) * 0.08 : Math.sin(no * Math.PI) * 0.06);
      for (const l of dois) { this.braco(a, l, 2.45 * f, 0.15 * f); this.mao(a, l, 0.25 * f, 0); this.braco(r, l, f * Math.sin(p * 6.28 - 0.9) * 0.28, 0); }
      this.gira(a, 'cabeca', -0.16 * f, 0, Math.sin(t * 6) * 0.1 * f);
      const pe = Math.sin(Math.min(1, no * 1.25) * Math.PI);
      this.gira(r, 'peE', pe * 0.4, 0, pe * 0.15); this.gira(r, 'peD', pe * 0.4, 0, -pe * 0.15);
    } else if (nome === 'espreguica') {
      const sobe = suave(0.25, 0.95, t) * (1 - suave(1.9, 2.15, t));
      const antes = suave(0, 0.22, t) * (1 - suave(0.25, 0.6, t));
      const solta = suave(2.1, 2.3, t) * (1 - suave(2.45, 2.9, t));
      a[E.qy] += 0.09 * sobe - 0.07 * antes - 0.08 * solta;
      a[E.estica] += 0.1 * sobe - 0.05 * solta;
      this.gira(a, 'peito', -0.13 * sobe + 0.12 * antes + 0.13 * solta, 0, Math.sin((t - 0.9) * 3.2) * 0.17 * sobe);
      this.gira(a, 'cabeca', -0.28 * sobe + 0.1 * solta, 0, Math.sin((t - 0.9) * 3.2 - 0.6) * 0.12 * sobe);
      for (const l of dois) { this.braco(a, l, 2.75 * sobe - 0.05 * solta, -0.1 * sobe); this.mao(a, l, 0.35 * sobe, 0); }
      const treme = suave(1.2, 1.5, t) * sobe * Math.sin(t * 60) * 0.02;
      r[onde.brE + 2] += treme; r[onde.brD + 2] += treme;
    } else if (nome === 'boceja') {
      const abre = suave(0.1, 0.8, t) * (1 - suave(1.4, 1.75, t));
      this.gira(a, 'cabeca', -0.34 * abre, 0, 0.1 * abre); this.gira(a, 'peito', -0.12 * abre, 0, 0);
      this.braco(a, -1, 0.72 * abre, 1.05 * abre, 0.55 * abre); this.mao(a, -1, 0.75 * abre, 0.75 * abre);
      this.braco(a, 1, 0.5 * abre, -0.25 * abre);
      a[E.estica] += 0.05 * abre;
      const sacode = suave(1.75, 1.85, t) * (1 - suave(2.05, 2.4, t));
      this.gira(r, 'cabeca', 0, Math.sin(t * 27) * 0.13 * sacode, Math.sin(t * 27 + 1) * 0.06 * sacode);
    } else if (nome === 'coca') {
      const c = Math.sin(t * 24);
      this.braco(a, 1, 2.35 * f, 0.2 * f); this.mao(a, 1, 0.95 * f, 0.1 * f);
      this.gira(r, 'anE', 0, 0, c * 0.2 * f);
      this.gira(a, 'cabeca', 0.05 * f, 0.1 * f, -0.3 * f); this.gira(r, 'cabeca', 0, 0, c * 0.022 * f);
      this.gira(a, 'peito', 0, 0, 0.09 * f); a[E.qx] -= 0.04 * f;
    } else if (nome === 'abraca') {
      // sozinha: abre os braços para quem está olhando e fecha no peito, balançando de leve (em dupla quem cuida é `abraco.ts`)
      const abre = suave(0, 0.35, t) * (1 - suave(0.45, 0.85, t));
      const fecha = suave(0.45, 0.9, t) * suave(0, 0.5, d - t), bal = Math.sin(t * 2.6);
      for (const l of dois) { this.braco(a, l, 1.05 * abre - 0.36 * fecha, 0.45 * abre + 0.82 * fecha, 0.98 * fecha); this.mao(a, l, 0.25 * abre + 0.04 * fecha, 0.2 * abre + 0.78 * fecha); }
      this.gira(a, 'peito', 0.07 * fecha - 0.05 * abre, 0, bal * 0.06 * fecha);
      this.gira(a, 'cabeca', 0.06 * fecha - 0.05 * abre, 0, 0.14 * fecha + Math.sin(t * 2.6 - 0.5) * 0.05 * fecha);
    } else if (nome === 'forca') {
      // puxa com o corpo todo para trás
      const v = Math.sin(t * 9) * 0.05 * f;
      for (const l of dois) { this.braco(a, l, 0.35 * f, 0.85 * f, 0.75 * f); this.mao(a, l, 0.25 * f, 0.15 * f); }
      this.gira(a, 'corpo', -0.13 * f, 0, 0); this.gira(a, 'peito', -0.12 * f, 0, 0); this.gira(a, 'cabeca', -0.1 * f, 0, 0);
      this.gira(r, 'peito', v, 0, v * 0.8); this.gira(r, 'cabeca', 0, 0, -v); a[E.qy] -= 0.05 * f;
    } else if (nome === 'ruge') {
      // enche o peito, joga a cabeça e solta
      const enche = suave(0, 0.35, t) * (1 - suave(0.42, 0.56, t));
      const solta = suave(0.42, 0.56, t) * suave(0, 0.35, d - t);
      a[E.estica] += 0.08 * enche; a[E.qy] += 0.05 * enche - 0.03 * solta;
      this.gira(a, 'peito', -0.2 * enche + 0.16 * solta, 0, 0); this.gira(a, 'cabeca', -0.24 * enche - 0.1 * solta, 0, 0);
      for (const l of dois) { this.braco(a, l, 0.2 * enche + 0.95 * solta, -0.3 * enche + 0.25 * solta); this.mao(a, l, 0.4 * solta, 0); }
      this.gira(r, 'cabeca', 0, 0, Math.sin(t * 42) * 0.035 * solta);
    } else if (nome === 'olha') {
      const lado = suave(0.1, 0.45, t) * (1 - suave(1.3, 1.7, t)) - suave(1.4, 1.8, t) * (1 - suave(2.6, 3.1, t));
      this.gira(a, 'cabeca', -0.06 * Math.abs(lado), lado * 0.36, lado * -0.1);
      this.gira(a, 'corpo', 0, lado * 0.2, 0); this.gira(a, 'peito', 0, lado * 0.2, lado * 0.05); a[E.qx] += lado * 0.05;
      this.braco(a, lado > 0 ? 1 : -1, 0.35 * Math.abs(lado), 0.2 * Math.abs(lado)); this.mao(a, lado > 0 ? 1 : -1, 0.5 * Math.abs(lado), 0);
    }
  }

  /** Põe a pose nos ossos. */
  aplica(ossos: Record<Junta, THREE.Bone>, base: Record<'peE' | 'peD', THREE.Vector3>, tam: number): void {
    const q = (i: number) => this.x[i] + this.rapido[i];
    for (const j of JUNTAS) ossos[j].rotation.set(q(onde[j]), q(onde[j] + 1), q(onde[j] + 2));
    // agachar amassa o corpo contra o chão; só desce de verdade um tiquinho, senão a barriga engole os pés
    const [qx, desce] = [q(canal.qx), q(canal.qy)];
    const qy = Math.max(-0.02, desce);
    const e = Math.max(-0.2, Math.min(0.2, q(canal.estica) + (desce - qy) * 0.9));
    const abre = Math.max(0, -e) * 0.45; // agachada, os pés vão um pouco para a frente
    ossos.corpo.scale.set(tam * (1 - e * 0.55), tam * (1 + e), tam * (1 - e * 0.55));
    ossos.corpo.position.set(qx * tam, qy * tam + this.altura, 0);
    // o quadril mexe e os pés ficam no chão
    const [sx, sy] = [1 - e * 0.55, 1 + e];
    ossos.peE.position.set(base.peE.x - qx / sx, base.peE.y - qy / sy + q(canal.passoEy), base.peE.z + abre + q(canal.passoEz));
    ossos.peD.position.set(base.peD.x - qx / sx, base.peD.y - qy / sy + q(canal.passoDy), base.peD.z + abre + q(canal.passoDz));
    this.desvia(ossos.brE, ossos.anE, 1, ossos.cabeca);
    this.desvia(ossos.brD, ossos.anD, -1, ossos.cabeca);
  }

  /** Gira o braço só o necessário para a mão não entrar na cabeça nem na barriga. */
  private desvia(braco: THREE.Bone, ante: THREE.Bone, lado: 1 | -1, cabeca: THREE.Bone): void {
    for (let k = 0; k < 3; k++) {
      M.copy(PALMA); M.x *= lado;
      M.applyQuaternion(ante.quaternion).add(ante.position).multiplyScalar(braco.scale.x).applyQuaternion(braco.quaternion);
      DE.copy(M).normalize();
      M.add(braco.position);
      VOLTA.copy(cabeca.quaternion).invert();
      M.sub(cabeca.position).applyQuaternion(VOLTA).divideScalar(cabeca.scale.x);
      const a = fora(M, CABECA);
      M.multiplyScalar(cabeca.scale.x).applyQuaternion(cabeca.quaternion).add(cabeca.position);
      const b = fora(M, TRONCO);
      if (!a && !b) return;
      PARA.copy(M).sub(braco.position).normalize();
      braco.quaternion.premultiply(GIRO.setFromUnitVectors(DE, PARA));
    }
  }
}
