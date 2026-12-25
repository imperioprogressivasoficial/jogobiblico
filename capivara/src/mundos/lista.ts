/** Os mundos que a criança escolhe no painel dos temas. */
export type Mundo = 'arca' | 'espaco' | 'mar' | 'neve';
export const MUNDOS: { id: Mundo; nome: string; diz: string }[] = [
  { id: 'arca', nome: 'Arca de Noé', diz: 'Com arco-íris' }, { id: 'mar', nome: 'Fundo do mar', diz: 'Peixinhos e corais' },
  { id: 'espaco', nome: 'Espaço', diz: 'Planetas e foguete' }, { id: 'neve', nome: 'Neve', diz: 'Flocos e pinguim' },
];
export const eMundo = (id: string): id is Mundo => MUNDOS.some((m) => m.id === id);
