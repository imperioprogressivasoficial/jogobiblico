/** A turminha de bichos que vai atrás dela em todo lugar: em fila quando ela anda, sentados por perto quando ela para, de carona quando ela dirige. */
import * as THREE from 'three';
import type { Bichinho, Canil } from './canil';
import { Obra, coracao, economia, solta3D } from './festas/obra';
import type { Companheiro, Pet } from './filhote';
import { areiaEm } from './praia/mar';
import { sorte, v3 } from './palco';
import { chao } from './ocupa';

/** O que a turminha precisa saber dela e do lugar. */
export interface Rumo {
  onde: string;
  /** Quanto a rua (ou o corredor do shopping) já andou: ela fica no meio da tela e o chão é que corre. */
  longe: number;
  /** Em que brinquedo, aparelho ou loja ela está agora. */
  brinca: string;
  /** Caminho já pedalado na ciclovia. */
  andou: number;
  veiculo: string;
  /** O brinquedo do parquinho, para achar o lado dele. */
  peca: THREE.Object3D | null;
}
type XZ = [number, number];
const curva = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const macio = THREE.MathUtils.smoothstep;
const prende = THREE.MathUtils.clamp;

/** Quem vai junto: o que está com ela primeiro, o Príncipe logo atrás (ele vai sempre) e depois os outros que a criança escolheu, até onde o aparelho aguenta. `folga`: no celular bom ele é um a mais, sem tirar o lugar de ninguém. */
export function quemVai(c: Canil, max: number, folga = true): Bichinho[] {
  const eu = c.lista[c.com];
  if (!eu || !max) return [];
  const pr = c.lista.find((b) => b.tipo === 'principe'), outros = c.junto.map((t) => c.lista.find((b) => b.tipo === t)).filter((b): b is Bichinho => !!b && b !== eu && b !== pr);
  if (c.so && pr) return [pr];
  return [eu, ...(pr && pr !== eu ? [pr] : []), ...outros].slice(0, max + +(!!pr && folga));
}
/** Quantos cabem sem pesar: três no celular bom; no simples, dois (um só no parquinho e nenhum no ateliê, que já são cheios). */
export const cabem = (forca: number, onde: string): number => (forca > 1 ? 3 : forca ? 2 : onde === 'atelie' ? 0 : onde === 'parque' ? 1 : 2);
/** Camadas de pelo de cada um: o primeiro é o mais caprichado, e na rua eles são pequenininhos. */
export const pelos = (forca: number, onde: string, i: number): number => (onde === 'vila' ? [2, 3, 4][forca] : forca ? (i ? 5 : 9) : i || onde === 'parque' ? 3 : 4);

/** Onde cada um espera sentado, em cada lugar [x, z]. O primeiro que estiver livre é o preferido. */
/** No quintal o Príncipe e o Pulinho já estão esperando juntinhos no gramado, na frente do laguinho. */
const CASA_DO_PRINCIPE: XZ = [-0.6, 2.86], PERTO_DELE: XZ = [-0.08, 2.92];
const VAGAS: Record<string, XZ[]> = {
  quintal: [[-1.04, 0.72], [1.04, 0.72], [-1.56, 0.86], [1.62, 0.9]],
  horta: [[-0.78, 0.2], [-1.3, -0.1], [2.3, 0.1], [-1.8, 0.25]],
  igreja: [[-0.7, 0.92], [0.72, 0.9], [0.02, 1.28], [-1.3, 1.1]],
  escola: [[-0.7, 0.92], [0.72, 0.9], [0.02, 1.28], [-1.3, 1.1]],
  mercado: [[-0.66, 0.95], [0.52, 1.12], [-1.3, 0.95], [1.15, 1.0]],
  atelie: [[-0.92, 0.55], [0.92, 0.6], [-0.4, 1.2], [0.42, 1.25]],
  parque: [[0.08, 2.42], [-1.36, 2.42], [1.42, 2.42], [-0.66, 2.8]],
  praia: [[0.14, 2.5], [-1.16, 2.62], [1.22, 2.6], [-0.52, 3.0]],
  academia: [[-0.98, 2.2], [0.95, 2.3], [-1.55, 1.5], [1.5, 1.6]],
};
/** De plateia: ao lado de cada brincadeira, fora do caminho (no espaço do brinquedo, se houver). */
const PLATEIA: Record<string, XZ[]> = {
  gangorra: [[-0.5, 1.55], [0.55, 1.6], [-1.5, 1.5], [1.5, 1.55]],
  balanco: [[-2.2, 0.6], [-1.3, 2.3], [-1.02, 2.85], [-1.95, 2.3]],
  escorregador: [[1.9, 2.1], [2.35, 1.2], [1.4, 2.8], [2.1, 2.8]],
  roda: [[-1.32, 2.3], [1.3, 2.3], [-1.85, 1.7], [1.85, 1.7]],
  esteira: [[-0.1, 1.75], [0.75, 1.5], [1.4, 0.8], [-0.75, 1.75]],
  peso: [[-1.35, 1.75], [1.35, 1.75], [-1.9, 1.1], [1.9, 1.1]],
};
/** Aqui a câmera chega tão perto que não sobra chão para mais ninguém: eles esperam fora da cena. */
const SEM_LUGAR = new Set(['castelo', 'conchas', 'ondas', 'surfe', 'protetor', 'historia', 'sorvete', 'beleza', 'brinquedo', 'roupas']);

