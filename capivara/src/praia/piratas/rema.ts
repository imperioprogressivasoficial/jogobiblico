/** Remar até a ilha dos piratas. Quem rema fica de costas para a frente do barco: ela rema, e a criança diz para que lado desviar. */
import * as THREE from 'three';
import { Mola, Passageiro } from '../../parque/pose';
import { mar } from '../lugar';
import { faz } from '../pecas';
import type { Mesa, Regras, Vista } from '../jogo';
import { Etapa, sorteia } from './etapa';
import { barril, bote, garrafa, pedra, remo, v3 } from './nau';

const RAIAS = [-1.3, 0, 1.3], BARCO = -6.4, LONGE = -34;
/** No segundo passeio é noite de chuva: mais rápido, com ondas e com barris soltos no meio das pedras. */
const JEITO = [{ garrafas: 6, vel: 3.2, ganha: 0.17, passo: 5, duas: 0.4 }, { garrafas: 8, vel: 4, ganha: 0.17, passo: 5.2, duas: 0.65 }];
interface Fila { z: number; livre: number; tem: number[]; garrafa: number; passou: boolean; o: THREE.Object3D[] }

export class Rema extends Etapa {
  readonly id = 'pi_rema' as const;
  toque = '';
  total = 6;
  private barco = new THREE.Group();
  private remos = [faz((o) => remo(o)), faz((o) => o.em(0, 0, 0, () => { remo(o); }, Math.PI))];
  private pedras: THREE.Group[];
  private barris: THREE.Group[];
  private garrafas: THREE.Group[];
  private filas: Fila[] = [];
  private quem: Passageiro | null = null;
  private raia = 1;
  private x = new Mola(0, 6.4, 0.86);
  private vel = 0;
  private pegou = 0;
  private salvo = 0;
  private parou = true;
  private rem = 0;
  private bate = new Mola(0, 8, 0.4);
  private chuva: THREE.InstancedMesh;
  private noite: HTMLElement | null = null;
  private raio = 5;
  private teclas = (ev: KeyboardEvent) => { if (/^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); this.escolhe(ev.key === 'ArrowLeft' ? 'esq' : 'dir'); } };

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    this.barco.add(faz((o) => bote(o)));
    this.remos.forEach((q, i) => { q.position.set(i ? -0.66 : 0.66, 0.36, 0.1); this.barco.add(q); });
    this.pedras = Array.from({ length: 9 }, (_, i) => faz((o) => pedra(o, 1 + (i % 3) * 0.12)));
    this.barris = Array.from({ length: 4 }, () => faz((o) => barril(o)));
    this.garrafas = Array.from({ length: 3 }, () => faz((o) => o.em(0, 0, 0, () => garrafa(o), 0, 1.5)));
    this.chuva = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.5, 0.014), new THREE.MeshBasicMaterial({ color: 0xcfe3ff, transparent: true, opacity: 0.5 }), 110);
    this.chuva.frustumCulled = false;
    this.grupo.add(this.barco, this.chuva, ...this.pedras, ...this.barris, ...this.garrafas);
  }
  private get j() { return JEITO[this.nivel - 1]; }
  private get s(): number { return this.m.capi.tamanho; }

  comeca(): void {
    this.inicio(3, 'q_pi_vida');
    this.total = this.j.garrafas;
    this.poeSetas();
    Object.assign(this, { raia: 1, vel: 0, pegou: 0, salvo: 0, parou: true, rem: 0 });
    this.x.x = this.x.v = 0;
    for (const o of [...this.pedras, ...this.barris, ...this.garrafas]) o.visible = false;
    this.filas = [];
    let z = BARCO - 11;
    while (z > LONGE - 4) { this.nova(z); z -= this.j.passo; }
    this.quem = new Passageiro(this.m.capi);
    Object.assign(this.quem, { senta: 1, segura: [1, 1] });
    this.quem.perna.forEach((p) => { p.x = -1.35; });
    mar.vaivem = { base: -2.7, sobe: 0.5, volta: 6 };
    this.chuva.visible = this.nivel > 1;
    if (this.nivel > 1) {
      mar.manda = [-12, -19, -26].map((q) => ({ z: q, alto: 0.3, espuma: 0.5 }));
      this.noite = document.createElement('div'); this.noite.className = 'pi-noite'; document.querySelector('#tela')!.after(this.noite);
      this.m.som.continuo('chuva', true, 0.35);
    }
    addEventListener('keydown', this.teclas);
    void this.anima(this.nivel > 1 ? 1.6 : 2.4).then((ok) => { if (ok) this.parou = false; });
  }
  private poeSetas(): void { const foto = this.m.fotos.q_p_seta; this.escolhas = [{ id: 'esq', nome: 'Esquerda', foto }, { id: 'dir', nome: 'Direita', foto }]; }
  /** Uma fila de pedras, sempre com uma passagem que dá tempo de alcançar. */
  private nova(z: number): void {
    const antes = this.filas.at(-1), livre = antes ? sorteia([0, 1, 2].filter((r) => Math.abs(r - antes.livre) <= (this.nivel > 1 ? 2 : 1))) : 1;
    const outras = [0, 1, 2].filter((r) => r !== livre), tem = Math.random() < this.j.duas ? outras : [sorteia(outras)];
    const f: Fila = { z, livre, tem, garrafa: antes && antes.garrafa < 0 ? livre : -1, passou: false, o: [] };
    const pega = (l: THREE.Group[], r: number, gira = true) => { const o = l.find((q) => !q.visible); if (!o) return; o.visible = true; o.userData.r = r; if (gira) o.rotation.y = Math.random() * 6; f.o.push(o); };
    for (const r of tem) pega(this.nivel > 1 && Math.random() < 0.35 && this.barris.some((q) => !q.visible) ? this.barris : this.pedras, r);
    if (f.garrafa >= 0) pega(this.garrafas, f.garrafa, false);
    if (f.garrafa >= 0 && !f.o.some((o) => this.garrafas.includes(o as THREE.Group))) f.garrafa = -1;
    this.filas.push(f);
  }
  escolhe(id: string): void { if (!this.parou || !this.pegou) this.anda(id === 'esq' ? -1 : 1); }
  private anda(d: number): void { const n = Math.max(0, Math.min(2, this.raia + d)); if (n === this.raia) return; this.raia = n; this.m.som.fx('agua3', 0.3, 1.15); }
  toca(p?: { x: number; y: number }): void { if (p) this.escolhe(p.x < innerWidth / 2 ? 'esq' : 'dir'); }
  /** Para os testes: a passagem da próxima fila. */
  dica(): number { return (this.filas.find((f) => !f.passou)?.livre ?? 1) - this.raia; }

  private cruza(f: Fila): void {
    f.passou = true;
    const { som, capi } = this.m, aqui = (r: number) => Math.abs(this.x.x - RAIAS[r]) < 0.82;
    if (f.garrafa >= 0 && aqui(f.garrafa)) {
      const o = f.o.find((q) => this.garrafas.includes(q as THREE.Group)); if (o) o.visible = false;
      this.pegou++; som.pegou(); capi.rindo = 1; this.bate.v += 2;
      for (let i = 0; i < 5; i++) this.m.solta('brilho', v3(RAIAS[f.garrafa], 0.6, BARCO - 0.6), 0.1, v3(Math.random() - 0.5, 1.4, 0.4), 0.9);
      this.r.conta();
      if (this.pegou >= this.total) { this.parou = true; void this.anima(1).then((ok) => { if (ok) this.r.acaba(); }); }
      return;
    }
    if (this.salvo > 0 || !f.tem.some(aqui)) return;
    this.salvo = 1.5; this.vel = 0.8; this.bate.v -= 7;
    som.fx('pmad1', 0.7, 0.8); som.fx('agua2', 0.5, 0.9);
    this.espirra(v3(this.x.x, 0.3, BARCO - 0.9), 20, 1.3);
    if (!this.gasta()) { this.parou = true; void this.anima(0.9).then((ok) => { if (ok) this.r.perde(); }); } else if (this.vidas === 2) void this.m.fala('pi_bateu');
  }
  vista(): Vista { return { alvo: v3(0, 0.95 + 0.2 * this.s, BARCO - 0.6), vira: 0, inclina: 0.44, largo: 4.5, alto: 4.4 }; }
  passo(dt: number, t: number): void {
    const { quem: q, j, m: { capi } } = this;
    if (!q) return;
    const quer = this.parou ? 0 : j.vel + this.pegou * j.ganha;
    this.vel += (quer - this.vel) * (1 - Math.exp(-dt * 2.2));
    this.salvo = Math.max(0, this.salvo - dt);
    this.x.passo(RAIAS[this.raia], dt);
    // o mundo vem ao encontro do barco
    for (const f of this.filas) {
      f.z += this.vel * dt;
      if (!f.passou && f.z > BARCO - 0.55) this.cruza(f);
      for (const o of f.o) {
        if (!o.visible) continue;
        const x = RAIAS[o.userData.r as number], some = THREE.MathUtils.smoothstep(f.z, BARCO + 0.9, BARCO + 2.3), nasce = THREE.MathUtils.smoothstep(f.z, LONGE, LONGE + 5), g = this.garrafas.includes(o as THREE.Group), solto = g || this.barris.includes(o as THREE.Group);
        o.position.set(x, mar.nivel(x, f.z) + (g ? 0.12 : solto ? -0.2 : 0.02) + (solto ? Math.sin(t * 2.4 + x) * 0.06 : 0) - some * 1.3 - (1 - nasce) * 1.2, f.z);
        if (solto) { o.rotation.z = Math.sin(t * 1.9 + f.z * 0.2) * 0.18; if (g) o.rotation.y = Math.sin(t * 1.2) * 0.5; }
      }
    }
    while (this.filas.length && this.filas[0].z > BARCO + 2.4) for (const o of this.filas.shift()!.o) o.visible = false;
    const fim = this.filas.at(-1);
    if (!fim || fim.z - j.passo > LONGE) this.nova((fim?.z ?? BARCO - 8) - j.passo);
    if (this.nivel > 1 && mar.manda) for (const o of mar.manda) { o.z += (this.vel * 0.55 + 1.2) * dt; o.alto = 0.32 * (1 - THREE.MathUtils.smoothstep(o.z, -4.6, -2.8)); o.espuma = 0.6 * (1 - THREE.MathUtils.smoothstep(o.z, -4.2, -2.6)); if (o.z > -2.4) o.z -= 21; }
    // o barco, os remos e as mãos dela
    const rem = (this.rem += dt * (1.2 + this.vel * 1.15)), puxa = Math.sin(rem), pende = Math.max(-1, Math.min(1, this.x.v * 0.16));
    const b = this.barco, y = mar.nivel(this.x.x, BARCO);
    b.position.set(this.x.x, y + 0.13 + this.bate.passo(0, dt) * 0.05, BARCO + puxa * 0.04 * this.vel * 0.3);
    b.rotation.set(Math.sin(t * 1.5) * 0.03 + (mar.nivel(this.x.x, BARCO + 0.8) - mar.nivel(this.x.x, BARCO - 0.8)) * -0.5, -pende * 0.42, -pende * 0.16 + Math.sin(t * 1.1) * 0.03);
    this.remos.forEach((r, i) => { const l = i ? -1 : 1; r.rotation.set(0, l * puxa * 0.55, l * (-0.12 - Math.cos(rem) * 0.2)); });
    if (Math.cos(rem) > 0.96 && this.vel > 1 && Math.random() < 0.4) for (const l of [-1, 1]) this.espirra(v3(this.x.x + l * 1.55, y + 0.05, BARCO + 0.1), 2, 0.45);
    b.updateMatrixWorld(true);
    capi.raiz.position.copy(v3(0, 0.14 - 0.16 * this.s, 0.12).applyMatrix4(b.matrixWorld)); capi.raiz.rotation.set(b.rotation.x, b.rotation.y, b.rotation.z);
    q.peito.passo(-puxa * 0.16, dt); q.cabeca.passo(this.salvo > 0.7 ? 0.2 : -0.04, dt); q.riso.passo(this.salvo > 0.6 ? 0 : 0.45, dt); q.vira.passo(pende * 0.8, dt);
    [0, 1].forEach((i) => { const l = i ? -1 : 1; q.pega[i as 0 | 1].set(l * (0.34 * this.s + 0.1), 0.36 + 0.13 * this.s, 0.12 + (0.38 - puxa * 0.12) * this.s).applyMatrix4(b.matrixWorld); });
    q.aplica(dt);
    if (this.chuva.visible) this.chove(dt, t);
  }
  private gotas: Float32Array | null = null;
  private chove(dt: number, t: number): void {
    const n = this.chuva.count, g = (this.gotas ??= Float32Array.from({ length: n * 3 }, (_, i) => (i % 3 === 1 ? Math.random() * 6 : (Math.random() - 0.5) * (i % 3 ? 9 : 7)))), M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { g[i * 3 + 1] -= dt * 11; if (g[i * 3 + 1] < 0) g[i * 3 + 1] += 6; M.makeRotationZ(0.12).setPosition(g[i * 3] - g[i * 3 + 1] * 0.12, g[i * 3 + 1], BARCO + g[i * 3 + 2]); this.chuva.setMatrixAt(i, M); }
    this.chuva.instanceMatrix.needsUpdate = true;
    // um clarão macio de vez em quando, sem piscar
    this.raio -= dt;
    if (this.raio < 0) { this.raio = 9 + Math.random() * 6; this.m.som.fx('trovao', 0.22, 1.1); }
    const k = Math.max(0, 1 - Math.abs(this.raio - 0.7) / 0.7);
    if (this.noite) this.noite.style.opacity = String(1 - k * 0.3 - Math.sin(t) * 0.02);
  }
  larga(): void {
    super.larga();
    this.quem = null;
    if (this.noite) { this.noite.remove(); this.noite = null; this.m.som.continuo('chuva', false, 0); }
    removeEventListener('keydown', this.teclas);
  }
}
