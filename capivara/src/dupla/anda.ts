import type { Capivara } from '../capivara';

const puxa = (dt: number, v: number) => 1 - Math.exp(-dt * v);
const volta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Até onde dá para passear, sem sair da tela: no gramado do quintal (longe do laguinho) e na calçadinha do parquinho. */
export const CERCAS = [{ x: 1.2, tras: -0.8, frente: 0.7 }, { x: 1.45, tras: 0.7, frente: 1.9 }];
const PERTO = 1.05;

/**
 * Uma das duas no quintal. Pela rede só viaja o lugar aonde ela vai: cada celular faz a caminhada inteira,
 * então ela anda macio mesmo com a internet lenta.
 */
export class Passeia {
  readonly alvo = { x: 0, z: 0 };
  cerca = CERCAS[0];
  anda = 0;
  private v = 0;
  constructor(readonly c: Capivara) {}
  get p() { return this.c.raiz.position; }
  poe(x: number, z: number, vira = 0): void { this.p.set(x, 0, z); this.alvo.x = x; this.alvo.z = z; this.v = this.anda = 0; this.c.raiz.rotation.set(0, vira, 0); }
  /** Fica onde está, com os pés no chão. */
  fica(): void { this.poe(this.p.x, this.p.z, this.c.raiz.rotation.y); }
  /** Marca o lugar, sem ficar em cima da outra. */
  vai(x: number, z: number, outra?: Passeia, preso = true): void {
    const { cerca } = this;
    if (preso) { x = Math.min(cerca.x, Math.max(-cerca.x, x)); z = Math.min(cerca.frente, Math.max(cerca.tras, z)); }
    if (outra) {
      const o = outra.alvo;
      const d = Math.hypot(x - o.x, z - o.z);
      if (d < PERTO) {
        const lado = this.p.x <= outra.p.x ? -1 : 1;
        const cabe = o.x + lado * PERTO;
        x = Math.abs(cabe) <= cerca.x ? cabe : o.x - lado * PERTO;
      }
    }
    this.alvo.x = Math.round(x * 100) / 100;
    this.alvo.z = Math.round(z * 100) / 100;
  }
  /** `vira`: para onde olha parada. Devolve quanto está andando. */
  passo(dt: number, vira: number): number {
    const { p } = this;
    const [dx, dz] = [this.alvo.x - p.x, this.alvo.z - p.z];
    const d = Math.hypot(dx, dz);
    this.v += (Math.min(1.5, d * 3.4) - this.v) * puxa(dt, 8);
    const q = Math.min(d, this.v * dt);
    if (d > 0.003) { p.x += (dx / d) * q; p.z += (dz / d) * q; }
    const indo = d > 0.12 && this.v > 0.15;
    const r = this.c.raiz.rotation;
    r.y += volta((indo ? Math.atan2(dx, dz) : vira) - r.y) * puxa(dt, indo ? 8 : 5);
    this.anda += ((indo ? Math.min(1, 0.3 + this.v / 1.6) : 0) - this.anda) * puxa(dt, 11);
    return this.anda < 0.02 ? 0 : this.anda;
  }
  /** Caminhos que se cruzam: elas se desviam com jeitinho. */
  static desvia(a: Passeia, b: Passeia, dt: number): void {
    const [dx, dz] = [b.p.x - a.p.x, b.p.z - a.p.z];
    const d = Math.hypot(dx, dz) || 0.01;
    if (d >= PERTO - 0.12) return;
    const q = (PERTO - 0.12 - d) * puxa(dt, 6) * 0.5;
    a.p.x -= (dx / d) * q; a.p.z -= (dz / d) * q;
    b.p.x += (dx / d) * q; b.p.z += (dz / d) * q;
  }
}
