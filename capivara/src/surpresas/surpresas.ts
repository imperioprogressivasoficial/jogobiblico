/**
 * Surpresas escondidas: a criança descobre tocando, seguindo e olhando. Nada delas atrapalha quem não procura.
 * Cada uma dá cinco moedas uma vez só e uma figurinha no álbum; depois vira brincadeira.
 * Para pôr mais uma: a ficha em `lista.ts`, a figura em `public/surpresas/<id>.webp` e a cena em `CENAS`, aqui.
 */
import * as THREE from 'three';
import type { Lugar } from '../cenarios';
import { paga } from '../dinheiro';
import { solta3D } from '../festas/obra';
import { belem as belemPeca, faz, pao, peixe, pomba } from '../fe/pecas';
import { PIO, filhote, macio } from '../fe/teatro';
import type { Filhote } from '../filhote';
import { I } from '../icones';
import { arcoIris } from '../mundinho';
import { $, coisa, sorte, v3, type Mesa } from '../palco';
import { peixao } from '../praia/pecas';
import { FICHAS } from './lista';
import * as P from './pecas';
import { escolha } from '../festas/temas';
import './surpresas.css';

export interface MesaS extends Mesa { grupo(l: Lugar): THREE.Object3D; surpresa(p: THREE.Vector3, foto: string, texto: string): void }
interface Cena { /** Tocou: devolve se o toque era só dela. */ toca?(raio: THREE.Ray): boolean; passo?(dt: number): void }
const JESUS_ME_AMA = [784, 659, 659, 587, 659, 784, 784, 880, 880, 1047, 880, 880, 784, 784];
const DO = [523, 587, 659, 698, 784, 880, 988, 1047];

