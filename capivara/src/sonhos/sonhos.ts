/** Quando ela dorme, uma nuvem de sonho aparece em cima dela: um toque e a criança entra. Cada sonho é um mundo, e nenhum se repete no mesmo dia. */
import type { Estado } from '../dados';
import { nivel } from '../dados';
import { paga } from '../dinheiro';
import { faixaDe } from '../esperto';
import { I } from '../icones';
import type { Fora, Jogo, Nivel, Palco } from '../jogos/nucleo';
import { viu } from '../jornada';
import type { Som } from '../som';
import { aconteceu, inedito } from '../variar';
import { ceuPintado } from './base';
import { SONHOS, type FichaSonho } from './lista';
import './sonhos.css';

export interface MesaSonhos {
  e: Estado; som: Som; arte(n: string): string; fala(id: string): Promise<number>; premio(xp: number, moedas: number, motivo: string): void; salva(): void;
  jogos: { fora(x: Jogo, n: Nivel, fase: number, f: Fora): Palco; desmonta(): void };
  /** Está dormindo na cama, sem anjo chamando e sem janela aberta? */ dormindo(): boolean;
  /** O sonho pode aparecer sozinho (nos testes, só quando pedem). */ solto: boolean;
  cortina(f: () => unknown): void; fechaJanela(): void;
  /** Apaga a noite do quarto enquanto ela sonha, e acende de novo na volta. */ entrou(): void; voltou(): void; /** Abaixa a câmera para a nuvem caber em cima dela (ou volta ao normal). */ espaco(sim: boolean): void;
}
const sorteado = <T>(l: T[]): T => l[Math.floor(Math.random() * l.length)];
const FALAS = ['so_vem', 'so_vem2', 'so_vem3'];

