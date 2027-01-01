/** O Leleco, que criou o Príncipe com carinho e viaja pelo multiverso na nave que ele mesmo fez. O corpo mora em `gente/`; as falas, em `povo.leleco_*`. */
import type { Capivara } from '../capivara';
import { buscaGente, comoBicho } from '../gente/ator';

/** O tamanho dele de pé na cabine: aparece do peito para cima. */
export const TAM_LELECO = 0.62;
export const buscaLeleco = async (): Promise<Capivara> => { const a = await buscaGente('leleco'); a.poe('armadura', false); a.voando = false; return comoBicho(a); };
