/** As paredes do quarto: à esquerda as medalhas penduradas, à direita as prateleiras de troféus. Medalha nova voa e se pendura na frente da criança. */
import * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import type { Lugar } from '../cenarios';
import { topoDosBotoes } from '../gaveta';
import { I } from '../icones';
import { v3 } from '../palco';
import { CADA, TROFEUS_NIVEL, abreCartao, fotoTrofeu, ganhos, type MesaPremios } from '../premios';
import { COLUNA, FILEIRA, PENDE, VAO, gancho, medalha, plaquinhas, prateleira, quadro } from './arte';
import { MEDALHAS, METAIS, PREMIO, degrau, pendentes, type Medalha } from './dados';
import './parede.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & { grupo(l: Lugar): THREE.Object3D; /** Ninguém falando nem brincando. */ calma(): boolean; /** Para onde a câmera do cômodo está virada: -1 é todo para a esquerda. */ giro(): number; /** A luz do sol em cima deste pedaço do quarto. */ luz(x: number): void; premios: MesaPremios; /** A estante dos troféus por inteiro. */ trofeus(volta: () => void): void; /** Nos testes as medalhas novas só chegam quando o teste pede. */ solto: boolean };
interface Pendurada { g: THREE.Group; t: number; a: number; v: number; espera: number }
/** Onde fica o meio de cada parede. */
const MEIO: [number, number, number] = [4.35, 2, -2.675], TOPO = 2.5;
/** O que precisa caber na tela: a altura do meio, a largura e a altura de cada parede. */
const CABE: Record<string, [number, number, number]> = { '-1': [1.77, 2.3, 2.62], 1: [1.66, 2.42, 2.98] };
type Lado = -1 | 1;
const foto = (m: Medalha, t: number) => `./fotos/md_${m.id}_${t}.webp`;
const suave = (k: number) => k * k * (3 - 2 * k);