export class Amiguinho {
  /** No chão do lugar (não na tela: a rua corre por baixo dela). */
  readonly pos = v3();
  readonly alvo = v3();
  giro = 0;
  vel = 0;
  /** Segundos até inventar outra coisa para fazer. */
  mudar = 2.5;
  /** Há quanto tempo está parado no lugar. */
  quieto = 0;
  depois: (() => void) | null = null;
  /** A criança está cuidando dele: quem manda na pose é o cuidado. */
  preso = false;
  constructor(readonly f: Companheiro, public b: Bichinho) {}
  /** Quanto chão ocupa. */
  get raio(): number { return (this.f.especie === 'principe' ? 0.4 : 0.42) * this.f.raiz.scale.x; }
  /** Vai até um ponto; ao chegar faz `ao`. */
  vaiPara(x: number, z: number, ao?: () => void): void { this.alvo.set(x, 0, z); this.depois = ao ?? null; this.f.pose = 'pe'; }
  /** Um passo na direção do alvo: primeiro vira, depois corre, e freia chegando. `olha`: para onde fica virado quando para. */
  move(dt: number, corre: number, olha: number): void {
    const dx = this.alvo.x - this.pos.x, dz = this.alvo.z - this.pos.z, d = Math.hypot(dx, dz), chegou = d < 0.035, rumo = chegou ? olha : Math.atan2(dx, dz);
    const falta = curva(rumo - this.giro), quer = chegou ? 0 : Math.min(corre, d * 3.4 + 0.1) * (d > 0.25 ? prende(0.3 + 0.7 * Math.cos(falta), 0.12, 1) : 1);
    this.vel += (quer - this.vel) * (1 - Math.exp(-dt * (quer > this.vel ? 5.5 : 10)));
    if (!chegou) {
      // anda para onde o focinho aponta; de pertinho vai direto ao ponto
      const k = 0.75 * macio(d, 0.15, 0.7), x = (dx / d) * (1 - k) + Math.sin(this.giro) * k, z = (dz / d) * (1 - k) + Math.cos(this.giro) * k, n = Math.hypot(x, z) || 1, p = Math.min(d, this.vel * dt);
      this.pos.x += (x / n) * p; this.pos.z += (z / n) * p;
      this.quieto = 0;
    } else {
      this.quieto += dt;
      if (this.depois) { const f = this.depois; this.depois = null; f(); }
    }
    this.giro += prende(falta * (1 - Math.exp(-dt * (chegou ? 5 : 9))), -9 * dt, 9 * dt);
  }
}

