/**
 * Deitou sem orar: ela senta na cama, lembra, e um anjinho desce para chamar. A criança toca em "Vamos orar", ela se ajoelha no pé da
 * cama, o anjo ora junto, se despede e ela dorme. Se ninguém tocar, ele acena, vai embora e ela volta a dormir: não é castigo.
 */
import * as THREE from 'three';
import { Anjinho, ANJOS, buscaAnjos } from './anjos';
import type { Capivara } from './capivara';
import type { Estado } from './dados';
import type { Mexe } from './mexe';
import type { Rotina } from './rotina';
import type { Som } from './som';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Quanto ela dorme antes de lembrar, e quanto o anjo espera a criança (segundos). */
const LEMBRA = 3.4, ESPERA = 45;
export interface Noite {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Object3D; mexe(): Mexe; rotina(): Rotina;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; cam: THREE.PerspectiveCamera; largo(): number;
  /** Fala e devolve quantos segundos dura. */ fala(id: string): Promise<number>; falaAnjo(id: string): Promise<number>;
  /** Já orou neste dia dela (de noite, só conta a oração da noite). */ orou(): boolean;
  /** Ela está na cama, no quarto, sem nada na frente. */ deitada(): boolean;
  /** Abre os olhos sem virar o dia, e volta a dormir. */ desperta(): void; adormece(): void;
  ora(): Promise<void>; bandeja(): void; brilha(p: THREE.Vector3, n: number): void; salva(): void; figura: string;
}
export class Vigilia {
  /** Do instante em que ela senta até voltar a dormir. */
  private vale = false;
  get ativa(): boolean { return this.vale; }
  set ativa(v: boolean) { this.vale = v; document.body.classList.toggle('com-anjo', v); }
  /** O anjo está esperando a criança tocar. */
  chamando = false;
  anjo: Anjinho | null = null;
  private falta = 0;
  private espera = 0;
  private pinga = 0;
  constructor(private readonly m: Noite) {}

