/**
 * A horta do quintal: plantar, regar, colher para a cozinha, cuidar das galinhas, chamar os passarinhos e pular no pula-pula.
 * Um toque no canteiro faz sempre o que ele está pedindo; nada morre e nada dá errado, só demora mais se ninguém regar.
 */
import './horta.css';
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import { modelo, type Lugar } from '../cenarios';
import type { Estado } from '../dados';
import type { Agora } from '../estacao';
import { Obra, solta3D } from '../festas/obra';
import { MOEDA } from '../moeda';
import type { Som } from '../som';
import { ave, AVES, passaro, type Ave, type Voador } from './aves';
import { ALTO_COMEDOURO, CANTEIROS, cesta, COMEDOURO, comedouro, ELA_Z, estrelaPulo, galinha, GALINHEIRO, graos, lona, LONA, mato, molhado, ninho, ovo, PULA, regador, type Galinha } from './pecas';
import { ABRE, planta, PLANTAS, relogioHorta, type Cultura } from './dados';
import { borboleta, lagarta, mudas } from './plantas';
import { saco } from '../variar';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const macio = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const sorte = (a: number, b: number) => a + Math.random() * (b - a);
/** Preço da segunda e da terceira galinha, e o nível de cada uma. */
const GALINHAS: [number, number][] = [[0, 1], [120, 3], [260, 7]];
/** Em que nível cada passarinho começa a visitar. */
const VISITA: Record<string, number> = { bemtevi: 1, sabia: 1, canario: 1, joao: 2, beijaflor: 2, coruja: 3, cardeal: 4, periquito: 5, tucano: 7, arara: 9 };
export interface MesaHorta {
  e: Estado; som: Som; capi: Capivara; cam: THREE.PerspectiveCamera; sala: THREE.Object3D; fotos: Record<string, string>;
  olha(p: THREE.Vector3, a: THREE.Vector3, seg: number): void; tela(): { l: number; a: number }; nivel(): number; tempo(): Agora | null;
  fala(id: string): unknown; coracoes(n: number): void; brilhos(n: number): void; solta(c: 'brilho' | 'agua' | 'migalha', p: THREE.Vector3, v: THREE.Vector3, vida: number, tam?: number): void;
  premio(xp: number, moedas?: number): void; pulou(): void; umaVez(motivo: string): boolean; alegra(q: number): void; bandeja(): void; setas(): void; pinta(): void; salva(): void; aviso(t: string): void;
  ocupa(s: boolean): void; ocupada(): boolean; livre(): boolean; calmo(): boolean;
}
interface Voa { o: THREE.Object3D; de: THREE.Vector3; ate: THREE.Vector3; t: number; dura: number; alto: number; gira: number; fim?: () => void }
interface Penosa extends Galinha { alvo: THREE.Vector3; t: number; cisca: number; pulo: number; fase: number }

export class Horta {
  private aqui = false;
  private n = 0;
  private t = 0;
  private olhaTempo = 0;
  private plantas: (THREE.Group | null)[] = CANTEIROS.map(() => null);
  private feitio: string[] = CANTEIROS.map(() => '');
  private cresce: number[] = CANTEIROS.map(() => 1);
  private terra = CANTEIROS.map(() => molhado());
  private bolhas: HTMLButtonElement[] = [];
  private lagartas: (THREE.Group | null)[] = CANTEIROS.map(() => null);
  private voos: Voa[] = [];
  private regador = regador();
  private cesta = cesta();
  private rega_: { i: number; t: number } | null = null;
  private borboletas: { b: ReturnType<typeof borboleta>; t: number; de: THREE.Vector3; lado: number }[] = [];
  private galinhas: Penosa[] = [];
  private ovos: THREE.Object3D[] = [];
  private escolhe = -1;
  private ui = document.createElement('div');
  private lona = lona();
  private estrelas: THREE.Group[] = [];
  private graos = graos();
  private casinha = comedouro();
  private visita: { a: Ave; v: Voador; t: number; fase: 'vem' | 'fica' | 'vai'; canta: number; vista: boolean; nova: boolean } | null = null;
  private espera = -1;
  private chamou = 0;
  constructor(private m: MesaHorta) {
    const { sala } = m;
    CANTEIROS.forEach(([x, z], i) => { this.terra[i].position.set(x, 0.166, z); sala.add(this.terra[i]); });
    this.cesta.position.set(0.86, 0, 0.3); this.cesta.scale.setScalar(0.92);
    this.regador.visible = this.graos.visible = false;
    sala.add(this.cesta, this.regador, this.lona, this.graos, this.casinha);
    this.ui.id = 'hortinha';
    this.ui.innerHTML = CANTEIROS.map((_, i) => `<button class="bolha" data-canteiro="${i}"><img alt="" draggable="false"><b></b></button>`).join('') + '<button class="bolha ave" id="b-ave" aria-label="Ver o passarinho"><b>?</b></button>';
    document.querySelector('#ui')!.prepend(this.ui);
    this.bolhas = [...this.ui.querySelectorAll<HTMLButtonElement>('[data-canteiro]')];
    this.bolhas.forEach((b, i) => { b.onclick = () => this.mexeNo(i); });
    this.ui.querySelector<HTMLElement>('#b-ave')!.onclick = () => this.tocaAve();
  }
  get brincando(): boolean { return this.pulo.on; }
  get ativa(): boolean { return this.aqui; }
  private aberto = (i: number): boolean => this.m.nivel() >= ABRE[i];
  private get agora(): number { return relogioHorta(this.m.e); }

  chega(l: Lugar): void {
    const era = this.aqui;
    this.aqui = l === 'horta';
    if (era && !this.aqui) this.limpa();
    this.ui.classList.toggle('on', this.aqui);
    if (!this.aqui) return;
    this.limpa();
    const { m } = this;
    m.capi.raiz.position.set(-0.05, 0, ELA_Z);
    this.passaTempo(false);
    CANTEIROS.forEach((_, i) => this.monta(i, false));
    this.poeGalinhas(); this.poeOvos();
    this.t = 0; this.chamou = 2.2; this.espera = this.graos.visible ? 3 : -1;
  }
  /** Alguém cuidou da horta por ela: se está na tela, mostra. */
  refaz(): void { if (this.aqui && !this.rega_) CANTEIROS.forEach((_, i) => this.monta(i, true)); }
  private limpa(): void {
    this.n++;
    for (const v of this.voos.splice(0)) solta3D(v.o);
    for (const b of this.borboletas.splice(0)) solta3D(b.b.g);
    if (this.visita) { solta3D(this.visita.v.g); this.visita = null; }
    this.ui.querySelector('#b-ave')!.classList.remove('on');
    this.rega_ = null; this.regador.visible = this.graos.visible = false; this.escolhe = -1;
    if (this.pulo.on) this.paraPulo(false);
    document.querySelector('#ficha-ave')?.remove();
  }

