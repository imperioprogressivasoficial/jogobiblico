/** Catar conchinhas: a onda vem, volta e deixa conchas na areia molhada. Ela conta junto até dez. */
import * as THREE from 'three';
import { TINTA as T } from '../parque/pecas';
import { Jogo, type Mesa, type Regras, type Vista } from './jogo';
import { mar } from './lugar';
import { CONCHAS, CORES_CONCHA, balde, concha, faz } from './pecas';

const TOTAL = 10;
interface Peca { o: THREE.Group; /** 0 guardada, 1 embaixo da onda, 2 na areia, 3 no balde. */ e: 0 | 1 | 2 | 3; desde: number; gira: number }
/** O dedo da criança pequena erra um pouco: perto já vale. */
const DEDO = 62;

export class Conchinhas extends Jogo {
  readonly id = 'conchas' as const;
  toque = '';
  readonly total = TOTAL;
  private pecas: Peca[];
  private balde = faz((o) => balde(o, 0, 0, 0, 1.12, T.turquesa, true));
  private antes = 0;
  private n = 0;
  private falta = 0;

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    this.pecas = Array.from({ length: TOTAL }, (_, i) => { const t = CONCHAS[i % CONCHAS.length], c = CORES_CONCHA[t]; return { o: faz((o) => concha(o, t, c[Math.floor(i / CONCHAS.length) % c.length])), e: 0, desde: 0, gira: 0 }; });
    this.grupo.add(this.balde, ...this.pecas.map((p) => p.o));
  }
  comeca(): void {
    const { capi } = this.m, s = capi.tamanho;
    this.vez++;
    this.n = 0;
    this.falta = 0;
    this.toque = '';
    for (const p of this.pecas) { p.e = 0; p.o.visible = false; }
    capi.raiz.position.set((-0.42 - 0.14 * Math.max(0, capi.peso)) * s, 0, -0.15);
    capi.raiz.rotation.set(0, 0.12, 0);
    this.balde.position.set(0.72 * s, 0, -0.1);
    this.balde.scale.setScalar(s);
    mar.vaivem = { base: -1.5, sobe: 3.15, volta: 5.6 };
    mar.fase = this.antes = 0.93;
    this.m.som.contagem(0);
  }
  /** Quando a onda está no alto, três ou quatro conchas ficam escondidas embaixo da espuma. */
  private semeia(t: number): void {
    const soltas = this.pecas.filter((p) => p.e === 1 || p.e === 2);
    const novas = this.pecas.filter((p) => !p.e).slice(0, Math.max(0, 4 - soltas.length));
    for (const p of novas) {
      let [x, z] = [0, 0];
      // longe das outras, dos pés dela e do balde
      for (let i = 0; i < 40; i++) {
        x = (Math.random() * 2 - 1) * 1.2; z = 0.55 + Math.random() * 0.85;
        if (z > mar.beira(x) - 0.12) continue;
        if (!this.pecas.some((q) => q !== p && (q.e === 1 || q.e === 2) && Math.hypot(q.o.position.x - x, (q.o.position.z - z) * 0.7) < 0.46)) break;
      }
      p.o.position.set(x, 0.005, z);
      p.gira = Math.random() * 6.28;
      p.e = 1; p.desde = t;
    }
  }
  toca(q?: { x: number; y: number }): void {
    if (!q) return;
    const perto = this.pecas.filter((p) => p.e === 2).map((p) => { const t = this.naTela(p.o.position.clone().setY(0.08)); return { p, t, d: Math.hypot(t.x - q.x, t.y - q.y) }; }).sort((a, b) => a.d - b.d)[0];
    if (!perto || perto.d > DEDO) return;
    this.pega(perto.p, perto.t);
  }
  private pega(p: Peca, t: { x: number; y: number }): void {
    const { som, capi } = this.m;
    p.e = 3;
    this.falta = 0;
    const n = ++this.n, s = capi.tamanho;
    const de = p.o.position.clone(), a = n * 2.4, ate = this.balde.position.clone().add(new THREE.Vector3(Math.cos(a) * 0.11, 0.4 + n * 0.012, Math.sin(a) * 0.1).multiplyScalar(s));
    som.pegou();
    this.numero(t, n);
    this.r.conta();
    void this.m.fala(`praia_n${n}`);
    this.poeira(de, 4, 0.7);
    if (n === 5) capi.agir('palmas');
    void this.anima(0.5, (k) => {
      const arco = Math.sin(k * Math.PI); // por cima e pela frente dela: em linha reta a concha entrava na barriga
      p.o.position.lerpVectors(de, ate, k); p.o.position.y += arco * 0.75; p.o.position.z += arco * (0.28 * s + 0.36);
      p.o.rotation.set(k * 6.9, p.gira, 0); p.o.scale.setScalar(1.35 + (0.8 * s - 1.35) * k);
    }).then(async (ok) => {
      if (!ok) return;
      p.o.rotation.set(0.5, a, 0.3 * Math.sin(a));
      som.fx('toc', 0.3, 1.5);
      if (n === TOTAL && await this.anima(0.9)) this.r.acaba();
    });
  }
  vista(): Vista { const s = this.m.capi.tamanho; return { alvo: new THREE.Vector3(0, 0.98 * s, 0.75), vira: 0, inclina: 0.46, largo: 2.9, alto: 1.78 * s + 0.85 }; }
  passo(dt: number, t: number): void {
    // a onda chegou no alto: hora de esconder conchas; quando volta, elas aparecem
    if (this.antes < 0.3 && mar.fase >= 0.3) { this.semeia(t); this.m.som.fx('agua1', 0.18, 0.7); }
    if (mar.fase < this.antes) this.m.som.faz('ondinha');
    this.antes = mar.fase;
    this.falta += dt;
    for (const p of this.pecas) {
      if (p.e === 1) {
        if (mar.fase > 0.3 && mar.beira(p.o.position.x) < p.o.position.z - 0.1) { p.e = 2; p.desde = t; this.m.som.bolha(); }
      }
      if (p.e !== 2) { if (p.e < 2) p.o.visible = false; continue; }
      p.o.visible = true;
      const k = Math.min(1, (t - p.desde) / 0.35);
      // depois de um tempo sem achar, elas dão um pulinho para chamar
      const pula = this.falta > 3.5 ? Math.max(0, Math.sin(t * 5 + p.gira)) ** 3 * 0.09 : 0;
      p.o.scale.setScalar(1.35 * (k + Math.sin(k * Math.PI) * 0.3));
      p.o.position.y = 0.005 + pula;
      p.o.rotation.set(0.2, p.gira + pula * 2, 0);
    }
  }
}
