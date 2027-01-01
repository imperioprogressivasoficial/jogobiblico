/** Os filhotinhos de estimação: escolher, dar nome, cuidar e levar para passear (quem anda atrás dela é `turminha.ts`). */
import './turminha.css';
import { nomeLimpo, seguro as texto } from './texto';
import * as THREE from 'three';
import { modelo } from './cenarios';
import { FILA, MINIMO, type Bichinho } from './canil';
import { LANCHE, paga } from './dinheiro';
import { Filhote, type Companheiro, type Pet } from './filhote';
import { I } from './icones';
import { $, liso, malha, sorte, v3, type Mesa } from './palco';
import { late } from './principe/late';
import type { Lulu } from './principe/lulu';
import { PrincipeDeCasa, TAM_PRINCIPE } from './principe/pet';
import type { papelDele } from './principe/papel';
import { Amiguinho, Turminha, cabem, pelos, quemVai, type Rumo } from './turminha';

type Cuidado = 'fome' | 'banho' | 'carinho' | 'sono';
export const PETS: { tipo: Pet; nome: string; preco: number; nomes: string[] }[] = [
  { tipo: 'cachorrinho', nome: 'Cachorrinho', preco: 150, nomes: ['Caramelo', 'Bolinha', 'Biscoito'] },
  { tipo: 'gatinho', nome: 'Gatinho', preco: 150, nomes: ['Mingau', 'Nuvem', 'Miudinho'] },
  { tipo: 'patinho', nome: 'Patinho', preco: 150, nomes: ['Quico', 'Pingo', 'Solzinho'] },
  { tipo: 'coelhinho', nome: 'Coelhinho', preco: 150, nomes: ['Algodão', 'Floquinho', 'Fofinho'] },
  { tipo: 'ursinho', nome: 'Ursinho', preco: 180, nomes: ['Melzinho', 'Pudim', 'Tufinho'] },
  { tipo: 'porquinho', nome: 'Porquinho', preco: 180, nomes: ['Rosquinha', 'Chiclete', 'Bolota'] },
  { tipo: 'macaquinho', nome: 'Macaquinho', preco: 180, nomes: ['Banana', 'Sapeca', 'Chico'] },
];
/** O Príncipe não se compra: ele chega sozinho (principe/historia.ts). */
const PRINCIPE: (typeof PETS)[number] = { tipo: 'principe', nome: 'Príncipe', preco: 0, nomes: ['Príncipe'] };
const CUIDADOS: [Cuidado, string][] = [['fome', 'Comida'], ['carinho', 'Carinho'], ['banho', 'Banho'], ['sono', 'Dormir']];
/** Quanto cada vontade cai por segundo: bem devagar. */
const RITMO: Record<Cuidado, number> = { fome: 0.11, banho: 0.06, carinho: 0.13, sono: 0.07 };
const CRESCE = 36;