  /* ---------- os canteiros ---------- */
  /** Quem já cumpriu o tempo passa de fase; na chuva, ninguém precisa regar. */
  private passaTempo(vendo: boolean): void {
    const { e } = this.m, t = this.agora, chove = this.m.tempo()?.tempo === 'chuva';
    let regou = false;
    e.horta.c.forEach((c, i) => {
      if (!c.p) return;
      if (c.r && t >= c.r) {
        c.f = Math.min(3, c.f + 1); c.r = 0;
        if (c.f === 2 && Math.random() < 0.35) c.l = true;
        if (vendo) { this.monta(i, true); this.m.som.faz('brilho', 0.6); for (let k = 0; k < 6; k++) this.m.solta('brilho', this.no(i, 0.4), v3(sorte(-0.5, 0.5), sorte(0.5, 1), sorte(-0.2, 0.3)), 0.8); if (c.f === 3) this.fala('horta_pronta'); }
      }
      if (chove && !c.r && c.f < 3 && !c.l) { c.r = t + planta(c.p)!.fase; regou = true; }
    });
    if (regou && vendo) this.fala('horta_chuva', 'chuva');
  }
  private no(i: number, y = 0.2): THREE.Vector3 { return v3(CANTEIROS[i][0], y, CANTEIROS[i][1]); }
  private monta(i: number, pula: boolean): void {
    const c = this.m.e.horta.c[i], aberto = this.aberto(i), chave = aberto ? `${c.p}${c.p ? c.f : ''}` : 'mato';
    if (this.feitio[i] !== chave) {
      this.feitio[i] = chave;
      if (this.plantas[i]) { solta3D(this.plantas[i]!); this.plantas[i] = null; }
      if (!aberto || c.p) { const g = aberto ? mudas(c.p as Cultura, c.f) : mato(); g.position.copy(this.no(i, aberto ? 0.12 : 0)); this.m.sala.add(g); this.plantas[i] = g; this.cresce[i] = pula ? 0 : 1; }
    }
    if (!!this.lagartas[i] !== (c.l && !!c.p)) {
      if (this.lagartas[i]) { solta3D(this.lagartas[i]!); this.lagartas[i] = null; }
      else { const l = lagarta(); l.position.copy(this.no(i, 0.4)).add(v3(0.1, 0, 0.24)); l.rotation.y = -0.5; l.scale.setScalar(1.25); this.m.sala.add(l); this.lagartas[i] = l; }
    }
  }
  /** O que o canteiro está pedindo agora. */
  private pede(i: number): 'tranca' | 'semente' | 'lagarta' | 'colhe' | 'agua' | 'espera' {
    const c = this.m.e.horta.c[i];
    return !this.aberto(i) ? 'tranca' : !c.p ? 'semente' : c.l ? 'lagarta' : c.f === 3 ? 'colhe' : !c.r ? 'agua' : 'espera';
  }
  mexeNo(i: number): void {
    const { m } = this, q = this.pede(i);
    if (!this.aqui || m.ocupada() || !m.livre() || this.rega_) return;
    if (q === 'tranca') { m.som.nao(); m.aviso(`Este canteiro abre no nível ${ABRE[i]}`); this.fala('horta_tranca', 'tranca'); return; }
    m.som.toque();
    if (q === 'semente') { this.escolhe = this.escolhe === i ? -1 : i; m.bandeja(); if (this.escolhe >= 0) this.fala('horta_planta', 'planta'); return; }
    if (this.escolhe >= 0) { this.escolhe = -1; m.bandeja(); }
    if (q === 'agua') this.rega(i);
    else if (q === 'colhe') this.colhe(i);
    else if (q === 'lagarta') this.soltaLagarta(i);
    else { this.cresce[i] = Math.min(this.cresce[i], 0.55); m.som.fx('folha1', 0.4); this.fala('horta_cresce', 'cresce'); }
  }
  private planta_(id: Cultura): void {
    const { m } = this, { e } = m, i = this.escolhe, p = planta(id)!;
    if (i < 0 || e.horta.c[i].p) return;
    if (m.nivel() < p.nivel) { m.som.nao(); m.aviso(`${p.nome} abre no nível ${p.nivel}`); return; }
    if (e.moedas < p.preco) { m.som.nao(); m.aviso(`Faltam ${p.preco - e.moedas} moedas`); this.fala('horta_gratis', 'gratis'); return; }
    e.moedas -= p.preco;
    e.horta.c[i] = { p: id, f: 0, r: 0, l: false };
    m.som.fx('mato1', 0.5); m.som.fx('pop2', 0.5, 0.9, 0.15);
    this.escolhe = -1;
    for (let k = 0; k < 6; k++) { const s = this.semente(); this.voa(s, v3(-0.1, 1.2, ELA_Z + 0.5), this.no(i, 0.16).add(v3((k % 3 - 1) * 0.36, 0, (k > 2 ? 0.05 : -0.05))), 0.45 + k * 0.06, 0.4, 6, () => solta3D(s)); }
    m.capi.agir('palmas');
    setTimeout(() => { if (this.aqui) { this.monta(i, true); if (m.umaVez('horta_plantou')) m.premio(2); } }, 620);
    m.bandeja(); m.pinta(); m.salva();
    if (e.horta.colheu[id] === undefined) this.fala('horta_rega', 'rega');
  }
  private semente(): THREE.Group { const g = new Obra().cor(0x6b4c34, 0.7).bola(0.035, 0, 0, 0, 0.7, 1.3, 0.5).fecha(); this.m.sala.add(g); return g; }
  private rega(i: number): void { this.rega_ = { i, t: 0 }; this.regador.visible = true; this.m.som.faz('pega'); this.m.capi.agir('olha'); }
  private regou(i: number): void {
    const { m } = this, c = m.e.horta.c[i];
    if (!c.p || c.r || c.f >= 3) return;
    c.r = this.agora + planta(c.p)!.fase;
    m.premio(1); m.salva(); m.pinta();
  }
  private colhe(i: number): void {
    const { m } = this, { e } = m, c = e.horta.c[i], p = planta(c.p)!, flor = p.id === 'girassol', estreia = !e.horta.colheu[p.id], vez = this.n;
    c.p = ''; c.f = 0; c.r = 0; c.l = false;
    e.horta.colheu[p.id] = (e.horta.colheu[p.id] ?? 0) + 1;
    if (flor) e.horta.sementes = Math.min(99, e.horta.sementes + p.rende); else e.despensa[p.id] = Math.min(999, (e.despensa[p.id] ?? 0) + p.rende);
    m.som.fx('mato2', 0.6); m.capi.agir('comemora');
    for (let k = 0; k < p.rende; k++) {
      const o = flor ? this.semente() : modelo(`c_${p.id}`, 1); if (!flor) { const cx = new THREE.Box3().setFromObject(o).getSize(v3()); o.scale.multiplyScalar(0.34 / Math.max(cx.x, cx.y, cx.z)); m.sala.add(o); } else o.scale.setScalar(2);
      this.voa(o, this.no(i, 0.3).add(v3((k - (p.rende - 1) / 2) * 0.28, 0, 0)), this.cesta.position.clone().add(v3(sorte(-0.1, 0.1), 0.3, sorte(-0.1, 0.1))), 0.7 + k * 0.17, 1.1, 5, () => { solta3D(o); if (vez === this.n) { m.som.fx('cesta', 0.5, 1 + k * 0.08); this.balancaCesta = 1; } });
    }
    this.monta(i, false);
    m.aviso(flor ? `+${p.rende} sementes para os passarinhos` : `+${p.rende} ${p.nome.toLowerCase()} na cozinha`);
    m.umaVez('horta_colheu'); // a missão do dia conta por aqui
    m.premio(estreia ? 10 : 4, estreia ? 8 : 0); m.alegra(4); m.brilhos(8);
    m.bandeja(); m.pinta(); m.salva();
    this.fala(estreia ? 'horta_deus' : 'horta_colhe', estreia ? undefined : 'colhe');
  }
  private balancaCesta = 0;
  private soltaLagarta(i: number): void {
    const { m } = this, l = this.lagartas[i], c = m.e.horta.c[i], vez = this.n;
    if (!l) return;
    c.l = false; this.lagartas[i] = null;
    m.som.fx('boing', 0.35, 1.3); this.fala('horta_lagarta', 'lagarta');
    const alto = this.no(i, 1.25).add(v3(0, 0, 0.1));
    this.voa(l, l.position.clone(), alto, 0.9, 0.4, 7, () => {
      solta3D(l);
      if (vez !== this.n) return;
      m.som.faz('brilho'); for (let k = 0; k < 12; k++) m.solta('brilho', alto, v3(sorte(-0.9, 0.9), sorte(-0.2, 1), sorte(-0.3, 0.5)), 0.9);
      const b = borboleta([0xf28bb0, 0xf0a63c, 0x6fb4e8, 0xb67fe0][Math.floor(Math.random() * 4)]);
      b.g.position.copy(alto); b.g.scale.setScalar(1.7); b.g.rotation.x = 0.7; m.sala.add(b.g);
      this.borboletas.push({ b, t: 0, de: alto, lado: Math.random() < 0.5 ? -1 : 1 });
      this.fala('horta_borboleta');
      m.premio(2); m.salva();
    });
    this.regou(i); // sem a lagartinha ela volta a crescer sozinha desta vez
  }

