/** Festas e clima dentro do jogo: enfeites, ar, luz, presente e reação ao toque. */
import * as THREE from 'three';
import './festas.css';
import type { Capivara } from '../capivara';
import type { Cenario, Lugar } from '../cenarios';
import { climaNaParede } from '../casinha/cores';
import type { Estado, Parte } from '../dados';
import type { Som } from '../som';
import { ar, type Vao, type Voa } from './ar';
import { Ceu, type Luz } from './ceu';
import { LUZES, Nublado, arteClima, chuva, guardaChuva, paredeClima, vidroCeu, vidroMolhado, type CeuNaJanela } from './clima';
import { anoNovo, boina, chapeuFesta, chapeuPalha, coroaLirios, criancas, helice, maes, pais, pascoa, saoJoao, tiaraCoracoes } from './conjuntos';
import { natal, pecaNatal, PRESENTES_NATAL, tiaraNatal } from './natal';
import { Noel } from './noel';
import { Obra, alegria, laco, medeHalo, solta3D, tempo } from './obra';
import { PACOTES, arruma, type Conjunto } from './pecas';
import { painelTemas } from './painel';
import { Passante } from './passantes';
import { Presentes } from './presentes';
import { eMundo, type Mundo as NomeMundo } from '../mundos/lista';
import { astro, cores, pinta, vai, type Agora } from '../estacao';
import { Ambiente, FALA, LONGE, arcoNoCeu, LUZ_MUNDO, SOM, TINTA, arteMundo, paredeMundo, passanteDo, veu } from '../mundos/mundos';
import { CLIMAS, escolha, festaAtual, tema, type Clima, type Festa } from './temas';

export interface Mundo {
  cena: THREE.Scene; tela: HTMLCanvasElement; cenarios: Record<Lugar, Cenario>; capi: Capivara; e: Estado; som: Som; sol: THREE.DirectionalLight; ceu: THREE.HemisphereLight; fotos: Record<string, string>;
  fala(id: string, quem?: 'noel'): Promise<number>; camera(): THREE.PerspectiveCamera; brilhos(n: number): void; faisca(p: THREE.Vector3): void; veste(): void; salva(): void; bandeja(): void; fecha(): void; leve(): boolean; ocupado(): boolean;
  /** O mundo da casa em que ela mora (neve, mar, espaço), se for um deles. */ lar(): NomeMundo | ''; /** A casinha na colina do quintal pode aparecer? */ colina(sim: boolean): void;
  /** A hora e o tempo lá fora; `null` quando ela não está jogando de verdade (menu, filme). */ tempo(): Agora | null;
  /** Presente aberto hoje? E marca o que abriu. */
  feito(id: string): boolean; umaVez(id: string): boolean; /** As luzes das casas da cidade (0 a 1). */ acende(k: number): void; ganhaMoedas(n: number): void; ganhaComida(id: string): void; surpresa(p: THREE.Vector3, foto: string, texto: string): void;
}
interface Kit { enfeita(o: Obra, l: Lugar): void; peca(o: Obra): void; roupa(o: Obra): void; voa: Voa; fora: Voa; ceu?: Voa; luz?: Luz; janela?: number; canta: number[][];
  /** Quantos presentes que abrem há em cada lugar (sem isto, os do `arruma`). */
  presentes?: Partial<Record<Lugar, number>> }

