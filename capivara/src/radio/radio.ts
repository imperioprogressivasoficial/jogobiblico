/** O rádio da casa: seis estações, o Zeca de locutor e o jogo de descobrir de que país é a música. */
import * as THREE from 'three';
import type { Banca } from '../barraca/barraca';
import type { Lugar } from '../cenarios';
import { nivel } from '../dados';
import { paga } from '../dinheiro';
import { I } from '../icones';
import { viu, doDia } from '../jornada';
import { coisa } from '../missoes/coisas';
import { v3 } from '../palco';
import FALAS from '../falas.json';
import { ESTACOES, PAIS, PAISES, TITULOS, bandeira, estacao } from './estacoes';
import './radio.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'> & { grupo(l: Lugar): THREE.Object3D; /** Ninguém falando nem brincando. */ calma(): boolean; /** Liga a música se ela estiver desligada nas configurações. */ comMusica(): void; solto: boolean };
/** Prêmio de quem descobre todos os países. */
const TODOS = 150;

export function radioDaCasa(m: Mesa) {
  const { e, som, capi } = m, j = document.querySelector<HTMLElement>('#janela')!;
  let caixinha: THREE.Group | null = null, t = 0, nota = 0, danca = 16, lugar: Lugar = 'cozinha', dorme = false, certo = '', aberta = false, dito = '';
  const livre = (id: string) => nivel(e.xp) >= estacao(id)!.abre;
  const aplica = () => som.sintoniza(!e.radio.toca || !livre(e.radio.toca) ? '' : dorme ? 'soninho' : e.radio.toca);
  let calaT = 0;
  /** O Zeca fala; com o rádio aberto, o balão dele aparece dentro do cartão. */
  function locutor(id: string): void {
    const topo = aberta && j.querySelector<HTMLElement>('.rd-topo'), txt = (FALAS.povo as Record<string, string>)[`zeca_${id}`]; document.querySelector<HTMLElement>('#fala')!.dataset.nome = 'Zeca';
    void m.fala(`zeca_${id}`, 'povo', !!topo); if (!topo) return;
    topo.querySelector('.rd-fala')?.remove(); topo.insertAdjacentHTML('beforeend', `<div class="rd-fala"><img src="./amigos/viz_zeca.webp" alt="Zeca"><p>${txt}</p></div>`);
    clearTimeout(calaT); calaT = window.setTimeout(() => j.querySelector('.rd-fala')?.remove(), 1600 + txt.length * 62);
  }
  /** O Zeca conta de onde é a música, uma vez por dia cada uma. */
  function conta(faixa: string): void {
    const p = PAIS[faixa]; if (e.radio.toca !== 'mundo' || !p || dorme || doDia(e).viu?.includes(`rp_${p}`)) return;
    viu(e, `rp_${p}`); locutor(`rp_${p}`);
  }
  som.aoVirar = (f) => { if (aberta) visor(); if (aberta && !certo || !aberta && m.calma()) conta(f); };

  function liga(id: string): void {
    const s = estacao(id)!; m.comMusica(); const nova = !e.radio.ouviu.includes(id); e.radio.toca = id; aplica(); som.fx('tique', 0.5, 1.1);
    if (nova) { e.radio.ouviu.push(id); m.coracoes(3); }
    if (nova || !doDia(e).viu?.includes(`rd_${id}`)) { viu(e, `rd_${id}`); locutor(`rd_${s.id}`); }
    if (id !== 'soninho' && !capi.ocupada && !dorme) capi.agir('danca');
    m.salva();
  }
  function desliga(): void { e.radio.toca = ''; certo = ''; aplica(); som.fx('tique', 0.5, 0.9); m.salva(); }

  /** Só o que muda sem trocar de tela: nome da música, ponteiro e luzinha. */
  function visor(): void {
    const k = ESTACOES.findIndex((x) => x.id === e.radio.toca), s = ESTACOES[k], r = j.querySelector<HTMLElement>('.rd'); if (!r) return;
    r.classList.toggle('no-ar', !!s); r.style.setProperty('--cor', s?.cor ?? '#e9dcc3'); r.style.setProperty('--p', `${s ? (k + 0.5) / ESTACOES.length * 100 : 2}%`);
    r.querySelector('.rd-visor strong')!.textContent = s ? `Rádio ${s.nome}` : 'Desligado';
    const p = certo ? '' : PAIS[som.faixaDeAgora];
    r.querySelector('.rd-visor span')!.innerHTML = !s ? 'Escolha uma rádio!' : certo ? 'De que país é?' : `${s.id === 'mundo' && p ? bandeira(p) : ''}${som.noRadio ? TITULOS[som.faixaDeAgora] ?? '' : 'Já vai tocar'}`;
  }
  function abre(): void {
    aberta = true; certo = ''; j.className = 'on radio'; const n = nivel(e.xp);
    j.innerHTML = `<div class="cartao rd"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button>
      <div class="rd-topo"><img src="${m.fotos.gr_radio ?? './fotos/gr_radio.webp'}" alt=""><div class="rd-visor"><em>No ar</em><strong></strong><span></span><i class="rd-barras"><u></u><u></u><u></u><u></u><u></u></i></div></div>
      <div class="rd-sintonia"><i></i></div>
      <div class="rd-corpo"></div></div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); fecha(); };
    if (!viuJa('rd_oi') && !e.radio.toca) void m.fala('rd_oi', 'capi'); viu(e, 'rd_oi');
    estacoes(n); visor(); m.volta(0.4);
  }
  const viuJa = (id: string): boolean => !!doDia(e).viu?.includes(id);
  function fecha(): void { aberta = false; certo = ''; m.fechaJanela(); m.salva(); }
  function estacoes(n = nivel(e.xp)): void {
    certo = ''; const c = j.querySelector<HTMLElement>('.rd-corpo')!; aplica();
    c.innerHTML = `<div class="rd-lista">${ESTACOES.map((x) => { const ok = n >= x.abre; return `<button data-radio="${x.id}" style="--cor:${x.cor}" aria-pressed="${e.radio.toca === x.id}"${ok ? '' : ' class="preso" aria-disabled="true"'}><img src="${m.fotos[x.foto] ?? `./fotos/${x.foto}.webp`}" alt=""><strong>${x.nome}</strong>${ok ? '' : `<b>Nível ${x.abre}</b>`}</button>`; }).join('')}</div>
      <div class="rd-pe"><button class="acao" id="rd-pula"><span>Outra música</span></button>${e.radio.toca ? '<button class="acao" id="rd-desliga"><span>Desligar</span></button>' : ''}</div>
      ${e.radio.toca === 'mundo' ? `<button class="rd-quiz" id="rd-quiz"><span class="rd-achou">${Object.keys(PAISES).map((p) => `<i class="${e.radio.sabe.includes(p) ? 'sabe' : ''}">${e.radio.sabe.includes(p) ? bandeira(p) : '?'}</i>`).join('')}</span><strong>De que país é?</strong></button>` : ''}`;
    c.querySelectorAll<HTMLButtonElement>('[data-radio]').forEach((b) => { b.onclick = () => {
      const id = b.dataset.radio!;
      if (!livre(id)) { som.nao(); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); return; }
      if (e.radio.toca === id) desliga(); else liga(id);
      estacoes(); visor();
    }; });
    const q = (id: string, f: () => void) => { const b = c.querySelector<HTMLElement>(id); if (b) b.onclick = f; };
    q('#rd-pula', () => { som.toque(); m.comMusica(); som.outra(); visor(); conta(som.faixaDeAgora); });
    q('#rd-desliga', () => { desliga(); estacoes(); visor(); });
    q('#rd-quiz', () => { som.toque(); pergunta(); });
  }

  /* ---------- de que país é? ---------- */
  function pergunta(): void {
    const s = estacao('mundo')!, falta = s.toca.filter((f) => !e.radio.sabe.includes(PAIS[f])), de = falta.length ? falta : s.toca, outras = de.filter((f) => f !== dito), faixa = (outras.length ? outras : de)[Math.floor(Math.random() * (outras.length || de.length))];
    dito = faixa; certo = PAIS[faixa]; m.comMusica(); som.escolhe(faixa);
    const erradas = Object.keys(PAISES).filter((p) => p !== certo).sort(() => Math.random() - 0.5).slice(0, 2), op = [certo, ...erradas].sort(() => Math.random() - 0.5), c = j.querySelector<HTMLElement>('.rd-corpo')!;
    c.innerHTML = `<div class="rd-op">${op.map((p) => `<button data-pais="${p}">${bandeira(p)}<strong>${PAISES[p]}</strong></button>`).join('')}</div><div class="rd-pe"><button class="acao" id="rd-volta"><span>Voltar</span></button></div>`;
    c.querySelector<HTMLElement>('#rd-volta')!.onclick = () => { som.toque(); estacoes(); visor(); };
    let erros = 0;
    c.querySelectorAll<HTMLButtonElement>('[data-pais]').forEach((b) => { b.onclick = () => {
      if (!certo) return;
      if (b.dataset.pais !== certo) { erros++; b.disabled = true; som.nao(); locutor('rq_nao'); return; }
      const p = certo, nova = !e.radio.sabe.includes(p); certo = ''; b.classList.add('certo'); c.querySelectorAll<HTMLButtonElement>('[data-pais]').forEach((x) => { x.disabled = x !== b; });
      if (nova && !erros) e.radio.sabe.push(p);
      const fim = nova && !erros && e.radio.sabe.length === Object.keys(PAISES).length;
      m.premio(3, erros ? 0 : paga(e, 'radio'), 'radio'); if (fim) m.premio(10, TODOS, 'radio_mundo');
      som.festa(); m.coracoes(fim ? 8 : 3); if (!capi.ocupada) capi.agir('palmas'); viu(e, `rp_${p}`); visor(); m.salva();
      locutor(fim ? 'rq_fim' : `rp_${p}`);
      const v = c.querySelector<HTMLElement>('#rd-volta')!; v.className = 'acao verde'; v.querySelector('span')!.textContent = 'Outra!'; v.onclick = () => { som.toque(); pergunta(); }; if (fim || e.radio.sabe.length === Object.keys(PAISES).length) { v.querySelector('span')!.textContent = 'Oba!'; v.onclick = () => { som.toque(); estacoes(); visor(); }; }
    }; });
    visor(); locutor('rq');
  }

  /* ---------- o radinho em cima da estante ---------- */
  function poe(): void {
    if (caixinha) return;
    const g = m.grupo('quarto'); // na prateleira de baixo da estante, onde a tela não tem botão
    caixinha = new THREE.Group(); caixinha.name = 'radio'; const o = coisa('radio'); o.scale.setScalar(0.82); caixinha.add(o); caixinha.position.set(-1.74, 0.3, -2.0); caixinha.rotation.y = 0.2; g.add(caixinha);
  }
  return {
    abre, aplica,
    chega(l: Lugar): void { lugar = l; if (l === 'quarto') poe(); aplica(); },
    /** Dormindo, o rádio passa sozinho para o Soninho. */
    dormiu(sim: boolean): void { if (dorme === sim) return; dorme = sim; aplica(); },
    toca(r: THREE.Ray): boolean {
      if (lugar !== 'quarto' || !caixinha || !m.livre() || !r.intersectBox(new THREE.Box3().setFromObject(caixinha).expandByScalar(0.08), v3(0, 0, 0))) return false;
      som.toque(); abre(); return true;
    },
    passo(dt: number): void {
      t += dt; const toca = som.noRadio && !dorme;
      if (caixinha && lugar === 'quarto') { const q = toca ? Math.abs(Math.sin(t * 5.2)) : 0; caixinha.scale.set(1 + q * 0.03, 1 - q * 0.035, 1 + q * 0.03); caixinha.rotation.z = toca ? Math.sin(t * 5.2) * 0.035 : 0; }
      if (!toca || aberta) return;
      if (caixinha && lugar === 'quarto' && (nota -= dt) < 0) { nota = 0.9 + Math.random() * 0.8; const p = new THREE.Box3().setFromObject(caixinha).getCenter(v3(0, 0, 0)); m.solta('coracao', p.add(v3(0, 0.35, 0.2)), 0.045, v3((Math.random() - 0.5) * 0.5, 0.6, 0.15), 1.5); }
      // de vez em quando ela dança a música que a criança escolheu
      if ((danca -= dt) < 0) { danca = 22 + Math.random() * 16; if (e.radio.toca !== 'soninho' && m.calma() && !capi.ocupada && e.alegria > 25) capi.agir('danca'); }
    },
    /** Só para testes. */ pergunta, get certo() { return certo; }, liga, desliga,
  };
}
