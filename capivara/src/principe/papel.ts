/** O papel do Príncipe: quando aperta, ele late e pede; faz xixi ou cocô no lugar certo, e a criança troca o papel, limpa o chão e lava a mão. */
import * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import type { Peca } from '../brigas/cena';
import type { Lugar } from '../cenarios';
import { Visita, type Idade } from '../cuida/base';
import { esponja } from '../cuida/pecas';
import { paga } from '../dinheiro';
import { faixaDe } from '../esperto';
import { viu } from '../jornada';
import { contrata, dispensa, v3, type Palco } from '../palco';
import type { Amiguinho } from '../turminha';
import { buscaPrincipe, comoBicho, type LuluAtor } from './ator';
import { PR, ladra, late } from './late';
import { banheirinho, cheirinho, dobrado, feito, gota, lixeiraDeTampa, marca, pacote, papel, rolinho, type Fez } from './papel-pecas';
import type { PrincipeDeCasa } from './pet';

const AQUI = v3(0.1, 0.003, 0.95), LIXO = v3(0.76, 0, -0.42), PACOTE = v3(0.56, 0, 2.2), FOTO = './principe/papel.webp';
/** Quanto tempo de casa até a próxima vontade, e quanto ele espera antes de ir sozinho. */
const VONTADE = [260, 420], ESPERA = 48;

