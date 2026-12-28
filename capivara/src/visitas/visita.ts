/** Uma visita: bater na porta, conhecer a casa, tomar chá, ouvir o amigo, ajudar numa coisa e dizer tchau. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import { v3, type Palco, type Voz } from '../palco';
import { ajuda, type Agora } from './ajudinhas';
import { ALTO, BATE, BICO, LUGAR, MESA, PORTA_X, argola, biscoito, bule, clareia, copo, fachada, folhinha, hortela, mesinha, pratinho, sala, type Copo, type Sala } from './casa';
import { QUAIS, type Ajudinha, type Casa, type Qual } from './dados';

export interface Convite { casa: Casa; voz: Voz; idade: 0 | 1 | 2; /** Primeira vez nesta casa: tem coisas para descobrir. */ nova: boolean; retrato: string; ajudinha: Ajudinha; cha: 'hortela' | 'divide'; /** Uma fala que ainda não foi dita hoje. */ fala(id: string): string }
export type Fase = '' | 'porta' | 'coisas' | 'serve' | 'hortela' | 'divide' | 'bebe' | 'papo' | 'ajuda' | 'tchau';
const { sin, cos, max, min, abs, PI, random, hypot } = Math, macio = (k: number) => k * k * (3 - 2 * k);
const BOLA = new THREE.IcosahedronGeometry(1, 1);

