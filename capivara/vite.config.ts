import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { defineConfig, type Plugin } from 'vite';
import pacote from './package.json' with { type: 'json' };
import { ACEITE, CONTAS, CONTATO, RESPONSAVEL } from './src/conta/endereco.ts';
import { SERVIDOR } from './src/dupla/endereco.ts';
import { aperta as encolhe } from './src/leve/aperto.ts';

/** O jogo em dupla só fala com o servidor dele: o endereço inteiro, sem asterisco. Sem servidor, nada de fora é liberado. */
if (SERVIDOR && !/^wss:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d{1,5})?(\/[\w-]+)+$/.test(SERVIDOR)) throw new Error('Em src/dupla/endereco.ts, SERVIDOR precisa ser um endereço exato, como wss://site.com/capivara-dupla');
/** As contas das famílias: também só o endereço inteiro. Para testar nesta máquina: CAPIBARA_CONTAS=http://localhost:8791/capibara-contas npm run build */
const NUVEM = process.env.CAPIBARA_CONTAS ?? CONTAS, TESTE = /^http:\/\/localhost:\d+(\/[\w-]+)+$/.test(NUVEM);
if (NUVEM && !TESTE && !/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(\/[\w-]+)+$/.test(NUVEM)) throw new Error('Em src/conta/endereco.ts, CONTAS precisa ser um endereço exato, como https://site.com/capibara-contas');
if (NUVEM && !TESTE && (!/^[^\s@<>"]+@[^\s@<>"]+$/.test(CONTATO) || !/^[^<>]{3,}$/.test(RESPONSAVEL))) throw new Error('Para ligar o cadastro faltam RESPONSAVEL e CONTATO em src/conta/endereco.ts');
/** A política diz a verdade nos dois casos: com a conta ligada entra uma parte, desligada entra a outra. */
function politica(): void {
  const p = 'dist/privacidade.html', t = readFileSync(p, 'utf8'), fica = NUVEM ? 'com' : 'sem', sai = NUVEM ? 'sem' : 'com';
  const pronto = t.replace(new RegExp(`\\s*<!--${sai}conta-->[^]*?<!--/${sai}conta-->`, 'g'), '').replace(new RegExp(`<!--/?${fica}conta-->`, 'g'), '').replaceAll('{CONTATO}', CONTATO || 'contato@exemplo.com').replaceAll('{RESPONSAVEL}', RESPONSAVEL || 'Exemplo');
  if (/<!--\/?(com|sem)conta-->|\{(CONTATO|RESPONSAVEL)\}/.test(pronto)) throw new Error('privacidade.html: marca de conta sem par'); writeFileSync(p, pronto);
}
const FALA = ["'self' data: blob:", SERVIDOR, NUVEM && `${NUVEM}/`].filter(Boolean).join(' ');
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
    // o estilo também vai apertado (um quinto do tamanho). Ele entra escrito na página, então os caminhos dele passam a ser os da página
    const p = 'dist/index.html'; let css = '', pagina = readFileSync(p, 'utf8').replace(/\s*<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, c) => { css = c; return ''; });
    if (!css) throw new Error('aperta: a página não tem o estilo'); const pasta = css.replace(/[^/]+$/, '');
    writeFileSync(`dist/${css}.z`, gzipSync(readFileSync(`dist/${css}`, 'utf8').replace(/url\((?!["']?(?:data|blob|https?):)(["']?)([^"')]+)\1\)/g, (_, _a, u) => `url(${new URL(u, `http://x/${pasta}`).pathname.replace(/^\//, './')})`), { level: 9 }));
    pagina = pagina.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, js) => `<style id="antes">html { background: #4b2875; } body { visibility: hidden; }</style>
    <script type="module">
      const aperta = 'DecompressionStream' in window && !location.hostname.startsWith('appassets.'), inteiro = (x) => new URL(x, location.href).href;
      // enquanto o programa baixa a barrinha já anda (até 30%; o resto é dos modelos, em main.ts)
      let veio = 0; const conta = (total) => new TransformStream({ transform(p, c) { veio += p.length; const q = Math.min(0.3, (veio / total) * 0.3), b = document.querySelector('#abrindo'); b.style.setProperty('--q', q); b.querySelector('small').textContent = Math.round(q * 100) + '%'; c.enqueue(p); } });
      const pega = async (x, total) => { const r = await fetch(inteiro(x) + '.z'); if (!r.ok) throw 0; return new Response((total ? r.body.pipeThrough(conta(total)) : r.body).pipeThrough(new DecompressionStream('gzip'))); };
      const solta = () => document.querySelector('#antes')?.remove();
      const estilo = async () => {
        if (aperta) try { const s = document.createElement('style'); s.textContent = await (await pega('${css}')).text(); document.head.append(s); return solta(); } catch { /* vai pelo arquivo normal */ }
        await new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '${css}'; l.onload = l.onerror = ok; document.head.append(l); }); solta();
      };
      const programa = async () => { if (aperta) try { return URL.createObjectURL(new Blob([await (await pega('${js}', ${statSync(`dist/${js}.z`).size})).arrayBuffer()], { type: 'text/javascript' })); } catch { /* vai pelo arquivo normal */ } return inteiro('${js}'); };
      const [u] = await Promise.all([programa(), estilo()]);
      import(u).catch(() => document.body.classList.add('erro'));
    </script>`);
    writeFileSync(p, pagina);
    tranca(p); politica();
  },
};
/** Marca das vozes: muda quando alguma é regravada, para o celular não misturar voz guardada com voz nova. */
const vozes = createHash('sha256');
const gravadas = (readdirSync('public/voz', { recursive: true }) as string[]).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.mp3')).sort(); // as das aulas ficam em voz/aula
for (const f of gravadas) vozes.update(f).update(readFileSync(`public/voz/${f}`));
/** As falas que ainda não foram gravadas (o menino, `capim`, também fala tudo o que é da `capi`): ficam só no balão, e o jogo nem procura o som delas. */
const mudas = Object.entries(JSON.parse(readFileSync('src/falas.json', 'utf8')) as Record<string, Record<string, unknown>>).flatMap(([quem, l]) => Object.keys(l).flatMap((id) => (quem === 'capi' ? [`capi_${id}`, `capim_${id}`] : [`${quem}_${id}`]))).filter((id) => !gravadas.includes(`${id}.mp3`));
export default defineConfig({ base: './', plugins: [aperta], define: { __VERSAO__: JSON.stringify(pacote.version), __VOZES__: JSON.stringify(vozes.digest('hex').slice(0, 8)), __MUDAS__: JSON.stringify(mudas), __CONTAS__: JSON.stringify(NUVEM), __ACEITE__: JSON.stringify(ACEITE) }, build: { chunkSizeWarningLimit: 900, /* o programa roda de um endereço 'blob:': o adiantamento dos pedaços não acha o caminho dali */ modulePreload: false } });
