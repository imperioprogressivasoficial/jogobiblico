/* Teste no simulador: entra no jogo como uma criança entraria e conta ao Mac o que viu. */
(() => {
  const diz = (t) => webkit.messageHandlers.teste.postMessage(t);
  const dorme = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
  const espera = async (oque, f, s = 240) => {
    for (const fim = Date.now() + s * 1000; Date.now() < fim; await dorme(0.25)) { const r = f(); if (r) return r; }
    throw new Error('demorou demais: ' + oque);
  };
  const foto = async (nome) => { diz('FOTO ' + nome); await dorme(10); }; // o Mac fotografa enquanto isso
  const $ = (s) => document.querySelector(s);
  const parada = () => !$('#cortina') && !document.body.classList.contains('comecando');
  addEventListener('error', (e) => diz('ERRO ' + (e.message || e.target?.src || e.target?.href)), true);
  addEventListener('unhandledrejection', (e) => diz('ERRO ' + e.reason));

  const grita = console.error;
  // o motivo fica guardado: quando o jogo recarrega sozinho, a mensagem pode se perder no caminho
  const motivos = () => { try { return sessionStorage.getItem('teste.motivos') ?? ''; } catch { return 'sem memória da sessão'; } };
  console.error = (...a) => {
    const t = a.map((x) => x?.stack ? `${x} ${x.stack}` : String(x)).join(' ').replace(/\s+/g, ' ').slice(0, 600);
    diz('AVISO ' + t);
    try { sessionStorage.setItem('teste.motivos', (motivos() + ' ## ' + t).slice(-1500)); } catch { /* fica só o aviso */ }
    grita.apply(console, a);
  };

  const sons = [];
  const Som = window.AudioContext;
  window.AudioContext = class extends Som { constructor(...a) { super(...a); sons.push(this); } };

  const nova = !localStorage.getItem('capivara.perfis');
  if (!nova) diz('SALVO');
  else {
    diz('NOVO');
    localStorage.setItem('capivara.perfis', '[{"id":"a","jogador":"Ana"}]');
    localStorage.setItem('capivara.v1.a', JSON.stringify({ aprendeu: true, nome: 'Pipoca', sexo: 'menina', xp: 400, fome: 70, sede: 60, banho: 90, alegria: 80, sono: 70, moedas: 200, quando: Date.now() }));
  }

  (async () => {
    await espera('abrir', () => {
      if (document.body?.classList.contains('erro')) throw new Error(`o jogo mostrou a tela de erro. Motivos: ${motivos() || 'nenhum'}. webgl2: ${!!document.createElement('canvas').getContext('webgl2')}, tela ${innerWidth}x${innerHeight}x${devicePixelRatio}`);
      return document.body?.classList.contains('pronto');
    });
    const gl = document.createElement('canvas').getContext('webgl2');
    const fora = await fetch('https://example.com', { mode: 'no-cors' }).then(() => 'ABERTA', () => 'fechada');
    diz('DADOS ' + JSON.stringify({
      tela: [innerWidth, innerHeight, devicePixelRatio], visor: $('meta[name=viewport]').content, webgl2: !!gl,
      seguro: isSecureContext && !!crypto.subtle, internet: fora, som: sons.map((s) => s.state), abriuEm: Math.round(performance.now()) / 1000,
    }));
    if (!gl || fora !== 'fechada' || !isSecureContext) throw new Error('confira a linha DADOS');
    // o filme do começo tem de rodar sozinho, com som; "Começar" só aparece se o som estiver preso
    diz((await espera('filme', () => $('#b-pular, #b-comecar, #b-jogar-ja'))).id === 'b-comecar' ? 'AVISO o som pediu um toque' : 'FILME sozinho');
    await foto('filme');
    ($('#b-pular') ?? $('#b-comecar'))?.click();
    await espera('capa', () => { $('#b-pular')?.click(); return $('#b-jogar-ja'); });
    await foto('capa');
    $('#b-jogar-ja').click();
    (await espera('escolher o jogador', () => $('[data-p]'))).click();
    await espera('entrar em casa', () => parada() && $('nav [data-lugar]'));
    await dorme(3);
    diz('SOM ' + sons.map((s) => s.state));
    await foto('cozinha');
    $('nav [data-lugar=vila]').click();
    await dorme(1);
    await espera('ir para a cidade', parada);
    await foto('cidade');
    if ($('#b-dupla') || /wss?:/.test(document.querySelector('meta[http-equiv]').content)) throw new Error('o jogo em dupla não pode vir no app');
    const politica = await (await fetch('./privacidade.html')).text();
    if (!politica.includes('Fotos') || /google|passe\b/i.test(politica)) throw new Error('a política de privacidade não é a do iPhone');
    // cada abertura experimenta uma folha de compartilhar: na primeira a cópia do jogo, nas outras a foto
    if (nova) {
      if (typeof window.aparelho?.guarda !== 'function') throw new Error('o app não sabe guardar a cópia');
      window.aparelho.guarda('capibara-teste.txt', 'CAPIBARA1:teste');
      await foto('guardar');
    } else {
      if (typeof window.aparelho?.foto !== 'function') throw new Error('o app não sabe mandar a foto');
      const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 }), t = c.getContext('2d');
      t.fillStyle = '#8a5bd1'; t.fillRect(0, 0, 1080, 1350); t.fillStyle = '#ffd45c'; t.fillRect(290, 425, 500, 500);
      window.aparelho.foto('capibara-teste.jpg', c.toDataURL('image/jpeg', 0.9).split(',')[1]);
      await foto('mandar-foto');
    }
    diz('PRONTO');
  })().catch((e) => diz('ERRO ' + e.message));
})();
