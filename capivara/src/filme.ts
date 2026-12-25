/** Filme de abertura (15 segundos), no compasso da música da casa: 130 batidas por minuto, 32 batidas.
 *  0 amanhece · 8 ela acorda · 12 pula no carro · 14 passeio, um amigo a cada duas batidas · 24 festa e o nome do jogo. */
import * as THREE from 'three';
import type { Capivara } from './capivara';
import { CAMPO, RAIO, arcoIris, ceu, chao, clima, mundinho, nome, type Letra } from './mundinho';
import type { Som } from './som';
import { veiculo } from './vila';

export const BATIDA = 60 / 130;
/** Batida em que o filme acaba e o botão de jogar aparece. */
export const FIM = 32;
const FOV = 34;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const { clamp, lerp } = THREE.MathUtils;
const entre = (v: number, a: number, b: number) => clamp((v - a) / (b - a), 0, 1);
const suave = (v: number, a: number, b: number) => { const x = entre(v, a, b); return x * x * (3 - 2 * x); };
/** Balanço de mola depois de uma batida: amassa e volta. */
/** Amassa na batida (em um tiquinho, não de um quadro para o outro) e balança até parar. */
const mola = (tau: number, forca = 0.3) => { const q = Math.max(0, tau - 0.05); return tau < 0 ? 0 : Math.min(1, tau / 0.05) * Math.exp(-6.5 * q) * Math.cos(17 * q) * forca; };

type Chave = [b: number, px: number, py: number, pz: number, ax: number, ay: number, az: number];
/** Caminho macio da câmera, passando por todas as marcas. */
function trilha(b: number, k: Chave[]): number[] {
  if (b <= k[0][0]) return k[0].slice(1);
  if (b >= k[k.length - 1][0]) return k[k.length - 1].slice(1);
  const i = k.findIndex((c) => c[0] > b) - 1;
  const [A, B] = [k[i], k[i + 1]];
  const h = B[0] - A[0];
  const u = (b - A[0]) / h;
  const inclina = (j: number, n: number) => (j <= 0 || j >= k.length - 1 ? 0 : (k[j + 1][n] - k[j - 1][n]) / (k[j + 1][0] - k[j - 1][0]));
  return [1, 2, 3, 4, 5, 6].map((n) => {
    const [m0, m1] = [inclina(i, n) * h, inclina(i + 1, n) * h];
    return (2 * u ** 3 - 3 * u ** 2 + 1) * A[n] + (u ** 3 - 2 * u ** 2 + u) * m0 + (3 * u ** 2 - 2 * u ** 3) * B[n] + (u ** 3 - u ** 2) * m1;
  });
}

/** Quem chega na estrada: batida em que pousa, de que lado vem, onde fica e o tamanho. */
const CHEGADA: [string, number, number, number, number, number][] = [
  ['ovelha', 16, -1, -0.86, 1.15, 0.36], ['coelho', 18, 1, 0.86, 1.3, 0.35], ['leao', 20, -1, -1.08, -0.75, 0.46], ['jumento', 22, 1, 1.08, -0.85, 0.48],
];
/** Roda final: [x, z, tamanho]. */
const RODA: Record<string, [number, number, number]> = { capi: [0, 0, 0.78], ovelha: [-0.7, 0.4, 0.42], coelho: [0.7, 0.42, 0.42], leao: [-0.78, -0.55, 0.74], jumento: [0.8, -0.58, 0.76] };
const ESTRADA = 0.46;
const SOLTA = [784, 880, 988, 1175, 1319, 1568, 1760, 1976];

export interface Set { cena: THREE.Scene; capi: Capivara; amigos: Map<string, Capivara>; quarto: THREE.Object3D; som: Som; sol: THREE.DirectionalLight; ambiente: THREE.HemisphereLight; clarao: HTMLElement;
  /** O que a data de hoje acrescenta ao filme, com a batida e o tempo do quadro. */
  junto?(b: number, dt: number, cam: THREE.PerspectiveCamera): void }

