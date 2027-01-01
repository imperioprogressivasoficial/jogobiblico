/**
 * As descobertas escondidas pelo jogo: todo dia um punhado novo, cada uma num lugar e de um jeito diferente.
 * O cantinho é escolhido na hora, medindo a cena: chão ou tampo livre, à vista, longe dela, dos amigos e dos botões.
 * Nada atrapalha quem não procura: some sozinha quando começa um jogo ou uma conversa, e volta depois.
 */
import * as THREE from 'three';
import { LUGARES, type Lugar } from '../cenarios';
import { paga } from '../dinheiro';
import { solta3D } from '../festas/obra';
import { $, v3, type Mesa } from '../palco';
import { saco } from '../variar';
import { abreCaderno, figura } from './caderno';
import { baloes, JEITO, type Vivo } from './jeitos';
import { monta, type Item } from './kit';
import { busca, capitulo, colecao, TOTAL } from './lista';
import { achadas, guarda, NO_AR, planeja, total, type Escondida } from './plano';
import './descobertas.css';

export interface MesaD extends Mesa { grupo(l: Lugar): THREE.Object3D; aberto(l: Lugar): boolean; /** Bichos e gente andando por aí. */ vivos(): THREE.Object3D[]; album(): HTMLElement; especiais(): [achou: number, de: number] }
const ids = (p: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${p}${i + 1}`);
const ACHOU = ids('ds_achou', 12), DICA = ids('ds_dica', 8), COMPLETA = ids('ds_completa', 4), FIM = ids('ds_fim', 3);
const hojeE = (): string => new Date().toLocaleDateString('pt-BR');
const macio = (k: number): number => k * k * (3 - 2 * k);

export function descobertas(m: MesaD) {
  const { e, som, capi, cam } = m, botao = $('#b-surpresas'), bolsa = (): HTMLElement => document.querySelector<HTMLElement>('#b-mochila') ?? botao, raio = new THREE.Raycaster(), dir = v3(), p0 = v3(), p1 = v3(), n0 = v3(), nm = new THREE.Matrix3();
  let lugar = m.onde() as Lugar | '', olhou = 0, relogio = 0, espera = 0, tentou = 0, malhas: THREE.Mesh[] = [], disse = false;
  let busco: ReturnType<typeof canto> | null = null, leva = false;
  let agora: { h: Escondida; v: Vivo; em: THREE.Group; leva: ReturnType<typeof baloes> | null; t: number; vis: number; q: number; anima: { k: number; seg: number; f: (k: number) => void; ok: () => void } | null; aberta: boolean; ar: boolean; dica: number } | null = null;
  let mostra: { g: THREE.Group; veu: THREE.Mesh; de: THREE.Vector3; s0: number; k: number; vai: number; ok: (() => void) | null } | null = null;

  const pinta = (): void => { const [a] = m.especiais(); botao.querySelector('b')!.textContent = `${total(e.caderno) + a}`; };
  const dia = (): void => { planeja(e.caderno, hojeE(), LUGARES.filter((l) => m.aberto(l))); };
  const caderno = (aba?: string): void => { dia(); abreCaderno(m, aba); };
  botao.onclick = () => { if (!m.livre()) return; som.toque(); caderno(); };
  const daqui = (): Escondida | undefined => e.caderno.hoje.find((h) => h.l === lugar);

  /* ---------- o cantinho ---------- */
  const tela = (p: THREE.Vector3): [number, number] => { p1.copy(p).project(cam); return [((p1.x + 1) / 2) * m.medida.l, ((1 - p1.y) / 2) * m.medida.a]; };
  /** O que não pode ser coberto, em pontos da tela: botões, placas, barrinhas e todo mundo que está na cena. */
  let caixas: [number, number, number, number][] = [];
  const mede = (): void => {
    caixas = []; const L = m.medida.l, A = m.medida.a;
    for (const o of document.querySelectorAll<HTMLElement>('#ui *')) {
      if (o.id === 'fala' || o.closest('#fala') || (o.childElementCount && o.tagName !== 'BUTTON')) continue;
      const r = o.getBoundingClientRect(); if (r.width < 3 || r.height < 3 || r.width * r.height > L * A * 0.3 || r.right < 0 || r.left > L || r.bottom < 0 || r.top > A) continue;
      if (o.checkVisibility?.({ opacityProperty: true, visibilityProperty: true } as CheckVisibilityOptions) === false) continue;
      caixas.push([r.left, r.top, r.right, r.bottom]);
    }
    const gente: [THREE.Object3D, number, number][] = m.vivos().map((o) => [o, 0.35, 0.6]);
    m.cena.traverseVisible((o) => { if (o.name === 'gente') { const k = o.getWorldScale(p1).x; gente.push([o, (o === capi.raiz ? 0.66 : 0.52) * k, o === capi.raiz ? Math.max(1.5, capi.topo.getWorldPosition(p1).y - o.position.y + 0.12) : 1.62 * k]); } });
    for (const [o, l, h] of gente) { const c = o.getWorldPosition(v3()), d = v3().setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize(), [xa, ya] = tela(c.clone().addScaledVector(d, -l)), [xb, yb] = tela(c.clone().addScaledVector(d, l).setY(c.y + h)); if (p1.z < 1) caixas.push([Math.min(xa, xb), Math.min(ya, yb), Math.max(xa, xb), Math.max(ya, yb)]); }
  };
  /** Um retângulo na tela, com folga, está livre de tudo isso? */
  const limpo = (x: number, y: number, r: number, ry = r): boolean => x > r + 4 && x < m.medida.l - r - 4 && y > ry + 8 && y < m.medida.a - ry - 8 && !caixas.some(([a, b, c, d]) => x + r > a - 3 && x - r < c + 3 && y + ry > b - 3 && y - ry < d + 3);
  const bate = (de: THREE.Vector3, para: THREE.Vector3, longe = 60): THREE.Intersection | undefined => { raio.set(de, para); raio.near = 0.01; raio.far = longe; return raio.intersectObjects(malhas, false)[0]; };
  const colhe = (): void => {
    malhas = []; m.grupo(lugar as Lugar).traverseVisible((o) => { const x = o as THREE.Mesh; if (!x.isMesh || (x as unknown as THREE.SkinnedMesh).isSkinnedMesh || ((x as unknown as THREE.InstancedMesh).count ?? 0) > 60) return; const t = (Array.isArray(x.material) ? x.material[0] : x.material) as THREE.Material; if (t.transparent && t.opacity < 0.7) return; malhas.push(x); });
  };
  /** Tamanho no mundo para ter uns `px` pontos na tela àquela distância. */
  const tamanho = (d: number, px: number): number => (2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * px) / m.medida.a;
  const PX = (): number => Math.min(74, Math.max(54, m.medida.l * 0.165));
  type Lugarzinho = { p: THREE.Vector3; s: number };
  /** Tenta um ponto sorteado, com uma medida por quadro, para o celular nem sentir. */
  function* canto(ar: boolean, balanco: boolean): Generator<undefined, Lugarzinho | null> {
    const px = PX() * (1 - Math.min(0.24, tentou * 0.00016)), fx = Math.random(), fy = Math.random();
    if (ar) {
      const x = (0.12 + fx * 0.76) * m.medida.l, y = (0.15 + fy * 0.63) * m.medida.a; if (!limpo(x, y, px * (balanco ? 0.58 : 0.62), px * (balanco ? 0.98 : 0.62))) return null;
      const d = Math.min(4.2, cam.position.distanceTo(capi.raiz.getWorldPosition(p0)) * 0.55); dir.set((x / m.medida.l) * 2 - 1, 1 - (y / m.medida.a) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
      // nada na frente nem encostando: olha o meio e os quatro cantos
      const lado = v3(1, 0, 0).applyQuaternion(cam.quaternion), alto = v3(0, 1, 0).applyQuaternion(cam.quaternion), R = tamanho(d, px) * 0.6, alvo = cam.position.clone().addScaledVector(dir, d);
      for (const [a, b] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { yield; const q = alvo.clone().addScaledVector(lado, a * R).addScaledVector(alto, b * R).sub(cam.position), n = q.length(); if (bate(cam.position, q.normalize(), n + R)) return null; }
      return { p: alvo, s: tamanho(d, px) };
    }
    const x = (0.1 + fx * 0.8) * m.medida.l, y = (0.34 + fy * 0.56) * m.medida.a; if (!limpo(x, y, px * 0.5)) return null;
    dir.set((x / m.medida.l) * 2 - 1, 1 - (y / m.medida.a) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
    yield; const b = bate(cam.position, dir); if (!b?.face) return null;
    n0.copy(b.face.normal).applyMatrix3(nm.getNormalMatrix(b.object.matrixWorld)).normalize(); if (n0.y < 0.93) return null;
    // longe demais ficaria do tamanho de um grão
    if (tamanho(b.distance, px) > 1.1) return null;
    const p = b.point.clone(), s = THREE.MathUtils.clamp(tamanho(b.distance, px), 0.26, 0.95);
    // na rua, só a calçada da frente: carro e gente têm o caminho deles
    if (lugar === 'vila' && (p.z < 3.3 || p.z > 3.8 || Math.abs(p.x) > 1.8 || p.y > 0.4)) return null;
    for (const [dx, dz] of [[-0.42, 0], [0.42, 0], [0, -0.36], [0, 0.36]]) { yield; const q = bate(p0.set(p.x + dx * s, p.y + 0.5, p.z + dz * s), v3(0, -1, 0), 1.2); if (!q || Math.abs(q.point.y - p.y) > 0.05) return null; }
    const meio = v3(p.x, p.y + s * 0.4, p.z); for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) { yield; if (bate(meio, v3(dx, dy, dz), s * (dy ? 0.95 : 0.66))) return null; }
    for (const [dx, dy] of [[0, 0.5], [-0.4, 0.2], [0.4, 0.2], [0, 0.95]]) { yield; p0.set(p.x + dx * s, p.y + dy * s, p.z); const d = p0.distanceTo(cam.position), q = bate(cam.position, p0.clone().sub(cam.position).normalize(), d); if (q && q.distance < d - 0.06) return null; }
    const [mx, my] = tela(p0.set(p.x, p.y + s * 0.5, p.z)); return limpo(mx, my, px * 0.52) ? { p, s } : null;
  }
  function poe(h: Escondida, c: { p: THREE.Vector3; s: number }): void {
    const v = JEITO[h.j](lugar === 'praia'), em = new THREE.Group(), g = m.grupo(lugar as Lugar); g.updateWorldMatrix(true, false);
    const lv = leva ? baloes() : null, base = new THREE.Group().add(v.g); if (lv) { base.scale.setScalar(0.68); base.position.y = -0.88; em.add(lv.g); }
    em.add(base); em.position.copy(g.worldToLocal(c.p.clone())); em.scale.setScalar(0.001); em.userData.s = c.s; g.add(em); em.name = 'descoberta';
    if (v.ar || lv) em.rotation.y = Math.atan2(cam.position.x - c.p.x, cam.position.z - c.p.z);
    v.g.traverse((o) => { o.castShadow = !v.ar && !lv; });
    agora = { h, v, em, leva: lv, t: Math.random() * 9, vis: 0, q: 0, anima: null, aberta: false, ar: !!v.ar || !!lv, dica: [9, 16, 26][e.idade] ?? 16 };
    void capitulo(colecao(h.c)!.cap.id).catch(() => 0); // já vai buscando, para abrir sem esperar
  }
  const tiraAgora = (): void => { if (agora) { solta3D(agora.em); agora = null; } };
  const centro = (): THREE.Vector3 => agora!.em.localToWorld(v3(0, agora!.leva ? -0.45 : agora!.ar ? 0 : 0.45, 0));

  /* ---------- achou! ---------- */
  function toca(r: THREE.Ray): boolean {
    if (mostra) return true;
    if (!agora || agora.aberta || agora.vis < 0.6 || !m.livre()) return false;
    if (r.distanceToPoint(centro()) > agora.em.userData.s * (agora.leva ? 0.8 : agora.ar ? 0.68 : 0.62)) return false;
    const a = agora; if (a.anima) return true;
    a.q++; som.fx(a.v.som, 0.55, 0.9 + a.q * 0.12); for (let i = 0; i < 4; i++) m.solta('brilho', centro(), 0.035, v3((Math.random() - 0.5) * 1.2, 0.5 + Math.random() * 0.7, 0.3), 0.8, 1.4);
    if (a.q < a.v.n) { a.anima = { k: 0, seg: 0.34, f: (k) => a.v.toque?.(a.q, k), ok: () => undefined }; return true; }
    a.aberta = true; m.ocupa(true); void abre(a);
    return true;
  }
  async function abre(a: NonNullable<typeof agora>): Promise<void> {
    const f = colecao(a.h.c)!, chega = busca(a.h.c).catch(() => null);
    document.body.classList.add('ds-achando');
    await new Promise<void>((ok) => { a.anima = { k: 0, seg: 0.75, f: (k) => { a.v.abre(k); a.leva?.solta(k); }, ok }; });
    const col = await chega; const p = centro(), s = a.em.userData.s as number; tiraAgora();
    // sem sinal e ainda não tinha chegado: fica escondida para outra hora
    if (!col) { document.body.classList.remove('ds-achando'); m.ocupa(false); m.aviso('Essa ficou para depois!'); espera = 60; return; }
    const g = monta(col, a.h.i), veu = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x2c1650, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); veu.renderOrder = 900;
    const caixa = new THREE.Group().add(g); caixa.traverse((o) => { o.castShadow = o.receiveShadow = false; o.renderOrder = 901; o.frustumCulled = false; });
    m.cena.add(veu, caixa); mostra = { g: caixa, veu, de: p, s0: s * 0.5, k: 0, vai: 0, ok: null };
    som.festa(); if (!capi.ocupada) capi.agir('comemora');
    const novo = !total(e.caderno), fechou = guarda(e.caderno, a.h), item = col.l[a.h.i];
    m.premio(2, paga(e, 'surpresa'), 'surpresa'); m.salva();
    await cartao(f.id, a.h.i, item, fechou);
    // voa para dentro do caderno
    document.body.classList.add('ds-voando'); som.fx('swish', 0.5, 1.2);
    await new Promise<void>((ok) => { if (mostra) { mostra.vai = 0.001; mostra.ok = ok; } else ok(); });
    document.body.classList.remove('ds-achando'); pinta(); { const q = bolsa(); q.classList.remove('guardou'); void q.offsetWidth; q.classList.add('guardou'); } som.fx('pop2', 0.6, 1.2);
    setTimeout(() => document.body.classList.remove('ds-voando'), 1100);
    m.ocupa(false);
    if (fechou) { m.premio(20, paga(e, 'colecao', 70), 'colecao'); m.salva(); m.coracoes(8); som.festa(); m.aviso('Coleção completa!'); void m.fala(saco('ds_completa', COMPLETA), 'capi'); }
    else if (novo) void m.fala('ds_novo', 'capi'); else if (!e.caderno.hoje.length) { m.aviso('Achou todas de hoje!'); void m.fala(saco('ds_fim', FIM), 'capi'); }
    espera = 45;
  }
  /** O cartão: de que coleção é, o nome e uma curiosidade de verdade. */
  function cartao(id: string, i: number, [nome, fato]: Item, fechou: boolean): Promise<void> {
    document.querySelector('#ds-achado')?.remove();
    const f = colecao(id)!, q = achadas(e.caderno, id), d = document.createElement('div'); d.id = 'ds-achado'; d.style.setProperty('--cor', f.cap.cor);
    d.innerHTML = `<div class="ds-carta"><p class="ds-col">${f.nome} <b>${q} de ${f.n}</b></p><i class="ds-tira"><i style="width:${(q / f.n) * 100}%"></i></i><h2>${nome}</h2><p class="ds-fato">${fato}</p><button class="ds-guarda">${fechou ? 'Completei!' : 'Guardar!'}</button></div>`;
    d.dataset.item = `${id}${i}`; document.body.append(d);
    setTimeout(() => { d.classList.add('on'); void m.fala(saco('ds_achou', ACHOU), 'capi', true); }, 480);
    return new Promise((ok) => { d.querySelector<HTMLElement>('.ds-guarda')!.onclick = () => { if (!d.classList.contains('on')) return; som.faz('confirma'); d.classList.remove('on'); setTimeout(() => d.remove(), 300); ok(); }; });
  }
  /** A descoberta girando na frente de tudo, e depois voando para o caderno. */
  function passoMostra(dt: number): void {
    const o = mostra!; o.k = Math.min(1, o.k + dt / 0.85); if (o.vai) o.vai = Math.min(1, o.vai + dt / 0.6);
    const D = 1.7, alto = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), largo = (alto * m.medida.l) / m.medida.a, k = macio(o.k), S = Math.min(largo * 0.62, alto * 0.36);
    cam.updateMatrixWorld(); const la = cam.localToWorld(v3(0, alto * 0.17 + Math.sin(relogio * 2) * 0.008, -D)); let p = o.de.clone().lerp(la, k), s = THREE.MathUtils.lerp(o.s0, S, k) * (1 + Math.sin(Math.min(1, o.k) * Math.PI) * 0.12);
    p.addScaledVector(v3(0, 1, 0).applyQuaternion(cam.quaternion), Math.sin(k * Math.PI) * alto * 0.12);
    if (o.vai) { const r = bolsa().getBoundingClientRect(), x = r.width ? r.left + r.width / 2 : m.medida.l - 36, y = r.width ? r.top + r.height / 2 : 216, q = macio(o.vai), b = cam.localToWorld(v3((x / m.medida.l - 0.5) * largo, (0.5 - y / m.medida.a) * alto, -D)); p = la.lerp(b, q); s = THREE.MathUtils.lerp(S, S * 0.12, q); }
    o.g.position.copy(p); o.g.scale.setScalar(s); o.g.quaternion.copy(cam.quaternion); o.g.rotateX(0.12); o.g.rotateY(-0.32 + (1 - k) * 7 + Math.sin(relogio * 1.1) * 0.42 + o.vai * 5);
    o.veu.position.copy(cam.localToWorld(v3(0, 0, -D * 1.5))); o.veu.quaternion.copy(cam.quaternion); o.veu.scale.set(largo * 2.2, alto * 2.2, 1); (o.veu.material as THREE.MeshBasicMaterial).opacity = 0.62 * k * (1 - o.vai);
    if (!o.vai && Math.random() < dt * 7) m.solta('brilho', la.clone().add(v3((Math.random() - 0.5) * largo * 0.8, (Math.random() - 0.5) * alto * 0.4, 0)), 0.012, v3(0, 0.12, 0), 0.9, 0.1);
    if (o.vai >= 1) { const ok = o.ok; solta3D(o.g); o.veu.removeFromParent(); o.veu.geometry.dispose(); (o.veu.material as THREE.Material).dispose(); mostra = null; ok?.(); }
  }
  pinta();
  return {
    chega(l: Lugar): void { tiraAgora(); malhas = []; busco = null; lugar = l; dia(); espera = 2.2 + Math.random() * 2.6; tentou = 0; disse = false; },
    toca, caderno, pinta,
    passo(dt: number): void {
      relogio += dt; if (mostra) { passoMostra(dt); return; }
      if (!lugar) return;
      // entrou outra criança, ou virou o dia com o jogo aberto
      if ((olhou -= dt) <= 0) { olhou = 3; if (e.caderno.dia !== hojeE()) { dia(); pinta(); espera = Math.max(espera, 2.5); } }
      const livre = m.livre() && !capi.ocupada;
      if (!agora) {
        if (!livre || !e.caderno.hoje.length) { busco = null; return; }
        if ((espera -= dt) > 0) return;
        const h = daqui(); if (!h) { espera = 30; return; }
        if (!tentou) colhe();
        const ar = (NO_AR as readonly string[]).includes(h.j);
        let c: IteratorResult<undefined, Lugarzinho | null> = { done: true, value: null };
        // uns pontos por quadro; quando um serve, mede ele com calma, um raio por quadro
        for (let k = 0; k < 6 && c.done && !c.value; k++) {
          if (!busco) {
            // não achou canto no chão? depois de um tempo, desce pelo ar, num balancinho com balões
            if (++tentou > 2400) { espera = 20; tentou = 0; malhas = []; return; }
            if (tentou % 240 === 1) mede();
            // nem o balancinho coube? troca por um dos que voam sozinhos, que são menores
            if (!ar && tentou > 1500) { h.j = NO_AR[Math.floor(Math.random() * NO_AR.length)]; tentou = 1; return; }
            leva = !ar && tentou > 600; busco = canto(ar || leva, leva);
          }
          c = busco.next(); if (c.done) busco = null;
        }
        if (!c.done) return;
        busco = null; if (c.value) { poe(h, c.value); malhas = []; tentou = 0; }
        return;
      }
      const a = agora; a.t += dt; if (a.leva && !a.aberta) a.leva.vive(a.t);
      const quer = a.aberta || m.livre() ? 1 : 0; a.vis += Math.sign(quer - a.vis) * Math.min(Math.abs(quer - a.vis), dt / (quer ? 0.5 : 0.22));
      const q = a.vis >= 1 ? 1 : macio(a.vis) * (1 + Math.sin(a.vis * Math.PI) * 0.18); a.em.scale.setScalar(Math.max(0.001, a.em.userData.s * q)); a.em.visible = a.vis > 0.01;
      if (a.anima) { const x = a.anima; x.k = Math.min(1, x.k + dt / x.seg); x.f(x.k); if (x.k >= 1) { a.anima = null; x.ok(); } } else if (!a.aberta) a.v.vive(a.t);
      if (a.aberta || a.vis < 1 || (a.dica -= dt) > 0) return;
      // um brilhinho chama; na primeira vez ela também repara
      a.dica = [7, 11, 17][e.idade] ?? 11; for (let i = 0; i < 3; i++) m.solta('brilho', centro().add(v3((Math.random() - 0.5) * a.em.userData.s, 0.1, 0.05)), 0.04, v3(0, 0.45, 0.1), 1, 0.4);
      if (!disse && livre && !som.conversando()) { disse = true; som.fx('caixinha', 0.2, 1.5); capi.agir('olha'); void m.fala(saco('ds_dica', DICA), 'capi'); }
    },
    /** Para os testes: põe uma escondida já, ou diz onde está a que está à vista. */
    teste: { TOTAL, figura, onde: (): { x: number; y: number; s: number; h: Escondida; q: number; mundo: number[] } | null => { if (!agora) return null; const c = centro(), [x, y] = tela(c); return { x, y, s: agora.em.userData.s, h: agora.h, q: agora.v.n - agora.q, mundo: c.toArray() }; }, ja: (h?: Partial<Escondida>) => { tiraAgora(); const l = lugar as Lugar, x = { c: 'bor', i: 0, j: 'ovo', ...h, l } as Escondida; e.caderno.hoje = [x, ...e.caderno.hoje.filter((y) => y.l !== l)]; espera = 0; tentou = 0; busco = null; }, leva: () => !!agora?.leva, mostrando: () => !!mostra },
  };
}
