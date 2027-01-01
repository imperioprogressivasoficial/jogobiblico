/** Cozinha maior: à esquerda a copa (mesa, liquidificador, relógio de bater horas), à direita a despensa (potes que tocam música, biscoitos, panelas e a vassoura que varre sozinha). */
import * as THREE from 'three';
import { desenho, modelo } from '../cenarios';
import { V, aro, bola, caixa, em, grupo, sorte, suave, tinta, tubo, type Kit } from './kit';

const MADEIRA = 0xb87842, ESCURA = 0x8a5528;
/** Frutas que se misturam no liquidificador: as duas cores e a cor que dá. */
const MISTURAS: [cor: number, a: string, b: string][] = [[0xffa23c, 'banana', 'morango'], [0x9ccf4a, 'kiwi', 'banana'], [0xb45bd0, 'uva', 'morango'], [0xff7d6e, 'morango', 'laranja'], [0xffd23f, 'banana', 'laranja']];

export function copa(k: Kit): void {
  const { mexe, p, g, parado } = k, { som } = p;
  parado.add(modelo('table', 2.5, 0.42, 0, -0.95), modelo('stoolbar', 0.82, -0.32, 0, -0.2, 0.3), modelo('stoolbar', 0.82, 1.12, 0, -0.2, -0.4), modelo('kitchencabinet', 1.45, -1.58, 0, -2.0), modelo('rugrounded', 3.4, 0.3, 0.012, -0.7));
  // toalhinha xadrez e fruteira
  const pano = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshStandardMaterial({ map: desenho(64, 64, 6, 4, (c) => { c.fillStyle = '#fff6ea'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#e9574a'; c.fillRect(0, 0, 32, 32); c.fillRect(32, 32, 32, 32); }), roughness: 0.95 }));
  em(pano, 0.35, 0.99, -0.95, 0, -Math.PI / 2); pano.receiveShadow = true; parado.add(pano, em(tubo(0.42, 0.24, 0.13, 0xfff3dc), 0.35, 1.06, -0.95));
  for (const [n, x, z, s] of [['c_maca', 0.16, -0.88, 0.27], ['c_laranja', 0.44, -0.82, 0.28], ['c_banana', 0.34, -1.1, 0.34]] as const) k.coisa(modelo(n, s, x, 1.1, z, x * 3), (o) => mexe.quica(o, 0.55));
  // liquidificador: cada toque mistura duas frutas e mostra a cor que dá
  const suco = tubo(0.13, 0.1, 0.34, new THREE.MeshStandardMaterial({ color: 0xffa23c, roughness: 0.25 })), liq = grupo(modelo('kitchenblender', 0.78), em(suco, 0, 0.45, 0)); suco.scale.y = 0.02; suco.castShadow = false;
  let vez = -1;
  k.coisa(em(liq, -1.58, 1.42, -1.95), (o) => mexe.sozinho(o, async () => {
    const [cor, a, b] = MISTURAS[(vez = (vez + 1) % MISTURAS.length)], x = V(-1.58, 2.35, -1.9), l = [a, b].map((n, i) => { const f = modelo(`c_${n}`, 0.24); em(f, x.x + (i ? 0.45 : -0.45), 2.7, x.z); g.add(f); return f; });
    som.fx('pop1', 0.4); await mexe.faz(0.7, (q) => l.forEach((f, i) => { const s = suave(q); f.position.set(x.x + (i ? 0.45 : -0.45) * (1 - s), 2.7 + Math.sin(q * Math.PI) * 0.35 - s * 0.55, x.z); f.rotation.z = q * 5 * (i ? 1 : -1); f.scale.setScalar(0.24 * (1 - s * 0.55)); }));
    l.forEach((f) => f.removeFromParent()); som.fx('plof', 0.5); (suco.material as THREE.MeshStandardMaterial).color.set(cor);
    let prox = 0; await mexe.faz(1.7, (q, t) => { suco.scale.y = Math.max(0.02, Math.min(1, q * 1.6)); suco.rotation.y = t * 26; o.position.x = -1.58 + Math.sin(t * 62) * 0.012; o.rotation.z = Math.sin(t * 47) * 0.012; if (t > prox) { prox = t + 0.16; som.fx('mole2', 0.22, 1.5 + q * 0.5); mexe.solta('bolha', k.onde(-1.58 + sorte(0.2), 2.2, -1.9), 1, 0.04, 0.6, 0.7, -0.1, 0.2); } });
    o.position.x = -1.58; o.rotation.z = 0; som.fx('sineta', 0.35, 1.4); mexe.solta('brilho', k.onde(-1.58, 2.1, -1.8), 7, 0.04, 0.9); p.ganhaComida('suco', 'liquidificador');
  }));
  // relógio de bater horas: mostra a hora de verdade e toca as batidas
  const mostrador = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40), new THREE.MeshStandardMaterial({ roughness: 0.8, map: desenho(256, 256, 1, 1, (c) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#4a2512'; c.font = "400 46px 'Lilita One', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; c.fillText(String(i), 128 + Math.sin(a) * 92, 130 - Math.cos(a) * 92); } }) }));
  const ponteiro = (a: number, l: number, cor: number) => { const q = grupo(em(caixa(l, a, 0.03, cor, 0.015), 0, a / 2 - 0.03, 0)); return q; }, pequeno = em(ponteiro(0.2, 0.05, 0x4a2512), 0, 0, 0.05), grande = em(ponteiro(0.31, 0.035, 0xe5483d), 0, 0, 0.08);
  const pendulo = em(grupo(em(caixa(0.03, 0.5, 0.02, 0xd9a441), 0, -0.25, 0), em(bola(0.1, 0xf2c24c, 1, 1, 0.35), 0, -0.52, 0)), 0, -0.42, 0.02);
  const rel = em(grupo(em(caixa(1.06, 1.06, 0.14, tinta(MADEIRA, 0.6, 'madeira'), 0.2), 0, 0, -0.08), em(caixa(0.5, 0.82, 0.1, tinta(ESCURA, 0.6, 'madeira'), 0.08), 0, -0.78, -0.1), mostrador, em(aro(0.42, 0.035, 0xd9a441), 0, 0, 0.01), pequeno, grande, pendulo, em(bola(0.04, 0x4a2512), 0, 0, 0.09)), 0.55, 3.15, -2.52);
  let solto = 0;
  const certo = (q = 0) => { const d = new Date(), h = (d.getHours() % 12) + d.getMinutes() / 60; pequeno.rotation.z = -(h / 12) * Math.PI * 2 - q; grande.rotation.z = -(d.getMinutes() / 60) * Math.PI * 2 - q * 12; };
  k.sempre((t) => { pendulo.rotation.z = Math.sin(t * 3.1) * 0.24; if (!solto) certo(); });
  k.coisa(rel, (o) => mexe.sozinho(o, async () => {
    const h = new Date().getHours() % 12 || 12; solto = 1; som.fx('tique', 0.4); await mexe.faz(1.2, (q) => certo(suave(q) * Math.PI * 2)); solto = 0;
    p.aviso(h === 1 ? 'É 1 hora!' : `São ${h} horas!`); for (let i = 0; i < h; i++) { som.sino(330); mexe.solta('brilho', k.onde(0.55 + sorte(0.6), 3.3, -2.3), 2, 0.035, 0.5); await mexe.faz(0.42, (q) => { o.rotation.z = Math.sin(q * Math.PI * 2) * 0.03 * (1 - q); }); } o.rotation.z = 0;
  }));
  // sino de vento perto da parede: cada canudinho tem a sua nota
  const canos = [0, 2, 4, 7, 9].map((n, i) => em(grupo(em(caixa(0.008, 0.22, 0.008, 0xffffff, 0.002), 0, -0.11, 0), em(tubo(0.026, 0.026, 0.62 - i * 0.07, [0xe5483d, 0xffb52e, 0x6cc04a, 0x46a6ee, 0x9a6be0][i], 14), 0, -0.22 - (0.62 - i * 0.07) / 2, 0)), -0.22 + i * 0.11, 0, 0));
  k.coisa(em(grupo(em(caixa(0.012, 1.7, 0.012, 0xffffff, 0.003), 0, 0.86, 0), em(caixa(0.62, 0.06, 0.12, tinta(MADEIRA, 0.6, 'madeira'), 0.03), 0, 0, 0), ...canos), -1.55, 3.7, -2.35), () => { [0, 2, 4, 7, 9].forEach((n, i) => som.fx('kal', 0.32, 2 ** ((n + 12) / 12), i * 0.11)); void mexe.faz(2.2, (q, t) => canos.forEach((c, i) => { c.rotation.z = q >= 1 ? 0 : Math.sin(t * 7 - i * 0.8) * 0.2 * (1 - q) ** 1.5; })); });
  // abajur de pé: acende e apaga, com uma luz quentinha na parede
  const luz = new THREE.Mesh(new THREE.CircleGeometry(1.15, 36), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: desenho(128, 128, 1, 1, (c) => { const d = c.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, '#ffdf9a'); d.addColorStop(1, '#000000'); c.fillStyle = d; c.fillRect(0, 0, 128, 128); }) }));
  g.add(em(luz, 2.15, 2.35, -2.6)); const aceso = luz.material as THREE.MeshBasicMaterial; let on = false;
  k.sempre((_, dt) => { aceso.opacity += ((on ? 0.75 : 0) - aceso.opacity) * (1 - Math.exp(-dt * 8)); luz.visible = aceso.opacity > 0.01; });
  k.coisa(modelo('lamproundfloor', 2.5, 2.15, 0, -2.1), (o) => { on = !on; som.fx('tique', 0.5, on ? 1.2 : 0.9); void mexe.balanca(o, 0.03); });
}

export function despensa(k: Kit): void {
  const { mexe, p, g, parado } = k, { som } = p, pau = tinta(MADEIRA, 0.6, 'madeira');
  parado.add(modelo('kitchencabinetdrawer', 1.45, -1.35, 0, -2.0), modelo('kitchencabinet', 1.45, 0.02, 0, -2.0), modelo('kitchencabinetdrawer', 1.45, 1.39, 0, -2.0));
  // prateleira dos potes: cada um toca uma nota, do maior para o menor
  parado.add(em(caixa(3.3, 0.09, 0.44, pau), 0, 3.02, -2.42), em(caixa(0.1, 0.34, 0.34, pau), -1.3, 2.84, -2.46), em(caixa(0.1, 0.34, 0.34, pau), 1.3, 2.84, -2.46));
  const vidro = new THREE.MeshStandardMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.38, roughness: 0.08, depthWrite: false });
  [[0xe5483d, 0], [0xff9f2e, 2], [0xffd23f, 4], [0x6cc04a, 5], [0x46a6ee, 7], [0x9a6be0, 9]].forEach(([cor, n], i) => {
    const a = 0.62 - i * 0.055, cheio = a * 0.82, dentro = tubo(0.165, 0.165, cheio, cor, 20), pote = grupo(em(dentro, 0, cheio / 2 + 0.02, 0), em(tubo(0.2, 0.2, a, vidro, 22), 0, a / 2, 0), em(tubo(0.17, 0.17, 0.09, 0xfff0d2, 20), 0, a + 0.04, 0), em(bola(0.05, cor), 0, a + 0.12, 0));
    pote.children[1].castShadow = false;
    k.coisa(em(pote, -1.38 + i * 0.55, 3.065, -2.4), (o) => { k.nota(n); mexe.solta('brilho', k.onde(-1.38 + i * 0.55, 3.8, -2.3), 2, 0.035, 0.7); void mexe.balanca(o, 0.1, 0.8); });
  });
  // panelas penduradas
  parado.add(em(tubo(0.025, 0.025, 2.5, 0x8f979f, 12), 0, 2.66, -2.3, 0, 0, Math.PI / 2));
  [[-0.85, 0.27, 0xd8603f, -5], [0, 0.23, 0x4a90c4, 0], [0.78, 0.19, 0x6cae58, 4]].forEach(([x, r, cor, n]) => {
    const q = em(grupo(em(aro(0.045, 0.012, 0x8f979f, 16), 0, -0.02, 0), em(caixa(0.055, 0.3, 0.03, 0x4a2c18), 0, -0.2, 0), em(tubo(r, r * 0.92, 0.1, cor, 30), 0, -0.34 - r, 0, 0, Math.PI / 2), em(tubo(r * 0.86, r * 0.86, 0.02, 0xdde3e8, 30), 0, -0.34 - r, 0.05, 0, Math.PI / 2)), x, 2.66, -2.22);
    k.coisa(q, (o) => { som.fx('sineta', 0.3, 2 ** (n / 12) * 0.62); void mexe.balanca(o, 0.28, 1.5); });
  });
  // pote de biscoito em cima do balcão: a tampa pula e sai um biscoito
  const tampa = em(grupo(em(tubo(0.27, 0.3, 0.08, 0xe5483d, 30), 0, 0, 0), em(bola(0.07, 0xfff3dc), 0, 0.09, 0)), 0, 0.5, 0), pote = em(grupo(em(bola(0.33, 0xfff3dc, 1, 0.86, 1, 28), 0, 0.27, 0), em(tubo(0.28, 0.28, 0.06, 0xf1ddb6, 30), 0, 0.46, 0), em(bola(0.1, 0xb9793c, 1, 1, 0.3), 0, 0.28, 0.31), tampa), -1.3, 1.45, -1.75);
  k.coisa(pote, (o) => mexe.sozinho(o, async () => {
    const b = em(grupo(em(tubo(0.15, 0.15, 0.05, 0xc98a45, 24), 0, 0, 0, 0, Math.PI / 2), ...[[-0.05, 0.05], [0.06, 0.02], [-0.01, -0.07]].map(([x, y]) => em(bola(0.024, 0x4a2512), x, y, 0.03))), 0, 0.4, 0); o.add(b); som.fx('pop2', 0.5);
    await mexe.faz(1.15, (q) => { tampa.position.y = 0.5 + Math.sin(Math.min(1, q * 1.15) * Math.PI) * 0.55; tampa.rotation.z = Math.sin(q * Math.PI) * 0.7; b.position.y = 0.4 + Math.sin(q * Math.PI) * 0.95; b.rotation.y = q * Math.PI * 4; });
    b.removeFromParent(); tampa.position.y = 0.5; tampa.rotation.z = 0; som.fx('toc', 0.4); if (p.ganhaComida('rosquinha', 'pote')) { som.brilho(); p.aviso('Tem uma rosquinha na cozinha!'); }
  }));
  // a vassoura que varre sozinha
  const vassoura = em(grupo(em(tubo(0.03, 0.03, 1.55, pau, 12), 0, 1.15, 0), em(caixa(0.42, 0.1, 0.14, 0xe5483d), 0, 0.38, 0), em(tubo(0.14, 0.26, 0.36, 0xe8c268, 20), 0, 0.18, 0)), 1.84, 0, -1.2, 0, 0, -0.1);
  vassoura.children[2].scale.z = 0.5;
  k.coisa(vassoura, (o) => mexe.sozinho(o, async () => {
    let prox = 0; await mexe.faz(3.4, (q, t) => { const a = Math.sin(Math.min(1, q * 5) * 1.57) * Math.cos(Math.max(0, q * 5 - 4) * 1.57), b = Math.sin(t * 5.2); o.position.set(1.84 - a * (1.3 + Math.sin(q * 6.28) * 1.0), 0, -1.2 + a); o.rotation.z = -0.1 * (1 - a) + b * 0.34 * a; if (a > 0.5 && t > prox) { prox = t + 0.3; som.fx('swish', 0.25, 0.9 + Math.random() * 0.3); mexe.solta('migalha', k.onde(o.position.x, 0.08, o.position.z + 0.1), 3, 0.02, 0.5, 0.5, 2, 1.2); } });
    em(o, 1.84, 0, -1.2, 0, 0, -0.1); som.fx('toc', 0.35); mexe.solta('brilho', k.onde(1, 0.3, -0.3), 8, 0.04, 0.8, 0.9, 0, 2); p.premia('vassoura');
  }));
  void g;
}
