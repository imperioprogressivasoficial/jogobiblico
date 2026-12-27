// caça tranco nas animações: node testes/trancos.cjs <parte> [liso|firme|fraco]   (PORTA=4330; TUDO=1 mostra também o que passou; SO=texto roda só as cenas com esse nome)
// O tempo aqui é de mentira: relógio, temporizadores e quadros só andam quando o teste manda, então cada cena roda sempre igual, em qualquer computador.
// Em cada quadro guarda onde estão, na tela de 390x844, os ossos de todo bicho à vista, a câmera e cada objeto, e acusa:
//  salto    um ponto anda num quadro só muito mais do que no quadro de antes e no de depois (a pose teleporta)
//  tremor   vai e volta em quadros seguidos
//  freada   vinha depressa e para de uma vez
//  some / aparece   um objeto grande some ou aparece sem crescer nem encolher
//  câmera   a vista pula ou vira de uma vez
//  dura     ela fica mais de um segundo sem mexer nada
//  escorrega   o pé que está no chão desliza enquanto ela anda
// a parte `tempo` é outra medida: faz cada coisa duas vezes, desenhando, e acusa o trabalho pesado que só acontece na primeira (programa novo na placa de vídeo, conta demorada)
// liso = 30 quadros por segundo, firme = 60, fraco = celular simples (quadros de 1/60 a 1/12 e um buraco de 0,25 s de vez em quando)
// TIRA=pasta guarda uma tira de fotos de cada cena (DE=0 CADA=0.2 N=12: começa em, segundos entre as fotos, quantas)
const fs = require('fs');
const { chromium } = require('playwright');
const cenas = require('./trancos-cenas.cjs');
const [, , parte = 'gestos', ritmo = 'liso'] = process.argv;
const { TIRA } = process.env;

