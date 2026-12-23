import davi from '../assets/cast/davi.webp?url';
import golias from '../assets/cast/golias.webp?url';
import samuel from '../assets/cast/samuel.webp?url';
import jesse from '../assets/cast/jesse.webp?url';
import saul from '../assets/cast/saul.webp?url';
import eliabe from '../assets/cast/eliabe.webp?url';
import vale from '../assets/scene/vale.webp?url';
import noite from '../assets/scene/noite.webp?url';
import pastagem from '../assets/scene/pastagem.webp?url';
import palacio from '../assets/scene/palacio.webp?url';
import acampamento from '../assets/scene/acampamento.webp?url';

/**
 * Elenco da aventura de Davi: as artes aprovadas (estilo animação 3D), recortadas com fundo
 * transparente. Aparecem na abertura, no mapa da jornada, nas conversas e na vitória.
 */
export const CAST = { davi, golias, samuel, jesse, saul, eliabe } as const;
export type CastId = keyof typeof CAST;

/** Cenários pintados (Google Flow), verticais, para abertura, menus e vitória de cada fase. */
export const SCENES = { vale, noite, pastagem, palacio, acampamento } as const;

/** Cenário de cada fase da aventura de Davi (usado na tela de vitória). */
export const STAGE_SCENE: Record<string, keyof typeof SCENES> = {
  'davi-1-pastor': 'pastagem',
  'davi-2-uncao': 'pastagem',
  'davi-3-harpa': 'palacio',
  'davi-4-recado': 'acampamento',
  'davi-5-armadura': 'acampamento',
  'davi-6-riacho': 'vale',
  'davi-golias': 'acampamento',
};
