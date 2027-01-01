// Leleco, Tom e Crisinhe no palquinho: node testes/gente.cjs juntos|gestos|passos|cena|leve|retratos ; TELA=360x640 FOTOS=pasta PORTA=4371 QUEM=leleco,tom,crisinhe
const { chromium } = require('playwright'); const fs = require('fs');
/** Mede, no corpo de verdade, se a mão entra na cabeça ou no tronco, se a capa entra nas costas e onde está a sola do pé. Roda dentro da página. */
const FURA = String.raw`(eu) => {
  const m = eu.c.malha, g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, nomes = m.skeleton.bones.map((b) => b.name), V = m.position.constructor, v = new V(), M = m.skeleton.bones[0].matrixWorld.constructor;
  const conj = (re) => { const s = new Set(nomes.map((n, i) => (re.test(n) ? i : -1)).filter((i) => i >= 0)); return (i) => { let w = 0; for (const c of ['X', 'Y', 'Z', 'W']) if (s.has(SI['get' + c](i))) w += SW['get' + c](i); return w; }; };
  const usados = new Set(g.index.array), ePe = { E: conj(/^peE$/), D: conj(/^peD$/) }, eCapa = conj(/^capa/), ePerna = conj(/^(coxa|canela|pe)[ED]$/), perna = [], eCab = conj(/^cabeca$|^sobra/), eTro = conj(/^(quadril|coluna|peito)$/), eMao = { E: conj(/^(mao|dedos|ind|pol)E$/), D: conj(/^(mao|dedos|ind|pol)D$/) };
  const ossoCab = m.skeleton.bones[nomes.indexOf('cabeca')], ossoPei = m.skeleton.bones[nomes.indexOf('peito')], ossoQua = m.skeleton.bones[nomes.indexOf('quadril')], inv = (b) => m.skeleton.boneInverses[m.skeleton.bones.indexOf(b)];
  const CY = 1.58, NL = 48, NA = 24, cab = new Float32Array(NL * NA), NY = 24, tro = new Float32Array(NL * NY), Y0 = 0.5, Y1 = 1.06;
  const bl = (x, z) => ((Math.atan2(x, z) / (2 * Math.PI) + 1) % 1) * NL | 0;
  const maos = { E: [], D: [] }, pes = { E: [], D: [] }, capa = [];
  for (const i of usados) { v.fromBufferAttribute(P, i); for (const s of ['E', 'D']) if (ePe[s](i) > 0.9 && v.y < 0.05) pes[s].push(i); if (i % 3 === 0 && ePerna(i) > 0.9) perna.push(i); if (eCapa(i) > 0.9 && v.y < 0.85 && v.y > 0.5) capa.push(i); if (eCab(i) > 0.9) { const y = v.y - CY, r = Math.hypot(v.x, y, v.z), a = Math.min(NA - 1, (Math.acos(y / r) / Math.PI) * NA | 0), k = a * NL + bl(v.x, v.z); cab[k] = Math.max(cab[k], r); } else if (eTro(i) > 0.9 && v.y > Y0 && v.y < Y1) { const k = ((v.y - Y0) / (Y1 - Y0) * NY | 0) * NL + bl(v.x, v.z); tro[k] = Math.max(tro[k], Math.hypot(v.x, v.z)); } for (const s of ['E', 'D']) if (eMao[s](i) > 0.9) maos[s].push(i); }
  const MW = new M(), MI = new M();
  return () => {
    m.updateWorldMatrix(true, false); m.updateMatrixWorld(true); const r = { cabE: 0, cabD: 0, troE: 0, troD: 0 }, paraCab = MI.copy(ossoCab.matrixWorld).invert().clone().premultiply(new M().copy(inv(ossoCab)).invert()).multiply(m.matrixWorld), paraPei = MW.copy(ossoPei.matrixWorld).invert().clone().premultiply(new M().copy(inv(ossoPei)).invert()).multiply(m.matrixWorld);
    for (const s of ['E', 'D']) for (const i of maos[s]) {
      const a = m.getVertexPosition(i, new V()), c = a.clone().applyMatrix4(paraCab), y = c.y - CY, rr = Math.hypot(c.x, y, c.z); let k = Math.min(NA - 1, (Math.acos(y / rr) / Math.PI) * NA | 0) * NL + bl(c.x, c.z); if (cab[k]) r['cab' + s] = Math.max(r['cab' + s], cab[k] - rr);
      const t = a.applyMatrix4(paraPei); if (t.y > Y0 && t.y < Y1) { k = ((t.y - Y0) / (Y1 - Y0) * NY | 0) * NL + bl(t.x, t.z); if (tro[k]) r['tro' + s] = Math.max(r['tro' + s], tro[k] - Math.hypot(t.x, t.z)); }
    }
    const raiz = eu.raiz, q = new V(), w = new V(); for (const s of ['E', 'D']) { let y = 9; r['sola' + s] = pes[s].map((i) => { m.getVertexPosition(i, q).applyMatrix4(m.matrixWorld); if (q.y < y) y = q.y; return [q.x, q.y, q.z]; }); r['pe' + s] = y / raiz.scale.y; }
    r.pe = Math.min(r.peE, r.peD); for (const i of perna) { m.getVertexPosition(i, q).applyMatrix4(m.matrixWorld); r.pe = Math.min(r.pe, q.y / raiz.scale.y); } r.capa = 0; for (const i of capa) { m.getVertexPosition(i, w).applyMatrix4(paraPei); if (w.y > Y0 && w.y < Y1) { const k = ((w.y - Y0) / (Y1 - Y0) * NY | 0) * NL + bl(w.x, w.z); if (tro[k] && tro[k] - Math.hypot(w.x, w.z) > r.capa) { r.capa = tro[k] - Math.hypot(w.x, w.z); r.onde = [w.x, w.y, w.z].map((x) => +x.toFixed(2)).join(' ') + ' casa ' + [P.getX(i), P.getY(i), P.getZ(i)].map((x) => x.toFixed(2)).join(' '); } } } return r; };
}`;
(async () => {
  const parte = process.argv[2] || 'juntos', FOTOS = process.env.FOTOS || '/tmp/gente', QUEM = (process.env.QUEM || 'leleco,tom,crisinhe').split(','); let ruim = 0; fs.mkdirSync(FOTOS, { recursive: true });
  const ok = (n, v, x = '') => { if (!v) ruim++; console.log(parte, v ? 'ok ' : 'FALHOU', n, x); }, [w, h] = (process.env.TELA || '360x640').split('x').map(Number), dia = new Date().toLocaleDateString('pt-BR');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: Number(process.env.NITIDO || 1) }); p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => ok('sem erro', false, e.message.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && ok('sem erro no console', false, m.text().slice(0, 300)));
  const E = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 300, regua: 2, xp: 750, idade: 1, fome: 90, sede: 90, banho: 90, alegria: 60, sono: 90, tem: [], usa: {}, despensa: {}, quando: Date.now(), rel: { d: 3, t: 200, foi: true, viu: ['escola'] }, hoje: { dia, feitos: [], presente: true }, mascote: { lista: [], com: -1, visto: Date.now(), junto: [] }, principe: { veio: true, coroa: true, feitas: ['glasgow'], tentou: 0 } };
  await p.addInitScript((e) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana","nascimento":"8a"}]'); localStorage.setItem('capivara.v1.a', e); }, JSON.stringify(E));
  await p.goto(`http://localhost:${process.env.PORTA || 4371}/?teste&festa=nenhuma&tempo=limpo&horas=10&forca=${process.env.FORCA || (parte === 'leve' ? 0 : 2)}`); await p.waitForFunction(() => document.body.classList.contains('pronto')); await p.evaluate(() => { __capi.desenha(false); window.requestAnimationFrame = () => 0; });
  const anda = (s) => p.evaluate(async (s) => { for (let i = 0; i < s * 30; i++) { __capi.passo(1 / 30); if (i % 6 === 0) await new Promise((r) => setTimeout(r)); } }, s);
  const seca = () => p.waitForFunction(() => { __capi.passo(1 / 30); return !document.querySelector('#cortina'); });
  const espera = async (f, seg = 60, x) => { for (let t = 0; t < seg; t++) { if (await p.evaluate(f, x)) return true; await anda(1); await p.waitForTimeout(15); } return false; };
  const foto = async (n) => { await p.waitForTimeout(300); await p.evaluate(() => __capi.rend.render(__capi.cena, __capi.cam)); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]', { state: 'attached' }); await anda(2); await seca(); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click()); await p.waitForTimeout(400); await anda(0.5); await seca(); await p.evaluate(() => __capi.vai('quintal')); await anda(2); await seca();

  /* abre o palquinho com a capivara, o Príncipe e quem for pedido, e deixa aberto */
  const abre = (quem) => p.evaluate(async (quem) => {
    const g = __capi.gente, c = __capi; window.G = {}; const l = await __capi.lulu.busca(0, true); c.contrata('principe', __capi.lulu.comoBicho(l)); G.lulu = l;
    for (const n of quem) { G[n] = await g.buscaGente(n); G[n].solto = false; c.contrata(n, g.comoBicho(G[n])); }
    window.fim = false; __capi.ajuda().cena(['capi', 'principe', ...quem], async (pa) => { window.PA = pa; await pa.ate(() => window.fim); }, () => {});
  }, quem);
  const chega = (l) => p.evaluate(async (l) => { for (const [v, ...o] of l) await PA.entra(v, ...o); }, l);
  const some = () => p.evaluate(() => { PA.atores.forEach((a) => { a.c.raiz.position.set(0, 0, 40); }); });
  await abre(QUEM); ok('o palquinho abriu', await espera(() => !!window.PA, 30)); await seca(); await anda(0.5);
  const T = 0.84;

  if (parte === 'juntos') {
    await p.evaluate(() => PA.camera(0, 0.82, 0, 3.15, 2.7, 0)); await chega([['capi', -1.0, 0.45, 0.35], ['principe', -0.1, 0.75, 0.05, 0.62], ['leleco', -0.5, -0.85, 0.1, T], ['tom', 0.34, -0.85, -0.05, T], ['crisinhe', 1.0, 0.25, -0.35, T]].filter((x) => x[0] === 'capi' || x[0] === 'principe' || QUEM.includes(x[0])));
    await anda(1); await seca(); await anda(1); await foto('juntos'); await p.evaluate(() => { PA.alegres?.('capi'); for (const n of ['leleco', 'tom']) G[n]?.faz('comemora'); G.crisinhe?.faz('ruge'); }); await anda(0.45); await foto('juntos-festa');
    const r = await p.evaluate(() => Object.fromEntries(Object.entries(G).filter(([n]) => n !== 'lulu').map(([n, a]) => { const q = PA.naTela(PA.cabeca(PA.a(n))); return [n, { x: Math.round(q.x), y: Math.round(q.y) }]; }))); ok('todos cabem na tela', Object.values(r).every((q) => q.x > 10 && q.x < w - 10 && q.y > 0 && q.y < h), JSON.stringify(r));
    for (const n of QUEM) { await some(); await p.evaluate(() => PA.camera(0, 0.95, 0, 1.25, 2.1, 0)); await p.evaluate((n) => PA.entra(n, 0, 0, 0.12, 0.84), n).catch(() => {}); await p.evaluate((n) => { G[n].raiz.visible = true; }, n); await anda(1.2); await foto(n); await p.evaluate(() => PA.camera(0, 1.42, 0, 0.75, 1.0, 0)); await anda(0.3); await foto(n + '-rosto'); }
  }
  if (parte === 'retratos') for (const n of QUEM) { /* retrato dos balões e cartões: TELA=800x800 FOTOS=pasta node testes/gente.cjs retratos ; depois vira webp de 400x400 em public/amigos */
    await chega([['capi', 0, 40]]); await some(); await p.addStyleTag({ content: '#palco, #topo, #ui { opacity: 0 !important; }' });
    await p.evaluate(async (n) => { const c = __capi.cena, K = G[n].c.malha.material.color.constructor; PA.cenario.g.visible = false; c.fog = null; c.background = new K(0xfdeccf); PA.camera(0, 1.30, 0, 1.52, 1.52, 0); await PA.entra(n, 0, 0, 0.16, 0.84); G[n].humor = n === 'crisinhe' ? 'normal' : 'feliz'; G[n].olhar.set(-0.12, 0.05); }, n); await anda(2.35); await foto(n);
  }
  if (parte === 'gestos') for (const n of QUEM) {
    const r = await p.evaluate(async ([n, cod]) => {
      const eu = G[n]; eu.raiz.visible = true; const mede = (0, eval)('(' + cod + ')')(eu), g = __capi.gente, R = {}, L = [...Object.keys(g.RECEITA), 'parado', 'triste', 'medo', 'bravo', 'feliz', 'dormindo', 'reza', 'joelho', 'senta', 'dirige', 'fala'];
      eu.raiz.position.set(0, 0, 0); eu.raiz.rotation.set(0, 0, 0); eu.raiz.scale.setScalar(1);
      for (const x of L) {
        eu.humor = 'normal'; eu.sente = ''; eu.careta = ''; eu.orar(0); eu.joelhos = false; eu.assento.set(0, 0, 0); eu.dirige = false; eu.falar(0); eu.para(); eu.olhar.set(0, 0); eu.ajusta(); for (let i = 0; i < 30; i++) eu.atualizar(1 / 20);
        const antes = eu.c.ossos.bracoE.quaternion.clone(), antesD = eu.c.ossos.bracoD.quaternion.clone(); let mexeu = 0, boca = 0, pior = 0, onde = '', chao = 9, maxChao = -9, salto = 0; let ant = null;
        if (g.RECEITA[x]) void eu.faz(x, 0.7); else if (x === 'medo') eu.sente = 'medo'; else if (x === 'bravo') eu.careta = 'bravo'; else if (['triste', 'feliz', 'dormindo'].includes(x)) eu.humor = x; else if (x === 'reza') eu.orar(9); else if (x === 'joelho') eu.joelhos = true; else if (x === 'fala') eu.falar(9); else if (x === 'senta' || x === 'dirige') { eu.assento.y = 0.3; eu.dirige = x === 'dirige'; }
        const dura = (g.RECEITA[x]?.dura ?? 2) + 0.3; for (let t = 0, i = 0; t < dura; t += 1 / 30, i++) {
          eu.atualizar(1 / 30); const q = [...Object.values(eu.c.ossos)].map((o) => o.quaternion.clone()); if (ant) for (let k = 0; k < q.length; k++) salto = Math.max(salto, q[k].angleTo(ant[k])); ant = q;
          mexeu = Math.max(mexeu, eu.c.ossos.bracoE.quaternion.angleTo(antes), eu.c.ossos.bracoD.quaternion.angleTo(antesD)); boca = Math.max(boca, eu.c.uni.uBoca.value.x);
          if (i % 3) continue; const m = mede(); for (const k of ['cabE', 'cabD', 'troE', 'troD']) if (m[k] > pior) { pior = m[k]; onde = k + ' ' + t.toFixed(1); } chao = Math.min(chao, m.pe); if (i * 1 > dura * 30 - 8) maxChao = Math.max(maxChao, m.pe); }
        R[x] = { pior: +pior.toFixed(3), onde, chao: +chao.toFixed(3), fim: +maxChao.toFixed(3), mexeu: +mexeu.toFixed(2), boca: +boca.toFixed(2), salto: +salto.toFixed(2), nan: Object.values(eu.c.ossos).some((o) => !Number.isFinite(o.quaternion.x + o.position.y)) };
      }
      return R;
    }, [n, FURA]);
    const L = Object.entries(r), conta = (f) => L.filter(([, x]) => f(x)).map(([k, x]) => `${k}: ${x.onde} ${x.pior} chão ${x.chao} a ${x.fim} tranco ${x.salto}`).join(' | '); ok(`${n}: nada vira número estragado`, L.every(([, x]) => !x.nan));
    ok(`${n}: a mão não entra na cabeça nem no corpo`, L.every(([, x]) => x.pior < 0.06), conta((x) => x.pior >= 0.06)); ok(`${n}: o pé não entra no chão`, L.every(([k, x]) => x.chao > (k === 'joelho' ? -0.03 : -0.012)), conta((x) => x.chao <= -0.012));
    ok(`${n}: termina com o pé no chão`, L.every(([k, x]) => k === 'senta' || k === 'dirige' || x.fim < (k === 'joelho' ? 0.03 : 0.012)), conta((x) => x.fim >= 0.012)); ok(`${n}: nenhum tranco de um quadro para o outro`, L.every(([k, x]) => x.salto < (k === 'estala' ? 1.3 : 0.75)), conta((x) => x.salto >= 0.75));
    ok(`${n}: os gestos mexem os braços`, ['acena', 'aponta', 'ri', 'comemora', 'susto', 'palmas', 'estala'].every((k) => r[k].mexeu > 0.25)); ok(`${n}: a boca mexe quando fala e ri`, r.fala.boca > 0.35 && r.ri.boca > 0.5, `${r.fala.boca} ${r.ri.boca}`);
  }
  if (parte === 'passos') for (const n of QUEM) for (const [jeito, vel] of [['passeio', 0.8], ['anda', 1.5], ['corre', 2.8]]) {
    const r = await p.evaluate(([n, vel, cod]) => {
      const eu = G[n]; eu.raiz.visible = true; const mede = (0, eval)('(' + cod + ')')(eu); eu.para(); eu.raiz.scale.setScalar(1); eu.raiz.position.set(0, 0, 0); eu.raiz.rotation.set(0, 0, 0); eu.ajusta(); for (let i = 0; i < 20; i++) eu.atualizar(1 / 30);
      let escorrega = 0, chao = 9, alto = 0, capa = 0, onde = '', k = 0, ant = null; for (let i = 0; i < 90; i++) { eu.raiz.position.z += (vel / 30) * Math.min(1, i / 10); eu.atualizar(1 / 30); const m = mede(); chao = Math.min(chao, m.pe); alto = Math.max(alto, m.peE, m.peD); if (m.capa > capa) { capa = m.capa; onde = i + ': ' + m.onde; } if (ant && i > 25) for (const s of ['E', 'D']) m['sola' + s].forEach((a, j) => { const b = ant['sola' + s][j]; if (a[1] < 0.004 && b[1] < 0.004) { escorrega += Math.hypot(a[0] - b[0], a[2] - b[2]); k++; } }); ant = m; }
      return { escorrega: +(escorrega / Math.max(1, k) * 30).toFixed(3), chao: +chao.toFixed(3), alto: +alto.toFixed(3), capa: +capa.toFixed(3), onde };
    }, [n, vel, FURA]);
    ok(`${n} ${jeito}: o pé não escorrega`, r.escorrega < 0.12 * vel + 0.06, JSON.stringify(r)); ok(`${n} ${jeito}: o pé não entra no chão e sai dele`, r.chao > -0.014 && r.alto > 0.02); if (n === 'crisinhe') ok(`${n} ${jeito}: a capa não entra nas pernas nem nas costas`, r.capa < 0.05, r.capa + ' ' + r.onde);
  }
  if (parte === 'cena') { /* uma ceninha de verdade: entram andando, falam, acenam, abraçam e saem */
    await p.evaluate(() => PA.camera(0, 0.9, 0, 2.9, 2.8, 0)); await chega([['capi', -1.0, 0.2, 0.4], ['leleco', 3.2, 0.1, -1.4, T]]); await p.evaluate(() => { window.pronto = 0; void PA.anda('leleco', 0.55, 0.1, -0.35, 1.6).then(() => { window.pronto = 1; }); }); await anda(0.9); await foto('cena-anda'); ok('ele chega andando', await espera(() => window.pronto === 1, 12));
    await p.evaluate(() => { G.leleco.faz('acena'); G.leleco.falar(2.2); }); await anda(0.9); await foto('cena-acena'); await anda(2);
    await p.evaluate(() => { window.pronto = 0; void PA.abraca('capi', 'leleco').then(() => { window.pronto = 1; }); }); await anda(3.2); await foto('cena-abraco'); ok('o abraço acaba', await espera(() => window.pronto === 1, 20));
    ok('o nome dele no balão fica em cima da cabeça', await p.evaluate(() => { const c = PA.cabeca(PA.a('leleco')), r = G.leleco.raiz; return c.y > 1.6 * r.scale.y && c.y < 2.9 * r.scale.y; }));
  }
  if (parte === 'leve') { const r = await p.evaluate(() => Object.fromEntries(Object.entries(G).filter(([n]) => n !== 'lulu').map(([n, a]) => [n, a.c.malha.geometry.index.count / 3]))); ok('no celular simples, até 4,2 mil triângulos cada', Object.values(r).every((x) => x > 2500 && x <= 4200), JSON.stringify(r)); await p.evaluate(() => PA.camera(0, 0.9, 0, 2.6, 2.4, 0)); await chega([['capi', 0, 40], ['leleco', -0.8, 0, 0.1, T], ['tom', 0, 0, 0, T], ['crisinhe', 0.8, 0, -0.1, T]].filter((x) => x[0] === 'capi' || QUEM.includes(x[0]))); await anda(1); await seca(); await anda(0.5); await foto('leve'); }
  await p.evaluate(() => { window.fim = true; }); await anda(1);
  console.log(parte, ruim ? `${ruim} FALHARAM` : 'TUDO CERTO'); await b.close(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log(process.argv[2], 'FALHOU', e.message.slice(0, 400)); process.exit(1); });
