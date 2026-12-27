/** A plaquinha de seta: do quintal para a horta e da horta para o quintal. Fica pronta desde o começo; a horta só é montada na primeira visita. */
import './placa.css';
import type { Lugar } from '../cenarios';

export class PlacaHorta {
  readonly b = document.createElement('button');
  constructor(private m: { onde(): Lugar; chama(): boolean; leva(l: Lugar): void; mostra(): boolean }) {
    this.b.id = 'b-horta';
    this.b.innerHTML = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M17 3H94a3 3 0 0 1 3 3v28a3 3 0 0 1-3 3H17L3 20Z"/></svg><span></span>';
    this.b.onclick = () => m.leva(m.onde() === 'horta' ? 'quintal' : 'horta');
    document.querySelector('#ui')!.append(this.b);
  }
  chega(): void {
    const l = this.m.onde(), volta = l === 'horta';
    this.b.classList.toggle('on', (volta || l === 'quintal') && this.m.mostra());
    this.b.classList.toggle('volta', volta);
    this.b.querySelector('span')!.textContent = volta ? 'Quintal' : 'Horta';
    this.b.setAttribute('aria-label', volta ? 'Voltar para o quintal' : 'Ir para a horta');
    this.olha();
  }
  /** O sinal de exclamação: tem planta com sede, colheita ou ovo esperando. */
  olha(): void { this.b.classList.toggle('chama', this.m.onde() === 'quintal' && this.m.chama()); }
}
