// Lavar as mãos e a comida: as mãos, a comida e a água aparecem de verdade na tela em toda idade, peso, roupa e tamanho de tela; nada fica para trás no fim. uso: pia.cjs [ve | volta]
const { chromium } = require('playwright'), fs = require('fs');
const [, , parte = 've'] = process.argv, [w, h] = (process.env.TELA || '360x640').split('x').map(Number), PASTA = process.env.FOTOS; let ruim = 0;
const ok = (n, c, x = '') => { if (!c) ruim++; console.log(parte, c ? 'ok ' : 'FALHOU', n, x); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const abre = async (E, forca = 2) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(90000); p.on('pageerror', (e) => { ruim++; console.log('ERRO', e.message); });
    const e = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', moedas: 300, regua: 2, fome: 40, sede: 90, banho: 90, alegria: 90, sono: 90, rel: { d: 3, t: 200, foi: true, viu: ['escola', 'passeio', 'igreja'] }, livres: [], estrada: 0, quando: Date.now(), ...E };
    await p.addInitScript((s) => { sessionStorage.setItem('capivara.filme', '1'); localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', s); }, JSON.stringify(e));
    await p.goto(`http://localhost:${process.env.PORTA || 4398}/?teste&maos&festa=nenhuma&tempo=limpo&horas=9&forca=${forca}`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
    await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; window.anda = async (s) => { for (let i = 0; i < Math.round(s * 30); i++) { __capi.passo(1 / 30); for (let j = 0; j < 6; j++) await null; if (i % 30 === 0) await new Promise((r) => setTimeout(r)); } }; });
    await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(300);
    for (let i = 0; i < 80 && await p.evaluate(() => !!document.querySelector('#cortina')); i++) { await p.evaluate(() => anda(0.1)); await p.waitForTimeout(50); }
    await p.evaluate(() => anda(1)); await p.evaluate(() => document.querySelector('#janela.on .fechar, #b-oba')?.click()); await p.evaluate(() => anda(0.5));
    // quantos pontos da tela mudam quando some um pedaço: é o quanto ele aparece
    await p.evaluate(() => {
      const c = __capi, gl = c.rend.domElement, k = document.createElement('canvas'); k.width = innerWidth; k.height = innerHeight; const x = k.getContext('2d', { willReadFrequently: true });
      const tira = () => { c.rend.render(c.cena, c.cam); x.drawImage(gl, 0, 0, k.width, k.height); return x.getImageData(0, 0, k.width, k.height).data; };
      window.foto = () => { tira(); return k.toDataURL('image/png'); };
      window.aparece = () => {
        const m = c.maos, com = tira(), conta = (some, volta) => { some(); const d = tira(); volta(); let n = 0, y0 = 1e9, y1 = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - com[i]) + Math.abs(d[i + 1] - com[i + 1]) + Math.abs(d[i + 2] - com[i + 2]) > 36) { n++; const y = (i / 4 / k.width) | 0; y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { n: +((n / (k.width * k.height)) * 100).toFixed(2), y0, y1 }; };
        const an = [c.capi.osso(9), c.capi.osso(10)], e = an[0].scale.x, r = {}, esp = m.agua?.espuma;
        const semSabao = (f) => { const g = m.agua.g.visible; m.agua.g.visible = false; const q = f(); m.agua.g.visible = g; return q; };
        // as patas de cada lado: sem contar com a espuma na frente
        r.agua = conta(() => { m.agua.g.visible = false; }, () => { m.agua.g.visible = true; });
        r.maos = conta(() => an.forEach((o) => { o.scale.setScalar(0.01); }), () => an.forEach((o) => { o.scale.setScalar(e); }));
        if (m.prato) r.comida = conta(() => { m.prato.g.visible = false; }, () => { m.prato.g.visible = true; });
        const u = document.querySelector('#maos b').getBoundingClientRect(); r.placa = Math.round(u.top); r.ossos = [6, 7].map((i) => c.capi.osso(i).scale.x);
        return r;
      };
    });
    return p;
  };
  const come = async (p, id) => { await p.evaluate(() => { const x = document.querySelector('#puxador'); if (x?.offsetParent && x.getAttribute('aria-expanded') !== 'true') x.click(); }); await p.evaluate(() => anda(0.3)); await p.waitForTimeout(350); await p.evaluate((i) => { const q = document.querySelector(`[data-comida=${i}]`); q.scrollIntoView({ inline: 'center' }); }, id); await p.waitForTimeout(200); await p.click(`[data-comida=${id}]`); };
  const rotulo = (p) => p.evaluate(() => document.body.classList.contains('lavando') ? document.querySelector('#maos b').textContent : '');
  const esfrega = (p, s) => p.evaluate(async ([s, w, h]) => { const T = document.querySelector('#tela'), D = (t, x) => T.dispatchEvent(new PointerEvent('pointer' + t, { clientX: x, clientY: h * 0.62, bubbles: true, pointerId: 1 })); D('down', w / 2); for (let i = 0; i < s * 30; i++) { D('move', w / 2 + Math.sin(i * 0.5) * 30); await anda(1 / 30); } D('up', w / 2); }, [s, w, h]);
  const guarda = async (p, n) => { if (!PASTA) return; fs.mkdirSync(PASTA, { recursive: true }); fs.writeFileSync(`${PASTA}/${n}.png`, Buffer.from((await p.evaluate(() => foto())).split(',')[1], 'base64')); };
  if (parte === 've') {
    const roupa = { corpo: 'moletom_c0', maos: 'patinha_m0', cabeca: 'vaqueiro_c0' }, vestido = { corpo: 'princesa_c0', maos: 'dedos_m0', cabeca: 'jardim_c0' };
    for (const [nome, E, comida, forca] of [
      ['bebe', { xp: 30 }, 'maca'], ['bebe gordinha', { xp: 30, peso: 0.9 }, 'banana'], ['jovem', { xp: 1500 }, 'banana'], ['jovem gordinha de roupa', { xp: 1500, peso: 1, usa: roupa }, 'maca'], ['jovem magrinha', { xp: 1500, peso: -1 }, 'alface'],
      ['adulta', { xp: 30000 }, 'laranja'], ['adulta gordinha de roupa', { xp: 30000, peso: 1, usa: vestido }, 'melancia'], ['adulta no celular fraco', { xp: 30000 }, 'cenoura', 0],
    ].filter((x) => !process.argv[3] || x[0].startsWith(process.argv[3]))) {
      const p = await abre({ ...E, ...(E.usa ? { tem: Object.values(E.usa) } : {}) }, forca), n = nome.replace(/ /g, '_');
      await p.evaluate(() => { window.antes = [4, 5, 6, 7, 9, 10].map((i) => __capi.capi.osso(i).scale.x); }); await come(p, comida); await p.evaluate(() => anda(3.4)); ok(`${nome}: lava as mãos`, /mãos/.test(await rotulo(p)), await rotulo(p));
      const area = Math.min(1, w / h / 0.5625) * (w > h ? 0.4 : 1);
      const ver = async (fase, minMao, minCom) => {
        const v = await p.evaluate(() => aparece()); await guarda(p, `${n}_${fase}`);
        ok(`${nome}, ${fase}: mãos na tela`, v.maos.n > minMao && v.maos.y0 > 60, JSON.stringify(v.maos)); ok(`${nome}, ${fase}: comida na tela`, v.comida?.n > minCom, JSON.stringify(v.comida)); ok(`${nome}, ${fase}: água na tela`, v.agua.n > 0.6 * area, JSON.stringify(v.agua));
        if (h > w) ok(`${nome}, ${fase}: nada importante atrás da plaquinha`, Math.max(v.maos.y1, v.comida.y1) < v.placa + 4, `${v.maos.y1} ${v.comida.y1} ${v.placa}`); return v;
      };
      const v = await ver('agua', 0.8 * area, 0.55 * area); ok(`${nome}: o pezinho não fura a cuba`, v.ossos.every((x) => x < 0.1));
      await esfrega(p, 0.8); await ver('espuma', 0.25 * area, 0.55 * area);
      let i = 0; for (; i < 20 && /mãos/.test(await rotulo(p)); i++) await esfrega(p, 0.4); const fruta = await rotulo(p);
      if (/fruta|verdura/.test(fruta)) { await p.evaluate(() => anda(0.9)); await ver('comida', 0.35 * area, 0.55 * area); for (i = 0; i < 20 && await rotulo(p); i++) await esfrega(p, 0.4); }
      else ok(`${nome}: papinha e banana (com casca) não precisam de água`, /^bebe/.test(nome) || comida === 'banana', fruta);
      await p.evaluate(() => anda(3)); ok(`${nome}: terminou e comeu`, !(await rotulo(p)) && await p.evaluate(() => __capi.e.fome > 42), await p.evaluate(() => __capi.e.fome | 0));
      ok(`${nome}: tudo voltou ao lugar`, await p.evaluate(() => { const c = __capi, s = [4, 5, 6, 7, 9, 10].every((i, k) => Math.abs(c.capi.osso(i).scale.x - window.antes[k]) < 0.05), n = []; c.cenarios.cozinha.grupo.traverse((x) => { if (/^kitchen/.test(x.name) && !x.visible) n.push(x.name); }); return s && !n.length && !c.maos.g && !c.maos.agua && !c.maos.prato && c.cam.near < 0.2; }));
      await p.close();
    }
  }
  if (parte === 'volta') {
    // sair no meio, de cada parte, não deixa nada para trás
    for (const s of [0.6, 1.6, 2.6, 4]) { const p = await abre({ xp: 1500, usa: {} }); await come(p, 'maca'); await p.evaluate((s) => anda(s), s); await esfrega(p, s > 3 ? 1.6 : 0.1); await p.evaluate(() => { __capi.vai('quarto'); return anda(1); });
      ok(`saiu aos ${s}s`, await p.evaluate(() => { const c = __capi, m = c.maos; return !m.ativa && !m.g && !m.agua && !m.prato && !m.banco && !c.capi.jeito && c.cam.near < 0.2 && [6, 7].every((i) => c.capi.osso(i).scale.x > 0.5) && !document.body.classList.contains('lavando'); })); await p.close(); }
  }
  await b.close(); console.log(parte, ruim ? `${ruim} FALHAS` : 'TUDO OK'); process.exit(ruim ? 1 : 0);
})();
