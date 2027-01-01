// a pinça e o mapa: node testes/mapa.cjs pinca|lugares|barra|casa|abre [lugares]|chao|leve|clima ; TELA=360x640 FOTOS=pasta
const { chromium } = require('playwright');
(async () => {
  const parte = process.argv[2] || 'pinca', extra = process.argv[3] || '', FOTOS = process.env.FOTOS;
  let ruim = 0;
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, extra, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message));
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text()));
  p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && ok('arquivo', false, r.url()));
  const XP = 30000, CEU = parte === 'clima' && extra !== 'noite' ? extra || 'chuva' : 'limpo', HORA = extra === 'noite' ? 21 : 9;
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', moedas: 200, regua: 2, xp: parte === 'lugares' && extra === 'novo' ? 30 : XP, fome: 90, sede: 90, banho: 90, alegria: 50, sono: 90, rel: { d: 3, t: 200, foi: true, viu: ['escola', 'passeio', 'igreja'] }, livres: [], carinhos: parte === 'amigo' ? { caramelo: 9 } : {}, estrada: 0, quando: Date.now() };
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  const entra = async () => {
    await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&tempo=${CEU}&horas=${HORA}${parte === 'leve' ? '&forca=0' : '&forca=2'}`);
    await p.waitForFunction(() => document.body.classList.contains('pronto'));
    await p.evaluate(() => { __capi.desenha(false); window.anda = async (s, f) => { for (let i = 0; i < Math.round(s * 30); i++) { if (f && f()) return true; __capi.passo(1 / 30); for (let j = 0; j < 6; j++) await null; if (i % 30 === 0) await new Promise((r) => setTimeout(r)); } return !f; }; });
    await clica('#b-jogar-ja'); await p.waitForSelector('[data-p]', { state: 'attached' }); await seca(); await p.waitForTimeout(300); await clica('[data-p]'); await p.waitForTimeout(300); await seca(); await anda(.5);
    await p.evaluate(() => document.querySelector('#janela.on .fechar, #b-oba')?.click()); await p.waitForTimeout(300);
  };
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), clica = (q) => p.evaluate((q) => { const x = document.querySelector(q); if (!x) throw new Error('não achei ' + q); x.click(); }, q);
  const anda = (s) => p.evaluate((s) => window.anda(s), s), est = () => p.evaluate(() => JSON.parse(JSON.stringify(__capi.e)));
  const vai = async (l) => { await p.evaluate((l) => __capi.vai(l), l); await seca(); await anda(1); };
  const foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => __capi.desenha(true)); await p.waitForTimeout(700); await p.screenshot({ path: `${FOTOS}/${parte}_${extra || 'x'}_${n}_${w}.png` }); await p.evaluate(() => __capi.desenha(false)); };
  const dentro = (q) => p.evaluate((q) => [...document.querySelectorAll(q)].filter((x) => x.offsetParent).map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { q: (x.textContent || x.className).trim().slice(0, 20), fora: r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1, min: Math.round(Math.min(r.width, r.height)), toca: !!t && (t === x || x.contains(t)) }; }), q);
  const cabe = async (n, q, min = 40) => { const l = await dentro(q); ok(n, l.length > 0 && l.every((x) => !x.fora && x.toca && x.min >= min), l.some((x) => x.fora || !x.toca || x.min < min) || !l.length ? JSON.stringify(l) : `${l.length}`); };

  await entra();
  const cdp = await p.context().newCDPSession(p);
  const toque = (type, l) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
  /** Pinça de verdade: dois dedos, da distância `de` até `ate`, em volta do ponto. */
  const pinca = async (de, ate, x = w / 2, y = h * 0.45, solta = true) => {
    const d = (q) => [[x - q / 2, y - q / 4], [x + q / 2, y + q / 4]];
    await toque('touchStart', [d(de)[0]]); await toque('touchStart', d(de));
    for (let i = 1; i <= 10; i++) { await toque('touchMove', d(de + ((ate - de) * i) / 10)); await anda(1 / 30); }
    if (solta) { await toque('touchEnd', [d(ate)[0]]); await toque('touchEnd', []); }
    await anda(0.2);
  };
  const dedo = async (x0, y0, x1 = x0, y1 = y0) => { await toque('touchStart', [[x0, y0]]); for (let i = 1; i <= 6; i++) if (x1 !== x0 || y1 !== y0) { await toque('touchMove', [[x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6]]); await anda(1 / 30); } await toque('touchEnd', []); };
  const z = () => p.evaluate(() => { const q = __capi.pinca(); return { u: +q.u.toFixed(2), m: +q.subiu.toFixed(2), x: +q.p.x.toFixed(2), z: +q.p.z.toFixed(2), mapa: document.body.classList.contains('no-mapa'), perto: document.body.classList.contains('no-perto'), longe: document.body.classList.contains('no-longe'), bairro: __capi.rua().bairro, vista: !!__capi.cam.view?.enabled, near: __capi.cam.near, far: __capi.cam.far }; });
  const nomes = () => p.evaluate(() => [...document.querySelectorAll('#mapa button.on')].map((b) => b.textContent));
  /** Onde um ponto da cidade cai na tela. */
  const naTela = (x, y, zz) => p.evaluate(([x, y, zz]) => { const v = __capi.cam.position.clone().set(x - __capi.rua().longe, y, zz).project(__capi.cam); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }, [x, y, zz]);
  await vai('vila'); await anda(6);
  if (parte === 'pinca') {
    const c0 = await p.evaluate(() => __capi.cam.position.toArray());
    ok('o mundo de fora já está pronto', await p.evaluate(() => __capi.pinca().mundo?.pronto));
    await pinca(260, 90); let a = await z();
    ok('juntar os dedos sobe a câmera', a.m > 0.4 && a.mapa, JSON.stringify(a)); await foto('sobe');
    ok('não virou de bairro nem abriu nada', a.bairro === 3 && !(await p.evaluate(() => !!document.querySelector('#janela.on') || __capi.rua().andando)));
    await pinca(260, 60); a = await z(); ok('junta de novo: a ilha toda, e para no limite', a.m === 1, JSON.stringify(a));
    ok('os nomes dos bairros aparecem', (await nomes()).join().includes('Centro') && !(await nomes()).includes('Mercado'), (await nomes()).join());
    { const l = (await dentro('#mapa button.on')).filter((x) => !x.fora); ok('dá para tocar nos nomes', l.length > 2 && l.every((x) => x.toca && x.min >= 26), JSON.stringify(l)); } await foto('ilha');
    const x0 = (await z()).x; await dedo(w * 0.3, h * 0.6, w * 0.8, h * 0.6); await anda(0.5); a = await z(); ok('arrastar com um dedo anda pelo mapa', a.x < x0 - 4 && a.mapa, `${x0} → ${a.x}`); await foto('lado');
    for (let i = 0; i < 5; i++) await dedo(w * 0.1, h * 0.6, w * 0.95, h * 0.6); await anda(1); a = await z(); ok('não sai da ilha', a.x > -36 && a.x < -10, a.x);
    await pinca(80, 200); a = await z(); ok('abrir os dedos desce de novo', a.m < 0.62 && a.m > 0.1, JSON.stringify(a));
    ok('perto, aparecem os nomes dos prédios', (await nomes()).length > 0, (await nomes()).join());
    ok('o voltar do Android fecha o mapa', await p.evaluate(() => __voltar())); await anda(2.5); a = await z(); ok('voltou para ela', a.u === 0 && !a.mapa, JSON.stringify(a));
    const c1 = await p.evaluate(() => __capi.cam.position.toArray()); ok('a câmera da rua ficou igual', c1.every((v, i) => Math.abs(v - c0[i]) < 0.01) && a.near === 0.1 && a.far === 80, c1.map((v) => v.toFixed(2)).join());
    ok('o chão e o mar de perto voltaram', await p.evaluate(() => { const g = __capi.cenarios.vila.grupo; return g.getObjectByName('chao').visible && g.getObjectByName('mar-perto').visible && !g.getObjectByName('mundo').visible; }));
    await pinca(100, 240); a = await z(); ok('abrir os dedos na rua chega perto', a.u > 0.5 && a.perto && a.vista, JSON.stringify(a)); await foto('perto');
    await pinca(220, 100); await anda(1); a = await z(); ok('juntar os dedos de novo volta ao normal', Math.abs(a.u) < 0.2, JSON.stringify(a)); await p.evaluate(() => __capi.pinca().fecha()); await anda(2);
    await dedo(w / 2, h * 0.5, w * 0.1, h * 0.5); await anda(0.3); ok('arrastar para o lado ainda muda de bairro', await p.evaluate(() => __capi.rua().andando)); await p.evaluate(() => window.anda(14, () => !__capi.rua().andando)); a = await z(); ok('chegou no bairro do lado', a.bairro === 4, a.bairro);
    await pinca(260, 60); a = await z(); ok('o mapa abre em cima do bairro de agora', Math.abs(a.x - 9) < 5, a.x);
    ok('sem dedo perdido depois da pinça', await p.evaluate(() => __capi.pinca().dedos.size === 0));
  }
  if (parte === 'lugares') {
    const lugares = await p.evaluate(() => __capi.predios); const lista = extra === 'novo' ? ['aeroporto', 'cinema', 'mercado'] : ['mercado', 'cinema', 'aeroporto', 'praia', 'igreja'];
    for (const l of lista) {
      if ((await p.evaluate(() => __capi.onde())) !== 'vila') await vai('vila'); await anda(1);
      await pinca(300, 60); await anda(1); let a = await z(); ok(`${l}: os dois dedos abrem o mapa`, a.mapa && a.m > 0.85, a.m);
      const [x, zz, y] = lugares[l]; await p.evaluate((x) => { const q = __capi.pinca(); q.p.x = x; }, x); await pinca(110, 190, w / 2, h * 0.5); await anda(0.3);
      const [tx, ty] = await naTela(x, y * 0.4, zz); await dedo(tx, ty); await anda(0.3);
      const preso = await p.evaluate(() => !!document.querySelector('#janela.on #b-missoes'));
      if (extra === 'novo' && l !== 'mercado') { ok(`${l}: fechado, conta em que nível abre`, preso); await foto(`preso_${l}`); await p.evaluate(() => document.querySelector('#janela.on .fechar').click()); await anda(2); ok(`${l}: a câmera voltou`, (await z()).u === 0); continue; }
      ok(`${l}: o toque leva até lá`, (await p.evaluate(() => __capi.rua().andando)), `${Math.round(tx)},${Math.round(ty)}`);
      await anda(1.2); a = await z(); ok(`${l}: o mapa fecha enquanto ela vai`, a.u > -0.12, a.u); if (l === 'cinema') await foto('indo');
      await p.evaluate(() => window.anda(26, () => !__capi.rua().andando)); await p.waitForTimeout(900); await seca(); await anda(1);
      const onde = await p.evaluate(() => [__capi.onde(), document.querySelector('#janela').className, !!__capi.historia()?.ativa].join()); ok(`${l}: chegou`, l === 'cinema' || l === 'aeroporto' ? /on/.test(onde.split(',')[1]) || /true/.test(onde) : onde.startsWith(l), onde);
      await p.evaluate(() => { for (let i = 0; i < 4 && (document.querySelector('#janela.on') || __capi.historia()?.ativa); i++) __voltar(); }); await seca(); await anda(1);
    }
  }
  /** O que ainda está na frente do chão, tirando o topo e a barra dos cômodos. */
  const frente = () => p.evaluate(() => [...document.querySelectorAll('#ui button, #bandeja, #puxador, #bandeja > *')].filter((b) => b.offsetParent && !b.closest('#mapa, header, nav, #janela') && b.checkVisibility({ opacityProperty: true, visibilityProperty: true })).filter((b) => { const q = b.getBoundingClientRect(); return q.width > 4 && q.right > 2 && q.left < innerWidth - 2 && q.bottom > 2 && q.top < innerHeight - 2; }).map((b) => b.id || b.className || b.textContent));
  const barra = (l) => p.evaluate((l) => { const r = document.querySelector(`nav [data-lugar=${l}]`).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return { x, y, toca: !!document.elementFromPoint(x, y)?.closest(`nav [data-lugar=${l}]`) }; }, l);
  if (parte === 'barra') {
    ok('o botão da pinça não existe mais', !(await p.evaluate(() => !!document.querySelector('#b-pinca'))));
    for (const l of ['cozinha', 'quarto', 'banho', 'quintal', 'vila']) {
      await vai(l); await p.waitForTimeout(500); const antes = await frente();
      await pinca(240, 50); await anda(1.2); await p.waitForTimeout(500); let a = await z(); ok(`${l}: juntar os dedos afasta`, l === 'vila' ? a.mapa : a.longe, JSON.stringify(a.u));
      { const f = await frente(); ok(`${l}: nenhum ícone na frente`, !f.length, f.join()); }
      await cabe(`${l}: o topo continua`, 'header button', 30); await cabe(`${l}: a barra dos cômodos continua`, 'nav button'); await foto(l);
      const q = await barra(l); await dedo(q.x, q.y); await p.waitForTimeout(600); await anda(2.5); a = await z(); ok(`${l}: um toque na barra volta ao normal`, q.toca && a.u === 0 && !a.longe && !a.mapa && (await p.evaluate(() => __capi.onde())) === l, JSON.stringify(a));
      const depois = await frente(); ok(`${l}: os botões voltam todos`, antes.every((x) => depois.includes(x)), antes.filter((x) => !depois.includes(x)).join());
    }
    await vai('cozinha'); await pinca(240, 50); await anda(1); { const q = await barra('quarto'); await dedo(q.x, q.y); } await p.waitForTimeout(900); await seca(); await anda(1); const a = await z(); ok('com a câmera afastada, a barra também troca de cômodo', (await p.evaluate(() => __capi.onde())) === 'quarto' && a.u === 0 && !a.longe, JSON.stringify(a));
    // os dedos podem cair em cima de qualquer botão
    for (const [l, onde] of [['cozinha', '#puxador'], ['cozinha', '#b-bolsa'], ['quarto', '#bandeja'], ['banho', '#bandeja'], ['quintal', '#b-horta']]) {
      await vai(l); await p.waitForTimeout(400); const c = await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, onde);
      const de = [w * 0.5, h * 0.3]; await toque('touchStart', [c]); await toque('touchStart', [c, de]); for (let i = 1; i <= 10; i++) { const k = i / 14; await toque('touchMove', [[c[0] + (w / 2 - c[0]) * k, c[1] + (h * 0.45 - c[1]) * k], [de[0], de[1] + (h * 0.45 - de[1]) * k]]); await anda(1 / 30); } await toque('touchEnd', [de]); await toque('touchEnd', []); await anda(1); await p.waitForTimeout(300);
      const a = await z(); ok(`${l}: a pinça também vale com um dedo em ${onde}`, a.u < -0.3 && a.longe && !(await p.evaluate(() => !!document.querySelector('#janela.on'))) && (await p.evaluate(() => __capi.onde())) === l, a.u); await p.evaluate(() => __capi.pinca().zera());
    }
  }
  if (parte === 'chao') {
    // a câmera afastada mostra o chão inteiro: toda sujeira aparece livre, e o toque limpa sem trazer os botões de volta
    for (const l of ['cozinha', 'banho', 'quarto']) {
      await p.evaluate(({ l }) => { __capi.e.cuida.sujo[l] = [0, 1, 2, 3, 4, 5]; }, { l }); await vai(l); await p.waitForTimeout(400); await anda(0.5);
      const onde = () => p.evaluate(() => { const c = __capi, t = document.querySelector('#tela'); return c.cuida().pecas.map((q) => { const v = q.caixa.getCenter(c.cam.position.clone()).project(c.cam), x = ((v.x + 1) / 2) * innerWidth, y = ((1 - v.y) / 2) * innerHeight; return { k: q.k, x: Math.round(x), y: Math.round(y), livre: x > 6 && x < innerWidth - 6 && y > 6 && y < innerHeight - 6 && document.elementFromPoint(x, y) === t }; }); });
      const a0 = await onde(), tapadas = a0.filter((q) => !q.livre); await foto(`${l}_antes`);
      await pinca(240, 50); await anda(1.2); await p.waitForTimeout(500); const a1 = await onde(); ok(`${l}: afastando, toda a sujeira fica livre para tocar`, a1.length === a0.length && a1.length > 3 && a1.every((q) => q.livre), `antes ${tapadas.length} de ${a0.length} tapadas; depois ${a1.filter((q) => !q.livre).map((q) => `${q.k}:${q.x},${q.y}`).join() || 0}`); await foto(`${l}_longe`);
      const alvo = a1.find((q) => tapadas.some((t) => t.k === q.k)) ?? a1[0], tem = () => p.evaluate((k) => __capi.cuida().pecas.some((q) => q.k === k), alvo.k);
      for (let i = 0; i < 3 && (await tem()); i++) { const q = (await onde()).find((x) => x.k === alvo.k); await dedo(q.x + 7, q.y + 5); await p.waitForTimeout(80); await anda(0.9); if (i === 0) await foto(`${l}_limpando`); }
      let a = await z(); ok(`${l}: limpou a que ficava atrás de um ícone`, !(await tem()), `peça ${alvo.k}, tapada antes: ${tapadas.some((t) => t.k === alvo.k)}`); ok(`${l}: esfregar não fecha a câmera aberta`, a.longe && a.u < -0.3, a.u);
      for (let v = 0; v < 30 && (await p.evaluate(() => __capi.cuida().pecas.length)); v++) { const q = (await onde())[0]; await dedo(q.x, q.y); await p.waitForTimeout(60); await anda(0.8); }
      ok(`${l}: dá para limpar tudo de longe`, !(await p.evaluate(() => __capi.cuida().pecas.length))); await anda(1); await p.waitForTimeout(400); { const f = await frente(); a = await z(); ok(`${l}: acabou e continua aberta, sem ícone na frente`, a.longe && !f.length, f.join()); }
      await pinca(90, 185); await anda(1.2); await p.waitForTimeout(600); a = await z(); ok(`${l}: abrir os dedos traz tudo de volta`, Math.abs(a.u) < 0.35 && !a.longe && (await frente()).length > 2, a.u); await p.evaluate(() => __capi.pinca().zera());
    }
  }
  if (parte === 'casa') {
    for (const l of ['cozinha', 'quarto', 'quintal', 'igreja', 'banho']) {
      await vai(l); await anda(1); await pinca(90, 210, w * 0.5, h * 0.42); let a = await z(); ok(`${l}: abrir os dedos aproxima`, a.u > 0.6 && a.vista, JSON.stringify(a.u)); await foto(l);
      await pinca(240, 60); await anda(1.2); a = await z(); ok(`${l}: juntar os dedos afasta e mostra mais do lugar`, a.u < -0.3 && a.longe, JSON.stringify(a.u)); await pinca(100, 170); await anda(1.2); a = await z(); ok(`${l}: abrir de novo volta ao normal`, Math.abs(a.u) < 0.2, a.u);
      await p.evaluate(() => __capi.pinca().zera());
    }
    await vai('cozinha'); await anda(2.5); await p.waitForTimeout(500); { const m = await p.evaluate(() => { const v = __capi.capi.pontoBoca(__capi.cam.position.clone()).project(__capi.cam); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }); await pinca(80, 170, w / 2 + (m[0] - w / 2) * 1.2, m[1]); } await anda(1.2); let a = await z(); ok('abrir os dedos no rosto chega perto do rosto', a.u > 0.6, a.u); await foto('rosto');
    const c = await p.evaluate(() => { const v = __capi.capi.pontoBoca(__capi.cam.position.clone()).project(__capi.cam); return [v.x, v.y]; }); ok('o rosto continua à vista', Math.abs(c[0]) < 0.35 && Math.abs(c[1]) < 0.6, c.map((v) => v.toFixed(2)).join());
    const al = (await est()).alegria; const [bx, by] = [((c[0] + 1) / 2) * w, ((1 - c[1]) / 2) * h]; await toque('touchStart', [[bx, by]]); for (let i = 0; i < 40; i++) { await toque('touchMove', [[bx + Math.sin(i * 0.9) * 34, by - 20 + Math.cos(i * 0.9) * 26]]); await anda(1 / 30); } await toque('touchEnd', []); await anda(0.3); ok('o carinho continua funcionando de perto', (await est()).alegria > al, `${al} → ${(await est()).alegria}`);
    await vai('quarto'); a = await z(); ok('trocar de cômodo volta ao normal', a.u === 0 && !a.vista);
    await pinca(80, 190); await anda(1); { const q = await p.evaluate(() => { const r = document.querySelector('.nivel').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await dedo(...q); await p.waitForTimeout(300); } await anda(1.5); a = await z(); ok('abrir um cartão desfaz o zoom', a.u === 0, a.u);
  }
  if (parte === 'abre') {
    // juntar os dedos abre a lente em todo lugar: mostra mais, sem aparecer o fim do cenário, e volta com dois toques ou sozinha
    const SALAS = ['cozinha', 'quarto', 'banho', 'igreja', 'escola', 'mercado', 'medico', 'atelie'], lista = extra ? extra.split(',') : [...SALAS, 'quintal', 'parque', 'praia', 'shopping', 'academia', 'horta'];
    /** Quanto dela cabe na tela e quantos pontos ficaram sem cenário nenhum (só o fundo). */
    const ve = () => p.evaluate(() => { const c = __capi, k = c.cam, t = k.position.clone().set(0, 0, 0).applyMatrix4(c.capi.raiz.matrixWorld).project(k), q = k.position.clone().set(0, 1, 0).applyMatrix4(c.capi.raiz.matrixWorld).project(k), alto = Math.abs(q.y - t.y);
      const [f, n] = [c.cena.background, c.cena.fog]; c.cena.background = f.clone().setRGB(1, 0, 1); c.cena.fog = null; c.rend.render(c.cena, k); const g = c.rend.getContext(), [W, H] = [g.drawingBufferWidth, g.drawingBufferHeight], b = new Uint8Array(W * H * 4); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, b); c.cena.background = f; c.cena.fog = n;
      let v = 0; for (let i = 0; i < b.length; i += 4) if (b[i] > 200 && b[i + 1] < 60 && b[i + 2] > 200) v++; return { alto: +alto.toFixed(3), vazio: +((v * 4) / b.length).toFixed(4), pos: k.position.toArray().map((x) => +x.toFixed(2)) }; });
    /** Um pedaço do cenário sem botão em cima e longe dela, perto de `x` (0 a 1 da largura). */
    const livre = (x, alt = 0.24) => p.evaluate(([x, w, h, alt]) => { const c = __capi, t = document.querySelector('#tela'), b = [0, 0.7, 1.4].map((y) => { const v = c.cam.position.clone().set(0, y, 0).applyMatrix4(c.capi.raiz.matrixWorld).project(c.cam); return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h]; }); let m = null, d = 1e9;
      for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) { const X = (i / 24) * w, Y = (j / 24) * h; if ([[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].some(([q, r]) => document.elementFromPoint(X + q, Y + r) !== t) || b.some((q) => Math.hypot(q[0] - X, q[1] - Y) < h * 0.13)) continue; const k = Math.abs(X - x * w) + Math.abs(Y - h * alt) * 0.7; if (k < d) { d = k; m = [X, Y]; } } return m ?? [x * w, h * 0.22]; }, [x, w, h, alt]);
    for (const l of lista) {
      await vai(l); await anda(1.5); const a0 = await ve(); await pinca(240, 50); await anda(1.2); let a = await z(), a1 = await ve();
      ok(`${l}: juntar os dedos abre a lente`, a.u < (l === 'academia' ? -0.2 : -0.3) && a.longe && a1.alto < a0.alto * (l === 'academia' ? 0.82 : 0.76), `${a.u} · ela ${a0.alto} → ${a1.alto}`);
      ok(`${l}: a câmera não sai do lugar`, a0.pos.every((v, i) => Math.abs(v - a1.pos[i]) < 0.06), JSON.stringify([a0.pos, a1.pos]));
      if (SALAS.includes(l)) ok(`${l}: não aparece o fim da sala`, a1.vazio <= a0.vazio, `${a0.vazio} → ${a1.vazio}`);
      await p.waitForTimeout(500); { const b = await frente(); ok(`${l}: nenhum ícone na frente`, !b.length, b.join()); } await cabe(`${l}: a barra continua`, 'nav button'); await foto(l);
      if (['cozinha', 'quarto', 'banho'].includes(l)) { for (const d of [-1, 1]) { for (let i = 0; i < 2; i++) { const q = await livre(d > 0 ? 0.7 : 0.3); await dedo(q[0], q[1], w * (d > 0 ? 0.02 : 0.98), q[1]); await anda(1); } const v = await ve(); ok(`${l}: a lente aberta também vira para o lado`, Math.abs(v.pos[0]) > 0.3, v.pos[0]); ok(`${l}: virando para o lado também não aparece`, v.vazio === 0, v.vazio); await foto(`${l}_lado${d}`); } const q = await livre(0.3); await dedo(q[0], q[1], q[0] + w * 0.5, q[1]); await anda(1); }
      const q = await livre(l === 'quintal' ? 0.05 : 0.5); for (let i = 0; i < 2; i++) { await dedo(q[0], q[1]); await p.waitForTimeout(90); } await anda(1.6); await p.evaluate(() => document.querySelector('#janela.on .fechar')?.click()); await p.waitForTimeout(400); await anda(0.3); a = await z(); ok(`${l}: dois toques voltam ao normal`, a.u === 0 && !a.vista && !a.longe, a.u);
      if (l === lista[0]) { await pinca(240, 50); await anda(10); ok('com ela longe, ainda está aberta', (await z()).u < -0.3); await anda(13); a = await z(); ok('sem mexer, volta sozinha', a.u === 0 && !a.vista, a.u); }
      await p.evaluate(() => { __capi.pinca().zera(); });
    }
  }
  if (parte === 'leve' || parte === 'clima') {
    const t = await p.evaluate(async () => { let pior = 0; const m = __capi.pinca(); return { pronto: !!m.mundo?.pronto, pior }; }); ok('montado aos poucos', t.pronto);
    await pinca(300, 60); await anda(1.2); const q = await p.evaluate(() => { const r = __capi.rend; r.shadowMap.needsUpdate = true; r.render(__capi.cena, __capi.cam); return [r.info.render.triangles, r.info.render.calls]; });
    ok('o peso do mapa cabe no celular', q[0] < (parte === 'leve' ? 560000 : 1150000) && q[1] < 460, q.join(' ')); await foto('mapa');
    if (parte === 'clima') {
      const ceu = () => p.evaluate(() => { const m = __capi.pinca().mundo, n = m.nuvens.children[0].material.color; return { chuva: !!m.pingos?.g.visible, forca: +(m.pingos?.u.uF.value ?? 0).toFixed(2), branca: n.r > 0.98 && n.g > 0.98, perto: __capi.cenarios.vila.grupo.children.some((o) => o.name === 'clima' && o.visible) }; });
      let c = await ceu();
      if (CEU === 'chuva') {
        ok('chove no mapa da ilha', c.chuva && c.forca > 0.95, JSON.stringify(c)); ok('as nuvens ficam cinza', !c.branca); ok('a chuva de perto continua escondida no mapa', !c.perto);
        ok('o som da chuva continua', await p.evaluate(() => __capi.som.quer.has('chuva')));
        const longe = await p.evaluate(() => __capi.pinca().mundo.pingos.u.uP.value); await p.evaluate(() => { const q = __capi.pinca(); q.alvo = -q.teto * 0.45; }); await anda(3); c = await ceu();
        ok('chegando perto a chuva acompanha', c.chuva && c.forca > 0.95 && (await p.evaluate(() => __capi.pinca().mundo.pingos.u.uP.value)) < longe * 0.8); await foto('meio');
        await p.evaluate(() => document.querySelector('nav [data-lugar=vila]').click()); await anda(3); c = await ceu(); ok('de volta na rua, chove de perto e a do mapa some', c.perto && c.forca === 0, JSON.stringify(c)); await pinca(300, 60); await anda(3.2);
      } else ok('sem chuva no céu, sem chuva no mapa', !c.chuva && !c.forca && c.branca, JSON.stringify(c));
    }
    await p.evaluate(() => { __capi.pinca().p.x = 20; }); await anda(1); await foto('praia'); await p.evaluate(() => { __capi.pinca().p.x = -30; __capi.pinca().p.z = -12; }); await anda(1); await foto('monte');
  }
  console.log(ruim ? `${ruim} FALHAS` : 'tudo ok'); await b.close(); process.exit(ruim ? 1 : 0);
})();
