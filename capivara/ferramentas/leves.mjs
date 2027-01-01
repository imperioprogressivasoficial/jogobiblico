// Índices leves do pelo: a mesma malha de cada bicho com menos triângulos, para as camadas de fora no celular simples. Os pontos são os mesmos do modelo; só muda quais ligam.
// uso: node ferramentas/leves.mjs   (lê public/modelos/<bicho>.bin e escreve public/modelos/leves.bin)
import fs from 'node:fs';
import { MeshoptSimplifier as M } from 'meshoptimizer';
await M.ready;
const P = new URL('../public/modelos/', import.meta.url), BICHOS = ['capivara', 'ovelha', 'coelho', 'leao', 'jumento', 'tartaruga', 'cachorrinho', 'coelhinho', 'gatinho', 'macaquinho', 'patinho', 'porquinho'];
const cab = {}, partes = []; let onde = 0;
for (const nome of BICHOS) {
  const f = new URL(`${nome}.bin`, P); if (!fs.existsSync(f)) continue;
  const b = fs.readFileSync(f), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)), le = (k, T) => new T(new Uint8Array(b.subarray(4 + n + h[k][0], 4 + n + h[k][0] + h[k][1] * T.BYTES_PER_ELEMENT)).buffer);
  const pos = le('pos', Float32Array), nor = le('nor', Float32Array), cor = le('cor', Float32Array), pelo = le('pelo', Float32Array), peso = le('peso', Float32Array), osso = le('osso', Uint16Array), ind = le('ind', Uint32Array), q = pos.length / 3;
  // cor, direção, tamanho do pelo e osso pesam: a mancha, o contorno e a dobra da pata não somem
  const A = new Float32Array(q * 9);
  for (let i = 0; i < q; i++) { let m = 0, z = 0; for (let k = 0; k < 4; k++) if (peso[i * 4 + k] > m) { m = peso[i * 4 + k]; z = osso[i * 4 + k]; } A.set([nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], cor[i * 3], cor[i * 3 + 1], cor[i * 3 + 2], pelo[i] * 12, z === 1 ? 1 : 0, z >= 4 ? 1 : 0], i * 9); }
  const [novo, erro] = M.simplifyWithAttributes(ind, pos, 3, A, 9, [0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 0.5, 0.3, 0.3], null, Math.round(ind.length * 0.3 / 3) * 3, 0.06, ['LockBorder']);
  cab[nome] = [onde, novo.length]; onde += novo.length * 2; partes.push(Buffer.from(Uint16Array.from(novo).buffer));
  console.log(nome, ind.length / 3, '->', novo.length / 3, 'erro', erro.toFixed(4));
}
// o Príncipe só usa a malha leve para fazer a sombra: o pelo dele na tela não muda nada
{
  const b = fs.readFileSync(new URL('principe.bin', P)), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)).partes, le = (k, T) => new T(new Uint8Array(b.subarray(4 + n + h[k][0], 4 + n + h[k][0] + h[k][1] * T.BYTES_PER_ELEMENT)).buffer);
  const pos = Float32Array.from(le('pos', Int16Array), (v) => (v / 32767) * 2), ind = Uint32Array.from(le('ind', h.ind[2] === 'u2' ? Uint16Array : Uint32Array));
  const [novo, erro] = M.simplify(ind, pos, 3, Math.round(ind.length * 0.25 / 3) * 3, 0.03, ['LockBorder']); cab.principe = [onde, novo.length]; onde += novo.length * 2; partes.push(Buffer.from(Uint16Array.from(novo).buffer)); console.log('principe (sombra)', ind.length / 3, '->', novo.length / 3, 'erro', erro.toFixed(4));
}
const c = Buffer.from(JSON.stringify(cab)), t = Buffer.alloc(4); t.writeUInt32LE(c.length);
fs.writeFileSync(new URL('leves.bin', P), Buffer.concat([t, c, ...partes])); console.log('leves.bin', 4 + c.length + onde);