/** O que vai para dentro da página: relógio de mentira, gravador e as contas. */
function dentro() {
  const real = { st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), raf: window.requestAnimationFrame.bind(window), now: performance.now.bind(performance), date: Date.now.bind(Date), anima: Element.prototype.animate };
  const T = (window.__T = { preso: false, agora: 0, mais: 0, fila: [], quadros: [], conta: new Map(), id: 1e7, cort: null });
  let semente = 7;
  T.semeia = (n) => { semente = n; };
  Math.random = () => { semente = (semente + 0x6d2b79f5) | 0; let t = Math.imul(semente ^ (semente >>> 15), 1 | semente); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const base = real.date() - real.now();
  performance.now = () => (T.preso ? T.agora : real.now() + T.mais);
  Date.now = () => base + performance.now();
  window.setTimeout = (f, ms = 0, ...a) => { if (!T.preso) return real.st(f, ms, ...a); const id = T.id++; T.fila.push({ id, t: T.agora + (ms || 0), f: () => (typeof f === 'function' ? f(...a) : 0) }); return id; };
  window.clearTimeout = (id) => { const i = T.fila.findIndex((x) => x.id === id); if (i >= 0) T.fila.splice(i, 1); else real.ct(id); };
  window.requestAnimationFrame = (f) => { T.conta.set(f, (T.conta.get(f) ?? 0) + 1); if (T.preso) { T.quadros.push(f); return 0; } return real.raf(() => (T.preso ? T.quadros.push(f) : f(performance.now()))); };
  // as cortinas usam animações do navegador: aqui elas duram o tempo de mentira
  Element.prototype.animate = function (q, o) {
    if (!T.preso) return real.anima.call(this, q, o);
    const d = typeof o === 'number' ? o : (o?.duration ?? 0) * Math.min(3, o?.iterations ?? 1) + (o?.delay ?? 0);
    if (this.closest?.('#cortina')) { const c = (T.cort ??= { abre: 0, fecha: 0 }); if (c.fecha && T.agora > c.fecha - 60) c.abre ||= T.agora; else if (d < 1000) c.fecha = Math.max(c.fecha, T.agora + d); }
    return { finished: new Promise((ok) => window.setTimeout(ok, d)), cancel() {}, play() {}, pause() {}, addEventListener() {}, removeEventListener() {}, currentTime: 0 };
  };
  const canal = new MessageChannel(); let acorda = null;
  canal.port1.onmessage = () => { const f = acorda; acorda = null; f?.(); };
  const respira = () => new Promise((ok) => { acorda = ok; canal.port2.postMessage(0); });
  const laco = () => { let m = null, n = 25; for (const [f, q] of T.conta) if (q > n) { m = f; n = q; } return m; };
  T.prende = () => { T.agora = performance.now(); T.preso = true; T.laco = laco(); };
  T.solta = () => { T.mais = T.agora - real.now(); T.preso = false; for (const x of T.fila.splice(0)) real.st(x.f, x.t - T.agora); for (const f of T.quadros.splice(0)) window.requestAnimationFrame(f); };
  T.ritmo = 'liso';
  const FRACO = [1 / 30, 1 / 20, 1 / 60, 1 / 12, 1 / 24, 1 / 15, 1 / 30, 1 / 12, 1 / 17, 1 / 40];
  let nq = 0;
  /** Um quadro, do jeito que o laço do jogo faz (inclusive o teto do tempo). */
  T.quadro = async (dt) => {
    dt ??= T.ritmo === 'liso' ? 1 / 30 : T.ritmo === 'firme' ? 1 / 60 : nq % 37 === 36 ? 0.25 : FRACO[nq % FRACO.length];
    nq++;
    T.agora += dt * 1000;
    const antes = real.now();
    for (let k = 0; k < 20; k++) { const i = T.fila.findIndex((x) => x.t <= T.agora); if (i < 0) break; T.fila.splice(i, 1)[0].f(); await 0; }
    for (const f of T.quadros.splice(0)) if (f !== T.laco) f(T.agora); else T.quadros.push(f);
    if (window.__capi.anda) window.__capi.anda(dt); else window.__capi.passo(Math.min(dt, 0.05));
    for (let k = 0; k < 16; k++) await 0; // o que estava esperando este quadro também conta
    const conta = real.now() - antes;
    await respira();
    const c = document.querySelector('#cortina');
    if (!c) T.cort = null;
    if (T.g) T.guarda(dt);
    if (T.m) T.pesa(conta, !!c);
  };
  /** Anota quanto este quadro custou de conta e, na primeira vez, desenha um a cada quatro para ver o que vai de novo para a placa de vídeo. */
  T.pesa = (conta, cortina) => {
    const k = window.__capi, r = k.rend, m = T.m, t = +((T.agora - m.de) / 1000).toFixed(2);
    const desenha = m.desenha && m.n++ % 4 === 0, ult = () => r.info.programs.reduce((a, q) => Math.max(a, q.id), -1), antes = [ult(), r.info.memory.geometries, r.info.memory.textures];
    if (desenha) { r.shadowMap.needsUpdate = true; r.render(k.cena, k.filme()?.cam ?? k.cam); }
    if (cortina) return;
    for (const q of r.info.programs) if (q.id > antes[0]) m.programas.push(`${t}s ${q.name}`);
    m.malhas += Math.max(0, r.info.memory.geometries - antes[1]); m.imagens += Math.max(0, r.info.memory.textures - antes[2]);
    m.conta.push([conta, t]);
  };
  T.anda = async (s, f) => { const ate = T.agora + s * 1000; while (T.agora < ate - 1) { await T.quadro(); if (f?.()) return true; } return !f; };
  /** Espera algo que depende do navegador (baixar, decifrar) sem o jogo andar sozinho por muito tempo. */
  T.espera = async (f, s = 20) => { const ate = T.agora + s * 1000; while (T.agora < ate) { if (f()) return true; await T.quadro(); if (T.agora % 7 < 2) await new Promise((r) => real.st(r, 4)); } return false; };

  /* ---------- gravador ---------- */
  const W = 390, H = 844;
  T.comeca = () => { const V = __capi.capi.raiz.position.constructor; T.v = new V(); T.g = { longe: [], t: [], dt: [], cob: [], monta: [], cam: [], bichos: new Map(), coisas: new Map(), n: 0 }; T.guarda(0); };
  /** De quem a coisa é: os nomes daqui até a cena, ou a cor de quem não tem nome. */
  const caminho = (o) => { const l = []; for (let x = o; x && x.parent; x = x.parent) if (x.name) l.push(x.name); const m = Array.isArray(o.material) ? o.material[0] : o.material; return `${l.reverse().slice(-3).join('/') || (o.parent?.parent ? 'peça' : 'solta')} ${o.geometry.type.replace('Geometry', '')} #${m.color?.getHexString?.() ?? ''}`; };
  const naTela = (m, x, y, z) => { const v = T.v.set(x, y, z); if (m) v.applyMatrix4(m); const w = [v.x, v.y, v.z]; const c = T.cam; v.applyMatrix4(c.matrixWorldInverse); const fz = -v.z; v.applyMatrix4(c.projectionMatrix); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H, fz, ...w]; };
  // pontos do corpo que toda capivara e todo bicho da cidade têm: [osso, x, y, z] no lugar do osso
  const PONTOS = { quadril: [0, 0, 0.5, 0.3], peito: [8, 0, 0.35, 0.3], cabeca: [1, 0, 0.45, 0.5], topo: [1, 0, 0.85, 0], maoE: [9, 0.249, -0.167, 0.132], maoD: [10, -0.249, -0.167, 0.132], peE: [6, 0, -0.2, 0.2], peD: [7, 0, -0.2, 0.2], orelhaE: [2, 0.05, 0.15, 0], orelhaD: [3, -0.05, 0.15, 0] };
  T.guarda = (dt) => {
    const g = T.g, k = window.__capi, i = g.n++;
    T.cam = k.filme()?.cam ?? k.cam;
    k.cena.updateMatrixWorld(); T.cam.updateMatrixWorld(); T.cam.matrixWorldInverse.copy(T.cam.matrixWorld).invert();
    const onde = document.body.dataset.lugar;
    const cob = (onde !== g.onde && i > 0) || !!T.cort?.fecha && !T.cort.abre && T.agora > T.cort.fecha - 130 || !!document.querySelector('#janela.on:not(.inicio):not(.jogo) .cartao');
    g.onde = onde;
    g.longe.push(document.body.dataset.lugar === 'vila' ? (k.rua()?.longe ?? 0) : 0); g.t.push(T.agora); g.dt.push(dt); g.cob.push(cob);
    g.monta.push(onde === 'parque' && !!k.parque()?.brincando?.ativo || document.body.classList.contains('indo-de-carro') || document.body.classList.contains('com-corrida') || !!k.e?.veiculo && onde === 'vila');
    if (T.tira && T.agora - g.t[0] >= T.tira.quando * 1000) T.foto();
    const c = T.cam, q = c.quaternion; g.cam.push([c.position.x, c.position.y, c.position.z, q.x, q.y, q.z, q.w, c.fov]);
    const visto = new Set();
    const anda = (o, bicho, nome, corpo) => {
      if (!o.visible) return;
      if (o.isSkinnedMesh && !bicho) { bicho = o.skeleton; }
      if (o.isBone || o.isSkinnedMesh) { const s = o.isSkinnedMesh ? o.skeleton : null; if (s && !visto.has(s)) { visto.add(s); poe(s, o, i); } }
      else if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.geometry) coisa(o, i, nome, corpo);
      const n = o.name || nome;
      for (const f of o.children) anda(f, bicho, n, corpo || o.isBone);
    };
    const poe = (s, malha, i) => {
      let b = g.bichos.get(s);
      if (!b) { const quem = s === k.capi.corpo.skeleton ? 'ela' : (k.amigos.find((a) => a.corpo?.skeleton === s)?.especie ?? `bicho${g.bichos.size}`); b = { quem, pts: {}, raiz: malha.parent, ini: i }; g.bichos.set(s, b); for (const [n, [os, x, y, z]] of Object.entries(PONTOS)) if (s.bones[os]) b.pts[n] = []; }
      b.ate = i;
      for (const [n, [os, x, y, z]] of Object.entries(PONTOS)) if (b.pts[n]) b.pts[n][i] = s.bones[10] || !n.startsWith('pe') ? naTela(s.bones[os].matrixWorld, x, y, z) : naTela(s.bones[os].matrixWorld, 0, s.boneInverses[os].elements[13], 0); // o mascote tem perna curta: a sola é embaixo do quadril dele
      const e = b.raiz.matrixWorld.elements;
      (b.chao ??= [])[i] = [e[12] + g.longe[i], e[13], e[14], Math.atan2(e[8], e[10])];
    };
    const coisa = (o, i, nome, corpo) => {
      const ge = o.geometry; if (!ge.boundingSphere) ge.computeBoundingSphere();
      const b = ge.boundingSphere, m = o.matrixWorld, e = m.elements;
      const esc = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
      const p = naTela(m, b.center.x, b.center.y, b.center.z);
      const mt = Array.isArray(o.material) ? o.material[0] : o.material;
      const px = p[2] > 0.05 ? (b.radius * esc * H) / (2 * p[2] * Math.tan((T.cam.fov * Math.PI) / 360)) : 0;
      const op = mt.transparent ? mt.opacity : 1;
      let s = g.coisas.get(o); if (!s) g.coisas.set(o, (s = { nome: caminho(o), corpo, p: [], ini: i })); s.ate = i;
      s.p[i] = [p[0], p[1], px * Math.min(1, op * 1.5), p[2]];
    };
    for (const o of k.cena.children) anda(o, null, o.name || '');
  };

  /* ---------- tiras de fotos ---------- */
  T.tiras = (de, cada, n) => { const f = document.createElement('canvas'), m = Math.ceil(n / 2); [f.width, f.height] = [240 * m, 1040]; T.tira = { f, cada, n, i: 0, quando: de }; };
  T.foto = () => {
    const t = T.tira; if (t.i >= t.n) return;
    const k = window.__capi, c = k.rend.domElement, m = Math.ceil(t.n / 2), x = t.f.getContext('2d'), [px, py] = [(t.i % m) * 240, Math.floor(t.i / m) * 520];
    k.rend.shadowMap.needsUpdate = true; k.rend.render(k.cena, T.cam);
    x.drawImage(c, px, py, 240, 520); x.fillStyle = '#fff'; x.font = 'bold 20px sans-serif'; x.fillText(t.quando.toFixed(2), px + 6, py + 22);
    t.i++; t.quando += t.cada;
  };

  /* ---------- contas ---------- */
  const dentroDaTela = (p, r = 0) => p && p[2] > 0.05 && p[0] > -r && p[0] < W + r && p[1] > -r && p[1] < H + r;
  T.conta_ = () => {
    const g = T.g; T.g = null; const n = g.n, ruim = [];
    const acha = (tipo, quem, i, px, mais = '') => ruim.push({ tipo, quem, t: +((g.t[i] - g.t[0]) / 1000).toFixed(2), px: +px.toFixed(1), mais });
    const cob = (i) => g.cob[i] || g.cob[i - 1] || g.cob[i + 1];
    // câmera: quanto a vista anda e vira por quadro (em pontos da tela)
    const camPulo = new Array(n).fill(0);
    const anda = g.cam.map((c, i) => { if (!i) return 0; const a = g.cam[i - 1]; const d = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const q = Math.abs(c[3] * a[3] + c[4] * a[4] + c[5] * a[5] + c[6] * a[6]); return d * 160 + (2 * Math.acos(Math.min(1, q)) * H) / ((c[7] * Math.PI) / 180) + Math.abs(c[7] - a[7]) * 20; });
    const fora = (d, i, piso, vezes) => { const r = (j) => (j > 0 && j < n && g.dt[j] > 0 ? (d[j] / g.dt[j]) * g.dt[i] : 0); return d[i] > piso && d[i] > vezes * Math.max(r(i - 1), r(i + 1), 1.5); };
    for (let i = 1; i < n; i++) if (!cob(i) && fora(anda, i, 6, 3)) { camPulo[i] = 1; acha('câmera', 'vista', i, anda[i]); }
    for (let i = 2; i < n; i++) if (!cob(i) && !camPulo[i] && !camPulo[i - 1] && anda[i - 1] / g.dt[i - 1] > 420 && anda[i] / g.dt[i] < 0.12 * (anda[i - 1] / g.dt[i - 1])) acha('freada', 'vista', i, anda[i - 1]);
    // bichos
    for (const b of g.bichos.values()) {
      const vistos = [];
      const alto = Math.max(...Array.from(b.pts.topo ?? [], (q, i) => (q && b.pts.peE?.[i] ? Math.hypot(q[0] - b.pts.peE[i][0], q[1] - b.pts.peE[i][1]) : 0)), 0);
      // quem cai de um pulo para no chão de uma vez, e está certo: o corpo inteiro vinha descendo
      const q0 = b.pts.quadril ?? [], pousou = (i) => q0[i - 1] && q0[i - 2] && q0[i - 1][1] - q0[i - 2][1] > 0.004 * alto && Math.abs(q0[i - 1][0] - q0[i - 2][0]) < 0.06 * alto;
      for (const [nome, p] of Object.entries(b.pts)) {
        const d = p.map((q, i) => (i && p[i - 1] && q ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0));
        for (let i = 1; i < n; i++) d[i] ??= 0;
        let seguidos = 0, amp = 0;
        for (let i = 1; i < n; i++) {
          if (!p[i] || !p[i - 1] || cob(i) || camPulo[i] || !dentroDaTela(p[i], 60)) { seguidos = 0; continue; }
          if (fora(d, i, 9, 3)) vistos.push([i, nome, d[i], 'salto']);
          else if (i > 1 && !camPulo[i - 1] && !pousou(i) && d[i - 1] / g.dt[i - 1] > 520 && d[i] / g.dt[i] < 0.08 * (d[i - 1] / g.dt[i - 1])) vistos.push([i, nome, d[i - 1], 'freada']);
          const a = p[i - 2];
          if (a && d[i] > 1.6 && d[i - 1] > 1.6 && ((p[i][0] - p[i - 1][0]) * (p[i - 1][0] - a[0]) + (p[i][1] - p[i - 1][1]) * (p[i - 1][1] - a[1])) < -0.5 * d[i] * d[i - 1]) { seguidos++; amp = Math.max(amp, d[i]); if (seguidos === 4) vistos.push([i, nome, amp, 'tremor']); } else { seguidos = 0; amp = 0; }
        }
      }
      // junta os pontos do mesmo quadro numa linha só
      const por = new Map();
      for (const v of vistos) { const c = `${v[3]}${v[0]}`; const j = por.get(c); if (j) { j[1] += `,${v[1]}`; j[2] = Math.max(j[2], v[2]); } else por.set(c, [...v]); }
      for (const [i, nome, px, tipo] of por.values()) acha(tipo, `${b.quem}: ${nome}`, i, px);
      const some = (i) => alto > 0 && b.pts.topo?.[i] && b.pts.peE?.[i] && Math.hypot(b.pts.topo[i][0] - b.pts.peE[i][0], b.pts.topo[i][1] - b.pts.peE[i][1]) < 0.45 * alto; // já vinha encolhendo, ou começou pequeno
      if (b.ini > 0 && !some(b.ini) && b.pts.cabeca && !cob(b.ini) && dentroDaTela(b.pts.cabeca[b.ini])) acha('aparece', b.quem, b.ini, 99);
      if (b.ate < n - 1 && !some(b.ate) && b.pts.cabeca && !cob(b.ate + 1) && dentroDaTela(b.pts.cabeca[b.ate])) acha('some', b.quem, b.ate + 1, 99);
      // dura: um segundo e meio sem nada andar um ponto e meio (quem está longe mexe menos pontos)
      let ini = 1;
      const pouco = 1.5 * Math.min(1, Math.max(0.2, alto / 220));
      for (let i = 1; i < n; i++) {
        let soma = 0;
        for (const p of Object.values(b.pts)) if (p[i] && p[ini]) soma = Math.max(soma, Math.hypot(p[i][0] - p[ini][0], p[i][1] - p[ini][1]));
        if (!b.pts.cabeca?.[ini] || soma > pouco || cob(i) || !dentroDaTela(b.pts.cabeca?.[i])) { ini = i; continue; }
        if (g.t[i] - g.t[ini] > 1500) { { let z = 0; for (const p of Object.values(b.pts)) if (p[i] && p[ini]) z = Math.max(z, Math.hypot(p[i][0] - p[ini][0], p[i][1] - p[ini][1])); acha('dura', b.quem, ini, z, `em 1,5 s (altura ${alto.toFixed(0)}, pouco é ${pouco.toFixed(1)})`); } while (i < n && g.t[i] - g.t[ini] < 6000) i++; ini = i; }
      }
      // pé no chão: o mais baixo dos dois não pode deslizar enquanto o corpo anda
      let [desl, cam, apoio] = [0, 0, null];
      const { peE, peD } = b.pts, c = b.chao;
      // correndo, os dois pés ficam um instante no ar: só conta o que está mesmo no chão
      const alt = (p, i) => (p?.[i] && c[i] ? p[i][4] - c[i][1] : 9);
      let piso = 9, corpo = 0;
      if (peE && peD) for (let i = 0; i < n; i++) if (c[i]) { piso = Math.min(piso, alt(peE, i), alt(peD, i)); corpo = Math.max(corpo, alt(b.pts.topo, i) % 9); }
      if (peE && peD) for (let i = 2; i < n; i++) {
        if (!c[i] || !c[i - 1] || cob(i) || g.monta[i]) continue;
        const an = Math.hypot(c[i][0] - c[i - 1][0], c[i][2] - c[i - 1][2]);
        const [y0, y1] = [c[Math.max(b.ini, i - 6)], c[Math.min(b.ate, i + 6)]].map((q) => q?.[1] ?? c[i][1]);
        // no ar, subindo ou sentada num brinquedo não é andar
        if (an / g.dt[i] < 0.25 || an / g.dt[i] > 9 || Math.abs(c[i][1] - c[i - 1][1]) / g.dt[i] > 0.3 || Math.abs(y0 - c[i][1]) + Math.abs(y1 - c[i][1]) > 0.08) continue;
        // virando no lugar o pé roda com o corpo
        const vira = c[i][3] - c[i - 1][3]; if (Math.abs(Math.atan2(Math.sin(vira), Math.cos(vira))) / g.dt[i] > 2.5) { apoio = null; continue; }
        const pe = peE[i][4] + peE[i - 1][4] < peD[i][4] + peD[i - 1][4] ? peE : peD;
        const trocou = pe !== apoio; apoio = pe;
        if (trocou) continue; // no quadro da troca o pé ainda vem do ar
        if (Math.max(alt(pe, i), alt(pe, i - 1)) > piso + 0.05 * corpo) continue;
        cam += an; desl += Math.hypot(pe[i][3] - pe[i - 1][3] + g.longe[i] - g.longe[i - 1], pe[i][5] - pe[i - 1][5]);
      }
      if (cam > 0.8) { const q = (desl / cam) * 100; if (q > 45) acha('escorrega', b.quem, 1, q, `% do caminho (${cam.toFixed(1)} m)`); T.escorrega = `${b.quem} ${q.toFixed(0)}%`; }
    }
    // coisas
    const junto = new Map();
    for (const [o, s] of g.coisas) {
      const nota = (tipo, i, px) => { const c = `${tipo}|${i}`; const j = junto.get(c); const nome = s.nome; if (j) { j.n++; if (px > j.px) { j.px = px; j.nome = nome; } } else junto.set(c, { tipo, i, px, nome, corpo: s.corpo, n: 1 }); };
      const p = s.p;
      let r = null;
      const piso = s.corpo ? 26 : 11; // olho que pisca e boca que abre são do rosto; roupa e coisa na mão contam
      for (let i = 1; i < n; i++) {
        const [a, q] = [p[i - 1], p[i]];
        if (cob(i) || camPulo[i]) continue;
        if (!a && q && q[2] > piso && dentroDaTela([q[0], q[1], 1])) nota('aparece', i, q[2]);
        else if (a && !q && a[2] > piso && dentroDaTela([a[0], a[1], 1])) nota('some', i, a[2]);
        else if (a && q && q[2] > 6 && a[2] > 6 && !s.corpo) {
          if (!r) { r = p.map((x, j) => (j && p[j - 1] && x ? Math.hypot(x[0] - p[j - 1][0], x[1] - p[j - 1][1]) : 0)); for (let j = 0; j < n; j++) r[j] ??= 0; }
          if (dentroDaTela([q[0], q[1], q[3]], q[2]) && dentroDaTela([a[0], a[1], a[3]], a[2]) && fora(r, i, 9, 3)) nota('salto', i, r[i]);
        }
      }
    }
    // olho aberto que vira olho fechado: troca no mesmo quadro, do mesmo tamanho
    for (const j of [...junto.values()]) if (j.tipo === 'some') { const k = junto.get(`aparece|${j.i}`); if (k && j.corpo && k.corpo && Math.abs(k.px - j.px) < 0.15 * j.px) { junto.delete(`aparece|${j.i}`); junto.delete(`some|${j.i}`); } }
    for (const j of junto.values()) acha(j.tipo, `coisa ${j.nome}${j.n > 1 ? ` +${j.n - 1}` : ''}`, j.i, j.px);
    return ruim.sort((a, b) => a.t - b.t);
  };
}