/** A carretinha de madeira que vai atrás do veículo, com um lugar para cada um. */
class Carretinha {
  readonly g = new THREE.Group();
  readonly p = v3();
  giro = 0;
  private roda = new THREE.Group();
  private n = 0;
  constructor() { this.g.name = 'carretinha'; this.g.visible = false; }
  /** Quanto o eixo fica atrás do engate. */
  private get braco(): number { return 0.24 + (this.n * VAO) / 2; }
  monta(n: number): void {
    if (n === this.n) return;
    for (const o of [...this.g.children]) solta3D(o);
    this.n = n;
    if (!n) return;
    const o = new Obra(), c = n * VAO + 0.08, l = 0.42, y = 0.15;
    o.cor(0xc98a4e, 0.8, 'madeira').cubo(l, 0.045, c, 0, y, 0, 0, 0, 0, 0.015);
    for (const s of [1, -1]) { o.cor(0xe0a566, 0.8, 'madeira').cubo(0.035, 0.13, c, s * (l / 2), y + 0.03, 0, 0, 0, 0, 0.015).cor(0xe5574c, 0.6).cubo(0.05, 0.035, c + 0.03, s * (l / 2), y + 0.155, 0, 0, 0, 0, 0.016); }
    for (const s of [1, -1]) o.cor(0xe0a566, 0.8, 'madeira').cubo(l, 0.13, 0.035, 0, y + 0.03, s * (c / 2), 0, 0, 0, 0.015).cor(0xe5574c, 0.6).cubo(l + 0.05, 0.035, 0.05, 0, y + 0.155, s * (c / 2), 0, 0, 0, 0.016);
    // um coração de cada lado da roda, para ela não esconder
    for (const s of [1, -1]) for (const z of n > 1 ? [c * 0.32, -c * 0.32] : []) o.cor(0xfff1dc, 0.6).forma(coracao(), 0.012, s * (l / 2 + 0.026), y + 0.075, z, 0, s * Math.PI / 2, 0, 0.075, 0.004);
    o.cor(0xfff1dc, 0.6).forma(coracao(), 0.012, 0, y + 0.09, -c / 2 - 0.026, 0, Math.PI, 0, 0.07, 0.004);
    o.cor(0x5a5f6e, 0.5).barra([0, y + 0.02, c / 2], [0, 0.2, this.braco], 0.018).bola(0.03, 0, 0.2, this.braco);
    this.g.add(o.fecha());
    const r = new Obra();
    for (const s of [1, -1]) r.cor(0x3a3a44, 0.8).aro(0.095, 0.028, s * (l / 2 + 0.05), 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 22).cor(0xffd35c, 0.5).tubo(0.075, 0.075, 0.03, s * (l / 2 + 0.05) + 0.015, 0, 0, 0, 0, Math.PI / 2, 14).cor(0xe5574c, 0.5).bola(0.024, s * (l / 2 + 0.068));
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; r.cor(0xfff1dc, 0.6).bola(0.014, s * (l / 2 + 0.066), Math.sin(a) * 0.05, Math.cos(a) * 0.05); }
    r.cor(0x5a5f6e, 0.5).tubo(0.014, 0.014, l + 0.1, l / 2 + 0.05, 0, 0, 0, 0, Math.PI / 2, 8);
    this.roda = r.fecha(); this.roda.position.y = 0.123;
    this.g.add(this.roda);
  }
  /** Segue o engate como carretinha de verdade: o eixo só vai para onde o cabo puxa. */
  segue(e: THREE.Vector3, giro: number, novo: boolean): void {
    const { braco: b, p } = this;
    if (novo || Math.hypot(e.x - p.x, e.z - p.z) > b + 1.2) { p.set(e.x - Math.sin(giro) * b, 0, e.z - Math.cos(giro) * b); this.giro = giro; return; }
    const antes = v3().copy(p), dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1;
    // o cabo não dobra mais que um tanto: senão ela atravessaria o carro
    this.giro = giro + prende(curva(Math.atan2(dx / d, dz / d) - giro), -1.15, 1.15);
    p.set(e.x - Math.sin(this.giro) * b, 0, e.z - Math.cos(this.giro) * b);
    this.roda.rotation.x += ((p.x - antes.x) * Math.sin(this.giro) + (p.z - antes.z) * Math.cos(this.giro)) / 0.123;
  }
  /** Lugar de cada um lá dentro. */
  lugar(i: number, out: THREE.Vector3): THREE.Vector3 { const z = ((this.n - 1) / 2 - i) * VAO; return out.set(this.p.x + Math.sin(this.giro) * z, 0.195, this.p.z + Math.cos(this.giro) * z); }
}
const VAO = 0.36;
/** Do meio de cada veículo até o engate, lá atrás. */
const ENGATE: Record<string, number> = { bicicleta: 0.66, moto: 0.68, carro: 0.84, van: 0.89, carrao: 0.94, corrida: 1.0, joaninha: 0.86, jipe: 0.94, picape: 1.0, conversivel: 1.06, futuro: 1.0 };

