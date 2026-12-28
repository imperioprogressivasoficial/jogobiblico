// aeroporto, foguete e as viagens: node testes/viagem.cjs cidade|aviao <id>|lua|sai ; TELA=360x640 FOTOS=pasta
const { chromium } = require('playwright');
(async () => {
  const parte = process.argv[2] || 'cidade', extra = process.argv[3] || '', FOTOS = process.env.FOTOS;
  let ruim = 0;
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, extra, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message));
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text()));
  p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && ok('arquivo', false, r.url()));
  const XP = { cidade: 13500, passaporte: 7000, aviao: 30000, lua: 30000, sai: 30000 }[parte] ?? 30000;
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', moedas: 200, regua: 2, xp: extra === 'bebe' ? 0 : XP, fome: 90, sede: 90, banho: 90, alegria: 50, sono: 90, rel: { d: 3, t: 200, foi: true, viu: ['escola', 'passeio', 'igreja'] }, livres: [], estrada: 0, quando: Date.now() };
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
    /** O dedo faz o que a cena pede. */
    const gesto = () => p.evaluate(async () => {
      const T = __capi.historia().teatro, g = T?.gesto; if (!g) return '';
      const a = T.p.naTela(g.de()), z = g.para ? T.p.naTela(g.para()) : a, alvo = T.p.tela, ev = (t, x, y) => alvo.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1 })), fora = a.x < 4 || a.y < 50 || a.x > innerWidth - 4 || a.y > innerHeight - 6;
      ev('pointerdown', a.x, a.y); for (let i = 1; i <= 6; i++) { ev('pointermove', a.x + (z.x - a.x) * i / 6, a.y + (z.y - a.y) * i / 6); await window.anda(.034); } ev('pointerup', z.x, z.y); return (fora ? 'FORA ' : '') + g.tipo;
    });
    /** Joga até o cartão do carimbo. `tira`: segundos em que tira foto. */
    const viaja = async (tira) => {
      let t = 0, gestos = 0, fora = 0;
      for (; t < 200; t += .5) {
        if (await p.evaluate(() => !!document.querySelector('#janela.on .selo'))) return { t, gestos, fora };
        const g = await gesto(); if (g) gestos++; if (/FORA/.test(g)) fora++;
        await anda(.5); if (tira.includes(t)) await foto('t' + String(t).padStart(3, '0'));
      }
      return { t: 0, gestos, fora };
    };
    if (parte === 'cidade') {
      await vai('vila'); for (let i = 0; i < 3; i++) await bairro(-1); ok('chega nas Viagens', await daqui() === 'aeroporto,foguete,tempo', await daqui()); await foto('bairro'); await cabe('placas inteiras', '#placas [data-predio]:not([hidden]), #placas .rumo:not([hidden])', 34);
      ok('sem placa para a esquerda (acabou a rua)', await p.evaluate(() => { const b = document.querySelector('#placas .rumo.esq'); return !b || b.hidden || getComputedStyle(b).display === 'none' || getComputedStyle(b).visibility === 'hidden'; }));
      ok('foguete com cadeado no nível 20', /foguete/.test(await presos()), await presos()); await clica('#placas [data-predio=foguete]'); await p.waitForTimeout(500); await foto('cadeado'); ok('o cartão diz o nível', /25/.test(await p.textContent('#janela')), (await p.textContent('#janela')).slice(0, 120)); await clica('#janela .fechar');
      await clica('#placas [data-predio=aeroporto]'); await anda(6); await p.waitForTimeout(700); await foto('passaporte'); ok('seis lugares no passaporte', await p.locator('[data-voo]').count() === 6); ok('os lugares longe têm cadeado', await p.locator('[data-voo].preso').count() === 2, await p.locator('[data-voo].preso').count()); await cabe('fechar', '#janela .fechar');
      await p.evaluate(() => { __capi.e.moedas = 5; }); await clica('[data-voo=salvador]'); await p.waitForTimeout(300); ok('sem moedas não embarca', await p.evaluate(() => !__capi.historia().teatro && __capi.e.moedas === 5)); await clica('[data-voo=antartida]'); ok('lugar fechado não embarca', await p.evaluate(() => !__capi.historia().teatro));
      await p.evaluate(() => { __capi.e.moedas = 100; }); await clica('[data-voo=salvador]'); await p.waitForFunction(() => __capi.historia().teatro); ok('paga a passagem', (await est()).moedas === 80, (await est()).moedas);
    }
    if (parte === 'aviao') {
      await vai('vila'); const id = extra || 'salvador', a = await est(); await p.evaluate((id) => { __capi.porta().aeroporto(); document.querySelector(`[data-voo=${id}]`).click(); }, id); await p.waitForFunction(() => __capi.historia().teatro); await seca(); await anda(1.8); await foto('saida');
      const r = await viaja([4, 9, 30, 36, 42, 50, 58]); ok('chega e conhece o lugar', r.t > 0 && r.gestos > 5, JSON.stringify(r)); ok('tudo o que se toca está na tela', !r.fora, r.fora); await p.waitForTimeout(900); await foto('carimbo'); await cabe('botão Amém', '#b-oba'); const d = await est(); ok('carimbou e ganhou experiência', d.passaporte.includes(id) && d.xp > a.xp, `${d.passaporte} ${a.xp}→${d.xp}`); await clica('#b-oba'); await p.waitForTimeout(300); ok('volta para a cidade', await p.evaluate(() => !__capi.historia().teatro && !document.querySelector('#janela.on, .cine-preto')));
    }
    if (parte === 'lua') {
      await vai('vila'); await p.evaluate(() => __capi.porta().foguete()); await p.waitForTimeout(500); await foto('cartao'); ok('a primeira é presente', /presente/.test(await p.textContent('.ingresso'))); await clica('#b-lua'); await p.waitForFunction(() => __capi.historia().teatro); await seca(); await anda(1.6); await foto('chega');
      const r = await viaja([5, 9, 13, 15, 17, 20, 26, 34, 40, 46, 52, 58, 64, 70, 76]); ok('vai à Lua e volta', r.t > 0 && r.gestos > 7, JSON.stringify(r)); ok('tudo o que se toca está na tela', !r.fora, r.fora); await p.waitForTimeout(900); await foto('carimbo'); ok('carimbo da Lua', (await est()).passaporte.includes('lua')); await clica('#b-oba'); await p.waitForTimeout(300); await p.evaluate(() => __capi.porta().foguete()); ok('a segunda custa 60', /60/.test(await p.textContent('.ingresso'))); ok('capacete saiu', await p.evaluate(() => __capi.capi.topo.children.length === 0 || !__capi.capi.topo.getObjectByName('capacete')));
    }
    if (parte === 'sai') {
      await vai('vila'); for (const [q, s] of [['voo', 5], ['voo', 45], ['lua', 9], ['lua', 40]]) { await p.evaluate((q) => q === 'voo' ? __capi.historia().viagem('rio', () => {}) : __capi.historia().lua(() => {}), q); await p.waitForFunction(() => __capi.historia().teatro); await seca(); for (let i = 0; i < s; i++) { await gesto(); await anda(.8); } await clica('#palco .sai'); await p.waitForTimeout(300); await seca(); await anda(1); ok(`${q}: sair aos ${s}s deixa tudo limpo`, await p.evaluate(() => { const c = __capi.capi; return !__capi.historia().teatro && !document.querySelector('.cine-preto, .voo-conta') && c.raiz.visible && c.raiz.parent === __capi.cena; })); }
      await foto('depois');
    }
  } catch (e) { ok('sem travar', false, String(e.message).slice(0, 300)); }
  console.log(parte, extra, ruim ? `>>> ${ruim} problema(s)` : 'TUDO CERTO');
  await b.close(); process.exit(ruim ? 1 : 0);
})();