export function sonhos(m: MesaSonhos) {
  const { e, som } = m;
  const nuvem = document.createElement('button');
  nuvem.id = 'sonho'; nuvem.hidden = true;
  document.querySelector('#ui')!.append(nuvem);
  let t = 0, este: FichaSonho | null = null, dentro: FichaSonho | null = null, indo = false, ja = false, fase = 0;

  /** Um sonho que ainda não veio hoje; os que ela nunca teve passam na frente. */
  function escolhe(): FichaSonho | null {
    const l = SONHOS.filter((x) => nivel(e.xp) >= x.abre && inedito(`so_${x.id}`));
    const novos = l.filter((x) => !e.sonhos[x.id]);
    return l.length ? sorteado(novos.length ? novos : l) : null;
  }
  function oferece(x: FichaSonho): void {
    este = x; t = 0; ja = true;
    nuvem.innerHTML = `<i></i><i></i><i></i><span><img src="./sonhos/${x.id}.webp" alt=""></span><b>Entrar no sonho</b>`;
    nuvem.setAttribute('aria-label', `Entrar no sonho: ${x.nome}`);
    nuvem.hidden = false; nuvem.className = ''; document.body.classList.add('com-sonho'); m.espaco(true);
    som.faz('brilho');
    void m.fala(sorteado(FALAS));
  }
  function some(): void { if (nuvem.hidden) return; nuvem.classList.add('vai'); este = null; document.body.classList.remove('com-sonho'); if (m.dormindo()) m.espaco(false); setTimeout(() => { if (!este) nuvem.hidden = true; }, 420); }
  nuvem.onclick = () => { const x = este; if (!x || indo) return; som.toque(); entra(x); };

  function entra(x: FichaSonho, f?: number, n: Nivel = faixaDe(e)): void {
    indo = true; aconteceu(`so_${x.id}`);
    m.cortina(() => {
      indo = false; este = null; nuvem.hidden = true; document.body.classList.remove('com-sonho');
      abre(x, f ?? Math.floor(Math.random() * 12), n);
    });
  }
  function abre(x: FichaSonho, f: number, n: Nivel): Palco {
    m.entrou(); dentro = x; fase = f;
    document.body.classList.add('sonhando');
    const jogo: Jogo = { id: `so_${x.id}`, nome: x.nome, abre: x.abre, foco: 50, icone: 'm_estrela', cria: x.cria };
    return m.jogos.fora(jogo, n, f, { ceu: ceuPintado(x.ceu, x.estrelas, x.parte), nevoa: x.nevoa, musica: x.musica, primeira: !e.sonhos[x.id], foto: m.arte('m_estrela'), fim: (q, pontos) => acabou(x, q, pontos), sai: () => { som.toque(); m.cortina(volta); } });
  }
  /** De volta à cama, ainda dormindo. */
  function volta(): void {
    if (!dentro) return;
    dentro = null;
    m.jogos.desmonta(); m.fechaJanela();
    document.body.classList.remove('sonhando');
    e.sono = Math.min(100, e.sono + 35); // sonhar também descansa
    m.voltou(); m.salva();
  }
  function acabou(x: FichaSonho, estrelas: number, pontos: number): void {
    const novo = !e.sonhos[x.id];
    e.sonhos[x.id] = Math.max(e.sonhos[x.id] ?? 0, estrelas);
    viu(e, 'sonhou');
    const moedas = paga(e, `sonho_${x.id}`, 3 + estrelas * 2 + (novo ? 5 : 0)), xp = 6 + estrelas * 3 + (novo ? 6 : 0), tem = SONHOS.filter((q) => e.sonhos[q.id]).length;
    m.salva();
    const j = document.querySelector<HTMLElement>('#janela')!;
    j.className = 'on brincar sonhou';
    j.innerHTML = `<div class="cartao fim"><h2>${novo ? 'Sonho novo!' : 'Que sonho lindo!'}</h2><div class="ganhou">${[0, 1, 2].map((i) => `<img src="${m.arte('m_estrela')}" class="${i < estrelas ? '' : 'falta'}" alt="">`).join('')}</div>
      <div class="placa"><div><img src="${m.arte('m_estrela')}" alt=""><b>${pontos}</b></div>${moedas ? `<div>${I.moeda}<b>+${moedas}</b></div>` : ''}</div>
      <p class="recorde">Meus sonhos: ${tem} de ${SONHOS.length}</p><div class="so-album">${SONHOS.map((q) => (e.sonhos[q.id] ? `<i class="${q.id === x.id ? 'este' : ''}"><img src="./sonhos/${q.id}.webp" alt="${q.nome}"></i>` : '<i class="falta">?</i>')).join('')}</div>
      <button class="acao verde" id="b-chega"><img src="${m.arte('sono')}" alt=""><span>Continuar</span></button></div>`;
    for (let i = 0; i < estrelas; i++) setTimeout(() => { if (dentro === x) som.sino([659, 784, 1047][i]); }, 380 + i * 330);
    let pago = false;
    const fecha = () => { if (pago) return; pago = true; som.toque(); m.cortina(() => { volta(); m.premio(xp, moedas, `sonho_${x.id}`); m.salva(); }); };
    document.querySelector<HTMLElement>('#b-chega')!.onclick = fecha;
  }

  return {
    get dentro(): string { return dentro?.id ?? ''; },
    get nuvem(): string { return este?.id ?? ''; },
    /** Com a nuvem na tela, ela dorme mais um pouquinho para dar tempo de tocar. */
    segura: (): boolean => (!!este && t < 9) || indo || !!dentro,
    passo(dt: number): void {
      if (dentro || indo) return;
      if (!m.dormindo()) { if (este) some(); t = 0; ja = false; return; }
      t += dt;
      if (este) { if (t > 9) some(); return; }
      if (!ja && m.solto && t > 1.8) { const x = escolhe(); if (x) oferece(x); else ja = true; }
    },
    sai: (): void => { if (dentro) m.cortina(volta); },
    /** Só para testes e fotos. */
    oferece: (id: string) => oferece(SONHOS.find((x) => x.id === id)!), escolhe: () => escolhe()?.id ?? null, lista: () => SONHOS.map((x) => x.id), fase: () => fase,
    direto: (id: string, n: Nivel = 0, f = 0): Palco => { if (dentro) { m.jogos.desmonta(); dentro = null; } return abre(SONHOS.find((x) => x.id === id)!, f, n); },
  };
}
