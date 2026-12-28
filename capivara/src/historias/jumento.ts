import * as THREE from 'three';
import { desenho } from '../cenarios';
import { cesta, coisa, malha, sorte, v3, type Ator, type Palco, type Voz } from '../palco';
import type { Historia } from '../ajudas';

/** O Tobias é forte e leva tudo sozinho, sem pedir ajuda. A pilha cai; dividindo fica leve, e a força dele serve para carregar quem cansou. */
export const jumento: Historia = {
  id: 'jumento', nome: 'A carga do Tobias', quem: 'jumento', bichos: ['jumento', 'ovelha', 'coelho', 'tartaruga'],
  licao: ['Levem as cargas uns dos outros.', 'Gálatas 6:2'], fala: 'ju_licao',
  async conta(p) {
    const { som } = p.m;
    p.cenario.trilha.visible = true;
    p.camera(0.1, 1.55, 0, 3, 4.7, 0, 0.12);
    await p.entra('capi', 0.86, -0.7, -0.3);
    await p.entra('jumento', -3, 0.1, 1.3);
    const [eu, to] = [p.a('capi'), p.a('jumento')];
    const carga = pilha();
    const monta = new THREE.Group();
    p.grupo.add(monta);
    for (const c of carga) monta.add(c.o);
    // a pilha fica em cima da cabeça dele e entorta mais quanto mais alta
    let torto = 0;
    let vel = 0;
    const arruma = () => {
      monta.position.copy(p.cabeca(to, 0.02));
      for (const c of carga) { const h = c.y; c.o.position.set(torto * h * (0.55 + h * 0.75), c.y - Math.abs(torto) * h * 0.18, 0); c.o.rotation.set(0, c.giro, -torto * (0.5 + h * 0.6)); }
    };
    let puxa = 0;
    p.jogo = () => { torto = Math.sin(p.t * 3.1) * 0.1; arruma(); };
    await p.anda('jumento', -0.3, 0.3, 0.12, 1.15);
    p.falaBaixo = true;
    await p.diz('jumento', 'ju1');

    /* equilibrar enquanto anda */
    p.vira('jumento', 0);
    p.dica('Arraste a pilha para não cair');
    p.mao(v3(-0.75, 2.1, 0.3), v3(0.35, 2.1, 0.3));
    let andou = 0;
    let rangeu = 0;
    vel = 0.25;
    to.anda = eu.anda = 1; to.ritmo = eu.ritmo = 1.2;
    p.vira('capi', 0);
    p.aoMover = (d) => { if (d.baixo) { puxa += d.dx / p.m.medida.l; p.mao(null); } };
    let disse = false;
    p.jogo = (dt) => {
      andou += dt;
      p.cenario.anda(-dt * 1.1);
      const nervo = 0.7 + andou * 0.09;
      vel += (torto * 3.2 * nervo + Math.sin(p.t * 1.9) * 0.55 * nervo + Math.sin(p.t * 0.83 + 1) * 0.4) * dt;
      vel += puxa * 7; puxa = 0;
      vel *= 1 - dt * 1.7;
      torto += vel * dt;
      to.c.raiz.position.x = -0.3 + Math.sin(p.t * 1.2) * 0.12;
      to.c.careta = Math.abs(torto) > 0.28 ? 'aflito' : '';
      eu.c.careta = Math.abs(torto) > 0.34 ? 'aflito' : '';
      if (Math.abs(torto) > 0.25 && p.t - rangeu > 0.8) { rangeu = p.t; som.fx('cesta', 0.45, 0.75 + Math.random() * 0.2); }
      if (!disse && andou > 3) { disse = true; void p.diz('jumento', 'ju2', false).catch(() => 0); }
      arruma();
    };
    await p.ate(() => Math.abs(torto) > 0.62 || andou > 11);
    p.aoMover = null; p.mao(null); p.dica('');
    to.anda = eu.anda = 0; to.ritmo = eu.ritmo = 0;
    to.c.freia(1.4);
    // por mais que ajude, é coisa demais para um só
    void p.diz('capi', 'ju1', false).catch(() => 0);
    const lado = torto < 0 ? -1 : 1;
    p.jogo = (dt) => { torto += lado * dt * (0.25 + Math.abs(torto) * 1.6); arruma(); };
    await p.ate(() => Math.abs(torto) > 0.85);
    p.jogo = null;
    som.toing();
    const chao = [-1.12, -0.56, 0, 0.56, 1.12];
    carga.forEach((c, i) => { p.grupo.attach(c.o); cai(p, c.o, v3(chao[i], 0, 1.05 + (i % 2) * 0.2), 0.7 + i * 0.13, c.giro); });
    to.c.pular();
    await p.espera(1.5);
    p.grupo.remove(monta);
    p.falaBaixo = false;
    p.camera(0, 1.05, 0.15, 3.15, 4.4, 0.9, 0.24);
    to.c.careta = 'aflito'; to.c.humor = 'triste';
    void p.anda('jumento', -0.1, -0.1, 0, 1).catch(() => 0);
    await p.diz('jumento', 'ju3');
    p.vira('capi', -0.7);
    await p.diz('capi', 'ju2');
    p.vira('capi', 0);

    /* chamar os amigos */
    const b = p.baixo(`<button class="acao ouro grande"><img src="${p.m.arte('dividir')}" alt=""><span>Chamar os amigos</span></button>`);
    let chamou = false;
    b.querySelector('button')!.onclick = () => { chamou = true; };
    await p.ate(() => chamou);
    p.baixo('');
    for (const f of [784, 988, 1175]) { som.sino(f); await p.espera(0.17); }
    to.c.humor = 'normal'; to.c.careta = '';
    await p.entra('ovelha', -2.9, -0.6, 1.3);
    await p.entra('coelho', 3, -0.45, -1.3);
    await p.entra('tartaruga', -3, 0.35, 1.3);
    void p.anda('capi', 0.52, -1.25, 0, 1.4).catch(() => 0);
    void p.anda('jumento', -0.42, -1.2, 0, 1.4).catch(() => 0);
    await Promise.all([p.anda('ovelha', -1.13, -0.3, 0.3, 1.9), p.anda('coelho', 1.13, -0.3, -0.3, 3), p.anda('tartaruga', 0.02, 0, 0, 2.2)]);
    await p.diz('ovelha', 'ju1');
    await p.diz('coelho', 'ju1');
    await p.diz('tartaruga', 'ju1');

    await dividir(p, carga);

    /* a caminhada, agora leve */
    p.alegres('capi', 'jumento', 'ovelha', 'coelho', 'tartaruga');
    p.camera(0, 1.1, -0.2, 3.3, 4.6, 0.8, 0.16);
    const todos: Voz[] = ['capi', 'jumento', 'ovelha', 'coelho', 'tartaruga'];
    const anda = (sim: boolean) => { for (const v of todos) { p.a(v).anda = sim ? 1 : 0; p.a(v).ritmo = sim ? 1.3 : 0; p.vira(v, 0); } };
    anda(true);
    som.toca('jogo');
    const filo = p.a('tartaruga');
    const leva = p.jogo as unknown as (dt: number) => void;
    p.jogo = (dt) => { leva(dt); p.cenario.anda(-dt * 1.5); };
    await p.espera(3.2);
    filo.c.careta = 'aflito'; filo.c.humor = 'normal'; filo.anda = 0.4; filo.ritmo = 0.6;
    await p.espera(0.6);
    anda(false);
    p.jogo = leva;
    for (const v of ['capi', 'jumento'] as const) p.a(v).c.freia(1);
    await p.diz('tartaruga', 'ju2');
    await p.diz('jumento', 'ju4');
    p.dica('Toque na Filó para ela subir');
    p.mao(p.cabeca(filo, -0.7));
    let subiu = false;
    p.aoPegar = () => { if (p.quem('tartaruga')) subiu = true; };
    await p.ate(() => subiu);
    p.aoPegar = null; p.mao(null); p.dica('');
    // a força do Tobias agora leva a amiga
    filo.c.careta = ''; filo.c.humor = 'feliz';
    som.toing();
    to.c.agir('forca');
    const de = filo.c.raiz.position.clone();
    const t0 = p.t;
    p.jogo = (dt) => {
      const k = Math.min(1, (p.t - t0) / 0.8);
      const s = to.c.raiz.scale.y * to.c.tamanho;
      const cima = to.c.raiz.position.clone().add(v3(0, 1.82 * s, 0.02));
      filo.c.raiz.position.lerpVectors(de, cima, k * k * (3 - 2 * k)).y += Math.sin(k * Math.PI) * 0.55;
      leva(dt);
    };
    const subindo = p.jogo;
    p.camera(0, 1.35, -0.3, 3.3, 5, 0.9, 0.14);
    await p.espera(1.1);
    p.coracoes(filo, 5); p.coracoes(to, 4);
    for (const v of ['capi', 'jumento', 'ovelha', 'coelho'] as Voz[]) { p.a(v).anda = 1; p.a(v).ritmo = 1.3; }
    p.jogo = (dt) => { subindo(dt); p.cenario.anda(-dt * 1.7); };
    await p.espera(3);

    /* piquenique */
    p.jogo = null;
    for (const v of todos) { p.a(v).anda = 0; p.a(v).ritmo = 0; }
    p.cenario.trilha.visible = false;
    p.grupo.add(toalha());
    const lugar: [Voz, number, number][] = [['jumento', -0.5, -1.15], ['capi', 0.5, -1.15], ['ovelha', -1.15, -0.2], ['coelho', 1.15, -0.2], ['tartaruga', 0, -0.5]];
    for (const [v, x, z] of lugar) { const a = p.a(v); a.c.raiz.position.set(x, 0, z); a.c.raiz.rotation.y = a.giro = -x * 0.3; }
    [[-0.62, 0.55], [0.6, 0.62], [0, 0.42], [-0.26, 1.02], [0.36, 1.08]].forEach(([x, z], i) => { const o = carga[i].o; p.grupo.attach(o); o.position.set(x, 0.02, z); o.rotation.set(0, carga[i].giro, 0); });
    p.camera(0, 0.95, 0, 3.15, 4.3, 0, 0.28);
    p.alegres(...todos);
    som.festa();
    await p.diz('jumento', 'ju5');
    p.faz('palmas', ...todos);
    p.confete();
    for (const v of todos) p.coracoes(p.a(v), 3);
    await p.espera(2.6);
  },
};

