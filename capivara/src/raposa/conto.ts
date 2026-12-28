/** A mesa de cada capítulo da Faísca: o que todos usam (céu, corte de cena, toque, coisa na mão). */
import * as THREE from 'three';
import { Cena } from '../brigas/cena';
import type { Briga } from '../brigas/lista';
import type { Pose } from '../capivara';
import { medeHalo, tempo } from '../festas/obra';
import { v3, type Ator, type Gesto, type Palco, type Voz } from '../palco';
import { saco } from '../variar';
import { suave, type Faisca } from './pecas';

export const F = 'faisca' as Voz;
export const mistura = <T>(l: readonly T[]): T[] => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Segurando uma coisa na frente do peito. */
export const segura = (w: Pose): void => { w.cala(1); for (const s of [1, -1] as const) { w.braco(s, -0.45, 0.8, 1.02); w.mao(s, 0, 0.8); } };
/** Um passo de paciência: a rodinha vira coração quando enche. */
export const CORACAO = '<i><img src="./arte/i/m_coracao.webp" alt=""></i>';
export type Dificil = 0 | 1 | 2;

/** O que toda cena com brincadeira usa, seja qual for a história. */
export class Roda {
  readonly c: Cena;
  /** 0 para os pequenos, 2 para os maiores. */
  readonly n: Dificil;
  private lacos = new Set<(dt: number) => boolean | void>();
  private desfaz: (() => void)[] = [];
  constructor(readonly p: Palco) {
    this.c = new Cena(p, { a: 'capi', b: 'capi', jeito: 'conversa' } as unknown as Briga);
    this.n = Math.max(0, Math.min(2, Math.floor(p.m.e.idade ?? 1))) as Dificil;
    const passo = p.jogo!;
    p.jogo = (dt) => {
      tempo.value = (tempo.value + dt) % 3600; medeHalo(p.m.medida.a * Math.min(2, devicePixelRatio));
      passo(dt); for (const l of this.lacos) if (l(dt) === true) this.lacos.delete(l);
    };
  }
  /** Onde alguém já saiu da tela: com o celular deitado cabe mais mundo dos lados. */
  get longe(): number { const { l, a } = this.p.m.medida; return Math.max(1.85, (2.45 * l) / a) + 1.3; }
  /** Quanto apressar quem vem de longe, para a espera ser a mesma. */
  get pressa(): number { return this.longe / 3.15; }
  get som() { return this.p.m.som; }
  /** Roda a cada quadro até devolver `true`; o que volta serve para parar antes. */
  cada(f: (dt: number) => boolean | void): () => void { this.lacos.add(f); return () => { this.lacos.delete(f); }; }
  aoFim(f: () => void): void { this.desfaz.push(f); }
  /** Uma parte da tela que é só desta cena. */
  html(classe: string, dentro = ''): HTMLElement { const d = document.createElement('div'); d.className = classe; d.innerHTML = dentro; this.p.tela.prepend(d); return d; }

