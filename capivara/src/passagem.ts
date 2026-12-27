import type { Som } from './som';
import type { Lugar } from './cenarios';

/** Cada lugar tem a sua passagem: a tela é coberta com coisas de lá, a cena troca por baixo e tudo se abre. */
export type Tema = Lugar | 'jogo';

const anima = (el: Element, q: Keyframe[], o: KeyframeAnimationOptions) => el.animate(q, { fill: 'both', ...o }).finished.catch(() => 0);
/** Espera, mas não para sempre: sinal parado ou celular engasgado não podem prender a tela. */
const ate = (p: Promise<unknown>, ms: number) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
const acaso = (a: number, b: number) => a + Math.random() * (b - a);
const caixa = (pai: Element, classe: string, estilo: Partial<CSSStyleDeclaration> = {}, dentro = ''): HTMLElement => {
  const d = document.createElement('div');
  d.className = classe;
  d.innerHTML = dentro;
  Object.assign(d.style, estilo);
  pai.append(d);
  return d;
};
type Partes = { entra: () => Promise<unknown>; sai: () => Promise<unknown> };

/** Figuras espalhadas numa grade meio torta, para cobrir a tela sem buraco. */
function espalha(pai: Element, fotos: string[], n: number, tam: number): { el: HTMLElement; x: number; y: number }[] {
  const [w, h] = [innerWidth, innerHeight];
  const col = Math.max(3, Math.round(Math.sqrt((n * w) / h)));
  const lin = Math.ceil(n / col);
  return Array.from({ length: col * lin }, (_, i) => {
    const x = ((i % col) + 0.5 + acaso(-0.22, 0.22) + (Math.floor(i / col) % 2 ? 0.22 : -0.22)) * (w / col);
    const y = (Math.floor(i / col) + 0.5 + acaso(-0.2, 0.2)) * (h / lin);
    const t = tam * acaso(0.85, 1.2);
    const el = caixa(pai, 'p-fig', { left: `${x - t / 2}px`, top: `${y - t / 2}px`, width: `${t}px`, height: `${t}px` }, `<img src="${fotos[i % fotos.length]}" alt="">`);
    return { el, x, y };
  });
}

