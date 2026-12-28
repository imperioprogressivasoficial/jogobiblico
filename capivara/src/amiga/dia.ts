/** "Como foi o seu dia?": a carinha de hoje, o que foi bom ou difícil, uma situação com os amigos para resolver e um desafio para amanhã. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { faz as daBriga, metades } from '../brigas/coisas';
import { Cena } from '../brigas/cena';
import type { Pose } from '../capivara';
import { coisa } from '../missoes/coisas';
import { postas } from './junto';
import { sorte, v3, type Ator, type Palco, type Voz } from '../palco';
import { BOAS, DESAFIOS, DIFICIL, LEGAL, SENTE, type Caso, type Faz, type Sente } from './dados';

const { sin, cos, min, max, PI } = Math, dois = [1, -1] as const;
const macio = (k: number) => { const q = min(1, max(0, k)); return q * q * (3 - 2 * q); };
export interface Pergunta {
  /** 0 bebê, 1 jovem, 2 adulta: a conversa cresce com ela. */ fase: number; /** Quantas respostas a situação mostra. */ opcoes: number;
  escola: boolean; caso: Caso; /** O desafio de antes, esperando resposta. */ cobra: string; /** Pode propor outro para amanhã ('' quando já tem um esperando). */ desafio: string; sorteia(): string;
  fala(id: string): string; /** A conversa parou com cuidado: nada de festa nem de moeda. */ parou(): void;
  sentiu(s: Sente, o: string): void; recado(): void; cumpriu(sim: boolean): void; aceitou(id: string): void; resolveu(dePrimeira: boolean): void;
}
type Item = { id: string; nome: string; foto: string };
const NOMES_FAZ = (f: Faz): string => `./fotos/am_${f}.webp`;
/** Quem é o adulto que ajuda. */
export const ADULTO = (id: string): Voz => (id === 'internet' ? 'bento' : 'lili');
export const elencoDo = (c: Caso): Voz[] => [c.a as Voz, c.b as Voz, ...(c.op[0][0] === 'conta' ? [ADULTO(c.id)] : [])];
const junta = (w: Pose) => { postas(w); w.gira('cabeca', 0.12, 0, 0); };
const segura = (w: Pose) => { w.cala(1); for (const s of dois) { w.braco(s, -0.45, 0.8, 1.02); w.mao(s, 0, 0.8); } };