  /* ---------- galinhas ---------- */
  private poeGalinhas(): void {
    const { e, sala } = this.m;
    while (this.galinhas.length < e.horta.galinhas) {
      const i = this.galinhas.length, g = galinha(i), p: Penosa = { ...g, alvo: v3(), t: sorte(0.5, 2), cisca: 0, pulo: 0, fase: i * 2 };
      g.g.position.set(-1.85 + i * 0.5, 0, 0.05 - (i % 2) * 0.35); p.alvo.copy(g.g.position); sala.add(g.g); this.galinhas.push(p);
    }
  }
  private poeOvos(): void {
    const { e, sala } = this.m;
    e.horta.ovos.forEach((d, i) => {
      if (!this.ovos[i]) { const o = ovo(); o.position.copy(ninho(i)); o.rotation.set(0.12, 0, 0.16 - i * 0.16); o.scale.setScalar(1.35); sala.add(o); this.ovos[i] = o; }
      this.ovos[i].visible = e.rel.d > d;
    });
  }
  private pegaOvo(i: number): void {
    const { m } = this, { e } = m, o = ovo(), vez = this.n;
    e.horta.ovos[i] = e.rel.d; this.ovos[i].visible = false;
    e.despensa.ovo = Math.min(999, (e.despensa.ovo ?? 0) + 1);
    m.sala.add(o); m.som.faz('pega');
    this.voa(o, ninho(i), this.cesta.position.clone().add(v3(0, 0.3, 0)), 0.8, 1, 4, () => { solta3D(o); if (vez === this.n) { m.som.fx('cesta', 0.5); this.balancaCesta = 1; } });
    m.aviso('+1 ovo na cozinha'); m.premio(2); m.pinta(); m.salva();
    this.fala('horta_ovo', 'ovo');
  }
  private maisGalinha(): void {
    const { m } = this, { e } = m, [preco, nv] = GALINHAS[e.horta.galinhas];
    if (m.nivel() < nv) { m.som.nao(); m.aviso(`A próxima galinha chega no nível ${nv}`); return; }
    if (e.moedas < preco) { m.som.nao(); m.aviso(`Faltam ${preco - e.moedas} moedas`); return; }
    e.moedas -= preco; e.horta.galinhas++; e.horta.ovos.push(e.rel.d);
    this.poeGalinhas(); this.poeOvos();
    const g = this.galinhas[this.galinhas.length - 1]; g.g.position.set(GALINHEIRO.x + 0.1, 0, GALINHEIRO.z + 1.1); g.alvo.set(-1.4, 0, -0.4); g.t = 3;
    m.som.faz('compra'); m.brilhos(14); m.coracoes(4); m.premio(6); m.pinta(); m.salva(); m.bandeja(); this.fala('horta_gal');
  }

