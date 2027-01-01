import * as THREE from 'three';
import { junta } from './povo/junta';
import { economia } from './leve/economia';
import { chaoLargo } from './leve/chao';
import { baixa } from './baixa';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CaixaRedonda as RoundedBoxGeometry } from './leve/caixa';

import { casaPadrao, PAREDES, type Casa } from './dados';
import { novaParede } from './casinha/cores';
import { roupaFesta } from './festas/festas';
import { parque } from './parque/lugar';
import { academia } from './academia/lugar';
import { shopping, type Salao } from './shopping/lugar';
import { praia } from './praia/lugar';
import * as Vila from './vila';
import { atelieDentro } from './atelie-lugar';
import { consultorio } from './medico/lugar';
import { horta } from './horta/lugar';
import { depois } from './leve/aos-poucos';

export type Lugar = 'cozinha' | 'banho' | 'quarto' | 'quintal' | 'vila' | 'igreja' | 'escola' | 'mercado' | 'parque' | 'academia' | 'atelie' | 'praia' | 'shopping' | 'medico' | 'horta';
export const LUGARES: Lugar[] = ['cozinha', 'banho', 'quarto', 'quintal', 'vila', 'igreja', 'escola', 'mercado', 'parque', 'academia', 'atelie', 'praia', 'shopping', 'medico', 'horta'];
/** Onde fica o meio da cama no quarto (x): os braços dela não encostam na colcha. */
export const CAMA = 1.77;
/** Os botões de baixo; igreja, escola e mercado ficam na rua. */
export const MENU: Lugar[] = ['cozinha', 'banho', 'quarto', 'quintal', 'vila'];

/** Madeira e metais com cor de verdade (o pacote vem quase branco). */
const MOVEIS: Record<string, number> = { wood: 0xc98a4b, woodDark: 0x8d5527, metal: 0xc3ccd3, metalLight: 0xdfe6ea, metalMedium: 0x9fabb4, metalDark: 0x59646d, carpet: 0xe0607a, carpetDarker: 0xb8405c, carpetBlue: 0x4b8be0, carpetWhite: 0xf4ead9, plant: 0x3f9b46, fur: 0xa8683a };

const moldes = new Map<string, THREE.Object3D>();

const RUIDO = `
float acaso(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float ruido(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(acaso(i), acaso(i + vec3(1,0,0)), f.x), mix(acaso(i + vec3(0,1,0)), acaso(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(acaso(i + vec3(0,0,1)), acaso(i + vec3(1,0,1)), f.x), mix(acaso(i + vec3(0,1,1)), acaso(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
/** Pinta sombra de canto e veio de madeira ou trama de tecido por cima da cor lisa do pacote. */
const TIPOS = {
  liso: 'float s = mix(.68, 1., smoothstep(0., .17, vP.y)); diffuseColor.rgb *= s;',
  madeira: 'float v = ruido(vec3(vP.x * 46., vP.y * 3.6, vP.z * 46.)); float o = ruido(vP * vec3(9., 1.6, 9.) + 7.); float s = mix(.66, 1., smoothstep(0., .17, vP.y)); diffuseColor.rgb *= s * (.80 + .22 * v + .16 * o); diffuseColor.rgb *= mix(vec3(1.), vec3(.86, .74, .62), smoothstep(.62, .8, v * .6 + o * .4) * .5);',
  tecido: 'float v = ruido(vP * vec3(170., 40., 170.)); float o = ruido(vP * 11.); diffuseColor.rgb *= .80 + .24 * v + .12 * o;',
  parede: 'diffuseColor.rgb *= mix(.66, 1., smoothstep(.0, 1.3, vP.y)) * (1. - .22 * smoothstep(1.2, 4.2, abs(vP.x))) * (1. - .2 * smoothstep(3.4, 6., vP.y));',
  chao: 'float f = vP.z + 2.7; diffuseColor.rgb *= mix(.58, 1., smoothstep(0., 1.7, f)) * (1. - .2 * smoothstep(1.4, 4.4, abs(vP.x))) * (.95 + .08 * ruido(vP * vec3(26., 1., 7.)));',
};
export function sombreia<M extends THREE.Material>(m: M, tipo: keyof typeof TIPOS, mundo = false): M {
  m.userData.tipo = mundo ? undefined : tipo;
  m.customProgramCacheKey = () => `sombra-${tipo}-${mundo}`;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <project_vertex>', `#include <project_vertex>\nvP = ${mundo ? '(modelMatrix * vec4(transformed, 1.)).xyz' : 'transformed'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;${RUIDO}`).replace('#include <color_fragment>', `#include <color_fragment>\n{ ${TIPOS[tipo]} }`);
  };
  return m;
}

