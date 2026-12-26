import * as THREE from 'three';
import type { Capivara } from './capivara';
import { achaRoupa, type Roupa } from './catalogo';
import type { Parte } from './dados';
import { PESO } from './estampas';
import { roupaFesta } from './festas/festas';
import { envolve } from './medidas';
import { FORMATOS, type Pedaco } from './pecas';
import { numeros } from './pecas-corpo';

/* Veste a capibara: cada pedaço da roupa ganha os ossos do lugar onde fica, e por isso mexe junto com ela. */
const liso = THREE.MathUtils.smoothstep;
const OMBRO = [0.5, 0.93, 0.12], BRACO = [0.789, -0.495, 0.364];
const noBraco = (x: number, y: number, z: number) => (Math.abs(x) - OMBRO[0]) * BRACO[0] + (y - OMBRO[1]) * BRACO[1] + (z - OMBRO[2]) * BRACO[2];
/** O topete fica guardado dentro destes. */
const FECHA_TOPO = new Set(['gorro', 'bone', 'capacete', 'boina', 'praia', 'cartola', 'vaqueiro', 'marinheiro', 'bichinho', 'bombeiro', 'cozinheiro', 'lenco', 'formatura', 'aviador', 'toalha', 'festa', 'salvacao', 'juba']);
const PE_ABERTO = new Set(['sandalia', 'chinelo', 'paz']);
const PARTES: Parte[] = ['corpo', 'pescoco', 'costas', 'cabeca', 'rosto', 'maos', 'pes'];

/** Outro lado da mesma peça (luva e sapato direitos). */
function espelho(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const e = g.clone(); if (!e.getIndex()) e.setIndex(Array.from({ length: e.getAttribute('position').count }, (_, k) => k));
  const [p, n, i] = [e.getAttribute('position'), e.getAttribute('normal'), e.getIndex()!];
  for (let k = 0; k < p.count; k++) { p.setX(k, -p.getX(k)); n.setX(k, -n.getX(k)); }
  for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); }
  return e;
}
/** Diz a cada ponto que ossos ele segue e com qual ponto da barriga ele engorda. */
function prende(d: Pedaco, lado: 1 | -1, folga: number): THREE.BufferGeometry {
  const g = d.g; const p = g.getAttribute('position'); const n = p.count;
  const [osso, peso, base] = [new Uint16Array(n * 4), new Float32Array(n * 4), new Float32Array(n * 3)];
  for (let i = 0; i < n; i++) {
    let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    if (folga && d.em === 'tronco') { const r = Math.hypot(x, z) || 1; x += (x / r) * folga; z += (z / r) * folga; p.setXYZ(i, x, y, z); }
    const [k, j] = [i * 4, i * 3];
    if (d.em === 'tronco') {
      const [bx, by, bz] = d.firme ?? [x, y, z]; const w = liso(by, 0.2, 0.78);
      osso[k] = 8; osso[k + 1] = 0; peso[k] = w; peso[k + 1] = 1 - w; base[j] = bx; base[j + 1] = by; base[j + 2] = bz;
    } else {
      base[j + 1] = 9; // longe da barriga: não engorda
      if (d.em === 'cabeca') { osso[k] = 1; peso[k] = 1; } else if (d.em === 'pe') { osso[k] = lado > 0 ? 6 : 7; peso[k] = 1; } else {
        const e = d.em === 'mao' ? lado > 0 : x > 0; const w = liso(noBraco(x, y, z), 0.22, 0.5);
        osso[k] = e ? 4 : 5; osso[k + 1] = e ? 9 : 10; peso[k] = 1 - w; peso[k + 1] = w;
      }
    }
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(osso, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(peso, 4)); g.setAttribute('aBase', new THREE.BufferAttribute(base, 3));
  return g;
}
export const pedacos = (r: Roupa): Pedaco[] => FORMATOS[r.parte][r.forma]?.(r) ?? [];
const jogaFora = (o: THREE.Object3D, menos?: THREE.BufferGeometry) => o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; if (m.geometry !== menos) m.geometry.dispose(); (m.material as THREE.Material).dispose(); });

