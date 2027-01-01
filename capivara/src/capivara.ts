import * as THREE from 'three';
import { baixa } from './baixa';
import { envolve, frenteDe } from './medidas';
import { economia } from './leve/economia';
import { Tosa } from './leve/leves';
import { DURA, Movimento, SALTO, type Ato, type Fazendo, type Pose } from './movimento';
export type { Ato, Pose } from './movimento';

export type Especie = 'capi' | 'ovelha' | 'coelho' | 'leao' | 'jumento' | 'tartaruga';
interface Traco { camadas: number; pelo: number; fio: number; nariz: 'capi' | 'bolinha' | 'fendas'; corNariz: number; orelha: [number, number, number]; olho: [number, number] }
const TRACOS: Record<Especie, Traco> = {
  capi: { camadas: 15, pelo: 0.05, fio: 78, nariz: 'capi', corNariz: 0x2b1712, orelha: [0.32, 1.72, -0.08], olho: [0.285, 1.475] },
  ovelha: { camadas: 10, pelo: 0.075, fio: 40, nariz: 'bolinha', corNariz: 0xb9675c, orelha: [0.42, 1.6, -0.04], olho: [0.25, 1.46] },
  coelho: { camadas: 10, pelo: 0.05, fio: 74, nariz: 'bolinha', corNariz: 0xf27f97, orelha: [0.18, 1.8, -0.08], olho: [0.25, 1.47] },
  leao: { camadas: 10, pelo: 0.06, fio: 62, nariz: 'bolinha', corNariz: 0x6b3420, orelha: [0.36, 1.72, 0.02], olho: [0.25, 1.48] },
  jumento: { camadas: 10, pelo: 0.042, fio: 80, nariz: 'fendas', corNariz: 0x4a3735, orelha: [0.28, 1.76, -0.1], olho: [0.27, 1.5] },
  tartaruga: { camadas: 1, pelo: 0, fio: 80, nariz: 'fendas', corNariz: 0x4d6b35, orelha: [0.3, 1.7, -0.1], olho: [0.265, 1.485] },
};
/** Onde o pano cobre o corpo. uCorte: até onde vai a manga, altura da barra, abertura da frente; uGola: fundura, largura e jeito da gola. */
export const PANO = /* glsl */ `
  uniform vec4 uCorte; uniform vec3 uGola;
  float noBraco(vec3 p){ return dot(vec3(abs(p.x), p.yz) - vec3(0.5, 0.93, 0.12), vec3(0.79, -0.496, 0.364)); }
  // distância até a beirada: positiva dentro do pano, negativa fora
  float panoD(vec3 p, vec3 z){
    float k = clamp(1.0 - abs(p.x) / uGola.y, 0.0, 1.0); k = uGola.z < 0.5 ? k : uGola.z < 1.5 ? sqrt(1.0 - (1.0 - k) * (1.0 - k)) : smoothstep(0.0, 0.14, k);
    float gola = mix(1.015 - 0.05 * smoothstep(0.0, 0.4, p.z) - uGola.x * k * smoothstep(0.1, 0.34, p.z), 1.14, smoothstep(0.36, 0.44, abs(p.x)));
    float d = min(p.y - uCorte.y, gola - p.y);
    if (uCorte.z > 0.0 && p.z > 0.0) d = min(d, abs(p.x) - uCorte.z - 0.05 * smoothstep(0.5, 0.33, p.y));
    if (z.x > 0.4) d = uCorte.x - noBraco(p);
    if (uCorte.x < 0.05) d = min(d, (0.42 - z.x) * 0.3);
    return min(d, min((0.62 - z.y) * 0.3, (0.45 - z.z) * 0.3)); }`;
/** Engorda (até 1) ou emagrece (até -1): barriga, costas e bochechas. */
export const CORPO = /* glsl */ `
  vec3 gordo(vec3 p, vec3 z, float w){ float g = w * (w > 0.0 ? 0.36 : 0.24);
    float meio = exp(-pow((p.y - 0.58) / 0.34, 2.0)) * (1.0 - clamp(z.x + z.y, 0.0, 1.0));
    float rosto = z.y * exp(-pow((p.y - 1.22) / 0.2, 2.0)) * smoothstep(0.2, 0.46, abs(p.x));
    return vec3(p.x * g * (meio + 0.42 * rosto), 0.0, p.z * g * meio + g * 0.24 * meio * smoothstep(0.05, 0.4, p.z)); }`;
/** Bebê, jovem e adulta: tamanho do corpo, da cabeça, dos olhos e dos bracinhos. */
const IDADES = [[0.7, 1.32, 1.2, 0.84], [0.86, 1.14, 1.09, 0.94], [1, 1, 1, 1]];
export const PAIS = [-1, 8, 1, 1, 8, 8, 0, 0, 0, 4, 5];
/** Onde cada osso gira (corpo, cabeça, orelhas, braços, pernas, peito e antebraços). */
export const PIVOS = [[0, 0, 0], [0, 1.0, -0.05], [0.32, 1.72, -0.08], [-0.32, 1.72, -0.08], [0.5, 0.93, 0.12], [-0.5, 0.93, 0.12], [0.3, 0.25, 0.1], [-0.3, 0.25, 0.1], [0, 0.36, 0], [0.77, 0.76, 0.244], [-0.77, 0.76, 0.244]];

export type Humor = 'normal' | 'feliz' | 'triste' | 'dormindo';

