/** O voo de noite até Glasgow: ela pilota, ele vai no banquinho de trás com a juba no vento, e a cidade acende lá embaixo. */
import * as THREE from 'three';
import { nuvem } from '../fe/pecas';
import { Obra } from '../festas/obra';
import { v3, type Palco, type Voz } from '../palco';
import { Roda } from '../raposa/conto';
import type { Som } from '../som';
import { aviao } from '../viagem/fora';
import type { LuluAtor } from './ator';

const PR = 'principe' as Voz;
const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); const g = o.fecha(); g.traverse((q) => { q.castShadow = q.receiveShadow = false; }); return g; };

export async function voo(p: Palco, som: Som, comCoroa: boolean): Promise<void> {
  const x = new Roda(p);
  try {
    p.cenario.g.visible = false; x.ceu(0x232a66, 1.5, 0xcfd6ff, 1.0);
    const c = await p.entra('capi', 0, 0, 0, 0.62), pr = await p.entra(PR, 0, 0, 0, 0.36), l = (pr.c as unknown as LuluAtor).lulu;
    const a = aviao(), nave = new THREE.Group(), jeito = new THREE.Group(); a.g.traverse((q) => { q.castShadow = false; }); jeito.add(a.g); jeito.rotation.y = 0.95; nave.add(jeito); p.grupo.add(nave); p.postas.push(nave);
    // o banquinho dele: borda de couro e almofada roxa, atrás do dela
    a.g.add(faz((o) => { o.cor(0x7a4a2c, 0.8).aro(0.27, 0.05, 0, 0.35, -0.74, Math.PI / 2, 0, 0, Math.PI * 2, 24, 1, 1.05, 1).cor(0x7a4fc0, 0.9, 'pano').bola(0.26, 0, 0.32, -0.74, 1, 0.24, 1.05); }));
    a.g.add(c.c.raiz, pr.c.raiz); c.livre = pr.livre = true;
    c.c.raiz.position.set(0, -0.27, -0.12); c.c.raiz.rotation.set(0, 0, 0); c.c.humor = 'feliz';
    pr.c.raiz.position.set(0, 0.36, -0.75); pr.c.raiz.rotation.set(0, 0, 0); l.jeito = 'senta';
    // estrelas, lua e nuvens roxas
    const ceu = faz((o) => { for (let i = 0; i < 70; i++) o.cor(i % 5 ? 0xffffff : 0xffe9b0, 0.5, 'liso', 1).bola(0.018 + 0.03 * ((i * 37) % 10) / 10, ((i * 53) % 100) / 100 * 16 - 8, 0.4 + ((i * 29) % 100) / 100 * 7, -9, 1, 1, 1, 0, 0, 0, 5); o.cor(0xfff3cf, 0.6, 'liso', 0.85).bola(0.62, 1.55, 4.15, -8.6, 1, 1, 0.4, 0, 0, 0, 26); });
    const mar = faz((o) => { for (let i = 0; i < 45; i++) o.cor([0x5a60a8, 0x666cb4, 0x4e5498][i % 3], 1, 'liso', 0.12).bola(0.9 + ((i * 17) % 10) / 16, -13 + (i % 15) * 1.8, -2.1 - Math.floor(i / 15) * 0.25, -2.6 - Math.floor(i / 15) * 2.3, 1.2, 0.7, 1, 0, 0, 0, 12); });
    // Glasgow lá embaixo: ruas de luz dos dois lados do rio, e a ponte em arco acesa de roxo
    const cidade = faz((o) => {
      o.cor(0x141a44, 1).cubo(30, 0.1, 9, 0, -3.4, -5).cor(0x3a3f8e, 0.35, 'liso', 0.15).forma(new THREE.Shape([[-15, -0.9], [-5, -0.3], [2, -0.9], [15, -0.2], [15, 0.8], [2, 0.1], [-5, 0.8], [-15, 0.1]].map(([u, w]) => new THREE.Vector2(u, w))), 0.02, 0, -3.28, -4.4, -Math.PI / 2, 0, 0, 1, 0.004);
      for (let i = 0; i < 260; i++) { const r = (k: number) => { const v = Math.sin(i * k) * 43758.5; return v - Math.floor(v); }, u = r(12.9) * 26 - 13, z = -1.6 - r(78.2) * 7.2; if (Math.abs(z + 4.4) < 1.05) continue; const h = 0.12 + r(3.7) * 0.5; if (i % 3 === 0) o.cor([0x2c2f62, 0x363a70, 0x41396e][i % 9 / 3 | 0], 0.9).cubo(0.34, h, 0.34, u, -3.3, z); o.cor([0xffc45e, 0xffd98c, 0xff9f4a, 0xfff0c4][i % 4], 0.5, 'liso', 1).bola(0.035 + r(9.1) * 0.03, u, -3.28 + (i % 3 ? 0.03 : h), z + 0.18, 1, 1, 1, 0, 0, 0, 5); }
      const arco: [number, number, number][] = Array.from({ length: 17 }, (_, i) => { const k = i / 16; return [0.2 + k * 1.5, -3.25 + Math.sin(k * Math.PI) * 1.05, -3.5 - k * 1.7]; });
      o.cor(0xc58cff, 0.4, 'liso', 0.9).fio(arco, 0.05, 30).cor(0xffd98c, 0.5, 'liso', 0.7).barra(arco[0], arco[16], 0.035);
    });
    cidade.position.y = -4.5; p.grupo.add(ceu, mar, cidade); p.postas.push(ceu, mar, cidade);
    const perto = [0, 1, 2].map((i) => { const n = nuvem(0x7a80c8); n.position.set(-3 + i * 2.8, [3.9, -0.2, 0.5][i], [-3.6, -2.2, -4][i]); n.scale.setScalar([0.8, 0.6, 0.9][i]); p.grupo.add(n); p.postas.push(n); return n; });
    let t = 0, rapido = 1; const onde = v3(-3.6, 0.2, 0);
    x.cada((dt) => {
      t += dt; a.helice.rotation.z += dt * 24; mar.position.x = -((t * 0.8 * rapido) % 1.8); cidade.position.x = -t * 0.12;
      for (const n of perto) { n.position.x -= dt * 1.4 * rapido; if (n.position.x < -5) n.position.x = 5.2; }
      nave.position.set(onde.x, onde.y + Math.sin(t * 1.9) * 0.05, onde.z); nave.rotation.z = Math.sin(t * 1.2) * 0.03;
      l.extra.set(0.05 * Math.sin(t * 7), 0.14, -0.5); l.abana = 0.9;
    });
    x.aoFim(() => { som.continuo('lambreta', false); l.extra.set(0, 0, 0); l.abana = null; l.boca = 'auto'; c.livre = pr.livre = false; p.grupo.add(c.c.raiz, pr.c.raiz); });
    som.continuo('lambreta', true, 0.06, 1.25, 0.6);
    p.camera(0, 1.55, 0, 3.6, 4.9, 0, 0.18);
    void comCoroa;
    const fala = p.diz('capi', 'pr_segura', false).catch(() => 0);
    await x.c.anima(1.7, (k) => { const s = 1 - (1 - k) ** 3; onde.set(-3.6 + 3.5 * s, 0.2 + 1.3 * s, 0); });
    await fala; await p.espera(1.5);
    l.boca = 'aberta'; await p.diz(PR, 'aviao'); await p.espera(0.4);
    // descem, e a cidade aparece
    void x.c.anima(2.6, (k) => { const s = k * k * (3 - 2 * k); cidade.position.y = -4.5 + 4.6 * s; mar.position.y = -3.2 * s; }).catch(() => 0);
    await p.espera(1.6); l.olhar.set(0.5, -0.5); await p.diz(PR, 'luzes'); await p.espera(0.5);
    rapido = 1.6; c.c.acenar(); await x.c.anima(1.3, (k) => { onde.x = -0.1 + 4 * k * k; onde.y = 1.5 - 0.8 * k; });
  } finally { x.fecha(); p.cenario.g.visible = true; }
}
