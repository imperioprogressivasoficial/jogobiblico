/** As cenas do capítulo 2: a nave cai soltando fumaça no quintal; depois do conserto, o rádio traz o capitão Tom e a primeira joia. */
import * as THREE from 'three';
import { liso, type Voz } from '../../palco';
import { GIRO, LE, TAM, X, Z, abreCabine, naNave, parte, pousa, type Kit } from '../chegada';
import { PR, ladra } from '../late';
import type { Cena } from './roteiros';

const TOM = 'tom' as Voz, FUMACA = liso(0x8d8799, 1);
/** Solta fumacinha da nave até alguém mandar parar. */
function fumega(p: Cena['p'], { x, nave }: Kit): () => void { let t = 0; return x.cada((dt) => { if (nave.g.visible && (t -= dt) < 0) { t = 0.28; p.poeira(nave.ponto(-0.7, 0.2).setY(nave.g.position.y + 1.9 * nave.g.scale.y), 1, FUMACA); } }); }

export async function antes({ p, dog }: Cena): Promise<void> {
  const capi = await p.entra('capi', -1.02, 0.2, 0.3, 0.72), pr = await p.entra(PR, 0.35, 0.5, -0.3, 0.74); dog.lulu.jeito = 'senta'; p.camera(0, 2.42, -1.6, 4.5, 7, 0, 0.07);
  await naNave(p, async (k) => {
    const { x, nave, le, v } = k, som = p.m.som, para = fumega(p, k);
    await pousa(p, k, async () => { await v(p.espera(0.5)); dog.lulu.jeito = 'pe'; for (const q of [capi, pr]) q.olha = new THREE.Vector2(0.2, 0.8); p.vira(PR, 2.7); p.vira('capi', 2.5); await v(ladra(p, 'chama', true, true)); }, 'pc_fumaca', 2.6);
    // ela pousa torta: um pé afunda e a nave cai de lado
    som.fx('range1', 0.24, 0.8); nave.sacode(0.8); await v(x.c.anima(0.5, (q) => { nave.g.rotation.z = -0.13 * (1 - Math.cos(q * 9) * (1 - q)); }));
    capi.olha = pr.olha = null; p.faz('olha', 'capi'); p.vira('capi', 1.75); p.camera(0.1, 1.5, -1.4, 4.0, 5.2, 1.2, 0.11);
    void abreCabine(p, k); await v(p.espera(0.5)); le.olha = new THREE.Vector2(0, -0.3); await v(p.diz(LE, 'quebrou'));
    void v(p.anda(PR, nave.ponto(-0.2, 2.5).x, nave.ponto(-0.2, 2.5).z, GIRO + Math.PI, 2.2)).then(() => dog.lulu.faz('pula')); await v(p.diz(LE, 'ajuda'));
    p.vira('capi', 0.5); p.alegres('capi'); await v(p.diz('capi', 'pc_ajudo')); p.faz('comemora', 'capi'); await v(ladra(p, 'feliz', true, true)); p.coracoes(pr, 4); para(); await v(p.espera(0.5));
  }, () => { capi.c.raiz.position.set(-0.66, 0, -0.1); pr.c.raiz.position.set(0.55, 0, 0.35); });
}

export async function depois({ p, dog }: Cena): Promise<void> {
  const capi = await p.entra('capi', -1.02, 0.1, 1.75, 0.72), pr = await p.entra(PR, 0.3, 0.35, GIRO + 2.7, 0.74); dog.lulu.jeito = 'pe'; p.camera(0.1, 1.55, -1.5, 4.0, 5.3, 0, 0.11);
  await naNave(p, async (k) => {
    const { nave, le, v } = k, som = p.m.som;
    nave.g.position.set(X, 0, Z); nave.g.rotation.set(0, GIRO, 0); nave.g.scale.setScalar(TAM); nave.flutua = 0; nave.pouso = 1; nave.abreVidro = 1; nave.g.visible = true; le.olha = new THREE.Vector2(0, -0.25);
    nave.sacode(0.4); p.brilhos(nave.ponto(0, 1).setY(2.4), 12); som.fx('carrilhao', 0.2, 1.1); le.c.agir('comemora'); await v(p.diz(LE, 'pronta')); p.faz('palmas', 'capi');
    await v(p.diz(LE, 'faisca')); dog.lulu.faz('gira'); await v(ladra(p, 'conta', true, true)); p.coracoes(pr, 4);
    // o rádio chia, e o capitão Tom chama
    som.fx('tique', 0.4, 1.6); som.fx('sineta', 0.2, 1.3, 0.25); nave.sacode(0.25); le.c.agir('olha'); await v(p.espera(0.7)); p.faz('olha', 'capi'); await v(p.radio(TOM, 'radio', LE));
    await v(p.diz(LE, 'joias')); p.vira('capi', 0.4); p.faz('comemora', 'capi'); await v(p.diz('capi', 'pc_paris')); void ladra(p, 'chama', false, true).catch(() => 0);
    le.c.acenar(); p.vira('capi', 1.9); capi.c.acenar(); await v(p.espera(0.9)); await parte(p, k); p.camera(0, 0.9, 0, 2.7, 2.9, 1); void v(p.anda('capi', -0.66, -0.1, 0.3)); await v(p.anda(PR, 0.55, 0.35, -0.3)); p.coracoes(pr, 5); await v(p.espera(0.6));
  }, () => { capi.c.raiz.position.set(-0.66, 0, -0.1); pr.c.raiz.position.set(0.55, 0, 0.35); capi.c.raiz.rotation.y = capi.giro = 0.3; pr.c.raiz.rotation.y = pr.giro = -0.3; p.camera(0, 0.9, 0, 2.7, 2.9, 0); });
}
