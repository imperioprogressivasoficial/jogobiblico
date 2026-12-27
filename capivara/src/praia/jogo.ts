/** O que toda brincadeira da praia tem: começar, tocar, contar e acabar. */
import * as THREE from 'three';
import type { Roupa } from '../catalogo';
import type { Vista } from '../parque/base';
import type { Mesa as MesaParque } from '../parque/parque';

export type NomeJogo = 'castelo' | 'conchas' | 'ondas' | 'surfe' | 'protetor' | 'salva' | 'pi_coco' | 'pi_papagaio' | 'pi_cava' | 'pi_rema' | 'pi_bau';
export interface Mesa extends Omit<MesaParque, 'fala'> {
  fala(id: string, quem?: string, semBalao?: boolean): Promise<number>;
  /** A estante das histórias do mar. */
  historias(): void;
  /** A máquina de fotos, na festa do fim. */
  tiraFoto(): void;
  /** Já fez isto hoje? Já achou esta surpresa? E a hora de achar. */
  fezHoje(motivo: string): boolean;
  conhece(surpresa: string): boolean;
  achou(surpresa: string, onde: THREE.Vector3): void;
  /** Moedas de um tesouro: o valor certo, fora da conta das brincadeiras. */
  tesouro(moedas: number, xp?: number): void;
  /** A missão dos piratas, guardada na conta dela, e o nível em que ela está. */
  piratas(): { fase: number; dia: string; pago: boolean };
  nivel(): number;
  /** Mata a sede dela, como o copo de água. */
  sede(q: number): void;
  solta(tipo: 'agua' | 'migalha' | 'brilho' | 'bolha' | 'coracao', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  /** Troca a blusa por outra peça enquanto brinca; sem nada, volta a roupa dela. */
  traje(r?: Roupa): void;
  /** Céu normal, sem festa nem chuva trocando a cor. */
  dia(): boolean;
}
/** O que a brincadeira pode pedir para a praia. */
export interface Regras {
  /** Mais uma estrelinha. */
  conta(): number;
  acaba(): void;
  /** Acabaram as chances: sem festa e sem perder nada, só "De novo". */
  perde(): void;
  /** Mudou o número de chances. */
  pinta(): void;
  botoes(): void;
  /** Mudou de lugar: a câmera e a luz vão para lá de uma vez. */
  corta(): void;
}
export interface Escolha { id: string; nome: string; foto: string }
export type { Vista };

export abstract class Jogo {
  abstract readonly id: NomeJogo;
  /** O que está escrito no botão grande. */
  abstract toque: string;
  /** Foto do botão grande, quando não é a da brincadeira. */
  foto = '';
  /** Quantas estrelinhas até a festa. */
  abstract total: number;
  readonly grupo = new THREE.Group();
  /** Chances que sobraram e a figurinha delas; sem número, a brincadeira não tem fim ruim. */
  vidas: number | null = null;
  fotoVida = '';
  /** É uma etapa da missão dos piratas: quem cuida do prêmio é a missão. */
  readonly missao: boolean = false;
  /** Coisas para a criança escolher, no lugar do botão grande. */
  escolhas: Escolha[] = [];
  /** Muda a cada começo e a cada saída: o que ficou para trás não mexe mais em nada. */
  protected vez = 0;
  constructor(protected m: Mesa, protected r: Regras) { this.grupo.visible = false; }
  abstract comeca(denovo?: boolean): void;
  /** O que ela diz ao começar. */
  abre(): void { void this.m.fala(`praia_${this.id}`); }
  /** O que ela diz na festa. */
  festeja(): string { return `praia_${this.id}_fim`; }
  /** Toque no botão (sem ponto) ou na tela. */
  abstract toca(p?: { x: number; y: number }): void;
  /** O dedo passeando na tela. */
  arrasta(_p: { x: number; y: number }): void { /* só no protetor */ }
  /** Moedas do fim, quando não são as de toda brincadeira. */
  tesouro(): number { return 0; }
  escolhe(_id: string): void { /* só no castelo */ }
  abstract vista(): Vista;
  /** Quanto a câmera anda junto com ela (null = fica parada). */
  camera(): THREE.Vector3 | null { return null; }
  /** De 0 a 1: agora é a hora boa de tocar. */
  hora(): number { return 0; }
  abstract passo(dt: number, t: number): void;
  /** Solta tudo, em qualquer momento. */
  larga(): void { this.vez++; this.grupo.visible = false; }
  /** Faz algo por um tempo, de 0 a 1. Devolve `false` se a brincadeira parou ou recomeçou no meio. */
  protected async anima(dur: number, f?: (k: number, t: number) => void): Promise<boolean> {
    const v = this.vez;
    await this.m.faz(dur, (k, t) => { if (v === this.vez) f?.(k, t); });
    return v === this.vez;
  }
  /** Onde um ponto do mundo aparece na tela. */
  protected naTela(p: THREE.Vector3): { x: number; y: number } {
    const v = p.clone().project(this.m.cam), t = document.querySelector('#tela')!.getBoundingClientRect();
    return { x: t.left + (v.x + 1) / 2 * t.width, y: t.top + (1 - v.y) / 2 * t.height };
  }
  /** Número grande que sobe de onde a criança tocou. */
  protected numero(p: { x: number; y: number }, n: number): void {
    const b = document.createElement('b');
    b.className = 'pr-numero';
    b.textContent = String(n);
    b.style.left = `${Math.min(innerWidth - 44, Math.max(44, p.x))}px`;
    b.style.top = `${p.y}px`;
    document.body.append(b);
    setTimeout(() => b.remove(), 1000);
  }
  /** Gotas espirrando para todo lado. */
  protected espirra(p: THREE.Vector3, n: number, forca = 1): void {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = forca * (0.5 + Math.random() * 0.8); this.m.solta('agua', p.clone().add(new THREE.Vector3(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.22)), 0.022 + Math.random() * 0.03, new THREE.Vector3(Math.cos(a) * 1.3 * f, (1.6 + Math.random() * 1.7) * f, Math.sin(a) * 1.1 * f), 0.95, 7); }
  }
  /** Areia pulando do chão. */
  protected poeira(p: THREE.Vector3, n: number, forca = 1): void {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; this.m.solta('migalha', p.clone().add(new THREE.Vector3(Math.cos(a) * 0.12, 0.02, Math.sin(a) * 0.1)), 0.014 + Math.random() * 0.016, new THREE.Vector3(Math.cos(a) * 0.9 * forca, (0.8 + Math.random() * 0.9) * forca, Math.sin(a) * 0.8 * forca), 0.7, 6); }
  }
}