const [G3, A3, B3, C4, D4, E4, F4] = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46];
const NOITE: Luz = { topo: 0x18245c, base: 0x7a74b8, estrelas: 1, sol: 0xcfd2ff, forca: 0.66, ar: 0xb4b8ff, arForca: 1.25 };
/** O retrato do tema: a cena de um lado, a peça de chão do outro e a capivara no meio. */
const retrato = (c: Conjunto, x = 0.85, t = 0.92) => (o: Obra) => { o.em(x, 0, -1.0, () => c.cena(o), -0.16, t); o.em(-1.35, 0, -0.5, () => c.chao(o), 0.2, 1); };
const oitava = (l: number[][]) => l.map((n) => n.map((f) => f * 2));
const KITS: Record<Festa, Kit> = {
  anonovo: { enfeita: arruma(anoNovo), peca: retrato(anoNovo, 1.05), roupa: chapeuFesta, voa: 'confete', fora: 'confete', ceu: 'fogos', luz: NOITE, janela: 0x5a6bc0,
    // Valsa da despedida (tradicional)
    canta: oitava([[G3, C4, C4, C4, E4], [D4, C4, D4, E4], [C4, C4, E4, G3 * 2], [A3 * 2, G3 * 2, E4]]) },
  pascoa: { enfeita: arruma(pascoa), peca: retrato(pascoa, 0.95), roupa: coroaLirios, voa: 'petala', fora: 'petala', ceu: 'borboleta', luz: { topo: 0x7cc0ee, base: 0xffedc9, estrelas: 0, sol: 0xfff0cf, forca: 1, ar: 0xfff6e6, arForca: 1.05 },
    // Hino à alegria (Beethoven)
    canta: oitava([[E4, E4, F4, G3 * 2], [G3 * 2, F4, E4, D4], [C4, C4, D4, E4], [E4, D4, D4]]) },
  maes: { enfeita: arruma(maes), peca: retrato(maes, 0.95), roupa: tiaraCoracoes, voa: 'coracao', fora: 'coracao', ceu: 'petala',
    // Cantiga de ninar (Brahms)
    canta: oitava([[E4, E4, G3 * 2], [E4, E4, G3 * 2], [E4, G3 * 2, C4 * 2, B3 * 2], [A3 * 2, A3 * 2, G3 * 2]]) },
  saojoao: { enfeita: arruma(saoJoao), peca: retrato(saoJoao, 0.95), roupa: chapeuPalha, voa: 'estrelinha', fora: 'faisca', luz: { ...NOITE, base: 0xc98a78, sol: 0xffd9b0, forca: 0.72, ar: 0xe6b8c8 }, janela: 0x5a5aa8,
    canta: oitava([[G3, C4, E4, C4], [D4, F4, E4], [G3 * 2, E4, C4], [D4, B3, C4]]) },
  pais: { enfeita: arruma(pais), peca: retrato(pais, 1.0, 0.86), roupa: boina, voa: 'aviao', fora: 'aviao',
    // Frei João (tradicional)
    canta: oitava([[C4, D4, E4, C4], [C4, D4, E4, C4], [E4, F4, G3 * 2], [E4, F4, G3 * 2]]) },
  criancas: { enfeita: arruma(criancas), peca: retrato(criancas, 1.0, 0.86), roupa: helice, voa: 'bolha', fora: 'bolha',
    // Brilha, brilha, estrelinha (tradicional)
    canta: oitava([[C4, C4, G3 * 2, G3 * 2], [A3 * 2, A3 * 2, G3 * 2], [F4, F4, E4, E4], [D4, D4, C4]]) },
  natal: {
    enfeita: natal, presentes: PRESENTES_NATAL, peca: pecaNatal, roupa: tiaraNatal, voa: 'poeira', fora: 'poeira', luz: { topo: 0x16255f, base: 0x6f7fc4, estrelas: 1, sol: 0xc3cdff, forca: 0.62, ar: 0xa9b6ff, arForca: 1.25 }, janela: 0x5a6bc0,
    // Noite Feliz (Franz Gruber, 1818), um pedacinho a cada toque
    canta: [[G3, A3, G3, E4 / 2], [G3, A3, G3, E4 / 2], [D4, D4, B3], [C4, C4, G3], [A3, A3, C4, B3, A3], [G3, A3, G3, E4 / 2], [D4, D4, F4, D4, B3], [C4, E4]].map((l) => l.map((f) => f * 2)),
  },
};
/** Datas que já têm logo própria em public/arte/logo_<id>.webp. */
const LOGOS: Festa[] = ['natal'];
/** A logo recortada de hoje, para pôr em cima do céu: a da festa, se tiver, ou a de sempre. */
export const logoDeHoje = (): string => { const f = festaAtual(); return `./arte/logo${f && LOGOS.includes(f) ? `_${f}` : ''}_solta.webp`; };
// a tela de carregar já chega no clima da festa
{
  const [t, a] = [tema(festaAtual()), document.querySelector<HTMLElement>('#abrindo')];
  if (t && a) {
    a.querySelector('p')!.firstChild!.textContent = `${t.frase} `;
    const f = new Image();
    f.onload = () => { a.querySelector('img')!.replaceWith(f); a.classList.add('festa', t.id); };
    f.alt = 'Capibara';
    if (LOGOS.includes(t.id)) f.src = `./arte/logo_${t.id}.webp`;
  }
}
const FORA = (l: Lugar) => l === 'quintal' || l === 'horta' || l === 'vila' || l === 'parque' || l === 'academia' || l === 'praia';
const VAO = (l: Lugar): Vao => (l === 'quintal' || l === 'horta' || l === 'parque' || l === 'academia' || l === 'praia' ? [3.6, 0, 6.2, -7, 1.6] : l === 'vila' ? [4.4, 0, 5.4, -7, 3] : [1.9, 0.1, 4.2, -2.4, 1]);

const guardaChuva2 = (o: Obra, l: Lugar) => (l === 'quintal' ? o.em(1.95, 0.5, -1.2, () => guardaChuva(o, 1.05), 0.3, 1, 0.5, 0.75) : l === 'parque' ? o.em(2.7, 0.62, -1.9, () => guardaChuva(o, 1.3), 0.3, 1, 0.5, 0.75) : o.em(-0.75, 0.16, 1.5, () => guardaChuva(o, 0.42), 0.4, 1, 0.5, 0.75));
/** Roupas de presente (`festa_...`), feitas aqui e vestidas como as outras. */
export function roupaFesta(id: string): THREE.Object3D {
  const o = new Obra();
  KITS[id.slice(6) as Festa]?.roupa(o);
  return o.fecha();
}

const TEMPO = { chuva: 'chuva', nublado: 'nuvens', neve: 'neve', sol: 'normal', limpo: 'normal' } as const;
const EM_CASA: Lugar[] = ['cozinha', 'banho', 'quarto', 'quintal'];

