import * as THREE from 'three';
import { cesta, sorte, v3, type Voz } from '../palco';
import { cestoCheio, faz, pao, peixe } from './pecas';
import type { Conto } from './teatro';

/** O lanche do menino: a criança dá tudo, a turma agradece e, repartindo, a cesta nunca acaba. */
export const paes: Conto = {
  id: 'paes', nome: 'Cinco pães e dois peixes', ref: 'João 6:1-13', nivel: 2, bichos: ['leao', 'ovelha', 'coelho', 'jumento'],
  licao: ['E Jesus tomou os pães e, havendo dado graças, repartiu-os.', 'João 6:11'],
  pergunta: { quem: 'leao', fala: 'fe_paq', opcoes: [['./fe/lanche.webp', 'Pães e peixes'], ['picole', 'Picolé'], ['melancia', 'Melancia']] },
  async conta(t) {
    const { p, som } = t;
    p.camera(0, 1.08, 0.15, 3.3, 4.5, 0, 0.34);
    const turma: [Voz, number, number][] = [['leao', -1.12, -0.7], ['ovelha', -0.4, -1.2], ['jumento', 0.42, -1.25], ['coelho', 1.12, -0.7]];
    for (const [v, x, z] of turma) await p.entra(v, x, z, -x * 0.3);
    const cc = v3(0, 0, -0.05);
    const c = t.poe(cesta(0.4, 0xe0a24a), cc.x, 0, cc.z);
    const comida = [0, 1, 2, 3, 4, 5, 6].map((i) => t.poe(faz(i < 5 ? pao : peixe), -1.17 + i * 0.39, 0.02, 1.02 + (i % 2) * 0.24, i < 5 ? i : 0.4, 0.92));
    await p.espera(0.4);
    await p.diz('leao', 'fe_pa1');

    /* dá tudo o que tem */
    const falta = [...comida];
    const pilha: THREE.Object3D[] = [];
    const vaga = (i: number) => { const a = i * 2.4, r = i ? 0.09 + (i % 3) * 0.05 : 0; return v3(cc.x + Math.cos(a) * r, 0.17 + Math.floor(i / 3) * 0.075, cc.z + Math.sin(a) * r); };
    const guarda = async (o: THREE.Object3D) => { const v = vaga(pilha.length); pilha.push(o); await t.pula(o, v, 0.4, 0.35, 0.72); som.fx('pano1', 0.3, 1.2); };
    for (let n = 0; n < 7; n++) {
      const i = await t.arrasta(() => falta, () => v3(cc.x, 0.42, cc.z + 0.25), 0.42, 0.75, n < 5 ? 'Ponha o lanche na cesta' : 'Os peixinhos também!', 0.3);
      const o = falta.splice(i, 1)[0];
      som.sino([523, 587, 659, 698, 784, 880, 988][n]);
      void guarda(o).catch(() => 0);
      await p.espera(0.2);
    }
    p.dica('');
    await p.espera(0.5);

    /* agradece: uma luz quentinha na cesta */
    void t.ceu(0xffdfa8, 1.6, 2.2, 0xffe2b0, 0.8);
    for (const [v] of turma) p.a(v).c.orar(4.2);
    const brilho = t.cada((dt) => { if (Math.random() < dt * 5) p.m.solta('brilho', cc.clone().add(v3(sorte(0.6), 0.45, sorte(0.4))), 0.05, v3(sorte(0.2), 0.45, 0), 1.3); });
    som.brilho();
    await p.diz('leao', 'fe_pa2');
    await p.espera(0.8);
    brilho();
    void t.ceu(0x9fd9f2, 1.6);

    /* reparte: quanto mais dá, mais tem */
    void p.diz('leao', 'fe_pa3', false).catch(() => 0);
    const sem = turma.map(([v]) => v);
    const come = async (v: Voz, f: (o: never) => void) => {
      const a = p.a(v), o = t.poe(faz(f as never), cc.x, 0.5, cc.z, 0, 0.72);
      const boca = a.c.pontoBoca(v3()).add(v3(0, -0.05, 0.12));
      a.c.abrirBoca(1);
      await t.pula(o, boca, 0.5, 0.5, 0.6);
      a.c.abrirBoca(0); a.c.comer(); som.mastiga('pao' as never, 0.5);
      void t.leva(0.8, (k) => o.scale.setScalar(Math.max(0.001, 0.6 * (1 - k)))).then(() => o.removeFromParent()).catch(() => 0);
      a.c.humor = 'feliz';
      p.coracoes(a, 3);
    };
    const nasce = () => { for (let i = 0; i < 2; i++) { const o = t.poe(faz(pilha.length % 3 ? pao : peixe), cc.x, 0.2, cc.z, sorte(6), 0.001); const v = vaga(pilha.length); o.position.copy(v); pilha.push(o); void t.brota(o, 0.72, 0.4).catch(() => 0); } };
    for (let n = 0; n < 4; n++) {
      const i = await t.toca(() => sem.map((v) => { const a = p.a(v), s = a.c.raiz.scale.y * a.c.tamanho; return { p: a.c.raiz.position.clone().add(v3(0, 1.1 * s, 0.2)), r: 0.95 * s }; }), 0, 'Toque num amigo para repartir');
      const v = sem.splice(i, 1)[0];
      som.sino([659, 784, 880, 1047][n]);
      void come(v, pao as never).catch(() => 0);
      nasce();
      await p.espera(0.7);
    }
    p.dica('');
    for (const [v] of turma) { void come(v, peixe as never).catch(() => 0); nasce(); await p.espera(0.25); }
    await p.espera(1.2);

    /* doze cestos cheios */
    for (const o of pilha) o.visible = false;
    c.visible = false;
    p.camera(0, 1.0, 0.25, 3.4, 4.6, 0.8, 0.4);
    void p.diz('leao', 'fe_pa4', false).catch(() => 0);
    for (let i = 0; i < 12; i++) {
      const o = t.poe(faz(cestoCheio), -1.3 + (i % 6) * 0.52, 0, 0.35 + Math.floor(i / 6) * 0.62, i, 0.001);
      void t.brota(o, 0.78, 0.35).catch(() => 0);
      som.sino([523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568][i]);
      p.etiqueta('n', String(i + 1), o.position.clone().add(v3(0, 0.62, 0)));
      await p.espera(0.33);
    }
    await p.espera(0.6);
    p.etiqueta('n', '');
    p.faz('comemora', 'leao', 'ovelha', 'coelho', 'jumento');
    p.confete(); som.festa();
    await p.espera(2.5);
  },
};
