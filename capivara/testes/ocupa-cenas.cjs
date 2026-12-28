// as cenas que só testes/ocupa.cjs assiste: os lugares que testes/trancos-cenas.cjs não visita
/** Faz o gesto que a história pede: tocar, segurar, girar ou arrastar. */
const gesto = (J) => J.ev(() => {
  const T = __capi.historia().teatro, g = T?.gesto; if (!g) return null;
  const a = T.p.naTela(g.de()), z = g.para ? T.p.naTela(g.para()) : a; return { tipo: g.tipo, a: { x: a.x, y: a.y }, z: { x: z.x, y: z.y } };
});
const dedo = (J, t, x, y) => J.ev(([t, x, y]) => { __capi.historia().teatro?.p.tela.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1 })); }, [t, x, y]);
const conta = async (J, seg) => {
  for (let t = 0; t < seg;) {
    if (await J.ev(() => !__capi.historia().teatro || !!document.querySelector('#janela.on .selo, #janela.on .fe-pergunta'))) return;
    const g = await gesto(J);
    if (!g) { await J.anda(0.5); t += 0.5; continue; }
    await dedo(J, 'pointerdown', g.a.x, g.a.y);
    if (g.tipo === 'segura') { await J.anda(2.6); t += 2.6; }
    else for (let i = 1; i <= 12; i++) { const k = i / 12, c = g.tipo === 'gira'; await dedo(J, 'pointermove', c ? g.a.x + Math.cos(i) * 60 : g.a.x + (g.z.x - g.a.x) * k, c ? g.a.y + Math.sin(i) * 60 : g.a.y + (g.z.y - g.a.y) * k); await J.anda(0.034); t += 0.034; }
    await dedo(J, 'pointerup', g.z.x, g.z.y); await J.anda(0.3); t += 0.3;
  }
};
const teatro = async (J) => { await J.ate(() => !!__capi.historia().teatro, 8); await J.ate(() => !document.querySelector('#cortina'), 8); };
const fecha = async (J) => { await J.ev(() => { (document.querySelector('#palco .sai') ?? document.querySelector('#b-oba'))?.click(); }); await J.ate(() => !__capi.historia().ativa && !document.querySelector('#cortina'), 12); await J.anda(0.6); };
const historias = (ids) => ({ faz: async (J) => {
  await J.vai('igreja');
  for (const id of ids) { await J.cena(`história: ${id}`, () => conta(J, 45), async () => { await J.ev((id) => { void __capi.historia().comeca(id); }, id); await teatro(J); }); await fecha(J); }
} });
exports.fe = historias(['noe', 'paes', 'davi', 'belem']);
exports.fe2 = historias(['jonas', 'tempestade', 'pesca', 'moises']);

exports.viagem = { faz: async (J) => {
  await J.vai('vila');
  await J.cena('viagem: avião', () => conta(J, 60), async () => { await J.ev(() => { void __capi.historia().viagem('salvador', () => {}); }); await teatro(J); });
  await fecha(J);
} };
exports.lua = { faz: async (J) => {
  await J.vai('vila');
  await J.cena('viagem: lua', () => conta(J, 75), async () => { await J.ev(() => { void __capi.historia().lua(() => {}); }); await teatro(J); });
  await fecha(J);
} };

exports.horta = { faz: async (J) => {
  await J.poe({ xp: 14000 });
  await J.cena('entra: horta', () => J.vai('horta'));
  await J.cena('horta: planta e rega', async () => {
    await J.clica('[data-canteiro="0"]'); await J.anda(0.4); await J.ev(() => document.querySelector('[data-semente=alface]')?.click()); await J.anda(1.6);
    await J.clica('[data-canteiro="0"]'); await J.anda(2.5); await J.clica('[data-canteiro="1"]'); await J.anda(0.4); await J.ev(() => document.querySelector('[data-semente=cenoura]')?.click()); await J.anda(2.5);
  });
  await J.cena('horta: passarinho', async () => { await J.ev(() => document.querySelector('#b-aves')?.click()); await J.ate(() => !!__capi.horta().visitante, 12); await J.anda(3); });
  await J.cena('horta: pula-pula', async () => {
    await J.ev(() => document.querySelector('#b-pulapula')?.click()); await J.anda(1.5);
    for (let i = 0; i < 40; i++) { await J.ev(() => { const h = __capi.horta(); if (h.brincando && h.noAr === 'ar' && h.pulo.toque > 0.6) h.bate(); }); await J.anda(0.2); }
    await J.ev(() => document.querySelector('#b-para')?.click()); await J.anda(2.5);
  });
} };

