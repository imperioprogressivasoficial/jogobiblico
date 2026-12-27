/** Fica no programa principal: o módulo da dupla não importa nada daqui, senão o jogo inteiro seria baixado duas vezes. */
/* ---------- a brincadeira guardada, para voltar se a página recarregar ---------- */
const CHAVE = 'capivara.dupla';
export interface Guardada { k: string; lado: number; q: number }
/** O servidor segura o lugar por 5 minutos. */
const VALE = 270_000;
export function guarda(k: string, lado: number): void { try { localStorage.setItem(CHAVE, JSON.stringify({ k, lado, q: Date.now() })); } catch { /* sem memória */ } }
export function esquece(): void { try { localStorage.removeItem(CHAVE); } catch { /* sem memória */ } }
export function guardada(): Guardada | null {
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Guardada | null;
    return g && /^[0-9a-f]{32}$/.test(g.k) && (g.lado === 0 || g.lado === 1) && Date.now() - g.q < VALE && Date.now() >= g.q ? g : null;
  } catch { return null; }
}

/* ---------- o convite pelo link: cada desenho do código vira uma letra ---------- */
const LETRAS = 'abcdefghijkl';
export const leConvite = (t: string | null): number[] | null => (t && /^[a-l]{4}$/.test(t) ? [...t].map((x) => LETRAS.indexOf(x)) : null);
