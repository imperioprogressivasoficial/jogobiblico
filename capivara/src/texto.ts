/** Texto que alguém digitou nunca vai direto para a tela. */
/** Só letras, números e poucos sinais; sem espaços sobrando. */
export const nomeLimpo = (s: string, max: number) => s.normalize('NFC').replace(/[^\p{L}\p{N}\p{M} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max).trim();
/** Para pôr dentro de HTML. */
export const seguro = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
