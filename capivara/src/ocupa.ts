/**
 * Campo de ocupação: cada bicho e cada coisa diz o pedaço de chão que ocupa (uma roda ou uma caixa).
 * Quem anda pergunta aqui por onde passar, onde cabe parar, e sai de mansinho se alguém chegou perto demais.
 */
interface XZ { x: number; z: number }
interface Espaco extends XZ { /** Raio da roda, ou a quina arredondada da caixa. */ r: number; /** Meia largura e meio fundo (0: é roda). */ w: number; d: number; sen: number; cos: number; vez: number; quem: object | null }

const { hypot, abs, sign, min, max } = Math;
/** Folga entre dois corpos: o pelo e o balanço do braço. */
const FOLGA = 0.03;
/** Em que ordem procurar lugar em volta de alguém (0 é bem na frente). */
const ROLA = [1.45, 1.05, 0.75, 1.9, 2.3, 0.5];

class Chao {
  /** Quem se mexe: o espaço de cada um é sempre o mesmo objeto, só muda de lugar. */
  private readonly vivos: Espaco[] = []; private readonly de = new WeakMap<object, Espaco>();
  private readonly fixos: Record<string, Espaco[]> = {};
  private lugar = ''; private vez = 1;
  /** Para que lado cai a quina mais perto (x, z) e a que distância está, contando para dentro com sinal de menos. */
  private nx = 0; private nz = 0;

  /** Começou um quadro neste lugar: quem não disser que está aqui deixa de ocupar espaço. */
  quadro(lugar: string): void { this.lugar = lugar; if (++this.vez % 600 === 0) for (let i = this.vivos.length - 1; i >= 0; i--) { const e = this.vivos[i]; if (e.vez < this.vez - 600) { this.vivos.splice(i, 1); this.de.delete(e.quem!); } } }
  /** `quem` ocupa uma roda de raio `r` neste quadro. */
  aqui(quem: object, x: number, z: number, r: number): void {
    let e = this.de.get(quem);
    if (!e) { e = { x, z, r, w: 0, d: 0, sen: 0, cos: 1, vez: 0, quem }; this.de.set(quem, e); this.vivos.push(e); }
    e.x = x; e.z = z; e.r = r; e.vez = this.vez;
  }
  /** Uma coisa que não sai do lugar: roda (`w` 0) ou caixa de `w` por `d`. */
  fixo(lugar: string, x: number, z: number, r: number, w = 0, d = 0, giro = 0): void { (this.fixos[lugar] ??= []).push({ x, z, r, w: w / 2, d: d / 2, sen: Math.sin(giro), cos: Math.cos(giro), vez: 0, quem: null }); }

  /** Distância do ponto até a beirada de `e`; deixa em `nx, nz` para que lado fica a saída. */
  private falta(e: Espaco, x: number, z: number): number {
    const dx = x - e.x, dz = z - e.z;
    if (!e.w) { const d = hypot(dx, dz); if (d < 1e-4) { this.nx = 0; this.nz = 1; } else { this.nx = dx / d; this.nz = dz / d; } return d - e.r; }
    const lx = dx * e.cos - dz * e.sen, lz = dx * e.sen + dz * e.cos, fx = abs(lx) - e.w, fz = abs(lz) - e.d;
    let ux = 0, uz = 0, d: number;
    if (fx <= 0 && fz <= 0) { d = max(fx, fz); if (fx > fz) ux = sign(lx) || 1; else uz = sign(lz) || 1; }
    else { const qx = max(0, fx), qz = max(0, fz); d = hypot(qx, qz); ux = (qx * sign(lx)) / d; uz = (qz * sign(lz)) / d; }
    this.nx = ux * e.cos + uz * e.sen; this.nz = uz * e.cos - ux * e.sen;
    return d - e.r;
  }
  private cada(quem: object | null, f: (e: Espaco) => void): void {
    for (const e of this.vivos) if (e.quem !== quem && e.vez >= this.vez - 1) f(e);
    const l = this.fixos[this.lugar]; if (l) for (const e of l) f(e);
  }

