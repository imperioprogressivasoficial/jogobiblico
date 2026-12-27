/** Castelo de areia: escolhe o modelo, enche o baldinho com a pá, vira, levanta cada parte e depois enfeita. */
import * as THREE from 'three';
import { nasce, some } from '../surge';
import { TINTA as T } from '../parque/pecas';
import { Jogo, type Mesa, type Regras, type Vista } from './jogo';
import { MODELOS } from './castelos';
import { AREIA, BALDE, balde, bandeirinha, concha, faz, pazinha } from './pecas';

const CHEIO = 3, ENFEITES = 6, PARTES = 4;
const ORDEM: Record<string, number[]> = { bandeira: [0, 1, 2, 3, 4, 5], concha: [3, 4, 5, 1, 2, 0], estrela: [4, 5, 3, 0, 1, 2] };
/** Onde o balde espera e de onde a pá tira areia. */
const ESPERA = new THREE.Vector3(1.0, 0, 0.72), MONTE = new THREE.Vector3(0.62, 0, 1.2);
const sobe = (k: number) => k * k * (3 - 2 * k);
/** Aparece com um pulinho de gelatina. */
const gelatina = (k: number) => 1 + Math.sin(k * 11) * 0.16 * (1 - k) ** 2;

export class Castelo extends Jogo {
  readonly id = 'castelo' as const;
  toque = 'Areia!';
  readonly total = PARTES + ENFEITES;
  private balde = new THREE.Group();
  private areia = faz((o) => o.cor(AREIA, 1, 'pedra').bola(1, 0, 0, 0, 1, 0.34, 1, 0, 0, 0, 22));
  private pa = faz((o) => pazinha(o, 0, 0, 0, 0, 0, 0, 1.12, T.turquesa));
  private punhado = faz((o) => o.cor(AREIA, 1, 'pedra').bola(0.085, 0, 0.0, 0.03, 1, 0.8, 0.8));
  private torres: THREE.Group[] = [];
  private muro = new THREE.Group();
  /** O castelo de hoje; os já montados ficam guardados para a próxima. */
  private modelo = MODELOS[0];
  private montados = new Map<string, { torres: THREE.Group[]; muro: THREE.Group }>();
  private fase: 'modelo' | 'areia' | 'enfeite' = 'areia';
  private enfeites: { o: THREE.Group; lugar: number }[] = [];
  private pas = 0;
  private feitas = 0;
  private mexendo = false;
  /** Tocou enquanto a pá ou o balde andava: vale assim que parar. */
  private guardado = false;
  private espera = 0;

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    this.balde.add(faz((o) => balde(o, 0, 0, 0, 1, T.coral)), this.areia);
    this.pa.add(this.punhado);
    this.punhado.position.set(0, -0.04, 0.02);
    // o pé do castelo e o montinho de onde sai a areia
    const chao = faz((o) => { o.cor(AREIA, 1, 'pedra').bola(1, 0, -0.03, 0.16, 1.02, 0.16, 0.66, 0, 0, 0, 30); o.bola(0.3, MONTE.x, -0.02, MONTE.z, 1.1, 0.42, 0.9, 0, 0, 0, 22); });
    this.grupo.add(chao, this.balde, this.pa);
  }
  festeja(): string { return this.modelo.id === 'classico' || this.modelo.id === 'torres' ? 'praia_castelo_fim' : 'praia_lindo'; }
  get enfeitando(): boolean { return this.fase === 'enfeite'; }
  /** Monta as partes do modelo escolhido, ainda escondidas. */
  private monta(id: string): void {
    const m = this.modelo = MODELOS.find((x) => x.id === id) ?? MODELOS[0];
    let q = this.montados.get(m.id);
    if (!q) {
      q = { torres: m.baldes.map(([x, y, z], i) => { const g = faz((o) => m.parte(o, i)); g.position.set(x, y, z); return g; }), muro: faz((o) => m.muro(o)) };
      this.montados.set(m.id, q);
      this.grupo.add(q.muro, ...q.torres);
    }
    for (const x of this.montados.values()) for (const g of [x.muro, ...x.torres]) g.visible = false;
    this.torres = q.torres; this.muro = q.muro;
  }

  comeca(): void {
    const { capi } = this.m, s = capi.tamanho;
    this.vez++;
    [this.pas, this.feitas, this.mexendo, this.guardado, this.espera] = [0, 0, false, false, 0];
    this.fase = 'modelo';
    this.escolhas = MODELOS.map((x) => ({ id: x.id, nome: x.nome, foto: this.m.fotos[`q_c_${x.id}`] }));
    this.toque = 'Areia!';
    for (const x of this.enfeites) this.grupo.remove(x.o);
    this.enfeites = [];
    this.monta(this.modelo.id);
    capi.raiz.position.set(0, 0, 0.1);
    capi.raiz.rotation.set(0, 0, 0);
    this.grupo.position.set(-0.08 * s, 0, 0.1 + 1.42 * s);
    this.grupo.scale.setScalar(s);
    this.descansa();
  }
  abre(): void { void this.m.fala('praia_modelo'); }
  /** Balde e pá no lugar de esperar. */
  private descansa(): void {
    this.balde.position.copy(ESPERA); this.balde.rotation.set(0, 0.5, 0); this.balde.scale.setScalar(1);
    this.pa.visible = this.balde.visible = this.pas < 99;
    this.pa.position.set(MONTE.x - 0.02, 0.13, MONTE.z); this.pa.rotation.set(-0.5, 0.3, -0.35);
    this.punhado.visible = false;
    this.nivel();
  }
  private nivel(q = this.pas / CHEIO): void {
    this.areia.visible = q > 0.02;
    const y = 0.03 + q * (BALDE.alto - 0.07);
    this.areia.position.y = y;
    this.areia.scale.setScalar(BALDE.r1 + (BALDE.r2 - BALDE.r1) * (y / BALDE.alto) - 0.014);
  }

  toca(): void {
    if (this.mexendo) { this.guardado = true; return; }
    this.espera = 0;
    if (this.fase === 'modelo') return;
    if (this.enfeitando) { this.escolhe(['bandeira', 'concha', 'estrela'][this.enfeites.length % 3]); return; }
    if (this.feitas >= PARTES) return;
    this.mexendo = true;
    void (this.pas < CHEIO ? this.cava() : this.vira()).then(() => {
      if (this.guardado && !this.mexendo && !this.enfeitando) { this.guardado = false; this.toca(); }
    });
  }
  /** Uma pazada: enfia no monte, levanta e despeja no balde. */
  private async cava(): Promise<void> {
    const { som } = this.m, { pa } = this;
    const de = pa.position.clone(), r = pa.rotation.clone();
    const boca = this.balde.position.clone().add(new THREE.Vector3(-0.17, 0.66, 0.06));
    if (!(await this.anima(0.13, (k) => { pa.position.set(de.x, de.y - 0.1 * sobe(k), de.z); pa.rotation.x = r.x - 0.35 * sobe(k); }))) return;
    som.faz('areia');
    this.poeira(this.mundo(MONTE, 0.12), 5, 0.8);
    this.punhado.visible = true; nasce(this.punhado, 0.12);
    const a = pa.position.clone(), rx = pa.rotation.x;
    if (!(await this.anima(0.2, (k) => { const q = sobe(k); pa.position.lerpVectors(a, boca, q); pa.position.y += Math.sin(k * Math.PI) * 0.16; pa.rotation.set(rx + (-1.15 - rx) * q, 0.3, -0.35 * (1 - q) - 0.75 * q); }))) return;
    if (!(await this.anima(0.12, (k) => { pa.rotation.z = -0.75 - 1.15 * sobe(k); }))) return;
    some(this.punhado, 0.12, () => { this.punhado.visible = false; });
    som.fx('mato1', 0.35, 1.5);
    this.poeira(this.mundo(this.balde.position, 0.42), 5, 0.5);
    const n = this.pas++;
    void this.anima(0.2, (k) => this.nivel((n + sobe(k)) / CHEIO));
    const b = pa.position.clone(), rz = pa.rotation.z;
    if (!(await this.anima(0.17, (k) => { const q = sobe(k); pa.position.lerpVectors(b, de, q); pa.rotation.set(-1.15 + (r.x + 1.15) * q, r.y, rz + (r.z - rz) * q); }))) return;
    this.mexendo = false;
    if (this.pas === CHEIO) { som.sino(784); this.toque = 'Vira!'; this.r.botoes(); if (!this.feitas) void this.m.fala('praia_vira'); }
  }
  /** O balde voa, vira de boca para baixo e levanta: aparece a torre. */
  private async vira(): Promise<void> {
    const { som, capi } = this.m, { balde: b } = this;
    const i = this.feitas, [x, y, z, s] = this.modelo.baldes[i], t = this.torres[i];
    const de = b.position.clone(), alto = y + BALDE.alto * s;
    som.fx('vupt', 0.4, 1.1);
    if (!(await this.anima(0.55, (k) => {
      const q = sobe(k);
      b.position.set(de.x + (x - de.x) * q, (alto + 0.02) * q + Math.sin(q * Math.PI) * 0.62, de.z + (z - de.z) * q);
      b.rotation.set(Math.PI * sobe(Math.min(1, Math.max(0, (k - 0.2) / 0.68))), 0.5 * (1 - q), 0);
      b.scale.setScalar(1 + (s - 1) * q);
    }))) return;
    som.faz('pouso');
    this.poeira(this.mundo(new THREE.Vector3(x, y, z), 0), 8);
    if (!(await this.anima(0.2, (k) => { b.scale.set(s * (1 + 0.05 * Math.sin(k * Math.PI)), s * (1 - 0.1 * Math.sin(k * Math.PI)), s * (1 + 0.05 * Math.sin(k * Math.PI))); }))) return;
    t.visible = true;
    this.nivel(0);
    som.fx('pop2', 0.7, 0.8 + i * 0.09);
    if (!(await this.anima(0.42, (k) => { b.position.y = alto + 0.02 + sobe(Math.min(1, k * 1.25)) * 0.72; const g = gelatina(k); t.scale.set(2 - g, g, 2 - g); }))) return;
    t.scale.setScalar(1);
    this.feitas++;
    this.pas = 0;
    this.r.conta();
    capi.agir('palmas');
    som.faz('certo');
    if (this.feitas === 1) void this.m.fala('praia_torre');
    if (this.feitas === 2) { this.muro.visible = true; this.muro.scale.y = 0.001; void this.anima(0.5, (k) => { this.muro.scale.y = sobe(Math.min(1, k * 1.6)) * gelatina(k); }); this.poeira(this.mundo(new THREE.Vector3(0, 0.1, 0.4), 0), 6); }
    const a = b.position.clone();
    const acabou = this.feitas === PARTES;
    if (!(await this.anima(0.42, (k) => { const q = sobe(k); b.position.lerpVectors(a, ESPERA, q); b.position.y += Math.sin(k * Math.PI) * 0.25; b.rotation.set(Math.PI * (1 - q), 0.5 * q, 0); b.scale.setScalar(s + (1 - s) * q); }))) return;
    this.descansa();
    this.mexendo = false;
    if (acabou) {
      some(this.pa, 0.25, () => { this.pa.visible = false; });
      const f = this.m.fotos;
      this.fase = 'enfeite';
      this.escolhas = [{ id: 'concha', nome: 'Concha', foto: f.q_p_concha }, { id: 'bandeira', nome: 'Bandeira', foto: f.q_p_bandeira }, { id: 'estrela', nome: 'Estrela', foto: f.q_p_estrelamar }];
      void this.m.fala('praia_enfeita');
    } else this.toque = 'Areia!';
    this.r.botoes();
  }
  /** O modelo do castelo, ou um enfeite que pula do dedo para ele. */
  escolhe(id: string): void {
    if (this.fase === 'modelo') {
      this.fase = 'areia'; this.escolhas = []; this.espera = 0;
      this.m.som.toque();
      this.monta(id);
      this.r.botoes();
      void this.m.fala(`praia_c_${this.modelo.id}`);
      return;
    }
    if (!this.enfeitando || this.enfeites.length >= ENFEITES) return;
    this.espera = 0;
    const n = this.enfeites.length;
    const lugar = ORDEM[id].find((k) => !this.enfeites.some((x) => x.lugar === k))!;
    const [x, y, z, s] = this.modelo.lugares[lugar];
    const o = faz((q) => { if (id === 'bandeira') bandeirinha(q, [T.coral, T.turquesa, T.mostarda][n % 3]); else q.em(0, 0.02, 0, () => concha(q, id === 'concha' ? 'vieira' : 'estrela', id === 'concha' ? [0xe59a83, 0xc88fa3, 0xe8b7a0][n % 3] : undefined), 0, 1, 0.75); });
    this.enfeites.push({ o, lugar });
    this.grupo.add(o);
    this.m.som.toque();
    const ultimo = this.enfeites.length === ENFEITES;
    void this.anima(0.34, (k) => { o.position.set(x * k, y + (1 - k) * 0.35 + Math.sin(k * Math.PI) * 0.35, z + (1 - k) * 0.9); o.scale.setScalar(s * (0.4 + 0.6 * k)); o.rotation.y = (1 - k) * 4; }).then(async (ok) => {
      if (!ok) return;
      o.position.set(x, y, z); o.rotation.y = 0; o.scale.setScalar(s);
      this.m.som.fx('pop3', 0.7, 0.9 + n * 0.08);
      this.m.solta('brilho', this.mundo(new THREE.Vector3(x, y + 0.2, z), 0), 0.07, new THREE.Vector3(0, 0.7, 0.2), 0.8);
      this.r.conta();
      if (ultimo && await this.anima(0.5)) { this.escolhas = []; some(this.balde, 0.25, () => { this.balde.visible = false; }); this.r.acaba(); }
    });
  }
  private mundo(p: THREE.Vector3, y: number): THREE.Vector3 { return this.grupo.localToWorld(p.clone().setY(p.y + y)); }

  vista(): Vista { const s = this.m.capi.tamanho; return { alvo: new THREE.Vector3(0.06 * s, 1.02 * s, 0.1 + 1.02 * s), vira: 0, inclina: 0.28, largo: 2.85 * s, alto: 2.46 * s }; }
  /** Parada há um tempinho? O botão chama. */
  hora(): number { return this.fase === 'modelo' || this.mexendo || this.espera < 2.2 ? 0 : 0.5 - 0.5 * Math.cos((this.espera - 2.2) * 4); }
  passo(dt: number, t: number): void {
    this.espera += dt;
    if (this.balde.visible && !this.mexendo) this.balde.rotation.z = Math.sin(t * 9) * 0.035 * Math.max(0, Math.sin(t * 1.1) - 0.72) * 3.5;
  }
}
