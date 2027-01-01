/** O que dá para fazer na rua: passear, garagem, casa, igreja, escola e mercado. */
import { perguntaIdade } from './entrada';
import { escola } from './escola/escola';
import { relogio } from './escola/perguntas';
import { NOME_MATERIA, type Materia } from './esperto';
import * as THREE from 'three';
import { embala, redondo } from './caminho';
import type { Capivara } from './capivara';
import type { Lugar } from './cenarios';
import { familia, LANCHE, paga } from './dinheiro';
import { AMIGOS, COMIDAS, HISTORIAS, VEICULOS, nivel, type Estado } from './dados';
import { ehDaLoja } from './carros/modelos';
import { LUGAR } from './barraca/dados';
import FALAS from './falas.json';
import { I } from './icones';
import type { Som } from './som';
import type { Momentos } from './escola/momentos';
import { veiculoDe } from './oficina/enfeita';
import { buzinaDe, toca } from './oficina/itens';
import { Oficina, type Bancada } from './oficina/oficina';
import { cartaoTranca, trancado } from './estrada';
import { BAIRROS, CENTRO, PREDIOS, bairroDe, type Predio, type Veiculo } from './vila';

/** O desenho de cada botão que só tem letras, para a barrinha de baixo mostrar o que tem dentro. */
const FOTO: Record<string, string> = { garagem: './fotos/of_roda_dourada.webp', obra: './fotos/casa_casinha.webp', vender: './fotos/b_t1.webp', historia: './fe/biblia.webp', canta: './arte/i/cantar.webp', orar: './arte/i/orar.webp', conta: './fotos/j_abc.webp', compras: './fotos/p_cesta.webp' };

export interface Mesa extends Pick<Bancada, 'sol' | 'tela' | 'olha' | 'faisca' | 'retrata'> {
  e: Estado; som: Som; capi: Capivara; cena: THREE.Scene; cam: THREE.PerspectiveCamera; amigos: Capivara[]; fotos: Record<string, string>;
  fala(id: string, quem?: never | string, semBalao?: boolean): Promise<number>;
  premio(xp: number, moedas?: number, motivo?: string): void; alegra(q: number): void; /** Conversa antes de gastar quase tudo: devolve se parou para conversar. */ poupa(segue: () => void): boolean; /** Capacete ou cinto antes de sair: devolve se parou para pôr. */ protege(depois?: () => void): boolean; coracoes(n: number): void; aviso(t: string): void;
  /** Prédios que abrem direto uma cena, sem virar um lugar. */ entra(p: 'cinema' | 'hospital' | 'aeroporto' | 'foguete' | 'tempo'): void; missoes(): void; tranca(p: Predio, sim: boolean): void;
  vai(l: Lugar): void; passa(troca: () => unknown, l: Lugar): void; onde(): Lugar; bandeja(): void; pinta(): void; salva(): void; fechaJanela(): void; enquadra(): void; /** Abriu uma pergunta: a turma sobe para cima do cartão. */ estuda(): void; /** O cartão da aula descansa: a câmera mostra a turma inteira. */ respira(): void; momentos: Momentos; soCasa(sim: boolean): void; cidade: THREE.Object3D; /** O painel da casinha, por fora e por dentro. */ arruma(fim: (dentro: boolean, quieto?: boolean) => void): void; ora(): void; /** Terminou uma aula na hora da escola? */ formou(moedas: number, foto: string): boolean; abreLoja(parte?: undefined, naCortina?: boolean): void; criaRoupa(): void; minhasRoupas(): void;
  /** A prateleira de histórias da igreja, e o que vem depois de uma das quatro antigas. */ historias(): void; contou(quem: string): void; /** A barraquinha dela. */ vende(): void;
}
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const NOME_PREDIO: Record<Predio, string> = { casa: 'Casa', igreja: 'Igreja', escola: 'Escola', mercado: 'Mercado', parque: 'Parquinho', academia: 'Academia', atelie: 'Ateliê', roupas: 'Loja de Roupas', praia: 'Praia', shopping: 'Shopping', cinema: 'Cinema', hospital: 'Hospital', carros: 'Carros', aeroporto: 'Aeroporto', foguete: 'Foguete', tempo: 'Tempo' };

