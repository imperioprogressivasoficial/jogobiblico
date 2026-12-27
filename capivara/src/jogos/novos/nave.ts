/** Foguete das estrelas: leve o foguete com o dedo, junte as estrelas e desvie das pedras. */
import * as THREE from 'three';
import { Obra, estrela } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, sorteio, v3 } from './base';

function foguete(): THREE.Group {
  const o = new Obra();
  o.cor(0xfffaf0, 0.4).torno([[0, 0.08], [0.16, 0.08], [0.21, 0.3], [0.19, 0.56], [0.1, 0.78], [0, 0.92]], 0, 0, 0, 28).cor(CORES6[0], 0.4).torno([[0, 0.68], [0.15, 0.68], [0.075, 0.85], [0, 0.95]], 0, 0, 0, 28);
  for (const s of [-1, 0, 1]) o.cubo(0.05, 0.3, 0.17, s * 0.2, 0, s ? 0 : 0.18, 0, 0, s * 0.35, 0.02);
  o.cor(0x4f8fd4, 0.3).tubo(0.1, 0.1, 0.03, 0, 0.45, 0.18, Math.PI / 2, 0, 0, 24).cor(0xf4c440, 0.4).aro(0.1, 0.022, 0, 0.45, 0.2);
  return o.fecha();
}
function pedra(): THREE.Group { const o = new Obra(); o.cor(0x8f86a5, 1, 'pedra').bola(0.26, 0, 0, 0, 1.1, 0.95, 1).bola(0.17, 0.14, 0.1, 0.05).bola(0.15, -0.15, -0.08, 0.08).cor(0x6d6484, 1, 'pedra').bola(0.07, 0.06, -0.04, 0.23, 1, 1, 0.4).bola(0.05, -0.1, 0.12, 0.2, 1, 1, 0.4).bola(0.045, 0.2, 0.14, 0.17, 1, 1, 0.4); return o.fecha(); }
interface Vem { o: THREE.Object3D; x: number; y: number; v: number; bom: boolean; gira: number }
/** A altura do chão da lua. */
const LUA = (x: number, z: number) => -0.06 + 0.5 * Math.sqrt(1 - (x / 9) ** 2 - ((z - 0.6) / 6) ** 2);
const Z = 0, CHAO = 1.62, TOPO = 4.9, LADO = 1.45;

