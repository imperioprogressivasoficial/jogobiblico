/** O pelo dos bichos no celular simples: as camadas de fora usam a mesma malha com um terço dos triângulos (ferramentas/leves.mjs). Os pontos são os do modelo, então cor, roupa e ossos continuam iguais. */
import * as THREE from 'three';
import { baixa } from '../baixa';

let pacote: Promise<{ b: ArrayBuffer; n: number; h: Record<string, [number, number]> } | null> | null = null;
const busca = () => (pacote ??= baixa('./modelos/leves.bin').then((b) => { const n = new DataView(b).getUint32(0, true); return { b, n, h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as Record<string, [number, number]> }; }).catch(() => { pacote = null; return null; }));

/** A mesma malha com a lista leve guardada no fim: na tela vai a cheia, na sombra vai a leve (o contorno é o mesmo). */
export async function sombraLeve(nome: string, cheia: THREE.BufferGeometry, corpo: THREE.Mesh): Promise<THREE.BufferGeometry | null> {
  const p = await busca(); if (!p?.h[nome] || !cheia.index) return null;
  const [o, n] = p.h[nome], t = cheia.index.count, j = new (cheia.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(t + n); j.set(cheia.index.array); j.set(new Uint16Array(p.b.slice(4 + p.n + o, 4 + p.n + o + n * 2)), t);
  const g = new THREE.BufferGeometry(); g.attributes = cheia.attributes; g.boundingSphere = cheia.boundingSphere; g.boundingBox = cheia.boundingBox; g.setIndex(new THREE.BufferAttribute(j, 1)); g.setDrawRange(0, t);
  corpo.onBeforeShadow = () => { if (corpo.geometry === g) g.setDrawRange(t, n); }; corpo.onAfterShadow = () => { if (corpo.geometry === g) g.setDrawRange(0, t); };
  return g;
}

/** As camadas de um bicho, que trocam de malha sem trocar de corpo. */
export class Tosa {
  private leve: THREE.BufferGeometry | null = null; private corpo: THREE.BufferGeometry | null = null; private pedindo = false; private quer: 0 | 1 | 2 = 0;
  constructor(private readonly nome: string, private readonly cheia: THREE.BufferGeometry, private readonly camadas: THREE.SkinnedMesh[]) {}
  /** 0: malha cheia. 1: só as camadas de fora ficam leves. 2: ele está pequenininho na tela, o corpo também fica. */
  poe(q: 0 | 1 | 2): void {
    this.quer = q;
    if (q && !this.leve && !this.pedindo) { this.pedindo = true; void busca().then((p) => { this.pedindo = false; if (!p?.h[this.nome]) return; const [o, n] = p.h[this.nome], g = new THREE.BufferGeometry(); g.attributes = this.cheia.attributes; g.boundingSphere = this.cheia.boundingSphere; g.boundingBox = this.cheia.boundingBox; g.setIndex(new THREE.BufferAttribute(new Uint16Array(p.b.slice(4 + p.n + o, 4 + p.n + o + n * 2)), 1)); this.leve = g; this.poe(this.quer); if (this.camadas[0]) void sombraLeve(this.nome, this.cheia, this.camadas[0]).then((c) => { this.corpo = c; this.poe(this.quer); }); }); }
    this.camadas.forEach((m, i) => { m.geometry = this.leve && q > (i ? 0 : 1) ? this.leve : q && !i && this.corpo ? this.corpo : this.cheia; });
  }
  solta(): void { this.leve?.dispose(); this.corpo?.dispose(); this.leve = this.corpo = null; }
}
