/** O estúdio da TV: cada história é uma fila de cenas curtas. Os bichos fazem o papel das pessoas, o Vô Bento narra e a cena troca com um piscar. */
import * as THREE from 'three';
import { emCena } from '../brigas/elenco';
import type { Capivara } from '../capivara';
import FALAS from '../falas.json';
import { solta3D } from '../festas/obra';
import { Teatro, macio, type Bichinho } from '../fe/teatro';
import type { PetComum } from '../filhote';
import type { Ato, Pose } from '../movimento';
import { contrata, dispensa, v3, type Ator, type Palco, type Voz } from '../palco';
import { Bicho, buscaPovo } from '../povo/bicho';
import type { Ficha } from './figurino';
import * as P from './pecas';

export type Lugar = 'campo' | 'deserto' | 'casa' | 'palacio' | 'rua';
export interface Cena { (f: Filme): unknown }
export interface Episodio { id: string; nome: string; ref: string; verso: [texto: string, onde: string]; /** A primeira é a certa. */ opcoes: [foto: string, texto: string][]; musica?: 'quintal' | 'igreja'; elenco: Record<string, Ficha>; pets?: PetComum[]; cenas: Cena[] }
/** O ator com o que só o elenco da TV tem. */
type Artista = Capivara & { pose: ((p: Pose) => void) | null; senta(q: number): void; osso(i: number): THREE.Object3D; orar(s: number): void; dispose(): void };

const CEU: Record<Lugar, [dia: number, chao: number]> = { campo: [0xa9dcf5, 0], deserto: [0xf6dcae, 0xeacb93], casa: [0xe7c99b, 0], palacio: [0x9c5a6b, 0], rua: [0xbfe3f2, 0xe2cda0] };
const NOITE = 0x24305e;

/** Contrata os bichos de uma história: um corpo para cada papel, com a roupa dele. */
export async function elenco(ep: Episodio): Promise<() => void> {
  await buscaPovo();
  const l = Object.entries(ep.elenco).map(([n, f]) => { const b = new Bicho(f.raca, f.cor, f.roupa, f.veste, f.tinge); b.cabeca = f.cabeca ?? 1; contrata(`tv_${n}`, emCena(b)); return [n, b] as const; });
  return () => { for (const [n, b] of l) { dispensa(`tv_${n}`); b.dispose(); } };
}

export class Filme {
  private vez = 0;
  private daCena: { o: THREE.Object3D; fica?: boolean }[] = [];
  private lacos: (() => void)[] = [];
  private cenarios = new Map<string, THREE.Object3D[]>();
  private fala: { ate: number; desde: number } | null = null;
  /** Tempo mínimo desta cena, em segundos. */
  dura = 0;
  readonly t: Teatro;
  constructor(readonly p: Palco, private readonly ep: Episodio, private readonly buraco: () => { x: number; y: number; l: number; a: number }, private readonly legenda: (t: string) => void) {
    this.t = new Teatro(p); this.t.canteiro.visible = false;
    p.soVe = true;
  }
  get som() { return this.p.m.som; }
  async prepara(): Promise<void> {
    for (const n in this.ep.elenco) { const a = await this.p.entra(`tv_${n}` as Voz, 0, 60, 0, this.ep.elenco[n].tam ?? 0.62); a.c.raiz.visible = false; }
  }

  /* ---------- o quadro da TV ---------- */
  /** O que tem de caber na tela da TV, em qualquer celular: o resto da imagem fica escondido atrás da sala. */
  cam(x: number, y: number, z: number, largo: number, alto: number, seg = 0, inclina = 0.1): void {
    const { l, a } = this.p.m.medida, b = this.buraco(), c = this.p.m.cam;
    c.setViewOffset(l, a, l / 2 - (b.x + b.l / 2), a / 2 - (b.y + b.a / 2), l, a);
    this.quadro = [x, y, z, largo, alto, inclina];
    this.p.camera(x, y, z, (largo * l) / b.l, (alto * a) / b.a, seg, inclina);
  }
  private quadro: [number, number, number, number, number, number] = [0, 1, 0, 4, 3, 0.1];
  /** O celular girou ou a barra do navegador sumiu. */
  refaz(): void { const [x, y, z, l, a, i] = this.quadro; this.cam(x, y, z, l, a, 0, i); }

