/** A máquina do tempo no jogo: a lista de épocas, o museu, a cabine com o relógio, o túnel, a ida e o prêmio. */
import type { Banca } from '../barraca/barraca';
import { nivel, type Estado } from '../dados';
import { fez, paga, quanto } from '../dinheiro';
import { I } from '../icones';
import { v3, type Palco, type Voz } from '../palco';
import { Roda } from '../raposa/conto';
import { suave } from '../raposa/pecas';
import { EPOCAS, epocaTempo, fechadaAte, horaEscrita, pedeHora, type Epoca } from './dados';
import { TURMA_MURO, criacao, dinos, egito, muro } from './epocas1';
import { VOZES_BRASIL, brasil, futuro, imprensa, voo } from './epocas2';
import { bracosAbertos, lembrete, limpa, semCampo } from './kit';
import { cabine, tunel } from './maquina';
import './tempo.css';

type Mesa = Omit<Banca, 'falta' | 'acabou' | 'negocio'>;
const { PI, sin, cos, min, max, abs, atan2, hypot, round } = Math;
/** Quem está em cada época, e o que acontece lá. */
const CENAS: Record<string, [gente: Voz[], faz: (x: Roda) => Promise<void>]> = {
  criacao: [[], criacao], dinos: [[], dinos], egito: [[], egito], muro: [TURMA_MURO, muro], imprensa: [[], imprensa], brasil: [VOZES_BRASIL, brasil], voo: [[], voo], futuro: [[], futuro],
};
const MOEDA = '<img src="./arte/moeda.webp" alt="">', VALOR = 14, NOVO = 40, MUSEU = 1000;
const capa = (p: Epoca): string => `./tempo/${p.id}.webp`, lembranca = (p: Epoca): string => `./tempo/m_${p.id}.webp`;
export const motivoTempo = (id: string): string => `tempo_${id}`;
const quantoVale = (e: Estado, p: Epoca): number => quanto(e, motivoTempo(p.id), VALOR) + (e.tempo[p.id] ? 0 : NOVO);
/** A época que mais combina com agora: uma nova que já abriu; se não tem, a que ela visitou menos e ainda não foi hoje. */
const sugere = (e: Estado): Epoca | undefined => EPOCAS.filter((p) => !fechadaAte(p, nivel(e.xp), e.tempo) && !fez(e, motivoTempo(p.id))).sort((a, b) => (e.tempo[a.id] ?? 0) - (e.tempo[b.id] ?? 0))[0];
/** Em "Ganhar moedas" só aparece quando tem época nova para conhecer: assim a tela não fica cheia. */
export function conviteTempo(e: Estado): string {
  const p = sugere(e); if (!p || e.tempo[p.id]) return '';
  return `<button class="gr-convite tm-convite" data-tempo><img src="${capa(p)}" alt=""><span><small>Máquina do Tempo</small><strong>${p.nome}</strong></span><em>${MOEDA}${quantoVale(e, p)}</em></button>`;
}
/** A hora por extenso, do jeito que se fala. */
export const horaFalada = (m: number): string => { const h = Math.floor(m / 60) || 12, r = m % 60; return r ? `${h} e ${r === 30 ? 'meia' : r}` : h === 1 ? '1 hora' : `${h} horas`; };
/** O que o contador do túnel mostra quando `k` da viagem passou. */
export function anoNoTunel(p: Epoca, k: number, hoje: number): string { const s = suave(min(1, k * 1.12)); if (typeof p.ano === 'number') return String(round(hoje + (p.ano - hoje) * s)); return k > 0.62 ? p.ano : String(max(1, round(hoje * (1 - min(1, k / 0.6))))); }

