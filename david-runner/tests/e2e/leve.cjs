/** Testes de lógica: mantém o jogo na qualidade gráfica baixa, para não depender de placa de vídeo. */
module.exports = (page) =>
  page.addInitScript(() => {
    setInterval(() => {
      const e = window.__davidRunner && window.__davidRunner.engine;
      if (e && e.getQuality() !== 'baixa') e.setQuality('baixa');
    }, 200);
  });