if (require.main !== module) module.exports = { dentro }; // o relógio de mentira serve também ao testes/ocupa.cjs
else (async () => {
  let ruim = 0;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => { ruim++; console.log('FALHOU erro', e.message.slice(0, 300)); });
  await p.addInitScript(dentro);
  const e0 = { aprendeu: true, nome: 'Pipoca', sexo: 'menina', cor: '', moedas: 400, xp: +(process.env.XP || 700), fome: 60, sede: 60, banho: 80, alegria: 66, sono: 70, tem: [], idade: 1, ...cenas[parte]?.estado };
  await p.addInitScript((s) => { if (localStorage.getItem('capivara.perfis')) return; localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]'); localStorage.setItem('capivara.v1.a', JSON.stringify({ usa: { cabeca: '', corpo: '', rosto: '' }, recorde: 0, som: true, ...s, quando: Date.now() })); }, e0);
  await p.goto(`http://localhost:${process.env.PORTA || 4330}/?teste&festa=nenhuma${parte === 'abertura' ? '&filme' : ''}`);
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
  await p.evaluate((r) => { __T.prende(); __T.ritmo = r; }, ritmo);
  const J = {
    p, ev: (f, a) => p.evaluate(f, a),
    anda: (s) => p.evaluate((s) => __T.anda(s), s),
    clica: (q) => p.evaluate((q) => { const x = document.querySelector(q); if (!x) throw new Error(`não achei ${q}`); x.click(); }, q),
    ate: (f, s = 20, a) => p.evaluate(([f, s, a]) => { const g = eval(`(${f})`); return __T.espera(() => g(a), s); }, [String(f), s, a]),
    vai: async (l) => { await p.evaluate((l) => __capi.vai(l), l); await J.anda(2.4); },
    poe: (v) => p.evaluate((v) => { Object.assign(__capi.e, v); }, v),
    livre: () => J.ate(() => !__capi.mexe.ocupado && !__capi.capi.agindo && !__capi.capi.ocupada && !document.querySelector('#cortina'), 14),
  };
  const conta = {};
  /** Uma cena: arruma, começa a gravar, faz, e mostra o que achou. */
  const cena = async (nome, faz, antes) => {
    if (process.env.SO && !nome.includes(process.env.SO)) return;
    await p.evaluate((n) => { let s = 7; for (const c of n) s = (s * 31 + c.charCodeAt(0)) | 0; __T.semeia(s); }, nome);
    try {
      if (antes) await antes();
      await p.evaluate((f) => { __T.escorrega = ''; if (f) __T.tiras(...f); __T.comeca(); }, TIRA && [+(process.env.DE || 0), +(process.env.CADA || 0.2), +(process.env.N || 12)]);
      await J.anda(0.1); // três quadros de antes, para ver a pose saltar no próprio toque
      await faz();
    } catch (e) { ruim++; console.log('FALHOU', nome, e.message.slice(0, 200)); }
    if (TIRA) { const u = await p.evaluate(() => { const f = __T.tira.f; __T.tira = null; return f.toDataURL('image/jpeg', 0.86); }); fs.writeFileSync(`${TIRA}/${parte}-${nome.replace(/[^\wà-ú]+/gi, '_')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
    const r = await p.evaluate(() => { const s = __T.g ? [__T.g.n, __T.conta_()] : [0, []]; return { q: s[0], l: s[1], e: __T.escorrega }; });
    const l = r.l.filter((x) => !cenas.PODE.some(([t, q, c, ate = 99]) => (!t || t === x.tipo) && q.test(x.quem) && (!c || c.test(nome)) && x.t <= ate));
    ruim += l.length;
    for (const x of l) conta[x.tipo] = (conta[x.tipo] ?? 0) + 1;
    console.log(l.length ? 'FALHOU' : 'ok    ', nome, `(${r.q} quadros${r.e ? `, pé escorrega: ${r.e}` : ''})`);
    for (const x of l.slice(0, +(process.env.LINHAS || 14))) console.log(`        ${x.tipo.padEnd(9)} ${String(x.t).padStart(5)} s  ${String(x.px).padStart(6)}  ${x.quem} ${x.mais}`);
    if (l.length > 14 && !process.env.LINHAS) console.log(`        … e mais ${l.length - 14}`);
  };
  /** A mesma coisa duas vezes: a primeira não pode pesar muito mais do que a segunda. */
  const pesa = async (nome, faz, antes) => {
    if (process.env.SO && !nome.includes(process.env.SO)) return;
    const vez = [];
    for (let i = 0; i < 2; i++) {
      try {
        if (antes) await antes();
        if (!i) await p.evaluate(() => { const k = __capi; k.rend.shadowMap.needsUpdate = true; k.rend.render(k.cena, k.cam); }); // o que já está à vista a cortina prepara
        await p.evaluate((desenha) => { __T.m = { desenha, de: __T.agora, n: 0, programas: [], malhas: 0, imagens: 0, conta: [] }; }, !i);
        await faz();
      } catch (e) { ruim++; console.log('FALHOU', nome, e.message.slice(0, 200)); }
      vez.push(await p.evaluate(() => { const m = __T.m; __T.m = null; const pior = (l) => l.slice().sort((a, b) => b[0] - a[0])[0] ?? [0, 0], meio = (l) => (l.map((x) => x[0]).sort((a, b) => a - b)[l.length >> 1] ?? 0); return { ...m, conta: [...pior(m.conta), meio(m.conta)] }; }));
    }
    const [a, b] = vez, mal = a.programas.length > 0 || a.conta[0] > Math.max(25, 3 * b.conta[0]);
    if (mal) ruim++;
    const ms = (q) => `${q.conta[0].toFixed(0)} ms aos ${q.conta[1]} s`;
    console.log(mal ? 'FALHOU' : 'ok    ', nome, `programas ${a.programas.length}, malhas ${a.malhas}, imagens ${a.imagens}, pior conta ${ms(a)}, na segunda vez ${ms(b)} (normal ${b.conta[2].toFixed(1)})`);
    if (a.programas.length) console.log(`        ${a.programas.join(', ')}`);
  };
  if (parte === 'tempo') await p.evaluate(() => { __capi.rend.setPixelRatio(0.25); __capi.rend.domElement.style.visibility = 'hidden'; __capi.desenha(true); });
  await cenas[parte].faz({ ...J, cena: parte === 'tempo' ? pesa : cena });
  await b.close();
  console.log(parte, ritmo, ruim ? `PROBLEMAS ${ruim} ${JSON.stringify(conta)}` : 'TUDO OK');
  process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log(parte, 'QUEBROU', e.message.slice(0, 500)); process.exit(1); });
