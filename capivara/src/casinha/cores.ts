/** As cores da casa por dentro: o que muda em cada cômodo e como a tinta chega nos cômodos de verdade. */
import * as THREE from 'three';
import { sombreia } from '../cenarios';
import type { Casa, Comodo, NomeComodo } from '../dados';
import { papel, piso, textura } from './papeis';

export const COMODOS: { id: NomeComodo; nome: string; icone: string }[] = [{ id: 'banho', nome: 'Banho', icone: 'banho' }, { id: 'quarto', nome: 'Quarto', icone: 'quarto' }, { id: 'cozinha', nome: 'Cozinha', icone: 'cozinha' }];
/** Bolinhas de cor dos móveis: suaves, para combinar entre si. */
export const TINTAS: { id: string; nome: string; tom: string }[] = [
  { id: 'neve', nome: 'Branco', tom: '#f6f0e4' }, { id: 'manteiga', nome: 'Amarelo', tom: '#f3cd6e' }, { id: 'pessego', nome: 'Pêssego', tom: '#f0a878' }, { id: 'coral', nome: 'Coral', tom: '#e27f6f' },
  { id: 'rosa', nome: 'Rosa', tom: '#ef9db4' }, { id: 'cereja', nome: 'Vermelho', tom: '#c44d5c' }, { id: 'lilas', nome: 'Lilás', tom: '#b195dd' }, { id: 'roxo', nome: 'Roxo', tom: '#7d62b8' },
  { id: 'ceu', nome: 'Azul-claro', tom: '#8cc6ea' }, { id: 'azul', nome: 'Azul', tom: '#4f82c9' }, { id: 'turquesa', nome: 'Turquesa', tom: '#46a6a3' }, { id: 'menta', nome: 'Verde-claro', tom: '#94d3b8' },
  { id: 'verde', nome: 'Verde', tom: '#6fae62' }, { id: 'caramelo', nome: 'Caramelo', tom: '#c98a4b' }, { id: 'chocolate', nome: 'Marrom', tom: '#74482f' }, { id: 'grafite', nome: 'Cinza', tom: '#717985' },
];
export const tomDe = (id: string | undefined) => TINTAS.find((t) => t.id === id)?.tom;

