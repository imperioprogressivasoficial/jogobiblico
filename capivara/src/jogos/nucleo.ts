/** O que todos os joguinhos têm em comum: tela de escolher, dificuldade, fases, estrelas, moedas, recorde, mãozinha e câmera. */
import * as THREE from 'three';
import { maisComidas } from '../cenarios';
import { economia } from '../festas/obra';
import { descarrega } from '../leve/aos-poucos';
import type { Capivara } from '../capivara';
import type { Estado } from '../dados';
import { nivel as nivelDe, sobeCom } from '../dados';
import { paga } from '../dinheiro';
import { faixaDe } from '../esperto';
import { epocaDeNatal } from '../festas/temas';
import { viu } from '../jornada';
import { I } from '../icones';
import type { Som } from '../som';
import './jogos.css';
import { CEU, terreiro } from './terreiro';

export type Nivel = 0 | 1 | 2;
export const FASES_POR_NIVEL = 12;
/** O que o jogo grande empresta para os pequenos. */
export interface Mesa {
  e: Estado; som: Som; capi: Capivara; turma: Map<string, Capivara>; cena: THREE.Scene; cam: THREE.PerspectiveCamera; sol: THREE.DirectionalLight; fotos: Record<string, string>; /** Figura da família de ícones (public/arte/i). */ arte(id: string): string; medida: { l: number; a: number };
  fala(id: string, quem?: string): Promise<number>; premio(xp: number, moedas?: number, motivo?: string): void; alegra(q: number): void; aviso(t: string): void; coracoes(n: number): void; brilhos(n: number): void;
  solta(tipo: 'migalha' | 'brilho' | 'coracao' | 'agua' | 'espuma', p: THREE.Vector3, tam: number, v: THREE.Vector3, vida: number, peso?: number): void;
  olhaDe(p: THREE.Vector3, a: THREE.Vector3, seg?: number): void; cortina(troca: () => unknown): void; enquadra(): void; salva(): void; fechaJanela(): void;
  /** Liga o joguinho no laço do jogo (ou desliga). */
  usa(j: Rodando | null): void;
  /** Acabou uma partida, com 1 a 3 estrelas. */
  jogou?(id: string, estrelas: number): void;
  /** Mostra ou esconde o quintal de verdade. */
  /** Quem ainda estava entrando chega ao lugar, para o jogo guardar cada um onde mora. */
  reune(): void;
  quintal(sim: boolean): void;
  /** Quanto pelo os bichos podem ter neste aparelho. */
  pelo?(): number;
}
export interface Rodando { passo(dt: number): number; enquadra(): void; sai(): void; olhar: THREE.Vector2; partida: Partida }
/** Uma partida em andamento. */
export interface Partida {
  /** Move tudo; devolve quanto a capibara está andando (0 a 1), quando é o laço que cuida dela. */
  passo(dt: number): number;
  /** Centro, largura e altura do que precisa caber na tela, e de onde se olha. */
  vista(): { alvo: THREE.Vector3; l: number; a: number; de: THREE.Vector3 };
  /** Velocidade das perninhas quando ela corre sem sair do lugar. */
  perninhas?: number;
  /** Dedo na tela. */
  dedo?(tipo: 'desce' | 'anda' | 'sobe', d: Dedo): void;
  acaba?(): void;
}
export interface Dedo { x: number; y: number; apertado: boolean; raio: THREE.Raycaster }
/** Um joguinho na lista. Para criar outro: um arquivo em `src/jogos`, uma foto em `public/jogos/<id>.webp` e uma linha em `lista.ts`. */
export type Tipo = 'agilidade' | 'pensar' | 'numeros' | 'letras' | 'faz' | 'principe';
export interface Jogo { id: string; nome: string; /** Jogo do Príncipe: só existe para quem já tem ele em casa. */ dele?: boolean; /** O que precisa chegar antes de montar o jogo. */ prepara?(m: Mesa): Promise<unknown>; /** Em que aba ele fica. */ tipo?: Tipo; /** Nível em que ele aparece aberto. */ abre: number; /** Só na época do Natal (até o Dia de Reis) ou quando a criança escolhe o tema de Natal. */ natal?: boolean; /** Altura do rosto na foto (0 a 100), para a capa não cortar. */ foco: number; /** Figura da barrinha: um nome de `fotos`... */ icone: string; /** ...ou um objeto 3D, fotografado com o nome `j_<id>`. */ objeto?(): THREE.Object3D; cria(p: Palco): Partida }
export interface FichaJogo { e: number[][]; r: number[]; n: Nivel; viu: boolean; /** Partidas perfeitas seguidas (ou difíceis demais, em negativo): é o que faz sugerir outra dificuldade. */ s?: number }

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const NIVEIS = [{ nome: 'Fácil', de: 'ovelha' }, { nome: 'Médio', de: 'coelho' }, { nome: 'Difícil', de: 'leao' }] as const;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** O amigo do outro celular, quando o joguinho é para duas (src/dupla). Só passam números. */
export interface Par {
  /** Quem chamou o amigo: manda nos bichos e na ordem de chegada. */ readonly manda: boolean;
  readonly amiga: Capivara; /** Foto dela, para o caminho e o placar. */ readonly foto: string; readonly cor: number;
  /** O outro celular está respondendo? Se não, o jogo cuida da amiga até ele voltar. */ aqui(): boolean;
  /** Quanto um recado demora para chegar, em segundos. */ atraso(): number;
  diz(q: number, ...s: number[]): void;
  /** O joguinho põe aqui quem escuta. */ ouve: ((q: number, s: number[]) => void) | null;
  /** Mostra (ou tira) um recado curto no alto da tela. */ aviso(t: string): void;
  fim(estrelas: number, pontos: number): void;
  sai(): void;
}
/** Uma partida que não está na lista dos joguinhos (os sonhos dela): quem chamou cuida do céu, da saída e do prêmio. */
/** Uma partida que não começa na tela dos joguinhos: os sonhos (com o céu deles) e as etapas das missões (`ceu` vazio: no quintal de sempre). */
export interface Fora { ceu?: THREE.Color | THREE.Texture; nevoa?: [cor: number, perto: number, longe: number]; musica: string; primeira: boolean; foto: string; /** Quem ensina no lugar dela (o morador que pediu a tarefa): recebe todas as falas do joguinho. */ fala?: Mesa['fala']; fim(estrelas: number, pontos: number): void; sai(): void }
/** O que cada joguinho usa para falar com a tela. */
export class Palco {
  readonly grupo = new THREE.Group();
  readonly dedo: Dedo = { x: 0, y: 0, apertado: false, raio: new THREE.Raycaster() };
  readonly olhar = new THREE.Vector2();
  pontos = 0;
  acabou = false;
  /** Quanto tempo já passou. */
  t = 0;
  constructor(readonly m: Mesa, readonly nivel: Nivel, readonly fase: number, readonly primeira: boolean, private readonly termina: (estrelas: number) => void, readonly par: Par | null = null) {}
  /** Lugar de um ponto do mundo na tela. */
  tela(p: THREE.Vector3): [number, number] { const q = p.clone().project(this.m.cam); return [((q.x + 1) / 2) * this.m.medida.l, ((1 - q.y) / 2) * this.m.medida.a]; }
  /** Soma pontos, com o número subindo de onde aconteceu. */
  ganha(q: number, onde?: THREE.Vector3, cor = ''): void {
    this.pontos += q;
    const b = $('#pontos');
    b.textContent = String(this.pontos);
    b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula');
    if (onde) this.letreiro(`+${q}`, onde, cor);
  }
  letreiro(t: string, onde: THREE.Vector3, cor = ''): void {
    const [x, y] = this.tela(onde);
    const n = document.createElement('b');
    n.className = 'jmais';
    n.textContent = t;
    Object.assign(n.style, { left: `${x}px`, top: `${y}px`, color: cor });
    document.body.append(n);
    setTimeout(() => n.remove(), 950);
  }
  meta(feito: number, total: number): void {
    $('#meta u').style.width = `${Math.min(1, feito / total) * 100}%`;
    $('#meta b').textContent = `${Math.min(feito, total)}/${total}`;
  }
  /** Mãozinha mostrando o que fazer (sem ponto, some). `ate` é até onde ela arrasta. */
  mao(p?: THREE.Vector3 | null, ate?: THREE.Vector3): void {
    const o = $('#jmao');
    if (!p) { if (o.className) o.className = ''; return; }
    const [x, y] = this.tela(p);
    Object.assign(o.style, { left: `${x}px`, top: `${y}px` });
    if (ate) { const [a, b] = this.tela(ate); o.style.setProperty('--dx', `${a - x}px`); o.style.setProperty('--dy', `${b - y}px`); }
    const c = ate ? 'arrasta' : 'toca';
    if (o.className !== c) o.className = c;
  }
  fala(id: string, quem?: string): void { if (!this.acabou) void this.m.fala(id, quem); }
  /** Fim da fase, com 1 a 3 estrelas. */
  fim(estrelas: number): void { if (this.acabou) return; this.acabou = true; this.mao(null); this.termina(Math.max(1, Math.min(3, estrelas))); }
}