/** "Jesus me ama" (William Bradbury, 1862), nos seis sininhos: dó ré mi sol lá dó. */
const SINOS = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const CORES_SINO = ['#e5453c', '#ff9234', '#f7c52e', '#45ad58', '#3b8fe0', '#8a5cc9'];
const MUSICA = [3, 2, 2, 1, 2, 3, 3, 4, 4, 5, 4, 4, 3, 3, 3, 2, 2, 1, 2, 3, 3, 4, 4, 3, 0, 2, 1, 0];

const RELOGIO = `data:image/svg+xml,${encodeURIComponent(relogio(3, 0, 84).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}`;

export function passeio(m: Mesa) {
  const { e, som, capi } = m;
  let carro: Veiculo | null = null;
  let rota: { pts: THREE.Vector3[]; destino?: Predio; /** Bairro para onde está indo. */ viagem?: number; vel: number; /** O que ainda falta andar. */ falta: number } | null = null;
  const caminho = (l: THREE.Vector3[]) => {
    const de = capi.raiz.position.clone().setX(capi.raiz.position.x + longe), pts = redondo(de, l);
    return { pts, vel: 0, falta: pts.reduce((q, p, i) => q + p.distanceTo(i ? pts[i - 1] : de), 0) };
  };
  let editando = false, ape = false;
  let ritmo = 0;
  const oficina = new Oficina({ ...m, fala: (id) => m.fala(id) });
  /** Pulinho do veículo quando a buzina toca (de 0 a 1). */
  let pulo = 1;
  som.veiculo = () => e.veiculo;

  /** Moedas da atividade: uma vez por dia (quanto, diz a tabela de dinheiro.ts; a aula paga pelas estrelas), só experiência depois. */
  function ganhou(o: string, xp: number, moedas: number, piso?: number): number {
    const dia = new Date().toLocaleDateString('pt-BR');
    if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
    const novo = !e.hoje.feitos.includes(o);
    if (novo) e.hoje.feitos.push(o);
    m.alegra(12);
    const q = novo ? paga(e, o, familia(o) === 'aula' ? moedas : undefined, piso) : 0;
    m.premio(novo ? xp : 2, q, o);
    m.salva();
    return q;
  }
  function cartao(html: string, classe = ''): HTMLElement {
    const j = $('#janela');
    j.className = `on inicio ${classe}`;
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>${html}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); som.cala(); m.fechaJanela(); };
    if (classe.startsWith('aula')) m.estuda();
    return j;
  }
  const naTela = () => $('#janela').classList.contains('on');
  function fim(titulo: string, moedas: number, foto: string, denovo: () => void, rotulo = 'De novo', volta = m.fechaJanela): void {
    if (m.formou(moedas, foto)) return; // era a aula do dia: quem mostra o cartão é o relógio (dia.ts)
    // se subiu de nível, o cartão da festa aparece sozinho
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao fim"><h2>${titulo}</h2>${foto}<p>${moedas ? `Você ganhou ${moedas} ${moedas > 1 ? 'moedas' : 'moeda'}.` : 'Amanhã tem mais moedas aqui!'}</p><button class="acao verde" id="b-denovo"><span>${rotulo}</span></button><button class="texto" id="b-chega">Voltar</button></div>`;
    $('#b-denovo').onclick = denovo;
    $('#b-chega').onclick = volta;
  }

  /* ---------- rua ---------- */
  function monta(): void {
    if (carro) { m.cena.remove(carro.obj); carro.obj.userData.solta?.(); }
    carro = null;
    if (m.onde() !== 'vila' || !e.veiculo) return;
    carro = veiculoDe(e, e.veiculo);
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
    travas();
  }
  /** Cadeado na placa e na porta do que ainda não abriu. */
  function travas(): void {
    for (const p of Object.keys(PREDIOS) as Predio[]) {
      const n = trancado(e, p), b = $(`#placas [data-predio=${p}]`);
      b.classList.toggle('preso', !!n); b.classList.toggle('dela', p in e.casas.lugares);
      b.setAttribute('aria-label', n ? `${NOME_PREDIO[p]}, abre no nível ${n}` : NOME_PREDIO[p]);
      m.tranca(p, !!n);
    }
  }
  /** Tocou num lugar fechado: ela conta que ainda falta crescer, e o cartão mostra quanto. */
  let vezTranca = 0;
  function fechado(p: Predio): void {
    som.nao();
    capi.agir('coca');
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = cartaoTranca(e, m.fotos, p);
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    $('#b-missoes').onclick = () => { som.toque(); m.fechaJanela(); m.missoes(); };
    void m.fala(`tranca${(vezTranca++ % 3) + 1}`, undefined, true);
  }
  /** Vai pela rua até o bairro do lado; `depois` é o prédio aonde ela quer chegar. */
  function viaja(k: number, depois?: Predio): void {
    if (rota || editando || !BAIRROS[k] || k === bairro) return;
    if (m.protege(() => viaja(k, depois))) return;
    som.toque();
    const [a, b] = [BAIRROS[bairro].x, BAIRROS[k].x];
    rota = { viagem: k, destino: depois, ...caminho([new THREE.Vector3(a, 0, 2.5), new THREE.Vector3(b, 0, 2.5), new THREE.Vector3(b, 0, PARADA.z)]) };
    parte();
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
    // a foto do veículo decorado aparece nas passagens: é tirada aqui, com a cortina ainda fechada
    if (e.veiculo) oficina.fotografa(e.veiculo);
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
    if (trancado(e, p)) { fechado(p); return; }
    if (m.protege(() => segue(p))) return;
    if (bairroDe(p) !== bairro) { viaja(bairroDe(p), p); return; }
    som.toque();
    const [x, z] = PREDIOS[p], b = BAIRROS[bairro].x, dx = x - b;
    const rua = z + 2.3;
    rota = { destino: p, ...caminho([new THREE.Vector3(b, 0, rua), new THREE.Vector3(b + dx * 0.86, 0, rua), new THREE.Vector3(b + dx * 0.97, 0, z + 1.25)]) };
    parte();
    if (e.veiculo) { som.roda(true); void m.fala('carro'); }
    $('#placas').className = '';
  }
  /** Anda pela rua até a porta. Devolve quanto as perninhas mexem. */
  function anda(dt: number): number {
    ritmo = 0;
    if (oficina.aberta) { oficina.passo(dt); return 0; }
    if (m.onde() !== 'vila') return 0;
    const r = capi.raiz;
    let mexe = 0;
    if (rota) {
      const q = rota;
      let v = ({ '': 2.2, bicicleta: 3.4, moto: 4.2, carro: 4.2, van: 4, carrao: 5.2, corrida: 5.8, joaninha: 4.3, jipe: 4.4, picape: 4.4, conversivel: 5, futuro: 5.6 } as Record<string, number>)[e.veiculo] ?? 3;
      // de um bairro para o outro ela aperta o passo
      if (q.viagem !== undefined) v *= carro ? 2 : 1.45;
      q.vel = embala(q.vel, v, q.falta, dt);
      let anda = q.vel * dt;
      const p = r.position.clone().setX(r.position.x + longe);
      const g0 = p.clone();
      while (q.pts.length) {
        const d = p.distanceTo(q.pts[0]);
        if (d > anda) { p.addScaledVector(q.pts[0].clone().sub(p), anda / d); q.falta -= anda; break; }
        p.copy(q.pts.shift()!); anda -= d; q.falta -= d;
      }
      const d = p.clone().sub(g0);
      if (d.lengthSq() > 1e-8) { const g = Math.atan2(d.x, d.z); r.rotation.y += Math.atan2(Math.sin(g - r.rotation.y), Math.cos(g - r.rotation.y)) * (1 - Math.exp(-dt * 11)); }
      ritmo = carro ? 0 : q.vel / r.scale.x / capi.tamanho;
      if (q.viagem !== undefined) { r.position.set(0, 0, p.z); poe(p.x); } else r.position.set(p.x - longe, 0, p.z);
      mexe = carro ? 0 : Math.min(1, q.vel / 0.7);
      if (carro) for (const o of carro.rodas) o.rotation.x += (q.vel * dt) / carro.raioRoda;
      if (!q.pts.length) {
        if (q.viagem !== undefined) { parou(q.viagem, q.destino); return mexe; }
        rota = null; som.chega(q.destino!);
        if (q.destino === 'roupas') { m.passa(() => { chega(); m.abreLoja(undefined, true); }, 'shopping'); return mexe; }
        if (q.destino === 'carros') { m.passa(() => { chega(); lojaDeCarros(); }, 'shopping'); return mexe; }
        if (q.destino === 'cinema' || q.destino === 'hospital' || q.destino === 'aeroporto' || q.destino === 'foguete' || q.destino === 'tempo') { capi.raiz.position.copy(PARADA); capi.raiz.rotation.set(0, 0.35, 0); monta(); rumos(); $('#placas').className = 'on'; m.bandeja(); m.entra(q.destino); return mexe; }
        const l = q.destino === 'casa' ? 'cozinha' : q.destino!; m.passa(() => m.vai(l), l); return mexe;
      }
    }
    if (carro && !ape) {
      pulo = Math.min(1, pulo + dt / 0.4);
      const balanco = (rota ? Math.abs(Math.sin(performance.now() / 70)) * 0.02 * Math.min(1, rota.vel) : 0) + Math.sin(pulo * Math.PI) * 0.06; // treme conforme anda
      carro.obj.position.copy(r.position).setY(balanco);
      carro.obj.rotation.y = r.rotation.y;
      // a capivara senta no lugar do motorista
      capi.assento.set(0, (carro.assento * 0.92 + balanco) / r.scale.y, (carro.atras * 0.92) / r.scale.y);
    } else capi.assento.set(0, 0, 0);
    return mexe;
  }
  const v = new THREE.Vector3();
  const tela = $('#tela');
  /** Os botões da beirada (foto, relógio): a placa que cairia embaixo de um deles anda para o lado. */
  let beira: { x0: number; x1: number; y0: number; y1: number; esq: boolean }[] = [], beiraT = 0;
  function mede(): void {
    if (performance.now() - beiraT < 400) return;
    beiraT = performance.now();
    beira = [...document.querySelectorAll<HTMLElement>('#b-bolsa, #b-grande, #b-relogio, #b-tempo, #premiar button')].filter((b) => b.offsetParent && getComputedStyle(b).visibility !== 'hidden').map((b) => { const r = b.getBoundingClientRect(); return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom, esq: r.left + r.width / 2 < innerWidth / 2 }; }).filter((r) => r.x1 > r.x0);
  }
  function placas(): void {
    mede();
    const { left: borda, width: largura } = $('#placas').getBoundingClientRect(); // em tela larga os botões ficam numa coluna no meio
    for (const p of Object.keys(PREDIOS) as Predio[]) {
      if (bairroDe(p) !== bairro) continue;
      const [x, z, y] = PREDIOS[p];
      v.set(x - longe, y, z).project(m.cam);
      const b = $(`#placas [data-predio=${p}]`);
      // em tela estreita a placa encosta na beirada, mas não sai
      const meia = b.offsetWidth / 2 + 6;
      const py = ((1 - v.y) / 2) * tela.clientHeight, alta = b.offsetHeight / 2 + 3;
      let px = Math.min(largura - meia, Math.max(meia, ((v.x + 1) / 2) * tela.clientWidth - borda));
      for (const r of beira) if (py + alta > r.y0 && py - alta < r.y1) px = r.esq ? Math.max(px, r.x1 - borda + meia) : Math.min(px, r.x0 - borda - meia);
      b.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%)`;
    }
    $('#placas').style.setProperty('--rua', `${((1 - v.set(0, 0.35, 2.5).project(m.cam).y) / 2) * tela.clientHeight}px`);
  }

  /* ---------- garagem ---------- */
  function garagem(): void {
    const j = $('#janela');
    j.className = 'on';
    const itens = [{ id: '', nome: 'A pé', preco: 0, nivel: 1 }, ...VEICULOS.filter((v) => !ehDaLoja(v.id) || e.garagem.includes(v.id))], dela = e.veiculo || e.garagem[e.garagem.length - 1];
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Garagem</h2><div class="saldo">${I.moeda}<b>${e.moedas}</b></div>${dela ? `<button class="decorar" id="b-decorar"><img src="${m.fotos[`v_${dela}`]}" data-foto="${dela}" alt=""><span>Decorar</span></button>` : ''}<button class="decorar lojacarros" id="b-lojacarros"><img src="${m.fotos.v_joaninha}" alt=""><span>Loja de carros</span>${nivel(e.xp) < 10 ? `<em>Nível 10</em>` : `<img src="${m.fotos.v_conversivel}" alt="">`}</button><div class="grade">${itens.map((r) => {
      const preso = r.nivel > nivel(e.xp), tem = !r.id || e.garagem.includes(r.id), usa = e.veiculo === r.id;
      return `<button data-v="${r.id}" class="${usa ? 'usa' : ''} ${preso && !tem ? 'preso' : ''} ${!tem && e.moedas < r.preco ? 'caro' : ''}">${r.id ? `<img src="${m.fotos[`v_${r.id}`]}" data-foto="${r.id}" alt="">` : `<div class="pata">${I.pata}</div>`}<strong>${r.nome}</strong><span>${usa ? 'Usando' : tem ? 'Usar' : preso ? `Nível ${r.nivel}` : `${I.moeda}${r.preco}`}</span></button>`;
    }).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = m.fechaJanela;
    $('#b-lojacarros').onclick = () => { som.toque(); lojaDeCarros(); };
    if (dela) $('#b-decorar').onclick = () => { som.toque(); decorar(dela); };
    // os outros veículos decorados ganham a foto nova com a garagem já aberta
    setTimeout(() => { if (j.querySelector('#b-decorar') && oficina.fotografa().length) j.querySelectorAll<HTMLImageElement>('[data-foto]').forEach((i) => { i.src = m.fotos[`v_${i.dataset.foto}`]; }); }, 350);
    j.querySelectorAll<HTMLElement>('[data-v]').forEach((b) => {
      const leva = (certeza = false) => {
        const r = itens.find((x) => x.id === b.dataset.v)!;
        if (r.id && !e.garagem.includes(r.id)) {
          if (r.nivel > nivel(e.xp)) { som.nao(); m.aviso(`Libera no nível ${r.nivel}. Cuide de mim e brinque comigo!`); return; }
          if (e.moedas < r.preco) { som.nao(); m.aviso(`Faltam ${r.preco - e.moedas} moedas. Toque na moeda e veja como ganhar!`); return; }
          if (!certeza && e.moedas - r.preco < LANCHE && m.poupa(() => leva(true))) return;
          e.moedas -= r.preco;
          e.garagem.push(r.id);
          som.faz('compra');
        } else som.toque();
        e.veiculo = r.id;
        monta();
        m.pinta();
        m.salva();
        m.fechaJanela();
        if (m.protege(() => m.coracoes(4))) return;
        if (r.id) { som.motor(); void m.fala('carro'); m.coracoes(4); }
      };
      b.onclick = () => leva();
    });
  }

  /** Voltou da oficina ou da loja: a rua como estava, com o veículo que ela escolheu. */
  const voltou = (fala: string) => (mexeu: boolean, id: string) => {
    editando = false;
    m.fechaJanela();
    if (mexeu) e.veiculo = id;
    monta();
    m.pinta(); m.salva(); m.enquadra();
    $('#placas').className = 'on';
    if (mexeu) { m.coracoes(5); void m.fala(fala); }
  };
  function lojaDeCarros(): void {
    editando = true;
    m.fechaJanela();
    if (carro) carro.obj.visible = false;
    oficina.loja(voltou('lc_cinto'));
  }
  function decorar(qual: string): void {
    editando = true;
    m.fechaJanela();
    if (carro) carro.obj.visible = false;
    oficina.abre(qual, voltou('of_pronto'));
  }
  /** Tocou no veículo parado na rua: ele buzina e dá um pulinho. */
  function buzina(raio: THREE.Raycaster): boolean {
    if (!carro || rota || editando || !raio.intersectObject(carro.obj, true).length) return false;
    toca(som, buzinaDe(e.oficina, e.veiculo));
    pulo = 0;
    return true;
  }
  /** Quem escolheu uma buzina sai buzinando. */
  const parte = () => { som.motor(); if (e.oficina.usa[e.veiculo]?.buzina) toca(som, buzinaDe(e.oficina, e.veiculo)); };

  /* ---------- minha casa ---------- */
  function arruma(): void {
    editando = true;
    document.body.classList.add('comecando');
    m.soCasa(true);
    $('#placas').className = '';
    m.enquadra();
    void m.fala('casa');
    m.arruma((dentro, quieto) => {
      editando = false;
      document.body.classList.remove('comecando');
      m.fechaJanela();
      m.enquadra();
      $('#placas').className = 'on';
      if (quieto) return;
      som.festa();
      void m.fala(dentro ? 'casa_obrigada' : 'casa2');
      ganhou('casa', 6, 5);
    });
  }

  /* ---------- igreja ---------- */
  function conta(i: number, n = 1): void {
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
      fim('Que história linda!', g, `<img class="amigo" src="./amigos/${h.quem}.webp" alt="">`, m.historias);
      m.contou(h.quem);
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
  const { aula, abre: abreAula, doDia, materias } = escola({ e, som, capi, fotos: m.fotos, fala: m.fala, onde: m.onde, fechaJanela: () => m.fechaJanela(), salva: () => m.salva(), coracoes: (n) => m.coracoes(n), cartao, fim, ganhou, aviso: m.aviso, momentos: m.momentos, respira: () => m.respira() });
  /** Cada idade vê as matérias dela; quem ainda não disse a idade responde antes da primeira aula. */
  const comIdade = (faz: () => void) => () => { if (e.idade < 0) perguntaIdade(som, e, () => { m.salva(); m.pinta(); faz(); }, () => m.fechaJanela()); else faz(); };
  const estuda = (o: Materia, certos?: number) => comIdade(() => aula(o, certos));

  /* ---------- mercado ---------- */
  function compras(): void {
    const lista = mistura(COMIDAS).slice(0, 3).map((c) => ({ c, q: 1 + Math.floor(Math.random() * 2), tem: 0 }));
    const linha = () => lista.map((l) => `<div class="${l.tem >= l.q ? 'ok' : ''}">${foto(l.c.id)}<b>${l.tem}/${l.q}</b></div>`).join('');
    const j = cartao(`<h2>Lista de compras</h2><div class="lista">${linha()}</div><div class="prateleira">${mistura([...lista.map((x) => x.c), ...mistura(COMIDAS.filter((c) => !lista.some((x) => x.c === c))).slice(0, 9)]).map((c) => `<button data-c="${c.id}" aria-label="${c.nome}">${foto(c.id)}<span>${c.nome}</span></button>`).join('')}</div>`, 'compras');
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
          const q = paga(e, 'mercado');
          m.premio(6, q, 'mercado');
          m.salva();
          fim('Compras feitas!', q, `<div class="lista">${lista.map((x) => `<div class="ok">${foto(x.c.id)}<b>${x.q}</b></div>`).join('')}</div><p class="menor">Tudo foi para a sua cozinha.</p>`, compras);
          void m.fala('comprou', undefined, true);
        }, 700);
      };
    });
  }

  /** Botões de baixo de cada lugar da rua. */
  function botoes(l: Lugar): boolean {
    const b = $('#bandeja');
    const lista: [string, string, string, () => void, string?][] | null =
      l === 'vila' ? [['garagem', 'Garagem', 'ouro', garagem], ...(bairro === CENTRO ? [['obra', 'Minha casa', 'verde', arruma] as [string, string, string, () => void]] : []), ['vender', 'Vender', 'azul', m.vende]]
      : l === 'igreja' ? [['historia', 'História', 'verde', m.historias], ['canta', 'Cantar', 'azul', canta], ['orar', 'Orar', 'ouro', m.ora]]
      : l === 'escola' ? [['aulas', 'Aulas', 'ouro', comIdade(materias), './aulas/1f4da.webp'], ['conta', '123', 'verde', estuda('conta')], ['letra', 'ABC', 'azul', estuda('letra')], ...(nivel(e.xp) >= LUGAR.escola.nivel ? [['vender', '', 'verde', m.vende, m.fotos.b_t1] as [string, string, string, () => void, string]] : []), ...(e.idade > 0 ? [['hora', '', 'azul', estuda('hora'), RELOGIO], ['troco', '', 'verde', estuda('troco'), './arte/moeda.webp']] as [string, string, string, () => void, string][] : [])]
      : l === 'mercado' ? [['compras', 'Comprinhas', 'verde', compras], ['roupas', 'Roupas', 'azul', m.abreLoja, './arte/i/loja.webp']]
      : l === 'atelie' ? [['criar', 'Criar', 'verde', m.criaRoupa, m.fotos.p_tesoura], ['minhas', 'Minhas', 'ouro', m.minhasRoupas], ['roupas', 'Loja', 'azul', m.abreLoja, './arte/i/loja.webp']] : null;
    if (!lista) return false;
    b.classList.toggle('materias', lista.length > 3);
    b.classList.toggle('seis', lista.length > 5);
    b.innerHTML = lista.map(([id, n, c, , i]) => `<button class="acao ${c}" id="b-${id}"${i || !FOTO[id] ? '' : ` data-foto="${FOTO[id]}"`} aria-label="${n || (id === 'vender' ? 'Vender' : NOME_MATERIA[id as Materia])}">${i ? `<img src="${i}" alt="">` : ''}${n ? `<span>${n}</span>` : ''}</button>`).join('');
    for (const [id, , , f] of lista) $(`#b-${id}`).onclick = () => { if (!rota) { som.toque(); f(); } };
    return true;
  }

  $('#placas').innerHTML = (Object.keys(PREDIOS) as Predio[]).map((p) => `<button data-predio="${p}">${NOME_PREDIO[p]}</button>`).join('') + RUMO('esq') + RUMO('dir');
  $('#placas .rumo.esq').onclick = () => viaja(bairro - 1);
  $('#placas .rumo.dir').onclick = () => viaja(bairro + 1);
  document.querySelectorAll<HTMLElement>('#placas [data-predio]').forEach((b) => { b.onclick = () => segue(b.dataset.predio as Predio); });
  return { fechado, lojaDeCarros, oficina, buzina, abreAula, materias: comIdade(materias), aulaDoDia: (dia: number, certos?: number) => comIdade(() => void doDia(dia, certos))(), anda, placas, chega, botoes, segue, travas, ganhou, conta, /** Arrastou a rua para o lado. */ vira: (d: number) => viaja(bairro + d), vai: (k: number) => viaja(k), /** Desce do carro para conversar, e sobe de volta. */ apeia(sim: boolean) { ape = sim; if (carro) carro.obj.visible = !sim; }, get longe() { return longe; }, /** Corpos por segundo: quem anda é a cidade, então o passo não sai da posição dela. */ get ritmo() { return ritmo; }, get bairro() { return bairro; }, /** Já aparece neste bairro, sem andar até lá (voltou da tarefa que um morador pediu). */ fica(k: number): void { if (m.onde() === 'vila' && BAIRROS[k]) { capi.raiz.rotation.set(0, 0.35, 0); parou(k); } }, some(sim: boolean) { if (carro) carro.obj.visible = !sim; }, get editando() { return editando; }, get andando() { return rota !== null; }, amigosDe: AMIGOS };
}
