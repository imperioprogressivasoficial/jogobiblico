/** Os doze jeitos de resolver uma briga. Cada um põe as suas coisas no palco e devolve o joguinho. */
import * as THREE from 'three';
import { cesta, coisa, sorte, v3, type Ator } from '../palco';
import type { Peca } from './cena';
import { Cena } from './cena';
import { COR, PINTA, QUEBRA, balde, faz, metades, monta } from './coisas';
import type { Jeito } from './lista';
import { usa, type Uso } from './usos';

/** Arruma a cena da briga e devolve como se joga. */
export type Jogo = (c: Cena) => () => Promise<void>;
const mistura = <T>(l: T[]): T[] => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Monte no meio, enquanto brigam. */
const monte = (i: number, z = 0.6) => v3(Math.sin(i * 2.4) * (0.08 + i * 0.018), 0, z + Math.cos(i * 2.4) * (0.06 + i * 0.014));
const linhas = (i: number, n: number, z = 1.12) => { const c = n > 8 ? 5 : n > 6 ? 4 : 3; return v3(((i % c) - (c - 1) / 2) * 0.36, 0, z + Math.floor(i / c) * 0.4); };

export const JEITOS: Record<Jeito, Jogo> = {
  /* ---------- igual para os dois ---------- */
  dividir(c) {
    const n = Number(c.b.com[1]), meta = n / 2, { p } = c;
    const pecas: Peca[] = Array.from({ length: n }, (_, i) => { const m = monte(i); return { o: c.poe(faz(c.b.com[0], i), m.x, 0, m.z), casa: m, em: -1, giro: 0 }; });
    return async () => {
      const cestas = [-1.0, 1.0].map((x, i) => { const o = c.poe(cesta(0.4, i ? 0xffc14d : 0x8fc7ff), x, 0, 0.55); c.brota(o); return o; });
      c.mesa(0.9, 1.05, -0.3);
      const chao = pecas.map((_, i) => linhas(i, n));
      const conta = (k: number) => pecas.filter((q) => q.em === k).length;
      const arruma = () => { const m = [0, 0]; pecas.forEach((q, i) => { if (q.em < 0) q.casa = chao[i].clone(); else { const j = m[q.em]++, r = j * 2.4, l = j ? 0.17 : 0; q.casa = v3(cestas[q.em].position.x + Math.cos(r) * l, 0.14 + (j > 3 ? 0.1 : 0), cestas[q.em].position.z + Math.sin(r) * l); } }); };
      arruma();
      c.quadro = () => cestas.forEach((o, k) => p.etiqueta(`c${k}`, String(conta(k)), o.position.clone().add(v3(0, 0.02, 0.5))));
      void p.diz('capi', 'bg_dividir', false);
      p.dica('Arraste: igual para os dois');
      const boca = (k: number) => cestas[k].position.clone().add(v3(0, 0.2, 0));
      c.arrasta(pecas, (q, _, onde) => {
        q.em = c.perto(onde, [boca(0), boca(1)]);
        if (q.em >= 0) {
          const k = conta(q.em); c.nota(k - 1); c.dois[q.em].c.pular();
          if (k > meta) { c.dois[1 - q.em].c.careta = 'aflito'; c.quase(); } else for (const a of c.dois) a.c.careta = '';
        }
        arruma();
      }, () => {
        const cheia = [0, 1].find((k) => conta(k) > meta), k = cheia === undefined ? (conta(0) <= conta(1) ? 0 : 1) : 1 - cheia;
        const q = pecas.find((x) => x.em === (cheia ?? -1));
        return q ? [q, boca(k)] : null;
      });
      await p.ate(() => c.pega < 0 && conta(0) === meta && conta(1) === meta);
      cestas.forEach((o) => p.brilhos(o.position.clone().setY(0.6), 7));
      await p.espera(0.8);
      p.etiqueta('c0', ''); p.etiqueta('c1', '');
    };
  },

  /* ---------- cortar no meio e entregar ---------- */
  partir(c) {
    const { p } = c, m = metades(c.b.com[0]), tudo = c.poe(new THREE.Group(), 0, 0, 0.62, 1.15);
    tudo.add(...m);
    return async () => {
      c.mesa(0.9, 1.08, -0.25);
      await c.leva(tudo, v3(0, 0, 0.95), 0.6, 0.3, 1.35);
      const cx = new THREE.Box3().setFromObject(tudo), alto = cx.max.y;
      // o risco de onde cortar
      const risco = c.poe(monta((o) => { for (let i = 0; i < 9; i++) o.cor(0xffffff, 0.4, 'liso', 0.5).capsula(0.014, 0.035, 0, 0.03 + (i / 8) * alto, 0); }), 0, 0, cx.max.z + 0.05);
      void p.diz('capi', 'bg_partir', false);
      p.dica('Passe o dedo bem no meio, de cima para baixo');
      let cortou = false, pontos: THREE.Vector3[] = [];
      c.quadro = () => { risco.scale.x = 1 + Math.sin(p.t * 5) * 0.4; };
      p.aoPegar = () => { pontos = [p.naFrente(0.95)]; };
      p.aoMover = (d) => { if (d.baixo) { pontos.push(p.naFrente(0.95)); if (pontos.length % 3 === 0) p.m.solta('brilho', pontos.at(-1)!.clone().setZ(1.3), 0.05, v3(0, 0, 0), 0.5); } };
      p.aoSoltar = () => {
        const l = pontos.filter((q) => q.y > -0.1 && q.y < alto + 0.15); pontos = [];
        if (l.length < 2 || Math.max(...l.map((q) => q.y)) - Math.min(...l.map((q) => q.y)) < alto * 0.42) return;
        if (Math.abs(l.reduce((s, q) => s + q.x, 0) / l.length) < 0.17) cortou = true; else c.quase();
      };
      p.certo = () => ({ de: v3(0, alto + 0.05, 0.95), para: v3(0, 0.02, 0.95) });
      p.parado = 2.6;
      await p.ate(() => cortou);
      c.largou(); c.tira(risco);
      c.som.fx('tesoura2', 0.6); c.som.fx('croc1', 0.7, 1, 0.08); p.brilhos(v3(0, alto, 1.2), 8);
      // cada metade vira uma peça de verdade no chão
      const metade: Peca[] = m.map((o, i) => { tudo.remove(o); const x = (i ? 1 : -1) * 0.12; return { o: c.poe(o, i ? 0.02 : -0.02, 0, 0.95, 1.35), casa: v3(x, 0, 0.95), em: -1 }; });
      c.tira(tudo);
      const tem = [false, false]; let comeu = 0;
      await p.espera(0.35);
      p.dica('Agora, uma metade para cada um');
      c.arrasta(metade, (q) => {
        const l = c.lado(); if (tem[l] || Math.abs(q.o.position.x) < 0.5) return;
        tem[l] = q.presa = true; c.nota(tem[1 - l] ? 4 : 2);
        const a = c.dois[l], s = a.c.raiz.scale.y; a.c.careta = '';
        void (async () => {
          await c.leva(q.o, a.c.raiz.position.clone().add(v3(0, 0.62 * s, 0.75 * s)), 0.4, 0.3, 0.72);
          for (let i = 0; i < 3; i++) { c.som.fx('croc2', 0.5, 1 + i * 0.06); a.c.falar(0.3); await c.anima(0.34, (k) => { q.o.scale.setScalar(0.72 - (i + k) * 0.2); }); }
          c.tira(q.o); a.c.humor = 'feliz'; p.coracoes(a, 3); comeu++;
        })().catch(() => 0);
      }, () => { const q = metade.find((x) => !x.presa); return q ? [q, c.meio(c.dois[tem[0] ? 1 : tem[1] ? 0 : metade.indexOf(q)])] : null; });
      await p.ate(() => comeu >= 2);
      await p.espera(0.4);
    };
  },

  /* ---------- um de cada vez ---------- */
  vez(c) {
    const { p } = c, nome = c.b.com[0], o = c.poe(faz(nome), 0, 0, 0.62);
    return async () => {
      c.mesa(0.9, 0.95, 0.05);
      void p.diz('capi', 'bg_vez', false);
      let vez = 0, falta = 0, pronto = false, tocou = false, uso: Uso | null = null;
      c.quadro = (dt) => {
        uso?.quadro(dt);
        if (falta > 0) { falta -= dt; const s = Math.ceil(falta / 0.95); p.etiqueta('vez', falta > 0 && !pronto ? String(s) : '', p.cabeca(c.dois[vez % 2], 0.55)); if (falta <= 0) { pronto = true; c.som.fx('gloc', 0.4, 1.2); p.dica('Brilhou! Toque para passar a vez'); } }
        if (pronto && Math.random() < dt * 9) p.m.solta('brilho', o.getWorldPosition(v3()).add(v3(sorte(0.6), 0.3 + sorte(0.5), 0.3)), 0.05, v3(sorte(0.4), 0.5, 0), 0.8);
      };
      p.aoPegar = (d) => {
        const q = p.naTela(uso?.meio() ?? o.position.clone().add(v3(0, 0.3, 0)));
        if (Math.hypot(q.x - d.x, q.y - d.y) > c.px() * 0.55 && p.quem(c.dois[vez % 2].voz) === null) return;
        if (pronto) tocou = true; else if (falta > 0) c.quase('bg_cedo');
      };
      p.certo = () => ({ de: uso?.meio() ?? o.position.clone().add(v3(0, 0.3, 0)), ja: pronto });
      for (vez = 0; vez < 4; vez++) {
        const a = c.dois[vez % 2], b = c.dois[1 - (vez % 2)], l = vez % 2 ? 1 : -1;
        p.dica('Espere a contagem...');
        await c.leva(o, v3(0.62 * l, 0, 0.72), 0.55, 0.5);
        c.nota(vez * 2);
        a.c.careta = ''; a.c.humor = 'feliz'; b.c.humor = 'normal'; b.c.careta = '';
        uso = usa(c, nome, o, a, l);
        falta = 2.85; pronto = tocou = false;
        await p.ate(() => tocou);
        pronto = false; p.parado = 0; p.mao(null); p.etiqueta('vez', '');
        uso.fim(); uso = null; a.c.acenar(); c.som.cuic(); p.coracoes(b, 2);
      }
      c.dois.forEach((a) => { a.c.humor = 'feliz'; });
      await c.leva(o, v3(0, 0, 0.72), 0.5, 0.5);
    };
  },

  /* ---------- achar o que sumiu ---------- */
  achar(c) {
    const { p } = c, nome = c.b.com[0], quantos = nome === 'apito' ? 2 : 1;
    return async () => {
      c.mesa(0.9, 0.95, -0.55);
      const onde = [[-1.12, 1.0], [-0.55, 1.5], [0.02, 0.85], [0.6, 1.5], [1.14, 1.0]];
      const tipos = mistura(['n_bush_a', 'n_bush_b', 'n_rock_a', 'n_fern', 'n_bush_b']);
      const moitas = onde.map(([x, z], i) => { const o = c.poe(coisa(tipos[i], tipos[i] === 'n_rock_a' ? 0.5 : 0.62, i * 1.3), x, 0, z); c.brota(o); return { o, viu: false, tem: false }; });
      mistura([...moitas]).slice(0, quantos).forEach((x) => { x.tem = true; });
      void p.diz('capi', 'bg_achar', false);
      p.dica('Onde está? Procure onde brilha!');
      let achou = 0, brilho = 1.2, indo = false;
      c.quadro = (dt) => { if ((brilho -= dt) < 0) { brilho = 1.5; const m = moitas.find((x) => x.tem && !x.viu); if (m) { p.m.solta('brilho', m.o.position.clone().add(v3(sorte(0.3), 0.45, 0.2)), 0.07, v3(0, 0.45, 0), 1.1); void c.anima(0.5, (k) => { m.o.rotation.z = Math.sin(k * 12) * 0.06 * (1 - k); }).catch(() => 0); } } };
      p.aoPegar = (d) => {
        if (indo) return;
        const i = c.perto(d, moitas.map((m) => (m.viu ? v3(0, 99, 0) : m.o.position.clone().add(v3(0, 0.25, 0)))), 0.36);
        if (i < 0) return;
        const m = moitas[i]; m.viu = true;
        c.som.fx('mato2', 0.6); p.folhas(m.o.position.clone().setY(0.35), 6, 1.4);
        void c.anima(0.45, (k) => { m.o.rotation.z = Math.sin(k * 16) * 0.22 * (1 - k); m.o.scale.setScalar(1 - 0.3 * k); }).catch(() => 0);
        if (!m.tem) { c.quase('bg_frio'); return; }
        indo = true;
        void (async () => {
          const o = c.poe(faz(nome, achou), m.o.position.x, 0.1, m.o.position.z, 0.3), a = quantos > 1 ? c.dois[achou] : c.A;
          c.som.festa(); p.brilhos(m.o.position.clone().setY(0.6), 10);
          await c.leva(o, v3(m.o.position.x * 0.6, 0.75, 1.35), 0.5, 0.35, 1.7);
          await c.anima(0.8, (k) => { o.rotation.y = k * 6.283; });
          await c.leva(o, a.c.raiz.position.clone().add(v3(a === c.A ? 0.34 : -0.34, 0, 0.5)), 0.55, 0.5, 1.1);
          a.c.careta = ''; a.c.humor = 'feliz'; a.c.agir('comemora'); p.coracoes(a, 4);
          achou++; indo = false; if (achou < quantos) p.dica('Falta um! Procure o brilho');
        })().catch(() => 0);
      };
      p.certo = () => { const m = moitas.find((x) => x.tem && !x.viu); return m && !indo ? { de: m.o.position.clone().add(v3(0, 0.25, 0)) } : null; };
      p.parado = -3;
      await p.ate(() => achou >= quantos);
      p.dica('');
      moitas.forEach((m) => { void c.some(m.o, 0.3).catch(() => 0); });
      await p.espera(0.7);
    };
  },

  /* ---------- consertar, peça por peça ---------- */
  montar(c) {
    const { p } = c, partes = QUEBRA[c.b.com[0]], z = 0.42;
    const pecas: Peca[] = partes.map((q, i) => { const m = v3(Math.sin(i * 2.6) * 0.42, 0, 0.75 + Math.cos(i * 2.6) * 0.3), o = c.poe(monta(q.faz), m.x, 0, m.z); o.rotation.y = i * 0.8; return { o, casa: m, em: -1, giro: Math.sin(i * 2) * 0.25 }; });
    return async () => {
      c.p.camera(0, 0.82, 0.35, 3.75, 4.2, 0.9, 0.24);
      void Promise.all([p.anda(c.b.a, -1.12, -0.2, 0.4), p.anda(c.b.b, 1.12, -0.2, -0.4)]).catch(() => 0);
      const n = partes.length, vaga: number[] = mistura([...partes.keys()]);
      pecas.forEach((q, i) => { const k = vaga[i], fila = n > 4 ? 3 : 2; q.casa = v3(((k % fila) - (Math.min(fila, n) - 1) / 2) * (n > 4 ? 0.82 : 1.0), 0, 1.35 + Math.floor(k / fila) * 0.62); q.giro = 0; void c.anima(0.5, () => { q.o.rotation.y *= 0.9; }).then(() => { q.o.rotation.y = 0; }, () => 0); });
      // sombra clara de como era
      const sombra = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.34, roughness: 1, depthWrite: false });
      const fantasmas = partes.map((q) => { const o = c.poe(monta(q.faz), q.x, q.y, z + (q.z ?? 0), 0.99); o.traverse((x) => { if (x instanceof THREE.Mesh) { x.material = sombra; x.castShadow = x.receiveShadow = false; } }); return o; });
      const cheio = partes.map(() => false);
      const base = (i: number) => partes.every((q, k) => cheio[k] || q.y >= partes[i].y - 0.001 || q === partes[i]);
      const livres = (tipo: string) => partes.flatMap((q, i) => (q.tipo === tipo && !cheio[i] && base(i) ? [i] : []));
      const alvo = (i: number) => fantasmas[i].position.clone().add(v3(0, 0.12, 0.05));
      void p.diz('capi', 'bg_montar', false);
      p.dica('Arraste cada peça para o seu lugar');
      c.quadro = () => { sombra.opacity = 0.3 + Math.sin(p.t * 3) * 0.1; };
      c.arrasta(pecas, (q, i, onde) => {
        const todas = livres(partes[i].tipo), k = c.perto(onde, todas.map(alvo), 0.5);
        if (k < 0) { if (c.perto(onde, fantasmas.map((_, j) => alvo(j)), 0.42) >= 0) c.quase(); return; }
        const j = todas[k]; cheio[j] = q.presa = true; q.em = j;
        fantasmas[j].visible = false;
        c.nota(cheio.filter(Boolean).length - 1); c.som.fx('toc', 0.6);
        void c.leva(q.o, fantasmas[j].position.clone(), 0.22, 0.05, 1).then(() => { q.o.rotation.set(0, 0, 0); p.brilhos(alvo(j), 5); c.dois[j % 2].c.pular(); }, () => 0);
      }, () => { for (const [i, q] of pecas.entries()) { if (q.presa) continue; const l = livres(partes[i].tipo); if (l.length) return [q, alvo(l[0])]; } return null; });
      await p.ate(() => c.pega < 0 && cheio.every(Boolean));
      c.largou();
      await p.espera(0.4);
      const tudo = c.poe(new THREE.Group(), 0, 0, z); pecas.forEach((q) => { q.o.position.z -= z; tudo.add(q.o); });
      c.som.festa();
      await c.anima(0.6, (k) => { tudo.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.12); });
      await p.espera(0.3);
    };
  },

  /* ---------- sorteio: a seta escolhe quem começa ---------- */
  sorteio(c) {
    const { p } = c, nome = c.b.com[0], grande = nome === 'escorrega' || nome === 'janela', o = c.poe(faz(nome), 0, 0, 0.2, grande ? 1.1 : 1.15);
    return async () => {
      c.mesa(0.9, 1.05, -0.2);
      const disco = c.poe(monta((q) => { q.cor(0x7cc0ee, 0.6).geo(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 40, 1, false, Math.PI, Math.PI), new THREE.Matrix4().makeTranslation(0, 0.03, 0)).cor(0xffc14d, 0.6).geo(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 40, 1, false, 0, Math.PI), new THREE.Matrix4().makeTranslation(0, 0.03, 0)).cor(0xfff4e2, 0.5).aro(0.52, 0.035, 0, 0.05, 0, Math.PI / 2, 0, 0, 6.283, 40); }), 0, 0, 1.35);
      const seta = c.poe(monta((q) => { const f = new THREE.Shape(); f.moveTo(-0.3, -0.05); f.lineTo(0.12, -0.05); f.lineTo(0.12, -0.14); f.lineTo(0.42, 0); f.lineTo(0.12, 0.14); f.lineTo(0.12, 0.05); f.lineTo(-0.3, 0.05); f.closePath(); q.cor(0xe2574c, 0.4).forma(f, 0.04, 0, 0.1, 0, -Math.PI / 2, 0, 0, 1, 0.012).cor(0xfff4e2, 0.4).bola(0.07, 0, 0.13, 0, 1, 0.6, 1, 0, 0, 0, 16); }), 0, 0, 1.35);
      c.brota(disco); c.brota(seta);
      // na mesa inclinada, os lados da seta apontam para cada um
      const mira = (a: Ator) => { const r = a.c.raiz.position; return Math.atan2(-(r.z - 1.35), r.x); };
      const quem = Math.random() < 0.5 ? 0 : 1;
      let girou = false, parou = false, volta = 0;
      void p.diz('capi', 'bg_sorteio', false);
      p.dica('Toque para girar a seta');
      const gira = () => { girou = true; p.dica(''); const de = seta.rotation.y, para = mira(c.dois[quem]) - Math.PI * 2 * 5; c.som.fx('vupt', 0.5); void c.anima(2.6, (k) => { const q = 1 - (1 - k) ** 3; seta.rotation.y = de + (para - de) * q; const s = Math.floor(seta.rotation.y / 0.9); if (s !== volta) { volta = s; c.som.fx('tique', 0.35, 1.2); } }).then(() => { parou = true; }, () => 0); };
      p.aoPegar = (d) => { if (!girou && c.perto(d, [disco.position], 0.75) === 0) gira(); };
      p.certo = () => (girou ? null : { de: disco.position.clone().add(v3(0, 0.08, 0)) });
      p.parado = 2.6;
      await p.ate(() => parou);
      p.certo = p.aoPegar = null;
      c.dois[quem].c.agir('comemora'); c.som.festa(); p.brilhos(p.cabeca(c.dois[quem]), 9);
      await p.espera(0.7);
      void c.some(disco).catch(() => 0); void c.some(seta).catch(() => 0);
      for (const vez of [0, 1]) {
        const i = vez ? 1 - quem : quem, a = c.dois[i], l = i ? 1 : -1;
        a.c.humor = 'feliz'; a.c.careta = '';
        if (!grande) await c.leva(o, v3(0.62 * l, 0, 0.6), 0.5, 0.4);
        const uso = usa(c, nome, o, a, l);
        c.quadro = (dt) => uso.quadro(dt);
        await p.espera(2.5);
        if (!vez) {
          let foi = false;
          p.dica('Toque em quem vai agora');
          const b = c.dois[1 - i]; b.c.acenar();
          p.aoPegar = () => { if (p.quem(b.voz)) foi = true; };
          p.certo = () => ({ de: c.meio(b) }); p.parado = 3;
          await p.ate(() => foi);
          c.som.cuic(); p.coracoes(b, 3); p.aoPegar = p.certo = null; p.mao(null); p.dica('');
        }
        c.quadro = null; uso.fim();
      }
    };
  },

  /* ---------- cada coisa na sua caixa ---------- */
  arrumar(c) {
    const { p } = c, com = c.b.com, n = 8;
    const tipo = mistura(Array.from({ length: n }, (_, i) => i % 2));
    const pecas: Peca[] = tipo.map((t, i) => { const m = v3(((i % 4) - 1.5) * 0.36 + sorte(0.12), 0, 0.62 + Math.floor(i / 4) * 0.42 + sorte(0.1)); return { o: c.poe(faz(com[t], i), m.x, 0, m.z, 1, sorte(1.5)), casa: m, em: -1, giro: sorte(0.3) }; });
    return async () => {
      // na praia, as cores de verdade da reciclagem: vermelho é plástico, azul é papel
      const cores = com[0] === 'garrafa' ? [0xe2574c, 0x4f9fdc] : [0x6cc07a, 0xffb347];
      const caixas = [-1.0, 1.0].map((x, k) => {
        const o = c.poe(monta((q) => { q.cor(cores[k], 0.75, 'madeira'); for (const s of [1, -1]) for (const y of [0.02, 0.18]) q.cubo(0.72, 0.13, 0.05, 0, y, 0.27 * s, 0, 0, 0, 0.02).cubo(0.05, 0.13, 0.52, 0.335 * s, y, 0, 0, 0, 0, 0.02); q.cubo(0.7, 0.03, 0.54, 0, 0, 0).cor(0xfff6e6, 0.7).cubo(0.4, 0.4, 0.03, 0, 0.36, -0.3, 0, 0, 0, 0.03).cor(cores[k], 0.75, 'madeira').barra([0, 0, -0.32], [0, 0.4, -0.32], 0.025); }), x, 0, 0.5);
        const placa = faz(com[k], k); placa.position.set(0, 0.42, -0.24); placa.scale.setScalar(0.85); o.add(placa);
        c.brota(o); return o;
      });
      c.mesa(0.9, 1.1, -0.42);
      pecas.forEach((q, i) => { q.casa = linhas(i, 8, 1.2); q.giro = 0; });
      const boca = (k: number) => caixas[k].position.clone().add(v3(0, 0.25, 0));
      let certas = 0; const dentro = [0, 0];
      void p.diz('capi', 'bg_arrumar', false);
      p.dica('Cada coisa na sua caixa');
      c.arrasta(pecas, (q, i, onde) => {
        const k = c.perto(onde, [boca(0), boca(1)], 0.66);
        if (k < 0) return;
        if (k !== tipo[i]) { c.quase(); void c.anima(0.4, (x) => { caixas[k].rotation.z = Math.sin(x * 14) * 0.05 * (1 - x); }).catch(() => 0); return; }
        q.presa = true; q.em = k; const j = dentro[k]++;
        c.nota(certas++); c.dois[k].c.pular(); c.som.fx('plof', 0.3, 1.2);
        void c.leva(q.o, caixas[k].position.clone().add(v3(((j % 2) - 0.5) * 0.3, 0.05 + Math.floor(j / 2) * 0.09, (Math.floor(j / 2) - 0.5) * 0.18)), 0.3, 0.3, 0.92).then(() => { if (certas === 4) c.dois.forEach((a) => { a.c.careta = ''; }); }, () => 0);
      }, () => { const i = pecas.findIndex((q) => !q.presa); return i < 0 ? null : [pecas[i], boca(tipo[i])]; });
      await p.ate(() => certas >= n);
      await p.espera(0.5);
      caixas.forEach((o) => p.brilhos(o.position.clone().setY(0.6), 7));
      await p.espera(0.5);
    };
  },

  /* ---------- o que o amigo está sentindo? ---------- */
  sentir(c) {
    const { p, b } = c, quem = b.com[1] === 'a' ? c.A : c.B, l = quem === c.A ? -1 : 1, emo = b.com[0];
    return async () => {
      quem.c.careta = emo === 'raiva' ? 'bravo' : 'aflito'; if (emo !== 'raiva') quem.c.humor = 'triste';
      p.camera(quem.c.raiz.position.x * 0.8, 0.62, 0.35, 1.7, 3.0, 0.9, 0.1);
      void p.diz('capi', 'bg_sentir', false);
      p.dica('Como está o coração do amigo?');
      const ROSTO: [string, string][] = [['triste', 'Triste'], ['raiva', 'Com raiva'], ['medo', 'Com medo'], ['alegre', 'Alegre']];
      const outras = mistura(ROSTO.filter((r) => r[0] !== emo && !(emo !== 'alegre' && r[0] === (emo === 'raiva' ? 'medo' : 'raiva')))).slice(0, 2);
      await pergunta(c, mistura([...outras, ROSTO.find((r) => r[0] === emo)!]).map(([id, texto]) => ({ foto: `./rostos/${id}.webp`, texto, bom: id === emo })), 'bg_quase');
      c.nota(4); p.coracoes(quem, 4);
      await p.diz('capi', 'bg_faz');
      p.dica('O que ajuda de verdade?');
      const [boa, foto, ruim, foto2] = AJUDA[b.id];
      await pergunta(c, mistura([{ foto: p.m.arte(foto), texto: boa, bom: true }, { foto: `./rostos/${foto2}.webp`, texto: ruim, bom: false }]), 'bg_naoajuda');
      p.dica(''); c.som.festa();
      quem.c.humor = 'feliz'; quem.c.careta = '';
      c.longe();
      const outro = quem === c.A ? c.B : c.A;
      await p.anda(outro.voz, 0.36 * l, 0.36, 1.2 * l, 1.4);
      p.coracoes(quem, 5);
    };
  },

  /* ---------- misturar as cores e pintar ---------- */
  tinta(c) {
    const { p } = c, [um, dois, res, nome] = c.b.com, [branca, resto] = PINTA[nome], pinta = pintura(monta(branca)), obj = c.poe(new THREE.Group(), 0, 0, -0.35, 1.05);
    obj.add(pinta.o); if (resto) obj.add(monta(resto));
    c.capi.c.raiz.position.z = -1.3;
    const baldes: Peca[] = [um, dois].map((q, i) => { const x = i ? 1.02 : -1.02; return { o: c.poe(balde(COR[q], 0.2), x, 0, 0.95), casa: v3(x, 0, 0.95), em: -1 }; });
    return async () => {
      c.mesa(0.9, 1.15, -0.2);
      const tacho = c.poe(balde(0xf4efe6, 0.36), 0, 0, 1.15), tinta = tacho.userData.tinta as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[];
      c.brota(tacho);
      const cor = (h: THREE.Color) => tinta.forEach((t) => t.material.color.copy(h));
      void p.diz('capi', 'bg_tinta', false);
      p.dica('Leve as duas tintas para o balde do meio');
      let caiu = 0; const alvo = tacho.position.clone().add(v3(0, 0.45, 0));
      c.arrasta(baldes, (q, i, onde) => {
        if (c.perto(onde, [alvo], 0.75) < 0) return;
        q.presa = true; const l = i ? 1 : -1;
        void (async () => {
          await c.leva(q.o, v3(0.42 * l, 0.62, 1.15), 0.3, 0.1);
          c.som.fx('agua3', 0.5, 0.8);
          await c.anima(0.8, (k) => { q.o.rotation.z = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * 1.5 * l; if (Math.random() < 0.5) p.m.solta('agua', q.o.position.clone().add(v3(-0.2 * l, 0.05, 0)), 0.05, v3(-0.4 * l, -0.6, 0), 0.4, 3); });
          cor(new THREE.Color(COR[caiu ? um : i ? dois : um]).lerp(new THREE.Color(COR[dois]), caiu ? 0.5 : i ? 1 : 0));
          caiu++; c.nota(caiu * 2); await c.some(q.o, 0.25);
        })().catch(() => 0);
      }, () => { const q = baldes.find((x) => !x.presa); return q ? [q, alvo] : null; });
      await p.ate(() => caiu >= 2);
      c.largou();
      /* mexer até virar a cor nova */
      const de = tinta[0].material.color.clone(), para = new THREE.Color(COR[res]);
      const colher = c.poe(monta((o) => o.cor(0xb98450, 0.8, 'madeira').barra([0, 0, 0], [0, 0.85, 0], 0.03).bola(0.07, 0, 0, 0, 1, 1, 0.5)), 0.1, 0.3, 1.15);
      let mexeu = 0;
      p.dica('Mexa a tinta em volta');
      p.aoMover = (d) => { if (!d.baixo || mexeu >= 1) return; const a = mexeu; mexeu = Math.min(1, mexeu + Math.hypot(d.dx, d.dy) / 950); if (Math.floor(a * 6) !== Math.floor(mexeu * 6)) { c.som.fx('mole1', 0.35, 0.8 + mexeu * 0.4); p.m.solta('brilho', tacho.position.clone().add(v3(sorte(0.4), 0.6, 0.1)), 0.05, v3(0, 0.5, 0), 0.8); } };
      c.quadro = () => { cor(de.clone().lerp(para, mexeu)); const g = mexeu * 14; colher.position.set(Math.cos(g) * 0.16, 0.3, 1.15 + Math.sin(g) * 0.16); colher.rotation.z = -Math.cos(g) * 0.25; };
      p.certo = () => ({ de: tacho.position.clone().add(v3(-0.25, 0.5, 0)), para: tacho.position.clone().add(v3(0.3, 0.5, 0)) }); p.parado = 3;
      await p.ate(() => mexeu >= 1);
      c.largou(); c.som.festa(); p.brilhos(tacho.position.clone().setY(0.7), 12);
      await p.diz('capi', 'bg_pinta', false);
      /* pintar com o dedo */
      c.tira(colher); void c.leva(tacho, v3(0, 0, 1.75), 0.6, 0.2, 0.8).catch(() => 0);
      p.camera(0, 0.72, -0.2, 2.7, 3.7, 0.9, 0.16);
      pinta.cor(para);
      p.dica('Pinte tudo com o dedo');
      let som = 0;
      p.aoMover = p.aoPegar = (d) => { if (!d.baixo) return; if (pinta.passa(d.raio) && p.t - som > 0.28) { som = p.t; c.som.fx('pincel', 0.4, 0.9 + Math.random() * 0.2); } };
      p.certo = () => { const q = pinta.falta(); return q && { de: q[0], para: q[1] }; }; p.parado = 2.5;
      await p.ate(() => pinta.quanto() > 0.8);
      pinta.enche(); c.som.festa(); p.brilhos(obj.position.clone().add(v3(0, 0.6, 0.3)), 14);
      c.dois.forEach((a) => { a.c.careta = ''; a.c.agir('palmas'); });
      await p.espera(1.2);
    };
  },

  /* ---------- os dois juntos ---------- */
  juntos(c) {
    const { p } = c, nome = c.b.com[0], o = c.poe(faz(nome), 0, 0, 0.1);
    return async () => {
      p.camera(0, 0.85, 0.1, 3.5, 4.3, 0.9, 0.26);
      const Z = -1.35, fim = 1.05, passos = 10;
      void p.anda('capi', 0, 0.2, 0, 2).catch(() => 0);
      await Promise.all([p.anda(c.b.a, -0.78, Z, 0, 2), p.anda(c.b.b, 0.78, Z, 0, 2), c.leva(o, v3(0, 0, Z), 0.8, 0)]);
      const meta = c.poe(monta((q) => { for (let i = 0; i < 6; i++) q.cor(i % 2 ? 0xe2574c : 0xfffaf0, 0.95, 'pano').cubo(0.24, 0.014, 0.6, -0.6 + i * 0.24, 0, 0, 0, 0, 0, 0.004); }), 0, 0, fim);
      c.brota(meta); void p.anda('capi', -1.15, 1.0, 1.9, 2).catch(() => 0);
      let n = 0, ultimo = -1, z = Z, tomba = 0;
      void p.diz('capi', 'bg_juntos', false);
      p.dica('Toque em um, depois no outro: um, dois!');
      c.dois.forEach((a) => { a.livre = true; });
      c.quadro = (dt) => {
        const alvo = Z + ((fim - Z) * n) / passos, antes = z;
        z += (alvo - z) * (1 - Math.exp(-dt * 5)); const v = (z - antes) / dt;
        tomba *= Math.exp(-dt * 3);
        o.position.set(0, nome === 'caixa' ? 0.12 + Math.sin(p.t * 9) * 0.01 : 0, z); o.rotation.z = tomba;
        if (nome === 'pedra') o.rotation.x = z * 0.9; // rola
        c.dois.forEach((a, i) => { const r = a.c.raiz; r.position.z = z - 0.05; r.position.x = (i ? 1 : -1) * 0.72; r.rotation.y += ((i ? -0.55 : 0.55) - r.rotation.y) * Math.min(1, dt * 8); a.anda = Math.min(1, v / 0.4); });
      };
      p.aoPegar = () => {
        if (n >= passos) return;
        const l = p.quem(c.b.a) ? 0 : p.quem(c.b.b) ? 1 : c.lado();
        if (l === ultimo) { tomba = l ? -0.3 : 0.3; c.quase(); return; }
        ultimo = l; n++;
        c.som.fx(l ? 'halter2' : 'halter1', 0.35); c.nota(n - 1);
        c.dois[l].c.pular(); p.poeira(v3(0, 0, z), 3);
      };
      p.certo = () => (n < passos ? { de: c.meio(c.dois[ultimo === 0 ? 1 : 0]) } : null); p.parado = 2;
      await p.ate(() => n >= passos && fim - z < 0.06);
      c.dois.forEach((a) => { a.livre = false; a.anda = 0; });
      c.quadro = null; o.rotation.z = 0; p.dica('');
      c.som.festa(); p.poeira(v3(0, 0, fim), 7); p.brilhos(v3(0, 0.7, fim), 10);
      c.dois.forEach((a) => { a.c.careta = ''; a.c.agir('comemora'); });
      await p.espera(1);
      void p.anda('capi', 0, -1, 0, 2.4).catch(() => 0);
    };
  },

  /* ---------- escutar e repetir ---------- */
  musica(c) {
    const { p } = c;
    return async () => {
      p.camera(0, 0.95, 0.1, 3.1, 4.1, 0.9, 0.2);
      void Promise.all([p.anda(c.b.a, -0.95, 0.35, 0.25), p.anda(c.b.b, 0.95, 0.35, -0.25), p.anda('capi', 0, 0.75, 0, 2)]).catch(() => 0);
      const todos = [c.A, c.capi, c.B], NOTA = [523, 659, 784], notas = todos.map(() => 0);
      const NT = monta((o) => o.cor(0x8a5fd0, 0.4).bola(0.07, 0, 0.07, 0, 1.2, 0.9, 0.7).barra([0.07, 0.08, 0], [0.07, 0.34, 0], 0.014).cubo(0.12, 0.05, 0.02, 0.12, 0.29, 0, 0, 0, 0.3, 0.01));
      const canta = (i: number) => { c.som.sino(NOTA[i]); c.som.sino(NOTA[i] / 2); todos[i].c.pular(); todos[i].c.falar(0.35); notas[i] = 0.5; const o = NT.clone(); p.voa(o, p.cabeca(todos[i], 0.1), v3(sorte(0.5), 0.9, 0.2), 1.1, 0, 0.6); };
      void p.diz('capi', 'bg_musica', false);
      let ouvindo = false, lista: number[] = [], k = 0, errou = false;
      p.aoPegar = () => {
        if (!ouvindo) return;
        const a = p.quem(...todos.map((x) => x.voz)); if (!a) return;
        const i = todos.indexOf(a); canta(i);
        if (i === lista[k]) k++; else { errou = true; ouvindo = false; }
      };
      p.certo = () => ({ de: c.meio(todos[lista[k] ?? 0]), ja: ouvindo });
      await p.espera(1.6);
      for (const n of [2, 3, 4]) {
        lista = Array.from({ length: n }, (_, i) => (i * 2 + Math.floor(Math.random() * 3)) % 3);
        for (;;) {
          ouvindo = false; k = 0; errou = false;
          p.dica('Escute...');
          await p.espera(0.5);
          for (const i of lista) { canta(i); await p.espera(0.62); }
          p.dica('Agora é você!'); ouvindo = true; p.parado = 1.5;
          await p.ate(() => k >= n || errou);
          ouvindo = false; p.mao(null);
          if (!errou) break;
          c.quase(); await p.espera(1.4);
        }
        c.som.festa(); p.brilhos(v3(0, 1.4, 0.8), 9); c.dois.forEach((a) => { a.c.careta = ''; });
        await p.espera(0.7);
      }
      p.dica('');
      todos.forEach((a) => a.c.agir('danca'));
      for (const i of [0, 1, 2, 1, 0, 2, 1, 0]) { canta(i); await p.espera(0.3); }
    };
  },

  /* ---------- trocar ---------- */
  troca(c) {
    const { p } = c, com = c.b.com, cada = com[0] === 'pao' ? 2 : 1;
    // cada um chega com o que é seu, na sua toalha
    const pecas: (Peca & { que: number })[] = [0, 1].flatMap((d) => Array.from({ length: cada }, (_, i) => { const m = v3((d ? 0.62 : -0.62) + (cada > 1 ? (i - 0.5) * 0.36 : 0), 0, 0.85); return { o: c.poe(faz(com[d], i), m.x, 0, m.z, 1.05), casa: m, em: d, que: d }; }));
    return async () => {
      c.mesa(0.9, 1.02, -0.3);
      const panos = [-0.98, 0.98].map((x, i) => { const o = c.poe(monta((q) => { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) q.cor((a + b) % 2 ? (i ? 0xffc14d : 0x8fc7ff) : 0xfffaf0, 0.95, 'pano').cubo(0.31, 0.012, 0.31, (a - 1) * 0.31, 0, (b - 1) * 0.31, 0, 0, 0, 0.004); }), x, 0, 1.0); c.brota(o); return o; });
      const lugar = (d: number) => panos[d].position.clone().add(v3(0, 0.12, 0));
      const arruma = () => { const m = [0, 0]; for (const q of pecas) { const j = m[q.em]++, n = pecas.filter((x) => x.em === q.em).length; q.casa = v3(panos[q.em].position.x + (n > 1 ? ((j % 2) - 0.5) * 0.4 : 0), 0.01, 1.0 + (n > 2 ? (Math.floor(j / 2) - 0.5) * 0.4 : 0)); } };
      arruma();
      const tem = (d: number, que: number) => pecas.filter((q) => q.em === d && q.que === que).length;
      const pronto = () => (cada > 1 ? tem(0, 0) === 1 && tem(0, 1) === 1 && tem(1, 0) === 1 : tem(0, 1) === 1 && tem(1, 0) === 1);
      void p.diz('capi', 'bg_troca', false);
      p.dica(cada > 1 ? 'Troque: um de cada para os dois' : 'Troque as duas coisas de lugar');
      c.arrasta(pecas, (q, _, onde) => {
        const d = c.perto(onde, [lugar(0), lugar(1)], 0.78);
        if (d < 0 || d === q.em) return;
        q.em = d; arruma(); c.nota(d ? 4 : 2); const a = c.dois[d]; a.c.careta = ''; a.c.pular(); p.coracoes(a, 2);
      }, () => { const q = (pecas as (Peca & { que: number })[]).find((x) => x.em === x.que && (cada === 1 || tem(x.em, x.que) > 1)) ?? pecas.find((x) => x.em !== x.que && tem(x.em, x.que) > 1); return q ? [q, lugar(1 - q.em)] : null; });
      await p.ate(() => c.pega < 0 && pronto());
      await p.espera(0.6);
      if (com[1] === 'chapeu' || com[0] === 'chapeu') { const q = pecas.find((x) => com[x.que] === 'chapeu')!, a = c.dois[q.em]; q.presa = true; await c.leva(q.o, p.cabeca(a, 0.1), 0.5, 0.4, 0.95); a.c.topo.attach(q.o); c.coisas.push(q.o); }
      c.som.festa(); panos.forEach((o) => p.brilhos(o.position.clone().setY(0.4), 7));
      await p.espera(0.7);
    };
  },
};

