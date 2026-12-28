/** As vinte Histórias do Vô Bento, na ordem em que a TV mostra. */
import { PRIMEIRAS } from './historias1';
import { SEGUNDAS } from './historias2';
import type { Episodio } from './filme';

export const EPISODIOS: Episodio[] = [...PRIMEIRAS, ...SEGUNDAS];
export const episodio = (id: string): Episodio | undefined => EPISODIOS.find((x) => x.id === id);
