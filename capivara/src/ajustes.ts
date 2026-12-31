/** Configurações do aparelho (valem para todos os jogadores) e a área dos pais. */
import { nivelDe, type Forca } from './forca';
import { MODOS, NOMES, pedeInclina, temInclina, type Modo } from './jogos/volante';
import { seguro } from './texto';
import { I } from './icones';
import { passe } from './compra';
import { aprendido, rotinaNova, type Rotina } from './aprende';
import { espiar, nivel, perfis } from './dados';
import { carinha, salvoEm, telaContas } from './contas';
import { CAMAS, DESCANSOS, GRAFICOS, LIMITES, mudaOpcao, opcoes, treme, zeraTempo, type Opcoes } from './opcoes';
import { criaSenha, painel, porta, temSenha, tiraSenha } from './pais';
import type { Canal, Som } from './som';

export type Ajustes = Record<Canal, { ligado: boolean; volume: number }>;
const CHAVE = 'capivara.ajustes';
const CANAIS: [Canal, string, string][] = [['musica', 'Música', I.nota], ['efeitos', 'Sons', I.som], ['voz', 'Voz', I.voz]];

export function lerAjustes(): Ajustes {
  const a: Ajustes = { musica: { ligado: true, volume: 70 }, efeitos: { ligado: true, volume: 80 }, voz: { ligado: true, volume: 100 } };
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Ajustes>;
    for (const [c] of CANAIS) {
      const v = s?.[c];
      if (v && typeof v.ligado === 'boolean' && Number.isFinite(v.volume)) a[c] = { ligado: v.ligado, volume: Math.min(100, Math.max(5, v.volume)) };
    }
  } catch { /* usa o padrão */ }
  return a;
}
const guarda = (a: Ajustes) => { try { localStorage.setItem(CHAVE, JSON.stringify(a)); } catch { /* navegação privada */ } };

/** Uma linha de ligar e desligar. */
type Linha = readonly [k: keyof Opcoes, nome: string, diz: string];
const TELA: Linha[] = [['legenda', 'Balão com o texto', 'Mostra o que ela fala'], ['letrona', 'Letras grandes', 'O balão e os textos crescem'], ['acesa', 'Tela sempre acesa', 'Não apaga durante o jogo']];
/** Os ajustes de gráficos, um por um. */
const DESENHO: [k: (typeof GRAFICOS)[number], nome: string, diz: string][] = [['imagem', 'Imagem', 'Mais nítida ou mais leve'], ['sombras', 'Sombras', 'Mais finas ou mais simples'], ['pelos', 'Pelos', 'Mais fofinhos ou mais lisos'], ['anima', 'Animações', 'Brilhos e movimento']];
const JEITO: Linha[] = [['treme', 'Tremidinha', 'O celular treme de leve'], ['canhoto', 'Sou canhoto', 'Troca os botões de lado'], ['baixinho', 'Baixinho à noite', 'Das 20h às 7h, metade do som']];

