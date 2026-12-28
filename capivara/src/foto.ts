import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PESO } from './estampas';
import { jogaFora, vitrine } from './vestir';
import type { Roupa } from './catalogo';

/* Fotos das roupinhas: tiradas uma por vez, só quando o cartão aparece na tela. */
const LADO = 208;
const prontas = new Map<string, string>();
const fila: { r: Roupa; img: HTMLImageElement; o?: Outra }[] = [];
/** Foto de outra coisa (um rolo de pano, um botão): o nome dela e como montar. */
interface Outra { nome: string; faz: () => THREE.Object3D; rx?: number; ry?: number; /** Mede todos os pontos (peça de muitos pedacinhos não sai cortada). */ exata?: boolean }
let corpo: THREE.BufferGeometry | null = null;
let est: { r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera } | null = null;
let rodando = false;
export function usaCorpo(g: THREE.BufferGeometry): void { corpo = g; }
const chave = (r: Roupa) => `${r.id}${r.extra ? JSON.stringify([r.a, r.b, r.c, r.est, r.extra]) : ''}`;

function estudio(): NonNullable<typeof est> {
  if (est) return est;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(LADO, LADO, false);
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.8;
  const s = new THREE.Scene(); const pg = new THREE.PMREMGenerator(r);
  s.environment = pg.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.62; pg.dispose();
  const luz = new THREE.DirectionalLight(0xfff4e4, 2.5); luz.position.set(-2.4, 3.4, 4); s.add(luz);
  const lado = new THREE.DirectionalLight(0xffe0ec, 0.7); lado.position.set(4, 1, 1.5); s.add(lado);
  return (est = { r, s, c: new THREE.PerspectiveCamera(22, 1, 0.1, 40) });
}
/** Caixa bem justa: conta só os pontos que aparecem (a blusa usa a malha do corpo inteiro). */
function caixa(o: THREE.Object3D, r?: Roupa, exata = false): THREE.Box3 {
  const b = new THREE.Box3(); const v = new THREE.Vector3(); o.updateMatrixWorld(true);
  o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh || m.geometry === corpo) return; const p = m.geometry.getAttribute('position'); const passo = exata ? 1 : Math.max(1, Math.floor(p.count / 1500)); for (let i = 0; i < p.count; i += passo) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); });
  if (r?.parte === 'corpo') { b.expandByPoint(v.set(0, 1.02, 0)); }
  return b;
}
export function tira(r: Roupa, o?: Outra): HTMLCanvasElement {
  const { r: rend, s, c } = estudio();
  const { obj, rx, ry } = o ? { obj: o.faz(), rx: o.rx ?? 0.2, ry: o.ry ?? -0.3 } : vitrine(r, corpo!);
  const g = new THREE.Group(); g.rotation.set(rx, ry, 0); g.add(obj); s.add(g);
  const b = caixa(g, o ? undefined : r, o?.exata); const meio = b.getCenter(new THREE.Vector3()); const t = b.getSize(new THREE.Vector3());
  g.position.sub(meio);
  c.position.set(0, 0, (Math.max(t.x, t.y) * 0.5 * 1.1) / Math.tan(THREE.MathUtils.degToRad(11)) + t.z * 0.36);
  const [antes, peso] = [PESO.u, PESO.u.value]; antes.value = 0; // peça parada não engorda
  rend.render(s, c); antes.value = peso;
  s.remove(g); jogaFora(g, corpo ?? undefined);
  return rend.domElement;
}
/** O mesmo traço marrom dos ícones do jogo em volta da foto. */
let papel: CanvasRenderingContext2D | null = null; let tinta: CanvasRenderingContext2D | null = null;
export function traca(o: HTMLCanvasElement): HTMLCanvasElement {
  const nova = () => { const c = document.createElement('canvas'); c.width = c.height = LADO; return c.getContext('2d')!; };
  papel ??= nova(); tinta ??= nova(); const [p, t] = [papel, tinta];
  t.globalCompositeOperation = 'copy'; t.drawImage(o, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = '#6b3516'; t.fillRect(0, 0, LADO, LADO);
  p.clearRect(0, 0, LADO, LADO); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.drawImage(t.canvas, Math.cos(a) * 3.1, Math.sin(a) * 3.1); }
  p.drawImage(o, 0, 0); return p.canvas;
}
function anda(): void {
  const q = fila.shift();
  if (!q) { rodando = false; return; }
  const k = q.o ? `o_${q.o.nome}` : chave(q.r);
  if (!q.img.isConnected || prontas.has(k)) { const u = prontas.get(k); if (u && q.img.isConnected) mostra(q.img, u); anda(); return; }
  traca(tira(q.r, q.o)).toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); prontas.set(k, u); mostra(q.img, u); }, 'image/png');
  requestAnimationFrame(anda);
}
const mostra = (i: HTMLImageElement, u: string) => { i.onload = () => i.classList.add('pronta'); i.src = u; };
const olho = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((l) => { for (const x of l) if (x.isIntersecting) { const i = x.target as HTMLImageElement; olho!.unobserve(i); dono.get(i)?.(); } }, { rootMargin: '160px' });
const dono = new WeakMap<HTMLImageElement, () => void>();
function pede(img: HTMLImageElement, r: Roupa, o?: Outra): void { const u = prontas.get(o ? `o_${o.nome}` : chave(r)); if (u) { mostra(img, u); return; } fila.push({ r, img, o }); if (!rodando) { rodando = true; requestAnimationFrame(anda); } }
/** Coloca a foto da peça na imagem quando ela aparecer na tela. */
export function foto(img: HTMLImageElement, r: Roupa): void { if (r.lenda) { mostra(img, `./fotos/${r.id}.webp`); return; } /* as do passe vêm prontas: a tela abre todo dia, na hora */ const f = () => pede(img, r); if (olho) { dono.set(img, f); olho.observe(img); } else f(); }
export function fotoDe(img: HTMLImageElement, o: Outra): void { pede(img, null as unknown as Roupa, o); }
export const oCorpo = (): THREE.BufferGeometry => corpo!;
/** Fechou a loja: solta a placa de vídeo (as fotos prontas ficam). */
export function fechaEstudio(): void { fila.length = 0; if (!est) return; est.r.dispose(); est.r.forceContextLoss(); est = null; }