interface Carga { o: THREE.Group; y: number; giro: number; alto: number }
/** Cinco coisas do piquenique, uma em cima da outra. */
function pilha(): Carga[] {
  const caixa = cesta(0.32, 0xe8505b);
  const pao = [[-0.12, 0], [0.12, 0.05], [0, -0.1]].map(([x, z]) => { const m = malha(new THREE.SphereGeometry(0.13, 20, 14), 0xd9954a, x, 0.27, z); m.scale.y = 0.72; return m; });
  caixa.add(...pao);
  caixa.userData.alto = 0.33;
  const l: [THREE.Group, number][] = [[caixa, 0], [coisa('c_melancia', 0.46), 0.5], [coisa('pillowblue', 0.52), 0.2], [coisa('radio', 0.42), 0.15], [coisa('c_bolinho', 0.42), 0]];
  let y = 0;
  return l.map(([o, giro], i) => { const alto = o.userData.alto as number; const c = { o, y, giro, alto }; o.userData.pega = i; y += alto * 0.93; return c; });
}
/** Voa num arco para a frente, por fora do focinho, até o chão e quica duas vezes. */
function cai(p: Palco, o: THREE.Object3D, para: THREE.Vector3, dur: number, giro: number): void {
  const de = o.position.clone();
  const r0 = o.rotation.clone();
  const t0 = p.t;
  const roda = sorte(1) < 0 ? -6.28 : 6.28;
  let quicou = 0;
  void p.ate(() => {
    const k = (p.t - t0) / dur;
    if (k < 1) { o.position.lerpVectors(de, para, k); o.position.z = de.z + (para.z - de.z) * (1 - (1 - k) ** 4); o.position.y = de.y * (1 - k * k) + Math.sin(k * Math.PI) * 0.3; o.rotation.set(r0.x * (1 - k), giro * k + r0.y * (1 - k), r0.z * (1 - k) + roda * k); return false; }
    if (!quicou) { quicou = 1; p.poeira(para, 4); p.m.som.fx('cesta', 0.5, 0.8 + Math.random() * 0.4); o.rotation.set(0, giro, 0); }
    const q = (p.t - t0 - dur) / 0.42;
    o.position.copy(para);
    o.position.y = q < 1 ? Math.sin(q * Math.PI) * 0.22 : q < 1.7 ? Math.sin(((q - 1) / 0.7) * Math.PI) * 0.07 : 0;
    return q >= 1.7;
  }).catch(() => 0);
}