/** A capivara: corpo com pelo em camadas, olhos que piscam, boca que abre e movimentos feitos por ossos. */
export class Capivara {
  readonly raiz = Object.assign(new THREE.Group(), { name: 'gente' });
  /** Quanto ela sobe ou recua para sentar num veículo. */
  readonly assento = new THREE.Vector3();
  /** 0 a 1: rindo alto no parquinho (boca aberta e olhinhos fechados). */
  rindo = 0;
  /** De joelhos, para orar no pé da cama. */
  joelhos = false;
  /** O sentimento que aparece no corpo e no rosto. */
  sente: '' | 'medo' | 'raiva' | 'tristeza' = '';
  /** As bochechas enchem (até 1) e chupam (abaixo de 0) enquanto o bebê mama. */
  bochecha = 0;
  /** Enche o peito de ar (0 a 1), no exercício de respirar. */
  respiro = 0;
  /** Bem quietinha, olhando para a frente, enquanto a criança passa a maquiagem. */
  quieta = false;
  /** Olhinhos fechados de carinho, sorrindo (no abraço). */
  fechaOlhos = false;
  readonly topo = new THREE.Group();
  readonly olhosAcessorio = new THREE.Group();
  humor: Humor = 'normal';
  /** 0..1: quanto está suja, molhada. */
  sujeira = 0;
  molhado = 0;
  /** Cara de emburrada ou de preocupada, por cima do humor. */
  careta: '' | 'bravo' | 'aflito' = '';
  /** Para onde olha (-1..1). */
  readonly olhar = new THREE.Vector2();
  /** 0 bebê, 1 jovem, 2 adulta. Muda aos poucos. */
  idade = 2;
  /** -1 magrinha, 0 no ponto, 1 bem gordinha. */
  peso = 0;
  private idadeVista = 2;
  private pesoVisto = 0;
  private treme = 0;
  corpo!: THREE.SkinnedMesh;
  private readonly tr: Traco;
  private readonly pivos: number[][];
  private camadas: THREE.SkinnedMesh[] = [];
  private tosa: Tosa | null = null;
  private geo!: THREE.BufferGeometry;
  private esq!: THREE.Skeleton;

  private ossos: THREE.Bone[] = [];
  private uni = { uSujo: { value: 0 }, uMolhado: { value: 0 }, uPelo: { value: 0.05 }, uFio: { value: 78 }, uVeste: { value: 0 }, uPeso: { value: 0 }, uBoch: { value: 0 }, uEnjoo: { value: 0 }, uMal: { value: new THREE.Vector2() }, uCorte: { value: new THREE.Vector4(0.27, 0.33, 0, 0) }, uGola: { value: new THREE.Vector3(0.02, 0.3, 1) }, uCobre: { value: new THREE.Vector4(9, 0, 0, 0) }, uMaq: { value: null as THREE.Texture | null }, uMaqL: { value: 0 } };
  private parada!: THREE.Mesh;
  private labios!: THREE.Mesh;
  private olhos: THREE.Group[] = [];
  private fechados: THREE.Mesh[] = [];
  private sorriso!: THREE.Mesh;
  private bico!: THREE.Mesh;
  private boca!: THREE.Group;
  private sobrancelhas: THREE.Group[] = [];
  private readonly laco = laco(0xff4f8a, 0xd92b62);
  private readonly gravata = laco(0x2f8fe8, 0x1d67b8);
  private semChapeu = true;
  private semCamisa = true;
  private t = 0;
  private piscar = 2;
  private mastigando = 0;
  private abrindo = 0;
  private salto = -1;
  private mov = new Movimento();
  private fazendo: Fazendo = { olharX: 0, olharY: 0, andando: 0, triste: 0, dorme: 0, feliz: 0, reza: 0, joelho: 0, medo: 0, raiva: 0, carinho: 0, aceno: 0, recusa: 0, fala: 0, mastiga: 0, pede: 0, sentada: 0, ato: null, salto: -1, tam: 1 };
  private pula = false;
  private antes = new THREE.Vector2();
  private pes = { peE: new THREE.Vector3(), peD: new THREE.Vector3() };
  private ato: { nome: Ato; t: number } | null = null;
  private cilios: THREE.Object3D[] = [];
  private corNormal!: THREE.BufferAttribute;
  private falando = 0;
  private orando = 0;
  private carinho = 0;
  private aceno = 0;
  private recusa = 0;
  private bocaAberta = 0;
  private olhoFechado = 0;

  constructor(readonly especie: Especie = 'capi') {
    this.tr = TRACOS[especie];
    this.mov.quem = especie;
    const [x, y, z] = this.tr.orelha;
    this.pivos = PIVOS.map((p, i) => (i === 2 ? [x, y, z] : i === 3 ? [-x, y, z] : p));
    this.uni.uPelo.value = this.tr.pelo;
    this.uni.uFio.value = this.tr.fio;
  }

