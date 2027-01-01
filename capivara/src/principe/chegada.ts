/** O Príncipe chega na nave do Leleco, que vem do multiverso por um portal no céu do quintal. Quem já tem o Príncipe recebe uma visita dos dois na mesma nave. */
import * as THREE from 'three';
import { Saiu, v3, type Ator, type Palco, type Voz } from '../palco';
import { Roda } from '../raposa/conto';
import { PR, ladra } from './late';
import type { LuluAtor } from './ator';
import { TAM_LELECO } from './leleco';
import { Nave, Portal, RAMPA, TAM_NAVE, limpaPouso } from './nave';

export const LE = 'leleco' as Voz;
/** Onde ela pousa e para onde a porta aponta. */
export const X = 0.62, Z = -3.5, GIRO = -0.3, TAM = TAM_NAVE;
/** O portal, no céu. */
const CEU = v3(0.35, 4.9, -6.4);
const DESCIDA = new THREE.CatmullRomCurve3([CEU, v3(1.15, 4.45, -5.3), v3(0.1, 3.15, -4.3), v3(X + 0.12, 1.5, Z), v3(X, 0, Z)], false, 'centripetal');
const macio = (k: number): number => k * k * (3 - 2 * k), entre = (a: number, b: number, k: number): number => Math.min(1, Math.max(0, (k - a) / (b - a)));
/** Passa um tiquinho do ponto e volta, como mola. */
const salta = (k: number): number => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;

export interface Kit { x: Roda; nave: Nave; portal: Portal; le: Ator; /** Depois que a criança pula, nada do que estava esperando continua. */ v<T>(r: Promise<T>): Promise<T> }

export async function naNave(p: Palco, roteiro: (k: Kit) => Promise<void>, arruma: () => void): Promise<void> {
  const x = new Roda(p), nave = new Nave(), portal = new Portal(), devolve = limpaPouso(p, X, Z, 2.5); let pulou = false;
  const botao = document.createElement('button'); botao.id = 'pr-pular'; botao.textContent = 'Pular';
  for (const n of ['pointerdown', 'pointerup', 'pointermove']) botao.addEventListener(n, (ev) => ev.stopPropagation());
  botao.onclick = () => { if (!pulou) { p.m.som.toque(); pulou = true; } };
  const le = await p.entra(LE, 0, 0, 0, TAM_LELECO); le.livre = true; le.olha = new THREE.Vector2(0, -0.1);
  const desmonta = (): void => { le.c.raiz.removeFromParent(); p.atores.delete(LE); nave.g.visible = false; portal.g.visible = false; portal.abre = 0; p.falaPe = false; };
  try {
    nave.cabine.add(le.c.raiz); le.c.raiz.position.set(0, 0, 0); nave.g.visible = false; nave.g.rotation.y = GIRO; nave.pouso = 0; portal.g.position.copy(CEU); portal.g.rotation.x = 0.12;
    p.grupo.add(nave.g, portal.g); p.tela.append(botao);
    x.cada((dt) => { nave.passo(dt); portal.passo(dt); });
    // quem avisa que a criança saiu é a espera do botão, aqui embaixo: o resto só para
    await Promise.race([roteiro({ x, nave, portal, le, v: (r) => new Promise((ok, nao) => { r.then((q) => { if (!pulou) ok(q); }, (e) => { if (!pulou && !(e instanceof Saiu)) nao(e); }); }) }), p.ate(() => pulou)]);
    botao.remove();
    if (pulou) { p.m.som.cala(); p.m.som.continuo('sopro2', false); p.fechaBalao(); await x.corte(() => { for (const a of p.atores.values()) { a.vai = null; a.chegou = null; a.olha = null; } desmonta(); arruma(); }); await p.espera(0.5); }
  } finally { botao.remove(); p.m.som.continuo('sopro2', false); desmonta(); devolve(); nave.dispose(); portal.dispose(); x.fecha(); }
}

