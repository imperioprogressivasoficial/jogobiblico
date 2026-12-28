// a máquina do tempo: node testes/tempo.cjs telas|cidade|conta|erra|sair|salvo|museu|cabine [época] ; TELA=360x640 FOTOS=pasta CADA=segundos entre fotos
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'telas', qual = process.argv[3] ?? '', FOTOS = process.env.FOTOS || '/tmp/tempo'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number), dia = (d = 0) => new Date(Date.now() - d * 864e5).toLocaleDateString('sv-SE');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const E = { aprendeu: true, nome: 'Pipoca', sexo: process.env.SEXO || 'menina', cor: '', moedas: 300, regua: 2, xp: 30 * (Number(process.env.NIVEL || 45) - 1) ** 2, idade: Number(process.env.IDADE ?? 1), fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia: new Date().toLocaleDateString('pt-BR'), feitos: ['escovou'] } };
  E.raposa = { cap: 7, dia: dia(), viu: dia(), veio: dia(), n: 3 };
  if (parte === 'salvo') E.tempo = { criacao: -3, dinos: 'x', lua: 4, egito: 2.7, voo: '<img>', museu: 9 };
  if (parte === 'cidade') E.xp = 30 * 11 ** 2; if (parte === 'museu') E.tempo = { criacao: 1, dinos: 2, egito: 1, muro: 1, brasil: 1, voo: 1, futuro: 1 }; if (parte === 'telas') { E.xp = 30 * 18 ** 2; E.tempo = { criacao: 1 }; }
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await null; } }, s), clica = async (q) => { await p.evaluate((q) => document.querySelector(q).click(), q); await p.waitForTimeout(120); };
  const foto = async (n, espera = 500) => { await p.waitForTimeout(espera); if (process.env.LIMPA) await p.addStyleTag({ content: '#palco .fala, #palco .dica, #palco .sai, #palco .baixo, #palco .etiqueta, #palco .maozinha, .escolhas, .rp-ar, .rp-pista, .rp-meta, .rp-ideia, .rp-fim, [class^=tm-] { opacity: 0 !important; }' }); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  const cabe = async (n, q, min = 44) => { const l = await p.evaluate((q) => [...document.querySelectorAll(q)].map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), s = x.querySelector('span, strong') ?? x; return { q: x.textContent.trim().slice(0, 18), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || (!!x.closest('.cartao') && x !== x.closest('.cartao') && !x.matches('.fechar') && r.bottom > x.closest('.cartao').getBoundingClientRect().bottom + 0.5), toca: !!t && (x === t || x.contains(t)), lado: Math.round(Math.min(r.width, r.height)), corta: s.scrollWidth > s.clientWidth + 2 }; }), q), m = l.filter((x) => x.fora || !x.toca || x.lado < min || x.corta); ok(n, l.length && !m.length, `${l.length} ${JSON.stringify(m)}`); };
  const v = () => p.evaluate(() => ({ r: structuredClone(__capi.e.tempo), m: __capi.e.moedas, xp: __capi.e.xp, geo: __capi.rend.info.memory.geometries, ativa: __capi.ajuda().ativa, corpo: document.body.className })), vai = async (l) => { await p.evaluate((l) => __capi.vai(l), l); await anda(1.5); await p.waitForTimeout(200); };
  await p.goto(`http://localhost:${process.env.PORTA || 4392}/?teste&festa=nenhuma&tempo=limpo&horas=${process.env.HORAS || 9}&forca=${process.env.FORCA || 0}`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca();
  await vai('cozinha');
  /** Abre o capítulo pelo jeito do jogo e espera o palquinho. */
  const abre = async (i) => { await p.evaluate((i) => __capi.tempo().comeca(i), i); for (let k = 0; k < 90 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(120); } await seca(); };
  await p.evaluate(() => {
    const D = (t, q) => { const b = document.elementFromPoint(q.x, q.y)?.closest('.tm-seta'); if (b) { if (t === 'down') b.click(); return; } document.querySelector('#palco').dispatchEvent(new PointerEvent('pointer' + t, { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 })); }, roda = async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); await null; await null; await null; await null; } }, q = (s) => document.querySelector(s);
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
  const TODOS = ['criacao', 'dinos', 'egito', 'muro', 'imprensa', 'brasil', 'voo', 'futuro'];
  if (parte === 'conta' || parte === 'erra') {
    const lista = qual === '' ? TODOS : qual.split(','), g0 = (await v()).geo, cada = Number(process.env.CADA || 0);
    for (const i of lista) {
      const a = await v(); await abre(i); if (!(await v()).ativa) { ok(i, false, 'não abriu'); continue; }
      let r = { t: 0, falas: [], fora: [] }, k = 0; if (cada) await p.evaluate(() => { window.lento = true; });
      for (; r.t < (parte === 'erra' ? 420 : 260) && (await v()).ativa;) { const q = await p.evaluate((o) => joga(o), { ate: cada || 40, erra: parte === 'erra' ? 0.35 : 0 }); r = { ...q, t: r.t + Math.max(1, q.t), falas: [...r.falas, ...q.falas], fora: [...r.fora, ...q.fora] }; if (cada) await foto(`${i}_${String(k++).padStart(2, '0')}`, 350); if (q.fim) break; }
      const e = await v(); ok(i, r.fim && e.r[i] === (a.r[i] ?? 0) + 1 && e.m > a.m && !r.fora.length, `${r.t}s +${e.m - a.m} moedas ${r.fim ? '' : 'PRESO: ' + r.dica} ${r.fora.length ? 'FORA ' + r.fora : ''}`); if (process.env.FALAS) console.log(r.falas.join('\n'));
      if (r.fim) { await foto(`fim_${i}`); await cabe('o botão do fim', '#rp-ok'); await fecha(); ok('voltou para casa', !(await v()).ativa && !/ajudando/.test((await v()).corpo)); } else break;
    }
    console.log('formas na memória', g0, '->', (await v()).geo);
  }
  if (parte === 'sair') { // sair no meio, em vários pontos: nada quebra, nada é pago, e dá para recomeçar
    for (const i of qual === '' ? TODOS : qual.split(',')) {
      const a = await v(), g = []; let saiu = 0;
      for (const s of [2, 11, 24, 38, 55]) { await abre(i); await p.evaluate((s) => joga({ ate: s }), s); if (await p.$('.rp-fim')) { await fecha(); break; } const e = await v(); await clica('#palco .sai'); for (let k = 0; k < 40 && (await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(80); } await seca(); await anda(1); g.push((await v()).geo); saiu++; ok(`${i}: saiu aos ${s}s sem pagar`, e.m === a.m && !(await v()).ativa && !(await p.evaluate(() => __capi.tempo().agora)) && (await p.evaluate(() => document.querySelector('#palco').innerHTML === ''))); }
      ok(`${i}: saiu em dois pontos ou mais`, saiu >= 2); console.log('formas', g.join(' '));
    }
  }
  if (parte === 'telas') {
    await p.evaluate(() => document.querySelector('#b-moedas').click()); await p.waitForTimeout(700); ok('o convite aparece em Ganhar moedas', await p.evaluate(() => !!document.querySelector('[data-tempo]') && !document.querySelector('[data-passeios]'))); await foto('ganhar'); await clica('[data-tempo]'); await p.waitForTimeout(700);
    ok('no nível 19, quatro épocas abertas', await p.evaluate(() => document.querySelectorAll('[data-epoca]').length === 8 && document.querySelectorAll('[data-epoca].preso').length === 4)); ok('uma lembrança no museu', await p.evaluate(() => document.querySelectorAll('.tm-museu .tem').length === 1)); await foto('painel'); await p.evaluate(() => document.querySelector('.tm-museu').scrollIntoView()); await foto('painel_museu');
    await clica('[data-epoca="futuro"]'); await p.waitForTimeout(500); ok('trancada diz o nível', await p.evaluate(() => /Abre no nível 40/.test(document.querySelector('.ps-ficha').textContent) && !document.querySelector('#tm-vai'))); await foto('preso'); await p.evaluate(() => __capi.tempo().comeca('futuro')); await anda(1); ok('trancada não abre por outro caminho', !(await v()).ativa);
    await p.evaluate(() => __capi.tempo().ficha('dinos')); await p.waitForTimeout(500); await cabe('os botões do cartão', '#tm-vai, .ps-ficha .fechar', 40); await foto('ficha');
    await p.evaluate(() => { for (const id of ['criacao', 'dinos', 'egito', 'muro']) __capi.e.tempo[id] = 1; document.querySelector('.ps-ficha .fechar').click(); }); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#b-moedas').click()); await p.waitForTimeout(500); ok('sem época nova, volta o convite dos passeios', await p.evaluate(() => !document.querySelector('[data-tempo]') && !!document.querySelector('[data-passeios]')));
  }
  if (parte === 'cidade') { // o prédio na rua: com cadeado até o nível 13, depois a porta abre a lista
    const bairro = async () => { await p.evaluate(() => { const l = [...document.querySelectorAll('#placas .rumo, #placas [data-rumo]')]; l.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0]?.click(); }); await anda(5); await p.waitForTimeout(300); }, daqui = () => p.evaluate(() => [...document.querySelectorAll('#placas [data-predio]')].filter((x) => { const r = x.getBoundingClientRect(); return !x.hidden && r.width && r.left >= 0 && r.right <= innerWidth; }).map((x) => x.dataset.predio).sort().join());
    await vai('vila'); for (let i = 0; i < 3; i++) await bairro(); ok('está nas Viagens', /tempo/.test(await daqui()), await daqui()); await foto('rua'); await cabe('as placas cabem', '#placas [data-predio]:not([hidden])', 30);
    await clica('#placas [data-predio=tempo]'); await p.waitForTimeout(500); ok('no nível 12 tem cadeado', await p.evaluate(() => /13/.test(document.querySelector('#janela.on')?.textContent ?? ''))); await foto('cadeado');
    await p.evaluate(() => { document.querySelector('#janela .fechar, #janela .acao')?.click(); __capi.e.xp = 30 * 12 ** 2; __capi.rua().travas(); }); await anda(1); await clica('#placas [data-predio=tempo]'); await anda(7); await p.waitForTimeout(700); ok('no nível 13 a porta abre a lista', await p.evaluate(() => document.querySelectorAll('[data-epoca]').length === 8)); await foto('porta');
    await p.evaluate(() => __capi.tempo().ficha('criacao')); await clica('#tm-vai'); for (let k = 0; k < 60 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(100); } ok('vai da rua para a máquina', (await v()).ativa); await seca(); await anda(1); await clica('#palco .sai'); for (let k = 0; k < 40 && (await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(80); } await seca(); await anda(1); await foto('voltou'); ok('volta para a rua', await p.evaluate(() => !document.body.classList.contains('ajudando')));
  }
  if (parte === 'cabine') { await abre(qual || 'criacao'); await anda(1.6); await foto('relogio'); for (let k = 0; k < 9; k++) { await p.evaluate(() => joga({ ate: 0.5 })); await foto(`cabine_${k}`, 150); } }
  if (parte === 'museu') { const a = await v(); await abre('imprensa'); let r; for (let t = 0; t < 260;) { r = await p.evaluate(() => joga({ ate: 40 })); t += Math.max(1, r.t); if (r.fim) break; } const e = await v(); ok('completar o museu dá o prêmio grande', r.fim && e.r.museu === 1 && e.m - a.m >= 1000, `+${e.m - a.m}`); await foto('museu'); ok('todas as lembranças', await p.evaluate(() => document.querySelectorAll('.tm-museu .tem').length === 8)); await fecha(); }
  if (parte === 'salvo') { const e = await v(); ok('conta estragada não quebra', JSON.stringify(e.r) === '{"egito":2,"museu":1}', JSON.stringify(e.r)); }
  await b.close(); if (ruim) { console.log('FALHAS', ruim); process.exit(1); }
})();
