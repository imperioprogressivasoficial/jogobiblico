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
const CHAVE = 'capivara.forca';
const TRES_DIAS = 3 * 864e5;

/** Primeiro palpite, pela placa de vídeo, memória e núcleos. Depois o jogo mede de verdade (ver `afere` no main). */
export function palpite(gl: WebGL2RenderingContext): Forca {
  const url = new URLSearchParams(location.search);
  if (url.has('forca')) return Math.min(2, Math.max(0, Number(url.get('forca')))) as Forca;
  if (url.has('teste')) return 2;
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as { f: Forca; quando: number } | null;
    if (g && [0, 1, 2].includes(g.f) && Date.now() - g.quando < TRES_DIAS) return g.f;
  } catch { /* sem memória */ }
  const dica = gl.getExtension('WEBGL_debug_renderer_info');
  const placa = String(gl.getParameter(dica ? dica.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const memoria = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const nucleos = navigator.hardwareConcurrency || 8;
  if (/Apple/i.test(placa)) return 2;
  if (memoria <= 2 || nucleos <= 4 || /SwiftShader|llvmpipe|PowerVR|Mali-(T|4|G3|G51|G52)|Adreno \(TM\) ([1-5]\d\d|6[01]\d)/i.test(placa)) return 0;
  if (memoria <= 4 || /Mali-G(57|68|610|615)|Adreno \(TM\) (6[2-4]\d|7[01]\d)/i.test(placa)) return 1;
  return 2;
}
export function lembra(f: Forca): void {
  try { localStorage.setItem(CHAVE, JSON.stringify({ f, quando: Date.now() })); } catch { /* sem memória */ }
}
