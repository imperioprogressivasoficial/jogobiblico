import * as THREE from 'three';
import { modelo } from '../cenarios';
import { cesta, v3, type Palco, type Voz } from '../palco';
import type { Historia } from '../ajudas';

/** Lãzinha acha flor de longe pelo cheiro; na lã da Canela tudo gruda. As duas querem o mesmo monte de flores. */
export const ovelhas: Historia = {
  id: 'ovelhas', nome: 'As duas ovelhas', quem: 'ovelha', bichos: ['ovelha', 'ovelha2'],
  licao: ['Bem-aventurados os pacificadores.', 'Mateus 5:9'], fala: 'ov_licao',
  async conta(p) {
    const { som } = p.m;
    p.camera(0, 1.02, 0, 2.85, 4.1, 0, 0.19);
    await p.entra('capi', 0, -1.0);
    await p.entra('ovelha', -2.9, 0.1, 1.2);
    await p.entra('ovelha2', 2.9, 0.1, -1.2);
    const [a, b] = [p.a('ovelha'), p.a('ovelha2')];
    a.c.careta = b.c.careta = 'bravo';
    const flores = Array.from({ length: 8 }, (_, i) => { const f = modelo(`n_flower_${i % 2 ? 'a' : 'b'}`, 0.27); f.position.set(Math.sin(i * 2.4) * 0.2, 0, 0.55 + Math.cos(i * 2.4) * 0.16); f.rotation.set(0.1, i * 1.7, Math.sin(i * 2.4) * -0.3); f.userData.pega = i; p.grupo.add(f); return f; });
    const grudou = enfeita(b.c.topo, 3);
    const monte = flores.map((f) => f.position.clone());
    try {
      await Promise.all([p.anda('ovelha', -0.86, 0.35, 1.25), p.anda('ovelha2', 0.86, 0.35, -1.25)]);
      p.vira('capi', 0);
      p.a('capi').c.careta = 'aflito';
      // cada uma puxa para o seu lado
      let puxa = 0;
      p.jogo = (dt) => {
        puxa += dt;
        const x = Math.sin(puxa * 2.6) * 0.13;
        flores.forEach((f, i) => { f.position.x = monte[i].x + x * (1 + 0.3 * Math.sin(i)); f.rotation.z = Math.sin(i * 2.4) * -0.3 - x * 1.6; });
        for (const o of [a, b]) if (!o.c.agindo) o.c.agir('forca');
        if (Math.random() < dt * 2.4) p.folhas(v3(x, 0.4, 0.55), 1, 1.1, PETALAS);
      };
      som.fx(ME, 0.7);
      await p.diz('ovelha', 'ov1');
      som.fx(ME2, 0.7);
      await p.diz('ovelha2', 'ov1');
      p.jogo = null;
      flores.forEach((f, i) => { f.position.copy(monte[i]); f.rotation.z = Math.sin(i * 2.4) * -0.3; });
      p.vira('ovelha', -0.5); p.vira('ovelha2', 0.5); // de costas uma para a outra
      p.a('capi').c.careta = '';
      await p.diz('capi', 'ov1');

      /* carinho até a zanga passar */
      p.dica('Passe o dedo nelas, com carinho');
      p.vira('ovelha', 0.12); p.vira('ovelha2', -0.12);
      const calma: Record<string, number> = { ovelha: 0, ovelha2: 0 };
      p.mao(v3(-1.15, 0.8, 0.6), v3(-0.6, 0.8, 0.6));
      let ultimo = 0;
      p.aoMover = (d) => {
        if (!d.baixo) return;
        const q = p.quem('ovelha', 'ovelha2');
        if (!q || calma[q.voz] >= 1) return;
        p.mao(null);
        calma[q.voz] += Math.hypot(d.dx, d.dy) / 620;
        q.c.acariciar();
        if (p.t - ultimo > 0.45) { ultimo = p.t; som.fx('esponja', 0.25, 1.4); p.coracoes(q, 1); }
        if (calma[q.voz] > 0.5 && q.c.careta === 'bravo') q.c.careta = 'aflito';
        if (calma[q.voz] >= 1) { p.alegres(q.voz); som.fx(q === a ? ME : ME2, 0.6, 1.1); p.brilhos(p.cabeca(q), 6); p.coracoes(q, 5); q.c.pular(); if (Object.values(calma).some((x) => x < 1)) { const o = q === a ? b : a; const x = o.c.raiz.position.x; p.mao(v3(x - 0.28, 0.8, 0.6), v3(x + 0.28, 0.8, 0.6)); } }
      };
      await p.ate(() => Object.values(calma).every((x) => x >= 1));
      p.aoMover = null; p.dica('');
      await p.espera(0.9);
      await p.diz('ovelha', 'ov2');
      await p.diz('capi', 'ov2');

      /* ouvir uma de cada vez, na ordem que a criança quiser */
      p.dica('Toque em cada uma para ouvir');
      const ouviu = new Set<Voz>();
      const razao = async (v: Voz) => { ouviu.add(v); p.mao(null); p.aoPegar = null; p.a(v).c.acenar(); som.cuic(); await p.diz(v, 'ov3'); };
      while (ouviu.size < 2) {
        const falta = (['ovelha', 'ovelha2'] as Voz[]).filter((v) => !ouviu.has(v));
        let foi: Voz | null = null;
        p.mao(p.cabeca(p.a(falta[0]), -0.7));
        p.aoPegar = () => { const q = p.quem(...falta); if (q) foi = q.voz; };
        await p.ate(() => foi !== null);
        await razao(foi!);
      }
      p.dica('');

      /* dividir */
      await dividir(p, flores);
      await p.diz('capi', 'ov4');
      await p.diz('ovelha', 'ov5');
      await p.diz('ovelha2', 'ov5');
      // abraço
      await Promise.all([p.anda('ovelha', -0.4, 0.3, 1.15), p.anda('ovelha2', 0.4, 0.3, -1.15)]);
      p.faz('abraca', 'ovelha', 'ovelha2');
      som.fx('esponja', 0.3, 0.9);
      for (let i = 0; i < 3; i++) { await p.espera(0.75); p.coracoes(a, 3); p.coracoes(b, 3); }
      await p.espera(1);
      // o que atrapalhava vira solução: uma acha, a outra carrega
      p.vira('ovelha', 0.3); p.vira('ovelha2', -0.3);
      await p.diz('ovelha', 'ov6');
      p.brilhos(p.cabeca(b), 10);
      grudou.push(...enfeita(b.c.topo, 9, 3));
      b.c.agir('gira');
      await p.diz('ovelha2', 'ov6');
      p.faz('danca', 'ovelha', 'ovelha2', 'capi');
      p.confete(); som.festa();
      await p.espera(2.6);
    } finally { grudou.forEach((o) => o.removeFromParent()); }
  },
};
const ME = '../../bichos/me1';
const ME2 = '../../bichos/me2';
const PETALAS = [0xffd9e4, 0xfff2b8, 0xffffff].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));

