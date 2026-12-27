import { nomeLimpo } from './texto';
import * as THREE from 'three';
import './atelie.css';
import { agulha, carretel, MANEQUIM, NO_ESPELHO, rolo, tesoura } from './atelie-lugar';
import type { Capivara } from './capivara';
import { achaRoupa, type Roupa } from './catalogo';
import type { Estado } from './dados';
import { CORES, metal, massa, PANOS, pano, PESO, type Tecido } from './estampas';
import { fechaEstudio, foto, fotoDe, oCorpo } from './foto';
import { I } from './icones';
import { chapa, cilindro, junta, mistura, noBraco, poe, tor, torno, v3 } from './modela';
import { costuras, ENFEITES, longe, malha, type Criada, type Enfeite } from './pecas-corpo';
import type { Som } from './som';
import { jogaFora, vitrine } from './vestir';

/* O ateliê: a criança escolhe a peça, o tecido, as cores e a estampa, corta, costura, enfeita, dá um nome e desfila. */
interface Mundo {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Scene; cam: THREE.PerspectiveCamera;
  sala(): THREE.Group; olha(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void; tela(): { l: number; a: number };
  solta(t: 'brilho' | 'coracao', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  veste(): void; aviso(t: string): void; fala(id: string): void; salva(): void; pinta(): void; fechou(): void; premio(): number; coracoes(n: number): void; brilhos(n: number): void;
}
type Passo = 'peca' | 'tecido' | 'cor' | 'estampa' | 'cortar' | 'costurar' | 'enfeites' | 'nome' | 'desfile';
const PASSOS: [Passo, string][] = [['peca', 'O que vamos fazer?'], ['tecido', 'Escolha o tecido'], ['cor', 'Escolha as cores'], ['estampa', 'Escolha a estampa'], ['cortar', 'Arraste a tesoura'], ['costurar', 'Passe o dedo na linha'], ['enfeites', 'Toque na roupa para enfeitar'], ['nome', 'Que nome ela vai ter?']];
/** Tipo, nome, barra mais comprida e mais curta. */
const TIPOS: [Criada['tipo'], string, number, number][] = [['vestido', 'Vestido', 0.13, 0.42], ['blusa', 'Blusa', 0.25, 0.54], ['conjunto', 'Blusa e saia', 0.13, 0.42], ['moletom', 'Moletom', 0.27, 0.5], ['jaqueta', 'Jaqueta', 0.27, 0.52], ['tunica', 'Túnica', 0.13, 0.4]];
/** Tecido, nome e as cores com que ele aparece no rolo. */
const TECIDOS: [Tecido, string, string, string, string][] = [['algodao', 'Algodão', 'rosa', 'branco', 'bolinhas'], ['trico', 'Tricô', 'coral', 'creme', 'liso'], ['jeans', 'Jeans', 'azul', 'creme', 'liso'], ['veludo', 'Veludo', 'roxo', 'lilas', 'liso'], ['cetim', 'Cetim', 'ceu', 'branco', 'liso'], ['borracha', 'De chuva', 'amarelo', 'branco', 'liso']];
const MANGA = 0.46;
const GOLAS: Criada['gola'][] = ['redonda', 'v', 'quadrada', 'canoa', 'alta'];
const CORES_ENF = ['amarelo', 'pink', 'vermelho', 'branco', 'ceu', 'azul', 'mar', 'verde', 'lilas', 'roxo', 'ouro', 'prata'];
const NOMES = 'Arco-íris|Raio de sol|Estrelinha|Jardim|Docinho|Céu azul|Alegria|Florzinha|Passarinho|Abraço|Festa|Nuvenzinha|Amor|Luz do dia|Primavera|Cantiga|Mel|Sorriso|Borboleta|Presente'.split('|');
const sorteia = <T>(l: readonly T[]) => l[(Math.random() * l.length) | 0];
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const POR_DEDO = 46; // distância boa para dedinho de criança

/** Manequim de linho: a mesma forma dela, sem cabeça, num pé de madeira. */
function manequim(): THREE.Group {
  const g = new THREE.Group(); const poeM = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  poeM(oCorpo(), malha({ a: 'creme', b: 'caramelo', tec: 'algodao', corte: { manga: 0.45, barra: 0.21, gola: 'alta' }, fofo: -0.04 })).frustumCulled = false;
  poeM(poe(torno([[0.34, -0.07], [0.37, -0.03], [0.365, 0.0], [0.29, 0.06], [0.12, 0.095], [0, 0.10]], { n: 48, ez: 0.8 }), { p: [0, 1.0, 0.03] }), pano({ a: 'creme' }));
  poeM(poe(torno([[0.07, 0.05], [0.06, 0.07], [0.036, 0.09], [0.052, 0.13], [0.034, 0.165], [0, 0.17]], { n: 32 }), { p: [0, 1.03, 0.03] }), massa('caramelo', { rug: 0.4 }));
  poeM(junta([cilindro(0.045, 0.045, 0.34, { p: [0, 0.17, 0.05] }), poe(torno([[0.05, -0.02], [0.07, 0.03], [0.05, 0.06], [0, 0.06]], { n: 24 }), { p: [0, 0.2, 0.05] })]), metal('ouro', 0.3));
  poeM(torno([[0.37, 0.0], [0.36, 0.03], [0.28, 0.05], [0.1, 0.07], [0, 0.07]], { n: 48 }).translate(0, 0, 0.05), massa('marrom', { rug: 0.4 }));
  return g;
}

export class Atelie {
  aberto = false;
  /** Quanto as perninhas dela mexem no desfile. */
  mexe = 0;
  private g: THREE.Group | null = null; private veste: THREE.Group | null = null; private velhas: THREE.Group[] = [];
  private r!: Roupa; private x!: Criada; private editando = '';
  private passoN: Passo = 'peca'; private sujo = false; private t = 0; private parado = 0;
  private tes = tesoura(); private agu = agulha('pink'); private corta: 'manga' | 'barra' | 'gola' = 'manga'; private snip = 0; private juntou = 0;
  private guia: THREE.InstancedMesh | null = null; private linhas: { p: THREE.Vector3; n: THREE.Vector3; d: THREE.Vector3 }[][] = []; private vez = 0; private feitos = 0; private sozinha = false; private espera = 0;
  private retalhos: { m: THREE.Mesh; v: THREE.Vector3; w: THREE.Vector3; vida: number }[] = [];
  private enf = { tipo: 'flor', cor: 'amarelo' }; private pega = -1;
  private corN: 'a' | 'b' | 'c' = 'a';
  private dedo: { x: number; y: number; v: number; lado: number; mexeu: boolean } | null = null;
  private pos = v3(); private feito = false;
  constructor(private readonly m: Mundo) {}

  private nova(): Roupa {
    const [a, b, c] = sorteia([['ceu', 'branco', 'amarelo'], ['rosa', 'branco', 'mar'], ['menta', 'branco', 'coral'], ['amarelo', 'branco', 'azul'], ['lilas', 'branco', 'pink']]);
    return { id: '', parte: 'corpo', nome: '', preco: 0, nivel: 1, para: 'todos', forma: 'criada', a, b, c, est: 'liso', extra: { tipo: 'vestido', tec: 'algodao', manga: MANGA, barra: 0.13, gola: 'redonda', enf: [] } satisfies Criada };
  }
  /** Entrou na sala: o manequim já está lá com uma roupa. */
  chega(dentro: boolean): void {
    if (!dentro) { this.limpa(); return; }
    if (!this.g) {
      const u = PESO.u; PESO.u = { value: 0 }; // o manequim não respira nem engorda
      this.g = manequim(); PESO.u = u;
      this.g.position.copy(MANEQUIM); this.m.sala().add(this.g); this.g.add(this.tes.obj, this.agu); this.tes.obj.scale.setScalar(1.15); this.agu.scale.setScalar(1.1);
    }
    this.tes.obj.visible = this.agu.visible = false; this.g.rotation.y = -0.22;
    const ult = this.m.e.criadas[0];
    this.poeRoupa(ult ?? { ...this.nova(), a: 'mar', b: 'branco', c: 'amarelo', est: 'bolinhas', extra: { tipo: 'vestido', tec: 'algodao', manga: 0.2, barra: 0.2, gola: 'redonda', linha: true, enf: [['flor', -0.42, 0.83, 'amarelo', 0], ['flor', 0.42, 0.83, 'pink', 0.3]] } satisfies Criada });
  }
  private limpa(): void { for (const o of [this.veste, ...this.velhas]) if (o) { o.removeFromParent(); jogaFora(o, oCorpo()); } this.veste = null; this.velhas = []; }
  private poeRoupa(r: Roupa): void {
    if (this.veste) { this.veste.removeFromParent(); this.velhas.push(this.veste); }
    while (this.velhas.length > 2) jogaFora(this.velhas.shift()!, oCorpo());
    const u = PESO.u; PESO.u = { value: 0 }; const { obj } = vitrine(r, oCorpo()); PESO.u = u;
    obj.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = o.geometry !== oCorpo(); o.receiveShadow = true; o.frustumCulled = false; } });
    this.g!.add((this.veste = obj));
  }

  /* ---------- a oficina ---------- */
  abre(edita?: Roupa): void {
    if (this.aberto || !this.g) return;
    const { m } = this; this.aberto = true; this.feito = false; this.editando = edita?.id ?? '';
    this.r = edita ? structuredClone(edita) : this.nova(); this.x = this.r.extra as Criada; this.x.linha = !!edita;
    document.body.classList.add('no-atelie');
    m.capi.raiz.position.set(0.3, 0, -1.72); m.capi.raiz.rotation.y = 0.62;
    this.vaiPara(edita ? 'cor' : 'peca'); this.poeRoupa(this.r); m.som.fx('sopro', 0.3, 1.2);
  }
  private monta(): HTMLElement {
    const j = $('#janela'); j.className = 'on atelie';
    j.innerHTML = `<div class="cartao balcao"><button class="redondo fechar" aria-label="Sair do ateliê">${I.fechar}</button><div class="trilha">${PASSOS.map(([p, n]) => `<button data-passo="${p}" aria-label="${n}"></button>`).join('')}</div><h3></h3><div class="miolo"></div><div class="segue"><button class="redondo" id="b-atras" aria-label="Voltar um passo">${I.volta}</button><button class="acao verde" id="b-segue"></button></div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { this.m.som.toque(); this.fecha(); };
    j.querySelectorAll<HTMLElement>('[data-passo]').forEach((b) => { b.onclick = () => { if (b.classList.contains('foi')) { this.m.som.toque(); this.vaiPara(b.dataset.passo as Passo); } }; });
    $('#b-atras').onclick = () => { this.m.som.toque(); const i = this.onde(); if (i > 0) this.vaiPara(PASSOS[i - 1][0]); };
    $('#b-segue').onclick = () => this.segue();
    j.onpointerdown = (ev) => { if (ev.target === j) { j.setPointerCapture(ev.pointerId); this.aperta(ev); } };
    j.onpointermove = (ev) => { if (this.dedo) this.puxa(ev); };
    j.onpointerup = j.onpointercancel = (ev) => { if (this.dedo) this.larga(ev); };
    return j;
  }
  private onde(): number { return PASSOS.findIndex(([p]) => p === this.passoN); }
  private segue(): void {
    const { som } = this.m; const i = this.onde();
    if (this.passoN === 'costurar' && !this.x.linha) { som.toque(); this.sozinha = true; return; }
    if (this.passoN === 'nome') { this.guarda(); return; }
    som.brilho(); this.m.capi.agir('palmas'); this.vaiPara(PASSOS[i + 1][0]);
  }
  private vaiPara(p: Passo): void {
    this.passoN = p; this.parado = 0; this.dedo = null; const { m } = this;
    const j = $('#janela').classList.contains('atelie') && $('#janela .miolo') ? $('#janela') : this.monta(); const i = this.onde();
    j.dataset.passo = p;
    j.querySelectorAll<HTMLElement>('[data-passo]').forEach((b, k) => { b.classList.toggle('foi', k < i); b.classList.toggle('ativo', k === i); });
    j.querySelector('h3')!.textContent = PASSOS[i][1]; $('#b-atras').style.visibility = i ? '' : 'hidden';
    this.tes.obj.visible = p === 'cortar'; this.agu.visible = false; this.tiraGuia();
    const c = j.querySelector<HTMLElement>('.miolo')!; c.className = `miolo m-${p}`; c.innerHTML = '';
    ({ peca: () => this.pecas(c), tecido: () => this.tecidos(c), cor: () => this.cores(c), estampa: () => this.estampas(c), cortar: () => this.cortes(c), costurar: () => this.costura(c), enfeites: () => this.enfeites(c), nome: () => this.nomes(c), desfile: () => {} })[p]();
    this.verde(); this.foca(0.5);
    const f = ({ cortar: 'at_corta', costurar: 'at_costura', enfeites: 'at_enfeita', nome: 'at_nome' } as Record<string, string>)[p]; if (f) m.fala(f);
  }
  private verde(): void {
    const b = $('#b-segue'); const auto = this.passoN === 'costurar' && !this.x.linha;
    b.className = `acao ${auto ? 'azul' : 'verde'}`; b.innerHTML = auto ? '<span>Costura para mim</span>' : this.passoN === 'nome' ? '<span>Vestir!</span>' : `${I.certo}<span>Pronto</span>`;
  }
  /** Um cartão com foto que a criança toca para escolher. */
  private cartoes(c: HTMLElement, l: { id: string; nome?: string; foto: (i: HTMLImageElement) => void }[], agora: string, escolhe: (id: string) => void): void {
    c.innerHTML = l.map((o) => `<button data-id="${o.id}" class="${o.id === agora ? 'ativo' : ''}" ${o.nome ? '' : `aria-label="${o.id}"`}><img alt="">${o.nome ? `<span>${o.nome}</span>` : ''}</button>`).join('');
    c.querySelectorAll<HTMLElement>('[data-id]').forEach((b, k) => { l[k].foto(b.querySelector('img')!); b.onclick = () => { this.m.som.bolha(); c.querySelectorAll('.ativo').forEach((o) => o.classList.remove('ativo')); b.classList.add('ativo'); escolhe(l[k].id); this.pulinho(); }; });
  }
  private muda(): void { this.sujo = true; }
  private com(x: Partial<Criada>, r: Partial<Roupa> = {}): Roupa { return { ...this.r, id: 'esboco', ...r, extra: { ...this.x, enf: [], linha: true, ...x } }; }
  private pecas(c: HTMLElement): void {
    this.cartoes(c, TIPOS.map(([t, nome, barra]) => ({ id: t, nome, foto: (i) => foto(i, this.com({ tipo: t, manga: 0.24, barra: barra + 0.07, gola: 'redonda', tec: 'algodao' }, { a: 'rosa', b: 'branco', c: 'pink', est: t === 'jaqueta' || t === 'moletom' ? 'liso' : 'bolinhas' })) })), this.x.tipo, (t) => { const q = TIPOS.find((k) => k[0] === t)!; Object.assign(this.x, { tipo: q[0], manga: MANGA, barra: q[2], enf: [], linha: false }); this.muda(); });
  }
  private tecidos(c: HTMLElement): void { this.cartoes(c, TECIDOS.map(([t, nome, a, b, est]) => ({ id: String(t), nome, foto: (i) => fotoDe(i, { nome: `rolo_${t}`, faz: () => rolo({ a, b, est, tec: t }), rx: 0.3, ry: -0.42 }) })), String(this.x.tec), (t) => { const q = TECIDOS.find((k) => k[0] === t)!; this.x.tec = q[0]; [this.r.a, this.r.b] = [q[2], q[3]]; this.muda(); }); }
  private cores(c: HTMLElement): void {
    c.innerHTML = `<div class="trio">${(['a', 'b', 'c'] as const).map((k) => `<button data-qual="${k}" class="${k === this.corN ? 'ativo' : ''}" aria-label="Cor ${'abc'.indexOf(k) + 1}"><img alt=""></button>`).join('')}</div><div class="linhas"></div>`;
    const deLinha = (i: HTMLImageElement, cor: string) => fotoDe(i, { nome: `linha_${cor}`, faz: () => carretel(cor, 0.12, 0.22), rx: 0.42, ry: 0 });
    const tres = [...c.querySelectorAll<HTMLElement>('[data-qual]')]; const pinta = () => tres.forEach((b) => { const i = b.querySelector('img')!; i.className = ''; deLinha(i, this.r[b.dataset.qual as 'a']); });
    const l = c.querySelector<HTMLElement>('.linhas')!; const lista = Object.keys(CORES).filter((k) => k !== 'ouro' && k !== 'prata');
    const enche = () => this.cartoes(l, lista.map((k) => ({ id: k, foto: (i: HTMLImageElement) => deLinha(i, k) })), this.r[this.corN], (k) => { this.r[this.corN] = k; pinta(); this.muda(); });
    tres.forEach((b) => { b.onclick = () => { this.m.som.toque(); this.corN = b.dataset.qual as 'a'; tres.forEach((o) => o.classList.toggle('ativo', o === b)); enche(); }; });
    pinta(); enche();
  }
  private estampas(c: HTMLElement): void { const { a, b, c: d } = this.r; this.cartoes(c, Object.keys(PANOS).map((k) => ({ id: k, foto: (i) => { fotoDe(i, { nome: `rolo_${a}_${b}_${d}_${k}`, faz: () => rolo({ a, b, c: d, est: k }), rx: 0.3, ry: -0.42 }); } })), this.r.est, (k) => { this.r.est = k; this.muda(); }); }

  /* ---------- cortar ---------- */
  private limites(): [number, number] { const q = TIPOS.find((k) => k[0] === this.x.tipo)!; return [q[2], q[3]]; }
  private cortes(c: HTMLElement): void {
    const [b0, b1] = this.limites();
    c.innerHTML = '<div class="onde"></div><div class="jeitos"></div>'; const onde = c.querySelector<HTMLElement>('.onde')!, jeitos = c.querySelector<HTMLElement>('.jeitos')!;
    const abas: [typeof this.corta, string][] = [['manga', 'Mangas'], ['barra', 'Barra'], ['gola', 'Gola']];
    const enche = () => {
      const op: Partial<Criada>[] = this.corta === 'manga' ? [0, 0.16, 0.3, MANGA].map((manga) => ({ manga })) : this.corta === 'barra' ? [b1, mistura(b0, b1, 0.55), mistura(b0, b1, 0.25), b0].map((barra) => ({ barra })) : GOLAS.map((gola) => ({ gola }));
      this.cartoes(jeitos, op.map((o, i) => ({ id: String(i), foto: (im) => foto(im, this.com(o)) })), '', (i) => { Object.assign(this.x, op[+i]); this.x.linha = false; this.cortou(7); this.muda(); jeitos.querySelectorAll('.ativo').forEach((q) => q.classList.remove('ativo')); });
    };
    onde.innerHTML = abas.map(([k, n]) => `<button data-onde="${k}" class="${k === this.corta ? 'ativo' : ''}">${n}</button>`).join('');
    onde.querySelectorAll<HTMLElement>('button').forEach((b) => { b.onclick = () => { this.m.som.toque(); this.corta = b.dataset.onde as typeof this.corta; onde.querySelectorAll('button').forEach((o) => o.classList.toggle('ativo', o === b)); enche(); this.poeGuia(); }; });
    enche(); this.poeGuia();
  }
  /** Som, tesourada e retalhos caindo do lugar do corte. */
  private cortou(n: number): void {
    this.snip = 0.32; this.m.som.faz('tesoura');
    const u = v3(); const cor = this.r; const mt = pano({ a: cor.a, b: cor.b, c: cor.c, est: cor.est, lado: THREE.DoubleSide }); mt.map!.repeat.multiplyScalar(5);
    for (let i = 0; i < n && this.retalhos.length < 34; i++) {
      const s = Math.random() < 0.5 ? -1 : 1; const x = this.x;
      if (this.corta === 'manga') { u.copy(noBraco(x.manga + 0.03, Math.random() * 6, 0.17)); u.x *= s; } else if (this.corta === 'barra') { const az = (Math.random() - 0.5) * 2.4; u.copy(tor(az, x.barra, longe(x, x.barra, az))); } else u.copy(tor((Math.random() - 0.5) * 0.7, 0.93, 0.08));
      const f = new THREE.Shape(); const q = 0.035 + Math.random() * 0.03; f.moveTo(-q, -q * 0.7); f.lineTo(q * 0.8, -q); f.lineTo(q, q * 0.6); f.lineTo(-q * 0.5, q); f.closePath();
      const o = new THREE.Mesh(chapa(f, 0.008, 0.002, 2), mt); o.position.copy(u); o.castShadow = true; this.g!.add(o);
      this.retalhos.push({ m: o, v: v3((Math.random() - 0.5) * 0.7, 0.3 + Math.random() * 0.5, 0.3 + Math.random() * 0.4), w: v3(Math.random() * 7, Math.random() * 7, Math.random() * 7), vida: 1.5 });
    }
  }
  /** Tracinhos: onde a tesoura vai cortar, ou onde a linha vai passar. */
  private poeGuia(): void {
    this.tiraGuia(); let l: { p: THREE.Vector3; n: THREE.Vector3; d: THREE.Vector3 }[] = [];
    if (this.passoN === 'costurar') l = this.linhas.flat();
    else if (this.passoN === 'cortar' && this.corta !== 'gola') { const q = costuras({ ...this.x, manga: Math.max(0.101, this.x.manga + 0.075), barra: this.x.barra - 0.075 }); l = this.corta === 'manga' ? q.slice(0, -1).flat() : q[q.length - 1]; }
    if (!l.length) return;
    const g = (this.guia = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0125, 0.034, 4, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.25 }), l.length));
    const M = new THREE.Matrix4(); l.forEach(({ p, n, d }, i) => { const b = d.clone().cross(n).normalize(); const z = b.clone().cross(d); g.setMatrixAt(i, M.makeBasis(b, d, z).setPosition(p.clone().addScaledVector(n, 0.018))); g.setColorAt(i, new THREE.Color(0xffffff)); });
    g.frustumCulled = false; this.g!.add(g);
  }
  private tiraGuia(): void { if (!this.guia) return; this.guia.removeFromParent(); this.guia.geometry.dispose(); (this.guia.material as THREE.Material).dispose(); this.guia.dispose(); this.guia = null; }

  /* ---------- costurar ---------- */
  private costura(c: HTMLElement): void {
    c.innerHTML = '<div class="fio"><i></i></div>'; this.sozinha = false; this.vez = this.feitos = 0; this.linhas = costuras(this.x);
    if (this.x.linha) { $('.fio i').style.width = '100%'; return; }
    this.poeGuia(); this.agu.visible = true; this.pos.copy(this.linhas[0][0].p);
  }
  private ponto(): void {
    const l = this.linhas[this.vez]; const antes = this.linhas.slice(0, this.vez).reduce((s, q) => s + q.length, 0); const cor = new THREE.Color(CORES[this.r.c][0]);
    this.guia?.setColorAt(antes + (this.virou ? l.length - 1 - this.feitos : this.feitos), cor); if (this.guia?.instanceColor) this.guia.instanceColor.needsUpdate = true;
    this.feitos++; this.parado = 0; this.m.som.continuo('costura', true, 0.5, 1, 0.06);
    const total = this.linhas.reduce((s, q) => s + q.length, 0); $('.fio i').style.width = `${((antes + this.feitos) / total) * 100}%`;
    if (this.feitos < l.length) return;
    this.m.som.brilho(); this.estrelas(l[l.length >> 1].p); this.vez++; this.feitos = 0; this.virou = false;
    if (this.vez < this.linhas.length) return;
    this.x.linha = true; this.sozinha = false; this.agu.visible = false; this.tiraGuia(); this.muda(); this.verde(); this.m.capi.agir('comemora'); this.pulinho();
  }
  private virou = false;
  private doPonto(i: number): { p: THREE.Vector3; n: THREE.Vector3 } | undefined { const l = this.linhas[this.vez]; return l?.[this.virou ? l.length - 1 - i : i]; }

  /* ---------- enfeitar ---------- */
  private enfeites(c: HTMLElement): void {
    c.innerHTML = '<div class="tipos"></div><div class="linhinhas"></div>'; const tipos = c.querySelector<HTMLElement>('.tipos')!, tintas = c.querySelector<HTMLElement>('.linhinhas')!;
    const enche = () => this.cartoes(tipos, Object.keys(ENFEITES).map((k) => ({ id: k, foto: (i) => fotoDe(i, { nome: `enf_${k}_${this.enf.cor}`, faz: () => { const g = new THREE.Group(); ENFEITES[k](this.enf.cor).forEach((q) => g.add(new THREE.Mesh(q.g, q.m))); return g; }, rx: 0.18, ry: -0.35 }) })), this.enf.tipo, (k) => { this.enf.tipo = k; });
    tintas.innerHTML = CORES_ENF.map((k) => `<button data-cor="${k}" aria-label="${CORES[k][1]}" class="${k === this.enf.cor ? 'ativo' : ''}" style="--c:#${CORES[k][0].toString(16).padStart(6, '0')}"></button>`).join('');
    tintas.querySelectorAll<HTMLElement>('button').forEach((b) => { b.onclick = () => { this.m.som.toque(); this.enf.cor = b.dataset.cor!; tintas.querySelectorAll('button').forEach((o) => o.classList.toggle('ativo', o === b)); enche(); }; });
    enche();
  }
  /** O ponto da roupa que está debaixo do dedo. */
  private acha(x: number, y: number): [number, number] | null {
    let [melhor, quem] = [30, null as [number, number] | null]; const b = this.x.barra;
    for (let h = b + 0.07; h < 0.93; h += 0.025) for (let az = -1.35; az < 1.36; az += 0.05) { const q = this.naTela(tor(az, h, longe(this.x, h, az))); const d = Math.hypot(q.x - x, q.y - y); if (d < melhor) { melhor = d; quem = [az, h]; } }
    return quem;
  }

  /* ---------- dedo ---------- */
  private naTela(p: THREE.Vector3): { x: number; y: number } {
    const v = this.g!.localToWorld(p.clone()).project(this.m.cam); const r = $('#tela').getBoundingClientRect();
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
  }
  private aperta(ev: PointerEvent): void {
    const { x } = this; const c = this.naTela(v3(0, 0.6, 0.5)); this.parado = 0;
    this.dedo = { x: ev.clientX, y: ev.clientY, v: this.corta === 'manga' ? x.manga : this.corta === 'barra' ? x.barra : GOLAS.indexOf(x.gola), lado: ev.clientX >= c.x ? 1 : -1, mexeu: false };
    if (this.passoN === 'costurar') this.puxa(ev);
    if (this.passoN !== 'enfeites') return;
    this.pega = x.enf.findIndex(([, az, y]) => { const q = this.naTela(tor(az, y, longe(x, y, az))); return Math.hypot(q.x - ev.clientX, q.y - ev.clientY) < 28; });
    if (this.pega >= 0) { this.m.som.toque(); return; }
    const p = this.acha(ev.clientX, ev.clientY); if (!p) return;
    if (x.enf.length >= 16) { this.m.som.nao(); this.m.aviso('Já tem bastante enfeite!'); return; }
    x.enf.push([this.enf.tipo, p[0], p[1], this.enf.cor, +((Math.random() - 0.5) * 0.4).toFixed(2)] as Enfeite); this.pega = x.enf.length - 1;
    this.m.som.moeda(); this.estrelas(tor(p[0], p[1], longe(x, p[1], p[0]) + 0.05), 4); this.muda();
  }
  private puxa(ev: PointerEvent): void {
    const { x } = this; const d = this.dedo!; const [dx, dy] = [ev.clientX - d.x, ev.clientY - d.y]; this.parado = 0;
    if (this.passoN === 'cortar') {
      const antes = { ...x };
      if (this.corta === 'manga') {
        const [a, b] = [0, 0.5].map((t) => { const p = noBraco(t); p.x *= d.lado; return this.naTela(p); }); const [ex, ey] = [b.x - a.x, b.y - a.y];
        const v = d.v + ((dx * ex + dy * ey) / (ex * ex + ey * ey)) * 0.5; x.manga = v < 0.075 ? 0 : Math.min(MANGA, v);
      } else if (this.corta === 'barra') { const [a, b] = [0.6, 0.2].map((y) => this.naTela(v3(0, y, 0.6))); const [q0, q1] = this.limites(); x.barra = THREE.MathUtils.clamp(d.v - (dy / (b.y - a.y)) * 0.4, q0, q1); } else { const i = THREE.MathUtils.clamp(Math.round(d.v + (dx + dy) / 44), 0, GOLAS.length - 1); x.gola = GOLAS[i]; }
      const mudou = Math.abs(x.manga - antes.manga) + Math.abs(x.barra - antes.barra) + (x.gola === antes.gola ? 0 : 0.05); if (!mudou) return;
      d.mexeu = true; this.juntou += mudou; x.linha = false; this.muda();
      if (this.juntou > 0.035) { this.juntou = 0; this.cortou(x.manga < antes.manga || x.barra > antes.barra || x.gola !== antes.gola ? 3 : 0); }
    } else if (this.passoN === 'costurar' && !x.linha && !this.sozinha) {
      if (!this.feitos) { const l = this.linhas[this.vez]; if (!l) return; const [a, b] = [l[0], l[l.length - 1]].map((q) => { const s = this.naTela(q.p); return Math.hypot(s.x - ev.clientX, s.y - ev.clientY); }); this.virou = b < a; }
      for (let salto = 0; salto < 4; salto++) {
        const q = this.doPonto(this.feitos + salto); if (!q) break; const s = this.naTela(q.p);
        if (Math.hypot(s.x - ev.clientX, s.y - ev.clientY) < POR_DEDO * 0.62) { const v = this.vez; for (let k = 0; k <= salto && this.vez === v; k++) this.ponto(); if (this.vez !== v || x.linha) return; salto = -1; }
      }
    } else if (this.passoN === 'enfeites' && this.pega >= 0 && (d.mexeu || Math.hypot(dx, dy) > 9)) {
      d.mexeu = true; const p = this.acha(ev.clientX, ev.clientY); const q = x.enf[this.pega];
      if (p && q) { q[1] = p[0]; q[2] = p[1]; this.muda(); }
    } else if (this.passoN !== 'enfeites') this.gira = THREE.MathUtils.clamp(dx * 0.009, -2.6, 2.6);
  }
  private gira = 0;
  private larga(ev: PointerEvent): void {
    const d = this.dedo!; this.dedo = null; this.gira = 0;
    if (this.passoN === 'cortar' && d.mexeu) this.cortou(6);
    if (this.passoN === 'enfeites' && this.pega >= 0) { // soltou fora da roupa: tira o enfeite
      if (d.mexeu && !this.acha(ev.clientX, ev.clientY)) { this.x.enf.splice(this.pega, 1); this.m.som.fx('sopro', 0.25, 1.5); this.muda(); }
      this.pega = -1;
    }
  }
  private estrelas(p: THREE.Vector3, n = 9): void { const q = this.g!.localToWorld(p.clone()); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; this.m.solta('brilho', q, 0.035 + Math.random() * 0.035, v3(Math.cos(a) * 0.9, 0.5 + Math.sin(a) * 0.9, 0.6), 0.7, 1.6); } }
  private salto = 0;
  private pulinho(): void { this.salto = 1; }

  /* ---------- nome, guardar e desfile ---------- */
  private nomes(c: HTMLElement): void {
    if (!this.r.nome) this.r.nome = sorteia(NOMES);
    c.innerHTML = '<input maxlength="16" autocomplete="off" aria-label="Nome da roupa"><div class="ideias"></div>'; const i = c.querySelector('input')!; i.value = this.r.nome;
    i.oninput = () => { this.r.nome = i.value.trim(); }; i.onkeydown = (ev) => { if (ev.key === 'Enter') i.blur(); };
    const q = c.querySelector<HTMLElement>('.ideias')!;
    const enche = () => { const l = NOMES.filter((n) => n !== i.value).sort(() => Math.random() - 0.5).slice(0, 5); q.innerHTML = l.map((n) => `<button>${n}</button>`).join(''); q.querySelectorAll('button').forEach((b) => { b.onclick = () => { this.m.som.bolha(); i.value = this.r.nome = b.textContent!; enche(); }; }); };
    enche();
  }
  private guarda(): void {
    const { m, r } = this; const { e } = m; r.nome = nomeLimpo(r.nome, 16) || sorteia(NOMES);
    for (const q of this.x.enf) { q[1] = +q[1].toFixed(3); q[2] = +q[2].toFixed(3); }
    const i = e.criadas.findIndex((o) => o.id === this.editando);
    if (i >= 0) e.criadas[i] = r; else { r.id = `cria_${Date.now().toString(36)}`; e.criadas.unshift(r); if (e.criadas.length > 40) e.criadas.pop(); }
    this.editando = r.id; e.usa.corpo = r.id; this.feito = true; m.salva(); m.veste(); this.desfila();
  }
  private desfila(): void {
    const { m } = this; this.passoN = 'desfile'; this.t = 0; this.tes.obj.visible = this.agu.visible = false;
    const j = $('#janela'); j.className = 'on atelie desfile'; j.innerHTML = ''; this.g!.visible = false;
    m.capi.raiz.position.set(-2.7, 0, -0.5); m.capi.raiz.rotation.y = 1.4; m.som.festa(); this.foca(0.9);
  }
  /** Chega andando, se olha no espelho, vira para a criança e dá uma voltinha. */
  private desfile(dt: number): void {
    const { m } = this; const r = m.capi.raiz; const de = this.t; this.t += dt; const t = this.t; const passou = (x: number) => de < x && t >= x;
    const k = Math.min(1, t / 1.9); r.position.set(mistura(-2.7, -0.62, k), 0, mistura(-0.5, -0.3, k)); this.mexe = k < 1 ? 1 : 0;
    const quer = t < 1.9 ? 1.45 : t < 4.4 ? 2.5 : 0; r.rotation.y += Math.atan2(Math.sin(quer - r.rotation.y), Math.cos(quer - r.rotation.y)) * (1 - Math.exp(-dt * 5));
    if (passou(1.95)) m.capi.freia(); if (passou(2.5)) { m.capi.acenar(); m.som.brilho(); m.coracoes(4); }
    if (passou(4.4)) m.fala('at_desfile'); if (passou(5.1)) { m.capi.agir('gira'); m.som.festa(); m.brilhos(14); m.coracoes(6); }
    if (passou(6.3)) this.fim();
  }
  private fim(): void {
    const { m } = this; const n = m.premio(); const j = $('#janela'); j.className = 'on atelie desfile fim';
    j.innerHTML = `<div class="desfilou"><strong></strong>${n ? `<em>+${n}${I.moeda}</em>` : ''}</div><div class="apos-desfile"><button class="acao verde" id="b-chega">${I.certo}<span>Adorei!</span></button><button class="acao azul" id="b-outra"><span>Criar outra</span></button><button class="acao ouro" id="b-arruma"><span>Mudar</span></button></div>`;
    j.querySelector('strong')!.textContent = this.r.nome;
    $('#b-chega').onclick = () => { m.som.toque(); this.fecha(); };
    $('#b-outra').onclick = () => { m.som.toque(); this.fecha(); this.abre(); };
    $('#b-arruma').onclick = () => { m.som.toque(); const r = this.r; this.fecha(); this.abre(r); };
  }
  fecha(): void {
    if (!this.aberto) return; const { m } = this; const j = $('#janela');
    this.aberto = false; this.mexe = 0; this.dedo = null; this.tiraGuia(); this.tes.obj.visible = this.agu.visible = false;
    for (const q of this.retalhos) { q.m.removeFromParent(); q.m.geometry.dispose(); } this.retalhos = [];
    j.className = ''; j.innerHTML = ''; delete j.dataset.passo; j.onpointerdown = j.onpointermove = j.onpointerup = j.onpointercancel = null; document.body.classList.remove('no-atelie');
    m.capi.raiz.position.set(0, 0, 0); m.capi.raiz.rotation.y = 0; this.g!.visible = true; if (!this.feito) this.chega(true); else this.g!.rotation.y = -0.22;
    fechaEstudio(); m.veste(); m.salva(); m.fechou();
  }
  /** O armário das roupas que ela criou. */
  minhas(): void {
    const { m } = this; const { e } = m; const j = $('#janela'); let qual = '';
    if (!e.criadas.length) { m.aviso('Crie a sua primeira roupa!'); this.abre(); return; }
    j.className = 'on minhas'; j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Minhas criações</h2><div class="grade"></div><div class="opcao"><button class="acao verde" id="b-usa"><span>Vestir</span></button><button class="acao azul" id="b-muda"><span>Mudar</span></button><button class="redondo" id="b-tira" aria-label="Guardar para sempre na caixa">${I.fechar}</button></div></div>`;
    const fecha = () => { j.className = ''; j.innerHTML = ''; fechaEstudio(); }; const op = j.querySelector<HTMLElement>('.opcao')!; const g = j.querySelector<HTMLElement>('.grade')!; let certeza = false;
    const enche = () => {
      g.innerHTML = e.criadas.map((r) => `<button data-cria="${r.id}" class="${r.id === qual ? 'usa' : ''}"><img alt=""><strong></strong></button>`).join('');
      g.querySelectorAll<HTMLElement>('[data-cria]').forEach((b) => { const r = achaRoupa(b.dataset.cria!)!; b.querySelector('strong')!.textContent = r.nome; foto(b.querySelector('img')!, r); b.onclick = () => { m.som.bolha(); qual = r.id; certeza = false; g.querySelectorAll('.usa').forEach((o) => o.classList.remove('usa')); b.classList.add('usa'); op.classList.add('on'); }; });
    };
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.som.toque(); fecha(); };
    $('#b-usa').onclick = () => { e.usa.corpo = qual; m.salva(); m.veste(); fecha(); m.som.festa(); m.capi.agir('gira'); m.brilhos(10); };
    $('#b-muda').onclick = () => { m.som.toque(); const r = achaRoupa(qual)!; fecha(); this.abre(r); };
    $('#b-tira').onclick = () => {
      if (!certeza) { certeza = true; m.som.nao(); m.aviso('Toque de novo para jogar fora.'); return; }
      e.criadas = e.criadas.filter((r) => r.id !== qual); if (e.usa.corpo === qual) { e.usa.corpo = ''; m.veste(); } m.som.fx('sopro', 0.3, 1.2); m.salva(); qual = ''; certeza = false; op.classList.remove('on'); if (e.criadas.length) enche(); else fecha();
    };
    enche();
  }

  /* ---------- câmera e tempo ---------- */
  foca(seg = 0): void {
    const { cam } = this.m; const { l, a } = this.m.tela(); const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    if (this.passoN === 'desfile') { const alto = Math.max(2.9, (2.55 * a) / l); const d = alto / 2 / t; const y = 0.98 - (alto - 2.9) * 0.24; this.m.olha(v3(-0.16, y + 0.3, d - 0.4), v3(-0.16, y, -0.4), seg); return; } // os botões ficam embaixo
    const p = document.querySelector<HTMLElement>('.atelie .balcao')?.offsetTop; if (!p) return;
    const topo = Math.min(78, a * 0.12); const livre = Math.max(130, p - topo - 14); const perto = this.passoN === 'cortar' || this.passoN === 'costurar' || this.passoN === 'enfeites';
    const cabe = Math.max(((perto ? 1.16 : 1.36) * a) / livre, ((perto ? 2 : 2.35) * a) / l); const d = cabe / 2 / t; const meio = 0.62 + cabe * ((topo + livre / 2) / a - 0.5); const c = MANEQUIM;
    const x = c.x - (perto ? 0 : 0.1); this.m.olha(v3(x, Math.max(0.7, meio + d * 0.1), c.z + d + 0.3), v3(x, meio, c.z + 0.1), seg);
  }
  passo(dt: number): void {
    if (this.g) this.g.scale.setScalar(1);
    if (!this.aberto) return;
    if (this.passoN === 'desfile') { this.reflete(); this.desfile(dt); return; }
    if (this.sujo) { this.sujo = false; this.poeRoupa(this.r); if ((this.passoN as Passo) === 'cortar') this.poeGuia(); }
    const g = this.g!; const agora = performance.now() / 1000; const passo = this.passoN as Passo; this.parado += dt; if (this.parado > 0.3) this.m.som.continuo('costura', false, 0, 1, 0.12);
    this.salto = Math.max(0, this.salto - dt * 2.6); g.scale.set(1 + Math.sin(this.salto * 9.4) * 0.03 * this.salto, 1 - Math.sin(this.salto * 9.4) * 0.03 * this.salto, 1);
    g.rotation.y += ((passo === 'cortar' || passo === 'costurar' || passo === 'enfeites' ? 0 : this.dedo ? this.gira : Math.sin(agora * 0.6) * 0.3) - g.rotation.y) * (1 - Math.exp(-dt * 7));
    if (passo === 'cortar') this.moveTesoura(dt, agora);
    if (this.guia && passo === 'cortar') (this.guia.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3 + 0.25 * Math.sin(agora * 5);
    if (passo === 'costurar' && this.agu.visible) {
      if (this.sozinha) { this.espera -= dt; if (this.espera <= 0) { this.espera = 0.07; this.ponto(); } }
      const q = this.doPonto(this.feitos); // a agulha sobe e desce em cima do próximo ponto
      if (q) { this.pos.lerp(q.p, 1 - Math.exp(-dt * 16)); this.agu.position.copy(this.pos).addScaledVector(q.n, 0.05 + 0.05 * Math.abs(Math.sin(agora * (this.dedo || this.sozinha ? 18 : 4)))); this.agu.rotation.set(0.5, 0, -0.5); }
    }
    for (let i = this.retalhos.length - 1; i >= 0; i--) { const q = this.retalhos[i]; q.vida -= dt; q.v.y -= dt * 3.4; q.v.multiplyScalar(1 - dt * 0.8); q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; if (q.m.position.y < 0.02) { q.m.position.y = 0.02; q.v.set(0, 0, 0); q.w.set(0, 0, 0); } if (q.vida < 0.3) q.m.scale.setScalar(Math.max(0.01, q.vida / 0.3)); if (q.vida <= 0) { q.m.removeFromParent(); q.m.geometry.dispose(); (q.m.material as THREE.Material).dispose(); this.retalhos.splice(i, 1); } }
  }
  private moveTesoura(dt: number, agora: number): void {
    const { x } = this; const o = this.tes.obj; const M = new THREE.Matrix4(); const p = v3(); const convida = !this.dedo && this.parado > 1.2 ? Math.sin(agora * 3) * 0.035 : 0;
    if (this.corta === 'manga') { const t = Math.max(0.03, x.manga) + 0.05 + convida; const lado = this.dedo?.lado ?? 1; const cima = v3(0.45, 0.869, 0.207), fora = v3(-0.418, 0, 0.908), eixo = v3(0.789, -0.495, 0.364); for (const v of [cima, fora, eixo]) v.x *= lado; const b = noBraco(t, 0, 0.23); b.x *= lado; p.copy(b).addScaledVector(cima, -0.17); M.makeBasis(cima.clone().cross(fora), cima, fora); } else if (this.corta === 'barra') { const y = x.barra - 0.03 + convida; p.set(0.44, y, 0.42 + longe(x, x.barra)); M.makeBasis(v3(0, 1, 0), v3(-1, 0, 0), v3(0, 0, 1)); } else { p.set(convida * 2 + 0.02, 1.17, 0.62); M.makeBasis(v3(-1, 0, 0), v3(0, -1, 0), v3(0, 0, 1)); }
    const q = new THREE.Quaternion().setFromRotationMatrix(M); const k = this.dedo ? 1 - Math.exp(-dt * 26) : 1 - Math.exp(-dt * 9); o.position.lerp(p, k); o.quaternion.slerp(q, k);
    this.snip = Math.max(0, this.snip - dt); this.tes.abre(this.snip > 0 ? 0.06 + 0.26 * Math.abs(Math.cos(this.snip * 28)) : 0.26 + 0.07 * Math.sin(agora * 3));
  }
  private vezes = 0;
  /** A capibara vestida e as luzes aparecem no espelho. */
  private reflete(): void { if (this.vezes++ % 12) return; this.m.capi.raiz.traverse((o) => o.layers.enable(NO_ESPELHO)); this.m.cena.traverse((o) => { if ((o as THREE.Light).isLight) o.layers.enable(NO_ESPELHO); }); }
}
