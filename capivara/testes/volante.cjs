// dirigir nos jogos de carro: node testes/volante.cjs escolhe|dedo|setas|inclina|curva|vento|largada|corrida|ajustes|dupla ; TELA=360x640 FOTOS=pasta
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'escolhe', FOTOS = process.env.FOTOS || '/tmp/volante'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: +(process.env.NITIDO || 1) }), p = await c.newPage(); p.setDefaultTimeout(30000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300)));
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 300, regua: 2, xp: 5200, idade: 1, fome: 90, sede: 90, banho: 90, alegria: 80, sono: 90, tem: [], usa: {}, despensa: {}, veiculo: '' };
  const guardado = { escolhe: '', setas: 'setas', inclina: 'inclina' }[parte];
  await p.addInitScript(([e, v]) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); if (v) localStorage.setItem('capivara.opcoes', JSON.stringify({ volante: v })); }, [JSON.stringify(E), guardado]);
  await p.goto(`http://localhost:${process.env.PORTA || 4392}/?teste&festa=nenhuma&tempo=limpo&horas=12&forca=${process.env.FORCA || 0}${parte === 'escolhe' ? '&volante' : ''}`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
  await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), clica = (q) => p.evaluate((q) => document.querySelector(q).click(), q), j = (f, a) => p.evaluate(f, a);
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < Math.round(s * 30); i++) { __capi.passo(1 / 30); if (i % 6 === 0) await null; } }, s);
  await clica('#b-jogar-ja'); await p.waitForSelector('[data-p]', { state: 'attached' }); for (let i = 0; i < 20; i++) await anda(0.1); await seca(); await p.waitForTimeout(300); await clica('[data-p]'); await p.waitForTimeout(400); await anda(0.5); await seca();
  const foto = async (n) => { await p.waitForTimeout(450); await j(() => { __capi.jogo()?.poe?.(0); __capi.rend.render(__capi.cena, __capi.cam); }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  const abre = async (id, n = 1, f = 0) => { await j(([i, n, f]) => { document.querySelector('#janela').className = ''; __capi.brinca().direto(i, n, f); }, [id, n, f]); await anda(0.1); };
  /** Anda até a corrida começar e põe os amigos bem longe. */
  const corre = async (longe = true) => { for (let i = 0; i < 80 && (await j(() => !['corre', 'anda'].includes(__capi.jogo().estado))); i++) await anda(0.15); if (longe) await j(() => { const q = __capi.jogo(); q.coisas.length = 0; q.amigos = () => { q.turma.forEach((c, k) => { if (k) c.s = q.eu.s - 9 - k * 2; }); }; }); };
  const x = () => j(() => { const q = __capi.jogo(); return +(q.eu ? q.eu.x : q.x).toFixed(2); });
  const ponta = (q, tipo, id, px, py) => p.evaluate(([q, tipo, id, px, py]) => document.querySelector(q).dispatchEvent(new PointerEvent(tipo, { pointerId: id, clientX: px, clientY: py, bubbles: true, cancelable: true, pointerType: 'touch' })), [q, tipo, id, px, py]);
  const inteiro = async (n, q, min = 44) => { const l = await p.evaluate((q) => [...document.querySelectorAll(q)].map((o) => { const r = o.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5, toca: !!t && (o === t || o.contains(t)) }; }), q); ok(n, l.length && l.every((r) => !r.fora && r.toca && r.w >= min && r.h >= min), JSON.stringify(l)); return l; };
  const solto = (l) => l.every((a, i) => l.every((b, k) => k <= i || a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y));

  if (parte === 'escolhe') {
    await abre('kart'); ok('pergunta como quer dirigir', await j(() => document.querySelectorAll('#volantes button').length) === 3); await inteiro('os três botões cabem', '#volantes button', 80); await foto('escolhe');
    await anda(4); ok('a corrida espera a escolha', await j(() => __capi.jogo().estado === 'chega' && __capi.jogo().eu.s === 0));
    await clica('#volantes [data-v=inclina]'); await p.waitForTimeout(1700); ok('sem sensor, avisa e deixa escolher outro', await j(() => /inclina/.test(document.querySelector('#volantes p').textContent) && !!document.querySelector('#volantes'))); await foto('sem_sensor');
    await clica('#volantes [data-v=setas]'); ok('escolheu as setas e ficou guardado', await j(() => !document.querySelector('#volantes') && JSON.parse(localStorage.getItem('capivara.opcoes')).volante === 'setas'));
    await corre(); await p.waitForTimeout(500); const l = await inteiro('setas, turbo e volante cabem e dão para tocar', '.vseta, #turbo, #vtroca', 44); ok('nenhum botão em cima do outro', solto(l)); await foto('setas');
    const s0 = await j(() => __capi.jogo().eu.s); await clica('#vtroca'); await anda(2); ok('trocar no meio para a corrida', Math.abs((await j(() => __capi.jogo().eu.s)) - s0) < 0.3 && await j(() => !!document.querySelector('#volantes')));
    await clica('#volantes [data-v=dedo]'); await anda(1); ok('e ela continua de onde estava', (await j(() => __capi.jogo().eu.s)) > s0 + 2 && await j(() => document.querySelectorAll('.vseta.fora').length === 2));
    await j(() => window.__voltar()); await p.waitForTimeout(700); await seca(); await abre('kart'); ok('na outra vez não pergunta de novo', await j(() => !document.querySelector('#volantes')));
  }
  if (parte === 'dedo') {
    await abre('kart'); await corre(); await ponta('#tela', 'pointerdown', 1, w * 0.85, h * 0.6); await anda(0.6); ok('encostar o dedo não joga o carro para o lado', Math.abs(await x()) < 0.15, await x());
    await ponta('#tela', 'pointermove', 1, w * 0.55, h * 0.6); await anda(0.5); const e = await x(); ok('arrastar para a esquerda leva para a esquerda', e < -1, e);
    await ponta('#turbo', 'pointerdown', 2, w / 2, h - 60); await ponta('#turbo', 'pointerup', 2, w / 2, h - 60); await ponta('#tela', 'pointermove', 1, w * 0.95, h * 0.6); await anda(0.6); const d = await x(); ok('tocar no turbo com outro dedo não solta o volante', d > 0.8, d);
    await ponta('#tela', 'pointermove', 1, w * 1.6, h * 0.6); await anda(0.4); ok('não sai da pista', (await x()) <= 1.75); await ponta('#tela', 'pointermove', 1, w * 1.45, h * 0.6); await anda(0.4); const v = await x(); ok('voltar o dedo volta o carro na mesma hora', v < 1.1, v); await ponta('#tela', 'pointerup', 1, w * 1.45, h * 0.6);
    const a = await x(); await ponta('#tela', 'pointerdown', 1, w * 0.1, h * 0.6); await ponta('#tela', 'pointerup', 1, w * 0.1, h * 0.6); await anda(0.7); const f = await x(); ok('um toque de lado muda de faixa', f < a - 0.5 && f > a - 1, `${a} -> ${f}`);
  }
  if (parte === 'setas') {
    await abre('kart'); await corre(); await p.waitForTimeout(400); const l = await inteiro('setas inteiras', '.vseta, #turbo', 70); ok('soltas uma da outra', solto(l));
    await ponta('.vseta.dir', 'pointerdown', 1, w - 50, h - 50); await anda(0.25); const a = await x(); await anda(0.9); const d = await x(); ok('segurar vira aos poucos até a beirada', a > 0.1 && a < 1 && d > 1.4, `${a} ${d}`);
    await ponta('.vseta.dir', 'pointerup', 1, w - 50, h - 50); const s = await x(); await anda(0.8); ok('soltou, segue reto', Math.abs((await x()) - s) < 0.75, `${s} ${await x()}`);
    await ponta('.vseta.esq', 'pointerdown', 1, 50, h - 50); await anda(0.12); await ponta('.vseta.esq', 'pointerup', 1, 50, h - 50); const t0 = await x(); await anda(0.6); ok('um toquinho vira só um pouco', Math.abs((await x()) - s) < 1.6 && (await x()) < s, `${t0} ${await x()}`);
  }
  if (parte === 'inclina') {
    const tomba = (g, b = 45) => j(([g, b]) => dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: b, gamma: g })), [g, b]), dirige = async (g, s, b) => { for (let i = 0; i < s * 10; i++) { await tomba(g, b); await anda(0.1); } };
    await tomba(2); await abre('kart'); await corre(); await dirige(2, 0.6); ok('do jeito que ela segura, vai reto', Math.abs(await x()) < 0.12, await x());
    await dirige(30, 0.9); ok('tombou para a direita, foi para a direita', (await x()) > 1.1, await x()); await dirige(-28, 1.1); ok('tombou para a esquerda, foi para a esquerda', (await x()) < -1.1, await x()); await dirige(2, 0.9); ok('voltou o celular, voltou para o meio', Math.abs(await x()) < 0.3, await x());
    await dirige(88, 1, 80); ok('com o celular em pé na mão também funciona', Math.abs(await x()) > 0.2, await x());
  }
  if (parte === 'curva' || parte === 'vento' || parte === 'largada') {
    if (parte === 'largada') {
      await abre('kart', 1, 0); for (let i = 0; i < 80 && await j(() => __capi.jogo().estado !== 'corre'); i++) await anda(0.05); await ponta('#tela', 'pointerdown', 1, w / 2, h * 0.6); await anda(0.1); ok('tocou na hora do Já: arranca', await j(() => __capi.jogo().eu.turbo > 0.5)); await foto('largada');
      await abre('kart', 1, 0); await ponta('#tela', 'pointerup', 1, w / 2, h * 0.6); await corre(); await anda(0.8); await ponta('#tela', 'pointerdown', 1, w / 2, h * 0.6); await anda(0.1); ok('tocou tarde: larga normal, sem castigo', await j(() => __capi.jogo().eu.turbo === 0));
    }
    if (parte === 'curva') for (const n of [0, 1, 2]) {
      const r = await j((n) => { __capi.brinca().direto('kart', n, 2); const q = __capi.jogo(); q.amigos = () => { q.turma.forEach((c, k) => { if (k) c.s = q.eu.s - 9 - k * 2; }); }; let forte = 0, antes = 0, vezes = 0, t = 0, imp = 0; for (let i = 0; i < 30 * 90 && q.estado !== 'passou'; i++) { const k = q.pista.rumo.curva(); if (q.estado === 'corre') { t++; q.eu.alvo = Math.abs(k) > 0.36 ? Math.sign(k) * 1.1 : 0; if (Math.abs(k) > 0.42) forte++; if (Math.abs(k) > 0.42 && antes <= 0.42) vezes++; antes = Math.abs(k); } const s = q.eu.seta; __capi.passo(1 / 30); if (q.eu.seta > s + 0.3) imp++; } return { curvas: vezes, emCurva: +(forte / t).toFixed(2), derrapadas: q.derrapadas, impulsos: imp, segundos: Math.round(t / 30) }; }, n);
      ok(`nível ${n}: quem fica por dentro ganha impulso`, r.derrapadas >= 3 && r.derrapadas <= r.curvas && r.emCurva < 0.75, JSON.stringify(r));
      const m = await j((n) => { __capi.brinca().direto('kart', n, 2); const q = __capi.jogo(); q.amigos = () => { q.turma.forEach((c, k) => { if (k) c.s = q.eu.s - 9 - k * 2; }); }; for (let i = 0; i < 30 * 90 && q.estado !== 'passou'; i++) { q.eu.alvo = 0; __capi.passo(1 / 30); } return q.derrapadas; }, n); ok(`nível ${n}: no meio da pista não derrapa`, m === 0, m);
    }
    if (parte === 'curva') { await abre('kart', 1, 0); await corre(); await j(async () => { const q = __capi.jogo(); for (let i = 0; i < 30 * 40; i++) { const k = q.pista.rumo.curva(); q.eu.alvo = Math.abs(k) > 0.36 ? Math.sign(k) * 1.1 : 0; if (q.derrapa > 0.75) return; __capi.passo(1 / 30); if (i % 6 === 0) await null; } }); await foto('curva'); }
    if (parte === 'vento') {
      await abre('kart', 1, 0); await corre(false); const r = await j(async () => { const q = __capi.jogo(), o = q.turma[1]; q.coisas.length = 0; q.amigos = () => { q.turma.forEach((c, k) => { if (k > 1) c.s = q.eu.s - 9 - k * 2; }); o.s = q.eu.s + 2.6; o.x = q.eu.x; }; q.vento = 0; q.eu.seta = q.eu.turbo = 0; let t = 0; while (t < 90 && q.eu.seta <= 0) { __capi.passo(1 / 30); t++; if (t % 5 === 0) await null; } return { t: +(t / 30).toFixed(2), espera: q.vento }; }); ok('atrás de um amigo ganha embalo', r.t > 0.7 && r.t < 1.6 && r.espera < -2, JSON.stringify(r)); await foto('vento');
      ok('mas não o tempo todo', await j(async () => { const q = __capi.jogo(); let n = 0, a = 0; for (let i = 0; i < 300; i++) { __capi.passo(1 / 30); if (q.eu.seta > a + 0.2) n++; a = q.eu.seta; if (i % 5 === 0) await null; } return n >= 1 && n <= 3; }));
    }
  }
  if (parte === 'corrida') {
    await abre('corrida', 0, 0); await corre(false); await ponta('#tela', 'pointerdown', 1, w * 0.3, h * 0.6); await ponta('#tela', 'pointermove', 1, w * 0.6, h * 0.6); await anda(0.6); ok('arrastar dirige', (await x()) > 0.7, await x());
    await ponta('#freio', 'pointerdown', 2, w / 2, h - 60); await anda(0.5); const v = await j(() => __capi.jogo().vel); await ponta('#tela', 'pointermove', 1, w * 0.25, h * 0.6); await anda(0.8); ok('freia com um dedo e dirige com o outro', v < 1.6 && (await x()) < -0.3, `${v.toFixed(2)} ${await x()}`); await ponta('#freio', 'pointerup', 2, w / 2, h - 60);
    await clica('#vtroca'); await clica('#volantes [data-v=setas]'); await anda(0.3); await p.waitForTimeout(500); for (let i = 0; i < 100 && await j(() => __capi.jogo().freio.className.includes('fora')); i++) await anda(0.2); await p.waitForTimeout(500); const l = await inteiro('setas e freio cabem', '.vseta, #freio, #vtroca', 44); ok('soltos um do outro', solto(l)); await foto('corrida');
  }
  if (parte === 'ajustes') {
    await j(() => { document.querySelector('#b-menu, #b-ajustes, [aria-label=Ajustes], [aria-label=Configurações]')?.click(); }); await anda(0.5); await p.waitForTimeout(500); if (!(await j(() => !!document.querySelector('#b-jeito')))) { console.log(await j(() => [...document.querySelectorAll('button')].map((b) => b.id || b.getAttribute('aria-label')).join())); } await clica('#b-jeito'); await p.waitForTimeout(400); await p.screenshot({ path: `${FOTOS}/ajustes.png` });
    ok('há a escolha de dirigir', await j(() => document.querySelectorAll('[data-dirige]').length === 3)); await inteiro('botões cabem', '[data-dirige]', 44); await clica('[data-dirige=setas]'); ok('guardou', await j(() => JSON.parse(localStorage.getItem('capivara.opcoes')).volante === 'setas' && document.querySelector('[data-dirige=setas]').getAttribute('aria-pressed') === 'true'));
  }
  await b.close(); console.log(ruim ? `${ruim} FALHAS` : 'TUDO OK'); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log('QUEBROU', e.message.slice(0, 500)); process.exit(1); });
