import * as THREE from 'three';
import { modelo } from '../cenarios';
import { liso, malha, v3, type Palco, type Voz } from '../palco';
import type { Historia } from '../ajudas';

/** O rugido do Judá é forte demais e espanta todo mundo. A criança dosa a força; depois o rugidão acha quem se perdeu. */
export const leao: Historia = {
  id: 'leao', nome: 'O rugido do Judá', quem: 'leao', bichos: ['leao', 'ovelha', 'coelho', 'ovelha2'],
  licao: ['Cada um administre aos outros o dom como o recebeu.', '1 Pedro 4:10'], fala: 'le_licao',
  async conta(p) {
    const { som, cena } = p.m;
    p.camera(0, 0.95, -0.2, 3.5, 4.5, 0);
    await p.entra('capi', 0.05, -1.2);
    await p.entra('ovelha', -1.05, -0.5, 0.5);
    await p.entra('coelho', 1.02, -0.5, -0.5);
    await p.entra('leao', 0, 6, Math.PI);
    p.a('leao').c.raiz.visible = false;
    for (const [n, x] of [['bush_a', -1.88], ['bush_b', 1.88]] as [string, number][]) { const o = modelo(`n_${n}`, 0.62, x, 0, -1.55); p.grupo.add(o); }
    const l = p.a('leao');
    p.faz('danca', 'ovelha', 'coelho', 'capi');
    await p.espera(1.6);
    // chega de lado, para dar para ver o rosto
    l.c.raiz.position.set(-2.9, 0, 0.75);
    l.c.raiz.visible = true;
    await p.anda('leao', 0, 0.72, 0, 1.7);
    p.vira('capi', 0);
    await p.diz('leao', 'le1');
    await ruge(p, 1);
    foge(p, 'ovelha'); foge(p, 'coelho');
    p.a('capi').c.careta = 'aflito';
    await p.espera(1.5);
    l.c.humor = 'triste'; l.c.careta = 'aflito';
    l.c.agir('olha');
    await p.diz('leao', 'le2');
    p.a('capi').c.careta = '';
    await p.anda('capi', -1.02, 0.1, 0.6, 1.4);
    p.vira('leao', -0.2);
    await p.diz('capi', 'le1');
    l.c.humor = 'normal'; l.c.careta = '';

    /* treino: segura o botão e solta no verde */
    p.camera(0, 1.05, 0.1, 3.3, 4.4, 0.9, 0.24);
    const flor = modelo('n_flower_a', 0.42, 0.86, 0, 0.95);
    const bicho = borboleta();
    p.grupo.add(flor, bicho.g);
    let assusta = 0;
    const pousa = v3(0.86, 0.3, 0.98);
    bicho.g.position.set(1.5, 2.2, 0.6);
    let medo: { v: Voz; t: number }[] = [];
    p.jogo = (dt) => {
      assusta = Math.max(0, assusta - dt);
      const alvo = assusta > 0.6 ? v3(1.6 + Math.sin(p.t * 3) * 0.3, 2.3 + Math.cos(p.t * 4) * 0.2, 0.2) : pousa;
      bicho.g.position.lerp(alvo, 1 - Math.exp(-dt * 2.4));
      bicho.bate(p.t, bicho.g.position.distanceTo(pousa) < 0.05 ? 3 : 16);
      medo = medo.filter((x) => (x.t -= dt) > 0);
    };
    p.dica('Segure o botão e solte no verde');
    const voltam: Voz[] = ['ovelha', 'coelho'];
    const alvos: [number, number][] = [[0.2, 0.52], [0.36, 0.62], [0.16, 0.4]];
    for (let certo = 0; certo < 3;) {
      const f = await forca(p, alvos[certo]);
      const [de, ate] = alvos[certo];
      if (f < de) {
        som.fx('../../bichos/miau', 0.6);
        l.c.falar(0.5);
        await p.diz('leao', 'le3');
      } else if (f > ate) {
        await ruge(p, 0.6 + f * 0.4);
        assusta = 2.6;
        for (const v of voltam.slice(0, Math.min(2, certo))) foge(p, v);
        p.a('capi').c.negar();
        p.m.aviso('Forte demais! Solte um pouquinho antes.');
        await p.espera(2.4);
        for (const v of voltam.slice(0, Math.min(2, certo))) void volta(p, v);
      } else {
        l.c.agir('palmas');
        l.c.falar(0.7);
        som.fx('../../bichos/ruge', 0.32, 1.65);
        som.sino([523, 659, 784][certo]);
        p.brilhos(p.cabeca(l), 8);
        if (certo < 2) void volta(p, voltam[certo]);
        certo++;
        await p.espera(1.5);
      }
    }
    p.baixo(''); p.dica('');
    p.alegres('leao');
    som.festa();
    await p.diz('leao', 'le4');

    /* a neblina desce e alguém se perdeu: agora é a hora do rugidão */
    const nevoa = cena.fog as THREE.Fog;
    const guarda = [nevoa.near, nevoa.far, nevoa.color.getHex()];
    const claro = new THREE.Color(0xe6edf0);
    const ceu = cena.background as THREE.Color;
    const ceuAntes = ceu.clone();
    let desce = 0;
    let quer = 1;
    assusta = 99; // a borboleta vai embora e a flor se fecha
    const florTam = flor.scale.x;
    const antes = p.jogo;
    p.jogo = (dt) => { antes(dt); desce += (quer - desce) * (1 - Math.exp(-dt * 1.3)); flor.scale.setScalar(Math.max(0.001, Math.min(flor.scale.x, florTam * (1 - desce * 1.15))));  nevoa.near = THREE.MathUtils.lerp(guarda[0], 7.6, desce); nevoa.far = THREE.MathUtils.lerp(guarda[1], 13, desce); nevoa.color.setHex(guarda[2]).lerp(claro, desce); ceu.copy(ceuAntes).lerp(claro, desce); };
    som.vento(1.6);
    p.a('ovelha').c.careta = 'aflito';
    await p.espera(1.2);
    await p.diz('ovelha', 'le1');
    l.c.humor = 'normal';
    await p.diz('capi', 'le2');
    p.dica('Agora segure até o fim!');
    for (let f = 0; f < 0.93;) { f = await forca(p, [0.93, 1]); if (f < 0.93) p.m.aviso('Mais forte! Segure até encher tudo.'); }
    p.baixo(''); p.dica('');
    p.camera(0, 1.05, -0.2, 4.5, 5, 0.5, 0.3);
    await ruge(p, 1.25);
    quer = 0;
    const c = await p.entra('ovelha2', 0.5, -13, 0);
    c.c.humor = 'feliz';
    som.fx('../../bichos/me2', 0.35, 1, 0.5);
    p.vira('leao', -0.5); p.vira('coelho', Math.PI - 0.4); p.vira('ovelha', Math.PI - 0.6);
    await p.espera(1);
    p.m.som.fx('../../bichos/me2', 0.7, 1.05, 0.9);
    void Promise.all([p.anda('capi', -1.24, 0.42, 0.35, 1.6), p.anda('ovelha', -0.66, -1, 0.3, 1.6), p.anda('coelho', 0.66, -1, -0.3, 1.6)]).catch(() => 0);
    await p.anda('ovelha2', 1.24, 0.42, -0.35, 4.4);
    p.a('ovelha').c.careta = '';
    p.vira('leao', 0.1);
    c.c.pular();
    p.coracoes(c, 6);
    await p.diz('ovelha2', 'le1');
    p.alegres('leao', 'ovelha', 'coelho', 'capi', 'ovelha2');
    await p.diz('leao', 'le5');
    p.faz('comemora', 'leao', 'ovelha', 'coelho', 'capi', 'ovelha2');
    p.confete(); som.festa();
    p.coracoes(l, 8);
    await p.espera(2.6);
  },
};

