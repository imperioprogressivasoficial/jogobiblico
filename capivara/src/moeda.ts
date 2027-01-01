import './moeda.css';

/** A moeda de ouro (modelo em ferramentas/moeda.py) usada no contador, nos preços e nos prêmios. */
export const MOEDA = '<img class="moedinha" src="./arte/moeda.webp" alt="" draggable="false">';

addEventListener('pointerdown', () => setTimeout(() => { new Image().src = './arte/moeda-giro.webp'; }, 2500), { once: true }); // o giro vem depois do primeiro toque, sem disputar a abertura com os modelos
const mola = 'cubic-bezier(.3,1.7,.5,1)';
let [vista, alvo, voando] = [0, 0, 0];
const texto = (n: number) => { const b = document.querySelector('#moedas'); if (b) b.textContent = String(n); };

/** Número do contador: quando há moedas voando, só sobe conforme elas chegam. */
export function contaMoedas(n: number): void {
  alvo = n;
  if (!voando || n < vista) { vista = n; texto(n); }
}

/** O contador dá um pulinho. */
function pulinho(caixa: Element, forte: number): void {
  caixa.querySelector('.moedinha')?.animate([{ transform: 'none' }, { transform: `translateY(${-7 * forte}px) rotate(-14deg) scale(${1 + 0.24 * forte})`, offset: 0.4 }, { transform: 'none' }], { duration: 330, easing: mola });
  caixa.querySelector('b')?.animate([{ transform: 'none' }, { transform: `scale(${1 + 0.16 * forte})`, offset: 0.35 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
}

/** Moedas saltam de (x, y), giram no ar e voam até o contador. */
export function voaMoedas(q: number, x: number, y: number, som?: (i: number, fim: boolean) => void): void {
  const caixa = document.querySelector('.moedas');
  const fim = caixa?.getBoundingClientRect();
  if (!caixa || !fim?.width) return;
  const n = Math.min(10, Math.max(2, Math.ceil(q / 2.5)));
  const [fx, fy] = [fim.left + 3, fim.top + fim.height / 2];
  voando += n;
  for (let i = 0; i < n; i++) {
    const m = document.createElement('i');
    m.className = 'voa';
    const giro = document.createElement('i');
    giro.style.animationDuration = `${0.46 + Math.random() * 0.3}s`;
    giro.style.animationDelay = `${-Math.random() * 0.6}s`;
    m.append(giro);
    document.body.append(m);
    // salto em arco, um instante no alto, e o voo curvo até o topo
    const lado = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0;
    const [px, py] = [x + lado * (52 + 11 * n) + (Math.random() - 0.5) * 20, y - 62 - Math.random() * 64];
    const [cx, cy] = [px + (px - fx) * 0.12 + lado * 26, py + 34];
    const passos: Keyframe[] = [];
    const subida = 0.46;
    for (let k = 0; k <= 26; k++) {
      const u = k / 26;
      let [tx, ty, s] = [0, 0, 1];
      if (u < subida) {
        const v = u / subida;
        [tx, ty] = [x + (px - x) * (1 - (1 - v) ** 2), y + (py - y) * Math.sin(v * 1.95) / Math.sin(1.95)];
        s = Math.min(1.12, v * 3.2) * (1 + 0.06 * Math.sin(v * 9));
      } else {
        const v = ((u - subida) / (1 - subida)) ** 1.7;
        [tx, ty] = [px * (1 - v) ** 2 + 2 * cx * v * (1 - v) + fx * v * v, py * (1 - v) ** 2 + 2 * cy * v * (1 - v) + fy * v * v];
        s = 1.12 - 0.22 * v;
      }
      passos.push({ transform: `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(3)})`, opacity: k ? 1 : 0 });
    }
    const a = m.animate(passos, { duration: 980 + Math.random() * 70, delay: i * 62, fill: 'both' });
    let foi = false;
    const chega = () => {
      if (foi) return;
      foi = true;
      m.remove();
      voando--;
      vista = voando ? Math.min(alvo, vista + Math.ceil((alvo - vista) / (voando + 1))) : alvo;
      texto(vista);
      pulinho(caixa, voando ? 0.7 : 1);
      som?.(i, !voando);
      const p = document.createElement('i');
      p.className = 'plim';
      document.body.append(p);
      p.animate([{ transform: `translate(${fx}px,${fy}px) scale(.3)`, opacity: 0.95 }, { transform: `translate(${fx}px,${fy}px) scale(1.25)`, opacity: 0 }], { duration: 300, easing: 'ease-out' }).onfinish = () => p.remove();
    };
    a.onfinish = a.oncancel = chega;
  }
}
