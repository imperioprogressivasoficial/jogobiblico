// as cenas que testes/trancos.cjs assiste: cada parte arruma o jogo, faz a coisa acontecer e deixa o gravador ver
const copa = require('./copa.cjs');
const ATOS = ['danca', 'gira', 'palmas', 'espreguica', 'boceja', 'coca', 'olha', 'comemora', 'abraca', 'forca', 'ruge'];
const FAZ = { pular: 'pular()', acenar: 'acenar()', negar: 'negar()', comer: 'comer()', orar: 'orar(2)', falar: 'falar(2.5)', carinho: 'acariciar()' };
const manda = (n) => (FAZ[n] ? `__capi.capi.${FAZ[n]}` : `__capi.capi.agir('${n}')`);

/** O que pode: movimento que é assim mesmo. [tipo, quem, cena, até que segundo] */
exports.PODE = [
  ['salto', /obra|peça/, /treina|treinar|sobe: (esteira|bici)|desce: (esteira|bici)/], // a lona da esteira e a paisagem da bicicleta dão a volta num desenho que se repete
  ['freada', /cabeca|topo|orelha/, /comemora|rodou/], // pés batendo no chão na volta de cada pulinho da comemoração (rodando ela também comemora)
  ['salto', /orelha/, /ruge/], // as orelhas sacodem no rugido
  ['some', /obra/, /castelo/], ['aparece', /obra/, /castelo/], // a torre nasce debaixo do balde e a areia dentro dele
  ['aparece', /./, /com um toque|^bebe$|esponja|chuveiro/, 0.2], // sai da bandeja debaixo do dedo, já do tamanho da figura
  ['câmera', /vista/, /filme/], ['aparece', /ela/, /filme/], // cortes do filme de abertura
  ['', /coberta/, /deita|acorda/], // a coberta abre e fecha rente ao colchão
  ['aparece', /5a1a1c/, /./], ['some', /5a1a1c/, /./], // a boca abre a partir de um risquinho, e fecha nele
  ['dura', /^ela$/, /maquiagem/], // na maquiagem ela fica parada de propósito, para a criança acertar
  ['', /peça Buffer/, /chaminés/], // o presente passa da mão para o ar no mesmo lugar, e entra na chaminé
  ['salto', /(tree|pine|bush|rock)|obra|colormap/, /corrida/], // a paisagem da estrada dá a volta lá longe, dentro da névoa
  ['aparece', /obra/, /corrida/], // sinal e poça nascem onde a névoa já fechou
  ['tremor', /^bicho/, /mascote|turma|ajuda/], // de vez em quando o mascote sacode o pelo, como cachorro molhado
  ['', /./, /: começa|entra andando/, 0.2], // aqui o teste entra no joguinho sem a cortina; no jogo de verdade ela está fechada
  ['some', /1b0f0c/, /./], ['aparece', /1b0f0c/, /./], // olho do passarinho e do mascote que pisca
];

/** Só ela, parada no meio da cozinha, sem o jogo mandar nela. */
const sozinha = async ({ ev, vai, anda }) => { await vai('cozinha'); await ev(() => { __capi.mexe.ocupado = true; }); await anda(1.5); };

exports.gestos = { faz: async (j) => {
  await sozinha(j);
  for (const n of [...ATOS, ...Object.keys(FAZ)]) await j.cena(n, async () => { await j.anda(0.4); await j.ev(manda(n)); await j.anda(5); }, () => j.anda(1));
  await j.cena('parada', () => j.anda(8), () => j.anda(1));
} };
/** Um gesto cortado no meio por outro, e dois toques seguidos. */
exports.corta = { faz: async (j) => {
  await sozinha(j);
  const n = [...ATOS, ...Object.keys(FAZ)];
  for (let i = 0; i < n.length; i++) for (const k of [5, 11]) {
    const [a, b] = [n[i], n[(i + k) % n.length]];
    await j.cena(`${a} > ${b}`, async () => { await j.ev(manda(a)); await j.anda(0.7); await j.ev(manda(b)); await j.anda(0.25); await j.ev(manda(b)); await j.anda(2.5); }, () => j.anda(2.5));
  }
} };

