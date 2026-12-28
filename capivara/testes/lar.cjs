// as casas dela: node testes/lar.cjs telas|muda|obra|erra|sair|lugares|salvo [casa] ; TELA=360x640 FOTOS=pasta CADA=segundos entre fotos
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'telas', qual = process.argv[3] ?? '', FOTOS = process.env.FOTOS || '/tmp/lar'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number), dia = (d = 0) => new Date(Date.now() - d * 864e5).toLocaleDateString('sv-SE');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const E = { aprendeu: true, nome: 'Pipoca', sexo: process.env.SEXO || 'menina', cor: '', moedas: 50000, regua: 2, xp: 30 * (Number(process.env.NIVEL || 60) - 1) ** 2, idade: Number(process.env.IDADE ?? 1), fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia: new Date().toLocaleDateString('pt-BR'), feitos: ['escovou'] } };
  E.raposa = { cap: 7, dia: dia(), viu: dia(), veio: dia(), n: 3 };
  if (parte === 'salvo') { E.lar = { praia: { modelo: 'casinha', parede: 'branca', telhado: 'turquesa', lar: 'praia', grau: 9 }, marte: {}, lua: '<img>', campo: { lar: 'castelo', parede: 'zzz' } }; E.casa = { modelo: 'x', parede: 'amarela', telhado: 'vermelho', lar: 'saturno', grau: -2 }; }
  if (parte === 'telas') { E.xp = 30 * 9 ** 2; E.moedas = 900; }
  if (process.env.LAR) E.casa = { modelo: 'casinha', parede: process.env.PAREDE || 'branca', telhado: 'turquesa', lar: process.env.LAR, grau: Number(process.env.GRAU || 0) };
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await null; } }, s), clica = async (q) => { await p.evaluate((q) => document.querySelector(q).click(), q); await p.waitForTimeout(120); };
  const foto = async (n, espera = 500) => { await p.waitForTimeout(espera); if (process.env.LIMPA) await p.addStyleTag({ content: '#palco .fala, #palco .dica, #palco .sai, #palco .baixo, #palco .etiqueta, #palco .maozinha, .escolhas, .rp-ar, .rp-pista, .rp-meta, .rp-ideia, .rp-fim { visibility: hidden !important; }' }); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  const cabe = async (n, q, min = 44) => { const l = await p.evaluate((q) => [...document.querySelectorAll(q)].map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), s = x.querySelector('span, strong') ?? x; return { q: x.textContent.trim().slice(0, 18), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || (!!x.closest('.cartao') && x !== x.closest('.cartao') && !x.matches('.fechar') && r.bottom > x.closest('.cartao').getBoundingClientRect().bottom + 0.5), toca: !!t && (x === t || x.contains(t)), lado: Math.round(Math.min(r.width, r.height)), corta: s.scrollWidth > s.clientWidth + 2 }; }), q), m = l.filter((x) => x.fora || !x.toca || x.lado < min || x.corta); ok(n, l.length && !m.length, `${l.length} ${JSON.stringify(m)}`); };
  const v = () => p.evaluate(() => ({ casa: structuredClone(__capi.e.casa), lar: structuredClone(__capi.e.lar), m: __capi.e.moedas, xp: __capi.e.xp, geo: __capi.rend.info.memory.geometries, ativa: __capi.ajuda().ativa, corpo: document.body.className })), vai = async (l) => { await p.evaluate((l) => __capi.vai(l), l); await anda(1.5); await p.waitForTimeout(200); };
  await p.goto(`http://localhost:${process.env.PORTA || 4392}/?teste&festa=nenhuma&tempo=limpo&horas=${process.env.HORAS || 9}&forca=${process.env.FORCA || 0}`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca();
  await vai('cozinha');
  /** Abre o capítulo pelo jeito do jogo e espera o palquinho. */
  const abre = async (i) => { await p.evaluate((i) => (i.startsWith('obra') ? __capi.lar().faz(Number(i.slice(4))) : __capi.lar().vai(i.replace('volta:', ''), i.startsWith('volta:'))), i); for (let k = 0; k < 90 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(120); } await seca(); };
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
  const TODOS = ['campo', 'praia', 'floresta', 'neve', 'castelo', 'mar', 'lua'];
  /** Joga a cena até o cartão do fim (ou até voltar para o quintal). */
  const joga = async (nome, erra = 0) => {
    const cada = Number(process.env.CADA || 0); let r = { t: 0, falas: [], fora: [] }, k = 0; if (cada) await p.evaluate(() => { window.lento = true; });
    for (; r.t < 300;) { const q = await p.evaluate((o) => joga(o), { ate: cada || 40, erra }); r = { ...q, t: r.t + Math.max(1, q.t), falas: [...r.falas, ...q.falas], fora: [...r.fora, ...q.fora] }; if (cada) await foto(`${nome}_${String(k++).padStart(2, '0')}`, 60); if (r.fim || !(await v()).ativa) break; }
    if (process.env.FALAS) console.log(r.falas.join(' | ')); return r;
  };
  if (parte === 'muda' || parte === 'erra') {
    const g0 = (await v()).geo;
    for (const i of qual === '' ? TODOS : qual.split(',')) {
      const a = await v(); await p.evaluate((i) => { const e = __capi.e; if (!e.lar[i] && (e.casa.lar ?? 'cidade') !== i) { __capi.lar().ficha(i); document.querySelector('#la-compra').click(); } }, i); for (let k = 0; k < 90 && !(await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(120); } await seca();
      const pago = await v(); ok(`${i}: comprou e já é dela`, pago.casa.lar === i && pago.m < a.m, `${a.m - pago.m} moedas`); const r = await joga(i, parte === 'erra' ? 0.35 : 0); ok(`${i}: mudou`, r.fim && !r.fora.length, `${r.t}s ${r.fim ? '' : 'PRESO: ' + r.dica} ${r.fora.length ? 'FORA ' + r.fora : ''}`); if (!r.fim) break;
      await foto(`fim_${i}`); await cabe('o botão do fim', '#rp-ok'); await fecha(); await anda(1.5); await foto(`quintal_${i}`, 900); ok('voltou para o quintal', !(await v()).ativa && (await p.evaluate(() => __capi.lar().quintal.visivel)));
    }
    console.log('formas na memória', g0, '->', (await v()).geo);
  }
  if (parte === 'obra') for (const i of qual === '' ? ['cidade', ...TODOS] : qual.split(',')) {
    await p.evaluate((i) => { const e = __capi.e; e.casa = { modelo: 'casinha', parede: 'branca', telhado: 'turquesa', lar: i, grau: 0 }; __capi.lar().arruma(); }, i);
    for (const n of (process.env.OBRAS || '123').split('')) { await p.evaluate((n) => { __capi.e.casa.grau = n - 1; }, Number(n)); const a = await v(); await abre(`obra${n}`); const r = await joga(`${i}${n}`), e = await v(); ok(`${i}: obra ${n}`, r.fim && e.casa.grau === Number(n) && e.m < a.m && !r.fora.length, `${r.t}s -${a.m - e.m} moedas ${r.fim ? '' : 'PRESO: ' + r.dica} ${r.fora.length ? 'FORA ' + r.fora : ''}`); if (!r.fim) break; await foto(`fim_${i}${n}`); await fecha(); }
    await anda(1.5); await foto(`quintal3_${i}`, 900);
  }
  if (parte === 'sair') for (const i of qual === '' ? ['praia', 'lua', 'volta:cidade', 'obra1', 'obra2', 'obra3'] : qual.split(',')) {
    let saiu = 0; for (const s of [1, 7, 14, 24]) {
      await p.evaluate((i) => { const e = __capi.e; if (i.startsWith('obra')) { e.casa.grau = Number(i[4]) - 1; } else { const id = i.replace('volta:', ''); if ((e.casa.lar ?? 'cidade') === id) { e.lar[id] = e.casa; e.casa = { modelo: 'casinha', parede: 'amarela', telhado: 'vermelho', lar: 'campo' }; delete e.lar.campo; } } }, i);
      await abre(i); await p.evaluate((s) => window.joga({ ate: s }), s); if (await p.$('.rp-fim')) { await fecha(); break; } if (!(await v()).ativa) break; await clica('#palco .sai'); for (let k = 0; k < 40 && (await v()).ativa; k++) { await anda(0.2); await p.waitForTimeout(80); } await seca(); await anda(1); saiu++; if (await p.$('.rp-fim')) { console.log('acabou enquanto saía'); await fecha(); await anda(1); } const e = await v(); ok(`${i}: saiu aos ${s}s`, !e.ativa && !(await p.evaluate(() => __capi.lar().agora)) && (i.startsWith('obra') ? e.casa.grau === Number(i[4]) : (e.casa.lar ?? 'cidade') === i.replace('volta:', '')) && (await p.evaluate(() => document.querySelector('#palco').innerHTML === '')), `formas ${e.geo}`); }
    ok(`${i}: saiu alguma vez`, saiu >= 1);
  }
  if (parte === 'lugares') for (const i of qual === '' ? ['cidade', ...TODOS] : qual.split(',')) { // o quintal, os cômodos e a rua de cada casa
    await p.evaluate(([i, g]) => { const e = __capi.e; __capi.lar(); e.casa = { ...(i === 'cidade' ? { modelo: 'casinha', parede: 'amarela', telhado: 'vermelho' } : { modelo: 'casinha', parede: { campo: 'amarela', praia: 'branca', floresta: 'verde', neve: 'laranja', castelo: 'lilas', mar: 'rosa', lua: 'branca' }[i], telhado: { campo: 'vermelho', praia: 'turquesa', floresta: 'marrom', neve: 'marrom', castelo: 'roxo', mar: 'turquesa', lua: 'azul' }[i], lar: i }), grau: g }; __capi.lar().arruma(); }, [i, Number(process.env.GRAU || 0)]);
    for (const l of (process.env.LUGARES || 'quintal,cozinha,quarto').split(',')) { await vai(l); await anda(1.5); await p.waitForTimeout(500); await anda(1); await foto(`${i}_${l}`, 900); }
    ok(`${i}: abriu tudo`, true, `formas ${(await v()).geo}`);
  }
  if (parte === 'telas') {
    await p.evaluate(() => __capi.lar().painel()); await p.waitForTimeout(800); await foto('painel'); ok('oito casas, as de nível alto com cadeado', await p.evaluate(() => document.querySelectorAll('.la-casas button').length === 8 && document.querySelectorAll('.la-casas .preso').length === 5));
    await clica('[data-casa="lua"]'); await p.waitForTimeout(500); await foto('presa'); ok('trancada diz o nível', await p.evaluate(() => /nível 50/.test(document.querySelector('.la-ficha').textContent) && !document.querySelector('.la-ficha .acao'))); await clica('.fechar'); await p.waitForTimeout(400); ok('o X volta para a lista', await p.evaluate(() => !!document.querySelector('.la-painel')));
    await clica('[data-casa="praia"]'); await p.waitForTimeout(500); await foto('cara'); await cabe('os botões da ficha', '.la-ficha .acao, .la-ficha .fechar', 40); await clica('#la-compra'); await p.waitForTimeout(400); ok('sem dinheiro não compra', !(await v()).ativa && (await v()).m === 900 && !(await v()).casa.lar); await foto('faltam');
    await clica('.fechar'); await p.waitForTimeout(300); await clica('[data-casa="cidade"]'); await p.waitForTimeout(500); await foto('minha'); ok('a casa dela oferece a próxima melhoria', await p.evaluate(() => /Flores/.test(document.querySelector('#la-faz').textContent)));
    await p.evaluate(() => { document.querySelector('.fechar').click(); document.querySelector('.fechar').click(); }); await vai('quintal'); await anda(2); await p.waitForTimeout(600); await foto('quintal');
    const q = await p.evaluate(() => { for (const [x, y] of [[0, 2.6], [0.5, 2.6], [-0.5, 2.6], [0, 2.2], [0.6, 2.2], [-0.6, 2.2], [0.8, 2], [-0.8, 2], [0.8, 1.8], [-0.8, 1.8], [0.8, 1.6], [-0.8, 1.6]]) { const V = __capi.capi.raiz.position.clone().set(x, y, -6.2).project(__capi.cam), q = { x: ((V.x + 1) / 2) * innerWidth, y: ((1 - V.y) / 2) * innerHeight }; if (document.elementFromPoint(q.x, q.y)?.tagName === 'CANVAS') return q; } return { x: 1, y: 1 }; }); await p.mouse.click(q.x, q.y); await p.waitForTimeout(600); ok('tocar na casinha do quintal abre a ficha', await p.evaluate(() => !!document.querySelector('.la-ficha')), JSON.stringify([q, await p.evaluate((q) => { const o = document.elementFromPoint(q.x, q.y); return `${o?.tagName}#${o?.id}.${o?.className}`; }, q)])); await foto('toque'); await p.evaluate(() => document.querySelector('#janela .fechar')?.click()); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#janela .fechar')?.click());
    await vai('vila'); await anda(3); await clica('#b-obra'); await anda(1); await p.waitForTimeout(700); await foto('editor'); await cabe('o convite no editor', '.la-convite'); await clica('[data-lares]'); await anda(1); await p.waitForTimeout(500); ok('o convite abre as casas e fecha o editor', await p.evaluate(() => !!document.querySelector('.la-painel') && !document.body.classList.contains('comecando'))); await foto('editor_painel'); await p.evaluate(() => document.querySelector('.fechar').click()); await anda(1); await p.waitForTimeout(400); await foto('editor_saiu'); ok('voltou para a rua com as placas', await p.evaluate(() => document.querySelector('#placas').className === 'on' && !document.querySelector('#janela').className));
  }
  if (parte === 'salvo') { const e = await v(); ok('conta estragada não quebra', !e.casa.lar && !e.casa.grau && e.lar.praia?.grau === undefined || e.lar.praia?.grau <= 3, JSON.stringify(e).slice(0, 700)); }
  await b.close(); if (ruim) { console.log('FALHAS', ruim); process.exit(1); }
})();
