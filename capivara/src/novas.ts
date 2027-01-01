/** As novidades do jogo, da mais antiga para a mais nova. Modo novo entra aqui no fim: quem já joga é avisado uma vez; conta nova já nasce sabendo de tudo. */
export interface Novidade { id: string; nome: string; texto: string; foto: string; /** Só avisa quem já pode usar. */ nivel?: number }
export const NOVAS: readonly Novidade[] = [
  { id: 'mochila', nome: 'Mochila', texto: 'Loja, amigos, foto e missão agora moram aqui dentro!', foto: './arte/i/mochila.webp' },
  { id: 'roleta', nome: 'Roleta de prêmios', texto: 'Ela está sempre do lado da tela. Faça uma aula e gire!', foto: 'roleta' },
];
