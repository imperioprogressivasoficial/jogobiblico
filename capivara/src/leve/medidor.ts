/** Repara quando o desenho está lento demais e diz quantos degraus de qualidade descer. Nunca manda subir: quem sobe e desce pisca. */
export class Medidor {
  private ruim = 0;
  private quadros = 0;
  private calma = 1.2;
  private enormes = 0;

  /** Troca de lugar, volta do segundo plano ou qualidade nova: dá um tempinho antes de medir de novo. */
  respira(seg = 1): void { this.ruim = this.quadros = this.enormes = 0; this.calma = Math.max(this.calma, seg); }

  /** Um quadro que levou `seg` segundos. Conta tempo, e não quadros: assim o celular que mais sofre é o que desce mais depressa. */
  quadro(seg: number, limite: number): 0 | 1 | 2 {
    // um engasgo sozinho (som chegando, lugar montando) não diz nada; vários seguidos dizem
    if (seg > 0.5) { if (++this.enormes < 2) return 0; seg = 0.5; } else this.enormes = 0;
    if ((this.calma -= seg) > 0) return 0;
    this.calma = 0;
    if (seg > limite) { this.ruim += seg; this.quadros++; } else if ((this.ruim = Math.max(0, this.ruim - seg * 0.7)) === 0) this.quadros = 0;
    if (this.ruim < 1.5) return 0;
    const media = this.ruim / this.quadros;
    this.respira();
    return media > 0.085 ? 2 : 1;
  }
}
