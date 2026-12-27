/** Amarelinha: riscada de giz no chão, do 1 até o céu. Joga a pedrinha, pula de casa em casa sem pisar nela e volta para buscar. */
import * as THREE from 'three';
import { Ator, escalaDela, foraDe, puxa, suave } from './ator';
import type { Dedo, Jogo, Palco, Partida } from './nucleo';
import { clareira, mat } from './terreiro';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
/** Casas por linha: 1 = uma casa (um pé só), 2 = duas casas lado a lado (um pé em cada). */
const RISCOS: Record<number, number[]> = { 3: [1, 1, 1], 4: [1, 2, 1], 5: [1, 1, 2, 1], 6: [1, 2, 1, 2], 7: [1, 2, 1, 2, 1], 8: [1, 1, 2, 1, 2, 1], 10: [1, 2, 1, 2, 1, 2, 1] };
const CASAS = [[3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7, 8], [5, 5, 6, 6, 7, 7, 7, 8, 8, 8, 10, 10], [7, 7, 8, 8, 8, 8, 10, 10, 10, 10, 10, 10]];
const RODADAS = [[2, 3, 2, 3, 3, 4, 3, 4, 3, 4, 5, 4], [3, 4, 3, 4, 3, 4, 5, 4, 5, 6, 4, 5], [3, 4, 3, 4, 5, 6, 3, 4, 4, 5, 5, 6]];
/** Deslizes que ainda valem três e duas estrelas. */
const CAPRICHO = [[1, 4], [1, 3], [0, 3]];
/** Quanto tempo ela se equilibra num pé só (0 = o quanto quiser). */
const FOLEGO = [0, 3.4, 2.1];
const GIZ = ['#ffd7e2', '#cdeeff', '#fff0b3', '#d6f5c6', '#e7dbff', '#ffe0c2'];
const NOTAS = [0, 2, 4, 5, 7, 9, 11, 12];

interface Casa { n: number; linha: number; x: number; z: number }

