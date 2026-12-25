import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Na versão publicada a página só carrega o que é dela e só fala com o nosso servidor (código do jogo completo). Programa colado de fora não roda. */
const REGRA = [
  "default-src 'none'", "script-src 'self' blob: 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:",
  "font-src 'self' data:", "connect-src 'self' data: blob: https://srv1969277.hstgr.cloud", "worker-src 'self' blob:", "manifest-src 'self'", "base-uri 'none'", "form-action 'none'", "object-src 'none'",
].join('; ');
const tranca: Plugin = {
  name: 'tranca',
  apply: 'build',
  transformIndexHtml: (html) => html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${REGRA}" />\n    <meta name="referrer" content="no-referrer" />`),
};

// `npm run build` gera a versão normal (dist/).
// `npm run build:single` gera um único HTML autocontido (dist-single/), útil para compartilhar.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react(), tranca],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    chunkSizeWarningLimit: 1200,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
}));
