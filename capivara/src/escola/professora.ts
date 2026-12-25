/** A Professora Lili dentro da escola: a mesma da rua (povo/gente.ts), ao lado do quadro, com o livro no braço. */
import * as THREE from 'three';
import { buscaPovo } from '../povo/bicho';
import { GENTE } from '../povo/gente';
import { Vizinho } from '../povo/povo';

/** Onde ela fica na sala (em cima do tablado, para aparecer atrás da turma), para onde olha e o tamanho perto da capibara. */
const LUGAR = new THREE.Vector3(1, 0.4, -1.08), VIRA = -0.3, TAMANHO = 0.88;
export function professora(sala: THREE.Object3D) {
  let ela: Vizinho | null = null;
  const nasceu = buscaPovo().then(() => {
    const m = GENTE.find((x) => x.id === 'lili')!;
    ela = new Vizinho({ ...m, tam: TAMANHO, tarde: { onde: [0, 0, VIRA], faz: 'le' } }, 'tarde');
    ela.lar.copy(LUGAR);
    ela.b.raiz.position.copy(LUGAR);
    const tablado = new THREE.Mesh(new THREE.BoxGeometry(1.1, LUGAR.y, 0.8), new THREE.MeshStandardMaterial({ color: 0x9a5a2c, roughness: 0.75 }));
    tablado.position.set(LUGAR.x, LUGAR.y / 2, LUGAR.z);
    tablado.receiveShadow = true;
    sala.add(tablado, ela.b.raiz);
  }).catch(() => { /* sem sinal: a aula acontece sem ela na sala */ });
  return {
    nasceu,
    passo(dt: number, capi: THREE.Vector3): void { ela?.passo(dt, capi, undefined); },
    /** Vira, acena e fala por tantos segundos. */ recebe(seg: number): void { ela?.atende(seg); },
    get aqui(): boolean { return !!ela; },
  };
}