/** O que fazer quando o amigo está mal: [bom, desenho, ruim, rosto]. */
const AJUDA: Record<string, [string, string, string, string]> = {
  risada: ['Ajudar a levantar', 'abraco', 'Rir mais', 'alegre'], apelido: ['Dizer algo bom', 'conversar', 'Repetir o apelido', 'alegre'],
  sozinha: ['Chamar para brincar', 'dancar', 'Virar as costas', 'raiva'], promessa: ['Cumprir agora', 'dancar', 'Inventar desculpa', 'alegre'],
  amigonovo: ['Brincar os três', 'dividir', 'Escolher um só', 'raiva'], medroso: ['Ficar pertinho', 'abraco', 'Dar um susto', 'alegre'], empurrao: ['Respirar fundo', 'respirar', 'Empurrar de volta', 'raiva'],
};
/** Pergunta com botões. Errou: aquele botão descansa e tenta de novo. Parado demais: o certo balança. */
async function pergunta(c: Cena, l: { foto: string; texto: string; bom: boolean }[], fala: 'bg_quase' | 'bg_naoajuda'): Promise<void> {
  const { p } = c;
  const b = p.baixo(l.map((o, i) => `<button data-i="${i}"${o.bom ? ' data-bom' : ''}><img src="${o.foto}" alt=""><span>${o.texto}</span></button>`).join(''), 'escolhas');
  let foi = false; const de = p.t;
  b.querySelectorAll<HTMLElement>('button').forEach((x) => { x.onclick = () => { if (foi || x.classList.contains('gasto')) return; if (x.dataset.bom !== undefined) { foi = true; c.som.cuic(); x.classList.add('foi'); } else { x.classList.add('gasto'); c.quase(fala); } }; });
  await p.ate(() => { if (p.t - de > 7) b.querySelector('[data-bom]')?.classList.add('acena'); return foi; });
  await p.espera(0.35);
  p.baixo('');
}

