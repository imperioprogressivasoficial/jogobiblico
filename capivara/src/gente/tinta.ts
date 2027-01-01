/** A tinta da gente: um material só para o corpo inteiro. Cada ponto traz cor, brilho, metal e o tipo da peça; olhos, pálpebras e boca são desenhados aqui, na pele de verdade, e a boca abre um buraco com dentes e língua lá dentro. */
import * as THREE from 'three';

/** Medidas do rosto, guardadas com o corpo por ferramentas/gente.py. */
export interface Medidas { by: number; bw: number; dy: number; sorri: number; abre: number; torto: number; pele: number; iris: number; olho: number; barba: [number, number]; bola?: [number, number, number]; tatu?: number }
export interface Uni {
  /** Abre, sorriso (-1 a 1), largura, canto torto. */ uBoca: { value: THREE.Vector4 };
  /** Pisca do olho esquerdo e do direito, olhinho de riso, tristeza. */ uOlho: { value: THREE.Vector4 };
  uOlhar: { value: THREE.Vector2 }; uOnde: { value: THREE.Vector4 }; uPele: { value: THREE.Color }; uIris: { value: THREE.Color }; /** Cor da barba na pele e a força dela. */ uBarba: { value: THREE.Vector4 }; uCora: { value: number }; uTatu: { value: THREE.Texture | null }; uBola: { value: THREE.Vector3 };
}
/** O corte que troca a roupa: altura, lado que some (1 = em cima, -1 = embaixo) e o brilho da linha. */
export type Corte = { value: THREE.Vector3 };
export const uniforme = (m: Medidas): Uni => ({ uBoca: { value: new THREE.Vector4(m.abre, m.sorri, 1, m.torto) }, uOlho: { value: new THREE.Vector4() }, uOlhar: { value: new THREE.Vector2() }, uOnde: { value: new THREE.Vector4(m.by, m.bw, m.dy, m.olho) }, uPele: { value: new THREE.Color(m.pele) }, uIris: { value: new THREE.Color(m.iris) }, uBarba: { value: ((c) => new THREE.Vector4(c.r, c.g, c.b, m.barba[1]))(new THREE.Color(m.barba[0])) }, uCora: { value: 0 }, uTatu: { value: null }, uBola: { value: new THREE.Vector3(...(m.bola ?? [0, 0, 0])) } });

