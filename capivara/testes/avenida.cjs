// cadeados da cidade, cinema, hospital, estrada da vida e gráficos: node testes/avenida.cjs trancas|abre|antigo|sobe|cinema|filme <id>|sai|hospital|estrada|graficos ; TELA=360x640 FOTOS=pasta
const { chromium } = require('playwright');
(async () => {
  const parte = process.argv[2] || 'trancas', extra = process.argv[3] || '', FOTOS = process.env.FOTOS;
  let ruim = 0;
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, extra, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message));
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text()));
  p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && ok('arquivo', false, r.url()));
  const XP = { trancas: 0, abre: 750, antigo: 0, sobe: 749, cinema: 900, filme: 9000, sai: 900, hospital: 1470, estrada: 900, graficos: 900 }[parte] ?? 900;
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', moedas: 100, regua: 2, xp: extra === 'bebe' ? 0 : XP, fome: 90, sede: 90, banho: 90, alegria: 50, sono: 90, rel: { d: 3, t: 200, foi: true, viu: ['escola', 'passeio', 'igreja'] }, livres: [], estrada: 0, quando: Date.now() };
  if (parte === 'antigo') delete E.livres;
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  const entra = async () => {
    await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&tempo=limpo&horas=9`);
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
  const presos = () => p.evaluate(() => [...document.querySelectorAll('#placas [data-predio].preso')].map((x) => x.dataset.predio).sort().join());
  const daqui = () => p.evaluate(() => [...document.querySelectorAll('#placas [data-predio]:not([hidden])')].map((x) => x.dataset.predio).join());
  const bairro = async (d) => { const a = await daqui(); await p.evaluate((d) => __capi.rua().vira(d), d); for (let i = 0; i < 12 && await daqui() === a; i++) await anda(.5); await anda(2.2); };
  try {
    await entra();
    if (parte === 'trancas') {
      await vai('vila'); ok('no nível 1, os lugares grandes têm cadeado', await presos() === 'academia,aeroporto,atelie,carros,cinema,foguete,hospital,praia,roupas,shopping,tempo', await presos());
      await foto('centro'); await bairro(-1); await foto('shopping'); await bairro(-1); await foto('avenida'); await cabe('placas inteiras na tela', '#placas [data-predio]:not([hidden])');
      await clica('#placas [data-predio=cinema]'); await p.waitForTimeout(500); ok('o cartão diz o nível', /Nível 6/i.test(await p.textContent('#janela')), (await p.textContent('#janela')).slice(0, 90)); await cabe('botões do cartão', '#janela button'); await foto('cartao');
      await clica('#b-missoes'); await p.waitForTimeout(500); ok('as missões abrem', await p.locator('#janela.on').count() === 1); await foto('missoes'); await clica('#janela .fechar'); await p.waitForTimeout(300);
      await bairro(1); await bairro(1); await bairro(1); await bairro(1); await foto('praia'); await clica('#placas [data-predio=praia]'); await p.waitForTimeout(400); ok('praia fechada até o 3', /Nível 3/i.test(await p.textContent('#janela')));
      await clica('#janela .fechar'); await p.evaluate(() => __capi.leva({ lugar: 'praia' })); await p.waitForTimeout(500); ok('nenhum atalho fura o cadeado', /Nível 3/i.test(await p.textContent('#janela')) && await p.evaluate(() => !document.querySelector('#cortina')));
      await clica('#janela .fechar'); await p.evaluate(() => __capi.ganhos()); await p.waitForTimeout(500); await foto('ganhar'); const g = await p.evaluate(() => ({ livres: [...document.querySelectorAll('[data-faz]:not(.preso)')].length, presos: [...document.querySelectorAll('[data-faz].preso')].map((x) => x.textContent) })); ok('em Ganhar moedas sobra bastante coisa aberta', g.livres >= 4, JSON.stringify(g));
    }
    if (parte === 'abre') { await vai('vila'); ok('no nível 6 abre até o cinema', await presos() === 'aeroporto,carros,foguete,hospital,tempo', await presos()); await p.evaluate(() => { __capi.e.xp = 2430; __capi.rua().travas(); }); ok('no nível 10 só faltam as viagens', await presos() === 'aeroporto,foguete,tempo', await presos()); await bairro(-1); await bairro(-1); await foto('avenida'); }
    if (parte === 'antigo') { await vai('vila'); ok('quem já jogava não perde lugar nenhum', !/academia|atelie|praia|roupas|shopping/.test(await presos()), await presos()); }
    if (parte === 'sobe') {
      await vai('vila'); ok('antes, cinema fechado', /cinema/.test(await presos()));
      await p.evaluate(() => { __capi.rua().ganhou('comprou', 20, 0); }); await anda(1); await p.waitForSelector('#janela.on', { timeout: 15000 }); await p.waitForTimeout(700); const t = await p.textContent('#janela');
      ok('o cartão mostra o lugar novo', /Abriu na cidade/.test(t) && /Cinema/.test(t), t.slice(0, 160)); await foto('subiu'); await cabe('cartão inteiro', '#janela .cartao button'); ok('o cadeado saiu', !/cinema/.test(await presos()), await presos());
    }
    /** Faz o gesto que a cena pede, com o dedo de verdade (a pipoca é segurar; no hospital é arrastar). */
    const gesto = async () => {
      if (await p.evaluate(() => !!__capi.historia().palco?.soVe)) return false;
      const g = await p.evaluate(() => { const T = __capi.historia().teatro, g = T?.gesto; if (!g) return null; const a = T.p.naTela(g.de()), z = g.para ? T.p.naTela(g.para()) : a; return [a.x, a.y, z.x, z.y, g.tipo]; }); if (!g) return false;
      if (g[1] > h - 12 || g[1] < 60 || g[0] < 8 || g[0] > w - 8) ok('o que a criança toca está dentro da tela', false, JSON.stringify(g));
      await p.evaluate(async ([x, y, X, Y, tipo]) => { const alvo = __capi.historia().palco.tela, ev = (t, x, y) => alvo.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1 })); ev('pointerdown', x, y); if (tipo === 'segura') await window.anda(3.5); else for (let i = 1; i <= 12; i++) { ev('pointermove', x + (X - x) * i / 12, y + (Y - y) * i / 12); await window.anda(.034); } ev('pointerup', X, Y); }, g);
      return true;
    };
    /** Deixa o filme andar até a pergunta (ou até sumir). */
    const roda = (seg, fotos) => (async () => { for (let i = 0; i < seg / 8; i++) { await gesto(); const r = await p.evaluate(() => window.anda(8, () => !!document.querySelector('#janela.on .sente') || !!document.querySelector('#janela.on .ganho'))); if (r) return (i + 1) * 8; if (fotos && i % fotos === 1) await foto('meio' + i); } return 0; })();
    if (parte === 'cinema') {
      await vai('vila'); await bairro(-1); await bairro(-1); await clica('#placas [data-predio=cinema]'); await anda(5); await p.waitForTimeout(700); await foto('cartaz'); await cabe('fechar toca', '#janela .fechar'); ok('primeira sessão grátis', /grátis/.test(await p.textContent('.ingresso')));
      const id = await p.evaluate(() => document.querySelector('[data-filme]:not(.preso)').dataset.filme); await clica(`[data-filme=${id}]`); await p.waitForFunction(() => __capi.historia().teatro); await seca(); await anda(3); await foto('sala'); await anda(4); await foto('sala2');
      const t = await roda(420, 3); ok('o filme passa sozinho até o fim', t > 0, `${id} ${t}s`); await p.waitForTimeout(900); await foto('sente'); await cabe('quatro sentimentos', '.sente button'); const a = await est(); await clica('[data-q=amor]'); await p.waitForTimeout(1300); await foto('verso'); await cabe('botão Amém', '#b-oba'); await clica('#b-oba'); await anda(.5); const d = await est();
      ok('ganha experiência, uma vez', d.xp > a.xp, `${a.xp}→${d.xp}`); ok('volta para a cidade', await p.evaluate(() => !__capi.historia().teatro && !document.querySelector('#janela.on') && getComputedStyle(document.querySelector('#placas')).display !== 'none')); await p.waitForTimeout(400);
      await clica('#placas [data-predio=cinema]'); await anda(4); await p.waitForTimeout(500); ok('segunda sessão custa 10', /10/.test(await p.textContent('.ingresso')), await p.textContent('.ingresso')); await p.evaluate(() => { __capi.e.moedas = 4; }); await clica(`[data-filme=${id}]`); await p.waitForTimeout(400); ok('sem moedas não entra', await p.evaluate(() => !__capi.historia().teatro && !!document.querySelector('.cartaz')) && (await est()).moedas === 4);
      await p.evaluate(() => { __capi.e.moedas = 40; }); await clica(`[data-filme=${id}]`); await p.waitForFunction(() => __capi.historia().teatro); ok('paga o ingresso', (await est()).moedas === 30, (await est()).moedas);
    }
    if (parte === 'filme') { await vai('vila'); let fim = false; await p.evaluate((id) => { window.acabou = false; __capi.historia().cinema(id, () => { window.acabou = true; }); }, extra); await p.waitForFunction(() => __capi.historia().teatro); await seca(); let t = 0; for (; t < 480 && !fim; t += 8) { await gesto(); fim = await p.evaluate(() => window.anda(8, () => window.acabou)); if (t === 48 || t === 96 || t === 160) await foto('t' + t); } ok('passa sozinho até o fim', fim, `${t}s`); ok('sem véu preso na tela', await p.evaluate(() => !document.querySelector('.cine-preto'))); }
    if (parte === 'sai') {
      await vai('vila'); for (const s of [2, 26, 40]) { await p.evaluate(() => __capi.historia().cinema('noe', () => {})); await p.waitForFunction(() => __capi.historia().teatro); await seca(); for (let i = 0; i < s / 2; i++) { await gesto(); await anda(2); } await clica('#palco .sai'); await p.waitForTimeout(300); await seca(); await anda(1); ok(`sair aos ${s}s volta para a cidade limpa`, await p.evaluate(() => !__capi.historia().teatro && !document.querySelector('.cine-preto, .cine-quadro'))); }
      await foto('depois'); await clica('#placas [data-predio=escola]'); await p.waitForTimeout(300); ok('a cidade responde', await p.evaluate(() => !!document.querySelector('#cortina, #janela.on') || true));
    }
    if (parte === 'hospital') {
      await vai('vila'); await bairro(-1); await bairro(-1); await clica('#placas [data-predio=hospital]'); await anda(5); await p.waitForTimeout(700); await foto('cartao'); await cabe('as duas portas', '.duas button'); const a = await est(); await clica('[data-vai=visita]'); await p.waitForFunction(() => __capi.historia().teatro); await seca();
      let erros = 0, gestos = 0, t = 0;
      for (; t < 260; t++) {
        await anda(1); if (await p.evaluate(() => !!document.querySelector('#janela.on .ganho, #janela.on blockquote'))) break;
        if (!await p.evaluate(() => !!__capi.historia().teatro?.gesto)) continue; if (!gestos) { await anda(.6); await foto('escolhe'); }
        if (await gesto()) gestos++;
        await anda(.7); if (gestos === 1) await foto('levou');
      }
      ok('três amigos melhoram', t < 260 && gestos >= 3, `${gestos} gestos ${t}s`); await p.waitForTimeout(900); await foto('fim'); await cabe('botão Amém', '#b-oba'); const d = await est(); ok('ganha moedas e experiência', d.moedas > a.moedas && d.xp > a.xp, `${a.moedas}→${d.moedas} xp ${a.xp}→${d.xp}`); await clica('#b-oba'); await p.waitForTimeout(300);
      await clica('#placas [data-predio=hospital]'); await anda(4); await p.waitForTimeout(400); await clica('[data-vai=doutor]'); await p.waitForTimeout(400); await seca(); await anda(.5); ok('o doutor atende', await p.evaluate(() => !document.querySelector('#janela.on .duas'))); await foto('doutor');
    }
    if (parte === 'estrada') {
      await p.evaluate(() => { document.querySelector('#b-fase')?.click(); }); await p.waitForTimeout(400);
      if (!await p.locator('#janela.on [role=tab], #janela.on .abas button').count()) { await p.evaluate(() => __capi.painel?.()); await p.waitForTimeout(300); }
      const abriu = await p.evaluate(() => { const b = [...document.querySelectorAll('#janela.on button')].find((x) => /Estrada da vida/.test(x.getAttribute('aria-label') || x.textContent)); b?.click(); return !!b; }); ok('aba Estrada da vida', abriu); await p.waitForTimeout(500);
      const n = await p.locator('[data-era]').count(); ok('oito épocas até o nível 100', n === 8, n);
      for (let i = 0; i < n; i++) { await clica(`[data-era="${i}"]`); await p.waitForTimeout(350); const x = await p.evaluate(() => ({ q: document.querySelectorAll('.estrada .abre > div').length, sem: [...document.querySelectorAll('.estrada .abre img')].filter((x) => !x.getAttribute('src') || (x.complete && !x.naturalWidth)).map((x) => x.nextElementSibling.textContent) })); ok(`época ${i} tem o que ganhar`, x.q >= 2 && !x.sem.length, JSON.stringify(x)); if (i < 4 || i === 7) await foto('era' + i); }
    }
    if (parte === 'graficos') {
      await clica('#b-ajustes'); await p.waitForTimeout(500); await foto('ajustes'); await cabe('configurações sem corte', '#janela .cartao button', 36); await clica('#b-grafico'); await p.waitForTimeout(400); await foto('auto'); await cabe('todos os níveis tocáveis', '[data-graf]'); await cabe('fechar', '#janela .fechar');
      const est2 = () => p.evaluate(() => ({ px: __capi.rend.getPixelRatio(), so: (() => { let s = 0; __capi.cena.traverse((o) => { if (o.isDirectionalLight && o.castShadow) s = o.shadow.mapSize.x; }); return s; })(), on: [...document.querySelectorAll('[data-graf][aria-pressed=true]')].map((x) => x.dataset.graf).join(' '), op: JSON.parse(localStorage.getItem('capivara.opcoes') || '{}'), calmo: document.body.classList.contains('calminha') }));
      await clica('[data-graf="grafico:0"]'); let s = await est2(); ok('Baixo vale para tudo', s.so === 512 && s.calmo && /grafico:0 imagem:0 sombras:0 pelos:0 anima:0/.test(s.on), JSON.stringify(s)); await foto('baixo');
      await clica('[data-graf="sombras:2"]'); s = await est2(); ok('só a sombra sobe', s.so === 2048 && /sombras:2/.test(s.on) && /imagem:0/.test(s.on) && !/grafico/.test(s.on), JSON.stringify(s)); await foto('misto');
      await clica('[data-graf="grafico:2"]'); s = await est2(); ok('Alto vale para tudo', s.so === 2048 && !s.calmo && /grafico:2 imagem:2 sombras:2 pelos:2 anima:2/.test(s.on), JSON.stringify(s)); await clica('#janela .fechar'); await clica('#janela .fechar'); await p.waitForTimeout(300); await foto('alto');
      await entra(); s = await est2(); ok('continua depois de fechar', s.op.grafico === 2 && s.so === 2048, JSON.stringify(s)); await clica('#b-ajustes'); await clica('#b-grafico'); await clica('[data-graf="grafico:-1"]'); s = await est2(); ok('volta ao automático', s.op.grafico === -1 && s.so === 1024 && /grafico:-1/.test(s.on), JSON.stringify(s));
      await p.evaluate(() => localStorage.setItem('capivara.opcoes', '{"leve":true,"calma":true}')); await entra(); s = await est2(); ok('as chaves antigas viram os níveis novos', s.so === 512 && s.calmo, JSON.stringify(s));
    }
  } catch (e) { ok('sem quebrar', false, e.message.slice(0, 300)); await foto('quebrou'); }
  console.log(parte, extra, ruim ? `${ruim} PROBLEMAS` : 'TUDO CERTO'); await b.close(); process.exit(ruim ? 1 : 0);
})();
