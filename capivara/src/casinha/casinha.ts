/** A casinha vista de cima, sem telhado: a criança escolhe um cômodo, a câmera desce e ela muda parede, piso, móveis e quadros. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import './casinha.css';
import type { Capivara } from '../capivara';
import { modelo, sombreia, type Cenario, type Lugar } from '../cenarios';
import { CASAS, PAREDES, TELHADOS, type Comodo, type Estado, type NomeComodo } from '../dados';
import { Obra, tempo } from '../festas/obra';
import { folha, flor } from '../festas/pecas';
import { festaAtual } from '../festas/temas';
import { I } from '../icones';
import type { Som } from '../som';
import { conviteLar } from '../lar/lar';
import { mora } from '../lar/dados';
import { arranja, canto, CANTOS, desarranja, quadro, QUADROS } from './arranjo';
import { COMODOS, TINTAS, alvoDe, alvos, corOriginal, padrao, pintaComodo, pintaMoveis, type Alvo, type Movel } from './cores';
import { CERCAS, JANELAS, JARDINS, PORTAS, cerca, jardim } from './fora';
import { PAPEIS, PISOS, figura, papel, piso, textura, type Papel } from './papeis';

export interface Obras {
  cena: THREE.Scene; cam: THREE.PerspectiveCamera; rend: THREE.WebGLRenderer; sol: THREE.DirectionalLight; tela: HTMLCanvasElement; cenarios: Record<Lugar, Cenario>; capi: Capivara; e: Estado; som: Som; fotos: Record<string, string>;
  fala(id: string): unknown; aviso(t: string): void; olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; faisca(p: THREE.Vector3): void; salva(): void; pinta(): void; enquadra(): void; /** Esconde o carro. */ some(sim: boolean): void;
  /** Pinta a casa por fora e a parede da cozinha que acompanha. */ trocaCasa(): void;
  /** A casa sozinha na rua, sem placas nem carro. */ soCasa(sim: boolean): void;
}
type Onde = 'fora' | 'cima' | NomeComodo;
type Aba = 'parede' | 'piso' | 'moveis' | 'quadro' | 'canto';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const suave = (k: number) => k * k * (3 - 2 * k);
/** Medidas da casinha: cada cômodo vai de -L a L, do fundo F até a frente D. */
const [L, F, D, H] = [2.75, -2.7, 1.75, 3.95];
const POS: Record<NomeComodo | 'jardim', [number, number]> = { banho: [-2.95, -3.95], quarto: [2.95, -3.95], cozinha: [-2.95, 2], jardim: [2.95, 2] };
const PEDACOS = ['banho', 'quarto', 'cozinha', 'jardim'] as const;
type Pedaco = (typeof PEDACOS)[number];
const NOME: Record<Pedaco, string> = { banho: 'Banho', quarto: 'Quarto', cozinha: 'Cozinha', jardim: 'Por fora' };
const pega = ({ left, right, top, bottom, far }: THREE.OrthographicCamera) => ({ left, right, top, bottom, far });
const esc = (t: string) => t.replace(/"/g, '&quot;');

export class Casinha {
  aberta = false;
  private onde: Onde = 'fora';
  private aba: Aba = 'parede';
  private movel = '';
  private g: THREE.Group | null = null;
  private pecas = {} as Record<Pedaco, THREE.Group>;
  private alto: Record<Pedaco, number> = { banho: 1, quarto: 1, cozinha: 1, jardim: 1 };
  private telhado: THREE.Object3D | null = null;
  private tampa = 0;
  private arranjos = new Map<NomeComodo, { g: THREE.Group; k: string }>();
  private pulos: { o: THREE.Object3D; t: number; s: THREE.Vector3; y: number }[] = [];
  private raio = new THREE.Raycaster();
  private fim: (dentro: boolean, quieto?: boolean) => void = () => {};
  /** Mexeu em algum cômodo desta vez? */
  private mexeu = false;
  private festa = festaAtual();
  /** Papel ou piso que ela está provando, mas ainda não comprou. */
  private prova: { campo: 'parede' | 'piso'; id: string; antes: string | undefined } | null = null;
  private miniaturas = new Map<string, string>();
  private rosto = 0;
  /** Como a rua estava antes de entrar, para voltar igualzinha. */
  private antes: { fundo: THREE.Scene['background']; nevoa: THREE.Scene['fog']; sol: THREE.Vector3; sombra: object; pos: THREE.Vector3; giro: THREE.Euler; tam: number } | null = null;

  constructor(private m: Obras) {}

  private get casa() { return this.m.e.casa; }
  private de(c: NomeComodo): Comodo { const t = (this.casa.comodos ??= {}); return (t[c] ??= {}); }

  /* ---------- nos cômodos de verdade ---------- */
  /** Passa tudo o que está guardado para os cômodos do jogo. */
  aplica(): void { for (const { id } of COMODOS) this.aplicaUm(id); }
  private aplicaUm(c: NomeComodo): Promise<unknown> {
    const [q, g] = [this.casa.comodos?.[c] ?? {}, this.m.cenarios[c].grupo];
    const k = JSON.stringify([q.quadro, q.canto, !!q.cores?.['janela.cortina']]), a = this.arranjos.get(c);
    if (a?.k !== k) {
      if (a) desarranja(a.g);
      const n = arranja(c, q);
      g.add(n);
      this.arranjos.set(c, { g: n, k });
      this.convive();
    }
    return pintaComodo(g, c, q);
  }
  /** Em dia de festa o enfeite de chão e o quadro que ficariam atrás da decoração descansam. */
  convive(): void {
    const f = !!festaAtual();
    for (const [c, { g }] of this.arranjos) for (const o of g.children) o.visible = !(f && ((o.name === 'canto' && c === 'quarto') || (o.name === 'quadro' && c === 'banho')));
  }

  /* ---------- abrir e fechar ---------- */
  abre(fim: (dentro: boolean, quieto?: boolean) => void): void {
    this.fim = fim;
    this.mexeu = false;
    this.onde = 'fora';
    this.m.soCasa(true);
    this.painelFora();
  }
  private entraNaCasa(): void {
    const { cena, cenarios, capi } = this.m;
    this.aberta = true;
    this.onde = 'cima';
    this.m.some(true);
    const s = this.m.sol, r = capi.raiz;
    this.antes = { fundo: cena.background, nevoa: cena.fog, sol: s.position.clone(), sombra: { ...pega(s.shadow.camera) }, pos: r.position.clone(), giro: r.rotation.clone(), tam: r.scale.x };
    document.body.classList.add('nacasinha');
    cenarios.vila.grupo.visible = false;
    cena.fog = null;
    cena.background = new THREE.Color(0xbfe4f6);
    this.monta();
    capi.raiz.scale.setScalar(1);
    capi.assento.set(0, 0, 0);
    this.poeCapi();
    this.tampa = 1;
    this.m.som.vento(0.7);
    this.painelCima();
    this.enquadra();
    void this.m.fala('casa_dentro');
  }
  private saiDaCasa(): void {
    const { sol, cenarios, cena, capi } = this.m, a = this.antes!;
    this.larga();
    this.aberta = false;
    this.desmonta();
    [cena.background, cena.fog] = [a.fundo, a.nevoa];
    sol.target.position.set(0, 0.8, 0);
    sol.position.copy(a.sol);
    Object.assign(sol.shadow.camera, a.sombra);
    sol.shadow.camera.updateProjectionMatrix();
    capi.raiz.position.copy(a.pos);
    capi.raiz.rotation.copy(a.giro);
    capi.raiz.scale.setScalar(a.tam);
    cenarios.vila.grupo.visible = true;
    document.body.classList.remove('nacasinha');
    this.m.some(false);
    document.querySelector('#comodos')?.remove();
  }
  /** Fecha tudo na hora (trocou de lugar no meio). */
  fecha(): void {
    if (this.aberta) this.saiDaCasa();
    this.onde = 'fora';
    const j = document.querySelector('#janela.obra');
    if (j) { j.className = ''; j.innerHTML = ''; }
  }
  private pronto(quieto = false): void {
    if (this.aberta) this.saiDaCasa();
    this.m.soCasa(false);
    this.m.salva();
    this.fim(this.mexeu, quieto);
  }
  /** Vai para outra tela sem festa (o painel das casas). */
  deixa(): void { if (document.querySelector('#janela.obra')) this.pronto(true); }

  /* ---------- a maquete ---------- */
  private monta(): void {
    const g = (this.g = new THREE.Group());
    const fora = PAREDES.find((x) => x.id === this.casa.parede)?.tom ?? PAREDES[0].tom;
    for (const { id: c } of COMODOS) {
      const p = new THREE.Group(), real = this.m.cenarios[c].grupo;
      const o = new Obra();
      o.cor(fora, 0.9).cubo(2 * L + 0.4, H, 0.2, 0, 0, F - 0.12, 0, 0, 0, 0.01);
      for (const l of [-1, 1]) o.cubo(0.2, H, D - F, l * (L + 0.12), 0, (D + F) / 2, 0, 0, 0, 0.01);
      o.cubo(2 * L + 0.4, 0.3, 0.16, 0, -0.24, D + 0.08, 0, 0, 0, 0.02);
      o.cor(0xfffaf0, 0.8).cubo(2 * L + 0.46, 0.07, 0.27, 0, H, F - 0.1, 0, 0, 0, 0.02);
      for (const l of [-1, 1]) o.cubo(0.27, 0.07, D - F + 0.06, l * (L + 0.1), H, (D + F) / 2, 0, 0, 0, 0.02);
      o.cor(0xffffff, 0.75).cubo(2 * L, 0.22, 0.06, 0, 0, F + 0.03, 0, 0, 0, 0.01);
      for (const l of [-1, 1]) o.cubo(0.06, 0.22, D - F, l * (L - 0.03), 0, (D + F) / 2, 0, 0, 0, 0.01);
      const casca = o.fecha();
      casca.name = 'casca';
      casca.children[0].castShadow = false; // sem o risco da parede no meio do quarto
      p.add(casca);
      // parede e piso com a textura na mesma medida do cômodo de verdade
      const plano = (w: number, h: number, u0: number) => { const q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w + u0, uv.getY(i) * h); return q; };
      const fundo = plano(D - F, H, 0);
      const pg = mergeGeometries([plano(2 * L, H, D - F).translate(0, H / 2, F), fundo.clone().rotateY(Math.PI / 2).translate(-L, H / 2, (D + F) / 2), plano(D - F, H, D - F + 2 * L).rotateY(-Math.PI / 2).translate(L, H / 2, (D + F) / 2)])!;
      const pa = new THREE.Mesh(pg, sombreia(new THREE.MeshStandardMaterial({ roughness: 1 }), 'parede'));
      const pi = new THREE.Mesh(plano(2 * L, D - F, 0).rotateX(-Math.PI / 2).translate(0, 0, (D + F) / 2), sombreia(new THREE.MeshStandardMaterial({ roughness: 0.85 }), 'chao'));
      [pa.name, pi.name] = ['parede', 'piso'];
      pa.receiveShadow = pi.receiveShadow = true;
      p.add(pa, pi);
      for (const x of real.children.slice(3)) {
        if (!x.visible || (x as THREE.Light).isLight || ['festa', 'arranjo', 'clima'].includes(x.name) || x.position.x > 3) continue;
        p.add(x.clone());
      }
      p.position.set(POS[c][0], 0, POS[c][1]);
      p.name = c;
      g.add(p);
      this.pecas[c] = p;
      this.vesteMini(c);
    }
    this.montaJardim(g);
    // o telhado chega fechado e sobe
    const t = new Obra(), tom = TELHADOS.find((x) => x.id === this.casa.telhado)?.tom ?? TELHADOS[0].tom;
    const s = new THREE.Shape([new THREE.Vector2(-6.4, 0), new THREE.Vector2(6.4, 0), new THREE.Vector2(0, 3.4)]);
    t.cor(tom, 0.8).forma(s, 11.4, 0, H + 0.05, -1.45, 0, 0, 0, 1, 0.12, 1).cor(0xd8c8b4, 0.95, 'pedra').cubo(1, 2.3, 1, 3, H + 1, -3.4);
    this.telhado = t.fecha();
    g.add(this.telhado);
    this.m.cena.add(g);
    for (const p of PEDACOS) this.alto[p] = 1;
  }
  private montaJardim(g: THREE.Group): void {
    const j = new THREE.Group(), o = new Obra();
    // base da casa, corredor com passadeira e o quintalzinho
    const b = new Obra();
    b.cor(0xe9dcc6, 0.95, 'pedra').cubo(12.1, 0.14, 6.3, 0, -0.16, -3.82, 0, 0, 0, 0.05).cubo(6.05, 0.14, 4.9, -2.98, -0.16, 1.62, 0, 0, 0, 0.05).cor(0xc58d55, 0.8, 'madeira');
    for (let i = 0; i < 24; i++) b.varia(0.05).cubo(0.485, 0.03, 1.5, -5.6 + i * 0.487, -0.03, -1.55, 0, 0, 0, 0.008);
    b.cor(0xe39a86, 0.95, 'pano').cubo(8.6, 0.03, 0.78, 0, 0, -1.6, 0, 0, 0, 0.01).cor(0xfdf0dc, 0.95, 'pano').cubo(8.3, 0.034, 0.06, 0, 0, -1.33, 0, 0, 0, 0.005).cubo(8.3, 0.034, 0.06, 0, 0, -1.87, 0, 0, 0, 0.005);
    const base = b.fecha();
    base.name = 'base';
    g.add(base);
    o.cor(0xd9cdbb, 0.95, 'pedra');
    for (let i = 0; i < 5; i++) o.varia(0.05).tubo(0.36, 0.38, 0.05, -1.5 + i * 0.62, 0, 1.15 - Math.sin(i * 0.9) * 0.5, 0, i, 0, 9);
    if (this.casa.jardim) o.em(1.35, 0, -0.2, () => jardim(o, this.casa.jardim!, 1.9));
    if (this.casa.cerca) cerca(o, this.casa.cerca, [[2.62, -2.4], [2.62, 1.6], [-0.4, 1.6]], 1.9);
    for (let i = 0; i < 9; i++) { const [x, z] = [o.s(-2.3, 2.2), o.s(0.4, 1.3)]; folha(o, x, 0, z, 0.2, 0.4); flor(o, x, 0.2, z, 0.11, [0xf4a3b5, 0xffffff, 0xf4c95e][i % 3], i % 3 === 2 ? 0xa8642c : 0xf6cf57, 6, -1.1); }
    j.add(o.fecha(), modelo('n_tree_a', 0.42, 1.7, 0, -1.7, 1));
    j.position.set(POS.jardim[0], 0, POS.jardim[1]);
    j.name = 'jardim';
    g.add(j);
    this.pecas.jardim = j;
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x79b84c, roughness: 1 }));
    gr.rotation.x = -Math.PI / 2;
    gr.position.set(0, -0.12, 0);
    gr.receiveShadow = true;
    void textura(piso('grama')!, 120, 120).then((t) => { const mt = gr.material as THREE.MeshStandardMaterial; mt.map = t; mt.color.set(0xffffff); mt.needsUpdate = true; });
    g.add(gr);
    ([['tree_b', 0.6, -8.6, -5.5], ['tree_a', 0.62, 8.8, -6], ['bush_a', 0.55, -7.4, -1], ['bush_b', 0.6, 7.5, -1.6], ['bush_a', 0.5, -7.2, 3.6], ['pine_a', 0.7, -5.2, -10.5], ['tree_c', 0.66, 4.4, -11], ['bush_b', 0.5, 7.4, 4.6], ['tree_d', 0.6, 0.2, -11.8]] as [string, number, number, number][]).forEach(([n, s, x, z], i) => g.add(modelo(`n_${n}`, s, x, -0.1, z, i)));
  }
  private desmonta(): void {
    const g = this.g;
    if (!g) return;
    // o que é só da maquete vai embora; móveis dividem a geometria com o jogo
    g.traverse((o) => { if (o.name === 'obra' && !o.parent?.parent?.name.match(/^(quadro|canto|arranjo)$/) && !this.ehArranjo(o)) (o as THREE.Mesh).geometry.dispose(); if (['parede', 'piso'].includes(o.name)) { (o as THREE.Mesh).geometry.dispose(); ((o as THREE.Mesh).material as THREE.Material).dispose(); } });
    g.removeFromParent();
    this.g = this.telhado = null;
    this.pulos = [];
  }
  private ehArranjo(o: THREE.Object3D): boolean { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.name === 'arranjo') return true; return false; }

  /** Passa as escolhas do cômodo de verdade para a miniatura. */
  private vesteMini(c: NomeComodo): void {
    const p = this.pecas[c], q = this.de(c), u = padrao(this.m.cenarios[c].grupo);
    p.getObjectByName('arranjo')?.removeFromParent();
    const a = this.arranjos.get(c);
    if (a) { const n = a.g.clone(); n.children.forEach((x) => { x.visible = true; }); p.add(n); }
    for (const [nome, id, lista, w, h, padr] of [['parede', q.parede, PAPEIS, 14, 8, u.parede], ['piso', q.piso, PISOS, 14, 15, u.piso]] as [string, string | undefined, Papel[], number, number, THREE.Texture][]) {
      const mt = (p.getObjectByName(nome) as THREE.Mesh).material as THREE.MeshStandardMaterial;
      const poe = (t: THREE.Texture) => { const novo = !mt.map; mt.map = t; if (novo) mt.needsUpdate = true; };
      const x = lista.find((k) => k.id === id);
      if (x) void textura(x, 1, 1).then((t) => { if (this.de(c)[nome as 'parede' | 'piso'] === id) poe(t); });
      else { const t = padr.clone(); t.repeat.set(padr.repeat.x / w, padr.repeat.y / h); poe(t); }
    }
    pintaMoveis(p, c, q.cores);
  }
  private mudou(c: NomeComodo, onde?: THREE.Object3D | null): void {
    this.mexeu = true;
    void this.aplicaUm(c);
    this.vesteMini(c);
    if (onde) this.pula(onde);
    this.contente();
  }
  /** Ela fica feliz de vez em quando, sem repetir a cada toque. */
  private contente(): void {
    const agora = performance.now();
    if (agora - this.rosto < 5200 || this.m.capi.ocupada) return;
    this.rosto = agora;
    this.m.capi.agir('palmas');
  }
  private pula(o: THREE.Object3D): void {
    const a = this.pulos.find((x) => x.o === o);
    if (a) a.t = 0; else this.pulos.push({ o, t: 0, s: o.scale.clone(), y: o.position.y });
    const c = new THREE.Box3().setFromObject(o), t = c.getSize(V());
    if (!c.isEmpty()) for (let i = 0; i < 9; i++) this.m.faisca(V(c.min.x + Math.random() * t.x, c.min.y + (0.4 + Math.random() * 0.6) * t.y, c.max.z + 0.1));
  }
  private poeCapi(): void {
    const { capi } = this.m;
    capi.raiz.visible = true;
    if (this.onde === 'cima') { capi.raiz.position.set(POS.jardim[0] - 1.0, 0, POS.jardim[1] + 0.35); capi.raiz.rotation.set(0, 0.15, 0); capi.raiz.scale.setScalar(1); } else if (this.onde !== 'fora') {
      const [x, z] = POS[this.onde];
      capi.raiz.position.set(x + (this.onde === 'quarto' ? -0.35 : -1.9), 0, z + (this.onde === 'quarto' ? 0.75 : 1.05));
      capi.raiz.rotation.set(0, this.onde === 'quarto' ? 0.1 : 0.35, 0);
      capi.raiz.scale.setScalar(this.onde === 'quarto' ? 0.8 : 0.72);
    }
  }

  /* ---------- câmera ---------- */
  /** Encaixa uma caixa no espaço livre da tela, entre o alto e o painel. */
  private encaixa(a: THREE.Vector3, b: THREE.Vector3, inclina: number, seg: number, folga = 1.03): void {
    const { cam, tela } = this.m;
    const [W, A] = [tela.clientWidth, tela.clientHeight];
    const q = document.querySelector<HTMLElement>('#janela .cartao'), painel = q ? A - q.offsetHeight - 8 : A * 0.7;
    // deitado, o painel fica à direita e a casa à esquerda
    const deitado = W > A && A < 500, larga = deitado && q ? (W - q.offsetWidth - 12) / W : 1;
    const [topo, base] = [14, deitado ? A - 10 : Math.max(A * 0.32, painel - 8)];
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), asp = W / A;
    const dir = V(0, Math.sin(inclina), Math.cos(inclina)), cima = V(0, Math.cos(inclina), -Math.sin(inclina));
    const meio = a.clone().add(b).multiplyScalar(0.5);
    const cantos = Array.from({ length: 8 }, (_, i) => V(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z).sub(meio));
    let [d, sobe] = [20, 0];
    for (let i = 0; i < 8; i++) {
      let [x0, y0, y1] = [0, 9, -9];
      for (const c of cantos) { const f = d - c.dot(dir), y = (c.dot(cima) - sobe) / f / t; x0 = Math.max(x0, Math.abs(c.x) / f / t / asp); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const altura = ((base - topo) / A) * 2;
      d *= Math.max(x0 / larga, (y1 - y0) / altura) * folga;
      sobe += ((y0 + y1) / 2 - (1 - (topo + base) / A)) * d * t;
    }
    const alvo = meio.addScaledVector(cima, sobe).add(V((1 - larga) * d * t * asp));
    this.m.olha(alvo.clone().addScaledVector(dir, d), alvo, seg);
    cam.updateProjectionMatrix();
    this.ilumina(this.onde === 'cima' ? 2.35 : 1.12);
  }
  private ilumina(k: number): void {
    const { sol } = this.m, c = this.onde === 'cima' || this.onde === 'fora' ? V(0, 1, -1.2) : V(POS[this.onde][0], 0.9, POS[this.onde][1] - 0.4);
    sol.target.position.copy(c);
    sol.position.set(-2.2 * k, 6.4 * k, 4.4 * k).add(c);
    Object.assign(sol.shadow.camera, { left: -3.6 * k, right: 3.6 * k, top: 3.8 * k, bottom: -3.4 * k, far: 18 * k });
    sol.shadow.camera.updateProjectionMatrix();
    sol.target.updateMatrixWorld();
  }
  enquadra(seg = 0): void {
    if (this.onde === 'cima') this.encaixa(V(-6, 0, -6.9), V(6, 3.2, 4), 1.13, seg);
    else if (this.onde !== 'fora') { const [x, z] = POS[this.onde]; this.encaixa(V(x - L + 0.12, 0, z + F), V(x + L - 0.12, H - 0.1, z + D), 0.44, seg); }
  }
  /** A câmera desce até o cômodo; os outros se abaixam para não ficar na frente. */
  private entra(c: NomeComodo): void {
    this.onde = c;
    this.aba = 'parede';
    this.movel = alvos(c)[0].k;
    this.m.som.toque();
    this.m.som.fx('mole1', 0.2, 0.9);
    this.poeCapi();
    this.painelComodo();
    this.enquadra(0.9);
    void this.m.fala('casa_comodo');
  }
  private sobe(): void {
    this.larga();
    this.onde = 'cima';
    this.m.som.toque();
    this.poeCapi();
    this.painelCima();
    this.enquadra(0.9);
  }

  /* ---------- a cada quadro ---------- */
  passo(dt: number): void {
    if (this.festa !== festaAtual()) { this.festa = festaAtual(); this.convive(); }
    if (!this.aberta) return;
    for (const p of PEDACOS) {
      const vai = this.onde === 'cima' || this.onde === p ? 1 : 0, a = this.alto[p];
      this.alto[p] = vai > a ? Math.min(1, a + dt * 2.2) : Math.max(0, a - dt * 2.8);
      const o = this.pecas[p];
      o.visible = this.alto[p] > 0.01;
      o.scale.y = Math.max(0.01, suave(this.alto[p]));
    }
    if (this.telhado && this.tampa > 0) {
      this.tampa = Math.max(0, this.tampa - dt / 1.25);
      const k = 1 - this.tampa, s = suave(Math.min(1, k * 1.05));
      this.telhado.position.set(0, s * 15 + (k < 0.12 ? Math.sin(k * 60) * 0.05 : 0), -s * 7);
      this.telhado.rotation.x = -s * 0.5;
      if (!this.tampa) { this.telhado.visible = false; }
    }
    this.pulos = this.pulos.filter((p) => {
      p.t = Math.min(1, p.t + dt / 0.5);
      const e = Math.sin(p.t * Math.PI * 2.5) * (1 - p.t) * 0.09;
      p.o.scale.set(p.s.x * (1 - e * 0.6), p.s.y * (1 + e), p.s.z * (1 - e * 0.6));
      if (p.t < 1) return true;
      p.o.scale.copy(p.s);
      return false;
    });
    this.placas();
  }
  /** Os nomes flutuam em cima de cada cômodo. */
  private placas(): void {
    const n = document.querySelector<HTMLElement>('#comodos');
    if (!n) return;
    const { cam, tela } = this.m, v = V();
    cam.updateMatrixWorld();
    n.classList.toggle('on', this.onde === 'cima' && this.tampa < 0.35);
    n.querySelectorAll<HTMLElement>('button').forEach((b) => {
      const p = b.dataset.comodo as Pedaco;
      v.set(POS[p][0], 0.1, POS[p][1] + (p === 'jardim' ? 1.75 : 1.5)).project(cam);
      b.style.transform = `translate(${((v.x + 1) / 2) * tela.clientWidth}px, ${((1 - v.y) / 2) * tela.clientHeight}px) translate(-50%, -50%)`;
    });
  }

  /* ---------- toque ---------- */
  toca(raio: THREE.Ray): void {
    if (!this.aberta || !this.g || this.tampa > 0.3) return;
    this.raio.ray.copy(raio);
    const l = this.raio.intersectObject(this.g, true).filter((h) => { for (let q: THREE.Object3D | null = h.object; q; q = q.parent) if (!q.visible) return false; return true; });
    if (this.onde === 'cima') {
      const p = l.length ? PEDACOS.find((x) => Math.abs(l[0].point.x - POS[x][0]) < 3.05 && l[0].point.z > POS[x][1] + F - 0.4 && l[0].point.z < POS[x][1] + D + 0.3) : undefined;
      if (p === 'jardim') this.vaiFora(); else if (p) this.entra(p);
      return;
    }
    if (this.onde === 'fora') return;
    const c = this.onde;
    for (const h of l) {
      if (h.object.name === 'obra' && h.object.parent?.name === 'casca') continue;
      for (let q: THREE.Object3D | null = h.object; q; q = q.parent) {
        if (q.name === 'quadro' || q.name === 'canto') { this.pula(q); this.muda(q.name); return; }
        if (q.name === 'parede' || q.name === 'piso') { this.muda(q.name); return; }
      }
      const a = alvoDe(h.object, c);
      if (a) { this.escolhe(a); return; }
    }
  }
  private muda(a: Aba): void { if (this.aba !== a) this.larga(); this.aba = a; this.m.som.toque(); this.painelComodo(); }
  private escolhe(a: Alvo): void {
    this.larga();
    this.aba = 'moveis';
    this.movel = a.k;
    this.m.som.toque();
    const o = this.peca(a.mv);
    if (o) this.pula(o);
    this.painelComodo();
  }
  private peca(mv: Movel): THREE.Object3D | null {
    const p = this.pecas[this.onde as NomeComodo];
    for (const n of mv.nos) { if (n === 'cortina' || n === 'caixilho') continue; const o = p.getObjectByName(n); if (o) return n === 'vidro' || o.parent === p ? o : o.parent; }
    return null;
  }
  /** Desiste do que estava só provando. */
  private larga(): void {
    const p = this.prova;
    if (!p || this.onde === 'cima' || this.onde === 'fora') { this.prova = null; return; }
    this.de(this.onde)[p.campo] = p.antes;
    this.prova = null;
    this.mudou(this.onde);
  }

  /* ---------- painéis ---------- */
  private janela(classe: string, html: string): HTMLElement {
    const j = document.querySelector<HTMLElement>('#janela')!;
    const novo = !j.classList.contains(classe.split(' ').pop()!);
    j.className = `on inicio obra ${classe}`;
    const onde = [...j.querySelectorAll<HTMLElement>('[data-rola]')].map((x) => [x.dataset.rola, x.scrollLeft] as const), y = j.querySelector('.rola')?.scrollTop ?? 0;
    j.innerHTML = `<div class="cartao ${novo ? '' : 'parado'}">${html}</div>`;
    if (!novo) { const r0 = j.querySelector('.rola'); if (r0) r0.scrollTop = y; for (const [k, x] of onde) { const r = j.querySelector(`[data-rola="${k}"]`); if (r) r.scrollLeft = x; } }
    return j;
  }
  private lados = (dentro: boolean) => `<div class="lados"><button data-lado="fora" aria-pressed="${!dentro}"><img src="./arte/i/vila.webp" alt=""><b>Por fora</b></button><button data-lado="dentro" aria-pressed="${dentro}"><img src="./arte/i/quarto.webp" alt=""><b>Por dentro</b></button></div>`;
  private ligaLados(j: HTMLElement): void {
    j.querySelectorAll<HTMLElement>('[data-lado]').forEach((b) => { b.onclick = () => { this.m.som.toque(); if (b.dataset.lado === 'dentro') { if (!this.aberta) this.entraNaCasa(); } else if (this.aberta) this.vaiFora(); }; });
    j.querySelector<HTMLElement>('#b-pronta')!.onclick = () => this.pronto();
  }
  private vaiFora(): void {
    if (this.aberta) this.saiDaCasa();
    this.onde = 'fora';
    this.m.soCasa(true);
    this.painelFora();
    this.m.enquadra();
  }
  painelFora(): void {
    const c = this.casa, { fotos } = this.m;
    const bolas = (campo: string, l: { id: string; nome: string; tom: string }[], atual: string) => `<div class="bolas" data-rola="${campo}">${l.map((x) => `<button data-${campo}="${x.id}" class="${atual === x.id ? 'ativo' : ''}" aria-label="${x.nome}"><i style="--c:${x.tom}"></i></button>`).join('')}</div>`;
    const figs = (campo: string, l: { id: string; nome: string }[], atual: string) => `<div class="figuras" data-rola="${campo}">${l.map((x) => `<button data-${campo}="${x.id}" class="${atual === x.id ? 'ativo' : ''}"><img src="${this.foto(campo, x.id)}" alt=""><span>${x.nome}</span></button>`).join('')}</div>`;
    const j = this.janela('casinha porfora', `${this.lados(false)}<div class="rola">${conviteLar(this.m.e)}<div class="modelos"${mora(c) === 'cidade' ? '' : ' hidden'}>${CASAS.map((x) => `<button data-modelo="${x.id}" class="${c.modelo === x.id ? 'ativo' : ''}"><img src="${fotos[`casa_${x.id}`]}" alt=""><span>${x.nome}</span></button>`).join('')}</div><h3>Parede</h3>${bolas('parede', PAREDES, c.parede)}<h3>Telhado</h3>${bolas('telhado', TELHADOS, c.telhado)}<h3>Porta</h3>${bolas('porta', PORTAS.map((x) => (x.id || !['casinha', 'sobrado'].includes(c.modelo) ? x : { ...x, tom: TELHADOS.find((t) => t.id === c.telhado)?.tom ?? x.tom })), c.porta ?? '')}${mora(c) === 'cidade' ? `<h3>Janelas</h3>${bolas('janela', JANELAS, c.janela ?? '')}` : ''}<h3>Cerca</h3>${figs('cerca', CERCAS, c.cerca ?? '')}<h3>Jardim</h3>${figs('jardim', JARDINS, c.jardim ?? '')}</div><button class="acao verde" id="b-pronta"><span>Pronto</span></button>`);
    for (const k of ['modelo', 'parede', 'telhado', 'porta', 'janela', 'cerca', 'jardim'] as const) j.querySelectorAll<HTMLElement>(`[data-${k}]`).forEach((b) => { b.onclick = () => { c[k] = b.dataset[k]!; this.m.som.toque(); this.m.trocaCasa(); for (let i = 0; i < 8; i++) this.m.faisca(V(-1.72 + (Math.random() - 0.5) * 1.8, 0.4 + Math.random() * 1.3, 1.1)); this.painelFora(); }; });
    this.ligaLados(j);
  }
  private painelCima(): void {
    const j = this.janela('casinha decima', `${this.lados(true)}<p>Toque num cômodo para arrumar</p><button class="acao verde" id="b-pronta"><span>Pronto</span></button>`);
    this.ligaLados(j);
    if (!document.querySelector('#comodos')) {
      const n = document.createElement('div');
      n.id = 'comodos';
      n.innerHTML = PEDACOS.map((p) => `<button data-comodo="${p}">${NOME[p]}</button>`).join('');
      document.body.append(n);
      n.querySelectorAll<HTMLElement>('button').forEach((b) => { b.onclick = () => { const p = b.dataset.comodo as Pedaco; if (p === 'jardim') this.vaiFora(); else this.entra(p); }; });
    }
  }
  private painelComodo(): void {
    const c = this.onde as NomeComodo, q = this.de(c), { e } = this.m, tenho = this.casa.tenho ?? [];
    const tem = (id: string) => (id ? 'ativo' : '');
    const lista = (campo: 'parede' | 'piso', l: Papel[]) => `<div class="papeis" data-rola="${campo}"><button data-${campo}="" class="${tem(q[campo] ? '' : 's')}" aria-label="De sempre"><i class="nascenca" style="background-image:url(${this.nascenca(c, campo)})"></i></button>${l.map((p) => `<button data-${campo}="${p.id}" class="${tem(q[campo] === p.id ? 's' : '')}" aria-label="${p.nome}"><i style="background-image:url(${figura(p)})"></i>${p.preco && !tenho.includes(p.id) ? `<em>${I.moeda}${p.preco}</em>` : ''}</button>`).join('')}</div>`;
    const figs = (campo: 'quadro' | 'canto', l: { id: string; nome: string }[]) => `<div class="figuras" data-rola="${campo}">${l.map((x) => `<button data-${campo}="${x.id}" class="${tem((q[campo] ?? '') === x.id ? 's' : '')}"><img src="${this.foto(campo, x.id)}" alt=""><span>${x.nome}</span></button>`).join('')}</div>`;
    const todos = alvos(c), al = todos.find((x) => x.k === this.movel) ?? todos[0], cor = q.cores?.[al.k];
    const corpo = this.aba === 'parede' ? lista('parede', PAPEIS) : this.aba === 'piso' ? lista('piso', PISOS) : this.aba === 'quadro' ? figs('quadro', QUADROS) : this.aba === 'canto' ? figs('canto', CANTOS)
      : `<div class="figuras moveis" data-rola="moveis">${todos.map((x) => `<button data-movel="${x.k}" class="${tem(x === al ? 's' : '')}"><img src="${this.fotoMovel(c, x.mv)}" alt=""><span>${x.nome}</span></button>`).join('')}</div><div class="bolas" data-rola="${al.k}"><button data-tinta="" class="${tem(cor ? '' : 's')}" aria-label="${al.p.some ? 'Sem' : 'Como era'}"><i class="${al.p.some ? 'sem' : 'volta'}" style="--c:${al.p.some ? '#efe3cf' : corOriginal(this.m.cenarios[c].grupo, al.mv, al.p)}"></i></button>${TINTAS.map((t) => `<button data-tinta="${t.id}" class="${tem(cor === t.id ? 's' : '')}" aria-label="${t.nome}"><i style="--c:${t.tom}"></i></button>`).join('')}</div>`;
    const provando = this.prova && (this.prova.campo === 'parede' ? papel(this.prova.id) : piso(this.prova.id));
    const abas: [Aba, string, string][] = [['parede', 'Parede', q.parede ? figura(papel(q.parede) ?? PAPEIS[0]) : this.nascenca(c, 'parede')], ['piso', 'Piso', q.piso ? figura(piso(q.piso) ?? PISOS[0]) : this.nascenca(c, 'piso')], ['moveis', 'Móveis', ''], ['quadro', 'Quadro', ''], ['canto', 'Enfeite', '']];
    const j = this.janela(`casinha nocomodo`, `<div class="topo"><button class="redondo" id="b-cima" aria-label="Ver a casa toda">${I.volta}</button><h2>${esc(NOME[c])}</h2><span class="bolso">${I.moeda}<b>${e.moedas}</b></span></div><div class="abas">${abas.map(([a, n, f]) => `<button data-aba="${a}" aria-pressed="${this.aba === a}">${f ? `<i style="background-image:url(${f})"></i>` : `<img src="${a === 'moveis' ? `./arte/i/${c}.webp` : a === 'quadro' ? this.foto('quadro', q.quadro || 'coracao') : this.foto('canto', q.canto || 'planta')}" alt="">`}<b>${n}</b></button>`).join('')}</div><div class="corpo">${corpo}</div>${provando ? `<button class="acao verde" id="b-compra"><span>Quero! ${provando.preco}</span>${I.moeda}</button>` : '<button class="acao verde" id="b-pronta"><span>Pronto</span></button>'}`);
    const em = (s: string, f: (b: HTMLElement) => void) => j.querySelectorAll<HTMLElement>(s).forEach((b) => { b.onclick = () => f(b); });
    em('#b-cima', () => this.sobe());
    em('#b-pronta', () => this.sobe());
    em('#b-compra', () => this.compra());
    em('[data-aba]', (b) => this.muda(b.dataset.aba as Aba));
    em('[data-parede]', (b) => this.poe('parede', b.dataset.parede!));
    em('[data-piso]', (b) => this.poe('piso', b.dataset.piso!));
    em('[data-movel]', (b) => this.escolhe(todos.find((x) => x.k === b.dataset.movel)!));
    em('[data-tinta]', (b) => {
      const k = al.k, cores = (q.cores ??= {});
      if (b.dataset.tinta) cores[k] = b.dataset.tinta; else delete cores[k];
      this.m.som.toque();
      this.mudou(c, this.peca(al.mv));
      this.m.salva();
      this.painelComodo();
    });
    for (const k of ['quadro', 'canto'] as const) em(`[data-${k}]`, (b) => { q[k] = b.dataset[k] || undefined; this.m.som.toque(); this.mudou(c); const o = this.pecas[c].getObjectByName(k); if (o) this.pula(o); this.m.salva(); this.painelComodo(); });
    j.querySelectorAll('.corpo .ativo').forEach((b) => b.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  }
  private poe(campo: 'parede' | 'piso', id: string): void {
    const c = this.onde as NomeComodo, q = this.de(c), p = (campo === 'parede' ? papel : piso)(id);
    this.larga();
    const pago = !p?.preco || (this.casa.tenho ?? []).includes(id);
    if (!pago) this.prova = { campo, id, antes: q[campo] };
    q[campo] = id || undefined;
    this.m.som.toque();
    this.mudou(c);
    const [x, z] = POS[c];
    for (let i = 0; i < 14; i++) this.m.faisca(campo === 'parede' ? V(x + (Math.random() - 0.5) * 5, 0.8 + Math.random() * 2.8, z + F + 0.3) : V(x + (Math.random() - 0.5) * 5, 0.15, z + D - Math.random() * 2));
    if (pago) this.m.salva();
    this.painelComodo();
  }
  private compra(): void {
    const p = this.prova, { e } = this.m, x = p && (p.campo === 'parede' ? papel(p.id) : piso(p.id));
    if (!p || !x) return;
    if (e.moedas < x.preco) { this.m.som.nao(); this.m.aviso(`Faltam ${x.preco - e.moedas} moedas. Brinque mais um pouco!`); return; }
    e.moedas -= x.preco;
    (this.casa.tenho ??= []).push(p.id);
    this.prova = null;
    this.m.som.moeda();
    this.m.som.festa();
    this.m.pinta();
    this.m.salva();
    this.rosto = 0;
    this.contente();
    void this.m.fala('casa_amei');
    this.painelComodo();
  }

  /* ---------- figurinhas ---------- */
  private nascenca(c: NomeComodo, campo: 'parede' | 'piso'): string {
    const t = padrao(this.m.cenarios[c].grupo)[campo], i = t?.image as HTMLCanvasElement | undefined, k = `n_${c}_${campo}_${t?.uuid}`;
    if (!this.miniaturas.has(k)) this.miniaturas.set(k, i instanceof HTMLCanvasElement ? i.toDataURL() : '');
    return this.miniaturas.get(k)!;
  }
  /** Retrato de uma peça em 3D, tirado com a própria câmera do jogo num cantinho da tela antes do próximo quadro. */
  private foto(tipo: string, id: string): string {
    const k = `${tipo}_${id}`;
    if (this.miniaturas.has(k)) return this.miniaturas.get(k)!;
    let o: THREE.Object3D | null = null;
    if (tipo === 'quadro') o = quadro(id);
    if (tipo === 'canto') o = canto(id);
    if (id && (tipo === 'cerca' || tipo === 'jardim')) { const q = new Obra(); if (tipo === 'cerca') cerca(q, id, [[-0.62, 0], [0.62, 0]], 1); else jardim(q, id, 1); o = q.fecha(); }
    const u = o ? this.retrata(o, tipo === 'quadro' ? 0 : 0.3) : 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#c9a27a" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><path d="m6.800 6.800 10.400 10.400"/></svg>');
    this.miniaturas.set(k, u);
    return u;
  }
  private fotoMovel(c: NomeComodo, mv: Movel): string {
    const k = `movel_${c}_${mv.id}`;
    if (!this.miniaturas.has(k)) {
      const g = new THREE.Group();
      if (mv.id === 'janela') { const a = arranja(c, { cores: { 'janela.cortina': 'coral' } }), v = this.m.cenarios[c].grupo.getObjectByName('vidro'); pintaMoveis(a, c, { 'janela.cortina': 'coral' }); if (v) g.add(v.clone()); g.add(a); } else for (const x of this.m.cenarios[c].grupo.children) if (x.name !== 'arranjo' && mv.nos.some((n) => x.getObjectByName(n)) && !(g.children.length && ['armario', 'vaso'].includes(mv.id))) g.add(x.clone());
      pintaMoveis(g, c, mv.id === 'janela' ? { 'janela.cortina': 'coral' } : {});
      this.miniaturas.set(k, g.children.length ? this.retrata(g, mv.id === 'janela' ? 0 : 0.35) : './arte/i/quarto.webp');
    }
    return this.miniaturas.get(k)!;
  }
  private retrata(o: THREE.Object3D, rx: number): string {
    const { rend, tela } = this.m, N = 132;
    const s = new THREE.Scene(), g = new THREE.Group(), cx = new THREE.Box3().setFromObject(o), raio = cx.getSize(V()).length() / 2;
    o.position.sub(cx.getCenter(V()));
    g.add(o);
    g.rotation.set(rx, rx ? -0.45 : -0.12, 0);
    const l = new THREE.DirectionalLight(0xfff1dc, 2.4);
    l.position.set(-2, 4, 5);
    s.add(g, l, new THREE.HemisphereLight(0xffffff, 0xe8cfae, 1.5));
    s.background = new THREE.Color(0xffffff);
    s.environment = this.m.cena.environment;
    s.environmentIntensity = 0.3;
    const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
    cam.position.z = raio / Math.sin(0.215) * (rx ? 0.92 : 0.8);
    const antes = rend.getPixelRatio(), tam = rend.getSize(new THREE.Vector2());
    rend.setPixelRatio(1);
    rend.setViewport(0, 0, N, N);
    rend.setScissor(0, 0, N, N);
    rend.setScissorTest(true);
    rend.render(s, cam);
    const c = document.createElement('canvas');
    c.width = c.height = N;
    c.getContext('2d')!.drawImage(tela, 0, tela.height - N, N, N, 0, 0, N, N);
    rend.setScissorTest(false);
    rend.setPixelRatio(antes);
    rend.setViewport(0, 0, tam.x, tam.y);
    desarranja(o);
    return c.toDataURL('image/jpeg', 0.9);
  }
  /** Para os testes. */
  get estado() { return { onde: this.onde, aba: this.aba, movel: this.movel, prova: this.prova?.id ?? '', tempo: tempo.value }; }
}