/* ---------- em casa ---------- */
const meio = async (j, q) => (/comida|ferramenta/.test(q) && await copa(j.p), j.ev)((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q);
/** Encosta o dedo, passa pelos pontos (em pontos da tela, com o tempo de cada trecho) e solta. */
const dedo = async (j, pts, solta = true) => {
  const m = j.p.mouse; await m.move(...pts[0]); await m.down(); await j.anda(0.1);
  let a = pts[0];
  for (const [x, y, s = 0.3] of pts.slice(1)) { const n = Math.max(1, Math.round(s * 30)); for (let i = 1; i <= n; i++) { await m.move(a[0] + ((x - a[0]) * i) / n, a[1] + ((y - a[1]) * i) / n); await j.anda(s / n); } a = [x, y]; }
  if (solta) await m.up();
};
const toque = async (j, x, y) => { await j.p.mouse.move(x, y); await j.p.mouse.down(); await j.p.mouse.up(); };
const ROSTO = [195, 400];
exports.cozinha = { faz: async (j) => {
  const { cena, anda, ev, vai, livre } = j;
  await vai('cozinha');
  await cena('entra andando', async () => { await ev(() => __capi.vai('cozinha')); await anda(2.4); });
  await cena('come com um toque', async () => { await j.clica('[data-comida=laranja]'); await toque(j, ...await meio(j, '[data-comida=laranja]')); await anda(5); }, livre);
  await cena('come arrastando', async () => { const a = await meio(j, '[data-comida=maca]'); await dedo(j, [a, [a[0], a[1] - 70, 0.3], [230, 500, 0.5], [195, 420, 0.4]]); await anda(4.5); }, livre);
  await cena('devolve a comida', async () => { const a = await meio(j, '[data-comida=maca]'); await dedo(j, [a, [a[0], a[1] - 70, 0.3], [330, 600, 0.4]]); await anda(1.5); }, livre);
  await cena('bebe', async () => { await j.poe({ sede: 30 }); await toque(j, ...await meio(j, '[data-comida=agua]')); await anda(5); }, livre);
  await cena('recusa (sem moeda)', async () => { await j.poe({ moedas: 0, despensa: {} }); await toque(j, ...await meio(j, '[data-comida=maca]')); await anda(2); await j.poe({ moedas: 400 }); }, livre);
  await cena('carinho com o dedo', async () => { await dedo(j, [[170, 420], [230, 420, 0.4], [160, 430, 0.4], [230, 410, 0.4], [165, 420, 0.4]]); await anda(2); }, livre);
  await cena('um toque', async () => { await toque(j, ...ROSTO); await anda(2.2); }, livre);
  await cena('dois toques seguidos', async () => { await toque(j, ...ROSTO); await anda(0.3); await toque(j, ...ROSTO); await anda(0.35); await toque(j, ...ROSTO); await anda(2.2); }, livre);
  await cena('rodou com o dedo: uma volta', async () => { await ev(() => { __capi.mexe.rodopia(1, 1); }); await anda(3.5); }, livre);
  await cena('rodou três voltas e ficou tonta', async () => { await ev(() => { __capi.mexe.rodopia(3, -1); }); await anda(8); }, livre);
  await cena('bateram na cabeça: cai e levanta', async () => { await ev(() => { void __capi.mexe.tonteia(); }); await anda(11); }, livre);
  await cena('geladeira', async () => { await ev(() => { void __capi.mexe.geladeira(); }); await anda(2.4); await ev(() => document.querySelector('#geladeira .vaga').click()); await anda(5); }, livre);
  await cena('torradeira, fogão e passarinho', async () => { await ev(() => { const m = __capi.mexe, a = (n) => m.coisas.get('cozinha').find((c) => c.o.children[0]?.name === n)?.acao(); a('toaster'); a('kitchenstove'); a('c_laranja'); m.visita(__capi.cenarios.cozinha.grupo.getObjectByName('vidro'), 'cozinha'); }); await anda(7); }, livre);
  await cena('vira a vista com o dedo', async () => { await dedo(j, [[330, 200], [120, 200, 0.4]]); await anda(1.2); await dedo(j, [[60, 200], [300, 200, 0.4]]); await anda(1.2); }, livre);
  await cena('come e troca de lugar', async () => { await toque(j, ...await meio(j, '[data-comida=laranja]')); await anda(1.4); await ev(() => __capi.vai('quintal')); await anda(2.5); }, livre);
  await vai('cozinha');
  await cena('dança e toque', async () => { await ev(() => __capi.capi.agir('danca')); await anda(1.2); await toque(j, ...ROSTO); await anda(4); }, livre);
  await cena('emoções', async () => { for (const q of ['medo', 'raiva', 'tristeza', '']) { await ev((q) => { __capi.capi.sente = q; }, q); await anda(2); } }, livre);
  await cena('com fome e triste', async () => { await j.poe({ fome: 5 }); await anda(5); await j.poe({ fome: 60 }); await anda(2); }, livre);
} };
exports.banho = { estado: { banho: 20 }, faz: async (j) => {
  const { cena, anda, ev, vai, livre } = j;
  await cena('pula na tina', async () => { await ev(() => __capi.vai('banho')); await anda(2); });
  const zig = []; for (let i = 0; i < 14; i++) zig.push([150 + (i % 2) * 90, 380 + (i % 5) * 34, 0.45]);
  await cena('esponja e espuma', async () => { const a = await meio(j, '[data-ferramenta=esponja]'); await dedo(j, [a, [195, 420, 0.4], ...zig]); await anda(1); });
  await cena('chuveiro', async () => { const a = await meio(j, '[data-ferramenta=ducha]'); await dedo(j, [a, [195, 260, 0.4], ...Array.from({ length: 16 }, (_, i) => [150 + (i % 3) * 45, 250, 0.5])]); await anda(4); });
  await cena('escova os dentes', async () => { await j.clica('#b-escovar'); await anda(1.6); const b = await ev(() => { const v = __capi.capi.pontoBoca(__capi.capi.raiz.position.clone()).project(__capi.cam); return [(v.x + 1) * 195, (1 - v.y) * 422]; }); const pts = [[b[0] + 60, b[1] + 60]]; for (let i = 0; i < 22; i++) pts.push([b[0] + (i % 2 ? 30 : -30), b[1] + (i % 3) * 4, 0.28]); await dedo(j, pts); await anda(1); await ev(() => { document.querySelector('#dentes button')?.click(); }); await anda(6); }, async () => { await livre(); });
  await cena('sai no meio do banho', async () => { await ev(() => __capi.vai('quarto')); await anda(2.4); }, livre);
} };
exports.quarto = { estado: { sono: 40 }, faz: async (j) => {
  const { cena, anda, ev, vai, livre } = j;
  await vai('quarto');
  await cena('ora no pé da cama', async () => { await j.clica('#b-orar'); await j.ate(() => document.querySelector('#b-amem'), 14); await anda(1); await ev(() => document.querySelector('#b-amem')?.click()); await anda(4); await ev(() => document.querySelector('#janela.on .fechar, #janela.on #b-chega')?.click()); await anda(1); }, livre);
  await cena('deita e dorme', async () => { await j.clica('#b-dormir'); await anda(0.6); await ev(() => document.querySelector('#conselho [data-e=outro]')?.click()); await anda(9); }, livre);
  await cena('acorda', async () => { await j.clica('#b-dormir'); await anda(6.5); });
  await cena('urso, abajur e livro', async () => { await ev(() => { const m = __capi.mexe; m.coisas.get('quarto').find((c) => c.o.children[0]?.name === 'bear')?.acao(); m.abajur(); m.leitura(); }); await anda(7); }, livre);
  await cena('maquiagem', async () => { await j.clica('#b-maquia'); await anda(2.2); await dedo(j, [[160, 380], [220, 390, 0.5], [170, 400, 0.4]]); await anda(1); await ev(() => __capi.camarim.fecha()); await anda(2); }, livre);
  await cena('troca de roupa', async () => { await ev(() => { __capi.e.usa.cabeca = 'coroa'; __capi.e.usa.corpo = 'listras'; __capi.veste(); }); await anda(1.5); await ev(() => { __capi.e.usa = { cabeca: '', corpo: '', rosto: '' }; __capi.veste(); }); await anda(1); }, livre);
  await cena('loja de roupas', async () => { await j.clica('#b-loja'); await anda(2.5); await ev(() => document.querySelector('[data-aba=corpo]')?.click()); await anda(1.5); await ev(() => document.querySelector('[data-roupa=listras]')?.click()); await anda(1.5); await ev(() => document.querySelector('#janela .fechar')?.click()); await anda(2); }, livre);
} };
exports.quintal = { faz: async (j) => {
  const { cena, anda, ev, vai, livre } = j;
  await vai('quintal'); await livre();
  await cena('amigos parados', () => anda(8));
  await cena('bebe no laguinho', async () => { await j.poe({ sede: 30 }); await j.clica('#b-beber'); await anda(9); }, livre);
  await cena('árvore, arbusto e peixe', async () => { await ev(() => { const m = __capi.mexe, l = m.coisas.get('quintal'); l.find((c) => /tree|twisted|pine/.test(c.o.children[0]?.name))?.acao(); l.find((c) => /bush/.test(c.o.children[0]?.name))?.acao(); __capi.e.sede = 100; m.pesca(); }); await anda(6); }, livre);
  await cena('amigos fazem gestos', async () => { await ev(() => __capi.amigos.forEach((a, i) => a.agir(['danca', 'palmas', 'gira', 'comemora'][i % 4]))); await anda(5.5); }, livre);
  await cena('toca num amigo', async () => { const q = await ev(() => { const a = __capi.amigos[0], v = a.raiz.position.clone(); v.y = 1.3 * a.raiz.scale.y; v.project(__capi.cam); return [(v.x + 1) * 195, (1 - v.y) * 422]; }); await toque(j, ...q); await anda(0.4); await toque(j, ...q); await anda(3); }, livre);
} };

/* ---------- na rua ---------- */
const naRua = async (j) => { await j.vai('vila'); await j.livre(); };
exports.rua = { faz: async (j) => {
  const { cena, anda, ev, livre } = j;
  await naRua(j);
  await cena('gente passeando', () => anda(12));
  await cena('anda até o mercado', async () => { await ev(() => __capi.rua().segue('mercado')); await anda(5); });
  await naRua(j);
  await cena('viaja para o bairro do lado', async () => { await j.clica('#placas .rumo.dir'); await anda(7); });
  for (const v of ['bicicleta', 'moto', 'carro']) {
    await naRua(j);
    await cena(`vai de ${v}`, async () => { await ev(() => __capi.rua().segue('escola')); await anda(4.5); }, () => ev((v) => { __capi.e.garagem = ['bicicleta', 'moto', 'carro', 'van', 'carrao', 'corrida']; __capi.e.veiculo = v; __capi.vai('vila'); }, v).then(() => anda(1)));
    await naRua(j);
    await cena(`viaja de ${v}`, async () => { await j.clica('#placas .rumo.esq'); await anda(6); });
  }
  await ev(() => { __capi.e.veiculo = ''; });
  await naRua(j);
  await cena('toca em quem passa', async () => { for (let i = 0; i < 3; i++) { await ev(() => { const g = __capi.povo(); window.__q = g; }); await toque(j, 100 + i * 80, 520); await anda(1.5); } });
} };

/* ---------- parque, praia e academia ---------- */
const impulsos = (j, onde, s, bom = 0.85) => j.ev(([o, s, bom]) => { let calma = 0; return __T.anda(s, () => { const g = o === 'parque' ? __capi.parque().brincando : __capi.academia().agora; if (g && calma-- < 0 && g.hora() > bom) { document.querySelector('#b-impulso')?.click(); calma = 8; } return false; }); }, [onde, s, bom]);
exports.parque = { faz: async (j) => {
  const { cena, anda, ev } = j;
  await j.vai('parque');
  await cena('anda e espera', () => anda(5));
  for (const id of ['gangorra', 'balanco', 'escorregador', 'roda']) {
    await cena(`sobe: ${id}`, async () => { await j.clica(`[data-brinquedo=${id}]`); await j.ate(() => __capi.parque().brincando?.ativo, 25); await anda(0.8); }, async () => { await j.ate(() => !__capi.parque().brincando && !__capi.mexe.ocupado, 12); await anda(1); });
    await cena(`brinca: ${id}`, () => impulsos(j, 'parque', 16));
    if (id === 'balanco') await cena('balanço: troca', async () => { await j.clica('#b-troca'); await impulsos(j, 'parque', 12); });
    await cena(`desce: ${id}`, async () => { await j.clica('#b-desce'); await anda(7); });
  }
  await cena('troca de lugar no meio', async () => { await j.clica('[data-brinquedo=gangorra]'); await anda(4); await ev(() => __capi.vai('cozinha')); await anda(2.4); });
} };
exports.academia = { faz: async (j) => {
  const { cena, anda, ev } = j;
  await j.vai('academia');
  for (const id of ['esteira', 'bici', 'peso']) {
    await cena(`sobe: ${id}`, async () => { await j.clica(`[data-treino=${id}]`); await j.ate(() => __capi.academia().agora?.ativo, 25); await anda(0.8); }, async () => { await j.ate(() => !__capi.academia().agora && !__capi.mexe.ocupado, 12); await anda(1); });
    await cena(`treina: ${id}`, () => impulsos(j, 'academia', 14));
    await cena(`para de treinar: ${id}`, () => anda(6));
    await cena(`desce: ${id}`, async () => { await j.clica('#b-desce'); await anda(7); });
  }
  await cena('bebe água', async () => { await j.poe({ sede: 30 }); await j.clica('#b-agua'); await anda(8); });
  await cena('troca de lugar no meio', async () => { await j.clica('[data-treino=bici]'); await anda(4); await ev(() => __capi.vai('cozinha')); await anda(2.4); });
} };
const APERTA = () => { window.aperta ??= () => document.querySelector('#b-impulso')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 195, clientY: 500 })); window.solta ??= () => dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); };
exports.praia = { faz: async (j) => {
  const { cena, anda, ev } = j;
  await j.vai('praia'); await ev(APERTA);
  await cena('espera na areia', () => anda(6));
  const sai = async () => { await ev(() => document.querySelector('#b-desce')?.click()); await j.ate(() => !__capi.praia().brincando && !document.querySelector('#cortina'), 14); await anda(1.5); };
  const JOGA = {
    castelo: () => ev(async () => { const P = __capi.praia(); for (let i = 0; i < 24 && !P.fim; i++) { const e = document.querySelectorAll('.praia [data-escolha]'); if (e.length) e[i % e.length].click(); else aperta(); await __T.anda(0.7); } }),
    conchas: () => ev(() => { const P = __capi.praia(); let k = 0; return __T.anda(22, () => { const c = P.brincando?.pecas?.find((x) => x.e === 2); if (c && k++ % 12 === 0) { const t = P.brincando.naTela(c.o.position); document.querySelector('#tela').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: t.x + 15, clientY: t.y - 10 })); } return !!P.fim; }); }),
    ondas: () => ev(() => { const P = __capi.praia(); return __T.anda(22, () => { if (P.brincando?.hora() > 0.9) aperta(); return !!P.fim; }); }),
    protetor: () => ev(async () => { const P = __capi.praia(); for (let i = 0; i < 40 && !P.fim; i++) { aperta(); await __T.anda(0.6); } }),
  };
  for (const id of ['castelo', 'conchas', 'ondas', 'protetor']) {
    await cena(`começa: ${id}`, async () => { await j.clica(`#bandeja [data-jogo=${id}]`); await j.ate(() => __capi.praia().brincando && !document.querySelector('#cortina'), 15); await anda(1.5); });
    await cena(`brinca: ${id}`, JOGA[id]);
    await cena(`sai: ${id}`, sai);
  }
  await cena('surfe: protetor e colete', async () => { await j.clica('#bandeja [data-jogo=surfe]'); await j.ate(() => document.querySelector('.praia [data-escolha=protetor]'), 15); await anda(1); await ev(() => document.querySelector('.praia [data-escolha=protetor]').click()); await anda(3); await ev(() => document.querySelector('.praia [data-escolha=colete]')?.click()); await j.ate(() => document.querySelector('.praia [data-escolha=pequena]'), 15); await anda(1.5); });
  await cena('surfe: cai para os dois lados e volta', () => ev(() => { document.querySelector('[data-escolha=media]')?.click(); const P = __capi.praia(); let q = 0; return __T.anda(40, () => { const g = P.brincando; if (P.fim || !g || (g.quedas > 2 && g.fase === 'surfa' && g.t > 0.6)) return true; if (q++ % 9) return false; if (g.fase === 'rema' && g.hora() > 0.5) aperta(); if (g.fase === 'surfa') { if (g.t > 2 && g.quedas < 3) g.pende = g.quedas % 2 ? -1.2 : 1.2; else document.querySelector('.praia .pr-vai')?.click(); } return false; }); }));
  await cena('surfe: rema, fica em pé e desliza', () => ev(() => { document.querySelector('[data-escolha=media]')?.click(); const P = __capi.praia(); let q = 0; return __T.anda(45, () => { const g = P.brincando; if (P.fim || !g) return true; if (q++ % 9) return false; if (g.fase === 'rema' && g.hora() > 0.5) aperta(); if (g.fase === 'surfa') document.querySelector('.praia .pr-vai')?.click(); return false; }); }));
  await cena('surfe: sem tocar, perde a onda', () => anda(25));
  await cena('sai: surfe', sai);
} };

