// o medidor de testes/ocupa.cjs, que vai para dentro da página (pede o relógio de mentira de testes/trancos.cjs)
// Cada bicho tem um molde: o corpo parado, cortado em cubinhos de 3,5 cm, onde cada cubinho sabe a que distância está da pele e de que osso é.
// A cada quadro, os pontos da superfície de cada objeto perto do bicho (e da pele dos outros bichos) são levados para dentro do molde por cada osso:
// ponto que cai do lado de dentro da pele é coisa atravessando o corpo, e a distância até a pele é quanto entrou.
module.exports = function medidor() {
  const O = (window.__O = { liga: false, acha: new Map(), pes: new Map(), n: 0, ms: 0, foto: null, limite: 0.05, pula: [], cada: 2 });
  const H = 0.035, BANDA = 3, PASSO = 0.035;
  const vet = () => new (__capi.capi.raiz.position.constructor)();
  const mat4 = () => new (__capi.capi.raiz.matrixWorld.constructor)();

  /* ---------- triângulos em árvore, para achar depressa os que estão perto ---------- */
  const arvores = new WeakMap();
  function arvore(g) {
    const pos = g.attributes.position, ver = (pos.version ?? 0) + (g.index?.version ?? 0) * 1e4;
    let a = arvores.get(g);
    if (a && a.ver === ver && a.p === pos.array) return a;
    const p = pos.array, st = pos.itemSize ?? 3, ix = g.index ? g.index.array : null, dr = g.drawRange;
    const total = ix ? ix.length : pos.count, ini = dr?.start ?? 0, fim = Math.min(total, ini + (dr?.count ?? Infinity)), n = Math.max(0, Math.floor((fim - ini) / 3));
    if (!n || n > 400000) return null;
    const t = new Uint32Array(n), cx = new Float32Array(n * 3), v = new Uint32Array(n * 3);
    for (let i = 0; i < n; i++) { t[i] = i; for (let k = 0; k < 3; k++) { const q = (ix ? ix[ini + i * 3 + k] : ini + i * 3 + k); v[i * 3 + k] = q; for (let e = 0; e < 3; e++) cx[i * 3 + e] += p[q * st + e] / 3; } }
    const nos = []; // [minx,miny,minz,maxx,maxy,maxz, esq|ini, dir|-fim]
    const faz = (a, b, fundo) => {
      const no = new Float64Array(8); no[0] = no[1] = no[2] = Infinity; no[3] = no[4] = no[5] = -Infinity;
      for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { const q = v[t[i] * 3 + k] * st; for (let e = 0; e < 3; e++) { const x = p[q + e]; if (x < no[e]) no[e] = x; if (x > no[3 + e]) no[3 + e] = x; } }
      const id = nos.push(no) - 1;
      if (b - a <= 8 || fundo > 40) { no[6] = a; no[7] = -b; return id; }
      const d = [no[3] - no[0], no[4] - no[1], no[5] - no[2]], e = d[0] > d[1] && d[0] > d[2] ? 0 : d[1] > d[2] ? 1 : 2, m = (no[e] + no[e + 3]) / 2;
      let i = a, j = b - 1; while (i <= j) { if (cx[t[i] * 3 + e] < m) i++; else { const x = t[i]; t[i] = t[j]; t[j--] = x; } }
      if (i === a || i === b) { t.subarray(a, b).sort((x, y) => cx[x * 3 + e] - cx[y * 3 + e]); i = (a + b) >> 1; }
      no[6] = faz(a, i, fundo + 1); no[7] = faz(i, b, fundo + 1); return id;
    };
    faz(0, n, 0);
    a = { ver, p, st, t, v, nos, n }; arvores.set(g, a); return a;
  }
  /** Todos os triângulos que encostam na caixa. */
  function perto(a, c, f) {
    const fila = [0];
    while (fila.length) { const no = a.nos[fila.pop()]; if (no[0] > c[3] || no[1] > c[4] || no[2] > c[5] || no[3] < c[0] || no[4] < c[1] || no[5] < c[2]) continue; if (no[7] <= 0) { for (let i = no[6]; i < -no[7]; i++) f(a.t[i]); } else fila.push(no[6], no[7]); }
  }
  /** Raio: a menor distância até um triângulo, ou infinito. */
  function raio(a, o, d, max) {
    let melhor = max; const inv = [1 / d[0], 1 / d[1], 1 / d[2]], fila = [0], { p, st, v } = a;
    while (fila.length) {
      const no = a.nos[fila.pop()]; let t0 = 0, t1 = melhor;
      for (let e = 0; e < 3 && t0 <= t1; e++) { let x = (no[e] - o[e]) * inv[e], y = (no[e + 3] - o[e]) * inv[e]; if (x > y) [x, y] = [y, x]; if (x > t0) t0 = x; if (y < t1) t1 = y; }
      if (!(t0 <= t1)) continue;
      if (no[7] > 0) { fila.push(no[6], no[7]); continue; }
      for (let i = no[6]; i < -no[7]; i++) {
        const q = a.t[i] * 3, A = v[q] * st, B = v[q + 1] * st, C = v[q + 2] * st;
        const e1x = p[B] - p[A], e1y = p[B + 1] - p[A + 1], e1z = p[B + 2] - p[A + 2], e2x = p[C] - p[A], e2y = p[C + 1] - p[A + 1], e2z = p[C + 2] - p[A + 2];
        const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
        const tx = o[0] - p[A], ty = o[1] - p[A + 1], tz = o[2] - p[A + 2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (w < 0 || u + w > 1) continue;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det; if (t > 1e-5 && t < melhor) melhor = t;
      }
    }
    return melhor;
  }

  /* ---------- o molde do corpo ---------- */
  const moldes = new WeakMap();
  function molde(malha, gordura) {
    const g = malha.geometry; let l = moldes.get(g.attributes.position); if (!l) moldes.set(g.attributes.position, (l = new Map()));
    const w = Math.round(gordura * 4) / 4; if (l.has(w)) return l.get(w);
    const n = g.attributes.position.count, p = Float32Array.from(g.attributes.position.array), z = g.attributes.aZona?.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ix = g.index.array;
    if (w && z) { const k = w * (w > 0 ? 0.36 : 0.24), sm = (a, b, x) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
      for (let i = 0; i < n; i++) { const [x, y, c] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], meio = Math.exp(-(((y - 0.58) / 0.34) ** 2)) * (1 - Math.min(1, z[i * 3] + z[i * 3 + 1])), r = z[i * 3 + 1] * Math.exp(-(((y - 1.22) / 0.2) ** 2)) * sm(0.2, 0.46, Math.abs(x)); p[i * 3] += x * k * (meio + 0.42 * r); p[i * 3 + 2] += c * k * meio + k * 0.24 * meio * sm(0.05, 0.4, c); } }
    const dono = new Uint8Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) !== undefined && sw.getComponent(i, k) > m) { m = sw.getComponent(i, k); dono[i] = si.getComponent(i, k); } }
    const mn = [9, 9, 9], mx = [-9, -9, -9]; for (let i = 0; i < n * 3; i++) { mn[i % 3] = Math.min(mn[i % 3], p[i]); mx[i % 3] = Math.max(mx[i % 3], p[i]); }
    const h = H * Math.min(1, (mx[1] - mn[1]) / 2 + 0.2), o = mn.map((x) => x - h * 1.5), d = mx.map((x, e) => Math.ceil((x - o[e]) / h) + 2), T = d[0] * d[1] * d[2];
    const dist = new Float32Array(T).fill(9), dn = new Uint8Array(T), par = [new Uint8Array(T), new Uint8Array(T), new Uint8Array(T)], id = (x, y, c) => x + d[0] * (y + d[1] * c);
    const ab = [0, 0, 0], ac = [0, 0, 0], q = [0, 0, 0];
    for (let t = 0; t < ix.length; t += 3) {
      const V = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3]; const a = [p[V[0]], p[V[0] + 1], p[V[0] + 2]];
      const lo = [0, 0, 0], hi = [0, 0, 0];
      for (let e = 0; e < 3; e++) { const x = [p[V[0] + e], p[V[1] + e], p[V[2] + e]]; lo[e] = Math.max(0, Math.floor((Math.min(...x) - o[e]) / h) - BANDA); hi[e] = Math.min(d[e] - 1, Math.ceil((Math.max(...x) - o[e]) / h) + BANDA); ab[e] = p[V[1] + e] - a[e]; ac[e] = p[V[2] + e] - a[e]; }
      const AA = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2, CC = ac[0] ** 2 + ac[1] ** 2 + ac[2] ** 2, AC = ab[0] * ac[0] + ab[1] * ac[1] + ab[2] * ac[2], den = AA * CC - AC * AC || 1e-12;
      const arest = (dx, dy, dz, ex, ey, ez, L) => { const s = Math.min(1, Math.max(0, (dx * ex + dy * ey + dz * ez) / (L || 1e-12))); return (dx - ex * s) ** 2 + (dy - ey * s) ** 2 + (dz - ez * s) ** 2; };
      const bc = [ac[0] - ab[0], ac[1] - ab[1], ac[2] - ab[2]], BC = bc[0] ** 2 + bc[1] ** 2 + bc[2] ** 2;
      for (let c = lo[2]; c <= hi[2]; c++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++) {
        const dx = o[0] + x * h - a[0], dy = o[1] + y * h - a[1], dz = o[2] + c * h - a[2], d1 = dx * ab[0] + dy * ab[1] + dz * ab[2], d2 = dx * ac[0] + dy * ac[1] + dz * ac[2], u = (CC * d1 - AC * d2) / den, w2 = (AA * d2 - AC * d1) / den;
        let r;
        if (u >= 0 && w2 >= 0 && u + w2 <= 1) r = (dx - ab[0] * u - ac[0] * w2) ** 2 + (dy - ab[1] * u - ac[1] * w2) ** 2 + (dz - ab[2] * u - ac[2] * w2) ** 2;
        else r = Math.min(arest(dx, dy, dz, ab[0], ab[1], ab[2], AA), arest(dx, dy, dz, ac[0], ac[1], ac[2], CC), arest(dx - ab[0], dy - ab[1], dz - ab[2], bc[0], bc[1], bc[2], BC));
        const i = id(x, y, c); r = Math.sqrt(r); if (r < dist[i]) { dist[i] = r; dn[i] = dono[V[0] / 3]; }
      }
      // paridade: cada coluna que o triângulo cruza vira do avesso dali em diante
      for (let e = 0; e < 3; e++) {
        const [f, k] = [(e + 1) % 3, (e + 2) % 3], P = V.map((v) => [p[v + f], p[v + k], p[v + e]]);
        const ar = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]); if (Math.abs(ar) < 1e-14) continue;
        const f0 = Math.ceil((Math.min(P[0][0], P[1][0], P[2][0]) - o[f] - 1e-4) / h), f1 = Math.floor((Math.max(P[0][0], P[1][0], P[2][0]) - o[f] + 1e-4) / h), k0 = Math.ceil((Math.min(P[0][1], P[1][1], P[2][1]) - o[k] - 1e-4) / h), k1 = Math.floor((Math.max(P[0][1], P[1][1], P[2][1]) - o[k] + 1e-4) / h);
        for (let i = Math.max(0, f0); i <= f1; i++) for (let j = Math.max(0, k0); j <= k1; j++) {
          const X = o[f] + i * h + 1.7e-5, Y = o[k] + j * h + 2.3e-5, u = ((X - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (Y - P[0][1])) / ar, s = ((P[1][0] - P[0][0]) * (Y - P[0][1]) - (X - P[0][0]) * (P[1][1] - P[0][1])) / ar; if (u < 0 || s < 0 || u + s >= 1) continue;
          const Z = P[0][2] + u * (P[1][2] - P[0][2]) + s * (P[2][2] - P[0][2]), m = Math.min(d[e], Math.max(0, Math.ceil((Z - o[e]) / h)));
          q[f] = i; q[k] = j; for (let r = m; r < d[e]; r++) { q[e] = r; par[e][id(q[0], q[1], q[2])] ^= 1; }
        }
      }
    }
    for (let i = 0; i < T; i++) if (par[0][i] + par[1][i] + par[2][i] >= 2) dist[i] = dist[i] === 9 ? -9 : -dist[i];
    for (let v = 0, mudou = true; mudou && v < 40; v++) { mudou = false; for (let c = 1; c < d[2] - 1; c++) for (let y = 1; y < d[1] - 1; y++) for (let x = 1; x < d[0] - 1; x++) { const i = id(x, y, c); if (dist[i] > 0) continue; for (const j of [i - 1, i + 1, i - d[0], i + d[0], i - d[0] * d[1], i + d[0] * d[1]]) if (dist[j] > -9 && dist[j] < 9 && dist[j] - h > dist[i]) { dist[i] = dist[j] - h; dn[i] = dn[j]; mudou = true; } } }
    // a esfera de cada osso (no corpo parado) e uns pontos da pele, para medir contra os outros bichos
    const ossos = malha.skeleton.bones.length, cx = Array.from({ length: ossos }, () => [9, 9, 9, -9, -9, -9]);
    for (let c = 0; c < d[2]; c++) for (let y = 0; y < d[1]; y++) for (let x = 0; x < d[0]; x++) { const i = id(x, y, c); if (dist[i] > 0) continue; const b = cx[dn[i]]; if (!b) continue; [x, y, c].forEach((k, e) => { const r = o[e] + k * h; if (r < b[e]) b[e] = r; if (r > b[e + 3]) b[e + 3] = r; }); }
    const pele = []; const pas = Math.max(1, Math.floor(n / 1500)); for (let i = 0; i < n; i += pas) pele.push(i);
    const pes = []; for (let i = 0; i < n; i++) if ((ossos > 9 ? dono[i] === 6 || dono[i] === 7 : dono[i] >= 4) && p[i * 3 + 1] < mn[1] + 0.05 * (mx[1] - mn[1])) pes.push(i);
    const m = { dist, dn, o, d, h, cx, p, si, sw, dono, pele, pes: pes.filter((_, i) => i % Math.max(1, Math.floor(pes.length / 60)) === 0), alto: mx[1] - mn[1], ossos };
    l.set(w, m); return m;
  }

  /* ---------- quem está em cena ---------- */
  const PARTE = ['barriga', 'cabeça', 'orelha', 'orelha', 'braço', 'braço', 'pé', 'pé', 'peito', 'mão', 'mão'];
  const PARTE_PET = ['barriga', 'cabeça', 'orelha', 'orelha', 'pata', 'pata', 'pata', 'pata', 'rabo'];
  const parte = (b, x, y, z) => { if (b.m.ossos < 11) return PARTE_PET[b.osso] ?? 'corpo'; if (b.osso === 1 && z > 0.3 && y < 1.5) return 'focinho'; if (b.osso === 0 && z < -0.15) return 'bumbum'; return PARTE[b.osso] ?? 'corpo'; };
  const nomeCor = (o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return `${m?.name ? m.name + ' ' : ''}#${m?.color?.getHexString?.() ?? ''}`; };
  const caminho = (o) => { const l = []; for (let x = o; x && x.parent; x = x.parent) if (x.name && l.at(-1) !== x.name) l.push(x.name); return `${l.reverse().slice(-3).join('/') || 'peça'} ${o.geometry.type.replace('Geometry', '')} ${nomeCor(o)}`; };
  const invisivel = (o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return !m || m.visible === false || m.colorWrite === false || (m.transparent && (m.opacity < 0.86 || m.depthWrite === false) && !/vidro|glass/i.test(m.name)) || m.type === 'ShaderMaterial' && m.transparent; };
  function junta() {
    const k = __capi, bichos = [], coisas = [], vistos = new Map();
    const anda = (o, dono) => {
      if (!o.visible) return;
      if (o.isSkinnedMesh) { if (!vistos.has(o.skeleton)) { const b = { malha: o, raiz: o.parent, esq: o.skeleton }; vistos.set(o.skeleton, b); bichos.push(b); } return; }
      if (o.isBone) return; // o que está preso no corpo (roupa, olho, coisa na mão) é dele
      if (o.isMesh && o.geometry?.attributes?.position && !invisivel(o)) coisas.push(o);
      for (const f of o.children) anda(f);
    };
    for (const o of k.cena.children) { if (o.isMesh && o.parent === k.cena) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius * o.scale.x < 0.16) continue; } anda(o); } // bolha, coração, brilho
    for (const b of bichos) {
      const eu = b.esq === k.capi.corpo.skeleton; b.eu = eu;
      b.nome = eu ? 'ela' : (k.amigos.find((a) => a.corpo?.skeleton === b.esq)?.especie ?? (b.esq.bones.length < 11 ? 'mascote' : `bicho${b.malha.geometry.attributes.position.count}`));
      b.m = molde(b.malha, eu ? k.capi.peso : 0);
    }
    return [bichos, coisas];
  }
  const inverte = (m) => { const r = O.tmp ??= mat4(); return r.copy(m).invert().elements.slice(); };
  const esc = (e) => Math.cbrt(Math.abs(e[0] * (e[5] * e[10] - e[6] * e[9]) - e[4] * (e[1] * e[10] - e[2] * e[9]) + e[8] * (e[1] * e[6] - e[2] * e[5])));
  function prepara(b) {
    b.ossos = []; b.cx = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]; b.tam = esc(b.raiz.matrixWorld.elements) * (b.eu ? __capi.capi.tamanho : 1);
    const M = (O.tm ??= mat4());
    b.esq.bones.forEach((o, i) => {
      M.multiplyMatrices(o.matrixWorld, b.esq.boneInverses[i]); const e = M.elements.slice(); b.ossos[i] = { e, i: null, k: esc(e) };
      const c = b.m.cx[i]; if (!c || c[0] > c[3]) return; b.ossos[i].i = inverte(M); const w = (b.ossos[i].w = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]);
      for (let q = 0; q < 8; q++) { const x = c[q & 1 ? 3 : 0], y = c[q & 2 ? 4 : 1], z = c[q & 4 ? 5 : 2]; for (let k = 0; k < 3; k++) { const v = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k]; if (v < w[k]) w[k] = v; if (v > w[k + 3]) w[k + 3] = v; } }
      for (let k = 0; k < 3; k++) { b.cx[k] = Math.min(b.cx[k], w[k]); b.cx[k + 3] = Math.max(b.cx[k + 3], w[k + 3]); }
    });
  }
  /** Quanto o ponto do mundo está dentro do bicho (0 = fora). Guarda em `achou` o osso e o lugar no corpo parado. */
  const achou = { osso: 0, x: 0, y: 0, z: 0 };
  function fundo(b, x, y, z) {
    let melhor = 0; const { dist, dn, o, d, h } = b.m;
    for (let i = 0; i < b.ossos.length; i++) {
      const B = b.ossos[i], w = B.w; if (!w || x < w[0] || y < w[1] || z < w[2] || x > w[3] || y > w[4] || z > w[5]) continue;
      const e = B.i, X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      const gx = (X - o[0]) / h, gy = (Y - o[1]) / h, gz = (Z - o[2]) / h, ix = Math.floor(gx), iy = Math.floor(gy), iz = Math.floor(gz); if (ix < 0 || iy < 0 || iz < 0 || ix >= d[0] - 1 || iy >= d[1] - 1 || iz >= d[2] - 1) continue;
      const q = Math.round(gx) + d[0] * (Math.round(gy) + d[1] * Math.round(gz)); if (dn[q] !== i || dist[q] > h) continue;
      const a = ix + d[0] * (iy + d[1] * iz), [u, v, s] = [gx - ix, gy - iy, gz - iz], dy = d[0], dz = d[0] * d[1];
      const f = ((dist[a] * (1 - u) + dist[a + 1] * u) * (1 - v) + (dist[a + dy] * (1 - u) + dist[a + dy + 1] * u) * v) * (1 - s) + ((dist[a + dz] * (1 - u) + dist[a + dz + 1] * u) * (1 - v) + (dist[a + dz + dy] * (1 - u) + dist[a + dz + dy + 1] * u) * v) * s;
      if (-f * B.k > melhor) { melhor = -f * B.k; achou.osso = i; achou.x = X; achou.y = Y; achou.z = Z; }
    }
    return melhor;
  }

  /* ---------- um quadro ---------- */
  const eCam = () => { const k = __capi; return k.filme()?.cam ?? k.cam; };
  const naTela = (x, y, z) => { const c = eCam(), v = (O.v ??= vet()).set(x, y, z).applyMatrix4(c.matrixWorldInverse); const fz = -v.z; v.applyMatrix4(c.projectionMatrix); return [(v.x * 0.5 + 0.5) * innerWidth, (0.5 - v.y * 0.5) * innerHeight, fz]; };
  const pxPorMetro = (fz) => innerHeight / (2 * fz * Math.tan((eCam().fov * Math.PI) / 360));
  /** Dá para ver este ponto da câmera do jogo? Nem o corpo nem outra coisa na frente. */
  function vejo(x, y, z, bichos, malhas) {
    const c = eCam().matrixWorld.elements, o = [c[12], c[13], c[14]], t = naTela(x, y, z); if (t[2] < 0.05 || t[0] < 0 || t[0] > innerWidth || t[1] < 0 || t[1] > innerHeight) return false;
    let d = [x - o[0], y - o[1], z - o[2]]; const L = Math.hypot(...d); d = d.map((v) => v / L);
    for (const b of bichos) for (let q = 0.03 * b.tam; q < 2.2 * b.tam; q += 0.045 * b.tam) if (fundo(b, x - d[0] * q, y - d[1] * q, z - d[2] * q) > 0.03 * b.tam) return false;
    for (const m of malhas) {
      const a = arvore(m.geometry); if (!a || m.isInstancedMesh) continue;
      const i = inverte(m.matrixWorld), lo = [i[0] * o[0] + i[4] * o[1] + i[8] * o[2] + i[12], i[1] * o[0] + i[5] * o[1] + i[9] * o[2] + i[13], i[2] * o[0] + i[6] * o[1] + i[10] * o[2] + i[14]], ld = [i[0] * d[0] + i[4] * d[1] + i[8] * d[2], i[1] * d[0] + i[5] * d[1] + i[9] * d[2], i[2] * d[0] + i[6] * d[1] + i[10] * d[2]];
      if (raio(a, lo, ld, L - 0.06) < L - 0.06) return false;
    }
    return true;
  }
  const cxLocal = (c, i) => { const r = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]; for (let q = 0; q < 8; q++) { const x = c[q & 1 ? 3 : 0], y = c[q & 2 ? 4 : 1], z = c[q & 4 ? 5 : 2]; for (let k = 0; k < 3; k++) { const v = i[k] * x + i[4 + k] * y + i[8 + k] * z + i[12 + k]; if (v < r[k]) r[k] = v; if (v > r[k + 3]) r[k + 3] = v; } } return r; };
  const cruza = (a, b) => a[0] < b[3] && a[1] < b[4] && a[2] < b[5] && a[3] > b[0] && a[4] > b[1] && a[5] > b[2];
  const caixaDe = (o, mw) => { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const { min, max } = g.boundingBox; return cxLocal([min.x, min.y, min.z, max.x, max.y, max.z], mw); };

  O.quadro = () => {
    if (!O.liga) return; O.n++; if (O.n % O.cada) return;
    const t0 = O.relogio(), k = __capi; k.cena.updateMatrixWorld(); const cam = eCam(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    if (document.querySelector('#cortina')) return;
    const [bichos, coisas] = junta(); bichos.forEach(prepara);
    O.bichos = bichos; O.coisas = coisas;
    const caixas = coisas.map((o) => (o.isInstancedMesh ? null : caixaDe(o, o.matrixWorld.elements)));
    const res = [];
    const nota = (b, chave, quem, f, x, y, z, cor) => {
      let r = b.notas.get(chave); if (!r) b.notas.set(chave, (r = { b, quem, f: 0, n: 0, costura: [] }));
      r.n++; if (f < 0.022 * b.tam && r.costura.length < 60) r.costura.push(x, y, z);
      if (f > r.f) { r.f = f; r.p = [x, y, z]; r.osso = achou.osso; r.parte = parte({ m: b.m, osso: achou.osso }, achou.x, achou.y, achou.z); r.cor = cor; }
    };
    const vaEm = (b, o, mw, cx, nome) => {
      const a = arvore(o.geometry); if (!a) return; const inv = (O.t3 ??= mat4()); inv.fromArray(mw).invert(); const l = cxLocal(b.cx, inv.elements), { p, st, v } = a, passo = PASSO * Math.max(0.5, b.tam), cores = o.geometry.attributes.color, C = b.cx;
      let resta = 60000;
      perto(a, l, (t) => {
        if (resta < 0) return;
        const q = [v[t * 3] * st, v[t * 3 + 1] * st, v[t * 3 + 2] * st], P = q.map((i) => { const [x, y, z] = [p[i], p[i + 1], p[i + 2]]; return [mw[0] * x + mw[4] * y + mw[8] * z + mw[12], mw[1] * x + mw[5] * y + mw[9] * z + mw[13], mw[2] * x + mw[6] * y + mw[10] * z + mw[14]]; });
        const lo = [0, 1, 2].map((e) => Math.min(P[0][e], P[1][e], P[2][e])), hi = [0, 1, 2].map((e) => Math.max(P[0][e], P[1][e], P[2][e])); if (!cruza([...lo, ...hi], C)) return;
        const ab = P[1].map((x, e) => x - P[0][e]), ac = P[2].map((x, e) => x - P[0][e]), L1 = Math.hypot(...ab), L2 = Math.hypot(...ac), n1 = Math.max(1, Math.ceil(L1 / passo)), n2 = Math.max(1, Math.ceil(L2 / passo));
        const testa = (u, w) => { const x = P[0][0] + ab[0] * u + ac[0] * w, y = P[0][1] + ab[1] * u + ac[1] * w, z = P[0][2] + ab[2] * u + ac[2] * w; if (x < C[0] || y < C[1] || z < C[2] || x > C[3] || y > C[4] || z > C[5]) return; resta--; const f = fundo(b, x, y, z); if (f > 0) nota(b, o.id + (nome ?? ''), o, f, x, y, z, cores ? [cores.getX(v[t * 3]), cores.getY(v[t * 3]), cores.getZ(v[t * 3])] : null); };
        if (n1 === 1 && n2 === 1) { testa(1 / 3, 1 / 3); return; }
        if (n1 * n2 > 4e4) { // chão, parede: só o pedaço perto dele
          const nn = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]], N = Math.hypot(...nn).valueOf() || 1, e = [0, 1, 2].sort((i, j) => Math.abs(nn[j]) - Math.abs(nn[i]))[0], [f, g] = [(e + 1) % 3, (e + 2) % 3], den = ab[f] * ac[g] - ab[g] * ac[f];
          for (let x = C[f]; x < C[f + 3]; x += passo) for (let y = C[g]; y < C[g + 3]; y += passo) { const dx = x - P[0][f], dy = y - P[0][g], u = (dx * ac[g] - dy * ac[f]) / den, w = (ab[f] * dy - ab[g] * dx) / den; if (u >= 0 && w >= 0 && u + w <= 1) testa(u, w); }
          return;
        }
        for (let i = 0; i <= n1; i++) for (let j = 0; j <= n2; j++) if (i / n1 + j / n2 <= 1.0001) testa(i / n1, j / n2);
      });
    };
    for (const b of bichos) {
      b.notas = new Map(); if (b.cx[0] > b.cx[3]) continue;
      const s = [0, 1, 2].map((e) => (b.cx[e] + b.cx[e + 3]) / 2), t = naTela(...s); if (t[2] < 0.05 || t[0] < -80 || t[0] > 440 || t[1] < -80 || t[1] > 720) { b.fora = true; continue; }
      coisas.forEach((o, i) => {
        if (o.isInstancedMesh) { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const M = (O.t4 ??= mat4()); for (let q = 0; q < o.count; q++) { M.fromArray(o.instanceMatrix.array, q * 16).premultiply(o.matrixWorld); const e = M.elements; if (cruza(caixaDe(o, e), b.cx)) vaEm(b, o, e.slice(), null, ''); } return; }
        if (cruza(caixas[i], b.cx)) vaEm(b, o, o.matrixWorld.elements, caixas[i]);
      });
      for (const c of bichos) {
        if (c === b || c.cx[0] > c.cx[3] || !cruza(b.cx, c.cx)) continue; const { p, si, sw, pele } = c.m;
        for (const i of pele) { let [x, y, z] = [0, 0, 0]; for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (!w) continue; const e = c.ossos[si.getComponent(i, q)].e, [X, Y, Z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]; x += w * (e[0] * X + e[4] * Y + e[8] * Z + e[12]); y += w * (e[1] * X + e[5] * Y + e[9] * Z + e[13]); z += w * (e[2] * X + e[6] * Y + e[10] * Z + e[14]); }
          const f = fundo(b, x, y, z); if (f > 0) { const od = achou.osso, [ax, ay, az] = [achou.x, achou.y, achou.z]; const outra = parte({ m: c.m, osso: c.m.dono[i] }, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); achou.osso = od; achou.x = ax; achou.y = ay; achou.z = az; nota(b, 'b' + c.raiz.id, { bicho: c.nome, parte: outra }, f, x, y, z); } }
      }
      for (const r of b.notas.values()) res.push(r);
      O.chao(b, coisas, caixas);
    }
    for (const r of res) O.guarda(r, bichos, coisas);
    O.ms += O.relogio() - t0; O.medidos = (O.medidos ?? 0) + 1;
  };

  /** Pés: quanto falta (boiando) para a sola encostar no que está embaixo dela. */
  O.chao = (b, coisas, caixas) => {
    if (!b.m.pes.length) return; const { p, si, sw, pes } = b.m; let baixo = 9e9, bx = 0, bz = 0;
    for (const i of pes) { let [x, y, z] = [0, 0, 0]; for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (!w) continue; const e = b.ossos[si.getComponent(i, q)].e, [X, Y, Z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]; x += w * (e[0] * X + e[4] * Y + e[8] * Z + e[12]); y += w * (e[1] * X + e[5] * Y + e[9] * Z + e[13]); z += w * (e[2] * X + e[6] * Y + e[10] * Z + e[14]); } if (y < baixo) { baixo = y; bx = x; bz = z; } }
    let alto = -9e9, em = null;
    for (const [dx, dz] of [[0, 0], [0.05, 0.04], [-0.05, -0.04]]) coisas.forEach((o, i) => {
      if (o.isInstancedMesh) return; const c = caixas[i], x = bx + dx * b.tam, z = bz + dz * b.tam; if (x < c[0] || x > c[3] || z < c[2] || z > c[5] || c[1] > baixo + 0.12 * b.tam) return;
      const a = arvore(o.geometry); if (!a) return; const v = inverte(o.matrixWorld), y0 = baixo + 0.12 * b.tam, lo = [v[0] * x + v[4] * y0 + v[8] * z + v[12], v[1] * x + v[5] * y0 + v[9] * z + v[13], v[2] * x + v[6] * y0 + v[10] * z + v[14]], d = raio(a, lo, [-v[4], -v[5], -v[6]], 3);
      if (d < 3 && y0 - d > alto) { alto = y0 - d; em = o; }
    });
    const vao = em ? (baixo - alto) / b.tam : null, c = b.raiz.id; let s = O.pes.get(c); if (!s) O.pes.set(c, (s = { nome: b.nome, h: [] }));
    s.h.push([O.T(), vao, em, [bx, baixo, bz]]);
  };

  /** Contato que tem de existir: aqui o limite é maior, e cada um tem o seu motivo. */
  O.folga = (r) => {
    const b = r.b, e = b.raiz.matrixWorld.elements, o = r.quem;
    // sentadinhos: o corpo é fofo embaixo e o pelo da barriga assenta no chão ou no tapete
    if (!o.bicho && /barriga|bumbum|rabo/.test(r.parte) && r.p[1] < e[13] + 0.08 * b.tam) return 0.15;
    if (o.bicho) return 0;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const raio = o.geometry.boundingSphere.radius * esc(o.matrixWorld.elements);
    // comida, copo e brinquedo pequeno: a boca morde e a mão fecha em volta
    if (raio < 0.32 * b.tam && /focinho|mão/.test(r.parte)) return 0.13;
    return 0;
  };
  O.guarda = (r, bichos, coisas) => {
    const b = r.b, rel = r.f / b.tam; if (rel < O.limite || rel < O.folga(r)) return;
    const quem = r.quem.bicho ? `${r.quem.bicho} (${r.quem.parte})` : caminho(r.quem) + (r.cor ? ` pt#${r.cor.map((v) => Math.round(255 * Math.sqrt(Math.max(0, Math.min(1, v)))).toString(16).padStart(2, '0')).join('')}` : '');
    const chave = `${b.nome}|${r.parte}|${quem.replace(/ pt#.*/, '')}`; if (O.pula.some((q) => q.test(`${O.cena}|${chave}`))) return;
    const t = naTela(...r.p); if (t[2] < 0.05 || t[0] < -5 || t[0] > innerWidth + 5 || t[1] < -5 || t[1] > innerHeight + 5) return;
    let a = O.acha.get(chave); const px = r.f * pxPorMetro(t[2]); if (!a) O.acha.set(chave, (a = { chave, quem, bicho: b.nome, parte: r.parte, cm: 0, px: 0, nota: 0, quadros: 0, visto: 0, t: 0 })); a.quadros++;
    if (px * 1.05 < a.px && a.nota) return;
    // a costura: onde a pele e o objeto se cruzam. O que dá para ver dela é o que a criança nota
    const cs = r.costura.length ? r.costura : r.p; let ve = 0, n = 0; const pas = Math.max(3, Math.ceil(cs.length / 3 / 12) * 3); for (let i = 0; i < cs.length; i += pas) { n++; if (vejo(cs[i], cs[i + 1], cs[i + 2], bichos, coisas)) ve++; }
    const visto = ve / n, nota = px * visto;
    if (nota > a.nota || (!a.nota && px > a.px)) Object.assign(a, { quem, parte: r.parte, cm: +(rel * 100).toFixed(1), px: +px.toFixed(1), visto: +visto.toFixed(2), nota: +nota.toFixed(1), t: +((O.T() - O.ini) / 1000).toFixed(2), quadro: O.n, onde: r.p.map((v) => +v.toFixed(2)), tela: t.slice(0, 2).map(Math.round), n: r.n });
    if (O.foto && a.nota > O.foto && a.nota > (a.tirada ?? 0) * 1.35) { a.tirada = a.nota; a.img = O.tira(t); }
  };
  O.tira = (t) => {
    const k = __capi, c = k.rend.domElement, f = (O.tela ??= document.createElement('canvas')); [f.width, f.height] = [innerWidth, innerHeight]; k.rend.shadowMap.needsUpdate = true; k.rend.render(k.cena, eCam());
    const x = f.getContext('2d'); x.drawImage(c, 0, 0, f.width, f.height); if (t) { x.strokeStyle = '#ff00c8'; x.lineWidth = 2; x.beginPath(); x.arc(t[0], t[1], 24, 0, 7); x.stroke(); } return f.toDataURL('image/jpeg', 0.82);
  };
  O.comeca = (cena) => { O.cena = cena; O.acha = new Map(); O.pes = new Map(); O.n = 0; O.ini = O.T(); O.liga = true; O.ms = 0; O.medidos = 0; };
  O.acaba = () => {
    O.liga = false; const pes = [];
    for (const s of O.pes.values()) { // boiando: meio segundo com o vão parado (num pulo ele muda o tempo todo)
      let ini = 0; for (let i = 0; i <= s.h.length; i++) { const v = s.h[i]?.[1], a = s.h[ini]?.[1]; if (v != null && a != null && v > 0.045 && Math.abs(v - a) < 0.015) continue; if (i - ini > 1 && s.h[i - 1][0] - s.h[ini][0] > 450 && s.h[ini][1] > 0.045) pes.push({ nome: s.nome, cm: +(s.h[ini][1] * 100).toFixed(1), de: +((s.h[ini][0] - O.ini) / 1000).toFixed(2), ate: +((s.h[i - 1][0] - O.ini) / 1000).toFixed(2), em: caminho(s.h[ini][2]), onde: s.h[ini][3].map((x) => +x.toFixed(2)) }); ini = i; }
    }
    return { l: [...O.acha.values()].sort((a, b) => b.nota - a.nota || b.px - a.px), pes, ms: O.ms / Math.max(1, O.medidos), n: O.n };
  };
};
