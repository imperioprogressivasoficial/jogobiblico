import { GRAFICOS, opcoes } from './opcoes';

/** Força do aparelho: escolhe a qualidade do desenho para o jogo correr liso em celular simples e ficar bonito em celular bom. */
export type Forca = 0 | 1 | 2;
export interface Perfil {
  /** Pontos desenhados por ponto da tela. */ nitidez: number;
  sombra: number;
  /** A sombra é refeita a cada tantos quadros. */ cada: number;
  /** Camadas de pelo dela e dos amigos. */ ela: number; amigos: number;
}
export const PERFIS: Record<Forca, Perfil> = {
  0: { nitidez: 1.1, sombra: 512, cada: 2, ela: 5, amigos: 3 },
  1: { nitidez: 1.5, sombra: 768, cada: 1, ela: 8, amigos: 5 },
  2: { nitidez: 2, sombra: 1024, cada: 1, ela: 15, amigos: 10 },
};
/** No "Alto" escolhido à mão o desenho passa do automático: mais pontos e sombra mais fina. */
const ALTO = { nitidez: 2.6, sombra: 2048 };
const escolhido = (k: 'sombras' | 'imagem' | 'pelos' | 'anima'): number => (opcoes[k] >= 0 ? opcoes[k] : opcoes.grafico);
/** O nível de cada ajuste: o que foi escolhido nos Gráficos ou, no automático, o que este aparelho aguenta. */
export const nivelDe = (k: 'sombras' | 'imagem' | 'pelos' | 'anima', f: Forca): Forca => (escolhido(k) >= 0 ? escolhido(k) : f) as Forca;
/** Alguém escolheu os gráficos: o jogo para de subir e descer sozinho. */
export const naMao = (): boolean => GRAFICOS.some((k) => opcoes[k] >= 0);
/** Como desenhar agora, juntando a força do aparelho com os Gráficos escolhidos. */
export function perfil(f: Forca): Perfil {
  const im = PERFIS[nivelDe('imagem', f)], so = PERFIS[nivelDe('sombras', f)], pe = PERFIS[nivelDe('pelos', f)];
  return { nitidez: escolhido('imagem') === 2 ? ALTO.nitidez : im.nitidez, sombra: escolhido('sombras') === 2 ? ALTO.sombra : so.sombra, cada: so.cada, ela: pe.ela, amigos: pe.amigos };
}
/** Brilhos, corações e confetes: menos no baixo, mais no alto. */
export const festanca = (n: number): number => Math.max(1, Math.round(n * [0.6, 1, 1][nivelDe('anima', 1)] * (escolhido('anima') === 2 ? 1.7 : 1)));
const CHAVE = 'capivara.forca2';
const TRES_DIAS = 3 * 864e5;
/** iPhone e iPad têm placa boa: se um dia ficaram lentos, foi calor ou bateria. No outro dia já começam bonitos de novo. */
const MACA = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
/** Nitidez no maior aperto: na tela do iPhone, menos que isto fica quadriculado. */
export const PISO = MACA ? 1 : 0.75;
/** O que este aparelho já mostrou que aguenta. aperto: o desenho mais leve de todos. vezes: quantas vezes já precisou descer. */
interface Lido { f: Forca; quando: number; aperto?: number; vezes?: number }
function lido(): Lido | null {
  try { const g = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Lido | null; return g && [0, 1, 2].includes(g.f) && g.quando > 0 ? g : null; } catch { return null; }
}
/** Cada descida dobra a espera até tentar subir de novo: 3, 6, 12, 24 e 48 dias. */
const vencido = (g: Lido): boolean => Date.now() - g.quando > (MACA ? 6 * 36e5 : TRES_DIAS * 2 ** Math.min(4, Math.max(0, (g.vezes ?? 0) - 1)));
export const apertoLembrado = (): number => { const g = lido(); return g && g.f === 0 && !vencido(g) ? Math.min(2, Math.max(0, g.aperto ?? 0)) : 0; };

/** Primeiro palpite, pela placa de vídeo, memória e núcleos. Depois o jogo mede de verdade (ver `afere` no main). */
export function palpite(gl: WebGL2RenderingContext): Forca {
  const url = new URLSearchParams(location.search);
  if (url.has('forca')) return Math.min(2, Math.max(0, Number(url.get('forca')))) as Forca;
  if (opcoes.grafico >= 0) return opcoes.grafico as Forca;
  if (url.has('teste')) return 2;
  const g = lido();
  if (g && !vencido(g)) return g.f;
  // já passou um tempo desde que ele desceu: tenta um degrau acima, não a escada inteira
  return g ? Math.min(g.f + 1, peloAparelho(gl)) as Forca : peloAparelho(gl);
}
/** Até onde este aparelho deveria chegar, pela placa. */
export function peloAparelho(gl: WebGL2RenderingContext): Forca {
  const dica = gl.getExtension('WEBGL_debug_renderer_info');
  const placa = String(gl.getParameter(dica ? dica.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const memoria = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const nucleos = navigator.hardwareConcurrency || 8;
  if (/Apple/i.test(placa)) return 2;
  if (memoria <= 2 || nucleos <= 4 || /SwiftShader|llvmpipe|PowerVR|Mali-(T|4|G3|G51|G52)|Adreno \(TM\) ([1-5]\d\d|6[01]\d)/i.test(placa)) return 0;
  if (memoria <= 4 || /Mali-G(57|68|610|615)|Adreno \(TM\) (6[2-4]\d|7[01]\d)/i.test(placa)) return 1;
  return 2;
}
export function lembra(f: Forca, aperto = 0): void {
  const a = lido();
  // nada mudou: a data fica a de quando ele desceu, senão quem brinca todo dia nunca mais tentaria subir
  if (a && a.f === f && (a.aperto ?? 0) >= aperto && !vencido(a)) return;
  const desceu = a && (f < a.f || (f === a.f && vencido(a)));
  try { localStorage.setItem(CHAVE, JSON.stringify({ f, aperto, vezes: (a?.vezes ?? 0) + (desceu ? 1 : 0), quando: Date.now() })); } catch { /* sem memória */ }
}