/* ---------- lugares da cidade ---------- */
exports.lugares = { faz: async (j) => {
  const { cena, anda, ev } = j;
  const fecha = () => ev(() => document.querySelector('#janela.on .fechar')?.click()).then(() => anda(1));
  for (const l of ['igreja', 'escola', 'mercado', 'atelie']) {
    await cena(`entra: ${l}`, async () => { await ev((l) => __capi.vai(l), l); await anda(6); });
  }
  await j.vai('igreja'); await j.livre();
  await cena('igreja: ora', async () => { await j.clica('#b-orar'); await j.ate(() => document.querySelector('#b-amem'), 14); await anda(1); await ev(() => document.querySelector('#b-amem')?.click()); await anda(3); });
  await fecha();
  await cena('igreja: canta', async () => { await ev(() => { __capi.capi.agir('danca'); __capi.amigos.forEach((a) => a.agir('danca')); }); await anda(5); });
  await j.vai('atelie');
  await cena('ateliê: cria', async () => { await j.clica('#b-criar'); await anda(3); await ev(() => document.querySelector('#janela [data-peca], .atelie button')?.click()); await anda(3); });
  await ev(() => __capi.vai('shopping')); await anda(3);
  await cena('shopping: anda pelo corredor', async () => { await j.clica('#corredor .rumo.dir'); await anda(4); await j.clica('#corredor .rumo.dir'); await anda(4); });
  await cena('shopping: volta depressa', async () => { await j.clica('#corredor .rumo.esq'); await anda(4); await j.clica('#corredor .rumo.esq'); await anda(4); });
  await cena('shopping: entra na loja', async () => { await ev(() => document.querySelector('#bandeja [data-loja=sorvete]').click()); await j.ate(() => __capi.compras().dentro === 'sorvete' && !document.querySelector('#cortina'), 15); await anda(4); });
} };

