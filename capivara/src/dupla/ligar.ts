import type * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Roupa } from '../catalogo';
import type { Estado, Parte } from '../dados';
import type { BRINQUEDOS, Parque } from '../parque/parque';
import type { Som } from '../som';
import type { Dupla } from './dupla';

/**
 * Endereço do servidor do jogo em dupla (servidor/LEIAME.md), por exemplo 'wss://site/capivara-dupla'.
 * Vazio: o botão não aparece e o jogo não tenta conectar.
 */
export const SERVIDOR = '';
/** O app da loja ainda não tem permissão de internet: lá o botão fica escondido. */
const NO_APP = false;

/** Endereço em uso. Com `?teste&dupla=ws://localhost:PORTA` vale um servidor desta máquina ou deste Wi-Fi. */
function endereco(): string {
  const url = new URLSearchParams(location.search);
  const daqui = url.has('teste') ? url.get('dupla') ?? '' : '';
  if (/^ws:\/\/(localhost|127\.0\.0\.1|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2})(:\d{1,5})?\/?$/.test(daqui)) return daqui;
  return location.hostname.startsWith('appassets.') && !NO_APP ? '' : SERVIDOR;
}

type Gota = 'coracao' | 'brilho' | 'migalha';
/** O que o jogo empresta para a dupla. O módulo dela não importa nada do programa principal, para vir separado e só quando precisa. */
export interface Mundo {
  capi: Capivara; e: Estado; som: Som; cena: THREE.Scene; tela: HTMLCanvasElement;
  medida: { l: number; a: number };
  fotos: Record<string, string>; arte(id: string): string; fechar: string; volta: string;
  v3(x?: number, y?: number, z?: number): THREE.Vector3;
  modelo(nome: string, tam: number): THREE.Object3D;
  solta(tipo: Gota, p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void;
  /** Ponto do gramado embaixo do dedo. */ chao(ev: PointerEvent): THREE.Vector3 | null;
  /** Onde um ponto da cena aparece na tela. */ naTela(p: THREE.Vector3): [number, number];
  /** Foto dela na pose de agora. */ retrato(tom: number, alto: number, longe: number): string;
  cortina(troca: () => unknown, onde: 'quintal' | 'parque'): void;
  /** Muda de lugar, como se a criança tivesse tocado no menu. */ vai(onde: 'quintal' | 'parque'): void;
  /** O parquinho de verdade, e o nome, o botão e a festa de cada brinquedo. */ parque(): Parque | null; brinquedos: typeof BRINQUEDOS;
  faz(seg: number): Promise<void>;
  aviso(t: string): void; fala(id: string): void;
  alegra(q: number): void; /** O prêmio da dupla, um por dia. */ premia(): void;
  /** Guarda uma fruta na despensa (só a primeira do dia). */ guarda(id: string): void;
  /** Quanto ela está andando (0 a 1). */ anda(q: number): void;
  /** Reserva o lugar para a dupla, ou devolve ao jogo normal. */ ocupa(sim: boolean): void;
  enquadra(seg?: number): void;
  idade(): number;
  /** Outra capibara, já carregada. */ nova(): Promise<Capivara>;
  /** Camadas de pelo que este aparelho aguenta em quem não é ela. */ pelos(): number;
  veste(c: Capivara, usa: Partial<Record<Parte, string>>): void;
  /** Tudo o que existe na loja. */ roupas(): readonly Roupa[]; /** Uma roupa pelo nome, também as que a criança criou. */ acha(id: string): Roupa | undefined;
  cores(): string[];
}

/** A ponta leve que fica no jogo: só o botão. O resto é baixado no primeiro toque, e a conexão só abre depois de escolher "Chamar" ou "Entrar". */
export function ligaDupla(m: Mundo) {
  const onde = endereco();
  let d: Dupla | null = null;
  let vindo = false;
  return {
    /** As duas estão juntas, no quintal ou no parquinho. */
    get ativa(): boolean { return !!d?.juntas; },
    get dupla(): Dupla | null { return d; },
    botao(b: HTMLElement): void {
      if (!onde) return;
      const x = document.createElement('button');
      x.className = 'item grande';
      x.id = 'b-dupla';
      x.setAttribute('aria-label', 'Jogar em dupla');
      x.innerHTML = `<img src="${m.arte('abraco')}" alt="" draggable="false"><span>Em dupla</span>`;
      x.onclick = async () => {
        if (vindo) return;
        m.som.toque();
        vindo = true;
        try { d ??= new (await import('./dupla')).Dupla(m, onde); d.menu(); } catch { m.aviso('Sem internet agora. Vamos brincar aqui!'); }
        vindo = false;
      };
      b.append(x);
    },
    passo(dt: number): void { d?.passo(dt); },
    /** Depois da pose normal dela: é quando o brinquedo do parquinho a põe sentada. */
    depois(dt: number): void { d?.depois(dt); },
    enquadra(seg: number): boolean { return d?.enquadra(seg) ?? false; },
    /** Acaba na hora; `para` é o lugar aonde ela já está indo. */
    sai(para = ''): void { d?.sai(para); },
    /** Botão voltar do aparelho: desce do brinquedo, volta ao quintal, pergunta se quer parar. */
    volta(): void { d?.volta(); },
  };
}
