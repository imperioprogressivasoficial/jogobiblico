// joga as brigas sozinho: brigas.cjs todas de-ate | uma <id> | erra | album | figurinhas [id,id]   (FOTO=pasta tira fotos; TAM=360x640)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [parte, arg] = process.argv.slice(2), [W, H] = (process.env.TAM || '390x844').split('x').map(Number), FOTO = process.env.FOTO;
  let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, bypassCSP: true, deviceScaleFactor: parte === 'figurinhas' ? 1 : 1 }); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message)); p.on('console', (m) => m.type() === 'error' && !/voz|404/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300)));
  const estado = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', xp: 900, regua: 2, moedas: 100, fome: 90, sede: 90, banho: 90, alegria: 80, sono: 90, quando: Date.now(), ...(process.env.E ? JSON.parse(process.env.E) : {}) };
  await p.addInitScript((s) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', s); }, JSON.stringify(estado));
  await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
  await p.evaluate(() => __capi.desenha(false)); await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click());
  await p.waitForFunction(() => !document.querySelector('[data-p]') && !document.querySelector('#cortina')); await p.waitForTimeout(300);
  await p.evaluate(() => {
    const D = (t, q) => document.querySelector('#palco').dispatchEvent(new PointerEvent('pointer' + t, { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 }));
    const roda = async (s, a = 1 / 30) => { for (let i = 0; i < s / a; i++) { __capi.passo(a); await null; await null; await null; await null; } };
    /** Joga uma briga até o fim. `erra`: de vez em quando toca no lugar errado, como criança. `pausa(fase)` devolve true para parar ali. */
    window.brigaAbre = async (id) => { __capi.ajuda().comeca(id); for (let i = 0; i < 600 && !__capi.ajuda().ativa; i++) await new Promise((r) => setTimeout(r, 20)); return __capi.ajuda().ativa; };
    window.brigaPasso = async ({ ate = 200, erra = 0, dica = '', para = false } = {}) => {
      let t = 0, gestos = 0; const q = (s) => document.querySelector(s), dicas = new Set();
      while (t < ate) {
        await roda(0.2); t += 0.2; if (Math.round(t * 5) % 15 === 0) await new Promise((r) => setTimeout(r));
        const P = __capi.ajuda().palco; if (!P || q('.figurou')) break;
        const d = q('#palco .dica.on')?.textContent ?? ''; if (d) dicas.add(d);
        if (dica && d.startsWith(dica)) break;
        const bt = [...document.querySelectorAll('.escolhas button:not(.gasto)')];
        if (bt.length) { if (para) break; if (q('.escolhas .foi')) continue; const mal = bt.find((x) => x.dataset.bom === undefined); (erra && mal ? mal : bt.find((x) => x.dataset.bom !== undefined)).click(); gestos++; continue; }
        if (q('#palco .fala.on') && !P.certo && Math.random() < 0.4) { D('down', { x: innerWidth / 2, y: 66 }); D('up', { x: innerWidth / 2, y: 66 }); continue; }
        const g = P.certo?.(); if (!g) continue;
        if (g.ja === false && Math.random() > erra) continue;
        gestos++;
        let a = P.naTela(g.de);
        if (erra && Math.random() < erra) { a = { x: Math.random() * innerWidth, y: innerHeight * (0.3 + Math.random() * 0.6) }; if (g.para) g.para = null; }
        const fora = (v) => v.x < 0 || v.x > innerWidth || v.y < 0 || v.y > innerHeight; if (!erra && (fora(a) || (g.para && fora(P.naTela(g.para))))) dicas.add('FORA DA TELA: ' + d);
        D('down', a);
        if (g.segura) await roda(g.segura);
        else if (g.para) { const z = P.naTela(g.para); for (let i = 1; i <= 12; i++) { D('move', { x: a.x + (z.x - a.x) * i / 12, y: a.y + (z.y - a.y) * i / 12 }); await roda(1 / 30); t += 1 / 30; } D('up', z); continue; }
        D('up', a);
      }
      return { t: Math.round(t), gestos, fim: !!q('.figurou'), dicas: [...dicas], preso: P2() };
    };
    const P2 = () => { const P = __capi.ajuda().palco; return P ? (document.querySelector('#palco .dica')?.textContent ?? '') : ''; };
  });
  const IDS = await p.evaluate(() => __capi.ajuda().brigas()), est = () => p.evaluate(() => JSON.parse(JSON.stringify(__capi.e)));
  const oba = async () => { await p.evaluate(() => document.querySelector('#b-oba')?.click()); await p.waitForFunction(() => !__capi.ajuda().ativa && !document.querySelector('#cortina')); await p.waitForTimeout(120); };
  const foto = async (n) => { if (!FOTO) return; await p.evaluate(() => __capi.desenha(true)); await p.waitForTimeout(350); await p.screenshot({ path: `${FOTO}/${n}.png` }); await p.evaluate(() => __capi.desenha(false)); };
  if (parte === 'todas' || parte === 'erra') {
    const [de, ate] = (arg || '0-99').split('-').map(Number), geo0 = await p.evaluate(() => __capi.rend.info.memory.geometries); let soma = 0, n = 0;
    for (const id of IDS.slice(de, ate)) {
      const m0 = await est(); if (!(await p.evaluate((id) => brigaAbre(id), id))) { ok(id, false, 'não abriu'); continue; }
      const r = await p.evaluate((o) => brigaPasso(o), { erra: parte === 'erra' ? 0.35 : 0, ate: parte === 'erra' ? 420 : 200 });
      const e = await est(), sai = await p.evaluate(() => [document.querySelector('.figurou strong')?.textContent, document.querySelector('.figurou blockquote')?.textContent, document.querySelector('.figurou cite')?.textContent]);
      ok(id, r.fim && e.ajudou.includes(id) && sai[1]?.length > 8 && !r.dicas.some((d) => d.startsWith('FORA')), `${r.t}s ${r.gestos} toques +${e.moedas - m0.moedas} moedas +${e.xp - m0.xp} xp | ${sai[2]}${r.fim ? '' : ' | PRESO em: ' + r.preso}${r.dicas.filter((d) => d.startsWith('FORA'))}`);
      soma += r.t; n++; if (r.fim) await oba(); else await p.evaluate(() => { __capi.ajuda().volta(); }), await p.waitForFunction(() => !__capi.ajuda().ativa);
    }
    console.log('média', Math.round(soma / n), 's; formas na memória', geo0, '->', await p.evaluate(() => __capi.rend.info.memory.geometries));
  }
  if (parte === 'uma') {
    await p.evaluate((id) => brigaAbre(id), arg); let k = 0; const passos = Number(process.env.CADA || 4);
    for (let i = 0; i < 60; i++) { const r = await p.evaluate((s) => brigaPasso({ ate: s }), passos); await foto(`${arg}_${String(k++).padStart(2, '0')}`); if (r.fim) break; }
    ok('chegou ao fim', await p.locator('.figurou').count() === 1);
  }
  if (parte === 'escolha') for (const id of arg.split(',')) { // para na hora de escolher, antes e depois de errar
    await p.evaluate((id) => brigaAbre(id), id); let k = 0;
    for (let i = 0; i < 400 && k < 4; i++) {
      await p.evaluate(() => brigaPasso({ ate: 0.2, para: true })); if (!(await p.locator('.escolhas button').count())) continue;
      await p.waitForTimeout(500); await foto(`${id}_e${k++}`);
      await p.evaluate((k) => { const l = [...document.querySelectorAll('.escolhas button:not(.gasto)')]; (k % 2 ? l.find((x) => x.dataset.bom !== undefined) : l.find((x) => x.dataset.bom === undefined)).click(); }, k - 1); await p.evaluate(() => brigaPasso({ ate: 1, para: true }));
    }
    const l = await p.evaluate(() => [...document.querySelectorAll('.escolhas button')].map((x) => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })); ok(id + ' botões inteiros na tela', l.every(Boolean)); await p.evaluate(() => __capi.ajuda().volta()); await p.waitForFunction(() => !__capi.ajuda().ativa);
  }
  if (parte === 'album') { // quatro capítulos: 15, 15, 15 e o que sobra; cada um abre no seu nível
    const nivelDe = (n) => (n - 1) ** 2 * 30, abre = async (xp, ajudou) => { await p.evaluate(([xp, a]) => { __capi.e.xp = xp; __capi.e.ajudou = a; document.querySelector('#janela .fechar')?.click(); document.querySelector('#b-album').click(); }, [xp, ajudou]); await p.waitForTimeout(300); };
    const conta = () => p.evaluate(() => ({ n: document.querySelectorAll('.folha [data-h]').length, tem: document.querySelectorAll('.folha .tem').length, presa: document.querySelectorAll('.folha .presa').length, barra: document.querySelector('.cap-barra').textContent, agora: !!document.querySelector('#b-agora'), abas: [...document.querySelectorAll('.capitulos button')].map((x) => x.textContent).join('|'), ids: [...document.querySelectorAll('.folha [data-h]')].map((x) => x.dataset.h) }));
    await abre(0, []); let c = await conta(); ok('nível 1: só o primeiro capítulo aberto', c.n === 15 && !c.presa && c.agora && c.abas === '10/15|Nível 8|Nível 20|Nível 35', c.abas);
    const caps = []; for (let i = 0; i < 4; i++) { await p.evaluate((i) => document.querySelector(`[data-c="${i}"]`).click(), i); caps.push((await conta()).ids); }
    ok('15 + 15 + 15 + 18, sem repetir', caps.map((x) => x.length).join() === '15,15,15,18' && new Set(caps.flat()).size === 63, caps.map((x) => x.length).join());
    c = await conta(); ok('capítulo fechado mostra o nível e não deixa entrar', c.presa === 18 && !c.agora && await p.evaluate(() => [...document.querySelectorAll('.folha .presa')].every((b) => b.disabled)));
    const sai = await p.evaluate((l) => { for (let i = 0; i < 200; i++) { const h = __capi.ajuda().proxima(); if (!l.includes(h.id)) return h.id; } return ''; }, caps[0]); ok('no nível 1 só aparece amigo do capítulo 1', !sai, sai);
    await abre(900, ['ovelhas', 'choco', 'torre']); c = await conta(); ok('as 3 ganhas vêm primeiro', c.tem === 3 && await p.evaluate(() => [...document.querySelectorAll('.folha [data-h]')].slice(0, 3).every((x) => x.classList.contains('tem'))), c.barra);
    const larga = await p.evaluate(() => [...document.querySelectorAll('.album *')].filter((x) => { const r = x.getBoundingClientRect(), q = document.querySelector('.album').getBoundingClientRect(); return r.width && (r.right > q.right + 1 || r.left < q.left - 1); }).length); ok('nada sai do cartão', !larga, larga);
    await foto('album');
    const sem = await p.evaluate(async () => { const r = []; for (const i of document.querySelectorAll('.folha img')) { i.loading = 'eager'; await i.decode().catch(() => r.push(i.getAttribute('src'))); } return r; }); ok('todas têm figura', !sem.length, sem.slice(0, 5).join());
    await abre(nivelDe(8), caps[0]); c = await conta(); ok('capítulo 1 completo e nível 8: abre o 2', c.barra.startsWith('0 de 15') && c.agora && c.ids.join() === caps[1].join(), c.abas); await foto('album2');
    // quem já tinha ajudado um amigo de um capítulo ainda fechado continua com a figurinha
    await abre(0, [caps[3][2]]); await p.evaluate(() => document.querySelector('[data-c="3"]').click()); c = await conta(); ok('figurinha antiga continua dela', c.tem === 1 && c.presa === 17);
    // completar o capítulo paga o prêmio uma vez
    const ultimo = caps[0].find((x) => IDS.includes(x)); await abre(900, caps[0].filter((x) => x !== ultimo)); await p.evaluate(() => document.querySelector('#janela .fechar').click()); const antes = (await est()).moedas;
    await p.evaluate((id) => brigaAbre(id), ultimo); await p.evaluate(() => brigaPasso({ ate: 200 })); await p.waitForSelector('.figurou'); await p.waitForTimeout(300); const e = await est(); ok('completou os 15: prêmio de 50 moedas e aviso', e.moedas - antes >= 50 && await p.evaluate(() => !!document.querySelector('.cap-fim')), `+${e.moedas - antes}`); await foto('completou'); await oba();
    await p.evaluate(() => document.querySelector('#b-album').click()); await p.evaluate(() => document.querySelector('#b-agora').click()); await p.waitForFunction(() => __capi.ajuda().ativa); ok('botão "agora" começa uma nova', true); await p.evaluate(() => __capi.ajuda().volta()); await p.waitForFunction(() => !__capi.ajuda().ativa);
  }
  if (parte === 'ordem') { // 130 sorteios seguidos: não repete antes de acabar, não vem o mesmo bicho nem o mesmo jogo em seguida
    const r = await p.evaluate(() => { __capi.e.xp = 34 ** 2 * 30; const l = []; for (let i = 0; i < 130; i++) { const h = __capi.ajuda().proxima(); l.push(h); __capi.e.ajudou.includes(h.id) || __capi.e.ajudou.push(h.id); __capi.e.vistas = [...__capi.e.vistas.filter((x) => x !== h.id), h.id].slice(-40); } return l; });
    ok('começa pelas ovelhas e depois o chocolate', r[0].id === 'ovelhas' && r[1].id === 'choco', r.slice(0, 6).map((x) => x.id).join()); ok('as 63 antes de repetir', new Set(r.slice(0, 63).map((x) => x.id)).size === 63);
    let bicho = 0, jogo = 0; for (let i = 1; i < 63; i++) { if (r[i].quem.some((q) => r[i - 1].quem.includes(q))) bicho++; if (r[i].jeito && r[i].jeito === r[i - 1].jeito) jogo++; } ok('quase nunca o mesmo bicho em seguida', bicho <= 6, bicho); ok('nunca o mesmo jogo em seguida', jogo <= 1, jogo);
    let perto = 99; r.slice(63).forEach((h, i) => { for (let k = i - 1; k >= 0; k--) if (r[63 + k].id === h.id) { perto = Math.min(perto, i - k); break; } }); ok('depois de tudo, só repete muito tempo depois', perto >= 20, perto);
  }
  if (parte === 'sair') for (const id of ['choco', 'cerca', 'coroa', 'torre'].filter((x) => IDS.includes(x))) { await p.evaluate((id) => brigaAbre(id), id); await p.evaluate(() => brigaPasso({ ate: 9 })); await p.evaluate(() => document.querySelector('#palco .sai').click()); await p.waitForFunction(() => !__capi.ajuda().ativa); await p.evaluate(async () => { for (let i = 0; i < 60; i++) { __capi.passo(1 / 30); await null; } }); const q = await p.evaluate(() => { const r = __capi.capi.raiz; return [r.position.x, r.scale.x, r.visible, __capi.amigos.every((a) => !a.careta)]; }); ok('saiu no meio de ' + id, Math.abs(q[0]) < 0.1 && q[1] === 1 && q[2] && q[3] && !(await est()).ajudou.includes(id), q.join()); }
  if (parte === 'figurinhas') {
    fs.mkdirSync(FOTO, { recursive: true });
    for (const id of arg ? arg.split(',') : IDS) {
      await p.evaluate((id) => brigaAbre(id), id);
      const u = await p.evaluate(async (id) => { for (let i = 0; i < 400; i++) { __capi.passo(1 / 30); await null; await null; await null; await null; if (document.querySelector('#palco .fala.on')) break; } 
        const P = __capi.ajuda().palco, [a, b] = __capi.ajuda().quem(id); P.jogo = null; // para a foto: amigos de novo, de frente e sorrindo
        for (const [v, g] of [[a, 0.32], [b, -0.32], ['capi', 0]]) { const x = P.a(v); x.c.careta = ''; x.c.humor = 'feliz'; x.c.falar(0); x.olha = null; P.vira(v, g); if (v !== 'capi') x.c.raiz.position.x *= 0.93; }
        for (let i = 0; i < 40; i++) { __capi.passo(1 / 30); for (const v of [a, b, 'capi']) P.a(v).c.falar(0); await null; } return __capi.ajuda().figura(); }, id);
      fs.writeFileSync(`${FOTO}/${id}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(id);
      await p.evaluate(() => __capi.ajuda().volta()); await p.waitForFunction(() => !__capi.ajuda().ativa && !document.querySelector('#cortina')); await p.waitForTimeout(80);
    }
  }
  console.log(parte, ruim ? 'PROBLEMAS ' + ruim : 'TUDO OK'); await b.close(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log(process.argv[2], 'QUEBROU', e.message.slice(0, 500)); process.exit(1); });
