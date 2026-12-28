/** Pular corda: dois amigos batem, a corda gira em 3D e a capibara pula no toque do dedo. No fim ela acelera: foguinho! */
import * as THREE from 'three';
import { Ator, escalaDela, foraDe, puxa, suave } from './ator';
import type { Jogo, Palco, Partida } from './nucleo';
import { clareira, mat } from './terreiro';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
type Quem = 'ovelha' | 'coelho' | 'leao' | 'jumento';
/** Quantos pulos cada fase pede. */
const METAS = [[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18], [10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24], [14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36]];
/** Tropeços que ainda valem três e duas estrelas. */
const CAPRICHO = [[1, 4], [0, 3], [0, 2]];
/** Segundos de uma volta: no começo e no fim da fase. */
const VOLTA = [[1.9, 1.5], [1.45, 1.08], [1.18, 0.82]];
const BATEM: [Quem, Quem][] = [['ovelha', 'coelho'], ['leao', 'jumento'], ['coelho', 'ovelha'], ['jumento', 'leao'], ['ovelha', 'leao'], ['coelho', 'jumento']];
/** Quem bate e quem pula junto se repetem a cada seis fases; o ritmo muda mais nas últimas. */
const JUNTO: (Quem | null)[] = [null, 'ovelha', null, 'coelho', 'jumento', 'ovelha'];
const MUDA = [0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1];
const CAI = -Math.PI / 2;
/** Onde ela espera a vez: no chão, atrás dos pés. */
const ATRAS = CAI + Math.PI * 2 - 0.34;
/** Onde ficam os dois que batem; com mais gente pulando, abrem espaço. */
const PONTAS = (fase: number) => { const z = JUNTO[fase] ? 1.68 : 1.42; return [v3(-0.95, 0, -z), v3(0.95, 0, z)]; };
const NOS = 44;
const LADOS = 8;

/** A corda: um tubo macio, listrado, que acompanha as mãos e a barriga da volta. */
export class Corda {
  readonly malha: THREE.Mesh;
  /** O caminho do fio, da mão esquerda à direita: depois de mexer nele, `veste`. */
  readonly pts = Array.from({ length: NOS + 1 }, () => v3());
  private readonly pos: THREE.BufferAttribute;
  private readonly nor: THREE.BufferAttribute;
  constructor(private readonly r = 0.043) {
    const g = new THREE.BufferGeometry();
    const n = (NOS + 1) * (LADOS + 1);
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    this.nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    const cor = new Float32Array(n * 3);
    const idx: number[] = [];
    const [a, b] = [new THREE.Color(0xf6e3bd), new THREE.Color(0xe2574c)];
    for (let i = 0; i <= NOS; i++) for (let j = 0; j <= LADOS; j++) {
      const k = i * (LADOS + 1) + j;
      // fio torcido: a listra dá a volta no tubo
      (Math.floor(i / 2 + (j / LADOS) * 2) % 4 === 0 ? b : a).toArray(cor, k * 3);
      if (i < NOS && j < LADOS) idx.push(k, k + 1, k + LADOS + 1, k + 1, k + LADOS + 2, k + LADOS + 1);
    }
    g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor);
    g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    g.setIndex(idx);
    this.malha = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    this.malha.castShadow = true;
    this.malha.frustumCulled = false;
  }
  /** `ang` é o ângulo da barriga da corda; as pontas vão na frente dela. Ela encosta em quem está no meio (`corpos`), sem entrar. */
  poe(a: THREE.Vector3, b: THREE.Vector3, fora: THREE.Vector3, ang: number, raio: number, atraso: number, solta: number, corpos: Ator[] = []): void {
    const { pts } = this;
    for (let i = 0; i <= NOS; i++) {
      const s = i / NOS;
      const c = Math.sin(s * Math.PI);
      const barriga = c ** 0.72;
      const g = ang + atraso * (1 - c) + Math.sin(s * Math.PI * 3 + ang * 2) * 0.04 * atraso;
      const p = pts[i].lerpVectors(a, b, s);
      const chao = -(p.y - this.r - 0.012);
      const r = raio * barriga;
      p.addScaledVector(fora, Math.cos(g) * r * (1 - solta * 0.5));
      // embaixo a barriga encosta no chão e desliza; parada, ela só pende
      p.y += Math.max(chao, Math.sin(g) * r);
      const l = Math.cos(ang) < 0 ? -1 : 1;
      for (const q of corpos) foraDe(q.c, p, this.r + 0.09 + solta * 0.12, fora.x * l, fora.z * l);
    }
    this.veste();
  }
  /** O tubo em volta do caminho. */
  veste(): void {
    const { pts } = this;
    const [t, n, q, o] = [v3(), v3(), v3(), v3()];
    for (let i = 0; i <= NOS; i++) {
      t.subVectors(pts[Math.min(NOS, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      n.set(0, 1, 0).addScaledVector(t, -t.y).normalize();
      q.crossVectors(t, n);
      for (let j = 0; j <= LADOS; j++) {
        const w = (j / LADOS) * Math.PI * 2;
        o.copy(n).multiplyScalar(Math.cos(w)).addScaledVector(q, Math.sin(w));
        const k = i * (LADOS + 1) + j;
        this.nor.setXYZ(k, o.x, o.y, o.z);
        this.pos.setXYZ(k, pts[i].x + o.x * this.r, pts[i].y + o.y * this.r, pts[i].z + o.z * this.r);
      }
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }
}

export const corda: Jogo = { id: 'corda', tipo: 'agilidade', abre: 1, nome: 'Pular corda', foco: 40, icone: 'j_corda', cria: (p) => new Pula(p), objeto: figura };
/** A corda enrolada, para a barrinha. */
function figura(): THREE.Object3D {
  const g = new THREE.Group();
  // corda aberta em U, com os dois cabos em cima
  const pts = Array.from({ length: 24 }, (_, i) => { const a = Math.PI * (1.12 + (i / 23) * 0.76); return v3(Math.cos(a) * 0.62, 0.1 + Math.sin(a) * 0.72, Math.sin(i) * 0.02); });
  pts.unshift(v3(-0.5, 0.42, 0)); pts.push(v3(0.5, 0.42, 0));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.085, 12), mat(0xf0d6a4, 0.8)));
  [[-0.46, 0xe8604c, -0.2], [0.46, 0x3f9ad6, 0.2]].forEach(([x, cor, giro]) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.36, 8, 18), mat(cor, 0.45)); c.position.set(x, 0.62, 0); c.rotation.z = giro; g.add(c); });
  g.rotation.y = 0.35;
  return g;
}

