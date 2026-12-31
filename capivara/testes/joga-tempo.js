// roda dentro da página: joga a máquina do tempo sozinho, com o dedo de mentira. Usado por testes/tempo.cjs e ferramentas/fotos_loja.cjs
(() => {
  const D = (t, q) => { const b = document.elementFromPoint(q.x, q.y)?.closest('.tm-seta'); if (b) { if (t === 'down') b.click(); return; } document.querySelector('#palco').dispatchEvent(new PointerEvent('pointer' + t, { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 })); }, roda = async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); await null; await null; await null; await null; } }, q = (s) => document.querySelector(s);
  /** Joga por `ate` segundos (ou até o fim). `erra`: às vezes toca errado, como criança. */
  window.joga = async ({ ate = 200, erra = 0 } = {}) => {
    let t = 0; const dicas = [], falas = [], fora = [];
    while (t < ate && !q('.rp-fim')) {
      await roda(0.2); t += 0.2; await new Promise((r) => setTimeout(r, 1)); const P = __capi.ajuda().palco; if (!P) break;
      const d = q('#palco .dica.on')?.textContent ?? '', f = q('#palco .fala.on')?.textContent ?? ''; if (d && dicas.at(-1) !== d) dicas.push(d); if (f && falas.at(-1) !== f) falas.push(f);
      const bt = [...document.querySelectorAll('.escolhas button')]; if (bt.length) { if (q('.escolhas .foi') || t < 1) continue; const certo = bt.find((x) => /errado/.test(x.textContent)); if (Math.random() < 0.08) (erra && bt.length > 2 ? bt.find((x) => x !== certo) : certo).click(); continue; }
      if (q('#palco .fala.on') && !P.certo && Math.random() < (window.lento ? 0 : 0.3) && !/Quietinho|Ainda/.test(d)) { D('down', { x: innerWidth / 2, y: 66 }); D('up', { x: innerWidth / 2, y: 66 }); continue; }
      if (erra && /Quietinho/.test(d) && Math.random() < 0.05) { D('down', { x: innerWidth / 2, y: innerHeight / 2 }); D('up', { x: innerWidth / 2, y: innerHeight / 2 }); continue; }
      const g = P.certo?.(); if (!g || (g.ja === false && Math.random() > erra)) continue;
      let a = P.naTela(g.de), z = g.para && P.naTela(g.para); const some = (c) => c.x < 0 || c.x > innerWidth || c.y < 0 || c.y > innerHeight; if (some(a) || (z && some(z))) fora.push(d);
      if (erra && Math.random() < erra) { a = { x: Math.random() * innerWidth, y: innerHeight * (0.3 + Math.random() * 0.6) }; if (Math.random() < 0.5) z = null; }
      D('down', a);
      if (g.segura) { D('move', a); await roda(g.segura); t += g.segura; } else if (z) { for (let i = 1; i <= 12; i++) { D('move', { x: a.x + (z.x - a.x) * i / 12, y: a.y + (z.y - a.y) * i / 12 }); await roda(1 / 30); } a = z; t += 0.4; }
      D('up', a);
    }
    return { t: Math.round(t), fim: !!q('.rp-fim'), dicas, falas, fora, dica: q('#palco .dica')?.textContent ?? '' };
  };
})();
