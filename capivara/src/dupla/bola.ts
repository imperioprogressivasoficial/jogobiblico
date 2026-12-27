import type * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Entre } from '../../servidor/regras.mjs';
import type { Mundo } from './ligar';

/** Recados da brincadeira (campo `q`). */
const [VAMOS, JOGA, PEGOU, CAIU, PAROU] = [0, 1, 2, 3, 4];
/** Onde está a laranja: comigo, com a outra, indo para ela, vindo para mim, ou quicando na grama. */
type Fase = 'minha' | 'dela' | 'indo' | 'vindo' | 'chao';
/** Folga para pegar depois que ela chega, em segundos. */
const FOLGA = 0.42;

/** Jogar a laranja de uma para a outra. Quem recebe é quem diz se pegou: assim a demora da internet nunca derruba a laranja. */
export class Bola {
  viva = false;
  /** O outro celular está longe: a amiga joga sozinha até ele voltar. */
  so = false;
  n = 0;
  fase: Fase = 'minha';
  private t = 0;
  private dur = 1.3;
  private segura = false;
  private resposta = -1;
  private depois: Fase = 'minha';
  private comecei = 0;
  private o: THREE.Object3D | null = null;
  private readonly de: THREE.Vector3;
  private readonly para: THREE.Vector3;

  constructor(
    private readonly m: Mundo, private readonly minha: Capivara, private readonly amiga: Capivara,
    private readonly con: { readonly lado: number; readonly rtt: number; manda(m: Entre): void },
    /** Avisa a tela que algo mudou. */ private readonly mudou: () => void, private readonly festa: (n: number) => void,
  ) { this.de = m.v3(); this.para = m.v3(); }

  /** Onde ela segura a laranja: na frente da barriga, entre as mãos. */
  private mao(c: Capivara, out: THREE.Vector3): THREE.Vector3 {
    const [r, s] = [c.raiz.rotation.y, c.tamanho];
    return out.set(c.raiz.position.x + Math.sin(r) * 0.8 * s, 0.63 * s, c.raiz.position.z + Math.cos(r) * 0.8 * s);
  }
  private muda(f: Fase): void { this.fase = f; this.t = 0; this.segura = false; this.resposta = -1; this.mudou(); }
  private liga(f: Fase): void {
    if (!this.o) { this.o = this.m.modelo('c_laranja', 0.44); this.m.cena.add(this.o); }
    this.viva = true;
    this.muda(f);
  }
  comeca(): void { this.n = 0; this.comecei = performance.now(); this.liga('minha'); this.con.manda({ t: 'bola', q: VAMOS, n: 0 }); }
  /** A rede piscou: quem chamou o amigo recomeça com a laranja na mão e a mesma conta. */
  refaz(): void {
    if (this.con.lado !== 0) return;
    if (this.viva) { this.liga('minha'); this.con.manda({ t: 'bola', q: VAMOS, n: this.n }); } else this.con.manda({ t: 'bola', q: PAROU, n: 0 });
  }
  para_(avisa = true): void {
    if (!this.viva) return;
    this.viva = false;
    if (this.o) this.m.cena.remove(this.o);
    this.o = null;
    this.minha.abrirBoca(0);
    this.amiga.abrirBoca(0);
    if (avisa) this.con.manda({ t: 'bola', q: PAROU, n: 0 });
    this.mudou();
  }
  /** Já dá para pegar? (a criança pequena toca cedo: vale também) */
  get podePegar(): boolean { return this.fase === 'vindo' && !this.segura && this.t > this.dur * 0.3; }
  /** O dedo tocou: joga ou pega. */
  toca(): void {
    const { m } = this;
    if (this.fase === 'minha' && this.t > 0.3) {
      this.voa('indo');
      this.con.manda({ t: 'bola', q: JOGA, n: this.n });
      this.minha.pular();
      m.som.fx('sopro', 0.5, 1.4);
    } else if (this.podePegar) { this.segura = true; m.som.toque(); this.mudou(); }
  }
  private voa(f: 'indo' | 'vindo'): void {
    this.muda(f);
    // fica um tiquinho mais rápida conforme a conta sobe
    this.dur = Math.max(1, 1.45 - this.n * 0.018);
    // aqui a laranja demora um pouco mais no ar, para a resposta do outro celular chegar junto com ela
    if (f === 'indo') this.dur += Math.min(0.7, this.con.rtt / 1000);
    this.mao(f === 'indo' ? this.minha : this.amiga, this.de);
  }
  recebe(q: number, n: number): void {
    if (q === PAROU) { this.para_(false); return; }
    if (q === VAMOS) {
      // as duas apertaram juntas: vale a de quem chamou
      if (this.viva && this.con.lado === 0 && performance.now() - this.comecei < 2500) return;
      this.n = n;
      this.liga('dela');
      return;
    }
    if (!this.viva) return;
    if (q === JOGA) { this.n = n; this.amiga.pular(); this.m.som.fx('sopro', 0.4, 1.4); this.voa('vindo'); return; }
    this.n = n;
    if (this.fase === 'indo') this.resposta = q; else this.muda('dela');
  }
  private pegou(quem: Capivara, f: Fase): void {
    this.muda(f);
    quem.freia(1.1);
    this.m.som.fx('mole1', 0.6, 1.25);
    this.m.som.sino([523, 587, 659, 784, 880][this.n % 5]);
    for (let i = 0; i < 4; i++) this.m.solta('brilho', this.mao(quem, this.m.v3()), 0.035 + Math.random() * 0.03, this.m.v3((Math.random() - 0.5) * 1.6, 0.8 + Math.random(), 0.4), 0.8, 1.4);
    this.festa(this.n);
  }
  private cai(f: Fase): void { this.depois = f; this.de.copy(this.o!.position); this.muda('chao'); this.m.som.fx('mole2', 0.5, 0.8); }