/** A cabine: acerta o relógio, puxa a alavanca e atravessa o túnel. */
async function viaja(x: Roda, ep: Epoca, primeira: boolean): Promise<void> {
  const { p, c, som } = x; semCampo(x); x.ceu(0x4a3f80, 1.9, 0xffe8c8, 0.86); const cab = cabine(); x.aoFim(cab.relogio.solta); c.poe(cab.g, 0, 0, 0);
  const capi = await p.entra('capi', -1.12, 0.95, 0.55, 0.6); p.camera(0, 1.72, -1.0, 3.85, 4.9, 0, 0.1); capi.c.humor = 'feliz';
  const { hora, de } = pedeHora(x.n), R = 0.92, C = v3(0, 2.45, -1.5); let m = de, gira = 0.4, pronto = false; cab.relogio.marca(m, x.n === 0);
  const maquina = x.cada((dt) => { cab.engrenagens.forEach((g, i) => { g.rotation.z += dt * gira * (i % 2 ? -1.4 : 1); }); });
  const tela = x.html('tm-hora', `<b>${horaEscrita(hora)}</b><small>${horaFalada(hora)}</small>`); void tela.offsetWidth; tela.classList.add('on'); await p.espera(0.4);
  void p.diz('capi', x.varia('tm_oi', primeira ? ['tm_oi1'] : ['tm_oi1', 'tm_oi2', 'tm_oi3']), false); p.dica(x.n ? 'Gire o ponteiro grande!' : 'Aponte para a hora!');
  // 0: o dedo leva o ponteiro das horas. 1 e 2: o ponteiro grande dá a volta e o das horas vai junto
  const passo = [60, 30, 15][x.n], avisa = lembrete(x, 4), ang = (d: { x: number; y: number }): number => { const q = p.naTela(C); return atan2(d.x - q.x, q.y - d.y); }, raio = (): number => { const a = p.naTela(C), b = p.naTela(C.clone().add(v3(R, 0, 0))); return abs(b.x - a.x); }, ponta = (min_: number): THREE_V => { const a = x.n ? ((min_ % 60) / 60) * PI * 2 : (min_ / 720) * PI * 2, r = R * (x.n ? 0.68 : 0.5); return C.clone().add(v3(sin(a) * r, cos(a) * r, 0.12)); };
  let pega = false, a0 = 0, tique = 0; const poe = (): void => { cab.relogio.marca(((m % 720) + 720) % 720, x.n === 0); };
  p.aoPegar = (d) => { const q = p.naTela(C); if (pronto || hypot(d.x - q.x, d.y - q.y) > raio() * 1.35) return; pega = true; a0 = ang(d); p.mao(null); som.fx('tique', 0.3); if (!x.n) { m = ((a0 / (PI * 2)) * 720 + 720) % 720; poe(); } };
  p.aoMover = (d) => { if (!pega) return; const a = ang(d); if (x.n) { const k = atan2(sin(a - a0), cos(a - a0)); m += (k / (PI * 2)) * 60; } else m = ((a / (PI * 2)) * 720 + 720) % 720; a0 = a; poe(); const t = Math.floor(m / (x.n ? 5 : 30)); if (t !== tique) { tique = t; som.fx('tique', 0.16, 1.1); } };
  p.aoSoltar = () => { if (!pega) return; pega = false; m = (((round(m / passo) * passo) % 720) + 720) % 720; poe(); som.fx('toc', 0.35, 1.2); if (m === hora) pronto = true; else avisa('tm_quase'); };
  p.certo = () => { if (pega || pronto) return null; if (!x.n) return { de: ponta(m), para: ponta(hora) }; let f = (((hora - m) % 720) + 720) % 720; if (f > 360) f -= 720; const k = max(-20, min(20, f)); return { de: ponta(m), para: ponta(m + k) }; }; p.parado = 2;
  await p.ate(() => pronto); x.solta(); p.dica(''); tela.classList.add('certa'); som.brilho(); cab.luzes.visible = true; gira = 2.2; p.brilhos(C.clone(), 14); p.faz('palmas', 'capi'); await p.espera(0.9);
  // a alavanca desce com o dedo
  void p.diz('capi', 'tm_alavanca', false); p.dica('Puxe a alavanca!'); tela.classList.remove('on'); let k = 0, puxa = false, y0 = 0, k0 = 0, foi = false; const A0 = -0.5, A1 = 0.95, bola = (q: number): THREE_V => { const a = A0 + (A1 - A0) * q; return v3(1.32, 0.5 + cos(a) * 0.92, -0.62 + sin(a) * 0.92); };
  p.aoPegar = (d) => { const q = p.naTela(bola(k)); if (hypot(d.x - q.x, d.y - q.y) < 84) { puxa = true; y0 = d.y; k0 = k; som.fx('range1', 0.22); } }; p.aoMover = (d) => { if (puxa) k = max(k, min(1, k0 + (d.y - y0) / max(40, p.naTela(bola(1)).y - p.naTela(bola(0)).y))); }; p.aoSoltar = () => { puxa = false; };
  const volta = x.cada((dt) => { if (!puxa && !foi) k = max(0, k - dt * 1.4); if (k > 0.94) foi = true; cab.alavanca.rotation.x = A0 + (A1 - A0) * k; }); p.certo = () => (puxa || foi ? null : { de: bola(k), para: bola(1.12) }); p.parado = 1.6;
  await p.ate(() => foi); x.solta(); volta(); cab.alavanca.rotation.x = A1; p.dica(''); som.fx('pouso', 0.4, 1.1); som.fx('estrelas', 0.3); gira = 9; void p.diz('capi', 'tm_vai', false); capi.c.agir('comemora'); await p.espera(1.5);
  // o túnel do tempo
  const tu = tunel(), ano = x.html('tm-ano', '<small></small><b></b>'), num = ano.querySelector('b')!, hoje = new Date().getFullYear(); ano.querySelector('small')!.textContent = ep.frente ? 'Para o futuro!' : 'Para o passado!';
  await x.corte(() => { maquina(); limpa(x); tela.remove(); x.ceu(0x1e1a48, 1.5, 0xd8ccff, 0.95); tu.g.position.set(0, 1.75, 0); c.coisas.push(tu.g); p.grupo.add(tu.g); p.postas.push(tu.g); capi.c.raiz.position.set(0, 1.15, 0); capi.giro = capi.c.raiz.rotation.y = 0; capi.c.jeito = bracosAbertos; p.camera(0, 1.75, 0, 3.5, 4.6, 0, 0.02); });
  ano.classList.add('on'); som.fx('vupt3', 0.3, 0.7); let t = 0, w = 0; const DURA = 3.8, r = capi.c.raiz;
  const anda = x.cada((dt) => { t += dt; const v = 5 + 9 * sin(min(1, t / DURA) * PI); tu.passo(dt, ep.frente ? -v * 0.9 : v); r.position.set(sin(t * 1.3) * 0.22, 1.15 + sin(t * 2.1) * 0.13, 0); r.rotation.set(sin(t * 1.7) * 0.12, sin(t * 0.9) * 0.4, sin(t * 1.5) * 0.16); capi.giro = r.rotation.y; num.textContent = anoNoTunel(ep, t / DURA, hoje); num.classList.toggle('longo', num.textContent!.length > 5); if ((w -= dt) < 0 && t < DURA * 0.85) { w = 0.34; som.fx('tique', 0.2, 0.8 + t * 0.12); } });
  await p.ate(() => t > DURA); som.fx('carrilhao', 0.3); await p.espera(0.5);
  await x.corte(() => { anda(); limpa(x); ano.remove(); capi.c.jeito = null; r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); });
}
type THREE_V = ReturnType<typeof v3>;