  /** Acabou de fechar os olhos: se não orou, daqui a pouco ela lembra. */
  deitou(): void { if (!this.ativa && !this.m.orou()) this.falta = LEMBRA; }
  private async lembra(): Promise<void> {
    const { m } = this, mexe = m.mexe();
    this.ativa = true;
    m.desperta();
    m.bandeja();
    // cabem os dois: ela sentada na cama, embaixo, e o anjo no alto, ao lado
    this.mostra(V(0.88, 1.62, 0), 1.5);
    await m.rotina().senta();
    m.som.faz('dica');
    const d = await m.fala('anjo_lembrei');
    // sem internet o anjo pode não chegar: ela chama para orar assim mesmo
    const chegou = Promise.race([buscaAnjos().then(() => true, () => false), new Promise<boolean>((f) => setTimeout(f, 9000, false))]);
    const [veio] = await Promise.all([chegou, mexe.faz(Math.max(1.2, d))]);
    if (!this.ativa) return;
    if (veio) {
      const a = ANJOS[m.e.anjo % ANJOS.length];
      m.e.anjo++;
      m.salva();
      this.anjo = new Anjinho(a);
      this.anjo.raiz.position.set(-0.5, 4.3, -0.5);
      this.anjo.raiz.rotation.y = 0.9;
      m.cena.add(this.anjo.raiz);
      [523, 659, 784, 1047, 1318].forEach((f, i) => setTimeout(() => { if (this.ativa) m.som.sino(f); }, i * 190));
      await this.anjo.vai(V(0.08, 1.25, 0.2), 0.5, 2.4);
      const t = await m.falaAnjo(`${a.fala}c`);
      this.anjo?.b.falar(t);
      this.anjo?.b.acenar();
    }
    this.chamando = true;
    this.espera = ESPERA;
    m.bandeja();
  }
  /** Câmera em que os dois aparecem inteiros, em tela estreita ou larga. */
  private mostra(meio: THREE.Vector3, seg: number): void {
    const { m } = this, t = Math.tan(THREE.MathUtils.degToRad(m.cam.fov / 2));
    m.olha(V(meio.x - 0.15, meio.y + 0.65, Math.max(1.5 / (t * m.largo()), 2.1 / t)), meio, seg);
  }
  /** A criança tocou: ela desce da cama, se ajoelha, e o anjo ora do outro lado. */
  async vamos(): Promise<void> {
    if (!this.chamando) return;
    const { m } = this;
    this.chamando = false;
    m.som.faz('confirma');
    m.bandeja();
    const a = this.anjo;
    void a?.vai(V(1.62, 1.12, -0.55), -0.75, 2.6).then(() => { a.b.reza = true; });
    m.mexe().ocupado = false;
    await m.rotina().levanta();
    if (this.ativa) await m.ora();
  }
  /** Ela já se ajoelhou: a câmera abre um pouco, para o anjo aparecer do outro lado da cama. */
  juntos(): void {
    const s = this.m.capi.tamanho;
    if (this.ativa && this.anjo) this.m.olha(V(1.75 + 0.5 * s, 1.75 + 0.75 * s, 4.9 + 3.3 * s), V(0.74, 0.72 + 0.62 * s, 0), 1);
  }
  /** Amém: ele se despede e sobe. */
  async abencoa(): Promise<void> {
    const { m, anjo: a } = this;
    if (!a) return;
    a.b.reza = false;
    const p = m.capi.raiz.position;
    this.mostra(V(p.x + 0.62, 1.5, 0), 1.2);
    void a.vai(V(p.x + 1.4, 1.05, p.z - 0.1), -0.5, 1.3);
    await m.mexe().faz(1.1);
    const d = await m.falaAnjo(`${a.a.fala}t`);
    a.b.falar(d);
    a.b.acenar(d);
    m.brilha(m.capi.raiz.position.clone().add(V(0, 1.5, 0.5)), 16);
    await m.mexe().faz(d + 0.2);
    this.sobe();
    await m.mexe().faz(0.9);
  }
  private sobe(): void {
    const a = this.anjo;
    if (!a) return;
    this.m.som.sino(1568);
    void a.vai(a.raiz.position.clone().add(V(-0.3, 4.6, 0)), a.raiz.rotation.y + 0.9, 2.2).then(() => { a.dispose(); if (this.anjo === a) this.anjo = null; });
  }
  /** Ninguém tocou: tudo bem, amanhã ele volta. */
  private async desiste(): Promise<void> {
    const { m } = this;
    this.chamando = false;
    m.bandeja();
    this.anjo?.b.acenar();
    await m.mexe().faz(1.4);
    this.sobe();
    await m.rotina().recosta(() => { this.ativa = false; m.adormece(); });
  }
  /** Já orou e o versículo saiu da tela. */
  acabou(): void { this.ativa = this.chamando = false; }
  /** Foi para outro lugar no meio. */
  larga(): void {
    this.falta = 0;
    this.ativa = this.chamando = false;
    this.anjo?.dispose();
    this.anjo = null;
  }
  /** Enquanto ele chama, a fila de baixo tem um botão só. */
  botoes(): boolean {
    if (!this.ativa) return false;
    const b = document.querySelector<HTMLElement>('#bandeja')!;
    b.innerHTML = this.chamando ? `<button class="acao verde" id="b-vamos-orar"><img src="${this.m.figura}" alt=""><span>Vamos orar</span></button>` : '';
    const v = b.querySelector<HTMLElement>('#b-vamos-orar');
    if (v) v.onclick = () => void this.vamos();
    return true;
  }
  passo(dt: number): void {
    if (this.falta > 0 && !this.ativa) {
      if (!this.m.deitada()) this.falta = 0;
      else if ((this.falta -= dt) <= 0) void this.lembra();
    }
    const a = this.anjo;
    if (a) {
      a.passo(dt);
      // uma poeirinha dourada cai dele
      if ((this.pinga -= dt) <= 0) { this.pinga = 0.35; this.m.brilha(a.raiz.position.clone().add(V((Math.random() - 0.5) * 0.9, 0.2 + Math.random() * 0.9, 0.2)), 1); }
    }
    if (this.chamando && (this.espera -= dt) <= 0) void this.desiste();
  }
}
