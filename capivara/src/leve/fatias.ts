/** Só desenha o que aparece: corta as peças compridas em fatias e tira da sombra o que não faz sombra na tela. */
import * as THREE from 'three';

/** Peças pequenas demais para a sombra do aparelho simples: ficam no fim da lista e a sombra para antes delas. */
export function semMiudos(m: THREE.Mesh, grandes: number): void {
  const g = m.geometry, todos = g.index!.count;
  if (grandes >= todos) return;
  m.userData.grandes = grandes;
  m.onBeforeShadow = () => { g.setDrawRange(0, grandes); };
  m.onAfterShadow = () => { g.setDrawRange(0, Infinity); };
}

/** Aparelho simples: miudezas soltas (raio menor que `r` metros) não fazem sombra. */
export function semSombraMiuda(raiz: THREE.Object3D, r = 0.2): void {
  raiz.updateMatrixWorld(true);
  const t = new THREE.Vector3();
  raiz.traverse((o) => {
    const m = o as THREE.Mesh & { isInstancedMesh?: boolean };
    if (!m.isMesh || !m.castShadow || m.isInstancedMesh) return;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    if (m.geometry.boundingSphere!.radius * Math.max(...m.getWorldScale(t).toArray()) < r) m.castShadow = false;
  });
}

/** Põe as peças que passam de `corte` metros na frente e conta quantos triângulos elas têm (0 = nenhuma passa, ou todas passam). */
export function grandesPrimeiro(l: THREE.BufferGeometry[], corte = 0.13): number {
  const t = new THREE.Vector3(), g: THREE.BufferGeometry[] = [], p: THREE.BufferGeometry[] = [];
  for (const x of l) { x.computeBoundingBox(); x.boundingBox!.getSize(t); (Math.max(t.x, t.y, t.z) > corte ? g : p).push(x); }
  if (!g.length || !p.length) return 0;
  l.splice(0, l.length, ...g, ...p);
  return g.reduce((n, x) => n + x.index!.count, 0);
}

/**
 * Reparte tudo que é parado e comprido dentro de `raiz` em pedaços de uns `passo` metros de largura (e o dobro de fundo),
 * para o que está fora da tela nem ser desenhado. Os pontos são os mesmos: só a lista de triângulos é repartida.
 */