/** O portal abre, a nave sai dele pequenininha e desce até o quintal. */
export async function pousa(p: Palco, { x, nave, portal, v }: Kit, fala: () => Promise<void>, nota = 'pr_nave', treme = 1): Promise<void> {
  // o balão dela vai para o pé da tela: assim não tapa a nave
  const som = p.m.som; p.falaPe = true; som.fx('carrilhao', 0.2, 1.05); void v(x.c.anima(1.5, (k) => { portal.abre = salta(k); }));
  const olhou = fala(); await v(p.espera(2.3));
  const voa = (k: number): void => {
    const s = 1 - (1 - k) ** 1.7 * (1 - 0.35 * k); DESCIDA.getPoint(macio(Math.min(1, s)), nave.g.position);
    nave.g.scale.setScalar(TAM_NAVE * (0.04 + 0.96 * macio(entre(0, 0.5, k)))); nave.g.rotation.set(0.1 * treme * Math.sin(k * 7 * treme) * (1 - k), GIRO + 1.5 * (1 - macio(k)), 0.13 * treme * Math.sin(k * 8.5 * treme) * (1 - k)); nave.pouso = macio(entre(0.55, 0.85, k)); nave.flutua = 1 - entre(0.8, 1, k);
  };
  // primeiro vai para o portal, pequenininha, e só então aparece
  voa(0); nave.g.visible = true; som.fx('vupt3', 0.16, 0.8); som.continuo('sopro2', true, 0.05, 0.8, 0.8); p.brilhos(CEU, 8);
  const diz = olhou.then(() => v(p.diz('capi', nota)));
  await v(x.c.anima(4.2, voa));
  nave.g.rotation.set(0, GIRO, 0); nave.pousa(); som.continuo('sopro2', false); som.fx('pouso', 0.26, 0.9); for (const q of [-1.5, 0, 1.5]) p.poeira(nave.ponto(q, 1.2), 4);
  void v(x.c.anima(1.2, (k) => { portal.abre = 1 - macio(k); }));
  await diz; p.falaPe = false;
}
/** O vidro abre, e o Leleco aparece dando tchauzinho. */
export async function abreCabine(p: Palco, { x, nave, le, v }: Kit): Promise<void> { p.m.som.fx('sopro', 0.18, 1.4); await v(x.c.anima(0.8, (k) => { nave.abreVidro = salta(k); })); le.c.acenar(); le.c.humor = 'feliz'; }
/** Fecha tudo, sobe e some pelo portal. */
export async function parte(p: Palco, { x, nave, portal, le, v }: Kit): Promise<void> {
  const som = p.m.som; le.olha = new THREE.Vector2(0, 0);
  await v(x.c.anima(0.7, (k) => { nave.abreVidro = 1 - macio(k); nave.abrePorta = Math.min(nave.abrePorta, 1 - macio(k)); })); som.fx('porta', 0.14, 1.3);
  p.camera(0, 2.42, -1.6, 4.5, 7, 1.5, 0.07); for (const a of p.atores.values()) if (a !== le) a.olha = new THREE.Vector2(0.25, 0.75);
  som.fx('carrilhao', 0.16, 1.2); som.continuo('sopro2', true, 0.05, 0.9, 0.6); void v(x.c.anima(1.3, (k) => { portal.abre = salta(k); }));
  for (const q of [-1.5, 1.5]) p.poeira(nave.ponto(q, 1.2), 4);
  const de = nave.g.position.clone(), g = new THREE.Vector3();
  await v(x.c.anima(3.3, (k) => {
    const s = macio(k); DESCIDA.getPoint(1 - s, g); nave.g.position.copy(g).lerp(de, 1 - entre(0, 0.1, k)); nave.flutua = entre(0, 0.2, k); nave.pouso = 1 - macio(entre(0.12, 0.35, k));
    nave.g.scale.setScalar(TAM_NAVE * (0.04 + 0.96 * (1 - macio(entre(0.5, 1, k))))); nave.g.rotation.set(0, GIRO + 1.3 * macio(k), 0.1 * Math.sin(k * 8) * (1 - k));
  }));
  nave.g.visible = false; som.continuo('sopro2', false); som.fx('vupt3', 0.14, 1.25); p.brilhos(CEU, 12); som.fx('estrelas', 0.16, 1.1);
  await v(x.c.anima(0.7, (k) => { portal.abre = 1 - macio(k); }));
  for (const a of p.atores.values()) a.olha = null;
}