/** Risca o desenho com giz: linhas tortinhas, cor esfregada e farelos. */
function risca(linhas: Casa[][], lado: number, larg: number, comp: number, topo: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  const k = 512 / larg;
  c.width = 512;
  c.height = Math.round(comp * k);
  const g = c.getContext('2d')!;
  const X = (x: number) => (x + larg / 2) * k;
  const Y = (z: number) => (z - topo) * k;
  g.lineCap = 'round';
  const traco = (pts: [number, number][], cor: string, w: number) => {
    for (let r = 0; r < 3; r++) {
      g.strokeStyle = cor;
      g.globalAlpha = 0.5;
      g.lineWidth = w * acaso(0.55, 0.85);
      g.beginPath();
      pts.forEach(([x, y], i) => { const [a, b] = [x + acaso(-1.8, 1.8), y + acaso(-1.8, 1.8)]; if (i) g.lineTo(a, b); else g.moveTo(a, b); });
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  const reta = (a: number, b: number, d: number, e: number): [number, number][] => Array.from({ length: 14 }, (_, i) => [a + ((d - a) * i) / 13, b + ((e - b) * i) / 13]);
  const esfrega = (x: number, y: number, w: number, h: number, cor: string) => {
    g.save();
    g.beginPath(); g.rect(x + 5, y + 5, w - 10, h - 10); g.clip();
    g.strokeStyle = cor; g.lineWidth = 9;
    for (let i = -h; i < w; i += 11) { g.globalAlpha = acaso(0.34, 0.6); g.beginPath(); g.moveTo(x + i + acaso(-3, 3), y + h); g.lineTo(x + i + h + acaso(-3, 3), y); g.stroke(); }
    g.restore();
  };
  const L = lado * k;
  linhas.flat().forEach((q) => esfrega(X(q.x) - L / 2, Y(q.z) - L / 2, L, L, GIZ[(q.n - 1) % GIZ.length]));
  // o céu é uma nuvem em cima de tudo
  const zc = linhas[linhas.length - 1][0].z - lado / 2;
  const arco: [number, number][] = Array.from({ length: 40 }, (_, i) => { const a = Math.PI + (i / 39) * Math.PI; return [X(Math.cos(a) * lado * 1.02), Y(zc) + Math.sin(a) * L * (0.98 + 0.06 * Math.abs(Math.sin(i * 0.55)))]; });
  g.save();
  g.beginPath(); arco.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip();
  g.strokeStyle = '#a9dcff'; g.lineWidth = 10;
  for (let i = -L; i < L * 3; i += 11) { g.globalAlpha = acaso(0.45, 0.75); g.beginPath(); g.moveTo(X(-lado) + i, Y(zc)); g.lineTo(X(-lado) + i + L, Y(zc) - L); g.stroke(); }
  g.restore();
  traco(arco, '#ffffff', 11);
  traco(reta(X(-lado), Y(zc), X(lado), Y(zc)), '#ffffff', 11);
  linhas.flat().forEach((q) => {
    const [x, y, r] = [X(q.x), Y(q.z), L / 2];
    traco(reta(x - r, y - r, x - r, y + r), '#ffffff', 11); traco(reta(x + r, y - r, x + r, y + r), '#ffffff', 11); traco(reta(x - r, y + r, x + r, y + r), '#ffffff', 11); traco(reta(x - r, y - r, x + r, y - r), '#ffffff', 11);
  });
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const letra = (t: string, x: number, y: number, tam: number) => { g.font = `400 ${tam}px 'Lilita One'`; g.strokeStyle = '#6b4a35'; g.lineWidth = tam * 0.12; g.globalAlpha = 0.75; g.strokeText(t, x, y); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillText(t, x, y); };
  linhas.flat().forEach((q) => letra(String(q.n), X(q.x), Y(q.z) + L * 0.04, L * 0.66));
  letra('CÉU', X(0), Y(zc) - L * 0.4, L * 0.5);
  // o grão do chão come um pouco do giz
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 5200; i++) { g.globalAlpha = acaso(0.15, 0.6); const r = acaso(0.6, 2.1); g.fillRect(Math.random() * c.width, Math.random() * c.height, r, r); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function pedra(): THREE.Mesh {
  const g = new THREE.SphereGeometry(0.13, 28, 20);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const v = v3(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + 0.09 * Math.sin(v.x * 17 + 1) + 0.07 * Math.sin(v.z * 21 + v.y * 9)); p.setXYZ(i, v.x * 1.15, v.y * 0.6, v.z); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat(0x5fa8c9, 0.45));
  m.castShadow = true;
  return m;
}
function joaninha(): THREE.Group {
  const g = new THREE.Group();
  const preto = mat(0x2c211e, 0.5);
  const casco = new THREE.Mesh(new THREE.SphereGeometry(0.13, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe2493d, 0.35));
  casco.scale.set(0.95, 0.9, 1.15);
  casco.position.y = 0.035;
  const risco = new THREE.Mesh(new THREE.TorusGeometry(0.1305, 0.005, 6, 30, Math.PI), preto);
  risco.rotation.y = Math.PI / 2; risco.scale.set(1.15, 0.9, 1); risco.position.y = 0.035;
  g.add(casco, risco);
  const pinta = new THREE.SphereGeometry(0.026, 12, 8);
  for (const [a, h] of [[0.75, 0.75], [2.4, 0.75], [-0.75, 0.75], [-2.4, 0.75], [1.57, 0.95], [-1.57, 0.95]]) { const o = new THREE.Mesh(pinta, preto); o.position.set(Math.sin(a) * Math.sin(h) * 0.122, 0.035 + Math.cos(h) * 0.117, Math.cos(a) * Math.sin(h) * 0.148); o.scale.set(1, 0.6, 1); g.add(o); }
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.066, 18, 14), preto);
  cabeca.position.set(0, 0.055, 0.15);
  g.add(cabeca);
  for (const l of [1, -1]) {
    const olho = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), mat(0xffffff, 0.3));
    olho.position.set(0.032 * l, 0.075, 0.198);
    const anel = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(v3(0.02 * l, 0.1, 0.17), v3(0.05 * l, 0.17, 0.19), v3(0.075 * l, 0.17, 0.23)), 8, 0.006, 6), preto);
    g.add(olho, anel);
  }
  g.traverse((o) => { o.castShadow = true; });
  return g;
}

