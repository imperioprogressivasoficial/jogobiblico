/** Primeiro a raiva passa, depois se conversa: cinco jeitos de acalmar os dois. */
import * as THREE from 'three';
import { copo } from '../bebida';
import { v3, type Ator } from '../palco';
import type { Cena } from './cena';
import type { Calma } from './lista';

const passou = (c: Cena, a: Ator): void => { a.c.careta = 'aflito'; a.c.pular(); c.p.coracoes(a, 4); c.p.brilhos(c.p.cabeca(a), 5); };
/** Menos bravo, aos poucos: as bochechas soltam fumacinha até sumir. */
const vapor = (c: Cena, q: () => number) => { let t = 0; return (dt: number) => { if ((t -= dt) > 0 || q() > 0.85) return; t = 0.5; for (const a of c.dois) if (a.c.careta === 'bravo') for (const l of [1, -1]) c.p.m.solta('migalha', c.p.cabeca(a, -0.25).add(v3(0.3 * l * a.c.raiz.scale.x, 0, 0)), 0.045, v3(0.7 * l, 0.5, 0), 0.7, -0.4); }; };

export const CALMAS: Record<Calma, (c: Cena) => Promise<void>> = {
  async carinho(c) {
    const { p, b } = c, q: Record<string, number> = { [b.a]: 0, [b.b]: 0 };
    let ultimo = 0;
    c.quadro = vapor(c, () => Math.min(...Object.values(q)));
    p.dica('Passe o dedo neles, com carinho');
    p.aoMover = (d) => {
      if (!d.baixo) return;
      const a = p.quem(b.a, b.b);
      if (!a || q[a.voz] >= 1) return;
      q[a.voz] += Math.hypot(d.dx, d.dy) / 520;
      a.c.acariciar();
      if (p.t - ultimo > 0.45) { ultimo = p.t; c.som.fx('esponja', 0.25, 1.4); p.coracoes(a, 1); }
      if (q[a.voz] >= 1) passou(c, a);
    };
    p.certo = () => { const a = c.dois.find((x) => q[x.voz] < 1); if (!a) return null; const m = c.meio(a); return { de: m.clone().add(v3(-0.26, 0, 0.3)), para: m.add(v3(0.26, 0, 0.3)) }; };
    p.parado = 3;
    await p.ate(() => Object.values(q).every((x) => x >= 1));
  },

  /** Segurar enche o balão de ar, soltar esvazia: três vezes. */
  async respira(c) {
    const { p } = c;
    const balao = c.poe(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({ color: 0x8fd0f5, roughness: 0.12, transparent: true, opacity: 0.62, emissive: 0x5fb4e8, emissiveIntensity: 0.25 })), 0, 0.62, 0.95, 0.14);
    let k = 0, cheio = false, vezes = 0;
    const base = c.dois.map((a) => a.tam);
    const v = vapor(c, () => vezes / 3);
    c.quadro = (dt) => {
      v(dt);
      const puxa = p.dedo.baixo && !cheio;
      if (puxa && k === 0) c.som.fx('inspira', 0.5);
      k = THREE.MathUtils.clamp(k + (puxa ? dt / 1.9 : -dt / 1.5), 0, 1);
      if (k >= 1 && !cheio) { cheio = true; c.som.fx('expira', 0.5); p.dica('Agora solte bem devagar...'); }
      if (cheio && k <= 0) { cheio = false; vezes++; c.nota(vezes * 2); p.brilhos(balao.position, 5); for (const a of c.dois) if (vezes === 2) a.c.careta = 'aflito'; if (vezes < 3) p.dica('Segure para encher o balão'); }
      const e = k * k * (3 - 2 * k);
      balao.scale.setScalar(0.14 + e * 0.3 + Math.sin(p.t * 3) * 0.004);
      // todo mundo respira junto
      c.dois.forEach((a, i) => a.c.raiz.scale.set(base[i] * (1 + e * 0.05), base[i] * (1 + e * 0.035), base[i] * (1 + e * 0.06)));
      c.capi.c.raiz.scale.set(c.capi.tam * (1 + e * 0.05), c.capi.tam * (1 + e * 0.035), c.capi.tam * (1 + e * 0.06));
    };
    p.dica('Segure para encher o balão');
    p.certo = () => ({ de: balao.position.clone(), segura: 2.2 });
    p.parado = 3;
    await p.ate(() => vezes >= 3);
    [...c.dois, c.capi].forEach((a) => a.c.raiz.scale.setScalar(a.tam));
    c.quadro = null;
    c.dois.forEach((a) => passou(c, a));
    void c.some(balao).catch(() => 0);
  },

  /** Cinco estrelas para contar na ordem. */
  async conta(c) {
    const { p } = c;
    const forma = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.1 : 0.2; if (i) forma.lineTo(Math.cos(a) * r, Math.sin(a) * r); else forma.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.05, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
    const lugares = [[-0.95, 1.75], [-0.42, 2.08], [0.12, 1.72], [0.62, 2.1], [1.02, 1.72]].sort(() => Math.random() - 0.5);
    const estrelas = lugares.map(([x, y]) => { const o = c.poe(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.35, emissive: 0xffb000, emissiveIntensity: 0.18 })), x, y, 0.45); c.brota(o); return o; });
    let n = 0;
    const v = vapor(c, () => n / 5);
    c.quadro = (dt) => { v(dt); estrelas.forEach((o, i) => { if (i < n) { p.etiqueta(`n${i}`, ''); return; } o.position.y = lugares[i][1] + Math.sin(p.t * 1.6 + i * 1.7) * 0.05; o.rotation.z = Math.sin(p.t * 1.3 + i) * 0.12; p.etiqueta(`n${i}`, String(i + 1), o.position.clone().add(v3(0, 0, 0.1))); }); };
    p.dica('Toque nas estrelas: 1, 2, 3, 4, 5');
    p.aoPegar = (d) => {
      const i = c.perto(d, estrelas.map((o, k) => (k < n ? v3(0, 99, 0) : o.position)), 0.3);
      if (i < 0) return;
      if (i !== n) { c.quase(); return; }
      n++;
      c.nota(i * 2 > 7 ? 7 + i - 3 : i * 2);
      void p.diz('capi', `num${n}`, false);
      p.brilhos(estrelas[i].position, 7);
      void c.some(estrelas[i], 0.3).catch(() => 0);
      if (n === 3) for (const a of c.dois) a.c.careta = 'aflito';
    };
    p.certo = () => (n < 5 ? { de: estrelas[n].position.clone() } : null);
    p.parado = 2;
    await p.ate(() => n >= 5);
    await p.espera(0.5);
    for (let i = 0; i < 5; i++) p.etiqueta(`n${i}`, '');
    c.dois.forEach((a) => passou(c, a));
  },

  /** Um copo de água para cada um. */
  async agua(c) {
    const { p, b } = c;
    const tem = [false, false];
    const pecas = [-0.28, 0.28].map((x) => { const o = c.poe(copo('agua'), x, 0, 1.25, 0.9); c.brota(o); return { o, casa: v3(x, 0, 1.25), em: -1, presa: false }; });
    let bebeu = 0;
    c.quadro = vapor(c, () => bebeu / 2);
    p.dica('Leve um copo de água para cada um');
    c.arrasta(pecas, (q) => {
      const l = c.lado(), a = c.dois[l], perto = p.quem(b.a, b.b)?.voz === a.voz || Math.abs(q.o.position.x) > 0.5;
      if (!perto || tem[l]) return;
      tem[l] = q.presa = true;
      void (async () => {
        const boca = a.c.raiz.position.clone().add(v3(0, 0.78 * a.c.raiz.scale.y, 0.62 * a.c.raiz.scale.y));
        await c.leva(q.o, boca, 0.35, 0.15, 0.7);
        a.c.agir('bebe');
        for (let i = 0; i < 3; i++) { c.som.engole(); await c.anima(0.42, (k) => { q.o.rotation.x = -0.5 * Math.sin(k * Math.PI); }); }
        passou(c, a);
        void c.some(q.o).catch(() => 0);
        bebeu++;
      })().catch(() => 0);
    }, () => { const q = pecas.find((x) => !x.presa), l = tem[0] ? 1 : 0; return q && !tem[l] ? [q, c.meio(c.dois[l])] : null; });
    await p.ate(() => bebeu >= 2);
  },

  /** A criança leva a capibara até quem está sofrendo, para um abraço. */
  async abraco(c) {
    const { p, b } = c, quem = b.com[1] === 'a' ? c.A : c.B, l = quem === c.A ? -1 : 1, capi = c.capi;
    await p.anda('capi', 0, 0.75, 0, 1.8);
    p.dica('Arraste a capibara até o abraço');
    let na = false, chegou = false;
    p.aoPegar = () => { if (p.quem('capi')) { na = true; c.som.cuic(); } };
    p.aoSoltar = () => { na = false; };
    capi.livre = true;
    c.quadro = (dt) => {
      const r = capi.c.raiz, alvo = na ? THREE.MathUtils.clamp(p.noChao(0.5).x, -0.8, 0.8) : r.position.x, antes = r.position.x;
      r.position.x += THREE.MathUtils.clamp(alvo - r.position.x, -dt * 1.5, dt * 1.5);
      const v = (r.position.x - antes) / dt;
      capi.anda = Math.min(1, Math.abs(v) / 0.5);
      r.rotation.y += ((Math.abs(v) > 0.1 ? Math.sign(v) * 1.2 : 0) - r.rotation.y) * Math.min(1, dt * 8);
      if (r.position.x * l > 0.2) chegou = true;
    };
    p.certo = () => { const m = c.meio(capi); return { de: m, para: m.clone().setX(0.62 * l) }; };
    p.parado = 2.5;
    await p.ate(() => chegou);
    c.quadro = null; capi.livre = false; capi.anda = 0; na = false;
    p.dica(''); p.certo = null; p.mao(null);
    await p.anda('capi', 0.42 * l, 0.42, 1.2 * l, 1.5);
    p.vira(quem.voz, -1.1 * l);
    p.faz('abraca', 'capi', quem.voz);
    c.som.fx('esponja', 0.3, 0.9);
    for (let i = 0; i < 3; i++) { await p.espera(0.7); p.coracoes(quem, 3); }
    c.dois.forEach((a) => { a.c.careta = 'aflito'; });
    await p.espera(0.6);
    await p.anda('capi', 0, -1.0, 0, 1.8);
    p.vira(quem.voz, -0.4 * l);
  },
};
