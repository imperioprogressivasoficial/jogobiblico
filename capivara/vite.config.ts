import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { defineConfig, type Plugin } from 'vite';
import pacote from './package.json' with { type: 'json' };

/** A página só carrega o que é dela: nada de fora, nenhum programa escrito no meio da página, nenhuma moldura ou formulário que mande dados. */
function tranca(p: string): void {
  const t = readFileSync(p, 'utf8');
  const meus = [...t.matchAll(/<script[^>]*>([^]*?)<\/script>/g)].filter((m) => m[1].trim()).map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  const regra = ["default-src 'none'", `script-src 'self' blob: 'wasm-unsafe-eval' ${meus.join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self' data: blob:", "worker-src 'self' blob:", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  writeFileSync(p, t.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${regra}" />\n    <meta name="referrer" content="no-referrer" />`));
}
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
    tranca(p);
  },
};
export default defineConfig({ base: './', plugins: [aperta], define: { __VERSAO__: JSON.stringify(pacote.version) }, build: { chunkSizeWarningLimit: 900 } });