  /* ---------- passarinhos ---------- */
  private chamaAve(): void {
    const { m } = this, { e } = m;
    if (this.visita || this.espera >= 0) { m.som.toque(); return; }
    if (e.horta.sementes < 1) { m.som.nao(); m.aviso('Plante girassol para ter sementes'); this.fala('horta_sem', 'sem'); return; }
    e.horta.sementes--;
    m.som.toque(); m.som.fx('maraca', 0.35); this.graos.visible = true;
    for (let k = 0; k < 8; k++) { const s = this.semente(); this.voa(s, v3(0.25, 1.3, ELA_Z + 0.3), COMEDOURO.clone().setY(ALTO_COMEDOURO).add(v3(sorte(-0.25, 0.25), 0, sorte(-0.15, 0.15))), 0.5 + k * 0.05, 0.5, 5, () => solta3D(s)); }
    m.capi.agir('olha'); this.espera = sorte(2.6, 4.4);
    m.bandeja(); m.salva();
  }
  private sorteiaAve(): Ave {
    const { m } = this, { horta } = m.e, noite = !!m.tempo()?.noite, flor = horta.c.some((c) => (c.p === 'girassol' && c.f === 3) || ((c.p === 'morango' || c.p === 'melancia') && c.f === 2));
    const l = AVES.filter((a) => !!a.noite === noite && m.nivel() >= VISITA[a.id] && (!a.flor || flor)), novas = l.filter((a) => !horta.aves.includes(a.id));
    const de = novas.length && Math.random() < 0.6 ? novas : l.length ? l : AVES.slice(0, 1);
    const quem = saco('aves', AVES.map((a) => a.id), (id) => de.some((a) => a.id === id)); return AVES.find((a) => a.id === quem)!;
  }
  private vem(a = this.sorteiaAve()): void {
    const v = passaro(a); v.g.position.set(3.4, 4.2, -1.5); this.m.sala.add(v.g);
    this.visita = { a, v, t: 0, fase: 'vem', canta: 0.5, vista: false, nova: !this.m.e.horta.aves.includes(a.id) };
    this.m.som.fx('vupt2', 0.25, 1.3);
    this.fala('horta_ave', 'ave');
  }
  private canta(a: Ave): void { for (const [q, tom, atraso] of a.canto) this.m.som.fx(`passaro${q}`, 0.5, tom, atraso); }
  private tocaAve(): void {
    const { m } = this, q = this.visita;
    if (!q || q.fase === 'vai' || document.querySelector('#ficha-ave')) return;
    this.canta(q.a);
    if (q.vista) return;
    q.vista = true; this.ui.querySelector('#b-ave')!.classList.remove('on');
    if (q.nova) { m.e.horta.aves.push(q.a.id); m.premio(8, 6); m.brilhos(14); m.salva(); m.pinta(); }
    this.ficha(q.a, q.nova);
  }
  /** O cartão do passarinho; embaixo, o álbum com todos os que já vieram. */
  private ficha(a: Ave | null, nova: boolean): void {
    const { m } = this, { aves } = m.e.horta, d = document.createElement('div');
    d.id = 'ficha-ave';
    const mostra = (x: Ave) => { d.querySelector<HTMLImageElement>('.foto')!.src = m.fotos[`h_a_${x.id}`] ?? ''; d.querySelector('h2')!.textContent = x.nome; d.querySelector('p')!.textContent = x.fato; };
    d.innerHTML = `<div class="bilhete">${nova ? '<small>Passarinho novo!</small>' : ''}<img class="foto" alt=""><h2></h2><p></p><div class="album">${AVES.map((x) => `<button ${aves.includes(x.id) ? `data-ave="${x.id}" aria-label="${x.nome}"` : 'disabled aria-label="Ainda não veio"'}>${aves.includes(x.id) ? `<img src="${m.fotos[`h_a_${x.id}`] ?? ''}" alt="">` : '?'}</button>`).join('')}</div><button class="acao verde" data-fecha><span>Continuar</span></button></div>`;
    d.querySelectorAll<HTMLElement>('[data-ave]').forEach((b) => { b.onclick = () => { const x = ave(b.dataset.ave!)!; mostra(x); this.canta(x); }; });
    d.querySelector<HTMLElement>('[data-fecha]')!.onclick = () => { m.som.faz('fecha'); d.remove(); };
    const x = a ?? ave(aves[aves.length - 1]);
    if (!x) return;
    mostra(x);
    document.querySelector('#ui')!.append(d); m.som.faz('abre');
    if (nova) this.fala('horta_nova');
  }