/** Uma parede branca que vai ganhando cor onde o dedo passa. */
function pintura(o: THREE.Group) {
  const N = 48, tela = new Uint8Array(N * N * 4), mapa = new THREE.DataTexture(tela, N, N); mapa.magFilter = mapa.minFilter = THREE.LinearFilter; mapa.needsUpdate = true;
  const malhas: THREE.Mesh[] = []; o.traverse((x) => { if (x instanceof THREE.Mesh) malhas.push(x); });
  const cx = new THREE.Box3().setFromObject(o), t = cx.getSize(v3()), uni = { uM: { value: mapa }, uC: { value: new THREE.Color(1, 1, 1) }, uB: { value: new THREE.Vector4(cx.min.x, cx.min.y, t.x, t.y) } };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP; uniform vec4 uB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = (position.xy - uB.xy) / uB.zw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP; uniform sampler2D uM; uniform vec3 uC;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(vec3(.94, .93, .9), uC, smoothstep(.3, .62, texture2D(uM, vP).r));');
  };
  malhas.forEach((m) => { m.material = mat; });
  // só conta o pedaço que existe de verdade (barco e balão não são quadrados)
  const raio = new THREE.Raycaster(), vale: [number, number, boolean][] = [];
  o.updateMatrixWorld(true);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) { const [u, v] = [(i + 0.5) / 12, (j + 0.5) / 9]; raio.set(v3(cx.min.x + u * t.x, cx.min.y + v * t.y, 5), v3(0, 0, -1)); if (raio.intersectObjects(malhas).length) vale.push([u, v, false]); }
  const mundo = (u: number, v: number) => o.localToWorld(v3(cx.min.x + u * t.x, cx.min.y + v * t.y, cx.max.z));
  return {
    o, cor: (c: THREE.Color) => uni.uC.value.copy(c),
    passa(r: THREE.Ray): boolean {
      const z = o.getWorldPosition(v3()).z + cx.max.z, q = r.intersectPlane(new THREE.Plane(v3(0, 0, 1), -z), v3()); if (!q) return false;
      o.worldToLocal(q); const u = (q.x - cx.min.x) / t.x, v = (q.y - cx.min.y) / t.y, R = 0.17, k = t.x / t.y;
      if (u < -0.1 || u > 1.1 || v < -0.12 || v > 1.12) return false;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot((i + 0.5) / N - u, ((j + 0.5) / N - v) / k); if (d < R) { const w = Math.min(255, tela[(j * N + i) * 4] + 255 * Math.min(1, (1 - d / R) * 2)); tela[(j * N + i) * 4] = w; } }
      mapa.needsUpdate = true;
      for (const c of vale) if (Math.hypot(c[0] - u, (c[1] - v) / k) < R * 0.86) c[2] = true;
      return true;
    },
    quanto: () => vale.filter((c) => c[2]).length / vale.length,
    enche(): void { for (let i = 0; i < tela.length; i += 4) tela[i] = 255; mapa.needsUpdate = true; },
    falta(): [THREE.Vector3, THREE.Vector3] | null { const q = vale.find((c) => !c[2]); if (!q) return null; const fila = vale.filter((c) => c[1] === q[1] && !c[2]); return [mundo(fila[0][0], q[1]), mundo(Math.max(fila.at(-1)![0], fila[0][0] + 0.05), q[1])]; },
  };
}
