/** Sopa de letras: a palavra está escondida no quadro; a criança passa o dedo por cima dela. */
import * as THREE from 'three';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, QUADRO, Rodada, amigoNoQuadro, cubinho, degrade, inteiro, mistura, placa, quadro, um, v3, vistaQuadro } from './base';
import { ALFABETO, PALAVRAS, simples } from './palavras';
import { coisa, usaveis } from './objetos';

interface Posta { nome: string; id: string; de: [number, number]; ate: [number, number]; achada: boolean }

class Sopa extends Rodada {
  private readonly n: number;
  private grade: string[][] = [];
  private palavras: Posta[] = [];
  private vez = 0;
  private folha!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly marca: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private marcas: THREE.Mesh[] = [];
  private readonly aviso = placa(1.5, 0.52, 0.02);
  private figura: THREE.Group | null = null;
  private inicio: [number, number] | null = null;
  private fim: [number, number] = [0, 0];
  private usadas: string[] = [];
  constructor(p: Palco) {
    super(p, [-1.2, -0.1, 0.35], [[amigoNoQuadro(p.fase)[0][0], 1.25, -0.15, -0.35, 0.7]], 0.78);
    const { nivel: n, fase: f } = p;
    this.n = [4, 5, 6][n] + (f > 6 ? 1 : 0);
    this.total = [4, 6, 8][n] + Math.floor(f / 5) * 2;
    this.tolera = [3, 8];
    p.meta(0, this.total);
    quadro(this, 0xa8703c, degrade('#2f7a55', '#25634a'));
    this.marca = this.risco(0xffe27a, 0.55); this.marca.visible = false;
    this.poe(this.aviso, 0, 0, 0.62);
    p.fala('j_sopa');
    this.nova();
  }
  vista() { return { ...vistaQuadro(), alvo: v3(0, 2.52, -0.6), a: 6.1 }; }
  private get passoDela(): number { return 2.86 / this.n; }
  private em([c, l]: [number, number], z = 0): THREE.Vector3 { const p = this.passoDela; return v3((c - (this.n - 1) / 2) * p, QUADRO.y - (l - (this.n - 1) / 2) * p, QUADRO.z + z); }
  private risco(cor: number, op: number): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1, 6, 18), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); this.g.add(m); return m; }
  private estica(m: THREE.Mesh, a: [number, number], b: [number, number]): void {
    const [p, q] = [this.em(a), this.em(b)], d = p.distanceTo(q), r = this.passoDela * 0.42;
    m.geometry.dispose(); m.geometry = new THREE.CapsuleGeometry(r, Math.max(0.001, d), 6, 18);
    m.position.copy(p).add(q).multiplyScalar(0.5).setZ(QUADRO.z - 0.05); m.scale.set(1, 1, 0.04);
    m.rotation.z = Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2; m.visible = true;
  }
  private nova(): void {
    const { n, nivel } = this;
    for (const m of this.marcas.splice(0)) m.removeFromParent();
    // direções: deitada; em pé; e na diagonal só no difícil
    const dir: [number, number][] = nivel === 0 ? [[1, 0]] : nivel === 1 ? [[1, 0], [0, 1]] : [[1, 0], [0, 1], [1, 1]];
    const quantas = Math.min(this.total - this.feito, 2);
    const boas = mistura(simples(PALAVRAS).filter((q) => q.nome.length >= 3 && q.nome.length <= n && !this.usadas.includes(q.id) && usaveis([q.id]).length));
    if (boas.length < 8) this.usadas = [];
    for (;;) {
      this.grade = Array.from({ length: n }, () => Array<string>(n).fill(''));
      this.palavras = [];
      for (const q of boas) {
        if (this.palavras.length >= quantas) break;
        for (let k = 0; k < 40; k++) {
          const [dx, dy] = um(dir), t = q.nome.length;
          const [c, l] = [inteiro(0, n - 1 - dx * (t - 1)), inteiro(0, n - 1 - dy * (t - 1))];
          if (![...q.nome].every((x, i) => { const g = this.grade[l + dy * i][c + dx * i]; return !g || g === x; })) continue;
          [...q.nome].forEach((x, i) => { this.grade[l + dy * i][c + dx * i] = x; });
          this.palavras.push({ ...q, de: [c, l], ate: [c + dx * (t - 1), l + dy * (t - 1)], achada: false });
          break;
        }
      }
      if (this.palavras.length === quantas) break;
      boas.push(boas.shift()!);
    }
    this.usadas.push(...this.palavras.map((q) => q.id));
    // no fácil, o resto são letras que não aparecem nas palavras: fica menos confuso
    const resto = nivel === 0 ? ALFABETO.filter((x) => !this.palavras.some((q) => q.nome.includes(x))) : ALFABETO;
    for (const l of this.grade) l.forEach((x, i) => { if (!x) l[i] = um(resto); });
    const px = 96, tela = document.createElement('canvas'); tela.width = tela.height = px * n;
    const x = tela.getContext('2d')!; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${px * 0.66}px 'Lilita One', sans-serif`; x.fillStyle = '#fffaf0';
    this.grade.forEach((l, j) => l.forEach((q, i) => x.fillText(q, (i + 0.5) * px, (j + 0.54) * px)));
    const t = new THREE.CanvasTexture(tela); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (this.folha) { this.folha.material.map?.dispose(); this.folha.removeFromParent(); }
    const lado = this.passoDela * n;
    this.folha = this.poe(new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), 0, QUADRO.y, QUADRO.z + 0.02);
    this.cresce(this.folha, 0, 0.35);
    this.vez = 0;
    this.pede();
    this.preso = 0.45;
  }
  private pede(): void {
    const q = this.palavras[this.vez];
    this.aviso.userData.escreve(q.nome);
    this.pula(this.aviso, 0.1);
    if (this.figura) this.some(this.figura);
    this.figura = this.poe(coisa(q.id, 0.52), 0, 0.56, 0.55);
    this.cresce(this.figura, 0.1);
  }
  private celula(d: Dedo): [number, number] | null {
    const q = this.noPlano(d, QUADRO.z, v3(0, 0, 1)); if (!q) return null;
    const p = this.passoDela, c = Math.round(q.x / p + (this.n - 1) / 2), l = Math.round((QUADRO.y - q.y) / p + (this.n - 1) / 2);
    return c < -0.6 || l < -0.6 || c > this.n - 0.4 || l > this.n - 0.4 ? null : [THREE.MathUtils.clamp(c, 0, this.n - 1), THREE.MathUtils.clamp(l, 0, this.n - 1)];
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'desce') { this.inicio = this.celula(d); if (this.inicio) { this.fim = this.inicio; this.estica(this.marca, this.inicio, this.fim); this.m.som.fx('toc', 0.2, 1.4); } return; }
    if (!this.inicio) return;
    if (tipo === 'anda') {
      const q = this.celula(d); if (!q) return;
      // o risco sempre fica reto: deitado, em pé ou na diagonal
      let [dx, dy] = [q[0] - this.inicio[0], q[1] - this.inicio[1]];
      const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), k = Math.max(Math.abs(dx), Math.abs(dy));
      [dx, dy] = [Math.round(Math.cos((a * Math.PI) / 4)) * k, Math.round(Math.sin((a * Math.PI) / 4)) * k];
      const f: [number, number] = [this.inicio[0] + dx, this.inicio[1] + dy];
      if (f[0] < 0 || f[1] < 0 || f[0] >= this.n || f[1] >= this.n || (f[0] === this.fim[0] && f[1] === this.fim[1])) return;
      this.fim = f; this.estica(this.marca, this.inicio, f); this.m.som.fx('tique', 0.18, 1 + k * 0.1);
      return;
    }
    const [a, b] = [this.inicio, this.fim];
    this.inicio = null; this.marca.visible = false;
    if (a[0] === b[0] && a[1] === b[1]) return;
    const igual = (x: [number, number], y: [number, number]) => x[0] === y[0] && x[1] === y[1];
    const q = this.palavras[this.vez];
    if (!((igual(a, q.de) && igual(b, q.ate)) || (igual(b, q.de) && igual(a, q.ate)))) { this.errou(); return; }
    q.achada = true;
    const m = this.risco(CORES6[this.feito % 6], 0.75); this.estica(m, a, b); this.marcas.push(m);
    this.preso = 9;
    this.acertou(this.em(b, 0.3).add(v3(0, 0.3, 0)), 12);
    if (this.figura) this.pula(this.figura, 0.25, 0.6);
    if (this.acabando) return;
    this.depois(0.9, () => { this.preso = 0; if (++this.vez < this.palavras.length) this.pede(); else this.nova(); });
  };
  protected roda(): void { this.p.olhar.set(0.25, 0.45); }
  gesto() { const q = this.palavras[this.vez]; return q && !q.achada ? { de: this.em(q.de), ate: this.em(q.ate) } : null; }
}
export const sopa: Jogo = { id: 'sopa', tipo: 'letras', abre: 9, nome: 'Sopa de letras', foco: 60, icone: 'j_sopa', cria: (p) => new Sopa(p), objeto: () => { const g = new THREE.Group(); ['S', 'O', 'L', 'A'].forEach((c, i) => { const o = cubinho(c, [0x2f7a55, 0xf4c440, 0xf4c440, 0x2f7a55][i], 0.46); o.position.set((i % 2) * 0.5 - 0.25, i < 2 ? 0.5 : 0, 0); g.add(o); }); return g; } };