/* ---------- bichos: amigos que pedem ajuda, histórias e o mascote ---------- */
/** Os bichinhos que seguem ela: na casa, na rua e de carona. */
exports.turma = { estado: { mascote: { lista: ['cachorrinho', 'gatinho', 'patinho', 'coelhinho'].map((tipo, i) => ({ tipo, nome: `Bibi${i}`, fome: 90, banho: 90, carinho: 90, sono: 90, xp: 12 })), com: 0, visto: Date.now(), junto: ['cachorrinho', 'gatinho', 'patinho'] } }, faz: async (j) => {
  const { cena, anda, ev, vai } = j;
  const chegam = async () => { await j.ate(() => __capi.pet()?.turma?.lista.length > 1, 30); await anda(2); };
  await vai('quintal'); await chegam();
  await cena('turma no quintal', () => anda(12));
  await naRua(j); await chegam();
  await cena('turma vai ao bairro do lado', async () => { await j.clica('#placas .rumo.dir'); await anda(9); });
  await cena('turma vai até o prédio', async () => { await ev(() => __capi.rua().segue('mercado')); await anda(5); }, () => naRua(j));
  await cena('turma na carretinha', async () => { await j.clica('#placas .rumo.esq'); await anda(7); }, () => ev(() => { __capi.e.garagem = ['bicicleta']; __capi.e.veiculo = 'bicicleta'; __capi.vai('vila'); }).then(() => anda(2)));
  await ev(() => { __capi.e.veiculo = ''; });
  await cena('loja de roupas pela rua', async () => { await ev(() => __capi.rua().segue('roupas')); await anda(9); }, () => naRua(j));
} };
exports.bichos = { estado: { mascote: { lista: [{ tipo: 'gatinho', nome: 'Mingau', fome: 30, banho: 30, carinho: 30, sono: 40, xp: 11 }], com: 0, visto: Date.now() } }, faz: async (j) => {
  const { cena, anda, ev, vai } = j;
  await vai('cozinha');
  await cena('mascote perto dela', () => anda(12));
  await vai('quintal');
  await cena('mascote no quintal', () => anda(10));
  await cena('cuida do mascote', async () => { await ev(() => document.querySelector('#quer-pet, #lado [data-pet], #b-pet')?.click()); await anda(4); for (const q of ['[data-cuida]', '[data-pet-faz]', '.pet button']) await ev((q) => document.querySelector(q)?.click(), q); await anda(5); });
  await vai('cozinha');
  await cena('amigo chega e pede ajuda', async () => { await ev(() => __capi.ajuda().chega()); await anda(8); });
  for (const q of ['ovelhas', 'jumento', 'leao', 'corrida']) await cena(`ajuda: ${q}`, async () => {
    const foi = await ev((q) => { const a = __capi.ajuda(); const f = a.comeca ?? a.joga; if (!f) return false; f.call(a, q); return true; }, q); if (!foi) return;
    await j.ate(() => __capi.ajuda().ativa && !document.querySelector('#cortina'), 15); await anda(18);
  }, async () => { await ev(() => { __capi.ajuda().sai?.(); __capi.vai('cozinha'); }); await anda(2); });
} };

