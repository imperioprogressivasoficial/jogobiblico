/** Canhão de coco: ele gira sozinho de um lado para o outro; toca na hora certa e o coco sai pulando na água até o barril. */
import * as THREE from 'three';
import { Passageiro } from '../../parque/pose';
import { mar } from '../lugar';
import { areiaEm } from '../mar';
import { faz } from '../pecas';
import type { Mesa, Regras, Vista } from '../jogo';
import { Etapa } from './etapa';
import { barril, canhao, coquinho, v3 } from './nau';

const BOCA = v3(0, 0, -2.1), LONGE = 8.6;
/** Onde cada barril boia: o ângulo e a distância. Os de longe são os mais difíceis. */
const LUGARES: [number, number][] = [[-0.15, 4.7], [0.2, 4.6], [0.06, 5.7], [-0.23, 6.4], [0.18, 7.2], [-0.05, 7.9], [0.3, 5.9]];
const JEITO = [{ barris: 6, cocos: 11, giro: 1.2, raio: 0.46, anda: 0 }, { barris: 7, cocos: 12, giro: 1.55, raio: 0.42, anda: 0.42 }];
interface Barril { o: THREE.Group; a: number; d: number; x: number; z: number; cai: number; vivo: boolean }

export class Coco extends Etapa {
  readonly id = 'pi_coco' as const;
  toque = 'Fogo!';
  foto = 'q_pi_s_coco';
  total = 6;
  private canhao = new THREE.Group();
  private bala = faz((o) => { coquinho(o, 0.17); });
  private mira = new THREE.Group();
  private barris: Barril[];
  private pilha: THREE.Group[];
  private quem: Passageiro | null = null;
  private t = 0;
  private ang = 0;
  private solto = true;
  private recuo = 0;

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    this.canhao.add(faz((o) => canhao(o)), this.mira);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfff6c9, transparent: true, opacity: 0.9, depthTest: false }), g = new THREE.SphereGeometry(0.07, 10, 8);
    for (let i = 0; i < 11; i++) { const p = new THREE.Mesh(g, mat); p.position.set(0, 0.16, -1.15 - i * 0.72); p.scale.setScalar(1.15 - i * 0.05); p.renderOrder = 30; this.mira.add(p); }
    this.barris = LUGARES.map(([a, d], i) => ({ o: faz((o) => barril(o, [0xc98a52, 0xd8745a, 0x7fa8b8][i % 3])), a, d, x: 0, z: 0, cai: 0, vivo: true }));
    this.pilha = Array.from({ length: 12 }, () => faz((o) => { coquinho(o, 0.12); }));
    this.grupo.add(this.canhao, this.bala, ...this.barris.map((b) => b.o), ...this.pilha);
  }
  private get j() { return JEITO[this.nivel - 1]; }
  comeca(): void {
    const { capi } = this.m, { j } = this;
    this.inicio(j.cocos, 'q_pi_s_coco');
    this.total = j.barris;
    Object.assign(this, { t: Math.random() * 6, solto: true, recuo: 0 });
    this.barris.forEach((b, i) => { b.vivo = i < j.barris; b.cai = 0; b.o.visible = b.vivo; b.o.scale.setScalar(1); });
    this.bala.visible = false;
    capi.raiz.position.set(-1.2, areiaEm(-1.2, -1.4), -1.4); capi.raiz.rotation.set(0, 1.25, 0);
    this.quem = new Passageiro(capi);
    mar.vaivem = { base: -2.7, sobe: 0.5, volta: 6 };
    this.empilha();
  }
  private empilha(): void { this.pilha.forEach((p, i) => { p.visible = i < (this.vidas ?? 0) - 1; const f = Math.floor(i / 4); p.position.set(0.72 + (i % 4) * 0.23 + f * 0.09, areiaEm(0.9, -1.4) + 0.1 + f * 0.17, -1.42 + (i % 2) * 0.1); p.rotation.set(i, i * 2, 0); }); }
  /** O primeiro barril na linha do canhão. */
  private alvo(a: number): Barril | null {
    let melhor: Barril | null = null, perto = 99;
    for (const b of this.barris) { if (!b.vivo) continue; const dx = b.x - BOCA.x, dz = BOCA.z - b.z, frente = dx * Math.sin(a) + dz * Math.cos(a), lado = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); if (lado < this.j.raio && frente < perto) { perto = frente; melhor = b; } }
    return melhor;
  }
  toca(): void { if (this.solto && (this.vidas ?? 0) > 0 && this.barris.some((b) => b.vivo)) void this.atira(); }
  private async atira(): Promise<void> {
    const { som, capi } = this.m, a = this.ang, b = this.alvo(a), d = b ? Math.hypot(b.x - BOCA.x, b.z - BOCA.z) : LONGE;
    this.solto = false; this.recuo = 1; this.gasta(); this.empilha();
    som.fx('plof', 0.8, 0.7); som.fx('vupt', 0.5, 0.9); capi.pular();
    const boca = v3(Math.sin(a) * 0.7, 0.72, BOCA.z - Math.cos(a) * 0.7);
    this.m.solta('bolha', boca, 0.12, v3(Math.sin(a), 0.6, -1), 0.6);
    this.bala.visible = true;
    let pulos = 0;
    if (!(await this.anima(0.28 + d * 0.085, (k) => {
      const r = 0.7 + (d - 0.7) * k, x = Math.sin(a) * r, z = BOCA.z - Math.cos(a) * r, p = k * 3;
      this.bala.position.set(x, mar.nivel(x, z) + 0.12 + Math.abs(Math.cos(p * Math.PI / 2)) * 0.62 * (1 - k * 0.45), z); this.bala.rotation.x = -k * 16;
      if (Math.floor((p + 1) / 2) > pulos && k < 0.97) { pulos++; som.fx('agua1', 0.3, 1.2 + pulos * 0.1); this.espirra(this.bala.position.clone(), 5, 0.6); }
    }))) return;
    this.bala.visible = false;
    if (b?.vivo) {
      b.vivo = false; som.pegou(); som.fx('croc1', 0.5, 0.8);
      this.espirra(v3(b.x, 0.3, b.z), 18, 1.4); for (let i = 0; i < 5; i++) this.m.solta('brilho', v3(b.x, 0.8, b.z), 0.12, v3(Math.random() - 0.5, 1.2 + Math.random(), 0.3), 1.1);
      this.r.conta();
      if (!this.barris.some((x) => x.vivo)) { if (await this.anima(0.9)) this.r.acaba(); return; }
    } else { som.fx('agua2', 0.4, 0.9); this.espirra(this.bala.position.clone(), 12, 1.1); }
    if (this.vidas === 0) { if (await this.anima(0.5)) this.r.perde(); return; }
    this.solto = true;
  }
  vista(): Vista { return { alvo: v3(-0.05, 0.7, -4.6), vira: 0, inclina: 0.47, largo: 4.6, alto: 4.9 }; }
  /** O botão só ajuda na primeira vez. */
  hora(): number { return this.nivel === 1 && this.solto && this.alvo(this.ang) ? 1 : 0; }
  passo(dt: number, t: number): void {
    const { quem: q, j } = this;
    if (!q) return;
    if (this.solto) { this.t += dt; this.ang = Math.sin(this.t * j.giro) * 0.4; }
    this.recuo = Math.max(0, this.recuo - dt * 3);
    this.canhao.position.set(BOCA.x, areiaEm(0, BOCA.z) + 0.02, BOCA.z + this.recuo * 0.22); this.canhao.rotation.set(-this.recuo * 0.1, -this.ang, 0);
    this.mira.visible = this.solto;
    this.mira.children.forEach((p, i) => { const s = Math.sin(t * 7 - i * 0.8); p.position.y = 0.16 + s * 0.03; });
    for (const [i, b] of this.barris.entries()) {
      if (!b.vivo) { if (b.o.visible) { b.cai += dt; b.o.position.y += (2.4 - b.cai * 9) * dt; b.o.rotation.x += dt * 9; b.o.scale.setScalar(Math.max(0.01, 1 - b.cai * 1.5)); if (b.cai > 0.66) b.o.visible = false; } continue; }
      const a = b.a + (j.anda ? Math.sin(t * (0.7 + (i % 3) * 0.18) + i * 2) * j.anda / b.d : 0);
      b.x = BOCA.x + Math.sin(a) * b.d; b.z = BOCA.z - Math.cos(a) * b.d;
      b.o.position.set(b.x, mar.nivel(b.x, b.z) - 0.1 + Math.sin(t * 1.6 + i) * 0.05, b.z); b.o.rotation.set(Math.sin(t * 1.1 + i) * 0.1, Math.sin(i) * 0.4, Math.sin(t * 1.4 + i * 2) * 0.13);
    }
    q.riso.passo(this.recuo > 0 ? 1 : 0, dt); q.aplica(dt);
  }
}
