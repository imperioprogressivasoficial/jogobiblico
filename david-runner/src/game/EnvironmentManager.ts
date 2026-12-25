import * as THREE from 'three';
import type { MapTheme } from '../data/maps';
import { ROAD_HALF_WIDTH, SEGMENT_LENGTH } from './config';
import { GeoBuilder } from './models/geo';
import { Materials } from './models/materials';
import { SIDE_FACTORIES, buntingGeometry } from './models/scenery';
import { Atmosphere } from './Atmosphere';
import { makeRoadTexture, makeSideTexture } from './textures';
import { Rng } from './rng';
import { buildVerge } from './scenery/verge';
import { KIT_FAR, KIT_GROUND, KIT_NEAR, buildPatch, loadNatureKit, natureKitReady, natureMaterial, updateWind, type KitChoice, type KitPiece, type Placement } from './scenery/natureKit';
import { LobbySet } from './scenery/lobbySet';
import { Sheep } from './models/Sheep';

interface Slot {
  mesh: THREE.Mesh | null;
  id: string | null;
}

interface Segment {
  group: THREE.Group;
  slots: Slot[];
  bunting: THREE.Mesh | null;
  verge: THREE.Mesh | null;
  /** Ovelhas pastando na beira deste trecho. */
  flock: Sheep[];
  /** Pacote profissional de natureza: árvores e pedras da beira (com sombra) e o resto (sem sombra). */
  kitNear: THREE.Mesh;
  kitRest: THREE.Mesh;
  /** Capim, flores e pedrinhas: só nos trechos perto da câmera (ao longe ninguém vê). */
  kitGround: THREE.Mesh;
}

const EMPTY = new THREE.BufferGeometry();
const SEGMENTS_AHEAD = 7;
const SEGMENTS_BEHIND = 2;
const SEGMENT_COUNT = SEGMENTS_AHEAD + SEGMENTS_BEHIND;
/** Canteiros de natureza prontos; cada trecho sorteia um (e às vezes gira 180°). */
const PATCHES = 5;
/** Até quantos metros à frente o capim e as flores são desenhados. */
const GROUND_VIEW = { alta: 85, media: 85, baixa: 45 };
/** Ovelhas do cenário (o total nunca passa disto) e até onde elas aparecem. */
const FLOCK_SIZE = 7;
const FLOCK_VIEW = 70;
/** Posições (z local) e lados dos props laterais em cada segmento. */
const SLOT_LAYOUT: { side: -1 | 1; z: number; far?: boolean }[] = [
  { side: -1, z: -6 },
  { side: -1, z: 6 },
  { side: 1, z: -6 },
  { side: 1, z: 6 },
  // segunda fileira, mais afastada e maior: dá profundidade entre a rua e o horizonte
  { side: -1, z: 0, far: true },
  { side: 1, z: 0, far: true },
];

/**
 * Cenário: céu, luzes, neblina, chão em segmentos reciclados, construções
 * laterais (com pool de malhas), decoração e horizonte distante.
 */
export class EnvironmentManager {
  readonly root = new THREE.Group();
  /** Céu, luzes, neblina e horizonte. */
  readonly atmosphere: Atmosphere;
  private segments: Segment[] = [];
  private theme: MapTheme | null = null;
  private propGeos = new Map<string, THREE.BufferGeometry>();
  private propPool = new Map<string, THREE.Mesh[]>();
  private propWeights: { id: string; weight: number }[] = [];
  private spareSheep: Sheep[] = [];
  private buntingGeo: THREE.BufferGeometry | null = null;
  private buntingPool: THREE.Mesh[] = [];
  private roadGeo: THREE.BufferGeometry;
  private sideGeo: THREE.BufferGeometry;
  private curbGeo: THREE.BufferGeometry | null = null;
  private vergeGeos: THREE.BufferGeometry[] = [];
  private roadMat = new THREE.MeshLambertMaterial();
  private sideMat = new THREE.MeshLambertMaterial();
  private rng = new Rng(2024);
  /** Canteiros prontos (malhas já juntadas): reciclar um trecho é só trocar de malha. */
  private patches: { near: THREE.BufferGeometry; rest: THREE.BufferGeometry; ground: THREE.BufferGeometry }[] = [];
  /** Cenário montado à mão em volta do Davi no lobby e na abertura. */
  private lobby = new LobbySet();
  private lobbyOn = false;
  private groundView = GROUND_VIEW.alta;

