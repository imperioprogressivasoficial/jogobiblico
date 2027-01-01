/** O voo de noite até Glasgow: ela pilota, ele vai no banquinho de trás com a juba no vento, e a cidade acende lá embaixo. */
import * as THREE from 'three';
import { nuvem } from '../fe/pecas';
import { Obra } from '../festas/obra';
import { v3, type Palco } from '../palco';
import { Roda, segura } from '../raposa/conto';
import type { Som } from '../som';
import { aviao } from '../viagem/fora';
import type { LuluAtor } from './ator';
import { PR, ladra } from './late';

const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); const g = o.fecha(); g.traverse((q) => { q.castShadow = q.receiveShadow = false; }); return g; };

export async function voo(p: Palco, som: Som, comCoroa: boolean): Promise<void> {
  const x = new Roda(p);
  try {
    p.cenario.g.visible = false; x.ceu(0x232a66, 1.5, 0xcfd6ff, 1.0);
    const c = await p.entra('capi', 0, 0, 0, 0.56), pr = await p.entra(PR, 0, 0, 0, 0.36), l = (pr.c as unknown as LuluAtor).lulu;
    const a = aviao(), nave = new THREE.Group(), jeito = new THREE.Group(); a.g.traverse((q) => { q.castShadow = false; }); jeito.add(a.g); jeito.rotation.y = 0.95; nave.add(jeito); p.grupo.add(nave); p.postas.push(nave);
    // o banquinho dele: borda de couro e almofada roxa, atrás do dela
    a.g.add(faz((o) => { o.cor(0x7a4a2c, 0.8).aro(0.27, 0.05, 0, 0.35, -0.74, Math.PI / 2, 0, 0, Math.PI * 2, 24, 1, 1.05, 1).cor(0x7a4fc0, 0.9, 'pano').bola(0.26, 0, 0.32, -0.74, 1, 0.24, 1.05); }));
    a.g.add(c.c.raiz, pr.c.raiz); c.livre = pr.livre = true;
    c.c.raiz.position.set(0, -0.12, -0.12); c.c.raiz.rotation.set(0, 0, 0); c.c.humor = 'feliz'; x.maos(c, segura);
    pr.c.raiz.position.set(0, 0.36, -0.75); pr.c.raiz.rotation.set(0, 0, 0); l.jeito = 'senta';
    // céu do fim da tarde: roxo em cima, dourado perto do chão
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(40, 22, 1, 24), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })), CEU = [[0, 0xffb871], [0.1, 0xe08a86], [0.24, 0x8d62ad], [0.46, 0x3f3b92], [0.8, 0x1f2464], [1, 0x191d52]].map(([k, c]) => [k, new THREE.Color(c)] as const);
    { const q = fundo.geometry.attributes.position, l = new Float32Array(q.count * 3), w = new THREE.Color(); for (let i = 0; i < q.count; i++) { const k = (q.getY(i) + 11) / 22; let a = 0; while (a < CEU.length - 2 && k > CEU[a + 1][0]) a++; w.lerpColors(CEU[a][1], CEU[a + 1][1], THREE.MathUtils.clamp((k - CEU[a][0]) / (CEU[a + 1][0] - CEU[a][0]), 0, 1)).toArray(l, i * 3); } fundo.geometry.setAttribute('color', new THREE.BufferAttribute(l, 3)); fundo.position.set(0, 3.2, -14); }
    const ceu = faz((o) => { for (let i = 0; i < 80; i++) o.cor(i % 5 ? 0xffffff : 0xffe9b0, 0.5, 'liso', 1).bola(0.018 + 0.03 * ((i * 37) % 10) / 10, ((i * 53) % 100) / 100 * 16 - 8, 1.6 + ((i * 29) % 100) / 100 * 7, -11, 1, 1, 1, 0, 0, 0, 5); o.cor(0xfff3cf, 0.6, 'liso', 0.85).bola(0.5, -1.35, 4.35, -10.6, 1, 1, 0.4, 0, 0, 0, 26); });
    // o mar de nuvens: muitas, de tamanhos diferentes, sem emenda
    const r = (i: number, k: number): number => { const v = Math.sin(i * k + 1.7) * 43758.5; return v - Math.floor(v); };
    const mar = faz((o) => { for (let i = 0; i < 130; i++) { const f = Math.floor(i / 26), x0 = -13 + (i % 26) + r(i, 12.9) * 0.9; for (const d of [0, 26]) o.cor([0x7a78c4, 0x8a80cc, 0x6c70be, 0x9a86cc][Math.floor(r(i, 7.1) * 4)], 1, 'liso', 0.16).bola(0.5 + r(i, 3.3) * 0.6, x0 + d, -2.0 + r(i, 5.7) * 0.35 - f * 0.1, 0.4 - f * 1.5, 1.25, 0.75, 1, 0, 0, 0, 12); } });
    // Glasgow lá embaixo: quarteirões com as janelas acesas, ruas de luz, o rio e a ponte em arco
    const cidade = faz((o) => {
      const RIO = (u: number): number => -4.6 + Math.sin(u * 0.42) * 0.55, LUZ = [0xffc45e, 0xffd98c, 0xff9f4a, 0xfff0c4, 0xcfe0ff];
      o.cor(0x20265e, 1, 'liso', 0.1).cubo(44, 0.1, 13, 0, -3.42, -5.2);
      for (let i = 0; i < 40; i++) { const u = -14 + i * 0.72; o.cor(0x4a4fae, 0.3, 'liso', 0.22).bola(0.62, u, -3.42, RIO(u), 1, 0.12, 1.15, 0, 0, 0, 14).cor(LUZ[i % 5], 0.3, 'liso', 0.8).cubo(0.05, 0.01, 0.5 + r(i, 2.2) * 0.4, u + r(i, 8.1) * 0.4, -3.345, RIO(u) + 0.15); }
      for (let f = 0; f < 9; f++) for (let i = 0; i < 34; i++) {
        const n = f * 34 + i, u = -13.5 + i * 0.8 + r(n, 12.9) * 0.24, z = 0.2 - f * 1.12 - r(n, 4.4) * 0.2; if (Math.abs(z - RIO(u)) < 0.98) continue;
        const h = 0.22 + r(n, 3.7) ** 3 * (f > 5 ? 1.7 : 0.75), w = 0.4 + r(n, 6.6) * 0.16;
        o.cor([0x3a3f86, 0x474a92, 0x523f80, 0x5c4a84][Math.floor(r(n, 9.3) * 4)], 0.9, 'liso', 0.12).cubo(w, h, 0.42, u, -3.37, z);
        for (let a = 0; a < Math.min(6, Math.floor(h / 0.15)); a++) for (let q = 0; q < 3; q++) if (r(n * 7 + a * 3 + q, 5.1) < 0.6) o.cor(LUZ[Math.floor(r(n + a + q, 2.9) * 5)], 0.5, 'liso', 1).cubo(0.07, 0.07, 0.02, u + (q - 1) * 0.13, -3.3 + a * 0.15, z + 0.215);
        if (i % 2) o.cor(0xffd98c, 0.5, 'liso', 1).bola(0.03, u + 0.36, -3.26, z + 0.44, 1, 1, 1, 0, 0, 0, 5);
      }
      const A = 0.9, arco: [number, number, number][] = Array.from({ length: 21 }, (_, i) => { const k = i / 20; return [A - 1.25 + k * 2.5, -3.3 + Math.sin(k * Math.PI) ** 0.85 * 1.45, -3.45 - k * 2.1]; });
      o.cor(0xb06cff, 0.4, 'liso', 1).fio(arco, 0.075, 40).cor(0xf6e6ff, 0.4, 'liso', 1).fio(arco.map(([a, b, c]) => [a, b + 0.03, c + 0.05]), 0.035, 40).cor(0xffd98c, 0.5, 'liso', 0.8).barra([A - 1.5, -3.2, -3.25], [A + 1.5, -3.2, -5.75], 0.05);
      for (let i = 2; i < 19; i += 2) o.cor(0xe2ccff, 0.5, 'liso', 0.7).barra(arco[i], [arco[i][0], -3.2, arco[i][2]], 0.012);
    });
    cidade.position.y = -4.5; p.grupo.add(fundo, ceu, mar, cidade); p.postas.push(ceu, mar, cidade);
    const perto = [0, 1, 2].map((i) => { const n = nuvem(0x7a80c8); n.position.set(-3 + i * 2.8, [3.9, -0.2, 0.5][i], [-3.6, -2.2, -4][i]); n.scale.setScalar([0.8, 0.6, 0.9][i]); p.grupo.add(n); p.postas.push(n); return n; });
    let t = 0, rapido = 1; const onde = v3(-3.6, 0.2, 0);
    x.cada((dt) => {
      t += dt; a.helice.rotation.z += dt * 24; mar.position.x = -((t * 0.9) % 26); cidade.position.x = -t * 0.12;
      for (const n of perto) { n.position.x -= dt * 1.4 * rapido; if (n.position.x < -5) n.position.x = 5.2; }
      nave.position.set(onde.x, onde.y + Math.sin(t * 1.9) * 0.05, onde.z); nave.rotation.z = Math.sin(t * 1.2) * 0.03;
      l.extra.set(0.05 * Math.sin(t * 7), 0.14, -0.5); l.abana = 0.9;
    });
    x.aoFim(() => { som.continuo('lambreta', false); l.extra.set(0, 0, 0); l.abana = null; l.boca = 'auto'; c.livre = pr.livre = false; x.maos(c); fundo.geometry.dispose(); (fundo.material as THREE.Material).dispose(); fundo.removeFromParent(); p.grupo.add(c.c.raiz, pr.c.raiz); });
    som.continuo('lambreta', true, 0.06, 1.25, 0.6);
    p.camera(0, 1.55, 0, 3.6, 4.9, 0, 0.18);
    void comCoroa;
    const fala = p.diz('capi', 'pr_segura', false).catch(() => 0);
    await x.c.anima(1.7, (k) => { const s = 1 - (1 - k) ** 3; onde.set(-3.6 + 3.5 * s, 0.2 + 1.3 * s, 0); });
    await fala; await p.espera(1.5);
    l.boca = 'aberta'; await ladra(p, 'feliz', true, true); await p.diz('capi', 'pr_aviao'); await p.espera(0.4);
    // descem, e a cidade aparece
    void x.c.anima(2.6, (k) => { const s = k * k * (3 - 2 * k); cidade.position.y = -4.5 + 5.6 * s; mar.position.y = -4.4 * s; fundo.position.y = 3.2 + 4.4 * s; }).catch(() => 0);
    await p.espera(1.6); l.olhar.set(0.5, -0.5); await ladra(p, 'curto', true, true); await p.diz('capi', 'pr_luzes'); await p.espera(0.5);
    rapido = 1.6; await x.c.anima(1.3, (k) => { onde.x = -0.1 + 4 * k * k; onde.y = 1.5 - 0.8 * k; });
  } finally { x.fecha(); p.cenario.g.visible = true; }
}
