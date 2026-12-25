// As 7 fases do Davi, do toque no mapa até a vitória, e os defeitos que já apareceram nelas.
// Uso: URL=http://localhost:4173/ node tests/e2e/fases.cjs [fases, ex.: 1,2,7]
const { chromium } = require('playwright');
const URL = process.env.URL || `http://localhost:${process.env.PORTA || 4173}/`;
const FASES = (process.argv[2] || '1,2,3,4,5,6,7').split(',').map(Number);
const IDS = ['davi-1-pastor', 'davi-2-uncao', 'davi-3-harpa', 'davi-4-recado', 'davi-5-armadura', 'davi-6-riacho', 'davi-golias'];
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU: ') + m); if (!c) fail++; };

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 200, height: 420 }, hasTouch: true })).newPage();
  await require('./leve.cjs')(p);
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.route('**/access/check', (r) => r.fulfill({ json: { ok: true, plan: 't', until: null } }));
  await p.addInitScript((ids) => {
    localStorage.setItem('davidrunner.save.v1', JSON.stringify({ version: 1, profile: { childName: 'Ana', age: 7, gender: 'm', avatar: 'davi', parentEmail: '', pin: '1234', consent: true, createdAt: '' }, access: { code: 'T', plan: 't', until: null }, stagesCleared: ids, settings: { quality: 'baixa', showHints: false } }));
  }, IDS);
  await p.goto(URL);
  await p.waitForFunction(() => window.__davidRunner?.engine?.player.heroReady, null, { timeout: 60000 });
  await p.evaluate(() => { const { ui } = window.__davidRunner; ui.showMenuScene(); ui.home(); });
  await p.waitForSelector('[data-testid=main-menu]');
  const clica = (id) => p.evaluate((q) => document.querySelector(`[data-testid=${q}]`)?.click(), id);
  const espera = (id, t = 20000) => p.waitForSelector(`[data-testid=${id}]`, { timeout: t, state: 'attached' });
  const abre = async (id) => {
    await p.evaluate(() => { const { ui } = window.__davidRunner; ui.showMenuScene(); ui.home(); ui.go('stages'); });
    await espera('stage-' + id);
    await clica('stage-' + id);
    await espera('game-screen');
  };
  /** Joga até acontecer algo que a criança precisa responder; devolve o que apareceu. */
  const anda = () => p.evaluate(async () => {
    const { engine: e, ui } = window.__davidRunner; e.autopilot = true;
    const v = (q) => document.querySelector(`[data-testid=${q}]`);
    for (let k = 0; k < 400; k++) {
      for (const q of ['stage-stop', 'harp-game', 'stage-victory', 'boss-throw', 'revive-screen', 'results-screen']) if (v(q)) return q;
      if (e.mode === 'playing') {
        const g = e.golias;
        if (g.phase === 'fight') {
          for (let i = 0; i < 40 && e.mode === 'playing' && g.phase === 'fight'; i++) {
            const ruim = new Set(g.spears.filter((x) => x.z < 1).map((x) => x.lane));
            const alvo = g.stoneList.filter((x) => x.z < 0).sort((a, c) => c.z - a.z)[0];
            const quer = alvo && !ruim.has(alvo.lane) ? alvo.lane : [1, 0, 2].find((l) => !ruim.has(l));
            if (quer !== undefined && quer !== e.player.lane) e.player.moveLane(quer > e.player.lane ? 1 : -1);
            e.simulate(0.05);
          }
        } else {
          const prox = (ui.stageRun?.stops ?? []).map((x) => x.at).find((a) => a > e.distance) ?? 1e9;
          const fim = Math.min(prox - 0.3, e.distance + 30, e.stage.length - 0.3);
          for (let n = 0; e.distance < fim && e.mode === 'playing' && n < 400; n++) e.simulate(1 / 60);
        }
      }
      await new Promise((r) => setTimeout(r, 40));
    }
    return `parou: ${e.mode} em ${e.distance.toFixed(0)} m`;
  });

  for (const f of FASES) {
    const id = IDS[f - 1];
    await abre(id);
    let fim = '';
    let conversas = 0;
    for (let k = 0; k < 40 && !fim; k++) {
      const q = await anda();
      if (q === 'stage-stop') {
        if (!conversas++) {
          await p.waitForFunction(() => { const { engine: e } = window.__davidRunner; return e.speed === 0 && e.player.hero.state === 'idle'; }, null, { timeout: 15000 }).catch(() => {});
          const s = await p.evaluate(() => { const { engine: e } = window.__davidRunner; return { hero: e.player.hero.state, y: e.player.y, v: e.speed, perto: e.obstacles.active.filter((o) => o.spec.d > e.distance - 1 && o.spec.d < e.distance + 10).length, cartao: document.querySelectorAll('.stage-intro').length }; });
          ok(s.hero === 'idle' && s.y === 0 && s.v === 0, `fase ${f}: na conversa o Davi está de pé, parado e respirando (${JSON.stringify(s)})`);
          ok(s.perto === 0, `fase ${f}: pista livre depois da conversa`);
          ok(s.cartao === 0, `fase ${f}: nenhum cartão atrás da conversa`);
        }
        for (let i = 0; i < 8 && (await p.$('[data-testid=stage-stop]')); i++) {
          await p.evaluate(() => { const v = (q) => document.querySelector(`[data-testid=${q}]`); (v('stop-next') ?? v('stop-opt-1') ?? v('stop-go'))?.click(); });
          await p.waitForTimeout(80);
        }
        await p.waitForFunction(() => window.__davidRunner.engine.mode === 'playing', null, { timeout: 15000 });
      } else if (q === 'harp-game') {
        await p.evaluate(() => document.querySelector('.harp-string.lit')?.click());
        await p.waitForTimeout(60);
      } else if (q === 'boss-throw') await clica('boss-throw');
      else if (q === 'revive-screen') await clica('btn-revive');
      else fim = q;
    }
    ok(fim === 'stage-victory', `fase ${f} (${id}) termina em vitória${fim === 'stage-victory' ? '' : ': ' + fim}`);
  }

  if (FASES.includes(1)) {
    // chegada no meio de um pulo: o Davi termina o pulo e comemora no chão
    await abre(IDS[0]);
    const ar = await p.evaluate(() => { const { engine: e } = window.__davidRunner; e.godMode = true; e.distance = e.stage.length - 1.2; e.player.jump(); e.simulate(0.3); return { mode: e.mode, y: e.player.y }; });
    await espera('stage-victory');
    const chao = await p.evaluate(() => { const { engine: e } = window.__davidRunner; return { y: e.player.y, hero: e.player.hero.state, v: e.speed }; });
    ok(ar.mode === 'over' && ar.y > 0.3 && chao.y === 0 && chao.hero === 'celebrate' && chao.v === 0, `chegada pulando: aterrissa e comemora (${JSON.stringify({ ar, chao })})`);
    await clica('stage-continue');
    await espera('results-screen');
    ok(/Fase vencida/.test(await p.textContent('[data-testid=results-screen]')), 'depois da vitória o resultado comemora (não diz "Fim de Corrida")');

    // sair do jogo no meio do 3, 2, 1 não faz o Davi correr sozinho
    await clica('btn-play-again');
    await p.waitForFunction(() => window.__davidRunner.engine.mode === 'playing');
    await clica('btn-pause');
    await espera('btn-resume');
    await p.evaluate(() => Object.defineProperty(document, 'hidden', { get: () => window.__fora ?? false, configurable: true }));
    await clica('btn-resume');
    await p.evaluate(() => (window.__fora = true));
    await p.waitForTimeout(2600);
    ok((await p.evaluate(() => window.__davidRunner.engine.mode)) === 'paused' && !!(await p.$('[data-testid=btn-resume]')), 'saiu durante a contagem: o jogo espera pausado');
    await p.evaluate(() => (window.__fora = false));

    // fase paga sem o código, vindo da vitória: "voltar" cai num menu de verdade
    await p.evaluate(() => { const { progression } = window.__davidRunner; progression.data.access = null; });
    await abre(IDS[1]);
    await p.evaluate(() => { const { engine: e } = window.__davidRunner; e.godMode = true; e.distance = e.stage.length + 0.1; });
    await p.evaluate(async () => { for (let k = 0; k < 80 && !document.querySelector('[data-testid=stage-victory]'); k++) { document.querySelector('[data-testid=stop-next],[data-testid=stop-opt-1],[data-testid=stop-go]')?.click(); await new Promise((r) => setTimeout(r, 120)); } });
    await espera('stage-next');
    await clica('stage-next');
    await espera('access-screen');
    await p.evaluate(() => window.__davidRunner.ui.back());
    await espera('main-menu');
    const m = await p.evaluate(() => { const { engine: e } = window.__davidRunner; return { mode: e.mode, lobby: e.env.lobby.root.visible, cam: e.cameraCtl.mode }; });
    ok(m.mode === 'menu' && m.lobby && m.cam === 'menu', `sem o código: voltar do "jogo completo" mostra o menu com o campo (${JSON.stringify(m)})`);
  }
  if (FASES.includes(1)) {
    // primeira corrida: a dica só passa para o próximo gesto quando a criança faz o movimento
    await p.evaluate(() => { const d = window.__davidRunner.progression.data; d.settings.showHints = true; d.stats.totalRuns = 0; });
    await abre(IDS[0]);
    const dica = () => p.evaluate(() => document.querySelector('[data-testid=hint]')?.textContent ?? '');
    const vistas = [];
    for (const g of ['left', 'jump', 'slide']) {
      await espera('hint');
      vistas.push(await dica());
      await p.evaluate((a) => { const { engine: e } = window.__davidRunner; e.simulate(0.8); e.action(a); }, g);
      await p.waitForTimeout(150);
    }
    vistas.push(await dica());
    ok(/lado|pista/.test(vistas[0]) && /pular/.test(vistas[1]) && /rolar/.test(vistas[2]) && /pergaminhos/.test(vistas[3]), `mãozinha ensina um gesto por vez (${vistas.join(' > ')})`);
  }
  ok(errs.length === 0, `nenhum erro no console${errs.length ? ': ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''}`);
  if (FASES.includes(1)) {
    // uma tela quebrada nunca deixa a criança presa
    await p.evaluate(() => { const { ui, progression } = window.__davidRunner; ui.showMenuScene(); ui.home(); window.__sc = progression.data.stagesCleared; progression.data.stagesCleared = null; ui.go('stages'); });
    await espera('rescue');
    await p.evaluate(() => { window.__davidRunner.progression.data.stagesCleared = window.__sc; document.querySelector('[data-testid=rescue] button').click(); });
    ok(!!(await espera('main-menu').catch(() => null)), 'tela quebrada mostra o botão que volta ao menu');
  }
  await b.close();
  console.log(fail ? `${fail} falha(s)` : 'TUDO OK');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('ERRO', e.message); process.exit(1); });