export class Visita {
  agora: Fase = '';
  /** O que já descobriu ("ab"). */
  achou = '';
  erros = 0;
  readonly c: Cena;
  /** O ponteiro das ajudinhas de ritmo. */
  readonly aux: Agora = { ponteiro: 0, bom: [0, 1], volta: 0 };
  /** Quanto tem no copo de agora, e até onde encher. */
  nivel = 0; alvo = 0;
  casa: Sala | null = null;
  private pronta: Promise<Sala>;
  private anel: Partial<Record<Qual, THREE.Mesh>> = {};
  private falou = -9;
  private parte = 0;
  constructor(readonly p: Palco, readonly q: Convite) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga); this.pronta = sala(q.casa);
    p.tela.insertAdjacentHTML('beforeend', `<div class="nc-topo rc-topo vt-topo"><img src="${q.retrato}" alt=""><span class="rc-passos">${'<i></i>'.repeat(q.nova ? 4 : 3)}</span></div><div class="rc-diz"></div>`);
  }
  private conta = (t: string): void => { const o = this.p.tela.querySelector<HTMLElement>('.rc-diz'); if (!o) return; if (t) o.textContent = t; o.classList.toggle('on', !!t); };
  private barra = (k: number): void => { const i = this.p.tela.querySelectorAll<HTMLElement>('.vt-topo i')[this.parte]; if (i) { i.style.setProperty('--k', `${min(1, k) * 100}%`); i.classList.toggle('feito', k >= 1); } };
  private segue(): void { this.barra(1); this.parte++; }
  private errou = (id = 'vt_quase'): void => { this.erros++; this.p.m.som.nao(); if (this.p.t - this.falou > 3.4) { this.falou = this.p.t; void this.p.diz('capi', this.q.fala(id), false); } };

  /* ---------- a porta ---------- */
  private async porta(): Promise<void> {
    const { p, c, q } = this, f = fachada(q.casa, q.retrato); p.cenario.veste('campo'); c.poe(f.g, 0, 0, 0); p.camera(0.04, 1.72, 0, 3.35, 4.7, 0, 0.1);
    const ela = (await p.entra('capi', -2.6, 0.6, 1.2)).c, am = await p.entra(q.voz, PORTA_X, -1.95, 0); await p.anda('capi', -0.42, -0.36, 1.85, 1.5);
    this.agora = 'porta'; void p.diz('capi', q.fala('vt_toc'), false); this.conta('Toque 3 vezes na porta'); let n = 0, bate = 0;
    ela.jeito = (w) => { w.braco(-1, 0.1, 1.2 + sin(bate * PI) * 0.35, 0.1); w.mao(-1, 0, 0.3); };
    c.quadro = (dt) => { bate = max(0, bate - dt * 5); f.porta.rotation.y = sin(bate * PI) * -0.02; };
    p.certo = () => (n < 3 ? { de: BATE.clone() } : null); p.parado = 2.2;
    p.aoPegar = (d) => { if (n >= 3) return; const s = p.naTela(BATE); if (hypot(s.x - d.x, s.y - d.y) > 120) return; n++; bate = 1; p.m.som.fx('toc', 0.7, 0.8 + n * 0.05); p.brilhos(BATE.clone().add(v3(0, 0, 0.15)), 3); };
    await p.ate(() => n >= 3); c.largou(); this.conta(''); await p.espera(0.45); ela.jeito = null; await p.anda('capi', -0.74, 0.4, 0.75, 1.4);
    p.m.som.fx('chave', 0.35); await p.espera(0.25); p.m.som.fx('porta', 0.5); await c.anima(0.7, (k) => { f.porta.rotation.y = -1.9 * macio(k); });
    await p.anda(q.voz, PORTA_X + 0.04, -0.28, -0.35, 1.5); am.c.humor = 'feliz'; am.c.acenar(); ela.humor = 'feliz'; ela.acenar(); await p.diz(q.voz, 'vt_oi'); await p.diz('capi', q.fala('vt_lic'));
    void p.anda(q.voz, PORTA_X, -1.95, PI, 1.7).catch(() => 0); await p.espera(0.5); void p.anda('capi', PORTA_X, -0.9, PI, 1.7).catch(() => 0); await p.espera(0.55);
    const s = await this.pronta; let dentro = false; const troca = (): void => { if (dentro) return; dentro = true; c.tira(f.g); p.cenario.g.visible = false; this.casa = s; c.poe(s.g, 0, 0, 0); for (const [v, x] of [['capi', -0.57], [q.voz, 0.57]] as [Voz, number][]) { const a = p.a(v); a.vai = null; a.c.raiz.position.set(x, 0.018, 1.3); a.giro = x < 0 ? 0.3 : -0.3; a.c.raiz.rotation.y = a.giro; } this.salaToda(0); };
    p.m.cortina(troca); const t0 = p.t; await p.ate(() => dentro || p.t - t0 > 2.5); troca(); await p.espera(0.9);
  }
  private salaToda(seg = 0.9): void { this.p.camera(0, 1.5, 0, 2.95, 4.2, seg, 0.25); }

  /* ---------- descobrir a casa ---------- */
  private async reage(k: Qual): Promise<void> {
    const s = this.casa!, o = s.coisas[k], [, ato, som] = this.q.casa.coisas['abc'.indexOf(k)], y = o.position.y, r = o.rotation.clone(), t = s.tam[k]; this.p.m.som.fx(som, 0.45);
    await this.c.anima(1.1, (q) => { const f = (1 - q) ** 1.4; if (ato === 'pula') { o.position.y = y + abs(sin(q * PI * 3)) * 0.16 * f; o.scale.setScalar(t * (1 + sin(q * PI * 6) * 0.05 * f)); } else if (ato === 'balanca') o.rotation.z = r.z + sin(q * PI * 5) * 0.14 * f; else if (ato === 'gira') o.rotation.y = r.y + macio(q) * 2 * PI; else { o.rotation.z = r.z + sin(q * PI * 14) * 0.035 * f; o.position.y = y + abs(sin(q * PI * 9)) * 0.022 * f; } });
    o.position.y = y; o.rotation.copy(r); o.scale.setScalar(t);
  }
  private meioDe(k: Qual): THREE.Vector3 { return LUGAR[k].clone().add(k === 'c' ? v3(0, 0, 0.2) : k === 'a' ? v3(0, 0.32, 0.35) : v3(0, 0.55, 0.45)); }
  private async coisas(): Promise<void> {
    const { p, c, q } = this; p.falaPe = true; await p.diz('capi', q.fala('vt_olha'));
    for (const k of QUAIS) { const a = argola(); a.position.copy(this.meioDe(k)); p.grupo.add(a); c.coisas.push(a); this.anel[k] = a; }
    this.agora = 'coisas'; this.conta('Toque no que brilha'); let vendo: Qual | '' = '';
    c.quadro = () => { for (const k of QUAIS) { const a = this.anel[k]!; a.quaternion.copy(p.m.cam.quaternion); a.visible = !this.achou.includes(k) && !vendo; a.scale.setScalar(0.3 + 0.03 * sin(p.t * 4 + k.charCodeAt(0))); } };
    const perto = (k: Qual): void => { if (k === 'a') p.camera(-0.72, 1.24, -0.4, 1.95, 2.9, 0.8, 0.25); else if (k === 'c') p.camera(-0.6, 2.2, -0.5, 1.95, 2.9, 0.8, 0.12); else p.camera(0.5, 0.98, -0.3, 2.2, 2.9, 0.8, 0.27); };
    p.certo = () => { const k = QUAIS.find((x) => !this.achou.includes(x)); return k && !vendo ? { de: this.meioDe(k) } : null; }; p.parado = 2.5;
    p.aoPegar = (d) => {
      if (vendo) return; let m = 78, k: Qual | '' = ''; for (const x of QUAIS) if (!this.achou.includes(x)) { const s = p.naTela(this.meioDe(x)), l = hypot(s.x - d.x, s.y - d.y); if (l < m) { m = l; k = x; } } if (!k) return; const qual: Qual = k; vendo = qual; this.conta('');
      void (async () => {
        p.m.som.fx('pop1', 0.35); perto(qual); if (qual === 'b') { void p.anda('capi', -1.5, 1.2, 0.7).catch(() => 0); void p.anda(q.voz, -0.24, 1.0, 0.5).catch(() => 0); } else { void p.anda('capi', 0.62, 1.3, -0.9).catch(() => 0); void p.anda(q.voz, 1.55, 1.25, -0.9).catch(() => 0); }
        await p.espera(0.75); p.brilhos(this.meioDe(qual), 9); void this.reage(qual).catch(() => 0); c.nota(this.achou.length * 2); await p.diz(q.voz, `vt_${qual}`); this.achou += qual; this.barra(this.achou.length / 3);
        this.salaToda(0.8); await Promise.all([p.anda('capi', -0.57, 1.3, 0.3, 1.9), p.anda(q.voz, 0.57, 1.3, -0.3, 1.9)]); vendo = ''; if (this.achou.length < 3) this.conta('Toque no que brilha');
      })().catch(() => 0);
    };
    await p.ate(() => this.achou.length >= 3 && !vendo); c.largou(); p.falaPe = false; this.conta(''); this.segue();
  }

  /* ---------- o chá ---------- */
  private copos: Copo[] = [];
  private noCopo(i: number): THREE.Vector3 { return v3(i ? 0.29 : -0.29, ALTO, MESA.z - 0.02); }
  private async cha(): Promise<void> {
    const { p, c, q } = this, [, t1, t2, cor] = q.casa.cores; await Promise.all([p.anda('capi', -0.62, 0.34, 0.42), p.anda(q.voz, 0.62, 0.34, -0.42)]); p.camera(0, 0.98, 0.9, 2.2, 3.2, 0.9, 0.34);
    const m = c.poe(mesinha(t1, clareia(t2, 0.3)), 0, 0, MESA.z); c.brota(m, 0.4); p.m.som.fx('pmad1', 0.35); await p.espera(0.35);
    this.copos = [0, 1].map((i) => { const k = copo(i ? cor : 0xf0a9bd, 0.56 + random() * 0.26), o = this.noCopo(i); c.poe(k.g, o.x, o.y, o.z); c.brota(k.g, 0.3); return k; });
    const b = c.poe(bule(cor), 0.02, ALTO, 1.08, 1); c.brota(b, 0.35); p.m.som.fx('tique', 0.4); await p.espera(0.3); await this.serve(b);
    void c.leva(b, v3(0.02, ALTO, 1.02), 0.45, 0.2).catch(() => 0); b.rotation.z = 0; this.barra(0.45);
    await (q.cha === 'divide' ? this.divide() : this.folhas()); this.barra(0.75); await c.leva(b, v3(0.02, ALTO, q.cha === 'divide' ? 1.44 : 1.76), 0.4, 0.1); await this.bebe(); for (const k of this.copos) c.tira(k.g); c.tira(b); void c.some(m, 0.25).catch(() => 0); this.segue();
  }
  /** Segura o botão para servir; solta na linha dourada. */
  private async serve(b: THREE.Object3D): Promise<void> {
    const { p, c, q } = this, tol = [0.12, 0.085, 0.06][q.idade], vel = [0.34, 0.42, 0.5][q.idade], jato = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.009, 1, 10), new THREE.MeshStandardMaterial({ color: 0xc9762f, roughness: 0.2, transparent: true, opacity: 0.9 })); jato.visible = false; p.grupo.add(jato); c.coisas.push(jato);
    void p.diz('capi', q.fala('vt_cha'), false); this.conta('Solte na linha dourada');
    for (const [i, k] of this.copos.entries()) {
      const o = this.noCopo(i), TETA = 0.72, de = v3(o.x - (BICO.x * cos(TETA) - BICO.y * sin(TETA)), o.y + 0.34 - (BICO.x * sin(TETA) + BICO.y * cos(TETA)), o.z); this.nivel = 0; this.alvo = k.linha; await c.leva(b, de, 0.5, 0.18);
      const d = p.baixo('<button class="acao verde" id="vt-serve"><span>Segure para servir</span></button>', 'com-conta').querySelector('button')!; let segura = false, tomba = 0, pronto = false, som = 0, vazou = false; this.agora = 'serve';
      d.onpointerdown = (e) => { segura = true; d.setPointerCapture?.(e.pointerId); }; d.onpointerup = d.onpointercancel = d.onlostpointercapture = () => { segura = false; }; d.oncontextmenu = (e) => e.preventDefault();
      c.quadro = (dt) => {
        tomba += ((segura && !vazou ? 1 : 0) - tomba) * (1 - Math.exp(-dt * 11)); b.rotation.z = TETA * tomba; const cai = tomba > 0.72; jato.visible = cai;
        if (cai) { this.nivel = min(1.02, this.nivel + dt * vel); k.enche(this.nivel); const topo = v3(b.position.x + BICO.x * cos(b.rotation.z) - BICO.y * sin(b.rotation.z), b.position.y + BICO.x * sin(b.rotation.z) + BICO.y * cos(b.rotation.z), o.z), pe = ALTO + 0.02 + 0.17 * min(1, this.nivel); jato.position.set(topo.x, (topo.y + pe) / 2, o.z); jato.scale.y = max(0.01, topo.y - pe); if (p.t - som > 0.3) { som = p.t; p.m.som.fx(['agua1', 'agua2', 'agua3'][Math.floor(random() * 3)], 0.22, 1 + this.nivel * 0.4); } }
        if (vazou || pronto) return;
        if (this.nivel > k.linha + tol) { vazou = true; this.errou('vt_passou'); void c.anima(0.7, (t) => { this.nivel = (k.linha + tol) * (1 - t); k.enche(this.nivel); }).then(() => { this.nivel = 0; vazou = false; segura = false; }).catch(() => 0); }
        else if (!segura && tomba < 0.4 && this.nivel > k.linha - tol) pronto = true;
      };
      p.certo = () => null; await p.ate(() => pronto); p.baixo(''); jato.visible = false; k.enche(k.linha); c.nota(i * 3 + 2); p.brilhos(o.clone().add(v3(0, 0.2, 0.05)), 6); this.barra(0.2 * (i + 1)); await p.espera(0.25);
    }
    c.quadro = null; this.conta('');
  }
  /** Põe a conta certa de folhinhas de hortelã no copo do amigo. */
  private async folhas(): Promise<void> {
    const { p, c, q } = this, a = 1 + Math.floor(random() * 3), b = 2 + Math.floor(random() * 3), n = q.idade === 2 ? a + b : q.idade ? 3 + Math.floor(random() * 3) : 2 + Math.floor(random() * 2), pt = c.poe(hortela(q.casa.cores[3]), 0, ALTO, 1.72); c.brota(pt, 0.3); const dono = this.copos[1], l: THREE.Object3D[] = []; let ocupada = false, certo = false;
    void p.diz('capi', q.fala('vt_hortela'), false); this.conta(q.idade === 2 ? `Ponha ${a} + ${b} folhinhas` : `Ponha ${n} folhinhas`); this.agora = 'hortela'; this.alvo = n;
    const bt = p.baixo('<button class="acao verde" id="vt-pronto"><span>Pronto!</span></button>', 'com-conta').querySelector('button')!;
    c.quadro = () => { this.nivel = l.length; if (q.idade < 2) p.etiqueta('vt', l.length ? String(l.length) : '', this.noCopo(1).add(v3(0.02, 0.36, 0))); l.forEach((o, i) => { if (!o.userData.cai) o.position.y = ALTO + 0.02 + 0.17 * dono.linha + 0.006 + sin(p.t * 2 + i) * 0.003; }); };
    p.aoPegar = (d) => { const s = p.naTela(pt.position.clone().add(v3(0, 0.18, 0))); if (ocupada || certo || l.length >= 9 || hypot(s.x - d.x, s.y - d.y) > 72) return; ocupada = true; const o = c.poe(folhinha(), 0, ALTO + 0.3, 1.72), i = l.length; o.userData.cai = true; l.push(o); p.m.som.fx('folha1', 0.3, 1.2); void c.leva(o, this.noCopo(1).add(v3(cos(i * 2.4) * 0.02 * Math.sqrt(i), 0.02 + 0.17 * dono.linha, sin(i * 2.4) * 0.02 * Math.sqrt(i))), 0.3, 0.2, 0.8).then(() => { o.userData.cai = false; o.rotation.y = i * 1.3; p.m.som.fx('plof', 0.2, 1.5); ocupada = false; }).catch(() => 0); };
    bt.onclick = () => { if (ocupada || certo || !l.length) return; if (l.length === n) { certo = true; return; } this.errou(l.length > n ? 'vt_demais' : 'vt_falta'); for (const o of l.splice(0)) void c.leva(o, v3(0, ALTO + 0.2, 1.72), 0.35, 0.2, 0.4).then(() => c.tira(o)).catch(() => 0); };
    p.certo = () => (l.length < n ? { de: pt.position.clone().add(v3(0, 0.18, 0)), ja: !ocupada } : null); await p.ate(() => certo); p.baixo(''); p.etiqueta('vt', ''); c.largou(); this.conta(''); c.nota(5); p.brilhos(this.noCopo(1).add(v3(0, 0.25, 0)), 8); for (const o of l) dono.g.attach(o); void c.some(pt, 0.25).catch(() => 0); await p.espera(0.3);
  }
  /** Reparte os biscoitos: os dois ganham igual. */
  private pratos: { g: THREE.Object3D; l: THREE.Object3D[] }[] = [];
  private async divide(): Promise<void> {
    const { p, c, q } = this, n = [4, 6, 8][q.idade], Z = 1.76, meio = c.poe(pratinho(q.casa.cores[3], 0.22), 0, ALTO, 1.42); void Promise.all(this.copos.map((k, i) => c.leva(k.g, v3(i ? 0.4 : -0.4, ALTO, 1.24), 0.35, 0.08))).catch(() => 0); c.brota(meio, 0.3); this.pratos = [-0.36, 0.36].map((x) => { const g = c.poe(pratinho(x < 0 ? 0xf0a9bd : q.casa.cores[3], 0.2), x, ALTO, Z); c.brota(g, 0.3); return { g, l: [] as THREE.Object3D[] }; });
    const vaga = (s: number, i: number): THREE.Vector3 => (s < 0 ? v3(cos(i * 2.4) * 0.062 * Math.sqrt(i), ALTO + 0.016 + i * 0.006, 1.42 + sin(i * 2.4) * 0.062 * Math.sqrt(i)) : v3(this.pratos[s].g.position.x + ((i % 2) - 0.5) * 0.145, ALTO + 0.016 + Math.floor(i / 4) * 0.03, Z + (Math.floor((i % 4) / 2) - 0.5) * 0.145));
    const centro: THREE.Object3D[] = Array.from({ length: n }, (_, i) => { const o = c.poe(biscoito(i), 0, 0, 0); o.position.copy(vaga(-1, i)); c.brota(o, 0.3); return o; }), lista = (s: number): THREE.Object3D[] => (s < 0 ? centro : this.pratos[s].l);
    let pega: THREE.Object3D | null = null, de = -1, certo = false, espera = 0; void p.diz('capi', q.fala('vt_divide'), false); this.conta('Os dois ganham igual'); this.agora = 'divide'; this.alvo = n / 2; await p.espera(0.35);
    c.quadro = (dt) => {
      for (const s of [-1, 0, 1]) lista(s).forEach((o, i) => { if (o !== pega) o.position.lerp(vaga(s, i), 1 - Math.exp(-dt * 13)); });
      if (pega) { const f = p.noChao(ALTO + 0.12); pega.position.lerp(v3(THREE.MathUtils.clamp(f.x, -0.72, 0.72), ALTO + 0.14, THREE.MathUtils.clamp(f.z, 1.05, 2.05)), 1 - Math.exp(-dt * 26)); }
      for (const s of [0, 1]) if (q.idade < 2) p.etiqueta(`vt${s}`, String(this.pratos[s].l.length), this.pratos[s].g.position.clone().add(v3(s ? 0.22 : -0.22, 0.02, 0.18)));
      if (!pega && !centro.length && !certo) { espera += dt; if (espera > 0.5) { if (this.pratos[0].l.length === n / 2) certo = true; else if (espera < 9) { espera = 9; this.errou('vt_igual'); } } } else espera = 0;
    };
    p.aoPegar = (d) => { let m = 46; for (const s of [-1, 0, 1]) lista(s).forEach((o) => { const t = p.naTela(o.position), h = hypot(t.x - d.x, t.y - d.y); if (h < m) { m = h; pega = o; de = s; } }); if (pega) p.m.som.fx('pop1', 0.25, 1.3); };
    p.aoSoltar = () => { if (!pega) return; const o = pega, x = p.noChao(ALTO + 0.1), s = [0, 1].map((i) => [hypot(this.pratos[i].g.position.x - x.x, (Z - x.z) * 0.8), i]).sort((a, b) => a[0] - b[0])[0], para = s[0] < 0.34 ? s[1] : de; pega = null; if (para !== de) { lista(de).splice(lista(de).indexOf(o), 1); lista(para).push(o); p.m.som.fx('toc', 0.25, 1.2); espera = 0; } };
    p.certo = () => { const [a, b] = this.pratos.map((x) => x.l.length), m = a <= b ? 0 : 1, s = centro.length ? -1 : 1 - m; if (!centro.length && a === b) return null; const o = lista(s)[lista(s).length - 1]; return { de: o.position.clone(), para: this.pratos[m].g.position.clone().add(v3(0, 0.05, 0)) }; }; p.parado = 2;
    await p.ate(() => certo); for (const s of [0, 1]) p.etiqueta(`vt${s}`, ''); p.aoPegar = p.aoSoltar = p.certo = null; p.mao(null); c.quadro = null; this.conta(''); c.nota(5); p.brilhos(v3(0, ALTO + 0.2, Z), 10); void c.some(meio, 0.2).catch(() => 0); await p.espera(0.4);
  }
  private async bebe(): Promise<void> {
    const { p, c, q } = this, quem: Voz[] = ['capi', q.voz]; this.agora = 'bebe'; p.camera(0, 1.02, 0.8, 2.2, 3.1, 0.8, 0.27); await p.diz('capi', q.fala('vt_bebe')); const boca = v3(), vapor = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.45, depthWrite: false });
    for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(BOLA, vapor); o.scale.setScalar(0.03); p.voa(o, this.copos[i % 2].g.position.clone().add(v3(0, 0.24, 0)), v3(0, 0.35, 0), 0.9, 0, 0); }
    if (this.pratos.length) for (const [i, x] of quem.entries()) { const o = this.pratos[i].l.pop()!, k = p.a(x).c; k.pontoBoca(boca); k.abrirBoca(1); void c.leva(o, boca.clone().add(v3(0, -0.02, 0.06)), 0.45, 0.15, 0.8).then(() => { k.abrirBoca(0); k.comer(); p.m.som.mastiga('croc', 0.2); return c.some(o, 0.12); }).catch(() => 0); await p.espera(0.35); }
    if (this.pratos.length) await p.espera(0.8);
    for (let g = 0; g < 2; g++) {
      await Promise.all(quem.map(async (x, i) => {
        const k = p.a(x).c, o = this.copos[i], casa = o.g.position.clone(); await p.espera(i * 0.18); k.pontoBoca(boca); const d = boca.clone().sub(k.raiz.position).setY(0).normalize(), alvo = (): THREE.Vector3 => { k.pontoBoca(boca); return boca.clone().add(v3(0, -0.185, 0)).addScaledVector(d, 0.13); }; await c.anima(0.45, (t) => { o.g.position.lerpVectors(casa, alvo(), macio(t)); }); k.abrirBoca(0.5); const n0 = o.linha * (1 - g * 0.5);
        await c.anima(0.55, (t) => { o.g.position.copy(alvo()); o.g.rotation.set(-0.35 * sin(t * PI) * d.z, 0, 0.35 * sin(t * PI) * d.x); o.enche(max(0.02, n0 - t * o.linha * 0.5)); }); o.g.rotation.set(0, 0, 0); k.abrirBoca(0); p.m.som.engole(); await c.leva(o.g, casa, 0.4, 0.06); p.m.som.fx('tique', 0.2);
      })); await p.espera(0.15);
    }
    p.m.e.sede = min(100, p.m.e.sede + 25); for (const x of quem) { p.a(x).c.humor = 'feliz'; p.coracoes(p.a(x), 4); } for (const s of this.pratos) { c.tira(s.g); for (const o of s.l) c.tira(o); } await p.espera(0.5);
  }

  /* ---------- a conversa, a ajudinha e o tchau ---------- */
  private async papo(): Promise<void> {
    const { p, q } = this; this.agora = 'papo'; p.camera(0, 1.05, 0.3, 2.1, 2.9, 0.9, 0.14); p.vira('capi', 0.62); p.vira(q.voz, -0.62); await p.diz(q.voz, 'vt_papo'); p.coracoes(p.a(q.voz), 3); await p.diz('capi', q.fala('vt_ouviu')); p.faz('abraca', 'capi', q.voz); await p.espera(0.5); await p.ate(() => !p.a('capi').c.agindo && !p.a(q.voz).c.agindo);
  }
  private async tchau(): Promise<void> {
    const { p, q } = this; this.agora = 'tchau'; p.confete(); p.m.som.festa(); p.faz('comemora', 'capi', q.voz); p.coracoes(p.a(q.voz), 5); await p.espera(1.3); await p.diz(q.voz, 'vt_tchau'); p.a('capi').c.acenar(); p.a(q.voz).c.acenar(); await p.diz('capi', q.fala('vt_volta')); await p.espera(0.3);
  }
  async faz(): Promise<void> {
    const { p, c, q } = this;
    try {
      await this.porta(); if (q.nova) await this.coisas(); else await p.diz('capi', q.fala('vt_denovo')); await this.cha(); await this.papo();
      this.agora = 'ajuda'; await ajuda(q.ajudinha, { p, c, casa: q.casa, sala: this.casa!, voz: q.voz, idade: q.idade, barra: this.barra, conta: this.conta, diz: (id) => void p.diz('capi', id, false), errou: () => this.errou() }, this.aux); this.conta(''); this.segue(); await this.tchau();
      p.tela.querySelectorAll('.vt-topo, .rc-diz').forEach((x) => x.remove()); // a sala fica de fundo enquanto o cartão do fim está aberto
    } catch (x) { this.fecha(); throw x; } finally { this.agora = ''; p.a('capi').c.jeito = null; p.falaPe = false; }
  }
  /** Desmonta a casa. */
  fecha(): void { const { p, c } = this; p.cenario.g.visible = true; p.tela.querySelectorAll('.vt-topo, .rc-diz').forEach((x) => x.remove()); c.fecha(); }
}
