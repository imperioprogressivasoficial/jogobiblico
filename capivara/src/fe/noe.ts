import * as THREE from 'three';
import type { PetComum } from '../filhote';
import { arcoIris } from '../mundinho';
import { sorte, v3 } from '../palco';
import { ARCA, arca, chuvinha, faz, mar, nuvem, pomba, rampa } from './pecas';
import type { Bichinho, Conto } from './teatro';

/** A arca: a criança acha o par de cada bicho, sopra as nuvens, espera a pombinha e pinta o arco-íris. */
export const noe: Conto = {
  id: 'noe', nome: 'A arca de Noé', ref: 'Gênesis 6 a 9', nivel: 1, bichos: ['ovelha', 'ovelha2'], pets: ['patinho', 'gatinho', 'cachorrinho', 'coelhinho'],
  licao: ['O meu arco tenho posto na nuvem: este será por sinal do concerto entre mim e a terra.', 'Gênesis 9:13'],
  pergunta: { quem: 'ovelha', fala: 'fe_noq', opcoes: [['./fe/pomba.webp', 'Pombinha'], ['./bichos/gatinho.webp', 'Gatinho'], ['./amigos/tartaruga.webp', 'Tartaruga']] },
  async conta(t) {
    const { p, som } = t;
    const barca = t.poe(new THREE.Group(), 0, 0, -2);
    barca.add(faz(arca));
    const porta = new THREE.Group();
    porta.add(faz(rampa));
    porta.position.set(...ARCA.porta);
    porta.rotation.x = 0.3;
    barca.add(porta);
    // a arca balança na água (e parada fica quietinha)
    let boia = 0;
    const agua = mar();
    agua.o.visible = false;
    t.poe(agua.o, 0, -0.4, 0);
    t.cada(() => { const y = agua.altura(0, -2) * boia; barca.position.y = 0.02 * boia + y * 1.4; barca.rotation.z = Math.sin(p.t * 0.9) * 0.035 * boia; });
    p.camera(0, 1.25, -0.1, 3.6, 4.9, 0, 0.24);
    await p.entra('ovelha', -1.3, 0.2, 0.45);
    await p.entra('ovelha2', -2.6, -0.95, 0.6);
    p.a('ovelha2').c.raiz.visible = false;
    await p.espera(0.5);
    await p.diz('ovelha', 'fe_no1');

    /* dois a dois */
    const ordem: PetComum[] = ['gatinho', 'patinho', 'cachorrinho', 'coelhinho'];
    const fila: Bichinho[] = [];
    for (let i = 0; i < 4; i++) fila.push(await t.bichinho((['patinho', 'cachorrinho', 'coelhinho', 'gatinho'] as PetComum[])[i], 0, -1.08 + i * 0.72, 1.5 + (i % 2) * 0.12, 0, 0.6));
    for (const b of fila) { const s = b.f.raiz.scale.x; b.f.raiz.scale.setScalar(0.001); void t.brota(b.f.raiz, s).catch(() => 0); som.pulo(); await p.espera(0.16); }
    void p.diz('ovelha', 'fe_no2', false).catch(() => 0);
    const noConves: Bichinho[] = [];
    for (let n = 0; n < 4; n++) {
      const chama = await t.bichinho(ordem[n], 1, 1.9, -0.45, -1.2, 0.55);
      await t.vaiAte(chama, 0.72, 0, -0.32, -0.25, 1.7);
      const espera = t.cada((dt) => { if (!chama.f.agindo && Math.random() < dt * 0.9) chama.f.agir(ordem[n] === 'patinho' ? 'gira' : 'pula'); });
      t.pia(ordem[n]); chama.f.falar(0.6);
      p.brilhos(chama.f.cabeca(), 4);
      for (;;) {
        const i = await t.toca(() => fila.map((b) => ({ p: b.f.raiz.position.clone().add(v3(0, 0.34, 0)), r: 0.4 })), fila.findIndex((b) => b.f.especie === ordem[n]), 'Ache o par igualzinho!');
        const b = fila[i];
        t.pia(b.f.especie); b.f.falar(0.4);
        if (b.f.especie !== ordem[n]) { b.f.agir('sacode'); p.dica('Esse é outro. Olhe quem está na porta!'); await p.espera(0.9); continue; }
        fila.splice(i, 1);
        som.sino([523, 587, 659, 784][n]);
        await t.vaiAte(b, 0.1, 0, -0.32, 0.25, 2);
        b.f.agir('pula'); chama.f.agir('pula'); b.f.humor = chama.f.humor = 'feliz';
        for (const x of [b, chama]) p.m.solta('coracao', x.f.cabeca(), 0.06, v3(sorte(0.3), 0.8, 0), 1.1);
        await p.espera(0.55);
        espera();
        // sobem um atrás do outro, encolhendo com a distância para caber na porta, e aparecem lá em cima
        p.dica('');
        await Promise.all([b, chama].map(async (x, l) => { if (l) await p.espera(0.4); const s = x.f.raiz.scale.x; await t.vaiAte(x, 0, 0.07, -0.55, Math.PI, 1.5); void t.leva(0.6, (k) => { x.f.raiz.scale.setScalar(s * (1 - 0.34 * k)); }).catch(() => 0); await t.vaiAte(x, 0, 0.31, -1.34, Math.PI, 1.3); x.f.raiz.visible = false; }));
        [b, chama].forEach((x, l) => { const r = x.f.raiz; barca.add(r); r.visible = true; r.rotation.y = x.giro = 0; r.position.set([-1.36, 0.42, -0.7, 1.08][n] + l * 0.33, ARCA.conves + (n === 0 || n === 3 ? 0.06 : 0), 0.42); void t.brota(r, 0.34, 0.4).catch(() => 0); noConves.push(x); });
        som.pulo();
        break;
      }
    }

    /* as ovelhinhas também, e a porta fecha */
    p.a('ovelha2').c.raiz.visible = true;
    await p.anda('ovelha2', -0.5, -0.5, 0.3, 2.4);
    p.faz('comemora', 'ovelha', 'ovelha2');
    await p.espera(1);
    // entra uma, depois a outra, por cima da rampa
    const naRampa = t.cada(() => { for (const v of ['ovelha', 'ovelha2'] as const) { const r = p.a(v).c.raiz.position; r.y = Math.abs(r.x) < 0.3 ? Math.max(0, -0.1 - 0.31 * r.z) : 0; } });
    await p.anda('ovelha2', 0, 0, Math.PI, 1.8);
    await p.anda('ovelha2', 0, -1.15, Math.PI, 1.8);
    p.a('ovelha2').c.raiz.visible = false;
    await p.anda('ovelha', 0, 0, Math.PI, 2.2);
    await p.anda('ovelha', 0, -1.15, Math.PI, 2);
    p.a('ovelha').c.raiz.visible = false; naRampa();
    som.fx('cesta', 0.6, 0.7);
    await t.leva(1, (k) => { porta.rotation.x = 0.3 - k * 1.86; });
    som.fx('toc', 0.7, 0.7);

    /* a chuva: o mundo desce, a arca boia */
    const chuva = chuvinha();
    chuva.forca.value = 0;
    p.grupo.add(chuva.o);
    const nuvens = [-1.15, 0, 1.15].map((x, i) => t.poe(nuvem([0xc4cedb, 0xd3dbe6, 0xc9d3e0][i]), x * 2.4, 3.05 + (i % 2) * 0.3, -0.4, 0, 0.8));
    agua.o.visible = true;
    agua.ceu.value.set(0xa9bccd);
    som.fx('agua2', 0.3, 0.8);
    void t.ceu(0xa9bccd, 3, 1.7, 0xf2f0ea, 0.72);
    void t.leva(2.2, (k) => { nuvens.forEach((n, i) => { n.position.x = [-1.15, 0, 1.15][i] * (2.4 - 1.4 * k); }); chuva.forca.value = k; }).catch(() => 0);
    await t.leva(4.6, (k) => { t.canteiro.position.y = p.cenario.g.position.y = -k * 9; agua.o.position.y = -0.4 + Math.min(1, k * 2.2) * 0.74; boia = Math.min(1, k * 1.4); agua.onda.value = 0.06 + k * 0.05; });
    const canta = t.cada((dt) => { if (Math.random() < dt * 0.6) { const x = noConves[Math.floor(Math.random() * 8)]; x.f.falar(0.4); t.pia(x.f.especie, 0.6); } });
    // a voz vem de dentro da arca
    const o = p.a('ovelha').c.raiz;
    p.grupo.attach(o); barca.add(o); o.position.set(0.05, ARCA.conves + 0.02, 0.45); o.rotation.y = 0; o.scale.setScalar(0.36); p.a('ovelha').giro = 0; o.visible = true;
    await p.diz('ovelha', 'fe_no3');

    /* o ventinho sopra as nuvens */
    const foi = nuvens.map(() => false);
    let puxa = -1;
    t.cada((dt) => nuvens.forEach((n, i) => { if (foi[i]) { n.position.x += (n.position.x < 0 || (i === 0 && n.position.x < 0.4) ? -1 : 1) * dt * 2.6; n.position.y += dt * 0.5; if (Math.abs(n.position.x) > 4) n.visible = false; } else if (puxa !== i) n.position.y += Math.sin(p.t * 1.1 + i) * dt * 0.05; }));
    for (let n = 0; n < 3; n++) {
      const [q, resta] = [nuvens.findIndex((_, i) => !foi[i]), () => nuvens.map((x, i) => ({ p: x.position, r: foi[i] ? 0 : 0.62 }))];
      let anda = 0;
      p.aoSoltar = null;
      await t.esfrega({ tipo: 'arrasta', de: () => nuvens[q].position.clone(), para: () => nuvens[q].position.clone().add(v3(q ? 1.3 : -1.3, 0.2, 0)) }, (k, d) => {
        const i = t.sob(resta());
        if (i >= 0 && !foi[i]) { if (puxa !== i) { puxa = i; anda = 0; } nuvens[i].position.x += (d.dx / p.m.medida.l) * 3.4; anda += k; }
        if (puxa >= 0 && anda > 0.13) { foi[puxa] = true; puxa = -1; return true; }
        return false;
      }, 'Sopre as nuvens com o dedo');
      som.vento(0.9);
      const resto = 1 - (n + 1) / 3;
      void t.leva(0.8, (k) => { chuva.forca.value = THREE.MathUtils.lerp(resto + 1 / 3, resto, k); }).catch(() => 0);
    }
    p.dica('');
    chuva.o.visible = false;
    void t.ceu(0x9fd9f2, 2.4);
    void t.leva(2.4, (k) => { agua.ceu.value.lerpColors(new THREE.Color(0xa9bccd), new THREE.Color(0x9fd9f2), k); agua.onda.value = 0.11 - k * 0.07; }).catch(() => 0);
    canta();

    /* a pombinha vai e volta com a folhinha */
    const ave = pomba();
    t.poe(ave.g, 0, 2.2, -1.95, 0, 1.25);
    ave.g.scale.setScalar(0.001);
    let bate = 5;
    t.cada(() => ave.bate(p.t, bate));
    await t.brota(ave.g, 1.35, 0.4);
    som.fx('passaro1', 0.4);
    await t.toca(() => [{ p: ave.g.position.clone(), r: 0.6 }], 0, 'Solte a pombinha!');
    p.dica('');
    bate = 15;
    som.fx('passaro2', 0.4);
    const voo = (pts: THREE.Vector3[]) => { const c = new THREE.CatmullRomCurve3(pts); return (k: number) => { const [a, b] = [c.getPointAt(Math.min(1, k)), c.getPointAt(Math.min(1, k + 0.02))]; ave.g.position.copy(a); if (k < 0.97) ave.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); }; };
    await t.leva(1.7, voo([v3(0, 2.2, -1.95), v3(0.9, 2.9, -1.2), v3(2.9, 3.6, -3)]));
    // enquanto ela voa, a água baixa e a terra aparece
    await Promise.all([t.leva(3.2, (k) => { t.canteiro.position.y = p.cenario.g.position.y = -9 * (1 - k); agua.o.position.y = 0.34 - k * 0.8; boia = 1 - k; }), p.espera(1.6).then(() => { ave.ramo.visible = true; return t.leva(2, voo([v3(-3, 3.4, -3), v3(-1.1, 2.6, -0.6), v3(0, 2.2, -1.95)])); })]);
    agua.o.visible = false;
    ave.g.rotation.y = 0.35; bate = 0.8;
    som.sino(1047);
    p.brilhos(ave.g.position, 8);
    await p.diz('ovelha', 'fe_no4');

    /* o arco-íris nasce com o dedo */
    const arco = arcoIris(0.9);
    t.poe(arco, 0, 0.3, -4.6, 0, 2.6).scale.y = 3.7;
    p.camera(0, 1.75, -0.4, 4.1, 5.6, 1, 0.12);
    let q = 0, nota = 0;
    await t.esfrega({ tipo: 'arrasta', de: () => v3(-1.3, 2.3, 0), para: () => v3(1.3, 2.3, 0) }, (k) => {
      q = Math.min(1, q + k * 0.62);
      arco.material.uniforms.ate.value = q;
      if (q > nota / 7) { som.sino([523, 587, 659, 698, 784, 880, 988, 1047][nota]); nota++; }
      return q >= 1;
    }, 'Pinte o arco-íris no céu!');
    p.dica('');
    som.festa();
    porta.rotation.x = 0.3;
    // a turma sai para a grama
    const vaga = [[-1.5, 0.35], [-1.12, 0.62], [1.5, 0.35], [1.12, 0.62], [-0.6, 0.85], [-0.25, 1.0], [0.6, 0.85], [0.25, 1.0]];
    noConves.forEach((b, i) => { p.grupo.attach(b.f.raiz); b.f.raiz.position.set(0, 0.3, -1.1); b.f.raiz.scale.setScalar(0.46); b.f.raiz.rotation.set(0, 0, 0); b.f.raiz.visible = false; void p.espera(i * 0.22).then(async () => { b.f.raiz.visible = true; await t.vaiAte(b, vaga[i][0] * 0.4, 0, -0.2, 0, 2.6); await t.vaiAte(b, vaga[i][0], 0, vaga[i][1], -vaga[i][0] * 0.2, 2); b.f.agir('pula'); }).catch(() => 0); });
    p.grupo.attach(o); o.position.set(-1.0, 0, -0.35); o.scale.setScalar(0.5); o.rotation.set(0, 0.2, 0);
    const c = p.a('ovelha2').c.raiz; c.visible = true; c.position.set(1.0, 0, -0.35); c.rotation.set(0, -0.2, 0); p.a('ovelha2').giro = -0.2;
    await p.entra('capi', 0, -0.5, 0, 0.62);
    p.a('capi').c.humor = 'feliz';
    await p.espera(1.4);
    p.alegres('ovelha', 'ovelha2');
    p.faz('comemora', 'capi', 'ovelha', 'ovelha2');
    await p.diz('ovelha', 'fe_no5');
    p.confete();
    await p.espera(2.4);
  },
};
