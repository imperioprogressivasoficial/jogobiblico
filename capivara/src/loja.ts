import { seguro } from './texto';
import * as THREE from 'three';
import './loja.css';
import type { Capivara } from './capivara';
import { achaRoupa, daParte, type Roupa } from './catalogo';
import { nivel, type Estado, type Parte } from './dados';
import { LANCHE } from './dinheiro';
import { pano } from './estampas';
import { fechaEstudio, foto } from './foto';
import { I } from './icones';
import { chapa, junta, poe, sup, tubo, v3 } from './modela';
import type { Som } from './som';

/* A loja de roupas: prova na hora, compra com as moedas do jogo e guarda no armário. */
interface Mundo {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Scene; cam: THREE.PerspectiveCamera;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void; tela(): { l: number; a: number };
  veste(usa?: Partial<Record<Parte, string>>): void; aviso(t: string): void; /** Conversa antes de gastar tudo. */ aconselha?(segue: () => void): boolean; comprou(): void; salva(): void; pinta(): void; fechou(): void; edita?(r: Roupa): void;
}
/** Abas: a parte, o desenho (foto de uma peça), altura do foco e quanto do corpo aparece, e para que lado ela vira. */
const ABAS: [Parte, string, string, number, number, number][] = [
  ['cabeca', 'Chapéus e laços', 'lacao_c0', 1.7, 1.42, 0], ['rosto', 'Óculos', 'coracao_r0', 1.52, 1.12, 0], ['pescoco', 'Colares e gravatas', 'borboleta_p2', 1.12, 1.3, 0], ['corpo', 'Blusas e vestidos', 'camiseta_c0', 0.9, 1.7, 0], ['maos', 'Luvas', 'mitene_m1', 0.9, 1.6, 0], ['pes', 'Botas e sapatos', 'galocha_p1', 0.44, 1.25, 0], ['costas', 'Mochilas e asas', 'escolar_c0', 0.95, 1.8, Math.PI - 0.62],
];
type Filtro = 'todos' | 'menina' | 'menino' | 'meus';
const FILTROS: [Filtro, string, string][] = [['todos', 'Todos', './arte/i/loja.webp'], ['menina', 'Menina', 'lacao_c2'], ['menino', 'Menino', 'bone_c0'], ['meus', 'Meus', './arte/i/alegria.webp']];