  /* ---------- tempo ---------- */
  private so<T>(p: Promise<T>): Promise<T> { const v = this.vez; return new Promise((ok) => p.then((x) => { if (v === this.vez) ok(x); }, () => 0)); }
  espera(seg: number): Promise<void> { return this.so(this.p.espera(seg)); }
  cada(f: (dt: number) => boolean | void): void { this.lacos.push(this.t.cada(f)); }
  /** De 0 a 1 em `seg`, macio. */
  leva(seg: number, f: (k: number) => void, atraso = 0): Promise<void> { let t = -atraso; const v = this.vez; return new Promise((ok) => this.cada((dt) => { t += dt; if (t < 0) return; f(macio(Math.min(1, t / seg))); if (t >= seg) { if (v === this.vez) ok(); return true; } })); }
  /** Um relógio que balança coisas: recebe o tempo da cena. */
  sempre(f: (t: number, dt: number) => void): void { let t = 0; this.cada((dt) => { t += dt; f(t, dt); }); }
  depois(seg: number, f: () => void): void { let t = 0; this.cada((dt) => { if ((t += dt) >= seg) { f(); return true; } }); }

  /* ---------- lugar e coisas ---------- */
  /** Monta o fundo. `noite`: céu escuro com estrelas. */
  lugar(l: Lugar, noite = false): void {
    const { cenario } = this.p, perto = l === 'campo';
    cenario.g.visible = perto;
    if (!this.cenarios.has(l)) {
      const g: THREE.Object3D[] = [];
      if (l === 'deserto') g.push(P.chao(CEU.deserto[1]), P.dunas());
      if (l === 'rua') { const c = P.cidade(); c.position.set(0, 0, -4.4); g.push(P.chao(CEU.rua[1]), c, P.dunas(0xd9c08a)); g[2].position.z = -3; }
      if (l === 'casa') g.push(P.sala());
      if (l === 'palacio') g.push(P.sala(true));
      this.cenarios.set(l, g); g.forEach((o) => this.p.grupo.add(o));
    }
    for (const [n, g] of this.cenarios) for (const o of g) o.visible = n === l;
    const dentro = l === 'casa' || l === 'palacio';
    if (noite) void this.t.ceu(NOITE, 0.01, dentro ? 1.1 : 0.9, dentro ? 0xffd9a0 : 0x8fa4ff, dentro ? 0.5 : 0.36).catch(() => 0);
    else void this.t.ceu(CEU[l][0], 0.01, 2.5, 0xfff1dc, 0.78).catch(() => 0);
    if (noite && !dentro) this.poe(P.faz((o) => { for (let i = 0; i < 80; i++) o.halo(o.s(-11, 11), o.s(2.4, 11), -14 + o.s(-2, 2), o.um([0xffffff, 0xfff1c4, 0xcfe2ff]), o.s(0.3, 0.75), o.s(0.1, 1), 0.95); }));
  }
  poe<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, giro = 0, tam = 1): T { o.position.set(x, y, z); o.rotation.y = giro; o.scale.setScalar(tam); this.p.grupo.add(o); this.daCena.push({ o }); return o; }
  /** Prende uma coisa num ator (`topo`, ou o osso 9 e 10 das mãos). */
  veste(n: string, o: THREE.Object3D, onde: 'topo' | number, x = 0, y = 0, z = 0, tam = 1): THREE.Object3D { o.position.set(x, y, z); o.scale.setScalar(tam); const c = this.a(n).c as Artista; (onde === 'topo' ? c.topo : c.osso(onde)).add(o); this.daCena.push({ o }); return o; }
  /** Luz de Deus que cresce e respira. */
  luz(x: number, y: number, z: number, tam = 1, seg = 1.6): THREE.Group { const o = this.poe(P.luz(tam), x, y, z); let q = 0.01; void this.leva(seg, (k) => { q = Math.max(0.01, k); }); this.sempre((t) => { o.scale.setScalar(q * (1 + Math.sin(t * 1.6) * 0.06)); }); return o; }
  async pet(e: PetComum, n: number, x: number, z: number, giro = 0, tam = 0.4): Promise<Bichinho> { return this.t.bichinho(e, n, x, z, giro, tam); }
  /** Um pássaro que voa por uns pontos. */
  voa(p: P.Voa, pts: [number, number, number][], seg: number, tam = 1, some = false): Promise<void> {
    this.poe(p.g, ...pts[0], 0, tam); const c = new THREE.CatmullRomCurve3(pts.map((q) => v3(...q))), d = v3(); let u = 0, pousou = false;
    this.sempre((t) => p.bate(t, pousou ? 1.4 : 13));
    return this.leva(seg, (k) => { c.getPointAt(k, p.g.position); c.getTangentAt(Math.min(0.999, k), d); if (Math.hypot(d.x, d.z) > 0.05) u = Math.atan2(d.x, d.z); p.g.rotation.y = u; if (k >= 1) { pousou = true; if (some) p.g.visible = false; } });
  }

  /* ---------- atores ---------- */
  a(n: string): Ator { return this.p.a(`tv_${n}` as Voz); }
  c(n: string): Artista { return this.a(n).c as Artista; }
  /** Põe em cena. `giro` 0 olha para a câmera; positivo vira para a direita. */
  quem(n: string, x: number, z: number, giro = 0, tam = this.ep.elenco[n].tam ?? 0.62): Artista {
    const a = this.a(n), c = a.c as Artista, r = c.raiz;
    a.vai = null; a.chegou = null; a.giro = giro; a.livre = false; a.olha = null; a.indo = 0; a.vira = 1;
    if (r.parent !== this.p.grupo) this.p.grupo.add(r);
    r.visible = true; r.position.set(x, 0, z); r.rotation.set(0, giro, 0); r.scale.setScalar(tam);
    c.humor = 'normal'; c.careta = ''; c.pose = null; c.senta(0); c.falar(0); c.orar(0.001); c.ajusta();
    return c;
  }
  olha(n: string, x: number, y = 0.1): void { this.a(n).olha = new THREE.Vector2(x, y); }
  anda(n: string, x: number, z: number, giro = 0, vel = 1.1): Promise<void> { return this.so(this.p.anda(`tv_${n}` as Voz, x, z, giro, vel)); }
  /** Os dois se abraçam de verdade; termina quando se soltam. */
  abraca(a: string, b: string, o: { x?: number; z?: number; seg?: number } = {}): Promise<void> { return this.so(this.p.abraca(`tv_${a}` as Voz, `tv_${b}` as Voz, { ...o, coracoes: 0 })); }
  faz(ato: Ato, ...l: string[]): void { for (const n of l) this.c(n).agir(ato); }
  alegre(...l: string[]): void { for (const n of l) { const c = this.c(n); c.careta = ''; c.humor = 'feliz'; } }
  /** O ator mexe a boca enquanto o Vô Bento conta o que ele disse. */
  fala_(n: string, seg = 1.6, atraso = 0): void { this.depois(atraso, () => this.c(n).falar(seg)); }
  /** Fica com esta pose (mãos no peito, braços abertos...). */
  pose(n: string, f: (p: Pose) => void): void { this.c(n).pose = f; }

  /* ---------- a fila de cenas ---------- */
  private limpa(): void {
    this.vez++; this.dura = 0; this.p.larga();
    this.lacos.splice(0).forEach((f) => f());
    this.p.tela.querySelectorAll('[data-et]').forEach((x) => x.remove());
    for (const { o } of this.daCena.splice(0)) solta3D(o);
    for (const n in this.ep.elenco) { const a = this.a(n); a.vai = null; a.chegou = null; a.c.raiz.visible = false; this.p.grupo.add(a.c.raiz); }
    for (const b of this.t.bichinhos.splice(0)) b.f.raiz.removeFromParent();
  }
  private async narra(id: string): Promise<void> {
    const t = (FALAS.povo as Record<string, string>)[`bento_tv_${id}`], f = (this.fala = { desde: this.p.t, ate: this.p.t + 1.3 + t.length * 0.062 });
    this.legenda(t);
    void this.p.m.fala(`bento_tv_${id}`, 'povo', true).then((d) => { if (this.fala === f && d > 0) f.ate = f.desde + d + 0.35; }, () => 0);
    await this.p.ate(() => this.p.t >= f.ate);
  }
  /** Só uma cena, sem narrar (as capinhas e o teste). */
  mostra(i: number): void { this.limpa(); void Promise.resolve(this.ep.cenas[i](this)).catch((e) => console.error(e)); }
  /** Passa a história inteira. `corte` pisca a tela entre uma cena e outra. */
  async passa(corte: (troca: () => void) => Promise<void>, foi: (i: number) => void = () => 0): Promise<void> {
    for (let i = 0; i < this.ep.cenas.length; i++) {
      await corte(() => this.mostra(i)); foi(i);
      const t0 = this.p.t;
      await this.narra(`${this.ep.id}${i + 1}`);
      await this.p.ate(() => this.p.t >= t0 + this.dura);
      await this.p.espera(0.35);
    }
    this.legenda('');
  }
  fecha(): void { this.limpa(); for (const g of this.cenarios.values()) g.forEach((o) => { solta3D(o); }); this.cenarios.clear(); this.p.cenario.g.visible = true; this.p.m.cam.clearViewOffset(); this.t.fecha(); }
}
