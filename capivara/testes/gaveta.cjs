// a barrinha das comidas: node testes/gaveta.cjs [regras|sujeira|aula|bebe]; TELA=360x640 FOTOS=pasta PORTA=4398
const { chromium } = require('playwright'); const partes = process.argv[2] ? [process.argv[2]] : ['regras', 'sujeira', 'aula', 'bebe'];
const [w, h] = (process.env.TELA || '360x640').split('x').map(Number), FOTOS = process.env.FOTOS; let ruim = 0;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const parte of partes) {
    const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    p.on('pageerror', (e) => ok('sem erro', false, e.message));
    const todos = [0, 1, 2, 3, 4, 5], suja = parte === 'sujeira', nova = parte === 'aula';
    const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 300, regua: 2, xp: parte === 'bebe' ? 2 : 900, idade: 0, mama: parte === 'bebe' ? 0 : 2, fome: 70, sede: 70, banho: 90, alegria: 80, sono: 90, tem: [], usa: {}, despensa: { banana: 2 }, rel: { d: 3, t: 200, foi: true }, ...(suja ? { cuida: { sujo: { cozinha: todos, banho: todos, quarto: todos }, visita: {}, vezes: {}, brilhou: 0 } } : {}) };
    if (nova) Object.assign(E, { aprendeu: false, xp: 0, despensa: {}, fome: 40, sede: 40, mama: 0 });
    await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', JSON.stringify([{ id: 'a', jogador: 'Ana', nascimento: '5a' }])); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
    await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&tempo=limpo&horas=12`); await p.waitForFunction(() => document.body.classList.contains('pronto'), null, { timeout: 90000 });
    await p.evaluate(() => { __capi.desenha(false); window.anda = async (s, f) => { for (let i = 0; i < Math.round(s * 30); i++) { if (f && f()) return true; __capi.passo(1 / 30); for (let j = 0; j < 8; j++) await null; } return !f; }; });
    const seca = () => p.waitForFunction(() => !document.querySelector('#cortina')), clica = (q) => p.evaluate((q) => document.querySelector(q).click(), q), anda = (s) => p.evaluate((s) => anda(s), s), est = () => p.evaluate(() => JSON.parse(JSON.stringify(__capi.e)));
    await clica('#b-jogar-ja'); await p.waitForSelector('[data-p]', { state: 'attached' }); await seca(); await p.waitForTimeout(300); await clica('[data-p]'); await p.waitForTimeout(300); await seca(); await anda(1.5); await p.waitForTimeout(400);
    const foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => __capi.desenha(true)); await p.waitForTimeout(600); await p.evaluate(() => __capi.desenha(false)); await p.waitForTimeout(100); await p.screenshot({ path: `${FOTOS}/${parte}_${w}_${n}.png` }); };
    const ve = () => p.evaluate(() => { const r = (q) => { const x = document.querySelector(q)?.getBoundingClientRect(); return x && x.width ? { x: x.left + x.width / 2, y: x.top + x.height / 2, l: x.width, a: x.height, topo: x.top, fim: x.bottom } : null; }, b = document.querySelector('#puxador'), q = r('#puxador'), t = q && document.elementFromPoint(q.x, q.y); return { bar: q, toca: !!t && b.contains(t), aberta: b.getAttribute('aria-expanded') === 'true', comidas: [...document.querySelectorAll('#bandeja .item')].filter((x) => x.offsetParent).length, setas: !!r('#b-depois'), nav: r('nav button').topo, fotos: b.querySelectorAll('img').length, texto: b.innerText.trim() }; });
    // o alvo do dedo passa um pouco da borda do desenho
    const alvo = () => p.evaluate(() => { const b = document.querySelector('#puxador'), q = b.getBoundingClientRect(), x = q.left + q.width / 2; let a = q.top + q.height / 2, z = a; while (b.contains(document.elementFromPoint(x, a - 1))) a--; while (b.contains(document.elementFromPoint(x, z + 1))) z++; return Math.round(z - a + 1); });
    const toca = async (q) => { const r = await p.evaluate((q) => { const x = document.querySelector(q).getBoundingClientRect(); return [x.left + x.width / 2, x.top + x.height / 2]; }, q); await p.touchscreen.tap(...r); await p.waitForTimeout(600); };
    const pulos = () => p.evaluate(async () => { let n = 0; const b = document.querySelector('#puxador'), f = () => n++; b.addEventListener('animationstart', f); for (let i = 0; i < 6 && !n; i++) { await anda(4); await new Promise((r) => setTimeout(r, 200)); } b.removeEventListener('animationstart', f); return n; });
    if (parte === 'regras') {
      let v = await ve(); await foto('fechada');
      ok('na cozinha as comidas começam guardadas', !v.aberta && v.comidas === 0 && !v.setas, JSON.stringify(v)); ok('a barrinha aparece, com desenho de comida', !!v.bar && v.toca && v.fotos === 3 && v.texto === 'Comidas'); ok('o alvo do dedo tem 48 ou mais', (await alvo()) >= 48, await alvo()); ok('fina: a cena ganha espaço', v.bar.a <= 56);
      ok('não cobre o menu', v.bar.fim <= v.nav + 2 || v.bar.topo < v.nav, `${v.bar.fim} ${v.nav}`);
      ok('quem nunca abriu vê o pulinho', (await pulos()) > 0);
      await toca('#puxador'); v = await ve(); await foto('aberta'); ok('tocou: abre', v.aberta && v.comidas >= 4 && v.setas, JSON.stringify(v)); ok('a alcinha de fechar tem 44 ou mais', (await alvo()) >= 44, await alvo());
      await toca('#puxador'); v = await ve(); ok('tocou de novo: guarda', !v.aberta && v.comidas === 0);
      await p.mouse.move(v.bar.x, v.bar.y); await p.mouse.down(); await p.mouse.move(v.bar.x, v.bar.y - 40, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(600); v = await ve(); ok('puxou para cima: abre', v.aberta);
      await p.mouse.move(v.bar.x, v.bar.y); await p.mouse.down(); await p.mouse.move(v.bar.x, v.bar.y + 40, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(600); v = await ve(); ok('puxou para baixo: guarda', !v.aberta);
      await toca('#puxador'); await p.touchscreen.tap(w / 2, h * 0.24); await p.waitForTimeout(600); v = await ve(); ok('tocou fora: guarda', !v.aberta); await anda(5);
      let a = await est(); await toca('#puxador'); await toca('[data-comida=agua]'); await anda(3); await p.waitForTimeout(400); v = await ve(); ok('escolheu a água: bebe e guarda', !v.aberta && (await est()).sede > a.sede + 10); await anda(3);
      a = await est(); await toca('#puxador'); await toca('[data-comida=banana]'); await anda(2); await p.waitForTimeout(400); v = await ve(); ok('escolheu a comida: come e guarda', !v.aberta && (await est()).fome > a.fome + 3); await anda(4);
      await p.evaluate(() => { __capi.e.moedas = 0; __capi.e.despensa = {}; __capi.e.fome = 60; __capi.e.repete = { id: '', n: 0 }; }); await toca('#puxador'); await toca('[data-comida=laranja]'); await anda(1.5); await p.waitForTimeout(300); v = await ve(); ok('sem moeda: continua aberta para escolher outra', v.aberta); await p.touchscreen.tap(w / 2, h * 0.24); await p.waitForTimeout(500); await anda(3);
      await p.evaluate(() => { __capi.e.fome = 30; __capi.e.moedas = 50; }); const pulou = await pulos(); ok('com fome: a barrinha chama', pulou > 0, pulou);
      await p.evaluate(() => { __capi.e.fome = 20; __capi.e.moedas = 0; __capi.e.despensa = {}; __capi.vai('quarto'); }); await anda(2); await p.evaluate(() => __capi.vai('cozinha')); await anda(2); await toca('#puxador'); await toca('#b-cesta'); await anda(1); v = await ve(); ok('a cesta dos amigos deixa as comidas à mostra', v.aberta && (await est()).despensa.sopa === 1);
      await p.evaluate(() => __capi.vai('banho')); await anda(2); await p.waitForTimeout(400); v = await ve(); ok('banho limpo: os botões ficam à mostra', !v.bar && v.comidas === 3, JSON.stringify(v)); await p.evaluate(() => __capi.vai('quintal')); await anda(2); ok('quintal igual a antes', !(await ve()).bar);
      await p.evaluate(() => __capi.vai('cozinha')); await anda(2); await p.waitForTimeout(300); ok('voltou para a cozinha: guardada', !(await ve()).aberta);
      if (await p.evaluate(() => !!__capi.geladeira)) { await p.evaluate(() => { __capi.e.moedas = 50; }); }
    }
    if (parte === 'sujeira') {
      for (const l of ['cozinha', 'banho', 'quarto']) {
        await p.evaluate((l) => __capi.vai(l), l); await anda(1.6); await p.waitForTimeout(500); let v = await ve(); await foto(l); ok(`${l} com sujeira: botões guardados`, !v.aberta && v.comidas === 0 && v.bar && v.toca, JSON.stringify(v));
        const q = await p.evaluate(() => { const C = __capi.cam; C.updateMatrixWorld(); return __capi.cuida().pecas.map((q) => { const c = q.caixa.getCenter(q.o.position.clone()).project(C), x = (c.x + 1) / 2 * innerWidth, y = (1 - c.y) / 2 * innerHeight; return { k: q.k, x, y, livre: document.elementFromPoint(x, y)?.id === 'tela' }; }); });
        const esponja = await p.evaluate(() => { const b = document.querySelector('#b-limpar'), r = b.getBoundingClientRect(); return r.width > 40 && r.left >= 0 && r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
        ok(`${l}: o botão da esponja aparece inteiro`, esponja); ok(`${l}: a maior parte da sujeira está livre para o dedo`, w > h /* deitado, a esponja leva até ela */ || q.filter((x) => x.livre).length >= 3, JSON.stringify(q.map((x) => [x.k, x.x | 0, x.y | 0, x.livre])));
        const a = q.find((x) => x.livre && x.y > h * 0.7) ?? q.find((x) => x.livre); if (w > h && !a) await toca('#b-limpar'); if (a) { await p.touchscreen.tap(a.x, a.y); await anda(1.2); } await p.waitForTimeout(300); ok(`${l}: tocou na sujeira e começou a limpar`, await p.evaluate(() => document.body.classList.contains('limpando')), JSON.stringify(a));
        await p.evaluate(() => document.querySelector('#limpa button').click()); await anda(0.6); await p.waitForTimeout(300);
        await toca('#puxador'); v = await ve(); await foto(`${l}_aberta`); ok(`${l}: puxou e os botões aparecem`, v.aberta && v.comidas >= 3, JSON.stringify(v));
        if (l === 'banho') { await p.evaluate(() => { __capi.cuida().entra(); }); for (let i = 0; i < 40 && (await p.evaluate(() => __capi.cuida().pecas.length)); i++) { const c = await p.evaluate(() => { const C = __capi.cam; C.updateMatrixWorld(); const q = __capi.cuida().pecas.find((x) => !x.indo); if (!q) return null; const c = q.caixa.getCenter(q.o.position.clone()).project(C); return [(c.x + 1) / 2 * innerWidth, (1 - c.y) / 2 * innerHeight]; }); if (c) await p.touchscreen.tap(...c); await anda(0.8); } await anda(3); await p.waitForTimeout(500); v = await ve(); ok('banho limpo de novo: os botões voltam', !v.bar && v.comidas === 3, JSON.stringify(v)); }
      }
    }
    if (parte === 'aula' || parte === 'bebe') {
      if (parte === 'bebe') { const v = await ve(); await foto('fechada'); ok('bebê: a mamadeira aparece na barrinha', (await p.evaluate(() => document.querySelector('#puxador img').getAttribute('src'))).includes('d_mama')); ok('bebê: guardada', v.comidas === 0); await toca('#puxador'); await foto('aberta'); await toca('#b-mama'); await anda(1.2); ok('bebê: a mamadeira abre', await p.evaluate(() => __capi.mama.ativa)); }
      else {
        const mostra = async () => { for (let i = 0; i < 30; i++) { await anda(0.6); await p.waitForTimeout(60); const r = await p.evaluate(() => { const f = document.querySelector('#foco'), m = document.querySelector('#mao'); if (!m.className || m.classList.contains('some')) return null; const q = f.getBoundingClientRect(), t = document.querySelector('.daaula'); return { id: t ? t.id || t.dataset.comida || t.dataset.lugar : 'ela', mao: m.className, x: q.left + q.width / 2, y: q.top + q.height / 2 }; }); if (r) return r; } return null; };
        await p.evaluate(() => __capi.aula(1)); let r = await mostra(); await foto('barra'); ok('a mãozinha mostra a barrinha primeiro', r?.id === 'puxador' && r.mao === 'toca', JSON.stringify(r));
        await p.touchscreen.tap(r.x, r.y); await p.waitForTimeout(900); r = await mostra(); await foto('mama'); ok('abriu: mostra a mamadeira', r?.id === 'b-mama', JSON.stringify(r));
        await p.evaluate(() => { __capi.vai('cozinha'); __capi.aula(2); }); await anda(1); r = await mostra(); await foto('barra2'); ok('na água também: barrinha primeiro', r?.id === 'puxador', JSON.stringify(r)); await p.touchscreen.tap(r.x, r.y); await p.waitForTimeout(900); r = await mostra(); await foto('agua'); ok('depois a água, arrastando', r?.id === 'agua' && r.mao === 'arrasta', JSON.stringify(r));
        await toca('[data-comida=agua]'); await anda(4); ok('bebeu e a aula segue', (await est()).sede > 60);
      }
    }
    await p.close();
  }
  await b.close(); console.log(ruim ? `${ruim} FALHAS` : 'TUDO OK'); process.exit(ruim ? 1 : 0);
})();