  /** O céu e o sol mudam de cor. */
  ceu(cor: number, sol = 2.5, tom = 0xfff1dc, ar = 0.75, seg = 0): void {
    const { cena, sol: S } = this.p.m, L = cena.children.find((o) => (o as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight | undefined;
    const fundo = cena.background as THREE.Color, a = fundo.clone(), b = new THREE.Color(cor), c = S.color.clone(), d = new THREE.Color(tom), [i0, h0, e0, e1] = [S.intensity, L?.intensity ?? 0, cena.environmentIntensity, 0.3 * (0.35 + ar * 0.87)];
    const poe = (k: number): void => { fundo.lerpColors(a, b, k); (cena.fog as THREE.Fog | null)?.color.copy(fundo); S.color.lerpColors(c, d, k); S.intensity = i0 + (sol - i0) * k; cena.environmentIntensity = e0 + (e1 - e0) * k; if (L) L.intensity = h0 + (ar - h0) * k; };
    if (!seg) poe(1); else void this.c.anima(seg, (k) => poe(suave(k))).catch(() => 0);
  }
  /** Fecha os olhos da cena por um instante e troca o lugar. */
  async corte(troca: () => unknown): Promise<void> {
    const d = this.html('rp-corte'); this.p.tela.append(d); this.som.fx('vupt', 0.2, 0.8);
    await this.c.anima(0.32, (k) => { d.style.opacity = `${suave(k)}`; });
    await troca(); await this.p.espera(0.12);
    void this.c.anima(0.42, (k) => { d.style.opacity = `${1 - suave(k)}`; }).then(() => d.remove(), () => 0);
  }
  /** Espera a criança tocar perto de um dos pontos e diz qual. `certo` escolhe para onde a mãozinha aponta. */
  async toque(alvos: () => (THREE.Vector3 | null)[], px = 62, certo: () => number = () => alvos().findIndex(Boolean)): Promise<number> {
    const { p } = this; let foi = -1;
    p.aoPegar = (d) => {
      const [longe, i] = alvos().map((v, k) => { if (!v) return [1e9, k]; const q = p.naTela(v); return [Math.hypot(q.x - d.x, q.y - d.y), k]; }).sort((a, b) => a[0] - b[0])[0] ?? [1e9, -1];
      if (longe < px) foi = i;
    };
    p.certo = () => { const v = alvos()[certo()]; return v ? { de: v } : null; };
    p.parado = 1.6;
    await p.ate(() => foi >= 0);
    this.solta(); return foi;
  }
  solta(): void { const { p } = this; p.aoPegar = p.aoMover = p.aoSoltar = p.certo = null; p.mao(null); }
  gesto(f: (() => Gesto | null) | null): void { this.p.certo = f; }
  /** Segura a coisa na frente, com os dois braços, e leva junto quando anda. */
  leva(a: Ator, o: THREE.Object3D, tam = o.scale.x, alto = 0.5, frente = 0.62): () => void {
    o.scale.setScalar(tam); a.c.jeito = segura; if ('pose' in a.c) (a.c as unknown as { pose: unknown }).pose = segura;
    const r = a.c.raiz, para = this.cada(() => { const s = r.scale.x * (a.c.tamanho || 1); o.position.set(r.position.x + Math.sin(r.rotation.y) * frente * s, r.position.y + alto * s, r.position.z + Math.cos(r.rotation.y) * frente * s); o.rotation.y = r.rotation.y; });
    return () => { para(); this.maos(a); };
  }
  maos(a: Ator, pose: ((w: Pose) => void) | null = null): void { if ('pose' in a.c) (a.c as unknown as { pose: unknown }).pose = pose; else a.c.jeito = pose; }
  senta(a: Ator, q: number): void { const c = a.c as unknown as { senta?(q: number): void }; if (!c.senta) return; let k = 0; const de = q ? 0 : 1; this.cada((dt) => { k = Math.min(1, k + dt / 0.45); c.senta!(de + (q - de) * suave(k)); return k >= 1; }); }
  /** Uma fala diferente a cada vez. */
  varia(id: string, l: string[]): string { return saco(id, l); }
  comemora(...v: Voz[]): void { this.p.alegres(...v); this.p.faz('comemora', ...v); }
  /** Pula do chão, como quem sai de dentro da moita. */
  async salta(a: Ator, de = -1.15, alto = 0.55, seg = 0.6): Promise<void> { const r = a.c.raiz; await this.c.anima(seg, (k) => { r.position.y = k < 0.45 ? de + (alto - de) * Math.sin((k / 0.45) * Math.PI * 0.5) : alto * Math.cos(((k - 0.45) / 0.55) * Math.PI * 0.5); }); r.position.y = 0; a.c.freia(1.1); }
  /** O passo de pulo, para lá e para cá. */
  frente(a: Ator, d = 0.5): THREE.Vector3 { const r = a.c.raiz; return r.position.clone().add(v3(Math.sin(r.rotation.y) * d, 0, Math.cos(r.rotation.y) * d)); }
  fecha(): void { this.lacos.clear(); this.desfaz.splice(0).forEach((x) => x()); this.p.m.capi.jeito = null; this.c.fecha(); }
}
/** Um capítulo da Faísca. */
export class Conto extends Roda {
  constructor(p: Palco, readonly f: Faisca) { super(p); f.c.raiz.visible = true; }
  override varia(id: string, l: string[]): string { return super.varia(`rp_${id}`, l); }
  override fecha(): void { super.fecha(); const c = this.f.c, s = c as unknown as { senta(q: number): void; pose: unknown }; c.raiz.position.y = 0; s.senta(0); s.pose = null; }
}
