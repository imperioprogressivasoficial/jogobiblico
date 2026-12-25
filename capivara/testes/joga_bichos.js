// joga sozinho uma história dos bichos, com o dedo de mentira (roda dentro da página). para(P): devolve true para parar no meio.
window.anda = async (seg, a = 1 / 15) => { for (let i = 0; i < seg / a; i++) { __capi.passo(a); for (let k = 0; k < 4; k++) await null; if (i % 12 === 0) await new Promise((r) => setTimeout(r)); } };
window.dedo = (tipo, x, y, alvo) => (alvo ?? document.querySelector('#palco')).dispatchEvent(new PointerEvent('pointer' + tipo, { clientX: x, clientY: y, bubbles: true, pointerId: 1 }));
window.arrasta = async (a, b, n = 9, alvo) => { dedo('down', a.x, a.y, alvo); for (let i = 1; i <= n; i++) { dedo('move', a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, alvo); await anda(1 / 30, 1 / 30); } dedo('up', b.x, b.y, alvo); await anda(0.2); };
window.joga = async (h, para = () => false, escolhas = []) => {
  if (h) { __capi.ajuda().comeca(h); for (let i = 0; i < 400 && !__capi.ajuda().ativa; i++) await new Promise((r) => setTimeout(r, 50)); }
  const q = (s) => document.querySelector(s);
  let t = 0;
  for (; t < 260; t += 0.134) {
    await anda(0.134);
    const P = __capi.ajuda().palco;
    if (!P || para(P, t) || q('.figurou')) break;
    const v = (n) => P.a(n).c.raiz.position.clone();
    const meio = (n) => { const p = v(n); p.y += 0.55; return P.naTela(p); };
    if (q('#palco .fala.on')) { if (Math.random() < 0.5) { dedo('down', 200, 70); dedo('up', 200, 70); } }
    const l = q('.escolhas .foi') ? [] : [...document.querySelectorAll('.escolhas button')];
    if (l.length) { l[Math.min(l.length - 1, escolhas.shift() ?? l.length - 1)].click(); continue; }
    q('#palco .acao.grande')?.click();
    const b = q('.forca button');
    if (b && b.style.pointerEvents !== 'none') {
      const u = q('.forca u').style;
      const meta = parseFloat(u.left) + parseFloat(u.width) / 2;
      dedo('down', 0, 0, b);
      for (let i = 0; i < 90 && parseFloat(q('.forca s').style.width || '0') < Math.min(meta, 99); i++) await anda(1 / 30, 1 / 30);
      dedo('up', 0, 0, b);
      await anda(0.4);
      continue;
    }
    const d = q('#palco .dica.on')?.textContent ?? '';
    const coisas = []; P.grupo.traverse((o) => { if (o.userData.pega !== undefined) coisas[o.userData.pega] = o; });
    const onde = (o, y) => { const p = o.position.clone(); p.y += y; return P.naTela(p); };
    if (d.startsWith('Passe o dedo nelas')) for (const n of ['ovelha', 'ovelha2']) { const p = meio(n); await arrasta({ x: p.x - 40, y: p.y }, { x: p.x + 40, y: p.y }); }
    else if (d.startsWith('Toque em cada')) for (const n of ['ovelha', 'ovelha2']) { const p = meio(n); dedo('down', p.x, p.y); dedo('up', p.x, p.y); await anda(0.3); }
    else if (d.startsWith('Arraste as flores')) for (let i = 0; i < 8 && !para(P, t); i++) await arrasta(onde(coisas[i], 0.22), onde(coisas[i < 4 ? 'c0' : 'c1'], 0.1), 14);
    else if (d.startsWith('Arraste para os lados')) { dedo('down', 200, 560); dedo('move', 200 + Math.sin(t) * 120, 560); }
    else if (d.startsWith('Arraste a Filó')) await arrasta({ x: 210, y: 520 }, { x: 210, y: 250 });
    else if (d.startsWith('Uma coisa')) { const lista = ['ovelha', 'coelho', 'tartaruga', 'capi', 'jumento']; for (let i = 0; i < 5 && !para(P, t); i++) await arrasta(onde(coisas[i], 0.2), meio(lista[i]), 14); }
    else if (d.startsWith('Toque na Filó')) { const p = meio('tartaruga'); dedo('down', p.x, p.y); dedo('up', p.x, p.y); }
  }
  return Math.round(t);
};