/** As comidas que chegaram depois ficam num pacote à parte: o jogo abre sem esperar por elas. */
let mais: Promise<void> | null = null;
export function maisComidas(): Promise<void> {
  return (mais ??= (async () => {
    const g = (await new GLTFLoader().parseAsync(await baixa('./modelos/comidas2.glb'), './modelos/')).scene;
    g.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.castShadow = o.receiveShadow = true;
      const s = o.material as THREE.MeshStandardMaterial;
      s.metalness = 0; s.envMapIntensity = 1;
      if (s.map) s.map.anisotropy = 4;
    });
    g.children.slice().forEach((o) => moldes.set(`c_${o.name}`, o));
  })().catch(() => { mais = null; })); // sem sinal: tenta de novo na próxima vez
}
/** Esse modelo já chegou? */
export const temMolde = (nome: string): boolean => moldes.has(nome);
/** A comida para segurar. Se o pacote ainda não chegou, vai a figura dela: a criança nunca fica esperando. */
export function comidaNaMao(id: string, figura: string, tam: number): THREE.Object3D {
  if (moldes.has(`c_${id}`)) return modelo(`c_${id}`, tam);
  void maisComidas();
  const t = new THREE.TextureLoader().load(figura), g = new THREE.Group();
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.6, side: THREE.DoubleSide }));
  m.position.y = 0.5;
  g.add(m);
  g.scale.setScalar(tam);
  return g;
}

export async function carregarModelos(): Promise<void> {
  const l = new GLTFLoader();
  const [m, c, n, k, w] = await Promise.all(['moveis', 'comidas', 'natureza', 'coroa', 'mundo'].map((x) => baixa(`./modelos/${x}.glb`).then((b) => l.parseAsync(b, './modelos/'))));
  // o recorte das folhas vem num desenho à parte (ferramentas/folhas.py): junto da cor, o Safari pintava as folhas de preto
  const recorte = await new THREE.TextureLoader().loadAsync('./modelos/folhas.webp');
  recorte.flipY = false;
  const guarda = (g: THREE.Object3D, pre: string) => g.children.slice().forEach((o) => moldes.set(pre + o.name, o));
  for (const g of [m.scene, c.scene, n.scene, k.scene, w.scene]) {
    g.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.castShadow = o.receiveShadow = true;
      for (const mt of ([] as THREE.Material[]).concat(o.material)) {
        const s = mt as THREE.MeshStandardMaterial;
        if (g === c.scene) { s.metalness = 0; s.envMapIntensity = 1; if (s.map) s.map.anisotropy = 4; continue; } // comida já vem com textura e brilho certos
        s.metalness = Math.min(s.metalness ?? 0, 0.1);
        if (g === n.scene) { s.alphaMap = recorte; s.alphaTest = 0.42; s.color.setScalar(1.4); }
        s.roughness = 0.7;
        const cor = MOVEIS[s.name.split('.')[0]];
        if ((g === m.scene || g === w.scene) && cor) s.color.set(cor);
        if (g === m.scene || g === w.scene) { const nm = s.name.split('.')[0]; if (!/glass|lamp|colormap/i.test(nm)) sombreia(s, /^wood/.test(nm) ? 'madeira' : /^(carpet|fur)/.test(nm) ? 'tecido' : 'liso'); }
        if (/glass/i.test(s.name)) { s.transparent = true; s.opacity = 0.45; }
        if (/^lamp/i.test(s.name)) { s.emissive = new THREE.Color(0xffd68a); s.emissiveIntensity = 0.6; }
      }
    });
  }
  guarda(m.scene, '');
  guarda(w.scene, '');
  guarda(c.scene, 'c_');
  guarda(n.scene, 'n_');
  const cx = new THREE.Box3().setFromObject(k.scene);
  const t = cx.getSize(new THREE.Vector3());
  const base = new THREE.Group();
  k.scene.scale.multiplyScalar(1 / Math.max(t.x, t.z));
  k.scene.position.sub(cx.getCenter(new THREE.Vector3()).setY(cx.min.y)).multiplyScalar(1 / Math.max(t.x, t.z));
  base.add(k.scene);
  moldes.set('coroa', base);
}

