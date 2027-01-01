/** O mar da praia: ondinhas que vão e voltam na areia, espuma na beira e a areia que fica molhada. O mesmo mar aparece na cidade, pequeno. */
import * as THREE from 'three';

/** Altura da areia: reta onde ela pisa, desce devagar para o mar e sobe em montinhos dos lados. */
const RAMPA = 0.07, COMECA = -1.2;
const suave = (a: number, b: number, x: number) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
export function areiaEm(x: number, z: number): number {
  const lado = suave(3.4, 8.5, Math.abs(x)) * suave(-2.6, 1.2, z);
  const miolo = suave(1.9, 3.6, Math.hypot(x, (z - 0.9) * 0.8));
  return -RAMPA * Math.max(0, COMECA - z) + lado * (0.42 + 0.2 * Math.sin(x * 0.8 + 1) + 0.16 * Math.sin(z * 0.9 + x * 0.35)) + miolo * suave(-2.2, -0.6, z) * 0.035 * (Math.sin(x * 2.1 + z * 1.3) + Math.sin(z * 2.7 - x * 1.1));
}
/** O jeito que a beira do mar serpenteia na areia (igual aqui e no desenho). */
const curvaBeira = (x: number, t: number) => 0.2 * Math.sin(x * 0.9 + 1.3) + 0.12 * Math.sin(x * 2.3 + t * 0.35) + 0.05 * Math.sin(x * 5.1 - t * 0.6);

const GLSL = `uniform float uT, uMare, uMolha, uFundo, uNivel; uniform vec4 uC[3], uS; uniform vec3 uLado; uniform vec2 uAnda;
  float hs(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float rs(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
  float beira(float x) { return .2 * sin(x * .9 + 1.3) + .12 * sin(x * 2.3 + uT * .35) + .05 * sin(x * 5.1 - uT * .6); }`;

/** A onda do surfe [lugar parada]: a crista serpenteia de leve e vai baixando para os lados. */
const desvio = (x: number) => 0.24 * Math.sin(x * 0.42 + 0.6);
const lado = (x: number) => 1 - 0.55 * suave(2.5, 11, Math.abs(x - 0.6));
const ONDA_GLSL = `float desvio(float x) { return .24 * sin(x * .42 + .6); } float lado(float x) { return 1. - .55 * smoothstep(2.5, 11., abs(x - .6)); }
  // quanto a onda grande sobe e quanto a crista passa por cima da frente
  vec2 surfe(vec2 p) { if (uS.y < .001) return vec2(0.); float q = p.y - uS.x - desvio(p.x), k = uS.y * lado(p.x);
    return k * vec2(q > 0. ? exp(-q * q * 1.9) : exp(-q * q * .42), uS.z * (.62 * exp(-q * q * 6.) - .34 * exp(-(q - .75) * (q - .75) * 5.))); }`;
export interface Surfe { /** Onde a crista está. */ z: number; alto: number; /** 0 lombada mansa, 1 crista enrolando. */ bico: number; espuma: number }
export interface Crista { z: number; alto: number; espuma: number }
/** O vaivém de sempre: até onde a água chega e as ondas que vêm vindo. */
export interface Vaivem { /** Meio da beira. */ base: number; /** Quanto ela sobe na areia. */ sobe: number; /** Segundos de uma onda até a outra. */ volta: number }
export const CALMO: Vaivem = { base: -2.75, sobe: 1.0, volta: 6.4 };

export class Mar {
  readonly grupo = new THREE.Group();
  readonly u = {
    uT: { value: 0 }, uMare: { value: -2.6 }, uMolha: { value: -2 }, uFundo: { value: 1 },
    /** Quanto a água do fundo fica abaixo da areia. */
    uNivel: { value: 0.13 },
    uC: { value: [new THREE.Vector4(-99, 0, 0, 0), new THREE.Vector4(-99, 0, 0, 0), new THREE.Vector4(-99, 0, 0, 0)] },
    /** Até onde o mar vai para o lado: x maior que a + b·z (na cidade a terra continua do lado esquerdo). */
    uLado: { value: new THREE.Vector3(-999, 0, 0) },
    /** A onda do surfe, e quanto de água já passou por baixo da prancha. */
    uS: { value: new THREE.Vector4(-99, 0, 0, 0) }, uAnda: { value: new THREE.Vector2() },
  };
  vaivem: Vaivem = { ...CALMO };
  /** 0 a 1 dentro de uma onda: em 0 ela bate, sobe na areia e depois recua devagar. */
  fase = 0.4;
  /** Quando existe, é o jogo que manda nas ondas. */
  manda: Crista[] | null = null;
  private forca = 0.27;
  private readonly agua: THREE.Mesh;
  private malhas: THREE.BufferGeometry[] = [];

