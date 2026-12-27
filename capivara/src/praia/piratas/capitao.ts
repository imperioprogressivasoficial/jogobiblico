/** O Capitão Banana e o bando dele: três bichinhos fantasiados, mais atrapalhados do que bravos. */
import { Bicho, buscaPovo } from '../../povo/bicho';
import { faixa, lencoPescoco } from '../../povo/coisas';
import { chapeuPirata, tapaOlho } from './nau';

export interface Bando { capitao: Bicho; ajudantes: Bicho[] }
let bando: Promise<Bando> | null = null;
export function buscaBando(): Promise<Bando> {
  bando ??= buscaPovo().then(() => ({
    capitao: new Bicho('macaco', '', { jeito: 1, cor: 0xb8433a, barra: 0xf6c445 }, [chapeuPirata(0x4a2c5e, 0xf6c445), tapaOlho(), lencoPescoco(0xf6c445)]),
    ajudantes: [new Bicho('raposa', '', { jeito: 1, cor: 0x4f86a8, barra: 0xfdf0d4 }, [faixa(0xd8574a), lencoPescoco(0xd8574a)]), new Bicho('coelho', '', { jeito: 1, cor: 0xe3b04b, barra: 0xfdf0d4 }, [faixa(0x3f8f80), lencoPescoco(0x3f8f80)], 0xf3e3d0)],
  }));
  bando.catch(() => { bando = null; });
  return bando;
}
