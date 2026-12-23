import davi from '../assets/cast/davi.webp?url';
import golias from '../assets/cast/golias.webp?url';
import samuel from '../assets/cast/samuel.webp?url';
import jesse from '../assets/cast/jesse.webp?url';
import saul from '../assets/cast/saul.webp?url';
import eliabe from '../assets/cast/eliabe.webp?url';

/**
 * Elenco da aventura de Davi: as artes aprovadas (estilo animação 3D), recortadas com fundo
 * transparente. Aparecem na abertura, no mapa da jornada, nas conversas e na vitória.
 */
export const CAST = { davi, golias, samuel, jesse, saul, eliabe } as const;
export type CastId = keyof typeof CAST;
