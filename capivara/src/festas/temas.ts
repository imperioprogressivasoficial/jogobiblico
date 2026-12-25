/** As festas do ano e o clima do jogo: quando entram, o que dizem e o que a criança escolheu. */
import { eMundo, type Mundo } from '../mundos/lista';
export type Festa = 'natal' | 'anonovo' | 'pascoa' | 'maes' | 'saojoao' | 'pais' | 'criancas';
export type Clima = 'normal' | 'nuvens' | 'chuva' | Mundo;

/** Domingo de Páscoa (conta de Meeus). */
export function pascoa(ano: number): Date {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(ano, Math.floor(n / 31) - 1, (n % 31) + 1);
}
const domingo2 = (ano: number, mes: number) => { const d = new Date(ano, mes, 1).getDay(); return new Date(ano, mes, 1 + ((7 - d) % 7) + 7); };
/** Quantos dias `d` está depois de `de` (negativo antes). */
const dias = (d: Date, de: Date) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - de.getTime()) / 864e5);

export interface Tema { id: Festa; nome: string; quando: string; roupa: string; presente: string; frase: string; e: (d: Date) => boolean }
export const FESTAS: Tema[] = [
  { id: 'natal', nome: 'Natal', quando: '1 a 25 de dezembro', roupa: 'festa_natal', presente: 'Presente de Natal!', frase: 'Preparando o Natal', e: (d) => d.getMonth() === 11 && d.getDate() <= 25 },
  { id: 'anonovo', nome: 'Ano Novo', quando: '26 de dezembro a 6 de janeiro', roupa: 'festa_anonovo', presente: 'Presente de Ano Novo!', frase: 'Contando os segundos', e: (d) => (d.getMonth() === 11 && d.getDate() > 25) || (d.getMonth() === 0 && d.getDate() <= 6) },
  { id: 'pascoa', nome: 'Páscoa', quando: 'Na semana da Páscoa', roupa: 'festa_pascoa', presente: 'Presente de Páscoa!', frase: 'Colhendo flores para a Páscoa', e: (d) => { const n = dias(d, pascoa(d.getFullYear())); return n >= -7 && n <= 1; } },
  { id: 'maes', nome: 'Dia das Mães', quando: '2º domingo de maio', roupa: 'festa_maes', presente: 'Um mimo do Dia das Mães!', frase: 'Fazendo surpresa para a mamãe', e: (d) => { const n = dias(d, domingo2(d.getFullYear(), 4)); return n >= -7 && n <= 0; } },
  { id: 'saojoao', nome: 'São João', quando: 'Junho', roupa: 'festa_saojoao', presente: 'Presente de São João!', frase: 'Pendurando as bandeirinhas', e: (d) => d.getMonth() === 5 },
  { id: 'pais', nome: 'Dia dos Pais', quando: '2º domingo de agosto', roupa: 'festa_pais', presente: 'Um mimo do Dia dos Pais!', frase: 'Fazendo surpresa para o papai', e: (d) => { const n = dias(d, domingo2(d.getFullYear(), 7)); return n >= -7 && n <= 0; } },
  { id: 'criancas', nome: 'Dia das Crianças', quando: '1 a 12 de outubro', roupa: 'festa_criancas', presente: 'Presente do Dia das Crianças!', frase: 'Enchendo os balões', e: (d) => d.getMonth() === 9 && d.getDate() <= 12 },
];
export const CLIMAS: { id: Clima; nome: string }[] = [{ id: 'normal', nome: 'Normal' }, { id: 'nuvens', nome: 'Nuvens fofas' }, { id: 'chuva', nome: 'Chuva roxa' }];
export const festaDoDia = (d = new Date()): Festa | '' => FESTAS.find((f) => f.e(d))?.id ?? '';

/** 'auto' segue a data do aparelho; '' é sem festa. */
export interface Escolha { festa: Festa | 'auto' | ''; clima: Clima }
const CHAVE = 'capivara.tema';
const url = new URLSearchParams(location.search);
const deTeste = url.get('festa');
export const escolha: Escolha = (() => {
  const c: Escolha = { festa: 'auto', clima: 'normal' };
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Escolha>;
    if (s.festa === '' || FESTAS.some((f) => f.id === s.festa)) c.festa = s.festa!;
    if (CLIMAS.some((x) => x.id === s.clima) || eMundo(String(s.clima))) c.clima = s.clima!;
  } catch { /* usa o padrão */ }
  // só para testar: ?festa=natal, ?festa=nenhuma, ?clima=chuva
  if (deTeste !== null) c.festa = FESTAS.find((f) => f.id === deTeste)?.id ?? (deTeste === 'auto' ? 'auto' : '');
  if (url.has('clima')) { const q = url.get('clima')!; c.clima = eMundo(q) ? q : CLIMAS.find((x) => x.id === q)?.id ?? 'normal'; }
  return c;
})();
export function escolhe(e: Partial<Escolha>): void {
  Object.assign(escolha, e);
  try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch { /* navegação privada */ }
}
export const festaAtual = (): Festa | '' => (escolha.festa === 'auto' ? festaDoDia() : escolha.festa);
/** O Papai Noel ainda brinca até o Dia de Reis (6 de janeiro), mesmo com o tema de Ano Novo. */
export const epocaDeNatal = (d = new Date()): boolean => festaAtual() === 'natal' || (escolha.festa === 'auto' && (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)));
export const tema = (id: string) => FESTAS.find((f) => f.id === id);
/** Entram na lojinha só para quem ganhou. */
export const ROUPAS_FESTA = ([['natal', 'Tiara da estrela'], ['anonovo', 'Chapéu de festa'], ['pascoa', 'Coroa de flores'], ['maes', 'Tiara de corações'], ['saojoao', 'Chapéu caipira'], ['pais', 'Boina do papai'], ['criancas', 'Boné de hélice']] as const).map(([id, nome]) => ({ id: `festa_${id}`, parte: 'cabeca' as const, nome, preco: 0, nivel: 1, festa: true }));
