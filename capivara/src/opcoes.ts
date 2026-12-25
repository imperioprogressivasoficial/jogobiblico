/** Outras escolhas do aparelho: legenda, tremidinha, imagem leve e hora do descanso. */
export interface Opcoes { legenda: boolean; treme: boolean; leve: boolean; descanso: number }
const CHAVE = 'capivara.opcoes';
export const DESCANSOS = [0, 15, 30, 60];
export const opcoes: Opcoes = { legenda: true, treme: true, leve: false, descanso: 0 };
try {
  const s = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Opcoes>;
  for (const k of ['legenda', 'treme', 'leve'] as const) if (typeof s[k] === 'boolean') opcoes[k] = s[k];
  if (DESCANSOS.includes(s.descanso ?? -1)) opcoes.descanso = s.descanso!;
} catch { /* usa o padrão */ }
const aplica = () => { document.body.classList.toggle('semlegenda', !opcoes.legenda); };
aplica();
export function mudaOpcao<K extends keyof Opcoes>(k: K, v: Opcoes[K]): void {
  opcoes[k] = v;
  aplica();
  try { localStorage.setItem(CHAVE, JSON.stringify(opcoes)); } catch { /* navegação privada */ }
}
/** Tremidinha curta no celular (o iPhone não deixa, aí não acontece nada). */
export const treme = (ms = 12): void => { if (opcoes.treme) try { navigator.vibrate?.(ms); } catch { /* sem suporte */ } };

/** Quanto já brincou desde o último descanso. Fica guardado: fechar e abrir o jogo não zera; meia hora parado, sim. */
const TEMPO = 'capivara.tempo';
const PAUSA = 30 * 60e3;
let brincou = 0, gravado = 0;
try {
  const t = JSON.parse(localStorage.getItem(TEMPO) ?? 'null') as { s: number; quando: number } | null;
  if (t && Number.isFinite(t.s) && Math.abs(Date.now() - t.quando) < PAUSA) brincou = gravado = Math.max(0, t.s);
} catch { /* começa do zero */ }
const anota = () => { gravado = brincou; try { localStorage.setItem(TEMPO, JSON.stringify({ s: Math.round(brincou), quando: Date.now() })); } catch { /* navegação privada */ } };
/** Conta o tempo de jogo; devolve verdadeiro quando chega a hora de descansar. */
export function contaTempo(dt: number): boolean {
  if (!opcoes.descanso) { brincou = 0; return false; }
  brincou += dt;
  if (brincou - gravado > 10) anota();
  return brincou >= opcoes.descanso * 60;
}
export const zeraTempo = (): void => { brincou = 0; anota(); };
