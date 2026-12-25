/** O que dá para fazer na rua: passear, garagem, casa, igreja, escola e mercado. */
import * as THREE from 'three';
import type { Capivara } from './capivara';
import type { Lugar } from './cenarios';
import { AMIGOS, COMIDAS, HISTORIAS, VEICULOS, nivel, type Estado } from './dados';
import FALAS from './falas.json';
import { I } from './icones';
import type { Som } from './som';
import { BAIRROS, CENTRO, PREDIOS, bairroDe, veiculo, type Predio, type Veiculo } from './vila';

export interface Mesa {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Scene; cam: THREE.PerspectiveCamera; amigos: Capivara[]; fotos: Record<string, string>;
  fala(id: string, quem?: never | string, semBalao?: boolean): Promise<number>;
  premio(xp: number, moedas?: number): void; alegra(q: number): void; coracoes(n: number): void; aviso(t: string): void;
  vai(l: Lugar): void; passa(troca: () => unknown, l: Lugar): void; onde(): Lugar; bandeja(): void; pinta(): void; salva(): void; fechaJanela(): void; enquadra(): void; soCasa(sim: boolean): void; cidade: THREE.Object3D; /** O painel da casinha, por fora e por dentro. */ arruma(fim: (dentro: boolean) => void): void; ora(): void; abreLoja(): void; criaRoupa(): void; minhasRoupas(): void;
}
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const um = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const NOME_PREDIO: Record<Predio, string> = { casa: 'Casa', igreja: 'Igreja', escola: 'Escola', mercado: 'Mercado', parque: 'Parquinho', academia: 'Academia', atelie: 'Ateliê', praia: 'Praia', shopping: 'Shopping' };

/** "Jesus me ama" (William Bradbury, 1862), nos seis sininhos: dó ré mi sol lá dó. */
const SINOS = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const CORES_SINO = ['#e5453c', '#ff9234', '#f7c52e', '#45ad58', '#3b8fe0', '#8a5cc9'];
const MUSICA = [3, 2, 2, 1, 2, 3, 3, 4, 4, 5, 4, 4, 3, 3, 3, 2, 2, 1, 2, 3, 3, 4, 4, 3, 0, 2, 1, 0];

