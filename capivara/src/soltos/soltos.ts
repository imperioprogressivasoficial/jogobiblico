/**
 * Os bichos soltos: andam, ciscam, pulam, voam e nadam cada um do seu jeito, nos bairros da cidade e nos lugares de fora.
 * Eles percebem a hora e a chuva, reparam na capibara e se lembram dela: quem já ganhou bastante carinho vem correndo quando ela chega.
 */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Som } from '../som';
import type { Lugar } from '../cenarios';
import { BAIRROS } from '../vila';
import { chao } from '../ocupa';
import { nasceBicho, type Corpo, type Especie } from './especies';

export interface MesaSoltos {
  som: Som; capi: Capivara; grupo(l: Lugar): THREE.Object3D; onde(): Lugar;
  /** Pode mostrar os bichos agora? (sem joguinho nem história por cima) */ ligado(): boolean; /** De que lado está quem conversa com ela (0: ninguém). */ prosa(): number;
  rua(): { longe: number; bairro: number; andando: boolean; editando: boolean } | null;
  ceu(): { tempo: string; noite: boolean }; livre(): boolean;
  fala(id: string): Promise<number>; alegra(q: number): void; umaVez(m: string): boolean; premio(xp: number): void;
  solta(tipo: 'coracao' | 'brilho', p: THREE.Vector3): void;
  /** Quantos carinhos cada bicho já ganhou (da criança que está jogando agora). */ carinhos(): Record<string, number>; salva(): void;
}
type Jeito = 'anda' | 'pula' | 'pia' | 'voa' | 'nada' | 'plana' | 'lado';
interface Regra { jeito: Jeito; v: number; tam: number; alt: number; /** Quanto chão ocupa (raio, no tamanho 1; 0: anda por cima de tudo). */ raio: number; /** De noite ele… */ noite: 'some' | 'dorme' | 'igual'; chuva?: boolean; amigavel?: boolean; som: [string, number, number]; parado: [number, number] }
const B = '../../bichos/';
const REGRAS: Record<Especie, Regra> = {
  caramelo: { jeito: 'anda', v: 0.95, tam: 1, alt: 0.45, raio: 0.3, noite: 'dorme', amigavel: true, som: [`${B}auau`, 0.3, 0.95], parado: [1, 3.5] },
  gato: { jeito: 'anda', v: 0.5, tam: 1, alt: 0.4, raio: 0.25, noite: 'igual', amigavel: true, som: [`${B}miau`, 0.36, 1.05], parado: [2, 5] },
  galinha: { jeito: 'anda', v: 0.42, tam: 1, alt: 0.45, raio: 0.2, noite: 'some', som: ['pmad2', 0.2, 1.6], parado: [2, 5] },
  tatu: { jeito: 'anda', v: 0.5, tam: 1, alt: 0.3, raio: 0.26, noite: 'igual', chuva: true, som: ['mole2', 0.35, 1.3], parado: [1, 3] },
  jabuti: { jeito: 'anda', v: 0.13, tam: 1.05, alt: 0.3, raio: 0.24, noite: 'dorme', chuva: true, som: ['pmad1', 0.3, 0.9], parado: [2, 6] },
  esquilo: { jeito: 'pula', v: 1.1, tam: 1.1, alt: 0.35, raio: 0.3, noite: 'some', som: ['pop2', 0.3, 1.7], parado: [1.5, 4] },
  sapo: { jeito: 'pula', v: 0.9, tam: 1.05, alt: 0.25, raio: 0.14, noite: 'igual', chuva: true, som: ['boing', 0.22, 0.8], parado: [2, 6] },
  passaro: { jeito: 'pia', v: 0.8, tam: 0.86, alt: 0.35, raio: 0.13, noite: 'some', som: ['passaro2', 0.34, 1.05], parado: [0.8, 2.4] },
  gaivota: { jeito: 'plana', v: 0.6, tam: 0.8, alt: 0.4, raio: 0, noite: 'some', som: ['gaivota2', 0.2, 1], parado: [3, 6] },
  pato: { jeito: 'nada', v: 0.3, tam: 1, alt: 0.4, raio: 0, noite: 'dorme', chuva: true, som: [`${B}piu`, 0.3, 0.75], parado: [2, 5] },
  siri: { jeito: 'lado', v: 0.8, tam: 0.8, alt: 0.25, raio: 0.24, noite: 'igual', chuva: true, som: ['tique', 0.4, 1.4], parado: [1, 3] },
  borboleta: { jeito: 'voa', v: 0.55, tam: 1.1, alt: 0.25, raio: 0.34, noite: 'some', som: ['folha1', 0.3, 1.5], parado: [1.5, 4] },
  beija: { jeito: 'voa', v: 1.5, tam: 1, alt: 0.2, raio: 0.12, noite: 'some', som: ['passaro3', 0.24, 1.35], parado: [1, 2.5] },
};
/** Quem mora onde: caminho [x, z] a partir do meio do bairro (ou do lugar). A lista vai do mais importante para o menos: celular simples mostra os primeiros. */
interface Morada { e: Especie; p: [number, number][]; filhos?: number; /** Onde dorme. */ cama?: [number, number] }
const CIDADE: Morada[][] = [
  /* Viagens  */ [{ e: 'caramelo', cama: [-1.3, 3.6], p: [[1.1, 2.35], [-1.6, 2.35], [-0.35, 1.2], [0.4, 2.5]] }, { e: 'passaro', p: [[-1.3, 3.5], [1.4, 3.55], [-0.9, 3.62]] }, { e: 'gaivota', p: [[-0.6, -2.5]] }, { e: 'tatu', p: [[2.1, 3.5], [1.1, 3.62]] }],
  /* Avenida  */ [{ e: 'gato', p: [[-1.2, 1.4], [0.45, 1.2], [-0.4, 2.4], [-2, 2.4]] }, { e: 'passaro', p: [[1.3, 3.55], [-1.2, 3.6], [0.9, 3.62]] }, { e: 'caramelo', cama: [1.3, 3.6], p: [[1.7, 2.35], [-0.6, 2.5], [0.4, 0.8]] }, { e: 'borboleta', p: [[-1.7, 3.5], [1.8, 3.4]] }],
  /* Shopping */ [{ e: 'caramelo', cama: [1.3, 3.6], p: [[-1.7, 2.35], [0.6, 2.45], [-0.4, 1.2], [1.6, 2.4]] }, { e: 'borboleta', p: [[1.5, 3.5], [-1.5, 3.6]] }, { e: 'gato', p: [[1.1, 1.4], [-0.45, 0.4], [0.4, 2.3]] }, { e: 'passaro', p: [[-1.3, 3.6], [1, 3.62]] }],
  /* Centro   */ [{ e: 'caramelo', cama: [1.3, 3.6], p: [[1.3, 2.35], [-1.5, 2.35], [-0.4, 1.0], [0.35, 2.5]] }, { e: 'galinha', p: [[-1.9, 3.5], [-0.8, 3.65], [-1.3, 3.62]], filhos: 3 }, { e: 'gato', p: [[-1.0, 1.35], [-0.4, -0.8], [0.4, 0.3]] }, { e: 'passaro', p: [[1.2, 3.6], [1.8, 3.45], [0.8, 3.62]] }],
  /* Parque   */ [{ e: 'pato', p: [[-2.15, -4.4]] }, { e: 'esquilo', p: [[1.2, 3.5], [1.9, 3.6], [0.8, 3.62]] }, { e: 'caramelo', cama: [1.3, 3.6], p: [[-1.6, 2.35], [1.4, 2.4], [0.35, 0.9]] }, { e: 'sapo', p: [[-1.2, 3.55], [-1.8, 3.62]] }, { e: 'borboleta', p: [[1.6, 3.3], [-1.6, 3.4]] }],
  /* Praia    */ [{ e: 'siri', p: [[-1.4, 3.55], [1.3, 3.6]] }, { e: 'gaivota', p: [[0.6, -2.2]] }, { e: 'caramelo', cama: [0.95, 3.62], p: [[1.5, 2.35], [-1.4, 2.4], [0.4, 1.0]] }, { e: 'jabuti', p: [[1.9, 3.45], [1.1, 3.62]] }],
];
const FORA: Partial<Record<Lugar, Morada[]>> = {
  quintal: [{ e: 'caramelo', p: [[-1.9, -1.5], [1.7, -1.7], [0.3, -2.6]] }, { e: 'passaro', p: [[-0.9, 2.75], [-0.2, 2.85], [-1.2, 2.7]] }, { e: 'tatu', p: [[0.35, 2.85], [1.1, 2.95]] }, { e: 'esquilo', p: [[1.6, -2.4], [-1.2, -2.8], [0.5, -2.2]] }],
  parque: [{ e: 'esquilo', p: [[-1.5, 2.0], [-1.25, 2.7], [-1.6, 1.6]] }, { e: 'borboleta', p: [[1.4, 2.8], [-1.4, 2.7]] }, { e: 'caramelo', p: [[-2.2, -2.2], [-1.8, -3.7]] }],
  praia: [{ e: 'caramelo', p: [[-2.2, -1.7], [2.0, -1.8]] }, { e: 'gaivota', p: [[-1.75, -3.3]] }],
  horta: [{ e: 'beija', p: [[-1.2, 0.4], [1.2, 0.2], [0.2, 1.2]] }, { e: 'borboleta', p: [[1.4, 0.6], [-1.3, 1.0]] }, { e: 'jabuti', p: [[-1.5, 3.45], [1.4, 3.5]] }],
  academia: [{ e: 'gato', p: [[-1.3, 1.5], [1.2, 1.55]] }],
};
const AMIGO = 5;
const V = new THREE.Vector3(), C = new THREE.Vector3(), CX = new THREE.Box3();
const sorte = (a: number, b: number) => a + Math.random() * (b - a), vira = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