export class Festas {
  private lugar: Lugar = 'cozinha';
  private festa: Festa | '' = festaAtual();
  private prontos = new Map<Lugar, THREE.Object3D>();
  private climas = new Map<Lugar, THREE.Object3D>();
  private nublados = new Map<Lugar, Nublado>();
  private nuvens: Nublado | null = null;
  private claro = { value: new THREE.Color(1, 1, 1) };
  private chove = '';
  private papel: THREE.Texture | null = null;
  private ceu = new Ceu();
  private caixa: { g: THREE.Group; tampa: THREE.Object3D; t: number } | null = null;
  private nota = 0;
  private sol = new THREE.Color();
  private arCor = new THREE.Color();
  private vidro: THREE.MeshBasicMaterial | null = null;
  private corVidro = new THREE.Color(0xffffff);
  private parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private presentes: Presentes;
  private noel: Noel | null = null;
  /** Nas outras festas, quem cruza o céu. */
  private passante: Passante | null = null;
  /** Segundos até ele passar de novo. */
  private esperaNoel = 0;
  private viuNoel = false;

  constructor(private m: Mundo) {
    m.cena.add(this.ceu.malha);
    this.presentes = new Presentes({
      aberto: (id) => m.feito(id), abre: (id) => m.umaVez(id), moedas: (n) => m.ganhaMoedas(n), comida: (id) => m.ganhaComida(id), faisca: (p) => m.faisca(p),
      mostra: (p, o) => m.surpresa(p, o.foto, o.texto),
      todos: () => setTimeout(() => { m.som.festa(); m.brilhos(22); m.capi.agir('comemora'); void m.fala(`f_${this.festa}`); }, 1500),
    }, this.parado);
  }

  /** Tem festa montada nos cômodos. */
  get enfeitada(): boolean { return !!this.kit; }
  private get kit(): Kit | undefined { return this.festa ? KITS[this.festa] : undefined; }
  /** O que a criança escolheu no painel ou, no normal, o tempo que faz hoje. */
  private get clima(): Clima { return this.doLar || (this.natural ? TEMPO[this.agora!.tempo] : escolha.clima); }
  /** Em casa, o mundo é o do lugar onde ela mora. */
  private get doLar(): NomeMundo | '' { return this.agora && escolha.clima === 'normal' && EM_CASA.includes(this.lugar) ? this.m.lar() : ''; }
  /** O céu segue o relógio dela (nenhum mundo escolhido no painel). */
  private get natural(): boolean { return escolha.clima === 'normal' && !!this.agora && !(this.lugar === 'quintal' && this.doLar && this.doLar !== 'neve'); }
  private agora: Agora | null = null;
  /** As cores de agora e as que estão chegando. */
  private cor = cores();
  private alvo = cores();
  private dir = new THREE.Vector3(0, 1, 0);
  private olhaTempo = 0;
  /** O que está montado lá fora: mudou, monta de novo. */
  private montado = '';
  get nevando(): boolean { return this.clima === 'neve'; }
  get chovendo(): boolean { return this.clima === 'chuva'; }
  private get chaveTempo(): string { return escolha.clima === 'normal' && this.agora ? `${TEMPO[this.agora.tempo]}|${this.agora.arco}|${this.m.lar()}` : ''; }
  /** Arca, espaço, mar ou neve: o ambiente inteiro muda. */
  private get mundo(): NomeMundo | '' { return eMundo(this.clima) ? this.clima : ''; }
  private mundos = new Map<Lugar, Ambiente>();
  private get luz(): Luz | null {
    if (this.folga || this.natural) return null;
    const f = FORA(this.lugar);
    if (this.clima !== 'normal') return (eMundo(this.clima) ? LUZ_MUNDO[this.clima] : LUZES[this.clima])[f ? 'fora' : 'casa'];
    return f ? (this.kit?.luz ?? null) : null;
  }

