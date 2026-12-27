/** Salvar o Jonas: jogar a boia na hora em que ele passa na mira e puxar a corda. São três ondas, e ninguém se perde: a boia sempre volta. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { faz as fazFe, lenco } from '../fe/pecas';
import { Mola, Passageiro } from '../parque/pose';
import { Jogo, type Mesa, type Regras, type Vista } from './jogo';
import { mar } from './lugar';
import { areiaEm } from './mar';
import { boia, faz } from './pecas';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Cada rodada: onde ele está, até onde a corda traz, quanto ele balança por segundo, a folga da mira e quantos puxões. */
const VEZES = [{ de: -8.4, ate: -6.3, vel: 1.0, folga: 0.62, puxa: 5 }, { de: -7.0, ate: -4.9, vel: 1.45, folga: 0.54, puxa: 6 }, { de: -5.6, ate: -3.0, vel: 1.9, folga: 0.46, puxa: 8 }];
/** Ela fica de lado para o mar: dá para ver o rosto e o arremesso. */
const ELA = { x: -1.12, z: -1.35, giro: 1.35 };

export class Salva extends Jogo {
  readonly id = 'salva' as const;
  toque = 'Joga!';
  foto = 'q_ondas';
  readonly total = VEZES.length;
  private boia = faz((o) => boia(o));
  private corda = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), new THREE.MeshStandardMaterial({ color: 0xe9d3a4, roughness: 0.9 }));
  private mira = new THREE.Group();
  private seta = new THREE.Group();
  private aro = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthTest: false });
  private estado: 'mira' | 'voa' | 'puxa' | 'onda' | 'sai' | 'fim' = 'mira';
  private n = 0;
  private puxadas = 0;
  private errou = 0;
  private tempo = 0;
  private j = v3();
  private alvoZ = 0;
  private quem: Passageiro | null = null;
  private jonas: { c: Capivara; q: Passageiro; pano: THREE.Object3D; antes: { p: THREE.Vector3; r: number; s: number; v: boolean; pai: THREE.Object3D | null } } | null = null;
  private forca = new Mola(0, 8, 0.6);

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    const anel = (raio: number, larg: number) => { const a = new THREE.Mesh(new THREE.RingGeometry(raio - larg, raio, 48), this.aro); a.rotation.x = -Math.PI / 2; a.renderOrder = 30; return a; };
    this.mira.add(anel(0.86, 0.17));
    // a setinha que pula em cima da mira: é onde ele tem que chegar
    this.seta.add(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 24), this.aro), new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.26, 16), this.aro));
    this.seta.children[0].rotation.x = Math.PI; this.seta.children[1].position.y = 0.26; for (const x of this.seta.children) x.renderOrder = 31;
    this.corda.castShadow = false;
    this.grupo.add(this.boia, this.corda, this.mira, this.seta);
  }
  /** O tesouro que ele dá: maior no primeiro resgate. */
  tesouro(): number { return this.m.conhece('jonas') ? 10 : 25; }

  comeca(): void {
    const { capi, cena, turma, amigos } = this.m, s = capi.tamanho;
    this.vez++;
    this.volta();
    Object.assign(this, { estado: 'mira', n: 0, puxadas: 0, errou: 0, tempo: 0, toque: 'Joga!' });
    capi.raiz.position.set(ELA.x, areiaEm(ELA.x, ELA.z), ELA.z); capi.raiz.rotation.set(0, ELA.giro, 0);
    this.quem = new Passageiro(capi);
    this.boia.scale.setScalar(0.62);
    const c = turma.get('leao');
    if (c) {
      const antes = { p: c.raiz.position.clone(), r: c.raiz.rotation.y, s: c.raiz.scale.x, v: amigos.includes(c), pai: c.raiz.parent };
      const pano = fazFe(lenco(0xe9d9b6, 0x4a7fb5));
      c.topo.add(pano);
      if (!c.raiz.parent) cena.add(c.raiz);
      c.raiz.visible = true; c.raiz.scale.setScalar(0.62 + 0.3 * s); c.humor = 'normal'; c.careta = 'aflito'; c.molhado = 1;
      this.jonas = { c, q: new Passageiro(c), pano, antes };
    }
    this.poe(0);
    mar.vaivem = { base: -2.5, sobe: 0.7, volta: 5.4 };
  }
  private poe(i: number): void { this.j.set(0, 0, VEZES[i].de); this.alvoZ = VEZES[i].de; this.tempo = i * 2; }
  /** O Judá volta a ser o Judá. */
  private volta(): void {
    const j = this.jonas;
    if (!j) return;
    this.jonas = null;
    j.pano.removeFromParent(); j.pano.traverse((x) => (x as THREE.Mesh).geometry?.dispose());
    const { c, antes: a } = j;
    c.careta = ''; c.molhado = 0; c.rindo = 0; c.humor = 'feliz';
    c.raiz.position.copy(a.p); c.raiz.rotation.set(0, a.r, 0); c.raiz.scale.setScalar(a.s); c.raiz.visible = a.v;
    if (!a.pai) c.raiz.removeFromParent();
  }
  larga(): void { super.larga(); this.volta(); this.m.capi.rindo = 0; }

  toca(): void {
    if (this.estado === 'mira') void this.joga();
    else if (this.estado === 'puxa') this.puxaCorda();
  }
  private async joga(): Promise<void> {
    const { som, capi } = this.m, r = VEZES[this.n], acertou = Math.abs(this.j.x) < r.folga, z = this.j.z;
    this.estado = 'voa';
    som.fx('vupt', 0.6, 0.9); capi.pular(); this.forca.v += 9;
    const de = this.naMao(), cai = v3(acertou ? 0 : 0, 0, z);
    const x0 = this.j.x;
    if (!(await this.anima(0.75, (k) => {
      cai.y = mar.nivel(cai.x, cai.z) + 0.04;
      this.boia.position.lerpVectors(de, cai, k).y += Math.sin(k * Math.PI) * 1.7;
      this.boia.rotation.set(Math.sin(k * Math.PI) * 0.7, k * 7, 0);
      if (acertou) this.j.x = THREE.MathUtils.lerp(x0, 0, THREE.MathUtils.smoothstep(k, 0.3, 1));
    }))) return;
    som.fx('agua2', 0.5, 1.1); this.espirra(cai, 13, 1);
    if (acertou) {
      som.pegou();
      this.m.solta('coracao', this.j.clone().setY(1.5), 0.1, v3(0, 0.9, 0), 1.2);
      this.estado = 'puxa'; this.puxadas = 0; this.toque = 'Puxa!';
      this.r.botoes();
      if (this.n === 0) void this.m.fala('salva_puxa');
      return;
    }
    // passou longe: a boia volta para a mão e ela tenta de novo
    som.nao();
    if (++this.errou === 1) void this.m.fala('salva_quase');
    const fica = this.boia.position.clone();
    if (!(await this.anima(0.55, (k) => { this.boia.position.lerpVectors(fica, this.naMao(), k).y += Math.sin(k * Math.PI) * 0.5; }))) return;
    this.estado = 'mira';
  }
  private puxaCorda(): void {
    const { som } = this.m, r = VEZES[this.n];
    this.puxadas++;
    som.fx(this.puxadas % 2 ? 'range1' : 'range2', 0.4, 1 + this.puxadas * 0.03);
    this.forca.v += 7;
    this.alvoZ = THREE.MathUtils.lerp(r.de, r.ate, Math.min(1, this.puxadas / r.puxa));
    this.espirra(this.j.clone().setY(mar.nivel(this.j.x, this.j.z)), 5, 0.7);
    if (this.puxadas >= r.puxa) void (this.n + 1 < VEZES.length ? this.ondaLeva() : this.chegou());
  }
  /** Uma onda empurra ele de volta, um pouco mais perto do que antes. */
  private async ondaLeva(): Promise<void> {
    this.estado = 'onda';
    if (!(await this.anima(0.5))) return;
    const { som } = this.m;
    this.r.conta();
    som.faz('onda'); this.m.brilhos(5);
    const de = this.j.z, ate = VEZES[this.n + 1].de, b = this.boia.position.clone();
    this.espirra(this.j.clone().setY(0.3), 22, 1.5);
    void this.m.fala(this.n === 0 ? 'salva_onda' : 'salva_forca');
    if (!(await this.anima(1.1, (k) => { this.j.z = this.alvoZ = THREE.MathUtils.lerp(de, ate, k); this.j.y = Math.sin(k * Math.PI) * 0.45; this.boia.position.lerpVectors(b, this.naMao(), k).y += Math.sin(k * Math.PI) * 0.7; }))) return;
    this.n++; this.j.y = 0; this.tempo = 0.2; this.estado = 'mira'; this.toque = 'Joga!';
    this.r.botoes();
    this.m.enquadra(0.8);
  }
  private async chegou(): Promise<void> {
    this.estado = 'sai';
    const { som, capi } = this.m, j = this.jonas;
    this.r.conta(); som.festa();
    if (j) { j.c.careta = ''; j.c.humor = 'feliz'; }
    this.m.enquadra(1.4);
    const de = this.j.clone(), giro = capi.raiz.rotation.y, bo = this.boia.position.clone(), chao = v3(-0.28, areiaEm(-0.28, 0.42) + 0.09, 0.42);
    if (!(await this.anima(1.7, (k, t) => { this.j.lerpVectors(de, v3(0.62, 0, -0.75), k); this.andando = Math.sin(Math.min(1, t / 1.7) * Math.PI) > 0.1 ? 1 : 0; capi.raiz.rotation.y = giro + (0.32 - giro) * THREE.MathUtils.smoothstep(k, 0.2, 1); this.boia.position.lerpVectors(bo, chao, THREE.MathUtils.smoothstep(k, 0, 0.6)).y += Math.sin(Math.min(1, k / 0.6) * Math.PI) * 0.5; this.boia.rotation.set(0, k * 2, 0); }))) return;
    this.andando = 0; this.estado = 'fim';
    som.faz('pouso'); capi.agir('comemora'); j?.c.agir('comemora'); this.m.coracoes(5);
    if (!(await this.anima(0.7))) return;
    // espera ele agradecer, mas a festa não depende da voz: se o som demorar, segue
    let disse = false;
    void Promise.resolve(this.m.fala('salva_obrigado', 'leao')).then(() => { disse = true; });
    for (let i = 0; i < 12 && !disse; i++) if (!(await this.anima(0.4))) return;
    if (!(await this.anima(0.4))) return;
    this.r.acaba();
    this.m.achou('jonas', v3(0.2, 1.9, -0.4));
  }
  private andando = 0;
  private naMao(): THREE.Vector3 { const s = this.m.capi.tamanho; return v3(ELA.x + 0.6 * s, 0.6 * s + 0.12, ELA.z + 0.12 * s); }
  private get perto(): number { return (VEZES[this.n].de + 8.4) / 2.8; }
  vista(): Vista {
    if (this.estado === 'sai' || this.estado === 'fim') { const s = this.m.capi.tamanho; return { alvo: v3(-0.22, 0.95 * s + 0.1, -1), vira: 0, inclina: 0.16, largo: 3.5, alto: 2.3 * s + 0.5 }; }
    const k = this.perto;
    return { alvo: v3(-0.05, 0.75, -4.0 + k * 0.7), vira: 0.06, inclina: 0.36 - k * 0.05, largo: 4.3 - k * 0.4, alto: 4.2 - k * 0.6 };
  }
  hora(): number { return this.estado === 'puxa' ? 1 : this.estado !== 'mira' ? 0 : Math.max(0, 1 - Math.abs(this.j.x) / VEZES[this.n].folga) ** 0.4; }

  passo(dt: number, t: number): void {
    const { quem: q, j, estado } = this, { capi, cam } = this.m, r = VEZES[this.n];
    if (!q) return;
    if (estado === 'mira') { this.tempo += dt; j.x = Math.sin(this.tempo * r.vel) * 1.35; }
    if (estado === 'puxa') j.z += (this.alvoZ - j.z) * (1 - Math.exp(-dt * 6));
    // ele boia de peito para fora, acenando
    const J = this.jonas, agua = mar.nivel(j.x, j.z), seco = estado === 'sai' || estado === 'fim';
    if (J) {
      const s = J.c.raiz.scale.x, chao = areiaEm(j.x, j.z);
      J.c.raiz.position.set(j.x, seco ? Math.max(chao, agua - 0.8 * s) : agua - 0.78 * s + j.y + Math.sin(t * 2) * 0.05, j.z);
      J.c.raiz.rotation.set(0, seco ? -0.25 : Math.sin(t * 0.9) * 0.2, seco ? 0 : Math.sin(t * 1.7) * 0.08);
      J.c.atualizar(dt, this.andando);
      const pega = estado === 'puxa' || estado === 'onda';
      J.q.ergue[0].passo(seco ? 0 : pega ? 0 : 0.95, dt); J.q.ergue[1].passo(seco ? 0 : pega ? 0 : 0.55 + Math.sin(t * 5) * 0.4, dt);
      J.q.riso.passo(pega || seco ? 0.8 : 0, dt);
      J.q.aplica(dt);
      if (pega && estado === 'puxa') { this.boia.position.set(j.x, agua + 0.06, j.z + 0.05); this.boia.rotation.set(0, 0, Math.sin(t * 1.7) * 0.08); }
    }
    if (estado === 'mira') { this.boia.position.copy(this.naMao()); this.boia.rotation.set(Math.PI / 2 - 0.35, 0.3, 0); }
    this.forca.passo(0, dt);
    if (!seco) {
      q.ergue[0].passo(estado === 'voa' ? 0.8 : 0, dt); q.ergue[1].passo(estado === 'voa' ? 0.8 : 0, dt);
      capi.raiz.rotation.set(-this.forca.x * 0.05, ELA.giro, 0);
      q.vira.passo(0, dt);
    } else { q.ergue[0].passo(0, dt); q.ergue[1].passo(0, dt); }
    q.riso.passo(estado === 'puxa' ? 0.6 : 0, dt);
    q.aplica(dt);
    void cam;
    // a mira brilha quando ele está dentro
    const h = this.hora();
    this.mira.visible = estado === 'mira';
    this.mira.position.set(0, mar.nivel(0, j.z) + 0.08, j.z);
    this.mira.scale.setScalar(1 + (h > 0.3 ? 0.12 : 0) + Math.sin(t * 4) * 0.04);
    this.seta.visible = this.mira.visible;
    this.seta.position.set(0, mar.nivel(0, j.z) + 1.75 + Math.abs(Math.sin(t * 4)) * 0.16, j.z); this.seta.scale.setScalar(h > 0.3 ? 1.25 : 1);
    this.aro.color.set(h > 0.3 ? 0x7dff5a : 0xffd84a);
    // a corda sai da mão dela até a boia
    this.corda.visible = estado === 'voa' || estado === 'puxa' || estado === 'onda';
    if (this.corda.visible) {
      const a = this.naMao(), b = this.boia.position, d = b.clone().sub(a), l = d.length();
      this.corda.position.copy(a).addScaledVector(d, 0.5); this.corda.scale.set(1, l, 1);
      this.corda.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
    }
  }
}
