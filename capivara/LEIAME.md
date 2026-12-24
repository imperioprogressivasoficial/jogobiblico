# Capibara

Jogo de cuidar de uma capivara 3D (comida, banho, carinho, sono), com um joguinho de pegar laranjas.
É separado do jogo do Davi: pasta, link e jogo salvo próprios (`capivara.v1` no aparelho).

- Rodar: `npm install` e `npm run dev`. Gerar: `npm run build` (sai em `dist/`).
- Ver os números por dentro: abrir com `?teste` (`window.__capi`).
- A capivara é nossa: esculpida por código em `ferramentas/` e salva em `public/modelos/capivara.bin`. O pelo é feito em `src/capivara.ts`.
- Pacotes livres (CC0): móveis Kenney Furniture Kit; comidas, plantas e coroa Quaternius; músicas iguais às de `david-runner/docs/MUSICAS.md`.
- Amigos (ovelha, coelho, leão, jumento), roupas, níveis e versículos: `src/dados.ts`. Falas: `src/falas.json`; depois de mudar uma frase, gerar a voz com `ferramentas/vozes.py` (voz Piper pt_BR faber, CC0).
- Link de teste: `/david-runner/capivara/` no servidor (pasta própria, não mexe em `/jogar/` nem `/teste/`).