const VERTICE = /* glsl */ `
attribute vec4 aMat; varying vec4 vMat; varying vec3 vOnde; uniform vec4 uBoca, uOnde;`;
/** O queixo desce com a boca: a barba e os dentes de baixo vão junto. */
const QUEIXO = /* glsl */ `
#include <begin_vertex>
vMat = aMat; vOnde = position; float tipo = floor(aMat.z * 255. + .5);
if (tipo == 1. || tipo == 5. || tipo == 6.) { float q = smoothstep(uOnde.x + .010, uOnde.x - .075, position.y) * smoothstep(-.10, .16, position.z) * uBoca.x; transformed.y -= q * .050; transformed.z -= q * .012; }`;
const FRAGMENTO = /* glsl */ `
varying vec4 vMat; varying vec3 vOnde; uniform vec4 uBoca, uOlho, uOnde; uniform vec2 uOlhar; uniform vec3 uPele, uIris; uniform vec4 uBarba; uniform float uCora; uniform vec3 uBola, uCorte;
#ifdef TATU
uniform sampler2D uTatu;
#endif
/* x: quanto falta para entrar na boca aberta (negativo = dentro); y: distância da linha da boca fechada; z: 1 em cima, -1 embaixo; w: menor que 1 na faixa dos dentes de cima */
vec4 boca(vec2 p) {
  float w = uOnde.y * uBoca.z, x = p.x / w, k = max(0., 1. - x * x), c = uOnde.x + uBoca.y * .034 * (x * x - .35) + uBoca.w * .020 * x, a = uBoca.x;
  float cima = c + a * .020 * pow(k, .7), baixo = c - a * .078 * pow(k, .62), fora = (abs(x) - 1.) * w;
  float d = max(max(p.y - cima, baixo - p.y), fora + (a < .02 ? 1. : 0.)); return vec4(d, length(max(vec2(fora, max(p.y - cima, baixo - p.y)), 0.)), sign(p.y - c), (cima - p.y) / max(.001, min(.040, (cima - baixo) * .55)));
}`;
const COR = /* glsl */ `
#include <color_fragment>
float tipo = floor(vMat.z * 255. + .5), brilho = vMat.x, metal = vMat.y; vec3 luzinha = vec3(0.);
float corte = (vOnde.y + .012 * sin(vOnde.x * 31.) - uCorte.x) * uCorte.y; if (corte > 0.) discard; luzinha += vec3(.25, 1., .92) * smoothstep(-.055, 0., corte) * uCorte.z;
if (tipo == 1. || tipo == 5.) { /* a beirada da barba: a mesma conta de ferramentas/gente.py. Na pele é sombra pintada; no volume, o corte certinho */
  float s = abs(vOnde.x) + (tipo == 1. ? .013 * smoothstep(.20, .34, abs(vOnde.x)) * step(.5, uBarba.w) : 0.), y = vOnde.y, topo = max(1.364 - .36 * s, 1.196 + .40 * s + .26 * smoothstep(.31, .38, s));
  float rala = 1. - uBarba.w, b = smoothstep(.016 + rala * .05, -.016 - rala * .03, y - topo) * smoothstep(-.07 - rala * .05, .01 + rala * .30, vOnde.z - .10 * smoothstep(1.25, 1.12, y)) * smoothstep(1.06, 1.12, y) * (1. - .7 * exp(-(pow(s / .020, 2.) + pow((y - 1.352) / .016, 2.))) * step(.2, vOnde.z));
  if (tipo == 5. && b < .72) discard; if (tipo == 1.) diffuseColor.rgb = mix(diffuseColor.rgb, uBarba.rgb, smoothstep(0., .8, b) * uBarba.w); }
if (tipo == 1. || tipo == 5.) {
  if (vOnde.z > .15) {
    vec4 b = boca(vOnde.xy); float beira = b.x < 0. ? smoothstep(.56, .46, dot(normalize(vNormal), normalize(vViewPosition))) : 0.; if (b.x < 0. && beira < .5) discard; /* de lado, a boca aberta mostra o fundo dela, e não o cenário atrás */
    float perto = max(b.y, 0.), x = abs(vOnde.x) / (uOnde.y * uBoca.z), fino = smoothstep(1.16, .72, x);
    float labio = smoothstep(b.z > 0. ? .017 : .024, .004, perto) * fino; diffuseColor.rgb = mix(diffuseColor.rgb, tipo == 1. ? uPele * vec3(.80, .46, .42) : vec3(.62, .25, .20), labio * .62);
    float linha = smoothstep(.0062, .0018, perto) * smoothstep(1.10, .96, x); diffuseColor.rgb *= 1. - .78 * linha;
    /* covinha no canto do sorriso e sombra embaixo do lábio */
    vec2 canto = vec2(abs(vOnde.x) - uOnde.y * uBoca.z * 1.10, vOnde.y - (uOnde.x + uBoca.y * .024)); diffuseColor.rgb *= 1. - .20 * exp(-dot(canto, canto) / .00022) * max(uBoca.y, 0.);
    brilho = mix(brilho, .42, labio); if (beira > 0.) { diffuseColor.rgb = mix(vec3(.72, .68, .60), vec3(.13, .022, .022), smoothstep(.92, 1.08, b.w)); brilho = .3; }
    if (tipo == 1.) diffuseColor.rgb = mix(diffuseColor.rgb, uPele * vec3(1.02, .62, .55), uCora * .5 * exp(-(pow((abs(vOnde.x) - .215) / .075, 2.) + pow((vOnde.y - 1.385) / .055, 2.))));
  }
} else if (tipo == 2.) {
  float l = sign(vOnde.x), fecha = l > 0. ? uOlho.x : uOlho.y; vec2 o = vec2(abs(vOnde.x) - .155, vOnde.y - 1.515) / uOnde.w, i = vec2(vOnde.x - .155 * l, vOnde.y - 1.512) / uOnde.w - uOlhar * vec2(.020, .018) - vec2(-.006 * l, 0.);
  float r = length(i * vec2(1., .90)), ang = atan(i.y, i.x);
  vec3 c = vec3(.90, .885, .87) * (1. - .30 * smoothstep(.02, .095, o.y)) * (1. - .16 * smoothstep(.045, .078, abs(o.x)));
  vec3 ir = uIris * (.55 + 1.9 * pow(clamp(.5 - i.y / .105, 0., 1.), 1.6)) * (.90 + .10 * sin(ang * 34.) * sin(ang * 13. + 1.)); ir = mix(ir, uIris * .22, smoothstep(.040, .052, r)); ir = mix(vec3(.012, .009, .011), ir, smoothstep(.026, .031, r));
  c = mix(ir, c, smoothstep(.0510, .0545, r)); brilho = .09;
  luzinha += vec3(1.) * (smoothstep(.0155, .0125, length(i - vec2(.017, .024))) + .75 * smoothstep(.0075, .0055, length(i - vec2(-.018, -.020))));
  /* pálpebras: descem da testa e sobem da bochecha, com a linha dos cílios na beirada */
  float cu = o.x * o.x * 9.0, sobe = .083 - cu * .9 - uOlho.w * (.020 - .10 * o.x * 1.), desce = -.094 + cu * .9 + uOlho.z * .050, meio = mix(-.045, -.022, uOlho.z); float cima = mix(sobe, meio - cu * .35, fecha), baixo = mix(desce, meio - cu * .35, fecha);
  float pc = smoothstep(-.0015, .0015, o.y - cima), pb = smoothstep(-.0015, .0015, baixo - o.y), cil = max(smoothstep(.0125, .0085, abs(o.y - cima - .002)), smoothstep(.0045, .0020, abs(o.y - baixo)) * .55);
  vec3 palp = uPele * (.86 + .10 * smoothstep(0., .05, o.y - cima)); c = mix(c, palp, max(pc, pb)); luzinha *= 1. - max(pc, pb); brilho = mix(brilho, .6, max(pc, pb)); c = mix(c, vec3(.045, .026, .022), cil); luzinha *= 1. - cil; brilho = mix(brilho, .7, cil);
  diffuseColor.rgb = c;
} else if (tipo == 6.) brilho = diffuseColor.g > .3 ? .28 : .65;
/* tatuagem tribal: o desenho dá a volta no braço, do ombro ao punho */
#ifdef TATU
else if (tipo == 4.) {
  vec3 A = vec3(.215, .945, -.005), B = vec3(.362, .768, -.015), C = vec3(.464, .586, .030), p = vOnde, u1 = normalize(B - A), u2 = normalize(C - B); float l1 = length(B - A), l2 = length(C - B), t1 = dot(p - A, u1), t2 = dot(p - B, u2), q = smoothstep(-.03, .03, dot(p - B, normalize(u1 + u2)));
  vec3 e = normalize(mix(u1, u2, q)), c = mix(A + u1 * t1, B + u2 * t2, q), f = normalize(vec3(0., 0., 1.) - e * e.z), o = cross(f, e); float t = mix(t1, l1 + t2, q) / (l1 + l2), g = atan(dot(p - c, f), dot(p - c, o)) / 6.2831853;
  float m = textureGrad(uTatu, vec2(g, t * 1.02), dFdx(vec2(fract(g + .5) > .1 && fract(g + .5) < .9 ? g : fract(g + .5), t)), dFdy(vec2(fract(g + .5) > .1 && fract(g + .5) < .9 ? g : fract(g + .5), t))).r;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.050, .046, .052) + diffuseColor.rgb * .05, smoothstep(.25, .7, m) * .90 * smoothstep(1.0, .985, t));
}
#endif
/* a bolinha do Príncipe: o risco turquesa dá a volta nela */
else if (tipo == 8.) { vec3 b = normalize(vOnde - uBola); b = vec3(b.x * .8 + b.z * .6, b.y, b.z * .8 - b.x * .6); float k = abs(b.z * .85 - 1.3 * (b.x * b.x - b.y * b.y)); diffuseColor.rgb = mix(vec3(.030, .36, .40), diffuseColor.rgb, smoothstep(.13, .19, k)); }
diffuseColor.rgb *= mix(1., vMat.w, .55);`;

