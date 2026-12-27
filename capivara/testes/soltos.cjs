// os bichos soltos: node testes/soltos.cjs vivos|carinho|noite|chuva|some|amigo|leve ; TELA=360x640 FOTOS=pasta
const { chromium } = require('playwright');
(async () => {
  const parte = process.argv[2] || 'vivos', extra = process.argv[3] || '', FOTOS = process.env.FOTOS;
  let ruim = 0;
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, extra, v ? 'ok ' : 'FALHOU', n, x); };
  const [w, h] = (process.env.TELA || '360x640').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message));
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text()));
  p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && ok('arquivo', false, r.url()));
  const XP = 30000, CEU = parte === 'chuva' ? 'chuva' : 'limpo', HORA = parte === 'noite' ? 21 : 9;
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', moedas: 200, regua: 2, xp: extra === 'bebe' ? 0 : XP, fome: 90, sede: 90, banho: 90, alegria: 50, sono: 90, rel: { d: 3, t: 200, foi: true, viu: ['escola', 'passeio', 'igreja'] }, livres: [], carinhos: parte === 'amigo' ? { caramelo: 9 } : {}, estrada: 0, quando: Date.now() };
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  const entra = async () => {
    await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&tempo=${CEU}&horas=${HORA}${parte === 'leve' ? '&forca=0' : '&forca=2'}`);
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
    const vivos = () => p.evaluate(() => __capi.soltos().vivos.map((v) => ({ e: v.e, x: +(v.raiz.position.x - (__capi.rua()?.longe ?? 0) * (__capi.soltos().agora.startsWith('vila') ? 1 : 0)).toFixed(3), z: +v.raiz.position.z.toFixed(3), v: (() => { for (let o = v.raiz; o; o = o.parent) if (!o.visible) return false; return true; })() })));
    const nomes = (l) => l.filter((x) => x.v).map((x) => x.e).join();
    /** Toca com o dedo num bicho, no lugar da tela onde ele aparece. */
    const toca = (e) => p.evaluate(async (e) => {
      const S = __capi.soltos(), s = S.onde.get(S.agora).find((q) => q.m.e === e); if (!s) return 'não tem';
      const v = s.caixa().getCenter(__capi.cam.position.clone()); __capi.cam.updateMatrixWorld(); v.project(__capi.cam); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, t = document.elementFromPoint(x, y);
      if (!t || t.tagName !== 'CANVAS') return `tapado por ${t?.className || t?.id || 'nada'}`; for (const q of ['pointerdown', 'pointerup']) t.dispatchEvent(new PointerEvent(q, { clientX: x, clientY: y, bubbles: true, pointerId: 1, isPrimary: true })); return 'tocou';
    }, e);
    if (parte === 'vivos') {
      await vai('vila'); for (let i = 0; i < 3; i++) await bairro(-1);
      for (let i = 0; i < 6; i++) { if (i) await bairro(1); await anda(2); const a = await vivos(); await anda(8); const z = await vivos(), mexeu = z.filter((q, k) => a[k] && Math.hypot(q.x - a[k].x, q.z - a[k].z) > 0.03).length; ok(`bairro ${i}: tem bichos`, z.length >= 4, nomes(z)); ok(`bairro ${i}: eles andam`, mexeu >= 2, mexeu); ok(`bairro ${i}: ninguém fugiu da rua`, z.every((q) => q.e === 'gaivota' || q.e === 'passaro' || (Math.abs(q.x) < 3 && q.z > -6 && q.z < 4.3)), JSON.stringify(z)); await foto(`b${i}`); }
      for (const l of ['quintal', 'parque', 'praia', 'horta', 'academia']) { await vai(l); await anda(5); const z = await vivos(); ok(`${l}: tem bichos`, z.length >= 1, nomes(z)); await foto(l); }
      await vai('cozinha'); ok('dentro de casa não aparecem', !(await vivos()).length);
    }
    if (parte === 'carinho') {
      await vai('vila'); await anda(3); let r = ''; for (let i = 0; i < 25 && r !== 'tocou'; i++) { r = await toca('caramelo'); if (r !== 'tocou') await anda(1); } ok('o dedo acha o caramelo', r === 'tocou', r); await anda(.6); await foto('feliz');
      const d = await est(); ok('ganhou carinho e ele guardou', d.carinhos.caramelo === 1, JSON.stringify(d.carinhos)); ok('ela não saiu andando para um prédio', await p.evaluate(() => !document.querySelector('#janela.on') && !__capi.rua().andando)); ok('ela conta uma coisa sobre ele', /caramelo/i.test(await p.textContent('#fala')), await p.textContent('#fala'));
      const xp = d.xp; await anda(3); for (let i = 0; i < 20 && await toca('caramelo') !== 'tocou'; i++) await anda(1); await anda(.5); const f = await est(); ok('o segundo toque não dá mais experiência', f.xp === xp && f.carinhos.caramelo === 2, `${xp} ${f.xp} ${f.carinhos.caramelo}`);
      await p.evaluate(() => { const S = __capi.soltos(); for (const s of S.onde.get(S.agora)) s.brinca(); }); await anda(3.5); ok('depois da graça todos voltam ao normal', await p.evaluate(() => { const S = __capi.soltos(); return S.onde.get(S.agora).every((s) => s.graca < 0 && s.raiz.children[0].position.y < 4); })); await vai('quintal'); await anda(4); await p.evaluate(() => { const S = __capi.soltos(); S.onde.get(S.agora).find((s) => s.m.e === 'tatu').brinca(); }); await anda(.7); await foto('tatubola'); await anda(2); ok('o tatu desenrola', await p.evaluate(() => { const S = __capi.soltos(), c = S.onde.get(S.agora).find((s) => s.m.e === 'tatu').c; return c.corpo.visible && !c.bola.visible; }));
    }
    if (parte === 'noite') { await vai('vila'); await anda(5); const z = await vivos(); ok('de noite só ficam os da noite', !/galinha|passaro|borboleta|esquilo|gaivota/.test(nomes(z)) && /gato/.test(nomes(z)), nomes(z)); ok('o caramelo dorme no gramado', z.some((q) => q.e === 'caramelo' && q.z > 3.4), JSON.stringify(z)); await foto('centro'); await bairro(1); await anda(3); ok('o sapo aparece', /sapo/.test(nomes(await vivos())), nomes(await vivos())); await foto('parque'); }
    if (parte === 'chuva') { await vai('vila'); await bairro(1); await anda(4); const z = await vivos(); ok('na chuva quem voa se esconde', !/passaro|borboleta|esquilo|gaivota/.test(nomes(z)), nomes(z)); ok('sapo e pato gostam', /sapo/.test(nomes(z)) && /pato/.test(nomes(z)), nomes(z)); await foto('parque'); }
    if (parte === 'some') {
      await vai('vila'); await anda(3); await p.evaluate(() => __capi.historia().cinema('noe', () => {})); await p.waitForFunction(() => __capi.historia().teatro); await seca(); await anda(1); ok('na história não aparecem', !(await vivos()).some((q) => q.v)); await clica('#palco .sai'); await seca(); await anda(3); ok('voltam depois', (await vivos()).some((q) => q.v), nomes(await vivos()));
      const n = await p.evaluate(() => { let n = 0; __capi.cena.traverse((o) => { if (/^solto_/.test(o.name)) n++; }); return n; }); for (let i = 0; i < 3; i++) { await vai('quintal'); await anda(1); await vai('vila'); await anda(2); } const m = await p.evaluate(() => { let n = 0; __capi.cena.traverse((o) => { if (/^solto_/.test(o.name)) n++; }); return n; }); ok('ir e voltar não cria bicho repetido', m <= n + 5, `${n} → ${m}`);
    }
    if (parte === 'amigo') { await vai('vila'); await anda(3); let perto = 9; for (let i = 0; i < 12; i++) { await anda(.5); const c = (await vivos()).find((q) => q.e === 'caramelo'); perto = Math.min(perto, Math.hypot(c.x, c.z - 3.3)); } ok('o amigo vem correndo quando ela chega', perto < 0.95, perto.toFixed(2)); await foto('veio'); }
    if (parte === 'leve') { await vai('vila'); await anda(4); ok('celular simples mostra poucos', (await vivos()).length === 2, (await vivos()).length); }
  } catch (e) { ok('sem travar', false, String(e.message).slice(0, 300)); }
  console.log(parte, extra, ruim ? `>>> ${ruim} problema(s)` : 'TUDO CERTO');
  await b.close(); process.exit(ruim ? 1 : 0);
})();