export function paredeDoQuarto(m: Mesa & { /** Tem brinquedo no chão no canto da abinha, entre estas duas alturas da tela? Ela sobe para não ficar em cima dele. */ sujo(de: number, ate: number): boolean }) {
  const { e, som } = m;
  let lugar: Lugar = 'cozinha', dono: unknown = null, esq: THREE.Group | null = null, dir: THREE.Group | null = null, ripas: THREE.Object3D | null = null, fila: (() => void)[] = [], tem = -1, parado = 0, olha = 0, avisou = '', vendo: Lado | 0 = 0, chegou = 0, embalo = false;
  const pend = new Map<string, Pendurada>(), estantes: THREE.Object3D[] = [], pulo = [0, 0, 0, 0];
  let festa: { m: Medalha; t: number; s: number; g: THREE.Group | null; de: THREE.Vector3; resto: Medalha[]; velhas: number; pousou: boolean; /** Foi a medalha que chamou a câmera: no fim ela volta sozinha. */ volta: boolean } | null = null;
  const solta = (o: THREE.Object3D) => { o.removeFromParent(); o.traverse((x) => { const q = x as THREE.Mesh; q.geometry?.dispose(); const mt = q.material as THREE.MeshBasicMaterial | undefined; if (mt?.map && (mt.map as THREE.CanvasTexture).isCanvasTexture) { mt.map.dispose(); mt.dispose(); } }); };

  function penduraJa(x: Medalha, t: number, empurra = 0): void {
    const i = MEDALHAS.indexOf(x), velha = pend.get(x.id); if (velha) solta(velha.g);
    const g = medalha(x, t), [gx, gy] = gancho(i); g.position.set(gx, gy + 0.03, 0.075); esq!.add(g); pend.set(x.id, { g, t, a: 0, v: empurra, espera: 0 });
  }
  function ripa(): void { if (ripas) solta(ripas); ripas = quadro((i) => !pend.has(MEDALHAS[i].id) && !e.medalhas[MEDALHAS[i].id]); esq!.add(ripas); }
  function monta(): void {
    const q = m.grupo('quarto');
    if (esq) solta(esq); if (dir) solta(dir); pend.clear(); estantes.length = 0; fila = []; ripas = null; dono = e.medalhas;
    esq = new THREE.Group(); esq.name = 'parede das medalhas'; esq.position.set(-MEIO[0], MEIO[1], MEIO[2]); dir = new THREE.Group(); dir.name = 'parede dos trofeus'; dir.position.set(MEIO[0], 0, MEIO[2]); q.add(esq, dir);
    // uma peça por quadro: entrar no quarto não pode dar tranco
    fila.push(ripa); for (const x of MEDALHAS) if (e.medalhas[x.id]) fila.push(() => penduraJa(x, e.medalhas[x.id]));
    for (let l = 0; l < 4; l++) fila.push(() => estante(l));
    tem = ganhos(e);
  }
  function estante(l: number): void {
    if (estantes[l]) solta(estantes[l]); const g = new THREE.Group(); g.position.y = TOPO - l * VAO; g.add(prateleira(l, tem), plaquinhas(l, tem)); dir!.add(g); estantes[l] = g;
  }

  /* ---------- a câmera de frente para a parede ---------- */
  const ui = document.querySelector<HTMLElement>('#ui')!;
  ui.insertAdjacentHTML('beforeend', `<button class="md-aba" aria-label="Ver minhas medalhas e meus troféus"><img src="./fotos/md_nota_3.webp" alt="">${I.volta}</button><div id="parede-topo" hidden><button class="redondo" id="b-da-parede" aria-label="Voltar para o quarto">${I.volta}</button><strong></strong></div><button id="b-outra-parede" hidden><img alt=""><span></span></button>`);
  const topo = ui.querySelector<HTMLElement>('#parede-topo')!, outra = ui.querySelector<HTMLElement>('#b-outra-parede')!, aba = ui.querySelector<HTMLElement>('.md-aba')!;
  aba.onclick = () => { if (!m.livre()) return; som.toque(); abre(-1); };
  ui.querySelector<HTMLElement>('#b-da-parede')!.onclick = () => { som.toque(); sai(); };
  outra.onclick = () => { som.toque(); abre(vendo === -1 ? 1 : -1); };
  function placa(): void {
    const med = vendo === -1; topo.querySelector('strong')!.innerHTML = med ? `Medalhas <b>${MEDALHAS.filter((x) => e.medalhas[x.id]).length} de ${MEDALHAS.length}</b>` : `Troféus <b>${tem} de ${TROFEUS_NIVEL.length}</b>`;
    outra.className = med ? 'dir' : 'esq'; outra.querySelector('img')!.src = med ? fotoTrofeu(CADA) : './fotos/md_nota_3.webp'; outra.querySelector('span')!.textContent = med ? 'Troféus' : 'Medalhas';
  }
  function abre(l: Lado): void {
    if (vendo === l || lugar !== 'quarto' || festa) return;
    if (!vendo) { m.ocupa(true); document.body.classList.add('na-parede'); topo.hidden = outra.hidden = false; }
    vendo = l; chegou = 0; embalo = true; m.luz(l * MEIO[0]); placa(); enquadra(0.85);
  }
  function sai(seg = 0.8): void { if (!vendo) return; if (festa) apressa(); vendo = 0; document.body.classList.remove('na-parede'); topo.hidden = outra.hidden = true; m.ocupa(false); m.luz(0); if (seg) m.volta(seg); }
  /** A parede inteira entre a placa de cima e o botão de baixo, em qualquer tela. */
  function enquadra(seg = 0): void {
    const { l, a } = m.medida, t = Math.tan(THREE.MathUtils.degToRad(m.cam.fov / 2)), segura = parseFloat(getComputedStyle(topo).paddingTop) || 0, [y, L, A] = CABE[vendo], cima = 72 + segura, baixo = 88, alto = Math.max((L * a) / l, (A * a) / Math.max(120, a - cima - baixo));
    const olho = y + ((cima - baixo) / 2) * (alto / a), x = vendo * MEIO[0]; m.olhaDe(v3(x, olho, MEIO[2] + alto / 2 / t), v3(x, olho, MEIO[2]), seg);
  }

  /* ---------- medalha nova ---------- */
  function paga(x: Medalha, t: number): number { let xp = 0, mo = 0; for (let k = (e.medalhas[x.id] ?? 0); k < t; k++) { xp += PREMIO[k][0]; mo += PREMIO[k][1]; } e.medalhas[x.id] = t; m.premio(xp, mo, 'medalha'); return mo; }
  function faixa(img: string, titulo: string, texto: string, moedas = 0): void {
    tira(); const d = document.createElement('div'); d.className = 'md-faixa'; d.innerHTML = `<img src="${img}" alt=""><span><em>${titulo}</em><strong>${texto}</strong></span>${moedas ? `<b>+${moedas}${I.moeda}</b>` : ''}`; document.querySelector('#ui')!.append(d);
  }
  const aberta = () => document.querySelector('#janela')!.classList.contains('on');
  /** A abinha fica logo acima da bandeja, seja qual for o tamanho dela. */
  function poe(): void {
    let t = topoDosBotoes(); if (!t) return;
    for (let i = 0; i < 3 && m.sujo(t - 53, t - 7); i++) t -= 50;
    ui.style.setProperty('--abas', `${Math.round(m.medida.a - t + 7)}px`); }
  const tira = () => document.querySelector('.md-faixa')?.remove();
  function comeca(l: Medalha[], velhas = 0): void {
    const x = l[0], t = degrau(e, x); if (!esq || fila.length) return;
    const volta = vendo !== -1; if (volta) abre(-1); festa = { m: x, t, s: volta ? -0.75 : -0.1, g: null, de: v3(0, 0, 0), resto: l.slice(1), velhas, pousou: false, volta }; topo.hidden = outra.hidden = true;
  }
  /** Alguém abriu outra coisa no meio: pendura o que faltava e segue o jogo. */
  function apressa(): void {
    if (!festa) return; const f = festa; festa = null; tira(); if (f.g) solta(f.g);
    if (!f.pousou) { penduraJa(f.m, f.t); if (f.velhas) e.medalhas[f.m.id] = f.t; else paga(f.m, f.t); }
    if (f.velhas) for (const x of f.resto) { e.medalhas[x.id] = degrau(e, x); penduraJa(x, e.medalhas[x.id]); }
    ripa(); m.salva(); if (vendo) { topo.hidden = outra.hidden = false; placa(); }
  }
  function passaFesta(dt: number): void {
    const f = festa!; if (lugar !== 'quarto' || vendo !== -1) { apressa(); return; }
    if ((f.s += dt) < 0) return; // a câmera ainda está chegando
    const i = MEDALHAS.indexOf(f.m), [gx, gy] = gancho(i), fim = v3(MEIO[0] * -1 + gx, MEIO[1] + gy + 0.03, MEIO[2] + 0.075);
    if (!f.g) {
      f.g = medalha(f.m, f.t, true); m.grupo('quarto').add(f.g); f.de.set(-MEIO[0], CABE['-1'][0] + 0.05, MEIO[2] + 1.5); som.brilho();
      if (f.velhas) faixa(foto(f.m, f.t), 'Olha só!', f.velhas > 1 ? `Você já tinha ${f.velhas} medalhas!` : 'Você já tinha uma medalha!'); else faixa(foto(f.m, f.t), `Medalha de ${METAIS[f.t - 1]}!`, f.m.nome, PREMIO.slice(e.medalhas[f.m.id] ?? 0, f.t).reduce((a, x) => a + x[1], 0));
    }
    const voo = suave(Math.min(1, Math.max(0, (f.s - 1.35) / 0.6)));
    if (!f.pousou) {
      const nasce = Math.min(1, f.s / 0.42), tam = nasce * (1 + Math.sin(nasce * Math.PI) * 0.22) * THREE.MathUtils.lerp(2.6, 1, voo);
      f.g.scale.setScalar(Math.max(0.001, tam)); f.g.position.copy(f.de).setY(f.de.y + PENDE * 2).lerp(fim, voo); f.g.position.y += Math.sin(voo * Math.PI) * 0.28;
      f.g.rotation.y = (1 - suave(Math.min(1, f.s / 0.95))) * Math.PI * 2;
      const velha = pend.get(f.m.id); if (velha) velha.g.visible = voo < 0.45; // a de antes dá lugar para a nova
      if (voo < 1) return;
      f.pousou = true; solta(f.g); penduraJa(f.m, f.t, 5.5); if (f.velhas) e.medalhas[f.m.id] = f.t; else paga(f.m, f.t);
      ripa(); som.festa(); for (let k = 0; k < 10; k++) m.solta('brilho', fim.clone().add(v3(0, -PENDE, 0.12)), 0.05 + Math.random() * 0.03, v3((Math.random() - 0.5) * 1.7, 0.3 + Math.random() * 1.1, 0.5), 1);
      void m.fala(f.velhas ? 'md_veio' : 'md_nova', 'capi'); m.salva(); f.s = 10; return;
    }
    // as que ela já merecia antes das medalhas chegam em seguida, uma atrás da outra
    if (f.velhas && f.resto.length) { if (f.s > 10.12) { f.s = 10; const x = f.resto.shift()!; e.medalhas[x.id] = degrau(e, x); penduraJa(x, e.medalhas[x.id], 4.5); som.fx('tique', 0.4, 0.9 + Math.random() * 0.5); if (!f.resto.length) { ripa(); m.salva(); } } return; }
    if (f.s < 12) return;
    const l = f.velhas ? [] : f.resto; festa = null; tira();
    if (l.length) { comeca(l); if (festa) (festa as { volta: boolean }).volta = f.volta; } else { parado = -6; if (f.volta) sai(1); else { topo.hidden = outra.hidden = false; placa(); } }
  }

  /* ---------- telas ---------- */
  const casinha = (x: Medalha) => { const t = e.medalhas[x.id] ?? 0; return `<button data-md="${x.id}" class="${t ? 'meu' : 'falta'}"><img src="${foto(x, t || 1)}" alt="" loading="lazy"><small>${x.nome}</small></button>`; };
  function album(volta?: () => void): void {
    const n = MEDALHAS.filter((x) => e.medalhas[x.id]).length, j = abreCartao('estante medalhas', 'Minhas medalhas', `<div class="prateleiras">${MEDALHAS.map(casinha).join('')}</div><p>${n} de ${MEDALHAS.length} medalhas</p><button class="acao" id="md-trofeus"><span>Meus troféus</span></button>`, m.premios), f = j.querySelector<HTMLElement>('.fechar')!;
    if (volta) { f.innerHTML = I.volta; f.setAttribute('aria-label', 'Voltar'); f.onclick = () => { som.toque(); volta(); }; }
    j.querySelectorAll<HTMLElement>('[data-md]').forEach((b) => { b.onclick = () => { som.toque(); ficha(MEDALHAS.find((x) => x.id === b.dataset.md)!, () => album(volta)); }; });
    j.querySelector<HTMLElement>('#md-trofeus')!.onclick = () => { som.toque(); m.trofeus(() => album(volta)); };
  }
  /** Uma medalha de perto: as três cores e quanto falta para a próxima. */
  function ficha(x: Medalha, volta?: () => void): void {
    const t = e.medalhas[x.id] ?? 0, v = x.vale(e), alvo = x.metas[t], j = abreCartao('ficha-md', x.nome, `<img class="taca grande${t ? '' : ' sombra'}" src="${foto(x, t || 1)}" alt=""><p class="md-como">${x.como}</p><div class="md-tres">${x.metas.map((q, i) => `<div class="${i < t ? 'meu' : ''}"><img src="${foto(x, i + 1)}" alt="${METAIS[i]}"><b>${q}</b></div>`).join('')}</div>${alvo ? `<div class="md-barra"><i style="width:${Math.max(3, Math.min(100, (v / alvo) * 100))}%"></i><span>${Math.min(v, alvo)} de ${alvo}</span></div>` : '<p class="vantagem">Você ganhou as três!</p>'}`, m.premios), f = j.querySelector<HTMLElement>('.fechar')!;
    if (volta) { f.innerHTML = I.volta; f.setAttribute('aria-label', 'Voltar'); f.onclick = () => { som.toque(); volta(); }; }
  }

  return {
    album, ficha, abre, sai, enquadra, /** A fila de baixo abriu ou se guardou: a abinha acompanha. */ mede: poe, get vendo() { return vendo; },
    chega(l: Lugar): void { if (vendo) sai(0); lugar = l; if (l !== 'quarto') return; if (!esq || dono !== e.medalhas) monta(); else if (tem !== ganhos(e)) { tem = ganhos(e); for (let k = 0; k < 4; k++) fila.push(() => estante(k)); } },
    /** Toque na parede: a medalha balança e mostra de onde veio; o troféu pula e conta a qualidade. */
    toca(r: THREE.Ray): boolean {
      if (lugar !== 'quarto' || !esq || festa) return !!festa;
      const p = r.intersectPlane(new THREE.Plane(v3(0, 0, 1), -MEIO[2] - 0.1), v3(0, 0, 0)); if (!p) return false;
      // do meio do quarto, tocar na pontinha da parede leva até ela
      if (!vendo) { if (Math.abs(p.x) < 3.2 || p.y < 0.45 || p.y > 3.1 || !m.livre()) return false; som.toque(); abre(p.x < 0 ? -1 : 1); return true; }
      if (vendo < 0) {
        const x = p.x + MEIO[0], y = p.y - MEIO[1], c = Math.round(x / COLUNA) + 2, l = Math.floor((gancho(0)[1] + 0.07 - y) / FILEIRA); if (c < 0 || c > 4 || l < 0 || l > 3) return false;
        const q = MEDALHAS[l * 5 + c], d = pend.get(q.id); som.toque(); if (d) { d.v += 6; som.brilho(); }
        setTimeout(() => { if (vendo && !festa && !aberta()) ficha(q); }, d ? 520 : 0); return true;
      }
      const x = p.x - MEIO[0], c = Math.round(x / COLUNA) + 2, l = Math.floor((TOPO + VAO - 0.06 - p.y) / VAO); if (c < 0 || c > 4 || l < 0 || l > 3) return false;
      const n = (l * 5 + c + 1) * CADA; som.toque();
      if (n / CADA > tem) { m.trofeus(() => m.fechaJanela()); return true; }
      pulo[l] = 1; som.brilho(); void m.fala('p_trofeu', 'capi', true); setTimeout(() => { if (!vendo || aberta()) return; const [nome, porque] = TROFEUS_NIVEL[n / CADA - 1]; abreCartao('bauzao', nome, `<img class="taca grande" src="${fotoTrofeu(n)}" alt=""><p>${porque}</p><p class="menor">Ganhei no nível ${n}.</p>`, m.premios); }, 420);
      return true;
    },
    /** Arrastou o dedo de lado: volta para o quarto. */
    desliza(dx: number): void { if (vendo && !festa && Math.sign(dx) === vendo) sai(); },
    passo(dt: number): void {
      if (festa) passaFesta(dt);
      if (lugar === 'quarto') {
        if (fila.length) fila.shift()!();
        // chegando na parede, as medalhas dão um balancinho, uma depois da outra
        if (vendo && embalo && (chegou += dt) > 0.55) { embalo = false; if (vendo < 0 && !festa) [...pend.values()].forEach((d, i) => { d.espera = 0.03 + i * 0.045; }); }
        for (const d of pend.values()) { if (d.espera > 0 && (d.espera -= dt) <= 0) d.v += 1.5; if (!d.a && !d.v) continue; d.v += (-62 * d.a - 2.6 * d.v) * dt; d.a += d.v * dt; if (Math.abs(d.a) < 0.0008 && Math.abs(d.v) < 0.008) d.a = d.v = 0; d.g.rotation.z = THREE.MathUtils.clamp(d.a, -0.75, 0.75); }
        for (let l = 0; l < 4; l++) if (pulo[l] > 0) { pulo[l] = Math.max(0, pulo[l] - dt * 2.4); const s = Math.sin((1 - pulo[l]) * Math.PI * 2) * pulo[l] * 0.05; if (estantes[l]) estantes[l].children[0].scale.y = 1 + s; }
      }
      if ((olha += dt) < 0.8) return; const passou = olha; olha = 0; if (lugar === 'quarto') poe();
      if (festa || !e.aprendeu || !m.solto) return;
      const nav = document.querySelector('nav [data-lugar=quarto]'), l = pendentes(e); nav?.classList.toggle('tem-medalha', !!l.length && lugar !== 'quarto'); aba.classList.toggle('nova', !!l.length);
      if (!l.length) { if (e.medalhas._) { delete e.medalhas._; m.salva(); } return; }
      if (vendo === -1 ? aberta() : vendo || !m.calma()) { parado = Math.min(parado, 0); return; }
      if ((parado += passou) < 1.6) return;
      if (lugar === 'quarto') { parado = 0; if (dono !== e.medalhas) { monta(); return; } if (fila.length) return; if (e.medalhas._) { delete e.medalhas._; comeca(l, l.length); } else comeca(l.slice(0, 3)); return; }
      const chave = l.map((x) => x.id + degrau(e, x)).join(); if (avisou === chave || e.medalhas._) return; avisou = chave; m.aviso('Medalha nova! Está no quarto.');
    },
    /** Só para testes. */ get festa() { return festa; }, get pronta() { return !!esq && !fila.length; }, pend, comeca: () => { const l = pendentes(e); if (l.length) comeca(l.slice(0, 3)); }, apressa,
  };
}
