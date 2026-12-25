/**
 * Modelos (.glb e .bin) bem apertados para viajar pela internet (.y): cada medida é arredondada para bem menos do que se vê
 * (posição em 1/16384 do tamanho da peça), guardada como diferença da anterior e com os bytes parecidos juntos.
 * `aperta` roda na montagem do site; `solta` roda no jogo e devolve o arquivo comum.
 */
const MARCA = 0x3156454c; // "LEV1"
/** [onde começa, quantos, números por ponto, bits (0 = lista de pontos), bytes por número, menores e maiores] */
type Bloco = [onde: number, n: number, k: number, bits: number, bytes: number, min: number[], max: number[]];
interface Acesso { bufferView?: number; byteOffset?: number; componentType: number; count: number; type: string; sparse?: unknown }
interface Gltf { accessors: Acesso[]; bufferViews: { byteOffset?: number; byteStride?: number }[]; meshes?: { primitives: { attributes: Record<string, number>; indices?: number }[] }[] }
const BITS: [RegExp, number][] = [[/^POSITION$/, 14], [/^NORMAL$/, 10], [/^TEXCOORD_/, 13]];
const COMP: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** Os bichos (.bin) guardam as medidas por nome: aqui vai quase tudo, porque o rosto deles é visto de perto. */
const BICHO: Record<string, [k: number, bits: number]> = { pos: [3, 16], nor: [3, 12], cor: [3, 12], pelo: [1, 12], peso: [4, 12], osso: [4, 0], ind: [1, 0] };

interface Lista { onde: number; n: number; k: number; bits: number; bytes: number }
function doGlb(m: Uint8Array, v: DataView): Lista[] {
  const tj = v.getUint32(12, true), bin = 20 + tj + 8, l: Lista[] = [];
  const j = JSON.parse(new TextDecoder().decode(m.subarray(20, 20 + tj))) as Gltf;
  const quer = new Map<number, number>();
  for (const x of j.meshes ?? []) for (const p of x.primitives) {
    for (const [nome, a] of Object.entries(p.attributes)) { const b = BITS.find(([r]) => r.test(nome)); if (b) quer.set(a, Math.max(b[1], quer.get(a) ?? 0)); }
    if (p.indices !== undefined) quer.set(p.indices, 0);
  }
  for (const [i, bits] of quer) {
    const a = j.accessors[i], bv = a.bufferView === undefined ? null : j.bufferViews[a.bufferView], k = COMP[a.type], bytes = { 5123: 2, 5125: 4, 5126: 4 }[a.componentType];
    if (!bv || a.sparse || !k || !bytes || (bits > 0) !== (a.componentType === 5126) || (bv.byteStride && bv.byteStride !== k * bytes)) continue;
    l.push({ onde: bin + (bv.byteOffset ?? 0) + (a.byteOffset ?? 0), n: a.count, k, bits, bytes });
  }
  return l;
}
function doBicho(m: Uint8Array, v: DataView): Lista[] | null {
  const n = v.getUint32(0, true);
  if (n > 4000 || m[4] !== 123) return null;
  const h = JSON.parse(new TextDecoder().decode(m.subarray(4, 4 + n))) as Record<string, [number, number]>;
  if (!Object.keys(BICHO).every((x) => Array.isArray(h[x]))) return null;
  return Object.entries(BICHO).map(([nome, [k, bits]]) => ({ onde: 4 + n + h[nome][0], n: h[nome][1] / k, k, bits, bytes: nome === 'osso' ? 2 : 4 }));
}

