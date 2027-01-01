// o papel do Príncipe: node testes/papel.cjs pede|troca|banheiro|guarda [xixi|coco] [idade da criança] ; TELA=360x640 FOTOS=pasta PORTA=4377
// pede: a vontade vem, o balão aparece e, se demorar, ele vai sozinho | troca: a cena inteira com o dedo de verdade, até a pia | banheiro: o papel no cantinho, limpo e sujo | guarda: o que ficou salvo
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'troca', FEZ = process.argv[3] || 'xixi', ANOS = process.argv[4] || '8a', FOTOS = process.env.FOTOS || '/tmp/papel'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); }, [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const bicho = (tipo, nome) => ({ tipo, nome, fome: 90, banho: 90, carinho: 60, sono: 90, xp: 60 });
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 300, regua: 2, xp: 30 * 7 ** 2, idade: 1, fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia: new Date().toLocaleDateString('pt-BR'), feitos: [], presente: true },
    mascote: { lista: [bicho('cachorrinho', 'Pulinho'), bicho('principe', 'Príncipe')], com: 1, visto: Date.now(), junto: [] }, principe: { veio: true, coroa: true, feitas: ['glasgow'], tentou: 0, nave: true, ...(parte === 'guarda' ? { papel: { falta: 'x', sujo: 'lama', vezes: -3 } } : {}) } };
  await p.addInitScript(([e, a]) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', `[{"id":"a","jogador":"Ana","nascimento":"${a}"}]`); localStorage.setItem('capivara.v1.a', e); }, [JSON.stringify(E), ANOS]);
  await p.goto(`http://localhost:${process.env.PORTA || 4377}/?teste&festa=nenhuma&tempo=limpo&horas=12&forca=${process.env.FORCA || 1}`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await new Promise((r) => setTimeout(r)); } }, s), seca = () => p.waitForFunction(() => { __capi.passo(1 / 30); return !document.querySelector('#cortina'); });
  const espera = async (f, seg = 60, x) => { for (let t = 0; t < seg * 2; t++) { if (await p.evaluate(f, x)) return true; await anda(0.5); await p.waitForTimeout(90); } return false; };
  const foto = async (n) => { await p.waitForTimeout(500); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${parte}-${FEZ}-${n}.png` }); };
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca();
  const balao = () => p.evaluate(() => { const q = document.querySelector('#quer-pet'), r = q.getBoundingClientRect(); return q.classList.contains('on') && q.querySelector('img').src.endsWith('papel.webp') ? { x: r.left + r.width / 2, y: r.top + r.height / 2, fora: r.left < 0 || r.right > innerWidth || r.top < 0 } : null; });

  if (parte === 'guarda') { const q = await p.evaluate(() => __capi.e.principe.papel); ok('o que veio estragado vira papel limpo', q.falta === 80 && q.sujo === '' && q.vezes === 0, JSON.stringify(q)); }
  if (parte === 'banheiro') {
    await p.evaluate(() => __capi.vai('banho')); await anda(4); await seca(); await foto('limpo');
    await p.evaluate((f) => { __capi.e.principe.papel.sujo = f; __capi.vai('quarto'); }, FEZ); await anda(3); await seca(); await foto('quarto'); ok('o balão aparece em qualquer cômodo', !!await balao()); await p.evaluate(() => __capi.vai('banho')); await anda(4); await seca(); await foto('sujo');
  }
  if (parte === 'pede') {
    await p.evaluate(() => __capi.vai('cozinha')); await anda(3); await seca(); ok('sem vontade, sem balão', !await balao());
    await p.evaluate((f) => __capi.papel().agoraMesmo(f), FEZ); ok('a vontade vem e o balão aparece', await espera(() => document.querySelector('#quer-pet').classList.contains('on') && document.querySelector('#quer-pet img').src.endsWith('papel.webp'), 30)); const q = await balao(); ok('o balão cabe na tela', q && !q.fora, JSON.stringify(q)); await anda(1.5); await foto('pede');
    ok('se demorar, ele vai sozinho', await espera(() => !!__capi.e.principe.papel.sujo, 90), await p.evaluate(() => __capi.e.principe.papel.sujo)); await anda(3); ok('e o balão continua', !!await balao()); await foto('foi');
  }
  if (parte === 'troca') {
    const JA = process.env.JA; await p.evaluate(() => __capi.vai('quarto')); await anda(3); await seca(); await p.evaluate(([f, ja]) => { if (ja) __capi.e.principe.papel.sujo = f; else __capi.papel().agoraMesmo(f); }, [FEZ, !!JA]);
    await espera(() => document.querySelector('#quer-pet').classList.contains('on') && document.querySelector('#quer-pet img').src.endsWith('papel.webp'), 30); const q = await balao(); ok('o balão aparece', !!q); await p.evaluate(() => document.querySelector('#quer-pet').click()); for (let k = 0; k < 120 && !await p.evaluate(() => !!__capi.ajuda()?.palco && !document.querySelector('#cortina')); k++) { await anda(0.1); await p.waitForTimeout(250); }
    const jogo = () => p.evaluate(() => { const g = __capi.ajuda()?.palco?.certo?.(); const t = (v) => { const w = v.clone().project(__capi.cam); return [((w.x + 1) / 2) * innerWidth, ((1 - w.y) / 2) * innerHeight]; }; return g ? { de: t(g.de), para: g.para ? t(g.para) : null } : null; });
    let n = 0, parado = 0, agachou = false; for (let i = 0; i < 260 && parado < 60; i++) {
      const g = await jogo(); if (!g) { await anda(0.5); await p.waitForTimeout(40); parado++; if (!JA && i < 40 && !agachou && await p.evaluate(() => __capi.ajuda()?.palco?.a('principe')?.c.lulu?.jeito === 'agacha')) { agachou = true; await anda(1.6); await foto('agacha'); if (process.env.RETRATO) { await p.evaluate(() => { const v = document.createElement('style'); v.id = 'some-tudo'; v.textContent = '#ui,#ui *,.balao,.v-topo,[id^="fala"]{visibility:hidden!important}'; document.head.append(v); }); await foto('retrato'); await p.evaluate(() => document.querySelector('#some-tudo').remove()); } } if (await p.evaluate(() => document.body.classList.contains('lavando'))) break; continue; } parado = 0;
      n++; await p.mouse.move(...g.de); await p.mouse.down(); await anda(0.1); const passos = 14; for (let k = 1; k <= passos; k++) { await p.mouse.move(g.de[0] + (g.para[0] - g.de[0]) * k / passos, g.de[1] + (g.para[1] - g.de[1]) * k / passos); await p.evaluate(() => { __capi.passo(1 / 30); __capi.passo(1 / 30); }); if (k === 8 && (n < 4 || (n % 4 === 0 && n < 21))) await foto(`m${String(n).padStart(2, '0')}`); }
      await p.mouse.up(); await anda(0.2);
    }
    if (!JA) ok('ele abaixa no papel', agachou); ok('terminou com o dedo', await p.evaluate(() => __capi.e.principe.papel.vezes >= 1 && !__capi.e.principe.papel.sujo), `${n} movimentos`); ok('ganhou moedas', await p.evaluate(() => __capi.e.moedas > 300), String(await p.evaluate(() => __capi.e.moedas)));
    ok('e foi lavar as mãos', await espera(() => document.body.classList.contains('lavando'), 30)); await anda(3); await foto('pia'); ok('o balão sumiu', !await balao());
  }
  console.log(ruim ? `${ruim} ruim` : 'tudo certo'); await b.close(); process.exit(ruim ? 1 : 0);
})();
