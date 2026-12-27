// a geladeira aberta e a atualização sozinha: geladeira.cjs pega|bebe|sai|lava|atual|capa  (precisa de `npx vite preview --port 4330`; TELA=360x640)
const { chromium } = require('playwright');
(async () => {
  const parte = process.argv[2], PORTA = process.env.PORTA || 4330, [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  let ruim = 0;
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message));
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); await 0; await 0; await 0; await 0; if (i % 8 === 0) await new Promise((r) => setTimeout(r, 0)); } }, s);
  const est = () => p.evaluate(() => JSON.parse(JSON.stringify(__capi.e)));
  if (parte === 'capa') {
    await p.addInitScript(() => { Object.defineProperty(AudioContext.prototype, 'state', { get: () => 'suspended' }); });
    for (const f of ['nenhuma', 'natal']) {
      await p.goto(`http://localhost:${PORTA}/?festa=${f}&filme`); await p.waitForSelector('#b-comecar'); await p.waitForTimeout(900);
      const q = await p.evaluate(() => { const a = document.querySelector('.logo-capa'), r = a.getBoundingClientRect(), c = document.querySelector('#b-comecar').getBoundingClientRect(); return { src: a.getAttribute('src'), veio: a.naturalWidth > 100, r: [r.left, r.top, r.right, r.bottom].map(Math.round), c: [c.top, c.bottom].map(Math.round), l: innerWidth, a: innerHeight }; });
      ok(`${f}: a logo certa aparece inteira, sem tocar no botão`, q.veio && q.src.includes('natal') === (f === 'natal') && q.r[0] >= 0 && q.r[1] >= 0 && q.r[2] <= q.l && q.r[3] < q.c[0] && q.c[1] <= q.a, JSON.stringify(q));
    }
    await b.close(); process.exit(ruim ? 1 : 0);
  }
  const e = { aprendeu: true, nome: 'Teca', sexo: 'menina', xp: parte === 'bebe' ? 0 : 900, regua: 2, moedas: 4, fome: 40, sede: 60, banho: 90, alegria: 80, sono: 80, despensa: { morango: 2 } };
  await p.addInitScript((s) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', s); }, JSON.stringify(e));
  const entra = async (q = '') => {
    await p.goto(`http://localhost:${PORTA}/?teste&festa=nenhuma${q}`);
    await p.waitForFunction(() => document.body.classList.contains('pronto'));
    if (!q.includes('solto')) await p.evaluate(() => __capi.desenha(false));
    await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click());
    await p.waitForFunction(() => !document.body.classList.contains('comecando') && !document.querySelector('#cortina') && !document.querySelector('#janela.on')); await p.waitForTimeout(400);
  };
  const abre = async () => { await p.evaluate(() => { __capi.mexe.geladeira(); }); await anda(0.4); await p.waitForTimeout(500); await anda(2.4); };
  const vagas = () => p.evaluate(() => [...document.querySelectorAll('#geladeira.on .vaga')].map((b) => { const r = b.getBoundingClientRect(), t = b.querySelector('span').textContent; return { g: b.dataset.g, t, caro: b.classList.contains('caro'), l: Math.round(r.left), r: Math.round(r.right), c: Math.round(r.top), b: Math.round(r.bottom) }; }));
  const pega = async (id) => { const q = await p.evaluate((id) => { const r = document.querySelector(`#geladeira [data-g=${id}]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id); await p.mouse.click(...q); };
  const livre = () => p.evaluate(() => !__capi.mexe.ocupado && !document.body.classList.contains('na-geladeira') && Math.abs(__capi.mexe.porta.rotation.y) < 0.01 && !__capi.mexe.recheio.visible);
  if (parte === 'atual') {
    // sai uma versão nova no meio do jogo: a página traz outro arquivo principal
    let vezes = 0, nova = false;
    await p.route((u) => u.pathname === '/', async (r) => { const f = await r.fetch(); let t = await f.text(); if (nova && r.request().resourceType() === 'fetch') { vezes++; t = t.replace(/index-[\w-]+\.js/, 'index-novinha1.js'); } await r.fulfill({ response: f, body: t }); });
    await p.clock.install(); await p.clock.resume();
    await entra('&solto'); await p.evaluate(() => { window.__velha = 1; });
    const m = (await est()).moedas; await p.evaluate(() => { __capi.e.moedas += 7; });
    await p.clock.fastForward(7 * 60e3); await p.waitForTimeout(500);
    ok('sem versão nova, nada muda', await p.evaluate(() => window.__velha === 1));
    nova = true; await p.evaluate(() => { __capi.mexe.ocupado = true; }); await p.clock.fastForward(7 * 60e3); await p.waitForTimeout(800);
    ok('no meio de uma brincadeira, espera', vezes > 0 && await p.evaluate(() => window.__velha === 1), vezes);
    await p.evaluate(() => { __capi.mexe.ocupado = false; });
    for (let i = 0; i < 12 && await p.evaluate(() => window.__velha === 1).catch(() => false); i++) { await p.clock.fastForward(5e3); await p.waitForTimeout(400); }
    await p.waitForFunction(() => document.body.classList.contains('pronto'));
    ok('ficou livre: recarrega sozinha', await p.evaluate(() => window.__velha === undefined));
    ok('e o jogo foi guardado antes', await p.evaluate(() => JSON.parse(localStorage.getItem('capivara.v1.a')).moedas) === m + 7);
    await p.evaluate(() => { window.__velha = 2; }); await p.clock.fastForward(8 * 60e3); await p.waitForTimeout(800);
    ok('não fica recarregando sem parar', await p.evaluate(() => window.__velha === 2));
    await b.close(); process.exit(ruim ? 1 : 0);
  }
  await entra(parte === 'lava' ? '&maos' : ''); await anda(1); await abre();
  let v = await vagas();
  ok('as comidas são botões dentro da tela', v.length >= (parte === 'bebe' ? 5 : 9) && v.every((q) => q.l >= 0 && q.r <= w && q.c >= 0 && q.b <= h), JSON.stringify(v.map((q) => [q.g, q.t, q.l, q.r])));
  ok('nenhum botão em cima do outro', v.every((a, i) => v.every((c, k) => k <= i || a.r <= c.l + 1 || c.r <= a.l + 1 || a.b <= c.c + 1 || c.b <= a.c + 1)));
  if (parte === 'pega') {
    ok('o que é dela vem primeiro', v.slice(0, 2).every((q) => q.t.startsWith('Tem')), v.slice(0, 3).map((q) => q.t).join());
    const caro = v.find((q) => q.caro);
    if (caro) { const m = await est(); await pega(caro.g); await anda(1.2); const d = await est(); ok('sem moeda, ela conta e nada muda', d.moedas === m.moedas && await p.evaluate(() => !!document.querySelector('#geladeira.on')), caro.g); }
    const a = await est(); await pega('morango'); await anda(1.2);
    const mao = await p.evaluate(() => { const k = __capi, v = k.capi.raiz.position.clone(), m = k.capi.pontoMao(1, v.clone()).add(k.capi.pontoMao(-1, v.clone())).multiplyScalar(0.5); let d = 9; k.cenarios.cozinha.grupo.children.forEach((o) => { if (o.type !== 'Mesh' && o.position.distanceTo(m) < d) d = o.position.distanceTo(m); }); return d; });
    ok('a comida está nas mãos dela', mao < 0.35, mao.toFixed(2));
    await anda(1.6); await anda(3); const d = await est();
    ok('comeu a que pegou, sem gastar moeda', d.despensa.morango === a.despensa.morango - 1 && d.moedas === a.moedas && d.fome > a.fome + 5, `${a.fome | 0} para ${d.fome | 0}`);
    ok('a porta fechou e tudo voltou', await livre()); ok('ela está no lugar dela', await p.evaluate(() => __capi.capi.raiz.position.length() < 0.05));
    await abre(); await p.evaluate(() => window.__voltar()); await anda(1.4); ok('o voltar do Android fecha a porta', await livre());
  }
  if (parte === 'bebe') {
    ok('bebê: mamadeira, papinhas e água', ['mama', 'agua', 'banana', 'maca', 'laranja'].every((g) => v.some((q) => q.g === g)));
    await pega('mama'); await anda(4); ok('a mamadeira abre o preparo', await p.evaluate(() => document.body.classList.contains('mamando')));
    await p.evaluate(() => window.__voltar()); await anda(1); await abre(); const a = await est(); await pega('maca'); await anda(6); ok('e a papinha ela come', (await est()).fome > a.fome + 5); ok('tudo voltou', await livre());
  }
  if (parte === 'sai') {
    for (const quando of [0, 0.5, 1.0, 1.7]) { if (quando || !await p.evaluate(() => !!document.querySelector('#geladeira.on'))) { if (!await p.evaluate(() => !!document.querySelector('#geladeira.on'))) await abre(); await pega('morango'); await anda(quando); } await p.evaluate(() => __capi.vai('quarto')); await anda(1.5); ok(`trocar de cômodo depois de ${quando} s não prende nada`, await livre()); await p.evaluate(() => __capi.vai('cozinha')); await anda(1.5); ok('e ela volta normal', await p.evaluate(() => __capi.capi.raiz.position.length() < 0.05 && !__capi.mexe.ocupado)); }
  }
  if (parte === 'lava') {
    await pega('morango'); await anda(4.2); ok('de mão suja, vai lavar primeiro', await p.evaluate(() => document.body.classList.contains('lavando')));
    for (let i = 0; i < 45 && await p.evaluate(() => document.body.classList.contains('lavando')); i++) await anda(1);
    await anda(3); ok('e come depois', (await est()).despensa.morango === 1);
  }
  await b.close(); process.exit(ruim ? 1 : 0);
})();