  passo(dt: number): void {
    const { o } = this;
    if (!this.viva || !o) return;
    this.t += dt;
    if (this.so) {
      if (this.fase === 'indo' && this.t >= this.dur && this.resposta < 0) { this.n++; this.resposta = PEGOU; }
      else if (this.fase === 'dela' && this.t > 1.1) { this.amiga.pular(); this.m.som.fx('sopro', 0.4, 1.4); this.voa('vindo'); }
    }
    const [minha, amiga] = [this.mao(this.minha, this.para.clone()), this.mao(this.amiga, this.para)];
    // quem espera abre os braços; quem segura fica com eles um pouco para a frente
    const pose = (pega: Fase, tem: Fase) => (this.fase === pega ? 0.7 : this.fase === tem || (this.fase === 'chao' && this.depois === tem) ? 0.35 : 0);
    this.minha.abrirBoca(pose('vindo', 'minha'));
    this.amiga.abrirBoca(pose('indo', 'dela'));
    if (this.fase === 'minha' || this.fase === 'dela') {
      const c = this.fase === 'minha' ? minha : amiga;
      o.position.lerp(c, 1 - Math.exp(-dt * 22));
      o.position.y += Math.sin(this.t * 3.2) * 0.004;
      o.rotation.y += dt * 0.6;
    } else if (this.fase === 'chao') {
      // quica baixinho na grama e volta para a mão de quem ia pegar
      const alvo = this.depois === 'minha' ? minha : amiga;
      const u = Math.min(1, this.t / 1.5);
      const chao = 0.2;
      const quica = u < 0.7 ? Math.abs(Math.cos(Math.min(1, u / 0.7) * Math.PI * 2.5)) * (1 - u / 0.7) * (this.de.y - chao) : 0;
      o.position.set(this.de.x + (alvo.x - this.de.x) * 0.2 * u, chao + quica, this.de.z + 0.3 * u);
      if (u > 0.7) o.position.lerp(alvo, (u - 0.7) / 0.3);
      o.rotation.z += dt * 5 * (1 - u);
      if (u >= 1) this.muda(this.depois);
    } else {
      const vindo = this.fase === 'vindo';
      const alvo = vindo ? minha : amiga;
      const u = Math.min(1, this.t / this.dur);
      const passou = Math.max(0, this.t - this.dur);
      o.position.lerpVectors(this.de, alvo, u);
      o.position.y += 4 * u * (1 - u) * 1.15 - (vindo ? Math.min(0.5, passou * passou * 2.4) : 0);
      o.rotation.x += dt * 4; o.rotation.z += dt * 3;
      if (vindo) {
        if (this.segura && u >= 0.94) { this.n++; this.con.manda({ t: 'bola', q: PEGOU, n: this.n }); this.pegou(this.minha, 'minha'); }
        else if (!this.segura && passou > FOLGA) { this.n = 0; this.con.manda({ t: 'bola', q: CAIU, n: 0 }); this.cai('minha'); }
        else if (this.podePegar && this.t - dt <= this.dur * 0.3) this.mudou();
      } else if (u >= 1 && this.resposta >= 0) { if (this.resposta === PEGOU) this.pegou(this.amiga, 'dela'); else this.cai('dela'); }
      // a resposta se perdeu no caminho: a laranja volta para quem jogou
      else if (this.t > this.dur + 5) this.muda('minha');
    }
  }
}
