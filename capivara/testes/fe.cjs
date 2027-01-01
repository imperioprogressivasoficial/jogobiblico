// mais sobre Deus e as surpresas: fe.cjs noe|paes|davi|belem|jonas|tempestade|pesca|moises|prateleira|gratidao|oracoes|versos|arvore|guarda|casa|quintal|cidade|passeio|album  (precisa de `npx vite preview --port 4330`)
const { chromium } = require('playwright');
(async () => {
  const parte = process.argv[2], PORTA = process.env.PORTA || 4330;
  let ruim = 0;
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 360, height: 640 } });
  p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message));
  p.on('response', (r) => { if (r.status() === 404 && !/som\/voz/.test(r.url())) ok('arquivo existe', false, r.url()); });
  const cl = async (s) => { const M = require('./mochila.cjs'); if (M.GUARDA.test(s)) return M.daMochila(p, s); await p.waitForSelector(s); await p.evaluate((s) => document.querySelector(s).click(), s); };
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina'));
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); await 0; await 0; await 0; } }, s);
  const est = () => p.evaluate(() => JSON.parse(JSON.stringify(__capi.e)));
  // fé com lixo de propósito em `guarda`
  const fe = { ouviu: ['ovelha'], frutos: ['amor'], novos: ['amor'], dias: {}, sentidos: 0, cestas: 0, gratos: 0 };
  const estado = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', xp: parte === 'prateleira' ? 0 : 900, regua: 2, moedas: 100, fome: 80, sede: 80, banho: 90, alegria: 80, sono: 80, fe, ...(parte === 'guarda' ? { fe: { ouviu: 'x', frutos: [1, 'amor', 'zzz'], novos: null, dias: [], sentidos: 'a' }, surpresas: ['lua', 'lua', 7, '<b>'] } : {}), quando: Date.now() };
  await p.addInitScript((s) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', s); }, JSON.stringify(estado));
  if (parte === 'quintal') await p.addInitScript(() => { Date.prototype.getHours = () => 20; });
  await p.goto(`http://localhost:${PORTA}/?teste&festa=nenhuma`);
  await p.waitForFunction(() => document.body.classList.contains('pronto'));
  await p.evaluate(() => __capi.desenha(false));
  await cl('#b-jogar-ja'); await cl('[data-p]');
  await p.waitForFunction(() => !document.body.classList.contains('comecando') && !document.querySelector('#janela.on')); await seca();
  await p.waitForTimeout(400); await seca(); await anda(1);

  /** Joga a história fazendo o gesto que ela pede, sem fotos. */
  const joga = async (id) => {
    await p.evaluate((id) => __capi.historia().comeca(id), id);
    await p.waitForFunction(() => __capi.historia().teatro); await seca();
    return p.evaluate(async () => {
      const k = __capi, tela = document.querySelector('canvas#tela') ?? k.rend.domElement, gestos = {};
      const roda = async (n) => { for (let i = 0; i < n; i++) { k.passo(1 / 30); await 0; await 0; await 0; await 0; } };
      const ev = (t, q) => k.historia().palco?.tela.dispatchEvent(new PointerEvent(t, { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 }));
      for (let volta = 0; volta < 260; volta++) {
        await roda(24);
        if (volta % 8 === 0) await new Promise((r) => setTimeout(r, 0));
        const T = k.historia().teatro;
        if (document.querySelector('#janela.on .fe-pergunta')) return { gestos, volta };
        if (!T) return { gestos, volta, fechou: true };
        const g = T.gesto; if (!g) continue;
        gestos[g.tipo] = (gestos[g.tipo] ?? 0) + 1;
        const xy = (v) => T.p.naTela(v), a = xy(g.de());
        ev('pointerdown', a);
        if (g.tipo === 'toca') await roda(1);
        else if (g.tipo === 'segura') await roda(80);
        else if (g.tipo === 'gira') for (let i = 0; i < 40 && T.gesto; i++) { ev('pointermove', { x: a.x + Math.cos(i / 2) * 60, y: a.y + Math.sin(i / 2) * 60 }); await roda(1); }
        else { const z = xy(g.para()); for (let i = 1; i <= 14 && T.gesto; i++) { ev('pointermove', { x: a.x + (z.x - a.x) * i / 14, y: a.y + (z.y - a.y) * i / 14 }); await roda(1); } }
        ev('pointerup', a);
      }
      return { gestos, demorou: true };
    });
  };
  if (['noe', 'paes', 'davi', 'belem', 'jonas', 'tempestade', 'pesca', 'moises'].includes(parte)) {
    await p.evaluate(() => __capi.vai('igreja')); await anda(1.8);
    const m0 = (await est()).moedas, geo0 = await p.evaluate(() => __capi.rend.info.memory.geometries);
    const r = await joga(parte);
    ok('chega ao fim com a criança participando', !r.demorou && !r.fechou && Object.values(r.gestos).reduce((a, c) => a + c, 0) >= 4, JSON.stringify(r));
    ok('pergunta com três respostas', await p.locator('#janela [data-r]').count() === 3);
    await cl('#janela [data-r="1"]'); ok('errar não fecha nem castiga', await p.locator('#janela [data-r="1"].fora').count() === 1 && (await est()).moedas === m0);
    await cl('#janela [data-r="0"]'); await p.waitForSelector('.fe-fim');
    ok('capa, versículo e referência', await p.evaluate(() => { const i = document.querySelector('.fe-capa'); return i.complete && i.naturalWidth > 100 && !!document.querySelector('.fe-fim cite').textContent; }), await p.locator('.fe-fim cite').textContent());
    await cl('#b-oba'); await p.waitForFunction(() => !__capi.historia().ativa); await seca(); await p.waitForTimeout(900);
    const e = await est();
    ok('ficou guardada e valeu 5 moedas', e.fe.ouviu.includes(parte) && e.moedas === m0 + 5, e.moedas - m0);
    ok('ela voltou para a igreja', await p.evaluate(() => __capi.capi.raiz.visible && document.body.dataset.lugar === 'igreja'));
    // sair no meio não deixa nada fora do lugar
    await p.evaluate((id) => __capi.historia().comeca(id), parte); await p.waitForFunction(() => __capi.historia().teatro); await seca(); await anda(4);
    await cl('#palco .sai'); await p.waitForFunction(() => !__capi.historia().ativa); await seca();
    ok('dá para sair no meio', await p.evaluate(() => __capi.capi.raiz.visible && !document.body.classList.contains('ajudando')));
    ok('não vaza memória do desenho', await p.evaluate(() => __capi.rend.info.memory.geometries) - geo0 < 90, `${geo0} e depois ${await p.evaluate(() => __capi.rend.info.memory.geometries)}`);
  }
  if (parte === 'prateleira') {
    await p.evaluate(() => __capi.vai('igreja')); await anda(1.8); await require('./copa.cjs')(p); await cl('#b-historia');
    ok('doze histórias', await p.locator('.fe-livros [data-h]').count() === 12);
    ok('capas carregam', await p.evaluate(async () => { const l = [...document.querySelectorAll('.fe-livros img')]; await Promise.all(l.map((i) => i.decode().catch(() => 0))); return l.every((i) => i.naturalWidth > 0); }));
    ok('no nível 1 abrem as quatro antigas, Noé e Jonas', await p.locator('.fe-livros .fechada').count() === 6, await p.locator('.fe-livros .fechada').count());
    ok('a que já ouviu tem estrela', await p.locator('.fe-livros .lida').count() === 1);
    await cl('.fe-livros .fechada'); ok('a fechada explica e não abre', await p.evaluate(() => !__capi.historia().ativa && !!document.querySelector('.fe-livros')));
    await cl('[data-h="1"]'); for (let i = 0; i < 4; i++) { await cl('#b-segue'); await p.waitForTimeout(120); }
    await p.waitForSelector('#b-denovo'); ok('a antiga também ganhou pergunta', await p.locator('.fe-junto [data-r]').count() === 3);
    await cl('.fe-junto [data-r="0"]'); await p.waitForFunction(() => !document.querySelector('.fe-junto [data-r]')); ok('e marca como ouvida', (await est()).fe.ouviu.length === 2);
  }
  if (parte === 'gratidao') {
    await p.evaluate(() => __capi.vai('igreja')); await anda(1.8); const m0 = (await est()).moedas; await cl('#b-grato');
    ok('doze figuras', await p.locator('[data-g]').count() === 12); for (const g of [0, 1, 2, 3]) await cl(`[data-g="${g}"]`);
    ok('no máximo três', await p.locator('[data-g][aria-pressed=true]').count() === 3); await cl('#b-gratos'); await p.waitForSelector('.fe-sobe figure'); ok('as figuras sobem', await p.locator('.fe-sobe figure').count() === 3);
    await p.waitForFunction(() => !document.body.classList.contains('orando')); await p.waitForTimeout(300); const e = await est(); ok('três moedas e conta guardada', e.moedas === m0 + 3 && e.fe.gratos === 3, `${e.moedas - m0} ${e.fe.gratos}`);
  }
  if (parte === 'oracoes') {
    await p.evaluate(() => __capi.vai('igreja')); await anda(1.8);
    for (const o of ['acordar', 'comer', 'dormir', 'medo', 'triste']) { await cl('#b-oracoes'); await cl(`[data-o="${o}"]`); await p.waitForSelector('.fe-reza'); ok(o, await p.evaluate(() => document.querySelector('.fe-reza').textContent.length > 15 && document.querySelector('#janela cite').textContent.includes(':')), await p.locator('#janela cite').textContent()); await cl('#b-amem'); await p.waitForTimeout(250); await anda(0.3); }
    ok('prêmio de atividade', (await est()).moedas <= 100 + 3 + 8, (await est()).moedas);
  }
  if (parte === 'versos') {
    await p.evaluate(() => __capi.vai('igreja')); await anda(1.8); await cl('#b-versos');
    for (let i = 0; i < 3; i++) { await p.waitForFunction((i) => document.querySelectorAll('.bolinhas .foi').length === i, i); ok('três palavras', await p.locator('.fe-palavras [data-p]').count() === 3); const t = await p.locator('#janela blockquote').textContent(); await p.evaluate(() => { const ver = __capi.historia().certas; const c = [...document.querySelectorAll('.fe-palavras [data-p]')]; c.find((x) => ver.includes(x.dataset.p)).click(); }); await p.waitForFunction(() => document.querySelector('#janela u.foi') || !document.querySelector('#janela.on')); console.log('   ', t.replace(/\s+/g, ' ')); await p.waitForTimeout(2100); }
    ok('cinco moedas', (await est()).moedas === 105, (await est()).moedas);
  }
  if (parte === 'arvore') {
    await p.evaluate(() => { const e = __capi.e, h = new Date().toLocaleDateString('pt-BR'); e.hoje = { dia: h, feitos: ['musica', 'conta', 'pet_x', 'ajuda_x', 'historia_noe'], viu: ['orou', 'limpou'], missoes: [] }; e.sentiu = { medo: 1 }; });
    for (let i = 0; i < 9; i++) await anda(1.4);
    let e = await est(); ok('cada gesto deu um fruto', e.fe.frutos.length === 9, e.fe.frutos.join()); ok('a bolinha avisa', await p.locator('#b-arvore.novo').count() === 1);
    await p.evaluate(() => __capi.vai('igreja')); await anda(1.8); const m0 = e.moedas; await cl('#b-arvore'); await p.waitForFunction(() => __capi.historia().teatro); await seca();
    const n = await p.evaluate(async () => { const k = __capi; let n = 0; for (let i = 0; i < 220 && k.historia().ativa && !k.e.fe.cestas; i++) { for (let j = 0; j < 12; j++) { k.passo(1 / 30); await 0; await 0; await 0; } const T = k.historia().teatro, g = T?.gesto; if (!g) continue; const q = T.p.naTela(g.de()); T.p.tela.dispatchEvent(new PointerEvent('pointerdown', { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 })); T.p.tela.dispatchEvent(new PointerEvent('pointerup', { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 })); n++; } return n; });
    await anda(4); e = await est(); ok('colheu os nove no cesto', e.fe.cestas === 1 && !e.fe.frutos.length, n); ok('a colheita vale até 5 moedas', e.moedas - m0 <= 5 && e.moedas > m0, e.moedas - m0);
    await anda(0.5); await p.evaluate(() => __capi.passo(0.01)); ok('não renasce no mesmo dia', !(await est()).fe.frutos.length);
  }
  if (parte === 'guarda') { const e = await est(); ok('lixo no guardado não quebra', Array.isArray(e.fe.ouviu) && e.fe.frutos.join() === 'amor' && typeof e.fe.sentidos === 'number', JSON.stringify(e.fe)); ok('surpresas só com texto conhecido e sem repetir', e.surpresas.join() === 'lua', e.surpresas.join()); }

  /* ---------- surpresas ---------- */
  /** Toca com o rato de verdade, num ponto do mundo ou num pedaço da tela {x, y}. Se ficou fora da vista, arrasta o cômodo até aparecer, como a criança faz. */
  const mira = (q) => p.evaluate((q) => { const k = __capi; let x, y; if (Array.isArray(q)) { k.cam.updateMatrixWorld(); const v = k.capi.raiz.position.clone().set(...q).project(k.cam); x = (v.x + 1) / 2 * innerWidth; y = (1 - v.y) / 2 * innerHeight; } else { x = q.x * innerWidth; y = q.y; } return { x, y, livre: x > 4 && x < innerWidth - 4 && y > 0 && document.elementFromPoint(x, y) === k.rend.domElement }; }, q);
  const toca = async (q) => {
    let r = await mira(await q());
    for (const lado of [0.02, 0.98, 0.3, 0.98]) { if (r.livre) break; await p.mouse.move(180, 128); await p.mouse.down(); await p.mouse.move(360 * lado, 128, { steps: 5 }); await p.mouse.up(); await anda(1.2); r = await mira(await q()); }
    if (r.livre) await p.mouse.click(r.x, r.y);
    return (r.livre ? '' : 'FORA ') + (r.x | 0) + ',' + (r.y | 0);
  };
  const acha = async (id, l, pontos, espera = 5) => {
    if (await p.evaluate(() => document.body.dataset.lugar) !== l) { await p.evaluate((l) => __capi.vai(l), l); await anda(1.6); }
    const m0 = (await est()).moedas; let onde = '';
    for (const q of pontos) { onde += ' ' + await toca(async () => typeof q === 'string' ? p.evaluate((n) => { const v = __capi.surpresas().onde(n); return v && [v.x, v.y, v.z]; }, q) : q); await anda(0.35); }
    let e; for (let i = 0; i < espera * 2; i++) { await anda(0.5); await p.waitForTimeout(20); e = await est(); if (e.surpresas.includes(id)) break; }
    ok(id, e.surpresas.includes(id) && e.moedas - m0 >= 1 && e.moedas - m0 <= 3 && !onde.includes('FORA'), `${e.moedas - m0} moedas, dedo em${onde}`);
    await anda(1.2);
  };
  const LUGAR = {
    casa: async () => { await acha('radio', 'cozinha', ['radio']); await acha('paes', 'cozinha', ['toaster', 'toaster', 'toaster']); await acha('meia', 'banho', ['washer', 'washer', 'washer']); await acha('belem', 'quarto', ['vidro', 'vidro', 'vidro']); await anda(8); await acha('urso', 'quarto', ['bear', 'bear', 'bear']); await acha('vagalumes', 'quarto', [{ x: 0.95, y: 118 }, { x: 0.95, y: 128 }, { x: 0.95, y: 138 }, { x: 0.95, y: 148 }]); },
    quintal: async () => { await acha('lua', 'quintal', ['lua']); await acha('borboleta', 'quintal', ['borboleta', 'borboleta', 'borboleta'], 8); await anda(6); await acha('arco', 'quintal', [{ x: 0.3, y: 110 }, { x: 0.45, y: 125 }, { x: 0.3, y: 110 }, { x: 0.4, y: 100 }]); await acha('passarinho', 'quintal', [], 30); },
    cidade: async () => { await p.evaluate(() => { __capi.e.fe.ouviu.push('noe'); }); await acha('pomba', 'vila', ['pomba']); await acha('vitral', 'igreja', [[-1.42, 2.6, -2.59], [1.42, 2.6, -2.59]]); await acha('laranjas', 'mercado', ['displayfruit', 'displayfruit', 'displayfruit']); await acha('novelo', 'atelie', ['novelo'], 30); },
    passeio: async () => { await acha('ovelha', 'parque', ['ovelha']); await acha('zaqueu', 'parque', ['zaqueu', 'zaqueu', 'zaqueu']); await acha('caracol', 'academia', ['caracol']); await p.evaluate(() => __capi.vai('praia')); await anda(1.6); await p.evaluate(() => __capi.praia().bichos.sai()); await acha('peixao', 'praia', [[0.4, 0, -7], [0.4, 0, -7], [0.4, 0, -7]]); },
  };
  // aqui só as dezenove especiais: as descobertas do dia ficam para o descobertas.cjs
  await p.evaluate(() => { __capi.e.caderno.hoje = []; });
  if (LUGAR[parte]) await LUGAR[parte]();
  if (parte === 'album') {
    ok('botão em casa', await p.locator('#b-surpresas').isVisible()); await cl('#b-surpresas'); await cl('.ds-abas [data-p="especial"]'); ok('dezenove figurinhas', await p.locator('.sp-grade [data-s]').count() === 19);
    ok('figuras carregam', await p.evaluate(async () => { const l = [...document.querySelectorAll('.sp-grade img')]; await Promise.all(l.map((i) => i.decode().catch(() => 0))); return l.every((i) => i.naturalWidth > 0); }));
    await cl('[data-s="lua"]'); ok('a sombra dá a dica', (await p.locator('.sp-dica').textContent()).includes('quintal'), await p.locator('.sp-dica').textContent()); await cl('#janela .fechar'); await p.waitForTimeout(300);
    const m0 = (await est()).moedas; await p.evaluate(() => { __capi.surpresas().achou('lua', __capi.capi.raiz.position.clone()); __capi.surpresas().achou('lua', __capi.capi.raiz.position.clone()); }); ok('paga uma vez só', (await est()).moedas === m0 + 3);
    // passar por todos os lugares sem tocar em nada não dispara nem junta peça na memória
    await p.evaluate(async () => { for (const l of ['cozinha', 'banho', 'quarto', 'quintal', 'vila', 'igreja', 'mercado', 'parque', 'academia', 'atelie', 'praia']) { __capi.vai(l); for (let i = 0; i < 45; i++) { __capi.passo(1 / 30); await 0; } } }); ok('nada dispara sozinho', (await est()).surpresas.length === 1, (await est()).surpresas.join());
  }
  console.log(parte, ruim ? 'PROBLEMAS ' + ruim : 'TUDO OK');
  await b.close(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log(process.argv[2], 'FALHA', String(e).slice(0, 400)); process.exit(1); });