export class Turminha {
  lista: Amiguinho[] = [];
  readonly carro = new Carretinha();
  /** Por onde ela passou, com a distância andada em cada ponto. */
  private trilha: { x: number; y: number; z: number; s: number }[] = [];
  /** A trilha ainda é um palpite: ela nem saiu do lugar. */
  private palpite = false;
  private antes = v3();
  private rapidez = 0;
  private parada = 9;
  private andando = 0;
  private novo = true;
  private andou = 0;
  private t = 0;
  private estava = '';
  /** Ela só chegou um pouquinho para o lado: ninguém precisa ir atrás. */
  fica = false;
  constructor(private capi: { raiz: THREE.Object3D; assento: THREE.Vector3; tamanho: number }) {}
  /** Ela mudou de lugar: todo mundo entra atrás dela. */
  chega(): void { this.novo = true; }
  /** Mais um na turma: vem correndo de fora da tela. */
  entra(a: Amiguinho): void { this.lista.push(a); if (this.novo || !this.trilha.length) { this.novo = true; return; } const E = this.capi.raiz.scale.x; a.pos.set(this.antes.x - 2.7 * (E < 0.6 ? 0.7 : 1), 0, this.antes.z + 0.35 * E); a.giro = Math.PI / 2; a.mudar = 4; }
  /** Está escondida (história, joguinho...): quando voltar, volta perto dela. */
  some(): void { this.novo = true; this.carro.g.visible = false; }
  get noCarro(): boolean { return this.carro.g.visible; }

  private chao(onde: string, x: number, z: number, y: number): number { return onde === 'praia' ? areiaEm(x, z) : onde === 'academia' ? 0.05 : onde === 'banho' ? 0 : y; }
  /** O ponto da trilha a tantos metros atrás dela. */
  private atras(d: number, out: THREE.Vector3): THREE.Vector3 {
    const l = this.trilha, s = l[l.length - 1].s - d;
    let i = l.length - 1;
    while (i > 0 && l[i - 1].s > s) i--;
    if (!i) return out.set(l[0].x, 0, l[0].z);
    const a = l[i - 1], b = l[i], k = prende((s - a.s) / (b.s - a.s || 1), 0, 1);
    return out.set(a.x + (b.x - a.x) * k, 0, a.z + (b.z - a.z) * k);
  }
  /** Para onde dar o próximo passo até (x, z): contorna quem estiver no caminho e, se o lugar está ocupado, fica no mais perto que tiver vaga. */
  private contorna(a: Amiguinho, x: number, z: number, out: THREE.Vector3): THREE.Vector3 {
    chao.livre(a, x, z, a.raio, out.set(x, 0, z));
    const d = Math.hypot(out.x - a.pos.x, out.z - a.pos.z), reto = Math.atan2(out.x - a.pos.x, out.z - a.pos.z), rumo = chao.rumo(a, a.pos, out.x, out.z, a.raio), p = Math.min(d, 0.6);
    return d < 0.04 || Math.abs(rumo - reto) < 1e-6 ? out : out.set(a.pos.x + Math.sin(rumo) * p, 0, a.pos.z + Math.cos(rumo) * p);
  }

