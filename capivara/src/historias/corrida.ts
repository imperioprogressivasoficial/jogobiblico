import * as THREE from 'three';
import { desenho } from '../cenarios';
import { coisa, liso, malha, sorte, v3, type Palco } from '../palco';
import type { Historia } from '../ajudas';

/** O Pulinho é tão rápido que cansa e dorme; a Filó é lenta, mas não para. A capibara junta os dois. */
export const corrida: Historia = {
  id: 'corrida', nome: 'A grande corrida', quem: 'coelho', bichos: ['coelho', 'tartaruga'],
  licao: ['Melhor é serem dois do que um.', 'Eclesiastes 4:9'], fala: 'co_licao',
  async conta(p) {
    const { som, arte } = p.m;
    p.cenario.trilha.visible = true;
    const FRENTE = [0, 1.0, 0, 2.9, 4.2] as const;
    p.camera(...FRENTE, 0, 0.16);
    await p.entra('capi', 0, 0);
    await p.entra('coelho', -2.7, 0.35, 1.3);
    await p.entra('tartaruga', 2.8, 0.35, -1.3);
    const [eu, co, ta] = [p.a('capi'), p.a('coelho'), p.a('tartaruga')];
    const arco = portico('LARGADA', 0xff9130);
    arco.g.position.z = -1.5;
    p.grupo.add(arco.g);
    void p.anda('tartaruga', 1.12, 0.42, -0.15, 0.68).catch(() => 0);
    await p.anda('coelho', -1.14, 0.42, 0.15, 3.4);
    co.c.agir('espreguica');
    await p.diz('coelho', 'co1');
    await p.diz('tartaruga', 'co1');
    await p.diz('capi', 'co1');
    for (const v of ['coelho', 'capi', 'tartaruga'] as const) p.vira(v, Math.PI);
    p.camera(0, 0.95, -1.4, 3.3, 5, 0.9, 0.36);
    for (const n of ['3', '2', '1']) { p.etiqueta('conta', n, v3(0, 2.6, 0)); som.sino(523); await p.espera(0.62); }
    p.etiqueta('conta', 'Já!', v3(0, 2.6, 0));
    som.sino(1046);
    /* o coelho some na poeira */
    void p.anda('coelho', -0.7, -24, Math.PI, 11).then(() => { co.c.raiz.visible = false; }, () => 0);
    p.poeira(co.c.raiz.position, 14);
    som.fx('sopro', 0.6, 1.5);
    som.toing();
    void p.anda('tartaruga', 0.98, -0.2, Math.PI, 0.3).catch(() => 0);
    await p.espera(0.7);
    p.etiqueta('conta', '');

    som.toca('jogo');
    let cenouras = await corre(p, 74, [arco.g], 0);
    p.grupo.remove(arco.g);

    /* achou o coelho roncando debaixo da árvore */
    const sombra = coisa('n_tree_a', 5.2);
    sombra.position.set(-1.5, 0, -1.6);
    p.grupo.add(sombra);
    const dorminhoco = () => { co.c.humor = 'dormindo'; co.c.raiz.rotation.x = -0.34; co.c.raiz.position.set(-0.78, 0.02, -0.3); };
    co.c.raiz.visible = true;
    co.c.raiz.rotation.order = 'YXZ';
    p.vira('coelho', 0.3);
    co.c.raiz.rotation.y = 0.3;
    dorminhoco();
    ta.c.raiz.visible = false;
    p.camera(...FRENTE, 0, 0.16);
    eu.c.raiz.position.set(0.62, 0, -2.2);
    let ronca = 0;
    p.jogo = (dt) => {
      const dorme = co.c.humor === 'dormindo';
      p.etiqueta('z', dorme ? ['z', 'z z', 'z z Z'][Math.floor(p.t * 1.6) % 3] : '', p.cabeca(co, 0.5).add(v3(0.2, 0.12 + Math.sin(p.t * 2) * 0.05, 0)));
      if (dorme && (ronca += dt) > 2.6) { ronca = 0; som.fx('../../bichos/ronrom', 0.5, 0.8); }
    };
    await p.anda('capi', 0.62, 0.25, -0.5, 2.2);
    await p.diz('capi', 'co2');
    const ideias = [{ foto: arte('m_flor'), texto: 'Cosquinha com a flor' }, { foto: arte('cantar'), texto: 'Cantar bem alto' }, { foto: arte('sono'), texto: 'Deixar dormir' }];
    for (;;) {
      const o = ideias[await p.escolhe(ideias)];
      ideias.splice(ideias.indexOf(o), 1);
      if (o.texto.startsWith('Cosquinha')) {
        await p.anda('capi', 0.02, 0.02, -1.1, 1.8);
        eu.c.agir('coca');
        const antes: (dt: number) => void = p.jogo!;
        p.jogo = (dt) => { antes(dt); co.c.raiz.rotation.z = Math.sin(p.t * 24) * 0.09; if (Math.random() < dt * 5) som.fx('bolha', 0.25, 1.3 + Math.random() * 0.5); };
        co.c.humor = 'feliz';
        await p.diz('coelho', 'co3');
        p.jogo = antes; co.c.raiz.rotation.z = 0;
        co.c.agir('boceja');
        await p.espera(1.3);
        dorminhoco();
        await p.anda('capi', 0.62, 0.25, -0.5, 1.8);
      } else if (o.texto.startsWith('Cantar')) {
        eu.c.falar(1.5); eu.c.agir('danca');
        for (const f of [523, 659, 784, 1046, 784, 1046]) { som.sino(f); p.brilhos(v3(eu.c.raiz.position.x, 1.5, 0.4), 2); await p.espera(0.24); }
        co.c.humor = 'normal'; co.c.raiz.rotation.x = 0;
        co.c.pular(); som.toing();
        await p.espera(0.45);
        co.c.agir('gira');
        await p.diz('coelho', 'co4');
        co.c.agir('boceja');
        await p.espera(1.6);
        dorminhoco();
      } else { p.coracoes(co, 3); await p.diz('coelho', 'co5'); break; }
    }
    ta.c.raiz.visible = true;
    ta.c.raiz.position.set(1.35, 0, -2.6);
    p.vira('capi', 0.4);
    void p.anda('tartaruga', 0.2, 1.05, -0.5, 1.0).catch(() => 0);
    await p.espera(1.7);
    await p.diz('tartaruga', 'co2');
    await p.ate(() => !ta.vai);
    p.vira('capi', -0.3);
    ta.c.careta = 'aflito';
    await p.diz('tartaruga', 'co3');
    ta.c.careta = '';
    await p.diz('capi', 'co5');
    const jeito = await p.escolhe([{ foto: './amigos/tartaruga.webp', texto: 'Empurrar no casco' }, { foto: './amigos/capi.webp', texto: 'Levar nas costas' }]);
    p.jogo = null; p.etiqueta('z', '');

    /* segunda parte: com a Filó */
    p.grupo.remove(sombra);
    co.c.raiz.visible = false;
    p.camera(0, 0.95, -1.4, 3.3, 5, 0, 0.36);
    eu.c.raiz.position.set(0, 0, 0);
    eu.c.raiz.rotation.y = eu.giro = Math.PI;
    if (jeito === 0) {
      deita(ta, 0, -0.75, 0);
      p.dica('Arraste a Filó para cima!');
      p.mao(v3(0, 0.3, -0.6), v3(0, 0.3, -3.2));
      let foi = false;
      p.aoMover = (d) => { if (d.baixo && d.dy < -4) foi = true; };
      await p.ate(() => foi);
      p.aoMover = null; p.mao(null); p.dica('');
      eu.c.agir('forca');
      som.toing(); som.fx('sopro', 0.5, 1.1);
    }
    ta.c.humor = 'feliz';
    void p.diz('tartaruga', jeito ? 'co6' : 'co4', false).catch(() => 0);
    cenouras += await corre(p, 62, [], jeito ? 2 : 1);

    /* o vento leva a fita: só um coelho muito rápido alcança */
    const fim = portico('CHEGADA', 0x59b7f0);
    fim.g.position.z = -2.4;
    p.grupo.add(fim.g);
    const fita = fazFita();
    fim.g.add(fita.o);
    levanta(ta, 0.85, -0.2);
    eu.c.raiz.position.set(-0.55, 0, -0.2);
    eu.c.raiz.rotation.y = 0;
    p.vira('capi', 0.35); p.vira('tartaruga', -0.35);
    p.camera(...FRENTE, 0, 0.16);
    p.jogo = () => fita.onda(p.t);
    await p.espera(0.7);
    som.vento(1.6);
    p.folhas(v3(-1.6, 1.2, -1.6), 10, 1.6);
    const p0 = fita.o.position.clone();
    const t0 = p.t;
    p.jogo = () => { const k = p.t - t0; fita.onda(p.t * 2); fita.o.position.set(p0.x + k * k * 1.5, p0.y + k * 1.1, p0.z - k * 1.6); fita.o.rotation.z = -k * 0.6; };
    p.vira('capi', 1.1); p.vira('tartaruga', 0.9);
    eu.c.careta = ta.c.careta = 'aflito';
    await p.espera(1.7);
    fita.o.visible = false; p.jogo = null;
    p.vira('capi', 0.2); p.vira('tartaruga', -0.35);
    await p.diz('capi', 'co3');
    eu.c.careta = ta.c.careta = '';
    p.dica('Chame três vezes!');
    let toques = 0;
    const b = p.baixo(`<button class="acao ouro grande"><img src="${arte('conversar')}" alt=""><span>Chamar o Pulinho</span></button>`);
    b.querySelector('button')!.onclick = () => { som.sino([784, 988, 1175][toques++ % 3]); eu.c.acenar(); };
    await p.ate(() => toques >= 3);
    p.baixo(''); p.dica('');
    co.c.raiz.visible = true; co.c.humor = 'feliz';
    co.c.raiz.rotation.set(0, 1.4, 0);
    co.c.raiz.position.set(-3, 0, 0.7);
    await p.anda('coelho', -1.0, 0.75, 0.3, 6);
    p.poeira(co.c.raiz.position, 8);
    await p.diz('capi', 'co4');
    som.fx('sopro', 0.6, 1.5);
    p.poeira(co.c.raiz.position, 12);
    await p.anda('coelho', 3.4, 0.4, 1.4, 11);
    await p.espera(0.6);
    // volta com a fita amarrada na cabeça
    const faixa = amarrada();
    co.c.topo.add(faixa.o);
    p.jogo = () => faixa.voa(p.t);
    som.fx('sopro', 0.5, 1.3);
    await p.anda('coelho', 0.15, 0.85, 0, 9);
    p.poeira(co.c.raiz.position, 9);
    som.festa();
    await p.diz('coelho', 'co6');

    /* chegam os três juntos */
    faixa.o.removeFromParent();
    fita.o.visible = true;
    fim.g.add(fita.o);
    fita.o.position.copy(p0).z += 0.02; fita.o.rotation.set(0, 0, 0); fita.o.scale.set(1, 1, 1);
    for (const [a, x] of [[eu, 0], [co, -0.78], [ta, 0.78]] as const) { a.c.raiz.position.set(x, 0, -5.6); a.c.raiz.rotation.y = 0; a.giro = 0; a.c.humor = 'feliz'; }
    void p.diz('capi', 'co6', false).catch(() => 0);
    let solta = false;
    p.jogo = () => {
      fita.onda(p.t);
      if (!solta && eu.c.raiz.position.z > -2.7) { solta = true; fita.o.visible = false; som.festa(); p.confete(); for (let i = 0; i < 16; i++) p.voa(malha(new THREE.BoxGeometry(0.2, 0.13, 0.012), VERMELHO), v3(sorte(2.4), 0.85, -2.3), v3(sorte(2), 1 + Math.random() * 1.6, 1.2), 1.8, 2.4, 6); }
    };
    await Promise.all([p.anda('capi', 0, 0.1, 0, 2.1), p.anda('coelho', -1.12, 0.42, 0.15, 2.2), p.anda('tartaruga', 1.12, 0.42, -0.15, 2.2)]);
    await p.diz('tartaruga', 'co5');
    p.faz('danca', 'capi', 'coelho', 'tartaruga');
    if (cenouras > 9) p.m.aviso(`Você pegou ${cenouras} cenouras!`);
    for (const a of [eu, co, ta]) p.coracoes(a, 4);
    await p.espera(2.6);
  },
};
const VERMELHO = liso(0xe8505b, 0.6);

