import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { defineConfig, type Plugin } from 'vite';
import pacote from './package.json' with { type: 'json' };

/** Cópias apertadas (.z) do programa e dos modelos: no celular o link abre em menos da metade do tempo. */
const aperta: Plugin = {
  name: 'aperta',
  apply: 'build',
  closeBundle() {
    for (const d of ['dist/modelos', 'dist/assets']) for (const f of readdirSync(d)) if (/\.(glb|bin|js)$/.test(f)) writeFileSync(`${d}/${f}.z`, gzipSync(readFileSync(`${d}/${f}`), { level: 9 }));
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
  },
};
export default defineConfig({ base: './', plugins: [aperta], define: { __VERSAO__: JSON.stringify(pacote.version) }, build: { chunkSizeWarningLimit: 900 } });