export interface Parte { id: string; nome: string; mats: RegExp; /** sem cor escolhida, a peça não aparece */ some?: boolean }
export interface Movel { id: string; nome: string; nos: string[]; partes: Parte[] }
const MADEIRA = /^wood(Dark)?$/, PANO = /^carpet(Darker)?$/;
const JANELA: Movel = { id: 'janela', nome: 'Janela', nos: ['vidro', 'caixilho', 'cortina'], partes: [{ id: 'cortina', nome: 'Cortina', mats: /^cortina$/, some: true }, { id: 'moldura', nome: 'Janela', mats: /^caixilho$/ }] };
const tapete = (no: string): Movel => ({ id: 'tapete', nome: 'Tapete', nos: [no], partes: [{ id: 'cor', nome: '', mats: PANO }] });
/** Os móveis de cada cômodo; `nos` são os nomes das peças em 3D. */
export const MOVEIS: Record<NomeComodo, Movel[]> = {
  cozinha: [
    { id: 'geladeira', nome: 'Geladeira', nos: ['kitchenfridge', 'geladeira'], partes: [{ id: 'cor', nome: '', mats: /^(metalLight|geladeira)$/ }] },
    { id: 'fogao', nome: 'Fogão', nos: ['kitchenstove'], partes: [{ id: 'cor', nome: '', mats: /^(wood|carpetWhite)$/ }] },
    { id: 'armario', nome: 'Armários', nos: ['kitchencabinetdrawer', 'kitchensink', 'kitchencabinet', 'kitchencabinetupperdouble'], partes: [{ id: 'cor', nome: 'Armários', mats: MADEIRA }, { id: 'pia', nome: 'Pia', mats: /^(metal|_defaultMat)$/ }] },
    { id: 'torradeira', nome: 'Torradeira', nos: ['toaster'], partes: [{ id: 'cor', nome: '', mats: /^(metalMedium|metal)$/ }] },
    tapete('rugrounded'), JANELA,
  ],
  banho: [
    { id: 'tina', nome: 'Banheira', nos: ['tina'], partes: [{ id: 'cor', nome: 'Banheira', mats: /^(tina|borda)$/ }, { id: 'aro', nome: 'Aros', mats: /^aro$/ }] },
    { id: 'pia', nome: 'Pia', nos: ['bathroomsink'], partes: [{ id: 'cor', nome: '', mats: /^(_defaultMat|carpetWhite)$/ }] },
    { id: 'espelho', nome: 'Espelho', nos: ['bathroommirror'], partes: [{ id: 'cor', nome: '', mats: MADEIRA }] },
    { id: 'lavadora', nome: 'Lavadora', nos: ['washer'], partes: [{ id: 'cor', nome: '', mats: /^(metalLight|_defaultMat)$/ }] },
    { id: 'vaso', nome: 'Vasos', nos: ['pottedplant', 'plantsmall2'], partes: [{ id: 'cor', nome: '', mats: MADEIRA }] },
    tapete('ruground'), JANELA,
  ],
  quarto: [
    { id: 'cama', nome: 'Cama', nos: ['bedsingle', 'coberta'], partes: [{ id: 'colcha', nome: 'Colcha', mats: /^(carpet|coberta)$/ }, { id: 'madeira', nome: 'Cama', mats: MADEIRA }] },
    { id: 'estante', nome: 'Estante', nos: ['bookcaseopen'], partes: [{ id: 'cor', nome: '', mats: MADEIRA }] },
    { id: 'mesinha', nome: 'Mesinha', nos: ['sidetable'], partes: [{ id: 'cor', nome: '', mats: MADEIRA }] },
    { id: 'abajur', nome: 'Abajur', nos: ['lamproundtable'], partes: [{ id: 'cor', nome: '', mats: /^lamp$/ }] },
    { id: 'urso', nome: 'Ursinho', nos: ['bear'], partes: [{ id: 'cor', nome: '', mats: /^fur$/ }] },
    tapete('ruground'), JANELA,
  ],
};
/** Quanto a parte escura do mesmo móvel puxa para baixo. */
const SOMBRA: Record<string, number> = { woodDark: 0.6, carpetDarker: 0.7, borda: 1.12, metalMedium: 1 };
/** A tina tem veios desenhados num marrom: a tinta compensa esse fundo. */
const FUNDO: Record<string, THREE.Color> = { tina: new THREE.Color('#ca9156') };
const nomeMat = (m: THREE.Material) => m.name.split('.')[0];
/** Todas as escolhas de cor do cômodo, uma por parte: colcha, cama, estante... */
export interface Alvo { k: string; nome: string; mv: Movel; p: Parte }
export const alvos = (c: NomeComodo): Alvo[] => MOVEIS[c].flatMap((mv) => mv.partes.map((p) => ({ k: `${mv.id}.${p.id}`, nome: p.nome || mv.nome, mv, p })));
/** O que a criança tocou: o móvel e, se der, a parte dele. */
export function alvoDe(o: THREE.Object3D, c: NomeComodo): Alvo | undefined {
  const mv = movelDe(o, c);
  if (!mv) return undefined;
  const m = (o as THREE.Mesh).material as THREE.Material | undefined, n = m && !Array.isArray(m) ? nomeMat(deNascenca(m)) : '';
  const l = alvos(c).filter((a) => a.mv === mv);
  return l.find((a) => a.p.mats.test(n)) ?? l[0];
}
export function movelDe(o: THREE.Object3D | null, c: NomeComodo): Movel | undefined {
  for (; o; o = o.parent) { const m = MOVEIS[c].find((x) => x.nos.includes(o!.name)); if (m) return m; }
  return undefined;
}