  constructor(scene: THREE.Scene) {
    scene.add(this.root);
    this.atmosphere = new Atmosphere(scene);
    this.spareSheep = Array.from({ length: FLOCK_SIZE }, () => new Sheep());
    // pacote de natureza: quando chegar, redecora os mapas de campo
    this.root.add(this.lobby.root);
    loadNatureKit().then(() => {
      if (!natureKitReady()) return;
      this.patches = Array.from({ length: PATCHES }, () => this.buildKitPatch());
      this.lobby.build();
      this.refreshLobby();
      if (this.useKit()) for (const seg of this.segments) this.decorate(seg);
    });

    this.roadGeo = new THREE.PlaneGeometry(ROAD_HALF_WIDTH * 2, SEGMENT_LENGTH);
    this.roadGeo.rotateX(-Math.PI / 2);
    // laterais: duas faixas largas fora da estrada
    const sideW = 70;
    const l = new THREE.PlaneGeometry(sideW, SEGMENT_LENGTH);
    l.rotateX(-Math.PI / 2);
    l.translate(-(ROAD_HALF_WIDTH + sideW / 2), -0.02, 0);
    const r = l.clone();
    r.translate(2 * (ROAD_HALF_WIDTH + sideW / 2), 0, 0);
    const uvScale = (g: THREE.BufferGeometry) => {
      const uv = g.getAttribute('uv') as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2);
    };
    uvScale(l);
    uvScale(r);
    this.sideGeo = mergeTwo(l, r);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const group = new THREE.Group();
      group.position.z = SEGMENTS_BEHIND * SEGMENT_LENGTH - i * SEGMENT_LENGTH;
      const road = new THREE.Mesh(this.roadGeo, this.roadMat);
      road.receiveShadow = true;
      const side = new THREE.Mesh(this.sideGeo, this.sideMat);
      side.receiveShadow = true;
      group.add(road, side);
      this.root.add(group);
      const kitNear = new THREE.Mesh(EMPTY, natureMaterial);
      const kitRest = new THREE.Mesh(EMPTY, natureMaterial);
      kitNear.castShadow = true;
      kitNear.receiveShadow = true;
      const kitGround = new THREE.Mesh(EMPTY, natureMaterial);
      kitNear.visible = kitRest.visible = kitGround.visible = false;
      group.add(kitNear, kitRest, kitGround);
      this.segments.push({ group, slots: SLOT_LAYOUT.map(() => ({ mesh: null, id: null })), bunting: null, verge: null, flock: [], kitNear, kitRest, kitGround });
    }
  }

  setTheme(theme: MapTheme): void {
    this.theme = theme;
    this.atmosphere.setTheme(theme);

    // texturas
    this.roadMat.map?.dispose();
    this.sideMat.map?.dispose();
    this.roadMat.map = makeRoadTexture(theme.road);
    this.roadMat.needsUpdate = true;
    this.sideMat.map = makeSideTexture(theme.side);
    this.sideMat.needsUpdate = true;

    // meio-fio
    this.curbGeo?.dispose();
    const cb = new GeoBuilder(0.08);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        cb.box(0.55, 0.22, SEGMENT_LENGTH / 8 - 0.06, k % 2 ? theme.curb : theme.palette.stoneLight, {
          pos: [s * (ROAD_HALF_WIDTH + 0.27), 0.1, -SEGMENT_LENGTH / 2 + (k + 0.5) * (SEGMENT_LENGTH / 8)],
        });
      }
    }
    this.curbGeo = cb.build();

    // beira da pista (duas variações, alternadas)
    for (const g of this.vergeGeos) g.dispose();
    this.vergeGeos = [0, 1].map((v) => buildVerge(theme.verge, theme.palette, v));

    // props laterais
    for (const seg of this.segments) {
      for (const slot of seg.slots) {
        if (slot.mesh) slot.mesh.removeFromParent();
        slot.mesh = null;
        slot.id = null;
      }
      if (seg.bunting) seg.bunting.removeFromParent();
      seg.bunting = null;
      const curb = seg.group.children.find((c) => c.userData.curb) as THREE.Mesh | undefined;
      if (curb) curb.removeFromParent();
      const m = new THREE.Mesh(this.curbGeo, Materials.prop);
      m.userData.curb = true;
      m.receiveShadow = true;
      seg.group.add(m);
      if (seg.verge) seg.verge.removeFromParent();
      seg.verge = new THREE.Mesh(this.vergeGeos[0], Materials.prop);
      seg.verge.receiveShadow = true;
      seg.verge.castShadow = true;
      seg.group.add(seg.verge);
    }
    for (const g of this.propGeos.values()) g.dispose();
    this.propGeos.clear();
    this.propPool.clear();
    this.buntingGeo?.dispose();
    this.buntingPool = [];
    this.buntingGeo = theme.bunting ? buntingGeometry(theme.palette) : null;
    this.propWeights = theme.sideProps.filter((p) => SIDE_FACTORIES[p.id]);
    for (const p of this.propWeights) this.propGeos.set(p.id, SIDE_FACTORIES[p.id](theme.palette));

    for (const seg of this.segments) this.decorate(seg);
    this.refreshLobby();
  }

  /** Mapas de campo aberto usam o pacote profissional no lugar das árvores feitas em código. */
  private useKit(): boolean {
    return !!this.theme && natureKitReady() && (this.theme.verge === 'campo' || this.theme.backdrop === 'vale');
  }

  private pickKit(list: KitChoice[]): { id: KitPiece; s: number } {
    let total = 0;
    for (const p of list) total += p.w;
    let r = this.rng.next() * total;
    for (const p of list) {
      r -= p.w;
      if (r <= 0) return { id: p.id, s: this.rng.range(p.s[0], p.s[1]) };
    }
    return { id: list[0].id, s: list[0].s[0] };
  }

  /** Natureza profissional: árvores e arbustos na beira, mata ao fundo, capim e flores no gramado. */
  private buildKitPatch(): { near: THREE.BufferGeometry; rest: THREE.BufferGeometry; ground: THREE.BufferGeometry } {
    const L = SEGMENT_LENGTH;
    const near: Placement[] = [];
    const rest: Placement[] = [];
    const ground: Placement[] = [];
    const put = (list: Placement[], id: KitPiece, x: number, z: number, s: number) => list.push({ id, x, z, s, ry: this.rng.range(0, Math.PI * 2) });
    for (const side of [-1, 1]) {
      // beira (perto da estrada)
      for (let k = 0; k < 3; k++) {
        const p = this.pickKit(KIT_NEAR);
        const z = -L / 2 + (k + 0.5) * (L / 3) + this.rng.range(-2, 2);
        put(near, p.id, side * (ROAD_HALF_WIDTH + 3.4 + this.rng.range(0, 2.2)), z, p.s);
      }
      // mata ao fundo (duas fileiras: bosque e colina)
      for (let k = 0; k < 7; k++) {
        const p = this.pickKit(KIT_FAR);
        const z = -L / 2 + (k + 0.5) * (L / 7) + this.rng.range(-2, 2);
        const deep = k % 2 ? 19 : 9;
        put(rest, p.id, side * (ROAD_HALF_WIDTH + deep + this.rng.range(0, 9)), z, p.s * (k % 2 ? 1.25 : 1));
      }
      // beira da trilha: tufos de capim e pedrinhas no lugar do meio-fio
      for (let k = 0; k < 14; k++) {
        const z = -L / 2 + (k + 0.5) * (L / 14) + this.rng.range(-0.6, 0.6);
        const x = side * (ROAD_HALF_WIDTH + this.rng.range(0.05, 0.6));
        if (this.rng.chance(0.25)) put(ground, 'pebble', x, z, this.rng.range(0.8, 1.4));
        else put(ground, this.rng.chance(0.6) ? 'grass_a' : 'clover', x, z, this.rng.range(0.24, 0.42));
      }
      // capim, flores e samambaias
      for (let k = 0; k < 12; k++) {
        const id = this.rng.pick(KIT_GROUND);
        put(ground, id, side * (ROAD_HALF_WIDTH + 1.2 + this.rng.range(0, 7.5)), this.rng.range(-L / 2, L / 2), this.rng.range(0.4, 0.7));
      }
    }
    return { near: buildPatch(near), rest: buildPatch(rest), ground: buildPatch(ground) };
  }

  /** Liga o cenário do lobby (só no mapa do campo); os trechos em volta do Davi saem da frente. */
  setLobby(on: boolean): void {
    this.lobbyOn = on;
    if (on) {
      // realinha os trechos para o lobby ser sempre igual, venha de onde vier
      this.segments.forEach((seg, i) => {
        seg.group.position.z = SEGMENTS_BEHIND * SEGMENT_LENGTH - i * SEGMENT_LENGTH;
      });
    }
    this.refreshLobby();
  }

  private refreshLobby(): void {
    const on = this.lobbyOn && this.useKit();
    this.lobby.root.visible = on;
    this.atmosphere.setLobbyLight(on);
    for (const seg of this.segments) seg.group.visible = !on;
  }

  private pickProp(): string {
    let total = 0;
    for (const p of this.propWeights) total += p.weight;
    let r = this.rng.next() * total;
    for (const p of this.propWeights) {
      r -= p.weight;
      if (r <= 0) return p.id;
    }
    return this.propWeights[0].id;
  }

  private acquireProp(id: string): THREE.Mesh {
    const pool = this.propPool.get(id);
    const m = pool?.pop();
    if (m) return m;
    const mesh = new THREE.Mesh(this.propGeos.get(id)!, Materials.prop);
    mesh.userData.propId = id;
    mesh.matrixAutoUpdate = false;
    return mesh;
  }

  private releaseProp(m: THREE.Mesh): void {
    m.removeFromParent();
    const id = m.userData.propId as string;
    if (!this.propPool.has(id)) this.propPool.set(id, []);
    this.propPool.get(id)!.push(m);
  }

  private decorate(seg: Segment): void {
    if (!this.theme) return;
    const kit = this.useKit();
    seg.kitNear.visible = seg.kitRest.visible = kit;
    if (kit) {
      const patch = this.rng.pick(this.patches);
      seg.kitNear.geometry = patch.near;
      seg.kitRest.geometry = patch.rest;
      seg.kitGround.geometry = patch.ground;
      seg.kitNear.rotation.y = seg.kitRest.rotation.y = seg.kitGround.rotation.y = this.rng.chance(0.5) ? Math.PI : 0;
    }
    this.placeFlock(seg, kit);
    // no campo o meio-fio de pedra some: a beira vira capim e pedrinhas
    const curb = seg.group.children.find((c) => c.userData.curb);
    if (curb) curb.visible = !kit;
    SLOT_LAYOUT.forEach((layout, i) => {
      const slot = seg.slots[i];
      if (slot.mesh) this.releaseProp(slot.mesh);
      slot.mesh = null;
      slot.id = null;
      let id = this.pickProp();
      // com o pacote, as árvores/arbustos/pedras de código saem; ficam só os acampamentos, de vez em quando
      if (kit) {
        if (id !== 'acampamento') return;
        if (!layout.far || !this.rng.chance(0.5)) return;
      }
      const m = this.acquireProp(id);
      if (layout.far) {
        m.position.set(layout.side * (ROAD_HALF_WIDTH + 11 + this.rng.range(0, 5)), 0, layout.z + this.rng.range(-8, 8));
      } else {
        m.position.set(layout.side * (ROAD_HALF_WIDTH + 3.4 + this.rng.range(0, 1.4)), 0, layout.z + this.rng.range(-1.5, 1.5));
      }
      m.rotation.set(0, layout.side === 1 ? Math.PI : 0, 0);
      const s = layout.far ? this.rng.range(1.35, 1.7) : this.rng.range(0.9, 1.1);
      m.scale.set(s, s, s);
      m.updateMatrix();
      seg.group.add(m);
      slot.mesh = m;
      slot.id = id;
    });
    if (seg.verge) seg.verge.geometry = this.vergeGeos[this.rng.int(0, 1)];
    if (seg.bunting) {
      seg.bunting.removeFromParent();
      this.buntingPool.push(seg.bunting);
      seg.bunting = null;
    }
    if (this.buntingGeo && this.rng.chance(0.3)) {
      const b = this.buntingPool.pop() ?? new THREE.Mesh(this.buntingGeo, Materials.prop);
      b.position.set(0, 0, this.rng.range(-8, 8));
      seg.group.add(b);
      seg.bunting = b;
    }
  }

  /** Rebanho do campo: grupinhos de ovelhas pastando na beira da trilha. */
  private placeFlock(seg: Segment, on: boolean): void {
    for (const s of seg.flock) {
      s.root.removeFromParent();
      this.spareSheep.push(s);
    }
    seg.flock.length = 0;
    if (!on || !this.rng.chance(0.55)) return;
    const side = this.rng.chance(0.5) ? 1 : -1;
    const z = this.rng.range(-7, 7);
    for (let n = this.rng.int(2, 3); n > 0 && this.spareSheep.length; n--) {
      const s = this.spareSheep.pop()!;
      // umas entre a trilha e a cerca, outras do lado de dentro do pasto
      const off = n % 2 ? this.rng.range(1.0, 1.4) : this.rng.range(3.1, 3.8);
      s.root.position.set(side * (ROAD_HALF_WIDTH + off), 0, z + n * 1.9);
      s.root.rotation.y = this.rng.range(0, Math.PI * 2);
      s.root.scale.setScalar(this.rng.range(0.82, 1.05));
      s.play('Graze', 0, 0);
      seg.group.add(s.root);
      seg.flock.push(s);
    }
  }

  /** Levantam a cabeça para ver o Davi passar. */
  private updateFlock(seg: Segment, dt: number): void {
    for (const s of seg.flock) {
      const z = seg.group.position.z + s.root.position.z;
      s.root.visible = z > -FLOCK_VIEW && z < 6;
      if (!s.root.visible) continue;
      s.play(z > -17 ? 'Idle' : 'Graze', 0, 0.6);
      s.update(dt);
    }
  }

  /** Avança o cenário em `dd` metros. */
  update(dd: number, dt: number): void {
    const limit = SEGMENTS_BEHIND * SEGMENT_LENGTH + SEGMENT_LENGTH / 2;
    for (const seg of this.segments) {
      seg.group.position.z += dd;
      if (seg.group.position.z > limit) {
        seg.group.position.z -= SEGMENT_COUNT * SEGMENT_LENGTH;
        this.decorate(seg);
      }
      seg.kitGround.visible = seg.kitNear.visible && seg.group.position.z > -this.groundView;
      if (seg.group.visible) this.updateFlock(seg, dt);
    }
    if (this.lobby.root.visible) this.lobby.update(dt);
    updateWind(dt);
    this.atmosphere.update(dt);
  }

  setShadows(enabled: boolean): void {
    this.atmosphere.setShadows(enabled);
  }

  /** Celular fraco: capim e flores só perto da câmera. */
  setDetail(q: keyof typeof GROUND_VIEW): void {
    this.groundView = GROUND_VIEW[q];
  }
}

function mergeTwo(a: THREE.BufferGeometry, b: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const A = a.getAttribute(name) as THREE.BufferAttribute;
    const B = b.getAttribute(name) as THREE.BufferAttribute;
    const arr = new Float32Array(A.array.length + B.array.length);
    arr.set(A.array as Float32Array, 0);
    arr.set(B.array as Float32Array, A.array.length);
    out.setAttribute(name, new THREE.BufferAttribute(arr, A.itemSize));
  }
  const ia = a.index!.array;
  const ib = b.index!.array;
  const idx = new Uint16Array(ia.length + ib.length);
  idx.set(ia, 0);
  const offset = a.getAttribute('position').count;
  for (let i = 0; i < ib.length; i++) idx[ia.length + i] = ib[i] + offset;
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
