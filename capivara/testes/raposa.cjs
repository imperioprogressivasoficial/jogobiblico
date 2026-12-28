// a raposa do susto: node testes/raposa.cjs telas|conta|erra|sair|salvo|convite|amiga|quintal [capitulo] ; TELA=360x640 FOTOS=pasta CADA=segundos entre fotos
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'telas', qual = process.argv[3] ?? '', FOTOS = process.env.FOTOS || '/tmp/raposa'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number), dia = (d = 0) => new Date(Date.now() - d * 864e5).toLocaleDateString('sv-SE');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const E = { aprendeu: true, nome: 'Pipoca', sexo: process.env.SEXO || 'menina', cor: '', moedas: 300, regua: 2, xp: 30 * (Number(process.env.NIVEL || 6) - 1) ** 2, idade: Number(process.env.IDADE ?? 1), fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia: new Date().toLocaleDateString('pt-BR'), feitos: ['escovou'] } };
  if (parte === 'telas') E.raposa = { cap: 2, dia: dia(1), viu: dia(1) };
  if (parte === 'conta' || parte === 'erra' || parte === 'sair') E.raposa = { cap: Number(qual || 0), dia: '', viu: '' };
  if (parte === 'amiga') E.raposa = { cap: 7, dia: dia(1), viu: dia(1), veio: dia(1), n: 3 };
  if (parte === 'salvo') E.raposa = { cap: 1e9, dia: '<img>', viu: 7, veio: {}, n: -4 };
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await null; } }, s), clica = async (q) => { await p.evaluate((q) => document.querySelector(q).click(), q); await p.waitForTimeout(120); };
  const foto = async (n, espera = 500) => { await p.waitForTimeout(espera); if (process.env.LIMPA) await p.addStyleTag({ content: '#palco .fala, #palco .dica, #palco .sai, #palco .baixo, #palco .etiqueta, #palco .maozinha, .escolhas, .rp-ar, .rp-pista, .rp-meta, .rp-ideia, .rp-fim { visibility: hidden !important; }' }); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  const cabe = async (n, q, min = 44) => { const l = await p.evaluate((q) => [...document.querySelectorAll(q)].map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), s = x.querySelector('span, strong') ?? x; return { q: x.textContent.trim().slice(0, 18), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5, toca: !!t && (x === t || x.contains(t)), lado: Math.round(Math.min(r.width, r.height)), corta: s.scrollWidth > s.clientWidth + 2 }; }), q), m = l.filter((x) => x.fora || !x.toca || x.lado < min || x.corta); ok(n, l.length && !m.length, `${l.length} ${JSON.stringify(m)}`); };
  const v = () => p.evaluate(() => ({ r: structuredClone(__capi.e.raposa), m: __capi.e.moedas, xp: __capi.e.xp, geo: __capi.rend.info.memory.geometries, ativa: __capi.ajuda().ativa, corpo: document.body.className })), vai = async (l) => { await p.evaluate((l) => __capi.vai(l), l); await anda(1.5); await p.waitForTimeout(200); };
  await p.goto(`http://localhost:${process.env.PORTA || 4392}/?teste&festa=nenhuma&tempo=limpo&horas=${process.env.HORAS || 9}&forca=${process.env.FORCA || 0}${parte === 'convite' ? '&raposa' : ''}`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca();
  await vai('cozinha');
  /** Abre o capítulo pelo jeito do jogo e espera o palquinho. */
  const abre = async (i) => { await p.evaluate((i) => __capi.raposa().comeca(i), i); for (let k = 0; k < 90 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(120); } await seca(); };
  await p.evaluate(() => {
    const D = (t, q) => document.querySelector('#palco').dispatchEvent(new PointerEvent('pointer' + t, { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 })), roda = async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); await null; await null; await null; await null; } }, q = (s) => document.querySelector(s);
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

  if (parte === 'conta' || parte === 'erra') {
    const lista = qual === '' ? [0, 1, 2, 3, 4, 5, 6] : qual.split(',').map(Number), g0 = (await v()).geo, cada = Number(process.env.CADA || 0);
    for (const i of lista) {
      await p.evaluate((i) => { Object.assign(__capi.e.raposa, { cap: i, dia: '' }); }, i); const a = await v(); await abre(i); if (!(await v()).ativa) { ok(`capítulo ${i + 1}`, false, 'não abriu'); continue; }
      let r = { t: 0, falas: [], fora: [] }, k = 0; if (cada) await p.evaluate(() => { window.lento = true; });
      for (; r.t < (parte === 'erra' ? 420 : 260);) { const q = await p.evaluate((o) => joga(o), { ate: cada || 40, erra: parte === 'erra' ? 0.35 : 0 }); r = { ...q, t: r.t + Math.max(1, q.t), falas: [...r.falas, ...q.falas], fora: [...r.fora, ...q.fora] }; if (cada) await foto(`c${i + 1}_${String(k++).padStart(2, '0')}`, 350); if (q.fim) break; }
      const e = await v(); ok(`capítulo ${i + 1}`, r.fim && e.r.cap === i + 1 && e.m > a.m && !r.fora.length, `${r.t}s +${e.m - a.m} moedas ${r.fim ? '' : 'PRESO: ' + r.dica} ${r.fora.length ? 'FORA ' + r.fora : ''}`); if (process.env.FALAS) console.log(r.falas.join('\n'));
      if (r.fim) { await foto(`fim${i + 1}`); await cabe('o botão do fim', '#rp-ok'); await fecha(); ok('voltou para casa', !(await v()).ativa && !/ajudando/.test((await v()).corpo)); } else break;
    }
    console.log('formas na memória', g0, '->', (await v()).geo);
  }
  if (parte === 'sair') { // sair no meio, em vários pontos: nada quebra, nada é pago, e dá para recomeçar
    const i = Number(qual || 0), a = await v(), g = [];
    for (const s of [2, 9, 20, 28]) { await abre(i); await p.evaluate((s) => joga({ ate: s }), s); if (await p.$('.rp-fim')) break; await clica('#palco .sai'); for (let k = 0; k < 40 && (await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(80); } await seca(); await anda(1); g.push((await v()).geo); ok(`saiu aos ${s}s`, !(await v()).ativa && !(await p.evaluate(() => __capi.raposa().agora)) && (await p.evaluate(() => document.querySelector('#palco').innerHTML === ''))); }
    const e = await v(); ok('nada foi pago e o capítulo espera', e.m === a.m && e.r.cap === i && e.r.dia === '', JSON.stringify([a.m, e.m, e.r])); console.log('formas', g.join(' ')); await foto('saiu');
  }
  if (parte === 'telas') {
    await p.evaluate(() => { __capi.som.toque(); __capi.ganhos ? 0 : 0; document.querySelector('#b-moedas').click(); }); await p.waitForTimeout(700); ok('o convite está em Ganhar moedas', !!(await p.$('[data-raposa]'))); await foto('ganhar'); await clica('[data-raposa]'); await p.waitForTimeout(700); await cabe('o capítulo de hoje e o fechar', '.rp-agora, .rp-painel .fechar', 40); ok('dois vistos, o resto em segredo', await p.evaluate(() => document.querySelectorAll('.rp-capas [data-cap]').length === 2 && document.querySelectorAll('.rp-capas .falta').length === 5)); await foto('painel');
    await clica('.rp-painel .fechar'); await p.evaluate(() => { __capi.e.raposa.dia = new Date().toLocaleDateString('sv-SE'); __capi.raposa().painel(); }); await p.waitForTimeout(500); ok('um por dia', await p.evaluate(() => !!document.querySelector('.rp-agora.parada') && /Amanhã/.test(document.querySelector('.rp-agora').textContent))); await foto('amanha'); await clica('.rp-painel .fechar'); await p.evaluate(() => { document.querySelector('#b-moedas').click(); }); await p.waitForTimeout(400); ok('sem convite depois do capítulo do dia', !(await p.$('[data-raposa]'))); await p.evaluate(() => { document.querySelector('#janela .fechar').click(); });
    await p.evaluate(() => { __capi.e.raposa.dia = ''; __capi.e.xp = 0; }); ok('nível baixo ainda não vê', await p.evaluate(() => __capi.raposa().temHoje() === ''));
  }
  if (parte === 'quintal') { await vai('quintal'); await anda(2); ok('tem rabinho na moita', await p.evaluate(() => !!__capi.raposa().canto)); await foto('quintal'); const q = await p.evaluate(() => { const c = __capi.raposa().canto, o = c.g.position.clone(); o.y += 0.35; o.project(__capi.cam); return { x: (o.x + 1) / 2 * innerWidth, y: (1 - o.y) / 2 * innerHeight }; }); console.log(JSON.stringify(q)); if (process.env.CHAO) console.log(await p.evaluate((l) => l.map(([x, y]) => { const c = __capi.cam, o = __capi.raposa().canto.g.position.clone().set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, 0.5).unproject(c), d = o.clone().sub(c.position), k = -c.position.y / d.y; return [x, y, c.position.x + d.x * k, c.position.z + d.z * k].map((v) => v.toFixed(2)).join(' '); }).join(' | '), JSON.parse(process.env.CHAO))); await p.mouse.click(q.x, q.y); for (let k = 0; k < 60 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(100); } ok('o toque na moita começa a história', (await v()).ativa); }
  if (parte === 'amiga') { await vai('quintal'); await anda(2); const a = await v(); ok('ela veio visitar', await p.evaluate(() => __capi.raposa().temHoje() === 'visita' && !!__capi.raposa().canto)); const q = await p.evaluate(() => { const c = __capi.raposa().canto, o = c.g.position.clone(); o.y += 0.35; o.project(__capi.cam); return { x: (o.x + 1) / 2 * innerWidth, y: (1 - o.y) / 2 * innerHeight }; }); await p.mouse.click(q.x, q.y); for (let k = 0; k < 40 && !(await p.evaluate(() => __capi.raposa().fora)); k++) { await anda(0.1); await p.waitForTimeout(100); } await anda(1.6); await foto('visita'); await anda(9); const e = await v(); ok('deu presentinho, uma vez só', e.m > a.m && e.r.n === 4 && e.r.veio === dia() && !(await p.evaluate(() => __capi.raposa().fora || __capi.raposa().canto)), `+${e.m - a.m}`); await p.evaluate(() => __capi.raposa().painel()); await p.waitForTimeout(700); ok('os sete podem ser vistos de novo', await p.evaluate(() => document.querySelectorAll('.rp-capas [data-cap]').length === 7)); await foto('amiga'); }
  if (parte === 'convite') { await anda(25); await p.waitForTimeout(500); const t = await p.evaluate(() => document.body.textContent); await foto('convite'); ok('ela convida sozinha, uma vez', /piquenique/.test(t) && (await v()).r.viu === dia()); }
  if (parte === 'salvo') { const e = await v(); ok('conta estragada não quebra', e.r.cap === 7 && e.r.dia === '' && e.r.viu === '' && e.r.veio === '' && e.r.n === 0, JSON.stringify(e.r)); }
  await b.close(); if (ruim) { console.log('FALHAS', ruim); process.exit(1); }
})();
