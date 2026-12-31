/** O rosto do Príncipe: olhos brilhantes com pálpebras, nariz castanho, dentinhos de baixo e a língua. */
import * as THREE from 'three';

/** As medidas do rosto, guardadas junto com o corpo. */
export interface Medidas { olho: number; ox: number; oy: number; oz: number; nariz: number; ny: number; foc: number; boca: 'aberta' | 'lingua' | 'fechada'; lb: number; ly: number; sorri: number; dentes: number }
export interface Cara { pisca: number; feliz: number; triste: number; olha: THREE.Vector2; lingua: number; abre: number; t: number }
export interface Rosto { passo(c: Cara): void }
const CABECA = 4, QUEIXO = 5;

/** Olho de cachorro bem de perto: pupila grande, íris castanho-mel que clareia embaixo, contorno escuro e macio. */
function iris(): THREE.Texture {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')!, d = x.createImageData(512, 256), su = (a: number, b: number, v: number) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
  for (let j = 0; j < 256; j++) for (let i = 0; i < 512; i++) {
    const r = j / 255, a = (i / 512) * Math.PI * 2, baixo = 0.5 + 0.5 * Math.cos(a - Math.PI * 1.5), pup = 1 - su(0.185, 0.225, r), lim = su(0.335, 0.41, r), fio = 0.90 + 0.10 * Math.sin(i * 0.92) * Math.sin(i * 0.37 + 1), luz = (0.42 + 0.95 * baixo ** 1.5) * fio * (0.75 + 0.35 * su(0.2, 0.34, r));
    const q = [52 * luz, 31 * luz, 22 * luz].map((v, k) => { const w = v * (1 - pup) + [7, 6, 8][k] * pup; return w * (1 - lim) + [20, 12, 11][k] * lim; }), o = (j * 512 + i) * 4; d.data.set([...q, 255], o);
  }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
/** Nariz de cachorro: mais largo em cima, com as duas narinas e o risco no meio. */
function nariz(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 56, 40), p = g.getAttribute('position'), cor = new Float32Array(p.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const z = v.z; let e = 1; v.x *= 1 + 0.16 * v.y - 0.10 * Math.max(0, -v.y); const f = Math.max(0, z);
    const nar = Math.exp(-(((Math.abs(v.x) - 0.46 - 0.10 * v.y) / 0.20) ** 2 + ((v.y + 0.10) / 0.24) ** 2)) * f, asa = Math.exp(-(((Math.abs(v.x) - 0.80) / 0.20) ** 2 + ((v.y + 0.28) / 0.22) ** 2)) * f, risco = Math.exp(-((v.x / 0.055) ** 2)) * f * Math.max(0, Math.min(1, 0.35 - v.y));
    v.z -= nar * 0.62 + risco * 0.16; e = 1 - 0.88 * Math.min(1, nar * 1.35) - 0.45 * risco; v.x += asa * 0.05 * Math.sign(v.x); p.setXYZ(i, v.x * 0.0445, v.y * 0.0325, v.z * 0.030); const b = 0.9 + 0.1 * v.y; cor.set([0.165 * e * b, 0.098 * e * b, 0.088 * e * b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.computeVertexNormals(); return g;
}
/** Língua macia, com o risco do meio. Guardada, descansa na boca; para fora, passa do lábio e pende para baixo. */
function lingua(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 28, 36); g.rotateX(Math.PI / 2); const p = g.getAttribute('position'), fora = new Float32Array(p.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const l = 1 - 0.16 * Math.max(0, -v.z), y = (v.y - 0.45 * Math.exp(-((v.x / 0.20) ** 2)) * Math.max(0, v.y)) * 0.0085, x = v.x * l * 0.043, u = (v.z + 1) / 2;
    p.setXYZ(i, x, y, -0.035 + u * 0.105);
    // para fora: anda reto até o lábio e daí dobra
    const c = -0.035 + u * 0.215, d = Math.max(0, c - 0.092), q = Math.min(1.25, d / 0.040), zz = Math.min(c, 0.092) + (d > 0 ? Math.sin(q) * 0.032 : 0), yy = d > 0 ? -(1 - Math.cos(q)) * 0.032 - Math.max(0, d - 0.050) * 0.9 : 0;
    fora.set([x * (1 + 0.10 * u), yy + y * Math.cos(q) + 0.004, zz + y * Math.sin(q) * (d > 0 ? 1 : 0)], i * 3);
  }
  g.morphAttributes.position = [new THREE.BufferAttribute(fora, 3)]; g.computeVertexNormals(); return g;
}
const PALPEBRA = new THREE.Color(0xc3a183), PELO_CLARO = new THREE.Color(0xd8c4aa);
export function rosto(K: Medidas, prega: (osso: number, o: THREE.Object3D) => void): Rosto {
  const R = K.olho, e = R / 0.03, OLHO = [K.ox, K.oy, K.oz + 0.0125 - R];
  const vidro = new THREE.MeshPhysicalMaterial({ map: iris(), roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.1 }), branco = new THREE.MeshBasicMaterial({ color: 0xffffff }), palp = new THREE.MeshStandardMaterial({ color: PALPEBRA, roughness: 0.95 }), rimel = new THREE.MeshStandardMaterial({ color: 0x3a2019, roughness: 0.55 });
  const olhos = [1, -1].map((l) => {
    const g = new THREE.Group(); g.position.set(OLHO[0] * l, OLHO[1], OLHO[2]); g.rotation.set(-0.02, 0.30 * l, 0); prega(CABECA, g);
    const giro = new THREE.Group(), bola = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 30).rotateX(Math.PI / 2), vidro); giro.add(bola); g.add(giro);
    for (const [x, y, r] of [[0.0082 * e, 0.0108 * e, 0.0070 * e], [-0.0085 * e, -0.0095 * e, 0.0030 * e]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), branco); b.position.set(x, y, Math.sqrt(Math.max(0, R * R - x * x - y * y)) - 0.0015); b.scale.z = 0.32; b.lookAt(0, 0, 0); g.add(b); b.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.12 * l); }
    // pálpebra de cima e de baixo: meia casca que gira por cima do olho, com a linha escura na beirada
    const casca = (cima: boolean) => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 34, 14, 0, Math.PI * 2, 0, Math.PI / 2), palp), linha = new THREE.Mesh(new THREE.TorusGeometry(R * 1.03, 0.0020, 8, 40), rimel); linha.rotation.x = Math.PI / 2; p.add(m, linha); if (!cima) p.scale.y = -1; g.add(p); return p; };
    const aro = new THREE.Mesh(new THREE.TorusGeometry(R * 0.95, 0.0024, 10, 48), rimel); aro.scale.set(0.99, 0.985, 0.7); aro.position.z = 0.0085 * e; g.add(aro);
    return { g, giro, cima: casca(true), baixo: casca(false), l };
  });
  const n = new THREE.Mesh(nariz(), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.35 })); n.position.set(0, K.ny, 0.812 + K.foc); n.scale.setScalar(K.nariz * 0.94); n.rotation.x = -0.16; n.castShadow = true; prega(CABECA, n);
  const rosa = new THREE.MeshPhysicalMaterial({ color: 0xe58a92, roughness: 0.45, clearcoat: 0.45, clearcoatRoughness: 0.3 });
  const li = new THREE.Group(), lm = new THREE.Mesh(lingua(), rosa); li.add(lm); li.position.set(0, K.ly + 0.0005, 0.690 + K.foc); prega(QUEIXO, li); let sai = 0;
  const dentes: THREE.Mesh[] = [];
  // só os dois caninos de baixo, pequenininhos, um de cada lado da língua
  if (K.dentes) { const dente = new THREE.MeshPhysicalMaterial({ color: 0xf7ead4, roughness: 0.35, clearcoat: 0.4 }); for (const [x, r, a] of [[0.0440, 0.0042, 0.0105]]) for (const l of [1, -1]) { const d = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), dente); d.scale.set(r, a, r * 0.8); d.position.set(x * l, K.ly + 0.003 + K.sorri * x ** 1.8, 0.7560 + K.foc - 7.5 * x * x); prega(QUEIXO, d); dentes.push(d); } }
  return {
    passo({ pisca, feliz, triste, olha, lingua: q, abre, t }) {
      // a pálpebra toma a cor do pelo quando desce; fechado de vez, o olho some e a linha do sono fica desenhada no pelo (pelo.ts)
      const fechado = pisca > 0.86; palp.color.copy(PALPEBRA).lerp(PELO_CLARO, Math.min(1, Math.max(0, (pisca - 0.35) / 0.5)));
      for (const o of olhos) {
        o.g.visible = !fechado;
        // aberto: a pálpebra fica recolhida atrás da testa; fechado: desce até encontrar a de baixo
        const f = Math.min(1, pisca), de = -1.12 + triste * 0.40; o.cima.rotation.x = de + (1.62 - de + 0.0) * f * 0.93; o.cima.rotation.z = -o.l * triste * 0.28 * (1 - f); o.baixo.rotation.x = 1.10 - feliz * 0.55 - f * 0.35; o.giro.rotation.set(-olha.y * 0.22, olha.x * 0.26, 0);
      }
      const pode = Math.min(1, Math.max(0, (abre - 0.14) / 0.16)); sai += (q * pode - sai) * 0.2; lm.morphTargetInfluences![0] = sai; lm.rotation.x = Math.min(0.12, abre * 0.18) * (1 - sai) + Math.sin(t * 15) * 0.045 * sai; lm.visible = abre > 0.10; for (const d of dentes) d.visible = abre > 0.12;
    },
  };
}
