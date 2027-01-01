// os jogos do Príncipe no lugar certo: node testes/principe-jogos.cjs sem|com|cartao|falha|volta ; TELA=360x640 FOTOS=pasta PORTA=4394
// sem: quem não tem o Príncipe não vê nada deles | com: aba própria, abrem aos poucos, começa com o dedo | cartao: do cartão dele para a aba | falha: a internet cai na hora de chamar ele | volta: joga e sai quatro vezes de cada um e nada fica guardado à toa
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const parte = process.argv[2] || 'com', FOTOS = process.env.FOTOS || '/tmp/pjogos'; let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); }, [w, h] = (process.env.TELA || '360x640').split('x').map(Number), dia = new Date().toLocaleDateString('pt-BR');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300))); p.on('response', (r) => r.status() >= 400 && !/favicon|\/voz\//.test(r.url()) && ok('arquivo', false, r.url()));
  const bicho = (tipo, nome) => ({ tipo, nome, fome: 90, banho: 90, carinho: 90, sono: 90, xp: 60 }), tem = parte !== 'sem', xp = (n) => 30 * (n - 1) ** 2;
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 300, regua: 2, xp: xp(tem ? 3 : 20), idade: 1, fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia, feitos: [], presente: true },
    mascote: { lista: [bicho('cachorrinho', 'Pulinho')], com: 0, visto: Date.now(), junto: [] }, ...(tem ? { principe: { veio: true, coroa: true, feitas: ['glasgow'], tentou: 0 } } : {}) };
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  await p.goto(`http://localhost:${process.env.PORTA || 4394}/?teste&festa=nenhuma&tempo=limpo&horas=9&forca=0`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await new Promise((r) => setTimeout(r)); } }, s), seca = () => p.waitForFunction(() => { __capi.passo(1 / 30); return !document.querySelector('#cortina'); }), clica = async (q) => { await p.evaluate((q) => document.querySelector(q).click(), q); await p.waitForTimeout(150); };
  const espera = async (f, seg = 60, x) => { for (let t = 0; t < seg; t++) { if (await p.evaluate(f, x)) return true; await anda(1); await p.waitForTimeout(15); } return false; };
  const foto = async (n) => { await p.waitForTimeout(900); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${parte}-${n}.png` }); };
  const cabe = async (n, q) => { const l = await p.evaluate((q) => [...document.querySelectorAll(q)].map((x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { q: x.textContent.trim().slice(0, 20), fora: r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5, tapado: t !== x && !x.contains(t), h: Math.round(r.height) }; }), q); ok(n, l.length > 0 && l.every((x) => !x.fora && !x.tapado && x.h >= 44), JSON.stringify(l.filter((x) => x.fora || x.tapado || x.h < 44))); };
  const lista = () => p.evaluate(() => [...document.querySelectorAll('[data-jogo]')].map((x) => ({ id: x.dataset.jogo, preso: x.classList.contains('preso') })));
  const dele = (l) => l.filter((x) => x.id.startsWith('pr_')).map((x) => x.id + (x.preso ? '*' : '')).join();
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca();
  await p.evaluate(() => __capi.vai('quintal')); await anda(3);

  if (parte === 'sem') {
    await p.evaluate(() => __capi.brinca().abre()); await anda(0.5); const l = await lista(); ok('mostra os outros joguinhos', l.length > 40, l.length); ok('nenhum jogo do Príncipe aparece', !dele(l), dele(l)); ok('nem a aba dele', !await p.evaluate(() => document.querySelector('.pj-aba')));
    ok('e ninguém chama para jogar um deles', await p.evaluate(() => !__capi.brinca().tem('pr_bolinha') && !__capi.brinca().todos().some((x) => x.id.startsWith('pr_')))); await foto('lista');
  }
  if (parte === 'com') {
    await p.evaluate(() => __capi.brinca().abre()); await anda(0.5); ok('a aba do Príncipe aparece', await p.evaluate(() => !!document.querySelector('.pj-aba'))); await foto('todos');
    await clica('.pj-aba'); await anda(0.3); let l = await lista(); ok('na aba só tem jogo dele', l.length >= 5 && l.every((x) => x.id.startsWith('pr_')), dele(l)); ok('a bolinha já está aberta no nível 3', /pr_bolinha(,|$)/.test(dele(l)), dele(l)); ok('e algum ainda vai abrir', l.some((x) => x.preso)); await cabe('a aba cabe na tela', '.pj-aba, .tiposjogo button'); await foto('aba');
    await p.evaluate((x) => { __capi.e.xp = x; __capi.brinca().abre('principe'); }, xp(15)); await anda(0.3); l = await lista(); ok('no nível 15 todos abertos', l.every((x) => !x.preso), dele(l));
    await clica('[data-jogo=pr_bolinha]'); await anda(0.3); await foto('fases'); await clica('#b-ja'); ok('o jogo começa com ele no quintal', await espera(() => !!__capi.jogo()?.lulu, 40)); await seca(); await anda(1.5); await foto('jogando'); ok('as setinhas da casa somem no jogo', await p.evaluate(() => [...document.querySelectorAll('.ala-seta')].every((x) => getComputedStyle(x).opacity === '0' && getComputedStyle(x).visibility === 'hidden')));
  }
  if (parte === 'cartao') {
    await p.evaluate(() => __capi.vai('quarto')); await anda(3); await p.evaluate(() => { const m = __capi.e.mascote; m.com = m.lista.findIndex((x) => x.tipo === 'principe'); __capi.pet().mudou(); }); await espera(() => __capi.pet().bicho?.especie === 'principe', 20); await anda(2); await p.evaluate(() => __capi.pet().abre()); await anda(2.5);
    await cabe('os botões do cartão dele cabem', '#cuida .botoes button, #cuida .viagens'); await foto('cuida'); await clica('#cuida .pj-jogos'); const t0 = Date.now(), abriu = await p.waitForFunction(() => { __capi.passo(1 / 30); return !!document.querySelector('.pj-aba.ativa') && document.querySelectorAll('[data-jogo]').length > 4; }, null, { timeout: 30000, polling: 60 }).then(() => true, () => false); /* a cortina anda no tempo de verdade */ ok('o botão leva para os jogos dele, no quintal', abriu, `${Date.now() - t0} ms`); await seca(); await foto('chegou');
  }
  if (parte === 'falha') {
    // a figura dele do quintal já chegou; a do jogo é outra, e é essa que a internet derruba
    await p.route(/modelos\/.*(lulu|principe)/, (r) => r.abort()); await p.evaluate(() => { const f = window.fetch; window.__f = f; window.fetch = () => Promise.reject(new Error('sem internet')); });
    await p.evaluate(() => __capi.brinca().abre('principe')); await anda(0.3); await clica('[data-jogo=pr_bolinha]'); await anda(0.3); await clica('#b-ja'); ok("avisa e não trava", await p.waitForFunction(() => !__capi.jogo() && !!document.querySelector('.pj-falha'), null, { timeout: 30000, polling: 200 }).then(() => true, () => false)); await foto('aviso');
    await p.unroute(/modelos\/.*(lulu|principe)/); await p.evaluate(() => { window.fetch = window.__f; }); await clica('#b-ja'); ok('na segunda vez ele vem', await espera(() => !!__capi.jogo()?.lulu, 40));
  }
  if (parte === 'volta') {
    const conta = () => p.evaluate(() => { __capi.rend.render(__capi.cena, __capi.cam); const i = __capi.rend.info; return { g: i.memory.geometries, t: i.memory.textures, d: i.render.calls, tri: Math.round(i.render.triangles / 1000) }; }), l = [], ids = await p.evaluate(() => __capi.brinca().todos().map((x) => x.id).filter((i) => i.startsWith('pr_')));
    for (let v = 0; v < 4; v++) for (const id of ids) { await p.evaluate((i) => __capi.brinca().prepara(i), id); await p.evaluate((i) => { document.querySelector('#janela').className = ''; __capi.brinca().direto(i, 2, 11); }, id); await anda(1.5); const d = await conta(); await p.evaluate(() => __capi.brinca().sai()); await anda(1.5); await seca(); const s = await conta(); l.push({ id, d, s }); }
    const n = ids.length;
    // o quintal tem passarinho e borboleta que entram e saem da tela, e as placas guardam até 160 textos: vazar é crescer toda vez que o mesmo jogo sai
    const vaza = ids.filter((id, i) => [1, 2, 3].every((v) => l[n * v + i].s.g > l[n * v + i - 1].s.g)), pri = l[n - 1].s, ult = l[n * 4 - 1].s; ok('sair não deixa nada guardado', !vaza.length && ult.g - pri.g < 40 && ult.t - pri.t < 12, `${vaza} ${l.map((x) => `${x.s.g}/${x.s.t}`).join(' ')}`); for (const x of l.slice(0, n)) ok(`${x.id}: desenhos por quadro`, x.d.d <= 190, `${x.d.d} desenhos, ${x.d.tri} mil triângulos (no quintal parado: ${x.s.d} e ${x.s.tri})`);
    ok('o Príncipe de casa continua no quintal', await p.evaluate(() => __capi.pet().turma.lista.some((x) => x.f.especie === 'principe' && x.f.raiz.visible)));
  }
  await b.close(); console.log(ruim ? `${ruim} ruim` : 'tudo certo'); process.exit(ruim ? 1 : 0);
})();