  /* contas de um passo, guardadas aqui para não criar nada a cada quadro */
  private px = 0; private pz = 0; private r = 0; private dx = 0; private dz = 0; private ate = 0; private perto = 0; private lado = 0; private qual: Espaco | null = null; private fundo = 0;
  private tx = 0; private tz = 0; private qx = 0; private qz = 0;
  private readonly empurra = (e: Espaco): void => { const d = this.falta(e, this.px, this.pz) - this.r; if (d < 0) { this.px -= this.nx * d; this.pz -= this.nz * d; this.fundo = max(this.fundo, -d); } };
  private readonly barra = (e: Espaco): void => {
    if (e.w) { this.quina(e); return; }
    const vx = e.x - this.px, vz = e.z - this.pz, R = this.r + e.r, l = vx * this.dx + vz * this.dz, s = vx * this.dz - vz * this.dx;
    if (l <= 0 || l - R > this.ate || abs(s) >= R || l - R > this.perto) return;
    this.perto = l - R; this.lado = s; this.qual = e;
  };
  /** A caixa está no caminho? Então o passo vai para a quina, à vista, que dá a volta mais curta. */
  private quina(e: Espaco): void {
    const R = this.r + e.r, W = e.w + R, D = e.d + R, { sen, cos } = e, w = W - 0.02, d = D - 0.02;
    const x = this.px - e.x, z = this.pz - e.z, lx = x * cos - z * sen, lz = x * sen + z * cos, fx = this.tx - e.x, fz = this.tz - e.z;
    let tx = fx * cos - fz * sen, tz = fx * sen + fz * cos;
    // o ponto encosta na quina arredondada: mira logo ao lado dela
    if (abs(tx) < W && abs(tz) < D) { if (hypot(tx - lx, tz - lz) < R) return; if (W - abs(tx) < D - abs(tz)) tx = (sign(tx) || 1) * W; else tz = (sign(tz) || 1) * D; }
    const L = hypot(tx - lx, tz - lz) || 1, ix = L / (tx - lx || 1e-9), iz = L / (tz - lz || 1e-9), entra = max(-abs(ix) * w - ix * lx, -abs(iz) * d - iz * lz), sai = min(abs(ix) * w - ix * lx, abs(iz) * d - iz * lz);
    if (entra >= sai || sai <= 0 || entra > this.ate || entra > this.perto) return;
    let melhor = 1e9;
    for (let i = 0; i < 4; i++) {
      const sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1, cx = sx * (W + 0.02), cz = sz * (D + 0.02);
      if (entra > 0 && lx * sx < w && lz * sz < d) continue;
      const volta = hypot(cx - lx, cz - lz) + (tx * sx >= w || tz * sz >= d ? hypot(tx - cx, tz - cz) : 0.1 + min(2 * W + hypot(tx + cx, tz - cz), 2 * D + hypot(tx - cx, tz + cz)));
      if (volta < melhor) { melhor = volta; this.qx = cx * cos + cz * sen - x; this.qz = cz * cos - cx * sen - z; }
    }
    if (melhor < 1e9) { this.perto = max(0, entra); this.qual = e; }
  }

