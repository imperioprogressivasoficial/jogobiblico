/** O que as cenas usam para acontecer. Quem faz é o `vivo.ts`. */
import type * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import type { Mesa } from '../palco';
import type { Som } from '../som';
import type { Ponto } from './dados';

/** Onde a criança tocou. */
export interface Aqui { p: Ponto; /** O ponto do dedo: na caixa, no chão ou no céu. */ q: THREE.Vector3; /** A caixa tocada, quando tem. */ b: THREE.Box3 | null; /** Bateu no chão: dá para nascer ali. */ solo: boolean; /** Do lado esquerdo (-1) ou direito (1) da tela. */ lado: number }
export interface Faixa { z: number; /** Até onde dá para ir, de cada lado. */ a: number; b: number; /** Aquele lado dá para fora da tela. */ fora: [boolean, boolean]; /** Quanto a tela mostra de largura ali. */ u: number }
export interface Kit {
  m: Mesa; som: Som; capi: Capivara; lugar(): Lugar; grupo(): THREE.Object3D; /** 0: até 5 anos; 1: até 8; 2: maior. */ idade(): number;
  /** Uma parte da animação, de 0 a 1. Saiu do lugar: o resto não acontece. */ leva(seg: number, f?: (k: number, t: number) => void): Promise<void>;
  poe<T extends THREE.Object3D>(o: T, p: THREE.Vector3, tam?: number, giro?: number): T; tira(o: THREE.Object3D): void; /** Modelo de todo mundo: sai de cena sem ser apagado. */ empresta<T extends THREE.Object3D>(o: T): T;
  /** Este bicho ocupa chão: os outros dão a volta. */ ocupa(o: THREE.Object3D, r: number): void;
  nasce(o: THREE.Object3D, tam: number, seg?: number): Promise<void>; murcha(o: THREE.Object3D, seg?: number): Promise<void>;
  pula(o: THREE.Object3D, para: THREE.Vector3, alto: number, seg: number, gira?: number): Promise<void>;
  /** Anda em linha reta, com `passo` a cada quadro. */ anda(o: THREE.Object3D, para: THREE.Vector3, vel: number, passo?: (t: number, k: number) => void): Promise<void>;
  voa(o: THREE.Object3D, pts: THREE.Vector3[], seg: number, passo?: (t: number, k: number) => void): Promise<void>;
  /** A faixa de chão livre na frente dela, logo acima dos botões. Dentro de casa não tem. */ faixa(): Faixa | null;
  /** Um ponto no ar, pela fração da tela (0 a 1). `u`: quanto a tela mostra de largura ali. */ ar(nx: number, ny: number): { p: THREE.Vector3; u: number };
  /** O mesmo, mas bem na frente dela. */ perto(nx: number, ny: number): { p: THREE.Vector3; u: number };
  /** A pergunta vai para o alto da tela? Então o que voa desce um pouco. */ noAlto(): boolean;
  /** O lugar de `i` de `n` numa roda em volta da cabeça dela. */ volta(i: number, n: number): THREE.Vector3;
  /** Um cantinho de chão livre: onde tocou, se der, ou na frente. */ canto(a: Aqui, r?: number): THREE.Vector3 | null;
  /** A altura do que está em (x, z), vista de cima. */ altura(x: number, z: number, teto?: number): number;
  /** Uma coisa do cenário que cabe inteira nesta caixa. */ acha(b: THREE.Box3): THREE.Object3D | null;
  /** Enquanto estiver em cena, tocar nele faz `f`. */ quente(o: THREE.Object3D, f: () => void): void; frio(o: THREE.Object3D): void;
  /** Ela fala, se não estiver ocupada e se não falou agorinha. */ diz(id: string): void; numero(n: number): void;
  pergunta(fala: string, opcoes: { t: string; nome: string }[], certa: number, ajuda: () => Promise<void>, /** No alto da tela: a cena está no chão. */ alto?: boolean): Promise<void>;
  brilha(p: THREE.Vector3, n?: number, abre?: number): void; ama(p: THREE.Vector3, n?: number): void; respinga(p: THREE.Vector3, n?: number, forca?: number): void;
  notas(l: number[], cada?: number): void; /** Um tiquinho de prêmio por uma brincadeira que deu certo. */ ganhou(): void; onde(o: THREE.Object3D, alto?: number): THREE.Vector3;
  /** Vai mexer numa coisa do cenário: guarda como ela estava. Chamar o que volta (ou sair do lugar) põe no lugar de novo. */ guarda(o: THREE.Object3D): () => void;
  /** Espera uma carga (um filhote, por exemplo); se a criança já saiu do lugar, a cena para aqui. */ so<T>(p: Promise<T>): Promise<T>;
  /** Ela reage com o corpo, se estiver à toa. */ ela(f: 'danca' | 'gira' | 'palmas' | 'comemora' | 'pula' | 'acena' | 'olha' | 'abraca'): void;
  verso(texto: string, onde: string, seg: number): void;
}
