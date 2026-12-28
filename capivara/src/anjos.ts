/**
 * Os anjinhos que chamam para orar. Ela deitou sem orar: senta na cama, lembra, e um anjo desce do teto.
 * São nove bichinhos, e a fila anda sempre: nunca é o mesmo duas noites seguidas. Nenhum dá bronca; se a criança não quiser, ele acena e vai.
 */
import * as THREE from 'three';
import type { Obra } from './festas/obra';
import { coracao } from './festas/obra';
import { faz } from './fe/pecas';
import { Bicho, buscaPovo, OSSO, type Peca, type Raca } from './povo/bicho';
import { POSE } from './povo/coisas';
import { solta3D } from './festas/obra';

type Objeto = 'harpa' | 'corneta' | 'flor' | 'coracao' | 'lanterna' | 'lua' | 'pomba' | 'estrela' | 'biblia';
/** `fala`: começo do nome das duas falas dele em falas.json (…c chama, …t se despede). */
export interface Anjo { raca: Raca; pelo?: string; tinge?: number; manto: number; faixa: number; fala: string; leva: Objeto }
export const ANJOS: Anjo[] = [
  { raca: 'ovelha', manto: 0xfffaf0, faixa: 0xf2b6c6, fala: 'anja_1', leva: 'harpa' },
  { raca: 'coelho', tinge: 0xfff0e2, manto: 0xdcecf8, faixa: 0xf0c869, fala: 'anjo_2', leva: 'corneta' },
  { raca: 'panda', manto: 0xf6dfe6, faixa: 0xc98bb0, fala: 'luz_3', leva: 'flor' },
  { raca: 'capi', pelo: 'mel', manto: 0xfff3d6, faixa: 0xe8a25c, fala: 'anja_4', leva: 'coracao' },
  { raca: 'macaco', manto: 0xe3f0da, faixa: 0x86b579, fala: 'anjo_5', leva: 'lanterna' },
  { raca: 'preguica', manto: 0xe6def5, faixa: 0xa48fd0, fala: 'luz_6', leva: 'lua' },
  { raca: 'raposa', manto: 0xfdf6ea, faixa: 0x7fb7d9, fala: 'anja_7', leva: 'pomba' },
  { raca: 'tartaruga', manto: 0xd9efec, faixa: 0x5fb0a6, fala: 'luz_8', leva: 'estrela' },
  { raca: 'leao', manto: 0xfbeecb, faixa: 0xd98a5a, fala: 'anjo_9', leva: 'biblia' },
];

