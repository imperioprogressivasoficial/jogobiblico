/** O filhotinho de estimação: escolher, dar nome, cuidar e deixar ele seguir a capibara pelos cômodos. */
import { nomeLimpo, seguro as texto } from './texto';
import * as THREE from 'three';
import { modelo } from './cenarios';
import { MINIMO, type Bichinho } from './canil';
import { paga } from './dinheiro';
import { Filhote, type Pet } from './filhote';
import { I } from './icones';
import { $, liso, malha, sorte, v3, type Mesa } from './palco';

type Cuidado = 'fome' | 'banho' | 'carinho' | 'sono';
const PETS: { tipo: Pet; nome: string; preco: number; nomes: string[] }[] = [
  { tipo: 'cachorrinho', nome: 'Cachorrinho', preco: 150, nomes: ['Caramelo', 'Bolinha', 'Biscoito'] },
  { tipo: 'gatinho', nome: 'Gatinho', preco: 150, nomes: ['Mingau', 'Nuvem', 'Miudinho'] },
  { tipo: 'patinho', nome: 'Patinho', preco: 150, nomes: ['Quico', 'Pingo', 'Solzinho'] },
  { tipo: 'coelhinho', nome: 'Coelhinho', preco: 150, nomes: ['Algodão', 'Floquinho', 'Fofinho'] },
];
const CUIDADOS: [Cuidado, string][] = [['fome', 'Comida'], ['carinho', 'Carinho'], ['banho', 'Banho'], ['sono', 'Dormir']];
/** Quanto cada vontade cai por segundo: bem devagar. */
const RITMO: Record<Cuidado, number> = { fome: 0.11, banho: 0.06, carinho: 0.13, sono: 0.07 };
const CRESCE = 36;

