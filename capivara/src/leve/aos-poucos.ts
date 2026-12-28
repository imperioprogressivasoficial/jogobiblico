/** Lugares montados só quando ela chega neles pela primeira vez, com a cortina fechada, e soltos da placa de vídeo quando o aparelho é simples. */
import * as THREE from 'three';
import type { Cenario } from '../cenarios';
import { economia } from '../festas/obra';
import { fatia, semSombraMiuda } from './fatias';

/** Reserva o canto do lugar na cena, vazio. `enche` monta o recheio de uma vez só. */
export function depois<T extends Cenario>(faz: () => T, vazio: Partial<T> = {}): T & { enche(): void; cheio: boolean } {
  const grupo = new THREE.Group();
  const c = { ...vazio, grupo, ceu: 0, cheio: false, enche() {
    if (c.cheio) return;
    const { grupo: g, ...resto } = faz();
    fatia(g, 3);
    if (economia.leve) semSombraMiuda(g);
    grupo.name = g.name;
    Object.assign(grupo.userData, g.userData);
    grupo.add(...g.children.slice());
    // o que o lugar põe ou tira depois (a casa nova, quando ela muda a cor ou o modelo) vale no grupo que está na cena
    g.add = (...o) => { grupo.add(...o); return g; };
    g.remove = (...o) => { grupo.remove(...o); return g; };
    Object.assign(c, resto, { cheio: true });
  } } as unknown as T & { enche(): void; cheio: boolean };
  return c;
}

/** Deixa os programas de desenho do que está à vista prontos sem prender a tela. Só resolve quando dá para desenhar sem engasgo. */
export async function aquece(rend: THREE.WebGLRenderer, cena: THREE.Scene, cam: THREE.Camera): Promise<void> {
  const fora = cena.children.filter((o) => !o.visible);
  cena.remove(...fora);
  const p = rend.getContext().getExtension('KHR_parallel_shader_compile') ? rend.compileAsync(cena, cam).catch(() => 0) : Promise.resolve(rend.compile(cena, cam));
  if (fora.length) cena.add(...fora);
  await Promise.race([p, new Promise((r) => setTimeout(r, 5000))]);
}

/** Tira da placa de vídeo as malhas de `raiz` (o que for mostrado de novo volta sozinho). */
export function descarrega(raiz: THREE.Object3D): void {
  raiz.traverse((o) => { const m = o as THREE.InstancedMesh; m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); });
}

type Peca = THREE.BufferGeometry | THREE.Texture;
const junta = (raiz: THREE.Object3D, para: Set<Peca>): Set<Peca> => {
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.geometry) return;
    para.add(m.geometry);
    for (const mt of ([] as THREE.Material[]).concat(m.material ?? [])) for (const v of Object.values(mt)) if ((v as THREE.Texture)?.isTexture) para.add(v as THREE.Texture);
  });
  return para;
};
/**
 * Guarda na placa de vídeo só os últimos lugares (`cabem`, pela força do aparelho). O que sai continua na memória comum e volta sozinho
 * na próxima visita, atrás da cortina. O que também aparece no que ficou nunca é solto.
 */
export class Faxina {
  private fila: THREE.Object3D[] = [];
  constructor(private cena: THREE.Object3D, private fixos: THREE.Object3D[]) {}
  chega(g: THREE.Object3D, cabem: number): number {
    this.fila = [g, ...this.fila.filter((x) => x !== g)];
    if (this.fila.length <= cabem) return 0;
    const saem = this.fila.splice(cabem);
    const usa = new Set<Peca>();
    for (const o of this.cena.children) if (!saem.includes(o)) junta(o, usa);
    for (const o of this.fixos) junta(o, usa);
    const solta = new Set<Peca>();
    for (const o of saem) junta(o, solta);
    for (const o of saem) o.traverse((x) => {
      const m = x as THREE.InstancedMesh & { getRenderTarget?(): THREE.WebGLRenderTarget };
      m.getRenderTarget?.().dispose(); // o espelho do ateliê
      if (m.isInstancedMesh) m.dispose();
    });
    let n = 0;
    for (const p of solta) if (!usa.has(p)) { p.dispose(); n++; }
    return n;
  }
}

/** Uma cena acabou: solta da placa de vídeo as malhas e as figuras de `saem` que nada em `ficam` usa. */
export function solta(saem: THREE.Object3D[], ficam: THREE.Object3D[]): number {
  const sai = new Set<Peca>(), usa = new Set<Peca>(); for (const o of saem) junta(o, sai);
  if (sai.size) for (const o of ficam) junta(o, usa);
  let n = 0; for (const p of sai) if (!usa.has(p)) { p.dispose(); n++; }
  return n;
}
