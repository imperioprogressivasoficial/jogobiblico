/** O cadeado do baú: três figuras em segredo. Verde está no lugar certo, amarelo é daquele segredo mas em outro lugar, cinza não é. No fim o capitão pede desculpa. */
import { Passageiro } from '../../parque/pose';
import { areiaEm } from '../mar';
import type { Mesa, Regras, Vista } from '../jogo';
import type { Bando } from './capitao';
import { buscaBando } from './capitao';
import { Etapa, embaralha } from './etapa';
import { SEGREDO, bau, papagaio, v3 } from './nau';

const CASAS = 3, TENTA = 7;

export class Bau extends Etapa {
  readonly id = 'pi_bau' as const;
  toque = '';
  readonly total = CASAS;
  private bau = bau();
  private louro = papagaio();
  private bando: Bando | null = null;
  private quem: Passageiro | null = null;
  private segredo: string[] = [];
  private agora: string[] = [];
  private feitas: { q: string[]; c: string[] }[] = [];
  private painel: HTMLElement | null = null;
  private abriu = 0;
  private treme = 0;
  private ocupado = false;

  constructor(m: Mesa, r: Regras) { super(m, r); this.grupo.add(this.bau.g, this.louro.g); }
  comeca(): void {
    const { capi, fotos } = this.m;
    this.inicio(TENTA, 'q_pi_bau');
    Object.assign(this, { segredo: embaralha(SEGREDO.map(([id]) => id)).slice(0, CASAS), agora: [], feitas: [], abriu: 0, treme: 0, ocupado: false });
    this.escolhas = [...SEGREDO.map(([id, nome]) => ({ id, nome, foto: fotos[`q_pi_f_${id}`] })), { id: 'apaga', nome: 'Apagar', foto: fotos.q_p_seta }];
    capi.raiz.position.set(-1.02, areiaEm(-1.02, 0.1), 0.1); capi.raiz.rotation.set(0, 0.6, 0);
    this.quem = new Passageiro(capi);
    this.bau.g.position.set(0, areiaEm(0, 0.45), 0.45);
    this.bau.ouro.visible = false;
    this.louro.g.position.set(1.75, 1.27 + areiaEm(1.75, -1.1), -1.1); this.louro.g.rotation.y = -0.35;
    const v = this.vez;
    void buscaBando().then((b) => {
      if (v !== this.vez) return;
      this.bando = b;
      const poe = (q: Bando['capitao'], x: number, z: number, r: number, s: number) => { q.raiz.position.set(x, areiaEm(x, z), z); q.raiz.rotation.set(0, r, 0); q.raiz.scale.setScalar(s); q.feliz = false; this.grupo.add(q.raiz); };
      const k = 0.3 + 0.5 * capi.tamanho; poe(b.capitao, 1.18, -0.02, -0.42, k); poe(b.ajudantes[0], 0.42, -0.98, -0.12, k * 0.9); poe(b.ajudantes[1], -0.3, -1.12, 0.1, k * 0.86);
      b.capitao.careta = 'aflito';
    });
    this.painel?.remove();
    this.painel = document.createElement('div'); this.painel.className = 'pi-cadeado'; document.body.append(this.painel);
    this.mostra();
  }
  private mostra(): void {
    const { fotos } = this.m, casa = (q = '', c = '') => `<i class="${c}">${q ? `<img src="${fotos[`q_pi_f_${q}`]}" alt="${SEGREDO.find(([id]) => id === q)![1]}">` : ''}</i>`;
    this.painel!.innerHTML = `<p>${[0, 1, 2].map((i) => casa(this.agora[i], this.agora.length === i ? 'aqui' : '')).join('')}</p><div>${Array.from({ length: TENTA - 1 }, (_, n) => { const f = this.feitas[n]; return `<p>${[0, 1, 2].map((i) => casa(f?.q[i], f?.c[i])).join('')}</p>`; }).join('')}</div>`;
  }
  escolhe(id: string): void {
    if (this.ocupado) return;
    const { som } = this.m;
    if (id === 'apaga') { if (this.agora.length) { this.agora.pop(); som.fx('pop2', 0.4, 0.9); this.mostra(); } return; }
    if (this.agora.includes(id)) { som.nao(); this.painel!.querySelectorAll('p')[0].children[this.agora.indexOf(id)].animate([{ transform: 'none' }, { transform: 'scale(1.18) rotate(-6deg)' }, { transform: 'scale(1.18) rotate(6deg)' }, { transform: 'none' }], 320); return; }
    this.agora.push(id); som.fx('toc', 0.6, 0.9 + this.agora.length * 0.12); this.mostra();
    if (this.agora.length === CASAS) void this.tenta();
  }
  private async tenta(): Promise<void> {
    this.ocupado = true;
    const q = this.agora, c = q.map((x, i) => (this.segredo[i] === x ? 'certo' : this.segredo.includes(x) ? 'quase' : 'fora')), { som } = this.m;
    const casas = [...this.painel!.querySelector('p')!.children] as HTMLElement[];
    if (!(await this.anima(0.25))) return;
    for (let i = 0; i < CASAS; i++) { casas[i].className = c[i]; som.sino(c[i] === 'certo' ? 784 : c[i] === 'quase' ? 587 : 330); this.treme = 1; if (!(await this.anima(0.34))) return; }
    const certos = c.filter((x) => x === 'certo').length;
    if (certos === CASAS) { for (let i = 0; i < CASAS; i++) this.r.conta(); await this.final(); return; }
    if (!this.gasta()) {
      this.agora = this.segredo; this.mostra(); casas.length = 0;
      this.painel!.querySelectorAll('p')[0].classList.add('era');
      if (await this.anima(2.2)) this.r.perde();
      return;
    }
    if (!(await this.anima(0.5))) return;
    this.feitas.push({ q, c }); this.agora = []; this.mostra(); this.ocupado = false;
    if (this.feitas.length === 1) void this.m.fala('pi_cores');
  }
  /** O baú abre, o capitão pede desculpa e devolve o que não era dele. */
  private async final(): Promise<void> {
    const { som, capi } = this.m, b = this.bando;
    this.escolhas = []; this.r.botoes(); this.painel?.classList.add('sai'); this.m.enquadra(0.7);
    this.bau.ouro.visible = true;
    som.fx('range1', 0.7, 0.8);
    if (!(await this.anima(1.1, (k) => { this.abriu = Math.sin(k * Math.PI / 2) + Math.sin(k * Math.PI) * 0.12; }))) return;
    som.festa(); som.fx('moedas', 0.6, 1); capi.agir('comemora');
    for (let i = 0; i < 16; i++) this.m.solta('brilho', v3((Math.random() - 0.5) * 0.9, 0.9, 0.5), 0.13, v3((Math.random() - 0.5) * 1.6, 1.6 + Math.random() * 1.4, 0.5), 1.3);
    if (!(await this.anima(1.2))) return;
    for (const [fala, triste] of [['capitao_desculpa', true], ['capitao_devolve', false]] as const) {
      if (b) { b.capitao.triste = triste; b.capitao.careta = triste ? 'aflito' : ''; b.capitao.feliz = !triste; b.capitao.falar(4); if (!triste) b.capitao.agir('comemora'); }
      const d = await this.ouve(fala, 'povo');
      if (d < 0) return;
      b?.capitao.falar(d);
      if (!(await this.anima(d + 0.4))) return;
    }
    for (const a of b?.ajudantes ?? []) { a.feliz = true; a.pular(); }
    const d = await this.ouve('pi_perdoa');
    if (d >= 0 && await this.anima(Math.min(d, 6) + 0.3)) this.r.acaba();
  }
  /** Para os testes. */
  resposta(): string[] { return this.segredo; }
  toca(): void { /* tudo pelos botões */ }
  vista(): Vista { return { alvo: v3(0.12, 0.72 + 0.12 * this.m.capi.tamanho, 0), vira: 0, inclina: 0.2, largo: 3.7, alto: 2.3 }; }
  passo(dt: number, t: number): void {
    const { quem: q, louro: L, bau: b } = this;
    if (!q) return;
    this.treme = Math.max(0, this.treme - dt * 4);
    b.tampa.rotation.x = -this.abriu * 1.75; b.g.rotation.z = Math.sin(t * 40) * 0.012 * this.treme; b.g.scale.setScalar(1 + this.treme * 0.03);
    L.corpo.rotation.z = Math.sin(t * 1.4) * 0.05; L.cabeca.rotation.set(0, -0.3 + Math.sin(t * 0.8) * 0.3, 0); L.asas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.08 + (this.abriu ? Math.abs(Math.sin(t * 9)) * 0.8 : 0)); });
    for (const x of this.bando ? [this.bando.capitao, ...this.bando.ajudantes] : []) x.atualizar(dt);
    q.riso.passo(this.abriu ? 1 : 0.2, dt); q.aplica(dt);
  }
  larga(): void {
    super.larga();
    this.painel?.remove(); this.painel = null;
    for (const x of this.bando ? [this.bando.capitao, ...this.bando.ajudantes] : []) x.raiz.removeFromParent();
  }
}
