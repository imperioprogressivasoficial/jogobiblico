/** A coroa do Príncipe: a corrida dos amigos, de noite, na beira do rio de Glasgow. O vento leva a coroa pela rua; ela dirige, ele vai na carretinha, e é preciso encostar três vezes para pegar. */
import * as THREE from 'three';
import { economia, Obra, solta3D } from '../festas/obra';
import { Ator, puxa, suave } from '../jogos/ator';
import { BEIRADA, Kart } from '../jogos/kart';
import type { Palco } from '../jogos/nucleo';
import { treme } from '../opcoes';
import { poeCoroa, type LuluAtor } from './ator';
import { coroa as fazCoroa } from './coroa';
import { late, type Latindo } from './late';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { clamp } = THREE.MathUtils;
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
/** Quantas vezes encostar, a que distância a coroa recomeça e a velocidade dela perto da nossa. */
const VEZES = 3, LONGE = [13, 15, 17], VENTO = [0.86, 0.92, 0.95];
/** Do meio do carro ao meio da carretinha, e o tamanho dele. */
const ATRAS = 1.42, TAM = 0.4, GRANDE = 2.3;
const TOCO = 0.34;
/** A carretinha dele: madeira clara, almofada roxa e rodinhas douradas. */
function carreta(): { g: THREE.Group; roda: THREE.Object3D } {
  const o = new Obra();
  o.cor(0xc98a4e, 0.75, 'madeira').cubo(0.62, 0.06, 0.66, 0, 0.17, 0, 0, 0, 0, 0.02).cor(0x7a4fc0, 0.9, 'pano').cubo(0.54, 0.09, 0.58, 0, 0.23, 0, 0, 0, 0, 0.045);
  for (const s of [1, -1]) o.cor(0xe0a566, 0.75, 'madeira').cubo(0.045, 0.17, 0.68, s * 0.315, 0.21, 0, 0, 0, 0, 0.02).cor(0xf2bf4a, 0.3).capsula(0.022, 0.64, s * 0.315, 0.39, 0, Math.PI / 2);
  o.cor(0xe0a566, 0.75, 'madeira').cubo(0.62, 0.17, 0.045, 0, 0.21, -0.32, 0, 0, 0, 0.02).cor(0xf2bf4a, 0.3).capsula(0.022, 0.58, 0, 0.39, -0.32, 0, 0, Math.PI / 2);
  o.cor(0x5a5f7e, 0.4).barra([0, 0.2, -0.33], [0, 0.24, -0.84], 0.022).bola(0.035, 0, 0.24, -0.84);
  const g = o.fecha(), r = new Obra();
  for (const s of [1, -1]) { r.cor(0x33343f, 0.85).tubo(0.14, 0.14, 0.07, s * 0.39 + 0.035, 0, 0, 0, 0, Math.PI / 2, 20).cor(0xf2bf4a, 0.3).tubo(0.085, 0.085, 0.075, s * 0.39 + 0.0375, 0, 0, 0, 0, Math.PI / 2, 14); for (let i = 0; i < 4; i++) r.cor(0xfff4e2, 0.5).bola(0.016, s * 0.43, Math.sin(i * 1.57) * 0.05, Math.cos(i * 1.57) * 0.05, 1, 1, 1, 0, 0, 0, 6); }
  const roda = r.fecha(); roda.position.y = 0.14; g.add(roda); return { g, roda };
}

export class Glasgow extends Kart {
  /** Quantas vezes já encostou na coroa, e se ela voltou para casa. */
  toques = 0; pegou = false;
  /** Onde a coroa está na rua. */
  readonly voa = { s: 0, x: 0, alvo: 0, y: 0.95, foge: 0, muda: 1.2, livre: 0 };
  private readonly coroa: THREE.Group; private readonly brilho: THREE.Mesh; private readonly carreta: { g: THREE.Group; roda: THREE.Object3D };
  private readonly placar = document.createElement('div');
  private cx = 0; private giroC = 0; private late = 3; private disse = 0; private risco = 0; private pisca = 0;
  private fecho: { t: number; quem: Ator[]; fala: number; de: THREE.Vector3; papel: THREE.InstancedMesh; l: { p: THREE.Vector3; v: number; g: number; f: number }[] } | null = null;
  private pronto = false;

