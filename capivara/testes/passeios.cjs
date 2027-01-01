// os passeios da ilha: node testes/passeios.cjs telas|mapa|conta|erra|sair|salvo [lugar] ; TELA=360x640 FOTOS=pasta CADA=segundos entre fotos
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'telas', qual = process.argv[3] ?? '', FOTOS = process.env.FOTOS || '/tmp/passeios'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number), dia = (d = 0) => new Date(Date.now() - d * 864e5).toLocaleDateString('sv-SE');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const E = { aprendeu: true, nome: 'Pipoca', sexo: process.env.SEXO || 'menina', cor: '', moedas: 300, regua: 2, xp: 30 * (Number(process.env.NIVEL || 20) - 1) ** 2, idade: Number(process.env.IDADE ?? 1), fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia: new Date().toLocaleDateString('pt-BR'), feitos: ['escovou'] } };
  E.raposa = { cap: 7, dia: dia(), viu: dia(), veio: dia(), n: 3 };
  if (parte === 'salvo') E.passeios = { fazenda: -3, farol: 'x', lua: 4, circo: 2.7, arca: '<img>' };
  if (parte === 'telas' || parte === 'mapa') { E.xp = 30 * 7 ** 2; E.passeios = { fazenda: 1 }; }
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await null; } }, s), clica = async (q) => { await p.evaluate((q) => document.querySelector(q).click(), q); await p.waitForTimeout(120); };
  const foto = async (n, espera = 500) => { await p.waitForTimeout(espera); if (process.env.LIMPA) await p.addStyleTag({ content: '#palco .fala, #palco .dica, #palco .sai, #palco .baixo, #palco .etiqueta, #palco .maozinha, .escolhas, .rp-ar, .rp-pista, .rp-meta, .rp-ideia, .rp-fim { visibility: hidden !important; }' }); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  const cabe = async (n, q, min = 44) => { const l = await p.evaluate((q) => [...document.querySelectorAll(q)].map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), s = x.querySelector('span, strong') ?? x; return { q: x.textContent.trim().slice(0, 18), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || (!!x.closest('.cartao') && x !== x.closest('.cartao') && !x.matches('.fechar') && r.bottom > x.closest('.cartao').getBoundingClientRect().bottom + 0.5), toca: !!t && (x === t || x.contains(t)), lado: Math.round(Math.min(r.width, r.height)), corta: s.scrollWidth > s.clientWidth + 2 }; }), q), m = l.filter((x) => x.fora || !x.toca || x.lado < min || x.corta); ok(n, l.length && !m.length, `${l.length} ${JSON.stringify(m)}`); };
  const v = () => p.evaluate(() => ({ r: structuredClone(__capi.e.passeios), m: __capi.e.moedas, xp: __capi.e.xp, geo: __capi.rend.info.memory.geometries, ativa: __capi.ajuda().ativa, corpo: document.body.className })), vai = async (l) => { await p.evaluate((l) => __capi.vai(l), l); await anda(1.5); await p.waitForTimeout(200); };
  await p.goto(`http://localhost:${process.env.PORTA || 4392}/?teste&festa=nenhuma&tempo=limpo&horas=${process.env.HORAS || 9}&forca=${process.env.FORCA || 0}`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca();
  await vai('cozinha');
  /** Dois dedos de verdade se juntando: a câmera sobe até o mapa. */
  const dedos = async () => { const c = await p.context().newCDPSession(p), t = (type, d) => c.send('Input.dispatchTouchEvent', { type, touchPoints: d ? [{ x: w / 2 - d, y: h * 0.45, id: 0 }, { x: w / 2 + d, y: h * 0.45, id: 1 }] : [] }); await t('touchStart', 150); for (let d = 140; d >= 20; d -= 15) { await t('touchMove', d); await anda(0.04); } await t('touchEnd', 0); await anda(0.3); };
  /** Abre o capítulo pelo jeito do jogo e espera o palquinho. */
  const abre = async (i) => { await p.evaluate((i) => __capi.passeios().comeca(i), i); for (let k = 0; k < 90 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(120); } await seca(); };
  await p.evaluate(() => {
    const D = (t, q) => ((t === 'down' && document.elementFromPoint(q.x, q.y)?.closest('.ps-aperta')) || document.querySelector('#palco')).dispatchEvent(new PointerEvent('pointer' + t, { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 })), roda = async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); await null; await null; await null; await null; } }, q = (s) => document.querySelector(s);
    /** Joga por `ate` segundos (ou até o fim). `erra`: às vezes toca errado, como criança. */
    window.joga = async ({ ate = 200, erra = 0 } = {}) => {
      let t = 0; const dicas = [], falas = [], fora = [];
      while (t < ate && !q('.rp-fim')) {
        await roda(0.2); t += 0.2; await new Promise((r) => setTimeout(r, 1)); const P = __capi.ajuda().palco; if (!P) break;
        const d = q('#palco .dica.on')?.textContent ?? '', f = q('#palco .fala.on')?.textContent ?? ''; if (d && dicas.at(-1) !== d) dicas.push(d); if (f && falas.at(-1) !== f) falas.push(f);
        const bt = [...document.querySelectorAll('.escolhas button')]; if (bt.length) { if (q('.escolhas .foi') || t < 1) continue; const certo = bt.find((x) => /errado/.test(x.textContent)); if (Math.random() < 0.08) (erra && bt.length > 2 ? bt.find((x) => x !== certo) : certo).click(); continue; }
        if (q('#palco .fala.on') && !P.certo && Math.random() < (window.lento ? 0 : 0.3) && !/Quietinho|Ainda/.test(d)) { D('down', { x: innerWidth / 2, y: 66 }); D('up', { x: innerWidth / 2, y: 66 }); continue; }
        if (erra && /Quietinho/.test(d) && Math.random() < 0.05) { D('down', { x: innerWidth / 2, y: innerHeight / 2 }); D('up', { x: innerWidth / 2, y: innerHeight / 2 }); continue; }
        const g = P.certo?.(); if (!g || (g.ja === false && Math.random() > erra)) continue;
        let a = P.naTela(g.de), z = g.para && P.naTela(g.para); const some = (c) => c.x < 0 || c.x > innerWidth || c.y < 0 || c.y > innerHeight; if (some(a) || (z && some(z))) fora.push(d);
        if (erra && Math.random() < erra) { a = { x: Math.random() * innerWidth, y: innerHeight * (0.3 + Math.random() * 0.6) }; if (Math.random() < 0.5) z = null; }
        D('down', a);
        if (g.segura) { D('move', a); await roda(g.segura); t += g.segura; } else if (z) { for (let i = 1; i <= 12; i++) { D('move', { x: a.x + (z.x - a.x) * i / 12, y: a.y + (z.y - a.y) * i / 12 }); await roda(1 / 30); } a = z; t += 0.4; }
        D('up', a);
      }
      return { t: Math.round(t), fim: !!q('.rp-fim'), dicas, falas, fora, dica: q('#palco .dica')?.textContent ?? '' };
    };
  });
  const fecha = async () => { await clica('#rp-ok'); for (let i = 0; i < 40 && (await v()).ativa; i++) { await anda(0.2); await p.waitForTimeout(80); } await seca(); };
  const TODOS = ['fazenda', 'cachoeira', 'acampamento', 'labirinto', 'farol', 'circo', 'castelo', 'arca'];
  if (parte === 'conta' || parte === 'erra') {
    const lista = qual === '' ? TODOS : qual.split(','), g0 = (await v()).geo, cada = Number(process.env.CADA || 0);
    for (const i of lista) {
      const a = await v(); await abre(i); if (!(await v()).ativa) { ok(i, false, 'não abriu'); continue; }
      let r = { t: 0, falas: [], fora: [] }, k = 0; if (cada) await p.evaluate(() => { window.lento = true; });
      for (; r.t < (parte === 'erra' ? 420 : 260);) { const q = await p.evaluate((o) => joga(o), { ate: cada || 40, erra: parte === 'erra' ? 0.35 : 0 }); r = { ...q, t: r.t + Math.max(1, q.t), falas: [...r.falas, ...q.falas], fora: [...r.fora, ...q.fora] }; if (cada) await foto(`${i}_${String(k++).padStart(2, '0')}`, 350); if (q.fim) break; }
      const e = await v(); ok(i, r.fim && e.r[i] === (a.r[i] ?? 0) + 1 && e.m > a.m && !r.fora.length, `${r.t}s +${e.m - a.m} moedas ${r.fim ? '' : 'PRESO: ' + r.dica} ${r.fora.length ? 'FORA ' + r.fora : ''}`); if (process.env.FALAS) console.log(r.falas.join('\n'));
      if (r.fim) { await foto(`fim_${i}`); await cabe('o botão do fim', '#rp-ok'); await fecha(); ok('voltou para casa', !(await v()).ativa && !/ajudando/.test((await v()).corpo)); } else break;
    }
    console.log('formas na memória', g0, '->', (await v()).geo);
  }
  if (parte === 'sair') { // sair no meio, em vários pontos: nada quebra, nada é pago, e dá para recomeçar
    for (const i of qual === '' ? TODOS : qual.split(',')) {
      const a = await v(), g = []; let saiu = 0;
      for (const s of [2, 9, 15, 21, 28]) { await abre(i); await p.evaluate((s) => joga({ ate: s }), s); if (await p.$('.rp-fim')) { await fecha(); break; } const e = await v(); await clica('#palco .sai'); for (let k = 0; k < 40 && (await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(80); } await seca(); await anda(1); g.push((await v()).geo); saiu++; ok(`${i}: saiu aos ${s}s sem pagar`, e.m === a.m && !(await v()).ativa && !(await p.evaluate(() => __capi.passeios().agora)) && (await p.evaluate(() => document.querySelector('#palco').innerHTML === ''))); }
      ok(`${i}: saiu em dois pontos ou mais`, saiu >= 2); console.log('formas', g.join(' '));
    }
  }
  if (parte === 'telas') {
    await p.evaluate(() => document.querySelector('#b-moedas').click()); await p.waitForTimeout(700); ok('o convite está em Ganhar moedas', await p.evaluate(() => /Cachoeira/.test(document.querySelector('[data-passeios]')?.textContent ?? ''))); await foto('ganhar'); await clica('[data-passeios]'); await p.waitForTimeout(700);
    ok('cinco... os do nível 8 abertos, o resto com cadeado', await p.evaluate(() => document.querySelectorAll('.ps-lugares button').length === 8 && document.querySelectorAll('.ps-lugares .preso').length === 4)); await foto('painel');
    await clica('[data-lugar="arca"]'); await p.waitForTimeout(500); ok('trancado diz o nível', await p.evaluate(() => /Abre no nível 18/.test(document.querySelector('.ps-ficha').textContent) && !document.querySelector('#ps-vai'))); await foto('preso'); await p.evaluate(() => __capi.passeios().comeca('arca')); await anda(1); ok('trancado não abre por outro caminho', !(await v()).ativa);
    await p.evaluate(() => __capi.passeios().ficha('cachoeira')); await p.waitForTimeout(500); await cabe('os botões do cartão', '#ps-vai, .ps-ficha .fechar', 40); await foto('ficha');
  }
  if (parte === 'mapa') { // os nomes no mapa grande e o toque no lugar
    await vai('vila'); await anda(6); await dedos(); await anda(5); await p.waitForTimeout(600); await foto('mapa');
    const l = await p.evaluate(() => [...document.querySelectorAll('#mapa .passeio')].map((x) => { const r = x.getBoundingClientRect(); return { n: x.textContent, on: x.classList.contains('on'), preso: x.classList.contains('preso'), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })); console.log(JSON.stringify(l)); ok('os oito nomes existem e parte já aparece sem mexer', l.length === 8 && l.filter((x) => x.on).length >= 4); ok('os de nível alto estão com cadeado', l.filter((x) => x.preso).length === 4);
    const q = l.find((x) => x.on && !x.preso); await p.mouse.click(q.x, q.y); await p.waitForTimeout(500); ok('tocar no nome abre o cartão', await p.evaluate((n) => document.querySelector('.ps-ficha h2')?.textContent === n, q.n), q.n); await foto('mapa_ficha'); await clica('#ps-vai'); for (let k = 0; k < 60 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(100); } ok('vai do mapa direto para o passeio', (await v()).ativa); await seca(); await anda(1); await clica('#palco .sai'); for (let k = 0; k < 40 && (await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(80); } await seca(); await anda(1); await foto('voltou'); ok('volta para a rua', await p.evaluate(() => !document.body.classList.contains('ajudando')));
    // arrastando o mapa com o dedo, os oito lugares passam pela tela
    await anda(2); if (!(await p.evaluate(() => document.querySelectorAll('#mapa .passeio.on').length))) { await dedos(); await anda(4); }
    const visto = new Set(), olha = async (f) => { for (const n of await p.evaluate(() => [...document.querySelectorAll('#mapa .passeio.on')].filter((x) => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }).map((x) => x.textContent))) visto.add(n); await foto(f, 100); }, [W, H] = [p.viewportSize().width, p.viewportSize().height];
    const puxa = async (dx, dy) => { const x = W * (dx < 0 ? 0.85 : 0.15), y = H * 0.82; await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(x + (W * 0.7 * dx * i) / 8, y + (H * 0.3 * dy * i) / 8); await anda(0.07); } await p.mouse.up(); await anda(1.2); };
    await olha('puxa0'); for (const [i, d] of [[1, 0], [1, 0], [1, 0], [-1, 0], [-1, 0], [-1, 0], [-1, 0], [-1, 0]].entries()) { await puxa(...d); await olha(`puxa${i + 1}`); }
    ok('arrastando, os oito aparecem inteiros', visto.size === 8, [...visto].join(', '));
  }
  if (parte === 'salvo') { const e = await v(); ok('conta estragada não quebra', JSON.stringify(e.r) === '{"circo":2}', JSON.stringify(e.r)); }
  await b.close(); if (ruim) { console.log('FALHAS', ruim); process.exit(1); }
})();
