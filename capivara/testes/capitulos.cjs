// os capítulos da história do Príncipe: node testes/capitulos.cjs lista|joga|cena|retrato [capítulo] [nível 0-2] ; TELA=360x640 FOTOS=pasta PORTA=4377
// retrato: para no acerto de número [nível] e tira a foto sem botões, para recortar o quadrinho do capítulo (public/principe/<id>.webp, 420x420)
// lista: cadeados, níveis e joias | joga: o capítulo inteiro, com o dedo de verdade, até o prêmio | cena: a história de antes e de depois
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'lista', CAP = process.argv[3] || 'conserto', N = +(process.argv[4] || 0), FOTOS = process.env.FOTOS || '/tmp/capitulos'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); }, [w, h] = (process.env.TELA || '360x640').split('x').map(Number), dia = new Date().toLocaleDateString('pt-BR');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: parte === 'retrato' ? 2 : 1 }); p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const bicho = (tipo, nome) => ({ tipo, nome, fome: 90, banho: 90, carinho: 90, sono: 90, xp: 60 }), tem = true, xp = (n) => 30 * (n - 1) ** 2;
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 300, regua: 2, xp: xp(parte === 'lista' ? 3 : 45), idade: 1, fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia, feitos: [], presente: true },
    mascote: { lista: [bicho('cachorrinho', 'Pulinho')], com: 0, visto: Date.now(), junto: [] }, ...(tem ? { principe: { veio: true, coroa: true, feitas: ['glasgow'], tentou: 0 } } : {}) };
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  await p.goto(`http://localhost:${process.env.PORTA || 4377}/?teste&festa=nenhuma&tempo=limpo&horas=9&forca=0`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await new Promise((r) => setTimeout(r)); } }, s), seca = () => p.waitForFunction(() => { __capi.passo(1 / 30); return !document.querySelector('#cortina'); }), clica = async (q) => { await p.evaluate((q) => document.querySelector(q).click(), q); await p.waitForTimeout(150); };
  const espera = async (f, seg = 60, x) => { for (let t = 0; t < seg; t++) { if (await p.evaluate(f, x)) return true; await anda(1); await p.waitForTimeout(15); } return false; };
  const foto = async (n) => { await p.waitForTimeout(900); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${parte}-${n}.png` }); };
  const cabe = async (n, q) => { await p.waitForTimeout(700); const l = await p.evaluate((q) => [...document.querySelectorAll(q)].map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { q: x.textContent.trim().slice(0, 20), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5, tapado: t !== x && !x.contains(t), h: Math.round(r.height) }; }), q); ok(n, l.length > 0 && l.every((x) => !x.fora && !x.tapado && x.h >= 44), JSON.stringify(l.filter((x) => x.fora || x.tapado || x.h < 44))); };
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca();
  await p.evaluate(() => __capi.vai('quintal')); await anda(3);

  const toque = async (de, para, passos = 8, gira = 0) => { // dedo de verdade, em pixels
    await p.mouse.move(...de); await p.mouse.down(); for (let i = 1; i <= passos; i++) { const k = i / passos; if (gira) { const a = k * gira * Math.PI * 2; await p.mouse.move(de[0] - 34 + Math.cos(a) * 34, de[1] + Math.sin(a) * 34); } else if (para) await p.mouse.move(de[0] + (para[0] - de[0]) * k, de[1] + (para[1] - de[1]) * k); await p.evaluate(() => __capi.passo(1 / 30)); } };
  const naTela = (q) => p.evaluate((q) => { const g = __capi.jogo()?.gesto?.(); const v = g?.[q]; if (!v) return null; const w = v.clone().project(__capi.cam); return [(w.x + 1) / 2 * innerWidth, (1 - w.y) / 2 * innerHeight]; }, q);

  if (parte === 'lista') {
    await p.evaluate(() => __capi.principe().painel()); await anda(0.4); const l = () => p.evaluate(() => [...document.querySelectorAll('[data-missao]')].map((x) => `${x.dataset.missao}${x.classList.contains('feita') ? '+' : x.classList.contains('presa') ? '*' : ''}`).join());
    ok('a primeira está feita e a outra espera o nível', await l() === 'glasgow+,conserto*,paris*,veneza*', await l()); await cabe('tudo cabe', '[data-missao]:nth-of-type(-n+3), .pr-lista .fechar'); await foto('preso');
    await clica('[data-missao=conserto]'); ok('presa não abre, e avisa', await p.evaluate(() => !!document.querySelector('[data-missao]') && !__capi.principe().agora)); await foto('aviso');
    await p.evaluate((x) => { __capi.e.xp = x; __capi.principe().painel(); }, xp(4)); ok('no nível 4 ela abre', await l() === 'glasgow+,conserto,paris*,veneza*', await l()); await foto('aberta');
  }
  if (parte === 'retrato') {
    await p.evaluate((c) => __capi.principe().capitulo(c, 0), CAP); await espera(() => __capi.jogo()?.total > 0, 40); await seca(); await anda(1.5);
    if (CAP === 'veneza') { for (let i = 0; i < 900 && await p.evaluate((n) => { const j = __capi.jogo(); for (let k = 0; k < 6; k++) { j.piloto(); __capi.passo(1 / 60); } return j.feito < n || j.fase !== 'rema' || j.dist < j.cruz.s - 1; }, N); i++); } else
    for (let i = 0; i < 300 && await p.evaluate((n) => __capi.jogo().feito < n, N); i++) { await p.evaluate(() => { for (let k = 0; k < 45 && !(__capi.jogo().preso <= 0 && __capi.jogo().gesto()); k++) __capi.passo(1 / 60); }); const de = await naTela('de'); if (de) await toque(de, await naTela('para'), 8, 0); await p.mouse.up(); await anda(0.2); }
    await anda(+(process.argv[5] || 0.3)); await p.addStyleTag({ content: '#ui, #jogo, #balao, #mao, .letreiro, #palco, .ponto { visibility: hidden !important } #ui *, #jogo * { visibility: hidden !important }' }); await foto(CAP);
  }
  if (parte === 'joga') {
    const antes = await p.evaluate(() => __capi.e.moedas); await p.evaluate(([c, n]) => __capi.principe().capitulo(c, n), [CAP, N]); ok('o jogo abre', await espera(() => !!__capi.jogo()?.lulu, 60)); await seca(); await anda(2); await foto('comeco');
    const info = () => p.evaluate(() => { const j = __capi.jogo(); return j ? { etapa: j.etapa, feito: j.feito, total: j.total, preso: j.preso } : null; }); let etapa = -1, toques = 0;
    if (CAP === 'veneza') { // remar: o piloto do jogo desvia, e a escolha do canal é com o dedo na ponte; às vezes de propósito no canal errado
      const E = () => p.evaluate(() => { const j = __capi.jogo(); return j ? { fase: j.fase, lado: j.lado, x: j.x, d: j.dist, feito: j.feito, erros: j.erros, g: !!j.gesto() } : null; }); let n = 0, fotos = 0, errou = false, maior = 0;
      await espera(() => __capi.jogo()?.fase === 'rema', 20); const x0 = (await E()).x; await p.mouse.move(w * 0.5, h * 0.7); await p.mouse.down(); await anda(0.1); await p.mouse.move(w * 0.16, h * 0.7, { steps: 4 }); await anda(0.5); await p.mouse.up(); ok('o dedo guia a gôndola', (await E()).x < x0 - 0.3, `${x0.toFixed(2)} → ${(await E()).x.toFixed(2)}`);
      for (let i = 0; i < 1400; i++) { const q = await E(); if (!q || await p.evaluate(() => !!document.querySelector('#pr-ok'))) break;
        if (q.g) { let de = await naTela('de'); if (!errou && N < 2 && n === 1) { errou = true; de = [w - de[0], de[1]]; } n++; if (n > 24) { ok('a encruzilhada anda', false, JSON.stringify(q)); break; } if (de[0] < 8 || de[0] > w - 8 || de[1] < 40) ok('a ponte certa aparece na tela', false, de.map(Math.round).join()); await foto(`cruza${n}`); await p.mouse.move(...de); await p.mouse.down(); await anda(0.1); await p.mouse.up(); for (let k = 0; k < 40 && (await E())?.g; k++) await anda(0.15); await foto(`entra${n}`); continue; }
        maior = Math.max(maior, await p.evaluate(() => { let m = 0; for (let k = 0; k < 12 && __capi.jogo(); k++) { __capi.jogo().piloto(); __capi.passo(1 / 60); } return __capi.rend.info.render.calls; })); if (i % 24 === 0 && fotos < 22) { fotos++; await foto(`r${String(fotos).padStart(2, '0')}`); } }
      toques = n; console.log('desenhos por quadro', maior, JSON.stringify(await E()));
    } else
    for (let i = 0; i < 400; i++) {
      // o tempo só anda até o momento certo de tocar
      await p.evaluate(() => { for (let k = 0; k < 45 && __capi.jogo() && !(__capi.jogo().preso <= 0 && __capi.jogo().gesto()); k++) __capi.passo(1 / 60); });
      const q = await info(); if (!q || await p.evaluate(() => !!document.querySelector('#pr-ok'))) break; if (q.etapa !== etapa) { etapa = q.etapa; await anda(1); await foto(`etapa${etapa}`); }
      if (q.preso > 0) { await anda(0.3); continue; }
      const de = await naTela('de'), para = await naTela('ate'); if (!de) { await anda(0.3); continue; }
      toques++; if (CAP === 'paris') { await p.mouse.move(...de); await p.mouse.down(); if (q.etapa === 2) for (let k = 0; k < 300 && !await p.evaluate(() => { __capi.passo(1 / 60); return __capi.jogo().puxou; }); k++); else await p.evaluate(() => __capi.passo(1 / 60)); if (toques % 4 === 2 || q.etapa === 2) await foto(`p${String(toques).padStart(2, '0')}`); } else if (CAP === 'conserto' && q.etapa === 0) { await toque([(de[0] + para[0]) / 2 + 34, de[1] - 12], null, 16, 1); } else { await toque(de, para); if (CAP === 'conserto' && q.etapa === 2) { for (let k = 0; k < 400 && !await p.evaluate(() => { __capi.passo(1 / 60); return __capi.jogo().solta_(); }); k++); } }
      if (toques === 2 || q.etapa === 1 && toques % 2) await foto(`gesto${q.etapa}`); await p.mouse.up(); if (CAP === 'paris') { if (q.etapa === 2) await anda(2.4); } else await anda(0.3);
    }
    ok('deu para terminar com o dedo', await espera(() => !!document.querySelector('#pr-ok'), 20), JSON.stringify(await info()) + ` ${toques} toques`); await foto('premio'); await cabe('o prêmio cabe na tela', '#pr-ok');
    ok('ganhou o capítulo e as moedas', await p.evaluate(([c, a]) => __capi.e.principe.feitas.includes(c) && __capi.e.moedas > a, [CAP, antes])); await clica('#pr-ok'); await seca(); await anda(1.5); ok('e voltou para casa', await p.evaluate(() => !__capi.jogo())); await foto('volta');
  }
  if (parte === 'cena') {
    const falas = []; await p.exposeFunction('__ouvi', (t) => { if (falas[falas.length - 1] !== t) falas.push(t); });
    await p.evaluate((c) => { __capi.e.principe.feitas = __capi.e.principe.feitas.filter((x) => x !== c); __capi.principe().missao(c); }, CAP);
    const assiste = async (nome, acabou) => { for (let i = 0; i < 90; i++) { if (await p.evaluate(acabou)) return true; await anda(1); await p.evaluate(() => { const f = document.querySelector('.fala.on'); if (f) __ouvi(f.textContent); }); if (i % 3 === 0) await foto(`${nome}${String(i).padStart(2, '0')}`); } return false; };
    ok('a cena de antes acaba no jogo', await assiste('antes', () => !!__capi.jogo()?.lulu)); console.log(falas.splice(0).join(' | ')); await seca(); await anda(1); await p.evaluate(() => { const j = __capi.jogo(); j.feito = j.total - 1; j.acertou(j.cabeca()); });
    ok('o prêmio aparece', await espera(() => !!document.querySelector('#pr-ok'), 30)); await clica('#pr-ok'); ok('a cena de depois acaba em casa', await assiste('depois', () => !__capi.principe().agora && !document.body.classList.contains('ajudando'))); console.log(falas.join(' | ')); await seca(); await anda(2); await foto('casa');
  }
  console.log(ruim ? `${ruim} ruim` : 'tudo certo'); await b.close(); process.exit(ruim ? 1 : 0);
})();
