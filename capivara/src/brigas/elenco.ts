/** Os moradores da cidade no palco das brigas: a mesma pessoa da rua, com os mesmos comandos dos amigos de casa. */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Pose } from '../movimento';
import type { Vizinho } from '../palco';
import { Bicho, buscaPovo } from '../povo/bicho';
import { GENTE } from '../povo/gente';



class DaCidade {
  readonly raiz: THREE.Group;
  readonly topo = new THREE.Group();
  readonly assento = new THREE.Vector3();
  readonly tamanho = 1;
  readonly especie: string;
  private readonly cilios: THREE.Mesh[] = [];
  private jeito = '';
  private nome: '' | 'bravo' | 'aflito' = '';
  constructor(private readonly b: Bicho) {
    this.raiz = b.raiz;
    this.especie = b.raca;
    b.osso(1).add(this.topo);
    this.topo.position.set(0, 0.9, 0.03);
    // sobrancelhas: só aparecem quando está bravo ou preocupado
    const { x, y, z, tom } = b.olho, mat = new THREE.MeshStandardMaterial({ color: tom, roughness: 0.8 });
    for (const l of [1, -1]) {
      const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.1, 4, 8), mat);
      s.position.set(x * l, y + 0.16 - 1, z + 0.09); s.userData.l = l; s.visible = false;
      b.osso(1).add(s); this.cilios.push(s);
    }
  }
  get olhar(): THREE.Vector2 { return this.b.olhar; }
  get humor(): string { return this.jeito; }
  set humor(h: string) { this.jeito = h; this.b.feliz = h === 'feliz'; this.b.dorme = h === 'dormindo'; this.b.triste = h === 'triste'; }
  get careta(): '' | 'bravo' | 'aflito' { return this.nome; }
  set careta(c: '' | 'bravo' | 'aflito') {
    this.nome = this.b.careta = c;
    for (const s of this.cilios) { s.visible = !!c; s.rotation.z = (Math.PI / 2) + (c === 'bravo' ? 0.42 : -0.36) * s.userData.l; s.position.y = this.b.olho.y + (c === 'bravo' ? 0.145 : 0.175) - 1; }
  }
  /** Olhinhos fechados de carinho (abraco.ts). */ get fechaOlhos(): boolean { return this.b.dorme; } set fechaOlhos(q: boolean) { this.b.dorme = q || this.jeito === 'dormindo'; }
  get agindo(): boolean { return this.b.agindo; }
  get ocupada(): boolean { return this.b.fala > 0; }
  agir(a: Parameters<Bicho['agir']>[0]): void { this.b.agir(a); }
  falar(s: number): void { this.b.falar(s); }
  acenar(): void { this.b.acenar(); }
  pular(): void { this.b.pular(); }
  acariciar(): void { this.b.acariciar(); }
  freia(q = 1.3): void { this.b.freia(q); }
  osso(i: number): THREE.Object3D { return this.b.osso(i); }
  /** Pose da cena (braços, sentado) e o que some da memória. */ set pose(f: ((p: Pose) => void) | null) { this.b.jeito = f; }
  senta(q: number): void { this.b.senta = q; }
  dispose(): void { this.b.dispose(); }
  abrirBoca(): void { /* a boca dele abre sozinha quando fala */ }
  /** Mastiga: a boquinha mexe por um tempo. */ comer(): void { this.b.falar(0.9); }
  private reza = 0;
  orar(seg: number): void { this.reza = seg; this.b.reza = true; }
  pontoBoca(out: THREE.Vector3): THREE.Vector3 { return this.b.osso(1).localToWorld(out.set(0, 0.2, 0.68)); }
  pelagem(): void { /* o pelo da rua já vem no tamanho do aparelho */ }
  ajusta(): void { for (let i = 0; i < 6; i++) this.b.atualizar(0.05); }
  atualizar(dt: number, andando = 0, ritmo = 0): void { if (this.reza > 0 && (this.reza -= dt) <= 0) this.b.reza = false; this.b.atualizar(dt, andando, ritmo || 1.2); }
}

/** Um morador (ou ator da TV) com os mesmos comandos dos amigos de casa. */
export const emCena = (b: Bicho): Capivara => new DaCidade(b) as unknown as Capivara; // o palco só usa os comandos que os dois têm
const prontos = new Map<Vizinho, Promise<Capivara>>();
export function vizinho(v: Vizinho): Promise<Capivara> {
  let p = prontos.get(v);
  if (!p) {
    p = buscaPovo().then(() => {
      const g = GENTE.find((x) => x.id === v)!;
      const b = new Bicho(g.raca, g.cor, g.roupa, g.veste, g.tinge);
      b.cabeca = g.cabeca ?? 1;
      return emCena(b);
    });
    p.catch(() => prontos.delete(v));
    prontos.set(v, p);
  }
  return p;
}