exports.medico = { faz: async (J) => {
  await J.vai('quintal');
  await J.cena('médico: consulta', async () => {
    await J.ev(() => { void __capi.vai('medico'); }); await J.ate(() => document.body.dataset.lugar === 'medico' && !document.querySelector('#cortina'), 8); await J.anda(3);
    for (let i = 0; i < 7; i++) { await J.ev(() => { const b = [...document.querySelectorAll('[data-passo]')].find((x) => !x.disabled && !x.classList.contains('feito')) ?? document.querySelector('[data-cuida]'); b?.click(); }); await J.anda(2.6); }
  });
  await J.cena('médico: vai embora', () => J.vai('quintal'));
} };

exports.barraca = { faz: async (J) => {
  await J.poe({ xp: 14000 });
  await J.vai('escola');
  await J.cena('barraca: vende', async () => {
    await J.ev(() => { void __capi.barraca().comeca('escola', undefined, false); }); await J.ate(() => !!__capi.barraca().venda && !document.querySelector('#cortina'), 10); await J.anda(4);
    for (let i = 0; i < 26; i++) {
      await J.ev(() => {
        const v = __capi.barraca().venda; if (!v) return;
        const toca = (q) => v.p.tela.dispatchEvent(new PointerEvent('pointerdown', { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 }));
        if (v.agora === 'separa') { const x = [...v.falta].find(([, n]) => n > 0)?.[0], b = v.bandejas[v.tem.indexOf(x)]; if (b) { const c = b.position.clone(); c.y += 0.1; toca(v.p.naTela(c)); } }
        else if (v.agora === 'conta') document.querySelector(`[data-n="${v.certo}"]`)?.click();
        else if (v.agora === 'monta') document.querySelector(`[data-m="${[5, 2, 1].find((m) => m <= v.certo)}"]`)?.click();
        else if (v.agora === 'escolhe') document.querySelector('.escolhas button')?.click();
        else if (v.agora === 'carteira') toca(v.p.naTela(v.perdida.position.clone()));
      });
      await J.anda(0.6);
    }
  });
  await J.cena('barraca: guarda', async () => { await J.ev(() => document.querySelector('#palco .sai')?.click()); await J.anda(4); });
} };

exports.negocio = { faz: async (J) => {
  await J.poe({ xp: 14000, moedas: 9000 });
  for (const q of ['bolinho', 'suco', 'pipoca']) {
    await J.cena(`cozinha do negócio: ${q}`, async () => { await J.ev((q) => { void __capi.negocio().cozinha(q); }, q); await J.ate(() => !!__capi.negocio().fogao && !document.querySelector('#cortina'), 10); await J.anda(6); });
    await J.ev(() => document.querySelector('#palco .sai')?.click()); await J.anda(2.4);
  }
} };

exports.obra = { faz: async (J) => {
  await J.poe({ xp: 14000, moedas: 9000, casas: { lotes: { pracinha: { planta: 'chale', etapa: 0, capricho: [], cor: 0, gastou: 90, seca: 0, mora: '', ofertas: [] } }, tenho: ['pracinha'], lugares: {}, visto: 0, f: 0 } });
  await J.cena('obra: a rua das casas', async () => { await J.ev(() => { void __capi.casas().abre(); }); await J.ate(() => !!__capi.casas().palco && !document.querySelector('#cortina'), 10); await J.anda(3); });
  const etapa = async (n, s) => {
    await J.ev((n) => { const l = __capi.e.casas.lotes.pracinha; if (l) { l.etapa = n; l.seca = 0; } document.querySelector('.cs-cartao .fechar')?.click(); }, n); await J.anda(0.6);
    await J.ev(() => document.querySelector('[data-lote=pracinha]')?.click()); await J.ate(() => !!__capi.casas().obra, 6); await J.anda(s);
  };
  for (const [n, q] of ['a base', 'as paredes', 'o telhado', 'a tinta'].entries()) {
    await J.cena(`obra: ${q}`, async () => {
      await etapa(n, 2);
      for (let i = 0; i < 10; i++) { await J.ev(() => { const o = __capi.casas().obra, q = __capi.casas().palco; if (!o) return; if (o.agora === 'conta') document.querySelector(`[data-n="${o.certo}"]`)?.click(); else { q.mexe(innerWidth / 2, innerHeight / 2, 0); q.mexe(innerWidth / 2, innerHeight / 2, 2); } }); await J.anda(0.6); }
    });
    await J.ev(() => document.querySelector('#palco .sai')?.click()); await J.anda(2.5);
    if (n < 3) { await J.ev(() => { if (!__capi.casas().palco) void __capi.casas().abre(); }); await J.ate(() => !!__capi.casas().palco && !document.querySelector('#cortina'), 10); await J.anda(0.6); }
  }
} };

exports.brinquedos = { faz: async (J) => {
  await J.vai('quarto');
  await J.cena('caixa de brinquedos', async () => { await J.clica('#b-brinquedos'); await J.anda(4); });
} };
