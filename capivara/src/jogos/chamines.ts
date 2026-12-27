/** Chaminés: o trenó do Papai Noel voa por cima da vila e a capibara, de carona atrás, joga os presentes. Um toque na tela, um presente. */
import * as THREE from 'three';
import FALAS from '../falas.json';
import type { Pose } from '../capivara';
import { presente } from '../festas/natal';
import { estrela, Obra } from '../festas/obra';
import { escalaDela, puxa, suave } from './ator';
import type { Jogo, Palco, Partida } from './nucleo';
import { BOCA, Casa, PEDACO, Punhado, Vila } from './telhados';
import { terreiro } from './terreiro';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
const um = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];
const { lerp, clamp } = THREE.MathUtils;

/** Quantos presentes cada fase pede. */
const METAS = [[4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10], [6, 7, 7, 8, 9, 9, 10, 11, 11, 12, 13, 14], [8, 9, 10, 10, 11, 12, 13, 14, 15, 16, 17, 18]];
/** Presentes na neve que ainda valem três e duas estrelas. */
const CAPRICHO = [[1, 4], [1, 4], [2, 5]];
/** Rapidez do trenó, na primeira e na última fase. */
const VEL = [[0.82, 1.12], [1.12, 1.5], [1.38, 1.8]];
/** Largura da chaminé e a ajudinha para o presente achar a boca. */
const LARGA = [1.04, 0.84, 0.66];
const FOLGA = [0.2, 0.09, 0.03];
/** Espaço entre as casas. */
const VAO = [0.95, 0.75, 0.6];
/** Onde, na tela, cai o presente: quanto mais ligeiro o trenó, mais para a frente ela joga. */
const MIRA = [0.05, 0.2, 0.42];
const PESO = [10, 11.5, 13];
/** Altura do trenó, tamanho dele e lugar dela na traseira (nas medidas dele). */
const [ALTO, TRENO, ATRAS] = [6.0, 0.74, -1.36];
/** Da hora do toque até o presente sair das mãos, e até ela pegar outro no saco. */
const [SOLTA, PEGA] = [0.14, 0.46];
const [NA_MAO, CAINDO] = [0.32, 0.44];
const NOTAS = [523, 587, 659, 784, 880, 1047];

const balao = () => document.querySelector<HTMLElement>('#fala')!;
/** Fala só o que já tem gravação. */
const diz = (p: Palco, id: string, quem: 'capi' | 'noel' = 'noel') => { if (id in (FALAS[quem] as Record<string, string>)) p.fala(id, quem === 'capi' ? undefined : quem); };

/** A vila custa a montar: fica guardada entre uma fase e outra, e é desfeita quando a criança sai do jogo. */
let pronta: Vila | null = null;
let sobra = 0;
const pegaVila = (): Vila => { clearTimeout(sobra); return (pronta ??= new Vila()); };
const largaVila = () => { clearTimeout(sobra); sobra = window.setTimeout(() => { pronta?.solta(); pronta = null; }, 900); };

/** Um presente: na mão, caindo, entrando, escorregando na neve ou parado no montinho. */
interface Pacote { m: THREE.Mesh; monte: THREE.Mesh; e: 'livre' | 'cai' | 'entra' | 'desliza' | 'fica'; t: number; dura: number; de: THREE.Vector3; ate: THREE.Vector3; casa: Casa | null; certo: boolean; gira: THREE.Vector3; tomba: THREE.Vector3; vy: number; boca: number }