export class Dia {
  /** O que a tela está perguntando agora. */
  agora: '' | 'cobra' | 'sente' | 'legal' | 'porque' | 'recado' | 'caso' | 'tres' | 'desafio' = ''; erros = 0; certa = ''; readonly c: Cena;
  private lagrima = 0; private chorando: Ator[] = []; private preso: ((dt: number) => void)[] = []; private cena: THREE.Object3D[] = []; private brinq: THREE.Object3D | null = null;
  constructor(readonly p: Palco, readonly q: Pergunta) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    this.c.quadro = (dt) => { for (const f of this.preso) f(dt); if (this.chorando.length && (this.lagrima -= dt) < 0) { this.lagrima = 0.5; for (const a of this.chorando) for (const l of dois) { const r = a.c.raiz.rotation.y; p.m.solta('agua', a.c.pontoBoca(v3()).add(v3((cos(r) * 0.2 * l + sin(r) * 0.05) * a.tam * 1.2, 0.2 * a.tam, (-sin(r) * 0.2 * l + cos(r) * 0.05) * a.tam * 1.2)), 0.022, v3(sorte(0.1), 0.05, 0.05), 0.7, 2.4); } } };
  }
  get capi(): Ator { return this.p.a('capi'); }
  private diz(id: string, espera = true): Promise<void> { return this.p.diz('capi', this.q.fala(id), espera); }
  private perto(seg = 0.9): void { this.p.camera(0, 0.5, 0, 2.3, 4.1, seg, 0.12); }

  /** Uma grade de figuras grandes; devolve qual foi. */
  private async pergunta(q: Dia['agora'], l: Item[], classe: string, nota = ''): Promise<number> {
    const { p } = this, b = p.baixo(`<div class="am-pede"><div class="am-grade ${classe}">${l.map((o, i) => `<button data-i="${i}" data-id="${o.id}"><img src="${o.foto}" alt=""><span>${o.nome}</span></button>`).join('')}</div>${nota ? `<small class="am-nota">${nota}</small>` : ''}</div>`, 'com-conta'); let qual = -1; this.agora = q;
    b.querySelectorAll<HTMLElement>('.am-grade button').forEach((x) => { x.onclick = () => { if (qual >= 0) return; qual = Number(x.dataset.i); p.m.som.cuic(); x.classList.add('foi'); }; });
    await p.ate(() => qual >= 0); this.agora = ''; p.fechaBalao(); await p.espera(0.28); p.baixo(''); return qual;
  }
  private async simNao(q: Dia['agora'], sim: string, nao: string, foto = ''): Promise<boolean> {
    const { p } = this, b = p.baixo(`<div class="am-dois">${foto ? `<img src="${foto}" alt="">` : ''}<button class="acao verde" data-v="1"><span>${sim}</span></button><button class="acao azul" data-v="0"><span>${nao}</span></button></div>`, 'com-conta'); let v = -1; this.agora = q;
    b.querySelectorAll<HTMLElement>('[data-v]').forEach((x) => { x.onclick = () => { if (v < 0) { v = Number(x.dataset.v); p.m.som.toque(); } }; });
    await p.ate(() => v >= 0); this.agora = ''; p.fechaBalao(); p.baixo(''); return v === 1;
  }

  /** Só uma situação, para quem já conversou hoje. */
  async so(): Promise<void> { const { p } = this, a = await p.entra('capi', 0, 0, 0); a.c.humor = 'feliz'; p.cenario.veste('campo'); this.perto(0.01); await p.espera(0.35); await this.historia(); a.c.acenar(); p.coracoes(a, 4); await p.espera(1); }
  async faz(): Promise<void> {
    const { p, q } = this, a = await p.entra('capi', 0, 0, 0); let cumpriu = false; a.c.humor = 'feliz'; p.cenario.veste('campo'); this.perto(0.01); await p.espera(0.35); a.c.acenar(); p.m.som.fx('cuic1', 0.25);
    if (q.cobra) {
      void this.diz('am_cobra', false); const d = DESAFIOS.find((x) => x.id === q.cobra)!, sim = await this.simNao('cobra', 'Consegui!', 'Ainda não', d.foto); q.cumpriu(sim); cumpriu = sim;
      if (sim) { p.m.som.festa(); p.confete(); p.coracoes(a, 7); p.faz('comemora', 'capi'); } await this.diz(sim ? 'am_fez' : 'am_naofez');
    }
    void this.diz(q.escola ? 'am_escola' : 'am_dia', false); const s = SENTE[await this.pergunta('sente', SENTE, 'cinco', 'Quem cuida de você também vê.')]; q.sentiu(s.id, '');
    await this.acolhe(s.id);
    if (s.bom) { void this.diz('am_legal', false); const o = LEGAL[await this.pergunta('legal', LEGAL, 'quatro')]; q.sentiu(s.id, o.id); a.c.humor = 'feliz'; await this.diz(`am_l_${o.id}`); }
    else if (!(await this.escuta(s.id))) { q.parou(); p.faz('abraca', 'capi'); p.coracoes(a, 5); await p.espera(1.6); return; }
    this.normal(); await this.historia();
    if (q.fase > 1) await this.tres();
    if (q.fase > 0 && q.desafio && (!q.cobra || cumpriu)) {
      const id = q.sorteia(), d = DESAFIOS.find((x) => x.id === id)!; await p.diz('capi', 'am_des1'); void p.diz('capi', `am_d_${d.id}`, false); const sim = await this.simNao('desafio', 'Eu topo!', 'Hoje não', d.foto); if (sim) { q.aceitou(d.id); p.faz('comemora', 'capi'); p.m.som.brilho(); } await this.diz(sim ? 'am_topa' : 'am_naotopa');
    }
    a.c.acenar(); p.coracoes(a, 5); await this.diz('am_fim');
  }

  /** Ela mostra que entendeu: fica do jeito que a criança está, chega perto e abraça. */
  private async acolhe(s: Sente): Promise<void> {
    const { p } = this, a = this.capi;
    if (s === 'feliz') { p.faz('comemora', 'capi'); p.coracoes(a, 5); p.m.som.fx('cuic2', 0.25); }
    else if (s === 'calma') p.brilhos(p.cabeca(a, 0), 5);
    else { a.c.humor = 'normal'; a.c.careta = 'aflito'; void p.anda('capi', 0, 0.55, 0, 0.9); }
    await this.diz(`am_${s}`); if (s === 'triste' || s === 'medo') { p.faz('abraca', 'capi'); p.coracoes(a, 4); p.m.som.fx('esponja', 0.22, 0.9); await p.espera(1.5); }
  }
  /** O que aconteceu? Devolve falso quando a conversa deve parar por aqui, com cuidado. */
  private async escuta(s: Sente): Promise<boolean> {
    const { p, q } = this, a = this.capi; void this.diz('am_porque', false); const o = DIFICIL[await this.pergunta('porque', DIFICIL, 'seis')], serio = o.id === 'machucou'; q.sentiu(s, serio ? '' : o.id);
    await this.diz(`am_h_${o.id}`); p.faz('abraca', 'capi'); p.coracoes(a, 4); p.m.som.fx('esponja', 0.22, 0.9); await p.espera(1.8);
    if (serio) {
      p.dica('Disque 100: é de graça'); void p.diz('capi', 'am_recado', false); const sim = await this.simNao('recado', 'Quero', 'Não'); if (sim) q.recado(); p.dica(''); await this.diz(sim ? 'am_recado_sim' : 'am_recado_nao'); return false;
    }
    if (o.id !== 'nada') { // respira junto, duas vezes
      void p.diz('capi', 'qp_respira', false); const t0 = p.t, ar = () => { const u = (p.t - t0) % 5; return u < 2.4 ? macio(u / 2.4) : 1 - macio((u - 2.6) / 2.3); }; a.c.careta = '';
      a.c.jeito = (w) => { const k = ar(); w.cala(1); for (const l of dois) { w.braco(l, 0.25 + 0.75 * k, 0.5 - 0.3 * k, 0.5 * (1 - k)); w.mao(l, 0.3 * k, 0.1); } w.gira('cabeca', -0.12 * k + 0.05, 0, 0); }; const f = (): void => { a.c.respiro = ar(); }; this.preso.push(f);
      for (let i = 0; i < 2; i++) { p.dica('Puxa o ar...'); p.m.som.fx('inspira', 0.4); await p.espera(2.5); p.dica('Solta devagar...'); p.m.som.fx('expira', 0.4); await p.espera(2.5); }
      p.dica(''); this.preso = this.preso.filter((x) => x !== f); a.c.respiro = 0; a.c.jeito = null;
    }
    a.c.careta = ''; a.c.humor = 'feliz'; return true;
  }

  /* ---------- o que você faria? ---------- */
  private sente(a: Ator, s: '' | 'tristeza' | 'raiva' | 'medo' | 'feliz'): void { this.chorando = this.chorando.filter((x) => x !== a); a.c.sente = s === 'feliz' ? '' : s; a.c.humor = s === 'feliz' ? 'feliz' : s === 'tristeza' ? 'triste' : 'normal'; a.c.careta = ''; }
  private poe(o: THREE.Object3D, x: number, y: number, z: number, tam = 1, giro = 0): THREE.Object3D { this.cena.push(o); return this.c.poe(o, x, y, z, o.scale.x * tam, giro); }
  /** Cada um no seu lugar e com a sua cara; depois de uma resposta que não ajuda, tudo volta para cá. */
  private async arma(k: Caso, primeira: boolean): Promise<void> {
    const { p } = this, A = k.a as Voz, B = k.b as Voz, pos = LUGARES[k.palco];
    if (primeira) { p.anda('capi', -0.98, 0.42, 0.62, 1.4).catch(() => 0); p.camera(-0.03, 0.5, 0, 3.45, 5.4, 1.1, 0.17); }
    else { p.a(A).livre = p.a(B).livre = false; await p.anda('capi', -0.98, 0.42, 0.62, 1.8); }
    const [ax, az, ag] = pos.a, [bx, bz, bg] = pos.b;
    if (primeira) {
      const longe = k.palco === 'novo' || k.palco === 'caiu'; await p.entra(A, longe ? 2.7 : ax, longe ? az - 0.3 : az, longe ? -1.4 : ag); await p.entra(B, bx, bz, bg);
      const br = (o: THREE.Object3D, ...l: [number, number, number, number?, number?]): THREE.Object3D => { const x = this.poe(o, ...l); this.c.brota(x); return x; };
      if (k.palco === 'so') br(coisa('bola'), -0.05, 0, 0.25, 0.42); if (k.palco === 'disputa') this.brinq = br(daBriga(k.id === 'lapis' ? 'lapis' : 'pipa', 1), 0.64, k.id === 'lapis' ? 0.55 : 0.12, 0.05, k.id === 'lapis' ? 1.5 : 0.75);
      if (k.palco === 'quebrou') { const o = br(coisa('robo'), 0.02, 0.16, 0.62, 0.62); o.rotation.set(0, 0.4, 1.35); const e = br(coisa('chave'), 0.36, 0, 0.82, 0.3); e.rotation.y = 0.8; } if (k.palco === 'fila') br(coisa('sorvete'), 1.3, 0, -0.95, 1.2);
      if (k.palco === 'erro') br(coisa(k.id === 'internet' ? 'telescopio' : 'quadro'), 1.28, 0, -0.62, 1.35); if (k.palco === 'premio') this.brinq = br(coisa('trofeu'), 0.62, 0, 0.55, 0.62); if (k.palco === 'lanche') { const g = new THREE.Group(); g.add(...metades('sanduiche')); this.brinq = br(g, 0, 0, 0, 0.5); }
      if (k.palco === 'novo') await p.anda(A, ax, az, ag, 0.8); if (k.palco === 'caiu') { br(coisa('patinho'), 1.42, 0, 0.35, 0.3); await p.anda(A, ax + 0.12, az, -1.5, 2.3); }
    } else { if (p.a(A).c.raiz.position.distanceTo(v3(ax, 0, az)) > 0.12) await p.anda(A, ax, az, ag, 1.6); p.vira(A, ag); if (p.a(B).c.raiz.position.distanceTo(v3(bx, 0, bz)) > 0.12) await p.anda(B, bx, bz, bg, 1.6); p.vira(B, bg); }
    const a = p.a(A), b = p.a(B); this.capi.c.humor = 'normal'; if (primeira) this.capi.c.careta = '';
    if (k.palco === 'caiu') {
      a.livre = true; const r = a.c.raiz, y0 = r.rotation.y; const vira = (x: number, y: number, g = y0): void => { r.rotation.set(0, g, 0); r.rotateX(x); r.position.y = y; };
      if (primeira) { await this.c.anima(0.26, (q) => vira(0.62 * macio(q), 0.05 * macio(q))); p.m.som.fx('pouso', 0.5); p.poeira(r.position.clone(), 7); }
      await this.c.anima(0.3, (q) => { const e = macio(q); vira(primeira ? 0.62 - 0.98 * e : -0.36 * e, 0.06, y0 + (-0.55 - y0) * e); });
      a.c.jeito = (w) => { w.cala(1); for (const s of dois) { w.braco(s, -0.35, 0.75 + sin(p.t * 5) * 0.03, 0.8); w.mao(s, 0.1, 0.5); } w.gira('cabeca', 0.3, 0, 0); };
    }
    this.sente(a, { so: 'tristeza', novo: 'medo', disputa: 'raiva', caiu: 'tristeza', lanche: 'tristeza', quebrou: 'tristeza', fila: 'feliz', raiva: 'raiva', erro: 'tristeza', chora: 'tristeza', roda: 'tristeza', premio: 'feliz' }[k.palco] as 'raiva'); if (/^(chora|quebrou|caiu)$/.test(k.palco)) this.chorando.push(a);
    this.sente(b, k.palco === 'disputa' ? 'raiva' : k.palco === 'so' || k.palco === 'novo' ? 'feliz' : ''); if (/chora|caiu|raiva|quebrou/.test(k.palco)) b.c.careta = 'aflito';
    if (k.id === 'empurrou') { this.sente(a, 'raiva'); this.capi.c.careta = 'aflito'; } if (k.id === 'perdi' || k.id === 'inveja') this.capi.c.careta = 'aflito'; if (k.id === 'muro') this.sente(a, 'feliz'); if (k.id === 'internet') { this.sente(a, 'medo'); }
    if (k.palco === 'lanche' && this.brinq && primeira) { const o = this.brinq, f = (): void => { const m = this.capi.c.pontoMao(1, v3()).add(this.capi.c.pontoMao(-1, v3())).multiplyScalar(0.5), r = this.capi.c.raiz.rotation.y; o.position.set(m.x + sin(r) * 0.12, m.y - 0.1, m.z + cos(r) * 0.12); o.rotation.y = r; }; this.preso.push(f); this.capi.c.jeito = segura; }
    if (k.palco === 'disputa') for (const o of [a, b]) o.c.jeito = (w) => { w.cala(1); for (const s of dois) { w.braco(s, 0.05, 1.05 + sin(p.t * 9 + s) * 0.05, 0.35); w.mao(s, 0.2, 0.3); } };
  }
  private async historia(): Promise<void> {
    const { p, q } = this, k = q.caso; await this.diz('am_faz', false); await this.arma(k, true); await p.espera(0.5);
    let ops = k.op.slice(0, 1).concat(k.op.slice(1).sort(() => Math.random() - 0.5).slice(0, q.opcoes - 1)); ops = ops.sort(() => Math.random() - 0.5); const foi = new Set<Faz>(); this.certa = k.op[0][0];
    for (;;) {
      void p.diz('capi', `am_q_${k.id}`, false); const i = await this.escolhe(ops, foi), [f] = ops[i];
      if (f === k.op[0][0]) { q.resolveu(!foi.size); await this.bom(k, f); break; }
      foi.add(f); this.erros++; p.m.som.nao(); await this.ruim(k, f); await this.arma(k, false);
    }
    await p.espera(0.4);
    // eles se despedem e a conversa volta a ser só das duas
    const l = [...p.atores.values()].filter((x) => x.voz !== 'capi'); this.chorando = []; for (const x of l) { x.livre = false; x.c.jeito = null; this.sente(x, 'feliz'); void p.anda(x.voz, 2.9, x.c.raiz.position.z, 1.4, 1.9).catch(() => 0); }
    for (const o of this.cena) void this.c.some(o).catch(() => 0); this.cena = []; this.preso = []; this.capi.c.jeito = null; await p.anda('capi', 0, 0, 0, 1.5); this.perto(); await p.espera(0.5); this.normal(); this.capi.c.humor = 'feliz';
  }
  private async escolhe(l: [Faz, string][], foi: Set<Faz>): Promise<number> {
    const { p } = this, b = p.baixo(l.map(([f, t], i) => `<button data-i="${i}" data-id="${f}" class="${foi.has(f) ? 'gasto' : ''}"><img src="${NOMES_FAZ(f)}" alt=""><span>${t}</span></button>`).join(''), 'escolhas am-escolhas'); let qual = -1; this.agora = 'caso';
    b.querySelectorAll<HTMLElement>('button').forEach((x) => { x.onclick = () => { if (qual >= 0 || x.classList.contains('gasto')) return; qual = Number(x.dataset.i); p.m.som.cuic(); x.classList.add('foi'); }; });
    await p.ate(() => qual >= 0); this.agora = ''; p.fechaBalao(); await p.espera(0.28); p.baixo(''); return qual;
  }
  /** O que não ajuda: ninguém leva bronca, mas dá para ver o que acontece. */
  private async ruim(k: Caso, f: Faz): Promise<void> {
    const { p } = this, a = p.a(k.a as Voz), b = p.a(k.b as Voz), c = this.capi; const cSobe = (): void => { c.c.pular(); c.c.careta = 'aflito'; p.m.som.fx('boing', 0.3); }; const triste = (): void => { this.sente(a, 'tristeza'); if (!this.chorando.includes(a)) this.chorando.push(a); };
    if (f === 'ri') { c.c.rindo = 1; p.m.som.fx('cuic2', 0.3, 1.2); await p.espera(1.2); triste(); if (!a.livre) p.vira(a.voz, 1.9); await p.espera(0.7); c.c.rindo = 0; c.c.careta = 'aflito'; }
    else if (f === 'sai') { void p.anda('capi', -2.3, 0.4, -1.5, 1.7).catch(() => 0); await p.espera(1.4); triste(); await p.espera(0.5); }
    else if (f === 'grita') { c.c.careta = 'bravo'; c.c.abrirBoca(1); p.m.som.fx('trovao', 0.12, 1.6); await p.espera(0.35); for (const x of [a, b]) this.sente(x, 'medo'); await p.espera(1.1); c.c.abrirBoca(0); c.c.careta = 'aflito'; }
    else if (f === 'empurra') { c.c.careta = 'bravo'; const alvo = k.palco === 'raiva' ? b : a; p.m.som.fx('vupt', 0.25); const x0 = alvo.c.raiz.position.x; alvo.livre = true; await this.c.anima(0.3, (q) => { alvo.c.raiz.position.x = x0 + macio(q) * 0.38; }); alvo.livre = false; this.sente(alvo, 'medo'); await p.espera(1); c.c.careta = 'aflito'; }
    else if (f === 'pega') { c.c.careta = 'bravo'; if (this.brinq) { const o = this.brinq, de = o.position.clone(); p.m.som.fx('vupt2', 0.3); await this.c.leva(o, c.c.raiz.position.clone().add(v3(0.42, 0.45, 0.3)), 0.4, 0.4); triste(); this.sente(b, 'tristeza'); await p.espera(0.9); void this.c.leva(o, de, 0.6, 0.4).catch(() => 0); } else { void p.anda('capi', 0.05, 0.75, 0.8, 1.9).catch(() => 0); await p.espera(1); for (const x of [a, b]) this.sente(x, 'tristeza'); await p.espera(0.6); } c.c.careta = 'aflito'; }
    else if (f === 'sobe') { cSobe(); await p.espera(1.2); this.sente(b, 'medo'); await p.espera(0.6); }
    else if (f === 'responde') { c.c.falar(1.2); await p.espera(1.2); for (const x of [a, b]) this.sente(x, 'medo'); await p.espera(0.8); }
    else if (f === 'espalha' || f === 'apressa') { c.c.abrirBoca(0.8); p.m.som.fx('coca', 0.25, 1.3); await p.espera(0.9); c.c.abrirBoca(0); triste(); b.c.careta = 'aflito'; await p.espera(0.9); c.c.careta = 'aflito'; }
    else if (f === 'mente') { c.c.olhar.set(1, 0); c.c.careta = 'aflito'; p.faz('coca', 'capi'); await p.espera(1.3); triste(); await p.espera(0.5); }
    else { c.c.careta = 'aflito'; p.faz('olha', 'capi'); await p.espera(1.5); triste(); await p.espera(0.5); }
    await p.diz('capi', `am_n_${f}`);
  }
  /** A boa resposta: ela vai lá e faz, e o amigo muda de cara. */
  private async bom(k: Caso, f: Faz): Promise<void> {
    const { p } = this, A = k.a as Voz, B = k.b as Voz, a = p.a(A), b = p.a(B), c = this.capi, r = a.c.raiz, cc = c.c; cc.careta = ''; cc.humor = 'feliz'; this.preso = f === 'divide' ? this.preso : []; if (!a.livre) a.c.jeito = null; b.c.jeito = null;
    /** Chega do lado, sem encostar o focinho; quem estava olhando vem para o lugar que ficou livre. */
    const vai = async (perto = 0.8): Promise<void> => { const x = r.position.x - (c.tam + a.tam) * perto, z = r.position.z + 0.12; await p.anda('capi', x, z, 1.4, 1.5); if (!a.livre) p.vira(A, -1.35); if (b.c.raiz.position.x < 0.5) void p.anda(B, x - 0.72, -0.42, 0.85, 1.2).catch(() => 0); };
    const levanta = async (): Promise<void> => { if (!a.livre) return; a.c.jeito = null; const x = r.quaternion.clone(), y = r.position.y, em = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), -1.2); await this.c.anima(0.6, (q) => { r.quaternion.slerpQuaternions(x, em, macio(q)); r.position.y = y * (1 - macio(q)); }); a.giro = -1.2; r.rotation.set(0, -1.2, 0); a.livre = false; };
    if (f === 'chama') { cc.acenar(); p.m.som.fx('oi', 0.3); await p.espera(0.8); this.sente(a, 'feliz'); await p.anda(A, k.palco === 'so' ? 0.72 : r.position.x - 0.12, 0.55, -0.8, 1.6); }
    else if (f === 'divide') { await vai(0.84); const o = this.brinq!; this.preso = []; cc.jeito = null; const [m, n] = metades('sanduiche').map((x, i) => { this.poe(x, o.position.x + (i - 0.5) * 0.06, o.position.y, o.position.z, 0.5, o.rotation.y); return x; }); o.visible = false; p.m.som.fx('pop1', 0.35); const mao = (x: Ator, y: THREE.Object3D) => (): void => { const g = x.c.raiz.rotation.y; y.position.copy(x.c.pontoMao(1, v3()).add(x.c.pontoMao(-1, v3())).multiplyScalar(0.5)).add(v3(sin(g) * 0.1, -0.08, cos(g) * 0.1)); y.rotation.y = g; }; cc.jeito = segura; a.c.jeito = segura; this.preso.push(mao(c, m)); await this.c.leva(n, a.c.pontoMao(1, v3()).add(v3(-0.1, 0.1, 0.1)), 0.5, 0.35); this.preso.push(mao(a, n)); this.sente(a, 'feliz'); }
    else if (f === 'ajuda') { await vai(a.livre ? 0.76 : 0.88); if (a.livre) { cc.jeito = (w) => { w.cala(1); w.gira('peito', 0.2, 0, 0); w.braco(1, 0.05, 1.05, 0.3); w.braco(-1, 0.05, 1.05, 0.3); }; await p.espera(0.35); await levanta(); cc.jeito = null; } else { cc.falar(1.6); await p.espera(1.5); } this.sente(a, 'feliz'); }
    else if (f === 'espera') { if (this.brinq && k.palco === 'disputa') { const o = this.brinq; for (const x of [a, b]) this.sente(x, 'feliz'); p.faz('comemora', A); await this.c.leva(o, r.position.clone().add(v3(0.05, 0.2, 0.42)), 0.45, 0.25); await p.espera(0.8); p.faz('comemora', B); await this.c.leva(o, b.c.raiz.position.clone().add(v3(-0.05, 0.2, 0.42)), 0.6, 0.45); } else { p.faz('olha', 'capi'); this.sente(a, 'feliz'); if (k.id === 'devagar') a.c.falar(1.8); await p.espera(1.7); } }
    else if (f === 'desculpa') { await vai(0.84); cc.jeito = junta; cc.falar(1.4); await p.espera(1.6); cc.jeito = null; this.sente(a, 'feliz'); await p.anda('capi', c.c.raiz.position.x + 0.2, c.c.raiz.position.z, 1.4, 1); p.faz('abraca', 'capi', A); p.m.som.fx('esponja', 0.22, 0.9); }
    else if (f === 'abraca') { await vai(0.7); p.faz('abraca', 'capi', A); p.m.som.fx('esponja', 0.22, 0.9); await p.espera(1.4); this.sente(a, 'feliz'); }
    else if (f === 'conta') { const v = ADULTO(k.id); void p.anda(A, 1.02, 0.12, -0.75, 1.3).catch(() => 0); void p.anda(B, 0.62, -1.15, -0.4, 1.3).catch(() => 0); await p.entra(v, -2.7, -0.7, 1.4); p.alegres(v); await p.anda(v, 0.02, -0.32, 0.4, 1.8); p.vira('capi', 0.9); cc.falar(1.6); p.vira(v, -0.9); await p.espera(1.6); p.vira(v, 0.7); p.a(v).c.falar(1.4); await p.espera(1.3); this.sente(a, 'feliz'); }
    else if (f === 'parabens') { p.faz('palmas', 'capi', B); p.confete(); p.m.som.fx('palma1', 0.3); await p.espera(1.6); p.faz('comemora', A); }
    else if (f === 'nao') { cc.negar(); await p.espera(0.9); cc.negar(); await p.espera(0.8); this.sente(a, 'feliz'); p.faz('palmas', A); }
    else if (f === 'respira') { a.c.sente = ''; const t0 = p.t, ar = () => 0.5 - 0.5 * cos(((p.t - t0) / 3.2) * PI * 2), g = (): void => { a.c.respiro = cc.respiro = ar(); }; this.preso.push(g); p.m.som.fx('inspira', 0.4); await p.espera(1.6); p.m.som.fx('expira', 0.4); await p.espera(1.6); this.preso = []; a.c.respiro = cc.respiro = 0; this.sente(a, 'feliz'); }
    else { await vai(0.94); cc.falar(1.8); await p.espera(1.7); this.sente(a, 'feliz'); }
    this.sente(b, 'feliz'); p.m.som.festa(); p.coracoes(a, 6); p.coracoes(c, 3); p.brilhos(p.cabeca(a, 0.1), 6); void p.diz('capi', `am_b_${k.id}`, false); await p.espera(0.5); p.faz('comemora', A, B); await p.espera(2.6);
  }

  /** Três coisas boas do dia: cada uma vira uma estrela lá em cima. */
  private async tres(): Promise<void> {
    const { p } = this; void this.diz('am_tres', false); const l = [...BOAS], b = p.baixo(`<div class="am-grade nove">${l.map((o) => `<button data-id="${o.id}"><img src="${o.foto}" alt=""><span>${o.nome}</span></button>`).join('')}</div>`, 'com-conta'), foi = new Set<string>(); this.agora = 'tres'; p.camera(0, 0.24, 0, 2.7, 4.9, 0.9, 0.1);
    b.querySelectorAll<HTMLElement>('button').forEach((x) => { x.onclick = () => { if (foi.size >= 3 || foi.has(x.dataset.id!)) return; foi.add(x.dataset.id!); x.classList.add('foi'); this.c.nota(foi.size * 2); const e = this.c.poe(coisa('estrela'), ...([[-0.98, 0.95, 0.1], [0.98, 0.95, 0.1], [0, 0.34, 0.62]] as [number, number, number][])[foi.size - 1], 0.4); this.cena.push(e); this.c.brota(e); p.brilhos(e.position.clone(), 8); }; });
    await p.ate(() => foi.size >= 3); this.agora = ''; p.fechaBalao(); await p.espera(0.7); p.baixo(''); p.faz('comemora', 'capi'); await this.diz('am_tresfim'); for (const o of this.cena) void this.c.some(o).catch(() => 0); this.cena = []; this.perto(); await p.espera(0.4);
  }
  private normal(): void { const c = this.capi.c; Object.assign(c, { sente: '', careta: '', rindo: 0, respiro: 0, jeito: null }); c.abrirBoca(0); }
  limpa(): void { this.chorando = []; this.preso = []; for (const a of this.p.atores.values()) { a.livre = false; Object.assign(a.c, { sente: '', careta: '', rindo: 0, respiro: 0, jeito: null }); a.c.abrirBoca(0); } }
}
/** Onde ficam os dois de cada cena: [x, z, giro]. Ela fica sempre à esquerda, na frente. */
const LUGARES: Record<Caso['palco'], { a: [number, number, number]; b: [number, number, number] }> = {
  so: { a: [1.12, -0.35, 0.75], b: [-0.02, -0.62, 0.1] }, novo: { a: [0.86, 0.1, -0.7], b: [0.02, -0.72, 0.45] }, disputa: { a: [0.12, -0.1, 1.2], b: [1.16, -0.1, -1.2] }, caiu: { a: [0.72, 0.25, -1.5], b: [-0.02, -0.85, 0.6] },
  lanche: { a: [0.72, 0, -0.55], b: [0.1, -0.85, 0.3] }, quebrou: { a: [0.82, 0, -0.55], b: [0.14, -0.85, 0.35] }, fila: { a: [0.26, 0, 0.55], b: [0.8, -0.55, 0.35] }, raiva: { a: [0.72, 0.05, -0.35], b: [0.02, -0.85, 0.45] },
  erro: { a: [0.62, 0.1, -0.45], b: [0.02, -0.85, 0.45] }, chora: { a: [0.72, 0.05, -0.4], b: [0.06, -0.82, 0.5] }, roda: { a: [0.8, 0, -0.65], b: [0.02, -0.75, 0.25] }, premio: { a: [0.78, -0.12, -0.3], b: [0.02, -0.82, 0.35] },
};
