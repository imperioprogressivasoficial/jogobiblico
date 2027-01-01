/** O estalo tirou a cor de uma peça, e ela volta aos poucos: guarda a cor de verdade de cada ponto e mostra cinza até alguém pintar. */
import * as THREE from 'three';

interface Peca { a: THREE.BufferAttribute; p: THREE.BufferAttribute; cor: ArrayLike<number>; cinza: ArrayLike<number>; k: Float32Array }
const suave = (q: number): number => { const k = Math.min(1, Math.max(0, q)); return k * k * (3 - 2 * k); };
export class SemCor {
  private readonly pecas: Peca[] = []; private de = -Infinity;
  /** O cinza puxa um tantinho para o azul, para não ficar sujo. `claro` clareia. */
  constructor(g: THREE.Object3D, claro = 1) {
    g.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh || !m.geometry.attributes.color) return;
      const a = m.geometry.attributes.color as THREE.BufferAttribute, t = a.array, cor = t.slice(), cinza = t.slice(), n = a.itemSize;
      for (let i = 0; i < a.count; i++) { const l = (cor[i * n] * 0.34 + cor[i * n + 1] * 0.5 + cor[i * n + 2] * 0.16) * claro; cinza[i * n] = l * 0.97; cinza[i * n + 1] = l * 0.985; cinza[i * n + 2] = l * 1.06; }
      (t as Float32Array).set(cinza as Float32Array); a.needsUpdate = true;
      this.pecas.push({ a, p: m.geometry.attributes.position as THREE.BufferAttribute, cor, cinza, k: new Float32Array(a.count) });
    });
  }
  /** Pinta tudo que ficou para trás de `x`, no rumo `d` (1 = direita). `folga` é o tamanho do degradê. */
  passa(x: number, d: number, folga = 0.35): void {
    const q = x * d; if (q - this.de < 0.05) return; this.de = q;
    this.mexe((i, p) => suave((q - p.getX(i) * d) / folga));
  }
  /** Pinta a peça inteira por igual, de 0 a 1. */
  tudo(k: number): void { this.mexe(() => k); }
  /** Deixa a peça inteira com tanto de cor, para mais ou para menos. */
  poe(k: number): void { for (const c of this.pecas) { const t = c.a.array as Float32Array, n = c.a.itemSize; c.k.fill(k); for (let i = 0; i < c.a.count; i++) for (let j = 0; j < 3; j++) t[i * n + j] = c.cinza[i * n + j] + (c.cor[i * n + j] - c.cinza[i * n + j]) * k; c.a.needsUpdate = true; } }
  private mexe(f: (i: number, p: THREE.BufferAttribute) => number): void {
    for (const c of this.pecas) {
      let mudou = false; const t = c.a.array as Float32Array, n = c.a.itemSize;
      for (let i = 0; i < c.a.count; i++) { const k = f(i, c.p); if (k <= c.k[i]) continue; c.k[i] = k; mudou = true; for (let j = 0; j < 3; j++) t[i * n + j] = c.cinza[i * n + j] + (c.cor[i * n + j] - c.cinza[i * n + j]) * k; }
      if (mudou) c.a.needsUpdate = true;
    }
  }
}
