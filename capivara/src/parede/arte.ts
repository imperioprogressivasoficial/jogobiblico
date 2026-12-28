/** Os desenhos da parede do quarto: as medalhas com a coisinha de cada uma no meio, o quadro de ganchos e as prateleiras dos troféus. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { COISAS } from '../missoes/coisas';
import { desenhaTrofeu } from '../premios-arte';
import { MEDALHAS, METAIS, type Medalha } from './dados';

const q = Math.PI / 2, MADEIRA = 0xa9683a, ESCURA = 0x8a5230;
const METAL = [0xcf8a52, 0xd6dee7, 0xffcf3f], BORDA = [0xa8663a, 0xa3b0be, 0xeeb021], LISTRA = 0xfff6e2;
/** Do gancho até o meio da medalha, e o raio dela. */
export const PENDE = 0.36, RAIO = 0.155;

/** Uma medalha pendurada: o gancho fica no zero, e ela desce de frente para +z. */
export function medalha(m: Medalha, t: number, fina = false): THREE.Group {
  const o = new Obra(), g = t - 1, [f, , giro = 0] = COISAS[m.coisa];
  if (!fina) { o.poupa = 0.5; o.quina = 0.05; } // na parede ela tem o tamanho de um dedo; de perto quem aparece é a foto
  o.cor(BORDA[g], 0.3).barra([-0.095, 0, 0], [0.095, 0, 0], 0.013).aro(0.026, 0.008, 0, 0.026, 0, 0, 0, 0, Math.PI * 2, 14);
  for (const l of [-1, 1]) { o.cor(m.fita, 0.9, 'pano').cubo(0.074, 0.245, 0.01, l * 0.004, -0.24, l * 0.004, 0, 0, l * -0.235, 0.003); o.cor(LISTRA, 0.9, 'pano').cubo(0.017, 0.24, 0.01, l * 0.004, -0.238, l * 0.004 + 0.003, 0, 0, l * -0.235, 0.002); }
  o.em(0, -PENDE, 0.016, () => {
    o.cor(METAL[g], 0.26).tubo(RAIO, RAIO, 0.034, 0, 0, -0.017, q, 0, 0, 36);
    o.cor(BORDA[g], 0.28).aro(RAIO - 0.006, 0.014, 0, 0, 0.012, 0, 0, 0, Math.PI * 2, 36);
    if (g > 0) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; o.cor(METAL[g], 0.26).bola(0.016, Math.cos(a) * (RAIO + 0.006), Math.sin(a) * (RAIO + 0.006), 0, 1, 1, 1, 0, 0, 0, 8); }
    o.cor(m.cor, 0.45).tubo(0.121, 0.121, 0.012, 0, 0, 0.014, q, 0, 0, 34);
    o.cor(BORDA[g], 0.3).aro(0.121, 0.006, 0, 0, 0.026, 0, 0, 0, Math.PI * 2, 34);
    o.encaixa(0, 0, 0.02, 0.112, f, giro);
  });
  const r = o.fecha(); r.name = `medalha ${m.id}`; return r;
}
/** O lugar de cada gancho no quadro, contado do meio dele. */
export const COLUNA = 0.43, FILEIRA = 0.635;
export const gancho = (i: number): [x: number, y: number] => [((i % 5) - 2) * COLUNA, 0.95 - Math.floor(i / 5) * FILEIRA];
/** As quatro ripas com os ganchos e, onde ainda falta medalha, o lugar dela pontilhado. */
export function quadro(falta: (i: number) => boolean): THREE.Group {
  const o = new Obra();
  for (let l = 0; l < 4; l++) {
    const y = gancho(l * 5)[1];
    o.cor(MADEIRA, 0.75, 'madeira').cubo(2.16, 0.1, 0.045, 0, y - 0.02, 0.022, 0, 0, 0, 0.018);
    for (const x of [-0.98, 0.98]) o.cor(0xf2b93a, 0.35).tubo(0.017, 0.017, 0.01, x, y + 0.03, 0.045, q, 0, 0, 12);
    for (let c = 0; c < 5; c++) {
      const x = gancho(c)[0]; o.cor(0xf2b93a, 0.32).barra([x, y + 0.03, 0.04], [x, y + 0.03, 0.085], 0.011).bola(0.017, x, y + 0.03, 0.09, 1, 1, 1, 0, 0, 0, 12);
      if (falta(l * 5 + c)) for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; o.cor(LISTRA, 0.9).bola(0.0085, x + Math.cos(a) * 0.135, y - PENDE + 0.03 + Math.sin(a) * 0.135, 0.004, 1, 1, 0.4, 0, 0, 0, 6); }
    }
  }
  return o.fecha();
}
/** Uma prateleira com cinco lugares; os troféus que ela já ganhou vêm juntos na mesma peça. */
export const VAO = 0.67, TAM_TROFEU = 0.262;
export function prateleira(l: number, tem: number): THREE.Group {
  const o = new Obra();
  o.cor(MADEIRA, 0.75, 'madeira').cubo(2.3, 0.055, 0.36, 0, -0.055, 0.18, 0, 0, 0, 0.014).cor(ESCURA, 0.75, 'madeira').cubo(2.34, 0.1, 0.035, 0, -0.1, 0.375, 0, 0, 0, 0.012);
  for (const x of [-0.92, 0.92]) o.cor(ESCURA, 0.8, 'madeira').cubo(0.05, 0.2, 0.05, x, -0.25, 0.026, 0, 0, 0, 0.012).cubo(0.05, 0.05, 0.26, x, -0.12, 0.14, 0, 0, 0, 0.012);
  for (let c = 0; c < 5; c++) if (l * 5 + c < tem) o.em((c - 2) * COLUNA, 1.24 * TAM_TROFEU, 0.19, () => desenhaTrofeu(o, l * 5 + c), 0, TAM_TROFEU);
  const g = o.fecha(); g.name = `prateleira ${l}`; return g;
}
/** As plaquinhas com o nível de cada troféu, numa figura só. */
export function plaquinhas(l: number, tem: number): THREE.Mesh {
  const c = document.createElement('canvas'), k = c.getContext('2d')!; c.width = 640; c.height = 32;
  k.font = "400 25px 'Lilita One'"; k.textAlign = 'center'; k.textBaseline = 'middle';
  for (let i = 0; i < 5; i++) { const x = 320 + (i - 2) * (COLUNA / 2.3) * 640, meu = l * 5 + i < tem; k.fillStyle = meu ? '#ffcf4a' : '#c9a27c'; k.beginPath(); k.roundRect(x - 30, 2, 60, 28, 10); k.fill(); k.fillStyle = meu ? '#4a2512' : '#7a4a2c'; k.fillText(String((l * 5 + i + 1) * 5), x, 17); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.115), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0, -0.05, 0.396); return m;
}

export const FOTOS_MEDALHAS = MEDALHAS.flatMap((m) => METAIS.map((_, i) => `md_${m.id}_${i + 1}`));
export const retratosMedalhas = (so?: string[]): [string, THREE.Object3D, number, number][] => FOTOS_MEDALHAS.filter((x) => !so || so.includes(x)).map((x) => { const [, id, t] = x.split('_'); return [x, medalha(MEDALHAS.find((m) => m.id === id)!, Number(t), true), -0.16, 0.04]; });