class Nave extends Rodada {
  private readonly nave = this.poe(foguete(), 0, CHAO, Z);
  private readonly fogo: THREE.Mesh;
  private vem: Vem[] = [];
  private querX = 0;
  private prox = 0.8;
  private leva2 = 0;
  private escudo = 0;
  private readonly rapidez: number;
  private readonly mE: THREE.Group;
  private readonly mP = pedra();
  private readonly ceu: THREE.Texture;
  private pega = 0;
  constructor(p: Palco) {
    super(p, [-1.05, 0.75, 0.35], [[VIZINHOS[(p.fase + 1) % 4], 1.05, 0.7, -0.35, 0.56]], 0.64);
    const { nivel: n, fase: f } = p;
    this.total = [12, 18, 24][n] + f;
    this.tolera = [1, 4];
    this.rapidez = [1.25, 1.75, 2.25][n] + f * 0.04;
    p.meta(0, this.total);
    // o espaço: um céu que passa devagar, e a lua embaixo
    const c = document.createElement('canvas'); c.width = 256; c.height = 512;
    const x = c.getContext('2d')!; const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1a1f52'); g.addColorStop(0.5, '#33327a'); g.addColorStop(1, '#1a1f52'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + (i % 6) * 0.11})`; x.beginPath(); x.arc((i * 97) % 256, (i * 151) % 512, 0.7 + (i % 3) * 0.5, 0, 7); x.fill(); }
    for (const [a, b, r, cor] of [[60, 110, 26, '#c98ab8'], [205, 300, 18, '#e8b45a'], [90, 420, 14, '#7cc3e8']] as [number, number, number, string][]) { x.fillStyle = cor; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(a - r * 0.3, b - r * 0.3, r * 0.45, 0, 7); x.fill(); }
    this.ceu = new THREE.CanvasTexture(c); this.ceu.colorSpace = THREE.SRGBColorSpace; this.ceu.wrapS = this.ceu.wrapT = THREE.RepeatWrapping; this.ceu.repeat.set(5, 2.5);
    this.poe(new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: this.ceu, toneMapped: false })), 0, 5, -1.4);
    this.obra((o) => { o.cor(0xd9d3e6, 1, 'pedra').geo(new THREE.SphereGeometry(1, 72, 24, 0, 6.2832, 0, Math.PI / 2), new THREE.Matrix4().makeScale(9, 0.5, 6).setPosition(0, -0.06, 0.6)).cor(0xb9b1cc, 1, 'pedra'); for (const [a, b, r] of [[-0.2, 1.7, 0.3], [0.55, 2.3, 0.2], [-1.2, 2.5, 0.24], [1.6, 2.1, 0.26], [0.1, 0.9, 0.16], [-0.6, 3.1, 0.3], [1.0, 3.2, 0.22]]) o.tubo(r, r, 0.02, a, LUA(a, b) - 0.008, b, 0, 0, 0, 26); });
    const e = new Obra(); e.cor(0xffd23f, 0.35, 'liso', 0.5).forma(estrela(), 0.09, 0, 0, 0, 0, 0, 0, 0.25, 0.035); this.mE = e.fecha();
    this.fogo = this.poe(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 14).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffa32e, toneMapped: false })));
    this.ela.chao = LUA(-1.12, 1.0); this.ela.poe(-1.12, 1.0, 0.35); for (const a of this.turma) { a.chao = LUA(1.14, 0.95); a.poe(1.14, 0.95, -0.35); }
    p.fala('j_nave');
  }
  vista() { return { alvo: v3(0, 2.35, 0), l: 3.5, a: 5.2, de: v3(0, 0.02, 1) }; }
  acaba(): void { this.ceu.dispose(); super.acaba(); }
  protected toca = (tipo: string, d: Dedo): void => { if (tipo === 'sobe') return; const q = this.noPlano(d, Z, v3(0, 0, 1)); if (q) this.querX = THREE.MathUtils.clamp(q.x, -LADO, LADO); };
  /** Cada leva vem com espaço para passar: nunca fecha o caminho inteiro. */
  private nasce(): void {
    const { nivel: n } = this;
    this.leva2++;
    const faixas = [-1.2, -0.6, 0, 0.6, 1.2];
    const pedras = n === 0 ? (this.leva2 % 2 ? 1 : 0) : n === 1 ? 1 + (this.leva2 % 3 === 0 ? 1 : 0) : 2 + (this.leva2 % 3 === 0 ? 1 : 0);
    const onde = faixas.slice().sort(() => Math.random() - 0.5);
    for (let i = 0; i < pedras; i++) { const o = this.poe(this.mP.clone(), onde[i], TOPO, Z); const s = sorteio(0.85, 1.15); o.scale.setScalar(s); this.vem.push({ o, x: onde[i], y: TOPO + sorteio(0, 0.3), v: this.rapidez, bom: false, gira: sorteio(-2, 2) }); }
    const boas = n === 0 ? 2 : 1 + (Math.random() < 0.5 ? 1 : 0);
    const x = onde[pedras];
    for (let i = 0; i < boas; i++) { const o = this.poe(this.mE.clone(), x, TOPO, Z); this.vem.push({ o, x, y: TOPO + 0.2 + i * 0.62, v: this.rapidez, bom: true, gira: 1.6 }); }
  }
  protected roda(dt: number): void {
    this.ceu.offset.y += dt * 0.05 * this.rapidez;
    const { nave } = this;
    const antes = nave.position.x;
    nave.position.x += (this.querX - antes) * (1 - Math.exp(-dt * 13));
    nave.rotation.z = THREE.MathUtils.clamp((antes - nave.position.x) / Math.max(dt, 0.001) * 0.11, -0.45, 0.45);
    nave.position.y = CHAO + Math.sin(this.t * 2.4) * 0.05 + (this.acabando ? Math.min(6, this.festa * this.festa * 1.6) : 0);
    this.escudo -= dt; nave.visible = this.escudo <= 0 || Math.floor(this.escudo * 12) % 2 === 0;
    this.fogo.position.set(nave.position.x + nave.rotation.z * 0.1, nave.position.y - 0.1, Z); this.fogo.scale.setScalar(0.85 + Math.sin(this.t * 40) * 0.18);
    this.p.olhar.set(THREE.MathUtils.clamp(nave.position.x * 0.3 + 0.25, -0.5, 0.7), 0.4);
    if (!this.acabando) { this.prox -= dt; if (this.prox <= 0) { this.nasce(); this.prox = [1.55, 1.3, 1.12][this.nivel] * (1.25 / Math.max(1.25, this.rapidez * 0.75)); } }
    for (const q of this.vem.slice()) {
      q.y -= q.v * dt;
      q.o.position.set(q.x, q.y, Z); if (q.bom) q.o.rotation.y = Math.sin(this.t * 2.6 + q.x * 3) * 0.55; else q.o.rotation.z += dt * q.gira;
      const [dx, dy] = [q.x - nave.position.x, q.y - (nave.position.y + 0.45)];
      if (!this.acabando && Math.abs(dx) < (q.bom ? 0.44 : 0.36) && Math.abs(dy) < (q.bom ? 0.56 : 0.48)) {
        if (q.bom) { this.tira(q); this.pega++; this.acertou(v3(q.x, q.y + 0.3, Z + 0.3)); continue; }
        if (this.escudo <= 0) { this.tira(q); this.escudo = 1.5; this.m.som.fx('plof', 0.4, 0.7); this.errou(); continue; }
      }
      if (q.y < 0.75 || (this.acabando && this.festa > 0.3)) this.tira(q);
    }
  }
  private tira(q: Vem): void { this.vem.splice(this.vem.indexOf(q), 1); this.some(q.o, 0, 0.18); }
  /** Vai para a coluna mais segura que tenha estrela. */
  piloto(): void {
    const eu = this.nave.position.x, y = this.nave.position.y + 0.45;
    let [melhor, nota] = [eu, -1e9];
    for (let x = -LADO; x <= LADO; x += 0.1) {
      let k = -Math.abs(x - eu) * 0.5;
      for (const q of this.vem) { const f = q.y - y; if (f < -0.55 || f > 3) continue; const perto = Math.abs(q.x - x); if (q.bom) { if (perto < 0.3) k += 3 / (1 + Math.max(0, f)); } else { const passa = q.x > Math.min(eu, x) - 0.42 && q.x < Math.max(eu, x) + 0.42; if (perto < 0.48) k -= 9 / (0.4 + Math.max(0, f)); if (passa && f < 0.75) k -= 14; } }
      if (k > nota) { nota = k; melhor = x; }
    }
    this.querX = melhor;
  }
  gesto() { const q = this.vem.filter((x) => x.bom && x.y > 2.1).sort((a, b) => a.y - b.y)[0]; return q ? { de: v3(this.nave.position.x, this.nave.position.y + 0.3, Z), ate: v3(q.x, this.nave.position.y + 0.3, Z) } : null; }
}
export const nave: Jogo = { id: 'nave', tipo: 'agilidade', abre: 11, nome: 'Foguete das estrelas', foco: 60, icone: 'j_nave', cria: (p) => new Nave(p), objeto: () => { const g = foguete(); const o = new Obra(); o.cor(0xffa32e, 0.4, 'liso', 0.6).torno([[0, -0.24], [0.09, 0.02], [0, 0.06]], 0, 0, 0, 16).cor(0xffd23f, 0.35, 'liso', 0.3).forma(estrela(), 0.07, 0.42, 0.72, 0, 0, 0, 0, 0.15, 0.025).forma(estrela(), 0.06, -0.4, 0.4, 0, 0, 0, 0, 0.11, 0.02); g.add(o.fecha()); const h = new THREE.Group(); g.rotation.z = -0.35; h.add(g); return h; } };