  /* ---------- pula-pula ---------- */
  private pulo = { on: false, y: 0, v: 0, h: 0.8, t: 0, fase: 'vai' as 'vai' | 'ar' | 'lona' | 'volta', toque: 9, giro: 0, gira: false, pegou: 0, cam: 0, bons: 0, cedo: false };
  private comecaPulo(): void {
    const { m } = this, { horta } = m.e;
    if (m.ocupada() || !m.livre()) return;
    m.som.toque(); this.escolhe = -1;
    Object.assign(this.pulo, { on: true, y: 0, v: 0, h: 0.75, t: 0, fase: 'vai', toque: 9, giro: 0, gira: false, pegou: 0, cam: 0.6, bons: 0, cedo: false });
    this.casinha.visible = this.graos.visible = false; if (this.visita) { solta3D(this.visita.v.g); this.visita = null; this.ui.querySelector('#b-ave')!.classList.remove('on'); } this.espera = -1;
    m.ocupa(true); document.body.classList.add('pulando');
    const sobe = Math.min(8, horta.pulo) * 0.05;
    for (let i = 0; i < 8; i++) { const s = estrelaPulo(); s.position.set(PULA.x + Math.sin(i * 2.1) * 0.24, 2.6 + i * (0.33 + sobe), PULA.z + 0.35); m.sala.add(s); this.estrelas.push(s); }
    m.bandeja(); this.enquadra(0.9); this.fala('pula_vai');
  }
  private bate(): void {
    const p = this.pulo; if (!p.on || p.fase === 'vai' || p.fase === 'volta') return;
    // apertou muito antes da hora: na primeira vez ela só espera; depois, aquele pulo não vale
    if (p.fase === 'ar' && this.falta() > 0.62) { if (this.m.e.horta.pulo) p.cedo = true; this.m.som.fx('tique', 0.25, 0.8); return; }
    p.toque = 0; this.m.som.fx('tique', 0.4, 1.2);
    document.querySelector('#b-pula')?.classList.add('foi'); setTimeout(() => document.querySelector('#b-pula')?.classList.remove('foi'), 160);
  }
  /** Quanto falta para ela tocar a lona, em segundos. */
  private falta(): number { const p = this.pulo; return (p.v + Math.sqrt(Math.max(0, p.v * p.v + 16.4 * (this.m.capi.raiz.position.y - LONA)))) / 8.2; }
  private acabaPulo(): void {
    const { m } = this, ganhou = this.pulo.pegou >= 8;
    this.pulo.fase = 'volta'; this.pulo.t = 0; this.pulo.y = m.capi.raiz.position.y;
    if (ganhou) { m.e.horta.pulo++; m.som.faz('festa'); m.brilhos(24); m.coracoes(6); m.pulou(); this.fala('pula_fim'); }
    else if (this.pulo.pegou) m.premio(this.pulo.pegou);
    m.alegra(ganhou ? 18 : 4 + this.pulo.pegou); m.pinta(); m.salva();
  }
  private paraPulo(volta = true): void {
    const { m } = this;
    this.pulo.on = false; this.casinha.visible = true;
    for (const s of this.estrelas.splice(0)) solta3D(s);
    m.ocupa(false); document.body.classList.remove('pulando');
    m.capi.raiz.rotation.set(0, 0, 0); this.lona.scale.set(1, 1, 1); this.afunda(0);
    if (volta) { m.capi.raiz.position.set(-0.05, 0, ELA_Z); m.bandeja(); this.enquadra(0.8); }
  }
  /** A lona desce no meio, onde ela pisa. */
  private afunda(q: number): void {
    const p = this.lona.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)) / 0.98; p.setY(i, -q * (1 - r * r) * (1 - r * r * 0.4)); }
    p.needsUpdate = true;
  }
  private passoPulo(dt: number): void {
    const { m, pulo: p } = this, { raiz } = m.capi, G = 8.2, base = LONA;
    p.t += dt; p.toque += dt;
    if (p.fase === 'vai') {
      const k = Math.min(1, p.t / 0.95), s = macio(k);
      raiz.position.set(-0.05 + (PULA.x + 0.05) * s, Math.sin(k * Math.PI) * 1.05 + base * s, ELA_Z + (PULA.z - ELA_Z) * s);
      if (k >= 1) { p.fase = 'lona'; p.t = 0; m.som.fx('boing', 0.5); }
    } else if (p.fase === 'lona') {
      const k = Math.min(1, p.t / 0.3), q = Math.sin(k * Math.PI) * (0.1 + p.h * 0.07);
      raiz.position.y = base - q; this.afunda(q);
      if (k >= 1) {
        const bom = p.toque < 0.95 && !p.cedo; p.cedo = false;
        if (bom) { p.h = Math.min(4.4, p.h + 0.44); p.bons++; m.som.fx('boing', 0.55, 1 + Math.min(0.5, p.bons * 0.05)); for (let i = 0; i < 7; i++) m.solta('brilho', raiz.position.clone().add(v3(sorte(-0.5, 0.5), 0.1, sorte(-0.3, 0.5))), v3(sorte(-0.8, 0.8), sorte(0.6, 1.3), 0.2), 0.7); if (p.bons === 4) this.fala('pula_alto'); }
        else { p.h = Math.max(0.6, p.h - 0.14); p.bons = 0; m.som.fx('boing', 0.35, 0.85); }
        p.toque = 9; p.v = Math.sqrt(2 * G * p.h); p.fase = 'ar'; p.gira = bom && p.h > 1.9; p.giro = 0; this.afunda(0);
        if (bom && p.h > 1.1) m.capi.agir('comemora');
      }
    } else if (p.fase === 'ar') {
      p.v -= G * dt; raiz.position.y += p.v * dt;
      if (p.gira) { const total = (2 * Math.sqrt(2 * G * p.h)) / G; p.giro += dt / total; raiz.rotation.y = macio(p.giro) * Math.PI * 2; }
      const cabeca = raiz.position.y + 1.95 * m.capi.tamanho * raiz.scale.y;
      for (const s of this.estrelas) if (s.visible && cabeca > s.position.y - 0.16 && p.v > -1.5) { s.visible = false; p.pegou++; m.som.sino(520 * 1.122 ** p.pegou); m.som.faz('brilho', 0.5); for (let i = 0; i < 8; i++) m.solta('brilho', s.position, v3(sorte(-0.9, 0.9), sorte(-0.2, 0.9), 0.3), 0.8); this.placar(); }
      if (raiz.position.y <= base && p.v < 0) { raiz.position.y = base; raiz.rotation.y = 0; if (p.pegou >= 8) { this.acabaPulo(); return; } p.fase = 'lona'; p.t = 0; }
    } else {
      const k = Math.min(1, p.t / 1.0), s = macio(k);
      raiz.rotation.y = 0;
      raiz.position.set(PULA.x + (-0.05 - PULA.x) * s, base * (1 - s) + Math.sin(k * Math.PI) * 1.0, PULA.z + (ELA_Z - PULA.z) * s);
      if (k >= 1) { m.som.fx('pouso', 0.5); this.paraPulo(); return; }
    }
    for (const s of this.estrelas) { s.rotation.y = Math.sin(this.t * 1.7 + s.position.y) * 0.5; }
    // a câmera acompanha o topo do pulo, sem sacudir
    p.cam += (Math.max(0.55, p.h * 0.62) - p.cam) * Math.min(1, dt * 1.6);
    const prox = p.fase === 'lona' || (p.fase === 'ar' && this.falta() < 0.34);
    document.querySelector('#b-pula')?.classList.toggle('ja', prox);
    if (p.fase === 'ar' || p.fase === 'lona') this.enquadra(0);
  }
  private placar(): void { const q = document.querySelector('#conta-pulo'); if (q) q.textContent = `${this.pulo.pegou}/8`; }

  /* ---------- tela ---------- */
  enquadra(seg = 0.7): void {
    const { l, a } = this.m.tela(), t = Math.tan(THREE.MathUtils.degToRad(this.m.cam.fov / 2)), asp = l / a;
    if (this.pulo.on && this.pulo.fase !== 'volta') {
      const alto = Math.max(4.3 + this.pulo.cam * 1.15, 3.1 / asp), d = alto / 2 / t, y = 1.15 + this.pulo.cam * 0.92;
      this.m.olha(v3(PULA.x, y + 0.35, PULA.z + d), v3(PULA.x, y, PULA.z), seg);
      return;
    }
    // a fileira da frente fica logo acima dos botões, em qualquer altura de tela
    const larg = 4.3, alto = Math.max(larg / asp, 6.2), d = alto / 2 / t, topo = document.querySelector('#bandeja')!.getBoundingClientRect().top, livre = Math.min(0.44, Math.max(0.24, (a - (topo || a * 0.7) + 14) / a)), q = (livre * 2 - 1) * t, s = (0.6 * d) / (0.6 - 0.8 * q), z = 2.86 - 0.8 * d + s * (0.8 + 0.6 * q);
    this.m.olha(v3(0, d * 0.6, z + d * 0.8), v3(0, 0, z), seg);
  }
  botoes(l: Lugar): boolean {
    if (l !== 'horta') return false;
    const { m } = this, { e, fotos } = m, b = document.querySelector<HTMLElement>('#bandeja')!, nv = m.nivel();
    const item = (id: string, foto: string, txt: string, extra = '') => `<button class="item grande${extra}" id="${id}"><img src="${fotos[foto] ?? ''}" alt="" draggable="false"><span>${txt}</span></button>`;
    if (this.pulo.on) {
      b.innerHTML = `<div id="conta-pulo">${this.pulo.pegou}/8</div><button class="acao verde" id="b-pula"><span>Pular!</span></button><button class="acao" id="b-para"><span>Parar</span></button>`;
      b.querySelector<HTMLElement>('#b-pula')!.onpointerdown = (ev) => { ev.stopPropagation(); this.bate(); };
      b.querySelector<HTMLElement>('#b-para')!.onclick = () => { m.som.toque(); if (this.pulo.fase !== 'volta') this.acabaPulo(); };
      return true;
    }
    if (this.escolhe >= 0) {
      b.className = 'cozinha sementes';
      b.innerHTML = PLANTAS.map((p) => `<button class="item${nv < p.nivel ? ' depois' : ''}" data-semente="${p.id}" aria-label="${p.nome}"><img src="${fotos[`h_s_${p.id}`] ?? ''}" alt="" draggable="false"><span>${nv < p.nivel ? `Nível ${p.nivel}` : p.preco ? `${MOEDA}${p.preco}` : 'Grátis'}</span></button>`).join('');
      b.querySelectorAll<HTMLElement>('[data-semente]').forEach((x) => { x.onclick = () => this.planta_(x.dataset.semente as Cultura); });
      b.scrollLeft = 0; m.setas();
      return true;
    }
    const prox = GALINHAS[e.horta.galinhas];
    b.innerHTML = item('b-aves', 'h_a_bemtevi', `Chamar <i>${e.horta.sementes}</i>`) + item('b-pulapula', 'h_pula', 'Pular') + (prox ? item('b-galinha', 'h_galinha', nv < prox[1] ? `Nível ${prox[1]}` : `${MOEDA}${prox[0]}`, nv < prox[1] ? ' depois' : '') : item('b-album-ave', 'h_a_arara', 'Álbum'));
    b.querySelector<HTMLElement>('#b-aves')!.onclick = () => this.chamaAve();
    b.querySelector<HTMLElement>('#b-pulapula')!.onclick = () => this.comecaPulo();
    const g = b.querySelector<HTMLElement>('#b-galinha'), al = b.querySelector<HTMLElement>('#b-album-ave');
    if (g) g.onclick = () => this.maisGalinha();
    if (al) al.onclick = () => { m.som.toque(); this.ficha(null, false); };
    return true;
  }
  /** O dedo tocou na horta? Canteiro, galinha, ovo, passarinho ou pula-pula. */
  toca(raio: THREE.Ray): boolean {
    if (!this.aqui) return false;
    if (this.pulo.on) { this.bate(); return true; }
    if (this.m.ocupada()) return false;
    const perto = (p: THREE.Vector3, r: number) => raio.distanceSqToPoint(p) < r * r;
    if (this.visita && perto(this.visita.v.g.position.clone().add(v3(0, 0.2, 0)), 0.36)) { this.tocaAve(); return true; }
    for (let i = 0; i < this.ovos.length; i++) if (this.ovos[i].visible && perto(this.ovos[i].position.clone().setY(0.25), 0.27)) { this.pegaOvo(i); return true; }
    for (const g of this.galinhas) if (perto(g.g.position.clone().add(v3(0, 0.35, 0)), 0.32)) { g.pulo = 1; this.m.som.fx('passaro1', 0.45, 0.55); this.m.som.fx('passaro1', 0.4, 0.6, 0.16); for (let k = 0; k < 4; k++) this.m.solta('brilho', g.g.position.clone().add(v3(0, 0.6, 0)), v3(sorte(-0.5, 0.5), 0.8, 0.2), 0.7); return true; }
    if (perto(PULA.clone().setY(LONA), 0.95)) { this.comecaPulo(); return true; }
    if (perto(COMEDOURO.clone().setY(ALTO_COMEDOURO + 0.3), 0.5)) { this.chamaAve(); return true; }
    if (raio.direction.y < -0.02) {
      const p = raio.at((0.2 - raio.origin.y) / raio.direction.y, v3()), i = CANTEIROS.findIndex(([x, z]) => Math.abs(p.x - x) < 0.64 && Math.abs(p.z - z) < 0.5);
      if (i >= 0) { this.mexeNo(i); return true; }
    }
    return false;
  }

  /** O botão de voltar do aparelho: para o pulo, fecha o cartão ou as sementes. */
  sair(): boolean {
    const f = document.querySelector('#ficha-ave');
    if (f) { f.remove(); return true; }
    if (this.pulo.on) { if (this.pulo.fase !== 'volta') this.acabaPulo(); return true; }
    if (this.escolhe >= 0) { this.escolhe = -1; this.m.bandeja(); return true; }
    return false;
  }

  /* ---------- a cada quadro ---------- */
  private voa(o: THREE.Object3D, de: THREE.Vector3, ate: THREE.Vector3, dura: number, alto: number, gira: number, fim?: () => void): void { o.position.copy(de); this.voos.push({ o, de: de.clone(), ate, t: 0, dura, alto, gira, fim }); }
  private dito = new Set<string>();
  /** Fala; com `uma`, só na primeira vez desta visita ao jogo. */
  private fala(id: string, uma?: string): void { if (uma) { if (this.dito.has(uma)) return; this.dito.add(uma); } this.m.fala(id); }
  passo(dt: number): void {
    if (!this.aqui) return;
    const { m } = this, { e } = m;
    this.t += dt;
    if ((this.olhaTempo -= dt) <= 0) { this.olhaTempo = 0.4; this.passaTempo(true); e.horta.c.forEach((_, i) => this.monta(i, false)); this.poeOvos(); this.pintaBolhas(); }
    if (this.chamou > 0 && (this.chamou -= dt) <= 0 && m.livre() && !m.ocupada()) this.fala(e.horta.c.some((c) => c.f === 3 && c.p) ? 'horta_pronta' : 'horta_oi', 'oi');
    for (const v of [...this.voos]) {
      v.t += dt; const k = Math.min(1, v.t / v.dura);
      v.o.position.lerpVectors(v.de, v.ate, k); v.o.position.y += Math.sin(k * Math.PI) * v.alto; v.o.rotation.y += v.gira * dt; v.o.rotation.x += v.gira * dt * 0.6;
      if (k >= 1) { this.voos.splice(this.voos.indexOf(v), 1); v.fim?.(); }
    }
    this.plantas.forEach((p, i) => { if (!p || this.cresce[i] >= 1) return; const k = this.cresce[i] = Math.min(1, this.cresce[i] + dt * 1.9), q = 1 + Math.sin(k * Math.PI * 2.4) * 0.22 * (1 - k); p.scale.set(2 - q, k < 0.18 && this.cresce[i] < 0.18 ? q * (k / 0.18) : q, 2 - q); if (k >= 1) p.scale.setScalar(1); });
    this.terra.forEach((o, i) => { const c = e.horta.c[i], q = this.aberto(i) && c.p && (c.r || (this.rega_?.i === i && this.rega_.t > 0.7)) ? 0.62 : 0, mt = o.material as THREE.MeshStandardMaterial; mt.opacity += (q - mt.opacity) * Math.min(1, dt * 3); o.visible = mt.opacity > 0.01; });
    if (this.balancaCesta > 0) { this.balancaCesta = Math.max(0, this.balancaCesta - dt * 2.6); this.cesta.scale.set(0.92 * (1 + Math.sin(this.balancaCesta * 9) * 0.07 * this.balancaCesta), 0.92 * (1 - Math.sin(this.balancaCesta * 9) * 0.1 * this.balancaCesta), 0.92); }
    // o ovinho dá um pulinho de vez em quando, para a criança achar
    this.ovos.forEach((o, i) => { const k = (this.t + i * 0.5) % 2.6; o.position.y = 0.13 + (k < 0.5 ? Math.sin(k * Math.PI * 2) * 0.11 : 0); });
    this.passoRega(dt); this.passoGalinhas(dt); this.passoAve(dt);
    this.lagartas.forEach((l, i) => { if (l) { const q = Math.sin(this.t * 3 + i); l.scale.set(1.25 * (1 + q * 0.09), 1.25 * (1 - q * 0.08), 1.25); } });
    for (const b of [...this.borboletas]) {
      b.t += dt; const g = b.b.g; b.b.bate(b.t);
      g.position.set(b.de.x + Math.sin(b.t * 1.7) * 0.5 * b.lado + b.lado * b.t * 0.34, b.de.y + b.t * 0.42 + Math.sin(b.t * 4) * 0.09, b.de.z - b.t * 0.35); g.rotation.y = Math.sin(b.t * 1.7 + 1) * 0.8;
      if (b.t > 6.5) { solta3D(g); this.borboletas.splice(this.borboletas.indexOf(b), 1); }
    }
    if (this.pulo.on) this.passoPulo(dt);
    this.poeBolhas();
  }
  private passoRega(dt: number): void {
    const q = this.rega_; if (!q) return;
    const { m } = this, r = this.regador, a = this.no(q.i, 0.95).add(v3(-0.5, 0, 0.05)), antes = q.t;
    q.t += dt;
    const vem = macio(q.t / 0.55), vai = macio((q.t - 2.1) / 0.5), tomba = macio((q.t - 0.5) / 0.35) * (1 - macio((q.t - 1.85) / 0.3));
    r.position.lerpVectors(v3(-0.55, 0.7, ELA_Z + 0.6), a, vem - vai); r.rotation.z = -0.82 * tomba; r.scale.setScalar(Math.max(0.01, macio(q.t / 0.25) * (1 - macio((q.t - 2.35) / 0.25))) * 1.05);
    if (antes < 0.75 && q.t >= 0.75) m.som.fx('chuveiro', 0.28, 1.15);
    if (tomba > 0.7) for (let k = 0; k < 2; k++) m.solta('agua', r.localToWorld(v3(0.5, 0.38, sorte(-0.05, 0.05))), v3(sorte(0.05, 0.55), sorte(-0.7, -0.2), sorte(-0.22, 0.22)), 0.55, 0.035);
    if (antes < 1.9 && q.t >= 1.9) { this.regou(q.i); this.cresce[q.i] = 0.45; m.som.faz('brilho', 0.5); this.pintaBolhas(); }
    if (q.t > 2.6) { this.rega_ = null; r.visible = false; }
  }
  private passoGalinhas(dt: number): void {
    for (const g of this.galinhas) {
      g.t -= dt; g.fase += dt; const p = g.g.position, d = g.alvo.clone().sub(p), l = d.length();
      if (g.pulo > 0) { g.pulo = Math.max(0, g.pulo - dt * 2); g.corpo.position.y = Math.abs(Math.sin(g.pulo * Math.PI * 2)) * 0.24; } else g.corpo.position.y = 0;
      if (l > 0.04) { p.addScaledVector(d, Math.min(1, (dt * 0.42) / l)); const a = Math.atan2(d.x, d.z); g.g.rotation.y += Math.atan2(Math.sin(a - g.g.rotation.y), Math.cos(a - g.g.rotation.y)) * Math.min(1, dt * 6); g.corpo.rotation.z = Math.sin(g.fase * 11) * 0.06; g.cabeca.position.z = 0.17 + Math.sin(g.fase * 11) * 0.02; g.cabeca.rotation.x = 0; }
      else { g.corpo.rotation.z *= 0.9; const c = g.cisca > 0 ? Math.abs(Math.sin(g.fase * 7)) : 0; g.cabeca.rotation.x = c * 0.7; g.corpo.rotation.x = c * 0.42; g.cisca -= dt; }
      if (g.t <= 0) { if (l <= 0.04 && Math.random() < 0.55) { g.cisca = sorte(0.9, 1.7); g.t = g.cisca + sorte(0.2, 1); } else { g.alvo.set(sorte(-1.95, -0.95), 0, sorte(-0.4, 0.3)); g.t = sorte(2.5, 5); g.corpo.rotation.x = 0; } }
    }
  }
  private passoAve(dt: number): void {
    const { m } = this;
    if (this.espera > 0 && (this.espera -= dt) <= 0) { this.espera = -1; this.vem(); }
    const q = this.visita; if (!q) return;
    const { g } = q.v, pouso = COMEDOURO.clone().add(v3(-0.05, ALTO_COMEDOURO + 0.012, 0.12));
    q.t += dt;
    if (q.fase === 'vem') {
      const k = Math.min(1, q.t / 1.7), s = macio(k); g.position.lerpVectors(v3(3.4, 4.2, -1.5), pouso, s); g.position.y += Math.sin(k * Math.PI) * 0.35; g.rotation.y = -1.25 * (1 - s) - 0.25; q.v.bate(q.t, q.a.id === 'beijaflor' ? 44 : 19);
      if (k >= 1) { q.fase = 'fica'; q.t = 0; q.v.bate(0, 0); this.canta(q.a); if (q.nova) this.ui.querySelector('#b-ave')!.classList.add('on'); }
    } else if (q.fase === 'fica') {
      const beija = q.a.id === 'beijaflor';
      if (beija) { g.position.copy(pouso).add(v3(Math.sin(q.t * 2) * 0.06, 0.12 + Math.sin(q.t * 5) * 0.03, 0)); q.v.bate(q.t, 46); }
      else { const c = q.t % 3.4, bica = c > 1.2 && c < 2.2 ? Math.abs(Math.sin((c - 1.2) * Math.PI * 3)) : 0; q.v.cabeca.rotation.x = bica * 0.8; g.rotation.x = bica * 0.5; q.v.cabeca.rotation.y = c < 1.1 ? Math.sin(q.t * 2.2) * 0.5 : 0; g.position.y = pouso.y + (c > 2.7 && c < 3 ? Math.sin(((c - 2.7) / 0.3) * Math.PI) * 0.07 : 0); }
      if ((q.canta -= dt) <= 0) { q.canta = sorte(3.4, 5.5); if (q.t > 1.5) this.canta(q.a); }
      // ninguém viu: ela avisa antes de ele ir embora
      if (q.nova && !q.vista && q.t > 9 && q.t - dt <= 9) this.fala('horta_toca');
      if (q.t > (q.nova && !q.vista ? 20 : 11) && !document.querySelector('#ficha-ave')) { q.fase = 'vai'; q.t = 0; this.graos.visible = false; this.ui.querySelector('#b-ave')!.classList.remove('on'); m.som.fx('vupt2', 0.25, 1.2); }
    } else {
      const k = Math.min(1, q.t / 1.8); g.position.lerpVectors(pouso, v3(-3.2, 5, -2.5), k * k); g.rotation.set(0, -1.1, 0); q.v.cabeca.rotation.set(0, 0, 0); q.v.bate(q.t, 19);
      if (k >= 1) { solta3D(g); this.visita = null; }
    }
  }
  private pintaBolhas(): void {
    const { e, fotos } = this.m, t = this.agora;
    this.bolhas.forEach((b, i) => {
      const q = this.pede(i), c = e.horta.c[i], chave = q === 'espera' ? '' : q;
      b.setAttribute('aria-label', { tranca: `Canteiro do nível ${ABRE[i]}`, semente: 'Plantar', lagarta: 'Tirar a lagartinha', colhe: 'Colher', agua: 'Regar', espera: 'Está crescendo' }[q]);
      if (q === 'espera') { const f = planta(c.p)!.fase; b.style.setProperty('--k', `${Math.round(Math.min(1, Math.max(0, 1 - (c.r - t) / f)) * 100)}%`); }
      if (b.dataset.q === q) return;
      b.dataset.q = q; b.classList.toggle('quer', !!chave && q !== 'tranca');
      const img = b.querySelector('img')!, f = { semente: '', lagarta: 'h_lagarta', colhe: 'h_cesta', agua: 'h_regador', espera: '', tranca: '' }[q];
      img.hidden = !f; if (f) img.src = fotos[f] ?? '';
      b.querySelector('b')!.textContent = q === 'tranca' ? `Nível ${ABRE[i]}` : q === 'semente' ? '+' : '';
    });
  }
  private ponto = v3();
  private poeBolhas(): void {
    const { l, a } = this.m.tela(), borda = Math.max(0, (l - 560) / 2), some = this.pulo.on || !!this.rega_ || document.body.classList.contains('conversando');
    this.ui.classList.toggle('some', some);
    if (some) return;
    const poe = (el: HTMLElement, p: THREE.Vector3) => { this.ponto.copy(p).project(this.m.cam); el.style.transform = `translate(${(((this.ponto.x + 1) / 2) * l - borda).toFixed(1)}px, ${(((1 - this.ponto.y) / 2) * a).toFixed(1)}px) translate(-50%, -50%)`; };
    this.bolhas.forEach((b, i) => { const p = this.pede(i); poe(b, p === 'semente' ? this.no(i, 0.2) : this.no(i, 0.12).add(v3(0, 0, 0.3))); });
    if (this.visita) poe(this.ui.querySelector<HTMLElement>('#b-ave')!, this.visita.v.g.position.clone().add(v3(0, 0.75 * this.visita.a.tam, 0)));
  }
  /** Para os testes. */
  get visitante(): string { return this.visita?.fase === 'fica' ? this.visita.a.id : ''; }
  forca(id: string): void { const a = ave(id); if (a && !this.visita) { this.espera = -1; this.vem(a); } }
  get altura(): number { return this.pulo.h; }
  get estrelasPegas(): number { return this.pulo.pegou; }
  get noAr(): string { return this.pulo.on ? this.pulo.fase : ''; }
}