  /** Chamado toda vez que ela chega num lugar. */
  chega(l: Lugar): void {
    this.lugar = l;
    if (l === 'quintal') this.m.colina(!this.kit && !eMundo(escolha.clima));
    this.folga = false;
    this.agora = this.m.tempo();
    if (this.montado !== this.chaveTempo) { this.limpaClima(); this.montado = this.chaveTempo; }
    this.monta(l);
    this.nubla(l);
    this.presentes.chega(l);
    this.noel?.para();
    // feito já na chegada (atrás da tela de carregar), para não engasgar quando ele aparecer
    if (FORA(l) && (this.festa || this.mundo) && this.festa !== 'natal' && !this.parado && !this.passante) { this.passante = this.festa ? new Passante(this.festa, (p) => this.m.faisca(p)) : passanteDo(this.mundo as NomeMundo, (p) => this.m.faisca(p)); this.m.cena.add(this.passante.g); }
    this.passante?.para();
    this.esperaNoel = FORA(l) ? 3 : 9;
    const { cena, sol, cenarios } = this.m;
    this.ceu.pinta(FORA(l) ? this.luz : null);
    this.sol.set(this.luz?.sol ?? 0xfff1dc);
    sol.color.copy(this.sol);
    this.arCor.set(this.luz?.ar ?? 0xffffff);
    if (this.luz) {
      cena.background = new THREE.Color(this.luz.base);
      if (!FORA(l) && escolha.clima === 'chuva') cena.fog = new THREE.Fog(0x7a5fc0, 5, 30);
      cena.fog?.color.set(FORA(l) ? this.luz.base : 0x7a5fc0);
    }
    this.abreJanela(l);
    if (this.natural) { this.olhaTempo = 0.5; this.miraCores(); vai(this.cor, this.alvo, 1); this.poeCores(); }
    else if (this.rojoes) this.rojoes.visible = true;
    this.vidro = ((cenarios[l].grupo.getObjectByName('vidro') as THREE.Mesh | undefined)?.material as THREE.MeshBasicMaterial) ?? null;
    if (!this.natural) this.corVidro.set(this.clima === 'normal' ? (this.kit?.janela ?? 0xffffff) : 0xffffff);
    if (this.vidro) this.vidro.color.copy(this.corVidro);
    this.oferece();
  }
  /** Nos joguinhos é sempre dia claro, sem festa nem chuva; ao voltar, `chega` acende tudo de novo. */
  descansa(): void { this.folga = true; this.noel?.para(); this.passante?.para(); this.ceu.pinta(null); this.sol.set(0xfff1dc); this.m.sol.color.copy(this.sol); this.arCor.set(0xffffff); }
  private folga = false;
  /** O céu da hora na janela deste cômodo. */
  private ceuJanela: CeuNaJanela | null = null;
  private janelas = new Map<Lugar, CeuNaJanela>();
  private abreJanela(l: Lugar): void {
    const v = this.m.cenarios[l].grupo.getObjectByName('vidro') as THREE.Mesh | undefined;
    if (!FORA(l) && v && !this.janelas.has(l)) { const j = vidroCeu(v); v.parent!.add(j.malha); this.janelas.set(l, j); }
    this.ceuJanela = this.janelas.get(l) ?? null;
    // na chuva e na neve a janela já é outra
    if (this.ceuJanela && !(this.natural && !['chuva', 'neve', 'mar', 'espaco'].includes(this.clima))) { this.ceuJanela.malha.visible = false; this.ceuJanela = null; }
  }
  /** Os rojões do Ano Novo: só de noite. */
  private rojoes: THREE.Object3D | null = null;
  private miraCores(): void {
    const a = this.agora!, f = FORA(this.lugar);
    pinta(this.alvo, a, f, this.m.cenarios[this.lugar].ceu, f ? this.kit?.luz : null);
    // numa festa a janela de noite tem a cor dela
    if (this.kit?.janela !== undefined && a.h > 18) this.alvo.janela.lerp(new THREE.Color(this.kit.janela), Math.min(1, (a.h - 18) / 0.8));
    if (this.rojoes) this.rojoes.visible = a.h > 18.2 || a.h < 5;
  }
  /** Passa as cores para o céu, a névoa, o sol e a janela. */
  private poeCores(): void {
    const { cena, sol, cenarios } = this.m, c = this.cor, f = FORA(this.lugar), a = this.agora!;
    this.sol.copy(c.sol); sol.color.copy(c.sol); this.arCor.copy(c.ar); this.corVidro.copy(c.janela);
    if (this.lugar === 'vila') this.m.acende(THREE.MathUtils.smoothstep(1 - c.claro, 0.2, 0.62));
    if (!f) { this.ceuJanela?.poe(c.topo, c.base, c.estrelas, c.claro); return; }
    const { lua, vale } = astro(a, this.dir);
    this.ceu.dia(c.topo, c.base, c.estrelas, this.dir, lua, vale);
    (cena.background as THREE.Color | null)?.set?.(c.base);
    cena.fog?.color.copy(c.base);
    const pano = cenarios[this.lugar].grupo.getObjectByName('ceu') as THREE.Mesh | undefined; // na praia o céu é pintado num pano
    if (pano) { const m = pano.material as THREE.MeshBasicMaterial; m.transparent = true; m.opacity = THREE.MathUtils.smoothstep(c.claro, 0.72, 1) * (a.tempo === 'chuva' || a.tempo === 'neve' ? 0 : 1); pano.visible = m.opacity > 0.01; }
  }
  /** De meio em meio segundo olha o relógio; as cores chegam devagarinho. */
  private passaTempo(dt: number): void {
    if (this.folga || escolha.clima !== 'normal') return;
    this.olhaTempo -= dt;
    if (this.olhaTempo <= 0) {
      this.olhaTempo = 0.5;
      const era = this.agora, a = this.m.tempo();
      if (!a !== !era) { if (!this.m.ocupado()) this.chega(this.lugar); return; }
      if (!a) return;
      this.agora = a;
      if (this.chaveTempo !== this.montado && !this.m.ocupado() && !document.querySelector('#janela.on, #cortina, #conselho')) this.viraTempo();
      this.miraCores();
    }
    if (!this.natural) return;
    vai(this.cor, this.alvo, 1 - Math.exp(-dt * 0.9));
    this.poeCores();
  }
  /** Começou ou parou de chover, ou de nevar, com ela ali. */
  private viraTempo(): void {
    const monta = () => { this.limpaClima(); this.montado = this.chaveTempo; this.passante?.solta(); this.passante = null; this.nubla(this.lugar); this.abreJanela(this.lugar); };
    // a neve pinta o mundo todo: troca atrás de um véu
    if (FORA(this.lugar) && (this.clima === 'neve' || this.montado.startsWith('neve'))) veu(this.clima === 'neve' ? 0xe8eff7 : this.m.cenarios[this.lugar].ceu, monta); else monta();
  }
  /** Nuvens, chuva, poças e a parede do clima. */
  private nubla(l: Lugar): void {
    const [c, grupo] = [this.clima, this.m.cenarios[l].grupo];
    this.nuvens = this.nublados.get(l) ?? null;
    const natural = this.natural, fora = FORA(l);
    if (natural && fora && this.agora!.arco && !this.climas.has(l)) { const g = new THREE.Group(), [e, y] = LONGE[l] ?? [1, 0], a = arcoNoCeu(6.2); g.name = 'clima'; a.position.set(0.7, 1.4, -19.5); g.add(a); g.scale.setScalar(e); g.position.y = y; grupo.add(g); this.climas.set(l, g); return; }
    if (c === 'normal') return;
    if (natural && !fora && c === 'nuvens') return;
    if (eMundo(c)) {
      if (!fora && !natural) climaNaParede(grupo, { map: (this.papel ??= paredeMundo(c)), tinta: TINTA[c] });
      if (!this.mundos.has(l)) this.mundos.set(l, new Ambiente(c, l, grupo, { leve: this.m.leve(), parado: this.parado, sozinho: !this.kit && !this.doLar && (fora || !natural), calmo: !!this.doLar, claro: this.claro }));
      return;
    }
    if (!fora && !natural) {
      this.papel ??= paredeClima(c);
      climaNaParede(grupo, { map: this.papel, tinta: c === 'chuva' ? 0xab93e6 : 0xe4f2ff });
    }
    if (this.climas.has(l)) return;
    const g = new THREE.Group();
    g.name = 'clima';
    if (c === 'nuvens' || fora) { this.nuvens = new Nublado(l, natural && c === 'chuva' ? 'cinza' : c === 'chuva', natural); this.nublados.set(l, this.nuvens); g.add(this.nuvens.g); }
    if (c === 'chuva') {
      if (FORA(l)) { if (!this.parado) g.add(chuva(l, this.m.leve(), !natural)); if (!natural && !this.kit && l !== 'praia') { const o = new Obra(); guardaChuva2(o, l); g.add(o.fecha()); } }
      const v = grupo.getObjectByName('vidro') as THREE.Mesh | undefined;
      if (v) g.add(vidroMolhado(v, this.claro, !natural));
    }
    grupo.add(g);
    this.climas.set(l, g);
  }
  private limpaClima(): void {
    this.mundos.forEach((a) => a.solta());
    this.mundos.clear();
    this.nublados.forEach((n) => n.solta());
    for (const g of this.climas.values()) { g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m as THREE.InstancedMesh).isInstancedMesh && m.parent !== null && m.geometry.type !== 'PlaneGeometry') m.geometry.dispose(); }); }
    if (this.papel) for (const l of ['cozinha', 'banho', 'quarto', 'igreja', 'escola', 'mercado', 'atelie'] as Lugar[]) climaNaParede(this.m.cenarios[l].grupo);
    this.papel?.dispose();
    this.papel = null;
    this.climas.clear();
    this.nublados.clear();
    this.nuvens = null;
  }
  private monta(l: Lugar): void {
    const k = this.kit;
    if (!k || this.prontos.has(l)) return;
    const o = new Obra();
    o.soltos = [];
    k.enfeita(o, l);
    const soltos = o.soltos;
    const g = o.fecha();
    g.name = 'festa';
    const n = Object.entries(k.presentes ?? PACOTES);
    this.presentes.total = n.reduce((a, [, q]) => a + q, 0);
    this.presentes.monta(this.festa, l, soltos, g, n.slice(0, n.findIndex(([x]) => x === l)).reduce((a, [, q]) => a + q, 0));
    if (!this.parado) g.add(ar(FORA(l) ? k.fora : k.voa, VAO(l), this.m.leve(), FORA(l) ? 1.7 : 1));
    if (!this.parado && k.ceu && (l === 'quintal' || (l === 'vila' && k.ceu !== 'fogos'))) { const a = ar(k.ceu, l === 'vila' ? [3, 0.6, 2.6, -5, 2] : k.ceu === 'fogos' ? [3.4, 4.6, 6.8, -13, -10] : [2.4, 0.9, 3.4, -5, 0.4], this.m.leve(), k.ceu === 'fogos' ? 0.95 : 1.4); g.add(a); if (k.ceu === 'fogos') this.rojoes = a; }
    this.m.cenarios[l].grupo.add(g);
    this.prontos.set(l, g);
  }
  /** O que ela diz ao encontrar a criança num dia de festa. */
  saudacao(): string { return this.kit ? `f_${this.festa}` : 'saudade'; }
  painel(): void {
    const antes = this.festa;
    let era = escolha.clima;
    const comecou = era;
    const troca = () => { this.troca(); this.ceuDeSempre(); this.chega(this.lugar); };
    painelTemas({ prontas: [...Object.keys(KITS), ...CLIMAS.map((c) => c.id)], som: this.m.som, mudou: () => { const c = escolha.clima; if (c !== era && (eMundo(c) || eMundo(era))) veu(eMundo(c) ? LUZ_MUNDO[c][FORA(this.lugar) ? 'fora' : 'casa'].base : this.m.cenarios[this.lugar].ceu, troca); else troca(); era = c; }, fecha: () => { this.m.fecha(); if (this.kit && this.festa !== antes) void this.m.fala(this.saudacao()); else if (this.mundo && this.mundo !== comecou) void this.m.fala(FALA[this.mundo]); } });
  }
  /** Só para gerar public/arte/festa_*.webp. */
  arteClima(c: Clima): THREE.Object3D { return eMundo(c) ? arteMundo(c) : arteClima(c); }
  arte(id: Festa): THREE.Object3D { const o = new Obra(); KITS[id]!.peca(o); return o.fecha(); }
  /** O céu volta ao normal antes de o tema novo pintar o dele. */
  private ceuDeSempre(): void {
    const { cena, cenarios } = this.m, c = cenarios[this.lugar].ceu;
    cena.background = new THREE.Color(c);
    if (FORA(this.lugar)) cena.fog?.color.set(c); else cena.fog = null;
  }
  /** Muda alguma coisa por baixo do tempo e do mundo (ela mudou de casa) e monta tudo de novo na próxima chegada. */
  porBaixo(muda: () => void): void { this.limpaClima(); this.montado = '?'; muda(); }
  /** Troca o tema na hora, sem recarregar. */
  troca(): void {
    this.festa = festaAtual();
    this.limpaClima();
    this.montado = '?';
    this.rojoes = null;
    for (const g of this.prontos.values()) solta3D(g);
    this.prontos.clear();
    this.presentes.limpa();
    this.passante?.solta();
    this.passante = null;
    this.viuNoel = false;
    if (this.caixa) { solta3D(this.caixa.g); this.caixa = null; }
    this.nota = 0;
  }

  passo(dt: number): void {
    tempo.value = (tempo.value + (this.parado ? 0 : dt)) % 3600;
    alegria.value = Math.max(0, alegria.value - dt * 0.8);
    medeHalo(this.m.tela.height);
    this.passaTempo(dt);
    const { sol, ceu } = this.m;
    if (this.natural && !this.folga) {
      // a cidade se vê de cima, sem céu: é o chão que escurece, e os postes aparecem
      const n = this.lugar === 'vila' ? THREE.MathUtils.smoothstep(1 - this.cor.claro, 0.25, 0.78) : 0;
      sol.intensity *= this.cor.forca * (1 - 0.62 * n); ceu.intensity *= this.cor.arForca * (1 - 0.3 * n); ceu.color.multiply(this.arCor); this.m.cena.environmentIntensity *= 1 - 0.55 * n;
    }
    else if (this.luz) { sol.intensity *= this.luz.forca; ceu.intensity *= this.luz.arForca; ceu.color.multiply(this.arCor); }
    if (this.vidro) { if (this.lugar === 'quarto') this.vidro.color.multiply(this.corVidro); else if (this.natural) this.vidro.color.copy(this.corVidro); this.claro.value.copy(this.vidro.color); }
    this.nuvens?.passo();
    this.mundos.get(this.lugar)?.passo();
    // a chuva se ouve de longe dentro de casa (no banho quem canta é o chuveirinho)
    const som = this.clima === 'chuva' && this.lugar !== 'banho' && !this.m.ocupado() ? (FORA(this.lugar) ? 'fora' : 'casa') : '';
    if (som !== this.chove) { this.m.som.continuo('chuva', false, 0, 1, 0.8); this.chove = som; }
    if (som) this.m.som.continuo('chuva', true, som === 'fora' ? 0.5 : 0.2, 1, 1.5);
    this.presentes.passo(dt, this.lugar);
    this.passaNoel(dt);
    const c = this.caixa;
    if (c) {
      c.t += dt;
      // a caixinha dá uns pulinhos para chamar
      const k = (c.t % 2.6) / 0.75, y = k < 1 && !this.parado ? Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) : 0;
      c.g.position.y = y * 0.2;
      c.tampa.position.y = y * 0.05;
      c.tampa.rotation.z = Math.sin(k * 18) * 0.12 * y;
      c.g.visible = !this.m.ocupado();
    }
  }

  /** Papai Noel cruza o céu do quintal e da cidade, e lá longe pela janela dos cômodos. */
  private passaNoel(dt: number): void {
    if (this.festa !== 'natal' || this.parado) { this.noel?.para(); this.passaAlguem(dt); return; }
    const m = this.m;
    this.trazNoel();
    if (this.noel!.passando) { if (m.ocupado()) this.noel!.para(); else this.noel!.passo(dt, m.camera()); return; }
    if (m.ocupado() || document.querySelector('#janela.on, #cortina') || !(FORA(this.lugar) || this.vidro)) return;
    this.esperaNoel -= dt;
    if (this.esperaNoel > 0) return;
    this.esperaNoel = 34;
    m.som.fx('guizos', FORA(this.lugar) ? 0.55 : 0.25);
    this.noel!.sai(FORA(this.lugar) ? { modo: 'fora', alto: this.lugar === 'vila' ? -0.2 : 0.46, sobe: this.lugar === 'vila' ? 0.02 : 0.08 } : { modo: 'janela', v: this.m.cenarios[this.lugar].grupo.getObjectByName('vidro') as THREE.Mesh });
    if (FORA(this.lugar) && !this.viuNoel && !m.capi.ocupada) { this.viuNoel = true; void m.fala('noel'); m.capi.agir('palmas'); }
  }
  /** Fora de casa, nas outras festas: a estrela, a pombinha, os passarinhos, o balão ou o aviãozinho. */
  private passaAlguem(dt: number): void {
    const [m, f] = [this.m, this.festa];
    if (!(f || this.mundo) || !this.passante || !FORA(this.lugar)) return;
    const livre = !m.ocupado() && !document.querySelector('#janela.on, #cortina');
    if (this.passante.passando) { if (livre) this.passante.passo(dt, m.camera()); else this.passante.para(); return; }
    if (!livre) return;
    this.esperaNoel -= dt;
    if (this.esperaNoel > 0) return;
    this.esperaNoel = 26;
    this.passante.sai(this.lugar === 'vila' ? (f ? -0.2 : -0.08) : 0.44, this.lugar === 'vila' && !f ? 0.6 : 1); // na cidade, os bichos dos mundos passam menores, por cima das casas
    if (this.kit) this.kit.canta[0].slice(0, 4).forEach((n, i) => setTimeout(() => m.som.sino(n), i * 260)); else m.som.fx(SOM[this.mundo as NomeMundo], 0.3);
    if (!this.viuNoel && !m.capi.ocupada) { this.viuNoel = true; m.capi.agir('palmas'); }
  }
  private tocaPassante(raio: THREE.Raycaster): boolean {
    if (!FORA(this.lugar) || !this.passante?.toca(raio.ray)) return false;
    const p = this.passante.g.position.clone();
    for (let i = 0; i < 9; i++) this.m.faisca(p);
    this.m.som.brilho();
    if (!this.festa) { if (this.m.umaVez(`passa_${this.mundo}`)) { this.m.ganhaMoedas(3); this.m.surpresa(p, '', '3 moedas!'); if (!this.m.capi.ocupada) this.m.capi.agir('comemora'); } void this.m.fala(`${FALA[this.mundo as NomeMundo]}2`); return true; }
    if (this.m.umaVez(`passa_${this.festa}`)) { this.m.ganhaMoedas(5); this.m.surpresa(p, '', '5 moedas!'); if (!this.m.capi.ocupada) this.m.capi.agir('comemora'); }
    void this.m.fala(`f_${this.festa}`);
    return true;
  }
  /** No filme de abertura ele cruza o céu durante o passeio de carro. */
  noFilme(b: number, dt: number, cam: THREE.PerspectiveCamera): void {
    if (this.festa !== 'natal' || this.parado) return;
    const n = this.trazNoel();
    const k = (b - 15.4) / 8;
    if (k <= 0 || k >= 1) { n.g.visible = false; this.guizoFilme = false; return; }
    if (dt && !this.guizoFilme) { this.guizoFilme = true; this.m.som.fx('guizos', 0.4); }
    n.aponta({ modo: 'fora', alto: 0.5, sobe: 0.08 });
    n.poe(k, dt, cam, false);
  }
  private guizoFilme = false;
  /** Monta o trenó uma vez só. */
  trazNoel(): Noel {
    if (!this.noel) {
      this.noel = new Noel({ faisca: (p) => this.m.faisca(p), meio: () => { if (FORA(this.lugar)) void this.m.fala('ho', 'noel'); } });
      this.m.cena.add(this.noel.g);
    }
    return this.noel;
  }
  get natal(): boolean { return this.festa === 'natal' && !this.parado; }
  /** Tocou no Papai Noel: ele acena e, uma vez por dia, manda um presente. */
  private tocaNoel(raio: THREE.Raycaster): boolean {
    if (!this.noel?.toca(raio.ray)) return false;
    const p = this.noel.g.position.clone();
    for (let i = 0; i < 9; i++) this.m.faisca(p);
    this.m.som.brilho();
    if (this.m.umaVez('noel')) {
      void this.m.fala('presente', 'noel');
      this.m.ganhaMoedas(10);
      this.m.surpresa(p, '', '10 moedas!');
      setTimeout(() => { if (!this.m.capi.ocupada) this.m.capi.agir('comemora'); void this.m.fala('noel2'); }, 4200);
    } else void this.m.fala('ho', 'noel');
    return true;
  }

  /** A caixa de presente aparece até a criança abrir. */
  private oferece(): void {
    const t = tema(this.festa);
    if (this.caixa) { solta3D(this.caixa.g); this.caixa = null; }
    const { e, cena } = this.m;
    if (!t || !e.nome || !e.aprendeu || e.tem.includes(t.roupa) || this.lugar !== 'cozinha') return;
    const g = new THREE.Group();
    const [a, b] = [new Obra(), new Obra()];
    a.cor(0xd0343c, 0.55).cubo(0.46, 0.36, 0.46, 0, 0, 0, 0, 0, 0, 0.03).cor(0xffd04a, 0.35).cubo(0.1, 0.37, 0.475, 0, 0, 0, 0, 0, 0, 0.01).cubo(0.475, 0.37, 0.1, 0, 0, 0, 0, 0, 0, 0.01);
    b.cor(0xdf4148, 0.5).cubo(0.53, 0.13, 0.53, 0, 0.35, 0, 0, 0, 0, 0.03).cor(0xffd04a, 0.35).cubo(0.105, 0.135, 0.545, 0, 0.35, 0, 0, 0, 0, 0.01).cubo(0.545, 0.135, 0.105, 0, 0.35, 0, 0, 0, 0, 0.01);
    laco(b, 0, 0.55, 0, 0.19, 0xffd04a, -0.35);
    const tampa = b.fecha();
    g.name = 'presente';
    g.add(a.fecha(), tampa);
    g.position.set(-0.98, 0, 0.12);
    g.scale.setScalar(0.88);
    g.rotation.y = 0.35;
    cena.add(g);
    this.caixa = { g, tampa, t: 0 };
  }

  /** Toque num presente fechado: abre. */
  tocaPresente(raio: THREE.Raycaster): boolean {
    if (this.tocaNoel(raio) || this.tocaPassante(raio)) return true;
    const c = this.presentes.acha(raio.ray, this.lugar);
    if (!c) return false;
    this.presentes.abre(c);
    this.m.som.brilho();
    this.kit?.canta[this.nota++ % this.kit.canta.length].slice(0, 4).forEach((f, i) => setTimeout(() => this.m.som.sino(f), 200 + i * 190));
    if (!this.m.capi.ocupada) this.m.capi.agir('palmas');
    return true;
  }
  /** Toque no presente ou num enfeite. */
  toca(raio: THREE.Raycaster): boolean {
    if (this.caixa?.g.visible && raio.intersectObject(this.caixa.g, true).length) { this.abre(); return true; }
    if (this.tocaPresente(raio)) return true;
    if (!this.kit && this.tocaMundo(raio)) return true;
    const g = this.prontos.get(this.lugar);
    const p = g && raio.intersectObject(g, true)[0]?.point;
    if (!p || !this.kit) return false;
    alegria.value = 1;
    const notas = this.kit.canta[this.nota++ % this.kit.canta.length];
    notas.forEach((f, i) => setTimeout(() => this.m.som.sino(f), i * 330));
    for (let i = 0; i < 7; i++) this.m.faisca(p);
    if (this.nota % 4 === 1 && !this.m.capi.ocupada) void this.m.fala(this.nota % 8 === 1 ? `f_${this.festa}` : `f_${this.festa}2`);
    return true;
  }
  /** Enfeite do mundo: som gostoso, brilho e, de vez em quando, uma frase. */
  private tocaMundo(raio: THREE.Raycaster): boolean {
    const p = this.mundos.get(this.lugar)?.toca(raio);
    if (!p || !this.mundo) return false;
    alegria.value = 1;
    this.m.som.fx(SOM[this.mundo], 0.35, 0.95 + (this.nota++ % 4) * 0.06);
    for (let i = 0; i < 7; i++) this.m.faisca(p);
    if (this.nota % 4 === 1 && !this.m.capi.ocupada) void this.m.fala(this.nota % 8 === 1 ? FALA[this.mundo] : `${FALA[this.mundo]}2`);
    return true;
  }
  private abre(): void {
    const t = tema(this.festa)!;
    const { e, som, capi, fotos } = this.m;
    if (this.caixa) { for (let i = 0; i < 12; i++) this.m.faisca(this.caixa.g.position.clone().setY(0.6)); solta3D(this.caixa.g); this.caixa = null; }
    som.festa();
    if (!e.tem.includes(t.roupa)) e.tem.push(t.roupa);
    this.m.salva();
    capi.agir('palmas');
    const j = document.querySelector<HTMLElement>('#janela')!;
    j.className = 'on';
    j.innerHTML = `<div class="cartao ganhou"><h2>${t.presente}</h2><img src="${fotos[`r_${t.roupa}`]}" alt=""><button class="acao verde" id="b-veste"><span>Vestir</span></button><button class="texto" id="b-guarda">Guardar</button></div>`;
    const fim = (veste: boolean) => () => {
      this.m.fecha();
      if (veste) { e.usa['cabeca' as Parte] = t.roupa; this.m.veste(); capi.agir('gira'); this.m.brilhos(14); som.faz('veste'); } else som.toque();
      this.m.salva();
      void this.m.fala(`f_${t.id}`);
    };
    j.querySelector<HTMLElement>('#b-veste')!.onclick = fim(true);
    j.querySelector<HTMLElement>('#b-guarda')!.onclick = fim(false);
  }
}
