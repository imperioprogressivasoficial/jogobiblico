// os lados novos dos cômodos: setinha, arrastão, tudo responde ao toque e volta para o lugar.
// uso: node testes/alas.cjs cozinha|banho|quarto|quintal|gesto|parede  (PORTA, TELA=360x640, FOTOS=pasta)
const PARTES = ['cozinha', 'banho', 'quarto', 'quintal'];
(async () => {
  const { chromium } = require('playwright'); const parte = process.argv[2] || 'cozinha', [W, H] = (process.env.TELA || '360x640').split('x').map(Number); let ruim = 0;
  const ok = (n, c, x = '') => { if (!c) ruim++; console.log(parte, c ? 'ok ' : 'FALHOU', n, x); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true }); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => { ruim++; console.log(parte, 'ERRO', e.message.slice(0, 300)); }); p.on('console', (m) => { if (/não encontrado/.test(m.text())) { ruim++; console.log(parte, m.text()); } });
  await p.addInitScript(() => { if (sessionStorage.a) return; sessionStorage.a = 1; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', JSON.stringify({ aprendeu: true, nome: 'Pipoca', xp: 2600, quando: Date.now(), moedas: 900, fome: 90, sede: 90, banho: 90, sono: 90, alegria: 90, amigos: ['ovelha'] })); });
  await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&horas=12&tempo=limpo&forca=0`); await p.waitForFunction(() => document.body.classList.contains('pronto') && document.querySelector('#b-jogar-ja'));
  await p.evaluate(() => { __capi.desenha(false); document.querySelector('#b-jogar-ja').click(); }); await p.waitForSelector('[data-p]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(500);
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 15 === 0) await new Promise((r) => setTimeout(r)); } }, s);
  const fecha = () => p.evaluate(() => { const j = document.querySelector('#janela'); if (j.className) (j.querySelector('.fechar') ?? j.querySelector('.acao'))?.click(); });
  const vai = async (l) => { await fecha(); await p.evaluate((l) => __capi.vai(l), l); await anda(3.4); await fecha(); await anda(0.3); }, k = () => p.evaluate(() => +__capi.giro.k.toFixed(2));
  const foto = async (n) => { if (!process.env.FOTOS) return; await p.evaluate(() => __capi.desenha(true)); await p.waitForTimeout(300); await p.screenshot({ path: `${process.env.FOTOS}/alas-${n}.png` }); await p.evaluate(() => __capi.desenha(false)); };
  const seta = (l) => p.evaluate((l) => { const q = document.querySelector(`.ala-seta.${l}`), r = q.getBoundingClientRect(), t = document.elementFromPoint(l === 'esq' ? 14 : innerWidth - 14, r.top + r.height / 2); return { on: q.classList.contains('on'), cima: q.contains(t), quem: q.contains(t) ? '' : `${t?.id}.${t?.className}`, w: Math.round(r.width) }; }, l);
  /* na altura da parede: um arrastão ligeiro por cima dela faz ela rodopiar */ const arrasta = async (de, ate) => { await p.mouse.move(de * W, H * 0.25); await p.mouse.down(); for (let i = 1; i <= 6; i++) { await p.mouse.move((de + (ate - de) * (i / 6)) * W, H * 0.25); await p.waitForTimeout(90); } await p.mouse.up(); await anda(1.4); };
  if (PARTES.includes(parte)) for (const [lado, s, volta] of [['esq', -1, 'dir'], ['dir', 1, 'esq']]) {
    await vai(parte); const a = await seta(lado); ok(`a setinha ${lado} aparece e dá para tocar`, a.on && a.cima && a.w >= 44, JSON.stringify(a));
    await p.tap(`.ala-seta.${lado}`); await anda(1.6); ok(`a câmera chega no lado ${lado}`, Math.abs((await k()) - 2 * s) < 0.02, await k()); await foto(`${parte}-${lado}`);
    const l = await p.evaluate(([l, s]) => { const M = __capi.mexe, g = __capi.alas.feitas.get(l + s).g; let d = 0; g.traverse((o) => { if (o.isMesh) d++; }); window.__l = M.coisas.get(l).filter((c) => { let q = c.o; while (q && q !== g) q = q.parent; return !!q; }); return { n: __l.length, d }; }, [parte, s]);
    ok(`o lado ${lado} tem bastante coisa para mexer`, l.n >= 7, `${l.n} coisas, ${l.d} peças`);
    const ruins = [];
    for (let i = 0; i < l.n; i++) {
      // um ponto da coisa que esteja mesmo à vista: procura na tela em volta do meio dela
      const q = await p.evaluate((i) => { const c = __l[i], r = __capi.raio(), v = c.caixa.getCenter(c.caixa.min.clone()).project(__capi.cam), W = innerWidth, H = innerHeight; __capi.cena.updateMatrixWorld(); c.tocada = false; const x0 = ((v.x + 1) / 2) * W, y0 = ((1 - v.y) / 2) * H;
        for (let n = 0; n < 220; n++) { const a = n * 2.4, d = Math.sqrt(n) * 5.5, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d; if (x < 4 || y < 4 || x > W - 4 || y > H - 4) continue; if (document.elementFromPoint(x, y)?.id !== 'tela') continue; r.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, __capi.cam); const m = __l.map((o, j) => [j, r.intersectObject(o.o, true)[0]?.distance ?? 1e9]).sort((a, b) => a[1] - b[1])[0]; if (m[1] < 1e9 && m[0] === i) return [x, y]; } return null; }, i);
      const nome = await p.evaluate((i) => { const o = __l[i].o; return `${i}:${o.children[0]?.name || o.type}@${o.position.toArray().map((x) => x.toFixed(1))}`; }, i);
      if (!q) { ruins.push(`${nome} escondida`); continue; }
      await p.mouse.move(...q); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(40); if (!(await p.evaluate((i) => __l[i].tocada, i))) ruins.push(`${nome} não respondeu em ${q.map(Math.round)}`); await anda(0.4);
    }
    ok(`tudo no lado ${lado} responde ao dedo`, !ruins.length, ruins.join(' | ')); await foto(`${parte}-${lado}-mexendo`); await anda(8);
    const fora = await p.evaluate(() => __l.filter((c) => { const a = c.o.userData.casa; return c.o.userData.mexendo || c.o.position.distanceTo(a.p) > 0.02 || Math.abs(c.o.rotation.z - a.r.z) > 0.02 || c.o.scale.distanceTo(a.s) > 0.02; }).map((c) => c.o.position.toArray().map((x) => +x.toFixed(2)) + '')); ok('e cada coisa volta para o lugar', !fora.length, fora.join(' | '));
    await fecha(); const v = await seta(volta); ok('lá tem a setinha de voltar, e só ela', v.on && v.cima && !(await seta(lado)).on, JSON.stringify(v)); await p.tap(`.ala-seta.${volta}`); await anda(1.8); ok('e volta para ela', Math.abs(await k()) < 0.02, await k());
  }
  if (parte === 'gesto') {
    await vai('cozinha'); await arrasta(0.76, 0.4); const a = await k(); ok('um arrastão curto olha para o lado, como antes', a > 0.5 && a <= 1, a); await arrasta(0.76, 0.3); ok('mais um arrastão chega no lado novo', (await k()) === 2, await k()); await p.waitForTimeout(500); ok('a tela fica livre lá', await p.evaluate(() => ['bandeja', 'b-bolsa', 'premiar'].every((x) => +getComputedStyle(document.getElementById(x)).opacity < 0.05)));
    await arrasta(0.2, 0.6); const c = await k(); ok('arrastando de volta ele vem', c <= 1, c); await arrasta(0.24, 0.75); await arrasta(0.24, 0.75); ok('e passa para o outro lado', (await k()) < -0.5, await k());
    await vai('banho'); ok('mudar de cômodo começa de frente para ela', (await k()) === 0); await p.waitForTimeout(500); ok('e a roleta está lá', await p.evaluate(() => +getComputedStyle(document.querySelector('#premiar')).opacity > 0.9));
    await p.tap('.ala-seta.dir'); await anda(0.5); await vai('cozinha'); await vai('vila'); ok('na rua não tem setinha', !(await seta('esq')).on);
    await vai('quarto'); await p.tap('.ala-seta.dir'); await anda(1.6); await p.evaluate(() => { const M = __capi.mexe; M.coisas.get('quarto').filter((c) => c.o.position.length() > 0).slice(-6).forEach((c) => c.acao()); }); await anda(0.3); await vai('banho'); await vai('quarto');
    const torto = await p.evaluate(() => { const r = []; for (const a of __capi.alas.feitas.values()) for (const q of a.volta) if (q.o.position.distanceTo(q.p) > 0.001 || q.o.children.length !== q.f.length) r.push(q.o.name || q.o.type); return r.length; }); ok('saiu no meio da brincadeira: volta tudo arrumado', torto < 14, torto);
  }
  if (parte === 'parede') { await vai('quarto'); await arrasta(0.76, 0.2); ok('no quarto o arrastão para no canto', (await k()) <= 1, await k()); await arrasta(0.76, 0.3); ok('mais um abre a parede dos troféus', await p.evaluate(() => document.body.classList.contains('na-parede'))); await p.evaluate(() => document.querySelector('#b-da-parede').click()); await anda(1.5); await p.tap('.ala-seta.esq'); await anda(1.8); ok('a setinha passa das medalhas e chega no canto da música', (await k()) === -2, await k()); await arrasta(0.6, 0.15); ok('e o dedo traz de volta', Math.abs(await k()) <= 1, await k()); }
  await b.close(); console.log(ruim ? `PROBLEMAS ${ruim}` : 'TUDO OK'); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log('PAROU', e.message.slice(0, 400)); process.exit(1); });