export function aperta(glb: Uint8Array): Uint8Array | null {
  const v = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  const listas = v.getUint32(0, true) === 0x46546c67 ? doGlb(glb, v) : doBicho(glb, v);
  if (!listas) return null;
  const blocos: Bloco[] = [], fluxo: number[][] = [];
  for (const x of listas) {
    const { onde, k, bytes } = x, a = { count: x.n };
    let bits = x.bits;
    const le = (q: number, c: number) => { const p = onde + (q * k + c) * bytes; return bits ? v.getFloat32(p, true) : bytes === 2 ? v.getUint16(p, true) : v.getUint32(p, true); };
    const min = Array<number>(k).fill(Infinity), max = Array<number>(k).fill(-Infinity);
    for (let q = 0; q < a.count; q++) for (let c = 0; c < k; c++) { const x = le(q, c); min[c] = Math.min(min[c], x); max[c] = Math.max(max[c], x); }
    if (!bits && max[0] > 65535) continue;
    if (bits && Math.max(...max.map((x, c) => x - min[c])) > 2 && bits === 13) bits = 16; // figura que se repete muitas vezes
    const alto: number[] = [], baixo: number[] = [], cheio = 2 ** bits - 1;
    for (let c = 0; c < k; c++) {
      let antes = 0;
      for (let q = 0; q < a.count; q++) {
        const x = bits ? (max[c] > min[c] ? Math.round(((le(q, c) - min[c]) / (max[c] - min[c])) * cheio) : 0) : le(q, c);
        const d = (x - antes) << 16 >> 16, z = ((d << 1) ^ (d >> 15)) & 0xffff;
        antes = x; alto.push(z >> 8); baixo.push(z & 255);
      }
    }
    fluxo.push(alto, baixo);
    blocos.push([onde, a.count, k, bits, bytes, bits ? min : [], bits ? max : []]);
  }
  // o que não foi mexido (nomes, cores, figuras) vai como está
  const mexido = new Uint8Array(glb.length);
  for (const [onde, n, k, , bytes] of blocos) mexido.fill(1, onde, onde + n * k * bytes);
  const resto = glb.filter((_, i) => !mexido[i]);
  const cab = new TextEncoder().encode(JSON.stringify({ total: glb.length, blocos }));
  const sai = new Uint8Array(8 + cab.length + fluxo.reduce((t, f) => t + f.length, 0) + resto.length), w = new DataView(sai.buffer);
  w.setUint32(0, MARCA, true); w.setUint32(4, cab.length, true); sai.set(cab, 8);
  let p = 8 + cab.length;
  for (const f of fluxo) { sai.set(f, p); p += f.length; }
  sai.set(resto, p);
  return sai;
}

export function solta(b: ArrayBuffer): ArrayBuffer {
  const v = new DataView(b);
  if (b.byteLength < 8 || v.getUint32(0, true) !== MARCA) return b;
  const e = new Uint8Array(b), tc = v.getUint32(4, true);
  const { total, blocos } = JSON.parse(new TextDecoder().decode(e.subarray(8, 8 + tc))) as { total: number; blocos: Bloco[] };
  const sai = new Uint8Array(total), w = new DataView(sai.buffer);
  let p = 8 + tc;
  for (const [onde, n, k, bits, bytes, min, max] of blocos) {
    const alto = p, baixo = p + n * k, cheio = 2 ** bits - 1;
    p += n * k * 2;
    for (let c = 0, i = 0; c < k; c++) {
      const passo = bits ? (max[c] - min[c]) / cheio : 1, zero = bits ? min[c] : 0;
      for (let q = 0, x = 0; q < n; q++, i++) {
        const z = (e[alto + i] << 8) | e[baixo + i];
        x = (x + ((z >> 1) ^ -(z & 1))) & 0xffff;
        const o = onde + (q * k + c) * bytes;
        if (bits) w.setFloat32(o, zero + x * passo, true); else if (bytes === 2) w.setUint16(o, x, true); else w.setUint32(o, x, true);
      }
    }
  }
  // e o resto preenche os buracos, na ordem
  let de = 0;
  for (const [onde, n, k, , bytes] of [...blocos].sort((x, y) => x[0] - y[0])) { if (onde > de) { sai.set(e.subarray(p, p + onde - de), de); p += onde - de; } de = Math.max(de, onde + n * k * bytes); }
  sai.set(e.subarray(p), de);
  return sai.buffer;
}