const OURO = 0xf6cf63, PENA = 0xfffdf6;
type O = Obra;
/** A saia comprida do manto: larga embaixo, com ondas no pano. */
function saia(): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry([[0.86, 0.02], [0.93, -0.17], [0.975, -0.17], [0.97, -0.14], [0.92, 0.04], [0.87, 0.2], [0.79, 0.4], [0.68, 0.56], [0.58, 0.66]].map(([x, y]) => new THREE.Vector2(x, y)), 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], q = Math.min(1, Math.max(0, (0.5 - y) / 0.6)), k = 1 + 0.055 * q * Math.sin(Math.atan2(z, x) * 11);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return g;
}
/** O manto comprido: cobre os pés e balança com o corpo. */
export const manto = (cor: number, faixa: number): Peca => ({ osso: OSSO.corpo, faz: (o) => {
  const m = new THREE.Matrix4();
  o.cor(cor, 0.92, 'pano', 0.1).geo(saia(), m.clone().makeTranslation(0, 0, 0.02));
  o.cor(faixa, 0.85, 'pano').torno([[0.68, 0.47], [0.705, 0.5], [0.695, 0.57], [0.65, 0.62]], 0, 0, 0.02, 36);
  o.bola(0.07, 0.24, 0.53, 0.68, 1, 0.85, 0.6, 0, 0.3, 0, 12);
  for (const [x, r, a] of [[0.2, 0.34, 0.12], [0.3, 0.28, -0.16]]) o.capsula(0.04, r, x, 0.52 - r / 2 - 0.06, 0.73, -0.12, 0.3, a, 1.2, 1, 0.45);
} });
/** O que ele traz nas mãos. */
const NA_MAO: Record<Objeto, (o: O) => void> = {
  harpa: (o) => { o.cor(OURO, 0.4, 'liso', 0.1).fio([[-0.16, -0.12, 0], [-0.2, 0.16, 0], [-0.12, 0.4, 0], [0.06, 0.36, 0], [0.2, 0.42, 0]], 0.03, 20).fio([[-0.16, -0.12, 0], [0.04, 0.02, 0], [0.2, 0.42, 0]], 0.034, 14).cor(0xfff6df, 0.4); for (let i = 0; i < 5; i++) o.barra([-0.12 + i * 0.055, -0.08 + i * 0.05, 0], [-0.13 + i * 0.06, 0.36, 0], 0.005); },
  corneta: (o) => o.cor(OURO, 0.35, 'liso', 0.12).em(0, 0.06, 0.05, () => o.torno([[0.016, 0], [0.022, 0.02], [0.018, 0.3], [0.035, 0.42], [0.1, 0.54], [0.115, 0.55], [0.09, 0.53], [0.02, 0.4]], 0, 0, 0, 18).aro(0.055, 0.012, 0.05, 0.16, 0), 0, 1, 0.9, 0.2),
  flor: (o) => { o.cor(0x7fb069, 0.8).fio([[0, -0.16, 0], [0.02, 0.1, 0.02], [0, 0.26, 0.04]], 0.013, 12); o.cor(0xffffff, 0.7, 'liso', 0.12); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; o.bola(0.075, Math.cos(a) * 0.09, 0.3 + Math.sin(a) * 0.09, 0.05, 1, 1, 0.45, 0, 0, 0, 10); } o.cor(0xf5c74a, 0.6).bola(0.055, 0, 0.3, 0.08, 1, 1, 0.7, 0, 0, 0, 10); },
  coracao: (o) => { o.cor(0xf28a9b, 0.5, 'liso', 0.22).forma(coracao(), 0.1, 0, 0.16, 0.05, 0, 0, 0, 0.3, 0.035); },
  lanterna: (o) => { o.cor(0x9a6b3f, 0.6).aro(0.06, 0.012, 0, 0.12, 0).tubo(0.09, 0.12, 0.05, 0, 0.0, 0, 0, 0, 0, 12).tubo(0.13, 0.13, 0.03, 0, -0.27, 0, 0, 0, 0, 12); o.cor(0xffe9a0, 0.4, 'liso', 0.9).bola(0.1, 0, -0.12, 0, 1, 1.15, 1, 0, 0, 0, 16); o.cor(0x9a6b3f, 0.6); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; o.barra([Math.cos(a) * 0.11, -0.26, Math.sin(a) * 0.11], [Math.cos(a) * 0.1, 0.01, Math.sin(a) * 0.1], 0.01); } },
  lua: (o) => { o.cor(0xffeaa8, 0.55, 'liso', 0.5).aro(0.13, 0.055, 0, 0.16, 0.04, 0, 0, 1.1, Math.PI * 1.35, 24).bola(0.05, -0.128, 0.13, 0.04, 1, 1, 1, 0, 0, 0, 10); },
  pomba: (o) => { o.cor(0xffffff, 0.8, 'liso', 0.1).bola(0.12, 0, 0.12, 0.04, 0.85, 0.8, 1.25, 0, 0, 0, 14).bola(0.075, 0, 0.24, 0.13, 1, 1, 1, 0, 0, 0, 12).bola(0.09, 0, 0.1, -0.14, 0.8, 0.25, 1.3, 0.25, 0, 0, 10); for (const l of [1, -1]) o.bola(0.1, 0.095 * l, 0.14, 0, 0.3, 0.7, 1.2, 0, 0, 0.2 * l, 12); o.cor(0xf0a04b, 0.5).tubo(0.001, 0.022, 0.05, 0, 0.21, 0.19, 1.57, 0, 0, 7).cor(0x3a2a22, 0.3); for (const l of [1, -1]) o.bola(0.013, 0.045 * l, 0.265, 0.18, 1, 1, 1, 0, 0, 0, 7); },
  estrela: (o) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.075 : 0.17; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); o.cor(0xffdf7a, 0.45, 'liso', 0.6).forma(s, 0.05, 0, 0.2, 0.05, 0, 0, 0, 1, 0.025).cor(OURO, 0.5).barra([0, -0.2, 0.04], [0, 0.06, 0.05], 0.013); },
  biblia: (o) => o.em(-0.2, -0.02, 0.1, () => { o.cor(0x8a4a3a, 0.7, 'pano').cubo(0.34, 0.42, 0.09, 0, -0.08, 0, 0, 0, 0, 0.02).cor(0xfffaf0, 0.9).cubo(0.31, 0.39, 0.07, 0.022, -0.065, 0, 0, 0, 0, 0.01).cor(OURO, 0.4, 'liso', 0.1).cubo(0.035, 0.2, 0.012, 0, 0.03, 0.05, 0, 0, 0, 0.005).cubo(0.13, 0.035, 0.012, 0, 0.13, 0.05, 0, 0, 0, 0.005); }, 0, 1, -0.25),
};
const abracado = (l: Objeto) => l === 'biblia';
/** Uma asa: três fileiras de penas, da ponta para a raiz. Abre para +x. */
export function asa(barra: number): THREE.Group {
  return faz((o) => {
    const fila = (n: number, r: number, a0: number, a1: number, larga: number, z: number, cor: number) => {
      o.cor(cor, 0.85, 'liso', 0.2);
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), a = a0 + (a1 - a0) * k, c = r * (1 - 0.42 * k * k), x = 0.16 + 0.2 * (1 - k) * Math.cos(a), y = 0.1 * (1 - k);
        o.bola(1, x + Math.cos(a) * c * 0.5, y + Math.sin(a) * c * 0.5, z - k * 0.012, c * 0.54, larga * (1 - 0.25 * k), 0.022, 0, 0, a, 12);
      }
    };
    fila(8, 0.92, 0.98, -0.95, 0.095, -0.05, barra);
    fila(8, 0.74, 0.92, -0.85, 0.09, -0.02, PENA);
    fila(6, 0.46, 0.8, -0.7, 0.085, 0.015, PENA);
    o.cor(PENA, 0.85, 'liso', 0.2).fio([[0, 0, 0.01], [0.16, 0.12, 0.03], [0.34, 0.33, 0.02], [0.44, 0.52, 0]], 0.055, 14).bola(0.09, 0.05, 0.02, 0.01, 1, 1, 0.6, 0, 0, 0, 10);
  });
}
export const aureola = (): THREE.Group => faz((o) => o.cor(OURO, 0.35, 'liso', 0.75).aro(0.3, 0.03, 0, 0, 0, Math.PI / 2, 0, 0, Math.PI * 2, 34).halo(0, 0, 0, 0xffe6a0, 1.5, 0, 0.32));

