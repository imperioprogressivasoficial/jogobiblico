// Primeira vez: não há atalho escondido, e JOGAR abre a fase 1 até ela ser vencida.
// Uso: URL=http://localhost:4173/ node tests/e2e/primeira-vez.cjs
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:4173/';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU: ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const abre = async (salvo) => {
    const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true })).newPage();
    await require('./leve.cjs')(p);
    p.on('pageerror', (e) => ok(false, 'erro na página: ' + e.message));
    if (salvo) await p.addInitScript((s) => localStorage.setItem('davidrunner.save.v1', JSON.stringify(s)), salvo);
    await p.goto(URL);
    await p.waitForFunction(() => window.__davidRunner?.engine?.player.heroReady, null, { timeout: 60000 });
    return p;
  };
  const profile = { childName: 'Ana', age: 7, gender: 'f', avatar: 'davi', parentEmail: '', pin: '4321', consent: true, createdAt: '' };
  const joga = async (salvo) => {
    const p = await abre(salvo);
    await p.evaluate(() => { const { ui } = window.__davidRunner; ui.showMenuScene(); ui.home(); });
    await p.waitForSelector('[data-testid=btn-play]', { state: 'attached' });
    await p.evaluate(() => document.querySelector('[data-testid=btn-play]').click());
    await p.waitForSelector('[data-testid=game-screen]', { state: 'attached' });
    const fase = await p.evaluate(() => window.__davidRunner.ui.stageRun?.id ?? null);
    await p.close();
    return fase;
  };
  const nova = await joga({ version: 1, profile });
  ok(nova === 'davi-1-pastor', 'criança nova: JOGAR abre a fase 1 (' + nova + ')');
  const antiga = await joga({ version: 1, profile, stagesCleared: ['davi-1-pastor'] });
  ok(antiga === null, 'depois de vencer a fase 1: JOGAR abre a corrida (' + antiga + ')');
  const p = await abre(null);
  await p.waitForSelector('[data-testid=tap-to-start]', { timeout: 60000 });
  await p.click('[data-testid=splash]');
  const logo = await p.waitForSelector('[data-testid=ob-logo]', { timeout: 60000 }).catch(() => null);
  ok(!!logo, 'o cadastro abre');
  for (let i = 0; i < 8; i++) await p.evaluate(() => document.querySelector('[data-testid=ob-logo]')?.click());
  await p.waitForTimeout(500);
  ok(!(await p.content()).includes('PIN 1234') && !(await p.$('[data-testid=ob-quick]')), 'tocar muitas vezes no logo não abre atalho nenhum');
  await b.close();
  console.log(fail ? 'PROBLEMAS ' + fail : 'TUDO OK');
  process.exit(fail ? 1 : 0);
})();