const tintados = new Map<string, THREE.MeshStandardMaterial>();
const origem = new WeakMap<THREE.Material, THREE.MeshStandardMaterial>();
const deNascenca = (m: THREE.Material) => origem.get(m) ?? (m as THREE.MeshStandardMaterial);
/** O mesmo material noutra cor. O original é dividido entre vários lugares, por isso nunca é pintado. */
function tinge(base: THREE.MeshStandardMaterial, tom: string): THREE.MeshStandardMaterial {
  const k = `${base.uuid}${tom}`;
  let m = tintados.get(k);
  if (!m) {
    const n = nomeMat(base);
    m = base.clone();
    m.color.set(tom).multiplyScalar(SOMBRA[n] ?? 1);
    if (FUNDO[n]) { const f = FUNDO[n]; m.color.setRGB(m.color.r / f.r, m.color.g / f.g, m.color.b / f.b); }
    if (n === 'lamp') m.emissive.set(tom);
    else if (base.userData.tipo && n !== 'coberta') sombreia(m, base.userData.tipo);
    else if (base.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) { m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; }
    tintados.set(k, m);
    origem.set(m, base);
  }
  return m;
}
/** Passa as cores escolhidas em todos os móveis que estão dentro de `raiz`. */
export function pintaMoveis(raiz: THREE.Object3D, c: NomeComodo, cores: Record<string, string> = {}): void {
  raiz.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return;
    const base = deNascenca(o.material);
    const n = nomeMat(base);
    if (!n) return;
    const mv = movelDe(o, c), p = mv?.partes.find((x) => x.mats.test(n));
    if (!mv || !p) return;
    const tom = tomDe(cores[`${mv.id}.${p.id}`]);
    o.material = tom ? tinge(base, tom) : base;
    if (p.some) o.visible = !!tom;
  });
}
/** A cor de nascença da peça, para a bolinha "como era". */
export function corOriginal(raiz: THREE.Object3D, mv: Movel, p: Parte): string {
  let c = '#ffffff';
  raiz.traverse((o) => { if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return; const b = deNascenca(o.material); if (b.name && p.mats.test(nomeMat(b)) && mv.nos.includes(acha(o, mv))) c = FUNDO[nomeMat(b)] ? '#c98d52' : c === '#ffffff' ? `#${b.color.getHexString()}` : c; });
  return c;
}
const acha = (o: THREE.Object3D, mv: Movel): string => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (mv.nos.includes(q.name)) return q.name; return ''; };

/* ---------- parede e piso ---------- */
interface Fundo { parede?: THREE.Texture | null; piso?: THREE.Texture | null; papel?: THREE.Texture; clima?: { map: THREE.Texture; tinta: number }; querParede?: string; querPiso?: string }
const material = (g: THREE.Group, i: number) => (g.children[i] as THREE.Mesh).material as THREE.MeshStandardMaterial;
/** Quem manda na parede: o papel da criança (tingido pelo clima), depois o clima, depois a de sempre. */
export function mostraParede(g: THREE.Group): void {
  if (!g.children.length) return; // lugar que ela ainda não visitou
  const [m, u] = [material(g, 0), g.userData as Fundo];
  if (u.parede === undefined) u.parede = m.map;
  m.map = u.papel ?? u.clima?.map ?? u.parede;
  m.color.set(u.papel && u.clima ? u.clima.tinta : 0xffffff);
}
/** Troca a parede de fábrica (a cozinha segue a cor da casa por fora). */
export function novaParede(g: THREE.Group, t: THREE.Texture): void {
  const u = g.userData as Fundo;
  (u.parede ?? material(g, 0).map)?.dispose();
  u.parede = t;
  mostraParede(g);
}
export const climaNaParede = (g: THREE.Group, c?: Fundo['clima']): void => { (g.userData as Fundo).clima = c; mostraParede(g); };
export const padrao = (g: THREE.Group): Fundo => { const u = g.userData as Fundo; mostraParede(g); if (u.piso === undefined) u.piso = material(g, 1).map; return u; };

/** Leva as escolhas para o cômodo de verdade. Os móveis mudam na hora; o papel e o piso, assim que a imagem chega. */
export function pintaComodo(g: THREE.Group, c: NomeComodo, q: Comodo = {}): Promise<unknown> {
  const u = padrao(g), [pa, pi] = [papel(q.parede), piso(q.piso)];
  [u.querParede, u.querPiso] = [pa?.id, pi?.id];
  if (!pa) { u.papel = undefined; mostraParede(g); }
  if (!pi) material(g, 1).map = u.piso!;
  pintaMoveis(g, c, q.cores);
  return Promise.allSettled([
    pa && textura(pa, 14, 8).then((t) => { if (u.querParede === pa.id) { u.papel = t; mostraParede(g); } }),
    pi && textura(pi, 14, 15).then((t) => { if (u.querPiso === pi.id) material(g, 1).map = t; }),
  ]);
}
/** A cor da colcha escolhida pela criança (a coberta que cobre a capivara usa a mesma). */
export const corColcha = (c: Casa): string => tomDe(c.comodos?.quarto?.cores?.['cama.colcha']) ?? '#e0607a';
