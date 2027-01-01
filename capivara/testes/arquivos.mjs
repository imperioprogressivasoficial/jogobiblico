// todo som e toda figura que o código pede existe? node testes/arquivos.mjs (sem navegador; o servidor de teste comum esconde o que falta)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'; import { join } from 'node:path';
const anda = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? anda(p) : [p]; }), fontes = anda('src').filter((f) => /\.(ts|css)$/.test(f)), falta = new Map(), nota = (o, f) => falta.set(o, (falta.get(o) ?? new Set()).add(f)); let fx = 0, arq = 0;
/** As gravações, e os nomes da tabela de sons (sem gravação com esse nome, o jogo toca o da tabela). */
const SONS = new Set([...readdirSync('public/som/fx').map((f) => f.replace(/\.mp3$/, '')), ...[...readFileSync('src/sons.ts', 'utf8').split('export const SONS')[1].split('\n};')[0].matchAll(/(?:^|[ ,{])([a-z]\w*): \[\[/gm)].map((m) => m[1])]);
/** O primeiro argumento de uma chamada, mesmo com parênteses ou escolha no meio. */
const primeiro = (t, i) => { let n = 0, s = ''; for (; i < t.length; i++) { const c = t[i]; if (c === '(' || c === '[') n++; if ((c === ')' || c === ']') && --n < 0) break; if (c === ',' && !n) break; s += c; } return s; };
for (const f of fontes) {
  const t = readFileSync(f, 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  for (const m of t.matchAll(/\.fx\(/g)) for (const q of primeiro(t, m.index + m[0].length).matchAll(/(===?|!==?|\[|,)?\s*'([\w-]+)'(\]|,)?/g)) { if (q[1] || q[3]) continue; fx++; if (!SONS.has(q[2])) nota(`som/fx/${q[2]}.mp3`, f); }
  for (const m of t.matchAll(/['"`(]\.?\/?((?:arte|fotos|som|musica|modelos|principe|amigos|tv|voz|vid|img|assets)\/[\w./-]+\.(?:webp|png|jpg|svg|mp3|glb|bin|json|woff2|webm|mp4))['"`)]/g)) { arq++; if (!existsSync(`public/${m[1]}`) && !existsSync(join(f, '..', m[1]))) nota(m[1], f); }
}
for (const [o, q] of falta) console.log('FALTA', o, [...q].join(' ')); console.log(`${fx} sons e ${arq} arquivos conferidos, ${falta.size} faltando`); process.exit(falta.size ? 1 : 0);
