/**
 * O abraço de dois tem de parecer abraço (e nunca beijo): lado a lado, cada rosto para fora, focinhos longe, braços em volta, olhinhos fechados e ninguém dentro de ninguém.
 * node testes/abraco.cjs [par[:idade[:peso]] ...]   PORTA=5199 TAM=360x640 FOTO=pasta
 */
const { chromium } = require('playwright'), fs = require('fs');
const [W, H] = (process.env.TAM || '360x640').split('x').map(Number), PORTA = process.env.PORTA || 5199, FOTO = process.env.FOTO;
const PARES = process.argv.slice(2).length ? process.argv.slice(2) : ['capi-coelho:0', 'capi-leao:1', 'capi-ovelha:2:1', 'capi-jumento:0:-1', 'capi-tartaruga:1', 'capi-bento:2', 'capi-rubi:0', 'coelho-leao', 'ovelha-jumento', 'calma-tuca', 'lili-tonico', 'teo-luli', 'zeca-duda', 'nuvem-bia'];
let ruins = 0; const ok = (nome, sim, mais = '') => { if (!sim) ruins++; console.log(`${sim ? 'ok ' : 'NAO'} ${nome} ${mais}`); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H }, bypassCSP: true }); p.setDefaultTimeout(90000);
  const erros = []; p.on('pageerror', (e) => erros.push(e.message));
  const e = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', xp: 900, regua: 2, moedas: 100, fome: 90, sede: 90, banho: 90, alegria: 80, sono: 90, quando: Date.now() };
  await p.addInitScript((s) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', s); }, JSON.stringify(e));
  await p.goto(`http://localhost:${PORTA}/?teste&festa=nenhuma&tempo=limpo&hora=11`); await p.waitForFunction(() => document.body.classList.contains('pronto'));
  await p.evaluate(() => __capi.desenha(false)); await p.evaluate(() => document.querySelector('#b-jogar-ja').click()); await p.waitForSelector('[data-p]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-p]').click());
  await p.waitForFunction(() => !document.querySelector('[data-p]') && !document.querySelector('#cortina')); await p.waitForTimeout(300);
  await p.evaluate(async () => {
    __capi.ajuda().comeca(__capi.ajuda().brigas()[0]); for (let i = 0; i < 600 && !__capi.ajuda().ativa; i++) await new Promise((r) => setTimeout(r, 20));
    for (let i = 0; i < 100 && document.querySelector('#cortina'); i++) await new Promise((r) => setTimeout(r, 50));
    window.requestAnimationFrame = () => 0; const P = __capi.ajuda().palco; window.LAB = { m: P.m, Palco: P.constructor }; P.fecha();
  });
  if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
  for (const par of PARES) {
    const [n, idade, peso] = par.split(':'), [a, c] = n.split('-');
    const r = await p.evaluate(async ([a, c, idade, peso]) => {
      const { m } = LAB; LAB.p?.fecha(); const P = (LAB.p = new LAB.Palco(m)); P.tela.querySelector('.fala').style.display = 'none'; __capi.capi.raiz.visible = false;
      if (idade) __capi.capi.idade = +idade; __capi.capi.peso = +(peso ?? 0); __capi.capi.ajusta();
      const solta = async (n = 6) => { for (let k = 0; k < n; k++) await null; };
      for (const [v, x] of [[a, -0.9], [c, 0.9]]) { const q = P.entra(v, x, 0, -x * 0.6); let fim = false; q.then(() => { fim = true; }); for (let i = 0; i < 90 && !fim; i++) { P.passo(1 / 30); await new Promise((r) => setTimeout(r, 4)); } }
      P.alegres(a, c); P.camera(0, 0.72, 0, 2.05, 1.9, 0, 0.1); for (let i = 0; i < 9; i++) P.passo(1 / 30);
      const V = P.a(a).c.raiz.position.constructor, Q = P.a(a).c.raiz.quaternion.constructor, dois = [P.a(a).c, P.a(c).c], ossos = dois.map((x) => [4, 5, 9, 10].map((i) => x.osso(i).position.clone()));
      const cab = (x) => { const o = x.osso(1); o.updateWorldMatrix(true, false); return { m: o.localToWorld(new V(0, 0.26, 0.08)), f: new V(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new Q())), nariz: o.localToWorld(new V(0, 0.14, 0.78)), o }; };
      // pontos na casca do ovo da cabeça ou do tronco de um, dentro do ovo do outro (a cabeça de bebê é maior no osso do que na pele: o ovo diminui)
      const cresce = (x, i) => (i === 1 ? 1 + (x.osso(1).scale.x / x.osso(8).scale.x - 1) * 0.62 : 1);
      const OVOS = [[1, [0, 0.26, 0.08], [0.63, 0.49, 0.65]], [8, [0, 0.14, 0], [0.62, 0.6, 0.56]]];
      const dentro = () => { let pior = 0; for (const [x, y] of [dois, [...dois].reverse()]) for (const [i, k, s] of OVOS) for (const [j, k2, s2] of OVOS) { const A = x.osso(i), B = y.osso(j), ca = 1 / cresce(x, i), cb = 1 / cresce(y, j); for (let u = 0; u < 200; u++) { const h = 1 - (2 * u + 1) / 200, g = u * 2.39996, w = Math.sqrt(1 - h * h), q = B.worldToLocal(A.localToWorld(new V(k[0] + ca * s[0] * w * Math.cos(g), k[1] + ca * s[1] * h, k[2] + ca * s[2] * w * Math.sin(g)))); const d = 1 - Math.hypot((q.x - k2[0]) / s2[0] / cb, (q.y - k2[1]) / s2[1] / cb, (q.z - k2[2]) / s2[2] / cb); if (d > pior) pior = d; } } return pior; };
      const f = { nariz: 9, frente: 9, encara: -9, dentro: 0, mao: 0, olhos: true, tempo: 0, largo: 0, aperto: 0, perto: 9 }, t0 = P.t; let fim = false; P.abraca(a, c, { x: 0, z: 0, seg: 2.2 }).then(() => { fim = true; });
      LAB.apertou = false;
      for (let i = 0; i < 600 && !fim; i++) {
        P.passo(1 / 30); await solta(); for (const x of dois) x.raiz.updateMatrixWorld(true);
        const [A, B] = dois.map(cab), junto = P.abracados; f.nariz = Math.min(f.nariz, A.nariz.distanceTo(B.nariz)); { const d = dentro(); f.dentro = Math.max(f.dentro, d); if (junto) f.aperto = Math.max(f.aperto, d); } if (junto) f.perto = Math.min(f.perto, A.nariz.distanceTo(B.nariz));
        if (!junto) continue; f.tempo++;
        const lado = B.m.clone().sub(A.m).normalize(); f.encara = Math.max(f.encara, A.f.dot(lado), -B.f.dot(lado)); f.frente = Math.min(f.frente, A.f.z, B.f.z); f.largo = Math.max(f.largo, A.m.distanceTo(B.m) / (dois[0].raiz.scale.x + dois[1].raiz.scale.x));
        for (const x of dois) { if (!(x.fechaOlhos || x.dorme)) f.olhos = false; }
        if (f.tempo === 8) { f.mao = 0; dois.forEach((x, i) => { const y = dois[1 - i].osso(8); let m = 9; for (const l of [0, 1]) { const q = y.worldToLocal(x.osso(9 + l).localToWorld(new V(l ? -0.249 : 0.249, -0.167, 0.132))); m = Math.min(m, Math.hypot(q.x / 0.62, (q.y - 0.14) / 0.6, q.z / 0.56)); } f.mao = Math.max(f.mao, m); }); }
        if (f.tempo === 24) { LAB.desenha = true; const k = __capi.rend, y = P.falando; P.m.cam.updateMatrixWorld(); k.render(P.m.cena ?? __capi.cena, P.m.cam); LAB.foto = k.domElement.toDataURL('image/png'); }
      }
      const volta = dois.every((x, i) => [4, 5, 9, 10].every((o, j) => x.osso(o).position.distanceTo(ossos[i][j]) < 1e-4) && !(x.fechaOlhos || x.dorme) && Math.abs(x.raiz.rotation.x) + Math.abs(x.raiz.rotation.z) < 1e-4);
      return { ...f, volta, dur: P.t - t0, fim, foto: LAB.foto };
    }, [a, c, idade, peso]);
    if (FOTO && r.foto) fs.writeFileSync(`${FOTO}/${par.replace(/:/g, '_')}.png`, Buffer.from(r.foto.split(',')[1], 'base64'));
    const n2 = (x) => x.toFixed(2);
    ok(par, r.fim && r.nariz > 0.3 && r.perto > 0.55 && r.encara < 0.35 && r.frente > 0.75 && r.dentro < 0.2 && r.mao < 1.45 && r.olhos && r.volta, `focinhos ${n2(r.nariz)} (no aperto ${n2(r.perto)}) · encara ${n2(r.encara)} · para a frente ${n2(r.frente)} · dentro ${n2(r.dentro)} (no aperto ${n2(r.aperto)}) · mão ${n2(r.mao)} · cabeças ${n2(r.largo)} · olhos ${r.olhos} · volta ${r.volta} · ${n2(r.dur)} s`);
  }
  ok('sem erro na página', !erros.length, erros.slice(0, 3).join(' | '));
  await b.close(); process.exit(ruins ? 1 : 0);
})();
