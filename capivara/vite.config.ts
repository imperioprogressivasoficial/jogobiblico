import { defineConfig } from 'vite';
import pacote from './package.json' with { type: 'json' };
export default defineConfig({ base: './', define: { __VERSAO__: JSON.stringify(pacote.version) }, build: { chunkSizeWarningLimit: 900 } });
