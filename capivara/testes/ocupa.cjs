// CAMPO DE OCUPAÇÃO: assiste ao jogo quadro a quadro (30 por segundo, relógio de mentira) e mede quantos centímetros o corpo dela, dos amigos,
// dos moradores e dos bichos entra em móveis, objetos e uns nos outros, com os pontos de verdade da pele já dobrada pelos ossos (testes/ocupa-medidor.cjs).
// uso: PORTA=4396 node testes/ocupa.cjs <parte ou grupo> [idade 0 bebê | 1 jovem | 2 adulta]
//   grupos (cada um em menos de uns 4 minutos): casa rua parque praia academia lugares turma bichos jogos novos gestos roca negocio obra fe fe2 passeio
//   partes: as de testes/trancos-cenas.cjs (cozinha, banho, quarto, quintal, rua, parque...) e as de testes/ocupa-cenas.cjs
//   PESO=1 mede com ela gordinha; SO=trecho roda só as cenas com esse nome; FOTOS=pasta guarda a foto do pior quadro de cada par
//   TUDO=1 mostra também o que é contato esperado; JSONL=arquivo guarda os números; CAMPO=360x640 (padrão) muda o tamanho da tela
// Cada linha: nota (pontos da tela que entraram × quanto disso a câmera enxerga), cm, quantos quadros, quem × em quê e onde.
// Falha quando um par passa do limite (mais de 12 cm e nota 9 em 3 quadros ou mais, ou nota 18 em 2 quadros) sem ser contato esperado.
const fs = require('fs');
const { chromium } = require('playwright');
const { dentro } = require('./trancos.cjs');
const medidor = require('./ocupa-medidor.cjs');
const cenas = { ...require('./trancos-cenas.cjs'), ...require('./ocupa-cenas.cjs'), ...(process.env.CENAS ? require(process.env.CENAS) : {}) };
const GRUPOS = { casa: ['cozinha', 'banho', 'quarto', 'quintal'], gestos: ['gestos', 'corta'], roca: ['horta', 'medico', 'barraca'], passeio: ['viagem', 'lua'] };
const [LIMITE, NOTA, GRITA, QUADROS] = [12, 9, 18, 3];

/** Contato esperado: [o que é ("cena|quem|parte|em quê"), até quantos cm, motivo]. */
const PODE = require('./ocupa-pode.cjs');

const [, , pedido = 'casa', idade = '2'] = process.argv;
const { FOTOS } = process.env, peso = +(process.env.PESO || 0), nv = +idade, [LARGO, ALTO] = (process.env.CAMPO || '360x640').split('x').map(Number);
const XP = [40, 900, 14000];
let falhas = 0, vistos = 0;
const falha = (...t) => { falhas++; console.log('FALHOU', ...t); };