export class Pula implements Partida {
  /** Ângulo da barriga da corda (embaixo = -90 graus). */
  ang = Math.PI * 0.75;
  /** Pulos certos, seguidos e tropeços. */
  feitos = 0;
  seguidos = 0;
  tropecos = 0;
  volta = 2;
  estado: 'espera' | 'gira' | 'tropeco' | 'festa' = 'espera';
  private t = 0;
  private readonly total: number;
  private readonly corda = new Corda();
  private readonly ela: Ator;
  private readonly batem: Ator[];
  private readonly junto: Ator[] = [];
  /** Quem está dentro da corda: ela e os amigos que pulam junto. */
  private readonly noMeio: Ator[] = [];
  private readonly aro: THREE.Mesh;
  private readonly cabos: THREE.Mesh[];
  private readonly fora: THREE.Vector3;
  private readonly maos = [v3(), v3()];
  private pisou = false;
  private ritmo = 1;
  private querRitmo = 1;
  private foguinho = false;
  private ensinou = 0;
  private solta = 1;
  private pancada = 0;

  constructor(readonly p: Palco) {
    const { m, nivel, fase } = p;
    this.total = METAS[nivel][fase];
    const cena = fase % 6;
    const meio = PONTAS(cena);
    // a corda vem pela frente dela, para dar tempo de ver
    this.fora = v3(meio[0].z - meio[1].z, 0, meio[1].x - meio[0].x).normalize();
    this.volta = VOLTA[nivel][0];
    p.meta(0, this.total);
    p.grupo.add(clareira(2.0, 2.55, 0xd9b27c), this.corda.malha);
    this.ela = new Ator(m.capi, escalaDela(m.capi, 0.84), true).poe(0, 0, -0.12);
    const longe = 1 + 0.3 * (1 - m.capi.tamanho); // a bebê é cabeçuda: o cabo da corda não encosta na bochecha
    this.batem = BATEM[cena].map((id, i) => this.chama(id, 0.76).poe(meio[i].x * longe, meio[i].z * longe, 0));
    this.batem.forEach((a, i) => {
      a.angulo = i ? -1.35 : 0.55;
      a.c.raiz.rotation.y = a.angulo;
      const l = i ? -1 : 1;
      a.pose = (q) => {
        const [s, c] = [Math.sin(this.ang + 0.35), Math.cos(this.ang + 0.35)];
        const forca = 1 - this.solta;
        q.cala(1);
        // a mão de fora desenha a volta; a outra acompanha pertinho do corpo
        q.braco(l as 1 | -1, 0.12 + 0.55 * s * forca, 0.72 + 0.42 * c * forca * -l, 0.2);
        q.mao(l as 1 | -1, 0.25 + 0.25 * s * forca, 0.1);
        q.braco(-l as 1 | -1, -0.35 + 0.1 * s * forca, 0.35, 0.3);
        q.move('qy', 0.035 * s * forca); q.gira('peito', -0.05 * s * forca, 0, 0); q.gira('cabeca', 0.05 * s * forca, 0, 0);
      };
    });
    const j = [JUNTO[cena], cena === 5 ? 'leao' : null].filter((q): q is Quem => !!q);
    j.forEach((id, i) => { if (!BATEM[cena].includes(id)) { const l = i ? 1 : -1; this.junto.push(this.chama(id, 0.54).poe(meio[i].x * 0.44, meio[i].z * 0.44, l * 0.15)); } });
    if (this.junto.length) this.ela.poe(this.junto.length > 1 ? 0 : 0.18, this.junto.length > 1 ? 0 : 0.27, -0.12);
    this.noMeio.push(this.ela, ...this.junto);
    this.cabos = [0, 1].map((i) => {
      const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.17, 6, 14), mat(i ? 0x3f9ad6 : 0xf2a52b, 0.5));
      o.castShadow = true;
      p.grupo.add(o);
      return o;
    });
    // o aro no chão fecha quando é hora de pular
    this.aro = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 56), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    this.aro.rotation.x = -Math.PI / 2;
    p.grupo.add(this.aro);
    p.fala(p.primeira ? 'j_corda' : 'j_corda2');
  }
  private chama(id: Quem, s: number): Ator {
    const c = this.p.m.turma.get(id)!;
    c.raiz.visible = true;
    c.humor = 'feliz';
    return new Ator(c, s);
  }
  vista() { return { alvo: v3(0, 0.82, 0.1), l: 2.95, a: 4.3, de: v3(0, 0.42, 1) }; }

  /** Segundos até a corda passar pelos pés. */
  get falta(): number { let d = this.ang - CAI; d %= Math.PI * 2; if (d < 0) d += Math.PI * 2; return (d / (Math.PI * 2)) * this.volta * this.ritmo; }
  dedo(tipo: string): void { if (tipo === 'desce') this.pula(); }
  pula(): void {
    const { ela, p } = this;
    if (ela.pulando || this.estado === 'festa' || this.estado === 'tropeco') return;
    const dur = Math.min(0.56, this.volta * this.ritmo * 0.52);
    const [ideal, f] = [dur / 2 + 0.1, this.falta];
    // quem toca perto da hora ganha uma ajudinha: ela agacha um pouco mais, ou menos, e sai no tempo certo
    const ajuda = p.nivel ? [0, 0.24, 0.15][p.nivel] : this.volta * 0.4;
    let antes = 0.1;
    if (this.estado === 'gira') { if (Math.abs(f - ideal) < ajuda) antes = THREE.MathUtils.clamp(f - dur / 2, 0.035, 0.75); else if (f < 0.12) antes = 0.02; }
    this.salta(ela, 0.4, dur, antes);
    p.m.som.pulo();
    this.ensinou++;
  }
  private salta(a: Ator, alt: number, dur: number, antes: number): void {
    a.salta(alt, dur, antes, undefined, () => { for (let i = 0; i < 4; i++) this.p.m.solta('migalha', a.p.clone().add(v3(acaso(-0.25, 0.25), 0.04, 0.2)), 0.018, v3(acaso(-0.7, 0.7), acaso(0.3, 0.8), 0.3), 0.4, 3); }, 0.8);
  }

  passo(dt: number): number {
    const { p, ela } = this;
    const { m, nivel, fase } = p;
    const { som } = m;
    this.t += dt;
    const parado = (this.estado === 'espera' && ATRAS - this.ang < 0.7) || this.estado === 'festa';
    this.solta += ((parado ? 1 : 0) - this.solta) * puxa(dt, 5);
    if (this.estado === 'espera') {
      // quem bate leva a corda por cima dela, e ela espera no chão, atrás dos pés
      this.ang += Math.min((ATRAS + Math.sin(this.t * 2.4) * 0.08 - this.ang) * puxa(dt, 6), dt * 9);
      if (this.t > (p.primeira && !this.feitos && !this.tropecos ? 2.2 : 1.3)) { this.estado = 'gira'; this.t = 0; this.pisou = true; this.ang -= Math.PI * 2; }
    } else if (this.estado === 'gira') {
      const u = Math.min(1, this.feitos / this.total);
      const alvo = THREE.MathUtils.lerp(...(VOLTA[nivel] as [number, number]), suave(0, 1, u)) - fase * 0.0115;
      this.volta += (alvo - this.volta) * puxa(dt, 2);
      this.ritmo += (this.querRitmo - this.ritmo) * puxa(dt, 3);
      const antes = this.ang;
      // começa devagar, pegando embalo
      this.ang -= ((Math.PI * 2) / (this.volta * this.ritmo)) * dt * suave(-0.2, 0.55, this.t);
      const passou = (q: number) => Math.floor((q - antes) / (Math.PI * 2)) !== Math.floor((q - this.ang) / (Math.PI * 2));
      if (passou(Math.PI / 2)) som.fx('sopro', 0.12, 1.5);
      const cedo = this.falta;
      for (const a of this.junto) if (!a.pulando && cedo < 0.36 && cedo > 0.2 && !this.pisou) this.salta(a, 0.4, 0.52, 0.08);
      if (passou(Math.PI * 0.4)) this.pisou = false;
      if (passou(CAI)) { som.fx('mole1', 0.22, 1.25); this.pancada = 1; if (!this.pisou) this.passou(); }
    } else if (this.estado === 'tropeco') {
      // a corda bate no pezinho, volta um pouco e pende
      this.ang = CAI + 0.3 + Math.exp(-this.t * 3) * (0.5 - 0.5 * Math.cos(this.t * 13)) * 0.7;
      if (this.t > 1.5) { this.estado = 'espera'; this.t = 0; }
    } else this.festeja(dt);

    this.batem.forEach((a) => { a.passo(dt); a.c.olhar.set(0, 0.1); });
    this.junto.forEach((a) => a.passo(dt));
    this.fio();
    this.pancada = Math.max(0, this.pancada - dt * 4);

    // dica da hora certa: aro que fecha e, na primeira vez, a mãozinha
    const dica = this.estado === 'gira' && (nivel === 0 || (nivel === 1 && this.feitos < 3));
    const f = this.falta - 0.36;
    const mat2 = this.aro.material as THREE.MeshBasicMaterial;
    const perto = f > 0 && f < this.volta * 0.55 ? 1 - f / (this.volta * 0.55) : 0;
    mat2.opacity += ((dica && !ela.pulando ? perto * 0.85 : 0) - mat2.opacity) * puxa(dt, 16);
    this.aro.position.set(ela.p.x, 0.03, ela.p.z);
    this.aro.scale.setScalar(0.62 + (1 - perto) * 0.75);
    const ensina = nivel === 0 && this.ensinou < 3 && this.estado === 'gira' && !ela.pulando && f < 0.32 && f > -0.25;
    if (p.primeira && ensina) p.mao(ela.p.clone().add(v3(0.1, 0.35, 0.4))); else p.mao(null);

    p.olhar.set(0, 0.1 + 0.5 * Math.sin(this.ang) * (1 - this.solta));
    if (this.estado === 'gira' && this.feitos && m.capi.humor === 'feliz') m.capi.abrirBoca(ela.noAr ? 0.55 : 0);
    return ela.passo(dt);
  }
  /** Prende a corda nas mãos de quem bate. */
  private fio(): void {
    const { maos, corda: c, cabos } = this;
    this.batem.forEach((a, i) => { a.c.raiz.updateMatrixWorld(true); a.c.pontoMao(i ? -1 : 1, maos[i]); });
    const dir = v3().subVectors(maos[1], maos[0]).normalize();
    cabos.forEach((o, i) => {
      const l = i ? -1 : 1;
      const d = dir.clone().multiplyScalar(l).add(v3(0, 0.35 * Math.sin(this.ang) * (1 - this.solta), 0)).normalize();
      o.position.copy(maos[i]).addScaledVector(d, 0.05);
      o.quaternion.setFromUnitVectors(v3(0, 1, 0), d);
      maos[i].addScaledVector(d, 0.17);
    });
    const alto = (maos[0].y + maos[1].y) / 2;
    const emCima = Math.max(0, Math.sin(this.ang));
    // embaixo raspa o chão; em cima passa folgada pela cabeça dela
    c.poe(maos[0], maos[1], this.fora, this.ang, alto - 0.02 + emCima * Math.max(0, 1.12 - alto + 0.02), 0.42 * (1 - this.solta), this.solta, this.noMeio);
  }
  /** A corda passou embaixo: pulou ou tropeçou? */
  private passou(): void {
    const { p, ela } = this;
    const { som } = p.m;
    this.pisou = true;
    if (ela.p.y < 0.045) return this.tropeca();
    this.feitos++;
    this.seguidos++;
    p.ganha(this.seguidos > 5 ? 2 : 1);
    p.letreiro(String(this.feitos), ela.p.clone().add(v3(0, 1.75, 0)), this.seguidos > 5 ? '#ffd23f' : '');
    p.meta(this.feitos, this.total);
    som.sino(392 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, (this.seguidos - 1) % 8)] / 12));
    if (this.seguidos === 5) { p.fala('j_embalo'); p.m.brilhos(6); }
    const { fase } = p;
    if (this.feitos >= this.total) { this.estado = 'festa'; this.t = 0; som.festa(); p.fala('j_corda_fim'); return; }
    if (MUDA[fase] && this.feitos % 4 === 0 && !this.foguinho) {
      this.querRitmo = this.querRitmo === 1 ? (Math.random() < 0.5 ? 1.35 : 0.82) : 1;
      if (this.querRitmo !== 1) p.fala(this.querRitmo > 1 ? 'j_devagar' : 'j_rapido', BATEM[fase % 6][0]);
    }
    if (!this.foguinho && this.feitos === this.total - (fase % 6 === 5 ? 8 : 4) && fase % 2 === 1) { this.foguinho = true; this.querRitmo = [0.86, 0.8, 0.78][p.nivel]; p.fala('j_foguinho', BATEM[fase % 6][1]); }
  }
  /** Enroscou no pezinho: ela balança, todo mundo ri e começa de novo de onde parou. */
  private tropeca(): void {
    const { p, ela } = this;
    this.estado = 'tropeco';
    this.t = 0;
    this.ang = CAI + 0.3;
    this.tropecos++;
    this.seguidos = 0;
    this.querRitmo = this.ritmo = 1;
    this.foguinho = false;
    ela.para();
    p.m.capi.balanca(0.8);
    p.m.capi.freia(-1.6);
    p.m.som.toing();
    p.fala(['j_ops', 'j_ops2'][this.tropecos % 2]);
    for (let i = 0; i < 6; i++) p.m.solta('brilho', ela.p.clone().add(v3(Math.cos(i) * 0.35, 1.5, 0.3 + Math.sin(i) * 0.2)), 0.05, v3(Math.cos(i) * 0.5, 0.5, 0), 0.8, 1);
  }
  private festa = 0;
  private festeja(dt: number): void {
    const antes = this.festa;
    this.festa += dt;
    this.ang = CAI - 0.34 * suave(0, 0.3, this.festa) - Math.exp(-this.festa * 2.2) * (0.5 - 0.5 * Math.cos(this.festa * 6)) * 1.1;
    const passou = (q: number) => antes < q && this.festa >= q;
    if (passou(0.45)) { this.p.m.brilhos(12); this.p.m.coracoes(6); this.batem.concat(this.junto).forEach((a) => a.c.agir('comemora')); this.p.m.capi.agir('comemora'); }
    if (passou(2.6)) { const [a, b] = CAPRICHO[this.p.nivel]; this.p.fim(this.tropecos <= a ? 3 : this.tropecos <= b ? 2 : 1); }
  }
  acaba(): void { this.ela.larga(); this.batem.concat(this.junto).forEach((a) => a.larga()); this.corda.malha.geometry.dispose(); }
}
