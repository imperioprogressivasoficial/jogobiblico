/** A pinça. Abrir os dedos chega mais perto. Juntar os dedos afasta: na rua sobe a câmera até ver a ilha toda; nos outros lugares a lente abre e mostra mais do lugar. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import { Obra, coracao } from '../festas/obra';
import type { Som } from '../som';
import { trancado } from '../estrada';
import { nivel, type Estado } from '../dados';
import { BAIRROS, PREDIOS, type Predio } from '../vila';
import { PASSEIOS, presoAte } from '../passeios/dados';
import { Mundo, type Vista } from './mundo';

interface Rua { longe: number; bairro: number; andando: boolean; editando: boolean; segue(p: Predio): void; vai(k: number): void; placas(): void }
export interface MesaPinca {
  e: Estado; cam: THREE.PerspectiveCamera; cena: THREE.Scene; cidade: THREE.Object3D; capi: Capivara; som: Som; tela: HTMLCanvasElement; nomes: Record<Predio, string>;
  medida(): { l: number; a: number }; onde(): Lugar; rua(): Rua | null; /** Pode mexer na câmera agora? */ livre(): boolean; /** O dedo que já estava na tela não vale mais para o jogo. */ larga(): void;
  olha(p: THREE.Vector3, a: THREE.Vector3): void; /** O sol acompanha o que aparece: tamanho da sombra e para onde ela anda. */ sol(k: number, x: number): void; sombra(): void; /** De longe o pelo dela não aparece: menos camadas. */ pelo(longe: boolean): void; /** Volta a câmera e o sol do lugar. */ volta(): void;
  fala(id: string): void; vista(id: string): boolean; viu(id: string): void; aviso(t: string): void; leve(): boolean; /** Está nevando na cidade? */ neve(): boolean; /** E chovendo? */ chuva(): boolean; /** Tocou num passeio da ilha. */ passeio(id: string): void;
}
/** Até quanto dá para chegar perto dela, e quanto o botão aproxima. */
const PERTO = Math.log(2.6), BOTAO = Math.log(1.9);
/** Quanto a lente abre em cada lugar, com o celular em pé e deitado (0,5 mostra o dobro). Para onde ainda tem cenário para mostrar. */
const ABRE: Record<Exclude<Lugar, 'vila'>, [number, number]> = {
  cozinha: [0.5, 0.64], quarto: [0.5, 0.64], banho: [0.5, 0.64], quintal: [0.55, 0.62], escola: [0.56, 0.66], igreja: [0.56, 0.66], mercado: [0.56, 0.66], medico: [0.54, 0.66],
  atelie: [0.56, 0.66], parque: [0.55, 0.62], horta: [0.55, 0.62], academia: [0.56, 0.8], praia: [0.58, 0.68], shopping: [0.68, 0.64],
};
/** Onde o cenário acaba no alto (altura e distância): a lente aberta desce um pouco para não passar dali. */
const TOPO: Partial<Record<Lugar, [number, number]>> = {};
/** Sem ninguém mexer, a lente volta sozinha. */
const VOLTA = 20;
const T = Math.tan(THREE.MathUtils.degToRad(17));
const { clamp, lerp, smoothstep } = THREE.MathUtils;
export class Pinca {
  /** O zoom agora e para onde vai: acima de 0 está perto dela, abaixo de 0 está subindo para o mapa. */
  u = 0; private alvo = 0;
  /** O meio do que aparece quando está perto (0 a 1 da tela). */
  private c = { x: 0.5, y: 0.5 };
  /** Para onde o mapa olha, na cidade, e o embalo do dedo. */
  private p = { x: 0, z: 0, vx: 0, vz: 0 };
  private dedos = new Map<number, { x: number; y: number }>();
  private gesto: { d: number; u: number; x: number; y: number } | null = null;
  private um: { x: number; y: number; x0: number; y0: number; t: number; /** Começou em cima de um nome: sem arrastar, quem responde é o nome. */ placa: boolean } | null = null;
  private engole = false;
  private mundo: Mundo | null = null;
  private pino: THREE.Group | null = null;
  private placas = new Map<string, HTMLElement>();
  private ultima = { u: 0, x: 0, z: 0, longe: 0, a: 0 };
  private inclina = 0.52; private espera = 0; private t = 0; private mudou = true; private sombraT = 0;
  /** O pedaço da cidade que aparece agora. */
  private vista: Vista = { x: 0, z: 0, larga: 4, alto: 9, ponto: 0.014 };
  readonly camada: HTMLElement; readonly botao: HTMLElement;
  constructor(private m: MesaPinca) {
    document.querySelector('#ui')!.insertAdjacentHTML('beforeend', '<div id="mapa"></div><button class="redondo" id="b-pinca" aria-label="Ver o mapa"><img src="./fotos/q_pinca.webp" alt=""></button>');
    this.camada = document.querySelector('#mapa')!; this.botao = document.querySelector('#b-pinca')!;
    this.botao.onclick = () => this.aperta();
    for (const p of Object.keys(PREDIOS) as Predio[]) this.placa(`p_${p}`, m.nomes[p], 'lugar', () => this.leva(p));
    BAIRROS.forEach((b, k) => this.placa(`b_${k}`, b.nome, 'bairro', () => { this.fecha(); this.m.rua()?.vai(k); }));
    for (const q of PASSEIOS) this.placa(`i_${q.id}`, q.nome, 'passeio', () => this.passeia(q.id));
    const o = { capture: true } as const;
    addEventListener('pointerdown', (ev) => this.desce(ev), o); addEventListener('pointermove', (ev) => this.anda(ev), o);
    for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, (ev) => this.sobe(ev), o);
    addEventListener('click', (ev) => { if (performance.now() < this.semClique) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, o);
    m.tela.addEventListener('wheel', (ev) => { if (!this.pode) return; ev.preventDefault(); this.aponta(this.alvo - clamp(ev.deltaY, -90, 90) * (ev.ctrlKey ? 0.012 : 0.0028), ev.clientX, ev.clientY); }, { passive: false });
    // o Safari tenta dar zoom na página inteira
    for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, (ev) => ev.preventDefault(), { passive: false });
  }
  private placa(id: string, nome: string, classe: string, faz: () => void): void { const b = document.createElement('button'); b.className = classe; b.textContent = nome; b.onclick = () => { this.m.som.toque(); faz(); }; this.camada.append(b); this.placas.set(id, b); }
  private get naRua(): boolean { return this.m.onde() === 'vila' && !!this.m.rua(); }
  private get pode(): boolean { return this.m.livre(); }
  /** Quanto dá para afastar: na rua, até ver a ilha; nos outros lugares, até onde a lente abre. */
  private get teto(): number {
    const { l, a } = this.m.medida(), r = l / a;
    if (!this.naRua) { const q = ABRE[this.m.onde() as keyof typeof ABRE]; return q ? -Math.log(lerp(q[0], q[1], smoothstep(r, 0.7, 1.6))) : 0; }
    return Math.log(Math.max(36, 41 / r) / Math.max(9.2, 7.2 / r));
  }
  /** 0 na rua, 1 na ilha toda. */
  get subiu(): number { return this.naRua && this.u < 0 ? Math.min(1, -this.u / this.teto) : 0; }
  get aberto(): boolean { return this.subiu > 0.12; }

  /* ---------- o botão ---------- */
  private aperta(): void {
    this.m.som.toque(); this.quieto = 0;
    // nos cômodos o botão vai do rosto dela para o lugar inteiro, e depois volta
    if (this.alvo > 0.05 && !this.naRua && this.pode) { this.rosto = false; this.alvo = -this.teto; return; }
    if (Math.abs(this.alvo) > 0.05) { this.fecha(); return; }
    if (!this.pode) return;
    if (this.naRua) { this.alvo = -this.teto; this.centra(); this.abriu(); } else { this.noRosto(); this.alvo = BOTAO; }
  }
  /** Volta para perto dela. */
  fecha(): void { this.alvo = 0; this.p.vx = this.p.vz = 0; }
  /** Trocou de lugar: tudo como era. */
  zera(): void { const mexido = this.u !== 0; this.u = this.alvo = 0; this.gesto = this.um = null; this.engole = this.rosto = false; if (mexido) this.poe(); this.classes(); }
  private centra(): void { this.p.x = this.m.rua()!.longe; this.p.z = 0; }
  /** O botão chega perto do rosto e acompanha ela, mesmo se ela andar. `k`: quanto anda até lá agora. */
  private rosto = false;
  private noRosto(k = 1): void {
    const { cam } = this.m, liga = cam.view?.enabled; if (liga) { cam.clearViewOffset(); cam.updateMatrixWorld(); }
    const v = this.m.capi.pontoBoca(new THREE.Vector3()).project(cam); this.rosto = true;
    this.c.x = lerp(this.c.x, clamp((v.x + 1) / 2, 0.2, 0.8), k); this.c.y = lerp(this.c.y, clamp((1 - v.y) / 2 + 0.03, 0.2, 0.8), k);
  }
  private abriu(): void {
    if (!this.m.vista('mapa')) this.m.viu('mapa');
    this.botao.classList.remove('chama');
    if (this.t - this.espera > 40 || !this.espera) { this.espera = this.t || 0.01; this.m.fala(this.m.vista('mapa_toca') ? 'mapa_abre' : 'mapa_toca'); this.m.viu('mapa_toca'); }
  }

  /* ---------- os dedos ---------- */
  /** O dedo que cai em cima de uma placa ou de um botão também vale para a pinça. */
  private minha(ev: Event): boolean { const t = ev.target as HTMLElement; return t === this.m.tela || !!t.closest?.('#ui'); }
  /** Depois da pinça, o dedo que estava num botão não aperta o botão. */
  private semClique = 0;
  private desce(ev: PointerEvent): void {
    if (!this.minha(ev)) return;
    this.dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); this.quieto = 0;
    if (this.dedos.size === 1) this.toque = { x: ev.clientX, y: ev.clientY, t: performance.now() };
    if (this.dedos.size === 2 && this.pode) {
      const [a, b] = [...this.dedos.values()], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      this.m.larga(); this.engole = true; this.um = null;
      if (this.naRua && this.u >= -0.02) this.centra();
      this.rosto = false; this.gesto = { d: Math.max(40, Math.hypot(a.x - b.x, a.y - b.y)), u: this.u, x, y };
    } else if (this.dedos.size === 1 && this.aberto && ev.target !== this.botao && !this.botao.contains(ev.target as Node)) { this.engole = true; this.um = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t: performance.now(), placa: this.camada.contains(ev.target as Node) && ev.target !== this.camada }; this.p.vx = this.p.vz = 0; }
    if (this.engole) ev.stopImmediatePropagation();
  }
  private anda(ev: PointerEvent): void {
    const d = this.dedos.get(ev.pointerId);
    if (d) { d.x = ev.clientX; d.y = ev.clientY; }
    if (!this.engole) return;
    ev.stopImmediatePropagation();
    if (this.gesto && this.dedos.size >= 2) {
      const [a, b] = [...this.dedos.values()], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, g = this.gesto;
      if (this.u > 0 && this.u >= PERTO * 0.01) { const { l, a: h } = this.m.medida(), z = Math.exp(this.u); this.c.x -= (x - g.x) / l / z; this.c.y -= (y - g.y) / h / z; }
      else if (this.aberto) this.arrasta(g.x, g.y, x, y);
      g.x = x; g.y = y;
      this.aponta(g.u + Math.log(Math.max(40, Math.hypot(a.x - b.x, a.y - b.y)) / g.d), x, y, true);
    } else if (this.um) { const { x, y } = this.um, t = performance.now(), q = Math.max(8, t - this.um.t); const [dx, dz] = this.arrasta(x, y, ev.clientX, ev.clientY); this.p.vx = this.p.vx * 0.6 + (dx / q) * 400; this.p.vz = this.p.vz * 0.6 + (dz / q) * 400; this.um.x = ev.clientX; this.um.y = ev.clientY; this.um.t = t; }
  }
  private sobe(ev: PointerEvent): void {
    const era = this.dedos.delete(ev.pointerId);
    if (era && !this.engole && this.lenteAberta) this.duasVezes(ev);
    if (!this.engole) return;
    ev.stopImmediatePropagation();
    if (!era) return;
    if (this.gesto && this.dedos.size < 2) {
      this.gesto = null; this.semClique = performance.now() + 400;
      // quase no lugar: encaixa
      if (Math.abs(this.alvo) < 0.16) this.alvo = 0; else if (this.alvo < 0 && this.naRua) this.abriu();
    }
    if (this.dedos.size) return;
    this.engole = false;
    const q = this.um; this.um = null;
    if (q && ev.type === 'pointerup' && Math.hypot(ev.clientX - q.x0, ev.clientY - q.y0) < 12) { this.p.vx = this.p.vz = 0; if (!q.placa) this.toca(ev.clientX, ev.clientY); return; }
    if (q?.placa) this.semClique = performance.now() + 400;
    if (q && performance.now() - q.t > 90) this.p.vx = this.p.vz = 0;
  }
  /** Com a lente aberta, tocar duas vezes no mesmo lugar volta ao normal. */
  private toque = { x: 0, y: 0, t: 0 }; private antes = { x: 0, y: 0, t: -1e9 }; private quieto = 0;
  private get lenteAberta(): boolean { return !this.naRua && this.alvo < -0.05; }
  private duasVezes(ev: PointerEvent): void {
    const q = this.toque, t = performance.now();
    if (ev.type !== 'pointerup' || ev.target !== this.m.tela || t - q.t > 260 || Math.hypot(ev.clientX - q.x, ev.clientY - q.y) > 12) { this.antes.t = -1e9; return; }
    if (t - this.antes.t < 420 && Math.hypot(q.x - this.antes.x, q.y - this.antes.y) < 44) { this.antes.t = -1e9; this.fecha(); return; }
    this.antes = { x: q.x, y: q.y, t };
  }
  /** Muda o zoom mantendo embaixo do dedo o que já estava ali. */
  private aponta(u: number, x: number, y: number, ja = false): void {
    const { l, a } = this.m.medida(), fx = x / l, fy = y / a;
    u = clamp(u, -this.teto, PERTO);
    if (this.naRua && u < -0.02 && this.u >= -0.02) this.centra();
    if (u > 0) { const z0 = Math.exp(Math.max(0, ja ? this.u : this.alvo)), z = Math.exp(u); this.c.x += (fx - 0.5) * (1 / z0 - 1 / z); this.c.y += (fy - 0.5) * (1 / z0 - 1 / z); }
    this.alvo = u;
    if (!ja) return;
    const antes = this.aberto ? this.chao(x, y) : null;
    this.u = u; this.poe();
    const depois = antes && this.chao(x, y);
    if (antes && depois) { this.p.x += antes.x - depois.x; this.p.z += antes.z - depois.z; this.poe(); }
  }
  private raio = new THREE.Raycaster();
  private mira(x: number, y: number): THREE.Ray { const { l, a } = this.m.medida(); this.raio.setFromCamera(new THREE.Vector2((x / l) * 2 - 1, 1 - (y / a) * 2), this.m.cam); return this.raio.ray; }
  /** O ponto do chão embaixo do dedo. */
  private chao(x: number, y: number): THREE.Vector3 | null { return this.mira(x, y).intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); }
  private arrasta(x0: number, y0: number, x1: number, y1: number): [number, number] {
    const a = this.chao(x0, y0), b = this.chao(x1, y1);
    if (!a || !b) return [0, 0];
    this.p.x += a.x - b.x; this.p.z += a.z - b.z; this.poe();
    return [a.x - b.x, a.z - b.z];
  }
  /** Tocou no mapa: ela vai até o prédio, ou até o bairro que estiver embaixo do dedo. */
  private toca(x: number, y: number): void {
    const rua = this.m.rua(), r = this.mira(x, y); if (!rua || rua.andando) return;
    const folga = 0.5 + this.subiu, cai = (Object.keys(PREDIOS) as Predio[]).map((p) => {
      const [px, pz, py] = PREDIOS[p], cx = new THREE.Box3(new THREE.Vector3(px - rua.longe - 1.2 - folga * 0.4, 0, pz - 1 - folga * 0.4), new THREE.Vector3(px - rua.longe + 1.2 + folga * 0.4, py, pz + 1 + folga * 0.4)), q = r.intersectBox(cx, new THREE.Vector3());
      return { p, d: q ? r.distanceSqToPoint(new THREE.Vector3(px - rua.longe, py / 2, pz)) : 1e9 };
    }).sort((a, b) => a.d - b.d)[0];
    if (cai.d < 1e9) { this.m.som.toque(); this.leva(cai.p); return; }
    if (this.mundo?.pronto) { const q = PASSEIOS.map(({ id, mapa: [X, Z, Y] }) => ({ id, d: Math.sqrt(r.distanceSqToPoint(new THREE.Vector3(X - rua.longe, Y * 0.4, Z))) })).sort((a, b) => a.d - b.d)[0]; if (q.d < 1.6 + this.subiu * 1.4) { this.m.som.toque(); this.passeia(q.id); return; } }
    const c = this.chao(x, y); if (!c) return;
    const k = BAIRROS.findIndex((b) => Math.abs(b.x - rua.longe - c.x) < 4.2);
    if (k < 0 || c.z < -9 || c.z > 4 || k === rua.bairro) return;
    this.m.som.toque(); this.fecha(); rua.vai(k);
  }
  private passeia(id: string): void { const rua = this.m.rua(); if (!rua || rua.andando) return; this.m.passeio(id); }
  private leva(p: Predio): void { const rua = this.m.rua(); if (!rua || rua.andando) return; this.fecha(); rua.segue(p); }

  /* ---------- a câmera ---------- */
  /** Onde fica a câmera da rua, sem zoom. */
  private base(): { alto: number; alvo: THREE.Vector3; inclina: number } { const { l, a } = this.m.medida(); return { alto: Math.max(9.2, 7.2 / (l / a)), alvo: new THREE.Vector3(0, 1.05, 0.2), inclina: 0.52 }; }
  /** Ajeita a câmera para o zoom de agora. Quem chama é a rua (`enquadra`) e o próprio passo. */
  poe(): void {
    const { cam } = this.m, { l, a } = this.m.medida(), m = this.subiu;
    if (this.u > 0.001) {
      const z = Math.exp(this.u), q = 0.5 / z;
      this.c.x = clamp(this.c.x, q, 1 - q); this.c.y = clamp(this.c.y, q, 1 - q);
      // na rua ela é pequena: quem chega perto, chega perto dela
      if (this.naRua) {
        cam.clearViewOffset(); cam.updateMatrixWorld(); const v = this.m.capi.pontoBoca(new THREE.Vector3()).project(cam), k = smoothstep(this.u, 0, 0.4), x = (v.x + 1) / 2, y = (1 - v.y) / 2;
        this.c.x = lerp(this.c.x, clamp(this.c.x, x - 0.5 * q, x + 0.5 * q), k); this.c.y = lerp(this.c.y, clamp(this.c.y, y - 0.1 * q, y + 0.5 * q), k);
      }
      cam.setViewOffset(l, a, (this.c.x - q) * l, (this.c.y - q) * a, l / z, a / z);
    } else if (this.u < -0.001 && !this.naRua) {
      // a lente abre em volta do mesmo meio: a câmera não sai do lugar, então não entra em parede nenhuma
      const z = Math.exp(this.u), q = 0.5 / z, t = TOPO[this.m.onde()]; let y = 0.5; this.c.x = this.c.y = 0.5;
      if (t) { cam.clearViewOffset(); cam.updateMatrixWorld(); y = Math.max(0.5, (1 - new THREE.Vector3(0, t[0], t[1]).project(cam).y) / 2 + q); }
      cam.setViewOffset(l, a, (0.5 - q) * l, (y - q) * a, l / z, a / z);
    } else if (cam.view?.enabled) cam.clearViewOffset();
    if (!this.naRua) { cam.updateProjectionMatrix(); return; }
    const b = this.base(), s = smoothstep(m, 0, 0.45), longe = this.m.rua()!.longe;
    const alto = b.alto * Math.exp(-Math.min(0, this.u)), larga = (alto * l) / a / 2, d = alto / 2 / T;
    // não deixa o dedo levar para fora da ilha
    const folga = Math.max(0, 36 - larga * 0.8); this.p.x = clamp(this.p.x, -4.5 - folga, -4.5 + folga); this.p.z = clamp(this.p.z, -17, 9);
    const alvo = b.alvo.clone().lerp(new THREE.Vector3(this.p.x - longe, 0, this.p.z - 1.4 - m * 4.2), s), inc = this.inclina = lerp(b.inclina, 1.0, smoothstep(m, 0, 0.8));
    this.vista = { x: alvo.x + longe, z: alvo.z, larga, alto, ponto: alto / a };
    cam.near = m > 0 ? Math.max(0.1, d * 0.25) : 0.1; cam.far = m > 0 ? 80 + d * 2.4 : 80;
    const f = this.m.cena.fog as THREE.Fog | null; if (f?.isFog) { f.near = 24 + m * 260 + (d - b.alto / 2 / T); f.far = 60 + m * 700 + (d - b.alto / 2 / T); }
    // chegando perto a câmera não sai do lugar (é só a lente): se uma conversa pegou a câmera, ela fica com a conversa
    if (this.u < 0 || this.ultima.u <= 0) this.m.olha(new THREE.Vector3(alvo.x, alvo.y + Math.sin(inc) * d, alvo.z + Math.cos(inc) * d), alvo);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.mudou = true;
    if (m > 0.02) { if (!this.m.leve()) this.m.sol(Math.max(2.1, Math.min(6.2, (larga * 1.35) / 3.6)), (this.p.x - longe) * s); }
  }
  /** Os nomes em cima dos lugares: de perto, os prédios; do alto, os bairros. */
  private nomeia(): void {
    const { l, a } = this.m.medida(), m = this.subiu, longe = this.m.rua()!.longe, v = new THREE.Vector3(), b = this.camada.getBoundingClientRect();
    const larga = (Math.max(9.2, 7.2 / (l / a)) * Math.exp(-this.u) * l) / a / 2, perto = l / larga > 62; this.camada.classList.toggle('longe', l / larga < 26);
    const poe = (el: HTMLElement, x: number, y: number, z: number, sim: boolean) => { v.set(x - longe, y, z).project(this.m.cam); const px = ((v.x + 1) / 2) * l - b.left, py = ((1 - v.y) / 2) * a; el.classList.toggle('on', sim && px > -20 && px < b.width + 20); el.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%)`; };
    for (const p of Object.keys(PREDIOS) as Predio[]) { const [x, z, y] = PREDIOS[p], el = this.placas.get(`p_${p}`)!; el.classList.toggle('preso', !!trancado(this.m.e, p)); poe(el, x, y + 0.25, z, m > 0.12 && perto); }
    const n = nivel(this.m.e.xp); for (const q of PASSEIOS) { const el = this.placas.get(`i_${q.id}`)!, [X, Z, Y] = q.mapa; el.classList.toggle('preso', !!presoAte(q, n, this.m.e.passeios)); poe(el, X, Y, Z, m > 0.3 && !!this.mundo?.pronto); }
    BAIRROS.forEach((q, k) => { const el = this.placas.get(`b_${k}`)!; el.classList.toggle('aqui', k === this.m.rua()!.bairro); poe(el, q.x, 0, 4.2, m > 0.12 && !perto); });
  }
  private semCeu = false; private deLonge = false; private povo: THREE.Object3D | null = null;
  private classes(): void {
    const q = this.subiu > 0.5; if (q !== this.deLonge) { this.deLonge = q; this.m.pelo(q); this.m.cidade.traverse((o) => { if (o.name === 'mato') o.castShadow = !q; else if (o.name === 'povo') this.povo = o; }); }
    const c = document.body.classList; c.toggle('no-mapa', this.aberto || (this.naRua && this.alvo < -0.05)); c.toggle('no-perto', this.alvo > 0.05); c.toggle('no-longe', this.lenteAberta);
    const longe = Math.abs(this.alvo) > 0.05, abre = longe ? this.alvo < 0 : !this.naRua, img = this.botao.querySelector('img')!, f = `./fotos/${abre ? 'q_pinca2' : 'q_pinca'}.webp`;
    if (img.getAttribute('src') !== f) { img.src = f; }
    const nome = !longe ? (this.naRua ? 'Ver o mapa' : 'Chegar mais perto') : this.lenteAberta ? 'Voltar ao normal' : this.naRua || !this.teto ? 'Voltar para perto dela' : 'Ver o lugar inteiro'; if (this.botao.ariaLabel !== nome) this.botao.setAttribute('aria-label', nome);
  }
  passo(dt: number): void {
    this.t += dt;
    // o mundo de fora vai sendo construído enquanto ela está calma na rua
    if (this.naRua && !this.mundo?.pronto && this.t > 1 && !this.m.rua()!.andando) { if (!this.mundo) { this.mundo = new Mundo(); this.m.cidade.add(this.mundo.grupo); this.pino = pino(); this.pino.visible = false; this.m.cena.add(this.pino); } else if (Math.floor(this.t * 4) !== Math.floor((this.t - dt) * 4) || this.alvo < 0) this.mundo.monta(this.subiu > 0.05); }
    if (!this.pode && this.alvo) { this.fecha(); this.gesto = null; }
    if (this.lenteAberta && !this.dedos.size && (this.quieto += dt) > VOLTA) this.fecha();
    const parado = Math.abs(this.alvo - this.u) < 0.0015;
    if (!this.gesto) {
      if (parado) this.u = this.alvo; else this.u += (this.alvo - this.u) * (1 - Math.exp(-dt * (this.alvo ? 4.2 : 5)));
      if (!this.um && this.aberto && Math.abs(this.p.vx) + Math.abs(this.p.vz) > 0.05) { this.p.x += this.p.vx * dt; this.p.z += this.p.vz * dt; const q = Math.exp(-dt * 4.5); this.p.vx *= q; this.p.vz *= q; }
    }
    if (this.rosto && this.u > 0 && !this.naRua && !this.gesto) { this.noRosto(1 - Math.exp(-dt * 3)); this.poe(); }
    const { u, x, z, longe, a } = this.ultima, ll = this.naRua ? this.m.rua()!.longe : 0, r = this.m.medida().l / this.m.medida().a;
    if (this.u !== u || (this.u && (this.p.x !== x || this.p.z !== z || ll !== longe || r !== a))) { this.poe(); if (this.naRua && !this.subiu) { this.m.volta(); this.m.rua()!.placas(); } }
    this.ultima = { u: this.u, x: this.p.x, z: this.p.z, longe: ll, a: r };
    this.classes();
    if (this.deLonge && this.povo) this.povo.visible = false; // daqui de cima ninguém vê os moradores
    const s = this.subiu;
    // de cima, a chuva e as nuvens de perto viram manchas no meio da ilha; a neve fica no chão
    if (s > 0.12 || this.semCeu) { this.semCeu = s > 0.12; for (const o of this.m.cidade.children) if (o.name === 'clima') o.visible = !this.semCeu; }
    this.mundo?.neva(this.m.neve()); this.mundo?.chove(this.m.chuva(), this.vista); this.mundo?.passo(dt, s);
    if (this.mundo) this.m.cidade.getObjectByName('chao')!.visible = s <= 0.02;
    if (s > 0.02 && this.mudou) { this.mudou = false; this.nomeia(); }
    if (s > 0.02 && !this.m.leve() && (this.sombraT -= dt) <= 0) { this.sombraT = parado && !this.um ? 0.5 : 0.12; this.m.sombra(); }
    if (this.pino) { this.pino.visible = s > 0.3; if (this.pino.visible) { const k = 0.9 + s * 3; this.pino.scale.setScalar(k * smoothstep(s, 0.3, 0.5)); this.pino.position.set(this.m.capi.raiz.position.x, 1.25 + Math.abs(Math.sin(this.t * 2.6)) * 0.22 * k, this.m.capi.raiz.position.z); this.pino.rotation.set(-this.inclina * 0.8, 0, Math.sin(this.t * 1.9) * 0.08); } }
  }
}
/** O alfinete que mostra onde ela está. */
function pino(): THREE.Group {
  const o = new Obra(); o.cor(0xe8443a, 0.35, 'liso', 0.25).torno([[0.001, 0], [0.09, 0.2], [0.24, 0.46], [0.33, 0.7], [0.33, 0.86], [0.25, 1.04], [0.1, 1.13], [0.001, 1.14]], 0, 0, 0, 20).cor(0xffffff, 0.4, 'liso', 0.3).em(0, 0.78, 0.335, () => o.forma(coracao(), 0.05, 0, 0, 0, 0, 0, 0, 0.17, 0.02));
  const g = o.fecha(); g.children[0].castShadow = false; return g;
}
/** A mão de luva fazendo a pinça, para o botão. `abre`: os dedos estão se afastando (chegar perto). */
export function maoPinca(abre = false): THREE.Group {
  const o = new Obra(), b = 0xb47a45, s = 0xc58d56, q = abre ? 0.34 : 0.13;
  o.em(0, 0, 0, () => {
    o.cor(b, 0.75).bola(0.42, 0.18, -0.3, 0, 1, 1.05, 0.72, 0, 0, 0, 22);
    // indicador e polegar
    o.fio([[0.3, -0.05, 0.05], [0.24, 0.38, 0.12], [-0.02, 0.62 + q * 0.1, 0.16], [-0.3 - q * 0.02, 0.44 + q * 0.75, 0.18]], 0.165, 22).bola(0.167, -0.3 - q * 0.02, 0.44 + q * 0.75, 0.18, 1, 1, 1, 0, 0, 0, 16);
    o.fio([[0, -0.4, 0.12], [-0.28, -0.26, 0.2], [-0.42, -0.02, 0.22], [-0.42 - q * 0.3, 0.26 - q * 0.55, 0.22]], 0.17, 20).bola(0.172, -0.42 - q * 0.3, 0.26 - q * 0.55, 0.22, 1, 1, 1, 0, 0, 0, 16);
    // os outros dedos dobrados e o punho
    for (let i = 0; i < 3; i++) o.cor(i % 2 ? s : b, 0.75).bola(0.15, 0.44 - i * 0.02, -0.02 - i * 0.2, 0.14, 1.2, 0.85, 1.1, 0, 0, -0.2, 14);
    o.cor(0x4f9bc9, 0.8, 'pano').tubo(0.33, 0.36, 0.2, 0.32, -0.86, -0.02, 0, 0, 0.28, 20).cor(0xf6cf4f, 0.7).aro(0.35, 0.05, 0.345, -0.66, -0.02, Math.PI / 2, 0.28, 0, 6.2832, 24);
  }, 0, 1);
  // as setinhas
  o.cor(0xf0563f, 0.55, 'liso', 0.15);
  const seta = (x: number, y: number, r: number) => { const f = new THREE.Shape(); f.moveTo(0, 0.2); f.lineTo(0.17, 0); f.lineTo(0.07, 0); f.lineTo(0.07, -0.17); f.lineTo(-0.07, -0.17); f.lineTo(-0.07, 0); f.lineTo(-0.17, 0); f.closePath(); o.forma(f, 0.06, x, y, 0.3, 0, 0, r, 1.15, 0.02); };
  if (abre) { seta(-0.62, 0.86, 0.6); seta(-0.8, -0.3, 2.3); } else { seta(-0.62, 0.86, 3.6); seta(-0.86, -0.12, -0.95); }
  return o.fecha();
}
