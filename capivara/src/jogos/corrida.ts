/** Motorista Legal: ela dirige pela estrada (é só arrastar o dedo), junta laranjas, desvia das poças e para no sinal vermelho para os amigos atravessarem na faixa. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { modelo } from '../cenarios';
import { economia, estrela, Obra, solta3D } from '../festas/obra';
import { veiculoDela } from '../oficina/enfeita';
import { some } from '../surge';
import { igrejaFora, escolaFora, mercadoFora, placa, type Veiculo } from '../vila';
import { Ator, puxa, suave } from './ator';
import type { Dedo, Jogo, Palco, Partida } from './nucleo';
import { CEU, chao, mat, terreiro } from './terreiro';
import { treme } from '../opcoes';
import { Volante } from './volante';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
const { clamp, lerp } = THREE.MathUtils;
/** `v` é a velocidade, `anda` o comprimento da estrada, `sinais` quantos sinais e `pocas` a chance de cada trecho ter poça ou cone. */
const NIVEL = [
  { v: 3.3, anda: 92, sinais: 1, pocas: 0.22, dois: 0, cones: false },
  { v: 4.5, anda: 148, sinais: 2, pocas: 0.5, dois: 0.25, cones: true },
  { v: 5.8, anda: 220, sinais: 3, pocas: 0.72, dois: 0.6, cones: true },
] as const;
/** As três faixas da estrada, e até onde o carro vai para cada lado. */
const FAIXA = [-0.86, 0, 0.86];
const BEIRA = 1.02;
/** Ela tem o tamanho da rua da cidade. */
const DELA = 0.44, CARRO = 0.92;
/** O cenário dos lados se repete a cada tanto, sempre longe dos olhos. */
const VOLTA = 46;
/** Dois amigos torcem na chegada e os outros dois atravessam a faixa; a cada fase eles trocam. */
const AMIGOS = ['ovelha', 'coelho', 'leao', 'jumento'];

type Tipo = 'laranja' | 'estrela' | 'poca' | 'cone';
interface Coisa { o: THREE.Object3D; tipo: Tipo; s: number; x: number; t: number; pegou: boolean; v: THREE.Vector3; /** Pegada, já encolheu e saiu de cena. */ foi?: boolean }
interface Sinal { o: THREE.Group; luzes: THREE.Mesh[]; s: number; fase: 'longe' | 'amarelo' | 'vermelho' | 'passa' | 'verde'; t: number; quem: string; freou: boolean; lembrou: boolean }

export const corrida: Jogo = { id: 'corrida', tipo: 'agilidade', abre: 3, nome: 'Motorista Legal', foco: 45, icone: 'v_corrida', cria: (p) => new Corrida(p) };