  constructor(detalhe = 1, /** Vai mais para os lados lá no fundo. */ private aberto = detalhe === 1) {
    const nz = Math.round(104 * detalhe);
    const g = this.malhas[0] = this.grade(Math.round(44 * detalhe), Array.from({ length: nz + 1 }, (_, j) => 1.9 - 60 * (j / nz) ** 2.15), 0);
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, transparent: true, depthWrite: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GLSL} varying vec3 vP; varying vec4 vR;
        float onda(vec3 p, float d) {
          float y = (.035 * sin((p.z + uAnda.y) * 1.3 + uT * 1.1 + sin(p.x * .4)) + .022 * sin((p.x + uAnda.x) * .9 + (p.z + uAnda.y) * .5 - uT * .8)) * smoothstep(.2, 3., d);
          for (int i = 0; i < 3; i++) { float q = p.z - uC[i].x - .45 * sin(p.x * .33 + float(i) * 2.1) - .16 * sin(p.x * .95 + float(i)); y += uC[i].y * (q > 0. ? exp(-q * q * 5.5) : exp(-q * q * 1.1)); }
          return max(y - uNivel, -${RAMPA} * max(0., ${COMECA.toFixed(2)} - p.z) + .014); }
        ${ONDA_GLSL}
        vec3 lugar(vec3 p, float d) { vec2 s = surfe(p.xz); return vec3(p.x, onda(p, d) + s.x, p.z + s.y); }`)
        .replace('#include <beginnormal_vertex>', `float dB = uMare + beira(position.x) - position.z;
          vec3 pB = lugar(position, dB); vP = pB; vR = vec4(position.xz + uAnda, position.z - uS.x - desvio(position.x), surfe(position.xz).x);
          vec3 objectNormal = normalize(cross(lugar(position + vec3(0., 0., .09), dB) - pB, lugar(position + vec3(.09, 0., 0.), dB) - pB));`)
        .replace('#include <begin_vertex>', 'vec3 transformed = pB;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL} varying vec3 vP; varying vec4 vR;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float d = uMare + beira(vP.x) - vP.z; d = min(d, (vP.x - uLado.x - uLado.y * vP.z - .3 * sin(vP.z * .8)) * 1.2);
          if (d < 0.) discard;
          float n = rs(vR.xy * 5. + vec2(0., uT * .25)), n2 = rs(vR.xy * 15. - vec2(uT * .2, 0.));
          vec3 raso = vec3(.50, .74, .68), meio = vec3(.13, .47, .52), fundo = vec3(.045, .25, .38);
          vec3 c = mix(mix(raso, meio, smoothstep(.1, 4.2 * uFundo, d)), fundo, smoothstep(3.5 * uFundo, 24. * uFundo, d));
          c *= .93 + .14 * rs(vec2(vR.x * .55, vR.y * 1.9 + uT * .35));
          c += .055 * smoothstep(.62, .9, rs(vec2(vR.x * 1.6 + uT * .2, vR.y * 5.5 - uT * .5))) * smoothstep(.8, 4., d);
          // onda do surfe: a luz passa pela água fininha do alto, com risquinhos que sobem
          float alt = uS.y > .001 ? clamp(vR.w / max(.45, uS.y), 0., 1.) : 0., fr = smoothstep(-.35, .1, vR.z);
          c = mix(c, vec3(.13, .52, .53), alt * fr * .8); c = mix(c, vec3(.42, .78, .70), smoothstep(.5, 1., alt) * fr * .75);
          c *= 1. - .16 * smoothstep(.35, .75, vR.z) * smoothstep(1.5, .9, vR.z) * smoothstep(.02, .3, alt);
          c += .10 * alt * fr * smoothstep(.55, .85, rs(vec2(vR.x * 4.5 + .4 * n, vR.y * .8)));
          float a = smoothstep(0., .05, d) * mix(.42, 1., smoothstep(.05, 1.7, d));
          // espuma: a rendinha da beira, o rastro que fica e a crista de cada onda
          float e = smoothstep(.2 + .16 * n, .03, d) * smoothstep(0., .03, d) + .75 * smoothstep(.5, .72, n * .6 + n2 * .4) * smoothstep(1.25, .25, d);
          for (int i = 0; i < 3; i++) { float q = vP.z - uC[i].x - .45 * sin(vP.x * .33 + float(i) * 2.1) - .16 * sin(vP.x * .95 + float(i));
            e += uC[i].z * (smoothstep(.34, .06, abs(q - .06)) * smoothstep(.12, .5, n * .55 + n2 * .45) + .6 * smoothstep(-1.5, -.1, q) * smoothstep(.1, -.1, q) * smoothstep(.45, .75, n * .5 + n2 * .5)); }
          float cr = uS.w * smoothstep(.05, .5, vR.w), ab = smoothstep(-1.5, -5., vP.x + .5 * sin(vR.y));
          e += cr * (smoothstep(.36 + .12 * n, .05, abs(vR.z - .06)) * smoothstep(.2, .55, n * .5 + n2 * .5) + .5 * smoothstep(-1.7, -.1, vR.z) * smoothstep(.1, -.1, vR.z) * smoothstep(.5, .8, n * .5 + n2 * .5)
            + ab * smoothstep(-.3, .1, vR.z) * smoothstep(1.9, .7, vR.z) * smoothstep(.22, .6, n * .6 + n2 * .4));
          e = clamp(e, 0., 1.);
          diffuseColor = vec4(mix(c, vec3(.96, .985, .98), e), max(a, e * .95 * smoothstep(0., .03, d)));`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.3, .95, clamp(diffuseColor.r * diffuseColor.r, 0., 1.));');
    };
    m.customProgramCacheKey = () => 'mar';
    const agua = this.agua = new THREE.Mesh(g, m);
    agua.name = 'mar';
    agua.receiveShadow = true;
    agua.frustumCulled = false;
    agua.renderOrder = 1;
    agua.raycast = () => {};
    this.grupo.add(agua);
  }
  /** As fileiras de água, da areia até o fundo; `junta` aproxima as colunas do meio. */
  private grade(nx: number, zs: number[], junta: number): THREE.BufferGeometry {
    const [p, ix]: [number[], number[]] = [[], []];
    zs.forEach((z, j) => {
      const w = 11 + (1.9 - z) * 0.74 + (this.aberto ? Math.max(0, -4 - z) * 0.5 : 0);
      for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1; p.push((u * (1 - junta) + u ** 3 * junta) * w, 0, z); if (i < nx && j < zs.length - 1) { const a = j * (nx + 1) + i; ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setIndex(ix);
    return g;
  }
  /** Surfando, o mesmo tanto de água fica juntinho em volta da onda grande (de `de` até `ate`), para ela sair bem redonda. */
  surfa(sim: boolean, de = 0, ate = 0): void {
    if (sim) this.malhas[1] ??= this.grade(44, [...Array.from({ length: 12 }, (_, i) => 1.9 + (de - 1.9) * (i / 12)), ...Array.from({ length: 62 }, (_, i) => de + (ate - de) * (i / 62)), ...Array.from({ length: 31 }, (_, i) => ate - (58 + ate) * (i / 30) ** 1.8)], 0.55);
    this.agua.geometry = this.malhas[sim ? 1 : 0];
    this.onda(null);
    this.u.uAnda.value.set(0, 0);
  }
  onda(o: Surfe | null): void { this.u.uS.value.set(o?.z ?? -99, o?.alto ?? 0, o?.bico ?? 0, o?.espuma ?? 0); }
  /** Onde aparece, no mundo, um ponto da água parada (perto da crista ele sobe e vai para a frente). */
  naOnda(x: number, z: number, out: THREE.Vector3): THREE.Vector3 {
    const s = this.u.uS.value, q = z - s.x - desvio(x), k = s.y * lado(x);
    return out.set(x, this.nivel(x, z), z + k * s.z * (0.62 * Math.exp(-q * q * 6) - 0.34 * Math.exp(-5 * (q - 0.75) ** 2)));
  }

  /** A areia com relevo, grãos e a faixa molhada que a onda deixa. */
  areia(): THREE.Mesh {
    const g = new THREE.BufferGeometry(), [nx, nz] = [76, 64];
    const [p, ix]: [number[], number[]] = [[], []];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const u = (i / nx) * 2 - 1, x = u * 9 + u ** 3 * 25, z = 15 - 23 * (j / nz);
      p.push(x, areiaEm(x, z), z);
      if (i < nx && j < nz) { const a = j * (nx + 1) + i; ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, this.materialAreia());
    m.receiveShadow = true;
    m.name = 'areia';
    return m;
  }
  materialAreia(): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({ color: 0xe2c591, roughness: 1 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL} varying vec3 vP;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float mo = smoothstep(.22, -.12, vP.z - uMolha - beira(vP.x));
          float g1 = rs(vP.xz * 3.1), g2 = hs(floor(vP.xz * 95.)), g3 = rs(vec2(vP.x * 2.2 + 1.6 * rs(vP.xz * .8), vP.z * 8.5));
          diffuseColor.rgb *= (.93 + .1 * g1) * (.955 + .09 * g2) * (1. - .075 * smoothstep(.45, .8, g3) * (1. - mo));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52, .37, .215) * (.95 + .1 * g1), mo * .78);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(1., .42, mo);');
    };
    m.customProgramCacheKey = () => 'areia';
    return m;
  }

  /** Beira da água agora, em x. */
  beira(x: number): number { return this.u.uMare.value + curvaBeira(x, this.u.uT.value); }
  /** Altura da água onde é fundo (para o que boia). */
  nivel(x: number, z: number): number {
    const t = this.u.uT.value;
    const { x: ax, y: az } = this.u.uAnda.value, s = this.u.uS.value;
    let y = 0.035 * Math.sin((z + az) * 1.3 + t * 1.1 + Math.sin(x * 0.4)) + 0.022 * Math.sin((x + ax) * 0.9 + (z + az) * 0.5 - t * 0.8);
    if (s.y > 0.001) { const q = z - s.x - desvio(x); y += s.y * lado(x) * Math.exp(-q * q * (q > 0 ? 1.9 : 0.42)); }
    this.u.uC.value.forEach((c, i) => { const q = z - c.x - 0.45 * Math.sin(x * 0.33 + i * 2.1) - 0.16 * Math.sin(x * 0.95 + i); y += c.y * (q > 0 ? Math.exp(-q * q * 5.5) : Math.exp(-q * q * 1.1)); });
    return y - this.u.uNivel.value;
  }
  passo(dt: number): void {
    const { u, vaivem: v } = this;
    u.uT.value = (u.uT.value + dt) % 3600;
    this.fase = (this.fase + dt / v.volta) % 1;
    const f = this.fase;
    // sobe depressa e volta devagar, como onda de verdade
    const q = f < 0.3 ? 1 - (1 - f / 0.3) ** 2.2 : 1 - suave(0.3, 1, f);
    u.uMare.value = v.base + v.sobe * q;
    u.uMolha.value = Math.max(u.uMare.value, u.uMolha.value - dt * 0.055 * v.sobe);
    u.uC.value.forEach((c, i) => {
      const m = this.manda;
      if (m) { const o = m[i]; if (o) c.set(o.z, o.alto, o.espuma, 0); else c.set(-99, 0, 0, 0); return; }
      const s = 1 - f + i; // a quantas ondas da areia ela está
      c.set(v.base + 0.35 - 7.6 * s, this.forca * Math.exp(-0.42 * s) * suave(0, 0.16, s), suave(1.5, 0.35, s) * suave(-0.02, 0.1, s) * 0.95 + 0.12 * suave(2.6, 1.4, s), 0);
    });
  }
}
/** Céu de dia claro: azul em cima, clarinho no horizonte e umas nuvens de verão. */
export function ceuPraia(topo = '#4fa5da', baixo = '#c4e6ee'): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const x = c.getContext('2d')!;
  const d = x.createLinearGradient(0, 0, 0, 256);
  d.addColorStop(0, topo); d.addColorStop(0.42, '#85c3e3'); d.addColorStop(0.7, baixo); d.addColorStop(1, baixo);
  x.fillStyle = d; x.fillRect(0, 0, 1024, 256);
  let s = 23;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // nuvens gordinhas de verão: base reta, gomos com o alto claro e a barriga azulada (a linha do mar fica perto de 184)
  for (const [cx, base, w, h] of [[90, 176, 62, 17], [250, 150, 88, 34], [420, 178, 44, 11], [560, 168, 104, 30], [735, 140, 60, 21], [880, 175, 78, 20]]) {
    const gomos = Array.from({ length: Math.round(w * 0.42) }, () => { const u = r() * 2 - 1, m = (1 - u * u) ** 0.8, q = h * (0.24 + 0.3 * m * r() + 0.12 * m); return [cx + u * w, base - q * 0.5 - r() * m * (h - q), q] as const; }).sort((p, q) => p[1] - q[1]);
    for (const [gx, gy, q] of gomos) {
      x.save(); x.translate(gx, gy); x.scale(1.25, 0.72);
      const k = Math.min(1, Math.max(0, (base - gy) / h)), tom = (a: number, b: number) => Math.round(a + (b - a) * k);
      const g = x.createRadialGradient(-q * 0.15, -q * 0.35, q * 0.1, 0, 0, q);
      g.addColorStop(0, `rgba(${tom(236, 255)},${tom(244, 254)},${tom(248, 251)},.95)`); g.addColorStop(0.62, `rgba(${tom(214, 246)},${tom(229, 250)},${tom(238, 251)},.8)`); g.addColorStop(1, `rgba(${tom(205, 238)},${tom(224, 246)},${tom(235, 250)},0)`);
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, q, 0, 6.3); x.fill();
      x.restore();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.x = 3;
  // acima do desenho o azul continua, para a lente aberta não achar o fim do céu
  const alto = new THREE.CylinderGeometry(58, 58, 60, 40, 1, true, Math.PI * 0.5, Math.PI).translate(0, 18, 0), uv = alto.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 2.5);
  const m = new THREE.Mesh(alto, new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  m.position.set(0, 7.6, 6);
  m.renderOrder = -5;
  m.frustumCulled = false;
  m.raycast = () => {};
  m.name = 'ceu';
  return m;
}