/** Flores grudadas na lã da cabeça. */
function enfeita(topo: THREE.Group, ate: number, de = 0): THREE.Object3D[] {
  return Array.from({ length: ate - de }, (_, k) => {
    const i = k + de;
    const r = i * 2.2 + 0.6;
    const alto = i % 3 ? 0.5 : 0.16;
    const f = modelo(`n_flower_${i % 2 ? 'a' : 'b'}`, 0.27);
    f.position.set(Math.cos(r) * alto * 0.95, -0.02 - alto * 0.42, Math.abs(Math.sin(r)) * alto * 0.75 + 0.02);
    f.rotation.set(Math.sin(r) * alto * 1.3, r, -Math.cos(r) * alto * 1.5);
    topo.add(f);
    return f;
  });
}

/** Oito flores, duas cestas: só vale quando ficar igual. */
async function dividir(p: Palco, flores: THREE.Object3D[]): Promise<void> {
  const { som } = p.m;
  p.camera(0, 0.8, 0.35, 3.75, 4.2, 0.9, 0.3);
  void Promise.all([p.anda('ovelha', -1.0, -0.15, 0.25), p.anda('ovelha2', 1.0, -0.15, -0.25)]).catch(() => 0);
  const cestas = [-0.98, 0.98].map((x, i) => { const c = cesta(0.4, i ? 0xffc14d : 0x8fc7ff); c.position.set(x, 0, 0.95); c.userData.pega = `c${i}`; p.grupo.add(c); return c; });
  const dono = flores.map(() => -1);
  const chao = flores.map((_, i) => v3(((i % 4) - 1.5) * 0.36, 0, 1.0 + Math.floor(i / 4) * 0.42));
  const destino = chao.map((c) => c.clone());
  const arruma = () => { for (const k of [0, 1]) { let n = 0; dono.forEach((d, i) => { if (d !== k) return; const r = n * 2.4; const l = n ? 0.17 : 0; destino[i].set(cestas[k].position.x + Math.cos(r) * l, 0.14, cestas[k].position.z + Math.sin(r) * l); n++; }); } };
  const conta = (k: number) => dono.filter((d) => d === k).length;
  let na = -1;
  p.jogo = (dt) => {
    flores.forEach((f, i) => {
      if (i === na) { const q = p.noChao(0.55); f.position.lerp(v3(THREE.MathUtils.clamp(q.x, -1.7, 1.7), 0.42, THREE.MathUtils.clamp(q.z, -0.2, 2.3)), 1 - Math.exp(-dt * 24)); f.rotation.z = Math.sin(p.t * 9) * 0.12; return; }
      f.position.lerp(destino[i], 1 - Math.exp(-dt * 11));
      f.rotation.x += (0.05 - f.rotation.x) * 0.1; f.rotation.z += (Math.sin(i * 2.4) * (dono[i] < 0 ? 0.1 : -0.3) - f.rotation.z) * 0.12;
    });
    cestas.forEach((c, k) => p.etiqueta(`c${k}`, String(conta(k)), c.position.clone().add(v3(0, 0.02, 0.5))));
  };
  await p.diz('capi', 'ov3', false);
  p.dica('Arraste as flores: igual para as duas');
  await p.espera(0.7);
  p.mao(chao[4].clone().setY(0.2), cestas[0].position.clone().setY(0.3));
  p.aoPegar = (d) => {
    // pega a flor mais perto do dedo, no chão ou dentro da cesta
    const perto = flores.map((f, i) => { const q = p.naTela(f.position.clone().add(v3(0, 0.22, 0))); return [Math.hypot(q.x - d.x, q.y - d.y), i]; }).sort((x, y) => x[0] - y[0])[0];
    if (perto[0] > 46) return;
    na = perto[1]; p.mao(null); som.fx('mato2', 0.4, 1.3);
  };
  p.aoSoltar = () => {
    if (na < 0) return;
    const f = flores[na];
    // vale o que a criança vê: a flor por cima da cesta na tela
    const [vi, passo] = [p.naTela(f.position.clone().add(v3(0, 0.12, 0))), p.naTela(v3(1, 0, 0.95)).x - p.naTela(v3(0, 0, 0.95)).x];
    const k = cestas.findIndex((c) => { const q = p.naTela(c.position.clone().add(v3(0, 0.2, 0))); return Math.hypot(q.x - vi.x, q.y - vi.y) < passo * 0.72; });
    dono[na] = k;
    if (k < 0) destino[na].copy(chao[na]);
    else {
      const n = conta(k);
      som.sino(440 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, n - 1)] / 12));
      const [q, o] = k ? [p.a('ovelha2'), p.a('ovelha')] : [p.a('ovelha'), p.a('ovelha2')];
      q.c.pular();
      if (n > 4) { o.c.careta = 'aflito'; som.nao(); void p.diz(o.voz, 'ov4', false); } else if (conta(1 - k) <= 4) { for (const x of [q, o]) x.c.careta = ''; }
    }
    na = -1;
    arruma();
  };
  await p.ate(() => na < 0 && conta(0) === 4 && conta(1) === 4);
  p.aoPegar = p.aoSoltar = null;
  p.dica('');
  p.alegres('ovelha', 'ovelha2');
  som.festa();
  cestas.forEach((c) => p.brilhos(c.position.clone().setY(0.6), 7));
  await p.espera(1);
  p.jogo = null;
  p.etiqueta('c0', ''); p.etiqueta('c1', '');
  p.camera(0, 1.02, 0, 2.85, 4.1, 0.9, 0.19);
}