  /** Anda com todos. `vaga(i)`: onde o de número i descansa, quando o lugar não é da lista daqui (os cômodos de casa). Devolve quem aparece. */
  passo(dt: number, r: Rumo, vaga: (i: number) => XZ | null, inventa: (a: Amiguinho, i: number) => void, dorme: boolean): boolean {
    const { capi, lista } = this;
    this.t += dt;
    const naRua = r.onde === 'vila', E = capi.raiz.scale.x, H = v3(capi.raiz.position.x + r.longe, capi.raiz.position.y, capi.raiz.position.z);
    const estado = `${r.onde}|${r.brinca}`;
    if (estado !== this.estava) { if (SEM_LUGAR.has(this.estava.split('|')[1])) this.novo = true; this.estava = estado; this.andou = r.andou; }
    if (SEM_LUGAR.has(r.brinca)) { this.carro.g.visible = false; return false; }
    const pulo = Math.hypot(H.x - this.antes.x, H.z - this.antes.z);
    // a cena cortou (passagem de folhas): eles já aparecem do lado dela
    if (pulo > Math.max(0.9, dt * 14)) this.novo = true;
    const dirige = naRua && capi.assento.y > 0 && !!r.veiculo;
    if (this.novo) this.reune(H, E, naRua); else {
      this.rapidez += (pulo / Math.max(dt, 1e-3) - this.rapidez) * (1 - Math.exp(-dt * 14));
      const mexe = this.rapidez > 0.16;
      this.parada = mexe ? 0 : this.parada + dt; this.andando = mexe ? this.andando + dt : 0;
      const u = this.trilha[this.trilha.length - 1], d = Math.hypot(H.x - u.x, H.z - u.z);
      // na rua, a fila sai de trás de para onde ela foi, e não de para onde olhava
      if (d > 0.05 && this.palpite) { this.palpite = false; if (naRua) this.risca(u, [(u.x - H.x) / d, (u.z - H.z) / d], 0.3); }
      if (d > 0.05) this.trilha.push({ x: H.x, y: H.y, z: H.z, s: u.s + d });
      while (this.trilha.length > 2 && u.s - this.trilha[1].s > 5.5) this.trilha.shift();
    }
    this.antes.copy(H);
    if (dirige) this.carona(dt, r, H, this.novo); else { if (this.carro.g.visible) { this.carro.g.visible = false; for (const a of lista) a.f.pose = 'pe'; } this.aPe(dt, r, H, E, naRua, vaga, inventa, dorme); }
    this.novo = false;
    return true;
  }
  /** Chegando: em fila atrás dela, do lado de onde ela veio. */
  private reune(H: THREE.Vector3, E: number, naRua: boolean): void {
    const g = this.capi.raiz.rotation.y, lado = Math.abs(H.x - 0) > 0.6 && !naRua ? [Math.sign(H.x), 0.12] : naRua ? [-Math.sin(g), -Math.cos(g)] : [-1, 0.2];
    const k = naRua ? 1 : 2.2, longe = naRua || Math.abs(H.x) > 0.6 ? 0 : 1.1;
    this.risca(H, lado, 0.3 * k); this.palpite = true;
    this.lista.forEach((a, i) => { const d = longe + this.fila(i, E); a.pos.set(H.x + lado[0] * d, 0, H.z + lado[1] * d); a.giro = Math.atan2(-lado[0], -lado[1]); a.vel = 0; a.quieto = 0; a.depois = null; a.f.pose = 'pe'; a.mudar = 3 + i * 1.3; });
    this.rapidez = 0; this.parada = 0; this.andando = 0;
  }
  /** Uma trilha reta até ela. */
  private risca(H: { x: number; y: number; z: number }, lado: number[], k: number): void { this.trilha = Array.from({ length: 12 }, (_, i) => { const d = (11 - i) * k; return { x: H.x + lado[0] * d, y: H.y, z: H.z + lado[1] * d, s: -d }; }); }
  /** A quantos metros dela vai o de número i. */
  private fila(i: number, E: number): number { return (0.62 + 0.42 * this.capi.tamanho + i * 0.78) * E; }