  async carregar(url: string): Promise<void> {
    const buf = await baixa(url);
    const n = new DataView(buf).getUint32(0, true);
    const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Record<string, [number, number]>;
    const f = (k: string) => new Float32Array(buf.slice(4 + n + h[k][0], 4 + n + h[k][0] + h[k][1] * 4));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(f('pos'), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(f('nor'), 3));
    g.setAttribute('color', new THREE.BufferAttribute(f('cor'), 3));
    g.setAttribute('aPelo', new THREE.BufferAttribute(f('pelo'), 1));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(buf.slice(4 + n + h.osso[0], 4 + n + h.osso[0] + h.osso[1] * 2)), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(f('peso'), 4));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf.slice(4 + n + h.ind[0], 4 + n + h.ind[0] + h.ind[1] * 4)), 1));

    const osso = g.getAttribute('skinIndex');
    const peso = g.getAttribute('skinWeight');
    const zona = new Float32Array(osso.count * 3); // quanto é braço, cabeça e perna
    for (let i = 0; i < osso.count; i++) for (let k = 0; k < 4; k++) {
      const b = osso.getComponent(i, k);
      const w = peso.getComponent(i, k);
      if (b === 4 || b === 5) zona[i * 3] += w;
      else if (b >= 1 && b <= 3) zona[i * 3 + 1] += w;
      else if (b >= 6) zona[i * 3 + 2] += w;
    }
    g.setAttribute('aZona', new THREE.BufferAttribute(zona, 3));
    dobra(g);
    this.geo = g;
    this.corNormal = g.getAttribute('color') as THREE.BufferAttribute;

    this.ossos = PIVOS.map(() => new THREE.Bone());
    this.ossos.forEach((b, i) => {
      const p = PAIS[i];
      const o = p >= 0 ? this.pivos[p] : [0, 0, 0];
      b.position.set(this.pivos[i][0] - o[0], this.pivos[i][1] - o[1], this.pivos[i][2] - o[2]);
      if (p >= 0) this.ossos[p].add(b);
    });
    this.raiz.add(this.ossos[0]);
    this.pes.peE.copy(this.ossos[6].position);
    this.pes.peD.copy(this.ossos[7].position);
    this.raiz.updateMatrixWorld(true);
    const esq = (this.esq = new THREE.Skeleton(this.ossos));

    // medidas da superfície para encaixar olhos, nariz e boca (malha parada, antes dos ossos)
    const molde = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    this.parada = molde;
    const frente = frenteDe(g);

    for (let i = 0; i < this.tr.camadas; i++) {
      const m = new THREE.SkinnedMesh(g, Capivara.pelo(i / Math.max(1, this.tr.camadas - 1), this.uni));
      m.bind(esq, new THREE.Matrix4());
      m.frustumCulled = false;
      m.castShadow = i === 0;
      m.receiveShadow = true;
      m.renderOrder = i;
      envolve(m);
      this.raiz.add(m);
      this.camadas.push(m);
      if (i === 0) this.corpo = m;
      if (this.especie === 'tartaruga') (m.material as THREE.MeshStandardMaterial).roughness = 0.62;
    }
    this.tosa = new Tosa(url.split('/').pop()!.replace('.bin', ''), g, this.camadas);
    // fecha a sola: a malha é aberta embaixo e aparecia vazada quando ela deita
    const sola = new THREE.Mesh(new THREE.CircleGeometry(0.44, 28), new THREE.MeshStandardMaterial({ color: this.especie === 'capi' ? 0x5a3520 : this.tr.corNariz, roughness: 1 }));
    sola.rotation.x = Math.PI / 2;
    sola.position.set(0, 0.03, 0.02);
    this.ossos[0].add(sola);
    this.rosto(frente);
  }

  /** Troca a cor do pelo ('' = caramelo). */
  async pintar(cor: string): Promise<void> {
    if (!cor) { this.geo.setAttribute('color', this.corNormal); return; }
    const b = new Uint8Array(await baixa(`./modelos/cor_${cor}.bin`));
    if (b.length !== this.corNormal.count * 3) return;
    this.geo.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(b, (v) => (v / 255) ** 2), 3));
  }

  /** Menina: cílios, sobrancelha fininha e laço rosa. Menino: sobrancelha grossa, topete arrepiado e gravatinha azul. */
  set menina(sim: boolean) {
    this.cilios.forEach((c) => { c.visible = sim; });
    this.sobrancelhas.forEach((s) => s.children.forEach((c, i) => { c.visible = (i === 0) === sim; }));
    [this.laco, this.gravata].forEach((o, i) => { o.userData.dela = (i === 0) === sim; });
    this.enfeita();
  }
  /** O laço sai quando ela põe chapéu, e a gravatinha sai com a camiseta. */
  enfeita(chapeu = this.semChapeu, camisa = this.semCamisa): void {
    [this.semChapeu, this.semCamisa] = [chapeu, camisa];
    this.laco.visible = !!this.laco.userData.dela && chapeu;
    this.gravata.visible = !!this.gravata.userData.dela && camisa;
  }

  agir(nome: Ato): void { if (!this.quieta && this.orando <= 0 && (!this.ato || (nome === 'gira' && this.ato.nome !== 'gira'))) this.ato = { nome, t: 0 }; }
  get agindo(): boolean { return this.ato !== null; }

  /** Uma camada do pelo (0 = pele). O filhotinho usa a mesma. */
  static pelo(u: number, uni: Record<string, { value: unknown }>): THREE.Material {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, alphaToCoverage: true });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni, { uL: { value: u } });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aPelo; attribute vec3 aZona; uniform float uL, uMolhado, uPelo, uVeste, uPeso, uBoch; uniform vec4 uCobre; varying vec3 vRep; varying float vPelo;' + PANO + CORPO)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vRep = position; vPelo = aPelo;
          // pelo baixo onde tem roupa; patas e topete encolhem dentro da luva, da bota e do chapéu
          float pata = max(aZona.x > 0.5 ? smoothstep(uCobre.x - 0.03, uCobre.x + 0.03, noBraco(position)) : 0.0, uCobre.y * smoothstep(0.3, 0.6, aZona.z));
          float topete = uCobre.z * step(0.9, aZona.y) * smoothstep(1.83, 1.87, position.y) * step(abs(position.x), 0.24);
          float comp = uPelo * aPelo * mix(1.0, 0.35, uMolhado) * (1.0 - max(max(pata, topete), uVeste * step(0.0, panoD(position, aZona))));
          transformed.y = mix(transformed.y, min(transformed.y, 1.84), topete);
          transformed += gordo(position, aZona, uPeso) + uBoch * aZona.y * exp(-(position.y - 1.2) * (position.y - 1.2) / 0.0256) * smoothstep(0.1, 0.42, abs(position.x)) * vec3(sign(position.x) * 0.085, 0.0, 0.05) + normal * (uL * comp - 0.03 * pata - 0.022 * uCobre.y * smoothstep(0.3, 0.6, aZona.z)) + vec3(0.0, -0.55, 0.12) * (uL * uL * comp);`,
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uL, uSujo, uMolhado, uFio, uMaqL, uEnjoo; uniform vec2 uMal; uniform sampler2D uMaq; varying vec3 vRep; varying float vPelo;
          float h1(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
          float ru(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
            return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float tufo = ru(vRep * 7.0);
          float fio = 0.5;
          if (uL > 0.0) {
            // grade girada e fios fora do centro, para o pelo não parecer tecido
            vec3 q = mat3(0.36,0.48,-0.8, -0.8,0.6,0.0, 0.48,0.64,0.6) * vRep * uFio; vec3 id = floor(q);
            vec3 c = fract(q) - 0.5 - (vec3(h1(id + 3.1), h1(id + 7.7), h1(id + 11.3)) - 0.5) * 0.5;
            fio = h1(id);
            float al = fio * 0.5 + 0.5;
            float fino = 1.0 - uL / (al * (0.82 + 0.36 * tufo));
            if (vPelo < 0.06 || fino <= 0.0) discard;
            float ra = 0.24 + 0.5 * fino; float dc = length(c);
            diffuseColor.a = 1.0 - smoothstep(ra - fwidth(dc), ra + fwidth(dc), dc);
            if (diffuseColor.a < 0.05) discard;
          }
          diffuseColor.rgb *= mix(mix(0.72, 1.0, 1.0 - min(1.0, vPelo * 1.4)), 1.14, uL) * (0.95 + 0.1 * tufo) * (0.93 + 0.14 * fio);
          diffuseColor.rgb *= mix(1.0, 0.66, uMolhado * vPelo);
          // enjoada: as bochechas e o focinho ficam esverdeados
          if (uEnjoo > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.42, 0.10) * (0.8 + 0.4 * fio), uEnjoo * 0.72 * smoothstep(0.1, 0.4, vRep.z) * smoothstep(0.92, 1.12, vRep.y) * (1.0 - smoothstep(1.42, 1.72, vRep.y)));
          if (uMal.x > 0.01 && vRep.z > 0.0) { float bx = abs(vRep.x) - 0.40, bo = exp(-(bx * bx * 70.0 + pow(vRep.y - 1.285, 2.0) * 95.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.17, 0.13) * (0.8 + 0.4 * fio), bo * 0.62 * uMal.x); }
          if (uMal.y > 0.01) { float qu = smoothstep(-0.05, 0.35, vRep.z) * smoothstep(1.0, 1.16, vRep.y) * (0.65 + 0.35 * tufo) + 0.75 * smoothstep(0.6, 0.86, vRep.y) * (1.0 - smoothstep(0.92, 1.0, vRep.y)) * smoothstep(0.3, 0.5, abs(vRep.x)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.16, 0.10) * (0.8 + 0.4 * fio), min(1.0, qu) * 0.58 * uMal.y); }
          // maquiagem: uma folha de pintura encostada na frente do rosto
          if (uMaqL > 0.5 && vRep.z > 0.02 && vRep.y > 0.95) {
            vec4 mq = texture2D(uMaq, vec2(vRep.x / 1.3 + 0.5, (vRep.y - 0.94) / 1.04));
            if (mq.a > 0.01) diffuseColor.rgb = mix(diffuseColor.rgb, mq.rgb * (0.86 + 0.2 * fio), mq.a);
          }
          // barro só nas patas (como quem pisou na lama), nunca em manchas pelo corpo
          float lama = smoothstep(0.02, 0.2, uSujo) * (1.0 - smoothstep(0.10 + 0.16 * uSujo, 0.17 + 0.16 * uSujo, vRep.y + (ru(vRep * 11.0) - 0.5) * 0.14));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.046, 0.022), lama * 0.9);`,
        )
        .replace(
          '#include <opaque_fragment>',
          `float borda = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0);
          outgoingLight += diffuseColor.rgb * vec3(1.0, 0.82, 0.6) * borda * 0.3 * (0.35 + 0.65 * uL);
          #include <opaque_fragment>`,
        );
    };
    m.customProgramCacheKey = () => 'capi-pelo';
    return m;
  }

  /** O que as roupinhas (vestir.ts) precisam para acompanhar o corpo. */
  get base() { return { raiz: this.raiz, geo: this.geo, esq: this.esq, ossos: this.ossos, uni: this.uni, pivos: this.pivos }; }

  /** Quantas camadas de pelo desenhar: menos camadas em celular simples, bem espalhadas para o pelo continuar cheio. */
  pelagem(q: number, longe = false): void {
    const n = this.camadas.length;
    const quais = new Set(Array.from({ length: Math.min(q, n) }, (_, i) => Math.round((i * (n - 1)) / Math.max(1, Math.min(q, n) - 1))));
    this.camadas.forEach((m, i) => { m.visible = quais.has(i); });
    this.tosa?.poe(economia.leve ? (longe ? 2 : 1) : longe ? 1 : 0);
  }
  /** De 0 a 1: rostinho verde de enjoo. */
  set enjoo(v: number) { this.uni.uEnjoo.value = v; }
  get enjoo(): number { return this.uni.uEnjoo.value; }
  /** De 0 a 1: bochechas e nariz vermelhos de febre. */
  set febre(v: number) { this.uni.uMal.value.x = v; }
  get febre(): number { return this.uni.uMal.value.x; }
  /** De 0 a 1: queimada de sol, na frente do rosto e nos ombros. */
  set arde(v: number) { this.uni.uMal.value.y = v; }
  get arde(): number { return this.uni.uMal.value.y; }

  private rosto(frente: (x: number, y: number) => number): void {
    const cab = this.ossos[1];
    const poe = (o: THREE.Object3D, x: number, y: number, z: number) => {
      o.position.set(x - PIVOS[1][0], y - PIVOS[1][1], z - PIVOS[1][2]);
      cab.add(o);
    };
    const preto = new THREE.MeshPhysicalMaterial({ color: 0x1b0f0c, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 });
    const branco = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const linha = new THREE.MeshStandardMaterial({ color: 0x2b1712, roughness: 0.7 });
    const pele = new THREE.MeshStandardMaterial({ color: this.tr.corNariz, roughness: 0.4 });
    for (const lado of [1, -1]) {
      const x = this.tr.olho[0] * lado;
      const y = this.tr.olho[1];
      const z = frente(x, y);
      const olho = new THREE.Group();
      const bola = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 24), preto);
      bola.scale.set(1, 1.12, 0.62);
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 10), branco);
      b1.position.set(0.032, 0.046, 0.057);
      b1.scale.z = 0.35;
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), branco);
      b2.position.set(-0.036, -0.036, 0.055);
      b2.scale.z = 0.35;
      olho.add(bola, b1, b2);
      olho.rotation.y = 0.34 * lado;
      if (this.especie === 'capi') for (let i = 0; i < 3; i++) {
        const a = 0.35 + i * 0.42;
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.0135, 0.075, 8), linha);
        c.position.set(Math.cos(a) * 0.132 * lado, Math.sin(a) * 0.146, 0.03);
        c.rotation.z = (a - Math.PI / 2 - 0.18) * lado;
        c.visible = false;
        olho.add(c);
        this.cilios.push(c);
      }
      poe(olho, x, y, z + 0.022);
      {
        const s = new THREE.Group();
        const risca = (r: number, larg: number, alto: number) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-larg, -alto, -0.02), new THREE.Vector3(0, alto * 1.5, 0.02), new THREE.Vector3(larg, -alto, -0.02)), 18, r, 10), linha);
        const [fina, grossa] = [risca(0.0125, 0.075, 0.02), risca(0.029, 0.082, 0.016)];
        for (const l of [1, -1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.029, 12, 10), linha); p.position.set(0.082 * l, -0.016, -0.02); grossa.add(p); }
        s.add(fina, grossa);
        s.rotation.order = 'YXZ';
        s.rotation.y = 0.34 * lado;
        poe(s, x, y + 0.2, frente(x, y + 0.2) + 0.028);
        s.userData.y = s.position.y;
        s.visible = this.especie === 'capi';
        if (!s.visible) fina.visible = false;
        this.sobrancelhas.push(s);
      }
      this.olhos.push(olho);
      const arco = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.019, 10, 24, Math.PI * 0.8), linha);
      arco.rotation.set(0, 0.34 * lado, Math.PI * 0.1);
      arco.visible = false;
      poe(arco, x, y - 0.035, z + 0.085);
      this.fechados.push(arco);
      if (this.tr.nariz === 'bolinha') continue;
      const nx = 0.095 * lado;
      const narina = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), pele);
      narina.scale.set(1, 0.72, 0.4);
      narina.rotation.z = -0.35 * lado;
      poe(narina, nx, 1.415, frente(nx, 1.415) + 0.01);
    }
    if (this.tr.nariz === 'bolinha') {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.062, 22, 16), pele);
      n.scale.set(1.15, 0.78, 0.7);
      poe(n, 0, 1.345, frente(0, 1.345) + 0.03);
    }
    const pts: THREE.Vector3[] = [];
    for (let i = -12; i <= 12; i++) {
      const x = (i / 12) * 0.155;
      const y = 1.19 + Math.abs(x) * 0.12 - 0.05 * Math.sin((Math.abs(x) / 0.155) * Math.PI);
      pts.push(new THREE.Vector3(x, y - PIVOS[1][1], frente(x, y) + 0.016 - PIVOS[1][2]));
    }
    this.sorriso = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.017, 8), linha);
    // batom: acompanha o sorriso, mais cheio no meio e fininho nas pontas, encostado no rosto
    const curva = new THREE.CatmullRomCurve3(pts.map((q) => q.clone().add(new THREE.Vector3(0, -0.012, -0.014))));
    const gl = new THREE.TubeGeometry(curva, 48, 0.046, 12);
    const pl = gl.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pl.count; i++) {
      const k = Math.floor(i / 13) / 48;
      const c = curva.getPointAt(k);
      const r = Math.sqrt(Math.max(0, 1 - Math.abs(k * 2 - 1) ** 1.7)) * (0.72 + 0.28 * Math.cos((k * 2 - 1) * Math.PI * 2));
      pl.setXYZ(i, c.x + (pl.getX(i) - c.x) * r, c.y + (pl.getY(i) - c.y) * r, c.z + (pl.getZ(i) - c.z) * r * 0.55);
    }
    gl.computeVertexNormals();
    this.labios = new THREE.Mesh(gl, new THREE.MeshStandardMaterial({ roughness: 0.4 }));
    this.labios.visible = false;
    cab.add(this.labios);
    // boquinha virada para baixo, para medo, raiva e tristeza
    const baixo = pts.map((_, i) => { const x = ((i - 12) / 12) * 0.115; const y = 1.185 - Math.abs(x) * 0.42 + 0.022; return new THREE.Vector3(x, y - PIVOS[1][1], frente(x, y) + 0.016 - PIVOS[1][2]); });
    this.bico = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(baixo.filter((_, i) => i % 4 === 0)), 40, 0.017, 8), linha);
    this.bico.visible = false;
    cab.add(this.bico);
    const risco = [1.2, 1.24, 1.29].map((y) => new THREE.Vector3(0, y - PIVOS[1][1], frente(0, y) + 0.016 - PIVOS[1][2]));
    cab.add(this.sorriso, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(risco), 10, 0.014, 8), linha));

    this.boca = new THREE.Group();
    const dentro = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 18), new THREE.MeshStandardMaterial({ color: 0x5a1a1c, roughness: 0.8 }));
    dentro.scale.set(1, 1, 0.45);
    const lingua = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), new THREE.MeshStandardMaterial({ color: 0xf07d86, roughness: 0.5 }));
    lingua.scale.set(1, 0.6, 0.4);
    lingua.position.set(0, -0.055, 0.032);
    const dg = new THREE.BoxGeometry(0.036, 0.05, 0.02);
    const dm = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.3 });
    for (const l of [1, -1]) {
      const d = new THREE.Mesh(dg, dm);
      d.position.set(0.02 * l, 0.075, 0.05);
      this.boca.add(d);
    }
    this.boca.add(dentro, lingua);
    poe(this.boca, 0, 1.115, frente(0, 1.115) - 0.012);
    this.boca.visible = false;
    if (this.especie === 'capi') {
      this.laco.scale.setScalar(0.92);
      poe(this.laco, 0.3, 1.8, frente(0.3, 1.74) - 0.05);
      this.laco.rotation.set(-0.25, 0.3, -0.5);
      this.gravata.scale.setScalar(0.88);
      this.gravata.position.set(0, 0.9 - PIVOS[8][1], frente(0, 0.9) + 0.05 - PIVOS[8][2]);
      this.gravata.rotation.x = -0.12;
      this.ossos[8].add(this.gravata);
    }
    poe(this.topo, 0, 1.9, -0.02);
    poe(this.olhosAcessorio, 0, 1.475, frente(0.2, 1.475) + 0.09);
  }

  /** Folha de pintura do rosto (nula tira tudo) e a cor do batom. */
  maquiar(folha: THREE.Texture | null, batom: string): void {
    this.uni.uMaq.value = folha;
    this.uni.uMaqL.value = folha ? 1 : 0;
    this.batom = batom;
    if (batom) (this.labios.material as THREE.MeshStandardMaterial).color.set(batom);
  }
  private batom = '';
  /** Onde o dedo encosta no rosto, de 0 a 1 na folha de pintura (u para a direita, v para cima). */
  noRosto(raio: THREE.Ray): { u: number; v: number; p: THREE.Vector3 } | null {
    const osso = this.ossos[1];
    const pivo = new THREE.Vector3(...(PIVOS[1] as [number, number, number]));
    const inv = new THREE.Matrix4().copy(osso.matrixWorld).invert();
    // leva o dedo para a cabeça parada e vê onde ele bate na malha
    const r = new THREE.Raycaster(raio.origin.clone().applyMatrix4(inv).add(pivo), raio.direction.clone().transformDirection(inv));
    const q = r.intersectObject(this.parada)[0]?.point;
    if (q && Math.abs(q.x) < 0.63 && q.y > 0.97 && q.y < 1.96 && q.z > 0.02) return { u: q.x / 1.3 + 0.5, v: (q.y - 0.94) / 1.04, p: q.clone().sub(pivo).applyMatrix4(osso.matrixWorld) };
    return null;
  }

  /** Ponto da boca no mundo. */
  pontoBoca(out: THREE.Vector3): THREE.Vector3 {
    return this.boca.getWorldPosition(out);
  }

  /** Pose extra que um joguinho soma por cima da normal (null = nenhuma). */
  set jeito(f: ((p: Pose) => void) | null) { this.mov.jeito = f; }
  get jeito(): ((p: Pose) => void) | null { return this.mov.jeito; }
  /** Osso do peito, para prender a cesta. */
  get peito(): THREE.Bone { return this.ossos[8]; }
  /** Palma da mão no mundo (1 = esquerda dela). */
  pontoMao(lado: 1 | -1, out: THREE.Vector3): THREE.Vector3 {
    return this.ossos[lado > 0 ? 9 : 10].localToWorld(out.set(0.25 * lado, -0.17, 0.13));
  }
  /** A pele e os ossos, para prender espuma no corpo. */
  get pele(): THREE.BufferGeometry { return this.geo; }
  osso(i: number): THREE.Object3D { return this.ossos[i]; }
  pivo(i: number): number[] { return this.pivos[i]; }

  /** Tamanho dela agora (1 = adulta). */
  get tamanho(): number { return this.medidas()[0]; }
  private medidas(): number[] {
    const i = Math.min(1, Math.floor(this.idadeVista));
    return IDADES[i].map((v, k) => v + (IDADES[i + 1][k] - v) * (this.idadeVista - i));
  }
  /** Mostra já a idade e o peso certos, sem a passagem devagar. */
  ajusta(): void { this.idadeVista = this.idade; this.pesoVisto = this.peso; this.pula = true; }
  /** Muda o tom do pelo inteiro (para dois bichos iguais não se confundirem). */
  tinge(cor: number): void { for (const m of this.camadas) (m.material as THREE.MeshStandardMaterial).color.set(cor); }
  /** Barriga roncando ou balançando. */
  balanca(seg = 0.9): void { this.treme = seg; }
  falar(seg: number): void { this.falando = seg; }
  /** Quanto a voz de quem fala abre a boca agora (0 a 1), ou -1 se for só o balão. Quem sabe é som.ts. */
  static voz: () => number = () => -1;
  orar(seg: number): void { this.orando = seg; this.ato = null; }
  get ocupada(): boolean { return this.falando > 0 || this.orando > 0; }
  comer(): void { this.mastigando = 2.2; }
  abrirBoca(q: number): void { this.abrindo = q; }
  /** Parou de andar, caiu na tina: o corpo balança e assenta. */
  freia(q = 1.3): void { this.mov.tranco(q); }
  pular(): void { if (this.salto < 0 && !this.quieta) this.salto = 0; }
  acenar(): void { this.aceno = 1.6; }
  negar(): void { this.recusa = 0.8; }
  acariciar(): void { this.carinho = 0.9; }
  get noCarinho(): boolean { return this.carinho > 0.2; }

  /** Deixa a pose e o rosto prontos na hora (para retratos). */
  assenta(): void { for (let i = 0; i < 14; i++) this.atualizar(0.05); }
  /** `ritmo`: velocidade das perninhas quando ela corre sem sair do lugar (a pista é que anda). */
  atualizar(dt: number, andando = 0, ritmo = 0): void {
    this.t += dt;
    const t = this.t;
    const k = (v: number) => 1 - Math.exp(-dt * v);
    this.uni.uSujo.value += (this.sujeira - this.uni.uSujo.value) * k(3);
    this.uni.uMolhado.value += (this.molhado - this.uni.uMolhado.value) * k(3);
    this.mastigando = Math.max(0, this.mastigando - dt);
    this.carinho = Math.max(0, this.carinho - dt);
    this.aceno = Math.max(0, this.aceno - dt);
    this.recusa = Math.max(0, this.recusa - dt);
    this.falando = Math.max(0, this.falando - dt);
    this.orando = Math.max(0, this.orando - dt);
    if (this.salto >= 0) { this.salto += dt; if (this.salto > SALTO.agacha + SALTO.ar) this.salto = -1; }
    this.piscar -= dt;
    // às vezes pisca duas vezes seguidas
    if (this.piscar < -0.13) this.piscar = Math.random() < 0.2 ? 0.12 : 1.6 + Math.random() * 3.2;

    if (this.quieta) { this.ato = null; this.aceno = this.recusa = this.carinho = this.treme = 0; this.olhar.set(0, 0); this.piscar = Math.max(this.piscar, 0.4); }
    this.mov.quieta = this.quieta;

    this.idadeVista += (this.idade - this.idadeVista) * k(2.4);
    this.pesoVisto += (this.peso - this.pesoVisto) * k(2.5);
    this.treme = Math.max(0, this.treme - dt);
    const [tam, cab, olho, membro] = this.medidas();
    const w = this.pesoVisto;
    const dorme = this.humor === 'dormindo';
    const triste = this.humor === 'triste' || this.sente === 'tristeza';

    // cada jeito entra e sai aos poucos
    const f = this.fazendo;
    const vai = (c: 'olharX' | 'olharY' | 'andando' | 'triste' | 'dorme' | 'feliz' | 'reza' | 'joelho' | 'medo' | 'raiva' | 'carinho' | 'aceno' | 'recusa' | 'fala' | 'mastiga' | 'pede' | 'sentada', alvo: number, v: number) => { f[c] += (alvo - f[c]) * (this.pula ? 1 : k(v)); };
    vai('olharX', this.olhar.x, 7); vai('olharY', this.olhar.y, 7);
    vai('andando', Math.min(1, andando), 9); vai('triste', +triste, 3); vai('dorme', +dorme, 3); vai('feliz', +(this.humor === 'feliz'), 3);
    vai('reza', +(this.orando > 0.2), 5); vai('joelho', +this.joelhos, 7); vai('medo', +(this.sente === 'medo'), 9); vai('raiva', +(this.sente === 'raiva'), 8); vai('carinho', +(this.carinho > 0), 7); vai('aceno', +(this.aceno > 0.25), 10); vai('recusa', Math.min(1, this.recusa * 2.5), 16);
    vai('fala', +(this.falando > 0.15 && !this.quieta), 6); vai('mastiga', +(this.mastigando > 0.2), 9); vai('pede', this.abrindo, 9); vai('sentada', +(this.assento.y > 0), 12);
    f.salto = this.salto;
    f.tam = tam;
    let bocao = 0;
    let fechado = this.fechaOlhos;
    if (this.ato) {
      this.ato.t += dt;
      const { nome, t: at } = this.ato;
      const u = at / DURA[nome];
      if (u >= 1) this.ato = null;
      else if (nome === 'danca') bocao = 0.45;
      else if (nome === 'palmas' || nome === 'comemora') { fechado = u > 0.12 && u < 0.8; bocao = 0.65; }
      else if (nome === 'espreguica') { fechado = u > 0.14 && u < 0.76; bocao = fechado ? 0.35 : 0; }
      else if (nome === 'boceja') { fechado = u > 0.16 && u < 0.68; bocao = Math.sin(Math.min(1, Math.max(0, (u - 0.06) / 0.62)) * Math.PI) * 1.05; }
      else if (nome === 'coca') fechado = u > 0.15 && u < 0.85;
      else if (nome === 'gira') bocao = 0.5;
      else if (nome === 'ruge') { fechado = u > 0.3 && u < 0.8; bocao = u > 0.26 && u < 0.84 ? 1.25 : 0; }
      else if (nome === 'abraca') { fechado = u > 0.14 && u < 0.86; }
      else if (nome === 'forca') fechado = u > 0.15 && u < 0.85;
    }
    f.ato = this.ato;
    const m = this.mov;
    const chao = this.raiz.position;
    const andou = Math.hypot(chao.x - this.antes.x, chao.z - this.antes.y) / this.raiz.scale.x;
    this.antes.set(chao.x, chao.z);
    if (this.pula) { m.ja(f); this.pula = false; } else if (dt > 0) m.passo(f, dt, ritmo || (andou > 0.6 ? 0 : andou / dt / tam));
    const [corpo, cabeca, orE, orD, brE, brD, peE, peD, peito, anE, anD] = this.ossos;
    m.aplica({ corpo, cabeca, orE, orD, brE, brD, peE, peD, peito, anE, anD }, this.pes, tam);
    corpo.position.y += this.assento.y;
    corpo.position.z = this.assento.z;
    cabeca.scale.setScalar(cab);
    // a barriga respira, e balança quando ela anda, pula ou ronca de fome
    this.uni.uBoch.value = this.bochecha;
    this.uni.uPeso.value = w + m.ar + this.respiro * 0.32 + Math.sin(t * 26) * Math.min(1, this.treme * 3) * 0.16 + Math.max(0, w) * (Math.sin(t * 19) * f.andando * 0.12 + Math.sin(t * 25) * Math.min(1, m.altura * 4) * 0.2);
    [brE, brD].forEach((b, i) => { b.scale.setScalar(membro * (1 + w * 0.1)); b.position.x = (i ? -1 : 1) * (this.pivos[4][0] + w * 0.07); });
    [peE, peD].forEach((b) => b.scale.setScalar(1 + w * 0.08));
    const arco = m.altura / 0.55;
    const mast = this.mastigando > 0 ? Math.abs(Math.sin(t * 11)) : 0;

    const fecha = dorme || fechado || f.reza > 0.4 || this.carinho > 0 || (this.mastigando > 0 && this.mastigando < 1.95) || arco > 0.45 || this.rindo > 0.7 || this.piscar < 0 ? 1 : 0;
    this.olhoFechado += (fecha - this.olhoFechado) * k(32);
    const aberto = 1 - this.olhoFechado;
    this.olhos.forEach((o) => {
      o.scale.set(olho, Math.max(0.04, aberto * (triste ? 0.82 : this.sente === 'raiva' ? 0.78 : this.sente === 'medo' ? 1.12 : 1) * olho), 1);
      o.visible = aberto > 0.12;
    });
    this.fechados.forEach((a) => {
      a.visible = aberto <= 0.12;
      a.scale.y = dorme ? -0.7 : 0.75;
      // dormindo, o pelo da bochecha dela cobria a linha do olho: sobe e vem um pouquinho para a frente
      const fora = dorme && this.especie === 'capi'; a.userData.z ??= a.position.z;
      a.position.y = this.tr.olho[1] - PIVOS[1][1] + (fora ? 0.11 : dorme ? 0.03 : -0.035); a.position.z = (a.userData.z as number) + (fora ? 0.05 : 0);
    });
    const cara = this.sente || this.careta;
    const alegre = !cara && (f.feliz > 0.4 || bocao > 0.3);
    const bravo = this.sente === 'raiva' || this.careta === 'bravo';
    const susto = this.sente === 'medo';
    this.sobrancelhas.forEach((s, i) => {
      const l = i ? -1 : 1;
      if (this.especie !== 'capi') s.visible = bravo || susto || !!this.careta || this.sente === 'tristeza';
      const sobe = bravo ? -0.035 : susto ? 0.045 : triste || this.careta ? 0.012 : alegre ? 0.03 : f.recusa > 0.4 ? -0.02 : this.falando > 0 ? 0.014 * Math.sin(t * 5) : 0;
      const gira = (bravo ? 0.5 : susto ? -0.26 : triste || this.careta ? -0.32 : f.recusa > 0.4 ? 0.3 : alegre ? -0.06 : 0) * l;
      s.position.y += (s.userData.y + sobe - s.position.y) * k(12);
      if (this.especie === 'capi') { s.userData.z ??= s.position.z; s.position.z = (s.userData.z as number) + (dorme ? 0.032 : 0.012); }
      s.rotation.z += (gira - s.rotation.z) * k(12);
    });
    const voz = this.falando > 0 ? Capivara.voz() : 0;
    const conversa = voz < 0 ? 0.18 + 0.5 * Math.abs(Math.sin(t * 9.5) * Math.sin(t * 5.3 + 1)) : 0.72 * voz;
    const alvo = Math.max(conversa, bocao, this.abrindo, mast * 0.55, arco > 0.1 ? 0.8 : 0, this.rindo * (0.62 + 0.18 * Math.sin(t * 13)), this.carinho > 0 ? 0.3 : 0);
    this.bocaAberta += (alvo - this.bocaAberta) * k(20);
    this.boca.visible = this.bocaAberta > 0.05;
    this.boca.scale.set(0.75 + this.bocaAberta * 0.35, Math.max(0.05, this.bocaAberta), 1);
    this.sorriso.scale.y = 1;
    // com medo, brava ou triste, a boquinha vira para baixo
    this.sorriso.visible = !cara;
    this.labios.visible = !!this.batom && !cara;
    this.bico.visible = !!cara && this.boca.scale.y < 0.12;
  }
}