const { PI } = Math;
/** Cantinho do provador: parede listrada, cortina, tapete e as araras com roupas penduradas. */
function provador(): THREE.Group {
  const g = new THREE.Group();
  const poeM = <M extends THREE.Material>(geo: THREE.BufferGeometry, m: M, sombra = true) => { const o = new THREE.Mesh(geo, m); o.receiveShadow = true; o.castShadow = sombra; g.add(o); return o; };
  const parede = pano({ a: 'creme', b: 'bebe', est: 'risca', rep: 1 }); parede.map!.repeat.set(9, 5); parede.bumpMap!.repeat.set(24, 14);
  poeM(new THREE.PlaneGeometry(14, 8).translate(0, 3.6, -2.2), parede, false);
  const rodape = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.5 }), madeira = new THREE.MeshStandardMaterial({ color: 0xc98d54, roughness: 0.55 }), ouro = new THREE.MeshStandardMaterial({ color: 0xe9b04a, roughness: 0.28, metalness: 0.9, envMapIntensity: 2.4 });
  poeM(new THREE.BoxGeometry(14, 0.26, 0.08).translate(0, 0.13, -2.16), rodape);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 9).rotateX(-PI / 2).translate(0, -0.012, 1.6), madeira); chao.receiveShadow = true; g.add(chao);
  for (let i = -8; i <= 8; i++) poeM(new THREE.BoxGeometry(0.012, 0.004, 9).translate(i * 0.62, -0.01, 1.6), new THREE.MeshStandardMaterial({ color: 0x9c6636, roughness: 0.8 }), false);
  // tapete redondo de tricô
  const tap = pano({ a: 'rosa', tec: 'trico' }), beira = pano({ a: 'creme', tec: 'trico' });
  poeM(new THREE.CylinderGeometry(1.3, 1.32, 0.02, 72).translate(0, -0.006, 0.1), beira, false); poeM(new THREE.CylinderGeometry(1.12, 1.12, 0.024, 72).translate(0, -0.005, 0.1), tap, false);
  // cortinas dos dois lados
  const cort = pano({ a: 'coral', tec: 'veludo', lado: THREE.DoubleSide });
  for (const s of [1, -1]) poeM(sup(90, 20, (u, v) => { const x = 1.72 + u * 1.35; const cinta = 1 - 0.42 * Math.exp(-(((v - 0.62) / 0.16) ** 2)); return v3(s * (3.07 - (3.07 - x) * cinta), 3.5 - v * 3.5, -1.55 + 0.1 * Math.sin(u * 44) * (0.6 + 0.4 * v)); }, { ru: 6, rv: 6 }), cort, false);
  poeM(new THREE.CylinderGeometry(0.035, 0.035, 8, 16).rotateZ(PI / 2).translate(0, 3.42, -1.55), ouro, false);
  // araras com roupas
  const cores = [['mar', 'bolinhas'], ['amarelo', 'liso'], ['lilas', 'listras'], ['menta', 'liso'], ['coral', 'xadrez'], ['ceu', 'estrelas']];
  const camisa = () => { const f = new THREE.Shape(); f.moveTo(-0.11, 0.3); f.quadraticCurveTo(0, 0.2, 0.11, 0.3); f.lineTo(0.27, 0.22); f.lineTo(0.36, 0.02); f.lineTo(0.25, -0.04); f.lineTo(0.21, 0.04); f.lineTo(0.22, -0.34); f.quadraticCurveTo(0, -0.38, -0.22, -0.34); f.lineTo(-0.21, 0.04); f.lineTo(-0.25, -0.04); f.lineTo(-0.36, 0.02); f.lineTo(-0.27, 0.22); f.closePath(); return chapa(f, 0.07, 0.03); };
  for (const s of [1, -1]) {
    const x = 1.42 * s;
    poeM(junta([tubo([[x - 0.42, 0, -1], [x - 0.42, 1.5, -1], [x - 0.36, 1.58, -1], [x + 0.36, 1.58, -1], [x + 0.42, 1.5, -1], [x + 0.42, 0, -1]], 0.026, { n: 60 }), ...[-1, 1].map((k) => poe(new THREE.CapsuleGeometry(0.03, 0.4, 6, 12), { g: [PI / 2, 0, 0], p: [x + 0.42 * k, 0.03, -1] }))]), ouro);
    cores.slice(s > 0 ? 0 : 3, s > 0 ? 3 : 6).forEach(([c, est], i) => {
      const px = x - 0.24 + i * 0.24;
      const r = poeM(camisa().rotateY(PI / 2 - 0.5 * s).translate(px, 1.12, -1), pano({ a: c, b: 'branco', est }));
      r.material.map!.repeat.multiplyScalar(2.2);
      poeM(tubo([[px, 1.4, -1], [px, 1.52, -1], [px + 0.03, 1.6, -1], [px, 1.63, -1], [px - 0.03, 1.6, -1]], 0.009, { n: 20, l: 6 }), ouro);
    });
  }
  g.visible = false;
  return g;
}

export class Loja {
  aberta = false;
  private aba: Parte = 'cabeca'; private filtro: Filtro = 'todos';
  private prova: Partial<Record<Parte, string>> = {};
  private escolhida = '';
  private cenario: THREE.Group | null = null;
  private antes: { p: THREE.Vector3; r: number; s: number; vis: THREE.Object3D[]; fog: THREE.Scene['fog'] } | null = null;
  private giro = 0; private dedo: { x: number; g: number } | null = null; private solto = 0;
  constructor(private readonly m: Mundo) {}

