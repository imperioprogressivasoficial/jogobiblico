/** Papéis de parede e pisos da casinha. As imagens (public/arte/papel) saem de ferramentas/papeis.ts e se repetem sem emenda. */
import * as THREE from 'three';

export interface Papel { id: string; nome: string; preco: number; /** tamanho do ladrilho no mundo */ lado: number }
export const PAPEIS: Papel[] = [
  { id: 't_creme', nome: 'Creme', preco: 0, lado: 2.4 }, { id: 't_pessego', nome: 'Pêssego', preco: 0, lado: 2.4 }, { id: 't_rosa', nome: 'Rosa', preco: 0, lado: 2.4 },
  { id: 't_coral', nome: 'Coral', preco: 0, lado: 2.4 }, { id: 't_sol', nome: 'Sol', preco: 0, lado: 2.4 }, { id: 't_menta', nome: 'Menta', preco: 0, lado: 2.4 },
  { id: 't_mato', nome: 'Mato', preco: 0, lado: 2.4 }, { id: 't_ceu', nome: 'Céu', preco: 0, lado: 2.4 }, { id: 't_azul', nome: 'Azul', preco: 0, lado: 2.4 },
  { id: 't_lilas', nome: 'Lilás', preco: 0, lado: 2.4 }, { id: 'listras', nome: 'Listras', preco: 0, lado: 1.1 }, { id: 'poa', nome: 'Bolinhas', preco: 0, lado: 1.5 },
  { id: 'xadrez', nome: 'Xadrez', preco: 30, lado: 1.2 }, { id: 'coracoes', nome: 'Corações', preco: 40, lado: 1.6 }, { id: 'estrelas', nome: 'Estrelas', preco: 40, lado: 1.8 },
  { id: 'flores', nome: 'Florzinhas', preco: 50, lado: 1.7 }, { id: 'folhas', nome: 'Folhas', preco: 50, lado: 1.6 }, { id: 'nuvens', nome: 'Nuvens', preco: 50, lado: 2.4 },
  { id: 'escamas', nome: 'Ondinhas', preco: 60, lado: 1.7 }, { id: 'lambri', nome: 'Madeira branca', preco: 60, lado: 1.6 }, { id: 'chale', nome: 'Chalé', preco: 70, lado: 1.8 },
  { id: 'tijolinho', nome: 'Tijolinho', preco: 70, lado: 1.8 }, { id: 'tijolobranco', nome: 'Tijolo branco', preco: 70, lado: 1.8 }, { id: 'metro', nome: 'Azulejo', preco: 80, lado: 1.5 },
  { id: 'pedra', nome: 'Castelo', preco: 90, lado: 2.2 }, { id: 'almofada', nome: 'Almofadinha', preco: 100, lado: 1.8 },
];
export const PISOS: Papel[] = [
  { id: 'tabua', nome: 'Tábua clara', preco: 0, lado: 2.6 }, { id: 'mel', nome: 'Tábua mel', preco: 0, lado: 2.6 }, { id: 'lajota', nome: 'Lajota', preco: 0, lado: 2 },
  { id: 'dama', nome: 'Xadrez', preco: 30, lado: 2.2 }, { id: 'chocolate', nome: 'Chocolate', preco: 40, lado: 2.6 }, { id: 'cinza', nome: 'Madeira cinza', preco: 40, lado: 2.6 },
  { id: 'carpeteazul', nome: 'Carpete azul', preco: 40, lado: 1.6 }, { id: 'carpeterosa', nome: 'Carpete rosa', preco: 40, lado: 1.6 }, { id: 'espinha', nome: 'Zigue-zague', preco: 60, lado: 2.6 },
  { id: 'tijolo', nome: 'Tijolo', preco: 60, lado: 2 }, { id: 'tatame', nome: 'Palhinha', preco: 60, lado: 2 }, { id: 'grama', nome: 'Graminha', preco: 70, lado: 1.6 },
  { id: 'ladrilho', nome: 'Ladrilho', preco: 80, lado: 2.4 }, { id: 'granilite', nome: 'Pedrinhas', preco: 80, lado: 2.2 }, { id: 'marmore', nome: 'Mármore', preco: 90, lado: 3.2 },
  { id: 'seixos', nome: 'Seixos', preco: 90, lado: 2.2 },
];
export const papel = (id: string | undefined) => PAPEIS.find((p) => p.id === id);
export const piso = (id: string | undefined) => PISOS.find((p) => p.id === id);
export const figura = (p: Papel) => `./arte/papel/${p.id}.webp`;

const imagens = new Map<string, Promise<HTMLImageElement>>();
const imagem = (p: Papel) => {
  let i = imagens.get(p.id);
  if (!i) {
    i = new Promise<HTMLImageElement>((ok, falhou) => { const m = new Image(); m.onload = () => ok(m); m.onerror = falhou; m.src = figura(p); });
    i.catch(() => imagens.delete(p.id)); // sem internet: tenta de novo na próxima
    imagens.set(p.id, i);
  }
  return i;
};
const prontas = new Map<string, THREE.Texture>();
/** Textura para um plano de w por h (em medidas do mundo), quando a imagem chegar. */
export async function textura(p: Papel, w: number, h: number): Promise<THREE.Texture> {
  const ch = `${p.id}|${w}|${h}`;
  const m = await imagem(p);
  let t = prontas.get(ch);
  if (!t) {
    const irma = [...prontas].find(([k]) => k.startsWith(`${p.id}|`))?.[1];
    t = irma ? irma.clone() : new THREE.Texture(m); // a mesma imagem sobe uma vez só para a placa
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.repeat.set(w / p.lado, h / p.lado);
    t.needsUpdate = true;
    prontas.set(ch, t);
  }
  return t;
}