/** Uma coisa para cada um: arrasta do chão para cima do amigo. No fim, `p.jogo` segue equilibrando tudo na cabeça deles. */
async function dividir(p: Palco, carga: Carga[]): Promise<void> {
  const { som } = p.m;
  const quem: Voz[] = ['ovelha', 'coelho', 'tartaruga', 'capi', 'jumento'];
  const dono: (Voz | null)[] = carga.map(() => null);
  const casa = carga.map((c) => c.o.position.clone().setY(0));
  let na = -1;
  const emCima = (a: Ator) => p.cabeca(a, a.voz === 'coelho' ? 0.12 : 0.02).add(v3(0, 0, a.voz === 'coelho' ? 0.1 : 0));
  p.jogo = (dt) => {
    carga.forEach((c, i) => {
      const d = dono[i];
      if (i === na) { const q = p.naFrente(0.9); c.o.position.lerp(v3(THREE.MathUtils.clamp(q.x, -1.6, 1.6), Math.max(0.02, q.y - 0.2), 0.9), 1 - Math.exp(-dt * 26)); return; }
      const para = d ? emCima(p.a(d)) : casa[i];
      c.o.position.lerp(para, 1 - Math.exp(-dt * (d ? 22 : 10)));
      if (d) c.o.rotation.z = Math.sin(p.t * 4 + i) * 0.05;
    });
  };
  p.dica('Uma coisa para cada um');
  p.mao(casa[2].clone().setY(0.3), p.cabeca(p.a('tartaruga')));
  p.aoPegar = (d) => {
    const perto = carga.map((c, i) => { const q = p.naTela(c.o.position.clone().add(v3(0, 0.2, 0))); return [dono[i] ? 1e9 : Math.hypot(q.x - d.x, q.y - d.y), i]; }).sort((a, b) => a[0] - b[0])[0];
    if (perto[0] > 52) return;
    na = perto[1]; p.mao(null); som.fx('cesta', 0.4, 1.2);
  };
  p.aoSoltar = (d) => {
    if (na < 0) return;
    const i = na;
    na = -1;
    const alvo = quem.map((v) => { const q = p.naTela(p.a(v).c.raiz.position.clone().add(v3(0, 0.65, 0))); return { v, l: Math.hypot(q.x - d.x, (q.y - d.y) * 0.6) }; }).sort((a, b) => a.l - b.l)[0];
    if (alvo.l > 70) return;
    const a = p.a(alvo.v);
    if (dono.includes(alvo.v)) { a.c.negar(); som.nao(); p.m.aviso(`${alvo.v === 'capi' ? 'Ela' : 'Esse amigo'} já tem um!`); return; }
    dono[i] = alvo.v;
    a.c.pular(); a.c.humor = 'feliz';
    som.sino([523, 587, 659, 784, 880][dono.filter(Boolean).length - 1]);
    p.brilhos(p.cabeca(a), 5);
  };
  await p.ate(() => dono.every(Boolean));
  p.aoPegar = p.aoSoltar = null;
  p.dica('');
  som.festa();
  await p.espera(1.1);
}
/** Toalha xadrez no chão. */
function toalha(): THREE.Mesh {
  const o = malha(new THREE.PlaneGeometry(2.3, 1.35), new THREE.MeshStandardMaterial({ map: desenho(256, 256, 5, 3, (c) => { c.fillStyle = '#fff6ea'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(226,92,92,.55)'; c.fillRect(0, 0, 128, 256); c.fillRect(0, 0, 256, 128); }), roughness: 1 }), 0, 0.022, 0.75);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