  private aPe(dt: number, r: Rumo, H: THREE.Vector3, E: number, naRua: boolean, vaga: (i: number) => XZ | null, inventa: (a: Amiguinho, i: number) => void, dorme: boolean): void {
    const P = v3(), Q = v3();
    // na ciclovia eles correm do lado da bicicleta: quem anda é o chão
    if (r.brinca === 'bici') {
      const v = prende((r.andou - this.andou) / Math.max(dt, 1e-3), 0, 5);
      this.andou = r.andou;
      this.lista.forEach((a, i) => { a.f.pose = v > 0.1 ? 'pe' : a.f.pose; a.pos.set(1.05 + i * 0.35 + Math.sin(this.t * 0.7 + i) * 0.05, 0.03, 1.15 - i * 0.85 + Math.sin(this.t * 0.5 + i * 2) * 0.12); a.giro = 0; a.vel += (v - a.vel) * (1 - Math.exp(-dt * 4)); this.poe(a, i, dt, r, H, 0.03); });
      return;
    }
    const plateia = PLATEIA[r.brinca], vagas = plateia ?? VAGAS[r.onde], shopping = r.onde === 'shopping';
    const pr = r.onde === 'quintal' && !plateia && !this.fica ? this.lista.findIndex((a) => a.f.especie === 'principe') : -1;
    const amigo = pr < 0 ? -1 : Math.max(this.lista.findIndex((a) => a.f.especie === 'cachorrinho'), this.lista.findIndex((a, i) => i !== pr && !this.lista.some((b) => b.f.especie === 'cachorrinho') && !!a));
    let outro = 0; const lugares = pr < 0 ? null : this.lista.map((_, i) => (i === pr ? CASA_DO_PRINCIPE : i === amigo ? PERTO_DELE : VAGAS.quintal[outro++])), lugarDe = (i: number): XZ | undefined => (lugares ? lugares[i] : vagas?.[i]);
    if (lugares && this.novo) for (const i of [pr, amigo]) { const a = this.lista[i]; if (!a) continue; a.pos.set(lugares[i][0], 0, lugares[i][1]); a.giro = i === pr ? 0.35 : 0; a.f.pose = i === pr ? 'pe' : 'senta'; }
    this.lista.forEach((a, i) => {
      // demora um pinguinho a perceber que ela saiu, e cada um um pouco depois do outro
      const segue = !this.fica && (pr < 0 || (i !== pr && i !== amigo)) && (this.andando > 0.1 + i * 0.12 || (this.rapidez > 0.16 && a.vel > 0.3) || this.parada < 0.3 + i * 0.1);
      if (segue && !plateia) {
        a.f.pose = 'pe'; a.depois = null; a.mudar = 1.6 + i * 0.7;
        this.atras(this.fila(i, E), P);
        a.alvo.set(P.x, 0, P.z);
        a.move(dt, Math.max(1.6 * (naRua ? 1 : 1.4), this.rapidez * 1.5 + 0.8), a.giro);
      } else {
        let x: number, z: number;
        const v = this.fica ? vaga(i) : lugarDe(i) ?? vaga(i); // com ela cuidando de um, quem manda é o cuidado
        if (plateia && r.peca) { r.peca.updateWorldMatrix(true, false); r.peca.localToWorld(Q.set(plateia[i][0], 0, plateia[i][1])); [x, z] = [Q.x, Q.z]; }
        else if (naRua || shopping) { const [dx, dz] = (naRua ? RODA_RUA : RODA_SHOPPING)[i]; [x, z] = [H.x + dx * E * (0.6 + 0.4 * this.capi.tamanho), H.z + dz * E]; }
        else if (v) [x, z] = v;
        else [x, z] = [a.pos.x, a.pos.z];
        if (!a.depois) a.alvo.copy(this.contorna(a, x, z, P));
        // primeiro olha para ela; depois senta de frente para a criança
        // (nunca de costas para a tela: no máximo de lado)
        const nela = prende(Math.atan2(H.x - a.pos.x, H.z - a.pos.z), -1.5, 1.5), frente = prende(-(a.pos.x - r.longe) * 0.4 / E, -0.6, 0.6);
        a.move(dt, naRua ? 1.9 : 2.1, a.preso ? 0.1 : a.quieto < 1.5 || plateia ? nela : frente);
        if (a.quieto > 0 && !a.preso) {
          if (dorme) a.f.pose = 'deita';
          else if (a.f.pose === 'deita' && !dorme) a.f.pose = 'senta';
          else if (a.quieto > 0.8 + i * 0.45 && a.quieto - dt <= 0.8 + i * 0.45) a.f.pose = 'senta';
          if (!dorme && (a.mudar -= dt) < 0 && !a.f.agindo) { a.mudar = 4 + Math.random() * 5; inventa(a, i); }
        }
      }
      if (!a.preso) chao.sai(a, a.pos, a.raio, dt); chao.aqui(a, a.pos.x, a.pos.z, a.raio);
      this.poe(a, i, dt, r, H, this.chao(r.onde, a.pos.x, a.pos.z, naRua ? H.y : 0));
    });
  }
  /** Leva o corpo para onde ele está e vira a cabeça para ela (ou para a criança, de vez em quando). */
  private poe(a: Amiguinho, i: number, dt: number, r: Rumo, H: THREE.Vector3, y: number): void {
    a.pos.y = y;
    a.f.sombra(!economia.leve || !this.noCarro); // dentro da carretinha, no celular simples, a sombra dela já basta
    a.f.raiz.position.set(a.pos.x - r.longe, y, a.pos.z);
    a.f.raiz.rotation.y = a.giro;
    const ela = curva(Math.atan2(H.x - a.pos.x, H.z - a.pos.z) - a.giro), espia = a.quieto > 3 && Math.sin(this.t * 0.45 + i * 2.1) > 0.35 ? curva(-a.giro) : ela, k = 1 - Math.exp(-dt * 4);
    a.f.olhar.x += ((Math.abs(espia) < 2 ? prende(espia / 0.8, -1, 1) : 0) - a.f.olhar.x) * k;
    a.f.olhar.y += ((a.vel > 0.4 ? 0.05 : 0.42) - a.f.olhar.y) * k;
    a.f.vento += (0 - a.f.vento) * k;
  }
  /** Ela dirige: o primeiro vai na cestinha da bicicleta; os outros, na carretinha de madeira. */
  private carona(dt: number, r: Rumo, H: THREE.Vector3, novo: boolean): void {
    const g = this.capi.raiz.rotation.y, cesta = r.veiculo === 'bicicleta' ? 1 : 0, n = this.lista.length - cesta, P = v3();
    this.carro.monta(Math.max(0, n));
    this.carro.g.visible = n > 0;
    if (n > 0) {
      const d = (ENGATE[r.veiculo] ?? 0.85) * 0.92;
      this.carro.segue(P.set(H.x - Math.sin(g) * d, 0, H.z - Math.cos(g) * d), g, novo);
      this.carro.g.position.set(this.carro.p.x - r.longe, 0, this.carro.p.z);
      this.carro.g.rotation.y = this.carro.giro;
    }
    const v = Math.min(1, this.rapidez / 4);
    this.lista.forEach((a, i) => {
      a.vel = 0; a.f.pose = 'senta'; a.quieto += dt;
      const pula = Math.abs(Math.sin(this.t * 11 + i * 1.3)) * 0.018 * v;
      if (i < cesta) { a.pos.set(H.x + Math.sin(g) * CESTA[1], 0, H.z + Math.cos(g) * CESTA[1]); a.giro = g; this.poe(a, i, dt, r, H, CESTA[0] + pula); }
      else { this.carro.lugar(i - cesta, a.pos); const y = a.pos.y; a.giro = this.carro.giro; this.poe(a, i, dt, r, H, y + pula); }
      a.f.vento = v;
      // passeando ele olha para a frente e em volta, não para trás
      if (v > 0.1) a.f.olhar.set(Math.sin(this.t * 0.8 + i * 1.7) * 0.6, 0.2);
      if (v < 0.05 && (a.mudar -= dt) < 0) { a.mudar = 4 + sorte(3); a.f.agir('late'); }
    });
  }
  tipos(): Pet[] { return this.lista.map((a) => a.f.especie); }
}
/** Onde sentam em volta dela quando ela para na rua e no shopping (em corpos dela). */
const RODA_RUA: XZ[] = [[-1.12, 0.42], [1.18, 0.3], [-1.95, 0.05], [2.05, 0.05]];
const RODA_SHOPPING: XZ[] = [[-0.58, 1.12], [0.58, 1.12], [0, 1.34], [-1.12, 1.0]];
/** Altura e distância da cestinha da bicicleta. */
const CESTA: XZ = [0.6, 0.38];
