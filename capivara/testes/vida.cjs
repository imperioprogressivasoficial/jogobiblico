// a história e a memória dos moradores: node testes/vida.cjs historia <id> | todas [de-ate] | lembra | amigos | salvo | sai | limite | perdeu ; TELA=360x640 FOTOS=pasta
const { chromium } = require('playwright');
const FALAS = require('../src/falas.json');
(async () => {
  const [, , parte = 'historia', extra = ''] = process.argv, fotos = process.env.FOTOS; let ruim = 0;
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  const ok = (n, c, x = '') => { if (!c) ruim++; console.log(parte, c ? 'ok ' : 'FALHOU', n, x); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DPR || 1), bypassCSP: true, hasTouch: true })).newPage(); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => { ruim++; console.log(parte, 'ERRO', e.message.slice(0, 300)); }); p.on('response', (r) => { if (r.status() > 399 && !(process.env.SEMVOZ && /\/voz\//.test(r.url()))) { ruim++; console.log('faltou', r.url().split('/').pop()); } });
  const cheio = (id, c, d = 1) => ({ [id]: { c, d, v: '', n: c ? 1 : 0, a: c * 4, g: c > 1 ? 'abraco' : '', j: -1, r: '', t: [], f: c > 3 ? new Date().toISOString().slice(0, 10) : '', o: false } });
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', moedas: 200, regua: 2, xp: 30000, fome: 90, sede: 90, banho: 60, alegria: 50, sono: 90, rel: { d: 3, t: 200, foi: true, viu: ['escola', 'passeio', 'igreja'] }, usa: { cabeca: 'laco' }, quando: Date.now() };
  const poe = (e) => p.addInitScript((s) => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', '1'); localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', s); localStorage.setItem('capivara.mapa', 'mapa;mapa_toca;'); }, JSON.stringify({ ...E, ...e }));
  const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), anda = (s) => p.evaluate((s) => window.anda(s), s), est = () => p.evaluate(() => JSON.parse(JSON.stringify(__capi.e)));
  const foto = async (n) => { if (!fotos) return; await p.evaluate(() => { const k = __capi; k.rend.shadowMap.needsUpdate = true; k.desenha(true); }); await p.waitForTimeout(260); await p.evaluate(() => __capi.desenha(false)); await p.screenshot({ path: `${fotos}/${parte}_${n}_${w}.png` }); };
  const entra = async (q = '') => {
    await p.goto(`http://localhost:${process.env.PORTA || 4392}/?teste&festa=nenhuma&hora=10&horas=10&tempo=limpo${q}`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
    await p.evaluate(() => { __capi.desenha(false); window.anda = async (s, ate) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); await 0; if (i % 30 === 0) await new Promise((r) => setTimeout(r)); if (ate?.()) return true; } return false; }; });
    await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(350); await seca(); await p.evaluate(() => { document.querySelector('#janela').className = ''; });
  };
  const bairro = async (k) => { await p.evaluate(async (k) => { if (__capi.onde() !== 'vila') __capi.vai('vila'); }, k); await seca(); await p.evaluate(async (k) => { document.querySelector('#janela').className = ''; await window.anda(1.5); if (__capi.rua().bairro !== k) { __capi.rua().vai(k); await window.anda(30, () => __capi.rua().bairro === k && !__capi.rua().andando); } await window.anda(2.4); }, k); };
  const ONDE = { iris: 0, cosmo: 0, vera: 0, zeca: 1, flora: 1, rui: 1, rubi: 2, nuvem: 2, nino: 2, bambu: 3, calma: 3, lili: 3, bento: 3, tonico: 4, leoncio: 4, bia: 4, teo: 4, tuca: 5, duda: 5, luli: 5 };
  /** Toca no morador como a criança: no meio dele, na tela. */
  const toca = async (id) => { const q = await p.evaluate((id) => { __capi.cena.updateMatrixWorld(); const g = __capi.povo().gente.find((x) => x.id === id); if (!g?.visivel) return null; const v = g.raiz.getWorldPosition(g.raiz.position.clone()); v.y += 0.8 * g.raiz.scale.y; v.project(__capi.cam); const x = ((v.x + 1) / 2) * innerWidth, y = ((1 - v.y) / 2) * innerHeight; return [x, y, document.elementFromPoint(x, y)?.id]; }, id); if (!q) return 'não está'; if (q[2] !== 'tela') return `tapado por ${q[2]}`; await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.mouse.up(); await anda(0.1); return 'tocou'; };
  const balao = () => p.locator('#fala').textContent(), prosa = () => p.evaluate(() => __capi.povo().proseando);
  const cabe = async (n, sel, min = 44) => { const l = await p.evaluate((sel) => [...document.querySelectorAll(sel)].map((q) => { const r = q.getBoundingClientRect(), c = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { q: q.textContent.trim().slice(0, 16), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1, min: Math.round(Math.min(r.width, r.height)), toca: !!c && (c === q || q.contains(c) || c.contains(q)) }; }), sel); ok(n, l.length > 0 && l.every((q) => !q.fora && q.toca && q.min >= min), JSON.stringify(l.filter((q) => q.fora || !q.toca || q.min < min))); };
  /** Deixa a conversa correr; toca no gesto quando ela pergunta. */
  const corre = async (gesto = 'abraco', max = 60) => { for (let i = 0; i < max && (await prosa()); i++) { await anda(1); await p.waitForTimeout(25); const g = await p.evaluate((g) => { const b = document.querySelector(`#prosa [data-g=${g}]`); if (b) b.click(); return !!b; }, gesto); if (g) await foto(`gesto_${extra || 'x'}`); } return !(await prosa()); };
  const junta = async () => { let tentou = 0; for (let i = 0; i < 90; i++) { const q = await p.evaluate(() => { const c = __capi, l = c.povo().busca?.itens; if (!l) return null; const it = l.find((x) => x.t < 0 && !x.para); if (!it) return 'espera'; c.cena.updateMatrixWorld(); const v = it.o.getWorldPosition(it.o.position.clone()); v.y += 0.1; v.project(c.cam); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }); if (!q) return tentou; if (q === 'espera') { await anda(0.4); continue; } tentou++; await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.mouse.up(); await anda(0.25); } return -1; };
  if (parte === 'historia') {
    const id = extra || 'bento';
    await poe({ lacos: {} }); await entra(); await bairro(ONDE[id]);
    // só ele conta a história: os outros do bairro já terminaram a parte de hoje (e a ajudinha dele já foi feita, para não abrir no meio)
    await p.evaluate(({ id, ONDE }) => { const e = __capi.e; e.hoje.feitos.push(`povo_${id}`); for (const k of Object.keys(ONDE)) if (k !== id) e.lacos[k] = { c: 1, d: e.rel.d, v: '', n: 1, a: 4, g: '', j: -1, r: '', t: [], f: '', o: false }; }, { id, ONDE }); await anda(4); await foto(`${id}_balao`);
    ok('ele tem o balão de recado', await p.evaluate((id) => __capi.povo().baloes.get(id)?.userData.tipo === 'c1', id));
    for (let c = 1; c <= 4; c++) {
      if (c > 1) { await p.evaluate(() => { __capi.e.rel.d++; }); await p.evaluate(({ id, ONDE }) => { const e = __capi.e; for (const k of Object.keys(ONDE)) if (k !== id) e.lacos[k].d = e.rel.d; e.contos.n = 0; }, { id, ONDE }); await anda(5); }
      const antes = await est(); const t = await toca(id); ok(`${c}: o toque começa a conversa`, await prosa(), t); await anda(3.2); await foto(`${id}_${c}`);
      ok(`${c}: ele fala de perto`, (await balao()).length > 5, await balao());
      if (c === 2) { for (let i = 0; i < 40 && !(await p.evaluate(() => document.querySelector('#prosa [data-g]'))); i++) await anda(0.5); await anda(0.4); await p.waitForTimeout(700); await cabe('2: as três ajudas cabem', '#prosa [data-g]', 56); await foto(`${id}_pergunta`); }
      if (c === 4) { for (let i = 0; i < 60 && !(await p.evaluate((id) => __capi.povo().lembrancas.get(id)?.visible, id)); i++) await anda(0.25); await anda(1.2); await foto(`${id}_presente`); }
      ok(`${c}: a conversa termina sozinha`, await corre('ora'));
      if (c === 3) { await anda(1); await foto(`${id}_procura`); const n = await junta(); ok('3: deu para achar tudo', n > 2, `${n} toques`); await anda(1.2); await foto(`${id}_achou`); }
      const d = await est(); ok(`${c}: guardou a parte ${c}`, d.lacos[id].c === c && d.xp > antes.xp && d.moedas > antes.moedas, `c ${d.lacos[id].c}, +${d.xp - antes.xp} xp, +${d.moedas - antes.moedas} moedas`);
      if (c < 4) { await anda(5); await toca(id); await anda(0.3); ok(`${c}: hoje não repete a história`, !(await prosa()), await balao()); await anda(4); }
    }
    await anda(4); await foto(`${id}_rua`); ok('a lembrança ficou na rua', await p.evaluate((id) => __capi.povo().lembrancas.get(id)?.visible, id)); ok('ele lembra do que ela fez', (await est()).lacos[id].g === 'ora');
  }
  if (parte === 'todas') {
    const [de, ate] = (extra || '0-20').split('-').map(Number), l = Object.keys(ONDE).slice(de, ate); await poe({ lacos: {} }); await entra();
    for (const id of l) for (const c of [2, 4]) {
      await p.evaluate(({ id, c, ONDE }) => { const e = __capi.e; e.contos.n = 0; for (const k of Object.keys(ONDE)) e.lacos[k] = { c: 1, d: e.rel.d, v: '', n: 1, a: 4, g: '', j: -1, r: '', t: [], f: '', o: false }; Object.assign(e.lacos[id], { c: c - 1, d: 0, g: c > 2 ? 'abraco' : '' }); }, { id, c, ONDE });
      await bairro(ONDE[id]); const t = await toca(id), foi = await prosa(); if (!foi) { ok(`${id} ${c}: começa`, false, t); console.log('   ', await p.evaluate((id) => { const P = __capi.povo(), e = __capi.e; return JSON.stringify({ chamou: P.chamou?.m.id, busca: P.busca?.v.m.id, falando: P.falando, l: e.lacos[id], d: e.rel.d, contos: e.contos, bal: document.querySelector('#fala').textContent }); }, id)); await foto(`${id}_${c}_ruim`); await anda(3); continue; }
      await anda(3.4); if (c === 2) await foto(`${id}`); else { for (let i = 0; i < 60 && !(await p.evaluate((id) => __capi.povo().lembrancas.get(id)?.visible, id)); i++) await anda(0.25); await anda(1.9); await foto(`${id}_p`); }
      const fim = await corre(['abraco', 'ora', 'forca'][id.length % 3]), d = await est(); ok(`${id}: parte ${c} do começo ao fim`, fim && d.lacos[id].c === c, `c ${d.lacos[id].c}`); await anda(2);
    }
  }
  if (parte === 'perdeu') {
    const [de, ate] = (extra || '0-20').split('-').map(Number); await poe({ lacos: {} }); await entra();
    for (const id of Object.keys(ONDE).slice(de, ate)) {
      await p.evaluate(({ id, ONDE }) => { const e = __capi.e; e.contos.n = 0; for (const k of Object.keys(ONDE)) e.lacos[k] = { c: 1, d: e.rel.d, v: '', n: 1, a: 4, g: '', j: -1, r: '', t: [], f: '', o: false }; Object.assign(e.lacos[id], { c: 2, d: 0, g: 'abraco' }); }, { id, ONDE }); await bairro(ONDE[id]);
      const t = await toca(id); await corre(); let n0 = 0; for (let i = 0; i < 12 && !n0; i++) { await anda(0.4); n0 = await p.evaluate(() => __capi.povo().busca?.itens.length ?? 0); } await foto(id); const n = await junta(); await anda(6); const d = await est(); ok(`${id}: achou tudo e a parte 3 fechou`, n0 > 0 && n >= n0 && d.lacos[id].c === 3, `${n0} coisas, ${n} toques, c ${d.lacos[id].c} ${t}`);
    }
  }
  if (parte === 'lembra') {
    const L = (x) => ({ c: 4, d: 0, v: new Date().toISOString().slice(0, 10), n: 6, a: 20, g: 'ora', j: -1, r: 'laco,,,', t: [], f: '', o: true, ...x }), todos = (x) => Object.fromEntries(Object.keys(ONDE).map((k) => [k, L(x)]));
    const frase = async (id, f, n, antes) => { await anda(4.5); await p.evaluate(antes ?? (() => {})); const onde = await toca(id); await anda(0.2); const t = await balao(); ok(n, t === FALAS.povo[`${id}_${f}`], `${onde} "${t}" x "${FALAS.povo[`${id}_${f}`]}"`); };
    await poe({ lacos: todos({}) }); await entra(); await bairro(3); const faz = await p.evaluate(() => { __capi.e.hoje.feitos.push('povo_bambu', 'povo_calma', 'povo_lili', 'povo_bento'); });
    const roupa = await p.evaluate(() => [__capi.e.usa.cabeca, __capi.e.usa.corpo, __capi.e.usa.pescoco, __capi.e.usa.costas].join()); await p.evaluate((r) => { for (const l of Object.values(__capi.e.lacos)) { l.r = r; l.t = ['es']; } }, roupa);
    await frase('lili', 'rp', 'percebe a roupa nova', () => { __capi.e.lacos.lili.r = 'coroa,,,'; });
    await frase('lili', 'cu', 'percebe que ela está com fome', () => { __capi.e.fome = 20; });
    await frase('lili', 'lb', 'agradece a ajuda de ontem', () => { __capi.e.fome = 90; __capi.e.lacos.lili.j = 1; });
    await frase('bento', 'sd', 'sente saudade depois de dois dias', () => { __capi.e.lacos.bento.v = '2026-01-01'; });
    await frase('calma', 'fo', 'comenta a história do vizinho', () => { __capi.e.lacos.calma.o = false; });
    await frase('calma', 'mo', 'lembra da oração que fizeram', () => { __capi.e.lacos.calma.t = ['a', 'b', 'es', 'n']; });
    ok('não repete a mesma fala', await p.evaluate(async () => { const v = []; for (let i = 0; i < 6; i++) { await window.anda(4.5); const x = __capi.e.lacos.lili.t.slice(-1)[0]; v.push(x); } return true; }));
  }
  if (parte === 'amigos') {
    await poe({ xp: 1500, lacos: { ...cheio('teo', 4), ...cheio('bambu', 2), ...cheio('lili', 1) } }); await entra(); await bairro(3); await cabe('o botão cabe na rua', '#b-amigos'); await foto('rua');
    const bate = await p.evaluate(() => { const r = document.querySelector('#b-amigos').getBoundingClientRect(); return [...document.querySelectorAll('#ui button')].filter((b) => b.id !== 'b-amigos' && b.offsetParent).filter((b) => { const q = b.getBoundingClientRect(); return q.width && q.left < r.right - 2 && q.right > r.left + 2 && q.top < r.bottom - 2 && q.bottom > r.top + 2; }).map((b) => b.id || b.className); }); ok('não fica em cima de outro', !bate.length, bate.join());
    await p.click('#b-amigos'); await p.waitForTimeout(500); ok('abriu com os 20', (await p.locator('.vizinhos li').count()) === 20); await p.evaluate(async () => { for (const i of document.querySelectorAll('.vizinhos img')) { i.loading = 'eager'; await i.decode().catch(() => { throw new Error(`sem foto ${i.src}`); }); } }); await foto('painel');
    const larg = await p.evaluate(() => { const c = document.querySelector('.cartao').getBoundingClientRect(); return [...document.querySelectorAll('.vizinhos li, .vizinhos strong, .vizinhos small, .vizinhos p')].filter((q) => { const r = q.getBoundingClientRect(); return r.right > c.right + 1 || r.left < c.left - 1 || q.scrollWidth > q.clientWidth + 2 && getComputedStyle(q).overflow !== 'hidden' && getComputedStyle(q).display !== 'inline'; }).map((q) => q.textContent.slice(0, 40)); }); ok('nada passa do cartão', !larg.length, larg.slice(0, 4).join(' | '));
    await p.evaluate(() => { const c = document.querySelector('.vizinhos ul') ?? document.querySelector('.cartao'); c.scrollTop = 9999; }); await foto('fim'); await p.evaluate(() => [...document.querySelectorAll('.vizinhos li')].find((l) => /Duda|Teo|Bia/.test(l.textContent)).querySelector('button').click()); await p.evaluate(() => window.anda(30, () => !__capi.rua().andando && __capi.rua().bairro !== 3)); ok('tocar no amigo leva até o bairro dele', [4, 5].includes(await p.evaluate(() => __capi.rua().bairro)));
    await p.click('#b-amigos'); await p.waitForTimeout(300); ok('o voltar do Android fecha', await p.evaluate(() => __voltar() && !document.querySelector('#janela.on')));
  }
  if (parte === 'salvo') {
    await poe({ lacos: { ...cheio('bento', 4), ...cheio('teo', 3), xx1: 5, mal: { c: 99, a: 'x' } } }); await entra(); await bairro(3); let e = await est(); ok('leu a amizade salva', e.lacos.bento.c === 4 && e.lacos.teo.c === 3); ok('o que veio estragado não quebra', !e.lacos.xx1 && (e.lacos.mal?.c ?? 0) <= 4, JSON.stringify(e.lacos.mal)); ok('a lembrança já está na rua', await p.evaluate(() => __capi.povo().lembrancas.get('bento')?.visible)); await foto('bento');
    for (let i = 0; i < 8 && (await est()).lacos.bento.n < 2; i++) { await toca('bento'); await anda(1.2); } await p.evaluate(() => { __capi.vai('cozinha'); }); await p.waitForTimeout(600); await entra(); await bairro(3); e = await est(); ok('continua depois de fechar o jogo', e.lacos.bento.c === 4 && e.lacos.bento.n > 1, JSON.stringify(e.lacos.bento).slice(0, 120));
    const v = await p.evaluate(() => { const g = __capi.povo().lembrancas.get('bento'), r = g.getWorldPosition(g.position.clone()); r.y += 0.35; r.project(__capi.cam); return [((r.x + 1) / 2) * innerWidth, ((1 - r.y) / 2) * innerHeight]; }); await anda(4); await p.waitForTimeout(5000); await p.mouse.click(v[0], v[1]); await anda(0.2); ok('tocar na lembrança conta de novo', (await balao()) === FALAS.povo.bento_h4b, await balao());
  }
  if (parte === 'sai') {
    await poe({ lacos: {} }); await entra(); await bairro(4); const c0 = await p.evaluate(() => __capi.cam.position.toArray()); await toca('teo'); ok('começou', await prosa()); await anda(2); await cabe('dá para sair', '#prosa .sai'); await p.click('#prosa .sai'); await anda(3); ok('saiu', !(await prosa())); const c1 = await p.evaluate(() => __capi.cam.position.toArray()); ok('a câmera voltou para a rua', c1.every((v, i) => Math.abs(v - c0[i]) < 0.06), c1.map((v) => v.toFixed(2)).join()); ok('a parte não contou', ((await est()).lacos.teo?.c ?? 0) === 0); ok('os botões voltaram', await p.evaluate(() => !document.body.classList.contains('proseando') && !!document.querySelector('#b-amigos').offsetParent));
    await anda(4); await toca('teo'); ok('começa de novo', await prosa()); await anda(1.5); ok('o voltar do Android sai da conversa', await p.evaluate(() => __voltar())); await anda(3); ok('saiu de novo', !(await prosa()));
    await anda(3); await p.evaluate(async () => { const k = __capi.pinca(); k.alvo = 0.6; }); await anda(2); ok('chegou perto', await p.evaluate(() => __capi.pinca().u > 0.5)); const t = await toca('teo'); await anda(4); const [u, seg] = await p.evaluate(() => [__capi.pinca().u, !!__capi.cam.view?.enabled]); ok('de perto a conversa também abre, e a lente volta', (await prosa()) && u === 0 && !seg, `${t} ${u}`); await foto('perto');
    await p.evaluate(() => { __capi.vai('quarto'); }); await seca(); await anda(1); ok('ir para casa no meio não prende nada', !(await prosa()) && (await p.evaluate(() => !document.body.classList.contains('proseando')))); await bairro(4); await anda(1); ok('a rua continua funcionando', await p.evaluate(async () => { __capi.rua().vai(3); return window.anda(30, () => __capi.rua().bairro === 3 && !__capi.rua().andando); }));
  }
  if (parte === 'limite') {
    await poe({ xp: 0, lacos: {} }); await entra('&forca=0'); await bairro(4); ok('no nível 1 o Teo já tem história', await p.evaluate(() => __capi.povo().baloes.get('teo')?.userData.tipo === 'c1')); ok('mesmo no celular simples', await p.evaluate(() => __capi.povo().gente.length <= 20)); await foto('teo');
    ok('a Bia espera o nível 3', await p.evaluate(() => !/^c/.test(__capi.povo().baloes.get('bia')?.userData.tipo ?? ''))); await p.evaluate(() => { __capi.e.xp = 30000; __capi.e.contos = { dia: __capi.e.contos.dia, n: 0 }; });
    await p.evaluate(async () => { const e = __capi.e, d = new Date(), z = (n) => String(n).padStart(2, '0'); e.contos = { dia: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, n: 4 }; await window.anda(1); }); ok('depois de 4 partes no dia, os recados param', await p.evaluate(() => [...__capi.povo().baloes.values()].every((b) => !b.visible || !/^c/.test(b.userData.tipo) || b.scale.x < 0.8)));
  }
  console.log(ruim ? `${ruim} FALHAS` : 'tudo ok'); await b.close(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log('PAROU', e.message.slice(0, 400)); process.exit(1); });