/** Lacinho: o da orelha dela e a gravatinha dele. */
function laco(cor: number, escuro: number): THREE.Group {
  const g = new THREE.Group();
  const m = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
  const [claro, dobra] = [m(cor), m(escuro)];
  for (const l of [1, -1]) {
    const a = new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 16), claro);
    a.scale.set(1, 0.8, 0.5); a.position.x = 0.125 * l; a.rotation.z = 0.32 * l;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), dobra);
    b.scale.set(1, 0.55, 0.4); b.position.set(0.12 * l, 0, 0.052); b.rotation.z = 0.32 * l;
    g.add(a, b);
  }
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), dobra));
  g.traverse((o) => { o.castShadow = true; });
  return g;
}

/** Dá coluna e cotovelo: divide o peso do corpo entre quadril e peito, e o do braço entre braço e antebraço. */
export function dobra(g: THREE.BufferGeometry): void {
  const pos = g.getAttribute('position');
  const osso = g.getAttribute('skinIndex');
  const peso = g.getAttribute('skinWeight');
  const meio = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
  for (let i = 0; i < osso.count; i++) {
    const [x, y, z] = [Math.abs(pos.getX(i)), pos.getY(i), pos.getZ(i)];
    const alto = meio(0.2, 0.78, y);
    const longe = meio(0.22, 0.5, (x - 0.5) * 0.79 - (y - 0.93) * 0.496 + (z - 0.12) * 0.364);
    const soma = new Map<number, number>();
    for (let k = 0; k < 4; k++) {
      const [b, w] = [osso.getComponent(i, k), peso.getComponent(i, k)];
      if (w <= 0) continue;
      const [novo, q] = b === 0 ? [8, alto] : b === 4 ? [9, longe] : b === 5 ? [10, longe] : [b, 0];
      if (q < 1) soma.set(b, (soma.get(b) ?? 0) + w * (1 - q));
      if (q > 0) soma.set(novo, (soma.get(novo) ?? 0) + w * q);
    }
    const l = [...soma].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const total = l.reduce((s, v) => s + v[1], 0) || 1;
    for (let k = 0; k < 4; k++) { osso.setComponent(i, k, l[k]?.[0] ?? 0); peso.setComponent(i, k, (l[k]?.[1] ?? 0) / total); }
  }
}