export function modelo(nome: string, tam = 1, x = 0, y = 0, z = 0, giro = 0): THREE.Object3D {
  const g = new THREE.Group();
  // aparelho simples: árvore do fundo usa o modelo de longe e não faz sombra
  const fundo = economia.leve && z < -5 && moldes.get(`${nome}_far`), o = fundo || moldes.get(nome);
  if (o) { const c = o.clone(); if (fundo) c.traverse((q) => { q.castShadow = false; }); g.add(c); }
  else console.warn('modelo não encontrado:', nome);
  g.scale.setScalar(tam);
  g.position.set(x, y, z);
  g.rotation.y = giro;
  return g;
}

/** Peças das roupinhas; ficam presas na cabeça (origem no alto) ou nos olhos. */
export function roupa(id: string): THREE.Object3D {
  const g = new THREE.Group();
  const mat = (color: number, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });
  if (id.startsWith('festa_')) g.add(roupaFesta(id));
  if (id === 'coroa') g.add(modelo('coroa', 0.52, 0, -0.07, 0));
  if (id.startsWith('passadeira')) {
    const tipo = id.slice(11);
    const cor = { laco: 0xff5d8f, flor: 0x5cbf5a, estrela: 0x6a5be0, perola: 0xf6c9d8 }[tipo] ?? 0xff5d8f;
    // arco por cima da cabeça, de orelha a orelha (origem no alto da cabeça)
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.515, 0.034, 14, 56, Math.PI * 0.86), mat(cor, 0.5));
    arco.rotation.z = Math.PI * 0.07;
    arco.scale.set(1.0, 0.9, 1.35);
    arco.position.set(0, -0.455, 0.12);
    g.add(arco);
    const no = (ang: number) => { const o = new THREE.Group(); o.position.set(Math.cos(ang) * 0.535, -0.455 + Math.sin(ang) * 0.485, 0.17); o.rotation.z = ang - Math.PI / 2; g.add(o); return o; };
    if (tipo === 'laco') {
      const o = no(1.05);
      for (const l of [1, -1]) {
        const a = new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 16), mat(0xff3f7a, 0.5));
        a.scale.set(1, 0.78, 0.45); a.position.x = 0.125 * l; a.rotation.z = 0.35 * l; o.add(a);
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), mat(0xd92b62, 0.6));
        f.scale.set(1, 0.6, 0.4); f.position.set(0.12 * l, 0, 0.045); f.rotation.z = 0.35 * l; o.add(f);
      }
      o.add(new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 14), mat(0xffc2d6, 0.5)));
    }
    if (tipo === 'flor') [[0.95, 0xffffff], [1.32, 0xff8fb4], [1.82, 0xffffff], [2.19, 0xff8fb4]].forEach(([ang, c]) => {
      const o = no(ang);
      for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), mat(c, 0.7)); p.scale.z = 0.5; p.position.set(Math.cos(i * 1.257) * 0.058, Math.sin(i * 1.257) * 0.058, 0); o.add(p); }
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), mat(0xffc928, 0.6)); m.position.z = 0.02; o.add(m);
    });
    if (tipo === 'estrela') [0.98, 1.57, 2.16].forEach((ang, i) => {
      const f = new THREE.Shape();
      for (let k = 0; k < 10; k++) { const r = (k % 2 ? 0.048 : 0.1) * (i === 1 ? 1.25 : 1); const a = (k * Math.PI) / 5 + Math.PI / 2; if (k) f.lineTo(Math.cos(a) * r, Math.sin(a) * r); else f.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }), mat(0xffcf2f, 0.35));
      m.position.y = 0.05; no(ang).add(m);
    });
    if (tipo === 'perola') for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(i === 4 ? 0.062 : 0.045, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xfffaf3, roughness: 0.15, clearcoat: 1 })); m.position.y = 0.02; no(0.62 + i * 0.2375).add(m); }
  }
  if (id === 'toalha') {
    const a = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.075, 0.34, 4, 0.035), mat(0xffffff, 1));
    a.position.y = 0.03;
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.47, 0.07, 0.32, 4, 0.033), mat(0xf4fbff, 1));
    b.position.y = 0.095;
    const f = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.155, 0.35, 3, 0.02), mat(0x63b8e8, 1));
    f.position.set(0.14, 0.063, 0);
    g.add(a, b, f);
  }
  if (id === 'chapeu') {
    const p = [[0, 0.3], [0.13, 0.295], [0.22, 0.25], [0.26, 0.1], [0.275, 0.03], [0.42, 0.01], [0.56, 0.035], [0.565, 0.02], [0.42, -0.02], [0.27, 0]].map(([a, b]) => new THREE.Vector2(a, b));
    const palha = mat(0xf0c868, 0.95);
    palha.side = THREE.DoubleSide;
    const c = new THREE.Mesh(new THREE.LatheGeometry(p, 48), palha);
    const fita = new THREE.Mesh(new THREE.CylinderGeometry(0.268, 0.28, 0.07, 48, 1, true), mat(0xe2574c));
    fita.position.y = 0.075;
    g.add(c, fita);
    g.position.y = -0.09;
    g.rotation.x = -0.08;
  }
  if (id.startsWith('oculos')) {
    const lente = new THREE.MeshPhysicalMaterial({ color: 0x15151c, roughness: 0.08, clearcoat: 1 });
    const aro = mat(id === 'oculos_azul' ? 0x2f9be6 : 0xf25f8b, 0.35);
    for (const l of [1, -1]) {
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 40), lente);
      v.rotation.x = Math.PI / 2;
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.026, 12, 40), aro);
      const o = new THREE.Group();
      o.add(v, r);
      o.position.x = 0.275 * l;
      o.rotation.y = 0.2 * l;
      g.add(o);
    }
    const ponte = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 12), aro);
    ponte.rotation.z = Math.PI / 2;
    g.add(ponte);
  }
  g.traverse((o) => { o.castShadow = true; });
  return g;
}