  abre(parte?: Parte): void {
    if (this.aberta) return;
    const { m } = this; const { capi, cena } = m; const r = capi.raiz;
    this.aberta = true; if (parte) this.aba = parte;
    if (!this.cenario) cena.add((this.cenario = provador()));
    this.antes = { p: r.position.clone(), r: r.rotation.y, s: r.scale.x, vis: cena.children.filter((o) => o !== r && o !== this.cenario && !(o as THREE.Light).isLight && !(o as THREE.DirectionalLight).target && o.visible), fog: cena.fog };
    this.antes.vis.forEach((o) => { o.visible = false; }); cena.fog = null; this.cenario.visible = true;
    r.position.set(0, 0, 0); r.scale.setScalar(1);
    m.som.fx('sopro', 0.35, 1.2);
    const j = document.querySelector<HTMLElement>('#janela')!;
    j.className = 'on lojinha'; document.body.classList.add('na-loja');
    j.innerHTML = `<div class="prova"><strong></strong><button class="acao verde" id="b-compra"></button></div>
      <div class="cartao balcao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>
      <div class="tipos">${ABAS.map(([p, n]) => `<button data-aba="${p}" aria-label="${n}"><img alt=""></button>`).join('')}</div>
      <div class="filtros">${FILTROS.map(([f, n]) => `<button data-filtro="${f}"><img alt=""><span>${n}</span></button>`).join('')}</div>
      <div class="vitrine"></div></div>`;
    j.querySelectorAll<HTMLImageElement>('[data-aba] img').forEach((i, k) => foto(i, achaRoupa(ABAS[k][2])!));
    j.querySelectorAll<HTMLImageElement>('[data-filtro] img').forEach((i, k) => { const f = FILTROS[k][2]; if (f[0] === '.') { i.className = 'pronta'; i.src = f; } else foto(i, achaRoupa(f)!); });
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { m.som.toque(); this.fecha(); };
    j.querySelectorAll<HTMLElement>('[data-aba]').forEach((b) => { b.onclick = () => { m.som.toque(); this.aba = b.dataset.aba as Parte; this.escolhida = this.prova[this.aba] ?? ''; this.enche(); this.foca(0.6); }; });
    j.querySelectorAll<HTMLElement>('[data-filtro]').forEach((b) => { b.onclick = () => { m.som.toque(); this.filtro = b.dataset.filtro as Filtro; this.enche(); }; });
    j.querySelector<HTMLElement>('#b-compra')!.onclick = () => this.botao();
    // arrastar em cima gira a capibara para ver de todos os lados
    j.onpointerdown = (ev) => { if (ev.target === j) { this.dedo = { x: ev.clientX, g: this.giro }; j.setPointerCapture(ev.pointerId); } };
    j.onpointermove = (ev) => { if (this.dedo) { this.giro = this.dedo.g + (ev.clientX - this.dedo.x) * 0.011; this.solto = 5; } };
    j.onpointerup = j.onpointercancel = () => { this.dedo = null; };
    this.escolhida = ''; this.enche(); this.foca();
  }
  fecha(): void {
    if (!this.aberta) return;
    const { m } = this; const a = this.antes!; const r = m.capi.raiz;
    this.aberta = false; this.prova = {}; this.escolhida = '';
    a.vis.forEach((o) => { o.visible = true; }); m.cena.fog = a.fog; this.cenario!.visible = false;
    r.position.copy(a.p); r.scale.setScalar(a.s); r.rotation.y = a.r; this.giro = 0;
    const j = document.querySelector<HTMLElement>('#janela')!;
    j.className = ''; j.innerHTML = ''; j.onpointerdown = j.onpointermove = j.onpointerup = j.onpointercancel = null; document.body.classList.remove('na-loja');
    fechaEstudio(); m.veste(); m.salva(); m.fechou();
  }
  /** A câmera chega perto da parte que a criança está vendo. */
  foca(seg = 0): void {
    if (!this.aberta) return;
    const { cam, capi } = this.m; const { l, a } = this.m.tela();
    const [, , , y, alto, lado] = ABAS.find((x) => x[0] === this.aba)!;
    const painel = document.querySelector<HTMLElement>('.balcao')!.offsetTop; const topo = Math.min(76, a * 0.12); const livre = Math.max(110, painel - topo - (a > 640 ? 100 : 78)); // sobra lugar para o botão de comprar
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); const k = 0.55 + 0.45 * capi.tamanho;
    const cabe = Math.max((alto * k * a) / livre, (1.75 * k * a) / l); const d = cabe / 2 / t;
    const yy = y * (this.aba === 'cabeca' || this.aba === 'rosto' ? 0.08 + 0.92 * capi.tamanho + (1 - capi.tamanho) * 0.35 : capi.tamanho);
    const meio = yy + cabe * ((topo + livre / 2) / a - 0.5);
    this.m.olha(v3(0, Math.max(this.aba === 'pes' ? 1.5 : 0.7, meio + 0.05 * d), d + 0.25), v3(0, meio, 0), seg); // nunca por baixo do chão
    if (this.solto <= 0 || seg) { this.solto = 0; this.giro = ((this.giro + PI) % (2 * PI)) - PI; } this.alvo = lado;
  }
  private alvo = 0;
  passo(dt: number): void {
    if (!this.aberta) return;
    const r = this.m.capi.raiz;
    for (const o of this.m.cena.children) if (o.visible && o.type === 'Group' && o !== r && o !== this.cenario) { o.visible = false; if (!this.antes!.vis.includes(o)) this.antes!.vis.push(o); } // o que chegou depois
    if (!this.dedo && this.solto > 0) this.solto -= dt;
    if (!this.dedo && this.solto <= 0) { const falta = Math.atan2(Math.sin(this.alvo - this.giro), Math.cos(this.alvo - this.giro)); this.giro += falta * (1 - Math.exp(-dt * 4)); }
    r.position.x = r.position.z = 0; r.position.y = 0;
    r.rotation.y = this.giro;
  }
  private usando(p: Parte): string { return this.prova[p] ?? this.m.e.usa[p]; }
  private lista(): Roupa[] {
    const { e } = this.m; const n = nivel(e.xp); const f = this.filtro;
    const l = daParte(this.aba).filter((r) => (!r.festa || e.tem.includes(r.id)) && (f === 'todos' ? true : f === 'meus' ? e.tem.includes(r.id) || !!r.extra : r.para === f || r.para === 'todos'));
    // o que já dá para levar vem primeiro; o que ainda está fechado fica no fim
    const espera = (r: Roupa) => +(r.nivel > n && !this.tem(r));
    return l.sort((a, b) => espera(a) - espera(b));
  }
  private enche(): void {
    const j = document.querySelector<HTMLElement>('#janela')!;
    j.querySelectorAll<HTMLElement>('[data-aba]').forEach((b) => b.classList.toggle('ativo', b.dataset.aba === this.aba));
    j.querySelectorAll<HTMLElement>('[data-filtro]').forEach((b) => b.classList.toggle('ativo', b.dataset.filtro === this.filtro));
    const v = j.querySelector<HTMLElement>('.vitrine')!; const l = this.lista(); const { e } = this.m; const n = nivel(e.xp);
    v.innerHTML = l.length ? l.map((r) => `<button data-roupa="${r.id}" aria-label="${seguro(r.nome)}"><img alt=""><span></span></button>`).join('') : '<p>Aqui ficam as roupinhas que eu já tenho.</p>';
    v.scrollTop = 0;
    v.querySelectorAll<HTMLElement>('[data-roupa]').forEach((b, i) => { const r = l[i]; foto(b.querySelector('img')!, r); b.classList.toggle('preso', r.nivel > n && !this.tem(r)); b.onclick = () => this.toca(r); });
    this.marca();
  }
  private tem(r: Roupa): boolean { return !!r.extra || this.m.e.tem.includes(r.id); }
  /** Atualiza as etiquetas e o botão sem refazer a vitrine. */
  private marca(): void {
    const j = document.querySelector<HTMLElement>('#janela')!; const { e } = this.m; const n = nivel(e.xp); const uso = this.usando(this.aba);
    j.querySelectorAll<HTMLElement>('[data-roupa]').forEach((b) => {
      const r = achaRoupa(b.dataset.roupa!)!; const tem = this.tem(r);
      b.classList.toggle('usa', uso === r.id); b.classList.toggle('tenho', tem); b.classList.toggle('caro', !tem && r.preco > e.moedas);
      const t = tem ? I.certo : r.nivel > n ? `${I.cadeado}${r.nivel}` : `${I.moeda}${r.preco}`; const s = b.querySelector('span')!; if (s.innerHTML !== t) s.innerHTML = t;
    });
    const p = j.querySelector<HTMLElement>('.prova')!; const r = this.escolhida ? achaRoupa(this.escolhida) : undefined;
    p.classList.toggle('on', !!r); if (!r) return;
    p.querySelector('strong')!.textContent = r.nome;
    const b = p.querySelector<HTMLElement>('button')!; const falta = r.preco - e.moedas; const tem = this.tem(r); const preso = !tem && r.nivel > n;
    b.className = `acao ${tem ? 'azul' : preso || falta > 0 ? 'espera' : 'verde'}`;
    b.innerHTML = tem ? `<span>${e.usa[r.parte] === r.id ? 'Tirar' : 'Usar'}</span>` : preso ? `${I.cadeado}<span>Nível ${r.nivel}</span>` : falta > 0 ? `<span>Faltam</span>${I.moeda}<span>${falta}</span>` : `<span>Comprar</span>${I.moeda}<span>${r.preco}</span>`;
  }
  /** Tocou numa peça: ela experimenta na hora. */
  private toca(r: Roupa): void {
    const { m } = this; const { e } = m; const p = r.parte;
    if (this.usando(p) === r.id) { // tocar de novo tira
      this.escolhida = '';
      if (this.prova[p] === r.id) delete this.prova[p]; else e.usa[p] = '';
      m.som.faz('tira');
    } else {
      this.escolhida = r.id;
      if (this.tem(r)) { delete this.prova[p]; e.usa[p] = r.id; m.salva(); } else this.prova[p] = r.id;
      m.som.faz('veste'); if (!m.capi.agindo) m.capi.pular();
    }
    m.veste({ ...e.usa, ...this.prova }); this.marca();
  }
  private botao(certeza = false): void {
    const r = achaRoupa(this.escolhida); const { m } = this; const { e } = m; if (!r) return;
    if (this.tem(r)) { this.toca(r); return; }
    if (r.nivel > nivel(e.xp)) { m.som.nao(); m.aviso(`Libera no nível ${r.nivel}. Cuide de mim e brinque comigo!`); return; }
    if (e.moedas < r.preco) { m.som.nao(); m.aviso(`Faltam ${r.preco - e.moedas} moedas. Pegue laranjas no quintal!`); return; }
    if (!certeza && r.preco > 9 && e.moedas - r.preco < LANCHE && m.aconselha?.(() => this.botao(true))) return;
    e.moedas -= r.preco; e.tem.push(r.id); e.usa[r.parte] = r.id; delete this.prova[r.parte];
    m.comprou(); m.veste({ ...e.usa, ...this.prova }); m.salva(); m.pinta(); this.marca();
  }
}