/** O rugido: ondas de ar, folhas voando e a tela tremendo só um pouquinho. */
async function ruge(p: Palco, q: number): Promise<void> {
  const l = p.a('leao');
  l.c.agir('ruge');
  await p.espera(0.55);
  p.m.som.fx('../../bichos/ruge', 0.5 + q * 0.3, 1.02);
  l.c.falar(1);
  const boca = l.c.pontoBoca(v3());
  for (let i = 0; i < 3; i++) {
    const o = new THREE.Mesh(ANEL, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }));
    o.position.copy(boca).add(v3(0, 0, 0.3));
    p.grupo.add(o);
    const de = p.t + i * 0.16;
    void p.ate(() => { const k = (p.t - de) / 0.75; o.scale.setScalar(Math.max(0.01, 0.2 + k * 2.3 * q)); o.position.z = boca.z + 0.3 + Math.max(0, k) * 1.1; (o.material as THREE.MeshBasicMaterial).opacity = k < 0 ? 0 : 0.7 * (1 - k); return k >= 1; }).then(() => o.removeFromParent(), () => 0);
  }
  p.folhas(v3(0, 1.4, -0.6), Math.round(12 + q * 12), 2.6 * q);
  p.m.som.fx('mato1', 0.5);
  await p.espera(0.95);
}
const ANEL = new THREE.TorusGeometry(0.5, 0.035, 8, 40);
/** Corre para trás da moita e fica só espiando. */
function foge(p: Palco, v: Voz): void {
  const lado = v === 'ovelha' ? -1 : 1;
  p.a(v).c.careta = 'aflito';
  p.a(v).c.pular();
  p.m.som.pulo();
  const a = p.a(v), r = a.c.raiz.position;
  void p.anda(v, lado * 1.5, -2.62, -lado * 0.35, 3.6).then(() => p.poeira(r, 5), () => 0);
  // primeiro passa por dentro da ponta da moita, sem parar, e só então vira para trás dela
  const fim = a.vai, meio = v3(lado * 0.74, 0, -2.05);
  a.vai = meio;
  void p.ate(() => a.vai !== meio || r.distanceTo(meio) < 0.3).then(() => { if (a.vai === meio) a.vai = fim; }, () => 0);
}
async function volta(p: Palco, v: Voz): Promise<void> {
  const lado = v === 'ovelha' ? -1 : 1;
  await p.anda(v, lado * 0.74, -2.05, 0, 1.9);
  await p.anda(v, v === 'ovelha' ? -0.5 : 0.95, -1.05, -lado * 0.25, 1.9);
  p.alegres(v);
  p.a(v).c.pular();
  p.m.som.cuic();
}
/** Botão da força. Devolve o quanto encheu (0 a 1) quando a criança solta. */
async function forca(p: Palco, verde: [number, number]): Promise<number> {
  const b = p.baixo(`<div class="forca"><i><u style="left:${verde[0] * 100}%;width:${(verde[1] - verde[0]) * 100}%"></u><s></s></i><button aria-label="Segure para rugir"><img src="./amigos/leao.webp" alt=""><span>Segure</span></button></div>`);
  const s = b.querySelector<HTMLElement>('s')!;
  const bt = b.querySelector<HTMLElement>('button')!;
  let baixo = false;
  let soltou = false;
  let f = 0;
  let nota = 0;
  bt.onpointerdown = (ev) => { baixo = true; try { bt.setPointerCapture(ev.pointerId); } catch { /* toque de teste */ } bt.classList.add('aperta'); p.m.som.toque(); };
  bt.onpointerup = bt.onpointercancel = () => { if (baixo) soltou = true; baixo = false; bt.classList.remove('aperta'); };
  let fim = p.t;
  await p.ate(() => {
    const dt = Math.min(0.1, p.t - fim);
    fim = p.t;
    if (baixo) { f = Math.min(1, f + dt * 0.5); if (f - nota > 0.09) { nota = f; p.m.som.fx('bolha', 0.2, 0.7 + f); } if (f >= 1) soltou = true; }
    s.style.width = `${f * 100}%`;
    p.a('leao').c.balanca(baixo ? 0.3 : 0);
    return soltou && f > 0.02;
  });
  bt.style.pointerEvents = 'none';
  return f;
}
/** Borboleta amarela: duas asas que batem. */
function borboleta(): { g: THREE.Group; bate: (t: number, v: number) => void } {
  const g = new THREE.Group();
  const asa = new THREE.Shape();
  asa.moveTo(0, -0.02); asa.bezierCurveTo(0.05, 0.2, 0.24, 0.2, 0.2, 0.04); asa.bezierCurveTo(0.24, -0.02, 0.17, -0.2, 0, -0.04);
  const geo = new THREE.ExtrudeGeometry(asa, { depth: 0.012, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 2 });
  const [e, d] = [malha(geo, 0xffc23d), malha(geo, 0xffc23d)];
  const giro = new THREE.Group(); giro.scale.x = -1; giro.add(d);
  (d.material as THREE.Material).side = (e.material as THREE.Material).side = THREE.DoubleSide;
  for (const o of [e, d]) { const pinta = malha(new THREE.SphereGeometry(0.028, 10, 8), liso(0xff8a4a), 0.11, 0.075, 0.012); pinta.scale.z = 0.4; o.add(pinta); }
  const corpo = malha(new THREE.CapsuleGeometry(0.017, 0.14, 4, 10), 0x5a3420);
  g.add(e, giro, corpo);
  g.scale.setScalar(1.25);
  g.rotation.x = -0.35;
  return { g, bate: (t, v) => { const a = 0.35 + Math.abs(Math.sin(t * v)) * 0.85; e.rotation.y = -a; giro.rotation.y = a; } };
}