export function desenho(w: number, h: number, rx: number, ry: number, pinta: (c: CanvasRenderingContext2D) => void): THREE.Texture {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  pinta(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

export const listras = (a: string, b: string) => desenho(128, 8, 9, 1, (c) => { c.fillStyle = a; c.fillRect(0, 0, 128, 8); c.fillStyle = b; c.fillRect(0, 0, 64, 8); });
export const azulejo = (a: string, r: string, n: number, m: number) => desenho(128, 128, n, m, (c) => { c.fillStyle = r; c.fillRect(0, 0, 128, 128); c.fillStyle = a; c.beginPath(); c.roundRect(3, 3, 122, 122, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(10, 9, 108, 12); });
export const tacos = (a: string, b: string) => desenho(256, 256, 4, 4, (c) => { for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 64, j * 200 + (i % 2) * 100, 63, 199); } });
const estrelas = (f: string, e: string) => desenho(128, 128, 7, 4, (c) => { c.fillStyle = f; c.fillRect(0, 0, 128, 128); c.fillStyle = e; for (const [x, y, r] of [[30, 34, 9], [94, 92, 7]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = (i * Math.PI) / 5 - Math.PI / 2; const s = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s); } c.fill(); } });

export function sala(parede: THREE.Texture, chao: THREE.Texture, rodape: number): THREE.Group {
  const g = new THREE.Group();
  // a parede e o chão vão bem mais longe do que se vê: a lente aberta e o celular deitado não encontram o fim. O desenho continua do mesmo tamanho (14 por 8 e 14 por 15).
  const plano = (l: number, a: number, dl: number, da: number, sobe: number) => { const q = new THREE.PlaneGeometry(l, a).translate(0, sobe, 0), u = q.attributes.uv, v = q.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5 + v.getX(i) / dl, 0.5 + v.getY(i) / da); return q; };
  const p = new THREE.Mesh(plano(44, 16, 14, 8, 4), sombreia(new THREE.MeshStandardMaterial({ map: parede, roughness: 1 }), 'parede', true));
  p.position.set(0, 4, -2.7);
  chao.repeat.y *= 15 / 9;
  const f = new THREE.Mesh(plano(44, 21, 14, 15, -3), sombreia(new THREE.MeshStandardMaterial({ map: chao, roughness: 0.85 }), 'chao', true));
  f.rotation.x = -Math.PI / 2;
  f.position.z = 4.8;
  const r = new THREE.Mesh(new THREE.BoxGeometry(44, 0.24, 0.08), new THREE.MeshStandardMaterial({ color: rodape, roughness: 0.8 }));
  r.position.set(0, 0.12, -2.66);
  for (const m of [p, f, r]) m.receiveShadow = true;
  g.add(p, f, r);
  return g;
}

