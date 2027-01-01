/** As alas: cada cômodo e o quintal têm um lado a mais para a esquerda e para a direita, cheios de coisas que respondem ao toque. A câmera anda até lá e volta. */
import * as THREE from 'three';
import type { Cenario, Lugar } from '../cenarios';
import { I } from '../icones';
import { economia } from '../leve/economia';
import type { Mexe, Palco } from '../mexe';
import { junta } from '../povo/junta';
import { canto, lavanderia } from './banho';
import { copa, despensa } from './cozinha';
import { descobertas, musica } from './quarto';
import { arvore, jardim } from './quintal';
import { suave, type Kit } from './kit';
import './alas.css';

type Lado = -1 | 1;
interface Guarda { o: THREE.Object3D; p: THREE.Vector3; r: THREE.Euler; s: THREE.Vector3; v: boolean; f: THREE.Object3D[] }
interface Ala { g: THREE.Group; x: number; sempre: ((t: number, dt: number) => void)[]; volta: Guarda[]; vista: boolean }
/** Onde fica o meio de cada ala. No quarto ela vem depois das paredes das medalhas e dos troféus. */
const ONDE: Partial<Record<Lugar, [number, (k: Kit) => void, (k: Kit) => void]>> = { cozinha: [6.35, copa, despensa], banho: [6.1, lavanderia, canto], quarto: [8.5, musica, descobertas], quintal: [6.2, arvore, jardim] };
/** O que precisa caber na tela, em largura, e a que altura a câmera olha. */
const LARGO = 4.85, OLHO = 1.5, FUNDO = -1.7;

