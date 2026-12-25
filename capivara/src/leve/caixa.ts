/** Caixa de cantos arredondados: igualzinha à do three.js, só que cada ponto aparece uma vez (a de lá repete cada ponto em até seis triângulos).
 *  Gasta um quarto da memória, a placa de vídeo faz um quarto das contas e a montagem é bem mais rápida, porque o molde só é calculado uma vez. */
import * as THREE from 'three';

interface Molde { n: number; lado: Float32Array; reto: Float32Array; arco: Float32Array; ix: Uint16Array }
const moldes = new Map<number, Molde>();
/** Qual eixo cada face usa no desenho da textura: [eixo de u, inverte u, eixo de v], na ordem direita, esquerda, cima, baixo, frente, trás. */
const FACES: [number, boolean, number][] = [[2, false, 1], [2, true, 1], [0, true, 2], [0, true, 2], [0, true, 1], [0, false, 1]];
const V_INVERTE = [true, true, false, true, true, true];

function molde(seg: number): Molde {
  let m = moldes.get(seg);
  if (m) return m;
  const t = seg * 2 + 1, meia = 0.5 / t, b = new THREE.BoxGeometry(1, 1, 1, t, t, t), p = b.attributes.position, n = p.count, porFace = (t + 1) ** 2;
  m = { n, lado: new Float32Array(n * 3), reto: new Float32Array(n * 3), arco: new Float32Array(n * 2), ix: b.index!.array as Uint16Array };
  const v = new THREE.Vector3(), q = new THREE.Vector3(), dir = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i);
    const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)];
    v.set(v.x - s[0] * meia, v.y - s[1] * meia, v.z - s[2] * meia).normalize();
    m.lado.set(s, i * 3); v.toArray(m.reto, i * 3);
    // quanto do arco já passou, para a textura não esticar nos cantos; o sinal diz de que lado do meio o ponto está
    const f = Math.floor(i / porFace), [eu, , ev] = FACES[f];
    dir.set(0, 0, 0).setComponent(f >> 1, f % 2 ? -1 : 1);
    [eu, ev].forEach((e, k) => {
      q.copy(v).setComponent(k ? eu : ev, 0).normalize();
      m!.arco[i * 2 + k] = (1 - q.angleTo(dir) / (Math.PI / 4)) * (Math.sign(q.getComponent(e)) === 1 ? 1 : -1) || (Math.sign(q.getComponent(e)) === 1 ? 1e-9 : -1e-9);
    });
  }
  b.dispose();
  moldes.set(seg, m);
  return m;
}

export class CaixaRedonda extends THREE.BufferGeometry {
  constructor(w = 1, h = 1, d = 1, seg = 2, raio = 0.1, textura = true) {
    super();
    raio = Math.min(w / 2, h / 2, d / 2, raio);
    const { n, lado, reto, arco, ix } = molde(seg), t = [w, h, d], b = t.map((x) => x / 2 - raio), p = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) p[i] = b[i % 3] * lado[i] + reto[i] * raio;
    this.setIndex(new THREE.BufferAttribute(ix.slice(), 1));
    this.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.setAttribute('normal', new THREE.BufferAttribute(reto.slice(), 3));
    if (!textura) return;
    const uv = new Float32Array(n * 2), porFace = n / 6, volta = Math.PI * raio / 2;
    const conta = (a: number, comp: number) => { const meio = Math.max(comp - 2 * raio, 0), q = 0.5 * volta / (volta + meio); return a > 0 ? a * q : meio / (volta + meio) + q + q * (1 + a); };
    for (let i = 0; i < n; i++) {
      const f = Math.floor(i / porFace), [eu, inv, ev] = FACES[f], u = conta(arco[i * 2], t[eu]), v = conta(arco[i * 2 + 1], t[ev]);
      uv[i * 2] = inv ? 1 - u : u; uv[i * 2 + 1] = V_INVERTE[f] ? 1 - v : v;
    }
    this.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
}
