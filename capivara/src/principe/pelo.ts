/** O pelo do Príncipe: o curtinho em camadas, penteado para onde deita, e por cima as mechas compridas da juba, do peito e do rabo. */
import * as THREE from 'three';

export interface Uni { uT: { value: number }; /** Para onde as pontas ficam para trás (embalo e vento), no espaço do modelo. */ uVento: { value: THREE.Vector3 }; uArrepia: { value: number }; uMolha: { value: number }; /** 0 a 1: precisa de banho. */ uSujo: { value: number }; /** Com menos mechas, cada uma fica mais larga para continuar cobrindo. */ uLarga: { value: number }; /** A linha da boca: altura, quanto sobe nos cantos, meia largura e o fundo. */ uLabio: { value: THREE.Vector4 }; /** Lugar do olho (x, y), tamanho e se está fechado: a linha do sono é desenhada no pelo. */ uOlho: { value: THREE.Vector4 } }
export const uniforme = (): Uni => ({ uT: { value: 0 }, uVento: { value: new THREE.Vector3() }, uArrepia: { value: 0 }, uMolha: { value: 0 }, uSujo: { value: 0 }, uLarga: { value: 1 }, uLabio: { value: new THREE.Vector4(0, 0, 0, 0) }, uOlho: { value: new THREE.Vector4(0, 0, 1, 0) } });

const RUIDO = /* glsl */ `
  float h1(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float ru(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
/** Pelo claro deixa a luz passar pelas pontas: a beirada acende um pouco, morna. */
const BEIRA = /* glsl */ `float borda = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.6);
  outgoingLight += diffuseColor.rgb * vec3(1.0, 0.86, 0.70) * borda * FORCA;
  #include <opaque_fragment>`;

/** A borda dos fios some por amostras; o fundo da tela continua opaco (senão a página aparecia por trás, em pontinhos claros). */
const OPACO = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;