export class Corrida implements Partida {
  /** Quanto da estrada já passou. */
  s = 0;
  vel = 0;
  x = 0;
  alvo = 0;
  laranjas = 0;
  total = 0;
  esqueceu = 0;
  batidas = 0;
  estado: 'largada' | 'anda' | 'chegada' = 'largada';
  readonly coisas: Coisa[] = [];
  readonly sinais: Sinal[] = [];
  readonly fim: number;
  private readonly regra: (typeof NIVEL)[number];
  private readonly carro: Veiculo;
  private readonly mundo = new THREE.Group();
  private readonly lados: { o: THREE.Object3D; s: number }[] = [];
  private readonly rolo = { value: 0 };
  private readonly riscos: THREE.InstancedMesh;
  private readonly guia: THREE.InstancedMesh;
  private readonly portal: THREE.Group;
  private readonly torcida: Ator[] = [];
  private pedestre: { a: Ator; s: number; ate: number; vel: number; chega: () => void } | null = null;
  private readonly feitas: THREE.Object3D[] = [];
  private readonly freio = document.createElement('button');
  readonly vol: Volante;
  private pe = false;
  private roda = 0;
  private escorrega = 0;
  private salto = 0;
  private festa = -1;
  private tchau = false;
  private vira = 0;
  private motor = false;
  private readonly antes: { nevoa: THREE.Scene['fog']; humor: Palco['m']['capi']['humor'] };
  private readonly tecla = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { this.alvo = clamp(this.alvo + (e.key === 'ArrowLeft' ? -0.86 : 0.86), -BEIRA, BEIRA); e.preventDefault(); }
    if (e.key === ' ' || e.key === 'ArrowDown') { this.pisa(e.type === 'keydown'); e.preventDefault(); }
  };

  constructor(readonly p: Palco) {
    const { m, nivel, fase } = p;
    this.regra = NIVEL[nivel];
    this.fim = this.regra.anda + fase * (4 + nivel * 3);
    this.antes = { nevoa: m.cena.fog, humor: m.capi.humor };
    // o céu, os morros e as nuvens do quintal servem; a cerca, a casinha e as plantas de perto, não
    terreiro().grupo.visible = false;
    m.cena.fog = new THREE.Fog(CEU, 13, 33);
    m.sol.position.set(4.5, 9, 4.5); m.sol.target.position.set(0, 0, -3.5);
    Object.assign(m.sol.shadow.camera, { left: -6, right: 6, top: 8, bottom: -6, far: 26 }); m.sol.shadow.camera.updateProjectionMatrix();

    this.mundo.add(this.piso(90, 84, 0x7cad50, 'grama', 0), this.piso(3.3, 84, 0xe9d5ab, 'terra', 0.006), this.piso(2.86, 84, 0x7b818c, 'terra', 0.012));
    const m4 = new THREE.Matrix4();
    this.riscos = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.72).rotateX(-Math.PI / 2), mat(0xfff6dc, 1), 64);
    for (let i = 0; i < 64; i++) this.riscos.setMatrixAt(i, m4.makeTranslation(i % 2 ? 0.43 : -0.43, 0.02, 4 - (i >> 1) * 1.6));
    this.guia = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.08, 0.78), mat(0xffffff, 0.8), 104);
    for (let i = 0; i < 104; i++) { this.guia.setMatrixAt(i, m4.makeTranslation(i % 2 ? 1.5 : -1.5, 0.04, 4 - (i >> 1) * 0.8)); this.guia.setColorAt(i, new THREE.Color((i >> 1) % 2 ? 0xfff4e2 : 0xe88070)); }
    for (const i of [this.riscos, this.guia]) { i.frustumCulled = false; i.receiveShadow = true; this.mundo.add(i); }
    this.beira();

    this.carro = veiculoDela(m.e);
    this.carro.obj.scale.setScalar(CARRO);
    this.mundo.add(this.carro.obj);
    m.capi.raiz.scale.setScalar(DELA);
    m.capi.humor = 'feliz';

    this.portal = this.chegada();
    this.mundo.add(this.portal);
    this.monta();
    p.grupo.add(this.mundo);
    p.meta(0, this.total);

    for (const l of [-1, 1]) { const c = m.turma.get(AMIGOS[(fase * 2 + (l > 0 ? 1 : 0)) % 4]); if (c) { c.humor = 'feliz'; this.torcida.push(new Ator(c, 0.42).poe(l * 1.95, 0, -l * 0.35)); } }

    this.freio.id = 'freio'; this.freio.className = 'fora'; this.freio.setAttribute('aria-label', 'Freio');
    this.freio.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="placa" d="M32 5h36l27 27v36L68 95H32L5 68V32Z"/><path class="palma" d="M38 78c-6-6-13-15-17-22-3-5 3-9 7-5l7 7V31c0-6 8-6 8 0v17V24c0-6 9-6 9 0v24V28c0-6 8-6 8 0v22V37c0-6 8-6 8 0v26c0 7-3 12-7 17Z"/></svg>';
    this.freio.onpointerdown = (e) => { e.preventDefault(); this.pisa(true); };
    this.freio.onpointerup = this.freio.onpointerleave = this.freio.onpointercancel = () => this.pisa(false);
    document.querySelector('#ui')!.append(this.freio);
    document.body.classList.add('com-corrida');
    this.vol = new Volante(p, BEIRA, 0.86);
    addEventListener('keydown', this.tecla); addEventListener('keyup', this.solta);
    this.poe(0);
    if (p.primeira) this.vol.ensina('j_corrida'); else p.fala('carro');
  }
  private readonly solta = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'ArrowDown') this.pisa(false); };

  /* ---------- a estrada ---------- */
  /** Chão que rola: a textura anda junto com a estrada. */
  private piso(l: number, c: number, cor: number, jeito: 'grama' | 'terra', y: number): THREE.Mesh {
    const t = chao(cor, jeito), faz = t.onBeforeCompile;
    t.customProgramCacheKey = () => `estrada-${jeito}`;
    t.onBeforeCompile = (s, r) => {
      faz.call(t, s, r);
      s.uniforms.uRolo = this.rolo;
      s.fragmentShader = s.fragmentShader.replace('varying vec3 vP;', 'varying vec3 vP; uniform float uRolo;').replaceAll('length(vP.xz)', 'length(pe)').replace('#include <color_fragment>', '#include <color_fragment>')
        .replace(/(float g = )/, 'vec2 pe = vP.xz; vec3 vQ = vP - vec3(0., 0., uRolo);\n      $1').replace(/vP\.xz \*/g, 'vQ.xz *');
    };
    const o = new THREE.Mesh(new THREE.PlaneGeometry(l, c), t);
    o.rotation.x = -Math.PI / 2; o.position.set(0, y, -c / 2 + 8); o.receiveShadow = true;
    return o;
  }
  private guarda<T extends THREE.Object3D>(o: T): T { this.feitas.push(o); return o; }
  /** Árvores, flores e os prédios da cidade passando dos dois lados. */
  private beira(): void {
    const poe = (o: THREE.Object3D, x: number, s: number) => { o.position.x = x; this.mundo.add(o); this.lados.push({ o, s }); };
    const n = economia.leve ? 12 : 18;
    for (let i = 0; i < n; i++) {
      const l = i % 2 ? 1 : -1;
      poe(modelo(`n_${['tree_a', 'tree_c', 'pine_a', 'tree_b', 'tree_d'][i % 5]}`, acaso(0.4, 0.52), 0, 0, 0, i * 1.9), l * acaso(2.7, 3.3), (i / n) * VOLTA + acaso(-0.5, 0.5));
      if (i % 2) poe(modelo(`n_bush_${i % 4 === 1 ? 'a' : 'b'}`, 0.3, 0, 0, 0, i), -l * acaso(2.05, 2.4), (i / n) * VOLTA + 1.4);
    }
    for (let i = 0; i < (economia.leve ? 10 : 24); i++) { const f = modelo(`n_${['flower_a', 'clover', 'flower_b'][i % 3]}`, 0.15, 0, 0, 0, i); f.traverse((q) => { q.castShadow = false; }); poe(f, (i % 2 ? 1 : -1) * acaso(1.75, 2.5), acaso(0, VOLTA)); }
    for (const [o, x, s] of [[mercadoFora(), 4.7, 9], [igrejaFora(), -4.9, 22], [escolaFora(), 4.9, 35]] as const) { o.rotation.y = -Math.sign(x) * 0.62; o.scale.multiplyScalar(1.12); poe(this.guarda(o), x, s); }
  }
  /** O portal da chegada: colunas listradas, faixa quadriculada e bandeirinhas. */
  private chegada(): THREE.Group {
    const o = new Obra();
    for (const l of [-1, 1]) {
      for (let i = 0; i < 7; i++) o.cor(i % 2 ? 0xfff4e2 : 0xe2574c, 0.7).tubo(0.1, 0.1, 0.34, 1.62 * l, i * 0.34, 0, 0, 0, 0, 18);
      o.cor(0xffc83d, 0.35, 'liso', 0.1).bola(0.17, 1.62 * l, 2.52, 0);
      o.cor(0x7c5a3c, 0.9, 'madeira').tubo(0.18, 0.22, 0.12, 1.62 * l, 0, 0, 0, 0, 0, 18);
    }
    for (let i = 0; i < 16; i++) for (let k = 0; k < 2; k++) o.cor((i + k) % 2 ? 0xfffaf0 : 0x34374a, 0.8).cubo(0.2, 0.2, 0.06, (i - 7.5) * 0.2, 2.06 + k * 0.2, 0, 0, 0, 0, 0.01);
    for (let i = 0; i < 11; i++) { const u = i / 10 - 0.5; o.cor([0xe2574c, 0xffc83d, 0x59b7f0, 0x6cc65a, 0xb48cf2][i % 5], 0.8, 'pano').forma(new THREE.Shape([new THREE.Vector2(-0.12, 0), new THREE.Vector2(0.12, 0), new THREE.Vector2(0, -0.24)]), 0.01, u * 3, 1.98 + u * u * 0.3 - 0.06, 0.05, 0, 0, 0, 1, 0.004); }
    for (const x of [-0.75, 0, 0.75]) o.cor(0xffd45a, 0.3, 'liso', 0.25).forma(estrela(5, 0.5), 0.05, x, 2.72, 0, 0, 0, 0, x ? 0.15 : 0.21, 0.012);
    const g = this.guarda(o.fecha());
    placa(g, 'Chegada', 1.35, 0.3, 0, 2.12, 0.05, '#e2574c');
    return g;
  }
  /** O semáforo com a faixa de pedestre. `luzes`: vermelha, amarela e verde. */
  private semaforo(): { o: THREE.Group; luzes: THREE.Mesh[] } {
    const o = new Obra();
    for (let i = 0; i < 7; i++) o.cor(0xfffaf0, 0.95).cubo(0.24, 0.012, 1.0, (i - 3) * 0.4, 0.016, 1.15, 0, 0, 0, 0.004);
    o.cor(0xfffaf0, 0.95).cubo(2.8, 0.012, 0.13, 0, 0.016, 2.0, 0, 0, 0, 0.004);
    for (const l of [-1, 1]) o.cor(0x5b6472, 0.6).tubo(0.05, 0.06, 1.2, 1.66 * l, 0, 0, 0, 0, 0, 14).tubo(0.12, 0.15, 0.1, 1.66 * l, 0, 0, 0, 0, 0, 16);
    for (const l of [-1, 1]) o.cor(0x3f4654, 0.55).cubo(0.42, 1.12, 0.26, 1.66 * l, 0.98, 0, 0, 0, 0, 0.12);
    for (let i = 0; i < 6; i++) o.cor(0x2b303b, 0.7).aro(0.145, 0.026, i > 2 ? 1.66 : -1.66, 1.91 - (i % 3) * 0.34, 0.14, 0, 0, 0, Math.PI, 18);
    const g = this.guarda(o.fecha());
    const luzes = [0xff4a3d, 0xffc42e, 0x46d96a].map((c, i) => { const l = new THREE.Mesh(mergeGeometries([-1.66, 1.66].map((x) => new THREE.SphereGeometry(0.125, 18, 12).scale(1, 1, 0.55).translate(x, 0, 0))), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.35 })); l.position.set(0, 1.89 - i * 0.34, 0.12); g.add(l); return l; });
    return { o: g, luzes };
  }
  private acende(q: Sinal, qual: number): void { q.luzes.forEach((l, i) => { const t = l.material as THREE.MeshStandardMaterial; t.emissiveIntensity = i === qual ? 1.15 : 0; t.color.set([0xff4a3d, 0xffc42e, 0x46d96a][i]).multiplyScalar(i === qual ? 1 : 0.3); }); }

  /** Sorteia o caminho: laranjas em fila ou em onda, poças e cones sempre com uma faixa livre, e os sinais bem espalhados. */
  private monta(): void {
    const { regra, fim } = this;
    const onde = Array.from({ length: regra.sinais }, (_, i) => ((i + 1) / (regra.sinais + 1)) * fim + acaso(-4, 4));
    onde.forEach((s, i) => {
      const { o, luzes } = this.semaforo();
      this.mundo.add(o);
      const q: Sinal = { o, luzes, s, fase: 'longe', t: 0, quem: AMIGOS[(this.p.fase * 2 + 2 + (i % 2)) % 4], freou: false, lembrou: false };
      this.acende(q, 2); this.sinais.push(q);
    });
    const junta = (tipo: Tipo, s: number, x: number) => { const o = this.forma(tipo); o.position.x = x; o.visible = false; this.mundo.add(o); this.coisas.push({ o, tipo, s, x, t: acaso(0, 6), pegou: false, v: v3() }); if (tipo === 'laranja') this.total++; };
    let faixa = 1, s = 9;
    while (s < fim - 7) {
      const perto = onde.find((q) => s > q - 7 && s < q + 3);
      if (perto !== undefined) { s = perto + 3; continue; }
      const nova = clamp(faixa + (Math.random() < 0.5 ? -1 : 1), 0, 2);
      const jeito = Math.random();
      if (jeito < regra.pocas) {
        // a faixa das laranjas é sempre a que está livre
        const livre = nova; const ruins = [0, 1, 2].filter((f) => f !== livre);
        if (Math.random() >= regra.dois) ruins.splice(Math.random() < 0.5 && ruins.includes(faixa) ? ruins.findIndex((f) => f !== faixa) : 0, 1);
        for (const f of ruins) junta(regra.cones && Math.random() < 0.45 ? 'cone' : 'poca', s + 1.4, FAIXA[f]);
        for (let i = 0; i < 3; i++) junta('laranja', s + i * 1.2, FAIXA[livre]);
        s += 5.2;
      } else if (jeito > 0.93) { junta('estrela', s + 0.6, FAIXA[nova]); s += 3.4; }
      else if (jeito > 0.62) { for (let i = 0; i < 5; i++) junta('laranja', s + i * 1.15, lerp(FAIXA[faixa], FAIXA[nova], suave(0, 4, i))); s += 7; }
      else { for (let i = 0; i < 3 + (this.p.nivel ? 1 : 0); i++) junta('laranja', s + i * 1.1, FAIXA[nova]); s += 5.8; }
      faixa = nova;
      s += this.p.nivel * 0.5;
    }
  }
  private readonly moldes = new Map<Tipo, THREE.Object3D>();
  private forma(t: Tipo): THREE.Object3D {
    if (t === 'laranja') { const o = modelo('c_laranja', 0.36); o.children[0].position.y = -0.47; return o; }
    let o = this.moldes.get(t);
    if (!o) {
      const b = new Obra();
      if (t === 'estrela') b.cor(0xffcf3a, 0.28, 'liso', 0.3).forma(estrela(5, 0.52), 0.14, 0, 0, 0, 0, 0, 0, 0.3, 0.05);
      else if (t === 'cone') { b.cor(0xef7a35, 0.7).cubo(0.4, 0.05, 0.4, 0, 0, 0, 0, 0, 0, 0.02).tubo(0.03, 0.15, 0.5, 0, 0.04, 0, 0, 0, 0, 20).cor(0xfffaf0, 0.7).tubo(0.077, 0.112, 0.13, 0, 0.2, 0, 0, 0, 0, 20); }
      else { b.cor(0x4aa7d8, 0.12).bola(0.4, 0, 0.012, 0, 1, 0.03, 0.78, 0, 0, 0, 30).bola(0.22, 0.27, 0.012, 0.16, 1, 0.05, 0.8, 0, 0, 0, 22).bola(0.18, -0.29, 0.012, -0.13, 1, 0.06, 0.8, 0, 0, 0, 22).cor(0xd9f2ff, 0.1, 'liso', 0.25).bola(0.1, -0.1, 0.02, 0.08, 1.7, 0.05, 0.5, 0, 0.4, 0, 14).bola(0.05, 0.16, 0.02, -0.08, 1.5, 0.08, 0.6, 0, 0.4, 0, 12); }
      this.moldes.set(t, (o = this.guarda(b.fecha())));
      if (t === 'poca') o.traverse((k) => { k.castShadow = false; });
    }
    const g = new THREE.Group(); g.add(o.clone());
    return g;
  }

  /* ---------- controles ---------- */
  vista() {
    const { l, a } = this.p.m.medida;
    // em pé, a largura da estrada manda; deitado, a altura
    const largo = clamp(l / a, 0.42, 1.2);
    if (this.festa >= 0) return { alvo: v3(0, 1.12, -0.2), l: 3.1, a: 4.3, de: v3(0.1, 0.13, 1) };
    return { alvo: v3(0, 1.0, -1.6), l: 3.62, a: lerp(5.5, 4.4, suave(0.5, 1, largo)), de: v3(0, 0.36, 1) };
  }
  dedo(tipo: string, d: Dedo): void {
    if (this.estado === 'chegada' || (tipo === 'anda' && !d.apertado)) return;
    this.alvo = this.vol.dedo(tipo, d, this.alvo, this.x);
  }
  /** Pé no freio. Com o sinal fechando, um toque já basta: o carro para sozinho antes da faixa. */
  pisa(sim: boolean): void {
    this.pe = sim;
    this.freio.classList.toggle('apertado', sim);
    const q = this.agora();
    if (sim && q && !q.freou && (q.fase === 'amarelo' || q.fase === 'vermelho')) { q.freou = true; this.p.m.som.faz('toque'); this.freio.classList.remove('chama'); }
  }
  /** O sinal que está logo à frente. */
  agora(): Sinal | undefined { return this.sinais.find((q) => q.s - this.s > 1.2 && q.s - this.s < 15); }

  /* ---------- o jogo ---------- */
  passo(dt: number): number {
    const { p, regra } = this;
    const { m } = p;
    if (this.vol.parado) { this.liga(false); return 0; }
    this.vol.mostra(this.estado !== 'chegada');
    if (this.estado === 'largada' && p.t > 0.9) { this.estado = 'anda'; this.liga(true); }
    if (this.estado === 'anda') { this.liga(true); this.alvo = this.vol.passo(dt, this.alvo, this.x); }
    this.escorrega = Math.max(0, this.escorrega - dt * 1.25);
    this.salto = Math.max(0, this.salto - dt * 2.6);

    let quer = this.estado === 'anda' ? regra.v * (1 + 0.12 * Math.min(1, this.s / this.fim)) * (1 - 0.62 * this.escorrega) : 0;
    if (this.pe && this.estado === 'anda') quer *= 0.35;
    const q = this.agora();
    if (q) quer = this.obedece(q, dt, quer);
    if (this.s > this.fim - 4 && this.estado === 'anda') { this.estado = 'chegada'; this.alvo = 0; }
    if (this.estado === 'chegada') quer = Math.min(regra.v, Math.sqrt(Math.max(0, 2 * 2.6 * (this.fim - this.s))));
    this.vel += (quer - this.vel) * puxa(dt, quer < this.vel ? 9 : 2.6);
    if (quer === 0 && this.vel < 0.05) this.vel = 0;
    this.s += this.vel * dt;

    const antes = this.x;
    this.x += (this.alvo - this.x) * puxa(dt, 9) * Math.min(1, this.vel / 1.6);
    const lado = (this.x - antes) / Math.max(dt, 0.001);
    this.vira += (clamp(-lado * 0.16, -0.34, 0.34) - this.vira) * puxa(dt, 11);
    this.poe(dt);
    this.pega();

    const parado = this.vel < 0.15;
    if (this.motor && parado && this.estado !== 'anda') this.liga(false);
    if (this.estado === 'chegada' && (this.fim - this.s < 0.06 || parado) && this.festa < 0) this.chegou();
    if (this.festa >= 0) this.comemora(dt);
    if (this.pedestre) { const { a, s, ate, vel, chega } = this.pedestre, z = this.zDe(s); a.p.z = z; a.vai(ate, z, vel, chega); a.passo(dt); }
    const perto = this.fim - this.s < 26;
    for (const a of this.torcida) { a.c.raiz.visible = perto; if (perto) { a.p.z = this.zDe(this.fim + 0.55); a.passo(dt); if (Math.random() < dt * (this.festa >= 0 ? 1.3 : 0.7) && !a.pulando) a.salta(0.28, 0.42); } }

    if (p.primeira && this.vol.mao && this.estado === 'anda' && this.s < 12) { const c = v3(this.x, 0.3, 0.3); p.mao(c, c.clone().setX(this.x > 0.1 ? -0.86 : 0.86)); } else p.mao(null);
    p.olhar.set(clamp((this.alvo - this.x) * 0.7, -1, 1), 0.1);
    m.capi.abrirBoca(this.festa >= 0 ? 0.6 : 0);
    return 0;
  }
  private zDe(s: number): number { return -(s - this.s); }
  /** Põe tudo no lugar certo da estrada. */
  private poe(dt: number): void {
    const { s, x } = this; const { capi } = this.p.m; const T = this.p.t;
    this.rolo.value = s;
    this.riscos.position.z = s % 1.6; this.guia.position.z = s % 1.6;
    for (const q of this.lados) q.o.position.z = ((q.s + s) % VOLTA) - (VOLTA - 6.5);
    for (const q of this.sinais) { q.o.position.z = this.zDe(q.s); q.o.visible = q.o.position.z > -34 && q.o.position.z < 6; }
    this.portal.position.z = this.zDe(this.fim + 0.9); this.portal.visible = this.portal.position.z > -34;
    for (const c of this.coisas) {
      const z = this.zDe(c.s);
      c.o.visible = z > -30 && z < 4.5 && !c.foi;
      if (!c.o.visible) continue;
      c.t += dt;
      if (c.tipo === 'cone' && c.pegou) { c.v.y -= 7 * dt; c.o.position.addScaledVector(c.v, dt); c.o.rotation.x += dt * 7; c.o.rotation.z += dt * 5; if (c.o.position.y < 0.08) { c.o.position.y = 0.08; c.v.multiplyScalar(0.3); c.v.y = Math.abs(c.v.y); } c.o.position.z = z - 0.6; continue; }
      const prenda = c.tipo === 'laranja' || c.tipo === 'estrela';
      if (prenda) c.o.rotation.y = c.t * 1.8;
      if (prenda && c.pegou) { c.o.position.y += dt * 2.2; c.o.position.x += (x - c.o.position.x) * puxa(dt, 10); continue; } // sobe para o carrinho, já sem correr com a estrada
      c.o.position.z = z;
      if (prenda) c.o.position.y = 0.36 + Math.sin(c.t * 3) * 0.05;
    }
    // ela, sentada no carrinho
    const giro = Math.PI + this.vira + Math.sin(this.escorrega * 13) * this.escorrega * 0.42 + this.roda;
    const balanco = this.vel > 0.2 ? Math.abs(Math.sin(T * 13)) * 0.014 : Math.sin(T * 9) * 0.004;
    const y = balanco + Math.sin(this.salto * Math.PI) * 0.13;
    this.carro.obj.position.set(x, y, 0); this.carro.obj.rotation.set(0, giro, this.vira * 0.22);
    capi.raiz.position.set(x, 0, 0); capi.raiz.rotation.set(0, giro, this.vira * 0.22);
    capi.assento.set(0, (this.carro.assento * CARRO + y) / DELA, (this.carro.atras * CARRO) / DELA);
    for (const r of this.carro.rodas) r.rotation.x += (this.vel * dt) / this.carro.raioRoda;
  }
  /** O que ela pegou sobe um pouquinho e encolhe, em vez de sumir de uma vez. */
  private apanha(c: Coisa): void { c.pegou = true; some(c.o, 0.2, () => { c.foi = true; c.o.visible = false; }); }
  private pega(): void {
    const { p, x } = this; const { som } = p.m;
    for (const c of this.coisas) {
      const z = this.zDe(c.s);
      if (c.pegou || z < -0.5 || z > 0.55) continue;
      const d = Math.abs(c.x - x);
      const onde = v3(c.x, 0.5, z);
      if (c.tipo === 'laranja' && d < 0.5) { this.apanha(c); this.laranjas++; som.pegou(); p.ganha(1, onde, '#ffb35c'); p.meta(this.laranjas, this.total); }
      else if (c.tipo === 'estrela' && d < 0.55) { this.apanha(c); som.bonus(); p.ganha(5, onde, '#ffd23f'); for (let i = 0; i < 8; i++) p.m.solta('brilho', onde.clone(), 0.05, v3(acaso(-1.2, 1.2), acaso(0.4, 1.6), 0.3), 0.8, 2); }
      else if ((c.tipo === 'poca' || c.tipo === 'cone') && d < 0.42 && this.vel > 0.8) {
        c.pegou = true; this.batidas++; treme(35); this.escorrega = 1; this.salto = 1;
        if (c.tipo === 'poca') { som.mergulho(); for (let i = 0; i < 12; i++) p.m.solta('agua', v3(x + acaso(-0.4, 0.4), 0.1, acaso(-0.3, 0.3)), acaso(0.03, 0.06), v3(acaso(-1.5, 1.5), acaso(1.2, 2.4), acaso(-0.4, 0.8)), 0.7, 5); }
        else { som.toing(); c.v.set((c.x >= x ? 1 : -1) * 1.5, 2.6, 0); }
        if (this.batidas < 3) p.fala(c.tipo === 'poca' ? 'j_poca' : 'j_cone');
      }
    }
  }
  /** O sinal fecha quando ela chega perto. Um toque no freio basta; se a criança esquecer, o carro para sozinho e ela explica. */
  private obedece(q: Sinal, dt: number, quer: number): number {
    const { p } = this; const { som } = p.m;
    const falta = q.s - 2.75 - this.s;
    q.t += dt;
    if (q.fase === 'longe') {
      if (falta > 3.4 + this.regra.v * 1.5) return quer;
      q.fase = 'amarelo'; q.t = 0; this.acende(q, 1); som.aviso();
      this.freio.className = 'chama';
      if (this.sinais.indexOf(q) === 0) p.fala('j_sinal');
    }
    if (q.fase === 'amarelo' && q.t > 0.8) { q.fase = 'vermelho'; q.t = 0; this.acende(q, 0); }
    if (q.fase === 'verde') return quer;
    // esqueceu: o carro freia sozinho, sem bronca
    if (!q.freou && falta < (this.vel * this.vel) / 9 + 0.25) { q.freou = q.lembrou = true; this.esqueceu++; this.freio.classList.remove('chama'); p.fala('j_vermelho'); }
    if (q.fase === 'passa') { if (this.pedestre || q.t < 0.5) return 0; this.abre(q); return quer; }
    if (!q.freou) return quer;
    if (falta < 0.12 && this.vel < 0.4 && q.fase === 'vermelho') { q.fase = 'passa'; q.t = 0; this.atravessa(q); return 0; }
    return falta < 0.05 ? 0 : Math.max(0.35, Math.min(quer, Math.sqrt(2 * 3.2 * Math.max(0, falta))));
  }
  private atravessa(q: Sinal): void {
    const c = this.p.m.turma.get(q.quem);
    this.freio.classList.add('fora');
    if (!q.lembrou) { this.p.m.som.bonus(); this.p.ganha(5, v3(this.x, 1.1, 0), '#8ee07a'); }
    if (!c) return;
    c.raiz.visible = true; c.humor = 'feliz';
    const l = this.sinais.indexOf(q) % 2 ? 1 : -1;
    const a = new Ator(c, 0.42).poe(l * 2.5, this.zDe(q.s - 1.15), -l * 1.57);
    this.pedestre = { a, s: q.s - 1.15, ate: -l * 2.5, vel: 2.1, chega: () => { a.larga(); c.raiz.visible = false; this.pedestre = null; } };
    this.p.m.som.amigo(q.quem, 0.6);
  }
  private abre(q: Sinal): void {
    q.fase = 'verde'; this.acende(q, 2);
    this.p.m.som.brilho();
    this.p.fala(q.lembrou ? 'j_verde' : 'j_verde2');
  }
  private liga(sim: boolean): void { if (this.motor === sim) return; this.motor = sim; const v = this.p.m.e.veiculo || 'corrida'; if (sim) this.p.m.som.motor(); this.p.m.som.roda(sim, v); }

  private chegou(): void {
    const { p } = this;
    this.festa = 0; this.vel = 0; this.liga(false);
    this.freio.classList.add('fora');
    p.m.som.festa(); p.m.brilhos(14);
    p.m.enquadra();
    p.fala('j_chegou');
  }
  /** Ela dá um cavalinho de pau de alegria e fica de frente para a criança. */
  private comemora(dt: number): void {
    const antes = this.festa; this.festa += dt;
    this.roda = suave(0.1, 1.05, this.festa) * Math.PI;
    if (antes < 1.1 && this.festa >= 1.1) this.p.m.capi.agir('comemora');
    if (this.festa > 3 && !this.tchau) { this.tchau = true; this.p.fim(this.estrelas()); }
  }
  estrelas(): number {
    const bom = this.laranjas / Math.max(1, this.total);
    return bom >= 0.72 && !this.esqueceu ? 3 : bom >= 0.42 && this.esqueceu <= 1 ? 2 : 1;
  }
  acaba(): void {
    const { m } = this.p;
    this.liga(false); m.som.roda(false);
    terreiro().grupo.visible = true; m.cena.fog = this.antes.nevoa;
    m.capi.assento.set(0, 0, 0); m.capi.humor = this.antes.humor;
    for (const a of this.torcida) a.larga();
    this.pedestre?.a.larga();
    this.freio.remove(); this.vol.acaba(); document.body.classList.remove('com-corrida');
    removeEventListener('keydown', this.tecla); removeEventListener('keyup', this.solta);
    for (const o of this.feitas) solta3D(o);
    for (const i of [this.riscos, this.guia]) i.dispose();
  }
}
