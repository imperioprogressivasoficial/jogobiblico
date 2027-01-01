/** Quarto maior, passando as paredes das medalhas e dos troféus: à esquerda o canto da música, à direita o canto das descobertas (trenzinho, globo, luneta, blocos de letras e a cabaninha). */
import * as THREE from 'three';
import { desenho, modelo } from '../cenarios';
import { V, aro, bola, caixa, em, fio, grupo, suave, tinta, tubo, type Kit } from './kit';

const PAU = 0xb87842;
/** "Brilha, brilha, estrelinha", em semitons: a caixinha de música toca um pedaço por toque. */
const ESTRELINHA = [[0, 0, 7, 7, 9, 9, 7], [5, 5, 4, 4, 2, 2, 0], [7, 7, 5, 5, 4, 4, 2], [7, 7, 5, 5, 4, 4, 2], [0, 0, 7, 7, 9, 9, 7], [5, 5, 4, 4, 2, 2, 0]];

export function musica(k: Kit): void {
  const { mexe, p, g, parado } = k, { som } = p, pau = tinta(PAU, 0.6, 'madeira');
  // xilofone numa mesinha: oito barras, dó a dó
  parado.add(modelo('desk', 2.1, -0.95, 0, -1.55), em(caixa(1.75, 0.07, 0.09, pau, 0.03), -0.95, 1.16, -1.72, 0.05), em(caixa(1.75, 0.07, 0.09, pau, 0.03), -0.95, 1.16, -1.42, -0.05));
  [0xe5483d, 0xff9f2e, 0xffd23f, 0x6cc04a, 0x35b8a6, 0x46a6ee, 0x6a6fe0, 0xb45bd0].forEach((cor, i) => {
    const x = -1.66 + i * 0.203, o = em(grupo(em(caixa(0.16, 0.05, 0.66 - i * 0.045, cor, 0.025), 0, 0, 0), em(bola(0.02, 0xffffff), 0, 0.03, 0.2 - i * 0.015), em(bola(0.02, 0xffffff), 0, 0.03, -0.2 + i * 0.015)), x, 1.225, -1.57);
    k.coisa(o, (q) => { k.nota([0, 2, 4, 5, 7, 9, 11, 12][i], 0.55); mexe.solta('brilho', k.onde(x, 1.35, -1.45), 2, 0.035, 0.8); void mexe.sozinho(q, () => mexe.faz(0.32, (w) => { q.position.y = 1.225 - Math.sin(w * Math.PI) * 0.03; })); });
  });
  // tambores: grave, médio e agudo
  ([[0.72, 0.42, 0.62, 0xe5483d, -12], [1.45, 0.33, 0.78, 0x46a6ee, -5], [1.98, 0.25, 0.95, 0x6cc04a, 0]] as const).forEach(([x, r, a, cor, n]) => {
    const pele = em(tubo(r * 0.97, r * 0.97, 0.03, 0xfff3dc, 32), 0, a + 0.005, 0), o = em(grupo(em(tubo(r, r * 0.9, a, cor, 32), 0, a / 2, 0), em(aro(r, 0.035, 0xffd978, 36), 0, a - 0.02, 0, 0, Math.PI / 2), em(aro(r * 0.91, 0.03, 0xffd978, 36), 0, 0.05, 0, 0, Math.PI / 2), pele), x, 0, -1.25);
    k.coisa(o, (q) => { som.fx('pmad1', 0.75, 2 ** (n / 12) * 0.85); void mexe.sozinho(q, () => mexe.faz(0.4, (w) => { const s = Math.sin(w * 16) * (1 - w) ** 2 * 0.05; q.scale.set(1 + s, 1 - s, 1 + s); })); mexe.solta('brilho', k.onde(x, a + 0.15, -1.15), 2, 0.03, 0.9); });
  });
  // violão no apoio: um acorde por toque
  const V1 = new THREE.Shape(); V1.moveTo(0, -0.62); V1.bezierCurveTo(0.5, -0.62, 0.5, -0.1, 0.27, 0); V1.bezierCurveTo(0.2, 0.06, 0.34, 0.2, 0.27, 0.34); V1.bezierCurveTo(0.2, 0.46, 0.08, 0.46, 0, 0.44); V1.bezierCurveTo(-0.08, 0.46, -0.2, 0.46, -0.27, 0.34); V1.bezierCurveTo(-0.34, 0.2, -0.2, 0.06, -0.27, 0); V1.bezierCurveTo(-0.5, -0.1, -0.5, -0.62, 0, -0.62);
  const corpo = new THREE.Mesh(new THREE.ExtrudeGeometry(V1, { depth: 0.12, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 18 }), tinta(0xe0933f, 0.4, 'madeira')); corpo.castShadow = true;
  const cordas = [-2, -1, 0, 1, 2].map((i) => em(caixa(0.008, 1.3, 0.008, 0xfff6e0, 0.002), i * 0.026, 0.36, 0.185)), violao = em(grupo(corpo, em(tubo(0.12, 0.12, 0.01, 0x3a2012, 28), 0, 0.02, 0.152, 0, Math.PI / 2), em(aro(0.13, 0.014, 0xfff0c9, 30), 0, 0.02, 0.155), em(caixa(0.14, 0.95, 0.05, 0x5a3318, 0.02), 0, 0.72, 0.13), em(caixa(0.2, 0.26, 0.05, 0x5a3318, 0.03), 0, 1.27, 0.12), em(caixa(0.26, 0.05, 0.03, 0x3a2012, 0.01), 0, -0.33, 0.165), ...cordas), 1.5, 2.25, -2.55, 0, 0, -0.12);
  parado.add(em(tubo(0.03, 0.03, 0.2, 0xffd978, 12), 1.66, 3.45, -2.6, 0, Math.PI / 2));
  let acorde = 0;
  k.coisa(violao, (o) => { const a = [[0, 4, 7, 12], [5, 9, 12, 17], [7, 11, 14, 19], [9, 12, 16, 21]][acorde++ % 4]; a.forEach((n, i) => som.fx('kal', 0.4, 2 ** ((n - 5) / 12), i * 0.055)); void mexe.sozinho(o, async () => { await mexe.faz(0.9, (q, t) => { cordas.forEach((c, i) => { c.position.x = (i - 2) * 0.026 + Math.sin(t * 90 + i) * 0.006 * (1 - q); }); o.rotation.z = -0.12 + Math.sin(t * 8) * 0.03 * (1 - q); }); }); mexe.solta('coracao', k.onde(1.5, 3, -2.2), 2, 0.05, 0.8); });
  // caixinha de música: a estrela gira e toca um pedaço da canção
  const tampa = em(grupo(em(caixa(0.56, 0.06, 0.46, 0xff8fb4, 0.03), 0, 0.03, 0.23), em(caixa(0.42, 0.01, 0.32, 0xfff3dc, 0.004), 0, -0.004, 0.23)), 0, 0.36, -0.23, 0, -1.9), es = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.065 : 0.14, a = (i * Math.PI) / 5 + Math.PI / 2; if (i) es.lineTo(Math.cos(a) * r, Math.sin(a) * r); else es.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const estrela = new THREE.Mesh(new THREE.ExtrudeGeometry(es, { depth: 0.04, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), tinta(0xffd23f, 0.35)), eixo = em(grupo(em(tubo(0.014, 0.014, 0.16, 0xd9a441, 8), 0, 0.44, 0), em(estrela, 0, 0.64, -0.02)), 0, 0, 0), cx = em(grupo(em(caixa(0.56, 0.36, 0.46, 0xff6f9f, 0.05), 0, 0.18, 0), em(caixa(0.58, 0.05, 0.48, 0xffd978, 0.02), 0, 0.33, 0), tampa, eixo), 0.3, 1.0, -2.3);
  parado.add(modelo('sidetable', 1.38, 0.3, 0, -2.25)); let parte = 0;
  k.coisa(cx, (o) => mexe.sozinho(o, async () => { const l = ESTRELINHA[parte++ % ESTRELINHA.length]; let j = 0; await mexe.faz(l.length * 0.42 + 0.3, (_, t) => { eixo.rotation.y = t * 2.6; if (j < l.length && t >= j * 0.42) { som.fx('caixinha', 0.5, 2 ** (l[j] / 12)); mexe.solta('brilho', k.onde(0.3, 1.8, -2.1), 1, 0.045, 0.6, 1.1, 0, 0.8); j++; } }); if (parte % ESTRELINHA.length === 0) { som.brilho(); p.premia('estrelinha'); } }));
  // notas de papel penduradas no teto
  [[-1.75, 0x9ad8ff], [-1.15, 0xffc2d6], [-0.5, 0xffe08a]].forEach(([x, cor], i) => { const o = em(grupo(em(caixa(0.012, 0.9, 0.012, 0xffffff, 0.003), 0, -0.45, 0), em(bola(0.13, cor, 1.2, 0.85, 0.5), 0, -1.12, 0), em(caixa(0.035, 0.42, 0.035, cor, 0.01), 0.13, -0.95, 0), em(caixa(0.17, 0.07, 0.035, cor, 0.015), 0.21, -0.78, 0, 0, 0, -0.35)), x, 4.3 - i * 0.16, -2.35); k.coisa(o, () => { k.nota([4, 7, 12][i], 0.4); void mexe.balanca(o, 0.2, 2); }); });
  parado.add(modelo('rugrounded', 4.2, 0, 0.012, -0.7)); void g;
}

const PAISES = ['Brasil', 'Japão', 'Egito', 'Itália', 'Austrália', 'Canadá', 'Índia', 'Escócia', 'Israel', 'Angola', 'Portugal', 'México', 'China', 'Peru'];
const LETRAS: [string, string, number][] = [['A', 'amor', 0xe5483d], ['B', 'bondade', 0x46a6ee], ['C', 'capivara', 0x6cc04a]];

export function descobertas(k: Kit): void {
  const { mexe, p, g, parado } = k, { som } = p, pau = tinta(PAU, 0.6, 'madeira');
  // trilho oval no chão e o trenzinho que dá a volta
  const A = 1.55, B = 0.5, C = V(-0.35, 0, -0.75), ponto = (a: number, r = 0) => V(C.x + Math.cos(a) * (A + r), 0.05, C.z + Math.sin(a) * (B + r));
  for (const r of [-0.09, 0.09]) parado.add(fio(Array.from({ length: 41 }, (_, i) => ponto((i / 40) * Math.PI * 2, r)), 0.016, 0x8f979f, 90));
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, q = ponto(a), t = Math.atan2(B * Math.cos(a), -A * Math.sin(a)); parado.add(em(caixa(0.07, 0.03, 0.3, pau, 0.01), q.x, 0.025, q.z, -t)); }
  const roda = (x: number, z: number, r = 0.06) => em(tubo(r, r, 0.04, 0x33261f, 16), x, r, z, 0, Math.PI / 2);
  const maq = grupo(em(caixa(0.44, 0.1, 0.24, 0x33261f, 0.03), 0, 0.13, 0), em(tubo(0.11, 0.11, 0.3, 0xe5483d, 22), 0.07, 0.28, 0, 0, 0, Math.PI / 2), em(caixa(0.18, 0.28, 0.24, 0x3f7fd0, 0.03), -0.14, 0.32, 0), em(caixa(0.22, 0.04, 0.28, 0xffd23f, 0.02), -0.14, 0.48, 0), em(tubo(0.045, 0.03, 0.13, 0xffd23f, 16), 0.14, 0.44, 0), roda(0.13, 0.12), roda(0.13, -0.12), roda(-0.12, 0.12, 0.08), roda(-0.12, -0.12, 0.08));
  const vagao = (cor: number, carga: number) => grupo(em(caixa(0.34, 0.15, 0.24, cor, 0.03), 0, 0.18, 0), em(bola(0.1, carga), -0.06, 0.29, 0), em(bola(0.08, carga), 0.08, 0.28, 0.03), roda(0.1, 0.12), roda(0.1, -0.12), roda(-0.1, 0.12), roda(-0.1, -0.12));
  const trem = [maq, vagao(0x6cc04a, 0xff9f2e), vagao(0xffb52e, 0xe5483d), vagao(0x9a6be0, 0xffd978)], inteiro = grupo(...trem); let vai = 0.9;
  const poe = () => trem.forEach((t, i) => { let a = vai; for (let d = 0; d < i * 0.47; d += 0.02) a -= 0.02 / Math.hypot(A * Math.sin(a), B * Math.cos(a)); const q = ponto(a); t.position.set(q.x, 0.05, q.z); t.rotation.y = -Math.atan2(B * Math.cos(a), -A * Math.sin(a)); });
  poe();
  // a volta inteira do trilho conta como toque no trenzinho
  const tapete = em(tubo(1, 1, 0.012, 0x7fc46a, 48), C.x, 0.006, C.z); tapete.scale.set(A - 0.16, 1, B - 0.14); tapete.castShadow = false;
  k.coisa(grupo(inteiro, tapete), (o) => mexe.sozinho(o, async () => { let prox = 0, ant = 0; som.fx('buzina', 0.3, 1.5); await mexe.faz(7, (q, t) => { const v = 2.1 * suave(q * 6) * suave((1 - q) * 6), dt = t - ant; ant = t; vai += (v * dt) / Math.hypot(A * Math.sin(vai), B * Math.cos(vai)); poe(); if (t > prox) { prox = t + 0.27; som.fx('sopro', 0.14, 1.9); const c = maq.position; mexe.solta('espuma', k.onde(c.x, 0.62, c.z), 1, 0.06, 0.5, 1, -0.1, 0.1); } }); som.fx('sineta', 0.3, 1.2); p.premia('trenzinho'); }));
  // globo: gira e para num país
  const mapa = desenho(512, 256, 1, 1, (c) => { c.fillStyle = '#4fb0e8'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#6cc15a'; for (const [x, y, a, b, r] of [[112, 84, 52, 34, 0.2], [150, 160, 26, 46, 0.25], [268, 128, 34, 50, 0.1], [262, 66, 36, 20, 0], [372, 78, 74, 36, 0.05], [330, 116, 20, 22, 0], [436, 168, 28, 17, 0.1], [170, 40, 24, 12, 0], [402, 122, 18, 12, 0.4]]) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); } c.fillStyle = '#f4fbff'; c.fillRect(0, 0, 512, 12); c.fillRect(0, 240, 512, 16); });
  const mundo = new THREE.Mesh(new THREE.SphereGeometry(0.4, 36, 24), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.45 })); mundo.castShadow = true;
  const glo = em(grupo(em(tubo(0.24, 0.3, 0.07, pau, 28), 0, 0.035, 0), em(tubo(0.035, 0.05, 0.2, 0xd9a441, 14), 0, 0.14, 0), em(grupo(mundo, em(aro(0.45, 0.022, 0xd9a441, 40, Math.PI), 0, 0, 0, 0, 0, -Math.PI / 2)), 0, 0.68, 0, 0, 0, -0.35)), -1.5, 1.12, -2.2);
  parado.add(modelo('sidetable', 1.55, -1.5, 0, -2.2)); let pais = Math.floor(Math.random() * PAISES.length);
  k.coisa(glo, (o) => mexe.sozinho(o, async () => { const r0 = mundo.rotation.y; som.fx('vupt', 0.25, 1.1); await mexe.faz(1.9, (q) => { mundo.rotation.y = r0 + (1 - (1 - q) ** 3) * 14; }); pais = (pais + 1) % PAISES.length; k.nota(9); mexe.solta('brilho', k.onde(-1.5, 2, -1.8), 4, 0.04, 0.7); p.aviso(`Parou em: ${PAISES[pais]}!`); }));
  // luneta: uma chuva de estrelas na parede
  const tuboL = em(grupo(em(tubo(0.1, 0.13, 0.85, 0x3f5fb8, 24), 0, 0, 0, 0, 0, Math.PI / 2), em(aro(0.135, 0.025, 0xffd23f, 26), -0.42, 0, 0, Math.PI / 2), em(aro(0.105, 0.02, 0xffd23f, 26), 0.42, 0, 0, Math.PI / 2)), 0, 1.3, 0, 0, 0, -0.5), lun = em(grupo(...[0, 2.1, 4.2].map((a) => em(tubo(0.022, 0.03, 1.35, pau, 10), Math.cos(a) * 0.2, 0.65, Math.sin(a) * 0.2, 0, Math.sin(a) * -0.3, Math.cos(a) * 0.3)), em(bola(0.07, 0xffd23f), 0, 1.24, 0), tuboL), -0.35, 0, -2.1, 0.35);
  k.coisa(lun, (o) => mexe.sozinho(o, async () => { let prox = 0, n = 0; await mexe.faz(2.4, (q, t) => { tuboL.rotation.z = -0.5 + Math.sin(q * Math.PI * 2) * 0.16; if (t > prox) { prox = t + 0.16; n++; mexe.solta('brilho', k.onde(-1.6 + Math.random() * 3.2, 3.5 + Math.random() * 1.2, -2.3), 1, 0.08, -0.5, 1.3, 0.3, 1.6); if (n % 3 === 0) k.nota([12, 16, 19, 24, 7][(n / 3) % 5], 0.22); } }); }));
  // blocos de letras: caem e voltam a ser torre
  const blocos = LETRAS.map(([l, , cor], i) => { const m = new THREE.Mesh(caixa(0.4, 0.4, 0.4, cor, 0.05).geometry, tinta(cor, 0.6)), f = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshStandardMaterial({ roughness: 0.7, map: desenho(96, 96, 1, 1, (c) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, 96, 96); c.fillStyle = `#${cor.toString(16).padStart(6, '0')}`; c.font = "400 74px 'Lilita One', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l, 48, 53); }) })); f.position.z = 0.203; m.castShadow = true; return em(grupo(m, f), 0, 0.2 + i * 0.405, 0, (i - 1) * 0.13); }), torre = em(grupo(...blocos), 0.72, 0, -2.05); let letra = 0;
  k.coisa(torre, (o) => mexe.sozinho(o, async () => { const [l, nome] = LETRAS[letra++ % LETRAS.length], onde = [[-0.34, 0.2, 0.25, 0.5], [0.16, 0.2, 0.42, -0.5], [0.5, 0.2, 0.05, 1.3]], casa = blocos.map((b) => [b.position.x, b.position.y, b.position.z, b.rotation.y]); som.fx('toc', 0.6, 0.8);
    await mexe.faz(0.55, (q) => blocos.forEach((b, i) => { const s = q * q; b.position.set(onde[i][0] * q, casa[i][1] + (0.2 - casa[i][1]) * s, onde[i][2] * q); b.rotation.y = casa[i][3] + onde[i][3] * q; b.rotation.z = (1 - q) * q * 2; })); som.fx('pmad2', 0.4); p.aviso(`${l} de ${nome}!`); await mexe.faz(0.9);
    for (let i = 0; i < 3; i++) { const b = blocos[i]; await mexe.faz(0.34, (q) => { const s = suave(q); b.position.set(onde[i][0] * (1 - s), 0.2 + (casa[i][1] - 0.2) * s + Math.sin(q * Math.PI) * 0.35, onde[i][2] * (1 - s)); b.rotation.y = onde[i][3] * (1 - s) + casa[i][3]; }); k.nota([0, 4, 7][i], 0.35); } }));
  // cabaninha listrada com luzinhas em volta da porta
  const listra = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, map: desenho(64, 8, 20, 1, (c) => { c.fillStyle = '#fff3df'; c.fillRect(0, 0, 64, 8); c.fillStyle = '#ffb3cb'; c.fillRect(0, 0, 32, 8); }) }), R = 0.96, H = 1.95, cai = Math.atan((R * Math.SQRT1_2) / H);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(R, H, 4, 1, true, Math.PI / 4), listra); cone.castShadow = true;
  const forma = (l: [number, number][], curva?: [number, number, number, number]) => { const q = new THREE.Shape(); l.forEach(([x, y], n) => (n ? q.lineTo(x, y) : q.moveTo(x, y))); if (curva) q.quadraticCurveTo(...curva); return new THREE.ShapeGeometry(q, 16); };
  const dentro = new THREE.MeshStandardMaterial({ color: 0x8a5a48, roughness: 1, emissive: 0xffb45e, emissiveIntensity: 0 }), porta = em(new THREE.Mesh(forma([[-0.4, 0.01], [0.4, 0.01], [0, 1.5]]), dentro), 0, 0, 0.012);
  const cortina = (q: number) => { const m = new THREE.Mesh(forma([[0, 1.52], [q * 0.43, 0.01], [q * 0.26, 0.01]], [q * 0.3, 0.8, 0, 1.52]), tinta(0xff86ac, 0.95)); m.castShadow = true; return em(m, 0, 0, 0.03); }, frente = em(grupo(porta, cortina(-1), cortina(1)), 0, 0, R * Math.SQRT1_2 + 0.004, 0, -cai);
  for (const m of frente.children) ((m as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide;
  const lampadas = Array.from({ length: 9 }, (_, n) => { const a = n / 8, q = Math.abs(a - 0.5) * 2; return em(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: 0x8c7a66 })), (a < 0.5 ? -1 : 1) * (q * 0.46 + 0.03), 1.62 - q * 1.5, 0.05); }), CORES = [0xff7d6e, 0xffdf6a, 0x8fe08a, 0x8fd0ff]; frente.add(...lampadas);
  const tenda = em(grupo(em(cone, 0, H / 2, 0), frente, em(bola(0.09, 0xffd23f), 0, H + 0.03, 0), em(bola(0.17, 0x8fd0ff, 1.3, 0.55, 0.7), -0.1, 0.1, 0.42), em(bola(0.15, 0xffe08a, 1.3, 0.55, 0.7), 0.14, 0.09, 0.44)), 1.66, 0, -1.96); let luzes = false;
  const acende = (t = 0) => { dentro.emissiveIntensity = luzes ? 0.75 + 0.06 * Math.sin(t * 2) : 0; lampadas.forEach((m, n) => m.material.color.set(CORES[n % 4]).multiplyScalar(luzes ? 0.85 + 0.25 * Math.sin(t * 3 + n * 1.6) : 0.42)); };
  acende(); k.sempre((t) => { if (luzes) acende(t); });
  k.coisa(tenda, (o) => { luzes = !luzes; acende(); som.fx('tique', 0.5, luzes ? 1.2 : 0.9); if (luzes) som.fx('estrelas', 0.25); void mexe.balanca(o, 0.02); });
  // os planetas pendurados no teto dizem quem são
  ([['a Terra', 0.15, 0x3f9be0, -1.75, 3.75, 0], ['Marte', 0.13, 0xe0643c, -1.0, 4.15, 4], ['Júpiter', 0.27, 0xe2a86a, -0.2, 3.65, 7], ['Saturno', 0.2, 0xf0cf7a, 0.75, 4.05, 9], ['Netuno', 0.16, 0x4f6fe0, 1.55, 3.7, 12]] as const).forEach(([nome, r, cor, x, y, n]) => {
    const pl = bola(r, cor), q = grupo(em(caixa(0.01, 5.6 - y, 0.01, 0xffffff, 0.002), 0, (5.6 - y) / 2, 0), pl); q.children[0].castShadow = false;
    if (nome === 'Júpiter') pl.add(...[-0.3, 0.05, 0.38].map((h) => { const a = aro(Math.sqrt(1 - h * h) * r * 0.985, r * 0.07, 0xb9753f, 30); return em(a, 0, h * r, 0, 0, Math.PI / 2); }));
    if (nome === 'Saturno') { const a = aro(r * 1.6, r * 0.17, 0xd9a65a, 40); a.scale.z = 0.25; q.add(em(a, 0, 0, 0, 0, Math.PI / 2 - 0.35, 0.25)); }
    if (nome === 'a Terra') pl.add(em(bola(r * 0.55, 0x6cc15a, 1, 1, 0.4), -r * 0.2, r * 0.25, r * 0.72), em(bola(r * 0.4, 0x6cc15a, 1, 1, 0.4), r * 0.45, -r * 0.35, r * 0.68));
    k.coisa(em(q, x, y, -2.3), (o) => { k.nota(n, 0.4); p.aviso(`Este é ${nome}!`.replace('Este é a', 'Esta é a')); mexe.solta('brilho', k.onde(x, y, -2), 4, 0.04, 0.5); void mexe.balanca(o, 0.1, 1.8); });
  });
  parado.add(modelo('ruground', 2.0, 1.66, 0.012, -1.75)); void g;
}