export class JogoPapel extends Visita {
  private readonly papel = new THREE.Group(); private readonly aberto = papel(); private readonly rolo = rolinho(); private readonly sujo: THREE.Group;
  private readonly lixo = lixeiraDeTampa(); private readonly pano = esponja();
  private enrola = 0; private tampa = 0; private abre = false; private readonly cheiro = cheirinho();
  /** As gotinhas do chão, com o quanto falta limpar de cada uma. */
  gotas: { o: THREE.Group; k: number }[] = [];
  constructor(p: Palco, idade: Idade, private readonly dog: LuluAtor, private readonly fez: Fez, /** Ele já foi sozinho: é só limpar. */ private readonly ja: boolean) { super(p, idade, FOTO); this.sujo = feito(fez); }
  protected async joga(): Promise<void> {
    const { p, c } = this, som = c.som;
    c.poe(banheirinho(), 0, 0, 0); this.rolo.visible = false; this.papel.add(this.aberto, this.rolo, this.sujo, this.cheiro); this.cheiro.visible = false; this.sujo.position.set(-0.04, 0.012, 0.02); this.sujo.scale.setScalar(this.ja ? 1 : 0.001); this.sujo.visible = this.ja;
    c.poe(this.papel, AQUI.x, AQUI.y, AQUI.z); c.poe(this.lixo.g, LIXO.x, LIXO.y, LIXO.z); c.poe(pacote(), PACOTE.x, PACOTE.y, PACOTE.z, 0.86, -0.25);
    await p.entra('capi', -0.62, -0.42, 0.3, 0.72); const l = this.dog.lulu; l.jeito = 'pe'; p.camera(0, 0.62, 0.9, 2.16, 3.1, 0, 0.4); c.quadro = (dt) => this.quadro(dt);
    const pr = await p.entra(PR, this.ja ? -0.64 : 1.9, this.ja ? 2 : 1, this.ja ? 0.9 : -1.4, 0.62);
    if (this.ja) { pr.c.careta = 'triste' as never; await ladra(p, 'triste', true, true); pr.c.careta = ''; } else await this.vai();
    await p.diz('capi', this.fez === 'xixi' ? 'pa_xixi' : 'pa_coco');
    await this.jogaFora(); await this.passaPano(); await this.poeNovo(); som.sino(784);
    // ele confere o papel novo e aprova
    await p.anda(PR, AQUI.x - 0.42, AQUI.z + 0.1, 1.5, 1.1); l.faz('cheira'); await p.espera(1.2); l.faz('gira'); void ladra(p, 'feliz', false, true); this.brilha(AQUI, 8); await p.espera(0.9); p.coracoes(p.a(PR), 4);
    await this.acaba('pa_fim');
  }
  /** Chega correndo, dá a voltinha, abaixa e faz. */
  private async vai(): Promise<void> {
    const { p, c } = this, l = this.dog.lulu, som = c.som;
    await p.anda(PR, AQUI.x + 0.05, AQUI.z - 0.02, -1.3, 2.3); l.faz('gira'); som.fx('sopro', 0.14, 1.5); await p.espera(1.25); p.a(PR).giro = -1.25; l.jeito = 'agacha'; await p.espera(0.75);
    this.sujo.position.set(this.fez === 'xixi' ? 0.02 : 0.24, 0.012, this.fez === 'xixi' ? 0.03 : 0.04); this.sujo.visible = true;
    if (this.fez === 'xixi') { som.fx('agua2', 0.16, 1.5); await c.anima(2, (k) => this.sujo.scale.set(0.05 + 0.95 * k, 1, 0.05 + 0.95 * k)); } else { l.faz('uiva'); await p.espera(0.9); som.fx('plof', 0.3, 1.25); await c.anima(0.5, (k) => this.sujo.scale.setScalar(Math.max(0.01, k * (1 + Math.sin(k * Math.PI) * 0.25)))); await p.espera(0.5); }
    l.jeito = 'pe'; await p.espera(0.35); l.faz('sacode'); void ladra(p, 'feliz', false, true); await p.espera(0.9); await p.anda(PR, -0.64, 2, 0.9, 1.7); l.jeito = 'senta'; this.barra(0.12);
  }
  /** Arrasta o papel sujo: ele se enrola sozinho e vai para a lixeira, que abre quando ele chega perto. */
  private async jogaFora(): Promise<void> {
    const { p, c } = this, boca = LIXO.clone().setY(0.7), q: Peca = { o: this.papel, casa: this.papel.position.clone(), em: 0 }; let foi = false; this.agora = 'lixo'; this.diz('pa_lixo', 0); p.dica('Leve o papel sujo para o lixo');
    c.arrasta([q], (_, __, onde) => { if (foi || c.perto(onde, [boca], 0.95) < 0) return; foi = true; q.presa = true; }, () => (foi ? null : [q, boca])); c.quadro = (dt) => { this.quadro(dt); this.abre = foi || c.pega === 0; if (!foi) this.enrola = Math.min(1, Math.max(0, this.enrola + (c.pega === 0 ? dt * 5 : -dt * 4))); };
    await p.ate(() => foi); p.dica(''); this.enrola = 1; await c.leva(this.papel, boca.clone().setY(1), 0.28, 0.2); await c.leva(this.papel, boca.clone().setY(0.25), 0.3, 0, 0.7); this.papel.visible = false; c.som.fx('pouso', 0.4, 0.9); c.largou(); this.abre = false; c.quadro = (dt) => this.quadro(dt); this.nota(0); this.barra(0.35); this.brilha(boca, 6); p.faz('palmas', 'capi'); await p.espera(0.45); c.som.fx('toc', 0.3, 0.8);
  }
  /** Esfrega com o dedo onde molhou: cada gotinha some aos poucos. */
  private async passaPano(): Promise<void> {
    const { p, c } = this, n = [2, 3, 5][this.idade], ult = v3(); this.agora = 'pano';
    const casas = [[-0.16, 0.02], [0.3, 0.12], [0.06, -0.24], [-0.36, -0.2], [0.44, -0.16]]; for (let i = 0; i < n; i++) { const o = c.poe(gota(this.fez, i * 2.1), AQUI.x + casas[i][0], 0.004, AQUI.z + casas[i][1]); c.brota(o, 0.3); this.gotas.push({ o, k: 1 }); }
    const pano = c.poe(this.pano, 0.05, 0.05, 1.95, 1.5, 0.3); c.brota(pano); this.diz('pa_pano', 0); p.dica('Esfregue com a esponja'); let som = 0, antes = false;
    p.certo = () => { const g = this.gotas.find((x) => x.k > 0); return g ? { de: g.o.position.clone().add(v3(-0.16, 0.05, 0)), para: g.o.position.clone().add(v3(0.2, 0.05, 0)) } : null; }; p.parado = 2.6;
    c.quadro = (dt) => {
      this.quadro(dt); const baixo = p.dedo.baixo, d = p.noChao(0.05), alvo = v3(THREE.MathUtils.clamp(d.x, -1.2, 1.2), 0.03, THREE.MathUtils.clamp(d.z, -0.2, 2.4)); som -= dt;
      if (baixo) { if (!antes) ult.copy(alvo); pano.position.lerp(alvo, 1 - Math.exp(-dt * 26)); const anda = Math.min(0.2, ult.distanceTo(alvo)); ult.copy(alvo); pano.rotation.y = 0.3 + Math.sin(p.t * 14) * 0.18 * Math.min(1, anda * 30);
        for (const g of this.gotas) if (g.k > 0 && Math.hypot(g.o.position.x - pano.position.x, g.o.position.z - pano.position.z) < 0.27 && anda > 0.002) {
          g.k -= anda * 0.95; if (som <= 0) { som = 0.34; c.som.fx('esponja', 0.26, 0.95 + Math.random() * 0.2); } if (Math.random() < 0.5) p.m.solta('agua', g.o.position.clone().add(v3((Math.random() - 0.5) * 0.3, 0.06, (Math.random() - 0.5) * 0.2)), 0.035 + Math.random() * 0.03, v3((Math.random() - 0.5) * 0.3, 0.35, 0), 0.7, 0.4);
          g.o.scale.setScalar(Math.max(0.001, 0.25 + 0.75 * g.k)); if (g.k <= 0) { g.o.visible = false; this.brilha(g.o.position, 5); const feitas = this.gotas.filter((x) => x.k <= 0).length; this.nota(feitas); this.barra(0.35 + (0.3 * feitas) / n); }
        } } antes = baixo;
    };
    await p.ate(() => this.gotas.every((g) => g.k <= 0)); c.largou(); c.quadro = (dt) => this.quadro(dt); p.dica(''); await c.some(pano, 0.25);
  }
  /** O papel limpo sai do pacote e se abre no lugar. */
  private async poeNovo(): Promise<void> {
    const { p, c } = this, casa = PACOTE.clone().add(v3(-0.01, 0.3, 0)), novo = c.poe(dobrado(), casa.x, casa.y, casa.z, 1, -0.25), m = c.poe(marca(), AQUI.x, AQUI.y, AQUI.z), q: Peca = { o: novo, casa, em: 0 }; c.brota(novo); c.brota(m); this.agora = 'novo'; this.diz('pa_novo', 0); p.dica('Coloque o papel limpo'); let foi = false;
    c.arrasta([q], (_, __, onde) => { if (foi || c.perto(onde, [AQUI], 0.95) < 0) return; foi = true; q.presa = true; }, () => (foi ? null : [q, AQUI])); c.quadro = (dt) => { this.quadro(dt); m.scale.setScalar(1 + Math.sin(p.t * 4) * 0.02); if (c.pega === 0) novo.rotation.y *= 0.9; };
    await p.ate(() => foi); p.dica(''); c.largou(); c.quadro = (dt) => this.quadro(dt); await c.leva(novo, AQUI.clone(), 0.25, 0.1); m.visible = novo.visible = false;
    // abre: primeiro para os lados, depois para a frente
    this.sujo.visible = this.rolo.visible = false; this.enrola = 0; this.papel.visible = this.aberto.visible = true; this.papel.position.copy(AQUI); this.papel.rotation.set(0, 0, 0); this.papel.scale.setScalar(1); c.som.fx('papel', 0.4, 1.1); await c.anima(0.5, (k) => { const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1); this.aberto.scale.set(0.5 + 0.5 * a, 1 + Math.sin(k * Math.PI) * 2, 0.5 + 0.5 * b); }); this.aberto.scale.setScalar(1); this.barra(0.9); this.nota(5); this.brilha(AQUI, 10);
  }
  private nota(n: number): void { this.c.nota(n); }
  private quadro(dt: number): void {
    this.tampa += ((this.abre ? 1 : 0) - this.tampa) * (1 - Math.exp(-dt * 12)); this.lixo.tampa.rotation.x = -1.5 * this.tampa;
    const e = this.enrola; this.aberto.visible = e < 0.55; if (e < 0.55 && e > 0) this.aberto.scale.set(1 - e * 1.3, 1, 1 - e * 0.9); else if (!e && this.agora === 'lixo') this.aberto.scale.setScalar(1);
    this.rolo.visible = e >= 0.55; this.rolo.scale.setScalar(0.7 + 0.5 * e); if (this.agora === 'lixo') { this.sujo.visible = e < 0.3; }
    // um cheirinho balançando em cima, enquanto está sujo
    this.cheiro.visible = this.sujo.visible && e < 0.1 && this.sujo.scale.x > 0.9; this.cheiro.position.set(this.sujo.position.x, 0.2 + Math.sin(this.p.t * 2.2) * 0.025, this.sujo.position.z); this.cheiro.rotation.z = Math.sin(this.p.t * 1.7) * 0.07;
  }
}

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & { grupo(l: Lugar): THREE.Object3D; late(t: string, seg: number): void; /** Ninguém falando nem brincando. */ calma(): boolean; /** Vai até a pia lavar as mãos. */ lavaMaos(): void; /** Nos testes, a vontade só vem quando pedem. */ solto: boolean };
/** Cuida da vontade dele no dia a dia. */
export function papelDele(m: Mesa) {
  const { e, som } = m; let apertado = false, espera = 0, volta = 0, ocupado = false, no: THREE.Group | null = null, mancha: THREE.Group | null = null, lugar: Lugar = 'cozinha';
  const s = () => e.principe.papel, qual = (): Fez => (s().comeu || s().vezes % 3 === 1 ? 'coco' : 'xixi');
  const nova = () => { const q = s(); q.falta = VONTADE[0] + Math.random() * (VONTADE[1] - VONTADE[0]); q.sujo = ''; q.comeu = false; };
  /** O papel no cantinho do banheiro, limpo ou sujo. */
  function chega(l: Lugar): void {
    lugar = l; if (l !== 'banho' || !e.principe.veio) { no?.removeFromParent(); return; }
    if (!no) { no = new THREE.Group(); no.add(papel()); no.position.set(0.84, 0.045, 1.42); no.scale.setScalar(0.56); } m.grupo('banho').add(no); pinta();
  }
  function pinta(): void { mancha?.removeFromParent(); mancha = null; if (!no || !s().sujo) return; mancha = feito(s().sujo as Fez); mancha.position.y = 0.012; no.add(mancha); }
  function abre(): void {
    if (ocupado || !m.livre()) return; const ja = !!s().sujo, fez = ja ? (s().sujo as Fez) : qual(); ocupado = true; som.toque();
    void buscaPrincipe(m.pelo(), e.principe.coroa).then((a) => { contrata(PR, comoBicho(a)); let fim = -1;
      m.palquinho(['capi', PR], async (p) => { try { fim = await new JogoPapel(p, faixaDe(e), a, fez, ja).faz(); } finally { a.lulu.jeito = 'pe'; dispensa(PR); ocupado = false; } }, () => { if (fim >= 0) pronto(); });
    }).catch(() => { ocupado = false; m.aviso('A internet falhou. Tente de novo!'); });
  }
  function pronto(): void {
    const q = s(); q.vezes++; apertado = false; nova(); pinta(); viu(e, 'papel_principe'); const b = e.mascote.lista.find((x) => x.tipo === 'principe'); if (b) { b.carinho = Math.min(100, b.carinho + 18); b.banho = Math.min(100, b.banho + 6); }
    const moedas = paga(e, 'papel_principe', 8); m.premio(6, moedas, 'papel_principe'); m.alegra(6); m.salva(); m.cortina(() => { m.sai(); m.lavaMaos(); });
  }
  return {
    chega, abre, foto: FOTO,
    get quer() { return apertado || !!s().sujo; }, get agora() { return ocupado; },
    /** Ele comeu: daqui a pouco vem a vontade. */
    comeu(): void { const q = s(); if (q.sujo || apertado) return; q.comeu = true; q.falta = Math.min(q.falta, 70); },
    /** Os testes pedem a vontade agora. */
    agoraMesmo(fez: Fez = 'xixi'): void { const q = s(); q.sujo = ''; q.falta = 0; q.comeu = fez === 'coco'; if (fez === 'xixi' && q.vezes % 3 === 1) q.vezes++; },
    /** Anda o tempo da vontade. Devolve se ele está pedindo, para o balão aparecer em cima dele. */
    passo(dt: number, a: Amiguinho): boolean {
      const q = s(), f = a.f as PrincipeDeCasa; if (ocupado) return false; if (q.sujo) return true;
      if (!apertado) { if (q.falta > 0 && !m.solto) return false; if ((q.falta -= dt) > 0 || !m.calma()) return false; apertado = true; espera = 0; volta = 0; const { t, seg } = late(som, f.lulu, 'chama', 0.85); m.late(t, seg); setTimeout(() => { if (apertado && !ocupado && m.calma()) void m.fala('pa_quer', 'capi'); }, (seg + 0.4) * 1000); }
      espera += dt; volta -= dt;
      // apertado, ele não para quieto: roda, cheira o chão e olha para ela
      if (volta <= 0 && !a.depois) { volta = 3.4; f.pose = 'pe'; f.lulu.faz(Math.random() < 0.5 ? 'gira' : 'cheira'); }
      // demorou: ele vai sozinho, e o papel fica esperando a troca
      if (espera > ESPERA && !a.depois && m.calma()) { const x = lugar === 'banho' ? 0.74 : a.pos.x > 0 ? 2.5 : -2.5, z = lugar === 'banho' ? 1.5 : 0.9; espera = -99; a.vaiPara(x, z, () => { q.sujo = qual(); apertado = false; m.salva(); if (lugar === 'banho') { f.lulu.jeito = 'pe'; som.fx('plof', 0.2, 1.3); pinta(); } }); }
      return true;
    },
    /** Tocou no papel do banheiro. */
    toca(r: THREE.Ray): boolean { if (lugar !== 'banho' || !no?.parent || !r.intersectBox(new THREE.Box3().setFromObject(no).expandByScalar(0.06), v3())) return false; if (apertado || s().sujo) abre(); else { som.fx('papel', 0.25, 1.2); m.aviso('O papel do Príncipe está limpinho!'); } return true; },
  };
}
