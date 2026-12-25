/** Configurações do aparelho (valem para todos os jogadores) e a área dos pais. */
import { seguro } from './texto';
import { I } from './icones';
import { apagarPerfil, espiar, perfis } from './dados';
import { DESCANSOS, mudaOpcao, opcoes, treme, zeraTempo } from './opcoes';
import { criaSenha, porta, resumo, temSenha, tiraSenha } from './pais';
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

export function telaAjustes(m: { som: Som; fecha(): void; prova(c: Canal): void; troca(): void; apagou(id: string): void; temas(): void; /** Nome, figurinha e idade de quem está jogando. */ jogador(volta: () => void): void; /** Guarda o jogo antes de mostrar o resumo. */ salva(): void }): void {
  const { som } = m;
  const j = document.querySelector<HTMLElement>('#janela')!;
  const cartao = (html: string, volta?: () => void) => {
    j.className = 'on ajustes';
    j.innerHTML = `<div class="cartao"><button class="redondo fechar" aria-label="${volta ? 'Voltar' : 'Fechar'}">${volta ? I.volta : I.fechar}</button>${html}</div>`;
    j.querySelector<HTMLElement>('.fechar')!.onclick = () => { som.toque(); (volta ?? m.fecha)(); };
  };
  const clica = (q: string, f: () => void) => { j.querySelector<HTMLElement>(q)!.onclick = () => { som.toque(); f(); }; };

  function principal(): void {
    cartao(`<h2>Configurações</h2>${CANAIS.map(([c, nome, icone]) => `<div class="canal" data-canal="${c}"><span class="ic">${icone}</span><label for="v-${c}">${nome}</label>${c === 'musica' ? `<button class="outra" id="b-outra" aria-label="Outra música">${I.pula}</button>` : ''}<button class="chave" role="switch" aria-label="${nome}"><i></i></button><input id="v-${c}" type="range" min="5" max="100" step="5" aria-label="Volume: ${nome}"></div>`).join('')}<div class="lado-a-lado"><button class="acao ouro" id="b-temas"><span>Temas</span></button><button class="acao verde" id="b-mais"><span>Mais opções</span></button></div><div class="lado-a-lado"><button class="acao azul" id="b-eu"><span>Meu jogador</span></button><button class="acao azul" id="b-trocar"><span>Trocar</span></button></div><button class="texto" id="b-pais">Área dos pais</button>`);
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
    clica('#b-outra', () => { if (!som.ajustes.musica.ligado) j.querySelector<HTMLElement>('[data-canal=musica] .chave')!.click(); else som.outra(); });
    clica('#b-mais', mais);
    clica('#b-temas', m.temas);
    clica('#b-trocar', m.troca);
    clica('#b-eu', () => m.jogador(principal));
    clica('#b-pais', () => porta({ som, titulo: 'Para adultos', segue: pais, volta: principal }));
  }
  function mais(): void {
    const linhas = [['legenda', 'Balão com o texto', 'Mostra o que ela fala'], ['treme', 'Tremidinha', 'O celular treme de leve'], ['leve', 'Imagem leve', 'Gasta menos bateria']] as const;
    cartao(`<h2>Mais opções</h2>${linhas.map(([k, n, d]) => `<div class="opcao"><span><strong>${n}</strong><em>${d}</em></span><button class="chave" role="switch" data-op="${k}" aria-label="${n}" aria-checked="${opcoes[k]}"><i></i></button></div>`).join('')}`, principal);
    j.querySelectorAll<HTMLElement>('[data-op]').forEach((b) => { b.onclick = () => { const k = b.dataset.op as 'legenda' | 'treme' | 'leve'; mudaOpcao(k, !opcoes[k]); b.setAttribute('aria-checked', String(opcoes[k])); som.toque(); if (k === 'treme') treme(40); }; });
  }
  function pais(): void {
    m.salva();
    const l = perfis();
    cartao(`<h2>Área dos pais</h2><p class="menor">Sem anúncios e sem compras. Tudo fica salvo só neste aparelho.${location.hostname.startsWith('appassets.') ? '' : ' No Em dupla não há conversa, e nenhum nome é enviado.'}</p>
      <h3>Jogadores</h3><ul class="jogadores">${!l.length ? '<li><span>Nenhum jogador</span></li>' : l.map((p) => `<li><span>${seguro(p.jogador)}</span><div><button class="ve" data-ve="${p.id}">Ver resumo</button><button data-apaga="${p.id}">Apagar</button></div></li>`).join('')}</ul>
      <h3>Parar para descansar</h3><div class="abas tempos">${DESCANSOS.map((d) => `<button data-tempo="${d}" aria-selected="${d === opcoes.descanso}">${d ? `${d} min` : 'Nunca'}</button>`).join('')}</div>
      <div class="lado-a-lado"><button class="acao verde" id="b-senha"><span>${temSenha() ? 'Trocar senha' : 'Criar senha'}</span></button><button class="acao azul" id="b-privacidade"><span>Privacidade</span></button></div>${temSenha() ? '<button class="texto" id="b-semsenha">Tirar a senha</button>' : ''}<button class="texto" id="b-creditos">Créditos</button><small>Versão ${__VERSAO__}</small>`, principal);
    j.querySelectorAll<HTMLElement>('[data-apaga]').forEach((b) => { b.onclick = () => { som.toque(); apaga(b.dataset.apaga!); }; });
    j.querySelectorAll<HTMLElement>('[data-ve]').forEach((b) => { b.onclick = () => { som.toque(); const p = l.find((x) => x.id === b.dataset.ve)!; cartao(`<h2>${seguro(p.jogador)}</h2>${resumo(espiar(p.id))}`, pais); }; });
    j.querySelectorAll<HTMLElement>('[data-tempo]').forEach((b) => { b.onclick = () => { som.toque(); mudaOpcao('descanso', Number(b.dataset.tempo)); zeraTempo(); pais(); }; });
    clica('#b-senha', () => criaSenha(som, pais));
    if (temSenha()) clica('#b-semsenha', () => { tiraSenha(); pais(); });
    clica('#b-privacidade', () => void texto('privacidade'));
    clica('#b-creditos', () => void texto('creditos'));
  }
  function apaga(id: string): void {
    const p = perfis().find((x) => x.id === id);
    if (!p) return pais();
    cartao(`<h2>Apagar ${seguro(p.jogador)}?</h2><p>A capivara, as moedas e tudo o que foi conquistado somem para sempre.</p><button class="acao perigo" id="b-apaga"><span>Apagar</span></button><button class="texto" id="b-fica">Não apagar</button>`, pais);
    clica('#b-fica', pais);
    clica('#b-apaga', () => { apagarPerfil(id); m.apagou(id); pais(); });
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
