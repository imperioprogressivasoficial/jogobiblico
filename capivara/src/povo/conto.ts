/** A história de cada morador: ele vem até ela, conta uma parte e pede uma tarefa; ela ajuda, ele conta a próxima, e no fim a rua guarda uma lembrança. */
import * as THREE from 'three';
import { solta3D } from '../festas/obra';
import { nasce } from '../surge';
import { BAIRROS } from '../vila';
import { rosto } from './gente';
import { CAPITULOS, amizade, laco, tarefa, viveu, type Gesto } from './memoria';
import { LEMBRANCAS } from './lembrancas';
import type { MesaPovo, Vizinho } from './povo';
import { TAREFAS } from './tarefas';

/** O que ela pode fazer por quem está triste. */
const GESTOS: [Gesto, string, string][] = [['abraco', './arte/i/abraco.webp', 'Abraço'], ['ora', './arte/i/orar.webp', 'Orar juntos'], ['forca', './arte/i/m_estrela.webp', 'Dar força']];
/** Experiência e moedas de cada capítulo. */
const PAGA = [[0, 0], [4, 2], [6, 4], [8, 8], [15, 20]];
/** A distância entre os dois, na conversa. */
const LADO = 0.74, FRENTE = 3.3;
/** Celular deitado: não cabe balão, gente e cartão um em cima do outro (é a mesma medida do povo.css). */
const deitado = (): boolean => innerHeight <= 480 && innerWidth > innerHeight;
export const coracoes = (q: number, novo = false): string => `<span class="amor" role="img" aria-label="Amizade ${q} de 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < q ? 'cheio' : ''}${novo && i === q - 1 ? ' agora' : ''}"></i>`).join('')}</span>`;

interface Rua {
  /** Fala com o nome no balão. */ diz(v: Vizinho, qual: string): Promise<number>;
  cabeca(v: Vizinho, out: THREE.Vector3): THREE.Vector3;
  /** Espalha pela rua o que se perdeu na história. */ procura(v: Vizinho): boolean;
  /** Põe na rua a lembrança desta história. */ guarda(id: string): THREE.Group;
  /** Achou tudo: se ela ainda está por ali, ele emenda o final. */ segue(v: Vizinho): void;
  /** Quem estava esperando a vez ali na frente volta para o canto dele: ninguém fica no meio da conversa. */ abre(v: Vizinho): void;
  /** Ela deixou a tarefa para depois: ele espera no lugar dele, com o balão. */ adia(v: Vizinho): void;
}
export class Conto {
  /** Com quem ela está conversando. */ com: Vizinho | null = null;
  private vez = 0;
  private esperas: { t: number; ok: () => void; toque: boolean }[] = [];
  private lado = 1;
  private olha: 'dois' | 'coisa' = 'dois';
  private coisa: THREE.Vector3 | null = null;
  private seguro = { senta: 0, giro: 0.35 };
  private tela: HTMLElement;
  constructor(private m: MesaPovo, private r: Rua) {
    document.querySelector('#ui')!.insertAdjacentHTML('beforeend', '<div id="prosa"><button class="redondo sai" aria-label="Sair da conversa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg></button><div class="pe"></div></div>');
    this.tela = document.querySelector('#prosa')!;
    this.tela.querySelector<HTMLElement>('.sai')!.onclick = () => { this.m.som.toque(); this.sai(); };
  }
  get ativa(): boolean { return !!this.com; }
  /** De que lado ele está dela: -1, 1, ou 0 se ninguém está conversando. */
  get deQueLado(): number { return this.com ? this.lado : 0; }
  /** O que a câmera mostra de perto agora (a lembrança nova), para ninguém ficar na frente. */
  get mostrando(): THREE.Vector3 | null { return this.com && this.olha === 'coisa' ? this.coisa : null; }
  private get pe(): HTMLElement { return this.tela.querySelector('.pe')!; }

  /* ---------- tempo ---------- */
  passo(dt: number): void {
    for (const q of [...this.esperas]) if ((q.t -= dt) <= 0) { this.esperas.splice(this.esperas.indexOf(q), 1); q.ok(); }
    if (!this.com) return;
    // os dois viram um para o outro, sem dar as costas para a criança
    const c = this.m.capi.raiz.rotation, g = 0.62 * this.lado; c.y += (g - c.y) * (1 - Math.exp(-dt * 5));
  }
  private espera(t: number, toque = true): Promise<void> { return new Promise((ok) => { this.esperas.push({ t, ok, toque }); }); }
  /** O dedo na tela passa para a próxima fala. */
  toca(): void { const l = this.esperas.filter((q) => q.toque); if (!l.length) return; this.m.som.cala(); for (const q of l) { this.esperas.splice(this.esperas.indexOf(q), 1); q.ok(); } }

  /* ---------- câmera ---------- */
  enquadra(seg = 0): void {
    const { cam, capi } = this.m, a = cam.aspect, t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), v = this.com;
    if (!v) return;
    if (this.olha === 'coisa' && this.coisa) {
      const alto = Math.max(1.75, 1.35 / a), d = alto / 2 / t, y = 0.42;
      // chega perto na mesma linha de onde a rua é vista: o que aparece de longe não fica atrás de prédio de perto
      const alvo = new THREE.Vector3(this.coisa.x + (deitado() ? alto * a * 0.25 : 0), y, this.coisa.z), rumo = new THREE.Vector3(0, 11.4, 18.4).sub(alvo).normalize();
      this.m.olha(alvo.clone().addScaledVector(rumo, d), alvo, seg);
      return;
    }
    // os dois inteiros, entre o balão e o cartão de baixo
    const topo = Math.max(capi.topo.getWorldPosition(new THREE.Vector3()).y, 2.05 * v.m.tam) + 0.08, alto = Math.max(topo / 0.46, 1.86 / a), d = alto / 2 / t;
    // celular deitado: os dois de um lado, o balão e o cartão do outro
    if (deitado()) { const q = topo / 0.62, e = q / 2 / t, x = (LADO / 2) * this.lado, y = topo / 2 + q * 0.02; this.m.olha(new THREE.Vector3(x + q * a * 0.05, y + e * 0.14, FRENTE + e * 0.99), new THREE.Vector3(x + q * a * 0.23, y, FRENTE), seg); return; }
    // com o cartão da tarefa aberto, os dois sobem um pouco: o rosto fica entre o balão e o cartão
    const H = innerHeight, cartao = this.pe.querySelector<HTMLElement>('.pedido')?.offsetHeight ?? 0, cabeca = 0.515 - topo / 2 / alto, sobe = cartao ? Math.max(0, Math.min(cabeca + (0.66 * topo) / alto - (1 - (cartao + 24) / H), cabeca - 196 / H)) : 0;
    const x = (LADO / 2) * this.lado, y = topo / 2 + alto * (0.015 - sobe);
    this.m.olha(new THREE.Vector3(x, y + d * 0.17, FRENTE + d * 0.985), new THREE.Vector3(x, y, FRENTE), seg);
  }

  /* ---------- entra e sai ---------- */
  /** Ele larga o que está fazendo e vem até ela. `como`: 'pede' repete a tarefa que falta (a do capítulo `c`); 'volta' é quando ela acabou de ajudar; 'segue', quando ele emenda uma parte na outra. */
  async comeca(v: Vizinho, c: number, como: '' | 'pede' | 'volta' | 'segue' = ''): Promise<void> {
    if (this.com) return;
    const eu = ++this.vez, vivo = () => eu === this.vez, { m, r } = this, id = v.m.id, l = laco(m.e, id), nova = !l.n;
    this.com = v; this.olha = 'dois'; this.pe.innerHTML = '';
    const longe = m.rua()!.longe, x0 = v.b.raiz.position.x - longe;
    this.lado = x0 < -0.05 ? -1 : 1;
    this.seguro = { senta: +(v.turno.faz === 'senta'), giro: m.capi.raiz.rotation.y };
    v.b.senta = 0; v.b.reza = false; v.chamando = false;
    m.ocupa(true); m.apeia(true);
    // quem estava falando na rua dá a vez para ele
    m.som.cala();
    document.body.classList.add('proseando'); this.tela.classList.add('on');
    if (como === 'volta') m.capi.agir('comemora'); else m.capi.acenar(); m.som.toing();
    this.enquadra(1.3);
    r.abre(v);
    // se o lugar ainda estava ocupado, ele para do lado; assim que desocupa, chega mais
    const dele = v.b.raiz.position, falta = () => Math.hypot(dele.x - longe - LADO * this.lado, dele.z - FRENTE);
    for (let i = 0; i < 8 && vivo(); i++) {
      v.vai(longe + LADO * this.lado, FRENTE + 0.02, Math.max(1.15, falta() / 2.3));
      while (vivo() && v.indo) await this.espera(0.1, false);
      if (falta() < 0.15) break; await this.espera(0.3, false);
    }
    if (!vivo()) return;
    v.encara = -0.6 * this.lado;
    const fala = async (qual: string) => { const d = await Promise.race([r.diz(v, qual), this.espera(7, false).then(() => 2.6)]); if (vivo()) await this.espera(d + 0.35); return vivo(); };
    const ela = async (qual: string) => { const d = await Promise.race([m.falaCapi(qual), this.espera(7, false).then(() => 2)]); if (vivo()) await this.espera(d + 0.25); return vivo(); };
    if (como === 'pede') { if (await fala(c === 1 ? 'h1b' : 'h2t')) await this.oferece(v, c, vivo); return; }
    if (como === 'volta' && !(await ela('viz_pronto'))) return;
    if (c === 1) {
      if (nova && !(await fala('oi'))) return;
      if (!(await ela('viz_ouve')) || !(await fala('h1a')) || !(await fala('h1b'))) return;
      this.guarda(v, c);
      await this.oferece(v, c, vivo);
      return;
    }
    if (c === 2) {
      v.b.triste = true;
      if (!(await fala('h2a')) || !(await fala('h2b'))) return;
      void m.falaCapi('viz_sente');
      const g = await this.pergunta(); if (!vivo()) return;
      if (g === 'ora') { m.capi.orar(5); v.b.reza = true; } else m.capi.agir(g === 'abraco' ? 'abraca' : 'forca');
      if (g === 'abraco') v.b.acariciar();
      m.solta('coracao', this.meio(new THREE.Vector3()));
      if (!(await ela(`viz_${g}`))) return;
      if (g === 'ora') await this.espera(0.7);
      if (!vivo()) return;
      m.capi.orar(0); v.b.reza = false; v.b.triste = false; v.b.pular(); m.som.brilho();
      for (let i = 0; i < 4; i++) m.solta('coracao', this.meio(new THREE.Vector3()));
      if (!(await fala('h2c'))) return;
      this.guarda(v, c, g);
      if (await fala('h2t')) await this.oferece(v, c, vivo);
      return;
    }
    if (c === 3) {
      if (!(await fala('h3p'))) return;
      this.fecha(1);
      await this.espera(1.15, false);
      if (vivo() && !r.procura(v)) void r.diz(v, 'a');
      return;
    }
    if (!(await fala('h4a'))) return;
    const g = r.guarda(id), p = new THREE.Vector3(LEMBRANCAS[id].onde[0], 0, LEMBRANCAS[id].onde[1]);
    this.coisa = p; this.olha = 'coisa'; g.visible = false; this.enquadra(1.5);
    await this.espera(1.35, false); if (!vivo()) { g.visible = true; return; }
    g.visible = true; nasce(g, 0.5); m.som.fx('carrilhao', 0.5); m.som.fx('estrelas', 0.6);
    for (let i = 0; i < 9; i++) m.solta('brilho', p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.15 + Math.random() * 0.7, 0.2)));
    await this.espera(0.7, false); if (!vivo()) return;
    if (!(await fala('h4b'))) return;
    this.olha = 'dois'; this.enquadra(1.3);
    if (!(await ela('viz_fica'))) return;
    m.capi.agir('comemora'); v.b.pular();
    await this.fim(v, c, vivo);
  }
  private meio(p: THREE.Vector3): THREE.Vector3 { return p.set((LADO / 2 + (Math.random() - 0.5) * 0.5) * this.lado, 0.6 + Math.random() * 0.3, FRENTE + 0.25); }
  private pergunta(): Promise<Gesto> {
    return new Promise((ok) => {
      this.pe.innerHTML = `<div class="escolhas">${GESTOS.map(([g, f, n]) => `<button data-g="${g}"><img src="${f}" alt="">${n}</button>`).join('')}</div>`;
      this.pe.querySelectorAll<HTMLElement>('[data-g]').forEach((b) => { b.onclick = () => { this.m.som.faz('certo'); this.pe.innerHTML = ''; ok(b.dataset.g as Gesto); }; });
    });
  }
  /** O capítulo acabou na rua, sem a conversa de perto: só mostra a amizade crescendo. */
  termina(v: Vizinho, c: number, fala: Promise<number>): void {
    this.tela.classList.add('on', 'solta');
    void this.fim(v, c, undefined, fala).then(() => { if (!this.com) this.pe.innerHTML = ''; if (!this.com) this.tela.classList.remove('on'); this.tela.classList.remove('solta'); if (c < CAPITULOS && !this.com) this.r.segue(v); });
  }
  /** Anota que este capítulo já foi: a amizade cresce, e o que ele vale cai na conta. Devolve os corações e se nasceu um agora. */
  private guarda(v: Vizinho, c: number, g?: Gesto): string {
    const { m } = this, id = v.m.id, antes = amizade(laco(m.e, id));
    viveu(m.e, id, g);
    const l = laco(m.e, id), agora = amizade(l);
    l.n = Math.max(1, l.n); m.conto(PAGA[c][0], PAGA[c][1], `conto_${id}${c}`); m.alegra(8); m.salva(); m.mudou();
    return (this.amor = coracoes(agora, agora > antes));
  }
  private amor = '';
  /** Ele pede a tarefa: o cartão mostra o que é, e ela escolhe ajudar agora ou depois. */
  private async oferece(v: Vizinho, c: number, vivo: () => boolean): Promise<void> {
    const { m } = this, id = v.m.id, [jogo, nome] = TAREFAS[id][c - 1];
    this.pe.innerHTML = `<div class="pedido"><div class="laco"><img src="${rosto(id)}" alt=""><div><strong>${v.m.nome}</strong>${this.amor || coracoes(amizade(laco(m.e, id)))}<small>História ${c} de ${CAPITULOS}</small></div></div>
      <div class="tarefa"><img src="./jogos/${jogo}.webp" alt=""><strong>${nome}</strong></div>
      <div class="passos"><button class="texto" data-t="depois">Depois</button><button class="acao verde" data-t="vai"><span>Ajudar</span></button></div></div>`;
    this.amor = ''; m.som.brilho(); this.enquadra(0.6);
    const vai = await new Promise<boolean>((ok) => { this.pe.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((b) => { b.onclick = () => { m.som.toque(); this.pe.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((q) => { q.disabled = true; }); ok(b.dataset.t === 'vai'); }; }); });
    if (!vivo()) return;
    if (!vai) { this.sai(); return; }
    m.capi.agir('comemora'); v.b.pular(); void m.falaCapi('viz_vou');
    await this.espera(1.1, false);
    if (vivo()) m.tarefa(id);
  }
  /** Guarda o capítulo e mostra a amizade crescendo. */
  private async fim(v: Vizinho, c: number, vivo: () => boolean = () => true, fala: Promise<number> = Promise.resolve(0)): Promise<void> {
    const { m } = this, amor = this.guarda(v, c), conta = c < CAPITULOS ? `História ${c} de ${CAPITULOS}. Agora vem o final!` : 'História completa!';
    this.amor = '';
    this.pe.innerHTML = `<div class="laco"><img src="${rosto(v.m.id)}" alt=""><div><strong>${v.m.nome}</strong>${amor}<small>${conta}</small></div></div>`;
    m.som[c === CAPITULOS ? 'festa' : 'brilho']();
    const d = await Promise.race([fala, this.espera(3, false).then(() => 0)]);
    await this.espera(Math.max(c < CAPITULOS ? 2.6 : 4.2, d + 0.4));
    if (vivo() && this.com) this.sai();
  }
  /** Volta para a rua. Cada um retoma o que fazia. */
  sai(): void { const v = this.com; if (!v) return; this.vez++; this.m.som.cala(); this.fecha(1.1); if (tarefa(this.m.e, v.m.id)) this.r.adia(v); }
  /** A cidade mudou de lugar ou de hora no meio da conversa. */
  larga(): void { if (this.com) { this.vez++; this.fecha(0); } }
  private fecha(seg: number): void {
    const v = this.com!, { m } = this;
    this.com = null; this.coisa = null; this.pe.innerHTML = '';
    v.encara = null; v.b.triste = false; v.b.reza = v.turno.faz === 'ora'; v.b.senta = 0; v.volta(this.seguro.senta);
    m.capi.orar(0);
    document.body.classList.remove('proseando'); this.tela.classList.remove('on');
    m.apeia(false); m.ocupa(false); m.capi.raiz.rotation.y = this.seguro.giro;
    if (seg) m.enquadra(seg);
    for (const q of this.esperas.splice(0)) q.ok();
  }
}
/** Onde a lembrança fica na cidade. */
export function poeLembranca(g: THREE.Group, id: string, bairro: number): void { const [x, z] = LEMBRANCAS[id].onde; g.position.set(BAIRROS[bairro].x + x, 0, z); }
export const tiraLembranca = (g: THREE.Object3D): void => solta3D(g);