/** Coisas caindo de cima até cobrir, e depois caindo para fora. */
function chuva(c: HTMLElement, som: Som, fundo: string, fotos: string[], n = 22): Partes {
  const pano = caixa(c, `p-pano ${fundo}`);
  const h = innerHeight;
  const g = espalha(c, fotos, n, Math.min(210, Math.max(innerWidth, 300) * 0.43));
  return {
    entra: () => {
      som.fx('sopro', 0.8, 0.9);
      [0.12, 0.24, 0.36, 0.48].forEach((t, i) => som.fx('cesta', 0.8, 0.85 + i * 0.09, t));
      void anima(pano, [{ transform: 'translateY(-112%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
      return Promise.all(g.map(({ el, y }) => {
        const giro = acaso(-200, 200);
        const fim = acaso(-24, 24);
        return anima(el, [
          { transform: `translateY(${-h * 1.05 - 80}px) rotate(${giro}deg)`, easing: 'cubic-bezier(.45,.1,.7,.9)' },
          { transform: `translateY(0) rotate(${fim}deg) scale(1.08,.9)`, offset: 0.72 },
          { transform: `translateY(-14px) rotate(${fim}deg) scale(.96,1.05)`, offset: 0.86 },
          { transform: `translateY(0) rotate(${fim}deg)` },
        ], { duration: 520, delay: (1 - y / h) * 170 + acaso(0, 70) });
      }));
    },
    sai: () => {
      som.fx('sopro', 0.7, 1.1);
      void anima(pano, [{ transform: 'none' }, { transform: 'translateY(112%)' }], { duration: 560, delay: 90, easing: 'cubic-bezier(.6,0,.8,.5)' });
      return Promise.all(g.map(({ el, y }) => anima(el, [{ transform: 'none' }, { transform: 'translateY(-26px) rotate(12deg)', offset: 0.25, easing: 'ease-in' }, { transform: `translateY(${h * 1.15}px) rotate(${acaso(-160, 160)}deg)` }], { duration: 600, delay: (1 - y / h) * 130 })));
    },
  };
}

const onda = (cor: string) => `<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path fill="${cor}" d="M0 60V28${Array.from({ length: 6 }, (_, i) => `Q${i * 200 + 50} ${-6} ${i * 200 + 100} 28T${i * 200 + 200} 28`).join('')}V60Z"/></svg>`;

/** A água sobe com bolhas e ela passa dentro de uma bolha. */
function agua(c: HTMLElement, som: Som): Partes {
  const fundo = caixa(c, 'p-agua atras', {}, onda('#8ee0f2'));
  const frente = caixa(c, 'p-agua', {}, onda('#45bfe0'));
  const h = innerHeight;
  const bolhas = Array.from({ length: 26 }, () => {
    const t = acaso(16, 74);
    return caixa(c, 'p-bolha', { left: `${acaso(-4, 98)}%`, top: '100%', width: `${t}px`, height: `${t}px` });
  });
  const ela = caixa(c, 'p-bolha p-ela', {}, '<img src="./arte/capi.webp" alt="">');
  return {
    entra: () => {
      som.mergulho();
      som.fx('bolhas', 0.9, 1, 0.25);
      for (const b of bolhas) void anima(b, [{ transform: 'translate(0,0) scale(.5)' }, { transform: `translate(${acaso(-40, 40)}px, ${-h * 0.6}px) scale(1)`, offset: 0.5 }, { transform: `translate(${acaso(-40, 40)}px, ${-h * 1.25}px) scale(1.05)` }], { duration: acaso(1100, 1900), delay: acaso(80, 560) });
      void anima(ela, [{ transform: `translateY(${h * 0.75}px) rotate(-14deg)` }, { transform: 'translateY(-16px) rotate(8deg)', offset: 0.8 }, { transform: 'none' }], { duration: 720, delay: 60, easing: 'ease-out' });
      void anima(fundo, [{ transform: 'translate(0,108%)' }, { transform: 'translate(-16.66%,0)' }], { duration: 520, easing: 'cubic-bezier(.35,.6,.4,1)' });
      return anima(frente, [{ transform: 'translate(-16.66%,112%)' }, { transform: 'translate(0,0)' }], { duration: 640, delay: 50, easing: 'cubic-bezier(.35,.6,.4,1)' });
    },
    sai: () => {
      som.fx('bolha', 0.9);
      void anima(ela, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.22)', opacity: 1, offset: 0.2 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 300, easing: 'ease-out' });
      void anima(frente, [{ transform: 'none' }, { transform: 'translate(-16.66%,112%)' }], { duration: 640, delay: 60, easing: 'cubic-bezier(.5,0,.75,.6)' });
      return anima(fundo, [{ transform: 'translate(-16.66%,0)' }, { transform: 'translate(0,112%)' }], { duration: 700, delay: 110, easing: 'cubic-bezier(.5,0,.75,.6)' });
    },
  };
}

/** Anoitece: nuvens fecham, a lua desce balançando e as estrelas acendem. */
function noite(c: HTMLElement, som: Som, lua: string, estrela: string): Partes {
  const ceu = caixa(c, 'p-noite');
  const pontos = Array.from({ length: 22 }, (_, i) => {
    const t = i % 5 ? acaso(5, 11) : acaso(26, 40);
    return caixa(c, i % 5 ? 'p-ponto' : 'p-fig', { left: `${acaso(3, 95)}%`, top: `${acaso(4, 74)}%`, width: `${t}px`, height: `${t}px` }, i % 5 ? '' : `<img src="${estrela}" alt="">`);
  });
  const l = caixa(c, 'p-lua', {}, `<b></b><img src="${lua}" alt="">`);
  const nuvens = [-1, 1].flatMap((lado) => [0, 1, 2].map((i) => ({ lado, i, el: caixa(c, 'p-nuvem', { [lado < 0 ? 'left' : 'right']: `${-14 + i * 5}%`, bottom: `${-5 + i * 9}%`, width: `${88 - i * 14}vmin`, zIndex: String(4 - i), opacity: '1', filter: `brightness(${1 - i * 0.13})` } as Partial<CSSStyleDeclaration>, '<u></u><u></u><u></u><u></u>') })));
  return {
    entra: () => {
      som.fx('desce', 0.9);
      for (const p of pontos) void anima(p, [{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'none' }], { duration: 420, delay: acaso(260, 820), easing: 'ease-out' });
      for (const n of nuvens) void anima(n.el, [{ transform: `translateX(${n.lado * 115}%)` }, { transform: 'none' }], { duration: 760 + n.i * 90, easing: 'cubic-bezier(.2,.7,.3,1)' });
      void anima(ceu, [{ transform: 'translateY(-104%)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,.6,.3,1)' });
      return anima(l, [{ transform: 'translateY(-85vh) rotate(16deg)' }, { transform: 'translateY(22px) rotate(-10deg)', offset: 0.62 }, { transform: 'translateY(-6px) rotate(5deg)', offset: 0.84 }, { transform: 'none' }], { duration: 900, delay: 60, easing: 'ease-in-out' });
    },
    sai: () => {
      som.fx('estrelas', 0.8);
      for (const p of pontos) void anima(p, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60px) scale(.2)', opacity: 0 }], { duration: 420, delay: acaso(0, 140) });
      for (const n of nuvens) void anima(n.el, [{ transform: 'none' }, { transform: `translateX(${n.lado * 120}%)` }], { duration: 640, delay: n.i * 40, easing: 'cubic-bezier(.6,0,.8,.5)' });
      void anima(l, [{ transform: 'none' }, { transform: 'translateY(-90vh) rotate(-14deg)' }], { duration: 560, easing: 'cubic-bezier(.6,-.2,.8,.5)' });
      return anima(ceu, [{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 180, easing: 'ease-in' });
    },
  };
}

/** Os arbustos do quintal fecham dos dois lados e o vento leva folhas e flores. */
function folhas(c: HTMLElement, som: Som, arbustos: string[], flores: string[]): Partes {
  const lados = [-1, 1].map((lado) => {
    const p = caixa(c, `p-mata ${lado < 0 ? 'esq' : 'dir'}`);
    const n = 10;
    for (let i = 0; i < n * 2; i++) {
      const t = acaso(58, 72);
      const longe = i < n;
      caixa(p, 'p-fig', { width: `${t}vmin`, height: `${t}vmin`, top: `${((i % n) / (n - 1)) * 104 - 16}%`, [lado < 0 ? 'right' : 'left']: longe ? `${acaso(-30, -24)}vmin` : `${acaso(0, 10)}vmin`, filter: `brightness(${longe ? 1.35 : 1.7}) saturate(1.1)` } as Partial<CSSStyleDeclaration>, `<img src="${arbustos[i % arbustos.length]}" alt="">`);
    }
    for (let i = 0; i < 9; i++) { const t = acaso(20, 30); caixa(p, 'p-fig', { width: `${t}vmin`, height: `${t}vmin`, top: `${acaso(4, 88)}%`, [lado < 0 ? 'right' : 'left']: `${acaso(-4, 34)}vmin` } as Partial<CSSStyleDeclaration>, `<img src="${flores[i % flores.length]}" alt="">`); }
    return { p, lado };
  });
  const voa = Array.from({ length: 24 }, (_, i) => caixa(c, 'p-folha', { top: `${acaso(-4, 92)}%`, left: '-12%', background: ['#8fd14f', '#4fa83d', '#ffc83d', '#ff9fc0', '#ffffff', '#c6e26b'][i % 6], width: `${acaso(14, 30)}px` }));
  return {
    entra: () => {
      som.fx('mato2', 1);
      som.fx('mato1', 0.8, 1, 0.22);
      for (const f of voa) void anima(f, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(60vw, ${acaso(-60, 60)}px) rotate(${acaso(200, 500)}deg)`, offset: 0.5 }, { transform: `translate(130vw, ${acaso(-20, 160)}px) rotate(${acaso(500, 1000)}deg)` }], { duration: acaso(1000, 1700), delay: acaso(0, 520), easing: 'linear' });
      return Promise.all(lados.map(({ p, lado }) => anima(p, [{ transform: `translateX(${lado * 160}%)` }, { transform: `translateX(${lado * -3}%) rotate(${lado * -1.5}deg)`, offset: 0.78 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.6,.4,1)' })));
    },
    sai: () => {
      som.fx('mato1', 0.9, 1.1);
      som.passarinho();
      return Promise.all(lados.map(({ p, lado }) => anima(p, [{ transform: 'none' }, { transform: `translateX(${lado * -4}%)`, offset: 0.18, easing: 'cubic-bezier(.6,0,.8,.6)' }, { transform: `translateX(${lado * 165}%)` }], { duration: 640 })));
    },
  };
}

/** A estrada entra puxada pelo carro dela, passeia um pouquinho e vai embora. */
function estrada(c: HTMLElement, som: Som, carro: string, arvores: string[], bici: boolean): Partes {
  const p = caixa(c, 'p-estrada', {}, '<b></b><b></b><b></b><s></s>');
  const fila = caixa(p, 'p-fila');
  for (let i = 0; i < 12; i++) { const t = acaso(26, 38); caixa(fila, 'p-fig', { width: `${t}vmin`, height: `${t}vmin`, left: `${i * 18}vw`, bottom: `${acaso(-2, 2)}vmin` }, `<img src="${arvores[i % arvores.length]}" alt="">`); }
  const v = caixa(c, 'p-carro', {}, `<img src="${carro}" alt="">`);
  const pos = Array.from({ length: 9 }, () => caixa(c, 'p-po'));
  const [w, vai] = [innerWidth, 'cubic-bezier(.3,.6,.4,1)'];
  return {
    entra: () => {
      som.motor(bici);
      void anima(fila, [{ transform: 'translateX(0)' }, { transform: 'translateX(-90vw)' }], { duration: 1900, easing: 'linear' });
      void anima(p.querySelector('s')!, [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 1900, easing: 'linear' });
      pos.forEach((q, i) => void anima(q, [{ transform: 'translate(0,0) scale(.3)', opacity: 0.9 }, { transform: `translate(${-acaso(90, 190)}px, ${-acaso(10, 60)}px) scale(1.7)`, opacity: 0 }], { duration: 620, delay: 380 + i * 110, easing: 'ease-out' }));
      void v.firstElementChild!.animate([{ transform: 'translateY(0) rotate(-1deg)' }, { transform: 'translateY(-5px) rotate(1deg)' }], { duration: 130, iterations: 24, direction: 'alternate', easing: 'ease-in-out' });
      void anima(p, [{ transform: 'translateX(104%)' }, { transform: 'none' }], { duration: 460, easing: vai });
      return anima(v, [{ transform: `translateX(${-w}px)` }, { transform: 'translateX(24px)', offset: 0.75 }, { transform: 'none' }], { duration: 760, delay: 120, easing: vai });
    },
    sai: () => {
      som.fx('sopro', 0.8, 0.85, 0.1);
      void anima(v, [{ transform: 'none' }, { transform: 'translateX(-26px) rotate(-3deg)', offset: 0.24, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translateX(${w * 1.1}px)` }], { duration: 620 });
      return anima(p, [{ transform: 'none' }, { transform: 'translateX(-104%)' }], { duration: 560, delay: 200, easing: 'cubic-bezier(.6,0,.75,.5)' });
    },
  };
}

/** Lousa da escolinha: letras e números de giz. */
function lousa(c: HTMLElement, som: Som): Partes {
  const p = caixa(c, 'p-lousa');
  const cor = ['#ffffff', '#ffe27a', '#ffb3c8', '#a9e4ff', '#c5f0a4'];
  const g = espalha(c, [''], 20, 92).map(({ el }, i) => { el.className = 'p-letra'; el.textContent = 'ABC123DEF45GHI67JKL89MNO'[i % 24]; el.style.color = cor[i % 5]; return el; });
  return {
    entra: () => {
      [0.1, 0.2, 0.3, 0.4, 0.5].forEach((t, i) => som.fx('giz', 0.6, 0.95 + i * 0.07, t));
      for (const x of g) void anima(x, [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.2) rotate(8deg)', offset: 0.7 }, { transform: `rotate(${acaso(-14, 14)}deg)` }], { duration: 320, delay: acaso(220, 620), easing: 'ease-out' });
      return Promise.all([anima(p, [{ transform: 'translateY(-106%)' }, { transform: 'translateY(1.5%)', offset: 0.8 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }), new Promise((r) => setTimeout(r, 900))]);
    },
    sai: () => {
      som.fx('sopro', 0.8);
      for (const x of g) void anima(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      return anima(p, [{ transform: 'none' }, { transform: 'translateY(-108%)' }], { duration: 480, delay: 80, easing: 'cubic-bezier(.6,0,.8,.5)' });
    },
  };
}

/** Portas da igrejinha se abrem com a luz entrando. */
function portas(c: HTMLElement, som: Som): Partes {
  const luz = caixa(c, 'p-luz', {}, '<b></b>');
  const f = [-1, 1].map((l) => ({ l, el: caixa(c, `p-porta ${l < 0 ? 'esq' : 'dir'}`, {}, '<u></u><u></u><i></i>') }));
  return {
    entra: () => {
      som.sino(523);
      void anima(luz, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
      return Promise.all(f.map(({ l, el }) => anima(el, [{ transform: `translateX(${l * 104}%)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,.6,.3,1)' })));
    },
    sai: () => {
      som.faz('porta_igreja');
      setTimeout(() => som.sino(659), 120);
      void anima(luz, [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: 900 });
      return Promise.all(f.map(({ l, el }) => anima(el, [{ transform: 'perspective(900px) rotateY(0)' }, { transform: `perspective(900px) rotateY(${l * -100}deg)` }], { duration: 820, easing: 'cubic-bezier(.5,0,.4,1)' })));
    },
  };
}

export async function passagem(tema: Tema, som: Som, fotos: Record<string, string>, carro: string, troca: () => unknown, espera = 0): Promise<void> {
  const c = document.createElement('div');
  c.id = 'cortina';
  document.body.append(c);
  const f = (...n: string[]) => n.map((x) => fotos[x]).filter(Boolean);
  const p: Partes = tema === 'banho' || tema === 'praia' ? agua(c, som)
    : tema === 'quarto' ? noite(c, som, './arte/i/sono.webp', fotos.p_estrela)
    : tema === 'quintal' || tema === 'horta' || tema === 'parque' || tema === 'academia' ? folhas(c, som, f('p_arbusto', 'p_arbusto2'), f('p_flor', 'p_flor2'))
    : tema === 'vila' ? estrada(c, som, fotos[`v_${carro}`] ?? './arte/capi.webp', f('i_quintal', 'p_arbusto', 'p_pinheiro', 'p_arbusto2'), !fotos[`v_${carro}`] || carro === 'bicicleta')
    : tema === 'escola' ? lousa(c, som)
    : tema === 'igreja' ? portas(c, som)
    : tema === 'mercado' ? chuva(c, som, 'toldo', f('p_cesta', 'melancia', 'p_carrinho', 'banana', 'cenoura', 'maca', 'bolinho'))
    : tema === 'shopping' ? chuva(c, som, 'toldo', f('s_roupas', 's_beleza', 's_sorvete', 's_brinquedo', 'p_cesta'))
    : tema === 'atelie' ? chuva(c, som, 'toldo', f('p_carretel', 'p_botao', 'p_tesoura', 'p_novelo', 'p_botao2'), 24)
    : tema === 'medico' ? chuva(c, som, 'toldo', f('z_maleta', 'z_esteto', 'z_termo', 'z_adesivo'), 22)
    : tema === 'jogo' ? chuva(c, som, 'pomar', f('laranja'), 26)
    : chuva(c, som, 'mesa', f('laranja', 'melancia', 'maca', 'bolinho', 'cenoura', 'banana', 'rosquinha', 'picole', 'alface'));
  try {
    // a figura que ainda não chegou entra depois, já em movimento: quem cobre a tela é o pano de trás
    await ate(Promise.all([...c.querySelectorAll('img')].map((i) => { i.onerror = () => { i.style.visibility = 'hidden'; }; return i.decode().catch(() => 0); })), 220);
    await ate(p.entra(), 2200);
    await ate(Promise.all([troca(), new Promise((r) => setTimeout(r, espera))]), 9000);
    // dois quadros para a cena nova aparecer pronta por baixo
    await ate(new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), 900);
    await ate(p.sai(), 2200);
  } finally { c.remove(); }
}
