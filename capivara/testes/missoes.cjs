// as missões grandes: node testes/missoes.cjs lista | mapa <nível,…> | cena <nível,…> [segundos,…] | fim <nível,…> [segundos,…] | cenas <de-até ou nível,nível> | fluxo <nível> | telas | salvo ; IDADE=0..2 TELA=360x640 FOTOS=pasta FORCA=0
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [, , parte = 'lista', a = '1', c4 = ''] = process.argv, FOTOS = process.env.FOTOS || '/tmp/missoes', idade = +(process.env.IDADE || 0); let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number), ns = a.split(',').map(Number), xpDe = (n) => 30 * (n - 1) ** 2;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 1 }); p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const nv = parte === 'cenas' || parte === 'lista' || parte === 'salvo' ? 100 : parte === 'telas' ? 7 : Math.max(...ns.filter((x) => x > 0), 1);
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 300, regua: 2, xp: xpDe(nv), idade, fome: 90, sede: 90, banho: 90, alegria: 80, sono: 90, tem: [], usa: {}, despensa: {}, rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, quando: Date.now(), livres: [], hoje: { dia: new Date().toLocaleDateString('pt-BR'), feitos: ['escovou'] }, grandes: {} };
  if (parte === 'salvo') E.grandes = { 1: 9, 2: 1, 3: 'x', 4: -2, 101: 3, 5: 2.5, a: 1, 6: 40 };
  if (parte === 'mapa') for (const n of ns) E.grandes[n] = Math.min(8, Math.floor(n / 12) + (n > 1 ? 1 : 0));
  if (parte === 'telas') E.grandes = { 1: 9, 2: 9, 4: 1 };
  await p.addInitScript(([e, i]) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', JSON.stringify([{ id: 'a', jogador: 'Ana', nascimento: ['5a', '8a', '10a'][i] }])); localStorage.setItem('capivara.v1.a', e); }, [JSON.stringify(E), idade]);
  await p.goto(`http://localhost:${process.env.PORTA || 4392}/?teste&festa=nenhuma&tempo=limpo&horas=12${parte === 'telas' ? '&grandes' : ''}&forca=${process.env.FORCA || 1}`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
  await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; window.anda = async (s, f) => { for (let i = 0; i < Math.round(s * 30); i++) { if (f && f()) return true; __capi.passo(1 / 30); for (let j = 0; j < 8; j++) await null; } return !f; }; });
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), clica = (q) => p.evaluate((q) => document.querySelector(q).click(), q), anda = (s) => p.evaluate((s) => window.anda(s), s);
  await clica('#b-jogar-ja'); await p.waitForSelector('[data-p]', { state: 'attached' }); await seca(); await p.waitForTimeout(300); await clica('[data-p]'); await p.waitForTimeout(300); await seca();
  const foto = async (n) => { await p.evaluate(() => { const c = __capi; (c.rend ?? c.r).render(c.cena, c.cam); }); await p.waitForTimeout(60); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  const G = await p.evaluate(() => __capi.grandes().lista());
  const cabe = async (n, q, min = 40) => { const l = await p.evaluate((q) => [...document.querySelectorAll(q)].filter((x) => x.offsetParent).map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { q: (x.textContent || x.id).trim().slice(0, 24), fora: r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1, toca: !!t && (x === t || x.contains(t)), min: Math.round(Math.min(r.width, r.height)), corta: x.scrollWidth > x.clientWidth + 2 }; }), q); ok(n, l.length > 0 && l.every((x) => !x.fora && x.toca && x.min >= min), JSON.stringify(l.filter((x) => x.fora || !x.toca || x.min < min))); };
  const janela = () => p.evaluate(() => document.querySelector('#janela.on')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 260) ?? '');
  // corre uma cena até acabar (vira joguinho ou cartão), tirando fotos nos segundos pedidos
  const cena = async (n, qual, segs = [], nome = '') => {
    await p.evaluate(([n, q]) => { document.querySelector('#janela').className = ''; __capi.grandes()[q](n); }, [n, qual]); await p.waitForTimeout(60); await seca();
    let t = 0; const fim = () => p.evaluate((q) => q === 'comeca' ? !!__capi.grandes().agora : !!document.querySelector('.gr-premio'), qual);
    for (; t < 60; t += 0.5) { if (segs.length && t >= segs[0]) { segs.shift(); await foto(`${nome}_${t}`); } if (await fim()) break; if (await p.evaluate(() => !!document.querySelector('#cortina'))) { await p.waitForTimeout(80); t -= 0.499; continue; } await anda(0.5); await p.waitForTimeout(12); }
    return { t, fim: await fim() };
  };
  const sai = async (qual) => { if (qual === 'comeca') { await seca(); await p.evaluate(() => { __capi.grandes().volta(); }); } else { await clica('#b-oba'); await p.waitForTimeout(80); await seca(); await p.evaluate(() => { __capi.grandes().volta(); }); } await p.waitForTimeout(40); await seca(); await p.evaluate(() => { document.querySelector('#janela').className = ''; }); await anda(0.1); };
  // joga a etapa até o fim: pelo piloto, pelo gesto, ou (nos joguinhos antigos, que têm teste próprio) termina com três estrelas
  const joga = () => p.evaluate(async () => { const c = __capi, pal = c.grandes().partida, L = innerWidth, A = innerHeight; let t = 0, ult = 0; const toque = (q, x, y) => document.querySelector('#tela').dispatchEvent(new PointerEvent(q, { clientX: x, clientY: y, bubbles: true, pointerId: 1, isPrimary: true }));
    while (!pal.acabou && t < 260) { const j = c.jogo(), guia = !!j.piloto; if (!guia && !j.gesto) { for (let i = 0; i < 60; i++) c.passo(1 / 30); pal.fim(3); return { t: 0, acabou: true }; } if (guia && !j.acabando) j.piloto(); c.passo(1 / 30); t += 1 / 30; if (Math.round(t * 30) % 12 === 0) await null; if (guia || t - ult < 0.12 || j.preso > 0 || j.acabando || typeof j.gesto !== 'function') continue; const g = j.gesto(); if (!g) continue; const [x, y] = pal.tela(g.de); ult = t; toque('pointerdown', x, y); if (g.ate) { const [X, Y] = pal.tela(g.ate); for (let k = 1; k <= 5; k++) { toque('pointermove', x + (X - x) * k / 5, y + (Y - y) * k / 5); c.passo(1 / 60); t += 1 / 60; } toque('pointerup', X, Y); } else toque('pointerup', x, y); }
    return { t: Math.round(t), acabou: pal.acabou }; });

  if (parte === 'lista') {
    const fotos = await p.evaluate(() => __capi.grandes().lista().map((g) => [g.nivel, `./amigos/${['capi', 'coelho', 'leao', 'jumento', 'ovelha', 'tartaruga'].includes(g.quem) ? g.quem : g.quem === 'ovelha2' ? 'ovelha' : `viz_${g.quem}`}.webp`, `./fotos/gr_${g.coisa}.webp`, ...g.etapas.map(([i]) => i.startsWith('so_') ? `./sonhos/${i.slice(3)}.webp` : `./jogos/${i}.webp`)]));
    const faltam = await p.evaluate(async (l) => { const s = [...new Set(l.flatMap((x) => x.slice(1)))], r = []; for (const u of s) { const q = await fetch(u); if (!q.ok || !/image/.test(q.headers.get('content-type'))) r.push(u); } return r; }, fotos); ok('todas as figuras existem', !faltam.length, faltam.join());
    ok('uma missão para cada nível', G.length === 100 && G.every((g, i) => g.nivel === i + 1)); ok('nomes diferentes', new Set(G.map((g) => g.nome)).size === 100);
    const cedo = await p.evaluate(() => __capi.grandes().lista().flatMap((g) => g.etapas.filter(([i]) => !(__capi.grandes().desde(i) <= g.nivel)).map(([i]) => `${g.nivel}:${i}(${__capi.grandes().desde(i)})`))); ok('os joguinhos já abriram no nível da missão', !cedo.length, cedo.join(' '));
    for (const g of G) { const ids = g.etapas.map(([i]) => i); if (new Set(ids).size !== ids.length) ok(`missão ${g.nivel} não repete joguinho`, false, ids.join()); const perto = G.slice(Math.max(0, g.nivel - 3), g.nivel - 1).flatMap((x) => x.etapas.map(([i]) => i)), rep = ids.filter((i) => perto.includes(i)); if (rep.length) console.log('   perto demais', g.nivel, rep.join()); }
    console.log('prêmios', await p.evaluate(() => [1, 2, 3, 5, 8, 10, 15, 20, 30, 50, 75, 99, 100].map((n) => `${n}:${__capi.grandes().vale(n)}`).join(' ')));
    console.log('fases', await p.evaluate(() => [1, 5, 10, 20, 30, 40, 60, 90, 100].map((n) => `${n}:${__capi.grandes().dureza(n, 0).join('/')}→${__capi.grandes().dureza(n, __capi.grandes().lista()[n - 1].etapas.length - 1).join('/')}`).join(' ')));
  }
  if (parte === 'salvo') ok('missão estragada no save se conserta', await p.evaluate(() => JSON.stringify(__capi.e.grandes)) === '{"1":9,"2":1}', await p.evaluate(() => JSON.stringify(__capi.e.grandes)));
  if (parte === 'mapa') for (const n of ns) { await p.evaluate((n) => __capi.grandes().abre(n), n); await p.waitForTimeout(1100); await foto(`mapa_${n}`); await cabe(`mapa ${n}: tudo cabe e dá para tocar`, '.gr-mapa button:not(:disabled)', 36); await cabe(`mapa ${n}: o prêmio aparece`, '.gr-coisa strong', 20); }
  if (parte === 'cena' || parte === 'fim') for (const n of ns) { const q = parte === 'cena' ? 'comeca' : 'termina', r = await cena(n, q, (c4 || (parte === 'cena' ? '1,3,5,8,11,14' : '1.5,4,7,9,11')).split(',').map(Number), `${parte}_${n}`); ok(`${parte} ${n}`, r.fim, `${r.t}s`); if (parte === 'fim') { await p.waitForTimeout(700); await foto(`fim_${n}_cartao`); await cabe('o cartão do prêmio cabe', '#b-oba', 44); } await sai(q); }
  if (parte === 'cenas') { const [de, ate] = a.split('-').map(Number), quais = a.includes('-') ? Array.from({ length: ate - de + 1 }, (_, i) => de + i) : ns; for (const n of quais) for (const q of ['comeca', 'termina']) { const r = await cena(n, q); if (!r.fim || r.t > 32) ok(`cena ${q} ${n}`, false, `${r.t}s`); await sai(q); } ok(`cenas ${a}`, true); }
  if (parte === 'fluxo') for (const n of ns) {
    const g = G[n - 1], antes = await p.evaluate(() => ({ m: __capi.e.moedas, xp: __capi.e.xp }));
    await p.evaluate((n) => __capi.grandes().abre(n), n); await p.waitForTimeout(500); await clica('#b-etapa'); await p.waitForTimeout(60); await seca();
    for (let i = 0; i < 90 && !(await p.evaluate(() => __capi.grandes().agora)); i++) { await anda(0.5); await p.waitForTimeout(10); } await seca();
    ok('a história leva para a primeira etapa', (await p.evaluate(() => __capi.grandes().agora?.jogo)) === g.etapas[0][0]);
    for (let i = 0; i < g.etapas.length; i++) {
      if (i === 0) { await p.evaluate(() => __capi.grandes().partida.fim(0)); await p.waitForTimeout(150); if (n >= 5 && idade) { ok('com uma estrela só, tenta de novo', /Quase/.test(await janela()) && (await p.evaluate((n) => __capi.e.grandes[n], n)) === 0, await janela()); await p.waitForTimeout(900); await foto(`fluxo_${n}_quase`); await cabe('botões do quase', '#b-segue, #b-depois', 40); await clica('#b-segue'); await p.waitForTimeout(100); await seca(); } else { ok('passou', /Etapa feita|Última/.test(await janela()), await janela()); await p.waitForTimeout(900); await foto(`fluxo_${n}_etapa1`); await clica('#b-segue'); await p.waitForTimeout(100); await seca(); await clica('#b-etapa'); await p.waitForTimeout(100); await seca(); continue; } }
      ok(`etapa ${i + 1}: ${g.etapas[i].join(' ')}`, (await p.evaluate(() => __capi.grandes().agora?.jogo)) === g.etapas[i][0]);
      if (i === 0) await foto(`fluxo_${n}_jogo`);
      const r = await joga(); await p.waitForTimeout(150); ok(`  venceu`, r.acabou && (await p.evaluate((n) => __capi.e.grandes[n], n)) === i + 1, `${r.t}s ${await janela()}`); await p.waitForTimeout(1000); await foto(`fluxo_${n}_feita${i + 1}`); await cabe('  cartão', '#b-segue', 44);
      ok('  ainda não pagou', (await p.evaluate(() => __capi.e.moedas)) === antes.m);
      await clica('#b-segue'); await p.waitForTimeout(100); await seca();
      if (i + 1 < g.etapas.length) { await p.waitForTimeout(900); await foto(`fluxo_${n}_mapa${i + 1}`); await clica('#b-etapa'); await p.waitForTimeout(100); await seca(); }
    }
    // sai no meio do agradecimento: o prêmio espera no mapa
    await anda(2); await p.evaluate(() => window.__voltar()); await p.waitForTimeout(150); await seca(); await anda(1.2);
    ok('saiu no meio e o prêmio espera', (await p.evaluate(() => document.querySelector('#b-grande').classList.contains('pronta'))) && (await p.evaluate(() => __capi.e.moedas)) === antes.m); await foto(`fluxo_${n}_casa`);
    await clica('#b-grande'); await p.waitForTimeout(900); ok('o mapa oferece o prêmio', /Pegar prêmio/.test(await janela())); await foto(`fluxo_${n}_pega`); await clica('#b-etapa'); await p.waitForTimeout(100); await seca();
    for (let i = 0; i < 80 && !(await p.evaluate(() => !!document.querySelector('.gr-premio'))); i++) { await anda(0.5); await p.waitForTimeout(10); }
    const vale = await p.evaluate((n) => __capi.grandes().vale(n), n), d = await p.evaluate(() => ({ m: __capi.e.moedas, xp: __capi.e.xp })); ok('pagou uma vez, já guardado', d.m - antes.m >= vale && d.m - antes.m < vale + 260 && d.xp > antes.xp, `${d.m - antes.m} de ${vale}`);
    await p.waitForTimeout(900); await foto(`fluxo_${n}_premio`); await clica('#b-oba'); await p.waitForTimeout(150); await seca(); await anda(1.5); await foto(`fluxo_${n}_volta`);
    ok('voltou para casa', await p.evaluate(() => !document.body.matches('.ajudando,.jogando') && !__capi.jogo()));
    await p.evaluate((n) => __capi.grandes().termina(n), n); await p.waitForTimeout(80); await seca(); for (let i = 0; i < 80 && (await p.evaluate(() => document.body.classList.contains('ajudando'))); i++) { await anda(0.5); await p.waitForTimeout(10); } await seca(); ok('não paga de novo', (await p.evaluate(() => __capi.e.moedas)) === d.m);
  }
  if (parte === 'telas') {
    await anda(9); await p.waitForTimeout(200); await foto('casa'); await cabe('o botão da missão cabe', '#lado button', 44);
    await clica('#b-grande'); await p.waitForTimeout(900); await foto('mapa'); ok('abre a missão já começada', /nível 4/.test(await janela()), await janela()); await clica('.gr-mapa .fechar'); await p.waitForTimeout(100);
    await clica('#b-fase'); await p.waitForTimeout(900); await foto('missoes'); ok('convite nas missões do dia', !!(await p.$('.jornada .gr-convite'))); await cabe('  dá para tocar', '.gr-convite', 44);
    await clica('[data-aba=mapa]'); await p.waitForTimeout(900); await foto('estrada'); ok('bandeirinhas na estrada', (await p.evaluate(() => document.querySelectorAll('.gr-selo').length)) === 7); await clica('[data-grande="3"]'); await p.waitForTimeout(600); ok('a bandeirinha abre a missão dela', /nível 3/.test(await janela()), await janela()); await clica('.gr-mapa .fechar');
    await p.evaluate(() => { document.querySelector('.moedas').click(); }); await p.waitForTimeout(900); await foto('ganhar'); ok('convite em Ganhar moedas', !!(await p.$('.ganhar .gr-convite'))); await p.evaluate(() => { document.querySelector('.ganhar .fechar')?.click(); });
    await p.evaluate(() => { __capi.premio?.(400, 0, ''); }); for (let i = 0; i < 8; i++) { await anda(0.5); await p.waitForTimeout(300); } await foto('nivel'); ok('convite na festa do nível', !!(await p.$('#janela.on .gr-convite')), await janela());
    await p.evaluate(() => { document.querySelector('#b-oba')?.click(); }); await p.waitForTimeout(300); await p.evaluate(() => { document.querySelector('#janela').className = ''; __capi.vai('vila'); }); await anda(1); await p.evaluate(() => __capi.grandes().comeca(8)); await p.waitForTimeout(900); await seca(); await p.waitForTimeout(600); await seca(); await anda(3); await foto('davila'); ok('da cidade também começa', await p.evaluate(() => document.body.classList.contains('ajudando'))); await p.evaluate(() => window.__voltar()); await p.waitForTimeout(200); await seca(); await anda(1); ok('e volta inteira', await p.evaluate(() => !document.body.classList.contains('ajudando') && !!document.body.dataset.lugar)); await foto('voltou');
  }
  await b.close(); console.log(ruim ? `${ruim} FALHAS` : 'TUDO OK'); process.exit(ruim ? 1 : 0);
})();