/* ---------- joguinhos ---------- */
const joguinho = (j, id, s, f) => j.ev(async ([id, s, f]) => {
  const g = eval(`(${f})`); window.onde = (x, z) => { const v = __capi.capi.raiz.position.clone().set(x, 0, z).project(__capi.cam); return [(v.x + 1) * 195, (1 - v.y) * 422]; };
  let calma = 0; const t = document.querySelector('#tela');
  const ev = (n, [x, y]) => t.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerId: 1, clientX: x, clientY: y }));
  return __T.anda(s, () => { const J = __capi.jogo(); if (!J || __capi.brinca().palco()?.acabou) return true; const q = calma-- < 0 && g(J); if (q) { ev('pointerdown', q); ev('pointerup', q); calma = 7; } return false; });
}, [id, s, String(f)]);
exports.jogos = { estado: { xp: 5000, sono: 90, fome: 90, banho: 90 }, faz: async (j) => {
  const { cena, anda, ev } = j;
  await j.vai('quintal');
  const abre = (id) => async () => { await ev(([id]) => { __capi.brinca().direto(id, 1, 2); }, [id]); await j.ate(() => __capi.jogo() && !document.querySelector('#cortina'), 15); await anda(3); };
  const sai = async () => { await anda(5); await ev(() => document.querySelector('#b-sair:not([hidden]), #b-chega')?.click()); await anda(1); await ev(() => { document.querySelector('#b-chega')?.click(); document.querySelector('#janela.on .fechar')?.click(); }); await anda(1); await ev(() => document.querySelector('#janela.on .fechar')?.click()); await j.ate(() => !__capi.jogo(), 10); await anda(1); };
  await cena('laranjas: começa', abre('laranjas'));
  await cena('laranjas: pega', () => ev(() => __T.anda(35, () => { const J = __capi.jogo(); if (!J || __capi.brinca().palco().acabou) return true; const a = J.itens.filter((q) => q.tipo !== 'cacto' && q.estado === 'cai').sort((a, b) => a.o.position.y - b.o.position.y)[0]; if (a) J.x = a.o.position.x; return false; })));
  await cena('laranjas: fim', () => anda(4)); await sai();
  await cena('corda: começa', abre('corda'));
  await cena('corda: tropeça e pula', () => joguinho(j, 'corda', 30, (J) => J.tropecos && J.estado === 'gira' && !J.pisou && !J.ela.pulando && J.falta < 0.45 && J.falta > 0.2 && [195, 420]));
  await cena('corda: fim', () => anda(4)); await sai();
  await cena('amarelinha: começa', abre('amarelinha'));
  await cena('amarelinha: joga e pula', () => joguinho(j, 'amarelinha', 60, (J) => { if (J.estado === 'mira' && J.t > 0.4) return onde(0, 0); if (J.estado === 'pula' && !J.ela.pulando && !J.voo) { if (J.temQuePegar) return onde(J.dela.x, J.dela.z); const q = J.lugar(J.proxima); return onde(q.x, q.z); } return null; }));
  await cena('amarelinha: fim', () => anda(4)); await sai();
  await cena('varetas: começa', abre('varetas'));
  await cena('varetas: pega', () => ev(() => { let c = 0; return __T.anda(40, () => { const J = __capi.jogo(); if (!J || __capi.brinca().palco().acabou) return true; if (J.estado === 'escolhe' && c++ > 12) { c = 0; const v = J.vs.find((v) => !v.fora && J.solta(v)); if (v) J.escolhe(v); } return false; }); }));
  await cena('varetas: fim', () => anda(4)); await sai();
} };