async function roda(b, parte) {
  const p = await b.newPage({ viewport: { width: LARGO, height: ALTO } }), todos = [];
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => falha('erro na página:', e.message.slice(0, 300)));
  await p.addInitScript(dentro);
  const e0 = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 4000, regua: 2, fome: 60, sede: 60, banho: 80, alegria: 66, sono: 70, tem: [], idade: nv, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, ...cenas[parte].estado, xp: +(process.env.XP || cenas[parte].estado?.xpDe?.[nv] || XP[nv]), peso };
  await p.addInitScript((s) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', JSON.stringify([{ id: 'a', jogador: 'Ana', nascimento: ['5a', '8a', '10a'][s.idade] }])); localStorage.setItem('capivara.v1.a', JSON.stringify({ usa: { cabeca: '', corpo: '', rosto: '' }, recorde: 0, som: true, ...s, quando: Date.now() })); }, e0);
  await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&tempo=limpo&horas=9${cenas[parte].url ?? ''}${parte === 'abertura' ? '&filme' : ''}`);
  await p.waitForFunction(() => document.body.classList.contains('pronto'));
  await p.evaluate(() => __capi.desenha(false));
  if (parte !== 'abertura') {
    await p.evaluate(() => document.querySelector('#b-jogar-ja').click());
    await p.waitForSelector('[data-p]');
    await p.waitForFunction(() => !document.querySelector('#cortina'));
    await p.evaluate(() => document.querySelector('[data-p]').click());
    await p.waitForTimeout(400);
    await p.waitForFunction(() => !document.querySelector('#cortina') && !document.body.classList.contains('comecando'));
  }
  await p.evaluate(medidor);
  await p.evaluate(([foto, cada, lim, peso]) => {
    __T.prende(); __T.ritmo = 'liso';
    const O = __O; O.T = () => __T.agora; O.relogio = () => 0; O.foto = foto; O.cada = cada; O.limite = lim;
    const q = __T.quadro; __T.quadro = async (dt) => { if (peso) __capi.e.peso = peso; await q(dt); O.quadro(); };
  }, [FOTOS ? 2 : 0, +(process.env.CADA || 2), 0.05, peso]);
  const J = {
    p, idade: nv, ev: (f, a) => p.evaluate(f, a),
    anda: (s) => p.evaluate((s) => __T.anda(s), s),
    clica: (q) => p.evaluate((q) => { const x = document.querySelector(q); if (!x) throw new Error(`não achei ${q}`); x.click(); }, q),
    ate: (f, s = 20, a) => p.evaluate(([f, s, a]) => { const g = eval(`(${f})`); return __T.espera(() => g(a), s); }, [String(f), s, a]),
    vai: async (l) => { await p.evaluate((l) => __capi.vai(l), l); await J.anda(2.4); },
    poe: (v) => p.evaluate((v) => { Object.assign(__capi.e, v); }, v),
    livre: () => J.ate(() => !__capi.mexe.ocupado && !__capi.capi.agindo && !__capi.capi.ocupada && !document.querySelector('#cortina'), 14),
  };
  const cena = async (nome, faz, antes) => {
    if (process.env.SO && !nome.includes(process.env.SO)) return;
    await p.evaluate((n) => { let s = 7; for (const c of n) s = (s * 31 + c.charCodeAt(0)) | 0; __T.semeia(s); }, nome);
    const t0 = Date.now(); let erro = '';
    try { if (antes) await antes(); await p.evaluate((n) => __O.comeca(n), nome); await J.anda(0.1); await faz(); } catch (e) { erro = e.message.slice(0, 200); }
    const r = await p.evaluate(() => __O.acaba());
    if (erro) falha(`a cena "${nome}" quebrou:`, erro);
    console.log(`== ${parte}: ${nome} (${r.n} quadros, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    r.l.forEach((x, i) => {
      const chave = `${nome}|${x.bicho}|${x.parte}|${x.quem}`, pode = PODE.find(([q, cm, , gorda]) => q.test(chave) && x.cm <= cm && (!gorda || peso > 0));
      const passou = !pode && ((x.cm > LIMITE && x.nota >= NOTA && x.quadros >= QUADROS) || (x.nota >= GRITA && x.cm > LIMITE / 2 && x.quadros > 1));
      if (!pode) vistos++;
      if (passou || (x.nota >= 5 && !pode) || (process.env.TUDO && x.nota >= 3)) {
        if (passou) falhas++;
        console.log(`${passou ? 'FALHOU' : pode ? '  pode' : '      '} ${String(x.nota).padStart(5)} nota ${String(x.cm).padStart(5)} cm ${x.quadros} q aos ${x.t} s | ${x.bicho} ${x.parte} × ${x.quem} @${x.onde} tela ${x.tela}${pode ? ` (${pode[2]})` : ''}`);
      }
      if (x.img) fs.writeFileSync(`${FOTOS}/${parte}-${idade}${peso ? 'g' : ''}-${nome.replace(/[^\wà-ú]+/gi, '_')}-${i}.jpg`, Buffer.from(x.img.split(',')[1], 'base64'));
    });
    for (const x of r.pes) {
      const pode = PODE.find(([q, cm, , gorda]) => q.test(`${nome}|${x.nome}|BOIA|${x.em}`) && x.cm <= cm && (!gorda || peso > 0)), passou = !pode && x.cm > LIMITE;
      if (passou) falhas++;
      if (passou || (!pode && x.cm > 6) || process.env.TUDO) console.log(`${passou ? 'FALHOU' : pode ? '  pode' : '      '} pés no ar: ${x.nome} ${x.cm} cm de ${x.de} a ${x.ate} s sobre ${x.em} @${x.onde}${pode ? ` (${pode[2]})` : ''}`);
    }
    todos.push(...r.l.map(({ img, ...x }) => ({ cena: nome, ...x })));
  };
  await cenas[parte].faz({ ...J, cena });
  if (process.env.JSONL && todos.length) fs.appendFileSync(process.env.JSONL, todos.map((x) => JSON.stringify({ parte, idade: nv, peso, ...x })).join('\n') + '\n');
  await p.close();
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  for (const parte of GRUPOS[pedido] ?? [pedido]) { if (!cenas[parte]?.faz) throw new Error(`não conheço a parte "${parte}"`); await roda(b, parte); }
  await b.close();
  console.log(falhas ? `${pedido} ${idade}: ${falhas} falhas` : `${pedido} ${idade}: tudo no seu lugar (${vistos} encostadas pequenas)`);
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.log(pedido, 'QUEBROU', e.message.slice(0, 800)); process.exit(1); });