export function joguinhos(m: Mesa, lista: Jogo[]) {
  const { e, som, capi } = m;
  let palco: Palco | null = null;
  let partida: Partida | null = null;
  let atual: Jogo | null = null;
  let fora: Fora | null = null;
  let guardado: { c: Capivara; jeito: Capivara['jeito']; pai: THREE.Object3D | null; p: THREE.Vector3; g: THREE.Euler; s: THREE.Vector3; v: boolean }[] = [];
  const luz = { p: v3(), a: v3(), c: { left: 0, right: 0, top: 0, bottom: 0, far: 0 } };

  const mao = document.createElement('div');
  mao.id = 'jmao';
  mao.innerHTML = I.mao;
  $('#ui').append(mao);

  const ficha = (id: string): FichaJogo => (e.jogos[id] ??= { e: [[], [], []], r: [0, 0, 0], n: faixaDe(e) === 2 ? 1 : 0, viu: false });
  const estrelas = (n: number, de = 3) => Array.from({ length: de }, (_, i) => `<img src="${m.arte('m_estrela')}" class="${i < n ? '' : 'falta'}" alt="">`).join('');
  /** Quem já ganhou estrela num joguinho continua com ele aberto. */
  const aberto = (j: Jogo) => nivelDe(e.xp) >= j.abre || !!e.jogos[j.id]?.e.flat().some((q) => q > 0);
  const foto = (j: Jogo) => `./jogos/${j.id}.webp`;
  /** Este joguinho existe hoje para esta criança? */
  const existe = (x: Jogo) => (!x.natal || epocaDeNatal()) && (!x.dele || !!e.principe?.veio);
  const icone = (j: Jogo) => m.fotos[j.icone] ?? j.icone;

  /** As abas da tela de escolher: cada tipo de joguinho, com uma figura que a criança reconhece. */
  const ABAS: [Tipo, string, string][] = [['principe', 'Jogos do Príncipe', ''], ['agilidade', 'Ação', 'j_baloes'], ['pensar', 'Pensar', 'j_sombras'], ['numeros', 'Números', 'j_sequencia'], ['letras', 'Letras', 'j_abc'], ['faz', 'Criar', 'j_tinta']];
  let aba: Tipo | null = null;
  /** Tela de escolher o joguinho. */
  function abre(so?: Tipo): void {
    if (so) aba = so;
    void maisComidas(); // várias comidas dos joguinhos vêm no pacote que chega depois
    const j = $('#janela');
    const hoje = lista.filter(existe);
    const abas = ABAS.filter(([t]) => hoje.some((x) => x.tipo === t));
    if (aba && !abas.some(([t]) => t === aba)) aba = null;
    j.className = 'on brincar';
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Joguinhos</h2><div class="tiposjogo"><button data-aba="" class="${aba ? '' : 'ativa'}"><img src="${m.arte('m_estrela')}" alt=""><b>Todos</b></button>${abas.map(([t, nome, f]) => (t === 'principe' ? '' : `<button data-aba="${t}" class="${aba === t ? 'ativa' : ''}"><img src="${m.fotos[f] ?? m.arte('nivel')}" alt=""><b>${nome}</b></button>`)).join('')}${hoje.some((x) => x.dele) ? `<button data-aba="principe" class="pj-aba${aba === 'principe' ? ' ativa' : ''}"><img src="./bichos/principe.webp" alt=""><b>Jogos do Príncipe</b></button>` : ''}</div><div class="jogos"></div></div>`;
    const mostra = (): void => {
      // os que já dá para jogar vêm na frente; os outros, na ordem em que vão chegar
      const l = hoje.filter((x) => !aba || x.tipo === aba).sort((a, b) => Number(aberto(b)) - Number(aberto(a)) || (aberto(a) ? 0 : a.abre - b.abre));
      const q = j.querySelector<HTMLElement>('.jogos')!;
      q.innerHTML = l.map((x) => {
        const tem = (e.jogos[x.id]?.e ?? []).flat().reduce((a, b) => a + (b || 0), 0);
        const img = `<img src="${foto(x)}" alt="" loading="lazy" decoding="async"><strong>${x.nome}</strong>`;
        if (!aberto(x)) return `<button data-jogo="${x.id}" class="preso">${img}<span><img src="${m.arte('nivel')}" alt="">Nível ${x.abre}</span></button>`;
        return `<button data-jogo="${x.id}">${img}${tem ? `<span><img src="${m.arte('m_estrela')}" alt="">${tem}</span>` : e.jogos[x.id]?.viu ? '' : '<span class="nv">Novo</span>'}</button>`;
      }).join('');
      q.querySelectorAll<HTMLElement>('[data-jogo]').forEach((b) => { b.onclick = () => { const x = lista.find((w) => w.id === b.dataset.jogo)!; if (!aberto(x)) { som.nao(); m.aviso(`Abre no nível ${x.abre}!`); return; } som.toque(); fases(x); }; });
    };
    mostra();
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-aba]').forEach((b) => { b.onclick = () => { aba = (b.dataset.aba || null) as Tipo | null; som.toque(); j.querySelectorAll('.tiposjogo .ativa').forEach((x) => x.classList.remove('ativa')); b.classList.add('ativa'); mostra(); }; });
  }

  /** Dificuldade e fases do joguinho escolhido. */
  function fases(x: Jogo, parado = false): void {
    const f = ficha(x.id);
    const feitas = f.e[f.n];
    const abertas = Math.min(FASES_POR_NIVEL, feitas.filter((q) => q > 0).length + 1);
    let fase = feitas.findIndex((q) => !q);
    if (fase < 0) fase = feitas.length < FASES_POR_NIVEL ? feitas.length : FASES_POR_NIVEL - 1;
    const j = $('#janela');
    j.className = 'on brincar';
    j.innerHTML = `<div class="cartao ${parado ? 'parado' : ''}"><button class="redondo fechar" aria-label="Voltar">${I.volta}</button><h2>${x.nome}</h2>
      <div class="capa"><img src="${foto(x)}" alt="" style="object-position:50% ${x.foco}%">${f.r[f.n] ? `<span><img src="${m.arte('nivel')}" alt="Recorde">${f.r[f.n]}</span>` : ''}</div>
      <div class="niveis">${NIVEIS.map((n, i) => `<button data-n="${i}" class="n${i} ${i === f.n ? 'ativo' : ''}"><img src="./amigos/${n.de}.webp" alt=""><strong>${n.nome}</strong></button>`).join('')}</div>
      <div class="fases">${Array.from({ length: FASES_POR_NIVEL }, (_, i) => `<button data-f="${i}" class="${i === fase ? 'vez' : ''}" ${i >= abertas ? 'disabled' : ''} aria-label="Fase ${i + 1}"><b>${i + 1}</b><span>${i < abertas ? estrelas(feitas[i] ?? 0) : ''}</span></button>`).join('')}</div>
      <button class="acao verde" id="b-ja"><img src="${m.arte('dividir')}" alt=""><span>Jogar</span></button></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); abre(); };
    j.querySelectorAll<HTMLElement>('[data-n]').forEach((b) => { b.onclick = () => { f.n = Number(b.dataset.n) as Nivel; som.sino([523, 659, 784][f.n]); m.salva(); fases(x, true); }; });
    j.querySelectorAll<HTMLElement>('[data-f]').forEach((b) => { b.onclick = () => comeca(x, f.n, Number(b.dataset.f)); });
    $('#b-ja').onclick = () => comeca(x, f.n, fase);
  }

  let vindo = false;
  function comeca(x: Jogo, n: Nivel, fase: number): void {
    if (e.sono < 8) { m.fechaJanela(); void m.fala('cansada'); capi.negar(); som.nao(); return; }
    som.toque();
    if (!x.prepara) { m.cortina(() => { desmonta(); monta(x, n, fase); }); return; }
    if (vindo) return;
    vindo = true;
    // quem falta chega com a janela ainda aberta; se ela fechar antes, a criança desistiu do jogo
    const b = document.querySelector<HTMLElement>('#b-ja'), s = b?.querySelector('span'), ainda = () => !b || (b.isConnected && !!document.querySelector('#janela.on'));
    b?.previousElementSibling?.classList.contains('pj-falha') && b.previousElementSibling.remove();
    const demora = setTimeout(() => { if (s) s.textContent = 'Chamando...'; }, 300);
    void x.prepara(m).then(() => { if (ainda()) m.cortina(() => { desmonta(); monta(x, n, fase); }); }, () => {
      const t = 'A internet falhou. Tente de novo!';
      if (b && ainda()) b.insertAdjacentHTML('beforebegin', `<p class="pj-falha" role="alert">${t}</p>`); else if (!b) m.aviso(t);
    }).finally(() => { vindo = false; clearTimeout(demora); if (s) s.textContent = 'Jogar'; });
  }
  function monta(x: Jogo, n: Nivel, fase: number, par: Par | null = null, sonho: Fora | null = null): void {
    m.fechaJanela();
    m.reune();
    fora = sonho;
    atual = x;
    guardado = [capi, ...m.turma.values()].map((c) => ({ c, jeito: c.jeito, pai: c.raiz.parent, p: c.raiz.position.clone(), g: c.raiz.rotation.clone(), s: c.raiz.scale.clone(), v: c.raiz.visible }));
    for (const g of guardado) { g.c.raiz.visible = false; if (!g.pai) m.cena.add(g.c.raiz); }
    capi.raiz.visible = true;
    m.quintal(false);
    if (sonho?.ceu) { m.cena.background = sonho.ceu; m.cena.fog = new THREE.Fog(...sonho.nevoa!); } else {
      const t = terreiro();
      t.casa(e.casa);
      m.cena.add(t.grupo);
      m.cena.background = new THREE.Color(CEU);
      m.cena.fog = new THREE.Fog(CEU, 20, 58);
    }
    luz.p.copy(m.sol.position); luz.a.copy(m.sol.target.position);
    const s = m.sol.shadow.camera;
    luz.c = { left: s.left, right: s.right, top: s.top, bottom: s.bottom, far: s.far };
    const p = (palco = new Palco(sonho?.fala ? { ...m, fala: sonho.fala } : m, n, fase, sonho ? sonho.primeira : !ficha(x.id).viu, (q) => (sonho ? sonho.fim(q, p.pontos) : par ? acabaramJuntas(q) : acabou(q)), par));
    m.cena.add(p.grupo);
    document.body.classList.add('jogando');
    $('#meta img').setAttribute('src', sonho?.foto ?? icone(x));
    $('#pontos').textContent = '0';
    p.meta(0, 1);
    partida = x.cria(p);
    som.toca(sonho?.musica ?? 'jogo');
    som.contagem(0);
    m.usa({ passo, enquadra, sai, olhar: p.olhar, partida });
    m.enquadra();
  }
  function desmonta(): void {
    if (!palco) return;
    partida?.acaba?.();
    palco.acabou = true;
    palco.mao(null);
    m.cena.remove(palco.grupo);
    descarrega(palco.grupo);
    if (!fora?.ceu) { m.cena.remove(terreiro().grupo); if (economia.leve) descarrega(terreiro().grupo); }
    for (const g of guardado) {
      g.c.jeito = fora ? g.jeito : null;
      g.c.abrirBoca(0);
      g.c.raiz.position.copy(g.p); g.c.raiz.rotation.copy(g.g); g.c.raiz.scale.copy(g.s);
      g.c.raiz.visible = g.v;
      if (!g.pai) m.cena.remove(g.c.raiz);
    }
    m.sol.position.copy(luz.p); m.sol.target.position.copy(luz.a);
    Object.assign(m.sol.shadow.camera, luz.c);
    m.sol.shadow.camera.updateProjectionMatrix();
    palco = null;
    partida = atual = null;
    document.body.classList.remove('jogando');
    m.usa(null);
    if (!fora) { capi.raiz.position.set(0, 0, 0); capi.raiz.rotation.set(0, 0, 0); }
    m.quintal(true);
    som.toca(fora ? 'quarto' : 'quintal');
    fora = null;
    m.enquadra();
  }
  /** Brincar alegra, cansa um pouquinho e gasta a barriguinha. */
  function gasta(k: number): void {
    m.alegra(25 * k);
    e.sono = Math.max(0, e.sono - 6 * k);
    e.fome = Math.max(0, e.fome - 6 * k);
    e.sede = Math.max(0, e.sede - 8 * k);
    e.banho = Math.max(0, e.banho - 7 * k);
    if (e.peso > 0) e.peso = Math.max(0, e.peso - 0.16 * k);
  }
  /** Botão de sair: volta para o quintal com a escolha dos jogos aberta. */
  function sai(): void {
    if (!palco) return;
    som.toque();
    if (palco.par) { palco.par.sai(); return; }
    if (fora) { fora.sai(); return; }
    const x = atual!;
    const k = Math.min(1, palco.t / 40);
    m.cortina(() => { desmonta(); gasta(k); m.salva(); fases(x); });
  }

  /** Fim de uma partida em dupla: o prêmio cai, e quem mostra o placar das duas é a dupla. A jornada das fases fica para quando ela joga sozinha. */
  function acabaramJuntas(quantas: number): void {
    const [x, p] = [atual!, palco!];
    const f = ficha(x.id);
    f.r[p.nivel] = Math.max(f.r[p.nivel] ?? 0, p.pontos);
    f.viu = true;
    viu(e, 'jogou');
    m.jogou?.(x.id, quantas);
    gasta(1);
    const moedas = paga(e, `jogo_${x.id}`, 2 + quantas + p.nivel);
    m.premio(Math.round(1 + quantas * 2 + p.nivel * 1.5), moedas, `jogo_${x.id}`);
    m.salva();
    p.par!.fim(quantas, p.pontos);
  }
  function acabou(quantas: number): void {
    const [x, p] = [atual!, palco!];
    const f = ficha(x.id);
    const { nivel: n, fase, pontos } = p;
    const antes = f.e[n][fase] ?? 0;
    const recorde = pontos > (f.r[n] ?? 0);
    f.e[n][fase] = Math.max(antes, quantas);
    f.r[n] = Math.max(f.r[n] ?? 0, pontos);
    f.viu = true;
    f.s = quantas === 3 ? Math.max(0, f.s ?? 0) + 1 : quantas <= 1 ? Math.min(0, f.s ?? 0) - 1 : 0;
    // está fácil demais, ou difícil demais: oferece outra dificuldade, sem obrigar
    const outra: Nivel | null = f.s >= 3 && n < 2 ? ((n + 1) as Nivel) : f.s <= -2 && n > 0 ? ((n - 1) as Nivel) : null;
    if (x.id === 'laranjas') e.recorde = Math.max(e.recorde, pontos);
    viu(e, 'jogou'); // conta para a missão do dia
    m.jogou?.(x.id, quantas);
    gasta(1);
    // 2, mais as estrelas, mais a dificuldade (0 a 2), e mais uma se teve estrela nova; o mesmo jogo muitas vezes no dia rende menos (dinheiro.ts)
    const moedas = paga(e, `jogo_${x.id}`, 2 + quantas + n + (quantas > antes ? 1 : 0));
    const xp = Math.round(1 + quantas * 2 + n * 1.5);
    const subiu = sobeCom(e, xp);
    // a próxima fase; no fim das doze, a primeira da dificuldade seguinte
    const prox: [Nivel, number] | null = fase + 1 < FASES_POR_NIVEL ? [n, fase + 1] : n < 2 ? [(n + 1) as Nivel, 0] : null;
    const j = $('#janela');
    j.className = 'on brincar';
    j.innerHTML = `<div class="cartao fim"><h2>${recorde && antes ? 'Novo recorde!' : quantas === 3 ? 'Perfeito!' : 'Muito bem!'}</h2><div class="ganhou">${estrelas(quantas)}</div>
      <div class="placa"><div><img src="${icone(x)}" alt=""><b>${pontos}</b></div>${moedas ? `<div>${I.moeda}<b>+${moedas}</b></div>` : ''}</div><p class="recorde"><img src="${m.arte('nivel')}" alt="">Recorde: ${f.r[n]}</p>
      ${subiu ? '<button class="acao verde" id="b-chega"><span>Continuar</span></button>' : `${prox ? `<button class="acao verde" id="b-prox"><img src="${m.arte('m_estrela')}" alt=""><span>${prox[1] ? 'Próxima fase' : `Agora no ${NIVEIS[prox[0]].nome.toLowerCase()}`}</span></button>` : ''}<div class="passos"><button class="acao ${prox ? 'ouro' : 'verde'}" id="b-denovo"><img src="${m.arte('alegria')}" alt=""><span>De novo</span></button><button class="acao azul" id="b-chega"><img src="${m.arte('quintal')}" alt=""><span>Voltar</span></button></div>`}</div>`;
    for (let i = 0; i < quantas; i++) setTimeout(() => { if (palco === p) { som.sino([659, 784, 1047][i]); } }, 380 + i * 330);
    // o prêmio cai logo, mesmo que a criança feche o jogo nesta tela; se subiu de nível, a festa vem depois do Continuar
    setTimeout(() => { if (recorde && antes && palco === p) som.fimDeJogo(true); m.premio(xp, moedas, `jogo_${x.id}`); m.salva(); }, subiu ? 0 : 380 + quantas * 330);
    m.salva();
    if (subiu) { $('#b-chega').onclick = () => { som.toque(); m.cortina(() => { desmonta(); m.fechaJanela(); }); }; return; }
    void m.fala(recorde && antes ? 'recorde' : 'fim');
    $('#b-denovo').onclick = () => comeca(x, n, fase);
    $('#b-chega').onclick = () => { som.toque(); m.cortina(() => { desmonta(); abre(); }); };
    if (outra !== null) {
      j.querySelector('.cartao')!.insertAdjacentHTML('beforeend', `<button class="texto" id="b-outra">${outra > n ? 'Está fácil? Vá para o' : 'Está difícil? Tente o'} ${NIVEIS[outra].nome.toLowerCase()}</button>`);
      $('#b-outra').onclick = () => { som.toque(); f.n = outra; f.s = 0; m.salva(); m.cortina(() => { desmonta(); fases(x); }); };
    }
    if (prox) $('#b-prox').onclick = () => { f.n = prox[0]; comeca(x, ...prox); };
  }

  /* ---------- laço, câmera e dedo ---------- */
  function passo(dt: number): number {
    if (!palco || !partida) return 0;
    palco.t += dt;
    if (!fora?.ceu) terreiro().passo(palco.t);
    return partida.passo(dt);
  }
  function enquadra(): void {
    if (!partida) return;
    const { alvo, l, a, de } = partida.vista();
    const d = Math.max(a, l / (m.medida.l / m.medida.a)) / 2 / Math.tan(THREE.MathUtils.degToRad(m.cam.fov / 2));
    m.olhaDe(alvo.clone().addScaledVector(de.clone().normalize(), d), alvo);
    m.cam.updateProjectionMatrix();
    m.cam.updateMatrixWorld();
  }
  /** O dedo que está jogando: um segundo dedo num botão (turbo, freio) não solta o primeiro. */
  let dono = -1;
  const toque = (tipo: 'desce' | 'anda' | 'sobe') => (ev: PointerEvent) => {
    if (!palco || !partida || palco.acabou) return;
    if (tipo === 'desce' && (ev.target as HTMLElement).id !== 'tela') return;
    if (tipo === 'desce') dono = ev.pointerId; else if (palco.dedo.apertado && ev.pointerId !== dono) return;
    if (tipo === 'sobe' && !palco.dedo.apertado) return;
    const d = palco.dedo;
    [d.x, d.y] = [ev.clientX, ev.clientY];
    if (tipo !== 'anda') d.apertado = tipo === 'desce';
    m.cam.updateMatrixWorld();
    d.raio.setFromCamera(new THREE.Vector2((d.x / m.medida.l) * 2 - 1, 1 - (d.y / m.medida.a) * 2), m.cam);
    partida.dedo?.(tipo, d);
  };
  addEventListener('pointerdown', toque('desce'));
  addEventListener('pointermove', toque('anda'));
  addEventListener('pointerup', toque('sobe'));
  addEventListener('pointercancel', toque('sobe'));

  return {
    abre, sai,
    /** Só para testes: deixa chegar o que o joguinho precisa (o `direto` monta na hora). */
    mesa: m,
    prepara: async (id: string) => { await lista.find((x) => x.id === id)?.prepara?.(m); },
    /** Este joguinho existe hoje e já está aberto? */
    tem: (id: string): boolean => { const x = lista.find((q) => q.id === id); return !!x && aberto(x) && existe(x); },
    /** Vai para a tela de fases de um joguinho. */
    mostra: (id: string): void => { const x = lista.find((q) => q.id === id); if (x) fases(x); },
    /** Só para testes e fotos: entra direto numa fase. */
    direto: (id: string, n: Nivel = 0, fase = 0) => { desmonta(); monta(lista.find((x) => x.id === id)!, n, fase); return palco; },
    palco: () => palco, partida: () => partida, desmonta,
    /** O joguinho com este nome. */
    acha: (id: string): Jogo | undefined => lista.find((q) => q.id === id),
    /** Entra numa partida que não é da lista (os sonhos). */
    fora: (x: Jogo, n: Nivel, fase: number, f: Fora) => { desmonta(); monta(x, n, fase, null, f); return palco!; },
    /** Para a dupla: os joguinhos de hoje, e entrar numa partida com o amigo. */
    todos: () => lista.filter(existe).map((x) => ({ id: x.id, nome: x.nome, foto: foto(x), icone: icone(x), aberto: aberto(x), abre: x.abre })),
    juntas: (id: string, n: Nivel, fase: number, par: Par): boolean => { const x = lista.find((q) => q.id === id); if (!x) return false; desmonta(); monta(x, n, fase, par); return true; },
  };
}
