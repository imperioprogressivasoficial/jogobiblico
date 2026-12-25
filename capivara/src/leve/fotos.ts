/** As figuras dos itens (comidas, carrinhos, brinquedos…) vêm prontas de public/fotos.
 *  Antes o jogo fotografava uma por uma toda vez que abria: era mais da metade do trabalho da abertura.
 *  Mudou ou criou um item? `node testes/fotos.cjs grava` tira todas de novo; `confere` diz se alguma ficou velha. */
import LISTA from './fotos-prontas.json';

export const fotosProntas = (): Record<string, string> => Object.fromEntries(LISTA.map((id) => [id, `./fotos/${id}.webp`]));

/** Com a criança já jogando, vai trazendo as figuras com calma, para as passagens entre os lugares não esperarem por elas. */
export function adianta(): void {
  const l = [...LISTA], descansa = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
  const traz = () => {
    const id = l.shift();
    if (!id) return;
    const i = new Image();
    i.fetchPriority = 'low';
    i.onload = i.onerror = () => descansa(traz);
    i.src = `./fotos/${id}.webp`;
  };
  descansa(traz);
}
