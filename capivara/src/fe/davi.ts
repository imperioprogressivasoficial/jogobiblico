import * as THREE from 'three';
import { sorte, v3, type Voz } from '../palco';
import { alforje, elmo, escudo, faz, funda, pedrinha } from './pecas';
import type { Conto } from './teatro';
import { Obra } from '../festas/obra';

/** Teatrinho dos amigos: o Pulinho é o Davi e o Tobias é o Golias. Sem luta: a pedrinha faz "plim" no elmo e o gigante escorrega e senta. */
export const davi: Conto = {
  id: 'davi', nome: 'Davi e o gigante', ref: '1 Samuel 17', nivel: 3, bichos: ['coelho', 'jumento', 'ovelha', 'ovelha2'],
  licao: ['O homem vê o que está diante dos olhos, porém o Senhor olha para o coração.', '1 Samuel 16:7'],
  pergunta: { quem: 'coelho', fala: 'fe_daq', opcoes: [['./amigos/ovelha.webp', 'Ovelhinhas'], ['./bichos/patinho.webp', 'Patinhos'], ['./amigos/tartaruga.webp', 'Tartarugas']] },
  async conta(t) {
    const { p, som } = t;
    p.camera(0, 1.12, 0, 3.15, 4.3, 0, 0.28);
    const D = await p.entra('coelho', -0.55, -0.45, 0.3);
    await p.entra('ovelha', 0.95, -0.95, -0.4);
    await p.entra('ovelha2', -1.35, -1.35, 0.5);
    t.poe(faz(ribeiro), 0, 0, 0.98);
    const bolsa = t.poe(faz(alforje), 0.08, 0, -0.1, -0.2);
    const pedras = [-1.12, -0.58, 0.02, 0.6, 1.14].map((x, i) => t.poe(faz((o) => pedrinha(o, i)), x, 0.045, 0.94 + (i % 2) * 0.2, i));
    p.faz('danca', 'ovelha', 'ovelha2');
    await p.espera(0.8);
    await p.diz('coelho', 'fe_da1');

    /* cinco pedrinhas lisas do ribeiro */
    const pega = [...pedras];
    for (let n = 0; n < 5; n++) {
      const i = await t.toca(() => pega.map((o) => ({ p: o.position.clone().setY(0.1), r: 0.27 })), 0, 'Pegue 5 pedrinhas no riacho');
      const o = pega.splice(i, 1)[0];
      som.fx(`agua${1 + (n % 3)}`, 0.35, 1.3);
      som.sino([523, 587, 659, 698, 784][n]);
      p.etiqueta('n', String(n + 1), v3(0.08, 0.95, -0.1));
      void t.pula(o, v3(0.08, 0.3, -0.05), 0.7, 0.5, 0.4).then(() => { o.visible = false; som.fx('toc', 0.35, 1.4); }).catch(() => 0);
      await p.espera(0.35);
    }
    p.dica('');
    await p.espera(0.6);
    p.etiqueta('n', '');

    /* chega o gigante do teatrinho */
    bolsa.visible = false;
    for (const v of ['ovelha', 'ovelha2'] as Voz[]) p.a(v).c.careta = 'aflito';
    const G = await p.entra('jumento', 3.4, -1.25, -1.5, 1.12);
    const cap = faz(elmo);
    const chapeu = new THREE.Group();
    chapeu.add(cap);
    G.c.topo.add(chapeu);
    t.desfaz.push(() => chapeu.removeFromParent());
    t.cada(() => { if (chapeu.parent !== G.c.topo) return true; });
    const esc = t.poe(faz(escudo), 1.62, 0.55, -0.72, -0.35, 0.92);
    esc.visible = false;
    p.camera(0, 1.5, -0.4, 3.4, 5, 0.9, 0.14);
    void p.anda('coelho', -0.85, 0.35, 1.15, 1.4).catch(() => 0);
    void p.anda('ovelha', -1.25, -1.1, 0.7, 2.4).catch(() => 0);
    void p.anda('ovelha2', -0.62, -1.75, 0.6, 2.4).catch(() => 0);
    let passada = 0;
    const pisa = t.cada((dt) => { if (G.vai && (passada += dt) > 0.42) { passada = 0; som.fx('plof', 0.4, 0.6); p.poeira(G.c.raiz.position, 3); } });
    await p.anda('jumento', 0.62, -1.15, -0.32, 1.1);
    pisa();
    void t.brota(esc, 0.92).catch(() => 0); som.fx('toc', 0.5, 0.6);
    await p.diz('jumento', 'fe_da1');
    D.c.agir('forca');
    await p.diz('coelho', 'fe_da2');

    /* gira a funda */
    const giro = new THREE.Group();
    const corda = faz(funda);
    corda.rotation.z = Math.PI / 2 - 0.25;
    giro.add(corda);
    t.poe(giro);
    const mao = () => { const c = p.cabeca(D, 0.12); return v3(c.x + 0.12, c.y + 0.06, c.z + 0.1); };
    let [forca, roda, volta] = [0, 0, 0];
    const gira = t.cada((dt) => { giro.position.copy(mao()); const v = 2.5 + forca * 17; roda += v * dt; giro.rotation.y = roda; giro.rotation.x = Math.sin(roda) * 0.08; if (roda - volta > 6.283) { volta = roda; if (forca > 0.05) som.fx('swish', 0.14 + forca * 0.14, 0.8 + forca * 0.6); } });
    await t.esfrega({ tipo: 'gira', de: () => v3(-0.2, 0.5, 0.6) }, (k) => { forca = Math.min(1, forca + k * 0.27); return forca >= 1; }, 'Gire o dedo para rodar a funda!');
    p.dica('');
    gira();
    corda.visible = false;
    D.c.agir('gira');
    som.fx('vupt', 0.5);
    const pedra = t.poe(faz((o) => pedrinha(o)), mao().x, mao().y, mao().z, 0, 0.85);
    const testa = p.cabeca(G, 0.02).add(v3(0, -0.12, 0.52));
    await t.pula(pedra, testa, 0.75, 0.75);

    /* plim! o elmo desce no nariz, ele escorrega e senta */
    som.sino(1568); som.fx('toing', 0.3, 1.2);
    p.brilhos(testa, 6);
    void t.pula(pedra, v3(1.2, 0.03, 0.4), 0.7, 0.8).catch(() => 0);
    const r = G.c.raiz;
    G.livre = true;
    await t.leva(0.35, (k) => { cap.rotation.x = k * 0.42; cap.position.set(0, -0.1 * k, 0.1 * k); });
    await t.leva(1.0, (k) => { r.rotation.z = Math.sin(k * 9) * 0.09; cap.rotation.z = Math.sin(k * 9) * 0.1; });
    som.fx('vupt', 0.4, 0.7);
    const y0 = r.position.y;
    G.c.assento.set(0, 0.001, 0);
    await t.leva(0.42, (k) => { r.position.y = y0 + Math.sin(k * Math.PI) * 0.16 - k * 0.32; r.rotation.x = -0.1 * k; });
    som.fx('plof', 0.7, 0.7); som.toing();
    p.poeira(r.position, 9);
    p.folhas(r.position.clone().setY(0.3), 8, 1.4);
    r.rotation.z = 0;
    await p.espera(0.5);
    await t.leva(0.4, (k) => { cap.rotation.x = 0.42 - k * 0.6; cap.position.set(0, -0.1 + 0.16 * k, 0.1 - 0.12 * k); });
    G.c.humor = 'feliz'; G.c.rindo = 1.5;
    for (const v of ['ovelha', 'ovelha2'] as Voz[]) p.a(v).c.careta = '';
    await p.diz('jumento', 'fe_da2');
    p.camera(0, 1.35, -0.3, 3.4, 4.8, 0.9, 0.17);
    p.alegres('coelho', 'ovelha', 'ovelha2');
    void p.anda('coelho', -0.6, 0.45, 0.15, 1.2).catch(() => 0);
    await p.diz('coelho', 'fe_da3');
    p.faz('comemora', 'coelho', 'ovelha', 'ovelha2');
    p.confete(); som.festa();
    for (let i = 0; i < 3; i++) p.m.solta('coracao', v3(sorte(1), 1.4, 0.5), 0.07, v3(sorte(0.4), 0.8, 0), 1.3);
    await p.espera(2.3);
  },
};
/** Riachinho raso com pedras na beira. */
function ribeiro(o: Obra): void {
  o.cor(0x5da7c4, 0.16).bola(1, 0, 0.004, 0.02, 3.4, 0.03, 0.36, 0, 0, 0, 40).cor(0x86c6da, 0.14).bola(1, 0.1, 0.012, 0.02, 3.2, 0.03, 0.25, 0, 0, 0, 40);
  for (let i = 0; i < 34; i++) { const l = i % 2 ? 1 : -1, x = -2.3 + (i / 33) * 4.6; o.cor(o.um([0x9a958b, 0xada698, 0x8a867f]), 0.95, 'pedra').varia(0.08).bola(o.s(0.045, 0.085), x + o.s(-0.05, 0.05), 0.02, 0.02 + l * Math.sqrt(Math.max(0, 1 - (x / 3.4) ** 2)) * 0.37 + o.s(-0.02, 0.02), 1.25, 0.7, 1, 0, o.s(0, 3), 0, 12); }
  for (let i = 0; i < 9; i++) o.cor(0xffffff, 0.3, 'liso', 0.15).capsula(0.008, o.s(0.1, 0.24), o.s(-1.5, 1.5), 0.043, o.s(-0.12, 0.16), 0, 0, Math.PI / 2, 1, 1, 0.5);
}
