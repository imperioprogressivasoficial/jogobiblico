/** O Mestre Panda: sentado, sem pressa nenhuma, sempre com um bambu. Ele não fala: mastiga, ri, acena e dorme (ferramentas/panda.py). */
import * as THREE from 'three';
import { buscaMolde, peca, veste, type Molde } from './molde';

const { sin, PI, exp, max, min, abs } = Math, macio = (k: number): number => k * k * (3 - 2 * k);
let molde: Molde | null = null;
export const buscaPanda = (): Promise<void> => buscaMolde('./principe/panda.bin').then((m) => { molde = m; });
/** O que ele sabe fazer, e quanto tempo leva. */
const GESTOS = { acena: 1.7, ri: 1.5, respira: 2.6, palmas: 1.6 } as const;
export type GestoPanda = keyof typeof GESTOS;
export class Panda {
  readonly raiz = new THREE.Group(); private readonly o: Record<string, THREE.Bone>; private readonly casa: Record<string, THREE.Vector3>; private readonly corpo: THREE.SkinnedMesh; private readonly desfaz: () => void; private readonly vivo: THREE.Object3D[] = []; private readonly fecha: THREE.Object3D[] = []; private readonly contente: THREE.Object3D[] = []; private readonly boca: THREE.Object3D; private readonly riso: THREE.Object3D; readonly bambu: THREE.Group;
  t = Math.random() * 9; /** Para onde a cabeça olha: lado e cima. */ readonly olha = new THREE.Vector2(); /** Mastigando o bambu. */ come = true; /** Dormindo sentado. */ dorme = false; /** Onde fica a mão que segura a linha ou a lanterna. */ readonly mao = new THREE.Group();
  private ix = 0; private iy = 0; private pisca = 2; private so = 0; private co = 1; private q: GestoPanda | null = null; private qt = 0; private avisa: (() => void) | null = null;
  constructor() {
    const v = veste(molde!, 0.06, [0, -0.45, -0.1], 74), C = molde!.ossos[2][2]; this.o = v.o; this.casa = v.casa; this.corpo = v.corpo; this.desfaz = v.solta; this.raiz.add(this.corpo); const cab = v.o.cabeca, em = (g: THREE.Object3D, x: number, y: number, z: number): void => { g.position.set(x - C[0], y - C[1], z - C[2]); cab.add(g); };
    for (const s of [1, -1]) {
      const e = new THREE.Group(); em(e, 0.146 * s, 1.222, 0.338); e.rotation.set(-0.06, 0.4 * s, 0);
      const abre = peca((o) => o.cor(0x6a4a38, 0.2).bola(0.062, 0, 0, -0.004, 1, 1.06, 0.6, 0, 0, 0, 18).cor(0x120a09, 0.06).bola(0.05, 0, 0, 0.011, 1, 1.06, 0.66, 0, 0, 0, 18).cor(0xffffff, 1, 'liso', 1).bola(0.018, 0.015 - 0.006 * s, 0.024, 0.036, 1, 1, 0.4, 0, 0, 0, 10).bola(0.008, -0.016, -0.02, 0.038, 1, 1, 0.4, 0, 0, 0, 8));
      const dorme = peca((o) => o.cor(0x443d46, 0.95).bola(0.06, 0, 0, -0.004, 1, 1.05, 0.55, 0, 0, 0, 16).cor(0xf1e6d8, 0.8).aro(0.043, 0.0085, 0, 0.012, 0.03, 0, 0, PI * 1.1, PI * 0.8, 12, 1, 0.72)), ri = peca((o) => o.cor(0x443d46, 0.95).bola(0.06, 0, 0, -0.004, 1, 1.05, 0.55, 0, 0, 0, 16).cor(0xf1e6d8, 0.8).aro(0.043, 0.0085, 0, -0.018, 0.03, 0, 0, PI * 0.1, PI * 0.8, 12, 1, 0.8)); dorme.visible = ri.visible = false; e.add(abre, dorme, ri); this.vivo.push(abre); this.fecha.push(dorme); this.contente.push(ri);
    }
    em(peca((o) => o.cor(0x2a2024, 0.26).bola(0.05, 0, 0, 0, 1.25, 0.8, 0.7, 0, 0, 0, 16).cor(0xffffff, 0.3, 'liso', 0.5).bola(0.012, 0.016, 0.018, 0.026, 1.5, 0.8, 0.4, 0, 0, 0, 8)), 0, 1.142, 0.418);
    const fz = (x: number, y: number): number => 0.335 + 0.092 * Math.sqrt(max(0.02, 1 - (x / 0.122) ** 2 - ((y - 1.108) / 0.09) ** 2)) + 0.017;
    this.boca = peca((o) => { const l: [number, number, number][] = []; for (let i = -6; i <= 6; i++) { const x = i * 0.0105, y = 1.078 - 0.014 * abs(sin((i / 6) * PI)) + abs(x) * 0.14; l.push([x, y, fz(x, y)]); } o.cor(0x2a2024, 0.7).fio(l, 0.0062, 18).fio([[0, 1.079, fz(0, 1.079)], [0, 1.11, fz(0, 1.11)]], 0.0055, 5); }); em(this.boca, 0, 0, 0);
    this.riso = peca((o) => o.cor(0x7c2f35, 0.7).bola(0.042, 0, 1.058, 0.414, 1.2, 0.9, 0.5, 0.3, 0, 0, 16).cor(0xf08f8c, 0.6).bola(0.027, 0, 1.044, 0.423, 1.2, 0.65, 0.5, 0.35, 0, 0, 12)); em(this.riso, 0, 0, 0); this.riso.visible = false;
    this.bambu = peca((o) => { o.cor(0x8dbb54, 0.55); for (let i = 0; i < 4; i++) o.tubo(0.021, 0.021, 0.15, 0, -0.2 + i * 0.155, 0, 0, 0, 0, 10); o.cor(0x6f9a3d, 0.6); for (let i = 1; i < 4; i++) o.aro(0.022, 0.006, 0, -0.203 + i * 0.155, 0, PI / 2); o.cor(0x6fae4b, 0.7); for (const [y, a, b] of [[0.26, 0.9, 0.3], [0.4, -0.8, 1.9], [0.42, 0.5, 3.6]] as const) o.bola(0.07, sin(b) * 0.06, y, Math.cos(b) * 0.06, 0.32, 1, 0.12, 0.3, b, a, 12); });
    this.mao.position.set(-0.02, -0.11, 0.24); v.o.maoE.add(this.mao); this.mao.add(this.bambu); this.bambu.rotation.set(0.5, 0, 0.5); this.raiz.traverse((q) => { q.raycast = () => {}; }); this.passo(0);
  }
  faz(g: GestoPanda): Promise<void> { this.avisa?.(); this.q = g; this.qt = 0; return new Promise((r) => { this.avisa = r; }); }
  passo(dt: number): void {
    this.t += dt; const { o, casa, t } = this, p = (v: number): number => (dt ? 1 - exp(-dt * v) : 1); this.ix += (this.olha.x - this.ix) * p(5); this.iy += (this.olha.y - this.iy) * p(5); this.so += (Number(this.dorme) - this.so) * p(2.5);
    let k = 0, ent = 0; const g = this.q; if (g) { this.qt += dt; k = min(1, this.qt / GESTOS[g]); ent = macio(min(1, min(k, 1 - k) / 0.18)); if (k >= 1) { this.q = null; const f = this.avisa; this.avisa = null; f?.(); } }
    const a = (n: GestoPanda): number => (g === n ? ent : 0), so = this.so, res = sin(t * (1.5 - 0.4 * so)), ri = a('ri'), ac = a('acena'), pa = a('palmas'), rp = a('respira'), fundo = g === 'respira' ? sin(k * PI * 2 - PI / 2) * 0.5 + 0.5 : 0; this.co += (Number(this.come && !g && !so) - this.co) * p(6); const co = this.co, m = co * max(0, sin(t * 0.5)) ** 0.3, tri = sin(t * 9) * m;
    o.quadril.scale.setScalar(1 + res * 0.006 + fundo * rp * 0.025); o.peito.rotation.set(0.02 + res * 0.012 - rp * fundo * 0.10 + so * 0.12 + ri * (sin(t * 15) * 0.03 - 0.06), 0, sin(t * 0.6) * 0.02);
    o.cabeca.position.y = casa.cabeca.y + ri * abs(sin(t * 15)) * 0.012; o.cabeca.rotation.set(0.04 - this.iy * 0.45 + so * (0.32 + res * 0.03) - rp * fundo * 0.14 - ri * 0.14 + tri * 0.018, this.ix * 0.85, this.ix * -0.1 + sin(t * 0.7) * 0.03 + ac * 0.1);
    for (const l of ['E', 'D'] as const) {
      const s = l === 'E' ? 1 : -1, le = l === 'E' ? co : 0, ad = l === 'D' ? ac : 0, tap = pa * (0.5 + 0.5 * sin(t * 15));
      o[`ore${l}`].rotation.z = s * (ri * 0.06 * sin(t * 15)) + (sin(t * 0.43 + s * 2) > 0.988 ? sin(t * 38) * 0.14 : 0);
      o[`braco${l}`].rotation.set(res * 0.02 - le * (0.5 + tri * 0.02) - ad * 0.7 - pa * 0.35 - rp * 0.1, -s * (le * 0.42 + pa * (0.3 + 0.26 * tap)), s * (ad * 0.35 + rp * fundo * 0.12 - le * 0.05));
      o[`mao${l}`].rotation.set(-le * 0.95 - ad * 1.25 - pa * 0.5, -s * (le * 0.55 + pa * 0.4), s * ad * (0.15 + 0.35 * sin(t * 9))); o[`perna${l}`].rotation.set(ri * 0.04 * sin(t * 15 + s), s * (0.03 * sin(t * 0.9 + s)), 0);
    }
    if ((this.pisca -= dt) < 0) this.pisca = 2.2 + Math.random() * 4; const abre = ri > 0.4, feliz = abre || pa > 0.4, fe = this.pisca < 0.14 || so > 0.5 || (rp > 0.5 && fundo > 0.2); for (const q of this.vivo) q.visible = !fe && !feliz; for (const q of this.fecha) q.visible = fe && !feliz; for (const q of this.contente) q.visible = feliz; this.riso.visible = abre; this.boca.visible = !abre; this.boca.scale.y = 1; this.boca.position.y = -molde!.ossos[2][2][1] - max(0, tri) * 0.006;
  }
  solta(): void { this.raiz.removeFromParent(); this.desfaz(); }
}
