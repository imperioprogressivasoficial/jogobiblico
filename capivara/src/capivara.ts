import * as THREE from 'three';
import { baixa } from './baixa';

export type Especie = 'capi' | 'ovelha' | 'coelho' | 'leao' | 'jumento';
interface Traco { camadas: number; pelo: number; fio: number; nariz: 'capi' | 'bolinha' | 'fendas'; corNariz: number; orelha: [number, number, number]; olho: [number, number] }
const TRACOS: Record<Especie, Traco> = {
  capi: { camadas: 15, pelo: 0.05, fio: 78, nariz: 'capi', corNariz: 0x2b1712, orelha: [0.32, 1.72, -0.08], olho: [0.285, 1.475] },
  ovelha: { camadas: 10, pelo: 0.075, fio: 40, nariz: 'bolinha', corNariz: 0xb9675c, orelha: [0.42, 1.6, -0.04], olho: [0.25, 1.46] },
  coelho: { camadas: 10, pelo: 0.05, fio: 74, nariz: 'bolinha', corNariz: 0xf27f97, orelha: [0.18, 1.8, -0.08], olho: [0.25, 1.47] },
  leao: { camadas: 10, pelo: 0.06, fio: 62, nariz: 'bolinha', corNariz: 0x6b3420, orelha: [0.36, 1.72, 0.02], olho: [0.25, 1.48] },
  jumento: { camadas: 10, pelo: 0.042, fio: 80, nariz: 'fendas', corNariz: 0x4a3735, orelha: [0.28, 1.76, -0.1], olho: [0.27, 1.5] },
};
/** Estampas das camisetas (0 = sem roupa). */
export const ESTAMPAS: Record<string, { n: number; a: number; b: number }> = {
  listras: { n: 1, a: 0x2f86dd, b: 0xffffff }, bolinhas: { n: 2, a: 0xff6f9f, b: 0xffffff }, coracao: { n: 3, a: 0xffcb3a, b: 0xee3d5a },
  estrela: { n: 4, a: 0x7a5fe0, b: 0xffd94d }, cruz: { n: 5, a: 0xffffff, b: 0xe0a526 },
};
const PANO = /* glsl */ `
  // 1 dentro da camiseta, 0 fora (tronco e mangas curtas)
  float pano(vec3 p, vec3 z){ float gola = mix(1.015 - 0.05 * smoothstep(0.0, 0.4, p.z), 1.14, smoothstep(0.36, 0.44, abs(p.x)));
    float tronco = step(0.33, p.y) * step(p.y, gola); float manga = step(dot(vec3(abs(p.x), p.yz) - vec3(0.5, 0.93, 0.12), vec3(0.79, -0.496, 0.364)), 0.27);
    return (z.y > 0.62 ? 0.0 : 1.0) * (1.0 - step(0.45, z.z)) * mix(tronco, manga, step(0.4, z.x)); }`;
/** Engorda (até 1) ou emagrece (até -1): barriga, costas e bochechas. */
const CORPO = /* glsl */ `
  vec3 gordo(vec3 p, vec3 z, float w){ float g = w * (w > 0.0 ? 0.36 : 0.24);
    float meio = exp(-pow((p.y - 0.58) / 0.34, 2.0)) * (1.0 - clamp(z.x + z.y, 0.0, 1.0));
    float rosto = z.y * exp(-pow((p.y - 1.22) / 0.2, 2.0)) * smoothstep(0.2, 0.46, abs(p.x));
    return vec3(p.x * g * (meio + 0.42 * rosto), 0.0, p.z * g * meio + g * 0.24 * meio * smoothstep(0.05, 0.4, p.z)); }`;