/** A Filó deitada no casco, girando em volta do meio dela. */
function deita(a: { c: { raiz: THREE.Object3D; tamanho: number }; livre: boolean }, x: number, z: number, giro: number): void {
  const r = a.c.raiz;
  const s = r.scale.y * a.c.tamanho;
  a.livre = true;
  r.rotation.order = 'YXZ';
  r.rotation.set(-Math.PI / 2, giro, 0);
  r.position.set(x + Math.sin(giro) * 0.95 * s, 0.86 * s, z + Math.cos(giro) * 0.95 * s);
}
function levanta(a: { c: { raiz: THREE.Object3D }; livre: boolean }, x: number, z: number): void { a.livre = false; a.c.raiz.rotation.set(0, 0, 0); a.c.raiz.position.set(x, 0, z); }

/** A corrida: arrastar para os lados. modo 0 sozinha, 1 com a Filó escorregando na frente, 2 com ela nas costas. */
async function corre(p: Palco, total: number, passam: THREE.Object3D[], modo: 0 | 1 | 2): Promise<number> {
  const { som } = p.m;
  const eu = p.a('capi');
  const ta = p.a('tartaruga');
  let [feito, vel, x, pegou, gira, respinga] = [0, 2, 0, 0, 0, 0];
  const nomes = modo ? ['capi'] : ['tartaruga', 'capi', 'coelho'];
  const barra = p.baixo(`<div class="pista">${nomes.map((n) => `<img class="q-${n}" src="${n === 'capi' ? './amigos/capi.webp' : `./amigos/${n}.webp`}" alt="">`).join('')}<b><img src="${p.m.arte('m_estrela')}" alt=""></b></div>`);
  const marca = (n: string, k: number) => { const o = barra.querySelector<HTMLElement>(`.q-${n}`); if (o) o.style.left = `${Math.min(1, k) * 84}%`; };
  const coisas: { o: THREE.Object3D; tipo: 'cenoura' | 'poca'; x: number; foi: boolean }[] = [];
  const poe = (tipo: 'cenoura' | 'poca', px: number, z: number) => {
    const o = tipo === 'cenoura' ? coisa('c_cenoura', 0.5) : poca();
    if (tipo === 'cenoura') o.children[0].position.y = 0.22;
    o.position.set(px, 0, z);
    p.grupo.add(o);
    coisas.push({ o, tipo, x: px, foi: false });
  };
  // fileiras de cenouras que mostram o caminho, poças no meio
  for (let z = -13, i = 0; z > -total + 6; z -= 9.5, i++) { const lado = [-0.85, 0.8, 0, 0.85, -0.8, 0][i % 6]; for (let k = 0; k < 3; k++) poe('cenoura', lado, z - k * 1.5); poe('poca', lado ? -lado * 0.9 : (i % 2 ? 0.9 : -0.9), z - 3.6); }
  if (!modo) { p.dica('Arraste para os lados'); p.mao(v3(-0.7, 0.2, 0.9), v3(0.7, 0.2, 0.9)); }
  eu.anda = 1;
  let alvo = 0;
  p.aoPegar = p.aoMover = (d) => { if (d.baixo) { alvo = THREE.MathUtils.clamp(p.noChao(0.4).x, -1.12, 1.12); p.mao(null); } };
  p.jogo = (dt) => {
    vel += ((respinga > 0 ? 2.6 : 6.4 + feito / total) - vel) * (1 - Math.exp(-dt * 3));
    respinga = Math.max(0, respinga - dt);
    const d = vel * dt;
    feito += d;
    p.cenario.anda(d);
    x += (alvo - x) * (1 - Math.exp(-dt * 7));
    eu.c.raiz.position.set(x, 0, 0);
    eu.giro = Math.PI - (alvo - x) * 0.5;
    eu.ritmo = 1 + vel * 0.3;
    for (const o of passam) o.position.z += d;
    if (!modo) ta.c.raiz.position.z += d * 0.9;
    if (modo === 1) { gira += dt * 5.5; deita(ta, x * 0.92 + Math.sin(p.t * 3) * 0.1, -1.55 + Math.sin(p.t * 2) * 0.12, gira); if (Math.random() < dt * 9) p.poeira(v3(x, 0.05, -1.1), 1); }
    if (modo === 2) { ta.c.raiz.position.set(x, 0.98 * eu.tam * eu.c.tamanho + Math.abs(Math.sin(p.t * 9)) * 0.03, 0.42); ta.giro = eu.giro; }
    for (const c of coisas) {
      c.o.position.z += d;
      if (c.tipo === 'cenoura') c.o.rotation.y += dt * 2.6;
      c.o.visible = c.o.position.z < 3;
      if (c.foi || Math.abs(c.o.position.z) > 0.55 || Math.abs(c.x - x) > (c.tipo === 'poca' ? 0.52 : 0.6)) continue;
      c.foi = true;
      if (c.tipo === 'cenoura') { p.grupo.remove(c.o); c.o.position.z = 99; pegou++; som.sino(523 * 2 ** ([0, 2, 4, 7, 9, 12][pegou % 6] / 12)); p.brilhos(v3(c.x, 0.7, -0.1), 4); eu.c.comer(); }
      else { respinga = 0.9; som.agua(); eu.c.pular(); for (let i = 0; i < 12; i++) p.m.solta('agua', v3(x + sorte(0.6), 0.1, 0.1), 0.05, v3(sorte(1.8), 1.6 + Math.random(), sorte(0.8)), 0.8, 5); }
    }
    marca('capi', 0.06 + (feito / total) * 0.94);
    marca('coelho', 0.35 + Math.min(0.4, feito / 60));
    marca('tartaruga', 0.02 + (feito / total) * 0.2);
  };
  await p.ate(() => feito >= total);
  p.jogo = p.aoPegar = p.aoMover = null;
  p.dica(''); p.mao(null); p.baixo('');
  eu.anda = 0; eu.ritmo = 0;
  eu.c.freia(1.2);
  for (const c of coisas) p.grupo.remove(c.o);
  return pegou;
}
function poca(): THREE.Group {
  const g = new THREE.Group();
  const agua = new THREE.MeshStandardMaterial({ color: 0x6cc4ea, roughness: 0.12, metalness: 0.1 });
  for (const [x, z, r] of [[0, 0, 0.36], [0.27, 0.1, 0.22], [-0.25, -0.07, 0.24]]) { const o = malha(new THREE.CircleGeometry(r, 28), agua, x, 0.02 + r * 0.004, z); o.rotation.x = -Math.PI / 2; o.castShadow = false; g.add(o); }
  return g;
}
/** Dois postes e uma faixa de pano com o nome. */
function portico(nome: string, cor: number): { g: THREE.Group } {
  const g = new THREE.Group();
  for (const l of [-1, 1]) {
    g.add(malha(new THREE.CylinderGeometry(0.06, 0.075, 2.75, 16), 0xc98a4b, l * 1.42, 1.37), malha(new THREE.SphereGeometry(0.12, 18, 14), 0xffd23f, l * 1.42, 2.82));
  }
  const pano = desenho(1024, 256, 1, 1, (c) => {
    c.fillStyle = `#${cor.toString(16).padStart(6, '0')}`; c.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 32; i++) for (const y of [0, 224]) { c.fillStyle = (i + (y ? 1 : 0)) % 2 ? '#fff8ea' : '#4a2512'; c.fillRect(i * 32, y, 32, 32); }
    c.font = "150px 'Lilita One'"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 26; c.lineJoin = 'round'; c.strokeStyle = '#4a2512'; c.strokeText(nome, 512, 134); c.fillStyle = '#fff'; c.fillText(nome, 512, 134);
  });
  const faixa = malha(new THREE.PlaneGeometry(2.8, 0.7, 24, 1), new THREE.MeshStandardMaterial({ map: pano, roughness: 0.85, side: THREE.DoubleSide }), 0, 2.42);
  const q = faixa.geometry.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i) / 1.4; q.setY(i, q.getY(i) - 0.12 * (1 - x * x)); q.setZ(i, Math.sin(x * 7) * 0.02); }
  faixa.geometry.computeVertexNormals();
  g.add(faixa);
  return { g };
}
/** A mesma fita amarrada na testa, com as pontas ao vento. */
function amarrada(): { o: THREE.Group; voa: (t: number) => void } {
  const o = new THREE.Group();
  const tira = new THREE.MeshStandardMaterial({ color: 0xe8505b, roughness: 0.6, side: THREE.DoubleSide });
  const volta = malha(new THREE.CylinderGeometry(0.47, 0.54, 0.1, 48, 1, true), tira, 0, -0.13, 0.05);
  const pontas = [0.5, 0.95].map((g) => { const f = malha(new THREE.PlaneGeometry(0.42, 0.1, 10, 1).translate(0.21, 0, 0), tira, 0.5, -0.13, -0.1); f.userData.g = g; return f; });
  o.add(volta, ...pontas, malha(new THREE.SphereGeometry(0.07, 14, 10), tira, 0.52, -0.13, -0.08));
  o.rotation.x = -0.1;
  return { o, voa: (t) => pontas.forEach((f, i) => { f.rotation.set(0, 0.5 + Math.sin(t * 6 + i) * 0.18, f.userData.g - 0.55 + Math.sin(t * 7 + i * 2) * 0.14); }) };
}
/** A fita vermelha da chegada, ondulando. */
function fazFita(): { o: THREE.Mesh; onda: (t: number) => void } {
  const o = malha(new THREE.PlaneGeometry(2.8, 0.15, 40, 1), new THREE.MeshStandardMaterial({ color: 0xe8505b, roughness: 0.6, side: THREE.DoubleSide }), 0, 0.85, 0.05);
  const q = o.geometry.attributes.position;
  return { o, onda: (t) => { for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setZ(i, Math.sin(x * 4 + t * 5) * 0.05 * (1.2 - Math.abs(x) * 0.7)); } q.needsUpdate = true; o.geometry.computeVertexNormals(); } };
}