export function maquinaDoTempo(m: Mesa) {
  const { e, som } = m, j = document.querySelector<HTMLElement>('#janela')!; let agora: Epoca | null = null, roda: Roda | null = null, onde = '';
  j.addEventListener('click', (ev) => { if (!(ev.target as HTMLElement).closest('[data-tempo]')) return; som.toque(); painel(); });
  const preso = (p: Epoca): number => fechadaAte(p, nivel(e.xp), e.tempo), foram = (): number => EPOCAS.filter((p) => e.tempo[p.id]).length;
  const fecha = (): void => { const b = j.querySelector<HTMLElement>('.fechar'); if (b) b.onclick = () => { som.toque(); m.fechaJanela(); }; };

  function painel(): void {
    j.className = 'on';
    j.innerHTML = `<div class="cartao ps-painel tm-painel-j"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>Máquina do Tempo</h2><div class="ps-lugares">${EPOCAS.map((p) => { const n = preso(p), q = n ? 0 : quantoVale(e, p); return `<button data-epoca="${p.id}" class="${n ? 'preso' : ''}"><img src="${capa(p)}" alt="" loading="lazy"><strong>${p.nome}</strong><small>${n ? `${I.cadeado}Nível ${n}` : e.tempo[p.id] ? p.oque : 'Época nova!'}</small>${q > 1 ? `<em>${MOEDA}${q}</em>` : ''}</button>`; }).join('')}</div>${museu()}</div>`;
    fecha(); j.querySelectorAll<HTMLElement>('[data-epoca]').forEach((b) => { b.onclick = () => { som.toque(); ficha(b.dataset.epoca!); }; });
  }
  /** A prateleira das lembranças: cinza enquanto ela não foi buscar. */
  function museu(nova = ''): string { return `<div class="tm-museu"><h3>Museu do tempo <b>${foram()} de ${EPOCAS.length}</b></h3><div>${EPOCAS.map((p) => `<span class="${e.tempo[p.id] ? 'tem' : ''}${p.id === nova ? ' nova' : ''}"><img src="${lembranca(p)}" alt="${e.tempo[p.id] ? p.lembranca : 'Ainda falta'}"></span>`).join('')}</div></div>`; }
  /** O cartão de uma época: o que tem lá, ou em que nível abre. */
  function ficha(id: string): void {
    const p = epocaTempo(id); if (!p) return; const n = preso(p), q = n ? 0 : quantoVale(e, p); j.className = 'on';
    j.innerHTML = `<div class="cartao ps-ficha"><button class="redondo fechar" aria-label="Fechar">${I.fechar}</button><h2>${p.nome}</h2><img class="ps-capa${n ? ' preso' : ''}" src="${capa(p)}" alt=""><p>${p.oque}</p>${n ? `<div class="ps-trava">${I.cadeado}<b>Abre no nível ${n}</b></div>` : `${q > 1 ? `<div class="rp-ganho">${MOEDA}<b>+${q}</b></div>` : ''}<button class="acao verde" id="tm-vai"><span>Vamos!</span></button>`}</div>`;
    fecha(); const b = j.querySelector<HTMLElement>('#tm-vai'); if (b) b.onclick = () => { som.toque(); m.fechaJanela(); comeca(id); };
    if (n) som.nao();
  }
  function comeca(id: string): void { const p = epocaTempo(id); if (!p || agora || preso(p)) return;
    const [gente, faz] = CENAS[id]; agora = p; let ok = false;
    m.palquinho(['capi', ...gente], async (q: Palco) => { const x = roda = new Roda(q); try { onde = 'maquina'; await viaja(x, p, !foram()); onde = id; await faz(x); ok = true; } finally { onde = ''; x.fecha(); roda = null; if (!ok) agora = null; } }, () => { if (ok) fim(p); });
  }
  function fim(p: Epoca): void {
    const nova = !e.tempo[p.id], q = paga(e, motivoTempo(p.id), VALOR) + (nova ? NOVO : 0); e.tempo[p.id] = (e.tempo[p.id] ?? 0) + 1; const cheio = foram() === EPOCAS.length && !e.tempo.museu; if (cheio) e.tempo.museu = 1;
    m.umaVez('viajou'); m.alegra(nova ? 25 : 15); m.premio(nova ? 22 : 8, q + (cheio ? MUSEU : 0), 'tempo'); m.salva(); m.pinta(); som.brilho(); j.className = 'on';
    j.innerHTML = `<div class="cartao rp-fim ps-fim tm-fim"><h2>${cheio ? 'Museu completo!' : p.nome}</h2>${nova ? `<div class="tm-lembranca"><img src="${lembranca(p)}" alt=""><b>${p.lembranca}</b></div>` : `<img class="rp-foto" src="${capa(p)}" alt="">`}<strong>${p.licao}</strong><blockquote>${p.verso[0]}</blockquote><cite>${p.verso[1]}</cite>${q ? `<div class="rp-ganho">${MOEDA}<b>+${q + (cheio ? MUSEU : 0)}</b></div>` : ''}${nova ? museu(p.id) : ''}<button class="acao verde" id="rp-ok"><span>Oba!</span></button></div>`;
    if (nova) setTimeout(() => m.fala(cheio ? 'tm_museu' : 'tm_novo', 'capi'), 350);
    document.querySelector<HTMLElement>('#rp-ok')!.onclick = () => { som.toque(); m.fechaJanela(); agora = null; m.cortina(() => m.sai()); };
  }
  return { painel, ficha, comeca, preso, get agora() { return agora; }, get roda() { return roda; }, get onde() { return onde; } };
}