export function fatia(raiz: THREE.Object3D, passo: number, minimo = 1600): void {
  const l: THREE.Mesh[] = [];
  raiz.traverse((o) => { const m = o as THREE.Mesh & { isInstancedMesh?: boolean; isSkinnedMesh?: boolean }; if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && /^(obra|junta)$/.test(m.name) && m.geometry.index && m.geometry.index.count >= minimo * 3) l.push(m); });
  for (const m of l) {
    const g = m.geometry, p = g.attributes.position.array, ix = g.index!.array, n = ix.length / 3, grandes = ((m.userData.grandes as number) ?? ix.length) / 3;
    const cx = new Float32Array(n), cz = new Float32Array(n), feitos: { t: Uint32Array; b: THREE.Box3 }[] = [];
    const longas = new Uint32Array(n), curtas = new Uint32Array(n);
    let [nl, nc] = [0, 0];
    for (let t = 0; t < n; t++) {
      const a = ix[t * 3] * 3, b = ix[t * 3 + 1] * 3, c = ix[t * 3 + 2] * 3, xa = p[a], xb = p[b], xc = p[c];
      cx[t] = (xa + xb + xc) / 3; cz[t] = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
      // uma tábua de ponta a ponta esticaria a caixa do pedaço inteiro: as compridas vão à parte
      if (Math.max(xa, xb, xc) - Math.min(xa, xb, xc) > passo * 1.5) longas[nl++] = t; else curtas[nc++] = t;
    }
    const corta = (t: Uint32Array): void => {
      let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let i = 0; i < t.length; i++) { const x = cx[t[i]], z = cz[t[i]]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const w = (x1 - x0) / passo, d = (z1 - z0) / (passo * 2);
      if (t.length >= minimo && Math.max(w, d) >= 1.5) {
        const eixo = w >= d ? cx : cz, meio = w >= d ? (x0 + x1) / 2 : (z0 + z1) / 2;
        const x = t.filter((i) => eixo[i] < meio), y = t.filter((i) => eixo[i] >= meio);
        if (x.length && y.length) { corta(x); corta(y); return; }
      }
      let [ax, ay, az, bx, by, bz] = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
      for (let i = 0; i < t.length; i++) for (let k = 0; k < 3; k++) {
        const q = ix[t[i] * 3 + k] * 3, x = p[q], y = p[q + 1], z = p[q + 2];
        if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; if (z < az) az = z; if (z > bz) bz = z;
      }
      feitos.push({ t, b: new THREE.Box3(new THREE.Vector3(ax, ay, az), new THREE.Vector3(bx, by, bz)) });
    };
    if (nl) corta(longas.slice(0, nl));
    if (nc) corta(curtas.slice(0, nc));
    if (feitos.length < 2) continue;
    const Lista = ix.constructor as Uint32ArrayConstructor;
    for (const { t, b } of feitos) {
      const f = new THREE.BufferGeometry(), a = new Lista(t.length * 3);
      let gr = 0;
      for (let q = 0; q < t.length; q++) { const i = t[q] * 3; a[q * 3] = ix[i]; a[q * 3 + 1] = ix[i + 1]; a[q * 3 + 2] = ix[i + 2]; if (t[q] < grandes) gr = q * 3 + 3; }
      for (const k of Object.keys(g.attributes)) f.setAttribute(k, g.attributes[k]);
      f.setIndex(new THREE.BufferAttribute(a, 1));
      f.boundingBox = b; f.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); // só do pedaço (a do three olharia todos os pontos)
      const x = new THREE.Mesh(f, m.material);
      x.name = m.name; x.castShadow = m.castShadow; x.receiveShadow = m.receiveShadow; x.renderOrder = m.renderOrder; x.raycast = m.raycast;
      x.position.copy(m.position); x.quaternion.copy(m.quaternion); x.scale.copy(m.scale);
      if (!gr) x.castShadow = false; else semMiudos(x, gr);
      m.parent!.add(x);
    }
    m.removeFromParent();
  }
}

const caixa = new THREE.Box3(), visao = new THREE.Frustum(), mt = new THREE.Matrix4(), luz = new THREE.Vector3(), anda = new THREE.Vector3();
/** Sombra só de quem pode ser visto: segue a peça pelo caminho da luz até o chão e confere se passa pela tela. */
export function sombraDoQueAparece(cena: THREE.Object3D, cam: THREE.PerspectiveCamera, sol: THREE.DirectionalLight, folga = 0.4): void {
  cena.updateMatrixWorld();
  cam.updateMatrixWorld();
  visao.setFromProjectionMatrix(mt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  luz.copy(sol.target.position).sub(sol.position).normalize();
  if (luz.y > -0.2) return;
  cena.traverseVisible((o) => {
    if (o.name !== 'obra' && o.name !== 'junta') return;
    const m = o as THREE.Mesh, u = m.userData;
    if (!m.isMesh || (u.faz ??= m.castShadow) !== true) return;
    const g = m.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    caixa.copy(g.boundingBox!).applyMatrix4(m.matrixWorld).expandByScalar(folga);
    let ve = false;
    // passos menores que a peça, até ela chegar ao chão
    const alto = Math.max(0, caixa.max.y - folga) / -luz.y, pulo = Math.max(0.5, Math.min(caixa.max.x - caixa.min.x, caixa.max.z - caixa.min.z));
    for (let d = 0; !ve; d += pulo) { ve = visao.intersectsBox(caixa); if (d >= alto) break; caixa.translate(anda.copy(luz).multiplyScalar(pulo)); }
    m.castShadow = ve;
  });
}
