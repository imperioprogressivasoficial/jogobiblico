/**
 * Endereço exato do servidor das contas das famílias (servidor/LEIAME.md), por exemplo 'https://site.com/capibara-contas'.
 * Vazio: nenhuma tela de cadastro aparece e nada sai do aparelho.
 * O vite.config.ts lê estas linhas: libera só este endereço na página e mostra a parte da conta na política de privacidade.
 */
export const CONTAS: string = '';
/** Quem responde pelos dados (pessoa ou empresa) e o e-mail público para dúvidas de privacidade. Sem os dois, o cadastro não pode ser ligado. */
export const RESPONSAVEL: string = '';
export const CONTATO: string = '';
/** A versão da política que o adulto aceita. Muda junto com a data de public/privacidade.html. */
export const ACEITE = '2027-01-01';
/** O app da loja ainda não tem permissão de internet: lá o cadastro fica escondido. */
export const NO_APP: boolean = false;