/** Bebê, jovem e adulta: tamanho do corpo, da cabeça, dos olhos e dos bracinhos. */
const IDADES = [[0.7, 1.32, 1.2, 0.84], [0.86, 1.14, 1.09, 0.94], [1, 1, 1, 1]];
const PAIS = [-1, 0, 1, 1, 0, 0, 0, 0];
/** Onde cada osso gira (corpo, cabeça, orelhas, braços, pernas). */
const PIVOS = [[0, 0, 0], [0, 1.0, -0.05], [0.32, 1.72, -0.08], [-0.32, 1.72, -0.08], [0.5, 0.93, 0.12], [-0.5, 0.93, 0.12], [0.3, 0.25, 0.1], [-0.3, 0.25, 0.1]];

/** Animações curtas, por cima do jeito normal dela. */
export type Ato = 'danca' | 'gira' | 'palmas' | 'espreguica' | 'boceja' | 'coca' | 'olha' | 'comemora';
const DURA: Record<Ato, number> = { danca: 3.6, gira: 1.0, palmas: 1.8, espreguica: 2.4, boceja: 2.0, coca: 1.7, olha: 2.6, comemora: 1.8 };

export type Humor = 'normal' | 'feliz' | 'triste' | 'dormindo';

/** A capivara: corpo com pelo em camadas, olhos que piscam, boca que abre e movimentos feitos por ossos. */
export class Capivara {
  readonly raiz = new THREE.Group();
  /** Quanto ela sobe ou recua para sentar num veículo. */
  readonly assento = new THREE.Vector3();
  readonly topo = new THREE.Group();
  readonly olhosAcessorio = new THREE.Group();
  humor: Humor = 'normal';
  /** 0..1: quanto está suja, molhada. */
  sujeira = 0;
  molhado = 0;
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
  private roupa: THREE.SkinnedMesh | null = null;
  private geo!: THREE.BufferGeometry;
  private esq!: THREE.Skeleton;

  private ossos: THREE.Bone[] = [];
  private uni = { uSujo: { value: 0 }, uMolhado: { value: 0 }, uPelo: { value: 0.05 }, uFio: { value: 78 }, uVeste: { value: 0 }, uPeso: { value: 0 } };
  private olhos: THREE.Group[] = [];
  private fechados: THREE.Mesh[] = [];
  private sorriso!: THREE.Mesh;
  private boca!: THREE.Group;
  private t = 0;
  private piscar = 2;
  private mastigando = 0;
  private abrindo = 0;
  private pulo = 0;
  private ato: { nome: Ato; t: number } | null = null;
  private cilios: THREE.Object3D[] = [];
  private corNormal!: THREE.BufferAttribute;
  private falando = 0;
  private orando = 0;
  private carinho = 0;
  private reza = 0;
  private aceno = 0;
  private recusa = 0;
  private bocaAberta = 0;
  private olhoFechado = 0;
  private suave = new THREE.Vector2();

  constructor(readonly especie: Especie = 'capi') {
    this.tr = TRACOS[especie];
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
    this.raiz.updateMatrixWorld(true);
    const esq = (this.esq = new THREE.Skeleton(this.ossos));

    // medidas da superfície para encaixar olhos, nariz e boca (malha parada, antes dos ossos)
    const molde = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    const raio = new THREE.Raycaster();
    const frente = (x: number, y: number) => {
      raio.set(new THREE.Vector3(x, y, 3), new THREE.Vector3(0, 0, -1));
      const hit = raio.intersectObject(molde)[0];
      return hit ? hit.point.z : 0.5;
    };

    for (let i = 0; i < this.tr.camadas; i++) {
      const m = new THREE.SkinnedMesh(g, this.material(i / (this.tr.camadas - 1)));
      m.bind(esq, new THREE.Matrix4());
      m.frustumCulled = false;
      m.castShadow = i === 0;
      m.receiveShadow = true;
      m.renderOrder = i;
      this.raiz.add(m);
      this.camadas.push(m);
      if (i === 0) this.corpo = m;
    }
    this.rosto(frente);
  }

