/** A festa de aniversário, do primeiro balão até a foto: enfeitar, fazer o bolo, receber os amigos, cantar, soprar, repartir, brincar e abrir os presentes. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import type { Pose } from '../capivara';
import { v3, type Palco, type Voz } from '../palco';
import { DESEJOS, PARTES, temaDe, type Bolo, type Tema } from './dados';
import { ALTO, ALTURA, ANDAR, CHEIO, ENFEITES, MEIO_DO_ARCO, MESA_Z, VAGAS, arco, argolaDe, balao, bandeira, bolo, chama, cilindro, dePe, enfeite, fatia, fruta, mesa, mimo, numero, painel, pote, presente, resto, traz, vagas, varal, vela, type Desenha, type Mimo } from './pecas';

export type Jogo = 'estatua' | 'pote' | 'ar';
export const JOGOS_FESTA: Jogo[] = ['pote', 'estatua', 'ar'];
export interface Festeja {
  ofertas: Tema[]; tema: string; anos: number; parte: number; bolo: Bolo; des: string; idade: 0 | 1 | 2; quem: Voz[]; jogo: Jogo; retrato: string; coisas: string[];
  /** Já tem este chapéu: no lugar dele vem mais moeda. */ repetido(t: string): boolean;
  /** Uma maneira de dizer que ainda não foi usada hoje. */ fala(id: string): string;
  guarda(q: { tema?: string; parte?: number; des?: string }): void; chapeu(t: string): void; foto(): void;
}
const { sin, cos, max, min, abs, PI, random, hypot, floor } = Math, macio = (k: number) => k * k * (3 - 2 * k);
/** Onde cada um fica em volta da mesa: ela atrás do bolo, os amigos dos lados. */
const ELA: [number, number] = [0, -0.92], LUGAR: [number, number, number][] = [[0.98, -0.72, -0.4], [-0.98, -0.72, 0.4], [1.04, 0.45, -0.85], [-1.04, 0.45, 0.85]];
/** Os maiores ficam atrás, para ninguém sumir. */
const GRANDE: Voz[] = ['leao', 'jumento'];
/** Na estátua, espalhados: dá para ver todo mundo inteiro. */
const RODA: [number, number, number][] = [[1.14, -0.55, -0.2], [-1.14, -0.55, 0.2], [0.56, 0.75, -0.1], [-0.56, 0.75, 0.1]];
const NO_CHAO: [number, number][] = [[0.19, 0.86], [-0.19, 0.86], [0.55, 0.84], [-0.55, 0.84]];
/** "Parabéns": a melodia é de todo mundo. [nota em semitons, tempos] */
const CANTO: [number, number][] = [[0, 0.75], [0, 0.25], [2, 1], [0, 1], [5, 1], [4, 2], [0, 0.75], [0, 0.25], [2, 1], [0, 1], [7, 1], [5, 2], [0, 0.75], [0, 0.25], [12, 1], [9, 1], [5, 1], [4, 1], [2, 2], [10, 0.75], [10, 0.25], [9, 1], [5, 1], [7, 1], [5, 2]];
const TEMPO = 0.46, FIGURA = ['<circle cx="12" cy="9.500" r="4.200"/>', '<path d="M12 4.500l1.800 3.500 3.900.5-2.800 2.700.7 3.900-3.600-1.900-3.600 1.900.7-3.900L6.300 8.500l3.900-.5z"/>', '<path d="M12 14.800C8.200 12.300 7 10.600 7 8.600a2.600 2.600 0 0 1 5-1 2.600 2.600 0 0 1 5 1c0 2-1.200 3.700-5 6.200z"/>'];
const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;
const bandeirinha = (c: number, q: number): string => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 1.500h18V22l-9-5-9 5z" fill="${hex(c)}" stroke="#4a2512" stroke-width="1.600" stroke-linejoin="round"/><g fill="#fff6e4">${FIGURA[q]}</g></svg>`;
const algarismo = (n: number): string => `<b class="nv-num">${n}</b>`;
const baralha = <T>(l: T[]): T[] => l.map((x) => [random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const FUMO = new THREE.IcosahedronGeometry(1, 1);

export class Festa {
  agora = ''; erros = 0; tema: Tema; readonly c: Cena; readonly vozes: Voz[];
  /** Para os testes: a resposta de agora. */ certa: number | string = '';
  private modelos: Promise<(Desenha | null)[]> | null = null;
  private mesa: THREE.Group | null = null; private torre: THREE.Group | null = null; private pingos: THREE.Object3D[] = []; private velas: THREE.Object3D[] = []; private fogos: THREE.Object3D[] = [];
  private caixas: { g: THREE.Group; tampa: THREE.Group; cor: number; onde: THREE.Vector3 }[] = []; private pratos = new Map<Voz, THREE.Object3D>();
  private falou = -9; private parte = 0; private conv: Voz[]; private luz: number; private ar: number; private ceu: THREE.Color | null;
  constructor(readonly p: Palco, readonly q: Festeja) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga); this.tema = temaDe(q.tema || q.ofertas[0].id); this.conv = [...q.quem].sort((a, b) => GRANDE.indexOf(b) - GRANDE.indexOf(a)); this.vozes = ['capi', ...q.quem]; this.parte = q.tema ? q.parte : 0;
    this.luz = p.m.sol.intensity; this.ar = p.m.cena.environmentIntensity; this.ceu = p.m.cena.background instanceof THREE.Color ? p.m.cena.background.clone() : null;
    p.tela.insertAdjacentHTML('beforeend', `<div class="nc-topo rc-topo nv-topo"><img src="${q.retrato}" alt=""><span class="rc-passos">${'<i></i>'.repeat(PARTES.length)}</span></div><div class="rc-diz"></div>`);
    p.tela.querySelectorAll<HTMLElement>('.nv-topo i').forEach((i, k) => { if (k < this.parte) { i.style.setProperty('--k', '100%'); i.classList.add('feito'); } });
  }
  private conta(t: string): void { const o = this.p.tela.querySelector<HTMLElement>('.rc-diz'); if (!o) return; if (t) o.textContent = t; o.classList.toggle('on', !!t); }
  private barra(k: number): void { const i = this.p.tela.querySelectorAll<HTMLElement>('.nv-topo i')[this.parte]; if (i) { i.style.setProperty('--k', `${min(1, k) * 100}%`); i.classList.toggle('feito', k >= 1); } }
  private segue(): void { this.barra(1); this.parte++; this.q.guarda({ parte: this.parte }); }
  private errou(id = 'nv_quase'): void { this.erros++; this.p.m.som.nao(); if (this.p.t - this.falou > 3.2) { this.falou = this.p.t; void this.p.diz('capi', this.q.fala(id), false); } }
  private diz(id: string, espera = false): Promise<void> { return this.p.diz('capi', this.q.fala(id), espera); }
  private botao(t: string, id: string): HTMLButtonElement { return this.p.baixo(`<button class="acao verde" id="${id}"><span>${t}</span></button>`, 'com-conta').querySelector('button')!; }
  /** Cresce a partir de um ponto. */
  private abre(o: THREE.Object3D, m: THREE.Vector3, seg = 0.5): Promise<void> { return this.c.anima(seg, (k) => { const s = max(0.01, macio(k) * (1 + sin(k * PI) * 0.14)); o.scale.setScalar(s); o.position.copy(m).multiplyScalar(1 - s); }); }
  private longe(seg = 0.9): void { this.p.camera(0, 1.55, 0, 3.4, 5.1, seg, 0.13); }

  /* ---------- 1. enfeitar ---------- */
  private async escolheTema(): Promise<void> {
    const { p, q } = this; void this.diz('nv_tema'); this.agora = 'tema';
    const i = await p.escolhe(q.ofertas.map((t, k) => ({ foto: q.coisas[k], texto: t.nome }))); this.agora = ''; this.tema = q.ofertas[i]; q.guarda({ tema: this.tema.id, parte: 0 });
  }
  private async baloes(): Promise<void> {
    const { p, c, q, tema } = this, X = 0.14, Z = 0.34, Y = 0.78, vel = [0.42, 0.52, 0.64][q.idade], folga = [0.17, 0.13, 0.1][q.idade];
    await p.anda('capi', -0.78, 0.2, 0.55, 1.5); const cil = c.poe(cilindro(tema), X, 0, Z); c.brota(cil, 0.35); p.m.som.fx('pmad1', 0.35); const aro = c.poe(argolaDe(CHEIO), X, Y + 0.44, Z); aro.visible = false; void this.diz('nv_balao'); this.conta('Solte quando chegar no aro'); await p.espera(0.4);
    for (let i = 0; i < 3; i++) {
      const b = c.poe(balao(tema.cores[1 + i]), X, Y, Z, 0.16); let s = 0.16, segura = false, bom = false, chia = 0, volta = false; aro.visible = true;
      const d = this.botao('Segure para encher', 'nv-enche'); d.onpointerdown = (ev) => { segura = true; d.setPointerCapture?.(ev.pointerId); }; d.onpointerup = d.onpointercancel = d.onlostpointercapture = () => { segura = false; }; d.oncontextmenu = (ev) => ev.preventDefault(); this.agora = 'balao'; this.certa = 1;
      c.quadro = (dt) => {
        if (bom) return; aro.quaternion.copy(p.m.cam.quaternion); aro.scale.setScalar(1 + sin(p.t * 5) * 0.015);
        if (segura && !volta) { s += dt * vel; if (p.t - chia > 0.42) { chia = p.t; p.m.som.fx('sopro', 0.22, 0.8 + s * 0.4); } } this.certa = s; const w = segura ? sin(p.t * 26) * 0.008 : sin(p.t * 3) * 0.012; b.scale.set(s * (1 + w), s * (1 - w), s * (1 + w)); b.rotation.z = sin(p.t * 2.1) * 0.03;
        if (s > 1 + folga * 1.6 && !volta) { volta = true; segura = false; p.m.som.fx('pop2', 0.7, 0.8); p.folhas(b.position.clone().add(v3(0, 0.45, 0)), 12, 2.2, [(b.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial]); p.a('capi').c.agir('coca'); void this.diz('nv_pof'); s = 0.16; b.visible = false; void p.espera(0.7).then(() => { b.visible = true; volta = false; }).catch(() => 0); }
        else if (!segura && !volta && s > 1 - folga) bom = true;
      };
      p.certo = () => null; await p.ate(() => bom); this.agora = ''; p.baixo(''); aro.visible = false; c.nota(i * 2); p.m.som.fx('mole1', 0.4, 1.4); b.scale.setScalar(s); await c.leva(b, MEIO_DO_ARCO[i], 0.75, 0.25, 0.5); c.tira(b); p.brilhos(MEIO_DO_ARCO[i], 7); const a = c.poe(arco(tema, i), 0, 0, 0); void this.abre(a, MEIO_DO_ARCO[i]).catch(() => 0); p.m.som.fx('pop1', 0.45); this.barra((i + 1) * 0.18); await p.espera(0.4);
    }
    c.quadro = null; this.conta(''); c.tira(aro); void c.some(cil, 0.3).catch(() => 0);
  }
  private async bandeiras(): Promise<void> {
    const { p, c, q, tema } = this, un = [[0, 1], [0, 1, 2], [0, 1, 0, 2]][q.idade], ha = [3, 4, 4][q.idade], cor = (k: number): number => tema.cores[1 + k], quais = [...new Set(un)]; c.poe(varal(), 0, 0, 0); let n = 0;
    const prega = (i: number, k: number): void => { const [x, y, z] = vagas[i], b = c.poe(bandeira(cor(k), k), x, y, z); c.brota(b, 0.3); };
    p.camera(0, 1.95, 0, 3.4, 4.6, 0.9, 0.08); for (; n < ha; n++) { prega(n, un[n % un.length]); c.nota(n); await p.espera(0.16); }
    void this.diz('nv_fita'); this.conta('Qual vem agora?'); const aro = c.poe(argolaDe(0.21), 0, 0, 0); let espera = 0;
    const b = p.baixo(quais.map((k) => `<button data-k="${k}" aria-label="${['Bolinha', 'Estrela', 'Coração'][k]}">${bandeirinha(cor(k), k)}</button>`).join(''), 'nv-tres'); this.agora = 'fita';
    c.quadro = () => { this.certa = un[n % un.length]; aro.visible = n < VAGAS; if (n < VAGAS) aro.position.set(vagas[n][0], vagas[n][1] - 0.17, vagas[n][2] + 0.03); aro.scale.setScalar(1 + sin(p.t * 5) * 0.05); };
    b.querySelectorAll<HTMLElement>('button').forEach((x) => { x.onclick = () => { if (n >= VAGAS || p.t < espera) return; const k = Number(x.dataset.k); if (k !== un[n % un.length]) { x.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '7px' }, { translate: '0' }], 240); this.errou(); return; } prega(n, k); c.nota(n); n++; espera = p.t + 0.12; this.barra(0.55 + ((n - ha) / (VAGAS - ha)) * 0.4); }; });
    await p.ate(() => n >= VAGAS); this.agora = ''; c.quadro = null; c.tira(aro); p.baixo(''); this.conta(''); await p.espera(0.35);
  }
  /** O painel e os enfeites do tema aparecem de uma vez. */
  private async painel(ja = false): Promise<void> {
    const { p, c, tema } = this, l = await (this.modelos ??= traz(tema)); if (!ja) this.longe(0.8); const pa = c.poe(painel(tema, l[0]), 0, 0, 0), M = v3(0, 1.9, -1.7); if (ja) return this.chao(l);
    pa.scale.setScalar(0.01); await p.espera(0.4); p.m.som.fx('vupt', 0.4); await this.abre(pa, M, 0.6); p.brilhos(v3(0, 2, -1.4), 14); p.m.som.festa(); this.chao(l, true); p.faz('comemora', 'capi'); await p.espera(0.5); await this.diz('nv_lindo', true);
  }
  private chao(l: (Desenha | null)[], brota = false): void { [[l[2], 1.28, 0.44, 0.24], [l[3], -1.28, 0.44, -0.24]].forEach(([f, x, a, g]) => { const o = this.c.poe(dePe(f as Desenha | null, a as number), x as number, 0, -1.28, 1, -(g as number)); if (brota) this.c.brota(o, 0.45); }); }

  /* ---------- 2. o bolo ---------- */
  private poeMesa(brota = false): void { const m = (this.mesa = this.c.poe(mesa(this.tema), 0, 0, MESA_Z)); if (brota) { this.c.brota(m, 0.45); this.p.m.som.fx('pmad1', 0.45); } }
  private troca(andares: number, cobre: boolean): void { const { c, p } = this; if (this.torre) c.tira(this.torre); this.torre = c.poe(bolo(this.q.bolo, andares, cobre), 0, ALTO, MESA_Z); void c.anima(0.4, (k) => { const w = sin(k * PI * 2) * 0.09 * (1 - k); this.torre!.scale.set(1 + w, 1 - w, 1 + w); }).catch(() => 0); p.m.som.fx('plof', 0.45); }
  private moldes = new Map<number, THREE.Group>();
  private pinga(q: number, x: number, y: number, z: number): THREE.Object3D {
    let m = this.moldes.get(q); if (!m) { m = enfeite(q); this.moldes.set(q, m); this.p.postas.push(m); }
    const o = m.clone(); o.position.set(x, y, z); const emCima = y > ANDAR[1].y + ANDAR[1].h || (y > ANDAR[0].h + ANDAR[0].y && hypot(x, z) > ANDAR[1].r + 0.015); if (!emCima) o.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(x, 0, z).normalize()); o.rotateY(q * 1.7 + x * 9); this.torre!.add(o); this.pingos.push(o); return o;
  }
  /** Em que ponto do bolo o dedo toca (x, y, z contados do prato). */
  private noBolo(): THREE.Vector3 | null {
    const r = this.p.dedo.raio, o = r.origin.clone().sub(v3(0, ALTO, MESA_Z)), d = r.direction, l: [number, THREE.Vector3][] = [], [a, b] = ANDAR;
    const tampa = (y: number, de: number, ate: number): void => { const t = (y - o.y) / d.y; if (t <= 0) return; const p = o.clone().addScaledVector(d, t), h = hypot(p.x, p.z); if (h <= ate) { if (h < de) p.multiply(v3(de / max(h, 1e-4), 1, de / max(h, 1e-4))); l.push([t, p]); } };
    const lado = (raio: number, y0: number, y1: number): void => { const A = d.x * d.x + d.z * d.z, B = o.x * d.x + o.z * d.z, C = o.x * o.x + o.z * o.z - raio * raio, D = B * B - A * C; if (D < 0) return; const t = (-B - Math.sqrt(D)) / A, p = o.clone().addScaledVector(d, t); if (t > 0 && p.y > y0 && p.y < y1) { p.y = min(y1 - 0.03, max(y0 + 0.03, p.y)); l.push([t, p]); } };
    tampa(b.y + b.h + 0.012, 0.142, b.r + 0.02); tampa(a.y + a.h + 0.012, b.r + 0.035, a.r + 0.02); lado(b.r + 0.008, b.y + 0.02, b.y + b.h); lado(a.r + 0.008, a.y, a.y + a.h); l.sort((x, y) => x[0] - y[0]);
    const p = l[0]?.[1]; if (!p) return null; const h = hypot(p.x, p.z), topo = p.y > a.y + a.h ? (p.y > b.y + b.h ? 0.15 : 0) : 0; const lim = p.y > b.y + b.h ? topo : p.y > a.y + a.h && h > b.r + 0.02 ? min(h, 0.245) : h; return p.multiply(v3(lim / h, 1, lim / h));
  }
  private async confeita(): Promise<void> {
    const { p, c, q } = this, b = q.bolo, ela = p.a('capi').c; this.poeMesa(true); await p.anda('capi', -1.0, -0.6, 1.2, 1.7); await p.anda('capi', ELA[0], ELA[1], 0, 1.5); p.camera(0, 0.96, 0, 1.75, 2.9, 0.9, 0.36); await p.espera(0.4); this.troca(0, false);
    const massa = [['nv_m0', 'Cacau'], ['nv_m1', 'Baunilha'], ['nv_m2', 'Morango']].map(([f, texto]) => ({ foto: p.m.fotos[f] ?? '', texto })), cobre = [['nv_c0', 'Chantili'], ['nv_c1', 'Cacau'], ['nv_c2', 'Rosa'], ['nv_c3', 'Azul']].map(([f, texto]) => ({ foto: p.m.fotos[f] ?? '', texto })); this.agora = 'massa';
    void this.diz('nv_massa'); b.a = await p.escolhe(massa); this.troca(1, false); c.nota(0); this.barra(0.12); void this.diz('nv_andar'); b.b = await p.escolhe(massa); this.troca(2, false); c.nota(2); this.barra(0.24); void this.diz('nv_cobre'); b.c = await p.escolhe(cobre); this.troca(2, true); c.nota(4); p.brilhos(v3(0, ALTO + 0.3, 0.3), 8); this.barra(0.36); this.agora = '';
    b.t = []; this.pingos = []; let qual = 0, ultimo = -9, pronto = false; await p.espera(0.4); void this.diz('nv_enfeita'); this.conta('Toque no bolo');
    const j = p.baixo(`<div class="nv-enfeites">${ENFEITES.map((n, i) => `<button data-e="${i}" aria-label="${n}"${i ? '' : ' class="esta"'}><img src="${p.m.fotos[`nv_e${i}`] ?? ''}" alt=""></button>`).join('')}</div><button class="acao verde" id="nv-pronto" disabled><span>Pronto!</span></button>`, 'com-conta nv-bandeja');
    j.querySelectorAll<HTMLElement>('[data-e]').forEach((x) => { x.onclick = () => { qual = Number(x.dataset.e); p.m.som.toque(); j.querySelectorAll('[data-e]').forEach((y) => y.classList.toggle('esta', y === x)); }; }); const ok = j.querySelector<HTMLButtonElement>('#nv-pronto')!; ok.onclick = () => { pronto = true; p.m.som.toque(); }; this.agora = 'enfeita';
    const toca = (novo: boolean): void => { if (!novo && p.t - ultimo < 0.07) return; if (b.t.length >= 24) { if (novo) this.conta('Que capricho! Toque em Pronto'); return; } const o = this.noBolo(); if (!o || b.t.some(([, x, y, z]) => hypot(x / 100 - o.x, y / 100 - o.y, z / 100 - o.z) < 0.052)) return; ultimo = p.t; const g = this.pinga(qual, o.x, o.y, o.z); b.t.push([qual, ...[o.x, o.y, o.z].map((v) => Math.round(v * 1000) / 10)] as Bolo['t'][number]); c.brota(g, 0.25); p.m.som.fx(['pop1', 'pop2', 'pop3'][b.t.length % 3], 0.3, 1.1 + random() * 0.3); ela.humor = 'feliz'; if (b.t.length === 3) { ok.disabled = false; this.conta(''); } this.barra(0.36 + min(1, b.t.length / 12) * 0.3); };
    p.aoPegar = () => toca(true); p.aoMover = (d) => { if (d.baixo) toca(false); }; p.certo = () => (b.t.length < 3 ? { de: v3([-0.12, 0.02, 0.13][b.t.length], ALTO + 0.1, MESA_Z + 0.27) } : null); p.parado = 2; await p.ate(() => pronto); this.agora = ''; c.largou(); p.baixo(''); this.conta('');
    await this.velinhas(); this.segue(); p.confete(); p.m.som.festa(); p.faz('comemora', 'capi'); this.longe(); await p.espera(1.2);
  }
  private cera(i: number): number { return this.tema.cores[1 + (i % 3)]; }
  private vaga(i: number, n: number): THREE.Vector3 { const y = ALTURA + 0.012; if (n === 1) return v3(0, y, 0); const r = n < 4 ? 0.055 : n < 7 ? 0.085 : 0.105, a = (i / n) * 2 * PI + PI / 2; return v3(cos(a) * r, y, -sin(a) * r); }
  private digito(i: number, n: number): THREE.Vector3 { return v3((i - (n - 1) / 2) * 0.105, ALTURA + 0.012, 0.03); }
  private async velinhas(): Promise<void> {
    const { p, c, q } = this, n = q.anos; this.velas = []; p.camera(0, 1.0, 0, 1.4, 2.4, 0.7, 0.4);
    if (n > 10) {
      const d = String(n); void this.diz('nv_numero'); this.conta(q.idade === 2 ? `Monte ${n - (n % 10)} + ${n % 10}` : `Monte o número ${n}`); this.agora = 'numero';
      for (let i = 0; i < d.length; i++) {
        const certo = Number(d[i]), l = baralha([certo, ...baralha([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== certo)).slice(0, 2)]); let ok = false; this.certa = certo;
        const b = p.baixo(l.map((x) => `<button data-n="${x}" aria-label="${x}">${algarismo(x)}</button>`).join(''), 'nv-tres'); b.querySelectorAll<HTMLElement>('button').forEach((x) => { x.onclick = () => { if (ok) return; if (Number(x.dataset.n) === certo) ok = true; else { x.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '7px' }, { translate: '0' }], 240); this.errou(); } }; });
        await p.ate(() => ok); const v = numero(d[i], this.cera(i)); v.position.copy(this.digito(i, d.length)); this.torre!.add(v); this.velas.push(v); c.brota(v, 0.3); c.nota(i * 2 + 2); this.barra(0.7 + ((i + 1) / d.length) * 0.28);
      }
      p.baixo(''); this.agora = ''; this.conta(''); await p.espera(0.4); return;
    }
    const a = floor(n / 2); void this.diz('nv_velas'); this.conta(q.idade === 2 && n > 3 ? `Ponha ${a} + ${n - a} velinhas` : `Ponha ${n} ${n === 1 ? 'velinha' : 'velinhas'}`); let certo = false, espera = 0; this.agora = 'velas'; this.certa = n;
    const j = p.baixo(`<div class="nv-dois"><button class="acao" id="nv-mais" aria-label="Pôr uma velinha"><img src="${p.m.fotos.nv_vela ?? ''}" alt=""><span>+1</span></button><button class="acao verde" id="nv-certo"><span>Pronto!</span></button></div>`, 'com-conta');
    c.quadro = (dt) => { this.velas.forEach((v, i) => { v.position.lerp(this.vaga(i, this.velas.length), 1 - Math.exp(-dt * 12)); }); if (q.idade < 2) p.etiqueta('nv', this.velas.length ? String(this.velas.length) : '', v3(0.27, ALTO + ALTURA + 0.12, MESA_Z)); };
    j.querySelector<HTMLElement>('#nv-mais')!.onclick = () => { if (certo || p.t < espera) return; if (this.velas.length >= 10) { p.m.som.nao(); return; } espera = p.t + 0.1; const i = this.velas.length, v = vela(this.cera(i)); v.position.copy(this.vaga(i, i + 1)).add(v3(0, 0.25, 0)); this.torre!.add(v); this.velas.push(v); c.nota(i); };
    j.querySelector<HTMLElement>('#nv-certo')!.onclick = () => { if (certo || !this.velas.length) return; if (this.velas.length === n) { certo = true; return; } this.errou(); if (this.velas.length > n || q.idade === 2) for (const v of this.velas.splice(0)) void c.some(v, 0.2).catch(() => 0); };
    await p.ate(() => certo); p.baixo(''); p.etiqueta('nv', ''); this.agora = ''; c.quadro = null; this.velas.forEach((v, i) => v.position.copy(this.vaga(i, n))); this.conta(''); p.brilhos(v3(0, ALTO + ALTURA + 0.1, 0.2), 8); await p.espera(0.4);
  }

  /* ---------- 3. os amigos chegam ---------- */
  private leva2 = (w: Pose): void => { w.cala(1); for (const s of [1, -1] as const) { w.braco(s, -0.45, 0.8, 1.02); w.mao(s, 0, 0.8); } };
  /** Em quem o dedo tocou: o que estiver com a barriga mais perto do toque (um fica na frente do outro). */
  private tocou(d: { x: number; y: number }, l: Voz[]): Voz | null {
    let quem: Voz | null = null, perto = 1; for (const v of l) { const r = this.p.a(v).c.raiz, s = this.p.naTela(r.position.clone().add(v3(0, 1.15 * r.scale.y, 0))), a = this.p.naTela(r.position), k = hypot((s.x - d.x) * 1.25, s.y - d.y) / max(40, abs(a.y - s.y) * 1.1); if (k < perto) { perto = k; quem = v; } } return quem;
  }
  /** O meio das duas mãos. */
  private maos(v: Voz, frente = 0.07): THREE.Vector3 { const k = this.p.a(v).c, a = k.pontoMao(1, v3()), b = k.pontoMao(-1, v3()), g = k.raiz.rotation.y; return a.add(b).multiplyScalar(0.5).add(v3(sin(g) * frente, 0, cos(g) * frente)); }
  private caixa(i: number): (typeof this.caixas)[number] { const cor = [this.tema.cores[1], this.tema.cores[2], this.tema.cores[3], 0xb48cf2][i], fita = [0xfff6e4, 0xe8503c, 0xfff6e4, 0xffd23c][i], { g, tampa } = presente(cor, fita), k = { g, tampa, cor, onde: v3(NO_CHAO[i][0], 0, NO_CHAO[i][1]) }; this.caixas.push(k); this.p.grupo.add(g); this.c.coisas.push(g); this.p.postas.push(g); return k; }
  private async chegam(): Promise<void> {
    const { p, c, q } = this; p.camera(0, 1.22, 0.2, 3.4, 5.0, 0.9, 0.14); void this.diz('nv_porta'); this.conta('Toque em quem chegou');
    for (const [i, v] of this.conv.entries()) {
      const lado = i % 2 ? -1 : 1, a = await p.entra(v, lado * 2.7, 1.25, -lado * 1.5); a.c.humor = 'feliz'; a.c.jeito = this.leva2; const k = this.caixa(i); k.g.scale.setScalar(0.86); let leva = true, oi = false; const segue = (): void => { if (leva) { k.g.position.copy(this.maos(v, 0.1)).add(v3(0, -0.1, 0)); k.g.rotation.y = a.c.raiz.rotation.y; } }; c.quadro = segue; segue();
      p.m.som.fx('sineta', 0.3); await p.anda(v, lado * 0.62, 1.3, -lado * 0.2, 1.7); void p.diz(v, 'nv_chega', false); this.agora = 'chega'; this.certa = v;
      p.aoPegar = () => { if (p.quem(v)) oi = true; }; p.certo = () => (oi ? null : { de: a.c.raiz.position.clone().add(v3(0, 0.62, 0.1)) }); p.parado = 1.8; await p.ate(() => oi); this.agora = ''; c.largou(); leva = false; a.c.jeito = null; p.coracoes(a, 5); p.coracoes(p.a('capi'), 3); c.nota(i * 2); p.faz('comemora', v); p.a('capi').c.acenar();
      void c.leva(k.g, k.onde, 0.7, 0.5, 1).then(() => p.m.som.fx('pmad2', 0.4)).catch(() => 0); k.g.rotation.y = 0; void this.diz('nv_veio'); await p.espera(1.15); this.barra((i + 1) / q.quem.length); const [x, z, g] = LUGAR[i], anda = async (): Promise<void> => { if (i < 2) await p.anda(v, lado * 1.12, 0.45, 0, 1.8); await p.anda(v, x, z, g, 1.6); }; if (i < this.conv.length - 1) { void anda().catch(() => 0); await p.espera(0.5); } else await anda();
    }
    this.conta(''); this.segue();
  }

  /* ---------- 4. o parabéns ---------- */
  /** Escurece um pouquinho para as velinhas aparecerem (0 a 1). */
  private noite(k: number): void { const { m } = this.p; m.sol.intensity = this.luz * (1 - k * 0.72); m.cena.environmentIntensity = this.ar * (1 - k * 0.45); if (this.ceu && m.cena.background instanceof THREE.Color) { m.cena.background.copy(this.ceu).lerp(new THREE.Color(0x4b4f8c), k * 0.85); if (m.cena.fog) m.cena.fog.color.copy(m.cena.background); } }
  private acende(): void { const alto = this.q.anos > 10 ? 0.17 : 0.1; for (const v of this.velas) { const f = chama(); f.position.set(0, alto, 0); f.scale.setScalar(this.q.anos > 10 ? 1.5 : 1.15); v.add(f); this.fogos.push(f); this.p.postas.push(f); } }
  private treme(): void { this.fogos.forEach((f, i) => { const w = sin(this.p.t * 11 + i * 2) * 0.09 + sin(this.p.t * 17 + i) * 0.05; f.scale.y = (this.q.anos > 10 ? 1.5 : 1.15) * (1 + w); f.rotation.z = w * 0.7; }); }
  private async canta(): Promise<void> {
    const { p, c, q } = this, som = p.m.som; p.camera(0, 1.32, -0.1, 3.05, 4.4, 1, 0.2); som.pausaMusica(true); await this.diz('nv_canta', true); this.acende(); som.fx('estrelas', 0.3); void c.anima(0.8, (k) => this.noite(k)).catch(() => 0); c.quadro = () => this.treme(); await p.espera(0.7);
    let t0 = p.t + 0.3, i = 0, em = 0, bate = -1, toques = 0; const total = CANTO.reduce((s, x) => s + x[1], 0), palma = (forte: boolean): void => { som.fx(['palma1', 'palma2', 'palma3'][floor(random() * 3)], forte ? 0.55 : 0.2, 0.95 + random() * 0.12); if (forte) for (const v of this.vozes) if (!p.a(v).c.agindo) p.a(v).c.agir('palmas'); };
    const b = this.botao('Bata palmas!', 'nv-palma'); this.agora = 'palmas'; b.onpointerdown = () => { toques++; palma(true); b.animate([{ scale: 0.94 }, { scale: 1 }], 160); if (toques % 3 === 0) p.coracoes(p.a(this.vozes[floor(random() * this.vozes.length)]), 2); };
    for (const v of this.vozes) p.a(v).c.falar(total * TEMPO);
    c.quadro = () => { this.treme(); const x = (p.t - t0) / TEMPO; while (i < CANTO.length && x >= em) { som.sino(392 * 2 ** (CANTO[i][0] / 12)); em += CANTO[i][1]; i++; } if (floor(x) !== bate && x >= 0 && x < total) { bate = floor(x); if (bate % 2 === 0) palma(false); b.classList.toggle('bate', bate % 2 === 0); if (bate % 4 === 0 && toques === 0) for (const v of this.conv) if (!p.a(v).c.agindo) p.a(v).c.agir('palmas'); } this.barra(min(1, x / total) * 0.6); };
    p.certo = null; await p.ate(() => p.t - t0 > total * TEMPO); t0 = 1e9; p.baixo(''); this.agora = ''; c.quadro = () => this.treme(); for (const v of this.vozes) p.a(v).c.falar(0);
    await p.espera(0.5); p.camera(0, 1.12, -0.1, 2.3, 3.3, 0.9, 0.2); await this.diz('nv_deus', true); if (q.des) { this.conta(`Ano passado: ${DESEJOS[q.des][1]}`); await p.diz('capi', 'nv_lembra'); this.conta(''); }
    void this.diz('nv_pede'); const l = baralha(Object.keys(DESEJOS).filter((x) => x !== q.des)).slice(0, 3); this.agora = 'desejo'; const des = l[await p.escolhe(l.map((x) => ({ foto: DESEJOS[x][0], texto: DESEJOS[x][1] })))]; this.agora = ''; q.guarda({ des }); p.coracoes(p.a('capi'), 4); this.barra(0.75); await this.sopra();
  }
  private async sopra(): Promise<void> {
    const { p, c, q } = this, ela = p.a('capi').c, n = this.fogos.length; p.camera(0, 1.02, 0, 1.45, 2.4, 0.8, 0.3); void this.diz('nv_sopra'); this.conta('Passe o dedo nas velinhas'); await p.espera(0.5); let vento = -9; this.agora = 'sopra';
    const onde = (f: THREE.Object3D): THREE.Vector3 => f.getWorldPosition(v3()).add(v3(0, 0.02, 0)), passa = (d: { x: number; y: number }): void => {
      if (p.t - vento > 0.7) { vento = p.t; p.m.som.fx('sopro2', 0.4); ela.abrirBoca(0.45); }
      for (const f of [...this.fogos]) { const s = p.naTela(onde(f)); if (hypot(s.x - d.x, s.y - d.y) > 44) continue; this.fogos.splice(this.fogos.indexOf(f), 1); const w = onde(f); f.removeFromParent(); for (let i = 0; i < 2; i++) { const o = new THREE.Mesh(FUMO, new THREE.MeshStandardMaterial({ color: 0xf2f2f6, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false })); o.scale.setScalar(0.012 + random() * 0.01); p.voa(o, w.clone(), v3((random() - 0.5) * 0.12, 0.22 + random() * 0.1, 0.05), 0.9, 0, 0); } c.nota(n > 9 ? n - this.fogos.length - 1 : (n - this.fogos.length) * 1); this.barra(0.75 + 0.25 * (1 - this.fogos.length / n)); break; }
    };
    c.quadro = () => { this.treme(); if (p.t - vento > 0.5) ela.abrirBoca(0); }; p.aoPegar = passa; p.aoMover = (d) => { if (d.baixo) passa(d); }; p.certo = () => { const f = this.fogos[0]; return f ? { de: onde(f) } : null; }; p.parado = 2.4; await p.ate(() => !this.fogos.length);
    this.agora = ''; c.largou(); ela.abrirBoca(0); this.conta(''); void c.anima(0.6, (k) => this.noite(1 - k)).then(() => this.noite(0)).catch(() => 0); p.confete(); p.m.som.festa(); p.camera(0, 1.42, 0, 3.4, 5.0, 0.8, 0.14); p.faz('comemora', ...this.vozes); for (const v of this.vozes) p.coracoes(p.a(v), 3); this.conta(`${q.anos} ${q.anos === 1 ? 'aninho' : 'anos'}!`); await p.espera(1.4); await this.diz('nv_viva', true); this.conta(''); p.m.som.pausaMusica(false); this.segue();
  }

  /* ---------- 5. repartir ---------- */
  private async reparte(): Promise<void> {
    const { p, c, q } = this, n = this.vozes.length; p.camera(0, 1.25, 0.05, 2.75, 3.9, 0.9, 0.3); for (const v of this.velas.splice(0)) void c.some(v, 0.25).catch(() => 0); if (this.torre) { const t = this.torre; void c.anima(0.35, (k) => { t.scale.setScalar(1 - k * 0.02); }).catch(() => 0); }
    for (;;) { void this.diz('nv_fatias'); this.conta('Um pedaço para cada um'); this.agora = 'quantas'; const l = baralha([n, ...baralha([n - 2, n - 1, n + 1, n + 2]).slice(0, 2)]); this.certa = n; const i = await p.escolhe(l.map((x) => ({ foto: algarismo(x), texto: 'pedaços' }))); if (l[i] === n) break; this.errou(); await p.espera(0.9); }
    p.camera(0, 1.02, 0.05, 2.75, 3.9, 0.7, 0.3); this.agora = ''; const a = (2 * PI) / n, T = this.torre!; p.m.som.fx('vupt', 0.35); void c.leva(T, v3(0, 2.2, -0.4), 0.45, 0.1, 0.01).then(() => c.tira(T)).catch(() => 0); this.torre = null; let r = c.poe(resto(q.bolo, 2 * PI), 0, ALTO, MESA_Z), dados = 0; c.brota(r, 0.35); c.nota(4); await p.espera(0.5); this.barra(0.3); void this.diz('nv_primeiro'); this.conta('Dê um pedaço para cada um');
    const falta = (): Voz[] => this.vozes.filter((v) => !this.pratos.has(v)), da = (v: Voz): void => { const k = p.a(v).c, f = c.poe(fatia(q.bolo, a, dados), 0.18, ALTO + 0.05, MESA_Z + 0.2, 0.9); this.pratos.set(v, f); dados++; k.jeito = this.leva2; k.humor = 'feliz'; c.tira(r); r = c.poe(resto(q.bolo, 2 * PI - a * dados), 0, ALTO, MESA_Z); r.rotation.y = -dados * 0.35; p.m.som.fx('swish', 0.35, 1.2); c.nota(dados - 1); f.userData.vai = 0; p.coracoes(p.a(v), 3); this.barra(0.3 + (dados / n) * 0.5); };
    c.quadro = (dt) => { for (const [v, f] of this.pratos) { f.userData.vai = min(1, f.userData.vai + dt * 1.9); const m = this.maos(v, 0.1).add(v3(0, 0.02, 0)), k = macio(f.userData.vai), o = v3(0.18, ALTO + 0.05, MESA_Z + 0.2); f.position.lerpVectors(o, m, k); f.position.y += sin(k * PI) * 0.35; f.rotation.y = p.a(v).c.raiz.rotation.y; } };
    this.agora = 'reparte'; let livre = 0; p.aoPegar = (d) => { const v = this.tocou(d, falta()); if (!v || p.t < livre) return; livre = p.t + 0.3; da(v); }; p.certo = () => { const v = falta()[0]; return v ? { de: p.a(v).c.raiz.position.clone().add(v3(0, v === 'capi' ? 1.0 : 0.62, 0.1)) } : null; }; p.parado = 2.2; await p.ate(() => !falta().length); this.agora = ''; p.aoPegar = p.certo = null; p.mao(null); this.conta(''); await p.espera(0.75); await this.come(); c.largou(); c.tira(r); this.segue();
  }
  private async come(): Promise<void> {
    const { p, c } = this, boca = v3(); c.quadro = null; for (let g = 0; g < 3; g++) await Promise.all(this.vozes.map(async (v, i) => { const k = p.a(v).c, f = this.pratos.get(v)!, casa = f.position.clone(); await p.espera(i * 0.09); k.abrirBoca(0.9); await c.anima(0.32, (t) => { k.pontoBoca(boca); f.position.lerpVectors(casa, boca.clone().add(v3(sin(k.raiz.rotation.y) * 0.12, -0.1, cos(k.raiz.rotation.y) * 0.12)), macio(t)); }); k.abrirBoca(0); k.comer(); p.m.som.mastiga('mole', 0.05); p.m.solta('migalha', k.pontoBoca(boca).clone(), 0.012, v3(0, 0.3, 0.3), 0.5, 2); const s = f.scale.x * 0.7; await c.anima(0.3, (t) => { f.position.lerp(casa, t); f.scale.setScalar(f.scale.x + (s - f.scale.x) * t); }); }));
    for (const v of this.vozes) { const f = this.pratos.get(v)!; void c.some(f, 0.2).catch(() => 0); p.a(v).c.jeito = null; p.coracoes(p.a(v), 3); } this.pratos.clear(); p.m.e.fome = min(100, p.m.e.fome + 18); await this.diz('nv_hum', true);
  }

  /* ---------- 6. a brincadeira ---------- */
  private async brinca(): Promise<void> {
    const { p, c, q } = this; if (this.mesa) { void c.some(this.mesa, 0.35).catch(() => 0); this.mesa = null; } for (const k of this.caixas) void c.anima(0.25, (t) => k.g.scale.setScalar(max(0.01, 1 - t))).then(() => { k.g.visible = false; }).catch(() => 0); this.longe(); await p.espera(0.5);
    await { pote: () => this.pote(), estatua: () => this.estatua(), ar: () => this.noAr() }[q.jogo](); this.agora = ''; c.largou(); this.conta(''); p.confete(); p.m.som.festa(); p.faz('comemora', ...this.vozes); await p.espera(1.5); this.segue();
  }
  private async pote(): Promise<void> {
    this.p.camera(0, 1.62, 0, 3.4, 5.1, 0.6, 0.1); const { p, c, q } = this, alto = 3.2, g = c.poe(pote(this.tema), 0, alto + 2, 0.55), quer = [5, 7, 9][q.idade]; await c.anima(0.6, (k) => { g.position.y = alto + 2 * (1 - macio(k)); }); void p.diz('capi', 'nv_pote', false); this.conta('Toque na estrela'); let n = 0, w = 0.35, vw = 0, livre = 0; this.agora = 'pote'; const meio = (): THREE.Vector3 => g.localToWorld(v3(0, -0.4, 0));
    c.quadro = (dt) => { vw += -w * 9.5 * dt; vw *= 1 - dt * 0.12; w += vw * dt; g.rotation.z = w; g.rotation.y = sin(p.t * 1.3) * 0.25; if (abs(w) < 0.12 && abs(vw) < 0.5) vw += (vw < 0 ? -1 : 1) * dt * 1.4; };
    p.aoPegar = (d) => { const s = p.naTela(meio()); if (p.t < livre || n >= quer || hypot(s.x - d.x, s.y - d.y) > 74) return; livre = p.t + 0.22; n++; vw += (d.x < s.x ? 1 : -1) * 1.5; p.m.som.fx('pano1', 0.5, 1.1); c.nota(n); p.folhas(meio(), 6, 1.6, [new THREE.MeshStandardMaterial({ color: this.tema.cores[1 + (n % 3)], roughness: 0.8, side: THREE.DoubleSide })]); this.barra((n / quer) * 0.6); }; p.certo = () => (n < quer ? { de: meio() } : null); p.parado = 2; await p.ate(() => n >= quer);
    const m = meio(); p.aoPegar = p.certo = null; p.mao(null); p.m.som.fx('pop3', 0.7, 0.8); p.brilhos(m, 14); p.confete(); c.tira(g); c.quadro = null; const l = [[-0.62, 0.62], [0.02, 0.95], [0.6, 0.72], [-0.34, 1.35], [0.34, 1.3], [-0.95, 1.2], [0.95, 1.18], [0, 0.35]].slice(0, [6, 7, 8][q.idade]).map(([x, z], i) => { const o = c.poe(fruta(i % 4), m.x, m.y, m.z, 1.15, i); void c.leva(o, v3(x, 0, z), 0.65 + (i % 3) * 0.12, 0.35).then(() => p.m.som.fx('mole1', 0.25, 1 + random() * 0.3)).catch(() => 0); return o; });
    await p.espera(0.9); void p.diz('capi', 'nv_fruta', false); this.conta('Pegue todas as frutas'); const total = l.length; this.agora = 'fruta'; const alvo = (o: THREE.Object3D): THREE.Vector3 => o.position.clone().add(v3(0, 0.09, 0));
    p.aoPegar = (d) => { const o = l.map((x) => { const s = p.naTela(alvo(x)); return [hypot(s.x - d.x, s.y - d.y), x] as const; }).sort((a, b) => a[0] - b[0])[0]; if (!o || o[0] > 46) return; l.splice(l.indexOf(o[1]), 1); c.nota(total - l.length); p.brilhos(alvo(o[1]), 3); void c.leva(o[1], v3(0, 0.95, -0.5), 0.4, 0.5, 0.2).then(() => c.tira(o[1])).catch(() => 0); this.barra(0.6 + 0.4 * (1 - l.length / total)); }; p.certo = () => (l[0] ? { de: alvo(l[0]) } : null); p.parado = 2; await p.ate(() => !l.length); await p.espera(0.4);
  }
  private async estatua(): Promise<void> {
    const { p, c, q } = this, voltas = [3, 4, 5][q.idade], som = p.m.som; let antes = ''; void p.diz('capi', 'nv_estatua', false); await Promise.all(this.conv.map((v, i) => p.anda(v, ...RODA[i], 1.4))); await p.espera(0.4);
    for (let r = 0; r < voltas; r++) {
      this.conta('Dança, dança!'); for (const v of this.vozes) p.a(v).c.agir('danca'); let prox = p.t, i = floor(random() * 12); c.quadro = () => { if (p.t >= prox) { const [s, d] = CANTO[i++ % CANTO.length]; som.fx('kal', 0.35, 2 ** ((s - 5) / 12)); prox += d * 0.3; } }; await p.espera(0.6); await p.ate(() => this.vozes.every((v) => !p.a(v).c.agindo)); c.quadro = null; som.fx('range1', 0.3, 1.5); this.conta('Estátua! Quem se mexeu?');
      const v = baralha(this.conv.filter((x) => x !== antes))[0]; antes = v; let achou = false, livre = p.t + 0.35; const ato = q.idade === 2 && r > 1 ? ('coca' as const) : (['danca', 'gira', 'danca', 'comemora', 'danca'] as const)[r]; this.agora = 'estatua'; this.certa = v; c.quadro = () => { if (!achou && !p.a(v).c.agindo) p.a(v).c.agir(ato); };
      p.aoPegar = (d) => { const a = this.tocou(d, this.vozes); if (!a || p.t < livre || achou) return; livre = p.t + 0.4; if (a === v) achou = true; else this.errou(); }; p.certo = () => (achou ? null : { de: p.a(v).c.raiz.position.clone().add(v3(0, 0.62, 0.1)) }); p.parado = -2; await p.ate(() => achou); this.agora = ''; p.aoPegar = p.certo = null; p.mao(null); c.quadro = null; c.nota(r * 2); p.coracoes(p.a(v), 4); this.barra((r + 1) / voltas); await this.diz('nv_achou', true); await p.ate(() => !p.a(v).c.agindo);
    }
  }
  private async noAr(): Promise<void> {
    const { p, c, q, tema } = this, quer = [8, 12, 16][q.idade], cai = [0.5, 0.68, 0.86][q.idade], Z = 0.6, b = c.poe(balao(tema.cores[1]), 0, 2.4, Z, 0.95); b.rotation.x = 0; let n = 0, vx = 0.15, vy = 0, livre = 0; void p.diz('capi', 'nv_ar', false); this.conta(`Toque ${quer} vezes no balão`); await p.espera(0.6); this.agora = 'ar'; const meio = (): THREE.Vector3 => b.position.clone().add(v3(0, 0.4, 0));
    c.quadro = (dt) => { vy = max(-cai, vy - dt * 1.25); vx *= 1 - dt * 0.5; b.position.x += vx * dt; b.position.y += vy * dt; if (abs(b.position.x) > 1.05) { b.position.x = THREE.MathUtils.clamp(b.position.x, -1.05, 1.05); vx *= -0.8; } if (b.position.y > 2.75) { b.position.y = 2.75; vy = min(0, vy); } if (b.position.y < 0.02) { b.position.y = 0.02; vy = 1.5; vx = (random() - 0.5) * 0.7; p.m.som.fx('boing', 0.3, 1.3); p.poeira(b.position.clone(), 3); } b.rotation.z = -vx * 0.35 + sin(p.t * 3) * 0.05; const m = meio(); for (const v of this.vozes) { const a = p.a(v), r = a.c.raiz, g = Math.atan2(m.x - r.position.x, m.z - r.position.z) - r.rotation.y; (a.olha ??= new THREE.Vector2()).set(THREE.MathUtils.clamp(Math.atan2(sin(g), cos(g)), -1.1, 1.1), THREE.MathUtils.clamp((m.y - 0.9) * 0.45, -0.3, 0.7)); } };
    p.aoPegar = (d) => { const s = p.naTela(meio()); if (p.t < livre || n >= quer || hypot(s.x - d.x, s.y - d.y) > 78) return; livre = p.t + 0.12; n++; vy = 1.35; vx = THREE.MathUtils.clamp((s.x - d.x) * 0.012 + (random() - 0.5) * 0.5, -0.8, 0.8); p.m.som.fx('mole2', 0.4, 1.3); c.nota(n % 10); p.etiqueta('nv', String(n), meio()); this.barra(n / quer); void p.espera(0.35).then(() => p.etiqueta('nv', '')).catch(() => 0); }; p.certo = () => (n < quer ? { de: meio(), ja: b.position.y < 1.8 } : null); p.parado = 2.5; await p.ate(() => n >= quer); for (const v of this.vozes) p.a(v).olha = null; p.aoPegar = p.certo = null; p.mao(null); c.quadro = null; p.etiqueta('nv', ''); await c.leva(b, v3(0, 4.2, 0), 0.8, 0); c.tira(b);
  }

  /* ---------- 7. os presentes e a foto ---------- */
  private async presentes(): Promise<void> {
    const { p, c, q, tema } = this, rep = q.repetido(tema.id), l: Mimo[] = [rep ? 'moedas' : 'chapeu', 'cartao', 'moedas', 'bolo'].slice(0, this.caixas.length) as Mimo[], ordem = baralha(l.map((x, i) => [x, i] as const)).map((x) => x[0]); p.camera(0, 0.95, 0.35, 2.9, 4.0, 0.9, 0.22); if (q.jogo === 'estatua') await Promise.all(this.conv.map((v, i) => p.anda(v, ...LUGAR[i], 1.6))); // todos de volta ao lugar: ninguém na frente dos presentes
    this.caixas.forEach((k, i) => { k.g.visible = true; k.g.scale.setScalar(1); k.onde.set(NO_CHAO[i][0] * 1.12, 0, 0.72 + (i > 1 ? 0.06 : 0)); k.g.position.copy(k.onde); c.brota(k.g, 0.4); }); p.m.som.fx('papel', 0.4); void this.diz('nv_abre'); this.conta('Toque num presente'); const fechadas = [...this.caixas]; let n = 0;
    while (fechadas.length) {
      let qual: (typeof fechadas)[number] | null = null; this.agora = 'presente'; const meio = (k: (typeof fechadas)[number]): THREE.Vector3 => k.onde.clone().add(v3(0, 0.16, 0.08));
      c.quadro = () => fechadas.forEach((k, i) => { k.g.rotation.z = sin(p.t * 9 + i * 2) * 0.03 * max(0, sin(p.t * 1.7 + i)); }); p.aoPegar = (d) => { const o = fechadas.map((k) => { const s = p.naTela(meio(k)); return [hypot(s.x - d.x, s.y - d.y), k] as const; }).sort((a, b) => a[0] - b[0])[0]; if (o && o[0] < 58) qual = o[1]; }; p.certo = () => (qual ? null : { de: meio(fechadas[0]) }); p.parado = 2.2; await p.ate(() => !!qual); this.agora = ''; c.largou(); this.conta('');
      const k = qual as unknown as (typeof fechadas)[number], tipo = ordem[n++]; fechadas.splice(fechadas.indexOf(k), 1); k.g.rotation.z = 0; p.m.som.fx('papel', 0.5, 1.2); const lado = k.onde.x < 0 ? -1 : 1; void c.anima(0.55, (t) => { k.tampa.position.set(lado * 0.34 * t, 0.195 + sin(t * PI) * 0.55 - 0.19 * t * t, 0.1 * t); k.tampa.rotation.z = -lado * t * 0.35; }).catch(() => 0);
      const o = c.poe(mimo(tipo, tema, q.bolo), k.onde.x, 0.1, k.onde.z, 0.4); p.brilhos(k.onde.clone().add(v3(0, 0.35, 0.1)), 10); c.nota(n * 2); void c.leva(o, v3(k.onde.x * 0.6, tipo === 'bolo' ? 0.78 : 0.72, k.onde.z + 0.18), 0.55, 0.1, 1.3).catch(() => 0); c.quadro = (dt) => { o.rotation.y += dt * 1.1; }; if (tipo === 'chapeu') q.chapeu(tema.id); await p.diz('capi', `nv_${tipo}`); if (tipo === 'cartao') { const v = this.conv[floor(random() * this.conv.length)]; p.coracoes(p.a(v), 3); await p.diz(v, 'nv_card'); } this.barra((n / this.caixas.length) * 0.8); c.quadro = null; void c.leva(o, v3(0, 0.95, -0.6), 0.45, 0.35, 0.05).then(() => c.tira(o)).catch(() => 0); void c.some(k.g, 0.35).catch(() => 0); await p.espera(0.4); if (fechadas.length) this.conta('Toque em outro presente');
    }
  }
  private async retrato(): Promise<void> {
    const { p, q } = this, L: [number, number, number][] = [[0.78, -0.05, -0.2], [-0.78, -0.05, 0.2], [1.08, 0.62, -0.35], [-1.08, 0.62, 0.35]]; void p.diz('capi', 'nv_foto', false); p.camera(0, 1.4, 0, 3.05, 4.4, 0.9, 0.1); await Promise.all([p.anda('capi', 0, -0.1, 0, 1.4), ...this.conv.map((v, i) => p.anda(v, L[i][0] * (i < 2 ? 1.12 : 1), L[i][1], L[i][2], 1.5))]); p.alegres(...this.vozes); await p.ate(() => !p.tela.querySelector('.fala.on'));
    for (const x of [3, 2, 1]) { p.etiqueta('nv-conta', String(x), v3(0, 2.0, 0.6)); p.m.som.bolha(); await p.espera(0.62); } p.etiqueta('nv-conta', ''); for (const v of this.vozes) p.a(v).c.acenar(); await p.espera(0.35); p.m.som.faz('foto'); q.foto(); p.tela.insertAdjacentHTML('beforeend', '<div class="nv-flash"></div>'); await p.espera(0.6); p.confete(); await this.diz('nv_fim', true); this.segue();
  }

  /** Quem fechou o jogo no meio continua de onde estava. */
  private async retoma(): Promise<void> {
    const { p, c, q } = this, n = this.parte; await this.painel(true); if (n < 1) return; for (let i = 0; i < 3; i++) c.poe(arco(this.tema, i), 0, 0, 0); c.poe(varal(), 0, 0, 0); const un = [[0, 1], [0, 1, 2], [0, 1, 0, 2]][q.idade]; vagas.forEach(([x, y, z], i) => c.poe(bandeira(this.tema.cores[1 + un[i % un.length]], un[i % un.length]), x, y, z));
    if (n >= 2 && n < 5) { this.poeMesa(); this.torre = c.poe(bolo(q.bolo, 2, true), 0, ALTO, MESA_Z); for (const [k, x, y, z] of q.bolo.t) this.pinga(k, x / 100, y / 100, z / 100); if (n < 4) { const d = String(q.anos); if (q.anos > 10) for (let i = 0; i < d.length; i++) { const v = numero(d[i], this.cera(i)); v.position.copy(this.digito(i, d.length)); this.torre.add(v); this.velas.push(v); } else for (let i = 0; i < q.anos; i++) { const v = vela(this.cera(i)); v.position.copy(this.vaga(i, q.anos)); this.torre.add(v); this.velas.push(v); } } }
    if (n >= 3) for (const [i, v] of this.conv.entries()) { const [x, z, g] = LUGAR[i]; (await p.entra(v, x, z, g)).c.humor = 'feliz'; const k = this.caixa(i); k.g.position.copy(k.onde); }
  }
  async faz(): Promise<void> {
    const { p, q } = this;
    try {
      p.cenario.veste('campo'); const n0 = this.parte; if (n0 > 0) { await p.entra('capi', ...ELA); this.longe(0); await this.retoma(); p.alegres('capi'); p.a('capi').c.acenar(); await p.espera(0.6); }
      else { await p.entra('capi', -2.4, 0.3, 1.3); p.alegres('capi'); this.longe(0); await p.anda('capi', 0, 0.2, 0, 1.6); p.a('capi').c.acenar(); if (!q.tema) await this.escolheTema(); this.modelos = traz(this.tema); }
      if (this.parte < 1) { await this.baloes(); await this.bandeiras(); await this.painel(); this.segue(); }
      if (this.parte < 2) await this.confeita(); if (this.parte < 3) await this.chegam(); if (this.parte < 4) await this.canta(); if (this.parte < 5) await this.reparte(); if (this.parte < 6) await this.brinca(); await this.presentes(); await this.retrato();
      p.tela.querySelectorAll('.nv-topo, .rc-diz').forEach((x) => x.remove());
    } catch (x) { this.fecha(); throw x; } finally { this.agora = ''; for (const v of this.vozes) if (p.atores.has(v)) { p.a(v).c.jeito = null; p.a(v).olha = null; } }
  }
  fecha(): void { const { p, c } = this; this.noite(0); p.m.som.pausaMusica(false); p.tela.querySelectorAll('.nv-topo, .rc-diz, .nv-flash').forEach((x) => x.remove()); c.fecha(); }
}
