/** Brincar de verdade com a coisa da briga: a pipa voa, o trem anda, o cavalinho balança. */
import * as THREE from 'three';
import { sorte, v3, type Ator } from '../palco';
import type { Cena } from './cena';

export interface Uso { quadro(dt: number): void; fim(): void; /** Onde tocar para passar a vez. */ meio(): THREE.Vector3 }
const { sin, cos, PI } = Math;
export function usa(c: Cena, nome: string, o: THREE.Object3D, a: Ator, l: number): Uso {
  const { p } = c, r = a.c.raiz, tam = o.scale.x, casa = o.position.clone(), eu = r.position.clone();
  let t = 0, toque = 0;
  const cada = (seg: number, f: () => void, dt: number) => { if ((toque -= dt) < 0) { toque = seg; f(); } };
  const volta = (): void => { a.livre = false; a.anda = 0; r.position.copy(eu); r.rotation.x = r.rotation.z = 0; o.position.copy(casa).setY(0); o.rotation.set(0, 0, 0); o.scale.setScalar(tam); if (o.parent !== p.grupo) { p.grupo.add(o); o.position.copy(casa).setY(0); } };
  const normal = (quadro: (dt: number) => void, meio = () => o.position.clone().add(v3(0, 0.3, 0))): Uso => ({ quadro: (dt) => { t += dt; quadro(dt); }, fim: volta, meio });
  switch (nome) {
    case 'pipa': // voa alto, com a linha na mão
      return normal((dt) => { const k = Math.min(1, t * 1.2); o.position.set(eu.x - 0.25 * l + sin(t * 1.7) * 0.16, k * (1.28 + sin(t * 2.3) * 0.12), eu.z + 0.25); o.rotation.z = sin(t * 1.7) * 0.22; a.olha = new THREE.Vector2(-0.3 * l, -0.7); cada(0.9, () => c.som.fx('sopro2', 0.18, 1.3), dt); }, () => o.position.clone().add(v3(0, 0.35, 0)));
    case 'cavalo': case 'foguete': { // sobe em cima e balança (ou decola um pouquinho)
      const voa = nome === 'foguete', alto = new THREE.Box3().setFromObject(o).max.y - o.position.y;
      a.livre = true;
      return normal((dt) => {
        const k = Math.min(1, t * 2.4), y = voa ? k * (0.28 + sin(t * 2) * 0.1) : 0;
        o.position.set(casa.x, y, casa.z - 0.1); o.rotation.x = voa ? 0 : sin(t * 5.2) * 0.12;
        r.position.lerpVectors(eu, v3(casa.x, y + alto * (voa ? 0.5 : 0.36), casa.z - (voa ? 0.32 : 0.16)), k); r.rotation.y += (-0.25 * l - r.rotation.y) * Math.min(1, dt * 6); r.rotation.x = voa ? 0 : o.rotation.x;
        if (voa) { if (Math.random() < dt * 22) p.m.solta('migalha', v3(casa.x + sorte(0.16), y + 0.02, casa.z), 0.05, v3(sorte(0.4), -0.5, 0.1), 0.6); cada(0.8, () => c.som.fx('sopro', 0.2, 0.8), dt); } else cada(0.6, () => c.som.fx(toque ? 'pmad1' : 'pmad2', 0.3), dt);
      }, () => o.position.clone().add(v3(0, 0.35, 0.2)));
    }
    case 'bambole': // gira na cintura
      return normal((dt) => { const s = r.scale.y, g = t * 9; o.position.set(eu.x + cos(g) * 0.05, 0.42 * s - 0.36 * tam, eu.z + sin(g) * 0.05 + 0.02); o.rotation.set(0, 0, 0); const y = o.position.y; o.rotation.x = PI / 2 + sin(g) * 0.13; o.rotation.y = cos(g) * 0.13; o.position.y = y + 0.4; r.rotation.y = sin(g) * 0.1; cada(0.55, () => c.som.fx('swish', 0.16, 1.2), dt); }, () => c.meio(a));
    case 'trem': // dá a volta em quem brinca
      return normal((dt) => { const g = t * 1.9; o.position.set(eu.x + sin(g) * 0.62, 0, eu.z + 0.12 + cos(g) * 0.55); o.rotation.y = g + PI / 2 + PI; a.olha = new THREE.Vector2(sin(g) * 0.8, 0.7); cada(0.42, () => c.som.fx('tique', 0.22, 0.8), dt); });
    case 'xilofone':
      return normal((dt) => { cada(0.42, () => { c.som.sino([523, 587, 659, 784, 880][Math.floor(Math.random() * 5)]); p.m.solta('brilho', o.position.clone().add(v3(sorte(0.6), 0.35, 0.1)), 0.05, v3(sorte(0.3), 0.7, 0), 0.8); a.c.falar(0.2); }, dt); o.position.y = Math.abs(sin(t * 7.5)) * 0.02; a.olha = new THREE.Vector2(0, 0.8); });
    case 'bola': case 'bolona':
      return normal((dt) => { const k = (t * 1.5) % 1; o.position.set(casa.x + sin(t * 1.5) * 0.12, Math.abs(sin(k * PI)) * 0.62, casa.z - 0.05); o.rotation.x += dt * 6; if (k < 0.06) cada(0.3, () => { c.som.fx('boing', 0.22, 1.2); a.c.pular(); }, dt); else toque -= dt; });
    case 'livro': // lê e o outro espia
      a.olha = new THREE.Vector2(0, 0.7);
      return normal((dt) => { o.position.set(casa.x * 0.9, 0.12 + sin(t * 2) * 0.01, casa.z - 0.02); o.rotation.x = -0.25; o.rotation.y = -0.2 * l; cada(1.1, () => { c.som.fx('papel', 0.35); p.m.solta('brilho', o.position.clone().add(v3(0, 0.4, 0.1)), 0.05, v3(sorte(0.4), 0.5, 0), 0.9); }, dt); });
    case 'coroa': { // na cabeça, com toda a pose
      const s = r.scale.y; a.c.topo.add(o); o.position.set(0, 0.02, 0); o.rotation.set(0, 0, 0); o.scale.setScalar((tam * 0.92) / s / 1.15);
      a.c.agir('comemora'); c.som.fx('carrilhao', 0.35);
      return normal((dt) => cada(0.5, () => p.m.solta('brilho', p.cabeca(a, 0.2).add(v3(sorte(0.5), 0, 0.2)), 0.05, v3(sorte(0.3), 0.4, 0), 0.8), dt), () => c.meio(a));
    }
    case 'escorrega': { // sobe a escada, senta e desce
      a.livre = true; const s = tam, x0 = casa.x;
      return normal(() => {
        const k = (t % 2.5) / 2.5, base = casa.z + 0.02;
        if (k < 0.32) { const q = k / 0.32; r.position.set(x0 - 0.42 * s, q * 0.55 * s, base); r.rotation.y = PI / 2; a.anda = 0.8; } else if (k < 0.42) { r.position.set(x0 - 0.22 * s, 0.62 * s, base); a.anda = 0; r.rotation.y = PI / 2 - 0.3; } else { const q = Math.min(1, (k - 0.42) / 0.4), e = q * q * (3 - 2 * q); r.position.set(x0 + (-0.12 + 0.72 * e) * s, (0.6 * (1 - e) + 0.08) * s, base); r.rotation.y = PI / 2 - 0.5; r.rotation.x = 0; if (q > 0 && q < 0.1 && toque <= 0) { toque = 1; c.som.fx('desce', 0.4, 1.1); } if (q >= 1) toque = 0; }
      });
    }
    case 'janela': // viaja olhando a paisagem
      a.livre = true;
      return normal((dt) => { const q = Math.min(1, t * 2); r.position.lerpVectors(eu, v3(casa.x + 0.29 * tam * l, 0.13 * tam, casa.z - 0.32), q); r.rotation.y = 0; o.position.y = Math.abs(sin(t * 8)) * 0.025; r.position.y += o.position.y; o.rotation.z = sin(t * 4) * 0.012; p.cenario.anda(0); cada(1.2, () => c.som.fx('buzina', 0.12, 1.1), dt); });
    case 'cata': return normal((dt) => { o.position.set(eu.x + 0.3 * -l, 0.1, eu.z + 0.32); o.rotation.z = sin(t * 2.2) * 0.12; o.rotation.y = t * 7; cada(0.7, () => c.som.fx('sopro2', 0.2, 1.4), dt); });
    default: // pula de alegria junto com a coisa
      a.c.agir('danca');
      return normal((dt) => { o.position.y = Math.abs(sin(t * 5)) * 0.12; o.rotation.z = sin(t * 5) * 0.07; cada(0.62, () => c.som.fx('toc', 0.25, 1.2), dt); });
  }
}