class Solto {
  readonly raiz = new THREE.Group(); private readonly c: Corpo; private readonly filhos: { c: Corpo; no: number }[] = [];
  readonly r: Regra; private t = Math.random() * 30; private no = 0; private espera: number; private anda = 0; private fase = 0; /** O passo ganha embalo aos poucos. */ private embalo = 0; private gira = 0; private abana = 0; private aberto = 0.25;
  private salto = -1; private de = new THREE.Vector3(); private para = new THREE.Vector3(); private arco = 0; private dura = 0.4;
  /** Fazendo uma graça porque alguém tocou nele. */ graca = -1; private medo = 0; private longe = false; private vem = 0; private farejou = 4 + Math.random() * 6; private bica = 0;
  private deitou = false; private readonly y0: number; readonly tam: number; /** Quanto chão ocupa. */ readonly raio: number; private trilha: THREE.Vector3[] = [];
  constructor(readonly m: Morada, private x0: number, k: number) {
    this.r = REGRAS[m.e]; this.c = nasceBicho(m.e, k < 1); this.tam = this.r.tam * k; this.raio = this.r.raio * this.tam; this.y0 = this.c.corpo.position.y;
    this.c.g.scale.multiplyScalar(this.tam); this.raiz.add(this.c.g); this.raiz.name = `solto_${m.e}`;
    this.raiz.position.set(x0 + m.p[0][0], 0, m.p[0][1]); this.raiz.rotation.y = sorte(-1, 1); this.espera = sorte(0.5, 3);
    if (this.r.jeito === 'nada') this.c.patas.forEach((p) => { p.visible = false; });
    for (let i = 0; i < (m.filhos ?? 0); i++) { const f = nasceBicho('passaro', true); tinge(f.g); f.g.scale.multiplyScalar(this.tam * 0.62); f.g.position.copy(this.raiz.position).x -= 0.1 * (i + 1); this.filhos.push({ c: f, no: i }); }
  }
  get tudo(): THREE.Object3D[] { return [this.raiz, ...this.filhos.map((f) => f.c.g)]; }
  get cabeca(): THREE.Vector3 { return this.raiz.getWorldPosition(new THREE.Vector3()).add(V.set(0, this.r.alt * this.tam + 0.08, 0)); }
  caixa(): THREE.Box3 { const s = Math.max(0.42, this.r.alt * this.tam * 1.5); return CX.setFromCenterAndSize(this.raiz.getWorldPosition(V).setY(V.y + this.r.alt * this.tam * 0.5), C.set(s, s, s)); }
  private alvo(): THREE.Vector3 { const [x, z] = this.m.p[this.no]; return C.set(this.x0 + x, 0, z); }
  /** Ganhou um carinho: cada um responde do seu jeito. */
  brinca(): void { this.graca = 0; this.medo = 0; if (this.r.jeito === 'pia') this.foge(); }
  /** Corre até perto dela (já é amigo). */
  chama(seg = 5): void { if (this.r.amigavel) this.vem = seg; }
  private foge(): void { this.longe = true; this.pulaAte(this.raiz.position.clone().add(new THREE.Vector3(sorte(-1, 1) > 0 ? 3.4 : -3.4, 0, -2.5)), 2.6, 1.5); this.espera = sorte(6, 11); }
  private pulaAte(p: THREE.Vector3, arco: number, dura: number): void { this.de.copy(this.raiz.position); this.para.copy(p); this.arco = arco; this.dura = dura; this.salto = 0; }
  passo(dt: number, capi: THREE.Vector3, noite: boolean, chove: boolean, /** Ela está à toa: dá para chegar perto. */ solta: boolean, /** Ela está conversando com alguém deste lado (-1 ou 1): os bichos abrem a roda. */ prosa = 0, /** Quanto chão ela ocupa. */ dela = 0.3): void {
    this.t += dt; const { r, c, raiz, raio } = this, t = this.t, pos = raiz.position;
    const some = (noite && r.noite === 'some') || (chove && !r.chuva && r.noite !== 'dorme' && !r.amigavel) || (chove && r.jeito === 'pia');
    for (const o of this.tudo) o.visible = !some;
    if (some) return;
    const dorme = noite && r.noite === 'dorme' && this.graca < 0 && this.vem <= 0;
    if (!dorme) this.deitou = false; if (c.sono) c.sono.visible = dorme;
    let quer = 0, ry = raiz.rotation.y, abaixa = 0, rabo = 2.2, bate = 0, y = 0, foi = false;
    const longe = Math.hypot(capi.x - pos.x, capi.z - pos.z);
    if (this.graca >= 0) { this.graca += dt; if (this.graca > 1.7) this.graca = -1; }
    this.vem = Math.max(0, this.vem - dt); this.farejou -= dt;
    if (dorme) { if (this.m.cama && !this.deitou) { pos.set(this.x0 + this.m.cama[0], 0, this.m.cama[1]); ry = raiz.rotation.y = 0.5; } this.deitou = true; }
    else if (r.jeito === 'plana') {
      const [x, z] = this.m.p[0], a = t * 0.42; pos.set(this.x0 + x + Math.cos(a) * 2.6, 0, z + Math.sin(a) * 1.5); y = 2.5 + Math.sin(t * 0.7) * 0.25; ry = -a; bate = Math.sin(t * 0.8) > 0.1 ? 0.12 : 0.55; c.g.rotation.z = 0.25;
    } else if (r.jeito === 'nada') {
      const [x, z] = this.m.p[0], a = t * 0.22, nx = this.x0 + x + Math.cos(a) * 0.72, nz = z + Math.sin(a) * 0.5; ry = Math.atan2(nx - pos.x, nz - pos.z) || ry; pos.set(nx, 0, nz); y = -0.075 * this.tam + Math.sin(t * 1.8) * 0.008; if (Math.sin(t * 0.5) > 0.86) abaixa = 1; quer = 0.35;
    } else if (r.jeito === 'voa') {
      const a = this.alvo(), beija = this.m.e === 'beija'; V.set(a.x + Math.sin(t * 0.9) * (beija ? 0.03 : 0.3), 0, a.z + Math.cos(t * 1.1) * (beija ? 0.03 : 0.2));
      chao.livre(this, V.x, V.z, raio, V);
      const d = V.distanceTo(pos), v = Math.min(d, r.v * dt * (this.graca >= 0 ? 2 : 1)); if (d > 0.01) { const rumo = chao.rumo(this, pos, V.x, V.z, raio); ry = beija && d < 0.1 ? 0.6 : rumo; pos.x += Math.sin(rumo) * v; pos.z += Math.cos(rumo) * v; }
      if ((this.espera -= dt) <= 0) { this.no = (this.no + 1) % this.m.p.length; this.espera = sorte(4, 9); }
      y = (beija ? 0.62 : 0.5 + Math.sin(t * 2.3) * 0.1) * Math.min(1.7, this.tam * 1.35) + (this.graca >= 0 ? Math.sin((this.graca / 1.7) * M) * 0.4 : 0); bate = beija ? 1.4 : 1;
    } else if (this.salto >= 0) {
      this.salto += dt / this.dura; const k = Math.min(1, this.salto); pos.lerpVectors(this.de, this.para, k); y = Math.sin(k * M) * this.arco; if (this.longe || this.arco > 1.2) { y = this.longe ? k * 3 : (1 - k) * 3; bate = 1.2; }
      ry = Math.atan2(this.para.x - this.de.x, this.para.z - this.de.z); if (k >= 1) this.salto = -1;
    } else if (this.longe) {
      // está nas nuvens: daqui a pouco volta e pousa
      for (const o of this.tudo) o.visible = false;
      if ((this.espera -= dt) <= 0) { this.longe = false; this.no = (this.no + 1) % this.m.p.length; const a = this.alvo().clone(); raiz.position.set(a.x + sorte(-2.5, 2.5), 0, a.z - 2.5); this.pulaAte(a, 1.5, 1.5); this.espera = sorte(2, 4); }
      return;
    } else {
      // o passarinho e o esquilo têm receio de quem chega perto demais
      if (r.jeito === 'pia' && longe < 0.75 && (this.medo += dt) > 0.25) { this.medo = 0; this.foge(); return; }
      let a = this.alvo(), chega = 0.05;
      const cx = capi.x + 0.37 * prosa, dentro = !!prosa && Math.abs(pos.x - cx) < 1.4 && pos.z > 2.6;
      if (dentro) { a = C.set(cx + (pos.x < cx ? -1.7 : 1.7), 0, Math.min(pos.z, 3)); this.espera = 0; } else if (prosa) this.espera = Math.max(this.espera, 0.4);
      const segue = solta && !prosa && r.amigavel && this.graca < 0 && (this.vem > 0 || (this.farejou <= 0 && longe < 2.6));
      if (segue) { a = chao.vaga(this, capi.x, capi.z, dela + raio + 0.13, raio, pos.x < capi.x ? -1 : 1, C); chega = 0.12; if (this.vem <= 0) this.vem = 4.5; if (this.farejou <= 0) this.farejou = sorte(14, 26); }
      else a = chao.livre(this, a.x, a.z, raio, C);
      const dx = a.x - pos.x, dz = a.z - pos.z, d = Math.hypot(dx, dz);
      if (this.graca >= 0) ry = Math.atan2(capi.x * 0.4 - pos.x * 0.4, 1.4);
      else if (d < chega || (!segue && this.espera > 0)) {
        if (segue) { ry = Math.atan2(capi.x - pos.x, capi.z + 0.5 - pos.z); rabo = 13; abaixa = Math.sin(t * 1.6) > 0.3 ? 0.35 : 0; }
        else if ((this.espera -= dt) <= 0) this.no = (this.no + 1) % this.m.p.length;
        else {
          // parado, cada um faz a sua coisa
          if (this.m.e === 'galinha' || r.jeito === 'pia') { this.bica -= dt; if (this.bica < -0.9) this.bica = sorte(0.5, 1.4); abaixa = this.bica > 0 ? 0.75 + Math.sin(t * 15) * 0.25 : 0; }
          else if (this.m.e === 'caramelo') { abaixa = Math.sin(t * 0.9) > 0.35 ? 0.55 + Math.sin(t * 9) * 0.12 : -0.15; rabo = 5; }
          else if (this.m.e === 'gato') abaixa = Math.sin(t * 0.6) > 0.5 ? 0.45 : 0;
          else if (this.m.e === 'tatu') abaixa = 0.35 + Math.sin(t * 7) * 0.15;
          if (Math.random() < dt * 0.25) this.fase += 1.3; ry += Math.sin(t * 0.7) * dt * 0.4;
        }
      } else if (r.jeito === 'anda' || r.jeito === 'lado') {
        const rumo = chao.rumo(this, pos, a.x, a.z, raio); ry = r.jeito === 'lado' ? 0 : rumo; const pode = r.jeito === 'lado' || Math.abs(vira(raiz.rotation.y, rumo)) < 0.7; this.embalo += ((pode ? 1 : 0) - this.embalo) * (1 - Math.exp(-dt * 9)); foi = true;
        const v = Math.min(d, r.v * this.tam * this.embalo * dt * (segue || dentro ? 1.7 : 1) * (r.jeito === 'lado' ? Math.max(0, Math.sin(t * 2.2)) * 1.6 : 1));
        if (pode) { pos.x += Math.sin(rumo) * v; pos.z += Math.cos(rumo) * v; } quer = 1; if (segue) rabo = 11;
        if (d < 0.08 && !segue) this.espera = sorte(...r.parado);
      } else { const s = Math.min(d, (r.jeito === 'pia' ? 0.16 : 0.34) * Math.max(0.8, this.tam)), rumo = chao.rumo(this, pos, a.x, a.z, raio); this.pulaAte(V.set(pos.x + Math.sin(rumo) * s, 0, pos.z + Math.cos(rumo) * s), s * (this.m.e === 'sapo' ? 0.75 : 0.4), this.m.e === 'sapo' ? 0.42 : 0.24); this.salto = r.jeito === 'pula' && this.m.e === 'sapo' ? -0.9 : -0.35; if (d < 0.4) { this.espera = sorte(...r.parado); } }
    }
    if (this.salto < 0 && this.salto > -1) { this.salto = Math.min(0, this.salto + dt); if (this.salto === 0) this.salto = 0.0001; }
    if (raio) { if (!dorme && this.salto <= 0 && chao.sai(this, pos, raio, dt, r.jeito === 'voa' ? 2.6 : r.jeito === 'anda' ? 2 : Math.max(0.8, r.v * 2.6))) quer = 1; if (!this.longe && y < 1) chao.aqui(this, pos.x, pos.z, raio); }
    if (!foi) this.embalo = 0;
    this.pose(dt, { quer, ry, abaixa, rabo, bate, y, dorme });
    this.ninhada(dt);
  }
  private pose(dt: number, o: { quer: number; ry: number; abaixa: number; rabo: number; bate: number; y: number; dorme: boolean }): void {
    const { c, raiz, r } = this, t = this.t, e = this.m.e, g = this.graca, q = 1 - Math.exp(-dt * 9), firme = g >= 0 ? Math.sin(Math.min(1, g / 1.7) * M) : 0;
    // vira com embalo: nada de girar de estalo quando muda de ideia
    this.gira += (Math.max(-5.5, Math.min(5.5, vira(raiz.rotation.y, o.ry) * (r.jeito === 'voa' ? 4 : 7))) - this.gira) * (1 - Math.exp(-dt * 14));
    raiz.rotation.y += this.gira * dt;
    this.anda += (o.quer - this.anda) * q; this.fase += dt * (e === 'jabuti' ? 3.2 : e === 'galinha' ? 11 : e === 'tatu' ? 17 : 13) * this.anda;
    const s = Math.sin(this.fase) * 0.62 * this.anda; c.patas.forEach((p, i) => { p.rotation.x = o.dorme ? 1.45 : i % 2 ? -s : s; });
    let y = this.y0 + Math.abs(Math.cos(this.fase)) * 0.018 * this.anda, rx = 0, rz = 0, gy = 0, sx = 1, sy = 1;
    const pato = r.jeito === 'nada' || e === 'galinha' || r.jeito === 'pia';
    if (pato) rx += o.abaixa * (e === 'pato' ? 0.75 : 0.85);
    if (o.dorme) { y -= c.patas.length === 4 ? this.y0 * 0.5 : 0; if (e === 'jabuti') c.cabeca!.position.z = 0.06; sy = 1 + Math.sin(t * 1.5) * 0.03; }
    if (e === 'siri') rz = Math.sin(t * 24) * 0.05 * this.anda;
    if (e === 'sapo') { const u = this.salto > 0; sx = u ? 0.9 : 1 + Math.sin(t * 2.4) * 0.02; sy = u ? 1.15 : 1 - Math.sin(t * 2.4) * 0.03; }
    if (g >= 0) {
      // cada um agradece do seu jeito
      if (e === 'caramelo') { gy = Math.abs(Math.sin(g * 7.5)) * 0.16 * firme; o.rabo = 17; }
      else if (e === 'gato') { rz = firme * 1.35; y -= firme * this.y0 * 0.35; c.patas.forEach((p, i) => { p.rotation.x = Math.sin(t * 7 + i * 2) * 0.5 * firme; }); }
      else if (e === 'tatu') { const b = g > 0.12 && g < 1.5; c.corpo.visible = !b; c.patas.forEach((p) => { p.visible = !b; }); c.bola!.visible = b; c.bola!.rotation.x += dt * 9; if (b) { const a = raiz.rotation.y; raiz.position.x += Math.sin(a) * dt * 0.55 * this.tam; raiz.position.z += Math.cos(a) * dt * 0.55 * this.tam * (g < 0.8 ? 1 : -1); } }
      else if (e === 'jabuti') { if (c.cabeca) { c.cabeca.position.z = 0.17 - firme * 0.13; } y -= firme * 0.03; }
      else if (e === 'esquilo') { rx = -firme * 0.75; gy = Math.abs(Math.sin(g * 8)) * 0.05; }
      else if (e === 'sapo') { gy = Math.abs(Math.sin(g * 3.7)) * 0.42; }
      else if (e === 'galinha' || e === 'pato') { gy = Math.abs(Math.sin(g * 9)) * 0.08 * firme; o.bate = 1; }
      else if (e === 'siri') { gy = Math.abs(Math.sin(g * 9)) * 0.1; }
    } else if (c.bola?.visible) { c.bola.visible = false; c.corpo.visible = true; c.patas.forEach((p) => { p.visible = true; }); }
    if (e === 'jabuti' && !o.dorme && g < 0) c.cabeca!.position.z += (0.17 - c.cabeca!.position.z) * q;
    c.g.position.y = o.y + gy * this.tam;
    c.corpo.position.y = y; c.corpo.rotation.x += (rx - c.corpo.rotation.x) * q; c.corpo.rotation.z += (rz - c.corpo.rotation.z) * q; c.corpo.scale.set(sx, sy, sx);
    if (c.cabeca && !pato) { c.cabeca.rotation.x += ((o.dorme ? 0.7 : o.abaixa) - c.cabeca.rotation.x) * q; c.cabeca.rotation.y = o.dorme ? 0.4 : Math.sin(t * 0.8) * 0.35 * (1 - this.anda); }
    if (c.rabo) { this.abana += dt * o.rabo; this.aberto += ((o.rabo > 4 ? 0.6 : 0.25) - this.aberto) * q; c.rabo.rotation.y = Math.sin(this.abana) * this.aberto; if (e === 'gato') c.rabo.rotation.z = Math.sin(t * 1.4) * 0.25; }
    const w = o.bate ? (e === 'beija' ? Math.sin(t * 55) * 0.9 : e === 'borboleta' ? 0.2 + Math.abs(Math.sin(t * 9)) * 1.1 : Math.sin(t * (r.jeito === 'plana' ? 7 : 26)) * o.bate) : 0;
    c.asas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * w; });
  }
  /** Os pintinhos vão em fila atrás da mamãe. */
  private ninhada(dt: number): void {
    if (!this.filhos.length) return;
    const p = this.raiz.position; if (!this.trilha.length || this.trilha[0].distanceTo(p) > 0.035) { this.trilha.unshift(p.clone()); if (this.trilha.length > 90) this.trilha.pop(); }
    this.filhos.forEach(({ c, no }) => {
      const a = this.trilha[Math.min(this.trilha.length - 1, 9 + no * 6)], g = c.g.position, lado = (no - 1) * 0.07; V.set(a.x + lado, 0, a.z + (no % 2) * 0.06); const d = Math.hypot(V.x - g.x, V.z - g.z);
      if (d > 0.03) { const v = Math.min(d, dt * 0.55 * this.tam); g.x += ((V.x - g.x) / d) * v; g.z += ((V.z - g.z) / d) * v; c.g.rotation.y += vira(c.g.rotation.y, Math.atan2(V.x - g.x, V.z - g.z)) * Math.min(1, dt * 9); g.y = Math.abs(Math.sin(this.t * 13 + no)) * 0.02; c.corpo.rotation.x = 0; }
      else { g.y = 0; c.corpo.rotation.x = Math.sin(this.t * 1.3 + no * 2) > 0.2 ? 0.7 + Math.sin(this.t * 16 + no) * 0.2 : 0; }
      c.patas.forEach((q, i) => { q.rotation.x = d > 0.03 ? Math.sin(this.t * 22 + i * M + no) * 0.7 : 0; });
    });
  }
}
const M = Math.PI;
/** Pintinho: o mesmo passarinho, todo amarelinho. */
function tinge(g: THREE.Object3D): void {
  g.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; const c = me.geometry.getAttribute('color') as THREE.BufferAttribute | undefined; if (!c) return; for (let i = 0; i < c.count; i++) { const l = c.getX(i) * 0.3 + c.getY(i) * 0.59 + c.getZ(i) * 0.11; if (l > 0.045) c.setXYZ(i, 0.96, 0.66, 0.11); } c.needsUpdate = true; });
}