export function alas(m: {
  cenarios: Record<Lugar, Cenario>; mexe: Mexe; palco: Palco; cam: THREE.PerspectiveCamera; giro: { alvo: number; k: number };
  medida: { l: number; a: number }; pode(): boolean; onde(): Lugar; luz(x: number): void; ensinou(): boolean;
}) {
  const feitas = new Map<string, Ala>(), ui = document.querySelector<HTMLElement>('#ui')!; let relogio = 0, sombra = 0, usou = 0, parado = 0;
  const tem = (l: Lugar = m.onde()): boolean => l in ONDE;
  const chave = (l: Lugar, lado: Lado) => `${l}${lado}`;

  function monta(l: Lugar, lado: Lado): Ala {
    const ja = feitas.get(chave(l, lado)); if (ja) return ja;
    const [x, esq, dir] = ONDE[l]!, pai = m.cenarios[l].grupo, g = new THREE.Group(), pronto = new THREE.Group(), sempre: Ala['sempre'] = [], toques: [THREE.Object3D, (o: THREE.Object3D) => unknown][] = [];
    g.name = `ala ${l} ${lado < 0 ? 'esquerda' : 'direita'}`; g.position.x = x * lado; g.add(pronto); pai.add(g);
    const k: Kit = {
      mexe: m.mexe, p: m.palco, lugar: l, g, parado: pronto, sempre: (f) => sempre.push(f), onde: (a, b, c) => new THREE.Vector3(x * lado + a, b, c),
      coisa: (o, acao) => { if (!o.parent) g.add(o); toques.push([o, acao as (o: THREE.Object3D) => unknown]); return o; },
      nota: (n, vol = 0.45) => m.palco.som.fx('kal', vol, 2 ** (n / 12)),
    };
    (lado < 0 ? esq : dir)(k); junta(pronto);
    if (economia.leve) g.traverse((o) => { if (o !== g && (o as THREE.Mesh).isMesh && o.parent !== pronto) { const b = (o as THREE.Mesh).geometry; b.computeBoundingSphere(); if ((b.boundingSphere?.radius ?? 1) < 0.1) o.castShadow = false; } });
    g.updateMatrixWorld(true); for (const [o, f] of toques) m.mexe.coisa(l, o, () => f(o));
    const volta: Guarda[] = []; g.traverse((o) => volta.push({ o, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone(), v: o.visible, f: o.children.slice() }));
    const a: Ala = { g, x: x * lado, sempre, volta, vista: true }; feitas.set(chave(l, lado), a); return a;
  }
  /** Saiu no meio de uma brincadeira: cada coisa volta para o lugar. */
  function chega(l: Lugar): void {
    for (const a of feitas.values()) for (const q of a.volta) { q.o.position.copy(q.p); q.o.rotation.copy(q.r); q.o.scale.copy(q.s); q.o.visible = q.v; if (q.o.children.length !== q.f.length) q.o.children.slice().forEach((c) => { if (!q.f.includes(c)) c.removeFromParent(); }); }
    parado = 0; pinta(); void l;
  }

  /* ---------- a câmera ---------- */
  /** Até onde o dedo leva: no quarto as paredes de prêmio ficam no caminho, e quem leva até a ala é a setinha. */
  const limite = (): number => (!tem() ? 1 : m.onde() === 'quarto' && Math.abs(m.giro.alvo) < 1.01 ? 1 : 2);
  /** Soltou o dedo no meio do caminho: a câmera termina de ir, ou volta. */
  function encaixa(de: number): void {
    const v = m.giro.alvo, q = Math.abs(v), s = Math.sign(v); if (q <= 1.0001 || !tem()) return;
    const indo = q > Math.abs(de); m.giro.alvo = (indo ? q > 1.1 : q > 1.9) ? 2 * s : s; usou++; pinta();
  }
  const [p2, a2] = [new THREE.Vector3(), new THREE.Vector3()], olhar = new THREE.Vector3();
  /** Depois de ±1, a câmera anda para o lado até ficar de frente para a ala. */
  function camera(l: Lugar, k: number, p1: THREE.Vector3, a1: THREE.Vector3): void {
    const s = (Math.sign(k) || 1) as Lado, w = suave(Math.abs(k) - 1), x = ONDE[l]![0] * s, d = Math.max((LARGO * m.medida.a) / m.medida.l, 5) / 2 / Math.tan(THREE.MathUtils.degToRad(m.cam.fov / 2));
    p2.set(x, OLHO + 0.5, FUNDO + d); a2.set(x, OLHO, FUNDO);
    m.cam.position.lerpVectors(p1, p2, w); m.cam.lookAt(olhar.lerpVectors(a1, a2, w));
  }
  function vai(lado: Lado): void {
    const l = m.onde(), { giro } = m; if (!m.pode() || !tem(l)) return;
    m.palco.som.toque(); usou++;
    giro.alvo = Math.sign(giro.alvo) === -lado && Math.abs(giro.alvo) > 0.5 ? 0 : 2 * lado;
    if (giro.alvo) monta(l, lado);
    pinta();
  }

  /* ---------- as setinhas ---------- */
  ui.insertAdjacentHTML('beforeend', `<button class="ala-seta esq" type="button" aria-label="Ver o lado esquerdo"><i>${I.volta}</i></button><button class="ala-seta dir" type="button" aria-label="Ver o lado direito"><i>${I.volta}</i></button>`);
  const setas = ([-1, 1] as Lado[]).map((s) => { const b = ui.querySelector<HTMLElement>(`.ala-seta.${s < 0 ? 'esq' : 'dir'}`)!; b.onclick = () => vai(s); return { s, b }; });
  let antes = '';
  function pinta(): void {
    const pode = tem() && m.pode() && m.ensinou(), id = `${pode}${m.onde()}${m.giro.alvo > 1.5 ? 1 : m.giro.alvo < -1.5 ? -1 : 0}${usou < 2}`; if (id === antes) return; antes = id;
    for (const { s, b } of setas) { b.classList.toggle('on', pode && !(Math.abs(m.giro.alvo) > 1.5 && Math.sign(m.giro.alvo) === s)); b.classList.toggle('chama', usou < 2); }
    document.body.classList.toggle('na-ala', pode && Math.abs(m.giro.alvo) > 1.5);
  }

  const canto3 = new THREE.Vector3();
  function passo(dt: number): void {
    relogio += dt; pinta();
    const l = m.onde(); if (!tem(l)) { if (sombra) { sombra = 0; } return; }
    const { k, alvo } = m.giro; parado += dt;
    // monta com calma: primeiro para onde a criança está indo, depois uma de cada vez, quando o cômodo já abriu
    if (Math.abs(alvo) > 0.15) monta(l, Math.sign(alvo) as Lado);
    else if (!economia.leve && parado > 2.5 && m.pode()) { const falta = ([-1, 1] as Lado[]).find((s) => !feitas.has(chave(l, s))); if (falta) { parado = 1.2; monta(l, falta); } }
    for (const s of [-1, 1] as Lado[]) {
      const a = feitas.get(chave(l, s)); if (!a) continue;
      // a beirada de dentro da ala já entrou na tela?
      canto3.set(a.x - s * 2.7, 1.2, -2).project(m.cam); a.vista = Math.abs(k) > 0.9 ? Math.sign(k) === s : Math.abs(canto3.x) < 1.1 && canto3.z < 1;
      a.g.visible = a.vista; if (a.vista) for (const f of a.sempre) f(relogio, dt);
    }
    const x = Math.abs(k) > 1 ? suave(Math.abs(k) - 1) * ONDE[l]![0] * Math.sign(k) : 0;
    if (Math.abs(x - sombra) > 0.04 || (x === 0 && sombra !== 0)) { sombra = x; m.luz(x); }
  }
  return { tem, limite, encaixa, camera, passo, chega, vai, monta, get feitas() { return feitas; } };
}
