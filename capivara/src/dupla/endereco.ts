/**
 * Endereço exato do servidor do jogo em dupla (servidor/LEIAME.md), por exemplo 'wss://site.com/capivara-dupla'.
 * Vazio: o botão não aparece e o jogo não tenta conectar.
 * A regra de segurança da página (vite.config.ts) lê esta mesma linha e libera só este endereço.
 */
export const SERVIDOR: string = 'wss://srv1969277.hstgr.cloud/capivara-dupla';
/** O app da loja ainda não tem permissão de internet: lá o botão fica escondido. */
export const NO_APP: boolean = false;
