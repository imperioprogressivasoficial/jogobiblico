// a máquina de fotos: node testes/xis.cjs casa|praia|album|manda   (TAM=360x640 FOTO=pasta)
const { chromium } = require('playwright');
(async () => {
  const parte = process.argv[2] || 'casa', [W, H] = (process.env.TAM || '390x844').split('x').map(Number), FOTO = process.env.FOTO; let ruim = 0;
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H }, bypassCSP: true, acceptDownloads: true }); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message)); p.on('console', (m) => m.type() === 'error' && !/voz|404/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300)));
  await p.addInitScript(() => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', JSON.stringify({ aprendeu: true, nome: 'Pipoca', sexo: 'menina', xp: 900, regua: 2, moedas: 100, fome: 90, sede: 90, banho: 90, alegria: 80, sono: 90, quando: Date.now() })); });
  await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
  await p.evaluate(() => __capi.desenha(false)); await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click());
  await p.waitForFunction(() => !document.querySelector('[data-p]') && !document.querySelector('#cortina')); await p.waitForTimeout(300);
  const vai = async (l) => { await p.evaluate((l) => __capi.vai(l), l); await p.waitForFunction(() => !document.querySelector('#cortina')); await p.waitForTimeout(400); };
  const tela = async (n) => { if (!FOTO) return; await p.evaluate(() => __capi.desenha(true)); await p.waitForTimeout(500); await p.screenshot({ path: `${FOTO}/${n}.png` }); await p.evaluate(() => __capi.desenha(false)); };
  const passa = () => p.evaluate(async () => { for (let i = 0; i < 170; i++) { __capi.passo(1 / 30); await new Promise((r) => setTimeout(r, 25)); } });
  const inteiro = async (q) => p.evaluate((q) => [...document.querySelectorAll(q)].every((x) => { const r = x.getBoundingClientRect(); return r.width > 40 && r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5; }), q);
  const lugares = parte === 'praia' ? ['praia', 'vila', 'parque'] : ['cozinha', 'quarto', 'quintal'];
  if (parte === 'casa' || parte === 'praia') for (const l of lugares) {
    await vai(l); ok(l + ': botão na tela', await p.locator('#b-mochila').isVisible());
    const bate = await p.evaluate(() => { const a = document.querySelector('#b-mochila').getBoundingClientRect(), r = []; for (const x of document.querySelectorAll('button')) { if (x.id === 'b-mochila') continue; const b = x.getBoundingClientRect(), s = getComputedStyle(x); if (b.width && s.visibility !== 'hidden' && s.opacity !== '0' && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) r.push(x.id || x.className || x.textContent); } return r; }); ok(l + ': não cobre outro botão', !bate.length, bate.join());
    await tela(l + '_0'); await p.evaluate(() => document.querySelector('#b-xis').click()); await passa(); await p.waitForSelector('.revelada canvas'); await p.waitForTimeout(700); ok(l + ': botões inteiros', await inteiro('#janela button')); await tela(l + '_1'); await p.evaluate(() => document.querySelector('#janela .fechar').click());
  }
  if (parte === 'album' || parte === 'manda') {
    for (let i = 0; i < 2; i++) { await p.waitForFunction(() => !__capi.xis().tirando); await p.evaluate(() => document.querySelector('#b-xis').click()); await passa(); await p.waitForSelector('.revelada canvas'); if (!i) await p.evaluate(() => document.querySelector('#janela .fechar').click()); }
    await p.evaluate(() => document.querySelector('[data-q="2"]').click()); await p.waitForTimeout(500); ok('trocar a moldura não repete a foto', (await p.evaluate(() => __capi.xis().lista())).length === 2);
    if (parte === 'album') {
      await p.evaluate(() => document.querySelector('#x-album').click()); await p.waitForSelector('.fotos img'); await p.waitForTimeout(500); ok('duas fotos no álbum', await p.locator('.fotos img').count() === 2); await tela('album');
      await p.evaluate(() => document.querySelector('[data-f="0"]').click()); await p.waitForTimeout(400); await tela('uma'); ok('botões inteiros', await inteiro('#janela button')); await p.evaluate(() => document.querySelector('#x-apaga').click()); ok('pergunta antes de apagar', (await p.evaluate(() => __capi.xis().lista())).length === 2); await p.evaluate(() => document.querySelector('#x-apaga').click()); await p.waitForTimeout(600); ok('apagou uma', (await p.evaluate(() => __capi.xis().lista())).length === 1);
      await p.reload(); await p.waitForFunction(() => document.body.classList.contains('pronto'));
      ok('a foto continua depois de recarregar', await p.evaluate(() => new Promise((r) => { const a = indexedDB.open('capibara', 1); a.onsuccess = () => { const q = a.result.transaction('cofre').objectStore('cofre').getAllKeys(); q.onsuccess = () => r(q.result.filter((k) => k.startsWith('foto.a.')).length); }; })) === 1);
    } else {
      await p.evaluate(() => document.querySelector('#x-manda').click()); ok('pede um adulto', await p.locator('.teclas').count() === 1); await tela('porta');
      for (const n of '1985') { await p.evaluate((n) => document.querySelector(`[data-t="${n}"]`).click(), n); await p.waitForTimeout(60); } await p.waitForSelector('#x-vai'); await tela('vai');
      const [d] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => document.querySelector('#x-vai').click())]); ok('a foto sai como arquivo', /^capibara-.*\.jpg$/.test(d.suggestedFilename()), d.suggestedFilename()); if (FOTO) await d.saveAs(`${FOTO}/foto.jpg`);
    }
  }
  console.log(parte, ruim ? 'PROBLEMAS ' + ruim : 'TUDO OK'); await b.close(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log(process.argv[2], 'QUEBROU', e.message.slice(0, 500)); process.exit(1); });