export const amarelinha: Jogo = {
  id: 'amarelinha', tipo: 'numeros', abre: 4, nome: 'Amarelinha', foco: 24, icone: 'j_amarelinha', cria: (p) => new Quadro(p),
  objeto: () => { const o = pedra(); o.scale.setScalar(4); return o; },
};

export class Quadro implements Partida {
  readonly casas: Casa[] = [];
  readonly linhas: Casa[][] = [];
  /** Linha em que ela está (-1 = começo, linhas.length = céu). */
  linha = -1;
  sentido: 1 | -1 = 1;
  rodada = 0;
  estado: 'mira' | 'arremessa' | 'pula' | 'pega' | 'anda' | 'festa' = 'anda';
  alvo = 0;
  deslizes = 0;
  /** Erros seguidos na mira: cada um deixa a próxima mais fácil. */
  private erros = 0;
  private readonly total: number;
  private readonly lado: number;
  private readonly comp: number;
  private readonly ela: Ator;
  private readonly torcida: Ator[] = [];
  private readonly pedra = pedra();
  private naMao = true;
  private voo: { t: number; dur: number; de: THREE.Vector3; para: THREE.Vector3; mao: boolean; alt: number; fim(): void } | null = null;
  private readonly luz: THREE.Mesh;
  private readonly luz2: THREE.Mesh;
  private readonly mira: THREE.Mesh;
  private t = 0;
  private parada = 0;
  /** Pé que está no ar: 1 esquerdo, -1 direito, 0 os dois no chão. */
  private pe: 0 | 1 | -1 = 0;
  private ergue = 0;
  private bambo = 0;
  /** Compasso do bambear: vai somando, porque a rapidez muda. */
  private vaivem = 0;
  private lanca = 0;
  private abaixa = 0;
  private guardado = false;
  private readonly giz: THREE.MeshStandardMaterial;
  private readonly bicho: THREE.Group | null;
  private bichoLinha = 0;
  private bichoLado = 1;
  private espera = 0;
  private festa = 0;

