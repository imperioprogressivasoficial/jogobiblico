/* Roda dentro da página, antes do jogo, só no app da Apple. */
(() => {
  const diz = (nome, recado) => webkit.messageHandlers[nome].postMessage(recado);

  // segurar o dedo numa figura não abre menu nem arrasta; endereços dos créditos viram texto comum
  const estilo = document.createElement('style');
  estilo.textContent = '* { -webkit-touch-callout: none; } img, a { -webkit-user-drag: none; } .leitura a { pointer-events: none; color: inherit; text-decoration: none; }';
  document.documentElement.append(estilo);

  // a página não sabe tremer no iPhone: quem treme é o app
  navigator.vibrate = (ms) => { diz('treme', Number([ms].flat()[0]) || 0); return true; };

  // "Guardar cópia" da Área dos pais e "Mandar a foto": o adulto já respondeu à pergunta dele, e quem abre a folha de compartilhar é o app
  window.aparelho = { guarda: (nome, texto) => diz('guarda', { nome, texto }), foto: (nome, dados) => diz('foto', { nome, dados }) };

  // tela grande (iPad): o jogo inteiro cresce junto, até uma vez e meia, para a mão pequena acertar os botões
  let escala = 1;
  const ajusta = () => {
    const visor = document.querySelector('meta[name=viewport]');
    if (!visor || document.activeElement?.matches('input:not([type=range])')) return; // o teclado aberto encolhe a tela: espera fechar
    const e = Math.round(Math.max(1, Math.min(1.5, innerWidth * escala / 480, innerHeight * escala / 660)) * 100) / 100;
    if (e === escala) return;
    escala = e;
    visor.content = `initial-scale=${e}, minimum-scale=${e}, maximum-scale=${e}, user-scalable=no, viewport-fit=cover`;
  };
  document.addEventListener('DOMContentLoaded', ajusta);
  addEventListener('resize', ajusta);
  addEventListener('focusout', () => setTimeout(ajusta, 400));

  // cópia de segurança do jogo salvo, guardada pelo app
  const salvo = () => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('capivara.')).map((k) => [k, localStorage.getItem(k)]));
  if (window.__copia && !Object.keys(salvo()).length) for (const [k, v] of Object.entries(window.__copia)) localStorage.setItem(k, v);
  delete window.__copia;
  let antes = '{}';
  const copia = () => {
    const agora = JSON.stringify(salvo());
    if (agora === antes) return;
    antes = agora;
    diz('copia', agora);
  };
  setInterval(copia, 10000);
  addEventListener('visibilitychange', copia); // na janela, para vir depois do jogo, que salva neste mesmo aviso
  addEventListener('pagehide', copia);
})();
