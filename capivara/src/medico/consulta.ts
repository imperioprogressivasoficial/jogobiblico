/**
 * A consulta com o Doutor Zelo, em três passos de tocar: ouvir o coração, medir a febre e escolher o que faz bem para o que ela tem.
 * É sempre de graça e não tem jeito de dar errado: quem escolhe a figura errada ouve um "não" com carinho e tenta outra.
 */
import './consulta.css';
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Lugar } from '../cenarios';
import type { Estado } from '../dados';
import { solta3D } from '../festas/obra';
import type { Mal } from '../males';
import { frenteDe } from '../medidas';
import { buscaPovo } from '../povo/bicho';
import { oculos } from '../povo/coisas';
import { Vizinho } from '../povo/povo';
import { OSSO } from '../povo/bicho';
import type { Som } from '../som';
import { campanula, cha, cobertor, coracaozinho, creme, copo, COR, faz, mede, sopa, soneca, termometro } from './pecas';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const macio = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
/** Onde os dois ficam na sala. */
const ELA = -0.62, ELE = v3(0.94, 0, -0.5), TAM = 0.84;
/** O que cura cada coisa, as outras figuras da escolha e a temperatura que aparece. */
const CUIDA: Record<Mal, { certo: Remedio; outros: string[]; graus: string }> = {
  sono: { certo: 'soneca', outros: ['br_bola', 'picole'], graus: '36,5' }, chuva: { certo: 'cha', outros: ['picole', 'br_bola'], graus: '38' }, frio: { certo: 'cobertor', outros: ['picole', 'br_bola'], graus: '38' },
  sol: { certo: 'creme', outros: ['z_cobertor', 'br_bola'], graus: '37' }, fome: { certo: 'sopa', outros: ['br_bola', 'z_cobertor'], graus: '36,5' }, sede: { certo: 'copo', outros: ['rosquinha', 'br_bola'], graus: '37' },
};
type Remedio = 'soneca' | 'cha' | 'cobertor' | 'creme' | 'sopa' | 'copo';
const NOME: Record<string, string> = { soneca: 'Soneca', cha: 'Chá quentinho', cobertor: 'Cobertor', creme: 'Creme', sopa: 'Sopinha', copo: 'Água', br_bola: 'Bola', picole: 'Picolé', rosquinha: 'Rosquinha', z_cobertor: 'Cobertor' };
const OBJETO: Record<Remedio, () => THREE.Group> = { soneca, cha, cobertor, creme, sopa, copo };
export interface MesaConsulta {
  e: Estado; som: Som; capi: Capivara; cam: THREE.PerspectiveCamera; sala: THREE.Object3D; fotos: Record<string, string>;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; tela(): { l: number; a: number };
  fala(id: string, quem?: 'povo'): unknown; coracoes(n: number): void; brilhos(n: number): void; solta(c: 'brilho' | 'agua', p: THREE.Vector3): void;
  /** Sarou: volta a brincar. Diz se ela estava dodói mesmo. */ sara(): boolean; premio(): void; volta(): void; bandeja(): void;
}
interface Voa { o: THREE.Object3D; de: THREE.Vector3; para: () => THREE.Vector3; t: number; dura: number; fim?: () => void; gira?: THREE.Euler; tam: number }
export class Consulta {
  private zelo: Vizinho | null = null;
  passo_: 'oi' | 'ouve' | 'mede' | 'cuida' | 'faz' | 'fim' = 'oi';
  private mal: Mal = 'sono';
  private aqui = false;
  private t = 0;
  private batidas = 0;
  private bate = 0;
  private ajuda = 0;
  private esteto: THREE.Group; private tubo: THREE.Mesh | null = null;
  private coracao = coracaozinho();
  private termo = termometro(0);
  private febre = -1;
  private voos: Voa[] = [];
  private solto: THREE.Object3D | null = null;
  private chip = document.createElement('div');
  private n = 0;
  constructor(private m: MesaConsulta) {
    this.esteto = faz((o) => campanula(o));
    for (const o of [this.esteto, this.coracao, this.termo]) { o.visible = false; m.sala.add(o); }
    this.chip.className = 'termo-leu';
    document.querySelector('#ui')!.append(this.chip);
    void buscaPovo().then(() => {
      const tubo = { osso: OSSO.peito, faz: (o: import('../festas/obra').Obra) => { o.cor(0x37506e, 0.55).aro(0.45, 0.033, 0, 1.0, 0.03, Math.PI / 2 - 0.18, 0, 0, 6.283, 30, 1, 0.92, 1.1).fio([[0.2, 0.93, 0.42], [0.17, 0.74, 0.54], [0.1, 0.58, 0.58]], 0.03, 14).cor(COR.prata, 0.3).bola(0.06, 0.1, 0.55, 0.59, 1, 1, 0.6); } };
      const z = this.zelo = new Vizinho({ id: 'zelo', nome: 'Doutor Zelo', bairro: 1, raca: 'tartaruga', tam: TAM, roupa: { jeito: 3, cor: 0xfffdf6, barra: 0x8fc5b4 }, veste: [oculos(0x4a6a8c), tubo], manha: { onde: [0, 0, -0.42], faz: 'acena' }, tarde: { onde: [0, 0, -0.42], faz: 'acena' }, noite: { onde: [0, 0, -0.42], faz: 'acena' } }, 'tarde');
      z.lar.copy(ELE); z.b.raiz.position.copy(ELE); m.sala.add(z.b.raiz);
    }).catch(() => { /* sem sinal: a consulta acontece sem ele na sala */ });
  }
  /** A consulta está na tela: a bandeja e a câmera são dela. */
  get ativa(): boolean { return this.aqui; }
  get temZelo(): boolean { return !!this.zelo; }