  constructor(readonly p: Palco) {
    const { m, nivel, fase } = p;
    const risco = RISCOS[CASAS[nivel][fase]];
    this.total = RODADAS[nivel][fase];
    const lado = (this.lado = THREE.MathUtils.clamp(4.9 / risco.length, 0.76, 0.98));
    this.comp = risco.length * lado;
    let n = 1;
    risco.forEach((q, i) => {
      const z = this.comp / 2 - lado * (i + 0.5) + 0.35;
      this.linhas.push(Array.from({ length: q }, (_, k) => ({ n: n++, linha: i, x: q === 1 ? 0 : (k - 0.5) * lado, z })));
    });
    this.casas = this.linhas.flat();
    const larg = lado * 2 + 0.3;
    const topo = this.linhas[risco.length - 1][0].z - lado * 1.75;
    const comp = this.linhas[0][0].z + lado * 0.65 - topo;
    const quadro = new THREE.Mesh(new THREE.PlaneGeometry(larg, comp), (this.giz = new THREE.MeshStandardMaterial({ map: risca(this.linhas, lado, larg, comp, topo), transparent: true, roughness: 1, depthWrite: false })));
    quadro.rotation.x = -Math.PI / 2;
    quadro.position.set(0, 0.022, topo + comp / 2);
    quadro.receiveShadow = true;
    const brilho = () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(lado * 0.93, lado * 0.93), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.y = 0.028; p.grupo.add(o); return o; };
    p.grupo.add(clareira(lado + 0.85, this.comp / 2 + 1.75, 0xc9a77e, 0, -0.02), quadro, this.pedra);
    this.luz = brilho();
    this.luz2 = brilho();
    this.mira = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.23, 36), new THREE.MeshBasicMaterial({ color: 0xff5a4d, transparent: true, opacity: 0, depthWrite: false }));
    this.mira.rotation.x = -Math.PI / 2;
    p.grupo.add(this.mira);
    this.ela = new Ator(m.capi, escalaDela(m.capi, 0.7 * lado), true);
    const ini = this.lugar(-1);
    this.ela.poe(ini.x - 0.9, ini.z + 0.2, 1.2);
    this.ela.vai(ini.x, ini.z, 1.4, () => this.chega());
    this.ela.pose = (q) => {
      const e = this.ergue * (this.ela.noAr ? 0 : 1);
      const l = this.pe || 1;
      const treme = Math.sin(this.vaivem) * (0.03 + this.bambo * 0.13) * e;
      if (e > 0.01) {
        q.move(l > 0 ? 'passoEy' : 'passoDy', 0.34 * e); q.move(l > 0 ? 'passoEz' : 'passoDz', 0.14 * e);
        q.gira(l > 0 ? 'peE' : 'peD', 0.5 * e, 0, 0);
        q.gira('corpo', 0, 0, l * 0.11 * e + treme); q.gira('cabeca', 0, 0, -l * 0.05 * e - treme * 0.7);
        for (const b of [1, -1] as const) { q.braco(b, (1.25 + b * treme * 3) * e, 0.1); q.mao(b, 0.15 * e, 0); }
      }
      if (this.naMao && !this.ela.pulando) { const s = this.lanca; q.braco(-1, 0.4 + s * 0.9, 0.9 - s * 1.5); q.mao(-1, 0.6, 0.1); q.gira('peito', 0, -0.25 * s, 0); }
      if (this.abaixa > 0.01) { const a = this.abaixa; q.gira('peito', 0.5 * a, 0, 0); q.gira('cabeca', 0.2 * a, 0, 0); q.move('qy', -0.1 * a); q.braco(-1, -0.15 * a, 1.0 * a); }
    };
    (['ovelha', 'coelho', 'leao', 'jumento'] as const).forEach((id, i) => {
      if (i !== fase % 4 && i !== (fase + 1) % 4) return;
      const c = m.turma.get(id)!;
      c.raiz.visible = true; c.humor = 'feliz';
      const s = this.torcida.length ? 1 : -1;
      this.torcida.push(new Ator(c, 0.54 * lado).poe(s * (lado + 0.5), topo + lado * (s > 0 ? 0.75 : 1.25), -s * 0.45));
    });
    this.bicho = nivel && fase > 1 ? joaninha() : null;
    if (this.bicho) { this.bicho.position.set(-3, 0.02, 0); p.grupo.add(this.bicho); this.espera = 4; }
    p.meta(0, this.total);
    p.fala('j_amarelinha');
  }
  vista() {
    // de baixo dos pés dela, no começo, até a cabeça dela lá no céu (na altura da tela)
    const de = v3(0, 0.88, 1).normalize();
    const baixo = -(this.lugar(-1).z + 0.3) * de.y;
    const cima = 1.35 * this.lado * de.z - this.lugar(this.linhas.length).z * de.y;
    const a = (cima - baixo) * 1.17 + 0.62;
    return { alvo: v3(0, 0, -((cima + baixo) / 2 - a * 0.018) / de.y), l: this.lado * 2 + 1.25, a, de };
  }
  /** Onde ela pisa em cada linha. Se a pedrinha está numa casa dupla, vai na outra. */
  private lugar(l: number): Casa & { dupla: boolean } {
    const n = this.linhas.length;
    if (l < 0) return { n: 0, linha: -1, x: -0.5 * this.lado, z: this.linhas[0][0].z + this.lado * 1.4, dupla: true };
    if (l >= n) return { n: 0, linha: n, x: 0, z: this.linhas[n - 1][0].z - this.lado * 0.92, dupla: true };
    const q = this.linhas[l];
    if (q.length === 1) return { ...q[0], dupla: false };
    const livre = this.guardado ? q : q.filter((c) => c.n !== this.alvo);
    return livre.length === 2 ? { n: 0, linha: l, x: 0, z: q[0].z, dupla: true } : { ...livre[0], dupla: false };
  }
  private get dela(): Casa { return this.casas[this.alvo - 1]; }
  /** Próxima linha no caminho, saltando a casa da pedrinha. */
  get proxima(): number {
    let l = this.linha + this.sentido;
    if (l >= 0 && l < this.linhas.length && this.linhas[l].length === 1 && this.linhas[l][0].n === this.alvo) l += this.sentido;
    return Math.max(-1, Math.min(this.linhas.length, l));
  }
  private get temQuePegar(): boolean { return this.sentido < 0 && !this.guardado && this.linha === this.dela.linha + 1; }

  /** Chegou no começo: nova rodada, com a pedrinha na mão. */
  private chega(): void {
    this.ela.angulo = Math.PI - 0.55;
    this.pe = 0;
    if (this.rodada >= this.total) { this.estado = 'festa'; return; }
    this.alvo = Math.min(this.casas.length, this.rodada + 1);
    if (this.p.nivel === 2 && this.p.fase > 2) this.alvo = Math.min(this.casas.length, this.rodada * 2 + 1);
    this.linha = -1; this.sentido = 1; this.guardado = false; this.naMao = true;
    this.estado = 'mira'; this.parada = 0; this.t = 0;
    if (this.rodada || !this.p.primeira) this.p.fala('j_pedra'); else setTimeout(() => this.p.fala('j_pedra'), 600);
  }
  dedo(tipo: string, d: Dedo): void {
    if (tipo !== 'desce') return;
    const q = d.raio.ray.intersectPlane(new THREE.Plane(v3(0, 1, 0), 0), v3());
    if (!q) return;
    this.toca(q.x, q.z);
  }
  /** Toque num ponto do chão. */
  toca(x: number, z: number): void {
    const { p } = this;
    if (this.estado === 'mira') return this.joga();
    if (this.estado !== 'pula' || this.voo) return;
    if (this.ela.pulando) return;
    // casa mais perto do dedo
    const lugares = Array.from({ length: this.linhas.length + 2 }, (_, i) => this.lugar(i - 1));
    const l = lugares.reduce((a, b) => (Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a)).linha;
    const nela = !this.guardado && Math.abs(z - this.dela.z) < this.lado * 0.5 && Math.abs(x - this.dela.x) < this.lado * 0.5;
    if (this.temQuePegar) return nela || p.nivel === 0 ? this.pega() : this.aviso('j_busca', this.dela);
    if (nela) { this.deslizes++; this.bamboleia(); p.m.som.toing(); return this.aviso('j_naopisa'); }
    const px = this.proxima;
    if (p.nivel && l !== px) return void (this.parada = Math.max(this.parada, 3));
    const para = this.lugar(px);
    if (this.bicho && this.bichoLinha === px && Math.abs(this.bicho.position.x - para.x) < 0.42) { this.deslizes++; p.m.som.cuic(); return this.aviso('j_joaninha'); }
    this.pula(px, para);
  }
  private aviso(id: string, c?: Casa): void { this.p.fala(id); if (c) this.parada = 9; }
  private bamboleia(): void { this.p.m.capi.balanca(0.7); }

  private pula(l: number, para: ReturnType<Quadro['lugar']>): void {
    const { p, ela } = this;
    const longe = Math.abs(l - this.linha) > 1;
    const [de] = [this.linha];
    this.linha = l;
    this.parada = this.bambo = 0;
    ela.angulo = this.sentido > 0 ? Math.PI - 0.55 : 0.12;
    p.m.som.pulo();
    ela.salta(longe ? 0.5 : 0.34, longe ? 0.48 : 0.38, 0.1, v3(para.x, 0, para.z), () => this.pousa(l), 0.9);
    this.pe = para.dupla ? 0 : this.pe === 1 || (this.pe === 0 && de % 2) ? -1 : 1;
  }
  private pousa(l: number): void {
    const { p, ela } = this;
    const { som } = p.m;
    som.fx('mole1', 0.35, 1.2);
    for (let i = 0; i < 5; i++) p.m.solta('espuma', ela.p.clone().add(v3(acaso(-0.2, 0.2), 0.03, acaso(-0.1, 0.2))), 0.012, v3(acaso(-0.6, 0.6), acaso(0.2, 0.6), acaso(-0.2, 0.5)), 0.4, 2);
    if (l < 0) return this.saiu();
    som.sino(392 * 2 ** (NOTAS[Math.min(7, l)] / 12));
    if (l < this.linhas.length) { const q = this.lugar(l); p.ganha(1); p.letreiro(q.dupla ? this.linhas[l].map((c) => c.n).join(' e ') : String(q.n), ela.p.clone().add(v3(0, 1.35, 0))); return; }
    // chegou no céu: vira para nós e comemora
    this.sentido = -1;
    this.estado = 'anda';
    ela.angulo = 0;
    p.ganha(3);
    p.m.brilhos(8); p.m.som.brilho();
    document.body.classList.add('no-ceu'); // o balão desce, para não tapar o rosto dela
    p.fala('j_ceu');
    this.torcida.forEach((a) => a.c.agir('palmas'));
    p.m.capi.agir('comemora');
    this.t = 0;
  }
  /** Abaixa e a pedrinha volta para a mão. */
  private pega(): void {
    this.estado = 'pega';
    this.t = 0;
    this.parada = 0;
  }
  private saiu(): void {
    const { p } = this;
    this.rodada++;
    p.ganha(3);
    p.meta(this.rodada, this.total);
    this.estado = 'anda';
    this.ela.angulo = 0;
    if (this.rodada < this.total) { p.m.som.brilho(); p.fala(['certo1', 'certo2'][this.rodada % 2]); p.m.capi.agir('palmas'); this.torcida.forEach((a) => a.c.agir('comemora')); this.t = -0.4; } else { this.estado = 'festa'; p.m.som.festa(); p.fala('j_am_fim'); }
  }
  /** Joga a pedrinha: no fácil cai certinho; nos outros, onde a mira estiver. */
  joga(): void {
    this.estado = 'arremessa';
    this.t = 0;
    this.parada = 0;
  }
  private arremessa(): void {
    const { p } = this;
    const c = this.dela;
    this.naMao = false;
    const mz = p.nivel ? this.mira.position.z : c.z;
    const dentro = this.erros > 2 || Math.abs(mz - c.z) < this.lado * (0.5 + 0.15 * this.erros);
    const z = dentro ? THREE.MathUtils.clamp(mz, c.z - this.lado * 0.38, c.z + this.lado * 0.38) : mz;
    const cai = v3(c.x + acaso(-0.06, 0.06) + this.lado * 0.2 * (c.x ? Math.sign(c.x) : 1), 0.08, z);
    this.erros = dentro ? 0 : this.erros + 1;
    p.m.som.fx('sopro', 0.3, 1.6);
    this.voa(cai, 0.62, 1.05, () => {
      p.m.som.fx('mole2', 0.5, 1.5);
      if (dentro) { this.voa(cai.clone().add(v3(0, 0, -0.05)), 0.2, 0.12, () => { this.estado = 'pula'; p.m.som.sino(784); p.ganha(1, cai); this.parada = p.primeira ? 9 : 0; p.fala('j_pula'); }); return; }
      // errou a casa: a pedrinha quica e volta sozinha, pulando
      this.deslizes++;
      p.m.som.toing();
      p.fala('quase');
      this.voa(null, 0.75, 1.1, () => { this.naMao = true; this.estado = 'mira'; this.t = 0; });
    });
  }
  private voa(para: THREE.Vector3 | null, dur: number, alt: number, fim: () => void): void { this.voo = { t: 0, dur, de: this.pedra.position.clone(), para: para ?? v3(), mao: !para, alt, fim }; }

  passo(dt: number): number {
    if (this.linha < this.linhas.length) document.body.classList.remove('no-ceu');
    const { p, ela, pedra: o } = this;
    const { m, nivel } = p;
    this.t += dt;
    this.vaivem += dt * (3 + this.bambo * 6);
    const anda = ela.passo(dt);
    this.torcida.forEach((a) => a.passo(dt));
    this.ergue += ((this.pe && !ela.pulando ? 1 : 0) - this.ergue) * puxa(dt, 13);

    // a pedrinha: na mão, voando ou no chão
    if (this.voo) {
      const v = this.voo;
      v.t += dt;
      const q = Math.min(1, v.t / v.dur);
      if (v.mao) { ela.c.raiz.updateMatrixWorld(true); ela.c.pontoMao(-1, v.para).y += 0.05; } // a mão mexe: a pedrinha chega onde ela está agora
      o.position.lerpVectors(v.de, v.para, q);
      o.position.y += 4 * q * (1 - q) * v.alt;
      o.rotation.x = q * Math.max(1, Math.round(v.dur * 1.5)) * Math.PI * 2; o.rotation.z = Math.sin(q * Math.PI) * 0.7;
      if (q >= 1) { this.voo = null; o.rotation.set(0, o.rotation.y, 0); v.fim(); }
    } else if (this.naMao || this.guardado) {
      ela.c.raiz.updateMatrixWorld(true);
      o.position.lerp(ela.c.pontoMao(-1, v3()).add(v3(0, 0.05, 0)), puxa(dt, 40));
      foraDe(ela.c, o.position, 0.12); // longe da bochecha
    }
    if (this.estado === 'arremessa') {
      const antes = this.t - dt;
      this.lanca = this.t < 0.3 ? suave(0, 0.26, this.t) : Math.max(-0.5, 1 - (this.t - 0.3) * 14);
      if (antes < 0.36 && this.t >= 0.36) this.arremessa();
    } else this.lanca += -this.lanca * puxa(dt, 9);
    if (this.estado === 'pega') {
      this.abaixa = suave(0, 0.28, this.t) * (1 - suave(0.5, 0.8, this.t));
      if (this.t - dt < 0.3 && this.t >= 0.3) { this.guardado = true; this.voa(null, 0.24, 0.3, () => { /* na mão */ }); p.m.som.sino(880); p.ganha(5, this.pedra.position.clone()); p.fala('j_peguei'); }
      if (this.t > 0.85) { this.estado = 'pula'; this.parada = 0; }
    } else this.abaixa += -this.abaixa * puxa(dt, 9);
    if (this.estado === 'anda' && !ela.andando) {
      if (this.linha === this.linhas.length && this.t > 1.7) this.estado = 'pula';
      if (this.linha === -1 && this.rodada && this.t > 1.5) this.chega();
    }

    // equilíbrio num pé só
    if (this.estado === 'pula' && !ela.pulando) {
      this.parada += dt;
      const f = FOLEGO[nivel];
      if (f && this.pe) {
        this.bambo = suave(0.35, 1, this.parada / f);
        if (this.parada > f && this.parada < 8) { this.deslizes++; this.parada = this.bambo = 0; this.pe = this.pe === 1 ? -1 : 1; this.bamboleia(); m.som.cuic(); p.letreiro('Ops!', ela.p.clone().add(v3(0, 1.3, 0))); }
      }
    }
    this.dicas(dt);
    this.anda(dt);
    if (this.estado === 'festa') {
      const antes = this.festa;
      this.festa += dt;
      const passou = (q: number) => antes < q && this.festa >= q;
      if (passou(0.1)) { ela.angulo = 0; m.brilhos(12); m.coracoes(6); m.capi.agir('comemora'); this.torcida.forEach((a) => a.c.agir('comemora')); }
      if (passou(2.4)) { const [a, b] = CAPRICHO[p.nivel]; p.fim(this.deslizes <= a ? 3 : this.deslizes <= b ? 2 : 1); }
    }
    p.olhar.set(0, this.estado === 'festa' || this.estado === 'anda' ? 0.2 : -0.5);
    m.capi.abrirBoca(ela.noAr ? 0.5 : 0);
    return anda;
  }
  private dicas(dt: number): void {
    const { p } = this;
    const { nivel } = p;
    const pulsa = 0.32 + 0.2 * Math.sin(p.t * 5);
    const a: { x: number; z: number; w: number }[] = [];
    const cansou = nivel === 0 || this.parada > [0, 2.6, 5][nivel];
    if (this.estado === 'mira' && (nivel < 2 || this.t < 2)) a.push({ ...this.dela, w: 1 });
    if (this.estado === 'pula' && !this.ela.pulando && !this.voo && cansou) {
      if (this.temQuePegar) a.push({ ...this.dela, w: 1 });
      else { const l = this.proxima; const q = this.lugar(l); if (l >= 0 && l < this.linhas.length && q.dupla) this.linhas[l].forEach((c) => a.push({ ...c, w: 1 })); else a.push({ ...q, w: l < 0 || l >= this.linhas.length ? 1.25 : 1 }); }
    }
    [this.luz, this.luz2].forEach((o, i) => {
      const k = o.material as THREE.MeshBasicMaterial;
      // a luz apaga numa casa antes de acender na outra
      const fica = a[i] && Math.hypot(o.position.x - a[i].x, o.position.z - a[i].z) < 0.05;
      k.opacity += ((fica ? pulsa : 0) - k.opacity) * puxa(dt, fica ? 9 : 22);
      if (a[i] && (fica || k.opacity < 0.04)) { o.position.x = a[i].x; o.position.z = a[i].z; o.scale.set(a[i].w, 1 / a[i].w, 1); }
    });
    // a mira passeia da casa 1 até o céu
    const k = this.mira.material as THREE.MeshBasicMaterial;
    const mirando = this.estado === 'mira' && nivel > 0;
    k.opacity += ((mirando ? 0.95 : 0) - k.opacity) * puxa(dt, 14);
    if (mirando) {
      const c = this.dela;
      const amp = Math.min(this.comp * 0.36, this.lado * [0, 1.35, 1.9][nivel]) * (1 - 0.26 * Math.min(3, this.erros));
      const zm = Math.min(c.z, this.linhas[0][0].z + this.lado * 0.3 - amp);
      this.mira.position.set(c.x, 0.035, zm + Math.cos(this.t * [0, 2.1, 3][nivel] * (1 + p.fase * 0.03) * (1 - 0.15 * Math.min(3, this.erros))) * amp);
      this.mira.scale.setScalar(1 + 0.12 * Math.sin(this.t * 8));
    }
    const ensina = p.primeira ? this.rodada === 0 : nivel === 0 && this.parada > 5;
    if (ensina && !this.ela.pulando && !this.voo && a.length && (this.estado === 'mira' || this.estado === 'pula')) p.mao(v3(a[0].x, 0.02, a[0].z + 0.05)); else p.mao(null);
  }
  /** A joaninha atravessa uma linha de cada vez. */
  private anda(dt: number): void {
    const b = this.bicho;
    if (!b || this.estado === 'festa') return;
    if (this.espera > 0) {
      this.espera -= dt;
      if (this.espera <= 0) { this.bichoLinha = Math.floor(Math.random() * this.linhas.length); this.bichoLado = Math.random() < 0.5 ? 1 : -1; b.position.set(-this.bichoLado * (this.lado + 1.2), 0.02, this.linhas[this.bichoLinha][0].z + 0.1); b.rotation.y = this.bichoLado * Math.PI / 2; }
      return;
    }
    const v = 0.55 * (0.6 + 0.4 * Math.sin(this.p.t * 5));
    b.position.x += this.bichoLado * v * dt;
    b.position.y = 0.02 + Math.abs(Math.sin(this.p.t * 11)) * 0.012;
    b.rotation.z = Math.sin(this.p.t * 11) * 0.06;
    if (Math.abs(b.position.x) > this.lado + 1.3) { this.espera = acaso(2.5, 5); this.bichoLinha = -9; b.position.x = -9; }
  }
  acaba(): void { document.body.classList.remove('no-ceu'); this.ela.larga(); this.torcida.forEach((a) => a.larga()); this.giz.map!.dispose(); this.giz.dispose(); }
}
