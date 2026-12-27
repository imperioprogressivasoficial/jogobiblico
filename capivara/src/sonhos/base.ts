/** O que todo sonho tem em comum: o céu em degradê que muda com a viagem, a plaquinha do que juntar, e o corpo dela dirigido pelo sonho. */
import * as THREE from 'three';
import type { Palco } from '../jogos/nucleo';
import { Rodada, sorteio, v3 } from '../jogos/novos/base';

export { sorteio, v3 };
/** Céu pintado: de baixo para cima. Com `estrelas`, quantas; `parte` é quanto dele cabe na tela de cada vez. */
export function ceuPintado(cores: string[], estrelas = 0, parte = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = estrelas ? 256 : 8; c.height = 1024;
  const x = c.getContext('2d')!, g = x.createLinearGradient(0, 1024, 0, 0);
  cores.forEach((q, i) => g.addColorStop(i / Math.max(1, cores.length - 1), q));
  x.fillStyle = g; x.fillRect(0, 0, c.width, 1024);
  for (let i = 0; i < estrelas; i++) { const r = 0.4 + (i % 4) * 0.28; x.fillStyle = `rgba(255,250,235,${0.35 + (i % 5) * 0.13})`; x.beginPath(); x.ellipse((i * 97.3) % 256, (i * 151.7) % 1024, r * 0.62, r * 1.5, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1, parte); return t;
}
/** Leva o céu para o pedaço certo: 0 é embaixo, 1 é no alto. */
export const sobeCeu = (t: THREE.Texture | THREE.Color | null, k: number): void => { if (t instanceof THREE.Texture) t.offset.y = Math.min(1, Math.max(0, k)) * (1 - t.repeat.y); };

export abstract class Sonho extends Rodada {
  /** Tudo que passa: ela fica no meio da tela e o mundo anda. */
  readonly mundo = new THREE.Group();
  private readonly placa = document.createElement('div');
  private readonly vestidos: THREE.Object3D[] = [];
  constructor(p: Palco, tam = 0.92) {
    super(p, [0, 0, 0], [], tam);
    this.g.add(this.mundo);
    this.ela.c.raiz.rotation.order = 'YXZ';
    this.placa.className = 'so-placa'; document.querySelector('#ui')!.append(this.placa);
    this.placa.hidden = true;
  }
  /** O recado do alto: o que juntar agora (texto já seguro, feito aqui dentro). */
  protected pede(html: string): void { this.placa.hidden = !html; if (this.placa.innerHTML !== html) { this.placa.innerHTML = html; this.placa.classList.remove('muda'); void this.placa.offsetWidth; this.placa.classList.add('muda'); } }
  /** Põe uma peça no corpo dela enquanto dura o sonho. */
  protected veste(osso: number, o: THREE.Object3D, x: number, y: number, z: number): void { const q = this.ela.c.pivo(osso); o.position.set(x - q[0], y - q[1], z - q[2]); this.ela.c.osso(osso).add(o); this.vestidos.push(o); }
  /** Faíscas em volta de um ponto do palco. */
  protected faisca(o: THREE.Vector3, n = 8, forca = 1): void { for (let i = 0; i < n; i++) this.m.solta('brilho', o.clone(), sorteio(0.05, 0.1), v3(sorteio(-1.1, 1.1) * forca, sorteio(0.4, 1.9) * forca, sorteio(-0.2, 0.7)), sorteio(0.5, 0.9), 2.2); }
  acaba(): void {
    this.placa.remove();
    for (const o of this.vestidos) { o.removeFromParent(); o.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); }
    super.acaba();
  }
}
