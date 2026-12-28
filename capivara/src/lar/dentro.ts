/** O que muda dentro dos cômodos: o que se vê pela janela, a floreira e as luzinhas em volta dela. */
import * as THREE from 'three';
import type { Casa, NomeComodo } from '../dados';
import { Obra, solta3D } from '../festas/obra';
import { canteiro, fioDeLuz } from './fora';
import { mora, type Lar } from './dados';
import { MUNDO_DO_LAR } from './quintal';

const COMODOS: NomeComodo[] = ['cozinha', 'banho', 'quarto'];
/** Céu do alto e do pé, em cada lugar; na lua e no mar não tem nuvem. */
const CEU: Record<Lar, [string, string, boolean]> = { cidade: ['#4db4f5', '#cdeeff', true], campo: ['#4db4f5', '#d9f1ff', true], praia: ['#3fb0f2', '#d6f4ff', true], floresta: ['#7cc9e8', '#dff5e6', false], neve: ['#86b9e6', '#f1f6fb', true], castelo: ['#5aa9ee', '#ffe9d6', true], mar: ['#2f7fa6', '#9adbd8', false], lua: ['#0f1340', '#3a3a78', false] };
const imagens = new Map<Lar, Promise<HTMLImageElement>>();
const imagem = (l: Lar): Promise<HTMLImageElement> => { let i = imagens.get(l); if (!i) { i = new Promise((ok, nao) => { const x = new Image(); x.onload = () => ok(x); x.onerror = nao; x.src = `./lar/vista_${l}.webp`; }); i.catch(() => imagens.delete(l)); imagens.set(l, i); } return i; };
const [L, A] = [512, 400];
const tela = (f: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture => { const cv = document.createElement('canvas'); [cv.width, cv.height] = [L, A]; f(cv.getContext('2d')!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
/** O dia lá fora, e a terra sozinha (sem céu) para o céu da noite passar por trás. */
async function vista(l: Lar): Promise<{ dia: THREE.Texture; terra: THREE.Texture }> {
  const im = await imagem(l), [a, b, nuvem] = CEU[l];
  return {
    dia: tela((c) => {
      const d = c.createLinearGradient(0, 0, 0, A); d.addColorStop(0, a); d.addColorStop(1, b); c.fillStyle = d; c.fillRect(0, 0, L, A);
      if (nuvem) { c.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, r] of [[96, 92, 30], [134, 78, 40], [176, 94, 27], [356, 62, 20], [384, 52, 28], [412, 64, 18]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
      if (l === 'lua') for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,250,225,${0.4 + (i % 5) * 0.13})`; c.beginPath(); c.arc((i * 97.3) % L, (i * 53.7) % 300, 0.8 + (i % 4) * 0.55, 0, 7); c.fill(); }
      c.drawImage(im, 0, 0, L, A);
    }),
    terra: tela((c) => c.drawImage(im, 0, 0, L, A)),
  };
}

export class DentroDoLar {
  private g = new Map<NomeComodo, THREE.Group>();
  private de = '';
  private solta: (() => void) | null = null;
  private primeiro = new Map<NomeComodo, THREE.Texture | null>();
  constructor(private grupo: (c: NomeComodo) => THREE.Group) {}
  private vidro(c: NomeComodo): THREE.Mesh | undefined { return this.grupo(c).getObjectByName('vidro') as THREE.Mesh | undefined; }
  monta(c: Casa, festa: boolean): void {
    const lar = mora(c);
    if (lar !== this.de) { this.de = lar; void this.paisagem(lar); }
    for (const k of COMODOS) {
      const v = this.vidro(k), velho = this.g.get(k); if (velho) { velho.removeFromParent(); solta3D(velho); this.g.delete(k); } if (!v || !c.grau) continue;
      const { width: w, height: h } = (v.geometry as THREE.PlaneGeometry).parameters, { x, y } = v.position, o = new Obra();
      o.em(x, y - h / 2 - 0.13, -2.44, () => canteiro(o, lar, w * 0.92, 8), 0, 1);
      // as luzinhas contornam a janela por cima e pelos lados; em festa, quem brilha é o enfeite dela
      if (c.grau > 1 && !festa) { const [a, b, t] = [x - w / 2 - 0.13, x + w / 2 + 0.13, y + h / 2 + 0.12]; fioDeLuz(o, [a, y - h / 2 + 0.3, -2.56], [a, t, -2.56], 5, 0.001); fioDeLuz(o, [a, t, -2.54], [b, t, -2.54], 8, 0.09); fioDeLuz(o, [b, t, -2.56], [b, y - h / 2 + 0.3, -2.56], 5, 0.001); }
      const g = o.fecha(); g.name = 'lar'; g.traverse((q) => { q.raycast = () => {}; }); this.grupo(k).add(g); this.g.set(k, g);
    }
  }
  private async paisagem(lar: Lar): Promise<void> {
    const mats = COMODOS.map((k) => [k, this.vidro(k)] as const); for (const [k, v] of mats) if (v && !this.primeiro.has(k)) this.primeiro.set(k, (v.material as THREE.MeshBasicMaterial).map);
    const poe = (dia: THREE.Texture | null, terra: THREE.Texture | null): void => { for (const [k, v] of mats) if (v) { const m = v.material as THREE.MeshBasicMaterial; m.map = dia ?? this.primeiro.get(k) ?? null; m.needsUpdate = true; v.userData.terra = terra; } };
    if (lar === 'cidade' || MUNDO_DO_LAR[lar]) { this.solta?.(); this.solta = null; poe(null, null); return; }
    const q = await vista(lar).catch(() => null); if (!q || this.de !== lar) { q?.dia.dispose(); q?.terra.dispose(); return; }
    this.solta?.(); poe(q.dia, q.terra); this.solta = () => { q.dia.dispose(); q.terra.dispose(); };
  }
}