const SOMBRA = '#include <colorspace_fragment>';
/** O alvo deitado no telhado e os pontinhos que vão da mão dela até ele. */
function mira() {
  const u = { uT: { value: 0 }, uA: { value: 0 }, uC: { value: 0 }, uH: { value: 800 }, a: { value: v3() }, b: { value: v3() } };
  const aro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec2 p; void main() { p = position.xy * 1.35; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform float uA, uC, uT;
      void main() { float d = length(p), g = atan(p.y, p.x); float r = smoothstep(.17, .1, abs(d - .86)); float t = mix(smoothstep(-.25, .05, sin(g * 6. + uT * 1.6)), 1., uC);
        float f = smoothstep(.86, .0, d); float s = smoothstep(1.34, .82, d) * .5;
        vec3 c = mix(vec3(1., .93, .74), vec3(1., .66, .12), uC); float a = max(r * t * .95, f * mix(.16, .5, uC)); float k = a + s * (1. - a);
        gl_FragColor = vec4(mix(vec3(.1, .14, .36), c, a / max(k, .001)), k * uA); \n${SOMBRA}\n }`,
  }));
  aro.renderOrder = 55;
  const n = 11;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aU', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i / n), 1));
  const pontos = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, depthTest: false, fog: false,
    vertexShader: `attribute float aU; varying float v; uniform vec3 a, b; uniform float uT, uH;
      void main() { float q = fract(aU + uT * .22); vec3 c = vec3(mix(a.x, b.x, .85), a.y + .15, mix(a.z, b.z, .5)); vec3 o = mix(mix(a, c, q), mix(c, b, q), q); v = smoothstep(.05, .25, q) * smoothstep(1., .85, q);
        gl_Position = projectionMatrix * viewMatrix * vec4(o, 1.); gl_PointSize = .115 * uH * projectionMatrix[1][1] / gl_Position.w; }`,
    fragmentShader: `varying float v; uniform float uA, uC; void main() { float d = length(gl_PointCoord - .5) * 2.; vec3 c = mix(vec3(.55, .3, .05), mix(vec3(1., .8, .3), vec3(1., .95, .6), uC), smoothstep(.85, .6, d)); gl_FragColor = vec4(c, smoothstep(1., .85, d) * v * uA); \n${SOMBRA}\n }`,
  }));
  pontos.onBeforeRender = (r) => { u.uH.value = r.domElement.height; };
  pontos.frustumCulled = aro.frustumCulled = false;
  pontos.renderOrder = 54;
  return { u, aro, pontos, solta: () => { for (const o of [aro, pontos]) { o.geometry.dispose(); o.material.dispose(); } } };
}

export const chamines: Jogo = { id: 'chamines', tipo: 'agilidade', abre: 1, natal: true, nome: 'Chaminés', foco: 14, icone: 'j_chamines', cria: (p) => new Entrega(p), objeto: figura };
/** Um presente de laço, para a barrinha. */
function figura(): THREE.Object3D {
  const o = new Obra();
  presente(o, 0, -0.45, 0, 1.15, 0.95, 1.05, 0, 0xc3303a, 0xf3b52e);
  const g = o.fecha();
  g.rotation.set(0.12, 0.5, 0);
  return g;
}

export class Entrega implements Partida {
  estado: 'chega' | 'voa' | 'festa' = 'chega';
  /** Presentes entregues, seguidos e na neve. */
  feitos = 0;
  seguidos = 0;
  erros = 0;
  readonly total: number;
  readonly rua: Casa[];
  /** Quanto o trenó já andou, e a rapidez dele agora. */
  andou = 0;
  vel: number;
  private t = 0;
  private lento = 1;
  private readonly vila = pegaVila();
  private readonly pacotes: Pacote[];
  private readonly mao: THREE.Mesh;
  private readonly mira = mira();
  private readonly flocos: Punhado;
  private readonly brilho: Punhado;
  private readonly touca: THREE.Mesh | null = null;
  private readonly banco: THREE.Group;
  /** As camadas de pelo dela, e quantas estavam ligadas antes. */
  private readonly pelo: THREE.SkinnedMesh[] = [];
  private camadas = 0;
  private poucas = 0;
  private readonly fazSombra: THREE.Object3D[] = [];
  /** Desde o toque (-1: com o presente na mão). */
  private gesto = -1;
  private guardou = false;
  private pulo = 1;
  private vento = 0;
  private soprou = 0;
  private sobe = 0;
  private naMira = 0;
  private altoMira = 3.6;
  private largura = 6;
  private altoLua = 0.5;
  private recuo = 20;
  private toques = 0;
  private passaram = 0;
  private falouEm = -9;
  private guizo = 1.5;
  /** Tempo de braços para cima, e quanto eles já subiram. */
  private contente = 0;
  private alegre = 0;
  private t0 = 0;
  private olhaPara = 0;
  private corNaMao = 0;
  private readonly antes: { sol: THREE.Color; ar: THREE.Color; chao: THREE.Color };
  private readonly ar: THREE.HemisphereLight;

  constructor(readonly p: Palco) {
    const { m, nivel, fase } = p;
    const { vila } = this;
    this.total = METAS[nivel][fase];
    this.vel = lerp(...(VEL[nivel] as [number, number]), fase / 11);
    p.meta(0, this.total);
    // noite: o quintal some, e a luz passa a ser a da lua
    terreiro().grupo.visible = false;
    this.ar = m.cena.children.find((o): o is THREE.HemisphereLight => (o as THREE.HemisphereLight).isHemisphereLight)!;
    this.antes = { sol: m.sol.color.clone(), ar: this.ar.color.clone(), chao: this.ar.groundColor.clone() };
    m.cena.background = null;
    m.cena.fog = new THREE.Fog(0x5b6bc0, 20, 60);
    m.cena.onBeforeRender = () => {
      m.sol.intensity = 1.5; m.sol.color.set(0xd2dbff);
      this.ar.intensity = 0.72; this.ar.color.set(0x9fb0ff); this.ar.groundColor.set(0x5f5c94);
      m.cena.environmentIntensity = 0.2;
    };
    vila.ceu.malha.visible = true;
    m.sol.position.set(-3.4, 8, 7.5); m.sol.target.position.set(0, 2.4, 0);
    p.grupo.add(vila.ceu.malha, vila.lua, vila.neve, ...vila.fundo, this.mira.aro, this.mira.pontos);

    // a rua: seis casas que se revezam
    this.rua = Array.from({ length: 6 }, () => new Casa(vila.material));
    let x = 2.3;
    this.rua.forEach((c) => { x = this.levanta(c, x); p.grupo.add(c.g); });

    this.flocos = new Punhado(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshLambertMaterial({ color: 0xf4f7ff, emissive: 0x8f9fd8, emissiveIntensity: 0.4 }), 44);
    this.brilho = new Punhado(new THREE.ShapeGeometry(estrela(5, 0.5), 3), new THREE.MeshBasicMaterial({ color: 0xffdc7a, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 30);
    p.grupo.add(this.flocos.malha, this.brilho.malha);

    // o trenó, com um degrauzinho atrás para ela
    const { noel } = vila;
    noel.g.visible = true;
    noel.g.scale.setScalar(TRENO);
    p.grupo.add(noel.g);
    const o = new Obra();
    o.cor(0x7a4a2c, 0.8, 'madeira', 0.1).cubo(0.66, 0.08, 0.74, ATRAS - 0.02, 0.09, 0, 0, 0, 0, 0.03);
    o.cor(0xf3b52e, 0.25, 'liso', 0.22);
    for (const l of [1, -1]) o.fio([[-0.9, 0.05, 0.34 * l], [ATRAS, 0.06, 0.36 * l], [ATRAS - 0.36, 0.12, 0.36 * l], [ATRAS - 0.44, 0.24, 0.36 * l]], 0.032, 20);
    this.banco = o.fecha();
    this.banco.traverse((q) => { q.castShadow = q.receiveShadow = false; });
    this.banco.position.set(-1.6, -0.75, 0);
    noel.g.add(this.banco);

    const { capi } = m;
    // aqui ela aparece pequena: poucas camadas de pelo bastam, e sem sombra o quadro fica leve
    capi.raiz.traverse((q) => { if ((q as THREE.SkinnedMesh).isSkinnedMesh) { if ((q as THREE.SkinnedMesh).geometry === capi.pele) this.pelo.push(q as THREE.SkinnedMesh); if (q.castShadow) { this.fazSombra.push(q); q.castShadow = false; } } });
    this.tosa();
    capi.raiz.scale.setScalar(escalaDela(capi, 0.5));
    capi.jeito = (q) => this.posa(q);
    // touquinha vermelha, se a criança não pôs outra coisa na cabeça dela
    if (!m.e.usa.cabeca) {
      this.touca = new THREE.Mesh(vila.gorro, vila.material);
      this.touca.castShadow = false;
      capi.topo.add(this.touca);
      capi.enfeita(false);
    }

    const pacote = (): Pacote => {
      const [a, b] = [new THREE.Mesh(vila.presentes[0], vila.material), new THREE.Mesh(vila.monte, vila.material)];
      a.visible = b.visible = false;
      p.grupo.add(a, b);
      return { m: a, monte: b, e: 'livre', t: 0, dura: 1, de: v3(), ate: v3(), casa: null, certo: false, gira: v3(), tomba: v3(), vy: 0, boca: 0 };
    };
    this.pacotes = Array.from({ length: 7 }, pacote);
    this.mao = new THREE.Mesh(vila.presentes[0], vila.material);
    p.grupo.add(this.mao);
    document.body.classList.add('no-ceu'); // o balão desce, para não tapar o trenó
    this.voa(0);
    if (p.primeira) diz(p, 'n_chamine'); else if (fase % 3 === 0) diz(p, 'ho');
    m.som.fx('guizos', 0.3);
  }

  /** Pelo leve enquanto joga; se o aparelho mudar de qualidade no meio, acerta de novo. */
  private tosa(): void {
    let n = 0;
    for (const q of this.pelo) if (q.visible) n++;
    if (n === this.poucas) return;
    this.camadas = n;
    this.p.m.capi.pelagem((this.poucas = Math.min(n, 2)));
  }

  /** Quanto cabe na tela; tela alta ganha mais céu do que chão. */
  vista() {
    const { l: L, a: A } = this.p.m.medida;
    const l = 5.3;
    const a = Math.max(8.7, l / (L / A));
    const de = v3(0, 0.17, 1);
    this.largura = (a * L) / A;
    const longe = a / 2 / Math.tan(THREE.MathUtils.degToRad(this.p.m.cam.fov / 2));
    this.recuo = longe;
    const f = this.p.m.cena.fog as THREE.Fog;
    [f.near, f.far] = [longe + 5, longe + 42];
    const y = 3.75 + (a - 9.2) * 0.36;
    this.altoLua = (ALTO + 0.4 + (a - 8.7) * 0.32 - y) / (a / 2);
    // o balão da fala fica logo embaixo do trenó, em qualquer tela
    balao().style.top = `${((y + a / 2 - ALTO + 1) / a) * A}px`;
    return { alvo: v3(0, y, 0), l, a, de };
  }

  /** Põe uma casa nova na rua, depois da borda `x`; devolve a borda dela. */
  private levanta(c: Casa, x: number): number {
    const { vila, p: { nivel, fase } } = this;
    const outras = this.rua ? this.rua.filter((o) => o !== c && o.planta).slice(-2).map((o) => o.planta) : [];
    const planta = um(vila.plantas.filter((q) => !outras.includes(q)));
    const vaga = um(planta.vagas);
    const alta = nivel === 2 ? um([0, 0.22, 0.45]) : nivel === 1 && fase > 5 ? um([0, 0.2]) : 0;
    const meio = x + VAO[nivel] + acaso(-0.12, 0.2) + planta.largura / 2;
    c.chamine.geometry = vila.cano(LARGA[nivel]);
    c.vira(planta, meio, vaga, planta.alto(vaga) + BOCA - 0.12 + alta);
    return meio + planta.largura / 2;
  }

  /* ---------- toque ---------- */
  dedo(tipo: string): void { if (tipo === 'desce') this.joga(); }
  /** Lugar da rua embaixo do alvo. */
  get ponto(): number { return this.andou + MIRA[this.p.nivel] + this.vento; }
  /** A chaminé mais perto do alvo. */
  private perto(x: number): Casa { return this.rua.reduce((a, b) => (Math.abs(b.xc - x) < Math.abs(a.xc - x) ? b : a)); }
  private get folga(): number { const { nivel } = this.p; return LARGA[nivel] / 2 + FOLGA[nivel]; }
  /** Segundos até a próxima chaminé sem presente chegar embaixo do alvo (para os testes). */
  get falta(): number { const d = this.rua.filter((c) => !c.feita).map((c) => c.xc - this.ponto).filter((q) => q > -this.folga * 0.8); return Math.min(...d) / Math.max(0.1, this.vel * this.lento); }
  joga(): void {
    if (this.estado !== 'voa') return;
    if (this.gesto >= 0) { this.guardou = this.gesto > 0.25; return; }
    this.gesto = 0;
    this.toques++;
    this.guardou = false;
    this.p.m.som.fx('vupt', 0.22, 1.15);
    // o lugar é o da hora do toque, e não muda mais
    const x = this.ponto;
    const c = this.perto(x);
    const q = this.pacotes.find((o) => o.e === 'livre') ?? this.pacotes.filter((o) => o.e === 'fica').sort((a, b) => b.t - a.t)[0];
    if (!q) return;
    const certo = Math.abs(x - c.xc) < this.folga;
    const casa = certo ? c : this.rua.find((o) => Math.abs(x - o.x) < o.planta.largura / 2 + 0.05) ?? null;
    Object.assign(q, { e: 'cai', t: -SOLTA, casa, certo });
    q.m.geometry = this.mao.geometry;
    const boca = LARGA[this.p.nivel] / 2;
    if (certo) {
      q.boca = c.boca;
      q.ate.set(c.xc + clamp(x - c.xc, -boca + 0.3, boca - 0.3), c.boca + 0.02, 0);
      if (!c.feita) c.feita = true; else q.boca = 0;
    } else if (casa) {
      // encostou na chaminé: cai do ladinho dela
      let l = x - casa.x;
      const v = casa.xc - casa.x;
      if (Math.abs(l - v) < boca + 0.28) l = v + Math.sign(l - v) * (boca + 0.28);
      // entre a cumeeira e a chaminé, escorrega para o outro lado
      const b0 = casa.planta.beira(l);
      if (b0.rz && l * v > 0 && Math.abs(l) < Math.abs(v)) l = -Math.sign(v) * 0.12;
      q.ate.set(casa.x + l, casa.planta.alto(l), 0);
    } else q.ate.set(x, 0.1, 0.85);
    this.olhaPara = 1;
  }

  /* ---------- quadro ---------- */
  passo(dt: number): number {
    const { p, vila } = this;
    const { m, nivel } = p;
    this.t += dt;
    this.tosa();
    if (this.estado === 'chega' && this.t > 1.15) this.estado = 'voa';
    const fim = this.estado === 'festa';

    // na primeira vez o trenó espera em cima da chaminé até a criança tocar
    const alvo = this.perto(this.ponto);
    const boa = !alvo.feita && Math.abs(alvo.xc - this.ponto) < this.folga;
    const ensina = this.estado === 'voa' && this.gesto < 0 && ((p.primeira && this.feitos < 2) || (nivel === 0 && this.passaram > 1)) && boa && alvo.xc - this.ponto < this.folga * 0.55;
    this.lento += ((ensina ? 0.16 : fim ? 0.75 : 1) - this.lento) * puxa(dt, ensina ? 7 : 3);
    if (ensina) p.mao(v3(alvo.xc - this.andou + 0.12, alvo.boca - 0.75, 0.6)); else p.mao(null);

    const anda = this.vel * this.lento * suave(-0.2, 1.1, this.t) * dt;
    this.andou += anda;
    this.soprou += anda;
    if (nivel === 2) {
      const forca = 0.2 + p.fase * 0.014;
      const novo = Math.sin(this.t * 0.85) * forca;
      this.soprou -= (novo - this.vento) * 2.2 + Math.cos(this.t * 0.85) * dt * 0.4;
      this.vento = novo;
    }
    this.rolaRua(dt);
    this.voa(dt);
    this.miraNoAlvo(dt, boa);
    this.gestos(dt);
    for (const q of this.pacotes) if (q.e !== 'livre') this.leva(q, dt);
    this.flocos.passo(dt, anda);
    this.brilho.passo(dt, anda);

    if ((this.guizo -= dt) < 0) { this.guizo = acaso(5, 8); m.som.fx('guizos', 0.1, acaso(0.95, 1.05)); }
    if (nivel === 2 && Math.floor(this.t / 9) !== Math.floor((this.t - dt) / 9)) m.som.fx('sopro', 0.1, 0.8);
    if (fim) this.festeja(dt);
    this.contente -= dt;
    this.alegre += (+(this.contente > 0 && this.gesto < 0) - this.alegre) * puxa(dt, 7);
    this.olhaPara = Math.max(0, this.olhaPara - dt * 1.4);
    const o = suave(0, 0.5, this.olhaPara);
    p.olhar.set(lerp(-0.16, 0.45, o), lerp(0.04, -0.55, o));
    (vila.neve.material as THREE.ShaderMaterial).uniforms.uT.value = this.t;
    return 0;
  }

  /** As casas passam e, quando saem, voltam diferentes no fim da fila; o fundo se repete. */
  private rolaRua(dt: number): void {
    const { rua, vila, p } = this;
    const borda = this.largura / 2 + 0.9;
    for (const c of rua) c.passo(dt, this.andou);
    const c = rua[0];
    if (c.x + c.planta.largura / 2 - this.andou < -borda) {
      if (!c.feita && this.toques === 0) this.passaram++; else if (c.feita) this.passaram = 0;
      for (const q of this.pacotes) if (q.casa === c && q.e !== 'livre') { q.e = 'livre'; q.m.visible = q.monte.visible = false; }
      const u = rua[rua.length - 1];
      rua.push(rua.shift()!);
      this.levanta(c, u.x + u.planta.largura / 2);
      c.passo(0, this.andou);
    }
    const cam = p.m.cam;
    vila.passa(this.andou % PEDACO, (this.largura / 2) * (1 + 17 / this.recuo) + 0.8, this.largura * 1.75);
    const u = (vila.neve.material as THREE.ShaderMaterial).uniforms;
    u.uX.value = this.soprou;
    u.uL.value = Math.max(9, this.largura * 1.5);
    // a lua fica sempre no mesmo canto do céu, grande, atrás do trenó
    const lua = vila.lua;
    const D = 46;
    lua.position.set(-0.3, this.altoLua, 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(D).add(cam.position);
    lua.quaternion.copy(cam.quaternion);
    const alto = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * D;
    lua.scale.setScalar(Math.min(alto * cam.aspect * 0.4, alto * 0.24) * 2.4);
  }

  /** O trenó balança no ar, entra ligeiro no começo e sobe no fim. */
  private voa(dt: number): void {
    const { noel } = this.vila;
    const { capi } = this.p.m;
    const t = this.t;
    const chega = 1 - suave(0, 1.25, t);
    const g = noel.g;
    // cada presente jogado balança o trenó um pouquinho
    const coice = this.gesto >= 0 ? Math.exp(-this.gesto * 5) * Math.sin(this.gesto * 13) : 0;
    g.position.set(0.52 - chega * chega * 6.5, ALTO + Math.sin(t * 1.5) * 0.09 - chega * 0.6 + this.sobe + coice * 0.05, 0);
    g.rotation.set(0, 0.16, 0.035 + Math.sin(t * 1.5 + 0.9) * 0.022 + chega * 0.14 + this.sobe * 0.1 + coice * 0.025);
    noel.galopa(dt);
    g.updateMatrixWorld(true);
    capi.raiz.position.set(ATRAS - 1.6, 0.145 - 0.75, 0.03).applyMatrix4(g.matrixWorld);
    capi.raiz.rotation.set(0, 0.42, g.rotation.z * 0.8);
  }

  /** O alvo pousa macio no telhado, ou na boca da chaminé. */
  private miraNoAlvo(dt: number, boa: boolean): void {
    const { u, aro, pontos } = this.mira;
    const { nivel } = this.p;
    const x = this.ponto;
    const c = this.rua.find((q) => Math.abs(x - q.x) < q.planta.largura / 2);
    const naBoca = c && Math.abs(x - c.xc) < LARGA[nivel] / 2 + 0.12;
    const alto = !c ? 0.35 : naBoca ? c.boca + 0.04 : c.planta.alto(x - c.x) + 0.02;
    this.altoMira += (alto - this.altoMira) * puxa(dt, 13);
    this.naMira += (+boa - this.naMira) * puxa(dt, 14);
    const liga = this.estado === 'voa' ? [1, 0.95, 0.85][nivel] : 0;
    u.uA.value += (liga * (this.gesto >= 0 && this.gesto < PEGA ? 0.35 : 1) - u.uA.value) * puxa(dt, 9);
    u.uC.value = this.naMira;
    u.uT.value = this.t;
    const r = LARGA[nivel] * [0.62, 0.6, 0.6][nivel] * (1 + this.naMira * (0.1 + 0.05 * Math.sin(this.t * 9)));
    aro.position.set(x - this.andou, this.altoMira, 0.1);
    aro.scale.set(r * 1.35, r * 0.6, 1);
    u.b.value.copy(aro.position);
    u.a.value.copy(this.mao.position);
    pontos.visible = nivel < 2 && u.uA.value > 0.02;
    aro.visible = u.uA.value > 0.02;
  }

  /** Pega impulso, joga com as duas mãos e pega outro presente. */
  private posa(q: Pose): void {
    const g = this.gesto;
    const antes = g < 0 ? 0 : suave(0, 0.1, g) * (1 - suave(0.11, 0.2, g));
    const vai = g < 0 ? 0 : suave(0.1, 0.2, g) * (1 - suave(0.28, 0.5, g));
    const f = this.alegre;
    const balanca = Math.sin(this.t * 7) * f;
    q.cala(1);
    for (const l of [1, -1] as const) {
      q.braco(l, lerp(0.02 + antes * 1.1 - vai * 0.1, 1.45 + balanca * 0.14 * l, f), lerp(0.5 + antes * 0.2 + vai * 0.9, 0.15, f), lerp(0.75 - antes * 0.4 - vai * 0.6, 0.1, f));
      q.mao(l, 0.25 + antes * 0.3 - vai * 0.4, 0.15);
    }
    q.gira('peito', -0.16 * antes + 0.3 * vai, 0, 0.05 * balanca);
    q.gira('cabeca', -0.05 * antes + 0.1 * vai, 0, Math.sin(this.t * 1.5) * 0.05 + balanca * 0.06);
    q.gira('corpo', 0, 0, Math.sin(this.t * 1.5 + 0.6) * 0.03);
    q.move('qy', -0.05 * antes + 0.03 * vai + Math.abs(balanca) * 0.05);
  }
  private readonly m1 = v3();
  private readonly m2 = v3();
  private gestos(dt: number): void {
    const { capi } = this.p.m;
    capi.raiz.updateMatrixWorld(true);
    capi.pontoMao(1, this.m1);
    capi.pontoMao(-1, this.m2);
    this.mao.position.addVectors(this.m1, this.m2).multiplyScalar(0.5);
    const g = capi.raiz.rotation.y;
    // o presente vai na frente da barriga e do focinho, nunca por dentro
    const [sx, cz, p] = [Math.sin(g), Math.cos(g), capi.raiz.position], s = capi.raiz.scale.x * capi.tamanho;
    const falta = Math.max(0.1, 0.72 * s + 0.16 - (this.mao.position.x - p.x) * sx - (this.mao.position.z - p.z) * cz);
    this.mao.position.x += sx * falta; this.mao.position.z += cz * falta;
    this.mao.position.y -= 0.2;
    this.mao.rotation.set(0, g, 0);
    const antes = this.gesto;
    if (this.gesto >= 0) {
      this.gesto += dt;
      if (antes < PEGA && this.gesto >= PEGA) { this.corNaMao = (this.corNaMao + 1 + Math.floor(Math.random() * 3)) % this.vila.presentes.length; this.mao.geometry = this.vila.presentes[this.corNaMao]; }
      if (this.gesto > PEGA + 0.1) { this.gesto = -1; if (this.guardou) this.joga(); }
    }
    // o presente novo sai do saco crescendo, com um pulinho
    const k = this.gesto < 0 ? 1 : this.gesto < SOLTA ? 1 : suave(PEGA, PEGA + 0.1, this.gesto);
    this.pulo += ((this.gesto < 0 ? 1 : k) - this.pulo) * puxa(dt, 16);
    this.mao.visible = (this.gesto < SOLTA || this.gesto >= PEGA) && this.alegre < 0.5;
    this.mao.scale.setScalar(NA_MAO * (this.gesto >= SOLTA || this.gesto < 0 ? Math.max(0.02, this.gesto < 0 ? 0.6 + 0.4 * this.pulo : k * 0.8) : 1));
  }

  /* ---------- presente ---------- */
  private leva(q: Pacote, dt: number): void {
    const { andou } = this;
    const { nivel } = this.p;
    q.t += dt;
    const o = q.m;
    if (q.e === 'cai') {
      if (q.t < 0) return;
      if (!o.visible) {
        // sai das mãos dela com um pulinho, no embalo do trenó
        o.visible = true;
        q.de.copy(this.mao.position); q.de.x += andou;
        q.vy = 1.25;
        const [h, G] = [q.de.y - q.ate.y, PESO[nivel]];
        q.dura = (q.vy + Math.sqrt(q.vy * q.vy + 2 * G * h)) / G;
        q.gira.set(acaso(-0.5, 0.5), acaso(-2.5, 2.5), um([-1, 1]) * acaso(0.35, 0.7));
      }
      const u = Math.min(1, q.t / q.dura);
      const e = 1 - (1 - Math.min(1, u / 0.86)) ** 2;
      o.position.set(lerp(q.de.x, q.ate.x, e) - andou, q.de.y + q.vy * q.t - (PESO[nivel] * q.t * q.t) / 2, lerp(q.de.z, q.ate.z, suave(0.25, 0.9, u)) + Math.sin(u * Math.PI) * 0.42);
      // vira no ar e chega de pé
      const g = Math.sin(u * Math.PI);
      o.rotation.set(q.gira.x * g, 0.25 + q.gira.y * (1 - u), q.gira.z * g);
      const s = lerp(NA_MAO, CAINDO, suave(0, 0.4, u));
      const v = Math.min(0.12, u * u * 0.14);
      o.scale.set(s * (1 - v), s * (1 + v), s * (1 - v));
      if (u >= 1) this.chegou(q);
    } else if (q.e === 'entra') {
      const u = q.t / 0.17;
      o.position.set(q.ate.x - andou, q.ate.y - u * 0.62, 0);
      o.scale.setScalar(CAINDO * (1 - 0.3 * u));
      if (u >= 1) { q.e = 'livre'; o.visible = false; this.entregou(q); }
    } else if (q.e === 'desliza') {
      // escorrega na neve fofa, cada vez mais ligeiro, e afunda no montinho
      const u = Math.min(1, q.t / q.dura);
      const e = u * u * (1.6 - 0.6 * u);
      o.position.lerpVectors(q.de, q.ate, e); o.position.x -= andou;
      const a = suave(0, 0.3, u);
      o.rotation.set(q.tomba.x * a, 0.25 + q.gira.y * 0.18 * e, q.tomba.z * a);
      const am = Math.exp(-q.t * 9) * Math.cos(q.t * 26) * 0.2;
      o.scale.set(CAINDO * (1 + am), CAINDO * (1 - am), CAINDO * (1 + am));
      if (u < 1 && Math.random() < dt * 26) this.flocos.solta(o.position.x + acaso(-0.15, 0.15), o.position.y + 0.05, o.position.z + 0.1, acaso(-0.4, 0.4), acaso(0.4, 0.9), 0.3, acaso(0.025, 0.05), 0.4, 3);
      if (u >= 1) { q.e = 'fica'; q.t = 0; this.puff(o.position.x, o.position.y, o.position.z + 0.15, 9, 0.8); this.p.m.som.fx('mole2', 0.2, 1.2); }
    } else if (q.e === 'fica') {
      const m = Math.exp(-q.t * 6) * Math.cos(q.t * 17);
      o.position.set(q.ate.x - andou, q.ate.y - 0.05 * (1 - m), q.ate.z);
      o.scale.set(CAINDO * (1 + m * 0.12), CAINDO * (1 - m * 0.16), CAINDO * (1 + m * 0.12));
      q.monte.visible = true;
      q.monte.position.set(o.position.x, q.ate.y - 0.03, q.ate.z + 0.1);
      q.monte.scale.setScalar(0.52 * (1 - m * 0.9 * Math.exp(-q.t * 3)));
      if (o.position.x < -this.largura / 2 - 1.2) { q.e = 'livre'; o.visible = q.monte.visible = false; }
    }
  }
  private chegou(q: Pacote): void {
    const { som } = this.p.m;
    q.t = 0;
    if (q.certo) { q.e = 'entra'; return; }
    this.erros++;
    this.seguidos = 0;
    q.e = 'desliza';
    q.de.copy(q.ate);
    som.fx('plof', 0.16, 0.9);
    if (q.casa) {
      const b = q.casa.planta.beira(q.ate.x - q.casa.x);
      q.ate.set(q.casa.x + b.x, b.y, b.z);
      q.tomba.set(b.rx, 0, b.rz);
      q.dura = 0.62;
    } else { q.tomba.set(0, 0, 0.1); q.ate.z += 0.12; q.dura = 0.12; }
    this.puff(q.de.x - this.andou, q.de.y + 0.05, q.de.z + 0.2, 8, 0.7);
    if (this.erros % 3 === 1 || this.p.primeira) this.conta('n_quase', 6);
  }
  private entregou(q: Pacote): void {
    const { p, vila } = this;
    const { m, nivel } = p;
    const c = q.casa!;
    const x = c.xc - this.andou;
    c.engole(q.boca ? 3.6 : 2);
    this.puff(x, c.boca + 0.05, 0.1, 13, 1);
    m.som.fx('plof', 0.2, 1.15);
    if (!q.boca) return; // a casa já tinha ganhado o dela
    this.feitos++;
    this.seguidos++;
    this.passaram = 0;
    p.meta(this.feitos, this.total);
    c.acende(0.12);
    for (let i = 0; i < 9; i++) { const a = acaso(0.3, 2.84); this.brilho.solta(x, c.boca + 0.1, 0.35, Math.cos(a) * acaso(0.6, 1.5) - this.vel * 0.3, Math.sin(a) * acaso(1.2, 2.3), 0.3, acaso(0.05, 0.1), acaso(0.6, 1), 2); }
    m.som.sino(NOTAS[Math.min(NOTAS.length - 1, this.seguidos - 1)]);
    const j = c.planta;
    m.solta('coracao', v3(c.x - this.andou - j.vagas[0] * 0.2, 2.1, 1.75), 0.17, v3(-this.vel * 0.75, 0.95, 0), 1.5, 0);
    vila.noel.acena(1.1);
    // na mosca vale mais, e a sequência também
    const mosca = Math.abs(q.ate.x - c.xc) < 0.1 + 0.03 * (2 - nivel);
    const extra = this.seguidos >= 3 ? Math.min(10, (this.seguidos - 1) * 2) : 0;
    p.ganha(10 + (mosca ? 5 : 0) + extra, v3(x, c.boca + 0.35, 0.3), extra ? '#ffe08a' : '');
    if (this.seguidos % 3 === 0 && this.feitos < this.total) {
      p.letreiro(`${this.seguidos} seguidos!`, v3(0, ALTO - 1.25, 0.5), '#ffe08a');
      m.som.brilho();
      this.contente = 0.9;
      this.conta('n_boa', 9);
    }
    if (this.feitos >= this.total) { this.estado = 'festa'; this.t0 = this.t; this.contente = 9; vila.noel.acena(5); m.som.fx('guizos', 0.35); m.som.festa(); this.falouEm = -9; this.conta('n_fim', 0); }
  }
  /** Papai Noel fala pouco: só de vez em quando. */
  private conta(id: string, espera: number): void { if (this.t - this.falouEm < espera) return; this.falouEm = this.t; diz(this.p, id); }
  private puff(x: number, y: number, z: number, n: number, f: number): void {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + acaso(-0.2, 0.2); this.flocos.solta(x + Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.1, Math.cos(a) * acaso(0.5, 1.1) * f, acaso(0.7, 1.7) * f, Math.sin(a) * 0.5 * f, acaso(0.05, 0.12) * (0.6 + f * 0.4), acaso(0.45, 0.8), 2.6); }
  }
  /** Tudo entregue: o trenó sobe, eles acenam e chovem estrelinhas. */
  private festeja(dt: number): void {
    const t = this.t - this.t0;
    this.sobe += (suave(0.2, 1.8, t) * 0.55 - this.sobe) * puxa(dt, 4);
    if (Math.random() < dt * 16) this.brilho.solta(acaso(-2.2, 1.4), ALTO + acaso(0.2, 1.5), 0.6, acaso(-0.5, 0.2), acaso(-0.2, 0.7), 0, acaso(0.05, 0.11), acaso(0.7, 1.2), 1.4);
    if (t > 2.7) { const [a, b] = CAPRICHO[this.p.nivel]; this.p.fim(this.erros <= a ? 3 : this.erros <= b ? 2 : 1); }
  }

  acaba(): void {
    const { m } = this.p;
    const { capi, cena, sol } = m;
    document.body.classList.remove('no-ceu');
    balao().style.top = '';
    terreiro().grupo.visible = true;
    cena.onBeforeRender = () => {};
    sol.color.copy(this.antes.sol);
    this.ar.color.copy(this.antes.ar); this.ar.groundColor.copy(this.antes.chao);
    capi.pelagem(this.camadas);
    this.fazSombra.forEach((q) => { q.castShadow = true; });
    if (this.touca) { this.touca.removeFromParent(); capi.enfeita(!m.e.usa.cabeca); }
    this.vila.noel.g.remove(this.banco);
    (this.banco.children[0] as THREE.Mesh).geometry.dispose();
    this.flocos.solto(); this.brilho.solto(); this.mira.solta();
    this.rua.forEach((c) => c.solta());
    this.p.grupo.clear();
    largaVila();
  }
}