  chega(l: Lugar): void {
    const era = this.aqui;
    this.aqui = l === 'medico';
    if (era && !this.aqui) this.limpa();
    if (!this.aqui) return;
    this.limpa();
    this.mal = this.m.e.saude.mal || 'sono';
    this.m.capi.raiz.position.set(ELA, 0, 0);
    this.passo_ = 'oi'; this.t = 0; this.batidas = 0; this.ajuda = 0;
  }
  private limpa(): void {
    this.n++;
    for (const o of [this.esteto, this.coracao, this.termo]) o.visible = false;
    this.voos = []; this.febre = -1; this.chip.classList.remove('on');
    if (this.solto) { solta3D(this.solto); this.solto = null; }
    this.semTubo();
    this.m.capi.abrirBoca(0);
  }
  private semTubo(): void { if (this.tubo) { this.tubo.geometry.dispose(); (this.tubo.material as THREE.Material).dispose(); this.tubo.removeFromParent(); this.tubo = null; } }
  enquadra(seg = 0.7): void {
    const { l, a } = this.m.tela(), s = this.m.capi.tamanho, perto = this.passo_ === 'ouve' || this.passo_ === 'mede' || this.passo_ === 'faz';
    const larg = perto ? 2.75 : 3.3, x = perto ? 0.1 : 0.14, alto = Math.max(larg / (l / a), 3.1), d = alto / 2 / Math.tan(THREE.MathUtils.degToRad(this.m.cam.fov / 2)), y = perto ? 0.55 + 0.45 * s : 1.18;
    this.m.olha(v3(x, y + 0.5, d + 0.2), v3(x, y, 0), seg);
  }
  botoes(l: Lugar): boolean {
    if (l !== 'medico') return false;
    const { fotos } = this.m, b = document.querySelector<HTMLElement>('#bandeja')!, p = this.passo_;
    if (p === 'cuida') {
      const c = CUIDA[this.mal], lista = [`z_${c.certo}`, ...c.outros], k = this.m.e.saude.curas % 3, ordem = lista.map((_, i) => lista[(i + k) % 3]);
      b.innerHTML = ordem.map((id) => `<button class="item grande" data-cuida="${id}"><img src="${fotos[id] ?? ''}" alt="" draggable="false"><span>${NOME[id.replace('z_', '')] ?? NOME[id]}</span></button>`).join('');
      b.querySelectorAll<HTMLElement>('[data-cuida]').forEach((x) => { x.onclick = () => this.escolhe(x.dataset.cuida!, x); });
      return true;
    }
    if (p === 'fim') {
      b.innerHTML = `<button class="item grande quer" id="b-sarou"><img src="${fotos.z_adesivo ?? ''}" alt="" draggable="false"><span>Ir brincar</span></button>`;
      b.querySelector<HTMLElement>('#b-sarou')!.onclick = () => { this.m.som.toque(); this.m.volta(); };
      return true;
    }
    const ordem = ['oi', 'ouve', 'mede', 'cuida', 'faz'], ja = ordem.indexOf(p);
    b.innerHTML = ([['z_esteto', 'Ouvir', 1], ['z_termo', 'Medir', 2], ['z_maleta', 'Cuidar', 3]] as const).map(([f, n, i]) => {
      const vez = (p === 'oi' && i === 1) || (p === 'ouve' && this.batidas >= 5 && i === 2) || (p === 'mede' && this.febre >= 1 && i === 3), feito = ja > i || (p === 'ouve' && i === 1 && this.batidas >= 5) || (p === 'mede' && i === 2 && this.febre >= 1);
      return `<button class="item grande passo${vez ? ' vez' : feito ? ' feito' : ''}" data-passo="${i}" ${vez ? '' : 'aria-disabled="true"'}><img src="${fotos[f] ?? ''}" alt="" draggable="false"><span>${n}</span></button>`;
    }).join('');
    b.querySelectorAll<HTMLElement>('[data-passo]').forEach((x) => { x.onclick = () => this.usa(Number(x.dataset.passo)); });
    return true;
  }
  private usa(i: number): void {
    const { m } = this;
    if (i === 1 && this.passo_ === 'oi') { m.som.toque(); this.ouve(); }
    else if (i === 2 && this.passo_ === 'ouve' && this.batidas >= 5) { m.som.toque(); this.medeFebre(); }
    else if (i === 3 && this.passo_ === 'mede' && this.febre >= 1) { m.som.toque(); this.passo_ = 'cuida'; this.chip.classList.remove('on'); this.guardaTermo(); m.bandeja(); this.enquadra(); this.ajuda = 0; }
    else if (!(this.passo_ === 'ouve' && i === 1)) m.som.nao();
  }
  /** Onde fica o coração dela, na frente do peito. */
  private peito(): THREE.Vector3 {
    const { capi } = this.m, z = frenteDe(capi.base.geo)(0.1, 0.7);
    return this.m.sala.worldToLocal(capi.peito.localToWorld(v3(0.1, 0.7 - capi.pivo(8)[1], z + 0.05)));
  }
  private ouve(): void {
    const { m, esteto } = this;
    this.passo_ = 'ouve'; this.batidas = 0; this.ajuda = 0;
    m.fala('zelo_ouve', 'povo'); this.zelo?.atende(2.6); m.bandeja(); this.enquadra();
    esteto.visible = true; esteto.scale.setScalar(0.9);
    this.voa(esteto, v3(0.72, 0.62, 0.1), () => this.peito(), 0.8, () => {
      this.coracao.visible = true; m.som.fx('mole1', 0.4, 1.2); m.capi.acariciar();
      // a mangueirinha vai do pescoço dele até o peito dela
      const a = v3(0.78, 0.52, -0.16), b = this.peito().add(v3(0.02, 0, 0.06));
      this.semTubo();
      this.tubo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, v3(0.56, 0.3, 0.28), v3((b.x + 0.5) / 2, b.y - 0.16, b.z + 0.1), b]), 40, 0.024, 8), new THREE.MeshStandardMaterial({ color: 0x37506e, roughness: 0.55 }));
      this.tubo.castShadow = true; m.sala.add(this.tubo);
    });
  }
  /** Toque na tela enquanto ouve: uma batida do coração. */
  toca(): boolean {
    if (!this.aqui || this.passo_ !== 'ouve' || !this.coracao.visible || this.batidas >= 5) return false;
    const { m } = this;
    this.batidas++; this.bate = 1; this.ajuda = 0;
    m.som.fx('toc', 0.5, 0.62); setTimeout(() => m.som.fx('toc', 0.36, 0.52), 150);
    m.solta('brilho', this.m.sala.localToWorld(this.coracao.position.clone()));
    if (this.batidas === 5) { m.som.faz('certo'); m.coracoes(4); setTimeout(() => { if (this.passo_ === 'ouve') { this.coracao.visible = false; this.esteto.visible = false; this.semTubo(); m.bandeja(); } }, 700); }
    return true;
  }
  private medeFebre(): void {
    const { m, termo } = this;
    this.passo_ = 'mede'; this.febre = -1; this.coracao.visible = this.esteto.visible = false; this.semTubo();
    m.fala('zelo_febre', 'povo'); this.zelo?.atende(2.4); m.bandeja(); this.enquadra();
    termo.visible = true; mede(termo, 0);
    this.voa(termo, v3(0.8, 0.9, 0.1), () => this.boca(), 0.8, () => { this.febre = 0; m.capi.abrirBoca(0.25); }, new THREE.Euler(0.5, 0, -1.95));
  }
  private boca(): THREE.Vector3 { return this.m.sala.worldToLocal(this.m.capi.pontoBoca(v3())).add(v3(0.03, -0.01, 0.06)); }
  private guardaTermo(): void { this.m.capi.abrirBoca(0); const o = this.termo; this.voa(o, o.position.clone(), () => v3(0.9, 0.8, 0), 0.45, () => { o.visible = false; }); }
  private escolhe(id: string, b: HTMLElement): void {
    const { m } = this, c = CUIDA[this.mal];
    if (this.passo_ !== 'cuida') return;
    if (id !== `z_${c.certo}`) { m.som.nao(); m.capi.negar(); b.classList.add('nao'); setTimeout(() => b.classList.remove('nao'), 500); this.dica(); return; }
    this.passo_ = 'faz'; m.som.faz('certo'); m.bandeja(); this.enquadra(0.8);
    m.fala(`zelo_${this.mal}`, 'povo'); this.zelo?.atende(3);
    const o = OBJETO[c.certo](), s = m.capi.tamanho, vez = this.n;
    this.solto = o; m.sala.add(o);
    // se ela estiver balançando a cabeça, a comidinha espera no meio
    const naBoca = (x: number, y: number, z: number) => { const b = this.boca(); return v3(ELA + x, b.y + y, b.z + z); };
    const ate: Record<Remedio, () => THREE.Vector3> = {
      cha: () => naBoca(0.05, -0.42, 0.28), copo: () => naBoca(0, -0.5, 0.28), sopa: () => naBoca(0.02, -0.5, 0.36), creme: () => naBoca(0.55 * s, 0.05, 0.3),
      cobertor: () => v3(ELA, 0.42 * s, 0.62 * s), soneca: () => v3(ELA, 0.46 * s, 0.7 * s),
    };
    o.scale.setScalar(0.01);
    this.voa(o, v3(0.75, 0.75, 0.2), ate[c.certo], 0.8, () => this.cura(c.certo, vez), undefined, 0.95);
  }
  private cura(r: Remedio, vez: number): void {
    const { m } = this, { capi } = m, ok = () => vez === this.n && this.aqui;
    if (r === 'cha' || r === 'copo') { m.som.fx('engole', 0.5); capi.comer(); setTimeout(() => ok() && m.som.fx('engole', 0.45, 1.1), 700); }
    else if (r === 'sopa') { capi.comer(); m.som.fx('mole2', 0.5); setTimeout(() => ok() && m.som.fx('engole', 0.45), 1100); }
    else if (r === 'creme') { capi.acariciar(); m.som.fx('mole1', 0.5, 1.2); setTimeout(() => ok() && capi.acariciar(), 900); }
    else if (r === 'cobertor') { capi.acariciar(); m.som.fx('pano1', 0.5); }
    else { this.dorme = 2.6; m.som.fx('boceja', 0.5); }
    if (r === 'copo') m.e.sede = Math.max(m.e.sede, 70);
    if (r === 'sopa') m.e.fome = Math.max(m.e.fome, 60);
    if (r === 'soneca') m.e.sono = Math.max(m.e.sono, 55);
    setTimeout(() => {
      if (!ok()) return;
      if (this.solto) { const o = this.solto; this.solto = null; this.voa(o, o.position.clone(), () => o.position.clone().add(v3(0, 0.3, 0)), 0.35, () => solta3D(o), undefined, 0.01); }
      const estava = m.sara();
      this.passo_ = 'fim'; m.brilhos(18); m.coracoes(6); m.som.brilho(); capi.agir('comemora'); m.fala('zelo_bom', 'povo'); this.zelo?.atende(2.6); this.zelo?.b.pular();
      if (estava) { m.premio(); setTimeout(() => ok() && m.fala('do_bom'), 3000); }
      m.bandeja(); this.enquadra(0.9);
    }, 2800);
  }
  private dorme = 0;
  /** Soneca do consultório: ela fecha os olhinhos. */
  get cochila(): boolean { return this.aqui && this.dorme > 0; }
  private dica(): void { document.querySelector(`[data-cuida="z_${CUIDA[this.mal].certo}"]`)?.classList.add('quer'); }
  private voa(o: THREE.Object3D, de: THREE.Vector3, para: () => THREE.Vector3, dura: number, fim?: () => void, gira?: THREE.Euler, tam = 0.9): void {
    this.voos = this.voos.filter((x) => x.o !== o);
    o.position.copy(de);
    this.voos.push({ o, de, para, t: 0, dura, fim, gira, tam });
  }
  passo(dt: number): void {
    if (!this.aqui) return;
    const { m, coracao } = this;
    this.t += dt; this.ajuda += dt; this.dorme = Math.max(0, this.dorme - dt); this.bate = Math.max(0, this.bate - dt * 3.2);
    this.zelo?.passo(dt, m.capi.raiz.position, undefined);
    if (this.passo_ === 'oi' && this.t > 1.3 && this.t - dt <= 1.3) { m.fala('zelo_oi', 'povo'); this.zelo?.atende(3); }
    for (const x of [...this.voos]) {
      x.t += dt;
      const k = macio(x.t / x.dura), p = x.para();
      x.o.position.lerpVectors(x.de, p, k); x.o.position.y += Math.sin(k * Math.PI) * 0.22;
      const s0 = x.o.scale.x; x.o.scale.setScalar(s0 + (x.tam - s0) * Math.min(1, k * 1.2));
      if (x.gira) x.o.rotation.set(x.gira.x * k, x.gira.y * k, x.gira.z * k);
      if (x.t >= x.dura) { this.voos.splice(this.voos.indexOf(x), 1); x.fim?.(); }
    }
    if (this.passo_ === 'ouve' && coracao.visible) {
      const p = this.peito(); this.esteto.position.copy(p);
      const b = Math.max(this.bate, 0.35 * Math.max(0, Math.sin(this.t * 5.4)) ** 6);
      coracao.position.copy(p).add(v3(-0.42, 0.42, 0.34)); coracao.scale.setScalar((0.62 + this.batidas * 0.09) * (1 + b * 0.22)); coracao.rotation.y = Math.sin(this.t * 1.6) * 0.25;
      // quem não toca ganha ajuda: o coração bate sozinho
      if (this.batidas < 5 && this.ajuda > 6) { this.ajuda = 4.6; this.toca(); this.ajuda = 4.6; }
    }
    if (this.passo_ === 'mede' && this.febre >= 0) {
      this.termo.position.copy(this.boca());
      if (this.febre < 1) {
        const f = CUIDA[this.mal].graus === '38', antes = this.febre;
        this.febre = Math.min(1, this.febre + dt / 2.6); mede(this.termo, macio(this.febre) * (f ? 0.9 : 0.55));
        if (Math.floor(antes * 7) !== Math.floor(this.febre * 7)) m.som.fx('tique', 0.35, 1 + this.febre * 0.5);
        if (this.febre >= 1) { m.som.faz(f ? 'aviso' : 'certo'); this.chip.innerHTML = `<b>${CUIDA[this.mal].graus} °C</b><span>${f ? 'Está com febre' : 'Sem febre'}</span>`; this.chip.classList.toggle('quente', f); this.chip.classList.add('on'); m.capi.abrirBoca(0); m.bandeja(); }
      }
    }
    if (this.passo_ === 'cuida' && this.ajuda > 7) { this.ajuda = 0; this.dica(); }
  }
}