/** O tamanho dele perto dela: um pouco menor, para a criança ver os dois na tela. */
const TAM = 0.66;
const macio = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
export class Anjinho {
  readonly raiz = new THREE.Group();
  readonly b: Bicho;
  private asas: THREE.Group[] = [];
  private roda: THREE.Group;
  private luz: THREE.Group;
  private t = 0;
  /** 0 a 1: quanto bate as asas (mais forte quando voa). */
  private forca = 1;
  private voo: { de: THREE.Vector3; ate: THREE.Vector3; g0: number; g1: number; t: number; seg: number; fim: () => void } | null = null;
  constructor(readonly a: Anjo) {
    const pose = abracado(a.leva) ? POSE.abraca : POSE.mostra;
    const coisa: Peca = { osso: OSSO.maoE, pose, faz: NA_MAO[a.leva] };
    this.b = new Bicho(a.raca, a.pelo, { jeito: 1, cor: a.manto, barra: OURO }, [manto(a.manto, a.faixa), coisa], a.tinge);
    this.b.jeito = (p) => { if (!this.b.reza) pose(p); };
    this.b.raiz.updateMatrixWorld(true);
    // as asas moram nas costas e a auréola segue a cabeça
    const poe = (osso: number, o: THREE.Object3D, x: number, y: number, z: number) => { const q = this.b.osso(osso).getWorldPosition(new THREE.Vector3()); o.position.set(x - q.x, y - q.y, z - q.z); this.b.osso(osso).add(o); };
    for (const l of [1, -1]) { const g = asa(a.manto), v = new THREE.Group(); v.add(g); v.scale.x = l; poe(OSSO.peito, v, 0.1 * l, 0.82, a.raca === 'tartaruga' ? -0.62 : -0.42); this.asas.push(g); }
    this.roda = aureola();
    const alto = ({ coelho: 2.36, jumento: 2.4, leao: 2.3 } as Partial<Record<Raca, number>>)[a.raca] ?? 2.12;
    poe(OSSO.cabeca, this.roda, 0, alto, -0.12);
    this.roda.rotation.x = -0.12;
    this.luz = faz((o) => o.halo(0, 0.9, -0.7, 0xfff1c4, 4.4, 0, 0.42));
    this.raiz.add(this.b.raiz, this.luz);
    this.b.raiz.scale.setScalar(TAM);
    this.luz.scale.setScalar(TAM);
    this.b.feliz = true;
    for (let i = 0; i < 10; i++) this.b.atualizar(0.05);
  }
  /** Voa até um lugar, virando para `giro`. */
  vai(ate: THREE.Vector3, giro: number, seg: number): Promise<void> {
    this.voo?.fim();
    return new Promise((fim) => { this.voo = { de: this.raiz.position.clone(), ate: ate.clone(), g0: this.raiz.rotation.y, g1: giro, t: 0, seg, fim }; });
  }
  passo(dt: number): void {
    this.t += dt;
    const v = this.voo;
    if (v) {
      v.t += dt;
      const k = macio(v.t / v.seg);
      this.raiz.position.lerpVectors(v.de, v.ate, k);
      this.raiz.rotation.y = v.g0 + (v.g1 - v.g0) * k;
      if (v.t >= v.seg) { this.voo = null; v.fim(); }
    }
    this.forca += (+!!v - this.forca) * (1 - Math.exp(-dt * 3));
    // paira de leve; as asas batem depressa só quando ele voa
    this.b.raiz.position.y = Math.sin(this.t * 1.7) * 0.035;
    const abre = 0.12 + Math.sin(this.t * (2.3 + 6.5 * this.forca)) * (0.13 + 0.34 * this.forca);
    for (const g of this.asas) { g.rotation.y = 0.32 + abre; g.rotation.z = 0.08 + abre * 0.25; }
    this.roda.position.y += Math.cos(this.t * 2) * dt * 0.02;
    this.b.atualizar(dt);
  }
  dispose(): void { this.voo = null; this.raiz.removeFromParent(); for (const g of [...this.asas, this.roda, this.luz]) solta3D(g); this.b.dispose(); }
}
export const buscaAnjos = buscaPovo;