/** Ele se despede, e a nave já vai subindo no fim da frase. O Príncipe responde latindo. */
async function tchau(p: Palco, k: Kit): Promise<void> {
  const { v } = k, disse = v(p.diz(LE, 'tchau')).then(() => { void ladra(p, 'chama', false).catch(() => 0); });
  await v(p.espera(2.2)); p.a('capi').c.acenar(); await parte(p, k); await disse;
}

/** A primeira vez: o Leleco traz o Príncipe. No fim, os dois ficam no quintal, prontos para a história da coroa. */
export async function chegaNaNave(p: Palco, a: LuluAtor): Promise<void> {
  const capi = await p.entra('capi', -1.02, 0.2, 0.25, 0.72), pr = await p.entra(PR, 0, 0, 0, 0.74); pr.c.raiz.visible = false; a.lulu.jeito = 'pe';
  p.camera(0, 2.42, -1.6, 4.5, 7, 0, 0.07);
  const fim = (): void => { capi.c.raiz.position.set(-0.66, 0, -0.1); pr.c.raiz.position.set(0.6, 0, 0.4); pr.c.raiz.rotation.y = pr.giro = -0.35; capi.c.raiz.rotation.y = capi.giro = 0.35; pr.c.raiz.visible = true; pr.livre = false; a.lulu.jeito = 'senta'; p.camera(0, 0.7, 0, 2.55, 2.5, 0); };
  await naNave(p, async (k) => {
    const { x, nave, le, v } = k, som = p.m.som, poe = (q: THREE.Vector3): void => { pr.c.raiz.position.set(q.x, 0, q.z); };
    await pousa(p, k, async () => { await v(p.espera(0.6)); capi.olha = new THREE.Vector2(0.2, 0.8); p.vira('capi', 2.5); p.faz('olha', 'capi'); await v(p.diz('capi', 'pr_ceu')); });
    capi.olha = null; p.vira('capi', 1.75); p.camera(0.1, 1.55, -1.5, 4.0, 5.3, 1.3, 0.11);
    // ele espera lá dentro, atrás da porta
    poe(nave.ponto(0, 0.72)); pr.c.raiz.rotation.y = pr.giro = GIRO; pr.c.raiz.visible = true; pr.c.ajusta(); let naRampa = true; x.cada(() => { if (!naRampa) return true; pr.c.raiz.position.y = nave.altura(pr.c.raiz.position); });
    void abreCabine(p, k); await v(p.espera(0.45)); le.olha = new THREE.Vector2(-0.25, -0.3); await v(p.diz(LE, 'oi'));
    // ele não aguenta esperar: late lá de dentro, e a porta já vai abrindo
    nave.sacode(0.5); void ladra(p, 'chama', false, true).catch(() => 0); await v(p.espera(0.35)); som.fx('porta', 0.2, 1.05); void v(x.c.anima(1, (q) => { nave.abrePorta = macio(Math.min(1, q * 1.05)); })); await v(p.espera(0.85)); p.brilhos(nave.ponto(0, 1.7).add(v3(0, 0.9, 0)), 6);
    p.faz('olha', 'capi');
    const ponta = nave.ponto(0, RAMPA.ate + 0.12), sai = v(p.anda(PR, ponta.x, ponta.z, GIRO, 1.9)); void v(p.espera(0.4)).then(() => ladra(p, 'feliz', false, true).catch(() => 0)); await sai;
    naRampa = false; pr.c.raiz.position.y = 0; p.camera(0.05, 1.5, -1.3, 3.8, 5, 1, 0.11); void v(p.anda(PR, 0.2, 0.35, -0.5, 2.3)).then(async () => { a.lulu.faz('pula'); p.coracoes(pr, 4); await v(p.espera(1)); a.lulu.faz('gira'); }); p.alegres('capi'); p.vira('capi', 0.9);
    le.olha = new THREE.Vector2(0.15, -0.35); await v(p.diz(LE, 'criei')); p.vira(PR, GIRO + 2.6); await v(p.diz(LE, 'cuida'));
    p.faz('palmas', 'capi'); le.c.acenar(); p.vira('capi', 1.9); p.vira(PR, GIRO + 2.9); await tchau(p, k);
    p.camera(0, 0.7, 0, 2.55, 2.5, 1.2); a.lulu.jeito = 'senta'; await Promise.all([v(p.anda('capi', -0.66, -0.1, 0.35)), v(p.anda(PR, 0.6, 0.4, -0.35))]);
  }, fim);
}