/** O material do corpo, com as uniformes do rosto. */
export function tinta(u: Uni, uCorte: Corte = { value: new THREE.Vector3(9, 1, 0) }): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1.15 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uCorte });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${VERTICE}`).replace('#include <begin_vertex>', QUEIXO).replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = pow(vColor.rgb, vec3(2.2));')
      /* o fundo da boca mora rente à pele: na conta da profundidade ele fica 4 cm mais para trás, e só aparece pelo buraco que a boca abre */
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (tipo == 6.) { vec4 fundo = projectionMatrix * (mvPosition - vec4(0., 0., .04 * length(modelMatrix[1].xyz), 0.)); gl_Position.z = fundo.z / fundo.w * gl_Position.w; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${FRAGMENTO}`).replace('#include <color_fragment>', COR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = brilho;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
if (tipo == 3.) { vec3 v = normalize(vViewPosition); float f = pow(1. - max(0., dot(normal, v)), 2.2); vec2 n = normal.xy; luzinha += diffuseColor.rgb * .9 * smoothstep(-.25, .75, n.y) * .5 + vec3(.55, .75, .85) * f * .55 + vec3(.85, .95, 1.) * smoothstep(.10, .07, abs(fract((vOnde.x + vOnde.y * .55 + n.x * .10) * 3.4 + .12) - .5)) * .16; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += luzinha;')
      .replace('#include <aomap_fragment>', 'float ao = vMat.w; reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao;');
  };
  if (u.uTatu.value) m.defines = { ...m.defines, TATU: '' };
  m.customProgramCacheKey = () => (u.uTatu.value ? 'gente-t' : 'gente');
  return m;
}