/** Uma camada do pelo curto (0 = pele). */
export function camada(u: number, uni: Uni): THREE.Material {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0, alphaToCoverage: u > 0, ...(u > 0 ? OPACO : {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uL: { value: u } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aPelo; attribute vec3 aRumo; uniform float uL, uArrepia, uMolha; uniform vec3 uVento; varying vec3 vRep; varying float vPelo;`)
      // por baixo do queixo e da barriga o pelo branco continua claro: a luz se espalha entre os fios
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(normal, vec3(0.0, 0.62, 0.62), clamp(0.15 - normal.y, 0.0, 1.0) * 0.8) + vec3(0.0, 0.14, 0.08));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRep = position; vPelo = aPelo; float comp = aPelo * (1.0 - 0.6 * uMolha);
        transformed += normal * comp * uL * (0.80 - 0.34 * uL * (1.0 - uArrepia)) + (aRumo * 0.95 + uVento * 0.5) * comp * uL * uL;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uL, uMolha, uSujo; uniform vec4 uLabio, uOlho; varying vec3 vRep; varying float vPelo; ${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float tufo = ru(vRep * 13.0); float fio = 0.5;
        // o lábio é desenhado ponto a ponto, para a beirada sair lisa: escuro por dentro, linha marrom por fora
        float ls = abs(vRep.x), ld = abs(vRep.y - (uLabio.x + uLabio.y * pow(ls, 1.8) + 0.05 * clamp(0.76 - vRep.z, 0.0, 0.3)));
        float naBoca = step(uLabio.w, vRep.z) * smoothstep(uLabio.z + 0.010, uLabio.z - 0.002, ls), fina = mix(1.0, 0.42, smoothstep(0.050, uLabio.z, ls)), dentro = naBoca * (1.0 - smoothstep(0.0062, 0.0085, ld / fina)), beico = naBoca * (1.0 - smoothstep(0.0095, 0.0130, ld / fina));
        if (uL > 0.0 && naBoca > 0.5 && ld < 0.014) discard;
        // de olho fechado, a pele em volta fica da cor do pelo e sobra só a linha curva dos cílios
        vec2 oe = (vec2(ls, vRep.y) - uOlho.xy) / uOlho.z; float perto = uOlho.w * step(0.5, vRep.z) * (1.0 - smoothstep(1.5, 2.5, length(oe * vec2(1.0, 0.8) + vec2(0.0, 0.25)))), cil = abs(oe.y + 0.42 - 0.46 * oe.x * oe.x) / (1.0 + 0.8 * abs(oe.x)), risco = uOlho.w * step(0.5, vRep.z) * (1.0 - smoothstep(0.10, 0.17, cil)) * (1.0 - smoothstep(0.92, 1.04, abs(oe.x)));
        if (uL > 0.0 && risco > 0.02) discard;
        diffuseColor.rgb = mix(diffuseColor.rgb, max(diffuseColor.rgb, vec3(0.80, 0.70, 0.56)), perto);
        if (uL > 0.0) {
          if (vPelo < 0.004) discard;
          vec3 q = mat3(0.36,0.48,-0.8, -0.8,0.6,0.0, 0.48,0.64,0.6) * vRep * 158.0; vec3 id = floor(q);
          vec3 c = fract(q) - 0.5 - (vec3(h1(id + 3.1), h1(id + 7.7), h1(id + 11.3)) - 0.5) * 0.55; fio = h1(id);
          float fino = 1.0 - uL / ((fio * 0.55 + 0.45) * (0.80 + 0.40 * tufo)); if (fino <= 0.0) discard;
          float ra = 0.22 + 0.52 * fino, dc = length(c), fw = fwidth(dc); diffuseColor.a = 1.0 - smoothstep(ra - fw, ra + fw, dc); if (diffuseColor.a < 0.05) discard;
        }
        diffuseColor.rgb *= mix(mix(vec3(1.0), vec3(0.90, 0.85, 0.77), min(1.0, vPelo * 26.0)), vec3(1.05), min(1.0, uL * 1.6)) * (0.93 + 0.12 * tufo) * (0.93 + 0.14 * fio) * mix(1.0, 0.7, uMolha) * mix(vec3(1.0), vec3(0.62, 0.50, 0.38), uSujo * smoothstep(0.42, 0.62, ru(vRep * 4.6)));
        diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.055, 0.026, 0.022), beico * 0.92), vec3(0.052, 0.011, 0.018) * (0.55 + 0.45 * smoothstep(uLabio.w, uLabio.w + 0.20, vRep.z)), dentro);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.060, 0.028, 0.022), risco);`)
      // com a boca aberta o queixo vira para baixo: a pele de lá não pode aparecer cinza entre as mechas
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 cima = normalize((viewMatrix * vec4(0.0, 1.0, 0.5, 0.0)).xyz); normal = normalize(normal + cima * max(0.0, 0.42 - dot(normal, cima)) * 1.15 * smoothstep(0.35, 0.6, vRep.z)); }`)
      .replace('#include <opaque_fragment>', BEIRA.replace('FORCA', '0.22 * (0.3 + 0.7 * uL)'));
  };
  m.customProgramCacheKey = () => `lulu-curto${+(u > 0)}`;
  return m;
}

/** As mechas compridas: fitas de fios que nascem na pele, sobem, tombam para o lado penteado e caem com o peso. */
export function mechas(folha: THREE.Texture, uni: Uni): THREE.Material {
  const m = new THREE.MeshStandardMaterial({ map: folha, vertexColors: true, roughness: 0.82, metalness: 0, side: THREE.DoubleSide, alphaToCoverage: true, ...OPACO });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aFita, aSorte; attribute vec3 aRumo; uniform float uT, uArrepia, uMolha, uLarga; uniform vec3 uVento; varying float vAlto, vTom; varying vec3 vRaiz;`)
      // aFita: lado (-1 a 1), altura (0 a 1), comprimento, largura; aSorte: giro, tom, quanto ergue, quanto cai
      .replace('#include <beginnormal_vertex>', `vec3 nn = normalize(normal), dd = normalize(aRumo); float hh = aFita.y, cc = aFita.z * (1.0 - 0.22 * uMolha), er = mix(aSorte.z, 1.0, uArrepia * 0.6);
        vec3 ld = normalize(cross(nn, dd)); float gi = (aSorte.x - 0.5) * 1.5; vec3 lado = normalize(ld * cos(gi) + nn * sin(gi));
        // a luz bate na mecha como bateria no corpo, com a ponta virando para cima: fica fofo, sem listra dura
        // pelo branco espalha a luz: por baixo do queixo e da bochecha não fica escuro
        vec3 na = mix(nn, vec3(nn.x * 0.4, 0.62, 0.62), clamp(0.15 - nn.y, 0.0, 1.0) * 0.85) + vec3(0.0, 0.18, 0.08);
        vec3 objectNormal = normalize(na + dd * vec3(0.24, 0.05, 0.24) * hh + ld * aFita.x * 0.16);`)
      .replace('#include <begin_vertex>', `float ba = sin(uT * 1.7 + aSorte.x * 6.28 + position.x * 5.0) * 0.5 + sin(uT * 2.9 + aSorte.y * 6.28) * 0.3;
        vec3 eixo = nn * er * (hh - 0.38 * hh * hh) + dd * (1.0 - er * 0.55) * (0.55 * hh + 0.42 * hh * hh) + vec3(0.0, -1.0, 0.0) * aSorte.w * hh * hh * (0.6 + 0.4 * uMolha);
        vec3 transformed = position - nn * 0.012 + eixo * cc + (uVento * (0.65 + 0.5 * aSorte.y) + ld * ba * 0.045) * cc * hh * hh + lado * aFita.x * aFita.w * uLarga * (1.0 - 0.45 * uMolha) * (0.72 + 0.62 * hh - 0.5 * hh * hh);
        vAlto = hh; vTom = aSorte.y; vRaiz = position;`)
      // sentado ou deitado, a ponta do pelo encosta no chão em vez de atravessar
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n transformed.y = max(transformed.y, 0.008 + 0.03 * aSorte.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMolha, uSujo; varying float vAlto, vTom; varying vec3 vRaiz;\n' + RUIDO)
      .replace('#include <map_fragment>', `vec4 fo = texture2D(map, vMapUv); float al = clamp((fo.a - 0.40) / max(fwidth(fo.a), 0.40) + 0.5, 0.0, 1.0);
        al *= 1.0 - 0.62 * smoothstep(0.50, 1.0, vAlto); if (al < 0.06) discard; diffuseColor.a = al; diffuseColor.rgb *= (0.66 + 0.41 * fo.r) * mix(0.84, 1.03, smoothstep(0.0, 0.45, vAlto)) * (0.96 + 0.07 * vTom) * (0.94 + 0.10 * ru(vRaiz * 8.0)) * mix(vec3(1.0), vec3(0.98, 0.90, 0.91), smoothstep(0.62, 1.0, vAlto) * step(0.45, vTom)) * mix(1.0, 0.68, uMolha) * mix(vec3(1.0), vec3(0.62, 0.50, 0.38), uSujo * smoothstep(0.42, 0.62, ru(vRaiz * 4.6)));`)
      // a mecha que nasce rente ao lábio pegou a cor escura dele: volta para o creme da bochecha
      .replace('#include <color_fragment>', `{ vec3 k = vColor.rgb; float lu = max(k.r, max(k.g, k.b)), sa = 1.0 - min(k.r, min(k.g, k.b)) / max(lu, 0.001); diffuseColor.rgb *= mix(k, vec3(0.88, 0.81, 0.69), smoothstep(0.78, 0.60, lu) * smoothstep(0.42, 0.24, sa)); }`)
      // a fita é vista dos dois lados com a mesma luz
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); { vec3 vv = normalize(vViewPosition); normal = normalize(normal + vv * max(0.0, 0.30 - dot(normal, vv)) * 1.1); } { vec3 cima = normalize((viewMatrix * vec4(0.0, 1.0, 0.5, 0.0)).xyz); normal = normalize(normal + cima * max(0.0, 0.42 - dot(normal, cima)) * 1.15); normal = normalize(mix(normal, cima, 0.72 * smoothstep(0.30, 0.50, vRaiz.z) * smoothstep(1.32, 1.18, vRaiz.y) * smoothstep(0.70, 0.90, vRaiz.y))); } vec3 nonPerturbedNormal = normal;')
      .replace('#include <opaque_fragment>', BEIRA.replace('FORCA', '0.26 * (0.25 + 0.75 * vAlto)'));
  };
  m.customProgramCacheKey = () => 'lulu-mecha';
  return m;
}
