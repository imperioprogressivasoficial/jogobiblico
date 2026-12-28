// o cenário vivo: node testes/vivo.cjs regras | toque [lugar,lugar] | cenas [lugar,lugar] | pergunta | brinca | sai | tudo | leve ; TELA=360x640 PORTA=4330 FOTOS=pasta
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const parte = process.argv[2] || 'regras', extra = process.argv[3] ? process.argv[3].split(',') : null, FOTOS = process.env.FOTOS;
  let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok  ' : 'ERRO', n, v && !process.env.TUDO ? '' : typeof x === 'string' ? x : JSON.stringify(x)); };
  const [W, H] = (process.env.TELA || '360x640').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true }); p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => ok('sem erro', false, `${e.message} ${(e.stack || '').split('\n')[1] || ''}`)); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load|ERR_/.test(m.text()) && ok('sem erro no console', false, m.text()));
  const LUGARES = ['igreja', 'escola', 'mercado', 'atelie', 'parque', 'academia', 'praia', 'medico', 'horta', 'cozinha', 'banho', 'quarto', 'quintal', 'vila', 'shopping'];
  const base = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', idade: 1, regua: 2, xp: 30 * 29 ** 2, fome: 90, sede: 90, banho: 90, alegria: 80, sono: 90, moedas: 100, tem: [], usa: {}, despensa: {}, rel: { d: 3, t: 200, foi: true, viu: ['escola'] } };
  const guardado = parte === 'regras' ? { ...base, vivo: { igreja: ['pombas', 'pombas', 'nada', 7, null], lua: ['x'], escola: 'oi', parque: ['sapo'], __proto__: 1 } } : base;
  await p.addInitScript((s) => { if (sessionStorage.x) return; sessionStorage.x = 1; localStorage.setItem('capivara.perfis', JSON.stringify([{ id: 'a', jogador: 'Ana' }])); localStorage.setItem('capivara.v1.a', JSON.stringify({ ...s, quando: Date.now() })); }, guardado);
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina'));
  const entra = async () => {
    await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&tempo=limpo&horas=9${parte === 'leve' ? '&forca=0' : ''}`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
    await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; window.anda = async (s) => { for (let i = 0; i < Math.round(s * 30); i++) { __capi.passo(1 / 30); for (let j = 0; j < 12; j++) await null; } }; });
    await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await seca(); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await seca();
  };
  await entra(); const anda = (s) => p.evaluate((s) => anda(s), s);
  const fecha = () => p.evaluate(() => { for (let i = 0; i < 4; i++) document.querySelector('#janela.on .fechar')?.click(); });
  const vai = async (l) => { await p.evaluate((l) => __capi.vai(l), l); await p.waitForFunction((l) => document.body.dataset.lugar === l && !document.querySelector('#cortina'), l); await p.waitForTimeout(200); await fecha(); await anda(4); };
  const foto = async (n) => { if (!FOTOS) return; fs.mkdirSync(FOTOS, { recursive: true }); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: path.join(FOTOS, `${n}.png`) }); };
  const estado = () => p.evaluate(() => { const s = __capi.vivo().estado(); return { cheias: s.cheias, pecas: s.pecas, levas: s.levas, quentes: s.quentes.length, ocupados: s.ocupados, filhos: __capi.cenarios[document.body.dataset.lugar].grupo.children.length }; });
  const acaba = () => p.evaluate(async () => { let t = 0; while ((__capi.vivo().estado().cheias || __capi.vivo().estado().pecas) && t < 60) { await anda(0.5); t += 0.5; } return t; });

  if (parte === 'regras') {
    const r = await p.evaluate(() => JSON.parse(JSON.stringify(__capi.e.vivo))); ok('jogo guardado estragado é limpo', JSON.stringify(r) === '{"igreja":["pombas"],"parque":["sapo"]}', r);
    const F = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/falas.json'), 'utf8')).capi, src = ['cenas', 'vivo'].map((f) => fs.readFileSync(path.join(__dirname, `../src/vivo/${f}.ts`), 'utf8')).join('\n');
    const pede = [...new Set([...src.matchAll(/'(vv_[a-z_0-9]+)'/g)].map((m) => m[1]))].filter((x) => !['vv_ok', 'vv_verso'].includes(x)); ok('toda fala tem texto', pede.every((x) => F[x]), pede.filter((x) => !F[x]));
    for (const x of ['vv_n_coelho', 'vv_n_coracao', 'vv_n_peixe', 'vv_n_patinho', 'vv_f_circulo', 'vv_f_quadrado', 'vv_f_triangulo', 'vv_q_bt_vermelho', 'vv_q_bt_amarelo', 'vv_q_bt_verde', 'vv_q_bt_azul']) ok(`fala ${x}`, !!F[x]);
    const voz = fs.readdirSync(path.join(__dirname, '../public/voz')), sem = Object.keys(F).filter((x) => x.startsWith('vv_')).flatMap((x) => [`capi_${x}.mp3`, `capim_${x}.mp3`]).filter((x) => !voz.includes(x)); ok('toda fala tem voz', !sem.length, sem.join(' ').slice(0, 300));
    const TODAS = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/falas.json'), 'utf8')), mudas = Object.entries({ ...TODAS, capim: { ...TODAS.capi, ...TODAS.capim } }).flatMap(([b, l]) => Object.keys(l).map((k) => `${b}_${k}.mp3`)).filter((x) => !voz.includes(x)); ok('nenhuma fala muda no jogo inteiro, nem a do menino', !mudas.length, `${mudas.length}: ${mudas.slice(0, 12).join(' ')}`);
    let total = 0; for (const l of LUGARES) { await vai(l); const f = await p.evaluate(() => { const s = __capi.vivo().estado(), f = [...new Set(s.pontos.flatMap((x) => x.f))]; return { n: f.length, faltam: f.filter((x) => !s.cenas.includes(x)) }; }); total += f.n; ok(`${l}: ${f.n} cenas, todas existem`, f.n >= 2 && !f.faltam.length, f.faltam); } console.log('descobertas do cenário:', total);
    // guarda e volta igual
    await p.evaluate(() => { __capi.e.vivo.praia = ['bola']; }); await vai('igreja'); await p.evaluate(() => { __capi.vivo().faz('rato', 'chao', 0.7, 0.68); }); await anda(1.2); const antes = await p.evaluate(() => JSON.stringify(__capi.e.vivo)); await p.waitForTimeout(500); await entra(); const depois = await p.evaluate(() => JSON.stringify(__capi.e.vivo)); ok('guarda o que achou', antes === depois && /rato/.test(depois) && /bola/.test(depois), `${antes} ${depois}`);
  }
  if (parte === 'toque') for (const l of extra || LUGARES) {
    await vai(l); const ids = await p.evaluate(() => __capi.vivo().estado().pontos.map((x) => x.id));
    const grade = await p.evaluate(() => { const r = {}; for (let y = 0.17; y < 0.78; y += 0.015) for (let x = 0.03; x < 0.98; x += 0.03) { const px = x * innerWidth, py = y * innerHeight, el = document.elementFromPoint(px, py); if (el?.id !== 'tela') continue; const a = __capi.vivo().acerta(x, y); if (a) (r[a.id] ??= []).push([px, py]); } return r; });
    for (const id of ids) {
      const pts = grade[id] || []; if (!pts.length) { if (['arvore', 'espantalho', 'cerca'].includes(id)) { console.log('só em tela maior:', `${l}/${id}`); continue; } ok(`${l}/${id}: dá para tocar`, false, 'nenhum ponto livre na tela'); continue; }
      let abriu = false, n = 0; for (let k = 0; k < Math.min(9, pts.length) && !abriu; k++) { const [x, y] = pts[Math.floor(((k + 0.5) / Math.min(9, pts.length)) * pts.length)]; n++; await p.evaluate(() => __capi.vivo().limpa()); await p.mouse.click(x, y); await anda(0.2); abriu = (await estado()).ocupados.includes(id); if (!abriu) { await vai('igreja'); await vai(l); } }
      ok(`${l}/${id}: o toque abre a cena`, abriu, `${pts.length} pontos, ${n} toques`);
    }
  }
  if (parte === 'cenas' || parte === 'leve') for (const l of extra || (parte === 'leve' ? ['igreja', 'praia', 'cozinha'] : LUGARES)) {
    await vai(l); await p.evaluate(() => __capi.vivo().limpa()); await anda(0.5); const l0 = await p.evaluate(() => { const v = new Map(); for (const x of __capi.vivo().estado().pontos) for (const f of x.f) if (!v.has(f)) v.set(f, x.id); return [...v]; }), antes = (await estado()).filhos;
    for (const [f, id] of l0) {
      await p.evaluate(([f, id]) => { __capi.vivo().limpa(); __capi.vivo().faz(f, id, 0.3 + Math.random() * 0.4, 0.6); }, [f, id]); await anda(1.6); await foto(`${l}_${f}_a`);
      // toca em tudo o que estiver vivo, e responde se perguntar
      const t = await p.evaluate(async () => {
        let t = 0; while (t < 60) { const s = __capi.vivo().estado(); if (!s.cheias && !s.pecas) break; const b = document.querySelector('.vv-p.on button:not(.nao)'); if (b && Math.random() < 0.5) b.click(); await new Promise((r) => setTimeout(r, 4)); await anda(0.5); t += 0.5; } return t;
      }); const s = await estado(); await foto(`${l}_${f}_b`);
      ok(`${l}: ${f} (${t.toFixed(0)} s)`, t < 45 && !s.cheias && !s.pecas && !s.quentes && Math.abs(s.filhos - antes) <= 1, { ...s, antes });
      if (await p.evaluate((l) => document.body.dataset.lugar !== l, l)) await vai(l); await fecha();
    }
  }
  if (parte === 'pergunta') {
    await vai('igreja'); const m0 = () => p.evaluate(() => [__capi.e.moedas, __capi.e.xp]);
    const abre = async () => { await p.evaluate(() => { __capi.vivo().limpa(); __capi.vivo().faz('formigas', 'chao', 0.7, 0.68); }); await p.evaluate(async () => { let t = 0; while (!document.querySelector('.vv-p.on') && t++ < 80) await anda(0.25); }); await anda(0.4); };
    await abre(); const mede = await p.evaluate(() => { const r = document.querySelector('.vv-p').getBoundingClientRect(); return { cabe: r.left >= 0 && r.right <= innerWidth && r.top >= 0, topo: r.top, botoes: [...document.querySelectorAll('.vv-p button')].map((x) => [x.getBoundingClientRect().width, x.getBoundingClientRect().height]) }; }); ok('a pergunta cabe e tem botões grandes', mede.cabe && mede.botoes.length === 3 && mede.botoes.every(([a, b]) => a >= 48 && b >= 44), mede); await foto('pergunta');
    const n = await p.evaluate(() => __capi.vivo().estado().pecas), a = await m0(); await p.evaluate((n) => { [...document.querySelectorAll('.vv-p button')].find((x) => x.textContent === String(n)).click(); }, n); await anda(0.8); await foto('certo'); const d = await m0(); ok('acertou: ganha', d[0] > a[0] && d[1] > a[1], [a, d]); await acaba();
    await abre(); const n2 = await p.evaluate(() => __capi.vivo().estado().pecas), a2 = await m0(); await p.evaluate((n) => { [...document.querySelectorAll('.vv-p button')].find((x) => x.textContent !== String(n)).click(); }, n2); await anda(3); await foto('errado'); const d2 = await m0(); ok('errou: não perde nada', d2[0] >= a2[0] && d2[1] >= a2[1], [a2, d2]); ok('errou: a pergunta continua', await p.evaluate(() => !!document.querySelector('.vv-p.on .nao')));
    await p.evaluate((n) => { [...document.querySelectorAll('.vv-p button')].find((x) => x.textContent === String(n)).click(); }, n2); await acaba(); const d3 = await m0(); ok('depois do erro, acertar não paga', d3[0] === d2[0], [d2, d3]); ok('a pergunta sai da tela', await p.evaluate(() => !document.querySelector('.vv-p.on')));
    await abre(); await acaba(); ok('sem resposta, some sozinha', await p.evaluate(() => !document.querySelector('.vv-p.on') && !__capi.vivo().estado().pecas));
  }
  // brinca de verdade: toca com o dedo em cada coisa viva até acabar
  if (parte === 'brinca') for (const [l, f, id] of [['igreja', 'estrelas', 'parede'], ['banho', 'bolhas', 'parede'], ['escola', 'balao', 'parede'], ['praia', 'bola', 'bola'], ['mercado', 'casca', 'chao'], ['medico', 'formas', 'formas'], ['atelie', 'carreteis', 'carreteis'], ['cozinha', 'panelas', 'parede'], ['banho', 'patinho', 'parede'], ['parque', 'toupeira', 'chao']]) {
    await vai(l); await p.evaluate(([f, id, l]) => { __capi.vivo().limpa(); __capi.e.vivo[l] = [f]; __capi.vivo().faz(f, id, 0.7, 0.6); }, [f, id, l]); const a = await p.evaluate(() => __capi.e.xp); let toques = 0;
    for (let k = 0; k < 60; k++) { await anda(0.3); const q = await p.evaluate(() => { const V = __capi.cam.position.clone(); return __capi.vivo().estado().quentes.map((o) => { o.updateWorldMatrix(true, true); let n = 0; const c = V.clone().set(0, 0, 0), w = V.clone(); o.traverse((x) => { if (x.isMesh && x.visible) { x.geometry.boundingBox || x.geometry.computeBoundingBox(); x.geometry.boundingBox.getCenter(w); x.localToWorld(w); c.add(w); n++; } }); if (!n) return null; c.divideScalar(n).project(__capi.cam); return [((c.x + 1) / 2) * innerWidth, ((1 - c.y) / 2) * innerHeight]; }).filter((x) => x && document.elementFromPoint(x[0], x[1])?.id === 'tela'); }); if (q.length) { const [x, y] = q[k % q.length]; await p.mouse.click(x, y); toques++; } if (!(await estado()).cheias) break; }
    await acaba(); const d = await p.evaluate(() => __capi.e.xp); ok(`${l}: brincar com ${f} até o fim dá prêmio`, d > a, `${toques} toques, ${a} -> ${d}`);
  }
  if (parte === 'sai') for (const [l, f, id, t] of [['igreja', 'formigas', 'chao', 4], ['escola', 'lousa', 'lousa', 2.4], ['mercado', 'carrinho', 'carrinho', 1.5], ['praia', 'bola', 'chao', 2], ['parque', 'desliza', 'escorrega', 1.2], ['escola', 'dancaUrso', 'urso', 0.9]]) {
    await vai(l); const antes = await p.evaluate((id) => { __capi.vivo().limpa(); return __capi.vivo().coisa(id); }, id);
    const fez = await p.evaluate(([f, id]) => __capi.vivo().faz(f, id, 0.7, 0.6), [f, id]); if (!fez) { ok(`${l}: ${f} existe`, false); continue; } await anda(t); const meio = await estado(); await vai('quarto'); const s = await estado(); ok(`${l}: sair no meio de ${f}`, meio.cheias === 1 && !s.cheias && !s.pecas && !s.quentes, { meio, s });
    await vai(l); const depois = await p.evaluate((id) => __capi.vivo().coisa(id), id); ok(`${l}: a coisa voltou para o lugar`, antes === depois, `${antes} -> ${depois}`);
  }
  if (parte === 'tudo') {
    await vai('cozinha'); const falta = await p.evaluate(() => { const f = [...new Set(__capi.vivo().estado().pontos.flatMap((x) => x.f))]; __capi.e.vivo.cozinha = f.slice(1); return f[0]; }); const a = await p.evaluate(() => __capi.e.moedas);
    await p.evaluate((f) => __capi.vivo().faz(f, 'parede', 0.5, 0.3), falta); await acaba(); await anda(2.6); await foto('tudo'); const d = await p.evaluate(() => __capi.e.moedas); ok('achou tudo do lugar: prêmio', d - a >= 60, [a, d]);
    await p.evaluate((f) => __capi.vivo().faz(f, 'parede', 0.5, 0.3), falta); await acaba(); await anda(2.6); const d2 = await p.evaluate(() => __capi.e.moedas); ok('o prêmio é uma vez só', d2 - d < 20, [d, d2]);
    await p.evaluate(() => { __capi.achados().caderno('vivo'); }); await p.waitForTimeout(700); await foto('caderno'); const c = await p.evaluate(() => { const q = document.querySelector('.ds-lugares'), r = document.querySelector('.ds-caderno').getBoundingClientRect(); return { n: q.children.length, cheio: q.querySelectorAll('.cheio').length, cabe: r.left >= 0 && r.right <= innerWidth && [...q.querySelectorAll('b,span')].every((x) => x.scrollWidth <= x.parentElement.clientWidth + 1) }; }); ok('o caderno mostra os lugares', c.n === 15 && c.cheio === 1 && c.cabe, c);
  }
  await b.close(); console.log(ruim ? `${ruim} com problema` : 'tudo certo'); if (ruim) process.exit(1);
})().catch((e) => { console.log('QUEBROU', e.message.slice(0, 500)); process.exit(1); });