export class Filme {
  readonly cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 140);
  /** Segundos de filme. */
  t = 0;
  rodando = false;
  private readonly tudo = new THREE.Group();
  private readonly mundo = mundinho();
  private readonly fora = new THREE.Group();
  private readonly ceu = ceu();
  private readonly arco = arcoIris();
  private readonly nome: { grupo: THREE.Group; letras: Letra[] };
  private readonly carro = veiculo('corrida');
  private readonly tampa: THREE.Object3D;
  private readonly fumaca: THREE.Mesh[] = [];
  private readonly papel: THREE.InstancedMesh;
  private readonly brilhos: THREE.InstancedMesh;
  private readonly fila: [number, () => void][];
  private feito = 0;
  private final = { d: 8, larg: 2.4, y: 0.95 };
  private proximo = 36;

  constructor(private readonly m: Set, private readonly acabou: () => void) {
    const { cena } = m;
    this.nome = nome('Capibara');
    this.fora.add(this.mundo.giro, this.mundo.nuvens);
    this.mundo.giro.position.y = this.mundo.nuvens.position.y = -RAIO;
    this.fora.add(this.arco, this.nome.grupo, this.carro.obj);
    // a laranja que voa até a câmera e troca a cena
    this.tampa = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: 0xff9423, roughness: 0.5, emissive: 0xff8a14, emissiveIntensity: 0.35 }));
    this.cam.add(this.tampa);
    const po = new THREE.MeshStandardMaterial({ color: 0xfff4dd, roughness: 1, emissive: 0xfff4dd, emissiveIntensity: 0.2 });
    for (let i = 0; i < 22; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), po); this.fumaca.push(f); this.fora.add(f); }
    this.papel = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.08 }), 130);
    const cores = [0xffcf33, 0xff7fa6, 0x59b7f0, 0x6cc65a, 0xff9130, 0xb48cf2];
    for (let i = 0; i < 130; i++) this.papel.setColorAt(i, new THREE.Color(cores[i % 6]));
    this.brilhos = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xfff0a8 }), 72);
    this.papel.frustumCulled = this.brilhos.frustumCulled = false;
    this.fora.add(this.papel, this.brilhos);
    this.tudo.add(this.ceu, this.fora, this.cam);
    cena.add(this.tudo);
    cena.background = null;
    cena.fog = null;
    for (const a of m.amigos.values()) { cena.add(a.raiz); a.humor = 'feliz'; }
    this.fila = this.roteiro();
    this.mede(0.5);
    this.quadro(0);
  }

  /** Sons e reações que acontecem uma vez só, em ordem. */
  private roteiro(): [number, () => void][] {
    const { som, capi, amigos } = this.m;
    const l: [number, () => void][] = [
      [0.8, () => som.passarinho()], [2.6, () => som.passarinho()], [4.6, () => som.vento(1.5)], [5.4, () => som.passarinho()],
      [9.5, () => { som.brilho(); capi.humor = 'feliz'; capi.agir('espreguica'); }],
      [10, () => { capi.falar(3.2); void som.diz('capi_bomdia'); }],
      [10.6, () => { capi.pular(); som.cuic(); }],
      [12.1, () => { capi.pular(); som.pulo(); }], [13, () => { som.faz('pouso'); som.motor(false); som.roda(true, 'corrida'); }], [13.9, () => som.vento(0.8)],
      [17.6, () => { capi.falar(2.4); void som.diz('capi_carro'); }],
      [20.6, () => capi.acenar()],
      [23.1, () => { som.roda(false); som.vento(0.7); }],
      [24.4, () => { som.pulo(); capi.pular(); amigos.forEach((a) => a.pular()); }],
      // depois da fala, cada amigo dá um oi no pulo
      ...['ovelha', 'coelho', 'leao', 'jumento'].map((id, i): [number, () => void] => [24.5 + i * 0.45, () => som.amigo(id, 0.6)]), [25.5, () => som.faz('pouso')],
      [25.6, () => { capi.agir('danca'); amigos.forEach((a) => a.agir('danca')); }],
      [30, () => som.brilho()],
      [30.5, () => { capi.falar(1.2); void som.diz('capi_titulo'); som.festa(); }],
      [30.6, () => { capi.agir('comemora'); amigos.forEach((a) => a.agir('comemora')); }],
      [FIM, () => { this.acabou(); }],
    ];
    CHEGADA.forEach(([id, b], i) => l.push([b - 1.1, () => { som.pulo(); amigos.get(id)?.pular(); }], [b, () => { som.sino(SOLTA[i * 2]); }]));
    SOLTA.forEach((f, i) => l.push([26 + i / 2, () => som.sino(f)]));
    return l.sort((a, b) => a[0] - b[0]);
  }

  /** Ajusta o enquadramento ao formato da tela. */
  mede(aspecto: number): void {
    this.cam.aspect = aspecto;
    this.cam.updateProjectionMatrix();
    const alto = Math.max(4.1, 2.5 / aspecto);
    this.final = { d: alto / 2 / TAN, larg: Math.min(alto * aspecto, 3.6), y: alto * 0.17 };
    const n = this.nome.grupo;
    n.position.set(0, this.final.y + alto * 0.25, 0.2);
    n.scale.setScalar(this.final.larg * 0.9);
    const r = this.final.larg * 0.74;
    this.arco.scale.set(r, r, 1);
    this.arco.position.set(0, this.final.y - alto * 0.03, -2.4);
  }

  /** Um momento de cada cena, para preparar tudo antes de começar (em batidas). */
  static readonly CENAS = [0, 6, 8.2, 11, 12.5, 14, 16.5, 19, 21.5, 23.5, 25, 28, 31.5];
  async aquece(desenha: () => Promise<void>, soFim: boolean): Promise<void> {
    const { capi } = this.m;
    const humor = capi.humor;
    for (const b of soFim ? [31.5] : Filme.CENAS) { this.t = b * BATIDA; this.quadro(0); await desenha(); }
    this.t = 0;
    capi.humor = humor;
    this.quadro(0);
  }
  /** Sai da frente enquanto os lugares do jogo são preparados, e volta. */
  guarda(sim: boolean): void {
    const { cena, sol, amigos } = this.m;
    this.tudo.visible = !sim;
    if (sim) { sol.color.set(0xfff1dc); sol.target.position.set(0, 0.8, 0); return; }
    cena.background = null;
    cena.fog = null;
    amigos.forEach((a) => { a.raiz.visible = true; });
    this.quadro(0);
  }

  /** Vai direto para o fim (botão Pular ou quem já viu). */
  pula(): void {
    this.t = Math.max(this.t, FIM * BATIDA);
    this.feito = this.fila.length;
    this.m.som.cala();
    this.m.som.roda(false);
    this.m.capi.humor = 'feliz';
    this.quadro(0);
    this.acabou();
  }

  passo(dt: number): void {
    if (!this.rodando) { clima(this.ceu).t.value += dt; return; }
    // o relógio é o da música, mas ele anda aos saltinhos no celular: a imagem segue lisa e vai se acertando com ele
    const r = this.t < FIM * BATIDA ? this.m.som.relogio() : -1;
    const segue = this.t + Math.min(dt, 0.1);
    const longe = r - segue;
    const novo = r < 0 || longe < -0.3 ? segue : longe > 0.25 ? r : Math.max(this.t, segue + longe * Math.min(1, dt * 2.5));
    const d = novo - this.t;
    this.t = novo;
    const b = this.t / BATIDA;
    while (this.feito < this.fila.length && this.fila[this.feito][0] <= b) this.fila[this.feito++][1]();
    this.quadro(d);
  }

  /** De pé o celular mostra pouco dos lados: ali a lente abre mais. */
  private lente(larga: number): void {
    const f = lerp(FOV, larga, clamp((1.1 - this.cam.aspect) / 0.5, 0, 1));
    if (this.cam.fov !== f) { this.cam.fov = f; this.cam.updateProjectionMatrix(); }
  }

  private camera(c: number[]): void {
    this.cam.position.set(c[0], c[1], c[2]);
    this.cam.up.set(0, 1, 0);
    this.cam.lookAt(c[3], c[4], c[5]);
  }

  private luz(forca: number, cor: number, x: number, y: number, z: number, alcance: number, ambiente: number): void {
    const { sol, ambiente: h, cena } = this.m;
    sol.color.set(cor);
    sol.intensity = 2.5 * forca;
    sol.position.set(x, y, z);
    sol.target.position.set(0, 0.4, 0);
    const c = sol.shadow.camera;
    if (c.right !== alcance) { Object.assign(c, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 0.5, far: 40 }); c.updateProjectionMatrix(); }
    h.intensity = 0.8 * ambiente;
    h.color.set(0xffffff);
    cena.environmentIntensity = 0.32 * ambiente;
  }

  private cores(alto: number, baixo: number, luz: number, alto2 = alto, baixo2 = baixo, luz2 = luz, k = 0): void {
    const u = clima(this.ceu);
    const c = new THREE.Color();
    // o céu é pintado direto na tela, sem passar pela correção de luz
    const poe = (nome: string, a: number, b: number) => { const v = u[nome].value as THREE.Color; v.setHex(a, THREE.LinearSRGBColorSpace).lerp(c.setHex(b, THREE.LinearSRGBColorSpace), k); };
    poe('alto', alto, alto2); poe('baixo', baixo, baixo2); poe('luz', luz, luz2);
  }

  private quadro(dt: number): void { this.cenaAgora(dt); this.m.junto?.(this.t / BATIDA, dt, this.cam); }
  private cenaAgora(dt: number): void {
    const { capi, amigos, quarto, clarao } = this.m;
    const b = this.t / BATIDA;
    const u = clima(this.ceu);
    u.t.value += dt;
    const r = capi.raiz;
    const quartoAgora = b >= 8 && b < 12;
    quarto.visible = quartoAgora;
    this.fora.visible = !quartoAgora;
    this.ceu.visible = !quartoAgora;
    this.carro.obj.visible = b >= 12 && b < 24;
    this.nome.grupo.visible = this.arco.visible = b >= 24;
    this.papel.visible = b > 30 && b < 46;
    this.brilhos.visible = b >= 26 && b < 33;
    this.mundo.nuvens.rotation.x = -this.t * 0.035;
    u.raios.value = 0;
    r.visible = b >= 8;
    capi.assento.set(0, 0, 0);
    r.rotation.set(0, 0, 0);

    if (b < 8) {
      /* 1. a madrugada vira manhã e a câmera desce até a janela */
      this.lente(46);
      const dia = suave(b, 0.4, 5.5);
      this.mundo.giro.rotation.x = lerp(0.42, 0, suave(b, 0, 7));
      this.cores(0x2b2f6e, 0xf0896a, 0xff9a5c, 0x4fb4f0, 0xb9e2f5, 0xfff0c0, dia);
      u.noite.value = 1 - suave(b, 0.5, 3);
      u.sol.value.set(0.06, lerp(-0.12, 0.32, suave(b, -0.5, 6)), -1).normalize();
      this.luz(lerp(0.75, 1, dia), dia < 0.5 ? 0xffc890 : 0xfff1dc, lerp(5, -4, dia), lerp(4, 9, dia), lerp(-2, 8, dia), 8, lerp(0.62, 1, dia));
      this.camera(trilha(b, [[0, 0, 6.2, 27, 0, 3.6, 0], [2.6, 0.4, 5.2, 21, 0, 2.1, 0], [5.4, -0.3, 2.3, 8.8, -1.4, 0.95, 0], [8, -1.45, 0.72, 2.0, -1.62, 0.6, 0]]));
    } else if (b < 12) {
      /* 2. dorme, o sol entra pela janela e ela acorda feliz */
      this.lente(45);
      const acorda = suave(b, 9.5, 10.3);
      if (b < 9.5) capi.humor = 'dormindo';
      this.luz(lerp(0.34, 1, acorda), 0xfff0d8, lerp(3.4, -2.6, acorda), 5.2, 4.6, 4, lerp(0.5, 1, acorda));
      const q = (b - 9.5) * BATIDA;
      const k = mola(q, 0.3) * -0.35;
      r.position.set(0, 0, 0);
      r.scale.set(1 + k * 0.5, 1 - k, 1 + k * 0.5);
      if (q > 0 && q < 1) capi.olhar.set(0.35, 0.55); else capi.olhar.set(0, 0);
      this.camera(trilha(b, [[8, 0.75, 1.62, 3.7, 0, 1.42, 0], [9.5, 0.5, 1.62, 3.3, 0, 1.5, 0], [10.4, 0.1, 1.6, 4.5, 0, 1.3, 0], [12, -0.25, 1.5, 4.9, 0, 1.25, 0]]));
    } else if (b < 24) {
      /* 3 e 4. pula no carro e sai pelo mundo; os amigos entram no ritmo */
      this.lente(50);
      const v = suave(b, 13.6, 15.2);
      const ida = Math.max(0, b - 13.6);
      const metros = 2.35 * (ida < 1.6 ? (ida * ida) / 3.2 : ida - 0.8);
      this.mundo.giro.rotation.x = -0.02 - metros / RAIO;
      this.cores(0x4fb4f0, 0xb9e2f5, 0xfff0c0);
      u.noite.value = 0;
      u.sol.value.set(0.42, 0.55, -1).normalize();
      this.luz(1, 0xfff1dc, -4, 9, 8, 5.5, 1);
      const x = Math.sin((b - 14) * 0.7) * 0.2 * v;
      const z = 0.35;
      const pouso = (b - 13) * BATIDA;
      const k = mola(pouso, 0.3);
      const sacode = v * (0.5 + 0.5 * Math.sin(this.t * 4.6)) * 0.02; // balanço macio, sem tremer
      const c = this.carro.obj;
      const empina = -0.3 * suave(b, 13.5, 14) * (1 - suave(b, 14.1, 14.8));
      c.position.set(x, chao(x, z) + 0.03 + sacode, z);
      c.scale.set(0.95 + k * 0.2, 0.95 - k * 0.55, 0.95);
      c.rotation.set(empina, Math.cos((b - 14) * 0.7) * 0.16 * v, 0);
      const s = ESTRADA;
      const voo = entre(b, 12.1, 13);
      if (voo < 1) {
        // salta da porta de casa até o carro
        const [x0, z0] = [-1.95, 0.95];
        r.position.set(lerp(x0, x, voo), lerp(chao(x0, z0), chao(x, z) + 0.28, voo) + Math.sin(voo * Math.PI) * 1.25, lerp(z0, z - 0.1, voo));
        r.rotation.set(-0.35 * Math.sin(voo * Math.PI), 0.5 * (1 - voo), 0);
        r.scale.setScalar(s);
      } else {
        r.position.copy(c.position);
        r.rotation.copy(c.rotation);
        r.scale.set(s * (1 + k * 0.5), s * (1 - k), s * (1 + k * 0.5));
        capi.assento.set(0, (this.carro.assento * 0.95) / s, (this.carro.atras * 0.95) / s);
      }
      capi.olhar.set(Math.sin(b * 0.9) * 0.6 * v, 0.1);
      this.carro.rodas.forEach((w) => { w.rotation.x = metros / this.carro.raioRoda; });
      this.camera(trilha(b, [
        [12, 1.7, 1.15, 6.6, -0.75, 0.85, 0.2], [13, 1.5, 0.95, 5.6, -0.2, 0.75, 0.2], [14.2, 0.75, 0.62, 4.6, 0, 0.6, 0.2],
        [16, -0.9, 0.95, 5.6, 0, 0.72, 0.3], [18, 0.5, 1.2, 6.2, 0, 0.7, 0.2], [20, 1.6, 1.6, 6.4, 0, 0.62, 0], [22, 0.5, 1.8, 6.8, 0, 0.6, 0], [24, 0, 1.6, 6.4, 0, 0.65, 0],
      ]));
      // poeirinha das rodas
      this.fumaca.forEach((f, i) => {
        const ida = ((b * 1.7 + i / this.fumaca.length * 4) % 4) / 4;
        const lado = i % 2 ? 1 : -1;
        f.visible = v > 0.05;
        const fz = z - 0.75 - ida * 2.6;
        f.position.set(x + lado * (0.32 + ida * 0.25), chao(x, fz) + 0.08 + ida * 0.35, fz);
        f.scale.setScalar((0.06 + 0.15 * ida) * Math.sin(Math.PI * Math.min(1, ida * 1.05)) * v + 0.0001);
      });
    } else {
      /* 5. todos juntos no campo; o arco-íris se abre e o nome cai no compasso */
      this.lente(FOV);
      this.mundo.giro.rotation.x = -CAMPO;
      this.cores(0x46aeee, 0xc2e8f7, 0xfff0c0);
      u.sol.value.set(0.9, 0.8, -0.4).normalize();
      u.raios.value = suave(b, 26, 30);
      u.foco.value.set(0, 0.16, -1).normalize();
      this.luz(1, 0xfff3e2, -3.4, 7, 7.5, 4, 1);
      const f = this.final;
      const respira = Math.sin((b - 24) * 0.28) * 0.12 * suave(b, 30, 36);
      const nb = (b - 30) * BATIDA;
      this.camera(trilha(b, [[24, 0, 0.35, f.d * 0.8, 0, 1.15, 0], [26, 0, 0.8, f.d * 0.92, 0, f.y * 0.95, 0], [30, 0, f.y + 0.12, f.d, 0, f.y, 0], [31, 0, f.y + 0.12, f.d, 0, f.y, 0]]).map((c, i) => c + (i === 0 ? respira : 0)));
      this.arco.material.uniforms.ate.value = suave(b, 24.4, 27);
      const pulo = (o: THREE.Object3D, [x, z, s]: [number, number, number], atraso: number, volta: number) => {
        const q = entre(b, 24.3 + atraso, 25.5 + atraso);
        const k = mola((b - 25.5 - atraso) * BATIDA, 0.26);
        o.position.set(x, chao(x, z) + Math.sin(q * Math.PI) * 0.95, z);
        o.rotation.set(0, -x * 0.28 + volta * Math.sin(q * Math.PI * 2) * 0.35, 0);
        o.scale.set(s * (1 + k * 0.5), s * (1 - k), s * (1 + k * 0.5));
      };
      pulo(r, RODA.capi, 0, 1);
      const bate = mola(nb, 0.2);
      if (nb > 0) r.scale.set(0.78 * (1 + bate * 0.5), 0.78 * (1 - bate), 0.78 * (1 + bate * 0.5));
      capi.olhar.set(0, 0.05);
      let i = 0;
      for (const [id, a] of amigos) { a.raiz.visible = true; a.assento.set(0, 0, 0); pulo(a.raiz, RODA[id], 0.12 + 0.12 * i++, 0); a.olhar.set(-Math.sign(RODA[id][0]) * 0.35, 0.05); }
      this.nome.letras.forEach((l, n) => {
        const bl = 26 + n / 2;
        const q = (b - bl) * BATIDA;
        const queda = clamp(1 + q / 0.42, 0, 1);
        const kl = mola(q, 0.42);
        const danca = b > 31 ? Math.max(0, Math.sin((b - 31) * Math.PI * 0.5 - n * 0.55)) * 0.05 * suave(b, 31, 33) : 0;
        l.o.visible = queda > 0;
        l.o.position.set(l.x, (1 - queda * queda) * 3.2 + Math.max(0, -kl) * 0.35 + danca + Math.sin((n / 7) * Math.PI) * 0.09, 0);
        l.o.rotation.set((1 - queda) * -1.2, 0, (1 - queda) * (n % 2 ? 0.9 : -0.9) + (3.5 - n) * 0.016);
        l.o.scale.set(1 + kl * 0.55, 1 - kl, 1);
      });
      this.festa(b);
      this.idle(b);
    }
    this.fumaca.forEach((f) => { if (b < 13.6 || b >= 24) f.visible = false; });

    if (b < 24) for (const [id, bp, lado, x, z, s] of CHEGADA) {
      const a = amigos.get(id);
      if (!a) continue;
      const o = a.raiz;
      const q = entre(b, bp - 1.1, bp);
      o.visible = b >= 12 && q > 0;
      if (!o.visible) continue;
      const k = mola((b - bp) * BATIDA, 0.32);
      const vem = 1 - (1 - q) ** 1.7; // chega ao chão já quase sem andar de lado
      const px = lerp(lado * 3.4, x, vem);
      const pz = lerp(z - 1.2, z, vem);
      const corre = q >= 1 ? Math.abs(Math.sin(b * Math.PI)) * 0.13 : 0;
      o.position.set(px, chao(px, pz) + Math.sin(q * Math.PI) * 1.5 + corre, pz);
      o.rotation.set(0, q < 1 ? -lado * 0.9 * (1 - q) + q * Math.PI * 2 : -lado * 0.12, 0);
      o.scale.set(s * (1 + k * 0.5), s * (1 - k), s * (1 + k * 0.5));
      a.assento.set(0, 0, 0);
      a.olhar.set(-lado * 0.5, 0.15);
      if (dt) a.atualizar(dt, q >= 1 ? 0.9 : 0);
    } else if (dt) amigos.forEach((a) => a.atualizar(dt));
    if (r.visible && dt) capi.atualizar(dt);

    // a laranja cobre a tela na batida 24 e cai, abrindo a festa
    const cobre = entre(b, 22.9, 23.95);
    const sai = entre(b, 24.05, 24.9);
    this.tampa.visible = cobre > 0 && sai < 1;
    if (this.tampa.visible) {
      const e = cobre ** 3;
      this.tampa.position.set(lerp(0.25, 0, e), lerp(-0.5, 0, e) - sai * sai * 4.2, lerp(-9, -1.18, e));
      this.tampa.scale.setScalar(lerp(0.05, 1, e));
      this.tampa.rotation.z = b * 2;
    }
    this.ceu.position.copy(this.cam.position);
    const flash = b < 1.2 ? 1 - suave(b, 0, 1.2) : Math.max(suave(b, 7.3, 7.95) * (1 - suave(b, 8.05, 9)), suave(b, 11.75, 12) * (1 - suave(b, 12, 12.5)) * 0.9);
    clarao.style.opacity = this.rodando || b >= FIM ? String(flash) : '0';
    clarao.hidden = clarao.style.opacity === '0'; // o iPhone pinta as barras da tela com a cor dele
    clarao.style.background = b < 2 ? '#1c1d4a' : '#fff4d6';
  }

  /** Papel picado e brilhos das letras: tudo depende só do tempo. */
  private festa(b: number): void {
    const p = new THREE.Object3D();
    const larg = this.final.larg;
    if (this.papel.visible) {
      const q = (b - 30.4) * BATIDA;
      for (let i = 0; i < this.papel.count; i++) {
        const [s1, s2, s3] = [Math.sin(i * 12.9) * 0.5 + 0.5, Math.sin(i * 78.2) * 0.5 + 0.5, Math.sin(i * 37.7) * 0.5 + 0.5];
        const y = this.final.y * 2.6 + s2 * 2.6 - Math.max(0, q) * (0.75 + s3 * 0.5);
        p.position.set((s1 - 0.5) * larg * 1.35 + Math.sin(q * 2 + i) * 0.1, y, s3 * 1.8 - 0.5);
        p.rotation.set(q * (2 + s1 * 4) + i, q * (1 + s2 * 3), i);
        p.scale.setScalar(q > 0 && y > -0.15 ? 1 : 0.0001);
        p.updateMatrix();
        this.papel.setMatrixAt(i, p.matrix);
      }
      this.papel.instanceMatrix.needsUpdate = true;
    }
    if (this.brilhos.visible) {
      const g = this.nome.grupo;
      const e = g.scale.x * g.children[0].scale.x;
      for (let i = 0; i < this.brilhos.count; i++) {
        const n = Math.floor(i / 9);
        const q = (b - 26 - n / 2) * BATIDA;
        const a = ((i % 9) / 9) * 6.28 + n;
        const l = this.nome.letras[n];
        const raio = (0.24 + 0.5 * (1 - Math.exp(-q * 6))) * e;
        p.position.set(g.position.x + l.x * e + Math.cos(a) * raio, g.position.y + 0.3 * e + Math.sin(a) * raio, g.position.z + 0.25);
        p.rotation.set(0, q * 5, a);
        p.scale.setScalar(q > 0 && q < 0.55 ? 0.045 * Math.sin((q / 0.55) * Math.PI) + 0.0001 : 0.0001);
        p.updateMatrix();
        this.brilhos.setMatrixAt(i, p.matrix);
      }
      this.brilhos.instanceMatrix.needsUpdate = true;
    }
  }

  /** Enquanto ninguém aperta Jogar, a turma continua brincando. */
  private idle(b: number): void {
    if (b < this.proximo) return;
    if (b > this.proximo + 8) this.proximo = b;
    this.proximo += 6;
    const { capi, amigos } = this.m;
    const lista = [...amigos.values()];
    if (Math.random() < 0.4) { capi.agir('danca'); lista.forEach((a) => a.agir('danca')); } else {
      capi.acenar();
      lista[Math.floor(Math.random() * lista.length)]?.pular();
    }
  }

  /** Tira tudo da cena e devolve a capivara e os amigos como estavam. */
  desmonta(): void {
    const { cena, capi, amigos, sol, clarao } = this.m;
    this.rodando = false;
    cena.remove(this.tudo);
    this.tudo.traverse((o) => { if (o instanceof THREE.Mesh && !this.compartilhada(o)) o.geometry.dispose(); });
    for (const c of [capi, ...amigos.values()]) { c.raiz.rotation.set(0, 0, 0); c.assento.set(0, 0, 0); }
    amigos.forEach((a) => cena.remove(a.raiz));
    capi.raiz.visible = true;
    sol.color.set(0xfff1dc);
    sol.target.position.set(0, 0.8, 0);
    Object.assign(sol.shadow.camera, { near: 0.5, far: 16 });
    clarao.style.opacity = '0';
    clarao.hidden = true;
  }
  /** Peças vindas dos pacotes são usadas em outros lugares do jogo. */
  private compartilhada(o: THREE.Object3D): boolean {
    for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p === this.carro.obj || p === this.mundo.giro) return true;
    return false;
  }
}