export function mascote(m: Mesa & { rumo(): Rumo; forca(): number; /** Conversa antes de gastar quase tudo: devolve se parou para conversar. */ poupa(segue: () => void): boolean; /** As missões dele e uma frase dele. */ principe?: { missoes(): void; /** Abre os joguinhos dele. */ jogos(): void; late(l: Lulu, triste: boolean): boolean; /** A vontade dele de fazer xixi e cocô. */ papel?: ReturnType<typeof papelDele> } }) {
  const { e, som, cena, capi } = m;
  const figura: Record<Cuidado, string> = { fome: m.arte('fome'), carinho: m.arte('abraco'), banho: m.arte('m_limpa'), sono: m.arte('sono') };
  const eu = () => e.mascote.lista[e.mascote.com] as Bichinho | undefined;
  const ui = $('#ui');
  $('#lado').insertAdjacentHTML('beforeend', '<button class="redondo" id="b-pet" aria-label="Filhotinho"><img alt=""><i></i></button>');
  ui.insertAdjacentHTML('beforeend', '<button id="quer-pet" aria-label="O filhotinho quer alguma coisa"><img alt=""></button><div id="cuida"></div>');
  const camada = $('#cuida');
  const quer = $('#quer-pet');
  /** Quem está com ela agora (o que ela cuida); os outros da fila estão em `turma.lista`. */
  let f: Companheiro | null = null;
  let chama = false; // tocaram no botão antes de ele chegar
  const caixa = new THREE.Group();
  caixa.visible = false;
  cena.add(caixa);
  const turma = new Turminha(capi);
  caixa.add(turma.carro.g);
  let t = 0;

  /* ---------- quem está com ela ---------- */
  /** Os que já vieram: no aparelho simples, quem fica em casa sai da memória. */
  const canil = new Map<Pet, Companheiro>();
  const vindo = new Map<Pet, Promise<Companheiro>>();
  function traz(tipo: Pet): Promise<Companheiro> {
    const ja = canil.get(tipo);
    if (ja) return Promise.resolve(ja);
    let p = vindo.get(tipo);
    if (!p) {
      const nasce: Promise<Companheiro> = tipo === 'principe' ? new PrincipeDeCasa().carregar() : new Filhote(tipo).carregar(m.leve());
      p = nasce.then((x) => { x.poeColeira(); canil.set(tipo, x); return x; }).finally(() => vindo.delete(tipo));
      vindo.set(tipo, p);
    }
    return p;
  }
  let fila = '';
  /** Chama quem vai junto e manda os outros para casa. */
  async function busca(): Promise<void> {
    botao();
    const vao = quemVai(e.mascote, cabem(m.forca(), m.onde()), m.forca() > 0), nomes = vao.map((b) => b.tipo).join();
    fila = nomes;
    const erros: unknown[] = [];
    for (const b of vao) {
      let novo: Companheiro;
      try { novo = await traz(b.tipo); } catch (x) { erros.push(x); continue; }
      if (fila !== nomes) return; // trocaram no meio do caminho
      if (!turma.lista.some((a) => a.f === novo)) { turma.entra(new Amiguinho(novo, b)); caixa.add(novo.raiz); novo.raiz.scale.setScalar(tamanho(b)); }
    }
    const antes = turma.lista;
    turma.lista = vao.map((b) => antes.find((a) => a.f.especie === b.tipo)).filter((a): a is Amiguinho => !!a);
    turma.lista.forEach((a, i) => { a.b = vao.find((b) => b.tipo === a.f.especie)!; a.f.pelagem(pelos(m.forca(), m.onde(), i)); });
    for (const a of antes) if (!turma.lista.includes(a)) { a.f.raiz.removeFromParent(); if (m.leve() && !quemVai(e.mascote, cabem(0, ''), false).includes(a.b)) { canil.delete(a.f.especie); a.f.solta(); } }
    f = turma.lista[0]?.f.especie === vao[0]?.tipo ? turma.lista[0]?.f ?? null : null;
    if (f && chama) { chama = false; abre(); }
    if (erros.length) throw erros[0];
  }
  /** Entrou um jogador (ou o jogo voltou): se ficou um tempão longe, o filhotinho só estava com saudade. */
  let dono: unknown = null;
  function entrou(): void {
    dono = e.mascote;
    const fora = e.mascote.visto ? (Date.now() - e.mascote.visto) / 36e5 : 0;
    if (eu() && fora > 5) { for (const b of e.mascote.lista) for (const k of Object.keys(RITMO) as Cuidado[]) b[k] = Math.min(b[k], Math.max(30, b[k] - fora * 2.5)); eu()!.carinho = 25; saudade = 1; calma = 5; } else saudade = 0;
    pedido = null;
    void busca().catch(() => 0);
  }
  const botao = () => { $<HTMLImageElement>('#b-pet img').src = m.arte(!eu() || eu()!.tipo === 'gatinho' ? 'm_gatinho' : 'abraco'); $('#b-pet').classList.toggle('novo', !eu()); };
  $('#b-pet').onclick = () => { som.toque(); if (!eu()) loja(); else if (f) abre(); else { chama = true; void busca().catch(() => 0); } };
  quer.onclick = () => { if (noPapel) { m.principe!.papel!.abre(); return; } som.toque(); abre(); };
  /** O balãozinho de agora é do papel do Príncipe. */
  let noPapel = false;

  /* ---------- jeito de andar pelo cômodo ---------- */
  const naVila = () => m.onde() === 'vila';
  const emCasa = () => ['cozinha', 'banho', 'quarto', 'quintal'].includes(m.onde());
  const tamanho = (b = eu()) => (b?.tipo === 'principe' ? TAM_PRINCIPE : 0.4 + 0.13 * idade(b)) * (naVila() ? 0.6 : 1);
  const idade = (b?: Bichinho) => Math.min(1, (b?.xp ?? 0) / CRESCE);
  /** Onde ele fica: ao lado dela, sem ocupar o lugar do presente da festa nem de quem veio pedir ajuda. */
  function cantinho(outro = false): THREE.Vector3 {
    const [esq, dir] = [!cena.children.some((o) => o.name === 'presente'), !$('#chama').className];
    // no quintal tem a turma dos lados e o laguinho na frente
    if (m.onde() === 'quintal') return v3(outro ? 1.04 : -1.04, 0, 0.92);
    // no banho a tina é larga: ele fica na beirada da frente, onde dá para ver
    if (m.onde() === 'banho') return !esq && !dir ? v3(-0.33, 0, 1.46) : v3((outro ? dir : !esq) ? 0.96 : -0.96, 0, 1.16);
    const z = 0.3 + sorte(0.12);
    const [noDir, quarto] = [outro ? dir : !esq, m.onde() === 'quarto'];
    // no quarto a cama fica à direita: ele senta na frente dela
    return !esq && !dir ? v3(-0.9, 0, 0.95) : noDir ? v3(quarto ? 0.88 : 1.02, 0, quarto ? 0.46 : z) : v3(-1.02, 0, z);
  }
  /** O lugar do segundo e do terceiro, quando há mais de um. */
  function vaga(i: number): [number, number] {
    if (!i) { const c = cantinho(); return [c.x, c.z]; }
    const c = cantinho(true), quarto = m.onde() === 'quarto', dir = !$('#chama').className;
    if (m.onde() === 'quintal') return i === 1 ? [c.x, c.z] : [-1.4, 0.86];
    if (m.onde() === 'banho') return i === 1 ? [dir ? c.x : 0.33, dir ? c.z : 1.46] : i === 2 ? [-0.33, 1.46] : dir ? [0.33, 1.46] : [0, 1.86];
    if (i > 2) return [0.08, 1.12];
    return i === 1 && dir ? (quarto ? [0.74, 0.8] : [c.x, 0.36]) : i === 1 ? [0.6, 0.9] : [-0.52, 0.86];
  }
  /** De vez em quando inventa alguma coisa para fazer. */
  function inventa(a: Amiguinho, i: number): void {
    const p = a.f, r = Math.random();
    // o Príncipe tem repertório próprio, e de vez em quando conversa
    if (p instanceof PrincipeDeCasa && r > 0.35) { if (!(r > 0.8 && m.livre() && m.principe?.late(p.lulu, a.b.carinho < 25))) { if (r < 0.55) p.pose = p.pose === 'senta' ? 'pe' : 'senta'; p.apronta(); } return; }
    if (r < 0.3) p.pose = 'senta';
    else if (r < 0.42 && emCasa() && m.onde() !== 'quintal') a.vaiPara(a.pos.x + sorte(0.24), a.pos.z + sorte(0.16), () => p.agir('cheira'));
    else if (r < 0.54) { p.pose = 'pe'; p.agir('gira'); if (!i) som.fx('sopro', 0.18, 1.6); }
    else if (r < 0.66) { p.pose = 'pe'; p.agir(p.pato ? 'pula' : 'empina'); }
    else if (r < 0.78) { p.pose = 'pe'; p.agir('pula'); if (!i) som.pulo(); }
    else if (r < 0.88) { p.pose = 'pe'; p.agir('cheira'); }
    else p.pose = a.b.sono < 50 && emCasa() ? 'deita' : 'senta';
    if (Math.random() < 0.18) voz(0.3, p);
  }
  /** Som e tom de cada um. Os três últimos usam gravações que o jogo já tinha, mais agudas: vozinha de bebê. */
  const VOZES: Record<Pet, [string, number]> = { cachorrinho: ['../../bichos/auau', 1.25], gatinho: ['../../bichos/miau', 1.15], patinho: ['../../bichos/piu', 1], coelhinho: ['', 1], ursinho: ['leao', 1.7], porquinho: ['ronca', 1.7], macaquinho: ['cuic2', 1.3], principe: ['../../bichos/auau', 1.12] };
  function voz(vol = 0.7, quem = f): void {
    if (!quem) return;
    if (quem instanceof PrincipeDeCasa) { late(som, quem.lulu, e.mascote.lista.some((b) => b.tipo === 'principe' && b.carinho < 25) ? 'triste' : vol > 0.5 ? 'feliz' : 'curto', vol); return; }
    const [n, tom] = VOZES[quem.especie];
    quem.falar(0.4);
    quem.agir('late');
    if (n) som.fx(n, vol, tom + Math.random() * 0.1 + (1 - idade(e.mascote.lista.find((b) => b.tipo === quem.especie))) * 0.12); else if (vol > 0.5) som.cuic();
  }

  function passo(dt: number): void {
    const b = eu();
    t += dt;
    lado(dt);
    if (dono !== e.mascote) entrou();
    e.mascote.visto = Date.now();
    $('#lado').classList.toggle('some', !e.aprendeu);
    if (!b || !turma.lista.length) { caixa.visible = false; quer.className = ''; return; }
    for (const k of Object.keys(RITMO) as Cuidado[]) b[k] = Math.max(MINIMO, b[k] - RITMO[k] * dt * 0.35);
    const c = document.body.classList;
    const esconde = c.contains('jogando') || c.contains('comecando') || c.contains('na-loja') || c.contains('em-dupla') || (naVila() && c.contains('dentro'));
    if (esconde) { caixa.visible = false; quer.className = ''; turma.some(); return; }
    // cuidando de um, os outros esperam sentados mais para o lado
    turma.fica = cuidando || abriu > 0;
    for (const a of turma.lista) a.preso = cuidando && a.f === f;
    caixa.visible = turma.passo(dt, m.rumo(), cuidando ? (i) => (i ? [i > 2 ? 2.4 : i > 1 ? -1.75 : 1.75, -0.2] : [LUGAR.x, LUGAR.z]) : vaga, cuidando ? () => 0 : inventa, dormindo());
    if (!caixa.visible) { quer.className = ''; return; }
    if (cuidando && f) cuida(dt, b);
    for (const a of turma.lista) {
      const p = a.f, meu = a.b;
      p.humor = saudade > 0 && p === f ? 'saudade' : a.vel > 0.6 || p.vento > 0.3 || meu.carinho > 82 || p.noCarinho ? 'feliz' : meu.carinho < 25 ? 'saudade' : 'normal';
      p.idade = idade(meu);
      p.sujo = cuidando && p === f ? p.sujo : Math.max(0, (45 - meu.banho) / 60);
      if (p instanceof PrincipeDeCasa) p.coroa = e.principe.coroa;
      if (dormindo()) p.olhar.set(0, 0);
      p.raiz.scale.setScalar(p.raiz.scale.x + (tamanho(meu) - p.raiz.scale.x) * (1 - Math.exp(-dt * 2)));
      p.atualizar(dt, a.vel);
    }
    pedindo(dt, b);
  }
  /** Enquanto a criança cuida dele, ela chega para o lado e fica olhando. */
  function lado(dt: number): void {
    const quer = +(cuidando && m.onde() !== 'banho');
    if (!quer && abriu <= 0) return;
    abriu = quer ? abriu + (1 - abriu) * (1 - Math.exp(-dt * 3.5)) : abriu * Math.exp(-dt * 5);
    if (!quer && abriu < 0.004) abriu = 0;
    capi.raiz.position.x = -0.34 * abriu; capi.raiz.position.z = Math.max(-0.6, LUGAR.z - 1.6) * abriu; capi.raiz.rotation.y = 0.42 * abriu;
  }
  const dormindo = () => document.body.classList.contains('dormindo');

  /* ---------- pedidos ---------- */
  let calma = 14;
  let pedido: Cuidado | null = null;
  let saudade = 0;
  function pedindo(dt: number, b: Bichinho): void {
    if (cuidando || !f || !m.livre() || !emCasa()) { quer.className = ''; return; }
    const pp = m.principe?.papel, dele = pp && turma.lista.find((a) => a.f.especie === 'principe'); noPapel = !!dele && pp!.passo(dt, dele);
    if (noPapel) { const im = quer.querySelector('img')!; if (!im.src.endsWith('papel.webp')) { im.src = pp!.foto; pedido = null; } quer.className = 'on'; balao(dele!.f.cabeca()); return; }
    if (quer.querySelector('img')!.src.endsWith('papel.webp')) { quer.className = ''; pedido = null; calma = Math.max(calma, 12); quer.querySelector('img')!.src = figura.carinho; }
    calma -= dt;
    if (!pedido && calma < 0) {
      const pior = CUIDADOS.map(([k]) => k).sort((x, y) => b[x] - b[y])[0];
      if (b[pior] < 55) { pedido = pior; quer.querySelector('img')!.src = figura[pior]; voz(0.45); f!.agir('pula'); } else calma = 20;
    }
    if (pedido && b[pedido] > 60) { pedido = null; calma = 70; }
    quer.className = pedido ? 'on' : '';
    if (!pedido) return;
    balao(f!.cabeca());
  }
  /** O balãozinho fica em cima da cabeça de quem pede, sem sair da tela. */
  function balao(onde: THREE.Vector3): void {
    const q = onde.project(m.cam);
    const borda = ui.getBoundingClientRect().left;
    quer.style.translate = `calc(${Math.min(m.medida.l - 36, Math.max(36, ((q.x + 1) / 2) * m.medida.l)) - borda}px - 50%) calc(${((1 - q.y) / 2) * m.medida.a}px - 100%)`;
  }

  /* ---------- cuidar de perto ---------- */
  let cuidando = false;
  let faz: Cuidado | 'chega' | null = null;
  let ta = 0;
  let tinha = 0; // quanto já estava cheio quando o cuidado começou
  let limpa = 0;
  let agua = 0;
  const cena2 = new THREE.Group();
  const bolhas: { o: THREE.Mesh; p: THREE.Vector3 }[] = [];
  const LUGAR = v3(0.4, 0, 1.25);
  let abriu = 0; // quanto ela já se afastou para dar lugar a ele
  function abre(): void {
    if (cuidando || !f || !m.livre() || !emCasa()) { if (!emCasa()) m.aviso('Em casa você cuida dele!'); return; }
    m.fechaJanela();
    cuidando = true;
    LUGAR.z = m.onde() === 'quintal' ? 0.36 : 1.25;
    m.ocupa(true);
    faz = 'chega';
    ta = 0;
    pedido = null;
    calma = 60;
    quer.className = '';
    document.body.classList.add('cuidando');
    caixa.add(cena2);
    desenhaPainel();
    turma.lista[0].vaiPara(LUGAR.x, LUGAR.z, () => { faz = null; voz(); if (saudade > 0) { saudade = 0; eu()!.carinho = Math.max(60, eu()!.carinho); f!.agir('pula'); void m.fala('m_saudade', 'capi', true); m.coracoes(4); } });
    enquadra(0.9);
  }
  function enquadra(seg = 0): void {
    const { l, a } = m.medida;
    // cabem os dois: ela inteira atrás, ele na frente, acima dos botões
    const alto = Math.max((1.62 * a) / l, 4 * capi.tamanho - 1.45);
    const d = alto / 2 / Math.tan(THREE.MathUtils.degToRad(m.cam.fov / 2));
    m.olhaDe(v3(0, 0.215 * alto + d * 0.1, LUGAR.z + d), v3(0, 0.215 * alto, LUGAR.z), seg);
    m.cam.updateProjectionMatrix();
  }
  function fecha(): void {
    if (!cuidando) return;
    if (faz === 'sono') acorda();
    cuidando = false;
    m.ocupa(false);
    faz = null;
    limpaCena();
    document.body.classList.remove('cuidando');
    camada.className = '';
    camada.innerHTML = '';
    if (f) { f.molhado = 0; f.pose = 'pe'; }
    m.salva();
    m.volta(0.8);
  }
  const limpaCena = () => { cena2.clear(); bolhas.length = 0; agua = 0; camada.classList.remove('noite'); };
  function desenhaPainel(): void {
    const b = eu()!;
    camada.className = 'on';
    camada.innerHTML = `<div class="topo"><strong>${texto(b.nome)}</strong><span class="cresce"><i style="width:${idade(b) * 100}%"></i></span><button class="redondo troca" aria-label="Outros filhotinhos">${I.pata}</button><button class="redondo sai" aria-label="Voltar">${I.fechar}</button></div><div class="dica"></div>${b.tipo === 'principe' && m.principe ? `<button class="viagens"><img src="./principe/glasgow.webp" alt=""><span>Missões do Príncipe</span></button><button class="viagens pj-jogos"><img src="./jogos/pr_bolinha.webp" alt=""><span>Jogos do Príncipe</span></button>` : ''}<div class="botoes">${CUIDADOS.map(([k, n]) => `<button data-c="${k}"><img src="${figura[k]}" alt=""><span>${n}</span><u><i></i></u></button>`).join('')}</div>`;
    camada.querySelector<HTMLElement>('.sai')!.onclick = () => { som.toque(); fecha(); };
    camada.querySelector<HTMLElement>('.troca')!.onclick = () => { som.toque(); fecha(); loja(); };
    camada.querySelector<HTMLElement>('.viagens:not(.pj-jogos)')?.addEventListener('click', () => { som.toque(); fecha(); m.principe!.missoes(); });
    camada.querySelector<HTMLElement>('.pj-jogos')?.addEventListener('click', () => { som.toque(); fecha(); m.principe!.jogos(); });
    camada.querySelectorAll<HTMLElement>('[data-c]').forEach((x) => { x.onclick = () => { som.toque(); comeca(x.dataset.c as Cuidado); }; });
    medidores();
  }
  function medidores(): void {
    const b = eu()!;
    camada.querySelectorAll<HTMLElement>('[data-c]').forEach((x) => { x.querySelector<HTMLElement>('u i')!.style.width = `${b[x.dataset.c as Cuidado]}%`; x.classList.toggle('pede', b[x.dataset.c as Cuidado] < 45); x.classList.toggle('foi', faz === x.dataset.c); });
  }
  const dica = (s: string) => { const d = camada.querySelector<HTMLElement>('.dica'); if (d) { if (s) d.textContent = s; d.classList.toggle('on', !!s); } };

  function comeca(k: Cuidado): void {
    if (!f || (faz && faz !== 'carinho' && faz !== 'sono')) return;
    const b = eu()!;
    if (faz === 'sono') { acorda(); if (k === 'sono') return; }
    if (k === 'fome' && b.fome > 96) { f.agir('sacode'); m.aviso('Barriguinha cheia!'); return; }
    if (k === 'sono' && b.sono > 96) { f.agir('pula'); som.pulo(); m.aviso('Sem soninho agora!'); return; }
    limpaCena();
    faz = k;
    ta = 0;
    tinha = b[k];
    if (k === 'fome') {
      const p = prato(b.tipo);
      p.position.set(LUGAR.x + 0.02, 0, LUGAR.z + 0.43 * tamanho() / 0.4 + 0.08); if (b.tipo === 'principe') { p.scale.setScalar(tamanho() / 0.5); p.position.set(LUGAR.x + 0.092 * tamanho(), 0, LUGAR.z + 0.86 * tamanho()); }
      p.userData.y = 0;
      cena2.add(p);
      som.fx('cesta', 0.5, 1.3);
      f.agir('pula');
    } else if (k === 'carinho') dica('Passe o dedo nele!');
    else if (k === 'banho') { dica('Esfregue para fazer espuma'); limpa = 0; f.molhado = 1; som.agua(); }
    else { f.pose = 'deita'; camada.classList.add('noite'); const o = caminha(b.tipo); o.scale.setScalar((0.88 * tamanho()) / 0.4); o.position.set(LUGAR.x, 0, LUGAR.z + 0.02); cena2.add(o); som.sino(392); dica('Shhh...'); }
    medidores();
  }
  function termina(k: Cuidado): void {
    const b = eu()!;
    const antes = idade(b);
    faz = null;
    dica('');
    b[k] = 100;
    // já estava cheio? vale a brincadeira, mas não conta de novo
    if (tinha > 90) { voz(0.5); f!.agir('pula'); coracoes(4); medidores(); return; }
    b.xp += 1;
    som.festa();
    voz(0.6);
    f!.agir('pula');
    coracoes(6);
    m.alegra(4);
    m.premio(2);
    if (Math.floor(antes * 3) !== Math.floor(idade(b) * 3)) { m.aviso(`${b.nome} cresceu um pouquinho!`); enquadra(1); }
    // cuidou de tudo no mesmo dia: umas moedinhas
    const dia = new Date().toLocaleDateString('pt-BR');
    if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
    if (!e.hoje.feitos.includes(`pet_${k}`)) { e.hoje.feitos.push(`pet_${k}`); if (CUIDADOS.every(([c]) => e.hoje.feitos.includes(`pet_${c}`))) { m.premio(4, paga(e, 'pet'), 'pet'); m.aviso('Cuidou de tudo hoje!'); } }
    const c = camada.querySelector<HTMLElement>('.cresce i');
    if (c) c.style.width = `${idade(b) * 100}%`;
    medidores();
    m.salva();
  }
  function acorda(): void { faz = null; f!.pose = 'pe'; f!.agir('sacode'); limpaCena(); dica(''); medidores(); }
  const coracoes = (n: number, q = f!) => { for (let i = 0; i < n; i++) m.solta('coracao', q.raiz.position.clone().add(v3(sorte(0.5), 0.9 + Math.random() * 0.7, 0.6).multiplyScalar(q.raiz.scale.y)), 0.085 * q.raiz.scale.y, v3(sorte(0.35), 0.5 + Math.random() * 0.35, 0), 1.1); };

  function cuida(dt: number, b: Bichinho): void {
    ta += dt;
    const p = f!;
    if (faz === 'fome') {
      if (ta > 0.6 && ta - dt <= 0.6) p.comer(3.2);
      if (ta > 0.6 && Math.floor(ta / 0.45) !== Math.floor((ta - dt) / 0.45) && ta < 3.8) { som.fx(['coelhinho', 'porquinho', 'macaquinho'].includes(b.tipo) ? 'croc2' : 'croc1', 0.28, 1.2 + Math.random() * 0.3); m.solta('migalha', v3(LUGAR.x + sorte(0.1), 0.12, LUGAR.z + 0.4), 0.014, v3(sorte(0.5), 0.6, 0.2), 0.6, 3); }
      const g = cena2.children[0]?.userData.comida as THREE.Object3D | undefined;
      if (g) g.scale.setScalar(Math.max(0.02, 1 - Math.max(0, ta - 0.8) / 3));
      if (ta > 4) { limpaCena(); termina('fome'); if (b.tipo === 'principe') m.principe?.papel?.comeu(); }
    } else if (faz === 'banho') {
      for (const x of bolhas) x.o.position.copy(x.p).multiplyScalar(p.raiz.scale.y / 0.4).add(p.raiz.position);
      if (agua > 0) {
        agua += dt;
        if (Math.random() < dt * 60) m.solta('agua', v3(LUGAR.x + sorte(0.5), 0.95, LUGAR.z + sorte(0.35)), 0.022, v3(0, -1.6, 0), 0.55, 1);
        if (bolhas.length && Math.random() < dt * 24) cena2.remove(bolhas.pop()!.o);
        if (agua > 2.4) { agua = 0; limpaCena(); p.agir('sacode'); som.fx('mato1', 0.35, 1.4); for (let i = 0; i < 16; i++) m.solta('agua', v3(LUGAR.x + sorte(0.4), 0.4, LUGAR.z), 0.02, v3(sorte(2.4), 1 + Math.random(), sorte(1.4)), 0.7, 4); p.molhado = 0; p.sujo = 0; ta = 0; termina('banho'); }
      }
    } else if (faz === 'sono') {
      b.sono = Math.min(100, b.sono + dt * 13);
      if (Math.floor(ta / 2.2) !== Math.floor((ta - dt) / 2.2)) { som.sino([392, 330, 294, 262][Math.floor(ta / 2.2) % 4]); medidores(); }
      if (b.sono >= 100 && ta > 5) { acorda(); termina('sono'); }
    }
  }
  /* carinho e espuma com o dedo */
  const raio = new THREE.Raycaster();
  let [baixo, ax, ay, som0] = [false, 0, 0, 0];
  const toca = (ev: PointerEvent) => { raio.setFromCamera(new THREE.Vector2((ev.clientX / m.medida.l) * 2 - 1, 1 - (ev.clientY / m.medida.a) * 2), m.cam); return acerta(raio.ray, 1); };
  camada.onpointerdown = (ev) => {
    if ((ev.target as HTMLElement).closest('button') || !f) return;
    [baixo, ax, ay] = [true, ev.clientX, ev.clientY];
    if (toca(ev) && (!faz || (faz === 'carinho' && tinha > 90))) { faz = 'carinho'; tinha = eu()!.carinho; medidores(); }
    if (toca(ev) && faz === 'carinho') { f.acariciar(); som.cuic(); coracoes(1); }
  };
  camada.onpointerup = camada.onpointercancel = () => { baixo = false; };
  camada.onpointermove = (ev) => {
    if (!baixo || !f) return;
    const d = Math.hypot(ev.clientX - ax, ev.clientY - ay);
    [ax, ay] = [ev.clientX, ev.clientY];
    if (!toca(ev)) return;
    const b = eu()!;
    if (faz === 'carinho') {
      f.acariciar();
      b.carinho = Math.min(100, b.carinho + d * 0.045);
      if (t - som0 > 0.55) { som0 = t; coracoes(1); som.fx(f.especie === 'gatinho' ? '../../bichos/ronrom' : 'esponja', f.especie === 'gatinho' ? 0.6 : 0.2, 1.3); medidores(); }
      if (b.carinho >= 100 && tinha <= 90) { baixo = false; termina('carinho'); }
    } else if (faz === 'banho' && !agua) {
      limpa += d / 1500;
      if (bolhas.length < 34 && d > 2 && Math.random() < 0.5) espuma();
      if (t - som0 > 0.35) { som0 = t; som.esfrega(); if (Math.random() < 0.6) som.bolha(); }
      if (limpa >= 1) { agua = 0.01; dica('Agora a chuvinha!'); som.mergulho(); }
    }
  };
  function espuma(): void {
    const o = new THREE.Mesh(BOLHA, ESPUMA);
    const alto = Math.random();
    const r = Math.random() * 6.28;
    o.scale.setScalar(0.028 + Math.random() * 0.034);
    const p = f!.pato ? v3(Math.cos(r) * 0.13, 0.12 + alto * 0.32, Math.sin(r) * 0.13) : v3(Math.cos(r) * 0.13, 0.12 + alto * 0.34, alto > 0.5 ? 0.06 + Math.sin(r) * 0.13 : -0.06 + Math.sin(r) * 0.17);
    cena2.add(o);
    bolhas.push({ o, p });
  }
  function acerta(r: THREE.Ray, folga = 1, q = f): boolean {
    if (!q || !caixa.visible) return false;
    const s = q.raiz.scale.y;
    return r.intersectsBox(new THREE.Box3().setFromCenterAndSize(q.raiz.position.clone().add(v3(0, 0.62 * s, 0)), v3(1.15, 1.5, 1.3).multiplyScalar(s * folga)));
  }

  /* ---------- a lojinha ---------- */
  function loja(): void {
    const j = $('#janela'), max = cabem(m.forca(), ''), vao = quemVai(e.mascote, max, m.forca() > 0).map((b) => b.tipo), varios = e.mascote.lista.length > 1;
    // os que já são dela vêm primeiro
    const tem = (p: (typeof PETS)[number]) => e.mascote.lista.some((b) => b.tipo === p.tipo), todos = [...(tem(PRINCIPE) ? [PRINCIPE] : []), ...PETS.filter(tem), ...PETS.filter((p) => !tem(p))];
    j.className = 'on';
    j.innerHTML = `<div class="cartao filhotes"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${e.mascote.lista.length ? 'Seus filhotinhos' : 'Escolha um filhotinho'}</h2>${varios ? `<p class="leva">Até ${max} passeiam com você!</p>` : ''}${varios && tem(PRINCIPE) ? `<button class="pt-so${e.mascote.so ? ' on' : ''}" id="pt-so" aria-pressed="${e.mascote.so}"><img src="./bichos/principe.webp" alt=""><span><strong>Só o Príncipe</strong><small>${e.mascote.so ? 'Os outros estão em casa' : 'Esconder os outros bichinhos'}</small></span><i></i></button>` : ''}<div class="folha">${todos.map((p) => {
      const i = e.mascote.lista.findIndex((b) => b.tipo === p.tipo), com = i === e.mascote.com, vai = vao.includes(p.tipo);
      const caro = i < 0 && e.moedas < p.preco;
      return `<div class="bicho"><button data-t="${p.tipo}" class="${i >= 0 ? 'tem' : caro ? 'caro' : 'falta'}"><img src="./bichos/${p.tipo}.webp" alt=""><strong>${i >= 0 ? texto(e.mascote.lista[i].nome) : p.nome}</strong><span>${i < 0 ? `${I.moeda}${p.preco}` : com ? 'Está com você' : 'Brincar com ele'}</span></button>${i >= 0 && varios ? `<button class="junto ${vai ? 'vai' : ''}" data-j="${p.tipo}" aria-pressed="${vai}" ${com || p.tipo === 'principe' ? 'disabled' : ''}>${I.pata}<span>${vai ? 'Vai junto' : 'Levar junto'}</span></button>` : ''}</div>`;
    }).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    const so = j.querySelector<HTMLElement>('#pt-so');
    if (so) so.onclick = () => { som.toque(); soEle(!e.mascote.so); m.salva(); loja(); void busca().catch(() => m.aviso('A internet falhou. Tente de novo!')); };
    j.querySelectorAll<HTMLElement>('[data-t]').forEach((x) => {
      x.onclick = () => {
        const p = todos.find((q) => q.tipo === x.dataset.t)!;
        const i = e.mascote.lista.findIndex((b) => b.tipo === p.tipo);
        if (i >= 0) { som.cuic(); if (p.tipo !== 'principe') soEle(false); e.mascote.com = i; leva(p.tipo, true, max); m.salva(); m.fechaJanela(); void busca().catch(() => m.aviso('A internet falhou. Tente de novo!')); return; }
        if (e.moedas < p.preco) { som.nao(); x.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: 0 }], 220); m.aviso(`Faltam ${p.preco - e.moedas} moedas. Ajude um amigo para ganhar!`); return; }
        som.cuic();
        if (e.moedas - p.preco < LANCHE && m.poupa(() => batiza(p))) return;
        batiza(p);
      };
    });
    j.querySelectorAll<HTMLElement>('[data-j]').forEach((x) => {
      x.onclick = () => {
        const t = x.dataset.j as Pet, vai = !vao.includes(t); soEle(false); const sai = leva(t, vai, max);
        som.toque();
        if (sai) m.aviso(`Cabem ${max} passeando. ${sai} espera em casa!`);
        m.salva();
        const alto = j.querySelector('.cartao')!.scrollTop;
        loja();
        j.querySelector('.cartao')!.scrollTop = alto;
        void busca().then(() => { const a = turma.lista.find((q) => q.f.especie === t); if (vai && a) voz(0.4, a.f); }).catch(() => m.aviso('A internet falhou. Tente de novo!'));
      };
    });
  }
  /** Só o Príncipe com ela, ou a turma toda de volta: a lista de quem passeia fica guardada. */
  function soEle(sim: boolean): void {
    const c = e.mascote; if (c.so === sim) return;
    if (sim) { const eu = c.lista[c.com]?.tipo; if (eu && eu !== 'principe') c.junto = [eu, ...c.junto.filter((x) => x !== eu)].slice(0, FILA); c.com = c.lista.findIndex((b) => b.tipo === 'principe'); }
    c.so = sim;
  }
  /** Põe ou tira da fila. Se não cabe, o mais antigo (menos o que está com ela) fica em casa: devolve o nome dele. */
  function leva(t: Pet, vai: boolean, max: number): string {
    if (e.mascote.so) return '';
    const c = e.mascote, eu = c.lista[c.com]?.tipo, cabia = quemVai(c, max, m.forca() > 0).map((b) => b.tipo).filter((x) => x !== 'principe'), livres = max - +(eu !== 'principe');
    c.junto = cabia.filter((x) => x !== t && x !== eu);
    if (vai && t !== eu && t !== 'principe') c.junto.push(t);
    let sai = '';
    if (c.junto.length > livres) sai = c.lista.find((b) => b.tipo === c.junto[0])!.nome, c.junto.shift();
    if (eu && eu !== 'principe') c.junto.unshift(eu);
    c.junto = c.junto.slice(0, FILA);
    return sai;
  }
  function batiza(p: (typeof PETS)[number]): void {
    const j = $('#janela');
    j.innerHTML = `<div class="cartao filhotes"><button class="redondo fechar" aria-label="Voltar">${I.volta}</button><form><h2>Qual vai ser o nome?</h2><img class="grande" src="./bichos/${p.tipo}.webp" alt=""><input maxlength="12" autocomplete="off" aria-label="Nome do filhotinho" placeholder="${p.nomes[0]}"><div class="nomes">${p.nomes.map((n) => `<button type="button">${n}</button>`).join('')}</div><button class="acao verde" type="submit"><span>Levar por</span>${I.moeda}<span>${p.preco}</span></button></form><p class="menor">“O justo cuida bem dos seus animais.”<br>Provérbios 12:10</p></div>`;
    const campo = j.querySelector('input')!;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); loja(); };
    j.querySelectorAll<HTMLElement>('.nomes button').forEach((b) => { b.onclick = () => { som.toque(); campo.value = b.textContent!; }; });
    j.querySelector('form')!.onsubmit = (ev) => {
      ev.preventDefault();
      if (e.moedas < p.preco || e.mascote.lista.some((b) => b.tipo === p.tipo)) return;
      e.moedas -= p.preco;
      e.mascote.lista.push({ tipo: p.tipo, nome: nomeLimpo(campo.value, 12) || p.nomes[0], fome: 50, banho: 70, carinho: 60, sono: 80, xp: 0 });
      e.mascote.com = e.mascote.lista.length - 1;
      leva(p.tipo, true, cabem(m.forca(), ''));
      m.salva(); m.pinta(); m.fechaJanela();
      som.festa(); som.moeda();
      void busca().then(() => { void m.fala('m_adota', 'capi'); m.coracoes(6); calma = 9; }).catch(() => m.aviso('A internet falhou. Tente de novo!'));
    };
  }


  return {
    passo, loja, abre, fecha, comeca, enquadra,
    get cuidando() { return cuidando; },
    get bicho() { return f; },
    /** Some enquanto uma história está no palco. */
    some(): void { caixa.visible = false; quer.className = ''; },
    /** Ela trocou de cômodo: ele vem correndo atrás. */
    mudou(): void { chama = false; if (cuidando) fecha(); abriu = 0; turma.chega(); if (eu()) void busca().catch(() => 0); },
    toca(r: THREE.Ray): boolean {
      const a = turma.lista.find((x) => acerta(r, 1, x.f));
      if (!a) return false;
      a.quieto = Math.max(a.quieto, 1); a.f.acariciar();
      if (!turma.noCarro) { if (a.f.pose === 'deita') a.f.pose = 'senta'; a.f.agir('pula'); }
      if (a.f.especie === 'principe' && emCasa() && m.principe?.papel?.quer && m.livre()) { m.principe.papel.abre(); return true; }
      if (a.f === f && emCasa()) { som.cuic(); abre(); return true; }
      // tocou no Príncipe em casa: é dele que a criança vai cuidar agora
      if (a.f.especie === 'principe' && emCasa()) { som.cuic(); const c = e.mascote; c.com = c.lista.findIndex((b) => b.tipo === 'principe'); leva('principe', true, cabem(m.forca(), '')); m.salva(); chama = true; void busca().catch(() => 0); return true; }
      voz(0.45, a.f); coracoes(3, a.f);
      return true;
    },
    /** Os que estão passeando com ela agora (para os testes). */
    get turma() { return turma; },
  };
}
const BOLHA = new THREE.SphereGeometry(1, 16, 12);
const ESPUMA = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, clearcoat: 0.6, emissive: 0xffffff, emissiveIntensity: 0.16 });
/** Tigelinha com a comida de cada um. */
/** Caminha redonda e fofa: a borda gordinha e a almofada no meio. */
export function caminha(tipo: Pet): THREE.Group {
  const g = new THREE.Group();
  const cor = { cachorrinho: 0x8fb8e8, gatinho: 0xf2a7b8, coelhinho: 0xb9a4e6, patinho: 0x9ad0b0, ursinho: 0xa9d18e, porquinho: 0xc7b6ef, macaquinho: 0xf5c987, principe: 0x8a5cc4 }[tipo];
  const borda = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.085, 24, 64, 5.1), new THREE.MeshStandardMaterial({ color: cor, roughness: 1 }));
  borda.rotation.set(-Math.PI / 2, 0, Math.PI * 1.5 + (Math.PI * 2 - 5.1) / 2);
  borda.position.y = 0.075;
  borda.scale.z = 1.25;
  const meio = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 20), new THREE.MeshStandardMaterial({ color: 0xfff1dc, roughness: 1 }));
  meio.scale.set(1.02, 0.16, 1.02);
  meio.position.y = 0.025;
  for (const l of [1, -1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), borda.material); p.position.set(Math.sin((Math.PI * 2 - 5.1) / 2) * 0.33 * l, 0.075, Math.cos((Math.PI * 2 - 5.1) / 2) * 0.33); p.scale.y = 1.25; g.add(p); }
  g.add(borda, meio);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
}
export function prato(tipo: Pet): THREE.Group {
  const g = new THREE.Group();
  const comida = new THREE.Group();
  const cor = { cachorrinho: 0xe8505b, gatinho: 0x3f9fe0, coelhinho: 0xff8fb0, patinho: 0x59b7f0, ursinho: 0x55b066, porquinho: 0x8f7fe6, macaquinho: 0xf2a02c, principe: 0x7a4fc0 }[tipo];
  g.add(malha(new THREE.LatheGeometry([[0, 0.012], [0.105, 0.012], [0.125, 0.0], [0.14, 0.01], [0.118, 0.075], [0.104, 0.078], [0.092, 0.03], [0, 0.026]].map(([x, y]) => new THREE.Vector2(x, y)), 40), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.35, side: THREE.DoubleSide })));
  if (tipo === 'coelhinho') { const c = modelo('c_cenoura', 0.2); c.rotation.z = 1.2; c.position.set(-0.02, 0.08, 0); const a = modelo('c_alface', 0.15, 0.03, 0.03, -0.02); comida.add(c, a); }
  else if (tipo === 'macaquinho') { const c = modelo('c_banana', 0.21); c.position.set(0, 0.07, 0); comida.add(c); }
  else if (tipo === 'porquinho') { const c = modelo('c_maca', 0.13, -0.045, 0.045, 0.01), l = modelo('c_melancia', 0.13, 0.05, 0.05, -0.01); comida.add(c, l); }
  else {
    const mat = liso({ cachorrinho: 0xa9622f, gatinho: 0xd98a4a, patinho: 0xffd24a, ursinho: 0xe8a63a, principe: 0xa9622f }[tipo], 0.8);
    for (let i = 0; i < 26; i++) { const r = Math.sqrt((i + 0.5) / 26) * 0.088; const a = i * 2.4; const o = malha(new THREE.SphereGeometry(tipo === 'patinho' ? 0.014 : 0.019, 10, 8), mat, Math.cos(a) * r, 0.052 + (0.088 - r) * 0.42, Math.sin(a) * r); o.scale.y = 0.75; comida.add(o); }
  }
  g.add(comida);
  // a tigela do Príncipe fica em cima de um banquinho redondo, na altura da boca dele
  if (tipo === 'principe') {
    for (const o of g.children) o.position.y += 0.21;
    const roxo = liso(0x5b3796, 0.55), ouro = new THREE.MeshStandardMaterial({ color: 0xe9b63c, roughness: 0.32, metalness: 0.55 });
    g.add(malha(new THREE.LatheGeometry([[0, 0], [0.135, 0], [0.138, 0.03], [0.095, 0.06], [0.082, 0.11], [0.095, 0.165], [0.135, 0.19], [0.135, 0.212], [0, 0.212]].map(([x, y]) => new THREE.Vector2(x, y)), 40), roxo));
    for (const [r, y] of [[0.136, 0.02], [0.135, 0.2]]) { const q = malha(new THREE.TorusGeometry(r, 0.0085, 10, 44), ouro, 0, y, 0); q.rotation.x = Math.PI / 2; g.add(q); }
  }
  g.userData.comida = comida;
  return g;
}
