/** Escolhas do aparelho: o que aparece, o que treme, o jeito dos botões e o tempo de tela que os pais marcaram. */
export interface Opcoes {
  legenda: boolean; treme: boolean;
  /** Gráficos: -1 automático, 0 baixo, 1 médio, 2 alto. O geral vale para todos; cada ajuste separado manda no seu. */ grafico: number; sombras: number; imagem: number; pelos: number; anima: number;
  /** Menos movimento na tela: vem do ajuste das animações. */ readonly calma: boolean; /** Letras maiores. */ letrona: boolean; /** Botões do lado trocados, para quem é canhoto. */ canhoto: boolean;
  /** Como a criança dirige nos jogos de carro; vazio, ela ainda vai escolher. */ volante: '' | 'dedo' | 'setas' | 'inclina';
  /** A tela não apaga sozinha. */ acesa: boolean; /** Som pela metade das 20h às 7h. */ baixinho: boolean;
  /** Pausa a cada tantos minutos. */ descanso: number; /** Minutos por dia, para cada criança. */ limite: number; /** Hora em que o jogo dorme (até as 5h). */ cama: number;
}
type Liga = Exclude<{ [K in keyof Opcoes]: Opcoes[K] extends boolean ? K : never }[keyof Opcoes], 'calma'>;
const CHAVE = 'capivara.opcoes';
export const GRAFICOS = ['grafico', 'sombras', 'imagem', 'pelos', 'anima'] as const;
export const DESCANSOS = [0, 15, 30, 60], LIMITES = [0, 30, 60, 120], CAMAS = [0, 20, 21, 22];
const menos = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const opcoes: Opcoes = { legenda: true, treme: true, grafico: -1, sombras: -1, imagem: -1, pelos: -1, anima: -1, calma: menos, letrona: false, canhoto: false, volante: '', acesa: false, baixinho: false, descanso: 30, limite: 0, cama: 0 };
/** Alguém já escolheu a pausa? Sem escolha vale a de fábrica; `Livre` só vale quando um adulto marcou. */
let escolheu = false;
const LIGAS: Liga[] = ['legenda', 'treme', 'letrona', 'canhoto', 'acesa', 'baixinho'];
try {
  const s = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Opcoes> & { leve?: boolean; escolheu?: boolean };
  for (const k of LIGAS) if (typeof s[k] === 'boolean') opcoes[k] = s[k];
  for (const k of GRAFICOS) if ([-1, 0, 1, 2].includes(s[k] ?? 9)) opcoes[k] = s[k]!;
  if (s.volante && ['dedo', 'setas', 'inclina'].includes(s.volante)) opcoes.volante = s.volante;
  // antes havia duas chaves soltas: "Imagem leve" e "Menos movimento"
  if (s.grafico === undefined) { if (s.leve) opcoes.grafico = 0; if (s.calma) opcoes.anima = 0; }
  // antes a pausa vinha desligada de fábrica e o zero era guardado junto com qualquer outro ajuste: esse zero ninguém escolheu
  escolheu = s.escolheu ?? !!s.descanso;
  for (const [k, l] of [['descanso', DESCANSOS], ['limite', LIMITES], ['cama', CAMAS]] as const) if (l.includes(s[k] ?? -1) && (k !== 'descanso' || escolheu)) opcoes[k] = s[k]!;
} catch { /* usa o padrão */ }
let trava: { release(): Promise<void> } | null = null;
/** Segura a tela acesa enquanto o jogo está aberto (o aparelho solta sozinho quando o jogo sai da frente). */
async function acende(): Promise<void> {
  try {
    if (opcoes.acesa && !document.hidden) trava = await (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<typeof trava> } }).wakeLock?.request('screen') ?? null;
    else if (trava) { await trava.release(); trava = null; }
  } catch { /* o aparelho não deixa, ou a bateria está no fim */ }
}
const aplica = () => {
  const a = opcoes.anima >= 0 ? opcoes.anima : opcoes.grafico;
  (opcoes as { calma: boolean }).calma = a === 0 || (a < 0 && menos);
  const c = document.body.classList;
  c.toggle('semlegenda', !opcoes.legenda); c.toggle('letrona', opcoes.letrona); c.toggle('canhoto', opcoes.canhoto); c.toggle('calminha', opcoes.calma);
  void acende();
};
aplica();
document.addEventListener('visibilitychange', () => { if (!document.hidden && opcoes.acesa) void acende(); });
export function mudaOpcao<K extends keyof Opcoes>(k: K, v: Opcoes[K]): void {
  opcoes[k] = v;
  if (k === 'descanso') escolheu = true;
  aplica();
  try { localStorage.setItem(CHAVE, JSON.stringify({ ...opcoes, escolheu })); } catch { /* navegação privada */ }
}
/** Quanto do volume usar agora: à noite, a metade. */
export const abafa = (h = new Date().getHours()): number => (opcoes.baixinho && (h >= 20 || h < 7) ? 0.5 : 1);
/** Tremidinha curta no celular (o iPhone não deixa, aí não acontece nada). */
export const treme = (ms = 12): void => { if (opcoes.treme) try { navigator.vibrate?.(ms); } catch { /* sem suporte */ } };