/** Para quem já tem o Príncipe: o Leleco passa para matar a saudade. `viu` avisa que a visita já valeu. */
export async function visitaDoLeleco(p: Palco, a: LuluAtor, viu: () => void): Promise<void> {
  const capi = await p.entra('capi', -1.02, 0.2, 0.3, 0.72), pr = await p.entra(PR, 0.35, 0.5, -0.3, 0.74); a.lulu.jeito = 'senta'; p.camera(0, 2.42, -1.6, 4.5, 7, 0, 0.07);
  await naNave(p, async (k) => {
    const { nave, le, v } = k;
    await pousa(p, k, async () => { await v(p.espera(0.6)); a.lulu.jeito = 'pe'; for (const q of [capi, pr]) q.olha = new THREE.Vector2(0.2, 0.8); p.vira(PR, 2.7); p.vira('capi', 2.5); void ladra(p, 'chama', false).catch(() => 0); await v(p.espera(1.1)); await v(p.diz('capi', 'pr_visita')); });
    viu(); capi.olha = pr.olha = null; p.vira('capi', 1.75); p.camera(0.1, 1.5, -1.4, 4.0, 5.2, 1.3, 0.11);
    void abreCabine(p, k); await v(p.espera(0.45)); le.olha = new THREE.Vector2(0, -0.35);
    const perto = nave.ponto(0.5, 2.2), corre = v(p.anda(PR, perto.x, perto.z, GIRO + Math.PI, 2.4)); await v(p.diz(LE, 'saudade')); await corre; a.lulu.faz('pula'); await v(ladra(p, 'feliz', true, true)); p.coracoes(pr, 5);
    p.vira(PR, GIRO + 2.3); await v(p.diz(LE, 'visita')); a.lulu.faz('gira'); await v(ladra(p, 'conta', true, true)); p.vira('capi', 0.9); await v(p.diz('capi', 'pr_conta'));
    le.c.humor = 'feliz'; await v(p.diz(LE, 'feliz')); p.faz('palmas', 'capi'); void v(p.anda(PR, 0.3, 0.3, GIRO + 2.9, 2)); await v(p.diz('capi', 'pr_trazer'));
    le.c.acenar(); p.vira('capi', 1.9); await tchau(p, k); p.camera(0, 0.9, 0, 2.7, 2.9, 1); void v(p.anda('capi', -0.66, -0.1, 0.3)); await v(p.anda(PR, 0.55, 0.35, -0.3)); await v(ladra(p, 'feliz')); p.coracoes(pr, 5); p.coracoes(capi, 5); await v(p.espera(0.9));
  }, () => { viu(); capi.c.raiz.position.set(-0.66, 0, -0.1); pr.c.raiz.position.set(0.55, 0, 0.35); capi.c.raiz.rotation.y = capi.giro = 0.3; pr.c.raiz.rotation.y = pr.giro = -0.3; p.camera(0, 0.9, 0, 2.7, 2.9, 0); });
}