  /** Troca a cor do pelo ('' = caramelo). */
  async pintar(cor: string): Promise<void> {
    if (!cor) { this.geo.setAttribute('color', this.corNormal); return; }
    const b = new Uint8Array(await baixa(`./modelos/cor_${cor}.bin`));
    if (b.length !== this.corNormal.count * 3) return;
    this.geo.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(b, (v) => (v / 255) ** 2), 3));
  }

  /** Menina tem cílios. */
  set menina(sim: boolean) { this.cilios.forEach((c) => { c.visible = sim; }); }

  agir(nome: Ato): void { if (!this.ato || nome === 'gira') this.ato = { nome, t: 0 }; }
  get agindo(): boolean { return this.ato !== null; }

  private material(u: number): THREE.Material {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, alphaToCoverage: true });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uni, { uL: { value: u } });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aPelo; attribute vec3 aZona; uniform float uL, uMolhado, uPelo, uVeste, uPeso; varying vec3 vRep; varying float vPelo;' + PANO + CORPO)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vRep = position; vPelo = aPelo;
          float comp = uPelo * aPelo * mix(1.0, 0.35, uMolhado) * (1.0 - uVeste * pano(position, aZona));
          transformed += gordo(position, aZona, uPeso) + normal * (uL * comp) + vec3(0.0, -0.55, 0.12) * (uL * uL * comp);`,
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uL, uSujo, uMolhado, uFio; varying vec3 vRep; varying float vPelo;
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

  /** Veste (ou tira) a camiseta: a mesma forma do corpo, um pouco para fora, só na área do pano. */
  vestir(estampa: string): void {
    if (this.roupa) this.raiz.remove(this.roupa);
    this.roupa = null;
    this.uni.uVeste.value = ESTAMPAS[estampa] ? 1 : 0;
    if (!ESTAMPAS[estampa]) return;
    const m = new THREE.SkinnedMesh(this.geo, tecido(estampa, this.uni.uPeso));
    m.bind(this.esq, new THREE.Matrix4());
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    this.raiz.add(m);
    this.roupa = m;
  }

  /** Camiseta sozinha, para a foto da lojinha. */
  molde(estampa: string): THREE.Object3D {
    return new THREE.Mesh(this.geo, tecido(estampa));
  }

  /** Celular mais simples: tira metade das camadas de pelo. */
  aliviar(): void {
    this.camadas.forEach((m, i) => { m.visible = i === 0 || i % 2 === 0; });
  }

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
    poe(this.topo, 0, 1.9, -0.02);
    poe(this.olhosAcessorio, 0, 1.475, frente(0.2, 1.475) + 0.09);
  }

  /** Ponto da boca no mundo. */
  pontoBoca(out: THREE.Vector3): THREE.Vector3 {
    return this.boca.getWorldPosition(out);
  }

  /** Tamanho dela agora (1 = adulta). */
  get tamanho(): number { return this.medidas()[0]; }
  private medidas(): number[] {
    const i = Math.min(1, Math.floor(this.idadeVista));
    return IDADES[i].map((v, k) => v + (IDADES[i + 1][k] - v) * (this.idadeVista - i));
  }
  /** Mostra já a idade e o peso certos, sem a passagem devagar. */
  ajusta(): void { this.idadeVista = this.idade; this.pesoVisto = this.peso; }
  /** Barriga roncando ou balançando. */
  balanca(seg = 0.9): void { this.treme = seg; }
  falar(seg: number): void { this.falando = seg; }
  orar(seg: number): void { this.orando = seg; }
  get ocupada(): boolean { return this.falando > 0 || this.orando > 0; }
  comer(): void { this.mastigando = 1.5; }
  abrirBoca(q: number): void { this.abrindo = q; }
  pular(): void { if (this.pulo <= 0) this.pulo = 1; }
  acenar(): void { this.aceno = 1.6; }
  negar(): void { this.recusa = 0.8; }
  acariciar(): void { this.carinho = 0.9; }
  get noCarinho(): boolean { return this.carinho > 0.2; }

  atualizar(dt: number, andando = 0): void {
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
    this.reza += ((this.orando > 0.2 ? 1 : 0) - this.reza) * k(6);
    this.pulo = Math.max(0, this.pulo - dt * 1.9);
    this.piscar -= dt;
    if (this.piscar < -0.13) this.piscar = 1.6 + Math.random() * 3.2;

    this.idadeVista += (this.idade - this.idadeVista) * k(2.4);
    this.pesoVisto += (this.peso - this.pesoVisto) * k(2.5);
    this.treme = Math.max(0, this.treme - dt);
    const [tam, cab, olho, membro] = this.medidas();
    const w = this.pesoVisto;

    const dorme = this.humor === 'dormindo';
    const triste = this.humor === 'triste';
    const [corpo, cabeca, orE, orD, brE, brD, peE, peD] = this.ossos;
    const resp = Math.sin(t * (dorme ? 1.5 : 2.5));
    const p = 1 - this.pulo;
    const arco = this.pulo > 0 ? Math.sin(p * Math.PI) : 0;
    const amassa = this.pulo > 0 ? (p < 0.14 ? p / 0.14 : p > 0.88 ? (1 - p) / 0.12 : -0.45) * 0.1 : 0;
    const passo = Math.sin(t * 13) * andando;
    corpo.scale.set(1 + resp * 0.012 + amassa, 1 - resp * 0.014 - amassa * 1.2, 1 + resp * 0.014 + amassa);
    corpo.scale.multiplyScalar(tam);
    cabeca.scale.setScalar(cab);
    // a barriga balança quando ela anda, pula ou ronca de fome
    this.uni.uPeso.value = w + Math.sin(t * 26) * Math.min(1, this.treme * 3) * 0.16 + Math.max(0, w) * (passo * 0.16 + Math.sin(p * 25) * arco * 0.3);
    [brE, brD].forEach((b, i) => { b.scale.setScalar(membro * (1 + w * 0.1)); b.position.x = (i ? -1 : 1) * (this.pivos[4][0] + w * 0.07); });
    [peE, peD].forEach((b) => b.scale.setScalar(1 + w * 0.08));
    corpo.position.y = arco * 0.55 + Math.abs(passo) * 0.07;
    corpo.rotation.z = passo * 0.07 + (this.carinho > 0 ? Math.sin(t * 7) * 0.025 : 0);

    this.suave.x += ((dorme ? 0 : this.olhar.x) - this.suave.x) * k(6);
    this.suave.y += ((dorme ? 0 : this.olhar.y) - this.suave.y) * k(6);
    const mast = this.mastigando > 0 ? Math.abs(Math.sin(t * 11)) : 0;
    cabeca.rotation.set(
      -this.suave.y * 0.2 + (dorme ? 0.2 + resp * 0.025 : 0) + (triste ? 0.13 : 0) + mast * 0.035 + this.reza * 0.2,
      this.suave.x * 0.42 + (this.recusa > 0 ? Math.sin(this.recusa * 24) * 0.28 : 0),
      Math.sin(t * 0.8) * 0.025 + (this.carinho > 0 ? 0.1 : 0) + (dorme ? 0.12 : 0),
    );
    const tremor = Math.max(0, Math.sin(t * 0.9)) ** 24 * Math.sin(t * 34) * 0.25;
    orE.rotation.z = tremor - (triste || dorme ? 0.35 : 0);
    orD.rotation.z = -tremor * 0.6 + (triste || dorme ? 0.35 : 0);
    const feliz = this.humor === 'feliz' ? Math.max(0, Math.sin(t * 3)) * 0.12 : 0;
    const alto = arco * 1.5;
    const SOLTO = -0.72; // os braços foram esculpidos abertos; aqui ficam caídos ao lado do corpo
    brE.rotation.z = SOLTO + resp * 0.03 + feliz + alto + passo * 0.25 + (this.aceno > 0 ? 2.1 + Math.sin(t * 13) * 0.35 : 0) * Math.min(1, this.aceno * 4);
    brD.rotation.z = -SOLTO - resp * 0.03 - feliz - alto + passo * 0.25;
    // mãozinhas juntas para orar
    brE.rotation.x = brD.rotation.x = -this.reza * 0.55;
    brE.rotation.y = -this.reza * 0.95;
    brD.rotation.y = this.reza * 0.95;
    peE.rotation.x = -passo * 0.35;
    peD.rotation.x = passo * 0.35;

    let fechado = false;
    let bocao = 0;
    corpo.rotation.y = 0;
    if (this.ato) {
      this.ato.t += dt;
      const { nome, t: at } = this.ato;
      const u = at / DURA[nome];
      const f = Math.min(1, u * 6, (1 - u) * 6); // entra e sai macio
      if (u >= 1) this.ato = null;
      else if (nome === 'danca') {
        const b = Math.sin(at * 8.5);
        corpo.rotation.z += f * b * 0.15;
        corpo.rotation.y = f * Math.sin(at * 4.25) * 0.4;
        corpo.position.y += f * Math.abs(b) * 0.13;
        cabeca.rotation.z -= f * b * 0.16;
        brE.rotation.z += f * (1.35 + 0.75 * b);
        brD.rotation.z -= f * (1.35 - 0.75 * b);
        peE.rotation.x -= f * Math.max(0, b) * 0.4;
        peD.rotation.x -= f * Math.max(0, -b) * 0.4;
        bocao = f * 0.45;
      } else if (nome === 'gira') {
        const s = u * u * (3 - 2 * u);
        corpo.rotation.y = s * Math.PI * 2;
        corpo.position.y += Math.sin(u * Math.PI) * 0.28;
        brE.rotation.z += f * 1.1;
        brD.rotation.z -= f * 1.1;
      } else if (nome === 'palmas' || nome === 'comemora') {
        const p = Math.abs(Math.sin(at * 13));
        brE.rotation.x -= f * 0.6;
        brD.rotation.x -= f * 0.6;
        brE.rotation.y -= f * (0.45 + 0.5 * p);
        brD.rotation.y += f * (0.45 + 0.5 * p);
        corpo.position.y += f * p * (nome === 'comemora' ? 0.2 : 0.04);
        fechado = f > 0.6;
        bocao = f * 0.6;
      } else if (nome === 'espreguica') {
        corpo.scale.y += f * 0.07;
        corpo.scale.x -= f * 0.03;
        corpo.rotation.z += f * Math.sin(at * 2.6) * 0.09;
        brE.rotation.z += f * 2.25;
        brD.rotation.z -= f * 2.25;
        cabeca.rotation.x -= f * 0.16;
        fechado = f > 0.4;
        bocao = f * 0.35;
      } else if (nome === 'boceja') {
        cabeca.rotation.x -= f * 0.2;
        brE.rotation.x -= f * 0.7;
        brE.rotation.y -= f * 0.6;
        fechado = f > 0.4;
        bocao = f;
      } else if (nome === 'coca') {
        brE.rotation.z += f * (2.35 + Math.sin(at * 26) * 0.14);
        cabeca.rotation.z -= f * (0.2 + Math.sin(at * 26) * 0.03);
        fechado = f > 0.5;
      } else if (nome === 'olha') {
        cabeca.rotation.y += f * Math.sin(u * Math.PI * 2) * 0.55;
        cabeca.rotation.z += f * Math.sin(u * Math.PI * 4) * 0.07;
      }
    }

    corpo.position.y += this.assento.y;
    corpo.position.z = this.assento.z;

    const fecha = dorme || fechado || this.reza > 0.4 || this.carinho > 0 || (this.mastigando > 0 && this.mastigando < 1.2) || arco > 0.35 || this.piscar < 0 ? 1 : 0;
    this.olhoFechado += (fecha - this.olhoFechado) * k(32);
    const aberto = 1 - this.olhoFechado;
    this.olhos.forEach((o) => {
      o.scale.set(olho, Math.max(0.04, aberto * (triste ? 0.82 : 1) * olho), 1);
      o.visible = aberto > 0.12;
    });
    this.fechados.forEach((a) => {
      a.visible = aberto <= 0.12;
      a.scale.y = dorme ? -0.7 : 0.75;
      a.position.y = this.tr.olho[1] - PIVOS[1][1] + (dorme ? 0.03 : -0.035);
    });
    const conversa = this.falando > 0 ? 0.18 + 0.5 * Math.abs(Math.sin(t * 9.5) * Math.sin(t * 5.3 + 1)) : 0;
    const alvo = Math.max(conversa, bocao, this.abrindo, mast * 0.55, arco > 0.1 ? 0.8 : 0, this.carinho > 0 ? 0.3 : 0);
    this.bocaAberta += (alvo - this.bocaAberta) * k(20);
    this.boca.visible = this.bocaAberta > 0.05;
    this.boca.scale.set(0.75 + this.bocaAberta * 0.35, Math.max(0.05, this.bocaAberta), 1);
    this.sorriso.scale.y = 1;
  }
}

/** Tecido das camisetas, com a estampa desenhada na hora. */
function tecido(estampa: string, uPeso = { value: 0 }): THREE.Material {
  const e = ESTAMPAS[estampa];
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, alphaToCoverage: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uPeso, uN: { value: e.n }, uA: { value: new THREE.Color(e.a) }, uB: { value: new THREE.Color(e.b) } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aZona; uniform float uPeso; varying vec3 vRep; varying vec3 vZona;' + CORPO)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRep = position; vZona = aZona;
        transformed += gordo(position, aZona, uPeso) + normal * (0.034 + 0.02 * max(uPeso, 0.0) + 0.006 * sin(position.y * 26.0 + position.x * 5.0) * smoothstep(0.7, 0.4, position.y));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uN; uniform vec3 uA, uB; varying vec3 vRep; varying vec3 vZona;${PANO}`)
      .replace('#include <color_fragment>', `
        if (pano(vRep, vZona) < 0.5) discard;
        vec3 cor = uA; vec2 q = vec2(vRep.x, vRep.y - 0.68); float frente = step(0.0, vRep.z);
        if (uN < 1.5) cor = mix(uA, uB, smoothstep(0.42, 0.5, abs(fract(vRep.y * 6.2) - 0.5) * 2.0));
        else if (uN < 2.5) { vec2 g = vec2(atan(vRep.x, vRep.z) * 3.2, vRep.y * 7.0); g.x += step(1.0, mod(g.y, 2.0)) * 0.5; cor = mix(uB, uA, smoothstep(0.22, 0.27, length(fract(g) - 0.5))); }
        else if (uN < 3.5) { vec2 h = q * 5.4; h.y += 0.15; h.x = abs(h.x); h.y -= 0.62 * sqrt(h.x + 0.001) * 0.9; cor = mix(uB, uA, smoothstep(0.86, 0.92, length(h * vec2(1.0, 1.1)) + (1.0 - frente) * 9.0)); }
        else if (uN < 4.5) { float an = atan(q.x, q.y); float st = length(q) * (1.0 + 0.0) ; float ra = mix(0.075, 0.18, pow(abs(cos(an * 2.5)), 2.2)); cor = mix(uB, uA, smoothstep(ra, ra + 0.012, st + (1.0 - frente) * 9.0)); }
        else { float cz = min(max(abs(q.x) - 0.032, abs(q.y + 0.01) - 0.17), max(abs(q.x) - 0.115, abs(q.y - 0.045) - 0.032)); cor = mix(uB, uA, smoothstep(0.0, 0.01, cz + (1.0 - frente) * 9.0)); }
        float barra = vZona.x > 0.4 ? 0.27 - dot(vec3(abs(vRep.x), vRep.yz) - vec3(0.5, 0.93, 0.12), vec3(0.79, -0.496, 0.364)) : vRep.y - 0.33;
        vec3 debrum = uN < 1.5 || uN > 4.5 ? mix(uA, vec3(0.05, 0.13, 0.35), uN < 1.5 ? 0.75 : 0.0) : uB;
        if (uN > 4.5) debrum = uB;
        cor = mix(debrum, cor, smoothstep(0.035, 0.042, barra));
        diffuseColor.rgb = cor;`);
  };
  m.customProgramCacheKey = () => 'capi-pano';
  return m;
}