/* ---------- tempo de tela ---------- */
export type Motivo = 'descanso' | 'limite' | 'cama';
/** Quanto já brincou desde o último descanso. Fica guardado: fechar e abrir o jogo não zera; meia hora parado, sim. */
const TEMPO = 'capivara.tempo';
const PAUSA = 30 * 60e3;
let brincou = 0, gravado = 0;
try {
  const t = JSON.parse(localStorage.getItem(TEMPO) ?? 'null') as { s: number; quando: number } | null;
  if (t && Number.isFinite(t.s) && Math.abs(Date.now() - t.quando) < PAUSA) brincou = gravado = Math.max(0, t.s);
} catch { /* começa do zero */ }
const anota = () => { gravado = brincou; try { localStorage.setItem(TEMPO, JSON.stringify({ s: Math.round(brincou), quando: Date.now() })); } catch { /* navegação privada */ } };
export const zeraTempo = (): void => { brincou = 0; anota(); };

/** O adulto liberou mais um pouco: vale só para a noite de hoje e para o limite de hoje. */
const LIBERA = 'capivara.libera';
const MAIS = 30 * 60;
const lerLibera = (): { dia: string; extra: number; ate: number } => {
  const dia = new Date().toDateString();
  try { const l = JSON.parse(localStorage.getItem(LIBERA) ?? 'null') as { dia: string; extra: number; ate: number } | null; if (l && Number.isFinite(l.ate) && Number.isFinite(l.extra)) return { dia, extra: l.dia === dia ? l.extra : 0, ate: Math.min(l.ate, Date.now() + MAIS * 1000) }; } catch { /* nada liberado */ }
  return { dia, extra: 0, ate: 0 };
};
/** Libera mais meia hora (ou começa a contar de novo, no descanso). `hoje`: segundos já jogados hoje. */
export function libera(m: Motivo, hoje: number): void {
  if (m === 'descanso') { zeraTempo(); return; }
  const l = lerLibera();
  if (m === 'limite') l.extra = Math.max(0, hoje - opcoes.limite * 60) + MAIS; else l.ate = Date.now() + MAIS * 1000;
  try { localStorage.setItem(LIBERA, JSON.stringify(l)); } catch { /* navegação privada */ }
  olha = 0;
}
let olha = 0, passou: Motivo | '' = '', visto = Date.now();
/** Conta o tempo de jogo; devolve o motivo quando chega a hora de parar. `hoje`: segundos já jogados hoje por esta criança. `parado`: a despedida está na tela. */
export function contaTempo(dt: number, hoje: () => number, parado: boolean): Motivo | '' {
  // meia hora longe, com o jogo aberto atrás ou na despedida, também é descanso: ela volta sem precisar chamar o adulto
  if (Date.now() - visto > PAUSA) zeraTempo();
  if (!parado || !brincou) visto = Date.now();
  if (opcoes.descanso) { if (!parado) brincou += dt; if (brincou - gravado > 10) anota(); if (brincou >= opcoes.descanso * 60) return 'descanso'; } else brincou = 0;
  if (!opcoes.limite && !opcoes.cama) return '';
  // o relógio e o limite do dia são olhados de cinco em cinco segundos
  if ((olha -= dt) <= 0) {
    olha = 5;
    const h = new Date().getHours(), l = lerLibera();
    passou = opcoes.cama && (h >= opcoes.cama || h < 5) && Date.now() > l.ate ? 'cama' : opcoes.limite && hoje() >= opcoes.limite * 60 + l.extra ? 'limite' : '';
  }
  return passou;
}
