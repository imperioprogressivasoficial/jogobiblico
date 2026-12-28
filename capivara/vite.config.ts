import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { defineConfig, type Plugin } from 'vite';
import pacote from './package.json' with { type: 'json' };
import { SERVIDOR } from './src/dupla/endereco.ts';
import { aperta as encolhe } from './src/leve/aperto.ts';

/** O jogo em dupla só fala com o servidor dele: o endereço inteiro, sem asterisco. Sem servidor, nada de fora é liberado. */
if (SERVIDOR && !/^wss:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d{1,5})?(\/[\w-]+)+$/.test(SERVIDOR)) throw new Error('Em src/dupla/endereco.ts, SERVIDOR precisa ser um endereço exato, como wss://site.com/capivara-dupla');
const FALA = ["'self' data: blob:", SERVIDOR].join(' ').trim();
/** A página só carrega o que é dela: nada de fora, nenhum programa escrito no meio da página, nenhuma moldura ou formulário que mande dados. */
function tranca(p: string): void {
  const t = readFileSync(p, 'utf8');
  const meus = [...t.matchAll(/<script[^>]*>([^]*?)<\/script>/g)].filter((m) => m[1].trim()).map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  const regra = ["default-src 'none'", `script-src 'self' blob: 'wasm-unsafe-eval' ${meus.join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:", "font-src 'self' data:", `connect-src ${FALA}`, "worker-src 'self' blob:", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  writeFileSync(p, t.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${regra}" />\n    <meta name="referrer" content="no-referrer" />`));
}
/** Cópias apertadas (.z) do programa e dos modelos: no celular o link abre em menos da metade do tempo. */
const aperta: Plugin = {
  name: 'aperta',
  apply: 'build',
  closeBundle() {
    // o programa apertado roda de um endereço 'blob:', e dali './outro.js' não existe: os pedaços que vêm depois ganham o endereço inteiro
    for (const f of readdirSync('dist/assets')) if (f.endsWith('.js')) {
      const js = readFileSync(`dist/assets/${f}`, 'utf8');
      const certo = js.replace(/\bimport\((["'`])\.\/([\w.-]+\.js)\1\)/g, (_, _a, n) => `import(new URL("assets/${n}",document.baseURI).href)`);
      if (certo !== js) writeFileSync(`dist/assets/${f}`, certo);
    }
    for (const d of ['dist/modelos', 'dist/assets']) for (const f of readdirSync(d)) if (/\.(glb|bin|js)$/.test(f)) writeFileSync(`${d}/${f}.z`, gzipSync(readFileSync(`${d}/${f}`), { level: 9 }));
    // os modelos ainda ganham uma versão bem menor (.y); o .z continua para quem estiver com a página antiga aberta
    for (const f of readdirSync('dist/modelos')) if (/\.(glb|bin)$/.test(f)) { const m = encolhe(readFileSync(`dist/modelos/${f}`)); if (m) writeFileSync(`dist/modelos/${f}.y`, gzipSync(m, { level: 9 })); }
    const p = 'dist/index.html';
    writeFileSync(p, readFileSync(p, 'utf8').replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, js) => `<script type="module">
      const js = new URL('${js}', location.href).href;
      let u = js;
      if ('DecompressionStream' in window && !location.hostname.startsWith('appassets.')) try {
        const r = await fetch(js + '.z');
        if (r.ok) u = URL.createObjectURL(new Blob([await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()], { type: 'text/javascript' }));
      } catch { u = js; }
      import(u).catch(() => document.body.classList.add('erro'));
    </script>`));
    tranca(p);
  },
};
/** Marca das vozes: muda quando alguma é regravada, para o celular não misturar voz guardada com voz nova. */
const vozes = createHash('sha256');
const gravadas = (readdirSync('public/voz', { recursive: true }) as string[]).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.mp3')).sort(); // as das aulas ficam em voz/aula
for (const f of gravadas) vozes.update(f).update(readFileSync(`public/voz/${f}`));
/** As falas que ainda não foram gravadas (o menino, `capim`, também fala tudo o que é da `capi`): ficam só no balão, e o jogo nem procura o som delas. */
const mudas = Object.entries(JSON.parse(readFileSync('src/falas.json', 'utf8')) as Record<string, Record<string, unknown>>).flatMap(([quem, l]) => Object.keys(l).flatMap((id) => (quem === 'capi' ? [`capi_${id}`, `capim_${id}`] : [`${quem}_${id}`]))).filter((id) => !gravadas.includes(`${id}.mp3`));
export default defineConfig({ base: './', plugins: [aperta], define: { __VERSAO__: JSON.stringify(pacote.version), __VOZES__: JSON.stringify(vozes.digest('hex').slice(0, 8)), __MUDAS__: JSON.stringify(mudas) }, build: { chunkSizeWarningLimit: 900, /* o programa roda de um endereço 'blob:': o adiantamento dos pedaços não acha o caminho dali */ modulePreload: false } });