/** Motorista Legal, Presentes do Noel e Chaminés, com os robôs de jogos.cjs. */
exports.novos = { estado: { xp: 5000, sono: 90, fome: 90, banho: 90 }, faz: async (j) => {
  const { cena, anda, ev } = j;
  const abre = async (id) => { await ev((id) => { __capi.brinca().direto(id, 1, 2); }, id); await j.ate(() => __capi.jogo() && !document.querySelector('#cortina'), 15); await anda(1.5); };
  await j.vai('quintal');
  await cena('corrida: dirige', () => ev(() => __T.anda(22, () => { const J = __capi.jogo(); if (!J || __capi.brinca().palco().acabou) return true; const f = J.coisas.find((c) => !c.pegou && (c.tipo === 'laranja' || c.tipo === 'estrela') && c.s > J.s - 0.1); if (f) J.alvo = f.x; const q = J.agora(); if (q && q.fase === 'vermelho' && !q.freou) { J.pisa(true); J.pisa(false); } return false; })), () => abre('corrida'));
  await cena('encaixa: empilha', () => ev(() => { let v = 0, q = null, g = 0, x = 0; return __T.anda(18, () => { const J = __capi.jogo(); if (!J || __capi.brinca().palco().acabou) return true; if (J.estado !== 'cai' || J.solta || ++v % 5) return false; if (q !== J.peca) { const m = J.melhor(J.peca.f); q = J.peca; g = m.giros; x = m.x; } if (g > 0) { g--; J.manda('gira'); } else J.manda(J.peca.x < x ? 'dir' : J.peca.x > x ? 'esq' : 'cai'); return false; }); }), () => abre('encaixa'));
  await cena('chaminés: entrega', () => ev(() => __T.anda(20, () => { const J = __capi.jogo(); if (!J || __capi.brinca().palco().acabou) return true; if (J.estado === 'voa' && J.gesto < 0 && J.falta < 0.05) J.joga(); return false; })), () => abre('chamines'));
} };