export class Soltos {
  private readonly onde = new Map<string, Solto[]>(); private fila: (() => void)[] = [];
  private agora = ''; private quantos = 4; private vez = 0; private falando = 0;
  constructor(private readonly m: MesaSoltos) {}
  forca(f: 0 | 1 | 2): void { this.quantos = [2, 3, 5][f]; this.agora = ''; }
  /** Para os testes: quem está à vista. */
  get vivos(): { e: Especie; raiz: THREE.Object3D; visivel: boolean }[] { return (this.onde.get(this.agora) ?? []).map((s) => ({ e: s.m.e, raiz: s.raiz, visivel: s.raiz.visible })); }
  private chave(): string { const l = this.m.onde(); if (l === 'vila') { const r = this.m.rua(); return r ? `vila${r.bairro}` : ''; } return FORA[l] ? l : ''; }
  private povoa(k: string): void {
    for (const [q, l] of this.onde) for (const s of l) for (const o of s.tudo) if (q !== k) o.visible = false;
    if (!k) return;
    const l = this.m.onde(), casa = this.m.grupo(l), b = l === 'vila' ? Number(k.slice(4)) : -1, moradas = (b >= 0 ? CIDADE[b] : FORA[l])!.slice(0, this.quantos), tem = this.onde.get(k) ?? [];
    this.onde.set(k, tem); tem.splice(moradas.length).forEach((s) => s.tudo.forEach((o) => o.removeFromParent()));
    // um de cada vez, para o celular não engasgar na chegada
    this.fila = moradas.slice(tem.length).map((q) => () => { const s = new Solto(q, b >= 0 ? BAIRROS[b].x : 0, b >= 0 ? 0.92 : 1.3); s.tudo.forEach((o) => casa.add(o)); tem.push(s); });
    tem.forEach((s) => { if (this.amigo(s.m.e)) s.chama(); });
  }
  private amigo(e: Especie): boolean { return (this.m.carinhos()[e] ?? 0) >= AMIGO; }
  passo(dt: number): void {
    const l = this.m.onde(), k = this.m.ligado() ? this.chave() : '';
    if (k !== this.agora) { this.agora = k; this.povoa(k); }
    if (!k) return;
    this.falando = Math.max(0, this.falando - dt);
    if (++this.vez % 4 === 0) { const f = this.fila.shift(); if (f) { f(); const s = this.onde.get(k)!.at(-1)!; if (this.amigo(s.m.e)) s.chama(); } }
    const { noite, tempo } = this.m.ceu(), x = l === 'vila' ? this.m.rua()?.longe ?? 0 : 0, c = this.m.capi.raiz.position, perto = new THREE.Vector3(c.x + x, 0, c.z), some = l === 'vila' && !!this.m.rua()?.editando;
    for (const s of this.onde.get(k)!) { s.passo(Math.min(dt, 0.1), perto, noite, tempo === 'chuva' || tempo === 'neve', this.m.livre(), this.m.prosa(), chao.raio(this.m.capi)); if (some) s.tudo.forEach((o) => { o.visible = false; }); }
  }
  /** O dedo tocou num bicho? */
  toca(raio: THREE.Ray): boolean {
    if (!this.agora || !this.m.ligado()) return false;
    const s = (this.onde.get(this.agora) ?? []).filter((q) => q.raiz.visible && raio.intersectsBox(q.caixa())).map((q) => ({ q, d: raio.distanceSqToPoint(q.caixa().getCenter(new THREE.Vector3())) })).sort((a, b) => a.d - b.d)[0]?.q;
    if (!s) return false;
    if (s.graca >= 0) return true;
    const e = s.m.e, g = this.m.carinhos(), n = (g[e] = Math.min(9999, (g[e] ?? 0) + 1)), [f, v, t] = s.r.som;
    s.brinca(); this.m.som.fx(f, v, t * sorte(0.95, 1.06)); this.m.solta('coracao', s.cabeca); this.m.alegra(2);
    if (this.m.umaVez(`solto_${e}`)) this.m.premio(2);
    this.m.salva();
    if (!this.falando && this.m.livre()) {
      this.falando = 7;
      const id = n === AMIGO ? 'solto_amigo' : n % 4 === 1 ? `solto_${e}` : n % 9 === 3 ? 'solto_deus' : '';
      if (id) void this.m.fala(id); else this.m.capi.acenar();
    }
    return true;
  }
}
