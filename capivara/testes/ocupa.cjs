// rascunho
const fs = require('fs');
const { chromium } = require('playwright');
const { dentro } = require('./trancos.cjs');
const medidor = require('./ocupa-medidor.cjs');
const cenas = { ...require('./trancos-cenas.cjs') };
try { Object.assign(cenas, require('./ocupa-cenas.cjs')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
if (process.env.CENAS) Object.assign(cenas, require(process.env.CENAS));
const [, , parte = 'cozinha', idade = '2'] = process.argv;
const { FOTOS } = process.env;
const XP = [40, 900, 14000]; // bebê, jovem, adulta
(async () => {
  let ruim = 0; const todos = [];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const p = await b.newPage({ viewport: { width: 360, height: 640 } });
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => { ruim++; console.log('FALHOU erro', e.message.slice(0, 300)); });
  await p.addInitScript(dentro);
  const nv = +idade, peso = process.env.PESO ? +process.env.PESO : 0;
  const e0 = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 4000, regua: 2, fome: 60, sede: 60, banho: 80, alegria: 66, sono: 70, tem: [], idade: nv, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, ...cenas[parte]?.estado, xp: +(process.env.XP || cenas[parte]?.estado?.xpDe?.[nv] || XP[nv]), peso };
  await p.addInitScript((s) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', JSON.stringify([{ id: 'a', jogador: 'Ana', nascimento: ['5a', '8a', '10a'][s.idade] }])); localStorage.setItem('capivara.v1.a', JSON.stringify({ usa: { cabeca: '', corpo: '', rosto: '' }, recorde: 0, som: true, ...s, quando: Date.now() })); }, e0);
  await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma&tempo=limpo&horas=9${cenas[parte]?.url ?? ''}${parte === 'abertura' ? '&filme' : ''}`);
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
  await p.evaluate(([foto, cada, lim, peso]) => { __T.prende(); __T.ritmo = 'liso'; const O = __O; O.T = () => __T.agora; O.relogio = () => 0; O.foto = foto; O.cada = cada; O.limite = lim; const q = __T.quadro; __T.quadro = async (dt) => { if (peso) { __capi.e.peso = peso; } await q(dt); O.quadro(); }; }, [FOTOS ? 2 : 0, +(process.env.CADA || 2), +(process.env.LIM || 5) / 100, peso]);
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
    if (erro) { console.log('QUEBROU', nome, erro); if (!process.env.CALMA) ruim++; }
    console.log(`== ${nome} (${r.n} quadros, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    r.l.filter((x) => x.nota >= +(process.env.NOTA || 3)).slice(0, +(process.env.LINHAS || 12)).forEach((x, i) => {
      console.log(`   ${String(x.nota).padStart(5)} nota ${String(x.cm).padStart(5)} cm ${String(x.px).padStart(5)} px visto ${x.visto} t ${x.t} q ${x.quadros} | ${x.bicho} ${x.parte} × ${x.quem} @${x.onde} tela ${x.tela}`);
      if (x.img) { const f = `${FOTOS}/${parte}-${idade}${peso ? 'g' : ''}-${nome.replace(/[^\wà-ú]+/gi, '_')}-${i}.jpg`; fs.writeFileSync(f, Buffer.from(x.img.split(',')[1], 'base64')); }
    });
    for (const x of r.pes) console.log(`   BOIA ${x.nome} ${x.cm} cm de ${x.de} a ${x.ate} s sobre ${x.em} @${x.onde}`);
    todos.push(...r.l.map(({ img, ...x }) => ({ cena: nome, ...x })));
  };
  await cenas[parte].faz({ ...J, cena });
  if (process.env.JSONL) fs.appendFileSync(process.env.JSONL, todos.map((x) => JSON.stringify({ parte, idade: nv, peso, ...x })).join('\n') + '\n');
  await b.close();
  console.log(parte, idade, 'fim', todos.length);
})().catch((e) => { console.log(parte, 'QUEBROU', e.message.slice(0, 800)); process.exit(1); });