export interface Mesa {
  som: Som; fecha(): void; prova(c: Canal): void; troca(): void; /** O adulto vê o passe lendário. */ passe(volta: () => void): void; apagou(id: string): void; mudouNome(id: string): void; temas(): void; radio(): void; nomeDoJogo(id: string): string;
  /** Muda o que ela aprendeu da rotina de uma criança. */ habitos(id: string, f: (e: { habitos: Rotina }) => void): void; /** Nome, figurinha e idade de quem está jogando. */ jogador(volta: () => void): void; /** Guarda o jogo antes de mostrar o resumo. */ salva(): void;
  /** Quem está jogando agora. */ quem(): { id: string; jogador: string } | undefined; /** Mudou uma opção da tela. */ mudou(k: keyof Opcoes): void; /** O que o aparelho aguenta: mostra o nível que o automático está usando. */ forca(): Forca; /** Ver o filme de novo. */ filme(): void; /** Aprender a jogar outra vez. */ ensina(): void;
}
/** O rádio foi ligado com a música desligada: ela volta. */
export function ligaMusica(som: Som): void { const a = som.ajustes.musica; if (a.ligado) return; som.ajustes.musica = { ...a, ligado: true }; som.regula(); guarda(som.ajustes); }
export function telaAjustes(m: Mesa): void {
  const { som } = m;
  const j = document.querySelector<HTMLElement>('#janela')!;
  const cartao = (html: string, volta?: () => void) => {
    j.className = 'on ajustes';
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="${volta ? 'Voltar' : 'Fechar'}">${volta ? I.volta : I.fechar}</button>${html}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); (volta ?? m.fecha)(); };
  };
  const clica = (q: string, f: () => void) => { j.querySelector<HTMLElement>(q)!.onclick = () => { som.toque(); f(); }; };

  function principal(): void {
    m.salva();
    const p = m.quem(), s = p && espiar(p.id);
    cartao(`<h2>Configurações</h2>${p && s ? `<div class="ficha">${carinha(p.id, p.jogador)}<div><strong>${seguro(p.jogador)}</strong><span>${seguro(s.nome)}, nível ${nivel(s.xp)}</span><em>${salvoEm(s.quando)}</em></div><p><button id="b-eu">Mudar</button><button id="b-trocar">Trocar</button></p></div>` : ''}
      ${CANAIS.map(([c, nome, icone]) => `<div class="canal" data-canal="${c}"><span class="ic">${icone}</span><label for="v-${c}">${nome}</label>${c === 'musica' ? `<button class="outra" id="b-ouve" aria-label="Rádio"><img src="./fotos/gr_radio.webp" alt=""></button>` : ''}<button class="chave" role="switch" aria-label="${nome}"><i></i></button><input id="v-${c}" type="range" min="5" max="100" step="5" aria-label="Volume: ${nome}"></div>`).join('')}
      <div class="lado-a-lado"><button class="acao ouro" id="b-temas"><span>Temas</span></button><button class="acao ouro" id="b-grafico"><span>Gráficos</span></button><button class="acao verde" id="b-tela"><span>Tela</span></button><button class="acao verde" id="b-jeito"><span>Jeito de jogar</span></button><button class="acao azul" id="b-contas"><span>Contas</span></button><button class="acao azul" id="b-pais"><span>Área dos pais</span></button></div>`);
    for (const [c] of CANAIS) {
      const d = j.querySelector<HTMLElement>(`[data-canal=${c}]`)!;
      const chave = d.querySelector<HTMLElement>('.chave')!;
      const barra = d.querySelector('input')!;
      const pinta = () => {
        const v = som.ajustes[c];
        chave.setAttribute('aria-checked', String(v.ligado));
        d.classList.toggle('desligado', !v.ligado);
        barra.value = String(v.volume);
        barra.style.setProperty('--v', `${((v.volume - 5) / 95) * 100}%`);
      };
      const muda = (v: Ajustes[Canal]) => { som.ajustes[c] = v; som.regula(); guarda(som.ajustes); pinta(); };
      chave.onclick = () => { muda({ ...som.ajustes[c], ligado: !som.ajustes[c].ligado }); som.toque(); if (som.ajustes[c].ligado) m.prova(c); };
      barra.oninput = () => muda({ ligado: true, volume: Number(barra.value) });
      barra.onchange = () => m.prova(c);
      pinta();
    }
    // desligada, o botão liga a música de novo
    clica('#b-ouve', m.radio);
    clica('#b-temas', m.temas);
    clica('#b-grafico', graficos);
    clica('#b-tela', () => ligas('Tela', TELA));
    clica('#b-jeito', () => ligas('Jeito de jogar', JEITO, `<div class="graf"><span><strong>Dirigir</strong><em>Nos jogos de carro</em></span><div class="trinca" role="group" aria-label="Dirigir">${MODOS.filter((q) => q !== 'inclina' || temInclina()).map((q) => `<button data-dirige="${q}" aria-pressed="${(opcoes.volante || 'dedo') === q}">${NOMES[q]}</button>`).join('')}</div></div><div class="lado-a-lado"><button class="acao azul" id="b-filme"><span>Ver a abertura</span></button><button class="acao azul" id="b-ensina"><span>Como se joga</span></button></div>`, () => { const pinta = () => j.querySelectorAll<HTMLElement>('[data-dirige]').forEach((b) => b.setAttribute('aria-pressed', String((opcoes.volante || 'dedo') === b.dataset.dirige))); j.querySelectorAll<HTMLElement>('[data-dirige]').forEach((b) => { b.onclick = async () => { som.toque(); const q = b.dataset.dirige as Modo; if (q === 'inclina' && !(await pedeInclina())) { b.setAttribute('disabled', ''); return; } mudaOpcao('volante', q); pinta(); }; }); clica('#b-filme', m.filme); clica('#b-ensina', m.ensina); }));
    clica('#b-contas', () => porta({ som, titulo: 'Para adultos', segue: () => contas(principal), volta: principal }));
    clica('#b-pais', () => porta({ som, titulo: 'Para adultos', segue: pais, volta: principal }));
    if (p) { clica('#b-trocar', m.troca); clica('#b-eu', () => m.jogador(principal)); }
  }
  const contas = (volta: () => void) => telaContas({ som, salva: m.salva, apagou: m.apagou, mudouNome: m.mudouNome, volta });
  /** Gráficos: o geral muda tudo; embaixo, cada parte pode ficar no nível que a pessoa quiser. */
  function graficos(): void {
    const N = ['Baixo', 'Médio', 'Alto'], geral = GRAFICOS.slice(1).every((k) => opcoes[k] < 0);
    const nivel = (k: string, n: number, nome: string, on: boolean) => `<button data-graf="${k}:${n}" aria-pressed="${on}">${nome}</button>`;
    cartao(`<h2>Gráficos</h2><div class="trinca geral">${nivel('grafico', -1, 'Automático', geral && opcoes.grafico < 0)}${N.map((x, i) => nivel('grafico', i, x, geral && opcoes.grafico === i)).join('')}</div>
      ${DESENHO.map(([k, nome, diz]) => `<div class="graf"><span><strong>${nome}</strong><em>${diz}</em></span><div class="trinca" role="group" aria-label="${nome}">${N.map((x, i) => nivel(k, i, x, nivelDe(k as 'sombras', m.forca()) === i)).join('')}</div></div>`).join('')}
      <p class="menor">Se o jogo ficar lento, escolha Automático.</p>`, principal);
    j.querySelectorAll<HTMLElement>('[data-graf]').forEach((b) => { b.onclick = () => {
      som.toque();
      const [k, n] = b.dataset.graf!.split(':') as [(typeof GRAFICOS)[number], string];
      // o geral apaga os ajustes separados: volta tudo para o mesmo nível
      if (k === 'grafico') GRAFICOS.forEach((x) => mudaOpcao(x, -1));
      mudaOpcao(k, Number(n)); m.mudou(k); graficos();
    }; });
  }
  function ligas(titulo: string, l: Linha[], fim = '', liga?: () => void): void {
    cartao(`<h2>${titulo}</h2>${l.map(([k, n, d]) => `<div class="opcao"><span><strong>${n}</strong><em>${d}</em></span><button class="chave" role="switch" data-op="${k}" aria-label="${n}" aria-checked="${!!opcoes[k]}"><i></i></button></div>`).join('')}${fim}`, principal);
    j.querySelectorAll<HTMLElement>('[data-op]').forEach((b) => { b.onclick = () => { const k = b.dataset.op as 'legenda'; mudaOpcao(k, !opcoes[k]); b.setAttribute('aria-checked', String(opcoes[k])); som.toque(); if ((k as string) === 'treme') treme(40); m.mudou(k); }; });
    liga?.();
  }
  function pais(): void {
    m.salva();
    const l = perfis();
    cartao(`<h2>Área dos pais</h2><p class="menor">${passe.mostra() ? 'Sem anúncios. A única compra é o Passe lendário, e só o adulto chega nela.' : 'Sem anúncios e sem compras.'} Tudo fica salvo só neste aparelho.${location.hostname.startsWith('appassets.') ? '' : ' No Em dupla não há conversa, e nenhum nome é enviado.'}</p>
      <h3>Como estão indo</h3><ul class="fichas">${l.map((p) => { const s = espiar(p.id); return `<li>${carinha(p.id, p.jogador)}<div><strong>${seguro(p.jogador)}</strong><span>${s.nome ? `${seguro(s.nome)}, nível ${nivel(s.xp)}` : 'Ainda vai começar'}</span></div><button class="ve" data-ve="${p.id}">Ver painel</button></li>`; }).join('') || '<li class="vazia"><span>Nenhum jogador.</span></li>'}</ul>
      <div class="lado-a-lado"><button class="acao verde" id="b-pausas"><span>Tempo de tela</span></button><button class="acao azul" id="b-contas"><span>Contas</span></button><button class="acao verde" id="b-senha"><span>${temSenha() ? 'Trocar senha' : 'Criar senha'}</span></button><button class="acao azul" id="b-privacidade"><span>Privacidade</span></button></div>
      ${passe.mostra() ? `<h3>Passe da Capivara</h3><button class="acao azul" id="b-passe"><span>${passe.dono() ? 'O passe já é da família' : passe.pendente() ? 'Pagamento em análise' : 'Ver o Passe lendário'}</span></button>` : ''}
      ${temSenha() ? '<button class="texto" id="b-semsenha">Tirar a senha</button>' : ''}<button class="texto" id="b-creditos">Créditos</button><small>Versão ${__VERSAO__}</small>`, principal);
    j.querySelectorAll<HTMLElement>('[data-ve]').forEach((b) => { b.onclick = () => { som.toque(); const p = l.find((x) => x.id === b.dataset.ve)!; crianca(p.id, p.jogador); }; });
    if (passe.mostra()) clica('#b-passe', () => m.passe(pais));
    clica('#b-pausas', tempo);
    clica('#b-contas', () => contas(pais));
    clica('#b-senha', () => criaSenha(som, pais));
    if (temSenha()) clica('#b-semsenha', () => { tiraSenha(); pais(); });
    clica('#b-privacidade', () => void texto('privacidade'));
    clica('#b-creditos', () => void texto('creditos'));
  }
  /** Pausas, limite do dia e hora de dormir. Ao chegar a hora, ela se despede, e só o adulto libera mais. */
  function tempo(): void {
    const abas = (k: 'descanso' | 'limite' | 'cama', l: readonly number[], diz: (n: number) => string) => `<div class="abas tempos">${l.map((d) => `<button data-pausa="${k}:${d}" aria-selected="${d === opcoes[k]}">${d ? diz(d) : 'Livre'}</button>`).join('')}</div>`;
    const horas = (d: number) => (d < 60 ? `${d} min` : `${d / 60} h`);
    cartao(`<h2>Tempo de tela</h2><p class="menor">Quando chega a hora, ela se despede com carinho. Só um adulto libera mais meia hora.</p>
      <h3>Pausa para descansar a cada</h3>${abas('descanso', DESCANSOS, horas)}<h3>Por dia, cada criança</h3>${abas('limite', LIMITES, horas)}<h3>O jogo dorme às</h3>${abas('cama', CAMAS, (d) => `${d}h`)}`, pais);
    j.querySelectorAll<HTMLElement>('[data-pausa]').forEach((b) => { b.onclick = () => { som.toque(); const [k, v] = b.dataset.pausa!.split(':'); mudaOpcao(k as 'descanso', Number(v)); if (k === 'descanso') zeraTempo(); tempo(); }; });
  }
  /** O painel de uma criança: a semana, o que ela já sabe, os hábitos e a rotina que a capibara aprendeu. */
  function crianca(id: string, nome: string): void {
    const x = espiar(id), l = aprendido(x, m.nomeDoJogo), liga = x.habitos.on;
    cartao(`<h2>${seguro(nome)}</h2>${painel(x, nome)}<h3>A rotina que ela aprendeu</h3>${l.length ? `<ul class="saberes rotina">${l.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ul>` : '<p class="menor">Nada ainda. Ela aprende com as respostas da criança.</p>'}
      <div class="opcao"><span><strong>Aprender a rotina</strong><em>Ela pergunta do café, do almoço e do jantar. Fica só neste aparelho.</em></span><button class="chave" role="switch" id="b-aprende" aria-label="Aprender a rotina" aria-checked="${liga}"><i></i></button></div>${l.length ? '<button class="texto" id="b-esquece">Esquecer o que aprendeu</button>' : ''}`, pais);
    clica('#b-aprende', () => { m.habitos(id, (e) => { e.habitos.on = !liga; }); crianca(id, nome); });
    if (l.length) clica('#b-esquece', () => { m.habitos(id, (e) => { e.habitos = { ...rotinaNova(), on: liga }; }); crianca(id, nome); });
  }
  async function texto(qual: string): Promise<void> {
    let corpo = '<p>Não consegui abrir agora.</p>';
    try {
      const d = new DOMParser().parseFromString(await (await fetch(`./${qual}.html`)).text(), 'text/html');
      corpo = d.querySelector('main')?.innerHTML ?? corpo;
    } catch { /* mostra o aviso */ }
    cartao(`<div class="leitura">${corpo}</div>`, pais);
  }
  principal();
}
