/**
 * O Leleco, que criou o Príncipe com carinho e viaja pelo multiverso na nave que ele mesmo fez.
 * Este corpo é provisório e mora só neste arquivo. Para trocar o boneco, basta `buscaLeleco` devolver outro com o mesmo jeito de usar:
 * ele fica de pé na cabine (TAM_LELECO é a altura), aparece do peito para cima e a cena só pede `acenar`, `falar` e `humor`.
 * As falas ficam em `povo.leleco_*` e a voz em ferramentas/vozes-ref.
 */
import { emCena } from '../brigas/elenco';
import type { Capivara } from '../capivara';
import { Bicho, OSSO, buscaPovo, frenteDoBicho, type Peca } from '../povo/bicho';

export const TAM_LELECO = 0.53;
/** Óculos de piloto na testa, com a tira dando a volta na cabeça. */
const oculosDePiloto: Peca = { osso: OSSO.cabeca, faz: (o) => {
  o.em(0, 1.735, 0.0, () => o.cor(0x8a5a3c, 0.85, 'pano').aro(0.475, 0.036, 0, 0, 0, Math.PI / 2, 0, 0, Math.PI * 2, 34, 1.02, 0.98, 1.7), 0, 1, -0.14);
  for (const l of [1, -1]) o.em(0.165 * l, 1.79, 0.455, () => {
    o.cor(0x8a5a3c, 0.85, 'pano').tubo(0.155, 0.15, 0.05, 0, 0, -0.03, Math.PI / 2, 0, 0, 22).cor(0xe6b452, 0.32).aro(0.132, 0.028, 0, 0, 0.035, 0, 0, 0, Math.PI * 2, 26);
    o.cor(0x9fd8ec, 0.12, 'liso', 0.12).bola(0.118, 0, 0, 0.028, 1, 1, 0.34, 0, 0, 0, 18).cor(0xffffff, 0.3, 'liso', 0.55).bola(0.026, -0.042, 0.048, 0.064, 1.3, 0.8, 0.3, 0, 0, 0.6, 8);
  }, 0.3 * l, 1, -0.5);
  o.cor(0xe6b452, 0.32).capsula(0.02, 0.05, 0, 1.79, 0.5, 0, 0, Math.PI / 2);
} };
/** Gravatinha, a abertura do jaleco com botões e o bolso com lápis e chave. */
const jaleco = (pele: (x: number, y: number) => number): Peca => ({ osso: OSSO.peito, faz: (o) => {
  const Z = (x: number, y: number) => pele(x, y) + 0.016;
  o.cor(0xe58a7a, 0.7, 'pano'); for (const l of [1, -1]) o.bola(0.1, 0.105 * l, 0.92, 0.475, 1, 0.72, 0.4, 0, 0.2 * l, 0.25 * l, 12);
  o.bola(0.045, 0, 0.92, 0.5, 1, 1, 0.8, 0, 0, 0, 10);
  o.cor(0xc9bfae, 0.9, 'pano').fio([0.84, 0.72, 0.6, 0.48, 0.36, 0.25].map((y): [number, number, number] => [0.05, y, Z(0.05, y)]), 0.009, 18);
  for (const y of [0.74, 0.58, 0.42]) o.cor(0xe6b452, 0.35).bola(0.032, -0.005, y, Z(0, y) + 0.004, 1, 1, 0.45, 0, 0, 0, 12);
  const x = 0.235, y = 0.63, z = Z(x, y), vira = Math.atan2(Z(x + 0.06, y) - Z(x - 0.06, y), 0.12);
  o.em(x, y, z, () => { o.cor(0xe6ddcc, 0.9, 'pano').cubo(0.17, 0.15, 0.022, 0, -0.075, 0, 0, 0, 0, 0.011).cor(0xc9bfae, 0.9, 'pano').cubo(0.18, 0.028, 0.03, 0, 0.058, 0, 0, 0, 0, 0.012);
    o.cor(0xf0b95a, 0.6).barra([-0.038, 0.04, 0], [-0.042, 0.15, 0.004], 0.013).cor(0xe58a7a, 0.6).bola(0.016, -0.0425, 0.158, 0.004, 1, 1, 1, 0, 0, 0, 8).cor(0xaab4bd, 0.35).barra([0.032, 0.04, 0], [0.034, 0.12, 0.002], 0.01).aro(0.022, 0.008, 0.034, 0.142, 0.002, 0, 0, -0.9, 5, 12); }, -vira);
} });

let pronto: Promise<Capivara> | null = null;
export function buscaLeleco(): Promise<Capivara> {
  pronto ??= buscaPovo().then(() => { const b = new Bicho('raposa', 'guaxinim', { jeito: 1, cor: 0xf4efe4, barra: 0xd9d0c0, manga: 0.47, pe: 0.17 }, [oculosDePiloto, jaleco(frenteDoBicho('raposa'))]); b.cabeca = 1.05; return emCena(b); });
  pronto.catch(() => { pronto = null; });
  return pronto;
}