interface Posta { id: string; folga: number; g: THREE.Group; corte?: Pedaco['corte']; cobre: number }
/** O que uma capibara está vestindo. */
export class Armario {
  private postas = new Map<Parte, Posta>();
  constructor(private readonly capi: Capivara) { PESO.u = capi.base.uni.uPeso; }
  /** Troca a roupa; só refaz o que mudou. */
  veste(usa: Partial<Record<Parte, string>>): void { this.poe(Object.fromEntries(PARTES.map((p) => [p, usa[p] ? achaRoupa(usa[p]!) : undefined]))); }
  poe(quer: Partial<Record<Parte, Roupa>>): void {
    const { raiz, geo, esq, uni } = this.capi.base;
    for (const p of PARTES) {
      const r = quer[p]; const ja = this.postas.get(p);
      // por cima da blusa, o colar e a mochila ficam um pouquinho mais para fora
      const folga = quer.corpo && (p === 'pescoco' || p === 'costas') ? 0.03 : 0;
      const id = r ? [r.id, r.a, r.b, r.c, r.est, JSON.stringify(r.extra ?? 0)].join() : '';
      if (ja?.id === id && ja.folga === folga) continue;
      if (ja) { ja.g.removeFromParent(); jogaFora(ja.g, geo); this.postas.delete(p); }
      if (!r) continue;
      const posta: Posta = { id, folga, g: new THREE.Group(), cobre: 9 };
      if (r.forma === 'objeto') { posta.g.add(roupaFesta(r.id)); (p === 'rosto' ? this.capi.olhosAcessorio : this.capi.topo).add(posta.g); this.postas.set(p, posta); continue; }
      for (const d of pedacos(r)) {
        if (d.corte) posta.corte = d.corte;
        if (d.cobre) posta.cobre = Math.min(posta.cobre, d.cobre);
        const dois = d.em === 'mao' || d.em === 'pe'; const outro = dois ? espelho(d.g) : null;
        for (const lado of dois ? [1, -1] as const : [1] as const) {
          const m = new THREE.SkinnedMesh(d.corte ? geo : prende(lado < 0 ? { ...d, g: outro! } : d, lado, folga), d.m);
          m.bind(esq, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = !d.corte; m.receiveShadow = true;
          m.renderOrder = d.m.transparent ? 40 : 30;
          envolve(m);
          posta.g.add(m);
        }
      }
      raiz.add(posta.g); this.postas.set(p, posta);
    }
    // o pelo sabe o que está coberto
    const corte = this.postas.get('corpo')?.corte;
    uni.uVeste.value = corte ? 1 : 0;
    if (corte) { const [a, b] = numeros(corte); uni.uCorte.value.copy(a); uni.uGola.value.copy(b); }
    uni.uCobre.value.set(this.postas.get('maos')?.cobre ?? 9, quer.pes && !PE_ABERTO.has(quer.pes.forma) ? 1 : 0, quer.cabeca && FECHA_TOPO.has(quer.cabeca.forma) ? 1 : 0, 0);
    this.capi.enfeita(!quer.cabeca, !quer.corpo && !quer.pescoco);
  }
}

/* ---------- foto da peça sozinha ---------- */
const TRAS = new Set<Parte>(['costas']);
/** A peça parada, virada para a câmera, com o enquadramento dela. */
export function vitrine(r: Roupa, corpo: THREE.BufferGeometry): { obj: THREE.Group; rx: number; ry: number } {
  const g = new THREE.Group();
  if (r.forma === 'objeto') g.add(roupaFesta(r.id));
  for (const d of pedacos(r)) {
    if (!d.corte) g.add(new THREE.Mesh(d.g, d.m));
    else g.add(new THREE.Mesh(corpo, d.m));
    if (d.em === 'pe') g.add(new THREE.Mesh(espelho(d.g), d.m));
  }
  if (r.parte === 'maos') { // as duas mãozinhas em pé, uma do lado da outra
    const m = new THREE.Group(); const par = g.children.slice();
    const eixo = new THREE.Matrix4().makeBasis(new THREE.Vector3(0.418, 0, -0.908).negate(), new THREE.Vector3(...BRACO as [number, number, number]).normalize(), new THREE.Vector3(0.45, 0.869, 0.207)).transpose();
    for (const s of [1, -1]) { const h = new THREE.Group(); const v = new THREE.Group(); v.add(...par.map((o) => new THREE.Mesh((o as THREE.Mesh).geometry, (o as THREE.Mesh).material))); v.applyMatrix4(eixo); const c = new THREE.Box3().setFromObject(v).getCenter(new THREE.Vector3()); v.position.sub(c); h.add(v); h.scale.x = s; h.position.x = 0.21 * s; h.rotation.z = -0.16 * s; m.add(h); }
    return { obj: m, rx: 0.12, ry: 0 };
  }
  return { obj: g, rx: { cabeca: 0.34, rosto: 0.04, pescoco: 0.36, corpo: 0.06, maos: 0, pes: 0.55, costas: 0.1 }[r.parte], ry: TRAS.has(r.parte) ? Math.PI - 0.45 : { cabeca: -0.4, rosto: -0.2, pescoco: -0.1, corpo: -0.3, maos: 0, pes: -0.5, costas: 0 }[r.parte] };
}
export { jogaFora };