export function mascote(m: Mesa) {
  const { e, som, cena, capi } = m;
  const figura: Record<Cuidado, string> = { fome: m.arte('fome'), carinho: m.arte('abraco'), banho: m.arte('m_limpa'), sono: m.arte('sono') };
  const eu = () => e.mascote.lista[e.mascote.com] as Bichinho | undefined;
  const ui = $('#ui');
  $('#lado').insertAdjacentHTML('beforeend', '<button class="redondo" id="b-pet" aria-label="Filhotinho"><img alt=""><i></i></button>');
  ui.insertAdjacentHTML('beforeend', '<button id="quer-pet" aria-label="O filhotinho quer alguma coisa"><img alt=""></button><div id="cuida"></div>');
  const camada = $('#cuida');
  const quer = $('#quer-pet');
  let f: Filhote | null = null;
  let vindo: Pet | null = null;
  let chama = false; // tocaram no botão antes de ele chegar
  const caixa = new THREE.Group();
  caixa.visible = false;
  cena.add(caixa);
  let t = 0;

  /* ---------- quem está com ela ---------- */
  async function busca(): Promise<void> {
    const b = eu();
    botao();
    if (!b) { caixa.clear(); f = null; return; }
    if (f?.especie === b.tipo || vindo === b.tipo) return;
    vindo = b.tipo;
    let novo: Filhote;
    try { novo = await new Filhote(b.tipo).carregar(m.leve()); } catch (x) { vindo = null; throw x; }
    if (vindo !== b.tipo) return;
    vindo = null;
    novo.poeColeira();
    caixa.clear();
    caixa.add(novo.raiz);
    f = novo;
    chega();
    if (chama) { chama = false; abre(); }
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
  quer.onclick = () => { som.toque(); abre(); };

  /* ---------- jeito de andar pelo cômodo ---------- */
  const pos = v3(-1.02, 0, 0.3);
  const alvo = v3(-1.02, 0, 0.3);
  let giro = 0.3;
  let vel = 0;
  let mudar = 3;
  let olhaCrianca = 0;
  let depois: (() => void) | null = null;
  const naVila = () => m.onde() === 'vila';
  const tamanho = () => { const b = eu(); return (0.4 + 0.13 * idade(b)) * (naVila() ? 0.6 : 1); };
  const idade = (b?: Bichinho) => Math.min(1, (b?.xp ?? 0) / CRESCE);
  /** Onde ele fica: ao lado dela, sem ocupar o lugar do presente da festa nem de quem veio pedir ajuda. */
  function cantinho(outro = false): THREE.Vector3 {
    const [esq, dir] = [!cena.getObjectByName('presente'), !$('#chama').className];
    // no quintal tem a turma dos lados e o laguinho na frente
    if (m.onde() === 'quintal') return v3(outro ? 0.68 : -0.68, 0, 0.76);
    const z = 0.3 + sorte(0.12);
    const [noDir, quarto] = [outro ? dir : !esq, m.onde() === 'quarto'];
    // no quarto a cama fica à direita: ele senta na frente dela
    return !esq && !dir ? v3(-0.9, 0, 0.95) : noDir ? v3(quarto ? 0.88 : 1.02, 0, quarto ? 0.46 : z) : v3(-1.02, 0, z);
  }
  /** Entra correndo atrás dela quando ela troca de cômodo. */
  function chega(): void {
    if (!f) return;
    const v = naVila();
    pos.set(capi.raiz.position.x - (v ? 0.7 : 2.4), 0, capi.raiz.position.z + (v ? 0.3 : 0.45));
    trilha.length = 0;
    alvo.copy(cantinho());
    f.pose = 'pe';
    mudar = 2.4;
    depois = null;
    f.raiz.scale.setScalar(tamanho());
  }
  /** Vai até um ponto; ao chegar faz `ao`. */
  const vaiPara = (x: number, z: number, ao?: () => void) => { alvo.set(x, 0, z); depois = ao ?? null; if (f) f.pose = 'pe'; };
  /** De vez em quando inventa alguma coisa para fazer. */
  function inventa(): void {
    const b = eu()!;
    const p = f!;
    const r = Math.random();
    mudar = 4 + Math.random() * 4;
    if (r < 0.28) { const c = cantinho(pos.x < 0); vaiPara(c.x, c.z, () => { p.pose = 'senta'; }); }
    else if (r < 0.42) { const c = cantinho(pos.x > 0); vaiPara(c.x + sorte(0.2), c.z, () => p.agir('cheira')); }
    else if (r < 0.54) { p.pose = 'pe'; p.agir('gira'); som.fx('sopro', 0.18, 1.6); }
    else if (r < 0.66) { p.pose = 'pe'; p.agir(p.pato ? 'pula' : 'empina'); }
    else if (r < 0.78) { p.pose = 'pe'; p.agir('pula'); som.pulo(); }
    else if (r < 0.9) p.pose = 'senta';
    else p.pose = b.sono < 50 ? 'deita' : 'senta';
    if (Math.random() < 0.22) voz(0.35);
  }
  const VOZES: Record<Pet, [string, number]> = { cachorrinho: ['auau', 1.25], gatinho: ['miau', 1.15], patinho: ['piu', 1], coelhinho: ['', 1] };
  function voz(vol = 0.7): void {
    if (!f) return;
    const [n, tom] = VOZES[f.especie];
    f.falar(0.4);
    f.agir('late');
    if (n) som.fx(`../../bichos/${n}`, vol, tom + Math.random() * 0.1 + (1 - idade(eu())) * 0.12); else som.cuic();
  }

  const trilha: THREE.Vector3[] = [];
  function move(dt: number, para: THREE.Vector3, corre: number): void {
    const dx = para.x - pos.x;
    const dz = para.z - pos.z;
    const d = Math.hypot(dx, dz);
    const quer = d < 0.03 ? 0 : Math.min(corre, d * 3.2 + 0.12);
    vel += (quer - vel) * (1 - Math.exp(-dt * 9));
    let g = giro;
    if (d > 0.03) { const a = Math.min(1, (vel * dt) / d); pos.x += dx * a; pos.z += dz * a; g = Math.atan2(dx, dz); }
    else if (depois) { const x = depois; depois = null; x(); }
    if (d < 0.12) g = cuidando ? 0.1 : THREE.MathUtils.clamp(-pos.x * 0.45, -0.6, 0.6) + olhaCrianca;
    giro += Math.atan2(Math.sin(g - giro), Math.cos(g - giro)) * (1 - Math.exp(-dt * 8));
  }

  function passo(dt: number): void {
    const b = eu();
    t += dt;
    lado(dt);
    if (dono !== e.mascote) entrou();
    e.mascote.visto = Date.now();
    $('#lado').classList.toggle('some', !e.aprendeu);
    if (!b || !f) { caixa.visible = false; quer.className = ''; return; }
    for (const k of Object.keys(RITMO) as Cuidado[]) b[k] = Math.max(MINIMO, b[k] - RITMO[k] * dt * 0.35);
    const esconde = document.body.classList.contains('jogando') || document.body.classList.contains('comecando') || document.body.classList.contains('na-loja') || document.body.classList.contains('em-dupla') || (naVila() && (capi.assento.y > 0 || document.body.classList.contains('dentro'))) || !['cozinha', 'banho', 'quarto', 'quintal', 'vila'].includes(m.onde());
    caixa.visible = !esconde;
    if (esconde) { quer.className = ''; trilha.length = 0; pos.copy(capi.raiz.position).x -= 0.4; return; }
    if (cuidando) cuida(dt, b);
    else if (naVila()) {
      // vai atrás dela pelo mesmo caminho, a três passinhos
      const c = capi.raiz.position;
      if (!trilha.length || trilha[trilha.length - 1].distanceTo(c) > 0.07) trilha.push(c.clone());
      while (trilha.length > 7) trilha.shift();
      f.pose = 'pe';
      if (pos.distanceTo(c) > 3) pos.set(c.x - 0.5, c.y, c.z);
      const p = trilha[0];
      if (Math.hypot(p.x - pos.x, p.z - pos.z) > 0.05 && Math.hypot(c.x - pos.x, c.z - pos.z) > 0.42) move(dt, p, 2.6); else vel += (0 - vel) * (1 - Math.exp(-dt * 9));
      pos.y = c.y;
    } else {
      pos.y = 0;
      if (dormindo()) { if (f.pose !== 'deita' && !depois) { const c = cantinho(); vaiPara(c.x, c.z, () => { f!.pose = 'deita'; }); } }
      else if ((mudar -= dt) < 0 && !f.agindo) inventa();
      move(dt, alvo, 1.7);
    }
    f.humor = saudade > 0 ? 'saudade' : b.carinho > 82 || f.noCarinho ? 'feliz' : b.carinho < 25 ? 'saudade' : 'normal';
    f.idade = idade(b);
    f.sujo = cuidando ? f.sujo : Math.max(0, (45 - b.banho) / 60);
    f.olhar.set(Math.sin(t * 0.6) * 0.35, dormindo() ? 0 : 0.25);
    const s = f.raiz.scale.x + (tamanho() - f.raiz.scale.x) * (1 - Math.exp(-dt * 2));
    f.raiz.scale.setScalar(s);
    f.raiz.position.copy(pos);
    f.raiz.rotation.y = giro;
    f.atualizar(dt, vel);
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
    if (cuidando || !m.livre() || naVila()) { quer.className = ''; return; }
    calma -= dt;
    if (!pedido && calma < 0) {
      const pior = CUIDADOS.map(([k]) => k).sort((x, y) => b[x] - b[y])[0];
      if (b[pior] < 55) { pedido = pior; quer.querySelector('img')!.src = figura[pior]; voz(0.45); f!.agir('pula'); } else calma = 20;
    }
    if (pedido && b[pedido] > 60) { pedido = null; calma = 70; }
    quer.className = pedido ? 'on' : '';
    if (!pedido) return;
    const q = f!.cabeca().project(m.cam);
    const borda = ui.getBoundingClientRect().left;
    quer.style.translate = `calc(${((q.x + 1) / 2) * m.medida.l - borda}px - 50%) calc(${((1 - q.y) / 2) * m.medida.a}px - 100%)`;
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
    if (cuidando || !f || !m.livre() || naVila()) { if (naVila()) m.aviso('Em casa você cuida dele!'); return; }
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
    vaiPara(LUGAR.x, LUGAR.z, () => { faz = null; voz(); if (saudade > 0) { saudade = 0; eu()!.carinho = Math.max(60, eu()!.carinho); f!.agir('pula'); void m.fala('m_saudade', 'capi', true); m.coracoes(4); } });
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
    mudar = 3;
    const c = cantinho();
    vaiPara(c.x, c.z);
    m.salva();
    m.volta(0.8);
  }
  const limpaCena = () => { cena2.clear(); bolhas.length = 0; agua = 0; camada.classList.remove('noite'); };
  function desenhaPainel(): void {
    const b = eu()!;
    camada.className = 'on';
    camada.innerHTML = `<div class="topo"><strong>${texto(b.nome)}</strong><span class="cresce"><i style="width:${idade(b) * 100}%"></i></span><button class="redondo troca" aria-label="Outros filhotinhos">${I.pata}</button><button class="redondo sai" aria-label="Voltar">${I.fechar}</button></div><div class="dica"></div><div class="botoes">${CUIDADOS.map(([k, n]) => `<button data-c="${k}"><img src="${figura[k]}" alt=""><span>${n}</span><u><i></i></u></button>`).join('')}</div>`;
    camada.querySelector<HTMLElement>('.sai')!.onclick = () => { som.toque(); fecha(); };
    camada.querySelector<HTMLElement>('.troca')!.onclick = () => { som.toque(); fecha(); loja(); };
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
      p.position.set(LUGAR.x + 0.02, 0, LUGAR.z + 0.43 * tamanho() / 0.4 + 0.08);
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
  const coracoes = (n: number) => { for (let i = 0; i < n; i++) m.solta('coracao', f!.raiz.position.clone().add(v3(sorte(0.5), 0.35 + Math.random() * 0.3, 0.25)), 0.035, v3(sorte(0.35), 0.5 + Math.random() * 0.35, 0), 1.1); };

  function cuida(dt: number, b: Bichinho): void {
    ta += dt;
    move(dt, alvo, 2);
    const p = f!;
    if (faz === 'fome') {
      if (ta > 0.6 && ta - dt <= 0.6) p.comer(3.2);
      if (ta > 0.6 && Math.floor(ta / 0.45) !== Math.floor((ta - dt) / 0.45) && ta < 3.8) { som.fx(b.tipo === 'coelhinho' ? 'croc2' : 'croc1', 0.28, 1.2 + Math.random() * 0.3); m.solta('migalha', v3(LUGAR.x + sorte(0.1), 0.12, LUGAR.z + 0.4), 0.014, v3(sorte(0.5), 0.6, 0.2), 0.6, 3); }
      const g = cena2.children[0]?.userData.comida as THREE.Object3D | undefined;
      if (g) g.scale.setScalar(Math.max(0.02, 1 - Math.max(0, ta - 0.8) / 3));
      if (ta > 4) { limpaCena(); termina('fome'); }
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
  function acerta(r: THREE.Ray, folga = 1): boolean {
    if (!f || !caixa.visible) return false;
    const s = f.raiz.scale.y;
    return r.intersectsBox(new THREE.Box3().setFromCenterAndSize(f.raiz.position.clone().add(v3(0, 0.62 * s, 0)), v3(1.15, 1.5, 1.3).multiplyScalar(s * folga)));
  }

  /* ---------- a lojinha ---------- */
  function loja(): void {
    const j = $('#janela');
    j.className = 'on';
    j.innerHTML = `<div class="cartao filhotes"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${e.mascote.lista.length ? 'Seus filhotinhos' : 'Escolha um filhotinho'}</h2><div class="folha">${PETS.map((p) => {
      const i = e.mascote.lista.findIndex((b) => b.tipo === p.tipo);
      const caro = i < 0 && e.moedas < p.preco;
      return `<button data-t="${p.tipo}" class="${i >= 0 ? 'tem' : caro ? 'caro' : 'falta'}"><img src="./bichos/${p.tipo}.webp" alt=""><strong>${i >= 0 ? texto(e.mascote.lista[i].nome) : p.nome}</strong><span>${i < 0 ? `${I.moeda}${p.preco}` : i === e.mascote.com ? 'Está com você' : 'Brincar com ele'}</span></button>`;
    }).join('')}</div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); m.fechaJanela(); };
    j.querySelectorAll<HTMLElement>('[data-t]').forEach((x) => {
      x.onclick = () => {
        const p = PETS.find((q) => q.tipo === x.dataset.t)!;
        const i = e.mascote.lista.findIndex((b) => b.tipo === p.tipo);
        if (i >= 0) { som.cuic(); e.mascote.com = i; m.salva(); m.fechaJanela(); void busca().catch(() => m.aviso('A internet falhou. Tente de novo!')); return; }
        if (e.moedas < p.preco) { som.nao(); x.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: 0 }], 220); m.aviso(`Faltam ${p.preco - e.moedas} moedas. Ajude um amigo para ganhar!`); return; }
        som.cuic();
        batiza(p);
      };
    });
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
    mudou(): void { chama = false; if (cuidando) fecha(); abriu = 0; chega(); },
    toca(r: THREE.Ray): boolean { if (!acerta(r) || naVila()) return false; som.cuic(); f!.agir('pula'); abre(); return true; },
  };
}
const BOLHA = new THREE.SphereGeometry(1, 16, 12);
const ESPUMA = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, clearcoat: 0.6, emissive: 0xffffff, emissiveIntensity: 0.16 });
/** Tigelinha com a comida de cada um. */
/** Caminha redonda e fofa: a borda gordinha e a almofada no meio. */
export function caminha(tipo: Pet): THREE.Group {
  const g = new THREE.Group();
  const cor = { cachorrinho: 0x8fb8e8, gatinho: 0xf2a7b8, coelhinho: 0xb9a4e6, patinho: 0x9ad0b0 }[tipo];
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
  const cor = { cachorrinho: 0xe8505b, gatinho: 0x3f9fe0, coelhinho: 0xff8fb0, patinho: 0x59b7f0 }[tipo];
  g.add(malha(new THREE.LatheGeometry([[0, 0.012], [0.105, 0.012], [0.125, 0.0], [0.14, 0.01], [0.118, 0.075], [0.104, 0.078], [0.092, 0.03], [0, 0.026]].map(([x, y]) => new THREE.Vector2(x, y)), 40), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.35, side: THREE.DoubleSide })));
  if (tipo === 'coelhinho') { const c = modelo('c_cenoura', 0.2); c.rotation.z = 1.2; c.position.set(-0.02, 0.08, 0); const a = modelo('c_alface', 0.15, 0.03, 0.03, -0.02); comida.add(c, a); }
  else {
    const mat = liso({ cachorrinho: 0xa9622f, gatinho: 0xd98a4a, patinho: 0xffd24a }[tipo], 0.8);
    for (let i = 0; i < 26; i++) { const r = Math.sqrt((i + 0.5) / 26) * 0.088; const a = i * 2.4; const o = malha(new THREE.SphereGeometry(tipo === 'patinho' ? 0.014 : 0.019, 10, 8), mat, Math.cos(a) * r, 0.052 + (0.088 - r) * 0.42, Math.sin(a) * r); o.scale.y = 0.75; comida.add(o); }
  }
  g.add(comida);
  g.userData.comida = comida;
  return g;
}
