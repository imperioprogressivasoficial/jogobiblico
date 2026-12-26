/** Configurações do aparelho (valem para todos os jogadores) e a área dos pais. */
import { seguro } from './texto';
import { I } from './icones';
import { abre, guarda as guardaCopia, traz, type Trazido } from './cofre';
import { passe } from './compra';
import { aprendido, rotinaNova, type Rotina } from './aprende';
import { apagarPerfil, espiar, larga, perfis } from './dados';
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

export function telaAjustes(m: { som: Som; fecha(): void; prova(c: Canal): void; troca(): void; /** O adulto vê o passe lendário. */ passe(volta: () => void): void; apagou(id: string): void; temas(): void; nomeDoJogo(id: string): string; /** Muda o que ela aprendeu da rotina de uma criança. */ habitos(id: string, f: (e: { habitos: Rotina }) => void): void; /** Nome, figurinha e idade de quem está jogando. */ jogador(volta: () => void): void; /** Guarda o jogo antes de mostrar o resumo. */ salva(): void }): void {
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
    cartao(`<h2>Área dos pais</h2><p class="menor">${passe.mostra() ? 'Sem anúncios. A única compra é o Passe lendário, e só o adulto chega nela.' : 'Sem anúncios e sem compras.'} Tudo fica salvo só neste aparelho.${location.hostname.startsWith('appassets.') ? '' : ' No Em dupla não há conversa, e nenhum nome é enviado.'}</p>
      <h3>Jogadores</h3><ul class="jogadores">${!l.length ? '<li><span>Nenhum jogador</span></li>' : l.map((p) => `<li><span>${seguro(p.jogador)}</span><div><button class="ve" data-ve="${p.id}">Ver resumo</button><button data-apaga="${p.id}">Apagar</button></div></li>`).join('')}</ul>
      ${GUARDA ? `<h3>Guardar o jogo</h3><p class="menor">Faça uma cópia para não perder nada, ou para continuar em outro celular.</p><div class="lado-a-lado"><button class="acao verde" id="b-copia" ${l.length ? '' : 'disabled'}><span>Guardar cópia</span></button><button class="acao azul" id="b-trazer"><span>Trazer cópia</span></button></div>` : ''}
      ${passe.mostra() ? `<h3>Passe da Capivara</h3><button class="acao azul" id="b-passe"><span>${passe.dono() ? 'O passe já é da família' : passe.pendente() ? 'Pagamento em análise' : 'Ver o Passe lendário'}</span></button>` : ''}
      <h3>Parar para descansar</h3><div class="abas tempos">${DESCANSOS.map((d) => `<button data-tempo="${d}" aria-selected="${d === opcoes.descanso}">${d ? `${d} min` : 'Nunca'}</button>`).join('')}</div>
      <div class="lado-a-lado"><button class="acao verde" id="b-senha"><span>${temSenha() ? 'Trocar senha' : 'Criar senha'}</span></button><button class="acao azul" id="b-privacidade"><span>Privacidade</span></button></div>${temSenha() ? '<button class="texto" id="b-semsenha">Tirar a senha</button>' : ''}<button class="texto" id="b-creditos">Créditos</button><small>Versão ${__VERSAO__}</small>`, principal);
    j.querySelectorAll<HTMLElement>('[data-apaga]').forEach((b) => { b.onclick = () => { som.toque(); apaga(b.dataset.apaga!); }; });
    j.querySelectorAll<HTMLElement>('[data-ve]').forEach((b) => { b.onclick = () => { som.toque(); const p = l.find((x) => x.id === b.dataset.ve)!; crianca(p.id, p.jogador); }; });
    j.querySelectorAll<HTMLElement>('[data-tempo]').forEach((b) => { b.onclick = () => { som.toque(); mudaOpcao('descanso', Number(b.dataset.tempo)); zeraTempo(); pais(); }; });
    if (GUARDA) {
      clica('#b-copia', () => { m.salva(); void guardaCopia().then((ok) => { if (ok) som.faz('confirma'); }); });
      clica('#b-trazer', () => {
        const f = Object.assign(document.createElement('input'), { type: 'file', accept: '.txt,text/plain' });
        f.onchange = () => { if (f.files?.[0]) void abre(f.files[0]).then(traga); };
        f.hidden = true;
        j.append(f); // solto, o iPhone às vezes esquece dele
        f.click();
      });
    }
    if (passe.mostra()) clica('#b-passe', () => m.passe(pais));
    clica('#b-senha', () => criaSenha(som, pais));
    if (temSenha()) clica('#b-semsenha', () => { tiraSenha(); pais(); });
    clica('#b-privacidade', () => void texto('privacidade'));
    clica('#b-creditos', () => void texto('creditos'));
  }
  /** O resumo de uma criança: escola, escolhas e a rotina que a capibara aprendeu. */
  function crianca(id: string, nome: string): void {
    const x = espiar(id), l = aprendido(x, m.nomeDoJogo), liga = x.habitos.on;
    cartao(`<h2>${seguro(nome)}</h2>${resumo(x)}<h3>A rotina que ela aprendeu</h3>${l.length ? `<ul class="saberes rotina">${l.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ul>` : '<p class="menor">Nada ainda. Ela aprende com as respostas da criança.</p>'}
      <div class="opcao"><span><strong>Aprender a rotina</strong><em>Ela pergunta do café, do almoço e do jantar. Fica só neste aparelho.</em></span><button class="chave" role="switch" id="b-aprende" aria-label="Aprender a rotina" aria-checked="${liga}"><i></i></button></div>${l.length ? '<button class="texto" id="b-esquece">Esquecer o que aprendeu</button>' : ''}`, pais);
    clica('#b-aprende', () => { m.habitos(id, (e) => { e.habitos.on = !liga; }); crianca(id, nome); });
    if (l.length) clica('#b-esquece', () => { m.habitos(id, (e) => { e.habitos = { ...rotinaNova(), on: liga }; }); crianca(id, nome); });
  }
  /** Guardar uma cópia do jogo num arquivo, e trazer de volta. Só aparece onde o aparelho sabe guardar arquivo. */
  const GUARDA = 'aparelho' in window || (location.protocol.startsWith('http') && !location.hostname.startsWith('appassets.'));
  function traga(l: Trazido[]): void {
    if (!l.length) { cartao('<h2>Não deu certo</h2><p>Este arquivo não é uma cópia do Capibara, ou estragou no caminho.</p>', pais); som.nao(); return; }
    const troca = l.filter((p) => p.troca);
    cartao(`<h2>Trazer estes jogos?</h2><ul class="jogadores">${l.map((p) => `<li><span>${seguro(p.jogador)}</span></li>`).join('')}</ul>${troca.length ? `<p>${troca.map((p) => seguro(p.jogador)).join(' e ')} já ${troca.length > 1 ? 'estão' : 'está'} neste aparelho. O jogo daqui será trocado pelo da cópia.</p>` : ''}<button class="acao verde" id="b-sim"><span>Trazer</span></button><button class="texto" id="b-fica">Agora não</button>`, pais);
    clica('#b-fica', pais);
    clica('#b-sim', () => { larga(); traz(l); location.reload(); });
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
