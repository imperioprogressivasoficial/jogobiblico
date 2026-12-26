import type { Parte } from './dados';

/** As roupas lendárias do Passe da Capivara, na ordem em que chegam: uma a cada três dias de visita, sem sorteio. */
export interface Lenda { roupa: string; parte: Parte; forma: string; nome: string; frase: string; ref: string }
export const LENDAS: Lenda[] = [
  { roupa: 'lenda_juba', parte: 'cabeca', forma: 'juba', nome: 'Juba do Leão', frase: 'Os leões ficaram mansinhos perto de Daniel.', ref: 'Daniel 6' },
  { roupa: 'lenda_sandalias', parte: 'pes', forma: 'paz', nome: 'Sandálias da Paz', frase: 'Pés que levam a paz por onde passam.', ref: 'Efésios 6:15' },
  { roupa: 'lenda_tunica', parte: 'corpo', forma: 'jose', nome: 'Túnica de José', frase: 'O pai de José fez uma túnica de muitas cores.', ref: 'Gênesis 37:3' },
  { roupa: 'lenda_colar', parte: 'pescoco', forma: 'promessa', nome: 'Colar do Arco-íris', frase: 'Deus cumpre o que promete.', ref: 'Gênesis 9:13' },
  { roupa: 'lenda_escudo', parte: 'costas', forma: 'escudo', nome: 'Escudo da Fé', frase: 'A fé protege o coração.', ref: 'Efésios 6:16' },
  { roupa: 'lenda_coroa', parte: 'cabeca', forma: 'ester', nome: 'Coroa de Ester', frase: 'Ester teve coragem e salvou seu povo.', ref: 'Ester 4' },
  { roupa: 'lenda_manto', parte: 'costas', forma: 'estrelado', nome: 'Manto das Estrelas', frase: 'Deus chama cada estrela pelo nome.', ref: 'Salmo 147:4' },
  { roupa: 'lenda_capacete', parte: 'cabeca', forma: 'salvacao', nome: 'Capacete da Salvação', frase: 'Para guardar bons pensamentos.', ref: 'Efésios 6:17' },
  { roupa: 'lenda_couraca', parte: 'corpo', forma: 'couraca', nome: 'Couraça da Justiça', frase: 'Fazer o que é certo deixa a gente forte.', ref: 'Efésios 6:14' },
  { roupa: 'lenda_asas', parte: 'costas', forma: 'luz', nome: 'Asas de Luz', frase: 'Deus cuida de mim debaixo das suas asas.', ref: 'Salmo 91:4' },
];
