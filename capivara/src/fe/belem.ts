import * as THREE from 'three';
import { presepio } from '../festas/natal';
import { sorte, v3, type Voz } from '../palco';
import { belem as estrelaDe, estrelinhas, faz } from './pecas';
import type { Conto } from './teatro';

/** "Noite Feliz" (Franz Gruber, 1818), nos sininhos: cada toque no céu é uma nota. */
const NOITE = [392, 440, 392, 329.6, 392, 440, 392, 329.6, 587.3, 587.3, 493.9, 523.3, 523.3, 392];

/** O nascimento de Jesus: a estrela mostra o caminho, os amigos chegam e todos cantam baixinho. */
export const belem: Conto = {
  id: 'belem', nome: 'Jesus nasceu!', ref: 'Lucas 2 e Mateus 2', nivel: 2, bichos: ['jumento', 'ovelha', 'ovelha2', 'coelho'],
  licao: ['Hoje, na cidade de Davi, vos nasceu o Salvador, que é Cristo, o Senhor.', 'Lucas 2:11'],
  pergunta: { quem: 'jumento', fala: 'fe_beq', opcoes: [['./fe/manjedoura.webp', 'Na manjedoura'], ['casa_castelo', 'No castelo'], ['./fe/arca.webp', 'No barco']] },
  async conta(t) {
    const { p, som } = t;
    void t.ceu(0x2b4170, 0.01, 0.75, 0xaec4ff, 0.42);
    const nuvens = p.cenario.g.children.filter((o) => (o as THREE.Group).isGroup && o.position.z === -30);
    nuvens.forEach((o) => { o.visible = false; });
    t.desfaz.push(() => nuvens.forEach((o) => { o.visible = true; }));
    t.poe(faz((o) => estrelinhas(o)));
    const casa = t.poe(faz((o) => presepio(o, 0, false)), 0, 0, -1.35, 0, 1.18);
    p.camera(0, 1.35, -0.3, 3.5, 5, 0, 0.14);
    await p.entra('jumento', -1.28, -0.35, 0.55);
    const longe: [Voz, number, number, number][] = [['ovelha', 1.38, 0.35, -0.4], ['ovelha2', -1.15, 1.2, 0.35], ['coelho', 0.98, 1.3, -0.3]];
    for (const [v, x, z, g] of longe) { const a = await p.entra(v, x, z, g); a.c.humor = 'dormindo'; }
    await p.espera(0.6);
    await p.diz('jumento', 'fe_be1');

    /* a estrela mostra onde ele está */
    const guia = t.poe(faz((o) => estrelaDe(o, 0.34)), -1.25, 3.15, -1.2);
    const lar = v3(0, 2.72, -1.2);
    let solto = true;
    t.cada((dt) => { guia.rotation.z = Math.sin(p.t * 0.8) * 0.12; if (solto && p.dedo.baixo && Math.random() < dt * 14) p.m.solta('brilho', guia.position.clone().add(v3(sorte(0.2), sorte(0.2), 0)), 0.05, v3(sorte(0.2), -0.25, 0), 1.1); });
    void p.diz('jumento', 'fe_be2', false).catch(() => 0);
    await t.arrasta(() => [guia], () => lar, 0.42, -1.2, 'Leve a estrela até a manjedoura', 0.55);
    p.dica('');
    solto = false;
    await t.pula(guia, lar, 0.1, 0.5);
    for (const [i, f] of [523, 659, 784, 1047].entries()) { void p.espera(i * 0.14).then(() => som.sino(f)).catch(() => 0); }
    p.brilhos(lar, 12);
    void t.ceu(0x3a5488, 1.8, 1.05, 0xffe6bd, 0.55);
    await p.espera(1.1);

    /* os pastores e as ovelhinhas: a criança acorda cada um */
    void p.diz('jumento', 'fe_be3', false).catch(() => 0);
    const vagas: [number, number, number][] = [[1.05, -0.25, -0.55], [-0.62, 0.35, 0.25], [0.62, 0.35, -0.25]];
    const dorme = longe.map(([v]) => v);
    for (let n = 0; n < 3; n++) {
      const i = await t.toca(() => dorme.map((v) => { const a = p.a(v), s = a.c.raiz.scale.y; return { p: a.c.raiz.position.clone().add(v3(0, 1.05 * s, 0)), r: 1.15 * s }; }), 0, 'Acorde os amigos para verem o bebê');
      const v = dorme.splice(i, 1)[0], a = p.a(v);
      a.c.humor = 'feliz'; a.c.pular(); som.cuic(); som.fx(v === 'coelho' ? 'pop1' : '../../bichos/me1', 0.35, 1.1);
      const [x, z, g] = vagas[['ovelha', 'ovelha2', 'coelho'].indexOf(v)];
      void p.anda(v, x, z, g, 2.1).catch(() => 0);
      await p.espera(0.6);
    }
    p.dica('');
    await p.ate(() => longe.every(([v]) => !p.a(v).vai));
    // olham para a manjedoura
    p.vira('ovelha2', 1.9); p.vira('coelho', -1.9); p.vira('ovelha', -1.2); p.vira('jumento', 1.2);

    /* cantam baixinho */
    void p.diz('jumento', 'fe_be4', false).catch(() => 0);
    som.pausaMusica(true);
    p.camera(0, 1.25, -0.5, 3.1, 4.5, 1.6, 0.12);
    let nota = 0;
    t.pede({ tipo: 'toca', de: () => v3([-0.9, 0.9][nota % 2], 2.6, -0.6) }, 'Toque no céu e cante baixinho');
    p.aoPegar = () => {
      if (nota >= NOITE.length) return;
      som.sino(NOITE[nota++]);
      const q = p.naFrente(-0.6);
      for (let i = 0; i < 4; i++) p.m.solta('brilho', q.clone().add(v3(sorte(0.2), sorte(0.2), 0)), 0.06, v3(sorte(0.5), 0.3 + Math.random() * 0.4, 0), 1.4);
      for (const v of ['ovelha', 'ovelha2', 'coelho', 'jumento'] as Voz[]) if (Math.random() < 0.5) p.a(v).c.acariciar();
      t.pede(t.gesto);
    };
    await p.ate(() => nota >= NOITE.length);
    p.aoPegar = null; t.pede(null, '');
    await p.espera(0.8);
    som.pausaMusica(false);
    for (const v of ['ovelha', 'ovelha2', 'coelho', 'jumento'] as Voz[]) { p.a(v).c.orar(3.4); p.coracoes(p.a(v), 2); }
    p.brilhos(casa.position.clone().add(v3(0, 1.1, 0.6)), 10);
    await p.espera(3);
  },
};