export interface Cenario { grupo: THREE.Group; ceu: number; anima?: (t: number) => void; /** Monta o recheio, só na primeira visita. */ enche?(): void }

/** A parede da cozinha acompanha a cor da casa. */
export function pintaCozinha(c: Cenario, parede: string): void {
  const tom = new THREE.Color(PAREDES.find((p) => p.id === parede)?.tom ?? PAREDES[0].tom);
  novaParede(c.grupo, listras(`#${tom.getHexString()}`, `#${tom.clone().multiplyScalar(0.92).getHexString()}`));
  c.ceu = tom.getHex();
}

export function montar(): Record<Lugar, Cenario> & { vila: ReturnType<typeof Vila.vila>; shopping: Salao } {
  const coz = sala(listras('#f7bd55', '#f2b045'), azulejo('#e9bd7d', '#c48f4e', 11, 7), 0xffffff);
  coz.add(
    modelo('kitchenfridge', 3.3, -1.95, 0, -2.0), modelo('kitchencabinetdrawer', 1.45, -0.72, 0, -1.9), modelo('kitchensink', 1.5, 0.62, 0, -1.9), modelo('kitchenstove', 1.45, 1.98, 0, -1.9), modelo('kitchencabinet', 1.45, 3.35, 0, -1.9),
    modelo('kitchencabinetupperdouble', 1.75, 1.75, 2.55, -2.25), modelo('toaster', 0.5, -0.95, 1.42, -1.9, 0.2), modelo('plantsmall1', 0.62, 1.42, 1.42, -2.15), modelo('rugrounded', 3.6, 0, 0.01, 0.3),
    modelo('c_laranja', 0.27, 1.2, 1.42, -1.6), modelo('c_laranja', 0.27, 1.44, 1.42, -1.7), modelo('c_maca', 0.26, 1.36, 1.42, -1.46),
  );
  janela(coz, -0.35, 3.05, 1.7, 1.35, 0x4db4f5);

  const ban = sala(azulejo('#48b7c2', '#8edbe0', 14, 8), azulejo('#8fd3d8', '#4aa7b1', 14, 9), 0xffffff);
  ban.add(modelo('bathroomsink', 1.75, 2.0, 0, -2.1), modelo('bathroommirror', 1.35, 2.0, 2.2, -2.45), modelo('plantsmall2', 0.8, 1.2, 0, -2.0), modelo('washer', 1.5, -2.0, 0, -1.95), modelo('pottedplant', 1.2, -2.0, 1.25, -2.0), modelo('ruground', 3.4, 0, 0.01, 0.6));
  janela(ban, -0.3, 3.15, 1.4, 1.2, 0x4db4f5);
  const tina = new THREE.Group();
  tina.name = 'tina';
  const madeira = new THREE.MeshStandardMaterial({ name: 'tina', map: desenho(256, 64, 5, 1, (c) => { ['#c98d52', '#d79c60', '#bf8148', '#d0955a'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 64, 0, 62, 64); c.fillStyle = '#8f5a2e'; c.fillRect(i * 64 + 62, 0, 2, 64); }); }), roughness: 0.75, side: THREE.DoubleSide });
  const lado = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.05, 0.92, 48, 1, true), madeira);
  lado.position.y = 0.46;
  const borda = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.055, 12, 64), new THREE.MeshStandardMaterial({ name: 'borda', color: 0xdca568, roughness: 0.6 }));
  borda.rotation.x = Math.PI / 2;
  borda.position.y = 0.92;
  const metal = new THREE.MeshStandardMaterial({ name: 'aro', color: 0xe8b94a, roughness: 0.35, metalness: 0.4 });
  for (const y of [0.2, 0.68]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(1.075 + y * 0.125, 1.066 + y * 0.125, 0.075, 48, 1, true), metal);
    a.position.y = y;
    tina.add(a);
  }
  const agua = new THREE.Mesh(new THREE.CircleGeometry(1.14, 48), new THREE.MeshPhysicalMaterial({ color: 0x6fd0e6, transparent: true, opacity: 0.72, roughness: 0.12, clearcoat: 1 }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.y = 0.78;
  tina.add(lado, borda, agua);
  tina.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  agua.castShadow = false;
  const boia = [[-0.83, 0.42, 0.26], [0.86, 0.38, 0.28], [0.72, 0.66, 0.22]].map(([x, z, s]) => modelo('c_laranja', s, x, 0.7, z));
  tina.add(...boia);
  ban.add(tina);

  const qua = sala(estrelas('#6276d6', '#ffe08a'), tacos('#a96a38', '#9c5f30'), 0xffffff);
  qua.add(modelo('bedsingle', 3.5, CAMA, 0, -1.0), modelo('sidetable', 1.1, 0.12, 0, -2.2), modelo('lamproundtable', 0.72, 0.1, 0.8, -2.2), modelo('bookcaseopen', 2.9, -1.75, 0, -2.25), modelo('books', 0.36, -1.75, 0.98, -2.1), modelo('bear', 0.72, -1.6, 1.66, -2.1, 0.2), modelo('plantsmall3', 0.55, -1.75, 2.9, -2.2), modelo('ruground', 3.7, 0, 0.01, 0.3));
  janela(qua, 0.35, 3.05, 1.5, 1.35, 0x4a9df0);

  const qui = new THREE.Group();
  const grama = new THREE.Mesh(chaoLargo(40), new THREE.MeshStandardMaterial({ color: 0x57a52c, roughness: 1 }));
  grama.rotation.x = -Math.PI / 2;
  grama.receiveShadow = true;
  qui.add(grama);
  const semente = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
  const poe = (n: string, s: number, x: number, z: number, i: number) => qui.add(modelo(`n_${n}`, s, x, 0, z, semente(i) * 6.28));
  [['tree_a', 0.62, -3.6, -6.5], ['tree_b', 0.6, 3.7, -6.2], ['tree_c', 0.62, -5.6, -11], ['tree_d', 0.6, 6.2, -10.5], ['pine_a', 0.75, -2.6, -14], ['tree_a', 0.7, 2.9, -14.5], ['tree_b', 0.8, 0.2, -18], ['tree_c', 0.7, -8.5, -15], ['tree_a', 0.7, 9, -15], ['bush_a', 0.55, -2.1, -3.2], ['bush_b', 0.55, 2.3, -3.6], ['bush_a', 0.7, -4.2, -5], ['bush_b', 0.75, 4.6, -5.2], ['bush_a', 0.8, 0.9, -9], ['bush_b', 0.8, -1.2, -9.4], ['rock_a', 0.24, 1.75, -1.9], ['rock_b', 0.2, -1.8, -1.5]].forEach(([n, s, x, z], i) => poe(n as string, s as number, x as number, z as number, i));
  const antes = qui.children.length;
  for (let i = 0; i < 70; i++) {
    const z = -7 + semente(i + 120) * 8.6;
    const x = (semente(i + 50) - 0.5) * (4.5 - z * 0.9);
    if (Math.abs(x) < 2.6 && z > -1.7) continue;
    poe(['clover', 'flower_a', 'clover', 'flower_b', 'grass_b'][i % 5], [0.22, 0.17, 0.26, 0.16, 0.15][i % 5], x, z, i + 200);
    // trevo e florzinha lá de trás são tão pequenos que a sombra deles nem aparece, e custava um desenho cada
    if (z < -2.5) qui.children[qui.children.length - 1].traverse((o) => { o.castShadow = false; });
  }
  // as setenta florzinhas ninguém toca: viram uma peça só
  const mato = new THREE.Group(); mato.add(...qui.children.slice(antes)); qui.add(junta(mato));
  let minha = casaPadrao();
  // quem trancou uma porta antes de a cidade ficar pronta vê o cadeado assim que ela nasce
  const portas = new Map<Vila.Predio, boolean>();
  const vila = depois(() => { const v = Vila.vila(minha); portas.forEach((sim, p) => v.tranca(p, sim)); return v; }, { trocaCasa: (c: Casa) => { minha = c; }, soCasa: () => {}, tranca: (p: Vila.Predio, sim: boolean) => { portas.set(p, sim); } });
  return {
    cozinha: { grupo: coz, ceu: 0xf7bd55 },
    banho: { grupo: ban, ceu: 0x48b7c2, anima: (t) => boia.forEach((o, i) => { o.position.y = 0.68 + Math.sin(t * 1.6 + i * 2) * 0.03; o.rotation.z = Math.sin(t * 1.1 + i) * 0.2; }) },
    quintal: { grupo: qui, ceu: 0x5bbcf2 },
    quarto: { grupo: qua, ceu: 0x6276d6 },
    // da rua para fora, cada lugar só é montado na primeira visita (`vai` chama `enche`)
    vila,
    igreja: depois(Vila.igreja),
    escola: depois(Vila.escola),
    mercado: depois(Vila.mercado),
    atelie: depois(atelieDentro),
    parque: depois(parque),
    academia: depois(academia),
    medico: depois(consultorio),
    horta: depois(horta),
    shopping: shopping(),
    praia: depois(praia),
  };
}

export function janela(g: THREE.Group, x: number, y: number, w: number, h: number, cor: number): void {
  const branco = new THREE.MeshStandardMaterial({ name: 'caixilho', color: 0xffffff, roughness: 0.6 });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: desenho(256, 200, 1, 1, (c) => {
    const d = c.createLinearGradient(0, 0, 0, 200);
    d.addColorStop(0, `#${cor.toString(16).padStart(6, '0')}`);
    d.addColorStop(1, '#cdeeff');
    c.fillStyle = d; c.fillRect(0, 0, 256, 200);
    c.fillStyle = 'rgba(255,255,255,.95)';
    for (const [a, b, r] of [[60, 70, 20], [84, 62, 26], [110, 72, 18], [180, 104, 15], [198, 98, 20], [216, 106, 13]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); }
    c.fillStyle = '#8fd06a'; c.beginPath(); c.ellipse(70, 214, 150, 50, 0, 0, 7); c.fill();
    c.fillStyle = '#78c057'; c.beginPath(); c.ellipse(215, 222, 130, 52, 0, 0, 7); c.fill();
  }) }));
  v.position.set(x, y, -2.68);
  v.name = 'vidro';
  g.add(v);
  const b = (bw: number, bh: number, px: number, py: number, d = 0.12) => { const m = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, d, 2, 0.03), branco); m.name = 'caixilho'; m.position.set(x + px, y + py, -2.65); m.castShadow = true; g.add(m); };
  b(w + 0.2, 0.12, 0, h / 2); b(w + 0.34, 0.14, 0, -h / 2, 0.26); b(0.12, h, -w / 2, 0); b(0.12, h, w / 2, 0); b(0.07, h, 0, 0); b(w, 0.07, 0, 0);
}