  constructor(p: Palco, readonly dog: LuluAtor, private readonly ajuda = 0) {
    super(p, { lugar: 'glasgow', anda: [2.1, 1.95, 1.9][p.nivel], amigos: economia.leve ? 1 : 2 });
    // a turma de sempre corre junto, só que aqui quem importa é a coroa
    this.coroa = fazCoroa(); this.coroa.scale.setScalar(GRANDE); this.coroa.traverse((o) => { o.castShadow = false; o.raycast = () => {}; const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined; if (m?.metalness) { m.emissive.set(0xb06a10); m.emissiveIntensity = 0.55; } });
    this.brilho = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uF: { value: 1 } }, vertexShader: 'varying vec2 vU; void main() { vU = uv - .5; vec4 m = modelViewMatrix * vec4(0., 0., 0., 1.); m.xy += position.xy * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec2 vU; uniform float uF; void main() { float d = length(vU) * 2.; gl_FragColor = vec4(1., .78, .38, pow(max(0., 1. - d), 2.2) * .7 * uF);\n#include <colorspace_fragment>\n }' }));
    this.brilho.renderOrder = 55; this.brilho.raycast = () => {}; this.brilho.frustumCulled = false;
    this.carreta = carreta(); if (economia.leve) this.carreta.g.traverse((o) => { o.castShadow = false; });
    const r = dog.raiz; r.visible = true; r.scale.setScalar(TAM); dog.lulu.jeito = 'senta'; dog.lulu.abana = 0.9; dog.lulu.boca = 'auto'; poeCoroa(dog, false); dog.pelagem(economia.leve ? 0 : 10);
    p.grupo.add(this.coroa, this.brilho, this.carreta.g, r);
    this.voa.s = LONGE[0]; this.voa.livre = 0;
    this.placar.id = 'pr-placar'; this.placar.innerHTML = '<img src="./principe/coroa.webp" alt="">'.repeat(VEZES) + '<u><i></i></u>'; document.querySelector('#ui')!.append(this.placar);
    document.body.classList.add('com-coroa');
    this.pronto = true; this.poe(0);
    this.diz('la');
  }
  protected override oi(): void { if (this.p.primeira) this.vol.ensina('j_kart'); else this.p.fala('pr_segura'); }
  /** Ele late, e quem fala com a criança é a capibara. */
  private diz(id: string): void { this.p.fala(`pr_${id}`, 'capi'); }
  private latido(humor: Latindo = 'curto', vol = 1): { t: string; seg: number } { return late(this.p.m.som, this.dog.lulu, humor, vol, true); }

  /** A câmera recua um pouco: a carretinha também aparece. */
  override vista() {
    const q = super.vista();
    if (this.fecho) { const { l, a } = this.p.m.medida, alto = l / a < 0.8; const k = suave(0, 3, this.fecho.t); q.alvo.set(0.02, (alto ? 1.05 : 0.95) - (alto ? 0.02 : 0.2) * k, 0); q.l = 3.1 - 0.75 * k; q.a = (alto ? 3.4 : 2.9) - 0.9 * k; q.de.set(0, 0.1 - 0.02 * k, 1); return q; }
    const k = suave(0, 1, this.abriu); q.a += 0.75 * k; q.l += 0.5 * k; q.alvo.z += 0.35 * k; q.alvo.y -= 0.12 * k; return q;
  }

  protected override corre(dt: number): void {
    super.corre(dt);
    if (this.estado !== 'corre' || this.pegou) return;
    const { voa, eu, regra, p } = this, falta = voa.s - eu.s, corda = LONGE[this.toques] + 7;
    voa.livre = Math.max(0, voa.livre - dt); voa.foge = Math.max(0, voa.foge - dt);
    // o vento leva a coroa: um pouco mais devagar que o carro, e espera quem ficou muito para trás
    const vento = regra.v * Math.max(0.62, VENTO[p.nivel] - this.ajuda * 0.05) * (falta > corda ? 0.72 : 1), quer = voa.foge > 0 ? regra.v * 2.3 : vento;
    voa.s += quer * dt; if (voa.foge > 0 && voa.s - eu.s > LONGE[this.toques]) voa.foge = 0;
    // de pertinho ela escapa para o lado
    if ((voa.muda -= dt) < 0) { const perto = falta < 6.5; voa.muda = perto ? acaso(1.25, 1.9) + this.ajuda * 0.15 : acaso(1.6, 2.8); const l = voa.alvo > 0 ? -1 : 1; voa.alvo = clamp(l * acaso(0.3, 1.35), -1.4, 1.4); }
    voa.x += (voa.alvo - voa.x) * puxa(dt, voa.foge > 0 ? 3 : 1.7);
    if (falta < 5 && (this.late -= dt) < 0) { this.late = acaso(1.6, 2.6); this.latido('curto', 0.8); }
    if (!voa.livre && voa.foge <= 0 && falta < 1.35 && Math.abs(voa.x - eu.x) < 0.92) this.encostou();
    if (voa.s > this.fim - 1.5 && falta < 2.5) voa.s = this.fim - 1.5 + 0.001;
  }
  private encostou(): void {
    const { p, voa } = this, onde = this.coroa.position.clone(); this.toques++; this.pisca = 1; treme(28);
    for (let i = 0; i < 14; i++) p.m.solta('brilho', onde.clone(), acaso(0.04, 0.08), v3(acaso(-1.6, 1.6), acaso(0.4, 2.2), acaso(-0.4, 1)), 0.8, 2);
    p.ganha(20, onde, '#ffd23f'); p.m.som.bonus(); this.placar.querySelectorAll('img')[this.toques - 1]?.classList.add('foi');
    if (this.toques >= VEZES) { this.pegou = true; this.eu.chegou = 1; for (const c of this.turma) if (c !== this.eu) c.chegou ||= 2; this.passou(); this.latido('feliz'); return; }
    p.letreiro('Quase!', onde.add(v3(0, 0.6, 0)), '#ffd23f'); p.m.som.fx('sopro', 0.45, 0.9); voa.foge = 3.2; voa.livre = 2.2; voa.alvo = -Math.sign(voa.x || 1) * acaso(0.5, 1.3); this.latido('chama');
    const id = this.toques === VEZES - 1 ? 'falta' : 'quase'; if (this.t - this.disse > 4) { this.disse = this.t; this.diz(id); }
  }
  protected override mostra(): void {
    super.mostra(); if (!this.pronto) return;
    const k = 1 - clamp((this.voa.s - this.eu.s) / 24, 0, 1); this.placar.style.setProperty('--k', `${(this.pegou ? 1 : k) * 100}%`); this.placar.classList.toggle('perto', k > 0.76 && !this.pegou);
  }
  protected override poe(dt: number): void {
    super.poe(dt); if (!this.pronto || this.fecho) return;
    const { pista, eu, voa, p, coroa, dog } = this, T = p.t, v = eu.v;
    // a coroa flutua, roda e balança; quando escapa, sobe com o vento
    const d = voa.s - eu.s, sobe = Math.sin(Math.min(1, voa.foge / 3.2) * Math.PI) * 1.3, some = this.pegou ? 0 : 1;
    pista.poe(coroa, d, voa.x, voa.y + Math.sin(T * 2.6) * 0.12 + sobe); coroa.rotation.set(0.25 + Math.sin(T * 2.1) * 0.22, T * 2.4, Math.sin(T * 1.7) * 0.3); coroa.scale.setScalar(GRANDE * (1 + this.pisca * 0.4) * (1 + clamp(d / 16, 0, 1.4))); this.brilho.scale.setScalar(1 + clamp(d / 14, 0, 1.6)); this.pisca = Math.max(0, this.pisca - dt * 3);
    coroa.visible = !this.pegou && d < pista.longe - 4; this.brilho.visible = coroa.visible; this.brilho.position.copy(coroa.position).add(v3(0, 0.18, 0)); (this.brilho.material as THREE.ShaderMaterial).uniforms.uF.value = 0.8 + 0.2 * Math.sin(T * 5);
    if (some && dt && (this.risco += dt) > 0.07 && d < 30) { this.risco = 0; p.m.solta('brilho', coroa.position.clone().add(v3(acaso(-0.3, 0.3), acaso(-0.2, 0.3), 0.2)), acaso(0.03, 0.06), v3(acaso(-0.4, 0.4), acaso(-0.5, 0.2), acaso(0.6, 1.8)), 0.7, 0.6); }
    // a carretinha segue o carro como carretinha de verdade
    const e = Math.min(1, (Math.max(v, 0.2) * dt) / 0.85), antes = this.cx; if (!dt) this.cx = eu.x; this.cx += (eu.x - this.cx) * e; this.giroC += (clamp((eu.x - this.cx) / 0.85, -0.7, 0.7) - this.giroC) * puxa(dt, 12);
    const pula = v > 0.3 ? Math.abs(Math.sin(T * 12 + 1)) * 0.014 : 0;
    pista.poe(this.carreta.g, -ATRAS, this.cx, pula, Math.PI * 0 - this.giroC); this.carreta.roda.rotation.x -= (v * dt) / 0.14;
    const c = this.carreta.g, r = dog.raiz; r.position.copy(c.position); r.rotation.copy(c.rotation); r.rotation.y += Math.PI; r.rotation.x *= -1; r.rotation.z = -(this.cx - antes) * 2.2; r.position.y += TOCO - 0.02;
    // a juba no vento, de olho na coroa
    const l = dog.lulu, vz = clamp(v / 8, 0, 1.2); l.extra.set(Math.sin(T * 9) * 0.07 - (this.cx - antes) * 3, 0.10 + Math.sin(T * 13) * 0.05, -0.72 * vz);
    l.olhar.set(clamp((voa.x - this.cx) * -0.4, -0.7, 0.7) * +(d < 20) + (d < 20 ? 0 : Math.sin(T * 0.8) * 0.6), 0.25); if (this.abriu < 0.8) l.olhar.set(0, 0.2);
    if (this.estado !== 'corre' && this.estado !== 'passou') l.extra.multiplyScalar(0.25);
    dog.lulu.atualizar(dt, 0, 0);
  }

  /** No lugar do pódio: a coroa desce do céu e volta para a cabeça dele, com a ponte acesa atrás. */
  protected override sobe(): void {
    if (!this.pegou) { this.liga(false); this.estado = 'podio'; this.diz('tenta'); this.tchau = true; this.veu.classList.remove('on'); this.p.fim(1); return; }
    const { p, pista, dog } = this, { m } = p; this.estado = 'podio'; this.t = 0; this.liga(false); p.mao(null);
    for (const i of [this.fogo, ...Object.values(this.filas).map((f) => f.i)]) i.visible = false;
    this.portal.visible = false; this.sombras.visible = false; pista.cam = 0; pista.passo(1.2, 0);
    this.turma.forEach((c) => { c.carro.obj.visible = false; if (c !== this.eu) c.c.raiz.visible = false; }); this.carreta.g.visible = false;
    const quem: Ator[] = [], poe = (id: string, x: number, z: number, giro: number): void => { const c = this.turma.find((q) => q.id === id); if (!c) return; const lv = this.leves.get(id)!; lv.rosto(true); lv.sombra(!economia.leve); lv.tosa(economia.leve ? 2 : 5); c.c.assento.set(0, 0, 0); c.c.raiz.visible = true; c.c.jeito = null; const a = new Ator(c.c, id === 'capi' ? 0.52 : 0.42, id === 'capi'); a.poe(x, z, giro); quem.push(a); };
    poe('capi', -0.62, 0, 0.3); if (!economia.leve) { poe(this.turma[1]?.id ?? '', -1.42, -0.75, 0.35); poe(this.turma[2]?.id ?? '', 1.45, -0.75, -0.35); }
    const r = dog.raiz, l = dog.lulu; r.position.set(0.55, 0, 0.12); r.rotation.set(0, -0.22, 0); r.scale.setScalar(0.62); l.extra.set(0, 0, 0); l.jeito = 'senta'; l.olhar.set(-0.15, 0.7); dog.pelagem(economia.leve ? 5 : 10); dog.ajusta();
    this.coroa.visible = this.brilho.visible = true;
    const papel = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.05), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), economia.leve ? 40 : 80), cores = [0xb48cf2, 0xffc83d, 0xffffff, 0x59b7f0].map((c) => new THREE.Color(c));
    const lista = Array.from({ length: papel.count }, (_, i) => { papel.setColorAt(i, cores[i % 4]); return { p: v3(acaso(-2.2, 2.2), acaso(2.2, 5.4), acaso(-1.6, 1.0)), v: acaso(0.5, 1), g: acaso(1, 4), f: acaso(0, 6) }; }); papel.frustumCulled = false; papel.raycast = () => {}; papel.visible = false; p.grupo.add(papel);
    this.fecho = { t: 0, quem, fala: 0, de: v3(0.3, 3.4, 0.2), papel, l: lista };
    this.painel.classList.add('fora'); this.placar.classList.add('fora'); document.body.classList.add('no-podio'); this.comemora(0); m.enquadra();
  }
  protected override comemora(dt: number): void {
    const q = this.fecho; if (!q) return; const { p, dog, coroa } = this, antes = q.t, l = dog.lulu; q.t += dt; const passou = (s: number) => antes < s && q.t >= s;
    if (antes < 0.12 && q.t >= 0.12) this.veu.classList.remove('on');
    dog.atualizar(dt); dog.raiz.updateWorldMatrix(true, true);
    // desce rodando, encolhe e pousa entre as orelhas
    const k = suave(0.6, 3.0, q.t), alvo = dog.topo.getWorldPosition(v3());
    if (q.t < 3.0) { const a = (1 - k) * 5; coroa.position.lerpVectors(q.de, alvo, k); coroa.position.x += Math.sin(a) * 0.5 * (1 - k); coroa.position.z += Math.cos(a) * 0.4 * (1 - k); coroa.position.y += Math.sin(k * Math.PI) * 0.25; coroa.rotation.set(0, (1 - k) * 7, Math.sin(a) * 0.25 * (1 - k)); coroa.scale.setScalar(THREE.MathUtils.lerp(GRANDE, 0.68 * 0.62, k)); this.brilho.position.copy(coroa.position); if ((this.risco += dt) > 0.06) { this.risco = 0; p.m.solta('brilho', coroa.position.clone(), acaso(0.03, 0.05), v3(acaso(-0.4, 0.4), acaso(-0.2, 0.5), 0.2), 0.7, 0.8); } }
    if (passou(3.0)) { coroa.visible = this.brilho.visible = false; poeCoroa(dog, true); q.papel.visible = true; p.m.som.festa(); p.m.brilhos(14); p.m.coracoes(6); l.olhar.set(0, 0.1); l.faz('reverencia'); { const g = this.latido('feliz'); p.letreiro(g.t, l.topo.getWorldPosition(v3()).add(v3(0, 0.35, 0)), '#fff3d6'); } for (const a of q.quem) a.c.agir('comemora'); this.diz('pegou'); }
    if (passou(5.6)) { l.faz('pula'); for (const a of q.quem) a.salta(0.18, 0.42); }
    if (passou(6.6)) { this.diz('ajudar'); q.quem[0]?.c.agir('abraca'); }
    if (passou(11.6)) { this.diz('thank'); l.faz('patinha'); q.quem[0]?.c.acenar(); }
    for (const a of q.quem) { a.passo(dt); if (q.t > 5 && !a.pulando && Math.random() < dt * 0.35) a.salta(0.14, 0.4); }
    if (q.papel.visible) { q.l.forEach((c, i) => { c.p.y -= c.v * dt; if (c.p.y < 0) c.p.y += 5; O.position.set(c.p.x + Math.sin(q.t * 1.4 + c.f) * 0.2, c.p.y, c.p.z); O.rotation.set(q.t * c.g, c.f, q.t * c.g * 0.7); O.updateMatrix(); q.papel.setMatrixAt(i, O.matrix); }); q.papel.instanceMatrix.needsUpdate = true; }
    if (q.t > 15.5 && !this.tchau) { this.tchau = true; p.fim(this.estrelas()); }
  }
  /** Pegar já vale duas; quem pega cedo, sem cair nas poças, leva três. */
  override estrelas(): number { return !this.pegou ? 1 : this.eu.s < this.fim * 0.72 || this.batidas < 2 ? 3 : 2; }
  override acaba(): void {
    const { dog } = this, l = dog.lulu; this.fecho?.quem.forEach((a) => a.larga());
    super.acaba(); this.placar.remove(); document.body.classList.remove('com-coroa');
    l.extra.set(0, 0, 0); l.abana = null; l.boca = 'auto'; l.olhar.set(0, 0); dog.ajusta(); dog.raiz.removeFromParent();
    for (const g of [this.coroa, this.carreta.g]) solta3D(g); (this.brilho.material as THREE.Material).dispose(); this.brilho.geometry.dispose();
    if (this.fecho) { this.fecho.papel.dispose(); this.fecho.papel.geometry.dispose(); (this.fecho.papel.material as THREE.Material).dispose(); this.fecho.papel.removeFromParent(); }
  }
}
const O = new THREE.Object3D();
void BEIRADA;
