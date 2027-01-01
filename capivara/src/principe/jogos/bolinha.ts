/** Busca a bolinha: a criança arrasta até o círculo e solta; ele corre, pega com a boca e traz até ela. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { sorteio, v3 } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele, jogoDele, marca } from './base';

const BY = 0.13, CASA = v3(0.0, BY, 1.3), LADO = { x: 0.78, z: 1.12 };
/** Até onde a bolinha vai: dentro da cerca e sem encostar na árvore. */
const CAMPO = { x: 1.55, perto: -0.1, longe: -3.9 };
export function bolinha(): THREE.Group {
  const o = new Obra(); o.cor(0xcfe05a, 0.85).bola(BY, 0, 0, 0, 1, 1, 1, 0, 0, 0, 24).cor(0xffffff, 0.7);
  for (const l of [1, -1]) o.aro(BY * 0.86, 0.009, 0, 0, l * BY * 0.46, 0, 0, 0, Math.PI * 2, 30);
  return o.fecha();
}
/** O pedaço do chão que fica escondido atrás dela. */
const tapa = (x: number, z: number) => x < -0.1 && z > -1.9;
class Bolinha extends RodadaDele {
  private readonly bola = this.poe(bolinha(), CASA.x, CASA.y, CASA.z);
  private readonly alvo: THREE.Group;
  private readonly raio: number;
  private readonly poca: THREE.Group | null = null;
  private readonly PR = 0.62;
  private readonly pontos: THREE.Mesh[] = [];
  private tx = 0; private tz = -2; private lado = 1; private anda = 0;
  private pega = false; private voa = false; private ultima = false; private pisou = 0; private cai: THREE.Vector3 | null = null;
  constructor(p: Palco) {
    super(p, [-0.95, 1.0, 0.75], [LADO.x, LADO.z, -0.5], 0.6);
    const { nivel: n, fase: f } = p;
    this.total = [4, 5, 6][n] + Math.floor(f / 4);
    this.tolera = [1, 3];
    this.raio = [0.72, 0.58, 0.48][n] - f * 0.008;
    this.anda = n === 0 ? 0 : ([0, 0.3, 0.5][n] + f * 0.03);
    p.meta(0, this.total);
    this.alvo = this.poe(marca(0xffc23d, this.raio));
    if (n === 2 || (n === 1 && f > 3)) {
      const o = new Obra(); // uma poça de três redondos, com a terra molhada em volta e dois brilhos
      const r = this.PR, rodas = [[0, 0, 0.8], [0.34, 0.12, 0.58], [-0.36, -0.1, 0.56]];
      o.cor(0x9a7448, 1); for (const [x, z, k] of rodas) o.tubo(r * (k + 0.1), r * (k + 0.1), 0.01, x * r, 0.002, z * r, 0, 0, 0, 30);
      o.cor(0x86bfdd, 0.15, 'liso'); for (const [x, z, k] of rodas) o.tubo(r * k, r * k, 0.014, x * r, 0.003, z * r, 0, 0, 0, 30);
      o.cor(0xeaf6fc, 0.3).bola(0.1, -r * 0.3, 0.017, -r * 0.3, 1.5, 0.02, 0.5).bola(0.05, r * 0.42, 0.017, -r * 0.1, 1.5, 0.02, 0.5);
      this.poca = this.poe(o.fecha());
    }
    const bolha = new THREE.SphereGeometry(0.05, 8, 6), luz = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95 });
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(bolha, luz); b.visible = false; this.pontos.push(this.poe(b)); }
    p.fala('j_pr_bolinha');
    this.nova(true);
  }
  vista() { return { alvo: v3(0, 0.45, -1.05), l: 3.8, a: 5.0, de: v3(0, 0.95, 1) }; }
  private nova(primeira = false): void {
    const { nivel: n, fase: f } = this.p, longe = [-2.5, -3.1, -3.6][n] - f * 0.02;
    const antes = this.tx;
    for (let i = 0; i < 20; i++) { this.tx = sorteio(-1, 1) * (CAMPO.x - this.raio * 0.75); this.tz = sorteio(longe, primeira ? longe + 1 : -0.9); if (Math.abs(this.tx - antes) > 0.5 && !tapa(this.tx, this.tz)) break; }
    this.lado = Math.random() < 0.5 ? 1 : -1;
    if (this.poca) for (let i = 0; i < 40; i++) { this.poca.position.set(sorteio(-0.95, 0.95), 0, sorteio(-2.9, -0.7)); if (!tapa(this.poca.position.x, this.poca.position.z) && Math.hypot(this.poca.position.x - this.tx, this.poca.position.z - this.tz) > this.PR + this.raio + 0.1 + (this.anda ? 0.35 : 0)) break; }
    this.alvo.position.set(this.tx, 0, this.tz); this.cresce(this.alvo, 0, 0.35); if (this.poca) this.cresce(this.poca, 0.05, 0.3);
    this.voa = false; this.cai = null; this.preso = 0.25;
  }
  /** Onde ela vai cair, sem sair do campo. */
  private mira(d: Dedo): THREE.Vector3 | null {
    const q = this.noPlano(d, 0); if (!q) return null;
    return v3(THREE.MathUtils.clamp(q.x, -CAMPO.x, CAMPO.x), BY, THREE.MathUtils.clamp(q.z, CAMPO.longe, CAMPO.perto));
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (this.voa) return;
    if (tipo === 'desce') { this.pega = !!this.perto(d, [this.bola], (b) => b.position, 90); if (this.pega) this.m.som.fx('mole1', 0.25, 1.3); return; }
    if (!this.pega) return;
    const q = this.mira(d), vale = !!q && q.z < 0.1;
    if (tipo === 'anda') { this.pontos.forEach((b, i) => { b.visible = vale; if (vale) this.arco(b.position, CASA, q!, (i + 1) / 7); }); this.lulu.olhar.x = THREE.MathUtils.clamp(d.x / this.m.medida.l - 0.6, -0.6, 0.6); return; }
    this.pega = false; this.pontos.forEach((b) => { b.visible = false; });
    if (vale) this.joga(q!);
  };
  private arco(out: THREE.Vector3, de: THREE.Vector3, ate: THREE.Vector3, k: number): void { out.lerpVectors(de, ate, k); out.y += Math.sin(k * Math.PI) * (0.5 + de.distanceTo(ate) * 0.2); }
  private joga(q: THREE.Vector3): void {
    this.voa = true; this.preso = 99; this.cai = q;
    const de = this.bola.position.clone(), dur = 0.45 + de.distanceTo(q) * 0.09;
    this.ela.c.agir('forca'); this.m.som.fx('vupt2', 0.3, 1.1); this.late('brinca', false);
    // ele sai correndo assim que ela voa, e chega um pouquinho depois
    this.depois(0.22, () => this.busca(q));
    this.anima(dur, (k) => { this.arco(this.bola.position, de, q, k); this.bola.rotation.x = -k * 15; }, () => {
      const naPoca = !!this.poca && Math.hypot(q.x - this.poca.position.x, q.z - this.poca.position.z) < this.PR;
      const dentro = !naPoca && Math.hypot(q.x - this.alvo.position.x, q.z - this.alvo.position.z) < this.raio + 0.06;
      if (naPoca) { this.m.som.fx('agua2', 0.4, 1); this.respinga(q.x, q.z, 9, 1); } else this.m.som.fx('toc', 0.3, 1.2);
      this.anima(0.5, (k) => { this.bola.position.y = BY + Math.abs(Math.sin(k * Math.PI * 2)) * (naPoca ? 0.05 : 0.34) * (1 - k); this.bola.rotation.x = -15 - k * 3; });
      // a última só conta quando ele traz a bolinha: a festa espera por ele
      if (dentro) { this.ultima = this.feito + 1 >= this.total; this.acertou(v3(q.x, 0.6, q.z), Math.hypot(q.x - this.alvo.position.x, q.z - this.alvo.position.z) < this.raio * 0.4 ? 15 : 10, !this.ultima); } else this.errou();
      this.anima(0.45, (k) => this.alvo.scale.setScalar(Math.max(0.001, k < 0.35 ? 1 + k * 0.5 : 1.18 * (1 - (k - 0.35) / 0.65))));
    });
  }
  private busca(q: THREE.Vector3): void {
    const d = this.dog, perto = v3(d.p.x - q.x, 0, d.p.z - q.z).normalize().multiplyScalar(0.34);
    d.vai(q.x + perto.x, q.z + perto.z, 3.3, () => {
      this.viraPara(q.x, q.z); this.focinho();
      this.depois(0.32, () => {
        this.carrega = this.bola; this.bola.scale.setScalar(0.92); this.m.som.fx('mole2', 0.28, 1.4);
        // volta por fora dela, e solta a bolinha no lugar de sempre
        d.vai(LADO.x, LADO.z, 2.9, () => {
          this.carrega = null; d.angulo = -0.5; this.bola.scale.setScalar(1);
          this.leva(this.bola, CASA.clone(), 0.3, 0.14, () => {
            this.late('feliz'); this.m.capi.agir('palmas');
            if (this.feito === 1 && this.p.primeira) this.p.fala('j_pr_bolinha2');
            if (this.ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.jeito = 'senta'; this.vence(0.1); return; }
            this.nova();
          });
        });
      });
    });
  }
  /** Um punhado de gotas onde alguém pisou na poça. */
  private respinga(x: number, z: number, n: number, forca: number): void { for (let i = 0; i < n; i++) this.m.solta('agua', v3(x, 0.05, z), sorteio(0.03, 0.03 + 0.05 * forca), v3(sorteio(-1, 1) * forca, sorteio(1, 2) * forca, sorteio(-0.5, 0.7) * forca), 0.6, 5); }
  protected roda(dt: number): void {
    const a = this.alvo, d = this.dog.p;
    // ele passa correndo pela poça e espirra água
    if (this.poca && this.dog.andando && (this.pisou -= dt) < 0 && Math.hypot(d.x - this.poca.position.x, d.z - this.poca.position.z) < this.PR) { this.pisou = 0.16; this.respinga(d.x, d.z, 3, 0.7); this.m.som.fx('agua2', 0.14, 1.5); }
    if (this.anda && !this.cai) { const lim = CAMPO.x - this.raio * 0.8; this.tx += this.lado * this.anda * dt; if (Math.abs(this.tx) > lim) { this.tx = Math.sign(this.tx) * lim; this.lado = -Math.sign(this.tx); } else if (this.poca && Math.hypot(this.tx - this.poca.position.x, this.tz - this.poca.position.z) < this.PR + this.raio * 0.8) this.lado = Math.sign(this.tx - this.poca.position.x) || 1; a.position.x = this.tx; }
    (a.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.opacity = 0.24 + Math.sin(this.t * 4) * 0.08;
    this.p.olhar.set(THREE.MathUtils.clamp(0.4 + (this.cai ? this.bola.position.x : this.tx) * 0.2, -0.3, 0.8), this.voa ? -0.05 : -0.25);
    if (!this.voa) this.lulu.olhar.lerp(new THREE.Vector2(-0.2, -0.3), 0.1);
  }
  gesto() { return this.voa ? null : { de: this.bola.position.clone(), ate: v3(THREE.MathUtils.clamp(this.tx + this.lado * this.anda * 0.1, -CAMPO.x, CAMPO.x), 0, this.tz) }; }
}
export const bolinhaDele = jogoDele('bolinha', 'Busca a bolinha', 1, (p) => new Bolinha(p), 80);