  /** O ponto livre mais perto de (x, z) onde cabe uma roda de raio `r`. Escreve em `out`. */
  livre<T extends XZ>(quem: object | null, x: number, z: number, r: number, out: T): T {
    this.px = x; this.pz = z; this.r = r + FOLGA;
    for (let i = 0; i < 10; i++) { this.fundo = 0; this.cada(quem, this.empurra); if (this.fundo < 0.004) break; }
    out.x = this.px; out.z = this.pz;
    return out;
  }
  /** Um lugar vago em volta de quem está em (x, z), encostando nela sem furar. `lado` (-1 ou 1) é o preferido; ao lado, depois na frente, depois atrás. */
  vaga<T extends XZ>(quem: object, x: number, z: number, longe: number, r: number, lado: number, out: T): T {
    let melhor = 1e9; const de = lado > 0 ? 0 : 1;
    for (let i = 0; i < ROLA.length * 2 && melhor > 0.02; i++) {
      const a = ROLA[i >> 1] * ((i + de) % 2 ? -1 : 1), px = x + Math.sin(a) * longe, pz = z + Math.cos(a) * longe, f = this.aperto(quem, px, pz, r);
      if (f < melhor - 0.02) { melhor = f; out.x = px; out.z = pz; }
    }
    return melhor > 0.02 ? this.livre(quem, out.x, out.z, r, out) : out;
  }
  /** O raio que este alguém ocupa agora (0: não está aqui). */
  raio(quem: object): number { const e = this.de.get(quem); return e && e.vez >= this.vez - 1 ? e.r : 0; }
  /** Tem alguém ocupando este ponto? Devolve quanto falta para caber (0: está livre). */
  aperto(quem: object | null, x: number, z: number, r: number): number { this.px = x; this.pz = z; this.r = r; this.fundo = 0; this.cada(quem, this.empurra); return this.fundo; }
  /** Para onde virar o passo de quem vai de `p` até (x, z): contorna o primeiro que estiver no caminho. Devolve o rumo. */
  rumo(quem: object, p: XZ, x: number, z: number, r: number): number {
    const lx = x - p.x, lz = z - p.z, d = hypot(lx, lz);
    if (d < 1e-4) return 0;
    this.px = p.x; this.pz = p.z; this.r = r + FOLGA; this.tx = x; this.tz = z; this.dx = lx / d; this.dz = lz / d; this.ate = min(d, 1.4); this.perto = 1e9; this.qual = null;
    this.cada(quem, this.barra);
    const a = Math.atan2(lx, lz), e = this.qual as Espaco | null;
    if (!e) return a;
    if (e.w) return Math.atan2(this.qx, this.qz);
    // passa rente à beirada, pelo lado em que já está
    const vx = e.x - p.x, vz = e.z - p.z, D = hypot(vx, vz), R = this.r + e.r, abre = D > R ? Math.asin(R / D) : Math.PI / 2 + min(0.6, (R - D) * 3);
    return Math.atan2(vx, vz) + (this.lado > 0 ? -abre : abre);
  }
  /** Alguém chegou perto demais: `p` sai de mansinho para o lado livre. Devolve se precisou sair. */
  sai(quem: object, p: XZ, r: number, dt: number, vel = 0.7): boolean {
    this.px = p.x; this.pz = p.z; this.r = r; this.fundo = 0;
    this.cada(quem, this.empurra);
    const dx = this.px - p.x, dz = this.pz - p.z, d = hypot(dx, dz);
    if (d < 0.004) return false;
    const q = min(d, min(vel, d * 6) * dt) / d;
    p.x += dx * q; p.z += dz * q;
    return true;
  }
}
/** O chão é um só: todo mundo combina aqui. */
export const chao = new Chao();

/** Os móveis e as coisas grandes de cada lugar que têm bicho andando [x, z, quina, largura, fundo]. Os da cidade estão em vila.ts. */
const COISAS: Record<string, [number, number, number, number?, number?][]> = {
  cozinha: [[-1.95, -1.95, 0.05, 1.44, 1.1], [1.3, -1.9, 0.05, 5.3, 1.36]],
  banho: [[0, 0, 1.25], [2, -2.1, 0.05, 0.96, 0.8], [-2, -1.95, 0.05, 1.14, 1.14], [1.2, -2, 0.27]],
  quarto: [[1.77, -1, 0.05, 1.68, 3.4], [0.12, -2.2, 0.05, 1, 0.36], [-1.75, -2.25, 0.05, 1.2, 0.7]],
  quintal: [[-0.1, 1.66, 0.45, 3.4, 0.85], [1.7, -1.85, 0.42], [-1.75, -1.5, 0.28]],
  parque: [[0, -1.7, 0.2, 3.1, 0.5], [-2.15, -6.4, 1.6], [2.3, -6.6, 1.6], [-4.4, 1.1, 1.5]],
};
for (const l in COISAS) for (const [x, z, r, w, d] of COISAS[l]) chao.fixo(l, x, z, r, w, d);