export function passeio(m: Mesa) {
  const { e, som, capi } = m;
  let carro: Veiculo | null = null;
  let rota: { pts: THREE.Vector3[]; destino?: Predio; /** Bairro para onde está indo. */ viagem?: number } | null = null;
  let editando = false;
  som.veiculo = () => e.veiculo;

  /** Moedas da atividade: cheias na primeira vez do dia, só experiência depois. */
  function ganhou(o: string, xp: number, moedas: number): number {
    const dia = new Date().toLocaleDateString('pt-BR');
    if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
    const novo = !e.hoje.feitos.includes(o);
    if (novo) e.hoje.feitos.push(o);
    m.alegra(12);
    m.premio(novo ? xp : 2, novo ? moedas : 0);
    m.salva();
    return novo ? moedas : 0;
  }
  function cartao(html: string, classe = ''): HTMLElement {
    const j = $('#janela');
    j.className = `on inicio ${classe}`;
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>${html}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); som.cala(); m.fechaJanela(); };
    return j;
  }
  const naTela = () => $('#janela').classList.contains('on');
  function fim(titulo: string, moedas: number, foto: string, denovo: () => void): void {
    // se subiu de nível, o cartão da festa aparece sozinho
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao fim"><h2>${titulo}</h2>${foto}<p>${moedas ? `Você ganhou ${moedas} moedas.` : 'Amanhã tem mais moedas aqui!'}</p><button class="acao verde" id="b-denovo"><span>De novo</span></button><button class="texto" id="b-chega">Voltar</button></div>`;
    $('#b-denovo').onclick = denovo;
    $('#b-chega').onclick = m.fechaJanela;
  }

  /* ---------- rua ---------- */
  function monta(): void {
    if (carro) m.cena.remove(carro.obj);
    carro = null;
    if (m.onde() !== 'vila' || !e.veiculo) return;
    carro = veiculo(e.veiculo);
    carro.obj.scale.setScalar(0.92);
    m.cena.add(carro.obj);
  }
  const PARADA = new THREE.Vector3(0, 0, 3.3);
  /** O bairro de agora. Quem anda para o lado é a cidade (`longe`): ela, a sombra e o tempo lá fora ficam sempre no meio da tela. */
  let bairro = CENTRO, longe = 0;
  const poe = (x: number) => { longe = x; m.cidade.position.x = -x; };
  const RUMO = (l: string) => `<button class="rumo ${l}"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M17 3H94a3 3 0 0 1 3 3v28a3 3 0 0 1-3 3H17L3 20Z"/></svg><span></span></button>`;
  /** As placas de seta: dizem o nome do bairro que vem depois, de cada lado. */
  function rumos(): void {
    for (const [l, d] of [['esq', -1], ['dir', 1]] as const) {
      const b = $(`#placas .rumo.${l}`), vem = BAIRROS[bairro + d];
      b.hidden = !vem;
      if (!vem) continue;
      b.querySelector('span')!.textContent = vem.nome;
      b.setAttribute('aria-label', `Ir para: ${vem.nome}`);
    }
    for (const p of Object.keys(PREDIOS) as Predio[]) $(`#placas [data-predio=${p}]`).hidden = bairroDe(p) !== bairro;
  }
  /** Vai pela rua até o bairro do lado; `depois` é o prédio aonde ela quer chegar. */
  function viaja(k: number, depois?: Predio): void {
    if (rota || editando || !BAIRROS[k] || k === bairro) return;
    som.toque();
    const [a, b] = [BAIRROS[bairro].x, BAIRROS[k].x];
    rota = { viagem: k, destino: depois, pts: [new THREE.Vector3(a, 0, 2.5), new THREE.Vector3(b, 0, 2.5), new THREE.Vector3(b, 0, PARADA.z)] };
    som.motor();
    if (e.veiculo) som.roda(true);
    $('#placas').className = '';
  }
  function parou(k: number, depois?: Predio): void {
    rota = null;
    bairro = k;
    poe(BAIRROS[k].x);
    som.roda(false);
    capi.raiz.position.copy(PARADA);
    if (depois) { segue(depois); return; }
    rumos();
    m.bandeja();
    placas();
    $('#placas').className = 'on';
  }
  function chega(): void {
    rota = null;
    som.roda(false);
    editando = false;
    const l = m.onde();
    if (l !== 'vila') bairro = l in PREDIOS ? bairroDe(l as Predio) : CENTRO;
    poe(BAIRROS[bairro].x);
    rumos();
    if (m.onde() === 'vila') { capi.raiz.position.copy(PARADA); capi.raiz.rotation.set(0, 0.35, 0); }
    monta();
    $('#placas').className = m.onde() === 'vila' ? 'on' : '';
  }
  function segue(p: Predio): void {
    if (rota || editando) return;
    if (bairroDe(p) !== bairro) { viaja(bairroDe(p), p); return; }
    som.toque();
    const [x, z] = PREDIOS[p], b = BAIRROS[bairro].x, dx = x - b;
    const rua = z + 2.3;
    rota = { destino: p, pts: [new THREE.Vector3(b, 0, rua), new THREE.Vector3(b + dx * 0.86, 0, rua), new THREE.Vector3(b + dx * 0.97, 0, z + 1.25)] };
    som.motor();
    if (e.veiculo) { som.roda(true); void m.fala('carro'); }
    $('#placas').className = '';
  }
  /** Anda pela rua até a porta. Devolve quanto as perninhas mexem. */
  function anda(dt: number): number {
    if (m.onde() !== 'vila') return 0;
    const r = capi.raiz;
    let mexe = 0;
    if (rota) {
      const a = rota.pts[0];
      const d = new THREE.Vector3(a.x - longe - r.position.x, 0, a.z - r.position.z);
      const falta = d.length();
      let v = ({ '': 2.6, bicicleta: 3.4, moto: 4.2, carro: 4.2, van: 4, carrao: 5.2, corrida: 5.8 } as Record<string, number>)[e.veiculo] ?? 3;
      // de um bairro para o outro ela aperta o passo, e chega devagarinho
      if (rota.viagem !== undefined) v *= Math.min(2, 0.55 + falta * 0.7);
      if (falta < v * dt + 0.02) {
        r.position.set(a.x - longe, 0, a.z);
        rota.pts.shift();
        if (!rota.pts.length && rota.viagem !== undefined) { parou(rota.viagem, rota.destino); return 0; }
        if (!rota.pts.length) { const p = rota.destino!; rota = null; som.chega(p); const l = p === 'casa' ? 'cozinha' : p; m.passa(() => m.vai(l), l); return 0; }
      } else {
        r.position.addScaledVector(d, (v * dt) / falta);
        const g = Math.atan2(d.x, d.z);
        r.rotation.y += Math.atan2(Math.sin(g - r.rotation.y), Math.cos(g - r.rotation.y)) * (1 - Math.exp(-dt * 11));
      }
      if (rota?.viagem !== undefined) { const x = r.position.x; r.position.x = 0; poe(longe + x); }
      mexe = carro ? 0 : 1;
      if (carro) for (const o of carro.rodas) o.rotation.x += (v * dt) / carro.raioRoda;
    }
    if (carro) {
      const balanco = rota ? Math.abs(Math.sin(performance.now() / 70)) * 0.02 : 0;
      carro.obj.position.copy(r.position).setY(balanco);
      carro.obj.rotation.y = r.rotation.y;
      // a capivara senta no lugar do motorista
      capi.assento.set(0, (carro.assento * 0.92 + balanco) / r.scale.y, (carro.atras * 0.92) / r.scale.y);
    } else capi.assento.set(0, 0, 0);
    return mexe;
  }
  const v = new THREE.Vector3();
  const tela = $('#tela');
  function placas(): void {
    const { left: borda, width: largura } = $('#placas').getBoundingClientRect(); // em tela larga os botões ficam numa coluna no meio
    for (const p of Object.keys(PREDIOS) as Predio[]) {
      if (bairroDe(p) !== bairro) continue;
      const [x, z, y] = PREDIOS[p];
      v.set(x - longe, y, z).project(m.cam);
      const b = $(`#placas [data-predio=${p}]`);
      // em tela estreita a placa encosta na beirada, mas não sai
      const meia = b.offsetWidth / 2 + 6;
      const px = Math.min(largura - meia, Math.max(meia, ((v.x + 1) / 2) * tela.clientWidth - borda));
      b.style.transform = `translate(${px}px, ${((1 - v.y) / 2) * tela.clientHeight}px) translate(-50%, -50%)`;
    }
    $('#placas').style.setProperty('--rua', `${((1 - v.set(0, 0.35, 2.5).project(m.cam).y) / 2) * tela.clientHeight}px`);
  }

  /* ---------- garagem ---------- */
  function garagem(): void {
    const j = $('#janela');
    j.className = 'on';
    const itens = [{ id: '', nome: 'A pé', preco: 0, nivel: 1 }, ...VEICULOS];
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Garagem</h2><div class="saldo">${I.moeda}<b>${e.moedas}</b></div><div class="grade">${itens.map((r) => {
      const preso = r.nivel > nivel(e.xp), tem = !r.id || e.garagem.includes(r.id), usa = e.veiculo === r.id;
      return `<button data-v="${r.id}" class="${usa ? 'usa' : ''} ${preso && !tem ? 'preso' : ''} ${!tem && e.moedas < r.preco ? 'caro' : ''}">${r.id ? `<img src="${m.fotos[`v_${r.id}`]}" alt="">` : `<div class="pata">${I.pata}</div>`}<strong>${r.nome}</strong><span>${usa ? 'Usando' : tem ? 'Usar' : preso ? `Nível ${r.nivel}` : `${I.moeda}${r.preco}`}</span></button>`;
    }).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = m.fechaJanela;
    j.querySelectorAll<HTMLElement>('[data-v]').forEach((b) => {
      b.onclick = () => {
        const r = itens.find((x) => x.id === b.dataset.v)!;
        if (r.id && !e.garagem.includes(r.id)) {
          if (r.nivel > nivel(e.xp)) { som.nao(); m.aviso(`Libera no nível ${r.nivel}. Cuide de mim e brinque comigo!`); return; }
          if (e.moedas < r.preco) { som.nao(); m.aviso(`Faltam ${r.preco - e.moedas} moedas. Faça comprinhas ou pegue laranjas!`); return; }
          e.moedas -= r.preco;
          e.garagem.push(r.id);
          som.faz('compra');
        } else som.toque();
        e.veiculo = r.id;
        monta();
        m.pinta();
        m.salva();
        m.fechaJanela();
        if (r.id) { som.motor(); void m.fala('carro'); m.coracoes(4); }
      };
    });
  }

  /* ---------- minha casa ---------- */
  function arruma(): void {
    editando = true;
    document.body.classList.add('comecando');
    m.soCasa(true);
    $('#placas').className = '';
    m.enquadra();
    void m.fala('casa');
    m.arruma((dentro) => {
      editando = false;
      document.body.classList.remove('comecando');
      m.fechaJanela();
      m.enquadra();
      $('#placas').className = 'on';
      som.festa();
      void m.fala(dentro ? 'casa_obrigada' : 'casa2');
      ganhou('casa', 6, 5);
    });
  }

  /* ---------- igreja ---------- */
  function historias(): void {
    void m.fala('historia');
    const j = cartao(`<h2>Histórias da Bíblia</h2><div class="historias">${HISTORIAS.map((h, i) => `<button data-h="${i}"><img src="./amigos/${h.quem}.webp" alt=""><strong>${h.nome}</strong></button>`).join('')}</div>`);
    j.querySelectorAll<HTMLElement>('[data-h]').forEach((b) => { b.onclick = () => { som.toque(); conta(Number(b.dataset.h), 1); }; });
  }
  function conta(i: number, n: number): void {
    const h = HISTORIAS[i];
    const t = (FALAS[h.quem] as Record<string, string>)[`h${n}`];
    const j = cartao(`<div class="conto"><img src="./amigos/${h.quem}.webp" alt=""><p>${t}</p></div><div class="bolinhas">${[1, 2, 3, 4].map((k) => `<i class="${k <= n ? 'foi' : ''}"></i>`).join('')}</div><button class="acao verde" id="b-segue"><span>${n < 4 ? 'Continuar' : 'Amém'}</span></button><small>${h.ref}</small>`);
    void m.fala(`h${n}`, h.quem, true);
    j.querySelector<HTMLElement>('#b-segue')!.onclick = () => {
      som.toque();
      if (n < 4) { conta(i, n + 1); return; }
      m.fechaJanela();
      m.coracoes(8);
      capi.agir('palmas');
      const g = ganhou(`historia_${h.quem}`, 8, 6);
      fim('Que história linda!', g, `<img class="amigo" src="./amigos/${h.quem}.webp" alt="">`, historias);
      void m.fala('carinho3', undefined, true);
    };
  }
  function canta(): void {
    let i = 0;
    som.pausaMusica(true);
    const j = cartao(`<h2>Jesus me ama</h2><div class="barra"><i></i></div><div class="sinos">${SINOS.map((_, k) => `<button data-s="${k}" style="--c:${CORES_SINO[k]}" aria-label="Sininho ${k + 1}">${I.sino}</button>`).join('')}</div>`, 'canta');
    const fecha = j.querySelector<HTMLElement>('.fechar')!.onclick!;
    j.querySelector<HTMLElement>('.fechar')!.onclick = function (ev) { som.pausaMusica(false); fecha.call(this as never, ev as never); };
    const b = [...j.querySelectorAll<HTMLElement>('[data-s]')];
    const acende = () => { b.forEach((x, k) => x.classList.toggle('brilha', k === MUSICA[i])); j.querySelector<HTMLElement>('.barra i')!.style.width = `${(i / MUSICA.length) * 100}%`; };
    acende();
    void m.fala('cantar');
    b.forEach((x, k) => {
      x.onpointerdown = () => {
        som.sino(SINOS[k]);
        x.classList.remove('toque'); void x.offsetWidth; x.classList.add('toque');
        if (k !== MUSICA[i]) return;
        i++;
        if (i % 4 === 0) { capi.agir('danca'); m.amigos.forEach((a) => a.agir('danca')); }
        if (i < MUSICA.length) { acende(); return; }
        b.forEach((y) => { y.onpointerdown = null; y.classList.remove('brilha'); });
        j.querySelector<HTMLElement>('.barra i')!.style.width = '100%';
        setTimeout(() => {
          som.pausaMusica(false);
          if (!naTela() || !$('#janela').classList.contains('canta')) return;
          m.fechaJanela();
          capi.agir('comemora');
          m.coracoes(8);
          fim('Que música linda!', ganhou('musica', 10, 8), `<div class="simbolo">${I.sino}</div>`, canta);
          void m.fala('cantou', undefined, true);
        }, 900);
      };
    });
  }

  /* ---------- escola ---------- */
  const foto = (id: string) => `<img src="${m.fotos[id]}" alt="" draggable="false">`;
  function aula(tipo: 'conta' | 'letra', n = 0, certas = 0, ultima = ''): void {
    if (n === 5) {
      m.fechaJanela();
      capi.agir('comemora');
      m.coracoes(8);
      fim('Parabéns!', ganhou(tipo, 10, 5 + certas), `<div class="simbolo letras">${tipo === 'conta' ? '123' : 'ABC'}</div>`, () => aula(tipo));
      void m.fala('licao', undefined, true);
      return;
    }
    const f = um(COMIDAS.filter((c) => c.id !== ultima && (tipo === 'conta' || !c.nome.includes(' '))));
    let certo: string, opcoes: string[], meio: string;
    if (tipo === 'conta') {
      const max = Math.min(9, 4 + n + Math.floor(nivel(e.xp) / 3));
      const q = 1 + Math.floor(Math.random() * max);
      certo = String(q);
      opcoes = mistura([q, ...mistura([q - 2, q - 1, q + 1, q + 2].filter((x) => x > 0)).slice(0, 2)]).map(String);
      meio = `<div class="conta n${q > 6 ? 'g' : q > 3 ? 'm' : 'p'}">${foto(f.id).repeat(q)}</div>`;
    } else {
      certo = f.nome.normalize('NFD')[0]; // Água começa com a letra A
      opcoes = mistura([certo, ...mistura([...'ABCLMPRSTVDEFG'].filter((x) => x !== certo)).slice(0, 2)]);
      meio = `<div class="letra">${foto(f.id)}<b><u>?</u>${f.nome.slice(1)}</b></div>`;
    }
    const j = cartao(`<div class="bolinhas">${[0, 1, 2, 3, 4].map((k) => `<i class="${k < n ? 'foi' : ''}"></i>`).join('')}</div>${meio}<div class="opcoes">${opcoes.map((o) => `<button data-o="${o}">${o}</button>`).join('')}</div>`, 'aula');
    som.faz('giz');
    void m.fala(tipo);
    let primeira = true, feito = false;
    j.querySelectorAll<HTMLElement>('[data-o]').forEach((b) => {
      b.onclick = () => {
        if (feito) return;
        if (b.dataset.o !== certo) { primeira = false; b.classList.add('errou'); som.faz('errado'); capi.negar(); void m.fala('quase'); return; }
        feito = true;
        b.classList.add('acertou');
        const u = j.querySelector('u'); if (u) u.textContent = f.nome[0];
        som.faz('certo');
        capi.agir(um(['palmas', 'gira', 'comemora'] as const));
        void m.fala(um(['certo1', 'certo2']));
        setTimeout(() => { if (j.classList.contains('aula') && m.onde() === 'escola') aula(tipo, n + 1, certas + (primeira ? 1 : 0), f.id); }, 1500);
      };
    });
  }

  /* ---------- mercado ---------- */
  function compras(): void {
    const lista = mistura(COMIDAS).slice(0, 3).map((c) => ({ c, q: 1 + Math.floor(Math.random() * 2), tem: 0 }));
    const linha = () => lista.map((l) => `<div class="${l.tem >= l.q ? 'ok' : ''}">${foto(l.c.id)}<b>${l.tem}/${l.q}</b></div>`).join('');
    const j = cartao(`<h2>Lista de compras</h2><div class="lista">${linha()}</div><div class="prateleira">${mistura(COMIDAS).map((c) => `<button data-c="${c.id}" aria-label="${c.nome}">${foto(c.id)}<span>${c.nome}</span></button>`).join('')}</div>`, 'compras');
    som.faz('carrinho');
    void m.fala('lista');
    j.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => {
      b.onclick = () => {
        const l = lista.find((x) => x.c.id === b.dataset.c);
        if (!l || l.tem >= l.q) { som.nao(); b.classList.remove('errou'); void b.offsetWidth; b.classList.add('errou'); if (!l) void m.fala('foralista'); return; }
        l.tem++;
        som.faz('leitor');
        b.classList.remove('pegou'); void b.offsetWidth; b.classList.add('pegou');
        j.querySelector('.lista')!.innerHTML = linha();
        if (lista.some((x) => x.tem < x.q)) return;
        j.querySelectorAll<HTMLElement>('[data-c]').forEach((x) => { x.onclick = null; });
        for (const x of lista) e.despensa[x.c.id] = Math.min(9, (e.despensa[x.c.id] ?? 0) + x.q);
        setTimeout(() => {
          if (!j.classList.contains('compras')) { m.salva(); return; }
          m.fechaJanela();
          som.faz('registra');
          capi.agir('comemora');
          m.coracoes(6);
          m.alegra(8);
          m.premio(6, 6);
          m.salva();
          fim('Compras feitas!', 6, `<div class="lista">${lista.map((x) => `<div class="ok">${foto(x.c.id)}<b>${x.q}</b></div>`).join('')}</div><p class="menor">Tudo foi para a sua cozinha.</p>`, compras);
          void m.fala('comprou', undefined, true);
        }, 700);
      };
    });
  }

  /** Botões de baixo de cada lugar da rua. */
  function botoes(l: Lugar): boolean {
    const b = $('#bandeja');
    const lista: [string, string, string, () => void, string?][] | null =
      l === 'vila' ? [['garagem', 'Garagem', 'ouro', garagem], ...(bairro === CENTRO ? [['obra', 'Minha casa', 'verde', arruma] as [string, string, string, () => void]] : [])]
      : l === 'igreja' ? [['historia', 'História', 'verde', historias], ['canta', 'Cantar', 'azul', canta], ['orar', 'Orar', 'ouro', m.ora]]
      : l === 'escola' ? [['conta', '123', 'verde', () => aula('conta')], ['letra', 'ABC', 'azul', () => aula('letra')]]
      : l === 'mercado' ? [['compras', 'Comprinhas', 'verde', compras], ['roupas', 'Roupas', 'azul', m.abreLoja, './arte/i/loja.webp']]
      : l === 'atelie' ? [['criar', 'Criar', 'verde', m.criaRoupa, m.fotos.p_tesoura], ['minhas', 'Minhas', 'ouro', m.minhasRoupas], ['roupas', 'Loja', 'azul', m.abreLoja, './arte/i/loja.webp']] : null;
    if (!lista) return false;
    b.innerHTML = lista.map(([id, n, c, , i]) => `<button class="acao ${c}" id="b-${id}">${i ? `<img src="${i}" alt="">` : ''}<span>${n}</span></button>`).join('');
    for (const [id, , , f] of lista) $(`#b-${id}`).onclick = () => { if (!rota) { som.toque(); f(); } };
    return true;
  }

  $('#placas').innerHTML = (Object.keys(PREDIOS) as Predio[]).map((p) => `<button data-predio="${p}">${NOME_PREDIO[p]}</button>`).join('') + RUMO('esq') + RUMO('dir');
  $('#placas .rumo.esq').onclick = () => viaja(bairro - 1);
  $('#placas .rumo.dir').onclick = () => viaja(bairro + 1);
  document.querySelectorAll<HTMLElement>('#placas [data-predio]').forEach((b) => { b.onclick = () => segue(b.dataset.predio as Predio); });
  return { anda, placas, chega, botoes, segue, ganhou, /** Arrastou a rua para o lado. */ vira: (d: number) => viaja(bairro + d), get longe() { return longe; }, get bairro() { return bairro; }, some(sim: boolean) { if (carro) carro.obj.visible = !sim; }, get editando() { return editando; }, get andando() { return rota !== null; }, amigosDe: AMIGOS };
}