export function surpresas(m: MesaS) {
  const { e, som, capi } = m;
  for (const f of FICHAS) m.fotos[`s_${f.id}`] = `./surpresas/${f.id}.webp`;
  let lugar = '', cenas: Cena[] = [], pecas: THREE.Object3D[] = [], vez = 0, relogio = 0, quieto = 0, vistas: string[] | null = null;
  let levas: { t: number; seg: number; f: (k: number, t: number) => void; ok: () => void }[] = [];
  const botao = document.createElement('button');
  botao.className = 'redondo'; botao.id = 'b-surpresas'; botao.setAttribute('aria-label', 'Álbum de surpresas');
  botao.innerHTML = '<img src="./surpresas/album.webp" alt=""><b></b>';
  $('#ui').append(botao);
  botao.onclick = () => { if (!m.livre()) return; som.toque(); album(); };

  /* ---------- ajudantes ---------- */
  /** Uma parte da animação, de 0 a 1. Trocou de lugar: o resto não acontece. */
  const leva = (seg: number, f: (k: number, t: number) => void = () => 0): Promise<void> => new Promise((ok) => levas.push({ t: 0, seg, f, ok }));
  const poe = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, tam = 1, giro = 0): T => { o.position.set(x, y, z); o.scale.setScalar(tam); o.rotation.y = giro; m.grupo(lugar as Lugar).add(o); pecas.push(o); return o; };
  /** Modelos e filhotes são de todo mundo: saem de cena sem serem apagados. */
  const empresta = <T extends THREE.Object3D>(o: T): T => { o.userData.emprestado = true; return o; };
  const some = (o: THREE.Object3D): void => { if (o.userData.emprestado) o.removeFromParent(); else solta3D(o); };
  const chama = <T extends THREE.Object3D>(n: string, o: T): T => { o.name = n; return o; };
  const caixa = new THREE.Box3(), aqui = v3();
  const pega = (r: THREE.Ray, o: THREE.Object3D, folga = 0.12) => o.visible && !!r.intersectBox(caixa.setFromObject(o).expandByScalar(folga), aqui);
  /** Uma coisa que já existe no cômodo, pelo nome do modelo. */
  const acha = (nome: string): THREE.Object3D | null => { const g = m.grupo(lugar as Lugar); return g.children.find((o) => o.name === nome || o.children[0]?.name === nome) ?? null; };
  const onde = (o: THREE.Object3D, alto = 0) => o.getWorldPosition(v3()).add(v3(0, alto, 0));
  /** Conta toques seguidos no mesmo lugar: `n` em poucos segundos valem. */
  const conta = (n: number, seg = 2.6) => { let q = 0, antes = -9; return () => { q = relogio - antes < seg ? q + 1 : 1; antes = relogio; if (q < n) return false; q = 0; return true; }; };
  const brilha = (p: THREE.Vector3, n = 8, abre = 1.2) => { for (let i = 0; i < n; i++) m.solta('brilho', p.clone().add(v3(sorte(0.3), sorte(0.3), 0.1)), 0.04 + Math.random() * 0.04, v3(sorte(abre), 0.5 + Math.random() * 0.8, 0.3), 1.1, 1.2); };
  const notas = (l: number[], cada = 0.16) => { l.forEach((f, i) => { void leva(i * cada + 0.01).then(() => som.sino(f)); }); };
  /** Achou! Na primeira vez ganha a figurinha e umas moedas. */
  function achou(id: string, p: THREE.Vector3): void {
    const f = FICHAS.find((x) => x.id === id)!;
    if (e.surpresas.includes(id)) return;
    e.surpresas.push(id);
    m.premio(2, paga(e, 'surpresa'), 'surpresa');
    som.festa();
    m.surpresa(p, `s_${id}`, f.nome);
    if (!capi.ocupada) capi.agir('comemora');
    m.coracoes(4);
    m.salva();
    pinta(true);
  }
  addEventListener('pointerdown', () => { quieto = 0; });
  const pinta = (nova = false): void => { botao.querySelector('b')!.textContent = `${e.surpresas.length}/${FICHAS.length}`; if (nova) { botao.classList.remove('nova'); void botao.offsetWidth; botao.classList.add('nova'); } };

  /* ---------- as cenas de cada lugar ---------- */
  const CENAS: Partial<Record<Lugar, (() => Cena)[]>> = {
    cozinha: [
      () => {
        const o = chama('radio', poe(P.radio(), 3.05, 1.42, -1.75, 1.05, -0.35));
        let toca = false;
        return { toca: (r) => {
          if (!pega(r, o)) return false;
          if (toca) return true;
          toca = true;
          som.pausaMusica(true);
          som.fx('toc', 0.5, 1.3);
          capi.agir('danca');
          JESUS_ME_AMA.forEach((f, i) => { void leva(0.3 + i * 0.34).then(() => { som.sino(f); m.solta('coracao', onde(o, 0.5), 0.045, v3(sorte(0.5), 0.7, 0.3), 1.2); if (i === 6) capi.agir('gira'); }); });
          void leva(JESUS_ME_AMA.length * 0.34 + 0.6, (k, t) => { const q = Math.abs(Math.sin(t * 9.2)) * (k < 1 ? 1 : 0); o.position.y = 1.42 + q * 0.06; o.rotation.z = Math.sin(t * 9.2) * 0.07 * (k < 1 ? 1 : 0); }).then(() => { toca = false; som.pausaMusica(false); });
          void leva(0.9).then(() => achou('radio', onde(o, 0.4)));
          return true;
        } };
      },
      () => {
        const t = acha('toaster'), tres = conta(3);
        return { toca: (r) => {
          if (!t || !pega(r, t) || !tres()) return false;
          // cinco pães e dois peixinhos, um atrás do outro
          for (let i = 0; i < 7; i++) void leva(0.05 + i * 0.2).then(() => {
            const o = poe(faz(i < 5 ? pao : peixe), t.position.x, 1.75, -1.75, 0.8), x = -1.5 + i * 0.5;
            som.toing(); som.sino(DO[i]);
            void leva(1.0, (k) => { o.position.set(THREE.MathUtils.lerp(t.position.x, x, k), 1.75 - k * 1.7 + Math.sin(k * Math.PI) * 1.5, -1.75 + k * 2.7); o.rotation.set(k * 6.283, i, 0); }).then(async () => { som.fx('plof', 0.25, 1.4); await leva(2.2, (k) => { o.position.y = 0.05 + Math.abs(Math.sin(k * 9)) * 0.1 * (1 - k); }); brilha(onde(o), 3); await leva(0.3, (k) => o.scale.setScalar(0.8 * (1.001 - k))); tira(o); });
          });
          void leva(2.1).then(() => achou('paes', v3(0, 1.4, 1)));
          return true;
        } };
      },
    ],
    banho: [() => {
      const w = acha('washer'), tres = conta(3);
      let corre = false;
      return { toca: (r) => {
        if (!w || corre || !pega(r, w) || !tres()) return false;
        corre = true;
        const o = poe(P.meia(), -2, 0.5, -1.2, 0.01, 0.6);
        som.fx('pop2', 0.6); som.cuic();
        void (async () => {
          await leva(0.45, (k) => { o.scale.setScalar(0.95 * k + 0.01); o.position.set(-2 + k * 0.5, 0.5 + Math.sin(k * Math.PI) * 0.8 - k * 0.5, -1.2 + k * 2.4); });
          achou('meia', onde(o, 0.7));
          // vai pulando até o outro lado da banheira e some
          for (let i = 0; i < 6; i++) { som.fx('mole1', 0.16, 1.3); const [x, z] = [o.position.x, o.position.z]; await leva(0.42, (k) => { o.position.set(x + 0.68 * k, Math.sin(k * Math.PI) * 0.55, z + (i < 3 ? 0.12 : -0.2) * k); const q = Math.sin(k * Math.PI); o.scale.set(0.95 - q * 0.08, 0.95 + q * 0.14, 0.95 - q * 0.08); o.rotation.set(0, 1.1, 0); }); }
          await leva(0.3, (k) => o.scale.setScalar(0.95 * (1.001 - k)));
          brilha(onde(o), 5); tira(o); corre = false;
        })();
        return true;
      } };
    }],
    quarto: [
      () => {
        const v = acha('vidro'), tres = conta(3);
        let acesa = false;
        return { toca: (r) => {
          if (!v || acesa || !pega(r, v, 0.05) || !tres()) return false;
          acesa = true;
          const o = poe(estrelaGuia(), v.position.x, v.position.y + 1.3, -2.45, 0.01);
          notas([392, 440, 392, 330, 392, 440, 392, 330], 0.42);
          void (async () => {
            await leva(1.6, (k) => { const q = macio(k); o.scale.setScalar(0.02 + q * 1.15); o.position.y = v.position.y + 1.3 * (1 - q) + 0.12; o.rotation.z = (1 - q) * 2; });
            brilha(onde(o), 12, 2); achou('belem', onde(o)); if (!capi.ocupada) capi.agir('olha');
            await leva(4, (_, t) => { o.rotation.z = Math.sin(t * 1.4) * 0.1; if (Math.random() < 0.08) m.solta('brilho', onde(o).add(v3(sorte(0.8), sorte(0.6), 0.1)), 0.05, v3(sorte(0.2), -0.3, 0.1), 1.2); });
            await leva(0.7, (k) => { o.position.y += k * 0.05; o.scale.setScalar(1.17 * (1.001 - k)); });
            tira(o); acesa = false;
          })();
          return true;
        } };
      },
      () => {
        const [v, u] = [acha('vidro'), acha('bear')], quatro = conta(4);
        let voam = false;
        return { toca: (r) => {
          const p = r.intersectPlane(new THREE.Plane(v3(0, 0, 1), 2.69), aqui);
          if (voam || !p || p.x < -0.62 || p.x > 3.4 || p.y < 1.5 || p.y > 5 || (v && pega(r, v, 0.12)) || (u && pega(r, u))) return false;
          brilha(p.clone().setZ(-2.5), 3, 0.5);
          som.sino(DO[3 + Math.floor(Math.random() * 5)]);
          if (!quatro()) return true;
          voam = true;
          const l = P.vagalumes();
          poe(l.g, 0, 2.55, 0.9, 0.82);
          som.fx('estrelas', 0.35);
          void leva(8.5, (k, t) => { l.poe(t, macio(Math.min(1, Math.max(0, (t - 2) / 1.6))) * macio(Math.min(1, (8.5 - t) / 1.2)), Math.min(1, t, (1 - k) * 8)); }).then(() => { tira(l.g); voam = false; });
          void leva(3.6).then(() => { notas([523, 659, 784, 1047]); achou('vagalumes', v3(0, 2.4, 0.9)); });
          return true;
        } };
      },
      () => {
        const u = acha('bear'), tres = conta(3);
        let c: THREE.Group | null = null;
        return { toca: (r) => {
          if (!u || c || !pega(r, u) || !tres()) return false;
          const topo = new THREE.Box3().setFromObject(u), x = (topo.min.x + topo.max.x) / 2;
          c = poe(P.coroinha(), x, topo.max.y + 0.7, u.position.z + 0.02, 1.25);
          const o = c;
          void leva(0.9, (k) => { o.position.y = topo.max.y - 0.06 + 0.76 * (1 - k * k); o.rotation.y = k * 6.283; }).then(async () => { notas([784, 988, 1175]); brilha(onde(o, 0.1), 8); achou('urso', onde(o, 0.2)); await leva(9); await leva(0.3, (k) => o.scale.setScalar(1.25 * (1.001 - k))); tira(o); c = null; });
          return true;
        } };
      },
    ],
    quintal: [
      () => {
        const b = P.borboleta(), o = chama('borboleta', poe(b.g, -1.3, 1.9, -0.3, 1.5));
        const POUSO = [v3(-1.35, 1.95, -0.3), v3(1.35, 2.35, -0.5), v3(-0.7, 2.75, -0.4), v3(1.0, 1.5, 0.4)];
        let [n, voa, pousada, alvo] = [0, 0, 0, POUSO[0].clone()];
        return {
          toca: (r) => {
            if (pousada > 0 || !pega(r, o, 0.2)) return false;
            n++; voa = 0;
            som.sino(DO[n * 2]); brilha(onde(o), 4, 0.8);
            if (n < 3) alvo.copy(POUSO[n]);
            else { n = 0; pousada = 6.5; }
            return true;
          },
          passo: (dt) => {
            voa += dt;
            if (pousada > 0) {
              const antes = pousada;
              pousada -= dt;
              alvo.copy(capi.topo.getWorldPosition(v3()).add(v3(0.02, -0.3 * capi.raiz.scale.y, 0.62 * capi.raiz.scale.y)));
              if (antes > 4.6 && pousada <= 4.6) { capi.agir('danca'); m.coracoes(3); achou('borboleta', alvo); }
              if (pousada <= 0) alvo.copy(POUSO[0]);
            } else if (voa > 9 && n) { n = 0; alvo.copy(POUSO[0]); }
            const quer = alvo.clone().add(pousada > 0 && pousada < 5 ? v3() : v3(Math.sin(relogio * 0.9) * 0.22, Math.sin(relogio * 1.7) * 0.14, Math.cos(relogio * 0.8) * 0.15));
            const d = quer.sub(o.position);
            if (d.length() > 0.06) o.rotation.y += Math.atan2(Math.sin(Math.atan2(d.x, d.z) - o.rotation.y), Math.cos(Math.atan2(d.x, d.z) - o.rotation.y)) * Math.min(1, dt * 5);
            o.position.addScaledVector(d, Math.min(1, dt * 1.9));
            o.rotation.x = 0.35;
            b.bate(pousada > 0 && pousada < 4.8 ? relogio * 0.25 : relogio);
          },
        };
      },
      () => {
        const quatro = conta(4, 2.2);
        let tem = false;
        return { toca: (r) => {
          if (tem || r.direction.y < 0.1) return false;
          const p = r.at(9, v3());
          brilha(p, 3, 0.6); som.sino(DO[4 + Math.floor(Math.random() * 4)]);
          if (!quatro()) return false;
          tem = true;
          const a = arcoIris(0.9);
          poe(a, 0, 1.4, -12, 5.2);
          a.scale.y = 7;
          a.material.uniforms.ate.value = 0;
          notas(DO, 0.2);
          void leva(1.9, (k) => { a.material.uniforms.ate.value = macio(k); }).then(async () => { achou('arco', v3(0, 2.6, 0)); if (!capi.ocupada) capi.agir('palmas'); await leva(14); await leva(1.4, (k) => { a.position.y = 1.4 - k * 9; }); tira(a); tem = false; });
          return true;
        } };
      },
      () => {
        const a = pomba(false, 0x6fb4e8, 0xffe9c9), o = poe(a.g, 3, 5, 0, 0.62);
        o.visible = false;
        let foi = false;
        return { passo: () => {
          if (foi || quieto < 22 || capi.ocupada) return;
          foi = true; o.visible = true;
          let fica = true;
          som.fx('passaro1', 0.35);
          const cabeca = () => capi.topo.getWorldPosition(v3()).add(v3(0, 0.1 * capi.raiz.scale.y, 0));
          void (async () => {
            const de = v3(2.6, 4.6, 1);
            await leva(1.8, (k, t) => { o.position.lerpVectors(de, cabeca(), macio(k)); o.position.y += Math.sin(k * Math.PI) * 0.3; o.rotation.set(0, -1 + k, 0); a.bate(t, 17); });
            void leva(6.5, (_, t) => { if (!fica) return; o.position.copy(cabeca()); o.position.y += Math.abs(Math.sin(t * 5)) * 0.03; o.rotation.y = Math.sin(t * 1.1) * 0.6; a.bate(1.1 + Math.sin(t * 6) * 0.04, 1); });
            som.passarinho(); achou('passarinho', cabeca());
            await leva(2.4); som.fx('passaro2', 0.35);
            await leva(4.1); fica = false;
            const ate = v3(-3, 4.8, 0.5), ini = o.position.clone();
            await leva(1.6, (k, t) => { o.position.lerpVectors(ini, ate, k * k); o.rotation.y = -1; a.bate(t, 17); });
            o.visible = false;
          })();
        } };
      },
      () => {
        const h = new Date().getHours();
        if (h >= 6 && h < 18) return {};
        const o = chama('lua', poe(P.lua(), 3.1, 5.25, -13, 1.25, -0.12));
        let pisca = false;
        return { passo: () => { if (!pisca) o.rotation.z = Math.sin(relogio * 0.6) * 0.06; }, toca: (r) => {
          if (pisca || !pega(r, o, 0.3)) return false;
          pisca = true;
          notas([523, 440, 349], 0.3);
          brilha(r.at(9, v3()), 9, 1);
          void leva(1.6, (k) => { o.scale.setScalar(1.25 * (1 + Math.sin(k * Math.PI) * 0.18)); o.rotation.z = Math.sin(k * 12) * 0.16 * (1 - k); }).then(() => { pisca = false; });
          if (!capi.ocupada) capi.agir('boceja');
          achou('lua', v3(0.6, 2.6, 0));
          return true;
        } };
      },
    ],
    vila: [() => {
      if (!e.fe.ouviu.includes('noe') && escolha.clima !== 'chuva') return {};
      const a = pomba(true), CASA = v3(-1.08, 1.9, -3.72), o = chama('pomba', poe(a.g, CASA.x, CASA.y, CASA.z, 1.15, 0.5));
      let voa = false;
      return { passo: () => { if (!voa) { a.bate(1.1 + Math.sin(relogio * 3) * 0.05, 1); o.position.y = CASA.y + Math.abs(Math.sin(relogio * 2.1)) * 0.02; o.rotation.y = 0.5 + Math.sin(relogio * 0.7) * 0.4; } }, toca: (r) => {
        if (!pega(r, o, 0.22)) return false;
        if (voa) return true;
        voa = true;
        som.fx('passaro2', 0.45);
        const volta = new THREE.CatmullRomCurve3([CASA, v3(-0.4, 3.6, -2.6), v3(1.4, 4.4, -2.2), v3(0.3, 3.6, -0.6), v3(-1.6, 4.3, -1.8), CASA]);
        void leva(4.4, (k, t) => { const [p, q] = [volta.getPointAt(k), volta.getPointAt(Math.min(1, k + 0.01))]; o.position.copy(p); if (k < 0.97) o.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); a.bate(t, 15); }).then(() => { voa = false; });
        void leva(2.4).then(() => { brilha(onde(o), 8); achou('pomba', onde(o)); });
        return true;
      } };
    }],
    igreja: [() => {
      let [ultimo, quando, canta] = [0, -9, false];
      const raios = [0xe5534b, 0xf7b32c, 0x62b46a, 0x4a90d9, 0x9a6ad0].map((c, i) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 5.2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); o.raycast = () => {}; poe(o, -1.1 + i * 0.55, 2.0, -1.2); o.rotation.z = (i - 2) * -0.16; o.visible = false; return o; });
      return { toca: (r) => {
        if (canta) return false;
        const p = r.intersectPlane(new THREE.Plane(v3(0, 0, 1), 2.59), aqui);
        if (!p || p.y < 1.55 || p.y > 3.75 || Math.abs(Math.abs(p.x) - 1.42) > 0.55) return false;
        const lado = Math.sign(p.x);
        brilha(p.clone().setZ(-2.3), 6, 0.8); notas(lado < 0 ? [523, 659] : [784, 1047], 0.13);
        const vale = ultimo === -lado && relogio - quando < 6;
        [ultimo, quando] = [lado, relogio];
        if (!vale) return true;
        ultimo = 0; canta = true;
        notas([523, 659, 784, 1047, 784, 1047, 1319], 0.28);
        capi.agir('gira');
        void leva(5.2, (k, t) => raios.forEach((o, i) => { o.visible = k < 1; (o.material as THREE.MeshBasicMaterial).opacity = Math.sin(k * Math.PI) * (0.17 + Math.sin(t * 2.4 + i * 1.3) * 0.06); o.rotation.z = (i - 2) * -0.16 + Math.sin(t * 0.9 + i) * 0.05; })).then(() => { canta = false; });
        void leva(1.4).then(() => achou('vitral', v3(0, 2.3, 0)));
        return true;
      } };
    }],
    parque: [
      () => {
        const o = chama('ovelha', poe(P.ovelhinha(), 1.86, 0, 3.85, 0.95, -0.25));
        poe(empresta(coisa('n_bush_a', 0.85)), 2.05, 0, 4.3);
        let solta = false;
        return { passo: () => { if (!solta) { const q = Math.max(0, Math.sin(relogio * 0.8)) ** 0.5; o.position.y = -0.14 + q * 0.2; o.rotation.z = Math.sin(relogio * 1.6) * 0.06; } }, toca: (r) => {
          if (solta || !pega(r, o, 0.2)) return false;
          solta = true;
          som.fx('../../bichos/me1', 0.4, 1.3); som.fx('folha1', 0.4);
          m.solta('coracao', onde(o, 1), 0.1, v3(0, 0.7, 0.3), 1.4);
          void (async () => {
            // sai de trás do mato aos pulinhos, dá uma voltinha e volta
            for (const [x, z] of [[1.45, 4.2], [1.62, 4.85]]) { const [a, b] = [o.position.x, o.position.z]; som.fx('mole1', 0.14, 1.2); await leva(0.42, (k) => { o.position.set(THREE.MathUtils.lerp(a, x, k), Math.sin(k * Math.PI) * 0.4, THREE.MathUtils.lerp(b, z, k)); o.rotation.set(0, -0.2, 0); }); }
            brilha(onde(o, 0.5), 8); achou('ovelha', onde(o, 0.8)); som.fx('../../bichos/me2', 0.4, 1.25);
            await leva(1, (k) => { o.rotation.y = -0.2 + macio(k) * 6.283; o.position.y = Math.sin(k * Math.PI) * 0.3; });
            await leva(1.6);
            for (const [x, z] of [[1.4, 4.2], [1.86, 3.85]]) { const [a, b] = [o.position.x, o.position.z]; await leva(0.42, (k) => { o.position.set(THREE.MathUtils.lerp(a, x, k), Math.sin(k * Math.PI) * 0.4, THREE.MathUtils.lerp(b, z, k)); }); }
            solta = false;
          })();
          return true;
        } };
      },
      () => {
        const tres = conta(3), copa = v3(3.5, 3.0, -4.6);
        const arvore = chama('zaqueu', poe(empresta(coisa('n_tree_a', 4.3)), copa.x, 0, copa.z));
        let c: Filhote | null = null, desce = false;
        // enquanto ela brinca lá no fundo a árvore sai da frente do escorregador
        return { passo: (dt) => { c?.atualizar(dt); arvore.visible = capi.raiz.position.z > -3.2; }, toca: (r) => {
          if (desce || !pega(r, arvore, -0.1)) return false;
          void leva(0.6, (k, t) => { arvore.rotation.z = Math.sin(t * 20) * 0.03 * (1 - k); }); som.fx('folha1', 0.45, 0.8 + Math.random() * 0.4);
          if (!tres()) return true;
          desce = true;
          const daqui = vez;
          void filhote('coelhinho', 0).then(async (f) => {
            if (daqui !== vez) return;
            c = f;
            f.pose = 'pe'; f.humor = 'feliz'; f.olhar.set(0, 0);
            const o = poe(empresta(f.raiz), copa.x - 0.75, 2.35, copa.z + 0.9, 0.01, -0.3);
            o.visible = true;
            som.fx('pop1', 0.5);
            await leva(0.4, (k) => o.scale.setScalar(0.01 + 0.72 * k));
            f.agir('cheira'); achou('zaqueu', onde(o, 0.9));
            await leva(1.5);
            som.fx('vupt', 0.35, 1.2);
            await leva(0.75, (k) => { o.position.set(copa.x - 0.75 - k * 0.9, 2.35 * (1 - k * k), copa.z + 0.9 + k * 1.2); });
            som.fx('plof', 0.3, 1.3); f.agir('pula'); brilha(onde(o, 0.6), 6);
            await leva(2.4);
            await leva(0.4, (k) => o.scale.setScalar(0.73 * (1.001 - k)));
            tira(o); c = null; desce = false;
          }).catch(() => { desce = false; });
          return true;
        } };
      },
    ],
    academia: [() => {
      const o = chama('caracol', poe(P.caracol(), -2.4, 0, 1.75, 0.92));
      const med = P.caracol(true);
      let [parou, dir] = [0, 1];
      return { passo: (dt) => {
        parou = Math.max(0, parou - dt);
        if (parou) return;
        // devagar e sempre: estica e encolhe para andar
        const q = Math.sin(relogio * 2.4);
        o.position.x += dir * dt * (0.09 + Math.max(0, q) * 0.12);
        o.scale.set(0.92 * (1 + q * 0.06), 0.92 * (1 - q * 0.03), 0.92);
        // a pista dele termina antes de onde ela treina
        if (o.position.x > -1.2) dir = -1; else if (o.position.x < -2.5) dir = 1;
        o.rotation.y += ((dir > 0 ? -0.35 : Math.PI + 0.35) - o.rotation.y) * Math.min(1, dt * 3);
      }, toca: (r) => {
        if (!pega(r, o, 0.16)) return false;
        if (parou) return true;
        parou = 3.4;
        notas([523, 523, 523, 698, 880], 0.17);
        if (!med.parent) { o.add(med); o.children[0].visible = false; }
        void leva(1.2, (k) => { o.position.y = Math.abs(Math.sin(k * 9.42)) * 0.24 * (1 - k); o.rotation.y = -0.35; });
        brilha(onde(o, 0.6), 9); if (!capi.ocupada) capi.agir('palmas'); achou('caracol', onde(o, 0.7));
        return true;
      } };
    }],
    mercado: [() => {
      const b = acha('displayfruit'), tres = conta(3);
      let pula = false;
      return { toca: (r) => {
        if (!b || pula || !pega(r, b)) return false;
        som.fx('pop1', 0.35, 1.2);
        if (!tres()) { brilha(onde(b, 0.9), 3, 0.8); return true; }
        pula = true;
        for (let i = 0; i < 12; i++) void leva(0.05 + i * 0.13).then(() => {
          const o = poe(empresta(coisa('c_laranja', 0.27)), b.position.x, 0.95, b.position.z + 0.15), [x, z] = [b.position.x + 0.4 + (i % 6) * 0.46, 0.5 + (i % 3) * 0.32];
          som.fx('pop2', 0.28, 0.9 + (i % 5) * 0.12); som.sino(DO[i % 8]);
          void leva(1.15, (k) => { const c = k < 0.6 ? k / 0.6 : 1, q = k < 0.6 ? 0 : (k - 0.6) / 0.4; o.position.set(THREE.MathUtils.lerp(b.position.x, x, c), 0.95 * (1 - c) + Math.sin(c * Math.PI) * 1.5 + Math.sin(q * Math.PI) * 0.35, THREE.MathUtils.lerp(b.position.z, z, c)); o.rotation.x = k * 9; }).then(async () => { await leva(2.2 + i * 0.05); const y = o.position.clone(); await leva(0.45, (k) => { o.position.lerpVectors(y, v3(b.position.x, 0.95, b.position.z), k); o.position.y += Math.sin(k * Math.PI) * 0.9; o.scale.setScalar(1.001 - k * 0.6); }); tira(o); if (i === 11) pula = false; });
        });
        void leva(1.6).then(() => { if (!capi.ocupada) capi.agir('palmas'); achou('laranjas', v3(-0.4, 1.7, 0.6)); });
        return true;
      } };
    }],
    atelie: [() => {
      const o = chama('novelo', poe(P.novelo(), 1.35, 0.2, 0.75, 1));
      let [corre, g] = [false, null as Filhote | null];
      return { passo: (dt) => { g?.atualizar(dt, corre && g.pose === 'pe' ? 2 : 0); if (!corre) o.rotation.z = Math.sin(relogio * 1.3) * 0.08; }, toca: (r) => {
        if (!pega(r, o, 0.14)) return false;
        if (corre) return true;
        corre = true;
        som.fx('mole1', 0.2, 1.1);
        void leva(2.4, (k) => { o.position.x = 1.35 - macio(k) * 2.7; o.position.y = 0.2 + Math.abs(Math.sin(k * 12)) * 0.22 * (1 - k); o.rotation.z = macio(k) * 13; });
        const daqui = vez;
        void filhote('gatinho', 0).then(async (f) => {
          if (daqui !== vez) return;
          g = f; f.pose = 'pe'; f.humor = 'feliz';
          const c = poe(empresta(f.raiz), 2.6, 0, 0.9, 0.62, -1.57);
          c.visible = true;
          const [s, v, t] = PIO.gatinho; som.fx(s, v, t);
          await leva(2.3, (k) => { c.position.x = 2.6 - macio(k) * 3.35; });
          f.agir('empina'); achou('novelo', onde(c, 0.9)); brilha(onde(o), 5);
          await leva(0.5, (k) => { c.rotation.y = -1.57 * (1 - k); });
          f.pose = 'senta'; som.fx('../../bichos/ronrom', 0.4);
          await leva(4);
          await leva(0.4, (k) => c.scale.setScalar(0.62 * (1.001 - k)));
          tira(c); g = null;
          await leva(0.9, (k) => { o.position.x = -1.35 + macio(k) * 2.7; o.rotation.z = 13 * (1 - k); });
          corre = false;
        }).catch(() => { corre = false; });
        return true;
      } };
    }],
    praia: [() => {
      const tres = conta(3, 3);
      let vem = false;
      return { toca: (r) => {
        const p = r.intersectPlane(new THREE.Plane(v3(0, 1, 0), 0), aqui);
        if (vem || !p || p.z > -3.4 || p.z < -30 || Math.abs(p.x) > 7) return false;
        const q = p.clone().setY(0.15);
        som.fx(`agua${1 + Math.floor(Math.random() * 3)}`, 0.35);
        for (let i = 0; i < 6; i++) m.solta('agua', q.clone().add(v3(sorte(0.4), 0, sorte(0.3))), 0.07, v3(sorte(1.4), 1.6 + Math.random(), 0), 0.8, 4);
        if (!tres()) return true;
        vem = true;
        const o = poe(faz(peixao), 2.6, -2.6, -8.5, 0.72, -Math.PI / 2);
        som.fx('agua2', 0.5, 0.6);
        const x0 = 2.6;
        void leva(3.6, (k) => { o.position.set(x0 - k * 5.0, -2.6 + Math.sin(k * Math.PI) * 3.5, -8.5); o.rotation.set(0, -Math.PI / 2, 0); o.rotation.z = Math.cos(k * Math.PI) * 0.55; if (k > 0.3 && k < 0.7) m.solta('agua', onde(o, 1.5), 0.08, v3(sorte(1.2), 2.6, 0), 0.9, 4); }).then(async () => { som.fx('agua3', 0.5, 0.7); for (let i = 0; i < 16; i++) m.solta('agua', v3(-2.3 + sorte(1.6), 0.1, -8), 0.1, v3(sorte(2.4), 2.6 + Math.random() * 1.4, 0), 1.1, 4); tira(o); await leva(1); vem = false; });
        void leva(1.8).then(() => { if (!capi.ocupada) capi.agir('comemora'); achou('peixao', v3(0, 1.9, -1)); });
        return true;
      } };
    }],
  };
  const tira = (o: THREE.Object3D): void => { pecas = pecas.filter((x) => x !== o); some(o); };

  /* ---------- álbum ---------- */
  function album(): void {
    const j = $('#janela'), tem = (id: string) => e.surpresas.includes(id);
    j.className = 'on inicio';
    j.innerHTML = `<div class="cartao sp-album"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Surpresas</h2><p class="sp-dica">${e.surpresas.length ? `Você achou ${e.surpresas.length} de ${FICHAS.length}!` : 'Toque numa sombra para ouvir a dica'}</p><div class="sp-grade">${FICHAS.map((f) => `<button data-s="${f.id}" class="${tem(f.id) ? 'achou' : ''}" aria-label="${tem(f.id) ? f.nome : 'Surpresa que falta'}"><i><img src="./surpresas/${f.id}.webp" alt=""></i><span>${tem(f.id) ? f.nome : '?'}</span></button>`).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); som.cala(); m.fechaJanela(); };
    const d = j.querySelector<HTMLElement>('.sp-dica')!;
    j.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => {
      b.onclick = () => {
        const f = FICHAS.find((x) => x.id === b.dataset.s)!;
        j.querySelector('.agora')?.classList.remove('agora');
        b.classList.add('agora');
        if (tem(f.id)) som.brilho(); else som.cuic();
        d.classList.remove('muda'); void d.offsetWidth; d.classList.add('muda');
        d.innerHTML = !tem(f.id) ? f.dica : f.verso ? `<q>${f.verso[0]}</q> <cite>${f.verso[1]}</cite>` : `${f.nome}: já é seu!`;
      };
    });
  }

  function limpa(): void {
    vez++;
    levas = [];
    if (lugar === 'cozinha') som.pausaMusica(false);
    pecas.forEach(some);
    pecas = []; cenas = [];
  }
  return {
    /** Chegou num lugar: arruma o que está escondido ali. */
    chega(l: Lugar): void { limpa(); lugar = l; quieto = 0; cenas = (CENAS[l] ?? []).map((f) => f()); pinta(); },
    toca: (raio: THREE.Ray): boolean => { quieto = 0; return m.livre() && cenas.some((c) => c.toca?.(raio)); },
    passo(dt: number): void {
      // trocou de criança: só entra no álbum o que existe
      if (vistas !== e.surpresas) { vistas = e.surpresas = FICHAS.filter((f) => e.surpresas.includes(f.id)).map((f) => f.id); pinta(); }
      if (!cenas.length) return;
      relogio += dt;
      quieto = m.livre() ? quieto + dt : 0;
      for (const c of cenas) c.passo?.(dt);
      for (const l of levas.slice()) { l.t = Math.min(l.seg, l.t + dt); l.f(l.t / l.seg, l.t); if (l.t >= l.seg) { levas = levas.filter((x) => x !== l); l.ok(); } }
    },
    album, achou,
    /** Onde está uma peça (para os testes). */
    onde: (n: string) => { const o = acha(n); return o ? caixa.setFromObject(o).getCenter(v3()) : null; },
  };
}
const estrelaGuia = (): THREE.Group => faz((o) => belemPeca(o));
