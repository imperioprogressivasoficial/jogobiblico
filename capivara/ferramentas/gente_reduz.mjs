// Reduz as peças da gente (ferramentas/gente.py chama sozinho). "pecas": cada peça até o número de triângulos pedido; "leve": a lista leve do corpo inteiro, com os mesmos pontos.
import fs from 'node:fs';
import { MeshoptSimplifier as M } from 'meshoptimizer';
await M.ready; M.useExperimentalFeatures = true;
const [, , modo, pasta, alvo] = process.argv, f4 = (n) => new Float32Array(new Uint8Array(fs.readFileSync(`${pasta}/${n}`)).buffer), u4 = (n) => new Uint32Array(new Uint8Array(fs.readFileSync(`${pasta}/${n}`)).buffer), poe = (n, a) => fs.writeFileSync(`${pasta}/${n}`, Buffer.from(a.buffer, a.byteOffset, a.byteLength));
if (modo === 'pecas') for (const [nome, quer, liso] of JSON.parse(fs.readFileSync(`${pasta}/lista.json`))) {
  const v = f4(`${nome}.v`), f = u4(`${nome}.f`), [ind, erro] = M.simplify(f, v, 3, Math.min(f.length, quer * 3), 1, liso ? ['Regularize'] : []), mapa = new Map(), rv = [], rf = new Uint32Array(ind.length);
  ind.forEach((i, k) => { let q = mapa.get(i); if (q === undefined) { mapa.set(i, (q = mapa.size)); rv.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); } rf[k] = q; });
  poe(`${nome}.rv`, new Float32Array(rv)); poe(`${nome}.rf`, rf); if (!ind.length) throw new Error(`a peça ${nome} ficou vazia`); if (erro > 0.05) console.log('  erro alto:', nome, erro.toFixed(3));
}
else {
  const v = f4('todo.v'), a = f4('todo.a'), f = u4('todo.f'), [ind, erro] = M.simplifyWithAttributes(f, v, 3, a, 7, [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 1], null, Number(alvo) * 3, 0.06, []);
  poe('todo.rf', ind); console.log('leve', f.length / 3, '->', ind.length / 3, 'erro', erro.toFixed(4));
}
