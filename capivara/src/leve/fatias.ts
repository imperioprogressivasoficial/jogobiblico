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
  const v = new THREE.Vector3();
  for (const m of l) {
    const g = m.geometry, p = g.attributes.position, ix = g.index!, n = ix.count / 3, grandes = ((m.userData.grandes as number) ?? ix.count) / 3;
    const [cx, cz] = [new Float32Array(n), new Float32Array(n)];
    for (let t = 0; t < n; t++) { const [a, b, c] = [ix.getX(t * 3), ix.getX(t * 3 + 1), ix.getX(t * 3 + 2)]; cx[t] = (p.getX(a) + p.getX(b) + p.getX(c)) / 3; cz[t] = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3; }
    const feitos: { t: number[]; b: THREE.Box3 }[] = [];
    const corta = (t: number[]): void => {
      const b = new THREE.Box3();
      for (const i of t) for (let k = 0; k < 3; k++) b.expandByPoint(v.fromBufferAttribute(p, ix.getX(i * 3 + k)));
      let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const i of t) { x0 = Math.min(x0, cx[i]); x1 = Math.max(x1, cx[i]); z0 = Math.min(z0, cz[i]); z1 = Math.max(z1, cz[i]); }
      const [w, d] = [(x1 - x0) / passo, (z1 - z0) / (passo * 2)];
      if (t.length < minimo || Math.max(w, d) < 1.5) { feitos.push({ t, b }); return; }
      const [eixo, meio] = w >= d ? [cx, (x0 + x1) / 2] : [cz, (z0 + z1) / 2];
      const x = t.filter((i) => eixo[i] < meio), y = t.filter((i) => eixo[i] >= meio);
      if (!x.length || !y.length) { feitos.push({ t, b }); return; }
      corta(x); corta(y);
    };
    // uma tábua de ponta a ponta esticaria a caixa do pedaço inteiro: as compridas vão à parte
    const [longas, curtas]: number[][] = [[], []];
    for (let t = 0; t < n; t++) { const [a, b, c] = [p.getX(ix.getX(t * 3)), p.getX(ix.getX(t * 3 + 1)), p.getX(ix.getX(t * 3 + 2))]; (Math.max(a, b, c) - Math.min(a, b, c) > passo * 1.5 ? longas : curtas).push(t); }
    if (longas.length) corta(longas);
    if (curtas.length) corta(curtas);
    if (feitos.length < 2) continue;
    const Lista = ix.array.constructor as Uint32ArrayConstructor;
    for (const { t, b } of feitos) {
      const f = new THREE.BufferGeometry(), a = new Lista(t.length * 3);
      let gr = 0;
      t.forEach((i, q) => { for (let k = 0; k < 3; k++) a[q * 3 + k] = ix.getX(i * 3 + k); if (i < grandes) gr = q * 3 + 3; });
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