/* ---------- filme de abertura ---------- */
exports.abertura = { faz: async (j) => {
  await j.cena('filme de abertura', async () => { await j.ev(() => document.querySelector('#janela button, body')?.click()); await j.anda(18); });
} };

/* ---------- o que pesa só na primeira vez ---------- */
exports.tempo = { estado: { banho: 20, sono: 40, xp: 5000 }, faz: async (j) => {
  const { cena, anda, ev, vai, livre } = j;
  await vai('cozinha');
  await cena('come', async () => { await toque(j, ...await meio(j, '[data-comida=laranja]')); await anda(5); }, livre);
  await cena('come outra coisa', async () => { await toque(j, ...await meio(j, '[data-comida=maca]')); await anda(5); }, livre);
  await cena('bebe', async () => { await toque(j, ...await meio(j, '[data-comida=agua]')); await anda(5); }, async () => { await livre(); await j.poe({ sede: 30 }); });
  await cena('bateram na cabeça', async () => { await ev(() => { void __capi.mexe.tonteia(); }); await anda(9); }, livre);
  await cena('geladeira', async () => { await ev(() => { void __capi.mexe.geladeira(); }); await anda(2.4); await ev(() => document.querySelector('#geladeira .fechar').click()); await anda(3); }, livre);
  await cena('corações e brilhos', async () => { await toque(j, ...ROSTO); await anda(2); }, livre);
  await cena('emoções', async () => { for (const q of ['medo', 'raiva', 'tristeza', '']) { await ev((q) => { __capi.capi.sente = q; }, q); await anda(1); } }, livre);
  await cena('esponja', async () => { const a = await meio(j, '[data-ferramenta=esponja]'); await dedo(j, [a, [195, 420, 0.4], [150, 380, 0.4], [240, 420, 0.4], [150, 460, 0.4]]); await anda(1); }, async () => { await vai('banho'); await anda(1); });
  await cena('chuveiro', async () => { const a = await meio(j, '[data-ferramenta=ducha]'); await dedo(j, [a, [195, 260, 0.4], [160, 250, 0.5], [230, 250, 0.5]]); await anda(2); });
  await cena('escova os dentes', async () => { await j.clica('#b-escovar'); await anda(4); await ev(() => document.querySelector('#b-escovar, .fechar')?.click()); await anda(3); });
  await cena('ora', async () => { await j.clica('#b-orar'); await j.ate(() => document.querySelector('#b-amem'), 14); await anda(1); await ev(() => document.querySelector('#b-amem')?.click()); await anda(4); await ev(() => document.querySelector('#janela.on .fechar')?.click()); await anda(1); }, async () => { await vai('quarto'); await livre(); });
  await cena('dorme e acorda', async () => { await j.clica('#b-dormir'); await anda(0.6); await ev(() => document.querySelector('#conselho [data-e=outro]')?.click()); await anda(9); await j.clica('#b-dormir'); await anda(6.5); }, async () => { await vai('quarto'); await livre(); });
  await cena('maquiagem', async () => { await j.clica('#b-maquia'); await anda(2.2); await dedo(j, [[160, 380], [220, 390, 0.5], [170, 400, 0.4]]); await anda(1); await ev(() => __capi.camarim.fecha()); await anda(2); }, async () => { await vai('quarto'); await livre(); });
  await cena('troca de roupa', async () => { await ev(() => { __capi.e.usa.cabeca = 'coroa'; __capi.e.usa.corpo = 'listras'; __capi.veste(); }); await anda(1.5); await ev(() => { __capi.e.usa = { cabeca: '', corpo: '', rosto: '' }; __capi.veste(); }); await anda(1); }, livre);
  await cena('laguinho', async () => { await j.poe({ sede: 30 }); await j.clica('#b-beber'); await anda(8); }, async () => { await vai('quintal'); await livre(); });
  await cena('rua: anda até a escola', async () => { await ev(() => __capi.rua().segue('escola')); await anda(4); }, async () => { await vai('vila'); await livre(); });
  await cena('rua: bairro do lado', async () => { await j.clica('#placas .rumo.dir'); await anda(6); }, async () => { await vai('vila'); await livre(); });
  for (const id of ['gangorra', 'balanco', 'escorregador', 'roda']) await cena(`parque: ${id}`, async () => { await j.clica(`[data-brinquedo=${id}]`); await j.ate(() => __capi.parque().brincando?.ativo, 25); await impulsos(j, 'parque', 6); await j.clica('#b-desce'); await anda(6); }, async () => { await vai('parque'); await livre(); });
  for (const id of ['esteira', 'bici', 'peso']) await cena(`academia: ${id}`, async () => { await j.clica(`[data-treino=${id}]`); await j.ate(() => __capi.academia().agora?.ativo, 25); await impulsos(j, 'academia', 6); await j.clica('#b-desce'); await anda(6); }, async () => { await vai('academia'); await livre(); });
  await vai('praia'); await ev(APERTA);
  for (const id of ['castelo', 'conchas', 'ondas', 'protetor']) await cena(`praia: ${id}`, async () => { await j.clica(`#bandeja [data-jogo=${id}]`); await j.ate(() => __capi.praia().brincando && !document.querySelector('#cortina'), 15); await anda(1); await ev(() => __T.anda(9, () => { if ((window.__n = (window.__n ?? 0) + 1) % 15 === 0) aperta(); return false; })); await ev(() => document.querySelector('#b-desce')?.click()); await j.ate(() => !__capi.praia().brincando && !document.querySelector('#cortina'), 14); await anda(1); });
} };
